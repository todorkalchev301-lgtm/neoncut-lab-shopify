#!/usr/bin/env python3
"""Portfolio, home showcase and demo rows on service and industry pages (V5.5). Rerunnable. Data: pf55data.py"""
import re,os,shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from pf56data import D,SV,BR
T='theme/'
def two(s):
    m=re.fullmatch(r'\[\[(.*?)\|\|(.*?)\]\]',s,re.S);assert m,s;return m[1],m[2]
def L(s): return re.sub(r'\[\[(.*?)\|\|(.*?)\]\]',lambda m:'{% if bg %}'+m[2]+'{% else %}'+m[1]+'{% endif %}',s,flags=re.S)
out=["""{%- comment -%}
  One demo website, in one of three shapes. Built by v55/pf55.py from v55/pf55data.py.
  k: demo key, bg: Bulgarian, mode: row (portfolio, service pages), tab and pan (home showcase),
  h: heading tag for the name, open: details open, first: load the pictures first
{%- endcomment -%}
{%- assign nt = '' -%}
{%- case k -%}"""]
for d in D:
    out.append("{%%- when '%s' -%%}"%d['k'])
    out.append("{%%- liquid\n  assign n = '%s'\n  assign u = '%s'\n  assign sv = '%s'\n  assign c = '%s'\n  assign t = '%s'\n  assign q = 'package=%s%s&amp;demo=%s'\n  assign tg = '%s %s'\n  if bg"%(d['n'],d['u'],d['svc'],d['c'],d['t'],d['pk'],'&amp;industry='+d['bi'] if d['bi'] else '',d['k'],d['sv'],d['br']))
    for i in (1,0):
        for v in 'kind type alt line prob sol note'.split():
            if v=='note' and not d['note']: continue
            x=two(d[v])[i];assert '"' not in x
            out.append('    assign %s = "%s"'%({'note':'nt'}.get(v,v),x))
        for v in 'fn te be inc cu'.split():
            x=[two(a)[i] for a in d[v]];assert not any('|' in a or '"' in a for a in x)
            out.append('    assign %s = "%s"'%(v,'|'.join(x)))
        out.append('  else' if i else '  endif\n-%}')
