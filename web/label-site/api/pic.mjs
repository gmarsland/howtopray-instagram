// /pic/<product>/<colour>/<number>-<mark>.jpg: one of the shop's own pictures as a JPEG, for the places that cannot read the shop's format.
// Each says in its own data that parts of it are synthetic, as Google asks of shops: the people and places are not real, the designs are.
// Only a picture that is in the shop's live list is sent. The mark changes when the picture does.
import sharp from 'sharp';
import { SITE, BOOK } from '../lib/shell.mjs';
import { listOf, sources, markAt } from '../lib/groups.mjs';
import { crewBack } from '../lib/crew.mjs';
import { flatCode } from '../lib/flat-code.mjs';

const XMP = '<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/compositeSynthetic"/></rdf:RDF></x:xmpmeta><?xpacket end="w"?>';
let kept = null, at = 0;
async function list() { if (!kept || Date.now() - at > 600000) { kept = await listOf(); at = Date.now(); } return kept; }

export default async function handler(req, res) {
  const ask = new URL(req.url, SITE).searchParams, get = (k) => String(ask.get(k) || req.query?.[k] || ''), m = /^(\d)-([0-9a-f]{8})\.jpg$/.exec(get('file'));
  const no = (code, words) => { res.statusCode = code; res.setHeader('Cache-Control', 'no-store'); res.end(words); };
  if (!m) return no(404, 'No such picture.');
  try {
    const p = ((await list()).products || []).find((y) => y.id === get('piece')), c = p && (p.colours || []).find((y) => y.key === get('colour')), src = c && sources(c)[+m[1]];
    if (!src) return no(404, 'No such picture.');
    const r = await fetch(new URL(src, BOOK), { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error('the picture answered ' + r.status);
    const raw = Buffer.from(await r.arrayBuffer()), jpg = await sharp(crewBack(p, c) === +m[1] ? await flatCode(raw, p.slug, c.key) : raw).resize({ width: 1200, withoutEnlargement: true }).flatten({ background: '#ffffff' }).jpeg({ quality: 84, mozjpeg: true }).withXmp(XMP).toBuffer();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', markAt(p, c, +m[1]) === m[2] ? 'public, max-age=86400, s-maxage=31536000' : 'public, max-age=0, s-maxage=600');
    res.end(jpg);
  } catch (e) { console.error('pic:', e.message); no(502, 'The picture did not come. Please try again.'); }
}
