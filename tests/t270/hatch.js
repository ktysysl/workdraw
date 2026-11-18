// 2.7.0: şekil içi tarama (hatch) dolgusu: ekran, PNG, SVG, kayıt/açma, arayüz, geri al
const {chromium}=require('playwright');const fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')||r.request().url().startsWith('data:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
let bad=0;const chk=(k,ok)=>{console.log(ok?'GEÇTİ':'KALDI',k);if(!ok)bad++};
const types=['f','b','x','+','h','v','d'];
await p.evaluate(ts=>{ts.forEach((t,i)=>{const n=__t.mkNode({shape:i%3===0?'rect':i%3===1?'round':'ellipse',x:80+i*210,y:120,w:170,mh:110,text:'',fill:'#e8f0fb',ht:t});__t.doc.nodes.push(n)});
 const n=__t.mkNode({shape:'rect',x:80,y:300,w:170,mh:110,text:'',fill:'#e8f0fb'});__t.doc.nodes.push(n);__t.render();__t.fit()},types);
await p.waitForTimeout(300);
// 1) DOM
const dom=await p.evaluate(()=>__t.doc.nodes.map(n=>{const s=__t.nodeEls.get(n.id).firstChild;const ht=s.querySelector('path.ht');return {ht:n.ht||'',fill:ht.getAttribute('fill'),pat:!!s.querySelector('defs.hd pattern')}}));
dom.forEach((d,i)=>chk('DOM '+(d.ht||'yok'),d.ht?(d.fill.startsWith('url(#hp')&&d.pat):(d.fill==='none'&&!d.pat)));
await p.screenshot({path:'/tmp/hatch-dom.png'});
// 2) PNG: tarama olan şekilde koyu piksel var, düzde yok
const px=await p.evaluate(async()=>{const {c,b}=await __t.toCanvas(1,'#ffffff');const ctx=c.getContext('2d');
 return __t.doc.nodes.map(n=>{const x=Math.round(n.x-b.x+8),y=Math.round(n.y-b.y+8),w=Math.round(n.w-16),h=Math.round(n.h-16);const d=ctx.getImageData(x,y,w,h).data;let k=0;for(let i=0;i<d.length;i+=4)if(d[i]<120&&d[i+1]<120&&d[i+2]<130)k++;return k})});
console.log('PNG koyu piksel',px);
px.slice(0,7).forEach((k,i)=>chk('PNG '+types[i]+' çizgi var',k>150));chk('PNG düz şekilde yok',px[7]<5);
// 3) SVG dışa aktarım: pattern var ve tarayıcıda çizilince PNG ile benzer yoğunluk
const svg=await p.evaluate(()=>__t.svgString(false));chk('SVG pattern',(svg.match(/<pattern id="hp/g)||[]).length===7);
fs.writeFileSync('/tmp/hatch.svg',svg);
const q=await b.newPage({viewport:{width:1500,height:900}});await q.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
const svgNoFont=svg.replace(/<style>[\s\S]*?<\/style>/,'');fs.writeFileSync('/tmp/hatch2.svg',svgNoFont);
await q.goto('file:///tmp/hatch2.svg');await q.waitForTimeout(300);await q.screenshot({path:'/tmp/hatch-svg.png'});
// 4) kayıt/açma
const txt=await p.evaluate(()=>__t.projText());const f=path.join(os.tmpdir(),'wd-hatch.wdf');fs.writeFileSync(f,txt);
await p.setInputFiles('#fileIn',f);await p.waitForTimeout(500);
chk('açılınca ht korunur',await p.evaluate(()=>__t.doc.nodes.slice(0,7).map(n=>n.ht).join(''))===types.join(''));
// 5) arayüz
const id=await p.evaluate(()=>__t.doc.nodes[7].id);
await p.evaluate(id=>{__t.sel=[id];__t.render()},id);await p.waitForTimeout(200);
chk('tarama seçici görünür',await p.isVisible('#fHt'));chk('renk/aralık/çizgi gizli (tarama yok)',!(await p.isVisible('#fHc'))&&!(await p.isVisible('#fHg')));
const h0=await p.evaluate(()=>__t.past);
await p.selectOption('#fHt','x');await p.waitForTimeout(150);
chk('seçilince ht=x',await p.evaluate(id=>__t.doc.nodes.find(n=>n.id===id).ht,id)==='x');
chk('renk/aralık/çizgi göründü',(await p.isVisible('#fHc'))&&(await p.isVisible('#fHg'))&&(await p.isVisible('#fHw')));
await p.selectOption('#fHg','4');await p.selectOption('#fHw','2');await p.waitForTimeout(100);
const nn=await p.evaluate(id=>{const n=__t.doc.nodes.find(n=>n.id===id);return [n.hg,n.hw]},id);chk('aralık/kalınlık',nn[0]===4&&nn[1]===2);
await p.click('#fHc');await p.waitForTimeout(100);await p.click('#pal button[data-c="#d93025"],#pal button >> nth=3');await p.waitForTimeout(150);
const hc=await p.evaluate(id=>__t.doc.nodes.find(n=>n.id===id).hc,id);chk('tarama rengi atandı',!!hc);
// yeni şekillere taşınmamalı
await p.evaluate(()=>{__t.sel=[];__t.addShapeAt('rect',[900,600])});
chk('yeni şekilde tarama yok',await p.evaluate(()=>{const n=__t.doc.nodes[__t.doc.nodes.length-1];return !n.ht}));
// geri al
await p.evaluate(id=>{__t.sel=[id];__t.render()},id);
await p.screenshot({path:'/tmp/hatch-ui.png'});
await p.selectOption('#fHt','');await p.waitForTimeout(100);
chk('Yok seçilince temizlendi',await p.evaluate(id=>__t.doc.nodes.find(n=>n.id===id).ht===undefined,id));
await p.evaluate(()=>__t.undo());
chk('geri al ht=x',await p.evaluate(id=>__t.doc.nodes.find(n=>n.id===id).ht,id)==='x');
// sembol seçilince tarama seçici gizli
await p.evaluate(()=>{__t.sel=[];__t.addShapeAt('ar_oda',[1200,300])});await p.waitForTimeout(150);
chk('sembolde tarama seçici gizli',!(await p.isVisible('#fHt')));
console.log('hata',errs);await b.close();process.exit(bad||errs.length?1:0)})();
