import { randomUUID } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { session, drive, seal, unseal, uploadChatChunk, uploadEventChunk } from './_google-v2.js';
import { apply, chatOf } from './_core-v2.js';
import { loadNormalizedRecords, saveNormalizedRecords } from './_normalized-v2.js';
import { isAllowedAppOrigin } from './_origin-v2.js';
import { reconcileDriveMedia } from './_media-sync-v2.js';

const str = (value, max = 80) => String(value ?? '').trim().slice(0, max);
const IMAGE_MIME = /^image\/(jpeg|png|gif|webp|avif|bmp|tiff|heic|heif)$/i;
const MEDIA_LIMIT = 10 * 1024 * 1024;
const MEDIA_CHUNK = 768 * 1024;
const FILE_MIME = /^[\w.+-]+\/[\w.+-]+$/;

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
    await sql`create table if not exists hg2_media_uploads (
      id text primary key, gid text not null, sub text not null, event_id text not null,
      kind text not null, name text not null, mime text not null, size bigint not null,
      uploaded bigint not null default 0, data text not null default '', drive_file_id text, upload_url text,
      created_at timestamptz not null default now()
    )`;
    await sql`alter table hg2_media_uploads add column if not exists drive_file_id text`;
    await sql`alter table hg2_media_uploads add column if not exists upload_url text`;
    await sql`alter table hg2_media_uploads add column if not exists drive_connection_id text`;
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

    if (b.type === 'media_sync') {
      if (!config) return res.json({ skipped: true, removedEventIds: [], removedChatIds: [] });
      if (!config.driveConnectionId) config.driveConnectionId = randomUUID();
      const result = await reconcileDriveMedia(d, await useDrive(), config, config.driveConnectionId);
      if (result.changed) {
        const saved = await saveNormalizedRecords(sql, gid, group.v, d);
        if (!saved.length) return no(409, 'The group changed while media availability was being checked. Refresh and retry.');
      }
      if (store) {
        await sql`update hg2_groups set drive = ${seal(config)} where id = ${gid}`;
      }
      return res.json(result);
    }

    if (b.type === 'event_media_read_chunk') {
      const ref = str(b.ref, 200), kind = b.kind === 'File' ? 'File' : 'Photo';
      const event = d.events.find(item => (kind === 'File' ? item.files || [] : item.photos || []).some(media => media.id === ref));
      const media = event && (kind === 'File' ? event.files || [] : event.photos || []).find(item => item.id === ref);
      if (!event || !media) return no(404, 'Event media not found.');
      const offset = Number(b.offset), length = Number(b.length);
      if (!Number.isSafeInteger(offset) || offset < 0 || offset % MEDIA_CHUNK !== 0 ||
          !Number.isSafeInteger(length) || length < 1 || length > MEDIA_CHUNK) return no(400, 'Invalid event media range.');
      let bytes, total, mime = kind === 'Photo' ? 'image/jpeg' : str(media.mime, 100) || 'application/octet-stream';
      if (media.drive) {
        if (!config) return no(409, 'Reconnect Google Drive to retrieve this event media.');
        if (media.driveAccountSub && config.driveAccountSub && media.driveAccountSub !== config.driveAccountSub) {
          return no(409, 'This media belongs to a different Google account. Reconnect the Google account that uploaded it to view the image.');
        }
        const helper = await useDrive(), status = await helper.getMediaStatus(ref);
        if (status.notFound) return no(404, 'The image is not accessible in the connected Google Drive account.');
        if (status.trashed) return no(410, 'This image has been moved to Google Drive trash.');
        const meta = await helper.verifyChatUpload(ref);
        if (!meta?.id || (kind === 'Photo' && !String(meta.mimeType || '').startsWith('image/'))) return no(415, 'Google Drive did not return a valid image file.');
        if (media.size && Number(media.size) !== Number(meta.size)) return no(502, 'The image size no longer matches its saved media record.');
        total = Number(meta.size); mime = meta.mimeType || mime;
        const actualLength = Math.min(length, total - offset);
        if (!Number.isSafeInteger(total) || total < 1 || offset >= total || actualLength < 1) return no(416, 'The requested event media range is outside the file.');
        const range = await helper.rawRange(ref, offset, offset + actualLength - 1);
        if (range.status !== 206 || range.contentRange !== `bytes ${offset}-${offset + actualLength - 1}/${total}` || range.bytes.length !== actualLength) {
          return no(502, 'Google Drive returned an incomplete event media range. Retry the download.');
        }
        bytes = range.bytes;
      } else {
        const prefixLength = kind === 'Photo' ? 'data:image/jpeg;base64,'.length : 0;
        const [meta] = await sql`select length(data)::int as data_length, right(data,2) as suffix
          from hg2_img where gid=${gid} and id=${ref}`;
        if (!meta) return no(404, 'Event media data not found.');
        const encodedLength = Number(meta.data_length) - prefixLength;
        const padding = String(meta.suffix || '').endsWith('==') ? 2 : String(meta.suffix || '').endsWith('=') ? 1 : 0;
        total = Math.floor(encodedLength / 4) * 3 - padding;
        const actualLength = Math.min(length, total - offset);
        if (!Number.isSafeInteger(total) || total < 1 || offset >= total || actualLength < 1) return no(416, 'The requested event media range is outside the file.');
        const startChar = prefixLength + Math.floor(offset / 3) * 4 + 1;
        const charLength = Math.ceil(actualLength / 3) * 4;
        const [row] = await sql`select substring(data from ${startChar} for ${charLength}) as chunk
          from hg2_img where gid=${gid} and id=${ref}`;
        bytes = Buffer.from(String(row?.chunk || ''), 'base64');
        if (bytes.length !== actualLength) return no(400, 'Stored event media failed its integrity check.');
      }
      return res.json({ chunk: bytes.toString('base64'), offset, size: total, mimeType: mime, nextOffset: offset + bytes.length });
    }

    if (b.type === 'event_media_start') {
      const event = d.events.find(item => item.id === str(b.id, 100));
      const kind = b.kind === 'Photo' ? 'Photo' : b.kind === 'File' ? 'File' : '';
      const size = Number(b.size), mime = str(b.mime, 100);
      if (!event) return no(404, 'Event not found.');
      if (!kind || !Number.isSafeInteger(size) || size < 1 || size > MEDIA_LIMIT) return no(413, 'Event photos and files must be 10 MB or smaller.');
      if (kind === 'Photo' && mime !== 'image/jpeg') return no(415, 'Photos must be converted to JPEG before upload.');
      if (kind === 'File' && !FILE_MIME.test(mime)) return no(415, 'The file type is not supported.');
      await sql`delete from hg2_media_uploads where created_at < now() - interval '24 hours'`;
      const uploadId = randomUUID(), fileName = (str(b.name,100) || 'file').replaceAll('/', '_').replaceAll('\\', '_').replace(/[\x00-\x1f]/g, '_');
      let uploadUrl = null;
      if (config) {
        if (!config.driveConnectionId) config.driveConnectionId = randomUUID();
        const started = await (await useDrive()).startEventUpload(group.name, event, kind, fileName, mime, size, new URL(req.headers.origin).origin);
        uploadUrl = started.uploadUrl;
        if (store) await sql`update hg2_groups set drive = ${seal(config)} where id = ${gid}`;
      }
      await sql`insert into hg2_media_uploads (id,gid,sub,event_id,kind,name,mime,size,upload_url,drive_connection_id) values
        (${uploadId},${gid},${me.sub},${event.id},${kind},${fileName},${mime},${size},${uploadUrl},${config?.driveConnectionId || null})`;
      return res.json({ uploadToken: seal({ uploadId, gid, sub: me.sub, exp: Date.now() + 30 * 60 * 1000 }), chunkSize: MEDIA_CHUNK });
    }

    if (b.type === 'event_media_chunk') {
      let token;
      try { token = unseal(str(b.uploadToken, 4096)); } catch { return no(400, 'The upload session is invalid. Start the upload again.'); }
      if (token.gid !== gid || token.sub !== me.sub || token.exp <= Date.now()) return no(403, 'The upload session has expired or belongs to another account.');
      const [stage] = await sql`select id,size,uploaded,mime,upload_url from hg2_media_uploads where id=${token.uploadId} and gid=${gid} and sub=${me.sub}`;
      if (!stage) return no(404, 'The upload session was not found. Start the upload again.');
      const offset = Number(b.offset), chunk = typeof b.chunk === 'string' ? b.chunk : '';
      if (!Number.isSafeInteger(offset) || offset !== Number(stage.uploaded) || offset % MEDIA_CHUNK !== 0 ||
          chunk.length > 1100000 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(chunk)) {
        return no(400, 'Invalid upload chunk or offset.');
      }
      const bytes = Buffer.from(chunk, 'base64');
      if (!bytes.length || bytes.toString('base64') !== chunk || bytes.length > MEDIA_CHUNK ||
          offset + bytes.length > Number(stage.size) ||
          (offset + bytes.length < Number(stage.size) && bytes.length !== MEDIA_CHUNK)) {
        return no(400, 'The upload chunk has an invalid size.');
      }
      let driveFileId = null;
      if (stage.upload_url) {
        const result = await uploadEventChunk(stage.upload_url, chunk, stage.mime, offset, Number(stage.size));
        if (result.nextOffset !== offset + bytes.length) return no(502, 'Google Drive did not confirm the uploaded chunk.');
        driveFileId = result.file?.id || null;
      }
      const [updated] = await sql`update hg2_media_uploads set
        data = case when upload_url is null then data || ${chunk} else data end,
        uploaded = uploaded + ${bytes.length},
        drive_file_id = coalesce(${driveFileId}, drive_file_id)
        where id = ${token.uploadId} and uploaded = ${offset} and uploaded + ${bytes.length} <= size returning uploaded`;
      if (!updated) return no(409, 'The upload changed. Retry the current chunk.');
      return res.json({ nextOffset: Number(updated.uploaded), complete: Number(updated.uploaded) === Number(stage.size) });
    }

    if (b.type === 'event_media_finish') {
      let token;
      try { token = unseal(str(b.uploadToken, 4096)); } catch { return no(400, 'The upload session is invalid. Start the upload again.'); }
      if (token.gid !== gid || token.sub !== me.sub || token.exp <= Date.now()) return no(403, 'The upload session has expired or belongs to another account.');
      const [stage] = await sql`select id,event_id,kind,name,mime,size,uploaded,drive_file_id,upload_url,drive_connection_id from hg2_media_uploads
        where id=${token.uploadId} and gid=${gid} and sub=${me.sub}`;
      if (!stage) return no(404, 'The upload session was not found. Start the upload again.');
      if (Number(stage.uploaded) !== Number(stage.size)) return no(409, 'The upload is incomplete. Continue uploading its remaining chunks.');
      let id, isDrive = false;
      const event = d.events.find(item => item.id === stage.event_id);
      if (!event) return no(404, 'The event no longer exists.');
      if (stage.upload_url) {
        if (!config) return no(409, 'Reconnect Google Drive to finish saving this event media.');
        if (!stage.drive_connection_id || stage.drive_connection_id !== config.driveConnectionId) {
          return no(409, 'Google Drive was reconnected during this upload. Start the upload again.');
        }
        id = stage.drive_file_id;
        if (!id) return no(409, 'Google Drive has not confirmed the completed upload. Retry the final chunk.');
        const verified = await (await useDrive()).verifyEventUpload(id, event, stage.kind);
        if (!verified || Number(verified.size) !== Number(stage.size) || verified.mimeType !== stage.mime) {
          return no(502, 'Google Drive could not verify the uploaded event media. Retry the final step.');
        }
        isDrive = true;
      } else {
        const [{ n }] = await sql`select count(*)::int as n from hg2_img where gid=${gid} and id <> ${stage.id}`;
        if (Number(n) >= 100) return no(507, 'Group media storage is full. A host can connect Google Drive.');
        id = stage.id;
        const prefix = stage.kind === 'Photo' ? 'data:image/jpeg;base64,' : '';
        await sql`insert into hg2_img (gid,id,data)
          select gid,${id},${prefix} || data from hg2_media_uploads where id=${stage.id} and uploaded=size
          on conflict (gid,id) do nothing`;
      }
      if (stage.kind === 'Photo') (event.photos ??= []).push({
        id, drive: isDrive, n: name, kind: 'Photo', size: Number(stage.size), mime: 'image/jpeg',
        ...(isDrive ? { driveAccountSub: config.driveAccountSub || null, driveConnectionId: config.driveConnectionId } : {})
      });
      else (event.files ??= []).push({
        id, name: stage.name, n: name, drive: isDrive, mime: stage.mime, size: Number(stage.size),
        ...(isDrive ? { driveAccountSub: config.driveAccountSub || null, driveConnectionId: config.driveConnectionId } : {})
      });
      const saved = await saveNormalizedRecords(sql, gid, group.v, d);
      if (!saved.length) return no(409, 'The event changed while the media was being saved. Retry the final step.');
      if (store) await sql`update hg2_groups set drive = ${seal(config)} where id = ${gid}`;
      await sql`delete from hg2_media_uploads where id=${stage.id}`;
      return res.json({ done: true, id });
    }

    if (b.type === 'chat_media_chunk') {
      const attachment = chatOf(d).find(message => message.attachment?.id === b.ref)?.attachment;
      if (!attachment?.drive) return no(404, 'Chat attachment not found.');
      if (!config) return no(409, 'The group host must reconnect Google Drive to load this attachment.');
      if (attachment.driveAccountSub && config.driveAccountSub && attachment.driveAccountSub !== config.driveAccountSub) {
        return no(409, 'This attachment belongs to a different Google account. The host must reconnect the account that uploaded it.');
      }
      const helper = await useDrive(), status = await helper.getMediaStatus(b.ref);
      if (status.notFound) return no(404, 'This attachment is not accessible in the connected Google Drive account.');
      if (status.trashed) return no(410, 'This attachment has been moved to Google Drive trash.');
      const meta = await helper.verifyChatUpload(b.ref);
      if (!meta?.id || Number(meta.size) !== Number(attachment.size) || meta.mimeType !== attachment.mimeType) {
        return no(502, 'Google Drive could not verify the saved chat image. Retry loading it.');
      }
      const offset = Number(b.offset), length = Number(b.length), total = Number(meta.size);
      if (!Number.isInteger(offset) || !Number.isInteger(length) || offset < 0 || offset % 3 !== 0 ||
          length < 1 || length > 3 * 1024 * 1024 || offset + length > total) {
        return no(400, 'Invalid attachment range.');
      }
      const end = offset + length - 1;
      const range = await helper.rawRange(b.ref, offset, end);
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
          uploadSession.mime !== mime || uploadSession.size !== total ||
          uploadSession.driveConnectionId !== config?.driveConnectionId) {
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
      if (!config.driveConnectionId) config.driveConnectionId = randomUUID();
      const upload = await (await useDrive()).startChatUpload(group.name, fileName, mime, size, new URL(req.headers.origin).origin);
      if (store) await sql`update hg2_groups set drive = ${seal(config)} where id = ${gid}`;
      return res.json({ uploadToken: seal({
        uploadUrl: upload.uploadUrl, gid, sub: me.sub, size, mime,
        driveAccountSub: config.driveAccountSub || null, driveConnectionId: config.driveConnectionId,
        exp: Date.now() + 15 * 60 * 1000
      }) });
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
        attachment: {
          id: fileId, name: str(b.name, 100) || meta.name || 'Chat image', mimeType: mime, size, drive: true,
          driveAccountSub: config.driveAccountSub || null, driveConnectionId: config.driveConnectionId
        }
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
          message.attachment = {
            id: verified.id, name: attachment.name || verified.name, kind: 'image', drive: true,
            mimeType: verified.mimeType, size: Number(verified.size),
            driveAccountSub: config.driveAccountSub || null, driveConnectionId: config.driveConnectionId
          };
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
