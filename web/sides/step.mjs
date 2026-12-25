// "For me" and "For my church" on the pages that web/two left out (Graham, 24 December 2026: "for every page"): the films, the free chapter, the list of
// everything, the app's page, and the Spanish and Portuguese pages in their own words. Runs after the last page is made and before `neat`.
// Without the switch, on purpose: /night (one thumb, tired eyes, somebody in trouble), /light-a-window (a child draws), /church/slides (shown on a wall),
// /shop and /wear (they lead to the shop), /app (the app itself), pages of the podcast (their own maker).
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
const HOME = 'https://howtoprayforthesickandexpectamiracle.com';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const WINDOW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M6 21V10a6 6 0 0 1 12 0v11zM4 21h16M12 4v17M6 12h12"/></svg>';
const CHURCH = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M12 2v5M10 4h4M5 21V13l7-6 7 6v8zM10 21v-4a2 2 0 0 1 4 0v4"/></svg>';
const EARLY = "(function(d){var q=new URLSearchParams(location.search).get('for'),s;try{if(q==='church'||q==='me')localStorage.side=q;s=q||localStorage.side;if(sessionStorage.flip){sessionStorage.removeItem('flip');var e=d.createElement('style');e.textContent='@view-transition{navigation:auto}';d.head.append(e)}}catch(e){s=q}TWOd.documentElement.classList.toggle('is-church',s==='church')})(document)";
const CSS = `<style id="sides">.nd .nd-page>header.top,.side~.head{top:46px;flex-wrap:wrap}.side~.head .home{flex:1 1 7em;min-width:7em;overflow-wrap:normal}.side:has(~.head)~*{--side:max(20px,env(safe-area-inset-left,0px))}.side:has(~#main.bk)~header.top{top:0}.side:has(~.head)~main #top{min-height:calc(100svh - 46px)}@media(max-height:500px){.side:has(~.head)~main #top .say{padding-top:68px}}@media print{.st [data-side] .lede{display:none}}.fs .side-with{border-radius:12px;margin:1.6rem 0;text-align:left}.bk-paper .side-with{padding:0 0 2.2rem;background:none}.bk-paper .side-with>div{max-width:none}.wp .side-with h2,.wp .side-with h3{color:#13233f}.wp .side-with :is(p,li){color:#262a31;opacity:1;text-align:left}</style>`;
const SENDERS = 'scripts/sides-words.json';
// /es/enviar and /pt/enviar are made by the very last step of the build, with the head of /es and /pt: that step calls this, which gives them a switch of their own
export const after = (root = '') => step(() => readFileSync(SENDERS, 'utf8'), root, true);
export default (get, root = '') => { if (!root) writeFileSync(SENDERS, get('words.json')); step(get, root, false); };
function step(get, root, senders) {
  const W = JSON.parse(get('words.json')), P = root + 'public/', lost = [], done = { two: 0, one: 0 };
  // one page. kind: the words; head: the piece that has another side; at: what the block for the church stands before
  const page = (path, lang, kind, { head, line = 'lede', at, fill = (s) => s, to } = {}) => {
    const file = P + path + '.html'; if (!existsSync(file)) return lost.push(path + ' (no page)');
    let t = readFileSync(file, 'utf8'); if (senders) t = t.replace(/<nav class="side"[\s\S]*?<\/nav>\s*<script>[\s\S]*?<\/script>\s*/, ''); const L = W[lang], w = kind && L[kind], here = '/' + path; if (t.includes('<nav class="side"')) return lost.push(path + ' (has it)');
    if (w) {
      const link = `${HOME}${here}?utm_source=church-chat`;
      const block = `<section class="side-with" data-only="church" aria-label="${esc(L.with)}"><div><h2>${esc(L.with)}</h2><ol>${w.steps.map((l) => `<li>${esc(l)}</li>`).join('')}</ol><div class="side-chat"><h3>${esc(L.chat)}</h3><p class="say-it">${esc(fill(w.send, t).replace('{link}', link))}</p><p class="acts"><button type="button" class="btn navy" data-chat>${esc(L.copy)}</button></p></div>${w.button ? `<p class="acts"><a class="btn navy" href="${esc(w.button[1])}">${esc(w.button[0])}</a></p>` : ''}</div></section>\n`;
      const i = t.search(at); if (i < 0) return lost.push(path + ' (the place)');
      t = t.slice(0, i) + block + t.slice(i);
      if (head) { const m = t.match(head); if (!m) return lost.push(path + ' (the head)');
        t = t.replace(m[0], () => `<div data-side="me">${m[0]}</div><div data-side="church"><h1>${esc(w.title)}</h1>${w.lines.map((l) => `<p class="${line}">${esc(l)}</p>`).join('')}</div>`); }
    }
    const nav = `<nav class="side" aria-label="${esc(L.nav[0])}"${w ? ' data-two' : ''}><a href="${here}" aria-current="true">${WINDOW}${esc(L.nav[1])}</a><a href="${w ? here + '?for=church' : to}">${CHURCH}${esc(L.nav[2])}</a><span class="side-said" role="status"></span></nav>\n<script>${EARLY.replace('TWO', w ? '' : 'if(1)return;')}</script>`;
    const skip = t.match(/(<body[^>]*>\s*(?:<a class="skip"[^>]*>[\s\S]*?<\/a>)?)/); if (!skip || !t.includes('</head>')) return lost.push(path + ' (the body)');
    t = t.replace(skip[0], () => skip[0] + '\n' + nav).replace('</head>', () => `<link rel="stylesheet" href="/films/two-v1/side.css?2">\n${CSS}\n</head>`).replace(/<\/body>(?![\s\S]*<\/body>)/, () => '<script src="/films/two-v1/side.js?3"></script>\n</body>');
    writeFileSync(file, t); done[w ? 'two' : 'one']++;
  };
  const sender = (lang) => page(`${lang}/enviar`, lang, 'send-page', { head: /(?<=<section class="eh"><div class="wrap">)[\s\S]*?(?=<\/div><\/section>)/, line: 's', at: /<section class="ee"/ });
  if (senders) { sender('es'); sender('pt'); console.log(`Sides: the switch on ${done.two} of 2 pages that send a prayer.${lost.length ? ' NOT FOUND: ' + lost.join(', ') : ''}`); return; }
  page('watch', 'en', 'watch', { head: /<h1 id="every-h">[^<]*<\/h1>/, at: /<a class="nd-door"/, line: 'wq-l' });
  for (const f of readdirSync(P + 'watch').filter((x) => x.endsWith('.html')).map((x) => x.slice(0, -5))) {
    if (f === 'the-full-movie') page('watch/' + f, 'en', 'movie', { at: /<section class="nd-end">/ });
    else page('watch/' + f, 'en', 'film', { at: /<section class="(?:wp-words|fs)"/, fill: (s, t) => s.replace('{question}', (t.match(/<h1 id="film-h">([^<]*)</) || [, ''])[1]).replace('{length}', (t.match(/<p class="fh-len">([^<]*)</) || [, 'A film'])[1]) });
  }
  page('read', 'en', 'read', { head: /<h1 id="bk-h">[^<]*<\/h1>/, line: 'bk-pays', at: /(?<=<div class="bk-paper">\s*)<div class="stack">/ });
  page('home', 'en', '', { to: '/church' });
  page('the-app', 'en', '', { to: '/church?utm_source=app' });
  const HEAD = /(?<=<section class="ev st[^"]*"><div class="wrap">)[\s\S]*?(?=<\/div>(?:<div class="s-|\s*<\/section>))/;
  for (const lang of ['es', 'pt']) {
    page(lang, lang, 'home', { head: HEAD, at: /<section class="band mist"/ });
    for (const f of readdirSync(P + lang).filter((x) => x.endsWith('.html')).map((x) => x.slice(0, -5))) {
      if (/^orac/.test(f)) page(`${lang}/${f}`, lang, /hijo|filho/.test(f) ? 'child' : /gracias|agradecimento/.test(f) ? 'thanks' : 'prayer', { head: HEAD, at: /<section class="band mist"/ });
    }
  }
  // the lamp was /night until the page for tired eyes took that address: its switch still pointed there. And an old link to the church side of /night opens it.
  { const f = P + 'night/lamp.html', t = readFileSync(f, 'utf8'), n = t.replace('<a href="/night" aria-current="true">', '<a href="/night/lamp" aria-current="true">').replace('<a href="/night?for=church">', '<a href="/night/lamp?for=church">'); if (n === t) lost.push('night/lamp'); writeFileSync(f, n);
    const g = P + 'night.html', a = readFileSync(g, 'utf8'), b = a.replace('</title>', "</title>\n<script>if (new URLSearchParams(location.search).get('for') === 'church') location.replace('/night/lamp?for=church');</script>"); if (a === b) lost.push('night'); writeFileSync(g, b); }
  // the script knows three languages now, so it has a new number on every page
  writeFileSync(P + 'films/two-v1/side.js', get('side.js')); let k = 0;
  for (const f of readdirSync(P, { recursive: true }).map(String).filter((x) => x.endsWith('.html'))) { const t = readFileSync(P + f, 'utf8'), n = t.replaceAll('two-v1/side.js?2', 'two-v1/side.js?3'); if (n !== t) { writeFileSync(P + f, n); k++; } }
  console.log(`Sides: the switch on ${done.two + done.one} more pages, ${done.two} of them with a church side; the new script on ${k}.${lost.length ? ' NOT FOUND: ' + lost.join(', ') : ''}`);
}
