// GET  /api/course/letters          Vercel runs it every hour (vercel.json "crons"), on the live site only. It sends the letter of the day to each buyer, once.
// GET  /api/course/letters?dry=1    reads everything and sends nothing; with &at=2027-01-01T09:00:00Z for that moment. It never says how many have bought.
// GET  /api/course/letters?stop=…   asks "Stop these letters?"; POST does it. The course itself stays open.
import { json, siteOrigin } from '../../lib/util.js';
import { stripe, stripeReady } from '../../lib/stripe.js';
import { resendReady, sendEmail } from '../../lib/resend.js';
import { isPaid, makeKey, lessons } from '../../lib/course.js';
import { dueLetter, courseLetter, stopName, stopCode, readStop } from '../../lib/course-letters.js';

const SINCE = Math.floor(Date.parse('2026-12-24T00:00:00Z') / 1000), PAUSE = 250, STOP = 270e3, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function allowed(request) {
  const secret = process.env.CRON_SECRET;
  return secret ? request.headers.get('authorization') === 'Bearer ' + secret : (request.headers.get('user-agent') || '').startsWith('vercel-cron/');
}
const page = (title, body, status = 200) => new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>${title}</title></head><body style="margin:0;background:#13233f;color:#f5f0e4;font:20px/1.5 Carlito,Calibri,sans-serif"><main style="max-width:32em;margin:0 auto;padding:18vh 24px"><h1 style="font:600 36px/1.15 Gelasio,Georgia,serif;margin:0 0 14px">${title}</h1>${body}</main></body></html>`, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
const NOT = () => page('This link is not whole', '<p>Please open it from the email again, or reply to the email and we will stop the letters for you.</p>', 400);

// Whoever has stopped the letters: one empty file each in the private store.
async function stopped() {
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) return new Set();
  const { list } = await import('@vercel/blob'), out = new Set();
  for (let cursor, i = 0; i < 100; i++) { const r = await list({ prefix: 'course-stop/', limit: 1000, cursor }); r.blobs.forEach((b) => out.add(b.pathname.slice(12))); if (!r.hasMore) break; cursor = r.cursor; }
  return out;
}
// Every buyer of the course who has paid and has not had all the money back.
async function buyers(before) {
  const out = [];
  for (let after, i = 0; i < 200; i++) {
    const r = await stripe('GET', '/checkout/sessions', { limit: 100, status: 'complete', created: { gte: SINCE, lt: Math.floor(before / 1000) }, expand: ['data.payment_intent.latest_charge'], ...(after ? { starting_after: after } : {}) });
    if (!r.ok) throw new Error('Stripe ' + r.status);
    for (const s of r.data.data) if (isPaid(s) && s.customer_details?.email && !s.payment_intent?.latest_charge?.refunded) out.push(s);
    if (!r.data.has_more || !r.data.data.length) break;
    after = r.data.data.at(-1).id;
  }
  return out;
}

export async function GET(request, parts = {}) {
  const q = new URL(request.url).searchParams, began = Date.now(), dry = q.get('dry') === '1';
  if (q.has('stop')) return readStop(q.get('stop')) ? page('Stop these letters?', '<p>Your course stays open. Your link still works.</p><form method="post"><button style="font:700 20px Carlito,Calibri,sans-serif;background:#d6b668;color:#13233f;border:0;border-radius:4px;padding:15px 24px;cursor:pointer">Stop the letters</button></form>') : NOT();
  if (!dry && !allowed(request)) return json({ ok: false, message: 'Not allowed.' }, 401);
  if (!dry && process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return json({ ok: true, skipped: 'not the live site' });
  const at = (dry && Date.parse(q.get('at') || '')) || began, l = dueLetter(at);
  if (process.env.COURSE_LETTERS === 'off') return json({ ok: true, off: true });
  if (!l) return json({ ok: true, letter: null });
  if (!stripeReady() || !resendReady()) return json({ ok: false, message: 'Not set up.' }, 503);
  try {
    // A letter never says "open" about a lesson that is not there. It waits for the lesson, up to twenty hours.
    const list = await (parts.lessons || lessons)(at), late = l.needs.filter((n) => list[n].state !== 'open');
    if (late.length) console.error('course letters:', l.id, 'waits, because these lessons are not in the store:', late.join(', '));
    const all = await buyers(l.at), no = await (parts.stopped || stopped)(), due = all.filter((s) => !no.has(stopName(s.id)));
    // Somebody who bought twice gets one letter.
    const one = [...new Map(due.map((s) => [s.customer_details.email.toLowerCase(), s])).values()];
    if (dry) return json({ ok: true, dry, letter: l.id, late });
    if (late.length) return json({ ok: true, letter: l.id, late, due: one.length });
    const site = siteOrigin(request); let sent = 0, failed = 0;
    for (const s of one) {
      if (Date.now() - began > STOP) { console.error('course letters: out of time, the next hour carries on'); break; }
      const stop = site + '/api/course/letters?stop=' + stopCode(s.id);
      const r = await sendEmail({ to: s.customer_details.email, ...courseLetter(l, { link: site + '/course/watch#' + makeKey(s.id), stop, site }), headers: { 'List-Unsubscribe': `<${stop}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' }, idempotencyKey: `course-letter-${l.id}-${s.id}` }).catch((e) => ({ ok: false, status: e.message }));
      if (r.ok) sent++; else { failed++; console.error('course letters: not sent', l.id, r.status, r.data && r.data.message); }
      await sleep(parts.pause ?? PAUSE);
    }
    console.log('course letters', JSON.stringify({ letter: l.id, buyers: all.length, due: one.length, sent, failed }));
    return json({ ok: true, letter: l.id, due: one.length, sent, failed });
  } catch (e) { console.error('course letters:', e.message); return json({ ok: false }, 502); }
}

export async function POST(request) {
  const n = readStop(new URL(request.url).searchParams.get('stop'));
  if (!n) return NOT();
  try { const { put } = await import('@vercel/blob'); await put('course-stop/' + n, 'stop', { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'text/plain' }); }
  catch (e) { console.error('course letters: a stop was not kept', e.message); return page('That did not work', '<p>Please try again in a minute, or reply to the email and we will stop the letters for you.</p>', 503); }
  return page('The letters have stopped', '<p>Your course stays open, and your link still works.</p><p>Jesus is the healer.</p>');
}
