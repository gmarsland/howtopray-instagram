// 24 December 2026: the other pages move onto the street of the front page (web/street in gmarsland/howtopray-instagram).
// Only the head of each page changes, from a small town on hills to a piece of the brick street. Every word, link, form and script is carried over.
// To put the pages before it back: take this step out of patch-last.mjs. It must run after living-load.mjs and house-load.mjs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const fail = (m) => { console.error('Street: ' + m); process.exit(1); };
const NEW = '/films/street-v1/', H = '/films/front-v3/', V = '2';
const words = (x) => x.replace(/<(style|script)[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

// the pieces
const frame = '<i class="s-fr"></i><i class="s-fr"></i>', glow = '<i class="s-glow"></i>', band = '<div class="s-band" aria-hidden="true"></div>';
const inside = (id) => `<img src="${H}${id === 'lamp' ? 'room-lit' : 'w/' + id}.webp" alt="" decoding="async">${id === 'lamp' ? '' : '<video muted playsinline loop preload="none" tabindex="-1"></video>'}`;
const win = (id, at, kind = 'b', more = '') => `<div class="s-w ${kind}${more}"${id === 'lamp' ? '' : ` data-id="${id}"`}${at === null ? '' : ` data-on="${at}"`} aria-hidden="true">${glow}<span class="s-in">${inside(id)}</span>${frame}</div>`;
const row = (...w) => `<div class="s-row">${w.join('')}</div>`;
const post = '<svg viewBox="0 0 100 66"><path fill="#f8f2e2" d="M0 0h100v66H0z"/><path fill="none" stroke="#cdbf9d" stroke-width="1.6" d="M0 1l50 38L100 1"/><circle cx="50" cy="38" r="8.5" fill="#b8934a"/><path stroke="#f8f2e2" stroke-width="1.8" d="M50 33v10M46 36.5h8"/></svg>';
const door = `<div class="s-door" data-on="1100" aria-hidden="true">${glow}<img src="${NEW}door-night.webp" alt="" width="840" height="1260"><img src="${NEW}door-lit.webp" alt="" width="840" height="1260"><i class="s-post">${post}</i></div>`;
const their = (at, form = '') => `<div class="s-w a s-their"${at === null ? '' : ` data-on="${at}"`}${form ? '' : ' aria-hidden="true"'}>${glow}<span class="s-in"><img src="${H}room-night.webp" alt="" width="551" height="874"><img src="${H}room-lit.webp" alt="" width="551" height="874">${form && '<i class="s-mist"></i>'}</span>${frame}${form}</div>`;
const forty = (n) => `<div class="s-forty" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<a href="/40/${i + 1}" tabindex="-1"${n === 0 ? ` data-on="${700 + i * 110}"` : i + 1 === n ? ' data-on="1000"' : i < n ? ' class="on"' : ''}><i></i><i></i></a>`).join('')}</div>`;

export default function build(get, root = '') {          // get(path): one file of web/street, already checked; get.all: every file
  let n = 0;
  const page = (name, kind, scene, extra) => {
    const file = `${root}public/${name}.html`; let t = readFileSync(file, 'utf8');
    const before = words(t), once = (a) => { if (t.split(a).length !== 2) fail(`expected once on /${name}: ${a.slice(0, 90)}`); return a; }, swap = (a, b) => { t = t.replace(once(a), () => b); };
    // the head of the page: its first section, with the small town in it or without
    const ground = /<div class="lv-ground"[\s\S]*?<\/div>(?=<\/section>)/;
    t = t.replace(ground, '').replace(/<i class="lv-rise"[^>]*><\/i>/, '');
    const open = t.match(/<section class=(["'])(ph|ev|pagehead|band free-hero|free-hero[^"']*)( lv[^"']*)?\1[^>]*>/) || fail(`no head on /${name}`), at = open.index, end = t.indexOf('</section>', at), was = t.slice(at, end + 10);
    if (name === 'free') t = t.replace(' lv lv-dawn lv-low" data-new>', '" data-new>');
    const label = t.match(/<label class="nm-label" for="nm">([^<]+)<\/label>\s*<input id="nm"[^>]*placeholder="([^"]+)"/);
    const form = kind.includes('st-name') && label ? `<form class="s-name" data-to="${(was.match(/href="#([^"]+)"/) || [])[1] || 'nm'}"><label for="glass">${label[1]}</label><input id="glass" type="text" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="24" placeholder="${label[2].split(' ').pop()}" enterkeyhint="done"></form>` : '';
    let now = was.replace(open[0], open[0].replace(/(ph|ev|pagehead|band free-hero|free-hero)( lv[^"']*)?/, `$1 st ${kind}`));
    if (kind === 'st-cinema') now = now.replace(/<h1>([\s\S]*?)<\/h1>/, (_, h) => `<div class="s-sign on" data-on="400"><img src="${NEW}cinema-night.webp" alt="" width="1700" height="510"><img src="${NEW}cinema-lit.webp" alt="" width="1700" height="510"><h1 class="s-title">${h}</h1></div>`);
    now = now.replace(/<\/section>$/, () => (typeof scene === 'function' ? scene(form) : scene) + band + '</section>');
    if (!t.includes(was)) fail(`the head of /${name} moved`); t = t.replace(was, () => now);
    // what was only for the small town goes; the films keep their quiet loops, the covers lose their gleam
    const loops = t.includes('data-lv-loop');
    t = t.replace(/<span class="lv-pic[^"]*">([\s\S]*?)<i class="lv-gleam"><\/i><\/span>/g, '$1').replace(/ class="lv-pic"/g, '').replace(/<i class="lv-gleam"><\/i>/g, '');
    if (!loops) t = t.replace(/<style>\.lv[\s\S]*?<\/style>\n?/, '').replace(/<script src="\/living\/[^>]*><\/script>\n?/, '');
    if (!loops && /lv-/.test(t.replace(/<script[\s\S]*?<\/script>/g, ''))) fail(`something of the small town is left on /${name}: ` + t.match(/.{40}lv-.{40}/)?.[0]);
    if (extra) extra(swap);
    swap('</head>', `<link rel="preload" as="image" href="${H}brick-night.webp">\n<link rel="stylesheet" href="${NEW}street.css?${V}">\n<meta name="theme-color" content="#0b142b">\n</head>`);
    swap('</body>', `<script src="${NEW}street.js?${V}"></script>\n</body>`);
    const added = form ? ' ' + label[1] : '', after = words(t), sort = (x) => x.split(' ').sort().join(' ');
    if (sort(after) !== sort(before + added)) fail(`a word of /${name} was lost or added`);
    writeFileSync(file, t); n++;
  };

  // the free audiobook: he sits behind his window; press it and he reads the beginning, and the neighbours put their lights on
  const ear = `<button type="button" class="s-w b on s-main" id="hear" data-id="listen" aria-pressed="false" aria-label="Hear the beginning now">${glow}<span class="s-in">${inside('listen')}</span>${frame}<span class="s-ear"><svg class="g" viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg><svg class="p" viewBox="0 0 24 24"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg></span></button>`;
  page('free', 'st-side', row(win('bench', null), ear, win('book', null)));
  page('audiobook', 'st-side', row(win('podcast', 2600), win('listen', 500, 'b', ' s-main'), win('greeting', 4200)));
  // somebody is sick: their window, and a name to write on it. Nothing hurries here
  const theirs = (form) => row(win('candle', null, 'b', ' on'), their(form ? null : 1200, form), win('prayer', 2600));
  for (const p of ['someone-i-love-is-sick', 'prayer-for-my-sick-child', 'is-it-gods-will-to-heal-me', 'es', 'pt']) page(p, 'st-name', theirs);
  page('how-to-pray-for-a-sick-friend', '', row(win('greeting', 700), their(1900), win('prayer', 3100)));
  page('healing-scriptures', '', row(win('book', 700), win('candle', 1900, 'a'), win('greeting', 3100)));
  page('prayer-for-healing', '', row(win('candle', 700), their(1900), win('prayer', 3100)));
  // where are you today, and the quizzes: the street puts its lights on
  page('start', '', row(win('podcast', 600), win('candle', 1300), win('listen', 2000)));
  page('quizzes', '', row(win('arcade', 600), win('bumper', 1300), win('balls', 2000)));
  // a prayer for somebody else: a letter goes through the door, and the light over it comes on
  page('send', 'st-door', row(win('greeting', 3000), door));
  page('cards', 'st-door', row(door, win('roses', 3000)));
  // the forty days: a house with forty windows, one more every day, and at Easter it is morning
  page('40', 'st-forty', forty(0));
  for (let d = 1; d <= 40; d++) page('40/' + d, 'st-forty st-day', forty(d));
  page('40/easter', 'st-forty st-day st-morning', forty(41));
  page('films', 'st-cinema', '');

  // the short prayers: inside, at the window, as on the prayer page. In the hardest hours the end is first light, not full morning
  const R = '/films/pray-v1/', day = '<i class="day"></i>', first = ['in-the-darkest-valley', 'for-someone-who-is-grieving', 'for-a-broken-heart', 'when-the-news-is-bad', 'when-they-say-it-is-impossible', 'beside-a-hospital-bed'];
  const w = (id, i) => `<div class="w w${i}" data-id="${id}"><i class="glow"></i><span><img src="${H}${id ? 'w/' + id : 'room-lit'}.webp" alt="" loading="lazy" decoding="async">${id && '<video muted playsinline loop preload="none" tabindex="-1"></video>'}</span><i class="fr"></i><i class="fr"></i><i class="fr day"></i></div>`;
  const pic = (l, c, p) => `<img class="${c}" src="${R}room-${l}-1600.webp" srcset="${R}room-${l}-1600.webp 1600w, ${R}room-${l}-2400.webp 2400w" sizes="(max-width: 860px) 160vw, 112vw" width="2400" height="1350" alt="" decoding="${p === 'high' ? 'sync' : 'async'}" fetchpriority="${p}">`;
  const scene = (quiet) => `<div class="scene" aria-hidden="true"><div class="pane"><i class="wallday"></i><div class="box">
  <div class="view">${day}<i class="stars"></i><i class="bricks">${day}</i><i class="top">${day}</i>${w('candle', 1)}${w('', 2)}${w(quiet ? '' : 'greeting', 3)}${w(quiet ? '' : 'listen', 4)}<i class="glass"></i></div>
  ${pic('night', 'dark', 'high')}${pic('lit', 'lit', 'low')}${pic('morning', 'dayroom', 'low')}
  <div class="trace"></div><div class="bird">${['sit', 'look', 'fly'].map((b) => `<img class="${b}" src="${R}bird-${b}.webp" alt="" width="210" height="182" loading="lazy">`).join('')}</div>
</div></div></div>`;
  const PRAYERS = ['ask-the-church-to-pray', 'before-an-operation', 'beside-a-hospital-bed', 'for-a-broken-heart', 'for-a-carer', 'for-an-older-person', 'for-someone-far-away', 'for-someone-who-is-grieving', 'in-the-darkest-valley', 'thank-you-for-healing', 'when-it-has-been-years', 'when-the-news-is-bad', 'when-the-treatment-is-long', 'when-they-say-it-is-impossible', 'when-worry-will-not-leave', 'when-you-are-afraid', 'when-you-are-in-pain', 'when-you-are-worn-out', 'when-you-cannot-sleep', 'when-you-feel-alone', 'when-you-have-doubts', 'when-you-lay-hands-on-the-sick', 'when-you-want-to-stop-praying', 'while-you-wait-for-results'];
  for (const p of PRAYERS) {
    const file = `${root}public/prayer/${p}.html`; let t = readFileSync(file, 'utf8'); const before = words(t);
    const m = t.match(/<section class="pagehead lv[^"]*">(<div class="wrap narrow">[\s\S]*?<\/div>)<div class="lv-ground"[\s\S]*?<\/section>\s*<section class="band">([\s\S]*?)<\/section>/) || fail('the head of /prayer/' + p);
    if (!/class="verse"/.test(m[2]) || !/id="nm"/.test(m[2]) || !/id="prayer"/.test(m[2])) fail('the prayer of /prayer/' + p);
    t = t.replace(m[0], () => `<div class="room" data-end="${first.includes(p) ? 3 : 6}"><i class="wallday"></i>\n${scene(first.includes(p))}\n<section class="band pn-top">${m[1]}</section>\n<section class="band pv">${m[2]}</section>\n</div>`);
    t = t.replace(/<style>\.lv[\s\S]*?<\/style>\n?/, '').replace(/<script src="\/living\/[^>]*><\/script>\n?/, '');
    if (/lv-/.test(t) || t.split('</head>').length !== 2 || t.split('</body>').length !== 2) fail('something of the small town is left on /prayer/' + p);
    t = t.replace('</head>', () => `<link rel="preload" as="image" href="${R}room-night-1600.webp" imagesrcset="${R}room-night-1600.webp 1600w, ${R}room-night-2400.webp 2400w" imagesizes="(max-width: 860px) 160vw, 112vw">\n<link rel="stylesheet" href="${R}room.css?1">\n<link rel="stylesheet" href="${NEW}street.css?${V}">\n<link rel="stylesheet" href="${NEW}prayer.css?${V}">\n<meta name="theme-color" content="#0b142b">\n</head>`).replace('</body>', () => `<script src="${NEW}prayer.js?${V}"></script>\n</body>`);
    if (words(t) !== before) fail('a word of /prayer/' + p + ' was lost or added');
    writeFileSync(file, t); n++;
  }

  for (const f of get.all) if (f !== 'step.mjs') { const to = root + 'public' + NEW + f; mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, get(f)); }
  console.log(`Street: ${n} pages, ${get.all.length} files.`);
}
