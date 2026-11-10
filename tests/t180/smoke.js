const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);
console.log('errs',errs);
await p.screenshot({path:'t180/s-start.png'});
console.log(await p.evaluate(()=>document.querySelector('#stNew').innerText.slice(0,300)));
await b.close()})();
