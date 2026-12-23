// Leaves our own visits out of the visitor numbers. Open the shop once with ?ours=1 on a device of ours, and it is not counted
// from then on. ?ours=0 counts it again. A page driven by a test program is never counted. It keeps nothing else, and sends nothing.
(function () {
  var ours = !!navigator.webdriver, q = /[?&]ours=([01])/.exec(location.search);
  try {
    if (q) { if (q[1] === '1') localStorage.setItem('ours', '1'); else localStorage.removeItem('ours'); }
    ours = ours || localStorage.getItem('ours') === '1';
  } catch (e) { ours = ours || !!(q && q[1] === '1'); }
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  if (ours) window.va('beforeSend', function () { return null; });
})();
