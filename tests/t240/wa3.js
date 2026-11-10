const {chromium}=require('playwright'),fs=require('fs');
const OUT=(process.env.WD_OUT||'/tmp')+'/';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push('console:'+m.text())});
await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const log=(k,v)=>console.log(k,JSON.stringify(v));
// ---- zor çizim kur ----
await p.evaluate(()=>{const T=window.__t,d=T.doc;
 const bx=(x,y,t,o)=>{const n=T.mkNode({x,y,text:t,w:160,mh:52,...o});d.nodes.push(n);return n};
 const A=bx(100,40,'Merkez sunucu'),B=bx(400,40,'Yedek sunucu'),C=bx(100,240,'Veri tabanı ve uzun bir açıklama metni'),D=bx(400,240,'Dış ağ'),E=bx(700,140,'Kontrol',{shape:'diamond',w:140,mh:90});
 const F=bx(700,340,'Dikey metin',{w:140,mh:60,rot:90});
 const G=bx(100,460,'Gizli',{hide:'full',text:'GİZLİ-123'});
 const J1=T.mkNode({shape:'pt',x:330,y:140,w:10,mh:10});d.nodes.push(J1);
 d.edges.push(T.mkEdge(A.id,'right',J1.id,'left',{}));d.edges.push(T.mkEdge(J1.id,'right',B.id,'left',{}));d.edges.push(T.mkEdge(J1.id,'bottom',D.id,'top',{style:'straight'}));
 d.edges.push(T.mkEdge(C.id,'right',D.id,'left',{style:'curve'}));
 d.edges.push(T.mkEdge(B.id,'right',E.id,'left',{style:'manual',way:[[620,66],[620,185]],as:'right',bs:'left'}));
 d.edges.push(T.mkEdge(E.id,'bottom',F.id,'top',{style:'elbow'}));
 d.edges.push(T.mkEdge(A.id,'bottom',C.id,'top',{}));
 T.addTableAt({r:4,c:3,hd:true,cont:true},[300,420],null);const t=d.nodes.at(-1);t.x=300;t.y=440;t.tb.t[0]=['Ad','Adet','Not'];t.tb.t[1]=['Kablo','12','Cat6 uzun not'];T.render();
 T.addQrAt({t:'https://example.com/x',e:'M',fg:'#000000',bg:'#ffffff',logo:'black',clr:true},[620,520],null);
 const sw=T.mkNode({shape:'router',x:560,y:20,text:'R1'});T.render();
 T.render();});
