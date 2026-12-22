// 2.12.0: cihaz blokları (portlar, düzenleme, kaydetme, çıktı) ve yeni semboller
const {chromium}=require('playwright');let bad=0;const ok=(c,m)=>{console.log((c?'  ok ':'FAIL ')+m);if(!c)bad++};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:950}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/warn|error/.test(m.type())&&!/net::/.test(m.text()))errs.push(m.text().slice(0,160))});
await p.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort());await p.addInitScript({path:__dirname+'/../../app/jszip.min.js'});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(700);await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const E=f=>p.evaluate(f);
ok(await E(()=>{const C=__t.SYMCATS;return C.bc.length>=60&&C.it.length>=30&&C.ak.length===16&&new Set(Object.values(C).flat()).size>=770}),'kategoriler: '+await E(()=>JSON.stringify({bc:__t.SYMCATS.bc.length,it:__t.SYMCATS.it.length,ak:__t.SYMCATS.ak.length,toplam:new Set(Object.values(__t.SYMCATS).flat()).size})));
ok(await E(()=>Object.keys(__t.SYMDEF).filter(k=>/^(dv|ak)_|^bc_|^it_/.test(k)).every(k=>__t.SYMMETA[k]&&__t.symbolPrims({...__t.SYMDEF[k],shape:k,text:'x'}).every(q=>q.p!=='path'||(q.d&&!/NaN|undefined/.test(q.d))))),'bütün yeni semboller hatasız çiziliyor');
// yerleştir ve porttan porta bağla
const put=(s,x,y)=>p.evaluate(([s,x,y])=>{__t.addShapeAt(s,[0,0],false);const n=__t.doc.nodes[__t.doc.nodes.length-1];n.x=x;n.y=y;return n.id},[s,x,y]);
const A=await put('dv_ccu',0,0),B=await put('dv_router12',420,-40);await p.evaluate(()=>{const v=__t.view;v.x=300;v.y=250;v.z=1;__t.sel=[];__t.render()});await p.waitForTimeout(300);
const port=(id,t)=>p.evaluate(([id,t])=>{const e=[...__t.nodeEls.get(id).querySelectorAll('.port.xp')].find(x=>x.title===t);if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},[id,t]);
ok(await p.evaluate(id=>__t.nodeEls.get(id).querySelectorAll('.port.xp').length,B)===25,'router 12×12: 12 giriş + referans + 12 çıkış bağlantı noktası');
const a=await port(A,'HD-SDI 2'),c=await port(B,'IN 05');await p.mouse.move(a[0]-20,a[1]);await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move(a[0]+60,a[1]+20,{steps:4});await p.mouse.move(c[0],c[1],{steps:8});await p.mouse.up();await p.waitForTimeout(100);
const ed=()=>E(()=>__t.doc.edges.map(e=>({a:e.a,as:e.as,b:e.b,bs:e.bs})));let e0=(await ed())[0];ok(e0&&e0.a===A&&e0.b===B&&/^s:right/.test(e0.as)&&/^s:left/.test(e0.bs),'çizgi iki porta bağlandı '+JSON.stringify(e0));
const endY=()=>p.evaluate(([B])=>{const e=__t.doc.edges[0],n=__t.doc.nodes.find(n=>n.id===B);return __t.anchor(n,e.bs)[1]},[B]);const portY=t=>p.evaluate(([B,t])=>{const n=__t.nodeEls.get(B),x=[...n.querySelectorAll('.port.xp')].find(x=>x.title===t);return __t.doc.nodes.find(n=>n.id===B).y+parseFloat(x.style.top)},[B,t]);
ok(Math.abs(await endY()-await portY('IN 05'))<.6,'çizgi ucu tam portun üstünde');
// çift tık: düzenleme
await p.keyboard.press('Escape');const bb=await p.evaluate(id=>{const r=__t.nodeEls.get(id).getBoundingClientRect();return [r.x+50,r.y+11]},B);await p.mouse.click(bb[0],bb[1]);await p.waitForTimeout(120);await p.mouse.click(bb[0],bb[1]);await p.waitForTimeout(150);ok(await p.isVisible('#dvM'),'çift tıklayınca cihaz penceresi açıldı');
await p.fill('#dvN','Ana router');await p.fill('#dvB','GV');await p.fill('#dvF','10.0.0.5');
await p.evaluate(()=>{const t=document.querySelector('#dvL');t.value='KAMERA 1\nKAMERA 2\n'+t.value;t.dispatchEvent(new Event('input'))});ok(await p.inputValue('#dvLn')==='15','port sayısı sayılıyor');
await p.fill('#dvRn','20');await p.press('#dvRn','Tab');ok((await p.inputValue('#dvR')).split('\n').pop()==='OUT 20','sayı artınca portlar sayarak eklenir');await p.screenshot({path:'t340/dlg.png'});await p.click('#dvYes');await p.waitForTimeout(100);
ok(Math.abs(await endY()-await portY('IN 05'))<.6,'port eklenince kablo kendi portunda (IN 05) kaldı');
ok(await p.evaluate(B=>{const n=__t.doc.nodes.find(n=>n.id===B),h=__t.nodeEls.get(B).querySelector('.sym').innerHTML;return n.text==='Ana router'&&/Ana router/.test(h)&&/GV/.test(h)&&/10\.0\.0\.5/.test(h)&&/KAMERA 2/.test(h)&&/OUT 20/.test(h)&&__t.nodeEls.get(B).querySelectorAll('.port.xp').length===35},B),'ad, marka, IP ve yeni portlar çizildi');
// bağlı portu sil
await p.evaluate(B=>{__t.sel=[B];__t.render()},B);await p.mouse.click(bb[0],bb[1]);await p.waitForTimeout(120);await p.mouse.click(bb[0],bb[1]);await p.waitForTimeout(100);await p.evaluate(()=>{const t=document.querySelector('#dvL');t.value=t.value.split('\n').filter(x=>x!=='IN 05').join('\n')});await p.click('#dvYes');await p.waitForTimeout(80);
ok(await p.evaluate(B=>{const e=__t.doc.edges[0];return e.b===B&&/^s:left/.test(e.bs)},B)&&Math.abs(await endY()-await portY('IN 06'))<.6,'portu silinen kablo en yakın porta geçti');
await p.keyboard.press('Control+z');ok(Math.abs(await endY()-await portY('IN 05'))<.6,'tek adımda geri alındı');
// boyutlandırınca port ile çizgi birlikte
await p.evaluate(B=>{const n=__t.doc.nodes.find(n=>n.id===B);n.w=345;n.mh=__t.symMinH(n);__t.render()},B);ok(Math.abs(await endY()-await portY('IN 05'))<.8&&await p.evaluate(B=>Math.abs(__t.doc.nodes.find(n=>n.id===B).h-__t.symH(__t.doc.nodes.find(n=>n.id===B)))<1.5,B),'büyütünce port ve çizgi birlikte ölçeklenir');
// kaydet, aç
const txt=await E(()=>__t.projText());ok(/Ana router/.test(txt)&&/KAMERA 2/.test(txt),'dosyaya yazıldı');await p.setInputFiles('#fileIn',{name:'x.wdf',mimeType:'application/json',buffer:Buffer.from(txt)});await p.waitForTimeout(400);
ok(await E(()=>{const n=__t.doc.nodes.find(n=>n.text==='Ana router');return n&&n.dv.l[1]==='KAMERA 2'&&__t.nodeEls.get(n.id).querySelectorAll('.port.xp').length===35&&__t.doc.edges.length===1}),'açınca portlar ve bağlantı yerinde');
// çıktılar
ok(await E(()=>{const s=__t.svgString(false);return (s.match(/Ana router/g)||[]).length===1&&/KAMERA 2/.test(s)}),'SVG: ad bir kez, portlar var');
ok(await E(async()=>{const {c}=await __t.toCanvas(1,'#fff');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let k=0;for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-31)<4&&Math.abs(d[i+1]-95)<4&&Math.abs(d[i+2]-139)<4)k++;return k>2000}),'PNG: başlık rengi çizildi');
const vs=await E(async()=>{const r=await __t.buildVsdx(__t.proj.boards);const u=r instanceof Blob?await r.arrayBuffer():r;return btoa([...new Uint8Array(u)].map(x=>String.fromCharCode(x)).join(''))});
await p.evaluate(()=>{const d=__t.doc;d.nodes=[];d.edges=[];__t.render()});await p.setInputFiles('#vsdxIn',{name:'g.vsdx',mimeType:'application/zip',buffer:Buffer.from(vs,'base64')});await p.waitForTimeout(1500);
ok(await E(()=>__t.proj.boards.some(b=>b.nodes.some(n=>n.shape==='dv_router12'&&n.text==='Ana router'&&n.dv&&n.dv.l[1]==='KAMERA 2'))),'Visio’ya aktarıp geri alınca cihaz düzenlenebilir kaldı');
// gizli ad, kopya, şekil değiştirme, sürükleme
ok(await E(()=>{__t.addShapeAt('dv_genel',[0,0],false);const n=__t.doc.nodes[__t.doc.nodes.length-1];n.text='Gizli ad';n.hide='print';__t.render();return !/Gizli ad/.test(__t.svgString(false))&&/\*{5} \*{2}/.test(__t.svgString(false))}),'baskıda gizli ad * olarak çıkar');
// menüde ara
await p.keyboard.press('Escape');await p.click('#scGrp');await p.waitForTimeout(150);await p.fill('#scQ',/app_en/.test(process.argv[2])?'jimmy':'jimmy');await p.waitForTimeout(100);ok(await p.locator('#scGrid [data-shape=bc_jib]').count()===1,'aramada bulunur');
ok(!errs.length,'hata yok '+errs.slice(0,3));console.log(bad?'HATA '+bad:'HEPSİ GEÇTİ');await b.close();process.exit(bad?1:0)})();
