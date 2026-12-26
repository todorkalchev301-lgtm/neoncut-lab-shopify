// node make-pdf.js <data.json> <out.pdf>  : same renderer as the private page
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');const{NcBlueprint}=require('./nc-blueprint-doc.js');
(async()=>{const d=JSON.parse(fs.readFileSync(process.argv[2]));const f=n=>'data:font/woff2;base64,'+fs.readFileSync(path.join(__dirname,'fonts',n)).toString('base64');
const face=(n,u)=>`@font-face{font-family:"Bp Sans";src:url(${f(n)}) format("woff2");font-weight:100 900;unicode-range:${u}}`;
const html=`<!doctype html><html lang="${d.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${d.business} | NEONCUT LAB</title><style>${face('latin.woff2','U+0000-02FF,U+2000-20CF,U+2122')}${face('cyrillic.woff2','U+0400-04FF,U+2116')}${fs.readFileSync(path.join(__dirname,'nc-blueprint-doc.css'))}</style></head><body>${NcBlueprint.render(d)}</body></html>`;
fs.writeFileSync(process.argv[3].replace(/pdf$/,'html'),html);const b=await chromium.launch();const p=await b.newPage();await p.setContent(html);await p.evaluate(()=>document.fonts.ready);
await p.pdf({path:process.argv[3],format:'A4',preferCSSPageSize:true,printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:`<div style="width:100%;font:8px sans-serif;color:#777;padding:0 15mm;display:flex;justify-content:space-between"><span>NEONCUT LAB, neoncutlab.com</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`});
await b.close()})();
