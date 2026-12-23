// The feature place near the top of the shop: one piece a week, or a short offer while one is open.
// It asks /api/offer. How long is left is counted from the moment the answer came, never from the device's own clock.
// shop-ui.js asks two things of it: lpCoupon(bag, shop) for the checkout link, and lpBag(bag, shop) for a line in the bag.
(function () {
  'use strict';
  var O = null, T = 0, SHOP = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function left() { return O && O.open ? O.left - (performance.now() - T) : 0; }
  function usd(n) { return 'US$' + (n % 1 ? n.toFixed(2) : n); }
  function inOffer(bag, shop) {
    var ok = {};
    ((shop && shop.products) || []).forEach(function (p) { if (O.pieces.indexOf(p.id) > -1) (p.variants || []).forEach(function (v) { ok[v.id] = 1; }); });
    return (bag || []).reduce(function (a, l) { return ok[l.v] ? { n: a.n + l.q, sum: a.sum + l.q * l.p } : a; }, { n: 0, sum: 0 });
  }
  window.lpCoupon = function (bag, shop) { return left() > 0 && inOffer(bag, shop).n >= O.need ? '&coupon=' + encodeURIComponent(O.code) : ''; };
  window.lpBag = function (bag, shop) {
    if (left() <= 0) return '';
    var x = inOffer(bag, shop); if (!x.n) return '';
    var gap = O.need - x.n;
    return '<p class="lp-bag" role="status">' + (gap > 0 ? 'Buy two, the third is free. Add ' + (gap === 1 ? 'one more' : gap + ' more') + ' from the offer.'
      : 'Buy two, the third is free. <b>' + usd(Math.round(x.sum * O.percent) / 100) + ' comes off at checkout.</b>') + '</p>';
  };
  function when(iso, zone) {
    var d = new Date(iso), g = {};
    new Intl.DateTimeFormat('en-AU', { timeZone: zone, weekday: 'long', hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(d).forEach(function (p) { g[p.type] = p.value; });
    return g.hour + '.' + g.minute + ' ' + String(g.dayPeriod).toLowerCase().replace(/[^a-z]/g, '') + ' ' + g.weekday;
  }
  function closing() { return 'Closes at ' + when(O.closes, 'Australia/Melbourne') + ' in Melbourne, ' + when(O.closes, 'America/New_York') + ' in New York.'; }
  function span(ms) {
    var m = Math.max(1, Math.ceil(ms / 60000)), h = Math.floor(m / 60); m = m % 60;
    return (h ? h + (h === 1 ? ' hour' : ' hours') : '') + (h && m ? ' ' : '') + (m ? m + (m === 1 ? ' minute' : ' minutes') : '');
  }
  function pieceOf(id) { return ((SHOP && SHOP.pieces) || []).filter(function (p) { return (p.ids || []).indexOf(id) > -1; })[0]; }
  function link(p) { return '/shop/' + encodeURIComponent(p.slug); }
  function price(p) { return (p.from ? 'From ' : '') + usd(p.price); }
  function draw() {
    var old = document.getElementById('lp-place'), hero = document.querySelector(O && O.open ? '.lx-hero' : '.lx-start') || document.querySelector('.lx-hero'); // an offer comes first; a weekly piece follows the pieces to begin with
    if (!hero || !O) { if (old) old.remove(); return; }
    var f = O.open ? O : O.feature, one = !O.open && f ? pieceOf(f.id) : null, some = O.open ? O.pieces.map(pieceOf).filter(Boolean) : [];
    if (!f || (O.open ? !some.length : !one)) { if (old) old.remove(); return; }
    var s = document.createElement('section');
    s.id = 'lp-place'; s.className = 'lp' + (O.open ? ' lp-on' : ''); s.setAttribute('aria-labelledby', 'lp-h');
    var share = '<button type="button" class="btn line lp-share">Send this to someone</button><span class="lp-said" role="status"></span>';
    s.innerHTML = '<div class="sh-wide lp-in"><img class="lp-pic" src="' + esc(f.picture) + '" alt="' + esc(f.alt) + '" width="1200" height="900"><div class="lp-copy">' +
      '<p class="lp-k">' + esc(O.open ? f.kicker : 'This week') + '</p><h2 id="lp-h">' + esc(f.name) + '</h2><p>' + esc(f.words) + '</p>' +
      (O.open ? '<p class="lp-close"><b>' + esc(closing()) + '</b> <span class="lp-left"></span></p><ul class="lp-list">' + some.map(function (p) {
        return '<li><a href="' + esc(link(p)) + '"><span>' + esc(p.title + (p.words && p.words !== 'Jesus is the healer' ? ': ' + p.words : '')) + '</span><b>' + esc(price(p)) + '</b></a></li>'; }).join('') + '</ul>' +
        '<p class="lp-small">Put three or more in your bag. The saving comes off at checkout: 34 percent off these pieces, which is never less than the cheapest one free. Postage is extra. When it closes, it closes.</p><p class="lp-go">' + share + '</p>'
        : '<p class="lp-go"><a class="btn navy" href="' + esc(link(one)) + '">See it, ' + esc(price(one).replace('From', 'from')) + '</a>' + share + '</p>') + '</div></div>';
    if (old) old.remove(); hero.insertAdjacentElement('afterend', s);
    s.querySelector('.lp-share').addEventListener('click', function () {
      var say = s.querySelector('.lp-said'), url = location.origin + (O.open ? '/' : link(one)) + '?utm_source=share&utm_medium=friend&utm_content=' + (O.open ? 'offer-' + O.id : 'feature');
      var text = f.share + (O.open ? ' ' + closing() : '');
      if (navigator.share) { navigator.share({ title: f.name, text: text, url: url }).catch(function () { /* closed without sending */ }); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(function () { say.textContent = 'Copied. Paste it into a message.'; }, function () { say.textContent = url; }); else say.textContent = url;
    });
    tick();
  }
  function tick() {
    if (!O || !O.open) return;
    if (left() <= 0) { O = { open: false }; draw(); load(); return; }
    var e = document.querySelector('.lp-left'); if (e) e.textContent = 'That is ' + span(left()) + ' from now.';
  }
  function load() {
    var q = /[?&]at=([^&#]+)/.exec(location.search);
    fetch('/api/offer' + (q ? '?at=' + q[1] : ''), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) { O = j; T = performance.now(); draw(); } }).catch(function () { /* the shop works without it */ });
  }
  // shop-ui.js calls this once the shop is drawn
  window.lpPlace = function (shop) { SHOP = shop; if (O) draw(); };
  load();
  setInterval(tick, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
})();
