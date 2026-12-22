def patch(s):
    def rep(o, n):
        nonlocal s
        assert s.count(o) == 1, (s.count(o), o[:90])
        s = s.replace(o, n)

    # ---------- CSS ----------
    CSS = r"""
/* 2.1.0: tablo */
.node.sh-table{align-items:stretch}
.node.sh-table .txt{display:none!important}
.tbl{position:relative;display:grid;width:100%;box-sizing:border-box;min-width:0}
.tbc{box-sizing:border-box;min-width:0;padding:4px 8px;display:grid;align-content:center;white-space:pre-wrap;overflow-wrap:anywhere;outline:none;line-height:1.3;min-height:1.3em;border-right:var(--tbw,1px) solid var(--tbs,#000);border-bottom:var(--tbw,1px) solid var(--tbs,#000)}
.tbl::after{content:'';position:absolute;inset:0;border:var(--tbw,1px) solid var(--tbs,#000);pointer-events:none;box-sizing:border-box}
.tbc.lc{border-right:0}.tbc.lr{border-bottom:0}
.tbc.hd{font-weight:700}
.tbc{position:relative;z-index:1}
.tbx{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none}
.tbx>svg{position:absolute;inset:0;width:100%;height:100%}
.tbx>img{position:absolute;inset:0;width:100%;height:100%;display:block}
.node.sel.solo .tbc.cs{box-shadow:inset 0 0 0 2px var(--accent);background:color-mix(in srgb,var(--accent) 14%,transparent)}
.node.editing .tbc[contenteditable]{user-select:text;-webkit-user-select:text;cursor:text;box-shadow:inset 0 0 0 2px var(--accent);background-clip:padding-box}
.tbg{position:absolute;z-index:3;display:none}
.tbg.c{top:0;bottom:0;width:9px;margin-left:-4.5px;cursor:col-resize}
.tbg.r{left:0;right:0;height:9px;margin-top:-4.5px;cursor:row-resize}
.node.sel.solo:not(.editing):not(.locked) .tbg{display:block}
.tbg:hover{background:color-mix(in srgb,var(--accent) 40%,transparent)}
.sh-pop.tb-pop{display:flex;flex-direction:column;gap:8px;padding:10px 12px;min-width:236px}
.tb-grid{display:grid;grid-template-columns:repeat(10,20px);grid-auto-rows:20px;gap:2px;padding:2px}
.tb-grid i{display:block;border:1px solid var(--line);border-radius:2px;background:var(--panel-2,#f2f4f8)}
.tb-grid i.on{background:var(--accent);border-color:var(--accent)}
.tb-lbl{text-align:center;font-size:13px;font-weight:600;color:var(--mute);font-variant-numeric:tabular-nums}
"""
    rep(".tbg:hover", ".tbg:hover") if False else None
    rep("#rotMenu{min-width:200px}", "#rotMenu{min-width:200px}" + CSS)

    # ---------- şekil yolu ----------
    rep("case 'image': d=`M${a} ${a}H${W}V${H}H${a}Z`;break;",
        "case 'image':case 'table': d=`M${a} ${a}H${W}V${H}H${a}Z`;break;")

    # ---------- render: tablo çizimi ----------
    rep("el.style.left=n.x+'px';el.style.top=n.y+'px';el.style.width=n.w+'px';",
        "if(n.shape==='table')tblPaint(n,el);el.style.left=n.x+'px';el.style.top=n.y+'px';el.style.width=n.w+'px';")

    # ---------- yerleştirme (setPlace / placeAt / önizleme) ----------
    rep("toast((t.shape==='text'?'Yazı':'Şekil')+':",
        "toast((t.table?'Tablo':t.shape==='text'?'Yazı':'Şekil')+':")
    rep("function placeAt(T,p,rect){\n",
        "function placeAt(T,p,rect){\n  if(T.table){addTableAt(T.table,p||[rect.x+rect.w/2,rect.y+rect.h/2],rect);return}\n")
    rep("  const s=T.shape;\n  if(SYMDEF[s]){const n={...SYMDEF[s],shape:s,text:''",
        "  if(T.table){const q=T.table,w=Math.max(q.c*24,r.w),h=Math.max(q.r*16,r.h);let g='';for(let i=1;i<q.c;i++)g+=`M${r1(w*i/q.c)} 0V${r1(h)}`;for(let i=1;i<q.r;i++)g+=`M0 ${r1(h*i/q.r)}H${r1(w)}`;\n"
        "    return `<g transform=\"translate(${r.x} ${r.y})\" fill=\"var(--accent-soft)\" fill-opacity=\".35\" stroke=\"var(--accent)\" stroke-width=\"${r1(1.5/z)}\" ${dash}><rect width=\"${r1(w)}\" height=\"${r1(h)}\"/><path d=\"${g}\" fill=\"none\"/></g>`}\n"
        "  const s=T.shape;\n  if(SYMDEF[s]){const n={...SYMDEF[s],shape:s,text:''")

    # ---------- düzenleme ----------
    rep("function startEdit(id,initial,fresh){\n  {const z=get(id);if(z&&(z.shape==='image'||z.shape==='pt'))return;if(z&&isL(z)){lockMsg();return}}",
        "function startEdit(id,initial,fresh){\n  {const z=get(id);if(z&&(z.shape==='image'||z.shape==='pt'))return;if(z&&isL(z)){lockMsg();return}if(z&&z.shape==='table'){tblEdit(id,0,0,initial);return}}")
    rep("function endEdit(keep){\n  if(!editing)return;const id=editing,n=get(id);editing=null;",
        "function endEdit(keep){\n  if(!editing)return;if(tbEd){tblEnd();return}const id=editing,n=get(id);editing=null;")
    rep("function startEditAt(id,x,y){\n  startEdit(id);",
        "function startEditAt(id,x,y){\n  {const z=get(id);if(z&&z.shape==='table'){const q=tblCellAt(id,x,y);tblEdit(id,q[0],q[1]);return}}\n  startEdit(id);")
    rep("L.addEventListener('paste',e=>{if(!editing||plainOK)return;",
        "L.addEventListener('input',e=>{if(!tbEd)return;const c=e.target.closest&&e.target.closest('.tbc');if(!c)return;const n=get(tbEd.id);if(n&&n.tb){n.tb.t[tbEd.r][tbEd.c]=c.innerText.replace(/\\n$/,'');render()}});\n"
        "L.addEventListener('focusout',e=>{if(tbEd&&e.target.closest('.tbc')&&e.target.closest('.node').dataset.id===editing)setTimeout(()=>{const a=document.activeElement;if(a&&a.closest&&a.closest('#fmt,.pop,#ctx'))return;if(editing&&tbEd&&!nodeEls.get(editing)?.contains(a))endEdit()},0)});\n"
        "L.addEventListener('keydown',e=>{if(!tbEd||!e.target.closest||!e.target.closest('.tbc'))return;\n"
        "  if(e.key==='Tab'){e.preventDefault();e.stopPropagation();tblTab(e.shiftKey)}\n"
        "  else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();e.stopPropagation();endEdit()}\n"
        "  else if(e.key!=='Escape')e.stopPropagation()});\n"
        "L.addEventListener('paste',e=>{if(!editing||plainOK)return;")

    # ---------- işaretçi: tutamaç sürükleme, hücre değiştirme ----------
    rep("  const rz=t.closest('.rz');\n",
        "  const tgp=t.closest('.tbg');\n"
        "  if(tgp){e.preventDefault();e.stopPropagation();const n=get(tgp.closest('.node').dataset.id);if(!n||isL(n)){lockMsg();return}if(editing)endEdit();tblGripStart(e,n,tgp);return}\n"
        "  const rz=t.closest('.rz');\n")
    rep("  if(nd){const id=nd.dataset.id;if(editing===id)return;",
        "  if(nd){const id=nd.dataset.id;if(editing===id){if(tbEd){const c=t.closest('.tbc');if(c&&(+c.dataset.r!==tbEd.r||+c.dataset.c!==tbEd.c)){e.preventDefault();tblEdit(id,+c.dataset.r,+c.dataset.c)}}return}")
    # sürükleme (hareket): tutamaç
    rep("  if(drag.type==='rz'){const dx=(e.clientX-drag.sx)/view.z,dy=(e.clientY-drag.sy)/view.z;drag.moved=true;",
        "  if(drag.type==='tbg'){tblGripMove(e);return}\n"
        "  if(drag.type==='rz'){const dx=(e.clientX-drag.sx)/view.z,dy=(e.clientY-drag.sy)/view.z;drag.moved=true;")
    rep("n.mh=n.shape==='image'?Math.round(n.w*(n.ar||1)):symFixed(n)?symMinH(n):Math.max(ar_?5:n.fz?3:24,sn(drag.h0+dy))}render();return}",
        "n.mh=n.shape==='image'?Math.round(n.w*(n.ar||1)):symFixed(n)?symMinH(n):Math.max(ar_?5:n.fz?3:24,sn(drag.h0+dy));if(n.shape==='table')tblResizeTo(n,n.w,n.mh)}render();return}")
    rep("  if(d.type==='move'||d.type==='rz'){if(d.moved)pushHist(d.snap);render();return}",
        "  if(d.type==='move'||d.type==='rz'||d.type==='tbg'){if(d.moved)pushHist(d.snap);render();return}")

    # şekli değiştir tabloya uygulanmasın
    rep("const ns=[...sel].map(get).filter(n=>n&&n.shape!=='pt'&&n.shape!=='image'),ok=ns.filter(n=>!isL(n)&&n.shape!==shape);",
        "const ns=[...sel].map(get).filter(n=>n&&n.shape!=='pt'&&n.shape!=='image'&&n.shape!=='table'),ok=ns.filter(n=>!isL(n)&&n.shape!==shape);")

    # kopyala / yapıştır: tablo verisi ortak kalmasın
    rep("clip={nodes:doc.nodes.filter(n=>ids.has(n.id)).map(n=>({...n})),",
        "clip={nodes:doc.nodes.filter(n=>ids.has(n.id)).map(n=>({...n,...(n.tb?{tb:JSON.parse(JSON.stringify(n.tb))}:{})})),")
    rep("const m={...n,lock:false,id:uid('n'),x:n.x+ox,y:n.y+oy};",
        "const m={...n,lock:false,id:uid('n'),x:n.x+ox,y:n.y+oy,...(n.tb?{tb:JSON.parse(JSON.stringify(n.tb))}:{})};")

    # ---------- SVG dışa aktarma ----------
    rep("    if(n.text&&isVt(n))h+=svgVt(n);\n    else if(n.text){",
        "    if(n.shape==='table')h+=tblSvg(n);\n    if(n.text&&isVt(n))h+=svgVt(n);\n    else if(n.text){")

    # ---------- Visio ----------
    rep("      const fill=n.fill&&n.fill!=='none'?`<Cell N=\"FillForegnd\" V=\"${vcol(n.fill)}\"/><Cell N=\"FillPattern\" V=\"1\"/>`:'<Cell N=\"FillPattern\" V=\"0\"/>';\n      const rnd=",
        "      if(n.shape==='table'){const tb=tbOf(n);let yy=n.y;\n"
        "        for(let r=0;r<tb.r.length;r++){let xx=n.x;for(let c=0;c<tb.c.length;c++){const cw=tb.c[c]/PXI,ch=tb.r[r]/PXI,cid=sid++,hdc=tb.hd&&r===0,cs=tbCS(tb,r,c)||{},cf=tbCellFill(tb,r,c)||n.fill;\n"
        "          const cxf=`<Cell N=\"PinX\" V=\"${vn(X(xx+tb.c[c]/2))}\"/><Cell N=\"PinY\" V=\"${vn(Y(yy+tb.r[r]/2))}\"/><Cell N=\"Width\" V=\"${vn(cw)}\"/><Cell N=\"Height\" V=\"${vn(ch)}\"/><Cell N=\"LocPinX\" V=\"${vn(cw/2)}\" F=\"Width*0.5\"/><Cell N=\"LocPinY\" V=\"${vn(ch/2)}\" F=\"Height*0.5\"/><Cell N=\"Angle\" V=\"0\"/>`;\n"
        "          const cfill=cf&&cf!=='none'?`<Cell N=\"FillForegnd\" V=\"${vcol(cf)}\"/><Cell N=\"FillPattern\" V=\"1\"/>`:'<Cell N=\"FillPattern\" V=\"0\"/>';\n"
        "          const cn={...n,text:tb.t[r][c]||'',b:hdc||cs.b?true:n.b,tc:cs.tc||n.tc,w:tb.c[c],h:tb.r[r],mh:tb.r[r],shape:'rect'};\n"
        "          shapes+=`<Shape ID=\"${cid}\" NameU=\"Cell.${cid}\" Type=\"Shape\" LineStyle=\"0\" FillStyle=\"0\" TextStyle=\"0\">${cxf}${cfill}${line(n)}<Cell N=\"VerticalAlign\" V=\"1\"/>${vText(cn)}${vGeom(cn,cw,ch)}${cn.text?`<Text>${xa(cn.text)}</Text>`:''}</Shape>`;xx+=tb.c[c]}\n"
        "          yy+=tb.r[r]}continue}\n"
        "      const fill=n.fill&&n.fill!=='none'?`<Cell N=\"FillForegnd\" V=\"${vcol(n.fill)}\"/><Cell N=\"FillPattern\" V=\"1\"/>`:'<Cell N=\"FillPattern\" V=\"0\"/>';\n      const rnd=")

    # ---------- sağ tık menüsü ----------
    rep("      {l:'Döndür',k:'▸',run:()=>showCtx(e.clientX,e.clientY,rotItems()),en:()=>!isL(n)&&!doc.locked},",
        "      ...(n.shape==='table'?[{l:'Tablo',k:'▸',run:()=>showCtx(e.clientX,e.clientY,tblItems(n,e)),en:()=>!isL(n)&&!doc.locked}]:[]),\n"
        "      {l:'Döndür',k:'▸',run:()=>showCtx(e.clientX,e.clientY,rotItems()),en:()=>!isL(n)&&!doc.locked},")

    # ---------- üst menü: Ekle → Tablo ----------
    rep("    {l:'Patch panel etiket sayfası',run:addTagBoard},'-',",
        "    {l:'Tablo…',k:'satır × sütun',run:()=>{const g=document.getElementById('tbGrp');if(g){closePops();g.open=true}}},\n    {l:'Patch panel etiket sayfası',run:addTagBoard},'-',")

    # ---------- araç çubuğu: Tablo grubu ----------
    rep("  {const p=mkGroup('arGrp','Mimari',",
        "  {const p=mkGroup('tbGrp','Tablo','Tablo ekle: satır × sütun seç, sonra tahtada tıkla veya sürükleyerek boyutlandır','<svg width=\"24\" height=\"20\" viewBox=\"0 0 24 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linejoin=\"round\"><rect x=\"2.5\" y=\"3\" width=\"19\" height=\"14\" rx=\"1.6\"/><path d=\"M2.5 8h19M2.5 12.5h19M9 3v14M15.5 3v14\"/></svg>');\n"
        "    p.classList.add('tb-pop');tblPickerInit(p)}\n"
        "  {const p=mkGroup('arGrp','Mimari',")

    # ---------- ana kod ----------
    CODE = r"""
/* ---------- 2.1.0: tablo ---------- */
const TB_HF='#e6ebf5',TB_MINC=24,TB_MINR=18;
let tbEd=null,tbTxt0='';
const tbSum=a=>a.reduce((x,y)=>x+y,0);
const tbRound=v=>Math.round(v*100)/100;
function tbOf(n){
  if(!n.tb||!Array.isArray(n.tb.c)||!Array.isArray(n.tb.r))n.tb={c:[110],r:[34],t:[['']],hd:false};
  const tb=n.tb;if(!Array.isArray(tb.t))tb.t=[];
  for(let r=0;r<tb.r.length;r++){if(!Array.isArray(tb.t[r]))tb.t[r]=[];for(let c=0;c<tb.c.length;c++)if(tb.t[r][c]==null)tb.t[r][c]='';tb.t[r].length=tb.c.length}
  tb.t.length=tb.r.length;
  if(tb.s){if(!Array.isArray(tb.s))tb.s=[];for(let r=0;r<tb.r.length;r++){if(!Array.isArray(tb.s[r]))tb.s[r]=[];for(let c=0;c<tb.c.length;c++)if(!tb.s[r][c]||typeof tb.s[r][c]!=='object')tb.s[r][c]=null;tb.s[r].length=tb.c.length}tb.s.length=tb.r.length}
  return tb;
}
// tabloyu çizer: ızgara, hücre yazıları, tutamaçlar; yazısı taşan satırlar büyür
function tblPaint(n,el){
  const tb=tbOf(n),R=tb.r.length,C=tb.c.length;
  n.w=tbRound(tbSum(tb.c));n.mh=tbRound(tbSum(tb.r));
  el.style.width=n.w+'px';
  let box=el.querySelector(':scope>.tbl');
  const key=R+'x'+C;
  if(!box){box=document.createElement('div');box.className='tbl';el.children[1].after(box)}
  if(box.dataset.k!==key){box.dataset.k=key;
    let h='';for(let r=0;r<R;r++)for(let c=0;c<C;c++)h+=`<div class="tbc" data-r="${r}" data-c="${c}"></div>`;
    box.innerHTML=h;
    el.querySelectorAll(':scope>.tbg').forEach(x=>x.remove());
    let g='';for(let c=1;c<C;c++)g+=`<i class="tbg c" data-k="c" data-i="${c-1}" title="Sütun genişliği: sürükle (Shift: toplam genişlik değişmesin)"></i>`;
    for(let r=1;r<R;r++)g+=`<i class="tbg r" data-k="r" data-i="${r-1}" title="Satır yüksekliği: sürükle (Shift: toplam yükseklik değişmesin)"></i>`;
    el.insertAdjacentHTML('beforeend',g)}
  const sw=Math.max(0,n.sw||0),stroke=n.stroke&&n.stroke!=='none'?n.stroke:'transparent';
  box.style.cssText=`grid-template-columns:${tb.c.map(x=>tbRound(x)+'px').join(' ')};grid-template-rows:${tb.r.map(x=>`minmax(${tbRound(x)}px,auto)`).join(' ')};font:${fontCss(n)};color:${n.tc};--tbw:${sw}px;--tbs:${stroke}`;
  const cells=[...box.querySelectorAll(':scope>.tbc')],q=tbSel&&tbSel.id===n.id&&sel.size===1&&sel.has(n.id)?tbRange():null;
  for(let r=0;r<R;r++)for(let c=0;c<C;c++){const el2=cells[r*C+c],hd=tb.hd&&r===0,cs=tbCS(tb,r,c);
    el2.className='tbc'+(c===C-1?' lc':'')+(r===R-1?' lr':'')+(hd?' hd':'')+(q&&r>=q.r0&&r<=q.r1&&c>=q.c0&&c<=q.c1?' cs':'');
    el2.style.textAlign=n.al;el2.style.background='';el2.style.color=cs&&cs.tc||'';el2.style.fontWeight=cs&&cs.b?'700':'';
    const ed=tbEd&&tbEd.id===n.id&&tbEd.r===r&&tbEd.c===c;
    if(!ed&&el2.textContent!==tb.t[r][c])el2.textContent=tb.t[r][c]}
  tblLayers(n,tb,box);
  // yazısı sığmayan satırlar büyür
  let grown=false;for(let r=0;r<R;r++){const hh=box.querySelector(':scope>.tbc[data-r="'+r+'"]').offsetHeight;if(hh>tb.r[r]+.5){tb.r[r]=Math.ceil(hh*100)/100;grown=true}}
  if(grown){n.mh=tbRound(tbSum(tb.r));box.style.gridTemplateRows=tb.r.map(x=>`minmax(${tbRound(x)}px,auto)`).join(' ')}
  // tutamaç konumları
  let x=0;el.querySelectorAll(':scope>.tbg.c').forEach((g,i)=>{x+=tb.c[i];g.style.left=tbRound(x)+'px'});
  let y=0;el.querySelectorAll(':scope>.tbg.r').forEach((g,i)=>{y+=tb.r[i];g.style.top=tbRound(y)+'px'});
}
// tüm tabloyu verilen boyuta ölçekler
function tblResizeTo(n,w,h){
  const tb=tbOf(n),fw=w/Math.max(1,tbSum(tb.c)),fh=h/Math.max(1,tbSum(tb.r));
  tb.c=tb.c.map(v=>tbRound(Math.max(TB_MINC,v*fw)));tb.r=tb.r.map(v=>tbRound(Math.max(TB_MINR,v*fh)));
}
function tblGripStart(e,n,g){
  const tb=tbOf(n),k=g.dataset.k,i=+g.dataset.i,rot=rotOf(n)*Math.PI/180;
  drag={type:'tbg',id:n.id,k,i,sx:e.clientX,sy:e.clientY,snap:snapshot(),moved:false,rot,v0:k==='c'?tb.c[i]:tb.r[i],n0:k==='c'?tb.c[i+1]:tb.r[i+1]};capture(e);
}
function tblGripMove(e){
  const d=drag,n=get(d.id);if(!n)return;const tb=tbOf(n);
  let dx=(e.clientX-d.sx)/view.z,dy=(e.clientY-d.sy)/view.z;
  const cs=Math.cos(d.rot),sn=Math.sin(d.rot),v=d.k==='c'?dx*cs+dy*sn:-dx*sn+dy*cs;
  if(!d.moved&&Math.abs(v)*view.z<2)return;d.moved=true;
  const mn=d.k==='c'?TB_MINC:TB_MINR,arr=d.k==='c'?tb.c:tb.r;
  let nv=Math.max(mn,Math.round(d.v0+v));
  if(e.shiftKey){nv=Math.min(nv,d.v0+d.n0-mn);arr[d.i+1]=tbRound(d.v0+d.n0-nv)}else if(d.i+1<arr.length)arr[d.i+1]=d.n0;
  arr[d.i]=nv;render();
}
function tblCellAt(id,x,y){
  const el=nodeEls.get(id),e=document.elementFromPoint(x,y),c=e&&e.closest&&e.closest('.tbc');
  return c&&el&&el.contains(c)?[+c.dataset.r,+c.dataset.c]:[0,0];
}
// hücre düzenleme
function tblEdit(id,r,c,initial){
  const n=get(id);if(!n||isL(n)){lockMsg();return}
  const same=editing===id&&tbEd;
  if(editing&&!same)endEdit();
  if(same)tblCommitCell(n);
  const tb=tbOf(n);
  if(!same){editing=id;sel=new Set([id]);selEdge=null;editSnap=snapshot();tbTxt0=JSON.stringify(tb.t)}
  r=Math.max(0,Math.min(tb.r.length-1,r));c=Math.max(0,Math.min(tb.c.length-1,c));
  tbEd={id,r,c};tbSel={id,a:[r,c],b:[r,c]};
  if(initial!=null)tb.t[r][c]=initial;
  render();
  const cell=nodeEls.get(id).querySelector(`.tbc[data-r="${r}"][data-c="${c}"]`);if(!cell)return;
  cell.textContent=tb.t[r][c];cell.contentEditable=plainOK?'plaintext-only':'true';cell.spellcheck=false;
  cell.focus({preventScroll:true});
  const rg=document.createRange();rg.selectNodeContents(cell);rg.collapse(false);const sl=getSelection();sl.removeAllRanges();sl.addRange(rg);
}
function tblCommitCell(n){
  if(!tbEd)return;const el=nodeEls.get(tbEd.id),cell=el&&el.querySelector(`.tbc[data-r="${tbEd.r}"][data-c="${tbEd.c}"]`);
  if(cell){n.tb.t[tbEd.r][tbEd.c]=cell.innerText.replace(/\n+$/,'');cell.removeAttribute('contenteditable');cell.blur()}
}
function tblEnd(){
  const id=editing,n=get(id);editing=null;
  if(n&&tbEd)tblCommitCell(n);
  tbEd=null;
  if(n&&editSnap&&JSON.stringify(tbOf(n).t)!==tbTxt0)pushHist(editSnap);else persist();
  editSnap=null;render();
}
function tblTab(back){
  const n=get(editing);if(!n||!tbEd)return;const tb=tbOf(n);let {r,c}=tbEd;
  if(back){c--;if(c<0){c=tb.c.length-1;r--}if(r<0){r=0;c=0}}
  else{c++;if(c>=tb.c.length){c=0;r++}
    if(r>=tb.r.length){tblCommitCell(n);tb.r.push(tb.r[tb.r.length-1]);tb.t.push(tb.c.map(()=>''));if(tb.s)tb.s.push(tb.c.map(()=>null));r=tb.r.length-1}}
  tblEdit(editing,r,c);
}
// satır / sütun işlemleri
function tblOp(n,f){if(boardLocked()||isL(n))return;if(editing)endEdit();pushHist();f(tbOf(n));render()}
const tblAddRow=(n,at,after)=>tblOp(n,tb=>{const i=after?at+1:at;tb.r.splice(i,0,tb.r[at]);tb.t.splice(i,0,tb.c.map(()=>''));if(tb.s)tb.s.splice(i,0,tb.c.map(()=>null));if(tb.hd&&!after&&at===0)tb.hd=true});
const tblAddCol=(n,at,after)=>tblOp(n,tb=>{const i=after?at+1:at;tb.c.splice(i,0,tb.c[at]);for(const row of tb.t)row.splice(i,0,'');if(tb.s)for(const row of tb.s)row.splice(i,0,null)});
const tblDelRow=(n,r)=>{if(tbOf(n).r.length<2){toast('Tabloda en az bir satır kalmalı');return}tblOp(n,tb=>{tb.r.splice(r,1);tb.t.splice(r,1);if(tb.s)tb.s.splice(r,1)})};
const tblDelCol=(n,c)=>{if(tbOf(n).c.length<2){toast('Tabloda en az bir sütun kalmalı');return}tblOp(n,tb=>{tb.c.splice(c,1);for(const row of tb.t)row.splice(c,1);if(tb.s)for(const row of tb.s)row.splice(c,1)})};
function tblItems(n,e){
  const q=document.elementFromPoint(e.clientX,e.clientY),cl=q&&q.closest&&q.closest('.tbc'),r=cl?+cl.dataset.r:0,c=cl?+cl.dataset.c:0,tb=tbOf(n),x=e.clientX,y=e.clientY;
  return [
    {l:'Hücreyi düzenle',k:'Çift tık',run:()=>tblEdit(n.id,r,c)},'-',
    {l:'Üstüne satır ekle',run:()=>tblAddRow(n,r,false)},{l:'Altına satır ekle',run:()=>tblAddRow(n,r,true)},
    {l:'Soluna sütun ekle',run:()=>tblAddCol(n,c,false)},{l:'Sağına sütun ekle',run:()=>tblAddCol(n,c,true)},'-',
    {l:'Satırı sil',k:(r+1)+'. satır',run:()=>tblDelRow(n,r),en:()=>tb.r.length>1},{l:'Sütunu sil',k:(c+1)+'. sütun',run:()=>tblDelCol(n,c),en:()=>tb.c.length>1},'-',
    {l:(tb.hd?'✓ ':'')+'Başlık satırı',run:()=>tblOp(n,t=>{t.hd=!t.hd})},
    {l:'Başlık rengi…',run:()=>openColor({getBoundingClientRect:()=>({left:x,right:x,top:y,bottom:y})},col=>{if(boardLocked())return;pushHist();tbOf(n).hf=col;render()},false),en:()=>!!tb.hd},'-',
    {l:'Satır yüksekliklerini eşitle',run:()=>tblOp(n,t=>{const m=tbRound(tbSum(t.r)/t.r.length);t.r=t.r.map(()=>m)})},
    {l:'Sütun genişliklerini eşitle',run:()=>tblOp(n,t=>{const m=tbRound(tbSum(t.c)/t.c.length);t.c=t.c.map(()=>m)})}];
}
// tahtaya ekleme
function addTableAt(o,p,rect){
  if(boardLocked())return;pushHist();
  let cw=112,rh=36;
  if(rect&&rect.w>=o.c*TB_MINC&&rect.h>=o.r*TB_MINR&&(rect.w>12||rect.h>12)){cw=rect.w/o.c;rh=rect.h/o.r}
  const c=Array.from({length:o.c},()=>tbRound(cw)),r=Array.from({length:o.r},()=>tbRound(rh));
  const W=tbSum(c),H=tbSum(r);
  const n=mkNodeL({shape:'table',fs:15,al:'left',sw:1.5,fill:'#ffffff',w:W,mh:H,x:rect&&rect.w>12?rect.x:snap10(p[0]-W/2),y:rect&&rect.h>12?rect.y:snap10(p[1]-H/2),back:!!o.cont,
    tb:{c,r,t:r.map(()=>c.map(()=>'')),hd:!!o.hd}});
  doc.nodes.push(n);if(editing)endEdit();sel=new Set([n.id]);selEdge=null;render();
}
// satır × sütun seçici (toolbar açılır penceresi)
function tblPickerInit(p){
  const NR=10,NC=10;let cur=[0,0];
  p.innerHTML=`<label class="ck"><input type="checkbox" id="tbHd" checked> Başlık satırı</label><label class="ck"><input type="checkbox" id="tbCont"> Kapsayıcı <small style="color:var(--mute)">(üstüne konan öğeler birlikte taşınır)</small></label><div class="tb-grid" id="tbGrid">${'<i></i>'.repeat(NR*NC)}</div><div class="tb-lbl" id="tbLbl">Satır × sütun seç</div><small style="color:var(--mute);max-width:230px">Seçtikten sonra tahtada tıkla ya da sürükleyerek boyutlandır. Hücre kenarlarını sürükleyerek satır/sütun boyutunu değiştirebilirsin.</small>`;
  const grid=p.querySelector('#tbGrid'),lbl=p.querySelector('#tbLbl'),cells=[...grid.children];
  const hi=(r,c)=>{cur=[r,c];cells.forEach((el,i)=>el.classList.toggle('on',Math.floor(i/NC)<r&&i%NC<c));lbl.textContent=r&&c?r+' × '+c+' (satır × sütun)':'Satır × sütun seç'};
  const at=e=>{const i=cells.indexOf(e.target);return i<0?null:[Math.floor(i/NC)+1,i%NC+1]};
  grid.addEventListener('pointermove',e=>{const a=at(e);if(a)hi(a[0],a[1])});
  grid.addEventListener('pointerleave',()=>hi(0,0));
  grid.addEventListener('click',e=>{const a=at(e);if(!a)return;const g=p.closest('.sh-grp');if(g)g.open=false;
    setPlace({table:{r:a[0],c:a[1],hd:p.querySelector('#tbHd').checked,cont:p.querySelector('#tbCont').checked}})});
}
function tblSvg(n){
  const tb=tbOf(n),R=tb.r.length,C=tb.c.length,sw=Math.max(0,n.sw||0),hf=tb.hf||TB_HF,lh=n.fs*1.3;let h='';
  {let y=0;for(let r=0;r<R;r++){let x=0;for(let c=0;c<C;c++){h+=tblCellSvg(n,tb,r,c,x,y,tb.c[c],tb.r[r]);x+=tb.c[c]}y+=tb.r[r]}}
  if(sw>0&&n.stroke!=='none'){let x=0,y=0,g='';for(let c=0;c<C-1;c++){x+=tb.c[c];g+=`M${r1(x)} 0V${r1(n.h)}`}for(let r=0;r<R-1;r++){y+=tb.r[r];g+=`M0 ${r1(y)}H${r1(n.w)}`}
    h+=`<path d="${g}" fill="none" stroke="${n.stroke}" stroke-width="${sw}"/>`;
    h+=`<path d="${shapePaths('rect',n.w,n.h,sw).d}" fill="none" stroke="${n.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`}
  let y=0;
  for(let r=0;r<R;r++){let x=0;const hd=tb.hd&&r===0;
    for(let c=0;c<C;c++){const t=tb.t[r][c];
      if(t){const cs=tbCS(tb,r,c)||{},pn={...n,text:t,b:hd||cs.b?true:n.b,tc:cs.tc||n.tc,shape:'rect'},lines=wrapLines(pn,Math.max(4,tb.c[c]-16)),
          tx=n.al==='left'?x+8:n.al==='right'?x+tb.c[c]-8:x+tb.c[c]/2,y0=y+(tb.r[r]-lines.length*lh)/2+lh/2;
        h+=`<text font-family="'${esc(n.ff)}', sans-serif" font-size="${n.fs}" font-weight="${pn.b?700:400}" font-style="${n.i?'italic':'normal'}" fill="${pn.tc}" text-anchor="${n.al==='left'?'start':n.al==='right'?'end':'middle'}">`;
        lines.forEach((l,i)=>{h+=`<tspan x="${r1(tx)}" y="${r1(y0+i*lh)}" dominant-baseline="central">${esc(l)||' '}</tspan>`});h+='</text>'}
      x+=tb.c[c]}
    y+=tb.r[r]}
  return h;
}
"""
    rep("rcInit();", "rcInit();\n" + CODE)

    # ================= 2.8.0: hücre biçimleri (dolgu, yazı rengi, kalın, tarama, resim) =================
    # tarama tablo düğümünün kendisine değil hücrelere uygulanır
    rep("&&n.shape!=='image'&&n.shape!=='pt');\nconst hatchCol", "&&n.shape!=='image'&&n.shape!=='pt'&&n.shape!=='table');\nconst hatchCol")
    # PNG / PDF / yazdırma: tablo içeriği (önceden çizilmiyordu)
    rep("    if(n.text&&isVt(n))drawVt(ctx,n);\n    else if(n.text){const p=pads(n)",
        "    if(n.shape==='table')tblCanvas(ctx,n);\n    if(n.text&&isVt(n))drawVt(ctx,n);\n    else if(n.text){const p=pads(n)")
    # siyah-beyaz baskı
    rep("hc:n.ht?'#000000':n.hc})):j.nodes", "hc:n.ht?'#000000':n.hc,tb:n.tb?tblBW(n.tb):n.tb})):j.nodes")
    # görseller: hücre resimleri de kaydedilsin / yüklensin
    rep("for(const b of proj.boards)for(const n of b.nodes)if(n.imgId&&!proj.assets[n.imgId])need.add(n.imgId);",
        "for(const b of proj.boards)for(const n of b.nodes)for(const a of nAssets(n))if(!proj.assets[a])need.add(a);")
    rep("for(const n of (list||doc.nodes))if(n.shape==='image'&&n.imgId)ids.add(n.imgId);",
        "for(const n of (list||doc.nodes)){if(n.shape==='image'&&n.imgId)ids.add(n.imgId);if(n.shape==='table')for(const a of nAssets(n))ids.add(a)}")
    rep("for(const b of proj.boards)for(const n of b.nodes)if(n.imgId&&proj.assets[n.imgId])used[n.imgId]=proj.assets[n.imgId];",
        "for(const b of proj.boards)for(const n of b.nodes)for(const a of nAssets(n))if(proj.assets[a])used[a]=proj.assets[a];")
    # biçim çubuğu: dolgu / yazı rengi / kalın → seçili hücreler; bütün tabloya dolgu → başlık dahil
    rep("function setNodes(k,v){const all=", "function setNodes(k,v){if((k==='fill'||k==='tc'||k==='b')&&tblFmt(k,v))return;const all=")
    rep("for(const n of ns){if(k==='shape'&&n.shape==='image')continue;n[k]=v;",
        "for(const n of ns){if(k==='shape'&&n.shape==='image')continue;n[k]=v;if(n.shape==='table')tblWhole(n,k,v);")
    rep("  const setHatch=(k,v)=>{const ns=", "  const setHatch=(k,v)=>{if(tblHatch(k,v))return;const ns=")
    rep("    setSw($('#fTc'),n.tc);setSw($('#fFill'),n.fill);", "    setSw($('#fTc'),n.tc);setSw($('#fFill'),n.fill);tblFmtSync(n,ns);")
    rep('<option value="3">Kalın</option></select></div>\n',
        '<option value="3">Kalın</option></select></div>\n      <button class="tg" id="fCimg" hidden title="Seçili hücrelere resim ekle">Hücre resmi</button>\n')
    rep("  $('#fHw').onchange=e=>setHatch('hw',+e.target.value);", "  $('#fHw').onchange=e=>setHatch('hw',+e.target.value);\n  $('#fCimg').onclick=()=>tblPickImg();")
    # klavye: seçili hücrelerde Delete = yazıyı sil, Esc = hücre seçimini bırak, oklar = hücre değiştir, yazmak = düzenle
    rep("  if(k==='Delete'||k==='Backspace'){if(sel.size||selEdge){e.preventDefault();delSel()}return}",
        "  if(!editing&&tblKey(e,k,mod))return;\n  if(k==='Delete'||k==='Backspace'){if(sel.size||selEdge){e.preventDefault();delSel()}return}")
    # fare: seçili tabloda hücreye tıkla = hücre seç, Shift+tık = aralık
    rep("  if(nd){const id=nd.dataset.id;if(editing===id){if(tbEd){",
        "  if(nd&&e.button===0&&!editing&&tblCellDown(e,nd,t))return;\n  if(nd){const id=nd.dataset.id;if(editing===id){if(tbEd){")
    # sağ tık: hücreyi seç, "Hücre" alt menüsü
    rep("  if(nd){const id=nd.dataset.id;if(!sel.has(id)){sel=new Set(grpIds(id));selEdge=null}render();const n=get(id),lt=linkTarget(n);",
        "  if(nd){const id=nd.dataset.id;if(!sel.has(id)){sel=new Set(grpIds(id));selEdge=null}tblCtxCell(e,nd);render();const n=get(id),lt=linkTarget(n);")
    rep("      ...(n.shape==='table'?[{l:'Tablo',k:'▸',run:()=>showCtx(e.clientX,e.clientY,tblItems(n,e)),en:()=>!isL(n)&&!doc.locked}]:[]),",
        "      ...(n.shape==='table'?[{l:'Hücre',k:tblSelCount()+' hücre ▸',run:()=>showCtx(e.clientX,e.clientY,tblCellItems(n,e)),en:()=>!isL(n)&&!doc.locked},{l:'Tablo',k:'▸',run:()=>showCtx(e.clientX,e.clientY,tblItems(n,e)),en:()=>!isL(n)&&!doc.locked}]:[]),")
    CODE2 = r"""
/* ---------- 2.8.0: hücre biçimleri ---------- */
let tbSel=null; // {id,a:[r,c],b:[r,c]} — seçili hücre aralığı
const tbCS=(tb,r,c)=>(tb.s&&tb.s[r]&&tb.s[r][c])||null;
const tbCellFill=(tb,r,c)=>{const s=tbCS(tb,r,c);return s&&s.f?s.f:(tb.hd&&r===0?(tb.hf||TB_HF):null)};
const tbHatchOn=s=>!!(s&&s.ht&&HATCH.some(h=>h[0]===s.ht));
const tbHN=(n,s,w,h)=>({ht:s.ht,hg:s.hg||8,hw:s.hw||1,hc:s.hc||(n.stroke&&n.stroke!=='none'?n.stroke:'#1c2230'),w,h,stroke:n.stroke});
function nAssets(n){const a=[];if(n.imgId)a.push(n.imgId);if(n.tb&&Array.isArray(n.tb.s))for(const row of n.tb.s)if(Array.isArray(row))for(const x of row)if(x&&x.img)a.push(x.img);return a}
function tbCSet(tb,r,c,k,v){
  if(!tb.s)tb.s=tb.r.map(()=>tb.c.map(()=>null));
  const o={...(tb.s[r][c]||{})};
  if(v==null||v===''||v===false)delete o[k];else o[k]=v;
  if(k==='ht'){if(v){o.hg=o.hg||8;o.hw=o.hw||1}else{delete o.hc;delete o.hg;delete o.hw}}
  if(k==='img'&&!v)delete o.fit;
  tb.s[r][c]=Object.keys(o).length?o:null;
  if(tb.s.every(row=>row.every(x=>!x)))delete tb.s;
}
function tbRange(){
  if(!tbSel)return null;const n=get(tbSel.id);if(!n||n.shape!=='table')return null;const tb=tbOf(n),R=tb.r.length-1,C=tb.c.length-1,cl=(v,m)=>Math.max(0,Math.min(m,v));
  const a=[cl(tbSel.a[0],R),cl(tbSel.a[1],C)],b=[cl(tbSel.b[0],R),cl(tbSel.b[1],C)];
  return {n,tb,r0:Math.min(a[0],b[0]),r1:Math.max(a[0],b[0]),c0:Math.min(a[1],b[1]),c1:Math.max(a[1],b[1])};
}
// biçim hedefi: seçili hücreler (ya da düzenlenen hücre)
function tbTargets(){
  if(tbSel&&sel.size===1&&sel.has(tbSel.id)&&!selEdge){const q=tbRange();if(q){const cells=[];for(let r=q.r0;r<=q.r1;r++)for(let c=q.c0;c<=q.c1;c++)cells.push([r,c]);return {n:q.n,tb:q.tb,cells}}}
  return null;
}
const tblSelCount=()=>{const T=tbTargets();return T?T.cells.length:0};
function tblApply(T,f,msg){if(isL(T.n)||boardLocked()){lockMsg();render();return}if(editing&&tbEd)tblCommitCell(T.n);pushHist();for(const [r,c] of T.cells)f(r,c);render();if(msg)toast(msg)}
function tblFmt(k,v){const T=tbTargets();if(!T)return false;
  const key=k==='fill'?'f':k;tblApply(T,(r,c)=>tbCSet(T.tb,r,c,key,k==='b'?!!v:v));return true}
// bütün tabloya uygulanınca hücrelerdeki tek tek ayarlar temizlenir; dolgu başlık satırını da kapsar
function tblWhole(n,k,v){const tb=tbOf(n),key=k==='fill'?'f':k;
  if(k==='fill'&&tb.hd)tb.hf=v;
  if(tb.s)for(let r=0;r<tb.r.length;r++)for(let c=0;c<tb.c.length;c++)if(tbCS(tb,r,c))tbCSet(tb,r,c,key,null)}
function tblHatch(k,v){
  let T=tbTargets();
  const tables=[...sel].map(get).filter(n=>n&&n.shape==='table');
  if(!T&&!tables.length)return false;
  const others=T?[]:[...sel].map(get).filter(n=>n&&n.shape!=='table'&&n.shape!=='pt'&&!isL(n)&&!isSym(n)&&n.shape!=='image');
  const jobs=T?[T]:tables.filter(n=>!isL(n)).map(n=>{const tb=tbOf(n),cells=[];for(let r=0;r<tb.r.length;r++)for(let c=0;c<tb.c.length;c++)cells.push([r,c]);return {n,tb,cells}});
  if(!jobs.length&&!others.length){lockMsg();render();return true}
  if(boardLocked())return true;pushHist();
  for(const J of jobs)for(const [r,c] of J.cells){if(k!=='ht'&&!tbHatchOn(tbCS(J.tb,r,c)))continue;tbCSet(J.tb,r,c,k,v)}
  for(const n of others){if(v===''&&k==='ht')delete n.ht;else n[k]=v;if(k==='ht'&&v){if(!n.hg)n.hg=8;if(!n.hw)n.hw=1}}
  render();return true}
function tblFmtSync(n,ns){
  const T=tbTargets(),b=$('#fCimg');b.hidden=!T;
  if(n.shape!=='table')return;
  const tb=tbOf(n),[r,c]=T?T.cells[0]:[0,tb.hd&&tb.r.length>1?1:0],cs=tbCS(tb,r,c)||{},on=tbHatchOn(cs);
  if(T){setSw($('#fFill'),tbCellFill(tb,r,c)||n.fill);setSw($('#fTc'),cs.tc||n.tc)}
  $('#fHt').closest('.fld').hidden=false;$('#fHt').value=on?cs.ht:'';$('#fHc').hidden=!on;$('#fHgF').hidden=!on;$('#fHwF').hidden=!on;
  if(on){const h=tbHN(n,cs,0,0);setSw($('#fHc'),h.hc);$('#fHg').value=String([4,6,8,12,18].reduce((a,b)=>Math.abs(b-h.hg)<Math.abs(a-h.hg)?b:a));$('#fHw').value=String([.5,1,2,3].reduce((a,b)=>Math.abs(b-h.hw)<Math.abs(a-h.hw)?b:a))}
  b.title=T?(T.cells.length+' hücreye resim ekle'):'';
}
// ekranda hücre katmanları: dolgu, tarama, resim (yazının altında)
function tblLayers(n,tb,box){
  const R=tb.r.length,C=tb.c.length;let key='',html='';
  for(let r=0;r<R;r++)for(let c=0;c<C;c++){const f=tbCellFill(tb,r,c),s=tbCS(tb,r,c)||{},ho=tbHatchOn(s),im=s.img&&proj.assets[s.img]?s.img:'';
    if(!f&&!ho&&!im)continue;
    const H=ho?tbHN(n,s,0,0):null;key+=`${r},${c},${f},${ho?[H.ht,H.hg,H.hw,H.hc].join('/'):''},${im},${s.fit||''},${s.io||''};`;
    const pid=`th-${n.id}-${r}-${c}`;
    html+=`<div class="tbx" style="grid-row:${r+1}/${r+2};grid-column:${c+1}/${c+2};${f&&f!=='none'?'background:'+f:''}">`
      +(ho?`<svg><defs>${hatchDef(pid,H)}</defs><rect width="100%" height="100%" fill="url(#${pid})"/></svg>`:'')
      +(im?`<img alt="" draggable="false" src="${proj.assets[im]}" style="object-fit:${s.fit==='cover'?'cover':'contain'}${imgOp(s)<1?';opacity:'+imgOp(s):''}">`:'')+'</div>'}
  const have=box.querySelectorAll(':scope>.tbx');
  if(box.dataset.ok===key&&have.length===(html.match(/class="tbx"/g)||[]).length)return;
  have.forEach(x=>x.remove());box.dataset.ok=key;if(html)box.insertAdjacentHTML('beforeend',html);
}
function tblCellSvg(n,tb,r,c,x,y,w,h){
  const f=tbCellFill(tb,r,c),s=tbCS(tb,r,c)||{};let o='';
  if(f&&f!=='none')o+=`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${f}"/>`;
  if(tbHatchOn(s)){const pid=`th${n.id}-${r}-${c}`;o+=`<defs>${hatchDef(pid,tbHN(n,s,w,h))}</defs><rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="url(#${pid})"/>`}
  if(s.img&&proj.assets[s.img])o+=`<image href="${proj.assets[s.img]}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" preserveAspectRatio="xMidYMid ${s.fit==='cover'?'slice':'meet'}"${imgOp(s)<1?` opacity="${imgOp(s)}"`:''}/>`;
  return o;
}
// PNG / PDF / yazdırma
function tblCanvas(ctx,n){
  const tb=tbOf(n),R=tb.r.length,C=tb.c.length,sw=Math.max(0,n.sw||0),lh=n.fs*1.3;
  let y=0;for(let r=0;r<R;r++){let x=0;for(let c=0;c<C;c++){const w=tb.c[c],h=tb.r[r],f=tbCellFill(tb,r,c),s=tbCS(tb,r,c)||{};
      if(f&&f!=='none'){ctx.fillStyle=f;ctx.fillRect(x,y,w,h)}
      if(tbHatchOn(s)){ctx.save();ctx.translate(x,y);const P=new Path2D(`M0 0H${w}V${h}H0Z`);hatchCanvas(ctx,tbHN(n,s,w,h),P);ctx.restore()}
      if(s.img){const im=assetImg(s.img);if(im&&im.complete&&im.naturalWidth){const k=s.fit==='cover'?Math.max(w/im.naturalWidth,h/im.naturalHeight):Math.min(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*k,ih=im.naturalHeight*k;
        ctx.save();ctx.globalAlpha*=imgOp(s);ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih);ctx.restore()}}
      x+=w}y+=tb.r[r]}
  if(sw>0&&n.stroke!=='none'){ctx.save();ctx.strokeStyle=n.stroke;ctx.lineWidth=sw;ctx.beginPath();let x=0;for(let c=0;c<C-1;c++){x+=tb.c[c];ctx.moveTo(x,0);ctx.lineTo(x,n.h)}let yy=0;for(let r=0;r<R-1;r++){yy+=tb.r[r];ctx.moveTo(0,yy);ctx.lineTo(n.w,yy)}ctx.stroke();
    ctx.lineJoin='round';ctx.stroke(new Path2D(shapePaths('rect',n.w,n.h,sw).d));ctx.restore()}
  y=0;for(let r=0;r<R;r++){let x=0;const hd=tb.hd&&r===0;
    for(let c=0;c<C;c++){const t=tb.t[r][c];
      if(t){const cs=tbCS(tb,r,c)||{},pk=n.pk>0?n.pk:1,pn={...n,text:t,b:hd||cs.b?true:n.b,tc:cs.tc||n.tc,shape:'rect'},lines=wrapLines(pn,Math.max(4,tb.c[c]-16*pk)),
          tx=n.al==='left'?x+8*pk:n.al==='right'?x+tb.c[c]-8*pk:x+tb.c[c]/2,y0=y+(tb.r[r]-lines.length*lh)/2+lh/2;
        ctx.save();ctx.font=fontCss(pn);ctx.fillStyle=pn.tc;ctx.textBaseline='middle';ctx.textAlign=n.al;
        lines.forEach((l,i)=>ctx.fillText(l,tx,y0+i*lh+n.fs*.04));ctx.restore()}
      x+=tb.c[c]}
    y+=tb.r[r]}
}
function tblBW(tb){const t=JSON.parse(JSON.stringify(tb));if(Array.isArray(t.s))for(const row of t.s)if(Array.isArray(row))for(const x of row)if(x){if(x.f&&x.f!=='none')x.f='#ffffff';if(x.tc)x.tc='#000000';if(x.hc)x.hc='#000000'}return t}
// fare / klavye
function tblCellDown(e,nd,t){
  const id=nd.dataset.id,n=get(id);if(!n||n.shape!=='table'){return false}
  const tc=t.closest('.tbc'),solo=sel.size===1&&sel.has(id)&&!selEdge;
  if(!tc||!solo||isL(n)){tbSel=null;return false}
  const rc=[+tc.dataset.r,+tc.dataset.c];
  if(e.shiftKey){e.preventDefault();tbSel=tbSel&&tbSel.id===id?{id,a:tbSel.a,b:rc}:{id,a:rc,b:rc};render();return true}
  tbSel={id,a:rc,b:rc};return false; // tablo yine sürüklenebilir
}
function tblCtxCell(e,nd){
  const n=get(nd.dataset.id);if(!n||n.shape!=='table')return;const tc=e.target.closest('.tbc');if(!tc){if(!(tbSel&&tbSel.id===n.id))tbSel=null;return}
  const r=+tc.dataset.r,c=+tc.dataset.c,q=tbSel&&tbSel.id===n.id?tbRange():null;
  if(!(q&&r>=q.r0&&r<=q.r1&&c>=q.c0&&c<=q.c1))tbSel={id:n.id,a:[r,c],b:[r,c]};
}
function tblKey(e,k,mod){
  const T=tbTargets();if(!T)return false;const n=T.n,tb=T.tb;
  if(k==='Escape'){e.preventDefault();tbSel=null;render();return true}
  if((k==='Delete'||k==='Backspace')&&!mod){e.preventDefault();if(isL(n)||boardLocked()){lockMsg();return true}pushHist();for(const [r,c] of T.cells)tb.t[r][c]='';render();toast(T.cells.length+' hücrenin yazısı silindi');return true}
  if(k.startsWith('Arrow')&&!mod&&!e.altKey){e.preventDefault();const dr=k==='ArrowUp'?-1:k==='ArrowDown'?1:0,dc=k==='ArrowLeft'?-1:k==='ArrowRight'?1:0,cl=(v,m)=>Math.max(0,Math.min(m,v));
    const b=[cl(tbSel.b[0]+dr,tb.r.length-1),cl(tbSel.b[1]+dc,tb.c.length-1)];tbSel=e.shiftKey?{id:n.id,a:tbSel.a,b}:{id:n.id,a:b,b};render();return true}
  if(k==='Tab'){e.preventDefault();const [r,c]=tbSel.b;let nr=r,nc=c+(e.shiftKey?-1:1);if(nc>=tb.c.length){nc=0;nr=Math.min(tb.r.length-1,r+1)}if(nc<0){nc=tb.c.length-1;nr=Math.max(0,r-1)}tbSel={id:n.id,a:[nr,nc],b:[nr,nc]};render();return true}
  const q=tbRange();
  if(k==='Enter'||k==='F2'){e.preventDefault();tblEdit(n.id,q.r0,q.c0);return true}
  if(k.length===1&&!mod&&!e.altKey){e.preventDefault();tblEdit(n.id,q.r0,q.c0,k);return true}
  return false}
function tblPickImg(T){
  T=T||tbTargets();if(!T)return;if(isL(T.n)||boardLocked()){lockMsg();return}
  const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.hidden=true;document.body.appendChild(inp);
  inp.onchange=async()=>{const f=inp.files&&inp.files[0];inp.remove();if(!f)return;let url;try{url=await readURL(f)}catch(err){toast(err.message);return}
    if(!/^data:image\//.test(url)){toast('Bu dosya resim değil');return}
    const id=addAsset(url);tblApply(T,(r,c)=>{tbCSet(T.tb,r,c,'img',id);if(!tbCS(T.tb,r,c).fit)tbCSet(T.tb,r,c,'fit','contain')},T.cells.length>1?T.cells.length+' hücreye resim eklendi':'Hücreye resim eklendi')};
  inp.click();
}
function tblCellItems(n,e){
  const T=tbTargets();if(!T)return [];const tb=T.tb,[r0,c0]=T.cells[0],s0=tbCS(tb,r0,c0)||{},x=e.clientX,y=e.clientY,at={getBoundingClientRect:()=>({left:x,right:x,top:y,bottom:y})};
  const hasImg=T.cells.some(([r,c])=>(tbCS(tb,r,c)||{}).img),hasHt=T.cells.some(([r,c])=>tbHatchOn(tbCS(tb,r,c)));
  const set=(k,v,msg)=>tblApply(T,(r,c)=>tbCSet(tb,r,c,k,v),msg);
  const htItems=()=>HATCH.map(([v,l])=>({l:(((s0.ht||'')===v)?'✓ ':'')+l,run:()=>set('ht',v)})).concat(['-',{l:'Tarama rengi…',run:()=>openColor(at,col=>tblApply(T,(r,c)=>{if(tbHatchOn(tbCS(tb,r,c)))tbCSet(tb,r,c,'hc',col)}),false),en:()=>hasHt}]);
  const q=tbRange();
  return [
    {l:'Dolgu rengi…',run:()=>openColor(at,col=>set('f',col),true)},
    {l:'Yazı rengi…',run:()=>openColor(at,col=>set('tc',col),false)},
    {l:(s0.b?'✓ ':'')+'Kalın',run:()=>set('b',!s0.b)},
    {l:'Tarama',k:'▸',run:()=>showCtx(x,y,htItems())},'-',
    {l:hasImg?'Resmi değiştir…':'Resim ekle…',run:()=>tblPickImg(T)},
    {l:(s0.img&&s0.fit!=='cover'?'✓ ':'')+'Resim: hücreye sığdır',run:()=>tblApply(T,(r,c)=>{if((tbCS(tb,r,c)||{}).img)tbCSet(tb,r,c,'fit','contain')}),en:()=>hasImg},
    {l:(s0.img&&s0.fit==='cover'?'✓ ':'')+'Resim: hücreyi doldur (kırp)',run:()=>tblApply(T,(r,c)=>{if((tbCS(tb,r,c)||{}).img)tbCSet(tb,r,c,'fit','cover')}),en:()=>hasImg},
    {l:'Resmi kaldır',run:()=>set('img',null),en:()=>hasImg},'-',
    {l:'Hücre biçimini temizle',run:()=>tblApply(T,(r,c)=>{if(tb.s)tb.s[r][c]=null},'Hücre biçimi temizlendi')},'-',
    {l:'Satırı seç',run:()=>{tbSel={id:n.id,a:[q.r0,0],b:[q.r1,tb.c.length-1]};render()}},
    {l:'Sütunu seç',run:()=>{tbSel={id:n.id,a:[0,q.c0],b:[tb.r.length-1,q.c1]};render()}},
    {l:'Tüm hücreleri seç',run:()=>{tbSel={id:n.id,a:[0,0],b:[tb.r.length-1,tb.c.length-1]};render()}}];
}
"""
    rep("rcInit();", "rcInit();\n" + CODE2)
    return s
