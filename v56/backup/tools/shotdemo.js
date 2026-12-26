// Screenshot demos: node tools/shotdemo.js name... (Q=preview_theme_id=.. optional)
const {chromium,devices}=require('playwright');
const Q=process.env.Q?'?'+process.env.Q:'',B='https://www.neoncutlab.com',D=process.env.OUT||'/tmp/claude-0/s/904434158125/scratchpad/demos/';
require('fs').mkdirSync(D,{recursive:true});
(async()=>{const b=await chromium.launch();
for(const n of process.argv.slice(2)){const u=n==='vertex'?'/pages/construction-demo':'/pages/demo-'+n;
 for(const [v,o] of [['d',{viewport:{width:1366,height:800}}],['m',{...devices['iPhone 13'],deviceScaleFactor:1}]]){const c=await b.newContext(o),p=await c.newPage(),e=[];p.on('pageerror',x=>e.push(x.message));
  await c.addCookies([]);await p.goto(B+u+Q,{waitUntil:'load'});await p.waitForTimeout(1200);
  await p.getByRole('button',{name:/^(Only necessary|Decline)/}).click({timeout:4000}).catch(()=>{});
  await p.addStyleTag({content:'#PBarNextFrameWrapper{display:none!important}'});
  const H=await p.evaluate(()=>document.body.scrollHeight);for(let y=0;y<H;y+=500){await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await p.waitForTimeout(80)}await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(900);
  await p.screenshot({path:D+n+'-'+v+'-top.png',scale:'css'});await p.screenshot({path:D+n+'-'+v+'.png',fullPage:true,scale:'css'});console.log(n,v,H,e.length);await c.close()}}
await b.close()})();
