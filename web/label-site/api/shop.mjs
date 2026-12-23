// /api/shop: the pieces, from the book's website, with white and cream told apart (lib/shades.mjs).
// ?view=list has the first pictures of each colour. ?view=list&full=<piece> adds every picture of that one piece, for its own page:
// the whole shop with every picture is 2.3 MB, which is too much for a phone to wait for.
import { BOOK, SITE } from '../lib/shell.mjs';
import { withShades } from '../lib/shades.mjs';
import { withWords } from '../lib/words.mjs';
import { withSets } from '../lib/stage.mjs';

const read = async (q) => {
  const r = await fetch(BOOK + '/api/shop' + q, { signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error('the list answered ' + r.status);
  return r.json();
};
// Kept for two minutes, then the kept list is given at once while a new one is fetched behind it: nobody waits the two seconds the book's website needs.
export default async function handler(req, res) {
  const ask = new URL(req.url, SITE).searchParams, full = ask.get('full'), state = /^(open|closed)$/.test(ask.get('state') || '') ? ask.get('state') : '';
  const q = (o) => { const u = new URLSearchParams(o); if (state) u.set('state', state); return u.size ? '?' + u : ''; };
  try {
    const [s, all] = await Promise.all([read(q(ask.get('view') === 'list' ? { view: 'list' } : {})), full ? read(q({})).catch((e) => { console.error('shop, all pictures:', e.message); return null; }) : null]);
    const piece = all && (s.pieces || []).find((x) => x.slug === full), more = new Map((piece ? all.products || [] : []).filter((p) => (piece.ids || []).includes(p.id)).map((p) => [p.id, p]));
    if (more.size) s.products = s.products.map((p) => more.get(p.id) || p);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', state ? 'no-store' : 'public, max-age=0, s-maxage=120, stale-while-revalidate=86400');
    res.end(JSON.stringify(withSets(withWords(withShades(s)))));
  } catch (e) {
    console.error('shop:', e.message);
    res.statusCode = 502; res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end('{"on":false,"open":false,"products":[]}');
  }
}
