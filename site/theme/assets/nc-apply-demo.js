/* Concept form opened from a demo: choose the industry, remember the demo, say so on the form */
(function () {
  var f = document.getElementById('NcApplyForm'); if (!f) return;
  var q = new URLSearchParams(location.search), k = (q.get('demo') || '').toLowerCase(), i = q.get('industry');
  var I = { automotive: 'Automotive', shop: 'Shop or e-commerce', hotel: 'Hotel or guesthouse', realestate: 'Real estate', beauty: 'Beauty and wellness', construction: 'Construction' };
  var N = { torq: 'TORQ', aurel: 'AUREL', solvara: 'SOLVARA', estora: 'ESTORA', elorisse: 'ÉLORISSE', vertex: 'VERTEX' };
  if (I[i] && !f.querySelector('input[name="contact[Industry]"]:checked')) { var r = f.querySelector('input[name="contact[Industry]"][value="' + I[i] + '"]'); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }
  if (N[k]) {
    var h = document.createElement('input'); h.type = 'hidden'; h.name = 'contact[Inspired by]'; h.value = N[k] + ' demo'; f.appendChild(h);
    var p = document.createElement('p'); p.className = 'nc-ap__from'; p.setAttribute('data-from', k); p.textContent = document.documentElement.lang === 'bg' ? 'Тръгвате от демото ' + N[k] + '. Вашият сайт ще има собствен дизайн.' : 'You are starting from the ' + N[k] + ' demo. Your website gets its own design.'; f.insertBefore(p, f.firstChild);
  }
})();
