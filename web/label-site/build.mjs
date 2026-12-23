// The build of jesusisthehealer.shop. It writes the front page, and copies the photographs of people and the short film
// from the book's website, where they were first published. It stops when a picture is missing, so the live site stays as it is.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { page, BOOK, SITE } from './lib/shell.mjs';
import { shotsOf } from './lib/shots.build.mjs';
import { toldPage, christmasPage } from './lib/told.mjs';
import { helpPage, HELP } from './lib/help.mjs';

async function get(path, type) {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(BOOK + path, { signal: AbortSignal.timeout(60000) });
      if (!r.ok || !(r.headers.get('content-type') || '').startsWith(type)) throw new Error(path + ': answer ' + r.status + ' ' + r.headers.get('content-type'));
      return Buffer.from(await r.arrayBuffer());
    } catch (e) { if (n === 4) throw e; }
  }
}
const js = await readFile('public/shop-ui.js', 'utf8');
if (await readFile('lib/shots.mjs', 'utf8') !== shotsOf(js)) throw new Error('lib/shots.mjs is old: run node lib/shots.build.mjs');
const ids = [...new Set([...js.matchAll(/\["([0-9a-f]{8})","[mw]",/g), ...js.matchAll(/\['([0-9a-f]{8})', '/g)].map((m) => m[1]))];
if (ids.length < 100) throw new Error('only ' + ids.length + ' photographs named in shop-ui.js');
await mkdir('public/shop-people', { recursive: true });
await mkdir('public/films', { recursive: true });
const jobs = [...ids.flatMap((id) => [[`/shop-people/${id}.webp`, 'image/webp'], [`/shop-people/${id}-s.webp`, 'image/webp']]), ['/films/back-v1.webp', 'image/webp']];
let at = 0;
await Promise.all(Array.from({ length: 8 }, async () => { while (at < jobs.length) { const [p, t] = jobs[at++]; await writeFile('public' + p, await get(p, t)); } }));
// the film, second version (23 December 2026): its last picture shows jesusisthehealer.shop
const film = Buffer.from(await (await fetch('https://raw.githubusercontent.com/gmarsland/howtopray-instagram/ac0c96261e70020306d74d1e828fab12f7373372/web/shop-ad/shop-advertisement-wide-v2.mp4', { signal: AbortSignal.timeout(60000) })).arrayBuffer());
if (createHash('sha1').update(film).digest('hex') !== '1a69dedda192c549c02df4567b20c5bdfa292ef2') throw new Error('the film is not the file that was checked');
await writeFile('public/films/back-v2.mp4', film);
await writeFile('public/index.html', page({ title: 'Christian Clothing and Gifts: Jesus Is the Healer', ogTitle: 'Jesus is the healer: clothing and gifts', description: 'Clothing and gifts that carry the message Jesus is the healer, from the book How to Pray for the Sick and Expect a Miracle.', path: '/',
  data: { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', name: 'Jesus is the healer', url: 'https://jesusisthehealer.shop/' },
    { '@type': 'OnlineStore', name: 'Jesus is the healer', url: 'https://jesusisthehealer.shop/', logo: 'https://jesusisthehealer.shop/favicon.svg',
      hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', merchantReturnLink: SITE + HELP } }] } }));
await writeFile('public/somebody-told-me.html', toldPage());
await writeFile('public/christmas.html', christmasPage());
await writeFile('public/postage-and-returns.html', helpPage(js));
await writeFile('public/404.html', page({ title: 'Page not found · Jesus is the healer', description: 'This page is not here.', path: '/404', noindex: true }).replace(/<p class="lede">.*?<\/p>/, '<h1>This page is not here.</h1><p class="lede">The whole shop is one step away.</p><p><a class="btn navy" href="/">See the shop</a></p>').replace(/<script src="\/shop-ui\.js" defer><\/script>\n/, ''));
console.log('label-site: ' + jobs.length + ' files copied, 5 pages written');
