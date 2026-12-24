// Copy buttons on /hosts, and the price of the course, which changes on 1 January 2027 at midnight in Los Angeles.
(function (d) {
  if (Date.now() >= Date.UTC(2027, 0, 1, 8)) d.querySelectorAll('[data-price]').forEach(function (s) { s.textContent = 'US$100. Tax included.'; });
  d.querySelectorAll('[data-copy]').forEach(function (b) {
    var from = d.getElementById(b.getAttribute('data-copy')), was = b.textContent;
    b.setAttribute('aria-live', 'polite');
    function pick() { var r = d.createRange(); r.selectNodeContents(from); var s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Now press copy'; }
    b.addEventListener('click', function () {
      if (!navigator.clipboard) return pick();
      navigator.clipboard.writeText(from.textContent.trim()).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = was; }, 2500); }, pick);
    });
  });
  function show() { var e = location.hash.length > 1 && d.getElementById(location.hash.slice(1)); if (e && e.tagName === 'DETAILS') { e.open = true; e.scrollIntoView(); } }
  show(); addEventListener('hashchange', show);
})(document);
