#!/usr/bin/env python3
"""Builds the NEONCUT sections that present the demos.
site/theme/  liquid sections, snippets and assets for Shopify
dist/site/   local previews (en and bg) that use the public site's own style sheet"""
import os,re,sys,shutil,glob
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R+'/site')
from data import D,BY,IND
T=R+'/site/theme';L=R+'/dist/site'
for p in (T+'/sections',T+'/snippets',T+'/assets',L+'/assets'): os.makedirs(p,exist_ok=True)
SRC={os.path.basename(f):open(f).read() for f in glob.glob(R+'/site/src/*')}
def lk(u): return f'[[{u}||/bg{u}]]'
def concept(d): return lk(f"/pages/website-preview?package={d['pk']}&amp;industry={IND[d['k']]}&amp;demo={d['k']}")
def im(name,alt,w,h,sizes,eager=0,small=760,big=1440,cls=''):
    return f'<img{" class="+chr(34)+cls+chr(34) if cls else ""} src="%%{name}%%" srcset="%%{name}-s%% {small}w, %%{name}%% {big}w" sizes="{sizes}" width="{w}" height="{h}" alt="{alt}" loading="{"eager" if eager else "lazy"}" decoding="async">'
def shot(k,m,alt,sizes,eager=0):
    n=f'nw-{k}-@@-{m}'
    return im(n,alt,1440,900,sizes,eager) if m=='d' else im(n,alt,480,1039,sizes,eager,260,480)
def stage(d,sz='(min-width:990px) 40vw, 80vw',eager=0):
    return f'''<div class="nw-stage" style="--c:{d['c']};--t:{d['t']}"><span class="nw-win"><span class="nw-win__bar" aria-hidden="true"><i></i><i></i><i></i></span>{shot(d['k'],'d',d['alt'],sz,eager)}</span><span class="nw-ph">{shot(d['k'],'m','','(min-width:990px) 12vw, 26vw',eager)}</span></div>'''
def acts(d,ink='ink'):
    return f'''<div class="nw-acts"><a class="st-btn st-btn--{ink}" href="{lk(d['u'])}">[[Explore live demo||Разгледайте демото на живо]]<span class="visually-hidden">: {d['n']}</span></a><a class="nw-like" href="{concept(d)}">[[I want a website like this||Искам подобен сайт]]<span class="visually-hidden">: {d['ind']}</span></a></div>'''
def card(d,i=0,h='h2'):
    return f'''<article class="nw-card" data-nw-item="{d['f']}" id="{d['k']}"><a class="nw-card__st" href="{lk(d['u'])}" tabindex="-1" aria-hidden="true">{stage(d,'(min-width:990px) 38vw, 78vw',i<1)}</a><div class="nw-card__b"><{h} class="nw-name" translate="no">{d['n']}</{h}><p class="nw-kind"><b>{d['ind']}</b> <a href="{lk(d['svc'])}">{d['type']}</a></p><p class="nw-prob"><span>[[The problem it answers||Проблемът, който решава]]</span>{d['prob']}</p><ul class="nw-feat">{''.join(f'<li>{x}</li>' for x in d['feat'])}</ul>{acts(d)}</div></article>'''
def show():
    tabs=''.join(f'''<button type="button" role="tab" id="nw-t-{d['k']}" aria-controls="nw-p-{d['k']}" aria-selected="{'true' if i==0 else 'false'}"{'' if i==0 else ' tabindex="-1"'} style="--c:{d['c']}"><b translate="no">{d['n']}</b><span>{d['ind']}</span></button>''' for i,d in enumerate(D))
    pans=''.join(f'''<div role="tabpanel" id="nw-p-{d['k']}" aria-labelledby="nw-t-{d['k']}" class="nw-pan" style="--c:{d['c']};--t:{d['t']}"{'' if i==0 else ' hidden'}>{stage(d,'(min-width:990px) 52vw, 84vw')}<div class="nw-cap"><p>{d['line']}</p>{acts(d,'cap')}</div></div>''' for i,d in enumerate(D))
    return tabs,pans
