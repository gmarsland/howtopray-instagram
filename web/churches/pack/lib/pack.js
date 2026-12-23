// The Twelve Pack after it is paid for: the church's own link, the email that carries it, and the order for the printer (Bookvault, API version 4).
// Nothing is stored here. The link is signed, the printer keeps the order, and Stripe keeps the payment.
//
// Set in Vercel (the key is typed there by Graham, never in a chat):
//   CHURCH_PACK_SALE=on      opens the sale. It opens only when the printer is ready as well.
//   BOOKVAULT_API_KEY        the printer's key
//   BOOKVAULT_TITLE          the 13 digit number of the book at the printer
//   CHURCH_PACK_PRINT        on = orders are printed and charged. draft = the order is only written down at the printer, and nothing is charged.
import crypto from 'node:crypto';
import { esc, b64url, secretFor, sign, safeEqual } from './util.js';
import { stripe } from './stripe.js';
import { resendReady, sendEmail } from './resend.js';

export const VERSION = '2025-03-31.basil';
export const PLACES = {
  us: { currency: 'usd', unit_amount: 16900, countries: ['US'], printer: 'Bookvault_US' },
  au: { currency: 'aud', unit_amount: 29900, countries: ['AU'], printer: 'Bookvault_AU' },
};
const BOOKS = 12;
const live = () => process.env.VERCEL_ENV === 'production';

// ---- the link ----
export const orderRef = (sessionId) => 'TP-' + crypto.createHash('sha256').update(sessionId).digest('hex').slice(0, 12).toUpperCase();
export const cleanName = (s) => String(s || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80).trim();
export function makeKey(ref, name) {
  const s = secretFor('church-pack', 'STRIPE_SECRET_KEY');
  if (!s) return null;
  const body = ref + '.' + b64url(Buffer.from(cleanName(name)));
  return body + '.' + sign(s, 'church-pack:' + body);
}
// One link for everyone who chose the forty days on Kickstarter. They type the name of their church themselves.
const BACKERS = '5d3e7db9b64b81625bffef2318780cfbc3210c4d1e6b8579989e4157431dd3df';
export function checkKey(key) {
  if (typeof key !== 'string' || key.length > 400) return null;
  if (safeEqual(crypto.createHash('sha256').update(key).digest('hex'), BACKERS)) return { ref: null, name: '' };
  const [ref, name, sig, more] = key.split('.');
  const s = secretFor('church-pack', 'STRIPE_SECRET_KEY');
  if (!s || !sig || more !== undefined || !/^TP-[0-9A-F]{12}$/.test(ref)) return null;
  return safeEqual(sig, sign(s, `church-pack:${ref}.${name}`)) ? { ref, name: cleanName(Buffer.from(name, 'base64url').toString()) } : null;
}

export const isPack = (session) => session?.metadata?.product === 'church-pack';
export const isPaidPack = (session) => isPack(session) && session.status === 'complete' && session.payment_status === 'paid';
export const readSession = (id) => stripe('GET', '/checkout/sessions/' + encodeURIComponent(id), undefined, { version: VERSION });
const churchOf = (session) => cleanName(session.custom_fields?.find((f) => f.key === 'church')?.text?.value) || 'Our church';

