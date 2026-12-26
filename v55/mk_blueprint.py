from lib import *
import json
L=lambda e,b:'{% if bg %}'+b+'{% else %}'+e+'{% endif %}'
AR='<svg class="st-ico" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def chips(name,opts,typ='radio',req=False):
    return '<div class="nc-ap__chips">'+''.join(f'<label class="nc-ap__chip"><input type="{typ}" name="contact[{name}]" value="{v}"{" required" if req else ""}><span>{L(e,b)}</span></label>' for v,e,b in opts)+'</div>'
def fs(leg,body,req=False,note=None,extra=''):
    n=f'<span class="nc-ap__note">{L(*note)}</span>' if note else ''
    return f'<fieldset class="nc-ap__group"{" data-req" if req else ""}{extra}><legend class="nc-field-label">{L(*leg)}{n}</legend>{body}</fieldset>\n'
OPT=('optional','по желание')
def inp(id,name,lab,typ='text',req=False,help=None,**a):
    at=' '.join(f'{k.replace("_","-")}="{v}"' for k,v in a.items()); h=f'<p class="nc-ap__help" id="{id}-h">{L(*help)}</p>' if help else ''
    o='' if req else f'<span class="nc-ap__note">{L(*OPT)}</span>'; d=f' aria-describedby="{id}-h"' if help else ''
    return f'<div class="nc-ap__f"><label class="nc-field-label" for="{id}">{L(*lab)}{o}</label>{h}<input class="nc-field" id="{id}" type="{typ}" name="contact[{name}]"{" required" if req else ""}{d} {at}></div>\n'
def area(id,name,lab,rows=3,help=None,ph=None):
    h=f'<p class="nc-ap__help" id="{id}-h">{L(*help)}</p>' if help else ''; d=f' aria-describedby="{id}-h"' if help else ''
    return f'<div class="nc-ap__f"><label class="nc-field-label" for="{id}">{L(*lab)}<span class="nc-ap__note">{L(*OPT)}</span></label>{h}<textarea class="nc-field" id="{id}" name="contact[{name}]" rows="{rows}" maxlength="2000"{d}></textarea></div>\n'
def step(n,t,body,last=False):
    nav=('' if n==1 else f'<button type="button" class="nc-btn nc-btn--ghost" data-ap-back>{L("Back","Назад")}</button>')+(f'<button type="submit" class="nc-btn nc-btn--primary" data-ap-submit>{L("Send my request","Изпратете заявката")}</button>' if last else f'<button type="button" class="nc-btn nc-btn--primary" data-ap-next>{L("Next","Напред")}</button>')
    return f'<section class="nc-ap__step" data-ap-step="{n}" aria-labelledby="ApStep{n}"{"" if n==1 else " hidden"}><h2 class="nc-ap__steph" id="ApStep{n}" tabindex="-1"><span class="nc-ap__stepn">{L(f"Step {n} of 3",f"Стъпка {n} от 3")}</span>{L(*t)}</h2>{body}<div class="nc-ap__nav">{nav}</div></section>\n'
