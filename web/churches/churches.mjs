// 23 December 2026: the doors that lead a church to /church, and the page where one of a church's twelve opens the book.
//   /send#pastor     words that a member of a church can send to their own pastor
//   /pray, /         one line and one panel that lead there
//   /church          what a pastor needs to hear first, episode 7, and how to buy single copies while the pack is closed
//   /church/kit      "This Sunday, in ten minutes", for a leader with no time to prepare
//   /twelve/<code>   opens the book from an invitation (api/twelve.js answers; vercel.json points every code at one page)
//   lib/gift-base.js one paragraph in the email of day 6
// Runs last, on the finished files. The build stops if a text to change is not found the expected number of times.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const SITE = 'https://howtoprayforthesickandexpectamiracle.com';
const fail = (m) => { console.error('Churches: ' + m); process.exit(1); };
const read = (p) => readFileSync(p, 'utf8');
function change(file, swaps) {
  let text = read(file);
  for (const [find, put, times = 1] of swaps) {
    const n = text.split(find).length - 1;
    if (n !== times) fail(`expected ${times} of "${find.slice(0, 70)}" in ${file}, found ${n}`);
    text = text.split(find).join(put);
  }
  writeFileSync(file, text);
}

// ---- the link picture for the church pages ----
mkdirSync('public/link', { recursive: true });
const OLD_PICTURE = `<meta property="og:image" content="${SITE}/podcast/media/covers/400/show.jpg">\n<meta property="og:image:alt" content="The gold sun and cross on navy, with the words Jesus is the healer.">`;
const PICTURE = `<meta property="og:image" content="${SITE}/link/church.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="Nobody in your church should be sick alone. A free kit for every church.">\n<meta name="twitter:card" content="summary_large_image">`;

// ---- /send: words for your pastor ----
const WORDS = 'I found something that could help our church pray for the sick: a free kit with a sermon outline, slides and a short prayer for each day. Would you have a look at it?';
const link = `${SITE}/church?utm_source=send`;
const all = encodeURIComponent(`${WORDS} ${link}`);
const subject = encodeURIComponent('A free kit to help our church pray for the sick');
const PASTOR = `<section class='band' id='pastor'><div class='wrap narrow stack'>
<h2>To your pastor, or someone who leads a group</h2>
<p class='msg'>${WORDS} ${link}</p>
<p class='sendrow'><a class='btn navy' href='https://wa.me/?text=${all}'>Send by WhatsApp</a> <a class='btn navy' href='sms:?&amp;body=${all}'>Send by text message</a> <a class='btn' href='mailto:?subject=${subject}&amp;body=${all}'>Send by email</a> <button type='button' class='btn line cp'>Copy the words</button></p>
<p class='hint'>Send it to someone who knows you. Change the words to sound like you.</p>
</div></section>
`;
change('public/send.html', [[`<section class='ph end'>`, PASTOR + `<section class='ph end'>`]]);

// ---- /pray and the home page ----
change('public/pray.html', [[
  'ask whether there is a prayer team you can join.',
  `ask whether there is a prayer team you can join. If there is not one yet, <a href='/send?utm_source=pray#pastor'>send your pastor the free church kit</a>.`,
]]);
const CLOSING = '<section class="band closing" aria-labelledby="close-h">';
change('public/index.html', [[CLOSING, `<section class="band" aria-labelledby="church-h">
  <div class="wrap narrow stack">
    <h2 id="church-h">Does your church pray for the sick?</h2>
    <p>There is a free kit to help you begin: a sermon outline, slides, six Sunday guides and a short message for each of forty days. No email address is needed.</p>
    <p style="display:flex;flex-wrap:wrap;gap:.8rem"><a class="btn navy" href="/church?utm_source=home">I lead a church or a group</a> <a class="btn line" href="/send?utm_source=home#pastor">Send it to my pastor</a></p>
  </div>
</section>

` + CLOSING]]);

