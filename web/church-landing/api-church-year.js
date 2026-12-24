// POST /api/church-year  { church, town, country, size, pays, name, email, company (a trap for robots) }
// A church reserves its year, on /church or /church/order. No money is taken here: the church gets a letter with its price and its own
// link to its order, and Graham gets one with the details. Nothing is stored on the website. (24 December 2026; the lower first price and the link, 25 December)
import { createHash } from 'node:crypto';
import { json, readBody, siteOrigin, EMAIL } from '../lib/util.js';
import { resendReady, sendEmail } from '../lib/resend.js';
import { room } from '../lib/brake.js';
import { LANDS, clean, live, money, people, priceFor, orderLink, makeKey, keptEmail, letter, isEarly } from '../lib/church-order.js';

const gst = (land, p) => `${money(land, p.net)}${p.gst ? ` plus GST (${money(land, p.total)} with GST)` : ''}`;
export function grahamEmail(r, yes, now = Date.now()) {
  const p = priceFor(r.country, r.size, { early: isEarly(null, now) });
  return letter('Yes, our church would like a year in the app', [
    `${r.church} has reserved a place. It has paid nothing.`,
    { rows: [['Church', r.church], ['Town', r.town], ['Country', LANDS[r.country].name], ['Size', people(r.size)], ['Price', gst(r.country, p) + (p.early ? ', 25% less for the first year' : '')], ...(r.pays ? [['It can pay', r.pays]] : []), ['Name', r.name], ['Email', r.email]] },
    ...(r.pays ? ['It cannot pay the price. If you say yes to an amount, the church gets its order with that amount, and it can pay when it is ready.', { button: 'Say yes to an amount', to: yes }]
      : [r.country === 'au' ? 'It was sent its own link to its order. It can pay there when it is ready. You do not have to do anything.' : 'It was told that payment is not open in its country yet, and that you will send its order when it is.']),
  ], ['Sent by the form for churches.']);
}

// Gives the reservation, or the sentence that tells the person what to put right.
export function read(body) {
  const r = {
    church: clean(body.church, 80), town: clean(body.town, 80), name: clean(body.name, 60), pays: clean(body.pays, 40),
    email: String(body.email ?? '').trim().toLowerCase().slice(0, 254), country: String(body.country ?? ''), size: /^\d{1,5}$/.test(String(body.size ?? '')) ? Number(body.size) : 0,
  };
  if (!Object.hasOwn(LANDS, r.country) || r.size < 1 || r.size > 20000) return { wrong: 'Please choose your country, and enter how many people come on a usual Sunday.' };
  if (!r.church) return { wrong: 'Please enter the name of your church.' };
  if (!r.town) return { wrong: 'Please enter your town.' };
  if (!r.name) return { wrong: 'Please enter your name.' };
  if (!EMAIL.test(r.email)) return { wrong: 'Please enter a full email address, like name@example.com.' };
  // The words go into an email to an address that someone typed, so no web address may travel in them.
  if ([r.church, r.town, r.name, r.pays].some((v) => /:\/\/|www\.|[a-z0-9]\.(com|net|org|info|xyz|ru|cn|io|co|link|shop|top|site|online)\b/i.test(v))) return { wrong: 'Please leave web addresses out.' };
  return { r };
}

export async function POST(request) {
  const from = request.headers.get('origin');
  if (from) { let host = ''; try { host = new URL(from).host; } catch { /* not an address */ } if (host !== new URL(request.url).host && host !== request.headers.get('host')) return json({ ok: false }, 403); }
  const body = await readBody(request);
  if (body.company) return json({ ok: true, emailed: true }); // a robot filled the hidden field
  const { r, wrong } = read(body);
  if (wrong) return json({ ok: false, message: wrong }, 400);
  const origin = siteOrigin(request), link = orderLink(origin, r), agree = r.pays ? makeKey('agree', { ...r, at: Date.now() }) : null;
  const letters = () => ({ church: keptEmail(r, link), graham: grahamEmail(r, `${origin}/church/order#yes=${agree}`) });
  if (!live()) return json({ ok: true, test: true, emailed: false, letters: letters(), message: 'This is a test version of the website. Nothing was sent.' });
  const sorry = (status = 503) => json({ ok: false, message: 'That did not go through. Please write to graham@howtoprayforthesickandexpectamiracle.com and your place is kept.' }, status);
  const to = process.env.REPLY_TO;
  if (!to || !resendReady()) { console.error('church-year: email is not set up'); return sorry(); }
  // Counted, so that a robot cannot use the form to write to strangers. If the count cannot be read, Graham is still told; the church is not written to.
  let write = true;
  try { if (!await room(request, 'church-year', { visitor: 5, hour: 30, day: 100 })) { console.error('church-year: over the limit'); return sorry(429); } } catch (e) { write = false; console.error('church-year: the count could not be read: ' + (e && e.message)); }
  const key = createHash('sha256').update(JSON.stringify(r)).digest('hex').slice(0, 32), both = letters(); // the same form pressed twice sends one email
  try {
    const told = await sendEmail({ to, ...both.graham, idempotencyKey: 'church-year-told-' + key });
    // 409: the same place was reserved a moment ago, with another minute in its link. The first letter stands.
    if (!told.ok && told.status !== 409) { console.error('church-year: Graham was not told', told.status); return sorry(); }
  } catch { console.error('church-year: Resend could not be reached'); return sorry(); }
  let emailed = false;
  if (write) try { const sent = await sendEmail({ to: r.email, ...both.church, idempotencyKey: 'church-year-kept-' + key }); emailed = sent.ok || sent.status === 409; } catch { /* said on the page */ }
  if (!emailed) console.error('church-year: the church was not written to');
  return json({ ok: true, emailed });
}
