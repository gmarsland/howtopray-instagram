// 23 December 2026: a lighter shop, and the bowl in the row "Things that were really there".
// /api/shop carried up to 19 pictures for every colour of every piece: 1 megabyte, on every page of the site.
// Now /api/shop?view=list keeps the first two pictures of each colour, in their order, which is all that the cards use (six for the one hoodie whose back has its own story).
// A piece's own page (/shop/<piece>) still asks for everything. Stops the build if a file is not as expected.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const F = ['public/shop-ui.js', 'dist/shop-ui.js', 'shop-ui.js'].filter(f => existsSync(f));
if (!F.length || !existsSync('api/shop.js')) { console.error('Shop lite: shop-ui.js or api/shop.js was not found'); process.exit(1); }
const one = (s, a, b, what) => { if (s.split(a).length !== 2) { console.error('Shop lite: ' + what + ' was not found exactly once'); process.exit(1); } return s.replace(a, () => b); };
for (const f of F) {
  let s = readFileSync(f, 'utf8');
  s = one(s, "fetch('/api/shop' + (ASK ? '?state=' + ASK : '')", "fetch('/api/shop' + (ON_PIECE ? (ASK ? '?state=' + ASK : '') : '?view=list' + (ASK ? '&state=' + ASK : ''))", 'the request');
  s = one(s, '/^the mat\\b/i, /someone sick/i]', '/^the mat\\b/i, /^the crumbs/i, /someone sick/i]', 'the row of things');
  s = one(s, 'There was a mat. There was breakfast.', 'There was a mat. There were crumbs.', 'the line under the row');
  s = one(s, '|cushion|placemat|', '|cushion|\\bbowl\\b|placemat|', 'the home list');
  new Function(s);
  writeFileSync(f, s); console.log('Shop lite: ' + f);
}
let a = readFileSync('api/shop.js', 'utf8');
a = one(a, 'export async function GET(req) {', 'async function everything(req) {', 'the shop answer');
a += `
// ?view=list: the first two pictures of each colour only (scripts/shop-lite.mjs)
export async function GET(req) {
  const r = await everything(req);
  if (new URL(req.url).searchParams.get('view') !== 'list') return r;
  const d = await r.json(), first = (x, n) => { if (x && Array.isArray(x.photos)) x.photos = x.photos.slice(0, n); };
  // the story of the back on /shop shows the sixth picture of this one hoodie
  for (const p of d.products || []) { const n = /^Heavyweight Hoodie\\b.*Jesus is the healer/.test(p.name || '') ? 6 : 2; first(p, n); (p.colours || []).forEach(c => first(c, n)); }
  return new Response(JSON.stringify(d), { status: r.status, headers: r.headers });
}
`;
writeFileSync('api/shop.js', a); console.log('Shop lite: api/shop.js');
