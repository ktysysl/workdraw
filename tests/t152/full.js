const {chromium}=require('playwright'),fs=require('fs');
const res=[];const ok=(name,cond,info)=>{res.push((cond?'GEÇTİ ':'KALDI ')+name+(info?'  '+info:''))};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});if(/jspdf/.test(u)){const f=fs.readdirSync(process.env.WD_APP||__dirname+'/../../app').find(x=>/jspdf/.test(x));return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/'+f),contentType:'text/javascript'})}return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const E=(f,a)=>p.evaluate(f,a);const nodes=()=>E(()=>window.__t.doc.nodes.filter(n=>n.shape!=='pt').map(n=>({id:n.id,s:n.shape,x:Math.round(n.x),y:Math.round(n.y),w:Math.round(n.w),h:Math.round(n.mh),ff:n.ff,b:n.b,text:n.text,tc:n.tc,fs:n.fs})));
const W=(x,y)=>E(([x,y])=>window.__t.toWorld(x,y).map(Math.round),[x,y]);
const last=async()=>(await nodes()).at(-1);const cnt=async()=>(await nodes()).length;
const fmtOn=()=>E(()=>!document.querySelector('#fmt').classList.contains('empty'));
const rowOpen=id=>E(id=>document.getElementById(id).open,id);
const openRow=async id=>{if(!(await rowOpen(id)))await p.click('#'+id+' summary');await p.waitForTimeout(40)};
const drag=async(x0,y0,x1,y1)=>{await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move(x1,y1,{steps:6});await p.mouse.up();await p.waitForTimeout(120)};

// 1 Şekil: seçince eklenmez, sürükleyince boyutlu eklenir
await openRow('shGrp');await p.click('#shPop [data-shape="ellipse"]');await p.waitForTimeout(80);
ok('Şekil seçince otomatik eklenmiyor',await cnt()===0);
ok('İmleç artı (placing)',await E(()=>document.querySelector('#vp').classList.contains('placing')));
let w0=await W(300,400),w1=await W(460,500);await drag(300,400,460,500);let n=await last();
ok('Elips sürüklenen kutuya çizildi',n&&n.s==='ellipse'&&Math.abs(n.w-(w1[0]-w0[0]))<=10&&Math.abs(n.h-(w1[1]-w0[1]))<=10,JSON.stringify(n));
ok('Çizimden sonra Şekil satırı kapandı, biçim çubuğu açık',!(await rowOpen('shGrp'))&&await fmtOn());
await p.screenshot({path:'t152/01-shape.png'});
// 2 Tıklayınca varsayılan boyut, tıklanan yere
await openRow('shGrp');await p.click('#shPop [data-shape="rect"]');let c=await W(900,250);await p.mouse.click(900,250);await p.waitForTimeout(100);n=await last();
ok('Tıklayınca varsayılan boyutta, tıklanan yere',n.s==='rect'&&Math.abs(n.x+n.w/2-c[0])<=10&&Math.abs(n.y+n.h/2-c[1])<=15,JSON.stringify(n));
// 3 Esc ve aynı düğmeye tekrar basma ile vazgeç
await openRow('shGrp');await p.click('#shPop [data-shape="diamond"]');await p.keyboard.press('Escape');let k=await cnt();await p.mouse.click(600,650);await p.waitForTimeout(80);
ok('Esc ile vazgeçiliyor',await cnt()===k&&!(await E(()=>document.querySelector('#vp').classList.contains('placing'))));
await openRow('shGrp');await p.waitForTimeout(500);await p.click('#shPop [data-shape="diamond"]');await p.click('#shPop [data-shape="diamond"]');await p.mouse.click(640,700);await p.waitForTimeout(80);
ok('Aynı düğmeye tekrar basınca vazgeçiliyor',await cnt()===k);
// 4 Broadcast, IT, Elektrik
ok('Broadcast/IT/Elektrik ayrı grup olarak yok (Semboller menüsünde)',await E(()=>!document.querySelector('#bcGrp,#itGrp,#elGrp')));
await E(()=>window.__t.libAddItems([{name:'Test cihaz',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><rect x="1" y="1" width="98" height="18" fill="none" stroke="#000"/></svg>',wIn:19,hIn:1.75,ru:1,rw:19}],'test'));
await p.click('#libGrp summary');await p.waitForTimeout(80);const lb=await p.$('#libGrp [data-lib]');ok('Kütüphane öğesi menüde',!!lb);
if(lb){await lb.click();await p.waitForTimeout(60);ok('Kütüphane: seçince eklenmiyor',await cnt()===k);
  const a=await W(300,720);await drag(300,720,560,740);n=await last();ok('Kütüphane: sürüklenen genişlikte eklendi',n.s==='image'&&Math.abs(n.x-a[0])<=10,JSON.stringify(n));k=await cnt()}
// 6 Menüden sürükle-bırak hâlâ çalışıyor
await p.mouse.click(1300,780);await p.waitForTimeout(80);
// 7 Yazı: satır kapanır, sürükle → kutu, düzenleme
await openRow('shGrp');await p.click('.tb-text');await p.waitForTimeout(60);
ok('Yazı seçince açık Şekil satırı kapandı ve yazı eklenmedi',!(await rowOpen('shGrp'))&&await cnt()===k);
let ta=await W(700,180),tb=await W(940,230);await drag(700,180,940,230);n=await last();
ok('Yazı kutusu sürüklenen boyutta',n.s==='text'&&Math.abs(n.w-(tb[0]-ta[0]))<=10,JSON.stringify(n));
ok('Yazı düzenleme başladı, biçim çubuğu açık',!!(await E(()=>window.__t.editing))&&await fmtOn());
// 8 Biçim çubuğundaki her şey: kapanmamalı
const tid=n.id;const still=async lbl=>ok('Biçim çubuğu açık kaldı: '+lbl,await fmtOn()&&(await E(()=>window.__t.editing))===tid);
await p.click('#fFont');await p.waitForTimeout(80);await still('yazı tipi listesi');await p.keyboard.press('Escape');
await p.selectOption('#fFont','Arial');await p.waitForTimeout(80);await still('yazı tipi seçildi');
await p.click('#fB');await p.waitForTimeout(60);await still('kalın');
await p.click('#fI');await p.waitForTimeout(60);await still('italik');
await p.click('#fInc');await p.waitForTimeout(60);await still('A+');
await p.click('#fAl [data-v="left"]');await p.waitForTimeout(60);await still('hizalama');
await p.click('#fTc');await p.waitForTimeout(80);await still('yazı rengi düğmesi');
await p.click('#pal button:nth-child(3)');await p.waitForTimeout(80);await still('renk paletinden seçim');
await p.click('#fSize');await p.waitForTimeout(60);await still('boyut kutusu');
await p.selectOption('#fVt','down');await p.waitForTimeout(80);await still('yazı yönü (dikey)');await p.selectOption('#fVt','h');await p.waitForTimeout(80);await still('yazı yönü (yatay)');
await p.screenshot({path:'t152/02-textfmt.png'});
// yazıya geri dön ve yaz
await p.click(`.node[data-id="${tid}"] .txt`);await p.keyboard.type('Merhaba');await p.mouse.click(1300,780);await p.waitForTimeout(100);
n=(await nodes()).find(x=>x.id===tid);ok('Yazı kaldı, biçimler uygulandı',n&&n.text==='Merhaba'&&n.ff==='Arial'&&n.b===true,JSON.stringify(n));
// boş yazı: biçim çubuğuna tıkla, sonra boşa tıkla → silinir
await p.click('.tb-text');await p.mouse.click(700,330);await p.waitForTimeout(80);const k2=await cnt();await p.click('#fB');await p.mouse.click(1300,780);await p.waitForTimeout(80);
ok('Boş bırakılan yazı kutusu kaldırıldı',await cnt()===k2-1);k=await cnt();
// 9 Satırlar birbirinin yerine + Çizgi düğmesi aracı açar/kapatır
const LM=()=>E(()=>window.__t.lineMode);
await openRow('shGrp');await p.click('#lnGrp summary');await p.waitForTimeout(80);
ok('Çizgi düğmesi: satır açıldı, Şekil satırı kapandı, çizim açık',(await rowOpen('lnGrp'))&&!(await rowOpen('shGrp'))&&await LM());
ok('Menüde ayrı "Çizgi çiz" düğmesi yok',!(await p.$('#lineToolBtn')));
await p.click('#lnGrp summary');await p.waitForTimeout(80);
ok('Çizgi düğmesine tekrar basınca çizim kapandı',!(await rowOpen('lnGrp'))&&!(await LM()));
await p.keyboard.press('l');await p.waitForTimeout(80);ok('L tuşu çizimi ve satırı açıyor',(await rowOpen('lnGrp'))&&await LM());
await p.keyboard.press('l');await p.waitForTimeout(80);ok('L tuşu tekrar kapatıyor',!(await rowOpen('lnGrp'))&&!(await LM()));
await p.click('#lnGrp summary');await p.waitForTimeout(60);await p.keyboard.press('Escape');await p.waitForTimeout(80);
ok('Esc çizimi ve Çizgi satırını kapatıyor',!(await rowOpen('lnGrp'))&&!(await LM()));
await p.click('#lnGrp summary');await p.waitForTimeout(60);await p.click('#shGrp summary');await p.waitForTimeout(80);
ok('Şekil açınca çizim kapandı',(await rowOpen('shGrp'))&&!(await rowOpen('lnGrp'))&&!(await LM()));
await p.click(`.node[data-id="${tid}"]`,{position:{x:5,y:5}});await p.waitForTimeout(80);
ok('Öğe seçilince Şekil satırının yerine biçim çubuğu',!(await rowOpen('shGrp'))&&await fmtOn());
await p.click('#shGrp summary');await p.waitForTimeout(80);
ok('Şekil açınca seçim kalktı, biçim çubuğu kapandı',(await rowOpen('shGrp'))&&!(await fmtOn())&&(await E(()=>window.__t.sel.length))===0);
await p.click('#shGrp summary');
// 10 Çizgi aracı
const ids=(await nodes());const A=ids.find(x=>x.s==='ellipse'),B=ids.find(x=>x.s==='rect');
await p.click('#lnGrp summary');await p.waitForTimeout(60);ok('Çizgi düğmesiyle araç açıldı',await LM());
const ce=id=>p.$eval(`.node[data-id="${id}"]`,e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
const pa=await ce(A.id),pb=await ce(B.id);const e0=await E(()=>window.__t.doc.edges.length);await drag(pa[0],pa[1],pb[0],pb[1]);
ok('Çizgi aracıyla iki kutu bağlandı',(await E(()=>window.__t.doc.edges.length))===e0+1);
ok('Çizdikten sonra araç ve satır açık kalıyor',(await LM())&&await rowOpen('lnGrp'));
await p.click('#lnGrp summary');await p.waitForTimeout(60);ok('Tekrar basınca kapandı',!(await LM()));await p.mouse.click(1300,780);
// 11 Yapıştırma imlecin yerine, Çoğalt kaydırarak
await p.click(`.node[data-id="${A.id}"]`);await p.waitForTimeout(60);ok('Elips seçildi',(await E(()=>window.__t.sel)).includes(A.id));await p.keyboard.press('Control+c');await p.mouse.move(1000,700);await p.waitForTimeout(50);
const mw=await W(1000,700);await E(()=>document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:new DataTransfer()})));await p.waitForTimeout(100);n=await last();
ok('Yapıştırılan kutu imlecin olduğu yere',Math.abs(n.x+n.w/2-mw[0])<=10&&Math.abs(n.y+n.h/2-mw[1])<=10,JSON.stringify(n)+' imleç '+mw);
const before=n;await p.keyboard.press('Control+d');await p.waitForTimeout(100);n=await last();ok('Ctrl+D 30 px kaydırarak çoğaltıyor',n.x===before.x+30&&n.y===before.y+30);
// 12 Ekle → Görsel imlecin son konumuna
await p.mouse.move(400,250);await p.waitForTimeout(30);const gw=await W(400,250);
await p.click('#addGrp summary');const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('#addGrp [data-imp="img"]')]);await fc.setFiles('t152/red.png');await p.waitForTimeout(400);n=await last();
ok('Ekle → Görsel imlecin son konumuna',n.s==='image'&&Math.abs(n.x+n.w/2-gw[0])<=15&&Math.abs(n.y+n.h/2-gw[1])<=15,JSON.stringify(n));
// 13 Döndürme ve çizgi taşıma
await E(()=>{window.__t.addShapeAt('el_strip',[0,0])});await p.mouse.click(1300,780);await p.click('#zFit');await p.waitForTimeout(200);const S=(await nodes()).find(x=>x.s==='el_strip');await p.click(`.node[data-id="${S.id}"]`);await p.click('#bRot');await p.click('#rotMenu [data-r="90"]');await p.waitForTimeout(80);
ok('Döndür menüsü çalışıyor',(await E(id=>window.__t.doc.nodes.find(n=>n.id===id).rot,S.id))===90);
await p.mouse.click(1300,780);
await p.click('#bExport');await p.waitForTimeout(80);await p.click('#expMenu [data-x="svg"]',{trial:true}).then(()=>ok('Dışa aktar menüsü tıklanabilir',true)).catch(()=>ok('Dışa aktar menüsü tıklanabilir',false));await p.keyboard.press('Escape');await p.mouse.click(1300,780);
const mb=await p.$$('#mbar > *');await mb[1].click();await p.waitForTimeout(80);const dd=await p.$('#mbar .dd:not([hidden]) button');ok('Üst menü açılıyor ve tıklanabilir',!!dd&&await dd.click({trial:true}).then(()=>true).catch(()=>false));await p.keyboard.press('Escape');await p.mouse.click(1300,780);
// 14 Dışa aktarma
const ex=await E(async()=>{const T=window.__t;const sv=T.svgString(false);const c=await T.toCanvas(1,'#fff');const z=await T.buildVsdx([T.doc]);return [sv.length,c.c.width,z.size]});
ok('SVG, PNG ve Visio dışa aktarma hatasız',ex[0]>1000&&ex[1]>100&&ex[2]>1000,JSON.stringify(ex));
await p.evaluate(()=>{});await p.click('#zFit');await p.waitForTimeout(150);await p.screenshot({path:'t152/03-board.png'});
// 15 Geri al
const pl=await E(()=>window.__t.past);ok('Geri alma geçmişi tutuluyor',pl>10,String(pl));
ok('Sayfa hatası yok',errs.length===0,JSON.stringify(errs));
console.log(res.join('\n'));await b.close()})().catch(e=>{console.log(res.join('\n'));console.log('TEST HATASI',e.message.slice(0,1500));process.exit(1)});
