// The church page: the price for the country and size chosen, the form that keeps a church's place, and "tell me when it opens".
(function () {
  'use strict';
  var $ = function (s, e) { return (e || document).querySelector(s); }, all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection || {}).saveData;
  var early = true, form = $('#reserve'), tell = $('#tell'), people = $('#people');
  function src() { try { return sessionStorage.getItem('src') || ''; } catch (e) { return ''; } }
  function chosen(name) { return $('input[name="' + name + '"]:checked'); }
  // The same sum as lib/church-order.js: 50 a person, at least 25 people, and half price for each person above 250.
  function price(n) { return 50 * Math.min(Math.max(n, 25), 250) + 25 * Math.max(0, n - 250); }
  function money(n) { return n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function count() { var n = Math.floor(Number(people.value)); return n >= 1 && n <= 20000 ? n : 0; }
  var MONEY = { au: 'A$', nz: 'NZ$', us: 'US$' }, ENDS = { au: '7 pm on Friday 1 January, Melbourne time', nz: '9 pm on Friday 1 January, New Zealand time', us: 'the end of December 31' };
  function show() {
    var c = chosen('country').value, n = count(), full = price(n), p = early ? full * 0.75 : full, au = c === 'au', sign = MONEY[c], first = early ? 'for the first year' : 'for the year';
    all('[data-cur]').forEach(function (e) { e.textContent = sign; });
    all('[data-for]').forEach(function (e) { e.hidden = e.getAttribute('data-for') !== c; });
    all('[data-low]').forEach(function (e) { e.hidden = !early; });
    all('[data-ends]').forEach(function (e) { e.textContent = ENDS[c]; });
    all('[data-order]').forEach(function (e) { e.href = '/church/order?c=' + c + (n ? '&n=' + n : ''); });
    $('[data-total]').textContent = n ? sign + money(p) : 'How many people?';
    $('[data-rest]').textContent = !n ? 'Please enter a number, up to 20,000.' : au ? first + ', plus GST. A$' + money(p * 1.1) + ' with GST.' : first + '.';
    $('[data-total2]').textContent = $('[data-total]').textContent; $('[data-rest2]').textContent = $('[data-rest]').textContent;
    printed(c, n);
    // The paper roll shows how the sum is made.
    var line = function (a, b) { return '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>'; };
    $('[data-lines]').innerHTML = !n ? '' : (n < 25 ? line('The smallest price, for 25 people', sign + money(full)) : line(money(Math.min(n, 250)) + ' people × ' + sign + '50', sign + money(50 * Math.min(n, 250))) + (n > 250 ? line(money(n - 250) + ' more × ' + sign + '25', sign + money(25 * (n - 250))) : '')) + (early ? line('25% less, first year', '−' + sign + money(full - p)) : '');
    $('[data-size]').textContent = n ? money(n) + (n === 1 ? ' person' : ' people') : 'Your number of people';
    $('[data-cost]').textContent = !n ? 'Please enter it above' : sign + money(p) + ' ' + first + (au ? ', A$' + money(p * 1.1) + ' with GST' : '');
  }
  // The page to print for a meeting. Country, size and name stand after #, so they reach no website.
  function printed(c, n) {
    var name = ''; try { name = sessionStorage.getItem('church') || ''; } catch (e) {}
    $('[data-print]').href = '/church/leaders#c=' + c + (n ? '&n=' + n : '') + (name ? '&for=' + encodeURIComponent(name) : '');
  }
  function choose(c) { $('input[name="country"][value="' + c + '"]').checked = true; show(); }
  all('input[name="country"]').forEach(function (i) { i.addEventListener('change', function () { choose(i.value); }); });
  people.addEventListener('input', show);
  // Each church sees its own country's dollars first. A link can say so (?c=us, ?c=nz, ?c=au); if not, the clock's own place does. They can always choose.
  var asked = (location.search.match(/[?&]c=(us|au|nz)\b/) || [])[1], zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  choose(asked || (/^(America|US)\/|^Pacific\/Honolulu$/.test(zone) ? 'us' : /^Pacific\/(Auckland|Chatham)$|^NZ/.test(zone) ? 'nz' : 'au'));

  // The server's clock says whether the lower first price is still open.
  fetch('/api/church-order', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (j) { if (j.ok) { early = j.early; show(); } }).catch(function () {});

  // Small living details, only where motion is welcome. They run while they are on the screen, and never cover a word.
  if (window.IntersectionObserver && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !(navigator.connection || {}).saveData) {
    document.documentElement.classList.add('lv-on');
    var seen = new IntersectionObserver(function (list) { list.forEach(function (e) { e.target.classList.toggle('lv-in', e.isIntersecting); if (e.isIntersecting) e.target.classList.add('lv-seen'); }); }, { rootMargin: '0px 0px -12% 0px' });
    all('[data-lv]').forEach(function (e) { seen.observe(e); });
  }

  // The film: a press opens it full screen, with sound. At its end, or when it is closed, the page comes back.
  var stage = $('[data-film]'), play = $('.play', stage), film = $('.movie', stage);
  if (film && play) {
    var movie = $('video', film), glow = $('canvas', film), paint = glow.getContext('2d'), ticking, wide = window.matchMedia('(min-width: 60rem)');
    var whole = function () { return document.fullscreenElement || document.webkitFullscreenElement; };
    var leave = function () { if (whole()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (movie.webkitDisplayingFullscreen) movie.webkitExitFullscreen(); };
    var shut = function () {
      if (film.hidden) return;
      movie.pause(); clearInterval(ticking); film.hidden = true; stage.classList.remove('playing'); leave();
      $('[data-play]').textContent = movie.ended ? 'Play it again' : 'Go on with the film';
      setTimeout(function () { play.focus({ preventScroll: true }); }, 120);
    };
    play.addEventListener('click', function () {
      film.hidden = false; stage.classList.add('playing');
      if (movie.ended) movie.currentTime = 0;
      var go = movie.play(); if (go) go.catch(function () {});
      var ask = film.requestFullscreen || film.webkitRequestFullscreen;
      if (ask) { var p = ask.call(film); if (p && p.catch) p.catch(function () {}); }
      else if (movie.webkitEnterFullscreen) { if (movie.readyState > 0) movie.webkitEnterFullscreen(); else movie.addEventListener('loadedmetadata', function () { try { movie.webkitEnterFullscreen(); } catch (e) {} }, { once: true }); }
      movie.focus({ preventScroll: true });
      // On a wide screen the light of the film falls on both sides of it.
      if (wide.matches && !calm) ticking = setInterval(function () { try { paint.drawImage(movie, 0, 0, 48, 27); } catch (e) {} }, 120);
    });
    $('.shut', film).addEventListener('click', shut);
    movie.addEventListener('ended', shut);
    movie.addEventListener('webkitendfullscreen', shut);
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { document.addEventListener(n, function () { if (!whole() && !film.hidden) shut(); }); });
    film.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
    movie.addEventListener('play', function () { if (window.va && !movie.dataset.counted) { movie.dataset.counted = 1; window.va('event', { name: 'Church: played the film' }); } });
    movie.addEventListener('ended', function () { if (window.va) window.va('event', { name: 'Church: film to the end' }); });
  }

  // The filmed scenes. They have no sound, and they play only while they are on the screen. Where motion is not welcome, the still picture stays.
  var held = false, hold = $('[data-hold]');
  var scenes = all('video[data-src]');
  function load(v) { if (!v.getAttribute('src')) { v.src = v.hasAttribute('data-wide') && window.matchMedia('(min-width: 60rem)').matches ? v.getAttribute('data-wide') : v.getAttribute('data-src'); v.addEventListener('playing', function () { v.classList.add('on'); }); } }
  function run(v) { if (calm || held || !v.wanted || v.done) return; load(v); var p = v.play(); if (p) p.catch(function () {}); }
  scenes.forEach(function (v) { v.muted = true; if (v.hasAttribute('data-once')) v.addEventListener('ended', function () { v.done = true; v.parentNode.classList.add('came'); }); });
  if (!calm && window.IntersectionObserver) {
    var near = new IntersectionObserver(function (list) { list.forEach(function (e) { var v = e.target; v.wanted = e.isIntersecting && !v.hasAttribute('data-wait'); if (v.wanted) run(v); else v.pause(); }); }, { threshold: 0.25 });
    var start = function () { scenes.forEach(function (v) { near.observe(v); }); };
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
    hold.hidden = false;
    hold.addEventListener('click', function () {
      held = !held; hold.setAttribute('aria-pressed', String(held)); document.documentElement.classList.toggle('held', held);
      scenes.forEach(function (v) { if (held) v.pause(); else run(v); });
    });
  }

  // Tuesday, 2.04 am. Press Pray, and her church fills, from the seats around her outwards.
  var open = $('[data-open]'), pray = $('[data-pray]'), told = $('[data-tell]'), next = $('[data-next]'), full = $('.with video', open);
  full.setAttribute('data-wait', '');
  if (!calm) window.addEventListener('load', function () { setTimeout(function () { load(full); full.preload = 'auto'; }, 1500); });
  full.addEventListener('ended', function () { full.currentTime = 5.6; if (!held && full.wanted) full.play(); });
  function known(n) { told.innerHTML = '<b>' + n + '</b> ' + (n === 1 ? 'person in her church is praying' : 'people in her church are praying') + ' for Lois.'; }
  pray.addEventListener('click', function () {
    var n = 0, most = 99, box = told.parentNode;
    if (window.va) window.va('event', { name: 'Church: pressed Pray' });
    open.classList.add('known'); pray.disabled = true; pray.textContent = 'You prayed for Lois';
    full.removeAttribute('data-wait'); full.wanted = true; run(full);
    function end() { told.innerHTML = '<b>99</b> people in her church are praying for Lois. She sees the number. Now she knows.'; box.setAttribute('aria-live', 'polite'); next.hidden = false; pray.hidden = true; if (document.activeElement === document.body) next.focus({ preventScroll: true }); }
    if (calm) { end(); return; }
    box.setAttribute('aria-live', 'off');
    (function on() { n += 1; known(n); if (n < most) setTimeout(on, n === 1 ? 900 : Math.max(24, 380 * Math.pow(0.86, n))); else setTimeout(end, 900); })();
  });

  // One minute of stillness. A deer stands in the open door of an empty church. While nobody moves it comes nearer, and the sun rises.
  // When the visitor moves, it waits. The minute goes on by itself, and the deer always arrives: nobody can fail. It can be ended at any time.
  var minute = $('[data-minute]'), box = $('[data-still-film]');
  if (box.showModal) (function () {
    var deer = $('video', box), aisle = $('canvas', box), light = aisle.getContext('2d'), hush = $('[data-hush]', box), MINUTE = 60000, clock, lock, gone, last, begun, rest, from, quiet;
    function say(words, stay) { if (hush.textContent !== words) hush.textContent = words; hush.classList.add('say'); clearTimeout(quiet); if (!stay) quiet = setTimeout(function () { hush.classList.remove('say'); }, 4000); }
    function done() { return box.classList.contains('done'); }
    function arrive() { box.classList.add('there'); }
    // A phone goes dark when nobody touches it. For this minute it may stay awake.
    function awake() { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').then(function (l) { if (box.open) lock = l; else l.release(); }).catch(function () {}); }
    function tick() {
      var now = Date.now(), step = Math.min(now - last, 1000); last = now;
      if (document.hidden) return;
      gone += step;
      if (gone >= MINUTE && !done()) {
        box.classList.add('done'); arrive(); say('That was one minute. Go on whenever you are ready.', true); minute.textContent = 'Be still for another minute';
        if (window.va) window.va('event', { name: 'Church: a whole minute of stillness' });
      }
      if (calm || deer.ended || done()) return;
      // It begins after four seconds. If it had to wait, it walks a little faster afterwards, so that it arrives with the end of the minute.
      if (gone > 4000 && now > rest) {
        if (deer.duration) deer.playbackRate = Math.min(2.5, Math.max(1, (deer.duration - deer.currentTime) / Math.max(1, (MINUTE - 6000 - gone) / 1000)));
        if (deer.paused) { var p = deer.play(); if (p) p.catch(function () {}); }
      } else if (!deer.paused) deer.pause();
      if (window.innerWidth > window.innerHeight * 0.7 && deer.currentTime) try { light.drawImage(deer, 0, 0, 27, 48); aisle.classList.add('on'); } catch (e) {}
    }
    function moved() { if (calm || done() || deer.ended || gone < 4000) return; rest = Date.now() + 1500; deer.pause(); say('You moved, so it waits. Be still.'); }
    function close() { if (box.open) box.close(); }
    minute.addEventListener('click', function () {
      box.className = 'minute' + (calm ? ' there' : ''); aisle.classList.remove('on');
      [].forEach.call(box.querySelectorAll('img'), function (i) { if (!i.getAttribute('src')) i.src = i.getAttribute('data-src'); });
      if (!calm) { if (!deer.getAttribute('src')) deer.src = deer.getAttribute(Math.min(window.innerWidth, window.innerHeight) * Math.min(window.devicePixelRatio || 1, 2) < 640 ? 'data-small' : 'data-big'); deer.muted = true; deer.preload = 'auto'; deer.currentTime = 0; }
      gone = 0; rest = 0; from = null; last = Date.now(); hush.textContent = '';
      box.showModal(); document.documentElement.classList.add('hushed'); $('[data-go-on]', box).focus({ preventScroll: true });
      say('Be still. Your minute has begun.'); awake(); clearInterval(clock); clock = setInterval(tick, 200);
      if (window.va) window.va('event', { name: 'Church: one minute of stillness' });
    });
    $('[data-go-on]', box).addEventListener('click', close);
    box.addEventListener('close', function () { clearInterval(clock); clearTimeout(quiet); deer.pause(); if (lock) { lock.release().catch(function () {}); lock = null; } document.documentElement.classList.remove('hushed'); minute.focus({ preventScroll: true }); });
    deer.addEventListener('playing', function () { box.classList.add('walks'); });
    deer.addEventListener('ended', arrive);
    // A hand that trembles a little is still. Only a real movement counts.
    box.addEventListener('pointermove', function (e) { if (!from || e.pointerType !== from.t || Date.now() - from.at > 700) { from = { x: e.clientX, y: e.clientY, t: e.pointerType, at: Date.now() }; return; } if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 24) { from = null; moved(); } });
    box.addEventListener('pointerdown', function (e) { if (!e.target.closest('button')) moved(); });
    ['wheel', 'touchmove', 'keydown'].forEach(function (n) { box.addEventListener(n, function (e) { if (e.key !== 'Escape' && e.key !== 'Enter' && e.key !== ' ') moved(); }, { passive: true }); });
    document.addEventListener('visibilitychange', function () { if (box.open && !document.hidden) awake(); });
    $('[data-press]').hidden = false;
  })();

  // A walk through the app, over the page. It is loaded when it is asked for, and it carries the name on the sign.
  var walk = $('[data-walk]');
  if (walk.showModal) all('[data-try-app]').forEach(function (b) { b.addEventListener('click', function () {
    var frame = $('iframe', walk); if (!frame.getAttribute('src')) frame.src = '/church/app/try.htm#inside';
    walk.showModal(); document.documentElement.classList.add('hushed');
    if (window.va) window.va('event', { name: 'Church: opened the walk through the app' });
  }); });
  else all('[data-try-app]').forEach(function (b) { b.addEventListener('click', function () { location.href = '/church/app/try.htm'; }); });
  $('[data-walk-shut]').addEventListener('click', function () { walk.close(); });
  walk.addEventListener('close', function () { document.documentElement.classList.remove('hushed'); });

  // Graham's own free sample. It is asked for only when somebody presses.
  var hear = $('[data-hear]'), heard = $('[data-heard]'), voice;
  hear.hidden = !window.Audio;
  hear.addEventListener('click', function () {
    if (voice) { if (voice.paused) voice.play(); else voice.pause(); return; }
    voice = new Audio(); hear.disabled = true; heard.textContent = 'One moment.';
    function no() { voice = null; hear.disabled = false; hear.textContent = 'Hear me read'; heard.textContent = 'It did not play. Please try again.'; }
    voice.addEventListener('playing', function () { hear.disabled = false; hear.textContent = 'Pause'; heard.textContent = 'The beginning of the book.'; });
    voice.addEventListener('pause', function () { hear.textContent = 'Go on'; });
    voice.addEventListener('error', no);
    fetch('/api/audiobook/status').then(function (r) { return r.json(); }).then(function (j) { if (!j.sampleUrl) throw new Error('sample'); voice.src = j.sampleUrl; return voice.play(); }).catch(no);
    if (window.va) window.va('event', { name: 'Church: heard the book' });
  });

  // A link to a part that is folded away opens it.
  function unfold() { var e = /^#[a-z]+$/.test(location.hash) && $(location.hash); if (e && e.tagName === 'DETAILS' && !e.open) { e.open = true; e.scrollIntoView(); } }
  window.addEventListener('hashchange', unfold); unfold();
  all('a[href="#mine"]').forEach(function (a) { a.addEventListener('click', function () { $('#mine').open = true; }); });

  // Words to pass on. The visitor sends them from their own phone; nothing is sent from here.
  all('[data-pass]').forEach(function (box) {
    var bubble = $('.bubble', box), did = $('.did', box), send = $('[data-send]', box), kind = box.getAttribute('data-pass');
    function noted(how) { if (window.va) window.va('event', { name: 'Church: words for ' + kind, data: { how: how } }); }
    function done(ok) { did.textContent = ok ? 'Copied. Now paste it into a message.' : 'Press and hold the words above to copy them.'; }
    if (navigator.share) { send.hidden = false; send.addEventListener('click', function () { navigator.share({ text: bubble.textContent.trim() }).then(function () { noted('sent'); }).catch(function () {}); }); }
    $('[data-copy]', box).addEventListener('click', function () {
      var text = bubble.textContent.trim(); noted('copied');
      function older() { var a = document.createElement('textarea'), ok = false; a.value = text; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); $('[data-copy]', box).focus({ preventScroll: true }); done(ok); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, older); else older();
    });
  });

  // The words for a person's own pastor carry the church's name, so that the pastor finds it on the sign. After # it reaches no website.
  var mine = $('#say-mine'), mineMail = $('[data-pass="mine"] a'), ours = mine.textContent.trim(), page = ours.match(/https:\S+$/)[0];
  function forPastor(name) {
    var words = name ? ours.replace('our church', name).replace(page, page + '#for=' + encodeURIComponent(name.replace(/’/g, "'")).replace(/'/g, '%27').replace(/[()]/g, function (c) { return c === '(' ? '%28' : '%29'; })) : ours;
    mine.textContent = words; mineMail.href = 'mailto:?subject=' + encodeURIComponent('For ' + (name || 'our church')) + '&body=' + encodeURIComponent(words);
  }

  // Your church's name goes up on the sign, one letter after another, and then through the page. It is sent nowhere until the form is sent.
  var called = $('#called'), board = $('[data-letters]'), sign = $('#sign video'), said = $('[data-said]'), waiting;
  function clean(s) { return String(s).replace(/[^\p{L}\p{M}\p{N} .,&'’()\-]/gu, '').replace(/\s+/g, ' ').replace(/'/g, '’').slice(0, 40); }
  function rows(name) {
    var words = name.toUpperCase().split(' '), best = [name.toUpperCase()], most = best[0].length;
    if (most > 13) for (var i = 1; i < words.length; i++) { var a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < most) { most = m; best = [a, b]; } }
    return best;
  }
  function put(name, drop) {
    var list = rows(name || 'Your church').concat('PRAYS AT 2 AM'), k = 0;
    board.textContent = ''; board.style.setProperty('--n', Math.max.apply(null, list.map(function (r) { return r.length; }))); board.style.setProperty('--r', list.length);
    list.forEach(function (r) { var line = document.createElement('span'); r.split('').forEach(function (c) { var l = document.createElement('i'); l.textContent = c === ' ' ? '\u00a0' : c; l.style.setProperty('--t', ((k * 47) % 9 - 4) * 0.35 + 'deg'); l.style.setProperty('--d', k * 38 + 'ms'); k++; line.appendChild(l); }); board.appendChild(line); });
    board.classList.toggle('drop', !!drop && !calm);
    board.setAttribute('aria-label', 'The sign says: ' + (name || 'Your church') + ' prays at 2 AM.');
  }
  function sayName(quiet) {
    var name = clean(called.value).trim();
    put(name, true);
    all('[data-church]').forEach(function (e) { e.textContent = name || e.getAttribute('data-was') || (e.setAttribute('data-was', e.textContent), e.textContent); });
    $('[data-signed]').hidden = !name;
    forPastor(name);
    if (!quiet) said.textContent = name ? 'The sign now says: ' + name + ' prays at 2 AM.' : '';
    try { sessionStorage.setItem('church', name); } catch (e) {}
    show();
    if (sign.src && name) { sign.done = false; sign.currentTime = 0; run(sign); }
    if (name && !quiet && window.va && !called.counted) { called.counted = 1; window.va('event', { name: 'Church: put a name on the sign' }); }
  }
  all('[data-church]').forEach(function (e) { e.setAttribute('data-was', e.textContent); });
  called.addEventListener('input', function () { clearTimeout(waiting); waiting = setTimeout(sayName, 420); });
  // A letter can carry the name: /church#for=St%20Mark%27s . What stands after # is never sent to a website.
  var given = (location.hash.match(/^#for=([^&]{1,120})/) || [])[1] || '';
  try { given = given ? decodeURIComponent(given.replace(/\+/g, ' ')) : sessionStorage.getItem('church') || ''; } catch (e) { given = ''; }
  if (clean(given).trim()) { called.value = clean(given).trim(); sayName(true); } else put('', false);

  function sayer(f) { var m = $('.msg', f); return function (t, bad) { m.textContent = t; m.classList.toggle('err', !!bad); }; }
  function post(url, data) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }).then(function (r) { return r.json(); });
  }
  var MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // The order page takes the country and the size in its address. The church's name goes with the visitor in their own browser, never in the address.
  form.addEventListener('submit', function (ev) { ev.preventDefault(); location.href = '/church/order?c=' + chosen('country').value + (count() ? '&n=' + count() : ''); });

  // The films for a church's own screen: one plays at a time, and nothing loads before a press.
  var rail = $('.rail'), running;
  all('[data-run]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (running) { running.pause(); running.remove(); }
      var v = running = document.createElement('video'), shut = function () { if (v.parentNode) { var had = v === document.activeElement; v.remove(); if (had) b.focus(); } };
      v.controls = true; v.playsInline = true; v.src = b.getAttribute('data-run'); v.setAttribute('aria-label', b.textContent.trim().replace(/^Play /, '')); v.addEventListener('ended', shut);
      b.parentNode.appendChild(v); v.focus(); v.play().catch(function () {});
    });
  });
  var moves = all('[data-move]');
  function reach() { var max = rail.scrollWidth - rail.clientWidth - 4; moves[0].disabled = rail.scrollLeft < 4; moves[1].disabled = rail.scrollLeft > max; }
  if (rail) {
    moves.forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { rail.scrollBy({ left: Number(b.getAttribute('data-move')) * Math.max(280, rail.clientWidth * 0.8), behavior: calm ? 'auto' : 'smooth' }); }); });
    rail.addEventListener('scroll', reach, { passive: true }); window.addEventListener('resize', reach); reach();
  }

  var tellSay = sayer(tell), tellGo = $('.go', tell);
  tell.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var first = tell.elements.firstName.value.trim(), email = tell.elements.email.value.trim(), s = src();
    if (!first) { tellSay('Please enter your first name.', true); tell.elements.firstName.focus(); return; }
    if (!MAIL.test(email)) { tellSay('Please enter a full email address, like name@example.com.', true); tell.elements.email.focus(); return; }
    tellGo.disabled = true; tellSay('Sending…');
    post('/api/start', { firstName: first, email: email, company: tell.elements.company.value, reviews: '', app: 'yes', source: s ? 'church&' + s : 'church', page: '/church' }).then(function (j) {
      tellGo.disabled = false;
      if (j.ok) { tell.reset(); tellSay('Thank you, ' + first + '. I will tell you the day the app opens. The audiobook is on its way to your email now.'); }
      else tellSay(j.message || 'That did not go through. Please check your email address and try again.', true);
    }).catch(function () { tellGo.disabled = false; tellSay('The connection dropped. Please try again.', true); });
  });
})();