// ---- /church ----
change('public/church.html', [
  [OLD_PICTURE, PICTURE],
  ['<a class="btn line" href="/church/slides">See the slides</a></p>\n</div></section>',
    '<a class="btn line" href="/church/slides">See the slides</a></p>\n  <p class="plainly">It promises nobody a healing. It blames nobody who is still sick. It tells everyone to keep seeing their doctor.</p>\n</div></section>'],
  ['</style>', '.plainly { margin: 1.4rem auto 0; max-width: 32rem; }\n</style>'],
  ['<cite class="ref">James 5:14</cite></blockquote>\n</div></section>',
    `<cite class="ref">James 5:14</cite></blockquote>
  <p>Would you rather listen first? <a href="/podcast/how-do-i-lead-my-church-to-pray-for-the-sick">How Do I Lead My Church to Pray for the Sick?</a> is one episode of the podcast, 20 minutes long.</p>
</div></section>`],
  ['<h2>What the forty days look like</h2>', `<h2>You can begin this Sunday</h2>
  <p>You do not have to wait for the forty days, or prepare a sermon. <a href="/church/kit#sunday">Ten minutes in your usual service is enough to begin</a>.</p>
  <h2>What the forty days look like</h2>`],
  ['<p data-pack="off">The price will be here on the day it opens. You will pay once, and postage will be included.</p>',
    `<p data-pack="off">The price will be here on the day it opens. You will pay once, and postage will be included.</p>
  <p data-pack="off"><strong>Would you like the book for your group now?</strong> <a href="/buy/paperback?utm_source=church">The paperback is on Amazon</a>, one copy or several, posted to you.</p>`],
  ['<p>Send this page to one pastor you know.</p>', '<p>Send this page to one pastor you know. <a href="/send?utm_source=church#pastor">Here are words you can use</a>.</p>'],
]);

// ---- /church/kit: this Sunday, in ten minutes ----
const SUNDAY = `<section class="band" id="sunday"><div class="wrap narrow stack">
  <h2>This Sunday, in ten minutes</h2>
  <p>For a leader who has no time to prepare. It fits inside your usual service.</p>
  <ol class="road one">
    <li><div><b>Read one verse aloud.</b> <span>“Is any one of you sick? He should call the elders of the church to pray over him and anoint him with oil in the name of the Lord.” (James 5:14)</span></div></li>
    <li><div><b>Ask, gently.</b> <span>“Is anyone here unwell today, or carrying someone who is? You do not need to tell us what it is. If you would like prayer, raise your hand, or come to us at the end.”</span></div></li>
    <li><div><b>Pray for everyone at once.</b> <span>“Father, You are the LORD who heals. We bring You everyone in this room who is sick, and everyone we love who is sick. We ask You to heal them, in the name of Jesus. Amen.”</span></div></li>
    <li><div><b>Say this plainly.</b> <span>“We do not promise a healing. Only God heals. If you are still sick, you are not to blame. Keep seeing your doctor.”</span></div></li>
    <li><div><b>Ask for two or three people who are willing.</b> <span>Afterwards they pray with anyone who raised a hand, with permission, where others can see.</span></div></li>
  </ol>
  <p>Then send this to your group’s chat:</p>
  <div class="day"><pre>Thank you for praying for the sick with us today.
If someone you love is not well, here is a free prayer you can pray for them this week.
Keep seeing your doctor.
${SITE.slice(8)}/pray</pre><button type="button" class="btn line cp">Copy</button></div>
  <p>When you are ready for more, hold Healing Sunday. It is next on this page.</p>
</div></section>
`;
const HEALING = '<section class="band mist"><div class="wrap narrow stack">\n  <h2>Healing Sunday</h2>';
change('public/church/kit.html', [
  [OLD_PICTURE, PICTURE],
  [HEALING, SUNDAY + HEALING],
  ['<h2>Where to begin</h2>', '<h2>Where to begin</h2>\n  <p><a href="#sunday">Do you only have this Sunday? Begin here</a>.</p>'],
  ['<p><a href="/church">About the app and the Twelve Pack</a></p>',
    '<p>Would you like the book for your group? <a href="/buy/paperback?utm_source=church-kit">The paperback is on Amazon</a>. Every chapter ends with Scriptures, questions and a prayer.</p>\n  <p><a href="/church">About the app and the Twelve Pack</a></p>'],
]);

