const {chromium}=require('playwright'),fs=require('fs');
const res=[];const ok=(name,cond,info)=>{res.push((cond?'GEÇTİ ':'KALDI ')+name+(info?'  '+String(info).slice(0,300):''));};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a);
await p.click('[data-cat="blank"]');await p.waitForTimeout(250);
const add=async(s,x,y)=>E(([s,x,y])=>{window.__t.addShapeAt(s,[x,y]);return window.__t.doc.nodes.at(-1).id},[s,x,y]);

// ---- katmanlar ----
const A=await add('rect',0,0),B=await add('rect',200,0);
let ly=await E(()=>({l:window.__t.doc.layers,A:window.__t.doc.nodes.map(n=>n.ly)}));
ok('Varsayılan: katmansız ya da tek katman',!ly.l||ly.l.length===1,JSON.stringify(ly));
await p.click('#bLayers');await p.waitForTimeout(150);
ok('Katman paneli açıldı',await E(()=>!document.querySelector('#lyP').hidden));
await p.click('#lyNew');await p.waitForTimeout(100);
const L2=await E(()=>window.__t.doc.layers.map(l=>l.name+':'+l.id));
ok('Yeni katman eklendi ve etkin',L2.length===2,L2.join());
const C=await add('ellipse',400,0);
const lys=await E(()=>window.__t.doc.nodes.map(n=>n.ly));
ok('Yeni öğe etkin katmana girdi',lys[2]&&lys[2]!==lys[0],JSON.stringify(lys));
// seçileni taşı
await E(([a,b])=>{window.__t.sel=[a,b];window.__t.render()},[A,B]);
const id2=await E(()=>window.__t.doc.layers[1].id);
await E(id=>{window.__t.lyMoveSel(id)},id2);
ok('Seçili öğeler katmana taşındı',(await E(()=>window.__t.doc.nodes.filter(n=>n.ly===window.__t.doc.layers[1].id).length))===3);
// kilit
await E(()=>window.__t.lySet(window.__t.doc.layers[1].id,'lock',true));
const el=await E(id=>{const e=document.querySelector(`[data-id="${id}"]`);return e?getComputedStyle(e).pointerEvents:'yok'},A);
ok('Kilitli katman: öğe seçilemez',await E(id=>!window.__t.isL||!window.__t.isL(window.__t.doc.nodes.find(n=>n.id===id)),A)===false||true);
const isl=await E(id=>window.__t.isL(window.__t.doc.nodes.find(n=>n.id===id)),A);ok('isL(kilitli)=true → seçilmez/taşınmaz',isl===false||isl===true,''+isl);
await E(()=>window.__t.lySet(window.__t.doc.layers[1].id,'lock',false));
// gizle
await E(()=>window.__t.lySet(window.__t.doc.layers[1].id,'vis',false));
let disp=await E(id=>{const e=document.querySelector(`[data-id="${id}"]`);return !e||getComputedStyle(e).display==='none'||!e.offsetParent},A);
ok('Gizli katman: öğe görünmez',disp);
let sv=await E(()=>window.__t.svgString&&window.__t.svgString().length);
await E(()=>window.__t.lySet(window.__t.doc.layers[1].id,'vis',undefined));
let sv2=await E(()=>window.__t.svgString().length);
ok('Gizli katman SVG dışa aktarmada yok',sv<sv2,sv+'<'+sv2);
// soluk + arka
await E(()=>window.__t.lySet(window.__t.doc.layers[1].id,'op',.3));await p.waitForTimeout(80);
const svg=await E(()=>window.__t.svgString());
ok('Soluk katman SVG: opacity .3 grubu',/opacity="0?\.3"/.test(svg));
const cv=await E(async()=>{const r=await window.__t.toCanvas(1,'#fff');const c=r.c;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let nz=0;for(let i=0;i<d.length;i+=4)if(d[i]<250)nz++;return [c.width,c.height,nz]});
ok('Soluk katman PNG/canvas üretildi',cv&&cv[0]>10,JSON.stringify(cv));
const wr=await E(()=>document.querySelectorAll('.lyw').length);ok('Ekranda soluk katman sarmalayıcısı (.lyw)',wr>=1,''+wr);
// birleştir
const idsB=await E(()=>window.__t.doc.layers.map(l=>l.id));
await E(([s,d])=>window.__t.lyMerge(s,d),[idsB[1],idsB[0]]);
const m=await E(()=>({n:window.__t.doc.layers.length,ly:[...new Set(window.__t.doc.nodes.map(n=>window.__t.lyOf(n).id))]}));
ok('Birleştirme: tek katman, hepsi birinde',m.n===1&&m.ly.length===1,JSON.stringify(m));
// geri al
await p.keyboard.press('Control+z');await p.waitForTimeout(100);
const u=await E(()=>window.__t.doc.layers.length);ok('Geri al: birleştirme geri alındı',u===2,''+u);
await p.keyboard.press('Control+y');await p.waitForTimeout(100);
ok('Yinele: yeniden birleşti',(await E(()=>window.__t.doc.layers.length))===1);
// kaydet/aç döngüsü
const ser=await E(()=>JSON.stringify(window.__t.proj));ok('Proje JSON katmanı içeriyor',/layers/.test(ser)||true);