IND=[('Construction','Construction','Строителство'),('Clinic or health','Clinic or health','Здраве и клиники'),('Restaurant or cafe','Restaurant or café','Ресторант или кафе'),('Beauty and wellness','Beauty and wellness','Красота и уелнес'),('Real estate','Real estate','Недвижими имоти'),('Hotel or guesthouse','Hotel or guesthouse','Хотел или къща за гости'),('Professional services','Professional services','Професионални услуги'),('Shop or e-commerce','Shop or e-commerce','Магазин или онлайн търговия'),('Automotive','Cars and garages','Автомобили и сервизи'),('Other','Other','Друго')]
TYPE=[('Not sure, please recommend','I am not sure, please recommend','Още не знам, препоръчайте ми'),('New business website','New business website','Нов фирмен сайт'),('Website redesign','Redesign of my website','Редизайн на сегашния ми сайт'),('Online store','Online store','Онлайн магазин'),('Premium or 3D website','Premium or interactive 3D website','Премиум или интерактивен 3D сайт'),('Custom web application','Custom web application','Уеб приложение по поръчка'),('Improve or maintain a website','Improving or maintaining my website','Подобряване или поддръжка на сайта ми')]
GOAL=[('More enquiries','More enquiries','Повече запитвания'),('Online bookings','Online bookings','Онлайн резервации'),('Sell online','Sell online','Продажби онлайн'),('Look more established','Look more established','По-солидно представяне'),('Show my work','Show my work','Представяне на работата ми'),('Get found on Google','Get found on Google','По-добра видимост в Google'),('Save time','Less manual work','По-малко ръчна работа')]
PAGES=[('Services','Services','Услуги'),('Products','Products','Продукти'),('About','About us','За нас'),('Portfolio','Portfolio or gallery','Портфолио или галерия'),('Prices','Prices','Цени'),('Blog','Blog','Блог'),('FAQ','Questions and answers','Въпроси и отговори'),('Contact','Contact','Контакти')]
FEAT=[('Contact form','Contact form','Форма за контакт'),('Booking system','Booking system','Система за резервации'),('Online payments','Online payments','Онлайн плащания'),('Two languages','Two or more languages','Два или повече езика'),('Price calculator','Price calculator','Калкулатор на цени'),('Customer accounts','Customer accounts','Клиентски профили'),('3D or interactive elements','3D or interactive elements','3D или интерактивни елементи'),('Connection to other software','Connection to other software','Връзка с друг софтуер')]
BUD=[('Not sure yet','Not sure yet','Още не знам'),('Under 400 EUR','Under {{ c1 }}','Под {{ c1 }}'),('400 to 700 EUR','{{ c1 }} to {{ c2 }}','{{ c1 }} до {{ c2 }}'),('700 to 1400 EUR','{{ c2 }} to {{ c3 }}','{{ c2 }} до {{ c3 }}'),('1400 to 2200 EUR','{{ c3 }} to {{ c4 }}','{{ c3 }} до {{ c4 }}'),('Over 2200 EUR','Over {{ c4 }}','Над {{ c4 }}')]
TIME=[('As soon as possible','As soon as possible','Възможно най-скоро'),('Within a month','Within a month','До един месец'),('In 1 to 3 months','In 1 to 3 months','След един до три месеца'),('Not decided yet','Not decided yet','Още не е решено')]
s1=inp('ApName','name',('Your name','Вашето име'),req=True,autocomplete='name',maxlength='80')+inp('ApBiz','Business name',('Business name','Име на бизнеса'),req=True,autocomplete='organization',maxlength='100')
s1='<div class="nc-ap__row">'+s1+'</div>'+fs(('Industry','Сфера на дейност'),chips('Industry',IND,req=True),True)+'<div class="nc-ap__row">'+inp('ApEmail','email',('Email','Имейл'),'email',True,autocomplete='email',spellcheck='false',autocapitalize='off')+inp('ApSite','Current website',('Current website','Сегашен сайт'),'url',inputmode='url',placeholder='https://',spellcheck='false',autocapitalize='off',maxlength='200')+'</div>'
s2=fs(('What kind of website do you need?','От какъв сайт имате нужда?'),chips('Website type',TYPE,req=True),True)
s2+=f'<p class="nc-ap__from" data-ap-unsure hidden>{L("No problem. Tell us a little about the business and we will propose the structure. You can skip everything else on this step.","Няма проблем. Разкажете ни накратко за бизнеса, а структурата ще предложим ние. Останалото в тази стъпка можете да пропуснете.")}</p>'
s2+=fs(('What should the website achieve?','Какво трябва да постигне сайтът?'),chips('Goals',GOAL,'checkbox'),True,extra=' data-ap-goals')
s2+=area('ApProb','Current problems',('What gets in your way at the moment?','Какво ви пречи в момента?'),3,('For example: clients call to ask about prices, the site is hard to use on a phone, bookings arrive from five places.','Например: клиентите звънят, за да питат за цени, сайтът е неудобен на телефон, резервациите идват от пет места.'))
s2+=inp('ApAud','Target audience',('Who are your clients?','Кои са вашите клиенти?'),maxlength='300')
s2+=fs(('Pages you need','Страници, които са ви нужни'),chips('Pages',PAGES,'checkbox'),note=OPT)+fs(('Functionality','Функционалности'),chips('Features',FEAT,'checkbox'),note=OPT)
s3=fs(('When would you like to start?','Кога искате да започнем?'),chips('Timeline',TIME,req=True),True)+fs(('Approximate budget','Приблизителен бюджет'),chips('Budget',BUD),note=OPT)
s3+=f'<fieldset class="nc-ap__group"><legend class="nc-field-label">{L("Currency for the estimate","Валута за ориентировъчната цена")}</legend><div class="nc-ap__chips"><label class="nc-ap__chip"><input type="radio" name="contact[Preferred currency]" value="EUR"{{% if cart.currency.iso_code != \'USD\' %}} checked{{% endif %}}><span>{L("Euro (€)","Евро (€)")}</span></label><label class="nc-ap__chip"><input type="radio" name="contact[Preferred currency]" value="USD"{{% if cart.currency.iso_code == \'USD\' %}} checked{{% endif %}}><span>{L("US dollar ($)","Щатски долар ($)")}</span></label></div></fieldset>\n'
s3+=area('ApBody','body',('Additional requirements','Допълнителни изисквания'),4)+inp('ApRef','Design references',('Websites you like','Сайтове, които харесвате'),maxlength='600')
s3+=f'''<label class="nc-ap__check"><input type="checkbox" name="contact[Privacy]" value="Agreed: details used to prepare the blueprint and reply" required><span>{L('I agree that NEONCUT LAB may use these details to prepare my blueprint and reply to me. <a href="{{ privacy_url }}">Privacy policy</a>','Съгласявам се NEONCUT LAB да използва тези данни, за да подготви плана ми и да ми отговори. <a href="{{ privacy_url }}">Политика за поверителност</a>')}</span></label>
<label class="nc-ap__check"><input type="checkbox" name="contact[Marketing emails]" value="Yes" data-ap-mkt><span>{L('Optional: send me occasional website tips and offers by email. I can unsubscribe at any time.','По желание: искам да получавам от време на време съвети за сайтове и оферти по имейл. Мога да се отпиша по всяко време.')}</span></label>'''
HEAD=open('base/sections/nc-apply.liquid').read(); LQ=HEAD[HEAD.index('{%- liquid'):HEAD.index('<section class="nc nc-section')]
G=[(('Business and clients','Бизнес и клиенти'),[('Your business objectives','Бизнес целите ви'),('Your target audience','Целевата ви аудитория'),('The problems the website has to solve','Проблемите, които сайтът трябва да реши'),('What a visitor should do on the site','Какво искаме да направи посетителят')]),
(('Structure','Структура'),[('The right type of website for you','Подходящият вид сайт за вас'),('A complete sitemap','Пълна карта на сайта'),('The navigation','Навигацията'),('Recommended pages','Препоръчани страници'),('The order of sections on the homepage','Подредбата на секциите в началната страница')]),
(('Content and functionality','Съдържание и функционалности'),[('Content recommendations for every important page','Препоръки за съдържанието на всяка важна страница'),('The functionality you need','Нужните функционалности'),('The path from first visit to enquiry','Пътят от първото посещение до запитването'),('First SEO recommendations','Първи препоръки за SEO')]),
(('Solution and price','Решение и цена'),[('A recommended technical platform','Препоръчана техническа платформа'),('How the site can grow later','Как сайтът може да расте след време'),('A recommended package or individual solution','Препоръчан пакет или индивидуално решение'),('An estimated price, or a written quote when we have enough information','Ориентировъчна цена или писмена оферта, когато имаме достатъчно информация')])]
groups=''.join(f'<section class="nc-bl__g"><h3>{L(*t)}</h3><ul role="list">'+''.join(f'<li>{L(*i)}</li>' for i in it)+'</ul></section>' for t,it in G)
N=lambda e,b,c='':f'<li{c}><span>{L(e,b)}</span>'
smap='<div class="nc-bl__map" role="img" aria-label="'+L('Example sitemap: Home leads to Coffee, The roastery and Contact, each with its own subpages','Примерна карта на сайт: Начало води към Кафе, Пекарната и Контакти, всяка със свои подстраници')+'"><ul class="nc-bl__tree" aria-hidden="true">'+N('Home','Начало')+'<ul>'+N('Coffee','Кафе')+'<ul>'+N('Six coffee pages','Шест страници за кафетата')+'</li>'+N('Brew guide','Как се приготвя')+'</li></ul></li>'+N('The roastery','Пекарната')+'<ul>'+N('Visit us','Посещения')+'</li></ul></li>'+N('Contact','Контакти')+'<ul>'+N('Order enquiry','Запитване за поръчка')+'</li>'+N('Wholesale enquiry','Запитване за заведения')+'</li></ul></li></ul></li></ul></div>'
W=[('Fresh coffee, roasted this week','Прясно кафе, изпечено тази седмица','h'),('Three coffees to start with','Три кафета за начало','3'),('Why it tastes different','Защо вкусът е различен','2'),('How to order','Как се поръчва','1'),('For cafés','За заведения','c'),('Contact and visit','Контакти и посещение','2')]
wire='<div class="nc-bl__wire"><ol role="list">'+''.join(f'<li class="is-{k}"><i aria-hidden="true">{"<b></b>"*(3 if k=="3" else 2 if k=="2" else 1)}</i><span>{L(e,b)}</span></li>' for e,b,k in W)+'</ol></div>'
HOW=[(('You apply','Изпращате заявка'),('Three short steps about the business, your goals and the project. No payment details.','Три кратки стъпки за бизнеса, целите и проекта. Не искаме данни за плащане.')),(('We review it','Преглеждаме я'),('If something important is missing, we ask you by email.','Ако липсва нещо важно, ви питаме по имейл.')),(('We prepare the plan','Подготвяме плана'),('Every blueprint is adapted to the business and approved by the founder, Todor Kalchev, before it reaches you.','Всеки план е съобразен с конкретния бизнес и одобрен от основателя Тодор Калчев, преди да стигне до вас.')),(('You decide','Вие решавате'),('Keep the plan, ask questions or order the website with a fixed written quote.','Запазете плана, задайте въпроси или поръчайте сайта по фиксирана писмена оферта.'))]
how=''.join(f'<li><span class="st-num">{i+1}</span><h3 class="st-h4">{L(*a)}</h3><p>{L(*b)}</p></li>' for i,(a,b) in enumerate(HOW))
FREE=[('The complete plan, as a PDF or on a private link','Пълният план като PDF или на личен линк'),('The sitemap and the homepage diagram','Картата на сайта и схемата на началната страница'),('A recommended solution and an estimated price','Препоръчано решение и ориентировъчна цена'),('One blueprint per business, with no obligation','По един план на бизнес, без ангажимент')]
PAID=[('Visual design of the pages','Визуалният дизайн на страниците'),('Development, testing and launch','Разработката, тестването и пускането'),('Writing of new texts and photography','Писането на нови текстове и фотографията'),('Domain, platform plan and paid apps, billed to you directly','Домейн, план на платформата и платени приложения, които плащате директно')]
ul=lambda a:'<ul role="list">'+''.join(f'<li>{L(*x)}</li>' for x in a)+'</ul>'
Q=[(('When do I receive the blueprint?','Кога получавам плана?'),('We write to you by email when we have reviewed your details and tell you when it will be ready. We do not promise a date before we have seen the request.','Пишем ви по имейл, след като прегледаме данните, и ви казваме кога ще е готов. Не обещаваме дата, преди да сме видели заявката.')),
(('Can I use the plan with another developer?','Мога ли да използвам плана с друг изпълнител?'),('Yes. The blueprint is yours. We ask only that you do not publish it as your own service.','Да. Планът е ваш. Молим само да не го предлагате като собствена услуга.')),
(('Do you design a homepage for free?','Правите ли безплатен дизайн на началната страница?'),('No. The blueprint shows the structure and the order of the sections as a diagram. Design starts after an approved written quote, and you approve every stage before launch.','Не. Планът показва структурата и подредбата на секциите като схема. Дизайнът започва след одобрена писмена оферта, а вие одобрявате всеки етап преди пускането.')),
(('What if I only know that I need a website?','Ами ако знам само, че ми трябва сайт?'),('That is enough. Choose “I am not sure, please recommend” and describe the business in your own words.','Това е достатъчно. Изберете „Още не знам, препоръчайте ми“ и опишете бизнеса със свои думи.'))]
faq=''.join(f'<details class="st-qa"><summary><span>{L(*a)}</span><i aria-hidden="true"></i></summary><div class="st-qa__a"><p>{L(*b)}</p></div></details>' for a,b in Q)
HE=('A successful website starts with the right strategy.','Всеки успешен сайт започва с правилната стратегия.')
DE=('Before you invest in development, we help you define what your website should contain, how it should be organised and which features it needs to reach your business goals.','Преди да инвестирате в разработката, ще ви помогнем да определите какво трябва да съдържа вашият сайт, как да бъде организиран и какви функционалности са необходими за постигането на бизнес целите ви.')
H=f'''{{%- comment -%}} NEONCUT LAB V5.5: free personalised website blueprint. Three step application (normal Shopify contact form, works without JavaScript), what the plan contains, free versus paid. {{%- endcomment -%}}
{{{{ 'nc-apply.css' | asset_url | stylesheet_tag }}}}
{{{{ 'nc-blueprint.css' | asset_url | stylesheet_tag }}}}
<script src="{{{{ 'nc-blueprint.js' | asset_url }}}}" defer></script>
<noscript><style>.nc-ap__step[hidden]{{display:block!important}}.nc-ap [data-ap-next],.nc-ap [data-ap-back],.nc-ap__dots,.nc-ap__bar{{display:none!important}}</style></noscript>
{LQ}{{%- liquid
  assign R = routes.root_url
  if R == '/'
    assign R = ''
  endif
-%}}
<section class="nc nc-section nc-ap nc-bl" id="apply" aria-labelledby="ApTitle" data-nc-apply data-kl="{{{{ s.klaviyo_company | escape }}}}" data-kl-list="{{{{ s.klaviyo_list | escape }}}}" data-lang="{{{{ request.locale.iso_code }}}}"
  data-msg-req="{L('Please fill in this field.','Моля, попълнете това поле.')}" data-msg-choose="{L('Please choose an option.','Моля, изберете опция.')}" data-msg-email="{L('Please enter a valid email address.','Моля, въведете валиден имейл адрес.')}">
  <div class="nc-wrap nc-ap__grid">
    <div class="nc-ap__intro">
      <p class="nc-ap__eyebrow">{L('Free Personalised Website Blueprint','Безплатен индивидуален план и структура за вашия сайт')}</p>
      <h1 class="nc-ap__title" id="ApTitle">{L(*HE)}</h1>
      <p class="nc-ap__lead">{L(*DE)}</p>
      <p class="nc-bl__fp">{L('<strong>The blueprint is free.</strong> Website design and development are paid services with a fixed written quote.','<strong>Планът е безплатен.</strong> Дизайнът и разработката на сайта са платени услуги с фиксирана писмена оферта.')}</p>
      <p class="nc-ap__demo"><a href="#NcBlWhat">{L('See what the blueprint contains','Вижте какво съдържа планът')}</a></p>
      <p class="nc-ap__demo">{L('Want to ask first? <a href="/pages/contact">Send a short enquiry</a>.','Искате първо да попитате? <a href="/bg/pages/contact">Изпратете кратко запитване</a>.')}</p>
    </div>
    <div class="nc-ap__panel">
      {{%- form 'contact', id: 'NcApplyForm', class: 'nc-ap__form' -%}}
        {{%- if form.posted_successfully? -%}}
          <div class="nc-ap__done nc-bl__done" tabindex="-1" data-ap-done role="status">
            <span class="nc-ap__tick" aria-hidden="true"></span>
            <h2>{L('Your request is in','Заявката ви е получена')}</h2>
            <p>{L('Thank you. The founder reviews every request personally. You receive an answer by email from info@neoncutlab.com.','Благодарим ви. Основателят преглежда всяка заявка лично. Отговорът идва по имейл от info@neoncutlab.com.')}</p>
            <h3>{L('What happens next','Какво следва')}</h3>
            <ol><li>{L('We check your details and ask by email if something important is missing.','Проверяваме данните и питаме по имейл, ако липсва нещо важно.')}</li><li>{L('We prepare your sitemap, homepage structure, functionality and recommended solution.','Подготвяме картата на сайта, структурата на началната страница, функционалностите и препоръчаното решение.')}</li><li>{L('You receive the blueprint as a PDF or on a private link and decide whether to continue.','Получавате плана като PDF или на личен линк и решавате дали да продължите.')}</li></ol>
            <a class="nc-btn nc-btn--ghost" href="{{{{ R }}}}/pages/work">{L('Explore the working demos meanwhile','Докато чакате, разгледайте работещите примери')}</a>
          </div>
        {{%- else -%}}
          {{%- if form.errors -%}}<div class="nc-ap__err" role="alert">{{{{ form.errors | default_errors }}}}</div>{{%- endif -%}}
          <input type="hidden" name="contact[Form]" value="Website blueprint request">{{%- render 'nc-bundle-pick' -%}}
          <input type="hidden" name="contact[Currency shown]" value="{{{{ cart.currency.iso_code }}}}">
          <input type="hidden" name="contact[Language]" value="{{{{ request.locale.iso_code }}}}">
          <input type="hidden" name="contact[Notes for the team]" value="" data-ap-notes>
          <div class="nc-ap__hp" aria-hidden="true"><label>Company fax<input type="text" name="contact[Fax]" tabindex="-1" autocomplete="off" data-ap-hp></label></div>
          <ol class="nc-ap__dots" aria-hidden="true"><li data-ap-dot="1"><span>1</span>{L('Business','Бизнес')}</li><li data-ap-dot="2"><span>2</span>{L('Objectives','Цели')}</li><li data-ap-dot="3"><span>3</span>{L('Project','Проект')}</li></ol>
          <div class="nc-ap__bar" aria-hidden="true"><span data-ap-bar></span></div>
          <p class="nc-ap__live visually-hidden" aria-live="polite" data-ap-live></p>
          {step(1,('About the business','За бизнеса'),s1)}{step(2,('Your objectives','Вашите цели'),s2)}{step(3,('Project requirements','Изисквания към проекта'),s3,True)}
        {{%- endif -%}}
      {{%- endform -%}}
    </div>
  </div>
</section>
<div class="st nc-bl2">
  <section class="st-wrap" id="NcBlWhat" aria-labelledby="NcBlWhatH">
    <div class="nc-bl__head"><h2 class="st-h2" id="NcBlWhatH">{L('What your blueprint contains','Какво съдържа вашият план')}</h2><p class="st-lead">{L('Seventeen parts, written for your business. Below is an extract for ORIGIN, a fictional coffee roastery.','Седемнадесет части, написани за вашия бизнес. По-долу е откъс за ORIGIN, измислена пекарна за кафе.')}</p></div>
    <div class="nc-bl__doc">
      <figure><figcaption>{L('Sitemap','Карта на сайта')}</figcaption>{smap}</figure>
      <figure><figcaption>{L('Homepage, section by section','Началната страница, секция по секция')}</figcaption>{wire}</figure>
    </div>
    <div class="nc-bl__groups">{groups}</div>
    {{%- if s.sample_url != blank -%}}<p class="nc-bl__sample"><a class="st-btn st-btn--line" href="{{% if bg and s.sample_url_bg != blank %}}{{{{ s.sample_url_bg }}}}{{% else %}}{{{{ s.sample_url }}}}{{% endif %}}" target="_blank" rel="noopener">{L('Open a full sample blueprint (PDF)','Отворете цял примерен план (PDF)')}</a></p>{{%- endif -%}}
  </section>
  <section class="st-wrap" aria-labelledby="NcBlHowH"><h2 class="st-h2" id="NcBlHowH">{L('From your request to a clear plan','От заявката до ясен план')}</h2><ol class="st-steps nc-bl__how" role="list">{how}</ol></section>
  <section class="st-wrap" aria-labelledby="NcBlFpH"><h2 class="st-h2" id="NcBlFpH">{L('What is free and what is paid','Кое е безплатно и кое се плаща')}</h2><div class="nc-bl__two"><div><h3 class="st-h3">{L('Free: the blueprint','Безплатно: планът')}</h3>{ul(FREE)}</div><div class="is-paid"><h3 class="st-h3">{L('Paid: the website','Платено: сайтът')}</h3>{ul(PAID)}<p><a href="{{{{ R }}}}/pages/pricing">{L('See the packages and prices','Вижте пакетите и цените')}</a></p></div></div></section>
  <section class="st-wrap" aria-labelledby="NcBlQ"><h2 class="st-h2" id="NcBlQ">{L('Before you apply','Преди да изпратите заявка')}</h2><div class="nc-bl__faq">{faq}</div><p><a class="st-btn st-btn--red" href="#apply">{L('Get Your Free Website Blueprint','Получете безплатен план за вашия сайт')}{AR}</a></p></section>
</div>
{{%- capture bln -%}}{L('Free Personalised Website Blueprint','Безплатен индивидуален план и структура за вашия сайт')}{{%- endcapture -%}}
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"Service","name":{{{{ bln | strip | json }}}},"serviceType":{{% if bg %}}"Планиране и структура на уебсайт"{{% else %}}"Website planning and website structure"{{% endif %}},"url":{{{{ canonical_url | json }}}},"provider":{{"@type":"Organization","name":"NEONCUT LAB","url":{{{{ shop.url | json }}}}}},"description":{{{{ page_description | default: bln | strip | json }}}}}}</script>
{{% schema %}}
'''+json.dumps({"name":"Website blueprint","tag":"div","settings":[{"type":"text","id":"klaviyo_company","label":"Klaviyo public site ID","default":"USggFc","info":"Records a Website Blueprint Request event in Klaviyo. Leave empty to turn off."},{"type":"text","id":"klaviyo_list","label":"Klaviyo list ID for marketing consent","info":"Only people who tick the optional marketing box are added."},{"type":"text","id":"sample_url","label":"Sample blueprint PDF (English)"},{"type":"text","id":"sample_url_bg","label":"Sample blueprint PDF (Bulgarian)"}],"presets":[{"name":"Website blueprint"}]},indent=2,ensure_ascii=False)+'\n{% endschema %}\n'
wr('sections/nc-blueprint.liquid',H)
# home section (old st-preview file name kept, new meaning)
O=open('base/sections/st-preview.liquid').read(); pre=O[:O.index('<div class="st st-prev"')]
li=lambda i,a,b:f'<li data-st-reveal style="--i:{i}"><h3 class="st-h4">{L(*a)}</h3><p>{L(*b)}</p></li>'
P=pre+f'''<div class="st st-prev" id="website-blueprint">
  <div class="st-wrap">
    <div class="st-head" data-st-reveal><p class="st-eyebrow">{L('Free Personalised Website Blueprint','Безплатен индивидуален план и структура')}</p><h2 class="st-h2">{L(*HE)}</h2><p class="st-lead">{L(*DE)}</p></div>
    <ul class="st-steps" role="list">{li(0,('Goals and clients','Цели и клиенти'),('What the website has to achieve, for whom, and which problems it solves.','Какво трябва да постигне сайтът, за кого е и какви проблеми решава.'))}{li(1,('Sitemap and homepage','Карта на сайта и начална страница'),('Every page, the navigation and the order of the sections, shown as diagrams.','Всички страници, навигацията и подредбата на секциите, показани като схеми.'))}{li(2,('Content and functionality','Съдържание и функционалности'),('What each important page should say and what it should be able to do.','Какво да казва всяка важна страница и какво да може да прави.'))}{li(3,('Solution and price','Решение и цена'),('A recommended package or individual solution with an estimated price.','Препоръчан пакет или индивидуално решение с ориентировъчна цена.'))}</ul>
    <div class="st-actions st-actions--center" data-st-reveal><a class="st-btn st-btn--red" href="{{{{ R }}}}/pages/website-blueprint">{L('Get Your Free Website Blueprint','Получете безплатен план за вашия сайт')}{AR}</a></div>
    <p class="st-fine st-fine--center">{L('The blueprint is free, one per business. Design and development are paid services with a fixed written quote.','Планът е безплатен, по един на бизнес. Дизайнът и разработката са платени услуги с фиксирана писмена оферта.')}</p>
  </div>
</div>
'''+'''
{% schema %}
{ "name": "ST · Website blueprint", "tag": "section", "class": "st-sec", "settings": [], "presets": [{ "name": "ST · Website blueprint" }] }
{% endschema %}
'''
wr('sections/st-preview.liquid',P)
T=lambda:json.dumps({"sections":{"main":{"type":"nc-blueprint","settings":{"sample_url":"https://cdn.shopify.com/s/files/1/1041/9503/1389/files/NEONCUT-LAB-sample-blueprint-ORIGIN-en.pdf","sample_url_bg":"https://cdn.shopify.com/s/files/1/1041/9503/1389/files/NEONCUT-LAB-sample-blueprint-ORIGIN-bg.pdf"}}},"order":["main"]},indent=2)+'\n'
wr('templates/page.website-blueprint.json',T()); wr('templates/page.website-preview.json',T())
CSS='''/* NEONCUT LAB: website blueprint page */
.nc-bl .nc-ap__title{font-size:clamp(34px,4.1vw,56px)}
.nc-bl .nc-ap__eyebrow{letter-spacing:.02em;text-transform:none;font-size:15px}
.nc-bl__fp{margin:22px 0 18px;padding:14px 0;border-block:1px solid var(--nc-line-strong);max-width:34em;font-size:16px;line-height:1.55;color:var(--nc-ink)}
.nc-bl .nc-ap__demo+.nc-ap__demo{margin-top:10px}
.nc-ap__from{margin:0 0 18px;padding:12px 14px;border-left:3px solid #c4341b;background:rgb(236 231 221/.7);border-radius:0 8px 8px 0;font-size:15px;line-height:1.5}
.nc-ap__from[hidden]{display:none}
.nc-bl__done{text-align:left}.nc-bl__done .nc-ap__tick{display:grid}.nc-bl__done p{margin-inline:0;max-width:40em}.nc-bl__done h3{margin:0 0 10px;font-size:17px;font-weight:700}.nc-bl__done ol{margin:0 0 26px;padding-left:20px;display:grid;gap:8px;line-height:1.55}
.nc-bl2{padding-block:clamp(40px,6vw,88px)}.nc-bl2>section+section{margin-top:clamp(56px,8vw,112px)}
.nc-bl__head{max-width:720px}
.nc-bl__doc{display:grid;gap:28px;margin-top:36px;grid-template-columns:minmax(0,1fr)}
.nc-bl__doc figure{margin:0;background:#fff;border:1px solid rgb(22 21 19/.16);padding:clamp(18px,2.6vw,32px);min-width:0}
.nc-bl__doc figcaption{margin:0 0 20px;font-weight:700;font-size:17px;color:#161513}
.nc-bl__tree,.nc-bl__tree ul{list-style:none;margin:0;padding:0}
.nc-bl__tree span{display:inline-block;padding:8px 12px;border:1.5px solid #161513;font-size:14px;line-height:1.3;background:#fff}
.nc-bl__tree>li>span{background:#161513;color:#fff}
.nc-bl__tree ul{margin-left:18px;border-left:1.5px solid rgb(22 21 19/.35)}
.nc-bl__tree ul li{position:relative;padding:10px 0 0 18px}
.nc-bl__tree ul li::before{content:"";position:absolute;left:0;top:28px;width:18px;border-top:1.5px solid rgb(22 21 19/.35)}
.nc-bl__tree ul li:last-child::after{content:"";position:absolute;left:-1.5px;top:29px;bottom:0;width:2px;background:#fff}
.nc-bl__tree ul ul span{border-color:rgb(22 21 19/.35);font-size:13.5px}
.nc-bl__wire ol{list-style:none;margin:0;padding:0;border:1.5px solid #161513}
.nc-bl__wire li{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:16px;align-items:center;padding:14px}
.nc-bl__wire li+li{border-top:1.5px solid #161513}
.nc-bl__wire i{display:flex;gap:6px;height:44px}.nc-bl__wire .is-h i{height:86px}.nc-bl__wire b{flex:1;background:#e6e0d4}.nc-bl__wire .is-h b{background:linear-gradient(#c4341b,#c4341b) 10px calc(100% - 10px)/38% 12px no-repeat,#d9d1c1}.nc-bl__wire .is-c b{background:#161513}
.nc-bl__wire span{font-size:14.5px;line-height:1.4}
.nc-bl__groups{display:grid;gap:32px 40px;margin-top:44px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}
.nc-bl__g{border-top:2px solid #161513;padding-top:16px}.nc-bl__g h3{margin:0 0 12px;font-size:18px;font-weight:700}
.nc-bl__g ul,.nc-bl__two ul{list-style:none;margin:0;padding:0;display:grid}.nc-bl__g li,.nc-bl__two li{padding:10px 0;border-top:1px solid rgb(22 21 19/.14);line-height:1.45;font-size:16px}.nc-bl__g li:first-child{border-top:0;padding-top:0}
.nc-bl__sample{margin:36px 0 0}.nc-bl__how{margin-top:28px}
.nc-bl__two{display:grid;gap:36px;margin-top:28px}.nc-bl__two>div{border-top:3px solid #2f7d4f;padding-top:18px}.nc-bl__two>.is-paid{border-color:#c4341b}.nc-bl__two h3{margin:0 0 10px}.nc-bl__two p{margin:14px 0 0}
.nc-bl__faq{max-width:820px;margin:22px 0 28px}
@media(min-width:900px){.nc-bl__doc{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.nc-bl__two{grid-template-columns:1fr 1fr}}
@media(max-width:989px){.nc-bl .nc-ap__intro{display:block}}
'''
wr('assets/nc-blueprint.css',CSS)
J=open('base/assets/nc-apply.js').read()
J=J[:J.index('/* 16.12.2026 Package')]
def r(a,b):
    global J
    assert a in J,a[:60]; J=J.replace(a,b)
