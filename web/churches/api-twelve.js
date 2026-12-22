// The page /twelve/<code>: one of a church's twelve opens the book from their invitation.
//   GET  /api/twelve?code=...   says what the invitation is, and never uses it (message apps open links by themselves)
//   POST /api/twelve { code }   uses it once, and gives back the reader's own key to the audiobook
// States: good, used, unknown, later (could not check just now), closed (the app's side is not connected yet).
import { json, readBody } from '../lib/util.js';
import { makeKey } from '../lib/audiobook.js';

const CODE = /^[0-9a-f]{10}$/;

// The one place that asks the prayer app. Until the app can check a code, the live site says "closed".
// A test version answers for four pretend codes, so that every state can be seen.
async function invitation(code, use) {
  if (process.env.VERCEL_ENV === 'production') return 'closed';
  return { aaaaaaaaaa: 'good', bbbbbbbbbb: 'used', cccccccccc: 'later', dddddddddd: 'closed' }[code] || 'unknown';
}

async function check(code, use) {
  if (!CODE.test(code)) return 'unknown';
  try { return await invitation(code, use); } catch (e) { console.error('invitation check failed', e.message); return 'later'; }
}

export async function GET(request) {
  return json({ state: await check(new URL(request.url).searchParams.get('code') || '', false) });
}

export async function POST(request) {
  const code = String((await readBody(request)).code || '');
  const key = makeKey('twelve_' + code);
  if (!key) return json({ state: 'later' }); // nothing is used if the book could not be opened
  const state = await check(code, true);
  return json(state === 'good' ? { state, key } : { state });
}
