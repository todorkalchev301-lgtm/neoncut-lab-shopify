/* NEONCUT LAB: header menus.
   1. Services mega menu: the row under the pointer (or keyboard focus) gets the red marker and its sample video
      plays on the stage. Posters and videos load only once the menu has been opened.
   2. Mobile drawer: an animated close for a second tap, and a shut menu after the back button. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  function bootMegaMenu(mm) {
    if (mm.ncBooted) return;
    mm.ncBooted = true;

    const item = mm.closest('.menu-list__list-item');
    const trigger = item ? item.querySelector(':scope > [aria-expanded]') : null;
    const rows = mm.querySelector('.nc-mm__rows');
    const stage = mm.querySelector('.nc-mm__stage');
    const links = Array.from(mm.querySelectorAll('[data-nc-mm-link]'));
    const slides = Array.from(mm.querySelectorAll('[data-nc-mm-slide]'));
    let active = -1;
    let hydrated = false;

    const hydrate = () => {
      if (hydrated) return;
      hydrated = true;
      mm.querySelectorAll('img[data-src]').forEach((img) => {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      });
    };

    const canPlay = () => !reduce.matches && !saveData && stage && stage.offsetParent !== null;

    const moveBar = (link) => {
      if (!rows || !link) return;
      let y = 0;
      let el = link;
      while (el && el !== rows) {
        y += el.offsetTop;
        el = el.offsetParent;
      }
      rows.style.setProperty('--y', `${y}px`);
      rows.style.setProperty('--h', `${link.offsetHeight}px`);
      rows.classList.add('has-active');
    };

    const activate = (index) => {
      if (index === active || !links[index]) return;
      active = index;
      links.forEach((a, i) => a.classList.toggle('is-active', i === index));
      moveBar(links[index]);
      if (stage) stage.style.setProperty('--p', '0');
      slides.forEach((slide, i) => {
        const on = i === index;
        slide.classList.toggle('is-active', on);
        const video = slide.querySelector('video');
        if (!video) return;
        if (on && canPlay()) {
          if (!video.getAttribute('src') && video.dataset.src) video.src = video.dataset.src;
          try { video.currentTime = 0; } catch (e) { /* not seekable yet */ }
          const playing = video.play();
          if (playing && playing.catch) playing.catch(() => {});
        } else {
          video.pause();
        }
      });
    };

    const stop = () => {
      slides.forEach((slide) => {
        const video = slide.querySelector('video');
        if (video) video.pause();
      });
      links.forEach((a) => a.classList.remove('is-active'));
      if (rows) rows.classList.remove('has-active');
      active = -1;
    };

    slides.forEach((slide) => {
      const video = slide.querySelector('video');
      if (!video) return;
      video.addEventListener('playing', () => slide.classList.add('is-playing'));
      video.addEventListener('error', () => {
        const fallback = video.dataset.fallback;
        if (!fallback || video.getAttribute('src') === fallback) return;
        video.src = fallback;
        if (slide.classList.contains('is-active') && canPlay()) {
          const playing = video.play();
          if (playing && playing.catch) playing.catch(() => {});
        }
      });
      video.addEventListener('timeupdate', () => {
        if (stage && video.duration && slide.classList.contains('is-active')) {
          stage.style.setProperty('--p', (video.currentTime / video.duration).toFixed(3));
        }
      });
    });

    links.forEach((a, i) => {
      a.addEventListener('pointerenter', () => activate(i));
      a.addEventListener('focus', () => activate(i));
    });

    const sync = () => {
      const open = trigger && trigger.getAttribute('aria-expanded') === 'true';
      if (!open) {
        stop();
        return;
      }
      hydrate();
      if (active === -1) {
        const current = links.findIndex((a) => a.getAttribute('aria-current') === 'page');
        requestAnimationFrame(() => activate(current > -1 ? current : 0));
      }
    };

    if (trigger) new MutationObserver(sync).observe(trigger, { attributes: true, attributeFilter: ['aria-expanded'] });
    sync();
  }

  const bootFrom = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const item = target.closest('.menu-list__list-item');
    const mm = item ? item.querySelector('[data-nc-mm]') : null;
    if (mm) bootMegaMenu(mm);
  };
  document.addEventListener('pointerover', bootFrom, { passive: true });
  document.addEventListener('focusin', bootFrom);

  /* Mobile drawer.
     A second tap on the menu button while the panel was still sliding in let the browser shut the menu in a single
     frame. That tap now goes to the theme's animated close only. */
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const summary = target.closest('.nc-drawer summary');
      const details = summary ? summary.parentElement : null;
      if (!details || !details.matches('details.menu-drawer-container')) return;
      if (details.open) event.preventDefault();
    },
    true
  );

  /* Back and forward: the browser can bring a page back with the menu still open. Shut it at once, unanimated. */
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    const html = document.documentElement;
    document.querySelectorAll('.nc-drawer').forEach((drawer) => {
      const details = drawer.querySelector('details.menu-drawer-container[open]');
      if (!details) return;
      html.classList.add('nc-dr-instant');
      if (typeof drawer.close === 'function') {
        drawer.close();
      } else {
        details.classList.remove('menu-open');
        details.removeAttribute('open');
      }
      requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('nc-dr-instant')));
    });
  });
})();
