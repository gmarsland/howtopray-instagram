// Makes /tell out of the finished /for-you page (same head, foot and scripts). Put tell.css and tell.js at /films/light-v1/.
const w = (id, on, k = 'b') => `<div class="s-w ${k}" data-id="${id}" data-on="${on}" aria-hidden="true"><i class="s-glow"></i><span class="s-in"><img src="/films/front-v3/w/${id}.webp" alt="" decoding="async"></span><i class="s-fr"></i><i class="s-fr"></i></div>`;
const MAIN = `<main id="main">
<section class="ph st"><div class="wrap"><p class="kicker">Somebody told you. Now you tell.</p><h1>Go home and tell them</h1>
<p class="lede">“Go home to your own people,” He said, “and tell them how much the Lord has done for you, and what mercy He has shown you.”<br>Mark 5:19</p></div>
<div class="s-row">${w('candle', 0)}${w('greeting', 900)}${w('prayer', 1800)}</div><div class="s-band" aria-hidden="true"></div></section>
<section class="tl-form" aria-label="Write your letter"><form class="wrap" id="tell">
<label class="f">What was wrong?<span>A few words. For example: a bad knee, for four years</span><input type="text" id="t-what" maxlength="80" autocomplete="off"></label>
<label class="f">Who prayed for you?<span>A name, or “my church”, or “a nurse on the night shift”</span><input type="text" id="t-by" maxlength="40" autocomplete="off"></label>
<fieldset><legend>How is it now?</legend>
<div><input type="radio" name="t-end" id="e1" checked><label for="e1">I am well, and my doctor has looked at it</label></div>
<div><input type="radio" name="t-end" id="e2"><label for="e2">Better, but not all the way yet</label></div>
<div><input type="radio" name="t-end" id="e3"><label for="e3">I am still waiting, and I am not alone</label></div></fieldset>
<label class="f">Who will you tell first?<input type="text" id="t-who" maxlength="24" autocomplete="off" autocapitalize="words" placeholder="Their name"></label>
<p class="tl-letter" id="t-letter" aria-live="polite"></p>
<div class="tl-row"><a class="btn" id="t-wa" href="https://wa.me/">Send by WhatsApp</a><a class="btn line" id="t-sms" href="sms:">Send by text message</a><button class="btn line" type="button" id="t-copy">Copy the words</button></div>
<p class="tl-small">Tell only what is true, and only your own story. We do not see it, and we do not keep it. Ask your doctor before you change any medicine.</p>
</form></section></main>`;
export default (h) => { const a = h.indexOf('<main id="main">'), b = h.indexOf('</main>'); if (a < 0 || b < 0) throw new Error('tell: main');
  h = (h.slice(0, a) + MAIN + h.slice(b + 7)).replace(/<title>[^<]*/, '<title>Go home and tell them · How to Pray for the Sick and Expect a Miracle')
   .replace(/<meta name="robots"[^>]*>\n?/, '').replace(/(<meta name='description' content=')[^']*/, '$1Somebody prayed for you. Three short answers make one honest letter to a friend. Free, and nothing is kept.').replace(/(property='og:title' content=')[^']*/, '$1Go home and tell them').replace(/(rel='canonical' href=')[^']*/, '$1https://howtoprayforthesickandexpectamiracle.com/tell').replace(/(property='og:url' content=')[^']*/, '$1https://howtoprayforthesickandexpectamiracle.com/tell');
  return h.replace('</head>', '<link rel="stylesheet" href="/films/street-v1/street.css?2">\n<link rel="stylesheet" href="/films/light-v1/tell.css?1">\n</head>').replace('</body>', '<script src="/films/street-v1/street.js?2"></script>\n<script src="/films/light-v1/tell.js?1"></script>\n</body>'); };
