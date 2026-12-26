(function () {
  if (window.ncShow) return; window.ncShow = 1; var D = document, all = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  function init(root) {
    all('[data-nw-tabs]', root).forEach(function (w) {
      if (w.dataset.on) return; w.dataset.on = 1; var t = all('[role=tab]', w);
      function pick(b, f) { t.forEach(function (x) { var on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; D.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); if (f) b.focus(); }
      t.forEach(function (b, i) { b.addEventListener('click', function () { pick(b); }); b.addEventListener('keydown', function (e) { var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], n = e.key === 'Home' ? 0 : e.key === 'End' ? t.length - 1 : k ? (i + k + t.length) % t.length : -1; if (n > -1) { e.preventDefault(); pick(t[n], 1); } }); });
    });
    all('[data-nw-filter]', root).forEach(function (w) {
      if (w.dataset.on) return; w.dataset.on = 1; var it = all('[data-nw-item]', w.parentNode), out = w.querySelector('[data-nw-count]'), s = all('select', w), x = w.querySelector('[data-nw-all]');
      function set(user) { var v = s.map(function (e) { return e.value; }).filter(Boolean), n = 0; it.forEach(function (e) { var t = e.dataset.nwItem.split(' '), on = v.every(function (k) { return t.indexOf(k) > -1; }); e.hidden = !on; n += on; }); out.textContent = n === 1 ? out.dataset.one : n ? out.dataset.many.replace('#', n) : out.dataset.none; x.hidden = !v.length; if (user) { var u = new URL(location); s.forEach(function (e) { if (e.value) u.searchParams.set(e.dataset.nwF, e.value); else u.searchParams.delete(e.dataset.nwF); }); u.hash = ''; history.replaceState(null, '', u); } }
      s.forEach(function (e) { e.addEventListener('change', function () { set(1); }); });
      x.addEventListener('click', function () { s.forEach(function (e) { e.value = ''; }); set(1); s[0].focus(); });
      function start() { var q = new URLSearchParams(location.search), h = { business: 'business', shop: 'ecommerce', three: 'signature', booking: 'premium' }[location.hash.slice(1)]; s.forEach(function (e) { var v = q.get(e.dataset.nwF); if (e.dataset.nwF === 'sv' && h) v = h; if (v && all('option', e).some(function (o) { return o.value === v; })) e.value = v; }); set(); } start(); addEventListener('hashchange', start);
    });
  }
  init(D); D.addEventListener('shopify:section:load', function (e) { init(e.target); });
})();
