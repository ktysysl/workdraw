const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push('console:'+m.text())});
await p.route('**/*',r=>{const u=r.request().url();return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const log=(k,v)=>console.log(k,JSON.stringify(v));
const menu=async(m,item)=>{await p.click('#mbar .mi:has(button:text-is("'+m+'")) > button');await p.click('#mbar .dd button:has-text("'+item+'")')};
await p.evaluate(()=>{const T=__t,d=T.doc;const [w,h]=T.waDims('A4',false);d.wa=[{id:'W',name:'S',pre:'A4',land:false,u:'cm',x:0,y:0,w,h,m:37.8}];
 const bx=(x,y,t)=>{const n=T.mkNode({x,y,text:t,w:160,mh:52});d.nodes.push(n);return n};const A=bx(100,100,'A'),B=bx(400,300,'B');d.edges.push(T.mkEdge(A.id,'bottom',B.id,'top',{}));
 T.addTableAt({r:3,c:3,hd:true,cont:true},[200,600],null);d.nodes.at(-1).x=200;d.nodes.at(-1).y=600;T.render();T.waView(d.wa[0])});
await menu('Alan','Çizimi alana sığdır');await p.selectOption('#wfMd','pct');await p.fill('#wfPc','50');await p.selectOption('#wfAl','tl');
log('pct bilgi',await p.evaluate(()=>wfInfo.textContent));await p.click('#wfGo');await p.waitForTimeout(200);
log('pct sonuç',await p.evaluate(()=>{const I=__t.waInner(__t.doc.wa[0]);const A=__t.doc.nodes.find(n=>n.text==='A'),t=__t.doc.nodes.find(n=>n.shape==='table');return {Aw:A.w,fs:A.fs,Ax:Math.round(A.x),Ay:Math.round(A.y),I:[Math.round(I.x),Math.round(I.y)],tbc:t.tb.c}}));
await p.evaluate(()=>__t.undo());
// alan ölçüsü değişince içindeki çizim yeniden sığdır
await p.evaluate(()=>__t.waOpen('W'));await p.selectOption('#waPs','A5');await p.check('#waRf');await p.click('#waOk');await p.waitForTimeout(250);
log('A5+refit',await p.evaluate(()=>{const a=__t.doc.wa[0],I=__t.waInner(a);let out=0;for(const n of __t.doc.nodes){const v=__t.vbox(n);if(v.x<I.x-3||v.y<I.y-3||v.x+v.w>I.x+I.w+3||v.y+v.h>I.y+I.h+3)out++}return {w:Math.round(a.w),h:Math.round(a.h),out,A:__t.doc.nodes.find(n=>n.text==='A').fs}}));
log('hata',errs);await b.close()})();
