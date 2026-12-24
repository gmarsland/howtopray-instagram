/* One step over the finished pages of the book website (25 December 2026, the twelve helpers).
   Every function takes the finished HTML of one page and gives it back changed. Each place must be found exactly once, or it stops and names it.
   Use: import { PAGES } from './step.mjs';  for (const [path, change] of Object.entries(PAGES)) html[path] = change(html[path]);
   New pages are made from old ones in NEW: { path: [from, change] }. The files of files/ go to the root of the website. */
import fs from 'fs';
import passTheLight from './parts/pass-the-light.mjs';
import tellPage from './parts/tell-page.mjs';
const read = (f) => fs.readFileSync(new URL('./parts/' + f, import.meta.url), 'utf8');
const HOME = 'https://howtoprayforthesickandexpectamiracle.com', aldus = read('aldus.css'), hold = read('one-hand.html');
const one = (h, a, b, what) => { const n = h.split(a).length - 1; if (n !== 1) throw new Error(`${what || 'step'}: found ${n} times: ${a.slice(0, 70)}`); return h.replace(a, () => b); };
const cut = (h, re, b, n, what) => { let k = 0; h = h.replace(re, (...m) => { k++; return typeof b === 'function' ? b(...m) : b; }); if (k !== n) throw new Error(`${what}: found ${k} times, wanted ${n}`); return h; };
const style = (h, css) => one(h, '</head>', `<style>${css}</style>\n</head>`, 'head');
const picture = (n, alt) => `<meta property="og:image" content="${HOME}/link/${n}.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="${alt}">\n<meta name="twitter:card" content="summary_large_image">\n`;
const oldPictures = (h) => h.replace(/<meta (?:property|name)=['"](?:og:image[^'"]*|twitter:card|twitter:image)['"][^>]*>\n?/g, '');

/* / : the prayer stands alone, the first light is the one the visitor puts on, and after the Amen there is less to choose from on a phone */
export const front = (h) => {
  const a = h.indexOf('<div class="verse">'), b = h.indexOf('<div class="row" id="amen">'); if (a < 0 || b < a) throw new Error('/: the prayer');
  let v = h.slice(a, b).replace(/<div class="pair">[\s\S]*?<\/div>\s*(?=<p>)/g, '');
  if (v.split('<p>').length !== 5 || v.includes('class="win')) throw new Error('/: the windows beside the prayer');
  v = v.replace('<div class="verse">\n    <p>', '<div class="verse">\n    <div class="theirs" aria-hidden="true"><div class="win a" data-id=""><i class="glow"></i><span class="in"><img src="/films/front-v3/room-lit.webp" alt="" width="480" height="768" loading="lazy" decoding="async"></span><i class="fr"></i><i class="fr"></i><i class="fr day"></i></div></div>\n    <p>');
  if (!v.includes('theirs')) throw new Error('/: their window');
  h = h.slice(0, a) + v + h.slice(b);
  h = one(h, '<div class="row" id="amen"><a class="btn" href="/pray#for-them">See it step by step</a><a class="btn quiet" href="/send">Send them a prayer</a></div>',
    '<div class="row" id="amen"><a class="btn" href="/send">Send them a prayer</a><a class="btn quiet" href="/pray#hold" data-hold="them">Read it on one page</a><a class="btn quiet" href="/pray#for-them">See it step by step</a></div>', '/: Amen');
  h = style(h, `
.theirs{display:flex;justify-content:center;--u:min(34vw,170px);padding:0 0 22px;grid-column:1}
.verse{padding-block:0 0}#words{padding-top:30px}
.verse p{font-style:normal;font-size:clamp(23px,6.1vw,30px);padding:0 var(--gut) 1.05em}
@media(min-width:900px){.verse{display:block;max-width:44rem;margin-inline:auto}}
/* after the Amen, on a phone: the film stands at the top already, a phone cannot point at its own code, and the links are in the foot */
@media(max-width:700px){#bill,#tell{display:none}
/* the flame stays small here: its words would lie over the prayer */
.tn:not(:focus-visible){clip-path:inset(calc(100% - 50px) 0 0 calc(100% - 50px) round 25px)}.tn:not(:focus-visible) span{opacity:0}
#shop .four{display:flex!important;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;padding-bottom:12px}#shop .four>a{flex:0 0 78%;scroll-snap-align:center}}
`);
  h = one(h, '</head>', '<link rel="stylesheet" href="/films/light-v1/front-quiet.css?1">\n</head>', '/: head');
  return one(h, '</body>', hold + '\n<script src="/films/light-v1/front-quiet.js?1"></script>\n</body>', '/: body');
};

