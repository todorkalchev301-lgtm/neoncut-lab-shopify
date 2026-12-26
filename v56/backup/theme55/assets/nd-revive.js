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
  var L = ND.L, E = ND.eur, H = ND.esc, W = window;
  ND.load({ phone: 0, area: 300, visits: 2, need: 'care', sent: null, osent: 0 });
  /* measured with tools/revive_measure.js, see that file for the method */
  var M = /*MEASURED*/{"date":"24.12.2026","lh":"12.8.2","weight":[3329,629],"lcp":[19656,2854],"a11y":[87,100],"perf":[75,96],"fields":[13,3],"contrast":[2.7,15.1]}/*END*/;
  var PG = { home: L('Home', 'Начало'), services: L('Services', 'Услуги'), gardens: L('Gardens', 'Градини'), prices: L('Prices', 'Цени'), contact: L('Contact', 'Контакти') };
  var visit = function (a) { return Math.round(25 + .18 * a); };
  var SV = [
    { id: 'design', t: L('Garden design', 'Проектиране на градини'), img: 'rv-court', p: L('from €350', 'от 350 €'), d: L('We measure, listen and draw. You get a plan with every plant named, so you know what will flower in April and what will still look good in November.', 'Мерим, слушаме и чертаем. Получавате план с името на всяко растение и знаете какво ще цъфти през април и какво ще е красиво още през ноември.'), li: [L('Visit and measuring', 'Посещение и измерване'), L('Drawing with plant list', 'Чертеж със списък на растенията'), L('One round of changes', 'Един кръг промени')] },
    { id: 'planting', t: L('Planting', 'Засаждане'), img: 'rv-plant', p: L('from €28 per m²', 'от 28 € на м²'), d: L('Soil first, then trees, then everything else. If a plant we chose does not survive its first year, we replace it.', 'Първо почвата, после дърветата, после всичко останало. Ако растение, избрано от нас, не оцелее през първата година, го заменяме.'), li: [L('Soil preparation', 'Подготовка на почвата'), L('Plants and mulch', 'Растения и мулч'), L('First month of watering advice', 'Съвети за поливане през първия месец')] },
    { id: 'care', t: L('Garden care', 'Поддръжка'), img: 'rv-water', p: L('from €43 per visit', 'от 43 € на посещение'), d: L('Two people come on the same day of the week. They mow, prune, feed and tell you if something needs attention before it becomes a problem.', 'Двама души идват в един и същ ден от седмицата. Косят, подрязват, подхранват и ви казват, ако нещо се нуждае от внимание, преди да стане проблем.'), li: [L('Mowing and edges', 'Косене и оформяне на ръбове'), L('Pruning in season', 'Подрязване според сезона'), L('Green waste taken away', 'Извозване на зелените отпадъци')] },
    { id: 'stone', t: L('Paths and stone', 'Алеи и камък'), img: 'rv-stone', p: L('from €65 per m²', 'от 65 € на м²'), d: L('Stepping stones, dry walls and terraces that look as if they were always there and stay level after the first winter.', 'Стъпки, сухи зидове и тераси, които изглеждат сякаш винаги са били там и остават равни и след първата зима.'), li: [L('Foundation and drainage', 'Основа и отводняване'), L('Local stone', 'Местен камък'), L('Joints with moss or gravel', 'Фуги с мъх или чакъл')] }];
  var GD = [
    { n: 'rv-arch', t: L('The rose walk', 'Алеята с розите'), k: 'flower', w: 1200, h: 1500, d: L('Six steel arches, climbing roses and a gravel path to the house. Third summer after planting.', 'Шест метални арки, катерливи рози и чакълена алея към къщата. Третото лято след засаждането.') },
    { n: 'rv-court', t: L('Courtyard with a fountain', 'Двор с фонтан'), k: 'stone', w: 1600, h: 1067, d: L('A shady yard between two houses. The water covers the noise of the street.', 'Сенчест двор между две къщи. Водата заглушава шума от улицата.') },
    { n: 'rv-phlox', t: L('Phlox under the trees', 'Флокс под дърветата'), k: 'flower', w: 1600, h: 1067, d: L('Half shade, moist soil and three kinds of phlox that take turns from July to September.', 'Полусянка, влажна почва и три вида флокс, които се сменят от юли до септември.') },
    { n: 'rv-stone', t: L('Moss and stepping stones', 'Мъх и каменни стъпки'), k: 'stone', w: 1600, h: 1067, d: L('No lawn at all. Moss, ferns and stones set by hand around an old tree.', 'Изобщо без трева. Мъх, папрат и камъни, наредени на ръка около старо дърво.') },
    { n: 'rv-patio', t: L('Small terrace, big leaves', 'Малка тераса, големи листа'), k: 'town', w: 1600, h: 1067, d: L('Forty square metres in the city, with a bench that catches the evening sun.', 'Четирийсет квадратни метра в града, с пейка на вечерното слънце.') },
    { n: 'rv-house', t: L('Front garden in yellow and red', 'Предна градина в жълто и червено'), k: 'town', w: 1600, h: 1067, d: L('Coneflowers, sage and a low hedge. Looks after itself with one visit a month.', 'Рудбекия, салвия и нисък жив плет. Справя се с едно посещение месечно.') },
    { n: 'rv-autumn', t: L('A garden for October', 'Градина за октомври'), k: 'flower', w: 1600, h: 1067, d: L('Maples and a pond that doubles every colour.', 'Кленове и езеро, което удвоява всеки цвят.') },
    { n: 'rv-bed', t: L('Lime and violet border', 'Леха в лимоненозелено и виолетово'), k: 'flower', w: 1600, h: 1067, d: L('Two plants only. Foliage does the work until the first frost.', 'Само две растения. Листата вършат работата до първия мраз.') }];
  var CAL = [L('Prune fruit trees on dry days. Order seeds.', 'Подрязвайте овощните дървета в сухи дни. Поръчайте семена.'), L('Cut back grasses before new shoots appear.', 'Изрежете житните треви, преди да тръгнат новите стръкове.'), L('Feed the roses. Rake the lawn and sow the bare spots.', 'Подхранете розите. Изгребете тревата и засейте голите места.'), L('Plant trees and shrubs. First mowing, high.', 'Засадете дървета и храсти. Първо косене, високо.'), L('Plant out summer flowers. Tie up the climbers.', 'Засадете летните цветя. Привържете катерливите растения.'), L('Cut faded roses. Water rarely and deeply.', 'Режете прецъфтелите рози. Поливайте рядко и обилно.'), L('Water in the morning. Let the lawn grow longer.', 'Поливайте сутрин. Оставете тревата по-висока.'), L('Trim the hedges. Collect seeds.', 'Подстрижете живия плет. Съберете семена.'), L('Plant bulbs for spring. Sow a new lawn.', 'Засадете луковици за пролетта. Засейте нова трева.'), L('Move shrubs. Leaves go to the compost.', 'Преместете храсти. Листата отиват в компоста.'), L('Protect tender plants. Last mowing.', 'Защитете чувствителните растения. Последно косене.'), L('Plan next year. Shake snow off the evergreens.', 'Планирайте следващата година. Изтръскайте снега от вечнозелените.')];
  var MON = L('January February March April May June July August September October November December', 'януари февруари март април май юни юли август септември октомври ноември декември').split(' ');
  var mon = new Date().getMonth(), gk = 'all', err = '', draft = {}, oerr = 0;

  /* ---------- the old site: as such sites were made around 2009 ---------- */
  function oldShell(p, body) {
    var cw = document.documentElement.clientWidth, z = Math.min(1, (ND.s.phone && cw > 560 ? 370 : cw) / 980);
    return '<div class="ro" style="zoom:' + z + '"><div class="ro-w"><div class="ro-hd"><img src="' + ND.img('rv-old-phlox').replace('.webp', '.jpg') + '" width="78" height="78" alt=""><div><b>Revive Gardens Ltd.</b><i>' + L('Quality ~ Tradition ~ Professionalism', 'Качество ~ Традиция ~ Професионализъм') + '</i></div><span>' + L('Tel./Fax: see page Contacts', 'Тел./факс: вижте страница Контакти') + '</span></div>' +
      '<div class="ro-nv">' + Object.keys(PG).map(function (k) { return '<a href="#/old/' + k + '"' + (k === p ? ' class="on" aria-current="page"' : '') + '>' + { home: L('HOME', 'НАЧАЛО'), services: L('ACTIVITIES', 'ДЕЙНОСТИ'), gardens: L('PHOTO GALLERY', 'ФОТО ГАЛЕРИЯ'), prices: L('PRICE LIST', 'ЦЕНОРАЗПИС'), contact: L('CONTACTS', 'КОНТАКТИ') }[k] + '</a>'; }).join('') + '</div>' +
      '<div class="ro-bd"><div class="ro-sd"><div class="ro-bx"><b>' + L('Menu', 'Меню') + '</b><a href="#/old/services">' + L('Design of green areas', 'Проектиране на зелени площи') + '</a><a href="#/old/services">' + L('Planting works', 'Залесителни дейности') + '</a><a href="#/old/services">' + L('Subscription maintenance', 'Абонаментна поддръжка') + '</a><a href="#/old/prices">' + L('Price list 2011', 'Ценоразпис 2011') + '</a></div><div class="ro-bx"><b>' + L('News', 'Новини') + '</b><p>14.03.2011<br>' + L('Our new website is now online!', 'Новият ни сайт вече е онлайн!') + '</p></div></div><div class="ro-ct">' + body + '</div></div>' +
      '<div class="ro-ft">' + L('Copyright 2009 Revive Gardens Ltd. All rights reserved. Best viewed at 1024x768.', 'Copyright 2009 Revive Gardens ООД. Всички права запазени. Най-добра видимост при 1024x768.') + '</div></div></div>';
  }
  var J = function (n) { return ND.img('rv-old-' + n).replace('.webp', '.jpg'); };
  var OLD = {
    home: function () { return '<h1>' + L('Welcome to our website!', 'Добре дошли в нашия сайт!') + '</h1><img class="ro-big" src="' + J('house') + '" width="640" height="300" alt="' + L('House with flowers', 'Къща с цветя') + '"><p>' + L('Revive Gardens Ltd. is a company with activity in the sphere of design, construction and maintenance of green areas. The company has at its disposal highly qualified specialists and modern equipment. The main priority in our work is the individual approach to every client and the quality execution of the assigned activities within the agreed terms. The company offers design of green areas, planting works, subscription maintenance, and construction of paths and stone facilities. For additional information you may contact us through the form on page Contacts.', 'Revive Gardens ООД е фирма с предмет на дейност проектиране, изграждане и поддържане на зелени площи. Фирмата разполага с висококвалифицирани специалисти и съвременна техника. Основен приоритет в нашата работа е индивидуалният подход към всеки клиент и качественото изпълнение на възложените дейности в договорените срокове. Фирмата предлага проектиране на зелени площи, залесителни дейности, абонаментна поддръжка, както и изграждане на алеи и каменни съоръжения. За допълнителна информация можете да се свържете с нас чрез формата в страница Контакти.') + '</p><p><a href="#/old/services">&gt;&gt; ' + L('click here for more', 'за повече натиснете тук') + '</a></p><div class="ro-tr"><img src="' + J('arch') + '" width="150" height="112" alt="' + L('Garden 1', 'Градина 1') + '"><img src="' + J('court') + '" width="150" height="112" alt="' + L('Garden 2', 'Градина 2') + '"><img src="' + J('patio') + '" width="150" height="112" alt="' + L('Garden 3', 'Градина 3') + '"><img src="' + J('plant') + '" width="150" height="112" alt="' + L('Garden 4', 'Градина 4') + '"></div>'; },
    services: function () { return '<h1>' + L('Activities', 'Дейности') + '</h1><p>' + SV.map(function (s, i) { return (i + 1) + '. <b>' + s.t.toUpperCase() + '.</b> ' + s.d + ' ' + L('The service includes: ', 'Услугата включва: ') + s.li.join(', ').toLowerCase() + '.'; }).join(' ') + ' ' + L('Prices are published on page Price list. For additional information you may contact us through the form on page Contacts.', 'Цените са публикувани в страница Ценоразпис. За допълнителна информация можете да се свържете с нас чрез формата в страница Контакти.') + '</p>'; },
    gardens: function () { return '<h1>' + L('Photo gallery', 'Фото галерия') + '</h1><p>' + L('Click on a picture to open it.', 'Натиснете върху снимка, за да я отворите.') + '</p><div class="ro-gl">' + ['arch', 'court', 'phlox', 'patio', 'house', 'plant'].map(function (n, i) { return '<a href="#/old/photo/' + n + '"><img src="' + J(n) + '" width="190" height="130" alt="' + L('Picture ', 'Снимка ') + (i + 1) + '">' + L('Picture ', 'Снимка ') + (i + 1) + '</a>'; }).join('') + '</div>'; },
    photo: function (n) { return '<h1>' + L('Picture', 'Снимка') + '</h1><img src="' + J(/^(arch|court|phlox|patio|house|plant)$/.test(n) ? n : 'arch') + '" width="640" alt="' + L('Enlarged picture', 'Увеличена снимка') + '"><p><a href="#/old/gardens">&lt;&lt; ' + L('back to the gallery', 'обратно към галерията') + '</a></p>'; },
    prices: function () { return '<h1>' + L('Price list', 'Ценоразпис') + '</h1><table><tr><th>No.</th><th>' + L('Type of activity', 'Вид дейност') + '</th><th>' + L('Unit', 'Мярка') + '</th><th>' + L('Price, EUR', 'Цена, EUR') + '</th></tr>' + [[L('Subscription maintenance, area up to 100 sq.m', 'Абонаментна поддръжка, площ до 100 кв.м'), L('visit', 'посещ.'), 43], [L('Subscription maintenance, area up to 300 sq.m', 'Абонаментна поддръжка, площ до 300 кв.м'), L('visit', 'посещ.'), 79], [L('Subscription maintenance, area up to 500 sq.m', 'Абонаментна поддръжка, площ до 500 кв.м'), L('visit', 'посещ.'), 115], [L('Subscription maintenance, area up to 1000 sq.m', 'Абонаментна поддръжка, площ до 1000 кв.м'), L('visit', 'посещ.'), 205], [L('Design of green areas', 'Проектиране на зелени площи'), L('pc.', 'бр.'), 350], [L('Planting works', 'Залесителни дейности'), L('sq.m', 'кв.м'), 28], [L('Paths and stone facilities', 'Алеи и каменни съоръжения'), L('sq.m', 'кв.м'), 65]].map(function (r, i) { return '<tr><td>' + (i + 1) + '</td><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + ',00</td></tr>'; }).join('') + '</table><p>' + L('* The prices are indicative.', '* Цените са ориентировъчни.') + '</p>'; },
    contact: function () {
      if (ND.s.osent) return '<h1>' + L('Contacts', 'Контакти') + '</h1><p class="ro-er" role="status">' + L('The form is submitted. Demo: nothing was sent.', 'Формулярът е изпратен. Демо: нищо не е изпратено.') + '</p><p><a href="#/old/home">&lt;&lt; ' + L('back', 'назад') + '</a></p>';
      var f = [['f1', L('Title', 'Обръщение')], ['f2', L('First name', 'Име')], ['f3', L('Middle name', 'Презиме')], ['f4', L('Family name', 'Фамилия')], ['f5', L('Company', 'Фирма')], ['f6', L('Post code', 'Пощенски код')], ['f7', L('Town', 'Населено място')], ['f8', L('Address', 'Адрес')], ['f9', L('Telephone', 'Телефон')], ['f10', L('Fax', 'Факс')], ['f11', L('E-mail', 'Е-мейл')], ['f12', L('Subject', 'Относно')]];
      return '<h1>' + L('Contacts', 'Контакти') + '</h1>' + (oerr ? '<p class="ro-er" role="alert">' + L('ERROR! Not all mandatory fields are filled in.', 'ГРЕШКА! Не са попълнени всички задължителни полета.') + '</p>' : '') + '<form data-submit="osend" novalidate><table>' + f.map(function (x) { return '<tr><td><label for="ro-' + x[0] + '">' + x[1] + '*</label></td><td><input id="ro-' + x[0] + '" name="' + x[0] + '" size="34"></td></tr>'; }).join('') + '<tr><td><label for="ro-f13">' + L('Message', 'Съобщение') + '*</label></td><td><textarea id="ro-f13" name="f13" rows="4" cols="33"></textarea></td></tr><tr><td></td><td><button type="submit">' + L('Submit', 'Подай') + '</button> <button type="reset">' + L('Clear', 'Изчисти') + '</button></td></tr></table></form>'; }
  };
  ND.on('osend', function (a, el) { var ok = true; new FormData(el).forEach(function (v) { if (!String(v).trim()) ok = false; }); oerr = !ok; if (ok) { ND.s.osent = 1; ND.save(); } ND.refresh(); });

  /* ---------- the new site ---------- */
  function newShell(p, body) {
    return '<div class="rn"><div class="rn-top"><a class="rn-lg" href="#/new">Revive <span>Gardens</span></a><nav aria-label="' + L('Revive Gardens', 'Revive Gardens') + '">' + ['services', 'gardens', 'prices'].map(function (k) { return '<a href="#/new/' + k + '"' + (k === p ? ' aria-current="page"' : '') + '>' + PG[k] + '</a>'; }).join('') + '</nav><a class="rn-cta" href="#/new/contact"' + (p === 'contact' ? ' aria-current="page"' : '') + '>' + L('Ask for a visit', 'Заявете посещение') + '</a></div>' + body +
      '<div class="rn-ft"><p class="rn-ft-l">' + L('A garden is never finished. That is the good part.', 'Градината никога не е завършена. Това е хубавото.') + '</p><div><p>' + L('Monday to Friday, 8:00 to 17:00', 'Понеделник до петък, 8:00 до 17:00') + '<br>hello@revivegardens.example</p><p>' + ['services', 'gardens', 'prices', 'contact'].map(function (k) { return '<a href="#/new/' + k + '">' + PG[k] + '</a>'; }).join('') + '</p></div></div></div>';
  }
  var pic = function (n, a, w, h, s, e) { return ND.pic(n, a, { w: w || 1600, h: h || 1067, sizes: s || '(max-width:700px) 100vw, 60vw', eager: e }); };
  var NEW = {
    home: function () {
      return '<section class="rn-hero"><div><h1>' + L('Come home to something in bloom', 'Приберете се там, където нещо цъфти') + '</h1><p>' + L('We design, plant and look after gardens, so your free hours go into sitting in them.', 'Проектираме, засаждаме и поддържаме градини, за да прекарвате свободните си часове в тях, а не над тях.') + '</p><p class="rn-row"><a class="rn-btn" href="#/new/contact">' + L('Ask for a visit', 'Заявете посещение') + '</a><a class="rn-ln" href="#/new/prices">' + L('Work out the price', 'Изчислете цената') + '</a></p></div>' + pic('rv-arch', L('Gravel path under rose arches between flowering borders', 'Чакълена алея под арки с рози между цъфтящи лехи'), 1200, 1500, '(max-width:700px) 100vw, 46vw', 1) + '</section>' +
        '<section class="rn-cal"><h2>' + L('What the garden needs now', 'Какво иска градината сега') + '</h2><div class="rn-mon" role="group" aria-label="' + L('Month', 'Месец') + '">' + MON.map(function (m, i) { return '<button type="button" data-act="mon" data-arg="' + i + '" data-k="mo' + i + '" aria-pressed="' + (i === mon) + '">' + m + '</button>'; }).join('') + '</div><p class="rn-task" aria-live="polite" data-task>' + CAL[mon] + '</p></section>' +
        '<section class="rn-sv"><a class="rn-w1" href="#/new/services">' + pic('rv-stone', L('Stepping stones in moss by a wooden house', 'Каменни стъпки в мъх до дървена къща')) + '<span>' + L('Paths and stone', 'Алеи и камък') + '</span></a><a class="rn-w2" href="#/new/services">' + pic('rv-peony', L('Peony after rain', 'Божур след дъжд')) + '<span>' + L('Planting', 'Засаждане') + '</span></a><div><h2>' + L('Four things we do well', 'Четири неща, които правим добре') + '</h2><p>' + L('Design, planting, care and stone. One team from the first drawing to the tenth summer.', 'Проект, засаждане, поддръжка и камък. Един екип от първия чертеж до десетото лято.') + '</p><a class="rn-ln" href="#/new/services">' + L('See the services', 'Вижте услугите') + '</a></div></section>' +
        '<section class="rn-one">' + pic('rv-autumn', L('Autumn garden with maples around a pond', 'Есенна градина с кленове около езеро'), 1600, 1067, '100vw') + '<div><h2>' + L('A garden for October', 'Градина за октомври') + '</h2><p>' + L('Most gardens peak in June. This one was drawn for the grey months.', 'Повечето градини са най-красиви през юни. Тази е начертана за сивите месеци.') + '</p><a class="rn-ln" href="#/new/gardens">' + L('More gardens', 'Още градини') + '</a></div></section>';
    },
    services: function () { return '<section class="rn-pg"><h1>' + L('From bare soil to the tenth summer', 'От голата пръст до десетото лято') + '</h1></section><div class="rn-ss">' + SV.map(function (s) { return '<section id="rv-' + s.id + '">' + pic(s.img, s.t) + '<div><h2>' + s.t + '</h2><p class="rn-pr">' + s.p + '</p><p>' + s.d + '</p><ul>' + s.li.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><button type="button" class="rn-ln" data-act="ask" data-arg="' + s.id + '">' + L('Ask about ', 'Попитайте за ') + (ND.bg ? { design: 'проект', planting: 'засаждане', care: 'поддръжка', stone: 'алеи' }[s.id] : s.t.toLowerCase()) + '</button></div></section>'; }).join('') + '</div>'; },
    gardens: function () { var g = GD.filter(function (x) { return gk === 'all' || x.k === gk; }); return '<section class="rn-pg"><h1>' + L('Gardens we would show a friend', 'Градини, които бихме показали на приятел') + '</h1><div class="rn-fl" role="group" aria-label="' + L('Kind of garden', 'Вид градина') + '">' + [['all', L('All', 'Всички')], ['flower', L('Flowers', 'Цветя')], ['stone', L('Stone', 'Камък')], ['town', L('Town', 'В града')]].map(function (x) { return '<button type="button" data-act="gk" data-arg="' + x[0] + '" data-k="g' + x[0] + '" aria-pressed="' + (gk === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></section><div class="rn-gl">' + g.map(function (x) { return '<button type="button" data-act="zoom" data-arg="' + GD.indexOf(x) + '">' + pic(x.n, '', x.w, x.h, '(max-width:700px) 100vw, 33vw') + '<b>' + x.t + '</b></button>'; }).join('') + '</div>'; },
    prices: function () {
      var a = ND.s.area, v = ND.s.visits, one = visit(a);
      return '<section class="rn-pg"><h1>' + L('Know the price before you call', 'Знаете цената, преди да се обадите') + '</h1></section><section class="rn-calc"><div><p class="rn-f"><label for="rn-a">' + L('Size of the garden', 'Площ на градината') + ' <b data-area>' + ND.num(a) + L(' m²', ' м²') + '</b></label><input type="range" id="rn-a" min="50" max="1500" step="10" value="' + a + '" data-input="area" data-k="ar"></p><fieldset class="rn-fl"><legend>' + L('Visits per month', 'Посещения на месец') + '</legend>' + [1, 2, 4].map(function (n) { return '<button type="button" data-act="vis" data-arg="' + n + '" data-k="v' + n + '" aria-pressed="' + (v === n) + '">' + n + '</button>'; }).join('') + '</fieldset></div><div class="rn-res" aria-live="polite"><p>' + L('Garden care', 'Поддръжка') + '</p><p class="rn-big" data-month>' + E(one * v) + '</p><p>' + L('per month, ', 'на месец, ') + '<span data-one>' + E(one) + '</span> ' + L('per visit', 'на посещение') + '</p><button type="button" class="rn-btn" data-act="ask" data-arg="care">' + L('Ask for a visit', 'Заявете посещение') + '</button></div></section><dl class="rn-pl">' + SV.map(function (s) { return '<div><dt>' + s.t + '</dt><dd>' + s.p + '</dd></div>'; }).join('') + '</dl><p class="rn-nt">' + L('Illustrative prices of a fictional company.', 'Примерни цени на измислена фирма.') + '</p>';
    },
    contact: function () {
      var s = ND.s.sent; if (s) return '<section class="rn-pg rn-ok" role="status"><h1>' + L('Thank you, ', 'Благодарим, ') + H(s) + '</h1><p>' + L('In a real site we would now have your message, and you would get a copy.', 'В истински сайт съобщението вече щеше да е при нас, а вие щяхте да получите копие.') + '</p><p><b>' + L('This is a demonstration. Nothing was sent.', 'Това е демонстрация. Нищо не е изпратено.') + '</b></p><button type="button" class="rn-btn" data-act="again">' + L('Write another', 'Ново съобщение') + '</button></section>';
      var fd = function (n, l, e, ac) { return '<p class="rn-f"><label for="rn-' + n + '">' + l + '</label><input id="rn-' + n + '" name="' + n + '" autocomplete="' + ac + '" value="' + H(draft[n] || '') + '" data-input="keep" data-k="' + n + '"' + (err === n ? ' aria-invalid="true" aria-describedby="rn-e"' : '') + '>' + (err === n ? '<span class="rn-er" id="rn-e" role="alert">' + e + '</span>' : '') + '</p>'; };
      return '<section class="rn-ctc"><form data-submit="send" novalidate><h1>' + L('We come, we look, we tell you honestly', 'Идваме, гледаме и ви казваме честно') + '</h1><fieldset class="rn-fl"><legend>' + L('What do you need?', 'От какво имате нужда?') + '</legend>' + SV.map(function (x) { return '<button type="button" data-act="need" data-arg="' + x.id + '" data-k="n' + x.id + '" aria-pressed="' + (ND.s.need === x.id) + '">' + x.t + '</button>'; }).join('') + '</fieldset>' + fd('name', L('Your name', 'Вашето име'), L('Please write your name.', 'Напишете името си.'), 'name') + fd('contact', L('Phone or email', 'Телефон или имейл'), L('Write a phone number or an email so we can answer.', 'Напишете телефон или имейл, за да ви отговорим.'), 'email') + '<button type="submit" class="rn-btn">' + L('Ask for a visit', 'Заявете посещение') + '</button><p class="rn-nt">' + ND.demoNote + '</p></form>' + pic('rv-tools', L('Garden tools, gloves and flowers on a wooden table', 'Градински инструменти, ръкавици и цветя на дървена маса')) + '</section>';
    }
  };
  ND.on('mon', function (v) { mon = +v; ND.refresh(); });
  ND.on('gk', function (v) { gk = v; ND.refresh(); });
  ND.on('vis', function (v) { ND.s.visits = +v; ND.save(); ND.refresh(); });
  ND.on('area', function (a, el) { ND.s.area = +el.value; ND.save(); var o = visit(ND.s.area), q = function (s, t) { document.querySelector(s).textContent = t; }; q('[data-area]', ND.num(ND.s.area) + L(' m²', ' м²')); q('[data-one]', E(o)); q('[data-month]', E(o * ND.s.visits)); });
  ND.on('ask', function (v) { ND.s.need = v; ND.s.sent = null; ND.save(); ND.go('#/new/contact'); });
  ND.on('need', function (v) { ND.s.need = v; ND.save(); ND.refresh(); });
  ND.on('keep', function (a, el) { draft[el.name] = el.value; });
  ND.on('again', function () { ND.s.sent = null; ND.save(); ND.refresh(); });
  ND.on('send', function (a, el) {
    var f = new FormData(el), n = (f.get('name') || '').trim(), c = (f.get('contact') || '').replace(/\s/g, '');
    err = !n ? 'name' : !/@.+\..+|\d{6,}/.test(c) ? 'contact' : '';
    if (err) { ND.refresh(); document.querySelector('[name=' + err + ']').focus(); return; }
    ND.s.sent = n; draft = {}; ND.save(); ND.refresh(); W.scrollTo(0, 0);
  });
  var dlg, zi = 0;
  function zoom() { var g = GD[zi]; dlg.innerHTML = '<figure>' + ND.pic(g.n, g.t, { w: g.w, h: g.h, eager: 1, sizes: '90vw' }) + '<figcaption><h2>' + g.t + '</h2><p>' + g.d + '</p></figcaption></figure><button type="button" data-act="zn" data-arg="-1">' + L('Previous', 'Предишна') + '</button><button type="button" data-act="zn" data-arg="1">' + L('Next', 'Следваща') + '</button><button type="button" data-act="zx">' + L('Close', 'Затворете') + '</button>'; }
  ND.on('zoom', function (v) { zi = +v; if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'rn-dlg'; dlg.setAttribute('aria-label', L('Garden picture', 'Снимка на градина')); document.body.appendChild(dlg); dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); }); dlg.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { zi = (zi + d + GD.length) % GD.length; zoom(); } }); } zoom(); dlg.showModal(); });
  ND.on('zn', function (v) { zi = (zi + +v + GD.length) % GD.length; zoom(); dlg.querySelector('[data-act=zn][data-arg="' + v + '"]').focus(); });
  ND.on('zx', function () { dlg.close(); });

  /* ---------- both versions and the comparison ---------- */
  var ver = '', page = 'home';
  function stage(v, p, arg) { ver = v; page = p === 'photo' ? 'gardens' : p; var T = v === 'old' ? OLD : NEW; return '<div class="rv-stage' + (ND.s.phone ? ' is-phone' : '') + '"><div class="rv-in">' + (v === 'old' ? oldShell : newShell)(page, T[p](arg)) + '</div></div>'; }
  function mk(v) { ND.view(v, function (p) { return 'Revive Gardens, ' + (v === 'old' ? L('old site', 'стар сайт') : L('new site', 'нов сайт')) + (PG[p] ? ', ' + PG[p] : ''); }, function (p, a) { var T = v === 'old' ? OLD : NEW; return stage(v, T[p] ? p : 'home', a); }, fit); }
  mk('old'); mk('new');
  var ro = W.ResizeObserver && new ResizeObserver(fit);
  function fit() { var o = document.querySelector('.rv-in .ro'), s = document.querySelector('.rv-in'); if (!o || !s) return; var z = Math.min(1, s.clientWidth / 980); if (Math.abs(o.style.zoom - z) > .002) o.style.zoom = z; if (ro) { ro.disconnect(); ro.observe(s); } }
  W.addEventListener('resize', fit);
  ND.on('ver', function (v) { ND.go('#/' + v + '/' + page); });
  ND.on('phone', function () { ND.s.phone = ND.s.phone ? 0 : 1; ND.save(); ND.refresh(); });
  ND.on('cmp', function (a, el) { el.parentNode.style.setProperty('--x', el.value + '%'); });
  ND.shell = function () {
    var v = document.body.dataset.view, on = v === 'old' || v === 'new'; if (v === 'home') page = 'home';
    document.querySelectorAll('[data-act=ver]').forEach(function (b) { b.setAttribute('aria-pressed', on && b.dataset.arg === v); });
    var p = document.querySelector('[data-act=phone]'); p.hidden = !on; p.setAttribute('aria-pressed', !!ND.s.phone);
  };
  function row(k, u, d) { var m = M && M[k]; return m ? [m[0], m[1], u, d] : null; }
  var kb = function (n) { return n > 999 ? ND.num(n / 1000, 1) + ' MB' : ND.num(n) + ' KB'; }, sec = function (n) { return ND.num(n / 1000, 1) + ' s'; }, raw = function (n) { return String(n); };
  var FACT = [['weight', L('Home page download', 'Изтеглени данни за началната страница'), kb], ['lcp', L('Main content visible on a phone', 'Основното съдържание се вижда на телефон'), sec], ['a11y', L('Lighthouse accessibility score', 'Оценка за достъпност в Lighthouse'), raw], ['fields', L('Fields in the contact form', 'Полета във формата за контакт'), raw]];
  function facts() { return '<table class="rv-t"><thead><tr><th scope="col"><span class="nd-vh">' + L('Measure', 'Показател') + '</span></th><th scope="col">' + L('Old', 'Стар') + '</th><th scope="col">' + L('New', 'Нов') + '</th></tr></thead><tbody>' + FACT.map(function (f) { var m = M && M[f[0]]; return m ? '<tr><th scope="row">' + f[1] + '</th><td>' + f[2](m[0]) + '</td><td>' + f[2](m[1]) + '</td></tr>' : ''; }).join('') + '</tbody></table>'; }
  document.querySelector('[data-facts]').innerHTML = facts();
  var Q = function (o) { return '<div class="rv-smp ro" aria-hidden="true">' + o + '</div>'; }, N = function (o) { return '<div class="rv-smp rn" aria-hidden="true">' + o + '</div>'; };
  ND.view('changes', { en: 'What changed', bg: 'Какво се промени' }, function () {
    var C = [
      [L('Visual identity', 'Визуална идентичност'), L('A stretched photo, a system font and three slogans that would fit any firm.', 'Разтеглена снимка, системен шрифт и три лозунга, които стават за всяка фирма.'), L('A name you can read from across the room, one flower colour and photographs large enough to feel like a garden.', 'Име, което се чете от другия край на стаята, един цвят от градината и снимки, достатъчно големи, за да усетите мястото.'), Q('<div class="ro-hd"><div><b>Revive Gardens Ltd.</b><i>' + L('Quality ~ Tradition', 'Качество ~ Традиция') + '</i></div></div>'), N('<span class="rn-lg">Revive <span>Gardens</span></span>')],
      [L('On a phone', 'На телефон'), L('The whole page shrinks. Text ends up smaller than a grain of rice and links sit on top of each other.', 'Цялата страница се смалява. Текстът става по-дребен от оризово зърно, а връзките са една върху друга.'), L('The layout rearranges itself. Every button can be pressed with a thumb.', 'Подредбата се променя сама. Всеки бутон се натиска с палец.'), '', ''],
      [L('Navigation', 'Навигация'), L('Two menus with different names for the same pages. The price list hides in both.', 'Две менюта с различни имена за едни и същи страници. Ценоразписът е скрит и в двете.'), L('Three links and one button. The button always says the same thing.', 'Три връзки и един бутон. Бутонът винаги казва едно и също.'), Q('<div class="ro-nv"><a>' + L('HOME', 'НАЧАЛО') + '</a><a class="on">' + L('ACTIVITIES', 'ДЕЙНОСТИ') + '</a><a>' + L('PRICE LIST', 'ЦЕНОРАЗПИС') + '</a></div>'), N('<span class="rn-cta">' + L('Ask for a visit', 'Заявете посещение') + '</span>')],
      [L('Readability', 'Четливост'), L('Grey text at 11 pixels on a green tint', 'Сив текст с размер 11 пиксела върху зеленикав фон') + (M ? L(', contrast ', ', контраст ') + ND.num(M.contrast[0], 1) + ':1.' : '.'), L('Dark text at 18 pixels on white', 'Тъмен текст с размер 18 пиксела върху бяло') + (M ? L(', contrast ', ', контраст ') + ND.num(M.contrast[1], 1) + ':1.' : '.'), Q('<p>' + L('The main priority in our work is the individual approach.', 'Основен приоритет в нашата работа е индивидуалният подход.') + '</p>'), N('<p>' + L('Two people come on the same day of the week.', 'Двама души идват в един и същ ден от седмицата.') + '</p>')],
      [L('Content', 'Съдържание'), L('One paragraph about the company. Services are a single block of text.', 'Един абзац за фирмата. Услугите са един непрекъснат текст.'), L('Starts with what you want: a garden in bloom. Each service has a picture, a price and three clear points.', 'Започва с това, което искате: цъфнала градина. Всяка услуга има снимка, цена и три ясни точки.'), '', ''],
      [L('Accessibility', 'Достъпност'), L('Low contrast and pictures called Picture 1.', 'Слаб контраст и снимки с име Снимка 1.') + (M ? L(' Lighthouse score ', ' Оценка в Lighthouse ') + M.a11y[0] + '.' : ''), L('Pictures are described, the keyboard reaches everything, errors are read aloud.', 'Снимките са описани, всичко е достъпно от клавиатурата, а грешките се прочитат на глас.') + (M ? L(' Lighthouse score ', ' Оценка в Lighthouse ') + M.a11y[1] + '.' : ''), '', ''],
      [L('Asking a question', 'Запитване'), L('Thirteen mandatory fields, fax included. One mistake and the form is empty again.', 'Тринайсет задължителни полета, включително факс. При една грешка формата отново е празна.'), L('One choice and two fields. A mistake is shown next to the field and nothing you typed is lost.', 'Един избор и две полета. Грешката се показва до полето и нищо написано не се губи.'), '<a href="#/old/contact">' + L('Try the old form', 'Опитайте старата форма') + '</a>', '<a href="#/new/contact">' + L('Try the new form', 'Опитайте новата форма') + '</a>'],
      [L('Speed', 'Скорост'), L('Photographs are sent at full size and squeezed by the browser.', 'Снимките се изпращат в пълен размер и браузърът ги свива.') + (M ? ' ' + kb(M.weight[0]) + L(' before the page is complete.', ', преди страницата да е готова.') : ''), L('Each screen gets a picture of the right size.', 'Всеки екран получава снимка с правилния размер.') + (M ? ' ' + kb(M.weight[1]) + L(' for the whole home page.', ' за цялата начална страница.') : ''), '', '']];
    return '<div class="rv-ch"><h1>' + L('Eight things that changed', 'Осем неща, които се промениха') + '</h1><div class="rv-hd" aria-hidden="true"><b>' + L('Old', 'Стар') + '</b><b>' + L('New', 'Нов') + '</b></div>' + C.map(function (c) { return '<section><h2>' + c[0] + '</h2><div class="a"><b class="rv-m">' + L('Old', 'Стар') + '</b>' + c[3] + '<p>' + c[1] + '</p></div><div class="b"><b class="rv-m">' + L('New', 'Нов') + '</b>' + c[4] + '<p>' + c[2] + '</p></div></section>'; }).join('') + (M ? '<p class="rv-note">' + L('Measured on ', 'Измерено на ') + M.date + L(' with Lighthouse ', ' с Lighthouse ') + M.lh + L(', mobile settings, middle of three runs, both home pages saved as separate pages on the same test server. Real sites give other numbers.', ', мобилни настройки, медианата от три проверки, двете начални страници като отделни страници на един и същ тестов сървър. Истинските сайтове дават други числа.') + '</p>' : '') + '<p class="rv-go"><a class="rv-b" href="#/new">' + L('Walk through the new site', 'Разгледайте новия сайт') + '</a><a class="rv-b rv-b2" href="#/old">' + L('Go back to 2009', 'Върнете се в 2009 година') + '</a></p></div>';
  });
  ND.start();
})();
