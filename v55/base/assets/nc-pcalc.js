/* NEONCUT price calculator, v5 staging 21.12.2026. Estimates only: the binding price is the written quote. */
(function(){
'use strict';
var P0={base:{'new':{p:299,pages:1,from:0},redesign:{p:449,pages:5,from:1},shop:{p:1399,pages:5,products:20,from:1},'3d':{p:2199,pages:5,from:1}},
page:45,prod10:49,lang:99,anim:129,book:149,form:59,seo:129,an:47,gbp:59,copy:149,care:[0,49,99,199],
pk:[{k:'essentials',p:299,max:1,inc:[],langs:1},{k:'launch',p:349,max:3,inc:[],langs:1},{k:'business',p:649,max:8,inc:['an'],langs:1},{k:'premium',p:1199,max:15,inc:['an','anim'],langs:2}],
bun:{launch:{k:'digital-start',p:469,care:1,w:349},business:{k:'business-growth',p:879,care:2,w:649},premium:{k:'premium-brand',p:1699,care:3,w:1199},shop:{k:'ecommerce-growth',p:1899,care:3,w:1399},'3d':{k:'signature-experience',p:2699,care:3,w:2199},redesign:{k:'website-revival',p:699,care:2,w:449}}};
function addons(s,blocks,P){var a=[],o=s.add||{};
 if(o.anim&&s.b!=='3d')a.push({k:'anim',a:P.anim,from:1});
 if(o.book)a.push({k:'book',a:P.book,from:1});
 if(o.form)a.push({k:'form',a:P.form,from:1});
 if(o.seo)a.push({k:'seo',a:P.seo*blocks,n:blocks,from:1});
 if(o.an&&s.b!=='shop')a.push({k:'an',a:P.an});
 if(o.gbp)a.push({k:'gbp',a:P.gbp});
 if(o.copy){var cp=Math.min(Math.max(1,s.copyPages||1),s.pages);a.push({k:'copy',a:P.copy*Math.ceil(cp/3),n:cp,from:1});}
 return a;}
function calc(s,P){P=P||P0;
 var B=P.base[s.b],L=[],flags=[],one=B.p,from=!!B.from,blocks=Math.ceil(s.pages/5);
 L.push({k:'base',a:B.p,from:B.from});
 var xp=Math.max(0,s.pages-B.pages);
 if(xp){L.push({k:'pages',n:xp,a:xp*P.page});one+=xp*P.page;if(s.b==='redesign')flags.push('redesignBig');}
 if(s.b==='shop'){var xb=Math.max(0,Math.ceil((s.products-20)/10));if(xb){L.push({k:'prod',n:xb*10,a:xb*P.prod10});one+=xb*P.prod10;}if(s.products>200)flags.push('prodBig');}
 if(s.langs>1){var nl=s.langs-1,la=nl*blocks*P.lang;L.push({k:'lang',n:nl,blocks:blocks,a:la,from:1});one+=la;if(s.b==='shop')flags.push('prodLang');}
 var ad=addons(s,blocks,P);ad.forEach(function(x){L.push(x);one+=x.a;});
 L.forEach(function(x){if(x.from)from=true;});
 if(s.add&&s.add.custom)flags.push('custom');
 if(s.b==='3d')flags.push('review');
 var mon=P.care[s.care||0],rec=null,eff=null;
 if(s.b==='new'){
  P.pk.forEach(function(k){
   if(s.pages>k.max)return;
   var c=k.p;ad.forEach(function(x){if(k.inc.indexOf(x.k)<0)c+=x.a;});
   if(s.langs>k.langs)c+=(s.langs-k.langs)*blocks*P.lang;
   if(c<one&&(!rec||c<rec.c))rec={k:k.k,p:k.p,c:c,save:one-c};
  });
  if(rec)eff=rec.k;else if(s.pages===1&&!ad.length&&s.langs===1)eff='essentials';
 }else eff=s.b;
 var bund=null;
 if(eff&&P.bun[eff]&&s.care===P.bun[eff].care){var u=P.bun[eff];bund={k:u.k,p:u.p,save:u.w+3*P.care[u.care]-u.p};}
 return {lines:L,one:one,from:from,mon:mon,year:one+12*mon,rec:rec,bund:bund,flags:flags,blocks:blocks};
}
/* Price table in the currency on screen. Dollars: fixed product prices from nc-fx, everything else at its rate. */
function shown(rate,fixed){
 var D=JSON.parse(JSON.stringify(P0)),c=function(n){return Math.round(n*rate);},x=function(n){return fixed[n]||c(n);};
 Object.keys(D.base).forEach(function(k){D.base[k].p=c(D.base[k].p);});
 ['page','prod10','lang','anim','book','form','seo','copy'].forEach(function(k){D[k]=c(D[k]);});
 D.an=x(P0.an);D.gbp=x(P0.gbp);D.care=P0.care.map(function(n){return n?x(n):0;});
 D.pk.forEach(function(k){k.p=c(k.p);});
 Object.keys(D.bun).forEach(function(k){D.bun[k].p=c(D.bun[k].p);D.bun[k].w=c(D.bun[k].w);});
 return D;}
if(typeof module!=='undefined'){module.exports={calc:calc,P:P0,shown:shown};return;}
window.NcCalc={calc:calc,P:P0,shown:shown};
var root=document.getElementById('NcPc');if(!root)return;
var bg=root.getAttribute('data-lang')==='bg';
var usd=root.getAttribute('data-cur')==='USD',rate=parseFloat(root.getAttribute('data-rate'))||0,fx={};
(root.getAttribute('data-fixed')||'').split('|').forEach(function(p){p=p.split(':');if(p[1])fx[p[0]]=+p[1];});
if(!rate)usd=false;
var P=usd?shown(rate,fx):P0;
var T=bg?{
 base:{'new':'Нов сайт, 1 стандартна страница',redesign:'Редизайн, до 5 стандартни страници',shop:'Онлайн магазин, 5 страници и 20 продукта','3d':'Интерактивен 3D сайт, до 5 страници'},
 pages:'Допълнителни стандартни страници: {n} × {u}',prod:'Още {n} продукта',lang:'Допълнителни езици: {n}, за {p} страници',anim:'Сложни анимации',book:'Интеграция за резервации',form:'Разширена форма за контакт',seo:'Разширено SEO, {p} страници',an:'Google Analytics и Search Console',gbp:'Google Business Profile',copy:'Писане на текстове, {n} стр.',
 from:'от',month:'/ месец',none:'Без поддръжка',care:['','Основна поддръжка','Бизнес поддръжка','Премиум поддръжка и развитие'],
 pk:{essentials:'Сайт визитка',launch:'Стартов сайт',business:'Фирмен сайт',premium:'Премиум сайт'},
 bun:{'digital-start':'Дигитален старт','business-growth':'Бизнес развитие','premium-brand':'Премиум бранд','ecommerce-growth':'Развитие на онлайн магазин','signature-experience':'Интерактивно 3D изживяване','website-revival':'Обновяване и развитие'},
 rec:'Пакетът {k} покрива същото за {c} и ви спестява {s}.',recInc:{business:' Включва още галерия, блог, 2 кръга корекции и обучение.',premium:' Включва още два езика, сложни анимации и 3 кръга корекции.',launch:' Включва до 3 страници.',essentials:''},
 bund:'С поддръжката пакетът {k} спестява {s} от сайта и първите три месеца.',
 flags:{custom:'Функциите по поръчка се оценяват след кратък разговор.',redesignBig:'Редизайн над 5 страници получава фиксирана писмена оферта. Цената на страниците тук е ориентировъчна.',prodBig:'При над 200 продукта импортирането се оценява отделно.',prodLang:'Преводът на продуктите за допълнителните езици се оценява отделно.',review:'Интерактивният 3D сайт се потвърждава след технически преглед.'},
 tp:{site:'Домейн и хостинг: около {a} до {b} на година за сайт на WordPress, или план в Shopify: около {c} до {d} на година.',shop:'План в Shopify: около {c} до {d} на година, плюс платени приложения, ако изберете такива.',book:'Инструментите за резервации често имат собствен абонамент.',note:'Тези разходи плащате директно на доставчиците, без надценка от нас. Не са включени в сумите по-горе.'},
 yes:'Включено',cfgHead:'Конфигурация от калкулатора'
}:{
 base:{'new':'New website, 1 standard page',redesign:'Redesign, up to 5 standard pages',shop:'Online store, 5 pages and 20 products','3d':'Interactive 3D website, up to 5 pages'},
 pages:'Extra standard pages: {n} × {u}',prod:'{n} more products',lang:'Extra languages: {n}, for {p} pages',anim:'Advanced animations',book:'Booking integration',form:'Advanced contact form',seo:'Extended SEO, {p} pages',an:'Analytics and Search Console',gbp:'Google Business Profile',copy:'Copywriting, {n} pages',
 from:'from',month:'/ month',none:'No care plan',care:['','Essential Care','Business Care','Premium Growth'],
 pk:{essentials:'Essentials',launch:'Launch',business:'Business',premium:'Premium'},
 bun:{'digital-start':'Digital Start','business-growth':'Business Growth','premium-brand':'Premium Brand','ecommerce-growth':'E-commerce Growth','signature-experience':'Signature Experience','website-revival':'Website Revival'},
 rec:'Our {k} package covers the same for {c}, saving you {s}.',recInc:{business:' It also includes a gallery, a blog, 2 rounds of changes and training.',premium:' It also includes two languages, advanced animation and 3 rounds of changes.',launch:' It includes up to 3 pages.',essentials:''},
 bund:'With care, the {k} bundle saves {s} on the website and the first three months.',
 flags:{custom:'Custom features are quoted after a short call.',redesignBig:'Redesigns over 5 pages get a fixed written quote. The page price here is an estimate.',prodBig:'Over 200 products, the import is quoted separately.',prodLang:'Product translations for extra languages are quoted separately.',review:'Interactive 3D is confirmed after a technical review.'},
 tp:{site:'Domain and hosting: about {a} to {b} a year for a WordPress site, or a Shopify plan: about {c} to {d} a year.',shop:'Shopify plan: about {c} to {d} a year, plus any paid apps you choose.',book:'Booking tools often have their own subscription.',note:'You pay these directly to the providers, with no markup from us. They are not in the totals above.'},
 yes:'Included',cfgHead:'Calculator configuration'
};
function eur(n,ex){var s=Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,bg?'\u00a0':','),g=usd?'$':'€';return (usd&&!ex?'≈\u00a0':'')+(bg?s+'\u00a0'+g:g+s);}
function tpv(n){return eur(usd?Math.round(n*rate/5)*5:n,true);}
var FX={an:1,gbp:1};
function f(t,o){return t.replace(/\{(\w)\}/g,function(m,k){return o[k]!==undefined?o[k]:m;});}
function q(s){return root.querySelector(s);}
function qa(s){return Array.prototype.slice.call(root.querySelectorAll(s));}
var form=q('#NcPcCfg'),started=false,recSeen={};
function pub(n,d){try{if(window.Shopify&&Shopify.analytics&&Shopify.analytics.publish)Shopify.analytics.publish(n,d||{});}catch(e){}}
function num(id,min,max){var el=q('#'+id),v=parseInt(el.value,10);if(isNaN(v))v=min;v=Math.max(min,Math.min(max,v));el.value=v;return v;}
function state(){
 var b=(form.querySelector('input[name=b]:checked')||{}).value||'new';
 var add={};qa('[data-add]').forEach(function(c){add[c.getAttribute('data-add')]=c.checked&&!c.disabled;});
 var s={b:b,pages:num('NcPcPages',1,40),products:num('NcPcProd',1,500),langs:num('NcPcLangs',1,4),add:add,copyPages:0,care:parseInt((form.querySelector('input[name=c]:checked')||{}).value||'0',10)};
 s.copyPages=num('NcPcCopyN',1,s.pages);return s;}
function lineText(x,s,r){
 if(x.k==='base')return T.base[s.b];
 if(x.k==='pages')return f(T.pages,{n:x.n,u:eur(P.page)});
 if(x.k==='prod')return f(T.prod,{n:x.n});
 if(x.k==='lang')return f(T.lang,{n:x.n,p:s.pages});
 if(x.k==='seo')return f(T.seo,{p:s.pages});
 if(x.k==='copy')return f(T.copy,{n:x.n});
 return T[x.k];}
function render(){
 var s=state(),r=calc(s,P),e=usd?calc(s):r;
 qa('[data-only]').forEach(function(el){el.hidden=el.getAttribute('data-only').split(' ').indexOf(s.b)<0;});
 var an=q('[data-add=an]'),am=q('[data-add=anim]');
 an.disabled=s.b==='shop';am.disabled=s.b==='3d';
 qa('[data-inc]').forEach(function(el){var k=el.getAttribute('data-inc');el.hidden=!((k==='an'&&s.b==='shop')||(k==='anim'&&s.b==='3d'));});
 q('#NcPcCopyRow').hidden=!(s.add.copy);
 var inc=P.base[s.b].pages;q('#NcPcPagesHint').textContent=bg?((inc===1?'Включена е 1 страница':'Включени са '+inc+' страници')+'. Всяка допълнителна: '+eur(P.page)+'.'):('Included: '+inc+'. Each extra page: '+eur(P.page)+'.');
 var ul=q('#NcPcLines');ul.innerHTML='';
 r.lines.forEach(function(x){var li=document.createElement('li');var a=document.createElement('span');a.textContent=lineText(x,s,r);var b=document.createElement('span');b.textContent=(x.from?T.from+' ':'')+eur(x.a,FX[x.k]);li.appendChild(a);li.appendChild(b);ul.appendChild(li);});
 if(s.care){var li=document.createElement('li');li.className='is-mon';li.innerHTML='<span></span><span></span>';li.children[0].textContent=T.care[s.care];li.children[1].textContent=eur(P.care[s.care],true)+' '+T.month;ul.appendChild(li);}
 q('#NcPcOne').textContent=(r.from?T.from+' ':'')+eur(r.one);
 q('#NcPcMon').textContent=s.care?eur(r.mon,true)+' '+T.month:T.none;
 q('#NcPcYear').textContent=(r.from?T.from+' ':'')+eur(r.year);
 q('#NcPcBar').textContent=(r.from?T.from+' ':'')+eur(r.one);
 var rec=q('#NcPcRec');
 if(r.rec){rec.hidden=false;rec.textContent=f(T.rec,{k:T.pk[r.rec.k],c:eur(r.rec.c),s:eur(r.rec.save)})+(T.recInc[r.rec.k]||'');if(!recSeen[r.rec.k]){recSeen[r.rec.k]=1;pub('nc_package_recommended',{package:r.rec.k,saving:r.rec.save});}}else rec.hidden=true;
 var bu=q('#NcPcBun');if(r.bund){bu.hidden=false;bu.textContent=f(T.bund,{k:T.bun[r.bund.k],s:eur(r.bund.save)});}else bu.hidden=true;
 var fl=q('#NcPcFlags');fl.innerHTML='';r.flags.forEach(function(k){var p=document.createElement('p');p.textContent=T.flags[k];fl.appendChild(p);});fl.hidden=!r.flags.length;
 var tp=q('#NcPc3p');if(q('#NcPc3pOn').checked){var t=[s.b==='shop'?T.tp.shop:T.tp.site];if(s.add.book)t.push(T.tp.book);t.push(T.tp.note);tp.innerHTML='';t.forEach(function(x){var p=document.createElement('p');p.textContent=f(x,{a:tpv(75),b:tpv(90),c:tpv(340),d:tpv(450)});tp.appendChild(p);});tp.hidden=false;}else tp.hidden=true;
 var txt=[T.cfgHead+':'];r.lines.forEach(function(x){txt.push('- '+lineText(x,s,r)+': '+(x.from?T.from+' ':'')+eur(x.a,FX[x.k]));});
 if(s.add.custom)txt.push('- '+T.flags.custom);
 if(usd)txt.push(bg?'Показана валута: долари (≈ по курс '+rate+'). Сума в евро: '+e.one+' EUR.':'Currency shown: US dollars (≈ at '+rate+'). Total in euro: '+e.one+' EUR.');
 txt.push((bg?'Еднократно: ':'One-time: ')+(r.from?T.from+' ':'')+eur(r.one));
 txt.push((bg?'Месечно: ':'Monthly: ')+(s.care?T.care[s.care]+' '+eur(r.mon,true):T.none));
 txt.push((bg?'Първа година: ':'First year: ')+(r.from?T.from+' ':'')+eur(r.year));
 if(r.rec)txt.push((bg?'Препоръчан пакет: ':'Recommended package: ')+T.pk[r.rec.k]+' '+eur(r.rec.c));
 var code='b='+s.b+'&p='+s.pages+'&pr='+(s.b==='shop'?s.products:0)+'&l='+s.langs+'&a='+Object.keys(s.add).filter(function(k){return s.add[k];}).join('.')+'&cp='+(s.add.copy?s.copyPages:0)+'&c='+s.care;
 set('NcPcFCfg',txt.join('\n'));set('NcPcFOne',e.one);set('NcPcFMon',e.mon);set('NcPcFYear',e.year);set('NcPcFRec',r.rec?r.rec.k:'');set('NcPcFCode',code);set('NcPcFQuote',r.flags.length?'yes':'no');
 return r;}
function set(id,v){var el=document.getElementById(id);if(el)el.value=v;}
form.addEventListener('click',function(e){var b=e.target.closest('[data-step]');if(!b)return;var el=q('#'+b.getAttribute('data-for'));var st=parseInt(b.getAttribute('data-step'),10);el.value=(parseInt(el.value,10)||0)+st;el.dispatchEvent(new Event('input',{bubbles:true}));});
form.addEventListener('input',onChange);form.addEventListener('change',onChange);
function onChange(){if(!started){started=true;pub('nc_calculator_started',{base:(form.querySelector('input[name=b]:checked')||{}).value});}render();save();}
var go=q('#NcPcGo');go.addEventListener('click',function(){var r=render();pub('nc_calculator_completed',{one_time:r.one,monthly:r.mon,recommended:r.rec?r.rec.k:''});});
/* keep the chosen configuration for this browser tab; no personal details are stored */
var KEY='ncPcalc';
function fields(){return qa('#NcPcCfg input');}
function fieldKey(el){return el.id||(el.getAttribute('data-add')?'add:'+el.getAttribute('data-add'):el.name+'='+el.value);}
function isTick(el){return el.type==='checkbox'||el.type==='radio';}
function save(){try{var v={};fields().forEach(function(el){v[fieldKey(el)]=isTick(el)?el.checked:el.value;});sessionStorage.setItem(KEY,JSON.stringify(v));}catch(e){}}
try{var old=JSON.parse(sessionStorage.getItem(KEY)||'null');if(old)fields().forEach(function(el){var k=fieldKey(el);if(!(k in old))return;if(isTick(el))el.checked=!!old[k];else el.value=old[k];});}catch(e){}
try{var m=/[?&]base=(new|redesign|shop|3d)/.exec(location.search);if(m){var rb=form.querySelector('input[name=b][value="'+m[1]+'"]');if(rb)rb.checked=true;}}catch(e){}
root.classList.add('is-js');render();
})();
