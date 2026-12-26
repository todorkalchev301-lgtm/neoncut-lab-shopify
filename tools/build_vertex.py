# VERTEX demo: 13 real pages in two languages, written as Shopify Liquid into dist/theme (tested through the local render server)
import sys,os,re,json,shutil
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path[:0]=[R+'/tools',R+'/src/vertex6']
import build as B
from data import P,S,G
TH=R+'/dist/theme';D=dict(fonts=[('Finlandica','finlandica','400 700')])
def b2(t):return re.sub(r'\[\[(.*?)\|\|(.*?)\]\]',lambda m:'{% if bg %}'+m.group(2)+'{% else %}'+m.group(1)+'{% endif %}',t,flags=re.S)
T=lambda p:f'[[{p[0]}||{p[1]}]]' if p[0]!=p[1] else p[0]
U=lambda h='':"{{ r }}/pages/construction-demo"+('-'+h if h else '')
SZ={'duskp':(1000,1400),'detail':(1200,1500),'linden2':(1200,1500),'kestrel2':(1200,1500),'aster2':(1200,1500)}
SQ={'court','steel','clad','roof','linden3','northgate2','loft'}
def dim(n):
    f=f'{R}/assets/img/v6-{n}.webp'
    if os.path.exists(f):return Image.open(f).size
    return SZ.get(n) or ((1600,1100) if n in SQ else (2000,1125))
A=lambda n:"{{ '"+n+"' | asset_url }}"
def srcs(n):w=dim(n)[0];return f"{A('nd-v6-'+n+'-s.webp')} 640w, {A('nd-v6-'+n+'-m.webp')} 960w, {A('nd-v6-'+n+'.webp')} {w}w"
def pic(n,alt,sizes='100vw',eager=0,cls='',phone=None):
    if not eager:sizes='(max-width:700px) 88vw, 100vw' if sizes=='100vw' else sizes.replace('(max-width:700px) 100vw','(max-width:700px) 88vw')
    w,h=dim(n);a=T(alt) if isinstance(alt,tuple) else alt
    i=f'''<img src="{A('nd-v6-'+n+'.webp')}" srcset="{srcs(n)}" sizes="{sizes}" width="{w}" height="{h}" alt="{a}"{' class="'+cls+'"' if cls else ''} {'fetchpriority="high"' if eager else 'loading="lazy"'} decoding="async">'''
    if phone:pw,ph=dim(phone);i=f'''<picture><source media="(max-width:700px)" srcset="{srcs(phone)}" sizes="100vw" width="{pw}" height="{ph}">{i}</picture>'''
    return i
def elev(p):return f'''<figure class="v-el" tabindex="0" role="group" aria-label="[[Elevation||Фасаден чертеж]]"><img src="{A('nd-vx-el-'+p['el']+'.webp')}" srcset="{A('nd-vx-el-'+p['el']+'-s.webp')} 1200w, {A('nd-vx-el-'+p['el']+'.webp')} 2600w" sizes="(max-width:700px) 180vw, 92vw" alt="{T(('Line drawing: ','Чертеж: '))}{T(p['elc'])}" loading="lazy" decoding="async" width="2600" height="{EH[p['el']]}"></figure>'''
EH={p['el']:Image.open(f"{R}/assets/img/vx-el-{p['el']}.webp").height for p in P}
BY={p['h']:p for p in P}
ICO={'l':'<path d="M9.5 5 4.5 9.5l5 4.5M5 9.5h9a5.5 5.5 0 0 1 0 11h-2"/>','r':'<path d="m14.5 5 5 4.500-5 4.500M19 9.500h-9a5.500 5.500 0 0 0 0 11h2"/>','+':'<path d="M12 5v14M5 12h14"/>','-':'<path d="M5 12h14"/>','play':'<path d="M7 4.500v15l12-7.500z" fill="currentColor" stroke="none"/>','pause':'<path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" fill="currentColor" stroke="none"/>'}
ic=lambda k:f'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6">{ICO[k]}</svg>'
ST=[(('Foundations','Основи'),('Months 1 to 4','Месеци 1 до 4'),('The pit is 3.2 m deep and held back by a sheet pile wall. The base slab is poured in two parts while the tower crane goes up beside it.','Изкопът е дълбок 3,2 м и е укрепен с шпунтова стена. Фундаментната плоча се излива на две части, а до нея се издига кулокранът.')),
(('Structure','Конструкция'),('Months 4 to 9','Месеци 4 до 9'),('Two concrete cores keep the building stiff. The steel frame follows them, one floor every six working days.','Две бетонни ядра държат сградата устойчива. Стоманената конструкция ги следва с един етаж на всеки шест работни дни.')),
(('Facade','Фасада'),('Months 9 to 14','Месеци 9 до 14'),('Frames of pale concrete arrive with the glass already in place, so the rooms behind them are dry from the first day.','Рамките от светъл бетон пристигат с монтиран стъклопакет и помещенията зад тях са на сухо от първия ден.')),
(('Completed','Завършена сграда'),('Month 19','Месец 19'),('Courtyard, glass pavilion and roof terrace are ready. The client receives the keys and the full as built drawings.','Вътрешният двор, стъкленият павилион и покривната тераса са готови. Клиентът получава ключовете и пълната екзекутивна документация.'))]
def model():
    ph=''.join(f'<div class="v-m__p" data-pic="{i}"{" hidden" if i else ""}>'+pic('s'+str(i+1),(f'Meridian, {ST[i][0][0].lower()}',f'Meridian, етап {ST[i][0][1].lower()}'),'100vw')+'</div>' for i in range(4))
    bt=''.join(f'<button type="button" data-stage="{i}" aria-pressed="{"true" if i==0 else "false"}"><b>{T(s[0])}</b><span>{T(s[1])}</span></button>' for i,s in enumerate(ST))
    tx=''.join(f'<p data-text="{i}"{" hidden" if i else ""}>{T(s[2])}</p>' for i,s in enumerate(ST))
    return f'''<section class="v-m" id="model" data-model data-src="{A('vx-3d.js')}" data-sky="{A('nd-vx-sky.webp')}" data-label="[[Live 3D model of Meridian. The arrow keys turn it.||Жив 3D модел на Meridian. Завърта се със стрелките.]]">
<div class="v-w v-m__h"><h2>[[Meridian, from the pit to the last tree||Meridian, от изкопа до последното дърво]]</h2><p>[[A live model in your browser. Play the construction, move along the timeline or turn the building.||Жив модел във вашия браузър. Пуснете строежа, преместете се по времевата линия или завъртете сградата.]]</p></div>
<div class="v-m__v" data-view>{ph}<p class="v-m__s" data-status role="status"></p></div>
<div class="v-w v-m__c"><div class="v-m__t"><button type="button" class="v-play" data-autoplay aria-pressed="false">{ic('play')}{ic('pause')}<span data-play-t>[[Play the construction||Пуснете строежа]]</span></button>
<div class="v-m__r"><button type="button" data-dusk aria-pressed="false">[[Evening light||Вечерна светлина]]</button><span class="v-m__i"><button type="button" data-turn="-0.45" aria-label="[[Turn left||Завъртете наляво]]">{ic('l')}</button><button type="button" data-turn="0.45" aria-label="[[Turn right||Завъртете надясно]]">{ic('r')}</button><button type="button" data-zoom="0.82" aria-label="[[Closer||Приближете]]">{ic('+')}</button><button type="button" data-zoom="1.22" aria-label="[[Further away||Отдалечете]]">{ic('-')}</button></span><button type="button" data-reset>[[First view||Начален изглед]]</button></div></div>
<label class="v-sr" for="v-time">[[Position in the construction||Момент от строежа]]</label><input id="v-time" type="range" min="0" max="3" step="0.01" value="0" data-time aria-valuetext="{T(ST[0][0])}">
<div class="v-m__b" role="group" aria-label="[[Stages||Етапи]]">{bt}</div><div class="v-m__x" aria-live="polite">{tx}</div></div></section>'''
def ba():
    return f'''<div class="v-ba" data-ba style="--p:50%">{pic('fafter',BY['foundry']['alt'],'100vw')}<div class="v-ba__b">{pic('fbefore',('The foundry before the renovation','Леярната преди реновацията'),'100vw')}</div><span class="v-ba__l">2022</span><span class="v-ba__l v-ba__l--r">2025</span><i aria-hidden="true"></i><input type="range" min="0" max="100" value="50" aria-label="[[Compare before and after||Сравнете преди и след]]"></div>'''
