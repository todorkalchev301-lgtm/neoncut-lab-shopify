/* NEONCUT LAB demo core: router, language, storage and helpers. Nothing here talks to a server. */
(function () {
  var root = document.documentElement, body = document.body;
  var demo = body.dataset.demo, bg = root.lang === 'bg', base = body.dataset.assets || '';
  var home = document.getElementById('nd-home'), view = document.getElementById('nd-view');
  var title0 = document.title, views = {}, acts = {}, cur = null, first = true;
  var ND = window.ND = { bg: bg, demo: demo };
  ND.t = function (o) { return o == null ? '' : typeof o === 'object' ? (bg ? o.bg : o.en) : o; };
  ND.L = function (en, b) { return bg ? b : en; };
  ND.img = function (n, s) { return base + 'nd-' + n + (s ? '-s' : '') + '.webp'; };
  ND.pic = function (n, alt, o) {
    o = o || {}; var w = o.w || 1200, h = o.h || 800;
    return '<img src="' + ND.img(n, 1) + '" srcset="' + ND.img(n, 1) + (/^(au|or-b)-/.test(n)?' 480w, ':' 640w, ') + (w > 960 ? base + 'nd-' + n + '-m.webp 960w, ' : '') + ND.img(n) + ' ' + w + 'w" sizes="' + (o.sizes || '(max-width:700px) 88vw, 50vw') + '" width="' + w + '" height="' + h + '" alt="' + ND.esc(alt || '') + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  };
  ND.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  ND.num = function (n, d) {
    var p = Number(n).toFixed(d || 0).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, bg ? '\u00a0' : ',');
    return p.join(bg ? ',' : '.');
  };
  ND.eur = function (n, d) { if (d == null) d = n % 1 ? 2 : 0; return bg ? ND.num(n, d) + '\u00a0€' : '€' + ND.num(n, d); };
  ND.rand = function (s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  /* storage: one key per demo, only in this browser */
  var KEY = 'nd-' + demo;
  ND.load = function (def) { var s = {}; try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {} ND.s = Object.assign({}, def, s); return ND.s; };
  ND.save = function () { try { localStorage.setItem(KEY, JSON.stringify(ND.s)); } catch (e) {} };
  /* dates */
  var loc = bg ? 'bg-BG' : 'en-GB';
  ND.iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  ND.date = function (iso) { var p = iso.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); };
  ND.add = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  ND.fmt = function (d, o) { if (typeof d === 'string') d = ND.date(d); return d.toLocaleDateString(loc, o || { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ г\.$/, ''); };
  ND.shut = function (d) { return !d.getDay() || /-(12-24|12-25|12-26|01-01)$/.test(ND.iso(d)); };
  ND.days = function (n, from) { var r = [], t = ND.add(new Date(), from == null ? 1 : from); for (var i = 0; i < n; i++) r.push(ND.add(t, i)); return r; };
  /* routing: #/name/arg */
  ND.view = function (n, title, fn, after) { views[n] = { title: title, fn: fn, after: after }; };
  ND.on = function (n, fn) { acts[n] = fn; };
  function paint() {
    var v = views[cur[0]]; view.innerHTML = v.fn.apply(null, cur.slice(1)); if (v.after) v.after.apply(null, cur.slice(1));
  }
  ND.refresh = function () {
    if (ND.shell) ND.shell();
    if (!cur) return;
    var a = document.activeElement, k = a && view.contains(a) ? a.getAttribute('data-k') : null, sel = a && a.selectionStart;
    body.classList.add('nd-still'); paint();
    if (k) { var n = view.querySelector('[data-k="' + k + '"]'); if (n) { n.focus({ preventScroll: true }); try { if (sel != null) n.setSelectionRange(sel, sel); } catch (e) {} } }
  };
  function route() {
    var h = location.hash, p = h.indexOf('#/') === 0 ? h.slice(2).split('/').map(decodeURIComponent).filter(Boolean) : null;
    if (p && !p.length) p = null;
    if (p && !views[p[0]]) p = ['404'];
    cur = p; body.classList.toggle('nd-inner', !!p); body.dataset.view = p ? p[0] : 'home';
    document.dispatchEvent(new CustomEvent('nd:leave'));
    document.querySelectorAll('dialog[open]').forEach(function (d) { d.close(); });
    home.hidden = !!p; view.hidden = !p; body.classList.remove('nd-deep');
    body.classList.remove('nd-still'); if (p) { paint(); var t = views[p[0]].title; document.title = (typeof t === 'function' ? t(p[1]) : ND.t(t)) + ' | ' + body.dataset.brand; } else { view.innerHTML = ''; document.title = title0; }
    document.querySelectorAll('[data-nav]').forEach(function (a) { if (p && a.dataset.nav === p[0]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    ND.menu(false);
    if (ND.shell) ND.shell();
    if (!first || p) {
      var an = !p && h.length > 1 ? document.getElementById(h.slice(1)) : null;
      if (an) an.scrollIntoView(); else window.scrollTo(0, 0);
      if (!first && p) { var h1 = view.querySelector('h1'); if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); } }
    }
    first = false;
  }
  ND.go = function (h) { if (location.hash === h) route(); else location.hash = h; };
  views['404'] = { title: { en: 'Not found', bg: 'Няма такава страница' }, fn: function () { return '<div class="nd-404"><h1>' + ND.L('This page does not exist', 'Няма такава страница') + '</h1><p><a href="#/">' + ND.L('Go to the start', 'Към началото') + '</a></p></div>'; } };
  /* one delegated listener for clicks, inputs and submits */
  function fire(type) {
    return function (e) {
      var el = e.target.closest && e.target.closest('[data-' + type + ']'); if (!el) return;
      var n = el.getAttribute('data-' + type); if (!acts[n]) return;
      if (type === 'submit' || el.tagName === 'A') e.preventDefault();
      acts[n](el.getAttribute('data-arg'), el, e);
    };
  }
  document.addEventListener('click', fire('act')); document.addEventListener('change', fire('change'));
  document.addEventListener('input', fire('input')); document.addEventListener('submit', function (e) { e.preventDefault(); fire('submit')(e); });
  /* mobile menu */
  var mb = document.querySelector('[data-menu-btn]'), mn = document.querySelector('[data-menu]');
  ND.menu = function (open) { if (!mb) return; if (open == null) open = mb.getAttribute('aria-expanded') !== 'true'; mb.setAttribute('aria-expanded', open); mn.classList.toggle('is-open', open); body.classList.toggle('nd-menu-open', open); };
  if (mb) { mb.addEventListener('click', function () { ND.menu(); }); mn.addEventListener('click', function (e) { if (e.target.closest('a')) ND.menu(false); }); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mb && mb.getAttribute('aria-expanded') === 'true') { ND.menu(false); mb.focus(); } });
  /* short status messages, read out by screen readers */
  var live = document.getElementById('nd-live'), tm;
  ND.say = function (m) { live.textContent = m; live.classList.add('is-on'); clearTimeout(tm); tm = setTimeout(function () { live.classList.remove('is-on'); }, 3200); };
  ND.demoNote = ND.L('A demonstration: what you type stays in your browser and is not sent.', 'Демонстрация: въведеното остава в браузъра ви и не се изпраща.');
  ND.code = function (p) { return p + '-' + String(1000 + Math.floor(Math.random() * 9000)); };
  /* keep the page when the language changes */
  document.querySelectorAll('[data-lang-link]').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('nc-lang', a.dataset.langLink); } catch (e) {} a.href = a.href.split('#')[0] + location.hash; });
  });
  ND.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ND.start = function () { window.addEventListener('hashchange', route); route(); body.classList.add('nd-ready'); };
})();
