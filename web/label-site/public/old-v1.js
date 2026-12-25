// The same helper as on the book website (web/wide/files/old.js, 25 December 2026). Loaded only where the line in lib/shell.mjs finds an old browser.
/* For telephones and tablets that stopped before the autumn of 2022 (iOS 15 and older, old Firefox). They do not know the units svh and dvh, :has(),
   overflow:clip, nor cqw (a part measured by its box), and the oldest not even inset.
   A small line in the head loads this file only there. It reads our own style sheets, says the same in words those devices know, and keeps watch
   for sheets that come later. Written in old JavaScript on purpose. */
(function () {
  var list = [], boxes = [], done = [], n = 0, d = document;
  var short = window.CSS && CSS.supports && !CSS.supports('inset', '0');
  function plain(css) {
    css = css.replace(/\/\*[\s\S]*?\*\//g, '');
    css.replace(/([^{}]+)\{[^{}]*container(?:-type)?:[^{}]*\}/g, function (all, who) { boxes.push(who.trim()); });
    css = css.replace(/(-?\d*\.?\d+)cq([wh])\b/g, 'calc($1 * var(--cq$2, 1v$2))');
    css = css.replace(/([^{}]*)\{([^{}]*overflow(?:-x)?:\s*clip[^{}]*)\}/g, function (all, who, what) {
      return who + '{' + what.replace(/overflow(-x)?:\s*clip/g, /(^|[\s,}\/;])body\s*$/.test(who) ? 'overflow$1:visible' : 'overflow$1:hidden') + '}';
    });
    if (short) css = css.replace(/([;{\s])inset:\s*((?:[^;}()]|\([^()]*(?:\([^()]*\)[^()]*)*\))+)/g, function (all, before, v) {
      var end = /!important/.test(v) ? '!important' : '', p = v.replace(/!important/, '').trim().match(/(?:[^\s()]|\((?:[^()]|\([^()]*\))*\))+/g) || ['auto'];
      return before + 'top:' + p[0] + end + ';right:' + (p[1] || p[0]) + end + ';bottom:' + (p[2] || p[0]) + end + ';left:' + (p[3] || p[1] || p[0]) + end;
    });
    return css.replace(/(\d)[sdl]vh\b/g, '$1vh').replace(/([^\s,{}>~+;()]*):has\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)/g, function (all, who, what) {
      for (var i = 0; i < list.length; i++) if (list[i][0] === who && list[i][1] === what) return who + '.' + list[i][2];
      n += 1; list.push([who, what, 'has-' + n]); return who + '.has-' + n;
    });
  }
  function holds(e, what) {
    try {
      if (what.charAt(0) === '+') return !!e.nextElementSibling && e.nextElementSibling.matches(what.slice(1));
      return !!e.querySelector(what.charAt(0) === '>' ? ':scope ' + what : what);
    } catch (x) { return false; }
  }
  function mark() {
    boxes.forEach(function (b) {
      var all; try { all = d.querySelectorAll(b); } catch (x) { return; }
      for (var i = 0; i < all.length; i++) { all[i].style.setProperty('--cqw', all[i].clientWidth / 100 + 'px'); all[i].style.setProperty('--cqh', all[i].clientHeight / 100 + 'px'); }
    });
    list.forEach(function (l) {
      var all = d.querySelectorAll(l[0] || 'body *');
      for (var i = 0; i < all.length; i++) {
        var yes = holds(all[i], l[1]);
        if (yes !== all[i].classList.contains(l[2])) all[i].classList[yes ? 'add' : 'remove'](l[2]);
      }
    });
  }
  function needs(css) { return /\d[sdl]vh\b|:has\(|overflow(-x)?:\s*clip|\dcq[wh]\b/.test(css) || (short && /[;{\s]inset:/.test(css)); }
  function sheet(e) {
    if (done.indexOf(e) >= 0) return; done.push(e);
    if (e.tagName === 'STYLE') { if (needs(e.textContent)) { e.textContent = plain(e.textContent); mark(); } return; }
    if (e.tagName !== 'LINK' || e.rel !== 'stylesheet' || e.href.indexOf(location.origin + '/')) return;
    var ask = new XMLHttpRequest(); ask.open('GET', e.href);
    ask.onload = function () {
      if (ask.status !== 200 || !needs(ask.responseText)) return;
      var s = d.createElement('style'), home = e.href.replace(/[^\/]*$/, ''); if (e.media) s.media = e.media;
      s.textContent = plain(ask.responseText.replace(/url\((["']?)(?!["']?(?:\/|#|%23|data:|https?:))/g, 'url($1' + home));
      done.push(s); e.parentNode.insertBefore(s, e.nextSibling); e.disabled = true; mark();
    };
    ask.send();
  }
  function look() { var all = d.querySelectorAll('style,link[rel=stylesheet]'); for (var i = 0; i < all.length; i++) sheet(all[i]); }
  function soon() { setTimeout(mark, 30); }
  // the window that opens over the page: Menu, the prayer in large letters, the films (iOS before 15.4 has none, and shows a closed one as open)
  if (!window.HTMLDialogElement) (function () {
    var H = HTMLElement.prototype, up = [], css = d.createElement('style');
    css.textContent = 'dialog{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;margin:auto;width:-moz-fit-content;width:-webkit-fit-content;width:fit-content;height:-moz-fit-content;height:-webkit-fit-content;height:fit-content;max-width:100%;max-height:100%;overflow:auto;padding:1em;border:0;background:#fff;color:#262a31}dialog:not([open]){display:none!important}.old-back{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147482999;background:rgba(8,14,27,.86)}';
    d.head.insertBefore(css, d.head.firstChild); done.push(css);
    function tell(e, what) { var v = d.createEvent('Event'); v.initEvent(what, false, what === 'cancel'); return e.dispatchEvent(v); }
    window.HTMLDialogElement = window.HTMLUnknownElement || HTMLElement;
    Object.defineProperty(H, 'open', { configurable: true, get: function () { return this.tagName === 'DIALOG' ? this.hasAttribute('open') : undefined; },
      set: function (v) { if (this.tagName === 'DIALOG') this[v ? 'setAttribute' : 'removeAttribute']('open', ''); else Object.defineProperty(this, 'open', { value: v, writable: true, configurable: true }); } });
    H.show = H.showModal = function () {
      if (this.hasAttribute('open')) return;
      var back = d.createElement('div'); back.className = 'old-back'; d.body.appendChild(back); if (this.parentNode !== d.body) d.body.appendChild(this);
      up.push([this, back, d.activeElement]); this.setAttribute('open', ''); this.setAttribute('role', 'dialog'); this.setAttribute('aria-modal', 'true'); mark();
      var first = this.querySelector('[autofocus],button,a[href],input,select,textarea'); if (first) first.focus();
    };
    H.close = function () {
      if (!this.hasAttribute('open')) return; this.removeAttribute('open');
      for (var i = up.length - 1; i >= 0; i--) if (up[i][0] === this) { up[i][1].parentNode.removeChild(up[i][1]); if (up[i][2] && up[i][2].focus) up[i][2].focus(); up.splice(i, 1); }
      var me = this; setTimeout(function () { tell(me, 'close'); }, 0);
    };
    d.addEventListener('keydown', function (e) { var top = up[up.length - 1]; if (top && (e.key === 'Escape' || e.key === 'Esc') && tell(top[0], 'cancel')) top[0].close(); });
    d.addEventListener('submit', function (e) { var top = up[up.length - 1]; if (top && e.target.getAttribute('method') === 'dialog') { e.preventDefault(); top[0].close(); } });
  })();
  look();
  new MutationObserver(function (m) {
    for (var i = 0; i < m.length; i++) for (var j = 0; j < m[i].addedNodes.length; j++) if (/^(STYLE|LINK)$/.test(m[i].addedNodes[j].tagName)) { look(); return; }
  }).observe(d.documentElement, { childList: true, subtree: true });
  d.addEventListener('DOMContentLoaded', function () { look(); mark(); });
  addEventListener('load', function () { mark(); setTimeout(mark, 1200); });
  addEventListener('resize', soon);
  ['click', 'change', 'toggle'].forEach(function (k) { d.addEventListener(k, soon, true); });
  mark();
})();
