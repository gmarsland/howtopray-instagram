/* /send: a picture with the friend's name and a short prayer, drawn on this phone. The name is not sent to us and not kept.
   Works beside /films/light-v1/send.js, which writes the letter below: both use the same link, with the names after the # sign,
   which a browser never sends to a website. */
(function () {
  'use strict';
  document.documentElement.classList.remove('l-wait');
  var sick = document.getElementById('sick'), input = document.getElementById('l-name'); if (!sick || !input || !window.HTMLCanvasElement) return;
  var HOME = 'https://howtoprayforthesickandexpectamiracle.com', W = 1080, H = 1350, art = {}, ready = null, wait = 0;
  var box = document.createElement('div'); box.className = 'fr';
  box.innerHTML = '<div class="fr-pic"><canvas width="1080" height="1350" role="img"></canvas><img alt="" hidden></div><div class="fr-w"><p class="fr-h">Pray it first. Then send it.</p><p class="fr-p">These words are on the picture. Say them to Jesus, out loud if you can. He hears you.</p><p class="fr-b"><button type="button" class="btn gold" data-go>I have prayed. Send it</button> <button type="button" class="btn line" data-save>Keep the picture</button></p><p class="fr-s" role="status" aria-live="polite"></p><p class="hint">We never see the name. It goes only to the person you send it to.</p><p class="fr-or">Or send only words:</p></div>';
  var css = document.createElement('style');
  css.textContent = '#sick:has(.msg.f-with) .fr{display:none}.fr{display:grid;gap:1.2rem;margin-bottom:1rem}.fr-pic{position:relative}.fr-pic img{position:absolute;inset:0}.fr-pic img[hidden]{display:none}.fr canvas,.fr-pic img{width:100%;height:auto;aspect-ratio:4/5;border-radius:6px;background:#0b142b;box-shadow:0 18px 34px -18px #13233fa0}.fr-h{font:700 1.5rem/1.2 var(--serif);color:#13233f}.fr-w{display:grid;gap:.7rem}.fr-b{display:flex;flex-wrap:wrap;gap:.6rem}.fr-b .btn{min-height:52px}.fr-b .gold{background:#d6b668;color:#13233f;border-color:#d6b668}.fr-s:empty{display:none}.fr-s{font-weight:700;color:#13233f}.fr-or{font-weight:700;margin-top:.8rem}@media(min-width:52rem){.fr{grid-template-columns:20rem 1fr;align-items:center}}';
  document.head.appendChild(css); sick.querySelector('.msg').before(box);
  var cv = box.querySelector('canvas'), im = box.querySelector('img'), g = cv.getContext('2d'), said = box.querySelector('.fr-s');
  function count(n) { try { window.va('event', { name: n }); } catch (e) { /* the page works without it */ } }
  function name() { return input.value.replace(/[^\p{L}\p{M}' .\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24).replace(/^\p{Ll}/u, (c) => c.toUpperCase()); }
  function mine() { var f = document.getElementById('l-from'); return f ? f.value.replace(/[^\p{L}\p{M}' .\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24).replace(/^\p{Ll}/u, (c) => c.toUpperCase()) : ''; }
  function link() { var q = new URLSearchParams(), n = name(), f = mine(); if (n) q.set('to', n); if (f) q.set('from', f); q = String(q).replace(/\+/g, '%20'); return HOME + '/for-you' + (q ? '#' + q : ''); }
  function words() { var n = name(); return (n ? n + ', I ' : 'I ') + 'am praying for you today. ' + link(); }
  function fit(t, max, size, font) { do { g.font = font.replace('#', size); size -= 4; } while (g.measureText(t).width > max && size > 36); }
  function lines(t, max) { var out = [], l = ''; t.split(' ').forEach(function (w) { if (g.measureText(l + w).width > max && l) { out.push(l.trim()); l = ''; } l += w + ' '; }); out.push(l.trim()); return out; }
  function flame(x, y, s) {
    var q = g.createRadialGradient(x, y, 4, x, y, 190 * s); q.addColorStop(0, 'rgba(255,207,122,.75)'); q.addColorStop(1, 'rgba(255,207,122,0)'); g.fillStyle = q; g.fillRect(x - 200 * s, y - 200 * s, 400 * s, 400 * s);
    [[1, '#ffd98a'], [.52, '#fff8e4']].forEach(function (f) { var k = s * f[0], b = y + 44 * s; g.fillStyle = f[1]; g.beginPath(); g.moveTo(x, b - 88 * k); g.bezierCurveTo(x + 26 * k, b - 46 * k, x + 26 * k, b - 6 * k, x, b); g.bezierCurveTo(x - 26 * k, b - 6 * k, x - 26 * k, b - 46 * k, x, b - 88 * k); g.fill(); });
  }
  function draw() {
    var n = name(), q, i, x, y, L;
    g.fillStyle = '#0d1226'; g.fillRect(0, 0, W, H);
    if (art.brick) { for (y = 0; y < H; y += 540) for (x = 0; x < W; x += 540) g.drawImage(art.brick, x, y, 540, 540); }
    q = g.createRadialGradient(540, 300, 60, 540, 300, 620); q.addColorStop(0, 'rgba(255,190,110,.34)'); q.addColorStop(1, 'rgba(8,14,34,.5)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    // the window, with one light in it
    g.save(); g.beginPath(); g.moveTo(425, 480); g.lineTo(425, 215); g.arc(540, 215, 115, Math.PI, 0); g.lineTo(655, 480); g.closePath(); g.clip();
    q = g.createLinearGradient(0, 100, 0, 480); q.addColorStop(0, '#2a3763'); q.addColorStop(1, '#8a5a2c'); g.fillStyle = q; g.fillRect(400, 80, 280, 420);
    flame(540, 350, 1.15); g.fillStyle = '#4a3a1c'; g.fillRect(538, 396, 4, 16); q = g.createLinearGradient(500, 0, 580, 0); q.addColorStop(0, '#d9c79d'); q.addColorStop(.5, '#fff3d6'); q.addColorStop(1, '#c9b487'); g.fillStyle = q; g.fillRect(502, 411, 76, 80); g.restore();
    if (art.win) g.drawImage(art.win, 365, 26, 350, 525);
    // the words
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.shadowColor = '#060b1c'; g.shadowBlur = 22;
    if (n) { g.fillStyle = '#e9cd86'; fit(n + ',', 960, 128, '700 #px Gelasio, Georgia, serif'); g.fillText(n + ',', 540, 672); }
    g.fillStyle = '#fffaf0'; fit('I am praying for you.', 960, n ? 92 : 104, '700 #px Gelasio, Georgia, serif'); g.fillText('I am praying for you.', 540, n ? 778 : 730); g.shadowBlur = 0;
    // the letter
    q = g.createLinearGradient(0, 830, 0, 1230); q.addColorStop(0, '#fffdf6'); q.addColorStop(1, '#f6ecd2'); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetY = 14; g.fillStyle = q; g.fillRect(80, 830, 920, 400); g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.fillStyle = '#13233f'; var who = n || 'my friend', T = 'So I bring ' + who + ' to You now. Jesus, when a man asked if You were willing, You said, “I am willing,” and You are the same yesterday and today and forever. I ask You to heal ' + who + ' completely. Amen.', z = 48;
    do { g.font = 'italic 400 ' + z + 'px Gelasio, Georgia, serif'; L = []; T.split('\n').forEach(function (s) { L = L.concat(lines(s, 830)); }); z -= 2; } while (L.length * (z + 2) * 1.36 > 335);
    z = (z + 2) * 1.36; y = 1030 - (L.length - 1) * z / 2 + z * .26; for (i = 0; i < L.length; i++) g.fillText(L[i], 540, y + i * z);
    g.fillStyle = '#f5f0e4'; g.font = '700 41px Carlito, Calibri, sans-serif'; g.fillText('howtoprayforthesickandexpectamiracle.com/pray', 540, 1306);
    cv.setAttribute('aria-label', 'The picture. ' + (n ? n + ', ' : '') + 'I am praying for you. ' + T.replace(/\n/g, ' '));
  }
  function file(done) { draw(); cv.toBlob(function (b) { done(b, b && window.File ? new File([b], 'a-prayer-for-you.jpg', { type: 'image/jpeg' }) : null); }, 'image/jpeg', .9); }
  // a real picture lies on the drawing, so that a long press keeps it, also inside the browsers of Instagram and Facebook
  // the picture is ready before the press: a phone opens its sending window only straight after a press
  function prepare() { clearTimeout(wait); ready = null; cv.removeAttribute('aria-hidden'); im.hidden = true; draw(); wait = setTimeout(function () { var was = input.value; file(function (b, f) { if (was !== input.value || !b) return; ready = { b: b, f: f }; if (im.src) URL.revokeObjectURL(im.src); im.src = URL.createObjectURL(b); im.alt = cv.getAttribute('aria-label'); im.hidden = false; cv.setAttribute('aria-hidden', 'true'); }); }, 250); }
  function save(b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'a-prayer-for-you.jpg'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 20000); }
  function byHand() { file(function (b) { if (!b) return; save(b); var t = words(); function ok() { said.textContent = 'The words are copied, and the picture is in your downloads. If it is not there, press the picture above and hold it.'; } function no() { said.textContent = 'The picture is in your downloads. If it is not there, press the picture above and hold it. This is the link: ' + link(); } if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, no); else no(); }); }
  box.addEventListener('click', function (e) {
    if (e.target.closest('[data-save]')) { count('Send: picture kept'); file(function (b) { if (b) { save(b); said.textContent = 'The picture is in your downloads. If it is not there, press the picture above and hold it.'; } }); return; }
    if (!e.target.closest('[data-go]')) return;
    count('Send: picture sent');
    if (ready && ready.f && navigator.canShare && navigator.canShare({ files: [ready.f] })) {
      navigator.share({ files: [ready.f], text: words() }).then(function () { said.textContent = 'Thank you. Now go and see them, or ring them, if you can.'; }, function (x) { if (!x || x.name !== 'AbortError') byHand(); }); return;
    }
    byHand();
  });
  input.addEventListener('input', function () { said.textContent = ''; prepare(); });
  function img(k, u) { return new Promise(function (r) { var i = new Image(); i.onload = function () { art[k] = i; r(); }; i.onerror = r; i.src = u; }); }
  draw();
  Promise.all([img('brick', '/films/front-v3/brick-night.webp'), img('win', '/films/front-v3/winb-lit.webp')].concat(document.fonts && document.fonts.load ? ['700 90px Gelasio', 'italic 400 48px Gelasio', '700 41px Carlito'].map(function (f) { return document.fonts.load(f); }) : [])).then(prepare, prepare);
})();
