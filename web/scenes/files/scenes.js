/* The scroll moves the light. Nothing here for people who asked for less motion: they read the verse on one still picture. */
{
const s = document.querySelector('[data-iw]');
if (s && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const I = s.querySelector('.iw-in'), q = (c) => s.querySelector(c), A = q('.iw-a'), B = q('.iw-b'), C = q('.iw-c'), D = q('.iw-d');
  const r = (p, a, b) => { const x = Math.min(1, Math.max(0, (p - a) / (b - a))); return x * x * (3 - 2 * x); }, hill = (p, a, b, c, d) => r(p, a, b) * (1 - r(p, c, d));
  let goal = 0, now = -1, on = false, said = false; const big = parseFloat(getComputedStyle(document.documentElement).fontSize) > 24;
  const draw = (p) => { const S = I.style, day = r(p, .74, .92), stand = r(p, .86, .95), come = r(p, .2, .56);
    A.style.setProperty('--o', hill(p, -1, -.5, .2, .27)); B.style.setProperty('--o', hill(p, .29, .36, .5, .57)); C.style.setProperty('--o', hill(p, .59, .65, .75, .8)); D.style.setProperty('--o', r(p, .87, .93)); S.setProperty("--co", r(p, .9, .97));
    S.setProperty('--day', day); S.setProperty('--lx', `${(1 - come) * 62}vw`); S.setProperty('--lo', .25 + .75 * r(p, .16, .4)); S.setProperty('--ls', .55 + come * .35 + r(p, .56, .72) * .5); S.setProperty('--k', 1 - stand); S.setProperty('--s', stand);
    if (p > .62 && !said) { said = true; window.va?.('event', { name: 'I am willing: the light came' }); } };
  const step = () => { if (!on) return; now += (goal - now) * .14; if (Math.abs(goal - now) < .0004) now = goal; draw(now); if (now !== goal) requestAnimationFrame(step); else on = false; };
  const read = () => { const b = s.getBoundingClientRect(), l = b.height - I.offsetHeight; if (b.top > innerHeight * 1.5 || b.bottom < -innerHeight) return; goal = Math.min(1, Math.max(0, -b.top / l)); if (now < 0) now = goal; if (!on) { on = true; requestAnimationFrame(step); } };
  if (!big && innerHeight > 420) { s.classList.add('on'); draw(0); addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read(); }
}
}
