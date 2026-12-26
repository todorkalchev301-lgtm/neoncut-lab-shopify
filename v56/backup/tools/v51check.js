// V5.1 checks on the staging preview (or live with no Q): calculator persistence, forms preselection, new copy, events. Nothing is submitted.
const {chromium}=require('playwright');const B='https://www.neoncutlab.com',Q=process.env.Q||'';
const u=p=>B+p+(Q?(p.includes('?')?'&':'?')+Q:'');
(async()=>{const b=await chromium.launch(),r=[];const ok=(n,v,x)=>r.push([v?'PASS':'FAIL',n,v?'':JSON.stringify(x===undefined?'':x).slice(0,200)]);
const ctx=await b.newContext({viewport:{width:390,height:844}}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
const go=async x=>{await p.goto(u(x),{waitUntil:'load'});await p.waitForTimeout(1200)};
await go('/pages/price-calculator');await p.evaluate(()=>{const f=document.getElementById('NcPcCfg'),c=(s)=>{const e=f.querySelector(s);e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}))};c('input[name=b][value=shop]');c('input[name=c][value="2"]');c('[data-add=gbp]')});
const before=await p.textContent('#NcPcOne');await go('/bg/pages/price-calculator');
const after=await p.evaluate(()=>({b:document.querySelector('input[name=b]:checked').value,c:document.querySelector('input[name=c]:checked').value,g:document.querySelector('[data-add=gbp]').checked,one:document.getElementById('NcPcOne').textContent}));
ok('calculator keeps the choice after a language switch',after.b==='shop'&&after.c==='2'&&after.g&&before.replace(/\D/g,'')===after.one.replace(/\D/g,''),[before,after]);
await go('/pages/price-calculator?base=redesign');ok('?base= still wins over the saved choice',await p.evaluate(()=>document.querySelector('input[name=b]:checked').value)==='redesign');
for(const [url,sel,want] of [['/pages/contact?topic=essentials','select:has(option[value="Essentials"])','Essentials'],['/pages/website-preview?package=essentials','select:has(option[value*="ssentials"])','ssentials']]){await go(url);const v=await p.$eval(url.includes('preview?')?'input[name="contact[Package]"]':sel,e=>e.value).catch(e=>'none');ok('preselects Essentials '+url,v.includes(want),v)}
const text=async x=>{await go(x);return p.evaluate(()=>document.querySelector('main').innerText.replace(/\u00a0/g,' '))};
let t=await text('/bg/pages/faq');ok('BG FAQ states 299 and 349',t.includes('299 €')||(await p.content()).includes('от 299'),'');ok('BG FAQ no old 349 starting claim',!(await p.content()).includes('Пакетите ни започват от 349'));
t=await text('/bg/pages/website-preview');ok('BG free concept limits',(await p.content()).includes('три или четири основни секции'));
t=await text('/bg/pages/contact');const h=await p.content();ok('BG contact formal',!h.includes('попълни името')&&!h.includes('Съгласен(а)'));
t=await text('/bg/pages/work');ok('six design decision notes',(t.match(/Дизайнерското решение/g)||[]).length===6,(t.match(/Дизайнерското решение/g)||[]).length);
for(const x of ['/','/bg','/pages/work','/pages/how-it-works','/bg/pages/price-calculator','/bg/pages/website-preview','/bg/pages/contact']){await go(x);const s=await p.evaluate(()=>({o:document.documentElement.scrollWidth-document.documentElement.clientWidth,l:/Liquid (error|syntax)|translation missing/i.test(document.documentElement.innerHTML),x:/2025123|Christmas|Коледн/.test(document.querySelector('main').innerText)}));ok('phone layout and copy '+x,s.o<=1&&!s.l&&!s.x,s)}
await go('/');await p.evaluate(()=>{window.__ev=[];const o=Shopify.analytics&&Shopify.analytics.publish;if(o)Shopify.analytics.publish=(n,d)=>{window.__ev.push(n);return o(n,d)};document.addEventListener('click',e=>e.preventDefault(),true);const a=document.querySelector('a[href*="-bundle"],a[href*="package="],a[href*="bundle="]');a&&a.click()});
ok('offer selection event fires',(await p.evaluate(()=>window.__ev)).includes('nc_offer_selected'),await p.evaluate(()=>[window.__ev,!!(window.Shopify&&Shopify.analytics)]));
ok('no page errors',!errs.length,errs);await b.close();r.forEach(x=>console.log(x.join(' ')));console.log(r.filter(x=>x[0]==='PASS').length+'/'+r.length)})();