await p.waitForTimeout(200);
await p.evaluate(()=>{__t.sel=[];__t.fit();});await p.screenshot({path:OUT+'c0-before.png'});
log('kuruldu',await p.evaluate(()=>({n:__t.doc.nodes.length,e:__t.doc.edges.length,tb:__t.doc.nodes.filter(n=>n.shape==='table').length,qr:__t.doc.nodes.filter(n=>n.qr).length})));
const run=(PRE,MODE,land,extra)=>p.evaluate(({PRE,MODE,land,extra})=>{
  const T=__t,d=T.doc;const [w,h]=T.waDims(PRE,land);
  if(!d.wa||!d.wa.find(a=>a.id==='W'))d.wa=[{id:'W',name:'Hedef',pre:PRE,land,u:'cm',x:4000,y:2000,w,h,m:37.8}];else{const a=d.wa[0];Object.assign(a,{pre:PRE,land,w,h})}
  T.render();const a=d.wa[0];
  const snapN=d.nodes.map(n=>({id:n.id,cx:n.x+n.w/2,cy:n.y+(n.h||n.mh)/2,w:n.w,mh:n.mh,shape:n.shape,rot:n.rot||0,tb:n.tb?JSON.parse(JSON.stringify(n.tb)):null,img:n.shape==='image'||!!n.qr,hide:n.hide,text:n.text}));
  const snapE=d.edges.map(e=>({id:e.id,a:e.a,b:e.b,as:e.as,bs:e.bs,style:e.style,way:e.way?JSON.parse(JSON.stringify(e.way)):null}));
  const o={t:'W',sc:'all',md:MODE,al:'c',up:true,fs:true,lw:true,inn:true,...(extra||{})};const P=T.waPlan(a,o);const res=T.waDoFit(a,o);const iss=[];
  const {S,kx,ky,tx,ty}=P,km=Math.min(kx,ky);
  for(const s of snapN){const n=d.nodes.find(x=>x.id===s.id);const ecx=tx+(s.cx-S.x)*kx,ecy=ty+(s.cy-S.y)*ky,h=n.h||n.mh;
    if(Math.hypot(n.x+n.w/2-ecx,n.y+h/2-ecy)>.1)iss.push('konum '+s.shape+' '+Math.hypot(n.x+n.w/2-ecx,n.y+h/2-ecy).toFixed(2));
    if(s.tb){const r=s.rot===90||s.rot===270;const lw=r?ky:kx,lh=r?kx:ky;for(let i=0;i<s.tb.c.length;i++)if(Math.abs(n.tb.c[i]-s.tb.c[i]*lw)>.02)iss.push('tbl c');for(let i=0;i<s.tb.r.length;i++)if(Math.abs(n.tb.r[i]-s.tb.r[i]*lh)>.02)iss.push('tbl r '+JSON.stringify(s.tb.r)+'->'+JSON.stringify(n.tb.r)+' lh='+lh.toFixed(4));if(JSON.stringify(n.tb.t)!==JSON.stringify(s.tb.t))iss.push('tbl metin')}
    if(s.img&&Math.abs(n.w-n.mh)>.1)iss.push('QR/görsel kare değil '+n.w+'x'+n.mh);
    if(s.hide&&n.hide!==s.hide)iss.push('gizleme');if(s.text!==n.text)iss.push('metin değişti')}
  for(const e of snapE){const q=d.edges.find(x=>x.id===e.id);if(!q||q.a!==e.a||q.b!==e.b||q.as!==e.as||q.bs!==e.bs||q.style!==e.style)iss.push('bağlantı');
    if(e.way){if(!q.way||q.way.length!==e.way.length)iss.push('way');else for(let i=0;i<e.way.length;i++){const ex=tx+(e.way[i][0]-S.x)*kx,ey=ty+(e.way[i][1]-S.y)*ky;if(Math.hypot(q.way[i][0]-ex,q.way[i][1]-ey)>.05)iss.push('way konum')}}}
  // yön: çizgi uçları düğüm kenarında mı (kırık çizgi yok): manuel çizginin ilk/son segmenti eksen paralel mi
  const e5=d.edges.find(e=>e.style==='manual');const g=T.edgeGeom(e5);const pts=g.pts;let diag=0;for(let i=0;i+1<pts.length;i++){if(Math.abs(pts[i][0]-pts[i+1][0])>.6&&Math.abs(pts[i][1]-pts[i+1][1])>.6)diag++}
  const I=T.waInner(a);let outside=[];for(const n of d.nodes){if(n.shape==='pt')continue;const v=T.vbox(n);if(v.x<I.x-3||v.y<I.y-3||v.x+v.w>I.x+I.w+3||v.y+v.h>I.y+I.h+3)outside.push(n.shape)}
  const S1=T.waScan('W');
  return {res,iss:[...new Set(iss)],diag,outside,scan:{ov:S1.ov.length,ed:S1.ed.length,out:S1.out.length},k:[+kx.toFixed(4),+ky.toFixed(4)],fs:[...new Set(d.nodes.filter(n=>n.text).map(n=>n.fs))],h:d.nodes.filter(n=>n.shape!=='pt').map(n=>Math.round((n.h||n.mh)-(n.mh)))};
},{PRE,MODE,land,extra});
const shot=async n=>{await p.evaluate(()=>{__t.sel=[];__t.waView(__t.doc.wa[0])});await p.waitForTimeout(150);await p.screenshot({path:OUT+n})};
const snap0=await p.evaluate(()=>JSON.stringify(__t.proj.boards[0]));
log('A4 sığdır',await run('A4','fit',false));await shot('c1-A4.png');
log('geri al',await p.evaluate(s=>{__t.undo();return JSON.stringify(__t.proj.boards[0]).replace(/"wa":\[.*?\]/,'')===s.replace(/"wa":\[.*?\]/,'')},snap0));
log('A3 yatay ger',await run('A3','stretch',true));await shot('c2-A3-stretch.png');
await p.evaluate(()=>__t.undo());
log('A5 sığdır',await run('A5','fit',false));await shot('c3-A5.png');
log('A1 büyüt',await run('A1','fit',true));await shot('c4-A1.png');
log('A6 küçük',await run('A6','fit',false));await shot('c5-A6.png');
log('hata',errs);await b.close()})();
