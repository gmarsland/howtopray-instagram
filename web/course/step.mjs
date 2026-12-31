// Builds /course and /course/watch from their parts, and puts the functions, the webhook's road and the site map in place.
import { readFileSync, writeFileSync, mkdirSync, renameSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const here = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const stop = (why) => { console.error('Course: ' + why); process.exit(1); };
const put = (t, mark, v) => { if (t.split(mark).length !== 2) stop('expected one ' + mark); return t.replace(mark, () => v); };
const SITE = process.env.SITE_DIR || 'public', ROOT = process.env.ROOT_DIR || '.';

const STEPS = [
  ['Welcome', 'The Key to Prayer', 'Pick a moment each morning, and ask a friend to join you.', 'An open Bible with a key on it.'],
  ['Lesson 1', 'The God Who Heals', 'Pray out loud, by name, for one person who is sick.', 'A branch falls into water and rings spread out.'],
  ['Lesson 2', 'By His Stripes', 'Begin every prayer with thanks for the cross.', 'An empty cross at sunrise.'],
  ['Lesson 3', 'Lay Hands on the Sick', 'Ask one person, “Can I pray for you?”', 'Two open hands.'],
  ['Lesson 4', 'He Sent His Word', 'Start a notebook of promises, with one promise.', 'An open Bible with light coming from it.'],
  ['Lesson 5', 'Ask', 'Just before amen, check: did I ask?', 'A hand knocks on a door.'],
  ['Lesson 6', 'Expectation', 'After you pray, ask, “How is it now?”', 'A man leaps with his arms up.'],
  ['Lesson 7', 'No Doubt', 'Read the decision card each morning.', 'A rock stands in the waves.'],
  ['Lesson 8', 'Do Not Let Me Be Put to Shame', 'Pray for someone, even though you feel afraid.', 'An oil lamp on its stand.'],
  ['Lesson 9', 'In the Name of Jesus Christ of Nazareth', 'Ask, then speak, then say one sentence about Jesus.', 'A king’s ring on a cushion.'],
  ['Lesson 10', 'Moved with Compassion', 'Send someone the words, “I am still praying for you.”', 'A shepherd’s staff against a stone wall.'],
  ['Lesson 11', 'How to Pray for the Sick', 'Use all nine steps once.', 'Two people pray side by side.'],
  ['Lesson 12', 'What I Have Seen', 'Write down one testimony, and tell it.', 'A pen, ink and a page.'],
  ['Lesson 13', 'When You Do Not See It Yet', 'Go back to someone, and offer to pray again.', 'A lamp burns beside a window at night.'],
  ['Lesson 14', 'Go', 'Find a prayer partner, and pray together each week.', 'Two people set out on a road to a town.'],
];
const DAYS = ['1 January', '8 January', '15 January', '22 January', '29 January', '5 February', '12 February', '19 February'];
const art = (n) => `/films/course-v1/l${n || 'w'}.webp`;
// The films of the windows, as they come: { "0": { "f": "c00-v1", "alt": "what the last picture shows" } }. Without one, the window shows its drawing.
const FILMS = JSON.parse(here('./films.json')), film = (n) => `/films/course-v1/${FILMS[n].f}`;
for (const [n, f] of Object.entries(FILMS)) if (!STEPS[n] || !/^c\d\d-v\d+$/.test(f.f) || !f.alt || /["<>]/.test(f.alt)) stop('the film of window ' + n + ' is not right');
const glass = (n, title, alt) => FILMS[n]
  ? `<button class="pane" type="button" data-film="${film(n)}" aria-label="See the window of ${title}, large"><span class="g"><img class="full" src="${film(n)}.webp" alt="" loading="lazy"></span><span class="f"></span><b></b><b></b></button><span class="heard">${FILMS[n].alt}</span>`
  : `<span class="pane"><span class="g"><img src="${art(n)}" alt="${alt}" loading="lazy"></span><span class="f"></span><b></b><b></b></span>`;
const weeks = `<ol class="weeks">${DAYS.map((d, w) => `<li class="week"><h3>Friday ${d}</h3><ul>${STEPS.map((s, n) => [s, n]).slice(w * 2, w * 2 + 2).map(([[no, title, step, alt], n]) =>
  `<li>${glass(n, title, alt)}<h4><small>${no}</small>${title}</h4><p>${step}</p></li>`).join('')}</ul></li>`).join('')}</ol>${Object.keys(FILMS).length ? `
<dialog id="big" aria-labelledby="bigt"><div class="show"><video muted playsinline preload="none" aria-hidden="true"></video></div><div class="tell"><p id="bigt"></p><p id="bigs"></p><div class="go"><button type="button" class="btn" id="bign">Next window</button><button type="button" class="btn line" id="bigc">Close</button></div></div></dialog>` : ''}`;

const emblem = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></svg>';
const footer = `<footer><div class="wrap"><p class="glory">Jesus is the healer.</p>
<p>This site and the course are not medical advice. Please keep seeing your doctor and following any treatment you have been prescribed. In an emergency, call emergency services first.</p>
<nav aria-label="Footer"><a href="/">Home</a><a href="/pray">Free prayer</a><a href="/#book">The book</a><a href="/audiobook">The audiobook</a><a href="/podcast">The podcast</a><a href="/church">For churches</a><a href="https://jesusisthehealer.shop/?utm_source=book-site&amp;utm_medium=course">The shop</a><a href="/privacy">Privacy</a></nav>
<p>The people and places in the moving pictures on this page are made with AI.</p>
<p>© 2026 Graham Marsland. Run by Infinite Intelligence Pty Ltd, Australia. Scripture quotations from the Berean Standard Bible.</p></div></footer>`;

// The 90 second film: { "tall": "learner-tall-v1", "wide": "learner-wide-v1", "words": "learner-v1" }. Without it, the hall with the fawn stands in its place.
const F = JSON.parse(here('./film.json')), on = '/films/course-v1/', hall = here('./hall.html'), arrow = '<svg viewBox="0 0 24 24" width="18" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>';
const watch90 = F.tall ? `<button type="button" class="btn watch" data-reel="top">${arrow}<span><i>Watch the </i><b>film</b><i>, 90 seconds</i></span></button>` : '';
const film90 = F.tall ? `<section id="film"><div class="wrap"><h2>Everybody is a learner</h2>
  <button type="button" class="door" data-reel="door"><picture><source media="(min-width:700px)" srcset="${on}${F.wide}.webp"><img src="${on}${F.tall}.webp" alt="" width="720" height="1280" loading="lazy"></picture><span>${arrow}Watch, 90 seconds</span></button></div></section>
` : hall;
const reel = F.tall ? `<div id="reel" role="dialog" aria-modal="true" aria-label="The film of the course" data-tall="${on}${F.tall}" data-wide="${on}${F.wide}" data-words="${on}${F.words}.vtt" hidden><video playsinline controls preload="none"></video><button type="button" id="unreel" aria-label="Close the film"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
` : '';

const common = here('./common.css');
let page = here('./page.html');
for (const [m, v] of [['/*COMMON*/', common], ['<!--EMBLEM-->', emblem], ['<!--WEEKS-->', weeks], ['<!--FOOTER-->', (F.tall ? footer.replace('on this page are made with AI.', 'on this page are made with AI, and so are the voices in the film.') : footer) + '\n' + reel], ['<!--WATCH-->', watch90], ['<!--FILM-->\n', film90], ['<!--HALL-->\n', F.tall ? hall : ''], ['/*SCRIPT*/', here('./page.js')]]) page = put(page, m, v);
// The sale is closed: the course page says so now, and the other pages after the last step of the website.
if (process.env.COURSE_SALE === 'off') { const { closeCourse, closeOthers } = await import('./closed.mjs'); page = closeCourse(page, stop); if (!process.env.PAGES_ONLY) process.once('exit', (code) => code || closeOthers(SITE)); }
writeFileSync(SITE + '/course.html', page);
let watch = here('./watch.html');
for (const [m, v] of [['/*COMMON*/', common], ['<!--EMBLEM-->', emblem], ['<!--FOOTER-->', footer.replace(/<p>The people and places.*?<\/p>\n/, '')], ['/*STEPS*/', JSON.stringify(STEPS.map(([, , s, a]) => [s, a]))], ['/*SCRIPT*/', here('./watch.js')]]) watch = put(watch, m, v);
mkdirSync(SITE + '/course', { recursive: true });
writeFileSync(SITE + '/course/watch.html', watch);

// Stripe tells one address about every sale. A course goes to its own step; everything else goes on exactly as before.
if (process.env.PAGES_ONLY) { console.log('Course: pages only'); } else {
  const hook = ROOT + '/api/audiobook/webhook.js';
  let w = readFileSync(hook, 'utf8');
  w = put(w, "import { POST as audiobook } from '../../lib/hooks/audiobook.js';", "import { POST as audiobook } from '../../lib/hooks/audiobook.js';\nimport { isCourse, isPaid, sendLink } from '../../lib/course.js';");
  w = put(w, '  if (!isPack(event?.data?.object)) return audiobook(request);', `  if (isCourse(event?.data?.object)) {
    if (!verifyWebhook(raw, request.headers.get('stripe-signature'), process.env.STRIPE_WEBHOOK_SECRET)) return json({ ok: false }, 400);
    if (!PAID.includes(event.type) || !isPaid(event.data.object)) return json({ ok: true, ignored: event.type });
    const sent = await sendLink(event.data.object, siteOrigin(request));
    return json({ ok: sent }, sent ? 200 : 503); // 503 asks Stripe to send this again
  }
  if (!isPack(event?.data?.object)) return audiobook(request);`);
  writeFileSync(hook, w);
  const map = SITE + '/sitemap.xml';
  let m = readFileSync(map, 'utf8');
  if (!m.includes('/course<')) m = put(m, '</urlset>', '  <url><loc>https://howtoprayforthesickandexpectamiracle.com/course</loc></url>\n</urlset>');
  writeFileSync(map, m);
  // The privacy page names people who buy the course, beside those who buy the audiobook.
  const priv = SITE + '/privacy.html';
  let pv = readFileSync(priv, 'utf8');
  for (const [from, to] of [['If you buy the audiobook: your', 'If you buy the audiobook or the course: your'], ['To send you the audiobook you bought,', 'To send you the audiobook or the course you bought,'], ['this site and the audiobook files are hosted', 'this site, the audiobook files and the lessons of the course are hosted'], ['Last updated 23 December 2026', 'Last updated 24 December 2026']])
    if (pv.includes(from)) pv = pv.replace(from, to); else if (!pv.includes(to)) console.error('Course: the privacy page has other words now, look at: ' + to);
  writeFileSync(priv, pv);
  console.log('Course: the page, the watch page, the pay page and the emails are in place.');

  // Somebody who has just asked for the free audiobook sees the course too: one line below the player, and one at the end of the first email.
  // The line below the player shows itself only when the server says that the course is on sale, and at which price.
  const player = SITE + '/audiobook/listen.html', before = '<p>Would you like a copy to underline, or to give to a friend?';
  writeFileSync(player, put(put(readFileSync(player, 'utf8'), before, `<p id="learn" hidden>Would you like to be shown how? <span></span> <b><a href="/course?utm_source=listen">See the course.</a></b></p>\n      ` + before), '</body>', `<style>.more a{overflow-wrap:anywhere}</style>\n<script>${here('./listen.js')}</script>\n</body>`));
  // The page after the sign-up (/free, for somebody who has signed up) asks the same, below the player and above the seven days.
  const thanks = SITE + '/free.html', seven = '<section class="band mist"><div class="wrap narrow stack-lg">';
  writeFileSync(thanks, put(put(readFileSync(thanks, 'utf8'), seven, `<section class="band" id="learn" data-signed hidden><div class="wrap narrow center stack">
  <h2>Would you like to be shown how?</h2>
  <p class="lede"><span></span></p>
  <p><a class="btn navy" href="/course?utm_source=free&amp;utm_content=after-signup">See the course</a> <a class="btn line" href="/course/sheets/sheet-1-a4.pdf">Print one free page</a></p>
</div></section>

` + seven), '</body>', `<script>${here('./listen.js')}</script>\n</body>`));
  renameSync(ROOT + '/lib/gift.js', ROOT + '/lib/gift-before-course.js');
  writeFileSync(ROOT + '/lib/gift.js', here('./gift.js'));
  // Each sign-up form says what the emails tell about. The course belongs in that line.
  let forms = 0;
  for (const f of readdirSync(SITE, { recursive: true })) if (String(f).endsWith('.html')) {
    const p = SITE + '/' + f, t = readFileSync(p, 'utf8'), n = t.replaceAll('about the printed book and the shop.', 'about the printed book, the course and the shop.');
    if (n !== t) { writeFileSync(p, n); forms++; }
  }
  if (forms < 20) stop('the line under the sign-up form was found on ' + forms + ' pages only');
  // The email is read here before it can be sent. The text goes to the build log.
  const key = process.env.STRIPE_SECRET_KEY; process.env.STRIPE_SECRET_KEY = key || 'for-the-check-only';
  const { giftEmail } = await import(new URL('file://' + process.cwd() + '/' + ROOT + '/lib/gift.js?course').href), sample = giftEmail({ firstName: 'Reader', listenUrl: 'https://example.com/listen', origin: 'https://example.com', unsubscribeUrl: 'https://example.com/off' });
  if (!key) delete process.env.STRIPE_SECRET_KEY;
  const seen = [sample.html, sample.text].map((x) => x.split('/course?utm_source=gift-email').length - 1).join();
  if (seen !== '1,1' && process.env.COURSE_SALE !== 'off') stop('the first email has the course ' + seen + ' times');
  console.log('Course: the player, the first email and ' + forms + ' sign-up forms name it. The end of that email: ' + sample.text.slice(sample.text.indexOf('Jesus is the healer.')).replace(/\n+/g, ' | '));
}
