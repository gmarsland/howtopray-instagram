/* /read: the lamp comes on by itself; the book opens when the visitor comes nearer, or presses "Open the book". One film, stopped at its first second.
   Nothing here is needed to read: without the film, with less motion or with saved data the still pictures do the same. */
(() => {
  const main = document.getElementById('main'), box = main?.querySelector('.rf'), head = main?.querySelector('.bk-head'), top = document.querySelector('header.top'), door = main?.querySelector('[data-open]'); if (!box || !head) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, thrift = !!navigator.connection?.saveData, wide = matchMedia('(min-width:1000px)'), HOLD = 1, END = 4.4;
  const size = () => { main.style.setProperty('--hb', head.offsetHeight + 'px'); main.style.setProperty('--ht', (top?.offsetHeight || 0) + 'px'); };
  size(); addEventListener('resize', size); document.fonts?.ready.then(size); window.ResizeObserver && new ResizeObserver(size).observe(head);
  const still = (c) => { const i = box.querySelector(c + ' img') || box.querySelector(c); if (!i || i.dataset.on) return; i.dataset.on = 1; for (const s of i.parentNode.querySelectorAll('[data-srcset]')) s.srcset = s.dataset.srcset; if (i.dataset.src) i.src = i.dataset.src; };
  if (calm) { main.classList.add('rf-done'); still('.rf-day'); return; }
  let film, state = 'night', want = false, timer = 0, after = null;
  const open = () => { main.classList.add('rf-done'); state = 'open'; still('.rf-day'); setTimeout(() => main.classList.remove('rf-plays'), 1000); const f = after; after = null; f?.(); };
  /* no film: the lamp, then the open book, picture over picture */
  const plain = () => { film = null; main.classList.remove('rf-plays'); main.classList.add('rf-lamp'); state = 'plain'; if (want) { still('.rf-open'); setTimeout(open, 60); } };
  const watch = () => { if (!film) return; if (state === 'lamp' && film.currentTime >= HOLD) { if (want) state = 'opening'; else { film.pause(); state = 'closed'; return; } } if (state === 'opening' && film.currentTime >= END) { still('.rf-open'); if (after) { const f = after; after = null; f(); } } if (!film.paused && !film.ended) film.requestVideoFrameCallback ? film.requestVideoFrameCallback(watch) : requestAnimationFrame(watch); };
  const go = () => { if (want) return; want = true; still('.rf-open'); if (state === 'plain') { setTimeout(open, 60); return; } if (state === 'closed') { state = 'opening'; film.play().then(watch, plain); } };
  const start = () => {
    film = document.createElement('video'); film.muted = film.playsInline = true; film.setAttribute('playsinline', ''); film.setAttribute('aria-hidden', 'true'); film.tabIndex = -1; film.disableRemotePlayback = true; film.preload = 'auto'; film.src = `/films/read-film-v1/book-${wide.matches ? 'wide' : 'tall'}-v1.mp4`;
    film.addEventListener('playing', () => { clearTimeout(timer); main.classList.add('rf-plays'); }); film.addEventListener('ended', open); film.addEventListener('error', () => { if (state !== 'open') plain(); });
    box.append(film); timer = setTimeout(() => { if (state === 'night' || state === 'lamp') { film.remove(); plain(); } }, 6000);
    film.addEventListener('canplaythrough', () => { if (state !== 'night') return; state = 'lamp'; film.play().then(watch, () => { film.remove(); plain(); }); }, { once: true }); film.load(); };
  still('.rf-lit');
  const begin = () => thrift ? setTimeout(plain, 500) : start();
  const seen = () => { if (document.visibilityState !== 'visible') return; document.removeEventListener('visibilitychange', seen); document.readyState === 'complete' ? begin() : addEventListener('load', begin, { once: true }); };
  document.addEventListener('visibilitychange', seen); seen();
  addEventListener('scroll', () => { if (scrollY > 8) go(); }, { passive: true }); if (scrollY > 8) go();
  main.querySelector('[data-hear]')?.addEventListener('click', go);
  /* the other shape of screen, after turning the phone: the still pictures know both shapes, the film knows one */
  wide.addEventListener('change', () => { if (film) { film.pause(); film.remove(); if (state === 'open') main.classList.remove('rf-plays'); else plain(); } });
  /* "Open the book": on a phone the paper would cover the book at once, so it opens first and the page follows. A second press goes there at once. */
  let pressed = false;
  door?.addEventListener('click', (e) => { if (wide.matches || pressed || state === 'open' || state === 'plain' || !film) { after = null; return; } e.preventDefault(); e.stopImmediatePropagation(); pressed = true; film.playbackRate = 1.35; after = () => { pressed = true; door.click(); }; go(); setTimeout(() => { if (after) { const f = after; after = null; f(); } }, 4500); }, true);
})();