def est():
    ty=[('residential',('Homes','Жилища'),950,1350),('commercial',('Offices and healthcare','Офиси и здравеопазване'),1200,1750),('industrial',('Halls and logistics','Халета и логистика'),650,950),('renovation',('Renovation','Реновация'),450,900)]
    t=''.join(f'<label class="v-r"><input type="radio" name="type" value="{k}" data-lo="{a}" data-hi="{b}"{" checked" if i==0 else ""}><span>{T(n)}</span></label>' for i,(k,n,a,b) in enumerate(ty))
    s=''.join(f'<label class="v-r"><input type="radio" name="spec" value="{k}"{" checked" if i==0 else ""}><span>{T(n)}</span></label>' for i,(k,n) in enumerate((('1',('Solid','Стандартно')),('1.18',('Higher','По-високо')),('1.4',('Exceptional','Представително')))))
    a=''.join(f'<label class="v-r"><input type="checkbox" name="add" value="{k}"><span>{T(n)}</span></label>' for k,n in (('0.09',('Design and permits','Проектиране и разрешителни')),('0.12',('Basement','Подземен етаж')),('0.05',('Solar roof','Соларен покрив'))))
    return f'''<section class="v-w v-est" id="estimate"><div><h2>[[What would yours cost?||Колко би струвал вашият обект?]]</h2><p>[[Three choices are enough for a first range. The exact price follows after we have seen the site and the drawings.||За първа ориентировъчна сума са достатъчни три избора. Точната цена идва, след като видим терена и чертежите.]]</p></div>
<form data-est onsubmit="return false"><fieldset><legend>[[What do you want to build?||Какво искате да построите?]]</legend><div class="v-rs">{t}</div></fieldset>
<div class="v-f"><label for="v-area">[[Floor area||Разгъната площ]]</label><output for="v-area" data-area-out>2 500 m²</output><input id="v-area" type="range" min="300" max="20000" step="100" value="2500" data-area></div>
<fieldset><legend>[[Standard of finish||Ниво на изпълнение]]</legend><div class="v-rs">{s}</div></fieldset><fieldset><legend>[[Add||Добавете]]</legend><div class="v-rs">{a}</div></fieldset>
<div class="v-est__o" aria-live="polite"><p>[[First range, without VAT||Ориентировъчна сума без ДДС]]</p><strong data-out-range></strong><p data-out-time></p><a class="v-b" href="{U('quote')}" data-est-link>[[Request a quote with these figures||Поискайте оферта с тези данни]]</a><small>[[Sample rates of a fictional company.||Примерни цени на измислена компания.]]</small></div></form></section>'''
def card(p,cls='',sizes='(max-width:700px) 100vw, 50vw',tag='h3',img=None):
    return f'''<a class="v-card {cls}" href="{U(p['h'])}" data-cat="{p['cat']}">{pic(img or p['hero'],p['alt'] if not img else [a for n,a in p['g'] if n==img][0],sizes)}<span class="v-card__t"><{tag}>{p['n']}</{tag}><span>{T(p['k'])}, {T(p['loc'])}, {p['y']}</span></span></a>'''
