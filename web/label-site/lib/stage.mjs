// A setting behind the plain pictures (24 December 2026). Graham: "if you have just a picture of the t-shirt or whatever, just make it look cool too,
// so we're not like having just terrible backgrounds and boringness."
// Fourthwall's flat pictures are cut out, with nothing behind the piece. So a small stage set stands behind each one, and the real picture is laid on
// it untouched: the print and the code are never drawn again. No set is used twice. They are built in 3D by tools/stage-sets, not by an image model.
// A set belongs to one picture: the piece's address, the colour, and "back", "front" or the picture's place. Its shadow has the shape of that piece.
import { createHash } from 'node:crypto';
import { SETS } from './sets.mjs';
import { crewBack, flatOf } from './crew.mjs';
const nameOf = (slug, colour, which) => createHash('md5').update(`${slug}|${colour}|${which}`).digest('hex').slice(0, 8);
export const setOf = (slug, colour, which) => { const n = nameOf(slug, colour, which); return SETS.has(n) ? '/sets/' + n + '.webp' : ''; };
// where the back is in Fourthwall's order (the same rule as backAt in shop-ui.js)
const backAt = (p, c) => (c.photos.findIndex((f) => f.kind === 'back') + 1 || (c.key === 'navy' || /^heavyweight-crew-sweatshirt/.test(p.slug) ? 1 : /premium-hoodie/.test(p.slug) ? 3 : 2)) - 1;
// The puzzles' first pictures all lay on the same cream cloth, and one coaster on grey. The same pictures again, each on a table of its own; the puzzle itself is untouched.
const PUZZLES = { 'ninety-nine-and-one-the-lost-sheep-puzzle': 'sheep', 'what-does-it-say-the-puzzle-you-can-scan': 'code', 'the-last-piece-a-puzzle-for-a-hospital-table': 'last',
  'every-word-of-mark-1-000-piece-puzzle': 'mark', 'not-by-sight-the-almost-impossible-puzzle': 'sight', 'where-jesus-healed-a-map-in-pieces': 'map', 'cork-coaster-jesus-is-the-healer-with-a-free-prayer-code': 'coaster' };
// The original pieces ("Jesus is the healer") show people in their first pictures, and the back, with its code, came sixth.
// Nobody should have to look for it: where the list holds it, it is named here, and the shop puts it second.
export function heroBack(p, c) {
  if (!/-jesus-is-the-healer$/.test(p.slug) || !/^(heavyweight|womens|kids-t)/.test(p.slug) || !c.photos) return -1;
  const i = /^heavyweight-crew/.test(p.slug) ? 0 : 5;
  return c.photos.length > i ? i : -1;
}
export function withSets(s) {
  for (const p of (s && s.products) || []) for (const c of p.colours || []) {
    if (!c.photos) continue;
    if (PUZZLES[p.slug] && c.photos[0]) c.photos[0].dressed = '/sets/puzzle-' + PUZZLES[p.slug] + '.webp';
    if (/^crew-socks-/.test(p.slug) && c.photos.length === 2) c.photos.reverse(); // the socks on somebody's feet first, the sheet with the print after
    const hb = heroBack(p, c); if (hb >= 0) c.photos[hb].kind = 'back';
    const cb = crewBack(p, c); if (cb >= 0) c.photos[cb].dressed = flatOf(p, c); // the same picture with the code flat, so that a phone can open it
    const back = hb < 0 && /-jesus-is-the-healer$/.test(p.slug) && !/^heavyweight-crew/.test(p.slug) ? -1 : backAt(p, c);
    c.photos.forEach((f, i) => { const set = setOf(p.slug, c.key, i) || setOf(p.slug, c.key, i === back ? 'back' : f.kind === 'front' ? 'front' : ''); if (set) f.set = set; });
  }
  return s;
}
