// 2.13.0: grubu köşesinden orantılı boyutlandırma; boyutlandırınca yazı da ölçeklenir
const {chromium}=require('playwright');let bad=0;const ok=(c,m)=>{console.log((c?'  ok ':'FAIL ')+m);if(!c)bad++};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1700,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(700);await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const E=(f,a)=>p.evaluate(f,a);
// karışık bir grup: şekiller, semboller, cihaz, tablo, kutular arası ve serbest çizgiler
await E(()=>{const d=__t.doc;d.nodes=[];d.edges=[];const add=o=>{const n=__t.mkNode(o);d.nodes.push(n);return n};
 const A=add({id:'A',x:0,y:0,w:160,mh:60,shape:'round',text:'Kamera kontrol ünitesi uzun yazı',fs:16,sw:2}),B=add({id:'B',x:300,y:20,w:140,mh:60,shape:'para',text:'Router',fs:14,sw:1.5}),C=add({id:'C',x:120,y:160,w:150,mh:90,shape:'hexagon',text:'Altıgen',fs:15}),D=add({id:'D',x:320,y:160,w:120,mh:80,shape:'rect',text:'Dönük',fs:15,rot:90});
 for(const [s,x,y,id] of [['monitor',480,0,'M'],['el_mcb',640,0,'S'],['dv_ccu',480,190,'V']]){__t.addShapeAt(s,[0,0],false);const n=d.nodes[d.nodes.length-1];n.x=x;n.y=y;const o=n.id;n.id=id}
 const e=(a,s,b,t,o)=>{const q=Object.assign(__t.mkEdge(a,s,b,t),o);d.edges.push(q);return q};
 e('A','right','B','left',{style:'elbow',w:2});e('A','bottom','C','left',{style:'elbow',w:2.5});e('C','right','A','top',{style:'elbow',w:1.5});e('B','bottom','C','top',{style:'curve',w:2});e('B','right','V','s:left:0.3',{style:'manual',way:[[460,60],[460,250]],w:2});
 for(const [i,x,y] of [['p1',20,300],['p2',260,340]])add({id:i,shape:'pt',w:10,mh:10,h:10,fill:'none',sw:0,x:x-5,y:y-5});e('p1','auto','p2','auto',{style:'straight',w:3});
 add({id:'X',x:900,y:0,w:120,mh:50,shape:'rect',text:'Dışarıda',fs:16});e('B','top','X','top',{style:'elbow',w:2});
 const v=__t.view;v.x=80;v.y=120;v.z=.8;__t.sel=d.nodes.filter(n=>n.id!=='X').map(n=>n.id);__t.render()});
await p.keyboard.press('Control+g');await p.waitForTimeout(80);
ok(await E(()=>{const g=__t.doc.nodes.find(n=>n.id==='A').grp;return g&&['p1','p2','V','D'].every(i=>__t.doc.nodes.find(n=>n.id===i).grp===g)&&!__t.doc.nodes.find(n=>n.id==='X').grp}),'serbest çizgi uçları da gruba girdi');
const H=async()=>{const r=await p.locator('.grz').boundingBox();return [r.x+r.width/2,r.y+r.height/2]};
ok(await p.locator('.grz').count()===1,'grupta tek boyutlandırma köşesi');
const shot=()=>E(()=>{const o={};for(const n of __t.doc.nodes)o[n.id]={x:n.x,y:n.y,w:n.w,h:n.h,fs:n.fs,sw:n.sw,ln:n.text&&n.shape!=='pt'?__t.wrapLines?__t.wrapLines(n).length:0:0};const e=[...document.querySelectorAll('#world .edge .ln')].map(x=>x.getAttribute('d'));return {o,e,ew:__t.doc.edges.map(e=>e.w)}});
const nums=d=>d.match(/-?\d+(\.\d+)?/g).map(Number);
const cmp=(s0,s1,k,nm)=>{const O=['A','B','C','D','M','S','V'];const x0=s0.box[0],y0=s0.box[1],X=v=>x0+(v-x0)*k,Y=v=>y0+(v-y0)*k;let dm=0,wh='',fm=0,lm=0;
 for(const i of O){const a=s0.o[i],c=s1.o[i];for(const [q,v] of [['x',X(a.x)],['y',Y(a.y)],['w',a.w*k],['h',a.h*k]]){const f=Math.abs(c[q]-v);if(f>dm&&!(i==='D'&&(q==='y')&&f<1)){dm=f;wh=i+'.'+q}}fm=Math.max(fm,Math.abs(c.fs/a.fs-k)/k);if(a.ln!==c.ln)lm++}
 ok(dm<1.2,nm+': konum ve ebat orantılı (en büyük sapma '+dm.toFixed(2)+' px '+wh+')');ok(fm<.02,nm+': yazı aynı oranda (sapma %'+(fm*100).toFixed(2)+')');ok(lm===0,nm+': satır düzeni aynı');
 let em=0,bad2=0;s0.e.slice(0,6).forEach((d,i)=>{const L=d.replace(/[^A-Z]/g,''),M=s1.e[i].replace(/[^A-Z]/g,'');if(L!==M){bad2++;return}});ok(!bad2,nm+': çizgilerin biçimi aynı');
 // yalnız M/L/C komutlu yollar nokta nokta karşılaştırılır
 s0.e.slice(0,6).forEach((d,i)=>{if(/[AHVQ]/.test(d))return;const a=nums(d),c=nums(s1.e[i]);a.forEach((v,j)=>em=Math.max(em,Math.abs((j%2?Y(v):X(v))-c[j])))});ok(em<2.5,nm+': çizgi noktaları orantılı (sapma '+em.toFixed(2)+' px)');
 ok(s1.ew.slice(0,6).every((w,i)=>Math.abs(w/s0.ew[i]-k)<.03),nm+': çizgi kalınlığı orantılı')};
