// The prayer pages of the twelve creative helpers (25 December 2026), joined into one set. set.mjs and parts/ are theirs; this file only puts the pages in their places.
// /night becomes the page for one thumb and tired eyes, and the page it was moves to /night/lamp. /grief leads to the page for a person who is grieving.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const NEW = '/films/prayer-pages-v1/';
// a page that was drawn by itself still has to be counted, and the search and the sitemap have to know it
const more = (p, t, stop) => { if (!t.includes('/_vercel/insights/script.js')) { if (!t.includes('</head>')) stop('no head on ' + p); t = t.replace('</head>', '<script defer src="/_vercel/insights/script.js"></script>\n</head>'); } return t; };
export default async (get, root = '') => {
  const P = root + 'public/', S = resolve(root + 'scripts/prayer-set') + '/', stop = (w) => { console.error('Prayer pages: ' + w); process.exit(1); };
  const put = (to, data) => { mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, data); };
  for (const f of get.all) if (f === 'set.mjs' || f.startsWith('parts/')) put(S + f, get(f));
  const { PAGES, NEW: MADE, anyPrayer } = await import(pathToFileURL(S + 'set.mjs').href);
  const at = (p) => P + (p === '/' ? 'index' : p.slice(1)) + '.html', read = (p) => existsSync(at(p)) ? readFileSync(at(p), 'utf8') : stop('no page ' + p);
  const old = Object.fromEntries([...Object.keys(PAGES), '/night'].map((p) => [p, read(p)])), done = {};
  try {
    for (const [p, change] of Object.entries(PAGES)) done[p] = change(old[p]);
    for (const [p, [from, change]] of Object.entries(MADE)) done[p] = change(old[from]);
  } catch (e) { stop(e.message); }
  done['/night'] = String(get('files/night/index.html')); done['/light-a-window'] = String(get('files/light-a-window/index.html'));
  done['/grief'] = done['/prayer/for-someone-who-is-grieving'];
  for (const f of get.all) if (f.startsWith('files/') && !f.endsWith('index.html')) put(P + f.slice(6), get(f));
  for (const [p, t] of Object.entries(done)) put(at(p), more(p, t, stop));
  // last: "Read it on one page" for every page that has a prayer
  let whole = 0; try { for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html') && x !== 'night.html')) { const h = readFileSync(P + f, 'utf8'), k = anyPrayer(h); if (k !== h) { writeFileSync(P + f, k); whole++; } } } catch (e) { stop(e.message); }
  const site = 'https://howtoprayforthesickandexpectamiracle.com', M = P + 'sitemap.xml', F = P + 'find.json';
  if (existsSync(M)) { let m = readFileSync(M, 'utf8'); for (const p of ['/tell', '/light-a-window']) if (!m.includes(site + p + '<')) m = m.replace('</urlset>', `<url><loc>${site}${p}</loc></url>\n</urlset>`); writeFileSync(M, m); }
  if (existsSync(F)) { const l = JSON.parse(readFileSync(F, 'utf8')); for (const r of JSON.parse(get('find-rows.json'))) if (!l.some((x) => x[1] === site + r[1])) l.push([r[0], site + r[1], r[2], r[3]]); writeFileSync(F, JSON.stringify(l)); }
  console.log(`Prayer pages: ${Object.keys(done).join(' ')}, on one page ${whole}`);
};
