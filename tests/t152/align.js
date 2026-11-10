const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const W of [1920,1366,1024]){const p=await b.newPage({viewport:{width:W,height:800}});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(400);await p.click('[data-act="blank"]');await p.waitForTimeout(120);
await p.click('#shGrp summary');await p.waitForTimeout(80);
const r=await p.evaluate(()=>{const B=[...document.querySelectorAll('#shPop .shp-b')],sb=document.querySelector('#subbar').getBoundingClientRect();
  const R=e=>e.getBoundingClientRect(),u=a=>[...new Set(a.map(Math.round))];
  const bs=B.map(R);let ov=0;for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],c=bs[j];if(a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1)ov++}
  return {genislik:u(bs.map(b=>b.width)),simgeUst:u(B.map(b=>R(b.querySelector('svg')).top)),yaziUst:u(B.map(b=>R(b.querySelector('span')).top)),
    tasan:B.filter(b=>{const s=R(b.querySelector('span')),q=R(b);return s.left<q.left-1||s.right>q.right+1||s.bottom>q.bottom+1}).length,binme:ov,satirDisi:bs.filter(b=>b.bottom>sb.bottom+1).length,
    ikiSatir:B.filter(b=>R(b.querySelector('span')).height>16).map(b=>b.querySelector('span').textContent)}});
console.log(W,JSON.stringify(r));if(W===1366)await p.screenshot({path:'t152/row-align.png',clip:{x:0,y:130,width:820,height:85}});await p.close()}
await b.close()})();
