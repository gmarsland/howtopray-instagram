// The code on the back of the crew jumpers, flat (24 December 2026).
// Fourthwall's picture of a jumper's back bends the print as if the cloth were in waves, so much that neither code reader we tried could open it from the
// picture (checked on all of them; the same code opens on every T-shirt and hoodie). The print file is the same flat square as on the hoodie.
// So the square with the code is laid flat again, in the same place, from the maker's own picture of the hoodie. Nothing else is changed.

// which jumpers, and where the square begins in a picture 1536 wide: [left, top]. It is 400 wide and high, enough to cover the waves.
const PLACE = [[/premium-crew-jumper/, [563, 957]], [/^heavyweight-crew-sweatshirt/, [563, 882]]];
export const placeOf = (slug) => (PLACE.find(([re]) => re.test(slug)) || [])[1];
// where the back is among a jumper's pictures: marked, or first on navy and on the original, or second (the same rule as backAt in shop-ui.js)
export function crewBack(p, c) {
  if (!placeOf(p.slug) || !c || !(c.photos || []).length) return -1;
  const k = c.photos.findIndex((f) => f.kind === 'back');
  if (k >= 0) return k;
  const i = c.key === 'navy' || /^heavyweight/.test(p.slug) ? 0 : 1;
  return c.photos[i] ? i : -1;
}
export const flatOf = (p, c) => `/back/${p.slug}--${c.key}.webp`; // api/back.mjs sends it
