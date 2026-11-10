const {chromium}=require('playwright'),fs=require('fs');
const res=[];const ok=(n,c,i)=>res.push((c?'GEÇTİ ':'KALDI ')+n+(i?'  '+i:''));
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(500);await p.click('[data-cat="blank"]');await p.waitForTimeout(150);
const E=(f,a)=>p.evaluate(f,a);
const mk=async(x,y,txt)=>{await p.click('#shGrp summary');await p.click('#shPop [data-shape="rect"]');await p.mouse.click(x,y);await p.waitForTimeout(60);await p.mouse.dblclick(x,y);await p.waitForTimeout(60);await p.keyboard.type(txt);await p.mouse.click(1300,790);await p.waitForTimeout(450);return E(()=>window.__t.doc.nodes.at(-1).id)};
const A=await mk(350,350,'Gizli şifre 1234'),B=await mk(700,350,'Tamamen gizli not'),C=await mk(1000,350,'Açık yazı');
const ctr=id=>p.$eval(`.node[data-id="${id}"]`,e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
const txt=id=>E(id=>window.__t.doc.nodes.find(n=>n.id===id).text,id);
ok('Yazılar girildi',(await txt(A))==='Gizli şifre 1234'&&(await txt(C))==='Açık yazı',JSON.stringify([await txt(A),await txt(B),await txt(C)]));
// A: baskıda gizle (sağ tık → Yazıyı gizle → Baskıda gizle)
let pa=await ctr(A);await p.mouse.click(pa[0],pa[1],{button:'right'});await p.waitForTimeout(80);await p.click('#ctx button:has-text("Yazıyı gizle")');await p.waitForTimeout(80);
await p.click('#ctx button:has-text("Baskıda gizle")');await p.waitForTimeout(80);
ok('Baskıda gizle uygulandı',(await E(id=>window.__t.doc.nodes.find(n=>n.id===id).hide,A))==='print');
ok('Baskıda gizli yazı programda görünüyor',await E(id=>{const t=document.querySelector(`.node[data-id="${id}"] .txt`);return t.textContent==='Gizli şifre 1234'&&getComputedStyle(t).visibility==='visible'},A));
ok('Rozet görünüyor',await E(id=>getComputedStyle(document.querySelector(`.node[data-id="${id}"] .hidb`)).display==='flex',A));
// B: tamamen gizle
let pb=await ctr(B);await p.mouse.click(1300,790);await p.waitForTimeout(450);await p.mouse.click(pb[0],pb[1],{button:'right'});await p.waitForTimeout(80);await p.click('#ctx button:has-text("Yazıyı gizle")');await p.waitForTimeout(80);
await p.click('#ctx button:has-text("Tamamen gizle")');await p.waitForTimeout(80);await p.mouse.click(1300,790);await p.waitForTimeout(450);
ok('Tamamen gizli yazı programda görünmüyor',await E(id=>getComputedStyle(document.querySelector(`.node[data-id="${id}"] .txt`)).visibility==='hidden',B));
await p.screenshot({path:'t152/h-screen.png',clip:{x:200,y:250,width:1000,height:200}});
// çıktılar
const ex=await E(async()=>{const T=window.__t;const sv=T.svgString(false);const z=await T.buildVsdx([T.doc]);const JS=window.JSZip;let xml='';if(JS){const zz=await JS.loadAsync(z);xml=await zz.file('visio/pages/page1.xml').async('string')}
  const c=await T.toCanvas(2,'#fff');return {sv,xml,png:c.c.toDataURL('image/png')}});
fs.writeFileSync('t152/h-export.png',Buffer.from(ex.png.split(',')[1],'base64'));
ok('SVG: baskıda gizli yazı yerine ** var',!ex.sv.includes('Gizli şifre')&&/\*{4,}/.test(ex.sv));
ok('SVG: tamamen gizli yazı yok',!ex.sv.includes('Tamamen gizli'));
ok('SVG: açık yazı duruyor',ex.sv.includes('Açık yazı'));
ok('Visio: gizli yazılar yok, ** var',!!ex.xml&&!ex.xml.includes('Gizli şifre')&&!ex.xml.includes('Tamamen gizli')&&ex.xml.includes('****')&&ex.xml.includes('Açık yazı'));
// Yazdırma önizlemesi
await p.keyboard.press('Control+p');await p.waitForTimeout(1500);const pv=await p.$('#pmPages canvas, #pmPages img');
if(pv){await p.screenshot({path:'t152/h-print.png'});ok('Yazdırma önizlemesi açıldı',true)}else ok('Yazdırma önizlemesi açıldı',false);
await p.waitForFunction(()=>document.querySelector('#pmBusy').hidden,null,{timeout:20000}).catch(()=>{});await p.click('#pmCancel');await p.waitForFunction(()=>document.querySelector('#printM').hidden,null,{timeout:10000});ok('Yazdırma penceresi kapandı',true);
// Düzenlerken tamamen gizli yazı görünür
pb=await ctr(B);await p.mouse.click(pb[0],pb[1]);await p.waitForTimeout(110);await p.mouse.click(pb[0],pb[1]);await p.waitForTimeout(150);
{const d=await E(id=>[window.__t.editing,id,getComputedStyle(document.querySelector(`.node[data-id="${id}"] .txt`)).visibility],B);ok('Düzenlerken gizli yazı görünüyor',d[0]===d[1]&&d[2]==='visible',JSON.stringify(d))}
await p.keyboard.press('Escape');await p.mouse.click(1300,790);await p.waitForTimeout(450);
ok('Düzenleme bitince yine gizli',await E(id=>getComputedStyle(document.querySelector(`.node[data-id="${id}"] .txt`)).visibility==='hidden',B));
// boş alana sağ tık → Gizlenenleri göster
await p.mouse.click(1250,650,{button:'right'});await p.waitForTimeout(80);
const it=await E(()=>[...document.querySelectorAll('#ctx button')].map(b=>b.textContent).find(t=>/Gizlenenleri göster/.test(t)));ok('Boş alan menüsünde "Gizlenenleri göster (2)"',/\(2\)/.test(it||''),it);
await p.click('#ctx button:has-text("Gizlenenleri göster")');await p.waitForTimeout(100);
ok('Hepsi yeniden görünüyor',await E(()=>window.__t.doc.nodes.every(n=>!n.hide))&&await E(id=>getComputedStyle(document.querySelector(`.node[data-id="${id}"] .txt`)).visibility==='visible',B));
await p.keyboard.press('Control+z');await p.waitForTimeout(100);ok('Geri al gizlemeyi geri getiriyor',(await E(()=>window.__t.doc.nodes.filter(n=>n.hide).length))===2);
// tek tek göster
pa=await ctr(A);await p.mouse.click(pa[0],pa[1],{button:'right'});await p.waitForTimeout(80);await p.click('#ctx button:has-text("Yazıyı göster")');await p.waitForTimeout(80);
ok('Sağ tık → Yazıyı göster tek öğeyi açıyor',!(await E(id=>window.__t.doc.nodes.find(n=>n.id===id).hide,A))&&(await E(()=>window.__t.doc.nodes.filter(n=>n.hide).length))===1);
ok('Sayfa hatası yok',errs.length===0,JSON.stringify(errs));
console.log(res.join('\n'));await b.close()})().catch(e=>{console.log(res.join('\n'));console.log('TEST HATASI',e.message.slice(0,500));process.exit(1)});
