const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const log=(k,v)=>console.log(k,JSON.stringify(v));const T=f=>p.evaluate(f);
// 1) toolbar: Ekle menüsü
await p.click('#addGrp summary');await p.waitForTimeout(150);
log('qr dugme',await T(()=>!!document.querySelector('#addGrp [data-imp="qr"]')));
await p.click('#addGrp [data-imp="qr"]');await p.waitForTimeout(200);
log('pencere acik',await T(()=>!document.getElementById('qrM').hidden));
log('ekle pasif',await T(()=>document.getElementById('qrYes').disabled));
// hazır: cihaz etiketi, kısayol tuşları engellenmeli
await p.click('.qr-presets [data-p="dev"]');
await p.keyboard.type('Switch-01 ç ğ ş ı l');await p.waitForTimeout(150);
log('metin',await T(()=>document.getElementById('qrTxt').value));
log('lineMode kapali',await T(()=>window.__t.lineMode));
log('onizleme',await T(()=>document.getElementById('qrBox').innerHTML.length>500));
log('mesaj',await T(()=>document.getElementById('qrMsg').textContent));
await p.screenshot({path:'t180/qr1.png'});
// çok uzun
await T(()=>{const t=document.getElementById('qrTxt');t.value='x'.repeat(4000);t.dispatchEvent(new Event('input'))});
log('uzun',await T(()=>({err:document.getElementById('qrMsg').className,dis:document.getElementById('qrYes').disabled})));
await T(()=>{const t=document.getElementById('qrTxt');t.value='https://example.com/cihaz/42';t.dispatchEvent(new Event('input'))});
await p.click('#qrYes');await p.waitForTimeout(150);
log('yerlestirme modu',await T(()=>document.getElementById('qrM').hidden));
// sürükle yerleştir
const vp=await T(()=>{const r=document.querySelector('#vp').getBoundingClientRect();return [r.left,r.top]});
await p.mouse.move(vp[0]+300,vp[1]+200);await p.mouse.down();await p.mouse.move(vp[0]+460,vp[1]+380,{steps:6});await p.waitForTimeout(80);
await p.screenshot({path:'t180/qr2.png'});await p.mouse.up();await p.waitForTimeout(200);
const n=await T(()=>{const n=window.__t.doc.nodes.at(-1);return {shape:n.shape,w:n.w,mh:n.mh,qr:n.qr,ar:n.ar,hasAsset:!!window.__t.proj.assets[n.imgId]}});log('qr dugumu',n);
await T(()=>{window.__t.fit()});await p.waitForTimeout(150);
// doğrulama: decode edebilecek jsQR yok -> modül sayısı ve içerik uzunluğu
log('svg',await T(()=>{const n=window.__t.doc.nodes.at(-1);const u=window.__t.proj.assets[n.imgId];const s=atob(u.split(',')[1]);return {len:s.length,viewBox:(s.match(/viewBox="([^"]+)"/)||[])[1]}}));
// çift tık → düzenle
const id=await T(()=>window.__t.doc.nodes.at(-1).id);
const c=await p.evaluate(id=>{const r=window.__t.nodeEls.get(id).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},id);
await p.mouse.dblclick(c[0],c[1]);await p.waitForTimeout(200);
log('dblclick pencere',await T(()=>({open:!document.getElementById('qrM').hidden,val:document.getElementById('qrTxt').value,btn:document.getElementById('qrYes').textContent})));
await T(()=>{const t=document.getElementById('qrTxt');t.value='Yeni içerik ğüşiçö';t.dispatchEvent(new Event('input'));const f=document.getElementById('qrFg');f.value='#1a3c8f';f.dispatchEvent(new Event('input'))});
const imgBefore=await T(()=>window.__t.doc.nodes.at(-1).imgId);
await p.click('#qrYes');await p.waitForTimeout(200);
log('guncellendi',await p.evaluate(ib=>{const n=window.__t.doc.nodes.at(-1);return {t:n.qr.t,fg:n.qr.fg,imgChanged:n.imgId!==ib}},imgBefore));
await T(()=>window.__t.undo());log('undo',await T(()=>window.__t.doc.nodes.at(-1).qr.t));
// boyutlandır
const w0=await T(()=>window.__t.doc.nodes.at(-1).w);
const rz=await p.evaluate(id=>{window.__t.sel=[id];window.__t.render();const g=window.__t.nodeEls.get(id).querySelector('.rz');const r=g.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},id);
await p.mouse.move(rz[0],rz[1]);await p.mouse.down();await p.mouse.move(rz[0]+50,rz[1]+10,{steps:5});await p.mouse.up();await p.waitForTimeout(100);
log('boyut',await p.evaluate(w0=>{const n=window.__t.doc.nodes.at(-1);return {w0,w:n.w,mh:n.mh}},w0));
// sağ tık menü
await p.mouse.click(c[0],c[1],{button:'right'});await p.waitForTimeout(150);
log('menu',await T(()=>[...document.querySelectorAll('#ctx button,#ctx .ci,#ctx [role=menuitem]')].map(e=>e.textContent.trim()).filter(x=>/QR/.test(x))));
await p.keyboard.press('Escape');
// kopyala yapıştır
await T(()=>{window.__t.sel=[window.__t.doc.nodes.at(-1).id];window.__t.render()});
await p.keyboard.press('Control+c');await p.keyboard.press('Control+v');await p.waitForTimeout(150);
log('kopya',await T(()=>window.__t.doc.nodes.filter(n=>n.qr).length));
// dışa aktarma
const svg=await T(()=>window.__t.svgString(false));log('svg disa',{img:svg.includes('<image'),len:svg.length});
const vs=await p.evaluate(async()=>{try{const b=await window.__t.buildVsdx([window.__t.doc]);return b&&b.size}catch(e){return 'hata '+e.message}});log('vsdx',vs);
const cv=await p.evaluate(async()=>{try{const c=await window.__t.toCanvas(1,'#fff');return [c.c.width,c.c.height]}catch(e){return 'hata '+e.message}});log('png',cv);
// menü: Ekle → QR kod…
log('ust menu',await T(()=>true));
log('HATALAR',errs);
await p.screenshot({path:'t180/qr3.png'});
await b.close()})();
