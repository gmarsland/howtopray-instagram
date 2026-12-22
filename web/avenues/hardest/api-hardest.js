// "What is the hardest part of praying for someone who is sick?" (23 December 2026), the question on /hardest.
// POST /api/hardest { id, answer }   keeps one answer for each browser; a later answer replaces the earlier one. id is a random
//                                    number the reader's own browser made; it is turned into a code that cannot be turned back.
//                                    No name, email or address is kept.
// GET  /api/hardest                  { people, counts: { words, nothing, still, willing, far, ask } }   numbers only.
// Kept in the private Blob store, last in its list (z-), so that the audiobook files are always listed first.
// Test versions count in their own place.
import { createHmac } from 'node:crypto';
import { put, list } from '@vercel/blob';
import { json } from '../lib/util.js';

const ROOT = process.env.VERCEL_ENV === 'production' ? 'z-hardest/' : 'z-hardest-test/';
const ANSWERS = ['words', 'nothing', 'still', 'willing', 'far', 'ask'];

let minute = 0, taps = 0; // a simple brake, for each running copy of this function

export async function POST(request) {
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return json({ ok: false }, 403);
  let body = {};
  try { body = JSON.parse((await request.text()).slice(0, 500)) || {}; } catch {}
  const id = String(body.id || '');
  if (!/^[a-z0-9]{16,40}$/.test(id) || !ANSWERS.includes(body.answer)) return json({ ok: false }, 400);
  const secret = process.env.LINK_SECRET;
  if (!secret) return json({ ok: false }, 503);
  const now = Date.now();
  if (Math.floor(now / 6e4) !== minute) { minute = Math.floor(now / 6e4); taps = 0; }
  if (++taps > 60) return json({ ok: false }, 429);
  const who = createHmac('sha256', secret).update('hardest|' + id).digest('hex').slice(0, 20);
  try {
    // the answer is in the file's name, so that the list alone is enough to count; the latest one for each code counts
    await put(`${ROOT}${who}_${now}_${body.answer}.txt`, '1', { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'text/plain' });
  } catch (e) {
    console.error('hardest: ' + (e && e.message));
    return json({ ok: false }, 502);
  }
  return json({ ok: true });
}

export async function GET() {
  const latest = new Map();
  try {
    let cursor;
    for (let i = 0; i < 20; i++) {
      const r = await list({ prefix: ROOT, cursor, limit: 1000 });
      for (const b of r.blobs) {
        const [who, at, answer] = b.pathname.slice(ROOT.length).replace(/\.txt$/, '').split('_');
        if (!ANSWERS.includes(answer)) continue;
        if (!latest.has(who) || latest.get(who).at < +at) latest.set(who, { at: +at, answer });
      }
      if (!r.hasMore) break;
      cursor = r.cursor;
    }
  } catch (e) {
    console.error('hardest: ' + (e && e.message));
    return json({ ok: false }, 502);
  }
  const counts = Object.fromEntries(ANSWERS.map((a) => [a, 0]));
  for (const { answer } of latest.values()) counts[answer]++;
  return json({ people: latest.size, counts }, 200, { 'cache-control': 'public, max-age=0, s-maxage=60' });
}
