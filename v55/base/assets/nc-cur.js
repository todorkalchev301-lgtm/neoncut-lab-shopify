/* NEONCUT currency switch: keeps the scroll position and what is already typed in a form when the page reloads in the other currency. */
(function(){
'use strict';
var K='nc-cur-keep';
function fields(f){return Array.prototype.slice.call(f.elements).filter(function(e){return e.name&&/^contact\[/.test(e.name)&&e.type!=='hidden'&&e.type!=='submit'&&e.type!=='file';});}
document.addEventListener('submit',function(e){
 var f=e.target;if(!f.classList||!f.classList.contains('nc-currency__form'))return;
 try{var d={p:location.pathname,y:window.scrollY,f:{}};
  document.querySelectorAll('form[action*="/contact"][id]').forEach(function(x){
   var v=fields(x).map(function(el){return (el.type==='checkbox'||el.type==='radio')?(el.checked?1:0):el.value;});
   if(v.some(function(a){return a;}))d.f[x.id]=v;});
  sessionStorage.setItem(K,JSON.stringify(d));}catch(err){}
});
try{var o=JSON.parse(sessionStorage.getItem(K)||'null');
 if(o){sessionStorage.removeItem(K);if(o.p===location.pathname){
  Object.keys(o.f||{}).forEach(function(id){var x=document.getElementById(id);if(!x)return;var l=fields(x);if(l.length!==o.f[id].length)return;
   l.forEach(function(el,i){var v=o.f[id][i];if(el.type==='checkbox'||el.type==='radio'){if(v&&!el.checked){el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));}}else if(v){el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));}});});
  if(o.y>0)window.scrollTo({top:o.y,behavior:'instant'});
 }}}catch(err){}
})();
