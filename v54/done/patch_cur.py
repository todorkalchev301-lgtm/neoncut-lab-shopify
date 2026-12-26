import re,os
M='mirror/';T='theme/'
def rd(p):
    q=T+p if os.path.exists(T+p) else M+p
    return open(q,encoding='utf-8').read()
def wr(p,s):
    os.makedirs(os.path.dirname(T+p),exist_ok=True); open(T+p,'w',encoding='utf-8').write(s)
def sub(s,a,b,n=1,what=''):
    c=s.count(a)
    assert c>=1 and (n is None or c==n),(what,a[:80],c)
    return s.replace(a,b)
if __import__("sys").argv[-1]!="x": pass
# --- bundle data display currency
s=rd('snippets/nc-bundle-data.liquid')
h,row=s.rstrip('\n').split('\n',1)
h=h.replace('Consumers calculate the saving','With disp: true the amounts come in the visitor\'s currency (dollars through nc-fx, part by part, so totals add up); print them with nc-amt. Consumers calculate the saving')
row=row.strip()
s=h+"""
{%- if disp and cart.currency.iso_code == 'USD' -%}
{%- assign src = '"""+row+"""' | split: '#' -%}
{%- for r in src -%}
{%- assign f = r | split: '~' -%}
{%- capture a1 -%}{% render 'nc-fx', n: f[1], conv: true %}{%- endcapture -%}
{%- capture a3 -%}{% render 'nc-fx', n: f[3], conv: true %}{%- endcapture -%}
{%- capture a5 -%}{% render 'nc-fx', n: f[5] %}{%- endcapture -%}
{%- if f[0] == 'digital-start' or f[0] == 'website-revival' -%}{%- capture a10 -%}{% render 'nc-fx', n: f[10] %}{%- endcapture -%}{%- else -%}{%- capture a10 -%}{% render 'nc-fx', n: f[10], conv: true %}{%- endcapture -%}{%- endif -%}
{{ f[0] }}~{{ a1 | strip }}~{{ f[2] }}~{{ a3 | strip }}~{{ a3 | strip }}~{{ a5 | strip }}~{{ f[6] }}~{{ f[7] }}~{{ f[8] }}~{{ a1 | strip }}~{{ a10 | strip }}{% unless forloop.last %}#{% endunless %}
{%- endfor -%}
{%- else -%}
"""+row+"""
{%- endif -%}
"""
wr('snippets/nc-bundle-data.liquid',s)
# nc-fx gets strings from split: make numeric
# --- consumers
for p in ['sections/nc-bundles.liquid','sections/nc-bundle-band.liquid','snippets/nc-bundle-link.liquid','snippets/nc-bundle-pick.liquid','snippets/nc-bundle-offer.liquid']:
    s=rd(p); s=sub(s,"render 'nc-bundle-data'","render 'nc-bundle-data', disp: true",what=p)
    s=re.sub(r"render 'nc-eur', n: (cm|c3), bg: bg",r"render 'nc-amt', n: \1, bg: bg, ex: true",s)
    s=re.sub(r"render 'nc-eur', n: ([a-z]\w*), bg: bg",r"render 'nc-amt', n: \1, bg: bg",s)
    if p.endswith('offer.liquid'):
        s=sub(s,"{%- assign e1 = 299 | plus: cm -%}{%- assign e3 = cm | times: 3 | plus: 299 -%}","{%- assign ess = 299 -%}{%- if cart.currency.iso_code == 'USD' -%}{%- capture ess -%}{% render 'nc-fx', n: 299 %}{%- endcapture -%}{%- assign ess = ess | strip | plus: 0 -%}{%- endif -%}{%- assign e1 = ess | plus: cm -%}{%- assign e3 = cm | times: 3 | plus: ess -%}")
        # steady growth naming
        s=sub(s,'Recommended: Steady Growth','Recommended: Sustainable Growth'); s=sub(s,'Choose Steady Growth','Choose this bundle')
    wr(p,s); print(p, len(re.findall("nc-amt",s)), re.findall(r"nc-eur', n: [^,]*",s))
