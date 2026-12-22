// 2.11.0: kalabalık tablo hızlandırması (görüntü birebir aynı kalmalı) + Shift + tekerlek
const {chromium}=require('playwright');
let bad=0;const ok=(c,m)=>{console.log((c?'  ok ':'FAIL ')+m);if(!c)bad++};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|net::/.test(m.text()))errs.push(m.text())});
await p.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(700);await p.click('[data-cat="blank"]');await p.waitForTimeout(300);
const frame=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
// küçük tablo: eski düzen
await p.evaluate(()=>{const d=__t.doc;d.nodes=[];d.edges=[];for(let i=0;i<20;i++)d.nodes.push(__t.mkNode({x:i*200,y:0,shape:'round',text:'k'+i,w:140}));__t.render()});
ok(await p.evaluate(()=>!document.querySelector('#vp').classList.contains('hv')&&!document.querySelector('.cull')),'az öğeli tabloda ayıklama yok');
// büyük tablo: karışık öğeler
await p.evaluate(()=>{const d=__t.doc,S=['round','rect','diamond','text','pill','router','el_mcb','ellipse'];d.nodes=[];d.edges=[];
 for(let i=0;i<900;i++)d.nodes.push(__t.mkNode({x:(i%30)*230,y:Math.floor(i/30)*150,shape:S[i%8],text:i%5?'öğe '+i:'uzun bir yazı ki iki satıra insin '+i,w:140,fs:14,...(i%17===0?{rot:90}:{})}));
 const N=d.nodes;for(let i=0;i<899;i+=2){const e=__t.mkEdge(N[i].id,i%3?'right':'bottom',N[(i*7+31)%900].id,i%4?'left':'top');e.style=['elbow','straight','curve'][i%5===4?2:i%2?1:(i/2)%2];d.edges.push(e)}
 const v=__t.view;v.x=0;v.y=0;v.z=1;__t.render()});
const cul=()=>p.evaluate(()=>{const v=__t.view,W=vpW=document.querySelector('#vp').clientWidth,H=document.querySelector('#vp').clientHeight;let hiddenIn=0,shownFar=0,c=0;
 for(const n of __t.doc.nodes){const el=__t.nodeEls.get(n.id),x=n.x*v.z+v.x,y=n.y*v.z+v.y,w=n.w*v.z,h=n.h*v.z,vis=x+w>-60*v.z&&x<W+60*v.z&&y+h>-60*v.z&&y<H+60*v.z,cu=el.classList.contains('cull');if(cu)c++;if(vis&&cu)hiddenIn++;if(!cu&&(x>W*2.2||y>H*2.2))shownFar++}return {hiddenIn,shownFar,c}});
