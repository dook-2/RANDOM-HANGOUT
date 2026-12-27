import { randomInt, createHmac } from 'node:crypto';
import { isIP } from 'node:net';

// Game and activity vocabulary. Keep this list at 100+ unique, URL-safe words.
export const GAME_WORDS = [
  'arcade','badminton','bingo','bocce','bowling','bridge','checkers','chess','clue','cornhole',
  'cricket','croquet','darts','domino','foosball','football','frisbee','golf','handball',
  'hockey','jenga','jigsaw','kabaddi','keno','kickball','lacrosse','ludo','mahjong','marbles',
  'monopoly','netball','paddle','pictionary','pingpong','poker','pool','puzzles','racing','racket',
  'riddles','rugby','scrabble','skating','skiing','snooker','soccer','solitaire','squash','tag',
  'tennis','tetris','trivia','volleyball','wrestling','yoga','zumba','archery','backgammon','baseball',
  'basketball','battleship','billiards','boomerang','carrom','catapult','charades','checkmate','chessbox',
  'dodgeball','doubles','escape','fencing','fishing','fourinarow','gymnastics','hideandseek','hopscotch','horseshoes',
  'icehockey','javelin','jump rope','karting','kite','knockout','marathon','minigolf','orienteering','paintball',
  'parachute','pickleball','playground','quidditch','reversi','ring toss','rowing','sailing','shuffleboard','skipping',
  'softball','speedway','spelling','sprint','stickball','tabletennis','tugofwar','ultimate','unicycle','waterpolo',
  'wordsearch','wordplay','wiffleball','wingspan','yahtzee','dartsboard','foosballtable','goalball','laser tag','paddleball'
].map(word => word.trim().replace(/\s+/g, ''));

if (new Set(GAME_WORDS).size < 100) throw new Error('Invite vocabulary must contain at least 100 unique words.');

export function generateInviteCode() {
  const chosen = new Set();
  while (chosen.size < 3) chosen.add(GAME_WORDS[randomInt(GAME_WORDS.length)]);
  return [...chosen, String(randomInt(100)).padStart(2, '0')].join('-');
}

export function extractInviteCode(value) {
  const raw = String(value ?? '').trim();
  const linked = raw.match(/#join=([^&]+)/i);
  if (!linked) return raw;
  try { return decodeURIComponent(linked[1]); } catch { return linked[1]; }
}

export function normalizeInvite(value) {
  let raw = extractInviteCode(value);
  const readable = raw.toLowerCase().replace(/[_\s]+/g, '-').replace(/-+/g, '-');
  if (/^[a-z]+-[a-z]+-[a-z]+-\d{2}$/.test(readable)) return readable;

  const compact = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (compact.startsWith('HANG') && compact.length === 14) {
    return `HANG-${compact.slice(4, 9)}-${compact.slice(9)}`;
  }
  // Preserve legacy high-entropy invitation-link tokens during the transition.
  return raw;
}

export const inviteAttemptLimitReached = attempts => Number(attempts) > 20;

// Hash only a single IP supplied by Vercel; never persist the raw address.
export function inviteIpHash(value, secret) {
  const ip = String(value ?? '').trim();
  if (!secret || ip.includes(',') || isIP(ip) === 0) return '';
  return createHmac('sha256', secret).update(ip).digest('hex');
}

// Higher than the per-account limit to reduce false positives behind shared NATs.
export const inviteIpAttemptLimitReached = attempts => Number(attempts) > 100;
