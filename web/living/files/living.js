/* The living pages: small things that move behind the words. Nothing here is needed to read, pray, listen or buy.
   It stays still for a person who has asked for less motion or less data, in a hidden tab, and when it is not on the screen. */
(function () {
  var d = document, root = d.documentElement, still = window.matchMedia('(prefers-reduced-motion: reduce)'), net = navigator.connection || {};
  if (still.matches || net.saveData || !window.IntersectionObserver || !Element.prototype.animate) return;
  var all = [].slice.call(d.querySelectorAll('.lv')), pics = [].slice.call(d.querySelectorAll('.lv-pic')), light = navigator.deviceMemory && navigator.deviceMemory <= 4;
  function off() { root.classList.remove('lv-on'); d.querySelectorAll('.lv-loop').forEach(function (v) { v.remove(); }); }
  function start() {
    root.classList.add('lv-on'); if (light) root.classList.add('lv-light');
    var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    d.querySelectorAll('.lv-moves img[data-src]').forEach(function (i) { if (getComputedStyle(i).display !== 'none') i.src = dark ? i.dataset.src.replace('/dawn-', '/night-') : i.dataset.src; i.removeAttribute('data-src'); });
    var see = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('lv-go', e.isIntersecting); if (e.isIntersecting) near(); }); }, { rootMargin: '40px' });
    all.concat(pics).forEach(function (el) { see.observe(el); });
    all.forEach(angel); loops();
    addEventListener('scroll', near, { passive: true });
    if (window.matchMedia('(hover: hover)').matches) addEventListener('pointermove', function (e) { side = e.clientX / innerWidth - .5; near(); }, { passive: true });
    setTimeout(measure, 2500);
  }

  // near and far: the hills behind follow the page a little more slowly than the town
  var asked = 0, side = 0;
  function near() {
    if (asked || root.classList.contains('lv-light')) return;
    asked = requestAnimationFrame(function () {
      asked = 0; if (!root.classList.contains('lv-on')) return;
      all.forEach(function (el) {
        if (!el.classList.contains('lv-go')) return;
        var r = el.getBoundingClientRect(), up = Math.max(0, Math.min(1, -r.top / r.height)), far = el.querySelector('.lv-far'), mid = el.querySelector('.lv-near');
        if (far) far.style.transform = 'translate3d(' + (-side * 5).toFixed(1) + 'px,' + (up * 26).toFixed(1) + 'px,0)';
        if (mid) mid.style.transform = 'translate3d(' + (side * 5).toFixed(1) + 'px,0,0)';
      });
    });
  }

  // a phone that cannot keep up keeps the slow light and lets the rest go: two seconds in which every third frame comes late
  function measure(again) {
    if (d.hidden || !d.querySelector('.lv.lv-go')) return;
    var n = 0, late = 0, t0 = 0, last = 0;
    requestAnimationFrame(function tick(t) {
      if (last) { n++; if (t - last > 50) late++; } last = t; t0 = t0 || t;
      if (t - t0 < 1000) return requestAnimationFrame(tick);
      if (late * 3 < n) return;
      if (again === true) root.classList.add('lv-light'); else setTimeout(function () { measure(true); }, 2000);
    });
  }

  // somebody passes, for whoever looks closely
  var way = [[41, 100], [36.5, 95.4], [35, 91.6], [36.2, 88.4], [40, 85.2], [45.6, 83.4], [51.6, 81.6], [55.8, 78.6], [59.2, 74.4], [60, 71], [58.6, 67.4], [56.6, 63.6], [56.4, 59.4]];
  var pass = [[16, 53], [27, 49.5], [38, 47.6], [49, 47], [60, 47.8], [71, 50], [83, 53.6]];   // outside the window, over the roofs
  function angel(el) {
    var g = el.querySelector('.lv-angel'), road = g && g.dataset.way === 'sill' ? pass : way, s = el.querySelector('.lv-stay'), door = el.querySelector('.lv-door');
    function go() {
      if (el.classList.contains('lv-go') && !d.hidden && root.classList.contains('lv-on')) {
        if (s) s.animate([{ opacity: 0 }, { opacity: .4, offset: .4 }, { opacity: .4, offset: .6 }, { opacity: 0 }], { duration: 13000, easing: 'ease-in-out' });
        if (g && !root.classList.contains('lv-light')) {
          var w = g.parentNode.clientWidth, h = g.parentNode.clientHeight;
          g.animate(road.map(function (p, i) { return { transform: 'translate3d(' + p[0] * w / 100 + 'px,' + p[1] * h / 100 + 'px,0) scale(' + (1.3 - i * .06) + ')', opacity: i === 0 || i === road.length - 1 ? 0 : 1 }; }), { duration: 1900, easing: 'cubic-bezier(.35,.1,.4,1)' });
          if (door) door.animate([{ opacity: 0 }, { opacity: 1, offset: .16 }, { opacity: 0 }], { duration: 5200, delay: 1650, easing: 'ease-out' });
        }
      }
      setTimeout(go, 38000 + Math.random() * 20000);
    }
    if (g || s) setTimeout(go, s ? 9000 : 5200);
  }

  // on the films page the picture of the film in the middle of the screen moves, without sound, until somebody presses Play
  function loops() {
    var ps = [].slice.call(d.querySelectorAll('[data-lv-loop]')); if (!ps.length || light) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = e.target, v = a.querySelector('.lv-loop');
        if (e.isIntersecting && !v) {
          v = d.createElement('video'); v.className = 'lv-loop'; v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.disablePictureInPicture = true; v.src = a.dataset.lvLoop;
          v.addEventListener('playing', function () { v.classList.add('on'); }); a.insertBefore(v, a.querySelector('.play-pill'));
        }
        if (v) { if (e.isIntersecting) { var p = v.play(); if (p) p.catch(function () { v.remove(); }); } else v.pause(); }
      });
    }, { rootMargin: '-22% 0px -22% 0px', threshold: .5 });
    ps.forEach(function (a) { io.observe(a); });
  }

  if (still.addEventListener) still.addEventListener('change', function () { if (still.matches) off(); });
  if (d.readyState === 'complete') start(); else addEventListener('load', start);
})();
