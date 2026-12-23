// 23 December 2026: the email for people who ask to hear when a short offer opens in the shop (plan/shop-offers/README.md).
// The two functions replace their placeholders. Someone who later takes the free book is marked again, so its emails reach them.
import { readFileSync, writeFileSync } from 'node:fs';
const swap = (file, find, put) => {
  const t = readFileSync(file, 'utf8'), n = t.split(find).length - 1;
  if (n !== 1) { console.error(`Shop offers: expected once, found ${n} in ${file}: ${find.slice(0, 60)}`); process.exit(1); }
  writeFileSync(file, t.replace(find, () => put));
};
swap('api/subscribe.js', "const properties = { offer: gift ? 'free-copy' : 'free-chapter' };", "const properties = { offer: gift ? 'free-copy' : 'free-chapter', joined_for: 'book' };");
swap('api/forty.js', "offer: freeCopyOn() ? 'free-copy' : 'free-chapter', source }", "offer: freeCopyOn() ? 'free-copy' : 'free-chapter', source, joined_for: 'book' }");
// the two older forms get the brake too: another website, or a flood from one visitor, sends nothing
const brake = (file, form) => {
  const t = readFileSync(file, 'utf8'), start = 'export async function POST(request) {\n';
  if (t.split(start).length !== 2) { console.error('Shop offers: no single start in ' + file); process.exit(1); }
  writeFileSync(file, "import { refused } from '../lib/brake.js';\n" + t.replace(start, () => `${start}  if (await refused(request, '${form}')) return json({ ok: false, message: 'That did not go through. Please try again later.' }, 429);\n`));
};
brake('api/subscribe.js', 'book');
brake('api/forty.js', 'forty');
const line = 'so that the emails arrive in your morning.</li>';
swap('public/privacy.html', line, line + '\n    <li>If you ask to hear when the shop has an offer: your email address, until you stop those emails. It goes on the list only after you press the button in the first one.</li>\n    <li>When you send one of our sign-up forms: a code made from your internet address, so that robots cannot use the form to write to strangers. It changes every day, and it cannot be turned back into your address.</li>');
const { offerEmail, askEmail } = await import('../lib/offers.js');
const m = offerEmail({ id: 'try', name: 'Buy two. The third is free.', words: 'Any three.', picture: '/lp/hands.jpg', closes: '2027-01-01T13:58Z' }, { stop: 'https://example.com/stop', origin: 'https://example.com' });
if (!m.text.includes('12.58 am on Saturday in Melbourne') || !m.html.includes('https://example.com/stop') || !askEmail({ yes: 'https://example.com/yes' }).text.includes('https://example.com/yes')) { console.error('Shop offers: the emails are not as expected'); process.exit(1); }
for (const f of ['offers', 'offers-send']) if (!(await import(`../api/${f}.js`)).GET) { console.error('Shop offers: ' + f); process.exit(1); }
console.log('Shop offers: the sign-up, the stop link and the email are in place.');
