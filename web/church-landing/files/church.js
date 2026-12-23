// The church page: the price for the country and size chosen, the form that keeps a church's place, and "tell me when it opens".
(function () {
  'use strict';
  var $ = function (s, e) { return (e || document).querySelector(s); }, all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var form = $('#reserve'), tell = $('#tell');
  function src() { try { return sessionStorage.getItem('src') || ''; } catch (e) { return ''; } }
  function chosen(name) { return $('input[name="' + name + '"]:checked'); }
  function show() {
    var c = chosen('country').value, row = chosen('size').closest('label');
    all('[data-for]').forEach(function (e) { e.hidden = e.getAttribute('data-for') !== c; });
    $('[data-size]').textContent = $('.who', row).textContent;
    $('[data-cost]').textContent = row.getAttribute('data-' + c);
  }
  all('input[name="country"], input[name="size"]').forEach(function (i) { i.addEventListener('change', show); });
  // An American church sees American prices first. A link can say so (?c=us); if not, the clock's own place does. They can always choose.
  var asked = (location.search.match(/[?&]c=(us|au)\b/) || [])[1], zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  if (asked === 'us' || (!asked && /^(America|US)\/|^Pacific\/Honolulu$/.test(zone))) $('input[name="country"][value="us"]').checked = true;
  show();

  function sayer(f) { var m = $('.msg', f); return function (t, bad) { m.textContent = t; m.classList.toggle('err', !!bad); }; }
  function post(url, data) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }).then(function (r) { return r.json(); });
  }
  var MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var say = sayer(form), go = $('.go', form);
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var need = [['church', 'Please enter the name of your church.'], ['town', 'Please enter your town.'], ['name', 'Please enter your name.']];
    for (var i = 0; i < need.length; i++) { var f = form.elements[need[i][0]]; if (!f.value.trim()) { say(need[i][1], true); f.focus(); return; } }
    if (!MAIL.test(form.elements.email.value.trim())) { say('Please enter a full email address, like name@example.com.', true); form.elements.email.focus(); return; }
    var data = { country: chosen('country').value, size: chosen('size').value };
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