CTA=f'''<section class="v-w v-cta"><h2>[[Tell us what you want to build.||Разкажете ни какво искате да построите.]]</h2><div><p>[[Four short steps. A project lead reads every request and answers within two working days.||Четири кратки стъпки. Ръководител на проекти чете всяко запитване и отговаря до два работни дни.]]</p><a class="v-b" href="{U('quote')}">[[Request a quote||Поискайте оферта]]</a></div></section>'''
def home():
    return f'''<section class="v-hero">{pic('dusk',BY['meridian']['alt'],'100vw',1,'','duskp')}<div class="v-hero__t"><h1>[[Buildings that are ready on the day you need them.||Сгради, готови в деня, в който са ви нужни.]]</h1><p>[[Vertex designs and builds homes, workplaces, industrial halls and bridges. One project lead runs your job from the first drawing to the keys.||Vertex проектира и строи жилища, офиси, халета и мостове. Един ръководител води вашия обект от първия чертеж до ключовете.]]</p></div><a class="v-hero__c" href="{U('meridian')}">[[Meridian, Harbour Quarter||Meridian, Пристанищен квартал]]</a></section>
<section class="v-w v-say"><h2>[[We draw a building completely before we start digging. That is where time and money are saved.||Изчертаваме сградата докрай, преди да започнем да копаем. Там се печелят времето и парите.]]</h2><p>[[Below is the south elevation of Meridian. The site team takes its dimensions from the same model, the factory uses it for the facade frames, and the pictures on this page come from it too.||Отдолу е южната фасада на Meridian. От същия модел обектът взема размерите си, заводът произвежда фасадните рамки, от него идват и изображенията на тази страница.]]</p></section>
{elev(BY['meridian'])}
<section class="v-sel"><div class="v-w v-hd"><h2>[[Projects||Проекти]]</h2><a href="{U('projects')}">[[All six projects||Всички шест проекта]]</a></div>
{card(BY['linden'],'v-card--full','100vw')}<div class="v-w v-sel__g">{card(BY['aster'],'v-card--p','(max-width:700px) 100vw, 38vw',img='aster2')}{card(BY['kestrel'],'','(max-width:700px) 100vw, 56vw')}</div></section>
{model()}
<section class="v-w v-sv"><h2>[[What we do||Какво правим]]</h2><ul>{''.join(f'<li><h3><a href="{U("services")}#s{i+1}">{T(s[0])}</a></h3><p>{T(s[1])}</p></li>' for i,s in enumerate(S))}</ul></section>
<section class="v-fd"><div class="v-w v-hd v-hd--t"><h2>[[Foundry Lane, the same street three years apart||Foundry Lane, същата улица три години по-късно]]</h2><p>[[Drag the line across the picture. <a href="{U('foundry')}">Read about the project</a>||Плъзнете линията по изображението. <a href="{U('foundry')}">Прочетете за проекта</a>]]</p></div>{ba()}</section>
{est()}{CTA}'''.replace('{U(','{U(')
def projects():
    F=[('all',('All','Всички')),('residential',('Homes','Жилища')),('commercial',('Offices and healthcare','Офиси и здравеопазване')),('industrial',('Industry','Индустрия')),('infrastructure',('Bridges','Мостове')),('renovation',('Renovation','Реновация'))]
    fb=''.join(f'<button type="button" data-f="{k}" aria-pressed="{"true" if k=="all" else "false"}">{T(n)}</button>' for k,n in F)
    rows=''.join(f'''<tr data-cat="{p['cat']}"><th scope="row"><a href="{U(p['h'])}">{p['n']}</a></th><td>{T(p['k'])}</td><td>{T(p['loc'])}</td><td>{T(p['facts'][1][1])}</td><td>{p['y']}</td></tr>''' for p in P)
    return f'''<section class="v-w v-top"><h1>[[Projects||Проекти]]</h1><p>[[Six buildings that show how we think. The facts and the drawings come from one model for each project.||Шест обекта, които показват как мислим. За всеки проект данните и чертежите идват от един общ модел.]]</p></section>
<div class="v-w v-flt"><div role="group" aria-label="[[Type of building||Вид сграда]]">{fb}</div><p data-count-out aria-live="polite">[[6 projects||6 проекта]]</p><div class="v-flt__v" role="group" aria-label="[[View||Изглед]]"><button type="button" data-v="grid" aria-pressed="true">[[Pictures||Изображения]]</button><button type="button" data-v="list" aria-pressed="false">[[Table||Таблица]]</button></div></div>
<div class="v-w v-grid" data-grid>{''.join(card(p,'','(max-width:700px) 100vw, 48vw','h2') for p in P)}</div>
<div class="v-w v-tbl" data-list hidden><table><thead><tr><th scope="col">[[Project||Проект]]</th><th scope="col">[[Type||Вид]]</th><th scope="col">[[Place||Място]]</th><th scope="col">[[Size||Размер]]</th><th scope="col">[[Year||Година]]</th></tr></thead><tbody>{rows}</tbody></table></div>{CTA}'''
def project(p):
    i=P.index(p);nx=P[(i+1)%6];pv=P[i-1]
    facts=''.join(f'<div><dt>{T(a)}</dt><dd>{T(b)}</dd></div>' for a,b in p['facts'])
    tx=''.join(f'<h2>{T(a)}</h2><p>{T(b)}</p>' for a,b in p['t'])
    gg=''.join(f'''<figure class="{'v-g--p' if dim(n)[1]>dim(n)[0] else ''}"><button type="button" data-open aria-label="[[Enlarge: ||Увеличете: ]]{T(a)}">{pic(n,a,'(max-width:700px) 100vw, 60vw')}</button><figcaption>{T(a)}</figcaption></figure>''' for n,a in p['g'])
    num=''.join(f'<li><b>{T((a,a.replace(" m"," м").replace(" h"," ч").replace("%"," %")))}</b> {T((b,c))}</li>' for a,b,c in p['num'])
    ex=''
    if p['h']=='meridian':ex=f'''<section class="v-w v-lk"><h2>[[Watch it being built||Вижте как се строи]]</h2><p>[[The same building as a live model, in four stages. <a href="{U()}#model">Open the model</a>||Същата сграда като жив модел в четири етапа. <a href="{U()}#model">Отворете модела</a>]]</p></section>'''
    if p['h']=='foundry':ex=f'''<section class="v-fd"><div class="v-w v-hd v-hd--t"><h2>[[2022 and 2025||2022 и 2025]]</h2><p>[[Drag the line across the picture, or use the arrow keys.||Плъзнете линията по изображението или използвайте стрелките.]]</p></div>{ba()}</section>'''
    return f'''<section class="v-w v-top v-top--p"><h1>{p['n']}</h1><p>{T(p['lead'])}</p></section>
<div class="v-bleed">{pic(p['hero'],p['alt'],'100vw',1,'',p.get('heroP'))}</div>
<section class="v-w v-pr"><dl>{facts}</dl><div class="v-tx">{tx}</div></section>
{elev(p)}<p class="v-w v-cap">{T(p['elc'])}. [[Drawn from the project model.||Чертежът е изведен от модела на проекта.]]</p>
<section class="v-w v-gal v-gal--{len(p['g'])}" data-gal>{gg}</section>
<ul class="v-w v-num">{num}</ul>{ex}
<nav class="v-next" aria-label="[[More projects||Още проекти]]"><a href="{U(nx['h'])}">{pic(nx['hero'],nx['alt'],'100vw')}<span><small>[[Next project||Следващ проект]]</small>{nx['n']}</span></a><p class="v-w"><a href="{U(pv['h'])}">[[Previous: ||Предишен: ]]{pv['n']}</a><a href="{U('projects')}">[[All projects||Всички проекти]]</a></p></nav>'''
def services():
    im={0:('steel',BY['meridian']['g'][3][1]),1:('court',BY['meridian']['g'][0][1]),2:('loft',BY['foundry']['g'][0][1]),3:('aster2',BY['aster']['g'][0][1]),4:('fbefore',('The foundry before the renovation','Леярната преди реновацията')),5:('kestrel2',BY['kestrel']['g'][0][1])}
    r=''
    for i,(n,t,l,q) in enumerate(S):
        r+=f'''<section class="v-w v-s" id="s{i+1}"><div class="v-s__t"><h2>{T(n)}</h2><p>{T(t)}</p><ul>{''.join('<li>'+T(x)+'</li>' for x in l)}</ul><p class="v-s__l"><a href="{U(q)}">[[See it in ||Вижте в ]]{BY[q]['n']}</a><a href="{U('quote')}?service={i+1}">[[Ask for a quote||Поискайте оферта]]</a></p></div><figure>{pic(im[i][0],im[i][1],'(max-width:700px) 100vw, 52vw',i==0)}</figure></section>'''
    return f'''<section class="v-w v-top"><h1>[[Services||Услуги]]</h1><p>[[Six ways to work with us. Most clients start with one and add another when the project calls for it.||Шест начина да работим заедно. Повечето клиенти започват с един и добавят друг, когато проектът го изисква.]]</p></section>{r}{CTA}'''
