// POST /api/audiobook/webhook -> Stripe tells the site that a checkout has been paid.
// A Twelve Pack goes to lib/pack.js. Everything else goes to the audiobook's own step, unchanged (lib/hooks/audiobook.js).
import { json, siteOrigin } from '../../lib/util.js';
import { verifyWebhook } from '../../lib/stripe.js';
import { isPack, isPaidPack, readSession, afterPayment } from '../../lib/pack.js';
import { POST as audiobook } from '../../lib/hooks/audiobook.js';

const PAID = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'];

export async function POST(request) {
  const copy = request.clone();
  const raw = await copy.text();
  let event = null;
  try { event = JSON.parse(raw); } catch { /* the audiobook's step answers */ }
  if (!isPack(event?.data?.object)) return audiobook(request);
  if (!verifyWebhook(raw, request.headers.get('stripe-signature'), process.env.STRIPE_WEBHOOK_SECRET)) return json({ ok: false }, 400);
  if (!PAID.includes(event.type)) return json({ ok: true, ignored: event.type });
  const r = await readSession(event.data.object.id); // read again, so that the address has the shape this code knows
  if (!r.ok) return json({ ok: false, message: 'Stripe did not answer. Please send this again.' }, 503);
  if (!isPaidPack(r.data)) return json({ ok: true, ignored: 'not paid yet' });
  const done = await afterPayment(r.data, siteOrigin(request));
  // "later" asks Stripe to send this again (it does so for three days). Anything else is finished, or a person has been told.
  if (done.printed === 'later') return json({ ok: false, printed: 'later' }, 503);
  return json({ ok: true, emailed: done.emailed, printed: done.printed });
}
