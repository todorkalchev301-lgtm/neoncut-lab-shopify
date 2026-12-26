/* Sample work strip: arrow buttons scroll the strip; videos play muted only while mostly on screen.
   Reduced-motion visitors see the still frame and nothing moves on its own. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const init = (root) => {
    if (root.dataset.ncReady) return;
    root.dataset.ncReady = '1';
    const track = root.querySelector('.nc-show__track');
    const nav = root.querySelector('[data-show-nav]');
    if (!track) return;
    const btns = nav ? [...nav.querySelectorAll('.nc-show__arrow')] : [];
    const update = () => {
      const max = track.scrollWidth - track.clientWidth - 2;
      if (nav) nav.hidden = max <= 0;
      if (btns.length === 2) {
        btns[0].disabled = track.scrollLeft <= 2;
        btns[1].disabled = track.scrollLeft >= max;
      }
    };
    btns.forEach((b) => b.addEventListener('click', () => {
      const step = Math.max(track.clientWidth * 0.75, 260);
      track.scrollBy({ left: step * Number(b.dataset.dir), behavior: reduce ? 'auto' : 'smooth' });
    }));
    let raf = 0;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();
    const vids = [...root.querySelectorAll('video')];
    vids.forEach((v) => { v.muted = true; v.setAttribute('tabindex', '-1'); });
    if (reduce || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting && e.intersectionRatio >= 0.6) {
          const p = v.play();
          if (p && p.catch) p.catch(() => {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { threshold: [0, 0.6] });
    vids.forEach((v) => io.observe(v));
  };
  const run = () => document.querySelectorAll('[data-nc-show]').forEach(init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  document.addEventListener('shopify:section:load', run);
})();
