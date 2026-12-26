// price calculator: rendered totals on the deployed page against an independent formula; nothing is submitted
const {chromium}=require('playwright');const Q=process.env.Q?'?'+process.env.Q:'';
const BASE={new:[299,1],redesign:[449,5],shop:[1399,5],'3d':[2199,5]},CARE=[0,49,99,199];
function expect(s){let one=BASE[s.b][0]+Math.max(0,s.pages-BASE[s.b][1])*45;const blocks=Math.ceil(s.pages/5);
 if(s.b==='shop')one+=Math.max(0,Math.ceil((s.products-20)/10))*49;one+=(s.langs-1)*blocks*99;
 const a=k=>s.add.includes(k);if(a('anim')&&s.b!=='3d')one+=129;if(a('book'))one+=149;if(a('form'))one+=59;if(a('seo'))one+=129*blocks;if(a('an')&&s.b!=='shop')one+=47;if(a('gbp'))one+=59;if(a('copy'))one+=149*Math.ceil(Math.min(s.copy,s.pages)/3);
 return {one,mon:CARE[s.care],year:one+12*CARE[s.care]};}
let seed=7;const rnd=n=>(seed=(seed*48271)%2147483647)%n;
(async()=>{const b=await chromium.launch();let n=0,bad=[],posts=0;const num=t=>Number((t.match(/[\d][\d\s,.\u00a0]*/)||['NaN'])[0].replace(/[^\d]/g,''));
for(const [l,w] of [['en',1366],['bg',390],['bg',320]]){const p=await b.newPage({viewport:{width:w,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 p.on('request',r=>{if(r.method()==='POST'&&/\/contact/.test(r.url()))posts++});
 await p.goto(`https://www.neoncutlab.com${l==='bg'?'/bg':''}/pages/price-calculator${Q}`,{waitUntil:'load'});await p.waitForSelector('#NcPc.is-js');
 for(let i=0;i<60;i++){const s={b:['new','redesign','shop','3d'][i%4],pages:1+rnd(18),products:1+rnd(90),langs:1+rnd(4),care:rnd(4),add:['anim','book','form','seo','an','gbp','copy'].filter(()=>rnd(3)===0),copy:1+rnd(12)};
  const got=await p.evaluate(s=>{const r=document.getElementById('NcPc'),set=(id,v)=>{r.querySelector('#'+id).value=v};r.querySelector(`input[name=b][value="${s.b}"]`).checked=true;r.querySelector(`input[name=c][value="${s.care}"]`).checked=true;
   set('NcPcPages',s.pages);set('NcPcProd',s.products);set('NcPcLangs',s.langs);set('NcPcCopyN',s.copy);r.querySelectorAll('[data-add]').forEach(c=>{c.disabled=false;c.checked=s.add.includes(c.dataset.add)});
   r.querySelector('#NcPcCfg').dispatchEvent(new Event('input',{bubbles:true}));const t=id=>r.querySelector('#'+id).textContent;return {one:t('NcPcOne'),mon:t('NcPcMon'),year:t('NcPcYear'),over:document.documentElement.scrollWidth-document.documentElement.clientWidth}},s);
  const e=expect(s);n+=4;if(num(got.one)!==e.one)bad.push([l,w,'one',s,got.one,e.one]);if(s.care?num(got.mon)!==e.mon:/\d/.test(got.mon))bad.push([l,w,'mon',s,got.mon]);if(num(got.year)!==e.year)bad.push([l,w,'year',s,got.year,e.year]);if(got.over>1)bad.push([l,w,'overflow',got.over]);}
 n++;if(errs.length)bad.push([l,w,errs]);await p.close()}
await b.close();console.log(n+' checks, '+bad.length+' problems, '+posts+' form posts');bad.slice(0,6).forEach(x=>console.log(JSON.stringify(x)))})();
