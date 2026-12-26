(() => {
  /* Product page: variant cards update the price and the variant id */
  document.querySelectorAll('[data-nc-buy]').forEach((form) => {
    const id = form.querySelector('input[name="id"]');
    const price = document.querySelector(form.dataset.priceTarget);
    const label = document.querySelector(form.dataset.labelTarget);
    const was = form.dataset.wasTarget ? document.querySelector(form.dataset.wasTarget) : null;
    const save = form.dataset.saveTarget ? document.querySelector(form.dataset.saveTarget) : null;
    form.addEventListener('change', (e) => {
      const r = e.target;
      if (r.name !== 'nc-variant') return;
      id.value = r.value;
      if (price) price.textContent = r.dataset.price;
      if (label) label.textContent = r.dataset.title;
      if (was) { was.textContent = r.dataset.was || ''; was.parentElement.hidden = !r.dataset.was; }
      if (save) { save.textContent = r.dataset.save || ''; save.hidden = !r.dataset.save; }
      const url = new URL(window.location.href);
      url.searchParams.set('variant', r.value);
      window.history.replaceState({}, '', url);
    });
  });
})();

/* Free extras from the add-on picker stay in the cart only next to the service they came with,
   one for each unit of that service. */
(() => {
  const FREE = 'free-with-service';
  const FLAG = 'nc-ao';
  const root = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
  const flag = (v) => {
    try {
      if (v === undefined) return localStorage.getItem(FLAG);
      if (v === null) localStorage.removeItem(FLAG);
    } catch (x) {}
    return null;
  };
  let busy = false;
  const guard = async () => {
    if (busy) return;
    busy = true;
    try {
      const res = await fetch(root + 'cart.js', { headers: { Accept: 'application/json' }, cache: 'no-store' });
      const cart = await res.json();
      const free = cart.items.filter((i) => i.handle === FREE);
      if (!free.length) {
        flag(null);
        return;
      }
      const left = {};
      cart.items.forEach((i) => {
        if (i.handle !== FREE) left[i.product_id] = (left[i.product_id] || 0) + i.quantity;
      });
      const updates = {};
      let changed = false;
      free.forEach((i) => {
        const pid = (i.properties && i.properties._nc_for) || '';
        const q = Math.min(i.quantity, left[pid] || 0);
        if (pid) left[pid] = (left[pid] || 0) - q;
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
      if (r.ok) window.location.reload();
    } catch (x) {
    } finally {
      busy = false;
    }
  };
  if (flag() || /\/cart\/?$/.test(window.location.pathname)) guard();
  document.addEventListener('cart:update', () => setTimeout(guard, 400));
})();

/* Speed: the Shop sign-in button pulls in about 20 scripts. It goes in only when the account menu is about to open, or once the page is idle. */
(() => {
  const tpls = () => document.querySelectorAll('template[data-nc-shop-login]');
  if (!tpls().length) return;
  let done = false;
  const mount = () => {
    if (done) return;
    done = true;
    tpls().forEach((t) => {
      const frag = t.content.cloneNode(true);
      const b = frag.querySelector('shop-login-button');
      if (b) {
        b.setAttribute('full-width', 'true');
        b.setAttribute('persist-after-sign-in', 'true');
        b.setAttribute('analytics-context', 'loginWithShopSelfServe');
        b.setAttribute('flow-version', 'account-actions-popover');
        b.setAttribute('return-uri', window.location.href);
        b.addEventListener('completed', () => window.location.reload());
      }
      t.replaceWith(frag);
    });
  };
  const near = (e) => {
    const el = e.target;
    if (el && el.closest && el.closest('.account-button, .account-actions')) mount();
  };
  ['pointerover', 'focusin', 'touchstart'].forEach((ev) => document.addEventListener(ev, near, { passive: true, capture: true }));
  const idle = () => (window.requestIdleCallback ? window.requestIdleCallback(mount, { timeout: 4000 }) : setTimeout(mount, 1500));
  if (document.readyState === 'complete') setTimeout(idle, 4000);
  else window.addEventListener('load', () => setTimeout(idle, 4000), { once: true });
})();
