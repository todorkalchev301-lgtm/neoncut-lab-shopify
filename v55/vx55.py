# VERTEX for V5.5: base templates -> v55/theme. Rerunnable (always starts from v55/base and the V5.5 layout backup)
import re,os,shutil
R='/home/user/neoncut-lab-shopify/v55/';B=R+'base/sections/';O=R+'theme/sections/'
LB=R+'content/vertex-layout-v55a.liquid'
if not os.path.exists(LB): shutil.copy(R+'theme/layout/vertex.liquid',LB)
W={'vx-hero':(2200,1375),'vx-meridian2':(1400,1050),'vx-linden2':(1400,1050),'vx-northgate2':(1400,1050),'vx-kestrel2':(1400,1050),'vx-aster2':(1400,1050),'vx-foundry2':(1400,1050),'vx-pre':(1400,1050),'vx-db':(1400,1050),'vx-cm':(1400,1050)}
A={'vx-meridian':('Stepped building with terracotta terraces under an evening sky','Стъпаловидна сграда с теракотени тераси под вечерно небе'),
'vx-meridian2':('Green roof seen from above with one person resting on the grass','Зелен покрив отгоре, човек почива на тревата'),
'vx-linden':('White apartment building with box balconies','Бяла жилищна сграда с издадени балкони'),
'vx-linden2':('Concrete balconies with coloured walls','Бетонни балкони с цветни стени'),
'vx-northgate':('Warehouse aisle between high racks','Складов коридор между високи стелажи'),
'vx-northgate2':('Shipping containers seen from above','Товарни контейнери, снимани отгоре'),
'vx-kestrel':('Cyclist crossing an arch bridge over the water','Велосипедист пресича дъгов мост над водата'),
'vx-kestrel2':('Covered walkway with blue railings','Покрит пешеходен мост със сини парапети'),
'vx-aster':('Entrance with tall white columns in the sun','Вход с високи бели колони на слънце'),
'vx-aster2':('Repeating triangular frames of steel and glass','Повтарящи се триъгълни рамки от стомана и стъкло'),
'vx-foundry-after':('Brick foundry after the renovation at dusk, 3D visualisation','Тухлената леярна след реновацията, привечер, 3D визуализация'),
'vx-foundry-before':('Derelict brick foundry with boarded windows, 3D visualisation','Изоставена тухлена леярна със заковани прозорци, 3D визуализация'),
'vx-foundry2':('Bedroom in a loft with exposed brick','Спалня в лофт с открита тухла'),
'vx-pre':('Hand pointing at a detail on a building plan','Ръка посочва детайл върху строителен план'),
'vx-db':('Two people checking a drawing on the table','Двама души проверяват чертеж на масата'),
'vx-cm':('Site manager in a helmet inside a concrete structure','Технически ръководител с каска в стоманобетонна конструкция'),
'vx-stage-1':('Foundations with piles and a raft slab','Основи с пилоти и фундаментна плоча'),'vx-stage-2':('Concrete frame rising next to a tower crane','Стоманобетонна конструкция до кулокран'),
'vx-stage-3':('Glass panels closing the facade','Стъклени панели затварят фасадата'),'vx-stage-4':('Finished building with trees and paving','Завършена сграда с дървета и настилка')}
def bg(e,b): return '{% if bg %}'+b+'{% else %}'+e+'{% endif %}'
def img(n,sizes,attrs,cls=''):
    w,h=W.get(n,(2000,1125)); m=" {{ '%s-m.webp' | asset_url }} 960w,"%n if n!='x' else ''
    return "<img src=\"{{ '%s.webp' | asset_url }}\" srcset=\"{{ '%s-s.webp' | asset_url }} 640w,%s {{ '%s.webp' | asset_url }} %dw\" sizes=\"%s\" width=\"%d\" height=\"%d\" alt=\"%s\" %s%s>"%(n,n,m,n,w,sizes,w,h,bg(*A[n]),attrs,cls)
