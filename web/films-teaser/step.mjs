// 23 December 2026: the films teaser at the top of /films. Press to play, like the four films under it.
// The film and its picture are read from one fixed commit and checked. That commit must never be removed.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const FROM = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/9948a367390551c5bf4d338abb60fd6472fc7dae/web/films-teaser/';
const fail = (m) => { console.error('Films teaser: ' + m); process.exit(1); };
mkdirSync('public/films', { recursive: true });
for (const [name, sum] of [['teaser-v1.mp4', '45f1e1ca8b1a662ed0cb1c45635c57f2dbd1e2ef'], ['teaser-v1.webp', '09471b823769164324f4aec1e1d905582c92764b']]) {
  const r = await fetch(FROM + name);
  const data = r.ok ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(0);
  if (createHash('sha1').update(data).digest('hex') !== sum) fail('could not read ' + name);
  writeFileSync('public/films/' + name, data);
}
const FILE = 'public/films.html', LIST = '<div class="filmlist">';
const page = readFileSync(FILE, 'utf8');
if (page.split(LIST).length !== 2) fail('the list of films was not found once');
const rows = [
  ['0:00', 'Four people, one after another, with black between them. A man with leprosy holds a rag to his mouth. A woman stands behind Jesus in a crowd. A blind man sits at a wall while people walk past. A man who cannot walk is carried by his friends.', 'On screen: “No one would touch him.” “Anyone who touched her became unclean.” “They told the blind man to be quiet.” “Lame from birth.”'],
  ['0:11', 'Each of them, close.', 'The man with leprosy: “If You are willing, You can make me clean.” The woman: “If only I touch His garments,” The blind man: “Son of David, have mercy on me!” Peter, to the man at the gate: “Look at us!”'],
  ['0:21', 'Moments from all four films, faster and faster: a hand held out, a hand on a robe, feet that stand, a man leaping, eyes that open. The face of Jesus is not shown.', 'Peter: “In the name of Jesus Christ of Nazareth,”'],
  ['0:31', 'Black, and silence.', 'Jesus: “What do you want Me to do for you?”'],
  ['0:36', 'The gold cross and sun.', 'On screen: “Jesus is the healer. Four short films from the Bible. Free to watch. Keep seeing your doctor.”'],
].map(([t, a, b]) => `<div class="tr-row"><dt>${t}</dt><dd><p>${a}</p><p>${b}</p></dd></div>`).join('');
writeFileSync(FILE, page.replace(LIST, () => `${LIST}
<article class="film" id="teaser" aria-labelledby="teaser-h">
  <div class="player" data-mp4="/films/teaser-v1.mp4" data-poster="/films/teaser-v1.webp" data-title="All four films in 41 seconds"><a class="yt-start" href="/films/teaser-v1.mp4" aria-label="Play all four films in 41 seconds"><img src="/films/teaser-v1.webp" alt="" width="1280" height="720" decoding="async"><span class="play-pill"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#d6b668"/><path d="M13 10l10 6-10 6z" fill="#13233f"/></svg>Play</span></a></div>
  <div class="film-words stack">
    <h2 id="teaser-h">What do you want Me to do for you?</h2>
    <p class="film-ref">All four films <span>41 seconds</span></p>
    <p>Four people no one could help, and the question Jesus asked one of them. Start here, with the sound on. Then watch each story below.</p>
    <p class="film-made">The pictures, the music and the voices were made with artificial intelligence. The words spoken are from the Bible (Mark 1:40, 5:28, 10:48 and 10:51, and Acts 3:4 and 3:6, Berean Standard Bible). The lines on the black screens are our own.</p>
    <details class="film-tr"><summary>Read the transcript</summary><div class="tr-in"><p class="muted">Every word that is heard or shown, with what is seen.</p><dl class="tr">${rows}</dl></div></details>
  </div>
</article>`));
console.log('Films teaser: at the top of the films page.');
