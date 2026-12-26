// node tools/bgread.js demo,demo : every unique Bulgarian line as shown on all routes (for a reading pass)
const {chromium}=require('playwright');const srv=require('./serve')(0);
(async()=>{const b=await chromium.launch();for(const d of process.argv[2].split(',')){const p=await(await b.newContext({viewport:{width:1366,height:900}})).newPage();const u=`http://localhost:${srv.address().port}/${d}.bg.html`;
await p.goto(u);await p.waitForTimeout(400);const seen=new Set(),out=[],q=['#/'],done=new Set();
while(q.length&&done.size<60){const h=q.shift();if(done.has(h))continue;done.add(h);await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(160);
const r=await p.evaluate(()=>({t:(document.querySelector('.nd')||document.body).innerText,a:[...document.querySelectorAll('a[href^="#/"]')].map(a=>a.getAttribute('href')),x:[...document.querySelectorAll('[aria-label],[placeholder],img[alt]')].map(e=>e.getAttribute('aria-label')||e.getAttribute('placeholder')||e.alt)}));
r.a.forEach(a=>{const k=a.replace(/[?].*/,'');const n=[...done,...q].filter(z=>z.split('/').slice(0,2).join('/')==k.split('/').slice(0,2).join('/')).length;if(!done.has(a)&&n<14)q.push(a)});
for(let l of r.t.split('\n').concat(r.x)){l=(l||'').trim();const k=l.replace(/[\d.,]+/g,'#');if(/[а-я]{2}/i.test(l)&&!seen.has(k)){seen.add(k);out.push(l)}}}
console.log('## '+d+' '+done.size+' routes\n'+out.join(' | '))}await b.close();srv.close()})()
