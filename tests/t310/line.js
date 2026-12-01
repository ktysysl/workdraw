// 2.9.1: elle çizgi imleci izler; yalnız noktaya / şeklin kenarına / içine tıklayınca bağlanır
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);await p.click('[data-cat="blank"]');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
let bad=0;const chk=(k,ok,info)=>{console.log(ok?'GEÇTİ':'KALDI',k,ok?'':(info===undefined?'':JSON.stringify(info)));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);
const reset=async()=>{await E(()=>{const t=__t,d=t.doc;d.nodes.length=0;d.edges.length=0;d.nodes.push(t.mkNode({id:'A',shape:'rect',x:100,y:100,w:160,mh:80,text:'A'}),t.mkNode({id:'B',shape:'rect',x:600,y:100,w:160,mh:80,text:'B'}),t.mkNode({id:'C',shape:'rect',x:100,y:500,w:160,mh:80,text:'C'}),t.mkNode({id:'D',shape:'rect',x:600,y:500,w:160,mh:80,text:'D'}));t.sel=[];t.render();t.fit()});await p.waitForTimeout(300)};
const S=(x,y)=>E(([x,y])=>{const v=__t.view,r=document.querySelector('#vp').getBoundingClientRect();return [r.x+v.x+x*v.z,r.y+v.y+y*v.z]},[x,y]);
const z=()=>E(()=>__t.view.z);
const ring=()=>E(()=>{const o=document.querySelector('#ov')||document;return [...document.querySelectorAll('svg circle')].some(c=>c.getAttribute('fill')==='none'&&c.getAttribute('stroke')==='var(--accent)')});
const lastPathEnd=()=>E(()=>{const ps=[...document.querySelectorAll('svg path')].filter(x=>x.getAttribute('stroke')==='var(--accent)');const d=ps.length?ps[ps.length-1].getAttribute('d'):'';const m=d.match(/(-?[\d.]+)[ ,](-?[\d.]+)\s*$/);return m?[+m[1],+m[2]]:null});
await reset();
const lineOn=async()=>{if(!await E(()=>document.querySelector('#vp').classList.contains('linemode'))){await p.keyboard.press('l');await p.waitForTimeout(100)}};
await lineOn();
chk('çizgi aracı açık',await E(()=>document.querySelector('#vp').classList.contains('linemode')));
// 1) tıkla-tıkla: boş alandan başla, B nin 30 px solunda dolaş → yapışmaz, önizleme imleci izler
let [x,y]=await S(350,300);await p.mouse.click(x,y);await p.waitForTimeout(150);
const Z=await z();
[x,y]=await S(600-30/Z,300);await p.mouse.move(x,y,{steps:4});await p.waitForTimeout(100);
chk('kenara 30 px uzakta: hedef halkası yok',!(await ring()));
const pe=await lastPathEnd();chk('önizleme imleci izliyor',pe&&Math.abs(pe[0]-(600-30/Z))<2,pe);
await p.mouse.click(x,y);await p.waitForTimeout(150);
chk('uzaktan tıklayınca bağlanmaz, köşe eklenir',await E(()=>__t.doc.edges.length)===0);
// B nin sol kenarına gel (4 px dışarıda): halka çıkar, tıklayınca bağlanır
[x,y]=await S(600-4/Z,140);await p.mouse.move(x,y,{steps:4});await p.waitForTimeout(100);
chk('kenarda hedef halkası',await ring());
const pe2=await lastPathEnd();chk('kenarda da önizleme imleçte (zıplamaz)',pe2&&Math.abs(pe2[1]-140)<2||pe2&&Math.abs(pe2[0]-(600-4/Z))<2,pe2);
await p.mouse.click(x,y);await p.waitForTimeout(200);
chk('kenara tıklayınca B ye bağlandı',await E(()=>__t.doc.edges.some(e=>e.b==='B'||e.a==='B')));
// 2) sürükleyerek: C nin 25 px sağında bırak → serbest uç
await p.waitForTimeout(500);
[x,y]=await S(430,450);await p.mouse.move(x,y);await p.mouse.down();
const [x2,y2]=await S(260+25/Z,540);await p.mouse.move(x2,y2,{steps:8});await p.waitForTimeout(80);
chk('sürüklerken uzakta halka yok',!(await ring()));
await p.mouse.up();await p.waitForTimeout(200);
chk('25 px uzakta bırakınca C ye bağlanmaz',!(await E(()=>__t.doc.edges.some(e=>e.a==='C'||e.b==='C'))));
// sürükle, D nin içine bırak → bağlanmaz (şeklin içi hedef değil)
await p.waitForTimeout(500);
[x,y]=await S(430,560);await p.mouse.move(x,y);await p.mouse.down();
const [x3,y3]=await S(680,540);await p.mouse.move(x3,y3,{steps:8});await p.waitForTimeout(80);
chk('şeklin ortasında halka yok',!(await ring()));
await p.mouse.up();await p.waitForTimeout(200);
chk('içine bırakınca D ye bağlanmaz',!(await E(()=>__t.doc.edges.some(e=>e.a==='D'||e.b==='D'))));
// D nin üst kenarına bırak → bağlanır
await p.waitForTimeout(500);
[x,y]=await S(450,440);await p.mouse.move(x,y);await p.mouse.down();
const [x7,y7]=await S(650,500+3/Z);await p.mouse.move(x7,y7,{steps:8});await p.waitForTimeout(80);
chk('kenarda halka',await ring());
await p.mouse.up();await p.waitForTimeout(200);
chk('kenara bırakınca D ye bağlandı',await E(()=>__t.doc.edges.some(e=>e.a==='D'||e.b==='D')));
// 3) başlangıç: A nın 15 px altından başla → A dan değil, serbest noktadan başlar
await p.waitForTimeout(500);
const ne=await E(()=>__t.doc.edges.length);
[x,y]=await S(180,180+15/Z);await p.mouse.move(x,y);await p.mouse.down();const [x4,y4]=await S(180,400);await p.mouse.move(x4,y4,{steps:8});await p.mouse.up();await p.waitForTimeout(200);
chk('yakından başlayınca A ya bağlanmaz',await E(()=>__t.doc.edges.length)===ne+1&&!(await E(()=>__t.doc.edges.some(e=>e.a==='A'||e.b==='A'))));
// A nın kenarından başla → A dan başlar
await p.waitForTimeout(500);
[x,y]=await S(180,180+3/Z);await p.mouse.move(x,y);await p.mouse.down();const [x5,y5]=await S(180,420);await p.mouse.move(x5,y5,{steps:8});await p.mouse.up();await p.waitForTimeout(200);
chk('kenardan başlayınca A dan çıkar',await E(()=>__t.doc.edges.some(e=>e.a==='A'||e.b==='A')));
// 4) serbest noktaya (pt) tıklayınca bağlanır
await p.waitForTimeout(500);
const pt=await E(()=>{const n=__t.doc.nodes.find(n=>n.shape==='pt');const v=n;return [v.x+v.w/2,v.y+v.h/2,n.id]});
[x,y]=await S(1000,300);await p.mouse.click(x,y);await p.waitForTimeout(150);
const [x6,y6]=await S(pt[0]+3/Z,pt[1]);await p.mouse.move(x6,y6,{steps:6});await p.waitForTimeout(80);await p.mouse.click(x6,y6);await p.waitForTimeout(200);
chk('noktaya tıklayınca bağlandı',await E(id=>__t.doc.edges.filter(e=>e.a===id||e.b===id).length>=2,pt[2]));
await p.keyboard.press('Escape');await p.keyboard.press('Escape');
// 5) videodaki durum: büyük çerçevenin içinde dirsek koymak çerçeveye bağlamaz
await E(()=>{const t=__t,d=t.doc;d.nodes.length=0;d.edges.length=0;d.nodes.push(t.mkNode({id:'F',shape:'rect',x:0,y:0,w:1000,mh:700,text:'',sw:3}),t.mkNode({id:'K',shape:'round',x:100,y:560,w:160,mh:80,text:'K'}),t.mkNode({id:'H',shape:'rect',x:600,y:100,w:200,mh:80,text:'H'}));t.sel=[];t.render();t.fit()});await p.waitForTimeout(300);
await lineOn();const Z2=await z();
[x,y]=await S(180,560);await p.mouse.click(x,y);await p.waitForTimeout(200);   // K nın üst kenarından başla
[x,y]=await S(180,300);await p.mouse.move(x,y,{steps:5});await p.waitForTimeout(80);
chk('çerçevenin içinde halka yok',!(await ring()));
await p.mouse.click(x,y);await p.waitForTimeout(200);   // dirsek
chk('dirsek çerçeveye bağlanmadı',await E(()=>__t.doc.edges.length)===0);
[x,y]=await S(600-3/Z2,300);await p.mouse.move(x,y,{steps:5});await p.waitForTimeout(80);
[x,y]=await S(600-3/Z2,140);await p.mouse.move(x,y,{steps:5});await p.waitForTimeout(80);
await p.mouse.click(x,y);await p.waitForTimeout(200);
chk('H nin kenarına tıklayınca K→H bağlandı',await E(()=>__t.doc.edges.some(e=>(e.a==='K'&&e.b==='H')||(e.a==='H'&&e.b==='K'))),await E(()=>__t.doc.edges.map(e=>e.a+'>'+e.b)));
console.log('hata',errs);await b.close();process.exit(bad||errs.length?1:0)})();
