// Fills the gaps between the parts: five new pages, the course, the shop, Jesus, Graham and help in the foot of every page,
// three doors on /start that led to the wrong page, and one line onward from five pages.
// This step runs last, because it borrows the finished shell of /start (switch, follow buttons, foot). If a place it looks for is gone, the build stops.
// To take it away: take gaps-load.mjs out of patch-last.mjs, and its redirects out of vercel.json.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, renameSync } from 'node:fs';
const NEW = '/films/gaps-v2/', V = '1', SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const SHOP = 'https://jesusisthehealer.shop/?utm_source=book-site&amp;utm_medium=foot';
const fail = (m) => { console.error('Gaps: ' + m); process.exit(1); };
const swap = (t, a, b, what) => { if (t.split(a).length !== 2) fail(what); return t.replace(a, () => b); };
/* /free is only for signing up. /podcast comes from another project. */
const NOT = /^\/(free|free-copy|home|404)$/;
const LINKS = [['/course', 'The course', '/audiobook'], [SHOP, 'The shop', '/course'], ['/jesus', 'Who is Jesus?', '/pray'], ['/next', 'What now?', '/church'], ['/about', 'Who is Graham?', '/next'], ['/help', 'Help', '/about']];
const longer = (nav) => {
  for (const [href, label, after] of LINKS) {
    if (nav.includes(`>${label}</a>`)) continue;
    const at = nav.match(new RegExp(`<a href="${after}">[^<]*</a>`)); if (!at) return null;
    nav = nav.replace(at[0], () => `${at[0]}<a href="${href}">${label}</a>`);
  }
  return nav;
};
const SHORT = { '/contact': '/help', '/support': '/help', '/faq': '/help', '/refunds': '/help', '/press': '/hosts', '/media': '/hosts' };
/* Pages with a foot of their own get one row. The quiet pages get nothing that is for sale. */
const FREE = [['/pray', 'Free prayer'], ['/jesus', 'Who is Jesus?'], ['/next', 'What now?'], ['/40', 'Forty days of prayer'], ['/help', 'Help']];
const MORE = [['/jesus', 'Who is Jesus?'], ['/next', 'What now?'], ['/40', 'Forty days of prayer'], ['/course', 'The course'], ['/the-app', 'The free prayer app'], ['/church', 'For churches'], ['/about', 'Who is Graham?'], ['/help', 'Help']];
const OWN = { '/index': MORE, '/pray': MORE, '/night': FREE, '/evening': FREE, '/hand': FREE, '/hardest': FREE, '/healings': FREE };
const way = (href, words) => `<section class="band gp-way"><div class="wrap narrow"><p><a href="${href}">${words}</a></p></div></section>\n`;
const WAYS = {
  '/films': ['/jesus', 'Who is Jesus?'], '/christmas': ['/jesus', 'Who is Jesus, and how do I begin with Him?'],
  '/is-it-gods-will-to-heal-me': ['/jesus', 'I am only beginning with Jesus. Where do I start?'],
  '/how-to-pray-for-a-sick-friend': ['/next', 'I have prayed for my friend. What now?'],
  '/40/easter': ['/next', 'The forty days are done. What now?'],
};
/* Pages that had no way to pass them on. The button is the one other pages have, and site.js makes it work. */
const SEND = ['/jesus', '/next', '/about', '/crowd', '/healing-scriptures', '/give', '/prayed', '/quizzes', '/start', '/prayer-for-my-sick-child'];
const BUTTON = '<p class="sendpage"><button class="btn sendbtn" type="button" data-send-page>Send this page to someone</button><span class="sendmsg" role="status" aria-live="polite"></span></p>\n  ';
/* What pages outside /the-app say about the app: [until it opens, from opening day]. The loader for opening day passes open = true. */
const DAY = ['It opens first to people who are invited.', 'Open now in Australia and New Zealand. We will open in more countries when we can.'];
const HELP = ['and it opens first to people who are invited.', 'and is open now in Australia and New Zealand. We will open in more countries when we can.'];
const OLD = '<b>Help build the free prayer app</b><span>A free app where people ask for prayer by video and others pray for them. Coming soon to Kickstarter.</span>';
export default async (get, root = './', words = './pages.mjs', open = false) => {
  const { pages } = await import(words);
  const at = (p) => root + 'public' + (p === '/' ? '/index' : p) + '.html';
  const read = (p) => { try { return readFileSync(at(p), 'utf8'); } catch { return fail('the page ' + p); } };
  /* 1. /start */
  let s = read('/start');
  s = swap(s, "<a href='/prayer-for-healing?utm_source=start&amp;utm_content=door-2'>", "<a href='/prayer-for-my-sick-child?utm_source=start&amp;utm_content=door-2'>", 'the door for a sick child on /start');
  s = swap(s, "<a href='/free?utm_source=start&amp;utm_content=door-8'><b>I lead a church, a group or a team</b><span>Read the first chapter of the book, free.</span>", "<a href='/church?utm_source=start&amp;utm_content=door-8'><b>I lead a church, a group or a team</b><span>See how your people can pray for the sick together.</span>", 'the door for a church on /start');
  s = swap(s, "<a href='/films?utm_source=start&amp;utm_content=door-9'><b>I am getting to know Jesus</b><span>Watch the short films of people who met Him.</span>", "<a href='/jesus?utm_source=start&amp;utm_content=door-9'><b>I am getting to know Jesus</b><span>Who He is, and how to begin with Him today.</span>", 'the door to Jesus on /start');
  writeFileSync(at('/start'), s);
  /* 2. the new pages, in the shell of /start */
  const m0 = s.indexOf('<main id="main">'), m1 = s.indexOf('</main>'); if (m0 < 0 || m1 < 0) fail('the middle of /start');
  const head = s.slice(0, m0), tail = s.slice(m1), row = s.match(/<div class="s-row">[\s\S]*?<div class="s-band" aria-hidden="true"><\/div>/); if (!row) fail('the windows of /start');
  const esc = (x) => x.replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/</g, '&lt;');
  for (const p of pages) {
    let h = head, k = 0;
    h = h.replace(/<title>[^<]*<\/title>/, () => { k++; return `<title>${esc(p.title)} · How to Pray for the Sick and Expect a Miracle</title>`; });
    for (const [re, v] of [[/(<meta name='description' content=')[^']*/, p.description], [/(<meta property='og:title' content=')[^']*/, p.title], [/(<meta property='og:description' content=')[^']*/, p.description]]) h = h.replace(re, (m, a) => { k++; return a + esc(v); });
    for (const re of [/(<link rel='canonical' href=')[^']*/, /(<meta property='og:url' content=')[^']*/]) h = h.replace(re, (m, a) => { k++; return a + SITE + p.path; });
    h = h.replace('<a href="/start" aria-current="true">', () => { k++; return `<a href="${p.path}" aria-current="true">`; });
    if (k !== 7) fail('the head of /start');
    const ids = [...row[0].matchAll(/data-id="([a-z]+)"/g)].map((x) => x[1]); if (ids.length !== 3) fail('the three windows of /start');
    const band = row[0].slice(row[0].indexOf('<div class="s-band"'));
    const top = p.head || `<section class='ph st gp-${p.path.slice(1)}'><div class='wrap'>\n<p class='kicker'>${p.kicker}</p>\n<h1>${p.h1}</h1>\n<p class='lede'>${p.lede}</p>\n</div>${p.scene || band}</section>`;
    /* street.js needs the street; /jesus has a road of its own */
    const end = p.head ? swap(tail, '<script src="/films/street-v1/street.js?2"></script>\n', '', 'the street on /start') : tail;
    writeFileSync(at(p.path), `${h}<main id="main" class="gp">\n${top}\n${p.main.join('\n')}\n${end}`);
  }
  /* the app, in the words of the day */
  const app = `<b>The free prayer app</b><span>Ask for prayer by video, and pray for others. ${DAY[+open]}</span>`;
  let y = swap(read('/pray'), OLD, app, 'the app on /pray');
  y = swap(y, "'/app?utm_source=pray&amp;utm_content=app-link'", "'/the-app?utm_source=pray&amp;utm_content=app-link'", 'the link to the app on /pray');
  writeFileSync(at('/pray'), swap(y, "<p>Coming soon to Kickstarter: <a href='/app'>help build the free prayer app</a>.</p>\n", '', 'the line at the foot of /pray'));
  writeFileSync(at('/home'), swap(swap(read('/home'), OLD, app, 'the app on /home'), '"/app?utm_source=home&amp;utm_content=app-link"', '"/the-app?utm_source=home&amp;utm_content=app-link"', 'the link to the app on /home'));
  writeFileSync(at('/wear'), swap(read('/wear'), '<a class="get door" href="/app"><h3>The prayer app</h3><p>We are building an app where the sick can ask for prayer, face to face. You can help.</p>', `<a class="get door" href="/the-app"><h3>The free prayer app</h3><p>Ask for prayer, face to face, and pray for others. ${DAY[+open]}</p>`, 'the app on /wear'));
  writeFileSync(at('/course'), swap(read('/course'), 'The prayer app is free for every person. <a href="/the-app">', `The prayer app is free. ${DAY[+open]} <a href="/the-app">`, 'the app on /course'));
  if (open) {
    writeFileSync(at('/next'), swap(read('/next'), DAY[0], DAY[1], 'the app on /next'));
    writeFileSync(at('/help'), swap(read('/help'), HELP[0], HELP[1], 'the app on /help'));
    writeFileSync(at('/free-copy'), swap(read('/free-copy'), 'Tell me when the prayer app opens</label>', 'Tell me when the prayer app opens in more countries</label>', 'the app on /free-copy'));
  }
  /* 3. one line onward, before the foot */
  for (const [p, [href, label]] of Object.entries(WAYS)) writeFileSync(at(p), swap(read(p), '</main>', way(href, label) + '</main>', 'the end of ' + p));
  writeFileSync(at('/healings'), swap(read('/healings'), 'pray with me at 2 am</a>.</p>', 'pray with me at 2 am</a>.</p>\n  <p><a href="/jesus?utm_source=healings">Who is Jesus, who did all this?</a></p>', 'the end of /healings'));
  /* a person who grieves is not offered a prayer for a sick child */
  writeFileSync(at('/prayer/for-someone-who-is-grieving'), swap(read('/prayer/for-someone-who-is-grieving'), '<li><a href="/prayer-for-my-sick-child">A prayer for my sick child</a></li>', '<li><a href="/night">Awake in the night? A quiet page, with people you can call</a></li>', 'the list on the page for grief'));
  /* 4. the end of the audiobook */
  writeFileSync(at('/audiobook/listen'), swap(read('/audiobook/listen'), '<p>Would you like a copy to underline, or to give to a friend?', '<p><b><a href="/next?utm_source=listen">What now? Choose one next step.</a></b></p>\n      <p>Would you like a copy to underline, or to give to a friend?', 'the end of the audiobook'));
  /* 5. the foot of every page that has one */
  const all = []; const walk = (d) => { for (const f of readdirSync(root + 'public' + d, { withFileTypes: true })) { if (f.isDirectory()) { if (!/^\/(films|fonts|shop|books|podcast)/.test(d + '/' + f.name)) walk(d + '/' + f.name); } else if (f.name.endsWith('.html')) all.push(d + '/' + f.name.slice(0, -5)); } }; walk('');
  let n = 0, k = 0, sent = 0; const without = [], link = `<link rel="stylesheet" href="${NEW}gaps.css?${V}">\n</head>`, js = `<script src="${NEW}gaps.js?${V}" defer></script>\n</body>`;
  for (const p of all) {
    if (NOT.test(p)) continue;
    let t = readFileSync(root + 'public' + p + '.html', 'utf8'); const a = t.lastIndexOf('<nav aria-label="Footer">'), b = t.indexOf('</nav>', a);
    if (OWN[p]) {
      if (a >= 0) fail(p + ' has a new foot');
      const f = t.lastIndexOf('<footer'), foot = t.slice(f), row = foot.match(/<p class="follow-us[^"]*">[\s\S]*?<\/p>/); if (f < 0 || !row) fail('the foot of ' + p);
      t = t.slice(0, f) + foot.replace(row[0], () => `${row[0]}\n<nav class="gp-more" aria-label="More on this site">${OWN[p].map(([h, l]) => `<a href="${h}">${l}</a>`).join(' ')}</nav>`); k++;
    } else if (a < 0) without.push(p); else { const nav = longer(t.slice(a, b)); if (!nav) fail('the foot of ' + p); t = t.slice(0, a) + (SEND.includes(p) ? BUTTON : '') + nav + t.slice(b); n++; }
    if (SEND.includes(p)) { if (t.split('data-send-page').length !== 2 || !t.includes('src="/site.js')) fail('the send button of ' + p); sent++; }
    if (WAYS[p] || OWN[p] || pages.some((x) => x.path === p)) t = t.replace('</head>', () => link);
    if (pages.some((x) => x.path === p)) t = t.replace('</body>', () => js);
    writeFileSync(root + 'public' + p + '.html', t);
  }
  if (!process.env.GAPS_MIN && k !== Object.keys(OWN).length) fail('the pages with a foot of their own');
  if (n < Number(process.env.GAPS_MIN || 100)) fail('the foot: only ' + n + ' pages have it');
  if (sent !== SEND.length && !process.env.GAPS_MIN) fail('the send buttons: ' + sent);
  /* 6. the list for search engines */
  const map = root + 'public/sitemap.xml'; writeFileSync(map, swap(readFileSync(map, 'utf8'), '</urlset>', pages.map((p) => `  <url><loc>${SITE}${p.path}</loc></url>\n`).join('') + '</urlset>', 'the sitemap'));
  /* 7. short addresses that people type, as small pages, so that vercel.json stays as it is for the app's opening day */
  for (const [from, to] of Object.entries(SHORT)) {
    try { readFileSync(at(from)); fail(from + ' is already a page'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    writeFileSync(at(from), `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>One moment</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}${to}"><meta http-equiv="refresh" content="0; url=${to}"></head><body><p><a href="${to}">Go to the page</a></p></body></html>\n`);
  }
  /* 8. the emails of days 5, 6 and 7 lead to a prayer, to something to send, and to the next step */
  renameSync(root + 'lib/gift.js', root + 'lib/gift-16.js'); writeFileSync(root + 'lib/gift.js', get('gift.js'));
  const mail = async (f) => (await import(new URL(f + '?gaps', 'file://' + process.cwd() + '/' + root + 'lib/').href)).giftDailyEmail;
  const now = await mail('gift.js'), was = await mail('gift-16.js'), un = 'https://example.com/api/unsubscribe?e=reader%40example.com&t=abc';
  const reader = { origin: 'https://example.com', firstName: 'Reader', unsubscribeUrl: un };
  for (let d = 1; d <= 14; d++) {
    const a = was(d, reader), b = now(d, reader); if (!a) continue;
    const c = [b.html, b.text].map((x) => x.split('utm_campaign=onward').length - 1).join(), want = d >= 5 && d <= 7 ? '1,1' : '0,0';
    if (c !== want || (want === '0,0' && JSON.stringify(a) !== JSON.stringify(b))) fail('the email of day ' + d + ' is not right: ' + c);
    if (want === '1,1') console.log(b.text.split('\n').filter((l) => l.includes('utm_campaign=onward')).map((l) => '| day ' + d + ': ' + l).join('\n'));
  }
  mkdirSync(root + 'public' + NEW, { recursive: true });
  for (const f of ['gaps.css', 'gaps.js']) writeFileSync(root + 'public' + NEW + f, get(f));
  console.log(`Gaps${open ? ' (the app is open)' : ''}: ${pages.length} new pages, ${Object.keys(WAYS).length + 2} lines onward, the longer foot on ${n} pages, ${sent} send buttons, three emails. Without this foot: ${without.join(' ')}`);
};
