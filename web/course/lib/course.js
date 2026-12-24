// The course "How to Pray for the Sick": its price, its days, the buyer's private link, the lessons and the emails.
// Nothing about a buyer is stored here. Stripe keeps the payment, and the link is signed.
//
// Lessons are private files in the Blob store: course/00.mp4 (the welcome), course/01.mp4 and so on, with course/01.vtt for the words.
// course/words.json holds what stands beside each lesson: its verse, its questions, more to try. A buyer gets the words of open lessons only.
// Each lesson has one page to print (Look, Say, Do, Tell): course/page-02.webp, -a4.pdf and -letter.pdf. The pages of the Welcome and Lesson One are free for everybody, in /course/sheets/.
// A lesson opens when its day has come AND its file is there. If the day comes without the file, the page says so and offers the money back.
//   COURSE_SALE=off   closes the sale (Vercel, Settings, Environment Variables, then a new release)
//   COURSE_GIVEN_OFF=given_church_abc,given_church_xyz   closes given places (the same way). Never write an id here: this code is public.
import { esc, secretFor, sign, safeEqual } from './util.js';
import { stripe, stripeReady } from './stripe.js';
import { resendReady, sendEmail } from './resend.js';

// One moment for everything: midnight in Los Angeles, 3 am in New York, 7 pm on 1 January in Melbourne.
export const OPENS = Date.parse('2027-01-01T08:00:00Z');
const WEEK = 7 * 24 * 3600 * 1000, LETTERS_END = Date.parse('2027-02-23T08:00:00Z');
export const LESSONS = [
  'The Key to Prayer', 'The God Who Heals', 'By His Stripes', 'Lay Hands on the Sick', 'He Sent His Word', 'Ask', 'Expectation', 'No Doubt',
  'Do Not Let Me Be Put to Shame', 'In the Name of Jesus Christ of Nazareth', 'Moved with Compassion', 'How to Pray for the Sick',
  'What I Have Seen', 'When You Do Not See It Yet', 'Go',
].map((title, n) => ({ n, title, opens: OPENS + Math.floor(n / 2) * WEEK }));

export const saleOn = () => process.env.COURSE_SALE !== 'off' && stripeReady();
export const price = (now = Date.now()) => ({ cents: now < OPENS ? 2500 : 10000, currency: 'usd' });

// ---- the link ----
export function makeKey(id) {
  const s = secretFor('course', 'STRIPE_SECRET_KEY');
  return s && id ? id + '.' + sign(s, 'course:' + id) : null;
}
export function checkKey(key) {
  if (typeof key !== 'string' || key.length > 400) return null;
  const i = key.lastIndexOf('.'), s = secretFor('course', 'STRIPE_SECRET_KEY');
  if (i < 1 || !s) return null;
  const id = key.slice(0, i);
  return safeEqual(key.slice(i + 1), sign(s, 'course:' + id)) ? id : null;
}

// A given place has no payment behind it: its id is made by us, given_<from>_<id>, and one key may serve a whole church. The signature is the proof.
export const givenFrom = (id) => /^given_([a-z]+)_[A-Za-z0-9_-]{4,80}$/.exec(id || '')?.[1] || null;
export const givenClosed = (id) => (process.env.COURSE_GIVEN_OFF || '').split(/[\s,]+/).includes(id);

export const isCourse = (session) => session?.metadata?.product === 'course';
export const isPaid = (session) => isCourse(session) && session.status === 'complete' && ['paid', 'no_payment_required'].includes(session.payment_status);
export const readSession = (id) => stripe('GET', '/checkout/sessions/' + encodeURIComponent(id));

