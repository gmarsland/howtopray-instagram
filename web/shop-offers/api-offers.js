// POST /api/offers  { email, company (a trap for robots) }   from the form in the shop: sends one email with a button. Nothing is kept.
// GET  /api/offers?do=yes|stop&e=...&t=...   the page behind the link: one button, so a mail scanner cannot press it for anyone
// POST /api/offers?do=yes|stop&e=...&t=...   puts the reader on the list "Shop offers", or takes them off it (lib/offers.js)
import { json, readBody, page, esc, EMAIL } from '../lib/util.js';
import { resendReady, sendEmail } from '../lib/resend.js';
import { createHash } from 'node:crypto';
import { room } from '../lib/brake.js';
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
    if (!await room(request, 'offers', { visitor: 3, hour: 20, day: 60 })) { console.error('offers: over the limit, nothing sent'); return json({ ok: false, message: 'Too many people are asking just now. Please try again in an hour or two.' }, 429, h); }
  } catch (e) { console.error('offers: the count could not be read: ' + (e && e.message)); return sorry(); }
  try {
    // the key lets one address be asked once a day, however often it is typed in
    const key = 'offers-ask-' + createHash('sha256').update(email).digest('hex').slice(0, 32);
    const r = await sendEmail({ to: email, ...askEmail({ yes, postal: process.env.POSTAL_ADDRESS }), idempotencyKey: key });
    if (!r.ok) { console.error('offers: not asked', r.status); return sorry(); }
  } catch { console.error('offers: Resend could not be reached'); return sorry(); }
  return thanks();
}
