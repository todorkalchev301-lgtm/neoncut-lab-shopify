# Builds every demo for local tests (dist/local) and for the Shopify theme (dist/theme).
from PIL import Image
import re,os,shutil,sys,glob
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W={'torq':dict(brand='TORQ',ind='automotive',svc='signature',en=('TORQ | Car service studio demo by NEONCUT LAB','Fictional car service website by NEONCUT LAB: running 3D engine, price estimates and a simulated booking.'),bg=('TORQ | Демо сайт на автосервиз от NEONCUT LAB','Измислен сайт на автосервиз от NEONCUT LAB: работещ 3D двигател, ориентировъчни цени и симулирано записване.'),fonts=[('Sofia Sans Extra Condensed','sofia-sans-extra-condensed','100 900'),('Sofia Sans','sofia-sans','100 900')],theme='#1D3B3F'),
'origin':dict(brand='ORIGIN',ind='cafe',svc='launch',en=('ORIGIN | Coffee roastery demo by NEONCUT LAB','Fictional coffee roastery by NEONCUT LAB: choose by taste, six coffee pages, brewing amounts and an order enquiry.'),bg=('ORIGIN | Демо на пекарна за кафе от NEONCUT LAB','Измислена пекарна за кафе от NEONCUT LAB: избор по вкус, шест страници за кафе, количества за приготвяне и заявка за поръчка.'),fonts=[('Vollkorn','vollkorn','400 900'),('Golos Text','golos-text','400 900')],theme='#C7D8DE'),
'revive':dict(brand='REVIVE',ind='services',svc='redesign',en=('REVIVE | Website redesign demo by NEONCUT LAB','One fictional garden company, two working websites: the old one and the redesign, with measured differences.'),bg=('REVIVE | Демо на редизайн от NEONCUT LAB','Една измислена фирма за градини и два работещи сайта: старият и новият след редизайн, с измерени разлики.'),fonts=[('Brygada 1918','brygada-1918','400 700'),('Commissioner','commissioner','100 900')],theme='#17321F'),
'care':dict(brand='CARE CENTER',ind='services',svc='care',en=('CARE CENTER | Website maintenance demo by NEONCUT LAB','Sample maintenance dashboard with simulated data: history, checks, speed, requests, monthly report and plan coverage.'),bg=('CARE CENTER | Демо на поддръжка на сайт от NEONCUT LAB','Примерно табло за поддръжка със симулирани данни: история, проверки, скорост, заявки, месечен отчет и обхват на плановете.'),fonts=[('IBM Plex Sans','ibm-plex-sans','100 700')],theme='#FFD21F'),
'optimize':dict(brand='OPTIMIZE',ind='services',svc='editing',en=('OPTIMIZE | Website editing demo by NEONCUT LAB','Correct a sample page yourself: text, pictures, phone layout and technical improvements, with before and after.'),bg=('OPTIMIZE | Демо на редакция на сайт от NEONCUT LAB','Поправете сами примерна страница: текст, снимки, изглед на телефон и технически подобрения, с преди и след.'),fonts=[('Inter Tight','inter-tight','100 900')],theme='#D11F2D'),
'nexora':dict(brand='NEXORA',ind='services',svc='custom',en=('NEXORA | Custom web application demo by NEONCUT LAB','A working sample application for a lift service company: accounts, requests, schedule, quotes and reports.'),bg=('NEXORA | Демо на уеб приложение от NEONCUT LAB','Работещо примерно приложение за фирма за асансьори: профили, заявки, график, оферти и отчети.'),fonts=[('Wix Madefor Text','wix-madefor-text','400 800')],theme='#38221A'),
'aurel':dict(brand='AUREL',ind='ecommerce',svc='ecommerce',en=('AUREL | Online shop demo by NEONCUT LAB','Fictional body care shop by NEONCUT LAB: catalogue, filters, search, variants, wishlist, cart and simulated checkout.'),bg=('AUREL | Демо онлайн магазин от NEONCUT LAB','Измислен магазин за грижа за тялото от NEONCUT LAB: каталог, филтри, търсене, варианти, любими, количка и симулирана поръчка.'),fonts=[('Yeseva One','yeseva-one','400'),('Mulish','mulish','200 1000')],theme='#F2CF63'),
'solvara':dict(brand='SOLVARA',ind='hotel',svc='premium',en=('SOLVARA | Boutique hotel demo by NEONCUT LAB','Fictional seaside hotel by NEONCUT LAB: rooms, galleries, dates, guests, transparent price and simulated booking.'),bg=('SOLVARA | Демо сайт на бутиков хотел от NEONCUT LAB','Измислен хотел край морето от NEONCUT LAB: стаи, галерии, дати, гости, ясна цена и симулирана резервация.'),fonts=[('Forum','forum','400'),('Manrope','manrope','200 800')],theme='#14323C'),
'estora':dict(brand='ESTORA',ind='realestate',svc='business',en=('ESTORA | Real estate demo by NEONCUT LAB','Fictional property agency by NEONCUT LAB: search, filters, drawn map, floor plans, favourites and a mortgage calculator.'),bg=('ESTORA | Демо сайт за имоти от NEONCUT LAB','Измислена агенция за имоти от NEONCUT LAB: търсене, филтри, карта, планове, любими и ипотечен калкулатор.'),fonts=[('Geologica','geologica','100 900'),('Cormorant Garamond','cormorant-garamond','300 700')],theme='#0F2C25'),
'elorisse':dict(brand='ÉLORISSE',ind='beauty',svc='premium',en=('ÉLORISSE | Beauty studio demo by NEONCUT LAB','Fictional beauty studio by NEONCUT LAB: treatments, clear prices, specialists and a simulated booking.'),bg=('ÉLORISSE | Демо сайт на студио за красота от NEONCUT LAB','Измислено студио за красота от NEONCUT LAB: процедури, ясни цени, специалисти и симулирано записване.'),fonts=[('Oranienbaum','oranienbaum','400'),('Ysabeau','ysabeau','1 1000')],theme='#173A3C')}
LAT='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
CYR='U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'
def ffile(slug,sub,w): return f"{slug}-{sub}-{'400' if w=='400' else 'wght'}-normal.woff2"
SAMP=("Six coffees, roasted in small batches every Tuesday and Friday. You tell us what you like, we send the bag.","Шест кафета, изпечени на малки партиди всеки вторник и петък. Вие казвате какъв вкус обичате, ние изпращаме пакета.")
SERIF={'Vollkorn','Brygada 1918','Cormorant Garamond','Forum','Oranienbaum','Yeseva One'}
_FB={}
def fallback(n,s,w):
    # system font with the same widths and line box, so the page does not jump when the web font arrives
    if n in _FB: return _FB[n]
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    def wid(F,t):
        x=0
        for c in t:
            for f in F:
                m=f.getBestCmap()
                if ord(c) in m: x+=f['hmtx'][m[ord(c)]][0]/f['head'].unitsPerEm; break
        return x
    se=n in SERIF; base='/usr/share/fonts/truetype/liberation/Liberation'+('Serif' if se else 'Sans')
    loc={True:(['Times New Roman','Liberation Serif','Noto Serif'],['Times New Roman Bold','Liberation Serif Bold','Noto Serif Bold']),False:(['Arial','Liberation Sans','Roboto'],['Arial Bold','Liberation Sans Bold','Roboto Bold'])}[se]
    out=''
    for i,(rng,wt,fl) in enumerate((('100 550',400,base+'-Regular.ttf'),('551 1000',700,base+'-Bold.ttf'))):
        F=[]
        for sub in ('latin','cyrillic'):
            f=TTFont(f'{R}/assets/fonts/'+ffile(s,sub,w))
            if 'fvar' in f:
                a=f['fvar'].axes[0]; f=instancer.instantiateVariableFont(f,{x.axisTag:(max(x.minValue,min(x.maxValue,(900 if n=='Vollkorn' and i else wt))) if x.axisTag=='wght' else x.defaultValue) for x in f['fvar'].axes})
            F.append(f)
        B=[TTFont(fl)]; k=sum(wid(F,t)/wid(B,t) for t in SAMP)/2; h=F[0]['hhea']; u=F[0]['head'].unitsPerEm
        out+=f"@font-face{{font-family:'{n} F';src:{','.join('local(%r)'%x for x in loc[i])};font-weight:{rng};size-adjust:{k*100:.1f}%;ascent-override:{h.ascent/u/k*100:.1f}%;descent-override:{-h.descent/u/k*100:.1f}%;line-gap-override:{h.lineGap/u/k*100:.1f}%}}\n"
    _FB[n]=out; return out
