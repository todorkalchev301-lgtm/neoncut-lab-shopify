/* Sample videos: play muted while on screen and pause off screen, with no buttons on the picture (Dec 2026).
   A tap on a video with a voiceover turns the sound on and starts it from the top, so the voiceover is heard from
   its first line. A second tap mutes it. A tap on a silent video pauses or plays it.
   Reduced-motion visitors see the first frame until they tap. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const init = (fig) => {
    if (fig.dataset.ncReady) return;
    const v = fig.querySelector('video');
    if (!v) return;
    fig.dataset.ncReady = '1';
    const voice = fig.hasAttribute('data-nc-voice');
    const hint = fig.querySelector('.nc-sample__hint');
    const frame = fig.querySelector('.nc-sample__frame') || fig;
    let held = reduce.matches;
    v.muted = true;
    v.controls = false;
    v.playsInline = true;
    const play = () => {
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    };
    const sync = () => {
      fig.classList.toggle('is-playing', !v.paused);
      fig.classList.toggle('is-audible', !v.muted);
      if (hint) hint.textContent = v.muted ? hint.dataset.on : hint.dataset.off;
    };
    v.addEventListener('play', sync);
    v.addEventListener('pause', sync);
    v.addEventListener('volumechange', sync);
    frame.addEventListener('click', () => {
      if (voice) {
        if (v.muted) {
          v.muted = false;
          held = false;
          try { v.currentTime = 0; } catch (err) { /* not seekable yet */ }
          play();
        } else {
          v.muted = true;
        }
      } else if (v.paused) {
        held = false;
        play();
      } else {
        held = true;
        v.pause();
      }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio >= 0.35) {
            if (!held) play();
          } else if (!v.paused) {
            v.pause();
          }
        });
      }, { threshold: [0, 0.35] }).observe(fig);
    } else if (!held) {
      play();
    }
    sync();
  };
  const run = () => document.querySelectorAll('[data-nc-sample]').forEach((f) => init(f));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  document.addEventListener('shopify:section:load', run);
})();
