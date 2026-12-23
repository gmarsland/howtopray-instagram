// GET /api/offer: what the feature place shows now. An offer only between its opening and its closing, by the server's clock.
// It never says what is coming. The times and codes come from the private setting SHOP_OFFERS:
//   [{"id":"hands","opens":"2026-01-01T00:00Z","closes":"2026-01-01T08:00Z","code":"..."}]
// On a preview only, ?at=<time> shows the place as it would be at that time, for a test.
import { MENU, FEATURES, FIRST_WEEK } from '../lib/lp-menu.mjs';
const DAY = 86400000;

export function placeAt(now, list) {
  const o = (Array.isArray(list) ? list : []).map((x) => ({ ...x, a: Date.parse(x.opens), b: Date.parse(x.closes) }))
    .find((x) => MENU[x.id] && x.code && x.a <= now && now < x.b && x.b - x.a < DAY);
  if (o) { const m = MENU[o.id]; return { open: true, id: o.id, ...m, url: 'https://jesusisthehealer.shop/', closes: new Date(o.b).toISOString(), left: o.b - now, code: o.code, need: 3, percent: 34 }; }
  const week = Math.max(0, Math.floor((now - Date.parse(FIRST_WEEK)) / (7 * DAY)));
  return { open: false, feature: FEATURES[week % FEATURES.length] };
}

export default function handler(req, res) {
  const at = new URL(req.url, 'https://x.test').searchParams.get('at');
  const test = process.env.VERCEL_ENV !== 'production' && at ? Date.parse(at) : NaN;
  let list = [];
  try { list = JSON.parse(process.env.SHOP_OFFERS || '[]'); } catch (e) { console.error('offer: SHOP_OFFERS cannot be read'); }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(placeAt(Number.isFinite(test) ? test : Date.now(), list)));
}
