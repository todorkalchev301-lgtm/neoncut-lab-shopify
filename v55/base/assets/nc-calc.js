(function () {
  'use strict';

  /* Build a formatter from a sample of the store's own money format, so totals
     look exactly like the prices Shopify prints (symbol, separators, decimals). */
  function moneyFormatter(sample) {
    var s = String(sample || '').replace(/ /g, ' ');
    var a = s.search(/\d/);
    var tail = s.match(/\d\D*$/);
    if (a < 0 || !tail) return function (c) { return (c / 100).toFixed(2); };
    var b = s.length - tail[0].length;
    var prefix = s.slice(0, a);
    var suffix = s.slice(b + 1);
    var core = s.slice(a, b + 1);
    var groups = core.split(/\D+/);
    var seps = core.match(/\D+/g) || [];
    var hasDec = groups.length > 1 && groups[groups.length - 1].length === 2;
    var dec = hasDec ? seps[seps.length - 1] : '';
    var thou = seps.length > (hasDec ? 1 : 0) ? seps[0] : '';
    return function (cents) {
      cents = Math.max(0, Math.round(cents));
      var units = hasDec ? Math.floor(cents / 100) : Math.round(cents / 100);
      var rest = hasDec ? cents % 100 : 0;
      var out = String(units).replace(/\B(?=(\d{3})+(?!\d))/g, thou);
      if (rest) out += dec + (rest < 10 ? '0' : '') + rest;
      return prefix + out + suffix;
    };
  }

  function fill(str, map) {
    return String(str || '').replace(/\[(\w+)\]/g, function (m, k) { return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : m; });
  }

  var X_ICON = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  function init(root) {
    if (!root || root.__ncCalc) return;
    root.__ncCalc = true;

    var $ = function (sel, el) { return (el || root).querySelector(sel); };
    var fmt = moneyFormatter(root.getAttribute('data-money'));
    var t = {};
    try { t = JSON.parse($('[data-i18n]').textContent); } catch (e) { t = {}; }

    var rows = Array.prototype.map.call(root.querySelectorAll('[data-row]'), function (el) {
      return {
        el: el,
        handle: el.getAttribute('data-handle'),
        title: el.getAttribute('data-title'),
        monthly: el.getAttribute('data-monthly') === 'true',
        check: $('[data-check]', el),
        opts: $('[data-opts]', el),
        price: $('[data-row-price]', el),
        qty: $('[data-qty]', el)
      };
    });
    if (!rows.length) return;

    var ui = {
      count: $('[data-count]'), empty: $('[data-empty]'), lines: $('[data-lines]'), totals: $('[data-totals]'),
      subOnce: $('[data-sub-once]'), subPlans: $('[data-sub-plans]'), once: $('[data-once]'), plans: $('[data-plans]'), total: $('[data-total]'),
      avg: $('[data-avg]'), save: $('[data-save]'), saveText: $('[data-save-text]'), saveBtn: $('[data-save-btn]'),
      add: $('[data-add]'), status: $('[data-status]'), live: $('[data-live]'),
      bar: $('[data-bar]'), barCount: $('[data-bar-count]'), barTotal: $('[data-bar-total]'), barGo: $('[data-bar-go]'),
      sum: $('.nc-calc__sum'), sumTitle: $('.nc-calc__board-title')
    };

    function variantOf(r) {
      var v = $('[data-variant]:checked', r.el) || $('input[type="hidden"][data-variant]', r.el) || $('[data-variant]', r.el);
      return {
        el: v,
        id: Number(v.value),
        price: Number(v.getAttribute('data-price')) || 0,
        months: Number(v.getAttribute('data-months')) || 1,
        title: v.getAttribute('data-vtitle') || ''
      };
    }
    function longestOf(r) {
      var best = null;
      Array.prototype.forEach.call(r.el.querySelectorAll('[data-variant]'), function (el) {
        var m = Number(el.getAttribute('data-months')) || 1;
        if (!best || m > best.months) best = { el: el, months: m, price: Number(el.getAttribute('data-price')) || 0 };
      });
      return best;
    }
    function qtyOf(r) {
      if (!r.qty) return 1;
      var n = parseInt(r.qty.value, 10);
      if (!(n >= 1)) n = 1;
      if (n > 20) n = 20;
      return n;
    }
    function setPrice(el, amount, note) {
      el.textContent = amount;
      if (note) {
        var s = document.createElement('small');
        s.textContent = note;
        el.appendChild(document.createTextNode(' '));
        el.appendChild(s);
      }
    }
    function countText(n) { return fill(n === 1 ? t.items_one : t.items_other, { n: n }); }

    var liveTimer = null;
    var state = { count: 0, total: 0, sumVisible: false };

    function update(announce) {
      var picked = [];
      var once = 0, plans = 0, avg = 0, save = 0, anyLong = false;
      var toLong = [];

      rows.forEach(function (r) {
        var v = variantOf(r);
        var n = qtyOf(r);
        var on = r.check.checked;
        var note = '';
        if (r.monthly) note = v.months > 1 ? fill(t.for_months, { n: v.months }) : t.per_month;
        setPrice(r.price, (v.price === 0 && root.getAttribute('data-free')) ? root.getAttribute('data-free') : fmt(v.price * n), note);
        r.el.classList.toggle('is-on', on);
        if (r.opts) r.opts.hidden = !on;
        if (!on) return;
        var sum = v.price * n;
        picked.push({ r: r, v: v, n: n, sum: sum });
        if (r.monthly) {
          plans += sum;
          avg += v.price / v.months;
          if (v.months > 1) {
            anyLong = true;
          } else {
            var L = longestOf(r);
            if (L && L.months > 1 && L.price < v.price * L.months) {
              save += v.price * L.months - L.price;
              toLong.push(L.el);
            }
          }
        } else {
          once += sum;
        }
      });

      var total = once + plans;
      var has = picked.length > 0;

      ui.lines.textContent = '';
      picked.forEach(function (p) {
        var li = document.createElement('li');
        li.className = 'nc-calc__line';
        var name = document.createElement('span');
        name.className = 'nc-calc__line-name';
        name.textContent = p.r.title;
        var meta = [];
        if (p.v.title) meta.push(p.v.title);
        if (p.n > 1) meta.push(fill(t.qty_n, { n: p.n }));
        if (meta.length) {
          var sm = document.createElement('small');
          sm.textContent = meta.join(', ');
          name.appendChild(sm);
        }
        var price = document.createElement('span');
        price.className = 'nc-calc__line-price';
        price.textContent = fmt(p.sum);
        var rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'nc-calc__rm';
        rm.setAttribute('aria-label', fill(t.remove, { title: p.r.title }));
        rm.innerHTML = X_ICON;
        rm.addEventListener('click', function () {
          p.r.check.checked = false;
          update(true);
          var next = ui.lines.querySelector('.nc-calc__rm');
          (next || ui.sumTitle).focus({ preventScroll: true });
        });
        li.appendChild(name);
        li.appendChild(price);
        li.appendChild(rm);
        ui.lines.appendChild(li);
      });

      ui.empty.hidden = has;
      ui.lines.hidden = !has;
      ui.totals.hidden = !has;
      var both = once > 0 && plans > 0;
      ui.subOnce.hidden = !both;
      ui.subPlans.hidden = !both;
      ui.once.textContent = fmt(once);
      ui.plans.textContent = fmt(plans);
      ui.total.textContent = fmt(total);
      ui.count.textContent = has ? countText(picked.length) : '';

      ui.avg.hidden = !(has && anyLong);
      if (anyLong) ui.avg.textContent = fill(t.avg, { amount: fmt(Math.round(avg / 100) * 100) });

      ui.save.hidden = !(save > 0);
      if (save > 0) ui.saveText.textContent = fill(t.save, { amount: fmt(save) });
      ui.saveBtn.onclick = function () {
        toLong.forEach(function (el) { el.checked = true; });
        update(true);
      };

      ui.add.disabled = !has;
      if (ui.barCount) {
        ui.barCount.textContent = has ? countText(picked.length) : '';
        ui.barTotal.textContent = fmt(total);
      }
      state.count = picked.length;
      state.total = total;
      syncBar();

      if (announce && ui.live) {
        clearTimeout(liveTimer);
        liveTimer = setTimeout(function () {
          ui.live.textContent = has ? countText(picked.length) + ', ' + t.total + ' ' + fmt(total) : '';
        }, 450);
      }
    }

    function syncBar() {
      if (!ui.bar) return;
      ui.bar.hidden = !(state.count > 0 && !state.sumVisible);
    }

    if ('IntersectionObserver' in window && ui.sum) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { state.sumVisible = e.isIntersecting; });
        syncBar();
      }, { threshold: 0.15 }).observe(ui.sum);
    }

    root.addEventListener('change', function (e) {
      if (e.target.matches('[data-qty]')) e.target.value = qtyOf({ qty: e.target });
      if (e.target.matches('[data-check], [data-variant], [data-qty]')) update(true);
    });
    root.addEventListener('input', function (e) {
      if (e.target.matches('[data-qty]')) update(false);
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-step]');
      if (!b) return;
      var row = b.closest('[data-row]');
      var input = row && $('[data-qty]', row);
      if (!input) return;
      var n = qtyOf({ qty: input }) + Number(b.getAttribute('data-step'));
      input.value = Math.min(20, Math.max(1, n));
      update(true);
    });
    if (ui.barGo) {
      ui.barGo.addEventListener('click', function (e) {
        e.preventDefault();
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        ui.sum.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        ui.sumTitle.focus({ preventScroll: true });
      });
    }

    ui.add.addEventListener('click', function () {
      var items = [];
      rows.forEach(function (r) {
        if (r.check.checked) items.push({ id: variantOf(r).id, quantity: qtyOf(r) });
      });
      if (!items.length) return;
      ui.add.disabled = true;
      ui.add.setAttribute('aria-busy', 'true');
      ui.status.textContent = t.adding || '';
      fetch(root.getAttribute('data-cart-add') + '.js', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: JSON.stringify({ items: items })
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            if (!res.ok) throw new Error(data.description || data.message || '');
            return data;
          });
        })
        .then(function () {
          ui.status.textContent = t.added || '';
          window.location.assign(root.getAttribute('data-cart-url'));
        })
        .catch(function (err) {
          ui.status.textContent = (t.error || '') + (err && err.message ? ' ' + err.message : '');
          ui.add.disabled = false;
          ui.add.removeAttribute('aria-busy');
        });
    });

    /* Preselect from a link: ?calc=content-engine,social-growth */
    try {
      var want = new URLSearchParams(window.location.search).get('calc');
      if (want) {
        want.split(',').forEach(function (h) {
          rows.forEach(function (r) { if (r.handle === h.trim()) r.check.checked = true; });
        });
      }
    } catch (e) { /* ignore */ }

    update(false);
  }

  function boot(scope) {
    Array.prototype.forEach.call((scope || document).querySelectorAll('[data-nc-calc]'), init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(); });
  else boot();
  document.addEventListener('shopify:section:load', function (e) { boot(e.target); });
})();