def process():
    ax=''.join(f'<span style="left:{m/19*100:.2f}%">{m}</span>' for m in (1,4,7,10,13,16,19))
    rw=''.join(f'''<button type="button" data-g="{i}" aria-pressed="{'true' if i==3 else 'false'}" style="--a:{a/19*100:.2f}%;--b:{(e-a)/19*100:.2f}%"><span>{T(n)}</span><i aria-hidden="true"></i></button>''' for i,(n,a,e,_,_) in enumerate(G))
    tx=''.join(f'''<div data-gt="{i}"{'' if i==3 else ' hidden'}><h2>{T(n)}</h2><p class="v-gt__m">[[Months ||Месеци ]]{a+1}[[ to || до ]]{e}</p><p>{T(t)}</p><p><b>[[Your decision||Вашето решение]]</b><br>{T([x.rstrip('.')+'.' for x in d])}</p></div>''' if e-a>1 else f'''<div data-gt="{i}" hidden><h2>{T(n)}</h2><p class="v-gt__m">[[Month ||Месец ]]{e}</p><p>{T(t)}</p><p><b>[[Your decision||Вашето решение]]</b><br>{T([x.rstrip('.')+'.' for x in d])}</p></div>''' for i,(n,a,e,t,d) in enumerate(G))
    rep=f'''<article class="v-rep" aria-labelledby="rep-h"><header><p><b>Vertex</b><span>Meridian</span></p><h3 id="rep-h">[[Weekly report 47||Седмичен отчет 47]]</h3><p>[[16 to 20 November 2026. Site manager: M. Dahl||16 до 20 ноември 2026 г. Технически ръководител: М. Дал]]</p></header>
<table><tbody><tr><th scope="row">[[Programme||График]]</th><td>[[Facade frames 118 of 152. Two days ahead of plan.||Фасадни рамки: 118 от 152. Два дни преди графика.]]</td></tr><tr><th scope="row">[[Cost||Разходи]]</th><td>[[Committed €11.42M of €14.80M. The reserve is untouched.||Договорени 11,42 млн. € от 14,80 млн. €. Резервът не е използван.]]</td></tr><tr><th scope="row">[[Quality||Качество]]</th><td>[[14 inspections, 1 remark: sealant at axis 7, corrected on Thursday.||14 проверки, 1 забележка: уплътнение при ос 7, отстранена в четвъртък.]]</td></tr><tr><th scope="row">[[Safety||Безопасност]]</th><td>[[No incidents. 61 people on site on average.||Без инциденти. Средно 61 души на обекта.]]</td></tr><tr><th scope="row">[[We need from you||Нужно ни е от вас]]</th><td>[[The colour of the lift doors, by Friday 27 November.||Цветът на асансьорните врати до петък, 27 ноември.]]</td></tr></tbody></table>
<figure>{pic('clad',('Facade frames on the short side of Meridian','Фасадни рамки по късата страна на Meridian'),'(max-width:700px) 92vw, 44vw')}<figcaption>[[Friday, 20 November, 15:40||Петък, 20 ноември, 15:40 ч.]]</figcaption></figure><p class="v-rep__n">[[Sample report with sample figures.||Примерен отчет с примерни данни.]]</p></article>'''
    return f'''<section class="v-w v-top"><h1>[[How a project runs||Как протича един проект]]</h1><p>[[This is the programme of Meridian, 19 months from the first meeting to the keys. Choose a stage to see what happens and what we need from you.||Това е графикът на Meridian, 19 месеца от първата среща до ключовете. Изберете етап, за да видите какво се случва и какво очакваме от вас.]]</p></section>
<section class="v-w v-gantt" data-gantt aria-label="[[Programme||График]]"><div class="v-gantt__a" aria-hidden="true"><b>[[Month||Месец]]</b><div>{ax}</div></div><div class="v-gantt__r">{rw}</div><div class="v-gt" aria-live="polite">{tx}</div></section>
{model()}
<section class="v-w v-wk"><div><h2>[[What you receive every Friday||Какво получавате всеки петък]]</h2><p>[[Two pages, always in the same order, so that the important things are easy to find. You never have to ask how the site is doing.||Две страници, винаги в един и същ ред, за да намирате важното лесно. Не се налага да питате как върви обектът.]]</p><p>[[If a decision is needed from you, it stands at the bottom with a date beside it.||Ако е нужно ваше решение, то е най-отдолу с дата до него.]]</p></div>{rep}</section>{CTA}'''
def about():
    V=[(('We say the difficult things early.','Казваме трудните неща навреме.'),('A delay you hear about in March can be solved. The same delay in September is only an excuse.','Закъснение, за което научите през март, може да се навакса. Същото закъснение през септември е само оправдание.')),
       (('We put engineers in charge.','При нас ръководят инженери.'),('The person who runs your site can read the drawings, check the calculation and call the factory.','Човекът, който води обекта ви, може да прочете чертежа, да провери изчислението и да се обади в завода.')),
       (('We take on few sites at once.','Работим по малко обекти наведнъж.'),('Every site gets its own manager. When all of them are busy, we tell you when the next one is free.','Всеки обект има собствен технически ръководител. Когато всички са заети, ви казваме кога ще се освободи следващият.')),
       (('We come back.','Връщаме се.'),('Six and twelve months after the handover we walk the building with you and put right what has moved, cracked or settled.','Шест и дванадесет месеца след предаването обикаляме сградата заедно с вас и поправяме каквото се е разместило, напукало или слегнало.'))]
    return f'''<section class="v-w v-top"><h1>[[About Vertex||За Vertex]]</h1><p>[[A construction company led by engineers, founded in 1998 in a rented room at the Old Docks.||Строителна компания, ръководена от инженери, основана през 1998 г. в наето помещение на Старите докове.]]</p></section>
<div class="v-bleed">{pic('steel',BY['meridian']['g'][3][1],'100vw',1)}</div>
<section class="v-w v-pr"><h2 class="v-pr__h">[[How it started||Как започна]]</h2><div class="v-tx"><p>[[Six site engineers had spent years solving the same problems on other people's sites: drawings that arrived late, prices that changed, clients who heard about it last. They believed that most of it could be settled at a table, before the first truck arrived.||Шестима технически ръководители с години решаваха едни и същи проблеми на чужди обекти: чертежи, които закъсняват, цени, които се менят, и клиенти, които научават последни. Вярваха, че повечето от това може да се уреди на масата, преди да пристигне първият камион.]]</p><p>[[That is still how we work. Design managers, cost planners and site managers sit in the same room. A question from the site is answered the same day, by someone who knows the building.||Така работим и днес. Ръководителите по проектирането, специалистите по разходите и техническите ръководители седят в една стая. Въпрос от обекта получава отговор същия ден от човек, който познава сградата.]]</p></div></section>
<section class="v-w v-val"><h2>[[What you can expect from us||Какво да очаквате от нас]]</h2><dl>{''.join(f'<div><dt>{T(a)}</dt><dd>{T(b)}</dd></div>' for a,b in V)}</dl></section>
<div class="v-w v-two"><figure>{pic('fafter',BY['foundry']['alt'],'(max-width:700px) 100vw, 58vw')}<figcaption>[[Our office is on the ground floor of Foundry Lane, a building we renovated ourselves.||Офисът ни е на партера на Foundry Lane, сграда, която сами реновирахме.]]</figcaption></figure><figure>{pic('detail',BY['meridian']['g'][1][1],'(max-width:700px) 100vw, 34vw')}<figcaption>{T(BY['meridian']['g'][1][1])}</figcaption></figure></div>{CTA}'''
def field(n,l,t='text',req=1,ac='',x=''):
    lab=T(l)+('' if req else '[[ (optional)|| (по желание)]]')
    if t=='area':c=f'<textarea id="f-{n}" name="{n}" rows="5"{" required" if req else ""}></textarea>'
    elif t=='select':c=f'<select id="f-{n}" name="{n}"{" required" if req else ""}>{x}</select>'
    else:c=f'<input id="f-{n}" name="{n}" type="{t}"{" required" if req else ""}{" autocomplete="+chr(34)+ac+chr(34) if ac else ""} {x}>'
    return f'<div class="v-fl"><label for="f-{n}">{lab}</label>{c}<p class="v-e" data-err="{n}" id="e-{n}"></p></div>'
