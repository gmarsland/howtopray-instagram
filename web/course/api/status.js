// GET /api/course/status -> the time on the server and the price now, so that a wrong clock on a phone never shows a wrong price.
import { json } from '../../lib/util.js';
import { saleOn, price } from '../../lib/course.js';
export async function GET() { return json({ on: saleOn(), now: Date.now(), cents: price().cents }, 200, { 'cache-control': 'no-store' }); }
