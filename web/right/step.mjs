// Right words, first of all. It runs after every other step and changes only what words.json names; the build stops where a line that could hurt a sick person is not found.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
const V = '1', NEW = '/films/right-v1/';
export default (get, root = '') => {
  const P = root + 'public/', W = JSON.parse(get('words.json')), stop = (w) => { console.error('Right: ' + w); process.exit(1); }, gone = [];
  const page = (n, f) => { const p = P + n + '.html'; if (!existsSync(p)) return root ? 0 : stop('no page /' + n); const old = readFileSync(p, 'utf8'), t = f(old); if (t === old) return 0; writeFileSync(p, t); return 1; };
  let lines = 0, films = 0;
  for (const [n, a, b] of W.change) page(n, (t) => { const k = t.split(a).length - 1; if (!k) { gone.push(`/${n}: ${a.slice(0, 60)}`); if (/^(quiz-true|healing-)/.test(n)) stop('gone from /' + n + ': ' + a); } lines += k; return t.replaceAll(a, () => b); });
  // the print set: free to read is said first; on the pages for pain, fear, a sick child and the first hour there is nothing to buy
  const SET = /[ \t]*<div class="printset">[\s\S]*?US\$7<\/a><\/div>\n?/, OFFER = /<section class="band offer"[\s\S]*?<\/section>\n?/;
  for (const n of W.nothingForSale) page(n, (t) => (OFFER.test(t) ? t : stop('no offer on /' + n)).replace(OFFER, ''));
  for (const n of W.noPrintSet) if (!page(n, (t) => t.replace(SET, ''))) gone.push(`/${n}: print set`);
  let sets = 0;
  for (const n of W.printSet) page(n, (t) => t.replace(/(<b>A prayer to keep beside the bed<\/b><p>)52 prayers for the sick, as cards to print at home tonight\. Each has a Bible verse, and a gap for a name\./, (m, a) => { sets++; return `${a}All 52 prayers are <a href="/cards">free to read</a>. If you would like them as cards to print at home tonight, with a gap for a name, they are here.`; }));
  // beside the prayer itself stands the free way to the same 52 prayers
  page('pray', (t) => t.replace(/<li><a href='https:\/\/jesusisthehealer\.shop\/shop\/52-prayers[^']*'><b>A prayer to keep beside the bed<\/b><span>[\s\S]*?<\/span><\/a><\/li>/, () => { sets++; return "<li><a href='/cards?utm_source=pray&amp;utm_content=send-list'><b>A prayer to keep beside the bed</b><span>All 52 prayers for the sick are free to read. Each has a Bible verse, and a gap for a name.</span></a></li>"; }));
  for (const [n, v] of Object.entries(W.films)) films += page('watch/' + n, (t) => t.includes('The answers are in') ? t : t.replace('aria-label="The words of the film">', () => `aria-label="The words of the film"><p>The answers are in ${v.replace(/, ([^,]+)$/, ' and $1')}.</p>`));
  if (!page('watch/downhill', (t) => t.replace('</dl></details>', () => `</dl></details><p>${W.downhill}</p>`))) gone.push('/watch/downhill: its note');
  for (const f of get.all) if (f.startsWith('files/')) { mkdirSync(P + 'films/right-v1', { recursive: true }); writeFileSync(P + 'films/right-v1/' + f.slice(6), get(f)); }
  // the list of the search stands at the root, so that a new one is read at once
  writeFileSync(P + 'find.json', get('files/find.json'));
  // /audiobook: hear it from the first screen
  if (!page('audiobook', (t) => t.replace(/(<div data-side="me"><h1>The audiobook<\/h1><p class="lede">[^<]*<\/p>)/, (m) => m + '<p class="ab-go"><a href="#listen-now">Hear it all, free</a><button type="button" data-minute hidden></button></p><p class="ab-said" role="status"></p>').replace('<h3>Listen free</h3>', '<h3 id="listen-now" style="scroll-margin-top:5rem">Listen free</h3>').replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script src="${NEW}listen.js?${V}" defer></script>\n</body>`))) gone.push('/audiobook: the first screen');
  menu(P);
  console.log(`Right: ${lines} lines, ${films} films with their verses, ${sets} print sets say that the prayers are free.${gone.length ? ' NOT FOUND: ' + gone.join(' | ') : ''}`);
};

// one menu, in the same place on every page. The links in the header of a wide screen are the things people come for.
const BARS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
const FLAME = '<svg viewBox="0 0 38 38" aria-hidden="true"><rect x="14.5" y="21" width="9" height="13" rx="1" fill="#fff6e0"/><path d="M19 7c3 4 4.600 6.600 4.600 9.200a4.600 4.600 0 0 1-9.200 0C14.400 13.600 16 11 19 7z" fill="#f6a63c"/><path d="M19 11.500c1.500 2 2.300 3.400 2.300 4.800a2.300 2.300 0 0 1-4.600 0c0-1.400.8-2.800 2.300-4.800z" fill="#ffe9a8"/></svg>';
const TOP = [['/pray', 'Free prayer', 'Prayer'], ['/#book', 'The book', 'Book'], ['/audiobook', 'Audiobook', 'Audiobook'], ['/podcast', 'Podcast', 'Podcast'], ['/watch', 'Films', 'Films'], ['/course', 'Course', 'Course'], ['https://jesusisthehealer.shop/?utm_source=book-site&amp;utm_medium=menu', 'Shop', 'Shop']];
function menu(P) {
  let strip = 0, head = 0; const none = [];
  for (const file of readdirSync(P, { recursive: true }).filter((f) => f.endsWith('.html')).sort()) {
    const n = file.slice(0, -5); let t = readFileSync(P + file, 'utf8'); if (!/<main[\s>]/.test(t) || /^(es|pt|church\/slides|404)$/.test(n) || t.includes('data-menu')) { none.push(n); continue; }
    const link = (cls) => `<a class="mn-btn ${cls}" href="/home" data-menu>${BARS}Menu</a>`, had = t; let own = false;
    if (/<nav class="side"[\s\S]*?<\/nav>/.test(t)) { t = t.replace(/<nav class="side"[\s\S]*?<\/nav>/, (m) => m + link('mn-strip')); strip++; own = true; }
    // the plain header: its links, and at its end the free prayer (where the strip has the menu) or the menu itself
    t = t.replace(/(<header class="top">\s*<div class="wrap">[\s\S]*?<\/a>\s*)<nav aria-label="Site">[\s\S]*?<\/nav>/, (m, a) => { head++; const nav = `<nav aria-label="Site">${TOP.map(([u, w, s]) => `<a href="${u}"><span class="wide">${w}</span><span class="tight">${s}</span></a>`).join('')}</nav>`;
      const end = own ? (/^(pray|prayer\/)/.test(n) ? '' : `<a class="mn-btn mn-head mn-pray" href="/pray#them" aria-label="Free prayer for someone sick">Free prayer${FLAME}</a>`) : link('mn-head'); own = true; return a + nav + (end || '<span class="menubtn" hidden></span>').replace('mn-head', 'mn-head menubtn'); });
    if (!own) t = t.replace(/(<header class="head">[\s\S]*?<\/nav>)/, (m) => { own = true; head++; return m + link('mn-head'); });
    if (t === had) { none.push(n); continue; }
    t = t.replace('</head>', () => `<link rel="stylesheet" href="${NEW}menu.css?${V}">\n</head>`).replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script src="${NEW}menu.js?${V}" defer></script>\n</body>`);
    writeFileSync(P + file, t);
  }
  console.log(`Menu: in the strip of ${strip} pages, ${head} headers. Without it: ${none.join(' ')}`);
}
