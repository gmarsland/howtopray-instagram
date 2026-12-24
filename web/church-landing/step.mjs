// 24 December 2026: /church sells the app on one page. A church in Australia or the United States finds its price and reserves its place.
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
    const [, au, gst] = priceOf('au', n).match(/^(\S+) for a year, plus GST \((.*)\)$/) || fail('no Australian price for ' + n), [, us] = priceOf('us', n).match(/^(\S+) for a year$/) || fail('no American price for ' + n);
    return `    <tr><th scope="row">${n.toLocaleString('en-US')} people</th><td><span data-for="au"><b>${au}</b> ${gst}</span><span data-for="us" hidden><b>${us}</b></span></td></tr>`;
  });
  const main = once(once(get('files/main.html').toString(), '<!--SIZES-->', rows.join('\n')), '<!--TELL-->', tell[0]);

  const begin = page.indexOf('<main id="main">'), end = page.indexOf('</main>');
  if (begin < 0 || end < begin) fail('the middle of /church was not found');
  page = page.slice(0, begin) + '<main id="main">\n' + main + '\n' + page.slice(end);
  page = once(page, '</style>', get('files/church.css') + '</style>');

  const title = 'Your church, praying for its own sick, every day';
  const words = 'An app where your people find each other and pray for each other. A place of your own, with the book and the course for every person. Reserve your place.';
  const set = (re, to) => { if ((page.match(re) || []).length !== 1) fail('expected once: ' + re); page = page.replace(re, () => to); };
  set(/<title>[^<]*<\/title>/g, `<title>${title}</title>`);
  set(/<meta name="description" content="[^"]*">/g, `<meta name="description" content="${words}">`);
  set(/<meta property="og:title" content="[^"]*">/g, `<meta property="og:title" content="${title}">`);
  set(/<meta property="og:description" content="[^"]*">/g, `<meta property="og:description" content="${words}">`);
  set(/<meta property="og:image" content="[^"]*">/g, '<meta property="og:image" content="https://howtoprayforthesickandexpectamiracle.com/church/app/link.jpg">');
  set(/<meta property="og:image:alt" content="[^"]*">/g, `<meta property="og:image:alt" content="${title}.">`);
  for (const id of ['app', 'price', 'yes', 'book', 'reserve', 'tell']) if (page.split(`id="${id}"`).length !== 2) fail('expected once on /church: ' + id);
  if (/<!--|Twelve Pack|pay nothing, ever|donat/i.test(main)) fail('a word that should not be there is on /church');
  writeFileSync(`${ROOT}/church.html`, page);

  mkdirSync(`${ROOT}/church/app`, { recursive: true });
  for (const f of ['code.webp', 'prayed.webp', 'counted.webp', 'church.webp', 'link.jpg', 'church.js']) writeFileSync(`${ROOT}/church/app/${f}`, get('files/' + f));

  let privacy = readFileSync(`${ROOT}/privacy.html`, 'utf8');
  const forty = privacy.match(/ *<li>If you join the forty days of prayer:[^\n]*\n/);
  if (!forty) fail('/privacy has no line about the forty days');
  privacy = once(privacy, forty[0], forty[0] + '    <li>If you reserve a year in the app for your church: the name, town, country and size of your church, your name and email address, and what you tell us your church can pay. We use these only to write to you about it.</li>\n');
  writeFileSync(`${ROOT}/privacy.html`, privacy);
  console.log('Church landing: /church sells the app, in Australian and American dollars, and a church can reserve its place.');
}
