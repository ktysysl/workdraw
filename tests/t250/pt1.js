const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text())});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
const log=(k,v)=>console.log(k,JSON.stringify(v));
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
log('sekme-1',await p.evaluate(()=>({n:__t.PS.length,txt:[...document.querySelectorAll('#ptList .pt-n')].map(x=>x.textContent),on:document.querySelectorAll('#ptList .pt.on').length,h:document.getElementById('ptabs').offsetHeight,appTop:document.getElementById('app').getBoundingClientRect().top,appBottom:document.getElementById('app').getBoundingClientRect().bottom})));
// proje 1: içerik
await p.evaluate(()=>{const T=__t,d=T.doc;const bx=(x,y,t,o)=>{const n=T.mkNode({x,y,text:t,w:160,mh:52,...o});d.nodes.push(n);return n};
 const A=bx(0,0,'Sunucu'),B=bx(300,0,'Switch'),C=bx(300,160,'PC 1');d.edges.push(T.mkEdge(A.id,'right',B.id,'left',{}));d.edges.push(T.mkEdge(B.id,'bottom',C.id,'top',{}));
 T.addTableAt({r:3,c:3,hd:true,cont:true},[0,300],null);T.render();T.pushHist()});
await p.waitForTimeout(200);
log('p1-kirli',await p.evaluate(()=>({dirty:__t.dirty,dots:document.querySelectorAll('#ptList .pt-d').length,nodes:__t.doc.nodes.length})));
await p.screenshot({path:'pt-1.png'});
// + → diyalog
await p.click('#ptNew');await p.waitForTimeout(100);
log('dlg',await p.evaluate(()=>({open:!document.getElementById('ptDlg').hidden,opts:[...document.querySelectorAll('#ptPs option')].map(o=>o.value).slice(0,4)})));
await p.selectOption('#ptPs','A3');await p.selectOption('#ptOr','land');await p.fill('#ptNm','A3 paftası');
log('a3',await p.evaluate(()=>({info:ptInfo.textContent})));
await p.screenshot({path:'pt-2-dlg.png'});
await p.click('#ptOk');await p.waitForTimeout(300);
log('sekme-2',await p.evaluate(()=>{const T=__t;return {n:T.PS.length,cur:T.PS.indexOf(T.psCur),title:T.proj.title,wa:T.doc.wa&&T.doc.wa.map(a=>[a.name,Math.round(a.w),Math.round(a.h),a.u,a.clamp,a.exp,a.m]),nodes:T.doc.nodes.length,tabs:[...document.querySelectorAll('#ptList .pt-n')].map(x=>x.textContent),dlg:document.getElementById('ptDlg').hidden,z:T.view.z}}));
await p.screenshot({path:'pt-3-a3.png'});
// sekme 1'e dön: içerik duruyor mu
await p.click('#ptList .pt:nth-child(1) .pt-n');await p.waitForTimeout(250);
log('geri-p1',await p.evaluate(()=>{const T=__t;return {title:T.proj.title,nodes:T.doc.nodes.length,edges:T.doc.edges.length,dirty:T.dirty,domNodes:document.querySelectorAll('#nodes .node').length,titleInp:document.getElementById('title').value}}));
// hepsini seç, kopyala
await p.evaluate(()=>{__t.sel=__t.doc.nodes.map(n=>n.id);__t.copySel()});
await p.click('#ptList .pt:nth-child(2) .pt-n');await p.waitForTimeout(250);
await p.evaluate(()=>{__t.paste()});await p.waitForTimeout(200);
log('yapistirildi',await p.evaluate(()=>{const T=__t;return {nodes:T.doc.nodes.length,edges:T.doc.edges.length,wf:!document.getElementById('wfDlg').hidden,sel:T.sel.length}}));
await p.screenshot({path:'pt-4-paste.png'});
// sığdır uygula
await p.click('#wfGo');await p.waitForTimeout(300);
log('sigdirildi',await p.evaluate(()=>{const T=__t,a=T.doc.wa[0],I=T.waInner(a);const out=T.doc.nodes.filter(n=>{const v=T.vbox(n);return v.x<I.x-1||v.y<I.y-1||v.x+v.w>I.x+I.w+1||v.y+v.h>I.y+I.h+1}).length;return {nodes:T.doc.nodes.length,out,scan:(()=>{const s=T.waScan(a.id);return [s.ov.length,s.ed.length,s.out.length]})(),tbl:T.doc.nodes.filter(n=>n.tb).map(n=>[n.tb.r.length,n.tb.c.length])}}));
await p.screenshot({path:'pt-5-fit.png'});
// geri al yalnız bu projeyi etkiler
await p.evaluate(()=>__t.undo());await p.waitForTimeout(100);
log('undo-p2',await p.evaluate(()=>({nodes:__t.doc.nodes.length,wa:!!__t.doc.wa})));
await p.evaluate(()=>__t.undo());
log('undo-p2b',await p.evaluate(()=>({nodes:__t.doc.nodes.length,wa:!!(__t.doc.wa&&__t.doc.wa.length)})));
await p.click('#ptList .pt:nth-child(1) .pt-n');await p.waitForTimeout(150);
log('p1-hala',await p.evaluate(()=>({nodes:__t.doc.nodes.length,past:__t.past})));
log('hata',errs);await b.close()})();
