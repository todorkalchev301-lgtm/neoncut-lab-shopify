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
  var L = ND.L, H = ND.esc, D = document;
  ND.load({ v: {}, h: [], dev: 'd', cur: 'h', sent: null, side: 'after' });
  /* real file sizes in KB: the photo at 2400 px as downloaded, and the 960 px version this page needs */
  var KB = { lane: [692, 69], wings: [773, 69], road: [678, 66], water: [404, 36], art: [619, 64], tools: [423, 27], bells: [255, 22], seat: [394, 46], wall: [366, 50], wheel: [657, 62] };
  var ALT = { lane: L('Bike lane sign painted on asphalt', 'Знак за велоалея, нарисуван на асфалт'), wings: L('Black road bike in front of a wall with painted wings', 'Черен шосеен велосипед пред стена с нарисувани крила'), road: L('Rider standing with a silver road bike on a bridge', 'Колоездач със сребрист шосеен велосипед на мост'), water: L('Green road bike leaning on a fence by the sea', 'Зелен шосеен велосипед, подпрян на ограда край морето'), art: L('Road bike in a shop with posters on the wall', 'Шосеен велосипед в магазин с плакати на стената'), tools: L('Yellow and black spanners on a blue bench', 'Жълти и черни гаечни ключове върху син плот'), bells: L('Two brass bells on a handlebar', 'Два месингови звънеца на кормило'), seat: L('Saddle of a red city bike', 'Седалка на червен градски велосипед'), wall: L('City bike with a basket by an old wall', 'Градски велосипед с кошница до стара стена'), wheel: L('Wheels and their long shadows', 'Колела и дългите им сенки') };
  var O = {
    h: L('Welcome to our website', 'Добре дошли в нашия уебсайт'),
    p: L('Our company was established with the purpose of offering a complete range of services in the field of bicycle maintenance, repair and rental for private and corporate clients, with an individual approach to each client.', 'Нашата фирма е създадена с цел да предлага пълна гама от услуги в областта на поддръжката, ремонта и отдаването под наем на велосипеди за частни и корпоративни клиенти с индивидуален подход към всеки клиент.'),
    b: L('Click here', 'Натиснете тук'), price: '25', hours: 'mf', hero: 'lane', card: 'wheel', contrast: 0, phone: 0, img: 0, alt: 0, lazy: 0,
    title: L('Home', 'Начало'), desc: ''
  };
  var S = {
    h: L('Your bike, ready by tomorrow', 'Велосипедът ви е готов до утре'),
    p: L('Leave it before six in the evening. We check brakes, gears and tyres, call you with the price and start only when you say yes.', 'Оставете го до шест вечерта. Проверяваме спирачките, скоростите и гумите, обаждаме се с цената и започваме само след вашето съгласие.'),
    b: L('Book a repair', 'Запазете час за ремонт'), price: '32', hours: 'ms', hero: 'wings', card: 'tools', contrast: 1, phone: 1, img: 1, alt: 1, lazy: 1,
    title: L('Bike repair in one day | Spoke', 'Ремонт на велосипеди за един ден | Spoke'), desc: L('Bike repair and rental by the river. Leave your bike before six, collect it tomorrow. Price by phone before we start.', 'Ремонт и велосипеди под наем до реката. Оставете велосипеда до шест и го вземете утре. Цената научавате по телефона, преди да започнем.')
  };
  /* values are kept as '@' when they equal the suggestion, so the sample follows the page language */
  var get = function (k, before) { var x = before ? undefined : ND.s.v[k]; return x === undefined ? O[k] : x === '@' ? S[k] : x; };
  var done = function (k) { return ND.s.v[k] !== undefined && get(k) !== O[k]; };
  function put(k, v, quiet) {
    if (v === get(k)) return;
    var l = ND.s.h[ND.s.h.length - 1]; if (!(quiet && l && l[0] === k && l[2])) ND.s.h.push([k, ND.s.v[k] === undefined ? null : ND.s.v[k], quiet ? 1 : 0]);
    if (v === O[k]) delete ND.s.v[k]; else ND.s.v[k] = v === S[k] ? '@' : v; ND.s.sent = null; ND.save();
  }
  var PAGE = ['h', 'hero', 'p', 'b', 'hours', 'card', 'price', 'contrast', 'phone'], TECH = ['img', 'alt', 'lazy', 'title', 'desc'], ALL = PAGE.concat(TECH);
  var NAME = { h: L('Headline', 'Заглавие'), hero: L('Main picture', 'Основна снимка'), p: L('First paragraph', 'Първи абзац'), b: L('Button', 'Бутон'), hours: L('Opening hours', 'Работно време'), card: L('Repair picture', 'Снимка за ремонта'), price: L('Price', 'Цена'), contrast: L('Text colour', 'Цвят на текста'), phone: L('Phone layout', 'Изглед на телефон'), img: L('Picture files', 'Файлове на снимките'), alt: L('Picture descriptions', 'Описания на снимките'), lazy: L('Loading order', 'Ред на зареждане'), title: L('Title in search', 'Заглавие в търсачката'), desc: L('Description in search', 'Описание в търсачката') };
  var WHY = {
    h: L('It greets, but it does not say what you get. Write what changes for the customer.', 'Поздравява, но не казва какво получавате. Напишете какво се променя за клиента.'),
    hero: L('A road sign on asphalt. Show a bike someone wants to ride.', 'Пътен знак върху асфалт. Покажете велосипед, който някой иска да кара.'),
    p: L('One long sentence about the company. Say what happens after the customer walks in.', 'Едно дълго изречение за фирмата. Кажете какво се случва, след като клиентът влезе.'),
    b: L('Nobody knows what is behind this button. Name the action.', 'Никой не знае какво има зад този бутон. Назовете действието.'),
    hours: L('The workshop now opens on Saturday, the site does not know it.', 'Сервизът вече работи и в събота, но сайтът не знае.'),
    card: L('The picture of the repair service shows a shadow, not a repair.', 'Снимката на услугата показва сянка, а не ремонт.'),
    price: L('The price was changed in spring. Customers still arrive with the old one.', 'Цената е променена през пролетта. Клиентите още идват със старата.'),
    contrast: L('Pale grey text is hard to read outdoors, where people look for a repair shop.', 'Бледосивият текст трудно се чете навън, а точно там се търси сервиз.'),
    phone: L('On a phone the button is far below the picture and too small for a thumb.', 'На телефон бутонът е далеч под снимката и е твърде малък за палец.')
  };
  var HOURS = { mf: L('Monday to Friday, 9:00 to 18:00', 'Понеделник до петък, 9:00 до 18:00'), ms: L('Monday to Friday, 9:00 to 18:00, Saturday, 10:00 to 15:00', 'Понеделник до петък, 9:00 до 18:00, събота, 10:00 до 15:00'), all: L('Every day, 9:00 to 19:00', 'Всеки ден, 9:00 до 19:00') };
  var lum = function (h) { return [1, 3, 5].map(function (i) { var c = parseInt(h.substr(i, 2), 16) / 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }).reduce(function (a, c, i) { return a + c * [.2126, .7152, .0722][i]; }, 0); };
  var con = function (a) { return Math.round(105 / (lum(a) * 100 + 5) * 10) / 10; }, C0 = '#A9B4BE', C1 = '#22303C';
  var weight = function (before) { var i = before ? 0 : get('img') ? 1 : 0; return KB[get('hero', before)][i] + KB[get('card', before)][i] + KB.road[i]; };

  /* the sample page itself */
  function page(before, o) {
    o = o || {}; var g = function (k) { return get(k, before); }, ed = o.edit && !before;
    var t = function (k, cls) { return '<' + (k === 'b' ? 'span' : 'p') + ' class="' + cls + '"' + (ed ? ' contenteditable="plaintext-only" role="textbox" aria-label="' + NAME[k] + '" data-type="' + k + '" spellcheck="false"' : '') + '>' + H(g(k)) + '</' + (k === 'b' ? 'span' : 'p') + '>'; };
    var im = function (n, w, h, e) { return '<img src="' + ND.img('op-' + n, 1) + '" srcset="' + ND.img('op-' + n, 1) + ' 640w, ' + ND.img('op-' + n) .replace('.webp', '-m.webp') + ' 960w" sizes="(max-width:700px) 90vw, 50vw" width="' + w + '" height="' + h + '" alt="' + (o.edit ? H(ALT[n]) : '') + '"' + (e ? '' : ' loading="lazy"') + '>'; };
    var mk = function (k) { return ed && o.marks ? '<button type="button" class="op-mk' + (done(k) ? ' ok' : '') + (ND.s.cur === k ? ' on' : '') + '" data-act="pick" data-arg="' + k + '" data-k="m' + k + '" aria-label="' + (PAGE.indexOf(k) + 1) + ', ' + NAME[k] + (done(k) ? L(', corrected', ', поправено') : '') + '">' + (done(k) ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' : PAGE.indexOf(k) + 1) + '</button>' : ''; };
    return '<div class="os' + (g('contrast') ? ' os-c' : '') + (g('phone') ? ' os-p' : '') + '"><div class="os-top"><b>Spoke</b><span class="os-hr">' + HOURS[g('hours')] + mk('hours') + '</span></div>' +
      '<div class="os-hero"><div class="os-im">' + im(g('hero'), 1600, 1067, 1) + mk('hero') + '</div><div class="os-tx"><div class="os-w">' + t('h', 'os-h') + mk('h') + '</div><div class="os-w">' + t('p', 'os-t') + mk('p') + mk('contrast') + '</div><div class="os-w os-bt">' + t('b', 'os-b') + mk('b') + mk('phone') + '</div></div></div>' +
      '<div class="os-cd"><div><div class="os-im">' + im(g('card'), 1200, 900) + mk('card') + '</div><p class="os-n">' + L('Full service', 'Пълно обслужване') + '</p><p class="os-pr">' + (ND.bg ? H(g('price')) + ' €' : '€' + H(g('price'))) + mk('price') + '</p></div><div><div class="os-im">' + im('road', 1200, 900) + '</div><p class="os-n">' + L('Bike for a day', 'Велосипед за един ден') + '</p><p class="os-pr">' + ND.eur(18) + '</p></div></div></div>';
  }
  function frame(before, dev, o) {
    var W = dev === 'd' ? 1060 : 375, vw = D.documentElement.clientWidth, room = o.room(vw), z = Math.min(1, room / W), small = dev === 'd' && z < .7;
    return '<div class="op-fr ' + dev + '" style="width:' + Math.round(W * z) + 'px"' + (o.edit ? '' : ' role="img" aria-label="' + (before ? L('Sample page before the changes', 'Примерната страница преди промените') : L('Sample page with your changes', 'Примерната страница с вашите промени')) + '"') + '><div style="zoom:' + z + '" class="op-z"' + (o.edit ? '' : ' aria-hidden="true"') + '>' + page(before, { edit: o.edit, marks: o.edit && !small }) + '</div></div>';
  }
  function field(k) {
    var v = get(k), id = 'op-f-' + k;
    if (k === 'hero' || k === 'card') return '<div class="op-pics" role="group" aria-label="' + NAME[k] + '">' + (k === 'hero' ? ['lane', 'wings', 'water', 'art'] : ['wheel', 'tools', 'bells', 'seat']).map(function (n) { return '<button type="button" data-act="pic" data-arg="' + k + ',' + n + '" data-k="' + k + n + '" aria-pressed="' + (v === n) + '" aria-label="' + H(ALT[n]) + '"><img src="' + ND.img('op-' + n, 1) + '" alt="" width="120" height="80"></button>'; }).join('') + '</div>';
    if (k === 'hours') return '<label for="' + id + '">' + NAME[k] + '</label><select id="' + id + '" data-change="set" data-arg="hours" data-k="fh">' + Object.keys(HOURS).map(function (h) { return '<option value="' + h + '"' + (h === v ? ' selected' : '') + '>' + HOURS[h] + '</option>'; }).join('') + '</select>';
    if (k === 'contrast') return '<p class="op-meas"><b data-con>' + ND.num(con(v ? C1 : C0), 1) + ':1</b> ' + L('contrast now, at least 4.5:1 is needed', 'контраст сега, нужни са поне 4,5:1') + '</p>';
    if (k === 'phone') return '<p class="op-meas"><b>' + (v ? 54 : 26) + ' px</b> ' + L('height of the button on a phone, 44 or more suits a thumb', 'височина на бутона на телефон, за палец са удобни поне 44') + '</p>';
    if (k === 'price') return '<label for="' + id + '">' + L('Full service, euro', 'Пълно обслужване, евро') + '</label><input id="' + id + '" inputmode="numeric" maxlength="4" value="' + H(v) + '" data-input="price" data-k="fp">';
    return '<label for="' + id + '">' + NAME[k] + '</label><textarea id="' + id + '" rows="' + (k === 'p' ? 6 : 2) + '" data-input="type" data-arg="' + k + '" data-k="ft' + k + '">' + H(v) + '</textarea><p class="op-cnt"><span data-cnt>' + v.length + '</span> ' + L('characters', 'знака') + '</p>';
  }
  function left() { return PAGE.filter(function (k) { return !done(k); }).length; }
  function editor() {
    var k = ND.s.cur, i = PAGE.indexOf(k), n = left(), ok = done(k);
    return '<div class="op-hd"><h1>' + (n === 9 ? L('Nine notes in red pencil', 'Девет бележки с червен молив') : n ? L('Corrected ', 'Поправени ') + (9 - n) + L(' of 9', ' от 9') : L('The page is clean', 'Страницата е изчистена')) + '</h1><div class="op-seg" role="group" aria-label="' + L('Screen', 'Екран') + '">' + [['d', L('Computer', 'Компютър')], ['m', L('Phone', 'Телефон')]].map(function (x) { return '<button type="button" data-act="dev" data-arg="' + x[0] + '" data-k="dv' + x[0] + '" aria-pressed="' + (ND.s.dev === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="op-ed"><div class="op-stage" data-stage>' + frame(0, ND.s.dev, { edit: 1, room: function (w) { return w >= 1100 ? Math.min(w - 480, 1060) : w - 36; } }) + '</div>' +
      '<aside class="op-pan" aria-label="' + L('Note', 'Бележка') + '"><ol class="op-list">' + PAGE.map(function (x, j) { return '<li><button type="button" data-act="pick" data-arg="' + x + '" data-k="l' + x + '" aria-label="' + (j + 1) + ', ' + NAME[x] + (done(x) ? L(', corrected', ', поправено') : '') + '" class="' + (done(x) ? 'ok' : '') + '" aria-pressed="' + (x === k) + '">' + (j + 1) + '</button></li>'; }).join('') + '</ol><h2>' + NAME[k] + '</h2><p class="op-why">' + WHY[k] + '</p><div class="op-fld">' + field(k) + '</div><p class="op-row">' + (get(k) === S[k] ? '<button type="button" class="op-b2" data-act="orig" data-arg="' + k + '" data-k="sg">' + L('Put the old one back', 'Върнете старото') + '</button>' : '<button type="button" class="op-b" data-act="sug" data-arg="' + k + '" data-k="sg">' + (/contrast|phone/.test(k) ? L('Correct it', 'Поправете го') : L('Use our suggestion', 'Използвайте нашето предложение')) + '</button>') + (n ? '<button type="button" class="op-l" data-act="next" data-k="nx">' + L('Next note', 'Следваща бележка') + '</button>' : '<a class="op-l" href="#/technical">' + L('On to the technical part', 'Към техническата част') + '</a>') + '</p></aside></div>';
  }
  ND.shell = function () {
    var h = D.querySelector('[data-ed-view]'), a = D.activeElement, k = a && h.contains(a) && a.getAttribute('data-k'), sel = a && a.selectionStart;
    if (D.body.dataset.view === 'home') { h.innerHTML = editor(); if (k) { k = h.querySelector('[data-k="' + k + '"]'); if (k) { k.focus({ preventScroll: true }); try { if (sel != null) k.setSelectionRange(sel, sel); } catch (e) {} } } }
    var n = ALL.filter(done).length, b = D.querySelector('[data-n]'); b.textContent = n; b.hidden = !n;
    D.querySelector('[data-undo]').disabled = !ND.s.h.length;
    var hm = D.querySelector('[data-home]'); if (D.body.dataset.view === 'home') hm.setAttribute('aria-current', 'page'); else hm.removeAttribute('aria-current');
  };
  var goPan = function () { if (innerWidth < 1100) { var p = D.querySelector('.op-pan'); if (p) p.scrollIntoView({ block: 'start', behavior: ND.reduced ? 'auto' : 'smooth' }); } };
  ND.on('pick', function (k, el) { ND.s.cur = k; ND.save(); ND.shell(); if (el.classList.contains('op-mk')) goPan(); });
  ND.on('next', function () { var i = PAGE.indexOf(ND.s.cur); for (var j = 1; j < 10; j++) { var k = PAGE[(i + j) % 9]; if (!done(k)) { ND.s.cur = k; break; } } ND.save(); ND.shell(); });
  ND.on('dev', function (v) { ND.s.dev = v; ND.save(); ND.refresh(); });
  ND.on('sug', function (k) { put(k, S[k]); if (k === 'phone') ND.s.dev = 'm'; ND.refresh(); ND.say(NAME[k] + L(': corrected', ': поправено')); });
  ND.on('orig', function (k) { put(k, O[k]); ND.refresh(); });
  ND.on('pic', function (a) { a = a.split(','); put(a[0], a[1]); ND.refresh(); });
  ND.on('set', function (k, el) { put(k, el.value); ND.refresh(); });
  ND.on('price', function (a, el) { el.value = el.value.replace(/\D/g, ''); if (el.value) { put('price', el.value, 1); ND.shell(); } });
  ND.on('type', function (k, el) { put(k, el.value, 1); ND.refresh(); });
  /* typing straight on the page */
  D.addEventListener('input', function (e) {
    var el = e.target.closest && e.target.closest('[data-type]'); if (!el) return; var k = el.dataset.type; put(k, el.textContent, 1); ND.s.cur = k;
    var f = D.querySelector('#op-f-' + k), c = D.querySelector('[data-cnt]'); if (f) { f.value = el.textContent; c.textContent = el.textContent.length; } D.querySelector('[data-undo]').disabled = false;
  });
  D.addEventListener('focusin', function (e) { var el = e.target.closest && e.target.closest('[data-type]'); if (el && ND.s.cur !== el.dataset.type) { ND.s.cur = el.dataset.type; ND.save(); var x = D.querySelector('.op-pan'), t = D.createElement('div'); t.innerHTML = editor(); x.replaceWith(t.querySelector('.op-pan')); D.querySelectorAll('.op-mk').forEach(function (m) { m.classList.toggle('on', m.dataset.arg === ND.s.cur); }); } });
  D.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.type) { e.preventDefault(); e.target.blur(); } });
  D.addEventListener('focusout', function (e) { if (e.target.dataset && e.target.dataset.type) setTimeout(function () { if (!D.activeElement || !D.activeElement.closest('[data-stage]')) ND.shell(); }, 0); });
  ND.on('undo', function () { var x = ND.s.h.pop(); if (!x) return; if (x[1] === null) delete ND.s.v[x[0]]; else ND.s.v[x[0]] = x[1]; if (PAGE.indexOf(x[0]) >= 0) ND.s.cur = x[0]; ND.save(); ND.refresh(); ND.say(NAME[x[0]] + L(': one step back', ': една стъпка назад')); });
  ND.on('reset', function () { ND.s.v = {}; ND.s.h = []; ND.s.cur = 'h'; ND.s.sent = null; ND.save(); ND.refresh(); ND.say(L('The page is as it was', 'Страницата е както в началото')); });
  addEventListener('resize', (function () { var w = innerWidth, t; return function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(function () { ND.refresh(); }, 120); }; })());

  /* technical part: everything here is counted from the sample page */
  ND.on('tog', function (k) { put(k, done(k) ? O[k] : S[k]); ND.refresh(); });
  ND.view('technical', { en: 'Technical', bg: 'Технически' }, function () {
    var w0 = weight(1), w1 = weight(0), t = get('title'), d = get('desc'), r = ND.L(1, 1);
    var row = function (k, txt, num) { var on = done(k); return '<li class="' + (on ? 'on' : '') + '"><div><h2>' + NAME[k] + '</h2><p>' + txt + '</p></div><p class="op-val">' + num + '</p><button type="button" class="' + (on ? 'op-b2' : 'op-b') + '" data-act="tog" data-k="t' + k + '" data-arg="' + k + '" aria-pressed="' + on + '">' + (on ? L('Undo', 'Отменете') : L('Apply', 'Приложете')) + '</button></li>'; };
    return '<div class="op-pg"><h1>' + L('What visitors never see, but feel', 'Това, което посетителят не вижда, но усеща') + '</h1><div class="op-w"><p><b data-kb>' + ND.num(w1) + ' KB</b> ' + L('for three pictures', 'за три снимки') + '</p><div class="op-wb" role="img" aria-label="' + L('Before ', 'Преди ') + w0 + ' KB, ' + L('now ', 'сега ') + w1 + ' KB"><i style="width:' + Math.max(2, w1 / Math.max(w0, w1) * 100) + '%"></i></div><p>' + L('At the start: ', 'В началото: ') + ND.num(w0) + ' KB. ' + L('These are the real sizes of the files used in this sample.', 'Това са истинските размери на файловете в този пример.') + '</p></div><ul class="op-te">' +
      row('img', L('The photographs came straight from a camera, 2400 pixels wide. The page needs 960.', 'Снимките са направо от фотоапарата, широки 2400 пиксела. Страницата има нужда от 960.'), ND.num(w1) + ' KB') +
      row('alt', get('alt') ? [get('hero'), get('card'), 'road'].map(function (n) { return L('“', '„') + ALT[n] + L('”', '“'); }).join(', ') : L('A screen reader says “IMG 4471” three times.', 'Екранният четец казва три пъти „IMG 4471“.'), (get('alt') ? 3 : 0) + L(' of 3', ' от 3')) +
      row('lazy', L('Pictures below the first screen wait until someone scrolls to them.', 'Снимките под първия екран изчакват, докато някой стигне до тях.'), (get('lazy') ? 1 : 3) + L(' at the start', ' в началото')) + '</ul>' +
      '<section class="op-ser"><div><h2>' + L('How it looks in a search', 'Как изглежда в търсачка') + '</h2><p class="op-f"><label for="op-ti">' + NAME.title + '</label><input id="op-ti" value="' + H(t) + '" data-input="type" data-arg="title" data-k="ti"></p><p class="op-cnt">' + t.length + L(' characters, up to about 60 are shown', ' знака, показват се до около 60') + '</p><p class="op-f"><label for="op-de">' + NAME.desc + '</label><textarea id="op-de" rows="4" data-input="type" data-arg="desc" data-k="de">' + H(d) + '</textarea></p><p class="op-cnt">' + d.length + L(' characters, up to about 155 are shown', ' знака, показват се до около 155') + '</p><p class="op-row"><button type="button" class="op-b" data-act="seo" data-k="seo">' + L('Use our suggestion', 'Използвайте нашето предложение') + '</button></p></div>' +
      '<div class="op-sn" data-sn><p class="u">spoke.example</p><p class="t">' + (t ? H(t.length > 60 ? t.slice(0, 58) + ' …' : t) : L('No title', 'Без заглавие')) + '</p><p class="d">' + (d ? H(d.length > 158 ? d.slice(0, 155) + ' …' : d) : L('No description. The search engine picks a random sentence from the page.', 'Няма описание. Търсачката избира случайно изречение от страницата.')) + '</p></div></section></div>';
  });
  ND.on('seo', function () { put('title', S.title); put('desc', S.desc); ND.refresh(); });
  ND.view('compare', { en: 'Compare', bg: 'Сравнение' }, function () {
    var dev = ND.s.dev, two = function (w) { return w >= 1000 ? dev === 'd' ? (w - 170) / 2 : 375 : dev === 'd' ? w - 36 : Math.min(375, w - 36); };
    return '<div class="op-pg"><div class="op-hd"><h1>' + L('Before and after', 'Преди и след') + '</h1><div class="op-seg" role="group" aria-label="' + L('Screen', 'Екран') + '">' + [['d', L('Computer', 'Компютър')], ['m', L('Phone', 'Телефон')]].map(function (x) { return '<button type="button" data-act="dev" data-arg="' + x[0] + '" data-k="cv' + x[0] + '" aria-pressed="' + (dev === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' + (ALL.some(done) ? '' : '<p class="op-tip">' + L('You have not changed anything yet, so both look the same. ', 'Още нищо не сте променили, затова двете изглеждат еднакво. ') + '<button type="button" class="op-l" data-act="allin">' + L('Apply all suggestions', 'Приложете всички предложения') + '</button></p>') + '<div class="op-two"><section><h2>' + L('Before', 'Преди') + '</h2>' + frame(1, dev, { room: two }) + '</section><section><h2>' + L('After', 'След') + '</h2>' + frame(0, dev, { room: two }) + '</section></div></div>';
  });
  ND.on('allin', function () { ALL.forEach(function (k) { put(k, S[k]); }); ND.refresh(); });
  ND.view('summary', { en: 'Summary', bg: 'Обобщение' }, function () {
    var n = ALL.filter(done), val = function (k, b) { var v = get(k, b); if (k === 'hero' || k === 'card') return ALT[v]; if (k === 'hours') return HOURS[v]; if (k === 'price') return ND.bg ? v + ' €' : '€' + v; if (k === 'contrast') return ND.num(con(v ? C1 : C0), 1) + ':1'; if (k === 'phone') return L('button ', 'бутон ') + (v ? 54 : 26) + ' px'; if (k === 'img') return ND.num(weight(b)) + ' KB'; if (k === 'alt') return (v ? 3 : 0) + L(' of 3 described', ' от 3 с описание'); if (k === 'lazy') return (v ? 1 : 3) + L(' at the start', ' в началото'); return v || L('none', 'няма'); };
    if (ND.s.sent) return '<div class="op-pg op-ok"><h1>' + L('That is the whole job', 'Това е цялата работа') + '</h1><p>' + L('In a real order we would now confirm the size, do the work on a copy, show it to you and publish it only after your yes.', 'При истинска поръчка сега щяхме да потвърдим обема, да направим промените върху копие, да ви ги покажем и да ги публикуваме само след вашето съгласие.') + '</p><p class="op-code"><b data-code>' + ND.s.sent + '</b></p><p><b>' + L('This is a demonstration. Nothing was sent.', 'Това е демонстрация. Нищо не е изпратено.') + '</b></p><button type="button" class="op-b2" data-act="back">' + L('Back to the list', 'Обратно към списъка') + '</button></div>';
    if (!n.length) return '<div class="op-pg op-ok"><h1>' + L('No changes yet', 'Още няма промени') + '</h1><p>' + L('Correct a note on the page or apply a technical improvement and it appears here.', 'Поправете бележка в страницата или приложете техническо подобрение и то ще се появи тук.') + '</p><a class="op-b" href="#/">' + L('Open the page', 'Отворете страницата') + '</a></div>';
    var big = n.length > 8, mid = n.length > 1;
    return '<div class="op-pg"><h1>' + n.length + (n.length === 1 ? L(' change', ' промяна') : L(' changes', ' промени')) + '</h1><table class="op-t"><thead><tr><th scope="col">' + L('What', 'Какво') + '</th><th scope="col">' + L('Before', 'Преди') + '</th><th scope="col">' + L('After', 'След') + '</th></tr></thead><tbody>' + n.map(function (k) { return '<tr><th scope="row">' + NAME[k] + '</th><td data-l="' + L('Before', 'Преди') + '">' + H(val(k, 1)) + '</td><td data-l="' + L('After', 'След') + '">' + H(val(k)) + '</td></tr>'; }).join('') + '</tbody></table><section class="op-size"><h2>' + L('How we would count it', 'Как бихме го изчислили') + '</h2><p>' + (big ? L('Roughly a large change: up to five hours of work in our price list.', 'Приблизително голяма промяна: до пет часа работа в нашия ценоразпис.') : mid ? L('Roughly a medium change: up to two hours of work in our price list.', 'Приблизително средна промяна: до два часа работа в нашия ценоразпис.') : L('A small change: up to thirty minutes of work in our price list.', 'Малка промяна: до трийсет минути работа в нашия ценоразпис.')) + ' ' + L('The size is confirmed before anything is paid.', 'Обемът се потвърждава, преди да платите каквото и да е.') + '</p><p class="op-row"><button type="button" class="op-b" data-act="send">' + L('Send the list, simulated', 'Изпратете списъка, симулация') + '</button><a class="op-l" href="#/compare">' + L('Look at both versions', 'Вижте двете версии') + '</a></p></section></div>';
  });
  ND.on('send', function () { ND.s.sent = ND.code('OP'); ND.save(); ND.refresh(); scrollTo(0, 0); }); ND.on('back', function () { ND.s.sent = null; ND.save(); ND.refresh(); });
  ND.start();
})();
