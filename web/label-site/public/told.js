// The pictures on /somebody-told-me and /christmas. On the first, one gold square is the person who told you; every other light began there.
// The name is used for the drawing only: it is not counted, not stored and not put in the link.
(function () {
  'use strict';
  var root = document.querySelector('[data-told]'); if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var cv = $('.td-pic'), g = cv.getContext('2d'), input = $('#td-name'), said = $('.td-said');
  var W = 1080, H = 1350, S = 45, COLS = W / S, ROWS = H / S, OX = 12, OY = 5;
  var XMAS = root.getAttribute('data-told') === 'christmas';
  var LINK = location.origin + (XMAS ? '/christmas?utm_source=share&utm_medium=friend&utm_content=birthday-card' : '/somebody-told-me?utm_source=share&utm_medium=friend&utm_content=it-was-you');
  var WORDS = XMAS ? 'Whose birthday is it? We signed His card. Will you sign it too?' : 'Somebody told me about Jesus. It was you. Thank you. Who told you?';
  var FILE = XMAS ? 'happy-birthday-jesus.png' : 'somebody-told-me.png', EVENT = XMAS ? 'Christmas card: ' : 'Told: ';
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function count(name) { try { window.va('event', { name: name }); } catch (e) { /* the page works without it */ } }

  // Christmas: the star over the place where He was (Matthew 2:9), a long ray down and the others shorter
  function starAt(x, y) {
    var dx = Math.abs(x - OX), dy = y - OY, down = dy > 0;
    if (dx === 0) return down ? (dy <= 24 ? 1 - dy / 30 : 0) : (-dy <= 5 ? 1 + dy / 9 : 0);
    if (dy === 0) return dx <= 8 ? 1 - dx / 11 : 0;
    if (dx === Math.abs(dy)) return dx <= 3 ? 0.75 - dx / 6 : 0;
    return dx === 1 && down && dy <= 6 ? 0.45 - dy / 18 : 0;
  }
  function drawStar(part) {
    var x, y, v, d, tw;
    g.fillStyle = '#13233f'; g.fillRect(0, 0, W, H);
    for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) {
      v = starAt(x, y); d = Math.abs(x - OX) + Math.abs(y - OY); tw = ((x * 73 + y * 151) % 29) === 0;
      g.fillStyle = v && d / 26 <= part ? 'rgba(233,205,134,' + Math.max(0.12, v).toFixed(2) + ')' : tw ? 'rgba(245,240,228,' + (0.3 * part).toFixed(2) + ')' : 'rgba(245,240,228,0.035)';
      g.fillRect(x * S + 4, y * S + 4, S - 8, S - 8);
    }
  }
  // the same pattern each time: from the first square, each light finds a few neighbours
  var seed = 7, cells = [], seen = {};
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  (function grow() {
    var edge = [[OX, OY, 0]]; seen[OX + ',' + OY] = 1;
    while (edge.length) {
      var c = edge.splice(Math.floor(rnd() * Math.min(edge.length, 6)), 1)[0]; cells.push(c);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var x = c[0] + d[0], y = c[1] + d[1], k = x + ',' + y;
        if (x < 0 || y < 0 || x >= COLS || y >= ROWS || seen[k] || rnd() > 0.8) return;
        seen[k] = 1; edge.push([x, y, c[2] + 1]);
      });
    }
  })();

  function fit(text, max, size, font) { do { g.font = font.replace('#', size); size -= 4; } while (g.measureText(text).width > max && size > 40); }
  function name() { return input.value.replace(/\s+/g, ' ').trim(); }
  function signed(part) {
    drawStar(part);
    var gx = (OX + 0.5) * S, gy = (OY + 0.5) * S, glow = g.createRadialGradient(gx, gy, 10, gx, gy, 300), who = name(), q;
    glow.addColorStop(0, 'rgba(214,182,104,0.7)'); glow.addColorStop(1, 'rgba(214,182,104,0)');
    g.fillStyle = glow; g.fillRect(gx - 300, 0, 600, gy + 300);
    q = g.createLinearGradient(0, 480, 0, 1300);
    q.addColorStop(0, 'rgba(19,35,63,0)'); q.addColorStop(0.12, 'rgba(19,35,63,0.93)'); q.addColorStop(1, 'rgba(19,35,63,0.97)');
    g.fillStyle = q; g.fillRect(0, 480, W, H - 480);
    g.fillStyle = '#e9cd86'; g.fillRect(gx - 36, gy - 36, 72, 72);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#f5f0e4'; fit('Happy birthday,', 940, 130, '700 #px Gelasio, Georgia, serif');
    g.fillText('Happy birthday,', W / 2, 700); g.fillText('Jesus.', W / 2, 840);
    g.fillStyle = '#d6b668';
    if (who) { g.font = 'italic 700 56px Gelasio, Georgia, serif'; g.fillText('with love from', W / 2, 965); fit(who, 920, 110, 'italic 700 #px Gelasio, Georgia, serif'); g.fillText(who, W / 2, 1080); }
    else { g.fillRect(W / 2 - 260, 1050, 520, 4); }
    g.fillStyle = '#f5f0e4'; g.font = '700 42px Carlito, Calibri, sans-serif'; g.fillText('Sign His card:  jesusisthehealer.shop/christmas', W / 2, 1240);
    cv.setAttribute('aria-label', 'The card: Happy birthday, Jesus.' + (who ? ' With love from ' + who + '.' : ''));
  }
  function draw(part) {
    if (XMAS) { signed(part); return; }
    g.fillStyle = '#13233f'; g.fillRect(0, 0, W, H);
    var n = Math.ceil(cells.length * part), i, c, x, y;
    for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) { g.fillStyle = 'rgba(245,240,228,0.035)'; g.fillRect(x * S + 4, y * S + 4, S - 8, S - 8); }
    for (i = 1; i < n; i++) {
      c = cells[i];
      g.fillStyle = i % 7 === 0 ? 'rgba(214,182,104,0.75)' : 'rgba(245,240,228,' + (0.6 - Math.min(0.32, c[2] * 0.012)) + ')';
      g.fillRect(c[0] * S + 4, c[1] * S + 4, S - 8, S - 8);
    }
    // a quiet place for the words
    var q = g.createLinearGradient(0, 330, 0, 1290);
    q.addColorStop(0, 'rgba(19,35,63,0)'); q.addColorStop(0.1, 'rgba(19,35,63,0.96)'); q.addColorStop(0.9, 'rgba(19,35,63,0.96)'); q.addColorStop(1, 'rgba(19,35,63,0)');
    g.fillStyle = q; g.fillRect(0, 330, W, 960);
    // the one who told you
    var gx = (OX + 0.5) * S, gy = (OY + 0.5) * S, glow = g.createRadialGradient(gx, gy, 10, gx, gy, 230);
    glow.addColorStop(0, 'rgba(214,182,104,0.75)'); glow.addColorStop(1, 'rgba(214,182,104,0)');
    g.fillStyle = glow; g.fillRect(gx - 230, gy - 230, 460, 460);
    g.fillStyle = '#e9cd86'; g.fillRect(gx - 36, gy - 36, 72, 72);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#f5f0e4'; fit('Somebody told me', 900, 92, '700 #px Gelasio, Georgia, serif');
    g.fillText('Somebody told me', W / 2, 530); g.fillText('about Jesus.', W / 2, 635);
    var who = name();
    g.fillStyle = '#d6b668';
    if (who) { fit(who + ',', 920, 150, '700 #px Gelasio, Georgia, serif'); g.fillText(who + ',', W / 2, 835); }
    fit('it was you.', 920, who ? 120 : 150, 'italic 700 #px Gelasio, Georgia, serif'); g.fillText(who ? 'it was you.' : 'It was you.', W / 2, who ? 965 : 875);
    g.fillStyle = '#f5f0e4'; g.font = '400 58px Carlito, Calibri, sans-serif'; g.fillText('Thank you.', W / 2, 1075);
    g.font = '700 38px Carlito, Calibri, sans-serif'; g.fillStyle = '#f5f0e4';
    g.fillText('Who told you?  jesusisthehealer.shop/somebody-told-me', W / 2, 1205);
    cv.setAttribute('aria-label', 'The picture: Somebody told me about Jesus. ' + (who ? who + ', it' : 'It') + ' was you. Thank you.');
  }
  var run = 0;
  // the same question for a whole group: a church chat, a family, a story. Everybody answers with a different name.
  var ASK_LINK = location.origin + '/somebody-told-me?utm_source=share&utm_medium=group&utm_content=ask-everybody', askReady = null;
  function askWords() { var who = name(); return 'Who told you about Jesus? ' + (who ? 'For me, it was ' + who + '. Who was it for you?' : 'One name each.') + ' ' + ASK_LINK; }
  function askFile(done) {
    var c = document.createElement('canvas'), was = g, label = cv.getAttribute('aria-label'), who = name(), q;
    c.width = W; c.height = H; g = c.getContext('2d');
    draw(1); cv.setAttribute('aria-label', label);
    q = g.createLinearGradient(0, 330, 0, 1290);
    q.addColorStop(0, 'rgba(19,35,63,0)'); q.addColorStop(0.1, '#13233f'); q.addColorStop(0.94, '#13233f'); q.addColorStop(1, 'rgba(19,35,63,0)');
    g.fillStyle = q; g.fillRect(0, 330, W, 960);
    g.fillStyle = '#f5f0e4'; fit('Who told you', 920, 160, '700 #px Gelasio, Georgia, serif');
    g.fillText('Who told you', W / 2, 610); g.fillText('about Jesus?', W / 2, 770);
    g.fillStyle = '#d6b668';
    fit(who ? 'For me, it was ' + who + '.' : 'One name each.', 920, 92, 'italic 700 #px Gelasio, Georgia, serif');
    g.fillText(who ? 'For me, it was ' + who + '.' : 'One name each.', W / 2, 940);
    g.fillStyle = '#f5f0e4'; g.font = '400 58px Carlito, Calibri, sans-serif'; g.fillText(who ? 'Who was it for you?' : 'Then thank them.', W / 2, 1060);
    g.font = '700 38px Carlito, Calibri, sans-serif'; g.fillText('jesusisthehealer.shop/somebody-told-me', W / 2, 1205);
    g = was;
    c.toBlob(function (b) { done(b, b && window.File ? new File([b], 'who-told-you.png', { type: 'image/png' }) : null); }, 'image/png');
  }
  function play() {
    var mine = ++run, t0 = 0;
    if (still) { draw(1); return; }
    requestAnimationFrame(function step(t) { if (mine !== run) return; if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 2600); draw(p); if (p < 1) requestAnimationFrame(step); });
  }
  function full() { run++; draw(1); }
  function file(done) {
    full();
    cv.toBlob(function (b) { done(b, b && window.File ? new File([b], FILE, { type: 'image/png' }) : null); }, 'image/png');
  }
  function save(b) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = FILE;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 20000);
  }
  function copy(text, ok, el) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { el.textContent = ok; }, function () { el.textContent = 'Copy this link: ' + text; });
    else el.textContent = 'Copy this link: ' + text;
  }
  // the picture is made ready while they type, because a phone only opens its sending window straight after a press
  var ready = null, wait = 0;
  function prepare() { clearTimeout(wait); ready = null; askReady = null; wait = setTimeout(function () { var was = input.value; if (!XMAS) askFile(function (b, f) { if (was === input.value) askReady = { b: b, f: f }; }); file(function (b, f) { if (was === input.value) ready = { b: b, f: f }; }); }, 350); }
  input.addEventListener('input', function () { said.textContent = ''; full(); prepare(); });

  $('.td-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!name()) { said.textContent = XMAS ? 'Write your name first, so that the card is signed.' : 'Write their name first. Any name you call them is right.'; input.focus(); return; }
    count(EVENT + 'send');
    if (ready && ready.f && navigator.canShare && navigator.canShare({ files: [ready.f] })) {
      navigator.share({ files: [ready.f], text: WORDS + ' ' + LINK }).then(function () { said.textContent = XMAS ? 'Your card is signed. Happy birthday, Jesus.' : 'Thank you. Now, is there somebody you could tell?'; }, function (err) { if (!err || err.name !== 'AbortError') saveIt(); });
      return;
    }
    saveIt();
  });
  function saveIt() { file(function (b) { if (!b) return; save(b); copy(WORDS + ' ' + LINK, 'The picture is saved, and the words are copied. Put them both in a message.', said); }); }
  $('[data-told-save]').addEventListener('click', function () { count(EVENT + 'save'); file(function (b) { if (b) { save(b); said.textContent = 'The picture is saved.'; } }); });
  var ask = $('[data-told-ask]');
  if (ask && !XMAS) ask.addEventListener('click', function () {
    var el = $('.td-said3'), words = askWords();
    function keep() { askFile(function (b) { if (!b) return; var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'who-told-you.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 20000); copy(words, 'The picture is saved, and the words are copied. Put them both in your chat.', el); }); }
    count('Told: ask everybody');
    if (askReady && askReady.f && navigator.canShare && navigator.canShare({ files: [askReady.f] })) {
      navigator.share({ files: [askReady.f], text: words }).then(function () { el.textContent = 'Now read the names as they come in.'; }, function (err) { if (!err || err.name !== 'AbortError') keep(); });
      return;
    }
    keep();
  });
  $('[data-told-prayer]').addEventListener('click', function () {
    var x = 'I thought of you. Here is a short, free prayer.', u = 'https://howtoprayforthesickandexpectamiracle.com/pray?utm_source=share&utm_medium=friend&utm_content=' + (XMAS ? 'christmas-card' : 'told'), el = $('.td-said2');
    count(EVENT + 'prayer');
    if (navigator.share) navigator.share({ title: 'A free prayer', text: x, url: u }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(x + ' ' + u, 'The link is copied. Paste it into a message.', el); });
    else copy(x + ' ' + u, 'The link is copied. Paste it into a message.', el);
  });

  // the film of the song: it fills the screen when it plays, and gives the page back when it ends
  var fb = $('[data-told-film]');
  if (fb) fb.addEventListener('click', function () {
    var v = document.createElement('video'), src = fb.getAttribute('data-told-film');
    v.src = src; v.poster = src.replace('.mp4', '.webp'); v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('controlslist', 'nodownload');
    v.setAttribute('aria-label', 'The film Somebody Told Me: a gospel song in ninety seconds. People in eighteen places ask who told you.');
    function big() { try { var ask = v.requestFullscreen || v.webkitRequestFullscreen, p; if (ask) { p = ask.call(v); if (p && p.catch) p.catch(function () { /* it plays in its place */ }); } else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); } catch (e) { /* it plays in its place */ } }
    v.addEventListener('ended', function () { count('Told: film to the end'); if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else if (v.webkitDisplayingFullscreen) v.webkitExitFullscreen(); });
    fb.parentNode.replaceChild(v, fb); count('Told: film'); var p = v.play(); if (p && p.catch) p.catch(function () { /* the film's own button is there */ });
    if (v.requestFullscreen || v.webkitRequestFullscreen) big(); else v.addEventListener('loadedmetadata', big, { once: true });
    v.focus({ preventScroll: true });
  });
  if (/utm_content=(it-was-you|birthday-card)/.test(location.search)) $('.td-sent').hidden = false;
  draw(still ? 1 : 0);
  var go = function () { play(); prepare(); };
  if (document.fonts && document.fonts.load) Promise.all(['700 90px Gelasio', 'italic 700 90px Gelasio', '400 58px Carlito', '700 38px Carlito'].map(function (f) { return document.fonts.load(f); })).then(go, go); else go();
})();
