// One page to print for a leaders' meeting. The name, the size and the country come after # and stay in the visitor's own browser.
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var early = true, name = $('#ln'), people = $('#lp'), land = $('#lc'), MONEY = { au: 'A$', nz: 'NZ$', us: 'US$' };
  var ENDS = { au: '7 pm on Friday 1 January 2027, Melbourne time, and pays by 31 January', nz: '9 pm on Friday 1 January 2027, New Zealand time', us: 'the end of December 31' };
  var hash = {}; location.hash.slice(1).split('&').forEach(function (p) { var i = p.indexOf('='); try { if (i > 0) hash[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1)); } catch (e) {} });
  function clean(s) { return String(s).replace(/[^\p{L}\p{M}\p{N} .,&'’()\-]/gu, '').replace(/\s+/g, ' ').replace(/'/g, '’').slice(0, 40); }
  function money(n) { return n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function show() {
    var c = land.value, n = Math.floor(Number(people.value)), ok = n >= 1 && n <= 20000, full = 50 * Math.min(Math.max(n, 25), 250) + 25 * Math.max(0, n - 250), p = early ? full * 0.75 : full, sign = MONEY[c], au = c === 'au', called = clean(name.value).trim();
    $('[data-name]').textContent = called ? 'For ' + called : '';
    all('[data-for]').forEach(function (e) { e.hidden = e.getAttribute('data-for') !== c; });
    $('[data-people]').textContent = ok ? money(n) + (n === 1 ? ' person' : ' people') + ' on a usual Sunday' : 'How many people?';
    $('[data-sum]').textContent = ok ? sign + money(au ? p * 1.1 : p) : '';
    $('[data-how]').textContent = !ok ? 'Please enter a number, up to 20,000.' : (early ? 'For the first year' : 'For one year') + (au ? ', with GST. It is A$' + money(p) + ' plus GST of A$' + money(p / 10) + '.' : '.') + ' The price is ' + sign + '50 a person, ' + sign + '25 for each person above 250, and for at least 25 people.';
    $('[data-low]').textContent = ok && early ? 'This is 25% less than the ordinary price, ' + sign + money(full) + (au ? ' plus GST' : '') + ', for a church that ' + (au ? 'reserves or pays' : 'reserves') + ' before ' + ENDS[c] + '.' + (au ? '' : ' Payment is not open here yet. A church pays nothing now, and pays within 30 days of receiving its order.') : '';
  }
  if (MONEY[hash.c]) land.value = hash.c;
  if (/^\d{1,5}$/.test(hash.n || '')) people.value = hash.n;
  name.value = clean(hash['for'] || '').trim();
  if (!name.value) try { name.value = sessionStorage.getItem('church') || ''; } catch (e) {}
  [name, people, land].forEach(function (e) { e.addEventListener('input', show); });
  $('[data-day]').textContent = 'Printed ' + new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }) + '.';
  $('[data-now-print]').addEventListener('click', function () { if (window.va) window.va('event', { name: 'Church: printed the page for leaders' }); window.print(); });
  show();
  fetch('/api/church-order', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (j) { if (j.ok) { early = j.early; show(); } }).catch(function () {});
})();
