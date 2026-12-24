// The full movie (25 December 2026): its page at /watch/the-full-movie, a wide door to it at the top of /watch, and its line in the sitemap. The movie plays in eight parts, one after the other, as one film.
// The frame of the page (head, menu, foot) is taken from a film's page that is there already, so it is always the frame of today. This step runs last.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const AT = '/films/movie-v1/', V = '1', SITE = 'https://howtoprayforthesickandexpectamiracle.com', PAGE = '/watch/the-full-movie';
const fail = (m) => { console.error('Movie: ' + m); process.exit(1); };
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export default (get, root = '') => {
  const P = root + 'public', read = (p) => readFileSync(P + p, 'utf8'), M = JSON.parse(get('movie.json'));
  mkdirSync(P + AT, { recursive: true });
  for (const f of get.all.filter((f) => f.startsWith('files/'))) writeFileSync(P + AT + f.slice(6), get(f));
  for (const f of ['cinema.css', 'cinema.js']) writeFileSync(P + AT + f, get(f));
  const all = M.parts.reduce((a, p) => a + p.s, 0), line = 'It is three in the morning, and one light is still on.', say = `${line} A film of 11 minutes about a sick friend, a hard Friday, and Jesus. Free to watch and to show.`;
  // the frame
  let t = read('/watch/downhill.html'); const once = (re, to, what) => { if (!re.test(t)) fail('the frame: ' + what); t = t.replace(re, () => to); };
  once(/<title>[\s\S]*?<\/title>/, `<title>${e(M.title)} The full movie, 11 minutes</title>`, 'title');
  once(/<meta name="description"[^>]*>/, `<meta name="description" content="${e(say)}">`, 'description');
  once(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${SITE + PAGE}">`, 'canonical');
  once(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${e(M.title)}">`, 'og:title');
  once(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${e(say)}">`, 'og:description');
  once(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${SITE + PAGE}">`, 'og:url');
  once(/<meta property="og:image" [^>]*>/, `<meta property="og:image" content="${SITE + AT}card-v1.jpg">`, 'og:image');
  once(/<meta property="og:image:alt"[^>]*>/, `<meta property="og:image:alt" content="At a dark door, a young woman puts a lit candle into the hands of an old man.">`, 'og:image:alt');
  once(/<meta name="theme-color"[^>]*>/, '<meta name="theme-color" content="#0b1629">', 'theme');
  once(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoObject', name: M.title, description: say, thumbnailUrl: [SITE + AT + 'card-v1.jpg'], uploadDate: '2026-12-25T03:00:00+11:00', duration: `PT${Math.floor(all / 60)}M${Math.round(all % 60)}S`, embedUrl: SITE + PAGE, url: SITE + PAGE })}</script>`, 'data');
  t = t.replace('</head>', () => `<link rel="stylesheet" href="${AT}cinema.css?${V}">\n<link rel="preload" as="image" href="${AT}hero-v1.webp" fetchpriority="high">\n</head>`);
  const top = t.match(/<header class="top">[\s\S]*?<\/header>/)?.[0], a = t.indexOf('<div class="wp-top"'), b = t.indexOf('<nav class="onw"'); if (!top || a < 0 || b < a) fail('the frame: head or foot');
  const send = '<button type="button" class="b line" data-nd-send>Send it to one person</button>', from = (p) => `${p}?utm_source=film&amp;utm_content=the-full-movie`;
  const main = `<div class="nd-page">${top}
<main id="main">
<section class="nd-in" style="--still:url(${AT}hero-v1.webp)"><div class="nd-house"><img src="${AT}hero-v1.webp" alt="At a dark door, a young woman puts a lit candle into the hands of an old man." width="720" height="1280" fetchpriority="high"></div>
<div class="nd-say"><h1>${e(M.title)}</h1><p>${line}</p><button type="button" class="b" data-nd-play><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.6v16.8L20.4 12z"/></svg><span>Watch the movie</span></button><small>The full movie, 11 minutes, with sound</small></div></section>
<section class="nd-street" aria-labelledby="street"><h2 id="street">A story in eight houses</h2><p id="nd-lights" role="status"></p><ul class="nd-row">
${M.parts.map((p, i) => `<li><button type="button"><img src="${AT}p${i + 1}-v1.webp" alt="" width="720" height="1280" loading="lazy" decoding="async"><span><b>${e(p.t)}</b><em>${e(p.q)}</em></span></button></li>`).join('\n')}
</ul></section>
<section class="nd-end"><h2>Who needs the light next?</h2><p>Somebody you know cannot sleep tonight.</p><div class="nd-acts"><button type="button" class="b" data-nd-send>Send it to one person</button><a class="b line" href="${from('/next')}">What can I do now?</a></div><p role="status"></p></section>
<section class="nd-end nd-eve" aria-labelledby="eve"><h2 id="eve">Watch it with somebody you love</h2><p>It is free to show, at home or at church. Then ask each other:</p><ol><li>Where did you see yourself?</li><li>What did Jesus do that you did not expect?</li><li>Who needs the light next?</li></ol></section>
<details class="nd-tell"><summary>Read the story</summary>${M.parts.map((p) => `<h3>${e(p.t)}</h3><p>${e(p.w)}</p>`).join('')}</details>
<section class="nd-end"><p>This is not a promise of healing. Keep seeing your doctor. Ruth is a story we made. The people, the places and the songs are made with artificial intelligence.</p><p><a class="b line" href="${from('/pray')}">Pray with me now, free</a></p></section>
</main></div>
<dialog class="nd-room" aria-label="The movie: ${e(M.title)}"><video playsinline preload="none"></video><video playsinline preload="none"></video>
<div class="nd-bar"><p></p><div><button type="button" data-do="pp" aria-label="Pause"></button><input type="range" min="0" max="100" step="1" value="0" aria-label="Place in the movie"><output>0:00</output></div></div>
<div class="nd-last" hidden><h2>Who needs the light next?</h2><button type="button" class="b" data-nd-send>Send it to one person</button><a class="b line" href="${from('/next')}">What can I do now?</a><button type="button" class="b line" data-do="again">Watch it again</button><p role="status"></p></div>
<button type="button" class="nd-x" aria-label="Close the movie"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></dialog>
<script type="application/json" id="nd-movie">${JSON.stringify({ title: M.title, long: M.long, say: M.say, parts: M.parts.map((p, i) => ({ t: p.t, f: `${AT}part-${i + 1}-v${i === 6 ? 2 : 1}.mp4`, p: `${AT}p${i + 1}-v1.webp`, s: p.s })) }).replace(/</g, '\\u003c')}</script>
`;
  t = t.slice(0, a) + main + t.slice(b);
  t = t.replace('<body class="wp">', '<body class="wp nd">').replace(/<script src="\/films\/watch-v1\/watch\.js[^>]*><\/script>/, () => `<script src="${AT}cinema.js?${V}" defer></script>`);
  if (!t.includes('class="wp nd"') || !t.includes('cinema.js?')) fail('the frame: body or script');
  // the quiet window of the shop at the foot: here it is a candle, as in the last scene
  t = t.replace(/<div class="ty">[\s\S]*?<\/p><\/div>/, () => '<div class="ty"><a class="ty-w" href="https://jesusisthehealer.shop/shop/candle?g=soy-candle--your-word-is-a-lamp-to-my-feet&amp;utm_source=book-site&amp;utm_medium=window&amp;utm_content=watch-the-full-movie"><span class="ty-g"><img src="/films/ties-v1/candle-v1.webp" alt="" width="460" height="613" loading="lazy" decoding="async"></span><span class="ty-t"><small>In our shop window</small><b>A candle for the next door</b><span>“Your word is a lamp to my feet.” Psalm 119:105</span></span></a></div>');
  writeFileSync(P + PAGE + '.html', t);
  // its door at the top of /watch
  let w = read('/watch.html'); const i = w.indexOf('<div class="w-q">'); if (i < 0) fail('the shelf on /watch');
  w = w.slice(0, i) + `<a class="nd-door" href="${PAGE}"><img src="${AT}hero-v1.webp" alt="" width="720" height="1280" decoding="async"><span><small>The full movie, 11 minutes</small><b>${e(M.title)}</b><em>${line}</em></span></a>` + w.slice(i);
  writeFileSync(P + '/watch.html', w.replace('</head>', () => `<link rel="stylesheet" href="${AT}cinema.css?${V}">\n</head>`));
  let m = read('/sitemap.xml'); const one = `<url><loc>${SITE}/watch/still-awake</loc></url>`; if (!m.includes(one)) fail('the sitemap');
  writeFileSync(P + '/sitemap.xml', m.replace(one, `<url><loc>${SITE + PAGE}</loc></url>\n  ${one}`));
  console.log(`Movie: ${M.parts.length} parts, ${mmss(all)}, at ${PAGE}.`);
};
