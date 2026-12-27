import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { apply, view, snapshot, alertChanges, gameList, chatOf } from './_core-v2.js';
import { session, drive, seal, unseal, uploadChatChunk } from './_google-v2.js';
import { generateInviteCode, normalizeInvite, extractInviteCode, inviteAttemptLimitReached, inviteIpHash, inviteIpAttemptLimitReached } from './_invite-v2.js';
import { requireHost, requireOwner, requireTransferConfirmation, requireNonOwnerTarget, requireOwnerMembership } from './_permissions-v2.js';
import { anonymizeMemberData, collectMemberNames, renameMemberReferences } from './_privacy-v2.js';
import { ensureScoreIds } from './_people.js';
import { isAllowedAppOrigin } from './_origin-v2.js';
const str = (v, n = 80) => String(v ?? '').trim().slice(0, n);
const invite = generateInviteCode;
const legacyInvite = () => randomBytes(24).toString('base64url');
const inviteHash = code => createHash('sha256').update(code).digest('hex');

let schemaReady;
async function ensureSchema(sql) {
  if (!schemaReady) schemaReady = (async () => {
    await sql`create table if not exists hg2_groups (id text primary key, name text not null, owner text not null, data jsonb not null, v int not null default 0, invite text unique not null, expires timestamptz not null, drive text)`;
    await sql`create table if not exists hg2_members (gid text not null, sub text not null, name text not null, role text not null, primary key (gid, sub), unique (gid, name))`;
    await sql`create table if not exists hg2_img (gid text not null, id text not null, data text not null, primary key (gid, id))`;
    await sql`alter table hg2_groups add column if not exists invite_code_hash text`;
    await sql`alter table hg2_groups add column if not exists invite_code_secret text`;
    await sql`create unique index if not exists hg2_groups_invite_code_hash_unique on hg2_groups (invite_code_hash) where invite_code_hash is not null`;
    await sql`create table if not exists hg2_invite_attempts (sub text primary key, attempts int not null default 0, window_start timestamptz not null default now())`;
    await sql`create table if not exists hg2_invite_ip_attempts (ip_hash text primary key, attempts int not null default 0, window_start timestamptz not null default now())`;
    await sql`create index if not exists hg2_invite_ip_attempts_window_idx on hg2_invite_ip_attempts (window_start)`;
    await sql`create table if not exists hg2_invite_history (gid text not null, token_hash text not null, expires timestamptz not null, primary key (gid, token_hash))`;
    await sql`create table if not exists hg2_sessions (sid text primary key, sub text not null, created_at timestamptz not null default now(), expires_at timestamptz not null, revoked_at timestamptz)`;
    await sql`create index if not exists hg2_sessions_sub_active_idx on hg2_sessions (sub, expires_at) where revoked_at is null`;
    await sql`create table if not exists hg2_member_names (gid text not null, normalized_name text not null, name text not null, request_id text, created_at timestamptz not null default now(), primary key (gid, normalized_name))`;
    const existingGroups = await sql`select id, data from hg2_groups`;
    for (const group of existingGroups) {
      const members = await sql`select name from hg2_members where gid = ${group.id}`;
      const names = new Set([...collectMemberNames(group.data || {}), ...members.map(member => member.name)]);
      for (const name of names) {
        const normalized = str(name, 24).toLowerCase();
        if (normalized.length >= 2) await sql`insert into hg2_member_names (gid, normalized_name, name) values (${group.id}, ${normalized}, ${str(name, 24)}) on conflict do nothing`;
      }
    }
  })();
  try { await schemaReady; } catch (error) { schemaReady = null; throw error; }
}

