(function () {
  var L = ND.L, t = ND.t, esc = ND.esc, eur = ND.eur;
  var S = ND.load({ veh: 'family', fuel: 'petrol', jobs: [], day: '', slot: '', name: '', plate: '', note: '', cat: 'all', done: null });
  var VEH = { small: [{ en: 'Small car', bg: 'Малка кола' }, 1], family: [{ en: 'Family car', bg: 'Семейна кола' }, 1.15], suv: [{ en: 'SUV', bg: 'Джип' }, 1.35], van: [{ en: 'Van', bg: 'Бус' }, 1.5] };
  var VEHA = { small: 'малка кола', family: 'семейна кола', suv: 'джип', van: 'бус' };
  var FUEL = { petrol: { en: 'Petrol', bg: 'Бензин' }, diesel: { en: 'Diesel', bg: 'Дизел' }, hybrid: { en: 'Hybrid', bg: 'Хибрид' }, electric: { en: 'Electric', bg: 'Електрическа' } };
  var CAT = { care: { en: 'Regular care', bg: 'Поддръжка' }, engine: { en: 'Engine', bg: 'Двигател' }, brakes: { en: 'Brakes and suspension', bg: 'Спирачки и ходова част' }, tyres: { en: 'Tyres', bg: 'Гуми' }, electric: { en: 'Electrics and diagnostics', bg: 'Електрика и диагностика' } };
  /* id, category, base price, hours, needs combustion engine, name, what is included */
  var J = [
    ['oil', 'care', 85, 1, 1, { en: 'Oil and filter change', bg: 'Смяна на масло и филтър' }, { en: 'Up to 5 litres of oil, oil filter, level check.', bg: 'До 5 литра масло, маслен филтър, проверка на нивата.' }],
    ['full', 'care', 190, 3, 0, { en: 'Full yearly service', bg: 'Пълно годишно обслужване' }, { en: 'Filters, fluids, 40 checks and a written report.', bg: 'Филтри, течности, 40 проверки и писмен доклад.' }],
    ['ac', 'care', 70, 1, 0, { en: 'Air conditioning recharge', bg: 'Зареждане на климатик' }, { en: 'Leak test, gas refill, cabin filter check.', bg: 'Тест за теч, зареждане с газ, проверка на филтъра в купето.' }],
    ['spark', 'engine', 95, 1.5, 1, { en: 'Spark plugs', bg: 'Свещи' }, { en: 'Set of four plugs and a coil check.', bg: 'Комплект от четири свещи и проверка на бобините.' }],
    ['chain', 'engine', 420, 6, 1, { en: 'Timing chain set', bg: 'Комплект ангренажна верига' }, { en: 'Chain, guides, tensioner and seals.', bg: 'Верига, водачи, обтегач и уплътнения.' }],
    ['valve', 'engine', 260, 4, 1, { en: 'Valve adjustment and cover seal', bg: 'Настройка на клапани и гарнитура' }, { en: 'Clearances set to factory values, new cover seal.', bg: 'Хлабини по завод и нова гарнитура на капака.' }],
    ['compr', 'engine', 60, 1, 1, { en: 'Compression test', bg: 'Тест на компресията' }, { en: 'All cylinders measured, with a printed result.', bg: 'Измерване на всички цилиндри и разпечатан резултат.' }],
    ['bearing', 'engine', 540, 8, 1, { en: 'Crankshaft bearing check and set', bg: 'Проверка и смяна на биелни лагери' }, { en: 'Sump off, bearings measured, new set fitted.', bg: 'Сваляне на картера, измерване, нов комплект лагери.' }],
    ['pads', 'brakes', 110, 1.5, 0, { en: 'Front brake pads', bg: 'Предни накладки' }, { en: 'Pads for one axle, sensor and road test.', bg: 'Накладки за една ос, сензор и пробно шофиране.' }],
    ['discs', 'brakes', 230, 2.5, 0, { en: 'Discs and pads, one axle', bg: 'Дискове и накладки, една ос' }, { en: 'Two discs, pads, cleaning of the callipers.', bg: 'Два диска, накладки, почистване на апаратите.' }],
    ['shock', 'brakes', 280, 3, 0, { en: 'Front shock absorbers', bg: 'Предни амортисьори' }, { en: 'Pair of shock absorbers and wheel alignment.', bg: 'Чифт амортисьори и реглаж на предница.' }],
    ['align', 'tyres', 45, .75, 0, { en: 'Wheel alignment', bg: 'Реглаж' }, { en: 'Both axles, with a before and after printout.', bg: 'Двете оси, с разпечатка преди и след.' }],
    ['swap', 'tyres', 40, .75, 0, { en: 'Seasonal tyre change', bg: 'Сезонна смяна на гуми' }, { en: 'Four wheels changed and balanced.', bg: 'Смяна и баланс на четири колела.' }],
    ['diag', 'electric', 35, .5, 0, { en: 'Computer diagnostics', bg: 'Компютърна диагностика' }, { en: 'Fault codes read, explained and cleared.', bg: 'Четене, обяснение и изчистване на грешките.' }],
    ['batt', 'electric', 120, .5, 0, { en: '12 V battery', bg: 'Акумулатор 12 V' }, { en: 'New battery, fitting and charge test.', bg: 'Нов акумулатор, монтаж и тест на зареждането.' }]
  ].map(function (a) { return { id: a[0], cat: a[1], base: a[2], h: a[3], ice: a[4], name: a[5], inc: a[6] }; });
  var by = {}; J.forEach(function (j) { by[j.id] = j; });
  var PART = {
    spark: { n: { en: 'Spark plugs', bg: 'Свещи' }, s: { en: 'The engine shakes at idle or starts slowly on cold mornings.', bg: 'Двигателят трепери на място или пали трудно сутрин.' }, j: 'spark' },
    valve: { n: { en: 'Valves and camshafts', bg: 'Клапани и разпредвали' }, s: { en: 'A light ticking that gets faster with the revs, or oil on the engine cover.', bg: 'Леко тракане, което се ускорява с оборотите, или масло по капака.' }, j: 'valve' },
    chain: { n: { en: 'Timing chain', bg: 'Ангренажна верига' }, s: { en: 'A rattle in the first two seconds after starting.', bg: 'Тракане в първите две секунди след запалване.' }, j: 'chain' },
    piston: { n: { en: 'Pistons and rings', bg: 'Бутала и сегменти' }, s: { en: 'Blue smoke, or oil that goes down between services.', bg: 'Син дим или масло, което намалява между обслужванията.' }, j: 'compr' },
    crank: { n: { en: 'Crankshaft', bg: 'Колянов вал' }, s: { en: 'A deep knock under load. Switch off and call for a tow.', bg: 'Дълбоко чукане при натоварване. Спрете и повикайте пътна помощ.' }, j: 'bearing' },
    oil: { n: { en: 'Oil and sump', bg: 'Масло и картер' }, s: { en: 'More than 12 months or 15,000 km since the last change.', bg: 'Минали са над 12 месеца или 15 000 км от последната смяна.' }, j: 'oil' }
  };
  function price(j) { return Math.round(j.base * VEH[S.veh][1] * (S.fuel === 'diesel' && j.cat === 'engine' ? 1.1 : 1) / 5) * 5; }
  function ok(j) { return !(S.fuel === 'electric' && j.ice); }
  function chosen() { return S.jobs.map(function (i) { return by[i]; }).filter(function (j) { return j && ok(j); }); }
  function total() { return chosen().reduce(function (a, j) { return a + price(j); }, 0); }
  function hours() { return chosen().reduce(function (a, j) { return a + j.h; }, 0); }
  function hrs(h) { if (h < 1) return h * 60 + L(' min', ' мин'); return ND.num(h, h % 1 ? (h * 2 % 1 ? 2 : 1) : 0) + (h === 1 ? L(' hour', ' час') : L(' hours', ' часа')); }
  function vehName() { return ND.bg ? VEHA[S.veh] : t(VEH[S.veh][0]).replace('Family', 'family').replace('Small', 'small').replace('Van', 'van'); }
  function opts(o, cur, f) { return Object.keys(o).map(function (k) { return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + t(f ? f(o[k]) : o[k]) + '</option>'; }).join(''); }
  function row(j) {
    var on = S.jobs.indexOf(j.id) > -1;
    return '<li class="tq-row' + (on ? ' is-on' : '') + '"><div><h3>' + t(j.name) + '</h3><p>' + t(j.inc) + '</p></div><span class="tq-hrs">' + hrs(j.h) + '</span><strong>' + eur(price(j)) + '</strong><button type="button" data-act="job" data-arg="' + j.id + '" data-k="job-' + j.id + '" aria-pressed="' + on + '"><span class="nd-vh">' + t(j.name) + ': </span>' + (on ? L('Added', 'Добавено') : L('Add', 'Добавете')) + '</button></li>';
  }
  function carForm() {
    return '<div class="tq-car"><fieldset><legend>' + L('Your car', 'Вашата кола') + '</legend><div class="tq-seg">' + Object.keys(VEH).map(function (k) { return '<label><input type="radio" name="veh" value="' + k + '" data-change="veh" data-k="veh-' + k + '"' + (S.veh === k ? ' checked' : '') + '><span>' + t(VEH[k][0]) + '</span></label>'; }).join('') + '</div></fieldset><fieldset><legend>' + L('Fuel', 'Гориво') + '</legend><div class="tq-seg">' + Object.keys(FUEL).map(function (k) { return '<label><input type="radio" name="fuel" value="' + k + '" data-change="fuel" data-k="fuel-' + k + '"' + (S.fuel === k ? ' checked' : '') + '><span>' + t(FUEL[k]) + '</span></label>'; }).join('') + '</div></fieldset></div>';
  }
  ND.shell = function () {
    var c = chosen().length, b = document.querySelector('[data-cartn]'); b.hidden = !c; b.textContent = c;
    var v = document.getElementById('tq-q-veh'); v.innerHTML = opts(VEH, S.veh, function (x) { return x[0]; });
    var j = document.getElementById('tq-q-job'), jc = j.value || 'oil'; if (!by[jc] || !ok(by[jc])) jc = 'full'; j.innerHTML = J.filter(ok).map(function (x) { return '<option value="' + x.id + '"' + (x.id === jc ? ' selected' : '') + '>' + t(x.name) + '</option>'; }).join('');
    document.getElementById('tq-q-out').innerHTML = '<small>' + L('about', 'около') + '</small>' + eur(price(by[jc])) + '<small>' + hrs(by[jc].h) + '</small>';
    document.getElementById('tq-board-veh').textContent = vehName();
    document.getElementById('tq-board').innerHTML = '<ul class="tq-rows">' + ['oil', 'pads', 'swap', 'diag', 'full'].filter(function (i) { return ok(by[i]); }).map(function (i) { return row(by[i]); }).join('') + '</ul>';
    parts();
  };
  /* engine */
  var E = null, sel = 'spark', flat = 0;
  function parts() {
    document.getElementById('tq-parts').innerHTML = Object.keys(PART).map(function (k) { return '<button type="button" data-act="part" data-arg="' + k + '" data-k="part-' + k + '" aria-pressed="' + (sel === k) + '">' + t(PART[k].n) + '</button>'; }).join('');
    var c = document.getElementById('tq-partcard'), p = PART[sel];
    if (!p) { c.innerHTML = ''; return; } var j = by[p.j], on = S.jobs.indexOf(j.id) > -1;
    c.innerHTML = '<div><h3>' + t(p.n) + '</h3><p>' + t(p.s) + '</p></div><dl><div><dt>' + L('What we do', 'Какво правим') + '</dt><dd>' + t(j.name) + '</dd></div><div><dt>' + L('Time', 'Време') + '</dt><dd>' + hrs(j.h) + '</dd></div><div><dt>' + L('Price for a ', 'Цена за ') + vehName() + '</dt><dd class="tq-plate">' + eur(price(j)) + '</dd></div></dl>' + (ok(j) ? '<button type="button" class="tq-btn" data-act="job" data-arg="' + j.id + '" data-k="pj">' + (on ? L('Remove from the visit', 'Махнете от посещението') : L('Add to the visit', 'Добавете към посещението')) + '</button>' : '<p>' + L('Electric cars do not have this part.', 'Електрическите коли нямат тази част.') + '</p>');
  }
  function pick(k) { sel = sel === k ? null : k; if (E) E.select(sel); if (flat) flatSel(); parts(); }
  ND.on('part', pick);
  function show(id, on) { document.getElementById(id).hidden = !on; }
  ND.on('ignite', function () {
    var cv = document.getElementById('tq-canvas'), st = document.querySelector('.tq-start'); st.hidden = true; show('tq-load', true);
    var gl = null; try { var q = document.createElement('canvas'); gl = window.WebGL2RenderingContext && q.getContext('webgl2'); } catch (e) {}
    if (!gl || /[?&]flat=1/.test(location.search)) return flatEngine();
    var b = document.body.dataset;
    import(new URL(b.engine, document.baseURI).href).then(function (m) { cv.hidden = false; return m.boot(cv, { roomenv: new URL(b.roomenv, document.baseURI).href, small: innerWidth < 760, rpm: 900, onPick: function (k) { sel = null; pick(k); }, onFail: function () { cv.hidden = true; E = null; flatEngine(); } }); })
      .then(function (e) { E = window.__engine = e; show('tq-poster', false); show('tq-load', false); show('tq-ctl', true); runLabel(E.running()); if (sel) E.select(sel); document.getElementById('tq-run').focus({ preventScroll: true }); })
      .catch(function (e) { cv.hidden = true; flatEngine(); });
  });
  function runLabel(on) { document.getElementById('tq-run').textContent = on ? L('Stop', 'Спрете') : L('Run', 'Пуснете'); }
  var fr = true, fth = 0, frpm = 900, fraf = 0;
  ND.on('runstop', function () { var on; if (E) on = E.running(!E.running()); else { fr = !fr; on = fr; if (fr) spinFlat(); } runLabel(on); });
  ND.on('rpm', function (a, el) { frpm = +el.value; if (E) E.rpm(frpm); document.getElementById('tq-rpm').textContent = ND.num(frpm); });
  ND.on('whole', function () { sel = null; if (E) E.select(null); if (flat) flatSel(); parts(); });
  /* drawn version for browsers without WebGL */
  function flatEngine() {
    flat = 1; show('tq-poster', false); show('tq-load', false); show('tq-ctl', true); show('tq-flat', true); var x = [90, 210, 330, 450], s = '<svg viewBox="0 0 560 420" role="img" aria-label="' + L('Drawing of a running engine', 'Рисунка на работещ двигател') + '"><g data-p="chain"><rect x="18" y="40" width="26" height="320" rx="13" fill="none" stroke-width="7" stroke-dasharray="8 5"/></g><rect x="50" y="120" width="450" height="14" class="b"/><g data-p="oil"><path d="M56 350h440v34a12 12 0 0 1-12 12H68a12 12 0 0 1-12-12z"/></g><g data-p="crank"><rect x="50" y="318" width="450" height="14"/>' + x.map(function (v, i) { return '<circle class="cr" data-i="' + i + '" cx="' + v + '" cy="325" r="15"/>'; }).join('') + '</g>' + x.map(function (v, i) { return '<path class="b" d="M' + (v - 42) + ' 134v112M' + (v + 42) + ' 134v112" stroke-width="6"/><g data-p="piston"><path class="rod" data-i="' + i + '" stroke-width="9"/><rect class="pi" data-i="' + i + '" x="' + (v - 37) + '" width="74" height="44" rx="4"/></g><g data-p="valve"><rect class="va" data-i="' + i + '" x="' + (v - 27) + '" y="66" width="8" height="62"/><rect class="va" data-i="' + (i + 4) + '" x="' + (v + 19) + '" y="66" width="8" height="62"/></g><g data-p="spark"><rect x="' + (v - 6) + '" y="60" width="12" height="72" rx="3"/></g>'; }).join('') + '</svg>';
    document.getElementById('tq-flat').innerHTML = s; document.querySelectorAll('#tq-flat [data-p]').forEach(function (g) { g.addEventListener('click', function () { sel = null; pick(g.dataset.p); }); });
    fr = !ND.reduced; runLabel(fr); flatSel(); stepFlat(); if (fr) spinFlat();
  }
  function flatSel() { document.querySelectorAll('#tq-flat [data-p]').forEach(function (g) { g.classList.toggle('is-on', g.dataset.p === sel); }); }
  function stepFlat() { var x = [90, 210, 330, 450]; for (var i = 0; i < 4; i++) { var a = fth + (i % 3 ? Math.PI : 0), cy = 325 - 30 * Math.cos(a), cx = x[i] + 22 * Math.sin(a), py = cy - 118; document.querySelector('.cr[data-i="' + i + '"]').setAttribute('cy', cy); document.querySelector('.cr[data-i="' + i + '"]').setAttribute('cx', cx); document.querySelector('.pi[data-i="' + i + '"]').setAttribute('y', py - 22); document.querySelector('.rod[data-i="' + i + '"]').setAttribute('d', 'M' + cx + ' ' + cy + 'L' + x[i] + ' ' + (py + 6)); [i, i + 4].forEach(function (v) { document.querySelector('.va[data-i="' + v + '"]').setAttribute('y', 66 + 10 * Math.max(0, Math.cos(fth / 2 + v * 1.4))); }); } }
  function spinFlat() { cancelAnimationFrame(fraf); var l = performance.now(); (function f(n) { fth += Math.min(.05, ((n || l) - l) / 1000) * frpm / 60 * .5; l = n || l; stepFlat(); if (fr) fraf = requestAnimationFrame(f); })(); }
  /* shared actions */
  ND.on('veh', function (a, el) { S.veh = el.value; ND.save(); ND.refresh(); });
  ND.on('fuel', function (a, el) { S.fuel = el.value; S.jobs = chosen().map(function (j) { return j.id; }); ND.save(); ND.refresh(); });
  ND.on('cycleveh', function () { var k = Object.keys(VEH); S.veh = k[(k.indexOf(S.veh) + 1) % k.length]; ND.save(); ND.refresh(); });
  ND.on('qjob', function () { ND.refresh(); });
  ND.on('quick', function () { var j = document.getElementById('tq-q-job').value; if (S.jobs.indexOf(j) < 0) S.jobs.push(j); S.done = null; ND.save(); ND.go('#/book'); });
  ND.on('job', function (id) { var i = S.jobs.indexOf(id), on = i < 0; if (on) S.jobs.push(id); else S.jobs.splice(i, 1); S.done = null; ND.save(); ND.refresh(); ND.say(t(by[id].name) + (on ? L(' added to the visit', ': добавено към посещението') : L(' removed', ': махнато'))); });
  ND.on('cat', function (c) { S.cat = c; ND.save(); ND.refresh(); });
  function bill(btn) {
    var c = chosen(); if (!c.length) return '<aside class="tq-card tq-empty"><h2>' + L('Job card', 'Работен лист') + '</h2><p>' + L('Nothing added yet. Pick a job and the price appears here.', 'Още няма добавена работа. Изберете нещо и цената ще се появи тук.') + '</p></aside>';
    return '<aside class="tq-card"><h2>' + L('Job card', 'Работен лист') + '</h2><p class="tq-card-veh">' + t(VEH[S.veh][0]) + ', ' + t(FUEL[S.fuel]).toLowerCase() + '</p><ul>' + c.map(function (j) { return '<li><span>' + t(j.name) + '</span><b>' + eur(price(j)) + '</b><button type="button" data-act="job" data-arg="' + j.id + '" aria-label="' + L('Remove ', 'Махнете ') + t(j.name) + '">×</button></li>'; }).join('') + '</ul><p class="tq-sum"><span>' + L('Estimate with VAT', 'Ориентировъчно с ДДС') + '</span><strong data-total>' + eur(total()) + '</strong></p><p class="tq-small">' + L('Workshop time: ', 'Време в сервиза: ') + hrs(hours()) + '. ' + L('The final price is agreed after the inspection.', 'Точната цена се уговаря след огледа.') + '</p>' + (btn ? '<a class="tq-btn" href="#/book">' + L('Choose a day', 'Изберете ден') + '</a>' : '') + '</aside>';
  }
  ND.view('services', { en: 'Services and prices', bg: 'Услуги и цени' }, function () {
    var list = J.filter(function (j) { return ok(j) && (S.cat === 'all' || j.cat === S.cat); });
    return '<div class="tq-page"><header class="tq-ph"><h1>' + L('Services and prices', 'Услуги и цени') + '</h1><p>' + L('Choose the car and every price on the page follows.', 'Изберете колата и всички цени на страницата се променят.') + '</p></header>' + carForm() + '<div class="tq-tabs" role="group" aria-label="' + L('Categories', 'Категории') + '">' + ['all'].concat(Object.keys(CAT)).map(function (c) { return '<button type="button" data-act="cat" data-arg="' + c + '" data-k="cat-' + c + '" aria-pressed="' + (S.cat === c) + '">' + (c === 'all' ? L('Everything', 'Всичко') : t(CAT[c])) + '</button>'; }).join('') + '</div><div class="tq-split"><ul class="tq-rows">' + list.map(row).join('') + '</ul>' + bill(1) + '</div></div>';
  });
  function free(iso) { var need = Math.min(8, Math.ceil(hours() || 1)); return ['08:00', '09:00', '10:30', '13:00', '14:30', '16:00'].filter(function (s) { return ND.rand('tq' + iso + s) > .34 && +s.slice(0, 2) + need <= 18 + (need >= 8 ? 8 : 0); }); }
  ND.view('book', { en: 'Book a service', bg: 'Запазете час' }, function () {
    if (S.done) return done();
    var days = ND.days(20).filter(function (d) { return !ND.shut(d); }).slice(0, 12), c = chosen(), h = '<div class="tq-page"><header class="tq-ph"><h1>' + L('Book a service', 'Запазете час') + '</h1><p>' + L('Three things: what, when, and a name for the job card.', 'Три неща: какво, кога и име за работния лист.') + '</p></header><div class="tq-split"><div class="tq-steps">';
    h += '<section><h2>' + L('What', 'Какво') + '</h2>' + carForm() + '<div class="tq-chips">' + J.filter(ok).map(function (j) { var on = S.jobs.indexOf(j.id) > -1; return '<button type="button" data-act="job" data-arg="' + j.id + '" data-k="chip-' + j.id + '" aria-pressed="' + on + '">' + t(j.name) + '</button>'; }).join('') + '</div></section>';
    h += '<section><h2>' + L('When', 'Кога') + '</h2><div class="tq-days" role="group" aria-label="' + L('Day', 'Ден') + '">' + days.map(function (d) { var iso = ND.iso(d), n = free(iso).length; return '<button type="button" data-act="day" data-arg="' + iso + '" data-k="d-' + iso + '" aria-pressed="' + (S.day === iso) + '"' + (n ? '' : ' disabled') + '><small>' + ND.fmt(d, { weekday: 'short' }) + '</small><b>' + d.getDate() + '</b><small>' + (n ? ND.fmt(d, { month: 'short' }) : L('full', 'заето')) + '</small></button>'; }).join('') + '</div>';
    if (S.day) { var f = free(S.day); h += '<div class="tq-slots" role="group" aria-label="' + L('Drop off time', 'Час за оставяне') + '">' + (f.length ? f.map(function (s) { return '<button type="button" data-act="slot" data-arg="' + s + '" data-k="s-' + s + '" aria-pressed="' + (S.slot === s) + '">' + s + '</button>'; }).join('') : '<p>' + L('No free time that day for this much work. Try another day.', 'За толкова работа няма свободен час този ден. Опитайте друг.') + '</p>') + '</div>'; }
    h += '</section><section><h2>' + L('Who', 'Кой') + '</h2><form data-submit="book" novalidate><div class="tq-fields"><label>' + L('Name', 'Име') + '<input name="name" autocomplete="off" data-input="fld" data-k="f-name" value="' + esc(S.name) + '" aria-describedby="tq-err"></label><label>' + L('Plate, if you like', 'Регистрация, по желание') + '<input name="plate" autocomplete="off" data-input="fld" data-k="f-plate" value="' + esc(S.plate) + '" maxlength="10"></label><label class="w">' + L('What did you notice?', 'Какво забелязахте?') + '<textarea name="note" rows="3" data-input="fld" data-k="f-note">' + esc(S.note) + '</textarea></label></div><p class="tq-err" id="tq-err" role="alert"></p><button class="tq-btn" type="submit" data-k="confirm">' + L('Confirm the simulated booking', 'Потвърдете симулираното записване') + '</button><p class="tq-small">' + ND.demoNote + '</p></form></section></div>' + bill(0) + '</div></div>';
    return h;
  });
  ND.on('day', function (d) { S.day = d; if (free(d).indexOf(S.slot) < 0) S.slot = ''; ND.save(); ND.refresh(); });
  ND.on('slot', function (s) { S.slot = s; ND.save(); ND.refresh(); });
  ND.on('fld', function (a, el) { S[el.name] = el.value; ND.save(); });
  ND.on('book', function () {
    var e = !chosen().length ? L('Add at least one job.', 'Добавете поне една работа.') : !S.day ? L('Choose a day.', 'Изберете ден.') : !S.slot || free(S.day).indexOf(S.slot) < 0 ? L('Choose a time.', 'Изберете час.') : !S.name.trim() ? L('Write a name. Any name works in the demo.', 'Напишете име. В демото става всяко име.') : '';
    document.getElementById('tq-err').textContent = e; if (e) return;
    S.done = { code: ND.code('TQ'), day: S.day, slot: S.slot, name: S.name.trim(), plate: S.plate, jobs: chosen().map(function (j) { return [t(j.name), price(j)]; }), sum: total(), h: hours() }; ND.save(); ND.go('#/book');
  });
  function done() {
    var d = S.done; return '<div class="tq-page tq-done"><div class="tq-ticket"><p class="tq-plate">' + d.code + '</p><h1>' + L('Booked. See you on ', 'Записано. До ') + ND.fmt(d.day) + L(' at ', ' в ') + d.slot + '.</h1><p>' + esc(d.name) + (d.plate ? ', ' + esc(d.plate) : '') + '</p><ul>' + d.jobs.map(function (j) { return '<li><span>' + j[0] + '</span><b>' + eur(j[1]) + '</b></li>'; }).join('') + '</ul><p class="tq-sum"><span>' + L('Estimate with VAT', 'Ориентировъчно с ДДС') + '</span><strong>' + eur(d.sum) + '</strong></p><p class="tq-sim">' + L('This booking is simulated. No garage received it and no message was sent.', 'Записването е симулирано. Никой сервиз не го е получил и не е изпратено съобщение.') + '</p><button type="button" class="tq-btn" data-act="reset">' + L('Start again', 'Започнете отначало') + '</button></div></div>';
  }
  ND.on('reset', function () { S.done = null; S.jobs = []; S.day = S.slot = S.note = S.plate = ''; ND.save(); ND.go('#/book'); });
  var FAQ = [
    [{ en: 'Will the price change after you open the car?', bg: 'Ще се промени ли цената, след като отворите колата?' }, { en: 'Only if you agree. We stop, send photos and a new figure, and wait for your answer.', bg: 'Само ако се съгласите. Спираме, изпращаме снимки и нова сума и чакаме отговора ви.' }],
    [{ en: 'Can I wait while you work?', bg: 'Мога ли да изчакам на място?' }, { en: 'For jobs under two hours, yes. There is a desk, a socket and coffee.', bg: 'При работа до два часа, да. Има бюро, контакт и кафе.' }],
    [{ en: 'Do you use original parts?', bg: 'Оригинални части ли използвате?' }, { en: 'You choose. The job card shows an original and an equivalent part with both prices.', bg: 'Вие избирате. В работния лист виждате оригинална и равностойна част с двете цени.' }],
    [{ en: 'Do you work on electric cars?', bg: 'Работите ли по електрически коли?' }, { en: 'Yes: brakes, suspension, tyres, air conditioning and the 12 V system. High voltage batteries go to the maker.', bg: 'Да: спирачки, ходова част, гуми, климатик и 12 V система. Високоволтовите батерии са за производителя.' }],
    [{ en: 'What if I cannot make it?', bg: 'Какво става, ако не мога да дойда?' }, { en: 'Move the visit up to the evening before. There is no charge.', bg: 'Преместете часа до предната вечер. Няма такса.' }]
  ];
  ND.view('faq', { en: 'Questions', bg: 'Въпроси' }, function () {
    return '<div class="tq-page"><header class="tq-ph"><h1>' + L('Questions people ask at the counter', 'Въпроси, които чуваме на гишето') + '</h1></header><div class="tq-faq">' + FAQ.map(function (q, i) { return '<details' + (i ? '' : ' open') + '><summary>' + t(q[0]) + '</summary><p>' + t(q[1]) + '</p></details>'; }).join('') + '</div><p class="tq-after">' + L('Something else on your mind?', 'Нещо друго ви тревожи?') + ' <a href="#/contact">' + L('Write to the workshop', 'Пишете на сервиза') + '</a></p></div>';
  });
  var sent = false;
  ND.view('contact', { en: 'Contact', bg: 'Контакт' }, function () {
    return '<div class="tq-page"><header class="tq-ph"><h1>' + L('Talk to the workshop', 'Говорете със сервиза') + '</h1></header><div class="tq-contact"><div>' + ND.pic('tq-dash', L('Dials of a classic car', 'Уреди на класическа кола'), { w: 1200, h: 800 }) + '<dl><div><dt>' + L('Monday to Friday', 'Понеделник до петък') + '</dt><dd>08:00 ' + L('to', 'до') + ' 18:00</dd></div><div><dt>' + L('Saturday', 'Събота') + '</dt><dd>09:00 ' + L('to', 'до') + ' 14:00</dd></div><div><dt>' + L('Sunday', 'Неделя') + '</dt><dd>' + L('Closed', 'Затворено') + '</dd></div></dl><p class="tq-small">' + L('TORQ is fictional, so there is no address or phone. On a real site you would see the map, a call button and directions here.', 'TORQ е измислен, затова няма адрес и телефон. В истински сайт тук стоят картата, бутонът за обаждане и упътването.') + '</p></div>' + (sent ? '<div class="tq-ticket"><h2>' + L('Message simulated', 'Съобщението е симулирано') + '</h2><p>' + L('In a real site the workshop would get it by email. Nothing was sent now.', 'В истински сайт сервизът ще го получи по имейл. Сега нищо не е изпратено.') + '</p><button type="button" class="tq-btn" data-act="again">' + L('Write another', 'Напишете друго') + '</button></div>' : '<form class="tq-ticket" data-submit="msg" novalidate><div class="tq-fields"><label class="w">' + L('About', 'Относно') + '<select name="topic" data-k="m-t"><option>' + L('A repair', 'Ремонт') + '</option><option>' + L('A price', 'Цена') + '</option><option>' + L('A booking I made', 'Направено записване') + '</option></select></label><label class="w">' + L('Message', 'Съобщение') + '<textarea name="m" rows="5" data-k="m-m"></textarea></label></div><p class="tq-err" role="alert"></p><button class="tq-btn" type="submit">' + L('Send the simulated message', 'Изпратете симулираното съобщение') + '</button><p class="tq-small">' + ND.demoNote + '</p></form>') + '</div></div>';
  });
  ND.on('msg', function (a, f) { if (!f.elements.m.value.trim()) { f.querySelector('.tq-err').textContent = L('Write a few words first.', 'Първо напишете няколко думи.'); return; } sent = true; ND.refresh(); });
  ND.on('again', function () { sent = false; ND.refresh(); });
  ND.start();
})();
