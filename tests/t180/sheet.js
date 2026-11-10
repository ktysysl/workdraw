const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'||m.type()==='error')errs.push(m.text())});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
const pre=process.argv[3]||'lo_',out=process.argv[4]||'sheet.png';
await p.evaluate(([pre])=>{const T=window.__t;const ids=T.SYMCAT2.filter(r=>r[0].startsWith(pre)||pre==='*').map(r=>r[0]);
 const d=document.createElement('div');d.id='sheet';d.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff;overflow:auto;display:grid;grid-template-columns:repeat(8,1fr);gap:6px;padding:8px;font:11px sans-serif';
 for(const id of ids){const c=document.createElement('div');c.style.cssText='border:1px solid #ddd;padding:4px;text-align:center;min-height:100px';c.innerHTML='<div style="height:80px;display:flex;align-items:center;justify-content:center">'+(()=>{const d=T.SYMDEF[id]||{},n={...d,shape:id,text:'',stroke:'#1c2230',fill:'none'};const H=T.symH(n)||n.mh||60;n.h=H;n.mh=n.mh||H;const W=n.w;return `<svg width="110" height="80" viewBox="${-W*.08} ${-H*.08} ${W*1.16} ${H*1.16}">${T.primsSvg(T.symbolPrims(n))}</svg>`})() +'</div><div>'+id+'</div>';d.appendChild(c)}
 document.body.appendChild(d)},[pre]);
await p.waitForTimeout(200);await p.screenshot({path:out});console.log('errs',errs);await b.close()})();
