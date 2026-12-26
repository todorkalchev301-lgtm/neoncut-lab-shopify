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
  function T(a) { return typeof a === 'string' ? a : a[ND.bg ? 1 : 0]; }
  var F0 = { loc: 'all', type: 'all', min: 0, max: 500000, beds: 0, sort: 'new', view: 'list' };
  var S = ND.load({ f: Object.assign({}, F0), fav: [], m: { price: 240000, dep: 20, rate: 3.2, yrs: 25 }, req: {}, v: {} });
  var D = { hill: { n: ['Linden Hill', 'Липов хълм'], p: '0,0 360,0 300,330 0,380', c: [165, 178], t: '#eceee6', r: -14 }, harbour: { n: ['Old Harbour', 'Старото пристанище'], p: '0,380 300,330 380,620 0,620', c: [165, 500], t: '#f1ede4', r: 8 }, river: { n: ['Riverside', 'Край реката'], p: '360,0 500,0 540,300 460,620 380,620 300,330', c: [412, 300], t: '#eaefe9', r: 2 }, station: { n: ['Station Quarter', 'Гаров квартал'], p: '500,0 1000,0 1000,260 540,300', c: [765, 140], t: '#eeeeea', r: -3 }, green: { n: ['Green Edge', 'Зелен край'], p: '540,300 1000,260 1000,620 460,620', c: [745, 455], t: '#e6ecdf', r: 12 } };
  /* id, type, district, x, y, price, area, bedrooms, baths, year, energy, pictures, name, text */
  var H = [
    ['h1', 'house', 'green', 835, 405, 428000, 214, 4, 3, 1968, 'C', ['es-h1', 'es-i11', 'es-i9', 'es-i4'], ['House with the tall windows', 'Къща с високите прозорци'], ['Built in the sixties and opened up in 2021. The living room runs from the street to the garden.', 'Строена през шестдесетте години, преустроена през 2021. Дневната минава от улицата до градината.']],
    ['a5', 'flat', 'station', 640, 175, 148000, 58, 1, 1, 1938, 'D', ['es-a5', 'es-i10', 'es-i2'], ['One bedroom behind a yellow balcony', 'Двустаен зад жълт балкон'], ['Third floor, five minutes from the trains. The balcony takes two chairs and a table.', 'Трети етаж, на пет минути от гарата. На балкона се събират два стола и маса.']],
    ['h2', 'house', 'hill', 95, 110, 365000, 176, 3, 2, 1954, 'D', ['es-h2', 'es-i7', 'es-i12'], ['Dark house under the pines', 'Тъмната къща под боровете'], ['A quiet dead end street. The attic is one large room with a round window.', 'Тиха задънена улица. Таванът е една голяма стая с кръгъл прозорец.']],
    ['a1', 'flat', 'river', 395, 440, 212000, 84, 2, 1, 1979, 'B', ['es-a1', 'es-i6', 'es-i4'], ['Two bedrooms with a river view', 'Тристаен с гледка към реката'], ['Ninth floor with a lift. The building was insulated in 2019.', 'Девети етаж с асансьор. Сградата е санирана през 2019.']],
    ['h4', 'house', 'harbour', 210, 545, 462000, 198, 4, 2, 2003, 'B', ['es-h4', 'es-i8', 'es-i9'], ['Timber house on the water', 'Дървена къща над водата'], ['Its own jetty and a deck on three sides. Heated by a heat pump.', 'Собствен кей и тераса от три страни. Отопление с термопомпа.']],
    ['a2', 'flat', 'hill', 235, 235, 189000, 76, 2, 1, 1926, 'D', ['es-a2', 'es-i9', 'es-i8'], ['Second floor with the old tree', 'Втори етаж до старото дърво'], ['High ceilings, original doors and a tree that fills the bedroom window.', 'Високи тавани, запазени врати и дърво, което изпълва прозореца на спалнята.']],
    ['h6', 'house', 'green', 690, 350, 338000, 162, 3, 2, 1996, 'C', ['es-h6', 'es-i3', 'es-i12'], ['Family house with two garages', 'Семейна къща с два гаража'], ['School and playground on the next corner. The garden faces south.', 'Училище и площадка на следващия ъгъл. Градината е на юг.']],
    ['a3', 'flat', 'station', 830, 95, 164000, 62, 1, 1, 2008, 'B', ['es-a3', 'es-i1', 'es-i5'], ['Top floor with a wide balcony', 'Последен етаж с широк балкон'], ['A straight view over the roofs. Parking space in the yard is included.', 'Открита гледка над покривите. Паркомястото в двора е включено.']],
    ['h3', 'house', 'green', 900, 530, 279000, 118, 3, 1, 1972, 'D', ['es-h3', 'es-i7', 'es-i1'], ['One floor and a red door', 'Един етаж и червена врата'], ['No stairs at all. The kitchen was replaced last year.', 'Без нито едно стълбище. Кухнята е сменена миналата година.']],
    ['a4', 'flat', 'harbour', 95, 440, 256000, 97, 3, 2, 1974, 'C', ['es-a4', 'es-i11', 'es-i6'], ['Three bedrooms on a round corner', 'Четиристаен на заоблен ъгъл'], ['The balcony follows the curve of the building, so the sun moves with you.', 'Балконът следва извивката на сградата и слънцето се мести с вас.']],
    ['h5', 'house', 'hill', 175, 60, 489000, 246, 5, 3, 1931, 'C', ['es-h5', 'es-i7', 'es-i12', 'es-i4'], ['Stone house with a balcony', 'Каменна къща с балкон'], ['The largest home we have. Two families lived here, and it still divides easily.', 'Най-големият ни имот. Тук са живели две семейства и още се разделя лесно.']],
    ['a6', 'flat', 'river', 345, 205, 119000, 44, 1, 1, 1962, 'E', ['es-a6', 'es-i10', 'es-i5'], ['Small, bright and close to everything', 'Малък, светъл и близо до всичко'], ['Fourth floor without a lift. Needs a new bathroom, and the price says so.', 'Четвърти етаж без асансьор. Банята е за ремонт и цената го показва.']]
  ].map(function (a, i) { return { id: a[0], type: a[1], d: a[2], x: a[3], y: a[4], p: a[5], m: a[6], b: a[7], w: a[8], yr: a[9], e: a[10], img: a[11], n: a[12], t: a[13], i: i }; }), by = {}; H.forEach(function (h) { by[h.id] = h; });
  function k(p) { return ND.bg ? Math.round(p / 1000) + '\u00a0хил.\u00a0€' : '€' + Math.round(p / 1000) + 'k'; }
  function sz(n) { return /a[45]$|i6$|i10$/.test(n) ? { w: 1000, h: 1000 } : /-i/.test(n) ? { w: 1200, h: 800 } : { w: 1400, h: 933 }; }
  function pic(n, alt, s, e) { var o = sz(n); o.sizes = s; o.eager = e; return ND.pic(n, alt, o); }
  function bd(b) { return b + ' ' + (b === 1 ? L('bedroom', 'спалня') : L('bedrooms', 'спални')); }
  function m2(x) { return ND.num(x, x % 1 ? 1 : 0) + L(' m²', ' м²'); }
  /* the drawn city */
  var base = '';
  function city() {
    if (base) return base; var s = '<svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>', g = '';
    Object.keys(D).forEach(function (q) {
      var d = D[q]; s += '<clipPath id="cp-' + q + '"><polygon points="' + d.p + '"/></clipPath>'; g += '<polygon class="ds" data-d="' + q + '" points="' + d.p + '" fill="' + d.t + '"/><g clip-path="url(#cp-' + q + ')"><g transform="rotate(' + d.r + ' ' + d.c[0] + ' ' + d.c[1] + ')">';
      for (var x = -300; x < 340; x += 25) for (var y = -330; y < 340; y += 21) { var r = ND.rand(q + x + ':' + y); if (r > (q === 'green' ? .34 : q === 'hill' ? .55 : .74)) { if (r > .93 || q === 'green' && r > .7) g += '<circle cx="' + (d.c[0] + x + 14) + '" cy="' + (d.c[1] + y + 12) + '" r="' + (3 + r * 4).toFixed(1) + '" fill="#b9cfae"/>'; continue; } g += '<rect x="' + (d.c[0] + x) + '" y="' + (d.c[1] + y) + '" width="' + (9 + r * 13).toFixed(1) + '" height="' + (7 + (r * 91 % 1) * 8).toFixed(1) + '" fill="#d3d6cc"/>'; }
      g += '</g></g>';
    });
    s += '</defs>' + g + '<path d="M0 380L300 330L540 300L1000 260M360 0L300 330L380 620M500 0L540 300L460 620M0 200L330 165M160 0L200 620M700 0L760 620M540 440L1000 420M520 130L1000 110" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M462-20C400 120 512 210 446 330S372 520 424 640" fill="none" stroke="#c4dbe0" stroke-width="40"/><path d="M0 590C120 560 200 610 300 600S380 640 380 640H0z" fill="#c4dbe0"/><path d="M540-10C620 70 860 60 1010 180" fill="none" stroke="#5f6f69" stroke-width="3"/><path d="M540-10C620 70 860 60 1010 180" fill="none" stroke="#5f6f69" stroke-width="9" stroke-dasharray="2 8"/></svg>';
    return base = s;
  }
  function pins(list, hot) { return list.map(function (h) { return '<a class="es-pin' + (hot === h.id ? ' is-hot' : '') + '" href="#/home/' + h.id + '" data-pin="' + h.id + '" style="left:' + h.x / 10 + '%;top:' + h.y / 6.2 + '%" aria-label="' + T(h.n) + ', ' + eur(h.p) + '"><span>' + k(h.p) + '</span></a>'; }).join(''); }
  function found(f, skipLoc) { f = f || S.f; var r = H.filter(function (h) { return (skipLoc || f.loc === 'all' || h.d === f.loc) && (f.type === 'all' || h.type === f.type) && h.p <= f.max && h.p >= f.min && h.b >= f.beds; }); if (f.sort === 'low') r.sort(function (a, b) { return a.p - b.p; }); if (f.sort === 'high') r.sort(function (a, b) { return b.p - a.p; }); if (f.sort === 'big') r.sort(function (a, b) { return b.m - a.m; }); return r; }
  function hn(n) { return n + ' ' + (n === 1 ? L('home', 'имот') : L('homes', 'имота')); }
  function sel(id, o, cur, lab) { return '<label>' + lab + '<select data-change="flt" data-arg="' + id + '" data-k="flt-' + id + '">' + o.map(function (x) { return '<option value="' + x[0] + '"' + (String(cur) === String(x[0]) ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>'; }
  function filters() { var f = S.f; return sel('loc', [['all', L('Anywhere in the city', 'Навсякъде в града')]].concat(Object.keys(D).map(function (d) { return [d, T(D[d].n)]; })), f.loc, L('Where', 'Къде')) + sel('type', [['all', L('Any', 'Всички')], ['flat', L('Apartment', 'Апартамент')], ['house', L('House', 'Къща')]], f.type, L('Type', 'Вид')) + sel('beds', [[0, L('Any', 'Без значение')], [1, '1+'], [2, '2+'], [3, '3+'], [4, '4+']], f.beds, L('Bedrooms', 'Спални')) + '<label class="es-rng">' + L('Price up to ', 'Цена до ') + '<span class="o">' + eur(f.max) + '</span><input type="range" min="100000" max="500000" step="10000" value="' + f.max + '" data-input="max" data-k="flt-max"></label>'; }
  ND.shell = function () {
    document.querySelectorAll('[data-n]').forEach(function (b) { b.textContent = S.fav.length; b.hidden = !S.fav.length; });
    if (location.hash.indexOf('#/') === 0 && location.hash.length > 2) return;
    keep($('es-form'), filters()); var r = found(); $('es-go').textContent = r.length ? L('Show ', 'Покажете ') + hn(r.length) : L('Nothing fits yet', 'Още нищо не отговаря');
    $('es-hmap').innerHTML = city() + Object.keys(D).map(function (d) { var n = found(null, 1).filter(function (h) { return h.d === d; }).length; return '<button type="button" class="es-ds" data-act="dist" data-arg="' + d + '" data-k="ds-' + d + '" aria-pressed="' + (S.f.loc === d) + '" style="left:' + D[d].c[0] / 10 + '%;top:' + D[d].c[1] / 6.2 + '%"><b>' + T(D[d].n) + '</b><small>' + hn(n) + '</small></button>'; }).join(''); light();
    $('es-new').innerHTML = [H[0], H[2], H[6]].map(function (h, i) { return card(h, i ? '(max-width:800px) 100vw, 33vw' : '(max-width:800px) 100vw, 60vw'); }).join('');
    $('es-hplan').innerHTML = plan(H[3], hr); $('es-hread').innerHTML = readRoom(H[3], hr); keep($('es-hcalc'), calc());
  };
  function keep(el, html) { var a = document.activeElement, q = a && el.contains(a) && a.getAttribute('data-k'); el.innerHTML = html; if (q) { var n = el.querySelector('[data-k="' + q + '"]'); if (n) n.focus({ preventScroll: true }); } }
  function light() { document.querySelectorAll('#es-hmap .ds').forEach(function (p) { p.classList.toggle('is-on', p.dataset.d === S.f.loc); }); }
  ND.on('dist', function (d) { S.f.loc = S.f.loc === d ? 'all' : d; ND.save(); ND.refresh(); var n = document.querySelector('#es-hmap [data-k="ds-' + d + '"]'); if (n) n.focus({ preventScroll: true }); });
  ND.on('flt', function (id, el) { S.f[id] = id === 'beds' ? +el.value : el.value; ND.save(); ND.refresh(); });
  ND.on('max', function (a, el) { S.f.max = +el.value; ND.save(); ND.refresh(); });
  ND.on('find', function () { ND.go('#/homes'); });
  function fav(h, big) { var on = S.fav.indexOf(h.id) > -1; return '<button type="button" class="es-fav' + (big ? ' b' : '') + '" data-act="fav" data-arg="' + h.id + '" data-k="fav-' + h.id + '" aria-pressed="' + on + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg><span' + (big ? '' : ' class="nd-vh"') + '>' + (on ? L('Saved', 'Запазен') : L('Save', 'Запазете')) + (big ? '' : ': ' + T(h.n)) + '</span></button>'; }
  ND.on('fav', function (id) { var i = S.fav.indexOf(id); if (i < 0) S.fav.push(id); else S.fav.splice(i, 1); ND.save(); ND.refresh(); ND.say(i < 0 ? L('Saved. You can compare saved homes.', 'Запазено. Можете да сравните запазените имоти.') : L('Removed from saved.', 'Махнато от любими.')); });
  function card(h, s) { return '<article class="es-card" data-hover="' + h.id + '"><a href="#/home/' + h.id + '" data-k="c-' + h.id + '">' + pic(h.img[0], '', s || '(max-width:800px) 100vw, 34vw') + '<strong>' + eur(h.p) + '</strong><h3>' + T(h.n) + '</h3></a><p>' + T(D[h.d].n) + ', ' + m2(h.m) + ', ' + bd(h.b) + '</p>' + fav(h) + '</article>'; }
  ND.view('homes', { en: 'Homes for sale', bg: 'Имоти за продажба' }, function () {
    var r = found(), f = S.f;
    return '<div class="es-cat"><div class="es-cl"><header><h1>' + (f.loc === 'all' ? L('Homes for sale', 'Имоти за продажба') : T(D[f.loc].n)) + '</h1></header><div class="es-filters">' + filters() + sel('sort', [['new', L('Newest', 'Най-нови')], ['low', L('Lowest price', 'Най-ниска цена')], ['high', L('Highest price', 'Най-висока цена')], ['big', L('Largest', 'Най-големи')]], f.sort, L('Order', 'Подредба')) + '</div><div class="es-bar"><p role="status">' + hn(r.length) + '</p><button type="button" class="es-link" data-act="clear">' + L('Clear filters', 'Изчистете филтрите') + '</button><button type="button" class="es-tog" data-act="tog" data-k="tog">' + (f.view === 'map' ? L('Show the list', 'Покажете списъка') : L('Show the map', 'Покажете картата')) + '</button></div>' + (r.length ? '<div class="es-list">' + r.map(function (h) { return card(h); }).join('') + '</div>' : '<div class="es-none"><h2>' + L('Nothing fits all of this', 'Нищо не отговаря на всичко') + '</h2><p>' + L('Try a higher price or one bedroom less.', 'Опитайте с по-висока цена или с една спалня по-малко.') + '</p><button type="button" class="es-btn" data-act="clear">' + L('Clear filters', 'Изчистете филтрите') + '</button></div>') + '</div><div class="es-cm' + (f.view === 'map' ? ' is-on' : '') + '"><div class="es-map">' + city() + pins(r) + '</div></div></div>';
  }, function () { document.querySelectorAll('.es-cm .ds').forEach(function (p) { p.classList.toggle('is-on', p.dataset.d === S.f.loc); }); });
  ND.on('clear', function () { var v = S.f.view; S.f = Object.assign({}, F0, { view: v }); ND.save(); ND.refresh(); }); ND.on('tog', function () { S.f.view = S.f.view === 'map' ? 'list' : 'map'; ND.save(); ND.refresh(); });
  ['mouseover', 'focusin'].forEach(function (e) { document.addEventListener(e, function (ev) { var c = ev.target.closest && ev.target.closest('[data-hover]'); document.querySelectorAll('.es-pin').forEach(function (p) { p.classList.toggle('is-hot', !!c && p.dataset.pin === c.dataset.hover); }); }); });
  /* floor plans: rooms as [name, x, y, w, h] on a 100 by 70 grid */
  var N = { l: ['Living room', 'Дневна'], k: ['Kitchen', 'Кухня'], b: ['Bedroom', 'Спалня'], w: ['Bathroom', 'Баня'], h: ['Hall', 'Коридор'], o: ['Study', 'Кабинет'] };
  var PL = { 1: [['l', 0, 0, 58, 42], ['k', 58, 0, 42, 28], ['h', 0, 42, 40, 28], ['w', 40, 42, 22, 28], ['b', 62, 28, 38, 42]].map(function (r) { return r[0] === 'l' ? ['l', 0, 0, 62, 42] : r[0] === 'k' ? ['k', 62, 0, 38, 28] : r; }), 2: [['l', 0, 0, 46, 40], ['k', 46, 0, 26, 40], ['b', 72, 0, 28, 40], ['h', 0, 40, 38, 30], ['w', 38, 40, 22, 30], ['b', 60, 40, 40, 30]], 3: [['l', 0, 0, 44, 38], ['k', 44, 0, 28, 24], ['b', 72, 0, 28, 38], ['h', 44, 24, 28, 14], ['b', 0, 38, 34, 32], ['w', 34, 38, 22, 32], ['b', 56, 38, 44, 32]], 4: [['l', 0, 0, 40, 40], ['k', 40, 0, 28, 26], ['b', 68, 0, 32, 26], ['h', 40, 26, 60, 14], ['b', 0, 40, 30, 30], ['w', 30, 40, 18, 30], ['b', 48, 40, 26, 30], ['b', 74, 40, 26, 30]] }; PL[5] = [['l', 0, 0, 36, 40], ['k', 36, 0, 24, 26], ['b', 60, 0, 20, 26], ['b', 80, 0, 20, 26], ['h', 36, 26, 64, 14], ['b', 0, 40, 26, 30], ['w', 26, 40, 18, 30], ['b', 44, 40, 28, 30], ['b', 72, 40, 28, 30]];
  function rooms(h) { var o = []; PL[h.b].forEach(function (r) { if (r[0] !== 'w' || h.w < 2) return o.push(r); var side = r[3] >= r[4]; for (var i = 0; i < h.w; i++) o.push(side ? ['w', r[1] + i * r[3] / h.w, r[2], r[3] / h.w, r[4]] : ['w', r[1], r[2] + i * r[4] / h.w, r[3], r[4] / h.w]); }); return o; }
  function rm(h, i) { var r = rooms(h)[i], a = h.m * r[3] * r[4] / 7000; return { n: T(N[r[0]]), a: Math.round(a * 10) / 10, w: Math.sqrt(a * r[3] / r[4]), d: Math.sqrt(a * r[4] / r[3]) }; }
  function plan(h, on) { return '<div class="es-plan"><svg viewBox="-3 -3 106 76" role="group" aria-label="' + L('Floor plan', 'Етажен план') + '">' + rooms(h).map(function (r, i) { var q = rm(h, i), cx = r[1] + r[3] / 2, cy = r[2] + r[4] / 2, v = r[3] < 24 && r[4] > 20; return '<g class="rm' + (on === i ? ' is-on' : '') + '" tabindex="0" role="button" aria-pressed="' + (on === i) + '" data-act="rm" data-arg="' + h.id + ',' + i + '" data-k="rm-' + h.id + i + '" aria-label="' + q.n + ', ' + m2(q.a) + '"><rect x="' + r[1] + '" y="' + r[2] + '" width="' + r[3] + '" height="' + r[4] + '"/><text x="' + cx + '" y="' + (cy - .6) + '"' + (v ? ' transform="rotate(-90 ' + cx + ' ' + cy + ')"' : '') + '><tspan x="' + cx + '">' + q.n + '</tspan><tspan x="' + cx + '" dy="4.200">' + m2(q.a) + '</tspan></text></g>'; }).join('') + '</svg></div>'; }
  var hr = 0, pr = {};
  function readRoom(h, i) { var q = rm(h, i); return '<b>' + q.n + '</b>' + m2(q.a) + ', ' + L('about ', 'около ') + ND.num(q.w, 1) + ' × ' + ND.num(q.d, 1) + L(' m', ' м'); }
  ND.on('rm', function (a) { var p = a.split(','); if (location.hash.indexOf('#/home/') === 0) pr[p[0]] = +p[1]; else hr = +p[1]; ND.refresh(); var n = document.querySelector('[data-k="rm-' + p[0] + p[1] + '"]'); if (n) n.focus({ preventScroll: true }); });
  document.addEventListener('keydown', function (e) { var g = e.target.closest && e.target.closest('g.rm'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  /* mortgage: standard annuity */
  function pay(m) { var loan = m.price * (1 - m.dep / 100), n = m.yrs * 12, i = m.rate / 1200, a = i ? loan * i / (1 - Math.pow(1 + i, -n)) : loan / n; return { loan: loan, a: a, total: a * n, int: a * n - loan }; }
  function sl(id, lab, v, min, max, st, show) { return '<label class="es-rng">' + lab + '<span class="o">' + show + '</span><input type="range" min="' + min + '" max="' + max + '" step="' + st + '" value="' + v + '" data-input="mort" data-arg="' + id + '" data-k="mt-' + id + '"></label>'; }
  function calc() { var m = S.m, q = pay(m); return '<div class="es-calc"><div class="es-sl">' + sl('price', L('Price of the home', 'Цена на имота'), m.price, 100000, 500000, 1000, eur(m.price)) + sl('dep', L('Own money', 'Собствени средства'), m.dep, 10, 60, 1, m.dep + '%, ' + eur(Math.round(m.price * m.dep / 100))) + sl('rate', L('Yearly interest', 'Годишна лихва'), m.rate, 1, 8, .1, ND.num(m.rate, 1) + '%') + sl('yrs', L('Term', 'Срок'), m.yrs, 5, 30, 1, m.yrs + L(' years', ' години')) + '</div><div class="es-res"><p>' + L('Every month', 'Всеки месец') + '</p><strong data-monthly>' + eur(Math.round(q.a)) + '</strong><div class="es-stack" aria-hidden="true"><i style="flex:' + q.loan + '"></i><i style="flex:' + q.int + '"></i></div><dl><div><dt><i></i>' + L('Loan', 'Кредит') + '</dt><dd data-loan>' + eur(Math.round(q.loan)) + '</dd></div><div><dt><i class="t"></i>' + L('Interest over the term', 'Лихва за целия срок') + '</dt><dd data-int>' + eur(Math.round(q.int)) + '</dd></div></dl></div></div>'; }
  ND.on('mort', function (id, el) { S.m[id] = +el.value; ND.save(); ND.refresh(); });
  ND.view('mortgage', { en: 'Mortgage calculator', bg: 'Ипотечен калкулатор' }, function () {
    return '<div class="es-page"><header class="es-ph"><h1>' + L('What would it cost a month?', 'Колко ще струва на месец?') + '</h1></header>' + calc() + '<section class="es-ass"><h2>' + L('How we count', 'Как смятаме') + '</h2><ul><li>' + L('Equal monthly payments for the whole term, with interest that stays the same.', 'Равни месечни вноски за целия срок и лихва, която не се променя.') + '</li><li>' + L('Payment = loan × r ÷ (1 − (1 + r) to the power of −n), where r is the yearly interest divided by 12 and n is the number of months.', 'Вноска = кредит × r ÷ (1 − (1 + r) на степен −n), където r е годишната лихва, разделена на 12, а n е броят месеци.') + '</li><li>' + L('Bank fees, insurance, taxes and the notary are not included.', 'Банкови такси, застраховки, данъци и нотариус не са включени.') + '</li><li>' + L('The starting interest of 3.2% is an example, not an offer from a bank.', 'Началната лихва от 3,2% е пример, а не оферта от банка.') + '</li></ul></section></div>';
  });
  /* one home */
  var shot = 0, lh = '';
  ND.view('home', function (id) { return by[id] ? T(by[id].n) : L('Not found', 'Няма такъв имот'); }, function (id) {
    var h = by[id]; if (!h) return '<div class="es-page"><h1>' + L('There is no such home', 'Няма такъв имот') + '</h1><p><a class="es-link" href="#/homes">' + L('All homes', 'Всички имоти') + '</a></p></div>'; if (lh !== id) { lh = id; shot = 0; S.m.price = h.p; }
    var i = pr[id] || 0, near = H.filter(function (x) { return x !== h; }).sort(function (a, b) { return Math.abs(a.p - h.p) - Math.abs(b.p - h.p); }).slice(0, 3), q = pay({ price: h.p, dep: 20, rate: 3.2, yrs: 25 });
    return '<div class="es-home"><div class="es-gal"><div class="es-shot">' + pic(h.img[shot], T(h.n) + ', ' + L('picture ', 'снимка ') + (shot + 1) + L(' of ', ' от ') + h.img.length, '(max-width:1000px) 100vw, 66vw', 1) + '</div><div class="es-ths" role="group" aria-label="' + L('Pictures', 'Снимки') + '">' + h.img.map(function (n, j) { return '<button type="button" data-act="shot" data-arg="' + j + '" data-k="sh' + j + '" aria-pressed="' + (j === shot) + '" aria-label="' + L('Picture ', 'Снимка ') + (j + 1) + '">' + pic(n, '', '140px') + '</button>'; }).join('') + '</div></div><div class="es-info"><p class="es-price" data-price>' + eur(h.p) + '</p><h1>' + T(h.n) + '</h1><p>' + T(h.t) + '</p><dl class="es-spec">' + [[L('District', 'Квартал'), T(D[h.d].n)], [L('Living area', 'Площ'), m2(h.m)], [L('Bedrooms', 'Спални'), h.b], [L('Bathrooms', 'Бани'), h.w], [L('Built', 'Строеж'), h.yr], [L('Energy class', 'Енергиен клас'), h.e], [L('Per square metre', 'На квадратен метър'), eur(Math.round(h.p / h.m))]].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl><div class="es-act"><button type="button" class="es-btn" data-act="toview">' + L('Ask for a viewing', 'Заявете оглед') + '</button>' + fav(h, 1) + '</div></div></div><div class="es-page es-under"><section class="es-pl"><div><h2>' + L('Floor plan', 'Етажен план') + '</h2><p class="es-read" aria-live="polite">' + readRoom(h, i) + '</p><p class="es-small">' + L('Drawn for the demo. Sizes are proportional to the living area.', 'Начертан за демото. Размерите са пропорционални на площта.') + '</p></div>' + plan(h, i) + '</section><section class="es-where"><h2>' + L('Where it is', 'Къде се намира') + '</h2><div class="es-map s">' + city() + pins([h], h.id) + '</div></section><section class="es-mini"><h2>' + L('About ', 'Около ') + eur(Math.round(q.a)) + L(' a month', ' на месец') + '</h2><p>' + L('With 20% own money, 3.2% interest and 25 years.', 'При 20% собствени средства, 3,2% лихва и 25 години.') + ' <a class="es-link" href="#/mortgage">' + L('Change the numbers', 'Променете числата') + '</a></p></section>' + viewing(h) + '<section><h2>' + L('Close to this price', 'Близо до тази цена') + '</h2><div class="es-list t">' + near.map(function (x) { return card(x); }).join('') + '</div></section></div>';
  });
  ND.on('shot', function (j) { shot = +j; ND.refresh(); });
  ND.on('toview', function () { var v = $('es-view'); v.scrollIntoView({ behavior: ND.reduced ? 'auto' : 'smooth' }); var b = v.querySelector('button:not(:disabled)'); if (b) b.focus({ preventScroll: true }); });
  function slots(id, d) { return ['10:00', '11:30', '14:00', '16:30', '18:00'].filter(function (t) { return ND.rand('es' + id + d + t) > .38; }); }
  function viewing(h) {
    var v = S.v, r = S.req[h.id]; if (r) return '<section class="es-view" id="es-view"><h2>' + L('Viewing requested', 'Огледът е заявен') + '</h2><p class="es-lead">' + ND.fmt(r.d) + L(' at ', ' в ') + r.t + ', ' + (r.how === 'video' ? L('by video', 'по видео') : L('in person', 'на място')) + '. ' + L('Number ', 'Номер ') + '<b data-code>' + r.code + '</b>.</p><p>' + L('This request is simulated. No agent received it and nobody will call.', 'Заявката е симулирана. Никой брокер не я е получил и никой няма да се обади.') + '</p><button type="button" class="es-btn" data-act="unview" data-arg="' + h.id + '">' + L('Change the time', 'Променете часа') + '</button></section>';
    if (v.id !== h.id) { S.v = v = { id: h.id, how: 'visit', d: '', t: '', name: v.name || '' }; }
    var days = ND.days(16).filter(function (d) { return !ND.shut(d); }).slice(0, 8);
    return '<section class="es-view" id="es-view"><h2>' + L('Ask for a viewing', 'Заявете оглед') + '</h2><form data-submit="view" data-arg="' + h.id + '" novalidate><div class="es-ch" role="group" aria-label="' + L('How', 'Как') + '">' + [['visit', L('In person', 'На място')], ['video', L('By video', 'По видео')]].map(function (x) { return '<button type="button" data-act="v-how" data-arg="' + x[0] + '" data-k="vh' + x[0] + '" aria-pressed="' + (v.how === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><div class="es-ch" role="group" aria-label="' + L('Day', 'Ден') + '">' + days.map(function (d) { var iso = ND.iso(d), n = slots(h.id, iso).length; return '<button type="button" data-act="v-d" data-arg="' + iso + '" data-k="vd' + iso + '" aria-pressed="' + (v.d === iso) + '"' + (n ? '' : ' disabled') + '>' + ND.fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }) + '</button>'; }).join('') + '</div>' + (v.d ? '<div class="es-ch" role="group" aria-label="' + L('Time', 'Час') + '">' + slots(h.id, v.d).map(function (t) { return '<button type="button" data-act="v-t" data-arg="' + t + '" data-k="vt' + t + '" aria-pressed="' + (v.t === t) + '">' + t + '</button>'; }).join('') + '</div>' : '') + '<div class="es-vf"><label>' + L('Your name', 'Вашето име') + '<input name="name" autocomplete="off" data-input="v-n" data-k="vn" value="' + esc(v.name) + '"></label><button class="es-btn" type="submit" data-k="vgo">' + L('Send the simulated request', 'Изпратете симулирана заявка') + '</button></div><p class="es-err" role="alert"></p><p class="es-small">' + ND.demoNote + '</p></form></section>';
  }
  ND.on('v-how', function (x) { S.v.how = x; ND.save(); ND.refresh(); }); ND.on('v-d', function (x) { S.v.d = x; if (slots(S.v.id, x).indexOf(S.v.t) < 0) S.v.t = ''; ND.save(); ND.refresh(); }); ND.on('v-t', function (x) { S.v.t = x; ND.save(); ND.refresh(); }); ND.on('v-n', function (a, el) { S.v.name = el.value; ND.save(); });
  ND.on('view', function (id, f) { var v = S.v, e = !v.d ? L('Choose a day.', 'Изберете ден.') : !v.t ? L('Choose a time.', 'Изберете час.') : !v.name.trim() ? L('Write a name. Any name works in the demo.', 'Напишете име. В демото става всяко име.') : ''; if (e) { f.querySelector('.es-err').textContent = e; return; } S.req[id] = { d: v.d, t: v.t, how: v.how, code: ND.code('ES') }; ND.save(); ND.refresh(); $('es-view').scrollIntoView({ block: 'center' }); ND.say(L('Simulated request saved.', 'Симулираната заявка е запазена.')); });
  ND.on('unview', function (id) { delete S.req[id]; ND.save(); ND.refresh(); });
  ND.view('saved', { en: 'Saved homes', bg: 'Любими имоти' }, function () {
    var r = S.fav.map(function (i) { return by[i]; }).filter(Boolean), rows = [[L('Price', 'Цена'), function (h) { return eur(h.p); }], [L('District', 'Квартал'), function (h) { return T(D[h.d].n); }], [L('Living area', 'Площ'), function (h) { return m2(h.m); }], [L('Per square metre', 'На кв. метър'), function (h) { return eur(Math.round(h.p / h.m)); }], [L('Bedrooms', 'Спални'), function (h) { return h.b; }], [L('Built', 'Строеж'), function (h) { return h.yr; }], [L('Energy class', 'Енергиен клас'), function (h) { return h.e; }], [L('Monthly, 20% down', 'Месечно при 20% аванс'), function (h) { return eur(Math.round(pay({ price: h.p, dep: 20, rate: 3.2, yrs: 25 }).a)); }]];
    return '<div class="es-page"><header class="es-ph"><h1>' + L('Saved homes', 'Любими имоти') + '</h1></header>' + (r.length ? '<div class="es-tw" tabindex="0" role="region" aria-label="' + L('Comparison', 'Сравнение') + '"><table><thead><tr><td></td>' + r.map(function (h) { return '<th scope="col"><a href="#/home/' + h.id + '">' + pic(h.img[0], '', '240px') + T(h.n) + '</a><button type="button" class="es-link" data-act="fav" data-arg="' + h.id + '">' + L('Remove', 'Махнете') + '</button></th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th>' + r.map(function (h) { return '<td>' + x[1](h) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' : '<div class="es-none"><p>' + L('Save two or three homes and they appear here side by side.', 'Запазете два или три имота и ще ги видите тук един до друг.') + '</p><a class="es-btn" href="#/homes">' + L('See the homes', 'Вижте имотите') + '</a></div>') + '</div>';
  });
  ND.view('advice', { en: 'Before you buy', bg: 'Преди да купите' }, function () {
    return '<div class="es-page es-adv"><header class="es-ph"><h1>' + L('Before you buy', 'Преди да купите') + '</h1><p>' + L('General pointers for the demo. They are not legal or financial advice.', 'Общи насоки за демото. Не са правен или финансов съвет.') + '</p></header>' + [[L('What should I look at during a viewing?', 'За какво да внимавам при оглед?'), L('Open the windows and listen. Check the water pressure, the corners behind furniture and the state of the stairwell.', 'Отворете прозорците и се заслушайте. Проверете налягането на водата, ъглите зад мебелите и състоянието на входа.')], [L('Which costs come on top of the price?', 'Какви разходи има извън цената?'), L('Usually the notary, a transfer tax, registration, the bank fee and the agent. Ask for each of them in writing.', 'Обикновено нотариус, местен данък, вписване, банкова такса и посредник. Поискайте всеки от тях писмено.')], [L('Can I reserve a home?', 'Мога ли да запазя имот?'), L('A real agency would explain its deposit here. Estora is fictional, so there is nothing to reserve.', 'Истинска агенция ще обясни капарото си тук. Estora е измислена, така че няма какво да се запази.')], [L('What does the energy class tell me?', 'Какво показва енергийният клас?'), L('How much heating the building needs. A is the lowest use, G is the highest.', 'Колко отопление е нужно на сградата. A е най-ниският разход, G е най-високият.')]].map(function (q, i) { return '<details' + (i ? '' : ' open') + '><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div>';
  });
  ND.start();
})();
