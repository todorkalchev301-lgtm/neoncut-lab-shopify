// Pictures for the before and after slider: real captures of both home pages
const {chromium}=require('playwright');const srv=require('./serve')(0);const {execFileSync}=require('child_process');const T=process.argv[2];
(async()=>{const b=await chromium.launch();await Promise.all(['en','bg'].flatMap(l=>['old','new'].map(async v=>{const p=await b.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});await p.goto(`http://localhost:${srv.address().port}/revive.${l}.html#/${v}`);await p.addStyleTag({content:'.nd-bar,.nd-end,.rv-ctl{display:none!important}'});await p.waitForTimeout(1200);await p.screenshot({path:`${T}/rv-shot-${v}-${l}.png`,clip:{x:0,y:0,width:1440,height:830}})})));await Promise.all(['en','bg'].flatMap(l=>['old','new'].map(async v=>{const p=await b.newPage({viewport:{width:390,height:750},deviceScaleFactor:2,isMobile:true});await p.goto(`http://localhost:${srv.address().port}/revive.${l}.html#/${v}`);await p.addStyleTag({content:'.nd-bar,.nd-end,.rv-ctl{display:none!important}'});await p.waitForTimeout(1500);await p.screenshot({path:`${T}/rv-ph-${v}-${l}.png`,clip:{x:0,y:0,width:390,height:750}})})));await b.close();srv.close();
execFileSync('python3',['-c',`
from PIL import Image
for v in('old','new'):
  for l in('en','bg'):
    im=Image.open('${T}/rv-shot-%s-%s.png'%(v,l)).convert('RGB');o='${__dirname}/../assets/img/rv-shot-%s-%s'%(v,l)
    im.save(o+'.webp',quality=80,method=5);im.resize((720,415),Image.LANCZOS).save(o+'-s.webp',quality=78,method=5)
    im=Image.open('${T}/rv-ph-%s-%s.png'%(v,l)).convert('RGB');o='${__dirname}/../assets/img/rv-ph-%s-%s'%(v,l)
    im.save(o+'.webp',quality=78,method=5);im.resize((400,769),Image.LANCZOS).save(o+'-s.webp',quality=76,method=5)
`])})()
