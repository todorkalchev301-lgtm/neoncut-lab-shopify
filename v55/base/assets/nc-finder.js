/* NEONCUT LAB service finder.
   Ranks the services on the board by how many of the visitor's answers point to each one.
   Ties go to the service that matches question 1 (the main need), then to the order set in the theme editor.
   It all runs in the browser: answers are not sent anywhere or stored. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';
  const SHOW = 4;

  const init = (root) => {
    if (!root || root.dataset.ncReady) return;
    const list = root.querySelector('[data-fd-rows]');
    if (!list) return;
    root.dataset.ncReady = '1';
    const rows = Array.from(list.querySelectorAll('.nc-fd__row'));
    const inputs = Array.from(root.querySelectorAll('input[type="radio"]'));
    const groups = new Set(inputs.map((i) => i.name)).size;
    const board = root.querySelector('[data-fd-board]');
    const empty = root.querySelector('[data-fd-empty]');
    const more = root.querySelector('[data-fd-more]');
    const reset = root.querySelector('[data-fd-reset]');
    const live = root.querySelector('[data-fd-live]');
    const matchText = root.dataset.match || '[n] / [total]';
    const bestText = root.dataset.best || '';
    const say = (n, total) => matchText.replace('[n]', n).replace('[total]', total);
    let expanded = false;
    let scrolled = false;

    rows.forEach((row, i) => {
      row.dataset.order = String(i);
      row.hidden = true;
    });
    root.classList.add('is-ready');

    const render = () => {
      const picked = inputs.filter((i) => i.checked);
      const total = picked.length;
      const before = new Map(rows.map((r) => [r, r.hidden ? null : r.getBoundingClientRect().top]));

      rows.forEach((row) => {
        let n = 0;
        let main = 0;
        picked.forEach((input) => {
          const handles = (input.dataset.products || '').trim().split(/\s+/);
          if (handles.indexOf(row.dataset.handle) !== -1) {
            n += 1;
            if (input.dataset.group === '1') main = 1;
          }
        });
        row.ncN = n;
        row.ncMain = main;
      });

      const ranked = rows.slice().sort((a, b) => b.ncN - a.ncN || b.ncMain - a.ncMain || a.dataset.order - b.dataset.order);
      const shown = ranked.filter((r) => r.ncN > 0);
      ranked.forEach((r) => list.appendChild(r));

      rows.forEach((row) => {
        row.classList.remove('is-best');
        const count = row.querySelector('[data-fd-count]');
        if (count) count.textContent = say(row.ncN, total);
        if (before.get(row) === null) row.style.setProperty('--p', 0);
        row.hidden = true;
      });
      shown.forEach((row, i) => {
        row.hidden = !expanded && i >= SHOW;
      });
      if (shown[0]) shown[0].classList.add('is-best');

      if (empty) empty.hidden = total > 0;
      if (reset) reset.hidden = total === 0;
      if (more) more.hidden = expanded || shown.length <= SHOW;
      if (live) live.textContent = shown[0] ? `${bestText}: ${shown[0].dataset.title}. ${say(shown[0].ncN, total)}.` : '';

      rows.forEach((row) => {
        if (row.hidden) return;
        const from = before.get(row);
        const to = row.getBoundingClientRect().top;
        if (reduce) return;
        if (from === null || from === undefined) {
          row.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
        } else if (Math.abs(from - to) > 1) {
          row.animate([{ transform: `translateY(${from - to}px)` }, { transform: 'none' }], { duration: 480, easing: EASE });
        }
      });
      requestAnimationFrame(() => {
        rows.forEach((row) => row.style.setProperty('--p', total ? Math.round((row.ncN / total) * 100) : 0));
      });

      if (board && total === groups && !scrolled) {
        scrolled = true;
        if (board.getBoundingClientRect().top > window.innerHeight * 0.75) {
          board.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }
      }
    };

    inputs.forEach((input) => input.addEventListener('change', render));
    if (more) {
      more.addEventListener('click', () => {
        expanded = true;
        render();
      });
    }
    if (reset) {
      reset.addEventListener('click', () => {
        inputs.forEach((i) => {
          i.checked = false;
        });
        expanded = false;
        scrolled = false;
        render();
        if (inputs[0]) inputs[0].focus();
      });
    }
  };

  const boot = (scope) => (scope || document).querySelectorAll('[data-nc-finder]').forEach(init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => boot());
  else boot();
  document.addEventListener('shopify:section:load', (e) => boot(e.target));
})();
