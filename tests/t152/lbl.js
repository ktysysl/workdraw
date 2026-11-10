const {chromium}=require('playwright');
(async()=>{const errs=[];const b=await chromium.launch();
for(const W of [1920,1366,1024]){const p=await b.newPage({viewport:{width:W,height:800}});p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(500);await p.click('[data-act="blank"]');await p.waitForTimeout(150);
await p.click('#shGrp summary');await p.waitForTimeout(80);
const r=await p.evaluate(()=>{const bs=[...document.querySelectorAll('#shPop .shp-b')].map(b=>b.getBoundingClientRect());const sb=document.querySelector('#subbar').getBoundingClientRect();
  let ov=0;for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],c=bs[j];if(a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1)ov++}
  const wrap=[...document.querySelectorAll('#shPop .shp-b span')].filter(s=>s.getClientRects().length>1||s.getBoundingClientRect().height>16).length;
  const spill=[...document.querySelectorAll('#shPop .shp-b')].filter(b=>{const s=b.querySelector('span').getBoundingClientRect(),q=b.getBoundingClientRect();return s.left<q.left-1||s.right>q.right+1}).length;
  return {binme:ov,satirDisi:bs.filter(b=>b.bottom>sb.bottom+1||b.top<sb.top-1||b.right>innerWidth).length,kirilan:wrap,tasan:spill,satirH:Math.round(sb.height)}});
console.log(W,JSON.stringify(r));await p.screenshot({path:`t152/row-${W}.png`,clip:{x:0,y:130,width:Math.min(W,820),height:75}});await p.close()}
console.log(JSON.stringify(errs));await b.close()})();