def fonts(d,url):
    return '\n'.join(f"@font-face{{font-family:'{n}';src:url({url(ffile(s,sub,w))}) format('woff2');font-weight:{w};font-display:swap;unicode-range:{u}}}" for n,s,w in d['fonts'] for sub,u in (('latin',LAT),('cyrillic',CYR)))+'\n'+''.join(fallback(*x) for x in d['fonts'])
def PRE(k):
    x={'nexora':('nx-shaft',1600,'(max-width:900px) 100vw, 55vw'),'optimize':('op-lane',0,'(max-width:700px) 90vw, 50vw')}.get(k)
    if not x: return ''
    u=lambda e:"{{ 'nd-"+x[0]+e+".webp' | asset_url | split: '?' | first }}"
    return f'<link rel="preload" as="image" fetchpriority="high" imagesrcset="{u("-s")} 640w, {u("-m")} 960w'+(f', {u("")} {x[1]}w' if x[1] else '')+f'" imagesizes="{x[2]}">\n'
def bar(L):
    full=L('This is a fictional demonstration project by NEONCUT LAB. Bookings, orders and payments are simulated.','Това е измислен демонстрационен проект на NEONCUT LAB. Резервациите, поръчките и плащанията са симулирани.')
    short=L('Fictional demo by NEONCUT LAB. Nothing here is real.','Измислено демо на NEONCUT LAB. Нищо тук не е реално.')
    return full,short
