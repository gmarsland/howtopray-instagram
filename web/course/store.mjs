// Runs inside a preview build of the website's own project, never in the live site: puts the locked files of one commit into the private store.
// COMMIT and KEY come from the few lines that call it. It prints names, sizes and answers, never an address or a key.
import { createDecipheriv, createHash } from 'node:crypto';
import { put, list, del, issueSignedToken, presignUrl } from '@vercel/blob';
const base = `https://raw.githubusercontent.com/gmarsland/howtopray-instagram/${process.env.COMMIT}/web/course/locked/`, stop = (why) => { console.error('Store: ' + why); process.exit(1); };
const TYPES = { mp4: 'video/mp4', vtt: 'text/vtt; charset=utf-8', json: 'application/json; charset=utf-8', webp: 'image/webp', pdf: 'application/pdf' }, SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const key = Buffer.from(process.env.KEY, 'hex');
const all = await (await fetch(base + 'list.json')).json();
const has = async () => (await list({ prefix: 'course', limit: 200 })).blobs;
console.log('Store: before:', (await has()).map((b) => b.pathname).join(', ') || 'nothing under course');
for (const { file, to, sha1, size } of all) {
  if (!/^course(-test)?\/[a-z0-9-]+\.(mp4|vtt|json|webp|pdf)$/.test(to)) stop('a wrong place: ' + to);
  const r = await fetch(base + file), d = Buffer.from(await r.arrayBuffer());
  if (!r.ok || createHash('sha1').update(d).digest('hex') !== sha1) stop(to + ' could not be read');
  const c = createDecipheriv('aes-256-gcm', key, d.subarray(0, 12)); c.setAuthTag(d.subarray(12, 28));
  const data = Buffer.concat([c.update(d.subarray(28)), c.final()]); if (data.length !== size) stop(to + ' has a wrong size');
  const b = await put(to, data, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: TYPES[to.split('.').pop()] });
  // The same link that a buyer gets, asked for as a browser on the website asks.
  const token = await issueSignedToken({ pathname: '*', operations: ['get'] }), { presignedUrl } = await presignUrl(token, { operation: 'get', pathname: to, access: 'private', validUntil: Math.min(Date.now() + 600e3, token.validUntil || Infinity) });
  const h = { origin: SITE, range: 'bytes=0-99' }, a = await fetch(presignedUrl, { headers: h }), full = await fetch(presignedUrl, { headers: { origin: SITE } }), same = Buffer.from(await full.arrayBuffer()).equals(data), shut = await fetch(b.url);
  console.log('Store:', to, size, '| part', a.status, a.headers.get('content-range'), '| type', a.headers.get('content-type'), '| allowed for', a.headers.get('access-control-allow-origin'), '| whole and the same', same, '| without a link', shut.status);
  if (!same || shut.ok) stop(to + ' is not right');
}
const tests = (await has()).filter((b) => b.pathname.startsWith('course-test/')); if (tests.length) await del(tests.map((b) => b.url));
console.log('Store: now:', (await has()).map((b) => b.pathname + ' ' + b.size).join(', '));
