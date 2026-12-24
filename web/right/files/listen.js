/* /audiobook: one minute of the real recording, from the first screen. The button comes when the recording is there. */
{
const b = document.querySelector('[data-minute]'), said = document.querySelector('.ab-said'); let src, a, again = 0; const PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.500v15l12.500-7.500z"/></svg>', STOP = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 3h4.500v14H4zM11.500 3H16v14h-4.500z"/></svg>';
const draw = (on) => { b.innerHTML = (on ? STOP + 'Stop' : PLAY + (a?.currentTime > 1 && a.currentTime < 59 ? 'Go on' : 'Play a minute')) + '<i></i>'; line(); };
const line = () => { const i = b.querySelector('i'); if (i && a) i.style.transform = `scaleX(${Math.min(1, a.currentTime / 60)})`; };
const show = (u) => { if (!u) return; src = u; b.hidden = false; };
if (b) {
  document.addEventListener('ab-status', (e) => show(e.detail?.sampleUrl));
  setTimeout(() => { if (!src) fetch('/api/audiobook/status').then((r) => r.json()).then((s) => show(s.sampleUrl)).catch(() => {}); }, 2500);
  draw(false);
  b.addEventListener('click', () => { if (!a) { a = new Audio(src); window.va?.('event', { name: 'Audiobook: a minute played' });
      a.addEventListener('timeupdate', () => { line(); if (a.currentTime >= 60) { a.pause(); a.currentTime = 0; said.textContent = 'That was the first minute. The whole book is free, just below.'; } });
      a.addEventListener('play', () => { draw(true); said.textContent = 'Graham reads the beginning of the book.'; }); a.addEventListener('pause', () => draw(false));
      a.addEventListener('error', () => { if (again++) { said.textContent = 'The recording did not come. Please try again in a moment.'; draw(false); return; } fetch('/api/audiobook/status').then((r) => r.json()).then((s) => { a.src = src = s.sampleUrl; a.play(); }).catch(() => {}); }); }
    if (a.paused) a.play().catch(() => {}); else a.pause(); });
}
}