SV=iter([]) 
def pics(s,f):
    svc=iter(['vx-cm','vx-db','vx-p-site','vx-pre','vx-foundry2','vx-kestrel2'])
    pat=re.compile(r"\{% if images\['([a-z0-9_-]+)\.jpg'\] %\}(.*?)\{% else %\}<span class=\"vx-img-missing\".*?</span>\{% endif %\}",re.S)
    def r(m):
        n,b=m.group(1),m.group(2); sz=re.search(r"sizes: '([^']+)'",b).group(1)
        eager='eager' in b; at='fetchpriority="high" decoding="async"' if eager else 'loading="lazy" decoding="async"'
        cl=re.search(r"class: '([^']+)'",b); cls=' class="%s"'%cl.group(1) if cl else ''
        if f=='vx-services':
            n=next(svc)
            if n=='vx-p-site': return "<img src=\"{{ 'vx-p-site.webp' | asset_url }}\" srcset=\"{{ 'vx-p-site-s.webp' | asset_url }} 900w, {{ 'vx-p-site.webp' | asset_url }} 1600w\" sizes=\"%s\" width=\"1600\" height=\"1067\" alt=\"%s\" loading=\"lazy\" decoding=\"async\">"%(sz,bg('Site manager watching the structure go up','Ръководител на обекта следи как расте конструкцията'))
        else: n=n.replace('_after','-after').replace('_before','-before').replace('_d','2')
        return img(n,sz,at,cls)
    return pat.sub(r,s)
ARW=re.compile(r' ?<svg viewBox="0 0 24 24"[^>]*><path d="M4 12h15M13 6l6 6-6 6"/></svg>')
def common(s):
    s=re.sub(r'<p class="vx-mono vx-eyebrow"[^>]*>(\{% if bg %\}(?:Факти за проекта).*?)</p>',r'<h2 class="vx-h3">\1</h2>',s)
    s=re.sub(r'<p class="vx-mono vx-eyebrow[^"]*"[^>]*>.*?</p>\s*','',s,flags=re.S)
    s=re.sub(r'<div class="vx-grid-lines" aria-hidden="true">.*?</div></div>\s*','',s,flags=re.S)
    s=ARW.sub('',s).replace(' style="color:#c9cdd1"','').replace('style="margin-top:18px"','')
    s=re.sub(r' data-cursor="[^"]*(?:\{%[^%]*%\}[^"{]*)*"','',s)
    s=re.sub(r'<span class="vx-mono" style="color:#ff6328">0\d</span>','',s)
    s=re.sub(r'<span class="n vx-mono">0\d</span>','',s)
    return s.replace('#FF6328','#C24A2E').replace('#ff6328','#C24A2E')
