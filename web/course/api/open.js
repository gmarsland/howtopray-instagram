// POST /api/course/open { session_id } or { key } -> the buyer's own page: the lessons, and the key for the way back.
import { json, readBody, siteOrigin } from '../../lib/util.js';
import { checkKey, makeKey, isPaid, readSession, lessons, sendLink } from '../../lib/course.js';

export async function POST(request) {
  const body = await readBody(request);
  const direct = typeof body.session_id === 'string' && /^cs_[A-Za-z0-9_]{10,200}$/.test(body.session_id) ? body.session_id : null;
  const id = direct || checkKey(body.key);
  if (!id) return json({ ok: false, why: 'link' }, 403);
  const r = await readSession(id);
  if (!r.ok) return json({ ok: false, why: r.status === 404 ? 'link' : 'later' }, r.status === 404 ? 403 : 503);
  if (!isPaid(r.data)) return json({ ok: false, why: r.data?.metadata?.product === 'course' && r.data.status === 'complete' ? 'waiting' : 'link' }, 403);
  // A buyer who has just paid gets the email from here too, in case Stripe's own message is slow. It is the same email, so only one arrives.
  if (direct && Date.now() / 1000 - r.data.created < 20 * 3600) await sendLink(r.data, siteOrigin(request)).catch((e) => console.error('course: email', e.message));
  let list;
  try { list = await lessons(); } catch (e) { console.error('course: the lessons could not be read', e.message); return json({ ok: false, why: 'later' }, 503); }
  return json({ ok: true, key: makeKey(id), now: Date.now(), lessons: list });
}
