(function () {
  if (window.ncShow) return; window.ncShow = 1; var D = document, all = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  function init(root) {
    all('[data-nw-tabs]', root).forEach(function (w) {
      if (w.dataset.on) return; w.dataset.on = 1; var t = all('[role=tab]', w);
      function pick(b, f) { t.forEach(function (x) { var on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; D.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); if (f) b.focus(); }
      t.forEach(function (b, i) { b.addEventListener('click', function () { pick(b); }); b.addEventListener('keydown', function (e) { var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], n = e.key === 'Home' ? 0 : e.key === 'End' ? t.length - 1 : k ? (i + k + t.length) % t.length : -1; if (n > -1) { e.preventDefault(); pick(t[n], 1); } }); });
    });
    all('[data-nw-filter]', root).forEach(function (w) {
      if (w.dataset.on) return; w.dataset.on = 1; var box = w.parentNode, it = all('[data-nw-item]', box), out = box.querySelector('[data-nw-count]'), b = all('button', w), keys = b.map(function (x) { return x.dataset.f; });
      function set(k, user) { var n = 0; b.forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.f === k); }); it.forEach(function (x) { var on = k === 'all' || x.dataset.nwItem.split(' ').indexOf(k) > -1; x.hidden = !on; n += on; }); out.textContent = n === 1 ? out.dataset.one : out.dataset.many.replace('#', n); if (user) history.replaceState(null, '', k === 'all' ? location.pathname + location.search : '#' + k); }
      b.forEach(function (x) { x.addEventListener('click', function () { set(x.dataset.f, 1); }); });
      function fromHash() { var h = location.hash.slice(1); if (keys.indexOf(h) > -1) set(h); } fromHash(); addEventListener('hashchange', fromHash);
    });
    all('[data-nw-launch]', root).forEach(function (w) {
      if (w.dataset.on) return; w.dataset.on = 1; var b = all('.nw-fil button', w), out = w.querySelector('[data-out]'), v = w.querySelector('.nw-mini');
      b.forEach(function (x) { x.addEventListener('click', function () { b.forEach(function (y) { y.setAttribute('aria-pressed', y === x); }); all('[data-p]', w).forEach(function (p) { p.hidden = p.dataset.p !== x.dataset.f; }); v.scrollTop = 0; out.textContent = ''; }); });
      all('[data-say]', w).forEach(function (x) { x.addEventListener('click', function () { out.textContent = x.dataset.say; }); });
    });
    all('[data-nw-ba]', root).forEach(function (w) { if (w.dataset.on) return; w.dataset.on = 1; w.querySelector('input').addEventListener('input', function () { w.style.setProperty('--x', this.value + '%'); }); });
    all('[data-nw-edit]', root).forEach(function (w) {
      if (w.dataset.on) return; w.dataset.on = 1; var out = w.parentNode.querySelector('[data-out]');
      all('[data-e]', w).forEach(function (x) { x.addEventListener('click', function () {
        var on = x.getAttribute('aria-pressed') !== 'true', q = w.querySelector('[data-q="' + x.dataset.e + '"]'), img = q.tagName === 'IMG'; x.setAttribute('aria-pressed', on);
        if (q.dataset.to) { if (!q.dataset.from) q.dataset.from = img ? q.getAttribute('src') : q.textContent; if (img) q.src = on ? q.dataset.to : q.dataset.from; else q.textContent = on ? q.dataset.to : q.dataset.from; } else q.hidden = !on;
        q.classList.remove('is-new'); void q.offsetWidth; if (on) { q.classList.add('is-new'); var r = q.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 90) q.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } out.textContent = (on ? out.dataset.done : out.dataset.undo) + x.querySelector('b').textContent;
      }); });
    });
  }
  init(D); D.addEventListener('shopify:section:load', function (e) { init(e.target); });
})();
