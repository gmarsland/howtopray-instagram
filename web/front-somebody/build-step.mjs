// 23 December 2026: the new front page, "Every square is somebody" (web/front-somebody in gmarsland/howtopray-instagram).
// Runs last. The front page as it was moves, whole, to /home. The new page takes its place at /.
// From the old page it keeps: the title and search words, the free audiobook sign-up and player, the prices, the counter and the links to follow.
// To put the old front page back: take this step out of patch-last.mjs. Nothing else changes.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
const fail = (m) => { console.error('Front page: ' + m); process.exit(1); };
const one = (t, re, what) => { const m = [...t.matchAll(re)]; if (m.length !== 1) fail('expected one ' + what + ', found ' + m.length); return m[0]; };
const swap = (t, find, put, count = 1) => { const n = t.split(find).length - 1; if (n !== count) fail(`expected ${count}, found ${n}: ${find.slice(0, 70)}`); return t.split(find).join(put); };
const SITE = 'https://howtoprayforthesickandexpectamiracle.com', OUT = 'public/films/front-v2/';

export default function build(get) {          // get(path): one file of web/front-somebody, already checked
  const old = readFileSync('public/index.html', 'utf8'), js = String(get('front.js'));

  // 1. what the new page takes from the old one
  const head = old.slice(old.indexOf('<title>'), old.indexOf('</head>'));
  const keep = [/<title>[^<]*<\/title>/g, /<meta name="description"[^>]*>/g, /<link rel="canonical"[^>]*>/g, /<meta property="og:title"[^>]*>/g, /<meta property="og:description"[^>]*>/g, /<meta property="og:url"[^>]*>/g, /<script type="application\/ld\+json">[\s\S]*?<\/script>/g, /<script defer src="\/_vercel\/insights\/script\.js"><\/script>/g].map((re) => one(head, re, re.source)[0]);
  const from = old.indexOf('<section class="getfree" id="listen-free"'), to = old.indexOf('</script>', from);
  if (from < 0 || to < 0) fail('the free audiobook was not found');
  const listen = old.slice(from, to + 9).replace(/<img (?![^>]*loading=)/g, '<img loading="lazy" ').replace('</form>', '</form>\n      <p class="gf-spot">Already use Spotify? <a href="https://open.spotify.com/show/790OirnWwm9Nc6jfLx2PYZ" rel="noopener">The audiobook is there too</a>.</p>');
  for (const need of ['class="gf-form"', '/api/start', '/api/audiobook/tracks', 'class="gf-note"', 'class="gf-spot"']) if (!listen.includes(need)) fail('the free audiobook has no ' + need);
  const paper = one(old, /<h3>Paperback<\/h3><p class="offer-price"><b>([^<]+)<\/b>/g, 'paperback price')[1], kindle = one(old, /<span data-kindle-price><b>([^<]+)<\/b>/g, 'Kindle price')[1];
  const until = one(readFileSync('public/site.js', 'utf8'), /Date\.now\(\) < Date\.parse\('([^']+)'\)\) return;\s*document\.querySelectorAll\('\[data-kindle-price\]'\)/g, 'last day of the Kindle price')[1];
  if (!js.includes('Paperback ' + paper + '.')) fail('front.js shows another paperback price than ' + paper);
  const follow = [...old.matchAll(/<p class="follow">[\s\S]*?<\/p>/g)].map((m) => m[0]); if (follow.length !== 2) fail('the links to follow');

  // 2. the new page
  let page = String(get('site.html'));
  page = swap(page, '<!--HEAD-->', '<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n' + keep.join('\n') + '\n<meta name="theme-color" content="#0d1a2e">');
  page = swap(page, '<!--LISTEN-->', listen); page = swap(page, '<!--FOLLOW-->', follow.join('\n  '));
  page = swap(page, '{{PAPER}}', paper, 2); page = swap(page, '{{KINDLE}}', kindle); page = swap(page, '{{UNTIL}}', until);
  if (/\{\{|<!--[A-Z]+-->/.test(page)) fail('a place was left empty');

  // 3. the old page, whole, at /home
  let home = swap(old, `<link rel="canonical" href="${SITE}/">`, `<link rel="canonical" href="${SITE}/home">`);
  home = swap(home, `<meta property="og:url" content="${SITE}/">`, `<meta property="og:url" content="${SITE}/home">`);
  home = home.replace(/<title>[^<]*<\/title>/, '<title>Everything on this website · How to Pray for the Sick</title>').replace(/href="\/#book"/g, 'href="#book"');
  writeFileSync('public/home.html', home); writeFileSync('public/index.html', page);
  const X = 'public/sitemap.xml'; writeFileSync(X, swap(readFileSync(X, 'utf8'), '</urlset>', `  <url><loc>${SITE}/home</loc></url>\n</urlset>`));

  // 4. every address like /#book, on any page or in any email, must still find its place
  const ids = new Set([...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])), missing = {};
  for (const d of ['public', 'lib', 'api']) for (const f of readdirSync(d, { recursive: true }).map(String)) if (/\.(html|js|txt|ics)$/.test(f))
    for (const m of readFileSync(d + '/' + f, 'utf8').matchAll(/(?:["'(]|miracle\.com|origin \+ ')\/(?:\?[^"'#)\s]*)?#([a-z][a-z0-9-]*)/gi)) if (!ids.has(m[1])) (missing[m[1]] ||= new Set()).add(d + '/' + f);
  for (const [id, where] of Object.entries(missing)) console.log(`Front page: nothing on the new page answers to #${id}, used in ${[...where].slice(0, 6).join(', ')}`);
  if (Object.keys(missing).length) fail('links to a part of the front page that is not there');

  for (const d of ['v', 's', 'a']) mkdirSync(OUT + d, { recursive: true });
  for (const f of get.all) if (!['site.html', 'build-step.mjs'].includes(f)) writeFileSync(OUT + f, get(f));
  mkdirSync('public/films/front-v1', { recursive: true }); writeFileSync('public/films/front-v1/share.jpg', get('share.jpg'));   // links already shared show this picture
  console.log(`Front page: new at /, the old one at /home, ${get.all.length - 2} files, ${paper}, ${kindle} until ${until}.`);
}
