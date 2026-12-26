import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
export class InvalidSealedValueError extends Error {
  constructor() { super('The sealed value is missing, malformed, or invalid.'); this.name = 'InvalidSealedValueError'; }
}
const key = () => { if (!process.env.SESSION_KEY) throw new Error('Set SESSION_KEY.'); return createHash('sha256').update(process.env.SESSION_KEY).digest(); };
export function seal(o) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([c.update(JSON.stringify(o)), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), data]).toString('base64url');
}
export function unseal(s) {
  if (typeof s !== 'string' || !/^[A-Za-z0-9_-]+$/.test(s)) throw new InvalidSealedValueError();
  const b = Buffer.from(s, 'base64url');
  if (b.toString('base64url') !== s || b.length < 29) throw new InvalidSealedValueError();
  const secret = key();
  try {
    const d = createDecipheriv('aes-256-gcm', secret, b.subarray(0, 12), { authTagLength: 16 });
    d.setAuthTag(b.subarray(12, 28));
    const value = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new InvalidSealedValueError();
    return value;
  } catch (error) {
    if (error instanceof InvalidSealedValueError) throw error;
    throw new InvalidSealedValueError();
  }
}
