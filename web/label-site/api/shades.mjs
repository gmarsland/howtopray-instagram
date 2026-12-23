// /api/shades: which of a piece's light colours is white and which is cream, as Fourthwall names them (White; Bone, Ivory, Natural).
// The list of products (/api/shop) calls both of them white. lib/shades.build.mjs reads this answer and writes lib/shades.mjs.
import { listOf } from '../lib/groups.mjs';
const SHOP = 'https://shop.howtoprayforthesickandexpectamiracle.com/products/';
export const LIGHT = { White: 'white', Bone: 'cream', Ivory: 'cream', Natural: 'cream' };
export default async function handler(req, res) {
  const out = {}, lost = [];
  try {
    const todo = ((await listOf()).products || []).filter((p) => (p.colours || []).some((c) => c.key === 'white'));
    await Promise.all(Array.from({ length: 10 }, async () => {
      for (let p; (p = todo.shift());) {
        try {
          const j = await (await fetch(SHOP + p.slug + '.js', { signal: AbortSignal.timeout(15000) })).json(), two = {};
          for (const v of j.variants || []) {
            const name = v.options && v.options.COLOR, key = LIGHT[name]; if (!key) continue;
            const t = two[key] = two[key] || { name, ids: [], photos: (v.images || []).map((i) => i.url || i.src) };
            t.ids.push(v.id);
          }
          if (two.cream) out[p.id] = two;
        } catch (e) { lost.push(p.slug + ': ' + e.message); }
      }
    }));
  } catch (e) { lost.push(e.message); }
  res.statusCode = lost.length ? 502 : 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', lost.length ? 'no-store' : 'public, max-age=0, s-maxage=3600');
  res.end(JSON.stringify({ shades: out, lost }));
}
