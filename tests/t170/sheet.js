const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(700);
const cats=await p.evaluate(()=>window.__t.SCATS.map(c=>c[0]));
for(const c of cats){
  const html=await p.evaluate(c=>{const T=window.__t;return T.SYMCATS[c].map(id=>{const d=T.SYMDEF[id];const n={...d,shape:id,text:'',w:d.w*1.6};n.mh=T.symMinH(n);n.h=n.mh;const H=T.symH(n)||n.mh;
    return `<div style="display:inline-flex;flex-direction:column;align-items:center;width:150px;height:${Math.max(120,H+40)}px;margin:4px;border:1px solid #ddd;font:11px sans-serif;vertical-align:top"><svg width="${n.w+4}" height="${H+4}" viewBox="-2 -2 ${n.w+4} ${H+4}" style="max-width:140px;height:auto">${T.symSvg(n)}</svg><div style="text-align:center;margin-top:2px">${T.shapeName(id)}</div><div style="color:#999">${id}</div></div>`}).join('')},c);
  await p.setContent(`<body style="margin:8px;background:#fff">${html}</body>`);await p.waitForTimeout(100);
  await p.screenshot({path:`t170/sheet-${c}.png`,fullPage:true});
  await p.goto('file://'+process.argv[2]);await p.waitForTimeout(400);
}
console.log(JSON.stringify(errs));await b.close()})();