/* /pray : the whole prayer on one screen, no empty box read aloud, nothing sold beside the prayer, verses folded under their names */
export const pray = (h) => {
  h = style(h, aldus);
  h = one(h, "<p class='pn-lede'>", "<p style='margin:1rem 0 0'><a class='hold-go' href='#hold' data-hold='them'>Read the whole prayer on one page</a></p><p class='pn-lede'>", '/pray: first screen');
  for (const k of ['me', 'them']) h = cut(h, new RegExp(`(<section class='band alt pv' id='${k}'[\\s\\S]*?</div>)`), (m) => m + `<a class='hold-go' href='#hold${k === 'me' ? '-me' : ''}' data-hold='${k}'>Hold it in one hand, or print it</a>`, 1, '/pray: ' + k);
  h = cut(h, /So I tell You plainly what I am asking: I ask You to <span class='rq say'>say plainly what you are asking<\/span>\. /g, "<span class='plain' hidden>So I tell You plainly what I am asking: I ask You to <span class='rq'></span>. </span>", 2, '/pray: the empty box');
  h = one(h, "sec.querySelectorAll('.rq')", "sec.querySelectorAll('.plain').forEach(function (s) { s.hidden = !ask; });\n    sec.querySelectorAll('.rq')", '/pray: script');
  const m = /(<li><a href='\/prayer-for-healing'>[\s\S]*?)<\/ul><\/div><\/nav>/.exec(h); if (!m) throw new Error('/pray: links'); h = one(h, m[1], '', '/pray: links');
  h = one(h, "<section class='band alt' id='book'>", `<nav class='band pn-more' aria-label='More prayers and answers'><div class='wrap'><h2>More prayers and answers</h2><ul>${m[1]}</ul></div></nav>\n<section class='band alt' id='book'>`, '/pray: book');
  h = cut(h, /<section class='group'><h3>(.*?)<\/h3>([\s\S]*?)<\/section>/g, (x, t, c) => `<details class='group fold'><summary><h3>${t}</h3><span>${c.split('<blockquote').length - 1} verses</span></summary>${c}</details>`, 7, '/pray: verses');
  h = style(h, `.pn-top{position:relative;z-index:4}@media(max-width:899px) and (max-height:700px){:root{--h:min(36svh,80vw)}}@media(max-width:380px){nav[aria-label=Site] a{font-size:.9rem;padding-inline:0!important}.pn-choose a{font-size:1.08rem;padding-inline:.3rem}.pn-choose{gap:.5rem}}.groups{gap:0!important}.fold{border-top:1px solid var(--rule)}.fold:last-child{border-bottom:1px solid var(--rule)}.fold summary{display:flex;align-items:center;gap:.8rem;min-height:56px;cursor:pointer;list-style:none}.fold summary::-webkit-details-marker{display:none}.fold summary h3{margin:0;text-align:left;flex:1}.fold summary span{color:var(--muted);font-size:1rem}.fold summary::after{content:"+";font:400 1.6rem/1 var(--sans);color:var(--head);width:1.2rem;text-align:center}.fold[open] summary::after{content:"\\2212"}.fold[open]{padding-bottom:1.6rem}.fold .verse+.verse{margin-top:1.4rem}`);
  h = one(h, "<meta property='og:title' content='How to Pray for the Sick and Expect a Miracle'>", "<meta property='og:title' content='A free prayer for someone who is sick'>", '/pray: title for messages');
  h = oldPictures(h);
  h = cut(h, /<meta property='og:description'[^>]*>/, `<meta property='og:description' content='Put their name in it, and pray. Free, and you do not need to sign up.'>\n<meta property='og:url' content='${HOME}/pray'>\n` + picture('pray', 'A window at night with one lamp on. Words: Who are you praying for?'), 1, '/pray: words for messages');
  return one(h, '</body>', hold + '\n</body>', '/pray: body');
};

