/* NEONCUT LAB — project planner (sections/nc-brief.liquid).
   Turns the long form into one question at a time, keeps the "Your brief" summary and the suggested
   package up to date, and shows the call fields only when a Teams call is chosen. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function text(el) { return el ? (el.value || '').trim() : ''; }

  function init(root) {
    if (!root || root.getAttribute('data-nc-ready')) return;
    root.setAttribute('data-nc-ready', '1');

    var done = root.querySelector('[data-nc-done]');
    if (done) {
      root.classList.add('is-done');
      done.focus({ preventScroll: true });
      return;
    }

    var form = root.querySelector('form');
    if (!form) return;
    var steps = [].slice.call(form.querySelectorAll('.nc-brief__step'));
    var back = form.querySelector('[data-nc-back]');
    var next = form.querySelector('[data-nc-next]');
    var submit = form.querySelector('[data-nc-submit]');
    var count = form.querySelector('[data-nc-count]');
    var bar = form.querySelector('[data-nc-progress]');
    var tpl = root.getAttribute('data-step-label') || '[n] / [t]';
    var suggested = form.querySelector('[data-nc-suggested]');
    var whereValue = form.querySelector('[data-nc-where-value]');
    var call = form.querySelector('[data-nc-call]');
    var date = form.querySelector('[data-nc-date]');
    var pick = root.querySelector('[data-nc-pick]');
    var cards = [].slice.call(root.querySelectorAll('[data-pkg-card]'));
    var current = 0;

    root.classList.add('is-js');

    if (date) {
      var d = new Date();
      d.setDate(d.getDate() + 1);
      var iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      date.min = iso;
    }

    if (/[?&]call=1\b/.test(window.location.search)) {
      var callRadio = form.querySelector('input[data-call]');
      if (callRadio) callRadio.checked = true;
    }

    function show(n, moveFocus) {
      current = Math.max(0, Math.min(n, steps.length - 1));
      steps.forEach(function (step, i) { step.hidden = i !== current; });
      back.hidden = current === 0;
      next.hidden = current === steps.length - 1;
      submit.hidden = current !== steps.length - 1;
      if (count) count.textContent = tpl.replace('[n]', current + 1).replace('[t]', steps.length);
      if (bar) bar.style.setProperty('--nc-q', ((current + 1) / steps.length).toFixed(3));
      if (moveFocus) {
        var q = steps[current].querySelector('.nc-brief__q');
        if (q) {
          q.setAttribute('tabindex', '-1');
          q.focus({ preventScroll: true });
        }
        var top = form.getBoundingClientRect().top;
        if (top < 60 || top > window.innerHeight * 0.6) {
          window.scrollTo({ top: window.scrollY + top - 110, behavior: reduce.matches ? 'auto' : 'smooth' });
        }
      }
    }

    function stepValid(i) {
      var fields = steps[i].querySelectorAll('input, select, textarea');
      for (var k = 0; k < fields.length; k++) {
        if (!fields[k].disabled && !fields[k].checkValidity()) return fields[k];
      }
      return null;
    }

    function checked(name) {
      return form.querySelector('input[name="' + name + '"]:checked');
    }

    function update() {
      var need = checked('contact[Need]');
      var niche = checked('contact[Business]');
      var nicheMore = text(form.querySelector('input[name="contact[Business details]"]'));
      var goal = checked('contact[Goal]');
      var budget = checked('contact[Budget]');
      var when = checked('contact[Deadline]');
      var where = [].slice.call(form.querySelectorAll('input[data-nc-where]:checked')).map(function (el) { return el.value; });

      whereValue.value = where.join(', ');

      var sum = {
        need: need ? need.value : '',
        where: where.join(', '),
        niche: [niche ? niche.value : '', nicheMore].filter(Boolean).join(' · '),
        goal: goal ? goal.value : '',
        budget: [budget ? budget.value : '', when ? when.value : ''].filter(Boolean).join(' · ')
      };
      Object.keys(sum).forEach(function (key) {
        var dd = root.querySelector('[data-sum="' + key + '"]');
        if (dd) {
          dd.textContent = sum[key] || dd.dataset.empty || '';
          dd.parentNode.classList.toggle('is-set', !!sum[key]);
        }
      });

      var handle = '';
      if (need) {
        handle = need.getAttribute('data-pkg') || '';
        var large = need.getAttribute('data-pkg-large');
        if (large && budget && budget.hasAttribute('data-large')) handle = large;
      }
      var shown = null;
      cards.forEach(function (card) {
        var on = !shown && handle && card.getAttribute('data-pkg-card') === handle;
        card.hidden = !on;
        if (on) shown = card;
      });
      pick.hidden = !shown;
      suggested.value = shown ? shown.getAttribute('data-pkg-name') + ' (' + shown.querySelector('.nc-brief__pkg-price').textContent.trim() + ')' : '';

      if (call) {
        var wantsCall = !!form.querySelector('input[data-call]:checked');
        call.hidden = !wantsCall;
        [].forEach.call(call.querySelectorAll('input, select'), function (el) { el.disabled = !wantsCall; });
        if (date) date.required = wantsCall;
      }
    }

    next.addEventListener('click', function () {
      var bad = stepValid(current);
      if (bad) { bad.reportValidity(); return; }
      show(current + 1, true);
    });
    back.addEventListener('click', function () { show(current - 1, true); });

    form.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || current === steps.length - 1) return;
      if (e.target.tagName === 'INPUT') {
        e.preventDefault();
        next.click();
      }
    });

    form.addEventListener('submit', function (e) {
      for (var i = 0; i < steps.length; i++) {
        var bad = stepValid(i);
        if (bad) {
          e.preventDefault();
          show(i, true);
          bad.reportValidity();
          return;
        }
      }
      submit.setAttribute('aria-busy', 'true');
    });

    form.addEventListener('change', update);
    form.addEventListener('input', update);
    update();
    show(0, false);
  }

  function boot(scope) {
    [].forEach.call((scope || document).querySelectorAll('[data-nc-brief]'), init);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(); });
  else boot();
  document.addEventListener('shopify:section:load', function (e) { boot(e.target); });
})();
