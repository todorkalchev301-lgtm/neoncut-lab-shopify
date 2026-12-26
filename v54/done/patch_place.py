import re,os
exec(open('patch_cur.py').read().split('# --- bundle data')[0].split('# --- nc-fx conv')[0])
def T1(key,extra=''): return "{%% render 'nc-currency-toggle', modifier: 'inline', key: '%s', label: true%s %%}"%(key,extra)
# toggle: wrap label+control
s=rd('snippets/nc-currency-toggle.liquid')
if 'nc-curbar' not in s:
    s=s.replace("{%- if label -%}<p","{%- if label -%}<div class=\"nc-curbar\"><p",1).rstrip()+"\n{%- if label -%}</div>{%- endif -%}\n"
    wr('snippets/nc-currency-toggle.liquid',s)
def after_header(p,key,which=1):
    s=rd(p)
    if "key: '%s'"%key in s: return
    parts=s.split('</header>')
    s='</header>'.join(parts[:which])+"</header>"+T1(key)+'</header>'.join(['']+parts[which:])[len('</header>'):] if False else s
    i=-1
    for _ in range(which): i=s.index('</header>',i+1)
    s=s[:i]+'  '+T1(key)+'\n    '+s[i:]; wr(p,s)
after_header('sections/st-packages.liquid','pk'); after_header('sections/nc-bundles.liquid','bd'); after_header('sections/nc-pcalc.liquid','pc')
s=rd('sections/st-packages.liquid')
if "key: 'pt'" not in s:
    i=s.index('<div class="st-head st-head--split"'); j=s.index('</div>\n    {%- capture go',i); s=s[:j]+'</div>\n    '+T1('pt')+s[j+6:]; wr('sections/st-packages.liquid',s)
s=rd('sections/nc-bundles.liquid')
if "key: 'bp'" not in s:
    s=sub(s,'{% if bg %}Пакетна цена{% else %}Bundle price{% endif %}</p>','{% if bg %}Пакетна цена{% else %}Bundle price{% endif %}</p>'+T1('bp')); wr('sections/nc-bundles.liquid',s)
s=rd('snippets/nc-bundle-offer.liquid')
if "key: 'of'" not in s:
    s=sub(s,'<div class="nc-of__grid nc-of--tiers">',T1('of')+'\n  <div class="nc-of__grid nc-of--tiers">')
    s=sub(s,'<ul class="nc-of__combo" role="list">',T1('oc')+'<ul class="nc-of__combo" role="list">',2); wr('snippets/nc-bundle-offer.liquid',s)
s=rd('snippets/header-drawer.liquid')
if "key: 'dr'" not in s:
    a="{% if request.locale.iso_code == 'bg' %}Вижте цените{% else %}See pricing{% endif %}</span></a>"
    s=sub(s,a,a+"\n          "+T1('dr')); wr('snippets/header-drawer.liquid',s)
s=rd('assets/nc-studio.css')
if 'nc-curbar' not in s:
    s=s.replace("@media (max-width: 1439px) { .nc-currency--header { display: none; } }","@media (max-width: 1439px) { .nc-currency--header { display: none; } }\n.nc-curbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin: 18px 0; }\n.nc-curbar .nc-currency__lab { margin: 0; font-size: 14px; line-height: 1.4; font-weight: 600; }\n.nc-curbar .nc-currency--inline { margin: 0; }\n.nc-curbar .nc-currency--inline .nc-currency__btn { min-height: 44px; }\n.nc-dr__cta .nc-curbar { justify-content: space-between; margin: 14px 0 0; }",1); assert 'nc-curbar' in s; wr('assets/nc-studio.css',s)
