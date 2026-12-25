// The one page of the label's website: the head, the header, the shop and the footer. Used by build.mjs and api/piece.mjs.
import { tonight } from './tonight.mjs';
// Telephones and tablets that stopped before the autumn of 2022 (iOS 15 and older) do not know svh, :has(), cqw, overflow:clip and the window over a page:
// public/old-v1.js says the same in words they know. Every other device skips it. The same line as on the book website.
const OLD = "<script>if(!(window.CSS&&CSS.supports&&CSS.supports('height','1svh')&&CSS.supports('selector(:has(a))')&&CSS.supports('overflow','clip'))){document.write('<script src=/old-v1.js><\\/script>')}</script>";
export const SITE = 'https://jesusisthehealer.shop';
export const BOOK = 'https://howtoprayforthesickandexpectamiracle.com';
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const EMBLEM = '<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10"/><g stroke-width="1.3"><path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></g></svg>';
const book = (path, place) => { const [p, h] = path.split('#'); return BOOK + p + '?utm_source=label&amp;utm_content=' + place + (h ? '#' + h : ''); };
const NAV = [['/pray#tonight', 'Free prayer', 'Prayer'], ['/', 'Shop', 'Shop'], ['/books', 'The book', 'Book'], ['/audiobook', 'The audiobook', 'Audiobook'], ['/podcast', 'The podcast', 'Podcast'], ['/films', 'The films', 'Films'], ['/postage-and-returns', 'Help', 'Help']];
const OURS = ['/', '/books', '/postage-and-returns']; // these stand in the shop itself
const at = (p, place) => (OURS.includes(p) ? p : book(p, place));
// the foot of every page, by what a person came for; what is in the shop itself, and what is on the book's website (at)
const HERE = /^\/($|books|gifts-|somebody-|impossible|christmas|postage-)/;
const WAYS = [
  ['Wear it', [['/', 'The whole shop'], ['/gifts-for-someone-who-is-sick', 'Gifts for someone who is sick'], ['/somebody-told-me', 'Thank the one who told you'], ['/impossible', 'The film: That\u2019s impossible!'], ['/christmas', 'Happy birthday, Jesus'], ['/postage-and-returns#hp-order', 'Where is my order?'], ['/postage-and-returns', 'Postage, sizes, help']]],
  ['Pray', [['/pray#tonight', 'Free prayer'], ['/cards', 'Prayer cards'], ['/40', 'Forty days of prayer'], ['/the-app', 'The prayer app'], ['/church', 'For churches']]],
  ['Read, hear, watch', [['/books', 'The book'], ['/audiobook', 'The audiobook'], ['/podcast', 'The podcast'], ['/films', 'The films'], ['/course', 'The course']]],
  ['Who we are', [['/jesus', 'Who is Jesus?'], ['/about', 'Who is Graham?'], ['/privacy', 'Privacy']]],
];

// Runs before anything is drawn: the list of pieces is asked for at once, beside the script and not after it (shop-ui.js takes window.lxList),
// (a piece's page carries its own piece, api/piece.mjs, so there the list is asked for after the piece is drawn)
// and on a phone the links go behind the menu button from the first moment.
const EARLY = `<script>document.documentElement.classList.add('has-menu');window.lxList=function(l){var p=l.pathname,m=/^\\/shop\\/([^/]+)$/.exec(p),a=/[?&]shop=(open|closed)\\b/.exec(l.search);return window.fetch&&!m?fetch('/api/shop?view=list'+(a?'&state='+a[1]:''),{headers:{accept:'application/json'}}).then(function(r){return r.json()}).catch(function(){return null}):null}(location)</script>`;
// one line above the header on every page: the free prayer for tonight, and the birthday card until Christmas Day has ended everywhere. The opening makes room for it (--strip).
const STRIP = `<aside class="strip" aria-label="Tonight"><div class="wrap"><span class="q">Is somebody you love sick?</span> <a href="${book('/pray#tonight', 'strip')}">Pray for somebody sick tonight</a><script>if(Date.now()<Date.parse('2026-12-26T12:00:00Z')&&location.pathname!=='/christmas')document.write(' <a href="/christmas?utm_source=label&utm_medium=strip&utm_content=christmas">Sign His card</a>')</script></div></aside><script>(function(){var s=document.querySelector('.strip'),f=function(){document.documentElement.style.setProperty('--strip',s.offsetHeight+'px')};f();addEventListener('resize',f)})()</script>`;
const GLASS = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';
const BAGICON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';

