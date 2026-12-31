{ const $ = (s, r = document) => [...r.querySelectorAll(s)], OPENS = Date.parse('2027-01-01T08:00:00Z'), root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, thin = navigator.connection && navigator.connection.saveData;
  let cents = 2500, timer;
  const show = now => { const after = now >= OPENS; cents = after ? 10000 : 2500; $('[data-before]').forEach(e => e.hidden = after); $('[data-after]').forEach(e => e.hidden = !after);
    clearTimeout(timer); if (!after && OPENS - now < 2e9) timer = setTimeout(show, OPENS - now + 50, OPENS); };
  show(Date.now());
  // The clock of a phone can be wrong, so the server's time decides.
  fetch('/api/course/status').then(r => r.json()).then(s => s.now && show(s.now)).catch(() => {});
  const count = name => window.va && va('event', { name });
  const from = new URLSearchParams(location.search), source = ['utm_source', 'utm_medium', 'utm_campaign'].map(k => from.get(k)).filter(Boolean).join(' / ').slice(0, 120);
  $('[name=source]').forEach(i => i.value = source);
  $('#send')[0].addEventListener('click', async () => { const out = $('#sent')[0], url = 'https://howtoprayforthesickandexpectamiracle.com/course?utm_source=friend', text = 'This course teaches you how to pray for the sick. Would you like to learn it with me?'; out.textContent = ''; count('Course: send to a friend');
    if (navigator.share) try { return await navigator.share({ title: document.title, text, url }); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); out.textContent = 'Copied. Paste it in a message to your friend.'; } catch { out.textContent = url; } });
  // America prints on US Letter paper.
  if (/-(US|CA|MX|PH)$/.test(navigator.language || '')) $('[data-letter]').forEach(a => a.href = a.dataset.letter);
  $('.sheet').forEach(a => a.addEventListener('click', () => count('Course: the free page')));
  $('[data-buy]').forEach(a => a.addEventListener('click', () => count('Course: button ' + a.dataset.buy)));
  $('[data-checkout]').forEach(f => f.addEventListener('submit', async e => { e.preventDefault(); const b = f.querySelector('button'), m = f.querySelector('.msg'); if (b.getAttribute('aria-busy') === 'true') return;
    b.setAttribute('aria-busy', 'true'); m.textContent = ''; count('Course: to the pay page');
    try { const r = await fetch(f.action, { method: 'POST', headers: { accept: 'application/json', 'content-type': 'application/json' }, body: JSON.stringify({ source, cents }) }), d = await r.json();
      if (d.ok) { location.href = d.url; return; } m.textContent = d.message; if (d.changed) show(OPENS); }
    catch { m.textContent = 'The pay page did not open. Please try again in a minute.'; }
    b.removeAttribute('aria-busy'); }));
  addEventListener('pageshow', () => $('[aria-busy]').forEach(b => b.removeAttribute('aria-busy')));
  if (from.get('checkout') === 'unavailable') $('[data-checkout] .msg').forEach(m => m.textContent = 'The pay page did not open. Please try again in a minute.');
  $('[data-again]').forEach(f => f.addEventListener('submit', async e => { e.preventDefault(); const p = f.querySelector('p'); p.textContent = 'One moment.';
    try { p.textContent = (await (await fetch(f.action, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: f.email.value }) })).json()).message; } catch { p.textContent = 'That did not work. Please try again in a minute.'; } }));
  // The shutters open as each week comes into view. A window that has a film plays it once, and rests on its last picture, which stays hidden until then.
  const quiet = calm || thin, panes = $('button.pane');
  const ready = p => { if (quiet || p.film) return; const v = p.film = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: p.dataset.film + 's.mp4' });
    v.setAttribute('aria-hidden', 'true'); const still = $('img', p)[0], drop = p.drop = () => { still.style.opacity = ''; v.remove(); };
    still.style.opacity = 0; v.addEventListener('ended', () => still.style.opacity = ''); v.addEventListener('error', drop); $('.g', p)[0].append(v); };
  const open = w => { w.classList.add('on'); $('button.pane', w).forEach((p, i) => { ready(p); setTimeout(() => p.film && p.film.play().catch(p.drop), quiet ? 0 : 450 + i * 700); }); };
  if (calm || !('IntersectionObserver' in window)) root.classList.add('still');
  else { const see = (margin, f) => { const o = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { f(x.target); o.unobserve(x.target); } }), { rootMargin: margin }); $('.week').forEach(w => o.observe(w)); };
    see('0px 0px 60% 0px', w => $('button.pane', w).forEach(ready)); see('0px 0px -28% 0px', open); }
  // A press makes a window large.
  const big = document.querySelector('#big');
  if (big && big.showModal) { const v = big.querySelector('video'); let at = 0;
    const put = i => { at = (i + panes.length) % panes.length; const p = panes[at], li = p.closest('li'), f = p.dataset.film; $('.show', big)[0].style.backgroundImage = `url(${f}.webp)`;
      $('#bigt')[0].textContent = $('h4', li)[0].lastChild.textContent; $('#bigs')[0].textContent = $('p', li)[0].textContent; v.controls = quiet; v.setAttribute('aria-hidden', String(!quiet)); v.setAttribute('aria-label', 'The film of this window, without sound'); v.poster = f + '.webp'; v.src = f + '.mp4'; if (!quiet) { v.removeAttribute('poster'); v.play().catch(() => {}); } };
    panes.forEach((p, i) => p.addEventListener('click', () => { put(i); big.showModal(); count('Course: window ' + p.dataset.film.slice(-6)); }));
    $('#bign')[0].hidden = panes.length < 2; $('#bign')[0].addEventListener('click', () => put(at + 1)); $('#bigc')[0].addEventListener('click', () => big.close());
    big.addEventListener('click', e => e.target === big && big.close()); big.addEventListener('close', () => { v.pause(); panes[at].focus({ preventScroll: true }); }); }
  // The fawn waits until somebody presses. It plays once, without sound, and rests on its last picture. With motion off, only the last picture shows.
  const fawn = document.querySelector('#fawn'), risen = document.querySelector('#risen');
  if (calm) { fawn.hidden = true; risen.hidden = false; }
  else { let v; const make = load => v || (v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: load, src: '/films/course-v1/deer-school-v1.mp4' }));
    if (!thin && 'IntersectionObserver' in window) { const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { make('auto'); o.disconnect(); } }); o.observe(fawn); }
    const word = fawn.querySelector('span'), end = () => { fawn.classList.remove('run'); word.textContent = 'See it again'; };
    fawn.addEventListener('click', () => { if (fawn.classList.contains('run')) return; make('auto'); if (!v.isConnected) { v.setAttribute('aria-hidden', 'true'); v.addEventListener('ended', end);
        v.addEventListener('playing', () => fawn.querySelector('img').src = risen.src, { once: true }); fawn.querySelector('img').after(v); count('Course: the fawn'); }
      fawn.classList.add('run'); v.currentTime = 0; v.play().catch(() => { v.remove(); fawn.querySelector('img').src = risen.src; fawn.classList.remove('run'); word.hidden = true; }); }); }
  // The 90 second film fills the screen, and the page comes back when it ends.
  const reel = document.querySelector('#reel');
  if (reel) { const m = reel.querySelector('video'), shutter = $('#unreel')[0], behind = [...document.body.children].filter(x => x !== reel && !/^(SCRIPT|STYLE|LINK)$/.test(x.tagName)); let from;
    const shut = () => { if (reel.hidden) return; m.pause(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); reel.hidden = true; root.classList.remove('held'); behind.forEach(b => b.inert = false); from.focus({ preventScroll: true }); };
    $('[data-reel]').forEach(b => b.addEventListener('click', () => { from = b; const src = innerHeight > innerWidth ? reel.dataset.tall : reel.dataset.wide;
      if (m.getAttribute('src') !== src + '.mp4') { m.textContent = ''; m.poster = src + '.webp'; m.src = src + '.mp4'; m.append(Object.assign(document.createElement('track'), { kind: 'captions', srclang: 'en', label: 'English', src: reel.dataset.words })); }
      count('Course: film, ' + b.dataset.reel); m.currentTime = 0; reel.hidden = false; root.classList.add('held'); behind.forEach(x => x.inert = true); m.play().catch(() => {}); shutter.focus({ preventScroll: true }); }));
    shutter.addEventListener('click', shut); m.addEventListener('ended', () => { count('Course: film, to the end'); shut(); }); addEventListener('keydown', e => e.key === 'Escape' && shut()); }
  // The street moves only for those who want it to.
  const s = document.querySelector('.scene');
  if (s && !calm && !thin) { const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, src: '/films/course-v1/rain.mp4' }); v.style.opacity = 0;
    v.addEventListener('playing', () => v.style.opacity = 1); s.append(v); new IntersectionObserver(([x]) => x.isIntersecting ? v.play().catch(() => {}) : v.pause()).observe(s); } }
