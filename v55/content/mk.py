# Store texts for the blueprint migration (V5.5). Reads the last API answers, writes pages.jsonl, articles.jsonl and tr.json. Nothing is sent from here.
import json,re,hashlib,glob
TR='/root/.claude/projects/-home-user/f5204729-106a-51dd-9e52-97573d0ecac8'
found={}
def walk(o):
    if isinstance(o,dict):
        if 'translatableContent' in o or 'body' in o: yield o
        for v in o.values(): yield from walk(v)
    elif isinstance(o,list):
        for v in o: yield from walk(v)
P={}  # id -> {en:{key:val}, bg:{key:val}}
full=json.load(open(TR+'/tool-results/mcp-Shopify-graphql_query-vkxsqesgpvon.txt'))
for n in full['data']['translatableResources']['nodes']:
    P[n['resourceId']]={'en':{c['key']:c.get('value') for c in n['translatableContent']},'dg':{c['key']:c['digest'] for c in n['translatableContent']},'bg':{t['key']:t['value'] for t in n['translations']}}
pid=lambda i:'gid://shopify/Page/%d'%i
ok=sum(hashlib.sha256((p['en'][k] or '').encode()).hexdigest()==d for p in P.values() for k,d in p['dg'].items() if p['en'][k]);print('digest = sha256 for',ok,'of',sum(1 for p in P.values() for k in p['dg'] if p['en'][k]))
EN,BG='en','bg'
R=[ # page id, key, language, old, new
(729717965149,'body_html',EN,'how the free preview, payments','how the free website blueprint, payments'),
(729717965149,'body_html',EN,'<h2>3. The free website preview</h2><ul>\n<li>The preview is a free, personalised homepage concept. It costs nothing and creates no obligation, so there is nothing to cancel, pay or refund.</li>\n<li>The preview design remains ours until you order a project based on it. Please do not use it for a live website without an order.</li>\n<li>We may decline an application, for example when the request is outside our services.</li>\n</ul>','<h2>3. The free website blueprint</h2><ul>\n<li>The blueprint is a free, personalised plan and structure for your website. It costs nothing and creates no obligation, so there is nothing to cancel, pay or refund. Design and development are paid services and start only after a written quote.</li>\n<li>The blueprint is yours to keep. You may use it with any developer.</li>\n<li>We may decline an application, for example when the request is outside our services.</li>\n<li>Free website previews we agreed to prepare before 24 December 2026 are delivered as promised. A preview design remains ours until you order a project based on it.</li>\n</ul>'),
(729717965149,'body_html',BG,'условията за безплатната концепция, плащанията','условията за безплатния план за сайт, плащанията'),
(729717965149,'body_html',BG,'<h2>3. Безплатната концепция за сайт</h2><ul><li>Безплатната концепция представлява персонален проект на началната страница. Не струва нищо и не ви задължава, затова няма какво да прекратявате, да плащате или да ви връщаме.</li><li>Дизайнът на концепцията остава наш, докато не поръчате проект въз основа на нея. Не го използвайте за реален сайт без поръчка.</li><li>Можем да откажем заявка, например когато искането е извън услугите ни.</li></ul>','<h2>3. Безплатният план за сайт</h2><ul><li>Планът е безплатен и описва съдържанието и структурата на вашия бъдещ сайт. Не струва нищо и не ви задължава, затова няма какво да прекратявате, да плащате или да ви връщаме. Дизайнът и разработката са платени услуги и започват само след писмена оферта.</li><li>Планът остава за вас. Можете да го използвате и с друг изпълнител.</li><li>Можем да откажем заявка, например когато искането е извън услугите ни.</li><li>Безплатните концепции за сайт, които сме се ангажирали да изготвим преди 24 декември 2026 г., се предават, както е обещано. Дизайнът на такава концепция остава наш, докато не поръчате проект въз основа на нея.</li></ul>'),
(729717997917,'body_html',EN,'We also offer a free, no-obligation website preview.','We also prepare a free, no-obligation website blueprint: a written plan and structure for your website.'),
(729717997917,'body_html',EN,'<h2>5. The free website preview</h2><p>The website preview is a free concept with no obligation. We may decline an application, for example if we cannot help with the project. Using the preview design for a live website requires an order.</p>','<h2>5. The free website blueprint</h2><p>The website blueprint is a free plan with no obligation. It is yours to keep and use. Website design and development are paid services and need a separate order. We may decline an application, for example if we cannot help with the project. Free website previews agreed before 24 December 2026 are delivered as promised, and using a preview design for a live website requires an order.</p>'),
(729717997917,'body_html',BG,'Предлагаме и безплатна концепция за сайт без ангажимент.','Изготвяме и безплатен план за сайт без ангажимент: писмено описание на съдържанието и структурата му.'),
(729717997917,'body_html',BG,'<h2>5. Безплатната концепция за сайт</h2><p>Концепцията за сайт е безплатна и без ангажимент. Можем да откажем заявка, например ако не можем да помогнем с проекта. За да използвате дизайна от концепцията за публичен сайт, е нужна поръчка.</p>','<h2>5. Безплатният план за сайт</h2><p>Планът за сайт е безплатен и без ангажимент. Той остава за вас и можете да го използвате свободно. Дизайнът и разработката на сайта са платени услуги и изискват отделна поръчка. Можем да откажем заявка, например ако не можем да помогнем с проекта. Безплатните концепции, договорени преди 24 декември 2026 г., се предават, както е обещано, а за да използвате дизайна от концепция за публичен сайт, е нужна поръчка.</p>'),
(730005307741,'body_html',EN,'the website preview application','the website blueprint application'),
(730005307741,'body_html',BG,'в заявката за безплатна концепция','в заявката за безплатен план за сайт'),
(730264437085,'body_html',EN,'Free redesign concept first, SEO migration','Free website blueprint first, then SEO migration'),
(730264437085,'body_html',BG,'Първо безплатна концепция, след това преместване','Първо безплатен план, след това преместване'),
(730264437085,'meta_description',EN,'Free redesign concept first, SEO-safe migration','Free redesign blueprint first, careful SEO migration'),
(730264437085,'meta_description',BG,'Първо безплатна концепция','Първо безплатен план'),
(730307920221,'body_html',EN,'/pages/website-preview">free website concept','/pages/website-blueprint">free website blueprint'),
(730307920221,'body_html',BG,'/bg/pages/website-preview">безплатна концепция за сайт','/bg/pages/website-blueprint">безплатен план за вашия сайт'),
(730308149597,'body_html',EN,'/pages/website-preview">free website concept','/pages/website-blueprint">free website blueprint'),
(730308149597,'body_html',BG,'/bg/pages/website-preview">безплатна концепция за сайт','/bg/pages/website-blueprint">безплатен план за вашия сайт'),
]
M={ # handle -> (EN, BG) meta description
'how-it-works':('Every step of a website project, from your free website blueprint to launch, handover and care after it, and how we keep in touch along the way.','Всяка стъпка от проекта за сайт: от безплатния план до пускането, предаването и поддръжката след това, и как поддържаме връзка с вас.'),
'faq':('Answers about websites, domains and hosting, schedules, revisions, ownership, payment, cancellation and the free website blueprint.','Отговори за сайтовете, домейна и хостинга, сроковете, корекциите, собствеността, плащането, отказа и безплатния план за сайт.'),
'for-online-stores':('Shopify website development for growing shops, with clear package prices, care after launch and a free website blueprint before you commit.','Онлайн магазини в Shopify за растящи бизнеси, с ясни цени на пакетите, поддръжка след пускането и безплатен план за сайта, преди да решите.'),
'for-hotels':("Websites for hotels and guesthouses with rooms, a gallery, the location and a direct booking link, in your guests' languages. Free website blueprint first.",'Сайтове за хотели и къщи за гости със стаи, галерия, местоположение и връзка за директна резервация, на езиците на вашите гости. Първо безплатен план.'),
'for-real-estate':('Websites for real estate agencies and landing pages for new developments, with listings and enquiry forms. Clear package prices and a free blueprint.','Сайтове за агенции за имоти и страници за нови сгради, с обяви и форми за запитване. Ясни цени на пакетите и безплатен план за сайта.'),
'for-beauty-salons':('Salon websites with services, prices, a gallery and online booking, built for phones first. Clear package prices and a free website blueprint.','Сайтове за салони с услуги, цени, галерия и онлайн записване, създадени първо за телефон. Ясни цени на пакетите и безплатен план за сайта.'),
'bundles':('Six website bundles that pair a new website or a redesign with three months of monthly care. Honest comparison with separate prices and a free blueprint first.','Шест пакетни решения: нов сайт или редизайн с три месеца месечна поддръжка. Честно сравнение с отделните цени и безплатен план за сайта преди проекта.'),
'custom-website-development':('Custom website development with bookings, client accounts, calculators and integrations. Get a free blueprint and a fixed written quote.','Индивидуална изработка на сайт с резервации, клиентски профили, калкулатори и интеграции. Опишете проекта и получете безплатен план и писмена оферта.'),
}
ch={}
for i,k,l,a,b in R:
    p=P[pid(i)]; cur=ch.setdefault(pid(i),{}).setdefault(l,{}); v=cur.get(k) or p[l][k]
    assert v.count(a)==1,(i,k,l,v.count(a),a[:50]); cur[k]=v.replace(a,b)
