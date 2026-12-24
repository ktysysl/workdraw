# 2.13.0: grubu köşesinden orantılı boyutlandırma; boyutlandırınca yazı da ölçeklenir
import re
def patch(s):
    def rep(o,n,c=1):
        nonlocal s
        assert s.count(o)==c,(s.count(o),o[:110])
        s=s.replace(o,n)
    # --- ayrıntı ölçeği: n.dk (köşe, eğim), e.ks (dirsek payı, köşe, atlama, eğri), n.pk (yazı boşluğu; artık sembol yazısında da)
    rep("const paraK=w=>Math.min(w*.15,26);","const rd2=v=>Math.round(v*100)/100;\nconst dkOf=n=>n.dk>0?+n.dk:1,pkOf=n=>n.pk>0?+n.pk:1;\nconst paraK=(w,k)=>Math.min(w*.15,26*(k||1));")
    rep("const cylR=h=>Math.min(12,h*.16);","const cylR=(h,k)=>Math.min(12*(k||1),h*.16);")
    rep("const hexK=(w,h)=>Math.min(w*.2,h/2,28);","const hexK=(w,h,k)=>Math.min(w*.2,h/2,28*(k||1));")
    s=s.replace("paraK(n.w)","paraK(n.w,n.dk)").replace("hexK(n.w,H)","hexK(n.w,H,n.dk)").replace("hexK(n.w,n.h)","hexK(n.w,n.h,n.dk)").replace("cylR(n.h)","cylR(n.h,n.dk)")
    rep("function shapePaths(s,w,h,sw){","function shapePaths(s,w,h,sw,dk){dk=dk>0?+dk:1;")
    rep("Math.max(0,Math.min(12,(w-sw)/2,(h-sw)/2))","Math.max(0,Math.min(12*dk,(w-sw)/2,(h-sw)/2))")
    rep("{const k=hexK(w,h);d=","{const k=hexK(w,h,dk);d=");rep("{const k=paraK(w);d=","{const k=paraK(w,dk);d=");rep("{const ry=cylR(h),rx=(w-sw)/2;d=","{const ry=cylR(h,dk),rx=(w-sw)/2;d=")
    rep("shapePaths(n.shape,n.w,n.h,n.sw)","shapePaths(n.shape,n.w,n.h,n.sw,n.dk)",3)
    rep("{const k=Math.min(n.w*.2,28)+6;return","{const k=Math.min(n.w*.2,28*dkOf(n))+6*pkOf(n);return")
    rep("{const k=paraK(n.w,n.dk)+8;return","{const k=paraK(n.w,n.dk)+8*pkOf(n);return")
    # sembol yazısı: alttaki yazının payları
    rep("Math.round(symH(n)+(n.text?n.fs*1.3+10:6))","(pkOf(n)===1?Math.round(symH(n)+(n.text?n.fs*1.3+10:6)):rd2(symH(n)+(n.text?n.fs*1.3+10*pkOf(n):6*pkOf(n))))")
    rep("{const E=wideLab(n)?Math.max(0,(130-n.w)/2):0;return {t:symH(n)+4,b:4,l:4-E,r:4-E}}","{const q=pkOf(n),E=wideLab(n)?Math.max(0,(130*q-n.w)/2):0;return {t:symH(n)+4*q,b:4*q,l:4*q-E,r:4*q-E}}")
    rep("return {t:4,b:symH(n)+4,l:4,r:4};\n  if(n.shape==='rack')","return {t:4*pkOf(n),b:symH(n)+4*pkOf(n),l:4*pkOf(n),r:4*pkOf(n)};\n  if(n.shape==='rack')")
    rep("b:Math.max(18,(n.mh||140)*.16)+10,l:14,r:14};\n  return {t:10,b:10,l:14,r:14};","b:Math.max(18*pkOf(n),(n.mh||140)*.16)+10*pkOf(n),l:14*pkOf(n),r:14*pkOf(n)};\n  {const q=pkOf(n);return {t:10*q,b:10*q,l:14*q,r:14*q}}")
    rep("if(n.shape==='monitor')return {t:10,","if(n.shape==='monitor')return {t:10*pkOf(n),")
    # kanal sembolü (patchsym) satır yüksekliği sabitti: ayrıntı ölçeğiyle büyür
    rep("return Math.max(1,n.cols||1)*PS_ROW+8;","return (Math.max(1,n.cols||1)*PS_ROW+8)*dkOf(n);")
    rep("const psY=c=>4+PS_ROW*(c+.5)+3;","const psY=(c,n)=>(4+PS_ROW*(c+.5)+3)*(n?dkOf(n):1);")
    rep("Math.max(1,n.cols||1)-1))]","Math.max(1,n.cols||1)-1),n)]");rep("top:${r1(psY(c))}px","top:${r1(psY(c,n))}px",2);rep("[n.shape,n.w,n.cols].join(',')","[n.shape,n.w,n.cols,n.dk].join(',')" ) if s.count("[n.shape,n.w,n.cols].join(',')") else rep("['k',n.w,n.cols].join(',')","['k',n.w,n.cols,n.dk].join(',')")
    i=s.index("    case 'patchsym':{const ch=Math.max(1,n.cols||1),r=3.6,xL=16");j=s.index("return P}",i);q=s[i:j]
    for a,b in [("r=3.6,xL=16,xR=W-16","q=dkOf(n),r=3.6*q,xL=16*q,xR=W-16*q"),("psY(c)","psY(c,n)"),("xc-1)","xc-q)"),("y-7.5)","y-7.5*q)"),("y-7)","y-7*q)"),("CIR(xp,y,1.6)","CIR(xp,y,1.6*q)"),("y-10)","y-10*q)"),("y:y+8.5","y:y+8.5*q"),("fitSize(t,8.5,W-2*xL-16","fitSize(t,8.5*q,W-2*xL-16*q")]:
        assert q.count(a)==1,(a,q.count(a));q=q.replace(a,b)
    s=s[:i]+q+s[j:]
    rep("const symKey=n=>(","const symKey=n=>(n.dk>0?n.dk+'|':'')+(")
    # çizgiler
    rep("function elbow(p1,n1,p2,n2){\n  const O=22,","function elbow(p1,n1,p2,n2,ks){\n  const O=22*(ks>0?ks:1),")
    rep("clean(elbow(pa,nrm(sa),pb,nrm(sb)))","clean(elbow(pa,nrm(sa),pb,nrm(sb),e.ks))",3)
    rep("function geom(p1,s1,p2,s2,style,arrow,w){\n  const L=9+w*1.6,","function geom(p1,s1,p2,s2,style,arrow,w,ks,al){ks=ks>0?ks:1;\n  const L=al>0?+al:9+w*1.6,")
    rep("const k=Math.max(30,Math.hypot(p2[0]-p1[0],p2[1]-p1[1])*.4);\n    const c1","const k=Math.max(30*ks,Math.hypot(p2[0]-p1[0],p2[1]-p1[1])*.4);\n    const c1")
    rep("geom(pb,sb,pa,sa,'curve',true,e.w)","geom(pb,sb,pa,sa,'curve',true,e.w,e.ks,e.al)");rep("geom(pa,sa,pb,sb,'curve',dr==='end',e.w)","geom(pa,sa,pb,sb,'curve',dr==='end',e.w,e.ks,e.al)")
    rep("e.style==='elbow'?10:0,4+w*.9)","e.style==='elbow'?10*(e.ks>0?e.ks:1):0,e.ks>0?(4+w/e.ks*.9)*e.ks:4+w*.9)")
    rep("Math.max(2,Math.min(60,+n.hg||8)),hatchW=n=>Math.max(.3,Math.min(8,+n.hw||1))","Math.max(.5,Math.min(600,+n.hg||8)),hatchW=n=>Math.max(.05,Math.min(80,+n.hw||1))")
    # tarayıcının tam sayıya yuvarladığı yükseklik kesirli ölçüyü bozmasın
    rep("same.has(n.id)?n.h:nodeEls.get(n.id).offsetHeight||n.mh;","same.has(n.id)?n.h:((q)=>Math.abs(q-n.mh)<=.5?n.mh:q)(nodeEls.get(n.id).offsetHeight||n.mh);")
    rep("$('#fSize').value=n.fs;","$('#fSize').value=Math.round(n.fs*10)/10;")
    # ölçeklenmiş kalınlık listede yoksa en yakın seçenek gösterilir (değer değişmez)
    rep("$('#eW').value=e.w;","selNear($('#eW'),e.w);")
    i=s.index("$('#fSw').value=");j=s.index(";",i);v=s[i+len("$('#fSw').value="):j];s=s[:i]+"selNear($('#fSw'),"+v+")"+s[j:]
    # --- tek öğe: yazı kutuyla birlikte büyür / küçülür
    rep("sx:e.clientX,sy:e.clientY,snap:snapshot(),moved:false};capture(e);return}\n  const ep=","sx:e.clientX,sy:e.clientY,snap:snapshot(),moved:false,o:rszKeep(n)};capture(e);return}\n  const ep=")
    i=s.index("    const n=get(drag.id);{const ar_=!!AR[n.shape]");j=s.index("render();return}",i);old=s[i:j]
    s=s[:i]+"    rszNode(get(drag.id),drag,dx,dy,e);"+s[j:]
    # --- grup
    rep("  const eg=t.closest('.edge');\n  if(eg){if(editing)endEdit();","""  const gz=t.closest('.grz');
  if(gz){e.preventDefault();if(editing)endEdit();gzStart(e);return}
  const eg=t.closest('.edge'),gA=eg&&!e.ctrlKey&&!e.metaKey?grpOfLine(getE(eg.dataset.eid)):null; // gruptaki çizgi: ilk tık grubu, sonraki tık çizgiyi seçer
  if(eg&&!gA){if(editing)endEdit();""")
    rep("const nd=t.closest('.node');\n  if(nd&&e.button===0","const nd=gA?nodeEls.get(gA.id):t.closest('.node');\n  if(nd&&e.button===0")
    rep("  if(drag.type==='rz'){const dx=","  if(drag.type==='gz'){gzMove(e);return}\n  if(drag.type==='rz'){const dx=")
    rep("  if(d.type==='move'||d.type==='rz'||d.type==='tbg'){","  if(d.type==='gz'){if(d.moved){if(d.lite)gzApply(d);gzFit(d);pushHist(d.snap)}render();return}\n  if(d.type==='move'||d.type==='rz'||d.type==='tbg'){")
    rep("function groupSel(){if(editing)endEdit();const ns=[...sel].map(get).filter(n=>n&&n.shape!=='pt');\n  if(ns.length<2)","""// serbest çizgi uçları: çizgilerinin öbür ucu da seçiliyse gruba katılır
function grpPts(ids){const bad=new Set(),ok=new Set();for(const e of doc.edges){for(const [a,b] of [[e.a,e.b],[e.b,e.a]]){const n=get(a);if(n&&n.shape==='pt'&&ids.has(a))(ids.has(b)?ok:bad).add(a)}}return [...ok].filter(i=>!bad.has(i)).map(get)}
function groupSel(){if(editing)endEdit();const bx=[...sel].map(get).filter(n=>n&&n.shape!=='pt'),pt=grpPts(sel),ps=new Set(pt.map(n=>n.id)),ns=[...bx,...pt],cnt=bx.length+doc.edges.filter(e=>ps.has(e.a)&&ps.has(e.b)).length;
  if(cnt<2)""")
    rep("for(const n of ns)n.grp=g;render();toast(ns.length+' öğe gruplandı","for(const n of ns)n.grp=g;render();toast(cnt+' öğe gruplandı")
    rep("en:()=>[...sel].filter(id=>{const n=get(id);return n&&n.shape!=='pt'}).length>1},","en:()=>sel.size>1},")
    rep("const mem=n.grp?doc.nodes.filter(m=>m.grp===n.grp&&m.shape!=='pt'):[n];mem.forEach(","const mem=n.grp?doc.nodes.filter(m=>m.grp===n.grp):[n];mem.forEach(")
    rep("for(const m of mem){const b=vbox(m);x0=","for(const m of mem){if(m.shape==='pt')continue;const b=vbox(m);x0=")
    rep("  if(drag&&drag.type==='place'&&Math.hypot(","  h+=gzOverlay(z);\n  if(drag&&drag.type==='place'&&Math.hypot(")
    rep(".ep{pointer-events:all;",".grz{pointer-events:all;cursor:nwse-resize;fill:var(--accent);stroke:var(--panel)}\n#vp.linemode .grz{display:none}\n.ep{pointer-events:all;")
    # çok öğe seçiliyken bağlantı noktaları çizilmez (kalabalık tablo)
    rep("if(!on){hvRect=null;return}","if(!on){hvRect=null;return}vp.classList.toggle('many',sel.size>60);")
    rep("#vp.hv .cull{display:none!important}","#vp.hv .cull{display:none!important}\n#vp.hv.many .node.sel:not(:hover)>.port{display:none}")
    CODE=r"""
/* ---------- 2.13.0: orantılı boyutlandırma ---------- */
const rd3=v=>Math.round(v*1000)/1000,rd4=v=>Math.round(v*10000)/10000;
const selNear=(el,v)=>{let b=null,d=1e9;for(const o of el.options){const q=Math.abs(+o.value-v)+(+o.value===0&&v>0?1e6:0);if(q<d){d=q;b=o.value}}el.value=b};
const RSZ_K=['x','y','w','mh','h','fs','pk','dk','fp','sw','hg','hw'];
function rszKeep(n){const o={h0:Math.max(n.mh,n.h||0)};for(const k of RSZ_K)o[k]=n[k];if(n.tb)o.tb=JSON.stringify(n.tb);return o}
const setK=(o,key,v)=>{if(Math.abs(v-1)<.002)delete o[key];else o[key]=rd4(v)};
// yazı ve yazı boşluğu k katına (o: başlangıçtaki değerler)
function rszText(n,o,k,mn){n.fs=Math.abs(k-1)<1e-6?o.fs:Math.min(400,Math.max(Math.min(mn,o.fs),Math.round(o.fs*k*100)/100));const kk=n.fs/o.fs;setK(n,'pk',(o.pk>0?o.pk:1)*kk);if(o.fp)n.fp=rd2(o.fp*kk)}
// tek öğe: yazı, en ile boyun az değişeni kadar büyür (yalnız genişletince aynı kalır). Shift: oranı koru · Alt: yazı aynı kalsın
function rszNode(n,d,dx,dy,e){
  const o=d.o,ar=!!AR[n.shape],sn=ar?(v=>SNAPG?Math.round(v/5)*5:Math.round(v*10)/10):snap10,fix=symFixed(n)||n.shape==='image';
  if(o.tb)n.tb=JSON.parse(o.tb);
  const mw=n.fz?3:ar?10:40,mh=ar?5:n.fz?3:24;let w=Math.max(mw,sn(d.w0+dx)),h=Math.max(mh,sn(d.h0+dy));
  if(e.shiftKey&&!fix){const k=Math.max(mw/d.w0,mh/d.h0,((d.w0+dx)*d.w0+(d.h0+dy)*d.h0)/(d.w0*d.w0+d.h0*d.h0));w=sn(d.w0*k)||mw;h=rd2(d.h0*w/d.w0)}
  n.w=w;const k=fix?w/d.w0:Math.min(w/d.w0,h/d.h0);
  n.fs=o.fs;for(const q of ['pk','fp'])if(o[q]===undefined)delete n[q];else n[q]=o[q];
  if(!e.altKey)rszText(n,o,k,4);
  n.mh=n.shape==='image'?Math.round(w*(n.ar||1)):symFixed(n)?symMinH(n):h;if(n.shape==='table')tblResizeTo(n,w,n.mh)}
const grpOfLine=e=>{if(!e)return null;const A=get(e.a),B=get(e.b);return A&&B&&A.shape==='pt'&&B.shape==='pt'&&A.grp&&A.grp===B.grp&&!sel.has(A.id)?A:null};
const selGrps=()=>{const g=new Set();for(const id of sel){const n=get(id);if(n&&n.grp)g.add(n.grp)}return g};
function gzBox(ids){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const id of ids){const n=get(id);if(!n)continue;const b=n.shape==='pt'?{x:n.x+n.w/2,y:n.y+n.h/2,w:0,h:0}:vbox(n);x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.w);y1=Math.max(y1,b.y+b.h)}return {x:x0,y:y0,w:x1-x0,h:y1-y0}}
function gzOverlay(z){
  if(!sel.size||doc.locked||editing||!selGrps().size||(drag&&drag.type!=='gz')||[...sel].some(id=>isL(get(id))))return '';
  const lt=drag&&drag.lite,b=lt?{x:drag.b.x,y:drag.b.y,w:drag.b.w*drag.k,h:drag.b.h*drag.k}:gzBox(sel),pd=8/z,x=b.x+b.w+pd,y=b.y+b.h+pd,q=13/z;
  return (lt?`<rect x="${rd2(b.x-pd)}" y="${rd2(b.y-pd)}" width="${rd2(b.w+2*pd)}" height="${rd2(b.h+2*pd)}" fill="var(--accent)" fill-opacity=".08" stroke="var(--accent)" stroke-width="${rd2(2/z)}"/>`:'')+`<rect class="grz" x="${rd2(x-q/2)}" y="${rd2(y-q/2)}" width="${rd2(q)}" height="${rd2(q)}" rx="${rd2(3/z)}" stroke-width="${rd2(2/z)}"><title>Grubu orantılı boyutlandır (yazılar ve çizgiler birlikte)</title></rect>`
    +(drag&&drag.k?`<text x="${rd2(x+12/z)}" y="${rd2(y+5/z)}" font-size="${rd2(13/z)}" font-weight="700" fill="var(--accent)" style="pointer-events:none">%${Math.round(drag.k*100)}</text>`:'')}
function gzStart(e){
  if(boardLocked())return;const ids=expandGroups(sel);if([...ids].some(id=>isL(get(id)))){lockMsg();return}
  const b=gzBox(ids);
  // gruplanmamış ama bütünüyle grubun içinde duran serbest çizgiler de eşlik eder
  {const deg=new Map(),inn=new Set();for(const n of doc.nodes)if(n.shape==='pt'&&!ids.has(n.id)&&!isL(n)&&lyVis(n)){const x=n.x+n.w/2,y=n.y+n.h/2;if(x>=b.x-.5&&x<=b.x+b.w+.5&&y>=b.y-.5&&y<=b.y+b.h+.5)inn.add(n.id)}
    for(let ch=true;ch;){ch=false;for(const q of doc.edges)for(const [p,r] of [[q.a,q.b],[q.b,q.a]])if(inn.has(p)&&!inn.has(r)&&!ids.has(r)){inn.delete(p);ch=true}}for(const i of inn)ids.add(i)}
  const o=new Map(),eo=new Map();let kmin=.02;
  for(const id of ids){const n=get(id);o.set(id,rszKeep(n));if(n.shape!=='pt'&&(n.text||n.shape==='table'))kmin=Math.max(kmin,Math.min(1,.5/n.fs))}
  for(const q of doc.edges)if(ids.has(q.a)&&ids.has(q.b))eo.set(q.id,{w:q.w,al:q.al,ks:q.ks,way:q.way&&q.way.map(p=>[p[0],p[1]])});
  drag={type:'gz',ids,o,eo,b,kmin,k:1,p:toWorld(e.clientX,e.clientY),snap:snapshot(),moved:false,lite:ids.size>800};capture(e);render()} // çok büyük grup: sürüklerken yalnız çerçeve, bırakınca uygulanır
function gzMove(e){const d=drag,p=toWorld(e.clientX,e.clientY),W=Math.max(1,d.b.w),H=Math.max(1,d.b.h);
  const k=Math.max(d.kmin,Math.min(50,1+((p[0]-d.p[0])*W+(p[1]-d.p[1])*H)/(W*W+H*H)));if(k===d.k)return;d.k=k;d.moved=true;if(d.lite){renderOverlay();return}gzApply(d);render()}
function gzApply(d){const {b,k}=d,X=v=>b.x+(v-b.x)*k,Y=v=>b.y+(v-b.y)*k,one=k===1;
  for(const [id,o] of d.o){const n=get(id);if(!n)continue;
    if(n.shape==='pt'){n.x=rd2(X(o.x+o.w/2)-o.w/2);n.y=rd2(Y(o.y+o.h/2)-o.h/2);continue}
    n.w=rd3(o.w*k);if(o.tb){n.tb=JSON.parse(o.tb);n.tb.c=n.tb.c.map(v=>rd3(v*k));n.tb.r=n.tb.r.map(v=>rd3(v*k))}
    rszText(n,o,k,.4);setK(n,'dk',(o.dk>0?o.dk:1)*k);
    if(o.sw)n.sw=one?o.sw:Math.max(.05,rd2(o.sw*k));
    if(n.ht){n.hg=rd2((+o.hg||8)*k);n.hw=rd2((+o.hw||1)*k)}
    n.mh=n.shape==='image'||n.qr?rd3(o.h0*k):symFixed(n)&&!n.fz?symMinH(n):rd3(o.h0*k);
    n.x=rd2(X(o.x));n.y=rd2(Y(o.y));
    // döndürülmüş öğe merkezinden, diğerleri köşesinden ölçeklenir
    if(rotOf(n)){n.y=rd2(Y(o.y+o.h0/2)-n.mh/2)}}
  for(const [id,o] of d.eo){const q=getE(id);if(!q)continue;q.w=one?o.w:Math.max(.05,rd2(o.w*k));q.al=rd2((o.al>0?+o.al:9+o.w*1.6)*k);if(one){if(o.al===undefined)delete q.al;else q.al=o.al}
    setK(q,'ks',(o.ks>0?o.ks:1)*k);if(o.way)q.way=o.way.map(p=>[rd2(X(p[0])),rd2(Y(p[1]))])}}
// yuvarlama yüzünden bir satır taşarsa yazı çok az küçültülür: kutu büyümez
function gzFit(d){for(let i=0;i<6;i++){render();let bad=0;for(const [id,o] of d.o){const n=get(id);if(!n||n.shape==='pt'||n.shape==='image'||!n.text||symFixed(n))continue;if(n.h>o.h0*d.k+1.2){n.fs=rd2(n.fs*.985);bad++}}if(!bad)break}}
"""
    rep("// gruplar: n.grp aynı olan öğeler birlikte seçilir ve taşınır",CODE+"// gruplar: n.grp aynı olan öğeler birlikte seçilir ve taşınır")
    rep("        <dt>Menüden şekil seç</dt>","        <dt>Köşeden boyutlandır</dt><dd>Yazı da birlikte büyür / küçülür · <kbd>Shift</kbd>: oranı koru · <kbd>Alt</kbd>: yazı aynı kalsın · grubun köşesi her şeyi orantılı ölçekler</dd>\n        <dt>Menüden şekil seç</dt>")
    return s
