// Puts the living town at the top of the main pages. It only adds: no word, link or button changes. The build stops if a page is not as expected.
// To take it all away again: leave out this step.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import everyone from './everyone.mjs';
const V = '/living/1', V2 = '/living/2';   // 1: the town and the film loops; 2: the script and the window sills
const calm = { stay: 1 }, open = { dust: 1, angel: 1 };
// the window sill of each prayer page: the time outside, what stands beside the lamp, and whether it stays very quiet
const SILLS = {
  'when-you-cannot-sleep': 'night cup', 'when-you-are-afraid': 'night cup', 'in-the-darkest-valley': 'night cup', 'beside-a-hospital-bed': 'night glasses', 'when-the-news-is-bad': 'night cup', 'when-you-feel-alone': 'night letter',
  'for-someone-who-is-grieving': 'night glasses', 'for-a-broken-heart': 'night letter', 'when-they-say-it-is-impossible': 'night cup', 'when-worry-will-not-leave': 'night cup', 'when-you-are-in-pain': 'night cup', 'for-someone-far-away': 'night letter',
  'before-an-operation': 'first cloth', 'while-you-wait-for-results': 'first cup', 'when-it-has-been-years': 'first cup', 'when-the-treatment-is-long': 'first cloth', 'when-you-are-worn-out': 'first cup', 'when-you-have-doubts': 'first cup', 'when-you-want-to-stop-praying': 'first cup', 'for-a-carer': 'first cloth',
  'thank-you-for-healing': 'morning sprig', 'ask-the-church-to-pray': 'morning sprig', 'for-an-older-person': 'morning sprig', 'when-you-lay-hands-on-the-sick': 'morning sprig',
};
const stars = () => {                              // the same quiet sky on every page
  let r = 11; const next = () => (r = (r * 16807) % 2147483647) / 2147483647, g = ['', '', ''];
  for (let i = 0; i < 46; i++) g[i % 3] += `<circle cx="${(next() * 1600).toFixed(0)}" cy="${(40 + next() * 340).toFixed(0)}" r="${(.9 + next() * 1.3).toFixed(1)}"/>`;
  return `<svg class="lv-stars" viewBox="0 0 1600 396" preserveAspectRatio="none" fill="#ffe2a3">${g.map((c) => `<g>${c}</g>`).join('')}</svg>`;
};
const bird = '<span class="lv-bird"><svg viewBox="0 0 24 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 7Q7 0 12 6Q17 0 23 7"/></svg></span>';
export const scene = (time, o) => {
  if (o.sill) return sill(time, o.sill);
  const box = (name, l, t, w, h, css, move) => `<img class="${css}" data-src="${V}/${time}-${name}.webp" alt="" decoding="async" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;${move}">`;
  const set = (t, name) => `${V}/${t}-${name}-1080.webp 1080w, ${V}/${t}-${name}-1920.webp 1920w`, sizes = 'sizes="(max-width: 47rem) 47rem, 100vw"';
  const pic = (name, css) => `<picture>${time === 'dawn' ? `<source media="(prefers-color-scheme: dark)" srcset="${set('night', name)}" ${sizes}>` : ''}<img class="${css}" src="${V}/${time}-${name}-1080.webp" srcset="${set(time, name)}" ${sizes} width="1920" height="1080" alt="" ${o.lazy ? 'loading="lazy" ' : ''}decoding="async" fetchpriority="low"></picture>`;
  const dust = [[33, 88, 0], [41, 80, -3.2], [52, 76, -6.1], [59, 68, -8.4], [47, 90, -4.7], [63, 84, -9.6]].map(([x, y, s]) => `<i class="lv-dust" style="left:${x}%;top:${y}%;animation-delay:${s}s"></i>`).join('');
  return `<div class="lv-ground" aria-hidden="true"><div class="lv-scene">${pic('far', 'lv-far')}`
    + `<div class="lv-moves">${time === 'night' ? stars() : `<i class="lv-sun"></i>${o.angel ? bird.repeat(3) : ''}`}</div>`
    + `<div class="lv-near" style="inset:0">${pic('mid', 'lv-mid')}<div class="lv-moves">`
    + box('left', 0, 46, 31, 36, 'lv-lamp', 'animation-duration:7.7s;animation-delay:-2s') + box('town', 45, 43, 27, 24, 'lv-lamp', 'animation-duration:6.1s') + box('right', 75, 43, 25, 41, 'lv-lamp', 'animation-duration:8.9s;animation-delay:-5s')
    + (o.angel ? box('out', 76, 66, 8, 16, 'lv-out', '') : '') + '<i class="lv-sweep"></i>' + (o.dust ? dust : '')
    + (o.angel ? box('door', 51, 47, 11, 19, 'lv-door', 'opacity:0') + '<i class="lv-angel"></i>' : '') + (o.stay ? '<i class="lv-stay"></i>' : '')
    + '</div></div></div></div>';
};
const sill = (time, thing) => {
  const wide = 'sizes="(max-width: 47rem) 47rem, 100vw"', set = (n) => `${V2}/${n}-1080.webp 1080w, ${V2}/${n}-1920.webp 1920w`, m = time === 'morning', dark = '(prefers-color-scheme: dark)';
  return `<div class="lv-ground" aria-hidden="true"><div class="lv-scene"><picture>${m ? `<source media="${dark}" srcset="${V2}/first-outside.webp">` : ''}<img class="lv-far" src="${V2}/${time}-outside.webp" width="960" height="360" alt="" decoding="async" fetchpriority="low"></picture>`
    + `<div class="lv-moves">${time === 'night' ? stars() : ''}<i class="lv-sweep"></i>${time === 'night' ? '<i class="lv-stay"></i>' : '<i class="lv-angel" data-way="sill"></i>'}</div>`
    + `<div class="lv-near" style="inset:0"><picture>${m ? `<source media="${dark}" srcset="${set('first-sprig')}" ${wide}>` : ''}<img class="lv-ledge" src="${V2}/${time}-${thing}-1080.webp" srcset="${set(`${time}-${thing}`)}" ${wide} width="1920" height="${m ? 756 : 605}" alt="" decoding="async" fetchpriority="low"></picture>`
    + `<div class="lv-moves"><img class="lv-pool" data-src="${V2}/${m ? 'first' : time}-glow.webp" alt="" decoding="async"><i class="lv-flame"></i></div></div></div></div>`;
};
export default function step(read, dir = 'public') {
  const fail = (m) => { console.error('Living pages: ' + m); process.exit(1); };
  mkdirSync(dir + V, { recursive: true }); mkdirSync(dir + V2, { recursive: true });
  for (const f of [...['night', 'dawn'].flatMap((t) => ['far-1080', 'far-1920', 'mid-1080', 'mid-1920', 'left', 'town', 'right', 'out', 'door'].map((n) => `${t}-${n}.webp`)), 'loop-daughter.mp4', 'loop-i-am-willing.mp4', 'loop-in-the-name-of-jesus.mp4', 'loop-call-him.mp4']) writeFileSync(`${dir}${V}/${f}`, read('files/' + f));
  writeFileSync(`${dir}${V2}/living.js`, read('files/living.js'));
  for (const f of ['night-outside', 'first-outside', 'morning-outside', 'night-glow', 'first-glow', ...['night-cup', 'night-letter', 'night-glasses', 'first-cloth', 'first-cup', 'first-sprig', 'morning-sprig'].flatMap((n) => [n + '-1080', n + '-1920'])]) writeFileSync(`${dir}${V2}/${f}.webp`, read(`files2/${f}.webp`));
  const css = String(read('files/living.css')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/; }/g, '}');   // in the page itself, so that the words wait for nothing
  let n = 0;
  const page = (name, change) => {
    const file = `${dir}/${name}.html`; let t = readFileSync(file, 'utf8');
    const swap = (from, to) => { const k = t.split(from).length - 1; if (k !== 1) fail(`expected once on /${name}, found ${k}: ${from}`); t = t.replace(from, () => to); };
    change(swap, () => t);
    swap('</head>', `<style>${css}</style>\n<script src="${V2}/living.js" defer></script>\n</head>`);
    writeFileSync(file, t); n++;
  };
  const place = (tag, time, o, last = '</section>') => (swap, text) => {
    const at = text().indexOf(tag); if (at < 0) fail(`no such part: ${tag}`);
    const end = text().indexOf(last, at), was = text().slice(at, end + last.length), q = tag.includes("'") ? "'" : '"';
    swap(was, was.replace(tag, tag.replace(new RegExp(`class=${q}([^${q}]+)${q}`), (_, c) => `class=${q}${c} lv lv-${time}${o.low ? ' lv-low' : ''}${o.sill ? ' lv-sill' : ''}${q}`)).replace(last, () => scene(time, o) + last));
  };
  const head = (name, tag, time, o) => page(name, place(tag, time, o));
  // a slow light that crosses a cover: the picture gets a frame of its own shape
  const gleam = (img, css = '') => (swap, text) => { const was = (text().match(img) || [])[0]; if (!was) fail(`no picture ${img}`); swap(was, `<span class="lv-pic lv-frame ${css}">${was}<i class="lv-gleam"></i></span>`); };
  // a night for the pages about someone who is sick; there it stays very quiet
  head('someone-i-love-is-sick', '<section class="ev">', 'night', calm);
  head('prayer-for-my-sick-child', '<section class="ev">', 'night', calm);
  head('is-it-gods-will-to-heal-me', '<section class="ev">', 'night', calm);
  head('how-to-pray-for-a-sick-friend', '<section class="ph">', 'night', open);
  head('healing-scriptures', '<section class="ph">', 'night', open);
  head('prayer-for-healing', '<section class="ph">', 'night', open);
  head('send', "<section class='ph'>", 'night', { ...open, low: 1 });
  head('start', "<section class='ph'>", 'night', open);
  // morning for the audiobook, the films, the podcast and the cards
  head('cards', '<section class="pagehead">', 'dawn', { ...open, low: 1 });
  page('audiobook', (swap, text) => {
    place('<section class="pagehead">', 'dawn', { ...open, low: 1 })(swap, text);
    const fig = '<figure style="margin:0;width:100%;max-width:20rem">'; const at = text().indexOf(fig), was = text().slice(at, text().indexOf('</figure>', at) + 9); if (at < 0) fail('no cover on /audiobook');
    swap(was, was.replace(fig, '<figure class="lv-pic" style="margin:0;width:100%;max-width:20rem">').replace('</figure>', '<i class="lv-gleam"></i></figure>'));
  });
  // the prayer: only the slow light and a still figure, under the two buttons
  page('pray', place("<header class='band pn-top' id='pray'>", 'dawn', { ...calm, low: 1 }, '</header>'));
  // the free audiobook: under the form, so that nothing stands before it
  page('free', place('<section class="band free-form" data-new>', 'dawn', { ...open, low: 1 }));
  page('films', (swap) => {
    for (const [id, title] of [['daughter', 'Daughter,'], ['i-am-willing', 'I am willing,'], ['in-the-name-of-jesus', 'In the name of Jesus,'], ['call-him', 'Call him,']]) swap(`aria-label="Play the film ${title}`, `data-lv-loop="${V}/loop-${id}.mp4" aria-label="Play the film ${title}`);
  });
  // a prayer for each hard hour: a lamp on a window sill. Night outside, first light, or morning
  for (const [name, what] of Object.entries(SILLS)) { const [time, thing] = what.split(' '); head('prayer/' + name, '<section class="pagehead">', time, { sill: thing }); }
  head('quizzes', "<section class='ph'>", 'night', { ...open, low: 1 });
  head('es', '<section class="ev">', 'night', open);
  head('pt', '<section class="ev">', 'night', open);
  head('40', '<section class="pagehead">', 'dawn', { ...open, low: 1 });
  // the forty days: the sun behind the title stands a little higher each morning
  for (let day = 1; day <= 41; day++) page(day > 40 ? '40/easter' : '40/' + day, (swap) => swap('<section class="pagehead">', `<section class="pagehead lv lv-day"><i class="lv-rise" style="left:${(8 + day * 1.05).toFixed(1)}%;top:${(104 - day * 2.3).toFixed(1)}%" aria-hidden="true"></i>`));
  for (const name of ['podcast', ...read('podcast.txt').toString().trim().split('\n').map((e) => 'podcast/' + e)]) page(name, gleam(/<img src="\/podcast\/media\/covers\/1000\/[^>]+>/));
  page('home', gleam(/<img class="gf-cover"[^>]+>/));
  // the front page: people warm in the wall (front.js), light on the two covers, and the town asleep at the end of the page
  page('index', (swap, text) => {
    gleam(/<img [^>]*class="gf-cover"[^>]+>/)(swap, text);
    const at = text().indexOf('<span class="cover">') + 20, was = text().slice(at, text().indexOf('</span>', at)); if (at < 20) fail('no book cover on the front page'); swap(was, `<span class="lv-pic lv-face">${was}<i class="lv-gleam"></i></span>`);
    swap('<footer>', `<div class="lv lv-night lv-end">${scene('night', { ...open, lazy: 1 })}</div>\n<footer>`);
    swap('/films/front-v2/front.js?2', '/films/front-v2/front.js?3'); swap('/films/front-v2/front.css?2', '/films/front-v2/front.css?3');
  });
  for (const f of ['front.js', 'front.css']) writeFileSync(`${dir}/films/front-v2/${f}`, read('front/' + f));
  everyone(dir, fail);
  console.log(`Living pages: ${n} pages.`);
}
