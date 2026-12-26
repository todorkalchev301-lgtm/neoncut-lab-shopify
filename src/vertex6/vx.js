/* VERTEX demo: menu, live model, before and after, estimate, filters, gallery, forms. Nothing leaves the browser. */
(() => {
  const D = document, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)], bg = D.documentElement.lang === 'bg', L = (e, b) => bg ? b : e;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches, nf = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, bg ? '\u00a0' : ',');
  const press = (list, on) => list.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));
  const keep = { get(k) { try { return JSON.parse(localStorage.getItem('vx6-' + k)); } catch (e) { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem('vx6-' + k) : localStorage.setItem('vx6-' + k, JSON.stringify(v)); } catch (e) {} } };

  const mb = $('[data-menu]'), nav = $('#vx-nav');
  const menu = (on) => { nav.classList.toggle('is-open', on); mb.setAttribute('aria-expanded', String(on)); D.body.classList.toggle('vx-lock', on); };
  mb.addEventListener('click', () => { const on = mb.getAttribute('aria-expanded') !== 'true'; menu(on); if (on) { $('[data-hdr]').scrollIntoView(); $('a', nav).focus({ preventScroll: true }); } });
  D.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mb.getAttribute('aria-expanded') === 'true') { menu(false); mb.focus(); } });
  matchMedia('(min-width:901px)').addEventListener('change', () => menu(false));
  D.addEventListener('focusin', (e) => { if (mb.getAttribute('aria-expanded') === 'true' && !e.target.closest('[data-hdr]')) mb.focus(); });

  /* live model: pictures first, the 3D scene replaces them as soon as it is ready */
  $$('[data-model]').forEach((m) => {
    const view = $('[data-view]', m), st = $$('[data-stage]', m), tx = $$('[data-text]', m), pc = $$('[data-pic]', m), time = $('[data-time]', m), play = $('[data-autoplay]', m), pt = $('[data-play-t]', m), note = $('[data-status]', m), dusk = $('[data-dusk]', m);
    let api = null, wait = null, t = 0, stop = null, failed = false, run = 0, tm = 0, night = false, aim = null;
    const label = (on) => { play.setAttribute('aria-pressed', String(on)); pt.textContent = on ? L('Pause', 'Пауза') : L('Play the construction', 'Пуснете строежа'); };
    const show = (v) => { t = v; time.value = v; time.style.setProperty('--v', v / 3 * 100 + '%'); const i = aim === null ? Math.min(3, Math.round(v)) : aim; if (st[i].getAttribute('aria-pressed') !== 'true') { press(st, st[i]); tx.forEach((p, k) => { p.hidden = k !== i; }); pc.forEach((p, k) => { p.hidden = k !== i; }); time.setAttribute('aria-valuetext', $('b', st[i]).textContent); } };
    const load = () => wait || (wait = (async () => { note.textContent = L('Loading the model', 'Моделът се зарежда'); try { const c = D.createElement('canvas'); if (!c.getContext('webgl2')) throw 0; const q = await import(m.dataset.src); api = await q.init(view, { sky: m.dataset.sky, label: m.dataset.label, reduced, start: t, time: show, lost: off, cap: m.dataset.cap | 0 }); if (night) api.dusk(true); m.classList.add('is-3d'); note.textContent = ''; } catch (e) { off(); } })());
    const off = () => { failed = true; api = null; m.classList.remove('is-3d'); $('canvas', view)?.remove(); note.textContent = L('This device shows the stages as pictures.', 'На това устройство етапите се показват като изображения.'); $$('[data-turn],[data-zoom],[data-reset],[data-dusk]', m).forEach((b) => { b.hidden = true; }); };
    const halt = () => { run++; aim = null; clearTimeout(tm); if (stop) stop(); stop = null; label(false); };
    const go = (v, ms, end) => { if (api) stop = api.time(v, ms, end); else { show(v); if (end) tm = setTimeout(end, 1500); } };
    const step = (id) => { if (id !== run) return; const n = Math.floor(t + .001) + 1; if (n > 3) { stop = null; label(false); return; } go(n, reduced ? 1 : 4200, () => { if (id === run) tm = setTimeout(() => step(id), reduced ? 1600 : 700); }); };
    play.addEventListener('click', async () => { if (play.getAttribute('aria-pressed') === 'true') { halt(); return; } halt(); const id = ++run; label(true); if (t > 2.98) { show(0); api && api.set(0); } if (!api && !failed) await load(); if (id === run) tm = setTimeout(() => step(id), 350); });
    st.forEach((b, i) => b.addEventListener('click', () => { halt(); if (!api && !failed) load(); if (api) { aim = i; show(t); stop = api.time(i, reduced ? 1 : 500 + 1100 * Math.abs(i - t), () => { aim = null; }); } else show(i); }));
    time.addEventListener('input', () => { halt(); show(+time.value); if (api) api.set(t); else if (!failed) load().then(() => api && api.set(t)); });
    dusk.addEventListener('click', async () => { night = !night; dusk.setAttribute('aria-pressed', String(night)); if (!api) await load(); api && api.dusk(night); });
    $$('[data-turn]', m).forEach((b) => b.addEventListener('click', async () => { if (!api) await load(); api && api.turn(+b.dataset.turn); }));
    $$('[data-zoom]', m).forEach((b) => b.addEventListener('click', async () => { if (!api) await load(); api && api.zoom(+b.dataset.zoom); }));
    $('[data-reset]', m).addEventListener('click', () => { api && api.reset(); });
    view.addEventListener('pointerdown', () => { if (!api && !failed) load(); });
    const save = navigator.connection && navigator.connection.saveData;
    if (!save && 'IntersectionObserver' in window) { const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); tm = tm || 0; setTimeout(() => { if (!wait) load(); }, 600); } }, { threshold: .35 }); io.observe(view); }
    show(0);
  });

  $$('[data-ba]').forEach((b) => { const i = $('input', b), f = () => b.style.setProperty('--p', i.value + '%'); i.addEventListener('input', f); f(); });

  const est = $('[data-est]');
  if (est) { const area = $('[data-area]', est), f = () => { const a = +area.value, y = $('input[name=type]:checked', est), s = +$('input[name=spec]:checked', est).value, k = $$('input[name=add]:checked', est).reduce((q, x) => q + +x.value, 1), r = (v) => { const m = v * a * s * k; return m >= 1e6 ? (m / 1e6).toFixed(m >= 1e7 ? 1 : 2).replace('.', bg ? ',' : '.') : null; }, lo = r(+y.dataset.lo), hi = r(+y.dataset.hi), one = (v, m) => m ? L('€' + m + 'M', m + ' млн. €') : L('€' + nf(Math.round(v * a * s * k / 1e4) * 1e4), nf(Math.round(v * a * s * k / 1e4) * 1e4) + ' €');
      const A = one(+y.dataset.lo, lo), B = one(+y.dataset.hi, hi); $('[data-out-range]', est).textContent = bg ? (lo && hi ? 'от ' + lo + ' до ' + B : 'от ' + A + ' до ' + B) : A + ' to ' + B; $('[data-area-out]', est).textContent = nf(a) + ' m²'; area.style.setProperty('--v', (a - area.min) / (area.max - area.min) * 100 + '%'); area.setAttribute('aria-valuetext', nf(a) + ' m²');
      const m0 = Math.round(6 + Math.pow(a, .42) * .28), m1 = Math.round(m0 * 1.25); $('[data-out-time]', est).textContent = L(`About ${m0} to ${m1} months from the start of design`, `Около ${m0} до ${m1} месеца от началото на проектирането`); };
    est.addEventListener('input', f); f();
    $('[data-est-link]', est).addEventListener('click', () => { const ty = $('input[name=type]:checked', est).value; keep.set('est', { area: area.value, type: { residential: 0, commercial: 1, industrial: 2, renovation: 3 }[ty] }); }); }

  const grid = $('[data-grid]');
  if (grid) { const list = $('[data-list]'), fb = $$('[data-f]'), vb = $$('[data-v]'), items = $$('[data-cat]'), out = $('[data-count-out]');
    const ap = (push) => { const u = new URLSearchParams(location.search), f = u.get('type') || 'all', v = u.get('show') === 'list' ? 'list' : 'grid', b = fb.find((x) => x.dataset.f === f) || fb[0]; press(fb, b); press(vb, vb.find((x) => x.dataset.v === v)); items.forEach((x) => { x.hidden = b.dataset.f !== 'all' && x.dataset.cat !== b.dataset.f; }); grid.hidden = v === 'list'; list.hidden = v !== 'list'; const n = $$('[data-cat]', grid).filter((x) => !x.hidden).length; out.textContent = L(n + (n === 1 ? ' project' : ' projects'), n + (n === 1 ? ' проект' : ' проекта')); };
    const set = (k, v, d) => { const u = new URL(location.href); v === d ? u.searchParams.delete(k) : u.searchParams.set(k, v); history.pushState(null, '', u); ap(); };
    fb.forEach((b) => b.addEventListener('click', () => set('type', b.dataset.f, 'all'))); vb.forEach((b) => b.addEventListener('click', () => set('show', b.dataset.v, 'grid'))); addEventListener('popstate', ap); ap(); }

  const gal = $('[data-gal]');
  if (gal) { const bt = $$('[data-open]', gal); let k = 0, dl; const open = (i) => { k = (i + bt.length) % bt.length; const im = $('img', bt[k]); $('img', dl).src = im.src; $('img', dl).alt = im.alt; $('[data-c]', dl).textContent = im.alt; $('.vx-lb__n', dl).textContent = (k + 1) + ' / ' + bt.length; };
    const make = () => { dl = D.createElement('dialog'); dl.className = 'vx-lb'; dl.setAttribute('aria-label', L('Enlarged picture', 'Увеличено изображение')); dl.innerHTML = `<div><span class="vx-lb__n"></span><button type="button" data-x>${L('Close', 'Затворете')}</button></div><img alt=""><p><span data-c></span>${bt.length > 1 ? `<span><button type="button" data-p>${L('Previous', 'Предишно')}</button> <button type="button" data-n>${L('Next', 'Следващо')}</button></span>` : ''}</p>`; D.body.append(dl); dl.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) dl.close(); if (e.target.closest('[data-p]')) open(k - 1); if (e.target.closest('[data-n]')) open(k + 1); }); dl.addEventListener('keydown', (e) => { if (bt.length > 1 && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); open(k + (e.key === 'ArrowRight' ? 1 : -1)); } }); dl.addEventListener('close', () => bt[k].focus()); };
    bt.forEach((b, i) => b.addEventListener('click', () => { dl || make(); open(i); dl.showModal(); $('[data-x]', dl).focus(); })); }

  const gt = $('[data-gantt]');
  if (gt) { const b = $$('[data-g]', gt), d = $$('[data-gt]', gt); b.forEach((x, i) => x.addEventListener('click', () => { press(b, x); d.forEach((y, k) => { y.hidden = k !== i; }); })); }

  const mail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, err = (f, n, m) => { const e = $(`[data-err="${n}"]`, f), els = $$(`[name="${n}"]`, f); if (e) e.textContent = m || ''; els.forEach((x) => { m ? (x.setAttribute('aria-invalid', 'true'), e && e.id && x.setAttribute('aria-describedby', e.id)) : (x.removeAttribute('aria-invalid'), x.removeAttribute('aria-describedby')); }); return !m; };
  const test = (f, x) => { const v = x.value.trim(); let m = ''; if (x.required && !v) m = x.tagName === 'SELECT' ? L('Please choose one.', 'Моля, изберете.') : { name: L('Please write your name.', 'Моля, напишете името си.'), email: L('Please write your email.', 'Моля, напишете имейла си.'), message: L('Please write a message.', 'Моля, напишете съобщение.'), site: L('Please say where the site is.', 'Моля, посочете къде е обектът.'), area: L('Please write an approximate area.', 'Моля, посочете приблизителна площ.') }[x.name] || L('Please fill this in.', 'Моля, попълнете това поле.'); else if (x.type === 'email' && v && !mail.test(v)) m = L('Please check the email, for example name@company.com.', 'Моля, проверете имейла, например ime@firma.bg.'); else if (x.type === 'number' && v && !(+v >= 20)) m = L('The smallest area is 20 m².', 'Най-малката площ е 20 m².'); return err(f, x.name, m); };

  const cf = $('[data-demo-form]');
  if (cf) { const xs = $$('input,textarea', cf), dn = $('[data-done]', cf); xs.forEach((x) => x.addEventListener('input', () => { if (x.getAttribute('aria-invalid')) err(cf, x.name, ''); })); cf.addEventListener('submit', (e) => { e.preventDefault(); const bad = xs.filter((x) => !test(cf, x)); if (bad.length) { bad[0].focus(); return; } [...cf.children].forEach((c) => { c.hidden = c !== dn; }); dn.focus(); }); $('[data-again]', cf).addEventListener('click', () => { cf.reset(); [...cf.children].forEach((c) => { c.hidden = c === dn; }); xs[0].focus(); }); }

  const q = $('[data-steps]');
  if (q) { const S = $$('[data-step]', q), back = $('[data-back]', q), next = $('[data-next]', q), dn = $('[data-done]', q), pr = $$('[data-prog] li'), nt = next.textContent, xs = $$('input,select,textarea', q).filter((x) => x.name !== 'ok'); let k = 0;
    const save = () => keep.set('quote', { k, v: xs.reduce((o, x) => { if (x.type === 'radio') { if (x.checked) o[x.name] = [...$$(`[name="${x.name}"]`, q)].indexOf(x); } else o[x.name] = x.tagName === 'SELECT' ? x.selectedIndex : x.value; return o; }, {}) });
    const show = (n, focus) => { k = n; S.forEach((s, i) => { s.hidden = i !== k; }); back.hidden = k === 0; next.textContent = k === 3 ? next.dataset.last : nt; pr.forEach((p, i) => { i === k ? p.setAttribute('aria-current', 'step') : p.removeAttribute('aria-current'); }); if (k === 3) review(); if (focus) { $('h2', S[k]).focus({ preventScroll: true }); const y = q.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .6) scrollBy({ top: y - 110, behavior: reduced ? 'auto' : 'smooth' }); } };
    const review = () => { const dl = $('[data-review]', q); dl.textContent = ''; const seen = {}; xs.forEach((x) => { if (seen[x.name]) return; let t, v; if (x.type === 'radio') { const c = $(`[name="${x.name}"]:checked`, q); if (!c) return; t = $('legend', x.closest('fieldset')).textContent; v = c.value; } else { t = $(`label[for="${x.id}"]`, q).textContent.replace(/ \((optional|по желание)\)/, ''); v = x.tagName === 'SELECT' ? x.options[x.selectedIndex].text : x.value.trim(); if (x.name === 'area' && v) v = nf(+v) + ' m²'; } seen[x.name] = 1; if (!v) return; const d = D.createElement('div'), a = D.createElement('dt'), b = D.createElement('dd'); a.textContent = t; b.textContent = v; d.append(a, b); dl.append(d); }); };
    const good = () => { const s = S[k], bad = []; if (k === 3) { const c = $('[name=ok]', q); if (!err(q, 'ok', c.checked ? '' : L('Please confirm this first.', 'Моля, първо потвърдете това.'))) bad.push(c); } else { [...new Set($$('input[type=radio]', s).map((x) => x.name))].forEach((n) => { if (!err(q, n, $(`[name="${n}"]:checked`, s) ? '' : L('Please choose one.', 'Моля, изберете.'))) bad.push($(`[name="${n}"]`, s)); }); $$('input:not([type=radio]),select,textarea', s).forEach((x) => { if (!test(q, x)) bad.push(x); }); } if (bad.length) bad[0].focus(); return !bad.length; };
    next.addEventListener('click', () => { if (!good()) return; if (k < 3) { show(k + 1, 1); save(); } else { S.forEach((s) => { s.hidden = true; }); back.hidden = next.hidden = true; dn.hidden = false; dn.focus(); keep.set('quote', null); } });
    back.addEventListener('click', () => { show(k - 1, 1); save(); }); q.addEventListener('input', (e) => { save(); if (e.target.getAttribute('aria-invalid')) err(q, e.target.name, ''); }); q.addEventListener('submit', (e) => { e.preventDefault(); next.click(); });
    $('[data-restart]', q).addEventListener('click', () => { q.reset(); keep.set('quote', null); dn.hidden = true; next.hidden = false; show(0, 1); });
    const o = keep.get('quote'), e = keep.get('est'), sv = new URLSearchParams(location.search).get('service'); if (o) xs.forEach((x) => { const v = o.v[x.name]; if (v === undefined) return; if (x.type === 'radio') { x.checked = [...$$(`[name="${x.name}"]`, q)].indexOf(x) === v; } else if (x.tagName === 'SELECT') x.selectedIndex = v; else x.value = v; });
    if (e) { const r = $$('[name=type]', q)[e.type]; if (r) r.checked = true; $('[name=area]', q).value = e.area; keep.set('est', null); } if (sv && !o) { const m = { 5: 3, 6: 4 }[sv]; if (m) $$('[name=type]', q)[m].checked = true; }
    show(o ? Math.min(3, o.k) : 0); }
  addEventListener('pageshow', () => { menu(false); });
})();
