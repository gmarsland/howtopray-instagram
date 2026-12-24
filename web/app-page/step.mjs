// 24 December 2026: the app's own page, /the-app (web/app-page in gmarsland/howtopray-instagram). Runs last.
// It writes public/the-app.html and its files in /films/app-v1/ (kept a year by browsers: a changed file needs a new name, or a new ?number in the page),
// puts /the-app in the site map in place of /app, and lets the foot of every page lead to it.
// /app sends people here by a temporary redirect in vercel.json, never a permanent one. When the app is open that line is gone, and the loader asks for open.html (the third argument).
import { existsSync, rmSync, readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
const fail = (m) => { console.error('App page: ' + m); process.exit(1); };
export default function build(get, root = '', open = false) {
  const pub = root + 'public', to = pub + '/films/app-v1/', page = String(get(open ? 'open.html' : 'page.html'));
  mkdirSync(to, { recursive: true });
  for (const f of get.all) if (f.startsWith('files/')) writeFileSync(to + f.slice(6), get(f));
  for (const [, f] of page.matchAll(/\/films\/app-v1\/([\w.-]+)/g)) if (!existsSync(to + f)) fail('the page names a file that is not there: ' + f);
  writeFileSync(pub + '/the-app.html', page);
  if (open) rmSync(pub + '/app.html', { force: true });   // the website's older page at /app: that address is the app's own now
  const map = pub + '/sitemap.xml', xml = readFileSync(map, 'utf8'), now = xml.replace(/(<loc>https:\/\/[^<]+)\/app<\/loc>/, '$1/the-app</loc>');
  if (!now.includes('/the-app</loc>')) fail('the site map');
  writeFileSync(map, now);
  const old = /<a href="\/app"( aria-current="page")?>Help build the prayer app<\/a>/g; let n = 0;
  (function walk(d) { for (const f of readdirSync(d)) { const p = d + '/' + f; if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) { const t = readFileSync(p, 'utf8'), s = t.replace(old, '<a href="/the-app">The free prayer app</a>'); if (s !== t) { writeFileSync(p, s); n++; } } } })(pub);
  console.log(`App page: ${get.all.length} files; the foot of ${n} pages leads to it.`);
}