// ---- the printer ----
// On a test version an order is only ever a draft, whatever the switch says.
export function printMode() {
  const v = process.env.CHURCH_PACK_PRINT;
  if (!process.env.BOOKVAULT_API_KEY || !/^97[89]\d{10}$/.test(process.env.BOOKVAULT_TITLE || '')) return 'off';
  if (v === 'on') return live() ? 'on' : 'draft';
  return v === 'draft' ? 'draft' : 'off';
}
async function printer(method, path, body) {
  try {
    const r = await fetch('https://api.bookvault.app/v4' + path, {
      method,
      headers: { 'x-bookvault-api-key': process.env.BOOKVAULT_API_KEY, accept: 'application/json', ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000),
    });
    let data = null;
    try { data = await r.json(); } catch { /* no body */ }
    return { ok: r.ok, status: r.status, data };
  } catch (e) {
    return { ok: false, status: 0, data: { message: e.message } };
  }
}
export function orderFor(session) {
  const ship = session.collected_information?.shipping_details || session.shipping_details;
  const a = ship?.address;
  const place = Object.hasOwn(PLACES, String(session.metadata?.to)) ? PLACES[session.metadata.to] : null;
  if (!place || !a?.line1 || !a.city || !a.postal_code || !place.countries.includes(a.country)) return null;
  return {
    docRef: orderRef(session.id),
    custRef: 'The Twelve Pack',
    address: {
      addressee: (ship.name || session.customer_details?.name || churchOf(session)).slice(0, 200),
      company: churchOf(session),
      address1: a.line1.slice(0, 200),
      address2: (a.line2 || '').slice(0, 250),
      town: a.city.slice(0, 99),
      county: a.state || '',
      postCode: a.postal_code,
      countryCode: a.country,
      telNumber: (session.customer_details?.phone || '').slice(0, 35),
    },
    orderLines: [{ lineNumber: 1, isbn: process.env.BOOKVAULT_TITLE, quantity: BOOKS }],
    dispatchRequest: { requestedService: 'CheapestTracked' },
    productionLevel: 'Standard',
    partner: place.printer,
  };
}
// placed: the printer has it. later: ask again. refused: a person must look. off: the printer is not connected.
export async function sendToPrinter(session) {
  const mode = printMode();
  if (mode === 'off') return { state: 'off' };
  const order = orderFor(session);
  if (!order) return { state: 'refused', why: 'The address is not complete.' };
  // The same payment can arrive more than once. The printer is asked first, and an order it already has is never sent again.
  const have = await printer('GET', '/order?type=DocRef&value=' + order.docRef);
  if (have.ok) return { state: 'placed', podRef: have.data?.identification?.podRef, before: true };
  if (have.status !== 404) return { state: 'later', why: `The printer answered ${have.status} when asked for the order.` };
  const put = await printer('POST', '/order?payMethod=' + (mode === 'on' ? 'Credit' : 'Draft'), order);
  if (put.ok) return { state: 'placed', podRef: put.data?.podRef, draft: mode === 'draft' };
  const why = `The printer answered ${put.status}. ${String(put.data?.message || put.data?.Message || '').slice(0, 300)}`.trim();
  return { state: [400, 401, 402, 403, 422].includes(put.status) ? 'refused' : 'later', why };
}
export async function printerStatus(ref) {
  if (printMode() === 'off') return { step: 'waiting' };
  const r = await printer('GET', '/order?type=DocRef&value=' + ref);
  if (r.status === 404) return { step: 'waiting' };
  if (!r.ok) return { step: 'unknown' };
  const p = r.data?.fulfillment?.progress || {}, track = r.data?.fulfillment?.trackingDetails?.combinedURL;
  const step = p.isDispatched ? 'posted' : p.isPrinted ? 'printed' : p.isPrintSent || p.isBatched ? 'printing' : 'ordered';
  return { step, track: step === 'posted' && /^https:\/\//.test(track || '') ? track : undefined };
}

// ---- the emails ----
const P = (html) => `<p style="margin:0 0 16px;">${html}</p>`;
function mail(paragraphs, button, foot) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#f3f5f9;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-top:4px solid #a98431;"><tr><td style="padding:28px;font:17px/1.6 Georgia,'Times New Roman',serif;color:#262a31;">${P(paragraphs[0])}${button ? `<p style="margin:22px 0;"><a href="${esc(button[1])}" style="display:inline-block;background:#1f3a63;color:#ffffff;text-decoration:none;font:bold 16px Arial,sans-serif;padding:13px 22px;border-radius:6px;">${esc(button[0])}</a></p>` : ''}${paragraphs.slice(1).map(P).join('')}</td></tr><tr><td style="padding:0 28px 28px;font:13px/1.5 Arial,sans-serif;color:#5a6371;">${foot}</td></tr></table></td></tr></table></body></html>`;
}
export function packEmail({ church, link }) {
  const postal = process.env.POSTAL_ADDRESS || '';
  const lines = [
    `Thank you. The Twelve Pack for ${church} is ready to open.`,
    'On your page you will find the slides, the six Sunday guides, the forty daily messages, the poster and one page for whoever leads it. The name of your church is on each one. If the name needs a correction, you can change it there.',
    'Your twelve books are printed for you, so they come later, by post. Your page shows where they are.',
    'Keep this email. The link is yours, and it is the way back to your page.',
    'If your twelve do not find the pack useful, reply to this email within 60 days of the books arriving. You will have your money back, and you keep the books.',
    'Please ask everyone to keep seeing their doctor. We pray alongside medical care, never instead of it.',
    'Jesus is the healer.', 'Graham Marsland',
  ];
  const foot = 'You bought the Twelve Pack at howtoprayforthesickandexpectamiracle.com.';
  return {
    subject: 'Your Twelve Pack is ready to open',
    html: mail(lines.map(esc), ['Open your pack', link], esc(foot) + (postal ? '<br>' + esc(postal) : '')),
    text: [lines[0], 'Open your pack: ' + link, ...lines.slice(1), foot, postal].filter(Boolean).join('\n\n') + '\n',
  };
}
async function tellGraham(session, printed) {
  const to = process.env.REPLY_TO;
  if (!to || !resendReady()) { console.error('church-pack: nobody could be told', orderRef(session.id), printed.state); return; }
  const lines = [
    `A church has paid for a Twelve Pack, and the books are not at the printer yet. Order ${orderRef(session.id)}.`,
    printed.why || 'The printer is not connected.',
    printed.state === 'later' ? 'The website keeps trying by itself for three days. If this order is still not at the printer tomorrow, it needs a person.' : 'The website will not try again by itself. The order needs a person: the address is with the payment in Stripe.',
  ];
  await sendEmail({ to, subject: 'A Twelve Pack order needs a look', html: mail(lines.map(esc), null, ''), text: lines.join('\n\n') + '\n', idempotencyKey: `church-pack-look-${printed.state}-${session.id}` });
}

// ---- everything that follows a payment. Safe to run again. ----
export async function afterPayment(session, origin, { print = true, email = true } = {}) {
  const ref = orderRef(session.id), church = churchOf(session), key = makeKey(ref, church);
  const to = session.customer_details?.email;
  let emailed = null;
  if (email) {
    emailed = false;
    if (key && to && resendReady()) {
      const m = packEmail({ church, link: origin + '/church/yours#' + key });
      try { emailed = (await sendEmail({ to, ...m, idempotencyKey: 'church-pack-link-' + session.id })).ok; } catch (e) { console.error('church-pack: email', e.message); }
    }
    if (!emailed) console.error('church-pack: the link was not emailed', ref);
  }
  let printed = null;
  if (print) {
    printed = await sendToPrinter(session);
    if (printed.state === 'placed') {
      if (!printed.before && session.payment_intent) {
        const pi = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent.id;
        await stripe('POST', '/payment_intents/' + pi, { metadata: { order: ref, printer_order: printed.podRef ?? '', printer_draft: printed.draft ? 'yes' : 'no' } }).catch(() => {});
      }
    } else {
      console.error('church-pack: not at the printer', ref, printed.state, printed.why);
      try { await tellGraham(session, printed); } catch (e) { console.error('church-pack: could not tell', e.message); }
    }
  }
  return { key, emailed, printed: printed?.state };
}
