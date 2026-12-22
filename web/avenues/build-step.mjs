// 23 December 2026: three pages for people who know someone who is sick.
//   /night    the 2 am prayer: four minutes in Graham's own audiobook voice, by lamplight
//   /hand     put your hand here: hold the light and pray for someone by name
//   /evening  tonight's verse and prayer, and calendar files so that it arrives by itself each evening
//   home page  a panel with the three doors, above "Where are you in the crowd?"
// The files are kept in GitHub, gmarsland/howtopray-instagram, web/avenues. To change one: commit there, then put
// the new commit and the new SHA-1 number here. Runs last. The build stops if anything is not as expected.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const REPO = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/b4e30acff7ddc30a90531d87a5c35e7f5bed2cde/web/avenues/';
const fail = (m) => { console.error('Avenues: ' + m); process.exit(1); };
const swap = (file, find, put) => {
  const text = readFileSync(file, 'utf8'), n = text.split(find).length - 1;
  if (n !== 1) fail(`expected 1 of "${find.slice(0, 60)}" in ${file}, found ${n}`);
  writeFileSync(file, text.replace(find, () => put));
};
const FILES = [
  ['night/night.html', 'night.html', '17066d193b2b4bc56223614189fb3c2539aac476'],
  ['night/2am.m4a', 'night/2am.m4a', 'd25f7075d7c40744419baca325f8fbd705b304b4'],
  ['hand/hand.html', 'hand.html', '391018a1169b85d0085ff3434e528678e4096987'],
  ['evening/evening.html', 'evening.html', 'f6731561edd3fc81695272ada588ba26286e271a'],
  ['evening/1800.ics', 'evening/1800.ics', '52477b4ac02a8362f424e7baaeb31781cca9f6a5'],
  ['evening/1900.ics', 'evening/1900.ics', 'f354f06e54cc726429d4063e3b957a8ce05f4b53'],
  ['evening/2000.ics', 'evening/2000.ics', '5a9f9b2408586bcf17394dfe8e2de4f05a7fadab'],
  ['evening/2030.ics', 'evening/2030.ics', 'c43d89da5b2c40b2c9c0bc93ee39e7075e7bff2a'],
  ['evening/2100.ics', 'evening/2100.ics', 'e9f167a3754835b3e43059fc3799333c45271fad'],
  ['evening/2200.ics', 'evening/2200.ics', '17e3548c0cd5928febc11787dbe066faf9c1ae63'],
  ['link/night.jpg', 'link/night.jpg', 'bd7874be5c7330fe1a3c952df46cca8ed675d3b4'],
  ['link/hand.jpg', 'link/hand.jpg', 'fc540843a22b2ed79b9da5a1cab7200c5782a6f6'],
  ['link/evening.jpg', 'link/evening.jpg', 'aba2c8886d02a8e8470c2562f5deca2983996d07'],
];
for (const d of ['public/link', 'public/night', 'public/evening']) mkdirSync(d, { recursive: true });
await Promise.all(FILES.map(async ([from, to, sha]) => {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(REPO + from), b = r.ok ? Buffer.from(await r.arrayBuffer()) : null;
      if (b && createHash('sha1').update(b).digest('hex') === sha) { writeFileSync('public/' + to, b); return; }
    } catch {}
  }
  fail(from + ' could not be fetched');
}));

const door = (href, pic, title, text) => `<a href="${href}?utm_source=home" style="display:block;color:#f5f0e4;text-decoration:none"><img src="/link/${pic}.jpg" width="1200" height="630" loading="lazy" decoding="async" alt="" style="display:block;width:100%;height:auto;border-radius:10px;border:1px solid rgba(214,182,104,.45)"><b style="display:block;margin-top:.8rem;color:#d6b668;font:400 1.4rem/1.25 Gelasio,Georgia,serif">${title}</b><span style="display:block;margin-top:.3rem">${text}</span></a>`;
swap('public/index.html', '<section class="band" aria-label="Where are you in the crowd?"', `<section class="band" aria-label="For someone you love who is sick" style="background:#1a2b49;color:#f5f0e4"><div class="wrap stack">
    <h2 style="color:#f5f0e4;text-align:center">Is someone you love sick?</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:1.8rem;margin-top:1.4rem">
    ${door('/hand', 'hand', 'Put your hand here', 'Pray for them by name, now. It takes less than a minute.')}
    ${door('/evening', 'evening', 'Tonight’s prayer', 'One verse and one short prayer each evening, in your phone’s own calendar.')}
    ${door('/night', 'night', 'Awake in the night?', 'Four minutes of prayer, read slowly by Graham Marsland.')}
    </div>
  </div></section>

<section class="band" aria-label="Where are you in the crowd?"`);
swap('public/sitemap.xml', '</urlset>', ['night', 'hand', 'evening'].map((p) => `  <url><loc>${SITE}/${p}</loc></url>\n`).join('') + '</urlset>');
console.log('Avenues: /night, /hand, /evening, their calendar files and pictures, and the home page panel are written.');
