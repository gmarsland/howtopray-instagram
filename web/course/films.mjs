// Takes the finished films of the windows from the project's folder and writes films.json: node films.mjs <folder>
// Each window needs its three files (cNN-vN.mp4, cNN-vNs.mp4, cNN-vN.webp) and a line in alt.json. The newest version of a film is used.
import { readdirSync, readFileSync, copyFileSync, writeFileSync } from 'node:fs';
const from = process.argv[2] + '/', alt = JSON.parse(readFileSync(from + 'alt.json', 'utf8')), all = readdirSync(from), out = {};
for (let n = 0; n < 15; n++) {
  const c = 'c' + String(n).padStart(2, '0'), v = all.map((f) => f.match(`^${c}-v(\\d+)\\.mp4$`)?.[1]).filter(Boolean).map(Number).sort((a, b) => b - a)[0], f = `${c}-v${v}`;
  const three = [f + '.mp4', f + 's.mp4', f + '.webp'];
  if (!v || !alt[c] || !three.every((x) => all.includes(x))) { console.log('Not yet: ' + c); continue; }
  for (const x of three) copyFileSync(from + x, new URL('files/' + x, import.meta.url));
  out[n] = { f, alt: alt[c] };
}
writeFileSync(new URL('films.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
