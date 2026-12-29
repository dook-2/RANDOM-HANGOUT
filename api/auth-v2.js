import { randomBytes, randomUUID } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { authLink, exchange, cookie, readCookie, session, seal, unseal } from './_google-v2.js';
import { InvalidSealedValueError } from './_seal-v2.js';

export default async function handler(req, res) {
  const home = '/index-v2.html';
  try {
    const { code, state, go, g } = req.query;
    if (go === 'logout') {
      try {
        const me = session(req);
        if (me?.sid) {
          const sql = neon(process.env.RANDOM_HANGOUT_DATABASE_URL || process.env.DATABASE_URL);
          await sql`update hg2_sessions set revoked_at = now() where sid = ${me.sid} and sub = ${me.sub} and revoked_at is null`;
        }
      } catch (error) { console.error('Session revocation failed:', error); }
      res.setHeader('Set-Cookie', cookie('hs', '', 0));
      return res.redirect(home);
    }
    if (go) {
      const nonce = randomBytes(16).toString('hex');
      res.setHeader('Set-Cookie', cookie('ho', seal({ nonce, gid: go === 'drive' ? String(g) : '' }), 600));
      return res.redirect(authLink(go === 'drive'
        ? { scope: 'openid email profile https://www.googleapis.com/auth/drive.file', access_type: 'offline', prompt: 'consent', state: nonce }
        : { scope: 'openid email profile', prompt: 'select_account', state: nonce }));
    }
    const stateCookie = readCookie(req, 'ho');
    if (!stateCookie) return res.status(400).send('Your sign-in session expired. Start again.');
    let saved;
    try { saved = unseal(stateCookie); }
    catch (error) {
      if (error instanceof InvalidSealedValueError) return res.status(400).send('Your sign-in session is invalid. Start again.');
      throw error;
    }
    if (!state || state !== saved.nonce) throw new Error('Bad state');
    const out = await exchange(String(code));
    const cookies = [cookie('ho', '', 0)];
    if (saved.gid) {
      const me = session(req), sql = neon(process.env.RANDOM_HANGOUT_DATABASE_URL || process.env.DATABASE_URL);
      const [active] = await sql`select 1 from hg2_sessions where sid = ${me?.sid || ''} and sub = ${me?.sub || ''} and revoked_at is null and expires_at > now()`;
      if (!active) throw new Error('Session expired. Sign in again.');
      const [m] = await sql`select 1 from hg2_members where gid = ${saved.gid} and sub = ${me.sub} and role = 'host'`;
      if (!m || !out.refresh_token || !out.id_token) throw new Error('Not allowed');
      const verifyUrl = new URL('https://oauth2.googleapis.com/tokeninfo');
      verifyUrl.searchParams.set('id_token', out.id_token);
      const verification = await fetch(verifyUrl);
      const identity = await verification.json();
      const issuerOk = identity.iss === 'https://accounts.google.com' || identity.iss === 'accounts.google.com';
      if (!verification.ok || identity.aud !== process.env.GOOGLE_CLIENT_ID || !issuerOk ||
          !identity.sub || Number(identity.exp) * 1000 <= Date.now()) {
        throw new Error('Google Drive account could not be verified.');
      }
      await sql`update hg2_groups set drive = ${seal({
        refresh: out.refresh_token, folders: {}, driveAccountSub: identity.sub,
        driveAccountEmail: identity.email || null, driveConnectionId: randomUUID()
      })} where id = ${saved.gid}`;
    } else {
      // Verify the token with Google. Decoding an ID-token payload does not verify its signature.
      if (!out.id_token) throw new Error('Google did not return an ID token.');
      const verifyUrl = new URL('https://oauth2.googleapis.com/tokeninfo');
      verifyUrl.searchParams.set('id_token', out.id_token);
      const verification = await fetch(verifyUrl);
      const id = await verification.json();
      const issuerOk = id.iss === 'https://accounts.google.com' || id.iss === 'accounts.google.com';
      const emailVerified = id.email_verified === true || id.email_verified === 'true';
      if (!verification.ok || id.aud !== process.env.GOOGLE_CLIENT_ID || !issuerOk ||
          !id.sub || Number(id.exp) * 1000 <= Date.now() || !emailVerified) {
        throw new Error('Google sign-in could not be verified.');
      }
      const accountName = id.name || (id.email ? id.email.split('@')[0] : 'Hangout member');
      const issuedAt = Date.now();
      const sessionLifetimeMs = 7 * 864e5;
      const sid = randomUUID();
      const expiresAt = new Date(issuedAt + sessionLifetimeMs);
      const sql = neon(process.env.RANDOM_HANGOUT_DATABASE_URL || process.env.DATABASE_URL);
      await sql`create table if not exists hg2_sessions (sid text primary key, sub text not null, created_at timestamptz not null default now(), expires_at timestamptz not null, revoked_at timestamptz)`;
      await sql`create index if not exists hg2_sessions_sub_active_idx on hg2_sessions (sub, expires_at) where revoked_at is null`;
      await sql`delete from hg2_sessions where expires_at < now() - interval '30 days'`;
      await sql`insert into hg2_sessions (sid, sub, expires_at) values (${sid}, ${id.sub}, ${expiresAt.toISOString()})`;
      cookies.push(cookie('hs', seal({ sid, sub: id.sub, name: accountName, iat: issuedAt, exp: issuedAt + sessionLifetimeMs }), sessionLifetimeMs / 1000));
    }
    res.setHeader('Set-Cookie', cookies);
    res.redirect(home);
  } catch (err) {
    if (err instanceof InvalidSealedValueError) return res.status(400).send('Your sign-in session is invalid. Start again.');
    console.error(err);
    res.status(400).send('That did not work. Go back to the app and try again.');
  }
}
