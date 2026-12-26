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
  var L = ND.L, E = ND.eur, H = ND.esc;
  ND.load({ list: [], t: 'fruit', b: 'filter', m: 0, how: 'pick', done: null, msg: null, cups: 2 });
  /* coffees: taste group, prices for 250 g and 1 kg, colours, texts */
  var C = [
    { id: 'cerrado', n: 'Cerrado', c: '#EAD7B8', from: L('Brazil', 'Бразилия'), g: 'choc', p: [10, 35], w: L('hazelnut, milk chocolate, date', 'лешник, млечен шоколад, фурма'), pr: L('Dried in the fruit', 'Сушено с плода'), alt: 1100, r: 3, best: ['espresso', 'moka', 'press'], milk: 2, d: L('Round, sweet and easy. The coffee for people who say they do not want surprises before eight in the morning.', 'Плътно, сладко и лесно за харесване. Кафето за хора, които не искат изненади преди осем сутринта.') },
    { id: 'guji', n: 'Guji', c: '#C7D8DE', from: L('Ethiopia', 'Етиопия'), g: 'fruit', p: [14, 49], w: L('blueberry, jasmine, honey', 'боровинка, жасмин, мед'), pr: L('Dried in the fruit', 'Сушено с плода'), alt: 2050, r: 1, best: ['filter', 'press'], milk: 0, d: L('Open the bag and the kitchen smells of jam. Light, floral and best without milk.', 'Отваряте пакета и кухнята ухае на сладко от боровинки. Леко, цветно и най-добро без мляко.') },
    { id: 'huila', n: 'Huila', c: '#F3D6CF', from: L('Colombia', 'Колумбия'), g: 'even', p: [12, 42], w: L('red cherry, caramel, orange', 'череша, карамел, портокал'), pr: L('Washed', 'Мито'), alt: 1750, r: 2, best: ['filter', 'espresso', 'moka'], milk: 1, d: L('A little of everything in the right order: fruit first, then caramel, then a clean finish. Our most forgiving coffee.', 'По малко от всичко и в правилния ред: първо плод, после карамел и накрая чист вкус. Най-лесното ни кафе за приготвяне.') },
    { id: 'nyeri', n: 'Nyeri', c: '#F6C6A2', from: L('Kenya', 'Кения'), g: 'fruit', p: [15, 53], w: L('blackcurrant, grapefruit, brown sugar', 'касис, грейпфрут, кафява захар'), pr: L('Washed twice', 'Двойно мито'), alt: 1850, r: 1, best: ['filter'], milk: 0, d: L('Bright and juicy, close to a cold fruit tea. If you think you know coffee, start here.', 'Свежо и сочно, почти като студен плодов чай. Ако мислите, че познавате кафето, започнете оттук.') },
    { id: 'antigua', n: 'Antigua', c: '#D7DEBF', from: L('Guatemala', 'Гватемала'), g: 'even', p: [12, 42], w: L('green apple, dark chocolate, spice', 'зелена ябълка, тъмен шоколад, подправки'), pr: L('Washed', 'Мито'), alt: 1600, r: 2, best: ['press', 'moka', 'filter'], milk: 1, d: L('Volcanic soil, cool nights and a taste that starts fresh and ends in dark chocolate.', 'Вулканична почва, хладни нощи и вкус, който започва свежо и завършва с тъмен шоколад.') },
    { id: 'house', n: 'House', c: '#2A1B16', dark: 1, from: L('Espresso blend', 'Смес за еспресо'), g: 'choc', p: [11, 38], w: L('cocoa, walnut, toffee', 'какао, орех, карамелен бонбон'), pr: L('Three coffees in one', 'Три кафета в едно'), alt: 0, r: 3, best: ['espresso', 'moka'], milk: 2, d: L('Made for a short cup and for milk. The one we drink ourselves at the machine all day.', 'Създадено за къса чаша и за мляко. Това пием и ние до машината по цял ден.') }];
  var by = {}; C.forEach(function (c) { by[c.id] = c; });
  var T = { fruit: L('Fruit and flowers', 'Плодове и цветя'), even: L('A bit of both', 'По малко от двете'), choc: L('Chocolate and nuts', 'Шоколад и ядки') };
  var B = { filter: [L('Filter', 'Филтър'), 60, L('medium, like sea salt', 'средно, като морска сол'), L('3 minutes', '3 минути'), 'or-filter'], espresso: [L('Espresso', 'Еспресо'), 0, L('fine, like flour with grain', 'фино, почти като брашно'), L('28 seconds', '28 секунди'), 'or-espresso'], moka: [L('Moka pot', 'Кафеварка'), 100, L('fine, a little coarser than espresso', 'фино, малко по-едро от еспресо'), L('5 minutes on low heat', '5 минути на слаб огън'), 'or-kettle'], press: [L('French press', 'Френска преса'), 65, L('coarse, like bread crumbs', 'едро, като галета'), L('4 minutes', '4 минути'), 'or-press'] };
  var GR = { beans: L('whole beans', 'цели зърна'), filter: L('ground for filter', 'смляно за филтър'), espresso: L('ground for espresso', 'смляно за еспресо'), moka: L('ground for moka pot', 'смляно за кафеварка'), press: L('ground for French press', 'смляно за френска преса') };
  var ROAST = [, L('light', 'светло'), L('medium', 'средно'), L('medium dark', 'средно към тъмно')];
  var roastDay = function (d) { return (d.getDay() === 2 || d.getDay() === 5) && !ND.shut(d); };
  var seek = function (step) { var d = ND.add(new Date(), step > 0 ? 1 : 0); while (!roastDay(d)) d = ND.add(d, step); return d; };
  var DAY = { weekday: 'long', day: 'numeric', month: 'long' };
  document.querySelector('[data-last]').textContent = L('Last roast: ', 'Последно изпичане: ') + ND.fmt(seek(-1), DAY);
  document.querySelector('[data-next]').textContent = ND.fmt(seek(1), DAY);
  document.querySelector('[data-line]').innerHTML = C.map(function (c) { return '<li><a href="#/coffee/' + c.id + '"><b>' + c.n + '</b><span>' + c.w + '</span><i>' + E(c.p[0]) + '</i></a></li>'; }).join('');
  /* taste finder */
  function best() {
    return C.map(function (c) { return [c, (c.g === ND.s.t ? 5 : c.g === 'even' || ND.s.t === 'even' ? 2 : 0) + (c.best.indexOf(ND.s.b) >= 0 ? 3 - c.best.indexOf(ND.s.b) * .5 : 0) + (ND.s.m ? c.milk : (2 - c.milk) * .4)]; }).sort(function (a, b) { return b[1] - a[1]; });
  }
  function seg(act, o, v, name) { return '<fieldset class="or-seg"><legend>' + name + '</legend><div>' + Object.keys(o).map(function (k) { return '<button type="button" data-act="' + act + '" data-arg="' + k + '" data-k="' + act + k + '" aria-pressed="' + (String(v) === k) + '">' + (o[k][0].length > 1 ? o[k][0] : o[k]) + '</button>'; }).join('') + '</div></fieldset>'; }
  function finder() {
    var r = best(), c = r[0][0], d = r[1][0];
    return '<div class="or-find"><div class="or-ask">' + seg('t', T, ND.s.t, L('I like', 'Обичам')) + seg('b', B, ND.s.b, L('I make it with', 'Приготвям го с')) + seg('m', { 0: L('Black', 'Без мляко'), 1: L('With milk', 'С мляко') }, ND.s.m, L('I drink it', 'Пия го')) + '</div>' +
      '<div class="or-res" style="--c:' + c.c + '" aria-live="polite">' + ND.pic('or-b-' + c.id + '-a', L('Bag of ', 'Пакет ') + c.n, { w: 880, h: 1100, sizes: '(max-width:800px) 60vw, 26vw' }) + '<div><h3>' + c.n + '</h3><p class="or-w">' + c.w + '</p><p>' + c.d + '</p><p class="or-acts"><button class="or-btn" type="button" data-act="add" data-arg="' + c.id + '">' + L('Add 250 g for ', 'Добавете 250 g за ') + E(c.p[0]) + '</button><a class="or-link" href="#/coffee/' + c.id + '">' + L('About this coffee', 'Още за това кафе') + '</a></p><p class="or-alt">' + L('Also good for you: ', 'Също ще ви хареса: ') + '<a href="#/coffee/' + d.id + '">' + d.n + '</a></p></div></div></div>';
  }
  function count() { return ND.s.list.reduce(function (a, i) { return a + i.q; }, 0); }
  ND.shell = function () {
    var h = document.querySelector('[data-taste]'); var a = document.activeElement, k = a && h.contains(a) && a.getAttribute('data-k'); h.innerHTML = finder(); if (k) { k = h.querySelector('[data-k="' + k + '"]'); if (k) k.focus({ preventScroll: true }); }
    document.querySelectorAll('[data-n]').forEach(function (n) { n.textContent = count(); n.hidden = !count(); });
  };
  function set(k, num) { return function (v) { ND.s[k] = num ? +v : v; ND.save(); ND.refresh(); }; }
  ND.on('t', set('t')); ND.on('b', set('b')); ND.on('m', set('m', 1)); ND.on('how', set('how'));
  function put(id, sz, gr, q) {
    var x = ND.s.list.filter(function (i) { return i.id === id && i.sz === sz && i.gr === gr; })[0];
    if (x) x.q = Math.min(20, x.q + q); else ND.s.list.push({ id: id, sz: sz, gr: gr, q: q });
    ND.s.done = null; ND.save(); ND.shell(); ND.say(by[id].n + L(' is in your order', ' е в поръчката ви'));
  }
  ND.on('add', function (id) { put(id, 0, GR[ND.s.b] ? ND.s.b : 'beans', 1); });
  /* coffee list */
  var f = 'all';
  ND.on('f', function (v) { f = v; ND.refresh(); });
  ND.view('coffee', function (id) { return by[id] ? by[id].n + ', ' + by[id].from : L('Coffee', 'Кафе'); }, function (id) {
    if (id) return by[id] ? one(by[id]) : '<div class="or-none"><h1>' + L('We do not have this coffee', 'Нямаме такова кафе') + '</h1><p><a class="or-link" href="#/coffee">' + L('See the six we roast now', 'Вижте шестте, които печем сега') + '</a></p></div>';
    var it = C.filter(function (c) { return f === 'all' || c.g === f; });
    return '<div class="or-page"><h1>' + L('Six coffees, no filler', 'Шест кафета, без излишни') + '</h1><div class="or-fl" role="group" aria-label="' + L('Filter by taste', 'Филтър по вкус') + '">' + [['all', L('All', 'Всички')]].concat(Object.keys(T).map(function (k) { return [k, T[k]]; })).map(function (x) { return '<button type="button" data-act="f" data-arg="' + x[0] + '" data-k="f' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div><ul class="or-shelf">' + it.map(function (c) {
      return '<li><a href="#/coffee/' + c.id + '">' + ND.pic('or-b-' + c.id + '-a', L('Bag of ', 'Пакет ') + c.n, { w: 880, h: 1100, sizes: '(max-width:700px) 92vw, 33vw' }) + '<span class="or-cap"><b>' + c.n + '</b><i>' + E(c.p[0]) + '</i><span>' + c.w + '</span></span></a></li>';
    }).join('') + '</ul>';
  });
  /* one coffee */
  var st = { sz: 0, gr: 'beans', q: 1, v: 'a', id: '' };
  ['sz', 'gr', 'v'].forEach(function (k) { ND.on('o-' + k, function (v) { st[k] = k === 'sz' ? +v : v; ND.refresh(); }); });
  ND.on('q', function (v) { st.q = Math.max(1, Math.min(20, st.q + +v)); ND.refresh(); });
  ND.on('put', function (id) { put(id, st.sz, st.gr, st.q); });
  ND.on('cups', function (v) { ND.s.cups = Math.max(1, Math.min(8, ND.s.cups + +v)); ND.save(); ND.refresh(); });
  function opts(act, o, v, name) { return '<fieldset class="or-opt"><legend>' + name + '</legend>' + o.map(function (x) { return '<label><input type="radio" name="' + act + '" value="' + x[0] + '" data-change="o-' + act + 'x" ' + (String(v) === String(x[0]) ? 'checked' : '') + ' data-k="' + act + x[0] + '"><span>' + x[1] + '</span></label>'; }).join('') + '</fieldset>'; }
  ND.on('o-szx', function (a, el) { st.sz = +el.value; ND.refresh(); }); ND.on('o-grx', function (a, el) { st.gr = el.value; ND.refresh(); });
  function recipe(c) {
    var b = c.best.indexOf(ND.s.b) >= 0 ? ND.s.b : c.best[0], x = B[b], n = ND.s.cups, g, w;
    if (b === 'espresso') { g = 9 * n; w = 18 * n; } else { w = (b === 'moka' ? 60 : 220) * n; g = Math.round(w * x[1] / 1000); }
    return '<section class="or-brew"><img src="' + ND.img(x[4], 1) + '" alt="" width="640" height="800" loading="lazy"><div><h2>' + L('How to make it at home', 'Как да го приготвите у дома') + '</h2>' + seg('b', c.best.reduce(function (o, k) { o[k] = B[k]; return o; }, {}), b, L('Method', 'Начин')) +
      '<div class="or-step"><span>' + L('Cups', 'Чаши') + '</span><button type="button" data-act="cups" data-arg="-1" data-k="c-" aria-label="' + L('One cup less', 'Една чаша по-малко') + '">−</button><b data-cups>' + n + '</b><button type="button" data-act="cups" data-arg="1" data-k="c+" aria-label="' + L('One cup more', 'Една чаша повече') + '">+</button></div>' +
      '<dl class="or-rec"><div><dt>' + L('Coffee', 'Кафе') + '</dt><dd data-g>' + g + ' g</dd></div><div><dt>' + (b === 'espresso' ? L('In the cup', 'В чашата') : L('Water', 'Вода')) + '</dt><dd data-w>' + ND.num(w) + (b === 'espresso' ? ' g' : ' ml') + '</dd></div><div><dt>' + L('Grind', 'Смилане') + '</dt><dd>' + x[2] + '</dd></div><div><dt>' + L('Time', 'Време') + '</dt><dd>' + x[3] + '</dd></div></dl></div></section>';
  }
  function one(c) {
    if (st.id !== c.id) st = { sz: 0, gr: 'beans', q: 1, v: 'a', id: c.id };
    var nx = C[(C.indexOf(c) + 1) % C.length];
    return '<article class="or-one"><div class="or-shot">' + ND.pic('or-b-' + c.id + '-' + st.v, L('Bag of ', 'Пакет ') + c.n + ', 250 g', { w: 880, h: 1100, eager: 1, sizes: '(max-width:900px) 100vw, 50vw' }) + '<div class="or-th">' + ['a', 'b'].map(function (v, i) { return '<button type="button" data-act="o-v" data-arg="' + v + '" data-k="v' + v + '" aria-pressed="' + (st.v === v) + '" aria-label="' + L('Picture ', 'Снимка ') + (i + 1) + '"><img src="' + ND.img('or-b-' + c.id + '-' + v, 1) + '" alt="" width="64" height="80"></button>'; }).join('') + '</div></div>' +
      '<div class="or-info"><p class="or-back"><a href="#/coffee">' + L('All coffees', 'Всички кафета') + '</a></p><h1>' + c.n + '</h1><p class="or-w">' + c.w + '</p><p>' + c.d + '</p>' +
      opts('sz', [[0, '250 g, ' + E(c.p[0])], [1, '1 kg, ' + E(c.p[1])]], st.sz, L('Bag', 'Пакет')) + opts('gr', Object.keys(GR).filter(function (k) { return k === 'beans' || c.best.indexOf(k) >= 0; }).map(function (k) { return [k, GR[k]]; }), st.gr, L('Beans or ground', 'Зърна или смляно')) +
      '<div class="or-buy"><div class="or-step"><button type="button" data-act="q" data-arg="-1" data-k="q-" aria-label="' + L('Less', 'По-малко') + '">−</button><b data-q>' + st.q + '</b><button type="button" data-act="q" data-arg="1" data-k="q+" aria-label="' + L('More', 'Повече') + '">+</button></div><button class="or-btn" type="button" data-act="put" data-k="put" data-arg="' + c.id + '">' + L('Add for ', 'Добавете за ') + '<span data-price>' + E(c.p[st.sz] * st.q) + '</span></button></div>' +
      '<dl class="or-facts"><div><dt>' + L('From', 'Произход') + '</dt><dd>' + (c.alt ? c.from : L('Brazil, Colombia, Guatemala', 'Бразилия, Колумбия, Гватемала')) + '</dd></div><div><dt>' + L('Processing', 'Обработка') + '</dt><dd>' + c.pr + '</dd></div>' + (c.alt ? '<div><dt>' + L('Grown at', 'Надморска височина') + '</dt><dd>' + ND.num(c.alt) + ' m</dd></div>' : '') + '<div><dt>' + L('Roast', 'Изпичане') + '</dt><dd>' + ROAST[c.r] + '</dd></div><div><dt>' + L('Roasted on', 'Изпечено на') + '</dt><dd>' + ND.fmt(seek(-1), DAY) + '</dd></div></dl></div></article>' + recipe(c) +
      '<a class="or-next" href="#/coffee/' + nx.id + '" style="--c:' + nx.c + (nx.dark ? ';--i:#F6EFE6' : '') + '"><span>' + L('Next coffee', 'Следващото кафе') + '</span><b>' + nx.n + '</b><i>' + nx.w + '</i></a>';
  }
  /* order */
  var SHIP = 4, FREE = 35;
  function sum() { var s = ND.s.list.reduce(function (a, i) { return a + by[i.id].p[i.sz] * i.q; }, 0), d = ND.s.how === 'ship' && s < FREE ? SHIP : 0; return { s: s, d: d, t: s + d }; }
  ND.on('iq', function (a) { var p = a.split(','), i = ND.s.list[p[0]]; i.q += +p[1]; if (i.q < 1) ND.s.list.splice(p[0], 1); ND.save(); ND.refresh(); });
  var err = '', draft = {};
  ND.on('keep', function (a, el) { draft[el.name] = el.value; });
  ND.on('send', function (a, el) {
    var v = new FormData(el), n = (v.get('name') || '').trim(), c = (v.get('contact') || '').trim(), ad = (v.get('addr') || '').trim();
    err = !n ? 'name' : !(/@.+\..+|\d{6,}/.test(c.replace(/\s/g, ''))) ? 'contact' : ND.s.how === 'ship' && !ad ? 'addr' : '';
    if (err) { ND.refresh(); var x = document.querySelector('[name=' + err + ']'); if (x) x.focus(); return; }
    ND.s.done = { code: ND.code('OR'), list: ND.s.list, sum: sum(), how: ND.s.how, name: n, day: ND.iso(seek(1)) }; ND.s.list = []; draft = {}; ND.save(); ND.refresh(); window.scrollTo(0, 0);
  });
  ND.on('new', function () { ND.s.done = null; ND.save(); ND.go('#/coffee'); });
  function row(i, k) { var c = by[i.id]; return '<li><img src="' + ND.img('or-b-' + c.id + '-a', 1) + '" alt="" width="96" height="120"><div><b>' + c.n + '</b><span>' + (i.sz ? '1 kg' : '250 g') + ', ' + GR[i.gr] + '</span>' + (k == null ? '<span>' + i.q + ' × ' + E(c.p[i.sz]) + '</span>' : '<div class="or-step"><button type="button" data-act="iq" data-arg="' + k + ',-1" data-k="i-' + k + '" aria-label="' + L('Less ', 'По-малко ') + c.n + '">−</button><b>' + i.q + '</b><button type="button" data-act="iq" data-arg="' + k + ',1" data-k="i+' + k + '" aria-label="' + L('More ', 'Повече ') + c.n + '">+</button></div>') + '</div><strong>' + E(c.p[i.sz] * i.q) + '</strong></li>'; }
  function bill(s, how) { return '<dl class="or-sum"><div><dt>' + L('Coffee', 'Кафе') + '</dt><dd data-sub>' + E(s.s) + '</dd></div><div><dt>' + (how === 'ship' ? L('Courier', 'Куриер') : L('Collect at the roastery', 'Вземане от пекарната')) + '</dt><dd data-ship>' + (s.d ? E(s.d) : L('free', 'безплатно')) + '</dd></div><div class="t"><dt>' + L('Total', 'Общо') + '</dt><dd data-total>' + E(s.t) + '</dd></div></dl>'; }
  function fld(n, l, o) { o = o || {}; return '<p class="or-f"><label for="or-' + n + '">' + l + '</label>' + (o.area ? '<textarea id="or-' + n + '" name="' + n + '" rows="3" data-input="keep" data-k="' + n + '">' + H(draft[n] || '') + '</textarea>' : '<input id="or-' + n + '" name="' + n + '" value="' + H(draft[n] || '') + '" autocomplete="' + (o.ac || 'off') + '" data-input="keep" data-k="' + n + '"' + (err === n ? ' aria-invalid="true" aria-describedby="or-e"' : '') + '>') + (err === n ? '<span class="or-err" id="or-e" role="alert">' + o.e + '</span>' : '') + '</p>'; }
  ND.view('order', { en: 'Your order', bg: 'Вашата поръчка' }, function () {
    var d = ND.s.done;
    if (d) return '<div class="or-page or-done"><h1>' + L('Thank you, ', 'Благодарим, ') + H(d.name) + '</h1><p>' + L('In the real shop we would now answer with the exact time. ', 'В истинския магазин сега щяхме да ви отговорим с точния час. ') + L('Your coffee would go into the drum on ', 'Кафето ви щеше да влезе в барабана в ') + ND.fmt(d.day, DAY) + '.</p><p class="or-code">' + L('Order ', 'Поръчка ') + '<b data-code>' + d.code + '</b></p><ul class="or-items">' + d.list.map(function (i) { return row(i); }).join('') + '</ul>' + bill(d.sum, d.how) + '<p class="or-demo">' + L('This is a demonstration. No order was sent and nothing will be delivered.', 'Това е демонстрация. Не е изпратена поръчка и нищо няма да бъде доставено.') + '</p><button class="or-btn" type="button" data-act="new">' + L('Start again', 'Започнете отначало') + '</button></div>';
    if (!ND.s.list.length) return '<div class="or-none"><h1>' + L('Nothing here yet', 'Още няма нищо') + '</h1><p>' + L('Pick a coffee by taste or look at all six.', 'Изберете кафе по вкус или разгледайте всичките шест.') + '</p><p class="or-acts"><a class="or-btn" href="#/coffee">' + L('See the coffees', 'Вижте кафетата') + '</a></p></div>';
    var s = sum();
    return '<div class="or-page"><h1>' + L('Your order', 'Вашата поръчка') + '</h1></div><div class="or-order"><div><ul class="or-items">' + ND.s.list.map(row).join('') + '</ul>' + bill(s, ND.s.how) + (ND.s.how === 'ship' && s.d ? '<p class="or-note">' + L('Courier is free from ', 'Куриерът е безплатен над ') + E(FREE) + '.</p>' : '') + '</div><form data-submit="send" novalidate>' + seg('how', { pick: L('I will collect it', 'Ще го взема'), ship: L('Send by courier', 'Изпратете с куриер') }, ND.s.how, L('How do you want it?', 'Как го искате?')) +
      fld('name', L('Your name', 'Вашето име'), { ac: 'name', e: L('Please write your name.', 'Напишете името си.') }) + fld('contact', L('Email or phone', 'Имейл или телефон'), { ac: 'email', e: L('We need an email or a phone number to answer you.', 'Нужен ни е имейл или телефон, за да ви отговорим.') }) + (ND.s.how === 'ship' ? fld('addr', L('Delivery address', 'Адрес за доставка'), { ac: 'street-address', e: L('Where should the courier go?', 'Къде да дойде куриерът?') }) : '') + fld('note', L('A note for us, optional', 'Бележка за нас, по желание'), { area: 1 }) +
      '<button class="or-btn" type="submit">' + L('Send the order', 'Изпратете поръчката') + '</button><p class="or-note">' + ND.demoNote + '</p></form></div>';
  });
  /* contact */
  ND.on('tab', function (v) { ND.s.msg = null; err = ''; ND.go(v === 'cafe' ? '#/contact/cafe' : '#/contact'); });
  ND.on('msg', function (a, el) {
    var v = new FormData(el), cafe = el.dataset.kind === 'cafe', n = (v.get('name') || '').trim(), c = (v.get('contact') || '').trim(), q = (v.get('note') || '').trim();
    err = !n ? 'name' : !(/@.+\..+|\d{6,}/.test(c.replace(/\s/g, ''))) ? 'contact' : !cafe && !q ? 'note' : '';
    if (err) { ND.refresh(); var x = document.querySelector('[name=' + err + ']'); if (x) x.focus(); return; }
    ND.s.msg = { n: n, cafe: cafe, kg: v.get('kg') }; draft = {}; ND.save(); ND.refresh();
  });
  ND.on('again', function () { ND.s.msg = null; ND.save(); ND.refresh(); });
  ND.view('contact', { en: 'Contact', bg: 'Контакти' }, function (k) {
    var cafe = k === 'cafe', m = ND.s.msg, now = new Date(), wd = now.getDay();
    var days = [[2, 3, 4, 5, '9:00', '18:00'], [6, '10:00', '14:00']], open = !ND.shut(now) && ((wd >= 2 && wd <= 5 && now.getHours() >= 9 && now.getHours() < 18) || (wd === 6 && now.getHours() >= 10 && now.getHours() < 14));
    var form = m ? '<div class="or-ok" role="status"><h2>' + L('Thank you, ', 'Благодарим, ') + H(m.n) + '</h2><p>' + (m.cafe ? L('A roaster would now call you to agree when to bring the two samples.', 'Сега пекар щеше да ви се обади, за да уговорите кога да донесе двете мостри.') : L('In the real shop the answer comes from the person who roasts.', 'В истинския магазин ще ви отговори човекът, който пече.')) + '</p><p class="or-demo">' + L('This is a demonstration. No message was sent.', 'Това е демонстрация. Не е изпратено съобщение.') + '</p><button class="or-btn" type="button" data-act="again">' + L('Write another', 'Ново съобщение') + '</button></div>' :
      '<form data-submit="msg" data-kind="' + (cafe ? 'cafe' : 'me') + '" novalidate>' + seg('tab', { me: L('For my home', 'За вкъщи'), cafe: L('For a café', 'За заведение') }, cafe ? 'cafe' : 'me', L('I am writing about coffee', 'Пиша ви за кафе')) + fld('name', cafe ? L('Your name and the café', 'Вашето име и заведението') : L('Your name', 'Вашето име'), { ac: 'name', e: L('Please write your name.', 'Напишете името си.') }) + fld('contact', L('Email or phone', 'Имейл или телефон'), { ac: 'email', e: L('We need an email or a phone number to answer you.', 'Нужен ни е имейл или телефон, за да ви отговорим.') }) +
      (cafe ? '<p class="or-f"><label for="or-kg">' + L('Coffee per week', 'Кафе на седмица') + '</label><select id="or-kg" name="kg"><option value="5">' + L('up to 5 kg', 'до 5 kg') + '</option><option value="15">' + L('5 to 15 kg', '5 до 15 kg') + '</option><option value="16">' + L('more than 15 kg', 'над 15 kg') + '</option><option value="0">' + L('I do not know yet', 'още не знам') + '</option></select></p>' : '') +
      '<p class="or-f"><label for="or-note">' + (cafe ? L('Anything we should know, optional', 'Нещо, което да знаем, по желание') : L('Your question', 'Вашият въпрос')) + '</label><textarea id="or-note" name="note" rows="4" data-input="keep" data-k="note"' + (err === 'note' ? ' aria-invalid="true" aria-describedby="or-e"' : '') + '>' + H(draft.note || '') + '</textarea>' + (err === 'note' ? '<span class="or-err" id="or-e" role="alert">' + L('Write your question first.', 'Напишете въпроса си.') + '</span>' : '') + '</p><button class="or-btn" type="submit">' + (cafe ? L('Ask for two samples', 'Поискайте две мостри') : L('Send', 'Изпратете')) + '</button><p class="or-note">' + ND.demoNote + '</p></form>';
    return '<div class="or-page"><h1>' + (cafe ? L('Coffee for your café', 'Кафе за вашето заведение') : L('Say hello', 'Пишете ни или елате')) + '</h1></div><div class="or-order or-contact"><div>' + form + '</div><div class="or-where">' + ND.pic(cafe ? 'or-espresso' : 'or-cafe', cafe ? L('Espresso machine with a wooden handle', 'Еспресо машина с дървена дръжка') : L('Two guests at a table by a large window', 'Двама гости на маса до голям прозорец'), { w: 1000, h: 1250, sizes: '(max-width:900px) 92vw, 40vw' }) + '<h2>' + L('Old Tram Depot, workshop 4', 'Старото трамвайно депо, цех 4') + '</h2><p class="or-open" data-open="' + open + '">' + (open ? L('Open now', 'Отворено сега') : L('Closed now', 'Затворено сега')) + '</p><table><tbody><tr><th scope="row">' + L('Tuesday to Friday', 'Вторник до петък') + '</th><td>9:00 ' + L('to', 'до') + ' 18:00</td></tr><tr><th scope="row">' + L('Saturday', 'Събота') + '</th><td>10:00 ' + L('to', 'до') + ' 14:00</td></tr><tr><th scope="row">' + L('Sunday and Monday', 'Неделя и понеделник') + '</th><td>' + L('closed', 'затворено') + '</td></tr></tbody></table></div></div>';
  });
  ND.start();
})();
