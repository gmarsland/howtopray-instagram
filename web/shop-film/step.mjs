// 23 December 2026: the film "Someone is reading your back" on /shop, under the three promises. Press to play.
// The film and its picture are read from one fixed commit and checked. That commit must never be removed.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const FROM = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/088e50db1f09df2d994da82d5eaad686ec85e0cc/web/shop-film/';
const fail = (m) => { console.error('Shop film: ' + m); process.exit(1); };
mkdirSync('public/films', { recursive: true });
for (const [name, sum] of [['back-v1.mp4', 'b7694d58e1e8f5b2fa656bccd21735edb881ae56'], ['back-v1.webp', 'c1c1b90fcb17f1e755c978a9d30d19848d752123']]) {
  const r = await fetch(FROM + name), data = r.ok ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(0);
  if (createHash('sha1').update(data).digest('hex') !== sum) fail('could not read ' + name);
  writeFileSync('public/films/' + name, data);
}
const FILE = 'public/shop-ui.js', js = readFileSync(FILE, 'utf8');
const OLD = "The code on the back opens it on a phone.</span></li>' +\n      '</ul></div>';";
if (js.split(OLD).length !== 2) fail('the three promises were not found once');
writeFileSync(FILE, js.replace(OLD, () => OLD.slice(0, -1) + ` +
      '<section class="lx-sec lx-film" aria-labelledby="film-h"><div class="sh-wide">' +
      '<div class="lx-film-in"><video controls playsinline preload="none" width="1280" height="720" poster="/films/back-v1.webp" src="/films/back-v1.mp4" aria-label="A short film. A woman in a coffee queue scans the code on the back of a hoodie, a free prayer opens, and the man turns around and asks: Can I pray for you?"></video>' +
      '<div class="lx-film-t"><h2 id="film-h">What happens when you wear it</h2><p>Someone reads your back. They scan the code, and a free prayer opens, for them or for someone they love. Then you turn around.</p><p class="lx-ai">26 seconds, with music. Drawings and music made with AI. The designs are the real ones.</p></div></div></div></section>';`));
const CSS = 'public/shop.css';
writeFileSync(CSS, readFileSync(CSS, 'utf8') + `
/* 23 December 2026: the shop film */
.lx-film-in { display: grid; gap: 1.2rem clamp(1.4rem, 4vw, 3.5rem); align-items: center; }
.lx-film video { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; border-radius: 6px; background: #13233f; }
.lx-film h2 { font-size: clamp(1.65rem, 3.4vw, 2.4rem); line-height: 1.12; letter-spacing: -0.01em; }
.lx-film-t p { margin-top: .8rem; max-width: 34rem; }
@media (min-width: 860px) { .lx-film-in { grid-template-columns: 1.5fr 1fr; } }
`);
console.log('Shop film: under the three promises.');
