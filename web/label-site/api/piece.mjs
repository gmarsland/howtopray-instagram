// /shop/<slug>: the piece's own title, picture and price for search engines and shared links; shop-ui.js then draws the page.
import { page, esc, SITE, BOOK } from '../lib/shell.mjs';

export default async function handler(req, res) {
  const slug = String(new URL(req.url, SITE).searchParams.get('slug') || req.query?.slug || '');
  let s = null;
  try { s = await (await fetch(BOOK + '/api/shop?view=list', { signal: AbortSignal.timeout(8000) })).json(); } catch (e) { console.error('piece: the list did not come:', e.message); }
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
  const items = s.products.filter((p) => x.ids.includes(p.id));
  const inStock = items.some((p) => !p.variants || !p.variants.length || p.variants.some((v) => !v.out));
  const url = SITE + '/shop/' + x.slug;
  const description = `${x.title}${words}. ${x.from ? 'From ' : ''}${price}. Clothing and gifts that carry the message: Jesus is the healer.`;
  res.statusCode = 200;
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=86400');
  res.end(page({
    title: x.title + words + (x.words === 'Jesus is the healer' ? '' : ' · Jesus is the healer'), description, path: '/shop/' + x.slug, image: x.image, type: 'product', closedHidden: true,
    boxAttr: ` data-piece="${esc(x.slug)}"`,
    box: `<div class="sh-wide"><nav class="sh-crumbs" aria-label="Where you are"><a href="/">Shop</a></nav><div class="pdp"><div class="pdp-media"><div class="g"><figure class="g-f"><img src="${BOOK}/_vercel/image?url=${encodeURIComponent(x.image)}&amp;w=640&amp;q=75" alt="${esc(x.alt || x.title)}" width="900" height="1200"></figure></div></div><div class="pdp-info"><h1 class="pdp-t">${esc(x.title)}</h1><p class="pdp-w">${esc(x.words)}</p><p class="pdp-price">${x.from ? 'From ' : ''}${price}</p></div></div></div>`,
    data: { '@context': 'https://schema.org', '@type': 'Product', name: x.title + words, image: [x.image], description, url, brand: { '@type': 'Brand', name: 'Jesus is the healer' },
      offers: { '@type': 'AggregateOffer', lowPrice: String(x.price), priceCurrency: 'USD', offerCount: items.reduce((n, p) => n + ((p.variants || []).length || 1), 0), availability: 'https://schema.org/' + (inStock ? 'InStock' : 'OutOfStock'), url } },
  }));
}
