// /impossible: the film, and its eighteen moments. Nothing plays, and nothing is loaded, before a press. One thing plays at a time.
// The film fills the screen when it plays and gives the page back when it ends (Graham, 24 December 2026: "when it plays, make it full screen by
// default, and then make it go back from full screen when it finishes"). A moment plays in its own picture, five seconds, and stays on its answer.
(function () {
  'use strict';
  var root = document.querySelector('[data-impossible]'); if (!root) return;
  var SRC = root.getAttribute('data-impossible'), LONG = 5, one = null, film = null, now = null;
  function count(name) { try { window.va('event', { name: name }); } catch (e) { /* the page works without it */ } }
  function start(v) { var p = v.play(); if (p && p.catch) p.catch(function () { /* the controls stay, or the picture */ }); }
  function make() { var v = document.createElement('video'); v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.disablePictureInPicture = true; v.src = SRC; return v; }
  function full() { return document.fullscreenElement || document.webkitFullscreenElement; }

  // ---------- the film ----------
  function fill() {
    try { var ask = film.requestFullscreen || film.webkitRequestFullscreen, p; if (ask) { p = ask.call(film); if (p && p.catch) p.catch(function () { /* it plays in its place */ }); } else if (film.webkitEnterFullscreen) film.webkitEnterFullscreen(); } catch (e) { /* it plays in its place */ }
  }
  function play() {
    stop();
    if (!film) {
      film = make(); film.controls = true; film.setAttribute('controlslist', 'nodownload'); film.poster = SRC.replace('.mp4', '.webp');
      film.setAttribute('aria-label', 'The film: That\u2019s impossible! Not with Jesus! Ninety seconds. Its questions and answers are written below.');
      film.addEventListener('play', stop);
      film.addEventListener('ended', function () {
        count('Impossible: film to the end');
        if (full()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else if (film.webkitDisplayingFullscreen) film.webkitExitFullscreen();
      });
      var b = root.querySelector('.im-film button'); b.parentNode.replaceChild(film, b);
      count('Impossible: film');
    } else if (film.ended) film.currentTime = 0;
    start(film);
    if (film.readyState >= 1 || film.requestFullscreen || film.webkitRequestFullscreen) fill(); else film.addEventListener('loadedmetadata', fill, { once: true });
    film.focus({ preventScroll: true });
  }

  // ---------- a moment ----------
  function answer(b) { var a = b.querySelector('.im-a'); if (!a.getAttribute('src')) a.src = a.getAttribute('data-src'); return a; }
  function stop() {
    if (!now) return; var b = now; now = null;
    if (film) film.muted = false; // the shop silences every other film while one plays (hush in shop-ui.js)
    one.pause(); if (one.parentNode) one.parentNode.removeChild(one);
    b.classList.remove('play'); b.setAttribute('aria-label', b.getAttribute('aria-label').replace('Stop', 'Play'));
  }
  function moment(b) {
    if (now === b) { stop(); b.focus({ preventScroll: true }); return; }
    stop(); if (film) film.pause();
    var n = +b.getAttribute('data-moment'), from = n * LONG; answer(b); b.classList.remove('done');
    var fresh = !one;
    if (fresh) {
      one = make(); one.src = SRC + '#t=' + from; one.tabIndex = -1; one.setAttribute('aria-hidden', 'true'); // it begins at its moment, so no other scene is heard first
      one.addEventListener('timeupdate', check); one.addEventListener('ended', check);
    }
    now = b; b.classList.add('play'); b.setAttribute('aria-label', b.getAttribute('aria-label').replace('Play', 'Stop'));
    one.style.visibility = 'hidden'; // the picture of the question stays until the film stands at the right place
    one.ontimeupdate = function () { if (now === b && !one.seeking && one.currentTime >= from && one.currentTime < from + LONG) one.style.visibility = ''; };
    b.insertBefore(one, b.querySelector('i'));
    if (!fresh) one.currentTime = from + 0.02;
    start(one); count('Impossible: moment ' + (n + 1));
  }
  function check() {
    if (!now || one.seeking) return; var b = now, from = b.getAttribute('data-moment') * LONG;
    if (one.currentTime < from + LONG - 0.12 || one.currentTime > from + LONG + 2) { if (one.currentTime < from - 1 || one.currentTime > from + LONG + 2) one.currentTime = from + 0.02; return; }
    b.classList.add('done'); stop();
  }
  root.addEventListener('click', function (e) {
    if (e.target.closest('[data-im-film]')) { e.preventDefault(); play(); return; }
    var b = e.target.closest('[data-moment]'); if (b) moment(b);
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  if ('IntersectionObserver' in window) { // a moment that has left the screen is silent
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (!x.isIntersecting && x.target === now) stop(); }); });
    root.querySelectorAll('[data-moment]').forEach(function (b) { io.observe(b); });
  }
})();
