// /shop/<slug>: the piece's own title, picture and price for search engines and shared links; shop-ui.js then draws the page.
import { page, esc, SITE, BOOK } from '../lib/shell.mjs';
import { withShades } from '../lib/shades.mjs';
import { withWords } from '../lib/words.mjs';
import { withSets } from '../lib/stage.mjs';
import { listOf, groupsOf, factsOf, nameOf, money } from '../lib/groups.mjs';
import { named as pieceNamed } from '../lib/named.mjs';

// What strangers type into a search. The title tag only: the words on the page, and on a shared link, stay as they are.
const SEARCH = {
  't-shirt': 'Christian T-Shirts: Jesus Is the Healer',
  hoodie: 'Christian Hoodie, Heavyweight: Jesus Is the Healer',
  crew: 'Christian Sweatshirt, Heavyweight Crew: Jesus Is the Healer',
  jumper: 'Christian Knitted Jumper: Jesus Is the Healer',
  'kids-t-shirt': 'Christian T-Shirt for Kids: Jesus Is the Healer',
  'kids-hoodie': 'Christian Hoodie for Kids: Let the Little Children Come to Me',
  'women-s-relaxed-t-shirt': 'Christian T-Shirts for Women: Jesus Is the Healer',
  'premium-hoodie': 'Christian Hoodies with Bible Verses: Jesus Is the Healer',
  'premium-crew-jumper': 'Christian Crew Jumpers with Bible Verses: Jesus Is the Healer',
  'the-hem-a-knitted-blanket-with-a-fringe-to-hold': 'The Hem: Christian Blanket with a Fringe to Hold',
  blanket: 'Christian Blessing Blanket: The LORD Bless You and Keep You',
  'the-last-piece-a-puzzle-for-a-hospital-table': 'A Puzzle for a Hospital Table: The Last Piece',
  journal: 'Christian Prayer Journal: What I Asked, What He Did',
  'greeting-card': 'Christian Greeting Card for Someone Sick: Praying for You',
  'poster-psalm-103': 'Healing Scripture Poster: Psalm 103, He Heals All Your Diseases',
  calendar: '2027 Healing Scripture Wall Calendar',
};

// A title that a search shows whole: the plain name, and the place in the Bible only where there is room for it.
const short = (g) => { const t = nameOf(g).replace(/\b(Premium|Heavyweight|Relaxed) /g, ''); return t.length > 62 ? t.replace(/ \([^)]*\)$/, '') : t; };

// Everything the page needs to show and sell this one design, carried inside it, so that the button to buy does not wait for the whole
// list (over 200 KB). Of every other design only the name, for the menus. shop-ui.js (window.lxOne) draws with this, and takes the whole list when it comes.
const everyPicture = async () => withSets(withWords(withShades(await (await fetch(BOOK + '/api/shop', { signal: AbortSignal.timeout(3000) })).json())));
function oneOf(all, g) {
  if (!all || !all.on || all.open === false || !g) return '';
  const mine = new Set(g.items.map((p) => p.id));
  if (!(all.products || []).some((p) => mine.has(p.id))) return '';
  const products = all.products.map((p) => mine.has(p.id) ? p : { id: p.id, name: p.name, title: p.title, sub: p.sub, price: p.price, from: p.from, stub: 1, colours: (p.colours || []).map((c) => ({ key: c.key, label: c.label, hex: c.hex })) });
  const pieces = (all.pieces || []).map((x) => ({ slug: x.slug, title: x.title, order: x.order, until: x.until, ai: x.ai, ids: x.ids }));
  return '<script>window.lxOne=' + JSON.stringify({ on: true, open: true, sample: all.sample, shopUrl: all.shopUrl, products, pieces }).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ') + '</script>';
}