/* /send : the letter with both names, and a picture with their name on it */
export const send = (h) => {
  h = cut(h, /<script src="\/films\/best-v1\/send\.js\?1"><\/script>/, '<script src="/films/light-v1/send.js?1"></script>\n<script src="/films/light-v1/friend.js?1"></script>', 1, '/send: script');
  return one(h, '</head>', '<script>document.documentElement.classList.add("l-wait")</script><style>.l-wait #main>.band{visibility:hidden;animation:l-show 0s 3s forwards}@keyframes l-show{to{visibility:visible}}</style>\n</head>', '/send: head');
};

/* /for-you : the friend opens it, and their window lights */
export const forYou = (h) => {
  h = oldPictures(passTheLight(h));
  return cut(h, /<meta property='og:description'[^>]*>/, "<meta property='og:description' content='Somebody who cares about you sent you this. The prayer is here.'>\n" + picture('for-you', 'A window at night with one candle in it. Words: Someone is praying for you.'), 1, '/for-you: words for messages');
};
export const tell = (h) => tellPage(oldPictures(h));

/* /prayer/for-someone-who-is-grieving, also at /grief : the mourner first. No newly written prayer: Scripture, and the prayer that stands there already */
export const grief = (h) => {
  const r = (a, b) => { h = one(h, a, b, '/grief'); };
  r('<p class="lede">There are no right words, and you do not need to explain anything. Sit with them. Pray quietly.</p>\n</div>', '<p class="lede">You may be the one who is grieving, or the friend. Both are welcome here.</p>\n  <p class="acts" style="margin-top:1.2rem"><a class="btn go" href="#me">I am grieving</a> <a class="btn line" href="#friend" style="color:inherit">I have a friend who is grieving</a></p>\n</div>');
  r('When the Lord saw her, He had compassion on her and said, “Do not weep.”<cite class="ref">Luke 7:13</cite></blockquote>', 'Jesus wept.<cite class="ref">John 11:35</cite></blockquote>\n  <p>He was about to raise His friend Lazarus from the dead, and He still wept.</p>');
  r('  <div class="who"><label for="nm">Who are you praying for?', `  <h2 id="me" style="scroll-margin-top:1rem">If it is you</h2>
  <p>We are so sorry. You do not have to read any more than this.</p>
  <p><strong>You did not pray too little. You did not believe too little. It is not your fault.</strong></p>
  <p>Graham writes in the book: “Sometimes people we love are not healed in this life, and it hurts deeply. I will not pretend to have every answer.”</p>
  <p>When her brother died, Mary fell at the feet of Jesus and said, “Lord, if You had been here, my brother would not have died.” He did not send her away. He wept. You may say it to Him too.</p>
  <blockquote>Even though I walk through the valley of the shadow of death, I will fear no evil, for You are with me; Your rod and Your staff, they comfort me.<cite class="ref">Psalm 23:4</cite></blockquote>
  <ul class="todo">
    <li>Say their name aloud. He knows it.</li>
    <li>Ring one person. “Please come” is enough.</li>
    <li>Drink some water. Nothing else has to be decided tonight.</li>
  </ul>
  <p class="acts"><a class="btn go" href="/night#person-died">Somebody to talk to, now</a> <a class="btn line" href="/night#died-1" style="color:inherit">A quiet page for the night</a></p>
  <p class="keep">If you do not want to live without them, please tell somebody now. You matter. <a href="/night#person-died" style="color:inherit">People you can ring at any hour</a>. In danger, call emergency services first.</p>
  <h2 id="friend" style="scroll-margin-top:1rem;margin-top:3rem">If it is your friend</h2>
  <p>There are no right words, and you do not need to explain anything. Sit with them. Pray quietly.</p>
  <div class="who"><label for="nm">Who are you praying for?`);
  r('  <p class="small muted">Praying for yourself? Say “me” where the name is.</p>\n', '');
  h = cut(h, /  <p class="keep">Keep seeing your doctor, and keep taking.*?<\/p>\n/, '', 1, '/grief: medicine');
  r('<h2>What you can do now</h2>', '<h2>What you can do for your friend</h2>');
  r('    <li>Ask if you may pray. If not, just stay.</li>', '    <li>Ask if you may pray. If not, just stay.</li>\n    <li>Never explain why it happened. Never say that more faith would have changed it.</li>');
  r('    <li><a href="/cards">All 52 prayers for the sick</a></li>\n', '');
  h = cut(h, /<section class="closing band">[\s\S]*?<\/section>\n?/, '<section class="band"><div class="wrap narrow"><p class="small muted">Drafted with the help of artificial intelligence, on the pattern of the book. Scripture from the Berean Standard Bible.</p></div></section>\n', 1, '/grief: sign-up');
  h = kerb(h, '/prayer/for-someone-who-is-grieving', 2);
  return cut(h, /  <p class="follow-us mid">[\s\S]*?<\/p>\n/, '', 1, '/grief: follow');
};

