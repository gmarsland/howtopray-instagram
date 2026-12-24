// 25 December 2026: every page to the standard of the front page (Graham, 24 December: "fix anything that doesn't meet that standard").
// Part one: /read, /wear, /give, /prayed, /free-copy, and the times of the chapters on /free. Words, links, forms and scripts stay; a changed word is named below.
// To put the pages before it back: leave this step out. It runs after all others.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const fail = (m) => { console.error('Best: ' + m); process.exit(1); };
const NEW = '/films/best-v1/', H = '/films/front-v3/', S = '/films/street-v1/', R = '/films/pray-v1/', V = '1';
const words = (x) => x.replace(/<(style|script)[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const fr = '<i class="s-fr"></i><i class="s-fr"></i>', glow = '<i class="s-glow"></i>', band = '<div class="s-band" aria-hidden="true"></div>';
const win = (id, at, { kind = 'b', cls = '', more = '' } = {}) => `<div class="s-w ${kind}${cls && ' ' + cls}"${id === 'lamp' ? '' : ` data-id="${id}"`}${at === null ? '' : ` data-on="${at}"`} aria-hidden="true">${glow}<span class="s-in"><img src="${H}${id === 'lamp' ? 'room-lit' : 'w/' + id}.webp" alt="" decoding="async">${id === 'lamp' ? '' : '<video muted playsinline loop preload="none" tabindex="-1"></video>'}</span>${fr}${more}</div>`;
const their = (cls = '') => `<div class="s-w a s-their${cls && ' ' + cls}" aria-hidden="true">${glow}<span class="s-in"><img src="${H}room-night.webp" alt="" width="551" height="874"><img src="${H}room-lit.webp" alt="" width="551" height="874"></span>${fr}</div>`;
const row = (...w) => `<div class="s-row">${w.join('')}</div>`;

export default (get, root = '') => {
  const page = (name, change, plus = '', minus = '') => {
    const file = `${root}public/${name}.html`; let t = readFileSync(file, 'utf8'); const before = words(t);
    const swap = (a, b) => { if (t.split(a).length !== 2) fail(`expected once on /${name}: ${a.slice(0, 90)}`); t = t.replace(a, () => b); };
    change(swap, () => t);
    const sort = (x) => x.split(' ').filter(Boolean).sort().join(' '), want = sort(before + ' ' + plus), have = sort(words(t) + ' ' + minus);
    if (want !== have) { const a = want.split(' '), b = have.split(' '); for (const x of [...b]) { const i = a.indexOf(x); if (i >= 0) { a.splice(i, 1); b.splice(b.indexOf(x), 1); } } fail(`the words of /${name}: lost "${a.join(' ')}", new "${b.join(' ')}"`); }
    writeFileSync(file, t);
  };
  const dress = (swap, css, js, pre = H + 'brick-night.webp') => { swap('</head>', `<link rel="preload" as="image" href="${pre}">\n${css.map((x) => `<link rel="stylesheet" href="${x}">`).join('\n')}\n<meta name="theme-color" content="#0b142b">\n</head>`); swap('</body>', js.map((x) => `<script src="${x}"${/read/.test(x) ? ' defer' : ''}></script>`).join('\n') + '\n</body>'); };
  const street = (swap) => dress(swap, [S + 'street.css?2', NEW + 'best.css?' + V], [S + 'street.js?2', NEW + 'best.js?' + V]);
  // the head of a page moves onto the street
  const head = (swap, t, open, kind, scene) => { const at = t.indexOf(open); if (at < 0) fail('no head: ' + open); const was = t.slice(at, t.indexOf('</section>', at) + 10); swap(was, was.replace(open, `<section class="pagehead st ${kind}">`).replace(/<\/section>$/, () => scene + band + '</section>')); };

  // 1. the first pages of the book
  const pays = '<p style="font:italic 1.15rem/1.4 Gelasio,Georgia,serif;text-wrap:balance;margin:.7rem 0 .4rem">Who pays for it? Jesus. He paid for it all.</p>';
  const tri = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3l15 9-15 9z"/></svg>';
  const ext = 'A Word Before We Begin The Key to Prayer One Monday morning, my phone buzzed with a text from my friend Brian.';
  page('read', (swap, now) => {
    swap('<main id="main" class="band"><div class="wrap narrow">\n  <div class="stack">\n    <h1 class="vh">Free sample: A Word Before We Begin and Chapter One</h1>', `<main id="main" class="bk">
<div class="bk-room" aria-hidden="true"><div class="bk-box"><div class="bk-sky"><i class="st1"></i><i class="dawn"></i><i class="sun"></i><svg viewBox="0 0 300 70" preserveAspectRatio="none"><path fill="#0a1226" d="M0 70V34l26-14 26 14v8h18V28h12v14h20l24-20 28 20v6h22V30l32-16 32 16v14h16V32h10v12l34-10v36z"/><path fill="#ffc976" d="M20 44h7v9h-7zM128 46h7v9h-7zM219 38h8v10h-8z"/></svg></div>
<img src="${R}room-night-1600.webp" srcset="${R}room-night-1600.webp 1600w, ${R}room-night-2400.webp 2400w" sizes="max(100vw, 178vh)" width="1600" height="900" alt=""><img class="bk-lit" src="${R}room-lit-1600.webp" srcset="${R}room-lit-1600.webp 1600w, ${R}room-lit-2400.webp 2400w" sizes="max(100vw, 178vh)" width="1600" height="900" alt=""><img class="bk-day" src="${R}room-morning-1600.webp" srcset="${R}room-morning-1600.webp 1600w, ${R}room-morning-2400.webp 2400w" sizes="max(100vw, 178vh)" width="1600" height="900" alt="" fetchpriority="low"></div></div>
<section class="bk-head" aria-labelledby="bk-h"><p class="bk-k">Free sample</p><h1 id="bk-h">Read the first chapter, free</h1>
  <p class="bk-pays">Who pays for it? Jesus. He paid for it all.</p>
  <p class="bk-acts"><a class="btn" href="#word" data-open>Open the book</a><button type="button" class="btn line" data-hear data-first="Hear Graham read it" data-on="Go on listening" data-stop="Pause the reading" hidden>${tri}<span>Hear Graham read it</span></button></p>
  <div class="bk-hold" aria-hidden="true"><div class="bk-book"><i class="bk-back"></i><div class="bk-leaf"><b>A Word Before We Begin</b><em>The Key to Prayer</em><span>One Monday morning, my phone buzzed with a text from my friend Brian.</span></div><div class="bk-cover"><img src="/books/paperback.jpg" width="400" height="600" alt="" fetchpriority="high"><i></i></div></div></div>
</section>
<div class="bk-paper">
  <div class="stack">`);
    swap(pays, ''); swap('<section id="word" aria-labelledby="word-h">', '<section id="word" aria-labelledby="word-h" tabindex="-1">');
    swap('Hear these pages read by the author.</a></p>\n  </aside>\n</div><section class="fh"', 'Hear these pages read by the author.</a></p>\n  </aside>\n</div>\n</main><section class="fh"');
    const t = now(), i = t.indexOf('</section>\n</main>', t.indexOf('<section class="fh"')); if (i < 0) fail('the end of /read'); const tail = t.slice(i, i + 18); swap(tail, '</section>');
    swap('<div class="dock"', `<div class="bk-bar" role="region" aria-label="Graham reads" hidden><i class="bk-line"></i><button type="button" class="bk-back2" hidden>Find the place</button><div><button type="button" class="play" aria-label="Pause"><svg class="g" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3l15 9-15 9z"/></svg><svg class="p" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg></button><p data-gap="The Word at Work, from the book" data-no="The recording does not play just now. The words are all here."></p><button type="button" data-again aria-label="Back 15 seconds">15 s back</button></div></div>\n<div class="dock"`);
    dress(swap, [NEW + 'read.css?' + V], [NEW + 'read.js?' + V], R + 'room-lit-1600.webp');
  }, 'Free sample Read the first chapter, free Open the book Hear Graham read it Find the place 15 s back ' + ext, 'Free sample: A Word Before We Begin and Chapter One');

  // 2. the page behind the code on the clothes
  page('wear', (swap, now) => {
    head(swap, now(), '<section class="pagehead">', 'b-wear', row(win('arcade', 300), win('lamp', 1700)));
    swap('aria-labelledby="tell-h"><div class="wrap narrow">', 'aria-labelledby="tell-h"><div class="wrap narrow">'); const t = now(), a = t.indexOf('<section class="wr-tell"'), was = t.slice(a, t.indexOf('</section>', a) + 10);
    swap(was, was.replace(/<\/section>$/, () => row(win('roses', null)) + band + '</section>')); street(swap);
  });

  // 3. one for you, and one for them
  const leaf = '<span class="b-page"><i></i><i></i><img src="/books/paperback.jpg" alt=""></span>';
  page('give', (swap, now) => {
    swap('  <div class="pair two" aria-hidden="true"><img src="/books/paperback.jpg" width="400" height="600" alt=""><img src="/books/paperback.jpg" width="400" height="600" alt=""></div>\n', '');
    head(swap, now(), '<section class="band">', 'b-pair', row(win('lamp', 1100, { more: leaf }), win('greeting', 1100))); street(swap);
  });

  // 4. did you pray?
  page('prayed', (swap, now) => { head(swap, now(), '<section class="band">', 'b-asked', row(win('candle', null, { cls: 'b-n1' }), their(), win('pottery', null, { cls: 'b-n2' }))); street(swap); });

  // 5. the free copy
  page('free-copy', (swap, now) => {
    head(swap, now(), '<section class="free-hero">', 'st-side', row(win('bench', 2600), win('listen', 300, { cls: 's-main' }), win('book', 3600)));
    swap('<section class="band"><div class="wrap narrow stack-lg">\n    <form class="signup"', '<section class="band b-form"><div class="wrap narrow stack-lg">\n    <form class="signup light"'); street(swap);
  });

  // 6. /free: the chapters began more than a minute too late since the reading of the copyright page was taken out of the recording
  page('free', (swap) => { swap('data-t="119"', 'data-t="38.6"'); swap('data-t="726"', 'data-t="628.4"'); });

  // 7. the quizzes: one question at a time, and a window for each
  const small = (n) => `<div class="q-wall" aria-hidden="true"><div class="q-wins">${'<i><b></b><b></b></i>'.repeat(n)}</div>${band.replace(' aria-hidden="true"', '')}</div>`;
  for (const q of ['finish-the-promise', 'true-or-not-quite', 'what-did-he-promise', 'what-happened-next', 'what-would-you-say', 'where-am-i-today', 'which-promise', 'who-met-jesus']) page('quiz-' + q, (swap, now) => {
    const n = now().split("<fieldset class='q'>").length - 1; if (n < 5) fail('the questions of ' + q);
    swap("<section class='ph'>", "<section class='ph st q-head'>"); swap("<section class='band'><div class='wrap narrow stack quiz'>", `<section class='band q-sec'>${small(n)}<div class='wrap narrow stack quiz'>`);
    dress(swap, [S + 'street.css?2', NEW + 'quiz.css?' + V], [NEW + 'quiz.js?' + V]);
  });

  // 8. send a prayer: choose who, write a name, one letter
  page('send', (swap) => { swap('</head>', `<link rel="stylesheet" href="${NEW}send.css?${V}">\n</head>`); swap('</body>', `<script src="${NEW}send.js?${V}"></script>\n</body>`); });

  // 9. the church kit: forty windows, and this Sunday first
  page('church/kit', (swap, now) => {
    const forty = `<div class="s-forty" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<a href="/40/${i + 1}" tabindex="-1" data-on="${700 + i * 110}"><i></i><i></i></a>`).join('')}</div>`;
    swap('Free, for every church.</p>\n</div></section>', 'Free, for every church.</p>\n  <p class="acts"><a class="btn" href="#sunday">This Sunday, in ten minutes</a> <a class="btn line" href="#healing-sunday">Healing Sunday</a></p>\n</div></section>');
    swap('<h2>Healing Sunday</h2>', '<h2 id="healing-sunday">Healing Sunday</h2>'); head(swap, now(), '<section class="pagehead">', 'st-forty', forty); street(swap);
  }, 'This Sunday, in ten minutes Healing Sunday');

  // 10. all the films, in the order of the questions people ask
  const groups = [['What is this?', ['https://jesusisthehealer.shop/somebody-told-me']], ['Is it for me?', ['/watch/downhill', '/watch/still-awake']], ['Is it not too late?', ['/the-app#top', 'https://jesusisthehealer.shop/impossible']],
    ['How do I start?', ['/watch/five-questions', '/watch/what-do-i-bring', '/watch/how-do-i-pray-for-them', '/watch/one-two-three-pray', '/watch/ask-him-now', '/the-app#how']], ['Who pays for it?', ['/watch/who-pays']], ['Where do I learn more?', ['/#film', '/watch/press-play', '/course#film']], ['Can I just sing?', ['/watch/rise-up', '/watch/thats-just-like-you']], ['Christmas, and a new year', ['/watch/what-will-you-get-him', '/watch/a-new-year']]];
  page('watch', (swap, now) => {
    const ul = now().match(/<ul>(<li><a href="[\s\S]*?)<\/ul>/) || fail('the films on /watch'), li = new Map([...ul[1].matchAll(/<li><a href="([^"]*)"[\s\S]*?<\/li>/g)].map((m) => [m[1], m[0]])), put = [];
    const out = groups.map(([q, list]) => { const got = list.filter((h) => li.has(h)); got.forEach((h) => put.push(h)); return got.length ? `<div class="w-q"><h2>${q}</h2><ul>${got.map((h) => li.get(h)).join('')}</ul></div>` : ''; }).join(''), left = [...li.keys()].filter((h) => !put.includes(h));
    swap(ul[0], out + (left.length ? `<div class="w-q"><h2>And another question</h2><ul>${left.map((h) => li.get(h)).join('')}</ul></div>` : ''));
    swap('</head>', `<link rel="stylesheet" href="${NEW}films.css?${V}">\n</head>`);
  }, groups.map((g) => g[0]).join(' '));

  // 11. where are you today, and all the quizzes: every choice is a window in the wall
  for (const p of ['start', 'quizzes']) page(p, (swap, now) => {
    swap("<section class='ph st '>", "<section class='ph st w-head'>"); swap("<section class='band'><div class='wrap narrow stack'>", "<section class='band w-wall'><div class='wrap narrow stack'>");
    const ul = now().match(/<ul class='doors'>[\s\S]*?<\/ul>/)[0]; swap(ul, ul.replace(/(<li><a [^>]*>)/g, '$1<i class="w-i" aria-hidden="true"><i></i><i></i></i>'));
    swap('</head>', `<link rel="stylesheet" href="${NEW}wall.css?${V}">\n</head>`); swap('</body>', `<script src="${NEW}wall.js?${V}"></script>\n</body>`);
  });

  // 12. the Bible verses, slowly, one at a time
  page('healing-scriptures', (swap) => { swap('<p><a class="btn gold" href="/pray">Pray now</a></p>', '<p class="v-line"><button type="button" class="btn gold" data-slow hidden>Read them slowly</button> <a class="btn line" href="/pray">Pray now</a></p>'); swap('</head>', `<link rel="stylesheet" href="${NEW}verses.css?${V}">\n</head>`); swap('</body>', `<script src="${NEW}verses.js?${V}"></script>\n</body>`); }, 'Read them slowly');

  // 13. the head of the Christmas page is night, so its bar is night too
  page('christmas', (swap) => swap('</head>', '<style>header.top{--paper:#0b142b;--ink:#f5f0e4;--text:#f5f0e4;--title:#fffaf0;--muted:#d5dcea;--mark:#d6b668;--rule:#d6b66840;--mist:#13233f;background:#0b142b!important;color:#f5f0e4}</style>\n<meta name="theme-color" content="#0b142b">\n</head>'));

  for (const f of get.all) if (f.startsWith('files/')) { const to = root + 'public' + NEW + f.slice(6); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, get(f)); }
  console.log(`Best: 21 pages, ${get.all.length} files.`);
};
