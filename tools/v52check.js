// V5.2 acceptance checks. Q=preview_theme_id=... node tools/v52check.js (no Q = live)
const {chromium,devices}=require('playwright');
const Q=process.env.Q||'',B='https://www.neoncutlab.com';
let n=0,bad=0;const ok=(name,v,info='')=>{n++;if(!v){bad++;console.log('FAIL',name,info)}};
const HERO={'':['Your business deserves to stand out. Not just exist online.','We build websites that inspire confidence, communicate the value of your business and make it easier for visitors to become customers.','See Your Future Website','Explore What We Can Do','A great business should never go unnoticed.'],
 '/bg':['Бизнесът ви заслужава да бъде забелязан. Не просто да присъства онлайн.','Създаваме уебсайтове, които вдъхват доверие, представят стойността на вашия бизнес и улесняват превръщането на посетителите в клиенти.','Вижте бъдещия си сайт','Разгледайте нашите възможности','Добрият бизнес не трябва да остава незабелязан.']};
const SITES=['launch-website','business-website','premium-website','ecommerce-website','signature-3d-website','website-redesign'],ALL=SITES.concat('website-maintenance','website-editing');
const OLD=/Launch bundle|Growth bundle|Complete business bundle|пакет „Старт“|пакет „Растеж“|Цялостен бизнес|„Растеж“/;
(async()=>{const b=await chromium.launch();
for(const [vp,o] of [['desk',{viewport:{width:1366,height:768}}],['phone',devices['Pixel 7']]]){const c=await b.newContext(o),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async u=>{const s=u.includes('?')?'&':'?';const r=await p.goto(B+u+(Q?s+Q:''),{waitUntil:'load',timeout:45000});await p.waitForTimeout(500);return r.status()};
 const state=()=>p.evaluate(()=>({o:document.documentElement.scrollWidth-document.documentElement.clientWidth,t:document.querySelector('main').textContent.replace(/\s+/g,' '),h1:[...document.querySelectorAll('h1')].map(x=>x.textContent.trim()),bad:/Liquid error|translation missing/i.test(document.body.innerText)}));
 for(const L of ['','/bg']){const H=HERO[L],l=vp+' '+(L||'en');
  ok(l+' home 200',await go(L||'/')===200);let s=await state();
  const hero=await p.evaluate(()=>{const h=document.querySelector('.st-hero');return {t:h.querySelector('.st-hero__copy').textContent.replace(/\s+/g,' '),big:h.querySelector('.st-h1').textContent.replace(/\s+/g,' ').trim(),links:[...h.querySelectorAll('.st-actions a')].map(a=>[a.textContent.trim(),a.getAttribute('href')])}});
  ok(l+' headline',hero.big===H[0],hero.big);ok(l+' description',hero.t.includes(H[1]));
  ok(l+' CTAs',hero.links[0][0]===H[2]&&/website-preview/.test(hero.links[0][1])&&hero.links[1][0]===H[3]&&/pages\/work/.test(hero.links[1][1]),JSON.stringify(hero.links));
  ok(l+' hero has no price',!/€|\d+ ?(EUR|лв)|299/.test(hero.t),hero.t);
  ok(l+' H1 names web design',/Web Design|уеб дизайн/i.test(s.h1.join(' '))&&s.h1.length===1,s.h1.join('|'));
  ok(l+' problems heading and 8 answers',s.t.includes(H[4])&&await p.locator('.st-prob li').count()===8);
  const order=await p.evaluate(()=>[...document.querySelectorAll('main .st-hero,main .st-prob,main .st-svch,main .nw-show,main .st-pri,main .st-pk,main .st-faq')].map(e=>e.className.match(/st-hero|st-prob|st-svch|nw-show|st-pri|st-pk|st-faq/)[0]).join(' '));
  ok(l+' section order',order==='st-hero st-prob st-svch nw-show st-pri st-pk st-faq',order);
  ok(l+' home prices still listed',s.t.includes(L?'299 €':'€299'));
  ok(l+' home clean',s.o<=0&&!s.bad,s.o);
  for(const h of ALL){await go(L+'/pages/'+h);s=await state();const k=l+' '+h;
   ok(k+' story',await p.locator('.nc-story li').count()===3);
   ok(k+' clean',s.o<=0&&!s.bad&&s.h1.length===1&&!OLD.test(s.t),JSON.stringify([s.o,s.bad,s.h1.length,(s.t.match(OLD)||[])[0]]));
   ok(k+' price shown',/€\s?\d|\d\s?€/.test(s.t));
   const pos=await p.evaluate(()=>{const y=q=>{const e=document.querySelector(q);return e?e.getBoundingClientRect().top+scrollY:null};return [y('#SvProb'),y('#NcStory'),y('#NcOfH')]});
   ok(k+' problem, solution, offer order',pos[0]!==null&&pos[0]<pos[1]&&(pos[2]===null||pos[1]<pos[2]),JSON.stringify(pos));
   if(SITES.includes(h))ok(k+' goal bundles',(L?['Уверен старт','Устойчиво развитие','Пълно спокойствие']:['Confident Start','Steady Growth','Complete Peace of Mind']).every(x=>s.t.includes(x))&&await p.locator('[data-nc-of]').count()===4);}
  for(const [tier,name] of [['launch',L?'Уверен старт':'Confident Start'],['complete',L?'Пълно спокойствие':'Complete Peace of Mind']]){await go(L+'/pages/website-preview?bundle=business-growth&tier='+tier);
   const bp=await p.locator('[data-nc-bp-t]').first().textContent();ok(l+' '+tier+' preselected',bp.includes(name),bp);}
 }
 ok(vp+' no page errors',!errs.length,errs.slice(0,3).join(' | '));await c.close()}
await b.close();console.log(n+' checks, '+bad+' problems')})();
