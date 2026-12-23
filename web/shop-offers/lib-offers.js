// People who asked to hear when a short offer opens in the shop (23 December 2026).
// They are on the list "Shop offers" in Resend, and only a pressed button in their own email puts them there.
// Someone who asked for nothing else is kept as unsubscribed, with joined_for = offers. So the daily emails, the forty days and
// the weekly letter pass them by, without a change to any of those. The offers email looks at joined_for and still reaches them.
import { esc, secretFor, sign, safeEqual } from './util.js';
import { RESEND_KEY_NAMES } from './resend.js';

export const LIST = 'd2836846-8354-4827-8fd6-10e99cec5954';
export const SHOP = 'https://jesusisthehealer.shop';
const who = (email) => encodeURIComponent(email);

export async function resend(method, path, body) {
  const key = RESEND_KEY_NAMES.map((n) => process.env[n]).find(Boolean);
  const r = await fetch('https://api.resend.com' + path, {
    method, headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await r.json(); } catch { /* no body */ }
  return { ok: r.ok, status: r.status, data };
}
const need = (r, what) => { if (!r.ok) throw new Error(what + ' ' + r.status); return r; };

// ---------- the links: "yes" and "stop" carry different signatures, so one can never be turned into the other ----------
const mark = (act, email) => { const s = secretFor('shop-offers', RESEND_KEY_NAMES); return s ? sign(s, act + ':' + email) : null; };
export const link = (origin, act, email) => { const t = mark(act, email); return t && `${origin}/api/offers?do=${act}&e=${who(email)}&t=${t}`; };
export function reader(url) {
  const act = url.searchParams.get('do'), email = (url.searchParams.get('e') || '').trim().toLowerCase();
  const good = ['yes', 'stop'].includes(act) && email && mark(act, email);
  return good && safeEqual(url.searchParams.get('t') || '', good) ? { act, email } : null;
}

// ---------- the list ----------
export const offersOnly = (contact) => { const p = contact && contact.properties && contact.properties.joined_for; return (p && typeof p === 'object' ? p.value : p) === 'offers'; };

export async function addToList(email) {
  const now = await resend('GET', '/contacts/' + who(email));
  if (now.status === 404) {
    need(await resend('POST', '/contacts', { email, unsubscribed: true, properties: { joined_for: 'offers' } }), 'contact not made');
  } else {
    need(now, 'contact not read');
    if (now.data.unsubscribed && !offersOnly(now.data)) need(await resend('PATCH', '/contacts/' + who(email), { properties: { joined_for: 'offers' } }), 'mark not kept');
  }
  need(await resend('POST', `/contacts/${who(email)}/segments/${LIST}`), 'not put on the list');
}
export async function takeOffList(email) {
  const r = await resend('DELETE', `/contacts/${who(email)}/segments/${LIST}`);
  if (!r.ok && r.status !== 404) throw new Error('not taken off the list ' + r.status);
}

// ---------- the emails ----------
const p = (inner) => `<p style="margin:0 0 16px;">${inner}</p>`;
const btn = (href, words) => `<p style="margin:22px 0;"><a href="${esc(href)}" style="display:inline-block;background:#1f3a63;color:#ffffff;text-decoration:none;font:bold 16px Arial,sans-serif;padding:13px 22px;border-radius:6px;">${esc(words)}</a></p>`;
const a = (href, words) => `<a href="${esc(href)}" style="color:#1f3a63;">${esc(words)}</a>`;

function wrap({ subject, preheader, rows, foot, postal }) {
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;background:#f3f5f9;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5f9;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-top:4px solid #a98431;">
<tr><td style="padding:28px 28px 8px;font:17px/1.6 Georgia,'Times New Roman',serif;color:#262a31;">${rows.map((r) => r.h).join('')}<p style="margin:0 0 16px;font-style:italic;color:#7d5f1c;">Jesus is the healer.</p></td></tr>
<tr><td style="padding:8px 28px 28px;font:13px/1.5 Arial,sans-serif;color:#5a6371;">${foot.map((f) => `<p style="margin:0 0 6px;">${f.h}</p>`).join('')}${postal ? `<p style="margin:0;">${esc(postal)}</p>` : ''}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [...rows.map((r) => r.t), 'Jesus is the healer.', ...foot.map((f) => f.t), postal].filter(Boolean).join('\n\n') + '\n';
  return { subject, html, text };
}
const line = (s) => ({ h: p(esc(s)), t: s });

export function askEmail({ yes, postal }) {
  return wrap({
    subject: 'Shall we tell you when the shop has an offer?',
    preheader: 'One press, and you are on the list.',
    rows: [
      line('Someone, we hope you, asked us to write when the next short offer opens at JesusIsTheHealer.shop.'),
      line('Offers are open for less than a day, and not every week. We do not say beforehand when one is coming. We write once, when it opens.'),
      { h: btn(yes, 'Yes, tell me'), t: 'Yes, tell me: ' + yes },
      line('If it was not you, do nothing. We have not kept your address, and you will not hear from us again.'),
    ],
    foot: [{ h: 'Sent once, because this address was typed into the form at JesusIsTheHealer.shop.', t: 'Sent once, because this address was typed into the form at JesusIsTheHealer.shop.' }],
    postal,
  });
}

const at = (ms, zone) => new Intl.DateTimeFormat('en-AU', { timeZone: zone, weekday: 'long', hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(ms).reduce((o, x) => ({ ...o, [x.type]: x.value }), {});
export function closing(ms) {
  const say = ([city, zone]) => { const t = at(ms, zone); return `${t.hour}.${t.minute} ${t.dayPeriod.toLowerCase()} on ${t.weekday} in ${city}`; };
  return [['Melbourne', 'Australia/Melbourne'], ['London', 'Europe/London'], ['New York', 'America/New_York']].map(say);
}

// Everything in it must be the same each time it is made: Resend refuses a second email with the same key and other words.
export function offerEmail(o, { stop, origin, postal }) {
  const tag = '?utm_source=email&utm_medium=offer&utm_campaign=offers&utm_content=' + encodeURIComponent(o.id);
  const shop = SHOP + '/' + tag, times = closing(Date.parse(o.closes)), when = `It closes at ${times[0]}. That is ${times[1]}, and ${times[2]}.`;
  const picture = /^\/[\w./-]+$/.test(o.picture || '') ? SHOP + o.picture : null;
  return wrap({
    subject: 'Open now, for a short time: ' + o.name.replace(/\.$/, ''),
    preheader: `Until ${times[0]}.`,
    rows: [
      { h: `<h1 style="margin:0 0 14px;font:normal 27px/1.25 Georgia,'Times New Roman',serif;color:#13233f;">${esc(o.name)}</h1>`, t: o.name },
      picture ? { h: `<p style="margin:0 0 18px;"><a href="${esc(shop)}"><img src="${esc(picture)}" alt="${esc(o.alt || '')}" width="504" style="display:block;width:100%;max-width:504px;height:auto;border:0;"></a></p>`, t: '' } : null,
      line(o.words),
      { h: p(`<strong>${esc(when)}</strong>`), t: when },
      { h: btn(shop, 'See the offer'), t: 'See the offer: ' + shop },
      { h: p(`Is someone you love sick today? The prayer is always free, and so is the whole audiobook: ${a(origin + '/pray' + tag, 'pray with us')}.`), t: 'Is someone you love sick today? The prayer is always free, and so is the whole audiobook: ' + origin + '/pray' + tag },
      line('Nothing we sell is a promise of healing. Keep seeing your doctor.'),
    ].filter(Boolean),
    foot: [
      { h: 'You asked to hear when an offer opens at JesusIsTheHealer.shop.', t: 'You asked to hear when an offer opens at JesusIsTheHealer.shop.' },
      { h: `<a href="${esc(stop)}" style="color:#5a6371;">Stop these offer emails</a>. Any other emails you asked for from us will still come.`, t: 'Stop these offer emails (any others you asked for will still come): ' + stop },
    ],
    postal,
  });
}
