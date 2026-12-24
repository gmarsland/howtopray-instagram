// 24 December 2026: /church sells the app on one page. A church in Australia, New Zealand or the United States finds its price and reserves its place.
// It changes the middle of /church only; the header and the footer stay as they are. No money is taken on the page.
// Runs last, on the finished files. The build stops if something it needs is not there.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { priceOf } from '../api/church-year.js';
const ROOT = process.env.SITE_DIR || 'public';
const fail = (m) => { console.error('Church landing: ' + m); process.exit(1); };
const once = (text, from, to) => { if (text.split(from).length !== 2) fail('expected once: ' + String(from).slice(0, 70)); return text.replace(from, () => to); };

export default function (get) {
  let page = readFileSync(`${ROOT}/church.html`, 'utf8');
  const tell = page.match(/  <form class="signup light" id="tell"[\s\S]*?<\/form>/);
  if (!tell) fail('the form that tells people when it opens is not on /church');

  const rows = [25, 50, 100, 250, 500, 1000].map((n) => {
    const [, au, gst] = priceOf('au', n).match(/^(\S+) for a year, plus GST \((.*)\)$/) || fail('no Australian price for ' + n), [nz, us] = ['nz', 'us'].map((c) => (priceOf(c, n).match(/^(\S+) for a year$/) || fail(`no price for ${n} in ${c}`))[1]);
    return `    <tr><th scope="row">${n.toLocaleString('en-US')} people</th><td><span data-for="au"><b>${au}</b> ${gst}</span><span data-for="nz" hidden><b>${nz}</b></span><span data-for="us" hidden><b>${us}</b></span></td></tr>`;
  });
  // A church of 100 seen from above: ten curved rows. Lois sits in the sixth. The lights come on outwards from her.
  const seats = [];
  for (let row = 0; row < 10; row++) {
    const many = [6, 7, 8, 9, 10, 11, 12, 12, 12, 13][row], r = 92 + row * 27, wide = 0.98 - row * 0.012;
    for (let i = 0; i < many; i++) { const a = Math.PI / 2 + wide * ((i / (many - 1)) * 2 - 1); seats.push({ x: 270 - Math.cos(a) * r, y: 8 + Math.sin(a) * r }); }
  }
  if (seats.length !== 100) fail('the church has ' + seats.length + ' people');
  const lois = seats.splice(6 + 7 + 8 + 9 + 10 + 3, 1)[0], at = (p) => `cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}"`;
  // You are the light at the back. Then the rest, from Lois outwards, a little uneven, as people are.
  const you = seats.pop(), far = (p, i) => Math.hypot(p.x - lois.x, p.y - lois.y) + ((i * 37) % 23) * 4;
  const order = [you, ...seats.map((p, i) => ({ ...p, d: far(p, i) })).sort((a, b) => a.d - b.d)];
  const church = `<svg viewBox="0 0 540 352" role="img" aria-label="A church of 100 people seen from above, as small lights in curved rows. One light is gold."><defs><radialGradient id="g"><stop offset="0" stop-color="#d6b668" stop-opacity=".5"/><stop offset="1" stop-color="#d6b668" stop-opacity="0"/></radialGradient></defs><ellipse class="glow" cx="270" cy="190" rx="266" ry="160" fill="url(#g)"/><g fill="none" stroke="#d6b668" stroke-width="1.8" stroke-linecap="round" transform="translate(238 6)"><circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10"/><path stroke-width="1.3" d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></g>${order.map((p) => `<circle class="p" ${at(p)} r="7"/>`).join('')}<circle class="halo" ${at(lois)} r="13"/><circle class="lois" ${at(lois)} r="8.5"/></svg>`;
  // The best church film goes under the first screen once files/film.json is there: { "mp4", "poster", "says", "words" }.
  const f = get('files/film.json'), film = f ? JSON.parse(f) : null;
  const shown = film ? `<section class="film"><div class="wrap"><figure><video controls playsinline preload="none" poster="${film.poster}" src="${film.mp4}"></video><figcaption>${film.says}</figcaption></figure><details><summary>Read the words</summary><p>${film.words}</p></details></div></section>\n` : '';
  let main = get('files/main.html').toString();
  for (const [mark, to] of [['<!--SIZES-->', rows.join('\n')], ['<!--TELL-->', tell[0]], ['<!--CHURCH-->', church], ['<!--FILM-->', shown]]) main = once(main, mark, to);

  const begin = page.indexOf('<main id="main">'), end = page.indexOf('</main>');
  if (begin < 0 || end < begin) fail('the middle of /church was not found');
  page = page.slice(0, begin) + '<main id="main">\n' + main + '\n' + page.slice(end);
  page = once(page, '</style>', get('files/church.css') + '</style>');

  const title = 'Someone in your church is sick tonight';
  const words = 'Give them a place where they can ask, and the whole church can pray. With the book and the course for every person. Reserve your church’s place.';
  const set = (re, to) => { if ((page.match(re) || []).length !== 1) fail('expected once: ' + re); page = page.replace(re, () => to); };
  set(/<title>[^<]*<\/title>/g, `<title>${title}</title>`);
  set(/<meta name="description" content="[^"]*">/g, `<meta name="description" content="${words}">`);
  set(/<meta property="og:title" content="[^"]*">/g, `<meta property="og:title" content="${title}">`);
  set(/<meta property="og:description" content="[^"]*">/g, `<meta property="og:description" content="${words}">`);
  set(/<meta property="og:image" content="[^"]*">/g, '<meta property="og:image" content="https://howtoprayforthesickandexpectamiracle.com/church/app/link-2.jpg">');
  set(/<meta property="og:image:alt" content="[^"]*">/g, `<meta property="og:image:alt" content="${title}.">`);
  for (const id of ['see', 'app', 'gets', 'course', 'price', 'yes', 'book', 'reserve', 'tell']) if (page.split(`id="${id}"`).length !== 2) fail('expected once on /church: ' + id);
  if (/<!--|Twelve Pack|pay nothing, ever|donat/i.test(main)) fail('a word that should not be there is on /church');
  writeFileSync(`${ROOT}/church.html`, page);

  mkdirSync(`${ROOT}/church/app`, { recursive: true });
  for (const f of ['code.webp', 'prayed.webp', 'counted.webp', 'church.webp', 'link.jpg', 'link-2.jpg', 'church.js']) writeFileSync(`${ROOT}/church/app/${f}`, get('files/' + f));

  let privacy = readFileSync(`${ROOT}/privacy.html`, 'utf8');
  const forty = privacy.match(/ *<li>If you join the forty days of prayer:[^\n]*\n/);
  if (!forty) fail('/privacy has no line about the forty days');
  privacy = once(privacy, forty[0], forty[0] + '    <li>If you reserve a year in the app for your church: the name, town, country and size of your church, your name and email address, and what you tell us your church can pay. We use these only to write to you about it.</li>\n');
  writeFileSync(`${ROOT}/privacy.html`, privacy);
  console.log('Church landing: /church sells the app, in Australian, New Zealand and American dollars, and a church can reserve its place.');
}
