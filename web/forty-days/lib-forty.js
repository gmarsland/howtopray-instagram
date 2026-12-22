// 40 Days of Praying for the Sick (23 December 2026): who has joined, and the emails.
// Who has joined is kept in the private Blob store as an empty file for each person, z-forty/<code>_<L or P>_<time zone>.txt.
// The code is made from the email address with a secret and cannot be turned back. The address itself stays in Resend,
// so a person who unsubscribes there gets nothing more. The time zone is there so that each email arrives in the morning.
import { createHmac } from 'node:crypto';
import { put, list } from '@vercel/blob';
import { esc, secretFor } from './util.js';
import { DAYS, EASTER, SEND, START, END } from './forty-days.js';

const ROOT = process.env.VERCEL_ENV === 'production' ? 'z-forty/' : 'z-forty-test/';
const HOME_ZONE = 'America/New_York'; // most readers, when the browser does not say
const NAME = '40 Days of Praying for the Sick';

// ---------- who has joined ----------
export function codeFor(email) {
  const s = secretFor('forty', ['PRAY_RESEND_API_KEY', 'RESEND_API_KEY']);
  return s ? createHmac('sha256', s).update(String(email).trim().toLowerCase()).digest('hex').slice(0, 24) : null;
}

export function goodZone(zone) {
  const z = String(zone || '');
  if (!/^[A-Za-z][A-Za-z0-9_+\-/]{1,40}$/.test(z)) return HOME_ZONE;
  try { new Intl.DateTimeFormat('en-GB', { timeZone: z }); return z; } catch { return HOME_ZONE; }
}

export async function join(email, zone, leader) {
  const code = codeFor(email);
  if (!code) throw new Error('no secret for the code');
  await put(`${ROOT}${code}_${leader ? 'L' : 'P'}_${goodZone(zone).replace(/\//g, '.')}.txt`, '1',
    { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'text/plain' });
}

// Map of code to { zone, leader }. Someone who joined twice counts once, with the newest time zone.
export async function members() {
  const all = new Map();
  let cursor;
  for (let i = 0; i < 50; i++) {
    const r = await list({ prefix: ROOT, cursor, limit: 1000 });
    for (const b of r.blobs) {
      const m = b.pathname.slice(ROOT.length).match(/^([0-9a-f]{24})_([LP])_(.+)\.txt$/);
      if (!m) continue;
      const at = +new Date(b.uploadedAt), was = all.get(m[1]);
      all.set(m[1], { zone: !was || at >= was.at ? goodZone(m[3].replace(/\./g, '/')) : was.zone, at: Math.max(at, was ? was.at : 0), leader: m[2] === 'L' || !!(was && was.leader) });
    }
    if (!r.hasMore) break;
    cursor = r.cursor;
  }
  return all;
}

// ---------- the calendar ----------
// the date and the hour in a time zone: ['2027-02-10', 5]
export function localTime(zone, ms = Date.now()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' })
    .formatToParts(ms).map((x) => [x.type, x.value]));
  return [`${p.year}-${p.month}-${p.day}`, Number(p.hour)];
}
export const dayOn = (iso) => DAYS.find((d) => d.iso === iso) || (iso === EASTER.iso ? EASTER : null);
// from the first day to the last, the seven short emails rest, so that nobody gets two a day
export const running = (iso) => iso >= START && iso <= END;

// ---------- the emails ----------
const LINK = 'color:#1f3a63;';
const p = (inner) => `<p style="margin:0 0 16px;">${inner}</p>`;
const a = (href, words) => `<a href="${esc(href)}" style="${LINK}">${esc(words)}</a>`;
const btn = (href, words) => `<p style="margin:22px 0;"><a href="${esc(href)}" style="display:inline-block;background:#1f3a63;color:#ffffff;text-decoration:none;font:bold 16px Arial,sans-serif;padding:13px 22px;border-radius:6px;">${esc(words)}</a></p>`;