for f in ['vx-home','vx-about','vx-contact','vx-process','vx-project','vx-projects','vx-quote','vx-services']:
    s=common(pics(open(B+f+'.liquid').read(),f))
    if f=='vx-home':
        i=s.index('<div class="vx-hero__media">'); j=s.index('</div>',i)
        s=s[:i]+'<div class="vx-hero__media">'+"<img src=\"{{ 'vx-hero.webp' | asset_url }}\" srcset=\"{{ 'vx-hero-s.webp' | asset_url }} 640w, {{ 'vx-hero-m.webp' | asset_url }} 960w, {{ 'vx-hero.webp' | asset_url }} 2200w\" sizes=\"100vw\" width=\"2200\" height=\"1375\" alt=\"%s\" fetchpriority=\"high\" decoding=\"async\">"%bg('Scaffolding against a clear blue sky','Строително скеле на фона на ясно синьо небе')+s[j:]
        s=s.replace('<section class="vx-sec vx-dark" aria-labelledby="stages-h">','<section class="vx-sec vx-skysec" aria-labelledby="stages-h">')
        s=s.replace('<section class="vx-sec vx-dark" style="padding-top:0" aria-labelledby="proc-h">','<section class="vx-sec vx-light" aria-labelledby="proc-h">')
        s=s.replace('Местете плъзгачите, за да видите','Изберете вид и площ, за да видите').replace('Move the sliders to see','Choose a type and a floor area to see')
    if f=='vx-process': s=s.replace('<section class="vx-sec vx-dark" aria-labelledby="stages-h">','<section class="vx-sec vx-skysec" aria-labelledby="stages-h">').replace('<section class="vx-sec vx-dark" aria-labelledby="st-h">','<section class="vx-sec vx-skysec" aria-labelledby="st-h">')
    if f=='vx-process': s=s.replace('<div class="vx-procw"','<h2 class="vx-sr">'+bg('The six stages','Шестте етапа')+'</h2><div class="vx-procw"',1)
    if f=='vx-projects':
        i=s.index('construction-demo-foundry'); j=s.rindex('<article class="vx-card"',0,i); s=s[:j]+'<article class="vx-card is-wide"'+s[j+len('<article class="vx-card"'):]
    if f=='vx-project':
        s=s.replace('<b>1,860</b>','<b>'+bg('1,860','1860')+'</b>')
        i=s.index("{%- when 'construction-demo-foundry' -%}"); j=s.index('<section class="vx-sec--tight">',i)
        k=s.index("{%- when 'construction-demo-linden' -%}"); g0=s.index('<section class="vx-sec" style="padding-top:0"><div class="vx-wrap vx-gal">',k); g1=s.index('</div></section>',g0)+16
        g=s[g0:g1].replace(' style="padding-top:0"','').replace('Linden Residences','Foundry Lane Lofts')
        ims=re.findall(r'<img .*?>',g)
        g=g.replace(ims[0],img('vx-foundry-after','(max-width: 800px) 100vw, 66vw','loading="lazy" decoding="async"')).replace(ims[1],img('vx-foundry2','(max-width: 800px) 100vw, 33vw','loading="lazy" decoding="async"'))
        g=g.replace('Илюстративна снимка, главна фасада','3D визуализация, новата фасада').replace('Illustrative photo, main elevation','3D visualisation, the new elevation').replace('Визуализация, главна фасада','3D визуализация, новата фасада').replace('Visualisation, main elevation','3D visualisation, the new elevation').replace('Визуализация, детайл','Илюстративна снимка, интериор').replace('Visualisation, detail','Illustrative photo, interior')
        s=s[:j]+g+'\n'+s[j:]
    if f=='vx-contact':
        for x,y in (('#2a2f34','#ffffff'),('#1d2a2f','#a9c6d3'),('#3a4046','#ffffff')): s=s.replace(x,y)
    if f in ('vx-home','vx-process'):
        s=s.replace('<button type="button" data-reset>','<button type="button" data-dusk aria-pressed="false" hidden>'+bg('Evening light','Вечерна светлина')+'</button><button type="button" data-reset>')
        for n,a,b in ((1,'Stage 01','Етап 01'),(2,'Stage 02','Етап 02'),(3,'Stage 03','Етап 03'),(4,'Stage 04','Етап 04')): s=s.replace('<b>'+bg(b=b,e=a)+'</b><span>%d/4</span>'%n,'<b>'+bg(b=b.replace('0',''),e=a.replace('0',''))+'</b><span></span>')
    s=s.replace('Етап 01{% else','Етап 1{% else').replace('%}Stage 01{','%}Stage 1{')
    s=s.replace('{% if bg %}Визуализация, ','{% if bg %}Илюстративна снимка, ').replace('{% else %}Visualisation, ','{% else %}Illustrative photo, ')
    open(O+f+'.liquid','w').write(s)
# layout
s=common(open(LB).read())
s=s.replace('<div class="vx-demobar">','<div class="vx-demobar" role="region" aria-label="'+bg('Demonstration notice','Бележка за демонстрацията')+'">')
s=re.sub(r'<div class="vx-cursor".*?</div>\n','',s)
s=re.sub(r'<div class="vx-ftr__word"[^>]*></div>\n','',s)
s=s.replace("{{ 'vx-intertight-latin.woff2' | asset_url }}","{% if bg %}{{ 'vx-jost-cyrillic.woff2' | asset_url }}{% else %}{{ 'vx-jost-latin.woff2' | asset_url }}{% endif %}").replace('content="#101214"','content="#2E6B88"').replace("fill='%23101214'","fill='%232E6B88'").replace('%23FF6328','%23ffffff').replace("fill='%23f4f2ed'","fill='%23ffffff'")
open(R+'theme/layout/vertex.liquid','w').write(s)
print('ok')
