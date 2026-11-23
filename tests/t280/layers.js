// 2.7.1: katman düzeltmeleri — sıralama, çizgilerin katman sırası, serbest çizgi taşıma, yapıştırma, dışa aktarma
const {chromium}=require('playwright');const fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
let bad=0;const chk=(k,ok,info)=>{console.log(ok?'GEÇTİ':'KALDI',k,ok?'':(info===undefined?'':JSON.stringify(info)));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);
const order=()=>E(()=>__t.doc.nodes.map(n=>n.id).join(','));
const domFront=()=>E(()=>[...document.querySelectorAll('#nodes .node')].map(e=>e.dataset.id).join(','));
// ---- 1) bir adım öne/arkaya: katman farkında
await E(()=>{const t=__t,d=t.doc;d.layers=[{id:'L0',name:'Çizim'},{id:'L1',name:'Üst'}];d.lyA='L0';
 const mk=(id,x,y,ly,fill)=>t.mkNode({id,shape:'rect',x,y,w:200,mh:120,text:id,fill,ly});
 d.nodes.push(mk('A',100,100,'L0','#ff0000'),mk('B',900,100,'L1','#00ff00'),mk('C',180,150,'L0','#0000ff'),mk('D',600,100,'L0','#ffff00'));t.render();t.fit()});
chk('başlangıç sırası A altta C üstte',(await domFront()).startsWith('A,C'),await domFront());
await E(()=>{__t.sel=['A'];__t.render()});await p.keyboard.press('Control+]');await p.waitForTimeout(80);
chk('tek Ctrl+] ile A, C nin önüne geçer',(await domFront()).startsWith('C,A'),await domFront());
await p.keyboard.press('Control+]');await p.waitForTimeout(80);
chk('çakışan öğe yoksa sıra değişmez',(await domFront()).startsWith('C,A'),await domFront());
chk('toast "Zaten en önde"',(await E(()=>document.body.innerText)).includes('Zaten en önde'));
await p.keyboard.press('Control+[');await p.waitForTimeout(80);
chk('Ctrl+[ ile A tekrar C nin arkasına',(await domFront()).startsWith('A,C'),await domFront());
await E(()=>__t.undo());chk('geri al',(await domFront()).startsWith('C,A'),await domFront());
// arka planda (Altlık) katmanı: adım öne getirme arka düzlemde kalır
await E(()=>{const t=__t,d=t.doc;d.layers.unshift({id:'LB',name:'Altlık',back:true,op:.4});
 d.nodes.push(t.mkNode({id:'P',shape:'rect',x:100,y:420,w:300,mh:200,text:'P',ly:'LB'}),t.mkNode({id:'Q',shape:'rect',x:160,y:470,w:300,mh:200,text:'Q',ly:'LB'}));t.render()});
await E(()=>{__t.sel=['P'];__t.render()});await p.keyboard.press('Control+]');await p.waitForTimeout(80);
chk('altlık: P, Q nun önüne (arka düzlemde)',(await E(()=>[...document.querySelectorAll('#nodesBack .node')].map(e=>e.dataset.id).join(',')))==='Q,P');
chk('altlık katmanı opaklık sarmalayıcısı korunur',await E(()=>!!document.querySelector('#nodesBack .lyw .node[data-id="P"]')));
// ---- 2) çizgi katman sırası
await E(()=>{const t=__t,d=t.doc;
 // L1 (üst) katmanında A nın üstünden geçen serbest çizgi; L0 da B nin üstünden geçen serbest çizgi
 const pt=(x,y,ly)=>{const n=t.mkNode({shape:'pt',w:10,mh:10,h:10,fill:'none',sw:0,x:x-5,y:y-5,ly});d.nodes.push(n);return n.id};
 d.edges.push(t.mkEdge(pt(50,190,'L1'),'auto',pt(450,190,'L1'),'auto',{id:'EU',style:'straight',arrow:false,dir:'none',w:8,color:'#000000'}));
 d.edges.push(t.mkEdge(pt(850,170,'L0'),'auto',pt(1150,170,'L0'),'auto',{id:'EL',style:'straight',arrow:false,dir:'none',w:8,color:'#000000'}));
 d.edges[d.edges.length-2].id='EU';d.edges[d.edges.length-1].id='EL';__t.sel=[];t.render();t.fit()});
