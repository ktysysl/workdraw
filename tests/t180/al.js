const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const log=(k,v)=>console.log(k,JSON.stringify(v));
// 4 kutu, farklı yükseklik ve aralık
const ids=await p.evaluate(()=>{const T=window.__t;const mk=(x,y,w,h)=>{T.addShapeAt('rect',[x+w/2,y+h/2]);const n=T.doc.nodes.at(-1);n.x=x;n.y=y;n.w=w;n.mh=n.h=h;return n.id};
 const r=[mk(100,100,160,80),mk(110,200,160,40),mk(105,260,160,50),mk(100,400,160,60)];T.render();return r});
const gaps=()=>p.evaluate(ids=>{const T=window.__t;const ns=ids.map(i=>T.doc.nodes.find(n=>n.id===i)).sort((a,b)=>a.y-b.y);return {gy:ns.slice(1).map((n,i)=>+(n.y-(ns[i].y+ns[i].h)).toFixed(2)),x:ns.map(n=>n.x),y:ns.map(n=>n.y)}},ids);
log('baslangic',await gaps());
await p.evaluate(ids=>{window.__t.sel=ids;window.__t.render()},ids);
await p.evaluate(()=>window.__t.alignSel('dv'));log('dv',await gaps());
await p.evaluate(()=>window.__t.alignSel('l'));log('l',await gaps());
await p.evaluate(()=>window.__t.alignSel('cx'));log('cx',await gaps());
await p.evaluate(()=>window.__t.undo());await p.evaluate(()=>window.__t.undo());log('undo2',await gaps());
// menü düğmesi
await p.evaluate(ids=>{window.__t.sel=ids;window.__t.render()},ids);await p.click('#bAlign');await p.waitForTimeout(100);log('menu acik',!(await p.$eval('#alMenu',e=>e.hidden)));
await p.click('#alMenu [data-a="r"]');await p.waitForTimeout(100);log('r',await gaps());
await p.screenshot({path:'t180/al1.png'});
// Yerleşim menüsü öğeleri
await p.evaluate(()=>window.__t.alignSel('l'));
// akıllı kılavuz: 5. kutuyu sürükle
const id5=await p.evaluate(()=>{const T=window.__t;T.addShapeAt('rect',[700,300]);const n=T.doc.nodes.at(-1);n.x=620;n.y=290;n.w=160;n.mh=n.h=50;T.sel=[n.id];T.render();return n.id});
await p.keyboard.press('Escape');await p.evaluate(id=>{window.__t.sel=[id];window.__t.render();window.__t.fit()},id5);await p.waitForTimeout(150);
const box=await p.evaluate(id=>{const e=window.__t.nodeEls.get(id);const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},id5);
const z=await p.evaluate(()=>window.__t.view.z);
await p.mouse.move(box[0],box[1]);await p.mouse.down();
// ilk kutunun (x=...) soluna yakın bırak: hedef x = ilk kutu x +3
const tgt=await p.evaluate(ids=>{const T=window.__t;const n=T.doc.nodes.find(q=>q.id===ids[0]);return {x:n.x,y:n.y,h:n.h}},ids);
const v=await p.evaluate(()=>window.__t.view);
const w2s=(x,y)=>{return p.evaluate(([x,y])=>{const r=document.querySelector('#vp').getBoundingClientRect();const v=window.__t.view;return [r.left+v.x+x*v.z,r.top+v.y+y*v.z]},[x,y])};
const dst=await w2s(tgt.x+3+80,260+25);  // kutu merkezi: x=tgt.x+3+80
await p.mouse.move(dst[0],dst[1],{steps:6});await p.waitForTimeout(100);
log('kilavuz var',await p.evaluate(()=>document.querySelector('#guides')?document.querySelector('#guides').children.length:0));
await p.screenshot({path:'t180/al2.png'});
await p.mouse.up();
log('sonuc',await p.evaluate(([i0,i5])=>{const T=window.__t;const a=T.doc.nodes.find(n=>n.id===i0),b=T.doc.nodes.find(n=>n.id===i5);return {ax:a.x,bx:b.x}},[ids[0],id5]));
log('kilavuz temiz',await p.evaluate(()=>(document.querySelector('#guides')||{children:[]}).children.length));
// eğim düzleştirme: iki kutu, B 9 px aşağıda, sağ->sol bağla
const e2=await p.evaluate(()=>{const T=window.__t;T.doc.nodes.length=0;T.doc.edges.length=0;
 const mk=(x,y)=>{T.addShapeAt('rect',[x+80,y+25]);const n=T.doc.nodes.at(-1);n.x=x;n.y=y;n.w=160;n.mh=n.h=50;return n};
 const A=mk(100,100),B=mk(400,109),C=mk(100,300),D=mk(400,296);T.render();
 const e1=T.mkEdge(A.id,'right',B.id,'left'),ee=T.mkEdge(C.id,'right',D.id,'left');ee.style='elbow';T.doc.edges.push(e1,ee);
 const r1=T.autoStraight(e1,14),r2=T.autoStraight(ee,14);
 return {r1,r2,By:B.y,Dy:D.y,Ay:A.y,Cy:C.y}});
log('autoStraight',e2);
// menü eylemi
const e3=await p.evaluate(()=>{const T=window.__t;const B=T.doc.nodes[1];B.y+=7;T.sel=[];T.straightenAction();return {By:B.y,Ay:T.doc.nodes[0].y}});
log('straightenAction',e3);
// UI ile bağlama: kutudan portu sürükleyerek
console.log('hata',errs);await b.close()})();
