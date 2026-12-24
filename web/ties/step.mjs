// Many connections between the two websites (Graham, 25 December 2026, 12.38 am: "Not just one, many connections between both pages"): at the end of a page
// stands a small shop window with the one thing that belongs to its verse or its story. ties.json says which. Runs after the step that writes the end of the pages.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const NEW = '/films/ties-v1/', V = '1';
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export default (get, root = './') => {
  const P = root + 'public/', T = JSON.parse(get('ties.json')), miss = []; let n = 0, q = 0;
  mkdirSync(P + 'films/ties-v1', { recursive: true });
  for (const f of get.all) if (f.startsWith('files/')) writeFileSync(P + 'films/ties-v1/' + f.slice(6), get(f));
  const link = (id, page) => { const t = T.things[id]; if (!t) { console.error('Ties: no thing ' + id); process.exit(1); } return `https://jesusisthehealer.shop${t.u}${t.u.includes('?') ? '&amp;' : '?'}utm_source=book-site&amp;utm_medium=window&amp;utm_content=${page.replace(/\//g, '-')}`; };
  const put = (page, make, at) => { const file = P + page + '.html'; if (!existsSync(file)) { miss.push(page); return 0; } let t = readFileSync(file, 'utf8'); const i = t.indexOf('<nav class="onw"'), j = i < 0 ? -1 : t.indexOf(at, i); if (j < 0 || t.includes('ties.css')) { miss.push(page); return 0; }
    t = t.slice(0, j) + make + '\n' + t.slice(j); writeFileSync(file, t.replace('</head>', () => `<link rel="stylesheet" href="${NEW}ties.css?${V}">\n</head>`)); return 1; };
  for (const [page, [a, ...more]] of Object.entries(T.pages)) { const t = T.things[a];
    n += put(page, `<div class="ty"><a class="ty-w" href="${link(a, page)}"><span class="ty-g${t.cut ? ' cut' : ''}"><img src="${NEW}${a}-v1.webp" alt="" width="${t.w}" height="${t.h}" loading="lazy" decoding="async"></span><span class="ty-t"><small>In our shop window</small><b>${e(t.n)}</b><span>${e(t.l)}</span></span></a>${more.length ? `<p class="ty-m"><span>Beside it</span>${more.map((m) => `<a href="${link(m, page)}">${e(T.things[m].m || T.things[m].n)}</a>`).join('')}</p>` : ''}</div>`, '<div class="on-row"'); }
  for (const [page, l] of Object.entries(T.quiet)) q += put(page, `<p class="ty-q"><span>In our shop:</span> ${l.map((m) => `<a href="${link(m, page)}">${e(T.things[m].m || T.things[m].n)}</a>`).join(' ')}</p>`, '</div></nav>');
  console.log(`Ties: a shop window on ${n} pages, one quiet line on ${q}.${miss.length ? ' Not here: ' + miss.join(' ') : ''}`);
};
