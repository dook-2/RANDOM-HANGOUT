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

// Drive, limited to files this app creates (drive.file).
async function call(access, address, options = {}) {
  const r = await fetch(address, { ...options, headers: { Authorization: `Bearer ${access}`, ...options.headers } });
  if (!r.ok) throw new Error('Google Drive request failed. A host may need to reconnect Drive.');
  return r;
}
export async function drive(config) {
  const { access_token: access } = await token({ grant_type: 'refresh_token', refresh_token: config.refresh });
  config.folders ||= {};
  const folder = async (key, name, parent) => config.folders[key] ||= (await (await call(access, 'https://www.googleapis.com/drive/v3/files', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, mimeType: 'application/vnd.google-apps.folder', parents: parent ? [parent] : undefined }) })).json()).id;
  return {
    async startChatUpload(groupName, fileName, mime, size) {
      const root = await folder('root', `The Random Hangout - ${groupName}`);
      const target = await folder('chatMedia', 'Chat Media', root);
      const r = await call(access, 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,size,parents', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Upload-Content-Type': mime, 'X-Upload-Content-Length': String(size), Origin: new URL(String(process.env.APP_URL).trim()).origin }, body: JSON.stringify({ name: fileName, parents: [target] }) });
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
    async verifyChatUpload(id) { return (await call(access, `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?fields=id,name,mimeType,size,parents`)).json(); },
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
