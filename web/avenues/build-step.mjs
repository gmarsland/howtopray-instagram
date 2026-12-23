// 23 December 2026: pages for people who know someone who is sick.
//   /night    the 2 am prayer: four minutes in Graham's own audiobook voice, by lamplight
//   /hand     put your hand here: hold the light and pray for someone by name
//   /evening  tonight's verse and prayer, and the same thirty in your phone's own calendar (the prayers were approved by Graham on 23 December 2026)
//   /healings twelve people who asked Jesus for someone else: a town whose windows light as you read
//   /hardest  one question, six answers and six Bible stories; api/hardest.js counts the answers
//   /privacy  one line that says what is counted
//   home page  a panel with the four doors and the question, above "Where are you in the crowd?"
// The files are kept in GitHub, gmarsland/howtopray-instagram, web/avenues. To change one: commit there, then put
// the new commit and the new SHA-1 number here. Runs last. The build stops if anything is not as expected.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const REPO = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/752c765de1c8ed0a184a41dfe7e7ef298f4302fe/web/avenues/';
const fail = (m) => { console.error('Avenues: ' + m); process.exit(1); };
const swap = (file, find, put) => {
  const text = readFileSync(file, 'utf8'), n = text.split(find).length - 1;
  if (n !== 1) fail(`expected 1 of "${find.slice(0, 60)}" in ${file}, found ${n}`);
  writeFileSync(file, text.replace(find, () => put));
};
const FILES = [
  ['night/night.html', 'night.html', '4a81ba4bc1621c587ae7289c7cf2ab247015a448'],
  ['night/2am.m4a', 'night/2am.m4a', 'd25f7075d7c40744419baca325f8fbd705b304b4'],
  ['hand/hand.html', 'hand.html', '391018a1169b85d0085ff3434e528678e4096987'],
  ['evening/evening.html', 'evening.html', 'f6731561edd3fc81695272ada588ba26286e271a'],
  ['evening/1800.ics', 'evening/1800.ics', '0f928ddc219900f954185388ca00dc5d0cbdd656'],
  ['evening/1900.ics', 'evening/1900.ics', '260fb73d6b428f43e845ca91c5641e2ac0d8b268'],
  ['evening/2000.ics', 'evening/2000.ics', '4b78533be46e6f0ea95f1d200f94937858dc8be6'],
  ['evening/2030.ics', 'evening/2030.ics', '6a0f9eec4a25496003a1d5e364f34eef509f9f59'],
  ['evening/2100.ics', 'evening/2100.ics', '7215d59a8749069b41aca16af90cf6cf63fb105d'],
  ['evening/2200.ics', 'evening/2200.ics', 'ed56f18c4a0ab49c91a1efce820e7699d62ff9b9'],
  ['link/night.jpg', 'link/night.jpg', 'bd7874be5c7330fe1a3c952df46cca8ed675d3b4'],
  ['link/hand.jpg', 'link/hand.jpg', 'fc540843a22b2ed79b9da5a1cab7200c5782a6f6'],
  ['link/evening.jpg', 'link/evening.jpg', 'aba2c8886d02a8e8470c2562f5deca2983996d07'],
  ['healings/healings.html', 'healings.html', '670d4053fe041332dfdd462ae6d4dda2fad944bc'],
  ['healings/simon.m4a', 'healings/simon.m4a', '58594a523f21574596eb20d5a0a9556d1e7344f7'],
  ['healings/roof.m4a', 'healings/roof.m4a', 'e1eb128f7eb25a002b8dffb0bbbbdf357a43966d'],
  ['healings/centurion.m4a', 'healings/centurion.m4a', 'bf20305b28e49a28934556f81db3b0043c0061f4'],
  ['healings/mother.m4a', 'healings/mother.m4a', 'df907d20e79ab27e05f8f13f19f19ab6c6baf950'],
  ['healings/father.m4a', 'healings/father.m4a', 'e4d4b7c5813eb05338acbe4850f030bdc77eb573'],
  ['healings/sunset.m4a', 'healings/sunset.m4a', 'ee6fbabee22aeb8c11da8475b9e6a446d299b807'],
  ['link/healings.jpg', 'link/healings.jpg', 'b7966b1aeb8d488e67070f21ffe32c56c81a0da8'],
  ['hardest/hardest.html', 'hardest.html', '66bef83e6dee14e84f6ca12b987ad2e83e4424c8'],
  ['link/hardest.jpg', 'link/hardest.jpg', '9b1899d5f004422f891333ee6463b68cf0874c46'],
];
for (const d of ['public/link', 'public/night', 'public/evening', 'public/healings']) mkdirSync(d, { recursive: true });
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
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,21rem),1fr));gap:1.8rem;margin-top:1.4rem">
    ${door('/hand', 'hand', 'Put your hand here', 'Pray for them by name, now. It takes less than a minute.')}
    ${door('/healings', 'healings', 'They asked Jesus for someone else', 'Twelve Bible stories of a father, a mother or a friend. Find the one closest to yours.')}
    ${door('/evening', 'evening', 'Tonight’s prayer', 'One verse and one short prayer each evening, in your phone’s own calendar.')}
    ${door('/night', 'night', 'Awake in the night?', 'Four minutes of prayer, read slowly by Graham Marsland.')}
    </div>
    <div style="margin-top:2.4rem;padding-top:2rem;border-top:1px solid rgba(214,182,104,.35);text-align:center">
      <p style="font:400 1.6rem/1.25 Gelasio,Georgia,serif;color:#f5f0e4;text-wrap:balance">What is the hardest part of praying for someone who is sick?</p>
      <p style="margin-top:1rem"><a href="/hardest?utm_source=home" style="display:inline-block;padding:.8rem 1.7rem;border-radius:99px;background:#d6b668;color:#13233f;font-weight:700;text-decoration:none">Choose your answer</a></p>
    </div>
  </div></section>

<section class="band" aria-label="Where are you in the crowd?"`);
swap('public/sitemap.xml', '</urlset>', ['night', 'hand', 'evening', 'healings', 'hardest'].map((p) => `  <url><loc>${SITE}/${p}</loc></url>\n`).join('') + '</urlset>');
swap('public/privacy.html', 'These use no cookies and do not identify you.</li>', 'These use no cookies and do not identify you.</li>\n    <li>On “What is the hardest part?”: your answer, counted once. Your browser keeps a random number, so that you are counted once. We keep only a code made from it. We do not ask who you are, or who is sick.</li>');
console.log('Avenues: /night, /hand, /evening, /healings, /hardest, their calendar files and pictures, and the home page panel are written.');