// ---- the lessons ----
async function files() {
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) return new Map();
  const { list } = await import('@vercel/blob');
  const r = await list({ prefix: 'course/', limit: 200 });
  return new Map(r.blobs.map((b) => [b.pathname, b]));
}
// Links that stop working after some hours. The page asks for new ones when that happens.
async function signer() {
  const { issueSignedToken, presignUrl } = await import('@vercel/blob');
  const want = Date.now() + 12 * 3600 * 1000;
  const token = await issueSignedToken({ pathname: '*', operations: ['get'], validUntil: want }).catch(() => issueSignedToken({ pathname: '*', operations: ['get'] }));
  const validUntil = Math.min(want, token.validUntil || want);
  return async (pathname) => (await presignUrl(token, { operation: 'get', pathname, access: 'private', validUntil })).presignedUrl;
}
const readJson = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout(5000) }); if (!r.ok) throw new Error('status ' + r.status); return r.json(); };
export async function lessons(now = Date.now(), { have = null, signWith = null, read = readJson } = {}) {
  const due = LESSONS.some((l) => l.opens <= now);
  const blobs = have || (due ? await files() : new Map());
  let sign = signWith;
  const link = async (path) => {
    const b = blobs.get(path);
    if (!b) return null;
    if (!/\.private\.blob\.vercel-storage\.com\//.test(b.url || '')) return b.url;
    sign = sign || await signer();
    return sign(path);
  };
  const out = [], page = due ? await link('course/words.json') : null;
  // Without the words the lessons still play.
  const words = (page && await read(page).catch((e) => { console.error('course: the words beside the lessons', e.message); return null; })) || {};
  // The page of a lesson comes on the lesson's day, also when its film is late. A free page is there from the first hour.
  const sheet = async (n) => {
    if (n < 2) return { picture: `/course/sheets/sheet-${n}.webp`, a4: `/course/sheets/sheet-${n}-a4.pdf`, letter: `/course/sheets/sheet-${n}-letter.pdf` };
    const at = 'course/page-' + String(n).padStart(2, '0'), [picture, a4, letter] = [await link(at + '.webp'), await link(at + '-a4.pdf'), await link(at + '-letter.pdf')];
    return picture && a4 && letter ? { picture, a4, letter } : null;
  };
  for (const l of LESSONS) {
    const name = 'course/' + String(l.n).padStart(2, '0');
    if (l.opens > now) { out.push({ ...l, state: 'soon', ...(l.n < 2 ? { page: await sheet(l.n) } : {}) }); continue; }
    const video = await link(name + '.mp4'), page = await sheet(l.n);
    out.push(video ? { ...l, state: 'open', video, captions: await link(name + '.vtt'), words: words[l.n] || null, page } : { ...l, state: 'late', page });
  }
  return out;
}

// ---- the emails ----
const P = (html) => `<p style="margin:0 0 16px;">${html}</p>`;
const FOOT = 'You bought the course at howtoprayforthesickandexpectamiracle.com.';
// A line is words, or [words, link words, address].
const line = (l) => (Array.isArray(l) ? `${esc(l[0])} <a href="${esc(l[2])}" style="color:#1f3a63;font-weight:bold;">${esc(l[1])}</a>` : esc(l)), plain = (l) => (Array.isArray(l) ? `${l[0]} ${l[1]}: ${l[2]}` : l);
// off: why the letter comes, the words of the way out, and its address.
export function letter(subject, lines, button, off = null) {
  const postal = process.env.POSTAL_ADDRESS || '';
  return {
    subject,
    html: `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#f3f5f9;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-top:4px solid #a98431;"><tr><td style="padding:28px;font:17px/1.6 Georgia,'Times New Roman',serif;color:#262a31;">${P(esc(lines[0]))}<p style="margin:22px 0;"><a href="${esc(button[1])}" style="display:inline-block;background:#1f3a63;color:#ffffff;text-decoration:none;font:bold 17px Arial,sans-serif;padding:14px 22px;border-radius:6px;">${esc(button[0])}</a></p>${lines.slice(1).map((l) => P(line(l))).join('')}</td></tr><tr><td style="padding:0 28px 28px;font:13px/1.5 Arial,sans-serif;color:#5a6371;">${esc(off ? off[0] : FOOT)}${off ? ` <a href="${esc(off[2])}" style="color:#5a6371;">${esc(off[1])}</a>.` : ''}${postal ? '<br>' + esc(postal) : ''}</td></tr></table></td></tr></table></body></html>`,
    text: [lines[0], button.join(': '), ...lines.slice(1).map(plain), off ? `${off[0]} ${off[1]}: ${off[2]}` : FOOT, postal].filter(Boolean).join('\n\n') + '\n',
  };
}
export function linkEmail(link, now = Date.now()) {
  const before = now < OPENS, site = link.slice(0, link.indexOf('/course'));
  return letter(before ? 'Your place in the course is kept' : 'Your course is open', [
    before ? 'Thank you. Your place in the course How to Pray for the Sick is kept. This button opens your own page:' : 'Thank you. The course How to Pray for the Sick is yours. This button opens your own page:',
    before ? 'You can begin tonight. Your first two pages are on it already, to print or to read on your phone: one to ask a friend to learn with you, and one to pray for somebody who is sick.' : '',
    before ? 'The Welcome and Lesson One open on Friday, 1 January 2027 (midnight in Los Angeles, 3 am in New York, 8 am in London, 7 pm in Melbourne). After that two lessons open each Friday, until the last one on 19 February.' : 'Two lessons open each Friday, from 1 January to 19 February 2027. Your page shows which ones are open.',
    'You watch on your own page, on a phone, a tablet or a computer. There is no password. Keep this email: the button is the way back to your page, and it is only for you.',
    now < LETTERS_END ? 'While the course runs, we write to you twice a week: on Friday, when the lessons open, and on Tuesday, to ask how it went. Each letter has a line to stop them.' : '',
    [before ? 'While you wait, pray for somebody today.' : 'Pray for somebody today.', 'A free prayer to pray for them', site + '/pray?utm_source=course-email#them'],
    ['Learn it with a friend. Please send them this page, not your own link:', 'the course page', site + '/course?utm_source=friend'],
    'If a lesson does not open on its day, reply to this email and you will have all your money back. If you change your mind for any reason, reply by 31 January 2027 and you will have all your money back.',
    'Please keep seeing your doctor, and ask everyone you pray for to do the same.',
    'Jesus is the healer.', 'Graham Marsland',
  ].filter(Boolean), ['Open my course', link]);
}
// The same payment can arrive here twice (from Stripe, and when the buyer comes back). Resend sends one email for one idempotency key.
export async function sendLink(session, origin, again = '') {
  const to = session.customer_details?.email, key = makeKey(session.id);
  if (!to || !key || !resendReady()) { console.error('course: the link was not emailed', !!to, !!key, resendReady()); return false; }
  const r = await sendEmail({ to, ...linkEmail(origin + '/course/watch#' + key), idempotencyKey: 'course-link-' + session.id + again });
  if (!r.ok) console.error('course: email failed', r.status, r.data && r.data.message);
  return r.ok;
}
