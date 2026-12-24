// "What do I write?" on the gifts page: the words follow the place and the two names, and stay on this device.
(function () {
  'use strict';
  var box = document.querySelector('[data-gift-words]'); if (!box) return;
  function $(s) { return box.querySelector(s); }
  var text = $('textarea'), to = $('[data-gw="to"]'), from = $('[data-gw="from"]'), said = $('.gw-said'), gift = $('[data-gw="gift"]'), send = $('[data-gw="send"]'), seen = {};
  function count(name) { if (seen[name]) return; seen[name] = 1; try { window.va('event', { name: name }); } catch (e) { /* the page works without it */ } }
  function fit() { if (window.CSS && CSS.supports && CSS.supports('field-sizing', 'content')) return; text.style.height = 'auto'; text.style.height = text.scrollHeight + 4 + 'px'; }
  // only the first and the last line follow the names, so a change made by hand is never lost
  function names() {
    var l = text.value.split('\n'), a = l.findIndex(function (x) { return /^Dear .*,$/.test(x); }), b = -1, i;
    if (a >= 0) l[a] = 'Dear ' + (to.value.trim() || 'friend') + ',';
    for (i = l.length - 1; i >= 0; i--) if (/^With love/.test(l[i])) { b = i; break; }
    if (b >= 0) { l.length = b; l.push('With love' + (from.value.trim() ? ',' : '')); if (from.value.trim()) l.push(from.value.trim()); }
    text.value = l.join('\n'); fit();
  }
  function place() {
    var r = $('input[type=radio]:checked'); text.value = r.getAttribute('data-words'); names(); said.textContent = '';
    var g = r.getAttribute('data-gift'); gift.hidden = !g; gift.textContent = '';
    if (g) { gift.appendChild(document.createTextNode('A gift to go with it: ')); var a = document.createElement('a'); a.href = r.getAttribute('data-to'); a.textContent = g; gift.appendChild(a); }
  }
  box.addEventListener('change', function (e) { if (e.target.type === 'radio') { place(); count('Gift words: place'); } });
  to.addEventListener('input', names); from.addEventListener('input', names); text.addEventListener('input', fit);
  function copy() {
    count('Gift words: copied');
    function ok() { said.textContent = 'Copied. Paste it into a message, or write it in a card.'; }
    function old() { text.focus(); text.select(); try { if (document.execCommand('copy')) { ok(); return; } } catch (e) { /* they can copy it themselves */ } said.textContent = 'The words are chosen. Copy them now.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text.value).then(ok, old); else old();
  }
  $('[data-gw="copy"]').addEventListener('click', copy);
  if (!navigator.share) { send.hidden = true; $('[data-gw="copy"]').className = 'btn lx-btn-gold'; }
  send.addEventListener('click', function () { count('Gift words: sent'); navigator.share({ text: text.value }).catch(function (e) { if (e && e.name !== 'AbortError') copy(); }); });
  window.addEventListener('resize', fit);
  box.classList.add('live'); place();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  // the card opens when it comes into sight
  if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { box.classList.add('opened'); o.disconnect(); } }, { threshold: 0.35 }); o.observe($('.gw-open')); } else box.classList.add('opened');
}());
