// The short films made only for the website: one deer that runs through its pages (web/deer in gmarsland/howtopray-instagram).
// Nothing is placed unless its name stands in yes.json: that list holds the films that Graham has seen and said yes to.
// This step runs last, after scripts/two-load.mjs. To take the films away: take this step out of patch-last.mjs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const NEW = '/films/deer-v1/', V = '1';
const fail = (m) => { console.error('Deer: ' + m); process.exit(1); };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/* film: the page, and the one place there that it stands before */
const PLACES = {
  books: [['index', /<div class="front"><section id="book">/]],
  street: [['index', /<section class="pastor"|<footer/]],
  breath: [['pray', /<section class='band' id='not-yet'>/]],
  letter: [['send', /<section class='band[^']*' id='pastor'>/]],
  cinema: [['films', /<section class="band film-listen"/]],
  mime: [['audiobook', /<section class="band mist"/]],
};
/* pages that had no line yet about pictures made with AI */
const NOTE = ['pray', 'send', 'audiobook'];
export default (get, root = './') => {
  const yes = JSON.parse(get('yes.json')), alt = JSON.parse(get('alt.json')), amb = JSON.parse(get('amb.json')), pages = new Map(), read = (p) => { if (!pages.has(p)) pages.set(p, readFileSync(`${root}public/${p}.html`, 'utf8')); return pages.get(p); };
  if (!yes.length) return console.log('Deer: no film has a yes yet, so nothing is placed.');
  const src = (n, x) => `${NEW}deer-${n}-v1${x}`, pic = (n, x, c, a = '') => `<img class="${c}" src="${src(n, '-' + x + '.webp')}" alt="${esc(a)}" width="720" height="1280" decoding="async"${n === 'window' && x === 'first' ? '' : ' loading="lazy"'}>`;
  for (const n of yes) {
    if (!alt['deer-' + n]) fail('no words for ' + n);
    for (const [p, at] of PLACES[n] || []) {
      const t = read(p), i = t.slice(t.indexOf('<body')).search(at); if (i < 0) fail(`the place for ${n} on ${p}`);
      const k = i + t.indexOf('<body'), [a, b] = amb['deer-' + n];
      pages.set(p, t.slice(0, k) + `<section class="deer" data-deer="${n}"><i class="amb" style="background-image:url(${a})"></i><i class="amb end" style="background-image:url(${b})"></i><div class="screen">${pic(n, 'first', 'first', alt['deer-' + n])}${pic(n, 'last', 'last')}${n === 'breath' ? '<b class="misted" aria-hidden="true"></b>' : ''}<button type="button" aria-label="Play the short film again" hidden></button></div>${NOTE.includes(p) ? '<p>This short film was made with AI.</p>' : ''}</section>\n` + t.slice(k));
    }
  }
  if (yes.includes('window')) {
    const t = read('index'), a = '<div class="win a" id="theirs">', b = '<form id="nameform">'; if (t.split(a).length !== 2 || t.split(b).length !== 2) fail('the dark window');
    pages.set('index', t.replace(a, `<div class="win a deer-in" id="theirs"${yes.includes('herd') ? ' data-herd' : ''}>`).replace(b, () => `<span class="pane">${pic('window', 'first', 'first')}${pic('window', 'last', 'last')}${pic('window', 'day', 'dayroom')}<i class="mist"></i></span>${b}`));
  }
  for (const [p, t] of pages) { if (!t.includes('</head>') || !t.includes('</body>')) fail('the page ' + p); writeFileSync(`${root}public/${p}.html`, t.replace('</head>', () => `<link rel="stylesheet" href="${NEW}deer.css?${V}">\n</head>`).replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script src="${NEW}deer.js?${V}" defer></script>\n</body>`)); }
  mkdirSync(root + 'public' + NEW, { recursive: true });
  for (const f of ['deer.css', 'deer.js', ...yes.flatMap((n) => ['.mp4', 's.mp4', '-first.webp', '-last.webp'].map((x) => `deer-${n}-v1${x}`)), ...(yes.includes('window') ? ['deer-window-v1-day.webp'] : [])]) writeFileSync(root + 'public' + NEW + f, get(f.startsWith('deer-') ? 'clips/' + f : f));
  console.log(`Deer: ${yes.length} films on ${pages.size} pages.`);
};