// ---- /twelve/<code> ----
const church = read('public/church.html');
const head = church.slice(0, church.indexOf('<main id="main">'));
const foot = church.slice(church.indexOf('</main>'));
const one = (text, from, to) => { if (!from.test(text)) fail('the page for the twelve: not found ' + from); return text.replace(from, () => to); };
let top = one(head, /<title>[^<]*<\/title>/, '<title>A book for you · How to Pray for the Sick and Expect a Miracle</title>\n<meta name="robots" content="noindex">\n<meta name="referrer" content="no-referrer">');
top = one(top, /<link rel="canonical"[^>]*>\n/, '');
top = one(top, /<meta property="og:url"[^>]*>\n/, '');
top = one(top, /<meta name="description"[^>]*>/, '<meta name="description" content="Someone in your church has given you a book.">');
top = one(top, /<meta property="og:title"[^>]*>/, '<meta property="og:title" content="A book for you, from your church">');
top = one(top, /<meta property="og:description"[^>]*>/, '<meta property="og:description" content="How to Pray for the Sick and Expect a Miracle, read by the author.">');
top = one(top, /<meta property="og:image" [\s\S]*?<meta name="twitter:card"[^>]*>/, `<meta property="og:image" content="${SITE}/audiobook-cover.webp">`);
const FREE = '<a class="btn" href="/free-copy?utm_source=twelve">Hear the whole book free</a>';
const state = (name, title, body) => `  <div data-state="${name}" tabindex="-1" hidden>\n    <h1>${title}</h1>\n${body.map((b) => '    ' + b).join('\n')}\n  </div>`;
writeFileSync('public/twelve.html', top + `<main id="main">
<style>.twelve { text-align: center; min-height: 24rem; } .twelve [data-state]:focus { outline: none; } .twelve p { margin: 1rem auto 0; max-width: 32rem; } .twelve .btn { font-size: 1.1rem; }</style>
<section class="pagehead"><div class="wrap narrow twelve" aria-live="polite">
  <p data-state="wait">Looking at your invitation…</p>
${state('good', 'This book is yours.', [
  '<p class="lede">Your church has set it aside for you: How to Pray for the Sick and Expect a Miracle, read by the author. It takes a little under four hours.</p>',
  '<p><button type="button" class="btn" data-open>Open the book</button></p>',
  '<p>The invitation works once, for one person. When the book opens, keep that page. It is your own link, and you can come back to it at any time.</p>',
])}
${state('used', 'This invitation has been opened.', [
  '<p>If you opened it, go back to the page you kept. If you have lost it, the whole book is still free to hear.</p>', `<p>${FREE}</p>`,
  '<p>If somebody else opened it, ask the person who sent it to you for another.</p>',
])}
${state('unknown', 'We do not know this invitation.', [
  '<p>Part of the address may be missing. Open it again from the message you were sent, or ask the person who sent it.</p>', `<p>${FREE}</p>`,
])}
${state('later', 'We could not check your invitation just now.', [
  '<p>Nothing is lost. Please try again in a minute.</p>', '<p><button type="button" class="btn" data-again>Try again</button></p>',
])}
${state('closed', 'These invitations are not open yet.', [
  '<p>They will open with the prayer app. You do not have to wait: the whole book is free to hear today.</p>', `<p>${FREE}</p>`,
])}
  <noscript><p>The whole book is free to hear. ${FREE}</p></noscript>
</div></section>
<script>
(function () {
  'use strict';
  var code = decodeURIComponent(location.pathname.split('/')[2] || '').trim().toLowerCase();
  var parts = [].slice.call(document.querySelectorAll('[data-state]'));
  var open = document.querySelector('[data-open]');
  function show(name) {
    if (!document.querySelector('[data-state="' + name + '"]')) name = 'later';
    parts.forEach(function (p) { p.hidden = p.getAttribute('data-state') !== name; });
    var now = document.querySelector('[data-state="' + name + '"]');
    if (name !== 'wait') now.focus({ preventScroll: true });
  }
  function ask(options) {
    return fetch('/api/twelve' + (options ? '' : '?code=' + encodeURIComponent(code)), options).then(function (r) { return r.json(); });
  }
  // Looking never uses the invitation. Only the button does.
  function look() {
    show('wait');
    ask().then(function (j) { show(j.state); }).catch(function () { show('later'); });
  }
  open.addEventListener('click', function () {
    open.disabled = true; open.textContent = 'Opening…';
    function back(name) { open.disabled = false; open.textContent = 'Open the book'; show(name); }
    ask({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code }) })
      .then(function (j) { if (j.key) location.replace('/audiobook/listen?key=' + encodeURIComponent(j.key)); else back(j.state); })
      .catch(function () { back('later'); });
  });
  document.querySelector('[data-again]').addEventListener('click', look);
  look();
})();
</script>
` + foot);

// ---- the email of day 6 (the nine steps): the church can learn this together ----
change('lib/gift-base.js', [['  const seventh = days[6].blocks;', `  days[5].blocks.splice(-1, 0, 'If your church would like to learn this together, there is a free kit for leaders: a sermon outline, slides, and a guide for each Sunday. You can [send it to your pastor](/send?utm_source=email&utm_content=day-6#pastor), or [open it yourself](/church?utm_source=email&utm_content=day-6).');
  const seventh = days[6].blocks;`]]);
console.log('Churches: /send, /pray, the home page, /church, the kit, /twelve and the day 6 email are written.');
