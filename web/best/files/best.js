/* The lights that wait for somebody: "Yes, I prayed for someone" lights the window, and "Send the prayer" lights the next one. */
{
const on = (press, light, then = []) => document.querySelector(press)?.addEventListener('click', () => { document.querySelector(light)?.classList.add('on'); then.forEach((x, i) => setTimeout(() => document.querySelector(x)?.classList.add('on'), 1100 + i * 800)); }, { capture: true });
on('.b-asked [data-prayed]', '.b-asked .s-their', ['.b-asked .b-n1', '.b-asked .b-n2']);
on('.wr-tell [data-tell]', '.wr-tell .s-w');
const w = document.querySelector('.wr-tell .s-w video');
if (w && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) new IntersectionObserver(([e]) => { if (!e.isIntersecting) return w.pause(); if (!w.src) { w.src = '/films/front-v3/w/' + w.closest('.s-w').dataset.id + '.mp4'; w.addEventListener('playing', () => w.classList.add('go'), { once: true }); } w.play().catch(() => {}); }).observe(w);
}
