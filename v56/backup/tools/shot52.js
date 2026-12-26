const {chromium,devices}=require('playwright');
const Q='preview_theme_id=212744896861',B='https://www.neoncutlab.com';
const D='/tmp/claude-0/s/904434158125/scratchpad/';
(async()=>{const b=await chromium.launch();
for(const [n,o] of [['d',{viewport:{width:1366,height:768}}],['m',devices['Pixel 7']]]){const c=await b.newContext(o),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(B+'/?'+Q,{waitUntil:'load'});await p.getByRole('button',{name:/^(Only necessary|Само необходим)/}).click({timeout:5000}).catch(()=>{});
 for(const [k,u] of [['home','/bg'],['homeen','/'],['svc','/bg/pages/ecommerce-website'],['care','/pages/website-maintenance']]){const r=await p.goto(B+u+'?'+Q,{waitUntil:'load'});await p.addStyleTag({content:'#PBarNextFrameWrapper,#preview-bar-iframe{display:none!important}.shopify-section{content-visibility:visible!important}[data-st-reveal]{opacity:1!important;transform:none!important}'});
  const H=await p.evaluate(()=>document.body.scrollHeight);for(let y=0;y<H;y+=600){await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await p.waitForTimeout(60)}await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(700);
  const i=await p.evaluate(()=>({o:document.documentElement.scrollWidth-document.documentElement.clientWidth,liq:/Liquid error|translation missing/i.test(document.body.innerText),h:document.body.scrollHeight}));
  console.log(n,k,r.status(),JSON.stringify(i),errs.length);
  await p.screenshot({path:D+`v52-${n}-${k}-top.png`,scale:'css'});await p.screenshot({path:D+`v52-${n}-${k}.png`,fullPage:true,scale:'css'})}
 await c.close()}
await b.close()})();
