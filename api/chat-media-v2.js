import { neon } from '@neondatabase/serverless';
import { session, drive, seal, unseal, uploadChatChunk } from './_google-v2.js';
import { apply, chatOf } from './_core-v2.js';
import { loadNormalizedRecords, saveNormalizedRecords } from './_normalized-v2.js';
import { isAllowedAppOrigin } from './_origin-v2.js';

const str = (value, max = 80) => String(value ?? '').trim().slice(0, max);
const IMAGE_MIME = /^image\/(jpeg|png|gif|webp|avif|bmp|tiff|heic|heif)$/i;

export default async function handler(req, res) {
  const no = (status, error) => res.status(status).json({ error });
  if (req.method !== 'POST') return no(405, 'Use POST.');
  if (!isAllowedAppOrigin(req.headers.origin, process.env.APP_URL, process.env.VERCEL_URL, process.env.VERCEL_ENV)) {
    return no(403, 'Request origin is not allowed.');
  }
  const me = session(req);
  if (!me) return no(401, 'Sign in with Google.');
  try {
    const b = req.body || {}, gid = str(b.gid, 100), sql = neon(process.env.DATABASE_URL);
    if (!gid) return no(400, 'Choose a group first.');
    const [activeSession] = await sql`select 1 from hg2_sessions where sid = ${me.sid || ''} and sub = ${me.sub} and revoked_at is null and expires_at > now()`;
    if (!activeSession) return no(401, 'Your session has expired. Sign in again.');
    const [member] = await sql`select name, role, member_id from hg2_members where gid = ${gid} and sub = ${me.sub}`;
    if (!member) return no(403, 'You are not in that group.');
    const [group] = await sql`select name, data, v, drive from hg2_groups where id = ${gid}`;
    if (!group) return no(404, 'Group not found.');
    const d = await loadNormalizedRecords(sql, gid, group.data);
    const host = member.role === 'host', name = member.name;
    let config = null, store;
    if (group.drive) {
      try { config = unseal(group.drive); }
      catch (error) {
        if (process.env.VERCEL_ENV === 'production') throw error;
        console.warn('Preview cannot decrypt inherited Drive credentials; the group host must reconnect Drive in this environment.');
      }
    }
    const useDrive = async () => store ||= await drive(config);

    if (b.type === 'chat_media_chunk') {
      const attachment = chatOf(d).find(message => message.attachment?.id === b.ref)?.attachment;
      if (!attachment?.drive) return no(404, 'Chat attachment not found.');
      if (!config) return no(409, 'The group host must reconnect Google Drive to load this attachment.');
      const offset = Number(b.offset), length = Number(b.length), total = Number(attachment.size);
      if (!Number.isInteger(offset) || !Number.isInteger(length) || offset < 0 || offset % 3 !== 0 ||
          length < 1 || length > 3 * 1024 * 1024 || offset + length > total) {
        return no(400, 'Invalid attachment range.');
      }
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
      try { uploadSession = unseal(str(b.uploadToken, 4096)); }
      catch { return no(400, 'The image upload session is invalid. Start the upload again.'); }
      const mime = str(b.mime, 80), total = Number(b.total);
      if (uploadSession.gid !== gid || uploadSession.sub !== me.sub || uploadSession.exp <= Date.now() ||
          uploadSession.mime !== mime || uploadSession.size !== total) {
        return no(403, 'The image upload session is not valid for this group or account.');
      }
      const chunk = typeof b.chunk === 'string' ? b.chunk : '';
      if (chunk.length > 1400000) return no(413, 'Image upload chunks must be 1 MB or smaller.');
      return res.json(await uploadChatChunk(uploadSession.uploadUrl, chunk, mime, Number(b.offset), total));
    }

    if (b.type === 'chat_media_start') {
      if (!config) return no(409, 'The group host must connect Google Drive before attachments can be uploaded.');
      const size = Number(b.size), mime = str(b.mime, 80), fileName = str(b.name, 100) || 'Chat image';
      if (!Number.isInteger(size) || size < 1 || size > 10 * 1024 * 1024) return no(413, 'Chat attachments must be 10 MB or smaller.');
      if (!IMAGE_MIME.test(mime)) return no(415, 'Choose a supported image: JPEG, PNG, GIF, WebP, AVIF, BMP, TIFF, HEIC or HEIF.');
      const upload = await (await useDrive()).startChatUpload(group.name, fileName, mime, size, new URL(req.headers.origin).origin);
      if (store) await sql`update hg2_groups set drive = ${seal(config)} where id = ${gid}`;
      return res.json({ uploadToken: seal({ uploadUrl: upload.uploadUrl, gid, sub: me.sub, size, mime, exp: Date.now() + 15 * 60 * 1000 }) });
    }

    if (b.type === 'chat_media_finish') {
      if (!config) return no(409, 'The group host must connect Google Drive before attachments can be uploaded.');
      const fileId = str(b.fileId, 200), mime = str(b.mime, 80), size = Number(b.size);
      if (!fileId || !Number.isInteger(size) || size < 1 || size > 10 * 1024 * 1024 || !IMAGE_MIME.test(mime)) {
        return no(400, 'Invalid chat attachment metadata or unsupported image format.');
      }
      const meta = await (await useDrive()).verifyChatUpload(fileId);
      if (!meta || !meta.parents?.includes(config.folders?.chatMedia) || Number(meta.size) !== size || meta.mimeType !== mime) {
        return no(400, 'The uploaded file could not be verified in this group’s Chat Media folder.');
      }
      const message = {
        ...b, type: 'chat_send',
        attachment: { id: fileId, name: str(b.name, 100) || meta.name || 'Chat image', mimeType: mime, size, drive: true }
      };
      apply(d, message, name, host, me.sub, gid, member.member_id);
      const saved = await saveNormalizedRecords(sql, gid, group.v, d);
      if (!saved.length) return no(409, 'The group changed while the image was being sent. Refresh and retry.');
      if (store) await sql`update hg2_groups set drive = ${seal(config)} where id = ${gid}`;
      return res.json({ done: true });
    }

    if (b.type === 'chat_media_migrate') {
      if (!host) return no(403, 'Only a host can migrate existing chat attachments.');
      if (!config) return no(409, 'Connect Google Drive before migrating existing chat attachments.');
      const helper = await useDrive();
      const migratedRows = [];
      let migrated = 0;
      for (const message of chatOf(d)) {
        const attachment = message.attachment;
        if (!attachment?.id || attachment.drive) continue;
        const [row] = await sql`select data from hg2_img where gid = ${gid} and id = ${attachment.id}`;
        const match = row?.data && /^data:(image\/[\w.+-]+);base64,([A-Za-z0-9+/=]+)$/.exec(row.data);
        if (!match) continue;
        try {
          const uploaded = await helper.uploadChat(group.name, match[2], `chat-${attachment.id}-${str(attachment.name, 60) || 'image'}`, match[1]);
          const verified = await helper.verifyChatUpload(uploaded.id);
          const decodedSize = Math.floor(match[2].length * 3 / 4) - (match[2].endsWith('==') ? 2 : match[2].endsWith('=') ? 1 : 0);
          if (!verified?.id || !verified.parents?.includes(config.folders?.chatMedia) ||
              Number(verified.size) !== decodedSize || verified.mimeType !== match[1]) continue;
          message.attachment = { id: verified.id, name: attachment.name || verified.name, kind: 'image', drive: true, mimeType: verified.mimeType, size: Number(verified.size) };
          migrated++;
          const usedElsewhere = d.events.some(event =>
            [...(event.photos || []), ...(event.files || [])].some(item => item.id === attachment.id) ||
            (event.pays || []).some(item => item.receipt === attachment.id));
          if (!usedElsewhere) migratedRows.push(attachment.id);
        } catch { /* Keep the original database copy if upload or verification fails. */ }
      }
      if (migrated) {
        d.chatRevision = (Number(d.chatRevision) || 0) + 1;
        const saved = await saveNormalizedRecords(sql, gid, group.v, d);
        if (!saved.length) return no(409, 'The group changed while chat media was migrating. Retry the migration.');
        if (store) await sql`update hg2_groups set drive = ${seal(config)} where id = ${gid}`;
        for (const oldId of migratedRows) await sql`delete from hg2_img where gid = ${gid} and id = ${oldId}`;
      }
      return res.json({ done: true, migrated });
    }

    return no(400, 'Unknown chat media action.');
  } catch (error) {
    console.error('Random Hangout chat media failure:', error);
    const known = /^(?:Only |Choose |Enter |The group changed|The message|Messages can only|Type |Google Drive request failed|Google Drive did not create|Invalid |Image |The uploaded file|That image)/.test(String(error?.message || ''));
    return no(known ? 400 : 500, known ? error.message : 'Chat media request failed. Please retry.');
  }
}
