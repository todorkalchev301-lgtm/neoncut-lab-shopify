const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root='/home/user/neoncut-lab-shopify';
(async()=>{const s=http.createServer((q,r)=>{const f=root+decodeURIComponent(q.url.split('?')[0]);try{r.setHeader('content-type',/\.html$/.test(f)?'text/html':/js$/.test(f)?'text/javascript':'application/octet-stream');r.end(fs.readFileSync(f))}catch(e){r.statusCode=404;r.end()}}).listen(8977);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1400,height:880}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()=='error')console.log(m.text())});
await p.goto('http://localhost:8977/v56/eng.html');await p.waitForFunction(()=>window.e,null,{timeout:40000});await p.evaluate(()=>e.frame(.9));await p.waitForTimeout(1500);const out='/tmp/claude-0/s/904434158125/scratchpad/tq56/';
await p.screenshot({path:out+'e0.png'});if(process.argv[2]){for(const k of process.argv[2].split(',')){await p.evaluate(k=>e.select(k),k);await p.waitForTimeout(5000);await p.screenshot({path:out+'e-'+k+'.png'})}}
await b.close();s.close()})();
