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
  var L = ND.L, H = ND.esc, D = document, $ = function (s) { return D.querySelector(s); };
  var ACC = {
    office: { n: L('Nexora office', 'Офис на Nexora'), d: L('All buildings, the whole team', 'Всички сгради и целият екип'), b: ['meridian', 'atelier', 'linden', 'horizon', 'vita'] },
    prime: { n: L('Prime Property', 'Прайм Пропърти'), d: L('Manager of two office buildings', 'Управител на две офис сгради'), b: ['meridian', 'atelier'] },
    linden: { n: L('Linden Homes', 'Дом Липите'), d: L('Residents association', 'Етажна собственост'), b: ['linden'] }
  };
  var B = {
    meridian: { n: L('Meridian Tower', 'Кула Меридиан'), k: L('Offices, 19 floors', 'Офиси, 19 етажа'), im: 'nx-tower', alt: L('Glass towers seen from the street', 'Стъклени кули, гледани от улицата'), o: 'prime', plan: L('Two visits a month, call out day and night', 'Две посещения месечно, повикване денонощно') },
    atelier: { n: L('Atelier House', 'Сграда Ателие'), k: L('Offices and studios, 7 floors', 'Офиси и ателиета, 7 етажа'), im: 'nx-office', alt: L('Facade with a pattern of small openings', 'Фасада с рисунък от малки отвори'), o: 'prime', plan: L('One visit a month', 'Едно посещение месечно') },
    linden: { n: L('Linden Homes', 'Дом Липите'), k: L('Homes, 10 floors', 'Жилища, 10 етажа'), im: 'nx-homes', alt: L('White facade with a grid of windows', 'Бяла фасада с мрежа от прозорци'), o: 'linden', plan: L('One visit a month, call out day and night', 'Едно посещение месечно, повикване денонощно') },
    horizon: { n: L('Hotel Horizon', 'Хотел Хоризонт'), k: L('Hotel, 13 floors', 'Хотел, 13 етажа'), im: 'nx-hotel', alt: L('Tall hotel building against a pale sky', 'Висока хотелска сграда на фона на светло небе'), o: '', plan: L('Two visits a month, call out day and night', 'Две посещения месечно, повикване денонощно') },
    vita: { n: L('Vita Clinic', 'Клиника Вита'), k: L('Clinic, 5 floors', 'Клиника, 5 етажа'), im: 'nx-clinic', alt: L('White curved interior with arches', 'Бял извит интериор с арки'), o: '', plan: L('Two visits a month, call out day and night', 'Две посещения месечно, повикване денонощно') }
  };
  var G = L('Passenger', 'Пътнически'), LIFT = {
    M1: ['meridian', -2, 18, 13, 2016, G, 11], M2: ['meridian', -2, 18, 13, 2016, G, 3], M3: ['meridian', -2, 4, 21, 2016, L('Goods', 'Товарен'), -1], A1: ['atelier', 0, 6, 8, 2009, G, 4],
    L1: ['linden', -1, 9, 6, 1998, G, 7], L2: ['linden', -1, 9, 8, 2021, G, 0], H1: ['horizon', 0, 12, 10, 2013, G, 9], V1: ['vita', -1, 4, 21, 2018, L('Hospital bed', 'Болничен'), 2]
  };
  var KIND = { stop: L('The lift does not move', 'Асансьорът не тръгва'), door: L('Door does not close well', 'Вратата не се затваря добре'), noise: L('Noise or shaking', 'Шум или вибрации'), button: L('Button or display', 'Бутон или дисплей'), serv: L('Planned service', 'Планово обслужване') };
  var ST = [L('New', 'Нова'), L('Planned', 'Планирана'), L('In work', 'В работа'), L('Closed', 'Приключена')];
  var TE = [L('Ivo', 'Иво'), L('Mila', 'Мила'), L('Stefan', 'Стефан')], SL = ['8:00', '10:00', '13:00', '15:00'];
  var MON = (function () { var t = new Date(), w = t.getDay(); return ND.add(t, w === 0 ? 1 : w === 6 ? 2 : 1 - w); })(), TODAY = new Date();
  var day = function (i) { return ND.add(MON, Math.floor(i / 5) * 7 + i % 5); };
  var nowI = (function () { for (var i = 0; i < 5; i++) if (ND.iso(day(i)) >= ND.iso(TODAY)) return i; return 5; })();
  function open(i) { return !ND.shut(day(i)); }
  var wk0 = (function () { for (var i = nowI; i < 15; i++) if (open(i)) return Math.floor(i / 5); return 0; })();
  function free(v, t, from) { for (var i = from; i < 15; i++) if (open(i)) for (var s = 0; s < 4; s++) if (!v.some(function (x) { return x.t === t && x.d === i && x.s === s; })) return { d: i, s: s }; return null; }
  function seed() {
    var v = [], put = function (id, l, t, f) { var p = free(v, t, f); if (p) v.push({ id: id, l: l, t: t, d: p.d, s: p.s }); };
    [['N-2087', 'M3', 2, nowI], ['N-2085', 'L1', 0, nowI], ['N-2084', 'A1', 1, nowI], ['P-301', 'H1', 0, 0], ['P-302', 'V1', 1, 0], ['P-303', 'M1', 2, 1], ['P-304', 'M2', 2, nowI], ['P-305', 'L2', 0, nowI + 1], ['P-306', 'V1', 1, nowI + 1], ['P-307', 'H1', 0, nowI + 2], ['P-308', 'A1', 1, 6], ['P-309', 'M1', 2, 7], ['P-310', 'L1', 0, 8]].forEach(function (x) { put(x[0], x[1], x[2], x[3]); });
    return { wk: ND.iso(MON), v: v, q: [], r: [
      { id: 'N-2088', l: 'L1', k: 'button', st: 0, a: 0, by: 'linden', t: L('The light on button 4 is out. The lift itself works.', 'Лампата на бутон 4 не свети. Самият асансьор работи.'), c: [] },
      { id: 'N-2087', l: 'M3', k: 'stop', st: 1, a: 0, by: 'prime', t: L('Stopped at level −1 with the doors open. Nobody is inside.', 'Спрял е на ниво −1 с отворени врати. Няма хора вътре.'), c: [[0, L('Switched off from the panel and marked on every floor.', 'Изключен от таблото и обозначен на всички етажи.'), 'office']] },
      { id: 'N-2085', l: 'L1', k: 'noise', st: 1, a: 1, by: 'linden', t: L('Short shake when it leaves the ground floor.', 'Кратко разтърсване при тръгване от партера.'), c: [] },
      { id: 'N-2084', l: 'A1', k: 'door', st: 2, a: 2, by: 'prime', t: L('The door opens again two or three times before it closes.', 'Вратата се отваря отново два или три пъти, преди да се затвори.'), c: [[1, L('The sensor is dirty and its bracket is loose. New bracket ordered.', 'Сензорът е замърсен, а скобата му е разхлабена. Поръчана е нова скоба.'), 'office']] },
      { id: 'N-2079', l: 'V1', k: 'button', st: 3, a: 6, by: 'office', t: L('Display shows the wrong floor.', 'Дисплеят показва грешен етаж.'), c: [[5, L('Display reset and checked on all floors.', 'Дисплеят е нулиран и проверен на всички етажи.'), 'office']] },
      { id: 'N-2076', l: 'H1', k: 'noise', st: 3, a: 9, by: 'office', t: L('Hum between floors 8 and 9.', 'Бучене между етажи 8 и 9.'), c: [[7, L('One guide shoe replaced.', 'Сменена е една водеща обувка.'), 'office']] },
      { id: 'N-2071', l: 'M2', k: 'door', st: 3, a: 14, by: 'prime', t: L('Door on floor 12 closes slowly.', 'Вратата на етаж 12 се затваря бавно.'), c: [[13, L('Closing force adjusted.', 'Силата на затваряне е регулирана.'), 'office']] },
      { id: 'N-2066', l: 'L2', k: 'stop', st: 3, a: 21, by: 'linden', t: L('Stopped after a power cut.', 'Спрял след прекъсване на тока.'), c: [[21, L('Started again after a full check.', 'Пуснат отново след пълна проверка.'), 'office']] }
    ] };
  }
  ND.load({ acc: null, wk: '', v: [], r: [], q: [], f: { q: '', st: 'open', b: '' }, w: wk0, net: 'ok', qf: { fl: 8, n: 2, t: 0, v: 1, o: [] }, rl: 0, tab: 0, wt: 0 });
  if (ND.s.wk !== ND.iso(MON)) { Object.assign(ND.s, seed()); ND.s.w = wk0; }
  var loaded = false, pos = {}, pick = null, newErr = '', draft = {};
  Object.keys(LIFT).forEach(function (k) { pos[k] = LIFT[k][6]; });
  var me = function () { return ND.s.acc || 'office'; }, off = function () { return me() === 'office'; };
  var mine = function (l) { return ACC[me()].b.indexOf(LIFT[l][0]) >= 0; };
  var lifts = function (b) { return Object.keys(LIFT).filter(function (l) { return b ? LIFT[l][0] === b : mine(l); }); };
  var reqs = function () { return ND.s.r.filter(function (r) { return mine(r.l); }); };
  var state = function (l) { var o = ND.s.r.filter(function (r) { return r.l === l && r.st < 3; }); return o.some(function (r) { return r.k === 'stop'; }) ? 2 : o.some(function (r) { return r.k === 'door' || r.k === 'noise'; }) ? 1 : 0; };
  var SN = [L('Running', 'Работи'), L('Under watch', 'Под наблюдение'), L('Stopped', 'Спрян')], IC = ['<path d="M5 10.500l3.500 3.500L15 7"/>', '<path d="M10 5v6M10 14v.6"/>', '<path d="M6 6l8 8M14 6l-8 8"/>'];
  var badge = function (l) { var s = state(l); return '<span class="nx-st s' + s + '"><svg viewBox="0 0 20 20" aria-hidden="true">' + IC[s] + '</svg>' + SN[s] + '</span>'; };
  var pill = function (r) { return '<span class="nx-pl p' + r.st + '">' + ST[r.st] + '</span>'; };
  var ago = function (n) { return n === 0 ? L('today', 'днес') : n === 1 ? L('yesterday', 'вчера') : ND.fmt(ND.add(TODAY, -n), { day: 'numeric', month: 'long' }); };
  var fl = function (n) { return n < 0 ? '−' + -n : n === 0 ? L('G', 'П') : '' + n; };
  var visit = function (id) { return ND.s.v.filter(function (v) { return v.id === id; })[0]; };
  var when = function (v) { return ND.fmt(day(v.d), { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + SL[v.s]; };
  var get = function (id) { return ND.s.r.filter(function (r) { return r.id === id; })[0]; };
  var save = function () { ND.save(); ND.refresh(); };

  function shaft(l, big) {
    var x = LIFT[l], n = x[2] - x[1] + 1, p = pos[l] - x[1], s = state(l);
    return '<span class="nx-sh s' + s + (big ? ' big' : '') + '" style="--n:' + n + ';--p:' + p + '" aria-hidden="true"><span class="nx-fl"></span><span class="nx-cab" data-cab="' + l + '"><b>' + fl(pos[l]) + '</b></span></span>';
  }
  function login() {
    return '<section class="nx-in"><div class="nx-pan"><h1>' + L('Every lift and every visit in one place', 'Всеки асансьор и всяко посещение на едно място') + '</h1><p>' + L('Choose who you are. Each account sees its own buildings, requests and prices. No password is needed in this demo.', 'Изберете кой сте. Всеки профил вижда своите сгради, заявки и цени. В това демо не е нужна парола.') + '</p><ul>' + Object.keys(ACC).map(function (k, i) { return '<li><button type="button" data-act="login" data-arg="' + k + '"><i>' + L('OPL', 'ОПЛ')[i] + '</i><span><b>' + ACC[k].n + '</b>' + ACC[k].d + '</span></button></li>'; }).join('') + '</ul></div>' + ND.pic('nx-shaft', L('Looking up through a round shaft towards the light', 'Поглед нагоре през кръгла шахта към светлината'), { w: 1600, h: 1200, sizes: '(max-width:900px) 100vw, 55vw', eager: 1 }) + '</section>';
  }
  function home() {
    var ls = lifts(), run = ls.filter(function (l) { return state(l) < 2; }).length, open1 = reqs().filter(function (r) { return r.st < 3; }), next = ND.s.v.filter(function (v) { return mine(v.l) && v.d >= nowI; }).sort(function (a, b) { return a.d - b.d || a.s - b.s; }).slice(0, 5);
    return '<section class="nx-hm"><div class="nx-h"><h1>' + (run === ls.length ? L('All ' + ls.length + ' lifts are running', 'Работят всичките ' + ls.length + ' асансьора') : L(run + ' of ' + ls.length + ' lifts are running', 'Работят ' + run + ' от ' + ls.length + ' асансьора')) + '</h1><a class="nx-b" href="#/new">' + L('Report a problem', 'Съобщете за проблем') + '</a></div>' +
      '<ul class="nx-wall">' + ls.map(function (l) { return '<li><a href="#/lift/' + l + '">' + shaft(l) + '<span class="nx-nm"><b>' + l + '</b>' + badge(l) + '<small>' + B[LIFT[l][0]].n + '</small></span></a></li>'; }).join('') + '</ul></section>' +
      '<div class="nx-two"><section><h2>' + L('Waiting', 'Чакащи заявки') + '</h2>' + (open1.length ? '<ul class="nx-ls">' + open1.map(line).join('') + '</ul>' : '<p class="nx-mt">' + L('No open requests. A good day.', 'Няма отворени заявки. Добър ден.') + '</p>') + '</section><section><h2>' + L('Next visits', 'Следващи посещения') + '</h2><ul class="nx-ls">' + next.map(function (v) { return '<li><a href="' + (get(v.id) ? '#/requests/' + v.id : '#/lift/' + v.l) + '"><span><b>' + (get(v.id) ? KIND[get(v.id).k] : KIND.serv) + '</b><small>' + v.l + ', ' + B[LIFT[v.l][0]].n + '</small></span><span class="nx-r">' + ND.fmt(day(v.d), { weekday: 'short', day: 'numeric', month: 'short' }) + '<small>' + SL[v.s] + ', ' + TE[v.t] + '</small></span></a></li>'; }).join('') + '</ul></section></div>';
  }
  function line(r) { return '<li><a href="#/requests/' + r.id + '"><span><b>' + KIND[r.k] + '</b><small>' + r.l + ', ' + B[LIFT[r.l][0]].n + ', ' + ago(r.a) + '</small></span>' + pill(r) + '</a></li>'; }

  ND.shell = function () {
    var v = D.body.dataset.view, inn = v !== 'home' || ND.s.acc;
    if (v !== 'home' && !ND.s.acc) { ND.s.acc = 'office'; ND.save(); }
    D.body.classList.toggle('nx-out', !inn);
    if (v === 'home') $('[data-hv]').innerHTML = ND.s.acc ? home() : login();
    var n = reqs().filter(function (r) { return r.st < 3; }).length, b = $('[data-n]'); b.textContent = n; b.hidden = !n;
    var h = $('[data-home]'); if (v === 'home') h.setAttribute('aria-current', 'page'); else h.removeAttribute('aria-current');
    $('[data-acc]').innerHTML = ND.s.acc ? '<p><b>' + ACC[me()].n + '</b></p><button type="button" data-act="out">' + L('Change account', 'Сменете профила') + '</button>' : '';
  };
  ND.on('login', function (a) { ND.s.acc = a; ND.s.f = { q: '', st: 'open', b: '' }; loaded = false; ND.save(); ND.shell(); scrollTo(0, 0); ND.say(L('Signed in as ', 'Влязохте като ') + ACC[a].n); });
  ND.on('out', function () { ND.s.acc = null; ND.save(); ND.menu(false); if (location.hash === '#/' || !location.hash) { ND.shell(); scrollTo(0, 0); } else ND.go('#/'); });
  ND.on('reset', function () { var a = ND.s.acc; Object.assign(ND.s, seed(), { acc: a, net: 'ok', f: { q: '', st: 'open', b: '' }, qf: { fl: 8, n: 2, t: 0, v: 1, o: [] } }); loaded = false; pick = null; save(); ND.say(L('Sample data restored', 'Примерните данни са възстановени')); });
  var gone = function () { return '<div class="nx-pg nx-emp"><h1>' + L('This is not in your account', 'Това не е във вашия профил') + '</h1><p>' + L('It belongs to another building or no longer exists.', 'Принадлежи на друга сграда или вече не съществува.') + '</p><a class="nx-b" href="#/">' + L('To your lifts', 'Към вашите асансьори') + '</a></div>'; };

  /* one lift: call it to a floor */
  ND.view('lift', function (l) { return l || L('Lift', 'Асансьор'); }, function (l) {
    var x = LIFT[l]; if (!x || !mine(l)) return gone(); var s = state(l), f = []; for (var i = x[2]; i >= x[1]; i--) f.push(i);
    var h = ND.s.r.filter(function (r) { return r.l === l; }), nv = ND.s.v.filter(function (v) { return v.l === l && v.d >= nowI; }).sort(function (a, b) { return a.d - b.d; })[0];
    return '<div class="nx-pg nx-lift"><div class="nx-car">' + shaft(l, 1) + '<div class="nx-key"><p class="nx-dis" data-dis aria-live="polite">' + fl(pos[l]) + '</p><div role="group" aria-label="' + L('Send the cabin to a floor', 'Изпратете кабината на етаж') + '">' + f.map(function (n) { return '<button type="button" data-act="call" data-arg="' + l + ',' + n + '"' + (s === 2 ? ' disabled' : '') + (n === pos[l] ? ' class="on"' : '') + '>' + fl(n) + '</button>'; }).join('') + '</div></div></div>' +
      '<div><a class="nx-back" href="#/buildings/' + x[0] + '">' + B[x[0]].n + '</a><div class="nx-h"><h1>' + l + '</h1>' + badge(l) + '</div><p class="nx-ld">' + (s === 2 ? L('The lift is switched off until the visit. The buttons do not answer.', 'Асансьорът е изключен до посещението. Бутоните не отговарят.') : L('Press a floor on the panel. The cabin goes there, as in a remote test after a repair.', 'Натиснете етаж на панела. Кабината отива там, както при дистанционна проба след ремонт.')) + '</p><dl class="nx-dl"><div><dt>' + L('Type', 'Вид') + '</dt><dd>' + x[5] + '</dd></div><div><dt>' + L('Capacity', 'Капацитет') + '</dt><dd>' + x[3] + L(' people', ' души') + '</dd></div><div><dt>' + L('Installed', 'Монтиран') + '</dt><dd>' + x[4] + '</dd></div><div><dt>' + L('Next visit', 'Следващо посещение') + '</dt><dd>' + (nv ? when(nv) : L('not planned', 'не е планирано')) + '</dd></div></dl><p class="nx-row"><a class="nx-b" href="#/new/' + l + '">' + L('Report a problem', 'Съобщете за проблем') + '</a></p><h2>' + L('History', 'История') + '</h2>' + (h.length ? '<ul class="nx-ls">' + h.map(line).join('') + '</ul>' : '<p class="nx-mt">' + L('No requests for this lift yet.', 'Още няма заявки за този асансьор.') + '</p>') + '</div></div>';
  });
  ND.on('call', function (a, el) {
    a = a.split(','); var l = a[0], to = +a[1], x = LIFT[l], sh = el.closest('.nx-car'), from = pos[l], t = ND.reduced ? 0 : Math.min(2600, 300 + Math.abs(to - from) * 170), cab = sh.querySelector('.nx-cab'), dis = sh.querySelector('[data-dis]'); if (to === from) return;
    pos[l] = to; cab.style.transitionDuration = t + 'ms'; cab.parentNode.style.setProperty('--p', to - x[1]); sh.querySelectorAll('.nx-key button').forEach(function (b) { b.classList.toggle('on', b === el); });
    dis.textContent = (to > from ? '↑ ' : '↓ ') + fl(to); cab.firstChild.textContent = ''; setTimeout(function () { if (pos[l] !== to) return; dis.textContent = fl(to); cab.firstChild.textContent = fl(to); }, t);
  });

  /* requests: loading, error, empty and normal state */
  function list() {
    var f = ND.s.f, q = f.q.trim().toLowerCase();
    return reqs().filter(function (r) { return (f.st === 'all' || (f.st === 'open' ? r.st < 3 : r.st === +f.st)) && (!f.b || LIFT[r.l][0] === f.b) && (!q || (r.id + ' ' + r.l + ' ' + KIND[r.k] + ' ' + r.t + ' ' + B[LIFT[r.l][0]].n).toLowerCase().indexOf(q) >= 0); });
  }
  function rows() {
    if (ND.s.net === 'err') return '<div class="nx-emp" role="alert"><h2>' + L('The list did not arrive', 'Списъкът не пристигна') + '</h2><p>' + L('Nothing is lost. Check your connection and try again.', 'Нищо не е загубено. Проверете връзката и опитайте отново.') + '</p><button type="button" class="nx-b" data-act="net" data-arg="ok">' + L('Try again', 'Опитайте отново') + '</button></div>';
    if (!loaded) { setTimeout(function () { loaded = true; var e = $('[data-rows]'); if (e) e.innerHTML = rows(); }, 700); return '<div class="nx-sk" role="status"><span class="nx-vh">' + L('Loading requests', 'Заявките се зареждат') + '</span><i></i><i></i><i></i><i></i></div>'; }
    var r = list(); if (!r.length) return '<div class="nx-emp"><h2>' + L('Nothing matches', 'Няма съвпадения') + '</h2><p>' + L('Remove a filter or search for a lift number, for example L1.', 'Махнете филтър или потърсете номер на асансьор, например L1.') + '</p><button type="button" class="nx-b2" data-act="clr">' + L('Clear search and filters', 'Изчистете търсенето и филтрите') + '</button></div>';
    return '<table class="nx-t"><caption>' + r.length + (r.length === 1 ? L(' request', ' заявка') : L(' requests', ' заявки')) + '</caption><thead><tr><th scope="col">' + L('Number', 'Номер') + '</th><th scope="col">' + L('Problem', 'Проблем') + '</th><th scope="col">' + L('Lift', 'Асансьор') + '</th><th scope="col">' + L('Received', 'Получена') + '</th><th scope="col">' + L('Status', 'Състояние') + '</th></tr></thead><tbody>' + r.map(function (x) { return '<tr><td><a href="#/requests/' + x.id + '">' + x.id + '</a></td><th scope="row">' + KIND[x.k] + '</th><td>' + x.l + ', ' + B[LIFT[x.l][0]].n + '</td><td>' + ago(x.a) + '</td><td>' + pill(x) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  ND.view('requests', function (id) { return id || L('Requests', 'Заявки'); }, function (id) {
    if (id) return one(id); var f = ND.s.f, sel = function (v, c, n) { return '<option value="' + v + '"' + (v === c ? ' selected' : '') + '>' + n + '</option>'; };
    return '<div class="nx-pg"><div class="nx-h"><h1>' + L('Requests', 'Заявки') + '</h1><a class="nx-b" href="#/new">' + L('New request', 'Нова заявка') + '</a></div><div class="nx-fil"><p><label for="nx-q">' + L('Search', 'Търсене') + '</label><input id="nx-q" type="search" value="' + H(f.q) + '" data-input="q" data-k="q" placeholder="' + L('Number, lift or word', 'Номер, асансьор или дума') + '"></p><p><label for="nx-s">' + L('Status', 'Състояние') + '</label><select id="nx-s" data-change="fst" data-k="s">' + sel('open', f.st, L('All open', 'Всички отворени')) + sel('all', f.st, L('All', 'Всички')) + ST.map(function (s, i) { return sel('' + i, f.st, s); }).join('') + '</select></p>' + (ACC[me()].b.length > 1 ? '<p><label for="nx-b">' + L('Building', 'Сграда') + '</label><select id="nx-b" data-change="fb" data-k="b">' + sel('', f.b, L('All', 'Всички')) + ACC[me()].b.map(function (b) { return sel(b, f.b, B[b].n); }).join('') + '</select></p>' : '') + '<p class="nx-net"><label for="nx-n">' + L('Connection', 'Връзка') + '</label><select id="nx-n" data-change="net2" data-k="n">' + sel('ok', ND.s.net, L('Works', 'Работи')) + sel('slow', ND.s.net, L('Load again', 'Заредете отново')) + sel('err', ND.s.net, L('Interrupted', 'Прекъсната')) + '</select></p></div><div data-rows>' + rows() + '</div></div>';
  });
  var re = function () { ND.save(); $('[data-rows]').innerHTML = rows(); };
  ND.on('q', function (a, el) { ND.s.f.q = el.value; re(); }); ND.on('fst', function (a, el) { ND.s.f.st = el.value; re(); }); ND.on('fb', function (a, el) { ND.s.f.b = el.value; re(); });
  ND.on('clr', function () { ND.s.f = { q: '', st: 'all', b: '' }; save(); });
  ND.on('net', function (v) { ND.s.net = v; loaded = false; save(); }); ND.on('net2', function (a, el) { ND.s.net = el.value === 'err' ? 'err' : 'ok'; loaded = false; save(); });
  function one(id) {
    var r = get(id); if (!r || !mine(r.l)) return gone(); var v = visit(id), act = '';
    if (off() && r.st === 0) act = '<h2>' + L('Who can go', 'Кой може да отиде') + '</h2><ul class="nx-te">' + TE.map(function (n, t) { var p = free(ND.s.v, t, nowI); return '<li><span><b>' + n + '</b>' + (p ? L('first free: ', 'първи свободен час: ') + when(p) : L('no free time in these three weeks', 'няма свободен час в тези три седмици')) + '</span>' + (p ? '<button type="button" class="nx-b" data-act="assign" data-arg="' + id + ',' + t + '">' + L('Send ', 'Изпратете ') + n + '</button>' : '') + '</li>'; }).join('') + '</ul>';
    if (off() && r.st === 1) act = '<button type="button" class="nx-b" data-act="start" data-arg="' + id + '">' + L('The technician is on site', 'Техникът е на място') + '</button>';
    if (off() && r.st === 2) act = '<form data-submit="close" data-arg="' + id + '" novalidate><label for="nx-done">' + L('What was done', 'Какво е направено') + '</label><textarea id="nx-done" rows="3" aria-describedby="nx-ce">' + '</textarea><p class="nx-er" id="nx-ce" role="alert">' + newErr + '</p><button class="nx-b">' + L('Close the request', 'Приключете заявката') + '</button></form>';
    if (!off() && r.st < 3) act = '<form data-submit="note" data-arg="' + id + '" novalidate><label for="nx-done">' + L('Add a message', 'Добавете съобщение') + '</label><textarea id="nx-done" rows="3" aria-describedby="nx-ce"></textarea><p class="nx-er" id="nx-ce" role="alert">' + newErr + '</p><button class="nx-b">' + L('Add, simulated', 'Добавете, симулация') + '</button></form>';
    return '<div class="nx-pg nx-one"><a class="nx-back" href="#/requests">' + L('All requests', 'Всички заявки') + '</a><div class="nx-h"><h1>' + KIND[r.k] + '</h1>' + pill(r) + '</div><ol class="nx-stp">' + ST.map(function (s, i) { return '<li class="' + (i < r.st || r.st === 3 ? 'past' : '') + (i === r.st ? ' now' : '') + '"' + (i === r.st ? ' aria-current="step"' : '') + '>' + s + '</li>'; }).join('') + '</ol><div class="nx-two"><section><dl class="nx-dl"><div><dt>' + L('Number', 'Номер') + '</dt><dd>' + r.id + '</dd></div><div><dt>' + L('Lift', 'Асансьор') + '</dt><dd><a href="#/lift/' + r.l + '">' + r.l + '</a>, ' + B[LIFT[r.l][0]].n + '</dd></div><div><dt>' + L('Reported by', 'Съобщена от') + '</dt><dd>' + ACC[r.by].n + ', ' + ago(r.a) + '</dd></div>' + (v ? '<div><dt>' + L('Visit', 'Посещение') + '</dt><dd>' + TE[v.t] + ', ' + when(v) + (off() && r.st < 2 ? ' <a href="#/schedule">' + L('move it', 'преместете го') + '</a>' : '') + '</dd></div>' : '') + '</dl></section><section class="nx-talk"><p><b>' + ACC[r.by].n + '</b>' + H(r.t) + '</p>' + r.c.map(function (c) { return '<p class="' + (c[2] === 'office' ? 'us' : '') + '"><b>' + ACC[c[2]].n + ', ' + ago(c[0]) + '</b>' + H(c[1]) + '</p>'; }).join('') + '</section></div><div class="nx-act">' + act + '</div></div>';
  }
  ND.on('assign', function (a) { a = a.split(','); var p = free(ND.s.v, +a[1], nowI), r = get(a[0]); ND.s.v.push({ id: a[0], l: r.l, t: +a[1], d: p.d, s: p.s }); r.st = 1; save(); ND.say(TE[+a[1]] + ', ' + when(p)); });
  ND.on('start', function (id) { get(id).st = 2; save(); });
  var text = function () { var t = $('#nx-done').value.trim(); if (!t) { $('#nx-ce').textContent = L('Write a sentence first.', 'Първо напишете едно изречение.'); $('#nx-done').focus(); } return t; };
  ND.on('close', function (id) { var t = text(); if (!t) return; var r = get(id); r.c.push([0, t, 'office']); r.st = 3; ND.s.v = ND.s.v.filter(function (v) { return v.id !== id; }); save(); ND.say(L('Request closed. ', 'Заявката е приключена. ') + r.l + ': ' + SN[state(r.l)].toLowerCase()); });
  ND.on('note', function (id) { var t = text(); if (!t) return; get(id).c.push([0, t, me()]); save(); ND.say(L('Message added', 'Съобщението е добавено')); });

  ND.view('new', { en: 'New request', bg: 'Нова заявка' }, function (l) {
    var c = draft.l || (LIFT[l] && mine(l) ? l : lifts()[0]);
    return '<div class="nx-pg nx-one"><h1>' + L('What is wrong?', 'Какъв е проблемът?') + '</h1><form class="nx-new" data-submit="send" novalidate><p class="nx-warn"><b>' + L('Is someone trapped in the cabin?', 'Има ли човек, заседнал в кабината?') + '</b> ' + L('In a real service you would call the emergency number at once. This demo has none.', 'При истинска услуга веднага бихте се обадили на аварийния телефон. В това демо няма такъв.') + '</p><p><label for="nx-l">' + L('Lift', 'Асансьор') + '</label><select id="nx-l">' + lifts().map(function (x) { return '<option value="' + x + '"' + (x === c ? ' selected' : '') + '>' + x + ', ' + B[LIFT[x][0]].n + '</option>'; }).join('') + '</select></p><fieldset><legend>' + L('Problem', 'Проблем') + '</legend><div class="nx-ks">' + ['stop', 'door', 'noise', 'button'].map(function (k) { return '<label><input type="radio" name="k" value="' + k + '"' + (draft.k === k ? ' checked' : '') + '><span>' + KIND[k] + '</span></label>'; }).join('') + '</div><p class="nx-er" id="nx-e1" role="alert"></p></fieldset><p><label for="nx-d">' + L('What do you see or hear?', 'Какво виждате или чувате?') + '</label><textarea id="nx-d" rows="4" aria-describedby="nx-e2"></textarea></p><p class="nx-er" id="nx-e2" role="alert"></p><button class="nx-b">' + L('Send, simulated', 'Изпратете, симулация') + '</button></form></div>';
  });
  ND.on('send', function () {
    var k = $('[name=k]:checked'), t = $('#nx-d').value.trim(); $('#nx-e1').textContent = k ? '' : L('Choose what is closest.', 'Изберете най-близкото.'); $('#nx-e2').textContent = t ? '' : L('One sentence is enough for the technician to bring the right part.', 'Едно изречение е достатъчно, за да вземе техникът правилната част.');
    if (!k) return $('[name=k]').focus(); if (!t) return $('#nx-d').focus();
    var n = Math.max.apply(null, ND.s.r.map(function (r) { return +r.id.slice(2); })) + 1, r = { id: 'N-' + n, l: $('#nx-l').value, k: k.value, st: 0, a: 0, by: me(), t: t, c: [] }; ND.s.r.unshift(r); ND.save(); ND.go('#/sent/' + r.id);
  });
  ND.view('sent', { en: 'Request received', bg: 'Заявката е приета' }, function (id) { var r = get(id); if (!r || !mine(r.l)) return gone(); return '<div class="nx-pg nx-emp nx-ok"><p class="nx-lit" aria-hidden="true"><svg viewBox="0 0 20 20">' + IC[0] + '</svg></p><h1>' + L('Received', 'Приета') + '</h1><p>' + L('Request ', 'Заявка ') + '<b data-code>' + id + '</b>, ' + r.l + '. ' + L('In the real app the office and the technician would be notified now. Here nothing leaves your browser.', 'В истинско приложение сега офисът и техникът биха получили известие. Тук нищо не напуска браузъра ви.') + '</p><p class="nx-row"><a class="nx-b" href="#/requests/' + id + '">' + L('Open the request', 'Отворете заявката') + '</a><a class="nx-l" href="#/">' + L('To your lifts', 'Към вашите асансьори') + '</a></p></div>'; });

  /* schedule: pick a visit, then a free place */
  ND.view('schedule', { en: 'Schedule', bg: 'График' }, function () {
    var w = ND.s.w, ds = [0, 1, 2, 3, 4].map(function (i) { return w * 5 + i; }), pk = pick && visit(pick);
    var cell = function (d, s, t) {
      var v = ND.s.v.filter(function (x) { return x.d === d && x.s === s && x.t === t && mine(x.l); })[0], busy = ND.s.v.some(function (x) { return x.d === d && x.s === s && x.t === t; }), past = d < nowI, r = v && get(v.id), st = r ? r.st : 1;
      if (v) return '<button type="button" class="nx-v' + (r ? ' rq' : '') + (pick === v.id ? ' on' : '') + '" data-act="pick" data-arg="' + v.id + '" data-k="' + v.id + '"' + (off() && !past && st < 2 ? ' aria-pressed="' + (pick === v.id) + '"' : ' disabled') + '><b>' + v.l + '</b><span>' + (r ? KIND[r.k] : KIND.serv) + '</span></button>';
      if (pk && !busy && !past && open(d)) return '<button type="button" class="nx-fr" data-act="move" data-arg="' + d + ',' + s + ',' + t + '" aria-label="' + L('Move here: ', 'Преместете тук: ') + TE[t] + ', ' + ND.fmt(day(d)) + ', ' + SL[s] + '">' + SL[s] + '</button>';
      return '<span class="nx-e">' + (busy && !off() ? L('taken', 'заето') : '') + '</span>';
    };
    return '<div class="nx-pg"><div class="nx-h"><h1>' + L('Schedule', 'График') + '</h1><div class="nx-wk"><button type="button" data-act="week" data-arg="-1" data-k="wp"' + (w ? '' : ' disabled') + '>' + L('Earlier', 'По-рано') + '</button><p>' + ND.fmt(day(w * 5), { day: 'numeric', month: 'long' }) + L(' to ', ' до ') + ND.fmt(day(w * 5 + 4), { day: 'numeric', month: 'long' }) + '</p><button type="button" data-act="week" data-arg="1" data-k="wn"' + (w < 2 ? '' : ' disabled') + '>' + L('Later', 'По-късно') + '</button></div></div><p class="nx-ld" role="status">' + (pk ? pk.l + ': ' + L('choose a free time. ', 'изберете свободен час. ') + '<button type="button" class="nx-l" data-act="pick" data-arg="">' + L('Leave it where it is', 'Оставете го на мястото му') + '</button>' : off() ? L('Choose a visit and then a free time to move it.', 'Изберете посещение и после свободен час, за да го преместите.') : L('Your visits. Only the office can move them.', 'Вашите посещения. Само офисът може да ги мести.')) + '</p><div class="nx-cal">' + ds.map(function (d) {
      var o = open(d); return '<section class="' + (ND.iso(day(d)) === ND.iso(TODAY) ? 'td' : '') + (d < nowI ? ' past' : '') + '"><h2>' + ND.fmt(day(d), { weekday: 'long', day: 'numeric' }) + '</h2>' + (o ? TE.map(function (n, t) { return '<div class="nx-tc"><h3>' + n + '</h3>' + SL.map(function (h, s) { return '<div class="nx-c"><small>' + h + '</small>' + cell(d, s, t) + '</div>'; }).join('') + '</div>'; }).join('') : '<p class="nx-hol">' + L('Holiday. Emergencies only.', 'Почивен ден. Само аварии.') + '</p>') + '</section>';
    }).join('') + '</div></div>';
  });
  ND.on('week', function (n) { ND.s.w = Math.max(0, Math.min(2, ND.s.w + +n)); save(); });
  ND.on('pick', function (id) { pick = pick === id || !id ? null : id; ND.refresh(); });
  ND.on('move', function (a) { a = a.split(','); var v = visit(pick); v.d = +a[0]; v.s = +a[1]; v.t = +a[2]; pick = null; save(); ND.say(v.l + ': ' + TE[v.t] + ', ' + when(v)); });

  ND.view('buildings', function (b) { return B[b] ? B[b].n : L('Buildings', 'Сгради'); }, function (b) {
    if (b) {
      if (!B[b] || ACC[me()].b.indexOf(b) < 0) return gone(); var x = B[b], r = reqs().filter(function (q) { return LIFT[q.l][0] === b; });
      return '<div class="nx-pg nx-bl"><div class="nx-bh">' + ND.pic(x.im, x.alt, { w: 1200, h: 800, sizes: '(max-width:900px) 100vw, 45vw', eager: 1 }) + '<div><a class="nx-back" href="#/buildings">' + L('All buildings', 'Всички сгради') + '</a><h1>' + x.n + '</h1><dl class="nx-dl"><div><dt>' + L('Building', 'Сграда') + '</dt><dd>' + x.k + '</dd></div><div><dt>' + L('Agreement', 'Договор') + '</dt><dd>' + x.plan + '</dd></div><div><dt>' + L('Account', 'Профил') + '</dt><dd>' + (x.o ? ACC[x.o].n : x.n) + '</dd></div></dl></div></div><ul class="nx-wall">' + lifts(b).map(function (l) { return '<li><a href="#/lift/' + l + '">' + shaft(l) + '<span class="nx-nm"><b>' + l + '</b>' + badge(l) + '<small>' + LIFT[l][5] + '</small></span></a></li>'; }).join('') + '</ul><h2>' + L('Requests', 'Заявки') + '</h2>' + (r.length ? '<ul class="nx-ls">' + r.map(line).join('') + '</ul>' : '<p class="nx-mt">' + L('None yet.', 'Още няма.') + '</p>') + '</div>';
    }
    return '<div class="nx-pg"><h1>' + L('Buildings', 'Сгради') + '</h1><ul class="nx-bs">' + ACC[me()].b.map(function (k, i) { var x = B[k], bad = lifts(k).filter(function (l) { return state(l); }).length; return '<li><a href="#/buildings/' + k + '">' + ND.pic(x.im, x.alt, { w: 1200, h: 800, sizes: '(max-width:700px) 100vw, 30vw', eager: i < 2 }) + '<span><b>' + x.n + '</b><small>' + x.k + '</small></span><span class="nx-r">' + lifts(k).length + (lifts(k).length === 1 ? L(' lift', ' асансьор') : L(' lifts', ' асансьора')) + '<small>' + (bad ? bad + L(' need attention', bad === 1 ? ' изисква внимание' : ' изискват внимание') : L('all in order', 'всичко е наред')) + '</small></span></a></li>'; }).join('') + '</ul></div>';
  });

  /* quotation: an illustrative price, personal to the account */
  var QT = [[L('Passenger', 'Пътнически'), 0], [L('Goods', 'Товарен'), 12], [L('Hospital', 'Болничен'), 18]], QO = [[L('Call out day and night', 'Повикване денонощно'), 14], [L('Remote monitoring', 'Дистанционно наблюдение'), 9], [L('Small parts included', 'Включени дребни части'), 11]];
  function price() { var f = ND.s.qf, o = f.o.reduce(function (a, i) { return a + QO[i][1]; }, 0), unit = Math.round((34 + f.fl * 1.5 + QT[f.t][1]) * (f.v === 2 ? 1.7 : 1)), have = off() ? 0 : lifts().length, all = (unit + o) * f.n, cut = have >= 4 ? Math.round(all * .08) : have >= 2 ? Math.round(all * .04) : 0; return { u: unit, o: o, all: all, cut: cut, t: all - cut, have: have }; }
  ND.view('quote', { en: 'Quote', bg: 'Оферта' }, function () {
    var f = ND.s.qf, mq = ND.s.q.filter(function (q) { return q.a === me(); });
    var rng = function (k, n, a, b) { return '<p><label for="nx-' + k + '">' + n + '</label><span class="nx-rg"><input type="range" id="nx-' + k + '" min="' + a + '" max="' + b + '" value="' + f[k] + '" data-input="qf" data-arg="' + k + '" data-k="r' + k + '"><output for="nx-' + k + '" data-o="' + k + '">' + f[k] + '</output></span></p>'; }, seg = function (k, n, o) { return '<fieldset><legend>' + n + '</legend><div class="nx-ks">' + o.map(function (x) { return '<label><input type="radio" name="' + k + '" data-change="qs" data-arg="' + k + ',' + x[0] + '"' + (f[k] === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') + '</div></fieldset>'; };
    return '<div class="nx-pg"><h1>' + L('Price for one more building', 'Цена за още една сграда') + '</h1><p class="nx-ld">' + L('Illustrative prices without VAT. ', 'Илюстративни цени без ДДС. ') + (off() ? L('Sign in as a customer and the price takes their lifts into account.', 'Влезте като клиент и цената ще отчете неговите асансьори.') : L('The price takes the lifts you already have with us into account.', 'Цената отчита асансьорите, които вече поддържаме при вас.')) + '</p><div class="nx-qu"><div>' + rng('n', L('Lifts', 'Асансьори'), 1, 8) + rng('fl', L('Floors', 'Етажи'), 2, 40) + seg('t', L('Type', 'Вид'), QT.map(function (x, i) { return [i, x[0]]; })) + seg('v', L('Visits a month', 'Посещения месечно'), [[1, L('One', 'Едно')], [2, L('Two', 'Две')]]) + '<fieldset><legend>' + L('Add', 'Добавете') + '</legend><div class="nx-ks">' + QO.map(function (x, i) { return '<label><input type="checkbox" data-change="qo" data-arg="' + i + '"' + (f.o.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + x[0] + '</span></label>'; }).join('') + '</div></fieldset></div><aside data-sum>' + sum() + '</aside></div><section class="nx-sv"><h2>' + L('Saved quotes', 'Запазени оферти') + '</h2>' + (mq.length ? '<ul class="nx-ls">' + mq.map(function (q) { return '<li><div><span><b>' + q.id + '</b><small>' + q.d + '</small></span><span class="nx-r">' + ND.eur(q.p) + '<small>' + L('a month', 'на месец') + '</small></span>' + (q.ok ? '<span class="nx-pl p3">' + L('Accepted', 'Приета') + '</span>' : '<button type="button" class="nx-b2" data-act="acc" data-arg="' + q.id + '">' + L('Accept, simulated', 'Приемете, симулация') + '</button>') + '</div></li>'; }).join('') + '</ul>' : '<p class="nx-mt">' + L('Save a quote and it stays here for this account.', 'Запазете оферта и тя остава тук за този профил.') + '</p>') + '</section></div>';
  });
  function sum() { var f = ND.s.qf, p = price(), r = function (a, b) { return '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>'; }; return '<p class="nx-big"><b data-total>' + ND.eur(p.t) + '</b>' + L(' a month', ' на месец') + '</p><dl>' + r(L('Service of one lift', 'Обслужване на един асансьор'), ND.eur(p.u)) + (p.o ? r(L('Additions for one lift', 'Допълнения за един асансьор'), ND.eur(p.o)) : '') + r(f.n + (f.n === 1 ? L(' lift', ' асансьор') : L(' lifts', ' асансьора')), ND.eur(p.all)) + (p.cut ? r(L('Because you have ' + p.have + ' with us', 'Защото вече поддържаме ' + p.have + ' при вас'), '−' + ND.eur(p.cut)) : '') + '</dl><button type="button" class="nx-b" data-act="saveq">' + L('Save the quote', 'Запазете офертата') + '</button>'; }
  ND.on('qf', function (k, el) { ND.s.qf[k] = +el.value; ND.save(); $('[data-o="' + k + '"]').textContent = el.value; $('[data-sum]').innerHTML = sum(); });
  ND.on('qs', function (a) { a = a.split(','); ND.s.qf[a[0]] = +a[1]; ND.save(); $('[data-sum]').innerHTML = sum(); });
  ND.on('qo', function (i, el) { i = +i; ND.s.qf.o = ND.s.qf.o.filter(function (x) { return x !== i; }); if (el.checked) ND.s.qf.o.push(i); ND.save(); $('[data-sum]').innerHTML = sum(); });
  ND.on('saveq', function () { var f = ND.s.qf, q = { a: me(), id: 'Q-' + (411 + ND.s.q.length), p: price().t, d: f.n + (f.n === 1 ? L(' lift', ' асансьор') : L(' lifts', ' асансьора')) + ', ' + f.fl + L(' floors', ' етажа') }; ND.s.q.unshift(q); save(); ND.say(L('Saved: ', 'Запазена: ') + q.id); });
  ND.on('acc', function (id) { ND.s.q.forEach(function (q) { if (q.id === id) q.ok = 1; }); save(); ND.say(L('Accepted in this demo. Nothing was signed.', 'Приета в това демо. Нищо не е подписано.')); });

  /* report: planned visits against calls, six months, simulated */
  var MO = [6, 5, 4, 3, 2, 1].map(function (n) { return new Date(TODAY.getFullYear(), TODAY.getMonth() - n, 1); }), mn = function (d, s) { return s && ND.bg ? ['яну', 'фев', 'мар', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'][d.getMonth()] : d.toLocaleDateString(ND.bg ? 'bg-BG' : 'en-GB', { month: s ? 'short' : 'long' }); };
  function data() { var k = lifts().length; return MO.map(function (d, i) { return [Math.round(k * (1.25 + (i % 2) * .12)), Math.max(1, Math.round(k * [1.1, .95, 1, .7, .55, .5][i]))]; }); }
  function chart() {
    var W = 720, HH = 300, d = data(), mx = Math.ceil(Math.max.apply(null, [].concat.apply([], d)) / 4) * 4, x0 = 34, bw = 22, g = (W - x0) / 6, y = function (v) { return 14 + (HH - 48) * (1 - v / mx); }, C = ['#0B7DB0', '#B8501A'];
    var bar = function (x, v, c) { var t = y(v), b = y(0); return '<path d="M' + x + ' ' + b + 'V' + (t + 4) + 'q0 -4 4 -4h' + (bw - 8) + 'q4 0 4 4V' + b + 'z" fill="' + c + '"/>'; };
    return '<svg viewBox="0 0 ' + W + ' ' + HH + '" role="img" aria-label="' + L('Planned visits and calls for six months. The same numbers are in the table.', 'Планови посещения и повиквания за шест месеца. Същите числа са в таблицата.') + '">' + [0, 1, 2, 3, 4].map(function (i) { var v = mx / 4 * i; return '<path d="M' + x0 + ' ' + y(v) + 'H' + W + '" stroke="#dfe5e7"/><text x="' + (x0 - 8) + '" y="' + (y(v) + 5) + '" text-anchor="end">' + v + '</text>'; }).join('') + d.map(function (v, i) { var c = x0 + g * i + g / 2; return '<g data-m="' + i + '"><rect x="' + (c - g / 2) + '" y="0" width="' + g + '" height="' + HH + '" fill="transparent"/>' + bar(c - bw - 1, v[0], C[0]) + bar(c + 1, v[1], C[1]) + '<text x="' + c + '" y="' + (HH - 10) + '" text-anchor="middle">' + mn(MO[i], 1) + '</text></g>'; }).join('') + '</svg>';
  }
  ND.view('report', { en: 'Report', bg: 'Отчет' }, function () {
    var d = data(), a = d[0][1], b = d[5][1], P = L('Planned visits', 'Планови посещения'), Q = L('Calls for a problem', 'Повиквания за проблем');
    return '<div class="nx-pg"><div class="nx-h"><h1>' + L('Calls fell from ' + a + ' to ' + b + ' a month', 'Повикванията намаляха от ' + a + ' на ' + b + ' месечно') + '</h1></div><p class="nx-ld">' + L('Simulated numbers for the lifts in this account.', 'Симулирани числа за асансьорите в този профил.') + '</p><div class="nx-rh"><p class="nx-leg"><i style="background:#0B7DB0"></i>' + P + '<i style="background:#B8501A"></i>' + Q + '</p><div class="nx-seg" role="group" aria-label="' + L('View', 'Изглед') + '"><button type="button" data-act="tab" data-arg="0" data-k="t0" aria-pressed="' + !ND.s.tab + '">' + L('Chart', 'Графика') + '</button><button type="button" data-act="tab" data-arg="1" data-k="t1" aria-pressed="' + !!ND.s.tab + '">' + L('Table', 'Таблица') + '</button></div></div>' + (ND.s.tab ? '<table class="nx-t nx-num"><thead><tr><th scope="col">' + L('Month', 'Месец') + '</th><th scope="col">' + P + '</th><th scope="col">' + Q + '</th></tr></thead><tbody>' + d.map(function (v, i) { return '<tr><th scope="row">' + mn(MO[i]) + '</th><td>' + v[0] + '</td><td>' + v[1] + '</td></tr>'; }).join('') + '</tbody></table>' : '<div class="nx-ch" data-ch>' + chart() + '<p data-tip hidden></p></div>') + '<p class="nx-row"><button type="button" class="nx-b2" data-act="csv">' + L('Download as CSV', 'Изтеглете като CSV') + '</button></p></div>';
  }, function () {
    var c = $('[data-ch]'); if (!c) return; var t = c.querySelector('[data-tip]'), d = data();
    var show = function (e) { var g = e.target.closest('[data-m]'); if (!g) { t.hidden = true; return; } var i = +g.dataset.m, r = g.getBoundingClientRect(), p = c.getBoundingClientRect(); t.innerHTML = '<b>' + mn(MO[i]) + '</b>' + L('Planned visits: ', 'Планови посещения: ') + d[i][0] + '<br>' + L('Calls: ', 'Повиквания: ') + d[i][1]; t.hidden = false; t.style.left = Math.max(0, Math.min(p.width - t.offsetWidth, r.left - p.left + r.width / 2 - t.offsetWidth / 2)) + 'px'; };
    c.addEventListener('pointermove', show); c.addEventListener('pointerdown', show); c.addEventListener('pointerleave', function () { t.hidden = true; });
  });
  ND.on('tab', function (v) { ND.s.tab = +v; save(); });
  ND.on('csv', function () { var t = '\ufeff' + L('Month;Planned visits;Calls', 'Месец;Планови посещения;Повиквания') + '\r\n' + data().map(function (v, i) { return mn(MO[i]) + ' ' + MO[i].getFullYear() + ';' + v.join(';'); }).join('\r\n'), a = D.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = 'nexora-report.csv'; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); ND.say(L('File saved', 'Файлът е запазен')); });
  ND.start();
})();