export function page({ title, description, path, image, type = 'website', data, closedHidden, box, boxAttr = '', noindex, ogTitle, ogPath, ogImage, ogDescription, main, sale, styles }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${esc(path)}">`}
<meta property="og:site_name" content="Jesus is the healer">
<meta property="og:title" content="${esc(ogTitle || title)}">
<meta property="og:description" content="${esc(ogDescription || description)}">
<meta property="og:url" content="${SITE}${esc(ogPath || path)}">
<meta property="og:type" content="${type}">
<meta property="og:image" content="${esc(ogImage || image || SITE + '/og.jpg')}">
<meta name="twitter:card" content="summary_large_image">
${sale ? `<meta property="product:brand" content="Jesus is the healer">
<meta property="product:price:amount" content="${sale.price.toFixed(2)}">
<meta property="product:price:currency" content="USD">
<meta property="og:availability" content="${sale.out ? 'out of stock' : 'instock'}">
` : ''}<meta name="p:domain_verify" content="e746768ef6ece7ccaaf005ce6d56ff5d">
<meta name="theme-color" content="#13233f">
<link rel="preconnect" href="${BOOK}">
${EARLY}
<link rel="preload" href="/fonts/gelasio-normal-400.woff2" as="font" type="font/woff2" crossorigin>
${styles ? `<style>${styles}</style>` : `<link rel="stylesheet" href="/site.css">
<link rel="stylesheet" href="/shop.css">
<link rel="stylesheet" href="/lp-feature.css">`}
<script defer src="/ours.js"></script>
<script defer src="/_vercel/insights/script.js"></script>
${data ? '<script type="application/ld+json">' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>\n' : ''}${OLD}</head>
<body class="shop-pg shop-open${main ? '' : ' lx'}">
<a class="skip" href="#main">Skip to the page</a>
${STRIP}
<header class="top"><div class="wrap">
  <a class="brand" href="/" aria-label="Jesus is the healer, home">${EMBLEM}<span>Jesus is the healer</span></a>
  <nav aria-label="Site">${NAV.map(([p, w, t]) => `<a href="${at(p, 'menu')}"${path === p ? ' aria-current="page"' : ''}><span class="wide">${w}</span><span class="tight">${t}</span></a>`).join('')}<div class="nav-g"><button type="button" class="nav-find" data-find-open>${GLASS}<span>What are you looking for?</span></button><a class="nav-pray" href="${at('/pray#tonight', 'menu')}">Free prayer for somebody sick</a><div class="nav-who">${[['women', 'Women'], ['men', 'Men'], ['kids', 'Kids']].map(([k, w]) => `<a href="/?for=${k}#shop-all">${w}</a>`).join('')}</div><div class="nav-ways">${WAYS.map(([h, l]) => `<div><b>${h}</b>${l.map(([p, w]) => `<a href="${HERE.test(p) ? p : at(p, 'menu')}"${path === p ? ' aria-current="page"' : ''}>${w}</a>`).join('')}</div>`).join('')}</div><a class="nav-help" href="/postage-and-returns">Help and contact</a></div></nav>
  <button type="button" class="findbtn" data-find-open aria-label="Search both websites">${GLASS}</button>
  <button type="button" id="sh-bagbtn" class="bagbtn" aria-haspopup="dialog">${BAGICON}<span aria-hidden="true">Bag</span><b id="sh-bagn" aria-hidden="true" hidden>0</b></button>
</div></header>
<main id="main"${main ? ' data-shop-bag' : ''}>
${main || `<section class="band" data-shop-closed${closedHidden ? ' hidden' : ''}><div class="wrap stack-lg">
  <div class="narrow center stack shop-soon">${path === '/' ? '<h1>Jesus is the healer</h1>' : ''}<p class="lede">Clothing and gifts that say Jesus is the healer. If the shop does not show here, please try again in a few minutes. In the meantime, the prayer is free.</p><p class="shop-soon-go"><a class="btn navy" href="${book('/pray#tonight', 'closed')}">Pray the free prayer</a> <a class="btn line" href="${book('/#book', 'closed')}">The book</a></p></div>
</div></section>
<div data-shop-open${box ? '' : ' hidden'}><div data-shop-page${boxAttr}>${box || ''}</div></div>
<noscript><div class="wrap"><p class="center">Please turn on JavaScript to see the shop.</p></div></noscript>`}
</main>
${tonight(path, book)}<footer class="ft"><svg class="ft-hill" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70C200 10 380 20 560 55S940 100 1200 30V120H0z" fill="#1a2b49"/><path d="M0 100C260 50 470 70 700 88S1020 90 1200 66V120H0z" fill="#13233f"/></svg><div class="wrap">
  <p class="glory">Jesus is the healer.</p>
  <p class="sendpage"><button class="btn sendbtn" type="button" data-send-page>Send this page to someone</button><span class="sendmsg" role="status" aria-live="polite"></span></p>
  <nav aria-label="Footer" class="ft-ways">${WAYS.map(([h, l], i) => `<div><h2 id="ft-${i}">${h}</h2><ul aria-labelledby="ft-${i}">${l.map(([p, w]) => `<li><a href="${HERE.test(p) ? p : at(p, 'foot')}">${w}</a></li>`).join('')}</ul></div>`).join('')}</nav>
  <p class="ft-find"><button type="button" class="btn line" data-find-open>What are you looking for?</button></p>
  <p class="follow">Follow: <a href="https://www.youtube.com/@JesusIsTheHealerShop" rel="noopener">Our films on YouTube</a> <a href="https://www.instagram.com/howtoprayforthesick/" rel="noopener">Instagram</a> <a href="https://www.youtube.com/@HowtoPrayfortheSick" rel="noopener">The book on YouTube</a> <a href="https://www.facebook.com/profile.php?id=61597386930428" rel="noopener">Facebook</a> <a href="https://www.pinterest.com/howtoprayforthesick/" rel="noopener">Pinterest</a> <a href="https://podcasts.apple.com/us/podcast/how-to-pray-for-the-sick-and-expect-a-miracle/id6841931465" rel="noopener">Apple Podcasts</a> <a href="https://open.spotify.com/show/0FoLgqJFaYOGPjuS9TTMEM" rel="noopener">Spotify</a></p>
  <p class="care">The clothes come from the book <a href="/books">How to Pray for the Sick and Expect a Miracle</a>, by Graham Marsland.</p>
  <p class="care">This site and the book are not medical advice. Please keep seeing your doctor and following any treatment you have been prescribed. In an emergency, call emergency services first. And find a Bible-believing local church where the sick are prayed for: you were never meant to do this alone.</p>
  <p class="fine">© 2026 Graham Marsland. Run by Infinite Intelligence Pty Ltd, Australia. Scripture quotations from the Berean Standard Bible.</p>
</div></footer>
<script src="/site.js" defer></script>
<script src="/lp-feature.js" defer></script>
<script src="/shop-ui.js" defer></script>
<script src="/living.js" defer></script>
<script src="/find.js?5" defer></script>
</body>
</html>
`;
}
