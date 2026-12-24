// node --test, with SITE_COPY = a folder that holds the site's api/ and lib/ (Stripe, the post and the store are pretend ones there).
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
const at = process.env.SITE_COPY + '/', HOME = 'https://howtoprayforthesickandexpectamiracle.com';
process.env.LINK_SECRET = 'x'; process.env.REPLY_TO = 'graham@example.com'; process.env.VERCEL_ENV = 'production'; process.env.STRIPE_WEBHOOK_SECRET = 'w';
const L = await import(at + 'lib/church-order.js'), { calls, box } = await import(at + 'lib/stripe.js'), { sent, mode } = await import(at + 'lib/resend.js');
const order = await import(at + 'api/church-order.js'), year = await import(at + 'api/church-year.js');
let ip = 0;
const post = async (api, body, h = {}) => { const r = await api.POST(new Request(HOME + '/api/x', { method: 'POST', headers: { origin: HOME, 'x-real-ip': '10.0.0.' + ip++, ...h }, body: JSON.stringify(body) })); return [r.status, await r.json()]; };
const clock = (t) => { mock.timers.reset(); if (t) mock.timers.enable({ apis: ['Date'], now: t }); };
const BEFORE = L.EARLY_ENDS - 3 * 864e5, AFTER = L.EARLY_ENDS + 3 * 864e5;
const form = { church: 'Grace & Hope', legal: 'Grace and Hope Incorporated', town: 'Geelong, Victoria', country: 'au', size: '100', name: 'Ann', role: 'Treasurer', email: 'Ann@Example.com', agree: true, cents: 412500 };
let made; // what Stripe was asked for
box.answer = ({ method, path, params }) => {
  if (path === '/customers') return { ok: true, data: { id: 'cus_1' } };
  if (path === '/tax_rates') return method === 'GET' ? { ok: true, data: { data: [{ id: 'txr_other', percentage: 10, metadata: {} }] } } : { ok: true, data: { id: 'txr_new' } };
  if (path === '/checkout/sessions') { made = params; const net = params.line_items[0].price_data.unit_amount; return { ok: true, data: { id: 'cs_1', url: 'https://pay', amount_total: net + (params.line_items[0].tax_rates ? Math.round(net / 10) : 0) } }; }
  return { ok: true, data: {} };
};

