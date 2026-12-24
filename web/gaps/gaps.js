// What the five pages do: the light on /jesus, the marks on /about, the doors on /next, the question box on /help, copy buttons on /hosts. And the price of the course, which changes on 1 January 2027 at midnight in Los Angeles.
(function (d) {
  if (Date.now() >= Date.UTC(2027, 0, 1, 8)) d.querySelectorAll('[data-price]').forEach(function (s) { s.textContent = 'US$100. Tax included.'; });
  d.querySelectorAll('[data-copy]').forEach(function (b) {
    var from = d.getElementById(b.getAttribute('data-copy')), was = b.textContent;
    b.setAttribute('aria-live', 'polite');
    function pick() { var r = d.createRange(); r.selectNodeContents(from); var s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Now press copy'; }
    b.addEventListener('click', function () {
      if (!navigator.clipboard) return pick();
      navigator.clipboard.writeText(from.tagName === 'OL' ? [].map.call(from.children, function (l, i) { return (i + 1) + '. ' + l.textContent.trim(); }).join('\n') : from.textContent.trim()).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = was; }, 2500); }, pick);
    });
  });
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, all = function (q) { return [].slice.call(d.querySelectorAll(q)); };
  function seen(list, margin) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: margin }); list.forEach(function (x) { io.observe(x); }); }
  /* /jesus: the further you read, the nearer the light */
  var road = d.querySelector('.jx');
  if (road && !calm) {
    var due = 0, go = function () { due = 0; var r = road.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight * 1.5))); road.style.setProperty('--p', p.toFixed(3)); };
    road.classList.add('jx-on'); addEventListener('scroll', function () { if (!due) due = requestAnimationFrame(go); }, { passive: true }); addEventListener('resize', go); go(); seen(all('.jx-b'), '0px 0px -38% 0px');
  }
  /* /about: the lines that matter are marked as you come to them */
  if (d.querySelector('.deed') && !calm) { d.documentElement.classList.add('ink'); seen(all('.deed mark'), '0px 0px -22% 0px'); }
  /* /next: one door, one way. Without a script every way is on the page */
  var ways = all('.ways a');
  if (ways.length) {
    var open = function (move) {
      var id = location.hash.slice(1), on = ways.some(function (a) { return a.hash === '#' + id; });
      ways.forEach(function (a) { var me = a.hash === '#' + id; if (me) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); d.getElementById(a.hash.slice(1)).hidden = !me; });
      d.documentElement.classList.toggle('one-way', on);
      if (on && move) { var to = d.getElementById(id), h = to.querySelector('h2'); h.tabIndex = -1; setTimeout(function () { to.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); h.focus({ preventScroll: true }); }, calm ? 0 : 650); if (window.va) window.va('event', { name: 'Next: ' + id }); }
    };
    ways.forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); history.replaceState(null, '', a.hash); open(true); }); });
    addEventListener('hashchange', function () { open(true); }); open(!!location.hash);
  }
  /* /help: the answers that fit come up while you type. What you type stays on this page. */
  var ask = d.querySelector('.ask');
  if (ask) {
    var box = ask.querySelector('input'), said = ask.querySelector('[role=status]'), items = all('.ans details'), none = d.querySelector('.none');
    var more = { 'free-link': 'lost find again player download', 'paid-link': 'lost bought paid find again', 'app-listen': 'play install download iphone android', 'course-link': 'lost find again lesson video watch', 'course-when': 'start date lessons time open', 'course-back': 'refund cancel return money', 'book-order': 'refund amazon late delivery post damaged return kindle paperback hardcover', 'book-lang': 'spanish portuguese translation language', 'shop-order': 'refund return exchange size shirt hoodie clothes parcel post tracking late delivery money faulty', 'no-mail': 'junk spam missing sign up not received', 'stop-mail': 'unsubscribe stop remove cancel letters', 'details': 'privacy data delete personal information', 'pray-for-me': 'sick ill pain cancer request healing prayer pray', 'promise': 'healed heal guarantee doctor medicine' };
    var skip = /^(a|an|the|i|my|me|is|it|to|of|for|and|or|in|on|you|your|do|does|did|can|have|has|how|what|when|where|why|not|no|get|want|need|please|will|with|was|are|we|help)$/;
    ask.hidden = false; ask.addEventListener('submit', function (e) { e.preventDefault(); var f = d.querySelector('.ans details.hit'); if (f) { f.open = true; f.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); f.querySelector('summary').focus({ preventScroll: true }); } });
    var word = function (t) { return t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length > 1 && !skip.test(w); }); };
    var stock = items.map(function (x) { return word(x.querySelector('summary').textContent + ' ' + x.parentNode.querySelector('h2').textContent + ' ' + (more[x.id] || '')); });
    box.addEventListener('input', function () {
      var w = word(box.value), marks = stock.map(function (s) { return w.filter(function (k) { return s.some(function (t) { return t.indexOf(k) === 0 || (t.length > 3 && k.indexOf(t) === 0); }); }).length; }), top = Math.max.apply(0, marks), n = 0;
      items.forEach(function (x, i) { var hit = w.length && top && marks[i] === top; x.classList.toggle('hit', !!hit); x.hidden = !!w.length && !hit; if (hit) n++; });
      items.forEach(function (x) { if (w.length) x.open = n === 1 && x.classList.contains('hit'); });
      all('.ans').forEach(function (s) { s.hidden = !!w.length && !s.querySelector('details:not([hidden])'); });
      none.hidden = !(w.length && !n); said.textContent = !w.length ? '' : n === 1 ? 'One answer, below.' : n ? n + ' answers, below.' : 'No answer here yet. You can write to us, below.';
    });
  }
  function show() { var e = location.hash.length > 1 && d.getElementById(location.hash.slice(1)); if (e && e.tagName === 'DETAILS') { e.open = true; e.scrollIntoView(); } }
  show(); addEventListener('hashchange', show);
})(document);
