// 23 December 2026: a page of its own for 24 of the 52 prayer cards, at /prayer/<address>, so that someone who searches for
// "a prayer before an operation" can find it. The verse and the prayer are read from cards-52-words.mjs, so they are the same
// words as on /cards. The name that is typed stays on the page: it is not kept and not sent.
// Also: each of those cards is shared by its own page, and links to it; the 24 pages are in the sitemap.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { GROUPS } from './cards-52-words.mjs';
import { MOMENTS } from './moments-words.mjs';
const SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const fail = (m) => { console.error('Prayer pages: ' + m); process.exit(1); };
const read = (p) => readFileSync(p, 'utf8');
const swap = (text, find, put, where) => {
  const n = text.split(find).length - 1;
  if (n !== 1) fail(`expected once in ${where}, found ${n}: ${find.slice(0, 70)}`);
  return text.replace(find, () => put);
};
const shell = read('public/christmas.html');
const header = shell.match(/<a class="skip"[\s\S]*?<\/header>/)?.[0], footer = shell.match(/<footer>[\s\S]*?<\/footer>/)?.[0];
if (!header || !footer) fail('the header or the footer was not found in christmas.html');
const cards = {};
for (const [, , list] of GROUPS) for (const c of list) if (!c.keep) cards[c[0]] = c;
const titles = Object.fromEntries(MOMENTS.map((m) => [m[1], m[2]]));
const dash = (ref) => ref.replace(/(\d)-(\d)/g, '$1–$2');
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
// These headings would hurt if the sick person received them, so their words are sent without the address of the page.
const ALONE = ['bad-news', 'valley', 'older', 'grief', 'impossible'];
const NAME = '<span class="say">their name</span>';

