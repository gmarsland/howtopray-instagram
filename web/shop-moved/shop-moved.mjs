// 23 December 2026: the shop has moved to its own website, https://jesusisthehealer.shop (Graham: "just need to migrate it over",
// "and then update anything on howtoprayforthesickandexpectamiracle.com"). The last step of the build:
//  1. every link to /shop in the pages, the emails and the scripts now goes to the new address;
//  2. the shop's pages leave the sitemaps. vercel.json forwards /shop and /shop/<piece> for old links.
// /wear, /api/shop, /shop-people/ and /_vercel/image stay: the clothes' codes and the new shop use them.
// Stops the build if a link is left, or if the numbers are not as expected.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const OLD = 'https://howtoprayforthesickandexpectamiracle.com', NEW = 'https://jesusisthehealer.shop';
const stop = (m) => { console.error('Shop moved: ' + m); process.exit(1); };
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const KEEP = new Set(['public/shop.html', 'public/shop-ui.js', 'public/shop.css', 'lib/shop-shell.js', 'lib/shop.js', 'lib/shop-data.js', 'lib/shop-sample.js', 'lib/shop-art.js', 'api/shop.js', 'api/piece.js', 'api/sitemap.js']);

// a link: the address, with or without the site's name, between a quote or bracket and the end of the path
const LINK = new RegExp('(["\'(=\\s>])(?:' + OLD.replace(/[.]/g, '\\.') + ')?/shop(?=(/[a-z0-9-]+)?(?:[?#"\')\\s<]|$))(?!-)', 'g');
const move = (t) => { let n = 0; const s = t.replace(LINK, (m, b, piece) => { n++; return b + NEW + (piece ? '/shop' : '/'); }); return [s, n]; };

let links = 0;
const files = [...walk('public'), ...walk('lib'), ...walk('api')].filter((f) => /\.(html|js|txt|json|ics)$/.test(f) && !KEEP.has(f));
for (const f of files) {
  const t = readFileSync(f, 'utf8'); if (!t.includes('/shop')) continue;
  // in the emails of the forty days the site's name is added in front: take that away too
  const [s, n] = move(t.replace(/\b(?:origin|SITE) \+ '\/shop'/g, "'/shop'"));
  if (/(?:origin|SITE|\}) ?\+? ?'?https:\/\/jesusisthehealer/.test(s)) stop(f + ': the site name is still in front of the new address');
  if (n) { writeFileSync(f, s); links += n; console.log('Shop moved: ' + n + ' in ' + f); }
  for (const m of s.matchAll(/.{0,60}\/shop(?![-\w]).{0,40}/g)) if (!m[0].includes(NEW) && !/\/api\/shop/.test(m[0])) console.log('Shop moved: LEFT in ' + f + ': ' + m[0].replace(/\s+/g, ' '));
}
if (!links) stop('no link was found');

// the script that shows pieces of the shop on other pages
const U = 'public/shop-ui.js';
let u = readFileSync(U, 'utf8');
const put = (from, to, count) => { const n = u.split(from).length - 1; if (n !== count) stop(U + ': expected ' + count + ', found ' + n + ': ' + from); u = u.split(from).join(to); };
put("return '/shop' + q(extra)", "return '" + NEW + "/' + q(extra)", 1);
put("return '/shop/' + g.piece.slug", "return '" + NEW + "/shop/' + g.piece.slug", 1);
u = u.replace(/href="\/shop"/g, 'href="' + NEW + '/"');
put(".href = '/shop'", ".href = '" + NEW + "/'", 3);
new Function(u); writeFileSync(U, u);
for (const m of u.matchAll(/.{0,50}["']\/shop["'/].{0,40}/g)) console.log('Shop moved: script keeps: ' + m[0].trim());

// the sitemaps
const X = 'public/sitemap.xml', x = readFileSync(X, 'utf8'), y = x.replace(/\s*<url>\s*<loc>[^<]*\/shop(\/[^<]*)?<\/loc>[\s\S]*?<\/url>/g, '');
if (y !== x) { writeFileSync(X, y); console.log('Shop moved: /shop left sitemap.xml'); }
const S = 'api/sitemap.js', s0 = readFileSync(S, 'utf8');
if (s0.split('if (tokenSet()) {').length !== 2) stop(S + ' is not as expected');
writeFileSync(S, s0.replace('if (tokenSet()) {', 'if (false) { // the shop has its own website and sitemap'));

// the emails to new readers
const { giftDailyEmail } = await import('../lib/gift-base.js?moved');
const un = 'https://example.com/api/unsubscribe?e=reader%40example.com&t=abc';
const opts = { origin: 'https://example.com', email: 'reader@example.com', to: 'reader@example.com', name: 'Reader', firstName: 'Reader', unsubscribe: un, unsubscribeUrl: un, unsub: un, unsubUrl: un, link: un };
let inMail = 0;
for (let d = 1; d <= 31; d++) {
  const m = giftDailyEmail(d, opts); if (!m) continue;
  const all = m.html + m.text;
  if (/miracle\.com\/shop|example\.com(\/shop|https)|"\/shop|\(\/shop/.test(all)) { const i = all.search(/miracle\.com\/shop|example\.com(\/shop|https)|"\/shop|\(\/shop/); stop('the email of day ' + d + ' has a wrong address: ' + all.slice(Math.max(0, i - 60), i + 120)); }
  const at = m.text.indexOf(NEW); if (at >= 0) { inMail++; console.log('Shop moved: email of day ' + d + ': ' + m.text.slice(Math.max(0, at - 90), at + 90).replace(/\s+/g, ' ')); }
}
if (!inMail) stop('no email names the new address');
console.log('Shop moved: ' + links + ' links to ' + NEW + ', and ' + inMail + ' of the emails');
