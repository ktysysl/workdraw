const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const log=(k,v)=>console.log(k,JSON.stringify(v));
const ids=await p.evaluate(()=>{const T=window.__t;T.addTableAt({r:3,c:3,hd:false,cont:true},[300,250],null);const t=T.doc.nodes.at(-1);
 T.addShapeAt('rect',[t.x+60,t.y+40]);const r=T.doc.nodes.at(-1);r.x=t.x+20;r.y=t.y+20;r.w=60;r.mh=r.h=30;T.render();return [t.id,r.id]});
await p.keyboard.press('Escape');
log('back',await p.evaluate(id=>window.__t.doc.nodes.find(n=>n.id===id).back,ids[0]));
await p.evaluate(()=>{window.__t.sel=[];window.__t.fit();window.__t.render()});await p.waitForTimeout(150);
// tabloyu kenar boşluğundan değil hücreden sürükle
const c=await p.evaluate(id=>{const e=window.__t.nodeEls.get(id).querySelector('.tbc[data-r="2"][data-c="2"]').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]},ids[0]);
const pos=()=>p.evaluate(ids=>ids.map(i=>{const n=window.__t.doc.nodes.find(q=>q.id===i);return [n.x,n.y]}),ids);
const p0=await pos();
await p.mouse.move(c[0],c[1]);await p.mouse.down();await p.mouse.move(c[0]+100,c[1]+50,{steps:6});await p.mouse.up();await p.waitForTimeout(100);
const p1=await pos();log('tasima',{p0,p1,dTable:[p1[0][0]-p0[0][0],p1[0][1]-p0[0][1]],dRect:[p1[1][0]-p0[1][0],p1[1][1]-p0[1][1]]});
await p.evaluate(()=>window.__t.undo());log('undo',await pos());
// kilit: tutamaç sürüklenemez
await p.evaluate(id=>{const n=window.__t.doc.nodes.find(q=>q.id===id);n.lock=true;window.__t.sel=[id];window.__t.render()},ids[0]);
log('kilitli tutamac',await p.evaluate(id=>getComputedStyle(window.__t.nodeEls.get(id).querySelector('.tbg')).display,ids[0]));
log('hata',errs);await b.close()})();
