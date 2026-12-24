/* /night: which film is tonight's, and playing it once when it is seen.
   A night begins at noon by the visitor's own clock and lasts until the next noon, so 2 am still belongs to the evening before. */
(() => {
  const box = document.querySelector('.nf'); if (!box) return;
  const $ = (s) => box.querySelector(s), all = JSON.parse($('script').textContent), screen = $('.nf-screen'), img = new Image(576, 1008), again = $('button');
  const d = new Date(Date.now() - 432e5), day = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 25)) / 864e5), n = all.length, f = all[((day % n) + n) % n];
  const src = (x) => `/films/night-v1/${f.id}-v1${x}`, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, thrift = !!navigator.connection?.saveData;
  $('h2').textContent = f.q; $('.nf-a').textContent = f.a; $('.nf-v').textContent = `“${f.v}”`; $('cite').textContent = f.r; img.alt = f.alt; img.decoding = 'async'; img.loading = 'lazy'; img.src = src(calm || thrift ? '-last.webp' : '-first.webp'); screen.insertBefore(img, again);
  let film, seen = false; const done = () => { box.classList.remove('wait'); again.hidden = false; };
  const load = () => { if (film) return; film = document.createElement('video'); film.muted = film.playsInline = true; film.setAttribute('playsinline', ''); film.setAttribute('aria-hidden', 'true'); film.tabIndex = -1; film.preload = 'auto'; film.src = src(screen.clientWidth * devicePixelRatio > 480 && !thrift ? '.mp4' : 's.mp4');
    film.addEventListener('playing', () => screen.classList.add('on')); film.addEventListener('ended', done); film.addEventListener('error', still); screen.insertBefore(film, again); };
  const still = () => { screen.classList.remove('on'); img.src = src('-last.webp'); done(); };
  const play = () => { load(); again.hidden = true; const p = film.play(); p?.catch(still); };
  again.addEventListener('click', () => { if (film) film.currentTime = 0; play(); });
  if (calm || thrift || !window.IntersectionObserver) { again.hidden = false; return; }
  box.classList.add('wait');
  new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); load(); } }, { rootMargin: '500px 0px' }).observe(screen);
  const o = new IntersectionObserver((e) => { for (const x of e) { if (x.isIntersecting && !seen) { seen = true; play(); } else if (!x.isIntersecting && film && !film.paused) { film.pause(); done(); } } }, { threshold: [0, .55] });
  const wait = new IntersectionObserver((e) => { if (e.some((x) => x.intersectionRatio >= .55)) { wait.disconnect(); o.observe(screen); } }, { threshold: .55 }); wait.observe(screen);
  // whoever stops above the film and reads on must never miss the answer
  setTimeout(() => { if (seen && box.classList.contains('wait') && film?.paused) done(); }, 15000);
})();
