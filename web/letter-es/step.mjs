/* The page to send a prayer from and the letter a friend opens, in Spanish and Portuguese, with the head and foot of /es and /pt. */
export const pages = ({ pages }, { readFileSync, writeFileSync, mkdirSync, existsSync }) => {
  const stop = m => { console.error('Letter es pt: ' + m); process.exit(1); }, shell = {};
  for (const l of ['es', 'pt']) {
    const s = readFileSync(`public/${l}.html`, 'utf8'), other = l === 'es' ? 'pt' : 'es';
    const top = s.match(/<a class="skip"[\s\S]*?<\/header>/)?.[0], foot = s.match(/<footer>[\s\S]*?<\/footer>/)?.[0], styles = (s.match(/<link rel="stylesheet" href="(?:https:\/\/fonts\.googleapis\.com|[^\"]*fonts\.css|\/site\.css|\/films\/follow)[^>]*>/g) || []).join('\n');
    if (!top || !foot || !styles.includes('/site.css') || !/fonts/.test(styles)) stop('the head or foot of /' + l + ' was not found');
    /* the links inside /es lead back to /es, and the other languages lead to the same page */
    const out = t => t.replace(/href="#(?!main")/g, `href="/${l}#`).replace(/href="\/pray"( lang="en")/g, 'href="/send"$1').replace(new RegExp(`href="/${other}"( lang=)`, 'g'), `href="/${other}/enviar"$1`);
    const css = (s.match(/footer \.langs a, \.langs a \{[^}]*\}/) || [''])[0];
    shell[l] = { top: out(top), foot: out(foot), styles: styles + (css && `\n<style>${css}</style>`) };
  }
  for (const [p, t] of Object.entries(pages)) {
    const l = p.slice(1, 3), to = 'public' + p + '.html'; if (existsSync(to)) stop(to + ' is there already');
    mkdirSync(to.slice(0, to.lastIndexOf('/')), { recursive: true });
    writeFileSync(to, t.replace('<!--STYLES-->', () => shell[l].styles).replace(`<!--TOP ${l}-->`, () => shell[l].top).replace(`<!--FOOT ${l}-->`, () => shell[l].foot));
  }
  const send = readFileSync('public/send.html', 'utf8');                              /* /send names the two other languages, as they name it */
  if (!send.includes('rel="alternate" hreflang') && send.includes('</head>')) writeFileSync('public/send.html', send.replace('</head>', () => [['en', '/send'], ['es', '/es/enviar'], ['pt', '/pt/enviar'], ['x-default', '/send']].map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="https://howtoprayforthesickandexpectamiracle.com${p}">\n`).join('') + '</head>'));
  const map = existsSync('public/sitemap.xml') && readFileSync('public/sitemap.xml', 'utf8');
  if (map && map.includes('</urlset>') && !map.includes('/es/enviar')) writeFileSync('public/sitemap.xml', map.replace('</urlset>', () => ['/es/enviar', '/pt/enviar'].map(p => `<url><loc>https://howtoprayforthesickandexpectamiracle.com${p}</loc></url>\n`).join('') + '</urlset>'));
  console.log('Letter es pt: ' + Object.keys(pages).length + ' pages');
};