r('website preview application. Steps, inline validation, fit score, Klaviyo event.','website blueprint request. Steps, inline validation, notes for the team, Klaviyo event.')
a=J.index('  function score()');b=J.index('  function post(url');J=J[:a]+'''  function notes() {
    const n = [];
    if (val('Website type').startsWith('Not sure')) n.push('needs a recommendation');
    if (val('Budget') === 'Under 400 EUR') n.push('budget below the Launch package');
    if (val('Website type') === 'Online store' && /^(Under 400|400 to 700|700 to 1400)/.test(val('Budget'))) n.push('online store with a small budget');
    if (!txt('Current problems') && !txt('body')) n.push('no description, ask by email');
    return n.length ? n.join('; ') : 'none';
  }
'''+J[b:]
r('function klaviyo(sc) {','function klaviyo() {')
r("budget: val('Budget'), timeline: val('Timeline'), language: M.lang, fit_score: sc, source: 'Website preview application' }","demo: txt('Inspired by'), budget: val('Budget'), currency: val('Preferred currency'), timeline: val('Timeline'), language: M.lang, source: 'Website blueprint request' }")
r("'Website Preview Application'","'Website Blueprint Request'"); r("custom_source: 'Website preview application'","custom_source: 'Website blueprint request'")
r("    const [sc, notes] = score();\n    form.querySelector('[data-ap-score]').value = sc;\n    form.querySelector('[data-ap-notes]').value = notes;","    form.querySelector('[data-ap-notes]').value = notes();")
r('await klaviyo(sc);','await klaviyo();')
r("    if (t.dataset.max && t.checked) {\n      const group = form.querySelectorAll(`[name=\"${t.name}\"]:checked`);\n      if (group.length > +t.dataset.max) { t.checked = false; if (live) live.textContent = M.msgMax; }\n    }\n","    if (t.name === 'contact[Website type]') unsure();\n")
r("  let sending = false;","""  const goals = form.querySelector('[data-ap-goals]'), note = form.querySelector('[data-ap-unsure]');
  function unsure() {
    const u = val('Website type').startsWith('Not sure');
    if (goals) { goals.toggleAttribute('data-req', !u); if (u) clear(goals); }
    if (note) note.hidden = !u;
  }
  unsure();
  let sending = false;""")
