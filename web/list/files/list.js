// A window lights when its part of the street comes into view, and stays lit.
{
const m = document.querySelector('.ls');
if (m && window.IntersectionObserver) { m.classList.add('js'); const o = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { e.target.classList.add('on'); o.unobserve(e.target); } }, { rootMargin: '0px 0px -28% 0px' }); m.querySelectorAll('.ls-g').forEach((g) => o.observe(g)); }
// an address with a part in it, such as /home#book, opens there
const open = () => { const d = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)))?.closest?.('details'); if (d) d.open = true; }; open(); addEventListener('hashchange', open);
}
