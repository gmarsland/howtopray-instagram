// 24 December 2026: the front page as one house, one night, until morning (web/house in gmarsland/howtopray-instagram).
// Runs last. It rebuilds the front page that the steps before it made: the head, the words of the prayer, the free audiobook, the book, the clothes,
// the links and the foot of the page are carried over as they stand, so a later change to any of them is kept.
// To put the page before it back: take this step out of patch-last.mjs. Nothing else changes.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const fail = (m) => { console.error('House: ' + m); process.exit(1); };
const NEW = '/films/front-v3/', PAGE = 'public/index.html';

export default function build(get, root = '') {          // get(path): one file of web/house, already checked; get.all: every file
  const old = readFileSync(root + PAGE, 'utf8'), people = JSON.parse(String(get('people.json')));
  const cut = (a, b, from = old) => { const i = from.indexOf(a), j = from.indexOf(b, i + a.length); if (i < 0 || j < 0 || from.indexOf(a, i + 1) >= 0) fail('expected once: ' + a); return from.slice(i, j); };
  const swap = (t, find, put) => { if (t.split(find).length !== 2) fail('expected once: ' + find.slice(0, 80)); return t.replace(find, () => put); };

  // 1. the head: as it is, with the style of the house in place of the wall and the small town
  let head = cut('<head>', '<body>');
  head = head.replace(/<link rel="preload"[^>]*>\n?/g, '').replace(/<noscript>[\s\S]*?<\/noscript>\n?/, '').replace(/<style>\.lv[\s\S]*?<\/style>\n?/, '').replace(/<script src="\/living\/[^>]*><\/script>\n?/, '');
  head = head.replace(/<link rel="stylesheet" href="\/films\/front-v2\/front\.css[^>]*>/, `<link rel="stylesheet" href="${NEW}house.css?1">\n<link rel="preload" as="image" href="${NEW}brick-night.webp">\n<link rel="preload" as="image" href="${NEW}wina-night.webp">`);
  if (!head.includes(NEW + 'house.css') || /front-v2\/front\.|\.lv/.test(head)) fail('the head');
  head = swap(head, '<meta name="theme-color" content="#0d1a2e">', '<meta name="theme-color" content="#0d1a33">').replace(/(og:image" content="[^"]*)front-v2\/share\.jpg/, '$1front-v3/share.jpg').replace(/(og:image:alt" content=")[^"]*/, '$1Somebody you love is sick. A brick house at night, and somebody living behind every window.');

  // 2. what is carried over
  const verses = [...cut('<div id="words">', '</div>\n</section>').matchAll(/<p>[\s\S]*?<\/p>/g)].map((m) => m[0]); if (verses.length !== 4) fail('the prayer has four parts, not ' + verses.length);
  const after = cut('<div class="row"><a class="btn" href="/pray#for-them">', '</div>') + '</div>', nav = cut('<header>', '</header>') + '</header>';
  const plain = (t) => t.replace(/<span class="lv-pic[^"]*">([\s\S]*?)<i class="lv-gleam"><\/i><\/span>/g, '$1');
  const listen = plain(cut('<section class="getfree" id="listen-free"', '<section id="book">')), book = plain(cut('<section id="book">', '<section id="shop">')), shop = cut('<section id="shop">', '<section id="tell">');
  const birthday = old.includes('id="birthday"') ? cut('<section id="birthday"', '</section>').replace(/ style="padding:[^"]*"/, '') + '</section>' : '',
    tell = cut('<section id="tell">', '<section id="more">'), more = cut('<section id="more">', '</section>') + '</section>', foot = cut('<footer>', '</footer>') + '</footer>', scripts = old.slice(old.indexOf('<script>\n// where this visitor came from'));
  if (!scripts.includes('sessionStorage') || !scripts.includes('</html>')) fail('the scripts at the foot');

  // 3. the pieces of the house
  const day = '<i class="day"></i>', frame = `<i class="fr"></i><i class="fr"></i><i class="fr day"></i>`;
  const room = (id, first) => `<i class="glow"></i><span class="in"><img src="${NEW}w/${id}.webp" alt="" width="480" height="768"${first ? '' : ' loading="lazy"'} decoding="async"><video muted playsinline loop preload="none" tabindex="-1"></video></span>${frame}`;
  const win = (id, kind = '', on = false) => { const [q, a] = people[id] || fail('nobody called ' + id); return `<button type="button" class="win ${kind}${on ? ' on' : ''}" data-id="${id}" aria-label="${q} ${a} Open this window.">${room(id, on)}</button>`; };
  const still = (id, kind = '') => `<div class="win ${kind}" data-id="${id}" aria-hidden="true">${room(id)}</div>`;
  const stars = `<svg class="stars" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true" fill="#e9efff">${Array.from({ length: 90 }, (_, i) => { const r = (n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); }; return `<circle cx="${(r(1) * 1440).toFixed(0)}" cy="${(r(2) * 300).toFixed(0)}" r="${(.4 + r(3) ** 4 * 1.1).toFixed(2)}" opacity="${(.25 + r(4) * .6).toFixed(2)}"/>`; }).join('')}</svg>`;

  const theirs = `<div class="win a" id="theirs"><i class="glow"></i><span class="in"><img src="${NEW}room-night.webp" alt="" width="551" height="874"><img src="${NEW}room-lit.webp" alt="" width="551" height="874"><img class="day" src="${NEW}room-morning.webp" alt="" width="551" height="874" loading="lazy"><i class="mist"></i></span>${frame}
      <form id="nameform"><label for="name">Who is it?</label><input id="name" type="text" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="24" placeholder="Their name" enterkeyhint="done"></form><i class="box flowers">${day}</i></div>`;
  const verse = (p, a, b) => `<div class="verse">\n    <div class="pair">${still(a, 'b')}${still(b, 'b')}</div>\n    ${p}\n  </div>`;

  const page = `<!DOCTYPE html>
<html lang="en" data-own>
${head}<body>
<a class="skip" href="#pray">Skip to the prayer</a>
<main>
<section id="house" aria-label="A house at night, with somebody behind every window">
  <div class="air" aria-hidden="true">${day}${stars}</div>
  <div class="sky">
    ${nav}
  </div>
  <h1>Somebody you love is&nbsp;sick.</h1>
  <div class="roof" aria-hidden="true">${day}</div>
  <div class="wall first">
    <div class="brick" aria-hidden="true">${day}</div>
    <div class="row1">${win('podcast', 'b', true)}${theirs}${win('stage', 'b', true)}</div>
    <div class="under"><button class="btn" form="nameform" id="light" data-say="Put a light on for them">Put a light on for them</button><p>Their name stays on this page. It is not sent or saved.</p></div>
    <p class="tip">Behind every window is somebody. <span class="touch">Touch one.</span><span class="point">Press one.</span></p>
    <div class="pair">${win('candle', 'a', true)}${win('prayer', 'a', true)}${win('listen', 'b', true)}${win('greeting', 'b', true)}${win('arcade', 'b wide', true)}</div>
  </div>
</section>

<div id="below">
<section id="pray" aria-label="The prayer">
  <div class="brick" aria-hidden="true">${day}</div><i class="dawn" aria-hidden="true"></i>
  <div class="band" aria-hidden="true">${day}</div>
  <div id="words">
  ${verse(verses[0], 'book', 'bumper')}
  ${verse(verses[1], 'pottery', 'bench')}
  ${verse(verses[2], 'roses', 'bounce')}
  ${verse(verses[3], 'balls', 'falls')}
  <div class="row" id="amen">${after.slice(after.indexOf('>') + 1)}
  </div>
  <div class="band" aria-hidden="true">${day}</div>
</section>

<div class="street">
<span id="start"></span>
${birthday && `<div class="front stone">${birthday}</div>\n`}<div class="front">${listen}</div>
<div class="front stone">${book}</div>
<div class="front">${shop}</div>
<div class="end">
${tell}${more}
</div>
</div>
${foot}
</div>
<div id="say" role="dialog" aria-modal="true" aria-label="Inside one window" hidden>
  <div id="film"><video muted playsinline loop preload="none"></video></div>
  <div class="then"><p class="asked"></p><p id="line"></p><div class="row"><a id="door" class="btn" href="#" rel="noopener"></a><button id="next" class="btn quiet">Next window</button></div></div>
  <button id="mute" aria-pressed="false" data-sound><i></i><span>Music off</span></button>
  <button id="close" aria-label="Close, and go back to the house"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
</div>
</main>
<script src="${NEW}house.js?1"></script>
${scripts}`;
  if (/lv-|front-v2\/front\.|\{\{/.test(page)) fail('something of the page before is left: ' + page.match(/.{30}(lv-|front-v2\/front\.|\{\{).{30}/)?.[0]);
  for (const id of ['pray', 'start', 'listen-free', 'book', 'shop', 'tell', 'more', 'name', 'words', 'christmas', 'birthday']) if (page.split(` id="${id}"`).length !== 2 && old.includes(` id="${id}"`)) fail('no place called #' + id);
  writeFileSync(root + PAGE, page);
  for (const f of get.all) if (!['people.json', 'step.mjs'].includes(f)) { const to = root + 'public' + NEW + f; mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, get(f)); }
  console.log(`House: the front page, ${get.all.length} files.`);
}
