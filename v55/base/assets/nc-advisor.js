/* NEONCUT LAB: business check. Three answers, then a short analysis and the bundle we would pick,
   with the first-order code price. The data (texts, prices, links) comes from the section's JSON block. */
const KEYS = ['type', 'now', 'goal'];
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const decoder = document.createElement('textarea');
const dec = (s) => { decoder.innerHTML = String(s == null ? '' : s); return decoder.value; };
// Shopify's t filter HTML-escapes texts (an apostrophe becomes &#39;): decode every string once, escape again on output.
const deep = (o) => (typeof o === 'string' ? dec(o) : Array.isArray(o) ? o.map(deep) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, deep(v)])) : o);
const pad = (n) => (n < 10 ? '0' : '') + n;

function pick(a) {
  const old = a.now === 'old' || a.now === 'weak';
  const sell = a.goal === 'sell' || a.type === 'shop';
  if (old) return ['bundle-redesign', sell ? 2 : 0];
  if (sell) return ['bundle-store-launch', 0];
  if (a.type === 'trades' && a.goal !== 'trust') return ['bundle-online-start', 0];
  return ['bundle-business-launch', a.type === 'hotel' || a.type === 'realestate' ? 2 : 0];
}

function init(root) {
  if (root.ncAdv) return;
  const dataEl = root.querySelector('[data-adv-data]');
  let D;
  try { D = deep(JSON.parse(dataEl.textContent)); } catch (e) { return; }
  root.ncAdv = true;
  const card = root.querySelector('[data-nc-adv]');
  const stage = root.querySelector('[data-adv-stage]');
  const stepEl = root.querySelector('[data-adv-step]');
  const bar = root.querySelector('[data-adv-bar]');
  const back = root.querySelector('[data-adv-back]');
  const restart = root.querySelector('[data-adv-restart]');
  const ask = root.querySelector('[data-adv-ask]');
  const T = D.t;
  const ans = {};
  let i = 0;
  const label = (k, v) => ((D.q[k].opts.find((o) => o.k === v) || {}).l || '');
  const qid = stage.querySelector('[id]') ? stage.querySelector('[id]').id : 'NcAdvQ';

  const setTop = () => {
    stepEl.textContent = i < KEYS.length ? T.step.replace('[n]', i + 1).replace('[t]', KEYS.length) : T.result;
    if (bar) bar.style.transform = 'scaleX(' + (i / KEYS.length) + ')';
    back.hidden = i === 0;
    restart.hidden = i < KEYS.length;
  };

  const question = (n) => {
    const k = KEYS[n];
    const Q = D.q[k];
    const opts = Q.opts.map((o, j) => {
      const on = ans[k] === o.k;
      return '<button type="button" class="nc-adv__opt' + (on ? ' is-on' : '') + '" data-k="' + esc(o.k) + '" aria-pressed="' + on + '">'
        + '<span class="nc-adv__num" aria-hidden="true">' + pad(j + 1) + '</span><span class="nc-adv__lbl">' + esc(o.l) + '</span></button>';
    }).join('');
    return '<div class="nc-adv__q nc-adv__pane" role="group" aria-labelledby="' + qid + '">'
      + '<h3 class="nc-adv__qt" id="' + qid + '" data-no-split>' + esc(Q.title) + '</h3>'
      + '<div class="nc-adv__opts' + (n === 0 ? ' nc-adv__opts--grid' : '') + '">' + opts + '</div></div>';
  };

  const result = () => {
    const [h, vi] = pick(ans);
    const b = D.b[h];
    if (!b || !b.v || !b.v.length) return null;
    const v = b.v[vi] || b.v[0];
    const chips = KEYS.map((k) => '<li>' + esc(label(k, ans[k])) + '</li>').join('');
    const inc = (b.inc || []).filter(Boolean).map((x) => '<li>' + esc(x.trim()) + '</li>').join('') + '<li>' + esc(T.inc_all) + '</li>';
    const go = '/discount/' + encodeURIComponent(D.code) + '?redirect=' + encodeURIComponent(v.url);
    const vt = v.t && !/^default/i.test(v.t) ? '<p class="nc-adv__pv">' + esc(v.t) + '</p>' : '';
    const rows = (v.sep ? '<div class="nc-adv__pr nc-adv__pr--sep"><dt>' + esc(T.sep_label) + '</dt><dd><s>' + esc(v.sep) + '</s></dd></div>' : '')
      + '<div class="nc-adv__pr"><dt>' + esc(T.bundle_label) + '</dt><dd>' + esc(v.price) + '</dd></div>'
      + '<div class="nc-adv__pr nc-adv__pr--code"><dt>' + esc(T.code_label) + '</dt><dd>' + esc(v.p20) + '</dd></div>'
      + (v.save ? '<div class="nc-adv__pr nc-adv__pr--save"><dt>' + esc(T.save_label) + '</dt><dd>' + esc(v.save) + '</dd></div>' : '');
    const html = '<div class="nc-adv__res nc-adv__pane">'
      + '<p class="nc-adv__rk">' + esc(T.res_kicker) + '</p><ul class="nc-adv__chips" role="list">' + chips + '</ul>'
      + '<div class="nc-adv__see"><h3 class="nc-adv__st" id="' + qid + '" data-no-split>' + esc(T.see_title) + '</h3>'
      + '<p>' + esc(D.insight[ans.type]) + '</p><p>' + esc(D.find[ans.now]) + '</p><p class="nc-adv__focus">' + esc(D.focus[ans.goal]) + '</p></div>'
      + '<div class="nc-adv__plan"><p class="nc-adv__pk">' + esc(T.plan_kicker) + '</p>'
      + '<h3 class="nc-adv__pt" data-no-split>' + esc(b.title) + '</h3>' + vt
      + '<p class="nc-adv__why">' + esc(b.why) + '</p>'
      + '<p class="nc-adv__it">' + esc(T.inc_title) + '</p><ul class="nc-adv__inc" role="list">' + inc + '</ul>'
      + '<dl class="nc-adv__prices">' + rows + '</dl>'
      + '<a class="nc-btn nc-btn--primary nc-btn--block nc-adv__go" href="' + esc(go) + '">' + esc(T.go) + '</a>'
      + '<p class="nc-adv__note">' + esc(T.code_note) + '</p>'
      + '<p class="nc-adv__more"><a href="' + esc(v.url) + '">' + esc(T.details) + '</a><a href="' + esc(D.all_url) + '">' + esc(T.others) + '</a></p>'
      + '</div></div>';
    return { html, plan: b.title + (vt ? ' (' + v.t + ')' : '') + ', ' + v.price, h };
  };

  const fill = (plan) => {
    if (!ask) return;
    const set = (f, val) => { const el = ask.querySelector('[data-adv-f="' + f + '"]'); if (el) el.value = val; };
    set('type', label('type', ans.type));
    set('now', label('now', ans.now));
    set('goal', label('goal', ans.goal));
    set('plan', plan || '');
    if (!ask.hasAttribute('data-posted')) ask.hidden = false;
  };

  const show = (focus) => {
    let html;
    let res = null;
    if (i < KEYS.length) {
      html = question(i);
      if (ask && !ask.hasAttribute('data-posted')) ask.hidden = true;
    } else {
      res = result();
      if (!res) { i = KEYS.length - 1; html = question(i); } else html = res.html;
    }
    stage.innerHTML = html;
    setTop();
    if (res) {
      fill(res.plan);
      try { sessionStorage.setItem('ncAdv', JSON.stringify(ans)); } catch (e) {}
      try { window.Shopify && Shopify.analytics && Shopify.analytics.publish && Shopify.analytics.publish('nc_advisor_result', { plan: res.h, business: ans.type, online: ans.now, goal: ans.goal }); } catch (e) {}
    }
    if (focus) {
      stage.focus({ preventScroll: true });
      const r = card.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.6) card.scrollIntoView({ block: 'start', behavior: reduce() ? 'auto' : 'smooth' });
    }
  };

  stage.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-k]');
    if (!btn || !stage.contains(btn) || i >= KEYS.length) return;
    ans[KEYS[i]] = btn.getAttribute('data-k');
    btn.classList.add('is-on');
    btn.setAttribute('aria-pressed', 'true');
    i += 1;
    show(true);
  });
  back.addEventListener('click', () => { if (i > 0) { i -= 1; show(true); } });
  restart.addEventListener('click', () => { KEYS.forEach((k) => { delete ans[k]; }); i = 0; show(true); });

  // After the question form is sent the page reloads: bring the plan back.
  if (ask && ask.hasAttribute('data-posted')) {
    try {
      const saved = JSON.parse(sessionStorage.getItem('ncAdv') || 'null');
      if (saved && KEYS.every((k) => D.q[k].opts.some((o) => o.k === saved[k]))) {
        KEYS.forEach((k) => { ans[k] = saved[k]; });
        i = KEYS.length;
        show(false);
      }
    } catch (e) {}
  }
  setTop();
}

const boot = () => document.querySelectorAll('[data-nc-advisor]').forEach(init);
boot();
document.addEventListener('shopify:section:load', boot);
