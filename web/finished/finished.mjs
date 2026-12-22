// 23 December 2026: /finished, the page that the puzzles open.
//   The puzzle called "The code" is one large code. Finished, it can be scanned, and it opens this page.
//   Its address is printed on things people own. Never remove the page, and never change its address.
// It also adds "finished" to the places where a tap of "I prayed for someone" is counted (api/prayed.js).
// Runs last, on the finished files. The build stops if a text to change is not found the expected number of times.
import { readFileSync, writeFileSync } from 'node:fs';

const SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const fail = (m) => { console.error('Finished: ' + m); process.exit(1); };
const read = (p) => readFileSync(p, 'utf8');
const swap = (text, find, put, times, where) => {
  const n = text.split(find).length - 1;
  if (n !== times) fail(`expected ${times} of "${find.slice(0, 60)}" in ${where}, found ${n}`);
  return text.split(find).join(put);
};

writeFileSync('api/prayed.js', swap(read('api/prayed.js'), "'christmas', 'email', 'page'", "'christmas', 'email', 'finished', 'page'", 1, 'api/prayed.js'));

const shell = read('public/prayed.html');
const header = shell.match(/<a class="skip"[\s\S]*?<\/header>/)?.[0], footer = shell.match(/<footer>[\s\S]*?<\/footer>/)?.[0], thanks = shell.match(/<style>\.prayed-t[\s\S]*?<\/style>/)?.[0];
if (!header || !footer || !thanks) fail('the header, the footer or the thank you style was not found in prayed.html');
const title = 'You finished it';
const description = 'You finished the puzzle. Here is what it says, and a prayer to pray together before it goes back in the box.';
const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · How to Pray for the Sick and Expect a Miracle</title>
<meta name="description" content="${description}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${SITE}/finished">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}/finished">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${SITE}/link/send-a-prayer.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#13233f">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gelasio:ital,wght@0,400;0,700;1,400;1,700&family=Carlito:ital,wght@0,400;0,700;1,400&display=swap">
<link rel="stylesheet" href="/site.css">
<script defer src="/_vercel/insights/script.js"></script>
${thanks}
<style>
.fin { background: radial-gradient(90% 80% at 50% 30%, #22406a 0%, #13233f 72%); color: #f5f0e4; text-align: center; overflow: hidden; }
.fin .wrap { padding-block: clamp(3rem, 12vw, 5.5rem) clamp(3rem, 10vw, 5rem); }
.fin .lab { font-weight: 700; font-size: 0.95rem; letter-spacing: 0.2em; margin-right: -0.2em; text-transform: uppercase; color: #d6b668; }
.fin h1 { font-family: var(--serif); font-weight: 400; line-height: 1.02; margin-top: 1.1rem; color: #f5f0e4; }
.fin h1 b { display: block; font-size: clamp(4.4rem, 24vw, 10rem); letter-spacing: 0.02em; }
.fin h1 i { display: block; font-size: clamp(1.9rem, 9vw, 3.6rem); color: #d6b668; margin-top: 0.1em; }
.fin p.on { font-size: 1.25rem; max-width: 30rem; margin: 1.8rem auto 0; color: #dfe3ea; text-wrap: pretty; }
.fin .btn { background: #d6b668; color: #13233f; margin-top: 1.6rem; }
.fin h1 span { display: inline-block; }
@media (prefers-reduced-motion: no-preference) {
  .fin h1 span { animation: fit 0.9s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--i) * 0.11s); }
  .fin h1 i, .fin p.on, .fin .btn { animation: rise 0.8s ease-out 0.95s both; }
  @keyframes fit { from { opacity: 0; transform: translate(var(--x), var(--y)) rotate(var(--r)); } }
  @keyframes rise { from { opacity: 0; } }
}
.say { font-weight: 700; font-style: normal; border-bottom: 1.5px dotted var(--gold); padding-inline: 0.1em; }
.prayer p + p { margin-top: 0.7rem; }
.finds { list-style: none; padding: 0; margin: 1.8rem auto 0; display: grid; gap: 0.2rem 1.6rem; grid-template-columns: 1fr; max-width: 60rem; }
@media (min-width: 38rem) { .finds { grid-template-columns: 1fr 1fr; } }
@media (min-width: 60rem) { .finds { grid-template-columns: 1fr 1fr 1fr; } }
.finds li { display: grid; grid-template-columns: 3.4rem 1fr; gap: 0.9rem; align-items: center; padding: 0.55rem 0; }
.finds svg { width: 3.4rem; height: 3.4rem; background: #13233f; border-radius: 5px; padding: 0.55rem; fill: none; stroke: #d6b668; stroke-width: 0.085; stroke-linecap: round; stroke-linejoin: round; }
.finds span { line-height: 1.35; } .finds small { display: block; font-size: 0.95rem; color: var(--muted); }
.acts { display: flex; flex-wrap: wrap; gap: 0.7rem; margin-top: 1.2rem; }
.wrap.narrow { max-width: calc(var(--measure) + 32px); }
</style>
</head>
<body>
${header}
<main id="main">
<section class="fin"><div class="wrap">
  <p class="lab">What it says</p>
  <h1 aria-label="JESUS is the healer."><b aria-hidden="true"><span style="--i:0;--x:-60px;--y:-70px;--r:-28deg">J</span><span style="--i:3;--x:20px;--y:90px;--r:22deg">E</span><span style="--i:1;--x:-10px;--y:-90px;--r:14deg">S</span><span style="--i:4;--x:50px;--y:70px;--r:-20deg">U</span><span style="--i:2;--x:70px;--y:-50px;--r:26deg">S</span></b><i aria-hidden="true">is the healer.</i></h1>
  <p class="on">You finished it. Before it goes back in the box, pray for someone who is sick. It takes less than a minute.</p>
  <a class="btn" href="#pray">Pray now</a>
</div></section>

<section class="band" id="pray"><div class="wrap narrow stack">
  <h2>Pray together</h2>
  <p>Who came to mind while you were looking for the last pieces? Say their name where you see <span class="say">their name</span>. One of you can read it aloud.</p>
  <div class="prayer">
    <p>Father, thank You that You are the LORD who heals. We bring <span class="say">their name</span> to You.</p>
    <p>Jesus, when a man asked if You were willing, You said, “I am willing.” You are the same yesterday and today and forever.</p>
    <p>We ask You to heal <span class="say">their name</span> completely. Take away the pain, and give them rest tonight.</p>
    <p>Thank You that You hear us. We expect You to do what You have said. All the glory goes to Jesus. Amen.</p>
  </div>
  <p><button type="button" class="btn navy" data-prayed="finished">We prayed for someone</button></p>
  <p class="small muted">We count the tap. We do not ask who you are, or who you prayed for.</p>
</div></section>

<section class="band mist" id="beside"><div class="wrap narrow stack">
  <h2>If they are sitting beside you</h2>
  <ol class="road one">
    <li><div><b>Ask first.</b> <span>“Can I pray for you?” If they say no, thank them and be kind.</span></div></li>
    <li><div><b>Ask what they need.</b> <span>“What would you like Jesus to do for you?”</span></div></li>
    <li><div><b>Lay your hand on them, with honour.</b> <span>Ask before you touch.</span></div></li>
    <li><div><b>Pray God’s Word, and speak in Jesus’ name.</b> <span>Keep it short.</span></div></li>
    <li><div><b>Ask what has changed.</b> <span>If there is still pain, pray again. They are not to blame.</span></div></li>
    <li><div><b>Give thanks.</b> <span>Point to Jesus.</span></div></li>
  </ol>
  <p class="keep">Never tell anyone to stop their medicine or miss their doctor. In an emergency, call emergency services first.</p>
  <p><a href="/pray?utm_source=puzzle#them">Pray for them step by step</a></p>
</div></section>

<section class="band" id="pictures"><div class="wrap">
  <h2 class="center">Did you find all twenty-four?</h2>
  <p class="center muted" style="margin-top:0.8rem">If your puzzle was the code, it is made of twenty-four little pictures. Every one is from the Gospels.</p>
  <ul class="finds">
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.75 0Q-.2 -.55 .45 0L.75 .35M-.75 0Q-.2 .55 .45 0L.75 -.35M-.51 -.05a.06 .06 0 1 0 .12 0a.06 .06 0 1 0 -.12 0M-.15 -.18Q-.02 0 -.15 .18"/></svg><span>Two small fish, in a boy’s lunch<small>John 6:9</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.72 .35Q-.8 -.4 0 -.4Q.8 -.4 .72 .35L-.72 .35M-.45 -.12L-.27 .12M-.1 -.12L.08 .12M.25 -.12L.43 .12"/></svg><span>Five barley loaves<small>John 6:9</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.25 -.7L.25 -.7M-.18 -.7L-.18 -.45Q-.65 -.2 -.5 .25Q-.4 .7 -.22 .72L.22 .72Q.4 .7 .5 .25Q.65 -.2 .18 -.45L.18 -.7M-.52 .05L.52 .05"/></svg><span>Water jars, filled to the brim<small>John 2:7</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.7 .05Q-.6 .55 0 .55Q.5 .5 .72 -.05Q.3 .05 .1 -.02L-.7 .05M-.68 .1Q-1 .3 -.55 .42M.72 -.12Q.5 -.4 .72 -.72Q.92 -.4 .72 -.12"/></svg><span>A lamp on its stand<small>Matthew 5:15</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.78 0L.78 0M-.27 -.27L.27 .27M0 -.78L0 .78M.27 -.27L-.27 .27"/></svg><span>The star they followed<small>Matthew 2:10</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.8 .25Q0 .38 .8 .25Q.55 .7 .4 .7L-.4 .7Q-.6 .65 -.8 .25M0 .3L0 -.78M.06 -.7Q.65 -.2 .6 .12L.06 .12"/></svg><span>The boat He slept in, in a storm<small>Mark 4:38</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M0 .8L0 -.6M0 -.3Q-.4 -.4 -.34 -.72Q-.02 -.65 0 -.3M0 -.3Q.4 -.4 .34 -.72Q.02 -.65 0 -.3M0 0Q-.4 -.1 -.34 -.42Q-.02 -.35 0 0M0 0Q.4 -.1 .34 -.42Q.02 -.35 0 0M0 .3Q-.4 .2 -.34 -.12Q-.02 -.05 0 .3M0 .3Q.4 .2 .34 -.12Q.02 -.05 0 .3"/></svg><span>Heads of grain, picked as they walked<small>Mark 2:23</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.7 0a.28 .28 0 1 0 .56 0a.28 .28 0 1 0 -.56 0M-.14 0L.72 0L.72 .28M.45 0L.45 .22"/></svg><span>The keys of the kingdom<small>Matthew 16:19</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.45 .75L-.45 -.25Q-.4 -.75 0 -.75Q.4 -.75 .45 -.25L.45 .75L-.45 .75M.19 .12a.06 .06 0 1 0 .12 0a.06 .06 0 1 0 -.12 0"/></svg><span>The door that opens when you knock<small>Matthew 7:7</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.1 -.8Q.05 -.6 0 -.45M-.48 -.28a.16 .16 0 1 0 .32 0a.16 .16 0 1 0 -.32 0M-.16 -.28a.16 .16 0 1 0 .32 0a.16 .16 0 1 0 -.32 0M.16 -.28a.16 .16 0 1 0 .32 0a.16 .16 0 1 0 -.32 0M-.32 .02a.16 .16 0 1 0 .32 0a.16 .16 0 1 0 -.32 0M0 .02a.16 .16 0 1 0 .32 0a.16 .16 0 1 0 -.32 0M-.16 .32a.16 .16 0 1 0 .32 0a.16 .16 0 1 0 -.32 0"/></svg><span>The vine<small>John 15:5</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.45 -.65L.45 -.65Q.45 0 0 .05Q-.45 0 -.45 -.65M0 .05L0 .6M-.32 .65L.32 .65"/></svg><span>The cup, after supper<small>Luke 22:20</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.62 0a.62 .62 0 1 0 1.24 0a.62 .62 0 1 0 -1.24 0M-.44 0a.44 .44 0 1 0 .88 0a.44 .44 0 1 0 -.88 0M0 -.22L0 .22"/></svg><span>The coin she swept the house to find<small>Luke 15:8</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.6 -.7L-.06 .7M-.6 -.7L-.66 .7M-.2 -.7L.18 .7M-.2 -.7L-.42 .7M.2 -.7L.42 .7M.2 -.7L-.18 .7M.6 -.7L.66 .7M.6 -.7L.06 .7M-.8 -.7L.8 -.7"/></svg><span>The nets that began to tear<small>Luke 5:6</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.6 .1L-.6 .7L.6 .7L.6 .1L-.6 .1M-.45 .1L-.45 -.45L0 -.78L.45 -.45L.45 .1M-.6 .4L.6 .4"/></svg><span>The well where He sat down, weary<small>John 4:6</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.5 -.05a.5 .34 0 1 0 1 0a.5 .34 0 1 0 -1 0M.41 -.25a.17 .17 0 1 0 .34 0a.17 .17 0 1 0 -.34 0M-.25 .28L-.25 .68M.22 .28L.22 .68"/></svg><span>The one that was lost<small>Luke 15:6</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.6 .6Q-.6 -.5 .6 -.6Q.5 .55 -.6 .6M-.6 .6L.25 -.25"/></svg><span>A leaf of the fig tree<small>Mark 13:28</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.65 .7L-.65 -.15L0 -.7L.65 -.15L.65 .7L-.65 .7M-.15 .7L-.15 .25L.15 .25L.15 .7"/></svg><span>The house with a hole in its roof<small>Mark 2:4</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.75 -.55L.75 -.55M-.4 -.55L-.4 .6L.4 .6L.4 -.55M-.4 .35L.4 .35"/></svg><span>The towel He washed their feet with<small>John 13:5</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.4 .05a.55 .55 0 1 0 1.1 0a.55 .55 0 1 0 -1.1 0M-.8 .62L.85 .62M0 -.25Q.3 -.35 .45 -.05"/></svg><span>The stone, rolled away<small>Matthew 28:2</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M0 .75L0 -.05M0 .2Q-.6 .2 -.6 -.35Q-.05 -.35 0 .2M0 -.05Q.6 -.05 .55 -.65Q0 -.6 0 -.05"/></svg><span>The smallest of all seeds<small>Mark 4:31</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M0 -.75L0 .75M-.45 -.28L.45 -.28"/></svg><span>The cross<small>John 19:17</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.85 .6Q-.4 -.35 0 -.35Q.4 -.35 .85 .6M.33 -.5a.17 .17 0 1 0 .34 0a.17 .17 0 1 0 -.34 0"/></svg><span>The mountain where He prayed all night<small>Luke 6:12</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.3 .75Q-.45 .1 -.3 -.45Q-.1 -.85 .2 -.6Q.45 -.2 .25 .3Q.15 .85 -.3 .75M-.36 -.1Q0 -.35 .33 -.1"/></svg><span>The sandal<small>John 1:27</small></span></li>
    <li><svg viewBox="-1 -1 2 2" aria-hidden="true"><path d="M-.75 -.1Q-.3 -.5 0 0Q.3 -.5 .75 -.1M-.4 .45Q-.2 .22 0 .45Q.2 .22 .4 .45"/></svg><span>Sparrows, and not one forgotten<small>Luke 12:6</small></span></li>
  </ul>
</div></section>

<section class="closing band"><div class="wrap narrow">
  <h2>Keep going while the table is full</h2>
  <p style="margin-top:0.8rem">The whole audiobook, read by the author, Graham Marsland, is free. It shows you how to find what God has said, ask Him to do it, and expect Him to.</p>
  <p class="acts" style="justify-content:center"><a class="btn" href="/start?utm_source=puzzle">Listen free</a> <a class="btn line" href="/buy/paperback?utm_source=puzzle">Buy the paperback</a> <a class="btn line" href="/shop?utm_source=puzzle">Choose the next puzzle</a></p>
  <p class="small muted" style="margin-top:1.6rem">The prayer and this page were drafted with the help of artificial intelligence. The puzzle’s pictures were drawn by computer code. Scripture from the Berean Standard Bible.</p>
</div></section>
</main>
${footer}
<script src="/site.js" defer></script>
<script src="/prayed.js" defer></script>
</body>
</html>
`;
if (/undefined|@@/.test(page)) fail('the page has a gap in it');
writeFileSync('public/finished.html', page);
console.log('Finished: the page the puzzles open is written.');
