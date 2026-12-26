/* NEONCUT LAB Christmas look until the sale ends: light snow over the top of the page and twinkling neon lights.
   The button stops both and the choice is kept. Nothing moves with reduced motion or Save-Data.
   The snow starts after the page has loaded and only draws while the top of the page is on screen. */
(() => {
  const fx = document.querySelector('[data-nc-xmfx]');
  if (!fx) return;
  const end = Number(fx.dataset.end) * 1000;
  if (end && Date.now() >= end) {
    fx.remove();
    document.querySelectorAll('[data-nc-xs]').forEach((el) => el.remove());
    return;
  }
  document.querySelectorAll('[data-nc-xs-days]').forEach((el) => {
    const left = Math.ceil((Number(el.dataset.end) * 1000 - Date.now()) / 86400000);
    el.textContent = left > 1 ? el.dataset.many.replace('[n]', String(left)) : el.dataset.one;
  });
  const btn = fx.querySelector('.nc-xmfx__btn');
  const label = btn ? btn.querySelector('[data-label]') : null;
  const cv = fx.querySelector('.nc-xmfx__snow');
  const KEY = 'nc-xmfx';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  if (reduce || saveData || !cv) {
    fx.classList.add('is-still');
    return;
  }
  const read = () => {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  };
  const write = (v) => {
    try { localStorage.setItem(KEY, v); } catch (e) { /* private mode */ }
  };
  let on = read() !== 'off';
  let ctx = null;
  let w = 0;
  let h = 0;
  let flakes = [];
  let raf = 0;
  let last = 0;
  let visible = true;

  const make = (anywhere) => {
    const star = Math.random() > 0.86;
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -12,
      r: star ? 3.2 + Math.random() * 2.6 : 1 + Math.random() * 2.1,
      star,
      vy: 16 + Math.random() * 26,
      ph: Math.random() * 6.28,
      sw: 6 + Math.random() * 14,
      rot: Math.random() * 1.05,
    };
  };

  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = cv.clientWidth;
    h = cv.clientHeight;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
  };

  const star = (x, y, r, rot) => {
    ctx.beginPath();
    for (let i = 0; i < 3; i += 1) {
      const a = rot + (i * Math.PI) / 3;
      const dx = Math.cos(a) * r;
      const dy = Math.sin(a) * r;
      ctx.moveTo(x - dx, y - dy);
      ctx.lineTo(x + dx, y + dy);
    }
    ctx.strokeStyle = 'rgba(64, 84, 112, 0.32)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  };

  const draw = (t) => {
    raf = 0;
    if (!on || !visible || document.hidden) return;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
    last = t;
    ctx.clearRect(0, 0, w, h);
    const fade = h * 0.72;
    for (let i = 0; i < flakes.length; i += 1) {
      const f = flakes[i];
      f.y += f.vy * dt * (0.6 + f.r / 5);
      f.ph += dt * 0.8;
      if (f.y > h + 10) flakes[i] = make(false);
      const x = f.x + Math.sin(f.ph) * f.sw;
      ctx.globalAlpha = f.y > fade ? Math.max(0, 1 - (f.y - fade) / (h - fade)) : 1;
      if (f.star) {
        star(x, f.y, f.r, f.rot + f.ph * 0.2);
      } else {
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(64, 84, 112, 0.26)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  };

  const start = () => {
    if (!raf && on && visible && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(draw);
    }
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (ctx) ctx.clearRect(0, 0, w, h);
  };
  const sync = () => {
    fx.classList.toggle('is-still', !on);
    if (btn && label) {
      const text = on ? btn.dataset.off : btn.dataset.on;
      label.textContent = text;
      btn.title = text;
    }
    if (on) start();
    else stop();
  };

  const init = () => {
    ctx = cv.getContext('2d');
    if (!ctx) return;
    size();
    flakes = Array.from({ length: w < 750 ? 34 : 70 }, () => make(true));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible) start();
      }).observe(cv);
    }
    let rt = 0;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        const oldW = w;
        size();
        if (Math.abs(oldW - w) > 80) flakes = Array.from({ length: w < 750 ? 34 : 70 }, () => make(true));
      }, 200);
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) start();
    });
    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', () => {
        on = !on;
        write(on ? 'on' : 'off');
        sync();
      });
    }
    sync();
  };

  const go = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(init, { timeout: 2500 });
    else setTimeout(init, 600);
  };
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
})();
