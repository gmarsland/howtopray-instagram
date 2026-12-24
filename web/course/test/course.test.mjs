// node --test, with SITE_COPY = a folder that holds the site's api/ and lib/ (Stripe and the post are pretend ones there).
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const at = process.env.SITE_COPY + '/';
process.env.STRIPE_SECRET_KEY = 'pretend'; process.env.LINK_SECRET = 'pretend-link'; process.env.STRIPE_WEBHOOK_SECRET = 'pretend-hook';
const course = await import(at + 'lib/course.js'), { calls, box } = await import(at + 'lib/stripe.js'), { mails } = await import(at + 'lib/resend.js');
const post = async (name, body, headers = {}) => (await import(at + `api/${name}.js`)).POST(new Request('https://x.test/', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }));
const O = course.OPENS, clock = (t) => mock.timers.enable({ apis: ['Date'], now: t }), done = () => mock.timers.reset();
const ID = 'cs_test_abcdefghijklmnop', session = (o = {}) => ({ id: ID, status: 'complete', payment_status: 'paid', created: Math.floor(Date.now() / 1000), metadata: { product: 'course' }, customer_details: { email: 'buyer@example.com' }, ...o });

test('the price changes at the moment, and not before', async () => {
  box.answer = () => ({ ok: true, status: 200, data: { url: 'https://pay' } });
  for (const [t, cents] of [[O - 9 * 86400e3, 2500], [O - 1, 2500], [O, 10000], [O + 1e9, 10000]]) {
    clock(t); calls.length = 0;
    assert.equal((await post('course/checkout', { source: 'a' })).status, 200);
    const p = calls[0].params, d = p.line_items[0].price_data; done();
    assert.equal(d.unit_amount, cents); assert.equal(d.tax_behavior, 'inclusive'); assert.equal(p.managed_payments.enabled, 'true'); assert.equal(p.allow_promotion_codes, undefined);
    assert.equal(/pre-order/.test(d.product_data.name), t < O);
    if (t === O - 1) assert.equal(p.expires_at, Math.floor((t + 31 * 60e3) / 1000));
  }
});
test('an old page never leads to a higher price without a word', async () => {
  clock(O + 1); const r = await post('course/checkout', { cents: 2500 }); done();
  assert.equal(r.status, 409); assert.equal((await r.json()).changed, true);
});
test('a refused look is sent again without it; a broken Stripe says so', async () => {
  calls.length = 0; box.answer = ({ params }) => params.branding_settings ? { ok: false, status: 400 } : { ok: true, data: { url: 'https://pay' } };
  assert.equal((await post('course/checkout', {})).status, 200); assert.equal(calls.length, 2);
  box.answer = () => ({ ok: false, status: 500 }); assert.equal((await post('course/checkout', {})).status, 502);
});
test('the sale can be closed', async () => { process.env.COURSE_SALE = 'off'; assert.equal((await post('course/checkout', {})).status, 409); delete process.env.COURSE_SALE; });
test('links: only the right one opens, and only for a paid course', async () => {
  const k = course.makeKey(ID); assert.equal(course.checkKey(k), ID); assert.equal(course.checkKey(k.slice(0, -1) + (k.endsWith('A') ? 'B' : 'A')), null); assert.equal(course.checkKey('x'), null); assert.equal(course.checkKey(null), null);
  box.answer = () => ({ ok: true, data: session() }); clock(O - 1e6); mails.length = 0;
  let r = await post('course/open', { key: k }); assert.equal(r.status, 200); let d = await r.json(); assert.ok(d.lessons.every((l) => l.state === 'soon' && !l.video)); assert.equal(mails.length, 0);
  assert.equal((await post('course/open', { session_id: ID })).status, 200); assert.equal(mails.length, 1); done();
  for (const [bad, why] of [[{ payment_status: 'unpaid' }, 'waiting'], [{ metadata: { product: 'audiobook' } }, 'link'], [{ status: 'open', payment_status: 'unpaid' }, 'link']]) { box.answer = () => ({ ok: true, data: session(bad) }); r = await post('course/open', { session_id: ID }); assert.equal(r.status, 403); assert.equal((await r.json()).why, why); }
  assert.equal((await post('course/open', {})).status, 403); assert.equal((await post('course/open', { session_id: '../customers' })).status, 403);
  box.answer = () => ({ ok: false, status: 500 }); assert.equal((await post('course/open', { key: k })).status, 503);
});
test('a given place opens without Stripe, until it is switched off', async () => {
  const id = 'given_church_example9', k = course.makeKey(id); calls.length = 0; mails.length = 0; box.answer = () => { throw new Error('Stripe was asked'); }; clock(O - 1e6);
  let r = await post('course/open', { key: k }), d = await r.json(); assert.equal(r.status, 200); assert.equal(d.given, 'church'); assert.equal(d.key, k); assert.equal(d.lessons.length, 15); assert.ok(d.lessons.every((l) => l.state === 'soon' && !l.video)); assert.equal(calls.length + mails.length, 0);
  assert.equal((await post('course/open', { key: id + '.' + 'A'.repeat(43) })).status, 403); assert.equal((await post('course/open', { key: k.replace('example9', 'example8') })).status, 403); assert.equal((await post('course/open', { session_id: id })).status, 403);
  process.env.COURSE_GIVEN_OFF = 'given_church_other77, ' + id; r = await post('course/open', { key: k }); assert.equal(r.status, 403); assert.equal((await r.json()).why, 'closed'); assert.equal((await post('course/open', { key: course.makeKey('given_church_example8') })).status, 200); delete process.env.COURSE_GIVEN_OFF; done();
  assert.equal(course.givenFrom(ID), null); box.answer = () => ({ ok: true, data: session() }); assert.equal((await (await post('course/open', { key: course.makeKey(ID) })).json()).given, undefined);
});
test('lessons open by day, and a missing one says that it is late', async () => {
  const have = new Map(['00', '02'].map((n) => ['course/' + n + '.mp4', { pathname: 'course/' + n + '.mp4', url: 'https://a.private.blob.vercel-storage.com/' }])), signWith = async (p) => 'signed:' + p;
  const s = async (t) => (await course.lessons(t, { have, signWith })).map((l) => l.state);
  assert.deepEqual((await s(O - 1)).slice(0, 3), ['soon', 'soon', 'soon']); assert.deepEqual((await s(O)).slice(0, 4), ['open', 'late', 'soon', 'soon']); assert.deepEqual((await s(O + 7 * 86400e3)).slice(0, 5), ['open', 'late', 'open', 'late', 'soon']);
  assert.equal((await course.lessons(O, { have, signWith }))[0].video, 'signed:course/00.mp4');
  // The words beside a lesson come with an open lesson only, and a fault there never stops the lesson.
  have.set('course/words.json', { pathname: 'course/words.json', url: 'https://a.private.blob.vercel-storage.com/' });
  const asked = [], read = async (u) => { asked.push(u); return { 0: { verse: ['a', 'b'] }, 1: { verse: ['c', 'd'] }, 2: { verse: ['e', 'f'] } }; }, w = async (t, r = read) => (await course.lessons(t, { have, signWith, read: r })).slice(0, 4).map((l) => l.words?.verse[0] || null);
  assert.deepEqual(await w(O - 1), [null, null, null, null]); assert.equal(asked.length, 0); assert.deepEqual(await w(O), ['a', null, null, null]); assert.deepEqual(asked, ['signed:course/words.json']); assert.deepEqual(await w(O + 7 * 86400e3), ['a', null, 'e', null]);
  assert.deepEqual(await w(O, async () => { throw new Error('no'); }), [null, null, null, null]); assert.equal((await course.lessons(O, { have, signWith, read: async () => { throw new Error('no'); } }))[0].state, 'open');
  const last = course.LESSONS[14]; assert.equal(new Date(last.opens).toISOString(), '2027-02-19T08:00:00.000Z'); assert.ok(course.LESSONS.every((l) => new Date(l.opens).getUTCDay() === 5));
});
test('Stripe’s message sends the course email once, and leaves other sales alone', async () => {
  const send = (o, good = true) => { const raw = JSON.stringify(o), t = Math.floor(Date.now() / 1000); return post('audiobook/webhook', raw, { 'stripe-signature': `t=${t},v1=${good ? crypto.createHmac('sha256', 'pretend-hook').update(`${t}.${raw}`).digest('hex') : 'aa'}` }); };
  mails.length = 0; const e = (type, o) => ({ type, data: { object: session(o) } });
  assert.equal((await send(e('checkout.session.completed'))).status, 200); assert.equal(mails.length, 1); assert.match(mails[0].text, /\/course\/watch#cs_test_/); assert.equal(mails[0].idempotencyKey, 'course-link-' + ID);
  assert.match(mails[0].html, /href="https?:\/\/[^"]+\/pray\?utm_source=course-email#them"/); assert.match(mails[0].text, /\/course\?utm_source=friend/); assert.equal(mails[0].text.split('cs_test_').length, 2); // the buyer's own key stands in the button only
  assert.equal((await send(e('checkout.session.completed'), false)).status, 400); await send(e('checkout.session.completed', { payment_status: 'unpaid' })); assert.equal(mails.length, 1);
  assert.equal(await (await send(e('checkout.session.completed', { metadata: { product: 'audiobook' } }))).text(), 'audiobook step'); assert.equal(await (await send(e('checkout.session.completed', { metadata: { product: 'church-pack' } }), false)).text(), '{"ok":false}');
});
test('sending the link again says the same to everyone', async () => {
  mails.length = 0; box.answer = () => ({ ok: true, data: { data: [session()] } }); const a = await (await post('course/send-link', { email: 'buyer@example.com' })).text(); assert.equal(mails.length, 1);
  box.answer = () => ({ ok: true, data: { data: [session({ metadata: { product: 'audiobook' } })] } }); assert.equal(await (await post('course/send-link', { email: 'other@example.com' })).text(), a); assert.equal(mails.length, 1);
  assert.equal((await post('course/send-link', { email: 'no' })).status, 400);
});
test('the page of a lesson: two are free at once, the others come on their day and only from the private store', async () => {
  const blob = (p) => [p, { pathname: p, url: 'https://a.private.blob.vercel-storage.com/' }], signWith = async (p) => 'signed:' + p, asked = [];
  const have = new Map(['00.mp4', '02.mp4', ...['02', '03', '05'].flatMap((n) => ['.webp', '-a4.pdf', '-letter.pdf'].map((e) => 'page-' + n + e)), 'page-04.webp'].map((f) => blob('course/' + f)));
  const pages = async (t) => (await course.lessons(t, { have, signWith: async (p) => { asked.push(p); return signWith(p); } })).map((l) => l.page?.a4 || null);
  assert.deepEqual((await pages(O - 1)).slice(0, 6), ['/course/sheets/sheet-0-a4.pdf', '/course/sheets/sheet-1-a4.pdf', null, null, null, null]); assert.equal(asked.length, 0);
  assert.deepEqual((await pages(O + 7 * 86400e3)).slice(0, 6), ['/course/sheets/sheet-0-a4.pdf', '/course/sheets/sheet-1-a4.pdf', 'signed:course/page-02-a4.pdf', 'signed:course/page-03-a4.pdf', null, null]); // Lesson 3 is late, and its page is there; Lesson 5 waits for its day
  assert.equal((await pages(O + 14 * 86400e3))[4], null); // a page that is not whole is not shown
});
test('the letters: sixteen, on Fridays and Tuesdays, each once, only to those who paid and want them', async () => {
  const L = await import(at + 'lib/course-letters.js'), api = await import(at + 'api/course/letters.js'), D = 86400e3;
  assert.equal(L.LETTERS.length, 16); assert.deepEqual(L.LETTERS.map((l) => new Date(l.at).getUTCDay()), Array(8).fill([5, 2]).flat()); assert.equal(new Date(L.LETTERS[15].at).toISOString(), '2027-02-23T08:00:00.000Z');
  assert.equal(L.dueLetter(O - 1), null); assert.equal(L.dueLetter(O).id, 'fri-0'); assert.equal(L.dueLetter(O + 20 * 3600e3), null); assert.equal(L.dueLetter(O + 4 * D).id, 'tue-0');
  const get = (q, headers = { 'user-agent': 'vercel-cron/1.0' }, parts = {}) => api.GET(new Request('https://x.test/api/course/letters' + q, { headers }), { pause: 0, stopped: async () => new Set(), lessons: async () => course.LESSONS.map((l) => ({ ...l, state: 'open' })), ...parts });
  const a = (id, email, more = {}) => session({ id: 'cs_test_' + id, created: Math.floor(O / 1000) - 500, customer_details: { email }, ...more });
  const sold = [a('one1111111', 'one@example.com'), a('one2222222', 'One@example.com'), a('two1111111', 'two@example.com'), a('back111111', 'back@example.com', { payment_intent: { latest_charge: { refunded: true } } }), a('book111111', 'book@example.com', { metadata: { product: 'audiobook' } })];
  box.answer = ({ path }) => ({ ok: true, status: 200, data: { data: /sessions$/.test(path) ? sold : [], has_more: false } });
  clock(O + 12 * 60e3); mails.length = 0;
  assert.equal((await get('', {})).status, 401); assert.deepEqual(await (await get('?dry=1', {})).json(), { ok: true, dry: true, letter: 'fri-0', late: [] }); assert.equal(mails.length, 0);
  let r = await (await get('', undefined, { lessons: async () => course.LESSONS.map((l) => ({ ...l, state: l.n === 1 ? 'late' : 'open' })) })).json(); assert.deepEqual(r.late, [1]); assert.equal(mails.length, 0); // no letter says "open" about a lesson that is not there
  r = await (await get('')).json(); assert.equal(r.sent, 2); assert.equal(mails.length, 2); assert.match(mails[0].subject, /open/); assert.match(mails[0].idempotencyKey, /^course-letter-fri-0-cs_test_/); assert.match(mails[0].headers['List-Unsubscribe'], /letters\?stop=/);
  mails.length = 0; r = await (await get('', undefined, { stopped: async () => new Set([L.stopName('cs_test_two1111111')]) })).json(); assert.equal(r.sent, 1); assert.notEqual(mails[0].to, 'two@example.com');
  process.env.COURSE_LETTERS = 'off'; mails.length = 0; await get(''); assert.equal(mails.length, 0); delete process.env.COURSE_LETTERS; done();
  const code = L.stopCode(ID); assert.ok(L.readStop(code)); assert.equal(course.checkKey(code), null); assert.ok(!code.includes(ID)); for (const bad of ['', 'x', code + 'x', code.replace(/^./, (c) => c === 'A' ? 'B' : 'A')]) assert.equal(L.readStop(bad), null);
  assert.match(await (await get('?stop=' + code)).text(), /<form method="post">/); assert.equal((await get('?stop=wrong')).status, 400);
  for (const l of L.LETTERS) { const m = L.courseLetter(l, { link: 'https://x.test/course/watch#k', stop: 'https://x.test/s', site: 'https://x.test' }); assert.ok(m.subject && !/undefined|US\$|this week/.test(m.html + m.text), l.id); assert.equal(m.text.split('course/watch#k').length, 2); assert.match(m.text, /keep seeing your doctor/); assert.match(m.text, /Stop these letters: https/); }
});
