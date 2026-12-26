/* NEONCUT LAB — cookie banner (snippets/nc-cookies.liquid).
   Records the visitor's choice with Shopify's Customer Privacy API, so Shopify analytics and apps such as
   the Meta pixel follow it. Steps aside when Shopify's own banner is switched on in the admin. */
(function () {
  'use strict';
  var KEY = 'nc-cookie-choice';
  var root = document.querySelector('[data-nc-cookies]');
  if (!root) return;
  var prefs = root.querySelector('[data-nc-ck-prefs]');
  var chooseBtn = root.querySelector('[data-nc-ck="choose"]');
  var saveBtn = root.querySelector('[data-nc-ck="save"]');
  var api = null;

  function stored() {
    try { return JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }
  function remember(choice) {
    try { window.localStorage.setItem(KEY, JSON.stringify(choice)); } catch (e) {}
  }

  function withApi(cb) {
    if (window.Shopify && window.Shopify.customerPrivacy) return cb(window.Shopify.customerPrivacy);
    if (!window.Shopify || typeof window.Shopify.loadFeatures !== 'function') return cb(null);
    window.Shopify.loadFeatures([{ name: 'consent-tracking-api', version: '0.1' }], function (error) {
      cb(error ? null : window.Shopify.customerPrivacy || null);
    });
  }

  function open(withPrefs) {
    var saved = stored();
    if (saved) {
      ['preferences', 'analytics', 'marketing'].forEach(function (k) {
        var box = prefs.querySelector('input[name="' + k + '"]');
        if (box) box.checked = !!saved[k];
      });
    }
    togglePrefs(!!withPrefs);
    root.hidden = false;
    requestAnimationFrame(function () { root.classList.add('is-open'); });
  }

  function close() {
    root.classList.remove('is-open');
    root.hidden = true;
  }

  function togglePrefs(on) {
    prefs.hidden = !on;
    saveBtn.hidden = !on;
    chooseBtn.hidden = on;
    chooseBtn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) {
      var first = prefs.querySelector('input');
      if (first) first.focus();
    }
  }

  function decide(choice) {
    remember(choice);
    close();
    var consent = {
      analytics: choice.analytics,
      marketing: choice.marketing,
      preferences: choice.preferences,
      sale_of_data: choice.marketing
    };
    var send = function (cp) {
      if (cp && typeof cp.setTrackingConsent === 'function') {
        try { cp.setTrackingConsent(consent, function () {}); } catch (e) {}
      }
    };
    if (api) send(api);
    else withApi(send);
  }

  root.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-nc-ck]');
    if (!btn) return;
    var what = btn.getAttribute('data-nc-ck');
    if (what === 'accept') decide({ preferences: true, analytics: true, marketing: true });
    else if (what === 'reject') decide({ preferences: false, analytics: false, marketing: false });
    else if (what === 'choose') togglePrefs(true);
    else if (what === 'save') {
      decide({
        preferences: prefs.querySelector('input[name="preferences"]').checked,
        analytics: prefs.querySelector('input[name="analytics"]').checked,
        marketing: prefs.querySelector('input[name="marketing"]').checked
      });
    }
  });

  // Any link to #cookie-settings (footer, cookie policy page) opens the choices again.
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href$="#cookie-settings"], [data-nc-cookie-open]');
    if (!link) return;
    e.preventDefault();
    open(true);
  });
  if (window.location.hash === '#cookie-settings') open(true);

  function nativeBannerShown() {
    return !!document.getElementById('shopify-pc__banner');
  }

  withApi(function (cp) {
    api = cp;
    var undecided = !stored();
    if (cp && typeof cp.currentVisitorConsent === 'function') {
      var c = cp.currentVisitorConsent() || {};
      var hasAnswer = ['analytics', 'marketing', 'preferences'].some(function (k) { return c[k] === 'yes' || c[k] === 'no'; });
      if (hasAnswer) undecided = false;
    }
    if (cp && typeof cp.shouldShowBanner === 'function' && cp.shouldShowBanner()) undecided = true;
    if (!undecided) return;
    window.setTimeout(function () {
      if (!nativeBannerShown() && root.hidden) open(false);
    }, 900);
  });
})();

/* 16.12.2026 Keep room at the bottom of the page while the banner is open */
(function () {
  var k = document.querySelector('[data-nc-cookies]'), h = document.documentElement;
  if (!(k && window.ResizeObserver)) return;
  function s() { h.style.setProperty('--nc-ck-h', k.hidden ? '0px' : Math.ceil(k.getBoundingClientRect().height + 8) + 'px'); }
  new ResizeObserver(s).observe(k);
  new MutationObserver(s).observe(k, { attributes: true, attributeFilter: ['hidden'] });
  s();
})();
