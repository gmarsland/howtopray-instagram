// Instagram and YouTube as two clear buttons at the foot of every page, and, once "big" is true in places.json, one line after Amen on /pray and at the end of the films on /films.
// This step runs last. To take it away: take it out of patch-last.mjs, and the small line of text that was there comes back.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
const NEW = '/films/follow-v1/', V = '1', IG = 'https://www.instagram.com/howtoprayforthesick/', YT = 'https://www.youtube.com/@HowtoPrayfortheSick';
const fail = (m) => { console.error('Follow: ' + m); process.exit(1); };
const NOT = /^\/(404|app|church\/slides|shop|wear|home)$/;
const SAY = { '/es': 'Síguenos', '/pt': 'Siga' };
const icon = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">${d}</svg>`;
const CAMERA = icon('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="16.8" cy="7.2" r=".6" fill="currentColor"/>');
const PLAY = icon('<rect x="2.5" y="5" width="19" height="14" rx="4.5"/><path d="M10 9.2v5.6l5-2.8z" fill="currentColor" stroke-linejoin="round"/>');
const two = (yt = YT) => `<a href="${IG}" rel="noopener">${CAMERA}Instagram</a><a href="${yt}" rel="noopener">${PLAY}YouTube</a>`;
export default (get, root = './') => {
  const P = JSON.parse(get('places.json')), pages = []; let n = 0;
  const walk = (d) => { for (const f of readdirSync(root + 'public' + d, { withFileTypes: true })) { if (f.isDirectory()) { if (!/^\/(films|fonts|shop|books|podcast)/.test(d + '/' + f.name)) walk(d + '/' + f.name); } else if (f.name.endsWith('.html')) pages.push(d + '/' + f.name.slice(0, -5)); } };
  walk('');
  for (const p of pages) {
    const path = p === '/index' ? '/' : p; if (NOT.test(path)) continue;
    const file = root + 'public' + p + '.html'; let t = readFileSync(file, 'utf8');
    const start = t.lastIndexOf('<footer'); if (start < 0 || !t.includes('</head>') || !/<\/body>/.test(t)) fail('the foot of ' + path);
    let foot = t.slice(start);
    const row = `<p class="follow-us${/<p class="glory">/.test(foot) && !path.startsWith('/course') ? ' mid' : ''}"><span>${SAY[path] || 'Follow along'}</span>${two()}</p>`;
    /* the two that now have a button leave the small line, and the others stay in it */
    foot = foot.replace(/(<p(?: class="follow")?>)(?:Follow|Síguenos|Siga): <a href=["']https:\/\/www\.instagram[^>]*>Instagram<\/a>,? <a href=["']https:\/\/www\.youtube[^>]*>YouTube<\/a>,? ?([\s\S]*?)<\/p>/, (m, a, rest) => rest ? `${a}Also on: ${rest}</p>` : '');
    if (/instagram\.com/.test(foot)) fail('a second Instagram link at the foot of ' + path);
    const glory = foot.match(/<p class="(?:glory|big)">[^<]*<\/p>/), open = foot.match(/^<footer[^>]*>\s*(?:<div class=['"]wrap['"]>)?/);
    foot = glory ? foot.replace(glory[0], () => glory[0] + '\n  ' + row) : foot.replace(open[0], () => open[0] + '\n' + row);
    t = t.slice(0, start) + foot;
    if (P.big && path === '/pray') { let k = 0; t = t.replace(/<p class='pn-again'>/g, (m) => { k++; return `<p class="follow-us said"><span>${P.line}</span>${two()}</p>${m}`; }); if (k !== 2) fail('the end of the prayer'); }
    if (P.big && path === '/films') { const a = /<p class="film-follow">There is a new short video on my YouTube channel[\s\S]*?<\/p>/; if (!a.test(t)) fail('the line under the films'); t = t.replace(a, () => `<p class="follow-us said mid"><span>${P.line}</span>${two(YT + '?sub_confirmation=1')}</p>`); }
    t = t.replace('</head>', () => `<link rel="stylesheet" href="${NEW}follow.css?${V}">\n</head>`).replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script src="${NEW}follow.js?${V}" defer></script>\n</body>`);
    writeFileSync(file, t); n++;
  }
  mkdirSync(root + 'public' + NEW, { recursive: true });
  for (const f of ['follow.css', 'follow.js']) writeFileSync(root + 'public' + NEW + f, get(f));
  console.log(`Follow: two buttons on ${n} pages${P.big ? ', and a line on /pray and /films' : ''}.`);
};