/* the small film for the grieving, on their page and on /watch: "You cry when I cry", in place of the joke about the funeral band (new files: /films/short-v1/kerb-v1...) */
/* Graham is choosing between the two films on a card. Until he has answered, 'none': the page for the grieving shows no small film, and /watch stays as it is. After his yes to the new one: 'kerb'. */
const GRIEVING_FILM = process.env.GRIEVING_FILM || 'none';
export const kerb = (h, where, n) => {
  if (GRIEVING_FILM === 'none') {
    if (where === '/watch') return h;
    h = cut(h, /<script type="application\/ld\+json">[^<]*What did He tell the band[^<]*<\/script>\n?/g, '', 1, where + ': film data');
    return cut(h, /<section class="sf" id="short"[\s\S]*?<\/section>\n?/, '', 1, where + ': small film');
  }
  h = cut(h, /<script type="application\/ld\+json">[^<]*What did He tell the band[^<]*<\/script>\n?/g, '', where === '/watch' ? 0 : 1, where + ': film data');
  h = cut(h, /grieving-v1\.webp/g, 'kerb-v1.webp', n, where + ': picture');
  h = one(h, 'data-sf="grieving" aria-label="Play with sound, 12 seconds: What did He tell the band?"', 'data-sf="kerb" aria-label="Play with sound, 13 seconds: You cry when I cry"', where + ': play');
  h = one(h, 'data-sf-send="grieving" data-u="/prayer/for-someone-who-is-grieving" data-w="What did He tell the band? They had already booked the funeral band (Matthew 9:23-24)."', 'data-sf-send="kerb" data-u="/prayer/for-someone-who-is-grieving" data-w="Jesus wept. (John 11:35) A small film for you. You do not have to answer."', where + ': send');
  if (where === '/watch') return h;
  h = one(h, '<p class="sf-len">A small film, 12 seconds</p><h2 id="sf-h">What did He tell the band?</h2><p>They had already booked the funeral band (Matthew 9:23-24).</p>', '<p class="sf-len">A small film, 13 seconds</p><h2 id="sf-h">You cry when I cry</h2><p>“Jesus wept.” (John 11:35)</p>', where + ': words');
  return one(h, '>Send it to somebody who is grieving</button>', '>Send it quietly to one person who is grieving</button>', where + ': button');
};
export const watch = (h) => kerb(h, '/watch', h.split('grieving-v1.webp').length - 1);

