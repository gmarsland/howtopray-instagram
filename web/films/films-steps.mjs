// 23 December 2026: the films page, asked for in plan/circle-map.md (row 8).
// Under each film, a button that sends that one film. Under the four films, the free audiobook. The book offer below it is unchanged.
// The page also gets a link picture, read from one fixed commit and checked, so that a film sent to a friend shows a picture.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const fail = (m) => { console.error('Films steps: ' + m); process.exit(1); };
const FILE = 'public/films.html';
let page = readFileSync(FILE, 'utf8');
const swap = (find, make) => {
  const n = page.split(find).length - 1;
  if (n !== 1) fail('expected once, found ' + n + ': ' + find.slice(0, 60));
  page = page.replace(find, () => make);
};

const picture = await fetch('https://raw.githubusercontent.com/gmarsland/howtopray-instagram/1ba110084267bd82e02b967b090913da866bb477/web/films/link-films.jpg');
const data = picture.ok ? Buffer.from(await picture.arrayBuffer()) : Buffer.alloc(0);
if (createHash('sha1').update(data).digest('hex') !== '030260f1790141ffa368b0f55ac30e3df16af07a') fail('the link picture could not be read');
mkdirSync('public/link', { recursive: true });
writeFileSync('public/link/films.jpg', data);
swap('<meta name="theme-color"', `<meta property="og:image" content="${SITE}/link/films.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A gold sun with a cross on navy, and the words: The films. Bible healings, told in the words of the Bible.">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color"`);

const FILMS = [
  ['i-am-willing', 'I am willing', '53 seconds', 'Mark 1'],
  ['daughter', 'Daughter', '55 seconds', 'Mark 5'],
  ['in-the-name-of-jesus', 'In the name of Jesus', '56 seconds', 'Acts 3'],
  ['call-him', 'Call him', '57 seconds', 'Mark 10'],
];
const LINE = '<p class="film-send">Send it to two people this week: someone who is sick, and someone who has stopped hoping.</p>';
if (page.split(LINE).length - 1 !== FILMS.length) fail('the line "Send it to two people" was not found four times');
for (const [slug, title, length, book] of FILMS) {
  const at = page.indexOf(LINE, page.indexOf(`<article class="film" id="${slug}"`));
  if (at < 0 || !page.includes(`<article class="film" id="${slug}"`)) fail('film not found: ' + slug);
  const button = `<div class="film-pass"><button class="btn line" type="button" data-send-film="${slug}" data-title="${title}" data-words="I thought of you. This is a short film of a healing in the Bible: ${title}, from ${book}. It is ${length} long.">Send this film</button><span class="sendmsg" role="status" aria-live="polite"></span></div>`;
  page = page.slice(0, at + LINE.length) + '\n    ' + button + page.slice(at + LINE.length);
}

swap('<section class="band offer mist" aria-labelledby="offer-h">', `<section class="band film-listen" aria-labelledby="film-listen-h">
  <div class="wrap narrow stack center">
    <h2 id="film-listen-h">Did someone come to mind?</h2>
    <p>I wrote a book to help you pray for them, and I read it aloud for you, a chapter at a time. The whole audiobook is free, for your first name and email.</p>
    <p><a class="btn gold" href="/audiobook?utm_source=films">Listen free</a></p>
  </div>
</section>
<section class="band offer mist" aria-labelledby="offer-h">`);

swap('</body>', `<script>
document.querySelectorAll('[data-send-film]').forEach(function (b) {
  b.addEventListener('click', function () {
    var slug = b.getAttribute('data-send-film'), words = b.getAttribute('data-words'), msg = b.parentNode.querySelector('.sendmsg');
    var url = location.origin + '/films?utm_source=sent-film&utm_content=' + slug + '#' + slug;
    function byHand() { msg.textContent = 'Copy this link: ' + url; }
    function copy() {
      try { navigator.clipboard.writeText(words + ' ' + url).then(function () { msg.textContent = 'The words and the link are copied. Paste them into a message.'; }, byHand); } catch (e) { byHand(); }
    }
    if (!navigator.share) { copy(); return; }
    navigator.share({ title: b.getAttribute('data-title'), text: words, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
  });
});
</script>
</body>`);
writeFileSync(FILE, page);
writeFileSync('public/site.css', readFileSync('public/site.css', 'utf8') + `
.film-pass{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem 1rem}.film-pass .btn{font-size:1.05rem}.film-pass .sendmsg:empty{display:none}
.film-listen{padding-block:clamp(2.4rem,6vw,4rem);border-top:1px solid var(--rule)}
`);
console.log('Films steps: four send buttons, the free audiobook and the link picture.');
