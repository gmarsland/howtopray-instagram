/* The pages: the letters under /for-you, one page for each person and film, with the website's own styles and foot, and one line more on /send. */
export const pages = (parts, { readFileSync, writeFileSync, mkdirSync, existsSync }) => {
  const stop = m => { console.error('Letter: ' + m); process.exit(1); }, own = readFileSync('public/for-you.html', 'utf8'), send = readFileSync('public/send.html', 'utf8');
  const foot = own.match(/<footer>[\s\S]*?<\/footer>/)?.[0], styles = (own.match(/<link rel="stylesheet" href="(?:https:\/\/fonts\.googleapis\.com|\/site\.css|\/films\/follow)[^>]*>/g) || []).join('\n');
  if (!foot || !styles.includes('/site.css')) stop('the foot of /for-you was not found'); if (!/best-v1\/send\.js/.test(send) || !send.includes('</head>')) stop('/send is not the page this step knows'); if (send.includes('/films/letter-v1/')) stop('/send has the films already');
  
  for (const [k, t] of Object.entries(parts.pages)) { const to = `public/for-you/${k}.html`; mkdirSync(to.slice(0, to.lastIndexOf('/')), { recursive: true }); if (existsSync(to)) stop(to + ' is there already'); writeFileSync(to, t.replace('<!--STYLES-->', () => styles).replace('<!--FOOT-->', () => foot)); }
  writeFileSync('public/send.html', send.replace('</head>', () => parts.css + '\n</head>').replace('</body>', () => parts.js + '\n</body>'));
  console.log('Letter: ' + Object.keys(parts.pages).length + ' letters under /for-you, and the films on /send');
};
