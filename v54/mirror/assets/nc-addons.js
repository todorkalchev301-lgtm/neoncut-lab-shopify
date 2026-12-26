/* NEONCUT LAB add-on picker on service and bundle pages.
   The visitor orders only the service, or ticks extras. The lower price comes from automatic discounts in Shopify
   and the free extra is a zero-priced item that stays in the cart only next to its service (see nc-studio.js),
   so the cart and checkout always show the real price. With extras ticked, the service and the extras go to the
   cart together. On a bundle page the Christmas picker (nc-xmas.js) sends them when it is in use. */
(() => {
  const root = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';

  /* Formats cents like the store does, from a sample of 1234567.89 rendered by Liquid. */
  const moneyFmt = (sample) => {
    const m = /1(\D?)234(\D?)567(\D)89/.exec(sample || '');
    if (!m) return (c) => (c / 100).toFixed(2);
    const head = sample.slice(0, m.index);
    const tail = sample.slice(m.index + m[0].length);
    return (c) => {
      const cents = c % 100;
      const whole = String(Math.floor(c / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, m[1]);
      return head + whole + (cents ? m[3] + String(cents).padStart(2, '0') : '') + tail;
    };
  };

  const init = (fs) => {
    const form = fs.closest('form');
    if (!form || fs.dataset.ncReady) return;
    fs.dataset.ncReady = '1';
    const fmt = moneyFmt(fs.dataset.m);
    const items = Array.from(fs.querySelectorAll('input[data-ao-item]'));
    const only = fs.querySelector('[data-ao-only]');
    const add = fs.querySelector('[data-ao-add]');
    const sum = fs.querySelector('[data-ao-sum]');
    const err = fs.querySelector('[data-ao-err]');
    const picked = () => items.filter((i) => i.checked);
    const variant = () => form.querySelector('input[name="nc-variant"]:checked');
    const mainCents = () => {
      const r = variant();
      return Number((r && r.dataset.cents) || fs.dataset.cents || 0);
    };

    const update = () => {
      const p = picked();
      form.classList.toggle('nc-ao-on', p.length > 0);
      const total = p.reduce((s, i) => s + Number(i.dataset.pay || 0), mainCents());
      if (sum) sum.textContent = (p.length ? fs.dataset.sumN : fs.dataset.sum).replace('[total]', fmt(total));
    };

    items.forEach((i) => {
      i.addEventListener('change', () => {
        if (picked().length) add.checked = true;
        else only.checked = true;
        update();
      });
    });
    only.addEventListener('change', () => {
      items.forEach((i) => {
        i.checked = false;
      });
      update();
    });
    add.addEventListener('change', () => {
      if (!picked().length && items[0]) items[0].focus();
      update();
    });
    form.addEventListener('change', (e) => {
      if (e.target.name === 'nc-variant') update();
    });

    /* The ticked extras as cart lines, each marked with the service it was ordered for. */
    form.ncAddonItems = () => {
      const r = variant();
      const label = fs.dataset.for + (r && r.dataset.title ? ', ' + r.dataset.title : '');
      return picked().map((i) => {
        const props = {};
        props[fs.dataset.pFor] = label;
        if (i.dataset.free) props._nc_for = fs.dataset.pid;
        return { id: Number(i.value), quantity: 1, properties: props };
      });
    };

    form.addEventListener('submit', async (e) => {
      const extra = form.ncAddonItems();
      if (!extra.length) return;
      if (form.dataset.ncXmOn && form.querySelector('input[data-xm-opt]:checked')) return;
      e.preventDefault();
      const fd = new FormData(form);
      const props = {};
      fd.forEach((v, k) => {
        const m = /^properties\[(.+)\]$/.exec(k);
        if (m && typeof v === 'string' && v.trim()) props[m[1]] = v.trim();
      });
      const btn = form.querySelector('button[type="submit"]');
      if (btn) {
        btn.disabled = true;
        btn.setAttribute('aria-busy', 'true');
      }
      if (err) err.hidden = true;
      try {
        const r = await fetch(root + 'cart/add.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ items: [{ id: Number(fd.get('id')), quantity: 1, properties: props }].concat(extra) })
        });
        if (!r.ok) throw new Error(String(r.status));
        try {
          localStorage.setItem('nc-ao', '1');
        } catch (x) {}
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
    update();
  };

  document.querySelectorAll('[data-nc-ao]').forEach(init);
})();