def collage():
    a,b,c=BY['aurel'],BY['solvara'],BY['elorisse']
    def win(d,cl,e=0): return f'''<a class="nw-hw {cl}" href="{lk(d['u'])}"><span class="nw-win"><span class="nw-win__bar" aria-hidden="true"><i></i><i></i><i></i></span>{shot(d['k'],'d',d['alt'],'(min-width:990px) 36vw, 74vw',e)}</span></a>'''
    return f'''<div class="nw-hero">{win(a,'a',1)}{win(b,'b',1)}<a class="nw-hw c" href="{lk(c['u'])}"><span class="nw-ph">{shot('elorisse','m',c['alt'],'(min-width:990px) 12vw, 24vw',1)}</span></a><p class="nw-hero__cap">[[AUREL, SOLVARA and ÉLORISSE: three of our six working demo sites for fictional businesses.||AUREL, SOLVARA и ÉLORISSE: три от шестте ни работещи демо сайта за измислени фирми.]]</p></div>'''
def lum(h):
    v=[int(h[i:i+2],16)/255 for i in (1,3,5)];v=[x/12.92 if x<=.03928 else ((x+.055)/1.055)**2.4 for x in v];return .2126*v[0]+.7152*v[1]+.0722*v[2]
def ratio(a,b):
    a,b=sorted((lum(a),lum(b)),reverse=True);return (a+.05)/(b+.05)
bgn=lambda v:f'{v:.1f}'.replace('.',',')
def changes():
    # measured from the two real designs: body text on its background
    x,y=ratio('#8c8371','#f6efdd'),ratio('#23402b','#fffdf4')
    C=[(f'[[Text contrast: {x:.1f} to&nbsp;1 became {y:.1f} to&nbsp;1||Контраст на текста: от {bgn(x)} към&nbsp;1 на {bgn(y)} към&nbsp;1]]','[[Easy to read in sunlight and with tired eyes.||Чете се лесно на слънце и с уморени очи.]]'),
       ('[[Text size on a computer: 12 pixels became 21||Текст на компютър: от 12 на 21 пиксела]]','[[Nobody has to zoom in.||Никой не трябва да увеличава.]]'),
       ('[[Nine equal links became three and one button||Девет еднакви връзки станаха три и един бутон]]','[[The next step is obvious.||Следващата стъпка е ясна.]]'),
       ('[[Opening hours moved to the first screen||Работното време дойде на първия екран]]','[[The question most visitors come with.||Въпросът, с който идват повечето посетители.]]'),
       ('[[Prices are on the page||Цените са на страницата]]','[[The old site asked people to write for them.||Старият сайт караше хората да пишат за тях.]]'),
       ('[[The layout follows the screen||Подредбата следва екрана]]','[[The old one was 960 pixels wide on every phone.||Старата беше широка 960 пиксела на всеки телефон.]]')]
    f=lambda t:t.replace('.','.')
    return ''.join(f'<li><b>{a}</b><br>{b}</li>' for a,b in C)