def contact():
    return f'''<section class="v-w v-top"><h1>[[Contact||Контакти]]</h1><p>[[Write to the person who will run your project. There is no call centre in between.||Пишете направо на човека, който ще води проекта ви. Между вас няма кол център.]]</p></section>
<section class="v-w v-ct"><dl><div><dt>[[New projects||Нови проекти]]</dt><dd>projects@vertex.example</dd></div><div><dt>[[Office||Офис]]</dt><dd>[[14 Foundry Lane, Old Docks||Foundry Lane 14, Старите докове]]<br>[[Monday to Friday, 8:00 to 18:00||Понеделник до петък, 8:00 до 18:00 ч.]]</dd></div><div><dt>[[Working with us||Работа при нас]]</dt><dd>careers@vertex.example</dd></div><div><dt>[[Planning a building?||Планирате сграда?]]</dt><dd><a href="{U('quote')}">[[Request a quote in four steps||Поискайте оферта в четири стъпки]]</a></dd></div></dl>
<form data-demo-form novalidate><h2>[[Send a message||Изпратете съобщение]]</h2>{field('name',('Your name','Вашето име'),'text',1,'name')}{field('email',('Email','Имейл'),'email',1,'email')}{field('message',('Message','Съобщение'),'area')}<button type="submit" class="v-b">[[Send||Изпратете]]</button><p class="v-hint">[[The form is simulated and sends nothing.||Формулярът е симулиран и не изпраща нищо.]]</p><div data-done hidden tabindex="-1" class="v-done"><h3>[[Thank you. The message is complete.||Благодарим. Съобщението е попълнено.]]</h3><p>[[On a real website it would now be with a project lead. In this demonstration nothing was sent.||В истински сайт то вече щеше да е при ръководител на проекти. В тази демонстрация нищо не беше изпратено.]]</p><button type="button" class="v-b v-b--l" data-again>[[Write another||Напишете ново]]</button></div></form></section>
<div class="v-bleed">{pic('fafter',BY['foundry']['alt'],'100vw')}</div>'''
def quote():
    o=lambda xs:''.join(f'<option value="{T(x) if i else ""}">{T(x)}</option>' for i,x in enumerate(xs))
    rad=lambda n,xs:''.join(f'<label class="v-r"><input type="radio" name="{n}" value="{T(x)}"><span>{T(x)}</span></label>' for x in xs)
    st=[('Project','Проект'),('Size and time','Размер и срок'),('Contact','Контакт'),('Review','Преглед')]
    return f'''<section class="v-w v-q"><div class="v-q__a"><h1>[[Request a quote||Поискайте оферта]]</h1><p>[[It takes about two minutes. Your answers stay in this browser, so you can stop and continue later.||Отнема около две минути. Отговорите ви остават в този браузър и можете да продължите по-късно.]]</p><ol data-prog>{''.join(f'<li{" aria-current=step" if i==0 else ""}>{T(s)}</li>' for i,s in enumerate(st))}</ol></div>
<form data-steps novalidate>
<div data-step="0"><h2 tabindex="-1">[[What do you want to build?||Какво искате да построите?]]</h2><fieldset><legend>[[Type of project||Вид на проекта]]</legend><div class="v-rs">{rad('type',[('Homes','Жилища'),('Offices or healthcare','Офиси или здравеопазване'),('Industry or logistics','Индустрия или логистика'),('Renovation','Реновация'),('Bridge or public space','Мост или обществено пространство'),('Something else','Нещо друго')])}</div><p class="v-e" data-err="type"></p></fieldset><fieldset><legend>[[Where are you now?||Докъде сте стигнали?]]</legend><div class="v-rs">{rad('stage',[('An idea','Идея'),('Design has started','Проектирането е започнало'),('Permit granted','Има разрешение за строеж'),('Ready to compare offers','Готови сме да сравним оферти')])}</div><p class="v-e" data-err="stage"></p></fieldset></div>
<div data-step="1" hidden><h2 tabindex="-1">[[How large, and when?||Колко голям и кога?]]</h2>{field('site',('Where is the site?','Къде е обектът?'))}{field('area',('Floor area in m², roughly','Приблизителна площ в m²'),'number',1,'','min="20" inputmode="numeric"')}{field('budget',('Budget','Бюджет'),'select',1,'',o([('Choose a range','Изберете диапазон'),('Under €1M','Под 1 млн. €'),('€1M to €5M','От 1 до 5 млн. €'),('€5M to €20M','От 5 до 20 млн. €'),('Over €20M','Над 20 млн. €'),('Not decided','Още не е решен')]))}{field('start',('When would you like to start?','Кога бихте искали да започнем?'),'select',1,'',o([('Choose a period','Изберете период'),('Within 3 months','До 3 месеца'),('In 3 to 6 months','След 3 до 6 месеца'),('In 6 to 12 months','След 6 до 12 месеца'),('Later','По-късно')]))}</div>
<div data-step="2" hidden><h2 tabindex="-1">[[How do we reach you?||Как да се свържем с вас?]]</h2>{field('name',('Name','Име'),'text',1,'name')}{field('company',('Company','Фирма'),'text',0,'organization')}{field('email',('Email','Имейл'),'email',1,'email')}{field('phone',('Phone','Телефон'),'tel',0,'tel')}{field('notes',('What else should we know?','Какво друго е добре да знаем?'),'area',0)}</div>
<div data-step="3" hidden><h2 tabindex="-1">[[Is everything correct?||Всичко ли е вярно?]]</h2><dl data-review></dl><label class="v-c"><input type="checkbox" name="ok"><span>[[I understand that this is a demonstration and nothing will be sent.||Разбирам, че това е демонстрация и нищо няма да бъде изпратено.]]</span></label><p class="v-e" data-err="ok"></p></div>
<div data-done hidden tabindex="-1" class="v-done"><h2>[[Your request is complete.||Запитването ви е попълнено.]]</h2><p>[[On a real website a project lead would now have it, and you would receive a confirmation with a reference number. In this demonstration nothing was sent.||В истински сайт то вече щеше да е при ръководител на проекти, а вие щяхте да получите потвърждение с номер. В тази демонстрация нищо не беше изпратено.]]</p><p><button type="button" class="v-b v-b--l" data-restart>[[Start again||Започнете отначало]]</button></p></div>
<div class="v-q__n"><button type="button" class="v-b v-b--l" data-back hidden>[[Back||Назад]]</button><button type="button" class="v-b" data-next data-last="[[Finish||Завършете]]">[[Continue||Продължете]]</button></div></form></section>'''
PG={'home':('',('Vertex, design and construction','Vertex, проектиране и строителство')),'projects':('projects',('Projects','Проекти')),'services':('services',('Services','Услуги')),'process':('process',('How a project runs','Как протича един проект')),'about':('about',('About','За нас')),'contact':('contact',('Contact','Контакти')),'quote':('quote',('Request a quote','Поискайте оферта'))}
HD="{%- assign bg = false -%}{%- if request.locale.iso_code == 'bg' -%}{%- assign bg = true -%}{%- endif -%}{%- assign r = routes.root_url -%}{%- if r == '/' -%}{%- assign r = '' -%}{%- endif -%}\n"
PRE={'home':('dusk','duskp'),'services':('steel',None),'about':('steel',None)}
def pre(n,ph=None):
    f=lambda k,med:f'<link rel="preload" as="image" fetchpriority="high" imagesrcset="{srcs(k)}" imagesizes="100vw"{med}>'
    return (f(n,' media="(min-width:701px)"')+f(ph,' media="(max-width:700px)"')) if ph else f(n,'')
