// GET /api/pack?session_id=cs_...  -> just after paying: checks the payment with Stripe and gives the church its key.
// GET /api/pack with the header x-pack-key -> the name of the church, and where its books are.
import { json, siteOrigin } from '../lib/util.js';
import { stripeReady } from '../lib/stripe.js';
import { checkKey, readSession, isPaidPack, isPack, afterPayment, printerStatus } from '../lib/pack.js';

export async function GET(request) {
  const id = new URL(request.url).searchParams.get('session_id');
  if (id === null) {
    const who = checkKey(request.headers.get('x-pack-key'));
    if (!who) return json({ ok: false, message: 'This link is not complete. Please open it again from your email.' }, 403);
    return json({ ok: true, name: who.name, books: who.ref ? await printerStatus(who.ref) : null });
  }
  if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(id)) return json({ ok: false, message: 'This link is not complete.' }, 400);
  if (!stripeReady()) return json({ ok: false, message: 'The Twelve Pack is not on sale yet.' }, 409);
  const r = await readSession(id);
  if (!r.ok || !isPack(r.data)) return json({ ok: false, message: 'We could not find this payment. Wait a minute and open this page again.' }, r.ok || r.status === 404 ? 404 : 502);
  if (!isPaidPack(r.data)) return json({ ok: false, message: 'This payment has not gone through yet. Wait a minute and open this page again.' }, 402);
  // Stripe tells the website about the payment by itself (api/audiobook/webhook.js), and that sends the order to the printer.
  // This does it instead where Stripe cannot (a test version), or when ten minutes have passed.
  const age = Date.now() / 1000 - r.data.created;
  const done = await afterPayment(r.data, siteOrigin(request), { print: !process.env.STRIPE_WEBHOOK_SECRET || age > 600, email: age < 82800 });
  return json({ ok: true, key: done.key });
}