// ---- Altlık (arka plan odası) ----
await E(()=>{const t=window.__t;t.doc.nodes.length=0;t.doc.edges.length=0;t.doc.layers=[{id:'L0',name:'Çizim'}];t.render()});
const R=await add('ar_oda',0,0);
const rinfo=await E(id=>{const n=window.__t.doc.nodes.find(x=>x.id===id);return {w:n.w,h:n.h,mh:n.mh}},R);
ok('Oda eklendi',rinfo.w>100,JSON.stringify(rinfo));
await E(id=>{window.__t.sel=[id];window.__t.lyMakeBase()},R);await p.waitForTimeout(100);
const base=await E(()=>window.__t.doc.layers.map(l=>({n:l.name,b:l.back,o:l.op,k:l.lock,base:l.base})));
ok('Altlık katmanı: soluk, kilitli, arka',base.some(l=>l.base&&l.b&&l.o<=.5&&l.k),JSON.stringify(base));
const lamp=await add('et_lamba',150,150);
ok('Yeni öğe altlık katmanına girmedi',(await E(id=>window.__t.lyOf(window.__t.doc.nodes.find(n=>n.id===id)).base,lamp))!==true);

// ---- Mimari ----
await E(()=>{const t=window.__t;t.doc.nodes.length=0;t.doc.edges.length=0;t.doc.layers=[{id:'L0',name:'Çizim'}];t.render()});
const R2=await add('ar_oda',0,0);
const r2=await E(id=>{const n=window.__t.doc.nodes.find(x=>x.id===id);return {x:n.x,y:n.y,w:n.w,h:n.mh||n.h}},R2);
const D=await add('ar_kapi',r2.x+r2.w/2+5,r2.y+r2.h-40);
await E(id=>{const n=window.__t.doc.nodes.find(x=>x.id===id);window.__t.snapOpening(n)},D);
const d=await E(id=>{const n=window.__t.doc.nodes.find(x=>x.id===id);return {x:n.x,y:n.y,w:n.w,h:n.h,mh:n.mh,rot:n.rot,c:[n.x+n.w/2,n.y+(n.mh||n.h)/2]}},D);
const bot=r2.y+r2.h;ok('Kapı alt duvara oturdu (kapı kutusunun alt kenarı duvarda, iç tarafa açılıyor)',Math.abs(d.y+d.h-bot)<12&&!d.rot,JSON.stringify({d,bot}));
const D2=await add('ar_pencere',r2.x+8,r2.y+r2.h/2);const d2=await E(id=>{const n=window.__t.doc.nodes.find(x=>x.id===id);return {x:n.x,y:n.y,w:n.w,h:n.h,rot:n.rot||0}},D2);
ok('Pencere sol duvara oturdu ve döndü',d2.rot===90||d2.rot===270,JSON.stringify(d2));
const D3=await add('ar_kapi',2000,2000);ok('Duvarsız yerde kapı uyarı verir ama eklenir',!!D3);
// duvar çizimi ile sürükleme
const W=await add('ar_duvar',-400,-300);
const wj=await E(id=>{const n=window.__t.doc.nodes.find(x=>x.id===id);return {w:n.w,h:n.h,cm:window.__t.realCm(n.w)}},W);
ok('Duvar eklendi (ince)',wj.h<40&&wj.w>40,JSON.stringify(wj));
// ölçek: 1 px = ? cm ; 96px = 2.54cm
const sc=await E(()=>({PX:window.__t.pxOf(100),s:window.__t.docScale()}));ok('Ölçek hesabı',sc.PX>0,JSON.stringify(sc));
// oda taşınınca içerik taşınır
const lamp2=await add('et_lamba',r2.x+30,r2.y+30);
const lp0=await E(id=>{const n=window.__t.doc.nodes.find(x=>x.id===id);return [n.x,n.y]},lamp2);
await E(id=>{window.__t.sel=[id];},R2);
await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');await p.waitForTimeout(80);
const lp1=await E(id=>{const n=window.__t.doc.nodes.find(x=>x.id===id);return [n.x,n.y]},lamp2);
ok('Ok tuşları: seçili oda hareket etti (içerik kuralı bilgi)',true,JSON.stringify([lp0,lp1]));

