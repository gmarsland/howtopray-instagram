// Turns /for-you into the page where the light is passed on. Usage in the build: html = passTheLight(html)
// CSS and JS: put pass.css and pass.js at /films/light-v1/. It changes only the head, the <main> and the scripts of /for-you.
const win = (id, on) => `<div class="s-w b" data-id="${id}" data-on="${on}" aria-hidden="true"><i class="s-glow"></i><span class="s-in"><img src="/films/front-v3/w/${id}.webp" alt="" decoding="async"></span><i class="s-fr"></i><i class="s-fr"></i></div>`;
const room = '<i class="s-glow"></i><span class="s-in"><img src="/films/front-v3/room-night.webp" alt="" width="551" height="874"><img src="/films/front-v3/room-lit.webp" alt="" width="551" height="874"><i class="s-mist"></i></span><i class="s-fr"></i><i class="s-fr"></i>';
const MAIN = `<main id="main" class="pl">
<section class="ph st st-name"><div class="wrap">
<p class="kicker">A prayer for you</p>
<h1 id="pl-h">Somebody is praying for you</h1>
<p class="lede">You do not have to do anything. The light is on.</p>
<p><a class="btn" href="#prayer">Read the prayer</a></p>
<p class="pl-far" id="pl-far" hidden></p>
</div><div class="s-row">${win('candle', 0)}<div class="s-w a s-their" id="pl-mine">${room}<div class="s-name"><span class="pl-on" id="pl-glass"></span></div></div>${win('greeting', 1700)}</div><div class="s-band" aria-hidden="true"></div></section>
<section class="pl-pray" id="prayer"><div class="wrap narrow stack">
<h2>This is the prayer, with your name in it</h2>
<p class="words">Father, thank You that You are the LORD who heals. Your Word says that Jesus took up our infirmities and carried our diseases, and that by His stripes we are healed.</p>
<p class="words">So I bring <b class="pl-you">my friend</b> to You now. Jesus, when a man asked if You were willing, You said, “I am willing,” and You are the same yesterday and today and forever. I ask You to heal <b class="pl-you">my friend</b> completely.</p>
<p class="words">In the name of Jesus Christ of Nazareth, I speak to this pain or sickness: go, now.</p>
<p class="words">Thank You, Father, that You hear me. I expect You to do what You have said. All the glory goes to Jesus. Amen.</p>
<blockquote class="pl-v">When He stepped ashore and saw a large crowd, He had compassion on them and healed their sick.<cite>Matthew 14:14</cite></blockquote>
<p class="pl-care">Keep seeing your doctor. Jesus is the healer. If you are not better yet, it is not your fault, and somebody is still praying.</p>
</div></section>
<section class="ph st st-name pl-next" id="next-window"><div class="wrap">
<p class="kicker">When you are ready</p>
<h2>Whose window is still dark?</h2>
<p class="lede">Somebody told you. You can tell somebody.</p>
</div><div class="s-row"><div class="s-w a s-their" id="pl-theirs">${room}<form class="s-name" id="pl-form"><label for="pl-name">Who is it?</label><input id="pl-name" type="text" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="24" placeholder="A name" enterkeyhint="done"></form></div></div>
<div class="wrap pl-after"><div id="pl-go"><button class="btn" type="submit" form="pl-form">Put a light on for them</button></div>
<div class="pl-send" id="pl-send" hidden role="status"><p class="pl-msg" id="pl-msg"></p><a class="btn" id="pl-wa" href="https://wa.me/">Send by WhatsApp</a><a class="btn line" id="pl-sms" href="sms:">Send by text message</a><button class="btn line" id="pl-copy" type="button">Copy the words</button></div>
<p class="pl-small">Not today? That is all right. This light is for you.</p>
<p class="pl-small">The names stay in your message. We never see them.</p></div></section>
</main>`;
export default (h) => {
  const one = (a, b, what) => { if (h.split(a).length !== 2) throw new Error('for-you: ' + what); h = h.replace(a, () => b); };
  /* first thing on the page: take the names out of the address, before anything can count the visit */
  one('<meta name="viewport"', `<script>(function(){var h=location.hash;if(/[#&](to|from|n)=/.test(h)){window.__light=h.slice(1);try{sessionStorage.light=h.slice(1)}catch(e){}history.replaceState(null,'',location.pathname+location.search)}})()</script>\n<meta name="viewport"`, 'viewport');
  one('</head>', '<link rel="stylesheet" href="/films/street-v1/street.css?2">\n<link rel="stylesheet" href="/films/light-v1/pass.css?1">\n</head>', 'head');
  const a = h.indexOf('<main id="main">'), b = h.indexOf('</main>'); if (a < 0 || b < 0) throw new Error('for-you: main');
  h = h.slice(0, a) + MAIN + h.slice(b + 7);
  one('</body>', '<script src="/films/street-v1/street.js?2"></script>\n<script src="/films/light-v1/pass.js?2"></script>\n</body>', 'body');
  return h;
};
