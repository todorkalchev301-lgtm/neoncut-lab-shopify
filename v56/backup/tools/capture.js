// real screenshots of the six demos; the 44 px demo bar is cropped away
const {chromium}=require('playwright');const srv=require('./serve')(0);const O=__dirname+'/../shots/raw/';
(async()=>{const port=srv.address().port;const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const J=[];for(const d of ['origin','torq','solvara','aurel','estora','elorisse','vertex','revive','care','optimize','nexora'])for(const l of ['en','bg'])for(const m of [0,1])J.push([d,l,m]);const only=process.argv[2];
const run=async()=>{let j;while(j=J.shift()){const [d,l,m]=j;if(only&&!only.split(',').includes(d))continue;const c=await b.newContext({viewport:m?{width:390,height:844+44}:{width:1440,height:900+44},deviceScaleFactor:m?2:1.25,reducedMotion:'reduce',locale:l==='bg'?'bg-BG':'en-GB',isMobile:!!m,hasTouch:!!m});const p=await c.newPage();
 const u=d==='vertex'?`http://localhost:8155${l==='bg'?'/bg':''}/pages/construction-demo`:`http://localhost:${port}/${d}.${l}.html`;
 if(d==='vertex')await p.addInitScript(l=>{try{localStorage.setItem('nc-lang',l)}catch(e){}},l);
 await p.goto(u,{waitUntil:'load'});await p.waitForTimeout(d==='vertex'?1500:900);const s=m?{width:390,height:844}:{width:1440,height:900};await p.screenshot({path:O+`${d}-${l}-${m?'m':'d'}.png`,clip:{x:0,y:0,...s}});await c.close()}};
await Promise.all([run(),run(),run(),run(),run()]);await b.close();srv.close()})()
