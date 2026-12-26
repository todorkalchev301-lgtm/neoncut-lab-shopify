/* NEONCUT LAB: website blueprint request. Steps, inline validation, notes for the team, Klaviyo event. */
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
  function notes() {
    const n = [];
    if (val('Website type').startsWith('Not sure')) n.push('needs a recommendation');
    if (val('Budget') === 'Under 400 EUR') n.push('budget below the Launch package');
    if (val('Website type') === 'Online store' && /^(Under 400|400 to 700|700 to 1400)/.test(val('Budget'))) n.push('online store with a small budget');
    if (!txt('Current problems') && !txt('body')) n.push('no description, ask by email');
    return n.length ? n.join('; ') : 'none';
  }
  function post(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/vnd.api+json', Accept: 'application/vnd.api+json', revision: '2024-10-15' }, body: JSON.stringify(body) }).catch(() => null);
  }
  function klaviyo() {
    const id = M.kl;
    if (!id) return Promise.resolve();
    const email = txt('email'); const first = txt('name').split(/\s+/)[0];
    const props = { business: txt('Business name'), industry: val('Industry'), website_type: val('Website type'), package: txt('Package'), bundle: txt('Bundle'), demo: txt('Inspired by'), budget: val('Budget'), currency: val('Preferred currency'), timeline: val('Timeline'), language: M.lang, source: 'Website blueprint request' };
    const base = 'https://a.klaviyo.com/client/';
    const jobs = [post(`${base}events/?company_id=${encodeURIComponent(id)}`, { data: { type: 'event', attributes: {
      properties: props,
      metric: { data: { type: 'metric', attributes: { name: 'Website Blueprint Request' } } },
      profile: { data: { type: 'profile', attributes: { email, first_name: first, properties: { business_name: props.business, preferred_language: M.lang } } } } } } })];
    if (M.klList && form.querySelector('[data-ap-mkt]')?.checked) {
      jobs.push(post(`${base}subscriptions/?company_id=${encodeURIComponent(id)}`, { data: { type: 'subscription', attributes: {
        profile: { data: { type: 'profile', attributes: { email, subscriptions: { email: { marketing: { consent: 'SUBSCRIBED' } } } } } },
        custom_source: 'Website blueprint request' }, relationships: { list: { data: { type: 'list', id: M.klList } } } } }));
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
    if (t.name === 'contact[Website type]') unsure();
    const fs = t.closest('fieldset[aria-invalid]');
    if (fs && fs.querySelector('input:checked')) { fs.removeAttribute('aria-invalid'); fs.querySelector('.nc-ap__msg')?.remove(); }
  });
  form.querySelectorAll('input[type="url"]').forEach((u) => u.addEventListener('blur', () => {
    const v = u.value.trim();
    if (v && !/^https?:\/\//i.test(v)) u.value = `https://${v}`;
  }));
  const goals = form.querySelector('[data-ap-goals]'), note = form.querySelector('[data-ap-unsure]');
  function unsure() {
    const u = val('Website type').startsWith('Not sure');
    if (goals) { goals.toggleAttribute('data-req', !u); if (u) clear(goals); }
    if (note) note.hidden = !u;
  }
  unsure();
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
    form.querySelector('[data-ap-notes]').value = notes();
    sending = true;
    const btn = form.querySelector('[data-ap-submit]');
    if (btn) { btn.setAttribute('aria-disabled', 'true'); btn.classList.add('is-busy'); }
    await klaviyo();
    HTMLFormElement.prototype.submit.call(form);
  });
  show(0, false);
})();


/* Keep what the visitor already chose: package or service, demo, industry. The bundle is kept by nc-bundle-pick. */
(() => {
  const f = document.getElementById('NcApplyForm');
  if (!f || !f.querySelector('[data-ap-step]')) return;
  const q = new URLSearchParams(location.search), bg = document.documentElement.lang.startsWith('bg');
  const pick = (n, v) => { const r = f.querySelector(`input[name="contact[${n}]"][value="${v}"]`); if (r && !f.querySelector(`input[name="contact[${n}]"]:checked`)) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } };
  const hid = (n, v) => { const h = document.createElement('input'); h.type = 'hidden'; h.name = `contact[${n}]`; h.value = v; f.appendChild(h); return h; };
  const say = (t) => { const p = document.createElement('p'); p.className = 'nc-ap__from'; p.setAttribute('role', 'status'); p.append(t); f.insertBefore(p, f.firstChild); return p; };
  const NB = 'New business website', P = { essentials: ['Essentials', 'Сайт визитка', NB], launch: ['Launch', 'Стартов сайт', NB], business: ['Business', 'Фирмен сайт', NB], premium: ['Premium', 'Премиум сайт', 'Premium or 3D website'], ecommerce: ['E-commerce', 'Онлайн магазин', 'Online store'], signature: ['Signature 3D', 'Интерактивен 3D сайт', 'Premium or 3D website'], redesign: ['Website redesign', 'Редизайн на сайт', 'Website redesign'], care: ['Monthly maintenance', 'Месечна поддръжка', 'Improve or maintain a website'], editing: ['Website editing and optimisation', 'Редакция и оптимизация', 'Improve or maintain a website'], custom: ['Custom development', 'Персонализирана изработка', 'Custom web application'] };
  const I = { automotive: 'Automotive', shop: 'Shop or e-commerce', hotel: 'Hotel or guesthouse', realestate: 'Real estate', beauty: 'Beauty and wellness', construction: 'Construction', cafe: 'Restaurant or cafe', services: 'Professional services' };
  const N = { torq: 'TORQ', aurel: 'AUREL', solvara: 'SOLVARA', estora: 'ESTORA', elorisse: 'ÉLORISSE', vertex: 'VERTEX', origin: 'ORIGIN', revive: 'REVIVE', care: 'CARE CENTER', optimize: 'OPTIMIZE', nexora: 'NEXORA' };
  if (I[q.get('industry')]) pick('Industry', I[q.get('industry')]);
  let k = q.get('package');
  if (q.get('bundle')) { try { sessionStorage.removeItem('nc-pkg'); } catch (e) {} } else {
    try { if (P[k]) sessionStorage.setItem('nc-pkg', k); else k = sessionStorage.getItem('nc-pkg'); } catch (e) {}
    if (P[k]) {
      const p = P[k], h = hid('Package', p[0]); pick('Website type', p[2]);
      let pj = {}; try { pj = JSON.parse((document.getElementById('NcPkgPr') || {}).textContent || '{}'); } catch (e) {}
      const n = say((bg ? 'Избрана услуга: ' + p[1] : 'Selected service: ' + p[0]) + (pj[k] ? ', ' + pj[k] : '') + '. '), b = document.createElement('button');
      n.classList.add('nc-ap__pkg'); b.type = 'button'; b.className = 'nc-ap__pkgx'; b.textContent = bg ? 'Премахни' : 'Remove';
      b.addEventListener('click', () => { h.value = ''; try { sessionStorage.removeItem('nc-pkg'); } catch (e) {} n.remove(); }); n.append(b);
    }
  }
  const d = (q.get('demo') || '').toLowerCase();
  if (N[d]) { hid('Inspired by', N[d] + ' demo'); say(bg ? 'Харесали сте примера ' + N[d] + '. Вашият сайт ще има собствен дизайн.' : 'You liked the ' + N[d] + ' example. Your website gets its own design.').setAttribute('data-from', d); }
})();
