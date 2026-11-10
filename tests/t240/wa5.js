const {chromium}=require('playwright'),fs=require('fs');
const OUT=(process.env.WD_OUT||'/tmp')+'/';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push('console:'+m.text())});
await p.route('**/*',r=>{const u=r.request().url();return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const log=(k,v)=>console.log(k,JSON.stringify(v));
const menu=async(m,item)=>{await p.click('#mbar .mi:has(button:text-is("'+m+'")) > button');await p.click('#mbar .dd button:has-text("'+item+'")')};
await p.evaluate(()=>{const T=__t,d=T.doc;
 const bx=(x,y,t,o)=>{const n=T.mkNode({x,y,text:t,w:160,mh:52,...o});d.nodes.push(n);return n};
 // 1) kısmi örtüşme A/B, 2) iç içe (kapsayıcı) K/L, 3) çizgi şeklin içinden geçiyor P→R üzerinde Q, 4) aynı boyutta üst üste X/Y
 const A=bx(100,100,'A'),B=bx(220,120,'B');
 const K=bx(100,300,'K',{w:300,mh:150}),L=bx(140,340,'L',{w:100,mh:40});
 const P=bx(100,560,'P'),Q=bx(340,545,'Q',{w:120,mh:80}),R=bx(600,560,'R');d.edges.push(T.mkEdge(P.id,'right',R.id,'left',{style:'straight'}));
 const X=bx(700,100,'X'),Y=bx(700,100,'Y');
 const Z=bx(1500,100,'Z');
 const [w,h]=T.waDims('A4',true);d.wa=[{id:'W',name:'Sayfa',pre:'A4',land:true,u:'cm',x:0,y:0,w,h,m:37.8}];T.render();T.fit()});
await p.waitForTimeout(150);
log('tarama (sıkı)',await p.evaluate(()=>{const S=__t.waScan('W');const nm=i=>__t.doc.nodes.find(n=>n.id===i).text;return {ov:S.ov.map(c=>nm(c.a)+nm(c.b)),ed:S.ed.map(c=>nm(__t.doc.edges.find(e=>e.id===c.e).a)+'→'+nm(c.n)),out:S.out.map(c=>nm(c.n))}}));
log('tarama (tolerans)',await p.evaluate(()=>{const S=__t.waScan('W',false,true);const nm=i=>__t.doc.nodes.find(n=>n.id===i).text;return S.ov.map(c=>nm(c.a)+nm(c.b))}));
// panel UI
await menu('Alan','Çakışma kontrolü');await p.waitForTimeout(300);
await p.selectOption('#waPa','W');await p.waitForTimeout(300);
log('panel',await p.evaluate(()=>({open:!waP.hidden,sum:waPsum.textContent,rows:[...document.querySelectorAll('#waPl button')].map(b=>b.textContent),heads:[...document.querySelectorAll('#waPl h4')].map(h=>h.textContent),marks:document.querySelectorAll('#waO rect,#waO circle').length})));
await p.screenshot({path:OUT+'k1-panel.png'});
// satıra tıkla
await p.click('#waPl button[data-k="ed"]');await p.waitForTimeout(150);
log('satır→seçim',await p.evaluate(()=>({sel:__t.sel.map(i=>__t.doc.nodes.find(n=>n.id===i).text),edge:!!__t.selEdge})));
// ayır
const before=await p.evaluate(()=>__t.doc.nodes.map(n=>[n.text,n.x,n.y]));
await p.click('#waPsep');await p.waitForTimeout(400);
const after=await p.evaluate(()=>__t.doc.nodes.map(n=>[n.text,Math.round(n.x),Math.round(n.y)]));
log('ayırma sonrası',await p.evaluate(()=>{const S=__t.waScan('W');return {ov:S.ov.length,ed:S.ed.length,out:S.out.length}}));
log('hareket',after.map((a,i)=>a[0]+':'+Math.round(a[1]-before[i][1])+','+Math.round(a[2]-before[i][2])).join(' '));
await p.screenshot({path:OUT+'k2-ayrildi.png'});
// geri al
await p.evaluate(()=>__t.undo());log('geri al',await p.evaluate(b=>JSON.stringify(__t.doc.nodes.map(n=>[n.text,n.x,n.y]))===JSON.stringify(b),before));
// alana çek
await p.evaluate(()=>{__t.doc.nodes.find(n=>n.text==='Z');});await p.click('#waPin');await p.waitForTimeout(200);
log('alana çekildi',await p.evaluate(()=>{const z=__t.doc.nodes.find(n=>n.text==='Z'),I=__t.waInner(__t.doc.wa[0]);return {x:z.x,r:z.x+z.w,I:[I.x,I.x+I.w].map(Math.round)}}));
// tolerans kutusu
await p.check('#waPt');await p.waitForTimeout(300);log('tolerans satır',await p.evaluate(()=>document.querySelectorAll('#waPl button[data-k="ov"]').length));
// Menüden ayır komutu
await p.evaluate(()=>{});await p.click('#waPx');
log('panel kapandı',await p.evaluate(()=>({hidden:waP.hidden,marks:document.querySelectorAll('#waO *').length})));
// ---- sığdır penceresi (menüden) ----
await p.evaluate(()=>{const d=__t.doc;d.nodes=d.nodes.filter(n=>!'XYZKL'.includes(n.text)||false);__t.render()});
await menu('Alan','Çizimi alana sığdır');await p.waitForTimeout(200);
log('wf açık',await p.evaluate(()=>({open:!wfDlg.hidden,tg:wfTg.options.length,md:wfMd.value,up:wfUp.checked,info:wfInfo.textContent,selDis:wfSc.querySelector('option[value=sel]').disabled})));
await p.selectOption('#wfMd','stretch');await p.waitForTimeout(100);
log('germe',await p.evaluate(()=>({up:wfUp.checked,upDis:wfUp.disabled,info:wfInfo.textContent})));
await p.selectOption('#wfMd','move');log('taşı',await p.evaluate(()=>({fsDis:wfFs.disabled,info:wfInfo.textContent})));
await p.selectOption('#wfMd','fit');await p.screenshot({path:OUT+'k3-wf.png'});
await p.click('#wfGo');await p.waitForTimeout(300);
log('uygulandı',await p.evaluate(()=>{const S=__t.waScan('W');return {ov:S.ov.length,ed:S.ed.length,out:S.out.length,hid:wfDlg.hidden,toast:document.querySelector('#toast')?document.querySelector('#toast').textContent:''}}));
// seçili öğeleri taşı
await p.evaluate(()=>{const n=__t.doc.nodes.find(n=>n.text==='A');__t.sel=[n.id];__t.render()});
await menu('Alan','Seçili öğeleri alana taşı');await p.waitForTimeout(150);
log('sel-move',await p.evaluate(()=>({sc:wfSc.value,md:wfMd.value,info:wfInfo.textContent})));
await p.click('#wfGo');await p.waitForTimeout(200);
log('A taşındı',await p.evaluate(()=>{const n=__t.doc.nodes.find(n=>n.text==='A'),I=__t.waInner(__t.doc.wa[0]);return {cx:Math.round(n.x+n.w/2),cy:Math.round(n.y+(n.h||n.mh)/2),I:[I.x+I.w/2,I.y+I.h/2].map(Math.round)}}));
log('hata',errs);await b.close()})();
