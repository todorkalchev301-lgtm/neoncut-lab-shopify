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
  var S = ND.load({ t: 'mani', p: 'mila', d: '', h: '', name: '', bk: null }), open = '';
  var C = { hair: ['Hair', 'Коса'], nails: ['Hands and feet', 'Ръце и крака'], face: ['Face', 'Лице'], body: ['Body', 'Тяло'] };
  /* id, group, price, minutes, picture, name, words inside the sentence, summary, steps, good to know */
  var X = [
    ['cut', 'hair', 48, 75, 'el-hair', ['Cut and finish', 'Подстригване и сешоар'], ['a cut and finish', 'подстригване и сешоар'], ['A wash, a cut that suits how you wear your hair every day, and a blow dry.', 'Измиване, подстрижка според това как носите косата си всеки ден, и сешоар.'], [['A talk in front of the mirror, with dry hair', 'Разговор пред огледалото, със суха коса'], ['Wash and a short head massage', 'Измиване и кратък масаж на главата'], ['Cut, blow dry and how to repeat it at home', 'Подстригване, сешоар и как да го повторите у дома']], ['Come with your hair worn the way you usually wear it.', 'Елате с косата така, както я носите обикновено.']],
    ['colour', 'hair', 110, 150, 'el-hair2', ['Colour from roots to ends', 'Боядисване от корен до връх'], ['colour from roots to ends', 'боядисване от корен до връх'], ['One even colour, a strand test first and a gloss at the end.', 'Един равномерен цвят, проба на кичур в началото и гланц накрая.'], [['Strand test and choice of shade', 'Проба на кичур и избор на нюанс'], ['Colour, about 45 minutes', 'Боя, около 45 минути'], ['Wash, gloss and blow dry', 'Измиване, гланц и сешоар']], ['If you have reacted to hair colour before, tell us and we will test on skin two days earlier.', 'Ако сте имали реакция към боя, кажете ни и ще направим проба на кожата два дни по-рано.']],
    ['blow', 'hair', 26, 40, 'el-hair3', ['Blow dry', 'Сешоар'], ['a blow dry', 'сешоар'], ['Straight, wavy or with volume, for the evening or for Monday.', 'Прав, на вълни или с обем, за вечерта или за понеделника.'], [['Wash', 'Измиване'], ['Heat protection', 'Защита от топлина'], ['Shape and finish', 'Оформяне и завършек']], ['Holds longer on hair without conditioner at the roots.', 'Държи по-дълго, когато няма балсам в корените.']],
    ['care', 'hair', 38, 50, 'el-supplies', ['Repair ritual', 'Възстановяваща грижа'], ['a repair ritual for my hair', 'възстановяваща грижа за косата'], ['A mask under warmth for dry or coloured hair, no scissors.', 'Маска с топлина за суха или боядисана коса, без ножица.'], [['Gentle wash', 'Нежно измиване'], ['Mask for twenty minutes under warmth', 'Маска за двадесет минути с топлина'], ['Cool rinse and drying', 'Хладно изплакване и подсушаване']], ['A good idea one week after colour.', 'Подходяща седмица след боядисване.']],
    ['mani', 'nails', 24, 50, 'el-nails', ['Manicure', 'Маникюр'], ['a manicure', 'маникюр'], ['Shape, cuticles, a hand massage and one coat of colour if you like.', 'Форма, кожички, масаж на ръцете и лак по желание.'], [['Old polish off, nails shaped', 'Сваляне на стария лак и оформяне'], ['Cuticles and hand massage', 'Кожички и масаж на ръцете'], ['Colour or clear polish', 'Цветен или прозрачен лак']], ['Polish needs about an hour before gloves and keys.', 'На лака му трябва около час преди ръкавици и ключове.']],
    ['gel', 'nails', 34, 80, 'el-nails2', ['Gel polish manicure', 'Маникюр с гел лак'], ['a gel polish manicure', 'маникюр с гел лак'], ['Colour that usually lasts between two and three weeks.', 'Цвят, който обикновено издържа между две и три седмици.'], [['Old gel off, included in the price', 'Сваляне на стария гел, включено в цената'], ['Shape and cuticles', 'Форма и кожички'], ['Base, two coats, top', 'База, два слоя, топ']], ['Please do not peel it off at home. Removal alone is free within a month.', 'Не го сваляйте сами у дома. До месец свалянето е безплатно.']],
    ['pedi', 'nails', 32, 60, 'el-water', ['Pedicure', 'Педикюр'], ['a pedicure', 'педикюр'], ['Warm water, smooth heels and neat nails.', 'Топла вода, гладки пети и подредени нокти.'], [['Foot bath', 'Вана за краката'], ['Heels, nails and cuticles', 'Пети, нокти и кожички'], ['Massage with cream and colour', 'Масаж с крем и лак']], ['Open shoes help the polish on the way home.', 'С отворени обувки лакът стига цял до вкъщи.']],
    ['clean', 'face', 52, 70, 'el-face', ['Deep cleansing facial', 'Дълбоко почистване на лице'], ['a deep cleansing facial', 'дълбоко почистване на лице'], ['Steam, careful cleansing by hand and a calming mask.', 'Пара, внимателно ръчно почистване и успокояваща маска.'], [['Skin reading and gentle peel', 'Преглед на кожата и нежен пилинг'], ['Steam and cleansing by hand', 'Пара и ръчно почистване'], ['Calming mask and SPF', 'Успокояваща маска и SPF']], ['A little redness for a day is normal. Avoid it right before an event.', 'Леко зачервяване за ден е нормално. Не я правете точно преди събитие.']],
    ['glow', 'face', 44, 50, 'el-brushes', ['Glow facial', 'Терапия за сияен вид'], ['a glow facial', 'терапия за сияен вид'], ['Light peel, massage and a moisture mask. No marks afterwards.', 'Лек пилинг, масаж и хидратираща маска. Без следи след това.'], [['Fruit acid peel, five minutes', 'Пилинг с плодови киселини, пет минути'], ['Face and neck massage', 'Масаж на лице и шия'], ['Moisture mask', 'Хидратираща маска']], ['The one to book on the day of a celebration.', 'Подходяща в самия ден на празника.']],
    ['roller', 'face', 29, 35, 'el-roller', ['Stone roller massage', 'Масаж с каменен ролер'], ['a stone roller massage for my face', 'масаж на лицето с каменен ролер'], ['Cool stone, light oil and half an hour of quiet.', 'Хладен камък, леко масло и половин час тишина.'], [['Cleansing', 'Почистване'], ['Oil and roller massage', 'Масло и масаж с ролер'], ['Cool towel', 'Хладна кърпа']], ['You can leave your make up at home for this one.', 'За него спокойно елате без грим.']],
    ['back', 'body', 42, 45, 'el-back', ['Back and shoulders', 'Гръб и рамене'], ['a back and shoulder massage', 'масаж на гръб и рамене'], ['For people who sit all day. Firm, slow, with warm oil.', 'За хора, които седят по цял ден. Стегнат, бавен, с топло масло.'], [['A few questions about how you feel', 'Няколко въпроса как се чувствате'], ['Massage of back, neck and shoulders', 'Масаж на гръб, врат и рамене'], ['Tea and ten minutes of rest', 'Чай и десет минути почивка']], ['With an injury or during pregnancy, please ask your doctor first.', 'При травма или бременност първо попитайте лекаря си.']],
    ['whole', 'body', 68, 80, 'el-room', ['Whole body massage', 'Масаж на цяло тяло'], ['a whole body massage', 'масаж на цяло тяло'], ['Eighty minutes with medium pressure and warm oil.', 'Осемдесет минути със среден натиск и топло масло.'], [['You choose pressure and scent', 'Избирате натиск и аромат'], ['Massage from feet to neck', 'Масаж от стъпалата до врата'], ['Tea and rest', 'Чай и почивка']], ['Eat lightly in the two hours before.', 'Хапнете леко в двата часа преди това.']],
    ['scrub', 'body', 46, 50, 'el-candles', ['Salt scrub', 'Солен пилинг'], ['a salt scrub', 'солен пилинг'], ['Sea salt and oil, then a warm shower. Skin feels new.', 'Морска сол и масло, после топъл душ. Кожата е като нова.'], [['Scrub with salt and oil', 'Пилинг със сол и масло'], ['Warm shower', 'Топъл душ'], ['Body cream', 'Крем за тяло']], ['Skip shaving on the same day, the salt will sting.', 'Не се бръснете същия ден, солта щипе.']],
    ['duo', 'body', 86, 105, 'el-massage', ['Back massage and glow facial', 'Масаж на гръб и сияйно лице'], ['a back massage and a glow facial', 'масаж на гръб и терапия за сияен вид'], ['Both in one visit, for the same total as booking them one after the other.', 'И двете в едно посещение, на същата обща цена като поотделно.'], [['Back and shoulders', 'Гръб и рамене'], ['Glow facial', 'Терапия за сияен вид'], ['Tea', 'Чай']], ['€42 and €44 make €86. We do not hide a price in a package.', '42 € и 44 € правят 86 €. Не крием цена в пакет.']]
  ].map(function (a) { return { id: a[0], g: a[1], p: a[2], m: a[3], img: a[4], n: a[5], a: a[6], s: a[7], st: a[8], k: a[9] }; }), by = {}; X.forEach(function (x) { by[x.id] = x; });
  var P = [
    { id: 'mila', n: ['Mila', 'Мила'], r: ['Hands and feet', 'Ръце и крака'], can: ['mani', 'gel', 'pedi'], off: 1, b: ['Quiet colours, exact lines. Works best with short nails.', 'Спокойни цветове, точни линии. Най-силна е при къси нокти.'], img: 'el-nails2' },
    { id: 'irina', n: ['Irina', 'Ирина'], r: ['Hair', 'Коса'], can: ['cut', 'colour', 'blow', 'care'], off: 3, b: ['Asks how long you spend on your hair in the morning, then cuts for that.', 'Пита колко време отделяте сутрин и подстригва според това.'], img: 'el-hair' },
    { id: 'yoana', n: ['Yoana', 'Йоана'], r: ['Face', 'Лице'], can: ['clean', 'glow', 'roller', 'duo'], off: 2, b: ['Will tell you when a treatment is not what your skin needs.', 'Ще ви каже, когато процедурата не е това, от което кожата ви има нужда.'], img: 'el-face' },
    { id: 'viktor', n: ['Viktor', 'Виктор'], r: ['Massage', 'Масаж'], can: ['back', 'whole', 'scrub', 'duo'], off: 4, b: ['Firm hands and few words. Ask him to go slower and he will.', 'Силни ръце и малко думи. Кажете му „по-бавно“ и ще го послуша.'], img: 'el-massage' },
    { id: 'dara', n: ['Dara', 'Дара'], r: ['Hair and hands', 'Коса и ръце'], can: ['blow', 'cut', 'mani', 'gel'], off: 5, b: ['The one who finds a place for you on a Friday evening.', 'Тази, която ще ви намери място в петък вечер.'], img: 'el-hair2' }
  ], pb = {}; P.forEach(function (p) { pb[p.id] = p; });
  /* the people are invented, so they are shown by their work and no face is presented as theirs */
  function face(p) { return '<img class="el-face" src="' + ND.img(p.img, 1) + '" width="720" height="480" alt="" loading="lazy" decoding="async">'; }
  function min(m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + L(' h', ' ч') : '') + (h && r ? ' ' : '') + (r ? r + L(' min', ' мин') : ''); }
  /* free times: closed on Sunday, each person has one day off, the whole treatment must fit before 19:00 */
  function busy(p, d, i) { return ND.rand('el' + p + d + i) < .3; }
  function free(p, d, m) { var dt = ND.date(d), w = dt.getDay(), r = [], n = Math.ceil(m / 30); if (ND.shut(dt) || w === pb[p].off) return r; for (var i = 0; i + n <= 20; i++) { for (var j = 0, ok = 1; j < n; j++) if (busy(p, d, i + j)) { ok = 0; break; } if (ok) r.push(('0' + (9 + Math.floor(i / 2))).slice(-2) + (i % 2 ? ':30' : ':00')); } return r; }
  function who(t) { return P.filter(function (p) { return p.can.indexOf(t) > -1; }); }
  function times(d) { var m = by[S.t].m; if (S.p !== 'any') return free(S.p, d, m); var a = {}; who(S.t).forEach(function (p) { free(p.id, d, m).forEach(function (h) { a[h] = 1; }); }); return Object.keys(a).sort(); }
  function days() { return ND.days(21).filter(function (d) { return !ND.shut(d); }).map(ND.iso); }
  function fix() { if (!by[S.t]) S.t = 'mani'; if (S.p !== 'any' && (!pb[S.p] || pb[S.p].can.indexOf(S.t) < 0)) S.p = who(S.t)[0].id; var ds = days(); if (ds.indexOf(S.d) < 0 || !times(S.d).length) { S.d = ds.filter(function (d) { return times(d).length; })[0] || ''; S.h = ''; } var f = S.d ? times(S.d) : []; if (f.indexOf(S.h) < 0) S.h = f[Math.min(3, f.length - 1)] || ''; }
  function onDay(d) { var x = ND.date(d), s = ND.fmt(d); return ND.bg ? (x.getDay() === 2 ? 'във ' : 'в ') + s : 'on ' + s; }
  function dayName(d) { return !ND.bg && innerWidth < 480 ? ND.fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }) : ND.fmt(d); }
  function slot(k, txt) { return '<button type="button" class="el-slot" data-act="open" data-arg="' + k + '" data-k="slot-' + k + '" aria-expanded="' + (open === k) + '" aria-controls="el-panel">' + txt + '</button>'; }
  function sentence() {
    var t = by[S.t], d = ND.date(S.d), pre = ND.bg ? (d.getDay() === 2 ? 'във' : 'в') : 'on';
    return '<p class="el-say">' + L('I would like ', 'Искам ') + slot('t', T(t.a)) + ' ' + L('with ', 'при ') + slot('p', S.p === 'any' ? L('whoever is free first', 'първия свободен') : T(pb[S.p].n)) + ' ' + pre + ' ' + slot('d', dayName(S.d)) + ' ' + L('at ', 'от ') + slot('h', S.h) + '.</p>';
  }
  function panel() {
    if (!open) return '<div id="el-panel" hidden></div>'; var h = '<div id="el-panel" class="el-panel" role="group" aria-label="' + { t: L('Treatment', 'Процедура'), p: L('Specialist', 'Специалист'), d: L('Day', 'Ден'), h: L('Time', 'Час') }[open] + '">';
    if (open === 't') h += '<div class="el-tg">' + Object.keys(C).map(function (g) { return '<div><h3>' + T(C[g]) + '</h3>' + X.filter(function (x) { return x.g === g; }).map(function (x) { return '<button type="button" data-act="set" data-arg="t,' + x.id + '" data-k="t-' + x.id + '" aria-pressed="' + (S.t === x.id) + '"><span>' + T(x.n) + '</span><b>' + eur(x.p) + '</b></button>'; }).join('') + '</div>'; }).join('') + '</div>';
    if (open === 'p') h += '<div class="el-pg">' + who(S.t).map(function (p) { return '<button type="button" data-act="set" data-arg="p,' + p.id + '" data-k="p-' + p.id + '" aria-pressed="' + (S.p === p.id) + '">' + face(p) + '<span><b>' + T(p.n) + '</b>' + T(p.r) + '</span></button>'; }).join('') + '<button type="button" class="any" data-act="set" data-arg="p,any" data-k="p-any" aria-pressed="' + (S.p === 'any') + '"><span><b>' + L('Whoever is free first', 'Първият свободен') + '</b>' + L('More times to choose from', 'Повече часове за избор') + '</span></button></div>';
    if (open === 'd') h += '<div class="el-dg">' + days().map(function (d) { var n = times(d).length; return '<button type="button" data-act="set" data-arg="d,' + d + '" data-k="d-' + d + '" aria-pressed="' + (S.d === d) + '"' + (n ? '' : ' disabled') + '><b>' + ND.fmt(d, { weekday: 'short', day: 'numeric' }) + '</b><span>' + (n ? n + (n === 1 ? L(' time', ' час') : L(' times', ' часа')) : L('full', 'заето')) + '</span></button>'; }).join('') + '</div>';
    if (open === 'h') { var f = times(S.d); h += [[L('Morning', 'Сутрин'), function (x) { return x < '12'; }], [L('Afternoon', 'Следобед'), function (x) { return x >= '12' && x < '17'; }], [L('Evening', 'Вечер'), function (x) { return x >= '17'; }]].map(function (q) { var r = f.filter(q[1]); return r.length ? '<div class="el-hg"><h3>' + q[0] + '</h3>' + r.map(function (x) { return '<button type="button" data-act="set" data-arg="h,' + x + '" data-k="h-' + x + '" aria-pressed="' + (S.h === x) + '">' + x + '</button>'; }).join('') + '</div>' : ''; }).join(''); }
    return h + '</div>';
  }
  function form() { var t = by[S.t]; return sentence() + panel() + '<p class="el-say n"><label for="el-name">' + L('My name is', 'Казвам се') + '</label> <input id="el-name" name="name" autocomplete="off" data-input="nm" data-k="nm" placeholder="' + L('your name', 'вашето име') + '" value="' + esc(S.name) + '">.</p><p class="el-err" role="alert"></p><div class="el-sum"><p><strong data-price>' + eur(t.p) + '</strong><span>' + min(t.m) + L(', paid at the studio', ', плаща се в студиото') + '</span></p><button class="el-btn" type="submit" data-k="go">' + L('Book this visit', 'Запишете часа') + '</button></div><p class="el-small">' + ND.demoNote + '</p>'; }
  function put(el, html) { var a = document.activeElement, q = a && el.contains(a) && a.getAttribute('data-k'), ss = q === 'nm' ? a.selectionStart : null; el.innerHTML = html; if (q) { var n = el.querySelector('[data-k="' + q + '"]'); if (n) { n.focus({ preventScroll: true }); if (ss != null) n.setSelectionRange(ss, ss); } } }
  var curPic = 'el-hero', first = true;
  ND.shell = function () {
    fix(); var m = $('el-mine'); if (m) m.hidden = !S.bk; if (/^#\/\w/.test(location.hash)) return;
    put($('el-form'), form()); var want = first && S.t === 'mani' ? 'el-hero' : by[S.t].img, im = $('el-pic');
    if (want !== curPic) { curPic = want; im.classList.add('is-out'); setTimeout(function () { im.removeAttribute('srcset'); im.src = ND.img(want); im.onload = im.onerror = function () { im.classList.remove('is-out'); }; }, ND.reduced ? 0 : 180); }
    $('el-short').innerHTML = ['cut', 'gel', 'glow', 'back', 'colour'].map(function (i) { return row(by[i]); }).join('');
    $('el-people').innerHTML = P.map(function (p) { return '<a href="#/people" class="el-pc">' + face(p) + '<b>' + T(p.n) + '</b><span>' + T(p.r) + '</span><em>' + T(p.b) + '</em></a>'; }).join('');
    var pics = { hair: 'el-hair3', nails: 'el-nails', face: 'el-hero', body: 'el-back' };
    $('el-cats').innerHTML = Object.keys(C).map(function (g) { var l = X.filter(function (x) { return x.g === g; }), from = Math.min.apply(null, l.map(function (x) { return x.p; })); return '<a href="#/treatments/' + g + '">' + ND.pic(pics[g], '', { w: 1600, h: 1067, sizes: '(max-width:700px) 90vw, 25vw' }) + '<b>' + T(C[g]) + '</b><span>' + l.length + L(' treatments from ', ' процедури от ') + eur(from) + '</span></a>'; }).join('');
    if (!$('el-qs').firstChild) $('el-qs').innerHTML = qa(QA.slice(0, 3), -1);
  };
  function row(x) { return '<div class="el-row"><h3><a href="#/treatment/' + x.id + '">' + T(x.n) + '</a></h3><p>' + T(x.s) + '</p><span>' + min(x.m) + '</span><strong>' + eur(x.p) + '</strong><button type="button" data-act="want" data-arg="' + x.id + '" data-k="w-' + x.id + '">' + L('Book', 'Запишете') + '<span class="nd-vh">: ' + T(x.n) + '</span></button></div>'; }
  ND.on('open', function (k) { open = open === k ? '' : k; first = false; ND.refresh(); });
  ND.on('set', function (a) { var i = a.indexOf(','), k = a.slice(0, i), was = S.p, wt = S.t; S[k] = a.slice(i + 1); first = false; fix(); open = ''; ND.save(); ND.refresh(); var s = document.querySelector('[data-k="slot-' + k + '"]'); if (s) s.focus({ preventScroll: true }); if (k === 't' && was !== S.p && wt !== S.t) ND.say(T(pb[S.p].n) + L(' does this treatment, so the sentence changed.', ' прави тази процедура, затова изречението се промени.')); });
  ND.on('nm', function (a, el) { S.name = el.value; ND.save(); });
  ND.on('want', function (id) { S.t = id; first = false; fix(); open = ''; ND.save(); ND.go('#/'); setTimeout(function () { ND.shell(); scrollTo({ top: 0, behavior: ND.reduced ? 'auto' : 'smooth' }); var s = document.querySelector('[data-k="slot-t"]'); if (s) s.focus({ preventScroll: true }); }, 60); });
  ND.on('withp', function (id) { S.p = id; if (pb[id].can.indexOf(S.t) < 0) S.t = pb[id].can[0]; first = false; fix(); open = ''; ND.save(); ND.go('#/'); setTimeout(function () { ND.shell(); scrollTo(0, 0); }, 60); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) { var k = open; open = ''; ND.refresh(); var s = document.querySelector('[data-k="slot-' + k + '"]'); if (s) s.focus(); } });
  ND.on('book', function (a, f) { if (!S.name.trim()) { f.querySelector('.el-err').textContent = L('Finish the sentence with a name. Any name works in the demo.', 'Завършете изречението с име. В демото става всяко име.'); f.elements.name.focus(); return; } var p = S.p === 'any' ? who(S.t).filter(function (x) { return free(x.id, S.d, by[S.t].m).indexOf(S.h) > -1; })[0].id : S.p; S.bk = { code: ND.code('EL'), t: S.t, p: p, d: S.d, h: S.h, name: S.name.trim() }; ND.save(); ND.go('#/visit'); });
  ND.view('visit', { en: 'My visit', bg: 'Моят час' }, function () {
    var b = S.bk; if (!b) return '<div class="el-page"><h1>' + L('No visit booked yet', 'Още нямате записан час') + '</h1><p><a class="el-btn" href="#/">' + L('Book a time', 'Запишете час') + '</a></p></div>'; var t = by[b.t], p = pb[b.p];
    return '<div class="el-ok">' + face(p) + '<div><p data-code>' + b.code + '</p><h1>' + esc(b.name) + L(', see you ', ', очакваме ви ') + onDay(b.d) + L(' at ', ' от ') + b.h + '.</h1><p class="el-lead">' + T(t.n) + L(' with ', ' при ') + T(p.n) + ', ' + min(t.m) + ', <b data-price>' + eur(t.p) + '</b>.</p><p>' + T(t.k) + '</p><p>' + L('This booking is simulated. No studio received it and nobody is expecting you.', 'Записването е симулирано. Никое студио не го е получило и никой не ви очаква.') + '</p><div class="el-act"><button type="button" class="el-btn" data-act="move">' + L('Move the visit', 'Преместете часа') + '</button><button type="button" class="el-link" data-act="cancel">' + L('Cancel it', 'Откажете часа') + '</button></div></div></div>';
  });
  ND.on('move', function () { var b = S.bk; S.t = b.t; S.p = b.p; S.d = b.d; S.h = b.h; S.name = b.name; S.bk = null; first = false; open = 'd'; ND.save(); ND.go('#/'); }); ND.on('cancel', function () { S.bk = null; ND.save(); ND.refresh(); ND.say(L('The simulated visit is cancelled.', 'Симулираният час е отказан.')); });
  ND.view('treatments', { en: 'Treatments and prices', bg: 'Процедури и цени' }, function () { return '<div class="el-page"><header class="el-ph"><h1>' + L('Treatments and prices', 'Процедури и цени') + '</h1><p>' + L('Everything we use is in the price. Nothing is added at the desk.', 'Всичко, което използваме, е в цената. На касата не се добавя нищо.') + '</p></header>' + Object.keys(C).map(function (g) { return '<section class="el-g" id="g-' + g + '"><h2>' + T(C[g]) + '</h2><div>' + X.filter(function (x) { return x.g === g; }).map(row).join('') + '</div></section>'; }).join('') + '</div>'; }, function (g) { var e = g && $('g-' + g); if (e) setTimeout(function () { e.scrollIntoView(); }, 30); });
  ND.view('treatment', function (id) { return by[id] ? T(by[id].n) : L('Not found', 'Няма такава процедура'); }, function (id) {
    var x = by[id]; if (!x) return '<div class="el-page"><h1>' + L('There is no such treatment', 'Няма такава процедура') + '</h1><p><a class="el-link" href="#/treatments">' + L('All treatments', 'Всички процедури') + '</a></p></div>'; var tall = /roller/.test(x.img);
    return '<div class="el-tr"><div class="im">' + ND.pic(x.img, '', { w: tall ? 900 : 1600, h: tall ? 1125 : 1067, sizes: '(max-width:900px) 100vw, 45vw', eager: 1 }) + '</div><div class="el-page"><h1>' + T(x.n) + '</h1><p class="el-lead">' + T(x.s) + '</p><p class="el-pr"><strong data-price>' + eur(x.p) + '</strong>' + min(x.m) + '</p><button type="button" class="el-btn" data-act="want" data-arg="' + x.id + '">' + L('Book this treatment', 'Запишете тази процедура') + '</button><h2>' + L('What happens', 'Как протича') + '</h2><ol>' + x.st.map(function (s) { return '<li>' + T(s) + '</li>'; }).join('') + '</ol><h2>' + L('Good to know', 'Добре е да знаете') + '</h2><p>' + T(x.k) + '</p><h2>' + L('Who does it', 'Кой я прави') + '</h2><div class="el-mini">' + who(x.id).map(function (p) { return '<a href="#/people">' + face(p) + T(p.n) + '</a>'; }).join('') + '</div></div></div>';
  });
  ND.view('people', { en: 'Who will look after you', bg: 'Кой ще се погрижи за вас' }, function () { return '<div class="el-page"><header class="el-ph"><h1>' + L('Who will look after you', 'Кой ще се погрижи за вас') + '</h1><p>' + L('These five people are invented for the demo. The photos show the kind of work each one does, not the person.', 'Тези петима души са измислени за демото. Снимките показват вида работа, а не самия човек.') + '</p></header><div class="el-pp">' + P.map(function (p) { return '<article>' + face(p) + '<div><h2>' + T(p.n) + '</h2><p class="el-lead">' + T(p.b) + '</p><ul>' + p.can.map(function (c) { return '<li><a href="#/treatment/' + c + '">' + T(by[c].n) + '</a><span>' + eur(by[c].p) + '</span></li>'; }).join('') + '</ul><button type="button" class="el-btn" data-act="withp" data-arg="' + p.id + '">' + L('Book with ', 'Запишете час при ') + T(p.n) + '</button></div></article>'; }).join('') + '</div></div>'; });
  var G = [['hair', 'el-hair', ['Cut and finish', 'Подстригване и сешоар']], ['nails', 'el-nails', ['Manicure', 'Маникюр']], ['face', 'el-roller', ['Stone roller massage', 'Масаж с каменен ролер']], ['hair', 'el-hair2', ['Colour', 'Боядисване']], ['body', 'el-back', ['Back and shoulders', 'Гръб и рамене']], ['body', 'el-hands', ['Massage by candlelight', 'Масаж на свещи']], ['hair', 'el-cut', ['Cutting long hair', 'Подстригване на дълга коса']], ['face', 'el-hero', ['Face mask', 'Маска за лице']], ['studio', 'el-candles', ['Candles and towels', 'Свещи и кърпи']], ['studio', 'el-salon', ['The main room', 'Голямата зала']], ['face', 'el-face', ['Facial', 'Терапия за лице']], ['nails', 'el-nails2', ['Gel polish', 'Гел лак']], ['studio', 'el-supplies', ['What stands on the shelf', 'Какво стои на рафта']], ['hair', 'el-hair3', ['Blow dry', 'Сешоар']], ['studio', 'el-room', ['Massage room', 'Стая за масаж']], ['face', 'el-brushes', ['Before the glow facial', 'Преди терапията за сияен вид']], ['body', 'el-water', ['Foot bath', 'Вана за краката']]], gf = 'all', gi = 0;
  function gl() { return G.filter(function (g) { return gf === 'all' || g[0] === gf; }); }
  function gp(g, s, a) { var t = /roller/.test(g[1]); return ND.pic(g[1], a ? T(g[2]) : '', { w: t ? 900 : 1600, h: t ? 1125 : 1067, sizes: s }); }
  ND.view('gallery', { en: 'Gallery', bg: 'Галерия' }, function () { var M = Object.assign({ all: ['Everything', 'Всичко'] }, C, { studio: ['The studio', 'Студиото'] }); return '<div class="el-page"><header class="el-ph"><h1>' + L('Gallery', 'Галерия') + '</h1></header><div class="el-fil" role="group" aria-label="' + L('Show', 'Покажете') + '">' + Object.keys(M).map(function (k) { return '<button type="button" data-act="gf" data-arg="' + k + '" data-k="gf-' + k + '" aria-pressed="' + (gf === k) + '">' + T(M[k]) + '</button>'; }).join('') + '</div><div class="el-gal">' + gl().map(function (g, i) { return '<button type="button" data-act="big" data-arg="' + i + '" data-k="g-' + g[1] + '">' + gp(g, '(max-width:700px) 50vw, 33vw') + '<span>' + T(g[2]) + '</span></button>'; }).join('') + '</div></div>'; });
  ND.on('gf', function (k) { gf = k; ND.refresh(); });
  function box() { var l = gl(), g = l[gi]; $('el-box').firstElementChild.innerHTML = gp(g, '90vw') + '<div class="b"><p>' + T(g[2]) + '</p><span data-count>' + (gi + 1) + L(' of ', ' от ') + l.length + '</span><button type="button" data-act="nx" data-arg="-1">' + L('Previous', 'Предишна') + '</button><button type="button" data-act="nx" data-arg="1">' + L('Next', 'Следваща') + '</button><button type="button" data-act="cl">' + L('Close', 'Затворете') + '</button></div>'; }
  ND.on('big', function (i) { gi = +i; box(); $('el-box').showModal(); }); ND.on('nx', function (n) { var l = gl().length; gi = (gi + +n + l) % l; box(); $('el-box').querySelector('[data-arg="' + n + '"]').focus(); }); ND.on('cl', function () { $('el-box').close(); });
  $('el-box').addEventListener('click', function (e) { if (e.target === this) this.close(); }); $('el-box').addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var l = gl().length; gi = (gi + (e.key === 'ArrowRight' ? 1 : -1) + l) % l; box(); } });
  var QA = [[L('What if I need to move my visit?', 'Какво става, ако трябва да преместя часа си?'), L('Open “My visit” and choose another day. In this demo it is free at any time.', 'Отворете „Моят час“ и изберете друг ден. В това демо е безплатно по всяко време.')], [L('Do I pay when I book?', 'Плащам ли при записване?'), L('No. The demo never asks for a card. A real studio could add a deposit here.', 'Не. Демото никога не иска карта. Истинско студио може да добави депозит тук.')], [L('I have sensitive skin. What should I choose?', 'Кожата ми е чувствителна. Какво да избера?'), L('Start with the stone roller massage or ask for a skin talk before the facial.', 'Започнете с масажа с каменен ролер или поискайте разговор за кожата преди терапията.')], [L('Can I come with a child?', 'Мога ли да дойда с дете?'), L('Yes. There is a table with pencils next to the window.', 'Да. До прозореца има маса с моливи.')], [L('How early should I arrive?', 'Колко по-рано да дойда?'), L('Five minutes. For a massage, ten.', 'Пет минути. За масаж, десет.')], [L('Which brands do you use?', 'Какви марки използвате?'), L('Elorisse is fictional, so there are none to name. A real studio would list them for each treatment.', 'Elorisse е измислено студио и няма какво да изброим. Истинско студио би ги посочило към всяка процедура.')]];
  function qa(l, open) { return l.map(function (q, i) { return '<details' + (i === open ? ' open' : '') + '><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join(''); }
  ND.view('questions', { en: 'Questions', bg: 'Въпроси' }, function () { return '<div class="el-page el-faq"><header class="el-ph"><h1>' + L('Questions', 'Въпроси') + '</h1></header><div>' + qa(QA, 0) + '</div></div>'; });
  ND.on('top', function () { scrollTo({ top: 0, behavior: ND.reduced ? 'auto' : 'smooth' }); var s = document.querySelector('[data-k="slot-t"]'); if (s) s.focus({ preventScroll: true }); });
    /* a voucher that shows itself while you write it */
  var GV = { x: 'whole', to: '', fr: '', m: '', ok: '' };
  if (!by[GV.x]) GV.x = X[0].id;
  function voucher() { var x = by[GV.x]; return '<div class="el-vc">' + ND.pic(x.img, '', { w: /roller/.test(x.img) ? 900 : 1600, h: /roller/.test(x.img) ? 1125 : 1067, sizes: '(max-width:900px) 100vw, 50vw', eager: 1 }) + '<div><p class="el-logo" aria-hidden="true">Élorisse</p><p class="el-vt">' + (GV.to ? esc(GV.to) + ', ' : '') + L('this hour is yours', 'този час е ваш') + '</p><p class="el-vm">' + (GV.m ? esc(GV.m) : T(x.n)) + '</p><p class="el-vf"><span>' + T(x.n) + ', ' + min(x.m) + '</span><span>' + (GV.fr ? L('from ', 'от ') + esc(GV.fr) : '') + '</span></p></div></div>'; }
  ND.view('gift', { en: 'A gift', bg: 'Подарък' }, function () {
    var x = by[GV.x];
    if (GV.ok) return '<div class="el-page el-gf"><div><h1>' + L('Your voucher is ready', 'Ваучерът е готов') + '</h1><p class="el-lead">' + L('Code ', 'Код ') + '<b data-code>' + GV.ok + '</b>, ' + eur(x.p) + '. ' + L('In a real studio it would now arrive by email as a PDF. Here nothing was charged or sent, and the code does not work anywhere.', 'В истинско студио сега щеше да пристигне по имейл като PDF. Тук нищо не е платено или изпратено, а кодът не важи никъде.') + '</p><button type="button" class="el-link" data-act="gnew">' + L('Write another', 'Напишете нов') + '</button></div>' + voucher() + '</div>';
    return '<div class="el-page el-gf"><div><h1>' + L('Give someone an hour', 'Подарете на някого един час') + '</h1><p class="el-lead">' + L('Choose the treatment and write a few words. The voucher changes as you type.', 'Изберете процедура и напишете няколко думи. Ваучерът се променя, докато пишете.') + '</p><form data-submit="gsend" novalidate><p><label for="el-gx">' + L('Treatment', 'Процедура') + '</label><select id="el-gx" data-change="gx" data-k="gx">' + Object.keys(C).map(function (g) { return '<optgroup label="' + T(C[g]) + '">' + X.filter(function (y) { return y.g === g; }).map(function (y) { return '<option value="' + y.id + '"' + (y.id === GV.x ? ' selected' : '') + '>' + T(y.n) + ', ' + eur(y.p) + '</option>'; }).join('') + '</optgroup>'; }).join('') + '</select></p><div class="el-g2"><p><label for="el-gt">' + L('For', 'За') + '</label><input id="el-gt" maxlength="30" autocomplete="off" value="' + esc(GV.to) + '" data-input="gt" data-arg="to" data-k="gt" aria-describedby="el-ge"></p><p><label for="el-gf">' + L('From', 'От') + '</label><input id="el-gf" maxlength="30" autocomplete="off" value="' + esc(GV.fr) + '" data-input="gt" data-arg="fr" data-k="gf"></p></div><p><label for="el-gm">' + L('A few words, if you like', 'Няколко думи, по желание') + '</label><textarea id="el-gm" rows="3" maxlength="120" data-input="gt" data-arg="m" data-k="gm">' + esc(GV.m) + '</textarea></p><p class="el-err" id="el-ge" role="alert"></p><p class="el-gp"><strong data-price>' + eur(x.p) + '</strong><button class="el-btn">' + L('Create a sample voucher', 'Създайте примерен ваучер') + '</button></p></form></div><div data-vc>' + voucher() + '</div></div>';
  });
  ND.on('gx', function (a, el) { GV.x = el.value; ND.refresh(); });
  ND.on('gt', function (k, el) { GV[k] = el.value; document.querySelector('[data-vc]').innerHTML = voucher(); });
  ND.on('gsend', function () { if (!GV.to.trim()) { $('el-ge').textContent = L('Write who it is for.', 'Напишете за кого е.'); $('el-gt').focus(); return; } GV.ok = ND.code('EG'); ND.refresh(); scrollTo(0, 0); });
  ND.on('gnew', function () { GV.ok = GV.to = GV.fr = GV.m = ''; ND.refresh(); });
  ND.start();
})();