// a line is a string, or { h: html, t: plain text }
function letter({ subject, preheader, lines, reason, unsubscribeUrl, postal }) {
  const rows = lines.filter(Boolean).map((l) => (typeof l === 'string' ? { h: p(esc(l)), t: l } : l));
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;background:#f3f5f9;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5f9;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-top:4px solid #a98431;">
<tr><td style="padding:28px 28px 8px;font:17px/1.6 Georgia,'Times New Roman',serif;color:#262a31;">${rows.map((r) => r.h).join('')}<p style="margin:0 0 4px;font-style:italic;color:#7d5f1c;">Jesus is the healer.</p><p style="margin:0 0 16px;">Graham Marsland</p></td></tr>
<tr><td style="padding:8px 28px 28px;font:13px/1.5 Arial,sans-serif;color:#5a6371;"><p style="margin:0 0 6px;">${esc(reason)}</p>${unsubscribeUrl ? `<p style="margin:0 0 6px;"><a href="${esc(unsubscribeUrl)}" style="color:#5a6371;">Unsubscribe with one click</a></p>` : ''}${postal ? `<p style="margin:0;">${esc(postal)}</p>` : ''}</td></tr>
</table></td></tr></table></body></html>`;
  const text = rows.map((r) => r.t).join('\n\n') + `\n\nJesus is the healer.\nGraham Marsland\n\n${reason}\n` + (unsubscribeUrl ? `Unsubscribe: ${unsubscribeUrl}\n` : '') + (postal ? postal + '\n' : '');
  return { subject, html, text };
}
const withLink = (before, href, words, after = '') => ({ h: p(esc(before) + a(href, words) + esc(after)), t: `${before}${words}${after}\n${href}` });
const tag = (n) => '?utm_source=email&utm_campaign=forty&utm_content=day-' + n;

// something to buy, in turn; none on the day about giving freely, the day about grief, or Good Friday
function offer(d, origin) {
  if ([22, 32, 39].includes(d.n)) return null;
  const q = tag(d.n), i = d.n === 'easter' ? 0 : d.n % 3;
  return [
    withLink('To go deeper than a few lines a day, ', origin + '/buy/paperback' + q, 'read the book in paperback', '. You already have it to listen to, free.'),
    withLink('Is there someone who would read a book in the waiting room, or at the bedside? ', origin + '/buy/paperback' + q, 'Give them the paperback', '.'),
    withLink('Would you like a verse to wear, or to give? ', origin + '/shop' + q, 'See the shop', '.'),
  ][i];
}

export function fortyEmail(d, { firstName, leader, origin, unsubscribeUrl, postal }) {
  const q = tag(d.n), easter = d.n === 'easter', saturday = d.day.startsWith('Saturday');
  const page = `${origin}/40/${d.n}${q}`;
  return letter({
    subject: easter ? 'Easter Sunday: He is risen' : `Day ${d.n}: ${d.title}`,
    preheader: d.verse.slice(0, 110),
    lines: [
      `Dear ${firstName || 'friend'},`,
      { h: `<p style="margin:0 0 4px;font:bold 13px Arial,sans-serif;letter-spacing:.06em;color:#7d5f1c;">${esc(easter ? 'EASTER SUNDAY' : `DAY ${d.n} OF 40`)}</p><p style="margin:0 0 16px;padding-left:14px;border-left:2px solid #a98431;font-style:italic;">${esc(d.verse)}<br><span style="font-style:normal;color:#5a6371;">${esc(d.ref)}</span></p>`, t: `${easter ? 'EASTER SUNDAY' : `DAY ${d.n} OF 40`}\n\n${d.verse}\n${d.ref}` },
      d.teach,
      { h: p(`<strong>Pray this:</strong> ${esc(d.prayer)}`), t: `Pray this: ${d.prayer}` },
      { h: p(`<strong>Pray for</strong> ${esc(d.pray)}`), t: `Pray for ${d.pray}` },
      withLink('Send a prayer: ', `${origin}/send${q}#${d.send}`, SEND[d.send], (d.sendMore || '') + '.'),
      { h: btn(page, easter ? 'Open the Easter page' : 'Open today’s page'), t: `Today’s page: ${page}` },
      saturday && !easter ? withLink(leader ? 'Tomorrow your group meets. ' : 'Tomorrow is Sunday. Would you pray with a friend, or a small group? ', origin + '/church/kit' + q, 'The free guide is one page', '.') : null,
      offer(d, origin),
      'Keep seeing your doctor.',
    ],
    reason: `You joined the ${NAME} at howtoprayforthesickandexpectamiracle.com. ${easter ? 'This is the last morning email. ' : ''}The daily words were drafted with the help of artificial intelligence. Every verse is from the Berean Standard Bible. This is not medical advice.`,
    unsubscribeUrl, postal,
  });
}

export function joinedEmail({ firstName, leader, zone, listenUrl, origin, unsubscribeUrl, postal, now = Date.now() }) {
  const [iso] = localTime(goodZone(zone), now), today = dayOn(iso), before = iso < START;
  const q = '?utm_source=email&utm_campaign=forty&utm_content=joined';
  return letter({
    subject: 'You have joined the 40 Days of Praying for the Sick',
    preheader: before ? 'We begin on Wednesday 10 February. Here is something to listen to while you wait.' : 'You can start with today.',
    lines: [
      `Dear ${firstName || 'friend'},`,
      before ? 'Thank you for joining. We begin on Wednesday 10 February, and we finish on Easter Sunday, 28 March.' : 'Thank you for joining. You are not late. Start with today.',
      today ? { h: btn(`${origin}/40/${today.n}${q}`, 'Open today’s page'), t: `Today’s page: ${origin}/40/${today.n}${q}` } : null,
      'From Monday to Saturday you will have one email each morning: a verse, a few words about it, a prayer, and one person to pray for. It takes about ten minutes. If you miss a day, leave it, and start with today.',
      leader ? withLink('You told me that you lead a church or a group. Everything you need is on one page: a sermon outline, slides, six Sunday guides, and a message for each day to copy into your group’s chat. ', origin + '/church/kit' + q, 'Open the free kit', '.') : null,
      listenUrl ? { h: p(esc(before ? 'You do not need to wait to begin. Here is the whole of my book, How to Pray for the Sick and Expect a Miracle, read by me. It is free, and yours to keep.' : 'Here also is the whole of my book, How to Pray for the Sick and Expect a Miracle, read by me. It is free, and yours to keep.')) + btn(listenUrl, 'Listen to the book'), t: `Here is the whole of my book, How to Pray for the Sick and Expect a Miracle, read by me. It is free, and yours to keep.\n${listenUrl}` } : null,
      before ? `If you are new here, I will also send you a short email each day ${localTime(goodZone(zone), now + 8 * 864e5)[0] < START ? 'for the next seven days' : 'until we begin'}, with one thing to put into practice.` : null,
      withLink('Would you ask one friend to do this with you? Send them this page: ', origin + '/40', 'howtoprayforthesickandexpectamiracle.com/40'),
      withLink('If you like to read with a pen in your hand, ', origin + '/buy/paperback' + q, 'the paperback is here', '.'),
      'Keep seeing your doctor.',
    ],
    reason: `You joined the ${NAME} at howtoprayforthesickandexpectamiracle.com. Keep this email: it holds your own link to the book.`,
    unsubscribeUrl, postal,
  });
}
