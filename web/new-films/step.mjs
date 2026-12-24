// Three films get a page of their own, and five films their newest cut (25 December 2026). films.json holds the three; the frame of each page is the finished page of "Rise up!", so it is always the frame of today.
// This step runs late, after every step that writes about films. A new cut takes a new number, because browsers keep the old file for a year.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
const AT = '/films/watch-v1/', SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const CUTS = [
  [/\/films\/app-v1\/nothing-at-all-\d-(tall|wide)\.mp4/g, '/films/app-v1/nothing-at-all-4-$1.mp4', 'the film of the app'],
  [/\/films\/watch-v1\/nothing-at-all-v1-first\.mp4/g, AT + 'nothing-at-all-v2-first.mp4', 'its first scene'],
  [/\/films\/watch-v1\/still-awake-v1(-first\.mp4|\.mp4|\.webp)/g, AT + 'still-awake-v3$1', 'Still Awake'],
  [/\/films\/watch-v1\/five-questions-v1(-first\.mp4|\.mp4|\.webp)/g, AT + 'five-questions-v3$1', 'Five questions'],
  [/\/films\/watch-v1\/open-the-book-v2\.mp4/g, AT + 'open-the-book-v3.mp4', 'Open the book'],
  [/\/films\/front-v3\/open-the-book-v1-first\.mp4/g, AT + 'open-the-book-v3-first.mp4', 'its first scene'],
];
const fail = (m) => { console.error('New films: ' + m); process.exit(1); };
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export default (get, root = '') => {
  const P = root + 'public', read = (p) => readFileSync(P + p, 'utf8'), films = JSON.parse(get('films.json'));
  for (const d of [AT, '/films/app-v1/', '/films/covers-v1/']) mkdirSync(P + d, { recursive: true });
  for (const f of get.all.filter((f) => f.startsWith('files/')).map((f) => f.slice(6))) writeFileSync(P + (f.startsWith('cover-') ? '/films/covers-v1/' + f.slice(6) : (/^nothing-at-all-\d-/.test(f) ? '/films/app-v1/' : AT) + f), get('files/' + f));

  // the newest cuts
  const count = CUTS.map(() => 0); let pages = 0;
  for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html'))) { const old = read('/' + f); let t = old; CUTS.forEach(([a, b], i) => { t = t.replace(a, (...m) => { count[i]++; return b.replace('$1', m[1]); }); }); if (t !== old) { writeFileSync(P + '/' + f, t); pages++; } }
  const none = CUTS.filter((_, i) => !count[i]).map((c) => c[2]);

  // the pages
  const frame = read('/watch/rise-up.html'); let every = read('/watch.html'), map = read('/sitemap.xml'); const find = JSON.parse(read('/find.json'));
  for (const f of films) {
    const page = '/watch/' + f.id, file = `${AT}${f.id}-v${f.v}`, desc = `${f.line} A film, ${f.s} seconds, to watch and to send.`, to = (p) => `${p}?utm_source=film&amp;utm_content=${f.id}`;
    let t = frame; const put = (re, s, what) => { if (!re.test(t)) fail(`${f.id}: ${what}`); re.lastIndex = 0; t = t.replace(re, () => s); };
    put(/<title>[\s\S]*?<\/title>/, `<title>${e(f.q)} A film: ${e(f.t)}</title>`, 'title');
    put(/<meta name="description"[^>]*>/, `<meta name="description" content="${e(desc)}">`, 'description');
    put(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${SITE + page}">`, 'canonical');
    put(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${e(f.q)}">`, 'og:title');
    put(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${e(desc)}">`, 'og:description');
    put(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${SITE + page}">`, 'og:url');
    put(/<meta property="og:image" [^>]*>/, `<meta property="og:image" content="${SITE + file}-card.jpg">`, 'og:image');
    put(/<meta property="og:image:alt"[^>]*>/, `<meta property="og:image:alt" content="A picture from the film, and the question: ${e(f.q)}">`, 'og:image:alt');
    put(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoObject', name: `${f.q} ${f.t}`, description: desc, thumbnailUrl: [`${SITE + file}.webp`], uploadDate: '2026-12-25T06:00:00+11:00', duration: f.iso, contentUrl: `${SITE + file}.mp4`, url: SITE + page })}</script>`, 'data');
    put(/<div class="fh-in">[\s\S]*?<\/div>\s*<\/div><\/div>\s*<\/main>/, `<div class="fh-in">
  <a class="fh-look" href="${file}.mp4" data-film="${file}.mp4" data-first="${file}-first.mp4" data-still="${file}.webp" data-words="${file}.vtt" data-id="${f.id}" data-t="${e(f.t)}" data-say="${e(f.say)}" data-who="${e(f.who)}" data-home="${f.home}" data-go="${e(f.go)}" aria-label="Play the film ${e(f.t)}, ${f.s} seconds, with sound"><img src="${file}.webp" alt="" width="720" height="1280" fetchpriority="high" decoding="async">${frame.match(/<i><svg[\s\S]*?<\/svg><\/i>/)[0]}</a>
  <div class="fh-say"><p class="fh-len">A film, ${f.s} seconds</p><h1 id="film-h">${e(f.q)}</h1><p>${e(f.line)}</p>
    <div class="fh-acts"><a class="fh-b" href="${file}.mp4" data-film="1">Watch it</a><button type="button" class="fh-b line" data-send data-id="${f.id}" data-t="${e(f.t)}" data-say="${e(f.say)}">Send it to a friend</button></div><p class="fh-said" role="status"></p><p class="wp-next"><a href="${to(f.home)}">${e(f.go)}</a></p></div>
</div></div>
</main>`, 'the film');
    put(/(?<=aria-label="The words of the film"><p>)[^<]*/, e(f.from), 'where the stories are');
    put(/<dl>[\s\S]*?<\/dl>/, `<dl>${f.w.map(([q, a]) => `<dt>${e(q)}</dt><dd>${e(a)}</dd>`).join('')}</dl>`, 'the words');
    put(/(?<=<h2 id="then-h">[^<]*<\/h2>)[\s\S]*?(?=<\/nav>)/, `<p><a class="fh-b" href="${to(f.home)}">${e(f.go)}</a></p><p>${f.then.map(([h, w]) => `<a href="${to(h)}">${e(w)}</a>`).join('')}</p>`, 'where to go');
    if (f.window) put(/utm_content=watch-rise-up/g, `utm_content=watch-${f.id}`, 'the shop window'); else put(/<div class="ty">[\s\S]*?<\/a><\/div>\n?/, '', 'the shop window');
    t = t.replaceAll('--still:url(' + frame.match(/--still:url\(([^)]*)\)/)[1], `--still:url(${file}.webp`);
    const left = t.slice(0, t.indexOf('id="more"')).match(/.{30}rise-up.{20}/); if (left) fail(`${f.id}: ${left[0]}`);
    writeFileSync(P + page + '.html', t);
    // its card among all the films, its line in the sitemap and in the search
    const li = every.match(new RegExp(`<li><a href="${f.after}"[\\s\\S]*?</li>`))?.[0] || fail(`/watch: ${f.after}`);
    every = every.replace(li, () => `${li}<li><a href="${page}" data-first="${file}-first.mp4"><span><img src="/films/covers-v1/${f.id}.webp" alt="" width="480" height="854" loading="lazy" decoding="async"></span><b>${e(f.q)}</b><small>${e(f.t)}<br>${f.s} seconds</small></a></li>`);
    const loc = `<url><loc>${SITE}/watch/rise-up</loc></url>`; if (!map.includes(loc)) fail('the sitemap'); map = map.replace(loc, `${loc}\n <url><loc>${SITE + page}</loc></url>`);
    find.push([f.q, SITE + page, 'watch', `film video song music ${f.t.toLowerCase().replace('’', '')}`]);
  }
  writeFileSync(P + '/watch.html', every); writeFileSync(P + '/sitemap.xml', map); writeFileSync(P + '/find.json', JSON.stringify(find));
  console.log(`New films: ${films.length} pages, and ${CUTS.length - none.length} newest cuts on ${pages} pages.${none.length ? ' NOT FOUND: ' + none.join(', ') : ''}`);
};
