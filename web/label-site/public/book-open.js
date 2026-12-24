// /books: the book that opens. Two pages at a time on a wide screen, one on a phone. Buttons, arrow keys and a swipe turn it.
// Without this script, or with less motion, the pages change without turning.
(function () {
  'use strict';
  var book = document.querySelector('[data-open-book]'); if (!book) return;
  var pages = [].slice.call(book.querySelectorAll('.ob-pg')), LAST = pages.length - 2, still = matchMedia('(prefers-reduced-motion: reduce)'), two = matchMedia('(min-width: 860px)');
  var back = document.querySelector('[data-turn="-1"]'), on = document.querySelector('[data-turn="1"]'), said = document.querySelector('.ob-n'), at = 1, busy = false, seen = {};
  function count(name) { if (seen[name]) return; seen[name] = 1; try { window.va('event', { name: name }); } catch (e) { /* the page works without it */ } }
  function shownAt(n) { if (!two.matches) return [n]; var l = n - (n % 2); return [l, l + 1]; }
  function put(list) { pages.forEach(function (p, i) { var k = list.indexOf(i); p.classList.toggle('on', k >= 0); p.classList.toggle('left', two.matches && k === 0); p.classList.toggle('right', two.matches && k === 1); }); }
  function real(list) { return list.filter(function (i) { return i > 0 && i <= LAST; }); }
  var after = null;
  function tell() {
    if (after) after();
    var r = real(shownAt(at)); back.disabled = r[0] === 1; on.disabled = r[r.length - 1] === LAST;
    said.textContent = (r.length > 1 ? 'Pages ' + r[0] + ' and ' + r[1] : 'Page ' + r[0]) + ' of ' + LAST;
  }
  function face(i, cls) { var f = pages[i].cloneNode(true); f.className = 'ob-pg ob-face ' + (pages[i].classList.contains('ob-end') ? 'ob-end ' : '') + cls; f.removeAttribute('role'); f.removeAttribute('aria-label'); return f; }
  function turn(d) {
    if (busy) return; var now = shownAt(at), next = Math.min(LAST, Math.max(1, two.matches ? now[0] + 2 * d + (now[0] + 2 * d < 1 ? 1 : 0) : at + d));
    var then = shownAt(next); if (then[0] === now[0]) return;
    at = next; count('Books: page turned'); if (real(then).indexOf(LAST) >= 0) count('Books: read to the last page');
    var focus = document.activeElement;
    function end() { put(then); tell(); busy = false; if (focus && focus.disabled) (d > 0 ? back : on).focus({ preventScroll: true }); }
    if (still.matches || !book.animate) { end(); return; }
    busy = true; var leaf = document.createElement('div'); leaf.className = 'ob-leaf ' + (two.matches ? (d > 0 ? 'r' : 'l') : 'one'); leaf.setAttribute('aria-hidden', 'true');
    var from, to;
    if (two.matches) {
      put(d > 0 ? [now[0], then[1]] : [then[0], now[1]]);
      leaf.appendChild(face(d > 0 ? now[1] : now[0], '')); leaf.appendChild(face(d > 0 ? then[0] : then[1], 'rear'));
      from = 'rotateY(0deg)'; to = 'rotateY(' + (d > 0 ? -180 : 180) + 'deg)';
    } else {
      put(d > 0 ? then : now); leaf.appendChild(face(d > 0 ? now[0] : then[0], ''));
      from = d > 0 ? 'rotateY(0deg)' : 'rotateY(-105deg)'; to = d > 0 ? 'rotateY(-105deg)' : 'rotateY(0deg)';
    }
    book.appendChild(leaf);
    var a = leaf.animate([{ transform: from }, { transform: to }], { duration: two.matches ? 850 : 520, easing: 'cubic-bezier(0.45, 0.05, 0.25, 1)', fill: 'forwards' }), done = false;
    function fin() { if (done) return; done = true; leaf.remove(); end(); } a.onfinish = fin; setTimeout(fin, 1200);
  }
  document.querySelector('.ob-turn').addEventListener('click', function (e) { var b = e.target.closest('[data-turn]'); if (b) turn(+b.getAttribute('data-turn')); });
  document.querySelector('.ob').addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') turn(1); else if (e.key === 'ArrowLeft') turn(-1); });
  book.addEventListener('click', function (e) { if (e.target.closest('a') || String(getSelection())) return; var r = book.getBoundingClientRect(); turn(e.clientX > r.left + r.width * (two.matches ? 0.5 : 0.3) ? 1 : -1); });
  var x0 = null, y0 = 0;
  book.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  book.addEventListener('touchend', function (e) { if (x0 === null) return; var t = e.changedTouches[0], dx = t.clientX - x0; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(t.clientY - y0) * 1.5) turn(dx < 0 ? 1 : -1); x0 = null; }, { passive: true });
  function fit() { put(shownAt(at)); tell(); }
  if (two.addEventListener) two.addEventListener('change', fit);
  book.classList.add('live'); fit();

  // ---------- the film of the opening book, once, when it is seen ----------
  // Whoever asked for less motion or less data, or whose browser will not play, has the open book at once. Any touch or key opens it too.
  var room = document.querySelector('.ob'), bg = room.querySelector('.ob-bg'), film = null, watch = 0;
  function shape() { return two.matches ? 'wide' : 'tall'; }
  function morning() {
    if (at < LAST - 1 || bg.querySelector('.ob-am')) return;
    var i = new Image(); i.alt = ''; i.className = 'ob-am'; i.src = '/covers/open/' + shape() + '-morning-v1.webp'; i.onload = light; bg.appendChild(i);
  }
  function light() { var i = bg.querySelector('.ob-am'); if (i && i.complete) requestAnimationFrame(function () { bg.classList.toggle('am', real(shownAt(at)).indexOf(LAST) >= 0); }); }
  after = function () { morning(); light(); };
  function open(grow) {
    if (!room.classList.contains('film')) return; clearTimeout(watch); room.classList.remove('film');
    if (film && !film.ended) { film.pause(); if (film.duration) film.currentTime = film.duration; }
    if (!grow || !book.animate) return;
    // the page begins where it lies in the last picture of the film, and comes to the reader
    var w = shape() === 'wide', r = room.getBoundingClientRect(), b = book.getBoundingClientRect(), F = w ? [1600, 900, 0.1, 0.49, 0.42, 0.915] : [900, 1600, 0.5, 0.9, 0.555, 0.885];
    var s = Math.max(r.width / F[0], r.height / F[1]), W = F[0] * s, H = F[1] * s, x = r.left + (w ? 0 : (r.width - W) / 2), y = r.bottom - H;
    var sx = (F[3] - F[2]) * W / b.width, sy = (F[5] - F[4]) * H / b.height, dx = x + F[2] * W - b.left, dy = y + F[4] * H - b.top;
    book.style.transformOrigin = '0 0';
    book.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')', opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'none', opacity: 1 }], { duration: 1100, easing: 'cubic-bezier(0.3, 0.05, 0.15, 1)' }).onfinish = function () { book.style.transformOrigin = ''; };
  }
  var data = navigator.connection && navigator.connection.saveData;
  if (still.matches || data || !('IntersectionObserver' in window) || room.getBoundingClientRect().top < -0.4 * innerHeight) return; // already past it: nothing is hidden from a reader
  room.classList.add('film');
  film = document.createElement('video'); film.muted = true; film.playsInline = true; film.setAttribute('playsinline', ''); film.setAttribute('muted', ''); film.preload = 'none'; film.tabIndex = -1; film.disablePictureInPicture = true;
  film.poster = '/covers/open/' + shape() + '-night-v1.webp'; film.src = '/covers/open/' + shape() + '-v1.mp4'; bg.appendChild(film);
  film.addEventListener('ended', function () { count('Books: the book opened'); open(true); }); film.addEventListener('error', function () { open(false); });
  room.addEventListener('focusin', function () { open(false); }); room.addEventListener('pointerup', function () { open(true); });
  var near = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { near.disconnect(); film.preload = 'auto'; } }, { rootMargin: '700px 0px' }); near.observe(room);
  // most of the picture must be on the screen: the book lies in its lower half
  var see = new IntersectionObserver(function (es) {
    var x = es[es.length - 1]; if (x.intersectionRect.height < 0.6 * Math.min(x.boundingClientRect.height, innerHeight)) return; see.disconnect();
    watch = setTimeout(function () { open(false); }, 9000);
    var p = film.play(); if (p && p.catch) p.catch(function () { open(false); });
  }, { threshold: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8] }); see.observe(room);
}());
