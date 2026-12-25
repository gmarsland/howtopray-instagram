// /products.xml: every piece on sale, one line for each colour and size, in the form that Google, Pinterest and Facebook read (RSS 2.0 with Google's names).
// It is made from the same live list as the shop, so a price here is the price the checkout charges. ?to=pinterest marks the links, so visits can be counted.
import { SITE } from '../lib/shell.mjs';
import { listOf, groupsOf, nameOf, linkOf, picsOf, describe } from '../lib/groups.mjs';

const x = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
const tag = (name, value) => (value === '' || value == null ? '' : `<g:${name}>${x(value)}</g:${name}>`);
const KINDS = [[/hoodie/i, 'Clothing > Hoodies'], [/crew(?! socks)|jumper|sweatshirt/i, 'Clothing > Sweatshirts'], [/t-shirt/i, 'Clothing > T-Shirts'], [/cap|beanie|socks|\bhat\b/i, 'Clothing > Hats and socks'],
  [/poster|calendar/i, 'Home > Wall art'], [/puzzle|map in pieces/i, 'Games > Puzzles'], [/card|journal/i, 'Cards and journals'], [/case|tote|bottle/i, 'Accessories'], [/./, 'Home']];
// Google's own number for each kind of thing (its product taxonomy, 21 September 2021), which Pinterest uses too when people search. The first match wins.
const GOOGLE = [[/phone case/i, 2353], [/tote/i, 5608], [/bottle/i, 3809], [/mug/i, 2169], [/coaster/i, 2363], [/candle/i, 588], [/calendar/i, 927], [/poster/i, 500044], [/journal/i, 961],
  [/puzzle|map in pieces|the last piece|ninety-nine and one|not by sight|every word of mark|where jesus healed/i, 2618], [/socks/i, 209], [/\bcap\b|beanie|\bhat\b/i, 173], [/hoodie|crew|jumper|sweatshirt|t-shirt/i, 212],
  [/cushion/i, 4454], [/blanket|the hem\b/i, 1985], [/the mat\b|\brug\b/i, 598], [/the crumbs|dog/i, 6252], [/sign\b/i, 6547], [/\bcards?\b/i, 95]];

export default async function handler(req, res) {
  const to = (new URL(req.url, SITE).searchParams.get('to') || '').replace(/[^a-z]/g, '').slice(0, 20) || 'product-list';
  let groups = [];
  try { const s = await listOf(); if (s.on && s.open !== false && !s.sample) groups = groupsOf(s).filter((g) => !g.file); } catch (e) { console.error('products: the list did not come:', e.message); }
  // an empty list would take every piece down from the places that read it, so it is an error and not an answer
  if (!groups.length) { res.statusCode = 503; res.setHeader('Cache-Control', 'no-store'); res.setHeader('Retry-After', '600'); res.end('The list is not ready. Please try again.'); return; }
  const items = groups.flatMap((g) => {
    const about = describe(g, 600), type = KINDS.find(([re]) => re.test(g.kind))[1], google = (GOOGLE.find(([re]) => re.test(g.kind + ' ' + nameOf(g).split(':')[0])) || [])[1], many = g.variants.length > 1;
    return g.variants.map((v) => {
      const pics = picsOf(v.colour);
      return '<item>' + tag('id', v.id) + (many ? tag('item_group_id', g.id) : '') +
        tag('title', nameOf(g) + (many ? ', ' + [g.wear || g.colours.length > 1 ? v.colour.label : '', v.size].filter(Boolean).join(', ') : '')) + tag('description', about) +
        tag('link', linkOf(g, v) + `&utm_source=${to}&utm_medium=free-listing`) + tag('image_link', pics[0]) + pics.slice(1, 4).map((p) => tag('additional_image_link', p)).join('') +
        tag('price', v.price.toFixed(2) + ' USD') + tag('availability', v.out ? 'out_of_stock' : 'in_stock') + tag('condition', 'new') + tag('brand', 'Jesus is the healer') + tag('identifier_exists', 'no') + tag('google_product_category', google) + tag('product_type', type) +
        (g.wear ? tag('color', v.colour.label) + tag('gender', g.women ? 'female' : 'unisex') + tag('age_group', g.kids ? 'kids' : 'adult') : '') + tag('size', v.size) + '</item>';
    });
  });
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600');
  res.end('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Jesus is the healer</title><link>' + SITE + '/</link><description>Clothing and gifts that carry the message: Jesus is the healer.</description>\n' + items.join('\n') + '\n</channel></rss>\n');
}
