// GET  /api/church-order            -> what is open now, by the server's clock, so that a wrong clock on a phone never shows a wrong price.
// GET  /api/church-order?gift=CODE  -> the page for a church's people: its name and its links.
// POST /api/church-order { open: KEY }      -> the details in a church's own link
//                        { done: cs_... }   -> after the payment: the invoice, the code, and the letters if Stripe's own message is slow
//                        { yes: KEY, amount }    -> Graham's yes to a smaller amount
//                        { ...the order }   -> Stripe's pay page. The server works out the price; the page only says what it showed.
import { json, readBody, siteOrigin } from '../lib/util.js';
import { room } from '../lib/brake.js';
import { resendReady, sendEmail } from '../lib/resend.js';
import { LANDS, EARLY_ENDS, KEPT_UNTIL, paysIn, isEarly, priceFor, readOrder, readKey, payPage, readSession, isPaid, isChurchYear, settle, openGift, money, live, ordinary, orderLink, agreedEmail } from '../lib/church-order.js';

const state = (now) => ({ now, ends: EARLY_ENDS, kept: KEPT_UNTIL, early: isEarly(null, now), pays: Object.keys(LANDS).filter((l) => paysIn(l, now)) });
const own = (request) => { const from = request.headers.get('origin'); if (!from) return true; try { const h = new URL(from).host; return h === new URL(request.url).host || h === request.headers.get('host'); } catch { return false; } };

export async function GET(request) {
  const gift = new URL(request.url).searchParams.get('gift');
  if (gift === null) return json({ ok: true, ...state(Date.now()) });
  try { if (!await room(request, 'church-gift', { visitor: 60 })) return json({ ok: false, why: 'later' }, 429); } catch { /* a reader is let through when we cannot count */ }
  try { const g = await openGift(gift, siteOrigin(request)); return g ? json({ ok: true, ...g }) : json({ ok: false, why: 'code' }, 404); } catch (e) { console.error('church-order: a church’s page did not open: ' + e.message); return json({ ok: false, why: 'later' }, 503); }
}

export async function POST(request) {
  if (!own(request)) return json({ ok: false }, 403);
  const body = await readBody(request), now = Date.now(), origin = siteOrigin(request);
  if (body.open !== undefined) {
    const k = readKey('order', body.open);
    if (!k) return json({ ok: false, message: 'This link is not whole. Please open it again from your email.' }, 403);
    return json({ ok: true, ...state(now), order: k, early: isEarly(k, now) });
  }
  if (body.done !== undefined) {
    if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(String(body.done))) return json({ ok: false, why: 'link' }, 403);
    const r = await readSession(body.done);
    if (!r.ok) return json({ ok: false, why: r.status === 404 ? 'link' : 'later' }, r.status === 404 ? 403 : 503);
    if (!isChurchYear(r.data)) return json({ ok: false, why: 'link' }, 403);
    if (!isPaid(r.data)) return json({ ok: false, why: 'waiting' }, 409);
    const s = await settle(r.data, origin), p = s.paid;
    return json({ ok: true, church: p.church, land: p.land, total: money(p.land, p.total), invoice: p.invoice, pdf: p.pdf, number: p.number, code: p.code, email: p.email, emailed: s.emailed, test: p.test, ...(live() ? {} : { letters: s.letters }) });
  }
  // Graham says yes to a smaller amount: his own letter holds the link, and the church is sent its order with that amount.
  if (body.yes !== undefined) {
    const k = readKey('agree', body.yes), cents = Math.round(Number(body.amount) * 100);
    if (!k) return json({ ok: false, message: 'This link is not whole. Please open it again from your email.' }, 403);
    if (body.look) return json({ ok: true, order: k, asked: k.pays, full: ordinary(k.size) });
    if (!(cents >= 5000 && cents <= ordinary(k.size))) return json({ ok: false, message: 'Please enter an amount from 50 up to the ordinary price.' }, 400);
    const link = orderLink(origin, k, { at: k.at, agreed: cents }), mail = agreedEmail(k, cents, link);
    if (!live()) return json({ ok: true, test: true, letters: { church: mail }, link });
    const sent = resendReady() ? await sendEmail({ to: k.email, ...mail, idempotencyKey: `church-agreed-${k.at}-${cents}-${k.email}`.slice(0, 250) }).then((r) => r.ok, () => false) : false;
    return json({ ok: sent, message: sent ? '' : 'The letter did not go. Please try again.' }, sent ? 200 : 503);
  }
  if (body.company) return json({ ok: false, message: 'That did not go through.' }, 400); // a robot filled the hidden field
  let key = null;
  if (body.key) { key = readKey('order', body.key); if (!key) return json({ ok: false, message: 'This link is not whole. Please open it again from your email.' }, 403); }
  const { o, wrong, field } = readOrder(body, key);
  if (wrong) return json({ ok: false, message: wrong, field }, 400);
  if (!paysIn(o.country, now)) return json({ ok: false, closed: true, message: `We cannot take payment ${o.country === 'au' ? 'at the moment' : 'in ' + LANDS[o.country].name + ' yet'}. You can reserve your place, and you pay nothing.` }, 409);
  let price = priceFor(o.country, o.size, { early: isEarly(key, now), agreed: o.agreed });
  // The page may be older than the change of price. Nobody meets another price for the first time on the pay page.
  if (Number(body.cents) !== price.total) return json({ ok: false, changed: true, early: price.early, message: `The price is now ${money(o.country, price.total)}. Please look at it again before you pay.` }, 409);
  if (!live() && o.ref === 'NO COST TEST') price = { ...price, net: 0, gst: 0, total: 0 };
  try { if (!await room(request, 'church-order', { visitor: 12, hour: 60, day: 300 })) return json({ ok: false, message: 'Too many tries at once. Please wait an hour, or write to graham@howtoprayforthesickandexpectamiracle.com.' }, 429); } catch (e) { console.error('church-order: the count could not be read: ' + (e && e.message)); }
  try { return json({ ok: true, url: (await payPage(o, price, origin, body.key || '', now)).url }); }
  catch (e) { console.error('church-order: ' + e.message); return json({ ok: false, message: 'The pay page did not open. Please try again in a minute. If it still does not open, write to graham@howtoprayforthesickandexpectamiracle.com.' }, 502); }
}
