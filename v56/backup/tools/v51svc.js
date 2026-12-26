// What each service page states, as word matches in the page text. A presence check only.
const {chromium}=require('playwright');
const P=['essentials','launch-website','business-website','premium-website','ecommerce-website','signature-3d-website','website-redesign','website-maintenance','website-editing'];
const C={'who it is for':/who (it|this)|for (new|established|local|brands|businesses|shops)|best for/i,problem:/problem|does this sound|struggle|outdated|hard to/i,benefit:/so (you|that|customers)|benefit|more (enquir|book|order)/i,'saves time':/save[sd]? .{0,20}time|time.?saving|without (phoning|calling)|hours? a (week|month)|yourself/i,included:/included|you get/i,limits:/not included|does not include|limit|up to/i,price:/€\s?\d/,demo:/demo/i,bundle:/bundle|months? of care/i,timeline:/timeline|schedule/i,revisions:/round|revision/i,ownership:/your name|ownership|you own/i,handover:/handover|training/i};
(async()=>{const b=await chromium.launch(),p=await b.newPage();
for(const s of P){const r=await p.goto('https://www.neoncutlab.com/pages/'+s,{waitUntil:'load'});if(r.status()!==200){console.log(s,'status',r.status());continue}
 const [t,f]=await p.evaluate(()=>[document.querySelector('main').textContent.replace(/\s+/g,' '),!!document.querySelector('main form[action*="/contact"]')]);
 console.log(s,'missing:',Object.keys(C).filter(k=>!C[k].test(t)).concat(f?[]:['inquiry form']).join(', ')||'none')}
await b.close()})();