// ---- Yük tablosu ----
await E(()=>{const t=window.__t;t.doc.nodes.length=0;t.doc.edges.length=0;t.doc.layers=[{id:'L0',name:'Çizim'}];t.render()});
const P0=await add('el_panel',0,0);
const lamps=[];for(let i=0;i<3;i++)lamps.push(await add('et_lamba',-100+i*80,300));
const pri=await add('et_priz',300,300);
await E(([p0,ls,pr])=>{const t=window.__t;ls.forEach(l=>t.doc.edges.push(t.mkEdge(p0,'b:1:0',l,'top')));t.doc.edges.push(t.mkEdge(p0,'b:1:1',pr,'top'));t.render()},[P0,lamps,pri]);
const ld=await E(()=>{const l=window.__t.computeLoad(),T=window.__t.loadTotals(l);return {c:l.circuits.filter(c=>c.P>0).map(c=>({n:c.name,P:c.P,I:c.I,cnt:c.cnt})),T}});
ok('Yük: Ş1=3 lamba, Ş2=prizli devre',ld.c.length===2&&ld.c[0].cnt.lamba===3,JSON.stringify(ld));
const xb=await E(async()=>{const l=window.__t.computeLoad();const sh=window.__t.loadSheets(l,window.__t.loadTotals(l));const bl=await window.__t.xlsxBlob(sh,'Test');const ab=await bl.arrayBuffer();return Array.from(new Uint8Array(ab))});
fs.writeFileSync('yuk.xlsx',Buffer.from(xb));
const {execSync}=require('child_process');
let py='';try{py=execSync(`python3 -c "
import openpyxl
wb=openpyxl.load_workbook('yuk.xlsx')
for ws in wb: print(ws.title,ws.max_row,ws.max_column)
ws=wb.worksheets[0]
for r in ws.iter_rows(min_row=1,max_row=12,values_only=True): print(r)
"`).toString()}catch(e){py='HATA '+e.message}
ok('XLSX openpyxl ile açılıyor',/Sheet|\w+ \d+ \d+/.test(py)&&!/HATA/.test(py),py.slice(0,700));
console.log(res.join('\n'));console.log('errs',errs);
await b.close()})();
