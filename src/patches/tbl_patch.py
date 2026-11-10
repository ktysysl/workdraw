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
    rep("n.mh=n.shape==='image'?Math.round(n.w*(n.ar||1)):symFixed(n)?symMinH(n):Math.max(ar_?5:24,sn(drag.h0+dy))}render();return}",
        "n.mh=n.shape==='image'?Math.round(n.w*(n.ar||1)):symFixed(n)?symMinH(n):Math.max(ar_?5:24,sn(drag.h0+dy));if(n.shape==='table')tblResizeTo(n,n.w,n.mh)}render();return}")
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
        "        for(let r=0;r<tb.r.length;r++){let xx=n.x;for(let c=0;c<tb.c.length;c++){const cw=tb.c[c]/PXI,ch=tb.r[r]/PXI,cid=sid++,hdc=tb.hd&&r===0,cf=hdc?tb.hf||TB_HF:n.fill;\n"
        "          const cxf=`<Cell N=\"PinX\" V=\"${vn(X(xx+tb.c[c]/2))}\"/><Cell N=\"PinY\" V=\"${vn(Y(yy+tb.r[r]/2))}\"/><Cell N=\"Width\" V=\"${vn(cw)}\"/><Cell N=\"Height\" V=\"${vn(ch)}\"/><Cell N=\"LocPinX\" V=\"${vn(cw/2)}\" F=\"Width*0.5\"/><Cell N=\"LocPinY\" V=\"${vn(ch/2)}\" F=\"Height*0.5\"/><Cell N=\"Angle\" V=\"0\"/>`;\n"
        "          const cfill=cf&&cf!=='none'?`<Cell N=\"FillForegnd\" V=\"${vcol(cf)}\"/><Cell N=\"FillPattern\" V=\"1\"/>`:'<Cell N=\"FillPattern\" V=\"0\"/>';\n"
        "          const cn={...n,text:tb.t[r][c]||'',b:hdc?true:n.b,w:tb.c[c],h:tb.r[r],mh:tb.r[r],shape:'rect'};\n"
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
  tb.t.length=tb.r.length;return tb;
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
  const cells=box.children,hf=tb.hf||TB_HF;
  for(let r=0;r<R;r++)for(let c=0;c<C;c++){const el2=cells[r*C+c],hd=tb.hd&&r===0;
    el2.className='tbc'+(c===C-1?' lc':'')+(r===R-1?' lr':'')+(hd?' hd':'');
    el2.style.textAlign=n.al;el2.style.background=hd?hf:'';
    const ed=tbEd&&tbEd.id===n.id&&tbEd.r===r&&tbEd.c===c;
    if(!ed&&el2.textContent!==tb.t[r][c])el2.textContent=tb.t[r][c]}
  // yazısı sığmayan satırlar büyür
  let grown=false;for(let r=0;r<R;r++){const hh=cells[r*C].offsetHeight;if(hh>tb.r[r]+.5){tb.r[r]=Math.ceil(hh*100)/100;grown=true}}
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
  tbEd={id,r,c};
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
    if(r>=tb.r.length){tblCommitCell(n);tb.r.push(tb.r[tb.r.length-1]);tb.t.push(tb.c.map(()=>''));r=tb.r.length-1}}
  tblEdit(editing,r,c);
}
// satır / sütun işlemleri
function tblOp(n,f){if(boardLocked()||isL(n))return;if(editing)endEdit();pushHist();f(tbOf(n));render()}
const tblAddRow=(n,at,after)=>tblOp(n,tb=>{const i=after?at+1:at;tb.r.splice(i,0,tb.r[at]);tb.t.splice(i,0,tb.c.map(()=>''));if(tb.hd&&!after&&at===0)tb.hd=true});
const tblAddCol=(n,at,after)=>tblOp(n,tb=>{const i=after?at+1:at;tb.c.splice(i,0,tb.c[at]);for(const row of tb.t)row.splice(i,0,'')});
const tblDelRow=(n,r)=>{if(tbOf(n).r.length<2){toast('Tabloda en az bir satır kalmalı');return}tblOp(n,tb=>{tb.r.splice(r,1);tb.t.splice(r,1)})};
const tblDelCol=(n,c)=>{if(tbOf(n).c.length<2){toast('Tabloda en az bir sütun kalmalı');return}tblOp(n,tb=>{tb.c.splice(c,1);for(const row of tb.t)row.splice(c,1)})};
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
  if(tb.hd)h+=`<rect x="0" y="0" width="${r1(n.w)}" height="${r1(tb.r[0])}" fill="${hf}"/>`;
  if(sw>0&&n.stroke!=='none'){let x=0,y=0,g='';for(let c=0;c<C-1;c++){x+=tb.c[c];g+=`M${r1(x)} 0V${r1(n.h)}`}for(let r=0;r<R-1;r++){y+=tb.r[r];g+=`M0 ${r1(y)}H${r1(n.w)}`}
    h+=`<path d="${g}" fill="none" stroke="${n.stroke}" stroke-width="${sw}"/>`;
    h+=`<path d="${shapePaths('rect',n.w,n.h,sw).d}" fill="none" stroke="${n.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`}
  let y=0;
  for(let r=0;r<R;r++){let x=0;const hd=tb.hd&&r===0;
    for(let c=0;c<C;c++){const t=tb.t[r][c];
      if(t){const pn={...n,text:t,b:hd?true:n.b,shape:'rect'},lines=wrapLines(pn,Math.max(4,tb.c[c]-16)),
          tx=n.al==='left'?x+8:n.al==='right'?x+tb.c[c]-8:x+tb.c[c]/2,y0=y+(tb.r[r]-lines.length*lh)/2+lh/2;
        h+=`<text font-family="'${esc(n.ff)}', sans-serif" font-size="${n.fs}" font-weight="${pn.b?700:400}" font-style="${n.i?'italic':'normal'}" fill="${n.tc}" text-anchor="${n.al==='left'?'start':n.al==='right'?'end':'middle'}">`;
        lines.forEach((l,i)=>{h+=`<tspan x="${r1(tx)}" y="${r1(y0+i*lh)}" dominant-baseline="central">${esc(l)||' '}</tspan>`});h+='</text>'}
      x+=tb.c[c]}
    y+=tb.r[r]}
  return h;
}
"""
    rep("rcInit();", "rcInit();\n" + CODE)
    return s
