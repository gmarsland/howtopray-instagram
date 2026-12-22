// 23 December 2026: "Where are you in the crowd?", a quiz that is a walk. Asked for by Graham.
//   /crowd           seven moments on one evening in Capernaum; at the end you find out who you are standing beside
//   /crowd/<person>  the same page, for a friend's link: its own title and picture, not for search engines
//   home page        a panel above the podcast
//   /quizzes         the first door
//   /privacy         one line: what is counted, and that the answers are never sent
// The page, its drawings and its link pictures are kept in GitHub, gmarsland/howtopray-instagram, web/crowd.
// To change the page: commit there, then put the new commit and the new SHA-1 numbers here.
// Runs last, on the finished files. The build stops if a text to change is not found the expected number of times.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const REPO = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/126aa795e893b8d1c9965be8781c176f67d823a3/web/crowd/';
const fail = (m) => { console.error('Crowd: ' + m); process.exit(1); };
const read = (p) => readFileSync(p, 'utf8');
const swap = (text, find, put, times, where) => {
  const n = text.split(find).length - 1;
  if (n !== times) fail(`expected ${times} of "${find.slice(0, 60)}" in ${where}, found ${n}`);
  return text.split(find).join(put);
};

// ---- the files: from GitHub, or else from the live site (crowd.html is kept there as /crowd-page.txt) ----
const FILES = [
  ['crowd.html', '5f50cd0cc2d64e9e9d1cabf6a171f6e4df62cd11'],
  ['crowd.css', '627d13c2e4059e57b50c9bd0084bf52b9fa3cd4c'],
  ['crowd.js', '2c3dd3f35e2e15161180fdee8bb66864ba747e25'],
  ['crowd-art.js', '2988e65a8f53f10858a80a23d1fbedd102c8aa9c'],
  ['link/crowd-both-halves.jpg', '49710141921240eeefcea17129ab36b91a74e7e3'],
  ['link/crowd-door.jpg', 'ecfc7b89a9e6c70172a3d54a954a3d7446775db2'],
  ['link/crowd-even-now.jpg', '3386412957bc36bab1a3c0a64677dc5e08b545f7'],
  ['link/crowd-here-i-am.jpg', '628f162eaf36d1ec0ec7773bea6617aef2b302d0'],
  ['link/crowd-if-you-are-willing.jpg', '75c466e708c3cc38a5cb7d4cd0778721fc8f77d0'],
  ['link/crowd-just-say-the-word.jpg', '3a2e826cccd7055eb8a95b5e5b6fc9e9e8a41d3e'],
  ['link/crowd-the-beautiful-gate.jpg', '3360790da7193388d6edc8b6e1c5ff50bf07d796'],
  ['link/crowd-the-edge-of-his-cloak.jpg', '15db99bf128a409e4c3179441c2d4f8ce7f65157'],
  ['link/crowd-through-the-roof.jpg', '84b915a47f3e6f8c824ae187335818fa9014ba39'],
];
mkdirSync('public/link', { recursive: true });
mkdirSync('public/crowd', { recursive: true });
let template = null;
await Promise.all(FILES.map(async ([name, sha]) => {
  const put = name === 'crowd.html' ? 'crowd-page.txt' : name;
  for (const url of [REPO + name, `${SITE}/${put}`]) {
    try {
      const r = await fetch(url), b = r.ok ? Buffer.from(await r.arrayBuffer()) : null;
      if (b && createHash('sha1').update(b).digest('hex') === sha) { writeFileSync('public/' + put, b); if (name === 'crowd.html') template = b.toString('utf8'); return; }
    } catch {}
  }
  fail(name + ' could not be fetched');
}));

