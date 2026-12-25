// Every design in the shop as one "group": one kind of piece with one line on it, in all its colours and sizes.
// The rules are those of shop-ui.js (enrich, setData), so a group here has the same key and address as the page that opens.
// Used by the product facts for search engines (api/piece.mjs), the page list (api/sitemap.mjs) and the product list (api/products.mjs).
import { createHash } from 'node:crypto';
import { read } from './named.mjs';
import { SITE, BOOK } from './shell.mjs';
import { withShades } from './shades.mjs';
import { withWords } from './words.mjs';
import { crewBack } from './crew.mjs';

export const listOf = async () => withWords(withShades(await (await fetch(BOOK + '/api/shop?view=list', { signal: AbortSignal.timeout(8000) })).json()));

const KIND_RANK = ['Premium Hoodie', 'Heavyweight Hoodie', "Women's Relaxed T-Shirt", 'Heavyweight T-Shirt', 'Premium Crew Jumper', 'Heavyweight Crew Sweatshirt', 'Knitted Jumper', "Kids' Hoodie", "Kids' T-Shirt"];
const COLOUR_RANK = { navy: 0, cream: 1, white: 2, pink: 3 };
const current = (x) => !x.until || Date.now() < Date.parse(x.until + 'T00:00:00Z');

function noun(r) {
  if (!r.base) return r.kind;
  const what = /knitted/i.test(r.kind) ? 'Knitted Jumper' : { tee: 'T-Shirt', hoodie: 'Hoodie', jumper: 'Sweatshirt' }[r.base];
  return 'Christian ' + what + (r.women ? ' for Women' : r.kids ? ' for Kids' : '');
}

export function groupsOf(s) {
  const pieceOf = new Map();
  for (const x of s.pieces || []) for (const id of x.ids || []) if (!pieceOf.has(id)) pieceOf.set(id, x);
  const byKey = new Map(), lines = [];
  for (const p of s.products || []) {
    const x = pieceOf.get(p.id);
    if (!x || !current(x)) continue;
    const r = read(p);
    if (r.label && !r.quiet && !lines.includes(r.line)) lines.push(r.line);
    if (!byKey.has(r.key)) byKey.set(r.key, { ...r, piece: x, items: [], n: byKey.size });
    byKey.get(r.key).items.push(p);
  }
  const all = [...byKey.values()].map((g) => {
    const seen = new Set(), colours = [];
    for (const p of g.items) for (const c of p.colours || []) if (!seen.has(c.key)) { seen.add(c.key); colours.push({ ...c, p }); }
    colours.sort((a, b) => (COLOUR_RANK[a.key] ?? 9) - (COLOUR_RANK[b.key] ?? 9));
    // what a person can put in the bag: one colour in one size, as the page itself offers it
    const variants = colours.flatMap((c) => (c.p.variants || []).filter((v) => (!v.c || v.c === c.key) && v.p != null)
      .map((v) => ({ id: v.id, colour: c, size: v.s || '', price: v.p, out: !!v.out })));
    const kr = KIND_RANK.includes(g.kind) ? KIND_RANK.indexOf(g.kind) : 9;
    return { ...g, id: g.items[0].id, colours, variants, noun: noun(g), file: /to print at home/i.test(g.items[0].name),
      order: g.hero ? kr : g.label ? 100 + lines.indexOf(g.line) * 10 + kr + (g.quiet ? 0.5 : 0) : 1000 + g.n };
  }).sort((a, b) => a.order - b.order);
  // the group that a piece's own address opens on
  const first = new Set();
  for (const g of all) { g.first = !first.has(g.piece); first.add(g.piece); g.path = '/shop/' + g.piece.slug + (g.first ? '' : '?g=' + encodeURIComponent(g.key)); }
  return all;
}

export const money = (n) => (n % 1 ? n.toFixed(2) : String(n));
// "Christian Hoodie: I am willing (Mark 1:41)"
export const nameOf = (g) => g.noun + (g.words ? ': ' + g.words : '') + (/\d/.test(g.ref) ? ` (${g.ref})` : '');
export const linkOf = (g, v) => SITE + '/shop/' + g.piece.slug + '?g=' + encodeURIComponent(g.key) + '&c=' + encodeURIComponent(v.colour.key) + (v.size ? '&s=' + encodeURIComponent(v.size) : '');
export const sources = (c) => ((c.photos || []).map((f) => f.src).filter(Boolean).length ? c.photos.map((f) => f.src).filter(Boolean) : [c.image]);
export const markOf = (src) => createHash('sha256').update(src).digest('hex').slice(0, 8);
// A picture's own address on this site (api/pic.mjs): a JPEG that says in its own data how it was made.
// a jumper's back goes out with its code laid flat (lib/crew.mjs), so it has a mark of its own
export const markAt = (p, c, i) => markOf(sources(c)[i] + (crewBack(p, c) === i ? '#flat' : ''));
export const picsOf = (c) => sources(c).map((src, i) => `${SITE}/pic/${c.p.id}/${encodeURIComponent(c.key)}/${i}-${markAt(c.p, c, i)}.jpg`);

export function describe(g, most) {
  const w = g.items[0].words || {}, all = [w.receive, w.gospel].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim() || nameOf(g);
  if (all.length <= most) return all;
  const cut = all.slice(0, most), end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.” '), cut.lastIndexOf('? '));
  return end > most / 3 ? cut.slice(0, cut.indexOf(' ', end)) : cut.slice(0, cut.lastIndexOf(' ')) + '…';
}

// The product facts of one page. No review, rating or delivery day is claimed, because there is none to claim.
export function factsOf(g) {
  const many = g.variants.length > 1, brand = { '@type': 'Brand', name: 'Jesus is the healer' };
  const one = (v) => ({
    '@type': 'Product', sku: v.id, name: nameOf(g) + (many ? ', ' + [v.colour.label, v.size].filter(Boolean).join(', ') : ''),
    image: picsOf(v.colour), ...(g.wear ? { color: v.colour.label } : {}), ...(v.size ? { size: v.size } : {}),
    offers: { '@type': 'Offer', url: linkOf(g, v), price: v.price.toFixed(2), priceCurrency: 'USD', itemCondition: 'https://schema.org/NewCondition',
      availability: 'https://schema.org/' + (v.out ? 'OutOfStock' : 'InStock') },
  });
  const about = { description: describe(g, 1500), brand };
  if (!g.variants.length) return { '@context': 'https://schema.org', '@type': 'Product', name: nameOf(g), image: [g.items[0].image], ...about, url: SITE + g.path,
    offers: { '@type': 'Offer', url: SITE + g.path, price: g.items[0].price.toFixed(2), priceCurrency: 'USD', availability: 'https://schema.org/InStock' } };
  if (!many) return { '@context': 'https://schema.org', ...one(g.variants[0]), ...about, url: SITE + g.path };
  const by = [];
  if (g.wear && g.colours.length > 1) by.push('https://schema.org/color');
  if (new Set(g.variants.map((v) => v.size)).size > 1) by.push('https://schema.org/size');
  return { '@context': 'https://schema.org', '@type': 'ProductGroup', name: nameOf(g), ...about, url: SITE + g.path, productGroupID: g.id, ...(by.length ? { variesBy: by } : {}),
    ...(g.wear ? { audience: { '@type': 'PeopleAudience', suggestedGender: g.women ? 'female' : 'unisex', ...(g.kids ? { suggestedMinAge: 5, suggestedMaxAge: 13 } : { suggestedMinAge: 13 }) } } : {}),
    hasVariant: g.variants.map(one) };
}