test('the price: every size, each country, before and after the end, and an agreed amount', () => {
  for (const [n, full] of [[1, 1250], [25, 1250], [26, 1300], [100, 5000], [250, 12500], [251, 12525], [500, 18750], [20000, 506250]]) {
    assert.equal(L.ordinary(n), full * 100);
    const p = L.priceFor('au', n, { early: true }); assert.equal(p.net, full * 75); assert.equal(p.gst, Math.round(full * 7.5)); assert.ok(Number.isInteger(p.total));
    assert.equal(L.priceFor('us', n).total, full * 100); assert.equal(L.priceFor('nz', n, { early: true }).total, full * 75);
  }
  assert.deepEqual([L.priceFor('au', 100, { early: true }).total, L.priceFor('au', 100).total, L.priceFor('au', 100, { early: true, agreed: 100000 }).total], [412500, 550000, 110000]);
  assert.equal(L.money('au', 93750), 'A$937.50');
});
test('the pay page: the buyer, the tax invoice, GST, and nothing that Stripe sells for us', async () => {
  clock(BEFORE); calls.length = 0; const [s, j] = await post(order, form); assert.equal(s, 200, JSON.stringify(j)); assert.equal(j.url, 'https://pay');
  assert.equal(calls[0].params.name, 'Grace and Hope Incorporated'); assert.equal(calls[0].params.email, 'ann@example.com');
  assert.deepEqual(made.line_items[0].tax_rates, ['txr_new']); assert.equal(made.line_items[0].price_data.unit_amount, 375000); assert.equal(made.managed_payments.enabled, 'false');
  assert.deepEqual(made.invoice_creation.invoice_data.metadata, { church: 'Grace & Hope', town: 'Geelong, Victoria', country: 'AU', people: '100' });
  assert.equal(made.invoice_creation.invoice_data.custom_fields[0].name, 'Seller'); assert.match(made.invoice_creation.invoice_data.custom_fields[1].value, /Grace and Hope Incorporated/);
  for (const f of made.invoice_creation.invoice_data.custom_fields) assert.ok(f.name.length <= 40 && f.value.length <= 140);
  for (const v of Object.values(made.metadata)) assert.ok(String(v).length <= 500);
  assert.equal(made.expires_at, undefined); assert.match(made.line_items[0].price_data.product_data.description, /not open yet/);
  assert.equal(sent.length, 0); // no letter before the payment
});
test('the end is real: another price after it, never without a word, and a page that is open ends with it', async () => {
  clock(L.EARLY_ENDS - 10 * 60e3); await post(order, form); assert.equal(made.expires_at, Math.floor((L.EARLY_ENDS - 10 * 60e3 + 31 * 60e3) / 1000));
  clock(L.EARLY_ENDS - 5 * 3600e3); await post(order, form); assert.equal(made.expires_at, L.EARLY_ENDS / 1000);
  clock(L.EARLY_ENDS); let [s, j] = await post(order, form); assert.equal(s, 409); assert.ok(j.changed && !j.early); assert.match(j.message, /A\$5,500/);
  [s] = await post(order, { ...form, cents: 550000 }); assert.equal(s, 200); assert.equal(made.line_items[0].price_data.unit_amount, 500000);
});
test('a church that reserved in time keeps the lower price until 31 January, and its link cannot be changed', async () => {
  clock(BEFORE); const link = L.orderLink(HOME, { church: 'Hope', town: 'Perth, WA', country: 'au', size: 60, name: 'Jo', email: 'jo@example.com' }), key = link.split('#')[1];
  clock(AFTER); let [s, j] = await post(order, { open: key }); assert.equal(s, 200); assert.ok(j.early); assert.equal(j.order.church, 'Hope');
  const f = { ...form, church: 'Another', size: '25', key, cents: 247500 }; [s, j] = await post(order, f); assert.equal(s, 200, JSON.stringify(j)); assert.equal(made.metadata.church, 'Hope'); assert.equal(made.metadata.people, '60'); assert.equal(made.expires_at, undefined);
  clock(L.KEPT_UNTIL); assert.equal((await post(order, f))[0], 409); // the page takes no money after January
  clock(AFTER); const late = L.orderLink(HOME, { church: 'Late', town: 'Perth', country: 'au', size: 60, name: 'Jo', email: 'jo@example.com' }).split('#')[1]; assert.equal((await post(order, { open: late }))[1].early, false);
  const other = Buffer.from(JSON.stringify({ church: 'Hope', town: 'Perth', country: 'au', size: 1, at: BEFORE, agreed: 100 })).toString('base64url') + '.' + key.split('.')[1];
  for (const bad of [other, key + 'x', key.slice(1), 'x', '', null, 5, 'a'.repeat(5000)]) { assert.equal((await post(order, { open: bad }))[0], 403); if (bad) assert.equal((await post(order, { ...f, key: bad }))[0], 403); }
  const wrongKind = L.makeKey('agree', { church: 'x', size: 25, country: 'au', at: BEFORE }); assert.equal((await post(order, { open: wrongKind }))[0], 403);
});
test('only Australia pays, and the sale can be closed', async () => {
  clock(BEFORE); for (const country of ['nz', 'us']) { const [s, j] = await post(order, { ...form, country, cents: 375000 }); assert.equal(s, 409); assert.ok(j.closed); }
  const g = async () => (await (await order.GET(new Request(HOME + '/api/church-order'))).json()); assert.deepEqual((await g()).pays, ['au']); assert.equal((await g()).early, true);
  process.env.CHURCH_ORDERS = 'off'; assert.equal((await post(order, form))[0], 409); assert.deepEqual((await g()).pays, []); delete process.env.CHURCH_ORDERS;
  process.env.VERCEL_ENV = 'preview'; for (const country of ['nz', 'us']) { const [s] = await post(order, { ...form, country, cents: 375000 }); assert.equal(s, 200); assert.equal(made.line_items[0].tax_rates, undefined); assert.equal(made.invoice_creation.invoice_data.custom_fields[0].name, 'Seller'); } process.env.VERCEL_ENV = 'production';
});
test('nothing half filled, nobody else’s page, no links on an invoice', async () => {
  clock(BEFORE); for (const bad of [{ church: '' }, { town: '' }, { name: '' }, { role: '' }, { email: 'x' }, { size: '0' }, { size: '20001' }, { size: '1e3' }, { country: 'ca' }, { country: 'constructor' }, { agree: false }, { agree: 'true' }, { church: 'Win at www.x.y' }, { town: '0412 345 678 Perth' }, { legal: 'evil.com' }]) assert.equal((await post(order, { ...form, ...bad }))[0], 400, JSON.stringify(bad));
  assert.equal((await post(order, { ...form, company: 'robot' }))[0], 400); assert.equal((await post(order, form, { origin: 'https://evil.example' }))[0], 403);
  assert.equal((await post(order, { ...form, cents: 100 }))[0], 409); assert.equal((await post(order, { ...form, cents: undefined }))[0], 409);
  const before = box.answer; box.answer = (c) => (c.path === '/checkout/sessions' ? { ok: false, status: 400, data: { error: { message: 'no' } } } : before(c)); assert.equal((await post(order, form))[0], 502); box.answer = before;
});
const paidSession = (o = {}) => ({ id: 'cs_test_abcdefghijkl', status: 'complete', payment_status: 'paid', livemode: true, amount_subtotal: 375000, amount_total: 412500, customer_details: { email: 'ann@example.com' }, metadata: made.metadata, invoice: { number: 'A-0001', hosted_invoice_url: 'https://invoice.stripe.com/i/1', invoice_pdf: 'https://pdf' }, ...o });
test('after the payment: one letter to the church, one to Graham, the invoice, the code, and the page for its people', async () => {
  clock(BEFORE); await post(order, form); const before = box.answer, marks = []; let state = paidSession();
  box.answer = (c) => { if (c.method === 'GET' && c.path.startsWith('/checkout/sessions/')) return { ok: true, data: state }; if (c.method === 'POST' && c.path.startsWith('/checkout/sessions/')) { marks.push(c.params); return { ok: true, data: {} }; } return before(c); };
  sent.length = 0; let [s, j] = await post(order, { done: 'cs_test_abcdefghijkl' }); assert.equal(s, 200); assert.equal(sent.length, 2); assert.equal(j.total, 'A$4,125'); assert.match(j.code, /^[2-9A-HJKMNP-Z]{8}$/); assert.equal(j.letters, undefined);
  const [church, graham] = [sent.find((m) => m.to === 'ann@example.com'), sent.find((m) => m.to === 'graham@example.com')];
  for (const must of ['A$4,125', 'https://invoice.stripe.com/i/1', j.code, 'Not open yet', '28 February 2027', '60 days after your first day', 'ABN 24 684 260 366', 'Grace and Hope Incorporated', 'Tax invoice, number', 'One year for a church of 100 people', 'GST applies to the whole of this order. GST: A$375.00', 'A$3,750.00', 'A$4,125.00, with GST', 'the law of Victoria', 'keep seeing their doctor', 'One of the first ten churches: Yes']) assert.ok(church.text.includes(must), must);
  assert.ok(!/undefined|null|NaN|\[object/.test(church.html + church.text + graham.html + graham.text)); assert.ok(church.html.includes('Grace &amp; Hope') && !church.html.includes('Grace & Hope'));
  assert.deepEqual(marks[0], { metadata: { letters: 'sent' } });
  const gift = async (c) => { const r = await order.GET(new Request(HOME + '/api/church-order?gift=' + c, { headers: { 'x-real-ip': '9.9.9.9' } })); return [r.status, await r.json()]; };
  let [gs, g] = await gift(j.code); assert.equal(gs, 200); assert.equal(g.church, 'Grace & Hope'); assert.match(g.hear, /audiobook\/listen/); assert.equal(g.course, ''); assert.equal((await gift('AAAAAAAA'))[0], 404); assert.equal((await gift('../x'))[0], 404);
  state = paidSession({ metadata: { ...made.metadata, letters: 'sent' } }); sent.length = 0; await post(order, { done: 'cs_test_abcdefghijkl' }); assert.equal(sent.length, 0);
  state = paidSession({ payment_status: 'unpaid' }); assert.equal((await post(order, { done: 'cs_test_abcdefghijkl' }))[0], 409);
  state = paidSession({ metadata: { product: 'course' } }); assert.equal((await post(order, { done: 'cs_test_abcdefghijkl' }))[0], 403); assert.equal((await post(order, { done: '../customers' }))[0], 403);
  // A letter that did not go is not marked as sent, so the next message from Stripe sends it.
  state = paidSession(); marks.length = 0; mode.ok = false; [s, j] = await post(order, { done: 'cs_test_abcdefghijkl' }); assert.equal(s, 200); assert.equal(j.emailed, false); assert.equal(marks.length, 0); mode.ok = true; box.answer = before;
});
test('reserving: the letter has the price, the end and the link; New Zealand and America wait', async () => {
  clock(BEFORE); const r = { church: 'Hope', town: 'Perth', country: 'au', size: '100', name: 'Jo', email: 'jo@example.com' };
  const letters = async (o) => { sent.length = 0; const [s, j] = await post(year, { ...r, ...o }); assert.equal(s, 200, JSON.stringify(j)); return [sent.find((m) => m.to === 'jo@example.com').text, sent.find((m) => m.to !== 'jo@example.com').text]; };
  let [a, b] = await letters({}); assert.match(a, /A\$3,750 plus GST, A\$4,125 in all, if your church pays by 31 January 2027/); assert.match(a, /\/church\/order#/); assert.match(a, /You have paid nothing/); assert.match(b, /You do not have to do anything/);
  [a] = await letters({ country: 'us' }); assert.match(a, /US\$3,750/); assert.match(a, /kept for 30 days/); assert.ok(!/church\/order#/.test(a)); [a] = await letters({ country: 'nz' }); assert.match(a, /NZ\$3,750/); assert.match(a, /New Zealand GST/);
  clock(AFTER); [a] = await letters({}); assert.match(a, /A\$5,000 plus GST/); assert.ok(!/25%/.test(a));
  clock(BEFORE); [a, b] = await letters({ pays: 'A$800' }); assert.ok(!/church\/order#/.test(a)); const yes = b.match(/#yes=(\S+)/)[1];
  let [s, j] = await post(order, { yes, look: true }); assert.equal(j.asked, 'A$800'); sent.length = 0; [s] = await post(order, { yes, amount: '800' }); assert.equal(s, 200); assert.match(sent[0].text, /A\$800 plus GST, A\$880 in all/);
  const key = sent[0].text.match(/church\/order#(\S+)/)[1]; clock(AFTER); [s] = await post(order, { ...form, key, cents: 88000 }); assert.equal(s, 200); assert.equal(made.line_items[0].price_data.unit_amount, 80000);
  for (const amount of ['0', '-5', 'x', '5001', '1']) assert.equal((await post(order, { yes, amount }))[0], 400); assert.equal((await post(order, { yes: key, amount: '100' }))[0], 403);
});
test('a church’s letters never say what we may not say', async () => {
  clock(BEFORE); for (const f of [{}, { country: 'us' }, { pays: '100' }]) { sent.length = 0; await post(year, { church: 'Hope', town: 'Perth', country: 'au', size: '100', name: 'Jo', email: 'a@b.co', ...f }); for (const m of sent) assert.ok(!/—|–|you save|donat|charity|solicitor has|approved by|private|secure|free for ever|won’t|don’t|can’t|we’ll/i.test(m.text), m.text); }
});

test('a key of Stripe with few rights: the order still goes through, and the letter is the tax invoice', async () => {
  clock(BEFORE); const before = box.answer, no = { ok: false, status: 403, data: { error: { message: 'Permission denied' } } }; let tries = 0;
  box.answer = (c) => {
    if (c.path === '/customers' || c.path === '/tax_rates') return no;
    if (c.path === '/checkout/sessions') { tries++; if (c.params.invoice_creation) return no; made = c.params; return { ok: true, data: { id: 'cs_1', url: 'https://pay', amount_total: made.line_items.reduce((n, l) => n + l.price_data.unit_amount, 0) } }; }
    return before(c);
  };
  const [s, j] = await post(order, form); assert.equal(s, 200, JSON.stringify(j)); assert.equal(tries, 3);
  assert.equal(made.customer, undefined); assert.equal(made.customer_email, 'ann@example.com');
  assert.deepEqual(made.line_items.map((l) => l.price_data.unit_amount), [375000, 37500]); assert.match(made.line_items[1].price_data.product_data.name, /GST/); assert.equal(made.line_items[0].tax_rates, undefined);
  box.answer = (c) => (c.path.startsWith('/checkout/sessions/') && c.params?.expand ? no : { ok: true, data: { id: 'cs_live_abcdefghijkl', plain: true } }); assert.equal((await L.readSession('cs_live_abcdefghijkl')).data.plain, true);
  const state = { ...paidSession(), metadata: made.metadata, amount_subtotal: 412500, amount_total: 412500, invoice: null, created: BEFORE / 1000 }; box.answer = before;
  const { paid, letters } = await L.settle({ ...state, metadata: { ...made.metadata } }, HOME); assert.deepEqual([paid.net, paid.gst, paid.total], [375000, 37500, 412500]);
  const t = L.paidEmail(paid, HOME).text; assert.match(t, /This letter is your tax invoice/); assert.match(t, /YOUR TAX INVOICE, AND YOUR ORDER/); assert.match(t, /GST: A\$375\.00/); assert.match(t, /24 684 260 366/); assert.match(t, /Grace and Hope Incorporated/);
  box.answer = before;
});
