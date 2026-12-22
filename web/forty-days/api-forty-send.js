// GET /api/forty-send  The morning emails of the 40 Days of Praying for the Sick.
// Vercel runs this every hour (vercel.json "crons"), on the live site only. It sends nothing before 10 February 2027 or after
// Easter Sunday, 28 March. Each person who joined and has not unsubscribed gets that day's email between 5 and 8 in the morning
// where they are, Monday to Saturday, and on Easter Sunday. The idempotency key stops a second copy.
// ?dry=1 counts what would be sent and sends nothing; with &at=2027-02-10T20:00:00Z it counts for that moment. Numbers only.
import { json, unsubscribeLink } from '../lib/util.js';
import { resendReady, listContacts, sendEmail } from '../lib/resend.js';
import { members, codeFor, localTime, dayOn, fortyEmail } from '../lib/forty.js';

const FROM_HOUR = 5, TO_HOUR = 8, PAUSE_MS = 250, STOP_MS = 270e3;
const OPEN = Date.parse('2027-02-09T10:00:00Z'), SHUT = Date.parse('2027-03-29T12:00:00Z'); // any time zone on earth
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function allowed(request) {
  const secret = process.env.CRON_SECRET;
  if (secret) return request.headers.get('authorization') === 'Bearer ' + secret;
  return (request.headers.get('user-agent') || '').startsWith('vercel-cron/');
}

export async function GET(request) {
  const url = new URL(request.url), dry = url.searchParams.get('dry') === '1', began = Date.now();
  if (!dry && !allowed(request)) return json({ ok: false, message: 'Not allowed.' }, 401);
  if (!dry && process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return json({ ok: true, skipped: 'not the live site' });
  const at = (dry && Date.parse(url.searchParams.get('at') || '')) || began;
  if (at < OPEN || at > SHUT) return json({ ok: true, due: 0, note: 'The forty days run from 10 February to 28 March 2027.' });
  if (!resendReady()) return json({ ok: false, message: 'Resend is not set up.' }, 503);

  let joined;
  try { joined = await members(); } catch (e) { console.error('forty-send: the list was not read', e.message); return json({ ok: false }, 502); }
  const due = [], byDay = {};
  let after = null, seen = 0;
  for (let i = 0; i < 100 && joined.size; i++) {
    const r = await listContacts({ after });
    if (!r.ok) { console.error('forty-send: contacts not listed', r.status, r.data && r.data.message); break; }
    const page = (r.data && r.data.data) || [];
    seen += page.length;
    for (const c of page) {
      if (!c || c.unsubscribed || !c.email) continue;
      const m = joined.get(codeFor(c.email));
      if (!m) continue;
      const [iso, hour] = localTime(m.zone, at), day = dayOn(iso);
      if (!day || hour < FROM_HOUR || hour >= TO_HOUR) continue;
      due.push({ c, m, day });
      byDay[day.n] = (byDay[day.n] || 0) + 1;
    }
    if (!r.data || !r.data.has_more || !page.length) break;
    after = page[page.length - 1].id;
    await sleep(PAUSE_MS);
  }
  if (dry) return json({ ok: true, dry: true, joined: joined.size, contactsSeen: seen, due: due.length, byDay });

  const origin = (process.env.SITE_URL || 'https://howtoprayforthesickandexpectamiracle.com').replace(/\/+$/, '');
  let sent = 0, failed = 0;
  for (const { c, m, day } of due) {
    if (Date.now() - began > STOP_MS) { console.error('forty-send: out of time, the next hour carries on', due.length - sent - failed); break; }
    const unsubscribeUrl = unsubscribeLink(origin, c.email);
    const mail = fortyEmail(day, { firstName: c.first_name || '', leader: m.leader, origin, unsubscribeUrl, postal: process.env.POSTAL_ADDRESS });
    const headers = unsubscribeUrl ? { 'List-Unsubscribe': `<${unsubscribeUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : undefined;
    try {
      const r = await sendEmail({ to: c.email, subject: mail.subject, html: mail.html, text: mail.text, headers, idempotencyKey: `forty-2027-${day.n}-${c.id || codeFor(c.email)}` });
      if (r.ok) sent++; else { failed++; console.error('forty-send: not sent', day.n, r.status, r.data && r.data.message); }
    } catch (e) { failed++; console.error('forty-send: not sent', day.n, e.message); }
    await sleep(PAUSE_MS);
  }
  console.log('forty-send', JSON.stringify({ joined: joined.size, seen, due: due.length, byDay, sent, failed }));
  return json({ ok: true, due: due.length, byDay, sent, failed });
}