H={p['en'].get('handle'):i for i,p in P.items()}
for h,(e,b) in M.items():
    print(h,len(e),len(b),'| old BG:',P[H[h]]['bg'].get('meta_description','')[:150]); ch.setdefault(H[h],{}).setdefault('en',{})['meta_description']=e; ch[H[h]].setdefault('bg',{})['meta_description']=b
# "Last updated" on the three legal pages
for i in(729717965149,729717997917,730005307741):
    c=ch[pid(i)]; c['en']['body_html']=c['en']['body_html'].replace('</strong> 14 December 2026','</strong> 24 December 2026',1); c['bg']['body_html']=c['bg']['body_html'].replace('</strong> 14 декември 2026','</strong> 24 декември 2026',1)
with open('pages.jsonl','w') as f:
    for i,c in ch.items():
        pg={}
        if 'body_html' in c['en']: pg['body']=c['en']['body_html']
        if 'meta_description' in c['en']: pg['metafields']=[{'namespace':'global','key':'description_tag','type':P[i].get('t','single_line_text_field'),'value':c['en']['meta_description']}]
        f.write(json.dumps({'id':i,'page':pg},ensure_ascii=False)+'\n')
json.dump(ch,open('changes.json','w'),ensure_ascii=False)
json.dump({i:P[i] for i in ch},open('before.json','w'),ensure_ascii=False)
with open('tr.jsonl','w') as f:
    for i,c in ch.items(): f.write(json.dumps({'id':i,'tr':[{'locale':'bg','key':k,'value':v,'translatableContentDigest':hashlib.sha256(c['en'][k].encode()).hexdigest()} for k,v in c['bg'].items()]},ensure_ascii=False)+'\n')
print(len(ch),'pages')
