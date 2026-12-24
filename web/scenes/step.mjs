// A quiet scene of its own for a page. Every word stays in the page as it was, and without script or with less motion it is simply read.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const NEW = '/films/scenes-v1/', V = '1';
export default (get, root = './') => {
  const P = root + 'public/', done = [], miss = [];
  mkdirSync(P + 'films/scenes-v1', { recursive: true });
  for (const f of get.all) if (f.startsWith('files/')) writeFileSync(P + 'films/scenes-v1/' + f.slice(6), get(f));
  const words = (t) => t.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const page = (n, from, to) => { const file = P + n + '.html'; if (!existsSync(file)) { miss.push(n); return; } const old = readFileSync(file, 'utf8'); if (old.split(from).length !== 2) { miss.push(n + ': its place'); return; }
    const t = old.replace(from, () => to); if (words(t) !== words(old)) { console.error('Scenes: a word is lost on /' + n); process.exit(1); }
    writeFileSync(file, t.replace('</head>', () => `<link rel="stylesheet" href="${NEW}scenes.css?${V}">\n</head>`).replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script src="${NEW}scenes.js?${V}" defer></script>\n</body>`)); done.push('/' + n); };
  // Mark 1:40-41: it is night, the light comes down the road and touches the man, and on “I am willing” it is morning
  page('is-it-gods-will-to-heal-me', '<blockquote class="verse"><p>Then a leper came to Jesus, begging on his knees: “If You are willing, You can make me clean.” Moved with compassion, Jesus reached out His hand and touched the man. “I am willing,” He said. “Be clean!”</p><cite class="ref">Mark 1:40-41</cite></blockquote>',
    `</div></section>
<section class="iw" data-iw><div class="iw-in"><i class="iw-day" aria-hidden="true"></i><i class="iw-stars" aria-hidden="true"></i><i class="iw-light" aria-hidden="true"></i>
<svg class="iw-land" viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="iw-hill" d="M-400 210C-200 150 60 214 250 196S560 128 760 168s300 50 440 30V320H-400z"/><path class="iw-road" d="M812 178C700 190 640 214 560 226S430 246 392 262 360 290 356 320"/>
<g class="iw-kneel" transform="translate(330 150)"><path class="iw-body" d="M50 24C36 36 30 66 24 96c20 6 54 6 66 1-2-14-10-22-22-26 2-12 2-24-2-42-4-8-10-9-16-5z"/><circle cx="60" cy="14" r="10.500"/><path d="M64 42c12-1 22-8 30-20M60 48c14 2 24-3 34-14"/></g>
<g class="iw-stand" transform="translate(330 124)"><path class="iw-body" d="M50 38C42 66 36 96 33 122c18 5 40 5 56 0-3-28-8-56-17-84-6-6-16-6-22 0z"/><circle cx="61" cy="22" r="10.500"/><path d="M50 44C38 36 30 22 26 4M72 44c12-8 20-22 24-40"/></g>
<g class="iw-birds"><path d="M250 120q8-9 14 0q7-9 14 0"/><path d="M196 92q7-8 12 0q6-8 12 0"/><path d="M300 78q6-7 11 0q5-7 11 0"/></g></svg>
<blockquote class="iw-v"><p><span class="iw-a"><span>Then a leper came to Jesus, begging on his knees:</span> <b>“If You are willing, You can make me clean.”</b></span> <span class="iw-b">Moved with compassion, Jesus reached out His hand and touched the man.</span> <span class="iw-c"><b>“I am willing,”</b> <span>He said.</span></span> <span class="iw-d">“Be clean!”</span></p><cite class="ref">Mark 1:40-41</cite></blockquote></div></section>
<section class="band"><div class="wrap narrow stack">`);
  console.log(`Scenes: ${done.join(' ')}.${miss.length ? ' NOT FOUND: ' + miss.join(' | ') : ''}`);
};
