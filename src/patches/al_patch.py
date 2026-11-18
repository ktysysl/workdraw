def patch(s):
    def rep(o, n):
        nonlocal s
        assert s.count(o) == 1, o[:80]
        s = s.replace(o, n)

    # ---- HTML: Hizala düğmesi + açılır menü ----
    rep('<button class="btn dia-only" id="bLoad"',
        '<button class="btn dia-only" id="bAlign" title="Seçili kutuları hizala, eşit aralıkla dağıt, hafif eğimli çizgileri düzleştir" aria-haspopup="menu"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 1.5v13"/><rect x="4.5" y="3" width="8" height="3.4" rx=".7"/><rect x="4.5" y="9.6" width="5" height="3.4" rx=".7"/></svg><span class="bt">Hizala</span><svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m3 4.5 3 3 3-3"/></svg></button>\n    <button class="btn dia-only" id="bLoad"')
    rep('<div class="pop menu" id="rotMenu" hidden role="menu">',
        '<div class="pop menu" id="alMenu" hidden role="menu"></div>\n<div class="pop menu" id="rotMenu" hidden role="menu">')
    rep('<dt><kbd>Alt</kbd>+sürükle</dt><dd>Alt kutular olmadan taşı · kabine oturtmadan bırak</dd>',
        '<dt><kbd>Alt</kbd>+sürükle</dt><dd>Alt kutular olmadan taşı · kabine oturtmadan bırak · hizalama kılavuzlarını kapat</dd>')

    # ---- CSS ----
    rep("#rotMenu{min-width:200px}",
        "#rotMenu{min-width:200px}\n#alMenu{min-width:236px}\n#alMenu .al-h{font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--mute);font-weight:700;padding:6px 10px 2px}\n#alMenu button svg{flex:none;margin-right:-4px}\n#guides{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none;z-index:4}")

    # ---- Menüler: Yerleşim ----
    rep("    {l:'Ağacı hizala',run:layoutAction},\n    {l:'Şemayı yatay ⇄ dikey çevir'",
        "    {l:'Ağacı hizala',run:layoutAction},\n"
        "    {h:'Seçili kutuları hizala'},\n"
        "    {l:'Sola hizala',run:()=>alignSel('l'),en:()=>sel.size>1},\n"
        "    {l:'Yatay ortala',run:()=>alignSel('cx'),en:()=>sel.size>1},\n"
        "    {l:'Sağa hizala',run:()=>alignSel('r'),en:()=>sel.size>1},\n"
        "    {l:'Üste hizala',run:()=>alignSel('t'),en:()=>sel.size>1},\n"
        "    {l:'Dikey ortala',run:()=>alignSel('cy'),en:()=>sel.size>1},\n"
        "    {l:'Alta hizala',run:()=>alignSel('b'),en:()=>sel.size>1},\n"
        "    {l:'Yatay eşit aralık',k:'3+ kutu',run:()=>alignSel('dh'),en:()=>sel.size>2},\n"
        "    {l:'Dikey eşit aralık',k:'3+ kutu',run:()=>alignSel('dv'),en:()=>sel.size>2},\n"
        "    {l:'Çizgileri düzleştir',k:'hafif eğimli',run:()=>straightenAction()},'-',\n"
        "    {l:'Şemayı yatay ⇄ dikey çevir'")

    # ---- Sağ tık menüsü ----
    rep("      {l:'Döndür',k:'▸',run:()=>showCtx(e.clientX,e.clientY,rotItems()),en:()=>!isL(n)&&!doc.locked},",
        "      {l:'Döndür',k:'▸',run:()=>showCtx(e.clientX,e.clientY,rotItems()),en:()=>!isL(n)&&!doc.locked},\n"
        "      {l:'Hizala / eşit aralık',k:'▸',run:()=>showCtx(e.clientX,e.clientY,alItems()),en:()=>sel.size>1&&!doc.locked},")

    # ---- Taşıma: akıllı kılavuz ----
    rep("    const a=drag.start.get(drag.anchorId)||[0,0];const ddx=snap10(a[0]+dx)-a[0],ddy=snap10(a[1]+dy)-a[1];\n    for(const [id,[x,y]] of drag.start){const n=get(id);if(n){n.x=r1(x+ddx);n.y=r1(y+ddy)}}",
        "    const a=drag.start.get(drag.anchorId)||[0,0];let ddx=snap10(a[0]+dx)-a[0],ddy=snap10(a[1]+dy)-a[1];\n"
        "    if(!e.altKey){const sg=smartSnap(drag,ddx,ddy);ddx=sg.dx;ddy=sg.dy;drawGuides(sg.g)}else drawGuides(null);\n"
        "    for(const [id,[x,y]] of drag.start){const n=get(id);if(n){n.x=r1(x+ddx);n.y=r1(y+ddy)}}")
    rep("  if(!drag)return;const d=drag;drag=null;vp.classList.remove('panning');",
        "  if(!drag)return;const d=drag;drag=null;vp.classList.remove('panning');drawGuides(null);")

    # ---- Bağlantı kurulunca hafif eğimi düzleştir ----
    rep("      if(!doc.edges.some(x=>x.a===d.fixed&&x.b===d.target.id&&x.as===d.fs&&x.bs===ts)){pushHist();doc.edges.push(mkEdge(d.fixed,d.fs,d.target.id,ts));}",
        "      if(!doc.edges.some(x=>x.a===d.fixed&&x.b===d.target.id&&x.as===d.fs&&x.bs===ts)){pushHist();const ne=mkEdge(d.fixed,d.fs,d.target.id,ts);doc.edges.push(ne);if(autoStraight(ne,14))toast('Hafif eğim düzleştirildi (geri almak için Ctrl+Z)');}")
    rep("      if(d.moveEnd==='a'){ed.a=d.target.id;ed.as=tsOf(d.target);ed.bs=d.fs}else{ed.b=d.target.id;ed.bs=tsOf(d.target);ed.as=d.fs}\n      cleanPts();syncParents()}",
        "      if(d.moveEnd==='a'){ed.a=d.target.id;ed.as=tsOf(d.target);ed.bs=d.fs}else{ed.b=d.target.id;ed.bs=tsOf(d.target);ed.as=d.fs}\n      cleanPts();syncParents();if(!(ed.way&&ed.way.length))autoStraight(ed,14)}")

    # ---- Ana kod ----
    CODE = r"""
/* ---------- 1.10.0: hizala, eşit aralık, akıllı kılavuzlar, çizgi düzleştirme ---------- */
const AL_NAMES={l:'Sola hizalandı',cx:'Yatayda ortalandı',r:'Sağa hizalandı',t:'Üste hizalandı',cy:'Dikeyde ortalandı',b:'Alta hizalandı',dh:'Yatay eşit aralıklandı',dv:'Dikey eşit aralıklandı'};
// seçili kutular; gruplar tek birim sayılır, kilitliler dışarıda kalır
function alUnits(){
  const ns=[...sel].map(get).filter(n=>n&&n.shape!=='pt'&&lyVis(n)),seen=new Set(),units=[];
  for(const n of ns){if(seen.has(n.id))continue;
    const mem=n.grp?doc.nodes.filter(m=>m.grp===n.grp&&m.shape!=='pt'):[n];mem.forEach(m=>seen.add(m.id));
    if(mem.some(isL))continue;
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const m of mem){const b=vbox(m);x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.w);y1=Math.max(y1,b.y+b.h)}
    units.push({ns:mem,x:x0,y:y0,w:x1-x0,h:y1-y0})}
  return units;
}
// kutuları kaydırır; alt kutular ve iki ucu birlikte giden ara noktalı çizgiler eşlik eder
function moveUnits(units,dxy){
  const dl=new Map();
  units.forEach((u,i)=>{for(const n of u.ns)dl.set(n.id,dxy[i])});
  const ids=[...dl.keys()],all=descendants(ids);
  for(const id of all){if(dl.has(id))continue;const n=get(id);if(!n||isL(n))continue;
    let p=n.parent,g=0;while(p&&g++<200){if(dl.has(p)){dl.set(id,dl.get(p));break}const pn=get(p);p=pn&&pn.parent}}
  for(const [id,[dx,dy]] of dl){const n=get(id);if(n&&(dx||dy)){n.x=Math.round((n.x+dx)*100)/100;n.y=Math.round((n.y+dy)*100)/100}}
  for(const e of doc.edges){if(!(e.way&&e.way.length))continue;const da=dl.get(e.a)||[0,0],db=dl.get(e.b)||[0,0];
    if(da[0]===db[0]&&da[1]===db[1]){if(da[0]||da[1])e.way=e.way.map(p=>[p[0]+da[0],p[1]+da[1]])}else delete e.way}
}
function alignSel(op){
  if(editing)endEdit();if(boardLocked())return;
  const U=alUnits();if(U.length<2){toast(sel.size>1?'Kilitli öğeler hizalanamaz':'Hizalamak için en az 2 kutu seç');return}
  const dist=op==='dh'||op==='dv';if(dist&&U.length<3){toast('Eşit aralık için en az 3 kutu seç');return}
  const X0=Math.min(...U.map(u=>u.x)),X1=Math.max(...U.map(u=>u.x+u.w)),Y0=Math.min(...U.map(u=>u.y)),Y1=Math.max(...U.map(u=>u.y+u.h));
  let d=U.map(()=>[0,0]);
  if(!dist){U.forEach((u,i)=>{
    if(op==='l')d[i][0]=X0-u.x;else if(op==='r')d[i][0]=X1-(u.x+u.w);else if(op==='cx')d[i][0]=(X0+X1)/2-(u.x+u.w/2);
    else if(op==='t')d[i][1]=Y0-u.y;else if(op==='b')d[i][1]=Y1-(u.y+u.h);else d[i][1]=(Y0+Y1)/2-(u.y+u.h/2)})}
  else{const k=op==='dh'?0:1,pos=u=>k?u.y:u.x,len=u=>k?u.h:u.w,o=U.map((u,i)=>i).sort((a,b)=>pos(U[a])-pos(U[b]));
    const first=U[o[0]],last=U[o[o.length-1]],span=pos(last)+len(last)-pos(first),sum=o.reduce((t,i)=>t+len(U[i]),0),gap=(span-sum)/(o.length-1);
    let cur=pos(first);for(const i of o){d[i][k]=cur-pos(U[i]);cur+=len(U[i])+gap}}
  if(d.every(v=>Math.abs(v[0])<.01&&Math.abs(v[1])<.01)){toast(dist?'Zaten eşit aralıklı':'Zaten hizalı');return}
  pushHist();moveUnits(U,d);render();toast(AL_NAMES[op]);
}
const alItems=()=>[
  {l:'Sola hizala',run:()=>alignSel('l')},{l:'Yatay ortala',run:()=>alignSel('cx')},{l:'Sağa hizala',run:()=>alignSel('r')},'-',
  {l:'Üste hizala',run:()=>alignSel('t')},{l:'Dikey ortala',run:()=>alignSel('cy')},{l:'Alta hizala',run:()=>alignSel('b')},'-',
  {l:'Yatay eşit aralık',k:'3+ kutu',run:()=>alignSel('dh')},{l:'Dikey eşit aralık',k:'3+ kutu',run:()=>alignSel('dv')},'-',
  {l:'Çizgileri düzleştir',k:'hafif eğimli',run:()=>straightenAction()}];

// ---- hafif eğimli bağlantıları düzleştirme ----
// yüzler karşılıklıysa (sağ→sol, alt→üst) ve iki uç arasında birkaç pikselin altında çapraz kayma varsa B'yi (olmazsa A'yı) kaydırır
function edgeOffset(e){
  const A=get(e.a),B=get(e.b);if(!A||!B||A.shape==='pt'||B.shape==='pt'||e.style==='manual')return null;
  const [sa,sb]=sidesOf(e,A,B),na=nrm(sa),nb=nrm(sb);
  if(!na||!nb||na[0]+nb[0]!==0||na[1]+nb[1]!==0)return null;
  const pa=anchor(A,sa),pb=anchor(B,sb);
  return na[0]!==0?{axis:1,d:pa[1]-pb[1]}:{axis:0,d:pa[0]-pb[0]};
}
function moveSetFor(n,e){
  if(!n||n.shape==='pt'||isL(n))return null;
  let S=descendants([n.id]);S=expandGroups(S);S=descendants([...S]);
  if(S.has(e.a)&&S.has(e.b))return null;
  for(const id of S){const m=get(id);if(!m||isL(m))return null}
  for(const x of doc.edges){if(x===e)continue;if(S.has(x.a)!==S.has(x.b))return null}
  return S;
}
function autoStraight(e,tol){
  const o=edgeOffset(e);if(!o||Math.abs(o.d)<.5||Math.abs(o.d)>tol)return false;
  for(const [id,sg] of [[e.b,1],[e.a,-1]]){
    const S=moveSetFor(get(id),e);if(!S)continue;
    for(const x of S){const n=get(x);if(o.axis)n.y+=sg*o.d;else n.x+=sg*o.d}
    for(const q of doc.edges){if(q.way&&q.way.length&&S.has(q.a)&&S.has(q.b))q.way=q.way.map(p=>o.axis?[p[0],p[1]+sg*o.d]:[p[0]+sg*o.d,p[1]])}
    for(const q of doc.edges){if(q!==e&&q.way&&q.way.length&&(S.has(q.a)!==S.has(q.b)))delete q.way}
    return true}
  return false;
}
function straightenAction(){
  if(editing)endEdit();if(boardLocked())return;
  const ids=new Set([...sel]),pool=ids.size?doc.edges.filter(e=>ids.has(e.a)||ids.has(e.b)):doc.edges;
  pushHist();let n=0;
  for(let pass=0;pass<3;pass++){let c=0;for(const e of pool)if(autoStraight(e,16))c++;n+=c;if(!c)break}
  if(!n){past.pop();toast('Düzleştirilecek hafif eğimli çizgi yok');return}
  render();toast(n+' çizgi düzleştirildi');
}

// ---- sürüklerken akıllı kılavuzlar: hizalama ve eşit boşluk ----
let gSvg=null;
function drawGuides(g){
  if(!g||!g.length){if(gSvg)gSvg.innerHTML='';return}
  if(!gSvg){gSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');gSvg.id='guides';world.appendChild(gSvg)}
  const z=view.z,C='#e11d74',ln=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  let h='';
  for(const q of g){
    if(q.t==='v')h+=ln(q.p,q.a,q.p,q.b);
    else if(q.t==='h')h+=ln(q.a,q.p,q.b,q.p);
    else if(q.t==='gx'){const tk=4/z;h+=ln(q.a,q.p,q.b,q.p)+ln(q.a,q.p-tk,q.a,q.p+tk)+ln(q.b,q.p-tk,q.b,q.p+tk)+`<text x="${(q.a+q.b)/2}" y="${q.p-5/z}" text-anchor="middle" font-size="${11/z}" font-weight="700" fill="${C}" font-family="Inter,system-ui,sans-serif">${Math.round(q.b-q.a)}</text>`}
    else if(q.t==='gy'){const tk=4/z;h+=ln(q.p,q.a,q.p,q.b)+ln(q.p-tk,q.a,q.p+tk,q.a)+ln(q.p-tk,q.b,q.p+tk,q.b)+`<text x="${q.p+6/z}" y="${(q.a+q.b)/2+4/z}" font-size="${11/z}" font-weight="700" fill="${C}" font-family="Inter,system-ui,sans-serif">${Math.round(q.b-q.a)}</text>`}
  }
  gSvg.innerHTML=h;
}
// ax: 0 = x ekseni, 1 = y ekseni. Dönüş: {dx,dy,g}
function smartSnap(dr,ddx,ddy){
  if(!dr.sg){
    const core=[...dr.start.keys()].map(get).filter(n=>n&&sel.has(n.id));
    const cores=core.length?core:[...dr.start.keys()].map(get).filter(Boolean);
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const n of cores){const b=vbox(n);x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.w);y1=Math.max(y1,b.y+b.h)}
    const cids=new Set(cores.map(n=>n.id)),conn=new Set();
    for(const e of doc.edges){if(cids.has(e.a)&&!dr.start.has(e.b))conn.add(e.b);if(cids.has(e.b)&&!dr.start.has(e.a))conn.add(e.a)}
    const oth=[];for(const o of doc.nodes){if(dr.start.has(o.id)||o.shape==='pt'||!lyVis(o))continue;const b=vbox(o);oth.push({id:o.id,x:b.x,y:b.y,w:b.w,h:b.h,c:conn.has(o.id)})}
    dr.sg={bb:{x:x0,y:y0,w:x1-x0,h:y1-y0},oth};
  }
  const {bb,oth}=dr.sg,T=Math.max(4,7/view.z);
  if(!oth.length||!isFinite(bb.w))return {dx:ddx,dy:ddy,g:null};
  let res={dx:ddx,dy:ddy,g:[]};
  const cand=[[],[]]; // eksen başına {c: düzeltme, w: öncelik, g: kılavuz oluşturucu}
  const cur={x:bb.x+ddx,y:bb.y+ddy,w:bb.w,h:bb.h};
  for(let ax=0;ax<2;ax++){
    const P=ax?'y':'x',S=ax?'h':'w',Q=ax?'x':'y',R=ax?'w':'h',m0=cur[P],ms=cur[S];
    const mk=[m0,m0+ms/2,m0+ms];
    for(const o of oth){
      const ok=[o[P],o[P]+o[S]/2,o[P]+o[S]];
      for(let i=0;i<3;i++)for(let j=0;j<3;j++){
        const diff=ok[j]-mk[i],cc=o.c&&i===1&&j===1,th=cc?T*2:T;
        if(Math.abs(diff)<=th)cand[ax].push({c:diff,w:Math.abs(diff)-(cc?T:0),k:'a',o,i,j,pos:ok[j]});
      }
    }
    // eşit boşluk: çapraz eksende üst üste binenler
    const ov=oth.filter(o=>o[Q]<cur[Q]+cur[R]&&o[Q]+o[R]>cur[Q]).sort((a,b)=>a[P]-b[P]);
    const me=m0+ms/2,L=ov.filter(o=>o[P]+o[S]/2<me),Rt=ov.filter(o=>o[P]+o[S]/2>=me);
    const a=L[L.length-1],a2=L[L.length-2],b=Rt[0],b2=Rt[1];
    const add=(want,gp)=>{const diff=want-m0;if(Math.abs(diff)<=T)cand[ax].push({c:diff,w:Math.abs(diff)-.01,k:'g',want,gp})};
    if(a&&b){const g=(b[P]-(a[P]+a[S])-ms)/2;if(g>=0)add(a[P]+a[S]+g,{pts:[[a[P]+a[S],a[P]+a[S]+g],[a[P]+a[S]+g+ms+0,a[P]+a[S]+g+ms+g]],ref:[a,b]})}
    if(a&&a2){const g=a[P]-(a2[P]+a2[S]);if(g>=0)add(a[P]+a[S]+g,{pts:[[a2[P]+a2[S],a[P]],[a[P]+a[S],a[P]+a[S]+g]],ref:[a2,a]})}
    if(b&&b2){const g=b2[P]-(b[P]+b[S]);if(g>=0)add(b[P]-g-ms,{pts:[[b[P]-g,b[P]],[b[P]+b[S],b2[P]]],ref:[b,b2]})}
  }
  const out=[];
  const fin=[0,0];
  for(let ax=0;ax<2;ax++){
    const cs=cand[ax];if(!cs.length)continue;
    cs.sort((p,q)=>p.w-q.w);const best=cs[0];fin[ax]=best.c;
    const near=cs.filter(c=>Math.abs(c.c-best.c)<.6);
    out.push({ax,near});
  }
  res.dx=ddx+fin[0];res.dy=ddy+fin[1];
  const fb={x:bb.x+res.dx,y:bb.y+res.dy,w:bb.w,h:bb.h},G=[];
  for(const {ax,near} of out){
    const P=ax?'y':'x',S=ax?'h':'w',Q=ax?'x':'y',R=ax?'w':'h';
    for(const c of near){
      if(c.k==='a'){const o=c.o,lo=Math.min(o[Q],fb[Q]),hi=Math.max(o[Q]+o[R],fb[Q]+fb[R]);
        G.push({t:ax?'h':'v',p:c.pos,a:lo,b:hi})}
      else{const mid=fb[Q]+fb[R]/2,t=ax?'gy':'gx',mp=fb[P];
        // boşlukları yeniden hesapla (son konuma göre)
        const segs=[];
        if(c.gp.ref[0][P]+c.gp.ref[0][S]<=mp+.01&&c.gp.ref[1][P]>=mp+fb[S]-.01){const a=c.gp.ref[0],b=c.gp.ref[1];segs.push([a[P]+a[S],mp],[mp+fb[S],b[P]])}
        else if(c.gp.ref[1][P]+c.gp.ref[1][S]<=mp+.01){const a=c.gp.ref[0],b=c.gp.ref[1];segs.push([a[P]+a[S],b[P]],[b[P]+b[S],mp])}
        else{const a=c.gp.ref[0],b=c.gp.ref[1];segs.push([mp+fb[S],a[P]],[a[P]+a[S],b[P]])}
        for(const [s0,s1] of segs)if(s1>s0)G.push({t,p:mid,a:s0,b:s1})}
    }
  }
  res.g=G;return res;
}
$('#bAlign').onclick=e=>{const m=$('#alMenu');if(!m.hidden){closePops();return}closePops();
  const n=[...sel].filter(id=>{const q=get(id);return q&&q.shape!=='pt'}).length;
  m.innerHTML='<div class="al-h">Hizala</div><button data-a="l">Sola hizala</button><button data-a="cx">Yatay ortala</button><button data-a="r">Sağa hizala</button><button data-a="t">Üste hizala</button><button data-a="cy">Dikey ortala</button><button data-a="b">Alta hizala</button><div class="al-h">Eşit aralık</div><button data-a="dh">Yatay eşit aralık <small>3+ kutu</small></button><button data-a="dv">Dikey eşit aralık <small>3+ kutu</small></button><div class="al-h">Çizgi</div><button data-a="straight">Çizgileri düzleştir <small>hafif eğimli</small></button>';
  m.hidden=false;placePop(m,$('#bAlign'));if(n<2)toast('Hizalamak için en az 2 kutu seç (Shift+tık veya sürükleyerek)')};
$('#alMenu').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;closePops();if(b.dataset.a==='straight')straightenAction();else alignSel(b.dataset.a)};
"""
    # kod bloğunu renk geçmişi bloğunun sonundan sonra ekle (closePops, placePop tanımlı olduktan sonra)
    rep("rcInit();", "rcInit();\n" + CODE)
    rep("function closePops(){$('#rotMenu').hidden=true;",
        "function closePops(){$('#alMenu').hidden=true;$('#rotMenu').hidden=true;")
    rep("#fLink,.linkb,.mbar,#zBg'))closePops()", "#fLink,.linkb,.mbar,#zBg,#bAlign'))closePops()")
    return s
