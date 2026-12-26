/* NEONCUT LAB Christmas extras for the website bundles, until 31 December 2026 (Sofia time).
   Bundle page: one paid extra unlocks one gift, both extras unlock three, and the bundle and the extra go to the cart together.
   Cart: an extra stays only next to a website bundle and only until the offer ends. */
(() => {
  const boot = document.getElementById('NcXmBoot');
  if (!boot) return;
  const END = Number(boot.dataset.end) * 1000;
  const XH = boot.dataset.handle;
  const FLAG = 'nc-xm';
  const root = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
  const over = () => Date.now() >= END;
  const store = (s, k, v) => {
    try {
      if (v === undefined) return s.getItem(k);
      if (v === null) s.removeItem(k);
      else s.setItem(k, v);
    } catch (x) {}
    return null;
  };

  const toast = (text) => {
    if (!text) return;
    const t = document.createElement('div');
    t.className = 'nc-xm-toast';
    t.setAttribute('role', 'status');
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 7000);
  };

  if (over()) document.querySelectorAll('[data-nc-xm-end]').forEach((el) => { el.hidden = true; });

  const initForm = (fs) => {
    const form = fs.closest('form');
    if (!form || over()) return;
    form.dataset.ncXmOn = '1';
    const opts = Array.from(fs.querySelectorAll('input[data-xm-opt]'));
    const gifts = Array.from(fs.querySelectorAll('[data-g]'));
    const msg = fs.querySelector('[data-xm-msg]');
    const err = fs.querySelector('[data-xm-err]');
    const btn = form.querySelector('button[type="submit"]');
    const label = btn ? btn.innerHTML : '';
    let prev = 0;
    const picked = () => opts.filter((o) => o.checked).map((o) => o.value);

    const update = () => {
      const n = picked().length;
      fs.dataset.n = String(n);
      gifts.forEach((li) => {
        const on = n === 2 || (n === 1 && li.dataset.g === '1');
        if (on && n > prev && !li.classList.contains('is-on')) {
          li.classList.add('is-pop');
          setTimeout(() => li.classList.remove('is-pop'), 700);
        }
        li.classList.toggle('is-on', on);
      });
      if (msg) msg.textContent = msg.dataset['m' + n] || '';
      if (btn) btn.innerHTML = n ? fs.dataset.btn + ' <span aria-hidden="true">→</span>' : label;
      prev = n;
    };
    opts.forEach((o) => o.addEventListener('change', update));
    update();

    form.addEventListener('submit', async (e) => {
      const sel = picked();
      if (!sel.length || over()) return;
      e.preventDefault();
      const fd = new FormData(form);
      const props = {};
      fd.forEach((v, k) => {
        const m = /^properties\[(.+)\]$/.exec(k);
        if (m && typeof v === 'string' && v.trim()) props[m[1]] = v.trim();
      });
      const key = sel.length === 2 ? 'ab' : sel[0];
      const radio = form.querySelector('input[name="nc-variant"]:checked');
      const xprops = {};
      xprops[fs.dataset.pFor] = fs.dataset.bundle + (radio && radio.dataset.title ? ', ' + radio.dataset.title : '');
      xprops[fs.dataset.pGifts] = sel.length === 2 ? fs.dataset.gift3 : fs.dataset.gift1;
      const items = [
        { id: Number(fd.get('id')), quantity: 1, properties: props },
        { id: Number(fs.dataset[key]), quantity: 1, properties: xprops }
      ].concat(form.ncAddonItems ? form.ncAddonItems() : []);
      if (btn) {
        btn.disabled = true;
        btn.setAttribute('aria-busy', 'true');
      }
      if (err) err.hidden = true;
      try {
        const r = await fetch(root + 'cart/add.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ items })
        });
        if (!r.ok) throw new Error(String(r.status));
        store(localStorage, FLAG, '1');
        window.location.href = root + 'cart';
      } catch (x) {
        if (btn) {
          btn.disabled = false;
          btn.removeAttribute('aria-busy');
        }
        if (err) {
          err.textContent = fs.dataset.err;
          err.hidden = false;
        }
      }
    });
  };
  document.querySelectorAll('[data-nc-xm]').forEach(initForm);

  let busy = false;
  const guard = async () => {
    if (busy) return;
    busy = true;
    try {
      const res = await fetch(root + 'cart.js', { headers: { Accept: 'application/json' }, cache: 'no-store' });
      const cart = await res.json();
      const extras = cart.items.filter((i) => i.handle === XH);
      if (!extras.length) {
        store(localStorage, FLAG, null);
        return;
      }
      let left = over() ? 0 : cart.items.filter((i) => /^bundle-/.test(i.handle)).reduce((s, i) => s + i.quantity, 0);
      const updates = {};
      let changed = false;
      extras.forEach((i) => {
        const q = Math.min(i.quantity, left);
        left -= q;
        if (q !== i.quantity) {
          updates[i.key] = q;
          changed = true;
        }
      });
      if (!changed) return;
      const r = await fetch(root + 'cart/update.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ updates })
      });
      if (!r.ok) return;
      store(sessionStorage, FLAG, '1');
      window.location.reload();
    } catch (x) {
    } finally {
      busy = false;
    }
  };

  if (store(sessionStorage, FLAG)) {
    store(sessionStorage, FLAG, null);
    toast(boot.dataset.removed);
  }
  if (store(localStorage, FLAG) || /\/cart\/?$/.test(window.location.pathname)) guard();
  document.addEventListener('cart:update', () => setTimeout(guard, 400));
})();