/* /hardest : nobody is told that they are the first, and a door for those whose person has died */
export const hardest = (h) => {
  const r = (a, b) => { h = one(h, a, b, '/hardest'); };
  const i = h.indexOf('<div class="picks" id="picks">'), j = h.indexOf('</div>', i); if (i < 0) throw new Error('/hardest: choices');
  h = h.slice(0, j) + '</div><p style="margin-top:1.1rem"><a href="/night#died-1" style="display:inline-block;padding:.8rem 0;color:inherit">The person I prayed for has died</a></p>' + h.slice(j + 6);
  r("'You are the first to say it.'", "mine==='still'?'Other people have prayed, and waited, too.':'You are allowed to say it.'");
  r("all===1?'One person has answered so far, and it is you.':", "all<20?'Thank you for telling the truth.':");
  r('<p>If they are still sick, it is not your fault, and it is not theirs. Ask Him once again today.</p><div class="row"><a class="btn on" href="/healings#mother">Read about a mother who asked again</a></div>',
    '<p>If they are still sick, it is not your fault, and it is not theirs. Ask Him once again today. If you are too tired to ask, rest. He is not tired.</p><div class="row"><a class="btn on" href="/night#beside-1">Sit with Him for a minute</a> <a class="btn" href="/healings#mother">Read about a mother who asked again</a></div><p><a href="/night#person" style="display:inline-block;padding:.8rem 0;color:inherit">I need a real person</a></p>');
  r('function show(k){mine=k;', "function show(k){mine=k;document.documentElement.classList.toggle('no-sale',k==='still');");
  r('<section>\n      <h2>If you want to keep learning</h2>', '<section class="buy-part">\n      <h2>If you want to keep learning</h2>');
  return style(h, '.no-sale .buy-part{display:none}');
};

/* /hand : after the button, the instruction and "Show me the words" fit on the screen */
export const hand = (h) => style(h, read('hand.css'));
/* /healings : those who still wait are spoken to before the film dances */
export const healings = (h) => {
  const m = /<section class="still">[\s\S]*?<\/section>\n/.exec(h), film = '<section class="fh" id="film"'; if (!m || h.indexOf(film) > m.index) throw new Error('/healings: order');
  h = one(h, m[0], '', '/healings: still sick');
  h = one(h, film, m[0].replace('<h2>If the person you love is still sick</h2>', '<h2>If the person you love is still sick</h2>\n  <p>Jesus wept. Then He raised Lazarus. You may be between the two.</p>') + film, '/healings: film');
  return h;
};
/* every other page with a prayer in class="prayer" (/prayer/..., /prayer-for-healing, /prayer-for-my-sick-child, /someone-i-love-is-sick, /es, /pt): the prayer that stands there, on one still screen.
   Run it over ALL pages, last. It leaves a page alone that has no prayer, or that has the older one (/ and /pray). */
export const anyPrayer = (h) => {
  if (!/class=["']prayer["']/.test(h) || h.includes('id="hold"') || h.includes('light-v1/hold.js')) return h;
  h = one(h, '</head>', '<link rel="stylesheet" href="/films/light-v1/hold.css?1">\n</head>', 'a prayer: head');
  return one(h, '</body>', '<script src="/films/light-v1/hold.js?1" defer></script>\n</body>', 'a prayer: body');
};
export const PAGES = { '/': front, '/pray': pray, '/send': send, '/for-you': forYou, '/prayer/for-someone-who-is-grieving': grief, '/hardest': hardest, '/hand': hand, '/healings': healings, '/watch': watch };
export const NEW = { '/tell': ['/for-you', tell], '/night/lamp': ['/night', (h) => h.replace(/(rel=["']canonical["'] href=["'])[^"']*/, `$1${HOME}/night/lamp`)] };
