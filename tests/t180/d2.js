const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
console.log(await p.evaluate(()=>[...document.querySelectorAll('#stNew .cat')].map(x=>x.outerHTML.slice(0,120)).join('\n')));console.log(await p.evaluate(()=>document.querySelector('#stNew').innerHTML.slice(0,1500)));await b.close()})();
