// POST /api/church-year  { church, town, country, size, pays, name, email, company (a trap for robots) }
// A church reserves its year in the app, on /church. No money is taken here: the church gets an email that says what comes next,
// and Graham gets one with the details. Nothing is stored on the website. (24 December 2026)
import { createHash } from 'node:crypto';
import { json, readBody, esc, EMAIL } from '../lib/util.js';
import { resendReady, sendEmail } from '../lib/resend.js';
import { room } from '../lib/brake.js';

const live = () => process.env.VERCEL_ENV === 'production';
const money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
// 50 a person for the year, at least 25 people, and half price for each person above 250. files/church.js does the same sum.
const COUNTRY = { au: 'Australia', nz: 'New Zealand', us: 'United States' };
export function priceOf(country, people) {
  const n = 50 * Math.min(Math.max(people, 25), 250) + 25 * Math.max(0, people - 250);
  if (country !== 'au') return `${country === 'nz' ? 'NZ$' : 'US$'}${money(n)} for a year`;
  return `A$${money(n)} for a year, plus GST (A$${money(Math.round(n * 110) / 100)} with GST)`;
}
const people = (n) => (n === 1 ? '1 person' : `${money(n)} people`);
const clean = (v, most) => String(v ?? '').replace(/[\u0000-\u001f\u007f<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, most);

const P = (html) => `<p style="margin:0 0 16px;">${html}</p>`;
const mail = (paragraphs, foot) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#f3f5f9;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-top:4px solid #a98431;"><tr><td style="padding:28px;font:17px/1.6 Georgia,'Times New Roman',serif;color:#262a31;">${paragraphs.map((p) => P(esc(p))).join('')}</td></tr><tr><td style="padding:0 28px 28px;font:13px/1.5 Arial,sans-serif;color:#5a6371;">${foot.filter(Boolean).map(esc).join('<br>')}</td></tr></table></td></tr></table></body></html>`;
const text = (paragraphs, foot) => [...paragraphs, ...foot.filter(Boolean)].join('\n\n') + '\n';

export function churchEmail(r) {
  const lines = [
    `Dear ${r.name},`,
    `Thank you. A place is kept for ${r.church}, ${r.town}.`,
    r.pays
      ? `You told us that your church can pay ${r.pays} this year. I will write to you, and we will agree one amount.`
      : `For ${people(r.size)} the price is ${priceOf(r.country, r.size)}.${r.country === 'nz' ? ' If New Zealand GST must be added, your order shows it before you agree to anything.' : ''}`,
    'You have paid nothing, and you owe nothing. A solicitor will read our papers first. Then I will send you a one-page order. Read it, ask me anything, and pay only if you agree.',
    'For its year, your church has a place of its own in the app, and each person has the ebook, the audiobook and the course. The ebook can be given from 14 January 2027. The course is written, and I record each lesson before its day: the first two open on 1 January 2027, then two each Friday until 19 February.',
    'Your church’s year also helps pay for the app, so that every person can use it free.',
    r.country === 'us'
      ? 'We plan to open the app in January 2027. It opens first to people who are invited. In the United States it opens only after our video provider has confirmed one point about privacy in writing. Your church’s own place is being built now and opens after that. Both open in the browser on a phone.'
      : 'We plan to open the app in January 2027. It opens first to people who are invited. Your church’s own place is being built now and opens after that. Both open in the browser on a phone.',
    'Your year starts on the day your church’s own place in the app is open. If your people cannot use it by 28 February 2027, any money you have paid comes back to you, all of it.',
    'You do not have to wait to begin. The sermon outline, the slides and the Sunday guides are free: https://howtoprayforthesickandexpectamiracle.com/church/kit',
    'If anything here is wrong, or you change your mind, reply to this email.',
    'I cannot promise that anyone will be healed. Jesus is the healer. Please ask everyone to keep seeing their doctor.',
    'Graham Marsland',
  ];
  const foot = ['You have this email because this address was used to reserve a year for a church at howtoprayforthesickandexpectamiracle.com. If that was not you, reply and tell us.', process.env.POSTAL_ADDRESS];
  return { subject: `A place is kept for ${r.church}`, html: mail(lines, foot), text: text(lines, foot) };
}
export function grahamEmail(r) {
  const lines = [
    `Church: ${r.church}`, `Town: ${r.town}`, `Country: ${COUNTRY[r.country]}`,
    `Size: ${people(r.size)}`, `Price: ${priceOf(r.country, r.size)}`,
    ...(r.pays ? [`It cannot pay that. It can pay this year: ${r.pays}`] : []),
    `Name: ${r.name}`, `Email: ${r.email}`,
    'It has paid nothing. It was told that a one-page order comes when the solicitor has read the papers.',
  ];
  return { subject: 'Yes, our church would like a year in the app', html: mail(lines, ['Sent by the form on /church.']), text: text(lines, ['Sent by the form on /church.']) };
}

// Gives the reservation, or the sentence that tells the person what to put right.
export function read(body) {
  const r = {
    church: clean(body.church, 80), town: clean(body.town, 80), name: clean(body.name, 60), pays: clean(body.pays, 40),
    email: String(body.email ?? '').trim().toLowerCase().slice(0, 254), country: String(body.country ?? ''), size: /^\d{1,5}$/.test(String(body.size ?? '')) ? Number(body.size) : 0,
  };
  if (!Object.hasOwn(COUNTRY, r.country) || r.size < 1 || r.size > 20000) return { wrong: 'Please choose your country, and enter how many people come on a usual Sunday.' };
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
  if (!live()) return json({ ok: true, test: true, emailed: false, message: 'This is a test version of the website. Nothing was sent.' });
  const sorry = (status = 503) => json({ ok: false, message: 'That did not go through. Please write to graham@howtoprayforthesickandexpectamiracle.com and your place is kept.' }, status);
  const to = process.env.REPLY_TO;
  if (!to || !resendReady()) { console.error('church-year: email is not set up'); return sorry(); }
  // Counted, so that a robot cannot use the form to write to strangers. If the count cannot be read, Graham is still told; the church is not written to.
  let write = true;
  try { if (!await room(request, 'church-year', { visitor: 5, hour: 30, day: 100 })) { console.error('church-year: over the limit'); return sorry(429); } } catch (e) { write = false; console.error('church-year: the count could not be read: ' + (e && e.message)); }
  const key = createHash('sha256').update(JSON.stringify(r)).digest('hex').slice(0, 32); // the same form pressed twice sends one email
  try {
    const told = await sendEmail({ to, ...grahamEmail(r), idempotencyKey: 'church-year-told-' + key });
    if (!told.ok) { console.error('church-year: Graham was not told', told.status); return sorry(); }
  } catch { console.error('church-year: Resend could not be reached'); return sorry(); }
  let emailed = false;
  if (write) try { emailed = (await sendEmail({ to: r.email, ...churchEmail(r), idempotencyKey: 'church-year-kept-' + key })).ok; } catch { /* said on the page */ }
  if (!emailed) console.error('church-year: the church was not written to');
  return json({ ok: true, emailed });
}
