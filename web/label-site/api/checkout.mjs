// /checkout: where Instagram and Facebook send a person who has chosen pieces from their list of our products (Meta calls it the checkout URL).
// They send ?products=<id>:<quantity>,<id>:<quantity>&coupon=<code>; the ids are the ones in /products.xml. This opens the same Fourthwall checkout as the shop's own "Check out" button.
import { SITE } from '../lib/shell.mjs';
import { listOf, groupsOf } from '../lib/groups.mjs';

const go = (res, to) => { res.statusCode = 302; res.setHeader('Cache-Control', 'no-store'); res.setHeader('Location', to); res.end(); };

export default async function handler(req, res) {
  const q = new URL(req.url, SITE).searchParams;
  let s;
  try { s = await listOf(); } catch (e) { console.error('checkout: the list did not come:', e.message); }
  if (!s || !s.on || s.open === false || s.sample || !s.shopUrl) return go(res, SITE + '/');
  const onSale = new Set(groupsOf(s).flatMap((g) => g.variants.filter((v) => !v.out).map((v) => v.id))), bag = new Map();
  for (const one of (q.get('products') || '').split(',').slice(0, 50)) {
    const [id, n] = one.trim().split(':');
    if (onSale.has(id)) bag.set(id, Math.min(20, (bag.get(id) || 0) + Math.max(1, parseInt(n, 10) || 1)));
  }
  if (!bag.size) return go(res, SITE + '/');
  const coupon = q.get('coupon') || '';
  go(res, s.shopUrl.replace(/\/+$/, '') + '/cart/checkout?products=' + [...bag].map(([id, n]) => id + ':' + n).join(',') + (/^[\w-]{1,40}$/.test(coupon) ? '&coupon=' + coupon : ''));
}