out.append(L("""{%- endcase -%}
{%- liquid
  assign l = 'en'
  assign r = ''
  if bg
    assign l = 'bg'
    assign r = '/bg'
  endif
  assign f = 'nw-' | append: k | append: '-' | append: l
  assign dd = f | append: '-d.webp' | asset_url
  assign ds = f | append: '-d-s.webp' | asset_url
  assign md = f | append: '-m.webp' | asset_url
  assign ms = f | append: '-m-s.webp' | asset_url
  assign ld = 'lazy'
  if first and mode == 'row'
    assign ld = 'eager'
  endif
  assign h = h | default: 'h2'
  if mode == 'pan'
    assign sd = '(min-width:1000px) 46vw, 70vw'
    assign sm = '(min-width:1000px) 13vw, 19vw'
  else
    assign sd = '(min-width:1000px) 42vw, 70vw'
    assign sm = '(min-width:1000px) 12vw, 19vw'
  endif
-%}
{%- if mode == 'tab' -%}
<button type="button" role="tab" id="nw-t-{{ k }}" aria-controls="nw-p-{{ k }}" aria-selected="{% if first %}true{% else %}false{% endif %}"{% unless first %} tabindex="-1"{% endunless %} style="--c:{{ c }}"><b translate="no">{{ n }}</b><span>{{ type }}</span></button>
{%- else -%}
{%- capture stage -%}<span class="nw-stage"><span class="nw-win"><span class="nw-win__bar" aria-hidden="true"><i></i><i></i><i></i></span><img src="{{ dd }}" srcset="{{ ds }} 760w, {{ dd }} 1440w" sizes="{{ sd }}" width="1440" height="900" alt="{{ alt }}" loading="{{ ld }}"{% if ld == 'eager' %} fetchpriority="high"{% endif %} decoding="async"></span><span class="nw-ph"><img src="{{ md }}" srcset="{{ ms }} 260w, {{ md }} 480w" sizes="{{ sm }}" width="480" height="1039" alt="" loading="{{ ld }}" decoding="async"></span></span>{%- endcapture -%}
{%- if mode == 'pan' -%}
<div role="tabpanel" id="nw-p-{{ k }}" aria-labelledby="nw-t-{{ k }}" class="nw-pan" style="--c:{{ c }};--t:{{ t }}"{% unless first %} hidden{% endunless %}>{{ stage }}<div class="nw-cap"><p>{{ line }}</p><div class="nw-acts"><a class="st-btn st-btn--cap" href="{{ r }}{{ u }}">[[Explore the Website||Разгледайте сайта]]<span class="visually-hidden">: {{ n }}</span></a><a class="nw-like" href="{{ r }}/pages/website-blueprint?{{ q }}">[[Request a Blueprint for a Similar Website||Заявете план за подобен сайт]]<span class="visually-hidden">: {{ kind }}</span></a></div></div></div>
{%- else -%}
<article class="nw-row" data-nw-item="{{ tg }}" id="{{ k }}" style="--c:{{ c }};--t:{{ t }}">
  <a class="nw-row__st" href="{{ r }}{{ u }}" tabindex="-1" aria-hidden="true">{{ stage }}</a>
  <div class="nw-row__b">
    <{{ h }} class="nw-name" translate="no">{{ n }}</{{ h }}>
    <p class="nw-kind"><b>{{ kind }}</b><a href="{{ r }}{{ sv }}">{{ type }}</a></p>
    <dl class="nw-ps"><div><dt>[[The problem||Проблемът]]</dt><dd>{{ prob }}</dd></div><div><dt>[[Our solution||Нашето решение]]</dt><dd>{{ sol }}</dd></div></dl>
    <div class="nw-acts"><a class="st-btn st-btn--ink" href="{{ r }}{{ u }}">[[Explore the Website||Разгледайте сайта]]<span class="visually-hidden">: {{ n }}</span></a><a class="nw-like" href="{{ r }}/pages/website-blueprint?{{ q }}">[[Request a Blueprint for a Similar Website||Заявете план за подобен сайт]]<span class="visually-hidden">: {{ kind }}</span></a></div>
  </div>
  <details class="nw-more-d"{% if open %} open{% endif %}><summary>[[Functions, package and options||Функции, пакет и допълнения]]<span class="visually-hidden">: {{ n }}</span></summary>
    <div class="nw-dt">
      <div><p class="nw-dt__h">[[What it does||Какво може]]</p><ul>{% assign a = fn | split: '|' %}{% for x in a %}<li>{{ x }}</li>{% endfor %}</ul></div>
      <div><p class="nw-dt__h">[[What it shows||Какво показва]]</p><ul>{% assign a = te | split: '|' %}{% for x in a %}<li>{{ x }}</li>{% endfor %}</ul>{% if nt != '' %}<p class="nw-dt__n">{{ nt }}</p>{% endif %}</div>
      <div><p class="nw-dt__h">[[What the customer gains||Какво печели клиентът]]</p><ul>{% assign a = be | split: '|' %}{% for x in a %}<li>{{ x }}</li>{% endfor %}</ul></div>
      <div class="in"><p class="nw-dt__h">{% if k == 'nexora' %}[[How the scope is set||Как се определя обхватът]]{% elsif k == 'care' %}[[Included in the monthly plans||Включено в месечните планове]]{% elsif k == 'optimize' %}[[Included in the service||Включено в услугата]]{% else %}[[Included in the package||Включено в пакета]]{% endif %}</p><ul>{% assign a = inc | split: '|' %}{% for x in a %}<li>{{ x }}</li>{% endfor %}</ul></div>
      <div class="cu"><p class="nw-dt__h">{% if k == 'care' %}[[Only in this example||Само в този пример]]{% else %}[[Optional, with a separate quote||По желание, с отделна оферта]]{% endif %}</p><ul>{% assign a = cu | split: '|' %}{% for x in a %}<li>{{ x }}</li>{% endfor %}</ul></div>
    </div>
  </details>
</article>
{%- endif -%}
{%- endif -%}
"""))
open(T+'snippets/nc-demo.liquid','w').write('\n'.join(out))
HEAD="{%- liquid\n  assign bg = false\n  if request.locale.iso_code == 'bg'\n    assign bg = true\n  endif\n-%}\n{{ 'nc-show.css' | asset_url | stylesheet_tag }}\n"
JS="<script src=\"{{ 'nc-show.js' | asset_url }}\" defer></script>\n"
def schema(n): return '\n{%% schema %%}\n{"name":"%s","class":"st-sec","settings":[],"presets":[{"name":"%s"}]}\n{%% endschema %%}\n'%(n,n)
keys=','.join(d['k'] for d in D)
sel=lambda name,lab,allt,opts:'<label class="nw-sel"><span>%s</span><select data-nw-f="%s"><option value="">%s</option>%s</select></label>'%(lab,name,allt,''.join('<option value="%s">%s</option>'%o for o in opts))
work='''<div class="st nw nw-work"><div class="st-wrap">
  <header class="st-pagehead"><h1 class="st-h1 st-h1--page">[[Eleven demo websites you can try||Единадесет демо сайта, които можете да изпробвате]]</h1><p class="st-lead">[[Each one shows one of our services in a real trade, from a coffee roastery to lift maintenance. The businesses are fictional. Orders, bookings and payments are simulated.||Всеки показва една от нашите услуги в конкретен занаят, от пекарна за кафе до поддръжка на асансьори. Фирмите са измислени, а поръчките, резервациите и плащанията са симулирани.]]</p></header>
  <div class="nw-fbar" data-nw-filter>'''+sel('sv','[[Service||Услуга]]','[[All||Всички]]',SV)+sel('br','[[Industry||Бранш]]','[[All||Всички]]',BR)+'''<p role="status" data-nw-count data-one="[[1 project||1 проект]]" data-many="[[# projects||# проекта]]" data-none="[[No project matches both choices.||Няма проект, който да отговаря и на двете условия.]]">[[11 projects||11 проекта]]</p><button type="button" data-nw-all hidden>[[Show all||Покажете всички]]</button></div>
  <div class="nw-rows" data-nw-list>{%- assign ks = "'''+keys+'''" | split: "," -%}{%- for k in ks -%}{%- render "nc-demo", k: k, bg: bg, mode: "row", first: forloop.first -%}{%- endfor -%}</div>
  <div class="nw-end"><p>[[Client projects are added here only with the client’s permission, and always apart from the demos.||Клиентски проекти добавяме тук само с разрешение на клиента и винаги отделно от демо сайтовете.]] <a href="[[/pages/vertex-case-study||/bg/pages/vertex-case-study]]">[[Read how the VERTEX site was made||Прочетете как е направен сайтът на VERTEX]]</a></p></div>
</div></div>
'''
# hash links used on other pages (#business, #shop, #booking, #three) keep working, see nc-show.js
open(T+'sections/st-work.liquid','w').write(HEAD+L(work)+JS+schema('Studio portfolio'))
show='''<div class="st nw nw-show"><div class="st-wrap">
  <header class="nw-head"><h2 class="st-h2">[[Different businesses. Distinct websites. One high standard.||Различни бизнеси. Различни сайтове. Един висок стандарт.]]</h2><p class="st-lead">[[Every service of ours has a working example. The businesses are fictional, but the websites work, so you can judge us by using them.||Всяка наша услуга има работещ пример. Фирмите са измислени, но сайтовете работят, за да ни оцените, като ги ползвате.]]</p></header>
  {%- assign ks = "'''+keys+'''" | split: "," -%}
  <div class="nw-sw" data-nw-tabs><div class="nw-tabs" role="tablist" aria-label="[[Projects||Проекти]]">{%- for k in ks -%}{%- render "nc-demo", k: k, bg: bg, mode: "tab", first: forloop.first -%}{%- endfor -%}</div><div class="nw-pans">{%- for k in ks -%}{%- assign one = forloop.first -%}{%- render "nc-demo", k: k, bg: bg, mode: "pan", first: one -%}{%- endfor -%}</div></div>
  <p class="nw-more"><a class="st-btn st-btn--red" href="[[/pages/work||/bg/pages/work]]">[[See all projects by service and industry||Вижте проектите по услуга и бранш]]</a></p>
</div></div>
'''
s=L(show).replace('mode: "pan", first: one','mode: "pan", first: one')
open(T+'sections/st-experience.liquid','w').write(HEAD+s+JS+schema('Studio project showcase'))
# service and industry pages
S={'launch':('origin','[[Your whole business on three clear pages||Целият ви бизнес на три ясни страници]]'),
 'business':('torq,estora','[[Two trades, two websites that answer the questions||Два занаята, два сайта, които отговарят на въпросите]]'),
 'premium':('solvara,elorisse','[[Two brands you would recognise without a logo||Две марки, които се разпознават и без лого]]'),
 'ecommerce':('aurel','[[Shop here from the first look to the confirmation||Пазарувайте от първия поглед до потвърждението]]'),
 'signature':('vertex,torq','[[Turn it, open it, see how it works||Завъртете го и вижте как работи]]'),
 'redesign':('revive','[[One company, the old website and the new one||Една фирма, старият сайт и новият]]'),
 'care':('care','[[This is what a month of care looks like||Така изглежда един месец поддръжка]]'),
 'editing':('optimize','[[Make the corrections yourself and see the difference||Направете корекциите сами и вижте разликата]]'),
 'custom':('nexora','[[An application made around the working day||Приложение, направено според работния ден]]'),
 'realestate':('estora','[[See how a buyer finds the right home||Вижте как купувачът намира правилния имот]]'),
 'stores':('aurel','[[Go through a whole order without paying||Минете през цяла поръчка, без да плащате]]'),
 'hotels':('solvara','[[Choose dates and see the full price||Изберете дати и вижте пълната цена]]'),
 'beauty':('elorisse','[[Book an hour with one sentence||Запазете час с едно изречение]]')}