def layout():
    nav=[('projects',('Projects','Проекти')),('services',('Services','Услуги')),('process',('Process','Как работим')),('about',('About','За нас')),('contact',('Contact','Контакти'))]
    prj=' or '.join(f"page.handle == 'construction-demo-{p['h']}'" for p in P)
    li=''.join(f'''<a href="{U(h)}"{{% if page.handle == 'construction-demo-{h}'{' or '+prj if h=='projects' else ''} %}} aria-current="page"{{% endif %}}>{T(n)}</a>''' for h,n in nav)
    ti="{%- case page.handle -%}"+''.join(f"{{%- when 'construction-demo{'-'+h if h else ''}' -%}}{T(t)}" for k,(h,t) in PG.items())+''.join(f"{{%- when 'construction-demo-{p['h']}' -%}}{p['n']}" for p in P)+"{%- else -%}Vertex{%- endcase -%}"
    de="{%- case page.handle -%}"+''.join(f"{{%- when 'construction-demo-{p['h']}' -%}}{T(p['lead'])}" for p in P)+"{%- else -%}[[Fictional construction company by NEONCUT LAB: a live 3D model of a building, six projects, an estimate and a quote form.||Измислена строителна компания от NEONCUT LAB: жив 3D модел на сграда, шест проекта, ориентировъчна цена и заявка за оферта.]]{%- endcase -%}"
    pr="{%- case page.handle -%}"+f"{{%- when 'construction-demo' -%}}{pre('dusk','duskp')}"+f"{{%- when 'construction-demo-about' -%}}{pre('steel')}"+''.join(f"{{%- when 'construction-demo-{p['h']}' -%}}{pre(p['hero'],p.get('heroP'))}" for p in P)+"{%- endcase -%}"
    n=T(('A demonstration project by NEONCUT LAB. Orders and bookings are simulated.','Демонстрационен проект на NEONCUT LAB. Поръчките и резервациите са симулирани.'));work="{{ r }}/pages/work";like="{{ r }}/pages/website-blueprint?package=signature&amp;industry=construction&amp;demo=vertex"
    sc=B.SCOPE['vertex'];lis=lambda x:''.join('<li>'+T(e)+'</li>' for e in x)
    af=lambda f:"{{ '"+f+"' | asset_url }}"
    core=open(R+'/src/core/nd-core.css').read();bar=''.join(l+'\n' for l in core.split('\n') if re.match(r'^(@media.*)?\{?\.?(nd-bar|nd-end)|^\.nd-(bar|end)|^@media\((max-width:900px|max-width:700px)\)\{\.nd-(end|bar)',l))
    css=bar+open(R+'/src/vertex6/vx.css').read();css=re.sub(r'/\*.*?\*/','',css,flags=re.S);css=re.sub(r"'Finlandica'","'Finlandica','Finlandica F'",css);open(TH+'/assets/vx.css','w').write(css)
    return HD+f'''<!doctype html>
<html lang="{{{{ request.locale.iso_code }}}}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow"><meta name="theme-color" content="#FFFFFF">
<title>{ti}{{%- unless page.handle == 'construction-demo' -%}}{{{{ ' | Vertex' }}}}{{%- endunless -%}}</title><meta name="description" content="{de}"><link rel="canonical" href="{{{{ canonical_url }}}}">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%23fff' d='M0 0h32v32H0z'/%3E%3Cpath d='M4 5h5l7 17 7-17h5L18.500 28h-5z' fill='%239A3A24'/%3E%3C/svg%3E">
<link rel="preload" as="font" type="font/woff2" crossorigin href="{{% if bg %}}{af('nd-finlandica-cyrillic-wght-normal.woff2')}{{% else %}}{af('nd-finlandica-latin-wght-normal.woff2')}{{% endif %}}">
{pr}
<style>{B.fonts(D,lambda f:af('nd-'+f))}</style>
<link rel="stylesheet" href="{af('vx.css')}">
<script type="importmap">{{"imports":{{"three":"{af('vx-three.module.min.js')}","./vx-orbit.js":"{af('vx-orbit.js')}","./vx-model.js":"{af('vx-model.js')}"}}}}</script>
{{{{ content_for_header }}}}
<script src="{af('vx.js')}" defer></script>
</head>
<body class="vx{{% if page.handle == 'construction-demo' %}} vx-home{{% endif %}}">
<a class="v-skip" href="#main">[[Skip to content||Към съдържанието]]</a>
<div class="nd-bar" role="region" aria-label="[[About this demonstration||За тази демонстрация]]"><a href="{work}" data-return>[[<span>Back to projects</span><span>Projects</span>||<span>Към проектите</span><span>Проекти</span>]]</a><p>{n}</p><a class="nd-lang" href="{{% if bg %}}/pages/{{{{ page.handle }}}}{{% else %}}/bg/pages/{{{{ page.handle }}}}{{% endif %}}" data-lang-link="{{% if bg %}}en{{% else %}}bg{{% endif %}}" hreflang="{{% if bg %}}en{{% else %}}bg{{% endif %}}" lang="{{% if bg %}}en{{% else %}}bg{{% endif %}}" aria-label="[[BG, превключване на български||EN, switch to English]]">[[BG||EN]]</a></div>
<header class="v-h" data-hdr><a class="v-logo" href="{U()}" translate="no"{{% if page.handle == 'construction-demo' %}} aria-current="page"{{% endif %}}>Vertex</a><button type="button" class="v-mb" data-menu aria-expanded="false" aria-controls="vx-nav"><span>[[Menu||Меню]]</span><span>[[Close||Затвори]]</span></button><nav id="vx-nav" aria-label="[[Main||Основна навигация]]">{li}<a class="v-h__q" href="{U('quote')}"{{% if page.handle == 'construction-demo-quote' %}} aria-current="page"{{% endif %}}>[[Request a quote||Поискайте оферта]]</a></nav></header>
<main id="main" tabindex="-1">{{{{ content_for_layout }}}}</main>
<footer class="v-ft"><div class="v-w"><p class="v-ft__a"><b translate="no">Vertex</b><br>[[14 Foundry Lane, Old Docks||Foundry Lane 14, Старите докове]]<br>projects@vertex.example</p><nav aria-label="[[Footer||Долна навигация]]">{''.join(f'<a href="{U(h)}">{T(t)}</a>' for h,t in nav)}<a href="{U('quote')}">[[Request a quote||Поискайте оферта]]</a></nav><p>[[Vertex is a fictional company. Projects, people and figures are samples, and the pictures are visualisations made for this website.||Vertex е измислена компания. Проектите, хората и числата са примерни, а изображенията са визуализации, създадени за този сайт.]]</p></div></footer>
<aside class="nd-end" aria-label="[[About this demonstration||За тази демонстрация]]"><p>{n}</p><details><summary>[[What such a website includes||Какво включва подобен сайт]]</summary><div><section><h2>{T(sc['in_t'])}</h2><ul>{lis(sc['in'])}</ul></section><section><h2>[[Paid separately||Заплаща се отделно]]</h2><ul>{lis(sc['ex'])}</ul></section></div></details><p class="nd-end-l"><a href="{like}" class="nd-like">[[Request a Blueprint for a Similar Website||Заявете план за подобен сайт]]</a><a href="{work}">[[Back to projects||Към проектите]]</a></p></aside>
</body>
</html>
'''
def w(n,t):open(TH+'/'+n,'w').write(b2(t))
def sec(n,t):w(f'sections/vx-{n}.liquid',HD+t+'\n{% schema %}\n{"name":"VX '+n+'","settings":[]}\n{% endschema %}\n')
def main():
    for d in ('layout','sections','templates','assets'):os.makedirs(TH+'/'+d,exist_ok=True)
    w('layout/vertex.liquid',layout())
    for k,f in dict(home=home,projects=projects,services=services,process=process,about=about,contact=contact,quote=quote).items():sec(k,f())
    sec('project','{%- case page.handle -%}'+''.join(f"\n{{%- when 'construction-demo-{p['h']}' -%}}\n"+project(p) for p in P)+'\n{%- endcase -%}')
    for k in list(PG)+['project']:open(f'{TH}/templates/page.vx-{k}.json','w').write('{"layout":"vertex","sections":{"main":{"type":"vx-'+k+'","settings":{}}},"order":["main"]}\n')
    for a,b in (('vertex6/vx.js','vx.js'),('vertex/assets__vx-3d.js','vx-3d.js'),('vertex/assets__vx-model.js','vx-model.js'),('vertex/assets__vx-orbit.js','vx-orbit.js')):shutil.copy(f'{R}/src/{a}',f'{TH}/assets/{b}')
    B.mid()
    for f in os.listdir(R+'/assets/img'):
        if f.startswith(('v6-','vx-el-','vx-sky')):shutil.copy(f'{R}/assets/img/{f}',f'{TH}/assets/nd-{f}')
    for f in ('latin','cyrillic'):shutil.copy(f'{R}/assets/fonts/finlandica-{f}-wght-normal.woff2',f'{TH}/assets/nd-finlandica-{f}-wght-normal.woff2')
    shutil.copy(R+'/assets/vendor/vx-three.module.min.js',TH+'/assets/')
    print('vertex built')
if __name__=='__main__':main()
