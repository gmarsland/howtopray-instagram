// /sitemap.xml: the shop and every piece on sale today
import { SITE } from '../lib/shell.mjs';
import { listOf, groupsOf } from '../lib/groups.mjs';
export default async function handler(req, res) {
  let pieces = [], designs = [];
  try { const s = await listOf(); pieces = s.pieces || []; designs = groupsOf(s).filter((g) => !g.first).map((g) => g.path); } catch (e) { console.error('sitemap:', e.message); }
  res.statusCode = pieces.length ? 200 : 503;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', pieces.length ? 'public, max-age=0, s-maxage=3600' : 'no-store');
  res.end('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ['/', '/gifts-for-someone-who-is-sick', '/books', '/somebody-told-me', '/impossible', '/christmas', '/postage-and-returns', ...pieces.filter((x) => !x.until || Date.now() < Date.parse(x.until)).map((x) => '/shop/' + x.slug), ...designs].map((p) => `<url><loc>${SITE}${p}</loc></url>`).join('\n') + '\n</urlset>\n');
}
