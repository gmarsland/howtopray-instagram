// site.js: the small helpers of the label's website, the same as on the book's website: sending a page, the colour of the
// browser bar, and the menu on a phone. The shop itself is shop-ui.js.
(function () {
  'use strict';
  document.querySelectorAll('[data-send-page]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var msg = btn.parentNode.querySelector('.sendmsg');
      function say(t) { if (msg) msg.textContent = t; }
      var url = location.href.split('#')[0];
      function copy() {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(function () { say('The link is copied. Paste it into a message.'); }, function () { say('Copy this link: ' + url); });
            return;
          }
        } catch (e) { /* no clipboard: the link is shown instead */ }
        say('Copy this link: ' + url);
      }
      if (navigator.share) { navigator.share({ title: document.title, url: url }).catch(function (err) { if (!err || err.name !== 'AbortError') copy(); }); return; }
      copy();
    });
  });

  var m = document.querySelector('meta[name=theme-color]');
  if (m && window.matchMedia) {
    var dark = window.matchMedia('(prefers-color-scheme: dark)');
    var set = function () { m.setAttribute('content', dark.matches ? '#0e1a30' : '#ffffff'); };
    set(); if (dark.addEventListener) dark.addEventListener('change', set);
  }

  // the menu on a phone. Without this script the links stay in the header.
  var top = document.querySelector('header.top'), wrap = top.querySelector('.wrap'), nav = wrap.querySelector('nav[aria-label="Site"]');
  var mq = window.matchMedia ? window.matchMedia('(max-width: 52rem)') : null;
  nav.id = 'site-menu';
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'menubtn'; btn.setAttribute('aria-controls', nav.id);
  btn.innerHTML = '<svg class="mb-open" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>' +
    '<svg class="mb-close" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
    '<span class="mb-word">Menu</span>';
  var word = btn.querySelector('.mb-word');
  function draw(open) { word.textContent = open ? 'Close' : 'Menu'; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  draw(false);
  wrap.insertBefore(btn, nav);
  document.documentElement.classList.add('has-menu');
  // shop-ui.js puts the links below the header; while open they come into the header, which stays at the top
  var home = null, panel = null;
  function isOpen() { return nav.classList.contains('open'); }
  function setOpen(open) {
    if (open) {
      if (nav.parentNode !== wrap) {
        home = { p: nav.parentNode, n: nav.nextSibling };
        if (!panel) { panel = document.createElement('div'); panel.className = 'wrap menupanel'; top.appendChild(panel); }
        panel.appendChild(nav);
      }
      nav.classList.add('open');
    } else {
      nav.classList.remove('open');
      if (home) { home.p.insertBefore(nav, home.n && home.n.parentNode === home.p ? home.n : null); home = null; }
    }
    draw(open);
  }
  btn.addEventListener('click', function () { setOpen(!isOpen()); });
  nav.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { setOpen(false); btn.focus(); } });
  document.addEventListener('click', function (e) { if (isOpen() && !top.contains(e.target)) setOpen(false); });
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (!mq.matches && isOpen()) setOpen(false); });
})();

// the street at the end of every page: the windows light up when it is seen
(function () {
  var t = document.querySelector('.tn');
  if (!t || !window.IntersectionObserver) return;
  t.classList.add('wait');
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { t.classList.remove('wait'); o.disconnect(); } }, { threshold: 0.6 }).observe(t.querySelector('.tn-st'));
})();

// A link to a place in a page (such as /postage-and-returns#hp-order) lands there also where the browser forgot it: only while the page
// still stands at its top and nobody has touched it. The front page and the pieces find their own places (shop-ui.js).
(function () {
  var id = location.hash.slice(1), moved = false;
  if (!id || /^(song-h|shop-all|in-the-film)$/.test(id)) return;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (e) { addEventListener(e, function () { moved = true; }, { once: true, passive: true }); });
  function land() { var t = document.getElementById(id); if (t && !moved && window.scrollY < 2 && t.getBoundingClientRect().top > window.innerHeight * 0.4) t.scrollIntoView({ behavior: 'instant', block: 'start' }); }
  addEventListener('load', function () { land(); setTimeout(land, 400); setTimeout(land, 1500); });
  addEventListener('pageshow', function () { setTimeout(land, 50); });
}());
