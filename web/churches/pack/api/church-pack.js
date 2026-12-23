// The Twelve Pack for churches: twelve printed books and the forty days made up in the church's name. Paid once, postage included.
// GET  /api/church-pack            -> { on }
// POST /api/church-pack { to }     -> { url } of a Stripe Checkout. to: "us" or "au".
// On the live site it opens only with CHURCH_PACK_SALE=on and a printer that is ready to print (see lib/pack.js).
// On a test version it is open only while the Stripe key is a test key, so no real card can be charged there.
import { json, readBody, siteOrigin } from '../lib/util.js';
import { stripe } from '../lib/stripe.js';
import { PLACES, VERSION, printMode } from '../lib/pack.js';

function onSale() {
  const key = process.env.STRIPE_SECRET_KEY || '';
  if (!key) return false;
  if (process.env.VERCEL_ENV === 'production') return process.env.CHURCH_PACK_SALE === 'on' && printMode() === 'on';
  return /^(sk|rk)_test_/.test(key);
}

export async function GET() {
  return json({ on: onSale() });
}

export async function POST(request) {
  if (!onSale()) return json({ ok: false, message: 'The Twelve Pack is not on sale yet.' }, 409);
  const body = await readBody(request);
  const place = Object.hasOwn(PLACES, String(body?.to)) ? PLACES[body.to] : null;
  if (!place) return json({ ok: false, message: 'Please choose where the books should go.' }, 400);
  const origin = siteOrigin(request);
  const metadata = { product: 'church-pack', to: body.to };
  const r = await stripe('POST', '/checkout/sessions', {
    mode: 'payment',
    line_items: [{
      quantity: 1,
      price_data: {
        currency: place.currency,
        unit_amount: place.unit_amount,
        product_data: {
          name: 'The Twelve Pack',
          description: 'Twelve printed copies of How to Pray for the Sick and Expect a Miracle, and the forty days made up in the name of your church. Postage is included.',
        },
      },
    }],
    shipping_address_collection: { allowed_countries: place.countries },
    phone_number_collection: { enabled: true },
    custom_fields: [{ key: 'church', label: { type: 'custom', custom: 'The name of your church' }, type: 'text', text: { maximum_length: 80 } }],
    custom_text: { shipping_address: { message: 'The printer is given this address and your phone number, so that the books can be posted to you.' } },
    success_url: origin + '/church/yours?session_id={CHECKOUT_SESSION_ID}',
    cancel_url: origin + '/church#pack',
    metadata,
    payment_intent_data: { metadata },
    adaptive_pricing: { enabled: false }, // charge the price shown on the page, never a converted one
    managed_payments: { enabled: false }, // on by default in this Stripe account, and it does not allow goods that are posted
  }, { version: VERSION });
  if (!r.ok || !r.data?.url) {
    console.error('church-pack: checkout did not open', r.status, r.data?.error?.message);
    return json({ ok: false, message: 'The checkout did not open. Please try again in a minute.' }, 502);
  }
  return json({ ok: true, url: r.data.url });
}
