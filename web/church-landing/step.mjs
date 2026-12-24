// 24 December 2026: /church sells the app on one page. A church in Australia, New Zealand or the United States finds its price and orders its year on /church/order.
// It changes the middle of /church only; the header and the footer stay as they are.
// Runs last, on the finished files. The build stops if something it needs is not there.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { priceFor, money } from '../lib/church-order.js';
import { TERMS } from '../lib/church-terms.js';
import { SCENES, FILES, SCREEN, screenFile } from './church-landing-names.mjs';
const ROOT = process.env.SITE_DIR || 'public';
const fail = (m) => { console.error('Church landing: ' + m); process.exit(1); };
const once = (text, from, to) => { if (text.split(from).length !== 2) fail('expected once: ' + String(from).slice(0, 70)); return text.replace(from, () => to); };

export default function (get) {
  let page = readFileSync(`${ROOT}/church.html`, 'utf8');
  const tell = page.match(/  <form class="signup light" id="tell"[\s\S]*?<\/form>/);
  if (!tell) fail('the form that tells people when it opens is not on /church');

  const rows = [25, 50, 100, 250, 500, 1000].map((n) => {
    const [au, nz, us] = ['au', 'nz', 'us'].map((c) => priceFor(c, n)), gst = `(${money('au', au.total)} with GST)`;
    return `    <tr><th scope="row">${n.toLocaleString('en-US')} people</th><td><span data-for="au"><b>${money('au', au.net)}</b> ${gst}</span><span data-for="nz" hidden><b>${money('nz', nz.net)}</b></span><span data-for="us" hidden><b>${money('us', us.net)}</b></span></td></tr>`;
  });
  // A church of 100 seen from above: ten curved rows. Lois sits in the sixth. The lights come on outwards from her.
  const seats = [];
  for (let row = 0; row < 10; row++) {
    const many = [6, 7, 8, 9, 10, 11, 12, 12, 12, 13][row], r = 92 + row * 27, wide = 0.98 - row * 0.012;
    for (let i = 0; i < many; i++) { const a = Math.PI / 2 + wide * ((i / (many - 1)) * 2 - 1); seats.push({ x: 270 - Math.cos(a) * r, y: 8 + Math.sin(a) * r }); }
  }
  if (seats.length !== 100) fail('the church has ' + seats.length + ' people');
  const lois = seats.splice(6 + 7 + 8 + 9 + 10 + 3, 1)[0], at = (p) => `cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}"`;
  // You are the light at the back. Then the rest, from Lois outwards, a little uneven, as people are.
  const you = seats.pop(), far = (p, i) => Math.hypot(p.x - lois.x, p.y - lois.y) + ((i * 37) % 23) * 4;
  const order = [you, ...seats.map((p, i) => ({ ...p, d: far(p, i) })).sort((a, b) => a.d - b.d)];
  const wings = '<path d="M0 -20c-3 0 -5 2 -5 5 0 2 1 4 2 5 -5 3 -6 12 -7 34 6 3 14 3 20 0 -1 -22 -2 -31 -7 -34 1 -1 2 -3 2 -5 0 -3 -2 -5 -5 -5z"/><path d="M-5 -6c-12 -14 -24 -20 -34 -20 3 16 10 30 30 34z"/><path d="M5 -6c12 -14 24 -20 34 -20 -3 16 -10 30 -30 34z"/>';
  const church = `<svg viewBox="0 0 540 352" role="img" aria-label="A church of 100 people seen from above, as small lights in curved rows. One light is gold."><defs><radialGradient id="g"><stop offset="0" stop-color="#d6b668" stop-opacity=".5"/><stop offset="1" stop-color="#d6b668" stop-opacity="0"/></radialGradient><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2"/></filter></defs><ellipse class="glow" cx="270" cy="190" rx="266" ry="160" fill="url(#g)"/><g fill="none" stroke="#d6b668" stroke-width="1.8" stroke-linecap="round" transform="translate(238 6)"><circle cx="32" cy="32" r="13"/><path d="M32 24v16M27 29h10"/><path stroke-width="1.3" d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></g><g class="lv-near" transform="translate(${lois.x.toFixed(1)} ${(lois.y - 20).toFixed(1)}) scale(1.25)"><g filter="url(#soft)" fill="#f5e6bd">${wings}</g></g>${order.map((p, i) => `<circle class="p${i % 23 === 7 ? ' stir' : ''}" ${at(p)} r="7"/>`).join('')}<circle class="halo" ${at(lois)} r="13"/><circle class="lois" ${at(lois)} r="8.5"/><circle class="lv-hurry" cx="0" cy="0" r="2.6"/></svg>`;
  // Everyone else: small lights along the edge of the world at night, coming on one after another.
  let turn = 7; const any = () => (turn = (turn * 16807) % 2147483647) / 2147483647;
  const world = (x) => 96 + ((x - 600) / 600) ** 2 * 62, towns = [];
  for (let i = 0; i < 118; i++) { const x = 8 + any() * 1184; towns.push([x, world(x) + 6 + any() ** 1.7 * 74, 1.1 + any() * 1.7]); }
  const stars = [];
  for (let i = 0; i < 70; i++) { const x = 8 + any() * 1184, y = 4 + any() * (world(x) - 14); if (Math.hypot(x - 790, (y - 50) * 1.3) > 46) stars.push([x, y, 0.6 + any() * 0.7]); }
  for (const [x, y] of [[0, -22], [-2, -11], [4, -10], [-3, 4], [6, 6], [-5, 18], [9, 19], [-14, -13], [-24, -20], [-19, -6], [16, -12], [27, -16], [20, -4]]) stars.push([790 + x * 0.98 - y * 0.2, 50 + y * 0.98 + x * 0.2, 0.75 + any() * 0.4]);
  const dot = ([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" style="--d:${(any() * 9).toFixed(1)}s"/>`;
  const night = `<svg class="far" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 158Q600 34 1200 158" fill="none" stroke="#d6b668" stroke-opacity=".28"/><g>${stars.map(dot).join('')}</g>${towns.map(dot).join('')}</svg>`;
  // The church film goes under the first screen once files/film.json is there: { "mp4", "poster", "says", "words": [...] }, with files/church-film.mp4 and .webp.
  const f = get('files/film.json'), film = f ? JSON.parse(f) : null;
  if (!film) console.log('Church landing: the film is not here, so /church opens with the scenes and no Play button.');
  const shown = `<section class="begin" id="film"><div class="stage" data-film>
  <div class="scene" aria-hidden="true"><picture><source media="(min-width: 60rem)" srcset="/church/app/scenes/first-wide.webp"><img src="/church/app/scenes/first-tall.webp" width="608" height="1000" alt="" fetchpriority="high"></picture><video muted loop playsinline preload="none" tabindex="-1" data-src="/church/app/scenes/first-tall.mp4" data-wide="/church/app/scenes/first-wide.mp4"></video></div>
  <div class="title"><h1>Someone in your church is sick tonight.</h1>
    <p class="acts">${film ? '<button type="button" class="btn play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg><span data-play>Play the film</span></button>' : ''}<a class="down" href="#see">${film ? '93 seconds, with sound. <span>Or go in now</span>' : '<span>Go in</span>'}</a></p></div>
  ${film ? `<div class="movie" hidden><canvas width="48" height="27" aria-hidden="true"></canvas><video controls playsinline preload="none" width="720" height="1280" poster="${film.poster}" src="${film.mp4}" aria-label="${film.says}"></video><button type="button" class="shut" aria-label="Close the film"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>` : ''}
  <button type="button" class="hold" data-hold aria-pressed="false" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path class="ii" d="M8 5v14M16 5v14"/><path class="go" d="M8 5l11 7-11 7z"/></svg><span class="vh">Pause the moving pictures</span></button>
</div>${film ? `<details class="words"><summary>Read the words of the film</summary><p>${film.words.join('<br>')}</p></details>` : ''}</section>`;
  // Thirteen films for a church's own screen, free (Graham, 25 December 2026: "Yes, put them on the page"). Nothing loads until somebody presses.
  const say = (t) => t.replace(/&/g, '&amp;').replace(/'/g, '’'), lines = JSON.parse(get('files/screen.json')), reels = '/church/app/screen/';
  if (lines.length !== SCREEN.length || lines.some((l) => !SCREEN.includes(l[4]))) fail('the films for the screen and their words do not agree');
  const card = ([, asks, answers, when, slug]) => `<li><h3>${say(asks)}</h3>
      <div class="reel"><img src="${reels}${slug}.webp" width="720" height="405" alt="The last picture says: ${say(answers)}" loading="lazy"><button type="button" class="run" data-run="${reels}${slug}-small.mp4"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg><span class="vh">Play “${say(asks)}”, seven seconds, with sound</span></button></div>
      <p>${say(when)}</p><p><a class="btn line" href="${reels}${screenFile(slug)}" download>Download<span class="vh"> “${say(asks)}”, ${(get('files/screen/' + screenFile(slug)).length / 1e6).toFixed(0)} MB</span></a></p></li>`;
  const films = `<section class="night screens" id="screen" aria-labelledby="screen-h"><div class="wrap"><h2 id="screen-h">Seven seconds, and the room wakes up.</h2>
    <p class="what">Thirteen short films for the screen in your church. They are free. Download them, and show them this Sunday.</p></div>
    <ul class="rail" tabindex="0" aria-label="Thirteen films">${lines.map(card).join('\n    ')}</ul>
    <div class="wrap"><p class="acts mid"><button type="button" class="btn line back" data-move="-1" aria-label="The films before" hidden>←</button><button type="button" class="btn line on" data-move="1" aria-label="The next films" hidden>→</button><a class="btn" href="${reels}all-thirteen-in-a-row.mp4" download>Download all thirteen in one film</a></p>
    <p class="small quiet">${(get('files/screen/all-thirteen-in-a-row.mp4').length / 1e6).toFixed(0)} MB, 92 seconds. You do not need to give an email address. The people are made up, and the pictures were made with artificial intelligence.</p></div></section>`;
  let main = get('files/main.html').toString();
  for (const [mark, to] of [['<!--SIZES-->', rows.join('\n')], ['<!--TELL-->', tell[0]], ['<!--FILM-->', shown], ['<!--FILMS-->', films]]) main = once(main, mark, to);

  const begin = page.indexOf('<main id="main">'), end = page.indexOf('</main>');
  if (begin < 0 || end < begin) fail('the middle of /church was not found');
  page = page.slice(0, begin) + '<main id="main">\n' + main + '\n' + page.slice(end);
  page = once(page, '</style>', get('files/church.css') + '</style>');

  const title = 'Someone in your church is sick tonight';
  const words = 'Give them a place where they can ask, and the whole church can pray. With the book and the course for every person. See your church’s order.';
  const set = (re, to) => { if ((page.match(re) || []).length !== 1) fail('expected once: ' + re); page = page.replace(re, () => to); };
  set(/<title>[^<]*<\/title>/g, `<title>${title}</title>`);
  set(/<meta name="description" content="[^"]*">/g, `<meta name="description" content="${words}">`);
  set(/<meta property="og:title" content="[^"]*">/g, `<meta property="og:title" content="${title}">`);
  set(/<meta property="og:description" content="[^"]*">/g, `<meta property="og:description" content="${words}">`);
  set(/<meta property="og:image" content="[^"]*">/g, '<meta property="og:image" content="https://howtoprayforthesickandexpectamiracle.com/church/app/link-2.jpg">');
  set(/<meta property="og:image:alt" content="[^"]*">/g, `<meta property="og:image:alt" content="${title}.">`);
  for (const id of ['see', 'app', 'gets', 'course', 'price', 'yes', 'book', 'reserve', 'tell']) if (page.split(`id="${id}"`).length !== 2) fail('expected once on /church: ' + id);
  if (/<!--|Twelve Pack|pay nothing, ever|donat/i.test(main)) fail('a word that should not be there is on /church');
  writeFileSync(`${ROOT}/church.html`, page);

  // The page a church's people open for the book and the course. It has the same head, header and footer as /church.
  const lessons = main.match(/ *<ol class="lessons"[\s\S]*?<\/ol>/);
  if (!lessons) fail('the lessons are not on /church');
  let gift = get('files/gift.html').toString();
  for (const [mark, to] of [['<!--CHURCH-->', church.replace('A church of 100 people seen from above, as small lights in curved rows. One light is gold.', 'A church of 100 people seen from above, as small lights in curved rows. One light is gold, and it is you.')], ['<!--LESSONS-->', lessons[0]], ['<!--FAR-->', night]]) gift = once(gift, mark, to);
  let own = page.slice(0, page.indexOf('<main id="main">')) + '<main id="main">\n' + gift + '\n' + page.slice(page.indexOf('</main>'));
  const change = (re, to) => { if ((own.match(re) || []).length !== 1) fail('expected once for /church/gift: ' + re); own = own.replace(re, () => to); };
  change(/<title>[^<]*<\/title>/g, '<title>For you, from your church</title>\n<meta name="robots" content="noindex">');
  change(/<meta name="description" content="[^"]*">/g, '<meta name="description" content="The book and the course on praying for the sick, from your church.">');
  change(/<link rel="canonical" href="[^"]*">\n/g, '');
  change(/<meta property="og:url" content="[^"]*">/g, '<meta property="og:url" content="https://howtoprayforthesickandexpectamiracle.com/church/gift">');
  change(/<meta property="og:title" content="[^"]*">/g, '<meta property="og:title" content="For you, from your church">');
  change(/<meta property="og:description" content="[^"]*">/g, '<meta property="og:description" content="The book and the course on praying for the sick.">');
  mkdirSync(`${ROOT}/church`, { recursive: true });
  writeFileSync(`${ROOT}/church/gift.html`, own);

  // The order: the same head, header and foot, its own middle. The words of the terms come from the same file as the letter that holds them.
  const plain = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const terms = TERMS.map(([h, lines], i) => `<h3>${i + 1}. ${plain(h)}</h3><ul>${lines.map((l) => `<li>${plain(l)}</li>`).join('')}</ul>`).join('\n');
  let orderPage = page.slice(0, page.indexOf('<main id="main">')) + '<main id="main">\n' + once(get('files/order.html').toString(), '<!--TERMS-->', terms) + '\n' + page.slice(page.indexOf('</main>'));
  const alter = (re, to) => { if ((orderPage.match(re) || []).length !== 1) fail('expected once for /church/order: ' + re); orderPage = orderPage.replace(re, () => to); };
  alter(/<title>[^<]*<\/title>/g, '<title>Your church’s order</title>\n<meta name="robots" content="noindex">');
  alter(/<meta name="description" content="[^"]*">/g, '<meta name="description" content="A year for your church: what is ready, what is not open yet, the price and the terms.">');
  alter(/<link rel="canonical" href="[^"]*">\n/g, '');
  alter(/<meta property="og:url" content="[^"]*">/g, '<meta property="og:url" content="https://howtoprayforthesickandexpectamiracle.com/church/order">');
  alter(/<meta property="og:title" content="[^"]*">/g, '<meta property="og:title" content="A year for your church">');
  alter(/<meta property="og:description" content="[^"]*">/g, '<meta property="og:description" content="What is ready, what is not open yet, the price and the terms.">');
  alter(/<\/style>/g, get('files/order.css') + '</style>');
  writeFileSync(`${ROOT}/church/order.html`, orderPage);

  // One page to print for a leaders' meeting. Price, name and size are filled in by the visitor's own browser.
  let print = page.slice(0, page.indexOf('<main id="main">')) + '<main id="main">\n' + get('files/leaders.html') + page.slice(page.indexOf('</main>'));
  const turnTo = (re, to) => { if ((print.match(re) || []).length !== 1) fail('expected once for /church/leaders: ' + re); print = print.replace(re, () => to); };
  turnTo(/<title>[^<]*<\/title>/g, '<title>One page for your leaders</title>\n<meta name="robots" content="noindex">');
  turnTo(/<meta name="description" content="[^"]*">/g, '<meta name="description" content="A year of learning to pray for the sick, on one page for a leaders’ meeting: what a church receives, the price, and what is not known yet.">');
  turnTo(/<link rel="canonical" href="[^"]*">\n/g, '');
  turnTo(/<meta property="og:url" content="[^"]*">/g, '<meta property="og:url" content="https://howtoprayforthesickandexpectamiracle.com/church/leaders">');
  turnTo(/<meta property="og:title" content="[^"]*">/g, '<meta property="og:title" content="One page for your leaders">');
  turnTo(/<meta property="og:description" content="[^"]*">/g, '<meta property="og:description" content="What a church receives, the price, and what is not known yet.">');
  turnTo(/<\/style>/g, get('files/leaders.css') + '</style>');
  writeFileSync(`${ROOT}/church/leaders.html`, print);

  mkdirSync(`${ROOT}/church/app/scenes`, { recursive: true }); mkdirSync(`${ROOT}/church/app/screen`, { recursive: true });
  for (const f of [...FILES, ...SCENES.map((f) => 'scenes/' + f)]) writeFileSync(`${ROOT}/church/app/${f}`, get('files/' + f));
  if (film) for (const [f, to] of [['church-film.mp4', film.mp4], ['church-film.webp', film.poster]]) writeFileSync(ROOT + to, get('files/' + f)); // a new cut gets a new name, so that nobody is shown the old one

  // The kit: one page for the people in the seats, the page of Lesson Three, free (25 December 2026).
  if (existsSync(`${ROOT}/church/kit.html`)) {
    let kit = readFileSync(`${ROOT}/church/kit.html`, 'utf8');
    kit = once(kit, '  <p>Then send this to your group’s chat:</p>', `  <p>There is one page for everybody. Print it, or put it in your group’s chat. It is for adults who are willing.</p>
  <p><a class="btn line" href="/church/app/pray-for-someone-a4.pdf" download="lay-hands-on-the-sick.pdf">The page, A4</a> <a class="btn line" href="/church/app/pray-for-someone-letter.pdf" download="lay-hands-on-the-sick-letter.pdf">The page, US Letter</a></p>
  <p>Then send this to your group’s chat:</p>`);
    kit = once(kit, 'You can also print them, or save them as a file.</p>', 'You can also print them, or save them as a file.</p>\n  <p>For the minute before you begin, there are <a href="/church#screen">thirteen short films for the screen</a>. They are free too.</p>');
    writeFileSync(`${ROOT}/church/kit.html`, kit);
  }

  // The forty days page opens from a link in an email. Somebody who comes without the link still has a next step.
  if (existsSync(`${ROOT}/church/yours.html`)) {
    let yours = readFileSync(`${ROOT}/church/yours.html`, 'utf8');
    yours = once(yours, 'aria-live="polite">Opening your pack…</p>', 'aria-live="polite">Opening your pack…</p>\n  <p class="lost">No link? <a href="/church/kit">The free kit</a> is open to every church.</p>');
    yours = once(yours, '</head>', '<style>.pagehead:has(+ #open:not([hidden])) .lost { display: none; }</style></head>');
    writeFileSync(`${ROOT}/church/yours.html`, yours);
  }

  // The slides: a title for people who hear the page, and a list that fits a phone with large letters.
  if (existsSync(`${ROOT}/church/slides.html`)) {
    let slides = readFileSync(`${ROOT}/church/slides.html`, 'utf8');
    if (!/<h1[ >]/.test(slides)) {
      slides = once(slides, '<nav class="bar" aria-label="Slides">', '<nav class="bar" aria-label="Slides"><h1 style="position:absolute;clip:rect(0 0 0 0);margin:0">Church slides</h1>');
      slides = once(slides, '</style>', '.bar label{min-width:0;max-width:100%}</style>');
      // Which slide this is, in words, and a swipe on a phone.
      slides = once(slides, '<button id="next" type="button">', '<span id="at" role="status" style="align-self:center;color:#f5f0e4"></span><button id="next" type="button">');
      slides = once(slides, "try{history.replaceState(null,'','#'+(i+1));}catch(e){}}", "try{history.replaceState(null,'','#'+(i+1));}catch(e){}document.getElementById('at').textContent=(i+1)+' of '+s.length;}");
      slides = once(slides, "addEventListener('keydown',", "var x0=null;addEventListener('touchstart',function(e){x0=e.touches.length===1&&e.target.closest('.room')?e.touches[0].clientX:null;},{passive:true});addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>40)show(i+(d<0?1:-1));},{passive:true});\naddEventListener('keydown',");
      writeFileSync(`${ROOT}/church/slides.html`, slides);
    }
  }

  let privacy = readFileSync(`${ROOT}/privacy.html`, 'utf8');
  const forty = privacy.match(/ *<li>If you join the forty days of prayer:[^\n]*\n/);
  if (!forty) fail('/privacy has no line about the forty days');
  privacy = once(privacy, forty[0], forty[0] + '    <li>If you write to us for a church, or your church pays for its year: your name, your email address, the name, town and size of your church, and its invoices. We use these only for your church’s year. Our payment service, Stripe, receives them too, to send the invoice and take the payment. If your church sends us the mobile numbers of adults who have said yes to being invited to the app, we put those numbers on the app’s list, and we delete the message within 14 days.</li>\n');
  writeFileSync(`${ROOT}/privacy.html`, privacy);

  // Stripe tells one address about every payment. A church's year goes to its own step there; everything else goes on as before.
  const hook = `${process.env.ROOT_DIR || '.'}/api/audiobook/webhook.js`;
  let w = readFileSync(hook, 'utf8');
  const from = "import { POST as audiobook } from '../../lib/hooks/audiobook.js';", other = '  if (!isPack(event?.data?.object)) return audiobook(request);';
  w = once(w, from, from + "\nimport { churchPaid, isChurchYear } from '../../lib/church-order.js';");
  w = once(w, other, `  if (isChurchYear(event?.data?.object)) {
    if (!verifyWebhook(raw, request.headers.get('stripe-signature'), process.env.STRIPE_WEBHOOK_SECRET)) return json({ ok: false }, 400);
    if (!PAID.includes(event.type)) return json({ ok: true, ignored: event.type });
    const sent = await churchPaid(event.data.object.id, siteOrigin(request));
    return json({ ok: sent }, sent ? 200 : 503); // 503 asks Stripe to send this again
  }
` + other);
  writeFileSync(hook, w);
  console.log('Church landing: /church sells the year, and a church can order it on /church/order.');
}
