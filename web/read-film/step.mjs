// The film of the opening book on /read (web/read-film in gmarsland/howtopray-instagram). It takes the place of the room and of the drawn book at the head of the page; read.js goes on doing everything else.
// The film was drawn in Blender from the real hardcover, its real first pages and the room of /read: maker/ has the scripts. No generated pictures.
// Run it after every other step that writes public/read.html. To go back: take this step out.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const NEW = '/films/read-film-v1/', V = '1';
const fail = (m) => { console.error('Read film: ' + m); process.exit(1); };
export default (get, root = './') => {
  const page = `${root}public/read.html`; let t = readFileSync(page, 'utf8');
  const cut = (a, b) => { const i = t.indexOf(a), k = t.indexOf(b, i); if (i < 0 || k < 0 || t.indexOf(a, i + 1) > 0) fail('the place ' + a); return [i, k]; };
  const pic = (c, n, later) => { const s = later ? 'data-srcset' : 'srcset', u = later ? 'data-src' : 'src'; return `<picture class="${c}">${c === 'rf-night' ? `<source media="(prefers-reduced-motion: reduce) and (min-width:1000px)" srcset="${NEW}wide-open.webp"><source media="(prefers-reduced-motion: reduce)" srcset="${NEW}tall-open.webp">` : ''}<source media="(min-width:1000px)" ${s}="${NEW}wide-${n}.webp"><img ${u}="${NEW}tall-${n}.webp" alt="" width="900" height="1600" decoding="async"${c === 'rf-night' ? ' fetchpriority="high"' : ''}></picture>`; };
  const [a, b] = cut('<div class="bk-room"', '<section class="bk-head"');
  t = t.slice(0, a) + `<div class="bk-room" aria-hidden="true"><div class="rf">${pic('rf-night', 'night')}<noscript><picture><source media="(min-width:1000px)" srcset="${NEW}wide-open.webp"><img src="${NEW}tall-open.webp" alt="" width="900" height="1600"></picture></noscript>${pic('rf-lit', 'lit', 1)}${pic('rf-open', 'open', 1)}${pic('rf-day', 'morning', 1)}</div></div>\n` + t.slice(b);
  const [h, i] = cut('<div class="bk-hold"', '</section>'); t = t.slice(0, h) + t.slice(i);
  const m = t.indexOf('</main>'); if (m < 0) fail('the end of the page');
  t = t.slice(0, m) + `<div class="rf-end" aria-hidden="true"><img src="${NEW}tall-morning.webp" alt="" width="900" height="1600" loading="lazy" decoding="async"></div>\n` + t.slice(m);
  if (t.split('</head>').length !== 2) fail('the head');
  t = t.replace(/<link[^>]*rel="preload"[^>]*pray-v1\/room-[^>]*>\s*/g, '').replace('</head>', () => `<link rel="preload" as="image" href="${NEW}tall-night.webp" media="(max-width:999px)"><link rel="preload" as="image" href="${NEW}wide-night.webp" media="(min-width:1000px)">\n<link rel="stylesheet" href="${NEW}read-film.css?${V}">\n</head>`).replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script src="${NEW}read-film.js?${V}" defer></script>\n</body>`);
  writeFileSync(page, t); mkdirSync(root + 'public' + NEW, { recursive: true });
  for (const f of ['read-film.css', 'read-film.js', ...['wide', 'tall'].flatMap((s) => [`book-${s}-v1.mp4`, ...['night', 'lit', 'open', 'morning'].map((x) => `${s}-${x}.webp`)])]) writeFileSync(root + 'public' + NEW + f, get('files/' + f));
  console.log('Read film: the book opens on /read.');
};
