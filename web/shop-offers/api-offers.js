// POST /api/offers  { email, company (a trap for robots) }   from the form in the shop: sends one email with a button. Nothing is kept.
// GET  /api/offers?do=yes|stop&e=...&t=...   the page behind the link: one button, so a mail scanner cannot press it for anyone
// POST /api/offers?do=yes|stop&e=...&t=...   puts the reader on the list "Shop offers", or takes them off it (lib/offers.js)
import { json, readBody, page, esc, EMAIL } from '../lib/util.js';
import { resendReady, sendEmail } from '../lib/resend.js';
import { createHash, createHmac, randomUUID } from 'node:crypto';
import { put, list } from '@vercel/blob';
import { SHOP, link, reader, addToList, takeOffList, askEmail } from '../lib/offers.js';

const ORIGIN = (process.env.SITE_URL || 'https://howtoprayforthesickandexpectamiracle.com').replace(/\/+$/, '');
const live = () => process.env.VERCEL_ENV === 'production';
const fromShop = (request) => [SHOP, 'https://www.jesusisthehealer.shop'].includes(request.headers.get('origin'));
const cors = (request) => {
  const o = request.headers.get('origin') || '';
  return fromShop(request) ? { 'access-control-allow-origin': o, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST', vary: 'origin' } : {};
};
const T = 'Offers in the shop';
const say = (body, status) => page(T, `<h1>${T}</h1>${body}<p style="margin-top:1.4rem"><a href="${SHOP}/">To the shop</a></p>`, status);
const bad = () => say('<p>This link is not complete. Please open it again from the email, or reply to that email and tell us what you would like.</p>', 400);

// ---------- the brake ----------
// A robot can type strangers' addresses into the form, or say that it comes from the shop when it does not. So the emails that
// ask are counted, in the private Blob store: at most 3 an hour for one visitor, 20 an hour and 60 a day for everyone together.
// The visitor is a code made from the internet address and the day. It cannot be turned back, and it is another code tomorrow.
// Each ask is counted again after it is written down, so that asks sent in the same second see each other.
const ROOT = 'z-offers-ask/';
export async function room(request, now = Date.now()) {
  const secret = process.env.LINK_SECRET, address = (request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  if (!secret || !address) return false;
  const [day, time] = new Date(now).toISOString().split('T'), hour = time.slice(0, 2);
  const who = createHmac('sha256', secret).update(`offers|${day}|${address}`).digest('hex').slice(0, 20);
  const free = async (mine) => { // mine: 1 once this ask is written down, 0 before
    const names = (await list({ prefix: `${ROOT}${day}/`, limit: 1000 })).blobs.map((b) => b.pathname.slice(ROOT.length + day.length + 1));
    const inHour = names.filter((n) => n.startsWith(hour + '_'));
    return names.length < 60 + mine && inHour.length < 20 + mine && inHour.filter((n) => n.split('_')[1] === who).length < 3 + mine;
  };
  if (!await free(0)) return false; // an ask that is refused is not written down, so one robot cannot use up everyone's room
  await put(`${ROOT}${day}/${hour}_${who}_${randomUUID()}.txt`, '1', { access: 'private', addRandomSuffix: false, contentType: 'text/plain' });
  return free(1);
}

export function OPTIONS(request) { return new Response(null, { status: 204, headers: cors(request) }); }

export async function GET(request) {
  const url = new URL(request.url), r = reader(url);
  if (!r) return bad();
  const yes = r.act === 'yes';
  return say(`<p>${yes ? 'We write once when an offer opens, and never beforehand. Each email has a link to stop them.' : 'This stops the offer emails only. Any other emails you asked for from us will still come.'}</p>
<p>${yes ? 'Send them to' : 'Stop them for'} <strong>${esc(r.email)}</strong>?</p>
<form method="post" action="${esc(url.pathname + url.search)}"><button type="submit">${yes ? 'Yes, tell me' : 'Yes, stop them'}</button></form>`);
}

export async function POST(request) {
  const url = new URL(request.url);
  if (url.searchParams.has('do')) {
    const r = reader(url);
    if (!r) return bad();
    if (!resendReady() || !live()) return say('<p>This is a test version of the website. Nothing was saved.</p>');
    try { await (r.act === 'yes' ? addToList : takeOffList)(r.email); } catch (e) {
      console.error('offers: ' + r.act + ': ' + e.message);
      return say('<p>That did not work, and nothing was changed. Please try again in a minute.</p>', 502);
    }
    return say(r.act === 'yes' ? '<p>Thank you. We will write when the next offer opens.</p><p class="g">Jesus is the healer. Keep seeing your doctor.</p>' : '<p>Done. No more offer emails will come to you.</p><p class="g">Jesus is the healer.</p>');
  }
  if (!fromShop(request)) return json({ ok: false }, 403); // only the form in the shop asks, and nothing is sent for anyone else
  const h = cors(request), body = await readBody(request), email = String(body.email || '').trim().toLowerCase().slice(0, 254);
  const thanks = () => json({ ok: true, message: 'Please look in your email, and press the button there. Then you are on the list.' }, 200, h);
  const sorry = () => json({ ok: false, message: 'That did not go through. Please try again in a few minutes.' }, 503, h);
  if (body.company) return thanks(); // a robot filled the hidden field
  if (!EMAIL.test(email)) return json({ ok: false, message: 'Please enter a full email address, like name@example.com.' }, 400, h);
  if (!live()) return json({ ok: true, test: true, message: 'This is a test version of the website. Nothing was sent.' }, 200, h);
  const yes = resendReady() && link(ORIGIN, 'yes', email);
  if (!yes) return sorry();
  try {
    if (!await room(request)) { console.error('offers: over the limit, nothing sent'); return json({ ok: false, message: 'Too many people are asking just now. Please try again in an hour or two.' }, 429, h); }
  } catch (e) { console.error('offers: the count could not be read: ' + (e && e.message)); return sorry(); }
  try {
    // the key lets one address be asked once a day, however often it is typed in
    const key = 'offers-ask-' + createHash('sha256').update(email).digest('hex').slice(0, 32);
    const r = await sendEmail({ to: email, ...askEmail({ yes, postal: process.env.POSTAL_ADDRESS }), idempotencyKey: key });
    if (!r.ok) { console.error('offers: not asked', r.status); return sorry(); }
  } catch { console.error('offers: Resend could not be reached'); return sorry(); }
  return thanks();
}
