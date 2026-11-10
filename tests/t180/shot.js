const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
await p.click('#scGrp summary');await p.waitForTimeout(200);
await p.evaluate(()=>{const t=[...document.querySelectorAll('.sc-tab')].find(x=>x.textContent.includes('Mantık'));t.click()});await p.waitForTimeout(250);
await p.screenshot({path:'menu-lo.png'});await b.close()})();
