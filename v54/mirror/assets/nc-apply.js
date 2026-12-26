/* NEONCUT LAB: website preview application. Steps, inline validation, fit score, Klaviyo event. */
(() => {
  const root = document.querySelector('[data-nc-apply]');
  if (!root) return;
  const done = root.querySelector('[data-ap-done]');
  if (done) { done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'center' }); return; }
  const form = root.querySelector('#NcApplyForm');
  if (!form || !form.querySelector('[data-ap-step]')) return;
  form.setAttribute('novalidate', '');
  root.classList.add('is-js');
  const M = root.dataset;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const steps = [...form.querySelectorAll('[data-ap-step]')];
  const dots = [...form.querySelectorAll('[data-ap-dot]')];
  const bar = form.querySelector('[data-ap-bar]');
  const live = form.querySelector('[data-ap-live]');
  let cur = 0;
  const q = (n) => form.querySelector(`[name="contact[${n}]"]`);
  const val = (n) => (form.querySelector(`[name="contact[${n}]"]:checked`) || {}).value || '';
  const vals = (n) => [...form.querySelectorAll(`[name="contact[${n}]"]:checked`)].map((i) => i.value);
  const txt = (n) => ((q(n) || {}).value || '').trim();

  function show(i, focus = true) {
    steps.forEach((s, k) => { s.hidden = k !== i; });
    dots.forEach((d, k) => { d.classList.toggle('is-on', k === i); d.classList.toggle('is-done', k < i); });
    if (bar) bar.style.transform = `scaleX(${(i + 1) / steps.length})`;
    cur = i;
    if (!focus) return;
    const h = steps[i].querySelector('.nc-ap__steph');
    if (h) h.focus({ preventScroll: true });
    const top = form.getBoundingClientRect().top + scrollY - 110;
    if (Math.abs(scrollY - top) > 60) scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  }
  function msg(anchor, text, id) {
    const p = document.createElement('p');
    p.className = 'nc-ap__msg'; p.id = id; p.textContent = text;
    anchor.insertAdjacentElement('afterend', p);
  }
  function clear(scope) {
    scope.querySelectorAll('.nc-ap__msg').forEach((e) => e.remove());
    scope.querySelectorAll('[aria-invalid]').forEach((e) => { e.removeAttribute('aria-invalid'); e.removeAttribute('aria-errormessage'); });
  }
  function validate(step) {
    clear(step);
    let first = null;
    step.querySelectorAll('input.nc-field, textarea.nc-field').forEach((inp, n) => {
      const v = inp.value.trim();
      let m = '';
      if (inp.required && !v) m = M.msgReq;
      else if (v && inp.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) m = M.msgEmail;
      if (!m) return;
      const id = `${inp.id}-err`;
      inp.setAttribute('aria-invalid', 'true'); inp.setAttribute('aria-errormessage', id);
      msg(inp, m, id); first = first || inp;
    });
    step.querySelectorAll('fieldset[data-req]').forEach((fs, n) => {
      if (fs.querySelector('input:checked')) return;
      const id = `ApGrp${cur}-${n}-err`;
      fs.setAttribute('aria-invalid', 'true');
      msg(fs.querySelector('.nc-ap__chips'), M.msgChoose, id);
      first = first || fs.querySelector('input');
    });
    step.querySelectorAll('.nc-ap__check input[required]').forEach((c) => {
      if (c.checked) return;
      c.setAttribute('aria-invalid', 'true');
      msg(c.closest('label'), M.msgReq, 'ApPrivacy-err');
      first = first || c;
    });
    if (first) { first.focus(); if (live) live.textContent = form.querySelector('.nc-ap__msg')?.textContent || ''; return false; }
    return true;
  }
  function score() {
    let s = 0; const notes = [];
    const type = val('Website type'), budget = val('Budget'), time = val('Timeline'), ind = val('Industry');
    if (type) s += 25;
    if (budget === 'Under 600 EUR') { s += 5; notes.push('budget below the Launch package'); }
    else if (budget === 'Not sure yet') { s += 15; notes.push('budget not set'); }
    else if (budget) s += 25;
    if (time === 'Just exploring') { s += 5; notes.push('only exploring'); } else if (time) s += 15;
    if (ind && ind !== 'Other') s += 10; else if (ind) { s += 5; notes.push('industry: other'); }
    if (vals('Goals').length) s += 5;
    if (vals('Features').length) s += 5;
    if (txt('Current website')) s += 5;
    if (txt('Brand files link')) s += 5; else notes.push('no brand files yet');
    if (txt('phone')) s += 5;
    if (type === 'Online store' && /^(Under 600|600 to 1250)/.test(budget)) notes.push('online store with a small budget');
    return [Math.min(100, s), notes.length ? notes.join('; ') : 'no flags'];
  }
  function post(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/vnd.api+json', Accept: 'application/vnd.api+json', revision: '2024-10-15' }, body: JSON.stringify(body) }).catch(() => null);
  }
  function klaviyo(sc) {
    const id = M.kl;
    if (!id) return Promise.resolve();
    const email = txt('email'); const first = txt('name').split(/\s+/)[0];
    const props = { business: txt('Business name'), industry: val('Industry'), website_type: val('Website type'), package: txt('Package'), bundle: txt('Bundle'), budget: val('Budget'), timeline: val('Timeline'), language: M.lang, fit_score: sc, source: 'Website preview application' };
    const base = 'https://a.klaviyo.com/client/';
    const jobs = [post(`${base}events/?company_id=${encodeURIComponent(id)}`, { data: { type: 'event', attributes: {
      properties: props,
      metric: { data: { type: 'metric', attributes: { name: 'Website Preview Application' } } },
      profile: { data: { type: 'profile', attributes: { email, first_name: first, properties: { business_name: props.business, preferred_language: M.lang } } } } } } })];
    if (M.klList && form.querySelector('[data-ap-mkt]')?.checked) {
      jobs.push(post(`${base}subscriptions/?company_id=${encodeURIComponent(id)}`, { data: { type: 'subscription', attributes: {
        profile: { data: { type: 'profile', attributes: { email, subscriptions: { email: { marketing: { consent: 'SUBSCRIBED' } } } } } },
        custom_source: 'Website preview application' }, relationships: { list: { data: { type: 'list', id: M.klList } } } } }));
    }
    return Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, 1800))]);
  }

  form.addEventListener('click', (e) => {
    if (e.target.closest('[data-ap-next]')) { if (validate(steps[cur])) show(cur + 1); }
    else if (e.target.closest('[data-ap-back]')) { clear(steps[cur]); show(cur - 1); }
  });
  form.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.target.tagName === 'TEXTAREA' || e.target.type === 'submit' || cur === steps.length - 1) return;
    e.preventDefault();
    if (validate(steps[cur])) show(cur + 1);
  });
  form.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.max && t.checked) {
      const group = form.querySelectorAll(`[name="${t.name}"]:checked`);
      if (group.length > +t.dataset.max) { t.checked = false; if (live) live.textContent = M.msgMax; }
    }
    const fs = t.closest('fieldset[aria-invalid]');
    if (fs && fs.querySelector('input:checked')) { fs.removeAttribute('aria-invalid'); fs.querySelector('.nc-ap__msg')?.remove(); }
  });
  form.querySelectorAll('input[type="url"]').forEach((u) => u.addEventListener('blur', () => {
    const v = u.value.trim();
    if (v && !/^https?:\/\//i.test(v)) u.value = `https://${v}`;
  }));
  let sending = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;
    if (form.querySelector('[data-ap-hp]')?.value) return;
    for (let i = 0; i < steps.length; i += 1) {
      cur = i;
      if (!validate(steps[i])) { show(i, false); validate(steps[i]); return; }
    }
    cur = steps.length - 1;
    const [sc, notes] = score();
    form.querySelector('[data-ap-score]').value = sc;
    form.querySelector('[data-ap-notes]').value = notes;
    sending = true;
    const btn = form.querySelector('[data-ap-submit]');
    if (btn) { btn.setAttribute('aria-disabled', 'true'); btn.classList.add('is-busy'); }
    await klaviyo(sc);
    HTMLFormElement.prototype.submit.call(form);
  });
  show(0, false);
})();

