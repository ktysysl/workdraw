const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push('console:'+m.text())});
await p.route('**/*',r=>{const u=r.request().url();return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const log=(k,v)=>console.log(k,JSON.stringify(v));
// tahta geçişi
await p.evaluate(()=>{const T=__t,d=T.doc;const [w,h]=T.waDims('A3',true);d.wa=[{id:'W',name:'S',pre:'A3',land:true,u:'cm',x:0,y:0,w,h,m:0}];T.render()});
log('1. tahta',await p.evaluate(()=>document.querySelectorAll('#waL .wa').length));
await p.click('#addBoard');await p.waitForTimeout(300);
log('2. tahta',await p.evaluate(()=>({els:document.querySelectorAll('#waL .wa').length,wa:__t.waList().length,name:__t.doc.name})));
await p.evaluate(()=>{const b=__t.proj.boards[0];document.querySelector('.tab-n[data-bid="'+b.id+'"]').click()});await p.waitForTimeout(300);
log('geri 1. tahta',await p.evaluate(()=>({els:document.querySelectorAll('#waL .wa').length,wa:__t.waList().length})));
// etiket sayfası
await p.click('#addBoard');await p.waitForTimeout(100);
// büyük çizim performansı
await p.evaluate(()=>{const b=__t.proj.boards[0];document.querySelector('.tab-n[data-bid="'+b.id+'"]').click()});await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const T=__t,d=T.doc;d.nodes=[];d.edges=[];let prev=null;
 for(let i=0;i<1500;i++){const n=T.mkNode({x:(i%50)*220,y:Math.floor(i/50)*120,text:'N'+i,w:160,mh:52});d.nodes.push(n);if(prev&&i%50)d.edges.push(T.mkEdge(prev.id,'right',n.id,'left',{}));prev=n}
 T.render();const t0=performance.now();const S=T.waScan('W');const t1=performance.now();
 const res=T.waDoFit(d.wa[0],{t:'W',sc:'all',md:'fit',al:'c',up:false,fs:true,lw:true,inn:true});const t2=performance.now();
 return {scan:Math.round(t1-t0),fit:Math.round(t2-t1),ov:S.ov.length,ed:S.ed.length,out:S.out.length,k:res&&res.k,conf:res&&res.conflicts}});
log('1500 düğüm',r);
log('hata',errs);await b.close()})();
