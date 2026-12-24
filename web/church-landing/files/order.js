// The order page: the price as they type, Stripe's pay page, the reservation, and what a church sees after it has paid.
// The server decides the price and what is open, by its own clock. This page only shows it.
(function () {
  'use strict';
  var root = document.getElementById('order'), form = document.getElementById('form'), f = form.elements;
  function $(s, e) { return (e || root).querySelector(s); }
  function all(s) { return [].slice.call(root.querySelectorAll(s)); }
  function each(s, show) { all(s).forEach(function (e) { e.hidden = !show; }); }
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MONEY = { au: 'A$', nz: 'NZ$', us: 'US$' }, LAND = { au: 'Australia', nz: 'New Zealand', us: 'the United States' };
  var ENDS = { au: '7 pm on Friday 1 January, Melbourne time', nz: '9 pm on Friday 1 January, New Zealand time', us: 'the end of December 31' };
  var now = { pays: ['au'], early: true }, key = '', agreed = 0, says = $('.msg', form), pay = $('[data-pay].big'), later = $('[data-reserve]');
  function country() { return form.querySelector('input[name="country"]:checked').value; }
  function count() { var v = f.size.value.trim(), n = Number(v); return /^\d{1,5}$/.test(v) && n >= 1 && n <= 20000 ? n : 0; }
  function money(cents) { return MONEY[country()] + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 }); }
  function say(t, bad) { says.textContent = t; says.classList.toggle('err', !!bad); }
  function count_(name, data) { if (window.va) window.va('event', data ? { name: name, data: data } : { name: name }); }

  // The same sum as lib/church-order.js, in cents.
  function price() {
    var n = count(), full = 100 * (50 * Math.min(Math.max(n, 25), 250) + 25 * Math.max(0, n - 250)), net = agreed || (now.early ? full * 0.75 : full), gst = country() === 'au' ? Math.round(net / 10) : 0;
    return { n: n, full: full, net: net, gst: gst, total: net + gst };
  }
  function show() {
    var c = country(), p = price(), sign = MONEY[c], open = now.pays.indexOf(c) >= 0;
    function line(a, b, cls) { return '<div' + (cls ? ' class="' + cls + '"' : '') + '><dt>' + a + '</dt><dd>' + b + '</dd></div>'; }
    function people(n) { return n.toLocaleString('en-US'); }
    var rows = !p.n ? '' : agreed ? line('The amount we agreed', money(p.net)) : (p.n < 25 ? line('The smallest price, for 25 people', money(p.full)) : line(people(Math.min(p.n, 250)) + ' people × ' + sign + '50', money(5000 * Math.min(p.n, 250))) + (p.n > 250 ? line(people(p.n - 250) + ' more × ' + sign + '25', money(2500 * (p.n - 250))) : '')) + (now.early ? line('25% less, first year', '−' + money(p.full - p.net), 'less') : '');
    if (p.n && p.gst) rows += line('GST', money(p.gst));
    $('[data-lines]').innerHTML = rows;
    $('[data-total]').textContent = p.n ? money(p.total) : '?';
    $('[data-sumsay]').textContent = !p.n ? 'How many people?' : c === 'au' ? 'In all, with GST' : 'In all, for the year';
    $('[data-live]').textContent = p.n ? money(p.total) + (c === 'au' ? ' in all, with GST' : ' for the year') : '';
    $('[data-button]').textContent = p.n ? 'Pay ' + money(p.total) + ' by card' : 'Pay by card';
    all('[data-ends]').forEach(function (e) { e.textContent = ENDS[c]; });
    all('[data-land]').forEach(function (e) { e.textContent = LAND[c]; });
    all('[data-for]').forEach(function (e) { e.hidden = e.getAttribute('data-for') !== c; });
    each('[data-pay]', open); each('[data-wait]', !open); each('[data-low]', now.early && !agreed); each('[data-agreed]', !!agreed);
    if (!open && c === 'au') $('.o-wait').firstChild.textContent = 'We are not taking payment at the moment, in ';
    later.className = open ? 'btn line' : 'btn big';
    $('[data-today]').textContent = open ? 'On the day you pay' : 'When your year is paid';
  }

  // The name goes up on the sign outside, letter by letter.
  var board = $('[data-letters]');
  function rowsOf(name) {
    var words = name.toUpperCase().split(' '), best = [name.toUpperCase()], most = best[0].length;
    if (most > 13) for (var i = 1; i < words.length; i++) { var a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < most) { most = m; best = [a, b]; } }
    return best;
  }
  function sign(drop) {
    var name = f.church.value.replace(/\s+/g, ' ').trim().slice(0, 40), list = rowsOf(name || 'Your church').concat(root.getAttribute('data-state') === 'done' ? 'PRAYS AT 2 AM' : 'LEARNS TO PRAY'), k = 0;
    board.textContent = ''; board.style.setProperty('--n', Math.max.apply(null, list.map(function (r) { return r.length; }))); board.style.setProperty('--r', list.length);
    list.forEach(function (r) { var line = document.createElement('span'); r.split('').forEach(function (ch) { var l = document.createElement('i'); l.textContent = ch === ' ' ? '\u00a0' : ch; l.style.setProperty('--t', ((k * 47) % 9 - 4) * 0.35 + 'deg'); l.style.setProperty('--d', k * 38 + 'ms'); k++; line.appendChild(l); }); board.appendChild(line); });
    board.classList.toggle('drop', !!drop && !calm);
    all('[data-church]').forEach(function (e) { if (!e.hasAttribute('data-was')) e.setAttribute('data-was', e.textContent); e.textContent = name || e.getAttribute('data-was'); });
  }

  function send(data) { return fetch('/api/church-order', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }).then(function (r) { return r.json(); }); }
  function top(t) { var e = $('[data-top]'); e.textContent = t; e.hidden = !t; }
  function wrong(name, words) { say(words, true); all('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); }); if (f[name]) { f[name].setAttribute('aria-invalid', 'true'); f[name].focus(); } return null; }
  var MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function details(paying) {
    var need = [['church', 'Please enter the name of your church.'], ['town', 'Please enter your town and state.']], v = function (n) { return f[n].value.trim(); };
    for (var i = 0; i < need.length; i++) if (!v(need[i][0])) return wrong(need[i][0], need[i][1]);
    if (!count()) return wrong('size', 'Please enter how many people come on a usual Sunday, up to 20,000.');
    if (!v('name')) return wrong('name', 'Please enter your name.');
    if (paying && !v('role')) return wrong('role', 'Please say what you do in the church, for example pastor or treasurer.');
    if (!MAIL.test(v('email'))) return wrong('email', 'Please enter a full email address, like name@example.com.');
    if (paying && !f.agree.checked) return wrong('agree', 'Please read the terms, and tick the box if your church agrees.');
    var d = { country: country(), size: String(count()) };
    ['church', 'town', 'name', 'email', 'company'].concat(paying ? ['role', 'legal', 'ref'] : []).forEach(function (n) { d[n] = v(n); });
    return d;
  }
  var busy = false;
  function wait(on, words) { busy = on; pay.disabled = later.disabled = on; if (words !== undefined) say(words); }
  // The details stay on this phone or computer while the tab is open, so that nobody types them twice after looking at the pay page.
  function keep() { try { var o = { country: country() }; ['church', 'town', 'size', 'name', 'role', 'email', 'legal', 'ref'].forEach(function (n) { o[n] = f[n].value; }); sessionStorage.setItem('order', JSON.stringify(o)); if (f.church.value) sessionStorage.setItem('church', f.church.value.slice(0, 40)); } catch (e) {} }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault(); if (busy) return;
    if (now.pays.indexOf(country()) < 0) { reserve(); return; }
    var d = details(true); if (!d) return;
    d.agree = true; d.cents = price().total; if (key) d.key = key;
    keep(); wait(true, 'Opening the pay page…'); count_('Church order: to the pay page');
    send(d).then(function (j) {
      if (j.ok) { location.href = j.url; setTimeout(function () { wait(false, ''); }, 9000); return; }
      wait(false); if (j.changed) { now.early = j.early; show(); }
      if (j.closed) { now.pays = now.pays.filter(function (c) { return c !== country(); }); show(); }
      if (j.field) wrong(j.field, j.message); else say(j.message || 'That did not go through. Please try again.', true);
    }).catch(function () { wait(false); say('The connection dropped. Please try again.', true); });
  });
  function reserve() {
    if (busy) return; var d = details(false); if (!d) return; d.pays = f.pays.value.trim();
    keep(); wait(true, 'Sending…');
    fetch('/api/church-year', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) }).then(function (r) { return r.json(); }).then(function (j) {
      wait(false); if (!j.ok) { say(j.message || 'That did not go through. Please try again.', true); return; }
      count_('Church place reserved'); say(j.test ? j.message : '');
      $('[data-mailed]').hidden = !j.emailed; $('[data-unmailed]').hidden = !!j.emailed; var k = $('[data-kept]'); k.hidden = false; k.focus();
    }).catch(function () { wait(false); say('The connection dropped. Please try again.', true); });
  }
  later.addEventListener('click', reserve);
  form.addEventListener('input', function (e) { if (e.target.hasAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); say(''); } if (e.target.name === 'size' || e.target.name === 'country') show(); if (e.target.name === 'church') { clearTimeout(sign.t); sign.t = setTimeout(function () { sign(true); }, 380); } });
  $('[data-print]').addEventListener('click', function () { window.print(); });

  function fill(o) { ['church', 'town', 'size', 'name', 'role', 'email', 'legal', 'ref'].forEach(function (n) { if (o[n] !== undefined && o[n] !== '') f[n].value = o[n]; }); if (MONEY[o.country]) form.querySelector('input[name="country"][value="' + o.country + '"]').checked = true; }
  function state(j) { now = { pays: j.pays, early: j.early }; show(); }

  // After the payment.
  function done(id, tries) {
    top('One moment. We are looking for your payment.');
    send({ done: id }).then(function (j) {
      if (!j.ok) {
        if (j.why === 'waiting' && tries < 20) { top('Your bank is still working on the payment. This page looks again by itself.'); setTimeout(function () { done(id, tries + 1); }, 6000); return; }
        if (j.why === 'later' && tries < 6) { setTimeout(function () { done(id, tries + 1); }, 4000); return; }
        top(j.why === 'link' ? 'This page opens after a payment. If you have paid, look for our letter in your email.' : 'We have not seen the payment yet. When it is finished, a letter comes to your email. You do not have to pay again.'); return;
      }
      top(j.test ? 'This is a test. No money has moved.' : ''); root.setAttribute('data-state', 'done');
      f.church.value = j.church; $('[data-numbers]').href = 'mailto:graham@howtoprayforthesickandexpectamiracle.com?subject=' + encodeURIComponent('Numbers for the app, from ' + j.church); if (MONEY[j.land]) { form.querySelector('input[name="country"][value="' + j.land + '"]').checked = true; show(); } each('[data-ask]', false); each('[data-done]', true); sign(true);
      var inv = $('[data-invoice]'); if (j.invoice) inv.href = j.invoice; else { inv.hidden = true; $('[data-written]').firstChild.textContent = 'Your tax invoice, your whole order and this page are in the letter we have sent to '; $('[data-written]').lastChild.textContent = '. Please keep it.'; }
      $('[data-page]').href = '/church/gift#' + j.code; $('[data-code]').textContent = j.code; $('[data-email]').textContent = j.email;
      if (!j.emailed && !j.test) $('[data-written]').textContent = 'Please keep this page open, or save the invoice. Our letter to you did not go yet, and I will write to you myself.';
      $('[data-words]').textContent = 'Our church has a gift for you: the audiobook How to Pray for the Sick and Expect a Miracle, and from 1 January a course. Open this page: https://howtoprayforthesickandexpectamiracle.com/church/gift#' + j.code;
      try { sessionStorage.removeItem('order'); } catch (e) {}
      window.scrollTo(0, 0); count_('Church order: paid');
    }).catch(function () { if (tries < 6) setTimeout(function () { done(id, tries + 1); }, 4000); else top('The connection dropped. Your letter comes by email.'); });
  }
  var box = $('.pass'), did = $('.did', box), words = $('[data-words]'), share = $('[data-send]');
  if (navigator.share) { share.hidden = false; share.addEventListener('click', function () { navigator.share({ text: words.textContent }).catch(function () {}); }); }
  $('[data-copy]').addEventListener('click', function () { var ok = function (y) { did.textContent = y ? 'Copied. Now paste it into a message.' : 'Press and hold the words above to copy them.'; }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(words.textContent).then(function () { ok(true); }, function () { ok(false); }); else ok(false); });

  // Graham's yes to a smaller amount.
  function yes(k) {
    root.setAttribute('data-state', 'yes'); each('[data-ask]', false); $('.o-sign').hidden = true; top('One moment.');
    send({ yes: k, look: true }).then(function (j) {
      if (!j.ok) { top(j.message); return; }
      top(''); each('[data-yes]', true); var g = j.order, m = MONEY[g.country], n = String(j.asked).replace(/,/g, '').match(/\d+(\.\d{1,2})?/), a = $('.o-amount'), t = $('.msg', a);
      $('[data-who]').textContent = g.church + ', ' + g.town + ', ' + Number(g.size).toLocaleString('en-US') + ' people. The ordinary price is ' + m + (j.full / 100).toLocaleString('en-US') + '. They can pay: ' + j.asked + '. When you press the button, ' + g.name + ' gets the order with this amount.';
      $('#oa').value = n ? n[0] : '';
      a.addEventListener('submit', function (ev) { ev.preventDefault(); var b = $('button', a); b.disabled = true; t.textContent = 'Sending…'; t.classList.remove('err');
        send({ yes: k, amount: $('#oa').value.replace(/,/g, '') }).then(function (r) { b.disabled = r.ok; t.classList.toggle('err', !r.ok); t.textContent = r.ok ? 'Sent to ' + g.name + '. You are finished.' : r.message; }).catch(function () { b.disabled = false; t.classList.add('err'); t.textContent = 'The connection dropped. Please try again.'; }); });
    }).catch(function () { top('The connection dropped. Please open the link again.'); });
  }

  var hash = location.hash.slice(1), paid = (location.search.match(/[?&]paid=(cs_[A-Za-z0-9_]+)/) || [])[1], asked = (location.search.match(/[?&]c=(us|au|nz)\b/) || [])[1], people = (location.search.match(/[?&]n=(\d{1,5})\b/) || [])[1];
  var before = {}; try { before = JSON.parse(sessionStorage.getItem('order') || '{}'); if (!before.church) before.church = sessionStorage.getItem('church') || ''; } catch (e) {}
  if (asked) before.country = asked; if (people) before.size = people; fill(before);
  show(); sign(false);
  if (paid) done(paid, 0);
  else if (/^yes=/.test(hash)) yes(hash.slice(4));
  else if (hash === 'less') { $('#less').open = true; setTimeout(function () { f.pays.focus(); }, 60); }
  else if (hash.length > 60 && hash.indexOf('.') > 0) {
    key = hash; top('Opening your order…');
    send({ open: key }).then(function (j) {
      if (!j.ok) { key = ''; top(j.message); return; }
      top(''); var o = j.order; agreed = o.agreed || 0; fill({ church: o.church, town: o.town, size: String(o.size), country: o.country, name: f.name.value || o.name, email: f.email.value || o.email });
      ['church', 'size'].forEach(function (n) { f[n].readOnly = true; }); $('.where').hidden = true; $('.o-later').hidden = j.pays.indexOf(o.country) >= 0; state(j); sign(true);
    }).catch(function () { top('The connection dropped. Please open the link again.'); });
  } else fetch('/api/church-order', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (j) { if (j.ok) state(j); }).catch(function () {});
})();
