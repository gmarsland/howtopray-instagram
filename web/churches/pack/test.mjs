// node test.mjs : the whole path of a paid order, with a pretend Stripe, printer and post office.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { mkdirSync, cpSync, writeFileSync } from 'node:fs';
const SRC = process.env.SRC, T = '/tmp/pk/run'; // SRC: the live site's lib folder
mkdirSync(T, { recursive: true });
cpSync(SRC, T + '/lib', { recursive: true }); cpSync('lib/pack.js', T + '/lib/pack.js'); cpSync('api', T + '/api', { recursive: true });
mkdirSync(T + '/lib/hooks', { recursive: true });
writeFileSync(T + '/lib/hooks/audiobook.js', 'export const POST = async (r) => new Response(JSON.stringify({ audiobook: (await r.text()).length }));');
writeFileSync(T + '/package.json', '{"type":"module"}');
const env = process.env;
Object.assign(env, { VERCEL_ENV: 'production', STRIPE_SECRET_KEY: 'sk_live_pretend', STRIPE_WEBHOOK_SECRET: 'whsec_x', LINK_SECRET: 'x', RESEND_API_KEY: 'r', REPLY_TO: 'desk@example.com', SITE_URL: 'https://site.test' });
const session = (o = {}) => ({ id: 'cs_live_a1b2c3d4e5f6', status: 'complete', payment_status: 'paid', created: Date.now() / 1000 - 60, payment_intent: 'pi_1', metadata: { product: 'church-pack', to: 'us' },
  customer_details: { email: 'pastor@example.com', phone: '+15550100', name: 'Pat Example' }, custom_fields: [{ key: 'church', text: { value: 'Église St. Luke’s & 은혜교회' } }],
  collected_information: { shipping_details: { name: 'Pat Example', address: { line1: '1 Test Street', line2: null, city: 'Austin', state: 'TX', postal_code: '78701', country: 'US' } } }, ...o });
let now, log, orders, postAnswer, getAnswer;
const reset = (o) => { now = session(o); log = []; orders = {}; postAnswer = null; getAnswer = null; };
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(url), body = init.body, R = (d, s = 200) => new Response(JSON.stringify(d), { status: s });
  log.push([u.host, init.method, u.pathname + u.search, body, init.headers]);
  if (u.host === 'api.stripe.com') return u.pathname.startsWith('/v1/checkout/sessions/') ? R(now) : u.pathname === '/v1/checkout/sessions' ? R({ url: 'https://pay.test' }) : R({});
  if (u.host === 'api.resend.com') return R({ id: 'e' });
  assert.equal(u.host, 'api.bookvault.app'); assert.equal(init.headers['x-bookvault-api-key'], 'bv_x');
  if (init.method === 'GET') { if (getAnswer) return R({}, getAnswer); const o = orders[u.searchParams.get('value')]; return o ? R(o) : R({}, 404); }
  if (postAnswer) return R({ message: 'no' }, postAnswer);
  const o = JSON.parse(body); orders[o.docRef] = { identification: { podRef: 100 }, fulfillment: { progress: { isAcknowledged: true } } }; return R({ podRef: 100 });
};
const I = (p) => import(T + '/' + p);
const pack = await I('lib/pack.js'), hook = await I('api/audiobook/webhook.js'), api = await I('api/pack.js'), shop = await I('api/church-pack.js');
const send = (type = 'checkout.session.completed', obj = now, sig = true) => { const raw = JSON.stringify({ type, data: { object: obj } }), t = Math.floor(Date.now() / 1000); const v = crypto.createHmac('sha256', 'whsec_x').update(t + '.' + raw).digest('hex'); return hook.POST(new Request('https://site.test/w', { method: 'POST', body: raw, headers: { 'stripe-signature': `t=${t},v1=${sig ? v : 'bad'}` } })); };
const count = (host, method, part = '') => log.filter((l) => l[0] === host && l[1] === method && l[2].includes(part)).length;
const mails = () => log.filter((l) => l[0] === 'api.resend.com').map((l) => JSON.parse(l[3]));
const ok = (n) => console.log('ok  ' + n);

// the sale
reset(); assert.equal((await (await shop.GET()).json()).on, false);
env.CHURCH_PACK_SALE = 'on'; assert.equal((await (await shop.GET()).json()).on, false); ok('the sale stays closed while the printer is not ready, even when switched on');
Object.assign(env, { BOOKVAULT_API_KEY: 'bv_x', BOOKVAULT_TITLE: '9781234567890', CHURCH_PACK_PRINT: 'draft' }); assert.equal((await (await shop.GET()).json()).on, false); ok('and while the printer only takes drafts');
env.CHURCH_PACK_PRINT = 'on'; assert.equal((await (await shop.GET()).json()).on, true);
const buy = (to) => shop.POST(new Request('https://site.test/api', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ to }) }));
assert.equal((await buy('anz')).status, 400); assert.equal((await buy('__proto__')).status, 400); log = []; assert.equal((await (await buy('au')).json()).url, 'https://pay.test');
const sent = new URLSearchParams(log[0][3]); assert.equal(sent.get('line_items[0][price_data][unit_amount]'), '29900'); assert.equal(sent.get('success_url'), 'https://site.test/church/yours?session_id={CHECKOUT_SESSION_ID}'); assert.equal(sent.get('shipping_address_collection[allowed_countries][0]'), 'AU'); assert.equal(sent.get('shipping_address_collection[allowed_countries][1]'), null); ok('the checkout asks the right price and country');

