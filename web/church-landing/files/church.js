// The church page: the price for the country and size chosen, the form that keeps a church's place, and "tell me when it opens".
(function () {
  'use strict';
  var $ = function (s, e) { return (e || document).querySelector(s); }, all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var form = $('#reserve'), tell = $('#tell'), people = $('#people');
  function src() { try { return sessionStorage.getItem('src') || ''; } catch (e) { return ''; } }
  function chosen(name) { return $('input[name="' + name + '"]:checked'); }
  // The same sum as priceOf() in api/church-year.js: 50 a person, at least 25 people, and half price for each person above 250.
  function price(n) { return 50 * Math.min(Math.max(n, 25), 250) + 25 * Math.max(0, n - 250); }
  function money(n) { return n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function count() { var n = Math.floor(Number(people.value)); return n >= 1 && n <= 20000 ? n : 0; }
  var MONEY = { au: 'A$', nz: 'NZ$', us: 'US$' };
  function show() {
    var c = chosen('country').value, n = count(), p = price(n), au = c === 'au', sign = MONEY[c];
    $('input[name="country-top"][value="' + c + '"]').checked = true;
    all('[data-cur]').forEach(function (e) { e.textContent = sign; });
    all('[data-for]').forEach(function (e) { e.hidden = e.getAttribute('data-for') !== c; });
    $('[data-total]').textContent = n ? sign + money(p) : 'How many people?';
    $('[data-rest]').textContent = !n ? 'Please enter a number, up to 20,000.' : au ? 'for the year, plus GST. A$' + money(p * 1.1) + ' with GST.' : 'for the year.';
    $('[data-size]').textContent = n ? money(n) + (n === 1 ? ' person' : ' people') : 'Your number of people';
    $('[data-cost]').textContent = !n ? 'Please enter it above' : sign + money(p) + ' for a year' + (au ? ', A$' + money(p * 1.1) + ' with GST' : '');
  }
  function choose(c) { $('input[name="country"][value="' + c + '"]').checked = true; show(); }
  all('input[name="country"], input[name="country-top"]').forEach(function (i) { i.addEventListener('change', function () { choose(i.value); }); });
  people.addEventListener('input', show);
  // Each church sees its own country's dollars first. A link can say so (?c=us, ?c=nz, ?c=au); if not, the clock's own place does. They can always choose.
  var asked = (location.search.match(/[?&]c=(us|au|nz)\b/) || [])[1], zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  choose(asked || (/^(America|US)\/|^Pacific\/Honolulu$/.test(zone) ? 'us' : /^Pacific\/(Auckland|Chatham)$|^NZ/.test(zone) ? 'nz' : 'au'));

  // Small living details, only where motion is welcome. They run while they are on the screen, and never cover a word.
  if (window.IntersectionObserver && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !(navigator.connection || {}).saveData) {
    document.documentElement.classList.add('lv-on');
    var seen = new IntersectionObserver(function (list) { list.forEach(function (e) { e.target.classList.toggle('lv-in', e.isIntersecting); if (e.isIntersecting) e.target.classList.add('lv-seen'); }); }, { rootMargin: '0px 0px -12% 0px' });
    all('[data-lv]').forEach(function (e) { seen.observe(e); });
  }

  // The film: one large button, and the player's own controls once it plays.
  var film = $('[data-film]');
  if (film) {
    var movie = $('video', film), play = $('.play', film);
    movie.controls = false;
    play.addEventListener('click', function () { play.hidden = true; movie.controls = true; movie.play().catch(function () {}); movie.focus(); });
    movie.addEventListener('play', function () { play.hidden = true; movie.controls = true; if (window.va && !movie.dataset.counted) { movie.dataset.counted = 1; window.va('event', { name: 'Church: played the film' }); } });
    movie.addEventListener('ended', function () { if (window.va) window.va('event', { name: 'Church: film to the end' }); movie.controls = false; movie.load(); play.hidden = false; });
  }

  // The church of 100: press Pray, and the lights come on, one person after another.
  var lights = $('.lights'), pray = $('[data-pray]'), told = $('[data-tell]');
  function count100(n) { told.innerHTML = '<b>' + n + '</b> ' + (n === 1 ? 'person has' : 'people have') + ' prayed for Lois.'; }
  pray.addEventListener('click', function () {
    var seats = all('.lights .p'), still = window.matchMedia('(prefers-reduced-motion: reduce)').matches, n = 0;
    pray.disabled = true; pray.textContent = 'You prayed for Lois';
    if (window.va) window.va('event', { name: 'Church: pressed Pray' });
    lights.classList.add('lit');
    function end() { told.innerHTML = '<b>99</b> people prayed for Lois. She sees the number, and she knows.'; }
    if (still) { seats.forEach(function (e) { e.classList.add('on'); }); end(); return; }
    told.parentNode.setAttribute('aria-live', 'off');
    (function next() {
      seats[n].classList.add('on'); n += 1; count100(n);
      if (n < seats.length) setTimeout(next, n === 1 ? 1100 : Math.max(26, 420 * Math.pow(0.86, n))); else setTimeout(function () { told.parentNode.setAttribute('aria-live', 'polite'); end(); }, 700);
    })();
  });

  function sayer(f) { var m = $('.msg', f); return function (t, bad) { m.textContent = t; m.classList.toggle('err', !!bad); }; }
  function post(url, data) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }).then(function (r) { return r.json(); });
  }
  var MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var say = sayer(form), go = $('.go', form);
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!count()) { say('Please enter how many people come on a usual Sunday.', true); people.focus(); return; }
    var need = [['church', 'Please enter the name of your church.'], ['town', 'Please enter your town.'], ['name', 'Please enter your name.']];
    for (var i = 0; i < need.length; i++) { var f = form.elements[need[i][0]]; if (!f.value.trim()) { say(need[i][1], true); f.focus(); return; } }
    if (!MAIL.test(form.elements.email.value.trim())) { say('Please enter a full email address, like name@example.com.', true); form.elements.email.focus(); return; }
    var data = { country: chosen('country').value, size: String(count()) };
    ['church', 'town', 'name', 'email', 'pays', 'company'].forEach(function (n) { data[n] = form.elements[n].value.trim(); });
    go.disabled = true; say('Sending…');
    post('/api/church-year', data).then(function (j) {
      go.disabled = false;
      if (!j.ok) { say(j.message || 'That did not go through. Please try again.', true); return; }
      say(j.test ? j.message : '');
      $('[data-mailed]').hidden = !j.emailed; $('[data-unmailed]').hidden = !!j.emailed;
      if (window.va) window.va('event', { name: 'Church place reserved' });
      if (!j.test) form.hidden = true;
      var k = $('#kept'); k.hidden = false; k.focus();
    }).catch(function () { go.disabled = false; say('The connection dropped. Please try again.', true); });
  });

  var tellSay = sayer(tell), tellGo = $('.go', tell);
  tell.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var first = tell.elements.firstName.value.trim(), email = tell.elements.email.value.trim(), s = src();
    if (!first) { tellSay('Please enter your first name.', true); tell.elements.firstName.focus(); return; }
    if (!MAIL.test(email)) { tellSay('Please enter a full email address, like name@example.com.', true); tell.elements.email.focus(); return; }
    tellGo.disabled = true; tellSay('Sending…');
    post('/api/start', { firstName: first, email: email, company: tell.elements.company.value, reviews: '', app: 'yes', source: s ? 'church&' + s : 'church', page: '/church' }).then(function (j) {
      tellGo.disabled = false;
      if (j.ok) { tell.reset(); tellSay('Thank you, ' + first + '. I will tell you the day the app opens. The audiobook is on its way to your email now.'); }
      else tellSay(j.message || 'That did not go through. Please check your email address and try again.', true);
    }).catch(function () { tellGo.disabled = false; tellSay('The connection dropped. Please try again.', true); });
  });
})();
