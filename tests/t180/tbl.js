const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text())});
const fs=require('fs');await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});return u.startsWith('file:')?r.continue():r.abort()});await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const log=(k,v)=>console.log(k,JSON.stringify(v));
const T=f=>p.evaluate(f);
log('hata baslangic',errs.slice());
// 1) araç çubuğu seçici
log('grup var',await T(()=>!!document.getElementById('tbGrp')));
await p.click('#tbGrp summary');await p.waitForTimeout(150);
log('izgara hücre',await T(()=>document.querySelectorAll('#tbGrid i').length));
const cell=await p.evaluate(()=>{const i=document.querySelectorAll('#tbGrid i')[2*10+3];const r=i.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
await p.mouse.move(cell[0],cell[1]);await p.waitForTimeout(80);
log('etiket',await T(()=>document.getElementById('tbLbl').textContent));
log('on sayisi',await T(()=>document.querySelectorAll('#tbGrid i.on').length));
await p.screenshot({path:'t180/tbl0.png'});
await p.mouse.click(cell[0],cell[1]);await p.waitForTimeout(150);
log('popup kapandi',await T(()=>!document.getElementById('tbGrp').open));
// 2) tahtada sürükleyerek yerleştir
const vp=await T(()=>{const r=document.querySelector('#vp').getBoundingClientRect();return [r.left,r.top]});
await p.mouse.move(vp[0]+300,vp[1]+200);await p.mouse.down();await p.mouse.move(vp[0]+640,vp[1]+380,{steps:6});await p.waitForTimeout(80);
await p.screenshot({path:'t180/tbl1.png'});
await p.mouse.up();await p.waitForTimeout(150);
let info=await T(()=>{const n=window.__t.doc.nodes.at(-1);return {shape:n.shape,w:n.w,mh:n.mh,c:n.tb.c,r:n.tb.r,hd:n.tb.hd,back:n.back}});
log('yerlesti',info);
await p.screenshot({path:'t180/tbl2.png'});
// 3) hücre düzenleme: çift tık
const id=await T(()=>window.__t.doc.nodes.at(-1).id);
await T(()=>window.__t.fit());await p.waitForTimeout(100);
const c00=await p.evaluate(id=>{const e=window.__t.nodeEls.get(id).querySelector('.tbc[data-r="0"][data-c="0"]').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]},id);
await p.mouse.dblclick(c00[0],c00[1]);await p.waitForTimeout(150);
log('duzenleme',await T(()=>({ed:window.__t.editing,tb:window.__t.tbEd})));
await p.keyboard.type('Ad');await p.keyboard.press('Tab');await p.keyboard.type('Soyad');await p.keyboard.press('Tab');await p.keyboard.type('Yaş');await p.keyboard.press('Tab');
await p.keyboard.type('Ali');await p.keyboard.press('Tab');await p.keyboard.type('Veli');
log('tbEd',await T(()=>window.__t.tbEd));
await p.keyboard.press('Escape');await p.waitForTimeout(150);
log('metin',await T(()=>window.__t.doc.nodes.at(-1).tb.t));
log('duzenleme bitti',await T(()=>window.__t.editing));
await p.screenshot({path:'t180/tbl3.png'});
// 4) sütun tutamacı sürükle
await T(()=>{const T=window.__t;T.sel=[T.doc.nodes.at(-1).id];T.render()});await p.waitForTimeout(100);
const g0=await p.evaluate(id=>{const g=window.__t.nodeEls.get(id).querySelector('.tbg.c');const r=g.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,getComputedStyle(g).display]},id);
log('tutamac',g0);
const before=await T(()=>window.__t.doc.nodes.at(-1).tb.c.slice());
await p.mouse.move(g0[0],g0[1]);await p.mouse.down();await p.mouse.move(g0[0]+40,g0[1],{steps:5});await p.mouse.up();await p.waitForTimeout(100);
const after=await T(()=>window.__t.doc.nodes.at(-1).tb.c.slice());
log('sutun',{before,after,sum0:before.reduce((a,b)=>a+b),sum1:after.reduce((a,b)=>a+b)});
// satır tutamacı
const g1=await p.evaluate(id=>{const g=window.__t.nodeEls.get(id).querySelector('.tbg.r');const r=g.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},id);
const rb=await T(()=>window.__t.doc.nodes.at(-1).tb.r.slice());
await p.mouse.move(g1[0],g1[1]);await p.mouse.down();await p.mouse.move(g1[0],g1[1]+20,{steps:5});await p.mouse.up();await p.waitForTimeout(100);
log('satir',{rb,ra:await T(()=>window.__t.doc.nodes.at(-1).tb.r.slice())});
// 5) köşe tutamacı ile tüm tabloyu ölçekle
const w0=await T(()=>window.__t.doc.nodes.at(-1).w);
const rz=await p.evaluate(id=>{const g=window.__t.nodeEls.get(id).querySelector('.rz');if(!g)return null;const r=g.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},id);
log('rz',rz);
if(rz){await p.mouse.move(rz[0],rz[1]);await p.mouse.down();await p.mouse.move(rz[0]+60,rz[1]+30,{steps:5});await p.mouse.up();await p.waitForTimeout(100);
 log('olcek',{w0,w1:await T(()=>window.__t.doc.nodes.at(-1).w),c:await T(()=>window.__t.doc.nodes.at(-1).tb.c),sumC:await T(()=>window.__t.doc.nodes.at(-1).tb.c.reduce((a,b)=>a+b))})}
