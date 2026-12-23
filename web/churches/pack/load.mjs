// 23 December 2026: reads the Twelve Pack's page and files from one fixed commit, checks each one, and puts them on the site.
import { writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const base = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/2d4d816f594bd7eb7932cf4e7bd22c7470af8e6c/web/churches/pack/';
mkdirSync('public/church/pack', { recursive: true });
await Promise.all([
  ['pack.mjs', 'scripts/pack.mjs', '4a86c89fe34ba6798f0581cd7ed3281e072903ec'],
  ['yours.html', 'scripts/pack-yours.html', '49a4e6533eabbebfe6d8d8299756f21694c4bcd0'],
  ['yours.js', 'public/church/pack/yours.js', 'cf4747bfe790bc6088c3e8b4d125b38f00e5901b'],
  ['pdf-lib.min.js', 'public/church/pack/pdf-lib.min.js', '0fe9d5550429eb0e28f6ae56d672972d2911fb58'],
  ['files/daily-messages.pdf', 'public/church/pack/daily-messages.pdf', 'c1fc6c2cd86a9727a06f409dcd2ff8c68657879d'],
  ['files/days.json', 'public/church/pack/days.json', 'eeb29bf865ec0dc31ab004f9130bdb8c8a7c373e'],
  ['files/leader-page.pdf', 'public/church/pack/leader-page.pdf', '8525ab7bbdf06d099bc570555a1645c71c2a4b16'],
  ['files/places.json', 'public/church/pack/places.json', '5d1d8943ab83286fdd4b21765b683726f263dd69'],
  ['files/poster.pdf', 'public/church/pack/poster.pdf', '6001faab35a7c68e23264a594702bcde5d89ec0a'],
  ['files/slides-forty-days.pdf', 'public/church/pack/slides-forty-days.pdf', '322953fe9ee828bbbf24787481266169e9720108'],
  ['files/slides-healing-sunday.pdf', 'public/church/pack/slides-healing-sunday.pdf', '3a724f354058236ed497797b5af3b82b0346bc5f'],
  ['files/sunday-guides.pdf', 'public/church/pack/sunday-guides.pdf', '359a8e05fcb5dd043130c518ed4e685acee347ea'],
].map(async ([from, to, sha]) => {
  const r = await fetch(base + from), data = r.ok ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(0);
  if (createHash('sha1').update(data).digest('hex') !== sha) { console.error('Pack: ' + from + ' could not be read'); process.exit(1); }
  writeFileSync(to, data);
}));
await import('./pack.mjs');