x="{%- comment -%} Demo websites for one service or industry. s: key. Built by v55/pf55.py {%- endcomment -%}\n{%- liquid\n  assign bg = false\n  if request.locale.iso_code == 'bg'\n    assign bg = true\n  endif\n  assign ks = ''\n  case s\n"
for k,(ds,h) in S.items():
    a,b=two(h);x+="    when '%s'\n      assign ks = '%s'\n      if bg\n        assign hd = \"%s\"\n      else\n        assign hd = \"%s\"\n      endif\n"%(k,ds,b,a)
x+="  endcase\n  assign ks = ks | split: ','\n-%}\n{%- if ks.size > 0 -%}\n{{ 'nc-show.css' | asset_url | stylesheet_tag }}\n"+L('''<section class="st nw nw-svc" aria-labelledby="NwSvcH"><div class="st-wrap"><div class="nw-head"><h2 class="st-h2" id="NwSvcH">{{ hd }}</h2><p class="st-lead">{% if ks.size == 1 %}[[A working example for a fictional business. Everything you order, book or send in it is simulated.||Работещ пример за измислена фирма. Всичко, което поръчате, запазите или изпратите в него, е симулирано.]]{% else %}[[Working examples for fictional businesses. Everything you order, book or send in them is simulated.||Работещи примери за измислени фирми. Всичко, което поръчате, запазите или изпратите в тях, е симулирано.]]{% endif %}</p></div>
<div class="nw-rows">{%- for k in ks -%}{%- render "nc-demo", k: k, bg: bg, mode: "row", h: "h3", open: true -%}{%- endfor -%}</div>
<p class="nw-more"><a class="st-btn st-btn--line" href="[[/pages/work||/bg/pages/work]]">[[See all projects by service and industry||Вижте проектите по услуга и бранш]]</a></p></div></section>
''')+"{%- endif -%}\n"
open(T+'snippets/nc-svc-demos.liquid','w').write(x)
# small places
def ed(f,subs):
    p=T+f
    if not os.path.exists(p): shutil.copy('base/'+f,p)
    s=open(p).read()
    for a,b in subs:
        if b and b in s: continue
        n=re.subn(a,lambda m:b,s,flags=re.S) if a.startswith('(?') else (s.replace(a,b),s.count(a))
        if n[1]==0 and not (b==''): raise SystemExit('missing '+f+': '+a[:70])
        s=n[0]
    open(p,'w').write(s)
ed('snippets/nc-hero-sites.liquid',[('три от шестте ни работещи демо сайта за измислени фирми','три от работещите ни демо сайтове за измислени фирми'),('three of our six working demo sites for fictional businesses','three of our working demo sites for fictional businesses')])
ed('sections/st-industry.liquid',[(r'(?s)<p class="st-ind__demo".*?</p>','')])
ed('sections/nc-custom.liquid',[('<section class="st-svcp__b" aria-labelledby="CwHow">',"{%- render 'nc-svc-demos', s: 'custom' -%}\n<section class=\"st-svcp__b\" aria-labelledby=\"CwHow\">")])
print({f:os.path.getsize(T+f)//1024 for f in ('snippets/nc-demo.liquid','sections/st-work.liquid','sections/st-experience.liquid','snippets/nc-svc-demos.liquid')})
