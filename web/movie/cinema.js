/* The full movie: a cinema for one tall movie in parts. Two videos take turns, so the next part begins without a gap. */
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), M = JSON.parse($('#nd-movie').textContent), P = M.parts, KEY = 'the-full-movie', count = (name) => window.va?.('event', { name });
  let at = 0; P.forEach((p) => { p.a = at; at += p.s; }); const ALL = at;
  let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const seen = new Set((mem.seen || []).filter((i) => P[i])), keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ seen: [...seen], t: Math.round(now) })); } catch {} };
  const houses = [...d.querySelectorAll('.nd-row button')], room = $('.nd-room'), vs = [...room.querySelectorAll('video')], bar = $('.nd-bar input', room), clock = $('output', room), part = $('.nd-bar p', room), pp = $('[data-do=pp]', room), last = $('.nd-last', room), play = $('[data-nd-play]');
  let i = 0, n = 0, now = mem.t > 5 && mem.t < ALL - 5 ? mem.t : 0, from, rest;
  const mmss = (s) => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const lights = () => { houses.forEach((h, k) => { h.classList.toggle('lit', seen.has(k)); }); const left = P.length - seen.size; $('#nd-lights').textContent = !seen.size ? 'Eight doors, all dark. Go in, and the light comes on.' : left ? `${seen.size} of ${P.length} houses have their light on.` : 'Every house has its light on. The next door is yours.'; $('span', play).textContent = now ? 'Go on watching' : 'Watch the movie'; };
  const load = (v, k) => { if (v.dataset.k !== String(k)) { v.dataset.k = k; v.src = P[k].f; v.removeAttribute('poster'); } };
  const icons = () => { const on = !vs[n].paused; pp.setAttribute('aria-label', on ? 'Pause' : 'Play'); pp.innerHTML = on ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>'; };
  const wake = () => { room.classList.remove('still'); clearTimeout(rest); if (!vs[n].paused) rest = setTimeout(() => room.classList.add('still'), 2600); };
  const show = (k, t = 0, go = true) => {
    const v = vs[n]; i = k; load(v, k); if (!v.readyState) v.poster = P[k].p; vs[1 - n].pause(); vs.forEach((x) => x.classList.toggle('on', x === v));
    const set = () => { try { v.currentTime = t; } catch {} }; if (v.readyState) set(); else if (t) v.addEventListener('loadedmetadata', set, { once: true });
    part.textContent = P[k].t; room.style.setProperty('--still', `url(${new URL(P[k].p, d.baseURI)})`); last.hidden = true;
    if (go) v.play().catch(() => { icons(); wake(); }); icons(); wake();
  };
  const next = () => { seen.add(i); now = P[i].a + P[i].s; keep(); lights(); if (i === P.length - 1) { now = 0; keep(); count('Movie seen to the end'); room.classList.remove('still'); last.hidden = false; $('.b', last).focus({ preventScroll: true }); return; } const k = i + 1; n = 1 - n; load(vs[n], k); show(k); vs[1 - n].preload = 'none'; };
  const seek = (t) => { t = Math.max(0, Math.min(ALL - .5, t)); let k = P.length - 1; while (k && P[k].a > t) k--; if (k === i && vs[n].dataset.k === String(k)) { vs[n].currentTime = t - P[k].a; last.hidden = true; } else show(k, t - P[k].a); };
  const open = (t, b) => { from = b; d.documentElement.style.overflow = 'hidden'; room.showModal(); let k = P.length - 1; while (k && P[k].a > t) k--; show(k, t - P[k].a); if (k < P.length - 1) { load(vs[1 - n], k + 1); vs[1 - n].load(); } count('Movie: ' + P[k].t); };
  vs.forEach((v) => {
    v.addEventListener('timeupdate', () => { if (v !== vs[n]) return; now = P[i].a + v.currentTime; bar.value = now; bar.style.setProperty('--f', now / ALL * 100 + '%'); bar.setAttribute('aria-valuetext', mmss(now) + ' of ' + mmss(ALL) + ', ' + P[i].t); clock.textContent = mmss(now) + ' / ' + mmss(ALL); if (P[i].s - v.currentTime < 15 && i < P.length - 1) { const w = vs[1 - n]; load(w, i + 1); if (w.preload !== 'auto') { w.preload = 'auto'; w.load(); } } });
    v.addEventListener('ended', () => v === vs[n] && next()); ['play', 'pause'].forEach((e) => v.addEventListener(e, () => { if (v === vs[n]) { icons(); wake(); } }));
  });
  const toggle = () => { const v = vs[n]; v.paused ? v.play().catch(() => {}) : v.pause(); };
  play.onclick = () => open(now, play); houses.forEach((h, k) => { h.onclick = () => open(P[k].a, h); });
  pp.onclick = toggle; bar.max = ALL; bar.oninput = () => { seek(+bar.value); wake(); };
  $('.nd-x', room).onclick = () => room.close();
  room.addEventListener('close', () => { vs.forEach((v) => v.pause()); if (d.fullscreenElement) d.exitFullscreen(); if (!last.hidden) now = 0; keep(); lights(); d.documentElement.style.overflow = ''; clearTimeout(rest); from?.focus({ preventScroll: true }); });
  room.addEventListener('pointermove', wake); room.addEventListener('click', (e) => { if (e.target === room || e.target.tagName === 'VIDEO') { if (room.classList.contains('still')) wake(); else toggle(); } });
  room.addEventListener('keydown', (e) => { wake(); if (e.target === bar) return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); toggle(); } if (e.key === 'ArrowRight') seek(now + 10); if (e.key === 'ArrowLeft') seek(now - 10); });
  $('[data-do=again]', last).onclick = () => { n = 0; show(0); };
  d.addEventListener('click', async (e) => { const b = e.target.closest?.('[data-nd-send]'); if (!b) return; const link = 'https://howtoprayforthesickandexpectamiracle.com/watch/the-full-movie?utm_source=sent-film', say = M.say, out = b.closest('.nd-end,.nd-last').querySelector('[role=status]'); count('Movie sent'); try { if (navigator.share) return await navigator.share({ title: M.title, text: say, url: link }); await navigator.clipboard.writeText(say + ' ' + link); out.textContent = 'The words and the link are copied. Paste them into a message.'; } catch (x) { if (x.name !== 'AbortError') out.textContent = 'Copy this link: ' + link; } });
  lights();
})();
