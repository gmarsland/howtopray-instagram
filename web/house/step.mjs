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
  head = head.replace(/<link rel="stylesheet" href="\/films\/front-v2\/front\.css[^>]*>/, `<link rel="stylesheet" href="${NEW}house.css?4">\n<link rel="preload" as="image" href="${NEW}brick-night.webp">\n<link rel="preload" as="image" href="${NEW}wina-night.webp">`);
  if (!head.includes(NEW + 'house.css') || /front-v2\/front\.|\.lv/.test(head)) fail('the head');
  head = swap(head, '<meta name="theme-color" content="#0d1a2e">', '<meta name="theme-color" content="#0d1a33">').replace(/(og:image" content="[^"]*)front-v2\/share\.jpg/, '$1front-v3/share.jpg').replace(/(og:image:alt" content=")[^"]*/, '$1Somebody you love is sick. A brick house at night, and somebody living behind every window.');

  // 2. what is carried over
  const verses = [...cut('<div id="words">', '</div>\n</section>').matchAll(/<p>[\s\S]*?<\/p>/g)].map((m) => m[0]); if (verses.length !== 4) fail('the prayer has four parts, not ' + verses.length);
  const after = cut('<div class="row"><a class="btn" href="/pray#for-them">', '</div>') + '</div>', nav = cut('<header>', '</header>') + '</header>';
  const plain = (t) => t.replace(/<span class="lv-pic[^"]*">([\s\S]*?)<i class="lv-gleam"><\/i><\/span>/g, '$1');
  const listen = plain(cut('<section class="getfree" id="listen-free"', '<section id="book">')), shop = cut('<section id="shop">', '<section id="tell">');
  let book = plain(cut('<section id="book">', '<section id="shop">'));
  const birthday = old.includes('id="birthday"') ? cut('<section id="birthday"', '</section>').replace(/ style="padding:[^"]*"/, '') + '</section>' : '',
    tell = cut('<section id="tell">', '<section id="more">'), more = cut('<section id="more">', '</section>') + '</section>', foot = cut('<footer>', '</footer>') + '</footer>', scripts = old.slice(old.indexOf('<script>\n// where this visitor came from'));
  if (!scripts.includes('sessionStorage') || !scripts.includes('</html>')) fail('the scripts at the foot');

  // from the panel of 24 December (plan/website/panel): Chapter One to read, and the author's own answer to the person who doubts, word for word from the book
  book = swap(book, '    <p>There is also a hardcover', `    <p><a class="btn line" href="/read?utm_source=front">Read Chapter One free</a></p>\n    <p>There is also a hardcover`);
  book = swap(book, '    <p class="small">Prices on Amazon.com.', `    <h3>What if nothing happens?</h3>
    <blockquote><p>There will be times when you do everything you know to do and still do not see the healing you prayed for.</p><p>I will not pretend to have every answer.</p></blockquote>
    <p>Chapter Thirteen is for that day. <a href="/pray#not-yet">Read some of it here</a>.</p>
    <p class="small">Prices on Amazon.com.`);
  // the film of the book: film.json holds null until there is one, then { "src": "...", "poster": "...", "captions": "...", "say": "90 seconds" }
  const reel = JSON.parse(String(get('film.json')));
  const play = (f, count, what) => `<button type="button" class="btn quiet" data-reel="${count}" data-what="${what}" data-src="${f.src}" data-poster="${f.poster}" data-captions="${f.captions}"${f.next ? ` data-next="${f.next}" data-nextsay="${f.nextSay}"` : ''}><svg viewBox="0 0 24 24" width="18" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg><span>Watch the film, ${f.say}</span></button>`;
  const watch = reel ? play(reel, 'Front: film of the book', 'The film of the book') : '';
  // and its own house front, before the book: the poster moves when you point at it, or when it reaches the middle of a phone
  const bill = reel ? `<section id="bill"><button type="button" class="bill" data-play data-with="watch" tabindex="-1" aria-hidden="true"><span class="film"><video data-src="${reel.first}" data-poster="${reel.poster}" muted playsinline loop preload="none" tabindex="-1"></video></span><i><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg></i></button><div><h2>${reel.asks}</h2><p class="so">${reel.answers}</p>${play(reel, 'Front: film of the book, beside the book', 'The film of the book').replace('btn quiet', 'btn')}<p class="small">Music and singing, and every word is on the picture. The pictures are made with AI.</p></div></section>` : '';
  // the course: course.json holds null until its checkout is open, then { "title", "text": [..], "price", "until": "2027-01-01T..", "after", "button", "buttonAfter", "href", "small", "smallAfter", "picture", "film": null or as above }
  // "price", "button" and "small" are shown until that moment, "after", "buttonAfter" and "smallAfter" from then on, by the visitor's own clock; the checkout page has the last word on the price
  const c = JSON.parse(String(get('course.json')));
  const course = c ? `<section id="course"><div><h2>${c.title}</h2>${c.text.map((t) => `<p>${t}</p>`).join('')}<p class="price" data-until="${c.until}" data-after="${c.after}">${c.price}</p><div class="row"><a class="btn" href="${c.href}" data-until="${c.until}" data-after="${c.buttonAfter}">${c.button}</a>${c.film ? play(c.film, 'Front: film of the course', 'The film of the course') : ''}</div><p class="small" data-until="${c.until}" data-after="${c.smallAfter}">${c.small}</p></div>${c.picture ? `<img src="${c.picture}" alt="" loading="lazy" decoding="async">` : ''}</section>` : '';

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
    <div class="under"><button class="btn" form="nameform" id="light" data-say="Put a light on for them">Put a light on for them</button>${watch}<p>Their name stays on this page. It is not sent or saved.</p><p class="me"><a href="/pray?utm_source=front#me">I am the one who is sick</a></p><p id="told" class="heard" role="status"></p></div>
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
${birthday && `<div class="front stone">${birthday}</div>\n`}${bill && `<div class="front stone">${bill}</div>\n`}<div class="front">${book}</div>
${course && `<div class="front stone">${course}</div>\n`}<div class="front${course ? '' : ' stone'}">${listen}</div>
<div class="front${course ? ' stone' : ''}">${shop}</div>
<div class="end">
${tell}${more}
</div>
</div>
${foot}
</div>
${reel || c?.film ? `<div id="reel" role="dialog" aria-modal="true" hidden><p>Pictures made with AI.</p><video playsinline controls preload="none"></video><button id="roll" class="btn" hidden><svg viewBox="0 0 24 24" width="22" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg><span>Play, with sound</span></button><div id="after" hidden><a class="btn" href="#book"></a><button class="btn quiet" id="pass">Send this film</button><p role="status"></p></div><button id="unreel" aria-label="Close the film"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>\n` : ''}<div id="say" role="dialog" aria-modal="true" aria-label="Inside one window" hidden>
  <div id="film"><video muted playsinline loop preload="none"></video></div>
  <div class="then"><p class="asked"></p><p id="line"></p><div class="row"><a id="door" class="btn" href="#" rel="noopener"></a><button id="next" class="btn quiet">Next window</button></div></div>
  <button id="mute" aria-pressed="false" data-sound><i></i><span>Music off</span></button>
  <button id="close" aria-label="Close, and go back to the house"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
</div>
</main>
<script src="${NEW}house.js?5"></script>
${scripts}`;
  if (/lv-|front-v2\/front\.|\{\{/.test(page)) fail('something of the page before is left: ' + page.match(/.{30}(lv-|front-v2\/front\.|\{\{).{30}/)?.[0]);
  for (const id of ['pray', 'start', 'listen-free', 'book', 'shop', 'tell', 'more', 'name', 'words', 'christmas', 'birthday']) if (page.split(` id="${id}"`).length !== 2 && old.includes(` id="${id}"`)) fail('no place called #' + id);
  writeFileSync(root + PAGE, page);
  for (const f of get.all) if (!['people.json', 'film.json', 'course.json', 'step.mjs'].includes(f)) { const to = root + 'public' + NEW + f; mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, get(f)); }
  console.log(`House: the front page, ${get.all.length} files.`);
}
