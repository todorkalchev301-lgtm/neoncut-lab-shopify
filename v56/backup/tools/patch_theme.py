import re,io,shutil,glob,os
T='theme-live'
def rd(p): return open(f'{T}/{p}').read()
def wr(p,s): open(f'{T}/{p}','w').write(s)
def sub(p,a,b,n=1):
    s=rd(p); c=s.count(a)
    assert c==n,(p,a[:50],c); wr(p,s.replace(a,b))
# --- one price source: append the add-on price used by the complete bundle
p='snippets/nc-bundle-data.liquid'
for a,b in (('~signature~3~2699','~signature~3~2699~129'),('~business~2~879','~business~2~879~129'),('~launch~1~469','~launch~1~469~59'),
            ('~premium~3~1699','~premium~3~1699~129'),('~ecommerce~3~1899','~ecommerce~3~1899~49'),('~redesign~2~699','~redesign~2~699~47')): sub(p,a,b)
sub(p,'standard bundle price.','standard bundle price~add-on in the complete bundle (same price as the calculator add-on).')
# --- catalogue is authoritative for Google setups and small changes
sub('assets/nc-pcalc.js','an:39,gbp:49','an:47,gbp:59')
sub('sections/nc-pcalc.liquid',"'nc-eur', n: 39, bg: bg","'nc-eur', n: 47, bg: bg")
s=rd('sections/nc-pcalc.liquid'); i=s.index('data-add="gbp"'); j=s.index("</label>",i); s=s[:i]+s[i:j].replace('n: 49,','n: 59,')+s[j:]; wr('sections/nc-pcalc.liquid',s)
sub('sections/st-packages.liquid',"'nc-eur', n: 39, bg: bg","'nc-eur', n: 47, bg: bg")
s=rd('sections/st-packages.liquid'); wr('sections/st-packages.liquid',re.sub(r"(Business Profile.{0,120}?'nc-eur', n: )49",r"\g<1>59",s))
s=rd('sections/st-service.liquid'); s=s.replace('Analytics и Search Console (39','Analytics и Search Console (47').replace('Search Console setup (€39)','Search Console setup (€47)')
s=re.sub(r'(Google Business Profile[^|]{0,60}?)\(49&nbsp;€\)',r'\1(59&nbsp;€)',s); s=re.sub(r'(Google Business Profile[^|]{0,60}?)\(49 €\)',r'\1(59 €)',s); s=re.sub(r'(Google Business Profile[^|]{0,60}?)\(€49\)',r'\1(€59)',s); wr('sections/st-service.liquid',s)
sub('sections/st-svc2.liquid','Промени по 19 € на всеки 30 минути','Малка промяна до 30 минути за 18 €')
sub('sections/st-svc2.liquid','Changes at €19 per 30 minutes','A small change of up to 30 minutes is €18')
# --- hero visual
s=rd('sections/st-hero.liquid'); i=s.index('<div class="st-hero__visual"'); j=s.index('\n    </div>\n  </div>\n</div>',i)
wr('sections/st-hero.liquid', s[:i]+'<div class="st-hero__visual">\n      {% render \'nc-hero-sites\', bg: bg %}'+s[j:])
# --- contextual demos
sub('sections/st-service.liquid',"{%- render 'nc-bundle-offer', h: page.handle -%}","{%- render 'nc-bundle-offer', h: page.handle -%}\n    {%- assign demo_key = page.handle | remove: '-website' | remove: '-3d' -%}\n    {%- render 'nc-svc-demos', s: demo_key -%}")
sub('sections/st-svc2.liquid',"{%- render 'nc-bundle-offer', h: page.handle -%}","{%- render 'nc-bundle-offer', h: page.handle -%}\n    {%- assign demo_key = page.handle | remove: 'website-' -%}\n    {%- if demo_key == 'maintenance' -%}{%- assign demo_key = 'care' -%}{%- endif -%}\n    {%- render 'nc-svc-demos', s: demo_key -%}")
s=rd('sections/st-industry.liquid'); m=re.search(r'\n\{% schema %\}',s)
s=s[:m.start()]+"\n{%- assign demo_key = page.handle | remove: 'for-' -%}\n{%- case demo_key -%}{%- when 'real-estate' -%}{%- assign demo_key = 'realestate' -%}{%- when 'online-stores' -%}{%- assign demo_key = 'stores' -%}{%- when 'beauty-salons' -%}{%- assign demo_key = 'beauty' -%}{%- endcase -%}\n{%- render 'nc-svc-demos', s: demo_key -%}\n"+s[m.start():]; wr('sections/st-industry.liquid',s)
# --- concept form: cars + demo source
p='sections/nc-apply.liquid'
sub(p,'<label class="nc-ap__chip"><input type="radio" name="contact[Industry]" value="Other"','<label class="nc-ap__chip"><input type="radio" name="contact[Industry]" value="Automotive" required><span>{% if bg %}Автомобили и сервизи{% else %}Cars and garages{% endif %}</span></label>\n<label class="nc-ap__chip"><input type="radio" name="contact[Industry]" value="Other"')
sub(p,"<script src=\"{{ 'nc-apply.js' | asset_url }}\" defer></script>","<script src=\"{{ 'nc-apply.js' | asset_url }}\" defer></script>\n<script src=\"{{ 'nc-apply-demo.js' | asset_url }}\" defer></script>\n<style>.nc-ap__from{margin:0 0 18px;padding:12px 14px;border-left:3px solid #c4341b;background:rgb(236 231 221/.7);border-radius:0 8px 8px 0}</style>")
# --- new files
for f in glob.glob('site/theme/sections/*')+glob.glob('site/theme/snippets/*'):
    d=f.replace('site/theme/',''); shutil.copy(f,f'{T}/{d}')
