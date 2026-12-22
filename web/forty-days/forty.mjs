// 23 December 2026: 40 Days of Praying for the Sick, 10 February to 28 March 2027 (from the plan of 9 December 2026).
//   /40              the sign-up page, and the list of the forty days
//   /40/1 to /40/40  one page for each day, and /40/easter
//   /church, footers, home page strip, /privacy, sitemap.xml   the links and the line that says what is kept
//   api/sequence.js  the seven short emails rest while the morning emails run
//   api/prayed.js    counts the button on the day pages in its own place, "forty"
// The words are in lib/forty-days.js; the sign-up is api/forty.js; the morning emails are api/forty-send.js.
// Runs last, on the finished files. The build stops if a text to change is not found the expected number of times.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { DAYS, EASTER, SEND, START, END } from '../lib/forty-days.js';

const SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const NAME = '40 Days of Praying for the Sick';
const fail = (m) => { console.error('Forty: ' + m); process.exit(1); };
const read = (p) => readFileSync(p, 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const swap = (text, find, put, times, where) => {
  const n = text.split(find).length - 1;
  if (n !== times) fail(`expected ${times} of "${find.slice(0, 60)}" in ${where}, found ${n}`);
  return text.split(find).join(put);
};
if (DAYS.length !== 40 || DAYS.some((d, i) => d.n !== i + 1 || !d.verse || !d.teach || !d.prayer || !d.pray || !SEND[d.send])) fail('the forty days are not whole');

// ---- the link picture: from the live site if it is there, or else from the pictures repository ----
const PICTURE = ['forty-days.jpg', 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/432b05d5ea396c05729ab996c8f617e477642c5f/media/forty-days/forty-days-link-picture_1200x630.jpg', '92cb212cc2e24cc0e563804a4e2e1eeb3fd9e5e5'];
let picture = null;
for (const url of [`${SITE}/link/${PICTURE[0]}`, PICTURE[1]]) {
  try {
    const r = await fetch(url), b = r.ok ? Buffer.from(await r.arrayBuffer()) : null;
    if (b && createHash('sha1').update(b).digest('hex') === PICTURE[2]) { picture = b; break; }
  } catch {}
}
if (!picture) fail('the link picture could not be fetched');
mkdirSync('public/link', { recursive: true });
writeFileSync('public/link/' + PICTURE[0], picture);

// ---- the page around it: the header and the footer are the site's own ----
const shell = read('public/christmas.html');
const header = shell.match(/<a class="skip"[\s\S]*?<\/header>/)?.[0], footer = shell.match(/<footer>[\s\S]*?<\/footer>/)?.[0];
if (!header || !footer) fail('the header or the footer was not found in christmas.html');
const CSS = `
.acts { display: flex; flex-wrap: wrap; gap: 0.8rem; margin-top: 1.4rem; }
.pagehead .acts { justify-content: center; }
.wrap.narrow { max-width: calc(var(--measure) + 32px); }
.eyebrow { font-weight: 700; letter-spacing: 0.08em; color: var(--gold); margin-bottom: 0.7rem; }
[hidden] { display: none !important; }
.fold { border: 1.5px solid var(--rule); border-radius: 6px; background: var(--paper); }
.fold > summary { cursor: pointer; padding: 1rem 1.1rem; font-family: var(--serif); font-weight: 700; font-size: 1.15rem; color: var(--ink); }
.fold > summary small { display: block; font-family: var(--sans); font-weight: 400; font-size: 1rem; color: var(--muted); }
.daylist { list-style: none; padding: 0 1.1rem 0.8rem; }
.daylist li { border-top: 1px solid var(--rule); }
.daylist a { display: flex; gap: 0.9rem; align-items: center; padding: 0.7rem 0; text-decoration: none; color: var(--ink); }
.daylist a:hover b { text-decoration: underline; }
.daylist i { flex: none; width: 2.5rem; height: 2.5rem; border: 1.5px solid var(--gold); border-radius: 50%; display: grid; place-items: center; font: 700 1.05rem var(--serif); color: var(--gold); }
.daylist b { display: block; font-family: var(--serif); font-size: 1.1rem; }
.daylist small { font-size: 1rem; color: var(--muted); }
.lead { display: flex; gap: 0.7rem; align-items: center; grid-column: 1 / -1; min-height: 2.75rem; }
.signup .lead input { width: 1.4rem; height: 1.4rem; flex: none; margin: 0; }
.signup .lead label { margin: 0; font-size: 1.05rem; }
.joined { border-left: 3px solid var(--gold); padding: 0.2rem 0 0.2rem 1rem; } .joined:focus { outline: none; } .joined > * + * { margin-top: 0.8rem; }
.bigverse { font-family: var(--serif); font-style: italic; font-size: clamp(1.35rem, 4.6vw, 1.7rem); line-height: 1.45; color: var(--ink); text-wrap: pretty; }
.bigverse cite { display: block; font-style: normal; font-size: 1.1rem; margin-top: 0.7rem; color: var(--gold); }
.say { font-family: var(--serif); font-size: 1.25rem; line-height: 1.55; color: var(--ink); }
.turn { display: flex; justify-content: space-between; gap: 1rem; border-top: 1px solid var(--rule); padding-top: 1rem; }
.turn a { padding: 0.6rem 0; } .turn a:last-child { text-align: right; margin-left: auto; }
.prayed-t { border-left: 3px solid var(--gold); padding: 0.2rem 0 0.2rem 1rem; margin-top: 0.9rem; } .prayed-t p + p { margin-top: 0.4rem; } .prayed-t:focus { outline: none; }
`;
function page(path, title, description, main) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/link/${PICTURE[0]}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Forty gold stones on a path towards a sunrise with a small cross.">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#13233f">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gelasio:ital,wght@0,400;0,700;1,400;1,700&family=Carlito:ital,wght@0,400;0,700;1,400&display=swap">
<link rel="stylesheet" href="/site.css">
<style>${CSS}</style>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
${header}
<main id="main">
${main}
</main>
${footer}
<script src="/site.js" defer></script>
<script src="/forty.js" defer></script>
<script src="/prayed.js" defer></script>
</body>
</html>
`;
}
const MADE = '<p class="small muted">Drafted with the help of artificial intelligence, on the pattern of the book. Every verse is from the Berean Standard Bible.</p>';
const form = (button) => `<div class="joinbox"><form class="signup light" data-forty action="/api/forty" method="post" novalidate>
    <div class="fields">
      <div><label for="fn">First name</label><input id="fn" name="firstName" autocomplete="given-name" required maxlength="60"></div>
      <div><label for="em">Email</label><input id="em" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="254"></div>
      <div class="hp" aria-hidden="true"><label for="co">Company</label><input id="co" name="company" tabindex="-1" autocomplete="off"></div>
      <div class="lead"><input id="ld" name="leader" type="checkbox" value="yes"><label for="ld">I lead a church or a group</label></div>
      <button class="btn go" type="submit">${button}</button>
    </div>
    <p class="note muted">Free. You get the whole audiobook now. If you are new here, seven short emails come next, one a day, and one more a week later. From 10 February, one email each morning until Easter. Unsubscribe with one click.</p>
    <p class="msg" role="status" aria-live="polite"></p>
  </form>
  <div class="joined" tabindex="-1" hidden>
    <h3>Thank you<span data-name></span>. You have joined.</h3>
    <p data-mail>An email is on its way to you now.</p>
    <p data-listen hidden><a class="btn" href="/audiobook">Listen to the book now</a></p>
    <p data-kit hidden><a class="btn line" href="/church/kit?utm_source=forty">Open the free kit for leaders</a></p>
    <p>Would you ask one friend to do this with you?</p>
    <div><button type="button" class="btn line" data-invite>Send this to a friend</button><p class="invited small muted" role="status" aria-live="polite"></p></div>
  </div></div>`;

// ---- /40 ----
const item = (d) => `<li><a href="/40/${d.n}"><i>${d.n === 'easter' ? '✝' : d.n}</i><span><b>${esc(d.title)}</b><small>${d.day}${d.note ? '. ' + d.note : ''}</small></span></a></li>`;
const weeks = [['Opening days: Jesus is the healer', 0, 4], ['He sees, and He is moved', 4, 10], ['Find what God has said', 10, 16], ['Ask Him to do it', 16, 22], ['Expect Him to', 22, 28], ['Love that keeps going', 28, 34], ['Holy Week: By His stripes', 34, 40]];
const list = weeks.map(([name, a, b], i) => `<details class="fold"${i ? '' : ' open'}><summary>${name}<small>Days ${a + 1} to ${b}, from ${DAYS[a].day}</small></summary><ol class="daylist">${DAYS.slice(a, b).map(item).join('')}${b === 40 ? item(EASTER) : ''}</ol></details>`).join('\n  ');
const mainPage = `<section class="pagehead"><div class="wrap narrow">
  <p class="eyebrow">10 February to Easter, 28 March 2027</p>
  <h1>${NAME}</h1>
  <p class="lede">One verse, one prayer and one person each morning. It takes about ten minutes, and it is free.</p>
  <p class="acts"><a class="btn" href="#join" data-before>Join the forty days</a><a class="btn" href="/40/1" data-today hidden>Open today’s page</a> <a class="btn line" href="/40/1" data-first>Read Day 1</a></p>
</div></section>
<section class="band"><div class="wrap narrow stack">
  <h2>Is someone you love sick?</h2>
  <p>You may not know what to say to God, or to them. For forty days you will not have to work it out alone. Each morning there is something God has said, a short prayer to pray aloud, and one kind of person to pray for.</p>
  <p>Then you send one prayer to someone who is sick. The words are ready for you.</p>
  <blockquote class="verse">“Jesus Christ is the same yesterday and today and forever.”<cite class="ref">Hebrews 13:8</cite></blockquote>
  <p>There are no scores, and nobody is counted. If you miss a day, start with today.</p>
  <p class="keep">We do not promise a healing, and a person who is still sick is not to blame. We ask Jesus, and we expect Him to do what He said. Keep seeing your doctor: we pray alongside medical care, never instead of it.</p>
</div></section>
<section class="band mist" id="join"><div class="wrap narrow stack">
  <h2 data-joinhead>Join the forty days</h2>
  ${form('Join the 40 days')}
</div></section>
<section class="band"><div class="wrap narrow stack">
  <h2>The forty days</h2>
  <p>From Monday to Saturday, as Lent has always been counted. Every page is open now, so you can read ahead, or begin on any day that suits you.</p>
  ${list}
  <p>On Sundays, meet with a friend, a small group or your church. <a href="/church/kit?utm_source=forty">The six Sunday guides are here, free</a>.</p>
  ${MADE}
</div></section>
<section class="band mist"><div class="wrap narrow stack">
  <h2>For your church</h2>
  <p>There is a free kit for leaders: a sermon outline, slides, six Sunday guides, and a message for each day to copy into your group’s chat.</p>
  <p class="acts"><a class="btn line" href="/church/kit?utm_source=forty">Open the free kit</a></p>
</div></section>
<section class="band"><div class="wrap narrow stack">
  <h2>The book behind the forty days</h2>
  <p>The days follow How to Pray for the Sick and Expect a Miracle, by Graham Marsland: find what God has said, ask Him to do it, and expect Him to. When you join, you get the whole audiobook, free. If you like to read with a pen in your hand, there is the paperback.</p>
  <p class="acts"><a class="btn line" href="/buy/paperback?utm_source=forty">Get the paperback</a></p>
</div></section>`;
mkdirSync('public/40', { recursive: true });
const out = { 'public/40.html': page('/40', `${NAME} · 10 February to Easter 2027`, 'A free Lent prayer guide: one Bible verse, one short prayer and one person to pray for each morning, from Ash Wednesday 10 February to Easter Sunday 28 March 2027.', mainPage) };

// ---- the day pages ----
const all = [...DAYS, EASTER];
const paperbackOff = [22, 32, 39]; // the day about giving freely, the day about grief, and Good Friday
all.forEach((d, i) => {
  const easter = d === EASTER, name = easter ? 'Easter Sunday' : `Day ${d.n}`, before = all[i - 1], next = all[i + 1];
  const words = (x) => (x === EASTER ? 'Easter Sunday' : 'Day ' + x.n);
  const saturday = d.day.startsWith('Saturday') && !easter;
  const main = `<section class="pagehead"><div class="wrap narrow">
  <p class="eyebrow">${easter ? 'Easter Sunday, 28 March' : `Day ${d.n} of 40. ${d.day}${d.note ? '. ' + d.note : ''}`}</p>
  <h1>${esc(d.title)}</h1>
</div></section>
<section class="band"><div class="wrap narrow stack-lg">
  <blockquote class="bigverse">${esc(d.verse)}<cite>${esc(d.ref)}</cite></blockquote>
  <p>${esc(d.teach)}</p>
</div></section>
<section class="band mist"><div class="wrap narrow stack">
  <h2>Pray this aloud</h2>
  <p class="say">${esc(d.prayer)}</p>
</div></section>
<section class="band"><div class="wrap narrow stack">
  <h2>${easter ? 'Today' : 'One person today'}</h2>
  <p><strong>Pray for</strong> ${esc(d.pray)}</p>
  <p><button type="button" class="btn navy" data-prayed="forty">I prayed for someone today</button></p>
  <p><strong>Then send a prayer.</strong> The words are ready: <a href="/send?utm_source=forty&amp;utm_content=day-${d.n}#${d.send}">${esc(SEND[d.send])}</a>${esc(d.sendMore || '')}.</p>
  ${saturday ? '<p><strong>Tomorrow is Sunday.</strong> Pray with a friend, or a small group. <a href="/church/kit?utm_source=forty">The free guide is one page</a>.</p>' : ''}
  <p class="keep">Keep seeing your doctor. We pray alongside medical care, never instead of it.</p>
  <nav class="turn" aria-label="Other days">${before ? `<a href="/40/${before.n}">${words(before)}</a>` : '<a href="/40">All the days</a>'}${next ? `<a href="/40/${next.n}">${words(next)}: ${esc(next.title)}</a>` : '<a href="/40">All the days</a>'}</nav>
</div></section>
<section class="band mist" id="join"><div class="wrap narrow stack">
  <h2 data-joinhead>Would you like this each morning?</h2>
  <p>These are the <a href="/40">${NAME}</a>, from Wednesday 10 February to Easter Sunday, 28 March 2027. Join, and each day comes to you by email.</p>
  ${form('Join the 40 days')}
</div></section>
<section class="band"><div class="wrap narrow stack">
  <h2>Pass it on</h2>
  <p>Who else is praying for someone sick?</p>
  <div><button type="button" class="btn line" data-send-page>Send this page</button><p class="sendmsg small muted" role="status" aria-live="polite"></p></div>
  ${paperbackOff.includes(d.n) ? '' : `<p>These days follow the book, How to Pray for the Sick and Expect a Miracle. <a href="/buy/paperback?utm_source=forty&amp;utm_content=day-${d.n}">The paperback is here</a>.</p>`}
  ${MADE}
</div></section>`;
  out[`public/40/${d.n}.html`] = page('/40/' + d.n, `${name}: ${d.title} · ${NAME}`, `${d.verse} ${d.ref}. A short prayer, and one person to pray for today.`, main);
});
for (const [p, html] of Object.entries(out)) {
  if (/undefined|%%|\bnull\b/.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) fail(p + ' has a gap in it');
  writeFileSync(p, html);
}

// ---- the small script for the pages: today's page, and joining without leaving it ----
writeFileSync('public/forty.js', `// 40 Days of Praying for the Sick: today's page, and the sign-up. A person's own clock is used only to choose which page to offer.
(function () {
  'use strict';
  var DAYS = ${JSON.stringify(Object.fromEntries(all.map((d) => [d.iso, d.n])))}, START = '${START}', END = '${END}';
  var now = new Date(), iso = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
  function each(q, f) { Array.prototype.forEach.call(document.querySelectorAll(q), f); }
  if (iso >= START && iso <= END) each('[data-today]', function (a) {
    a.href = DAYS[iso] ? '/40/' + DAYS[iso] : '/church/kit'; if (!DAYS[iso]) a.textContent = 'Open the Sunday guides';
    a.hidden = false; each('[data-before]', function (b) { b.className = 'btn line'; }); each('[data-first]', function (b) { b.hidden = true; });
  });
  if (iso > END) {
    each('[data-before]', function (b) { b.hidden = true; });
    each('[data-joinhead]', function (h) { h.textContent = 'The forty days have finished for this year'; });
    each('.joinbox', function (x) { x.innerHTML = '<p>Every day is still here to read, in your own time. <a href="/free-copy">The whole audiobook is here, free</a>.</p>'; });
  }
  function thank(box, first, r) {
    box.querySelector('form').hidden = true; var t = box.querySelector('.joined');
    t.querySelector('[data-name]').textContent = first ? ', ' + first : '';
    if (!r.emailed) t.querySelector('[data-mail]').textContent = 'The first email could not be sent just now. The morning emails will still come.';
    if (r.listen) { var l = t.querySelector('[data-listen]'); l.hidden = false; l.querySelector('a').href = r.listen; }
    if (r.leader) t.querySelector('[data-kit]').hidden = false;
    t.hidden = false; t.focus();
  }
  if (/[?&]joined=1/.test(location.search)) each('.joinbox', function (b) { thank(b, '', { emailed: true }); });
  each('form[data-forty]', function (form) {
    var msg = form.querySelector('.msg'), btn = form.querySelector('button'), label = btn.textContent;
    function say(t, err) { msg.textContent = t; msg.classList.toggle('err', !!err); }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var fn = form.firstName, em = form.email, first = fn.value.trim(), email = em.value.trim(), leader = form.leader.checked, zone = '', q = new URLSearchParams(location.search);
      fn.removeAttribute('aria-invalid'); em.removeAttribute('aria-invalid');
      if (!first) { fn.setAttribute('aria-invalid', 'true'); say('Please enter your first name.', true); fn.focus(); return; }
      if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(email)) { em.setAttribute('aria-invalid', 'true'); say('Please enter a full email address, like name@example.com.', true); em.focus(); return; }
      try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
      btn.disabled = true; btn.textContent = 'Joining…'; say('');
      fetch('/api/forty', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ firstName: first, email: email, company: form.company.value, leader: leader ? 'yes' : 'no', zone: zone, source: [q.get('utm_source'), q.get('utm_content')].filter(Boolean).join(' ') }) })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          btn.disabled = false; btn.textContent = label;
          if (!r.ok) { say(r.message || 'That did not go through. Please try again.', true); return; }
          r.leader = leader; thank(form.closest('.joinbox'), first, r);
        }).catch(function () { btn.disabled = false; btn.textContent = label; say('That did not go through because the connection dropped. Please try again.', true); });
    });
  });
  each('[data-invite]', function (b) {
    b.addEventListener('click', function () {
      var url = '${SITE}/40?utm_source=friend', words = 'I am praying for the sick every day until Easter. Would you do it with me?', m = b.parentNode.querySelector('.invited');
      function copy() {
        function by() { m.textContent = 'Copy this link: ' + url; }
        if (!navigator.clipboard) return by();
        navigator.clipboard.writeText(words + ' ' + url).then(function () { m.textContent = 'Copied. Paste it into a message.'; }, by);
      }
      if (navigator.share) navigator.share({ title: '${NAME}', text: words, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); }); else copy();
    });
  });
})();
`);

// ---- /church, the footers, and the home page strip in the three weeks before and through Lent ----
let church = read('public/church.html');
church = swap(church, 'You can also begin on any day that suits your church.</p>', 'You can also begin on any day that suits your church. <a href="/40?utm_source=church">Join, and see every day</a>.</p>', 1, 'church.html');
writeFileSync('public/church.html', church);
let linked = 0;
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!name.endsWith('.html')) continue;
    const html = read(p), at = html.lastIndexOf('<footer');
    if (at < 0 || !html.includes('<html lang="en"') || html.slice(at).includes('href="/40"') || !html.slice(at).includes('<a href="/church">')) continue;
    writeFileSync(p, html.slice(0, at) + html.slice(at).replace('<a href="/church">', '<a href="/40">Forty days of prayer</a><a href="/church">'));
    linked++;
  }
})('public');
if (linked < 55) fail('only ' + linked + ' footers took the link');
let home = read('public/index.html');
if ((home.match(/<div class="strip">/g) || []).length !== 1) fail('the strip was not found once on the home page');
home = swap(home, '</body>', `<script>(function () { var s = document.querySelector('.strip .wrap'), t = Date.now(); if (s && t > Date.parse('2027-01-20T00:00:00Z') && t < Date.parse('2027-03-28T12:00:00Z')) s.innerHTML = '<span>Forty days of praying for the sick, until Easter</span><a href="/40">Join us, free</a>'; })();</script>\n</body>`, 1, 'index.html');
writeFileSync('public/index.html', home);

// ---- /privacy ----
let priv = read('public/privacy.html');
priv = swap(priv, 'We do not keep your name, or who you prayed for.</li>', 'We do not keep your name, or who you prayed for.</li>\n    <li>If you join the forty days of prayer: your first name and email address, as above, whether you lead a church or a group, and your time zone, so that the emails arrive in your morning.</li>', 1, 'privacy.html');
writeFileSync('public/privacy.html', priv);

// ---- the sitemap ----
writeFileSync('public/sitemap.xml', swap(read('public/sitemap.xml'), '</urlset>', ['/40', ...all.map((d) => '/40/' + d.n)].map((u) => `  <url><loc>${SITE}${u}</loc></url>\n`).join('') + '</urlset>', 1, 'sitemap.xml'));

// ---- the count of prayers, and the seven short emails ----
writeFileSync('api/prayed.js', swap(read('api/prayed.js'), "const PLACES = [", "const PLACES = ['forty', ", 1, 'api/prayed.js'));
let seq = read('api/sequence.js');
seq = swap(seq, "from '../lib/gift.js';\n", "from '../lib/gift.js';\nimport { members, codeFor, localTime, running } from '../lib/forty.js';\n", 1, 'api/sequence.js');
seq = swap(seq, '  const due = [];\n', `  const due = [];
  // while the forty days run, those who joined get the morning email instead (scripts/forty.mjs)
  let forty = new Map();
  if (now > Date.parse('2027-02-09T10:00:00Z') && now < Date.parse('2027-03-29T12:00:00Z')) {
    try { forty = await members(); } catch (e) { console.error('sequence: the forty days list was not read', e.message); }
  }
`, 1, 'api/sequence.js');
seq = swap(seq, '      if (!c || c.unsubscribed || !c.email) continue;\n', `      if (!c || c.unsubscribed || !c.email) continue;
      const m = forty.size && forty.get(codeFor(c.email));
      if (m && running(localTime(m.zone, now)[0])) continue;
`, 1, 'api/sequence.js');
writeFileSync('api/sequence.js', seq);
console.log(`Forty: /40, forty day pages and Easter are written, and linked from ${linked} footers.`);
