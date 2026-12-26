/* NEONCUT LAB bundle breakdown.
   Shows the lines for the option picked on the product page and the design chosen in the switch
   (Classic or 3D live). After the quiz (?nc_q=1) the offer is marked as picked for the visitor. */
(() => {
  const init = (root) => {
    if (root.dataset.ncReady) return;
    root.dataset.ncReady = '1';
    const mode = root.dataset.mode;
    const sets = Array.from(root.querySelectorAll('[data-bo-set]'));
    const form = document.querySelector('form[data-nc-buy]');
    const q = new URLSearchParams(window.location.search);
    let d = root.dataset.d || '0';
    if (mode !== 'inside' && q.get('nc_d') === '3d') d = '1';

    const mainIndex = () => {
      if (root.dataset.mi !== undefined) return root.dataset.mi;
      const radios = form ? Array.from(form.querySelectorAll('input[name="nc-variant"]')) : [];
      const i = radios.findIndex((r) => r.checked);
      return String(i < 0 ? 0 : i);
    };

    const show = () => {
      let pick = null;
      if (mode === 'inside') {
        const r = form && form.querySelector('input[name="nc-variant"]:checked');
        const idInput = form && form.querySelector('input[name="id"]');
        const id = r ? r.value : idInput ? idInput.value : '';
        pick = sets.find((s) => s.dataset.variant === id);
      } else {
        const mi = mainIndex();
        pick = sets.find((s) => s.dataset.mi === mi && s.dataset.d3 === d) || sets.find((s) => s.dataset.d3 === d);
      }
      pick = pick || sets[0];
      sets.forEach((s) => {
        s.hidden = s !== pick;
      });
    };

    root.querySelectorAll('input[data-bo-design]').forEach((r) => {
      r.checked = r.value === d;
      r.addEventListener('change', () => {
        if (!r.checked) return;
        d = r.value;
        show();
      });
    });
    if (form) {
      form.addEventListener('change', (e) => {
        if (e.target && e.target.name === 'nc-variant') show();
      });
    }
    if (mode === 'upsell' && q.get('nc_q') === '1') {
      root.classList.add('is-picked');
      const badge = root.querySelector('[data-bo-pick]');
      if (badge) badge.hidden = false;
    }
    show();
  };

  const boot = () => document.querySelectorAll('[data-nc-bo]').forEach(init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('shopify:section:load', boot);
})();
