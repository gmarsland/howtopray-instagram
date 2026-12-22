// 23 December 2026: the book film in the book offer on the home page, under the two books and their buttons. Press to play.
// The film and its picture are read from one fixed commit and checked. That commit must never be removed.
// Two events go to Vercel Analytics: "Book film: played", and "Book film: then a buy button" when the same visitor
// presses a buy button after playing it.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const FROM = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/d9f444b7b0e5df7ba2cf65ee87a2ac6ccb502715/web/book-film/';
const fail = (m) => { console.error('Book film: ' + m); process.exit(1); };
mkdirSync('public/books', { recursive: true });
for (const [name, sum] of [['book-film-v1.mp4', '0e19773d4dfb94c67e08d4f670fd82aae0c2bbbe'], ['book-film-v1.webp', '09784a7e6c7aad4a5d5b3c5a02f7582438128211']]) {
  const r = await fetch(FROM + name);
  const data = r.ok ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(0);
  if (createHash('sha1').update(data).digest('hex') !== sum) fail('could not read ' + name);
  writeFileSync('public/books/' + name, data);
}
const FILE = 'public/index.html', EACH = '<p class="offer-each">';
let page = readFileSync(FILE, 'utf8');
for (const mark of [EACH, '</body>']) if (page.split(mark).length !== 2) fail(mark + ' was not found once');
page = page.replace(EACH, () => `<figure class="bookfilm">
      <div class="bf-frame"><video id="bookfilm" src="/books/book-film-v1.mp4" poster="/books/book-film-v1.webp" width="1280" height="720" preload="none" playsinline controls aria-label="A film about the book, 31 seconds, read by Graham Marsland"></video><button type="button" class="bf-play" hidden><svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#13233f"/><path d="M13 10l10 6-10 6z" fill="#d6b668"/></svg>Hear why he wrote it</button></div>
      <figcaption class="muted">31 seconds. The voice is Graham’s own, from the audiobook. The drawings and the music were made with artificial intelligence.</figcaption>
    </figure>
    ${EACH}`).replace('</body>', () => `<script>
(function () {
  var v = document.getElementById('bookfilm'), b = document.querySelector('.bf-play'), played = false, told = false;
  function count(name) { if (window.va) window.va('event', { name: name }); }
  v.controls = false; b.hidden = false;
  b.addEventListener('click', function () { b.hidden = true; v.controls = true; v.focus({ preventScroll: true }); var p = v.play(); if (p) p.catch(function () {}); });
  v.addEventListener('playing', function () { if (!played) { played = true; count('Book film: played'); } });
  document.addEventListener('click', function (e) {
    if (played && !told && e.target.closest('a[href^="/buy/"]')) { told = true; count('Book film: then a buy button'); }
  });
})();
</script>
</body>`);
writeFileSync(FILE, page);
writeFileSync('public/site.css', readFileSync('public/site.css', 'utf8') + `
/* ---- the book film in the offer (23 December 2026) ---- */
.bookfilm { margin: 1.8rem auto 0; max-width: 34rem; }
.bf-frame { position: relative; aspect-ratio: 16 / 9; border: 1px solid #d6b668; border-radius: 8px; overflow: hidden; background: #13233f; }
.bf-frame video { display: block; width: 100%; height: 100%; object-fit: cover; }
.bf-play { position: absolute; left: 50%; bottom: 9%; transform: translateX(-50%); display: inline-flex; align-items: center; gap: .55rem; min-height: 2.9rem; padding: .35rem 1.15rem .35rem .5rem; border: 0; border-radius: 99px; background: #d6b668; color: #13233f; font: 700 1.05rem/1.2 var(--sans); white-space: nowrap; cursor: pointer; }
.bf-play[hidden] { display: none; }
.bookfilm figcaption { margin: .7rem auto 0; max-width: 30rem; font-size: .95rem; text-wrap: pretty; }
`);
console.log('Book film: in the book offer on the home page.');
