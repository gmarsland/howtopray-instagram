// The brake on the forms that send an email (23 December 2026). A robot can type strangers' addresses into a form, or say that it
// comes from our page when it does not. So the asks are counted, in the private Blob store (z-, last in its list).
// The visitor is a code made from the internet address and the day. It cannot be turned back, and it is another code tomorrow.
import { createHmac, randomUUID } from 'node:crypto';
import { put, list } from '@vercel/blob';

// most: { visitor, hour, day }: the most asks in an hour from one visitor, in an hour from everyone, and in a day from everyone.
// Gives false when there is no room. Throws when it cannot count.
export async function room(request, form, most, now = Date.now()) {
  const secret = process.env.LINK_SECRET, address = (request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  if (!secret || !address) throw new Error('no visitor to count');
  const [day, time] = new Date(now).toISOString().split('T'), hour = time.slice(0, 2), root = `z-brake/${form}/${day}/`;
  const who = createHmac('sha256', secret).update(`brake|${day}|${address}`).digest('hex').slice(0, 20);
  const count = async (start) => (await list({ prefix: root + start, limit: 1000 })).blobs.length;
  const free = async (mine) => { // mine: 1 once this ask is written down, 0 before
    const [visitor, inHour, inDay] = await Promise.all([count(`${hour}_${who}_`), most.hour ? count(hour + '_') : 0, most.day ? count('') : 0]);
    return visitor < most.visitor + mine && !(most.hour && inHour >= most.hour + mine) && !(most.day && inDay >= most.day + mine);
  };
  if (!await free(0)) return false; // an ask that is refused is not written down, so one robot cannot use up everyone's room
  await put(`${root}${hour}_${who}_${randomUUID()}.txt`, '1', { access: 'private', addRandomSuffix: false, contentType: 'text/plain' });
  return free(1); // counted again, so that asks sent in the same second see each other
}

// For the book's own forms. A reader is let through whenever we are unsure; only another website, or a flood from one visitor, is refused.
export async function refused(request, form) {
  const from = request.headers.get('origin');
  if (from && from !== 'null') {
    let host = '';
    try { host = new URL(from).host; } catch { /* not an address */ }
    const own = [new URL(request.url).host, request.headers.get('host'), 'howtoprayforthesickandexpectamiracle.com', 'www.howtoprayforthesickandexpectamiracle.com', 'jesusisthehealer.shop', 'www.jesusisthehealer.shop'];
    if (!own.includes(host)) return true;
  }
  try { return !await room(request, form, { visitor: 20 }); } catch (e) { console.error(`brake: ${form}: ${e && e.message}`); return false; }
}