PK={'origin': 'launch', 'revive': 'redesign', 'care': 'care', 'optimize': 'editing', 'nexora': 'custom', 'torq': 'business', 'aurel': 'ecommerce', 'solvara': 'premium', 'estora': 'business', 'elorisse': 'premium'}
IND={'origin': 'cafe', 'revive': 'services', 'care': 'services', 'optimize': 'services', 'nexora': 'services', 'torq': 'automotive', 'aurel': 'shop', 'solvara': 'hotel', 'estora': 'realestate', 'elorisse': 'beauty'}
def page(d,k,mode):
    b=open(f'{R}/src/{k}/page.html').read()
    if mode=='theme':
        L=lambda e,g:'{% if bg %}'+g+'{% else %}'+e+'{% endif %}'; img=lambda n:"{{ 'nd-"+n+".webp' | asset_url }}"
    else:
        L=lambda e,g:g if mode=='bg' else e; img=lambda n:'assets/nd-'+n+'.webp'
    b=re.sub(r'\[\[(.*?)\|\|(.*?)\]\]',lambda m:L(m.group(1),m.group(2)),b,flags=re.S)
    # name@ picks the picture for the page language
    b=re.sub(r'src="%%([a-z0-9-]+)@%%"',lambda m:(lambda one:L(one('en'),one('bg')))(lambda g:f'src="{img(m.group(1)+"-"+g)}" srcset="{img(m.group(1)+"-"+g+"-s")} 720w, {img(m.group(1)+"-"+g)} 1440w" sizes="100vw"'),b)
    def rs(m):
        t=m.group(0); n=m.group(1); sm=f'{R}/assets/img/{n}-s.webp'
        if 'srcset=' in t or not os.path.exists(sm): return t
        fw=Image.open(f'{R}/assets/img/{n}.webp').width; sw=Image.open(sm).width
        sizes='(max-width:700px) 88vw, 100vw' if ('fetchpriority' in t or 'data-h=' in t) else '(max-width:700px) 88vw, 1200px'
        return t.replace(f'src="%%{n}%%"', f'src="%%{n}%%" srcset="%%{n}-s%% {sw}w, '+(f'%%{n}-m%% 960w, ' if fw>960 else '')+f'%%{n}%% {fw}w" sizes="{sizes}"')
    b=re.sub(r'<img\b[^>]*?src="%%([a-z0-9-]+)%%"[^>]*>',rs,b)
    b=re.sub(r'%%([a-z0-9-]+)%%',lambda m:img(m.group(1)),b)
    f,s=bar(L); q=f"package={PK[k]}&amp;industry={IND[k]}&amp;demo={k}"
    if mode=='theme': work,like,lang="{{ routes.root_url | append: '/pages/work' | replace: '//', '/' }}","{{ routes.root_url | append: '/pages/website-blueprint' | replace: '//', '/' }}?"+q,"<a class=\"nd-lang\" href=\"{% if bg %}/pages/{{ page.handle }}{% else %}/bg/pages/{{ page.handle }}{% endif %}\" data-lang-link=\"{% if bg %}en{% else %}bg{% endif %}\" hreflang=\"{% if bg %}en{% else %}bg{% endif %}\" lang=\"{% if bg %}en{% else %}bg{% endif %}\" aria-label=\"{% if bg %}EN, switch to English{% else %}BG, превключване на български{% endif %}\">{% if bg %}EN{% else %}BG{% endif %}</a>"
    else:
        o='en' if mode=='bg' else 'bg'; pre='/bg' if mode=='bg' else ''
        work,like,lang=pre+'/pages/work',pre+'/pages/website-blueprint?'+q,f'<a class="nd-lang" href="{k}.{o}.html" data-lang-link="{o}" hreflang="{o}" lang="{o}" aria-label="'+('EN, switch to English' if o=='en' else 'BG, превключване на български')+f'">{o.upper()}</a>'
    B=f'''<aside class="nd-bar" aria-label="{L('Demo notice','Бележка за демото')}"><a href="{work}" data-return>{L('All projects','Всички проекти')}</a><p><span class="nd-full">{f}</span><span class="nd-short">{s}</span></p><a class="nd-like" href="{like}">{L('Request a Blueprint for a Similar Website','Заявете план за подобен сайт')}</a>{lang}</aside>'''
    return f'''<a class="nd-skip" href="#nd-main">{L('Skip to content','Към съдържанието')}</a>\n{b}\n<div id="nd-live" role="status" aria-live="polite"></div>\n{B}'''
