// 23 December 2026: /wear, the page behind the code on the clothes, says the line of the song: "Somebody told you", the prayer, "Tell somebody".
import { readFileSync, writeFileSync } from 'node:fs';
const FILE = 'public/wear.html';
let html = readFileSync(FILE, 'utf8');
function put(from, to) {
  if (html.split(from).length !== 2) { console.error('Wear, tell somebody: not found once: ' + from.slice(0, 60)); process.exit(1); }
  html = html.replace(from, () => to);
}
put('<h1>Jesus is the healer.</h1><p class="lede">You followed the code. Here is a prayer,', '<p class="wr-told">Somebody told you</p><h1>Jesus is the healer.</h1><p class="lede">Here is a prayer,');
put('  <h2 class="center">Take the next step</h2>\n', `</div></section>
<section class="wr-tell" aria-labelledby="tell-h"><div class="wrap narrow"><h2 id="tell-h">Tell somebody</h2><p>Who do you know who is sick? Send them this prayer. It is free.</p>
  <p><button class="btn wr-send" type="button" data-tell>Send the prayer</button></p><p class="wr-said" role="status" aria-live="polite"></p></div></section>
<section class="band"><div class="wrap stack-lg">
  <h2 class="center">Take the next step</h2>
`);
put('\n.wr-near {', `
.wr-told { margin: 0 0 0.5rem; font-family: var(--serif); font-style: italic; font-size: clamp(1.5rem, 5vw, 2.1rem); line-height: 1.2; color: var(--ink); }
.wr-tell { background: #13233f; color: #f5f0e4; text-align: center; padding-block: clamp(2.6rem, 7vw, 4.4rem); }
.wr-tell h2 { color: #f5f0e4; font-size: clamp(2.3rem, 7vw, 3.6rem); line-height: 1.05; }
.wr-tell p { margin-top: 0.9rem; font-size: 1.2rem; }
.wr-tell .wr-send { background: #d6b668; border-color: #d6b668; color: #13233f; min-width: 15rem; cursor: pointer; }
.wr-tell .wr-send:hover { background: #e6cb85; }
.wr-tell .wr-said { overflow-wrap: anywhere; min-height: 1.5em; font-size: 1rem; }
.wr-near {`);
put('<script src="/site.js" defer></script>', `<script src="/site.js" defer></script>
<script>
(function () {
  var b = document.querySelector('[data-tell]'), said = document.querySelector('.wr-said');
  var url = location.origin + '/pray?utm_source=share&utm_medium=friend&utm_content=wear', text = 'I thought of you. Here is a short, free prayer.';
  function copy() {
    function show() { said.textContent = 'Copy this link: ' + url; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + ' ' + url).then(function () { said.textContent = 'The link is copied. Paste it into a message.'; }, show); else show();
  }
  b.addEventListener('click', function () {
    if (window.va) window.va('event', { name: 'Tell somebody: from the code' });
    if (navigator.share) navigator.share({ title: 'A free prayer', text: text, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
    else copy();
  });
})();
</script>`);
writeFileSync(FILE, html);
console.log('Wear: somebody told you, tell somebody.');
