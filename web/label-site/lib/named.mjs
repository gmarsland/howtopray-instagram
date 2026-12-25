// A link such as /shop/premium-hoodie?g=premium-hoodie--i-am-willing&c=pink names one piece in one colour. This finds its
// words, price and picture, so that a shared link shows the piece it opens on. The rules are those of shop-ui.js (enrich, setData, shotOf).
import { SHOTS } from './shots.mjs';
import { SITE } from './shell.mjs';

const plain = (s) => String(s || '').replace(/[’‘]/g, "'");
const slug = (s) => String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function read(p) {
  const name = plain(p.name), i = name.indexOf(': ');
  const first = (i > 0 ? name.slice(0, i) : plain(p.title || name)).replace(/ in (White or Pink|Navy|White|Pink)$/, '');
  const quiet = /, quiet$/i.test(first), kind = first.replace(/, quiet$/i, '');
  const line = i > 0 ? name.slice(i + 2) : plain(p.sub || ''), m = /^(.*?)\s*\(([^()]*)\)\s*$/.exec(line), words = m ? m[1] : line;
  const base = /t-shirt/i.test(kind) ? 'tee' : /hoodie/i.test(kind) ? 'hoodie' : /crew(?! socks)|jumper|sweatshirt/i.test(kind) ? 'jumper' : '';
  const hero = !!base && /^jesus is the healer$/i.test(words);
  return { p, kind, words, ref: m ? m[2] : '', quiet, base, hero, wear: !!base || /cap|beanie|socks|\bhat\b/i.test(kind), line: slug(words), women: /women/i.test(kind), kids: /kids/i.test(kind),
    label: !!base && !hero && /premium|relaxed|heavyweight t-shirt|kids/i.test(kind), key: slug(kind) + (quiet ? '-quiet' : '') + '--' + (slug(words) || 'x') };
}

export function named(s, x, g, c) {
  if (!g) return null;
  const live = new Set(s.pieces.filter((y) => !y.until || Date.now() < Date.parse(y.until + 'T00:00:00Z')).flatMap((y) => y.ids || []));
  const all = s.products.filter((p) => live.has(p.id)).map(read);
  const mine = all.filter((r) => r.key === g && x.ids.includes(r.p.id));
  if (!mine.length) return null;
  const r = mine[0], lines = [...new Set(all.filter((y) => y.label && !y.quiet).map((y) => y.line))];
  const colour = mine.flatMap((y) => y.p.colours || []).find((k) => k.key === c);
  const shot = (SHOTS.hero[g] && SHOTS.hero[g][c]) || r.label && !r.quiet && !r.kids && colour && (SHOTS[r.women ? 'women' : r.base][lines.indexOf(r.line)] || {})[c];
  const prices = mine.flatMap((y) => (y.p.variants && y.p.variants.length ? y.p.variants.map((v) => v.p).filter((n) => n != null) : [y.p.price]));
  const price = prices.length ? Math.min(...prices) : r.p.price;
  return {
    title: r.kind + (r.words ? ': ' + r.words : ''), hero: /^jesus is the healer$/i.test(r.words), price, from: prices.some((n) => n > price),
    image: shot ? SITE + (shot[0][0] === '/' ? shot[0] : '/shop-people/' + shot[0]) + '.webp' : (colour && colour.image) || r.p.image,
    query: '?g=' + encodeURIComponent(g) + (colour ? '&c=' + encodeURIComponent(c) : ''),
  };
}