let list = read('public/cards.html'), map = read('public/sitemap.xml');
mkdirSync('public/prayer', { recursive: true });
for (const [id, slug, title, description, before, todo, words, more] of MOMENTS) {
  const card = cards[id];
  if (!card) fail('no card called ' + id);
  const [, , verse, ref, prayer] = card, quote = words.match(/“([^”]+)”/)?.[1];
  if (quote && /^(Do not|Be anx|When I am|I will lie|Come to)/.test(quote) && !verse.startsWith(quote.replace(/\.$/, ''))) fail('the verse in the words to send is not the verse of the card: ' + slug);
  const url = `${SITE}/prayer/${slug}`, link = ALONE.includes(id) ? '' : ` ${url}?utm_source=sent-prayer`, send = encodeURIComponent(words + link);
  const lines = prayer.replace(/ Amen\.$/, '').split('{}').join(NAME);
  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · ${dash(ref)}</title>
<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:image" content="${SITE}/link/prayer-cards.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Three navy and gold prayer cards. 52 prayers for the sick.">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#13233f">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gelasio:ital,wght@0,400;0,700;1,400;1,700&family=Carlito:ital,wght@0,400;0,700;1,400&display=swap">
<link rel="stylesheet" href="/site.css">
<style>
.wrap.narrow { max-width: calc(var(--measure) + 32px); }
.pagehead { padding-block: 1.9rem; }
.pagehead + .band { padding-top: 1.8rem; }
.say { font-weight: 700; font-style: normal; border-bottom: 1.5px dotted var(--gold); padding-inline: 0.1em; }
.who { display: grid; gap: 0.35rem; max-width: 22rem; }
.who label { font-weight: 700; }
.who input { font: inherit; padding: 0.7rem 0.8rem; min-height: 48px; border: 1.5px solid var(--gold); border-radius: 6px; background: var(--paper); color: var(--ink); width: 100%; box-sizing: border-box; }
.msg { border: 1.5px dashed var(--gold); border-radius: 4px; padding: 1rem 1.1rem; background: var(--paper); overflow-wrap: anywhere; }
.acts { display: flex; flex-wrap: wrap; gap: 0.7rem; margin-top: 1.2rem; }
.todo { display: grid; gap: 0.8rem; padding-left: 1.2rem; }
.more { display: grid; gap: 0.2rem; list-style: none; padding: 0; }
.more a { display: inline-block; padding-block: 0.55rem; }
</style>
<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
${header}
<main id="main">
<section class="pagehead"><div class="wrap narrow">
  <h1>${title}</h1>
  <p class="lede">${before}</p>
</div></section>
<section class="band"><div class="wrap narrow stack">
  <blockquote class="verse">${verse}<cite class="ref">${dash(ref)}</cite></blockquote>
  <div class="who"><label for="nm">Who are you praying for? A first name is enough.</label><input id="nm" type="text" maxlength="40" autocomplete="off" autocapitalize="words" aria-describedby="nm-s"><span class="small muted" id="nm-s">The name stays on this page. It is not kept or sent.</span></div>
  <div class="prayer" id="prayer"><p>${lines}</p><p>Amen.</p></div>
  <p class="small muted">Praying for yourself? Say “me” where the name is.</p>
  <p class="keep">Keep seeing your doctor, and keep taking the medicine you have been given. If you feel worse, or you are in danger, call emergency services first.</p>
</div></section>
<section class="band mist"><div class="wrap narrow stack">
  <h2>What you can do now</h2>
  <ul class="todo">
${todo.map((t) => `    <li>${t}</li>`).join('\n')}
  </ul>
</div></section>
<section class="band"><div class="wrap narrow stack">
  <h2>Send it to someone</h2>
  <p class="msg" id="words">${words}</p>
  <p class="acts"><a class="btn navy" data-sent href="https://wa.me/?text=${send}">Send by WhatsApp</a> <a class="btn navy" data-sent href="sms:?&amp;body=${send}">Send by text message</a> <button type="button" class="btn line" id="cp">Copy the words</button></p>
</div></section>
<section class="band mist"><div class="wrap narrow stack">
  <h2>More prayers</h2>
  <ul class="more">
${more.map((s) => { if (!titles[s]) fail('no page called ' + s); return `    <li><a href="/prayer/${s}">${titles[s]}</a></li>`; }).join('\n')}
    <li><a href="/prayer-for-my-sick-child">A prayer for my sick child</a></li>
    <li><a href="/cards">All 52 prayers for the sick</a></li>
  </ul>
</div></section>
<section class="closing band"><div class="wrap narrow">
  <h2>Would you like to know how to pray for them?</h2>
  <p style="margin-top:0.8rem">The whole audiobook of How to Pray for the Sick and Expect a Miracle, read by the author, Graham Marsland, is free.</p>
  <p class="acts" style="justify-content:center"><a class="btn" href="/free-copy?utm_source=prayer-page">Listen free</a></p>
  <p class="small muted" style="margin-top:1.6rem">Drafted with the help of artificial intelligence, on the pattern of the book. Scripture from the Berean Standard Bible.</p>
</div></section>
</main>
${footer}
<script src="/site.js" defer></script>
<script>
(function () {
  var nm = document.getElementById('nm'), says = document.querySelectorAll('.say'), cp = document.getElementById('cp'), words = document.getElementById('words');
  nm.addEventListener('input', function () { var n = nm.value.trim() || 'their name'; says.forEach(function (s) { s.textContent = n; }); });
  function sent() { window.va('event', { name: 'Prayer page: sent' }); }
  document.querySelectorAll('[data-sent]').forEach(function (a) { a.addEventListener('click', sent); });
  cp.addEventListener('click', function () {
    function pick() { var r = document.createRange(); r.selectNodeContents(words); var s = getSelection(); s.removeAllRanges(); s.addRange(r); cp.textContent = 'Now press copy'; }
    if (!navigator.clipboard) { pick(); return; }
    navigator.clipboard.writeText(words.textContent.trim() + '${link}').then(function () { sent(); cp.textContent = 'Copied'; setTimeout(function () { cp.textContent = 'Copy the words'; }, 2500); }, pick);
  });
})();
</script>
</body>
</html>
`;
  if (/undefined|\{\}/.test(page)) fail('the page has a gap in it: ' + slug);
  writeFileSync(`public/prayer/${slug}.html`, page);
  // the card on /cards: shared by its own page, and a link to it
  if (link) list = swap(list, `data-share-url="/cards#${id}"`, `data-share-url="/prayer/${slug}"`, 'cards.html');
  const at = list.indexOf(`<article class="pcard" id="${id}"`), end = list.indexOf('<p class="sharemsg"', at);
  if (at < 0 || end < 0 || end > list.indexOf('</article>', at)) fail('the card was not found on /cards: ' + id);
  list = list.slice(0, end) + `<p class="small"><a href="/prayer/${slug}">${title}, and what you can do now</a></p>\n    ` + list.slice(end);
  map = swap(map, '</urlset>', `  <url><loc>${url}</loc></url>\n</urlset>`, 'sitemap.xml');
}
writeFileSync('public/cards.html', list);
writeFileSync('public/sitemap.xml', map);
console.log(`Prayer pages: ${MOMENTS.length} pages, on /cards and in the sitemap.`);
