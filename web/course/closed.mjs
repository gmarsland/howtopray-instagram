// While COURSE_SALE is "off", every page says plainly that the course is not open yet: no price, no day, nothing to buy.
// Take the variable away and make a new release, and all the words of the sale come back by themselves.
import { readFileSync, writeFileSync } from 'node:fs';
const SHEET = '/course/sheets/sheet-1-a4.pdf', LETTER = '/course/sheets/sheet-1-letter.pdf';
const free = (words, cls) => `<a class="btn${cls}" href="${SHEET}" data-letter="${LETTER}" target="_blank" rel="noopener">${words}</a>`;

// The course page, before anything else has touched it. cut() takes everything from one mark up to the next.
export function closeCourse(t, stop) {
  const put = (a, b) => { if (t.split(a).length !== 2) stop('closed: expected once: ' + a.slice(0, 60)); t = t.replace(a, () => b); };
  const cut = (a, z, b) => { const i = t.indexOf(a), j = t.indexOf(z, i); if (i < 0 || j < 0 || t.indexOf(a, i + 1) > 0) stop('closed: could not find ' + a.slice(0, 60)); t = t.slice(0, i) + b + t.slice(j); };
  put(' Pre-order for US$25 until 31 December. US$100 from 1 January 2027, when it opens.">', ' With Graham Marsland. The course is not open yet.">');
  put('content="The course opens on 1 January 2027. US$25 until 31 December, then US$100."', 'content="Fourteen short video lessons, and one small thing to do after each one. The course is not open yet."');
  put('/films/course-v1/share.jpg"', '/films/course-v1/share-v2.jpg"');
  put('The course, opens 1 January 2027.">', 'The course. Fourteen short lessons. With Graham Marsland.">');
  put('Skip to the price', 'Skip to when it opens');
  cut('<p class="cost" data-before>', '<button type="button" class="btn watch"', `<p class="cost">The course is not open yet.</p>
    <p class="act">${free('Print the first page, free', '')}`);
  cut('<p class="small" data-before>', '</div>\n</section>', '<p class="small">Graham still has to record the first lessons. The day will stand here when they are ready.</p>\n  ');
  put('<h2>Two windows open each Friday</h2>', '<h2>One small step at a time</h2>');
  put('A welcome and fourteen lessons, from 1 January to 19 February 2027. After each one', 'A welcome and fourteen lessons. After each one');
  let week = 0; t = t.replace(/<h3>Friday \d+ (January|February)<\/h3>/g, () => `<h3>Week ${++week}</h3>`); if (week !== 8) stop('closed: ' + week + ' weeks');
  cut('<h2 data-before>Pre-order the course</h2>', '</div></div></section>\n<section class="day">', `<h2>The course is not open yet</h2>
  <p style="margin-top:14px">The lessons are written. Graham still has to record the first ones, so you can not buy the course today. The day will stand on this page when the first lessons are ready.</p>
  <dl>
    <dt>What you can do tonight</dt><dd>Print the page for Lesson One. It is free. Say the two lines out loud, for one person who is sick.${free('Print the page', ' navy')}</dd>
    <dt>To listen to, free</dt><dd><a href="/free?utm_source=course">The whole audiobook, read by Graham.</a></dd>
    <dt>To pray with, free</dt><dd><a href="/pray">A prayer for somebody who is sick.</a></dd>
  </dl>
`);
  cut('  <details><summary>Can I give it to someone?</summary>', '  <form class="again"', '');
  cut('<p data-before>Begin on 1 January.', '<p style="font-size:18px">Somebody needs', `<p>Begin tonight with one page.</p>
  ${free('Print the first page, free', ' navy')}
  `);
  if (/US\$|1 January|19 February|pre-order/i.test(t.replace(/<script[\s\S]*?<\/script>/g, ''))) stop('closed: a price or a day is left on the course page');
  return t;
}

// The other pages, when all the steps of the website are done. It never stops a build: a page that has other words by then stays as it is, and the log names it.
export function closeOthers(SITE) {
  const done = [], open = [];
  const page = (f, list) => { let t; try { t = readFileSync(`${SITE}/${f}.html`, 'utf8'); } catch { return open.push(f); }
    for (const [from, to] of list) { const n = t.replace(from, () => to); if (n === t) open.push(f + ': ' + String(from).slice(0, 50)); t = n; }
    writeFileSync(`${SITE}/${f}.html`, t); done.push(f); };
  page('index', [[/<p>Two lessons open each Friday, from 1 January[\s\S]*?<\/div>(?=<img src="\/films\/course-v1\/rain)/, '<p>The course is not open yet. The first page is there tonight, free.</p><div class="row"><a class="btn" href="/course?utm_source=website&utm_medium=front">See the course</a></div></div>']]);
  page('home', [[/<span id="early">[\s\S]*?<\/span>/, 'Not open yet. See what you will learn.'], [/<script>if \(Date\.now\(\) >= Date\.UTC\(2027, 0, 1, 8\)\) document\.getElementById\("early"\)[^<]*<\/script>/, '']]);
  page('help', [[/The Welcome and Lesson One open on Friday 1 January[^<]*/, 'The course is not open yet. Graham still has to record the first lessons. The day will stand on the course page when they are ready.']]);
  page('next', [[/The course: a welcome and fourteen lessons, from 1 January\. Each ends with one thing to do that week\. <span data-price>[^<]*<\/span>/, 'The course: a welcome and fourteen lessons. Each ends with one thing to do that week. It is not open yet, but the first page is free.']]);
  page('the-app', [['You can also buy <a href="/course', 'See <a href="/course'], ['the course</a>, and wear “Jesus', 'the course that is coming</a>, and wear “Jesus']]);
  page('audiobook', [['<p>There is also a course: fourteen', '<p>A course is coming too: fourteen']]);
  console.log('Course: closed. ' + done.length + ' other pages say so.'); if (open.length) console.error('COURSE CLOSED, look at these by hand: ' + open.join(' | '));
}
