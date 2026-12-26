// portfolio pictures of the demos: node tools/nw56.js [demo,demo]  -> assets/shots/nw-<demo>-<lang>-<d|m>[-s].webp
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process');const srv=require('./serve')(0);
const A=(process.argv[2]||'origin,torq,solvara,aurel,vertex,revive,care,optimize,nexora,estora,elorisse').split(',');const T=require('os').tmpdir()+'/nw56-'+process.pid+'/';fs.mkdirSync(T,{recursive:true});
const AT={revive:'',nexora:''};
(async()=>{const b=await chromium.launch();for(const d of A)for(const l of['en','bg'])for(const v of['d','m']){
const c=await b.newContext(v==='d'?{viewport:{width:1440,height:900}}:{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await c.newPage();
await p.goto(d==='vertex'?`http://localhost:8155${l==='bg'?'/bg':''}/pages/construction-demo`:`http://localhost:${srv.address().port}/${d}.${l}.html${AT[d]||''}`);await p.waitForTimeout(1500);
if(d==='nexora'){await p.click('[data-act=login]').catch(()=>{});await p.waitForTimeout(500)}
await p.addStyleTag({content:'.nd-bar{display:none!important}*{animation-duration:.01s!important;caret-color:transparent}'});await p.evaluate(()=>{document.documentElement.style.setProperty('scroll-behavior','auto');scrollTo(0,0)});await p.waitForTimeout(700);
await p.screenshot({path:T+`nw-${d}-${l}-${v}.png`});await c.close();console.log(d,l,v)}
await b.close();srv.close();execFileSync('python3',['-c',`
import glob,os,sys
from PIL import Image
for p in glob.glob(sys.argv[1]+'*.png'):
    n=os.path.basename(p)[:-4];i=Image.open(p).convert('RGB');S=((1440,900),(760,475)) if n[-1]=='d' else ((480,1039),(260,563));
    for s,z in zip(S,('','-s')):i.resize(s,Image.LANCZOS).save('assets/shots/'+n+z+'.webp',quality=80,method=6)
`,T]);fs.rmSync(T,{recursive:true})})()
