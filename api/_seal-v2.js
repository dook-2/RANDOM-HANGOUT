import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
const key = () => { if (!process.env.SESSION_KEY) throw new Error('Set SESSION_KEY.'); return createHash('sha256').update(process.env.SESSION_KEY).digest(); };
export function seal(o) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([c.update(JSON.stringify(o)), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), data]).toString('base64url');
}
export function unseal(s) {
  const b = Buffer.from(s, 'base64url'), d = createDecipheriv('aes-256-gcm', key(), b.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(b.subarray(12, 28));
  return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]));
}
