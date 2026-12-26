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
  var today = ND.add(new Date(), 0), ago = function (n) { return ND.add(today, -n); };
  ND.load({ plan: 'business', req: null, fixed: 0, ran: 0 });
  var PLAN = {
    essential: { n: L('Essential Care', 'Основна поддръжка'), p: 49, m: 30, li: [L('Website monitoring', 'Наблюдение на сайта'), L('Supported platform and plugin updates', 'Обновяване на платформата и плъгините'), L('Backups where technically supported', 'Резервни копия, където е технически възможно'), L('Broken link and error checks', 'Проверка за неработещи линкове и грешки'), L('Up to 30 minutes of edits a month', 'До 30 минути редакции на месец')] },
    business: { n: L('Business Care', 'Бизнес поддръжка'), p: 99, m: 120, li: [L('Everything in Essential Care', 'Всичко от Основна поддръжка'), L('Up to 2 hours of edits a month in total', 'До 2 часа редакции на месец общо'), L('Performance monitoring and agreed optimisation', 'Наблюдение на скоростта и уговорена оптимизация'), L('Technical SEO checks', 'Технически SEO проверки'), L('Monthly maintenance report', 'Месечен отчет за поддръжката'), L('Priority handling of requests', 'Приоритетна обработка на заявките')] },
    growth: { n: L('Premium Growth', 'Премиум поддръжка и развитие'), p: 199, m: 240, li: [L('Everything in Business Care', 'Всичко от Бизнес поддръжка'), L('Up to 4 hours of edits a month in total', 'До 4 часа редакции на месец общо'), L('Conversion optimisation within the agreed scope', 'Оптимизация на конверсиите в уговорения обхват'), L('User behaviour analysis where analytics are available', 'Анализ на поведението на потребителите, когато са налични данни от анализи'), L('Technical SEO improvements', 'Технически SEO подобрения'), L('Monthly growth recommendations', 'Месечни препоръки за растеж')] }
  };
  var pro = function () { return ND.s.plan !== 'essential'; };
  var TY = { edit: L('Edit', 'Редакция'), update: L('Update', 'Обновяване'), backup: L('Backup', 'Резервно копие'), fix: L('Fix', 'Поправка'), check: L('Check', 'Проверка') };
  /* sample history: days ago, type, title, detail, minutes of edit time */
  var LOG = [
    [1, 'backup', L('Copy of the theme and the content', 'Копие на темата и съдържанието'), L('Stored outside the shop. Restoring was tried on a test copy.', 'Пази се извън магазина. Възстановяването е изпробвано върху тестово копие.'), 0],
    [2, 'edit', L('Christmas opening hours', 'Работно време по Коледа'), L('Changed on the contact page, in the footer and in the business profile text.', 'Променено в страница Контакти, най-долу на всички страници и в текста на бизнес профила.'), 10],
    [4, 'check', L('All forms tried by hand', 'Всички форми са изпробвани ръчно'), L('Order enquiry and café enquiry both arrive.', 'Запитването за поръчка и това за заведения пристигат.'), 0],
    [6, 'update', L('Theme updated to the newest version', 'Темата е обновена до най-новата версия'), L('Tried on a copy first. Eleven pages compared before and after.', 'Първо изпробвано върху копие. Единайсет страници са сравнени преди и след това.'), 0],
    [8, 'backup', L('Copy of the theme and the content', 'Копие на темата и съдържанието'), L('Weekly copy.', 'Седмично копие.'), 0],
    [9, 'fix', L('Menu did not close on small phones', 'Менюто не се затваряше на малки телефони'), L('Seen during a routine check on a 320 pixel screen. Corrected the same day.', 'Забелязано при редовна проверка на екран 320 пиксела. Поправено същия ден.'), 0],
    [12, 'edit', L('New coffee Nyeri added', 'Добавено е новото кафе Nyeri'), L('Text, two pictures and a price for each bag.', 'Текст, две снимки и цена за всеки пакет.'), 25],
    [15, 'backup', L('Copy of the theme and the content', 'Копие на темата и съдържанието'), L('Weekly copy.', 'Седмично копие.'), 0],
    [17, 'check', L('Titles and descriptions for search', 'Заглавия и описания за търсачките'), L('Two pages had the same title. Both are now different.', 'Две страници имаха еднакво заглавие. Вече са различни.'), 0],
    [20, 'update', L('Two apps updated', 'Обновени са две приложения'), L('One of them changed a button colour. We put the brand colour back.', 'Едното промени цвета на бутон. Върнахме цвета на марката.'), 0],
    [22, 'backup', L('Copy of the theme and the content', 'Копие на темата и съдържанието'), L('Weekly copy.', 'Седмично копие.'), 0],
    [23, 'edit', L('New photograph on the home page', 'Нова снимка на началната страница'), L('Cropped for phones and computers, described for screen readers.', 'Изрязана за телефони и компютри, с описание за екранни четци.'), 15],
    [27, 'fix', L('Slow picture on the roastery page', 'Бавна снимка в страницата за пекарната'), L('It was saved in the wrong size.', 'Беше запазена в грешен размер.'), 0],
    [29, 'backup', L('Copy of the theme and the content', 'Копие на темата и съдържанието'), L('Weekly copy.', 'Седмично копие.'), 0]
  ];
  var CHK = [
    ['forms', L('Forms arrive', 'Формите пристигат'), L('We send a test through every form and check the inbox.', 'Изпращаме проба през всяка форма и проверяваме пощата.')],
    ['links', L('Links work', 'Връзките работят'), L('Every link on every page is followed.', 'Проследява се всяка връзка на всяка страница.')],
    ['ssl', L('Secure connection', 'Защитена връзка'), L('The certificate is valid and renews by itself.', 'Сертификатът е валиден и се подновява сам.')],
    ['backup', L('Backup can be restored', 'Копието може да се възстанови'), L('A copy that was never tried is only a hope.', 'Копие, което никой не е пробвал, е само надежда.')],
    ['versions', L('Versions are current', 'Версиите са актуални'), L('Platform, theme and apps.', 'Платформа, тема и приложения.')],
    ['phone', L('Phone layout', 'Изглед на телефон'), L('Five pages at three widths.', 'Пет страници на три ширини.')],
    ['seo', L('Search basics', 'Основи за търсачките'), L('Titles, descriptions, sitemap and redirects.', 'Заглавия, описания, карта на сайта и пренасочвания.'), 1],
    ['speed', L('Speed', 'Скорост'), L('Main content within 2.5 seconds on a phone.', 'Основното съдържание до 2,5 секунди на телефон.'), 1]
  ];
  var TASK = [
    [1, L('Weekly backup', 'Седмично резервно копие'), L('every week', 'всяка седмица')], [3, L('Update of one app', 'Обновяване на едно приложение'), L('on a copy first', 'първо върху копие')],
    [6, L('Forms and links', 'Форми и връзки'), L('every two weeks', 'на всеки две седмици')], [8, L('Weekly backup', 'Седмично резервно копие'), L('every week', 'всяка седмица')],
    [11, L('Speed measurement on five pages', 'Измерване на скоростта на пет страници'), L('every month', 'всеки месец'), 1], [13, L('Search basics', 'Основи за търсачките'), L('every month', 'всеки месец'), 1], [15, L('Monthly report', 'Месечен отчет'), L('every month', 'всеки месец'), 1]
  ];
  var ST = [L('Received', 'Получена'), L('In work', 'В работа'), L('Waiting for you', 'Чака вас'), L('Done', 'Готова')];
  var KIND = { text: [L('Text or price', 'Текст или цена'), 15], photo: [L('Picture', 'Снимка'), 15], product: [L('New product', 'Нов продукт'), 25], broken: [L('Something is broken', 'Нещо не работи'), 0], page: [L('New page or function', 'Нова страница или функция'), -1] };
  function seed() { return [{ id: 'R-1041', k: 'page', t: L('A page for gift boxes', 'Страница за подаръчни кутии'), d: L('Three boxes, a photo of each and a form for companies.', 'Три кутии, снимка на всяка и форма за фирми.'), s: 2, day: ND.iso(ago(3)), q: 1 }, { id: 'R-1038', k: 'text', t: L('Christmas opening hours', 'Работно време по Коледа'), d: L('Closed from the 24th to the 27th.', 'Затворено от 24 до 27 декември.'), s: 3, day: ND.iso(ago(2)) }, { id: 'R-1033', k: 'product', t: L('New coffee Nyeri', 'Ново кафе Nyeri'), d: L('Text and pictures are attached.', 'Текстът и снимките са приложени.'), s: 3, day: ND.iso(ago(13)) }]; }
  if (!ND.s.req) ND.s.req = seed();
  var used = function () { return LOG.reduce(function (a, l) { return a + (ago(l[0]).getMonth() === today.getMonth() ? l[4] : 0); }, 0) + ND.s.req.reduce(function (a, r) { return a + (r.own && r.s > 0 && KIND[r.k][1] > 0 ? KIND[r.k][1] : 0); }, 0); };
  var T = function (m) { return m < 60 ? m + L(' min', ' мин') : Math.floor(m / 60) + L(' h', ' ч') + (m % 60 ? ' ' + m % 60 + L(' min', ' мин') : ''); };
  var dd = function (n) { return ND.fmt(ago(n), { day: 'numeric', month: 'long' }); };
  var day = 0, wait = function () { return ND.s.req.filter(function (r) { return r.s === 2; })[0]; }, badLinks = function () { return !ND.s.fixed; };
  var IC = { ok: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>', no: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v7.5M10 15.6v.2" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>' };
  var st = function (good, t) { return '<span class="cc-st ' + (good ? 'ok' : 'no') + '">' + IC[good ? 'ok' : 'no'] + t + '</span>'; };
  function strip() {
    var s = ''; for (var i = 29; i >= 0; i--) {
      var e = LOG.filter(function (l) { return l[0] === i; })[0], dt = ago(i);
      s += '<button type="button" data-act="day" data-arg="' + i + '" data-k="d' + i + '" aria-pressed="' + (day === i) + '" class="' + (e ? 't-' + e[1] : '') + '" aria-label="' + ND.fmt(dt, { day: 'numeric', month: 'long' }) + (e ? ', ' + TY[e[1]] : ', ' + L('monitoring only', 'само наблюдение')) + '"><i></i><span>' + dt.getDate() + '</span></button>';
    } return s;
  }
  function home() {
    var e = LOG.filter(function (l) { return l[0] === day; })[0], w = wait(), u = used(), m = PLAN[ND.s.plan].m, left = Math.max(0, m - u), n = (w ? 1 : 0) + (badLinks() ? 1 : 0);
    return '<section class="cc-now"><h1>' + (n ? L('The site is healthy. ', 'Сайтът е здрав. ') + (n === 1 ? L('One thing needs you.', 'Едно нещо чака вас.') : L('Two things need you.', 'Две неща чакат вас.')) : L('The site is healthy. Nothing needs you today.', 'Сайтът е здрав. Днес нищо не чака вас.')) + '</h1>' + (n ? '<ul>' + (w ? '<li><a href="#/requests/' + w.id + '">' + L('Approve or refuse the quote for ', 'Приемете или откажете офертата за ') + '„' + H(w.t) + '“</a></li>' : '') + (badLinks() ? '<li><a href="#/checks">' + L('Two links lead to a page that is gone', 'Две връзки водят към страница, която вече я няма') + '</a></li>' : '') + '</ul>' : '') + '</section>' +
      '<section class="cc-days"><h2>' + L('The last 30 days', 'Последните 30 дни') + '</h2><div class="cc-strip">' + strip() + '</div><ul class="cc-key">' + Object.keys(TY).map(function (k) { return '<li class="t-' + k + '"><i></i>' + TY[k] + '</li>'; }).join('') + '</ul><div class="cc-day" aria-live="polite"><p>' + ND.fmt(ago(day)) + '</p>' + (e ? '<h3>' + e[2] + '</h3><p>' + e[3] + (e[4] ? ' ' + L('Edit time: ', 'Време за редакции: ') + T(e[4]) + '.' : '') + '</p>' : '<h3>' + L('A quiet day', 'Спокоен ден') + '</h3><p>' + L('Monitoring only. The site answered every time.', 'Само наблюдение. Сайтът отговори всеки път.') + '</p>') + '</div></section>' +
      '<div class="cc-two"><section><h2>' + L('Edit time this month', 'Време за редакции този месец') + '</h2><p class="cc-num" data-left>' + T(left) + '</p><p>' + L('left of ', 'остават от ') + T(m) + ' (' + PLAN[ND.s.plan].n + ')</p><div class="cc-bar" role="img" aria-label="' + L('Used ', 'Използвани ') + T(Math.min(u, m)) + '"><i style="width:' + Math.min(100, u / m * 100) + '%"></i></div>' + (u > m ? '<p class="cc-warn">' + L('This plan would not have covered all edits. The rest is quoted first.', 'Този план нямаше да покрие всички редакции. За останалото първо получавате цена.') + '</p>' : '') + '<a class="cc-b" href="#/requests/new">' + L('Send a request', 'Изпратете заявка') + '</a></section>' +
      '<section><h2>' + L('Next on the list', 'Следващото в списъка') + '</h2><ol class="cc-nx">' + TASK.filter(function (t) { return !t[3] || pro(); }).slice(0, 4).map(function (t) { return '<li><b>' + ND.fmt(ND.add(today, t[0]), { day: 'numeric', month: 'short' }) + '</b><span>' + t[1] + '</span></li>'; }).join('') + '</ol><a class="cc-l" href="#/tasks">' + L('All tasks', 'Всички задачи') + '</a></section></div>';
  }
  ND.shell = function () {
    var h = D.querySelector('[data-home-view]'), a = D.activeElement, k = a && h.contains(a) && a.getAttribute('data-k'), x = h.querySelector('.cc-strip'), sc = x ? x.scrollLeft : 1e4;
    h.innerHTML = home(); h.querySelector('.cc-strip').scrollLeft = sc; if (k) { k = h.querySelector('[data-k="' + k + '"]'); if (k) k.focus({ preventScroll: true }); }
    var o = ND.s.req.filter(function (r) { return r.s < 3; }).length, i = D.querySelector('[data-open]'); i.textContent = o; i.hidden = !o;
    var hm = D.querySelector('[data-home]'); if (D.body.dataset.view === 'home') hm.setAttribute('aria-current', 'page'); else hm.removeAttribute('aria-current');
  };
  ND.on('day', function (v) { day = +v; ND.shell(); });
  /* history */
  var f = 'all', q = '';
  ND.on('f', function (v) { f = v; ND.refresh(); }); ND.on('q', function (a, el) { q = el.value; ND.refresh(); });
  ND.view('log', { en: 'History', bg: 'История' }, function () {
    var r = LOG.filter(function (l) { return (f === 'all' || l[1] === f) && (!q || (l[2] + l[3]).toLowerCase().indexOf(q.toLowerCase().trim()) >= 0); });
    return '<h1>' + L('Everything that was done', 'Всичко, което е направено') + '</h1><div class="cc-tools"><p><label for="cc-q">' + L('Search', 'Търсене') + '</label><input id="cc-q" type="search" data-input="q" data-k="q" value="' + H(q) + '"></p><div class="cc-seg" role="group" aria-label="' + L('Kind', 'Вид') + '">' + [['all', L('All', 'Всички')]].concat(Object.keys(TY).map(function (k) { return [k, TY[k]]; })).map(function (x) { return '<button type="button" data-act="f" data-arg="' + x[0] + '" data-k="f' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      (r.length ? '<ol class="cc-log">' + r.map(function (l) { return '<li class="t-' + l[1] + '"><p class="cc-when">' + dd(l[0]) + '</p><i></i><div><h2>' + l[2] + '</h2><p>' + l[3] + '</p></div><p class="cc-ty">' + TY[l[1]] + (l[4] ? '<br>' + T(l[4]) : '') + '</p></li>'; }).join('') + '</ol>' : '<div class="cc-none"><h2>' + L('Nothing matches', 'Няма съвпадения') + '</h2><button type="button" class="cc-l" data-act="clr">' + L('Clear the search', 'Изчистете търсенето') + '</button></div>');
  });
  ND.on('clr', function () { f = 'all'; q = ''; ND.refresh(); });
  ND.view('tasks', { en: 'Tasks', bg: 'Задачи' }, function () {
    return '<h1>' + L('What happens next', 'Какво предстои') + '</h1><p class="cc-lead">' + L('Routine work has a date. You do not need to remember it or ask for it.', 'Редовната работа си има дата. Не е нужно да я помните или да питате за нея.') + '</p><ol class="cc-log">' + TASK.map(function (t) { var off = t[3] && !pro(); return '<li' + (off ? ' class="off"' : '') + '><p class="cc-when">' + ND.fmt(ND.add(today, t[0]), { day: 'numeric', month: 'long' }) + '</p><i></i><div><h2>' + t[1] + '</h2><p>' + t[2] + '</p></div><p class="cc-ty">' + (off ? L('from Business Care up', 'от Бизнес поддръжка нагоре') : L('planned', 'планирано')) + '</p></li>'; }).join('') + '</ol>';
  });
  /* checks */
  var run = -1, tm;
  ND.on('run', function () { clearInterval(tm); run = 0; ND.refresh(); tm = setInterval(function () { run++; if (run >= CHK.length) { clearInterval(tm); run = -1; ND.s.ran = Date.now(); ND.save(); ND.say(L('All checks are done', 'Всички проверки са готови')); } if (D.body.dataset.view === 'checks') ND.refresh(); }, ND.reduced ? 90 : 420); });
  ND.view('checks', { en: 'Checks', bg: 'Проверки' }, function () {
    return '<div class="cc-hd"><h1>' + L('Technical checks', 'Технически проверки') + '</h1><button type="button" class="cc-b" data-act="run" data-k="run" ' + (run >= 0 ? 'disabled' : '') + '>' + (run >= 0 ? L('Checking ', 'Проверка ') + (run + 1) + L(' of ', ' от ') + CHK.length : L('Run them again', 'Пуснете ги отново')) + '</button></div><p class="cc-lead" data-ran>' + (ND.s.ran ? L('Last run: just now, simulated.', 'Последна проверка: току-що, симулирана.') : L('Last run: ', 'Последна проверка: ') + dd(4) + '.') + '</p><ul class="cc-chk">' + CHK.map(function (c, i) {
      var off = c[3] && !pro(), bad = c[0] === 'links' && badLinks(), busy = run >= 0 && i >= run;
      return '<li' + (off ? ' class="off"' : '') + '><div><h2>' + c[1] + '</h2><p>' + c[2] + '</p>' + (bad && !busy ? '<p class="cc-fixit">' + L('Two links on the page for cafés lead to an old price list.', 'Две връзки в страницата за заведения водят към стар ценоразпис.') + ' <button type="button" class="cc-l" data-act="fix">' + L('Ask us to fix it', 'Помолете ни да го поправим') + '</button></p>' : '') + '</div>' + (off ? '<span class="cc-st">' + L('from Business Care up', 'от Бизнес поддръжка нагоре') + '</span>' : busy ? '<span class="cc-st wait">' + (i === run ? L('checking', 'проверява се') : L('waiting', 'изчаква')) + '</span>' : bad ? st(0, L('Needs attention', 'Нужно е внимание')) : st(1, L('In order', 'Наред е'))) + '</li>';
    }).join('') + '</ul>';
  });
  function add(k, t, d, x) { var r = Object.assign({ id: 'R-' + (1042 + ND.s.req.filter(function (y) { return y.own; }).length), k: k, t: t, d: d, s: 0, day: ND.iso(today), own: 1 }, x); ND.s.req.unshift(r); ND.save(); return r; }
  ND.on('fix', function () { var o = ND.s.req.filter(function (r) { return r.fx; })[0] || add('broken', L('Two links to an old price list', 'Две връзки към стар ценоразпис'), L('Reported from the technical checks.', 'Изпратено от техническите проверки.'), { fx: 1 }); ND.go('#/requests/' + o.id); });
  /* speed: twelve weekly sample values, seconds */
  var SP = { m: [3.4, 3.3, 3.5, 3.1, 2.9, 3.0, 2.6, 2.4, 2.3, 2.4, 2.2, 2.1], d: [1.9, 1.8, 1.9, 1.7, 1.5, 1.6, 1.3, 1.2, 1.2, 1.3, 1.1, 1.1] }, tab = 0;
  ND.on('tab', function (v) { tab = +v; ND.refresh(); });
  var wk = function (i) { return ND.fmt(ago((11 - i) * 7), { day: 'numeric', month: 'short' }); };
  function chart() {
    var X = function (i) { return 44 + i * 58; }, Y = function (v) { return 250 - v * 58; }, ln = function (a) { return a.map(function (v, i) { return (i ? 'L' : 'M') + X(i) + ' ' + Y(v); }).join(''); };
    return '<div class="cc-ch" data-chart><svg viewBox="0 0 760 290" role="img" aria-label="' + L('Weekly sample values. Phone from 3.4 down to 2.1 seconds, computer from 1.9 down to 1.1 seconds.', 'Седмични примерни стойности. Телефон от 3,4 до 2,1 секунди, компютър от 1,9 до 1,1 секунди.') + '">' + [0, 1, 2, 3, 4].map(function (v) { return '<path d="M44 ' + Y(v) + 'H682" class="g"/><text x="34" y="' + (Y(v) + 5) + '" text-anchor="end">' + v + '</text>'; }).join('') + '<path d="M44 ' + Y(2.5) + 'H682" class="goal"/><text x="44" y="' + (Y(2.5) - 7) + '">' + L('target 2.5 s', 'цел 2,5 s') + '</text>' + [0, 3, 6, 9, 11].map(function (i) { return '<text x="' + X(i) + '" y="276" text-anchor="middle">' + wk(i) + '</text>'; }).join('') + '<path d="M0 0" class="cur" data-cur/><path class="m" d="' + ln(SP.m) + '"/><path class="d" d="' + ln(SP.d) + '"/><circle class="m" cx="' + X(11) + '" cy="' + Y(2.1) + '" r="5"/><circle class="d" cx="' + X(11) + '" cy="' + Y(1.1) + '" r="5"/><text class="e" x="694" y="' + (Y(2.1) + 5) + '">' + L('Phone', 'Телефон') + '</text><text class="e" x="694" y="' + (Y(1.1) + 5) + '">' + L('Computer', 'Компютър') + '</text></svg><p class="cc-tip" data-tip hidden></p></div>';
  }
  ND.view('speed', { en: 'Speed', bg: 'Скорост' }, function () {
    if (!pro()) return '<div class="cc-none"><h1>' + L('Speed is watched from Business Care up', 'Скоростта се наблюдава от Бизнес поддръжка нагоре') + '</h1><p>' + L('This sample is set to Essential Care. Switch the plan to see what the page shows.', 'Примерът е настроен на Основна поддръжка. Сменете плана, за да видите какво показва страницата.') + '</p><a class="cc-b" href="#/plan">' + L('Compare the plans', 'Сравнете плановете') + '</a></div>';
    return '<h1>' + L('How long until the page is useful', 'След колко време страницата е полезна') + '</h1><p class="cc-lead">' + L('Seconds until the main content is visible, home page, one measurement a week. The numbers are simulated.', 'Секунди, докато основното съдържание се види, начална страница, по едно измерване седмично. Числата са симулирани.') + '</p><div class="cc-seg" role="group" aria-label="' + L('View', 'Изглед') + '"><button type="button" data-act="tab" data-arg="0" data-k="t0" aria-pressed="' + !tab + '">' + L('Chart', 'Графика') + '</button><button type="button" data-act="tab" data-arg="1" data-k="t1" aria-pressed="' + !!tab + '">' + L('Table', 'Таблица') + '</button></div>' +
      (tab ? '<table class="cc-t"><thead><tr><th scope="col">' + L('Week of', 'Седмица от') + '</th><th scope="col">' + L('Phone', 'Телефон') + '</th><th scope="col">' + L('Computer', 'Компютър') + '</th></tr></thead><tbody>' + SP.m.map(function (v, i) { return '<tr><th scope="row">' + wk(i) + '</th><td>' + ND.num(v, 1) + ' s</td><td>' + ND.num(SP.d[i], 1) + ' s</td></tr>'; }).join('') + '</tbody></table>' : chart()) +
      '<section class="cc-why"><h2>' + L('What moved the line', 'Какво промени линията') + '</h2><ul><li>' + L('Pictures are now sent in the size the screen needs.', 'Снимките вече се изпращат в размера, от който екранът има нужда.') + '</li><li>' + L('Two forgotten apps were removed after you agreed.', 'Две забравени приложения бяха премахнати с ваше съгласие.') + '</li><li>' + L('The fonts load without hiding the text.', 'Шрифтовете се зареждат, без да крият текста.') + '</li></ul></section>';
  }, function () {
    var c = D.querySelector('[data-chart]'); if (!c) return; var svg = c.querySelector('svg'), tip = c.querySelector('[data-tip]'), cur = c.querySelector('[data-cur]');
    c.addEventListener('pointermove', function (e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 760, i = Math.max(0, Math.min(11, Math.round((x - 44) / 58))), px = 44 + i * 58; cur.setAttribute('d', 'M' + px + ' 18V250'); tip.hidden = false; tip.textContent = wk(i) + ': ' + L('phone ', 'телефон ') + ND.num(SP.m[i], 1) + ' s, ' + L('computer ', 'компютър ') + ND.num(SP.d[i], 1) + ' s'; });
    c.addEventListener('pointerleave', function () { tip.hidden = true; cur.setAttribute('d', 'M0 0'); });
  });
  /* requests */
  var kind = 'text', err = '', dr = {};
  ND.on('kind', function (a, el) { kind = el.value; ND.refresh(); }); ND.on('keep', function (a, el) { dr[el.name] = el.value; });
  ND.on('send', function (a, el) { var v = new FormData(el), t = (v.get('t') || '').trim(), d = (v.get('d') || '').trim(); err = !t ? 't' : !d ? 'd' : ''; if (err) { ND.refresh(); D.querySelector('[name=' + err + ']').focus(); return; } var r = add(kind, t, d); dr = {}; ND.say(L('Request received. Demo: nothing was sent.', 'Заявката е получена. Демо: нищо не е изпратено.')); ND.go('#/requests/' + r.id); });
  ND.on('step', function (id) { var r = ND.s.req.filter(function (x) { return x.id === id; })[0]; if (r.k === 'page' && r.s === 0) { r.s = 2; r.q = 1; } else if (r.s === 0) r.s = 1; else if (r.s === 1) r.s = 3; if (r.fx && r.s === 3) ND.s.fixed = 1; ND.save(); ND.refresh(); });
  ND.on('yes', function (id) { ND.s.req.filter(function (x) { return x.id === id; })[0].s = 1; ND.save(); ND.refresh(); ND.say(L('Approved. The work can start.', 'Прието. Работата може да започне.')); });
  ND.on('no', function (id) { var r = ND.s.req.filter(function (x) { return x.id === id; })[0]; r.s = 3; r.no = 1; ND.save(); ND.refresh(); });
  ND.on('reset', function () { ND.s.req = seed(); ND.s.fixed = 0; ND.s.ran = 0; ND.s.plan = 'business'; ND.save(); ND.refresh(); ND.say(L('The sample is as it was', 'Примерът е както в началото')); });
  ND.view('requests', function (id) { return id === 'new' ? L('New request', 'Нова заявка') : id || L('Requests', 'Заявки'); }, function (id) {
    if (id === 'new') {
      var m = KIND[kind][1], left = Math.max(0, PLAN[ND.s.plan].m - used());
      var fd = function (n, l, ta, e) { var x = err === n ? ' aria-invalid="true" aria-describedby="cc-e"' : ''; return '<p class="cc-f"><label for="cc-' + n + '">' + l + '</label>' + (ta ? '<textarea id="cc-' + n + '" name="' + n + '" rows="5" data-input="keep" data-k="' + n + '"' + x + '>' + H(dr[n] || '') + '</textarea>' : '<input id="cc-' + n + '" name="' + n + '" value="' + H(dr[n] || '') + '" data-input="keep" data-k="' + n + '"' + x + '>') + (err === n ? '<span class="cc-err" id="cc-e" role="alert">' + e + '</span>' : '') + '</p>'; };
      return '<p class="cc-bk"><a href="#/requests">' + L('All requests', 'Всички заявки') + '</a></p><h1>' + L('What should we change?', 'Какво да променим?') + '</h1><div class="cc-form"><form data-submit="send" novalidate><p class="cc-f"><label for="cc-k">' + L('Kind', 'Вид') + '</label><select id="cc-k" data-change="kind" data-k="k">' + Object.keys(KIND).map(function (k) { return '<option value="' + k + '"' + (k === kind ? ' selected' : '') + '>' + KIND[k][0] + '</option>'; }).join('') + '</select></p>' + fd('t', L('In a few words', 'С няколко думи'), 0, L('Give the request a short name.', 'Дайте кратко име на заявката.')) + fd('d', L('What exactly and on which page', 'Какво точно и на коя страница'), 1, L('Describe the change.', 'Опишете промяната.')) + '<button type="submit" class="cc-b">' + L('Send the request', 'Изпратете заявката') + '</button><p class="cc-nt">' + ND.demoNote + '</p></form><aside data-est><h2>' + L('What it will take', 'Колко ще отнеме') + '</h2><p>' + (m < 0 ? L('A new page or function is not part of edit time. You get a price first and nothing starts without your yes.', 'Нова страница или функция не влиза във времето за редакции. Първо получавате цена и нищо не започва без вашето съгласие.') : m === 0 ? L('Looking at a problem does not use your edit time. If the cause was there before our work, you get a price first.', 'Прегледът на проблем не използва времето ви за редакции. Ако причината е отпреди нашата работа, първо получавате цена.') : L('Usually about ', 'Обикновено около ') + T(m) + '. ' + (m <= left ? L('You have ', 'Остават ви ') + T(left) + L(' left this month.', ' този месец.') : L('You have ', 'Остават ви ') + T(left) + L(' left, so we would ask you before we start.', ', затова ще ви попитаме, преди да започнем.'))) + '</p></aside></div>';
    }
    var r = id && ND.s.req.filter(function (x) { return x.id === id; })[0];
    if (id && !r) return '<div class="cc-none"><h1>' + L('There is no such request', 'Няма такава заявка') + '</h1><a class="cc-l" href="#/requests">' + L('All requests', 'Всички заявки') + '</a></div>';
    if (r) return '<p class="cc-bk"><a href="#/requests">' + L('All requests', 'Всички заявки') + '</a></p><h1>' + H(r.t) + '</h1><p class="cc-lead">' + r.id + ', ' + KIND[r.k][0].toLowerCase() + ', ' + ND.fmt(r.day, { day: 'numeric', month: 'long' }) + '</p><ol class="cc-path">' + (r.q ? [0, 2, 1, 3] : [0, 1, 3]).map(function (i, n, a) { var at = a.indexOf(r.s); return '<li class="' + (n < at || r.s === 3 ? 'past' : '') + (n === at ? ' now' : '') + '"' + (n === at ? ' aria-current="step"' : '') + '>' + ST[i] + '</li>'; }).join('') + '</ol><p class="cc-say">' + H(r.d) + '</p>' +
      (r.s === 2 ? '<section class="cc-quote"><h2>' + L('Our answer', 'Нашият отговор') + '</h2><p>' + L('This is a large change, up to five hours. It is outside the monthly edit time, so you get the price from our price list in writing. Nothing starts without your yes.', 'Това е голяма промяна, до пет часа. Тя е извън месечното време за редакции, затова получавате писмено цената от нашия ценоразпис. Нищо не започва без вашето съгласие.') + '</p><p class="cc-row"><button type="button" class="cc-b" data-act="yes" data-arg="' + r.id + '">' + L('Approve', 'Приемам') + '</button><button type="button" class="cc-b2" data-act="no" data-arg="' + r.id + '">' + L('Not now', 'Не сега') + '</button></p></section>' : r.s === 3 ? '<p>' + (r.no ? L('Closed without work and without cost.', 'Затворена без работа и без разход.') : st(1, L('Done and checked on a phone and a computer', 'Готово и проверено на телефон и компютър'))) + '</p>' : '<section class="cc-quote"><h2>' + (r.s ? L('We are working on it', 'Работим по нея') : L('We have it', 'Получихме я')) + '</h2><p>' + L('In a real plan the next message comes by email. Here you can move time forward.', 'При истински план следващото съобщение идва по имейл. Тук можете да превъртите времето.') + '</p><button type="button" class="cc-b" data-act="step" data-k="step" data-arg="' + r.id + '">' + L('Show the next step', 'Покажете следващата стъпка') + '</button></section>');
    return '<div class="cc-hd"><h1>' + L('Requests', 'Заявки') + '</h1><a class="cc-b" href="#/requests/new">' + L('Send a request', 'Изпратете заявка') + '</a></div><ul class="cc-rq">' + ND.s.req.map(function (r) { return '<li><a href="#/requests/' + r.id + '"><span class="s' + r.s + '">' + (r.no ? L('Closed', 'Затворена') : ST[r.s]) + '</span><b>' + H(r.t) + '</b><i>' + r.id + ', ' + ND.fmt(r.day, { day: 'numeric', month: 'long' }) + '</i></a></li>'; }).join('') + '</ul><p><button type="button" class="cc-l" data-act="reset">' + L('Reset the sample', 'Върнете примера в началото') + '</button></p>';
  });
  /* report */
  ND.on('print', function () { window.print(); });
  ND.view('report', { en: 'Monthly report', bg: 'Месечен отчет' }, function () {
    var pm = new Date(today.getFullYear(), today.getMonth() - 1, 1), nm = ND.fmt(pm, { month: 'long', year: 'numeric' }), nb = function (a, b) { return '<tr><th scope="row">' + a + '</th><td>' + b + '</td></tr>'; };
    return '<div class="cc-hd"><h1>' + L('Monthly report', 'Месечен отчет') + '</h1><button type="button" class="cc-b" data-act="print">' + L('Print or save as PDF', 'Отпечатайте или запазете като PDF') + '</button></div>' + (pro() ? '' : '<p class="cc-warn">' + L('Essential Care does not include a written report. This is how it looks from Business Care up.', 'Основна поддръжка не включва писмен отчет. Така изглежда от Бизнес поддръжка нагоре.') + '</p>') +
      '<article class="cc-rep"><p class="cc-stamp">' + L('SAMPLE', 'ОБРАЗЕЦ') + '</p><h2>ORIGIN, ' + nm + '</h2><p class="cc-big">' + L('A calm month. The site stayed up, one layout fault was corrected and pages open faster than in the month before.', 'Спокоен месец. Сайтът работеше без прекъсване, един дефект в оформлението беше поправен, а страниците се отварят по-бързо от предишния месец.') + '</p><table>' + nb(L('Updates', 'Обновявания'), 3) + nb(L('Backups, one of them restored as a test', 'Резервни копия, едно от тях възстановено за проба'), 4) + nb(L('Edits', 'Редакции'), 5 + ', ' + T(75)) + nb(L('Faults found and corrected', 'Открити и поправени дефекти'), 1) + nb(L('Main content on a phone', 'Основно съдържание на телефон'), ND.num(2.4, 1) + ' s') + '</table><h3>' + L('What we did', 'Какво направихме') + '</h3><ul><li>' + L('Moved the café enquiry higher on the page after you agreed.', 'Преместихме запитването за заведения по-нагоре в страницата с ваше съгласие.') + '</li><li>' + L('Updated the theme on a copy, compared eleven pages, then published it.', 'Обновихме темата върху копие, сравнихме единайсет страници и я публикувахме.') + '</li><li>' + L('Corrected the menu on phones 320 pixels wide.', 'Поправихме менюто на телефони с ширина 320 пиксела.') + '</li></ul><h3>' + L('What we advise', 'Какво препоръчваме') + '</h3><ul><li>' + L('Replace the oldest roastery photo. It shows a machine you no longer have.', 'Сменете най-старата снимка от пекарната. На нея има машина, която вече нямате.') + '</li><li>' + L('Decide about gift boxes before the tenth. Later there is no time to test the form.', 'Решете за подаръчните кутии до десето число. След това няма време за проверка на формата.') + '</li></ul><p class="cc-nt">' + L('Sample of a monthly report by NEONCUT LAB. The customer and all numbers are fictional.', 'Образец на месечен отчет от NEONCUT LAB. Клиентът и всички числа са измислени.') + '</p></article>';
  });
  ND.on('plan', function (v) { ND.s.plan = v; ND.save(); ND.refresh(); ND.say(L('The sample now shows ', 'Примерът вече показва ') + PLAN[v].n); });
  ND.view('plan', { en: 'Your plan', bg: 'Вашият план' }, function () {
    var no = [L('Edit time is per month and does not carry over', 'Времето за редакции е за месеца и не се прехвърля'), L('New pages, features, redesigns and new texts are quoted first', 'За нови страници, функции, редизайн и нови текстове получавате оферта предварително'), L('Fixes for defects found in the first check are quoted separately', 'За поправка на дефекти, открити при първата проверка, получавате отделна оферта'), L('Backups depend on what the platform allows', 'Резервните копия зависят от възможностите на платформата'), L('No guaranteed search rankings, traffic or revenue', 'Без гарантирани позиции в търсачките, трафик или приходи'), L('Hosting, apps and licences are paid by you', 'Хостингът, приложенията и лицензите са за ваша сметка'), L('This dashboard is a demonstration and is not included in any plan', 'Това табло е демонстрация и не е включено в нито един план')];
    return '<h1>' + L('What each plan covers', 'Какво покрива всеки план') + '</h1><p class="cc-lead">' + L('Choose a plan and the whole sample changes with it.', 'Изберете план и целият пример ще се промени според него.') + '</p><div class="cc-pl">' + Object.keys(PLAN).map(function (k) { var p = PLAN[k], on = ND.s.plan === k; return '<section class="' + (on ? 'on' : '') + '"><h2>' + p.n + '</h2><p><b>' + ND.eur(p.p) + '</b> ' + L('a month', 'на месец') + '</p><ul>' + p.li.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><button type="button" class="' + (on ? 'cc-b2' : 'cc-b') + '" data-act="plan" data-arg="' + k + '" data-k="p' + k + '" aria-pressed="' + on + '">' + (on ? L('Shown now', 'Показан сега') : L('Show this plan', 'Покажете този план')) + '</button></section>'; }).join('') + '</div><section class="cc-lim"><h2>' + L('What is not covered', 'Какво не е включено') + '</h2><ul>' + no.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></section>';
  });
  ND.start();
})();
