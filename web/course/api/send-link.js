// POST /api/course/send-link { email } -> sends a buyer their link again. The answer is the same whether or not the address has bought.
import { json, readBody, siteOrigin } from '../../lib/util.js';
import { stripe } from '../../lib/stripe.js';
import { isPaid, sendLink } from '../../lib/course.js';

export async function POST(request) {
  const body = await readBody(request), email = String(body.email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({ ok: false, message: 'Please check the email address.' }, 400);
  const seen = new Set();
  for (const e of new Set([email, email.toLowerCase()])) {
    const r = await stripe('GET', '/checkout/sessions?limit=100&customer_details[email]=' + encodeURIComponent(e));
    if (!r.ok) return json({ ok: false, message: 'That did not work. Please try again in a minute.' }, 503);
    // The newest one that is paid. Once an hour at the most.
    const s = r.data.data.find((x) => isPaid(x) && !seen.has(x.id));
    if (s) { seen.add(s.id); await sendLink(s, siteOrigin(request), '-again-' + Math.floor(Date.now() / 3600e3)); break; }
  }
  return json({ ok: true, message: 'If that address bought the course, your link is on its way. Please look in your junk folder too.' });
}
