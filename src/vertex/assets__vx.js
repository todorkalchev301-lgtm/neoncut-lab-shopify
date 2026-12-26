/* VERTEX concept site by NEONCUT LAB. Plain JS, no dependencies. */
(function () {
  'use strict';
  var d = document, w = window;
  var BG = d.documentElement.lang === 'bg', L = function (e, b) { return BG ? b : e; }, dn = function (s) { return BG ? String(s).replace('.', ',') : s; };
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var fmt = function (n) { return Math.round(n).toLocaleString(BG ? 'bg-BG' : 'en-GB'); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* header: solid after scrolling */
  var hdr = $('[data-hdr]');
  var onScrollFns = [];
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    w.requestAnimationFrame(function () { ticking = false; onScrollFns.forEach(function (f) { f(); }); });
  }
  if (hdr) onScrollFns.push(function () { hdr.classList.toggle('is-solid', w.scrollY > 24); });

  /* mobile menu */
  var mb = $('[data-menu]'), nav = $('#vx-nav');
  if (mb && nav) {
    var setMenu = function (open) {
      mb.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); hdr.classList.toggle('menu-open', open);
      d.documentElement.style.overflow = open ? 'hidden' : '';
    };
    mb.addEventListener('click', function () { setMenu(mb.getAttribute('aria-expanded') !== 'true'); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); mb.focus(); } });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    w.matchMedia('(min-width: 961px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  /* reveal on view */
  $$('.vx-blueprint').forEach(function (svg) {
    $$('path,line,rect,circle,polyline', svg).forEach(function (el) {
      try { el.style.setProperty('--len', Math.ceil(el.getTotalLength()) + 1); } catch (e) {}
    });
  });
  var revealEls = $$('[data-reveal], .vx-lines, .vx-blueprint').filter(function (el) { return !el.closest('.vx-hero'); });
  if ('IntersectionObserver' in w && !RM) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else revealEls.forEach(function (el) { el.classList.add('is-in'); });

  /* counters: count up when they come into view; show the final value at once if the page was scrolled past them */
  var counters = $$('[data-count]');
  if (counters.length && !RM) {
    var finalTxt = function (el) { var to = parseFloat(el.getAttribute('data-count')), dec = +(el.getAttribute('data-dec') || 0); return dec ? dn(to.toFixed(dec)) : fmt(to); };
    var countUp = function (el) {
      var to = parseFloat(el.getAttribute('data-count')), dec = +(el.getAttribute('data-dec') || 0), t0 = performance.now(), dur = 1600;
      (function step(t) {
        var k = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(2, -10 * k);
        el.textContent = k >= 1 ? finalTxt(el) : (dec ? dn((to * e).toFixed(dec)) : fmt(to * e));
        if (k < 1) w.requestAnimationFrame(step);
      })(t0);
    };
    var pend = counters.filter(function (el) { var r = el.getBoundingClientRect(); return r.top > w.innerHeight * 0.9; });
    var checkCounters = function () {
      if (!pend.length) return;
      var vh = w.innerHeight;
      pend = pend.filter(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0) { el.textContent = finalTxt(el); return false; }
        if (r.top < vh * 0.88) { countUp(el); return false; }
        return true;
      });
    };
    pend.forEach(function (el) { el.textContent = '0'; });
    onScrollFns.push(checkCounters);
  }

  /* hero callouts follow the image (object-fit: cover, object-position 62% 50%, scale 1.06) */
  var hero = $('.vx-hero'), callouts = $$('.vx-callout[data-u]');
  function placeCallouts() {
    if (!hero || !callouts.length) return;
    var img = $('.vx-hero__media img', hero); if (!img) return;
    var W = hero.clientWidth, H = hero.clientHeight, iw = img.naturalWidth || 2560, ih = img.naturalHeight || 1280;
    var s = Math.max(W / iw, H / ih) * 1.06, dw = iw * s, dh = ih * s;
    var ox = (W - dw) * 0.62 + (W - W * 1.06) * 0, oy = (H - dh) * 0.5;
    callouts.forEach(function (c) {
      var x = ox + dw * parseFloat(c.dataset.u), y = oy + dh * parseFloat(c.dataset.v);
      var vis = x > W * 0.48 && x < W - 40 && y > 90 && y < H - 160;
      c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.visibility = vis ? 'visible' : 'hidden';
    });
  }
  if (hero) {
    var himg = $('.vx-hero__media img', hero);
    if (himg && !himg.complete) himg.addEventListener('load', placeCallouts);
    placeCallouts(); w.addEventListener('resize', placeCallouts);
  }

  /* custom cursor on project cards (fine pointers only) */
  var cur = $('[data-cursor-el]');
  if (cur && w.matchMedia('(hover: hover) and (pointer: fine)').matches && !RM) {
    d.addEventListener('pointermove', function (e) { cur.style.setProperty('--x', e.clientX + 'px'); cur.style.setProperty('--y', e.clientY + 'px'); }, { passive: true });
    $$('[data-cursor]').forEach(function (a) {
      a.addEventListener('pointerenter', function () { cur.textContent = a.getAttribute('data-cursor'); cur.classList.add('is-on'); });
      a.addEventListener('pointerleave', function () { cur.classList.remove('is-on'); });
    });
  }

  /* project filter with FLIP */
  var filt = $('[data-filter]'), grid = $('[data-grid]');
  if (filt && grid) {
    var cards = $$('.vx-card', grid), out = $('[data-count-out]');
    filt.addEventListener('click', function (e) {
      var b = e.target.closest('[data-f]'); if (!b) return;
      var f = b.getAttribute('data-f');
      $$('[data-f]', filt).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var first = new Map(); cards.forEach(function (c) { if (!c.hidden) first.set(c, c.getBoundingClientRect()); });
      var n = 0;
      cards.forEach(function (c) { var on = f === 'all' || c.getAttribute('data-cat') === f; c.hidden = !on; if (on) n++; c.classList.add('is-in'); });
      if (out) out.textContent = BG ? 'Проекти: ' + n : 'Showing ' + n + (n === 1 ? ' project' : ' projects');
      if (RM) return;
      cards.forEach(function (c) {
        if (c.hidden) return;
        var last = c.getBoundingClientRect(), fr = first.get(c);
        if (fr) {
          var dx = fr.left - last.left, dy = fr.top - last.top;
          if (dx || dy) c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
        } else c.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
      });
    });
  }

  /* before / after */
  $$('[data-ba]').forEach(function (ba) {
    var r = $('input', ba);
    var set = function () { ba.style.setProperty('--pos', r.value + '%'); r.setAttribute('aria-valuetext', r.value + L(' percent after', '% след ремонта')); };
    r.addEventListener('input', set); set();
  });

  /* process timeline progress */
  $$('[data-proc]').forEach(function (p) {
    var fill = $('.vx-proc__fill', p), lis = $$('li', p);
    var upd = function () {
      var r = p.getBoundingClientRect(), vh = w.innerHeight, line = vh * 0.62;
      if (r.bottom < -200 || r.top > vh + 200) return;
      var k = clamp((line - r.top) / r.height, 0, 1);
      fill.style.setProperty('--p', k.toFixed(4));
      lis.forEach(function (li) { li.classList.toggle('is-on', li.getBoundingClientRect().top + 40 < line); });
    };
    onScrollFns.push(upd); upd();
  });

  /* estimator */
  $$('[data-est]').forEach(function (est) {
    var area = $('[data-area]', est), aOut = $('[data-area-out]', est);
    var money = function (v) { var x = v >= 1e6 ? dn((v / 1e6).toFixed(v >= 1e7 ? 1 : 2)) : fmt(v / 1000); return BG ? x + (v >= 1e6 ? ' млн. €' : ' хил. €') : '€' + x + (v >= 1e6 ? 'M' : 'k'); };
    var calc = function () {
      var t = $('input[name=type]:checked', est), m = parseFloat($('input[name=spec]:checked', est).value), A = +area.value;
      var adds = $$('input[name=add]:checked', est), a = adds.reduce(function (s, x) { return s + parseFloat(x.value); }, 0);
      var lo = +t.dataset.lo * m * (1 + a), hi = +t.dataset.hi * m * (1 + a);
      aOut.textContent = fmt(A) + ' m²'; area.setAttribute('aria-valuetext', fmt(A) + L(' square metres', ' квадратни метра'));
      $('[data-out-range]', est).textContent = L('', 'от ') + money(lo * A) + L(' to ', ' до ') + money(hi * A);
      $('[data-out-per]', est).textContent = BG ? 'от ' + fmt(lo) + ' до ' + fmt(hi) + ' € на m²' : '€' + fmt(lo) + ' to €' + fmt(hi) + ' per m²';
      var f = { industrial: 0.75, renovation: 0.85 }[t.value] || 1, mo = Math.round((7 + 1.6 * Math.sqrt(A / 250)) * f + (m > 1.5 ? 2 : 0));
      $('[data-out-time]', est).textContent = L('', 'от ') + mo + L(' to ', ' до ') + (mo + Math.max(2, Math.round(mo * 0.25))) + L(' months', ' месеца');
      var team = Math.round(8 + Math.min(A, 30000) / 130);
      $('[data-out-team]', est).textContent = L('', 'от ') + team + L(' to ', ' до ') + Math.round(team * 1.6) + L(' people', ' души');
      $('[data-out-add]', est).textContent = adds.length ? adds.length + L(' selected, +', ' избрани, +') + Math.round(a * 100) + '%' : L('None', 'Няма');
    };
    est.addEventListener('input', calc); est.addEventListener('change', calc); calc();
  });

  /* demo contact form */
  $$('[data-demo-form]').forEach(function (f) {
    var msg = function (i, bad) { var e = $('[data-err="' + i.name + '"]', f); if (e) e.textContent = bad ? (i.type === 'email' && i.value.trim() ? L('Enter a valid email address.', 'Въведете валиден имейл адрес.') : L('This field is required.', 'Полето е задължително.')) : ''; };
    var clear = function (e) { if (e.target.getAttribute('aria-invalid') === 'true') { e.target.setAttribute('aria-invalid', 'false'); msg(e.target, false); } };
    f.addEventListener('input', clear);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var ok = true;
      $$('[required]', f).forEach(function (i) { var bad = !i.value.trim() || (i.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)); i.setAttribute('aria-invalid', String(bad)); msg(i, bad); if (bad && ok) { i.focus(); ok = false; } });
      if (ok) { var dn = $('[data-done]', f); dn.hidden = false; f.reset(); dn.focus(); }
    });
  });

  /* multi-step quote form (sends nothing) */
  $$('[data-steps]').forEach(function (root) {
    var form = $('[data-steps-form]', root), steps = $$('[data-step]', root), navLis = $$('.vx-steps__nav li', root);
    var bar = $('.vx-progress i', root), back = $('[data-back]', root), next = $('[data-next]', root), cur = 0;
    var labels = BG ? { type: 'Вид проект', stage: 'Етап', location: 'Местоположение', area: 'Разгъната площ', budget: 'Бюджет', start: 'Начало', name: 'Име', company: 'Фирма', email: 'Имейл', phone: 'Телефон', notes: 'Бележки' } : { type: 'Project type', stage: 'Stage', location: 'Location', area: 'Floor area', budget: 'Budget', start: 'Start', name: 'Name', company: 'Company', email: 'Email', phone: 'Phone', notes: 'Notes' };
    var err = function (name, msg) { var e = $('[data-err="' + name + '"]', root); if (e) e.textContent = msg || ''; };
    var validate = function (i) {
      var ok = true, firstBad = null, seen = {};
      $$('[required]', steps[i]).forEach(function (el) {
        if (seen[el.name]) return; seen[el.name] = 1;
        var bad;
        if (el.type === 'radio') bad = !$('input[name="' + el.name + '"]:checked', steps[i]);
        else if (el.type === 'checkbox') bad = !el.checked;
        else if (el.type === 'email') bad = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim());
        else bad = !el.value.trim();
        if (el.type !== 'radio' && el.type !== 'checkbox') el.setAttribute('aria-invalid', String(bad));
        err(el.name, bad ? (el.type === 'email' ? L('Enter a valid email address.', 'Въведете валиден имейл адрес.') : el.type === 'radio' ? L('Choose one option.', 'Изберете една от опциите.') : el.type === 'checkbox' ? L('Please tick the box to continue.', 'Отбележете полето, за да продължите.') : L('This field is required.', 'Полето е задължително.')) : '');
        if (bad) { ok = false; if (!firstBad) firstBad = el; }
      });
      if (firstBad) firstBad.focus();
      return ok;
    };
    var show = function (i) {
      cur = i;
      steps.forEach(function (s, k) { s.hidden = k !== i; });
      navLis.forEach(function (li, k) { if (k === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); li.classList.toggle('is-done', k < i); });
      bar.style.setProperty('--p', ((i + 1) / steps.length).toFixed(3));
      back.hidden = i === 0;
      next.firstChild.nodeValue = i === steps.length - 1 ? L('Send request ', 'Изпратете запитването ') : L('Continue ', 'Продължете ');
      if (i === steps.length - 1) {
        var dl = $('[data-review]', root), fd = new FormData(form); dl.innerHTML = '';
        Object.keys(labels).forEach(function (k) { var v = (fd.get(k) || '').toString().trim(); if (!v) return; var dt = d.createElement('dt'), dd = d.createElement('dd'); dt.textContent = labels[k]; dd.textContent = v; dl.appendChild(dt); dl.appendChild(dd); });
      }
      var lg = $('legend', steps[i]); if (lg) lg.focus({ preventScroll: true });
      var top = root.getBoundingClientRect().top + w.scrollY - 110; if (w.scrollY > top) w.scrollTo({ top: top, behavior: RM ? 'auto' : 'smooth' });
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(cur)) return;
      if (cur < steps.length - 1) return show(cur + 1);
      var name = (new FormData(form).get('name') || '').toString().trim().split(' ')[0];
      form.hidden = true; $('.vx-progress', root).hidden = true;
      navLis.forEach(function (li) { li.classList.add('is-done'); li.removeAttribute('aria-current'); });
      var dn = $('[data-done]', root); $('[data-done-h]', dn).textContent = L('Thank you', 'Благодарим ви') + (name ? ', ' + name : '') + '.'; dn.hidden = false; dn.focus();
    });
    back.addEventListener('click', function () { if (cur > 0) show(cur - 1); });
    /* clear an error as soon as the field is edited (on input, not on blur: clearing on blur moves the buttons under the pointer mid-click) */
    var clearErr = function (e) { if (e.target.name) err(e.target.name, ''); if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false'); };
    form.addEventListener('input', clearErr); form.addEventListener('change', clearErr);
  });

  /* 3D construction stages */
  w.__vxReady = true; /* 18.12.2026: from here taps reach the real handlers */
  $$('[data-stages]').forEach(function (root) {
    var btns = $$('[data-stage]', root), label = $('.vx-stages__label', root), fb = $('[data-fallback]', root);
    var imgs = fb ? $$('img', fb) : [], auto = $('[data-autoplay]', root), reset = $('[data-reset]', root), hint = $('[data-hint]', root);
    var names = btns.map(function (b) { return b.querySelector('strong').textContent; });
    var cur = 0, api = null, timer = null, playing = false, inView = false, ever = false;
    var set = function (i, user) {
      cur = i;
      btns.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
      imgs.forEach(function (im, k) { im.classList.toggle('is-on', k === i); });
      label.innerHTML = '<b>' + L('Stage 0', 'Етап 0') + (i + 1) + '</b> ' + names[i];
      if (api) api.setStage(i);
      if (user) { stop(); }
      else { /* restart the progress bar animation */ var b = btns[i].querySelector('.bar'); if (b) { b.style.display = 'none'; void b.offsetWidth; b.style.display = ''; } }
    };
    var tick = function () { set((cur + 1) % btns.length, false); };
    var start = function () { if (timer || !inView) return; playing = true; ever = true; timer = w.setInterval(tick, 4500); root.classList.remove('is-paused'); auto.setAttribute('aria-pressed', 'true'); auto.textContent = L('Pause tour', 'Пауза'); if (api) api.setAutoRotate(true); };
    var stop = function () { w.clearInterval(timer); timer = null; playing = false; root.classList.add('is-paused'); auto.setAttribute('aria-pressed', 'false'); auto.textContent = ever ? L('Resume tour', 'Продължете демонстрацията') : L('Start tour', 'Стартирайте 3D демонстрацията'); if (api) api.setAutoRotate(false); };
    btns.forEach(function (b, k) { b.addEventListener('click', function () { set(k, true); }); });
    auto.addEventListener('click', function () { if (timer) stop(); else { playing = true; inView = true; if (!api && loaded) root.classList.add('is-loading'); tick(); start(); } });
    reset.addEventListener('click', function () { if (api) api.reset(); });
    set(0, false);
    stop();
    var canWebGL = (function () { try { var c = d.createElement('canvas'); return !!(w.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } })();
    var saveData = navigator.connection && navigator.connection.saveData;
    if (!canWebGL || saveData) { reset.hidden = true; if (hint) hint.textContent = L('Rendered views', 'Рендерирани изгледи'); }
    var loaded = false;
    var load = function () {
      if (loaded || !canWebGL || saveData) return; loaded = true;
      /* load the ES module through a module script: Shopify's asset minifier turns import() into require() in classic scripts */
      var fail = function (e) { root.classList.remove('is-loading'); if (w.console) console.warn('3D view unavailable', e); };
      w.__vx3d = function (mod) {
        Promise.resolve(mod.init($('.vx-stages__view', root), { stage: cur, reducedMotion: RM, autoRotate: playing }))
          .then(function (a) { api = a; root.classList.remove('is-loading'); root.classList.add('has-3d'); api.setStage(cur); api.setAutoRotate(!!timer); }).catch(fail);
      };
      var ms = d.createElement('script'); ms.type = 'module';
      ms.textContent = 'import * as m from ' + JSON.stringify(root.getAttribute('data-module')) + '; window.__vx3d(m);';
      ms.addEventListener('error', fail);
      d.head.appendChild(ms);
    };
    if ('IntersectionObserver' in w) {
      new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          inView = en.isIntersecting;
          if (en.isIntersecting) { load(); if (playing) start(); }
          else { w.clearInterval(timer); timer = null; }
          if (api) api.setActive(en.isIntersecting);
        });
      }, { rootMargin: '300px 0px' }).observe(root);
    } else load();
    /* replay one tap made before this script ran (queued in layout/vertex.liquid) */
    if (w.__vxQ && w.__vxQ.indexOf(auto) > -1) { auto.removeAttribute('aria-busy'); auto.click(); }
  });

  /* gallery: click an image to view it large */
  var zooms = $$('[data-zoom]');
  if (zooms.length) {
    var largest = function (im) {
      var c = (im.getAttribute('srcset') || '').split(',').map(function (x) { return x.trim().split(/\s+/); }).filter(function (x) { return x[0]; });
      c.sort(function (a, b) { return (parseInt(a[1], 10) || 0) - (parseInt(b[1], 10) || 0); });
      return c.length ? c[c.length - 1][0] : (im.currentSrc || im.src);
    };
    var ic = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="' + p + '"/></svg>'; };
    var lb = d.createElement('dialog'); lb.className = 'vx-lb'; lb.setAttribute('aria-label', L('Image viewer', 'Преглед на изображение'));
    lb.innerHTML = '<figure class="vx-lb__fig"><img alt=""><figcaption class="vx-mono"></figcaption></figure>' +
      '<button type="button" class="vx-lb__btn vx-lb__x" aria-label="' + L('Close image viewer', 'Затваряне') + '">' + ic('M6 6l12 12M18 6L6 18') + '</button>' +
      '<button type="button" class="vx-lb__btn vx-lb__prev" aria-label="' + L('Previous image', 'Предишно изображение') + '">' + ic('M15 5l-7 7 7 7') + '</button>' +
      '<button type="button" class="vx-lb__btn vx-lb__next" aria-label="' + L('Next image', 'Следващо изображение') + '">' + ic('M9 5l7 7-7 7') + '</button>' +
      '<p class="vx-lb__n vx-mono" aria-live="polite"></p>';
    d.body.appendChild(lb);
    var lbImg = $('img', lb), lbCap = $('figcaption', lb), lbN = $('.vx-lb__n', lb), at = 0, opener = null;
    if (zooms.length < 2) { $('.vx-lb__prev', lb).hidden = true; $('.vx-lb__next', lb).hidden = true; }
    var showZ = function (i) {
      at = (i + zooms.length) % zooms.length;
      var im = $('img', zooms[at]), fig = zooms[at].closest('figure'), fc = fig && $('figcaption', fig);
      lbImg.src = largest(im); lbImg.alt = im.alt; lbCap.textContent = fc ? fc.textContent : im.alt;
      lbN.textContent = (at + 1) + ' / ' + zooms.length;
    };
    zooms.forEach(function (z, i) { z.addEventListener('click', function () { opener = z; showZ(i); lb.showModal(); d.documentElement.style.overflow = 'hidden'; }); });
    $('.vx-lb__x', lb).addEventListener('click', function () { lb.close(); });
    $('.vx-lb__prev', lb).addEventListener('click', function () { showZ(at - 1); });
    $('.vx-lb__next', lb).addEventListener('click', function () { showZ(at + 1); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') showZ(at - 1); else if (e.key === 'ArrowRight') showZ(at + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    var sx = null;
    lb.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    lb.addEventListener('pointerup', function (e) { if (sx === null || zooms.length < 2) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) showZ(at + (dx < 0 ? 1 : -1)); });
    lb.addEventListener('close', function () { d.documentElement.style.overflow = ''; if (opener) opener.focus(); });
  }

  /* NEONCUT LAB call to action: shows after the first screen, steps aside near the closing CTA, the footer and form fields */
  var pill = $('[data-ncpill]');
  if (pill) {
    var ends = $$('.vx-nc, .vx-ftr'), typing = false;
    var upd = function () {
      var vh = w.innerHeight, near = ends.some(function (el) { var r = el.getBoundingClientRect(); return r.top < vh && r.bottom > 0; });
      pill.classList.toggle('is-on', d.activeElement === pill || (w.scrollY > vh * 0.7 && !near && !typing));
    };
    pill.addEventListener('blur', upd);
    d.addEventListener('focusin', function (e) { typing = !!(e.target.closest && e.target.closest('input, select, textarea')); upd(); });
    onScrollFns.push(upd);
  }

  w.addEventListener('scroll', onScroll, { passive: true });
  w.addEventListener('resize', onScroll);
  onScroll();
})();
