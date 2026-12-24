// node build.mjs OUT : OUT/public (files for the website) and OUT/parts.json (what the release step puts into pages)
import { readFileSync as r, writeFileSync as w, mkdirSync, readdirSync, copyFileSync, rmSync } from 'fs'; import { createHash } from 'crypto';
const o = process.argv[2], d = o + '/public/films/letter-v1/', H = 'https://howtoprayforthesickandexpectamiracle.com', v = t => createHash('sha1').update(t).digest('hex').slice(0, 8);
rmSync(o, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); for (const f of readdirSync('site')) copyFileSync('site/' + f, d + f);
const clips = JSON.parse(r('src/clips.json', 'utf8')), who = JSON.parse(r('src/who.json', 'utf8')), names = r('names81.js', 'utf8').replace(/\/\* #82[\s\S]*$/, ''), main = r('src/main.html', 'utf8');
const nv = v(names), put = (f, m) => { let t = r('src/' + f, 'utf8'); for (const [a, b] of Object.entries(m)) t = t.replaceAll(a, () => b); w(d + f, t); return v(t); };
w(d + 'names.js', names);
const lcss = put('letter.css', {}), ljs = put('letter.js', { "import { clean } from './names.js';": `const { clean } = (() => {\n${names.replace(/^export /gm, '')}\nreturn { clean };\n})();`, __CLIPS__: JSON.stringify(clips) });
const scss = put('send-film.css', {}), sjs = put('send-film.js', { "'./names.js'": `'./names.js?${nv}'`, __CLIPS__: JSON.stringify(Object.fromEntries(Object.entries(clips).map(([k, { q, a, low }]) => [k, { q, a, low }]))), __WHO__: JSON.stringify(Object.fromEntries(Object.entries(who).map(([k, x]) => [k, { page: x.page, clips: x.clips }]))) });
const pages = {};
const next = (k, c) => who.sick.clips.includes(c) ? 'sick' : k;          /* who the friend may send the same film to */
for (const [k, x] of Object.entries(who)) for (const c of x.clips) pages[x.page + '/' + c] = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${x.title}</title>
<meta name="description" content="${x.desc}">
<meta name="robots" content="noindex">
<meta name="referrer" content="strict-origin">
<meta property="og:type" content="website">
<meta property="og:title" content="${x.og}">
<meta property="og:description" content="${x.say}">
<meta property="og:url" content="${H}/for-you/${x.page}/${c}">
<meta property="og:image" content="${H}/films/letter-v1/${c}-share-v1.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${clips[c].alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0e1a31">
<!--STYLES-->
<link rel="stylesheet" href="/films/letter-v1/letter.css?${lcss}" onerror="this.onerror=null;this.href+='-2'">
<link rel="preload" as="image" href="/films/letter-v1/paper-v1.webp">
<script>
/* The name stands after the # in the link. A browser never sends that part, and here it is cut off before a visit is counted. */
document.documentElement.classList.add('js');
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
va('beforeSend', function (e) { e.url = String(e.url).split('#')[0]; return e; });
/* One lost file must never leave a page without an answer: the script is asked for once more, and after that, or after ten seconds, the page shows itself without it. */
(function (r) {
  var plain = function () { if (!r.classList.contains('alive')) r.classList.remove('js'); };
  window.lost = function (s) { if (window.again) return plain(); window.again = 1; var n = document.createElement('script'); n.type = 'module'; n.src = s.src + '-2'; n.onerror = plain; document.head.append(n); };
  setTimeout(plain, 10000);
})(document.documentElement);
</script>
<script defer src="/_vercel/insights/script.js"></script>
<script type="module" src="/films/letter-v1/letter.js?${ljs}" onerror="lost(this)"></script>
</head>
<body>
${main.replace('__WHO__', k).replaceAll('__FILM__', c).replace('__NEXT__', next(k, c)).replace('__H1__', x.h1).replace('__LEAD__', x.lead).replace('__TO__', x.to).replace('__GO__', x.go).trim()}
<!--FOOT-->
</body>
</html>
`;
w(o + '/parts.json', JSON.stringify({ pages, css: `<link rel="stylesheet" href="/films/letter-v1/send-film.css?${scss}" onerror="this.onerror=null;this.href+='-2'">`, js: `<script type="module" src="/films/letter-v1/send-film.js?${sjs}" onerror="var n=document.createElement('script');n.type='module';n.src=this.src+'-2';document.head.append(n)"></script>` }, null, 1));
