// 23 December 2026: pages for the people who are praying for someone sick, or who are sick themselves.
//   /es  /pt                        a free prayer in Spanish and in Portuguese, made to be passed on by WhatsApp
//   /someone-i-love-is-sick         the day a person hears the news
//   /prayer-for-my-sick-child       for a mother or a father
//   /is-it-gods-will-to-heal-me     for the person who is sick
//   every footer                    "Pray in: Español, Português"
// Runs last, on the finished files. The build stops if a text to change is not found.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';

const SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const KEY = 'c1a7e0d94b6f4f0e9a3d5b82f6c41e77'; // the public name of the file that tells search engines this site is ours (IndexNow)
const fail = (m) => { console.error('Everywhere: ' + m); process.exit(1); };
const read = (p) => readFileSync(p, 'utf8');
const swap = (text, find, put, times, where) => {
  const n = text.split(find).length - 1;
  if (n !== times) fail(`expected ${times} of "${find.slice(0, 60)}" in ${where}, found ${n}`);
  return text.split(find).join(put);
};

export async function build({ es, pt, english, pictures, base }) {
  // ---- link pictures ----
  mkdirSync('public/link', { recursive: true });
  for (const [name, sha] of Object.entries(pictures)) {
    const r = await fetch(base + 'link/' + name);
    const b = r.ok ? Buffer.from(await r.arrayBuffer()) : null;
    if (!b || createHash('sha1').update(b).digest('hex') !== sha) fail('the picture ' + name + ' could not be fetched');
    writeFileSync('public/link/' + name, b);
  }

  // ---- the count of people who prayed: kept by api/prayed.js, if it is on the site ----
  const counts = existsSync('api/prayed.js');
  if (counts) {
    const api = read('api/prayed.js');
    writeFileSync('api/prayed.js', swap(api, "'email', 'page'];", "'email', 'page', 'es', 'pt', 'news', 'child', 'me'];", 1, 'api/prayed.js'));
  }
  const prayed = (from, label) => (counts ? ` <button type="button" class="btn line pd" data-from="${from}">${label}</button>` : '');

  const shell = read('public/christmas.html');
  const header = shell.match(/<a class="skip"[\s\S]*?<\/header>/)?.[0], footer = shell.match(/<footer>[\s\S]*?<\/footer>/)?.[0];
  const offer = read('public/prayer-for-healing.html').match(/<section class="band offer"[\s\S]*?<\/section>/)?.[0];
  if (!header || !footer || !offer) fail('the header, the footer or the book offer was not found');
  const emblem = header.match(/<svg[\s\S]*?<\/svg>/)[0];

  const script = (w) => `<script>
(function () {
  var W = ${JSON.stringify(w)};
  var i = document.getElementById('nm');
  if (i) i.addEventListener('input', function () {
    var n = i.value.trim();
    document.querySelectorAll('.nm').forEach(function (s) { s.textContent = n || W.blank; s.classList.toggle('say', !n); });
  });
  document.querySelectorAll('.cp').forEach(function (b) {
    b.addEventListener('click', function () {
      var from = document.getElementById(b.getAttribute('data-from')), was = b.textContent;
      function pick() { var r = document.createRange(); r.selectNodeContents(from); var s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = W.pick; }
      if (!navigator.clipboard) { pick(); return; }
      navigator.clipboard.writeText(from.innerText.trim()).then(function () { b.textContent = W.copied; setTimeout(function () { b.textContent = was; }, 2500); }, pick);
    });
  });
  document.querySelectorAll('.pd').forEach(function (b) {
    b.addEventListener('click', function () {
      var today = new Date().toISOString().slice(0, 10), id = '', last = '';
      try { id = localStorage.getItem('prayedId') || ''; last = localStorage.getItem('prayedDay') || ''; } catch (x) {}
      if (!/^[a-z0-9]{16,40}$/.test(id)) {
        id = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(12)), function (n) { return ('0' + n.toString(16)).slice(-2); }).join('');
        try { localStorage.setItem('prayedId', id); } catch (x) {}
      }
      if (last !== today) fetch('/api/prayed', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: id, from: b.getAttribute('data-from') }), keepalive: true })
        .then(function (r) { if (r.ok) try { localStorage.setItem('prayedDay', today); } catch (x) {} }, function () {});
      var t = document.createElement('p'); t.className = 'keep'; t.setAttribute('role', 'status'); t.textContent = W.thanks;
      b.closest('.acts').after(t); b.remove();
    });
  });
})();
</script>`;

  const STYLE = `<style>
.ev { background: radial-gradient(120% 80% at 50% 0%, #2a4a72 0%, #1b3256 40%, #13233f 75%); color: #f5f0e4; text-align: center; }
.ev .wrap { padding-block: 2.6rem 2.9rem; }
.ev .kicker { color: #d6b668; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; font-size: 0.9rem; }
.ev h1 { font-family: var(--serif); font-weight: 700; font-size: clamp(2.2rem, 8.5vw, 3.5rem); line-height: 1.1; color: #f5f0e4; margin-top: 0.5rem; text-wrap: balance; }
.ev .lede { margin: 1rem auto 0; font-size: 1.2rem; color: #dfe3ea; max-width: 32rem; text-wrap: pretty; }
.ev .btn { background: #d6b668; color: #13233f; }
.ev .btn.line { background: transparent; color: #f5f0e4; border-color: #d6b668; }
.ev .acts { justify-content: center; }
.acts { display: flex; flex-wrap: wrap; gap: 0.7rem; margin-top: 1.3rem; }
.wrap.narrow { max-width: calc(var(--measure) + 32px); }
.nm-label { display: block; font-weight: 700; color: var(--ink); }
.stack > .nm-in { margin-top: 0.4rem; }
.nm-in { width: 100%; font: inherit; font-size: 1.15rem; min-height: 3.2rem; padding: 0.7rem 0.9rem; border-radius: 6px; border: 1.5px solid var(--gold); background: var(--paper); color: var(--text); }
.stack > .nm-in + p { margin-top: 0.4rem; }
.nm { font-style: normal; font-weight: 700; overflow-wrap: anywhere; }
.say { border-bottom: 1.5px dotted var(--gold); padding-inline: 0.1em; }
.prayer p + p { margin-top: 0.7rem; }
.msg { border: 1.5px dashed var(--gold); border-radius: 4px; padding: 1rem 1.1rem; background: var(--paper); overflow-wrap: anywhere; }
.verse cite { font-size: 0.95rem; }
.week { list-style: none; margin: 0; padding: 0; }
.week li { padding-block: 1.5rem; border-top: 1px solid var(--rule); }
.week .stack > * + * { margin-top: 0.7rem; }
.pray-it { font-family: var(--serif); font-size: 1.15rem; }
.more { list-style: none; margin: 0; padding: 0; }
.more a { display: inline-block; padding-block: 0.6rem; }
.stand p + p { margin-top: 0.5rem; }
footer .langs a, .langs a { display: inline-flex; align-items: center; min-height: 44px; padding-inline: 0.4rem; }
</style>`;

  const head = (p) => `<!doctype html>
<html lang="${p.lang || 'en'}">
<head>
<meta charset="utf-8">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${p.description}">
<link rel="canonical" href="${SITE}/${p.path}">
${p.lang ? ALT : ''}<meta property="og:type" content="article">
<meta property="og:locale" content="${p.locale || 'en_US'}">
<meta property="og:url" content="${SITE}/${p.path}">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${p.description}">
<meta property="og:image" content="${SITE}/link/${p.picture}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${p.h1}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#13233f">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gelasio:ital,wght@0,400;0,700;1,400;1,700&family=Carlito:ital,wght@0,400;0,700;1,400&display=swap">
<link rel="stylesheet" href="/site.css">
${STYLE}
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
`;
  const ALT = [['en', 'pray'], ['es', 'es'], ['pt', 'pt'], ['x-default', 'pray']].map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${SITE}/${p}">\n`).join('');
  const save = (path, html) => {
    if (/undefined|PRAYED|\[object/.test(html)) fail('the page ' + path + ' has a gap in it');
    mkdirSync(dirname('public/' + path), { recursive: true });
    writeFileSync(`public/${path}.html`, html);
  };

  // ---- Spanish and Portuguese ----
  const FOLLOW = [...footer.matchAll(/<a href="(https:\/\/www\.(?:instagram|youtube)[^"]+)"[^>]*>([^<]+)<\/a>/g)].slice(0, 2);
  if (FOLLOW.length !== 2) fail('the Instagram and YouTube links were not found in the footer');
  for (const p of [es, pt]) {
    const link = (kind, id) => `${SITE}/${p.path}?utm_source=whatsapp&utm_content=${kind}#${id}`;
    const group = p.sendMsg + link('group', p.themId), sick = p.sickMsg + link('sick', p.meId);
    const wa = (t) => 'https://wa.me/?text=' + encodeURIComponent(t);
    const show = (t) => t.replace(/&/g, '&amp;');
    const verse = ([t, r]) => `<blockquote class="verse"><p>${t}</p><cite class="ref">${r}</cite></blockquote>`;
    const band = (id, mist, inner) => `<section class="band${mist ? ' mist' : ''}"${id ? ` id="${id}"` : ''}><div class="wrap narrow stack">\n${inner}\n</div></section>\n`;
    save(p.path, head(p) + `<a class="skip" href="#main">${p.skip}</a>
<header class="top"><div class="wrap">
  <a class="brand" href="/${p.path}">${emblem}<span>${p.home}</span></a>
  <nav aria-label="${p.lang === 'es' ? 'Secciones' : 'Seções'}">${p.nav.map(([h, t]) => `<a href="${h}"${h === '/pray' ? ' lang="en" hreflang="en"' : ''}>${t}</a>`).join('')}</nav>
</div></header>
<main id="main">
<section class="ev"><div class="wrap">
  <p class="kicker">${p.kicker}</p>
  <h1>${p.h1}</h1>
  <p class="lede">${p.lede}</p>
  <p class="acts"><a class="btn" href="#${p.themId}">${p.toThem}</a> <a class="btn line" href="#${p.meId}">${p.toMe}</a></p>
</div></section>
` + band(p.themId, false, `<h2>${p.themH}</h2>
<label class="nm-label" for="nm">${p.nameLabel}</label>
<input id="nm" class="nm-in" type="text" autocomplete="off" autocapitalize="words" placeholder="${p.namePlace}">
<p class="small muted">${p.nameNote}</p>
<div class="prayer" id="p-them">${p.them.map((t) => `<p>${t}</p>`).join('')}</div>
<p class="acts"><button type="button" class="btn cp" data-from="p-them">${p.copy}</button>${prayed(p.path, p.prayed)}</p>${counts ? `\n<p class="small muted">${p.counted}</p>` : ''}`)
      + band(p.sendId, true, `<h2>${p.sendH}</h2>
<p>${p.sendP}</p>
<p class="msg" id="m-group">${show(group)}</p>
<p class="acts"><a class="btn" href="${wa(group)}">${p.wa}</a> <button type="button" class="btn line cp" data-from="m-group">${p.copyWords}</button></p>
<h3>${p.sickH}</h3>
<p class="msg" id="m-sick">${show(sick)}</p>
<p class="acts"><a class="btn" href="${wa(sick)}">${p.wa}</a> <button type="button" class="btn line cp" data-from="m-sick">${p.copyWords}</button></p>`)
      + band(p.meId, false, `<h2>${p.meH}</h2>
<p>${p.meP}</p>
<div class="prayer" id="p-me">${p.me.map((t) => `<p>${t}</p>`).join('')}</div>
<p class="acts"><button type="button" class="btn cp" data-from="p-me">${p.copy}</button></p>
<p class="keep">${p.care}</p>`)
      + band(p.howId, true, `<h2>${p.howH}</h2>
<p>${p.howP}</p>
<div class="stand"><p>${p.key}</p></div>
<ol class="road one">${p.steps.map(([b, t]) => `<li><div><b>${b}</b> <span>${t}</span></div></li>`).join('')}</ol>`)
      + band(p.bibleId, false, `<h2>${p.bibleH}</h2>
<p>${p.bibleP}</p>
${p.verses.map(verse).join('\n')}`)
      + band('', true, `<h2>${p.waitH}</h2>
${p.wait.map((t) => `<p>${t}</p>`).join('\n')}
${verse(p.waitVerse)}
<p class="keep">${p.care}</p>`)
      + `<section class="closing band"><div class="wrap narrow">
<h2>${p.bookH}</h2>
<p style="margin-top:0.8rem">${p.bookP}</p>
<p class="acts" style="justify-content:center"><a class="btn" href="/free-copy?utm_source=${p.path}">${p.bookA}</a> <a class="btn line" href="/buy/paperback" rel="noopener">${p.bookB}</a></p>
</div></section>
</main>
<footer><div class="wrap">
  <p class="glory">${p.glory}</p>
  <p class="care">${p.care}</p>
  <p class="follow">${p.follow} ${FOLLOW.map((m) => `<a href="${m[1]}" rel="noopener">${m[2]}</a>`).join(' ')}</p>
  <p class="follow langs"><a href="/pray" lang="en" hreflang="en">English</a> <a href="${p.other[0]}" lang="${p.other[1]}" hreflang="${p.other[1]}">${p.other[2]}</a> <a href="/privacy">${p.privacy}</a></p>
  <p class="fine">${p.made}</p>
  <p class="fine">© 2026 Graham Marsland. Infinite Intelligence Pty Ltd, Australia.</p>
</div></footer>
${script({ blank: p.blank, copied: p.copied, pick: p.pick, thanks: p.thanks })}
</body>
</html>
`);
  }

  // ---- the English pages ----
  const EN = script({ blank: 'their name', copied: 'Copied', pick: 'Now press copy', thanks: 'Thank you for praying. Jesus is the healer. Keep asking, and expect Him to do what He said. Keep seeing your doctor.' });
  const FROM = { 'someone-i-love-is-sick': 'news', 'prayer-for-my-sick-child': 'child', 'is-it-gods-will-to-heal-me': 'me' };
  for (const p of english) {
    const main = p.body.join('\n').replace(/PRAYED/g, FROM[p.path] === 'me' ? '' : prayed(FROM[p.path], 'I prayed this today'));
    save(p.path, head(p) + header + `
<main id="main">
<section class="ev"><div class="wrap">
  <p class="kicker">${p.kicker}</p>
  <h1>${p.h1}</h1>
  <p class="lede">${p.lede}</p>
  <p class="acts">${p.acts.map(([h, t], i) => `<a class="btn${i ? ' line' : ''}" href="${h}">${t}</a>`).join(' ')}</p>
</div></section>
${main}
<section class="closing band"><div class="wrap narrow">
<h2>Learn to pray for the people you love</h2>
<p style="margin-top:0.8rem">The whole audiobook, read by me, is free for your first name and email address. It starts playing straight away.</p>
<p class="acts" style="justify-content:center"><a class="btn" href="/free-copy?utm_source=${p.path}">Listen to the whole book free</a></p>
</div></section>
${offer}
</main>
${footer}
<script src="/site.js" defer></script>
${EN}
</body>
</html>
`);
  }

  // ---- links to the new pages ----
  let pray = read('public/pray.html');
  pray = swap(pray, '</head>', ALT + '</head>', 1, 'pray.html');
  pray = swap(pray, '<h2 class=\'pn-q\' id=\'who-q\'>', '<p class=\'care\'>Pray in <a href=\'/es\' lang=\'es\' hreflang=\'es\'>Español</a> or <a href=\'/pt\' lang=\'pt\' hreflang=\'pt\'>Português</a></p><h2 class=\'pn-q\' id=\'who-q\'>', 1, 'pray.html');
  pray = swap(pray, "<li><a href='/how-to-pray-for-a-sick-friend'>How to pray for a sick friend</a></li>", "<li><a href='/how-to-pray-for-a-sick-friend'>How to pray for a sick friend</a></li><li><a href='/someone-i-love-is-sick'>Someone you love is sick: what to do today</a></li><li><a href='/prayer-for-my-sick-child'>A prayer for my sick child</a></li><li><a href='/is-it-gods-will-to-heal-me'>Is it God’s will to heal me?</a></li>", 1, 'pray.html');
  writeFileSync('public/pray.html', pray);
  for (const [file, find] of [['prayer-for-healing', '<li><a href="/healing-scriptures">'], ['how-to-pray-for-a-sick-friend', '<li><a href="/prayer-for-healing">'], ['healing-scriptures', '<li><a href="/prayer-for-healing">']]) {
    const add = '<li><a href="/someone-i-love-is-sick">Someone you love is sick: what to do today</a></li>\n    <li><a href="/prayer-for-my-sick-child">A prayer for my sick child</a></li>\n    <li><a href="/is-it-gods-will-to-heal-me">Is it God’s will to heal me?</a></li>\n    ';
    writeFileSync(`public/${file}.html`, swap(read(`public/${file}.html`), find, add + find, 1, file));
  }
  let feet = 0;
  const FOLLOW_END = /(<p class="follow">Follow:[\s\S]*?<\/p>)/;
  for (const f of readdirSync('public', { recursive: true })) {
    if (!String(f).endsWith('.html')) continue;
    const t = read('public/' + f);
    if (/class="follow langs"/.test(t) || !FOLLOW_END.test(t)) continue;
    writeFileSync('public/' + f, t.replace(FOLLOW_END, (m) => m + '\n  <p class="follow">Pray in: <a href="/es" lang="es" hreflang="es">Español</a> <a href="/pt" lang="pt" hreflang="pt">Português</a></p>'));
    feet++;
  }
  if (feet < 15) fail('only ' + feet + ' footers were changed');

  // ---- the sitemap, and the file for the search engines ----
  const urls = ['es', 'pt', ...english.map((p) => p.path)].map((p) => `  <url><loc>${SITE}/${p}</loc></url>\n`).join('');
  writeFileSync('public/sitemap.xml', swap(read('public/sitemap.xml'), '</urlset>', urls + '</urlset>', 1, 'sitemap.xml'));
  writeFileSync(`public/${KEY}.txt`, KEY);
  console.log(`Everywhere: 5 pages and ${feet} footers are written; the count of prayers is ${counts ? 'on' : 'off'}.`);
}
