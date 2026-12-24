// POST /api/course/checkout -> opens Stripe's pay page for the course, at the price of this moment (the server's clock decides, never the page).
import { json, readBody, siteOrigin, wantsJson } from '../../lib/util.js';
import { stripe } from '../../lib/stripe.js';
import { saleOn, price, OPENS } from '../../lib/course.js';

const LOOK = { display_name: 'How to Pray for the Sick', background_color: '#f5f0e4', button_color: '#13233f', font_family: 'lora', border_style: 'rectangular' };

export async function POST(request) {
  const origin = siteOrigin(request), asJson = wantsJson(request), body = await readBody(request), now = Date.now();
  const fail = (message, status) => (asJson ? json({ ok: false, message }, status) : Response.redirect(origin + '/course?checkout=unavailable#price', 303));
  if (!saleOn()) return fail('The course is not on sale at the moment.', 409);
  const { cents, currency } = price(now), before = now < OPENS;
  // The page a visitor saw may be older than the change of price. Nobody meets a higher price for the first time on the pay page.
  if (asJson && body.cents && Number(body.cents) < cents) return json({ ok: false, changed: true, message: 'The price is now US$100. The price before 1 January has ended.' }, 409);
  const params = {
    mode: 'payment',
    line_items: [{ quantity: 1, price_data: {
      currency, unit_amount: cents, tax_behavior: 'inclusive',
      product_data: {
        name: 'The course: How to Pray for the Sick' + (before ? ' (pre-order)' : ''),
        description: 'A welcome and fourteen video lessons with Graham Marsland. ' + (before ? 'Opens 1 January 2027, then two lessons each Friday until 19 February 2027.' : 'Two lessons open each Friday, from 1 January to 19 February 2027.'),
        tax_code: 'txcd_20060158', // On demand online course, streamed
      } } }],
    success_url: origin + '/course/watch?session_id={CHECKOUT_SESSION_ID}',
    cancel_url: origin + '/course#price',
    submit_type: 'pay',
    metadata: { product: 'course', source: String(body.source || '').slice(0, 200) },
    payment_intent_data: { description: 'The course: How to Pray for the Sick', metadata: { product: 'course' } },
  };
  // A pay page opened just before the change ends with it (Stripe allows thirty minutes at the least).
  if (before && OPENS - now < 24 * 3600e3) params.expires_at = Math.floor(Math.max(OPENS, now + 31 * 60e3) / 1000);
  // Stripe is the seller and looks after the tax of each country ("Managed Payments"); the account has it on, and this asks for it by name.
  const opts = { version: '2025-03-31.basil' }, managed = { ...params, managed_payments: { enabled: 'true' } };
  let r = await stripe('POST', '/checkout/sessions', { ...managed, branding_settings: LOOK }, opts);
  if (!r.ok) { console.error('course: the look was refused', r.status, r.data?.error?.message); r = await stripe('POST', '/checkout/sessions', managed, opts); }
  if (!r.ok || !r.data?.url) {
    console.error('course: checkout not created', r.status, r.data?.error?.message);
    return fail('The pay page did not open. Please try again in a minute.', 502);
  }
  return asJson ? json({ ok: true, url: r.data.url }) : Response.redirect(r.data.url, 303);
}
