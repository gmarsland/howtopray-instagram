// 25 December 2026, from the twelve helpers: (1) the carer finds a place for themselves, before one more job; (2) somebody who does not believe is welcome on /jesus; (3) the prayer on the front page stands upright, like every long prayer, and no flame lies on its words; (4) the search shows our own page first when somebody has died.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
// the prayer in it: Graham's yes, 25 December 2026, 12.27 pm; word for word. The name is typed at either of the two places and stands at both.
const CARER = `<style>@media print{main #carer,main .lede:has([href="#carer"]){display:none!important}}</style>
<section class="band mist" id="carer"><div class="wrap narrow stack">
  <h2>Are you the one who cares for them?</h2>
  <p>Sit down for one minute. This is for you.</p>
  <blockquote class="verse">Come to Me, all you who are weary and burdened, and I will give you rest.<cite class="ref">Matthew 11:28</cite></blockquote>
  <p>You may pray for yourself. It is not selfish.</p>
  <div class="who"><label for="nm2">Who are you praying for? A first name is enough.</label><input id="nm2" type="text" maxlength="40" autocomplete="off" autocapitalize="words" aria-describedby="nm2-s"><span class="small muted" id="nm2-s">The name stays on this page. It is not kept or sent.</span></div>
  <div class="prayer" id="prayer-me"><p>Father, You see me. You see the meals, the appointments and the nights. Give me sleep, and help, and a friend to talk to. Renew my strength, and heal <span class="say">their name</span>, whom I love, in the name of Jesus Christ of Nazareth.</p><p>Amen.</p></div>
  <p>And let somebody bring the dinner.</p>
  <p class="acts"><a class="btn navy" href="/prayer/when-worry-will-not-leave">A prayer when worry will not leave</a> <a class="btn line" href="/night">Awake in the night</a></p>
</div></section>
`;
export default (get, root = '') => {
  const done = [];
  const edit = (page, name, list) => {
    const p = `${root}public/${page}.html`; let t = readFileSync(p, 'utf8'); const lost = list.filter(([a]) => !t.includes(a));
    if (lost.length) { console.log(`Gentle: ${name} NOT FOUND: ${lost[0][0].slice(0, 60)}`); return; }
    for (const [a, b] of list) t = t.replace(a, () => b);
    writeFileSync(p, t); done.push(name);
  };
  const ME = '<p class="lede">Everybody asks how the sick person is. Few people ask about the one who makes the meals and gets up in the night.</p>';
  const TODO = '<section class="band mist"><div class="wrap narrow stack">\n  <h2>What you can do now</h2>\n  <ul class="todo">\n    <li>Send this to them, and do not ask for anything back.</li>';
  edit('prayer/for-a-carer', 'the carer', [
    [ME, ME + '\n  <p class="lede"><a href="#carer">I am the one who cares for them</a></p>'],
    ['  <p class="small muted">Praying for yourself? Say “me” where the name is.</p>\n', ''],
    ["document.getElementById('words');\n", "document.getElementById('words'), nm2 = document.getElementById('nm2');\n  nm2.addEventListener('input', function () { nm.value = nm2.value; nm.dispatchEvent(new Event('input')); });\n  nm.addEventListener('input', function () { if (nm2.value !== nm.value) nm2.value = nm.value; });\n"],
    ['\n    <li>If you are the one who is caring, pray it for yourself. It is not selfish.</li>', ''],
    [TODO, CARER + TODO.replace('band mist', 'band').replace('What you can do now', 'What you can do for them')],
  ]);
  edit('night/lamp', 'a line that listens in New Zealand', [['<li>United States and Canada: call or text <a href="tel:988">988</a></li>', '<li>New Zealand: call or text <a href="tel:1737">1737</a></li>\n      <li>United States and Canada: call or text <a href="tel:988">988</a></li>'], ['000 in Australia, 911 in the United States', '000 in Australia, 111 in New Zealand, 911 in the United States']]);
  edit('jesus', 'whoever does not believe', [
    ['and you are wondering who we are praying to.</p>', "and you are wondering who we are praying to.</p><p>You do not have to believe anything to read this page. Look at what He did, and then decide.</p>"],
    ["<p class='loud'>That is what God is like.</p>", "<p class='loud'>That is what God is like.</p><p><a href='/prayer/when-you-have-doubts'>Not sure? A father once said so too.</a></p>"],
  ]);
  edit('index', 'the prayer on the front page', [['<link rel="preload" as="image" href="/films/front-v3/brick-night.webp">', '<link rel="preload" as="image" fetchpriority="high" href="/films/front-v3/brick-night.webp">'], ['<link rel="preload" as="image" href="/films/front-v3/wina-night.webp">', '<link rel="preload" as="image" fetchpriority="high" href="/films/front-v3/wina-night.webp">'], ['</head>', '<style>#words .verse p{font-style:normal}</style>\n</head>']]);
  // the search: the shared list and engine of both websites, with new numbers so that no old copy stays in a browser
  const P = root + 'public/', R = P + 'films/right-v1/', C = P + 'films/onward-v1/tonight.js';
  writeFileSync(R + 'find.js', get('files/right/find.js')); writeFileSync(P + 'find.json', get('files/find.json'));
  { let t = readFileSync(R + 'menu.js', 'utf8'), ok = true;
    for (const [a, b] of [
      ["'find.js?2'", "'find.js?4'"],
      // for somebody who does not want to live: the lines that listen, with one press to call (the card is made in find.js)
      [/<p class="mn-danger" hidden>[^<]*<\/p>/, '<div class="mn-danger" hidden></div>'],
      ['dan.hidden = !r.danger;', 'if (r.danger) f.listen(dan); dan.hidden = !r.danger;'],
      ["const a = $('.mn-found a'); if (a && !matchMedia", "const a = $('.mn-found a'), to = $('.mn-danger:not([hidden]) a'); if (to) to.focus(); else if (a && !matchMedia"],
    ]) { const n = t.replace(a, b); if (n === t) { ok = false; console.log('Gentle: menu.js NOT FOUND:', String(a)); } t = n; }
    if (ok) { writeFileSync(R + 'menu.js', t); done.push('the search, with the lines that listen'); } }
  if (existsSync(C)) { const t = readFileSync(C, 'utf8'), n = t.replace("'.mn-pray,#house #light'", "'.mn-pray,#house #light,#house #words'"); if (n === t) console.log('Gentle: tonight.js NOT FOUND: #house #light'); else { writeFileSync(C, n); done.push('the flame'); } }
  let pages = 0, walls = 0;
  for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html'))) { const t = readFileSync(P + f, 'utf8'); let n = t.replaceAll('right-v1/menu.js?2', 'right-v1/menu.js?4').replaceAll('onward-v1/tonight.js?2', 'onward-v1/tonight.js?3');
    n = n.replace(/<link rel="preload" as="image" (href="\/films\/(?:front-v3\/brick|pray-v1\/room)-night[^>]*>)/g, (x, rest) => { walls++; return '<link rel="preload" as="image" fetchpriority="high" ' + rest; }); // the first picture comes first on a slow phone
    if (n !== t) { writeFileSync(P + f, n); pages++; } }
  done.push(`new numbers on ${pages} pages, the first picture first on ${walls}`);
  console.log(`Gentle: ${done.join('; ')}.`);
};
