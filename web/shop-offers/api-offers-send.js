// GET /api/offers-send  Writes to the list "Shop offers" when an offer is open in the shop.
// Vercel runs this every fifteen minutes (vercel.json "crons"), on the live site only. The shop says what is open now, and never what
// is coming. Each person gets one email for each offer: the key stops a second. Nothing is sent in an offer's last hour.
// ?dry=1 says how many would be written to, and sends nothing. Numbers only, never addresses.
import { json } from '../lib/util.js';
import { resendReady, sendEmail } from '../lib/resend.js';
import { LIST, SHOP, resend, link, offersOnly, offerEmail } from '../lib/offers.js';

const HOUR = 3600e3, DAY = 24 * HOUR, PAUSE_MS = 550, STOP_MS = 270e3;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function allowed(request) {
  const secret = process.env.CRON_SECRET;
  if (secret) return request.headers.get('authorization') === 'Bearer ' + secret;
  return (request.headers.get('user-agent') || '').startsWith('vercel-cron/');
}

export async function GET(request) {
  const dry = new URL(request.url).searchParams.get('dry') === '1', began = Date.now();
  if (!dry && !allowed(request)) return json({ ok: false, message: 'Not allowed.' }, 401);
  if (!dry && process.env.VERCEL_ENV !== 'production') return json({ ok: true, skipped: 'not the live site' });
  let o;
  try { const r = await fetch(SHOP + '/api/offer', { cache: 'no-store' }); if (!r.ok) throw new Error(r.status); o = await r.json(); } catch (e) { console.error('offers-send: the shop did not answer', e.message); return json({ ok: false }, 502); }
  const left = o && o.open ? Date.parse(o.closes) - began : 0;
  const open = left > HOUR && left < DAY && o.id && o.name && o.words;
  if (!open && !dry) return json({ ok: true, open: false, sent: 0 });
  if (!resendReady()) return json({ ok: false, message: 'Resend is not set up.' }, 503);

  const origin = (process.env.SITE_URL || 'https://howtoprayforthesickandexpectamiracle.com').replace(/\/+$/, '');
  let after = '', people = 0, sent = 0, failed = 0, passed = 0;
  for (let i = 0; i < 100; i++) {
    const r = await resend('GET', `/contacts?segment_id=${LIST}&limit=100${after ? '&after=' + encodeURIComponent(after) : ''}`);
    if (!r.ok || !r.data || !Array.isArray(r.data.data)) { console.error('offers-send: the list was not read', r.status); failed++; break; }
    for (const c of r.data.data) {
      people++;
      if (dry) continue;
      if (Date.now() - began > STOP_MS) { console.error('offers-send: out of time, the next run carries on'); return json({ ok: true, open: true, sent, failed }); }
      await sleep(PAUSE_MS);
      try {
        // unsubscribed from everything, and did not come for the offers alone: nothing is sent
        if (c.unsubscribed) { const one = await resend('GET', '/contacts/' + encodeURIComponent(c.id)); if (!one.ok || !offersOnly(one.data)) { passed++; continue; } await sleep(PAUSE_MS); }
        const stop = link(origin, 'stop', c.email.toLowerCase());
        if (!stop) throw new Error('no stop link');
        const m = await sendEmail({ to: c.email, ...offerEmail(o, { stop, origin, postal: process.env.POSTAL_ADDRESS }), headers: { 'List-Unsubscribe': `<${stop}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' }, idempotencyKey: `offer-${o.id}-${Date.parse(o.closes)}-${c.id}` });
        if (m.ok) sent++; else { failed++; console.error('offers-send: not sent', m.status); }
      } catch (e) { failed++; console.error('offers-send: not sent', e.message); }
    }
    if (!r.data.has_more || !r.data.data.length) break;
    after = r.data.data[r.data.data.length - 1].id;
    await sleep(PAUSE_MS);
  }
  if (!dry) console.log('offers-send', JSON.stringify({ offer: o.id, people, sent, passed, failed }));
  return json({ ok: !failed, open: !!open, people, ...(dry ? { dry: true } : { sent, passed, failed }) });
}
