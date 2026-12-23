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

  // the birthday of Jesus: one line above the header until Christmas Day has ended everywhere. It takes itself away.
  if (Date.now() < Date.parse('2026-12-26T12:00:00Z') && location.pathname !== '/christmas') {
    var bday = document.createElement('div');
    bday.className = 'strip';
    bday.innerHTML = '<div class="wrap"><span>Whose birthday is it?</span> <a href="/christmas?utm_source=label&utm_medium=strip&utm_content=christmas">Sign His card</a></div>';
    document.querySelector('header.top').before(bday);
    var room = function () { document.documentElement.style.setProperty('--strip', bday.offsetHeight + 'px'); }; // the opening film makes room for it
    room(); addEventListener('resize', room);
  }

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
