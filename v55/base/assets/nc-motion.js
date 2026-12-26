/* NEONCUT LAB — motion layer (v2).
   Page to page: a two-layer curtain (red, then ink with the shop name) wipes up over the page; the next page
   opens from under it. The reveal on the new page is pure CSS (flag set in snippets/nc-motion-head.liquid), so a
   page can never stay covered if this file fails to load.
   On the page: sections with their own colour grow from a rounded card to full width as they scroll in,
   headings rise word by word, content fades up in sequence, numbers count up, a progress line tracks the scroll,
   hero cards drift at different speeds, the process line fills, the ribbon speeds up with the scroll
   and crossed ribbons swing apart.
   Pointer tilt on 3D artwork; video loops play only on screen.
   Under prefers-reduced-motion nothing slides: pages cross-fade and content fades in place.
   In the theme editor everything runs except the page curtain, and re-runs when a section is reloaded. */
(() => {
  const html = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const design = html.classList.contains('shopify-design-mode') || Boolean(window.Shopify && window.Shopify.designMode);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const main = () => document.getElementById('MainContent') || document.querySelector('main') || document.body;

  /* ---------- Page curtain ---------- */
  const LEAVE_MS = reduce ? 240 : 470;
  const SKIP_PATH = /^\/(checkouts?|account|apps|tools|admin)(\/|$)/;
  const target = (a) => {
    if (!a || a.hasAttribute('download') || a.closest('[data-no-curtain]')) return null;
    if (a.target && a.target !== '_self') return null;
    const raw = a.getAttribute('href');
    if (!raw || raw.charAt(0) === '#' || /^(mailto|tel|sms|javascript):/i.test(raw)) return null;
    let url;
    try { url = new URL(a.href, location.href); } catch (_) { return null; }
    if (url.origin !== location.origin || SKIP_PATH.test(url.pathname)) return null;
    if (url.pathname === location.pathname && url.search === location.search) return null; /* same page: anchors scroll */
    return url;
  };

  const curtain = () => {
    if (design) return;
    let leaving = false;
    /* Links open at once (Dec 2026): no curtain and no wait. The browser's view transition cross-fades the pages. */
    /* Back/forward cache restores the covered page: open it again. */
    window.addEventListener('pageshow', (e) => {
      if (!e.persisted) return;
      leaving = false;
      html.classList.remove('nc-cout', 'nc-cin');
    });
    /* Warm the next page while the pointer is on its link, so it is ready when the curtain lifts. */
    const done = new Set();
    const warm = (e) => {
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
      const url = target(a);
      if (!url || done.has(url.href) || done.size > 24) return;
      done.add(url.href);
      const l = document.createElement('link');
      l.rel = 'prefetch';
      l.href = url.href;
      document.head.appendChild(l);
    };
    document.addEventListener('pointerover', warm, { passive: true });
    document.addEventListener('touchstart', warm, { passive: true });
  };

  /* ---------- Headings rise word by word ---------- */
  const splitWords = (el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          if (!n.textContent.trim()) return;
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span');
            w.className = 'nc-w';
            const i = document.createElement('span');
            i.className = 'nc-w__i';
            i.textContent = part;
            w.appendChild(i);
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('nc-w')) {
          walk(n);
        }
      });
    };
    walk(el);
    el.querySelectorAll('.nc-w__i').forEach((s, k) => s.style.setProperty('--nc-wi', Math.min(k, 14)));
    el.classList.add('nc-split');
  };

  /* ---------- Reveals: below-the-fold content fades up in sequence ---------- */
  const REVEAL = [
    '.nc-head .nc-lead', '.nc-fact', '.nc-index > li', '.nc-step', '.nc-items > li', '.nc-coupon', '.nc-table-wrap',
    '.nc-faq__side .nc-lead', '.nc-faq__list > *', '.nc-cta__side', '.nc-incl__item', '.nc-howwe',
    '.nc-more > li', '[data-nc-reveal]'
  ].join(',');

  /* Run work in idle time (with a fallback), so it stays off the first paint. */
  const idle = (fn) => (window.requestIdleCallback
    ? window.requestIdleCallback(fn, { timeout: 700 })
    : window.setTimeout(() => fn({ didTimeout: true, timeRemaining: () => 0 }), 80));
  /* Write a custom property only when its value changes: no style work for sections that did not move. */
  const setVar = (el, k, v) => {
    const c = el.ncVars || (el.ncVars = {});
    if (c[k] === v) return;
    c[k] = v;
    el.style.setProperty(k, v);
  };

  const reveals = (root = main()) => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    /* Read every position in one pass, then write: one layout instead of one per element. */
    const heads = reduce ? [] : [...root.querySelectorAll('h2')].filter((h) => !h.classList.contains('nc-split') && !h.closest('.nc-marquee, details, [data-no-split], .shopify-policy__container, .rte'));
    const lines = [...root.querySelectorAll('.nc-head')];
    const items = [...root.querySelectorAll(REVEAL)].filter((el) => !el.classList.contains('nc-pre'));
    const fold = window.innerHeight * 0.92;
    const low = new Set([...heads, ...lines, ...items].filter((el) => el.getBoundingClientRect().top > fold));

    lines.forEach((h) => { if (low.has(h)) { h.classList.add('nc-line'); io.observe(h); } });
    const order = new Map();
    items.forEach((el) => {
      if (!low.has(el)) return;
      const i = order.get(el.parentElement) || 0;
      order.set(el.parentElement, i + 1);
      el.style.setProperty('--nc-delay', `${Math.min(i, 6) * 80}ms`);
      el.classList.add('nc-pre');
      io.observe(el);
    });

    /* Splitting headings into words is the costly part: a few at a time, in idle time. */
    const queue = heads.filter((h) => low.has(h));
    const work = (deadline) => {
      do {
        const h = queue.shift();
        if (h && !h.classList.contains('nc-split')) { splitWords(h); io.observe(h); }
      } while (queue.length && deadline.timeRemaining() > 6);
      if (queue.length) idle(work);
    };
    if (queue.length) idle(work);
  };

  /* ---------- Numbers count up when they come into view ---------- */
  const counters = (root = main()) => {
    if (reduce || !('IntersectionObserver' in window)) return;
    const els = root.querySelectorAll('.nc-fact__value, .nc-coupon__big, [data-nc-count]');
    if (!els.length) return;
    const run = (el) => {
      const text = el.textContent;
      const parts = text.split(/(\d+)/);
      if (parts.length < 2) return;
      const t0 = performance.now();
      const dur = 1400;
      const tick = (now) => {
        const k = clamp((now - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        el.textContent = parts.map((p) => (/^\d+$/.test(p) ? String(Math.round(Number(p) * e)) : p)).join('');
        if (k < 1) requestAnimationFrame(tick);
        else el.textContent = text;
      };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      window.setTimeout(() => run(en.target), html.classList.contains('nc-cin') ? 700 : 250);
    }), { threshold: 0.6 });
    els.forEach((el) => io.observe(el));
  };

  /* ---------- Ribbon: steady drift, faster while the page scrolls, slow under the pointer ---------- */
  let marquees = [];
  let wakeLoop = () => {};
  const setupMarquees = () => {
    marquees = marquees.filter((m) => m.track.isConnected);
    document.querySelectorAll('[data-nc-marquee]').forEach((track) => {
      if (marquees.some((m) => m.track === track)) return;
      const m = { track, x: 0, w: 0, v: 0, k: 0, on: true, hover: false, dir: track.dataset.ncDirection === 'right' ? 1 : -1, base: parseFloat(track.dataset.ncSpeed) || 40 };
      m.v = m.base;
      /* Layout width plus the gap: unlike getBoundingClientRect, not changed by the tilt and skew of the band. */
      const measure = () => { const first = track.firstElementChild; m.w = first ? (parseFloat(getComputedStyle(first).width) || 0) + (parseFloat(getComputedStyle(track).columnGap) || 0) : 0; };
      measure();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); wakeLoop(); });
      window.addEventListener('resize', measure, { passive: true });
      if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { m.on = en.isIntersecting; if (m.on) wakeLoop(); }).observe(track);
      track.addEventListener('pointerenter', () => { m.hover = true; });
      track.addEventListener('pointerleave', () => { m.hover = false; });
      track.addEventListener('focusin', () => { m.hover = true; });
      track.addEventListener('focusout', () => { m.hover = false; });
      marquees.push(m);
    });
  };

  /* ---------- One frame loop for everything that follows the scroll ---------- */
  let flows = [];
  let steps = [];
  let cards = [];
  let crossers = [];
  let dirty = true;
  const collect = (first) => {
    if (reduce) return;
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    flows = !fine ? [] : [...main().querySelectorAll('.nc-section')].filter((s) => {
      if (s.classList.contains('nc-flow')) return true;
      if (first && s.getBoundingClientRect().top < window.innerHeight) return false; /* on screen at load: never snap into a card */
      const bg = getComputedStyle(s).backgroundColor;
      return bg && bg !== bodyBg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent';
    });
    flows.forEach((s) => s.classList.add('nc-flow'));
    steps = [...main().querySelectorAll('.nc-steps')];
    cards = [...main().querySelectorAll('.nc-reel__item')];
    crossers = [...main().querySelectorAll('.nc-marquee--crossed')];
    setupMarquees();
    wakeLoop();
    dirty = true;
  };

  const scrollFx = () => {
    const bar = document.createElement('div');
    bar.className = 'nc-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    collect(true);

    let lastY = window.scrollY;
    let vel = 0;
    let last = performance.now();
    window.addEventListener('scroll', () => { dirty = true; wakeLoop(); }, { passive: true });
    window.addEventListener('resize', () => { dirty = true; wakeLoop(); }, { passive: true });
    window.addEventListener('pageshow', () => { dirty = true; wakeLoop(); });

    const frame = (now) => {
      const dt = clamp((now - last) / 1000, 0, 0.064); /* the first frame's timestamp can precede setup */
      last = now;
      const y = window.scrollY;
      const vh = window.innerHeight;
      vel += ((y - lastY) / Math.max(dt, 0.001) - vel) * 0.12;
      lastY = y;

      if (dirty) {
        dirty = false;
        /* Reads first, writes after: no forced layout inside the frame. */
        const max = document.documentElement.scrollHeight - vh;
        const fr = flows.map((s) => s.getBoundingClientRect().top);
        const sr = steps.map((s) => s.getBoundingClientRect());
        const xr = fine ? crossers.map((s) => s.getBoundingClientRect()) : [];
        bar.style.transform = `scaleX(${max > 0 ? clamp(y / max).toFixed(4) : 0})`;
        flows.forEach((s, i) => setVar(s, '--nc-p', clamp((vh - fr[i]) / (vh * 0.65)).toFixed(3)));
        steps.forEach((s, i) => setVar(s, '--nc-q', clamp((vh * 0.85 - sr[i].top) / (sr[i].height + vh * 0.35)).toFixed(2)));
        if (fine && y < vh * 1.3) cards.forEach((c, i) => { c.style.translate = `0 ${(-y * (0.03 + i * 0.05)).toFixed(1)}px`; });
        if (fine) crossers.forEach((s, i) => {
          const r = xr[i];
          if (r.bottom < -vh || r.top > vh * 2) return;
          setVar(s, '--nc-tw', `${((clamp((vh - r.top) / (vh + r.height)) - 0.5) * 4).toFixed(2)}deg`);
        });
      }

      /* A link was followed (any link, either ribbon): both ribbons come to rest while the curtain closes. */
      const stop = html.classList.contains('nc-cout');
      marquees.forEach((m) => {
        if (!m.on || !m.w) return;
        /* Ease towards the wanted speed: slower under the pointer, a little faster while the page scrolls, still once a link is followed. */
        const want = stop ? 0 : m.hover ? m.base * 0.25 : m.base + Math.min(600, Math.abs(vel)) * 0.1;
        m.v += (want - m.v) * Math.min(1, dt * (stop ? 10 : 3));
        m.x += m.dir * m.v * dt;
        if (m.x <= -m.w) m.x += m.w;
        if (m.x > 0) m.x -= m.w;
        m.track.style.transform = `translate3d(${m.x.toFixed(2)}px,0,0)`;
        m.k += (clamp(-vel / 300, -4, 4) - m.k) * Math.min(1, dt * 6);
        if (fine) setVar(m.track, '--nc-skew', `${m.k.toFixed(1)}deg`);
      });
      /* Sleep when nothing moves: no visible ribbon and no scrolling. Scroll, resize or a ribbon coming into view wakes it. */
      if (Math.abs(vel) > 1 || marquees.some((m) => m.on && m.w)) requestAnimationFrame(frame);
      else running = false;
    };
    let running = true;
    wakeLoop = () => { if (running) return; running = true; last = performance.now(); lastY = window.scrollY; requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
  };

  /* ---------- Pointer tilt for 3D artwork ---------- */
  const tilt = () => {
    if (reduce || !fine) return;
    document.querySelectorAll('[data-nc-tilt]').forEach((el) => {
      const max = parseFloat(el.dataset.ncTilt) || 8;
      let raf = 0;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          el.style.setProperty('--nc-rx', `${(-y * max).toFixed(2)}deg`);
          el.style.setProperty('--nc-ry', `${(x * max).toFixed(2)}deg`);
          el.classList.add('is-tilting');
        });
      });
      el.addEventListener('pointerleave', () => {
        cancelAnimationFrame(raf);
        el.style.setProperty('--nc-rx', '0deg');
        el.style.setProperty('--nc-ry', '0deg');
        el.classList.remove('is-tilting');
      });
    });
  };

  /* ---------- Buttons lean toward the pointer ---------- */
  const magnetic = () => {
    if (reduce || !fine) return;
    document.querySelectorAll('.nc-btn').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--nc-mx', `${(((e.clientX - r.left) / r.width) - 0.5) * 8}px`);
        b.style.setProperty('--nc-my', `${(((e.clientY - r.top) / r.height) - 0.5) * 6}px`);
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--nc-mx', '0px'); b.style.setProperty('--nc-my', '0px'); });
    });
  };

  /* ---------- Loops play only while on screen ----------
     Dec 2026, owner's call: no pause buttons on the picture. A tap on a loop that is not inside a link pauses or
     plays it, and under reduced motion loops wait on their first frame until tapped. */
  const loops = () => {
    const vids = document.querySelectorAll('.nc-reel__frame video, .nc-svc-hero__art video, video[data-nc-loop], [data-nc-loop] video');
    if (!vids.length) return;
    vids.forEach((v) => {
      v.muted = true;
      v.playsInline = true;
      if (v.ncTap || v.controls || v.closest('a')) return;
      v.ncTap = true;
      v.addEventListener('click', () => {
        if (v.paused) {
          v.ncHeld = false;
          const p = v.play();
          if (p && p.catch) p.catch(() => {});
        } else {
          v.ncHeld = true;
          v.pause();
        }
      });
    });
    if (reduce) {
      vids.forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });
      return;
    }
    if (!('IntersectionObserver' in window)) return;
    const start = (v) => {
      if (v.ncHeld || !v.ncVis) return;
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    };
    let ready = document.readyState === 'complete';
    if (!ready) addEventListener('load', () => setTimeout(() => { ready = true; vids.forEach(start); }, 1200), { once: true });
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      const v = en.target;
      v.ncVis = en.isIntersecting;
      if (!en.isIntersecting) {
        v.pause();
      } else if (ready || !v.hasAttribute('data-nc-lazy')) {
        start(v);
      }
    }), { threshold: 0.2 });
    vids.forEach((v) => io.observe(v));
  };

  const init = () => {
    curtain();
    loops();
    reveals();
    counters();
    /* Scroll effects and pointer extras start in idle time, after the first paint. */
    idle(() => { scrollFx(); tilt(); magnetic(); });
    if (design) {
      /* The editor swaps a section's markup when a setting changes: pick up the new markup. */
      document.addEventListener('shopify:section:load', (e) => {
        const root = e.target instanceof Element ? e.target : main();
        reveals(root);
        counters(root);
        collect(false);
      });
      document.addEventListener('shopify:section:unload', () => window.setTimeout(() => collect(false), 0));
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
