const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);
const ids=await p.evaluate(()=>window.__t.TPLS.map(t=>t.id));
for(const id of ids){
  await p.evaluate(id=>{window.__t.startTpl(id,null)},id);await p.waitForTimeout(250);
  const info=await p.evaluate(()=>({n:window.__t.doc.nodes.length,e:window.__t.doc.edges.length,ly:(window.__t.doc.layers||[]).map(l=>l.name+(l.lock?'🔒':'')+(l.op!=null?'%'+l.op*100:'')),sc:window.__t.doc.scale}));
  console.log(id,JSON.stringify(info),errs.length?errs.slice(-1):'');
  await p.screenshot({path:'tpl-'+id+'.png'});
  await p.evaluate(()=>{document.querySelector('#startM').hidden=true});
}
console.log('errs',errs);
await b.close()})();
