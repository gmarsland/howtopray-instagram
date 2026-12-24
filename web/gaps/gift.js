// Everything in gift-16.js, with the letters of days 1 to 7 from seven-letters.js (web/gaps/letters.mjs). Graham's yes: 25 December 2026, 12.37 am Melbourne.
// The greeting, the frame, the unsubscribe link and the lines under the letter come from the email that was there before. Day 14 is not touched.
export * from './gift-16.js';
import { giftDailyEmail as base } from './gift-16.js';
import { LETTERS, esc, bold, plain } from './seven-letters.js';

const P = '<p style="margin:0 0 16px;">';
const A = 'style="color:#1f3a63;"';
const block = (b) => {
  if (typeof b === 'string') return `${P}${bold(b)}</p>`;
  const [kind, title, body, small] = b, tag = kind === 'steps' ? 'ol' : 'ul';
  const inner = kind === 'card' ? `<p style="margin:0 0 6px;font-size:20px;line-height:1.4;">${bold(body)}</p><p style="margin:0;">${bold(small)}</p>`
    : `<${tag} style="margin:0;padding-left:24px;">${body.map((x) => `<li style="margin:0 0 6px;">${bold(x)}</li>`).join('')}</${tag}>`;
  return `<div style="margin:22px 0;padding:16px 18px;background:#f5f0e4;border:2px solid #a98431;border-radius:4px;"><p style="margin:0 0 8px;font-weight:bold;color:#13233f;">${esc(title)}</p>${inner}</div>`;
};
const line = (b) => {
  if (typeof b === 'string') return plain(b);
  const [kind, title, body, small] = b;
  return title.toUpperCase() + '\n' + (kind === 'card' ? plain(body) + '\n' + plain(small) : body.map((x, i) => (kind === 'steps' ? i + 1 + '. ' : '- ') + plain(x)).join('\n'));
};

export function giftDailyEmail(day, opts) {
  const mail = base(day, opts), L = LETTERS.find((x) => x.day === Number(day));
  if (!mail || !L) return mail;
  const cell = mail.html.match(/(<tr><td style="padding:28px 28px 8px;[^"]*">)<p[^>]*>([\s\S]*?)<\/p>[\s\S]*?(<\/td><\/tr>)/);
  const pre = mail.html.match(/<div style="display:none;[^"]*">([\s\S]*?)<\/div>/), foot = mail.text.indexOf('You asked for a free copy');
  if (!cell || !pre || foot < 0) throw new Error('The frame of the email of day ' + day + ' has changed');
  const to = (path, what) => { const [p, at] = path.split('#'); return `${opts.origin}${p}?utm_source=email&utm_medium=welcome&utm_campaign=seven&utm_content=day-${day}${what ? '-' + what : ''}${at ? '#' + at : ''}`; };
  const film = to('/seven/' + day, 'film'), go = to(L.button[1]), on = to('/seven', 'send'), [ps, label, buy] = L.ps;
  const html = `${cell[1]}${P}${cell[2]}</p>`
    + `<p style="margin:0 0 6px;"><a href="${esc(film)}"><img src="${opts.origin}/films/gaps-v3/seven/${day}.jpg" width="504" alt="${esc('A short film, 5 seconds: ' + L.film)}" style="display:block;width:100%;max-width:504px;height:auto;border:0;border-radius:4px;"></a></p>`
    + `<p style="margin:0 0 20px;"><strong>${esc(L.film)}</strong> <a href="${esc(film)}" ${A}>Watch it, 5 seconds</a></p>`
    + L.blocks.map(block).join('')
    + `<p style="margin:22px 0;"><a href="${esc(go)}" style="display:inline-block;background:#1f3a63;color:#ffffff;text-decoration:none;font:bold 16px Arial,sans-serif;padding:13px 22px;border-radius:6px;">${esc(L.button[0])}</a></p>`
    + `<p style="margin:0 0 4px;font-style:italic;color:#7d5f1c;">Jesus is the healer.</p>${P}Graham Marsland</p>`
    + `<p style="margin:22px 0 16px;padding-top:16px;border-top:1px solid #d9c48f;">Do you know somebody who would want this? <a href="${esc(on)}" ${A}>Send them day one</a>.</p>`
    + `${P}${esc(ps)} <a href="${esc(to(buy))}" ${A}>${esc(label)}</a>.</p>${cell[3]}`;
  const hello = mail.text.slice(0, mail.text.indexOf('\n'));
  const text = [hello, `${L.film} A film, 5 seconds: ${film}`, ...L.blocks.map(line), `${L.button[0]}: ${go}`, 'Jesus is the healer.\nGraham Marsland', `Do you know somebody who would want this? Send them day one: ${on}`, `${ps} ${label}: ${to(buy)}`, mail.text.slice(foot)].join('\n\n');
  return { ...mail, subject: L.subject, text, html: mail.html.replace(cell[0], () => html).replace(pre[0], () => pre[0].replace(pre[1], () => esc(L.inbox))) };
}
