// 23 December 2026, Graham: "figure out cross polination strategy between the book and the store".
// The clothes start the conversation, and the book shows what to do next. This step joins the two on the book's website:
//   /        one sentence under the four pieces, and tags on their links, so that we can see which piece people follow
//   /wear    the printed book, after the free next steps, for the person who followed the code; its presses are counted
//   /give    something for them to hold, with a link to the gifts page
//   /cards   the gifts page
//   emails   day 5 leads to one piece in place of the whole shop; day 7 invites the reader to follow the podcast
// It also carries three links between our own pages and two search titles (work queue, items 5, 10, 10b and 11).
// It runs after wear-tell.mjs. The build stops if a place is not there exactly once.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const fail = (m) => { console.error('Book and shop: ' + m); process.exit(1); };
const change = (page, find, put) => {
  const f = `public/${page}.html`, t = readFileSync(f, 'utf8'), n = t.split(find).length - 1;
  if (n !== 1) fail(`expected once on /${page}, found ${n}: ${find.slice(0, 80)}`);
  writeFileSync(f, t.replace(find, () => put));
};
const SHOP = 'https://jesusisthehealer.shop';

// ---- the front page: "the book opens both" is left out if the page already says it ----
const CHAPTERS = '<p>Jesus said “It is finished” and “I am willing”. <a href="#book">The book</a> opens both, in Chapter Two and Chapter One.</p>';
if (!readFileSync('public/index.html', 'utf8').includes(CHAPTERS)) {
  const front = '?utm_source=book-site&utm_medium=front&utm_content=';
  for (const [piece, colour] of [['heavyweight-hoodie--jesus-is-the-healer', 'navy'], ['womens-relaxed-t-shirt--jesus-is-the-healer', 'pink'], ['heavyweight-t-shirt--it-is-finished', 'white'], ['premium-crew-jumper--i-am-willing', 'white']])
    change('index', `?g=${piece}&c=${colour}" target="_blank"`, `?g=${piece}&c=${colour}&${front.slice(1)}${piece}" target="_blank"`);
  const WHOLE = `<a href="${SHOP}" target="_blank" rel="noopener">See the whole shop</a></p>`;
  change('index', WHOLE, `<a href="${SHOP}/${front}whole-shop" target="_blank" rel="noopener">See the whole shop</a></p>\n  ${CHAPTERS}`);
}

// ---- the page behind the code ----
change('wear', 'Do you lead a church? <a href="/church">See the page for churches</a></p></div></div>\n',
  'Do you lead a church? <a href="/church">See the page for churches</a></p></div></div>\n  <p class="center wr-book">Would you like the book in your hand? <a href="/buy/paperback?utm_source=wear" rel="noopener">See the paperback on Amazon</a></p>\n');