// a paid order
reset(); let r = await send(); assert.equal(r.status, 200); assert.deepEqual(await r.json(), { ok: true, emailed: true, printed: 'placed' });
const o = JSON.parse(log.find((l) => l[1] === 'POST' && l[0] === 'api.bookvault.app')[3]);
assert.ok(log.some((l) => l[2] === '/v4/order?payMethod=Credit')); assert.equal(o.orderLines[0].quantity, 12); assert.equal(o.partner, 'Bookvault_US'); assert.equal(o.address.county, 'TX'); assert.equal(o.address.email, undefined); ok('a paid order reaches the printer once: twelve books, right press, no email address passed on');
const link = mails()[0].text.match(/https:\/\/site\.test\/church\/yours#(\S+)/)[1]; assert.equal(mails()[0].to[0], 'pastor@example.com');
r = await send(); assert.equal((await r.json()).printed, 'placed'); assert.equal(count('api.bookvault.app', 'POST'), 1); ok('the same payment sent twice does not print twice');
const see = async (k) => { const x = await api.GET(new Request('https://site.test/api/pack', { headers: { 'x-pack-key': k } })); return [x.status, await x.json()]; };
let [s, j] = await see(link); assert.equal(s, 200); assert.equal(j.name, 'Église St. Luke’s & 은혜교회'); assert.equal(j.books.step, 'ordered');
orders[o.docRef].fulfillment = { progress: { isDispatched: true }, trackingDetails: { combinedURL: 'https://post.test/1' } }; [, j] = await see(link); assert.deepEqual(j.books, { step: 'posted', track: 'https://post.test/1' }); ok('the church opens its link and sees where the books are');
for (const bad of ['', 'x', link.slice(0, -1) + (link.endsWith('A') ? 'B' : 'A'), link + '.x', link.replace('TP-', 'TP-0')]) assert.equal((await see(bad))[0], 403); ok('a changed link opens nothing');

// things that go wrong
reset(); assert.equal((await send(undefined, now, false)).status, 400); assert.equal(log.length, 0); ok('a message that is not from Stripe does nothing');
reset({ payment_status: 'unpaid' }); r = await send(); assert.equal(count('api.bookvault.app', 'POST'), 0); assert.equal(mails().length, 0); ok('an unpaid checkout does nothing');
reset(); postAnswer = 500; r = await send(); assert.equal(r.status, 503); assert.equal(mails().length, 2); assert.equal(mails()[1].to[0], 'desk@example.com'); postAnswer = null; r = await send(); assert.equal((await r.json()).printed, 'placed'); ok('printer down: Stripe is asked to send again, Graham is told, and the next try prints');
reset(); getAnswer = 500; r = await send(); assert.equal(r.status, 503); assert.equal(count('api.bookvault.app', 'POST'), 0); ok('if the printer cannot say whether it has the order, nothing is ordered');
reset(); postAnswer = 422; r = await send(); assert.equal(r.status, 200); assert.equal((await r.json()).printed, 'refused'); assert.ok(!mails()[1].text.includes('Test Street')); ok('an order the printer refuses goes to a person, without the address in the email');
reset(); now.metadata = { product: 'audiobook' }; r = await send(); assert.ok((await r.json()).audiobook > 0); assert.equal(log.length, 0); ok('an audiobook payment goes to its own step untouched');
reset(); env.VERCEL_ENV = 'preview'; r = await send(); assert.ok(log.some((l) => l[2] === '/v4/order?payMethod=Draft')); env.VERCEL_ENV = 'production'; ok('a test version can only ever write a draft at the printer');

// straight after paying
const claim = async (id = now.id) => { const x = await api.GET(new Request('https://site.test/api/pack?session_id=' + id)); return [x.status, await x.json()]; };
reset(); [s, j] = await claim(); assert.equal(s, 200); assert.equal(pack.checkKey(j.key).name, 'Église St. Luke’s & 은혜교회'); assert.equal(count('api.bookvault.app', 'POST'), 0); ok('the page after paying gives the key, and leaves printing to Stripe\'s message');
reset({ created: Date.now() / 1000 - 1200 }); await claim(); assert.equal(count('api.bookvault.app', 'POST'), 1); ok('after ten minutes it places a missing order itself');
reset({ metadata: { product: 'audiobook' } }); assert.equal((await claim())[0], 404); assert.equal((await claim('../x'))[0], 400); ok('it answers only for a pack');
const backers = (await import('node:fs')).readFileSync('/mnt/project-files/million-churches/pack/backers-link.txt', 'utf8').match(/#(\S+)/)[1]; [s, j] = await see(backers); assert.deepEqual([s, j.name, j.books], [200, '', null]); ok('the link for backers opens with an empty name');
