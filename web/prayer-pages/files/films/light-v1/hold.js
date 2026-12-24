/* "Read it on one page": opens the prayer that already stands on this page, with the name in it, as large as fits, and keeps the screen on.
   Works for every element with the class "prayer". Nothing is sent or saved. */
(function () {
  var W = {
    en: ['Read it on one page', 'The prayer, on one page', 'Smaller letters', 'Larger letters', 'Print it', 'Close', 'Please keep seeing your doctor. In an emergency, call emergency services first.'],
    es: ['Leer la oración en una página', 'La oración, en una página', 'Letra más pequeña', 'Letra más grande', 'Imprimir', 'Cerrar', 'Sigue viendo a tu médico. En una emergencia, llama primero a los servicios de emergencia.'],
    pt: ['Ler a oração em uma página', 'A oração, em uma página', 'Letra menor', 'Letra maior', 'Imprimir', 'Fechar', 'Continue indo ao seu médico. Em uma emergência, ligue primeiro para os serviços de emergência.']
  }, w = W[(document.documentElement.lang || 'en').slice(0, 2)] || W.en, prayers = document.querySelectorAll('.prayer'), root = document.documentElement;
  if (!prayers.length || document.getElementById('hold') || !window.HTMLDialogElement) return;
  var d = document.createElement('dialog'), paper = document.createElement('div'), lock = null, size = 0, from = null;
  d.id = 'hold'; d.setAttribute('aria-label', w[1]); paper.id = 'hold-paper'; paper.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<div class="hd-w"><div class="hd-t" tabindex="-1"></div></div><div class="hd-b"><button type="button" data-z="-2">A</button><button type="button" class="up" data-z="2">A</button><button type="button" data-print></button><button type="button" data-shut></button></div>';
  var box = d.querySelector('.hd-w'), t = d.querySelector('.hd-t'), b = d.querySelectorAll('button');
  b[0].setAttribute('aria-label', w[2]); b[1].setAttribute('aria-label', w[3]); b[2].textContent = w[4]; b[3].textContent = w[5];
  document.body.append(d, paper);
  function copy(to) { to.replaceChildren(); from.querySelectorAll('p').forEach(function (p) { var c = p.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(function (x) { x.removeAttribute('id'); }); to.append(c); }); }
  function set(s) { size = s; t.style.setProperty('--hs', s + 'px'); }
  function fit() { var s = 30; do { set(s); } while (box.scrollHeight > box.clientHeight + 1 && --s >= 17); }
  function awake() { if (d.open && 'wakeLock' in navigator && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(function (l) { lock = l; if (!d.open) l.release(); }).catch(function () {}); }
  prayers.forEach(function (p) {
    var a = document.createElement('button'); a.type = 'button'; a.className = 'hold-go'; a.textContent = w[0];
    a.addEventListener('click', function () { from = p; copy(t); d.showModal(); fit(); t.focus(); awake(); if (document.fonts) document.fonts.ready.then(function () { if (d.open) fit(); }); });
    if (p.querySelector('h2,h3')) p.append(a); else p.after(a);
  });
  d.addEventListener('click', function (e) {
    var x = e.target.closest('button'); if (!x) return;
    if (x.dataset.z) set(Math.max(16, Math.min(44, size + +x.dataset.z)));
    else if ('print' in x.dataset) { copy(paper); var f = document.createElement('footer'); f.textContent = w[6] + ' ' + location.host + location.pathname; paper.append(f); root.classList.add('hold-print'); window.print(); }
    else d.close();
  });
  window.addEventListener('afterprint', function () { root.classList.remove('hold-print'); });
  d.addEventListener('close', function () { if (lock) { lock.release(); lock = null; } });
  document.addEventListener('visibilitychange', awake); window.addEventListener('resize', function () { if (d.open) fit(); });
})();
