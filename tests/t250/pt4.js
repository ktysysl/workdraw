const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1100,height:700}});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');
for(const n of ['Rack planı kat 2','Network şeması','Elektrik tesisat A3','Yayın akışı','Broadcast MCR','Etiketler','Kroki']){await p.evaluate(n=>{__t.psSpawn(true);__t.proj.title=n;document.getElementById('title').value=n;__t.markDirty(n.length%2==0)},n)}
await p.waitForTimeout(200);await p.screenshot({path:'pt-7-many.png',clip:{x:0,y:0,width:1100,height:140}});
await p.emulateMedia({colorScheme:'dark'});await p.waitForTimeout(100);await p.screenshot({path:'pt-8-dark.png',clip:{x:0,y:0,width:1100,height:140}});
await b.close()})();
