// Lays the square with the code flat on a jumper's back. Why, and where: lib/crew.mjs.
import sharp from 'sharp';
import { DARK, LIGHT } from './crew-code.mjs';
import { placeOf } from './crew.mjs';

export async function flatCode(buf, slug, colour) {
  const at = placeOf(slug), im = sharp(buf), m = await im.metadata();
  if (!at || !m.width || Math.abs(m.height / m.width - 4 / 3) > 0.01) return buf; // not the picture that was measured: leave it as it is
  const k = m.width / 1536, side = Math.round(400 * k);
  const code = await sharp(Buffer.from(colour === 'navy' ? DARK : LIGHT, 'base64')).resize(side, side).toBuffer();
  return im.composite([{ input: code, left: Math.round(at[0] * k), top: Math.round(at[1] * k) }]).png({ compressionLevel: 1 }).toBuffer();
}
