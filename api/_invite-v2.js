import { randomBytes } from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateInviteCode() {
  const chars = [...randomBytes(10)].map(byte => ALPHABET[byte & 31]).join('');
  return `HANG-${chars.slice(0, 5)}-${chars.slice(5)}`;
}

export function normalizeInvite(value) {
  let raw = String(value ?? '').trim();
  const linked = raw.match(/#join=([^&]+)/i);
  if (linked) {
    try { raw = decodeURIComponent(linked[1]); } catch { raw = linked[1]; }
  }
  const compact = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (compact.startsWith('HANG') && compact.length === 14) {
    return `HANG-${compact.slice(4, 9)}-${compact.slice(9)}`;
  }
  // Preserve legacy high-entropy link tokens during the transition.
  return raw;
}