change('wear', '\n.wr-church {', '\n.wr-book a { display: inline-block; padding-block: 0.55rem; font-weight: 700; }\n.wr-church {');
change('wear', `<a class="btn navy" href="${SHOP}/">See the clothes</a>`, `<a class="btn navy" href="${SHOP}/?utm_source=book-site&amp;utm_medium=wear">See the clothes</a>`);
const COUNT = readFileSync('public/give.html', 'utf8').match(/<script>\ndocument\.addEventListener\('click', function \(e\) \{\n {2}var a = e\.target\.closest[^<]*?'Buy: '[^<]*?<\/script>\n/)?.[0];
if (!COUNT) fail('the counter of the book buttons was not found on /give');
change('wear', '</body>', COUNT + '</body>');

// ---- how to give the book: something to send with it ----
const gifts = (from) => `${SHOP}/gifts-for-someone-who-is-sick?utm_source=book-site&amp;utm_medium=${from}`;
change('give', '</div></section>\n<section class="band mist"><div class="wrap narrow stack">\n  <h2>Give it gently</h2>', `  <h2 style="margin-top:2.6rem">Something for them to hold</h2>
  <p>A blanket with a fringe to hold, a card, or a puzzle for a hospital table. They come from our own gift shop, not from Amazon, so they arrive in another parcel. Each one is made after you order it, so it can take weeks.</p>
  <p><a class="btn line" href="${gifts('give')}" rel="noopener">See the gifts</a></p>
</div></section>
<section class="band mist"><div class="wrap narrow stack">
  <h2>Give it gently</h2>`);
const PRINT = 'See the printed cards, US$7</a></p>';
change('cards', PRINT, `${PRINT}\n    <p class="small muted">Also in the shop: <a href="${gifts('cards')}" rel="noopener">Christian gifts for someone who is sick</a>.</p>`);

// ---- links between our own pages, and two titles that only a search shows ----
const listed = (page, heading, href, words) => {
  const t = readFileSync(`public/${page}.html`, 'utf8'), top = t.match(new RegExp(`<h2[^>]*>${heading}</h2>\\s*<ul class=["']more["']>`, 'g')) || [];
  if (top.length !== 1) fail(`expected one list "${heading}" on /${page}, found ${top.length}`);
  if (t.includes(href)) fail(`/${page} already links to ${href}`);
  change(page, top[0], `${top[0]}\n    <li><a href="${href}">${words}</a></li>`);
};
listed('prayer-for-healing', 'More help', '/podcast/what-do-i-say-when-i-pray-for-someone-i-love', 'Listen, free: What do I say when I pray for someone I love?');
listed('healing-scriptures', 'More help', '/podcast/what-do-i-hold-on-to-when-the-symptoms-shout', 'Listen, free: What do I hold on to when the symptoms shout?');
listed('prayer/when-you-lay-hands-on-the-sick', 'More prayers', '/prayer/thank-you-for-healing', 'A prayer to thank God for healing');
change('prayer/when-the-treatment-is-long', '<title>A prayer during long treatment · ', '<title>A prayer during chemotherapy or long treatment · ');
change('prayer/for-a-carer', '<title>A prayer for someone caring for a sick person · ', '<title>A prayer for a caregiver or carer · ');

// ---- the reader emails ----
const F = 'lib/gift-base.js';
if (!existsSync(F)) fail(F + ' is not there');
let mail = readFileSync(F, 'utf8');
const put = (find, make) => { const n = mail.split(find).length - 1; if (n !== 1) fail('expected once in the emails, found ' + n + ': ' + find.slice(0, 70)); mail = mail.replace(find, () => make); };
const PIECE = `${SHOP}/shop/hoodie?g=heavyweight-hoodie--jesus-is-the-healer&c=navy&utm_source=email&utm_medium=email&utm_content=day5-hoodie`;
// shop-moved.mjs has already turned the link into the shop's own address, so the end of the sentence is found by its shape
const old = mail.match(/we have put them on clothing\. The code on the back opens a free prayer for anyone who asks\. You can see it here: \[the shop\]\([^()\s]*utm_campaign=day5\)\./g) || [];
if (old.length !== 1) fail('expected the day 5 offer once, found ' + old.length);
put(old[0], `this is our original, a navy hoodie. I ordered one, and it fit, and it is good. The code on the back opens a free prayer for anyone who asks. It is from US$79, with postage added at checkout, and it runs small, so choose one size bigger: [see the hoodie](${PIECE}). Nothing sold here is a promise of healing.`);
const POD = 'It is an episode of the podcast. The voices are made by artificial intelligence.';
const FOLLOW = 'You can follow the podcast on that page, free, and each new episode will come to you.';
put(POD, POD + ' ' + FOLLOW);
writeFileSync(F, mail);
const { giftDailyEmail } = await import('../lib/gift-base.js?book-and-shop');
const un = 'https://example.com/api/unsubscribe?e=reader%40example.com&t=abc';
for (let d = 1; d <= 14; d++) {
  const m = giftDailyEmail(d, { origin: 'https://example.com', firstName: 'Reader', unsubscribeUrl: un }); if (!m) continue;
  const html = m.html.replaceAll('&amp;', '&'), has = [html.includes(`href="${PIECE}"`), m.text.includes(PIECE), html.includes(FOLLOW), m.text.includes(FOLLOW)].map(Number).join('');
  if (has !== (d === 5 ? '1100' : d === 7 ? '0011' : '0000')) fail('day ' + d + ' has ' + has + '\n' + m.text);
  if (d === 5) console.log('Email, day 5:\n' + m.text.split('\n').filter(Boolean).map((x) => '| ' + x).join('\n'));
}
console.log('Book and shop: the front page, /wear, /give, /cards, five page links and titles, and two emails.');
