// 23 December 2026: /church/yours, the page a church receives with the Twelve Pack, and the truer words about the pack on /church.
// Runs last, on the finished files. The build stops if a sentence it changes is not there.
import { readFileSync, writeFileSync } from 'node:fs';
const fail = (m) => { console.error('Pack: ' + m); process.exit(1); };
let church = readFileSync('public/church.html', 'utf8');
const shell = church;
const put = (from, to) => { if (church.split(from).length !== 2) fail('not found once in /church: ' + from.slice(0, 60)); church = church.replace(from, () => to); };
put('<strong>A poster with your own code,</strong> ready to print and put by the door.', '<strong>A poster with the name of your church,</strong> ready to print and put by the door. The code on it opens a free prayer.');
put('US$169 <span>or A$299 in Australia and New Zealand</span>', 'US$169 <span>or A$299 in Australia</span>');
put('data-to="anz">Australia or New Zealand, A$299</button>', 'data-to="au">Australia, A$299</button>');
put('<p class="buymsg" role="status" aria-live="polite"></p>', '<p>The books cannot be posted to other countries yet. The free kit works everywhere.</p>\n    <p class="buymsg" role="status" aria-live="polite"></p>');
writeFileSync('public/church.html', church);

const CSS = `
.gets { list-style: none; padding: 0; margin: 0; } .gets li { display: flex; flex-wrap: wrap; gap: 0.7rem 1rem; align-items: center; justify-content: space-between; border-top: 1px solid var(--rule); padding: 0.9rem 0; } .gets li > div { flex: 1 1 14rem; } .gets span { display: block; }
#church { width: 100%; font: inherit; font-size: 1.15rem; padding: 0.8rem; border: 1.5px solid var(--ink); border-radius: 6px; background: #fff; color: #262a31; } #church[aria-invalid] { border-color: #a3341f; }
#books { border: 1.5px solid var(--gold); padding: 1rem; }`;
let html = shell.replace(/<main id="main">[\s\S]*<\/main>/, () => '<main id="main">\n' + readFileSync('scripts/pack-yours.html', 'utf8') + '</main>')
  .replace(/<title>[^<]*<\/title>/, '<title>Your forty days · How to Pray for the Sick and Expect a Miracle</title>\n<meta name="robots" content="noindex">\n<meta name="referrer" content="no-referrer">')
  .replace(/<link rel="canonical"[^>]*>\n?/, '').replace(/<meta (property="og:|name="description")[^>]*>\n?/g, '')
  .replace(/<script[^>]*_vercel\/insights[^>]*><\/script>\n?/g, '') // the address can carry a payment number, so this page is not counted
  .replace('</style>', () => CSS + '</style>');
if (!/Opening your pack/.test(html) || /insights|canonical/.test(html) || /data-send-page/.test(html)) fail('the page was not made as it should be');
writeFileSync('public/church/yours.html', html);
console.log('Pack: /church/yours is written, and /church says what the pack is.');
