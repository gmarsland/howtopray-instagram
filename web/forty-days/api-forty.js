// POST /api/forty  { firstName, email, company (a trap for robots), zone, leader, source }
// Joins the 40 Days of Praying for the Sick: keeps the person in Resend, notes that they joined (lib/forty.js), and sends one
// email with their own link to the audiobook. The morning emails are sent by api/forty-send.js.
// GET  /api/forty  { joined, leaders }   numbers only, for the reports.
import { json, readBody, siteOrigin, wantsJson, EMAIL, unsubscribeLink } from '../lib/util.js';
import { resendReady, saveContact, sendEmail } from '../lib/resend.js';
import { freeCopyOn, giftListenUrl } from '../lib/gift.js';
import { join, members, joinedEmail, localTime, goodZone } from '../lib/forty.js';
import { END } from '../lib/forty-days.js';

export async function POST(request) {
  const body = await readBody(request), origin = siteOrigin(request);
  const reply = (data, status = 200) => (wantsJson(request) ? json(data, status) : Response.redirect(origin + (data.ok ? '/40?joined=1#join' : '/40?joined=0#join'), 303));
  const firstName = String(body.firstName || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  const email = String(body.email || '').trim().toLowerCase().slice(0, 254);
  const leader = ['yes', 'on', true].includes(body.leader), zone = goodZone(body.zone);
  if (body.company) return reply({ ok: true, emailed: false }); // a robot filled the hidden field
  if (!firstName) return reply({ ok: false, message: 'Please enter your first name.' }, 400);
  if (!EMAIL.test(email)) return reply({ ok: false, message: 'Please enter a full email address, like name@example.com.' }, 400);
  if (localTime(zone)[0] > END) return reply({ ok: false, message: 'The forty days have finished for this year. Every day is still here to read, in your own time.' }, 410);
  const sorry = () => reply({ ok: false, message: 'That did not go through. Please try again in a few minutes.' }, 503);
  if (!resendReady()) return sorry();

  // both must be kept, or the morning emails would never come: so say so, rather than thank them
  try {
    const source = ((leader ? '40-leader ' : '40 ') + String(body.source || '')).trim().slice(0, 100);
    const saved = await saveContact({ email, firstName, properties: { offer: freeCopyOn() ? 'free-copy' : 'free-chapter', source } });
    if (!saved.ok) { console.error('forty: contact not saved', saved.status, saved.data && saved.data.message); return sorry(); }
    await join(email, zone, leader);
  } catch (e) {
    console.error('forty: not joined', e.message);
    return sorry();
  }
  console.log('forty: joined', JSON.stringify({ leader }));

  const listenUrl = freeCopyOn() ? giftListenUrl(origin, email) : null, unsubscribeUrl = unsubscribeLink(origin, email);
  const mail = joinedEmail({ firstName, leader, zone, listenUrl, origin, unsubscribeUrl, postal: process.env.POSTAL_ADDRESS });
  const headers = unsubscribeUrl ? { 'List-Unsubscribe': `<${unsubscribeUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : undefined;
  let emailed = false;
  try {
    const sent = await sendEmail({ to: email, subject: mail.subject, html: mail.html, text: mail.text, headers });
    emailed = sent.ok;
    if (!sent.ok) console.error('forty: email not sent', sent.status, sent.data && sent.data.message);
  } catch (e) { console.error('forty: email not sent', e.message); }
  return reply({ ok: true, emailed, listen: listenUrl });
}

export async function GET() {
  try {
    const all = [...(await members()).values()];
    return json({ joined: all.length, leaders: all.filter((m) => m.leader).length }, 200, { 'cache-control': 'public, max-age=0, s-maxage=600' });
  } catch (e) {
    console.error('forty: ' + (e && e.message));
    return json({ ok: false }, 502);
  }
}
