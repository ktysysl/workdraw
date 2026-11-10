const {chromium}=require('playwright'),fs=require('fs');
const OUT=(process.env.WD_OUT||'/tmp')+'/';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push('console:'+m.text())});
await p.route('**/*',r=>{const u=r.request().url();return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const log=(k,v)=>console.log(k,JSON.stringify(v));
const menu=async(m,item)=>{await p.click('#mbar .mi:has(button:text-is("'+m+'")) > button');await p.click('#mbar .dd button:has-text("'+item+'")')};
// alan + 3 düğüm
await p.evaluate(()=>{const T=__t,d=T.doc;const [w,h]=T.waDims('A4',false);d.wa=[{id:'W',name:'Sayfa',pre:'A4',land:false,u:'cm',x:0,y:0,w,h,m:37.8,clamp:true}];
 const bx=(x,y,t)=>{const n=T.mkNode({x,y,text:t,w:160,mh:52});d.nodes.push(n);return n};
 const A=bx(100,100,'A'),B=bx(100,300,'B'),C=bx(400,300,'C');d.edges.push(T.mkEdge(A.id,'bottom',B.id,'top',{style:'manual',way:[[180,250]],as:'bottom',bs:'top'}));
 d.nodes.push(T.mkNode({x:-900,y:100,text:'DIŞARIDA',w:160,mh:52}));T.render();T.waView(d.wa[0])});
await p.waitForTimeout(200);
const pos=()=>p.evaluate(()=>__t.doc.nodes.map(n=>[n.text,Math.round(n.x),Math.round(n.y)]));
const scr=id=>p.evaluate(id=>{const e=__t.nodeEls.get(__t.doc.nodes.find(n=>n.text===id).id).getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]},id);
// 1) sınırlı sürükleme
let c=await scr('C');await p.mouse.move(c[0],c[1]);await p.mouse.down();await p.mouse.move(c[0]+900,c[1]+900,{steps:8});await p.mouse.up();await p.waitForTimeout(100);
log('clamp C',await p.evaluate(()=>{const n=__t.doc.nodes.find(x=>x.text==='C'),I=__t.waInner(__t.doc.wa[0]);return {x:n.x,y:n.y,r:n.x+n.w,b:n.y+(n.h||n.mh),I:[I.x,I.y,I.x+I.w,I.y+I.h].map(Math.round)}}));
await p.evaluate(()=>__t.undo());
// clamp kapalıyken serbest
await p.evaluate(()=>{delete __t.doc.wa[0].clamp});
c=await scr('C');await p.mouse.move(c[0],c[1]);await p.mouse.down();await p.mouse.move(c[0]+900,c[1]+300,{steps:8});await p.mouse.up();
log('serbest C x',await p.evaluate(()=>Math.round(__t.doc.nodes.find(x=>x.text==='C').x)));await p.evaluate(()=>{__t.undo();__t.doc.wa[0].clamp=true});
// 2) başlık sürükleme: içindekiler birlikte
await p.evaluate(()=>{__t.waView(__t.doc.wa[0])});await p.waitForTimeout(100);
const before=await pos();const chip=await p.evaluate(()=>{const e=document.querySelector('.wa-chip').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]});
await p.mouse.move(chip[0],chip[1]);await p.mouse.down();await p.mouse.move(chip[0]+60,chip[1]+40,{steps:6});await p.mouse.up();await p.waitForTimeout(100);
const after=await pos();const wa1=await p.evaluate(()=>[__t.doc.wa[0].x,__t.doc.wa[0].y]);
log('chip taşı',{alan:wa1,d:before.map((b,i)=>[b[0],after[i][1]-b[2]===wa1[1]-0?'ok':'?',after[i][1]-b[1],after[i][2]-b[2]])});
log('manuel ara nokta',await p.evaluate(()=>__t.doc.edges[0].way));
await p.evaluate(()=>__t.undo());log('geri al alan',await p.evaluate(()=>[__t.doc.wa[0].x,__t.doc.wa[0].y,__t.doc.nodes[0].x]));
// Alt+sürükle: yalnız alan
const chip2=await p.evaluate(()=>{const e=document.querySelector('.wa-chip').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]});
await p.keyboard.down('Alt');await p.mouse.move(chip2[0],chip2[1]);await p.mouse.down();await p.mouse.move(chip2[0]+60,chip2[1]+40,{steps:6});await p.mouse.up();await p.keyboard.up('Alt');
log('alt yalnız alan',await p.evaluate(()=>({wa:[__t.doc.wa[0].x,__t.doc.wa[0].y],n0:[__t.doc.nodes[0].x,__t.doc.nodes[0].y]})));await p.evaluate(()=>__t.undo());
// tıkla → ayar penceresi
const chip3=await p.evaluate(()=>{const e=document.querySelector('.wa-chip').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]});
await p.mouse.click(chip3[0],chip3[1]);await p.waitForTimeout(100);
log('tıkla→dlg',await p.evaluate(()=>({open:!waDlg.hidden,title:waT.textContent,ps:waPs.value,ok:waOk.textContent,btns:[waDel.hidden,waFit.hidden,waSelC.hidden]})));
await p.selectOption('#waPs','A3');await p.click('#waOk');await p.waitForTimeout(100);
log('A3 oldu',await p.evaluate(()=>({w:Math.round(__t.doc.wa[0].w),h:Math.round(__t.doc.wa[0].h),x:__t.doc.wa[0].x,n:__t.doc.nodes[0].x})));await p.evaluate(()=>__t.undo());
// boyutlandırma tutamacı
await p.evaluate(()=>__t.waView(__t.doc.wa[0]));await p.waitForTimeout(100);
const rz=await p.evaluate(()=>{const e=document.querySelector('.wa-rz').getBoundingClientRect();return [e.x+e.width-4,e.y+e.height-4]});
await p.mouse.move(rz[0],rz[1]);await p.mouse.down();await p.mouse.move(rz[0]-60,rz[1]-60,{steps:5});await p.mouse.up();
log('rz',await p.evaluate(()=>({w:Math.round(__t.doc.wa[0].w),h:Math.round(__t.doc.wa[0].h),pre:__t.doc.wa[0].pre})));await p.evaluate(()=>__t.undo());
// 3) dışa aktarma sınırı
await p.evaluate(()=>{__t.doc.wa[0].exp=true});
log('svg viewBox',await p.evaluate(()=>{const s=__t.svgString(false);return {vb:s.match(/viewBox="([^"]+)"/)[1],area:[0,0,__t.doc.wa[0].w,__t.doc.wa[0].h].map(v=>Math.round(v*100)/100)}}));
await p.evaluate(()=>{delete __t.doc.wa[0].exp});
// 4) kaydet/yükle
log('normalize',await p.evaluate(()=>{const q=__t.normalizeProj(JSON.parse(JSON.stringify(__t.proj)));return {n:q.boards[0].wa.length,a:q.boards[0].wa[0].name,clamp:q.boards[0].wa[0].clamp}}));
// 5) kilitli tahta
await p.evaluate(()=>{__t.doc.locked=true});
log('kilitli tahta',await p.evaluate(()=>{const r=__t.waDoFit(__t.doc.wa[0],{t:'W',sc:'all',md:'fit',al:'c',up:false,fs:true,lw:true,inn:true});return r}));await p.evaluate(()=>{delete __t.doc.locked});
// 6) alan silme
await p.evaluate(()=>__t.waOpen('W'));await p.click('#waDel');log('silindi',await p.evaluate(()=>({wa:(__t.doc.wa||[]).length,els:document.querySelectorAll('#waL .wa').length,nodes:__t.doc.nodes.length})));
await p.evaluate(()=>__t.undo());log('silme geri al',await p.evaluate(()=>({wa:(__t.doc.wa||[]).length,els:document.querySelectorAll('#waL .wa').length})));
log('hata',errs);await b.close()})();