/* 16.12.2026 Package chosen on a service page: preselect it and send it with the application */
(() => {
  const f = document.getElementById('NcApplyForm');
  if (!f) return;
  if (new URLSearchParams(location.search).get('bundle')) { try { sessionStorage.removeItem('nc-pkg'); } catch (e) {} return; }
  const P = { essentials: ['Essentials', 'Сайт визитка', 'New business website'], launch: ['Launch', 'Стартов сайт', 'New business website'], business: ['Business', 'Фирмен сайт', 'New business website'], premium: ['Premium', 'Премиум сайт', 'Premium or 3D website'], ecommerce: ['E-commerce', 'Онлайн магазин', 'Online store'], signature: ['Signature 3D', 'Интерактивен 3D сайт', 'Premium or 3D website'], redesign: ['Website redesign', 'Редизайн на сайт', 'Website redesign'] };
  let k = new URLSearchParams(location.search).get('package');
  try { if (k && P[k]) sessionStorage.setItem('nc-pkg', k); else k = sessionStorage.getItem('nc-pkg'); } catch (e) {}
  if (!(k && P[k])) return;
  const p = P[k], bg = String(document.documentElement.lang).indexOf('bg') === 0;
  const r = f.querySelector('input[name="contact[Website type]"][value="' + p[2] + '"]');
  if (r && !f.querySelector('input[name="contact[Website type]"]:checked')) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
  let h = f.querySelector('input[name="contact[Package]"]');
  if (!h) { h = document.createElement('input'); h.type = 'hidden'; h.name = 'contact[Package]'; f.appendChild(h); }
  h.value = p[0];
  const n = document.createElement('p'), s = document.createElement('span'), b = document.createElement('button');
  n.className = 'nc-ap__pkg';
  n.setAttribute('role', 'status');
  let pj = {};
  try { pj = JSON.parse((document.getElementById('NcPkgPr') || {}).textContent || '{}'); } catch (e) {}
  s.textContent = (bg ? 'Избрана услуга: ' + p[1] : 'Selected service: ' + p[0]) + (pj[k] ? ', ' + pj[k] : '') + '.';
  b.type = 'button';
  b.className = 'nc-ap__pkgx';
  b.textContent = bg ? 'Премахни' : 'Remove';
  b.addEventListener('click', () => { h.value = ''; try { sessionStorage.removeItem('nc-pkg'); } catch (e) {} n.remove(); });
  n.append(s, ' ', b);
  f.insertBefore(n, f.firstChild);
})();
