// 24 December 2026: the prayer page as a room at night (web/room in gmarsland/howtopray-instagram).
// Every word, link and script of the page is carried over as it stands. To put the page before it back: take this step out of patch-last.mjs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const fail = (m) => { console.error('Room: ' + m); process.exit(1); };
const NEW = '/films/pray-v1/', PAGE = 'public/pray.html', V = '1';
export default function build(get, root = '') {          // get(path): one file of web/room, already checked; get.all: every file
  let t = readFileSync(root + PAGE, 'utf8');
  const once = (a) => { if (t.split(a).length !== 2) fail('expected once: ' + a.slice(0, 90)); return a; };
  const swap = (a, b) => { t = t.replace(once(a), () => b); };
  const words = (x) => x.replace(/<(style|script)[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(), before = words(t);
  // the small town under the title makes way for the room
  t = t.replace(/<style>\.lv[\s\S]*?<\/style>\n?/, '').replace(/<script src="\/living\/[^>]*><\/script>\n?/, '').replace(/<div class="lv-ground"[\s\S]*?<\/header>/, '</header>');
  const head = t.match(/<header class='band pn-top[^']*' id='pray'><div class='wrap'>(<h1>.*?<\/h1>)(<p class='pn-lede'>.*?<\/p>)(<p class='care'>.*?<\/p>)?(<h2 class='pn-q'.*?<\/h2><div class='pn-choose'.*?<\/div>)<\/div><\/header>\s*<main>/s) || fail('the top of the page');
  const w = (id, n) => `<div class="w w${n}" data-id="${id}"><i class="glow"></i><span><img src="/films/front-v3/${id ? 'w/' + id : 'room-lit'}.webp" alt="" loading="lazy" decoding="async">${id && '<video muted playsinline loop preload="none" tabindex="-1"></video>'}</span><i class="fr"></i><i class="fr"></i><i class="fr day"></i></div>`;
  const room = (l, c, p) => `<img class="${c}" src="${NEW}room-${l}-1600.webp" srcset="${NEW}room-${l}-1600.webp 1600w, ${NEW}room-${l}-2400.webp 2400w" sizes="(max-width: 860px) 200vw, 112vw" width="2400" height="1350" alt="" decoding="async" fetchpriority="${p}">`;
  const day = '<i class="day"></i>';
  swap(head[0], `<main>
<div class="room"><i class="wallday"></i>
<div class="scene" aria-hidden="true"><div class="pane"><i class="wallday"></i><div class="box">
  <div class="view">${day}<i class="stars"></i><i class="bricks">${day}</i><i class="top">${day}</i>${w('candle', 1)}${w('', 2)}${w('greeting', 3)}${w('listen', 4)}<i class="glass"></i></div>
  ${room('night', 'dark', 'high')}${room('lit', 'lit', 'low')}${room('morning', 'dayroom', 'low')}
  <div class="trace"></div><div class="bird">${['sit', 'look', 'fly'].map((b) => `<img class="${b}" src="${NEW}bird-${b}.webp" alt="" width="210" height="182" loading="lazy">`).join('')}</div>
</div></div></div>
<header class='band pn-top' id='pray'><div class='wrap'>${head[1]}${head[4]}${head[2]}${head[3] || ''}<p id="heard" class="heard" role="status"></p></div></header>`);
  swap("<section class='band sendband'", "</div>\n<section class='band sendband'");
  swap("<div class='sitebar'>", "<div class='sitebar' role='banner'>");
  swap('</head>', `<link rel="preload" as="image" href="${NEW}room-night-1600.webp" imagesrcset="${NEW}room-night-1600.webp 1600w, ${NEW}room-night-2400.webp 2400w" imagesizes="(max-width: 860px) 200vw, 112vw">\n<link rel="stylesheet" href="${NEW}room.css?${V}">\n<meta name="theme-color" content="#0b142b">\n</head>`);
  swap('</body>', `<script src="${NEW}room.js?${V}"></script>\n</body>`);
  const sorted = (x) => x.split(' ').sort().join(' '); if (sorted(words(t)) !== sorted(before)) fail('a word of the page was lost or added');
  if (/class="lv-|lv-dawn/.test(t)) fail('something of the small town is left');
  for (const id of ['me', 'them', 'for-you', 'for-them', 'scriptures', 'not-yet', 'book']) if (t.split(`id='${id}'`).length !== 2) fail('no place called #' + id);
  writeFileSync(root + PAGE, t);
  for (const f of get.all) if (f !== 'step.mjs') { const to = root + 'public' + NEW + f; mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, get(f)); }
  console.log(`Room: the prayer page, ${get.all.length} files.`);
}
