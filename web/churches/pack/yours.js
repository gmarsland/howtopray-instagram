// The church's own page: puts its name on the print files, here in the browser. Nothing typed on this page is sent anywhere.
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, DIR = '/church/pack/', church = $('#church'), said = $('#said');
  var kept = {}, places, lib;
  function get(url, as) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(url); return r[as](); }); }
  function name() { return church.value.replace(/\s+/g, ' ').trim(); }
  function pdf() {
    lib = lib || new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = DIR + 'pdf-lib.min.js'; s.onload = function () { ok(window.PDFLib); };
      s.onerror = function () { lib = null; s.remove(); no(new Error('pdf-lib')); }; document.head.appendChild(s);
    });
    return lib;
  }

  // The name is drawn as a picture, so that a name in any alphabet works. It gets smaller to fit, then takes two lines.
  function draw(text, p) {
    var c = document.createElement('canvas'), g = c.getContext('2d'), k = 4, size = p.size, lines = [text];
    var face = function (s) { return p.face === 'sans' ? '700 ' + s + 'px Carlito, Calibri, sans-serif' : '400 ' + s + 'px Gelasio, Georgia, serif'; };
    var wide = function () { g.font = face(size); return Math.max.apply(null, lines.map(function (l) { return g.measureText(l).width; })); };
    while (wide() > p.w && size > p.size * 0.6) size *= 0.97;
    if (wide() > p.w) {
      var words = text.split(' '), best = null;
      for (var i = 1; i < words.length; i++) { var two = [words.slice(0, i).join(' '), words.slice(i).join(' ')]; lines = two; var w = wide(); if (!best || w < best.w) best = { w: w, two: two }; }
      lines = best ? best.two : [text];
      size = Math.min(size, p.h / 2.15);
      while (wide() > p.w && size > 3) size *= 0.97;
    }
    c.width = Math.ceil(p.w * k); c.height = Math.ceil(p.h * k); g.scale(k, k);
    g.font = face(size); g.fillStyle = p.color; g.textAlign = p.align; g.textBaseline = 'middle';
    lines.forEach(function (l, i) { g.fillText(l, p.align === 'left' ? 0 : p.w / 2, p.h * (i + 0.5) / lines.length + size * 0.04); });
    return c.toDataURL('image/png');
  }
  function make(file, church) {
    return Promise.all([pdf(), kept[file] || get(DIR + file + '.pdf', 'arrayBuffer'), places || get(DIR + 'places.json', 'json'),
      document.fonts.load('400 20px Gelasio', church), document.fonts.load('700 20px Carlito', church)]).then(function (all) {
      kept[file] = all[1]; places = all[2];
      return all[0].PDFDocument.load(all[1]).then(function (doc) {
        var pictures = {};
        return places[file].reduce(function (before, p) {
          return before.then(function () {
            var id = [p.size, p.color, p.face, p.align, p.w, p.h].join();
            return pictures[id] = pictures[id] || doc.embedPng(draw(church, p));
          }).then(function (png) { doc.getPage(p.page).drawImage(png, { x: p.x, y: p.y, width: p.w, height: p.h }); });
        }, Promise.resolve()).then(function () { doc.setTitle(document.title.split(' · ')[0] + ': ' + church); return doc.save(); });
      });
    });
  }
  window.makePack = make; // the check reads this
  function needName() { if (name()) return false; said.textContent = ''; church.focus(); church.setAttribute('aria-invalid', 'true'); $('#lede').textContent = 'Please write the name of your church first.'; return true; }
  [].forEach.call(document.querySelectorAll('[data-file]'), function (b) {
    b.addEventListener('click', function () {
      if (needName()) return;
      var n = name(); b.disabled = true; b.textContent = 'Making it…'; said.textContent = '';
      make(b.getAttribute('data-file'), n).then(function (bytes) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
        a.download = b.getAttribute('data-as') + ', ' + n.replace(/[\\/:*?"<>|]/g, '') + '.pdf';
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
        b.textContent = 'Download again'; said.textContent = b.getAttribute('data-as') + ' is ready. Look in your downloads.';
      }).catch(function () { b.textContent = 'Try again'; said.textContent = 'The file could not be made. Please check your connection and try again.'; }).then(function () { b.disabled = false; });
    });
  });

  // ---- the messages ----
  function copy(text, b) {
    var pre = b.previousElementSibling;
    function done() { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 2500); }
    function pick() { var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} if (ok) done(); else b.textContent = 'Now press copy'; }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, pick); else pick();
  }
  function box(into, head, text) {
    if (head) { var h = document.createElement('h4'); h.textContent = head; into.appendChild(h); }
    var pre = document.createElement('pre'), b = document.createElement('button');
    pre.dataset.text = text; b.type = 'button'; b.className = 'btn line'; b.textContent = 'Copy';
    b.addEventListener('click', function () { copy(pre.textContent, b); });
    into.appendChild(pre); into.appendChild(b);
  }
  function fill() { var n = name(); [].forEach.call(document.querySelectorAll('#weeks pre'), function (p) { p.textContent = (n ? n + '\n' : '') + p.dataset.text; }); }
  function messages(days) {
    [[1, 4], [5, 10], [11, 16], [17, 22], [23, 28], [29, 34], [35, 40]].forEach(function (w) {
      var d = document.createElement('details'), s = document.createElement('summary'), inn = document.createElement('div');
      d.className = 'fold'; inn.className = 'in'; s.textContent = 'Days ' + w[0] + ' to ' + w[1]; d.appendChild(s); d.appendChild(inn);
      days.slice(w[0] - 1, w[1]).forEach(function (x) {
        var day = document.createElement('div'); day.className = 'day'; inn.appendChild(day);
        box(day, 'Day ' + x.n, x.text);
        if (x.second) box(day, 'The same evening, a second message', x.second);
      });
      $('#weeks').appendChild(d);
    });
    fill();
  }
  church.addEventListener('input', function () { church.removeAttribute('aria-invalid'); fill(); });
  $('#who').addEventListener('submit', function (e) { e.preventDefault(); church.blur(); });

  // ---- opening the page ----
  var BOOKS = {
    waiting: 'Your twelve books: we are placing the order with the printer. If this has not changed tomorrow, reply to your email.',
    ordered: 'Your twelve books: the printer has your order.', printing: 'Your twelve books are being printed.', printed: 'Your twelve books are printed, and are being packed.',
    posted: 'Your twelve books are in the post.', unknown: 'Your twelve books: the printer did not answer just now. Open this page again later.'
  };
  function stop(t) { $('#lede').textContent = t; }
  function api(url, head) { return fetch(url, { headers: head || {}, cache: 'no-store' }).then(function (r) { return r.json(); }); }
  function open(key) {
    return api('/api/pack', { 'x-pack-key': key }).then(function (j) {
      if (!j.ok) { stop(j.message); return; }
      church.value = j.name;
      if (!j.name) { $('#back').textContent = 'Keep the message with this link. It is the way back to this page.'; try { church.value = localStorage.getItem('church') || ''; } catch (e) {} church.addEventListener('change', function () { try { localStorage.setItem('church', name()); } catch (e) {} }); }
      if (j.books) {
        var b = $('#books'); b.hidden = false; b.textContent = BOOKS[j.books.step] || BOOKS.unknown;
        if (j.books.track) { var a = document.createElement('a'); a.href = j.books.track; a.rel = 'noreferrer'; a.textContent = 'Follow the parcel'; b.append(' ', a, '.'); }
      }
      return get(DIR + 'days.json', 'json').then(function (days) { messages(days); $('#open').hidden = false; stop('Everything here carries the name of your church.'); });
    });
  }
  var paid = new URLSearchParams(location.search).get('session_id'), key = location.hash.slice(1);
  (key ? open(key) : paid ? api('/api/pack?session_id=' + encodeURIComponent(paid)).then(function (j) {
    if (!j.ok) { stop(j.message); return; }
    history.replaceState(null, '', '/church/yours#' + j.key); // so that the page can be kept, and opened again
    return open(j.key).then(function () { if (!$('#open').hidden) stop('Thank you. Your payment has gone through. This link has been sent to your email too.'); });
  }) : Promise.resolve(stop('Please open this page from the link in your email.'))).catch(function () { stop('The connection dropped. Please open this page again.'); });
})();
