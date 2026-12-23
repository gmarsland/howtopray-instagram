// Makes the pack's print files, with an empty place wherever the church's name goes. The page /church/yours fills the places in the browser.
//   npm i @fontsource/gelasio @fontsource/carlito qrcode-generator   (once, in a folder given as MODULES)
//   MODULES=/tmp/pk/node_modules node make/build.mjs                 -> files/*.pdf, files/places.json, files/days.json
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { days, guides, slides, CARE, SITE } from './words.mjs';

const M = process.env.MODULES;
const qrcode = createRequire(M + '/')('qrcode-generator');
const out = new URL('../files/', import.meta.url);
mkdirSync(out, { recursive: true });

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const curl = (s) => s.replace(/(^|[\s(“])"/g, '$1“').replace(/"/g, '”').replace(/'/g, '’');
const t = (s) => esc(curl(s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const font = (family, w, st) => `@font-face{font-family:${family};font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${readFileSync(`${M}/@fontsource/${family.toLowerCase()}/files/${family.toLowerCase()}-latin-${w}-${st}.woff2`).toString('base64')})}`;
const FONTS = ['Gelasio', 'Carlito'].flatMap((f) => [font(f, 400, 'normal'), font(f, 700, 'normal'), font(f, 400, 'italic')]).join('');
const SUN = `<svg class="sun" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="32" cy="32" r="15"/><path d="M32 23v18M26 29h12"/>${[...Array(12)].map((_, i) => { const a = i * Math.PI / 6, x = (r) => (32 + r * Math.cos(a)).toFixed(2) + ' ' + (32 + r * Math.sin(a)).toFixed(2); return `<path d="M${x(20)}L${x(i % 3 ? 24 : 27)}"/>`; }).join('')}</svg>`;
const qr = (url, dark) => { const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path fill="${dark}" d="${d}"/></svg>`; };
// the empty place for the name: how large, which colour, which letters
const name = (size, color, face = 'serif', align = 'center', tall = 1.25) => `<div class="nm" data-size="${size}" data-color="${color}" data-face="${face}" data-align="${align}" style="height:${Math.round(size * tall)}px"></div>`;

const MADE = 'Drafted with the help of artificial intelligence. Scripture from the Berean Standard Bible.';
const BASE = `${FONTS}*{box-sizing:border-box}html,body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}p,h1,h2,h3,ul,ol{margin:0}.nm{width:100%}`;

// ---- slides, 16 by 9 ----
const SLIDE = `${BASE}@page{size:1280px 720px;margin:0}
section{width:1280px;height:720px;background:#13233f;color:#f5f0e4;font-family:Carlito;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:58px 110px 100px;gap:18px;break-after:page;overflow:hidden}
section::before{content:'';position:absolute;inset:26px;border:2px solid #d6b668}
.sun{width:92px;color:#d6b668}.title .sun{width:150px}p{text-wrap:balance}
.big{font:700 66px/1.15 Gelasio}.gold{font:400 42px/1.25 Gelasio;color:#d6b668}.verse{font:italic 400 49px/1.4 Gelasio}
.caps{font-weight:700;font-size:28px;letter-spacing:.16em;text-transform:uppercase;color:#d6b668}.line{font-size:41px;line-height:1.35}
.care{font:italic 400 31px Gelasio}.addr{font-size:31px;font-weight:700}.qr{width:200px;background:#fff;border-radius:10px;padding:16px}
.foot{position:absolute;left:110px;right:110px;bottom:42px}`;
const slide = (c, i) => {
  const p = (cls, x) => `<p class="${cls}">${esc(curl(x))}</p>`;
  let b = c.map((x) => p(x === CARE ? 'care' : 'line', x)), title = false, foot = true;
  if (i === 0) { title = true; foot = false; b[0] = p('big', c[0]); b[1] = name(46, '#d6b668'); }
  else if (i === 7) { title = true; foot = false; b = [p('big', c[0]), name(46, '#d6b668'), p('line', c[1])]; }
  else if (i < 7) { b[0] = p('caps', c[0]); b[1] = p('gold', c[1]); b[2] = p('big', c[2]); }
  else if (i < 11) b = [p('verse', c[0]), p('caps', c[1])];
  else if (i < 14) { b[0] = p('caps', c[0]); b[1] = p('big', c[1]); }
  else if (i === 14) { b[0] = p('big', c[0]); b[1] = p('gold', c[1]); }
  else b = [p('big', c[0]), p('gold', c[1]), qr('https://' + c[3], '#13233f'), p('addr', c[3]), p('care', c[4])];
  return `<section class="${title ? 'title' : ''}">${i === 15 ? '' : SUN}${b.join('')}${foot ? `<div class="foot">${name(25, '#d6b668', 'sans')}</div>` : ''}</section>`;
};

// ---- printed pages: 210 by 279 millimetres, which fits both A4 and Letter paper ----
const W = 794, H = 1054;
const PAPER = `${BASE}@page{size:${W}px ${H}px;margin:0}
section{width:${W}px;height:${H}px;background:#fff;color:#262a31;font:400 14.6px/1.37 Carlito;position:relative;padding:44px 58px 52px;break-after:page;overflow:hidden}
.top{display:flex;align-items:center;gap:14px;border-bottom:1.5px solid #d9c48f;padding-bottom:9px;margin-bottom:12px}.top .sun{width:40px;flex:none;color:#a98431}.top>div{flex:1;min-width:0}
h1{font:700 25px/1.2 Gelasio;color:#13233f}h2{font:700 17px/1.3 Gelasio;color:#13233f;margin-top:12px}.label{font-weight:700;font-size:12.5px;letter-spacing:.13em;text-transform:uppercase;color:#7d5f1c}
.in>*+*{margin-top:7px}blockquote{margin:7px 0 0;padding-left:13px;border-left:2px solid #a98431;font:italic 400 13.8px/1.38 Gelasio}blockquote p+p{margin-top:4px}ul,ol{padding-left:20px}
.made{position:absolute;left:58px;right:58px;bottom:24px;font-size:11.5px;color:#5a6371;border-top:1px solid #d9c48f;padding-top:6px}.qr{display:block}`;
const page = (label, heading, body, big) => `<section${big ? ' style="font-size:16px"' : ''}><div class="top">${SUN}<div><p class="label">${label}</p><h1>${heading}</h1>${name(17, '#7d5f1c', 'sans', 'left')}</div></div><div class="in">${body}</div><p class="made">${MADE}</p></section>`;
const ps = (...a) => a.map((x) => `<p>${t(x)}</p>`).join('');
const NTH = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];
const guidePage = (g) => page(`${NTH[g.n - 1]} Sunday guide`, t(g.title.replace(/^Days (\d+) to (\d+): /, '')), [
  ps(`**The verses from ${g.title}.** For a church, a small group or two friends. For adults. 45 minutes.`,
    `**Before you begin.** You do not need to have done this before. Read this page once. Sit so that people can see one another. Say at the start: "Nobody has to speak, and nobody has to be prayed for. You are welcome simply to listen." ${g.begin}`,
    `**1. Read the verses aloud (5 minutes).** Read the first verse yourself. It is the same every Sunday. Then ask others to read one verse each, slowly.${g.middle ? ' Some of these verses start or stop in the middle of a sentence. Read them as they are printed.' : ''}`),
  `<blockquote>${['"For where two or three gather together in My name, there am I with them." (Matthew 18:20)', ...g.verses].map((v) => `<p>${t(v)}</p>`).join('')}</blockquote>`,
  ps(`**2. One question (10 minutes).** Ask: ${g.question.replace('~', ' Wait quietly. Short answers are welcome, and anyone may pass.')}`,
    `**3. Testimonies (10 minutes).** Ask: ${g.story} Each person tells their own story, in about two minutes. A story about someone else is told only if that person has said yes. Thank God after each one. If someone says they are better, be glad with them, and encourage them to keep seeing their doctor. Nothing said here is recorded, posted or passed on without the written yes of the person whose story it is.`,
    '**4. Pray in pairs, with permission (15 minutes).** Stay in the room, where others can see. Anyone may sit out and pray quietly.'),
  '<ul>' + ['Ask: "May I pray with you?" Then ask: "What would you like me to ask Jesus for?"', 'Ask before you put a hand on a shoulder. "No" is a good answer.',
    (g.n === 3 ? 'If your partner would like it, read one of the verses above aloud. Then pray ' : 'Pray ') + 'a short, gentle prayer in plain words, such as: "Father, I ask You to heal (name), in the name of Jesus. Amen." Then swap.'].map((x) => `<li>${t(x)}</li>`).join('') + '</ul>',
  ps('Do not promise a healing, and do not tell anyone that they are healed. Never tell anyone to stop a medicine or a treatment. A person who is still sick is not to blame.',
    `**5. The share moment (5 minutes).** ${g.share}`,
    '**Before people go,** say: "Keep seeing your doctor. We pray alongside medical care, never instead of it."'),
].join(''));

const WEEKS = [[1, 4], [5, 10], [11, 16], [17, 22], [23, 28], [29, 34], [35, 40]];
const messagePage = ([a, b], i) => page('The daily messages', `Days ${a} to ${b}`, (i ? '' : ps('**Send one message each morning, Monday to Saturday.** On Sundays the group meets. The page that came with this file has a Copy button for every message. Please do not change a verse. The messages for a sick person or a friend are free at ' + SITE + '/send.'))
  + days.slice(a - 1, b).map((d) => `<h2>Day ${d.n}. ${t(d.title)}</h2><blockquote><p>${t(d.verse)}</p></blockquote>${ps('**Today:** ' + d.today)}${d.second ? ps('**Second message, on the evening before the group meets:** ' + d.second.split('\n')[1]) : ''}`).join('')
  + ps('**Every message ends:** "Keep seeing your doctor."'), true);

const leader = page('For whoever leads it', 'The forty days on one page', [
  ps('You do not need experience. You need to be willing, and to be kind. This page is enough to begin.'),
  '<h2>Before the first day</h2><ol>' + ['**Choose your twelve.** Two is enough. They need to be willing, and they need to be adults. Give each one a book.',
    '**Choose the first day.** Wednesday works best. Then each guide falls on its Sunday, and Day 40 is a Saturday.',
    '**Start one group chat.** Tell the group once that nobody has to reply, and nobody is counted.',
    '**Print the poster** and put it by the door.',
    '**Hold Healing Sunday,** on the Sunday before if you can. The slides are in your pack. The sermon outline is free at ' + SITE + '/church/kit.'].map((x) => `<li>${t(x)}</li>`).join('') + '</ol>',
  '<h2>Every morning, two minutes</h2>' + ps('Copy the message for today into the chat. If you miss a day, send the message for today, not yesterday. On the days with a second message, send it in the evening.'),
  '<h2>Every Sunday, 45 minutes</h2>' + ps('Read the guide once before people come. The steps are the same each week: read, one question, testimonies, pray in pairs, share. Ask a different person to lead each week, so that it does not all fall to one person.'),
  '<h2>Please hold to these</h2><ul>' + ['Do not promise a healing. Only God heals.', 'Do not tell anyone that they are healed.', 'A person who is still sick is not to blame.', 'Never tell anyone to stop a medicine or a treatment. Say often: "Keep seeing your doctor."', 'People pray with permission, gently, and where others can see.', 'Do not give another person\'s name or illness unless that person has said yes.', 'Tell nobody\'s story without their written yes.'].map((x) => `<li>${t(x)}</li>`).join('') + '</ul>',
  '<h2>If someone is in danger</h2>' + ps('If a person may be very ill now, or may harm themselves, call your local emergency number first. Stay with them. Tell your pastor. Then pray.'),
  '<h2>After Day 40</h2>' + ps('Thank God together in church. Tell what happened honestly: good news, comfort, or a prayer still waiting for an answer. Then ask the twelve who they would like to teach next.'),
].join(''), true);

const POSTER = `${PAPER}section.poster{background:#13233f;color:#f5f0e4;display:flex;flex-direction:column;align-items:center;text-align:center;padding:78px 80px 60px;gap:22px}
.poster::before{content:'';position:absolute;inset:26px;border:2px solid #d6b668}.poster .sun{width:150px;color:#d6b668}.poster h1{font-size:62px;line-height:1.12;color:#f5f0e4}.poster .sub{font:400 27px/1.35 Gelasio;color:#d6b668}.poster .verse{font:italic 400 25px/1.4 Gelasio}.poster .ask{font-size:27px;line-height:1.35}.poster .qr{width:200px;background:#fff;border-radius:10px;padding:16px}.poster .addr{font-size:19px;font-weight:700}.poster .care{font:italic 400 21px Gelasio}`;
const poster = `<section class="poster">${SUN}<h1>Is someone you love sick?</h1>${name(40, '#d6b668', 'serif', 'center', 1.9)}<p class="sub">is praying for the sick for forty days.<br>You are welcome to join us.</p>
<p class="verse">${t('"For I am the LORD who heals you."')}<br>${t('(from Exodus 15:26)')}</p><p class="ask">Ask any of us to pray with you.<br>Or scan this for a free prayer to pray now.</p>${qr('https://' + SITE + '/pray', '#13233f')}<p class="addr">${SITE}/pray</p><p class="care">${CARE}</p></section>`;

const files = {
  'slides-healing-sunday': [SLIDE, slides.slice(7).map((c, i) => slide(c, i + 7)).join(''), 1280, 720],
  'slides-forty-days': [SLIDE, slides.slice(0, 7).map(slide).join(''), 1280, 720],
  'sunday-guides': [PAPER, guides.map(guidePage).join(''), W, H],
  'daily-messages': [PAPER, WEEKS.map(messagePage).join(''), W, H],
  'leader-page': [PAPER, leader, W, H],
  poster: [POSTER, poster, W, H],
};
const browser = await chromium.launch();
const places = {};
let bad = 0;
for (const [file, [css, body, w, h]] of Object.entries(files)) {
  const pg = await browser.newPage({ viewport: { width: w, height: h } });
  await pg.setContent(`<!doctype html><meta charset="utf-8"><title>${file}</title><style>${css}</style>${body}`);
  await pg.evaluate(() => document.fonts.ready);
  // where each name goes, in points from the lower left corner of its page
  const got = await pg.evaluate(() => [...document.querySelectorAll('section')].map((s) => {
    const r = s.getBoundingClientRect(), made = s.querySelector('.made'), last = s.querySelector('.in');
    const over = s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1 || (made && last.getBoundingClientRect().bottom > made.getBoundingClientRect().top);
    const kids = [...s.children].filter((c) => getComputedStyle(c).position !== 'absolute').map((c) => c.getBoundingClientRect());
    return { over, room: made ? Math.round(made.getBoundingClientRect().top - last.getBoundingClientRect().bottom) : Math.round(r.bottom - Math.max(...kids.map((k) => k.bottom))), top: Math.round(Math.min(...kids.map((k) => k.top)) - r.top),
      at: [...s.querySelectorAll('.nm')].map((n) => { const b = n.getBoundingClientRect(); return { x: b.left - r.left, y: r.bottom - b.bottom, w: b.width, h: b.height, ...n.dataset }; }) };
  }));
  got.forEach((p, i) => { if (p.over || p.room < 4 || p.top < 20) { bad++; console.error(`${file} page ${i + 1} does not fit`, p.room, p.top); } });
  places[file] = got.flatMap((p, i) => p.at.map((n) => ({ page: i, x: +(n.x * 0.75).toFixed(2), y: +(n.y * 0.75).toFixed(2), w: +(n.w * 0.75).toFixed(2), h: +(n.h * 0.75).toFixed(2), size: n.size * 0.75, color: n.color, face: n.face, align: n.align })));
  writeFileSync(new URL(file + '.pdf', out), await pg.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true }));
  console.log(file, got.length, 'pages, least room', Math.min(...got.map((p) => p.room)));
  await pg.close();
}
await browser.close();
if (bad) process.exit(1);
writeFileSync(new URL('places.json', out), JSON.stringify(places));
writeFileSync(new URL('days.json', out), JSON.stringify(days.map(({ n, title, text, second }) => ({ n, title, text, second }))));