# dedupe bundle rows
s=rd('snippets/nc-bundle-data.liquid')
rows=re.search(r"assign src = '([^']+)' \| split",s).group(1)
head=s.split('\n',1)[0]
body=s.split("| split: '#' -%}\n",1)[1].split('{%- else -%}')[0]
s=head+"\n{%- assign all = '"+rows+"' -%}\n{%- if disp and cart.currency.iso_code == 'USD' -%}\n{%- assign src = all | split: '#' -%}\n"+body+"{%- else -%}\n{{ all }}\n{%- endif -%}\n"
wr('snippets/nc-bundle-data.liquid',s)
s=rd('sections/st-packages.liquid'); print('SG',s.count('Steady Growth')); s=s.replace('Steady Growth','Sustainable Growth'); wr('sections/st-packages.liquid',s)
# --- calculator js
s=rd('assets/nc-pcalc.js')
s=sub(s,"var P={base:","var P0={base:")
s=sub(s,"function addons(s,blocks){","function addons(s,blocks,P){")
s=sub(s,"function calc(s){\n","function calc(s,P){P=P||P0;\n")
s=sub(s,"addons(s,blocks);","addons(s,blocks,P);")
s=sub(s,"module.exports={calc:calc,P:P}","module.exports={calc:calc,P:P0,shown:shown}")
s=sub(s,"if(typeof module!==","""/* Price table in the currency on screen. Dollars: fixed product prices from nc-fx, everything else at its rate. */
function shown(rate,fixed){
 var D=JSON.parse(JSON.stringify(P0)),c=function(n){return Math.round(n*rate);},x=function(n){return fixed[n]||c(n);};
 Object.keys(D.base).forEach(function(k){D.base[k].p=c(D.base[k].p);});
 ['page','prod10','lang','anim','book','form','seo','copy'].forEach(function(k){D[k]=c(D[k]);});
 D.an=x(P0.an);D.gbp=x(P0.gbp);D.care=P0.care.map(function(n){return n?x(n):0;});
 D.pk.forEach(function(k){k.p=c(k.p);});
 Object.keys(D.bun).forEach(function(k){D.bun[k].p=c(D.bun[k].p);D.bun[k].w=c(D.bun[k].w);});
 return D;}
if(typeof module!==""")
s=sub(s,"var bg=root.getAttribute('data-lang')==='bg';","""var bg=root.getAttribute('data-lang')==='bg';
var usd=root.getAttribute('data-cur')==='USD',rate=parseFloat(root.getAttribute('data-rate'))||0,fx={};
(root.getAttribute('data-fixed')||'').split('|').forEach(function(p){p=p.split(':');if(p[1])fx[p[0]]=+p[1];});
if(!rate)usd=false;
var P=usd?shown(rate,fx):P0;""")
s=re.sub(r"function eur\(n\)\{.*?\n","""function eur(n,ex){var s=Math.round(n).toString().replace(/\\\\B(?=(\\\\d{3})+(?!\\\\d))/g,bg?'\\\\u00a0':','),g=usd?'$':'€';return (usd&&!ex?'≈\\\\u00a0':'')+(bg?s+'\\\\u00a0'+g:g+s);}
function tpv(n){return eur(usd?Math.round(n*rate/5)*5:n,true);}
var FX={an:1,gbp:1};
""",s,1)
s=sub(s,"около 75 до 90 €","около {a} до {b}"); s=sub(s,"about €75 to €90","about {a} to {b}")
s=sub(s,"около 340 до 450 €","около {c} до {d}",2); s=sub(s,"about €340 to €450","about {c} to {d}",2)
s=sub(s,"p.textContent=x;tp.appendChild(p)","p.textContent=f(x,{a:tpv(75),b:tpv(90),c:tpv(340),d:tpv(450)});tp.appendChild(p)")
s=sub(s,"T.from+' ':'')+eur(x.a)","T.from+' ':'')+eur(x.a,FX[x.k])",2)
s=sub(s,"eur(P.care[s.care])","eur(P.care[s.care],true)"); s=sub(s,"eur(r.mon)","eur(r.mon,true)",2)
s=sub(s,"var s=state(),r=calc(s);","var s=state(),r=calc(s,P),e=usd?calc(s):r;")
s=sub(s,"set('NcPcFOne',r.one);set('NcPcFMon',r.mon);set('NcPcFYear',r.year);","set('NcPcFOne',e.one);set('NcPcFMon',e.mon);set('NcPcFYear',e.year);")
s=sub(s,"txt.push('- '+T.flags.custom);","txt.push('- '+T.flags.custom);\n if(usd)txt.push(bg?'Показана валута: долари (≈ по курс '+rate+'). Сума в евро: '+e.one+' EUR.':'Currency shown: US dollars (≈ at '+rate+'). Total in euro: '+e.one+' EUR.');")
wr('assets/nc-pcalc.js',s)
# --- calculator section
s=rd('sections/nc-pcalc.liquid')
s=sub(s,'''id="NcPc" data-lang="{% if bg %}bg{% else %}en{% endif %}"''','''id="NcPc" data-lang="{% if bg %}bg{% else %}en{% endif %}" data-cur="{{ cart.currency.iso_code }}" data-rate="{% render 'nc-fx', mode: 'rate' %}" data-fixed="{% render 'nc-fx', mode: 'fixed' %}"''')
i=s.index('data-add="form"'); j=s.index('nc-eur',i); s=s[:j]+s[j:].replace("nc-eur', n: 59, bg: bg","nc-eur', n: 59, bg: bg, conv: true",1)
s=sub(s,'<input type="hidden" name="contact[Page]"','<input type="hidden" name="contact[Currency shown]" value="{{ cart.currency.iso_code }}">\n          <input type="hidden" name="contact[Page]"')
wr('sections/nc-pcalc.liquid',s)
# --- apply
s=rd('assets/nc-apply.js'); s=sub(s,"'Under 600 EUR'","'Under 400 EUR'"); wr('assets/nc-apply.js',s)
s=rd('sections/nc-apply.liquid')
s=sub(s,"  assign privacy_url","""  assign b1 = 400
  assign b2 = 700
  assign b3 = 1400
  assign b4 = 2200
  if cart.currency.iso_code == 'USD'
    capture fx
      render 'nc-fx', mode: 'rate'
    endcapture
    assign fx = fx | strip | times: 0.1
    assign b1 = b1 | times: fx | round | times: 10
    assign b2 = b2 | times: fx | round | times: 10
    assign b3 = b3 | times: fx | round | times: 10
    assign b4 = b4 | times: fx | round | times: 10
  endif
  capture c1
    render 'nc-amt', n: b1, bg: bg, ex: true
  endcapture
  capture c2
    render 'nc-amt', n: b2, bg: bg, ex: true
  endcapture
  capture c3
    render 'nc-amt', n: b3, bg: bg, ex: true
  endcapture
  capture c4
    render 'nc-amt', n: b4, bg: bg, ex: true
  endcapture
  assign c1 = c1 | strip
  assign c2 = c2 | strip
  assign c3 = c3 | strip
  assign c4 = c4 | strip
  assign privacy_url""")