export default async function handler(req, res) {
  const no = (status, error) => res.status(status).json({ error });
  if (req.method !== 'POST') return no(405, 'Use POST.');
  if (!isAllowedAppOrigin(req.headers.origin, process.env.APP_URL, process.env.VERCEL_URL, process.env.VERCEL_ENV)) return no(403, 'Request origin is not allowed.');
  const appOrigin = new URL(req.headers.origin).origin;
  const me = session(req);
  if (!me) return no(401, 'Sign in with Google.');
  try {
    const b = req.body || {}, sql = neon(process.env.DATABASE_URL);
    await ensureSchema(sql);
    const [activeSession] = await sql`select 1 from hg2_sessions where sid = ${me.sid || ''} and sub = ${me.sub} and revoked_at is null and expires_at > now()`;
    if (!activeSession) return no(401, 'Your session has expired. Sign in again.');

    const username = str(b.username, 24), reservationId = randomUUID();
    const reserveUsername = async (gid, candidate, requestId) => {
      const normalized = str(candidate, 24).toLowerCase();
      if (normalized.length < 2) return false;
      const inserted = await sql`insert into hg2_member_names (gid, normalized_name, name, request_id) values (${gid}, ${normalized}, ${str(candidate, 24)}, ${requestId}) on conflict do nothing returning normalized_name`;
      if (inserted.length) return true;
      const [existing] = await sql`select request_id from hg2_member_names where gid = ${gid} and normalized_name = ${normalized}`;
      return existing?.request_id === requestId;
    };
    const addMember = async (gid, role, requestId = reservationId) => {
      if (!await reserveUsername(gid, username, requestId)) return false;
      await sql`insert into hg2_members values (${gid}, ${me.sub}, ${username}, ${role}) on conflict (gid, sub) do nothing`;
      return true;
    };
    if (b.type === 'delete_account') {
      if (b.confirm !== 'DELETE') return no(400, 'Explicit account deletion confirmation is required.');
      const memberships = await sql`select gid, name from hg2_members where sub = ${me.sub}`;
      for (const member of memberships) {
        const [group] = await sql`select owner, data from hg2_groups where id = ${member.gid}`;
        if (!group) { await sql`delete from hg2_members where gid = ${member.gid} and sub = ${me.sub}`; continue; }
        if (group.owner === me.sub) {
          const [successor] = await sql`select sub from hg2_members where gid = ${member.gid} and sub <> ${me.sub} order by case when role = 'host' then 0 else 1 end, name limit 1`;
          if (!successor) {
            await sql`delete from hg2_img where gid = ${member.gid}`;
            await sql`delete from hg2_members where gid = ${member.gid}`;
            await sql`delete from hg2_groups where id = ${member.gid}`;
            continue;
          }
          await sql`update hg2_members set role = 'host' where gid = ${member.gid} and sub = ${successor.sub}`;
          await sql`update hg2_groups set owner = ${successor.sub} where id = ${member.gid}`;
        }
        const cleaned = anonymizeMemberData(group.data || {}, me.sub, member.name);
        delete cleaned.members;
        await sql`update hg2_groups set data = ${JSON.stringify({ ...cleaned, members: {} })}::jsonb, v = v + 1 where id = ${member.gid}`;
        await sql`delete from hg2_members where gid = ${member.gid} and sub = ${me.sub}`;
      }
      await sql`update hg2_sessions set revoked_at = now() where sub = ${me.sub} and revoked_at is null`;
      res.setHeader('Set-Cookie', 'hs=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
      return res.json({ done: true, accountDeleted: true });
    }
    if (b.type === 'me') return res.json({ groups: await sql`select g.id, g.name, m.role from hg2_members m join hg2_groups g on g.id = m.gid where m.sub = ${me.sub} order by g.name` });
    if (b.type === 'create') {
      const name = str(b.label, 40);
      const [{ n }] = await sql`select count(*)::int as n from hg2_groups where owner = ${me.sub}`;
      if (username.length < 2) return no(400, 'Choose a username of 2 or more characters.');
      if (!name || n >= 3) return no(400, name ? 'You can create up to 3 groups.' : 'Enter a group name.');
      const id = randomUUID(), code = invite(), linkToken = legacyInvite();
      await sql`insert into hg2_groups (id, name, owner, data, invite, expires, invite_code_hash, invite_code_secret) values (${id}, ${name}, ${me.sub}, ${JSON.stringify({ name, members: {}, events: [] })}::jsonb, ${linkToken}, now() + interval '14 days', ${inviteHash(code)}, ${seal({ code })})`;
      await sql`insert into hg2_invite_history (gid, token_hash, expires) select ${id}, ${inviteHash(linkToken)}, expires from hg2_groups where id = ${id} on conflict do nothing`;
      if (!await addMember(id, 'host')) return no(400, 'Choose a valid group username.');
      return res.json({ gid: id });
    }
    if (b.type === 'invite_check' || b.type === 'join') {
      const [rate] = await sql`insert into hg2_invite_attempts (sub, attempts, window_start) values (${me.sub}, 1, now())
        on conflict (sub) do update set attempts = case when hg2_invite_attempts.window_start < now() - interval '15 minutes' then 1 else hg2_invite_attempts.attempts + 1 end,
        window_start = case when hg2_invite_attempts.window_start < now() - interval '15 minutes' then now() else hg2_invite_attempts.window_start end returning attempts`;
      if (inviteAttemptLimitReached(rate.attempts)) return no(429, 'Too many invitation attempts. Wait 15 minutes and try again.');
      const clientIpHash = inviteIpHash(req.headers['x-vercel-forwarded-for'], process.env.SESSION_KEY);
      if (clientIpHash) {
        await sql`delete from hg2_invite_ip_attempts where window_start < now() - interval '1 day'`;
        const [ipRate] = await sql`insert into hg2_invite_ip_attempts (ip_hash, attempts, window_start) values (${clientIpHash}, 1, now())
          on conflict (ip_hash) do update set attempts = case when hg2_invite_ip_attempts.window_start < now() - interval '15 minutes' then 1 else hg2_invite_ip_attempts.attempts + 1 end,
          window_start = case when hg2_invite_ip_attempts.window_start < now() - interval '15 minutes' then now() else hg2_invite_ip_attempts.window_start end returning attempts`;
        if (inviteIpAttemptLimitReached(ipRate.attempts)) return no(429, 'Too many invitation attempts from this network. Wait 15 minutes and try again.');
      }
      const supplied = str(b.label, 300).trim();
      const legacyOrCode = extractInviteCode(supplied);
      const normalized = normalizeInvite(supplied);
      const rawHash = inviteHash(legacyOrCode), normalizedHash = inviteHash(normalized);
      const [g] = await sql`select id, name from hg2_groups where expires > now() and (
        invite = ${legacyOrCode} or invite_code_hash = ${normalizedHash}
        or exists (select 1 from hg2_invite_history h where h.gid = hg2_groups.id and h.token_hash = ${rawHash} and h.expires > now())
        or exists (select 1 from hg2_invite_history h where h.gid = hg2_groups.id and h.token_hash = ${normalizedHash} and h.expires > now())
      ) limit 1`;
      if (!g) return no(404, 'That invitation code or link is invalid or has expired.');
      if (b.type === 'invite_check') {
        const [membership] = await sql`select 1 from hg2_members where gid = ${g.id} and sub = ${me.sub}`;
        return res.json({ gid: g.id, group: g.name, member: !!membership });
      }
      if (username.length < 2) return no(400, 'Choose a username of 2 or more characters.');
      if (!await addMember(g.id, 'member')) return no(400, 'That username has appeared in this group before. Choose a different username.');
      return res.json({ gid: g.id });
    }

    // Everything below needs membership of the chosen group.
    const [m] = await sql`select name, role from hg2_members where gid = ${str(b.gid)} and sub = ${me.sub}`;
    if (!m) return no(403, 'You are not in that group.');
    const gid = str(b.gid), name = m.name, host = m.role === 'host';
    if (b.type === 'leave') {
      if (b.confirm !== 'LEAVE') return no(400, 'Confirm that you want to leave this group.');
      const [group] = await sql`select owner from hg2_groups where id = ${gid}`;
      const ownerMembers = await sql`select sub from hg2_members where gid = ${gid}`;
      requireOwnerMembership(group?.owner, ownerMembers);
      if (group?.owner === me.sub) return no(400, 'Transfer group ownership to another member before leaving this group.');
      if (host) {
        const [otherHost] = await sql`select sub from hg2_members where gid = ${gid} and role = 'host' and sub <> ${me.sub} limit 1`;
        if (!otherHost) return no(400, 'Assign another host before leaving this group.');
      }
      await sql`delete from hg2_members where gid = ${gid} and sub = ${me.sub}`;
      return res.json({ done: true, left: true });
    }
    if (['newlink', 'cohost_add', 'cohost_remove', 'remove', 'transfer'].includes(b.type)) {
      try { requireHost(m.role); } catch (err) { return no(403, err.message); }
      if (b.type === 'newlink') {
        const [current] = await sql`select invite, invite_code_hash, expires from hg2_groups where id = ${gid}`;
        if (current?.invite) {
          await sql`insert into hg2_invite_history (gid, token_hash, expires) select ${gid}, ${inviteHash(current.invite)}, expires from hg2_groups where id = ${gid} and expires > now() on conflict do nothing`;
          if (current.invite_code_hash) await sql`insert into hg2_invite_history (gid, token_hash, expires) select ${gid}, ${current.invite_code_hash}, expires from hg2_groups where id = ${gid} and expires > now() on conflict do nothing`;
        }
        const code = invite(), linkToken = legacyInvite();
        await sql`update hg2_groups set invite = ${linkToken}, invite_code_hash = ${inviteHash(code)}, invite_code_secret = ${seal({ code })}, expires = now() + interval '14 days' where id = ${gid}`;
        await sql`insert into hg2_invite_history (gid, token_hash, expires) select ${gid}, ${inviteHash(linkToken)}, expires from hg2_groups where id = ${gid} on conflict do nothing`;
      } else {
        const [group] = await sql`select owner from hg2_groups where id = ${gid}`;
        const [target] = await sql`select sub from hg2_members where gid = ${gid} and name = ${str(b.ref)}`;
        try { requireNonOwnerTarget(target?.sub, group?.owner, me.sub); } catch (err) { return no(400, err.message); }
        if (b.type === 'transfer') {
          try { requireOwner(group?.owner, me.sub); requireTransferConfirmation(b.confirm); } catch (err) { return no(403, err.message); }
          await sql`update hg2_members set role = 'host' where gid = ${gid} and sub = ${target.sub}`;
          await sql`update hg2_groups set owner = ${target.sub} where id = ${gid}`;
        } else if (b.type === 'cohost_add') {
          await sql`update hg2_members set role = 'host' where gid = ${gid} and sub = ${target.sub}`;
        } else if (b.type === 'cohost_remove') {
          await sql`update hg2_members set role = 'member' where gid = ${gid} and sub = ${target.sub}`;
        } else {
          const remaining = await sql`select sub from hg2_members where gid = ${gid} and sub <> ${target.sub}`;
          try { requireOwnerMembership(group?.owner, remaining); } catch (err) { return no(400, err.message); }
          await sql`delete from hg2_members where gid = ${gid} and sub = ${target.sub}`;
        }
      }
      return res.json({ done: true });
    }

    let verifiedChatUpload = false;
    for (let attempt = 0; attempt < 5; attempt++) {
      if (b.type === 'change_check') {
        const [revision] = await sql`select v, data->'alerts' as alerts from hg2_groups where id = ${gid}`;
        return res.json({ unchanged: Number(b.since) === Number(revision.v), groupRevision: Number(revision.v), alerts: revision.alerts?.['u:' + name.toLowerCase()] || [] });
      }
      const [g] = await sql`select name, data, v, invite, expires, invite_code_secret, drive, owner from hg2_groups where id = ${gid}`;
      const d = g.data;
      const scoresMigrated = ensureScoreIds(d);
      if (Object.prototype.hasOwnProperty.call(d, 'quote')) {
        delete d.quote;
        const [migrated] = await sql`update hg2_groups set data = ${JSON.stringify({ ...d, members: {} })}::jsonb, v = v + 1 where id = ${gid} and v = ${g.v} returning v`;
        if (!migrated) continue;
        g.v = migrated.v;
      }
      const members = await sql`select name, role from hg2_members where gid = ${gid} order by name`;
      d.members = Object.fromEntries(members.map(x => ['u:' + x.name.toLowerCase(), { name: x.name }]));
      let config = null, store;
      if (g.drive) {
        try { config = unseal(g.drive); }
        catch (error) {
          if (process.env.VERCEL_ENV === 'production') throw error;
          console.warn('Preview cannot decrypt inherited Drive credentials; the group host must reconnect Drive in this environment.');
        }
      }
      const useDrive = async () => store ||= await drive(config);
      const photo = d.events.flatMap(e => e.photos || []).find(p => p.id === b.ref);
      const pay = d.events.flatMap(e => e.pays || []).find(p => p.receipt === b.ref);
      const chatAttachment = chatOf(d).find(p => p.attachment?.id === b.ref);
      if (b.type === 'chat_media_chunk') {
        const attachment = chatAttachment?.attachment;
        if (!attachment?.drive) return no(404, 'Chat attachment not found.');
        if (!config) return no(409, 'The group host must reconnect Google Drive to load this attachment.');
        const offset = Number(b.offset), length = Number(b.length), total = Number(attachment.size);
        if (!Number.isInteger(offset) || !Number.isInteger(length) || offset < 0 || offset % 3 !== 0 || length < 1 || length > 3 * 1024 * 1024 || offset + length > total) return no(400, 'Invalid attachment range.');
        const end = offset + length - 1;
        const range = await (await useDrive()).rawRange(b.ref, offset, end);
        if (range.status !== 206 || range.contentRange !== `bytes ${offset}-${end}/${total}` || range.bytes.length !== length) {
          return no(502, 'Google Drive returned an incomplete image range. Select the image to retry.');
        }
        return res.json({ chunk: range.bytes.toString('base64'), mimeType: attachment.mimeType, size: total });
      }
      if (b.type === 'chat_media_upload_chunk') {
        if (!config) return no(409, 'The group host must connect Google Drive before attachments can be uploaded.');
        let uploadSession;
        try { uploadSession = unseal(str(b.uploadToken, 4096)); } catch { return no(400, 'The image upload session is invalid. Start the upload again.'); }
        const mime = str(b.mime, 80), total = Number(b.total);
        if (uploadSession.gid !== gid || uploadSession.sub !== me.sub || uploadSession.exp <= Date.now() ||
            uploadSession.mime !== mime || uploadSession.size !== total) return no(403, 'The image upload session is not valid for this group or account.');
        const chunk = typeof b.chunk === 'string' ? b.chunk : '';
        if (chunk.length > 1400000) return no(413, 'Image upload chunks must be 1 MB or smaller.');
        const result = await uploadChatChunk(uploadSession.uploadUrl, chunk, mime, Number(b.offset), total);
        return res.json(result);
      }
      if (b.type === 'chat_media_start') {
        if (!config) return no(409, 'The group host must connect Google Drive before attachments can be uploaded.');
        const size = Number(b.size), mime = str(b.mime, 80), fileName = str(b.name, 100) || 'Chat image';
        if (!Number.isInteger(size) || size < 1 || size > 10 * 1024 * 1024) return no(413, 'Chat attachments must be 10 MB or smaller.');
        if (!/^image\/(jpeg|png|gif|webp|avif|bmp|tiff|heic|heif)$/i.test(mime)) return no(415, 'Choose a supported image: JPEG, PNG, GIF, WebP, AVIF, BMP, TIFF, HEIC or HEIF.');
        const upload = await (await useDrive()).startChatUpload(g.name, fileName, mime, size, appOrigin);
        if (store) await sql`update hg2_groups set drive = ${seal(config)} where id = ${gid}`;
        const uploadToken = seal({ uploadUrl: upload.uploadUrl, gid, sub: me.sub, size, mime, exp: Date.now() + 15 * 60 * 1000 });
        return res.json({ uploadToken });
      }
      if (b.type === 'chat_media_finish') {
        if (!config) return no(409, 'The group host must connect Google Drive before attachments can be uploaded.');
        const fileId = str(b.fileId, 200), mime = str(b.mime, 80), size = Number(b.size);
        if (!fileId || !Number.isInteger(size) || size < 1 || size > 10 * 1024 * 1024 || !/^image\/(jpeg|png|gif|webp|avif|bmp|tiff|heic|heif)$/i.test(mime)) return no(400, 'Invalid chat attachment metadata or unsupported image format.');
        const meta = await (await useDrive()).verifyChatUpload(fileId);
        if (!meta || !meta.parents?.includes(config.folders.chatMedia) || Number(meta.size) !== size || meta.mimeType !== mime) return no(400, 'The uploaded file could not be verified in this group’s Chat Media folder.');
        verifiedChatUpload = true;
        b.type = 'chat_send';
        b.attachment = { id: fileId, name: str(b.name, 100) || meta.name || 'Chat image', mimeType: mime, size, drive: true };
      }
      if (b.type === 'chat_send' && b.attachment?.id && !verifiedChatUpload) return no(403, 'Chat attachments must be verified in the group’s Chat Media folder.');
      if (b.type === 'chat_media_migrate') {
        if (!host) return no(403, 'Only a host can migrate existing chat attachments.');
        if (!config) return no(409, 'Connect Google Drive before migrating existing chat attachments.');
      }
      if (b.type === 'img') {
        if (!photo && !pay && !chatAttachment) return no(404, 'Image not found.');
        if (pay && !host && pay.n !== name && !d.events.some(event => event.hostSub === me.sub && (event.pays || []).some(record => record.receipt === b.ref))) return no(403, 'Only the event host or the payment submitter can view that receipt.');
        if (chatAttachment?.attachment?.drive) return no(413, 'Use the chunked chat attachment endpoint.');
        if ((pay || photo)?.drive) return res.json({ img: await (await useDrive()).get(b.ref) });
        const [row] = await sql`select data from hg2_img where gid = ${gid} and id = ${b.ref}`;
        return res.json({ img: row?.data });
      }
      if (b.type === 'drivelinks') {
        if (!config) return res.json({ links: {} });
        const links = {};
        const helper = await useDrive();
        for (const event of d.events.filter(event => host || event.hostSub === me.sub)) links[event.id] = await helper.galleryLink(g.name, event);
        return res.json({ links });
      }

      if (b.type === 'file_get') {
        const f = d.events.flatMap(e => e.files || []).find(f => f.id === b.ref);
        if (!f) return no(404, 'File not found.');
        if (f.drive) return res.json({ content: await (await useDrive()).raw(f.id) });
        const [row] = await sql`select data from hg2_img where gid = ${gid} and id = ${f.id}`;
        return res.json({ content: row?.data });
      }
      if (b.type === 'username' || b.type === 'profile_update') {
        const next = str(b.label, 24);
        if (next.length < 2) return no(400, 'Choose a username of 2 or more characters.');
        if (next.toLowerCase() !== name.toLowerCase() && !await reserveUsername(gid, next, reservationId)) {
          return no(400, 'That username has appeared in this group before. Choose a different username.');
        }
        if (b.type === 'profile_update') {
          const profile = { ...(d.profiles?.[name] || {}), avatar: str(b.avatar, 4), allergies: str(b.allergies, 200), foodPreferences: str(b.foodPreferences, 200) };
          if (b.legacyFoodNoteReviewed === 'yes') delete profile.diet;
          (d.profiles ??= {})[name] = profile;
        }
        const moved = renameMemberReferences(d, name, next);
        delete moved.members;
        const saved = await sql`update hg2_groups set data = ${JSON.stringify({ ...moved, members: {} })}::jsonb, v = v + 1 where id = ${gid} and v = ${g.v} returning v`;
        if (!saved.length) continue;
        await sql`update hg2_members set name = ${next} where gid = ${gid} and sub = ${me.sub}`;
        return res.json({ done: true });
      }
      const migratedChatRows = [];
      let migratedChatCount = 0;
      if (b.type === 'chat_media_migrate') {
        const helper = await useDrive();
        for (const message of chatOf(d)) {
          const attachment = message.attachment;
          if (!attachment?.id || attachment.drive) continue;
          const [row] = await sql`select data from hg2_img where gid = ${gid} and id = ${attachment.id}`;
          const match = row?.data && /^data:(image\/[\w.+-]+);base64,([A-Za-z0-9+/=]+)$/.exec(row.data);
          if (!match) continue;
          try {
            const uploaded = await helper.uploadChat(g.name, match[2], `chat-${attachment.id}-${str(attachment.name, 60) || 'image'}`, match[1]);
            const verified = await helper.verifyChatUpload(uploaded.id);
            const decodedSize = Math.floor(match[2].length * 3 / 4) - (match[2].endsWith('==') ? 2 : match[2].endsWith('=') ? 1 : 0);
            if (!verified?.id || !verified.parents?.includes(config.folders.chatMedia) || Number(verified.size) !== decodedSize || verified.mimeType !== match[1]) continue;
            message.attachment = { id: verified.id, name: attachment.name || verified.name, kind: 'image', drive: true, mimeType: verified.mimeType, size: Number(verified.size) };
            migratedChatCount++;
            const usedElsewhere = d.events.some(event => [...(event.photos || []), ...(event.files || [])].some(item => item.id === attachment.id) || (event.pays || []).some(item => item.receipt === attachment.id));
            if (!usedElsewhere) migratedChatRows.push(attachment.id);
          } catch { /* Keep the database copy if an upload or verification fails. */ }
        }
        if (migratedChatCount) d.chatRevision = (Number(d.chatRevision) || 0) + 1;
      }
      const before = snapshot(d);
      const keep = async (e, img, kind) => {
        if (!img.startsWith('data:image/jpeg;base64,') || img.length > 900000) throw new Error('That image is too large or not supported.');
        if (config) return { id: await (await useDrive()).upload(g.name, e, kind, img.split(',')[1]), drive: true };
        const [{ n }] = await sql`select count(*)::int as n from hg2_img where gid = ${gid}`;
        if (n >= 100) throw new Error('Photo space is full. A host can connect Google Drive.');
        const id = createHash('sha256').update(img).digest('hex').slice(0, 24);
        await sql`insert into hg2_img values (${gid}, ${id}, ${img}) on conflict do nothing`;
        return { id, drive: false };
      };
      const e = d.events.find(x => x.id === b.id);
      if (b.type === 'chat_send' && b.img) throw new Error('Chat attachments must be uploaded directly to the group’s connected Google Drive.');
      if (b.type === 'upload') {
        if (!e) throw new Error('That event no longer exists.');
        const saved = await keep(e, String(b.img || ''), 'Photo');
        (e.photos ??= []).push({ ...saved, n: name, kind: 'Photo' });
      } else if (b.type === 'file_add') {
        const content = String(b.content || ''), fileName = str(b.name, 100) || 'file';
        const mime = /^[\w.+-]+\/[\w.+-]+$/.test(b.mime) ? b.mime : 'application/octet-stream';
        if (!e || !/^[A-Za-z0-9+\/=]+$/.test(content) || content.length > 4100000) throw new Error('That file cannot be uploaded.');
        let id = createHash('sha256').update(content).digest('hex').slice(0, 24);
        if (config) id = await (await useDrive()).upload(g.name, e, 'File', content, fileName, mime);
        else {
          const [{ n }] = await sql`select count(*)::int as n from hg2_img where gid = ${gid}`;
          if (n >= 100) throw new Error('Storage is full. A host can connect Google Drive.');
          await sql`insert into hg2_img values (${gid}, ${id}, ${content}) on conflict do nothing`;
        }
        (e.files ??= []).push({ id, name: fileName, n: name, drive: !!config });
      } else if (b.type !== 'load' && b.type !== 'chat_poll' && b.type !== 'chat_media_start' && b.type !== 'chat_media_migrate') {
        if (b.type === 'review' && !e?.rsvp.some(r => r.n === name && r.here)) throw new Error('Only checked-in members can leave a review.');
        if (b.type === 'pin_reset') throw new Error('PINs are not used here.');
        if (b.type === 'pay_add') {
          b.receipt = ''; b.drive = false;
          if (b.img && e) { const saved = await keep(e, String(b.img), 'Receipt'); b.receipt = saved.id; b.drive = saved.drive; }
        }
        apply(d, b, name, host, me.sub, gid);
      }
      alertChanges(d, before);
      if (b.type !== 'load' && b.type !== 'chat_poll' && b.type !== 'change_check' && b.type !== 'chat_media_start' || scoresMigrated) {
        const saved = await sql`update hg2_groups set data = ${JSON.stringify(d)}::jsonb, name = ${d.name || g.name}, v = v + 1 where id = ${gid} and v = ${g.v} returning v`;
        if (!saved.length) continue;
      }
      if (store) await sql`update hg2_groups set drive = ${seal(config)} where id = ${gid}`;
      if (migratedChatRows.length) for (const oldId of migratedChatRows) await sql`delete from hg2_img where gid = ${gid} and id = ${oldId}`;
      if (b.type === 'chat_media_migrate') return res.json({ done: true, migrated: migratedChatCount });
      const messages = chatOf(d), readAt = Number(d.chatReads?.['u:' + name.toLowerCase()] || 0);
      const chatUnread = messages.filter(p => p.n !== name && (Number(p.at) || Date.parse(p.at) || 0) > readAt).length;
      const chatRevision = Number(d.chatRevision) || 0;
      if (b.type === 'chat_poll') {
        const unchanged = Number(b.since) === chatRevision;
        return res.json({ unchanged, chatRevision, chatUnread, chatPinned: d.chatPinned || [],
          ...(unchanged ? {} : { chat: messages.map(({ senderId, groupId, ...message }) => message) }),
          alerts: d.alerts?.['u:' + name.toLowerCase()] || [] });
      }
      return res.json({ me: name, host, isOwner: g.owner === me.sub, groupRevision: Number(g.v) + (b.type !== 'load' && b.type !== 'chat_poll' && b.type !== 'change_check' && b.type !== 'chat_media_start' || scoresMigrated ? 1 : 0), group: g.name, events: view(d, name, host, me.sub), members: members.map(x => x.name), roles: host ? Object.fromEntries(members.map(x => [x.name, x.role])) : {},
        chat: messages.map(({ senderId, groupId, ...message }) => message), chatUnread, chatPinned: d.chatPinned || [], chatRevision, profiles: d.profiles || {}, announcements: d.announcements || [], games: gameList(d), alerts: d.alerts?.['u:' + name.toLowerCase()] || [], invite: host ? (() => {
          if (g.invite_code_secret) {
            try { return unseal(g.invite_code_secret).code; }
            catch (error) {
              if (process.env.VERCEL_ENV === 'production') throw error;
              console.warn('Preview cannot decrypt the inherited invitation code; using the existing invitation link token.');
            }
          }
          return g.invite;
        })() : undefined, inviteExpires: host ? g.expires : undefined, hasDrive: !!config });
    }
    if (b.type === 'username' || b.type === 'profile_update') {
      await sql`delete from hg2_member_names where gid = ${str(b.gid)} and request_id = ${reservationId}`;
    }
    no(409, 'The group changed while you were saving. Refresh and retry.');
  } catch (err) {
    if (String(err?.message || '') === 'That event no longer exists.') {
      const rawType = req.body?.type;
      const requestType = typeof rawType === 'string' && /^[a-z0-9_]{1,64}$/i.test(rawType) ? rawType : 'unknown';
      const rawId = req.body?.id;
      console.warn('Event lookup failed:', { requestType, idSent: rawId !== undefined && rawId !== null && String(rawId).trim() !== '' });
    }
    console.error('Random Hangout API failure:', err);
    const known = /^(?:Only |Choose |Enter |That invitation|That event|That record|That entry|The message|Messages can only|You are not|You can |Type |Add |Select |Confirm |Keep |This action|Only checked-in|PINs are|The group changed|Date poll|Photo space|Storage is full|That image|That file|That payment|Google Drive request failed|Google Drive did not create)/.test(String(err?.message || ''));
    no(known ? 400 : 500, known ? err.message : 'Something went wrong. Please retry. If the problem continues, contact the group host.');
  }
}
