// The switch "For me" and "For my church" on every page of the book's site, the church side of the pages that have words for one, and "Ask your pastor".
// The words are in words.json. A prayer or a verse never changes. The build stops when a page does not have the shape that this step knows.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname } from 'node:path';
const NEW = '/films/two-v1/', V = '2';
const fail = (m) => { console.error('Two sides: ' + m); process.exit(1); };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const WINDOW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M6 21V10a6 6 0 0 1 12 0v11zM4 21h16M12 4v17M6 12h12"/></svg>';
const CHURCH = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M12 2v5M10 4h4M5 21V13l7-6 7 6v8zM10 21v-4a2 2 0 0 1 4 0v4"/></svg>';
/* pages that never get the switch: another language, a full screen reader, the app's own page, paper */
const NOT = /^\/(es|pt|app|read|404|audiobook\/listen|course\/watch|church\/slides|shop|wear|podcast.*|home)$/;
const EARLY = "(function(d){var q=new URLSearchParams(location.search).get('for'),s;try{if(q==='church'||q==='me')localStorage.side=q;s=q||localStorage.side;if(sessionStorage.flip){sessionStorage.removeItem('flip');var e=d.createElement('style');e.textContent='@view-transition{navigation:auto}';d.head.append(e)}}catch(e){s=q}TWOd.documentElement.classList.toggle('is-church',s==='church')})(document)";
/* six pages with a shape of their own: the piece that has another side, the class of a line there, and what the block for the church stands before */
const OWN = {
  '/crowd': [/<h1>Where are you in the crowd\?<\/h1>[\s\S]*?find out who you are standing beside\.<\/p>/, 'mid', /(?<=<\/main>)/],
  '/night': [/<h1>You are awake[\s\S]*?<\/h1>/, 'more', /<section id="pray">/],
  '/hand': [/<h1>Someone you love is sick\.<\/h1>\s*<p class="lead">[^<]*<\/p>/, 'lead', /<main id="next">/],
  '/hardest': [/<h1>What is the hardest part[^<]*<\/h1>\s*<p class="lead">[^<]*<\/p>/, 'lead', /(?<=<\/main>)/],
  '/evening': [/<h1>One prayer for someone who is sick<\/h1>/, 'more', /<main>/],
  '/healings': [/<h1>They asked Jesus for someone else<\/h1>\s*<p class="lead">[^<]*<\/p>/, 'lead', /<nav class="who"/],
};
export default (get, root = './') => {
  const W = JSON.parse(get('words.json')), P = W.pastor, pages = [];
  const walk = (d) => { for (const f of readdirSync(root + 'public' + d, { withFileTypes: true })) { if (f.isDirectory()) { if (!/^\/(films|fonts|shop|books|podcast)/.test(d + '/' + f.name)) walk(d + '/' + f.name); } else if (f.name.endsWith('.html')) pages.push(d + '/' + f.name.slice(0, -5)); } };
  walk('');
  const button = ([t, h], line) => `<a class="btn${line ? ' line' : ''}" href="${esc(h)}">${esc(t)}</a>`;
  const pastor = `\n<section class="pastor" data-only="me" id="pastor" data-words="${esc(JSON.stringify({ message: P.message, messageNoName: P.messageNoName, subject: P.subject, link: P.link, linkNoName: P.linkNoName }))}"><div>
  <div><h2>${esc(P.title)}</h2>${P.lines.map((l) => `<p>${esc(l)}</p>`).join('')}<label for="pastor-church">${esc(P.label)}</label><input id="pastor-church" type="text" maxlength="40" autocomplete="off" autocapitalize="words" spellcheck="false"></div>
  <div><div class="say-it">${esc(P.messageNoName).replace('{link}', `<u>${esc(P.linkNoName.replace('https://', ''))}</u>`)}</div><p class="acts"><button type="button" data-main hidden>${esc(P.buttons[0])}</button><button type="button" data-copy>${esc(P.buttons[1])}</button><a data-mail href="mailto:?subject=${encodeURIComponent(P.subject)}&amp;body=${encodeURIComponent(P.messageNoName.replace('{link}', P.linkNoName))}">${esc(P.buttons[2])}</a></p><p role="status"></p><p class="small">${esc(P.small)}</p></div>
</div></section>\n`;
  let n = 0, both = 0, asks = 0;
  for (const p of pages) {
    const path = p === '/index' ? '/' : p; if (NOT.test(path)) continue;
    const file = root + 'public' + p + '.html'; let t = readFileSync(file, 'utf8');
    if (!/<body[^>]*>/.test(t) || !t.includes('</head>')) fail('the page ' + path);
    const words = W.pages[path] || (/^\/40\/\d+$/.test(path) && W.pages['/40']) || (path.startsWith('/prayer/') && W.pages['/prayer/*']), of = path === '/church' ? 'church' : path.startsWith('/church/') ? 'church' : words ? 'two' : 'me';
    const here = path === '/' ? '/' : path, toMe = of === 'church' ? (path === '/church/kit' ? '/40' : '/') : here, toChurch = of === 'two' ? here + '?for=church' : of === 'church' ? here : path === '/course' ? '/church#gets' : '/church';
    if (words) {
      const day = path !== '/40' && path.startsWith('/40/'), own6 = OWN[path];
      const m = own6 ? ((x) => x && ['', '', x[0], ''])(t.match(own6[0])) || fail('the head of ' + path) : path === '/pray' ? t.match(/(<header class='band pn-top' id='pray'><div class='wrap'>)(<h1>Pray now<\/h1>)()/) || fail('the head of /pray') : t.match(/(<section class=['"][^'"]*\b(?:st|pn-top|free-hero|xm)\b[^'"]*['"][^>]*>(?:<img[^>]*>)?<div class=['"]wrap[^'"]*['"]>|<main id="main">\s*<section class="band"><div class="wrap narrow stack">(?=\s*<h1))([\s\S]*?)(<\/div>(?:<div class="s-|\s*<\/section>))/) || fail('the head of ' + path);
      const quiet = own6 || /pn-top/.test(m[1]); /* beside a prayer there is nothing to press but the prayer: its doors stand in the block below */
      const own = `${words.kicker ? `<p class="kicker eyebrow">${esc(words.kicker)}</p>` : ''}${path === '/films' ? (m[2].match(/<div class="s-sign[\s\S]*?<\/div>/) || fail('the sign of /films'))[0].replace(/(<h1[^>]*>)[^<]*/, (x, a) => a + esc(words.title)) : `<h1>${esc(words.title)}</h1>`}${words.lines.map((l) => `<p class="${own6 ? own6[1] : 'lede'}">${esc(l)}</p>`).join('')}${words.button && !quiet ? `<p class="acts">${button(words.button)}${words.second ? ' ' + button(words.second, 1) : ''}</p>` : ''}`;
      if (!day) t = t.replace(own6 ? m[2] : m[0], () => `${m[1]}<div data-side="me">${m[2]}</div><div data-side="church">${own}</div>${m[3]}`);
      if (words.with) { const s = `<section class="side-with" data-only="church" aria-label="${esc(words.with.title)}"><div><h2>${esc(words.with.title)}</h2><ol>${words.with.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ol>${words.send ? `<div class="side-chat"><h3>Send this to your group’s chat</h3><p class="say-it">${esc(words.send)}</p><p class="acts"><button type="button" class="btn navy" data-chat>Copy the words</button></p></div>` : ''}${(day || quiet) && words.button ? `<p class="acts">${button(words.button).replace('class="btn"', 'class="btn navy"')}${own6 && words.second ? ' ' + button(words.second, 1) : ''}</p>` : ''}</div></section>`;
        const i = own6 ? t.search(own6[2]) : t.indexOf('</section>', t.indexOf(m[1])); if (i < 0) fail('the end of the head of ' + path);
        if (own6) t = t.slice(0, i) + s + '\n' + t.slice(i); else if (/pn-top/.test(m[1])) { const e = t.search(/<section class=['"][^'"]*\b(?:mist|closing)\b|<\/main>/); t = t.slice(0, e) + s + '\n' + t.slice(e); } else t = t.slice(0, i + 10) + '\n' + s + t.slice(i + 10); }
      both++;
    }
    if (P.on.includes(path)) {
      const at = path === '/' ? t.lastIndexOf('<footer') : (() => { const c = t.search(/<section class=['"](?:closing|[^'"]*\bclosing\b)/); return c > 0 ? c : t.indexOf('</main>'); })();
      if (at < 0) fail('the end of ' + path); t = t.slice(0, at) + pastor + t.slice(at); asks++;
    }
    const nav = `<nav class="side" aria-label="Who is this page for?"${of === 'two' ? ' data-two' : ''}><a href="${toMe}"${of !== 'church' ? ' aria-current="true"' : ''}>${WINDOW}For me</a><a href="${toChurch}"${of === 'church' ? ' aria-current="true"' : ''}>${CHURCH}For my church</a><span class="side-said" role="status"></span></nav>\n<script>${EARLY.replace('TWO', of === 'two' ? '' : 'if(1)return;')}</script>`;
    const skip = t.match(/(<body[^>]*>\s*(?:<a class="skip"[^>]*>[\s\S]*?<\/a>)?)/);
    t = t.replace(skip[0], () => skip[0] + '\n' + nav).replace('</head>', () => `<link rel="stylesheet" href="${NEW}side.css?${V}">\n</head>`).replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script src="${NEW}side.js?${V}"></script>\n</body>`);
    writeFileSync(file, t); n++;
  }
  /* the course, one line on the audiobook's page, after its own book and audiobook */
  { const f = root + 'public/audiobook.html', t = readFileSync(f, 'utf8'), a = '<p><a class="btn navy" href="/#book">See every edition</a></p>'; if (t.split(a).length !== 2) fail('the end of /audiobook');
    writeFileSync(f, t.replace(a, a + '<p>There is also a course: fourteen short video lessons on how to pray for someone who is sick. <a href="/course?utm_source=website&amp;utm_medium=audiobook">See the course</a>.</p>')); }
  for (const k of Object.keys(W.pages)) if (!k.endsWith('*') && !pages.includes(k)) fail('there is no page ' + k);
  if (asks !== P.on.length) fail('"Ask your pastor" is on ' + asks + ' pages, not ' + P.on.length);
  for (const f of ['side.css', 'side.js']) { const o = root + 'public' + NEW + f; mkdirSync(dirname(o), { recursive: true }); if (!existsSync(o)) writeFileSync(o, get(f)); }
  console.log(`Two sides: the switch on ${n} pages, ${both} of them with a church side, and "Ask your pastor" on ${asks}.`);
};
