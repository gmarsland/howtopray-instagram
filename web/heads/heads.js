// /christmas: the light of the star runs from window to window, once. With motion off or data saving on, the picture stays as it is.
(() => {
  const sky = document.querySelector('.xm .sky');
  const net = navigator.connection;
  if (!sky || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches || (net && net.saveData)) return;
  const start = () => {
    const film = document.createElement('video');
    film.muted = true; film.playsInline = true; film.preload = 'auto';
    film.setAttribute('muted', ''); film.setAttribute('playsinline', ''); film.setAttribute('aria-hidden', 'true');
    film.disablePictureInPicture = true;
    film.src = '/films/heads-v1/christmas-v1' + (sky.offsetWidth * Math.min(devicePixelRatio || 1, 2) > 800 ? '' : 's') + '.mp4';
    film.addEventListener('playing', () => film.classList.add('on'), { once: true });
    film.addEventListener('error', () => film.remove());
    sky.append(film);
    const go = film.play();
    if (go) go.catch(() => film.remove());
  };
  const eye = new IntersectionObserver((seen) => { if (seen.some((s) => s.isIntersecting)) { eye.disconnect(); setTimeout(start, 500); } }, { threshold: 0.6 });
  const watch = () => eye.observe(sky);
  if (document.readyState === 'complete') watch(); else addEventListener('load', watch, { once: true });
})();
