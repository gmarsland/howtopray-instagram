// Twelve small films, one for each kind of person (Graham's yes: 25 December 2026, 12.51 am Melbourne). Each plays on the page that stands at its end,
// and all twelve on /watch. films.json holds the words. This step runs after all the steps that write those pages.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const NEW = '/films/short-v1/', V = '1', SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const stop = (m) => { console.error('Short films: ' + m); process.exit(1); };
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.600v16.800L20.400 12z"/></svg>';
const pic = (f) => `<div class="sf-w"><img src="${NEW}${f.id}-v1.webp" alt="" width="720" height="1280" loading="lazy" decoding="async"><button type="button" class="sf-p" data-sf="${f.id}" aria-label="Play with sound, 12 seconds: ${e(f.q)}">${PLAY}</button></div>`;
const send = (f, w) => `<button type="button" class="sf-b" data-sf-send="${f.id}" data-u="${f.home}" data-w="${e(f.q + ' ' + f.p)}">${w}</button>`;
export const window_ = (f) => `<section class="sf" id="short" style="--still:url(${NEW}${f.id}-v1.webp)" aria-labelledby="sf-h"><div class="sf-in">${pic(f)}<div class="sf-say"><p class="sf-len">A small film, 12 seconds</p><h2 id="sf-h">${e(f.q)}</h2><p>${e(f.p)}</p>${f.note ? `<p>${e(f.note)}</p>` : ''}<p>${send(f, 'Send it to ' + e(f.to))}</p><p class="sf-said" role="status"></p><p class="sf-ai">The pictures and the song are made with AI.</p></div></div></section>`;
export const head = `<link rel="stylesheet" href="${NEW}short.css?${V}">`, foot = `<script src="${NEW}short.js?${V}" defer></script>`;
export default (get, root = './') => {
  const P = root + 'public', all = JSON.parse(get('films.json')), done = [], none = [];
  const dress = (t) => t.replace('</head>', () => head + '\n</head>').replace(/<\/body>(?![\s\S]*<\/body>)/, () => foot + '\n</body>');
  mkdirSync(P + '/films/short-v1', { recursive: true });
  for (const f of get.all) if (f.startsWith('files/')) writeFileSync(P + '/films/short-v1/' + f.slice(6), get(f));
  for (const f of all) {
    if (f.elsewhere) continue; const file = P + f.home + '.html'; if (!existsSync(file)) { if (root === './') stop('no page ' + f.home); none.push(f.home); continue; }
    let t = readFileSync(file, 'utf8'), at = f.last ? t.lastIndexOf(f.last) : -1; for (const a of f.at || []) if (at < 0) at = t.indexOf(a);
    if (at < 0) stop('no place on ' + f.home); if (t.includes('id="short"')) stop('twice on ' + f.home);
    const ld = { '@context': 'https://schema.org', '@type': 'VideoObject', name: f.q, description: f.p, thumbnailUrl: [SITE + NEW + f.id + '-v1.webp'], uploadDate: '2026-12-25T01:00:00+11:00', duration: 'PT13S', contentUrl: SITE + NEW + f.id + '-v1.mp4', url: SITE + f.home };
    t = t.slice(0, at) + window_(f) + '\n' + t.slice(at); t = dress(t).replace('</head>', () => `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n</head>`);
    writeFileSync(file, t); done.push(f.home);
  }
  let w = readFileSync(P + '/watch.html', 'utf8'); const at = w.indexOf('<nav class="wp-then"'); if (at < 0) stop('no place on /watch');
  w = w.slice(0, at) + `<section class="sfs" id="who" aria-labelledby="who-h"><div class="sfs-in"><h2 id="who-h">Who do you know?</h2><p>Twelve small films for twelve kinds of people. Each is 12 seconds long. Press one, and send it to somebody.</p><ul tabindex="0" aria-label="The twelve small films">${all.map((f) => `<li>${pic(f)}<h3>${e(f.who)}</h3>${send(f, 'Send it')}<a href="${f.home}">${e(f.go)}</a>${f.note ? `<small>${e(f.note)}</small>` : ''}</li>`).join('')}</ul><p class="sf-said" role="status"></p><p class="sf-ai">The pictures and the songs are made with AI.</p></div></section>\n` + w.slice(at);
  writeFileSync(P + '/watch.html', dress(w));
  console.log(`Short films: ${done.length} pages and /watch.${none.length ? ' Not here: ' + none.join(' ') : ''} The page /podcast/is-it-my-fault-i-am-still-sick is made elsewhere.`);
};
