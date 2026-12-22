// 23 December 2026: on /cards, after the phone backgrounds, one quiet panel for the 52 prayers to print at home (US$7, in the shop).
// Every prayer on the page stays free. The picture is read from one fixed commit and checked. That commit must never be removed.
// If the price changes in Fourthwall, change it here.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const PIC = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/f90df8589c9f1c131d6c9b2c0ec3caf3fea390d7/web/print-set/52-prayers-v1.webp';
const PRICE = 'US$7', SHOP = '/shop/52-prayers-for-the-sick-to-print-at-home';
const fail = (m) => { console.error('Print set: ' + m); process.exit(1); };
const r = await fetch(PIC), data = r.ok ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(0);
if (createHash('sha1').update(data).digest('hex') !== '4a441d5cfad6044ea387a7c67c6d961ab10ac27f') fail('could not read the picture');
mkdirSync('public/books', { recursive: true });
writeFileSync('public/books/52-prayers-v1.webp', data);
const FILE = 'public/cards.html', NEXT = '<section class="band" aria-labelledby="ch1-h">', END = '</head>';
let page = readFileSync(FILE, 'utf8');
for (const mark of [NEXT, END]) if (page.split(mark).length !== 2) fail(mark + ' was not found once');
page = page.replace(END, () => `<style>
.ps { display: grid; grid-template-columns: minmax(0, 17rem) minmax(0, 1fr); gap: 2rem; align-items: center; max-width: 46rem; margin-inline: auto; }
.ps img { display: block; width: 100%; height: auto; border-radius: 8px; }
.ps .btn { margin-top: .3rem; }
@media (max-width: 40rem) { .ps { grid-template-columns: minmax(0, 1fr); gap: 1.3rem; text-align: center; } .ps > a { max-width: 19rem; margin-inline: auto; } }
</style>
</head>`).replace(NEXT, () => `<section class="band mist" id="print" aria-labelledby="print-h"><div class="wrap"><div class="ps">
  <a href="${SHOP}" tabindex="-1" aria-hidden="true"><img src="/books/52-prayers-v1.webp" width="800" height="800" loading="lazy" decoding="async" alt=""></a>
  <div class="stack">
    <h2 id="print-h">Would you like them on paper?</h2>
    <p>All 52 prayers as cards to print at home, tonight. Put one by the bed, one in your pocket, and one in the hand of someone who is caring for them.</p>
    <p class="muted">A download for American letter paper and A4, with 12 more cards to write on. Every prayer on this page stays free.</p>
    <p><a class="btn navy" data-print-set href="${SHOP}">See the printed cards, ${PRICE}</a></p>
  </div>
</div></div></section>
${NEXT}`);
page = page.replace('</body>', () => `<script>document.querySelector('[data-print-set]').addEventListener('click', function () { if (window.va) window.va('event', { name: 'Cards: printed set' }); });</script>
</body>`);
writeFileSync(FILE, page);
console.log('Print set: on the cards page.');