const hitAt=async(wx,wy)=>E(([x,y])=>{const v=__t.view,r=document.querySelector('#vp').getBoundingClientRect();const el=document.elementFromPoint(r.x+v.x+x*v.z,r.y+v.y+y*v.z);const eg=el&&el.closest('.edge'),nd=el&&el.closest('.node');return eg?'E:'+eg.dataset.eid:nd?'N:'+nd.dataset.id:'?'},[wx,wy]);
chk('üst katmandaki çizgi alt katmandaki şeklin ÜSTÜNDE',(await hitAt(230,190))==='E:EU',await hitAt(230,190));
chk('alt katmandaki çizgi üst katmandaki şeklin ALTINDA',(await hitAt(1000,170))==='N:B',await hitAt(1000,170));
chk('çizgiler katman svg lerinde',await E(()=>document.querySelectorAll('#nodes > svg.lye').length)===3);
// seçim: üstteki çizgiye tıkla
const sc=await E(()=>{const v=__t.view,r=document.querySelector('#vp').getBoundingClientRect();return [r.x+v.x+230*v.z,r.y+v.y+190*v.z]});
await p.mouse.click(sc[0],sc[1]);await p.waitForTimeout(100);chk('üstteki çizgiye tıklayınca seçilir',await E(()=>__t.selEdge)==='EU',await E(()=>__t.selEdge));
chk('seçili çizgi vurgusu',await E(()=>!!document.querySelector('#world .edge.sel')));
await p.keyboard.press('Escape');
// PNG: çizginin rengi A nın üstünde siyah olmalı
const px=await E(async()=>{const {c,b}=await __t.toCanvas(1,'#ffffff');const ctx=c.getContext('2d');const g=(x,y)=>[...ctx.getImageData(Math.round(x-b.x),Math.round(y-b.y),1,1).data].slice(0,3);return {up:g(230,190),low:g(1000,170)}});
chk('PNG: üst katman çizgisi şeklin üstünde (siyah)',px.up.every(v=>v<60),px);
chk('PNG: alt katman çizgisi şeklin altında (yeşil)',px.low[1]>200&&px.low[0]<60,px);
const svg=await E(()=>__t.svgString(false));
const iA=svg.indexOf('>A<'),iEU=svg.indexOf('d="M50 190'),iB=svg.indexOf('>B<'),iEL=svg.indexOf('d="M850 170');
chk('SVG: üst çizgi A dan sonra, alt çizgi B den önce',iA>0&&iEU>iA&&iEL>0&&iEL<iB,{iA,iEU,iB,iEL});
// ---- 3) serbest çizgiyi katmana taşı: uçları da gider
await E(()=>{__t.sel=[]});await p.mouse.click(sc[0],sc[1]);await p.waitForTimeout(80);
await E(()=>__t.lyMoveSel('L0',true));
chk('çizgi ve uç noktaları L0 a taşındı',await E(()=>{const e=__t.doc.edges.find(e=>e.id==='EU');return e.ly==='L0'&&__t.lyOf(__t.doc.nodes.find(n=>n.id===e.a)).id==='L0'&&__t.lyOf(__t.doc.nodes.find(n=>n.id===e.b)).id==='L0'}));
await E(()=>__t.lyMoveSel('L1',true));
await E(()=>__t.lySet('L0','vis',false));
chk('eski katman gizlenince taşınan çizgi görünür kalır',await E(()=>!!document.querySelector('#world .edge[data-eid="EU"]')));
await E(()=>__t.lySet('L0','vis',undefined));await E(()=>__t.lySet('L1','vis',false));
chk('yeni katman gizlenince çizgi gizlenir',await E(()=>!document.querySelector('#world .edge[data-eid="EU"]')));
await E(()=>__t.lySet('L1','vis',undefined));
chk('katman sayısı serbest çizgiyi sayar (L1: B + çizgi)',await E(()=>__t.lyCount('L1'))===2,await E(()=>__t.lyCount('L1')));
// katmandakileri seç → yeni katmana taşı → çizgi de gider
await E(()=>{const t=__t;window.__ln=t.lyNew('Yeni');t.doc.lyA='L0';t.render()});
await E(()=>{__t.sel=[];__t.render()});
await E(()=>{const r=document.querySelector('#lyP');if(r.hidden)document.querySelector('#bLayers').click()});await p.waitForTimeout(100);
const more=await E(()=>{const b=document.querySelector('#lyP [data-ly="L1"] [data-a="more"]').getBoundingClientRect();return [b.x+5,b.y+5]});await p.mouse.click(more[0],more[1]);await p.waitForTimeout(100);
await p.click('#ctx >> text=Bu katmandakileri seç');await p.waitForTimeout(80);
chk('katmandakileri seç: çizgi uçları dahil',await E(()=>{const e=__t.doc.edges.find(e=>e.id==='EU');return __t.sel.includes(e.a)&&__t.sel.includes(e.b)&&__t.sel.includes('B')}));
await E(()=>__t.lyMoveSel(window.__ln,true));
chk('seçilenlerle çizgi de yeni katmana gitti',await E(()=>__t.doc.edges.find(e=>e.id==='EU').ly===window.__ln&&__t.lyCount('L1')===0));
// ---- 4) yapıştırma: kaynak katman gizli → etkin katmana
await E(()=>{__t.sel=['C'];__t.copySel();__t.lySet('L0','vis',false);__t.doc.lyA='L1';__t.paste(true)});
chk('gizli katmandan kopya etkin (görünür) katmana yapıştırılır',await E(()=>{const n=__t.doc.nodes[__t.doc.nodes.length-1];return __t.lyOf(n).id==='L1'&&__t.lyVis(n)}));
await E(()=>__t.lySet('L0','vis',undefined));
// ---- 5) kaydet / aç
const txt=await E(()=>__t.projText());const f=path.join(os.tmpdir(),'wd-ly.wdf');fs.writeFileSync(f,txt);
await p.setInputFiles('#fileIn',f);await p.waitForTimeout(500);
chk('açınca katman sırası/çizgi katmanı korunur',await E(()=>__t.doc.layers.length===4&&__t.doc.edges.find(e=>e.id==='EU').ly===window.__ln));
await E(()=>__t.fit());await p.waitForTimeout(100);
// ---- 6) tek katmana düşünce eski düzen (#edges)
await E(()=>{const t=__t,L=t.doc.layers;while(L.length>1)t.lyMerge(L[L.length-1].id,L[0].id)});await p.waitForTimeout(80);
chk('tek katman: katman svg leri kaldırıldı, çizgiler #edges te',await E(()=>document.querySelectorAll('#nodes > svg.lye').length===0&&document.querySelectorAll('#edges .edge').length===2));
await p.screenshot({path:'/tmp/ly-final.png'});
console.log('hata',errs);await b.close();process.exit(bad||errs.length?1:0)})();
