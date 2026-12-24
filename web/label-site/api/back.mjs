// /back/<piece>--<colour>.webp and ...-s.webp: the back of a crew jumper with its code flat, 1200 and 600 wide (why: lib/crew.mjs).
// It is the maker's own picture from the shop's live list. If the code cannot be laid, the maker's picture is sent as it is.
import sharp from 'sharp';
import { BOOK, SITE } from '../lib/shell.mjs';
import { listOf, sources } from '../lib/groups.mjs';
import { crewBack } from '../lib/crew.mjs';
import { flatCode } from '../lib/flat-code.mjs';

let kept = null, at = 0;
async function list() { if (!kept || Date.now() - at > 600000) { kept = await listOf(); at = Date.now(); } return kept; }

export default async function handler(req, res) {
  const m = /^([a-z0-9-]+)--(navy|cream|pink|white)(-s)?\.webp$/.exec(new URL(req.url, SITE).searchParams.get('file') || req.query?.file || '');
  const no = (code, words) => { res.statusCode = code; res.setHeader('Cache-Control', 'no-store'); res.end(words); };
  if (!m) return no(404, 'No such picture.');
  let src = '';
  try {
    const p = ((await list()).products || []).find((x) => x.slug === m[1]), c = p && (p.colours || []).find((x) => x.key === m[2]), i = p ? crewBack(p, c) : -1;
    if (i < 0) return no(404, 'No such picture.');
    src = new URL(sources(c)[i], BOOK).href;
    const r = await fetch(src, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error('the picture answered ' + r.status);
    const out = await sharp(await flatCode(Buffer.from(await r.arrayBuffer()), p.slug, c.key)).resize({ width: m[3] ? 600 : 1200 }).webp({ quality: 82 }).toBuffer();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'image/webp');
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=2592000');
    res.end(out);
  } catch (e) {
    console.error('back:', e.message);
    if (!src) return no(502, 'The picture did not come. Please try again.');
    res.statusCode = 302; res.setHeader('Location', src); res.setHeader('Cache-Control', 'no-store'); res.end();
  }
}
