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
  var L = ND.L, t = ND.t, esc = ND.esc, eur = ND.eur, $ = function (i) { return document.getElementById(i); };
  var S = ND.load({ bag: [], wish: [], order: null, ship: 'courier', pay: 'card', name: '', town: '', f: { when: 'all', type: 'all', max: 45, sort: 'day' } });
  /* id, room colour, when, type, price, name, one line, inside, how, not for, variants [label, price change] */
  var P = [
    { id: 'cleanser', c: '#f4d47a', when: 'morning', type: 'face', p: 24, n: ['Dew cleanser', 'Измиващ гел „Роса“'], l: ['A soft gel that rinses off in one go.', 'Мек гел, който се отмива от първия път.'], i: ['Water, oat extract, glycerine, coconut based foam.', 'Вода, екстракт от овес, глицерин, пяна на кокосова основа.'], u: ['One pump on wet hands, twenty seconds, rinse.', 'Едно натискане върху мокри ръце, двадесет секунди, изплакване.'], x: ['It does not remove waterproof mascara.', 'Не сваля водоустойчива спирала.'], v: [['200 ml', 0], ['400 ml', 14]] },
    { id: 'serum', c: '#f3cdc3', when: 'morning', type: 'face', p: 38, n: ['Morning serum', 'Сутрешен серум'], l: ['Light, quick and gone before the coffee is ready.', 'Лек и бърз. Попива, преди да стане кафето.'], i: ['Water, glycerine, rose water, squalane from olives.', 'Вода, глицерин, розова вода, сквалан от маслини.'], u: ['Three drops for the face, one for the neck.', 'Три капки за лицето, една за шията.'], x: ['Contains rose. Skip it if flowers make you sneeze.', 'Съдържа роза. Пропуснете го, ако сте чувствителни към цветни аромати.'], v: [['15 ml', -14], ['30 ml', 0]] },
    { id: 'daycream', c: '#c8dde5', when: 'morning', type: 'face', p: 29, n: ['Day cream', 'Дневен крем'], l: ['A thin layer that sits well under make-up.', 'Тънък слой, който стои добре под грим.'], i: ['Water, shea butter, aloe, vitamin E.', 'Вода, масло от шеа, алое, витамин E.'], u: ['A pea sized amount after the serum.', 'Колкото грахово зърно след серума.'], x: ['It has no sun filter. Use one on top.', 'Няма слънцезащитен филтър. Сложете такъв отгоре.'], v: [['50 ml', 0]] },
    { id: 'oil', c: '#e3b8bd', when: 'evening', type: 'face', p: 42, n: ['Night oil', 'Нощно масло'], l: ['For slow evenings and dry winters.', 'За бавни вечери и сухи зими.'], i: ['Rosehip, plum kernel, sweet almond, lavender.', 'Шипка, ядки от слива, сладък бадем, лавандула.'], u: ['Warm four drops between the palms and press in.', 'Затоплете четири капки между дланите и притиснете.'], x: ['Contains nut oil. Not for nut allergies.', 'Съдържа ядково масло. Не е за хора с алергия към ядки.'], v: [['30 ml', 0]] },
    { id: 'cream', c: '#e6d9ee', when: 'evening', type: 'face', p: 34, n: ['Velvet cream', 'Плътен крем „Кадифе“'], l: ['Thick as a blanket. A little goes a long way.', 'Плътен като одеяло. Малко стига за дълго.'], i: ['Shea butter, jojoba, beeswax, chamomile.', 'Масло от шеа, жожоба, пчелен восък, лайка.'], u: ['Last step in the evening, on dry areas first.', 'Последна стъпка вечер, първо по сухите места.'], x: ['Contains beeswax, so it is not vegan.', 'Съдържа пчелен восък, затова не е веган.'], v: [['50 ml', 0], ['100 ml', 18]] },
    { id: 'mask', c: '#d3dbb2', when: 'evening', type: 'face', p: 27, n: ['Clay mask', 'Маска с глина'], l: ['Ten quiet minutes, once a week.', 'Десет тихи минути веднъж седмично.'], i: ['Green clay, water, honey, cucumber.', 'Зелена глина, вода, мед, краставица.'], u: ['Thin layer, ten minutes, rinse before it cracks.', 'Тънък слой, десет минути, измиване, преди да се напука.'], x: ['Too much for very dry skin.', 'Твърде силна за много суха кожа.'], v: [['75 ml', 0]] },
    { id: 'hand', c: '#f6c1a4', when: 'any', type: 'body', p: 14, n: ['Hand balm', 'Балсам за ръце'], l: ['Keep it by the sink or in the coat pocket.', 'Дръжте го до мивката или в джоба на палтото.'], i: ['Water, cocoa butter, glycerine, orange peel.', 'Вода, какаово масло, глицерин, портокалова кора.'], u: ['After every wash. Rub the backs of the hands first.', 'След всяко миене. Започнете от горната страна на ръцете.'], x: ['Leaves a light shine for a minute.', 'Оставя лек блясък за около минута.'], v: [['30 ml', -5], ['75 ml', 0]] },
    { id: 'soap', c: '#f0e3c4', when: 'any', type: 'body', p: 16, n: ['A pair of soaps', 'Два сапуна'], l: ['One for the kitchen, one for the bath.', 'Един за кухнята, един за банята.'], i: ['Olive oil, coconut oil, sea salt, clay.', 'Зехтин, кокосово масло, морска сол, глина.'], u: ['Let the bar dry between uses. It lasts longer.', 'Оставяйте сапуна да съхне. Така трае по-дълго.'], x: ['Too strong for the face.', 'Твърде силен за лицето.'], v: [[['Fig', 'Смокиня'], 0], [['Sea salt', 'Морска сол'], 0], [['Cedar', 'Кедър'], 0]] },
    { id: 'candle', c: '#efac9b', when: 'evening', type: 'home', p: 32, n: ['Evening candle', 'Свещ за вечерта'], l: ['Forty hours of not looking at a screen.', 'Четиридесет часа без екран.'], i: ['Soy wax, cotton wick, natural scent oils.', 'Соев восък, памучен фитил, натурални ароматни масла.'], u: ['Trim the wick to 5 mm before every lighting.', 'Подрязвайте фитила до 5 мм преди всяко палене.'], x: ['Never leave it burning alone.', 'Не я оставяйте да гори без надзор.'], v: [[['Tomato leaf', 'Доматен лист'], 0], [['Smoke and fig', 'Дим и смокиня'], 0]] }
  ];
  var by = {}, SEL = {}; P.forEach(function (p) { by[p.id] = p; SEL[p.id] = p.v.length > 1 && p.v[0][1] < 0 ? 1 : 0; });
  var W = { all: ['All day', 'Целия ден'], morning: ['Morning', 'Сутрин'], evening: ['Evening', 'Вечер'], any: ['Any time', 'По всяко време'] }, TY = { all: ['Everything', 'Всичко'], face: ['Face', 'Лице'], body: ['Hands and body', 'Ръце и тяло'], home: ['Home', 'Дом'] };
  function T(a) { return typeof a === 'string' ? a : a[ND.bg ? 1 : 0]; }
  function vl(p, v) { var s = T(p.v[v][0]); return ND.bg ? s.replace(' ml', ' мл') : s; }
  function pr(p, v) { return p.p + p.v[v][1]; }
  function alt(p, b) { return 'Aurel ' + T(p.n) + (b ? L(', seen from above', ', изглед отгоре') : ''); }
  function im(p, b, sz, eager) { return ND.pic('au-' + p.id + (b ? '-b' : '-a'), alt(p, b), { w: 880, h: 1100, sizes: sz || '(max-width:700px) 50vw, 30vw', eager: eager }); }
  function heart(p) { var on = S.wish.indexOf(p.id) > -1; return '<button type="button" class="au-heart" data-act="wish" data-arg="' + p.id + '" data-k="w-' + p.id + '" aria-pressed="' + on + '" aria-label="' + (on ? L('Remove from saved: ', 'Махнете от любими: ') : L('Save: ', 'Запазете в любими: ')) + T(p.n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.6 2.5 12 2.5 8.4 2.5 5.500 4.700 3.500 7.300 3.500c2 0 3.700 1.100 4.700 2.900 1-1.800 2.700-2.900 4.700-2.900 2.600 0 4.800 2 4.800 4.900 0 3.600-2.500 7.200-9.500 12.100z"/></svg></button>'; }
  function card(p, i) {
    var v = SEL[p.id];
    return '<article class="au-item" style="--room:' + p.c + '"><a href="#/p/' + p.id + '" data-k="c-' + p.id + '"><span class="au-pic">' + im(p) + im(p, 1) + '</span><h3>' + T(p.n) + '</h3></a><p>' + T(p.l) + '</p><div class="au-buy"><strong>' + eur(pr(p, v)) + ' <small>' + vl(p, v) + '</small></strong><button type="button" class="au-add" data-act="add" data-arg="' + p.id + '" data-k="a-' + p.id + '" aria-label="' + L('Add to bag: ', 'Добавете в количката: ') + T(p.n) + ', ' + vl(p, v) + '">' + L('Add to bag', 'Добавете') + '</button></div>' + heart(p) + '</article>';
  }
  function count() { return S.bag.reduce(function (a, b) { return a + b.q; }, 0); }
  function sub() { return S.bag.reduce(function (a, b) { return a + b.q * pr(by[b.id], b.v); }, 0); }
  var FREE = 60, SHIP = { courier: [4.9, ['Courier to the door', 'Куриер до врата'], ['1 to 3 working days', '1 до 3 работни дни']], locker: [3.5, ['Parcel locker', 'Автомат за пратки'], ['2 to 3 working days', '2 до 3 работни дни']] };
  function ship() { return sub() >= FREE || !S.bag.length ? 0 : SHIP[S.ship][0]; }
  function lines() {
    return '<ul class="au-lines">' + S.bag.map(function (b, i) { var p = by[b.id], k = b.id + b.v; return '<li style="--room:' + p.c + '"><a href="#/p/' + p.id + '" class="au-th">' + im(p, 0, '96px') + '</a><div><a href="#/p/' + p.id + '"><b>' + T(p.n) + '</b></a><small>' + vl(p, b.v) + '</small><div class="au-qty" role="group" aria-label="' + L('Quantity', 'Количество') + '"><button type="button" data-act="dec" data-arg="' + i + '" data-k="dec' + k + '" aria-label="' + L('One less', 'Един по-малко') + '">−</button><output>' + b.q + '</output><button type="button" data-act="inc" data-arg="' + i + '" data-k="inc' + k + '" aria-label="' + L('One more', 'Един повече') + '">+</button></div></div><div class="au-lp"><strong>' + eur(b.q * pr(p, b.v)) + '</strong><button type="button" class="au-link" data-act="rm" data-arg="' + i + '">' + L('Remove', 'Премахнете') + '</button></div></li>'; }).join('') + '</ul>';
  }
  function gift() { var s = sub(), left = FREE - s; return '<div class="au-ship"><p>' + (left > 0 ? L('Add ', 'Добавете още за ') + eur(left) + L(' more and delivery is free.', ' и доставката е безплатна.') : L('Delivery is free.', 'Доставката е безплатна.')) + '</p><span><i style="transform:scaleX(' + Math.min(1, s / FREE) + ')"></i></span></div>'; }
  function empty(x, sub) { var H = sub ? 'h2' : 'h1'; return '<div class="au-empty"><' + H + '>' + x + '</' + H + '><a class="au-btn" href="#/shop">' + L('See all nine', 'Вижте всички девет') + '</a></div>'; }
  function drawer() {
    $('au-bag').innerHTML = '<div class="au-dh"><h2 id="au-bh">' + L('Your bag', 'Вашата количка') + '</h2><button type="button" data-act="closebag" data-k="closebag">' + L('Close', 'Затворете') + '</button></div>' + (S.bag.length ? gift() + lines() + '<div class="au-df"><p class="au-tot"><span>' + L('Subtotal', 'Междинна сума') + '</span><strong data-sub>' + eur(sub()) + '</strong></p><a class="au-btn" href="#/checkout">' + L('Go to checkout', 'Към поръчката') + '</a><a class="au-link" href="#/bag">' + L('Open the bag page', 'Отворете количката') + '</a></div>' : empty(L('The bag is empty.', 'Количката е празна.')));
  }
  var mo = new Date().getHours() < 14 ? 'morning' : 'evening';
  ND.shell = function () {
    var n = count(), b = document.querySelector('[data-bagn]'), w = document.querySelector('[data-wishn]'); b.textContent = n; b.hidden = !n; w.textContent = S.wish.length; w.hidden = !S.wish.length;
    $('au-moments').innerHTML = ['morning', 'evening'].map(function (m) { return '<button type="button" data-act="moment" data-arg="' + m + '" data-k="mo-' + m + '" aria-pressed="' + (mo === m) + '">' + T(W[m]) + '</button>'; }).join('');
    $('au-day').innerHTML = '<ol class="au-rit">' + P.filter(function (p) { return p.when === mo; }).slice(0, 3).map(function (p) { return '<li style="--room:' + p.c + '"><a href="#/p/' + p.id + '">' + im(p, 0, '(max-width:700px) 90vw, 30vw') + '<h3>' + T(p.n) + '</h3></a><p>' + T(p.u) + '</p></li>'; }).join('') + '</ol>';
    document.querySelector('.au-day').dataset.mo = mo; drawer();
    var h = location.hash.split('/'), p = h[1] === 'p' && by[h[2]]; document.body.style.setProperty('--room', p ? p.c : h[1] === 'shop' && h[2] === 'evening' ? '#e6d9ee' : h[1] === 'shop' && h[2] === 'morning' ? '#c8dde5' : '#fbf7ec');
  };
  ND.on('moment', function (m) { mo = m; ND.refresh(); });
  /* shop */
  function list() {
    var f = S.f, r = P.filter(function (p) { return (f.when === 'all' || p.when === f.when || p.when === 'any') && (f.type === 'all' || p.type === f.type) && pr(p, SEL[p.id]) <= f.max; });
    if (f.sort === 'low') r.sort(function (a, b) { return pr(a, SEL[a.id]) - pr(b, SEL[b.id]); }); if (f.sort === 'high') r.sort(function (a, b) { return pr(b, SEL[b.id]) - pr(a, SEL[a.id]); }); if (f.sort === 'name') r.sort(function (a, b) { return T(a.n).localeCompare(T(b.n)); }); return r;
  }
  ND.view('shop', function (a) { return a && W[a] ? T(W[a]) : L('Shop all', 'Всички продукти'); }, function (a) {
    if (a && W[a] && S.f.last !== location.hash) { S.f.when = a; } if (!a && S.f.last !== location.hash) S.f.when = 'all'; S.f.last = location.hash;
    var f = S.f, r = list(), seg = function (o, k) { return '<div class="au-seg" role="group" aria-label="' + (k === 'when' ? L('Time of day', 'Част от деня') : L('For', 'За')) + '">' + Object.keys(o).filter(function (x) { return x !== 'any'; }).map(function (x) { return '<button type="button" data-act="f-' + k + '" data-arg="' + x + '" data-k="f-' + k + x + '" aria-pressed="' + (f[k] === x) + '">' + T(o[x]) + '</button>'; }).join('') + '</div>'; };
    return '<div class="au-page"><header class="au-ph"><h1>' + (f.when === 'all' ? L('All nine', 'Всичките девет') : f.when === 'morning' ? L('For the morning', 'За сутринта') : L('For the evening', 'За вечерта')) + '</h1></header><div class="au-filters">' + seg(W, 'when') + seg(TY, 'type') + '<label>' + L('Up to ', 'До ') + '<span class="o">' + eur(f.max) + '</span><input type="range" min="10" max="45" step="5" value="' + f.max + '" data-input="f-max" data-k="f-max"></label><label>' + L('Order', 'Подредба') + '<select data-change="f-sort" data-k="f-sort">' + [['day', L('As the day goes', 'Както върви денят')], ['low', L('Lowest price', 'Най-ниска цена')], ['high', L('Highest price', 'Най-висока цена')], ['name', L('Name', 'Име')]].map(function (o) { return '<option value="' + o[0] + '"' + (f.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div><p class="au-count" role="status">' + r.length + ' ' + (r.length === 1 ? L('product', 'продукт') : L('products', 'продукта')) + '</p>' + (r.length ? '<h2 class="nd-vh">' + L('Products', 'Продукти') + '</h2><div class="au-grid">' + r.map(card).join('') + '</div>' : '<div class="au-empty"><p>' + L('Nothing fits all of these choices.', 'Нищо не отговаря на всички избори.') + '</p><button type="button" class="au-btn" data-act="f-reset">' + L('Clear the filters', 'Изчистете филтрите') + '</button></div>') + '</div>';
  });
  ['when', 'type'].forEach(function (k) { ND.on('f-' + k, function (v) { S.f[k] = v; ND.save(); ND.refresh(); }); });
  ND.on('f-max', function (a, el) { S.f.max = +el.value; ND.save(); ND.refresh(); }); ND.on('f-sort', function (a, el) { S.f.sort = el.value; ND.save(); ND.refresh(); });
  ND.on('f-reset', function () { S.f = { when: 'all', type: 'all', max: 45, sort: 'day', last: location.hash }; ND.save(); ND.refresh(); });
  /* product */
  var Q = 1, shot = 0, lastP = '';
  ND.view('p', function (id) { return by[id] ? T(by[id].n) : L('Not found', 'Няма такъв продукт'); }, function (id) {
    var p = by[id]; if (!p) return '<div class="au-page">' + empty(L('There is no such product.', 'Няма такъв продукт.')) + '</div>'; if (lastP !== id) { lastP = id; Q = 1; shot = 0; }
    var v = SEL[id], i = P.indexOf(p), next = [P[(i + 1) % 9], P[(i + 4) % 9], P[(i + 6) % 9]];
    return '<div class="au-prod"><div class="au-gal"><div class="au-big">' + im(p, shot, '(max-width:900px) 100vw, 50vw', 1) + '</div><div class="au-ths" role="group" aria-label="' + L('Pictures', 'Снимки') + '">' + [0, 1].map(function (b) { return '<button type="button" data-act="shot" data-arg="' + b + '" data-k="shot' + b + '" aria-pressed="' + (shot === b) + '" aria-label="' + (b ? L('From above', 'Отгоре') : L('From the front', 'Отпред')) + '">' + im(p, b, '90px') + '</button>'; }).join('') + '</div></div><div class="au-info"><p class="au-crumb"><a href="#/shop">' + L('All products', 'Всички продукти') + '</a></p><h1>' + T(p.n) + '</h1><p class="au-lead">' + T(p.l) + '</p><p class="au-price" data-price>' + eur(pr(p, v)) + '</p>' + (p.v.length > 1 ? '<fieldset class="au-var"><legend>' + (p.type === 'face' || p.id === 'hand' ? L('Size', 'Размер') : L('Scent', 'Аромат')) + '</legend>' + p.v.map(function (x, k) { return '<label><input type="radio" name="v" value="' + k + '" data-change="var" data-arg="' + id + '" data-k="v' + k + '"' + (k === v ? ' checked' : '') + '><span>' + vl(p, k) + '</span></label>'; }).join('') + '</fieldset>' : '<p class="au-one">' + vl(p, 0) + '</p>') + '<div class="au-actions"><div class="au-qty" role="group" aria-label="' + L('Quantity', 'Количество') + '"><button type="button" data-act="q-" data-k="q-" aria-label="' + L('One less', 'Един по-малко') + '">−</button><output data-q>' + Q + '</output><button type="button" data-act="q+" data-k="q+" aria-label="' + L('One more', 'Един повече') + '">+</button></div><button type="button" class="au-btn" data-act="addq" data-arg="' + id + '" data-k="addq">' + L('Add to bag', 'Добавете в количката') + '</button>' + heart(p) + '</div><dl class="au-facts"><div><dt>' + L('Inside', 'Състав') + '</dt><dd>' + T(p.i) + '</dd></div><div><dt>' + L('How to use it', 'Как се използва') + '</dt><dd>' + T(p.u) + '</dd></div><div><dt>' + L('Good to know', 'Добре е да знаете') + '</dt><dd>' + T(p.x) + '</dd></div><div><dt>' + L('Delivery', 'Доставка') + '</dt><dd>' + L('Free above ', 'Безплатна над ') + eur(FREE) + '. ' + L('Otherwise from ', 'Иначе от ') + eur(3.5) + '.</dd></div></dl></div></div><section class="au-page au-more"><h2>' + L('Sits well next to it', 'Комбинирайте с') + '</h2><div class="au-grid">' + next.map(card).join('') + '</div></section>';
  });
  ND.on('shot', function (b) { shot = +b; ND.refresh(); }); ND.on('var', function (id, el) { SEL[id] = +el.value; ND.refresh(); });
  ND.on('q+', function () { Q = Math.min(9, Q + 1); ND.refresh(); }); ND.on('q-', function () { Q = Math.max(1, Q - 1); ND.refresh(); });
  function put(id, v, q) { var x = S.bag.filter(function (b) { return b.id === id && b.v === v; })[0]; if (x) x.q = Math.min(9, x.q + q); else S.bag.push({ id: id, v: v, q: q }); S.order = null; ND.save(); ND.refresh(); openBag(); }
  function openBag() { var d = $('au-bag'); if (!d.open) d.showModal(); }
  ND.on('add', function (id) { put(id, SEL[id], 1); }); ND.on('addq', function (id) { put(id, SEL[id], Q); });
  ND.on('bag', openBag); ND.on('closebag', function () { $('au-bag').close(); });
  function qc(i, d) { var b = S.bag[+i]; if (!b) return; b.q = Math.min(9, b.q + d); if (b.q < 1) S.bag.splice(+i, 1); var k = document.activeElement.getAttribute('data-k'), dr = $('au-bag'); ND.save(); ND.refresh(); if (dr.open && k) { var n = dr.querySelector('[data-k="' + k + '"]') || dr.querySelector('[data-k=closebag]'); if (n) n.focus(); } }
  ND.on('inc', function (i) { qc(i, 1); }); ND.on('dec', function (i) { qc(i, -1); }); ND.on('rm', function (i) { qc(i, -99); });
  ND.on('wish', function (id) { var i = S.wish.indexOf(id); if (i < 0) S.wish.push(id); else S.wish.splice(i, 1); ND.save(); ND.refresh(); ND.say(T(by[id].n) + (i < 0 ? L(' is saved', ': запазено в любими') : L(' is no longer saved', ': махнато от любими'))); });
  ['au-bag', 'au-search'].forEach(function (i) { $(i).addEventListener('click', function (e) { if (e.target === this || e.target.closest('a')) this.close(); }); });
  /* search */
  function find(q) { q = q.trim().toLowerCase(); if (!q) return []; return P.filter(function (p) { return [p.n, p.l, p.i, W[p.when], TY[p.type]].concat(p.v.map(function (x) { return x[0]; })).map(function (a) { return typeof a === 'string' ? a : a.join(' '); }).join(' ').toLowerCase().indexOf(q) > -1; }); }
  ND.on('search', function () { $('au-search').showModal(); $('au-q').focus(); });
  ND.on('closesearch', function () { $('au-search').close(); });
  ND.on('q', function (a, el) { var r = find(el.value), v = el.value.trim(); $('au-sr').innerHTML = !v ? '' : r.length ? '<ul>' + r.map(function (p) { return '<li><a href="#/p/' + p.id + '"><span style="background:' + p.c + '">' + im(p, 0, '64px') + '</span><b>' + T(p.n) + '</b><span>' + eur(pr(p, SEL[p.id])) + '</span></a></li>'; }).join('') + '</ul>' : '<p>' + L('Nothing found for ', 'Няма резултат за ') + '„' + esc(v) + '“. ' + L('Try a shorter word.', 'Опитайте с по-кратка дума.') + '</p>'; });
  $('au-search').addEventListener('submit', function () { var r = find($('au-q').value); if (r.length) { $('au-search').close(); ND.go('#/p/' + r[0].id); } });
  ND.view('wishlist', { en: 'Saved', bg: 'Любими' }, function () { return '<div class="au-page"><header class="au-ph"><h1>' + L('Saved for later', 'Запазени за по-късно') + '</h1></header>' + (S.wish.length ? '<h2 class="nd-vh">' + L('Products', 'Продукти') + '</h2><div class="au-grid">' + S.wish.map(function (i) { return card(by[i]); }).join('') + '</div>' : empty(L('Nothing here yet. Tap the heart on a product.', 'Още няма нищо. Докоснете сърцето на някой продукт.'), 1)) + '</div>'; });
  function sum() { return '<dl class="au-sum"><div><dt>' + L('Products', 'Продукти') + '</dt><dd data-sub>' + eur(sub()) + '</dd></div><div><dt>' + L('Delivery', 'Доставка') + '</dt><dd data-ship>' + (ship() ? eur(ship(), 2) : L('Free', 'Безплатна')) + '</dd></div><div><dt>' + L('Total with VAT', 'Общо с ДДС') + '</dt><dd data-total>' + eur(sub() + ship()) + '</dd></div></dl>'; }
  ND.view('bag', { en: 'Bag', bg: 'Количка' }, function () { return '<div class="au-page"><header class="au-ph"><h1>' + L('Your bag', 'Вашата количка') + '</h1></header>' + (S.bag.length ? '<div class="au-two"><div>' + lines() + '</div><aside>' + gift() + sum() + '<a class="au-btn" href="#/checkout">' + L('Go to checkout', 'Към поръчката') + '</a></aside></div>' : empty(L('The bag is empty.', 'Количката е празна.'), 1)) + '</div>'; });
  ND.view('checkout', { en: 'Checkout', bg: 'Поръчка' }, function () {
    if (!S.bag.length) return '<div class="au-page">' + empty(L('Add something first.', 'Първо добавете нещо.')) + '</div>';
    var rad = function (n, o, cur) { return Object.keys(o).map(function (k) { return '<label class="au-opt"><input type="radio" name="' + n + '" value="' + k + '" data-change="' + n + '" data-k="' + n + k + '"' + (cur === k ? ' checked' : '') + '><span><b>' + T(o[k][1]) + '</b><small>' + T(o[k][2]) + '</small></span>' + (n === 'ship' ? '<em>' + (sub() >= FREE ? L('Free', 'Безплатна') : eur(o[k][0], 2)) + '</em>' : '') + '</label>'; }).join(''); };
    return '<div class="au-page"><header class="au-ph"><h1>' + L('Checkout', 'Поръчка') + '</h1><p class="au-sim">' + L('Simulated. No payment is taken and nothing is shipped.', 'Симулация. Не се взема плащане и нищо не се изпраща.') + '</p></header><form class="au-two" data-submit="order" novalidate><div><fieldset><legend>' + L('Who is it for?', 'За кого е?') + '</legend><div class="au-fields"><label>' + L('Name', 'Име') + '<input name="name" autocomplete="off" data-input="fld" data-k="n" value="' + esc(S.name) + '"></label><label>' + L('Town', 'Град') + '<input name="town" autocomplete="off" data-input="fld" data-k="t" value="' + esc(S.town) + '"></label></div><p class="au-hint">' + ND.demoNote + ' ' + L('Any name and town will do.', 'Става всяко име и град.') + '</p></fieldset><fieldset><legend>' + L('How should it arrive?', 'Как да пристигне?') + '</legend>' + rad('ship', SHIP, S.ship) + '</fieldset><fieldset><legend>' + L('How would you pay?', 'Как бихте платили?') + '</legend>' + rad('pay', { card: [0, ['Demo card', 'Демо карта'], ['No card number is asked for', 'Не искаме номер на карта']], cash: [0, ['Cash on delivery', 'Наложен платеж'], ['Pay the courier', 'Плащате на куриера']] }, S.pay) + '</fieldset></div><aside>' + '<ul class="au-mini">' + S.bag.map(function (b) { return '<li><span>' + b.q + ' × ' + T(by[b.id].n) + ', ' + vl(by[b.id], b.v) + '</span><b>' + eur(b.q * pr(by[b.id], b.v)) + '</b></li>'; }).join('') + '</ul>' + sum() + '<p class="au-err" role="alert"></p><button class="au-btn" type="submit" data-k="order">' + L('Place the simulated order', 'Направете симулирана поръчка') + '</button></aside></form></div>';
  });
  ND.on('ship', function (a, el) { S.ship = el.value; ND.save(); ND.refresh(); }); ND.on('pay', function (a, el) { S.pay = el.value; ND.save(); }); ND.on('fld', function (a, el) { S[el.name] = el.value; ND.save(); });
  ND.on('order', function (a, f) {
    if (!S.name.trim() || !S.town.trim()) { f.querySelector('.au-err').textContent = L('Write a name and a town first.', 'Първо напишете име и град.'); f.elements[S.name.trim() ? 'town' : 'name'].focus(); return; }
    S.order = { code: ND.code('AU'), name: S.name.trim(), town: S.town.trim(), ship: S.ship, cost: ship(), sum: sub(), lines: S.bag.map(function (b) { return { id: b.id, v: b.v, q: b.q }; }) }; S.bag = []; ND.save(); ND.go('#/order');
  });
  ND.view('order', { en: 'Order confirmed', bg: 'Поръчката е приета' }, function () {
    var o = S.order; if (!o) return '<div class="au-page">' + empty(L('There is no simulated order yet.', 'Още няма симулирана поръчка.')) + '</div>';
    return '<div class="au-page au-ok"><h1>' + L('Thank you, ', 'Благодарим, ') + esc(o.name) + '.</h1><p class="au-lead">' + L('Order ', 'Поръчка ') + '<b data-code>' + o.code + '</b>. ' + T(SHIP[o.ship][1]) + ', ' + esc(o.town) + ', ' + T(SHIP[o.ship][2]) + '.</p><div class="au-okp">' + o.lines.map(function (b) { return '<figure style="--room:' + by[b.id].c + '">' + im(by[b.id], 0, '200px') + '<figcaption>' + b.q + ' × ' + T(by[b.id].n) + '</figcaption></figure>'; }).join('') + '</div><p class="au-tot"><span>' + L('Total with VAT', 'Общо с ДДС') + '</span><strong data-total>' + eur(o.sum + o.cost) + '</strong></p><p class="au-sim">' + L('This order is simulated. Nothing was charged, sent or stored outside this browser.', 'Поръчката е симулирана. Нищо не е таксувано, изпратено или записано извън този браузър.') + '</p><a class="au-btn" href="#/shop">' + L('Back to the shop', 'Обратно към магазина') + '</a></div>';
  });
  ND.view('help', { en: 'Delivery and returns', bg: 'Доставка и връщане' }, function () {
    return '<div class="au-page au-help"><header class="au-ph"><h1>' + L('Delivery and returns', 'Доставка и връщане') + '</h1><p class="au-lead">' + L('Example terms. A real shop would show its own here.', 'Примерни условия. Истински магазин ще покаже своите тук.') + '</p></header>' + [[L('When will it arrive?', 'Кога ще пристигне?'), L('A courier takes 1 to 3 working days, a parcel locker 2 to 3.', 'Куриерът пристига за 1 до 3 работни дни, а в автомат пратката е за 2 до 3.')], [L('What does delivery cost?', 'Колко струва доставката?'), L('Courier €4.90, locker €3.50. Above €60 both are free.', 'Куриер 4,90 €, автомат 3,50 €. Над 60 € и двете са безплатни.')], [L('Can I send something back?', 'Мога ли да върна нещо?'), L('Yes, unopened products within 14 days.', 'Да, неотворени продукти до 14 дни.')], [L('Do you test on animals?', 'Тествате ли върху животни?'), L('Aurel is fictional, so nothing has been made or tested at all.', 'Aurel е измислена марка, така че нищо не е произвеждано или тествано.')]].map(function (q, i) { return '<details' + (i ? '' : ' open') + '><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div>';
  });
    /* ingredient index: pick one and see where it is, or hide what you avoid */
  var ING = [
    ['shea', ['Shea butter', 'Масло от шеа'], ['Soft at body warmth. It stays on dry skin and keeps the water in.', 'Омеква от топлината на тялото. Остава върху сухата кожа и задържа водата.'], ['daycream', 'cream']],
    ['olive', ['Olive', 'Маслина'], ['As oil in the soap and as light squalane in the serum. Two very different textures from one fruit.', 'Като зехтин в сапуна и като лек сквалан в серума. Две много различни текстури от един плод.'], ['serum', 'soap']],
    ['rose', ['Rose', 'Роза'], ['Rose water in the morning, rosehip oil at night.', 'Розова вода сутрин, масло от шипка вечер.'], ['serum', 'oil']],
    ['clay', ['Clay', 'Глина'], ['Picks up oil from the surface. Good weekly, too much daily.', 'Поема мазнината от повърхността. Веднъж седмично е добре, всеки ден е прекалено.'], ['mask', 'soap']],
    ['glyc', ['Glycerine', 'Глицерин'], ['Plain, old and reliable. It holds water where you put it.', 'Обикновен, стар и надежден. Задържа водата там, където го сложите.'], ['cleanser', 'serum', 'hand']],
    ['cham', ['Chamomile', 'Лайка'], ['A quiet smell for the last step of the evening.', 'Тих аромат за последната стъпка вечер.'], ['cream']],
    ['nuts', ['Nut oils', 'Ядкови масла'], ['Rich and slow. If you are allergic to nuts, leave this one on the shelf.', 'Богати и бавни. Ако сте алергични към ядки, оставете този продукт на рафта.'], ['oil']],
    ['bee', ['Beeswax and honey', 'Пчелен восък и мед'], ['They make a cream thick and a mask smooth. Neither is vegan.', 'Правят крема плътен, а маската гладка. Нито едното не е веган.'], ['cream', 'mask']]
  ], ing = 'olive';
  ND.view('inside', { en: 'What is inside', bg: 'Какво има вътре' }, function () {
    var x = ING.filter(function (i) { return i[0] === ing; })[0];
    return '<div class="au-page au-in"><header class="au-ph"><h1>' + L('What is inside', 'Какво има вътре') + '</h1><p class="au-lead">' + L('Pick an ingredient and see which jar it is in. Useful when you love it, and when you avoid it.', 'Изберете съставка и вижте в кой продукт я има. Полезно е и когато я обичате, и когато я избягвате.') + '</p></header><div class="au-ing" role="group" aria-label="' + L('Ingredients', 'Съставки') + '">' + ING.map(function (i) { return '<button type="button" data-act="ing" data-arg="' + i[0] + '" data-k="i-' + i[0] + '" aria-pressed="' + (i[0] === ing) + '">' + T(i[1]) + '</button>'; }).join('') + '</div><div class="au-inb" aria-live="polite"><div><h2>' + T(x[1]) + '</h2><p class="au-lead">' + T(x[2]) + '</p></div><div class="au-grid">' + x[3].map(function (i) { return card(by[i]); }).join('') + '</div></div><section class="au-wo"><h2>' + L('Without it, you still have', 'Без нея остават') + '</h2><p>' + P.filter(function (p) { return x[3].indexOf(p.id) < 0; }).map(function (p) { return '<a href="#/p/' + p.id + '">' + T(p.n) + '</a>'; }).join(', ') + '.</p></section></div>';
  });
  ND.on('ing', function (i) { ing = i; ND.refresh(); });
  ND.start();
})();
