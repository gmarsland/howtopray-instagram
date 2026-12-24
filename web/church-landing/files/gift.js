// The page a church's people open for the book and the course: /church/gift#THEIR-CODE. Nothing they do here is kept.
// gifts.json holds, for each church, a lock (from the code) and a box that only the code opens: the church's name and its links.
(function () {
  'use strict';
  var all = function (s) { return [].slice.call(document.querySelectorAll(s)); }, $ = function (s) { return document.querySelector(s); };
  var form = $('#codeform'), msg = $('#codeform .msg');
  function show(state) {
    all('[data-show]').forEach(function (e) { e.hidden = e.getAttribute('data-show').split(' ').indexOf(state) < 0; });
  }
  function open(state, gift) {
    all('[data-church]').forEach(function (e) { e.textContent = 'From ' + gift.church; });
    ['hear', 'read', 'course'].forEach(function (k) {
      var link = gift[k];
      // Only an address on this website, or a full https address, may stand on a button.
      if (link && !/^(\/[^\/]|https:\/\/)/.test(link)) link = '';
      if (link) all('[data-link="' + k + '"]').forEach(function (e) { e.href = link; });
      all('[data-now="' + k + '"]').forEach(function (e) { e.hidden = !link; });
      all('[data-later="' + k + '"]').forEach(function (e) { e.hidden = !!link; });
    });
    show(state);
  }
  function bytes(b64) { return Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); }); }
  function clean(code) { return code.toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function unlock(code) {
    var c = window.crypto.subtle, e = new TextEncoder();
    return Promise.all([
      fetch('/church/app/gifts.json').then(function (r) { if (!r.ok) throw new Error('list'); return r.json(); }),
      c.importKey('raw', e.encode(code), 'PBKDF2', false, ['deriveBits']).then(function (k) { return c.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('church gift 1'), iterations: 250000 }, k, 512); })
    ]).then(function (got) {
      var bits = new Uint8Array(got[1]), lock = [].map.call(bits.slice(0, 32), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''), box = got[0][lock];
      // A church that paid on the website has its page from the server. The code goes there only to be looked up.
      if (!box) return /^[2-9A-HJKMNP-Z]{8}$/.test(code) ? fetch('/api/church-order?gift=' + code, { headers: { Accept: 'application/json' } }).then(function (r) { if (r.status === 404) return null; if (!r.ok) throw new Error('gift'); return r.json(); }).then(function (j) { return j && j.ok ? j : null; }) : null;
      return c.importKey('raw', bits.slice(32), 'AES-GCM', false, ['decrypt'])
        .then(function (k) { return c.decrypt({ name: 'AES-GCM', iv: bytes(box.iv) }, k, bytes(box.box)); })
        .then(function (d) { return JSON.parse(new TextDecoder().decode(d)); });
    });
  }
  function go() {
    var raw = ''; try { raw = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
    if (raw === 'example') { open('example', { church: 'Hope Church', hear: '/audiobook' }); return; }
    var code = clean(raw);
    if (code.length < 8) { if (!/^(hear|read|course|main)$/.test(raw)) show('ask'); return; }
    msg.textContent = 'Opening…';
    unlock(code).then(function (gift) {
      if (gift) { msg.textContent = ''; open('open', gift); return; }
      show('ask'); msg.textContent = 'That code did not open a church’s page. Please look at it again, or ask your church.';
    }).catch(function () { show('ask'); msg.textContent = 'The connection dropped. Please try again.'; });
  }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var code = clean(form.elements.code.value);
    if (code.length < 8) { msg.textContent = 'Please type the whole code.'; form.elements.code.focus(); return; }
    if (location.hash.slice(1) === code) go(); else location.hash = code;
  });
  window.addEventListener('hashchange', go);
  // The buttons at the top move down the page without taking the church's code out of the address.
  all('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (ev) {
    var to = document.getElementById(a.getAttribute('href').slice(1)); if (!to || a.className === 'skip') return;
    ev.preventDefault(); to.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }); });
  go();
  if (window.IntersectionObserver && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !(navigator.connection || {}).saveData) {
    document.documentElement.classList.add('lv-on');
    var seen = new IntersectionObserver(function (list) { list.forEach(function (e) { e.target.classList.toggle('lv-in', e.isIntersecting); if (e.isIntersecting) e.target.classList.add('lv-seen'); }); }, { rootMargin: '0px 0px -12% 0px' });
    all('[data-lv]').forEach(function (e) { seen.observe(e); });
  }
})();
