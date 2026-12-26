// node tools/shotlocal.js name [lang] : full-page desktop and phone shots of the local build, with error and overflow checks
const {chromium,devices}=require('playwright'),serve=require('./serve.js');
const D='/tmp/claude-0/s/904434158125/scratchpad/demos/';
(async()=>{const s=serve(8131),b=await chromium.launch(),[n,l='en',hash='']=process.argv.slice(2);
for(const [v,o] of [['d',{viewport:{width:1366,height:800}}],['m',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}]]){const c=await b.newContext(o),p=await c.newPage(),e=[];p.on('pageerror',x=>e.push(x.message));p.on('response',r=>{if(r.status()>=400)e.push(r.status()+' '+r.url())});
 await p.goto(`http://localhost:8131/${n}.${l}.html${hash}`,{waitUntil:'load'});await p.waitForTimeout(500);
 const H=await p.evaluate(()=>document.body.scrollHeight);for(let y=0;y<H;y+=500){await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await p.waitForTimeout(60)}await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(700);
 await p.screenshot({path:D+'L-'+n+'-'+v+'-top.png'});await p.screenshot({path:D+'L-'+n+'-'+v+'.png',fullPage:true});
 console.log(n,l,v,H,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'errors',e.slice(0,4));await c.close()}
await b.close();s.close()})();
