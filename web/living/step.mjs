// Puts the living town at the top of the main pages. It only adds: no word, link or button changes. The build stops if a page is not as expected.
// To take it all away again: leave out this step.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const V = '/living/1';
const calm = { stay: 1 }, open = { dust: 1, angel: 1 };
const stars = () => {                              // the same quiet sky on every page
  let r = 11; const next = () => (r = (r * 16807) % 2147483647) / 2147483647, g = ['', '', ''];
  for (let i = 0; i < 46; i++) g[i % 3] += `<circle cx="${(next() * 1600).toFixed(0)}" cy="${(40 + next() * 340).toFixed(0)}" r="${(.9 + next() * 1.3).toFixed(1)}"/>`;
  return `<svg class="lv-stars" viewBox="0 0 1600 396" preserveAspectRatio="none" fill="#ffe2a3">${g.map((c) => `<g>${c}</g>`).join('')}</svg>`;
};
const bird = '<span class="lv-bird"><svg viewBox="0 0 24 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 7Q7 0 12 6Q17 0 23 7"/></svg></span>';
export const scene = (time, o) => {
  const box = (name, l, t, w, h, css, move) => `<img class="${css}" data-src="${V}/${time}-${name}.webp" alt="" decoding="async" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;${move}">`;
  const set = (t, name) => `${V}/${t}-${name}-1080.webp 1080w, ${V}/${t}-${name}-1920.webp 1920w`, sizes = 'sizes="(max-width: 47rem) 47rem, 100vw"';
  const pic = (name, css) => `<picture>${time === 'dawn' ? `<source media="(prefers-color-scheme: dark)" srcset="${set('night', name)}" ${sizes}>` : ''}<img class="${css}" src="${V}/${time}-${name}-1080.webp" srcset="${set(time, name)}" ${sizes} width="1920" height="1080" alt="" decoding="async" loading="lazy" fetchpriority="low"></picture>`;
  const dust = [[33, 88, 0], [41, 80, -3.2], [52, 76, -6.1], [59, 68, -8.4], [47, 90, -4.7], [63, 84, -9.6]].map(([x, y, s]) => `<i class="lv-dust" style="left:${x}%;top:${y}%;animation-delay:${s}s"></i>`).join('');
  return `<div class="lv-ground" aria-hidden="true"><div class="lv-scene">${pic('far', 'lv-far')}`
    + `<div class="lv-moves">${time === 'night' ? stars() : `<i class="lv-sun"></i>${o.angel ? bird.repeat(3) : ''}`}</div>`
    + `<div class="lv-near" style="inset:0">${pic('mid', 'lv-mid')}<div class="lv-moves">`
    + box('left', 0, 46, 31, 36, 'lv-lamp', 'animation-duration:7.7s;animation-delay:-2s') + box('town', 45, 43, 27, 24, 'lv-lamp', 'animation-duration:6.1s') + box('right', 75, 43, 25, 41, 'lv-lamp', 'animation-duration:8.9s;animation-delay:-5s')
    + (o.angel ? box('out', 76, 66, 8, 16, 'lv-out', '') : '') + '<i class="lv-sweep"></i>' + (o.dust ? dust : '')
    + (o.angel ? box('door', 51, 47, 11, 19, 'lv-door', 'opacity:0') + '<i class="lv-angel"></i>' : '') + (o.stay ? '<i class="lv-stay"></i>' : '')
    + '</div></div></div></div>';
};
export default function step(read, dir = 'public') {
  const fail = (m) => { console.error('Living pages: ' + m); process.exit(1); };
  mkdirSync(dir + V, { recursive: true });
  for (const f of ['living.js', ...['night', 'dawn'].flatMap((t) => ['far-1080', 'far-1920', 'mid-1080', 'mid-1920', 'left', 'town', 'right', 'out', 'door'].map((n) => `${t}-${n}.webp`)), 'loop-daughter.mp4', 'loop-i-am-willing.mp4', 'loop-in-the-name-of-jesus.mp4', 'loop-call-him.mp4']) writeFileSync(`${dir}${V}/${f}`, read('files/' + f));
  const css = String(read('files/living.css')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/; }/g, '}');   // in the page itself, so that the words wait for nothing
  let n = 0;
  const page = (name, change) => {
    const file = `${dir}/${name}.html`; let t = readFileSync(file, 'utf8');
    const swap = (from, to) => { const k = t.split(from).length - 1; if (k !== 1) fail(`expected once on /${name}, found ${k}: ${from}`); t = t.replace(from, () => to); };
    change(swap, () => t);
    swap('</head>', `<style>${css}</style>\n<script src="${V}/living.js" defer></script>\n</head>`);
    writeFileSync(file, t); n++;
  };
  const place = (tag, time, o, last = '</section>') => (swap, text) => {
    const at = text().indexOf(tag); if (at < 0) fail(`no such part: ${tag}`);
    const end = text().indexOf(last, at), was = text().slice(at, end + last.length), q = tag.includes("'") ? "'" : '"';
    swap(was, was.replace(tag, tag.replace(new RegExp(`class=${q}([^${q}]+)${q}`), (_, c) => `class=${q}${c} lv lv-${time}${o.low ? ' lv-low' : ''}${q}`)).replace(last, () => scene(time, o) + last));
  };
  const head = (name, tag, time, o) => page(name, place(tag, time, o));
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
  console.log(`Living pages: ${n} pages.`);
}
