/* The screen stays on while somebody prays: ten minutes at most after the last touch. */
(() => {
  if (!navigator.wakeLock) return;
  let until = 0, lock = null, clock = 0;
  const hold = () => { if (Date.now() < until && document.visibilityState === 'visible' && (!lock || lock.released)) navigator.wakeLock.request('screen').then((l) => { lock = l; }, () => { /* the page works without it */ }); };
  const off = () => { const left = until - Date.now(); if (left > 0) clock = setTimeout(off, left + 50); else { clock = 0; if (lock) lock.release(); lock = null; } };
  const touch = () => { until = Date.now() + 6e5; hold(); if (!clock) clock = setTimeout(off, 6e5); };
  addEventListener('pointerdown', touch, { passive: true }); addEventListener('keydown', touch); document.addEventListener('visibilitychange', hold);
})();
