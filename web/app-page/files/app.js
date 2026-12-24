// The app's own page: the film, one press for Ruth, the first four who asked, the form, and words to send.
(function () {
  'use strict';
  var $ = function (s, e) { return (e || document).querySelector(s); }, all = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };
  var root = document.documentElement, calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection || {}).saveData, held = false;
  var wide = window.matchMedia('(min-width: 60rem)');
  function count(name, data) { if (window.va) window.va('event', data ? { name: name, data: data } : { name: name }); }

  // The moving pictures: no sound, and only while they are on the screen. Where motion is not welcome, the still pictures stay.
  var scenes = all('.scene video');
  function load(v) { if (!v.getAttribute('src')) { v.muted = true; v.src = (wide.matches && v.getAttribute('data-wide')) || v.getAttribute('data-src'); v.addEventListener('playing', function () { v.classList.add('on'); }); } }
  function run(v) { if (calm || held || !v.near || v.over || v.hasAttribute('data-wait')) return; load(v); var p = v.play(); if (p) p.catch(function () {}); }
  scenes.forEach(function (v) { if (v.hasAttribute('data-once')) v.addEventListener('ended', function () { v.over = true; }); });
  if (window.IntersectionObserver) {
    if (!calm) {
      root.classList.add('motion');
      var eye = new IntersectionObserver(function (l) { l.forEach(function (e) { e.target.near = e.isIntersecting; if (e.isIntersecting) run(e.target); else e.target.pause(); }); }, { threshold: 0.2 });
      scenes.forEach(function (v) { eye.observe(v); });
      var hold = $('#hold'); hold.hidden = false;
      hold.addEventListener('click', function () { held = !held; hold.setAttribute('aria-pressed', String(held)); scenes.forEach(function (v) { if (held) v.pause(); else run(v); }); });
    }
    var came = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); came.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
    all('[data-in]').forEach(function (e) { came.observe(e); });
    var half = new IntersectionObserver(function (l) { if (l[0].isIntersecting) { l[0].target.classList.add('seen'); half.disconnect(); } }, { threshold: 0.4 });
    half.observe($('#answer'));
    // The pill is there whenever the first screen and the form are not.
    var pill = $('#pill'), near = {}, look = new IntersectionObserver(function (l) { l.forEach(function (e) { near[e.target.id] = e.isIntersecting; }); pill.classList.toggle('off', !!(near.top || near.start)); }, { threshold: 0.12 });
    look.observe($('#top')); look.observe($('#start'));
    all('main > section').forEach(function (s) { var once = new IntersectionObserver(function (l) { if (l[0].isIntersecting) { once.disconnect(); if (/^(you|press|answer|four|start)$/.test(s.id)) count('App page: saw ' + s.id); } }, { threshold: 0.2 }); once.observe(s); });
  }

  // The film. A press opens it over the whole screen, with sound. At its end the page comes back.
  var plays = all('[data-film]'), play = plays[0], box = $('#film'), track = $('track', box), movie = $('video', box), rest = all('body > header, body > main, body > footer, body > aside, .skip');
  function whole() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function shut() {
    if (box.hidden) return;
    movie.pause(); box.hidden = true; rest.forEach(function (e) { e.inert = false; });
    if (whole()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    if (movie.webkitDisplayingFullscreen) movie.webkitExitFullscreen();
    $('[data-play]', play).textContent = movie.ended ? 'Play it again' : 'Go on with the film';
    scenes.forEach(run);
    setTimeout(function () { play.focus({ preventScroll: true }); }, 80);
  }
  plays.forEach(function (one) { one.hidden = false; one.addEventListener('click', function () {
    play = one; var which = one.getAttribute('data-name') || 'the film';
    var src = window.matchMedia('(orientation: portrait)').matches ? play.getAttribute('data-tall') : play.getAttribute('data-film');
    if (movie.what !== one) { movie.what = one; track.src = one.getAttribute('data-words'); movie.src = src; }
    if (movie.ended) movie.currentTime = 0;
    box.hidden = false; rest.forEach(function (e) { e.inert = true; }); scenes.forEach(function (v) { v.pause(); });
    var go = movie.play(); if (go) go.catch(function () {});
    var ask = box.requestFullscreen || box.webkitRequestFullscreen;
    if (ask) { var p = ask.call(box); if (p && p.catch) p.catch(function () {}); }
    else if (movie.webkitEnterFullscreen) { if (movie.readyState > 0) movie.webkitEnterFullscreen(); else movie.addEventListener('loadedmetadata', function () { try { movie.webkitEnterFullscreen(); } catch (e) {} }, { once: true }); }
    $('#shut').focus({ preventScroll: true });
    if (!one.counted) { one.counted = 1; count('App page: played ' + which); }
  }); });
  $('#shut').addEventListener('click', shut);
  movie.addEventListener('ended', function () { count('App page: ' + (play.getAttribute('data-name') || 'film') + ' to the end'); shut(); });
  movie.addEventListener('webkitendfullscreen', shut);
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { document.addEventListener(n, function () { if (!whole()) shut(); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });

  // Somebody moves over the first picture, or touches it: for two seconds it comes alive. Her lamp goes on and the walls fly away.
  var bed = $('#top .scene'), awake;
  function wake() {
    var v = $('video', bed), t = v.currentTime; if (calm || held || awake || !v.duration) return;
    if (t < 1.1 || t > 7.6) v.currentTime = 1.1;
    v.playbackRate = 1.9; run(v); awake = setTimeout(function () { v.playbackRate = 1; awake = 0; }, 2000);
  }
  bed.addEventListener('pointerenter', wake); bed.addEventListener('pointerdown', wake);

  // What would you say first? Each line has its own answer, and its own turnaround.
  var turn = $('.turn'), lines = all('[data-first]'), shown = -1, pic = $('.pic img', turn), move = $('.pic video', turn), words = $('.card', turn);
  turn.hidden = false;
  move.addEventListener('playing', function () { move.classList.add('on'); });
  function answer(i, jump) {
    var b = lines[i], base = '/films/app-v1/y-' + b.getAttribute('data-first'), low = '50% ' + b.getAttribute('data-low') + '%', quiet = calm || held;
    lines.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); shown = i;
    move.pause(); move.classList.remove('on'); pic.style.objectPosition = move.style.objectPosition = low;
    pic.src = base + (quiet ? '-2.webp' : '-1.webp');
    if (!quiet) { move.src = base + '.mp4'; var p = move.play(); if (p) p.catch(function () { pic.src = base + '-2.webp'; }); }
    words.innerHTML = b.nextElementSibling.innerHTML;
    if (jump) { var r = turn.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * 0.4) turn.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); }
    count('App page: said first', { line: b.textContent });
  }
  lines.forEach(function (b, i) { b.addEventListener('click', function () { answer(i, true); }); });
  $('[data-next]').addEventListener('click', function () { answer((shown + 1) % lines.length); });

  // The dark phone. It waits until somebody touches it. Where motion is not welcome, the pool is there from the start.
  var table = $('#table'), pool = $('.pool'), touch = $('[data-touch]'), water = $('video', pool);
  if (!calm) {
    pool.classList.add('wait'); table.classList.add('asks'); touch.hidden = false;
    var dry = function () { pool.classList.remove('wait'); };
    water.addEventListener('playing', function () { water.classList.add('on'); dry(); });
    touch.addEventListener('click', function () {
      touch.hidden = true; table.classList.remove('asks'); $('.wet').focus({ preventScroll: true }); count('App page: touched the phone');
      if (held) { dry(); return; }
      water.src = water.getAttribute(pool.clientWidth * (window.devicePixelRatio || 1) > 420 ? 'data-src' : 'data-small'); var p = water.play(); if (p) p.catch(dry); setTimeout(function () { if (!water.classList.contains('on')) dry(); }, 3000);
    });
  }

  // One press. The hills fill with people, the sky grows light, and on Ruth's own phone the number climbs.
  var press = $('#press'), pray = $('#pray'), number = $('[data-n]'), come = $('video.come'), LAST = 214;
  number.textContent = '0';
  if (!calm && window.IntersectionObserver) { var soon = new IntersectionObserver(function (l) { if (l[0].isIntersecting) { soon.disconnect(); load(come); come.preload = 'auto'; } }, { threshold: 0.3 }); soon.observe($('.phone')); }
  pray.addEventListener('click', function () {
    if (press.classList.contains('lit')) return;
    count('App page: pressed Pray');
    press.classList.add('lit'); pray.setAttribute('aria-disabled', 'true'); $('[data-word]').textContent = 'Prayed';
    $('[data-toast]').textContent = 'You prayed for Ruth. They will know.';
    come.removeAttribute('data-wait'); run(come);
    function still() { $('img.come').style.opacity = 1; }
    if (calm) { number.textContent = LAST; still(); return; }
    setTimeout(function () { if (!come.classList.contains('on')) still(); }, 2500);   // held still, or a slow connection: the picture instead
    var t0 = performance.now(), LONG = 5200;
    (function on(now) { var x = Math.min(1, Math.max(0, (now - t0 - 700) / LONG)); number.textContent = Math.max(1, Math.round(LAST * x * x * (3 - 2 * x))); if (x < 1) requestAnimationFrame(on); })(t0);
  });

  // The four who asked Him: see what happened, and then praise.
  all('[data-turn]').forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () {
      var one = b.closest('.one'), v = $('.scene.b video', one), name = $('h3', one).textContent;
      if (!one.classList.contains('done')) {
        one.classList.add('done'); v.removeAttribute('data-wait'); run(v); $('.scene.a video', one).setAttribute('data-wait', ''); $('.scene.a video', one).pause();
        b.textContent = 'Praise'; b.setAttribute('aria-label', 'Praise God for ' + name); $('.txt', one).focus({ preventScroll: true }); count('App page: turned a card', { who: name });
      } else { one.classList.remove('praised'); void one.offsetWidth; one.classList.add('praised'); b.textContent = 'Praise Him!'; b.removeAttribute('aria-label'); if (!v.paused && !v.ended) return; v.over = false; v.currentTime = 0; run(v); }
    });
  });

  // The form. The visitor stays on this page.
  var form = $('[data-tell]'), msg = $('.msg', form), go = $('button', form), as = form.getAttribute('data-tell') || 'the-app', MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function say(t, bad) { msg.textContent = t; msg.classList.toggle('err', !!bad); }
  function from() { try { return sessionStorage.getItem('src') || ''; } catch (e) { return ''; } }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = form.elements.firstName, e = form.elements.email, first = f.value.trim(), email = e.value.trim(), s = from();
    f.removeAttribute('aria-invalid'); e.removeAttribute('aria-invalid');
    if (!first) { f.setAttribute('aria-invalid', 'true'); say('Please enter your first name.', true); f.focus(); return; }
    if (!MAIL.test(email)) { e.setAttribute('aria-invalid', 'true'); say('Please enter a full email address, like name@example.com.', true); e.focus(); return; }
    go.disabled = true; say('Sending…');
    fetch('/api/start', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ firstName: first, email: email, company: form.elements.company.value, reviews: '', app: 'yes', source: s ? as + '&' + s : as, page: '/the-app' }) })
      .then(function (r) { return r.json(); }).then(function (j) {
        go.disabled = false;
        if (!j.ok) { say(j.message || 'That did not go through. Please check your email address and try again.', true); return; }
        try { sessionStorage.setItem('firstName', first); if (j.key) { localStorage.setItem('abKey', j.key); localStorage.setItem('gfName', first); } } catch (x) {}
        say(''); form.reset(); form.hidden = true;
        var t = $('.thanks'); $('.thanks [data-name]').textContent = first; $('[data-mailed]').hidden = !j.emailed; t.hidden = false; t.focus(); if ($('#pill')) $('#pill').remove(); count('App page: will be told');
      }).catch(function () { go.disabled = false; say('The connection dropped. Please try again.', true); });
  });

  // The doors into the app itself, when it is open.
  all('a[href="/app"]').forEach(function (a) { a.addEventListener('click', function () { count('App page: opened the app', { from: (a.closest('section') || a).id }); }); });

  // Words to send. They go from the visitor's own phone; nothing is sent from here.
  var text = $('.bubble').textContent.trim().replace(' howtopray', ' https://howtopray'), did = $('[data-did]'), send = $('[data-send]'), copy = $('[data-copy]');
  copy.hidden = false;
  if (navigator.share) { send.hidden = false; send.addEventListener('click', function () { navigator.share({ text: text }).then(function () { count('App page: sent it on'); }).catch(function () {}); }); }
  else { copy.classList.replace('line', 'gold'); }
  copy.addEventListener('click', function () {
    count('App page: copied the words');
    function done(ok) { did.textContent = ok ? 'Copied. Now paste it into a message.' : 'Press and hold the words above to copy them.'; }
    function older() { var a = document.createElement('textarea'), ok = false; a.value = text; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); copy.focus({ preventScroll: true }); done(ok); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, older); else older();
  });
})();
