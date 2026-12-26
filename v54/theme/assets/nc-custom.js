/* NEONCUT custom project configurator (V5.4). Uses the price table of nc-pcalc.js, so there is one source for estimates. */
(function(){
'use strict';
var root=document.getElementById('NcCw');if(!root||!window.NcCalc)return;
var C=window.NcCalc,bg=root.getAttribute('data-lang')==='bg',KEY='ncCustom',SUM='ncCustomSum';
var usd=root.getAttribute('data-cur')==='USD',rate=parseFloat(root.getAttribute('data-rate'))||0,fx={};
(root.getAttribute('data-fixed')||'').split('|').forEach(function(p){p=p.split(':');if(p[1])fx[p[0]]=+p[1];});
if(!rate)usd=false;
var P=usd?C.shown(rate,fx):C.P;
function q(s){return root.querySelector(s);}
function qa(s){return Array.prototype.slice.call(root.querySelectorAll(s));}
var form=document.getElementById('NcCustomForm'),done=q('#NcCwDone');
if(done){try{var t=sessionStorage.getItem(SUM);if(t){q('#NcCwDoneT').textContent=t;q('#NcCwDoneT').hidden=false;q('#NcCwDoneH').hidden=false;}sessionStorage.removeItem(KEY);sessionStorage.removeItem(SUM);}catch(e){}done.focus();return;}
if(!form)return;
var T=bg?{from:'от',m:'/ месец',none:'Без поддръжка',quote:'По оферта',base:'Основа: ',pages:'Допълнителни страници: ',lang:'Допълнителни езици: ',seo:'Разширено техническо SEO',type:'Вид сайт: ',pg:'Страници: ',lg:'Езици: ',ft:'Функции: ',care:'Поддръжка: ',est:'Услуги с обявена цена: ',ind:'С индивидуална оферта: ',cur:'Показана валута: ',eur:'Сума в евро: ',site:'Сегашен сайт: ',ref:'Харесвани сайтове: ',bud:'Бюджет: ',time:'Начало: ',desc:'Описание: '}
:{from:'from',m:'/ month',none:'No care plan',quote:'Individual quote',base:'Base: ',pages:'Extra pages: ',lang:'Extra languages: ',seo:'Extended technical SEO',type:'Website type: ',pg:'Pages: ',lg:'Languages: ',ft:'Features: ',care:'Care: ',est:'Items with a published price: ',ind:'Quoted individually: ',cur:'Currency shown: ',eur:'Total in euro: ',site:'Current website: ',ref:'Websites they like: ',bud:'Budget: ',time:'Start: ',desc:'Description: '};
function money(n,ex){var s=Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,bg?'\u00a0':','),g=usd?'$':'€';return (usd&&!ex?'≈\u00a0':'')+(bg?s+'\u00a0'+g:g+s);}
function lab(el){var l=el.closest('label').querySelector('[data-l]');return l?l.textContent.trim():el.value;}
function num(id){var e=q('#'+id),v=parseInt(e.value,10)||1;v=Math.max(+e.min,Math.min(+e.max,v));return v;}
var PRICED={'new':1,shop:1,redesign:1,'3d':1};
function render(){
 var b=q('[data-b]:checked'),c=q('[data-c]:checked'),k=b.getAttribute('data-b'),care=+c.getAttribute('data-c'),pages=num('NcCwPages'),langs=num('NcCwLangs');
 var feats=qa('[data-f]:checked'),add={},ind=[],lines=[];
 feats.forEach(function(f){if(f.hasAttribute('data-p'))add[f.getAttribute('data-f')]=true;else ind.push(lab(f));});
 var priced=!!PRICED[k],s={b:priced?k:'new',pages:pages,products:20,langs:langs,add:add,copyPages:Math.min(3,pages),care:care};
 var r=C.calc(s,P),e=usd?C.calc(s,C.P):r,names={};feats.forEach(function(f){names[f.getAttribute('data-f')]=lab(f);});
 var one=0,oneE=0,from=false;
 r.lines.forEach(function(x,i){
  if(!priced&&(x.k==='base'||x.k==='pages'||x.k==='lang'))return;
  one+=x.a;oneE+=e.lines[i].a;if(x.from)from=true;
  var n=x.k==='base'?lab(b):x.k==='pages'?T.pages+x.n:x.k==='lang'?T.lang+x.n:x.k==='seo'?T.seo:names[x.k];
  lines.push([n,(x.from?T.from+' ':'')+money(x.a,x.k==='an'||x.k==='gbp')]);});
 if(!priced){ind.unshift(lab(b));if(langs>1)ind.push(T.lg+langs);}
 if(ind.length)from=true;
 var ul=q('#NcCwLines');ul.innerHTML='';lines.forEach(function(l){var li=document.createElement('li');l.forEach(function(x){var sp=document.createElement('span');sp.textContent=x;li.appendChild(sp);});ul.appendChild(li);});
 var oneT=one?(from?T.from+' ':'')+money(one):T.quote,monT=care?money(P.care[care],true)+' '+T.m:T.none;
 q('#NcCwOne').textContent=oneT;q('#NcCwMon').textContent=monT;
 var ql=q('#NcCwQL');ql.innerHTML='';ind.forEach(function(x){var li=document.createElement('li');li.textContent=x;ql.appendChild(li);});q('#NcCwQ').hidden=!ind.length;
 var v=function(id){return (q('#'+id).value||'').trim();},sel=function(id){var o=q('#'+id);return o.options[o.selectedIndex].text.trim();};
 var out=[T.type+lab(b),T.pg+pages,T.lg+langs];
 if(feats.length)out.push(T.ft+feats.map(lab).join(', '));
 out.push(T.care+(care?lab(c)+', '+monT:T.none),T.est+oneT);
 if(ind.length)out.push(T.ind+ind.join(', '));
 out.push(T.cur+(usd?'USD':'EUR'));if(usd&&oneE)out.push(T.eur+oneE+' EUR');
 out.push(T.bud+sel('NcCwBud'),T.time+sel('NcCwTime'));
 if(v('NcCwSite'))out.push(T.site+v('NcCwSite'));if(v('NcCwRef'))out.push(T.ref+v('NcCwRef'));if(v('NcCwDesc'))out.push(T.desc+v('NcCwDesc'));
 q('#NcCwSum').value=out.join('\n');q('#NcCwOneE').value=oneE||'';q('#NcCwMonE').value=C.P.care[care]||0;q('#NcCwMan').value=ind.length?'yes':'no';
 return out.join('\n');}
/* Choices stay in this browser tab, so a language or currency change keeps them. Contact details are not stored. */
var keep=qa('[data-b],[data-f],[data-c],#NcCwPages,#NcCwLangs,#NcCwDesc,#NcCwSite,#NcCwRef,#NcCwBud,#NcCwTime');
function id(e){return e.id||e.getAttribute('data-b')&&'b'+e.getAttribute('data-b')||e.getAttribute('data-f')&&'f'+e.getAttribute('data-f')||'c'+e.getAttribute('data-c');}
function tick(e){return e.type==='radio'||e.type==='checkbox';}
function save(){try{var o={};keep.forEach(function(e){o[id(e)]=tick(e)?e.checked:e.value;});sessionStorage.setItem(KEY,JSON.stringify(o));}catch(x){}}
try{var o=JSON.parse(sessionStorage.getItem(KEY)||'null');if(o)keep.forEach(function(e){var k=id(e);if(!(k in o))return;if(tick(e))e.checked=!!o[k];else e.value=o[k];});}catch(x){}
var started=false;
function pub(n,d){try{if(window.Shopify&&Shopify.analytics&&Shopify.analytics.publish)Shopify.analytics.publish(n,d||{});}catch(e){}}
form.addEventListener('click',function(e){var b=e.target.closest('[data-step]');if(!b)return;var el=q('#'+b.getAttribute('data-for'));el.value=Math.max(+el.min,Math.min(+el.max,(parseInt(el.value,10)||1)+(+b.getAttribute('data-step'))));el.dispatchEvent(new Event('input',{bubbles:true}));});
function ch(){if(!started){started=true;pub('nc_calculator_started',{base:'custom'});}render();save();}
form.addEventListener('input',ch);form.addEventListener('change',ch);
form.addEventListener('submit',function(){try{sessionStorage.setItem(SUM,render());}catch(e){}});
root.classList.add('is-js');render();
})();
