// first screens that are drawn by a script are also written into the HTML, so the main picture does not wait for the script
// node tools/pre.js (after build.py), then build.py again
const {chromium}=require('playwright'),fs=require('fs'),R=__dirname+'/..';
const J=[['nexora','[data-hv]',0,[1350]],['care','[data-home-view]','.cc-now',[1350]],['optimize','[data-ed-view]',0,[412,1350]]];
(async()=>{const b=await chromium.launch();for(const [d,q,sub,ws] of J)for(const l of ['en','bg']){let o='';for(const w of ws){
 const p=await b.newPage({viewport:{width:w,height:w<700?823:940},isMobile:w<700});await p.goto('file://'+fs.realpathSync(R+'/dist/local')+`/${d}.${l}.html`);await p.waitForTimeout(500);
 let h=await p.evaluate(([q,s])=>{const e=document.querySelector(q);return s?e.querySelector(s).outerHTML:e.innerHTML},[q,sub]);await p.close();
 h=h.replace(/assets\/nd-([a-z0-9-]+)\.webp/g,'%%$1%%');o+=ws.length>1?`<div class="nd-p${w<700?'m':'d'}">${h}</div>`:h}
 fs.writeFileSync(`${R}/src/${d}/pre.${l}.html`,o);console.log(d,l,o.length)}await b.close()})()
