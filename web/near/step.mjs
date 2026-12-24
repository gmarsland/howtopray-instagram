// 25 December 2026: nearer to the person who prays. (1) Our own letters: no page asks Google for them any more. (2) The screen stays on while somebody prays. (3) A picture of ours when a page is put on the Home Screen. (4) /prayed asks "How are they?" (5) A new page, /together: friends pray for one person at one hour. It must run last, after the pages in Spanish and Portuguese. Take the line 'near' out of steps-load.mjs to undo it all.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const site = 'https://howtoprayforthesickandexpectamiracle.com', AT = '/films/near-v1/';
const FONTS = `<link rel="stylesheet" href="${AT}fonts.css?1">`, ICON = '<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/manifest.webmanifest">';
const AWAKE = /^(pray|hand|evening|es|pt|prayer-for-healing|prayer-for-my-sick-child|healing-scriptures|someone-i-love-is-sick|grief|christmas|together|(prayer|es|pt)\/.+)\.html$/;

const win = (name, on) => `<div class="s-w b" data-id="${name}"${on ? ' data-on="600"' : ''} aria-hidden="true"><i class="s-glow"></i><span class="s-in"><img src="/films/front-v3/w/${name}.webp" alt="" decoding="async"></span><i class="s-fr"></i><i class="s-fr"></i></div>`;
const HEAD = '<script>(function(){var o=null;try{var m=/^#for=([^&]*)&at=(\\d{9,11})$/.exec(location.hash);if(m){o={n:decodeURIComponent(m[1]).replace(/[^\\p{L}\\p{M}\' .\\-]/gu,"").trim().slice(0,24),at:+m[2]*1000};history.replaceState({t:o},"",location.pathname+location.search)}else o=history.state&&history.state.t||null}catch(e){}window.__t=o})()</script>';
const PRAYER = (who) => `<div class="tg-paper"><p>Father, thank You that You are the LORD who heals. I bring ${who} to You now, in the name of Jesus.</p><p>Your Word says that Jesus took up our infirmities and carried our diseases, and that by His stripes we are healed. Jesus, when a man asked if You were willing, You said, “I am willing,” and You are the same yesterday and today and forever.</p><p>So I ask You plainly: heal ${who} completely. In the name of Jesus Christ of Nazareth, I speak to this sickness: go. Thank You, Father, that You hear me. All the glory goes to Jesus. Amen.</p></div>`;
const TOGETHER = `<main id="main">
<section class="ph st"><div class="wrap"><p class="kicker">Two or three, at one time</p>
<h1><span data-tg="ask">Pray for one person, at the same hour</span><span data-tg="come" hidden>Will you pray for <b data-n></b> with me?</span></h1>
<p class="lede" data-tg="ask">Choose the hour, and ask your friends. Each of them sees it in their own time, wherever they are.</p></div>
<div class="s-row">${win('prayer')}${win('candle', true)}${win('greeting')}</div><div class="s-band" aria-hidden="true"></div></section>
<section class="tg" data-tg="ask" aria-label="Ask your friends"><form class="wrap" id="tg-form" novalidate>
<div><label class="f" for="tg-n">Who are you praying for?</label><input type="text" id="tg-n" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Their first name"></div>
<fieldset><legend>When?</legend><div class="tg-when" id="tg-w"></div></fieldset>
<div id="tg-own" hidden><label class="f" for="tg-d">The day and the time</label><input type="datetime-local" id="tg-d"></div>
<div class="tg-row"><button class="btn" type="submit">Ask my friends</button></div>
<p id="tg-said" role="status"></p>
<p class="tg-small">Ask the person first, if you can, before you give their name to others. We never see the name. It goes only to the friends you send it to.</p>
</form></section>
<section class="tg" data-tg="come" hidden aria-label="The hour"><div class="wrap">
<div><p class="tg-hour" id="tg-when"></p><p id="tg-left" role="status"></p></div>
<div class="tg-row"><span id="tg-calrow" class="tg-row"><button class="btn" type="button" id="tg-cal">Put it in my phone</button></span><button class="btn line" type="button" id="tg-on">Ask another friend</button></div>
<p id="tg-said2" role="status"></p>
${PRAYER('<b data-n2></b>')}
<p><a href="/pray?utm_source=together#them">Pray it slowly, step by step</a></p>
</div></section>
<section class="band mist"><div class="wrap narrow stack"><blockquote class="verse"><p>For where two or three gather together in My name, there am I with them.</p><cite>Matthew 18:20</cite></blockquote><p>Keep seeing your doctor. In an emergency, call emergency services first.</p></div></section>
`;
const DOORS = '<style>.doors{list-style:none;margin:.6rem 0 0;padding:0;display:grid;gap:.8rem}.doors a{display:grid;gap:.15rem;padding:1rem 1.15rem;min-height:44px;border:1.5px solid var(--rule);border-left:3px solid var(--gold);border-radius:4px;background:var(--paper);text-decoration:none;color:inherit}.doors a b{font-family:var(--serif);font-size:1.25rem}.doors a span{color:var(--muted)}</style>';
const HOW = `<section class="band"><div class="wrap narrow stack"><h2>How are they?</h2><ul class="doors"><li><a href="/prayer/thank-you-for-healing?utm_source=prayed"><b>Better</b><span>Thank Him tonight. And tell the doctor.</span></a></li><li><a href="/prayer/when-it-has-been-years?utm_source=prayed"><b>Still sick</b><span>You asked. That was love. Ask again when you can.</span></a></li><li><a href="/grief?utm_source=prayed"><b>They have died</b><span>Jesus wept too. You do not have to do anything.</span></a></li></ul></div></section>`;

