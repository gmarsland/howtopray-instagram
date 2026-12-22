// People first in the shop, and the page behind the code (22 December 2026).
// Runs after every other step, once per build:
//  1. writes the photographs to public/shop-people/<id>.webp (1200 wide) and <id>-s.webp (600 wide);
//     each comes from the live site when it is there already, otherwise from the maker's link, which expires after a day;
//  2. puts in the shop's newer script and adds its new styles, both read from GitHub at one commit and checked;
//  3. puts the new words on /wear.
// It stops the build, and so leaves the live site as it is, when anything does not match.
import { createHash, createDecipheriv } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const RAW = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/df00907c1bdf96436496c4d82201273d0bb4bdf6/web/shop-v3/';
const LIVE = 'https://howtoprayforthesickandexpectamiracle.com/shop-people/';
const SUMS = {"shop-ui.js": "621b213592c9741bdda289c27cb804f8c3df0ec9", "shop-v3.css": "16e697e66e6fb36dc0d2a790f427bf3e564769b9", "wear-main.html": "2091a4ce6c8174bc968043c2fdfe50c6edfdd526", "people.bin": "4dc56c566f19177431558d556266dac4196d1089"};
const sha1 = (b) => createHash('sha1').update(b).digest('hex');

async function get(url) {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(40000) });
      if (!r.ok) throw new Error('answer ' + r.status);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) { if (n === 3 || /answer 4/.test(e.message)) throw e; }
  }
}
async function part(name) {
  const b = await get(RAW + name);
  if (sha1(b) !== SUMS[name]) throw new Error('shop-people: ' + name + ' is not the file that was checked');
  return b;
}
function once(text, from, to, what) {
  const a = text.indexOf(from), z = text.indexOf(to, a);
  if (a < 0 || z < 0 || text.indexOf(from, a + 1) >= 0) throw new Error('shop-people: ' + what + ' was not found exactly once');
  return [a, z];
}

// 1. the photographs
const js = (await part('shop-ui.js')).toString('utf8'), wear = (await part('wear-main.html')).toString('utf8');
const ids = [...new Set([...js.matchAll(/\["([0-9a-f]{8})","[mw]",/g), ...js.matchAll(/\['([0-9a-f]{8})', '/g), ...wear.matchAll(/shop-people\/([0-9a-f]{8})-s\.webp/g)].map((m) => m[1]))];
let links = {};
if (process.env.SHOP_PEOPLE_KEY) {
  try {
    const b = await part('people.bin'), d = createDecipheriv('aes-256-gcm', Buffer.from(process.env.SHOP_PEOPLE_KEY, 'hex'), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    links = JSON.parse(gunzipSync(Buffer.concat([d.update(b.subarray(28)), d.final()])).toString('utf8'));
  } catch (e) { console.log('shop-people: the list of links could not be read: ' + e.message); }
}
await mkdir('public/shop-people', { recursive: true });
const failed = [], from = { live: 0, maker: 0 };
async function photo(id) {
  try {
    const big = await get(LIVE + id + '.webp'), small = await get(LIVE + id + '-s.webp');
    const m = await sharp(big).metadata(), s = await sharp(small).metadata();
    if (m.width < 700 || s.width !== 600) throw new Error('size');
    await writeFile('public/shop-people/' + id + '.webp', big); await writeFile('public/shop-people/' + id + '-s.webp', small);
    from.live++; return;
  } catch (e) { /* not on the live site yet */ }
  try {
    if (!links[id]) throw new Error('no link');
    const src = await get(links[id]), m = await sharp(src).metadata();
    if (m.width < 700 || m.height < m.width) throw new Error('size ' + m.width + 'x' + m.height);
    await writeFile('public/shop-people/' + id + '.webp', await sharp(src).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer());
    await writeFile('public/shop-people/' + id + '-s.webp', await sharp(src).resize({ width: 600 }).webp({ quality: 76 }).toBuffer());
    from.maker++;
  } catch (e) { failed.push(id + ' (' + e.message + ')'); }
}
const queue = [...ids];
await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length) await photo(queue.shift()); }));
console.log('shop-people: ' + ids.length + ' photographs wanted, ' + from.live + ' from the live site, ' + from.maker + ' from the maker, ' + failed.length + ' failed');
if (failed.length) throw new Error('shop-people: these photographs failed: ' + failed.join(', '));

// 2. the shop's script and styles
const was = sha1(await readFile('public/shop-ui.js'));
if (was !== '6f84a9ff471b21ff50f0a6ad79536bd334ff3993') throw new Error('shop-people: shop-ui.js was changed by another step (' + was + ')');
await writeFile('public/shop-ui.js', js);
const v3 = (await part('shop-v3.css')).toString('utf8'), [cut] = once(v3, '/* ---------- 22 December 2026, evening: people first', '*/', 'the new styles');
await writeFile('public/shop.css', (await readFile('public/shop.css', 'utf8')) + '\n' + v3.slice(cut));

// 3. the page the code opens
const page = await readFile('public/wear.html', 'utf8');
const [a] = once(page, '<section class="pagehead">', '</section>', 'the head of /wear'), [, z] = once(page, '<main id="main">', '</main>', 'the end of /wear');
await writeFile('public/wear.html', page.slice(0, a) + wear.trim() + '\n' + page.slice(z));
console.log('shop-people: the shop, its styles and /wear are written');