let q=await cul();ok(q.c>500&&!q.hiddenIn&&!q.shownFar,'ekran dışındakiler ayıklandı, görünen hiçbir öğe gizlenmedi '+JSON.stringify(q));
await p.mouse.move(700,500);
let worst=0;for(let i=0;i<30;i++){await p.mouse.wheel(i%3?160:0,i%2?210:0);await frame();worst=Math.max(worst,(await cul()).hiddenIn)}ok(worst===0,'kaydırırken görünen öğe hiç eksik kalmadı');
await p.keyboard.down('Control');for(let i=0;i<14;i++){await p.mouse.wheel(0,i<9?120:-160);await frame();worst=Math.max(worst,(await cul()).hiddenIn)}await p.keyboard.up('Control');ok(worst===0,'yakınlaşıp uzaklaşırken görünen öğe hiç eksik kalmadı');
await p.evaluate(()=>__t.fit());q=await cul();ok(q.c===0,'tümünü sığdırınca hepsi görünür');
// yükseklikler: ekran dışı öğe de doğru ölçülür
const hs=()=>p.evaluate(()=>__t.doc.nodes.map(n=>n.h).join());
const h0=await hs();await p.evaluate(()=>{const v=__t.view;v.x=-4000;v.y=-3000;v.z=1;__t.render();for(const n of __t.doc.nodes)__t.nodeEls.get(n.id).__k=null;__t.render()});ok(h0===await hs(),'gizli öğelerin yüksekliği bozulmadı');
// sürükleme: kısmi çizim = tam çizim
const dump=()=>p.evaluate(()=>[...document.querySelectorAll('#world .edge')].map(e=>e.outerHTML).join('\n')+'||'+__t.doc.nodes.map(n=>{const s=__t.nodeEls.get(n.id);return s.style.left+s.style.top+s.className.replace(/ cull/,'')}).join());
await p.evaluate(()=>{const v=__t.view;v.x=-600;v.y=-450;v.z=1;__t.render()});
const at=i=>p.evaluate(i=>{const n=__t.doc.nodes[i],r=__t.nodeEls.get(n.id).getBoundingClientRect();return [r.x+12,r.y+6,r.x+r.width/2,r.y+r.height/2,r.right]},i);
const k=await at(155);await p.mouse.move(k[2],k[3]);await p.mouse.down();for(let i=1;i<=12;i++)await p.mouse.move(k[2]+i*9,k[3]+i*5);await frame();
const part=await dump();await p.evaluate(()=>{});const full=await p.evaluate(()=>{const x=new Set();return 1});
await p.mouse.up();await frame();const after=await dump();
const norm=s=>s.replace(/ (sel|solo|magnet|editing)\b/g,'');ok(norm(part)===norm(after),'sürüklerken çizilen = bırakınca çizilen (900 öğe, 450 çizgi)');
await p.evaluate(()=>{for(const n of __t.doc.nodes)__t.nodeEls.get(n.id).__k=null;const s=document.querySelector('#edges');s.__a=null;document.querySelectorAll('svg.lye').forEach(x=>x.__a=null);__t.render()});ok(after===await dump(),'saklanan çizimle sıfırdan çizim aynı');
const moved=await p.evaluate(()=>[__t.doc.nodes[155].x,__t.doc.nodes[155].y]);ok(moved[0]!==(155%30)*230,'öğe taşındı '+moved);
await p.keyboard.press('Escape');await p.keyboard.press('Control+z');ok(await p.evaluate(()=>__t.doc.nodes[155].x===(155%30)*230),'geri alındı');
// atlama önbelleği
ok(await p.evaluate(()=>{const a=JSON.stringify([...__t.computeHops()]);const o=__t.proj.opts=__t.proj.opts||{};o.hopRule='v';__t.computeHops();o.hopRule='later';const b=JSON.stringify([...__t.computeHops()]);return a===b&&a.length>50}),'çizgi atlamaları önbellekle ve onsuz aynı');
// bağlantı noktaları üzerine gelince çıkar ve bağlar
const a=await at(156),d=await at(157);await p.keyboard.press('Escape');await p.mouse.move(a[2],a[3]);await p.waitForTimeout(60);
const port=await p.evaluate(()=>{const el=__t.nodeEls.get(__t.doc.nodes[156].id).querySelector('.port[data-side=right]'),r=el.getBoundingClientRect();return [getComputedStyle(el).display,getComputedStyle(el).opacity,r.x+r.width/2,r.y+r.height/2]});
ok(port[0]==='block'&&+port[1]===1,'üzerine gelince bağlantı noktası görünür');
const ne=await p.evaluate(()=>__t.doc.edges.length);await p.mouse.move(port[2]-1,port[3]);await p.mouse.down();await p.mouse.move(d[0]-10,d[3],{steps:6});await p.mouse.move(d[2]-60,d[3],{steps:4});await p.mouse.up();
ok(await p.evaluate(()=>__t.doc.edges.length)===ne+1,'bağlantı noktasından çizgi çekildi');await p.keyboard.press('Escape');
// yazı düzenleme ve büyüme
await p.mouse.dblclick(a[2],a[3]);await p.keyboard.press('Control+a');await p.keyboard.type('uzun yazı uzun yazı uzun yazı uzun yazı uzun yazı uzun yazı uzun yazı');const he=await p.evaluate(()=>__t.doc.nodes[156].h);await p.keyboard.press('Escape');await p.keyboard.press('Escape');
ok(he>60&&await p.evaluate(()=>__t.nodeEls.get(__t.doc.nodes[156].id).children[1].textContent.startsWith('uzun yazı')),'kalabalık tabloda yazı düzenlenir, kutu büyür h='+he);
// renk değişimi hemen görünür
ok(await p.evaluate(()=>{const n=__t.doc.nodes[160];n.fill='#ff0000';__t.render();return __t.nodeEls.get(n.id).querySelector('.f').getAttribute('fill')==='#ff0000'}),'biçim değişikliği hemen çizilir');
// Shift + tekerlek
const vw=()=>p.evaluate(()=>[__t.view.x,__t.view.y]);const v0=await vw();await p.keyboard.down('Shift');await p.mouse.wheel(0,100);await p.keyboard.up('Shift');await frame();const v1=await vw();ok(v1[0]===v0[0]-100&&v1[1]===v0[1],'Shift + tekerlek yatay kaydırır '+v0+' → '+v1);
await p.keyboard.down('Shift');await p.mouse.wheel(-70,0);await p.keyboard.up('Shift');await frame();const v2=await vw();ok(v2[0]===v1[0]+70&&v2[1]===v1[1],'ekseni sistem çevirdiyse iki kez sayılmaz');
await p.mouse.wheel(0,100);await frame();const v3=await vw();ok(v3[0]===v2[0]&&v3[1]===v2[1]-100,'Shift olmadan dikey');
ok(!errs.length,'hata yok '+errs.slice(0,3));
console.log(bad?'HATA '+bad:'HEPSİ GEÇTİ');await b.close();process.exit(bad?1:0)})();
