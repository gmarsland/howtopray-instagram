// The end of every page: one door to the right next page, one tap to send this page to a friend, and one street of four houses with every other way.
// It runs after all other steps and reads the links out of the foot that is already there, so no link is lost: the build stops if one is.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const V = '1', NEW = '/films/onward-v1/', H = '/films/front-v3/';
const HOUSES = [['pray', 'Pray'], ['read', 'Read, hear, watch'], ['wear', 'Wear it'], ['who', 'Who we are']];
const READ = /^\/(films|audiobook|course|podcast|read|watch)\b|^\/#book/, WHO = /^\/(jesus|about|help|privacy|church|hosts)\b|^\/$/, SHOP = 'https://jesusisthehealer.shop';
const esc = (s) => s.replace(/&(?!#?\w+;)/g, '&amp;').replace(/"/g, '&quot;');

export default (get, root = '') => {
  const P = root + 'public/', D = JSON.parse(get('doors.json')), fail = (w) => { console.error('Onward: ' + w); process.exit(1); };
  const find = (o, n) => { if (o[n]) return o[n]; const k = Object.keys(o).find((x) => x.length > 1 && x.endsWith('*') && n.startsWith(x.slice(0, -1))); return k ? o[k] : null; }, has = (l, n) => l.some((x) => x === n || (x.endsWith('*') && n.startsWith(x.slice(0, -1))));
  for (const f of get.all) if (f.startsWith('files/')) { const to = P + 'films/onward-v1/' + f.slice(6); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, get(f)); }
  let count = 0, lit = 0; const without = [], dark = [];
  // the words of the free prayer stand on /pray: say so when they part
  const flat = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' '), pray = flat(readFileSync(P + 'pray.html', 'utf8')).replaceAll('their name', '').replace(/  +/g, ' ');
  for (const [, , w] of String(get('files/tonight.js')).matchAll(/^ {4}(['`])(.+)\1[\],]/gm)) for (const x of flat(w.replace(/<small>.*/, '').replaceAll('${N}', '')).split(/(?<=[.”])\s+(?=[A-Z])/)) if (!pray.includes(x.replace(/  +/g, ' ').trim())) console.log('Tonight: not on /pray: ' + x);
  const PILL = `<aside aria-label="Free prayer"><a class="tn" href="/pray#them"><span>Free prayer for someone sick</span><svg viewBox="0 0 38 38" aria-hidden="true"><defs><radialGradient id="tn-g"><stop stop-color="#ffd98a" stop-opacity=".95"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs><circle class="tn-gl" cx="19" cy="17" r="17" fill="url(#tn-g)"/><path d="M14.5 25h9v9.5h-9z" fill="#f5f0e4"/><path d="M19 25v-3" stroke="#3a2a12" stroke-width="1.4"/><g class="tn-fl"><path d="M19 7c3.2 4.300 4.800 6.800 4.800 10.200a4.800 4.800 0 0 1-9.600 0C14.200 13.800 15.800 11.300 19 7z" fill="#f3b54a"/><path d="M19 13c1.700 2.200 2.400 3.500 2.400 5a2.400 2.400 0 0 1-4.800 0c0-1.500.7-2.800 2.400-5z" fill="#fff3cf"/></g></svg></a></aside>\n`;
  const FAST = '<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/api/*"}},{"not":{"href_matches":"/films/*"}},{"not":{"selector_matches":"[download]"}}]},"eagerness":"moderate"}]}</script>\n';
  for (const file of readdirSync(P, { recursive: true }).filter((f) => f.endsWith('.html')).sort()) {
    const n = file.slice(0, -5).replaceAll('\\', '/'); let t = readFileSync(P + file, 'utf8'); if (t.includes('films/onward-v1')) continue;
    if (/<meta[^>]*noindex/.test(t) && !has(D.quiet, n)) { dark.push('/' + n + ' (not in search)'); continue; }
    // the candle: on every page but the prayers themselves; every page opens the next one at once
    if (!has(D.bare, n) && /<main[\s>]/.test(t) && t.includes('</head>')) {
      const pill = !has(D.noPill, n); if (pill) lit++; else dark.push('/' + n);
      // the front page prays for them itself: its button says so
      if (n === 'index') { if (!t.includes('Put a light on for them')) console.log('Tonight: the front button has other words'); t = t.replaceAll('Put a light on for them', 'Say a free prayer for them'); }
      t = t.replace('</head>', () => `<link rel="stylesheet" href="${NEW}tonight.css?${V}">\n${FAST}</head>`).replace(/<\/body>(?![\s\S]*<\/body>)/, () => `${pill ? (has(D.smallFirst, n) ? PILL.replace('href=', 'data-first="small" href=') : PILL) : ''}<script src="${NEW}tonight.js?${V}" defer></script>\n</body>`); writeFileSync(P + file, t);
    } else dark.push('/' + n);
    if (has(D.skip, n)) continue;
    const at = t.lastIndexOf('<footer'); if (at < 0 || t.includes('class="onw"')) { without.push('/' + n); continue; }
    const end = t.indexOf('</footer>', at), foot = t.slice(at, end), links = []; let left = foot;
    const take = (re) => { left = left.replace(re, (m) => { for (const [, a, h, w] of m.matchAll(/<a([^>]*?)href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)) links.push({ h, w: w.trim(), lang: /lang="(\w+)"/.exec(m.slice(m.indexOf(`href="${h}"`), m.indexOf(`href="${h}"`) + 120))?.[1] }); return ''; }); };
    take(/<nav[^>]*aria-label="(?:Footer|More on this site)"[\s\S]*?<\/nav>/g); take(/\s*<p class="follow">\s*(?:Prayers for|Pray in):[\s\S]*?<\/p>/g);
    if (!links.length) { without.push('/' + n); continue; }
    const own = { pray: [], read: [], wear: [], who: [] }, shop = n === 'index' || links.some((l) => l.h.startsWith(SHOP));
    // each house has the same first links on every page; what else the page had in its foot follows them
    for (const [h, w] of [['/pray', 'Free prayer'], ['/send', 'Send a prayer'], ['/40', 'Forty days of prayer'], ['/cards', 'Prayer cards'], ['/the-app', 'The free prayer app'], ['/next', 'What now?'], ['/#book', 'The book'], ['/read', 'The first chapter, free'], ['/audiobook', 'The audiobook'], ['/podcast', 'The podcast'], ['/watch', 'The films'], ['/course', 'The course'], ['/jesus', 'Who is Jesus?'], ['/about', 'Who is Graham?'], ['/church', 'For churches'], ['/help', 'Help'], ['/privacy', 'Privacy'], ...(shop ? [[`${SHOP}/?utm_source=book-site&amp;utm_medium=foot`, 'The shop']] : [])]) if (!links.some((l) => l.h === h || (h.startsWith(SHOP) && l.h.startsWith(SHOP)))) links.push({ h, w });
    const order = ['/pray', '/send', '/40', '/cards', '/the-app', '/next', '/read', '/#book', '/audiobook', '/podcast', '/watch', '/films', '/course', '/jesus', '/about', '/church', '/help']; links.sort((a, b) => ((order.indexOf(a.h) + 99) % 99) - ((order.indexOf(b.h) + 99) % 99));
    for (const l of links) { const k = l.h.startsWith(SHOP) ? 'wear' : READ.test(l.h) ? 'read' : WHO.test(l.h) ? 'who' : 'pray'; if (!own[k].some((x) => x.h === l.h)) own[k].push(l); }
    // the first letter is a capital; the words themselves stay
    const li = (l) => `<li><a href="${l.h}"${l.lang ? ` lang="${l.lang}" hreflang="${l.lang}"` : ''}>${l.w[0].toUpperCase() + l.w.slice(1)}</a></li>`;
    if (own.wear.length) for (const [p, w] of [['/gifts-for-someone-who-is-sick', 'Gifts for someone who is sick'], ['/somebody-told-me', 'Thank the one who told you']]) own.wear.push({ h: `${SHOP}${p}?utm_source=book-site&amp;utm_medium=foot`, w });
    const here = /^(pray|send|hand|evening|night|healings|crowd|hardest|prayed|cards|40|christmas|start|next|quiz|prayer|someone|how-to|healing|is-it|the-app|give)/.test(n) ? 'pray' : /^(read|films|watch|audiobook|course|free|home|finished|index)/.test(n) ? 'read' : n === 'wear' ? 'wear' : 'who';
    const win = (cls, id) => `<span class="${cls}" aria-hidden="true"><i class="on-n"></i><i class="on-g"></i>${id ? `<span class="on-p"><img src="${H}w/${id}.webp" alt="" width="240" height="360" loading="lazy" decoding="async"></span>` : ''}<i class="on-f"></i><i class="on-f on-l"></i></span>`;
    const door = ([to, words], only) => { const [path, hash] = to.split('#'), y = find(D.about, path) || fail('no words for ' + to), x = [words, ...y]; return `<a class="on-door" href="${path}?utm_source=${esc(n.replace(/\//g, '-'))}&amp;utm_medium=door${hash ? '#' + hash : ''}"${only ? ` data-only="${only}"` : ''}>${win('on-w', x[2])}<span class="on-t"><small>Next door</small><b>${x[0]}</b><span>${x[1]}</span></span></a>`; };
    const next = has(D.none, n) ? null : find(D.next, n) || (console.log('Onward: no next page yet for /' + n), null), two = next && next[0] !== '/church/kit' && t.includes('data-two') && t.includes('data-side');
    const say = find(D.say, n) || D.say['*'], send = /data-send-page|id="send"/.test(t) ? '' : `<p class="on-send"><button type="button" data-on-send data-say="${esc(say)}" hidden>Send this page to a friend</button><span role="status"></span></p>`;
    const houses = HOUSES.filter(([k]) => own[k].length);
    const block = `<nav class="onw" aria-label="Where to go next"${n === 'index' || n === 'read' ? ' data-day' : ''}><div class="on-in">${next ? door(next, two ? 'me' : '') + (two ? door(D.next.church, 'church') : '') : ''}${send}
<div class="on-row" data-n="${houses.length}">${houses.map(([k, w]) => `<div class="on-h${k === here ? ' here' : ''}" data-h="${k}"><h2 id="on-${k}">${win('on-w')}<span>${w}</span></h2><ul id="on-u-${k}" aria-labelledby="on-${k}">${own[k].map(li).join('')}</ul></div>`).join('\n')}</div></div></nav>
`;
    for (const l of links) if (!block.includes(`href="${l.h}"`)) fail(`/${n} lost ${l.h}`);
    let out = t.slice(0, at) + block + left + t.slice(end);
    out = out.replace('</head>', () => `<link rel="stylesheet" href="${NEW}onward.css?${V}">\n</head>`).replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script src="${NEW}onward.js?${V}" defer></script>\n</body>`);
    writeFileSync(P + file, out); count++;
  }
  console.log(`Onward: ${count} pages end in the street. Without it: ${without.join(' ')}`); console.log(`Tonight: the candle is on ${lit} pages. Not on: ${dark.join(' ')}`);
};
