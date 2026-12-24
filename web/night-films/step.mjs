// One quiet film for each night on /night (web/night-films in gmarsland/howtopray-instagram). Films of which Graham has said yes, cut for this page: no sound, no words in the picture, no address.
// nights.json holds the order; the first one belongs to the night of 25 December 2026. "storm" stays fifth: its film is public from 29 December on.
// To take the films away: take this step out of the loader. To add one: a line in nights.json and its four files in clips/.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const NEW = '/films/night-v1/', V = '1';
const fail = (m) => { console.error('Night films: ' + m); process.exit(1); };
const e = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export default (get, root = './') => {
  const all = JSON.parse(get('nights.json')), page = `${root}public/night.html`, f = all[0]; let t = readFileSync(page, 'utf8');
  const at = '<section id="beside">'; if (t.split(at).length !== 2 || t.split('</head>').length !== 2 || !t.includes('id="send"')) fail('the place on /night');
  const block = `<section class="nf" id="tonight" aria-labelledby="nf-h">
  <p class="nf-k">A small film for tonight</p>
  <h2 id="nf-h">${e(f.q)}</h2>
  <div class="nf-screen"><noscript><img src="${NEW}${f.id}-v1-last.webp" alt="${e(f.alt)}" width="576" height="1008" loading="lazy" decoding="async"></noscript><button type="button" aria-label="Play tonight’s film again, without sound" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500M4.500 4v4.200h4.200"/></svg></button></div>
  <p class="nf-a">${e(f.a)}</p>
  <blockquote><span class="nf-v">“${e(f.v)}”</span><cite>${e(f.r)}</cite></blockquote>
  <p class="nf-send"><a href="#send">Send this to somebody who is awake too</a></p>
  <p class="tiny">There is another one tomorrow night. These films were made with AI.</p>
  <script type="application/json">${JSON.stringify(all).replace(/</g, '\\u003c')}</script>
</section>

`;
  t = t.replace(at, () => block + at).replace('</head>', () => `<link rel="stylesheet" href="${NEW}nights.css?${V}">\n</head>`).replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script src="${NEW}nights.js?${V}" defer></script>\n</body>`);
  writeFileSync(page, t); mkdirSync(root + 'public' + NEW, { recursive: true });
  for (const x of ['nights.css', 'nights.js']) writeFileSync(root + 'public' + NEW + x, get(x));
  for (const { id } of all) for (const x of ['.mp4', 's.mp4', '-first.webp', '-last.webp']) writeFileSync(`${root}public${NEW}${id}-v1${x}`, get(`clips/${id}-v1${x}`));
  console.log(`Night films: ${all.length} nights on /night.`);
};
