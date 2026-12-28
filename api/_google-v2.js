import { seal, unseal } from './_seal-v2.js';
const url = () => `${new URL(String(process.env.APP_URL).trim()).origin}/api/auth-v2`;
export const authLink = params => 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID, redirect_uri: url(), response_type: 'code', ...params });
export async function token(params) {
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID, client_secret: process.env.GOOGLE_CLIENT_SECRET, ...params }) });
  const out = await r.json();
  if (!r.ok) throw new Error('Google sign-in failed. Connect or sign in again.');
  return out;
}
export const exchange = code => token({ code, grant_type: 'authorization_code', redirect_uri: url() });
export const cookie = (name, value, age) => `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
export const readCookie = (req, name) => (req.headers.cookie || '').split('; ').find(c => c.startsWith(name + '='))?.slice(name.length + 1);
export function session(req) {
  try { const s = unseal(readCookie(req, 'hs')); return s.exp > Date.now() ? s : null; } catch { return null; }
}

// Upload one bounded chunk through the server so browser CORS does not block Drive.
export async function uploadChatChunk(uploadUrl, base64, mime, offset, total) {
  let target;
  try { target = new URL(uploadUrl); } catch { throw new Error('Invalid Google Drive upload session.'); }
  if (target.protocol !== 'https:' || target.hostname !== 'www.googleapis.com' ||
      !target.pathname.startsWith('/upload/drive/v3/files') || !target.searchParams.has('upload_id')) {
    throw new Error('Invalid Google Drive upload session.');
  }
  if (!Number.isInteger(total) || total < 1 || total > 10 * 1024 * 1024 ||
      !Number.isInteger(offset) || offset < 0 || offset % (256 * 1024) !== 0 ||
      !/^image\/(jpeg|png|gif|webp|avif|bmp|tiff|heic|heif)$/i.test(mime)) {
    throw new Error('Invalid image chunk metadata.');
  }
  if (typeof base64 !== 'string' || base64.length > 1400000 ||
      !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64)) {
    throw new Error('Invalid image chunk data.');
  }
  const bytes = Buffer.from(base64, 'base64');
  if (!bytes.length || bytes.toString('base64') !== base64 || bytes.length > 1024 * 1024 ||
      offset + bytes.length > total) throw new Error('Invalid image chunk size.');
  const end = offset + bytes.length;
  const finalChunk = end === total;
  if (!finalChunk && bytes.length !== 1024 * 1024) throw new Error('Image chunks must be 1 MB except for the final chunk.');
  const response = await fetch(target, {
    method: 'PUT',
    headers: { 'Content-Type': mime, 'Content-Range': `bytes ${offset}-${end - 1}/${total}` },
    body: bytes
  });
  if (response.status === 308) {
    const range = /^bytes=0-(\d+)$/.exec(response.headers.get('Range') || '');
    if (finalChunk || !range || Number(range[1]) !== end - 1) throw new Error('Google Drive did not confirm the uploaded image chunk.');
    return { complete: false, nextOffset: end };
  }
  if (response.status === 200 || response.status === 201) {
    if (!finalChunk) throw new Error('Google Drive completed the upload before all image data was sent.');
    const file = await response.json();
    if (!file?.id) throw new Error('Google Drive did not return the uploaded file ID.');
    return { complete: true, file };
  }
  throw new Error(`Google Drive rejected the image chunk (HTTP ${response.status}).`);
}

// Drive, limited to files this app creates (drive.file).
async function call(access, address, options = {}) {
  const r = await fetch(address, { ...options, headers: { Authorization: `Bearer ${access}`, ...options.headers } });
  if (!r.ok) throw new Error('Google Drive request failed. A host may need to reconnect Drive.');
  return r;
}
export async function uploadEventChunk(uploadUrl, base64, mime, offset, total) {
  let target;
  try { target = new URL(uploadUrl); } catch { throw new Error('Invalid Google Drive event upload session.'); }
  if (target.protocol !== 'https:' || target.hostname !== 'www.googleapis.com' ||
      !target.pathname.startsWith('/upload/drive/v3/files') || !target.searchParams.has('upload_id')) {
    throw new Error('Invalid Google Drive event upload session.');
  }
  if (!Number.isSafeInteger(total) || total < 1 || total > 10 * 1024 * 1024 ||
      !Number.isSafeInteger(offset) || offset < 0 || offset % (768 * 1024) !== 0 ||
      !/^[\w.+-]+\/[\w.+-]+$/.test(mime)) throw new Error('Invalid event media chunk metadata.');
  if (typeof base64 !== 'string' || base64.length > 1100000 ||
      !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64)) {
    throw new Error('Invalid event media chunk data.');
  }
  const bytes = Buffer.from(base64, 'base64');
  if (!bytes.length || bytes.toString('base64') !== base64 || bytes.length > 768 * 1024 ||
      offset + bytes.length > total || (offset + bytes.length < total && bytes.length !== 768 * 1024)) {
    throw new Error('Invalid event media chunk size.');
  }
  const end = offset + bytes.length, finalChunk = end === total;
  const response = await fetch(target, { method: 'PUT',
    headers: { 'Content-Type': mime, 'Content-Range': `bytes ${offset}-${end - 1}/${total}` }, body: bytes });
  if (response.status === 308) {
    const range = /^bytes=0-(\d+)$/.exec(response.headers.get('Range') || '');
    if (finalChunk || !range || Number(range[1]) !== end - 1) throw new Error('Google Drive did not confirm the event media chunk.');
    return { complete: false, nextOffset: end };
  }
  if (response.status === 200 || response.status === 201) {
    if (!finalChunk) throw new Error('Google Drive completed the event media upload before all chunks arrived.');
    const file = await response.json();
    if (!file?.id) throw new Error('Google Drive did not return the uploaded event media ID.');
    return { complete: true, nextOffset: end, file };
  }
  throw new Error(`Google Drive rejected the event media chunk (HTTP ${response.status}).`);
}
export async function drive(config) {
  const { access_token: access } = await token({ grant_type: 'refresh_token', refresh_token: config.refresh });
  config.folders ||= {};
  const folder = async (key, name, parent) => config.folders[key] ||= (await (await call(access, 'https://www.googleapis.com/drive/v3/files', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, mimeType: 'application/vnd.google-apps.folder', parents: parent ? [parent] : undefined }) })).json()).id;
  return {
    async getMediaStatus(id) {
      if (!id || !/^[A-Za-z0-9_-]+$/.test(id)) throw new Error('Invalid Google Drive media ID.');
      const response = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?fields=id,trashed`, { headers: { Authorization: `Bearer ${access}` } });
      if (response.status === 404) return { found: false, trashed: false, notFound: true };
      if (!response.ok) throw new Error('Google Drive request failed. A host may need to reconnect Drive.');
      const file = await response.json();
      if (!file?.id) throw new Error('Google Drive returned an incomplete media status.');
      return { found: true, trashed: file.trashed === true };
    },
    async listFolderFiles(folderId) {
      if (!folderId || !/^[A-Za-z0-9_-]+$/.test(folderId)) throw new Error('Invalid Google Drive folder reference.');
      const files = new Map(); let pageToken = ''; const seen = new Set();
      do {
        const address = new URL('https://www.googleapis.com/drive/v3/files');
        address.searchParams.set('q', `'${folderId}' in parents`);
        address.searchParams.set('pageSize', '1000');
        address.searchParams.set('fields', 'nextPageToken,files(id,trashed)');
        address.searchParams.set('supportsAllDrives', 'true');
        address.searchParams.set('includeItemsFromAllDrives', 'true');
        if (pageToken) address.searchParams.set('pageToken', pageToken);
        const response = await call(access, address.toString()), page = await response.json();
        if (!Array.isArray(page.files)) throw new Error('Google Drive returned an incomplete media listing.');
        for (const file of page.files) if (file?.id) files.set(file.id, file.trashed === true);
        pageToken = page.nextPageToken || '';
        if (pageToken && seen.has(pageToken)) throw new Error('Google Drive returned a repeated media page.');
        if (pageToken) seen.add(pageToken);
      } while (pageToken);
      return files;
    },
    async startChatUpload(groupName, fileName, mime, size, appOrigin) {
      const root = await folder('root', `The Random Hangout - ${groupName}`);
      const target = await folder('chatMedia', 'Chat Media', root);
      const r = await call(access, 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,size,parents', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Upload-Content-Type': mime, 'X-Upload-Content-Length': String(size), Origin: appOrigin }, body: JSON.stringify({ name: fileName, parents: [target] }) });
      const uploadUrl = r.headers.get('Location');
      if (!uploadUrl) throw new Error('Google Drive did not create an upload session. Reconnect Drive and try again.');
      return { uploadUrl, folderId: target };
    },
    async uploadChat(groupName, base64, fileName, mime = 'image/jpeg') {
      const root = await folder('root', `The Random Hangout - ${groupName}`);
      const target = await folder('chatMedia', 'Chat Media', root);
      const body = `--x\r\nContent-Type: application/json\r\n\r\n${JSON.stringify({ name: fileName, parents: [target] })}\r\n--x\r\nContent-Type: ${mime}\r\nContent-Transfer-Encoding: base64\r\n\r\n${base64}\r\n--x--`;
      return (await (await call(access, 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,parents', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=x' }, body })).json());
    },
    async startEventUpload(groupName, event, kind, fileName, mime, size, appOrigin) {
      const top = { Receipt: 'Receipts', File: 'Files' }[kind] || 'Gallery';
      const root = await folder('root', `The Random Hangout - ${groupName}`);
      const master = await folder(top, top, root);
      const target = await folder(`${top}:${event.id}`, `${event.title} [${event.id.slice(0, 8)}]`, master);
      const response = await call(access, 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,size,parents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Upload-Content-Type': mime, 'X-Upload-Content-Length': String(size), Origin: appOrigin },
        body: JSON.stringify({ name: fileName, parents: [target] })
      });
      const uploadUrl = response.headers.get('Location');
      if (!uploadUrl) throw new Error('Google Drive did not create an event media upload session.');
      return { uploadUrl };
    },
    async verifyChatUpload(id) { return (await call(access, `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?fields=id,name,mimeType,size,parents`)).json(); },
    async verifyEventUpload(id, event, kind) {
      const top = { Receipt: 'Receipts', File: 'Files' }[kind] || 'Gallery';
      const parent = config.folders?.[`${top}:${event.id}`];
      if (!parent) return null;
      const meta = await this.verifyChatUpload(id);
      return meta?.parents?.includes(parent) ? meta : null;
    },
    async upload(groupName, event, kind, base64, fileName, mime = 'image/jpeg') {
      const top = { Receipt: 'Receipts', File: 'Files' }[kind] || 'Gallery';
      const root = await folder('root', `The Random Hangout - ${groupName}`);
      const master = await folder(top, top, root);
      const target = await folder(`${top}:${event.id}`, `${event.title} [${event.id.slice(0, 8)}]`, master);
      const body = `--x\r\nContent-Type: application/json\r\n\r\n${JSON.stringify({ name: fileName || `${kind}-${Date.now()}.jpg`, parents: [target] })}\r\n--x\r\nContent-Type: ${mime}\r\nContent-Transfer-Encoding: base64\r\n\r\n${base64}\r\n--x--`;
      return (await (await call(access, 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=x' }, body })).json()).id;
    },
    async galleryLink(groupName, event) {
      const root = await folder('root', `The Random Hangout - ${groupName}`);
      const master = await folder('Gallery', 'Gallery', root);
      const target = await folder(`Gallery:${event.id}`, `${event.title} [${event.id.slice(0, 8)}]`, master);
      return `https://drive.google.com/drive/folders/${encodeURIComponent(target)}`;
    },
    async raw(id) { return Buffer.from(await (await call(access, `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media`)).arrayBuffer()).toString('base64'); },
    async rawRange(id, start, end) {
      const response = await call(access, `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media`, { headers: { Range: `bytes=${start}-${end}` } });
      return {
        status: response.status,
        contentRange: response.headers.get('Content-Range'),
        bytes: Buffer.from(await response.arrayBuffer())
      };
    },
    async get(id, mime = 'image/jpeg') {
      const r = await call(access, `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media`);
      return `data:${mime};base64,` + Buffer.from(await r.arrayBuffer()).toString('base64');
    }
  };
}
export { seal, unseal };