def svcdemos():
    ed=SRC['edit.html'].replace('@QUINCE@',SRC['quince.html']);ch=SRC['redesign.html'].replace('@CHANGES@',changes())
    # which demos stand on which service page, with an honest note on scope
    S={'business':(['torq','estora'],'[[The pages, price table, questions and booking request fit a Business website. The 3D engine and the property map are extras that we quote separately.||Страниците, таблицата с цени, въпросите и заявката за час се побират във Фирмен сайт. 3D двигателят и картата с имоти са допълнения, за които даваме отделна цена.]]'),
       'ecommerce':(['aurel'],'[[Your real shop runs on Shopify with real payments. This demo simulates both, so you can order without paying.||Вашият истински магазин работи на Shopify с истински плащания. Това демо ги симулира, за да поръчате, без да платите.]]'),
       'premium':(['solvara','elorisse'],'[[Both show how a Premium website uses its own idea in place of a template. Connecting a real booking system is agreed separately.||Двата показват как Премиум сайтът стъпва на собствена идея вместо на шаблон. Свързването с истинска система за резервации се уговаря отделно.]]'),
       'signature':(['vertex','torq'],'[[The 3D loads only when it is needed. On a device without 3D support the visitor sees a drawing instead.||3D частта се зарежда само когато е нужна. На устройство без поддръжка на 3D посетителят вижда рисунка.]]')}
    for key,k,note in (('realestate','estora','[[ESTORA is a fictional agency with a working website. The map and the catalogue are quoted for the number of homes you list.||ESTORA е измислена агенция с работещ сайт. Картата и каталогът се оценяват според броя на имотите ви.]]'),
      ('stores','aurel','[[AUREL is a fictional brand with a working shop. Orders and payments are simulated, so try the whole route.||AUREL е измислена марка с работещ магазин. Поръчките и плащанията са симулирани, затова опитайте целия път.]]'),
      ('hotels','solvara','[[SOLVARA is a fictional hotel with a working website. Pick dates and look at the price, nothing is really booked.||SOLVARA е измислен хотел с работещ сайт. Изберете дати и вижте цената, нищо не се резервира наистина.]]'),
      ('beauty','elorisse','[[ÉLORISSE is a fictional studio with a working website. Book an hour to see how it feels, no real booking is made.||ÉLORISSE е измислено студио с работещ сайт. Запазете час, за да видите как става, истински час не се записва.]]')): S[key]=([k],note)
    out='';first=True
    for s,(ks,note) in S.items():
        cs=''.join(card(BY[k],i+1,'h3') for i,k in enumerate(ks))
        out+=f"{{%- {'if' if first else 'elsif'} s == '{s}' -%}}\n<section class=\"st nw nw-svc\"><div class=\"st-wrap\"><div class=\"nw-head\"><h2 class=\"st-h2\">{'[[Open a working one||Отворете работещ сайт]]' if len(ks)==1 else '[[Open two that already work||Отворете два, които вече работят]]'}</h2><p class=\"st-lead\">{note}</p></div><div class=\"nw-grid{' nw-grid--1' if len(ks)==1 else ''}\">{cs}</div><p class=\"nw-more\"><a class=\"st-btn st-btn--line\" href=\"{lk('/pages/work')}\">[[See all six projects||Вижте всичките шест проекта]]</a></p></div></section>\n";first=False
    out+="{%- elsif s == 'launch' -%}\n"+SRC['launch.html']+"\n{%- elsif s == 'redesign' -%}\n"+ch+"\n{%- elsif s == 'care' or s == 'editing' -%}\n"+ed+"\n{%- endif -%}"
    return out
tabs,pans=show()
OUT={'sections/st-experience.liquid':SRC['show.html'].replace('@TABS@',tabs).replace('@PANELS@',pans),
     'sections/st-work.liquid':SRC['work.html'].replace('@CARDS@',''.join(card(d,i) for i,d in enumerate(D))),
     'snippets/nc-hero-sites.liquid':collage(),
     'snippets/nc-svc-demos.liquid':svcdemos()}
HEAD="{%- liquid\n  assign bg = false\n  if request.locale.iso_code == 'bg'\n    assign bg = true\n  endif\n-%}\n"
CSS="{{ 'nc-show.css' | asset_url | stylesheet_tag }}\n";JS="<script src=\"{{ 'nc-show.js' | asset_url }}\" defer></script>\n"
SCH={'sections/st-experience.liquid':'{"name":"Studio project showcase","class":"st-sec","settings":[],"presets":[{"name":"Studio project showcase"}]}','sections/st-work.liquid':'{"name":"Studio portfolio","class":"st-sec","settings":[],"presets":[{"name":"Studio portfolio"}]}'}
def liquid(s):
    s=re.sub(r'%%([^%]*?)@@([^%]*?)%%',lambda m:"{{ '"+m[1]+"[[en||bg]]"+m[2]+".webp' | asset_url }}",s)
    s=re.sub(r'%%([^%]+)%%',lambda m:"{{ '"+m[1]+".webp' | asset_url }}",s)
    s=re.sub(r"\{\{ '([^'\[]*)\[\[en\|\|bg\]\]([^']*)' \| asset_url \}\}",lambda m:"{% if bg %}{{ '"+m[1]+"bg"+m[2]+"' | asset_url }}{% else %}{{ '"+m[1]+"en"+m[2]+"' | asset_url }}{% endif %}",s)
    return re.sub(r'\[\[(.*?)\|\|(.*?)\]\]',lambda m:'{% if bg %}'+m[2]+'{% else %}'+m[1]+'{% endif %}',s,flags=re.S)