for a,b in [('Под 400 €{% else %}Under €400','Под {{ c1 }}{% else %}Under {{ c1 }}'),('400 до 700 €{% else %}€400 to €700','{{ c1 }} до {{ c2 }}{% else %}{{ c1 }} to {{ c2 }}'),('700 до 1400 €{% else %}€700 to €1,400','{{ c2 }} до {{ c3 }}{% else %}{{ c2 }} to {{ c3 }}'),('1400 до 2200 €{% else %}€1,400 to €2,200','{{ c3 }} до {{ c4 }}{% else %}{{ c3 }} to {{ c4 }}'),('Над 2200 €{% else %}Over €2,200','Над {{ c4 }}{% else %}Over {{ c4 }}')]: s=sub(s,a,b)
s=sub(s,'<input type="hidden" name="contact[Language]"','<input type="hidden" name="contact[Currency shown]" value="{{ cart.currency.iso_code }}">\n          <input type="hidden" name="contact[Language]"')
wr('sections/nc-apply.liquid',s)
s=rd('snippets/nc-quick-form.liquid')
s=sub(s,'<input type="hidden" name="contact[Page]"','<input type="hidden" name="contact[Currency shown]" value="{{ cart.currency.iso_code }}">\n        <input type="hidden" name="contact[Page]"'); wr('snippets/nc-quick-form.liquid',s)
# --- example page prices stay in euro (fictional)
s=rd('snippets/nc-svc-demos.liquid'); s=s.replace('€','&#8364;'); wr('snippets/nc-svc-demos.liquid',s)
# --- toggle
s=rd('snippets/nc-currency-toggle.liquid')
s=sub(s,"  assign shown_currency","  assign fid = 'NcCur' | append: modifier | append: key\n  assign shown_currency")
s=sub(s,"{%- form 'localization', class:","{%- form 'localization', id: fid, class:")
s=sub(s,'<div class="nc nc-currency{%','{%- if label -%}<p class="nc-currency__lab" id="{{ fid }}-l">{{ \'nc.currency_label\' | t }}</p>{%- endif -%}<div class="nc nc-currency{%')
wr('snippets/nc-currency-toggle.liquid',s)
# --- layout
s=rd('layout/theme.liquid')
s=sub(s,"{%- else -%}{{ content_for_layout }}{%- endif -%}","{%- elsif cart.currency.iso_code == 'USD' -%}{%- assign nc_bg = false -%}{%- if request.locale.iso_code == 'bg' -%}{%- assign nc_bg = true -%}{%- endif -%}{% render 'nc-cur', html: content_for_layout, bg: nc_bg %}{%- else -%}{{ content_for_layout }}{%- endif -%}")
s=sub(s,"</body>","  <script src=\"{{ 'nc-cur.js' | asset_url }}\" defer></script>\n  </body>") 
wr('layout/theme.liquid',s)