IM=lambda u:'<script type="importmap">{"imports":{"three":"'+('./' if u.startswith('assets/') else '')+u+'"}}</script>'
EN=lambda u:' data-engine="'+u('nd-torq-engine.js')+'" data-roomenv="'+u('vx-roomenv.js')+'"'
def mid():
    # one more size between the phone thumbnail and the full picture
    for f in glob.glob(R+'/assets/img/*.webp'):
        if re.search(r'-(s|m)\.webp$',f) or 'rv-shot' in f or not os.path.exists(f[:-5]+'-s.webp'): continue
        o=f[:-5]+'-m.webp'
        if os.path.exists(o) and os.path.getmtime(o)>=os.path.getmtime(f): continue
        im=Image.open(f)
        if im.width>960: im.convert('RGB').resize((960,round(im.height*960/im.width)),Image.LANCZOS).save(o,quality=70,method=5)
def main():
    mid()
    lo,th=f'{R}/dist/local',f'{R}/dist/theme'
    for p in (lo+'/assets',th+'/assets',th+'/layout',th+'/sections',th+'/templates'): os.makedirs(p,exist_ok=True)
    for f in glob.glob(R+'/assets/fonts/*'): shutil.copy(f,lo+'/assets/nd-'+os.path.basename(f))
    for f in glob.glob(R+'/assets/img/*')+glob.glob(R+'/assets/vendor/*'): shutil.copy(f,lo+'/assets/'+('' if '/vendor/' in f else 'nd-')+os.path.basename(f))
    for k,d in W.items():
        if not os.path.exists(f'{R}/src/{k}/page.html'): continue
        css=open(R+'/src/core/nd-core.css').read()+open(f'{R}/src/{k}/{k}.css').read()
        css=re.sub(r'/\*.*?\*/','',css,flags=re.S); css=re.sub(r'\n+','\n',css)
        for n,_,_ in d['fonts']: css=re.sub(r'(["\'])'+re.escape(n)+r'\1',lambda m:m.group(0)+','+m.group(1)+n+' F'+m.group(1),css)
        js=open(R+'/src/core/nd-core.js').read()+open(f'{R}/src/{k}/{k}.js').read()
        open(f'{lo}/assets/nd-{k}.css','w').write(css); open(f'{lo}/assets/nd-{k}.js','w').write(js)
        shutil.copy(f'{lo}/assets/nd-{k}.css',th+'/assets/'); shutil.copy(f'{lo}/assets/nd-{k}.js',th+'/assets/')
        for m in glob.glob(f'{R}/src/{k}/*.mjs'):
            for t in (lo,th): shutil.copy(m,t+'/assets/nd-'+os.path.basename(m)[:-4]+'.js')
        for lang in ('en','bg'):
            T=d[lang]
            open(f'{lo}/{k}.{lang}.html','w').write(f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>{T[0]}</title><meta name="description" content="{T[1]}"><meta name="theme-color" content="{d['theme']}"><style>{fonts(d,lambda f:'assets/nd-'+f)}</style><link rel="stylesheet" href="assets/nd-{k}.css">{IM('assets/vx-three.module.min.js') if k=='torq' else ''}</head><body{' class="nx-out"' if k=='nexora' else ''} data-demo="{k}" data-brand="{d['brand']}" data-assets="assets/"{EN(lambda f:'./assets/'+f) if k=='torq' else ''}>{page(d,k,lang)}<script src="assets/nd-{k}.js" defer></script></body></html>''')
        open(f'{th}/sections/nd-{k}.liquid','w').write("{%- liquid\n  assign bg = false\n  if request.locale.iso_code == 'bg'\n    assign bg = true\n  endif\n-%}\n"+page(d,k,'theme')+'\n{% schema %}\n{"name":"Demo '+d['brand']+'"}\n{% endschema %}\n')
        open(f'{th}/templates/page.demo-{k}.json','w').write('{"layout":"nd-'+k+'","sections":{"main":{"type":"nd-'+k+'","settings":{}}},"order":["main"]}\n')
        fl=ffile(d['fonts'][0][1],'latin',d['fonts'][0][2]); fc=ffile(d['fonts'][0][1],'cyrillic',d['fonts'][0][2])
        open(f'{th}/layout/nd-{k}.liquid','w').write(f'''<!doctype html>
<html lang="{{{{ request.locale.iso_code }}}}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
{{%- if request.locale.iso_code == 'bg' %}}<title>{d['bg'][0]}</title><meta name="description" content="{d['bg'][1]}">{{% else %}}<title>{d['en'][0]}</title><meta name="description" content="{d['en'][1]}">{{% endif -%}}
<link rel="canonical" href="{{{{ canonical_url }}}}">
<meta name="theme-color" content="{d['theme']}">
{{%- if settings.favicon != blank %}}<link rel="icon" type="image/png" href="{{{{ settings.favicon | image_url: width: 32, height: 32 }}}}">{{% endif %}}
<link rel="preload" as="font" type="font/woff2" crossorigin href="{{% if request.locale.iso_code == 'bg' %}}{{{{ 'nd-{fc}' | asset_url }}}}{{% else %}}{{{{ 'nd-{fl}' | asset_url }}}}{{% endif %}}">
{('<link rel="preload" media="(min-width:900px)" as="font" type="font/woff2" crossorigin href="{% if request.locale.iso_code == \'bg\' %}{{ \'nd-manrope-cyrillic-wght-normal.woff2\' | asset_url }}{% else %}{{ \'nd-manrope-latin-wght-normal.woff2\' | asset_url }}{% endif %}">'+chr(10)) if k=='solvara' else ''}<style>{fonts(d,lambda f:"{{ 'nd-"+f+"' | asset_url }}")}</style>
{PRE(k)}{{{{ 'nd-{k}.css' | asset_url | stylesheet_tag }}}}
{IM("{{ 'vx-three.module.min.js' | asset_url }}") if k=='torq' else ''}
{{{{ content_for_header }}}}
</head>
<body{' class="nx-out"' if k=='nexora' else ''} data-demo="{k}" data-brand="{d['brand']}" data-assets="{{{{ 'nd-{k}.css' | asset_url | split: 'nd-{k}.css' | first }}}}"{EN(lambda f:"{{ '"+f+"' | asset_url }}") if k=='torq' else ''}>
{{{{ content_for_layout }}}}
<script src="{{{{ 'nd-{k}.js' | asset_url }}}}" defer></script>
</body>
</html>
''')
        print(k,'css',len(css)//1024,'KB js',len(js)//1024,'KB')
main()
