// A church's year: its price, its order, the pay page, the tax invoice, the letters, and the page for its people. (25 December 2026)
// Nothing is stored on the website but one small private file for each church that has paid (Blob store, church-gift/CODE.json).
// Stripe keeps the payment and the invoice. A church's link carries its own details, signed, so nobody can change them.
//   CHURCH_ORDERS=off   closes the payment (Vercel, Settings, Environment Variables, then a new release). Reserving stays open.
import { createHmac } from 'node:crypto';
import { esc, secretFor, sign, safeEqual, EMAIL } from './util.js';
import { stripe, stripeReady } from './stripe.js';
import { resendReady, sendEmail } from './resend.js';
import { TERMS, VERSION } from './church-terms.js';

const SITE = 'https://howtoprayforthesickandexpectamiracle.com';
export const live = () => process.env.VERCEL_ENV === 'production';
export const LANDS = { au: { name: 'Australia', sign: 'A$', currency: 'aud' }, nz: { name: 'New Zealand', sign: 'NZ$', currency: 'nzd' }, us: { name: 'United States', sign: 'US$', currency: 'usd' } };
// The three moments, for everyone. They do not move.
export const EARLY_ENDS = Date.parse('2027-01-01T08:00:00Z'); // 7 pm on Friday 1 January in Melbourne, midnight in Los Angeles
export const KEPT_UNTIL = Date.parse('2027-01-31T13:00:00Z'); // the end of 31 January in Melbourne: a church that reserved in time has the lower price until then
export const CLOSES = Date.parse('2027-01-31T13:00:00Z'); // the page takes no money after this, until the solicitor's answers are in and somebody moves it
// 31 December 2026: the first lessons are not recorded, so the course has no day. When it has one, put it here, and in the words of this folder.
const COURSE_OPENS = Infinity, EBOOK_OPENS = Date.parse('2027-01-13T13:00:00Z');

// Payment is open in Australia only. New Zealand waits for the accountant, the United States for the app. A test version opens all three.
export const paysIn = (land, now = Date.now()) => process.env.CHURCH_ORDERS !== 'off' && now < CLOSES && stripeReady() && (land === 'au' || (!live() && Object.hasOwn(LANDS, land)));

// ---- the price, in cents ----
// 50 a person for the year, at least 25 people, and half price for each person above 250. files/church.js and files/order.js do the same sum.
export const ordinary = (people) => 100 * (50 * Math.min(Math.max(people, 25), 250) + 25 * Math.max(0, people - 250));
export function priceFor(land, people, { early = false, agreed = 0 } = {}) {
  const full = ordinary(people), net = agreed || (early ? full * 0.75 : full), gst = land === 'au' ? Math.round(net / 10) : 0;
  return { full, net, gst, total: net + gst, early: !agreed && early, agreed: !!agreed };
}
export const money = (land, cents) => LANDS[land].sign + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 });
export const people = (n) => (n === 1 ? '1 person' : n.toLocaleString('en-US') + ' people');

// ---- a church's own link: /church/order#KEY . What stands after # is never sent in an address. ----
const secret = () => secretFor('church-order', 'STRIPE_SECRET_KEY');
export function makeKey(kind, data) {
  const s = secret(); if (!s) return null;
  const body = Buffer.from(JSON.stringify(data)).toString('base64url');
  return `${body}.${sign(s, `church-order:${kind}:${body}`)}`;
}
export function readKey(kind, key) {
  const s = secret(); if (!s || typeof key !== 'string' || key.length > 2000) return null;
  const at = key.lastIndexOf('.'); if (at < 1) return null;
  if (!safeEqual(key.slice(at + 1), sign(s, `church-order:${kind}:${key.slice(0, at)}`))) return null;
  try { return JSON.parse(Buffer.from(key.slice(0, at), 'base64url').toString('utf8')); } catch { return null; }
}
export const orderLink = (origin, r, more = {}) => { const k = makeKey('order', { church: r.church, town: r.town, country: r.country, size: r.size, name: r.name, email: r.email, at: Date.now(), ...more }); return k && `${origin}/church/order#${k}`; };
// The lower price: before the end, or for a church that reserved before the end.
export const isEarly = (key, now = Date.now()) => now < EARLY_ENDS || !!(key && key.at < EARLY_ENDS && now < KEPT_UNTIL);

