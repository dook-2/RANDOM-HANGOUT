import { randomBytes } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { authLink, exchange, cookie, readCookie, session, seal, unseal } from './_google-v2.js';

export default async function handler(req, res) {
  const home = '/index-v2.html';
  try {
    const { code, state, go, g } = req.query;
    if (go === 'logout') { res.setHeader('Set-Cookie', cookie('hs', '', 0)); return res.redirect(home); }
    if (go) {
      const nonce = randomBytes(16).toString('hex');
      res.setHeader('Set-Cookie', cookie('ho', seal({ nonce, gid: go === 'drive' ? String(g) : '' }), 600));
      return res.redirect(authLink(go === 'drive'
        ? { scope: 'https://www.googleapis.com/auth/drive.file', access_type: 'offline', prompt: 'consent', state: nonce }
        : { scope: 'openid email profile', prompt: 'select_account', state: nonce }));
    }
    const saved = unseal(readCookie(req, 'ho'));
    if (!state || state !== saved.nonce) throw new Error('Bad state');
    const out = await exchange(String(code));
    const cookies = [cookie('ho', '', 0)];
    if (saved.gid) {
      const me = session(req), sql = neon(process.env.DATABASE_URL);
      const [m] = await sql`select 1 from hg2_members where gid = ${saved.gid} and sub = ${me?.sub || ''} and role = 'host'`;
      if (!m || !out.refresh_token) throw new Error('Not allowed');
      await sql`update hg2_groups set drive = ${seal({ refresh: out.refresh_token, folders: {} })} where id = ${saved.gid}`;
    } else {
      // The ID token comes straight from Google over TLS; still check who it is for.
      const id = JSON.parse(Buffer.from(out.id_token.split('.')[1], 'base64url'));
      if (id.aud !== process.env.GOOGLE_CLIENT_ID || !/accounts\.google\.com$/.test(id.iss) || id.exp * 1000 < Date.now() || !id.email_verified) throw new Error('Bad token');
      cookies.push(cookie('hs', seal({ sub: id.sub, name: id.name || id.email.split('@')[0], exp: Date.now() + 14 * 864e5 }), 14 * 86400));
    }
    res.setHeader('Set-Cookie', cookies);
    res.redirect(home);
  } catch (err) {
    console.error(err);
    res.status(400).send('That did not work. Go back to the app and try again.');
  }
}
