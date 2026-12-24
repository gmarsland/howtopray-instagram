// Every film has a home on the website (Graham, 24 December 2026): a page of its own at /watch/<film>, its place on one main page, and a shelf with all of them on /films.
// films.json holds the films. A film with "off": true is left out. This step runs after all others.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const NEW = '/films/watch-v1/', V = '1', SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const fail = (m) => { console.error('Watch: ' + m); process.exit(1); };
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const PLAY = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.6v16.8L20.4 12z"/></svg></i>';
const long = (s) => s >= 88 && s <= 95 ? '90 seconds' : s + ' seconds';
export default (get, root = './') => {
  const read = (p) => readFileSync(root + 'public' + p, 'utf8'), write = (p, t) => writeFileSync(root + 'public' + p, t);
  const all = JSON.parse(get('films.json')).filter((f) => !f.off), P = JSON.parse(get('places.json')), by = Object.fromEntries(all.map((f) => [f.id, f]));
  const file = (f, end) => `${NEW}${f.id}-v${f.v}${end}`;
  const data = (f) => `data-film="${file(f, '.mp4')}" data-first="${file(f, '-first.mp4')}" data-still="${file(f, '.webp')}" data-words="${file(f, '.vtt')}" data-id="${f.id}" data-t="${e(f.t)}" data-say="${e(f.say)}" data-who="${e(f.who)}" data-home="${f.home}" data-go="${e(f.go)}"`;
  const win = (f, { h = 'h2', tag = 'section', own = false, gap = '' } = {}) => `<${tag} class="fh" id="film" style="--still:url(${file(f, '.webp')})${gap ? ';margin-top:' + gap : ''}" aria-labelledby="film-h"><div class="fh-in">
  <a class="fh-look" href="${own ? file(f, '.mp4') : '/watch/' + f.id}" ${data(f)} aria-label="Play the film ${e(f.t)}, ${long(f.s)}, with sound"><img src="${file(f, '.webp')}" alt="" width="720" height="1280" ${own ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">${PLAY}</a>
  <div class="fh-say"><p class="fh-len">A film, ${long(f.s)}</p><${h} id="film-h">${e(f.q)}</${h}><p>${e(f.line)}</p>
    <div class="fh-acts"><a class="fh-b" href="${own ? file(f, '.mp4') : '/watch/' + f.id}" data-film="1">Watch it</a><button type="button" class="fh-b line" data-send data-id="${f.id}" data-t="${e(f.t)}" data-say="${e(f.say)}">Send it to a friend</button></div><p class="fh-said" role="status"></p>${own ? `<p class="wp-next"><a href="${f.home}?utm_source=film&amp;utm_content=${f.id}">${e(f.go)}</a></p>` : ''}</div>
</div></${tag}>`;
  const css = `<link rel="stylesheet" href="${NEW}watch.css?${V}">`, js = `<script src="${NEW}watch.js?${V}" defer></script>`;
  const dress = (t, where) => { if (t.includes('watch.css')) return t; if (!t.includes('</head>') || !/<\/body>/.test(t)) fail('the frame of ' + where); return t.replace('</head>', () => css + '\n</head>').replace(/<\/body>(?![\s\S]*<\/body>)/, () => js + '\n</body>'); };
  // 1. the shelf
  const card = (c) => `<li><a href="${c.href}"${c.first ? ` data-first="${c.first}"` : ''}><span><img src="${c.still}" alt="" width="720" height="1280" loading="lazy" decoding="async"></span><b>${e(c.q)}</b><small>${c.t === c.q ? '' : e(c.t) + '<br>'}${c.long}</small></a></li>`;
  const mine = (f) => ({ href: '/watch/' + f.id, first: file(f, '-first.mp4'), still: file(f, '.webp'), q: f.q, t: f.t, long: long(f.s) });
  const shelf = (list, h, p, id, k = 'h2') => `<section class="fs" id="${id}" aria-labelledby="${id}-h"><div class="fs-in"><${k} id="${id}-h">${h}</${k}>${p ? `<p>${p}</p>` : ''}<ul>${list.map(card).join('')}</ul></div></section>`;
  const order = [...P.shelf.map((x) => typeof x === 'string' ? (by[x] ? mine(by[x]) : null) : x), ...all.filter((f) => !P.shelf.includes(f.id)).map(mine)].filter(Boolean);
  let films = read('/films.html');
  const foot = films.slice(films.lastIndexOf('<footer'), films.lastIndexOf('</footer>') + 9), top = films.match(/<header class="top">[\s\S]*?<\/header>/)?.[0], fonts = films.match(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]*>/)?.[0];
  if (!foot.includes('follow-us') || !top || !fonts) fail('the frame of /films');
  const line = films.match(/<p class="follow-us said mid">/); if (!line) fail('the end of the list on /films');
  const close = films.indexOf('</section>', line.index); if (close < 0) fail('the list on /films');
  films = films.slice(0, close + 10) + '\n' + shelf(order, 'One question, and a song', 'Short films about the things we ask at night, at work and beside a bed. The people, places and songs are made with artificial intelligence.', 'songs') + films.slice(close + 10);
  const lede = '<p class="lede">Bible healings, told in the words of the Bible.</p>'; if (films.split(lede).length !== 2) fail('the head of /films');
  films = films.replace(lede, () => lede + `<p class="lede fs-down"><a href="#songs">Or a film with one question, and a song</a></p>`);
  // the small counter of the old YouTube line has nothing to count since the line became two buttons
  films = films.replace(/<script>\s*document\.querySelector\('\.film-follow a'\)[\s\S]*?<\/script>\s*/, '');
  write('/films.html', dress(films, '/films'));
  // 2. each film in its place on one main page
  for (const f of all) {
    const p = P.homes[f.id]; if (!p) fail('no place for ' + f.id);
    let t = read(p.page + '.html'); const n = t.split(p.at).length - 1, i = p.last ? t.lastIndexOf(p.at) : t.indexOf(p.at);
    if (i < 0 || (n !== 1 && !p.last)) fail(`the place on ${p.page} (${n})`); if (/id=["']film["']/.test(t)) fail('two films on ' + p.page);
    t = p.after ? t.slice(0, i + p.at.length) + '\n' + win(f, p) + t.slice(i + p.at.length) : t.slice(0, i) + win(f, p) + '\n' + t.slice(i);
    write(p.page + '.html', dress(t, p.page));
  }
  // 3. the page of each film
  mkdirSync(root + 'public/watch', { recursive: true });
  for (const f of all) {
    const url = SITE + '/watch/' + f.id, title = f.q === f.t ? `${f.t} A film, ${long(f.s)}` : `${f.q} A film: ${f.t}`, words = String(get('files/' + f.id + '-v' + f.v + '.vtt')).split('\n\n').slice(1).map((b) => b.split('\n').slice(1).join(' ').trim()).filter(Boolean); if (words.length % 2) words.push(words.splice(-2).join(' '));
    const say = `${f.line} A film, ${long(f.s)}, to watch and to send.`, ld = { '@context': 'https://schema.org', '@type': 'VideoObject', name: f.q === f.t ? f.t : `${f.q} ${f.t}`, description: say, thumbnailUrl: [SITE + file(f, '.webp')], uploadDate: f.up || '2026-12-24T22:00:00+11:00', duration: `PT${Math.floor(f.s / 60)}M${f.s % 60}S`, contentUrl: SITE + file(f, '.mp4'), url };
    const more = order.filter((c) => c.href !== '/watch/' + f.id), at = all.indexOf(f), four = [...more.slice(at), ...more].slice(0, 4);
    write(`/watch/${f.id}.html`, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(title)}</title>
<meta name="description" content="${e(say)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="video.other">
<meta property="og:title" content="${e(f.q)}">
<meta property="og:description" content="${e(say)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${file(f, '-card.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(`A picture from the film, and the question: ${f.q}`)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#13233f">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${fonts}
<link rel="stylesheet" href="/site.css">
<link rel="stylesheet" href="/films/follow-v1/follow.css?1">
${css}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body class="wp">
<a class="skip" href="#main">Skip to the page</a>
<div class="wp-top" style="--still:url(${file(f, '.webp')})">
${top.replace(' aria-current="page"', '')}
<main id="main">
${win(f, { h: 'h1', tag: 'div', own: true })}
</main>
</div>
<section class="wp-words" aria-label="The words of the film">${f.verse ? `<blockquote>“${e(f.verse[0])}”<cite>${e(f.verse[1])}</cite></blockquote>` : ''}${f.from ? `<p>${e(f.from)}</p>` : ''}${f.note ? `<p>${e(f.note)}</p>` : ''}<p>The people, the places and the song are made with artificial intelligence.</p>
<details><summary>Read the words of the film</summary><dl>${words.map((w, i) => i % 2 ? `<dd>${e(w)}</dd>` : `<dt>${e(w)}</dt>`).join('')}</dl></details></section>
<nav class="wp-then" aria-labelledby="then-h"><h2 id="then-h">Where to go from here</h2><p><a class="fh-b" href="${f.home}?utm_source=film&amp;utm_content=${f.id}">${e(f.go)}</a></p><p>${f.then.map(([h, w]) => `<a href="${h}?utm_source=film&amp;utm_content=${f.id}">${e(w)}</a>`).join('')}</p></nav>
${shelf(four, 'What else do people ask?', '', 'more')}
<nav class="wp-all" aria-label="All the films"><a href="/watch">See every film</a></nav>
${foot}
<script src="/site.js" defer></script>
<script src="/films/follow-v1/follow.js?1" defer></script>
${js}
</body>
</html>
`);
  }
  // 4. one page with every film
  const say = 'Every film in one place. Each one asks a question that people ask, and is over in a minute and a half.', wall = [...order, ...P.shop];
  write('/watch.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Which question is yours? Every film</title>
<meta name="description" content="${say}">
<link rel="canonical" href="${SITE}/watch">
<meta property="og:type" content="website">
<meta property="og:title" content="Which question is yours?">
<meta property="og:description" content="${say}">
<meta property="og:url" content="${SITE}/watch">
<meta property="og:image" content="${SITE}${file(all[0], '-card.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A picture from a film, and the question: ${e(all[0].q)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#13233f">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${fonts}
<link rel="stylesheet" href="/site.css">
<link rel="stylesheet" href="/films/follow-v1/follow.css?1">
${css}
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body class="wp wp-every">
<a class="skip" href="#main">Skip to the page</a>
${top.replace(' aria-current="page"', '')}
<main id="main">
${shelf(wall, 'Which question is yours?', 'Every film, in one place. <a href="' + wall[0].href + '" data-any>Choose one for me</a>', 'every', 'h1')}
<nav class="wp-then" aria-labelledby="then-h"><h2 id="then-h">And the oldest stories</h2><p>Bible healings, told in the words of the Bible.</p><p><a class="fh-b" href="/films">See the Bible films</a></p></nav>
<p class="wp-made">The people, the places and the songs in these films are made with artificial intelligence.</p>
</main>
${foot}
<script src="/site.js" defer></script>
<script src="/films/follow-v1/follow.js?1" defer></script>
${js}
</body>
</html>
`);
  write('/sitemap.xml', read('/sitemap.xml').replace('</urlset>', all.map((f) => `  <url><loc>${SITE}/watch/${f.id}</loc></url>\n`).join('') + `  <url><loc>${SITE}/watch</loc></url>\n` + '</urlset>'));
  mkdirSync(root + 'public' + NEW, { recursive: true });
  for (const f of get.all) if (/^files\/|^watch\.(css|js)$/.test(f)) { const id = f.match(/^files\/(.+)-v(\d+)[.-]/); if (!id || !by[id[1]] || by[id[1]].v === id[2]) write(NEW + f.replace('files/', ''), get(f)); }
  console.log(`Watch: ${all.length} films, each with a page and a place, and ${order.length} on the shelf.`);
};
