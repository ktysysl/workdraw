const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push('c:'+m.text())});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
const log=(k,v)=>console.log(k,JSON.stringify(v));
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
// P1: görsel + QR + tablo + başka tabloya bağlantı + grup
const PX='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
await p.evaluate(PX=>{const T=__t,d=T.doc;
 T.proj.assets['img_t1']=PX;const im=T.mkNode({shape:'image',imgId:'img_t1',x:0,y:0,w:120,mh:120,ar:1});d.nodes.push(im);
 const a=T.mkNode({x:200,y:0,text:'Bağlı',w:160,mh:50,link:'board:xyz'});d.nodes.push(a);
 const c=T.mkNode({x:200,y:100,text:'Alt',w:160,mh:50});d.nodes.push(c);
 T.addTableAt({r:2,c:2,hd:true,cont:true},[0,200],null);T.addQrAt&&0;
 T.render();T.pushHist()},PX);
await p.evaluate(()=>{__t.sel=__t.doc.nodes.map(n=>n.id);__t.copySel()});
log('clip',await p.evaluate(()=>({pid:!!__t.clip.pid,assets:Object.keys(__t.clip.assets)})));
// aynı projede yapıştır: normal
await p.evaluate(()=>__t.paste());log('ayni-proje',await p.evaluate(()=>({n:__t.doc.nodes.length,wf:!document.getElementById('wfDlg').hidden})));
// P2: A4 dikey alanlı
await p.click('#ptNew');await p.selectOption('#ptPs','A4');await p.click('#ptOk');await p.waitForTimeout(250);
await p.evaluate(()=>__t.paste());await p.waitForTimeout(150);
log('p2',await p.evaluate(()=>({n:__t.doc.nodes.length,assets:Object.keys(__t.proj.assets),link:__t.doc.nodes.map(n=>n.link).filter(Boolean),wf:!document.getElementById('wfDlg').hidden,img:__t.doc.nodes.filter(n=>n.imgId).length,sel:__t.sel.length})));
await p.click('#wfGo');await p.waitForTimeout(300);
log('sigdi',await p.evaluate(()=>{const T=__t,a=T.doc.wa[0];const s=T.waScan(a.id);return {scan:[s.ov.length,s.ed.length,s.out.length],z:T.view.z}}));
await p.screenshot({path:'pt-6-p2.png'});
// ikinci yapıştırma: dialog yine çıkar mı (aynı projede çoğaltma gibi) 
await p.evaluate(()=>__t.paste());log('p2-ikinci',await p.evaluate(()=>({wf:!document.getElementById('wfDlg').hidden,n:__t.doc.nodes.length})));
// P1'e dön: bozulmadı
await p.click('#ptList .pt:nth-child(1) .pt-n');await p.waitForTimeout(200);
log('p1',await p.evaluate(()=>({n:__t.doc.nodes.length,img:__t.proj.assets['img_t1']===undefined?'yok':'var',domImg:document.querySelectorAll('#nodes .node img, #nodes .node image').length})));
// Şablon: dolu sekmede şablon başlat → yeni sekme
await p.evaluate(()=>{window.__t.startTpl('tree',null)});await p.waitForTimeout(300);
log('sablon',await p.evaluate(()=>({n:__t.PS.length,tabs:[...document.querySelectorAll('#ptList .pt-n')].map(x=>x.textContent)})));
log('hata',errs);await b.close()})();
