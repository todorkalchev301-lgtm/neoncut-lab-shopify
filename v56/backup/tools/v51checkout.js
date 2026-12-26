// Adds one add-on to a throwaway cart for Bulgaria and reads cart and checkout totals. Fills and submits nothing.
const {chromium}=require('playwright');const B='https://www.neoncutlab.com';
(async()=>{const b=await chromium.launch();
for(const [h,want] of [['google-analytics-setup',47],['google-business-profile',59],['website-care',49]]){const c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage();
 await p.goto(B+'/products/'+h+'?country=BG',{waitUntil:'load'});await p.waitForTimeout(1500);
 const cart=await p.evaluate(async h=>{const pr=await (await fetch('/products/'+h+'.js')).json();await fetch('/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:pr.variants[0].id,quantity:1})});const c=await (await fetch('/cart.js')).json();return [c.total_price/100,c.currency]},h);
 await p.goto(B+'/checkout',{waitUntil:'load'}).catch(()=>{});await p.waitForTimeout(5000);
 const t=(await p.locator('body').innerText()).replace(/\u00a0/g,' ');const tot=(t.match(/(Total|Общо)[^\d€$]{0,20}(EUR|USD)?\s*[€$]?\s*[\d.,]+\s*(€|EUR)?/i)||[''])[0].replace(/\s+/g,' ');
 console.log(cart[0]===want&&cart[1]==='EUR'&&tot.includes(String(want))?'PASS':'FAIL',h,'cart',cart.join(' '),'checkout:',tot);await c.close()}
await b.close()})();
