// /sitemap.xml: the shop and every piece on sale today
import { SITE, BOOK } from '../lib/shell.mjs';
export default async function handler(req, res) {
  let pieces = [];
  try { pieces = (await (await fetch(BOOK + '/api/shop?view=list', { signal: AbortSignal.timeout(8000) })).json()).pieces || []; } catch (e) { console.error('sitemap:', e.message); }
  res.statusCode = pieces.length ? 200 : 503;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', pieces.length ? 'public, max-age=0, s-maxage=3600' : 'no-store');
  res.end('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ['/', '/gifts-for-someone-who-is-sick', '/somebody-told-me', '/christmas', ...pieces.filter((x) => !x.until || Date.now() < Date.parse(x.until)).map((x) => '/shop/' + x.slug)].map((p) => `<url><loc>${SITE}${p}</loc></url>`).join('\n') + '\n</urlset>\n');
}
