/* NEONCUT LAB service finder.
   One question at a time on big cards. The answers pick a service (and for websites the option and the look);
   the result shows the match, the bundle deal next to it, then opens the service page after a short countdown
   that the visitor can stop. Nothing is sent anywhere: the answers only build the link. */
(() => {
  const ICONS = {
    site: '<rect x="3" y="4.5" width="18" height="15" rx="1.5"/><path d="M3 8.5h18M6.5 6.5h.01M9 6.5h.01"/>',
    store: '<path d="M4 9h16l-1.2 10.5H5.2z"/><path d="M8.5 9V7.5a3.5 3.5 0 0 1 7 0V9"/>',
    refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4h-4"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.2-4.4"/>',
    play: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M10 9.2v5.6l4.8-2.8z"/>',
    chat: '<path d="M4 5.5h16v10.5H10l-4.5 3.5V16H4z"/><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01"/>',
    clean: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M7 9h10M7 12.5h6"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>'
  };
  const icon = (k) => (ICONS[k] ? `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>` : '');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fill = (s, map) => String(s || '').replace(/\[(\w+)\]/g, (m, k) => (k in map ? map[k] : m));
  const SEEN = 'ncQziSeen';
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* private mode */ } }
  };
  const COUNT = 6;

  const init = (root) => {
    if (root.dataset.ncReady) return;
    const raw = root.querySelector('[data-qz-data]');
    let data;
    try { data = JSON.parse(raw.textContent); } catch (_) { return; }
    root.dataset.ncReady = '1';
    const t = data.t;
    const stage = root.querySelector('[data-qz-stage]');
    const stepEl = root.querySelector('[data-qz-step]');
    const bar = root.querySelector('[data-qz-bar]');
    const backBtn = root.querySelector('[data-qz-back]');
    const restartBtn = root.querySelector('[data-qz-restart]');
    let path = [];
    let total = 3;
    let timer = null;
    let curHalt = null;

    const stop = () => {
      if (timer) { clearInterval(timer); timer = null; }
    };

    const progress = (n, done) => {
      stepEl.textContent = done ? t.result : fill(t.step, { n, t: total });
      bar.style.transform = `scaleX(${done ? 1 : (n - 1) / total})`;
    };

    const swap = (html, focus) => {
      stage.innerHTML = html;
      stage.classList.remove('is-in');
      void stage.offsetWidth;
      stage.classList.add('is-in');
      if (focus) {
        const h = stage.querySelector('[data-qz-focus]');
        if (h) h.focus({ preventScroll: true });
      }
    };

    const ask = (qid, focus) => {
      stop();
      curHalt = null;
      const q = data.q[qid];
      const n = path.length + 1;
      progress(n, false);
      const big = qid === 'start';
      const opts = q.opts.map((o, i) => `
        <li style="--i:${i}"><button type="button" class="nc-qz__opt${o.i ? ' has-icon' : ''}" data-qz-opt="${i}">
          ${o.i ? `<span class="nc-qz__ico">${icon(o.i)}</span>` : ''}
          <span class="nc-qz__txt"><span class="nc-qz__l">${esc(o.l)}</span>${o.h ? `<span class="nc-qz__h">${esc(o.h)}</span>` : ''}</span>
          <span class="nc-qz__go" aria-hidden="true"><svg viewBox="0 0 20 20" width="18" height="18" focusable="false"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        </button></li>`).join('');
      swap(`<h3 class="nc-qz__q" tabindex="-1" data-qz-focus>${esc(q.title)}</h3>
        <ul class="nc-qz__opts${big ? ' nc-qz__opts--grid' : ''}" role="list">${opts}</ul>`, focus);
      backBtn.hidden = path.length === 0;
      restartBtn.hidden = true;
      stage.querySelectorAll('[data-qz-opt]').forEach((b) => {
        b.addEventListener('click', () => {
          const o = q.opts[Number(b.dataset.qzOpt)];
          if (qid === 'start') total = o.n || 3;
          path.push({ qid, o });
          b.classList.add('is-chosen');
          window.setTimeout(() => (o.next ? ask(o.next, true) : result()), 220);
        });
      });
    };

    const pick = () => {
      let to = '';
      let v = 0;
      let d = 0;
      let np = false;
      path.forEach(({ o }) => {
        if (o.to) { to = o.to; v = o.v || 0; }
        if (o.np) np = true;
        if (o.d !== undefined) d = o.d;
      });
      return { to, v, d, np };
    };

    const result = () => {
      stop();
      const r = pick();
      const p = data.p[r.to];
      if (!p) return;
      const variant = p.v[r.v] || p.v[0];
      const params = new URLSearchParams();
      if (p.v.length > 1) params.set('variant', variant.id);
      params.set('nc_q', '1');
      if (r.d === 1) params.set('nc_d', '3d');
      const url = `${p.url}?${params.toString()}`;
      const sub = p.v.length > 1 ? `<span class="nc-qz__rsub">${esc(variant.t)}</span>` : '';
      const price = variant.zero ? `<strong class="nc-qz__free">${esc(variant.price)}</strong>` : `<strong>${esc(variant.price)}</strong>${p.monthly ? ` <span>${esc(t.per_month)}</span>` : ''}`;

      let deal = '';
      const b = p.b && data.b[p.b];
      if (b) {
        const set = b.sets.find((s) => s.mi === r.v && s.d === r.d) || b.sets.find((s) => s.d === r.d) || b.sets[0];
        const hooks = [];
        if (r.d === 1 && set.scene !== set.sceneFull) hooks.push(fill(t.hook_scene, { pay: set.scene, full: set.sceneFull }));
        hooks.push(set.careFree ? fill(t.hook_free, { full: set.careFull }) : fill(t.hook_cheap, { pay: set.care, full: set.careFull }));
        if (set.gFree) hooks.push(t.hook_google);
        deal = `<div class="nc-qz__deal">
          <p class="nc-qz__dt"><span class="nc-rec" aria-hidden="true"></span>${esc(fill(t.deal_title, { name: b.title }))}</p>
          <p class="nc-qz__dp">${esc(fill(t.deal_price, { price: set.price, sep: set.sep }))}</p>
          <ul class="nc-qz__hooks" role="list">${hooks.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
          <a class="nc-qz__dl" href="${esc(b.url)}?variant=${set.id}&amp;nc_q=1">${esc(t.deal_go)} <span aria-hidden="true">→</span></a>
        </div>`;
      } else if (/^(video|social|cinematic|content)/.test(r.to) && r.to !== 'free-first-video' && data.p['free-first-video']) {
        deal = `<div class="nc-qz__deal nc-qz__deal--bonus">
          <p class="nc-qz__dt"><span class="nc-rec" aria-hidden="true"></span>${esc(t.bonus_video)}</p>
          <a class="nc-qz__dl" href="${esc(data.p['free-first-video'].url)}?nc_q=1">${esc(t.bonus_go)} <span aria-hidden="true">→</span></a>
        </div>`;
      }

      progress(total, true);
      swap(`<div class="nc-qz__res">
          <p class="nc-qz__rk">${esc(t.res_kicker)}</p>
          <h3 class="nc-qz__rt" tabindex="-1" data-qz-focus>${esc(p.title)}${sub}</h3>
          <p class="nc-qz__rp">${price}</p>
          <p class="nc-qz__why">${esc(data.why[r.to] || '')}</p>
          ${deal}
          <div class="nc-qz__acts">
            <a class="nc-btn nc-btn--primary nc-qz__open" href="${esc(url)}" data-qz-open>${esc(t.go)} <span aria-hidden="true">→</span></a>
            <button type="button" class="nc-btn nc-btn--ghost nc-btn--sm" data-qz-stay>${esc(t.stay)}</button>
          </div>
          <p class="nc-qz__count" aria-live="polite" data-qz-count></p>
          <span class="nc-qz__timer" aria-hidden="true"><i data-qz-timer></i></span>
        </div>`, true);
      backBtn.hidden = false;
      restartBtn.hidden = false;
      store.set(SEEN, '1');
      document.dispatchEvent(new CustomEvent('nc:quiz-done'));

      const open = stage.querySelector('[data-qz-open]');
      const count = stage.querySelector('[data-qz-count]');
      const tbar = stage.querySelector('[data-qz-timer]');
      const stay = stage.querySelector('[data-qz-stay]');
      let s = COUNT;
      const tick = () => {
        count.textContent = fill(t.opening, { s });
      };
      tick();
      tbar.style.transitionDuration = `${COUNT}s`;
      requestAnimationFrame(() => requestAnimationFrame(() => tbar.classList.add('is-run')));
      timer = setInterval(() => {
        s -= 1;
        if (s <= 0) {
          stop();
          count.textContent = '';
          open.click();
          return;
        }
        tick();
      }, 1000);
      const halt = () => {
        if (!timer) return;
        stop();
        tbar.classList.remove('is-run');
        tbar.classList.add('is-off');
        count.textContent = t.stopped;
        stay.hidden = true;
      };
      curHalt = halt;
      stay.addEventListener('click', halt);
      stage.querySelectorAll('.nc-qz__dl').forEach((a) => a.addEventListener('focus', halt));
    };

    /* The countdown stops when the visitor scrolls away or closes the dialog. */
    root.addEventListener('nc:quiz-halt', () => curHalt && curHalt());
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting && curHalt) curHalt();
      }).observe(root);
    }

    backBtn.addEventListener('click', () => {
      stop();
      const last = path.pop();
      if (!last) return;
      ask(last.qid, true);
    });
    restartBtn.addEventListener('click', () => {
      stop();
      path = [];
      total = 3;
      ask('start', true);
    });
    root.addEventListener('nc:quiz-reset', () => {
      stop();
      path = [];
      total = 3;
      ask('start', false);
    });
    ask('start', false);
  };

  /* Invite card, pill and dialog */
  const invite = () => {
    const wrap = document.querySelector('[data-nc-qzi]');
    if (!wrap || wrap.dataset.ncReady) return;
    wrap.dataset.ncReady = '1';
    const card = wrap.querySelector('[data-qzi-card]');
    const pill = wrap.querySelector('[data-qzi-pill]');
    const inline = document.getElementById('quiz');
    const dlg = document.getElementById('NcQuizDialog');
    let quizVisible = false;
    let cardOpen = false;
    let dlgOpen = false;

    const pillState = () => {
      const show = !cardOpen && !dlgOpen && !quizVisible && window.scrollY > 480 && Boolean(store.get(SEEN));
      pill.hidden = !show;
      requestAnimationFrame(() => pill.classList.toggle('is-in', show));
    };

    const openQuiz = (from) => {
      store.set(SEEN, '1');
      closeCard();
      if (inline) {
        inline.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        const first = inline.querySelector('.nc-qz__opt, [data-qz-focus]');
        window.setTimeout(() => first && first.focus({ preventScroll: true }), 600);
        return;
      }
      if (dlg && typeof dlg.showModal === 'function') {
        const q = dlg.querySelector('[data-nc-quiz]');
        if (q) q.dispatchEvent(new CustomEvent('nc:quiz-reset'));
        dlg.showModal();
        dlgOpen = true;
        document.documentElement.classList.add('nc-qz-lock');
        pillState();
        const f = dlg.querySelector('.nc-qz__opt');
        if (f) f.focus();
        dlg._from = from || null;
      } else {
        window.location.href = (window.Shopify && Shopify.routes && Shopify.routes.root ? Shopify.routes.root : '/') + '#quiz';
      }
    };

    function closeCard() {
      if (!cardOpen) return;
      cardOpen = false;
      card.classList.remove('is-in');
      window.setTimeout(() => { card.hidden = true; pillState(); }, 260);
      store.set(SEEN, '1');
    }

    if (dlg) {
      const close = () => dlg.close();
      dlg.querySelector('[data-qz-close]').addEventListener('click', close);
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) close();
      });
      dlg.addEventListener('close', () => {
        dlgOpen = false;
        document.documentElement.classList.remove('nc-qz-lock');
        const q = dlg.querySelector('[data-nc-quiz]');
        if (q) q.dispatchEvent(new CustomEvent('nc:quiz-halt'));
        pillState();
        if (dlg._from) dlg._from.focus();
      });
    }

    wrap.querySelectorAll('[data-qzi-x]').forEach((b) => b.addEventListener('click', closeCard));
    wrap.querySelector('[data-qzi-start]').addEventListener('click', () => openQuiz(pill));
    pill.addEventListener('click', () => openQuiz(pill));
    document.addEventListener('click', (e) => {
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!a || inline) return;
      const h = a.getAttribute('href') || '';
      if (/#quiz$/.test(h) && dlg) {
        e.preventDefault();
        openQuiz(a);
      }
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && cardOpen) closeCard();
    });

    if (inline && 'IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((en) => { quizVisible = en.isIntersecting; });
        if (quizVisible && cardOpen) closeCard();
        pillState();
      }, { threshold: 0.15 }).observe(inline);
    }
    window.addEventListener('scroll', () => {
      if (!cardOpen) pillState();
    }, { passive: true });

    const cookieOpen = () => {
      const ck = document.querySelector('[data-nc-cookies]');
      return Boolean(ck && !ck.hidden);
    };
    const showCard = () => {
      if (store.get(SEEN) || quizVisible || dlgOpen) { pillState(); return; }
      if (cookieOpen()) { window.setTimeout(showCard, 1500); return; }
      cardOpen = true;
      card.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('is-in')));
      pillState();
    };
    if (!store.get(SEEN) && !/[?&]nc_q=1/.test(location.search)) window.setTimeout(showCard, 5000);
    if (/[?&]nc_q=1/.test(location.search)) store.set(SEEN, '1');
    document.addEventListener('nc:quiz-done', pillState);
    pillState();
  };

  const boot = () => {
    document.querySelectorAll('[data-nc-quiz]').forEach(init);
    invite();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('shopify:section:load', boot);
})();
