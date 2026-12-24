// A word typed from a film, with a capital letter or a full stop after it (/Elephant, /lift.): the same word in small letters, once.
(function () { var p = location.pathname, q = p.replace(/[.,!\s]+$|(%20)+$/g, '').toLowerCase(); if (q !== p && q.length > 1) location.replace(q + location.search + location.hash); }());
// The lost sheep: a lamp follows the hand, and the one is somewhere new each time. After a while the lamp finds the way by itself.
(function () {
  'use strict';
  var box = document.querySelector('[data-lost]'); if (!box) return;
  var hill = box.querySelector('.ls-hill'), dark = box.querySelector('.ls-dark'), one = box.querySelector('.ls-one'), say = box.querySelector('.ls-say');
  var AT = [[13, 24], [86, 20], [70, 32], [30, 34], [90, 40], [9, 42]], p = AT[Math.floor(Math.random() * AT.length)], found = false, last = Date.now(), help;
  function lamp(x, y) {
    if (found) return; var r = hill.getBoundingClientRect(); dark.style.setProperty('--x', x + 'px'); dark.style.setProperty('--y', y + 'px');
    var d = Math.hypot(x - r.width * p[0] / 100, y - r.height * p[1] / 100); one.style.setProperty('--see', Math.max(0.16, Math.min(1, 1.5 - d / 130)).toFixed(2));
  }
  one.style.setProperty('--l', p[0] + '%'); one.style.setProperty('--t', p[1] + '%');
  function start() { lamp(hill.clientWidth / 2, hill.clientHeight - 110); } start();
  function move(e) { var r = hill.getBoundingClientRect(); last = Date.now(); lamp(e.clientX - r.left, e.clientY - r.top); }
  hill.addEventListener('pointermove', move); hill.addEventListener('pointerdown', move);
  help = setInterval(function () { if (found) { clearInterval(help); return; } if (Date.now() - last > 14000) lamp(hill.clientWidth * p[0] / 100, hill.clientHeight * p[1] / 100); }, 1000);
  one.addEventListener('click', function () {
    if (found) return; found = true; box.classList.add('found'); one.setAttribute('aria-label', 'The sheep that was lost, home again');
    try { window.va('event', { name: 'Not found: sheep found' }); } catch (e) { /* the page works without it */ }
    say.innerHTML = '<q>Rejoice with me, for I have found my lost sheep!</q><cite>Luke 15:6</cite><a href="/shop/ninety-nine-and-one-the-lost-sheep-puzzle">See the puzzle of the ninety-nine and one</a>';
  });
}());