export default async function handler(req, res) {
  const asked = new URL(req.url, SITE).searchParams, ask = (k) => String(asked.get(k) || req.query?.[k] || '');
  const slug = ask('slug');
  let s = null;
  const pictures = everyPicture().catch((e) => { console.error('piece, all pictures:', e.message); return null; });
  try { s = await listOf(); } catch (e) { console.error('piece: the list did not come:', e.message); }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  const known = s && Array.isArray(s.pieces) && s.pieces.length;
  const x = known ? s.pieces.find((p) => p.slug === slug) : null;
  if (!x) {
    // unknown piece: 404. No list: the page still opens, and the script tries again.
    res.statusCode = known ? 404 : 200;
    res.setHeader('Cache-Control', 'no-store');
    res.end(page({ title: 'Jesus is the healer', description: 'Clothing and gifts that carry the message: Jesus is the healer.', path: '/shop/' + encodeURIComponent(slug), noindex: true,
      closedHidden: false, boxAttr: known ? ' data-piece-missing' : ` data-piece="${esc(slug)}"` }));
    return;
  }
  const words = x.words ? ': ' + x.words : '', price = 'US$' + (x.price % 1 ? x.price.toFixed(2) : x.price);
  // A link that names a design of another piece (a women's T-shirt under /shop/t-shirt) goes on to that piece, with everything else it carries.
  const other = ask('g') && groupsOf(s).find((g) => g.key === ask('g'));
  if (other && other.piece && other.piece !== x) {
    const rest = new URLSearchParams(asked); rest.delete('slug');
    res.statusCode = 302; res.setHeader('Location', '/shop/' + encodeURIComponent(other.piece.slug) + '?' + rest); res.setHeader('Cache-Control', 'no-store'); res.end(); return;
  }
  // The design this address opens on. One that is not the piece's first has its own title and its own place in searches.
  const mine = groupsOf(s).filter((g) => g.piece === x), g = mine.find((y) => y.key === ask('g')) || mine[0], own = g && !g.first;
  const cheapest = g && g.variants.length ? Math.min(...g.variants.map((v) => v.price)) : x.price;
  const description = `${x.title}${words}. ${x.from ? 'From ' : ''}${price}. Clothing and gifts that carry the message: Jesus is the healer.`;
  const named = x.title + words + (x.words === 'Jesus is the healer' ? '' : ' · Jesus is the healer');
  // A link that names one piece shows that piece when it is shared; the page's own address for searches stays the same.
  const one = pieceNamed(s, x, ask('g'), ask('c'));
  const share = one ? { ogTitle: one.title + (one.hero ? '' : ' \u00b7 Jesus is the healer'), ogPath: '/shop/' + x.slug + one.query, ogImage: one.image,
    ogDescription: `${one.title}. ${one.from ? 'From ' : ''}US$${one.price % 1 ? one.price.toFixed(2) : one.price}. The code on the back opens a free prayer.` } : {};
  if (one && !/t-shirt|hoodie|crew|jumper|sweatshirt/i.test(one.title)) delete share.ogDescription;
  const inside = oneOf(await pictures, g);
  res.statusCode = 200;
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=86400');
  const shown = own ? { h: g.words || g.kind, w: [g.words ? g.kind : '', g.ref].filter(Boolean).join(' \u00b7 '), image: g.colours[0]?.image || x.image, from: g.variants.some((v) => v.price > cheapest) } : { h: x.title, w: x.words, image: x.image, from: x.from };
  // The first picture is the one the script will show (the piece, the colour, the person), so nobody sees one picture turn into another.
  const want = g && (g.person === 'women' || /women/i.test(g.kind) ? ['pink', 'cream', 'white', 'navy'] : ['navy', 'cream', 'white', 'pink']);
  const first = one || (g && pieceNamed(s, x, g.key, want.find((k) => g.colours.some((c) => c.key === k)) || ''));
  const src = (first && first.image) || shown.image, mineOwn = src.startsWith(SITE + '/') ? src.slice(SITE.length) : '';
  const opt = (w) => `${BOOK}/_vercel/image?url=${encodeURIComponent(src)}&amp;w=${w}&amp;q=75`;
  const picture = mineOwn ? `src="${mineOwn.replace('.webp', '-s.webp')}" srcset="${mineOwn.replace('.webp', '-s.webp')} 600w, ${mineOwn} 1200w" sizes="(min-width: 960px) 28vw, 50vw"`
    : `src="${opt(828)}" srcset="${[384, 640, 828, 1200].map((w) => opt(w) + ' ' + w + 'w').join(', ')}" sizes="(min-width: 960px) 28vw, 70vw"`;
  res.end(page({
    title: own ? short(g) : SEARCH[x.slug] || named, ogTitle: named, path: g ? g.path : '/shop/' + x.slug, image: x.image,
    description: own ? `${nameOf(g)}. ${shown.from ? 'From ' : ''}US$${money(cheapest)}. ${g.base ? 'The code on the back opens a free prayer.' : 'Clothing and gifts that carry the message: Jesus is the healer.'}` : description,
    sale: { price: one ? one.price : cheapest, out: !!g && g.variants.length > 0 && g.variants.every((v) => v.out) }, type: 'product', closedHidden: true, ...share,
    boxAttr: ` data-piece="${esc(x.slug)}"`,
    box: `<div class="sh-wide"><nav class="sh-crumbs" aria-label="Where you are"><a href="/">Shop</a></nav><div class="pdp"><div class="pdp-media"><div class="g"><figure class="g-f"><img ${picture} fetchpriority="high" alt="${esc(own ? nameOf(g) : x.alt || x.title)}" width="900" height="1200"></figure></div></div><div class="pdp-info"><h1 class="pdp-t">${esc(shown.h)}</h1><p class="pdp-w">${esc(shown.w)}</p><p class="pdp-price">${shown.from ? 'From ' : ''}${own ? 'US$' + money(cheapest) : price}</p></div></div></div>${inside}`,
    data: g && factsOf(g),
  }));
}
