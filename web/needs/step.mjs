// 25 December 2026. One page for each need in Spanish and in Portuguese: /es/<need> and /pt/<need>, twenty pages.
// Runs last, on the finished files. It takes the finished /es and /pt as its shell (head, header, street with the name in the window, foot, scripts),
// so a change to those two pages reaches these as well. The build stops where a piece of the shell is not found.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const stop = (m) => { console.error('Needs: ' + m); process.exit(1); };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const swap = (t, find, put, where) => { const m = typeof find === 'string' ? t.includes(find) : find.test(t); if (!m) stop(`not found in ${where}: ${String(find).slice(0, 70)}`); return t.replace(find, () => put); };

export default (get, root = '') => {
  const { es, pt } = JSON.parse(get('words.json'));
  const P = root + 'public/', read = (n) => readFileSync(P + n + '.html', 'utf8'), made = [];
  const shells = { es: read('es'), pt: read('pt') };
  const keys = Object.keys(es.needs); if (keys.join() !== Object.keys(pt.needs).join()) stop('the two languages do not hold the same needs');
  const alternates = (k) => [['en', es.needs[k][0]], ['es', 'es/' + es.needs[k][1]], ['pt', 'pt/' + pt.needs[k][1]], ['x-default', es.needs[k][0]]].map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${SITE}/${p}">`).join('\n');
  const list = (w, but) => `<ul class="nd">${keys.filter((k) => k !== but).map((k) => `<li><a href="/${w.home}/${w.needs[k][1]}">${w.needs[k][3]}</a></li>`).join('')}</ul>`;
  // the letter with a name on it (/es/enviar, /pt/enviar, built by letter-es-load.mjs); the parents' page opens it for friends who pray along
  const letter = (w, k) => `<p>${w.letter}</p>\n<p class="acts"><a class="btn line" href="/${w.home}/enviar#${k === 'child' ? 'with-me' : 'sick'}">${w.letterGo}</a></p>\n`;
  const CSS = '<style>.ev h1{font-size:min(clamp(2.2rem,8.5vw,3.5rem),12vw)}.ev h1,.band h2{overflow-wrap:break-word}.nd{list-style:none;margin:0;padding:0;border-top:1px solid var(--rule)}.nd li{border-bottom:1px solid var(--rule)}.nd a{display:block;padding:.8rem 0;min-height:44px;font-family:var(--serif);font-size:1.15rem;line-height:1.35}.stack>.nd,.stack>.do{margin-top:1.1rem}.do{padding-left:1.3em}.do li+li{margin-top:.8rem}</style>\n';

  for (const w of [es, pt]) for (const k of keys) {
    const [en, slug, title, h1, lede, verse, ref, prayer, todo, say] = w.needs[k], path = `${w.home}/${slug}`, other = w === es ? pt : es, where = '/' + w.home;
    const description = esc(`${lede} «${ref}»`.replace(/ «(.*)»$/, w === es ? ' Oración corta con $1, gratis, con un lugar para el nombre.' : ' Oração curta com $1, grátis, com um lugar para o nome.'));
    let t = shells[w.home];
    // ---- head ----
    t = swap(t, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`, where);
    t = swap(t, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${description}">`, where);
    t = swap(t, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}/${path}">`, where);
    t = swap(t, /(<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n?)+/, alternates(k) + '\n', where);
    t = swap(t, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${SITE}/${path}">`, where);
    t = swap(t, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`, where);
    t = swap(t, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${description}">`, where);
    t = swap(t, '</head>', CSS + '</head>', where);
    // ---- header: the prayer is on this page, the rest is on /es and /pt ----
    t = swap(t, /(<a class="skip" href=")[^"]*/, `<a class="skip" href="#${w.prayId}`, where);
    t = swap(t, /<nav aria-label="[^"]*">[\s\S]*?<\/nav>/, t.match(/<nav aria-label="[^"]*">[\s\S]*?<\/nav>/)?.[0].replace(/href="#(por-[^"]*)"/, `href="#${w.prayId}"`).replace(/href="#/g, (m, i, s) => (s.startsWith(`href="#${w.prayId}"`, i) ? m : `href="/${w.home}#`)).replace('href="/pray"', `href="/${en}"`), where);
    // ---- the street, with its windows ----
    const windows = t.match(/<div class="s-row">[\s\S]*?<div class="s-band" aria-hidden="true"><\/div><\/section>/)?.[0]; if (!windows) stop('no street on ' + where);
    const name = (s) => s.replaceAll('NAME', `<span class="nm say">${w.blank}</span>`);
    const text = `${say} ${SITE}/${path}?utm_source=whatsapp#${w.prayId}`;
    const main = `<main id="main">
<section class="ev st st-name"><div class="wrap">
  <p class="kicker">${w.kicker}</p>
  <h1>${h1}</h1>
  <p class="lede">${lede}</p>
  <p class="acts"><a class="btn" href="#${w.prayId}">${w.toPray}</a> <a class="btn line" href="#${w.sendId}">${w.toSend}</a></p>
</div>${windows.replace(/data-to="[^"]*"/, `data-to="${w.prayId}"`)}
<section class="band" id="${w.prayId}"><div class="wrap narrow stack">
<h2>${h1}</h2>
<blockquote class="verse"><p>${verse}</p><cite class="ref">${ref}</cite></blockquote>
<label class="nm-label" for="nm">${w.nameLabel}</label>
<input id="nm" class="nm-in" type="text" autocomplete="off" autocapitalize="words" placeholder="${w.namePlace}">
<p class="small muted">${w.nameNote}</p>
<div class="prayer" id="p-them">${prayer.map((l) => `<p>${name(l)}</p>`).join('')}</div>
<p class="small muted">${w.self}</p>
<p class="acts"><button type="button" class="btn cp" data-from="p-them">${w.copy}</button> <button type="button" class="btn line pd" data-from="${w.home}">${w.prayed}</button></p>
<p class="small muted">${w.counted}</p>
</div></section>
<section class="band mist"><div class="wrap narrow stack">
<h2>${w.doH}</h2>
<ul class="do">${todo.map((l) => `<li>${l}</li>`).join('')}</ul>
<p class="keep">${w.care}</p>
</div></section>
<section class="band" id="${w.sendId}"><div class="wrap narrow stack">
<h2>${w.sendH}</h2>
<p class="msg" id="m-one">${esc(text)}</p>
<p class="acts"><a class="btn" href="https://wa.me/?text=${encodeURIComponent(text)}">${w.wa}</a> <button type="button" class="btn line cp" data-from="m-one">${w.copyWords}</button></p>
${k === 'thanks' ? '' : letter(w, k)}</div></section>
<section class="band mist"><div class="wrap narrow stack">
<h2>${w.moreH}</h2>
${list(w, k)}
<p><a href="/${w.home}">${w.all}</a></p>
</div></section>
</main>`;
    t = swap(t, /<main id="main">[\s\S]*<\/main>/, main, where);
    // ---- foot: the same prayer in the other languages ----
    t = swap(t, /(<p class="follow langs">)<a href="\/pray"/, `<p class="follow langs"><a href="/${en}"`, where);
    t = swap(t, `<a href="/${other.home}" lang`, `<a href="/${other.home}/${other.needs[k][1]}" lang`, where);
    if (k === 'thanks') t = swap(t, `"thanks":${JSON.stringify(w.thanks)}`, `"thanks":${JSON.stringify(w.thanksDone)}`, where);
    if (/undefined|NAME|\[object/.test(t.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, ''))) stop('a gap in /' + path);
    mkdirSync(P + w.home, { recursive: true }); writeFileSync(`${P}${path}.html`, t); made.push(path);
  }

  // ---- /es and /pt lead to them, before "how to pray, step by step"; the bands after it change places so that no two of one colour meet ----
  for (const w of [es, pt]) {
    let t = shells[w.home]; const at = t.indexOf('<section class="band mist" id="como"'); if (at < 0) stop('no steps on /' + w.home);
    const tail = t.slice(at).replace(/<section class="band( mist)?"/g, (m, mist) => (mist ? '<section class="band"' : '<section class="band mist"'));
    t = t.slice(0, at) + `<section class="band mist" id="${w === es ? 'necesidades' : 'necessidades'}"><div class="wrap narrow stack">\n<h2>${w.listH}</h2>\n<p>${w.listP}</p>\n${list(w)}\n</div></section>\n` + tail;
    t = swap(t, /(<p class="acts"><a class="btn"[^>]*>[^<]*<\/a> <button[^>]*data-from="m-sick">[^<]*<\/button><\/p>\n)/, t.match(/<p class="acts"><a class="btn"[^>]*>[^<]*<\/a> <button[^>]*data-from="m-sick">[^<]*<\/button><\/p>\n/)?.[0] + letter(w), '/' + w.home);
    writeFileSync(P + w.home + '.html', swap(t, '</head>', CSS + '</head>', '/' + w.home));
  }

  // ---- the English pages name their translations ----
  for (const k of keys) {
    const n = es.needs[k][0]; if (!existsSync(P + n + '.html')) stop('no page /' + n);
    let t = read(n); if (/hreflang="es" href=/.test(t.slice(0, t.indexOf('</head>')))) stop(`/${n} already names a translation`);
    t = swap(t, '</head>', alternates(k) + '\n</head>', '/' + n);
    t = swap(t, '<nav class="onw"', `<p style="text-align:center;margin:0;padding:1rem 16px">This prayer in <a href="/es/${es.needs[k][1]}" lang="es" hreflang="es" style="display:inline-block;padding:.7rem .3rem">Español</a> <a href="/pt/${pt.needs[k][1]}" lang="pt" hreflang="pt" style="display:inline-block;padding:.7rem .3rem">Português</a></p>\n<nav class="onw"`, '/' + n);
    writeFileSync(P + n + '.html', t);
  }

  const map = readFileSync(P + 'sitemap.xml', 'utf8');
  writeFileSync(P + 'sitemap.xml', swap(map, '</urlset>', made.map((p) => `  <url><loc>${SITE}/${p}</loc></url>\n`).join('') + '</urlset>', 'sitemap.xml'));
  console.log(`Needs: ${made.length} pages in Spanish and Portuguese, named on /es, /pt and ${keys.length} English pages.`);
};
