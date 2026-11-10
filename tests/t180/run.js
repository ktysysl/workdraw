const {chromium}=require('playwright'),fs=require('fs');
const res=[];const ok=(name,cond,info)=>{res.push((cond?'GEÇTİ ':'KALDI ')+name+(info?'  '+info:''));};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});if(/jspdf/.test(u)){const f=fs.readdirSync(process.env.WD_APP||__dirname+'/../../app').find(x=>/jspdf/.test(x));return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/'+f),contentType:'text/javascript'})}return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a);
const blank=async()=>{await E(()=>{document.querySelector('[data-cat="blank"]')&&document.querySelector('[data-cat="blank"]').click()});await p.waitForTimeout(200)};
await p.click('[data-cat="blank"]');await p.waitForTimeout(250);

// ---- 0 menü katmanı ----
await p.click('#mbar .mi:nth-child(1) button');await p.waitForTimeout(150);
const lay=await E(()=>{const dd=document.querySelector('#mbar .dd');if(!dd)return null;const bs=[...dd.querySelectorAll('button')];const bad=[];for(const bt of bs){const r=bt.getBoundingClientRect();const el=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(!bt.contains(el))bad.push(bt.textContent.slice(0,20)+'→'+(el&&el.className||el&&el.tagName))}return {n:bs.length,bad}});
ok('Dosya menüsü araç çubuğunun üstünde (tüm öğeler tıklanabilir)',lay&&lay.n>5&&lay.bad.length===0,JSON.stringify(lay));
await p.keyboard.press('Escape');await E(()=>document.body.click());
for(const i of [2,3,4,5,6,7]){await p.click(`#mbar .mi:nth-child(${i}) button`);await p.waitForTimeout(80);
  const r=await E(()=>{const dd=document.querySelector('#mbar .dd');if(!dd)return null;const bs=[...dd.querySelectorAll('button')];return bs.filter(bt=>{const r=bt.getBoundingClientRect();const el=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !bt.contains(el)}).length});
  ok('Menü '+i+' tamamen üstte',r===0,''+r);await p.keyboard.press('Escape');await E(()=>document.body.click())}

// ---- 1 zoom ----
await E(()=>{for(let i=0;i<30;i++)document.querySelector('#zIn').click()});
const z=await E(()=>window.__t.view.z);ok('Yakınlaştırma sınırı 16×',Math.abs(z-16)<.01,''+z);
await E(()=>document.querySelector('#zl').click());

// ---- 2 pano / şalter ----
await E(()=>{window.__t.addShapeAt('el_panel',[0,0])});await p.waitForTimeout(150);
let pn=await E(()=>{const n=window.__t.doc.nodes.at(-1);return {id:n.id,s:n.shape,w:n.w,mh:n.mh,c:n.cols}});
ok('Pano eklendi (6 şalter)',pn.s==='el_panel'&&pn.c===6,JSON.stringify(pn));
let ports=await E(id=>[...document.querySelectorAll(`[data-id="${id}"] .port.brp`)].map(x=>x.dataset.side),pn.id);
ok('Her şalterde üst (giriş) ve alt (çıkış) port: 12 adet',ports.length===12&&ports.filter(x=>x.startsWith('b:0:')).length===6&&ports.filter(x=>x.startsWith('b:1:')).length===6,ports.join(' '));
const std=await E(id=>[...document.querySelectorAll(`[data-id="${id}"]>.port:not(.jp)`)].filter(x=>getComputedStyle(x).display!=='none').length,pn.id);
ok('Eski 4 yön portu gizli',std===0,''+std);
// port konumları: üst port yukarıda alt port aşağıda
const pg=await E(id=>{const n=window.__t.doc.nodes.find(x=>x.id===id);const a0=window.__t.anchor(n,'b:0:2'),a1=window.__t.anchor(n,'b:1:2');return {a0,a1,y:n.y,H:window.__t.symH(n),x:n.x}},pn.id);
ok('b:0 üstte, b:1 altta',pg.a0[1]===pg.y&&Math.abs(pg.a1[1]-(pg.y+pg.H))<1,JSON.stringify(pg));
// şalter sayısını biçim çubuğundan değiştir
await E(id=>{window.__t.sel=[id];window.__t.render()},pn.id);await p.waitForTimeout(120);
const lbl=await E(()=>document.querySelector('#symColsL').textContent+'|'+document.querySelector('#symCols').value+'|'+(!document.querySelector('#brkRow').hidden));
ok('Biçim çubuğunda Şalter sayısı alanı',lbl==='Şalter|6|true',lbl);
const w0=pn.w;
await p.fill('#symCols','10');await p.press('#symCols','Enter');await p.waitForTimeout(150);
let a=await E(id=>{const n=window.__t.doc.nodes.find(x=>x.id===id);return {c:n.cols,w:n.w,p:document.querySelectorAll(`[data-id="${id}"] .port.brp`).length,H:window.__t.symH(n)}},pn.id);
ok('10 şalterli pano: 20 port, genişlik arttı, şalter boyu aynı',a.c===10&&a.p===20&&a.w>w0&&Math.abs(a.H-pn.mh+27)<40,JSON.stringify(a));
// tek şalter + lamba + bağlantı
await E(()=>{window.__t.addShapeAt('el_brk',[400,0]);});await p.waitForTimeout(100);
const bk=await E(()=>{const n=window.__t.doc.nodes.at(-1);return {id:n.id,x:n.x,y:n.y,w:n.w}});
const pc=await E(id=>[...document.querySelectorAll(`[data-id="${id}"] .port.brp`)].map(x=>x.dataset.side),bk.id);
ok('Tekli sigorta şalteri: üst ve alt port',pc.length===2&&pc.includes('b:0:0')&&pc.includes('b:1:0'),pc.join(' '));
await E(()=>{window.__t.addShapeAt('et_lamba',[400,400]);});await p.waitForTimeout(100);
const lm=await E(()=>{const n=window.__t.doc.nodes.at(-1);return n.id});
// fare ile alt porttan lambaya sürükle
const geo=await E(([b,l])=>{const pe=document.querySelector(`[data-id="${b}"] .port[data-side="b:1:0"]`).getBoundingClientRect(),le=document.querySelector(`[data-id="${l}"]`).getBoundingClientRect();return {px:pe.x+pe.width/2,py:pe.y+pe.height/2,lx:le.x+le.width/2,ly:le.y+le.height/2}},[bk.id,lm]);
await E(([b])=>{window.__t.sel=[b];window.__t.render()},[bk.id]);
await p.mouse.move(geo.px,geo.py);await p.mouse.down();await p.mouse.move(geo.lx,geo.ly-30,{steps:8});await p.mouse.up();await p.waitForTimeout(150);
const ed=await E(()=>window.__t.doc.edges.map(e=>({a:e.a,as:e.as,b:e.b,bs:e.bs})));
ok('Port sürükleyerek bağlandı (b:1:0 → lamba)',ed.length===1&&ed[0].as==='b:1:0'&&ed[0].a===bk.id,JSON.stringify(ed));
const L=await E(()=>{const l=window.__t.computeLoad();return l.circuits.map(c=>({n:c.name,P:c.P,lamba:c.cnt.lamba,lines:c.lines}))});
ok('Devre bulundu: 1 lamba · 100 W',L.some(c=>c.lamba===1&&c.P===100&&c.lines===1),JSON.stringify(L));
// kenar noktası: paneli küçült → bağlı çizgi silinir
await E(id=>{window.__t.sel=[id];window.__t.render()},pn.id);
await E(([pid,lid])=>{const d=window.__t;d.doc.edges.push(d.mkEdge(pid,'b:1:8',lid,'top'),d.mkEdge(pid,'b:1:1',lid,'top'));d.render()},[pn.id,lm]);
await p.fill('#symCols','4');await p.press('#symCols','Enter');await p.waitForTimeout(150);
const ed2=await E(()=>window.__t.doc.edges.map(e=>e.as));
ok('Şalter azalınca kaldırılanlara ait bağlantı silindi',!ed2.includes('b:1:8')&&ed2.includes('b:1:1'),JSON.stringify(ed2));
// ad / sigorta
await E(id=>{window.__t.sel=[id];window.__t.render()},pn.id);await p.waitForTimeout(100);
await p.selectOption('#brSel','2');await p.fill('#brNm','Mutfak');await p.press('#brNm','Enter');await p.fill('#brRt','C25');await p.press('#brRt','Enter');await p.waitForTimeout(100);
const nm=await E(id=>{const n=window.__t.doc.nodes.find(x=>x.id===id);return {bn:n.bn,br:n.br}},pn.id);
ok('Şalter adı ve sigorta değeri atandı',nm.bn&&nm.bn[2]==='Mutfak'&&nm.br&&nm.br[2]==='C25',JSON.stringify(nm));
await p.screenshot({path:'run-panel.png'});
console.log(res.join('\n'));console.log('errs',errs);
await b.close()})();