export default (get, root = '') => {
  const P = root + 'public/', gone = [], said = {};
  for (const f of get.all.filter((x) => x.startsWith('files/'))) { const to = P + f.slice(6); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, get(f)); }
  const page = (n, what, make) => { const p = P + n + '.html', t = existsSync(p) ? readFileSync(p, 'utf8') : '', u = t && make(t); if (!u || u === t) gone.push(what + ' /' + n); else { writeFileSync(p, u); said[what] = (said[what] || 0) + 1; } };

  // the new page, in the clothes of /tell
  const shell = readFileSync(P + 'tell.html', 'utf8'), a = shell.indexOf('<main'), b = shell.indexOf('</main>');
  if (a < 0 || b < 0) { console.error('Near: /tell has no <main>'); process.exit(1); }
  const T = 'Pray together at the same hour, for someone who is sick', D = 'Choose an hour, and ask your friends to pray for the same person at the same time. Free, and you do not need to sign up.';
  const head = shell.slice(0, a).replace(/<title>[^<]*/, '<title>' + T).replace(/(<meta name=["']description["'] content=)(["']).*?\2/, `$1"${D}"`).replace(/(property=["']og:title["'] content=)(["']).*?\2/, '$1"Will you pray with me at the same time?"').replace(/(property=["']og:description["'] content=)(["']).*?\2/, '$1"For someone who is sick. One hour, one name, wherever you are."').replaceAll(site + '/tell', site + '/together').replace('/link/tell.jpg', '/link/together.jpg').replace(/(og:image:alt["'] content=)(["']).*?\2/, '$1"Two windows at night, a candle in each. Words: Will you pray with me at the same time?"').replace(/<link rel="stylesheet" href="\/films\/light-v1\/tell\.css[^>]*>/, `<link rel="stylesheet" href="${AT}together.css?1">`).replace('<head>', '<head>\n' + HEAD);
  writeFileSync(P + 'together.html', head + TOGETHER + shell.slice(b).replace(/<script src="\/films\/light-v1\/tell\.js[^>]*><\/script>/, `<script src="${AT}together.js?1"></script>`));
  // /tell itself had the words of another page for a link
  page('tell', 'its own words', (t) => t.replace(/(property=["']og:description["'] content=)(["']).*?\2/, '$1"Somebody prayed for you. Three short answers make one honest letter to a friend."'));
  page('send', 'a door to it', (t) => t.replace(/(<a class=['"]btn gold['"] href=['"]\/pray\?utm_source=send#them['"]>[^<]*<\/a><\/p>)/, '$1\n  <p><a href="/together?utm_source=send">Or ask your friends to pray at the same hour</a></p>'));
  page('next', 'a door to it', (t) => t.replace(/(id=['"]together['"][\s\S]*?<ul class=['"]doors['"]>)/, '$1\n    <li><a href="/together?utm_source=next"><b>Pray with friends at the same hour</b><span>One person, one hour, wherever you are.</span></a></li>'));
  page('prayed', 'How are they?', (t) => t.replace('</head>', DOORS + '\n</head>').replace(/(<section class=["']band mist["']><div class=["']wrap narrow stack["']>\s*<h2>Not yet\?)/, HOW + '\n$1'));
  page('free', 'space between two buttons', (t) => t.replace('</head>', '<style>.band .btn+.btn{margin-top:.6rem}</style>\n</head>'));

  let own = 0, awake = 0, left = 0;
  for (const f of readdirSync(P, { recursive: true }).filter((x) => x.endsWith('.html'))) {
    let t = readFileSync(P + f, 'utf8'); const old = t;
    if (/fonts\.googleapis\.com\/css2/.test(t)) { t = t.replace(/<link[^>]*rel=["']preconnect["'][^>]*(googleapis|gstatic)[^>]*>\s*/g, '').replace(/<link[^>]*fonts\.googleapis\.com[^>]*>/, FONTS).replace(/<link[^>]*fonts\.googleapis\.com[^>]*>\s*/g, ''); own++; }
    if (!t.includes('apple-touch-icon')) t = t.replace('</head>', ICON + '\n</head>');
    if (AWAKE.test(f)) { t = t.replace('</body>', `<script src="${AT}near.js?1" defer></script>\n</body>`); awake++; }
    if (/fonts\.g(oogleapis|static)/.test(t)) left++;
    if (t !== old) writeFileSync(P + f, t);
  }
  const M = P + 'sitemap.xml'; if (existsSync(M)) { const m = readFileSync(M, 'utf8'); if (!m.includes(site + '/together<')) writeFileSync(M, m.replace('</urlset>', `<url><loc>${site}/together</loc></url>\n</urlset>`)); }
  console.log(`Near: /together; our own letters on ${own} pages (${left} still ask Google); the screen stays on on ${awake}; ` + Object.entries(said).map(([k, v]) => k + ' ' + v).join(', ') + '.' + (gone.length ? ' NOT FOUND: ' + gone.join(' | ') : ''));
};