// ---- the page, and one for each person ----
const footer = read('public/app.html').match(/<footer>[\s\S]*?<\/footer>/)?.[0]?.replace(' aria-current="page"', '');
if (!footer) fail('the footer was not found in public/app.html');
const DESC = 'Do you believe that Jesus can heal? That He wants to? Walk through one evening with Him, and find out who you are standing beside. Seven moments, about three minutes, no score, no email. Free.';
const fill = (v) => {
  const out = template.replace(/\{\{([A-Z]+)\}\}/g, (m, k) => { if (!(k in v)) fail('no words for ' + k); return v[k]; });
  if (/\{\{|undefined/.test(out)) fail('the page has a gap in it');
  return out;
};
const same = { DESC, SITE, FOOTER: footer };
writeFileSync('public/crowd.html', fill({ ...same, TITLE: 'Where are you in the crowd?', ROBOTS: '', PATH: '/crowd', PIC: 'door', ALT: 'A drawing in gold lines on navy: a crowd at a bright doorway in the evening. Where are you in the crowd?' }));
const PEOPLE = [
  ['if-you-are-willing', 'the man who asked, “If You are willing”', 'A man kneels and reaches up, and a hand reaches down to him.'],
  ['both-halves', 'the father who said both things', 'A father stands with his arm around his son.'],
  ['the-edge-of-his-cloak', 'the woman who reached for His cloak', 'A woman kneels and touches the edge of a long cloak.'],
  ['through-the-roof', 'the friends who opened the roof', 'Four friends let a man down through a roof on a mat.'],
  ['even-now', 'Martha, who said, “Even now”', 'A woman stands near an open tomb that is full of light.'],
  ['just-say-the-word', 'the centurion who said, “Just say the word”', 'A centurion looks towards a small house where one window is lit.'],
  ['here-i-am', 'Ananias, who was nervous and went anyway', 'A man with a lamp walks to a door at night.'],
  ['the-beautiful-gate', 'Peter, at the gate called Beautiful', 'Peter takes a man by the hand under a tall gate.'],
];
for (const [slug, who, alt] of PEOPLE) writeFileSync(`public/crowd/${slug}.html`, fill({ ...same, TITLE: `Your friend is standing beside ${who.replace(/, “(.*)”$/, ', ‘$1’')}. Where are you in the crowd?`, ROBOTS: '\n<meta name="robots" content="noindex, follow">', PATH: '/crowd/' + slug, PIC: slug, ALT: alt }));

// ---- the home page: a panel above the podcast ----
const PANEL = (from) => `<a href="/crowd?utm_source=${from}"><img src="/link/crowd-door.jpg" width="1200" height="630" loading="lazy" decoding="async" alt="Where are you in the crowd? A drawing in gold lines: a crowd at a bright doorway in the evening." style="display:block;width:100%;max-width:44rem;height:auto;margin-inline:auto;border-radius:6px"></a>`;
let home = read('public/index.html');
home = swap(home, '<section class="band mist podhome"', `<section class="band" aria-label="Where are you in the crowd?" style="background:#13233f;color:#f5f0e4"><div class="wrap narrow stack center" style="text-align:center">
    ${PANEL('home')}
    <p style="color:#f5f0e4;font-size:1.2rem">Do you believe that Jesus can heal? That He wants to? Walk through one evening with Him, and find out who you are standing beside. About three minutes. No score, and no email.</p>
    <p><a class="btn" style="background:#d6b668;color:#13233f;border-color:#d6b668" href="/crowd?utm_source=home">Step into the street</a></p>
  </div></section>

<section class="band mist podhome"`, 1, 'index.html');
writeFileSync('public/index.html', home);

// ---- /quizzes: the first door ----
let quizzes = read('public/quizzes.html');
quizzes = swap(quizzes, "<ul class='doors'>", `${PANEL('quizzes')}\n<ul class='doors'>\n<li><a href='/crowd?utm_source=quizzes'><b>Where are you in the crowd?</b><span>New. Not a list of questions: a walk through one evening with Jesus. Find out who you are standing beside.</span></a></li>`, 1, 'quizzes.html');
writeFileSync('public/quizzes.html', quizzes);

// ---- /privacy ----
let priv = read('public/privacy.html');
priv = swap(priv, 'These use no cookies and do not identify you.</li>', 'These use no cookies and do not identify you.</li>\n    <li>On “Where are you in the crowd?”: that a walk was started, finished or shared. Your answers, and any name you type there, stay on your device. They are never sent to us.</li>', 1, 'privacy.html');
writeFileSync('public/privacy.html', priv);

// ---- the sitemap ----
writeFileSync('public/sitemap.xml', swap(read('public/sitemap.xml'), '</urlset>', `  <url><loc>${SITE}/crowd</loc></url>\n</urlset>`, 1, 'sitemap.xml'));
console.log('Crowd: the walk, eight friend pages, the home panel, the door on /quizzes and the privacy line are written.');
