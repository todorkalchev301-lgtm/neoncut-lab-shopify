(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Videos play only while on screen, never with reduced motion. */
  function videos(root) {
    var vids = root.querySelectorAll('.nc-work__video');
    if (!vids.length || reduce || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !v.closest('[hidden]')) {
          if (v.preload === 'none') v.preload = 'auto';
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.35 });
    Array.prototype.forEach.call(vids, function (v) { v.muted = true; io.observe(v); });
  }

  function filters(root) {
    var items = Array.prototype.slice.call(root.querySelectorAll('[data-item]'));
    var count = root.querySelector('[data-count]');
    var empty = root.querySelector('[data-empty]');
    var bar = root.querySelector('[data-filters]');
    if (!bar) return;
    function val(group) {
      var r = bar.querySelector('input[data-group="' + group + '"]:checked');
      return r ? r.value : '';
    }
    function apply(announce) {
      var ind = val('industry');
      var type = val('type');
      var shown = 0;
      items.forEach(function (li) {
        var ok = (!ind || li.getAttribute('data-industry').indexOf(' ' + ind + ' ') > -1) &&
                 (!type || li.getAttribute('data-type').indexOf(' ' + type + ' ') > -1);
        li.hidden = !ok;
        if (ok) shown++;
        var v = li.querySelector('video');
        if (v && !ok) v.pause();
      });
      if (empty) empty.hidden = shown > 0;
      if (count) {
        count.textContent = (count.getAttribute('data-template') || '')
          .replace('[n]', shown).replace('[t]', count.getAttribute('data-total'));
      }
      if (announce) {
        try {
          var u = new URL(window.location.href);
          if (ind) u.searchParams.set('industry', ind); else u.searchParams.delete('industry');
          if (type) u.searchParams.set('type', type); else u.searchParams.delete('type');
          window.history.replaceState(null, '', u.toString());
        } catch (e) { /* ignore */ }
      }
    }
    bar.addEventListener('change', function () { apply(true); });
    try {
      var q = new URLSearchParams(window.location.search);
      ['industry', 'type'].forEach(function (g) {
        var want = q.get(g);
        if (!want) return;
        var r = bar.querySelector('input[data-group="' + g + '"][value="' + want.replace(/[^a-z0-9-]/gi, '') + '"]');
        if (r) r.checked = true;
      });
    } catch (e) { /* ignore */ }
    apply(false);
  }

  function compare(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-ba]'), function (stage) {
      if (stage.__ncBa) return;
      stage.__ncBa = true;
      var r = stage.querySelector('.nc-ba__range');
      if (!r) return;
      var set = function () { stage.style.setProperty('--pos', r.value + '%'); };
      r.addEventListener('input', set);
      set();
    });
  }

  function boot(scope) {
    var s = scope || document;
    Array.prototype.forEach.call(s.querySelectorAll('[data-nc-work]'), function (root) {
      if (root.__ncWork) return;
      root.__ncWork = true;
      filters(root);
      videos(root);
    });
    compare(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(); });
  else boot();
  document.addEventListener('shopify:section:load', function (e) { boot(e.target); });
})();