await p.screenshot({path:'t180/tbl4.png'});
// 6) satır/sütun ekle-sil, geri al
const cnt=()=>T(()=>{const n=window.__t.doc.nodes.at(-1);return [n.tb.r.length,n.tb.c.length,n.tb.t.length,n.tb.t[0].length]});
log('basta',await cnt());
await T(()=>{const T=window.__t,n=T.doc.nodes.at(-1);T.tblAddRow(n,1,true)});log('+satir',await cnt());
await T(()=>{const T=window.__t,n=T.doc.nodes.at(-1);T.tblAddCol(n,0,false)});log('+sutun',await cnt());
await T(()=>{const T=window.__t,n=T.doc.nodes.at(-1);T.tblDelRow(n,0)});log('-satir',await cnt());
await T(()=>{const T=window.__t,n=T.doc.nodes.at(-1);T.tblDelCol(n,0)});log('-sutun',await cnt());
await T(()=>window.__t.undo());log('undo',await cnt());
// 7) sağ tık menüsü
const cm=await p.evaluate(id=>{const e=window.__t.nodeEls.get(id).querySelector('.tbc[data-r="1"][data-c="1"]').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]},id);
await p.mouse.click(cm[0],cm[1],{button:'right'});await p.waitForTimeout(150);
log('menu',await T(()=>[...document.querySelectorAll('#ctx button,#ctx .ci,#ctx [role=menuitem]')].map(e=>e.textContent.trim()).slice(0,30)));
await p.screenshot({path:'t180/tbl5.png'});
await p.keyboard.press('Escape');
// 8) kopyala-yapıştır derin kopya
await T(()=>{const T=window.__t;T.sel=[T.doc.nodes.at(-1).id];T.render()});
await p.keyboard.press('Control+c');await p.keyboard.press('Control+v');await p.waitForTimeout(150);
log('yapistir',await T(()=>{const a=window.__t.doc.nodes.filter(n=>n.shape==='table');return {n:a.length,ayri:a.length>1&&a[0].tb!==a[1].tb&&a[0].tb.t!==a[1].tb.t}}));
// 9) SVG ve Visio
const svg=await T(()=>window.__t.svgString());
log('svg',{len:svg.length,Ali:svg.includes('Ali'),Veli:svg.includes('Veli'),Ad:svg.includes('>Ad<')||svg.includes('Ad</tspan>')});
const vs=await p.evaluate(async()=>{try{const b=await window.__t.buildVsdx([window.__t.doc]);return b&&b.size}catch(e){return 'hata '+e.message}});log('vsdx',vs);
// 10) kaydet-yükle
const js=await T(()=>JSON.stringify(window.__t.proj));
log('json tb',js.includes('"tb"'));
log('HATALAR',errs);
await b.close()})();
