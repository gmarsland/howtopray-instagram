// The feature place near the top of the shop: one piece a week, or a short offer while one is open.
// It asks /api/offer. How long is left is counted from the moment the answer came, never from the device's own clock.
// shop-ui.js asks two things of it: lpCoupon(bag, shop) for the checkout link, and lpBag(bag, shop) for a line in the bag.
(function () {
  'use strict';
  var O = null, T = 0, SHOP = null, TELL = null;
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
  // The form for people who want to hear about the next offer. It is made once and moved, so that a drawing of the place never clears what somebody typed.
  // The book's website sends one email with one button, and only that button puts a person on the list.
  function tell() {
    if (TELL) return TELL;
    TELL = document.createElement('form');
    TELL.className = 'sh-wide lp-tell'; TELL.noValidate = true;
    TELL.innerHTML = '<div><h3 id="lp-tell-h">Would you like a letter from the shop?</h3><p id="lp-tell-p">Now and then a few pieces cost less for a day. Leave your email, and we will tell you.</p></div>' +
      '<div><label for="lp-email">Your email</label><div class="lp-row"><input id="lp-email" name="email" type="email" autocomplete="email" inputmode="email" maxlength="254" required aria-describedby="lp-msg">' +
      '<button type="submit" class="btn line">Yes, write to me</button></div><p class="hp" aria-hidden="true"><label>Leave this empty<input name="company" tabindex="-1" autocomplete="off"></label></p>' +
      '<p id="lp-msg" class="lp-msg" role="status"></p>' +
      '<p class="lp-small">First look in your email, and press the button there. Then you are on the list. Every offer email has a link that stops them. <a href="/privacy">Privacy</a></p></div>';
    TELL.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = TELL.elements, b = TELL.querySelector('button'), m = TELL.querySelector('.lp-msg'), sorry = 'That did not go through. Please try again in a few minutes.';
      if (b.disabled) return;
      function say(t, bad) { m.textContent = t; m.classList.toggle('lp-bad', bad); f.email.setAttribute('aria-invalid', bad ? 'true' : 'false'); }
      if (!f.email.value.trim()) { say('Please enter your email address.', true); f.email.focus(); return; }
      b.disabled = true; say('One moment.', false);
      fetch('https://howtoprayforthesickandexpectamiracle.com/api/offers', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: f.email.value.trim(), company: f.company.value }) })
        .then(function (r) { return r.json(); }).then(function (j) { say(j.message || sorry, !j.ok); if (j.ok) f.email.value = ''; }, function () { say(sorry, true); })
        .then(function () { b.disabled = false; });
    });
    return TELL;
  }
  function draw() {
    var old = document.getElementById('lp-place'), hero = document.querySelector(O && O.open ? '.lx-hero' : '.lx-catalogue') || document.querySelector('.lx-hero'); // an offer comes first; a weekly piece follows everything in the shop
    if (!hero || !O) { if (old) old.remove(); return; }
    var f = O.open ? O : O.feature, one = !O.open && f ? pieceOf(f.id) : null, some = O.open ? O.pieces.map(pieceOf).filter(Boolean) : [];
    if (!f || (O.open ? !some.length : !one)) { if (old) old.remove(); return; }
    var s = document.createElement('section');
    s.id = 'lp-place'; s.className = 'lp' + (O.open ? ' lp-on' : ''); s.setAttribute('aria-labelledby', 'lp-h');
    var share = '<button type="button" class="btn line lp-share">Send this to someone</button><span class="lp-said" role="status"></span>';
    s.innerHTML = '<div class="sh-wide lp-in"><img class="lp-pic" src="' + esc(f.picture) + '" alt="' + esc(f.alt) + '" width="1200" height="900"><div class="lp-copy">' +
      '<p class="lp-k">' + esc(O.open ? f.kicker : 'This week') + '</p><h2 id="lp-h">' + esc(f.name) + '</h2><p>' + esc(f.words) + '</p>' +
      (O.open ? '<p class="lp-close"><b>' + esc(closing()) + '</b> <span class="lp-left"></span></p><ul class="lp-list">' + (f.doors ? f.doors.map(function (d) { // too many pieces for a list: ways into the shop in place of it
        return '<li><a href="' + esc(d[0]) + '"><span>' + esc(d[1]) + '</span><b>See them</b></a></li>'; }) : some.map(function (p) {
        return '<li><a href="' + esc(link(p)) + '"><span>' + esc(p.title + (p.words && p.words !== 'Jesus is the healer' ? ': ' + p.words : '')) + '</span><b>' + esc(price(p)) + '</b></a></li>'; })).join('') + '</ul>' +
        '<p class="lp-small">Put three or more in your bag. The saving comes off at checkout: 34 percent off these pieces, which is never less than the cheapest one free. Postage is extra. When it closes, it closes.</p><p class="lp-go">' + share + '</p>'
        : '<p class="lp-go"><a class="btn navy" href="' + esc(link(one)) + '">See it, ' + esc(price(one).replace('From', 'from')) + '</a>' + share + '</p>') + '</div></div>';
    if (old) old.remove(); hero.insertAdjacentElement('afterend', s);
    var row = [].slice.call(document.querySelectorAll('.lx-gifts')).pop(); if (O.open || !row) s.appendChild(tell()); else row.insertAdjacentElement('afterend', tell()); // never under a piece for somebody who is sick
    s.querySelector('.lp-share').addEventListener('click', function () {
      var say = s.querySelector('.lp-said'), url = location.origin + (O.open ? '/' : link(one)) + '?utm_source=share&utm_medium=friend&utm_content=' + (O.open ? 'offer-' + O.id : 'feature');
      var text = f.share + (O.open ? ' ' + closing() : '');
      if (navigator.share) { navigator.share({ title: f.name, text: text, url: url }).catch(function () { /* closed without sending */ }); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(function () { say.textContent = 'Copied. Paste it into a message.'; }, function () { say.textContent = url; }); else say.textContent = url;
    });
    tick();
    // An offer comes in above the list of pieces a moment after the page has gone there: go there again, or the pieces stand a whole screen too low.
    if (!old && O.open && location.hash === '#shop-all' && performance.now() < 8000) { var all = document.getElementById('shop-all'); if (all) all.scrollIntoView(); }
  }
  function tick() {
    if (!O || !O.open) return;
    if (left() <= 0) { O = { open: false }; draw(); load(); return; }
    var e = document.querySelector('.lp-left'); if (e) e.textContent = 'That is ' + span(left()) + ' from now.';
  }
  function key(o) { return o.open ? o.id + ' ' + o.closes : 'week ' + ((o.feature && o.feature.id) || ''); }
  function load() {
    var q = /[?&]at=([^&#]+)/.exec(location.search);
    fetch('/api/offer' + (q ? '?at=' + q[1] : ''), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j) return;
      var same = O && document.getElementById('lp-place') && key(j) === key(O);
      O = j; T = performance.now();
      if (same) tick(); else draw();
    }).catch(function () { /* the shop works without it */ });
  }
  // shop-ui.js calls this once the shop is drawn
  window.lpPlace = function (shop) { SHOP = shop; if (O) draw(); };
  load();
  setInterval(tick, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
})();
