# V5.5: old preview offer -> website blueprint (meaning rewritten, not only words)
from lib import *
import glob
CB='Получете безплатен план за вашия сайт';CE='Get Your Free Website Blueprint'
R=[
('Заявете безплатна концепция с тази конфигурация','Получете безплатен план с тази конфигурация'),
('Request a Free Concept With This Configuration','Get a Free Blueprint With This Configuration'),
('Заявете безплатната концепция с избраното пакетно решение.','Заявете безплатния план с избраното пакетно решение.'),
('Request your free concept with this bundle selected.','Request your free blueprint with this bundle selected.'),
('<h2 class="st-h2" id="NcPcReqH">{% if bg %}Заявете безплатна концепция{% else %}Request your free concept{% endif %}</h2>','<h2 class="st-h2" id="NcPcReqH">{% if bg %}Получете безплатен план за вашия сайт{% else %}Request your free website blueprint{% endif %}</h2>'),
('Безплатна концепция правим за подходящи проекти, по една на бизнес.','С офертата получавате и безплатен индивидуален план и структура за сайта, по един на бизнес.'),
('We make free concepts for projects that are a good fit, one per business.','You also receive a free personalised website blueprint, one per business.'),
('Заявете безплатна концепция',CB),('Get My Free Website Preview',CE),('Get Your Free Website Concept',CE),
# service pages
('Безплатна персонализирана концепция~Вижте концепция на началната си страница, направена за вашия бизнес, преди да платите каквото и да е.','Безплатен индивидуален план~Получавате писмена структура на сайта: страници, съдържание, функционалности и препоръчано решение, преди да платите каквото и да е.'),
('Free personalised preview~See a concept of your homepage made for your business before you pay anything.','Free personalised blueprint~You get a written structure for your website: pages, content, features and a recommended solution, before you pay anything.'),
('Безплатна концепция~Разкажете ни за бизнеса си за няколко минути. Ако проектът е подходящ, получавате личен линк към концепция на началната страница.','Безплатен план~Разкажете ни за бизнеса си за няколко минути. Подготвяме план на сайта със структура, страници и функционалности и ви го изпращаме по имейл.'),
('Free preview~Tell us about your business in a few minutes. If we are a fit, you get a private link to a homepage concept.','Free blueprint~Tell us about your business in a few minutes. We prepare a plan of your website with its structure, pages and features and send it by email.'),
('Наистина ли концепцията е безплатна?~Да. Без плащане и без данни за карта. Изготвяме концепция, когато проектът е подходящ за нас, по една за бизнес.','Наистина ли планът е безплатен?~Да. Без плащане и без данни за карта, по един план на бизнес. Безплатен е планът, а дизайнът и разработката на сайта са платени услуги.'),
('Is the preview really free?~Yes. No payment and no card. We make a preview when a project looks like a good fit, one preview per business.','Is the blueprint really free?~Yes. No payment and no card, one blueprint per business. The plan is free, while design and development are paid services.'),
('“ вече е избран. Ако проектът е подходящ, личният линк идва по имейл от info@neoncutlab.com.','“ вече е избран. Планът идва по имейл от info@neoncutlab.com, след като прегледаме заявката ви.'),
(' already selected. If we are a fit, your private preview link comes by email from info@neoncutlab.com.',' already selected. Your blueprint comes by email from info@neoncutlab.com once we have reviewed your details.'),
# redesign / care / editing pages
('Първо безплатна концепция~Подходящите бизнеси виждат персонализирана концепция на преработената си начална страница, преди да решат.','Първо безплатен план~Преглеждаме сегашния ви сайт и получавате писмен план: какво да остане, какво да се промени и в какъв ред, преди да решите.'),
('A free redesign concept first~Businesses that are a good fit see a personal concept of their redesigned homepage before they commit.','A free redesign blueprint first~We review your current site and you get a written plan: what stays, what changes and in what order, before you decide.'),
('Първо безплатна концепция','Първо безплатен план'),('Free redesign concept first','Free redesign blueprint first'),
('Какво включва безплатната концепция?','Какво включва безплатният план?'),('What does the free concept include?','What does the free blueprint include?'),
('Персонализирана концепция на преработената ви начална страница, на личен линк, за подходящите бизнеси. Това е концепция, а не готов сайт.','Структура на новия сайт, препоръки за страниците и съдържанието, нужните функционалности и как да се запазят адресите, които Google вече познава. Това е план, а не дизайн или готов сайт.'),
('A personal concept of your redesigned homepage on a private link, for businesses that are a good fit. It is a concept, not a finished site.','The structure of the new site, recommendations for pages and content, the features you need and how to keep the addresses Google already knows. It is a plan, not a design or a finished site.'),
('Заявката отнема няколко минути. Ако проектът е подходящ, персонализираната концепция за редизайна идва по имейл от info@neoncutlab.com.','Заявката отнема няколко минути. Планът за редизайна идва по имейл от info@neoncutlab.com, след като прегледаме сегашния ви сайт.'),
('Apply in a few minutes. If we are a fit, your personal redesign concept arrives by email from info@neoncutlab.com.','Apply in a few minutes. Your redesign blueprint arrives by email from info@neoncutlab.com once we have reviewed your current site.'),
# bundles
('Наистина ли концепцията е безплатна?~Да. Концепцията на личен линк е безплатна и не ви задължава с нищо. Безплатна е само концепцията: сайтът и месеците поддръжка се плащат по цената във фиксираната писмена оферта.','Наистина ли планът е безплатен?~Да. Индивидуалният план и структурата за сайта са безплатни и не ви задължават с нищо. Безплатен е само планът: сайтът и месеците поддръжка се плащат по цената във фиксираната писмена оферта.'),
('Is the personalised concept really free?~Yes. The concept on a private link is free and does not commit you to anything. Only the concept is free: the website and the care months are paid, at the price in your fixed written quote.','Is the personalised blueprint really free?~Yes. The plan and structure for your website are free and do not commit you to anything. Only the blueprint is free: the website and the care months are paid, at the price in your fixed written quote.'),
('и първо безплатна персонализирана концепция.','и първо безплатен индивидуален план за сайта.'),('and a free personalised concept first.','and a free personalised website blueprint first.'),
('Започнете с безплатна концепция.','Започнете с безплатен план.'),('Start with a free concept.','Start with a free blueprint.'),
# faq section
('Наистина ли концепцията е безплатна?','Наистина ли планът е безплатен?'),('Is the preview really free?','Is the blueprint really free?'),
('Да. Без плащане и без данни за карта. Изготвяме концепция, когато проектът е подходящ за нас, по една за бизнес.','Да. Без плащане и без данни за карта, по един план на бизнес. Безплатен е планът, а дизайнът и разработката на сайта са платени услуги.'),
('Yes. No payment and no card. We make a preview when a project looks like a good fit, and we make one preview per business.','Yes. No payment and no card, one blueprint per business. The plan is free, while design and development are paid services.'),
('Какво точно включва концепцията?','Какво точно включва планът?'),('What exactly is in the preview?','What exactly is in the blueprint?'),
('Концепция на началната ви страница, съобразена с бизнеса ви, на личен линк, който отваряте на телефон и компютър. Това е първоначална посока, а не готов сайт.','Цели и аудитория, карта на сайта, структура на началната страница, препоръки за съдържанието, нужните функционалности, първи стъпки за SEO, препоръчано решение и ориентировъчна цена. Получавате го като PDF или на личен линк. Това е план, а не дизайн или готов сайт.'),
('A concept of your homepage based on your business, on a private link you can open on your phone and computer. It is a first direction, not a finished website.','Goals and audience, a sitemap, the structure of your homepage, content recommendations, the features you need, first SEO steps, a recommended solution and an estimated price. You receive it as a PDF or on a private link. It is a plan, not a design or a finished website.'),
('Какво следва, след като я видя?','Какво следва, след като получа плана?'),('What happens after I see it?','What happens after I receive it?'),
('Вие избирате: одобрявате посоката, искате промени, искате пълна оферта, уговаряте разговор или се отказвате. Без ангажимент.','Вие избирате: задавате въпроси, искате промени в обхвата, поръчвате сайта по писмена оферта или използвате плана сами. Без ангажимент.'),
('You choose: approve the direction, ask for changes, request a full quote, book a call or walk away. There is no obligation.','You choose: ask questions, change the scope, order the website with a written quote or use the plan on your own. There is no obligation.'),
('Да. Много от концепциите са за редизайн: показваме как може да изглежда и да работи сегашният ви сайт.','Да. Преглеждаме сегашния сайт и в безплатния план описваме какво да остане, какво да се промени и как да се запазят адресите, които Google познава.'),
('Yes. Many previews are redesigns: we show how your current site could look and work.','Yes. We review your current site, and the free blueprint describes what to keep, what to change and how to preserve the addresses Google already knows.'),
# process
('Complimentary preview','Free website blueprint'),('{% if bg %}Безплатна концепция{% else %}Free website','{% if bg %}Безплатен план{% else %}Free website'),
('Ако проектът е подходящ, изготвяме концепция на началната ви страница и ви пращаме личен линк.','Подготвяме индивидуален план: карта на сайта, структура на началната страница, функционалности и препоръчано решение. Основателят преглежда всеки план, преди да го получите.'),
('If it is a good fit, we design a concept of your homepage and send you a private link.','We prepare a personalised plan: sitemap, homepage structure, features and a recommended solution. The founder reviews every blueprint before you receive it.'),
('в четири кратки стъпки.','в три кратки стъпки.'),('in four short steps.','in three short steps.'),
('Кратка заявка в четири стъпки. Ако проектът е подходящ, изработваме безплатна концепция на началната ви страница. Безплатна е концепцията, а не целият сайт.','Кратка заявка в три стъпки. Получавате безплатен индивидуален план и структура за сайта. Безплатен е планът, а дизайнът и разработката са платени.'),
('A short application in four steps. If the project is a fit, we design a free concept of your homepage. The concept is free, the full website is not.','A short application in three steps. You receive a free personalised blueprint for your website. The plan is free, while design and development are paid.'),
('От първия поглед до пускането.','От плана до пускането.'),('From first look to launch.','From blueprint to launch.'),
# hero
('Вижте бъдещия си сайт{% else %}See Your Future Website',CB+'{% else %}'+CE),
('Персонализираната концепция е безплатна за проекти, които отговарят на условията ни. Тя показва посоката за началната страница и не е готовият сайт.','Планът е безплатен и индивидуален: структура, страници и функционалности за вашия сайт. Дизайнът и разработката са платени услуги.'),
('The personalised concept is complimentary for qualified applicants. It shows a direction for your homepage and is not the finished website.','The blueprint is free and personal: structure, pages and features for your website. Design and development are paid services.'),
# cta band
('Вижте бъдещия си сайт, преди да решите.','Всеки успешен сайт започва с правилната стратегия.'),('See your future website before you commit.','A successful website starts with the right strategy.'),
('Заявката отнема няколко минути. Ако проектът е подходящ, личният линк идва по имейл от info@neoncutlab.com.','Разкажете ни за бизнеса си в три кратки стъпки. Изпращаме ви индивидуален план и структура за сайта по имейл от info@neoncutlab.com. Планът е безплатен, а дизайнът и разработката са платени услуги.'),
('It takes a few minutes to apply. If we are a fit, your private preview link comes by email from info@neoncutlab.com.','Tell us about your business in three short steps. We send you a personalised plan and structure for your website by email from info@neoncutlab.com. The blueprint is free, while design and development are paid services.'),
# founder, packages, principles, contact, svc demos, quick form, footer, header
('Затова предлагаме персонализирана концепция преди плащане, ясни цени','Затова предлагаме безплатен индивидуален план преди плащане, ясни цени'),
('Our approach is built around personalised website concepts before payment, transparent pricing','Our approach is built around a free personalised website blueprint before payment, transparent pricing'),
('Всеки проект започва с безплатна концепция и завършва','Всеки проект започва с безплатен план и завършва'),
('Концепция преди решението.','План преди решението.'),('A concept before you decide.','A blueprint before you decide.'),
('За подходящи проекти, без заплащане. Показва как мислим за вашия бизнес.','Без заплащане. Показва какво трябва да съдържа сайтът ви и защо.'),('Complimentary for qualified projects. It shows how we think about your business.','Free of charge. It shows what your website should contain and why.'),
('цена или безплатната концепция?','цена или безплатния план?'),
('Поискайте концепция за вашия сайт','Заявете план за подобен сайт'),('Get a concept for your website','Request a Blueprint for a Similar Website'),
('Ако проектът е подходящ, следващата стъпка е безплатната концепция.','Следващата стъпка е безплатният план за вашия сайт.'),('If the project is a fit, the free concept is the next step.','The next step is your free website blueprint.'),
('Безплатна персонализирана концепция, преди да платите','Безплатен индивидуален план, преди да платите'),('A free personalised concept before you pay','A free personalised blueprint before you pay'),
('Ако искате безплатна концепция, можете да попълните и','Ако искате безплатен план за сайта си, можете да попълните и'),('If you would like a free concept, you can also fill in the','If you would like a free website blueprint, you can also fill in the'),
('Безплатна концепция за сайт{% else %}Free website concept','Безплатен индивидуален план за сайт{% else %}Free personalised website blueprint'),
('Вижте бъдещия си сайт, преди да го поръчате.','Всеки успешен сайт започва с правилната стратегия.'),('See your future website before you order it.','A successful website starts with the right strategy.'),
('Безплатна е само персонализираната концепция на личен линк, без предплащане. Изработката на самия сайт е платена услуга с фиксирана писмена оферта.','Индивидуалният план и структурата за сайта са безплатни и без предплащане. Дизайнът и разработката са платени услуги с фиксирана писмена оферта.'),
('Only the personalised concept on a private link is free, with no upfront payment. Building the website itself is a paid service with a fixed written quote.','The personalised plan and structure for your website are free, with no upfront payment. Design and development are paid services with a fixed written quote.'),
('Безплатна концепция{% else %}Free website preview{% endif %}</a>','Безплатен план за сайт{% else %}Free Website Blueprint{% endif %}</a>'),
('Free website preview before you commit. No upfront payment, no obligation.','A successful website starts with the right strategy. Get your free website blueprint.'),
# custom development page
('За подходящите проекти първо виждате безплатна концепция на началната страница: три или четири секции в една творческа посока.','Получавате безплатен индивидуален план: карта на сайта, функционалности, пътя на клиента и препоръчана платформа.'),
('For projects that are a good fit, you first see a free homepage concept with three or four sections in one creative direction.','You receive a free personalised blueprint: sitemap, features, customer journey and a recommended platform.'),
('{% if bg %}Показваме{% else %}We show{% endif %}','{% if bg %}Планираме{% else %}We plan{% endif %}'),
('name="contact[Free concept]"','name="contact[Free website blueprint]"'),
('Искам безплатна концепция на началната страница. Изготвяме по една на бизнес, за подходящи проекти.','Искам и безплатен индивидуален план и структура за сайта. Изготвяме по един план на бизнес.'),
('I would like a free homepage concept. We make one per business, for projects that are a good fit.','I would also like the free personalised website blueprint. We prepare one per business.'),
('Is the concept really free?','Is the blueprint really free?'),
('Да. Тя обхваща три или четири секции от началната страница в една творческа посока и не ви задължава с нищо. Изготвяме я за проекти, които можем да поемем, след кратка проверка.','Да. Планът е безплатен и не ви задължава с нищо. Описва структурата, функционалностите и препоръчаното решение. Дизайнът и разработката са платени услуги.'),
('Yes. It covers three or four homepage sections in one creative direction and does not commit you to anything. We make it for projects we can take on, after a short check.','Yes. The blueprint is free and does not commit you to anything. It describes the structure, the features and the recommended solution. Design and development are paid services.'),
# locales, chat
('Вижте концепция на сайта си, преди да се ангажирате. Без предплащане и без задължение.','Получете структура, страници и функционалности за вашия сайт. Без предплащане и без задължение.'),
('Бонус: безплатна концепция за сайта ви, преди да се ангажирате. Без задължение.','Бонус: безплатен индивидуален план за сайта ви. Без задължение.'),('Bonus: a free website preview before you commit. No obligation.','Bonus: a free personalised website blueprint. No obligation.'),
('Започнете с безплатна концепция за сайта. Без задължение.','Започнете с безплатен план за сайта. Без задължение.'),('Start with a free website preview. No obligation.','Start with a free website blueprint. No obligation.'),
('Get your free personalised website preview before you commit.','Start with a free personalised website blueprint.'),
("nc_free_concept_requested",'nc_blueprint_requested'),
("template.suffix == 'website-preview'","template.suffix == 'website-preview' or template.suffix == 'website-blueprint'"),
('the free preview? Write to us.','the free blueprint? Write to us.'),
('Безплатна концепция{% else %}Free preview{% endif %}','Безплатен план{% else %}Free blueprint{% endif %}'),
('Every project starts with a free preview and ends','Every project starts with a free blueprint and ends'),
('Кандидатствайте в четири кратки стъпки','Изпратете заявка в три кратки стъпки'),('Apply in four short steps','Apply in three short steps'),
('Вижте персонализирана концепция за вашия сайт преди поръчка.','Започнете с безплатен индивидуален план за вашия сайт.'),
('See a concept of your website before you commit. No upfront payment, no obligation.','Get the structure, pages and features for your website. No upfront payment, no obligation.'),
('/pages/website-preview','/pages/website-blueprint'),
]
F=[f for d in('sections','snippets','layout','locales','assets') for f in glob.glob('base/'+d+'/*')]
skip={'sections/nc-apply.liquid','sections/st-preview.liquid','sections/nc-preview.liquid','assets/nc-preview.js','assets/nc-preview.css','layout/preview.liquid','assets/nc-apply.js','assets/nc-apply-demo.js','snippets/nc-bundle-pick.liquid'}
used={i:0 for i in range(len(R))};n=0
for f in F:
    p=f[5:]
    if p in skip or p.startswith('sections/nd-') or not p.endswith(('.liquid','.json','.js')): continue
    try: s=o=open(f,encoding='utf-8').read()
    except Exception: continue
    for i,(a,b) in enumerate(R):
        c=s.count(a)
        if c: used[i]+=c; s=s.replace(a,b)
    if s!=o: wr(p,s); n+=1; print(p)
print(n,'files')
for i,c in used.items():
    if not c: print('UNUSED',R[i][0][:110])
