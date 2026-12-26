/* NEONCUT LAB private preview: device switch, feedback dialog, Klaviyo feedback event. */
(() => {
  const root = document.querySelector('[data-ncp]');
  if (!root) return;
  const views = root.querySelectorAll('[data-view]');
  views.forEach((b) => b.addEventListener('click', () => {
    const phone = b.dataset.view === 'phone';
    root.classList.toggle('is-phone', phone);
    views.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const f = root.querySelector('[data-frame]');
    if (f) f.scrollTop = 0;
  }));
  const demo = root.querySelector('[data-demo-form]');
  if (demo) demo.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = demo.querySelector('[data-demo-note]');
    if (n) n.textContent = document.documentElement.lang === 'bg' ? 'Това е концепция, затова формата още не изпраща съобщения.' : 'This is a concept, so the form does not send messages yet.';
  });
  const fb = root.querySelector('[data-fb]');
  if (!fb) return;
  const dlg = document.createElement('dialog');
  dlg.className = 'ncp-dlg';
  dlg.setAttribute('aria-labelledby', 'ncp-fb-h');
  fb.parentNode.insertBefore(dlg, fb);
  dlg.appendChild(fb);
  root.classList.add('is-js');
  const form = fb.querySelector('form');
  const title = fb.querySelector('[data-fb-title]');
  const msgLabel = fb.querySelector('[data-msg-label]');
  const msg = fb.querySelector('#NcpMsg');
  const base = msgLabel ? msgLabel.textContent : '';
  let opener = null;
  function setAct(act, heading) {
    dlg.classList.toggle('show-acts', act === 'menu');
    if (act === 'menu') act = 'like';
    const r = fb.querySelector(`input[data-act="${act}"]`);
    if (r) r.checked = true;
    if (title && heading) title.textContent = heading;
    fb.querySelectorAll('[data-only]').forEach((el) => { el.hidden = el.dataset.only !== act; });
    const need = act === 'changes';
    if (msg) msg.required = need;
    if (msgLabel) msgLabel.textContent = need ? base.replace(/\s*\(.*\)\s*$/, '') : base;
  }
  function show() { if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', ''); }
  function open(act, heading) {
    setAct(act, heading);
    show();
    const first = fb.querySelector('[data-only]:not([hidden]) select, [data-only]:not([hidden]) input, #NcpMsg');
    if (first) first.focus();
  }
  function close() { if (dlg.open) dlg.close(); if (opener) opener.focus(); }
  root.querySelectorAll('.ncp-dock [data-act]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault(); opener = a; open(a.dataset.act, a.dataset.title);
  }));
  fb.addEventListener('change', (e) => { if (e.target.matches('input[data-act]')) { const keep = dlg.classList.contains('show-acts'); setAct(e.target.dataset.act); dlg.classList.toggle('show-acts', keep); } });
  fb.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  let sending = false;
  if (form) form.addEventListener('submit', async (e) => {
    if (!form.querySelector('#NcpEmail') || !form.checkValidity()) return;
    e.preventDefault();
    if (sending) return;
    sending = true;
    const kl = root.dataset.kl;
    const email = form.querySelector('#NcpEmail').value.trim();
    const act = (form.querySelector('input[name="contact[Action]"]:checked') || {}).value || '';
    if (kl && email) {
      const body = { data: { type: 'event', attributes: {
        properties: { action: act, preview: root.dataset.ref, business: root.dataset.biz, package: (form.querySelector('#NcpPkg') || {}).value || '' },
        metric: { data: { type: 'metric', attributes: { name: 'Website Preview Feedback' } } },
        profile: { data: { type: 'profile', attributes: { email } } } } } };
      await Promise.race([
        fetch(`https://a.klaviyo.com/client/events/?company_id=${encodeURIComponent(kl)}`, { method: 'POST', headers: { 'Content-Type': 'application/vnd.api+json', Accept: 'application/vnd.api+json', revision: '2024-10-15' }, body: JSON.stringify(body) }).catch(() => null),
        new Promise((r) => setTimeout(r, 1800))]);
    }
    HTMLFormElement.prototype.submit.call(form);
  });
  const ok = fb.querySelector('[data-ok]');
  if (ok) { show(); ok.focus(); } else setAct('like');
})();
