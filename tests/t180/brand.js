const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const scheme of ['light','dark']){
const p=await b.newPage({viewport:{width:1400,height:850},colorScheme:scheme});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(700);
await p.screenshot({path:`t180/brand_start_${scheme}.png`});
await p.click('[data-cat="blank"]');await p.waitForTimeout(250);
await p.screenshot({path:`t180/brand_main_${scheme}.png`,clip:{x:0,y:0,width:900,height:110}});
await p.evaluate(()=>{document.querySelectorAll('.modal').forEach(m=>{});});
console.log(scheme,errs, await p.evaluate(()=>[...document.querySelectorAll('img')].filter(i=>i.offsetParent).map(i=>[i.className,i.naturalWidth,i.getBoundingClientRect().width|0,i.getBoundingClientRect().height|0])));
await p.close()}
await b.close()})();
