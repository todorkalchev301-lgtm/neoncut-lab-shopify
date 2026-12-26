const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();let bad=0,n=0;
const P=['/','/pages/work','/pages/websites','/pages/website-blueprint','/pages/premium-website','/pages/website-care','/pages/about','/pages/contact','/pages/faq','/pages/pricing','/pages/website-optimization','/collections/all','/cart'];
const g=async(q)=>{const c=await b.newContext({viewport:{width:1280,height:900}});const o={};if(q){const p=await c.newPage();await p.goto('https://www.neoncutlab.com/?'+q);await p.close()}
for(const l of ['','/bg'])for(const u of P){const p=await c.newPage();try{const r=await p.goto('https://www.neoncutlab.com'+l+u+(q?'?'+q:''),{waitUntil:'domcontentloaded',timeout:45000});await p.waitForTimeout(900);o[l+u]=r.status()+'|'+(await p.evaluate(()=>[...document.querySelectorAll('h1,h2,h3,main p,main a,main button,footer a')].map(e=>e.textContent.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n')))}catch(e){o[l+u]='ERR '+e.message.slice(0,60)}await p.close()}
await c.close();return o};
const [A,B]=await Promise.all([g(''),g('preview_theme_id=212777009501')]);
for(const k in A){n++;const x=A[k].split('\n'),y=B[k].split('\n');const d=x.filter(t=>!y.includes(t)).concat(y.filter(t=>!x.includes(t)));console.log(k,A[k].slice(0,3),B[k].slice(0,3),x.length,d.length?JSON.stringify(d.slice(0,3)).slice(0,200):'same');if(d.length)bad++}
console.log(n,'pages, different',bad);await b.close()})()
