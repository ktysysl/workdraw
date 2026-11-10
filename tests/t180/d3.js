const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
await p.evaluate(()=>{window.__t.addShapeAt('ar_oda',[0,0])});await p.waitForTimeout(150);
console.log(await p.evaluate(()=>{const n=window.__t.doc.nodes.at(-1);const e=document.querySelector(`[data-id="${n.id}"]`);const r=e.getBoundingClientRect();const cx=r.x+r.width/2,cy=r.y+r.height/2;const t=document.elementFromPoint(cx,cy);return {cls:e.className,pe:getComputedStyle(e).pointerEvents,top:t.tagName+'.'+t.className+' '+(t.closest('[data-id]')||{}).className,kids:[...e.children].map(c=>c.tagName+'.'+c.className+':'+getComputedStyle(c).pointerEvents)}}));
await p.evaluate(()=>{window.__t.sel=[]});const r=await p.evaluate(()=>{const n=window.__t.doc.nodes.at(-1);const e=document.querySelector(`[data-id="${n.id}"]`).getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]});
await p.mouse.click(r[0],r[1]);await p.waitForTimeout(100);console.log(await p.evaluate(()=>window.__t.sel));
await b.close()})();
