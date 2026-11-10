const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);await p.click('[data-act="blank"]');await p.waitForTimeout(200);
await p.click('.mi>button');await p.waitForTimeout(150);await p.screenshot({path:process.argv[3]});await b.close()})()