def local(s,l):
    s=s.replace('@@',l);s=re.sub(r'%%([^%]+)%%',r'assets/\1.webp',s);return re.sub(r'\[\[(.*?)\|\|(.*?)\]\]',lambda m:m[1 if l=='en' else 2],s,flags=re.S)
for f,s in OUT.items():
    x=HEAD+CSS+liquid(s)+'\n'+(JS if 'hero' not in f else '')
    if f in SCH: x+='\n{% schema %}\n'+SCH[f]+'\n{% endschema %}\n'
    assert '[[' not in x and '%%' not in x,f
    open(f'{T}/{f}','w').write(x)
for f in ('nc-show.css','nc-show.js','nc-apply-demo.js'): shutil.copy(R+'/site/src/'+f,T+'/assets/'+f)
for f in glob.glob(R+'/assets/shots/*.webp'): shutil.copy(f,T+'/assets/');shutil.copy(f,L+'/assets/')
for f in ('nc-show.css','nc-show.js'): shutil.copy(R+'/site/src/'+f,L+'/assets/')
shutil.copy(R+'/site/ref/st.css',L+'/assets/st.css')
for f in glob.glob(R+'/assets/fonts/*'): shutil.copy(f,L+'/assets/nd-'+os.path.basename(f))
FF=''
for n,w in (('Unbounded','200 900'),('Onest','100 900')):
    for r,u in (('latin','U+0000-02FF,U+2000-206F,U+20AC'),('cyrillic','U+0301,U+0400-04FF,U+2116')):
        f=f'nc-{n.lower()}-{r}.woff2';shutil.copy(R+'/site/ref/fonts/'+f,L+'/assets/'+f);FF+=f"@font-face{{font-family:{n};src:url(assets/{f}) format('woff2');font-weight:{w};font-display:swap;unicode-range:{u}}}"
def svcpart(k):
    s=svcdemos();m=re.search(r"\{%- (?:if|elsif) s == '"+k+r"'[^%]*-%\}\n(.*?)\n\{%- (?:elsif|endif)",s,re.S);return m[1]
def page(name,body):
    for l in ('en','bg'):
        b=local(body,l);assert '[[' not in b,name
        open(f'{L}/{name}.{l}.html','w').write(f'''<!doctype html><html lang="{l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{name}</title><style>{FF}:root{{--font-heading--family:Unbounded,sans-serif;--font-body--family:Onest,sans-serif}}body{{margin:0;background:#f6f4ef}}.visually-hidden{{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}}</style><link rel="stylesheet" href="assets/st.css"><link rel="stylesheet" href="assets/nc-show.css"></head><body><main id="nd-main">{b}</main><script src="assets/nc-show.js" defer></script></body></html>''')
HERO='''<div class="st st-hero"><div class="st-wrap"><div class="st-hero__grid"><div><h1 class="st-h1">[[Your business deserves a professional website.||Вашият бизнес заслужава професионален сайт.]]</h1><p class="st-lead" style="margin-top:22px">[[We design, build, redesign and look after websites for businesses in different industries.||Проектираме, изработваме, обновяваме и поддържаме сайтове за фирми от различни браншове.]]</p><div class="st-actions"><a class="st-btn st-btn--red" href="#">[[Calculate your price||Изчислете цената]]</a><a class="st-btn st-btn--line" href="#">[[See our work||Вижте проектите]]</a></div></div>'''+collage()+'''</div></div></div>'''
page('home',HERO+OUT['sections/st-experience.liquid']);page('work',OUT['sections/st-work.liquid'])
for k in ('business','ecommerce','premium','signature','launch','redesign','care','hotels','beauty','realestate','stores'): page('svc-'+k,svcpart(k))
print('ok',{f:len(open(f'{T}/{f}').read())//1024 for f in OUT},'KB')
