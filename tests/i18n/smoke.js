const {chromium}=require('playwright');const {scanFn}=require('./scan.js');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850},locale:'en-US'});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);
console.log('lang',await p.evaluate(()=>I18N.lang()));
const r=await p.evaluate(scanFn);console.log('kalan',r.length);for(const x of r.slice(0,80))console.log(JSON.stringify(x));
console.log('hatalar',errs);await p.screenshot({path:'/tmp/i18n-start.png'});await b.close()})();
