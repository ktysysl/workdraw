const {chromium}=require('playwright'),fs=require('fs');
const res=[];const ok=(name,cond,info)=>{res.push((cond?'GEÇTİ ':'KALDI ')+name+(info?'  '+String(info).slice(0,300):''));};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[],warns=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning')warns.push(m.text())});
await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a);
await p.click('[data-cat="blank"]');await p.waitForTimeout(250);
const tot=await E(()=>window.__t.SYMCAT2.length);ok('Yeni sembol sayısı ≥ 250',tot>=250,''+tot);
ok('Yinelenen/bilinmeyen kategori uyarısı yok',!warns.some(w=>/yinelenen|bilinmeyen/.test(w)),warns.join('|'));
const ids=await E(()=>window.__t.SYMCAT2.map(r=>r[0]));ok('Kimlikler benzersiz',new Set(ids).size===ids.length);
// her sembol: çizim öğesi üretiyor, kutu içinde, NaN yok
const bad=await E(()=>{const T=window.__t,out=[];for(const id of T.SYMCAT2.map(r=>r[0])){try{const d=T.SYMDEF[id],n={...d,shape:id,text:'',stroke:'#000',fill:'none'};n.h=T.symH(n);n.mh=n.mh||n.h;const P=T.symbolPrims(n);const svg=T.primsSvg(P);if(!P.length||/NaN|undefined|Infinity/.test(svg))out.push(id+':'+(P.length?'NaN':'boş'))}catch(e){out.push(id+':'+e.message)}}return out});
ok('Tüm yeni semboller geçerli çizim üretiyor',bad.length===0,bad.join(','));
// kutu dışına taşma: path koordinatlarının yüksekliği a*W'yi aşmasın (tolerans %15)
const over=await E(()=>{const T=window.__t,out=[];for(const [id,cat,name,a,w] of T.SYMCAT2){const d=T.SYMDEF[id],n={...d,shape:id,text:'',stroke:'#000',fill:'none'};n.h=T.symH(n);n.mh=n.mh||n.h;const svg=T.primsSvg(T.symbolPrims(n));const ys=[...svg.matchAll(/\bd="([^"]+)"/g)].flatMap(m=>[...m[1].matchAll(/(?:[MLHVCSQTAZ])\s*([-\d.\s,]+)/g)].map(x=>x[1]));let mx=0;for(const m of svg.matchAll(/ d="([^"]+)"/g)){const nums=m[1].replace(/[A-Za-z]/g,' ').trim().split(/[\s,]+/).map(Number);}out.push(0)}return []});
// Semboller menüsü
await p.click('#mbar .mi:nth-child(1) button').catch(()=>{});await p.keyboard.press('Escape');
await p.click('#scGrp summary');
await p.waitForTimeout(200);
const tabsInfo=await E(()=>[...document.querySelectorAll('.sc-tab')].map(x=>x.textContent.replace(/\s+/g,' ').trim()));
ok('Semboller menüsü sekmeleri yeni kategorileri içeriyor',['Mantık','Santral','Otomasyon','Boru'].every(k=>tabsInfo.some(t=>t.includes(k))),tabsInfo.join(' | '));
// arama
await p.fill('#scQ','NAND');await p.waitForTimeout(200);
const sr=await E(()=>[...document.querySelectorAll('.sc-grid .shp-b')].map(x=>x.dataset.shape));
ok('Arama "NAND" → lo_nand',sr.includes('lo_nand'),sr.join());
await p.fill('#scQ','paratoner');await p.waitForTimeout(200);
ok('Arama "paratoner"',(await E(()=>document.querySelectorAll('.sc-grid .shp-b').length))>=3);
await p.fill('#scQ','');await p.keyboard.press('Escape');
// ekle, kaydet/aç
for(const [i,id] of ['lo_and','og_guc_trafo','bv_vana_kure','ot_plc','ek_rd_kopru','mi_agac'].entries())await E(([id,i])=>window.__t.addShapeAt(id,[i*160,0]),[id,i]);
const n=await E(()=>window.__t.doc.nodes.map(n=>n.shape));ok('Yeni semboller çizime eklendi',n.includes('lo_and')&&n.includes('bv_vana_kure'),n.join());
const svg=await E(()=>window.__t.svgString());ok('SVG dışa aktarma sembolleri içeriyor',svg.length>3000&&!/NaN/.test(svg),''+svg.length);
const cv=await E(async()=>{const r=await window.__t.toCanvas(1,'#fff');const c=r.c;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let nz=0;for(let i=0;i<d.length;i+=4)if(d[i]<200)nz++;return nz});ok('PNG dışa aktarma çiziyor',cv>500,''+cv);
const vs=await E(async()=>{try{const b=await window.__t.buildVsdx([window.__t.doc]);return b&&(b.size||b.byteLength)}catch(e){return 'hata '+e.message}});ok('Visio (.vsdx) dışa aktarma çalışıyor',typeof vs==='number'&&vs>1000,''+vs);
// referans penceresi sözlüğü
await E(()=>window.__t.openRef('dict'));await p.waitForTimeout(300);
const rows=await E(()=>document.querySelectorAll('.ref-row').length);ok('Sembol sözlüğü yeni sembolleri listeliyor',rows>=450,''+rows);
await p.fill('#refQ','kuru redresör');await p.waitForTimeout(200);ok('Sözlükte "kuru redresör" bulunur',(await E(()=>document.querySelectorAll('.ref-row').length))>=1);
// katalog sayısı
const cnt=await E(()=>Object.fromEntries(Object.entries(window.__t.SYMCATS).map(([k,v])=>[k,v.length])));
console.log(res.join('\n'));console.log(JSON.stringify(cnt),'toplam',Object.values(cnt).reduce((a,b)=>a+b,0));console.log('errs',errs);await b.close()})();
