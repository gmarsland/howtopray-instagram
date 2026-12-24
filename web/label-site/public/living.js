// The small life in the pictures (24 December 2026). Graham: "the same level of detail into all the websites", "subtle animations".
// Every photograph has its own: a lamp that breathes, water that glints, a leaf that falls. The rules are shared with the book's website:
// /mnt/project-files/plan/living-pages/. It starts after the page has loaded, asks for nothing but living.css, and only moves and fades.
// Nothing here is needed: without it, with reduced motion or with data saver, every page is as it was.
(function () {
  var D = document, H = D.documentElement, net = navigator.connection || {};
  if (!window.IntersectionObserver || !window.MutationObserver || !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches || net.saveData || /2g|3g/.test(net.effectiveType || '')) return;
  if (navigator.deviceMemory && navigator.deviceMemory < 4) H.classList.add('lv-low');

  // One line for each photograph; places are in hundredths of the picture. Never on a face, never on the words on the chest.
  //   g x,y,size,colour  a lamp that breathes     k x,y        a glint              w x,y,w,h    glints on water, in this area
  //   r x,y,angle        a ray of the sun         f x,w,kind   falls, in this strip  u x,y,kind   rises from here
  //   b x,y              two birds far away       t x,y,dx,dy,colour  a light that travels   d  the spots of a mirror ball   a  light goes by
  var LIFE = {
    '01e4e5ab': 'g8,12,40,w k4,8', '04d70c0c': 'f6,14,p f84,12,p', '0758b519': 'g62,12,18,w g82,33,10,r t10,38,18,0,w f0,100,r', '07828f08': 'g17,20,30,b g30,30,16,w',
    '0ecfc6f6': 'r12,0,20 f12,8,y u12,40,d', '0f9ed071': 'g27,22,16,c g72,21,16,c g16,40,20,c', '10302802': 'a', '10ad7359': 'r30,5,25 u75,50,d u20,55,d', '12c6c106': 'g78,38,14,w g88,62,8,w',
    '13f3af7a': 'g50,22,90,c g13,68,12,w g84,68,12,w', '142d63d5': 'g85,10,40,r', '178703f4': 'g20,24,14,b g62,22,12,v g84,22,14,r g10,45,16,p', '22c53bb5': 'r62,0,25 a',
    '274b1ec0': 't78,42,-12,36,r t66,30,6,10,w g14,8,8,w', '28a2d607': 'r40,0,15 f12,10,l f82,10,l', '2b6d6fb1': 'd k68,10 g12,30,20,p', '2bb445e6': 'r85,0,-25 u12,40,d f84,10,l', '33610dc6': 'w62,55,35,12 b18,8',
    '346c5d8d': 'g88,3,22,w g16,3,20,w k92,60', '35056313': 'r70,8,30 r40,5,35 u78,35,d u15,50,d', '3517f1be': 'r80,0,35 f8,14,l u85,30,d', '367ab0b9': 'b62,8 u10,62,d', '38e66038': 'u10,40,d a',
    '3a9a2732': 'w2,46,22,24 w78,46,20,24 b40,6', '3b397217': 'k16,73 k62,70 g84,22,50,w b18,15', '3bbe5677': 'u12,85,b u88,78,b k88,15 k20,27', '3cb2f295': 'k9,12 k92,30 a', '3e9623ae': 'u86,30,d u15,55,d a',
    '3f8ebbf4': 'a', '43ed8ff3': 'g15,10,40,c g82,21,18,c', '44aa8c8a': 'g22,12,30,w g80,9,26,b k62,92 u8,60,s', '4503d4d5': 'f78,16,l b22,8', '46d5e3ba': 'b18,8 u14,70,d u88,70,d g80,12,50,w',
    '4992fb37': 'g15,20,14,w g92,22,10,w k16,84 k84,84', '4c2de765': 'w0,43,22,6 a', '4ced1d00': 'b84,6 a', '4e2ece50': 'f58,16,l k42,48', '4f32d46f': 'f4,34,r k92,92 w55,50,40,16',
    '51eeb198': 'u13,38,s g24,16,30,w g64,17,8,w', '5750cbce': 'a', '5fd9df5e': 'g65,12,14,c u16,30,d', '68d8563f': 'r92,12,30 u15,45,d', '69eb3811': 'u80,82,d a', '6a1084c6': 'f14,20,l k12,45 k90,40',
    '6c2c052b': 'a', '6c768398': 'f6,20,c f76,18,c k15,30', '6d2d9f4f': 'r5,0,-20 u14,30,d', '710839e9': 'w76,52,22,10 b84,12', '739e378d': 'g10,38,10,w g30,20,14,v g85,8,20,w t4,40,24,0,w',
    '742a8215': 'g27,16,18,w g75,16,18,w u12,70,d', '75b34337': 'w2,74,22,20 w66,84,30,12', '7b1260b0': 'a', '7c211338': 'u78,20,s k58,20', '7c358d74': 'g88,25,40,w a', '7e783cca': 'a',
    '7fceae2d': 'w66,45,30,34 f70,18,l', '8021c2e9': 'u10,72,d u90,66,d g86,14,60,w', '80ebc050': 'f22,10,r u27,50,s w20,55,20,12', '815567a4': 'k12,60 k88,74 a', '837b7edc': 'g90,15,50,w u8,65,d u90,80,d b22,12',
    '8599ef05': 't70,48,28,0,w g80,35,40,w', '8761d141': 'g16,0,20,w a', '87765772': 'w76,64,20,6 f88,5,r', '88d64ea6': 'g13,19,8,w g84,10,8,w g30,8,6,w b60,5', '8b8c1f8c': 'a b34,4',
    '8d300e69': 'r30,0,20 f8,14,l f85,12,l', '8e201d52': 'g20,20,10,w g35,14,10,w g58,9,10,w g90,12,12,w', '8e6796e6': 'r45,0,20 f85,10,l u10,55,s', '90aa04e6': 'r66,0,25 u86,45,d u12,48,d', '9100c628': 'g85,12,60,w b18,6',
    '9206fe77': 'r66,0,20 f78,18,l k90,25', '95a48ea9': 'g92,38,50,w b26,6', '96cb059e': 'f0,34,s f66,34,s k20,12', '970b1b8c': 'w4,60,32,24 w64,60,32,24 g86,35,50,w', '97caf57e': 'g11,12,9,w g28,16,9,w g72,18,9,w g84,18,9,w',
    '97f43a37': 'g58,5,34,v g10,32,20,v g92,34,20,v', '9c3b80d0': 'g82,45,4,w g92,40,4,w g72,48,4,w t74,54,22,0,w', '9cd3c790': 'u14,45,s u88,40,s g10,20,60,p g92,20,60,b', '9ef2d19e': 'g80,15,20,c a', 'a43ca6f0': 'f78,16,l a',
    'aa80b8e4': 'a', 'ab23baa3': 'f0,26,s f78,22,s k44,13', 'ad821dde': 'b18,10 a', 'adcb34cb': 'r14,8,-35 a', 'b0c61b55': 'u84,62,s u12,72,s f0,25,s w80,72,16,14', 'b3114e91': 'g6,13,9,w g21,18,9,w g40,9,9,w g66,7,9,w g82,22,5,w',
    'b6431c6a': 'b22,10 u10,62,d a', 'b6890429': 'a', 'b689af5e': 'b34,5 a', 'b6d6015d': 'g18,25,60,n g80,25,60,n k10,8 k90,6', 'b92bc834': 'u88,12,d u10,15,d g84,3,60,w', 'c12cc9c6': 'a',
    'c264e9dd': 'u85,85,e u78,82,e g85,90,50,w k15,10 k85,12', 'c6977045': 'g79,16,16,w b14,12', 'cb78c868': 'w4,3,30,6 w70,3,26,6 a', 'cbf3fb79': 'g62,33,6,w t68,30,28,0,w', 'ccf4d7f0': 'k20,74 k88,60 a',
    'ce8686b2': 'u8,60,b u90,45,b k88,25', 'd5251368': 'g18,38,20,v g82,38,20,v k24,86', 'd7996e91': 'g26,17,20,w g79,16,16,w k92,60', 'd8d99ffb': 'k43,7 k86,16 k88,51 k8,72 f10,10,c f82,10,c', 'daa20503': 'a',
    'dbeead3b': 'k10,30 k88,25 k80,8 a', 'dd5fb684': 'r66,0,20 f6,14,y f84,12,y', 'e2045fda': 'r40,0,20 w4,70,24,18 u10,50,s', 'e687f219': 'w62,6,32,14 f6,10,l b78,6', 'e769281a': 'a', 'e8bddcd3': 'r66,0,20 f8,20,l f82,14,l',
    'eabcc0c2': 'k30,10 k66,6 k85,35 k28,30 g10,30,16,w g90,42,12,w', 'eb478043': 'r74,0,20 u10,55,d u90,62,d f85,10,y', 'ec3d5059': 'u10,60,s u90,45,s a', 'ee5efd00': 'g75,5,18,w k62,9',
    'ee986802': 'g28,15,14,r g67,9,14,r g12,31,16,r g79,33,16,r', 'eefc1550': 'u10,30,d a', 'efe1e214': 'r20,16,30 u12,50,d b8,20', 'f0f7a8ed': 'a', 'f678c2f5': 'a', 'f679a012': 'g50,2,60,w u22,45,d u80,48,d',
    'fba104fd': 'b14,10 w3,60,14,20 w90,50,9,12', 'fca2d08d': 'b28,8 a',
    bench: 'w2,45,28,18 f86,12,o b26,8', cafe: 'f8,10,l a', court: 'b18,15 a', jacaranda: 'f3,28,v f72,25,v', rooftop: 'b30,6 a'
  };
  var HUE = { w: '255,222,160', c: '225,238,255', r: '255,120,90', p: '255,150,200', v: '190,130,255', b: '120,170,255', n: '110,240,170' };
  var FALLS = { p: 3, v: 6, l: 3, o: 4, y: 3, s: 8, c: 6, r: 9 }, RISES = { s: 3, e: 6, b: 4, d: 4 };

  // the same picture always lives in the same way: its numbers come from its name
  function dice(s) { var h = 7, i; for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return function () { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; }; }
  function bit(cls, css) { return '<i class="lv-' + cls + '" style="' + css + '"></i>'; }
  function at(x, y) { return 'left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;'; }
  function time(r, lo, hi) { var t = lo + r() * (hi - lo); return 'animation-duration:' + t.toFixed(1) + 's;animation-delay:-' + (r() * t).toFixed(1) + 's;'; }
  function draw(name, line) {
    var r = dice(name), out = '';
    line.split(' ').forEach(function (w) {
      var k = w.charAt(0), v = w.slice(1).split(','), x = +v[0], y = +v[1], i;
      if (k === 'g') out += bit('g', at(x, y) + 'width:' + v[2] + '%;--h:' + HUE[v[3]] + ';' + time(r, 6, 9));
      if (k === 'k') out += bit('k', at(x, y) + time(r, 5, 9));
      if (k === 'w') for (i = 0; i < 6; i++) out += bit('w', at(x + r() * +v[2], y + r() * +v[3]) + time(r, 3.5, 7));
      if (k === 'r') out += bit('r', at(x, y) + '--t:rotate(' + v[2] + 'deg);' + time(r, 7, 9));
      if (k === 'f') for (i = 0; i < FALLS[v[2]]; i++) out += bit('f lv-' + v[2], 'left:' + (x + r() * y).toFixed(1) + '%;' + (v[2] === 'r' ? time(r, 0.9, 1.4) : time(r, 9, 16)));
      if (k === 'u') for (i = 0; i < RISES[v[2]]; i++) out += bit('u lv-' + v[2], at(x + (r() - 0.5) * 12, y + (r() - 0.5) * 8) + (v[2] === 'e' ? time(r, 3, 5) : time(r, 7, 12)));
      if (k === 'b') out += bit('b', at(x, y) + time(r, 16, 22));
      if (k === 't') out += '<i class="lv-t" style="' + at(x, y) + '--x:' + v[2] + ';--y:' + v[3] + ';--h:' + HUE[v[4]] + ';' + time(r, 7, 11) + '"><b></b></i>';
      if (k === 'd') for (i = 0; i < 9; i++) out += bit('d', at(r() * 96, (i % 3 ? 2 : 62) + r() * 34) + time(r, 9, 14));
      if (k === 'a') out += bit('a', time(r, 14, 20));
    });
    return out;
  }

  // ---------- who is alive ----------
  // One picture at a time on a phone, two on a tablet, three on a computer: the ones nearest to the middle. The others rest.
  var seen = [], alive = [], count = 0, soon = 0, angelAt = /^\/shop\//.test(location.pathname) ? 2 : 3;
  function keyOf(box) {
    var im = box.querySelector('img'), raw = im && (im.getAttribute('data-raw') || im.getAttribute('src')) || '', m = /\/(?:shop-people|covers|rise)\/([a-z0-9]+)(?:-s)?\.webp/.exec(decodeURIComponent(raw));
    if (m) return LIFE[m[1]] ? m[1] : '';
    return im && /\/sets\//.test(im.getAttribute('style') || raw) ? raw : ''; // a stage set: the light goes by
  }
  function wake(box) {
    var key = keyOf(box), im = box.querySelector('img'); if (!key || !im.complete || !im.naturalWidth) return false;
    var s = D.createElement('span'); s.className = 'lv'; s.setAttribute('aria-hidden', 'true');
    s.innerHTML = draw(key, LIFE[key] || 'a');
    if (++count === angelAt) s.innerHTML += '<i class="lv-angel"><b></b></i>'; // once on a page, for whoever looks closely; never spoken of
    im.insertAdjacentElement('afterend', s); s.offsetWidth; box.classList.add('lv-in');
    if (count === 1) measure();
    return true;
  }
  function rest(box) {
    var s = box.querySelector('.lv'); box.classList.remove('lv-in');
    if (s) { s.className = 'lv lv-out'; setTimeout(function () { s.remove(); }, 1300); }
  }
  function choose() {
    soon = 0; if (D.hidden) return;
    var mid = innerHeight / 2, side = innerWidth / 2, many = innerWidth < 700 ? (D.querySelector('.card-live') ? 0 : 1) : innerWidth < 1100 ? 2 : 3; // on a phone a film on a card goes first
    seen = seen.filter(function (b) { return D.contains(b); });
    var best = seen.map(function (b) { var q = b.getBoundingClientRect(); return [b, Math.abs(q.top + q.height / 2 - mid) + Math.abs(q.left + q.width / 2 - side) * 0.3 - (alive.indexOf(b) < 0 ? 0 : 60)]; })
      .filter(function (x) { return keyOf(x[0]) && !x[0].querySelector('.card-live'); }).sort(function (a, b) { return a[1] - b[1]; }).slice(0, many).map(function (x) { return x[0]; });
    alive = alive.filter(function (b) { if (best.indexOf(b) >= 0 && b.querySelector('.lv:not(.lv-out)')) return true; rest(b); return false; });
    best.forEach(function (b) { if (alive.indexOf(b) < 0 && wake(b)) alive.push(b); });
  }
  function later() { if (!soon) soon = setTimeout(choose, 260); }
  // A phone that stumbles keeps the light and loses the small things: one picture in ten that comes late, in two seconds out of two.
  // A steady 30 a second is not stumbling: an iPhone that saves its battery draws so. The first seconds belong to the page itself.
  function measure() {
    var bad = 0, go = function (then) {
      var n = 0, late = 0, t0 = 0, last = 0;
      requestAnimationFrame(function f(t) {
        if (D.hidden) return; if (!t0) t0 = last = t; n++; if (t - last > 50) late++; last = t;
        if (t - t0 < 1000) requestAnimationFrame(f); else { if (late > n / 10) bad++; then(); }
      });
    };
    setTimeout(function () { go(function () { setTimeout(function () { go(function () { if (bad === 2) H.classList.add('lv-low'); }); }, 2000); }); }, 2500);
  }

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { var i = seen.indexOf(e.target); if (e.intersectionRatio >= 0.55) { if (i < 0) seen.push(e.target); } else if (i >= 0) seen.splice(i, 1); });
    later();
  }, { threshold: [0, 0.55] });
  // the words from Mark 2 and the lamp of Psalm 119: they live only while they are on the screen
  var bands = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('lv-in', e.isIntersecting); }); }, { threshold: 0.3 });
  function band(el, html) { var s = D.createElement('span'); s.className = 'lv'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = html; el.insertBefore(s, el.firstChild); el.classList.add('lv-band'); bands.observe(el); }
  function find() {
    Array.prototype.forEach.call(D.querySelectorAll('.card-pic:not([data-lv]), .g-z:not([data-lv]), .lx-tile-pic:not([data-lv])'), function (b) { b.setAttribute('data-lv', ''); io.observe(b); });
    var up = D.querySelector('.lx-rise blockquote:not(.lv-band)'), lamp = D.querySelector('.sh-verse:not(.lv-band)'), r = dice('mark'), i, dust = '';
    for (i = 0; i < 8; i++) dust += bit('u lv-d', at(4 + r() * 92, 30 + r() * 70) + time(r, 8, 13));
    if (up) band(up, dust + '<i class="lv-figure"></i>');
    if (lamp) band(lamp, '<i class="lv-lamp"></i>');
    later();
  }
  function begin() {
    var css = D.createElement('link'); css.rel = 'stylesheet'; css.href = '/living.css';
    css.onload = function () {
      H.classList.add('lv-on'); find();
      var t = 0, main = D.getElementById('main'); if (main) new MutationObserver(function () { clearTimeout(t); t = setTimeout(find, 300); }).observe(main, { childList: true, subtree: true });
      addEventListener('scroll', later, { passive: true }); addEventListener('resize', later);
      D.addEventListener('load', later, true); // a picture that comes late
      D.addEventListener('visibilitychange', function () { H.classList.toggle('lv-stop', D.hidden); if (!D.hidden) later(); });
    };
    D.head.appendChild(css);
  }
  function calm() { if (window.requestIdleCallback) requestIdleCallback(begin, { timeout: 2500 }); else setTimeout(begin, 900); }
  if (D.readyState === 'complete') calm(); else addEventListener('load', calm);
})();