// ---- what a person typed ----
export const clean = (v, most) => String(v ?? '').replace(/[\u0000-\u001f\u007f<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, most);
const ADDRESS = /:\/\/|www\.|[a-z0-9]\.(com|net|org|info|xyz|ru|cn|io|co|link|shop|top|site|online)\b/i;
export function readOrder(body, key) {
  const from = key || body, o = {
    church: clean(from.church, 80), country: String(from.country ?? ''), size: /^\d{1,5}$/.test(String(from.size ?? '')) ? Number(from.size) : 0,
    legal: clean(body.legal, 120), town: clean(body.town || (key && key.town), 80), name: clean(body.name, 60), role: clean(body.role, 60), ref: clean(body.ref, 60),
    email: String(body.email ?? '').trim().toLowerCase().slice(0, 254), agreed: key ? key.agreed || 0 : 0,
  };
  o.legal = o.legal || o.church;
  if (!Object.hasOwn(LANDS, o.country) || o.size < 1 || o.size > 20000) return { wrong: 'Please enter how many people come on a usual Sunday.' };
  for (const [k, say] of [['church', 'Please enter the name of your church.'], ['town', 'Please enter your town and state.'], ['name', 'Please enter your name.'], ['role', 'Please say what you do in your church, for example pastor or treasurer.']]) if (!o[k]) return { wrong: say, field: k };
  if (!EMAIL.test(o.email)) return { wrong: 'Please enter a full email address, like name@example.com.', field: 'email' };
  // These words stand on an invoice and in letters. No web address and no telephone number may travel in them.
  if ([o.church, o.legal, o.town, o.name, o.role, o.ref].some((v) => ADDRESS.test(v)) || [o.church, o.town].some((v) => /(\d[\s().-]*){8,}/.test(v))) return { wrong: 'Please leave web addresses and telephone numbers out.' };
  if (body.agree !== true) return { wrong: 'Please read the terms, and tick the box if your church agrees.', field: 'agree' };
  return { o };
}

// ---- the pay page ----
const API = { version: '2025-09-30.clover' };
const LOOK = { display_name: 'How to Pray for the Sick', background_color: '#f5f0e4', button_color: '#13233f', font_family: 'lora', border_style: 'rectangular' };
export const SELLER = 'Infinite Intelligence Pty Ltd', ABN = '24 684 260 366', SEAT = 'Level 23, 727 Collins Street, Melbourne, Victoria 3008, Australia';
// The live key of Stripe may not be allowed to write customers, tax rates or invoices. The order must still go through: then the buyer and the GST
// stand on the pay page as lines of their own. Our letter is always the tax invoice, so that a treasurer has one; Stripe's paper is the receipt.
const refused = (r) => !r.ok && r.status === 403;
async function gstRate() {
  const all = await stripe('GET', '/tax_rates', { active: 'true', inclusive: 'false', limit: 100 }, API);
  if (refused(all)) return null;
  if (!all.ok) throw new Error('the tax rates could not be read: ' + all.data?.error?.message);
  const ours = all.data.data.find((t) => t.metadata?.use === 'church-year' && t.percentage === 10);
  if (ours) return ours.id;
  const made = await stripe('POST', '/tax_rates', { display_name: 'GST', percentage: 10, inclusive: 'false', country: 'AU', description: 'Australian goods and services tax', metadata: { use: 'church-year' } }, API);
  if (refused(made)) return null;
  if (!made.ok) throw new Error('the GST rate could not be made: ' + made.data?.error?.message);
  return made.data.id;
}
export async function payPage(o, price, origin, back, now = Date.now()) {
  const facts = { church: o.church, town: o.town, country: o.country.toUpperCase(), people: String(o.size) };
  const kept = { product: 'church-year', ...facts, legal: o.legal, name: o.name, role: o.role, ref: o.ref, price: price.early ? 'first year, 25% less' : price.agreed ? 'agreed' : 'ordinary', full: String(price.full), net: String(price.net), terms: VERSION, accepted: new Date(now).toISOString() };
  const line = `One year for ${o.church}, ${o.town}. For ${people(o.size)}.`;
  // The church itself stands on the invoice as the buyer, whoever holds the card. The tax office asks for that from A$1,000.
  const buyer = await stripe('POST', '/customers', { name: o.legal, email: o.email, address: { country: o.country.toUpperCase(), line1: o.town }, metadata: facts }, API);
  if (!buyer.ok && !refused(buyer)) throw new Error('the church could not be written down: ' + buyer.data?.error?.message);
  const rate = price.gst ? await gstRate() : null, tax = rate ? [rate] : undefined;
  const params = {
    mode: 'payment', ...(buyer.ok ? { customer: buyer.data.id } : { customer_email: o.email, customer_creation: 'always' }), submit_type: 'pay', payment_method_types: ['card'], locale: 'en',
    line_items: [{ quantity: 1, tax_rates: tax, price_data: { currency: LANDS[o.country].currency, unit_amount: price.net, tax_behavior: 'exclusive', product_data: {
      name: 'A year for your church: How to Pray for the Sick',
      description: `${line} The audiobook today.${o.country === 'au' ? ' The app itself when it opens, planned for January 2027, for up to twelve adults from your church, by invitation.' : ''} The ebook from 14 January 2027. The course: not open yet, and no day yet. A place of its own in the app: not open yet, by 28 February 2027.${price.early ? ` 25% less for the first year. The ordinary price is ${money(o.country, price.full)}${price.gst ? ' plus GST' : ''}.` : ''}` } } }, ...(price.gst && !tax ? [{ quantity: 1, price_data: { currency: LANDS[o.country].currency, unit_amount: price.gst, product_data: { name: 'GST, 10%', description: 'Australian goods and services tax' } } }] : [])],
    invoice_creation: { enabled: 'true', invoice_data: {
      metadata: facts, description: `${line} The year starts on the day the church’s own place in the app is open.${o.country === 'au' ? ' The tax invoice is in our letter to the church.' : ''}`,
      custom_fields: [{ name: 'Seller', value: `${SELLER}, ABN ${ABN}` }, { name: 'Buyer', value: `${o.legal}, ${o.town}`.slice(0, 140) }, ...(o.ref ? [{ name: 'Your reference', value: o.ref }] : [])],
      footer: 'This is a purchase, not a gift, and it is not tax deductible as a gift. If your people cannot use their own place by 28 February 2027, all of the money comes back within 14 days. You may also have all of it back for any reason, from the day you pay until 60 days after your first day. Write to graham@howtoprayforthesickandexpectamiracle.com.' } },
    success_url: origin + '/church/order?paid={CHECKOUT_SESSION_ID}', cancel_url: origin + '/church/order' + (back ? '#' + back : ''),
    metadata: kept, payment_intent_data: { description: `A year for ${o.church}, ${o.town}`, metadata: { product: 'church-year', ...facts } },
    custom_text: { submit: { message: 'Your church’s own place in the app is not open yet. If your people cannot use it by 28 February 2027, all of the money comes back, without being asked.' } },
    managed_payments: { enabled: 'false' }, // Infinite Intelligence Pty Ltd is the seller here, and its name and ABN stand on the invoice
  };
  // A pay page opened just before the lower price ends, ends with it (Stripe allows thirty minutes at the least).
  if (price.early && now < EARLY_ENDS && EARLY_ENDS - now < 24 * 3600e3) params.expires_at = Math.floor(Math.max(EARLY_ENDS, now + 31 * 60e3) / 1000);
  let r = await stripe('POST', '/checkout/sessions', { ...params, branding_settings: LOOK }, API);
  if (!r.ok) { console.error('church-order: the look was refused', r.status, r.data?.error?.message); r = await stripe('POST', '/checkout/sessions', params, API); }
  if (refused(r)) { console.error('church-order: Stripe may not make the invoice, so our letter is the invoice', r.data?.error?.message); const { invoice_creation, ...rest } = params; r = await stripe('POST', '/checkout/sessions', rest, API); }
  if (!r.ok || !r.data?.url) throw new Error('the pay page was not made: ' + r.status + ' ' + r.data?.error?.message);
  if (r.data.amount_total !== price.total) throw new Error(`the pay page says ${r.data.amount_total}, and the order says ${price.total}`);
  return r.data;
}

// ---- after the payment ----
export const isChurchYear = (session) => session?.metadata?.product === 'church-year';
// In a test version, an order with the reference NO COST TEST goes through without a card, so that everything after a payment can be looked at.
export const isPaid = (session) => isChurchYear(session) && session.status === 'complete' && (session.payment_status === 'paid' || (!live() && session.payment_status === 'no_payment_required'));
export async function readSession(id) {
  const at = '/checkout/sessions/' + encodeURIComponent(id), r = await stripe('GET', at, { expand: ['invoice'] }, API);
  return refused(r) ? stripe('GET', at, {}, API) : r; // without the right to read invoices, the payment itself can still be read
}

// What the webhook asks: read the payment again, and send the letters. false asks Stripe to tell us again later.
export async function churchPaid(id, origin) {
  const r = await readSession(id);
  if (!r.ok) return false;
  if (!isPaid(r.data)) return true; // not paid yet: Stripe tells us again when it is
  const done = await settle(r.data, origin);
  return !live() || done.emailed;
}

// Eight signs that cannot be mistaken for each other. The same payment always has the same code.
const SIGNS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const codeFor = (id) => [...createHmac('sha256', secret()).update('church-gift:' + id).digest().subarray(0, 8)].map((b) => SIGNS[b % SIGNS.length]).join('');
// The orders of a test version are kept apart, so that they are never counted among the first ten and never open a page on the real site.
const shelf = () => (live() ? 'church-gift/' : 'church-gift-test/'), giftPath = (code) => `${shelf()}${code}.json`;
async function keepGift(code, gift) {
  const { put, list } = await import('@vercel/blob');
  const { blobs } = await list({ prefix: shelf(), limit: 1000 });
  const before = blobs.filter((b) => b.pathname !== giftPath(code)).length, mine = blobs.find((b) => b.pathname === giftPath(code));
  if (!mine) await put(giftPath(code), JSON.stringify(gift), { access: 'private', addRandomSuffix: false, contentType: 'application/json' });
  return before;
}
export async function openGift(code, origin, now = Date.now()) {
  if (!/^[2-9A-HJKMNP-Z]{8}$/.test(code)) return null;
  const { get } = await import('@vercel/blob');
  const f = await get(giftPath(code), { access: 'private' });
  if (!f || f.statusCode === 404 || !f.stream) return null;
  const gift = JSON.parse(await new Response(f.stream).text());
  const { giftListenUrl } = await import('./gift.js');
  const course = await import('./course.js');
  // The two links carry a mark made from the code, never the code itself: a link that is passed on does not open the church's page.
  const mark = createHmac('sha256', secret()).update('church-place:' + code).digest('base64url').slice(0, 24);
  const lessons = now >= COURSE_OPENS && course.givenFrom ? '/course/watch#' + course.makeKey('given_church_' + mark) : '';
  return { church: gift.church, hear: giftListenUrl(origin, 'church:' + mark), course: lessons };
}

// One payment can arrive here twice: from Stripe, and when the church comes back from the pay page. Each letter goes once.
export async function settle(session, origin) {
  const m = session.metadata, land = m.country.toLowerCase(), code = codeFor(session.id), invoice = session.invoice && typeof session.invoice === 'object' ? session.invoice : null;
  let first = null;
  try { const before = await keepGift(code, { church: m.church, session: session.id, at: new Date().toISOString() }); first = before < 10; } catch (e) { console.error('church-order: the page for its people was not kept: ' + e.message); }
  const paid = { church: m.church, legal: m.legal, town: m.town, land, size: Number(m.people), name: m.name, role: m.role, ref: m.ref || '', full: Number(m.full), price: m.price, terms: m.terms, accepted: m.accepted,
    email: session.customer_details?.email || session.customer_email, net: session.amount_total ? Number(m.net) || session.amount_subtotal : 0, total: session.amount_total, gst: session.amount_total ? session.amount_total - (Number(m.net) || session.amount_subtotal) : 0, code, first, at: new Date((session.created || Date.now() / 1000) * 1000).toISOString(),
    number: invoice?.number || '', invoice: invoice?.hosted_invoice_url || '', pdf: invoice?.invoice_pdf || '', payment: session.id, test: !session.livemode };
  if (m.letters === 'sent') return { paid, emailed: true };
  const letters = { church: paidEmail(paid, origin), graham: tellGraham(paid) };
  if (!live()) return { paid, emailed: false, letters };
  if (!resendReady() || !process.env.REPLY_TO) { console.error('church-order: PAID, and email is not set up', session.id); return { paid, emailed: false }; }
  const [a, b] = await Promise.all([['church', paid.email], ['graham', process.env.REPLY_TO]].map(([who, to]) => sendEmail({ to, ...letters[who], idempotencyKey: `church-paid-${who}-${session.id}` }).then((r) => r.ok || r.status === 409, () => false))); // 409: it went a moment ago
  if (a && b) await stripe('POST', '/checkout/sessions/' + session.id, { metadata: { letters: 'sent' } }, API).catch(() => {});
  else console.error('church-order: PAID, and a letter did not go', session.id, 'church', a, 'Graham', b);
  return { paid, emailed: a, told: b };
}

// ---- the letters ----
// A line is words, or a list of pieces: 'words', { b: 'bold words' }, { a: 'link words', to: 'address' }.
const pieces = (l) => (Array.isArray(l) ? l : [l]);
const inHtml = (l) => pieces(l).map((p) => (typeof p === 'string' ? esc(p) : p.b ? `<b style="color:#13233f;">${esc(p.b)}</b>` : `<a href="${esc(p.to)}" style="color:#1f3a63;font-weight:bold;">${esc(p.a)}</a>`)).join('');
const inText = (l) => pieces(l).map((p) => (typeof p === 'string' ? p : p.b || `${p.a}: ${p.to}`)).join('');
const FONT = "Georgia,'Times New Roman',serif";
function part(x) {
  if (x.button) return `<p style="margin:24px 0;"><a href="${esc(x.to)}" style="display:inline-block;background:#13233f;color:#f5f0e4;text-decoration:none;font:bold 17px Arial,sans-serif;padding:14px 24px;border-radius:6px;">${esc(x.button)}</a></p>`;
  if (x.head) return `<h2 style="margin:28px 0 10px;font:bold 21px/1.3 ${FONT};color:#13233f;">${esc(x.head)}</h2>`;
  if (x.code) return `<p style="margin:18px 0;padding:18px;text-align:center;background:#13233f;color:#d6b668;font:bold 28px/1.2 ${FONT};letter-spacing:5px;border-radius:6px;">${esc(x.code)}</p>`;
  if (x.rows) return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 18px;border-collapse:collapse;">${x.rows.map(([a, b]) => `<tr><td valign="top" style="padding:9px 12px 9px 0;border-top:1px solid #d9c48f;color:#5a6371;font:15px/1.45 Arial,sans-serif;width:38%;">${esc(a)}</td><td valign="top" style="padding:9px 0;border-top:1px solid #d9c48f;color:#262a31;font:15px/1.45 Arial,sans-serif;">${inHtml(b)}</td></tr>`).join('')}</table>`;
  return `<p style="margin:0 0 16px;">${inHtml(x)}</p>`;
}
const partText = (x) => (x.button ? `${x.button}: ${x.to}` : x.head ? x.head.toUpperCase() : x.code ? x.code : x.rows ? x.rows.map(([a, b]) => `${a}: ${inText(b)}`).join('\n') : inText(x));
export function letter(subject, parts, foot, small = []) {
  const under = [...foot, SEAT];
  return {
    subject,
    html: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#f5f0e4;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-top:4px solid #a98431;"><tr><td style="padding:30px 28px 10px;font:17px/1.6 ${FONT};color:#262a31;">${parts.map(part).join('')}</td></tr>${small.length ? `<tr><td style="padding:6px 28px 20px;font:13px/1.55 Arial,sans-serif;color:#444b57;">${small.map(([h, lines]) => `<p style="margin:14px 0 4px;"><b>${esc(h)}</b></p>${lines.map((l) => `<p style="margin:0 0 6px;">${esc(l)}</p>`).join('')}`).join('')}</td></tr>` : ''}<tr><td style="padding:0 28px 28px;font:13px/1.5 Arial,sans-serif;color:#5a6371;">${under.map(esc).join('<br>')}</td></tr></table></td></tr></table></body></html>`,
    text: [...parts.map(partText), ...small.flatMap(([h, lines]) => [h.toUpperCase(), ...lines]), ...under].join('\n\n') + '\n',
  };
}
const LATE = 'If your people cannot use their own place by 28 February 2027, we return all of the money within 14 days, without being asked.';
// Graham, 25 December 2026: "any church that pays will be get it on 1 January 2027". The app itself, by invitation; the church's own place comes later.
const INVITED = 'We plan to open the app in January 2027. It opens by invitation, for up to twelve adults (18 or older) from your church. Pay, and send us the mobile numbers of adults who have said yes. We invite them on the day the app opens, or within 7 days after we have the numbers if that is later. What a person shares there is seen by every member.';
const NUMBERS = 'Reply to this letter with the Australian mobile numbers of up to twelve adults, one on each line, and no names. Each of them must be 18 or older, and must have said yes. We invite them on the day the app opens, or within 7 days after we have the numbers if that is later. More of your adults can come later. I delete your message within 14 days.';
const JOINLATE = 'What a person shares there is seen by every member. If the app is not open to your adults by 31 January 2027, we write to you that day and say when it will be. You may have all of your money back, then or before, for any reason.';
// Before the payment: the letter that keeps a place, with the church's own link to its order.
const NOTPAID = 'You have paid nothing, and you owe nothing.';
const has = (r) => [
  { head: 'What your church has for its year' },
  { rows: [
    ['The audiobook', 'Ready now. Each person hears the whole book, read by me.'],
    ...(r.country === 'au' ? [['The app itself, when it opens', INVITED]] : []),
    ['The ebook', 'From 14 January 2027.'],
    ['The course', 'Not open yet, and no day yet. I show them how to pray for the sick, one lesson at a time. The lessons are written, and I still have to record the first ones. I will write to you when I know the day. Each person has it for a full year from the day it opens.'],
    ['A place of its own in the app', `Not open yet. By 28 February 2027. When someone is sick, they can ask, and your whole church can pray.${r.country === 'us' ? ' In the United States the app opens only after our video provider has confirmed one point about privacy in writing.' : ''}`],
  ] },
];
const ENDS = (r) => [
  { head: 'Your money is safe' },
  `Your year starts on the day your church’s own place in the app is open, not on the day you pay. ${LATE}`,
  'If you change your mind, for any reason, write to us. You can do that from the day you pay until 60 days after your first day, and all of the money comes back.',
  { head: 'While you decide' },
  [`Pray about it with your leaders. Yes, no and not now are all good answers. The free kit for Sunday is yours either way: `, { a: 'a sermon outline, slides and Sunday guides', to: SITE + '/church/kit' }, '.'],
  'I cannot promise that anyone will be healed. Jesus is the healer. Please ask everyone to keep seeing their doctor.',
  'If anything here is wrong, or you would like to ask me something, reply to this letter.',
  'Graham Marsland',
];
const WHY = ['You have this letter because this address was used to reserve a year for a church at howtoprayforthesickandexpectamiracle.com. If that was not you, reply and tell us.', `${SELLER}, ABN ${ABN}`];
const gst = (land, p) => (p.gst ? `${money(land, p.net)} plus GST, ${money(land, p.total)} in all` : money(land, p.net));
export function keptEmail(r, link, now = Date.now()) {
  const early = priceFor(r.country, r.size, { early: true }), full = priceFor(r.country, r.size), low = now < EARLY_ENDS, open = paysIn(r.country, now) && link;
  const price = r.pays ? [`You told us that your church can pay ${r.pays} this year. I will write to you, and we will agree one amount. You will have all of it, the same as every other church.`]
    : r.country === 'au' ? (low ? [`For ${people(r.size)}, the first year is ${gst('au', early)}, if your church pays by 31 January 2027. That is 25% less than the ordinary price, ${gst('au', full)}, because you reserved before 7 pm on 1 January, Melbourne time.`] : [`For ${people(r.size)}, the price for a year is ${gst('au', full)}.`])
    : [low ? `For ${people(r.size)}, the first year is ${money(r.country, early.net)}. That is 25% less than the ordinary price, ${money(r.country, full.net)}, because you reserved before ${r.country === 'nz' ? '9 pm on 1 January, New Zealand time' : 'the end of December 31'}. We cannot take payment in ${r.country === 'us' ? 'the United States' : 'New Zealand'} yet. When we can, I will send you your order, and this price is kept for 30 days from that day.` : `For ${people(r.size)}, the price for a year is ${money(r.country, full.net)}. We cannot take payment in ${r.country === 'us' ? 'the United States' : 'New Zealand'} yet. When we can, I will send you your order.`, ...(r.country === 'nz' ? ['If New Zealand GST must be added, your order shows it before you agree to anything.'] : [])];
  return letter(`A place is kept for ${r.church}`, [
    `Dear ${r.name},`, `Thank you. A place is kept for ${r.church}, ${r.town}. ${NOTPAID}`, ...price,
    ...(open && !r.pays ? ['This button opens your own order. It has your price, the terms, and what is not open yet. You can send it to your treasurer or your leaders. Nothing is paid until somebody in your church says yes there.', { button: 'Open our order', to: link }] : []),
    ...has(r), ...ENDS(r),
  ], WHY);
}
export function agreedEmail(r, cents, link) {
  return letter(`Yes. The order for ${r.church}`, [
    `Dear ${r.name},`, `Yes. For ${r.church} the first year is ${gst(r.country, priceFor(r.country, r.size, { agreed: cents }))}. You have all of it, the same as every other church.`,
    'This button opens your own order. Nothing is paid until somebody in your church says yes there.', { button: 'Open our order', to: link }, ...has(r), ...ENDS(r),
  ], WHY);
}
export const orderRows = (p) => [
  ['Who sells', `${SELLER}, ABN ${ABN}, ${SEAT}`],
  ['Who buys', `${p.legal}, ${p.town}, ${LANDS[p.land].name}`],
  ['For', `${p.church}, ${people(p.size)} on a usual Sunday`],
  ['Accepted by', `${p.name}, ${p.role}, on ${new Date(p.accepted).toLocaleString('en-AU', { timeZone: 'Australia/Melbourne', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })}, Melbourne time`],
  ...(p.price.startsWith('first') ? [['The ordinary price', `${money(p.land, p.full)}${p.gst ? ' plus GST' : ''}. You paid 25% less, for the first year.`]] : []),
  ...(p.first === null ? [] : [['One of the first ten churches', p.first ? 'Yes. You may renew at the ordinary price for each person, 50 and then 25, for as long as you do not miss a year.' : 'No']]),
  ...(p.ref ? [['Your reference', p.ref]] : []),
];
const INVOICE = (p) => (p.land === 'au' ? 'Your tax invoice, and your order' : 'Your invoice, and your order');
// What the tax office asks for from A$1,000: the words "tax invoice", a number and a day, the seller and its ABN, the buyer, what was sold with its number and price, the GST, and what has GST on it.
const day = (at) => new Date(at).toLocaleDateString('en-AU', { timeZone: 'Australia/Melbourne', day: 'numeric', month: 'long', year: 'numeric' }), exact = (p, cents) => LANDS[p.land].sign + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const billRows = (p) => [
  [p.land === 'au' ? 'Tax invoice, number' : 'Invoice, number', p.payment.slice(-8).toUpperCase()],
  ['Day', day(p.at)],
  ['What was sold', `One year for a church of ${people(p.size)}: How to Pray for the Sick. ${exact(p, p.net)}`],
  ...(p.gst ? [['GST', `GST applies to the whole of this order. GST: ${exact(p, p.gst)}`]] : []),
  ['In all', [{ b: `${exact(p, p.total)}${p.gst ? ', with GST' : ''}` }, ', paid']],
];
export function paidEmail(p, origin = SITE) {
  const page = `${origin}/church/gift#${p.code}`;
  return letter(`A year for ${p.church}: paid, and what comes next`, [
    `Dear ${p.name},`,
    `Thank you. ${p.church} has paid ${money(p.land, p.total)} for its year.`,
    `This letter is your ${p.land === 'au' ? 'tax invoice' : 'invoice'}. You find it below, under “${INVOICE(p)}”.`,
    ...(p.invoice ? [['Stripe, our payment service, also has ', { a: 'a receipt for the payment', to: p.invoice }, '.']] : []),
    { head: 'Ready today, for every person in your church' },
    ['The audiobook. I read the whole book to them, in a little under four hours. It is on your church’s own page, and this code opens it:'],
    { code: p.code },
    ['Show the code on the screen on Sunday, with this address: ', { a: `${origin.replace(/^https:\/\//, '')}/church/gift`, to: page }, '. Give it to your own people, and please do not put it on a public website. Nobody has to give a name or an email address.'],
    ...(p.land === 'au' ? [{ head: 'The app itself: send me twelve numbers' }, NUMBERS, JOINLATE] : []),
    { head: 'The days ahead' },
    { rows: [
      ['14 January 2027', 'The ebook, on the same page.'],
      ['No day yet', 'Not open yet: the course. The lessons are written, and I still have to record the first ones. I will write to you when I know the day. It opens on the same page. If it is not open by 28 February 2027, I write to you that day.'],
      ['By 28 February 2027', 'Not open yet: your church’s own place in the app. I will write to you with its code on the day it opens. Your year starts on that day, not today.'],
    ] },
    [{ b: LATE }],
    ['If you change your mind, for any reason, reply to this letter. You can do that from today until 60 days after your first day. We return all of the money within 14 days.'],
    { head: 'This Sunday' },
    ['You do not have to wait for the app. The free kit has a sermon outline, slides and Sunday guides: ', { a: 'open the kit', to: origin + '/church/kit' }, '. And if someone in your church is sick tonight, here is ', { a: 'a prayer you can use now', to: origin + '/pray' }, '.'],
    'I cannot promise that anyone will be healed. Jesus is the healer. Please ask everyone to keep seeing their doctor.',
    'Graham Marsland',
    { head: INVOICE(p) }, { rows: [...billRows(p), ...orderRows(p), ...(p.number ? [['Stripe’s receipt', p.number]] : [])] },
  ], ['You have this letter because this address was given when the church paid. Keep it: it holds your order and the terms your church agreed to.'], [['Terms for a church’s year', [`These are the words your church accepted (version ${p.terms}).`]], ...TERMS.map(([h, l], i) => [`${i + 1}. ${h}`, l])]);
}
export function tellGraham(p) {
  return letter(`${p.church} has paid ${money(p.land, p.total)} for its year`, [
    `${p.church}, ${p.town}, has paid. It has its letter, its tax invoice and its page for the audiobook. You do not have to do anything today.`,
    { rows: [...billRows(p), ...orderRows(p), ['Email', p.email], ['Stripe’s receipt', p.number || 'see Stripe'], ['Its code', p.code], ['Payment', p.payment]] },
    'We promised: all of the money comes back within 14 days if its people cannot use their own place by 28 February 2027, or if the church changes its mind, until 60 days after its first day. So please do not spend this money before its place is open.',
  ], ['Sent by /church/order.']);
}