const s0=await shot();s0.box=await E(()=>{let x=1e9,y=1e9;for(const n of __t.doc.nodes){if(n.id==='X')continue;const q=n.shape==='pt'?{x:n.x+5,y:n.y+5}:n.rot===90?{x:n.x+n.w/2-n.h/2,y:n.y+n.h/2-n.w/2}:n;x=Math.min(x,q.x);y=Math.min(y,q.y)}return [x,y]});
await p.screenshot({path:'t350/a.png'});
const drag=async(f,mods)=>{const h=await H(),o=await E(b=>{const v=__t.view,r=document.querySelector('#vp').getBoundingClientRect();return [b[0]*v.z+v.x+r.x,b[1]*v.z+v.y+r.y]},s0.box);const t=[o[0]+(h[0]-o[0])*f,o[1]+(h[1]-o[1])*f];await p.mouse.move(...h);await p.mouse.down();await p.mouse.move((h[0]+t[0])/2,(h[1]+t[1])/2,{steps:4});await p.mouse.move(...t,{steps:4});if(mods==='pic')await p.screenshot({path:'t350/b.png'});await p.mouse.up();await p.waitForTimeout(60)};
await drag(1.4,'pic');let s1=await shot(),k=s1.o.A.w/s0.o.A.w;ok(k>1.3&&k<1.5,'büyütüldü ×'+k.toFixed(3));cmp(s0,s1,k,'büyütme');
ok(JSON.stringify(s1.o.X)===JSON.stringify(s0.o.X),'grup dışındaki kutu değişmedi');
await p.keyboard.press('Control+z');let sz=await shot();ok(JSON.stringify(sz.o)===JSON.stringify(s0.o),'tek adımda geri alındı');const reg=()=>E(()=>{__t.sel=__t.doc.nodes.filter(n=>n.grp).map(n=>n.id);__t.render()});await reg();
await drag(.45);s1=await shot();k=s1.o.A.w/s0.o.A.w;ok(k<.55,'küçültüldü ×'+k.toFixed(3));cmp(s0,s1,k,'küçültme');await p.screenshot({path:'t350/c.png'});
await drag(1/k*1);s1=await shot();k=s1.o.A.w/s0.o.A.w;cmp(s0,s1,k,'küçültüp geri büyütme ×'+k.toFixed(2));
// kaydet-aç
const t=await E(()=>__t.projText()),q0=await shot();await p.setInputFiles('#fileIn',{name:'x.wdf',mimeType:'application/json',buffer:Buffer.from(t)});await p.waitForTimeout(400);const q1=await shot();ok(['A','C','M','S','V'].every(i=>Math.abs(q0.o[i].h-q1.o[i].h)<.6&&q0.o[i].fs===q1.o[i].fs)&&q0.e.join()===q1.e.join(),'kaydedip açınca aynı');
// kilitli öğe
await E(()=>{const n=__t.doc.nodes.find(n=>n.id==='B');n.lock=true;__t.sel=['A'];__t.render()});await E(()=>{__t.sel=__t.doc.nodes.filter(n=>n.grp).map(n=>n.id);__t.render()});ok(await p.locator('.grz').count()===0,'kilitli öğe varken köşe çıkmaz');await E(()=>{delete __t.doc.nodes.find(n=>n.id==='B').lock;__t.sel=[];__t.render()});
// gruptaki serbest çizgiye tık: önce grup
await p.waitForTimeout(200);const lp=await E(()=>{const f=i=>{const n=__t.doc.nodes.find(n=>n.id===i);return [n.x+5,n.y+5]},a=f('p1'),b=f('p2'),v=__t.view,r=document.querySelector('#vp').getBoundingClientRect();return [(a[0]+b[0])/2*v.z+v.x+r.x,(a[1]+b[1])/2*v.z+v.y+r.y]});await p.mouse.click(...lp);ok(await E(()=>__t.sel.length)>5,'gruptaki çizgiye tık grubu seçer');await p.waitForTimeout(600);await p.mouse.click(...lp);ok(await E(()=>__t.sel.length)===0&&await p.locator('.edge.sel').count()===1,'ikinci tık çizgiyi seçer');
const pre=await shot();await p.keyboard.press('Escape');await p.mouse.move(...lp);await p.mouse.down();await p.mouse.move(lp[0]+50,lp[1]+30,{steps:4});await p.mouse.up();const po=await shot();ok(Math.abs((po.o.p1.x-pre.o.p1.x)-(po.o.A.x-pre.o.A.x))<.05&&po.o.A.x!==pre.o.A.x,'gruptaki çizgi grupla birlikte taşınır');
// ---- tek kutu: yazı birlikte ölçeklenir
const one=async(o,dx,dy,key)=>{await E(o=>{const d=__t.doc;d.nodes=[];d.edges=[];d.nodes.push(__t.mkNode({id:'K',x:0,y:0,w:200,mh:80,shape:'rect',text:'Yayın',fs:20,...o}));const v=__t.view;v.x=300;v.y=200;v.z=1;__t.sel=['K'];__t.render()},o);const r=await p.locator('.node.sel .rz').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;if(key)await p.keyboard.down(key);await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:6});await p.mouse.up();if(key)await p.keyboard.up(key);return E(()=>{const n=__t.doc.nodes[0];return {w:n.w,h:n.h,fs:n.fs,pk:n.pk}})};
let r=await one({},200,80);ok(r.w===400&&r.h===160&&r.fs===40,'kutu 2 kat: yazı 20 → '+r.fs);
r=await one({},-100,-40);ok(r.w===100&&r.h===40&&r.fs===10,'kutu yarım: yazı 20 → '+r.fs);
r=await one({},200,0);ok(r.w===400&&r.fs===20,'yalnız genişletince yazı aynı '+r.fs);
r=await one({},200,80,'Alt');ok(r.w===400&&r.h===160&&r.fs===20,'Alt: yazı aynı kalır');
r=await one({},200,10,'Shift');ok(Math.abs(r.w/r.h-2.5)<.03&&Math.abs(r.fs/20-r.w/200)<.01,'Shift: oran korunur '+JSON.stringify(r));
r=await one({text:'Uzun bir yazı birkaç satıra bölünür ve kutuyu doldurur, sonra küçültülür',mh:40},-80,-60);const u=await E(()=>__t.doc.nodes[0]);ok(r.h<=u.mh+1.5||r.fs<20,'küçültünce yazı taşmaz '+JSON.stringify(r));
await p.keyboard.press('Control+z');ok(await E(()=>__t.doc.nodes[0].fs===20&&__t.doc.nodes[0].w===200&&__t.doc.nodes[0].pk===undefined),'geri alınır');
// sembol yazısı ve tablo
await E(()=>{const d=__t.doc;d.nodes=[];__t.addShapeAt('bc_ptz',[0,0],false);const n=d.nodes[0];n.x=0;n.y=0;const v=__t.view;v.x=300;v.y=200;v.z=1;__t.sel=[n.id];__t.render()});
{const a=await E(()=>({w:__t.doc.nodes[0].w,fs:__t.doc.nodes[0].fs})),q=await p.locator('.node.sel .rz').boundingBox();await p.mouse.move(q.x+6,q.y+6);await p.mouse.down();await p.mouse.move(q.x+6+a.w,q.y+6+20,{steps:5});await p.mouse.up();const c=await E(()=>({w:__t.doc.nodes[0].w,fs:__t.doc.nodes[0].fs}));ok(Math.abs(c.fs/a.fs-c.w/a.w)<.01&&c.w>a.w*1.8,'sembol adı sembolle birlikte büyür '+a.fs+' → '+c.fs)}
// bütün semboller: grupta ebat oranı
const vio=await E(()=>{const out=[];for(const s of Object.keys(__t.SYMDEF)){const D=__t.SYMDEF[s],n=__t.mkNode({...D,shape:s});try{const h=__t.symH(n),m=__t.symH({...n,w:n.w*2,mh:n.mh*2,fs:n.fs*2,dk:2,pk:2});if(h>0&&Math.abs(m/h-2)>.03)out.push(s+' '+(m/h).toFixed(2))}catch(e){out.push(s+' '+e.message)}}return out});ok(!vio.length,'bütün semboller ('+await E(()=>Object.keys(__t.SYMDEF).length)+') orantılı ölçeklenir '+vio.slice(0,9));
ok(!errs.length,'hata yok '+errs.slice(0,3));console.log(bad?'HATA '+bad:'HEPSİ GEÇTİ');await b.close();process.exit(bad?1:0)})();
