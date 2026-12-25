// The page that is not here: a hillside at night, ninety-nine sheep in the fold, and one to find (Luke 15:4-6).
// The way to the shop is always in sight. Without the script the lamp stands still and the sheep can be seen.
import { page } from './shell.mjs';

const SHEEP = '<symbol id="ls-s" viewBox="0 0 40 30"><path d="M12 21v7M17 22v6M26 22v6M31 21v7" stroke="#6b6250" stroke-width="2.2" stroke-linecap="round"/><path d="M9 21a5 5 0 0 1-2-9 6 6 0 0 1 8-6 7 7 0 0 1 11-1 6 6 0 0 1 8 5 5.500 5.500 0 0 1 0 10 6 6 0 0 1-8 2 7 7 0 0 1-9 0 6 6 0 0 1-8-1z" fill="#f5f0e4"/><path d="M4 9c2-2.500 6-2 7 .5 1 3-1 7-4 7-3.500 0-5-4.500-3-7.500z" fill="#4a4336"/><path d="M10 9.500l4-1.500" stroke="#4a4336" stroke-width="2" stroke-linecap="round"/></symbol>';
// ninety-nine, in rows that grow towards you; the numbers are fixed, so that every build is the same
function fold() {
  let out = '', n = 0, seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let row = 0; row < 9; row++) for (let i = 0; i < 11; i++) {
    const s = 17 + row * 2.2, x = 8 + i * 35 + (row % 2) * 14 + (r() - 0.5) * 12, y = 14 + row * 20 + (r() - 0.5) * 7, flip = r() > 0.5; n++;
    out += `<use href="#ls-s" width="${s.toFixed(1)}" height="${(s * 0.75).toFixed(1)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})${flip ? ` translate(${s.toFixed(1)} 0) scale(-1 1)` : ''}"/>`;
  }
  if (n !== 99) throw new Error('the fold holds ' + n);
  return out;
}

const main = `<section class="ls" data-lost>
<div class="ls-words"><h1>This page is not here.</h1><p class="ls-say" role="status">But ninety-nine sheep are. One is out in the dark. Can you find it?</p>
<p class="ls-go"><a class="btn lx-btn-gold" href="/">See the shop</a></p></div>
<div class="ls-hill">
<svg class="ls-land" viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true"><path d="M0 190C190 90 330 120 520 175S900 60 1200 150V600H0z" fill="#22375c"/><path d="M0 300C260 210 470 250 700 290S1020 230 1200 270V600H0z" fill="#2b4269"/><path d="M0 430C300 350 620 380 800 420S1080 400 1200 390V600H0z" fill="#344d76"/></svg>
<svg class="ls-fold" viewBox="0 0 420 215" aria-hidden="true">${SHEEP}${fold()}</svg>
<span class="ls-dark" aria-hidden="true"></span>
<button type="button" class="ls-one" aria-label="The lost sheep"><svg viewBox="0 0 40 30" aria-hidden="true"><use href="#ls-s"/></svg></button>
</div></section>`;

export const lostPage = () => page({ title: 'Page not found · Jesus is the healer', description: 'This page is not here.', path: '/404', noindex: true })
  .replace(/<main[\s\S]*?<\/main>/, (m) => m.match(/<main[^>]*>/)[0] + main + '</main>')
  .replace('</head>', '<link rel="stylesheet" href="/lost.css"><script src="/lost.js" defer></script></head>')
  .replace(/<script src="\/shop-ui\.js" defer><\/script>\n/, '').replace(/ *<button type="button" id="sh-bagbtn".*?<\/button>\n/, '');
