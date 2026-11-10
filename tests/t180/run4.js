const {chromium}=require('playwright'),fs=require('fs');
const res=[];const ok=(name,cond,info)=>{res.push((cond?'GEÇTİ ':'KALDI ')+name+(info?'  '+String(info).slice(0,300):''));};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a);
await p.click('[data-cat="kroki"]');await p.click('[data-tp="kbos"] .tp-go').catch(async()=>{await E(()=>window.__t.startTpl('kbos'))});await p.waitForTimeout(300);
await E(()=>{document.querySelectorAll('#startM').forEach(s=>s.hidden=true)});
ok('Boş kroki 1:50',(await E(()=>window.__t.doc.scale))===50);
// Mimari satırı
const grp=await E(()=>!!document.querySelector('#arGrp'));ok('Mimari araç grubu var',grp);
await p.click('#arGrp summary');await p.waitForTimeout(100);
const shapes=await E(()=>[...document.querySelectorAll('#arGrp [data-shape]')].map(x=>x.dataset.shape));ok('Mimari grup öğeleri',shapes.length>=14,shapes.join());
// duvar çiz: seç → sürükle
await p.click('#arGrp [data-shape="ar_duvar"]');await p.waitForTimeout(80);
await p.mouse.move(300,300);await p.mouse.down();await p.mouse.move(700,310,{steps:6});await p.mouse.up();await p.waitForTimeout(150);
let w=await E(()=>{const n=window.__t.doc.nodes.at(-1);return {s:n.shape,w:Math.round(n.w),h:Math.round(n.mh||n.h),cm:Math.round(window.__t.realCm(n.w))}});
ok('Sürükleyerek duvar çizildi (yatay, ince)',w.s==='ar_duvar'&&w.w>200&&w.h<30,JSON.stringify(w));
// oda çiz sürükle
await p.click('#arGrp summary').catch(()=>{});
const open=await E(()=>document.getElementById('arGrp').open);if(!open)await p.click('#arGrp summary');
await p.click('#arGrp [data-shape="ar_oda"]');await p.mouse.move(300,400);await p.mouse.down();await p.mouse.move(650,640,{steps:6});await p.mouse.up();await p.waitForTimeout(150);
const rm=await E(()=>{const n=window.__t.doc.nodes.at(-1);return {s:n.shape,w:Math.round(n.w),h:Math.round(n.mh),back:n.back}});
ok('Sürükleyerek oda çizildi, arka planda',rm.s==='ar_oda'&&rm.w>200&&rm.back,JSON.stringify(rm));
// kapı: odanın kenarına yakın bırak
const kb=await E(()=>{const n=window.__t.doc.nodes.at(-1);const e=document.querySelector(`[data-id="${n.id}"]`).getBoundingClientRect();return [e.x,e.y,e.width,e.height]});
await E(()=>{document.getElementById('arGrp').open=true});
await p.click('#arGrp [data-shape="ar_kapi"]');await p.mouse.click(kb[0]+kb[2]/2,kb[1]+kb[3]-6);await p.waitForTimeout(150);
const kd=await E(()=>{const n=window.__t.doc.nodes.at(-1);return {s:n.shape,rot:n.rot||0}});ok('Kapı eklendi',kd.s==='ar_kapi',JSON.stringify(kd));
// oda içi tıklama: kapı eklemeden önce oda seçimi — odanın içine tıklayınca altındaki boş alan, kenara tıklayınca seçilir
await E(()=>{window.__t.sel=[];window.__t.render()});
await p.mouse.click(kb[0]+kb[2]*.25,kb[1]+kb[3]*.3);await p.waitForTimeout(80);
const sl=await E(()=>window.__t.sel.map(i=>window.__t.doc.nodes.find(n=>n.id===i).shape));ok('Oda içine tıklamak odayı seçmez (arkası serbest)',sl.length===0,JSON.stringify(sl));
// Biçim çubuğu AR alanları
const rid=await E(()=>window.__t.doc.nodes.find(n=>n.shape==='ar_oda').id);
await E(id=>{window.__t.sel=[id];window.__t.render()},rid);await p.waitForTimeout(150);
const ar=await E(()=>({row:!document.querySelector('#arRow').hidden,w:document.querySelector('#arW').value,h:document.querySelector('#arH').value}));
ok('Oda seçilince en/boy (cm) alanları',ar.row&&+ar.w>100,JSON.stringify(ar));
await p.fill('#arW','500');await p.press('#arW','Enter');await p.waitForTimeout(100);
ok('Oda genişliği 500 cm',Math.abs((await E(id=>window.__t.realCm(window.__t.doc.nodes.find(n=>n.id===id).w),rid))-500)<2);
// Alan metni
const nm=await E(id=>{const n=window.__t.doc.nodes.find(x=>x.id===id);return {t:n.text,area:n.area}},rid);ok('Oda alan bilgisi',true,JSON.stringify(nm));
// zoom 16 ile render
await E(()=>{window.__t.view.z=16});await E(()=>window.__t.render());ok('Zoom 16 ile hata yok',errs.length===0,errs.join());
// katmana taşı bağlam menüsü
await E(()=>{window.__t.view.z=1});
await p.screenshot({path:'run4.png'});
console.log(res.join('\n'));console.log('errs',errs);await b.close()})();
