// 2.9.0: içeri alınan resimlerin (ve hücre resimlerinin) opaklığı
const {chromium}=require('playwright');const fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')||r.request().url().startsWith('data:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);await p.click('[data-cat="blank"]');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
let bad=0;const chk=(k,ok,info)=>{console.log(ok?'GEÇTİ':'KALDI',k,ok?'':(info===undefined?'':JSON.stringify(info)));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);
// siyah resim (jpg) ekle: Ekle → Görsel yolu (dosya seçici)
const jpg=path.join(os.tmpdir(),'black.jpg');
await E(()=>{});const {execSync}=require('child_process');execSync(`python3 -c "from PIL import Image;Image.new('RGB',(200,100),(0,0,0)).save('${jpg}')"`);
const fileIn=await E(()=>{return '#importIn'});
if(fileIn){await p.setInputFiles(fileIn,jpg)}else{const [fc]=await Promise.all([p.waitForEvent('filechooser'),E(()=>__t.pickImage?__t.pickImage():document.querySelector('[data-act="img"]').click())]);await fc.setFiles(jpg)}
await p.waitForTimeout(500);
const id=await E(()=>{const n=__t.doc.nodes.find(n=>n.shape==='image');return n&&n.id});chk('resim eklendi',!!id);
await E(id=>{const n=__t.doc.nodes.find(n=>n.id===id);n.x=100;n.y=100;n.w=200;n.mh=100;n.h=100;__t.sel=[id];__t.render();__t.fit()},id);await p.waitForTimeout(300);
chk('Opaklık alanı görünür',await p.isVisible('#fIo'));chk('başlangıç %100',(await E(()=>document.querySelector('#fIoV').textContent))==='100%');
// sürgüyü sürükle: birkaç ara değer, tek geri al adımı
const box=await p.locator('#fIo').boundingBox();
await p.mouse.move(box.x+box.width-3,box.y+box.height/2);await p.mouse.down();
for(const f of [.8,.6,.45])await p.mouse.move(box.x+box.width*f,box.y+box.height/2,{steps:3});await p.mouse.up();await p.waitForTimeout(150);
const io=await E(id=>__t.doc.nodes.find(n=>n.id===id).io,id);chk('sürgüyle opaklık ayarlandı',io>0.3&&io<0.6,io);
chk('etiket güncel',(await E(()=>document.querySelector('#fIoV').textContent))===Math.round(io*100)+'%');
chk('ekranda opaklık',Math.abs(await E(id=>+getComputedStyle(__t.nodeEls.get(id).querySelector('img')).opacity,id)-io)<0.01);
// PNG: siyah resim beyaz zeminde ~ (1-io)*255 gri
const g=await E(async id=>{const n=__t.doc.nodes.find(n=>n.id===id);const {c,b}=await __t.toCanvas(1,'#ffffff');return [...c.getContext('2d').getImageData(Math.round(n.x-b.x+100),Math.round(n.y-b.y+50),1,1).data].slice(0,3)},id);
chk('PNG opaklık',Math.abs(g[0]-(1-io)*255)<8,{g,io});
chk('SVG opacity',(await E(()=>__t.svgString(false))).includes(`opacity="${io}"`));
// tek adım geri al
await E(()=>__t.undo());chk('geri al tek adımda %100',await E(id=>__t.doc.nodes.find(n=>n.id===id).io,id)===undefined);
await E(id=>{__t.sel=[id];__t.render()},id);await p.locator('#fIo').fill('30');await p.waitForTimeout(100);
chk('klavye/değer girişi %30',await E(id=>__t.doc.nodes.find(n=>n.id===id).io,id)===0.3);
// kaydet / aç
const txt=await E(()=>__t.projText());const f=path.join(os.tmpdir(),'wd-op.wdf');fs.writeFileSync(f,txt);
await p.setInputFiles('#fileIn',f);await p.waitForTimeout(600);
chk('açınca opaklık korunur',await E(()=>__t.doc.nodes.find(n=>n.shape==='image').io)===0.3);
// resim olmayan seçimde alan gizli
await E(()=>{const n=__t.mkNode({shape:'rect',x:500,y:100,w:100,mh:60});__t.doc.nodes.push(n);__t.sel=[n.id];__t.render()});await p.waitForTimeout(100);
chk('dikdörtgende opaklık alanı yok',!(await p.isVisible('#fIo')));
// tablo hücresi resmi
await E(()=>{__t.sel=[];__t.addTableAt({r:2,c:2,hd:false},[900,300])});await p.waitForTimeout(200);
const tid=await E(()=>__t.doc.nodes.find(n=>n.shape==='table').id);
await E(tid=>{__t.sel=[tid];__t.render();__t.fit()},tid);await p.waitForTimeout(700);
const cxy=await E(tid=>{const e=__t.nodeEls.get(tid).querySelector('.tbc[data-r="0"][data-c="0"]').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]},tid);
await p.mouse.click(cxy[0],cxy[1]);await p.waitForTimeout(150);
chk('resimsiz hücrede alan yok',!(await p.isVisible('#fIo')));
const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('#fCimg')]);await fc.setFiles(jpg);await p.waitForTimeout(400);
chk('resimli hücrede alan var',await p.isVisible('#fIo'));
await p.locator('#fIo').fill('50');await p.waitForTimeout(100);
chk('hücre resmi opaklığı',await E(tid=>__t.doc.nodes.find(n=>n.id===tid).tb.s[0][0].io,tid)===0.5);
chk('hücre resmi ekranda',Math.abs(await E(tid=>+getComputedStyle(__t.nodeEls.get(tid).querySelector('.tbx img')).opacity,tid)-0.5)<0.01);
chk('hücre resmi SVG',(await E(()=>__t.svgString(false))).includes('slice"')||(await E(()=>__t.svgString(false))).match(/meet" opacity="0.5"/));
// kilitli resim
await E(()=>{const n=__t.doc.nodes.find(n=>n.shape==='image');n.lock=true;__t.sel=[n.id];__t.render()});await p.locator('#fIo').fill('80');await p.waitForTimeout(100);
chk('kilitli: sürgü geri döner',await E(()=>document.querySelector('#fIo').value)==='30');chk('kilitli resim değişmez',await E(()=>__t.doc.nodes.find(n=>n.shape==='image').io)===0.3);
await p.screenshot({path:'/tmp/op.png'});
console.log('hata',errs);await b.close();process.exit(bad||errs.length?1:0)})();
