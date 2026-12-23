// /api/backs: the picture of the back for the pieces whose back is not among the two pictures in the short list
// (/api/shop?view=list): the cream and pink Premium Hoodies, where Fourthwall puts it third, and the originals, where it is sixth. { "<product id>": { "cream": { src, set } } }
import { BOOK } from '../lib/shell.mjs';
import { withShades } from '../lib/shades.mjs';
import { setOf, heroBack } from '../lib/stage.mjs';
export default async function handler(req, res) {
  const out = {};
  try {
    const s = withShades(await (await fetch(BOOK + '/api/shop', { signal: AbortSignal.timeout(8000) })).json());
    for (const p of s.products || []) {
      for (const c of p.colours || []) {
        const i = heroBack(p, c);
        if (i > 0) (out[p.id] = out[p.id] || {})[c.key] = { src: c.photos[i].src, set: setOf(p.slug, c.key, 'back') };
      }
      if (!/^premium hoodie\b/i.test(p.name)) continue;
      for (const c of p.colours || []) if (c.key !== 'navy' && c.photos && c.photos[2]) (out[p.id] = out[p.id] || {})[c.key] = { src: c.photos[2].src, set: setOf(p.slug, c.key, 'back') };
    }
  } catch (e) { console.error('backs:', e.message); }
  const ok = Object.keys(out).length > 0;
  res.statusCode = ok ? 200 : 503;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', ok ? 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' : 'no-store');
  res.end(JSON.stringify(out));
}
