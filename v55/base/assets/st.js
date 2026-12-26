/* NEONCUT LAB studio pages: reveal on scroll, hero tilt, contact helpers. No dependencies. */
(function () {
  'use strict';
  var d = document, h = d.documentElement, w = window;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var els = Array.prototype.slice.call(d.querySelectorAll('[data-st-reveal]'));
  if (els.length && !RM && 'IntersectionObserver' in w) {
    var vh = w.innerHeight;
    els.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top < vh * 0.94 && r.bottom > 0) e.classList.add('is-in'); });
    h.classList.add('st-js');
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting || en.boundingClientRect.bottom < 0) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach(function (e) { if (!e.classList.contains('is-in')) io.observe(e); });
  }

  var v = d.querySelector('[data-st-tilt]');
  if (v && !RM && w.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var raf = 0, tx = 0, ty = 0;
    v.addEventListener('pointermove', function (e) {
      var r = v.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = w.requestAnimationFrame(function () {
        raf = 0; v.style.setProperty('--ry', (tx * 5).toFixed(2) + 'deg'); v.style.setProperty('--rx', (-ty * 4).toFixed(2) + 'deg');
      });
    });
    v.addEventListener('pointerleave', function () { v.style.setProperty('--ry', '0deg'); v.style.setProperty('--rx', '0deg'); });
  }

  var topic = d.querySelector('[data-st-topic]');
  if (topic) {
    var q = new URLSearchParams(w.location.search).get('topic');
    if (!q) { try { q = sessionStorage.getItem("nc-pkg") } catch (e) {} }
    var map = { essentials: 'Essentials', launch: 'Launch', business: 'Business', premium: 'Premium', ecommerce: 'E-commerce', signature: 'Signature 3D', care: 'Website care', redesign: 'Website redesign', maintenance: 'Website care', editing: 'Website editing', call: 'Free 15-minute call' };
    (function () { var pl = new URLSearchParams(window.location.search).get("plan"), f = document.getElementById("StContact"); if (!pl) return; if (!f) return; if (f.elements["contact[Plan]"]) return; var i = document.createElement("input"); i.type = "hidden"; i.name = "contact[Plan]"; i.value = pl.slice(0, 40); f.appendChild(i); })();
    if (q && map[q]) topic.value = map[q];
  }
  var form = d.getElementById('StContact');
  if (form) form.addEventListener('submit', function (e) {
    var hp = form.querySelector('[name="contact[Fax]"]');
    if (hp && hp.value) e.preventDefault();
  });
  var ok = d.querySelector('[data-st-ok]');
  if (ok) { ok.scrollIntoView({ block: 'center' }); ok.focus({ preventScroll: true }); }
})();

/* V4: withdrawal function on the contact form */
(function () {
  var t = document.querySelector('[data-st-topic]'); if (!t || !t.form) return;
  var f = t.form, wd = f.querySelector('[data-st-wd]'), btn = f.querySelector('button[type=submit]'), msg = f.querySelector('textarea');
  var bg = (document.documentElement.lang || '').indexOf('bg') === 0, W = 'Withdrawal from a contract';
  var lbl = btn && btn.firstChild && btn.firstChild.nodeType === 3 ? btn.firstChild.nodeValue : null;
  if (new URLSearchParams(window.location.search).get('topic') === 'withdraw') t.value = W;
  function up() {
    var on = t.value === W; if (wd) wd.hidden = !on;
    var o = wd && wd.querySelector('input'); if (o) o.required = on;
    if (lbl !== null) btn.firstChild.nodeValue = on ? (bg ? 'Потвърдете отказа' : 'Confirm withdrawal') : lbl;
    if (on && msg && !msg.value) msg.value = bg ? 'С настоящото се отказвам от договора си за следната услуга: ' : 'I hereby withdraw from my contract for the following service: ';
  }
  t.addEventListener('change', up); up();
})();


/* V5.1 conversion events. Shopify passes them only to pixels the visitor has consented to. */
(function(){
  function pub(n,d){try{if(window.Shopify&&Shopify.analytics&&Shopify.analytics.publish)Shopify.analytics.publish(n,d||{});}catch(e){}}
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href*="bundle="],a[href*="package="],a[href*="-bundle"],a[href*="topic="]');
    if(!a)return;
    var h=a.getAttribute('href'),m=/[?&](?:bundle|package|topic)=([\w-]+)/.exec(h)||/\/pages\/([\w-]+-bundle)/.exec(h);
    if(m)pub('nc_offer_selected',{offer:m[1],page:location.pathname});
  });
  if(/[?&](contact|customer)_posted=true/.test(location.search)){
    var k='ncSent:'+location.pathname;
    try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');}catch(e){}
    pub('nc_inquiry_submitted',{page:location.pathname});
  }
})();
