// The heads of two pages that still stood still: /christmas (the light of the star runs from window to window) and /give (one book turns out to be two).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const V = '1', DIR = 'films/heads-v1/';
export default (get, root = '') => {
  const pub = root + 'public/';
  mkdirSync(pub + DIR, { recursive: true });
  for (const f of ['heads.css', 'heads.js', 'christmas-v1.mp4', 'christmas-v1s.mp4']) writeFileSync(pub + DIR + f, get(f));
  const change = (page, pairs) => {
    const file = pub + page + '.html';
    let html = readFileSync(file, 'utf8');
    for (const [from, to] of pairs) {
      if (html.split(from).length !== 2) throw new Error('Heads: /' + page + ' does not have this once: ' + from.slice(0, 60));
      html = html.replace(from, () => to);
    }
    writeFileSync(file, html);
  };
  const css = ['</head>', `<link rel="stylesheet" href="/${DIR}heads.css?${V}">\n</head>`];
  const picture = '<img src="/link/christmas-prayer.jpg" width="1200" height="630" alt="">';
  change('christmas', [css, ['<section class="xm">' + picture, `<section class="xm"><div class="sky">${picture}</div>`], ['</body>', `<script src="/${DIR}heads.js?${V}" defer></script>\n</body>`]]);
  change('give', [css, ['<div class="pair"', '<div class="pair two"']]);
  console.log('Heads: /christmas and /give move once.');
};
