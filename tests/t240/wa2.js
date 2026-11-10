const {chromium}=require('playwright'),fs=require('fs');
const MODE=process.argv[3]||'fit',PRE=process.argv[4]||'A4',ONLY=process.argv[5]||'';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push('console:'+m.text())});
await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);
const ids=await p.evaluate(()=>window.__t.TPLS.map(t=>t.id));
let bad=0;
for(const id of ids){ if(ONLY&&id!==ONLY)continue;
  await p.evaluate(id=>{window.__t.startTpl(id,null);document.querySelector('#startM').hidden=true},id);await p.waitForTimeout(250);
  const r=await p.evaluate(({MODE,PRE})=>{
    const T=window.__t,d=T.doc,out={issues:[]};
    const [w,h]=T.waDims(PRE,PRE==='A1'||PRE==='A3');
    d.wa=[{id:'wa_t',name:'T',pre:PRE,land:w>h,u:'cm',x:5000,y:3000,w,h,m:37.8}];T.render();
    const S0=T.waScan(null),before={ov:S0.ov.length,ed:S0.ed.length};
    const snapN=d.nodes.map(n=>({id:n.id,cx:n.x+n.w/2,cy:n.y+(n.h||n.mh)/2,w:n.w,mh:n.mh,fs:n.fs,shape:n.shape,tb:n.tb?JSON.parse(JSON.stringify(n.tb)):null,rot:n.rot||0,img:n.shape==='image'||!!n.qr,ar:n.ar}));
    const snapE=d.edges.map(e=>({id:e.id,a:e.a,b:e.b,as:e.as,bs:e.bs,style:e.style,way:e.way?JSON.parse(JSON.stringify(e.way)):null}));
    const sc0=d.scale||null;
    const o={t:'wa_t',sc:'all',md:MODE,al:'c',up:MODE!=='fit'||true,fs:true,lw:true,inn:true};
    const P=T.waPlan(d.wa[0],o);
    const res=T.waDoFit(d.wa[0],o);
    if(!res){out.issues.push('fit null');return out}
    out.k=[res.kx,res.ky];out.minFs=res.minFs;out.conf=res.conflicts;out.before=before;
    const S1=T.waScan(null);out.after={ov:S1.ov.length,ed:S1.ed.length};
    if(S1.ov.length>before.ov)out.issues.push('yeni şekil çakışması '+before.ov+'→'+S1.ov.length);
    if(S1.ed.length>before.ed)out.issues.push('yeni çizgi-şekil '+before.ed+'→'+S1.ed.length);
    // yapı
    if(d.edges.length!==snapE.length)out.issues.push('kenar sayısı');
    for(const e of snapE){const q=d.edges.find(x=>x.id===e.id);if(!q||q.a!==e.a||q.b!==e.b||q.as!==e.as||q.bs!==e.bs||q.style!==e.style)out.issues.push('bağlantı değişti '+e.id)}
    const {S,kx,ky,tx,ty}=P,km=Math.min(kx,ky);
    let maxPos=0,maxSz=0,szBad=0;
    for(const s of snapN){const n=d.nodes.find(x=>x.id===s.id);if(!n){out.issues.push('düğüm yok');continue}
      const ecx=tx+(s.cx-S.x)*kx,ecy=ty+(s.cy-S.y)*ky,h=n.h||n.mh,dp=Math.hypot(n.x+n.w/2-ecx,n.y+h/2-ecy);maxPos=Math.max(maxPos,dp);
      const r=s.rot===90||s.rot===270,lw=s.img?km:(r?ky:kx);
      if(!['pt','table'].includes(s.shape)&&!s.img){const ew=s.w*lw,dw=Math.abs(n.w-ew);if(dw>Math.max(.05,ew*.01)){szBad++;if(szBad<4)out.issues.push('genişlik '+s.shape+' '+s.w+'→'+n.w+' beklenen '+ew.toFixed(2))}}
      if(s.tb){if(n.tb.c.length!==s.tb.c.length||n.tb.r.length!==s.tb.r.length)out.issues.push('tablo yapısı');else for(let i=0;i<s.tb.c.length;i++)if(Math.abs(n.tb.c[i]-Math.max(3,s.tb.c[i]*lw))>.02)out.issues.push('tablo sütun');
        if(JSON.stringify(n.tb.t)!==JSON.stringify(s.tb.t))out.issues.push('tablo metni')}
      if(s.img&&n.shape==='image'&&Math.abs(n.mh/n.w-(s.mh/s.w))>.01)out.issues.push('görsel oranı');
    }
    out.maxPos=+maxPos.toFixed(2);
    if(maxPos>8)out.issues.push('konum sapması '+maxPos.toFixed(1)+'px');
    // manuel ara noktalar
    for(const e of snapE){if(!e.way)continue;const q=d.edges.find(x=>x.id===e.id);if(!q.way||q.way.length!==e.way.length){out.issues.push('ara nokta kaybı');continue}
      for(let i=0;i<e.way.length;i++){const ex=tx+(e.way[i][0]-S.x)*kx,ey=ty+(e.way[i][1]-S.y)*ky;if(Math.hypot(q.way[i][0]-ex,q.way[i][1]-ey)>.05)out.issues.push('ara nokta konumu')}}
    // alan içinde mi
    const I=T.waInner(d.wa[0]);let outside=0;for(const n of d.nodes){if(n.shape==='pt')continue;const v=T.vbox(n);if(v.x<I.x-3||v.y<I.y-3||v.x+v.w>I.x+I.w+3||v.y+v.h>I.y+I.h+3)outside++}
    out.outside=outside;if(MODE==='fit'&&outside)out.issues.push('alan dışında '+outside);
    if(sc0&&Math.abs((d.scale||0)-sc0/km)>0.01)out.issues.push('ölçek '+sc0+'→'+d.scale);
    out.nodes=d.nodes.length;
    return out},{MODE,PRE});
  if(r.issues&&r.issues.length)bad++;
  console.log(id.padEnd(10),JSON.stringify(r));
  await p.screenshot({path:(process.env.WD_OUT||'/tmp')+'/wa2-'+MODE+'-'+id+'.png'});
}
console.log('SORUNLU ŞABLON:',bad,'hata:',errs);await b.close()})();
