// The house that sings (web/sing in gmarsland/howtopray-instagram). Only the front page changes: sounds, windows that open, a name in lights, the morning by hand, two films that move under the finger.
// It must stand after every step that writes the front page (house, deer, tonight, the quiet first screen). To take it away: leave its line out of scripts/steps-load.mjs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const NEW = '/films/sing-v1/', V = '1';
const fail = (m) => { console.error('Sing: ' + m); process.exit(1); };
const swap = (t, a, b, what) => { if (t.split(a).length !== 2) fail(what); return t.replace(a, () => b); };
export default (get, root = './') => {
  const pub = root + 'public', put = (p, d) => { mkdirSync(dirname(pub + p), { recursive: true }); writeFileSync(pub + p, d); };
  // the front page's own script gives a hand to the new one
  let h = readFileSync(pub + '/films/front-v3/house.js', 'utf8');
  h = swap(h, "w.addEventListener('click', () => enter(PEOPLE", "w.addEventListener('click', () => window.Sing?.touch(w) || enter(PEOPLE", 'the press on a window');
  h = swap(h, "mute.addEventListener('click', () => { on = !on;", "function sound(want) { if (on === want) return; on = want;", 'the button for the music');
  h = swap(h, "if (on) sing(); else hush(); });\ndocument.addEventListener('visibilitychange'", "if (on) sing(); else hush(); }\nmute.addEventListener('click', () => window.Sing ? Sing.sound(!on) : sound(!on));\ndocument.addEventListener('visibilitychange'", 'the end of the music');
  h = swap(h, "morning(4); o.disconnect();", "if (window.Sing) return o.disconnect(); morning(4); o.disconnect();", 'the morning');
  const end = h.lastIndexOf('\n}'); if (end < 0) fail('the end of house.js');
  h = h.slice(0, end) + '\nwindow.House = { PEOPLE, calm, count, morning, sound };' + h.slice(end);
  put('/films/front-v3/house.js', h);
  let d = readFileSync(pub + '/films/deer-v1/deer.js', 'utf8'); put(NEW + 'deer.js', swap(d, "document.querySelectorAll('.deer')", "document.querySelectorAll('.deer:not(.hand)')", 'the short films'));
  let p = readFileSync(pub + '/index.html', 'utf8');
  // a name that comes with a link is taken out of the address before anything can count the visit
  p = swap(p, '<meta charset="utf-8">', `<meta charset="utf-8">\n<script>if(/^#for=/.test(location.hash)){try{window.forName=decodeURIComponent(location.hash.slice(5)).replace(/[^\\p{L}\\p{M}\\p{N}'’ .-]/gu,'').trim().slice(0,24)}catch(e){}history.replaceState(null,'',location.pathname+location.search)}</script>`, 'the head');
  p = p.replace(/<\/head>/, () => `<link rel="stylesheet" href="${NEW}sing.css?${V}">\n</head>`);
  const m = p.match(/<script src="\/films\/front-v3\/house\.js\?(\d+)"><\/script>/); if (!m) fail('house.js on the page');
  p = p.replace(m[0], () => `<script src="/films/front-v3/house.js?${+m[1] + 1}"></script>\n<script src="${NEW}sing.js?${V}"></script>`);
  for (const n of ['books', 'street']) p = swap(p, `<section class="deer" data-deer="${n}">`, `<section class="deer hand" data-deer="${n}">`, 'the film ' + n);
  p = p.replace(/\/films\/deer-v1\/deer\.js\?\d+/, () => `${NEW}deer.js?${V}`); if (!p.includes(NEW + 'deer.js')) fail('deer.js on the page');
  put('/index.html', p);
  for (const f of get.all) if (f.startsWith('files/')) put(NEW + f.slice(6), get(f)); for (const f of ['sing.css', 'sing.js']) put(NEW + f, get(f));
  console.log(`Sing: the front page, ${get.all.length} files.`);
};
