// Reads the church pages from one fixed commit, checks each file against its list, and puts them on the site.
import { createHash, createDecipheriv } from 'node:crypto';
import { writeFileSync, mkdirSync } from 'node:fs';
import { KEY } from './church-film-key.mjs';
const base = 'https://raw.githubusercontent.com/gmarsland/howtopray-instagram/COMMIT/web/church-landing/';
const read = async (f, sha) => {
  for (let go = 1; go < 5; go++) {
    const data = await fetch(base + f).then(async (r) => (r.ok ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(0)), () => Buffer.alloc(0));
    if (createHash('sha1').update(data).digest('hex') === sha) return data;
    await new Promise((t) => setTimeout(t, go * 1500));
  }
  console.error('Church landing: ' + f + ' could not be read'); process.exit(1);
};
const list = JSON.parse(await read('list.json', 'LISTSHA'));
const files = new Map(await Promise.all(Object.entries(list).map(async ([f, sha]) => [f, await read(f, sha)])));
if (KEY) for (const [n, f] of [[1, 'church-film.mp4'], [2, 'church-film.webp'], [3, 'film.json']]) {
  const d = files.get(`locked/${n}.bin`), open = createDecipheriv('aes-256-gcm', Buffer.from(KEY, 'hex'), d.subarray(0, 12)).setAuthTag(d.subarray(12, 28));
  files.set('files/' + f, Buffer.concat([open.update(d.subarray(28)), open.final()]));
}
mkdirSync('lib', { recursive: true });
for (const [from, to] of [['api-church-year.js', 'api/church-year.js'], ['api-church-order.js', 'api/church-order.js'], ['lib-church-order.js', 'lib/church-order.js'], ['terms.js', 'lib/church-terms.js'], ['names.mjs', 'scripts/church-landing-names.mjs'], ['step.mjs', 'scripts/church-landing-step.mjs']]) writeFileSync(to, files.get(from));
(await import('./church-landing-step.mjs')).default((f) => files.get(f));
