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
    paint();
    if (k) { var n = view.querySelector('[data-k="' + k + '"]'); if (n) { n.focus({ preventScroll: true }); try { if (sel != null) n.setSelectionRange(sel, sel); } catch (e) {} } }
  };
  function route() {
    var h = location.hash, p = h.indexOf('#/') === 0 ? h.slice(2).split('/').map(decodeURIComponent).filter(Boolean) : null;
    if (p && !p.length) p = null;
    if (p && !views[p[0]]) p = ['404'];
    cur = p; body.classList.toggle('nd-inner', !!p); body.dataset.view = p ? p[0] : 'home';
    document.dispatchEvent(new CustomEvent('nd:leave'));
    document.querySelectorAll('dialog[open]').forEach(function (d) { d.close(); });
    home.hidden = !!p; view.hidden = !p;
    if (p) { paint(); var t = views[p[0]].title; document.title = (typeof t === 'function' ? t(p[1]) : ND.t(t)) + ' | ' + body.dataset.brand; } else { view.innerHTML = ''; document.title = title0; }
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
  ND.demoNote = ND.L('Demo: nothing you type leaves your browser.', 'Демо: въведеното остава само във вашия браузър.');
  ND.code = function (p) { return p + '-' + String(1000 + Math.floor(Math.random() * 9000)); };
  /* keep the page when the language changes */
  document.querySelectorAll('[data-lang-link]').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('nc-lang', a.dataset.langLink); } catch (e) {} a.href = a.href.split('#')[0] + location.hash; });
  });
  ND.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ND.start = function () { window.addEventListener('hashchange', route); route(); body.classList.add('nd-ready'); };
})();
(function () {
  var L = ND.L, esc = ND.esc, eur = ND.eur, $ = function (i) { return document.getElementById(i); };
  var S = ND.load({ a: '', b: '', ad: 2, ch: 0, room: '', bf: true, spa: 0, name: '', wish: '', done: null });
  function T(a) { return typeof a === 'string' ? a : a[ND.bg ? 1 : 0]; }
  if (S.a && S.a <= ND.iso(new Date())) { S.a = S.b = ''; }
  var R = [
    { id: 'salt', n: ['Salt room', 'Стая „Сол“'], p: 128, m: 22, g: 2, img: ['sv-r1a', 'sv-r1b', 'sv-r1c'], l: ['White walls, linen and the first light of the day.', 'Бели стени, лен и първата светлина на деня.'], d: ['The smallest room and the one people ask for again. The window faces east over the garden, so the sun is on the bed by seven.', 'Най-малката стая и тази, която гостите търсят отново. Прозорецът гледа на изток към градината и към седем слънцето вече е на леглото.'], has: [['Garden view', 'Гледка към градината'], ['Bed 160 cm', 'Легло 160 см'], ['Rain shower', 'Душ тип дъжд'], ['Desk by the window', 'Бюро до прозореца']] },
    { id: 'dusk', n: ['Dusk room', 'Стая „Здрач“'], p: 152, m: 26, g: 2, img: ['sv-r2a', 'sv-r2b', 'sv-r1c'], l: ['Warm wood, soft linen and sleeping late.', 'Топло дърво, мек лен и сън до късно.'], d: ['Heavy curtains keep the morning out for as long as you like and the wooden headboard holds the warmth of the day. The terrace is for the evening.', 'Плътните завеси държат утрото навън, докогато пожелаете, а дървената табла пази топлината на деня. Терасата е за вечерта.'], has: [['Terrace to the west', 'Тераса на запад'], ['Bed 180 cm', 'Легло 180 см'], ['Bathtub', 'Вана'], ['Blackout curtains', 'Плътни завеси']] },
    { id: 'loft', n: ['Brick loft', 'Тухлената мансарда'], p: 196, m: 38, g: 4, img: ['sv-r3a', 'sv-r3b', 'sv-breakfast'], l: ['Old brick, tall window, room for four.', 'Стара тухла, висок прозорец, място за четирима.'], d: ['The top floor under the roof beams. The sofa opens into a second bed and there is a small kitchen corner for early risers.', 'Последният етаж под гредите. Диванът се разтяга във второ легло, а за ранобудните има малък кухненски кът.'], has: [['Second bed for two', 'Второ легло за двама'], ['Bed 180 cm', 'Легло 180 см'], ['Kitchen corner', 'Кухненски кът'], ['View of the bay', 'Гледка към залива']] },
    { id: 'bay', n: ['Bay suite', 'Апартамент „Залив“'], p: 238, m: 46, g: 3, img: ['sv-r4a', 'sv-r4b', 'sv-courtyard'], l: ['Two rooms with the sea in both.', 'Две стаи с море и в двете.'], d: ['A bedroom and a sitting room at the corner of the house, with its own steps down to the pool.', 'Спалня и дневна на ъгъла на къщата, със собствени стъпала към басейна.'], has: [['Sea on two sides', 'Море от две страни'], ['Bed 200 cm', 'Легло 200 см'], ['Sitting room', 'Дневна'], ['Steps to the pool', 'Стъпала към басейна']] }
  ], by = {}; R.forEach(function (r) { by[r.id] = r; });
  /* money: every line the guest sees comes from here */
  function season(d) { var m = d.getMonth(); return m > 4 && m < 8 ? 1.25 : m === 4 || m === 8 ? 1.1 : 1; }
  function nights() { if (!S.a || !S.b) return []; var r = [], d = ND.date(S.a), e = ND.date(S.b); while (d < e) { r.push(d); d = ND.add(d, 1); } return r; }
  function rate(r, d) { var w = d.getDay(); return Math.round(r.p * season(d) * (w === 5 || w === 6 ? 1.15 : 1)); }
  function guests() { return S.ad + S.ch; }
  function quote(r, plain) {
    var N = nights(), n = N.length, base = N.reduce(function (a, d) { return a + rate(r, d); }, 0), ex = Math.max(0, guests() - 2) * 35 * n, off = n >= 7 ? Math.round(base * .1) : 0;
    var bf = S.bf && !plain ? 14 * guests() * n : 0, spa = plain ? 0 : S.spa * 55, tax = S.ad * n;
    return { n: n, base: base, ex: ex, off: off, bf: bf, spa: spa, tax: tax, sum: base + ex - off + bf + spa + tax, N: N };
  }
  function freeDay(id, d) { return ND.rand('sv' + id + ND.iso(d)) > .13; }
  function isFree(id, a, n) { for (var i = 0; i < n; i++) if (!freeDay(id, ND.add(a, i))) return false; return true; }
  function nextFree(id) { var n = nights().length || 2, a = S.a ? ND.date(S.a) : ND.add(new Date(), 1); for (var i = 1; i < 60; i++) { var d = ND.add(a, i); if (isFree(id, d, n)) return d; } return null; }
  function nn(n) { return n + (n === 1 ? L(' night', ' нощувка') : L(' nights', ' нощувки')); }
  function gg() { var g = guests(); return g + (g === 1 ? L(' guest', ' гост') : L(' guests', ' гости')); }
  function sd(i) { return ND.fmt(i, { day: 'numeric', month: 'short' }); }
  function pic(n, alt, s, e) { var p = n === 'sv-r1c' || n === 'sv-courtyard'; return ND.pic(n, alt, { w: p ? 900 : /a$/.test(n) ? 1400 : 1200, h: p ? 1125 : /a$/.test(n) ? 933 : 800, sizes: s, eager: e }); }
  /* one day at the hotel */
  var H = [[6, ['The sea wakes first.', 'Морето се събужда първо.'], ['Coffee is on the terrace from six.', 'Кафето е на терасата от шест.']], [12, ['Nothing to do until lunch.', 'До обяд нямате работа.'], ['The pool is warm and the shade has moved to the pines.', 'Басейнът е топъл, а сянката вече е под боровете.']], [19, ['Dinner is when the sun says.', 'Вечерята е, когато каже слънцето.'], ['Tables turn to the west about an hour before sunset.', 'Час преди залез масите се обръщат на запад.']], [23, ['Leave the window open.', 'Оставете прозореца отворен.'], ['The bar closes at midnight, the bay does not.', 'Барът затваря в полунощ, заливът не.']]];
  var hourNow = 19, lastK = 2;
  function dial(h, quiet) {
    hourNow = h; var i = 0; while (i < 2 && h > H[i + 1][0]) i++; var f = Math.max(0, Math.min(1, (h - H[i][0]) / (H[i + 1][0] - H[i][0]))), im = document.querySelectorAll('.sv-sky img');
    im.forEach(function (x, k) { x.style.opacity = k < i ? 0 : k === i ? 1 : k === i + 1 ? f : 0; if (k === i || k === i + 1) x.loading = 'eager'; });
    var k = f > .5 ? i + 1 : i, t = (h - 6) / 17, s = $('sv-sun'); s.style.left = t * 100 + '%'; s.style.bottom = (1 - Math.pow(2 * t - 1, 2)) * 91 + 3 + '%'; s.classList.toggle('is-moon', h > 21);
    $('sv-hour').setAttribute('aria-valuetext', clock(h) + ', ' + T(H[k][2])); $('sv-clock').textContent = clock(h);
    if (k !== lastK || !quiet) { $('sv-h1').textContent = T(H[k][1]); $('sv-prog').textContent = T(H[k][2]); lastK = k; }
  }
  function clock(h) { return ('0' + Math.floor(h)).slice(-2) + ':' + ('0' + Math.round(h % 1 * 60)).slice(-2); }
  ND.on('hour', function (a, el) { dial(+el.value, 1); });
  /* calendar */
  var mon = null, pick = 'a';
  function cal(k) {
    var f = new Date(mon.getFullYear(), mon.getMonth() + k, 1), y = f.getFullYear(), m = f.getMonth(), pad = (f.getDay() + 6) % 7, last = new Date(y, m + 1, 0).getDate(), today = ND.iso(new Date()), h = '';
    for (var i = 0; i < pad; i++) h += '<i></i>';
    for (var d = 1; d <= last; d++) { var dt = new Date(y, m, d), iso = ND.iso(dt), past = iso <= today, room = S.room && !freeDay(S.room, dt), inn = S.a && S.b && iso > S.a && iso < S.b; h += '<button type="button" data-act="date" data-arg="' + iso + '" data-k="' + iso + '"' + (past ? ' disabled' : '') + ' class="' + (iso === S.a ? 'is-a' : iso === S.b ? 'is-b' : inn ? 'is-in' : '') + (room ? ' is-full' : '') + '" aria-pressed="' + (iso === S.a || iso === S.b) + '" aria-label="' + ND.fmt(dt) + (room ? L(', this room is taken', ', стаята е заета') : '') + '">' + d + '</button>'; }
    var wd = []; for (i = 0; i < 7; i++) wd.push('<span>' + new Date(2024, 0, 1 + i).toLocaleDateString(ND.bg ? 'bg-BG' : 'en-GB', { weekday: 'short' }) + '</span>');
    return '<div class="sv-month"><h3>' + f.toLocaleDateString(ND.bg ? 'bg-BG' : 'en-GB', { month: 'long', year: 'numeric' }).replace(/ г\.$/, '') + '</h3><div class="sv-cal" role="group"><div class="sv-wd" aria-hidden="true">' + wd.join('') + '</div>' + h + '</div></div>';
  }
  function calendar() { if (!mon) { var b = S.a ? ND.date(S.a) : new Date(); mon = new Date(b.getFullYear(), b.getMonth(), 1); } var now = new Date(), back = mon > new Date(now.getFullYear(), now.getMonth(), 1); return '<div class="sv-calwrap"><button type="button" class="sv-ar" data-act="mon" data-arg="-1" data-k="m-"' + (back ? '' : ' disabled') + ' aria-label="' + L('Earlier month', 'Предишен месец') + '">‹</button><button type="button" class="sv-ar r" data-act="mon" data-arg="1" data-k="m+" aria-label="' + L('Later month', 'Следващ месец') + '">›</button>' + cal(0) + cal(1) + '</div>'; }
  ND.on('mon', function (n) { mon = new Date(mon.getFullYear(), mon.getMonth() + +n, 1); ND.refresh(); });
  ND.on('date', function (iso) { if (!S.a || S.b || iso <= S.a) { S.a = iso; S.b = ''; } else S.b = iso; S.done = null; ND.save(); ND.refresh(); if (!S.b) ND.say(L('Arrival ', 'Пристигане ') + sd(S.a) + L('. Now choose the day you leave.', '. Сега изберете деня на заминаване.')); });
  function step(k, v, min, max, lab) { return '<div class="sv-step"><span>' + lab + '</span><button type="button" data-act="cnt" data-arg="' + k + ',-1" data-k="' + k + '-"' + (v <= min ? ' disabled' : '') + ' aria-label="' + lab + L(', fewer', ', по-малко') + '">−</button><output data-' + k + '>' + v + '</output><button type="button" data-act="cnt" data-arg="' + k + ',1" data-k="' + k + '+"' + (v >= max ? ' disabled' : '') + ' aria-label="' + lab + L(', more', ', повече') + '">+</button></div>'; }
  ND.on('cnt', function (a) { var p = a.split(','), k = p[0], lim = { ad: [1, 4], ch: [0, 3], spa: [0, 4] }[k], v = S[k] + +p[1]; if (v < lim[0] || v > lim[1] || (k !== 'spa' && S.ad + S.ch + +p[1] > 4)) { if (k !== 'spa') ND.say(L('Our largest room is for four.', 'Най-голямата ни стая е за четирима.')); return; } S[k] = v; if (S.room && by[S.room].g < guests()) S.room = ''; S.done = null; ND.save(); ND.refresh(); });
  ND.shell = function () {
    $('sv-askbar').innerHTML = '<p>' + (S.a && S.b ? sd(S.a) + L(' to ', ' до ') + sd(S.b) + ', ' + nn(nights().length) + ', ' + gg() : L('When would you like to come?', 'Кога искате да дойдете?')) + '</p><div class="sv-quick">' + [[2, L('This weekend', 'Този уикенд')], [9, L('Next weekend', 'Следващия уикенд')], [0, L('A week from Monday', 'Седмица от понеделник')]].map(function (q) { return '<button type="button" data-act="quick" data-arg="' + q[0] + '">' + q[1] + '</button>'; }).join('') + '</div><a class="sv-btn" href="#/stay">' + L('See what is free', 'Вижте какво е свободно') + '</a>';
    $('sv-panels').innerHTML = R.map(function (r) { return '<a href="#/room/' + r.id + '" class="sv-panel">' + pic(r.img[0], '', '(max-width:800px) 80vw, 50vw') + '<span><b>' + T(r.n) + '</b><small>' + T(r.l) + '</small><em>' + L('from ', 'от ') + eur(r.p) + L(' a night', ' на нощ') + '</em></span></a>'; }).join('');
  };
  ND.on('quick', function (q) { var t = new Date(), a; if (q === '0') { a = ND.add(t, (8 - t.getDay()) % 7 || 7); S.b = ND.iso(ND.add(a, 7)); } else { var f = (5 - t.getDay() + 7) % 7 || 7; a = ND.add(t, f + (q === '9' ? 7 : 0)); S.b = ND.iso(ND.add(a, 2)); } S.a = ND.iso(a); S.done = null; mon = null; ND.save(); ND.go('#/stay'); });
  ND.view('rooms', { en: 'Rooms', bg: 'Стаи' }, function () {
    return '<div class="sv-page"><header class="sv-ph"><h1>' + L('Rooms', 'Стаи') + '</h1><p>' + L('Eleven rooms of four kinds. The price is for two people and one night outside the summer.', 'Единадесет стаи от четири вида. Цената е за двама и една нощ извън лятото.') + '</p></header>' + R.map(function (r, i) { return '<article class="sv-line"><a href="#/room/' + r.id + '" tabindex="-1" aria-hidden="true">' + pic(r.img[0], '', '(max-width:800px) 100vw, 60vw', !i) + '</a><div><h2><a href="#/room/' + r.id + '">' + T(r.n) + '</a></h2><p>' + T(r.l) + '</p><p class="sv-meta">' + r.m + ' ' + L('m²', 'м²') + ', ' + L('up to ', 'до ') + r.g + ' ' + L('guests', 'гости') + '</p><p class="sv-from">' + L('from ', 'от ') + '<strong>' + eur(r.p) + '</strong></p><a class="sv-link" href="#/room/' + r.id + '">' + L('Look inside', 'Разгледайте') + '<span class="nd-vh">: ' + T(r.n) + '</span></a></div></article>'; }).join('') + '</div>';
  });
  var shot = 0, lr = '';
  ND.view('room', function (id) { return by[id] ? T(by[id].n) : L('Not found', 'Няма такава стая'); }, function (id) {
    var r = by[id]; if (!r) return '<div class="sv-page"><h1>' + L('There is no such room', 'Няма такава стая') + '</h1><p><a class="sv-link" href="#/rooms">' + L('All rooms', 'Всички стаи') + '</a></p></div>'; if (lr !== id) { lr = id; shot = 0; }
    var q = nights().length ? quote(r, 1) : null, fr = q && isFree(id, ND.date(S.a), q.n), fits = guests() <= r.g;
    return '<div class="sv-room"><div class="sv-gal"><div class="sv-shot">' + pic(r.img[shot], T(r.n) + ', ' + L('picture ', 'снимка ') + (shot + 1), '100vw', 1) + '</div><button type="button" class="sv-ar" data-act="shot" data-arg="-1" data-k="s-" aria-label="' + L('Previous picture', 'Предишна снимка') + '">‹</button><button type="button" class="sv-ar r" data-act="shot" data-arg="1" data-k="s+" aria-label="' + L('Next picture', 'Следваща снимка') + '">›</button><p data-shot>' + (shot + 1) + ' / ' + r.img.length + '</p></div><div class="sv-page sv-rd"><div><h1>' + T(r.n) + '</h1><p class="sv-lead">' + T(r.d) + '</p><ul class="sv-has">' + [[r.m + ' ' + L('square metres', 'квадратни метра')], [L('Up to ', 'До ') + r.g + L(' guests', ' гости')]].concat(r.has.map(function (h) { return [T(h)]; })).map(function (h) { return '<li>' + h[0] + '</li>'; }).join('') + '</ul></div><aside class="sv-box"><p class="sv-from">' + L('from ', 'от ') + '<strong>' + eur(r.p) + '</strong>' + L(' a night for two', ' на нощ за двама') + '</p>' + (q ? '<p>' + sd(S.a) + L(' to ', ' до ') + sd(S.b) + ', ' + gg() + '. ' + (!fits ? L('This room is too small for the group.', 'Стаята е малка за групата ви.') : fr ? L('Free, ', 'Свободна, ') + eur(q.sum) + L(' in total.', ' общо.') : L('Taken on those dates.', 'Заета за тези дати.')) + '</p>' : '<p>' + L('Choose dates to see the full price with taxes.', 'Изберете дати, за да видите пълната цена с таксите.') + '</p>') + '<button type="button" class="sv-btn" data-act="take" data-arg="' + id + '" data-k="take">' + L('Choose dates for this room', 'Изберете дати за тази стая') + '</button></aside></div>' + more(r) + '</div>';
  });
  ND.on('shot', function (n) { var l = by[lr].img.length; shot = (shot + +n + l) % l; ND.refresh(); });
  ND.on('take', function (id) { S.room = by[id].g >= guests() ? id : ''; S.done = null; ND.save(); ND.go('#/stay'); });
  function money(q) { var x = []; x.push([nn(q.n), q.base]); if (q.ex) x.push([L('Extra guests, €35 a night each', 'Допълнителни гости, по 35 € на нощ'), q.ex]); if (q.off) x.push([L('Seven nights or more, 10% off', 'Седем или повече нощувки, 10% по-малко'), -q.off]); if (q.bf) x.push([L('Breakfast, €14 per person', 'Закуска, по 14 € на човек'), q.bf]); if (q.spa) x.push([L('Massage, 50 minutes', 'Масаж, 50 минути') + ' × ' + S.spa, q.spa]); x.push([L('Tourist tax, €1 per adult a night', 'Туристически данък, 1 € на възрастен на нощ'), q.tax]); return x; }
  ND.view('stay', { en: 'Dates and prices', bg: 'Дати и цени' }, function () {
    if (S.done) return done(); var n = nights().length, r = S.room && by[S.room], h = '<div class="sv-page"><header class="sv-ph"><h1>' + L('When are you coming?', 'Кога идвате?') + '</h1></header><div class="sv-two"><div>';
    h += '<section class="sv-sec"><h2 class="nd-vh">' + L('Dates', 'Дати') + '</h2>' + calendar() + '<div class="sv-steps">' + step('ad', S.ad, 1, 4, L('Adults', 'Възрастни')) + step('ch', S.ch, 0, 3, L('Children', 'Деца')) + '</div></section><section class="sv-sec"><h2>' + (n ? L('Free for ', 'Свободно за ') + nn(n) : L('Rooms', 'Стаи')) + '</h2>';
    if (!n) h += '<p>' + (S.a ? L('Now choose the day you leave.', 'Сега изберете деня на заминаване.') : L('Choose the day you arrive, then the day you leave.', 'Изберете деня на пристигане, после деня на заминаване.')) + '</p>';
    else h += '<div class="sv-pick">' + R.map(function (x) { var fit = x.g >= guests(), ok = fit && isFree(x.id, ND.date(S.a), n), q = quote(x, 1), nx = fit && !ok ? nextFree(x.id) : null; return '<div class="sv-opt' + (S.room === x.id && ok ? ' is-on' : '') + (ok ? '' : ' is-no') + '">' + pic(x.img[0], '', '180px') + '<div><h3>' + T(x.n) + '</h3><p>' + (ok ? T(x.l) : !fit ? L('For up to ', 'До ') + x.g + L(' guests.', ' гости.') : L('Taken on those dates.', 'Заета за тези дати.')) + '</p></div>' + (ok ? '<strong>' + eur(q.sum) + '</strong><button type="button" data-act="room" data-arg="' + x.id + '" data-k="r-' + x.id + '" aria-pressed="' + (S.room === x.id) + '">' + (S.room === x.id ? L('Chosen', 'Избрана') : L('Choose', 'Изберете')) + '<span class="nd-vh">: ' + T(x.n) + '</span></button>' : nx ? '<button type="button" class="sv-link" data-act="shift" data-arg="' + x.id + ',' + ND.iso(nx) + '" data-k="n-' + x.id + '">' + L('Free from ', 'Свободна от ') + sd(ND.iso(nx)) + '</button>' : '') + '</div>'; }).join('') + '</div>';
    h += '</section>';
    var good = r && n && r.g >= guests() && isFree(S.room, ND.date(S.a), n);
    if (good) h += '<section class="sv-sec"><h2>' + L('Anything else?', 'Нещо друго?') + '</h2><label class="sv-ck"><input type="checkbox" data-change="bf" data-k="bf"' + (S.bf ? ' checked' : '') + '><span>' + L('Breakfast on the terrace, €14 per person a day', 'Закуска на терасата, 14 € на човек на ден') + '</span></label>' + step('spa', S.spa, 0, 4, L('Massage, €55', 'Масаж, 55 €')) + '<form data-submit="book" novalidate><div class="sv-fields"><label>' + L('Name for the booking', 'Име за резервацията') + '<input name="name" autocomplete="off" data-input="fld" data-k="nm" value="' + esc(S.name) + '"></label><label>' + L('A wish, if you have one', 'Желание, ако имате') + '<input name="wish" autocomplete="off" data-input="fld" data-k="ws" value="' + esc(S.wish) + '"></label></div><p class="sv-err" role="alert"></p><button class="sv-btn" type="submit" data-k="go">' + L('Confirm the simulated booking', 'Потвърдете симулираната резервация') + '</button><p class="sv-small">' + ND.demoNote + '</p></form></section>';
    h += '</div><aside class="sv-box sv-bill"><h2>' + L('Your stay', 'Вашият престой') + '</h2><p>' + (S.a ? sd(S.a) + (S.b ? L(' to ', ' до ') + sd(S.b) : '') + ', ' : '') + gg() + '</p>';
    if (good) { var q = quote(r); h += '<p><b>' + T(r.n) + '</b></p><dl>' + money(q).map(function (m) { return '<div><dt>' + m[0] + '</dt><dd>' + eur(m[1]) + '</dd></div>'; }).join('') + '<div class="t"><dt>' + L('Total with taxes', 'Общо с данъците') + '</dt><dd data-total>' + eur(q.sum) + '</dd></div></dl><details><summary>' + L('Price of each night', 'Цена на всяка нощ') + '</summary><ul>' + q.N.map(function (d) { return '<li><span>' + ND.fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }) + '</span><span>' + eur(rate(r, d)) + '</span></li>'; }).join('') + '</ul></details><p class="sv-small">' + L('Friday and Saturday cost 15% more. June to August costs 25% more, May and September 10%.', 'Петък и събота са с 15% по-скъпи. От юни до август цената е с 25% по-висока, през май и септември с 10%.') + '</p>'; } else h += '<p class="sv-small">' + L('Choose dates and a room and every line of the price appears here.', 'Изберете дати и стая и тук ще видите всеки ред от цената.') + '</p>';
    return h + '</aside></div></div>';
  });
  ND.on('room', function (id) { S.room = id; ND.save(); ND.refresh(); }); ND.on('shift', function (a) { var p = a.split(','), n = nights().length; S.room = p[0]; S.a = p[1]; S.b = ND.iso(ND.add(ND.date(p[1]), n)); mon = null; ND.save(); ND.refresh(); ND.say(L('Dates moved to ', 'Датите са преместени на ') + sd(S.a) + '.'); });
  ND.on('bf', function (a, el) { S.bf = el.checked; ND.save(); ND.refresh(); }); ND.on('fld', function (a, el) { S[el.name] = el.value; ND.save(); });
  ND.on('book', function (a, f) { if (!S.name.trim()) { f.querySelector('.sv-err').textContent = L('Write a name. Any name works in the demo.', 'Напишете име. В демото става всяко име.'); f.elements.name.focus(); return; } var q = quote(by[S.room]); S.done = { code: ND.code('SV'), room: S.room, a: S.a, b: S.b, g: guests(), n: q.n, sum: q.sum, name: S.name.trim(), bf: S.bf }; ND.save(); ND.go('#/stay'); });
  function done() { var d = S.done, r = by[d.room]; return '<div class="sv-done">' + pic('sv-dusk', '', '100vw', 1) + '<div><p data-code>' + d.code + '</p><h1>' + L('See you at the bay, ', 'Ще се видим на залива, ') + esc(d.name) + '.</h1><p class="sv-lead">' + T(r.n) + ', ' + ND.fmt(d.a) + L(' to ', ' до ') + ND.fmt(d.b) + ', ' + nn(d.n) + '. ' + (d.bf ? L('With breakfast. ', 'Със закуска. ') : '') + L('Total ', 'Общо ') + '<b data-total>' + eur(d.sum) + '</b>.</p><p>' + L('This booking is simulated. No hotel received it and nothing will be charged.', 'Резервацията е симулирана. Никой хотел не я е получил и нищо няма да бъде таксувано.') + '</p><button type="button" class="sv-btn" data-act="reset">' + L('Plan another stay', 'Планирайте друг престой') + '</button></div></div>'; }
  ND.on('reset', function () { S.done = null; S.a = S.b = S.room = S.wish = ''; S.spa = 0; mon = null; ND.save(); ND.go('#/stay'); });
  var GL = [['sv-town', 1400, 933, ['The house above the bay', 'Къщата над залива']], ['sv-r1a', 1400, 933, ['Salt room', 'Стая „Сол“']], ['sv-pool', 1400, 933, ['The pool', 'Басейнът']], ['sv-table', 1600, 900, ['The dining room', 'Трапезарията']], ['sv-r2a', 1400, 933, ['Dusk room', 'Стая „Здрач“']], ['sv-breakfast', 1200, 800, ['Breakfast', 'Закуска']], ['sv-noon', 1800, 1125, ['The bay at noon', 'Заливът по обед']], ['sv-r4a', 1400, 933, ['The sitting room of the Bay suite', 'Дневната на апартамент „Залив“']], ['sv-beach', 1400, 933, ['The beach below', 'Плажът отдолу']], ['sv-dinner', 1200, 800, ['From the evening menu', 'От вечерното меню']], ['sv-r3a', 1400, 933, ['Brick loft', 'Тухлената мансарда']], ['sv-dusk', 1800, 1125, ['Before dinner', 'Преди вечеря']]], gi = 0;
  function gpic(g, s) { return ND.pic(g[0], T(g[3]), { w: g[1], h: g[2], sizes: s }); }
  ND.view('gallery', { en: 'Gallery', bg: 'Галерия' }, function () { return '<div class="sv-page"><header class="sv-ph"><h1>' + L('Gallery', 'Галерия') + '</h1></header><div class="sv-grid">' + GL.map(function (g, i) { return '<button type="button" data-act="big" data-arg="' + i + '" data-k="g' + i + '">' + gpic(g, '(max-width:700px) 100vw, 33vw') + '<span>' + T(g[3]) + '</span></button>'; }).join('') + '</div></div>'; });
  function box() { var g = GL[gi]; $('sv-lbox').firstElementChild.innerHTML = gpic(g, '92vw') + '<div><p>' + T(g[3]) + '</p><span data-count>' + (gi + 1) + L(' of ', ' от ') + GL.length + '</span><button type="button" data-act="nx" data-arg="-1">' + L('Previous', 'Предишна') + '</button><button type="button" data-act="nx" data-arg="1">' + L('Next', 'Следваща') + '</button><button type="button" data-act="cl">' + L('Close', 'Затворете') + '</button></div>'; }
  ND.on('big', function (i) { gi = +i; box(); $('sv-lbox').showModal(); }); ND.on('nx', function (n) { gi = (gi + +n + GL.length) % GL.length; box(); $('sv-lbox').querySelector('[data-arg="' + n + '"]').focus(); }); ND.on('cl', function () { $('sv-lbox').close(); });
  $('sv-lbox').addEventListener('click', function (e) { if (e.target === this) this.close(); });
  $('sv-lbox').addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { gi = (gi + (e.key === 'ArrowRight' ? 1 : -1) + GL.length) % GL.length; box(); } });
  ND.view('hotel', { en: 'In the hotel', bg: 'В хотела' }, function () {
    var X = [['sv-pool', 1400, 933, ['Pool', 'Басейн'], ['From 07:00 to 21:00', 'От 07:00 до 21:00'], ['Twenty two metres, heated from April to October. Children swim with an adult.', 'Двадесет и два метра, затоплен от април до октомври. Децата плуват с възрастен.']], ['sv-breakfast', 1200, 800, ['Breakfast', 'Закуска'], ['From 07:30 to 11:00', 'От 07:30 до 11:00'], ['Yoghurt, honey and fruit from the market, warm bread and eggs if you like. Tell us about allergies the evening before.', 'Кисело мляко с мед и плодове от пазара, топъл хляб и яйца по желание. Кажете ни за алергии предната вечер.']], ['sv-spa', 1200, 800, ['Massage room', 'Стая за масаж'], ['From 10:00 to 20:00', 'От 10:00 до 20:00'], ['One room, one table, candles. Fifty minutes for €55.', 'Една стая, една маса, свещи. Петдесет минути за 55 €.']], ['sv-courtyard', 900, 1125, ['Courtyard', 'Вътрешен двор'], ['Always open', 'Винаги отворен'], ['Shade, long chairs and a shelf of books that guests left behind.', 'Сянка, шезлонги и рафт с книги, оставени от гости.']]];
    return '<div class="sv-page"><header class="sv-ph"><h1>' + L('In the hotel', 'В хотела') + '</h1></header><div class="sv-am">' + X.map(function (x) { return '<article>' + ND.pic(x[0], T(x[3]), { w: x[1], h: x[2] }) + '<div><h2>' + T(x[3]) + '</h2><p class="sv-meta">' + T(x[4]) + '</p><p>' + T(x[5]) + '</p></div></article>'; }).join('') + '</div><section class="sv-prac"><h2>' + L('Good to know', 'Добре е да знаете') + '</h2><dl>' + [[L('Arrival', 'Пристигане'), L('From 15:00', 'От 15:00')], [L('Departure', 'Напускане'), L('Until 11:00', 'До 11:00')], [L('Parking', 'Паркинг'), L('Free, eight places', 'Безплатен, осем места')], [L('Pets', 'Домашни любимци'), L('Welcome in the Brick loft', 'Добре дошли в Тухлената мансарда')], [L('Changing plans', 'Промяна на плановете'), L('Free until seven days before arrival', 'Безплатно до седем дни преди пристигане')]].map(function (d) { return '<div><dt>' + d[0] + '</dt><dd>' + d[1] + '</dd></div>'; }).join('') + '</dl></section></div>';
  });
  var mood = 'all';
  ND.view('around', { en: 'Around the bay', bg: 'Около залива' }, function () {
    var M = { all: ['Everything', 'Всичко'], calm: ['Calm', 'Спокойно'], move: ['On the move', 'В движение'], eat: ['Food', 'Храна'] };
    var X = [['calm', 'sv-beach', ['The long beach', 'Дългият плаж'], ['10 minutes on foot', '10 минути пеша'], ['Sand, shallow water and one kiosk for ice cream.', 'Пясък, плитка вода и една будка за сладолед.']], ['move', 'sv-cliff', ['The cliff path', 'Пътеката по скалите'], ['Two hours, easy', 'Два часа, лесна'], ['Start before nine. There is no shade after the second bend.', 'Тръгнете преди девет. След втория завой няма сянка.']], ['calm', 'sv-dawn', ['Sunrise at the stones', 'Изгрев при камъните'], ['15 minutes on foot', '15 минути пеша'], ['We lend blankets and a flask of tea.', 'Даваме одеяла и термос с чай.']], ['move', 'sv-noon', ['A boat to the caves', 'Лодка до пещерите'], ['Three hours, up to six people', 'Три часа, до шестима'], ['Leaves at ten when the sea is flat. Ask at the desk the evening before.', 'Тръгва в десет, когато морето е спокойно. Питайте на рецепцията предната вечер.']], ['eat', 'sv-dusk', ['Grilled fish on the sand', 'Риба на скара на пясъка'], ['Wednesday and Saturday', 'Сряда и събота'], ['Whatever the boats brought in. One long table for everyone.', 'Каквото са донесли лодките. Една дълга маса за всички.']]];
    return '<div class="sv-page"><header class="sv-ph"><h1>' + L('Around the bay', 'Около залива') + '</h1><p>' + L('The bay is invented, the ideas are the kind a real hotel would share.', 'Заливът е измислен, а идеите са такива, каквито истински хотел би споделил.') + '</p></header><div class="sv-moods" role="group" aria-label="' + L('Mood', 'Настроение') + '">' + Object.keys(M).map(function (m) { return '<button type="button" data-act="mood" data-arg="' + m + '" data-k="mood' + m + '" aria-pressed="' + (mood === m) + '">' + T(M[m]) + '</button>'; }).join('') + '</div><div class="sv-ar-list">' + X.filter(function (x) { return mood === 'all' || x[0] === mood; }).map(function (x) { return '<article>' + ND.pic(x[1], T(x[2]), { w: /beach|cliff/.test(x[1]) ? 1400 : 1800, h: /beach/.test(x[1]) ? 933 : /cliff/.test(x[1]) ? 875 : 1125 }) + '<h2>' + T(x[2]) + '</h2><p class="sv-meta">' + T(x[3]) + '</p><p>' + T(x[4]) + '</p></article>'; }).join('') + '</div></div>';
  });
  ND.on('mood', function (m) { mood = m; ND.refresh(); });
  dial(19);   /* the rest of a room page: the year in prices and the other rooms */
  function more(r) {
    var y = new Date().getFullYear() + 1, w = [[L('Quiet months, October to April', 'Тихите месеци, октомври до април'), new Date(y, 1, 2)], [L('May and September', 'Май и септември'), new Date(y, 4, 4)], [L('Summer, June to August', 'Лято, юни до август'), new Date(y, 6, 6)]];
    var mid = function (d) { while (d.getDay() !== 2) d = ND.add(d, 1); return d; };
    return '<div class="sv-page sv-more"><section><h2>' + L('The price through the year', 'Цената през годината') + '</h2><table class="sv-yr"><thead><tr><td></td><th scope="col">' + L('Sunday to Thursday', 'Неделя до четвъртък') + '</th><th scope="col">' + L('Friday and Saturday', 'Петък и събота') + '</th></tr></thead><tbody>' + w.map(function (x) { var d = mid(x[1]); return '<tr><th scope="row">' + x[0] + '</th><td>' + eur(rate(r, d)) + '</td><td>' + eur(rate(r, ND.add(d, 3))) + '</td></tr>'; }).join('') + '</tbody></table><p>' + L('For one night and two people. Breakfast and the tourist tax are added when you choose dates.', 'За една нощ и двама гости. Закуската и туристическият данък се добавят, когато изберете дати.') + '</p></section><section><h2>' + L('The other rooms', 'Другите стаи') + '</h2><div class="sv-oth">' + R.filter(function (o) { return o !== r; }).map(function (o) { return '<a href="#/room/' + o.id + '">' + pic(o.img[0], '', '(max-width:700px) 100vw, 30vw') + '<b>' + T(o.n) + '</b><span>' + T(o.l) + '</span></a>'; }).join('') + '</div></section></div>';
  }
  var MENU = [[['To start', 'За начало'], [[['Tomatoes, white cheese, basil oil', 'Домати, бяло сирене, масло с босилек'], 9, 1], [['Grilled octopus, chickpeas, lemon', 'Октопод на скара, нахут, лимон'], 16, 0], [['Cold cucumber soup with walnuts', 'Студена супа от краставици с орехи'], 7, 1]]], [['After that', 'След това'], [[['The catch of the day on embers', 'Дневният улов на жар'], 24, 0], [['Slow lamb, thyme, new potatoes', 'Бавно печено агне, мащерка, пресни картофи'], 22, 0], [['Aubergine, tahini, pomegranate', 'Патладжан, тахан, нар'], 15, 1]]], [['At the end', 'За край'], [[['Fig, honey and sheep yoghurt', 'Смокиня, мед и овче кисело мляко'], 8, 1], [['Dark chocolate with sea salt', 'Тъмен шоколад с морска сол'], 9, 1]]]], TB = { d: '', t: '', n: 2, m: '', ok: null };
  var TT = ['18:30', '19:15', '20:00', '20:45'];
  function tfree(d, s) { return ND.rand('svt' + d + s) > .3; }
  ND.view('dinner', { en: 'Dinner', bg: 'Вечеря' }, function () {
    var ds = ND.days(14).filter(function (d) { return d.getDay() !== 1; }).slice(0, 8);
    return '<div class="sv-din"><header>' + ND.pic('sv-table', L('Table laid for dinner by a window', 'Маса, подредена за вечеря до прозорец'), { w: 1200, h: 800, sizes: '100vw', eager: 1 }) + '<div><h1>' + L('Twelve tables, one long evening', 'Дванадесет маси и една дълга вечер') + '</h1></div></header><div class="sv-page"><div class="sv-menu"><div><p class="sv-lead">' + L('The kitchen writes the menu after the boats come in. This is a sample of a summer evening. Open to guests from outside the hotel, closed on Mondays.', 'Кухнята пише менюто, след като се приберат лодките. Това е пример за лятна вечер. Отворено е и за гости извън хотела, в понеделник почиваме.') + '</p>' + MENU.map(function (c) { return '<section><h2>' + T(c[0]) + '</h2><ul>' + c[1].map(function (x) { return '<li><span>' + T(x[0]) + (x[2] ? ' <small>' + L('no meat', 'без месо') + '</small>' : '') + '</span><b>' + eur(x[1]) + '</b></li>'; }).join('') + '</ul></section>'; }).join('') + '</div><figure>' + ND.pic('sv-wine', L('Red wine, grapes and cheese on a table', 'Червено вино, грозде и сирене на масата'), { w: 1200, h: 800, sizes: '(max-width:900px) 100vw, 34vw' }) + '</figure></div>' +
      (TB.ok ? '<section class="sv-tb sv-tbok"><h2>' + L('Your table is waiting', 'Масата ви чака') + '</h2><p class="sv-lead">' + ND.fmt(TB.ok.d) + L(' at ', ' в ') + TB.ok.t + ', ' + TB.ok.n + (TB.ok.n === 1 ? L(' guest', ' гост') : L(' guests', ' гости')) + ', ' + esc(TB.ok.m) + '</p><p><b data-code>' + TB.ok.c + '</b></p><p>' + L('This reservation is simulated. No restaurant received it.', 'Резервацията е симулирана. Никой ресторант не я е получил.') + '</p><button type="button" class="sv-link" data-act="tnew">' + L('Choose another evening', 'Изберете друга вечер') + '</button></section>' :
      '<section class="sv-tb"><h2>' + L('Reserve a table', 'Запазете маса') + '</h2><form data-submit="tbook" novalidate><div class="sv-td" role="group" aria-label="' + L('Evening', 'Вечер') + '">' + ds.map(function (d) { var i = ND.iso(d); return '<button type="button" data-act="tday" data-arg="' + i + '" data-k="td' + i + '" aria-pressed="' + (TB.d === i) + '"><small>' + ND.fmt(d, { weekday: 'short' }) + '</small>' + d.getDate() + '<small>' + (ND.bg ? ['яну', 'фев', 'март', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'][d.getMonth()] : ND.fmt(d, { month: 'short' })) + '</small></button>'; }).join('') + '</div>' + (TB.d ? '<div class="sv-tt" role="group" aria-label="' + L('Time', 'Час') + '">' + TT.map(function (s) { var f = tfree(TB.d, s); return '<button type="button" data-act="ttime" data-arg="' + s + '" data-k="tt' + s + '" aria-pressed="' + (TB.t === s) + '"' + (f ? '' : ' disabled') + '>' + s + (f ? '' : ' <small>' + L('full', 'заето') + '</small>') + '</button>'; }).join('') + '</div>' : '') + '<div class="sv-tf"><label>' + L('Guests', 'Гости') + '<select data-change="tn" data-k="tn">' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<option' + (n === TB.n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label><label>' + L('Name', 'Име') + '<input autocomplete="off" data-input="tm" data-k="tm" value="' + esc(TB.m) + '" aria-describedby="sv-te"></label><button class="sv-btn">' + L('Reserve, simulated', 'Запазете, симулация') + '</button></div><p class="sv-te" id="sv-te" role="alert"></p></form></section>') + '</div></div>';
  });
  ND.on('tday', function (d) { TB.d = d; if (!TB.t || !tfree(d, TB.t)) TB.t = ''; ND.refresh(); }); ND.on('ttime', function (s) { TB.t = s; ND.refresh(); }); ND.on('tn', function (a, el) { TB.n = +el.value; }); ND.on('tm', function (a, el) { TB.m = el.value; });
  ND.on('tbook', function () { var e = !TB.d ? L('Choose an evening.', 'Изберете вечер.') : !TB.t ? L('Choose a time.', 'Изберете час.') : !TB.m.trim() ? L('Write a name for the table.', 'Напишете име за масата.') : ''; $('sv-te').textContent = e; if (e) return; TB.ok = { d: TB.d, t: TB.t, n: TB.n, m: TB.m.trim(), c: ND.code('SD') }; ND.refresh(); document.querySelector('.sv-tb').scrollIntoView({ block: 'center' }); });
  ND.on('tnew', function () { TB.ok = null; TB.d = TB.t = ''; ND.refresh(); });
  ND.start();
})();