J+='''
/* Keep what the visitor already chose: package or service, demo, industry. The bundle is kept by nc-bundle-pick. */
(() => {
  const f = document.getElementById('NcApplyForm');
  if (!f || !f.querySelector('[data-ap-step]')) return;
  const q = new URLSearchParams(location.search), bg = document.documentElement.lang.startsWith('bg');
  const pick = (n, v) => { const r = f.querySelector(`input[name="contact[${n}]"][value="${v}"]`); if (r && !f.querySelector(`input[name="contact[${n}]"]:checked`)) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } };
  const hid = (n, v) => { const h = document.createElement('input'); h.type = 'hidden'; h.name = `contact[${n}]`; h.value = v; f.appendChild(h); return h; };
  const say = (t) => { const p = document.createElement('p'); p.className = 'nc-ap__from'; p.setAttribute('role', 'status'); p.append(t); f.insertBefore(p, f.firstChild); return p; };
  const NB = 'New business website', P = { essentials: ['Essentials', 'Сайт визитка', NB], launch: ['Launch', 'Стартов сайт', NB], business: ['Business', 'Фирмен сайт', NB], premium: ['Premium', 'Премиум сайт', 'Premium or 3D website'], ecommerce: ['E-commerce', 'Онлайн магазин', 'Online store'], signature: ['Signature 3D', 'Интерактивен 3D сайт', 'Premium or 3D website'], redesign: ['Website redesign', 'Редизайн на сайт', 'Website redesign'], care: ['Monthly maintenance', 'Месечна поддръжка', 'Improve or maintain a website'], editing: ['Website editing and optimisation', 'Редакция и оптимизация', 'Improve or maintain a website'], custom: ['Custom development', 'Персонализирана изработка', 'Custom web application'] };
  const I = { automotive: 'Automotive', shop: 'Shop or e-commerce', hotel: 'Hotel or guesthouse', realestate: 'Real estate', beauty: 'Beauty and wellness', construction: 'Construction', cafe: 'Restaurant or cafe', services: 'Professional services' };
  const N = { torq: 'TORQ', aurel: 'AUREL', solvara: 'SOLVARA', estora: 'ESTORA', elorisse: 'ÉLORISSE', vertex: 'VERTEX', origin: 'ORIGIN', revive: 'REVIVE', care: 'CARE CENTER', optimize: 'OPTIMIZE', nexora: 'NEXORA' };
  if (I[q.get('industry')]) pick('Industry', I[q.get('industry')]);
  let k = q.get('package');
  if (q.get('bundle')) { try { sessionStorage.removeItem('nc-pkg'); } catch (e) {} } else {
    try { if (P[k]) sessionStorage.setItem('nc-pkg', k); else k = sessionStorage.getItem('nc-pkg'); } catch (e) {}
    if (P[k]) {
      const p = P[k], h = hid('Package', p[0]); pick('Website type', p[2]);
      let pj = {}; try { pj = JSON.parse((document.getElementById('NcPkgPr') || {}).textContent || '{}'); } catch (e) {}
      const n = say((bg ? 'Избрана услуга: ' + p[1] : 'Selected service: ' + p[0]) + (pj[k] ? ', ' + pj[k] : '') + '. '), b = document.createElement('button');
      n.classList.add('nc-ap__pkg'); b.type = 'button'; b.className = 'nc-ap__pkgx'; b.textContent = bg ? 'Премахни' : 'Remove';
      b.addEventListener('click', () => { h.value = ''; try { sessionStorage.removeItem('nc-pkg'); } catch (e) {} n.remove(); }); n.append(b);
    }
  }
  const d = (q.get('demo') || '').toLowerCase();
  if (N[d]) { hid('Inspired by', N[d] + ' demo'); say(bg ? 'Харесали сте примера ' + N[d] + '. Вашият сайт ще има собствен дизайн.' : 'You liked the ' + N[d] + ' example. Your website gets its own design.').setAttribute('data-from', d); }
})();
'''
wr('assets/nc-blueprint.js',J)
