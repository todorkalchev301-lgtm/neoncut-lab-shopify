// Audit every public route: SEO head, headings, alt text, links, layout, errors. BASE=... Q=preview_theme_id=... node tools/audit.js
const {chromium}=require('playwright');const fs=require('fs');
const BASE=process.env.BASE||'https://www.neoncutlab.com',Q=process.env.Q||'';
const locs=async u=>{const t=await (await fetch(u)).text();return [...t.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].replace(/&amp;/g,'&'))};
(async()=>{
let urls=[];for(const s of await locs(BASE+'/sitemap.xml'))urls.push(...await locs(s));
urls=[...new Set(urls.map(u=>new URL(u).pathname))].filter(p=>!/^\/(cdn|apps)/.test(p));
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Mobile Safari/537.36 NCAudit bot'});
const out=[],links=new Map();let i=0;
const worker=async()=>{const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));
while(i<urls.length){const path=urls[i++];errs=[];const r={path};
try{const res=await p.goto(BASE+path+(Q?'?'+Q:''),{waitUntil:'load',timeout:45000});r.status=res.status();await p.waitForTimeout(700);
Object.assign(r,await p.evaluate(()=>{const m=s=>document.querySelector(s);const vis=e=>e.offsetParent!==null;
return{title:document.title.trim(),desc:(m('meta[name=description]')||{}).content||'',canonical:(m('link[rel=canonical]')||{}).href||'',
robots:(m('meta[name=robots]')||{}).content||'',lang:document.documentElement.lang,
hreflang:[...document.querySelectorAll('link[rel=alternate][hreflang]')].map(l=>l.hreflang+' '+new URL(l.href).pathname),
h1:[...document.querySelectorAll('h1')].map(h=>h.textContent.trim().replace(/\s+/g,' ')).filter(Boolean),
noalt:[...document.querySelectorAll('img')].filter(g=>!g.hasAttribute('alt')).map(g=>g.currentSrc.split('/').pop().slice(0,50)),
overflow:document.documentElement.scrollWidth-innerWidth,
ld:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>{try{const j=JSON.parse(s.textContent);return [].concat(j['@graph']||j).map(x=>x['@type']).join('+')}catch(e){return 'INVALID'}}),
forms:[...document.querySelectorAll('main form')].filter(vis).length,
links:[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>h.startsWith(location.origin)).map(h=>new URL(h).pathname)}}));
}catch(e){r.error=e.message.slice(0,120)}
r.jsErrors=errs.slice(0,2);for(const l of r.links||[])if(!links.has(l))links.set(l,path);delete r.links;out.push(r)}await p.close()};
await Promise.all([worker(),worker(),worker(),worker()]);await b.close();
const broken=[];const rest=[...links.keys()].filter(l=>!urls.includes(l)&&!/^\/(bg\/)?(cart|account|search|checkouts?|policies|localization|customer_authentication)/.test(l));
for(const l of rest){const res=await fetch(BASE+l,{redirect:'follow'});if(res.status>=400)broken.push(l+' '+res.status+' from '+links.get(l));}
out.sort((a,b)=>a.path.localeCompare(b.path));
fs.writeFileSync('qa/audit.json',JSON.stringify({base:BASE,q:Q,routes:out,broken},null,1));
const dup=k=>Object.entries(out.reduce((m,r)=>{if(r[k]&&!/noindex/.test(r.robots))(m[r[k]]=m[r[k]]||[]).push(r.path);return m},{})).filter(([,v])=>v.length>1);
const list=(n,f)=>{const v=out.filter(f).map(r=>r.path);console.log(n,v.length,v.slice(0,12).join(' '))};
console.log('routes',out.length,'broken links',broken.length,broken.slice(0,8));
list('status!=200',r=>r.status!==200);list('js errors',r=>r.jsErrors.length);list('overflow',r=>r.overflow>0);
list('h1!=1',r=>r.h1&&r.h1.length!==1);list('no desc',r=>r.desc==='');list('img without alt',r=>r.noalt&&r.noalt.length);
list('no canonical',r=>!r.canonical);list('no hreflang',r=>r.hreflang&&r.hreflang.length<2);list('invalid ld',r=>r.ld&&r.ld.includes('INVALID'));list('noindex',r=>/noindex/.test(r.robots));
console.log('dup titles',JSON.stringify(dup('title')).slice(0,900));console.log('dup desc',JSON.stringify(dup('desc')).slice(0,900));
console.log('long title',out.filter(r=>r.title&&r.title.length>65).length,'long desc',out.filter(r=>r.desc.length>165).length);
})();
