// VERTEX first-click Play, language persistence, cookie banner and chat launcher. No messages are sent.
const {chromium,devices}=require('playwright');const B='https://www.neoncutlab.com',Q=process.env.Q||'';const u=p=>B+p+(Q?'?'+Q:'');
(async()=>{const b=await chromium.launch();const out=[];const ok=(n,v,x)=>out.push((v?'PASS ':'FAIL ')+n+(v?'':' '+JSON.stringify(x).slice(0,300)));
for(const [l,opt] of [['en',{viewport:{width:1366,height:768}}],['bg',devices['Pixel 7']]]){const c=await b.newContext(opt),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(u((l==='bg'?'/bg':'')+'/pages/construction-demo'),{waitUntil:'load'});await p.waitForTimeout(2500);
 const bt=p.locator('main button',{hasText:l==='bg'?/Стартирайте/:/Start tour/}).first();
 if(await bt.count()){await bt.scrollIntoViewIfNeeded();await p.waitForTimeout(3500);const a1=(await bt.innerText()).trim();await bt.click({timeout:8000});await p.waitForTimeout(1200);const z1=await p.locator('main button',{hasText:l==='bg'?/пауза|спри/i:/Pause tour/}).count();ok(l+' VERTEX first click starts the tour',z1>0,[a1,await p.locator('main button').allInnerTexts()])}else ok(l+' VERTEX tour button found',false,(await p.locator('main button').allInnerTexts()).map(x=>x.slice(0,20)))
 ok(l+' VERTEX no page errors',!errs.length,errs);await c.close()}
const c=await b.newContext(devices['Pixel 7']),p=await c.newPage();await p.goto(u('/pages/websites'),{waitUntil:'load'});await p.waitForTimeout(2500);
const banner=await p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&/accept|decline|necessary|приемам|приемане|необходим|отказвам|приеми|откажи/i.test(e.innerText)).map(e=>{const r=e.getBoundingClientRect();return [e.innerText.trim(),Math.round(r.height),r.bottom<=innerHeight+1]}));
ok('cookie banner offers accept and decline',banner.length>=2&&banner.every(x=>x[2]&&x[1]>=40),banner);
await p.addStyleTag({content:'#PBarNextFrameWrapper{display:none!important}'});
const vis=()=>p.evaluate(()=>{const l=document.querySelector('.ncc button');if(!l)return null;const s=getComputedStyle(l),r=l.getBoundingClientRect();const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {shown:s.visibility!=='hidden'&&s.opacity!=='0'&&s.display!=='none'&&!!h&&(h===l||l.contains(h)),w:r.width}});
const before=await vis();ok('chat launcher stays out of the way while the banner is open',before&&!before.shown,before);
await p.getByRole('button',{name:/^(Decline|Only necessary|Само необходимите|Само необходими|Отказване|Откажи|Отхвърляне)/}).first().click({timeout:8000}).catch(()=>{});await p.waitForTimeout(2500);
const after=await vis();ok('chat launcher appears after the cookie choice',after&&after.shown&&after.w>=40,after);
await p.locator('.ncc button').first().click({timeout:8000}).catch(e=>out.push('NOTE chat click failed'));await p.waitForTimeout(1200);
ok('chat opens and says it is an AI',/AI|изкуствен интелект|ИИ/.test(await p.locator('.ncc').innerText()),(await p.locator('.ncc').innerText()).slice(0,200));
await p.goto(u('/pages/websites'),{waitUntil:'load'});await p.waitForTimeout(2000);
await p.evaluate(()=>{const e=document.getElementById('dropdownSelect')||document.getElementById('drawerSelect');e.value='bg';e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(5000);
ok('manual switch opens Bulgarian',new URL(p.url()).pathname.startsWith('/bg'),p.url());
await p.goto(B+'/'+(Q?'?'+Q:''),{waitUntil:'load'});await p.waitForTimeout(3000);
ok('manual choice persists on the next visit',(await p.getAttribute('html','lang'))==='bg',p.url());
console.log(out.join('\n'));await b.close()})();
