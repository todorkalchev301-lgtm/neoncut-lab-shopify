import re,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s=open('base/assets/nc-show.css').read()
s=re.sub(r'@font-face\{[^}]*\}\n?','',s)
def cut(a,b):
    global s;i=s.index(a);j=s.index(b,i);s=s[:i]+s[j:]
cut('/* launch example */','/* before and after */');cut('/* before and after */','@media(min-width:600px)')
cut('/* portfolio */','.nw-name{')
s=re.sub(r'\.nw-feat\{.*?\n','\n',s,count=1)
s=s.replace('/* switcher */','/* names */\n',1) if 0 else s
s=re.sub(r'\.nw-feat\{grid-template[^}]*\}|\.nw-chg\{grid-template[^}]*\}|\.nw-grid[^{}]*\{[^}]*\}|\.nw-ed\{[^}]*\}|\.nw-ba\{aspect[^}]*\}|\.nw-fil button\{[^}]*\}|\.nw-card[^{}]*\{[^}]*\}|\.nw-prob[^{}]*\{[^}]*\}|\.nw \.nw-prob\{[^}]*\}','',s)
s=s.replace('html[lang=bg] .st-hero','html[lang=bg] .st-hero')
new='''/* portfolio rows */
.nw-fbar{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:end;margin-bottom:clamp(34px,4vw,60px)}.nw-sel span{display:block;font-weight:600;font-size:15px;color:var(--st-ink);margin-bottom:6px}
.nw-sel select{appearance:none;width:100%;min-height:52px;padding:10px 42px 10px 15px;border:1.5px solid var(--st-ink);border-radius:8px;color:var(--st-ink);font:500 16px/1.3 var(--st-body);text-overflow:ellipsis;cursor:pointer;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='%23161513' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 8l5 5 5-5'/%3E%3C/svg%3E") right 13px center/18px no-repeat}
.nw .nw-fbar p{margin:0;color:var(--st-mute);font-size:16px;align-self:center}.nw-fbar button{justify-self:end;appearance:none;border:0;background:none;font:600 16px/1.2 var(--st-body);color:var(--st-ink);text-decoration:underline;text-underline-offset:5px;min-height:48px;padding:8px 0;cursor:pointer}
.nw-row{display:grid;gap:26px;min-width:0;scroll-margin-top:100px;padding-top:clamp(28px,3.4vw,50px);border-top:1px solid var(--st-line-2)}.nw-row+.nw-row{margin-top:clamp(44px,5vw,80px)}.nw-row__st{display:block;border-radius:18px}.nw-stage{display:block}.nw-row__b{min-width:0}
.nw-ps{margin:20px 0 26px;display:grid;gap:16px}.nw-ps dt{font-size:15px;color:var(--st-mute);margin-bottom:3px}.nw-ps dd{margin:0;color:var(--st-ink);font-size:18px;line-height:1.5;max-width:52ch}.nw-ps div:first-child dd{font-weight:600}
.nw-more-d{border-top:1px solid var(--st-line)}.nw-more-d summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:56px;padding:14px 0;font-weight:600;color:var(--st-ink);cursor:pointer}.nw-more-d summary::-webkit-details-marker{display:none}
.nw-more-d summary::after{content:"";flex:none;width:11px;height:11px;margin-right:6px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-3px) rotate(45deg);transition:transform .2s}.nw-more-d[open] summary::after{transform:translateY(3px) rotate(225deg)}.nw-more-d summary:hover{text-decoration:underline;text-underline-offset:5px}
.nw-dt{display:grid;gap:26px 34px;padding:10px 0 6px}.nw .nw-dt__h{font-weight:650;color:var(--st-ink);font-size:16px;margin:0 0 8px}.nw-dt ul{list-style:none;margin:0;padding:0}.nw-dt li{padding:8px 0;border-top:1px solid var(--st-line);font-size:16px;line-height:1.42;color:var(--st-ink)}.nw .nw-dt__n{font-size:14px;line-height:1.5;color:var(--st-mute);margin:8px 0 0}
.nw-dt .in li,.nw-dt .cu li{position:relative;padding-left:27px}.nw-dt .in li::before{content:"";position:absolute;left:4px;top:13px;width:12px;height:6px;border:solid var(--st-ok);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg)}.nw-dt .cu li::before{content:"";position:absolute;left:3px;top:18px;width:14px;height:2.5px;background:var(--st-red)}.nw-dt .cu li::after{content:"";position:absolute;left:8.750px;top:12px;width:2.500px;height:14px;background:var(--st-red)}
@media(hover:hover){.nw-row__st .nw-win,.nw-row__st .nw-ph{transition:transform .48s var(--st-ease)}.nw-row__st:hover .nw-win{transform:translateY(-1.5%)}.nw-row__st:hover .nw-ph{transform:translateY(-3.5%)}}
@media(min-width:600px){.nw-dt{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:800px){.nw-fbar{grid-template-columns:minmax(0,320px) minmax(0,320px) 1fr auto;gap:18px}}
@media(min-width:1000px){.nw-row{grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:30px clamp(34px,4vw,68px);align-items:center}.nw-more-d{grid-column:1/-1}.nw-dt{grid-template-columns:repeat(6,minmax(0,1fr))}.nw-dt>div{grid-column:span 2}.nw-dt>.in,.nw-dt>.cu{grid-column:span 3}.nw-tabs button{min-height:0;padding-block:9px}.nw-tabs b{font-size:18px}}
'''
i=s.index('@media(max-width:599px)');s=s[:i]+new+s[i:]
s=s.replace('.nw-cap{grid-template-columns:minmax(0,1fr) auto;align-items:center}','').replace('.nw-cap p{','.nw-cap p{margin:0;').replace('max-width:46ch}','max-width:60ch}')
s=re.sub(r'\n{2,}','\n',s);open('theme/assets/nc-show.css','w').write(s)
j=open('base/assets/nc-show.js').read()
a=j.index("    all('[data-nw-filter]'");b=j.index("  }\n  init(D)")
j=j[:a]+'''    all('[data-nw-filter]', root).forEach(function (w) {
      if (w.dataset.on) return; w.dataset.on = 1; var it = all('[data-nw-item]', w.parentNode), out = w.querySelector('[data-nw-count]'), s = all('select', w), x = w.querySelector('[data-nw-all]');
      function set(user) { var v = s.map(function (e) { return e.value; }).filter(Boolean), n = 0; it.forEach(function (e) { var t = e.dataset.nwItem.split(' '), on = v.every(function (k) { return t.indexOf(k) > -1; }); e.hidden = !on; n += on; }); out.textContent = n === 1 ? out.dataset.one : n ? out.dataset.many.replace('#', n) : out.dataset.none; x.hidden = !v.length; if (user) { var u = new URL(location); s.forEach(function (e) { if (e.value) u.searchParams.set(e.dataset.nwF, e.value); else u.searchParams.delete(e.dataset.nwF); }); u.hash = ''; history.replaceState(null, '', u); } }
      s.forEach(function (e) { e.addEventListener('change', function () { set(1); }); });
      x.addEventListener('click', function () { s.forEach(function (e) { e.value = ''; }); set(1); s[0].focus(); });
      function start() { var q = new URLSearchParams(location.search), h = { business: 'business', shop: 'ecommerce', three: 'signature', booking: 'premium' }[location.hash.slice(1)]; s.forEach(function (e) { var v = q.get(e.dataset.nwF); if (e.dataset.nwF === 'sv' && h) v = h; if (v && all('option', e).some(function (o) { return o.value === v; })) e.value = v; }); set(); } start(); addEventListener('hashchange', start);
    });
'''+j[b:]
open('theme/assets/nc-show.js','w').write(j)
