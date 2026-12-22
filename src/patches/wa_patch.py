def patch(s):
    def rep(o,n,cnt=1):
        nonlocal s
        assert s.count(o)==cnt,(s.count(o),o[:100])
        s=s.replace(o,n)
    # ---------- tablo: eski (daha büyük) min-yükseklik satırları geri şişirmesin ----------
    rep("  n.w=tbRound(tbSum(tb.c));n.mh=tbRound(tbSum(tb.r));\n  el.style.width=n.w+'px';",
        "  n.w=tbRound(tbSum(tb.c));n.mh=tbRound(tbSum(tb.r));\n  el.style.width=n.w+'px';el.style.minHeight=n.mh+'px';")
    # ---------- iç boşluklar (pk) ölçeğe uysun: küçültülen kutuda yazı gereksiz sarılmasın ----------
    rep("function pads(n){\n  if(isSym(n))return symPads(n);\n  switch(n.shape){",
        "function pads(n){if(n.fz&&!isSym(n))return {t:0,b:0,l:n.al==='left'&&n.fp||1,r:n.al==='right'&&n.fp||1};const q=pads0(n),k=+n.pk;if(isSym(n)||!(k>0)||Math.abs(k-1)<.002)return q;const pr=n.shape==='diamond'||n.shape==='ellipse'||n.shape==='hexagon'||n.shape==='para';return {t:q.t*k,b:q.b*k,l:pr?q.l:q.l*k,r:pr?q.r:q.r*k}}\nfunction pads0(n){\n  if(isSym(n))return symPads(n);\n  switch(n.shape){")
    rep("function vpads(n){ // dikey yazıda ekran üzerindeki iç boşluklar\n",
        "function vpads(n){const q=vpads0(n),k=+n.pk;if(!(k>0)||Math.abs(k-1)<.002)return q;const pr=n.shape==='diamond'||n.shape==='ellipse'||n.shape==='cyl';return {t:pr?q.t:q.t*k,b:pr?q.b:q.b*k,l:q.l*k,r:q.r*k}}\nfunction vpads0(n){ // dikey yazıda ekran üzerindeki iç boşluklar\n")
    rep(".tbc{box-sizing:border-box;min-width:0;padding:4px 8px;",".tbc{box-sizing:border-box;min-width:0;padding:calc(4px*var(--tbk,1)) calc(8px*var(--tbk,1));")
    rep("--tbw:${sw}px;--tbs:${stroke}`;","--tbw:${sw}px;--tbs:${stroke};--tbk:${n.pk>0?n.pk:1}`;")
    rep("lines=wrapLines(pn,Math.max(4,tb.c[c]-16)),\n          tx=n.al==='left'?x+8:n.al==='right'?x+tb.c[c]-8:x+tb.c[c]/2,",
        "lines=wrapLines(pn,Math.max(4,tb.c[c]-16*(n.pk>0?n.pk:1))),\n          tx=n.al==='left'?x+8*(n.pk>0?n.pk:1):n.al==='right'?x+tb.c[c]-8*(n.pk>0?n.pk:1):x+tb.c[c]/2,")
    rep("<dt>Cetvel</dt><dd>Sol üst köşeye tıkla: çizim ölçeği (1:50, 1:100…) · Görünüm → Cetvel</dd>",
        "<dt>Cetvel</dt><dd>Sol üst köşeye tıkla: çizim ölçeği (1:50, 1:100…) · Görünüm → Cetvel</dd>\n        <dt>Çalışma alanı</dt><dd>Alan menüsü: A0–A6 ya da cm · px · inç ile alan çiz; çizimi alana sığdır, ger, taşı · başlığından sürükle: içindekilerle taşı (Alt: yalnız alan)</dd>")
    # ---------- veri: tahta alanları kaydedilsin ----------
    rep("lyA:b.lyA,\n","lyA:b.lyA,wa:Array.isArray(b.wa)?b.wa.map(a=>({...a})):undefined,waOff:!!b.waOff||undefined,scale:+b.scale>0&&+b.scale!==1?+b.scale:undefined,\n")
    # ---------- katman: çerçeveler en altta, işaretler çizgilerin üstünde ----------
    rep('    <div id="world">\n      <div id="nodesBack"></div>','    <div id="world">\n      <div id="waL"></div>\n      <div id="nodesBack"></div>')
    rep('      <div id="nodes"></div>\n      <svg id="overlay"></svg>','      <div id="nodes"></div>\n      <svg id="waO"></svg>\n      <svg id="overlay"></svg>')
    PANEL="""    <aside class="wap" id="waP" hidden aria-label="Çakışma kontrolü"><header><b>Çakışma kontrolü</b><span class="sp"></span><button class="tg" id="waPx" aria-label="Kapat">×</button></header>
      <div class="wap-s"><label>Alan dışı kontrolü <select id="waPa"></select></label><label style="margin-top:5px"><input type="checkbox" id="waPt"> Hafif örtüşmeleri yoksay (en çok %30)</label><div id="waPsum"></div></div>
      <div class="wap-l" id="waPl"></div>
      <footer><button class="btn" id="waPr" title="Yeniden tara">Tara</button><button class="btn" id="waPsep" title="Üst üste binen şekilleri en az hareketle birbirinden ayırır (geri alınabilir)">Çakışanları ayır</button><button class="btn" id="waPin" title="Alan dışında kalan şekilleri alanın içine çeker">Alana çek</button></footer></aside>
"""
    rep('    <div id="world">\n',PANEL+'    <div id="world">\n')
    # ---------- CSS ----------
    CSS=r"""
/* 2.4.0: çalışma alanı */
#waL{position:absolute;left:0;top:0;z-index:0;pointer-events:none;--iz:1;--wa-c:#2f80ed}
#waO{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none;z-index:3}
.wa{position:absolute;box-sizing:border-box;border:calc(2px*var(--iz)) solid var(--wa-c);background:rgba(47,128,237,.05);pointer-events:none}
.wa.act{border-width:calc(3px*var(--iz));background:rgba(47,128,237,.08)}
.wa-m{position:absolute;pointer-events:none;border:calc(1px*var(--iz)) dashed rgba(47,128,237,.55)}
.wa-chip{position:absolute;left:calc(-2px*var(--iz));top:0;transform-origin:0 100%;transform:translateY(-100%) scale(var(--iz));white-space:nowrap;pointer-events:auto;cursor:grab;background:var(--wa-c);color:#fff;font:600 12px/1 system-ui,sans-serif;padding:6px 10px;border-radius:7px 7px 0 0;user-select:none;touch-action:none}
.wa-chip:active{cursor:grabbing}
.wa-chip small{font-weight:500;opacity:.9;margin-left:6px}
.wa-rz{position:absolute;right:0;bottom:0;width:18px;height:18px;transform-origin:100% 100%;transform:scale(var(--iz));pointer-events:auto;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 52%,var(--wa-c) 52%)}
.wad{width:min(520px,calc(100vw - 24px));max-width:100%;max-height:calc(100vh - 32px);overflow:auto}
.wad label.pf{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:600;color:var(--mute);margin-top:10px}
.wad input[type=text],.wad select{font:inherit;font-size:14px;padding:7px 9px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:inherit;width:100%;box-sizing:border-box}
.wad .wa-r2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.wad .wa-r3{display:grid;grid-template-columns:1fr 1fr 90px;gap:10px}
.wad .ck{display:flex;gap:8px;align-items:flex-start;font-size:13px;margin-top:10px;line-height:1.35}.wad .ck input{margin-top:2px}
.wad .wa-note{font-size:12.5px;color:var(--mute);margin:8px 0 2px;line-height:1.45}
.wad .wa-note.warn{color:#b9770e}.wad .wa-note.bad{color:#c0392b}
.wad .row{margin-top:14px}
.wap{position:absolute;left:12px;top:32px;z-index:9;width:310px;max-height:min(76%,560px);display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--line);border-radius:12px;box-shadow:var(--shadow);font-size:13px}
.wap header{display:flex;align-items:center;gap:6px;padding:9px 10px 7px}.wap header .sp{flex:1}
.wap .tg{border:0;background:none;color:inherit;font-size:18px;cursor:pointer;line-height:1}
.wap-s{padding:0 10px 8px;border-bottom:1px solid var(--line)}.wap-s label{display:flex;gap:6px;align-items:center;font-size:12px;color:var(--mute)}.wap-s select{flex:1;min-width:0;font:inherit;font-size:12px;padding:3px 5px;border:1px solid var(--line);border-radius:6px;background:var(--panel);color:inherit}
#waPsum{margin-top:6px;font-size:12.5px}
.wap-l{overflow:auto;padding:4px 6px;flex:1}
.wap-l h4{margin:8px 4px 3px;font-size:11.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--mute)}
.wap-l button{display:block;width:100%;text-align:left;border:0;background:none;color:inherit;font:inherit;font-size:12.5px;padding:5px 6px;border-radius:6px;cursor:pointer}
.wap-l button:hover{background:var(--hover,rgba(127,127,127,.14))}
.wap-l .ok{padding:10px 6px;color:#1e8449}
.wap footer{display:flex;gap:6px;flex-wrap:wrap;padding:8px 10px;border-top:1px solid var(--line)}
.wap footer .btn{font-size:12px;padding:5px 9px}
"""
    rep("#rotMenu{min-width:200px}","#rotMenu{min-width:200px}"+CSS)
    # ---------- iletişim kutuları ----------
    HTML="""<div class="modal" id="waDlg" hidden><div role="dialog" aria-modal="true" aria-labelledby="waT" class="wad">
  <h3 id="waT">Çalışma alanı</h3>
  <label class="pf">Ad<input type="text" id="waNm" maxlength="40" autocomplete="off" spellcheck="false"></label>
  <div class="wa-r2"><label class="pf">Kağıt / ekran boyutu<select id="waPs"><optgroup label="Kağıt (ISO)"><option value="A0">A0 · 841 × 1189 mm</option><option value="A1">A1 · 594 × 841 mm</option><option value="A2">A2 · 420 × 594 mm</option><option value="A3">A3 · 297 × 420 mm</option><option value="A4">A4 · 210 × 297 mm</option><option value="A5">A5 · 148 × 210 mm</option><option value="A6">A6 · 105 × 148 mm</option><option value="B4">B4 · 250 × 353 mm</option><option value="B5">B5 · 176 × 250 mm</option></optgroup><optgroup label="Kağıt (ABD)"><option value="Letter">Letter · 8,5 × 11 inç</option><option value="Legal">Legal · 8,5 × 14 inç</option><option value="Tabloid">Tabloid · 11 × 17 inç</option></optgroup><optgroup label="Ekran"><option value="HD">Full HD · 1920 × 1080 px</option><option value="4:3">4:3 · 1024 × 768 px</option></optgroup><option value="custom">Özel ölçü (yaz)</option></select></label>
  <label class="pf">Yön<select id="waOr"><option value="por">Dikey</option><option value="land">Yatay</option></select></label></div>
  <div class="wa-r3"><label class="pf">Genişlik<input type="text" id="waWv" inputmode="decimal" autocomplete="off"></label><label class="pf">Yükseklik<input type="text" id="waHv" inputmode="decimal" autocomplete="off"></label><label class="pf">Birim<select id="waUn"><option value="cm">cm</option><option value="mm">mm</option><option value="in">inç</option><option value="px">px</option></select></label></div>
  <label class="pf">İç boşluk (kenarlardan pay; sığdırma bu payın içine yapılır)<input type="text" id="waMg" inputmode="decimal" autocomplete="off"></label>
  <div class="wa-note" id="waInfo"></div>
  <label class="ck" id="waRfL" hidden><input type="checkbox" id="waRf"><span>Ölçü değişirse alanın içindeki çizimi yeni ölçüye orantılı sığdır (tablolar bozulmadan ölçeklenir)</span></label>
  <label class="ck"><input type="checkbox" id="waCl"><span>Sürüklerken şekiller bu alanın dışına çıkmasın</span></label>
  <label class="ck"><input type="checkbox" id="waEx"><span>PNG / SVG / PDF dışa aktarmayı ve yazdırmayı yalnız bu alanla sınırla</span></label>
  <div class="row"><button class="btn" id="waDel" hidden style="margin-right:auto">Alanı sil</button><button class="btn" id="waSelC" hidden>İçindekileri seç</button><button class="btn" id="waFit" hidden>Çizimi buraya sığdır…</button><button class="btn" id="waNo">Vazgeç</button><button class="btn pri" id="waOk">Oluştur</button></div>
</div></div>
<div class="modal" id="wfDlg" hidden><div role="dialog" aria-modal="true" aria-labelledby="wfT" class="wad">
  <h3 id="wfT">Çizimi alana sığdır</h3>
  <label class="pf">Hedef alan<select id="wfTg"></select></label>
  <div class="wa-r2"><label class="pf">Hangi öğeler<select id="wfSc"><option value="all">Tüm çizim</option><option value="sel">Seçili öğeler</option></select></label>
  <label class="pf">Yerleşim<select id="wfAl"><option value="c">Alanın ortasına</option><option value="tl">Sol üst köşeye</option></select></label></div>
  <label class="pf">İşlem<select id="wfMd"><option value="fit">Orantılı sığdır (yapı korunur)</option><option value="stretch">Ger (alanı doldur)</option><option value="pct">Yüzde ile ölçekle</option><option value="move">Yalnız taşı (boyut aynı)</option></select></label>
  <label class="pf" id="wfPcL" hidden>Ölçek (%)<input type="text" id="wfPc" inputmode="decimal" value="100" autocomplete="off"></label>
  <label class="ck"><input type="checkbox" id="wfUp"><span>Çizim alandan küçükse büyüt (orantılı sığdırmada; germe her zaman doldurur)</span></label>
  <label class="ck"><input type="checkbox" id="wfFs"><span>Yazı boyutları da ölçeklensin (sığmayan yazı otomatik küçültülür)</span></label>
  <label class="ck"><input type="checkbox" id="wfLw"><span>Çizgi ve kenarlık kalınlıkları da ölçeklensin</span></label>
  <label class="ck"><input type="checkbox" id="wfIn"><span>Alanın iç boşluğuna uy</span></label>
  <div class="wa-note" id="wfInfo"></div>
  <div class="wa-note">Kilitli öğeler de birlikte ölçeklenir (çizimin yapısı bozulmasın diye). Tahtanın tamamı kilitliyse işlem yapılmaz.</div>
  <div class="row"><button class="btn" id="wfNew" style="margin-right:auto">Yeni alan…</button><button class="btn" id="wfNo">Vazgeç</button><button class="btn pri" id="wfGo">Uygula</button></div>
</div></div>
"""
    rep('<div class="modal" id="choiceM" hidden>',HTML+'<div class="modal" id="choiceM" hidden>')
    rep("  if(!$('#pubM').hidden){if(e.key==='Escape')pubClose();return}",
        "  if(!$('#wfDlg').hidden){if(e.key==='Escape')wfClose();return}\n  if(!$('#waDlg').hidden){if(e.key==='Escape')waClose();return}\n  if(!$('#pubM').hidden){if(e.key==='Escape')pubClose();return}")
    # ---------- dışa aktarma / yazdırma: alanla sınırla ----------
    rep("function bbox(pad){\n  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;",
        "function bbox(pad){\n  {const XA=EXR?null:waExpArea();if(XA)return {x:XA.x,y:XA.y,w:XA.w,h:XA.h}}\n  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;")
    # ---------- sürüklerken alanla sınırla ----------
    rep("    for(const [id,[x,y]] of drag.start){const n=get(id);if(n){n.x=r1(x+ddx);n.y=r1(y+ddy)}}\n    for(const [eid,w] of drag.wstart){const ed=getE(eid);if(ed)ed.way=w.map(p=>[r1(p[0]+ddx),r1(p[1]+ddy)])}\n    // kabine",
        "    {const c=waClampMove(drag,ddx,ddy);ddx=c[0];ddy=c[1]}\n    for(const [id,[x,y]] of drag.start){const n=get(id);if(n){n.x=r1(x+ddx);n.y=r1(y+ddy)}}\n    for(const [eid,w] of drag.wstart){const ed=getE(eid);if(ed)ed.way=w.map(p=>[r1(p[0]+ddx),r1(p[1]+ddy)])}\n    // kabine")
    # ---------- menüler ----------
    rep("    {l:'Patch panel etiket sayfası',run:addTagBoard},'-',",
        "    {l:'Çalışma alanı…',k:'A4, A3, cm, px…',run:()=>waOpen(null)},\n    {l:'Patch panel etiket sayfası',run:addTagBoard},'-',")
    AM="""  {l:'Alan',items:[
    {l:'Yeni çalışma alanı…',k:'A0–A6, cm, px…',run:()=>waOpen(null)},
    {l:'Çizimi alana sığdır / ger / taşı…',run:()=>wfOpen({sc:'all'})},
    {l:'Seçili öğeleri alana taşı…',run:()=>wfOpen({sc:'sel',md:'move'}),en:()=>sel.size>0},'-',
    {l:'Alana git',k:'▸',run:()=>waPick(a=>waView(a)),en:()=>waList().length>0},
    {l:'Alanı düzenle',k:'▸',run:()=>waPick(a=>waOpen(a.id)),en:()=>waList().length>0},
    {l:'Alanın içindekileri seç',k:'▸',run:()=>waPick(a=>waSelIn(a)),en:()=>waList().length>0},'-',
    {l:()=>doc&&doc.waOff?'Alan çerçevelerini göster':'Alan çerçevelerini gizle',run:()=>{if(!doc)return;if(doc.waOff)delete doc.waOff;else doc.waOff=true;render();persist()},en:()=>waList().length>0},'-',
    {l:'Çakışma kontrolü…',k:'şekil · çizgi · alan dışı',run:waPanelOpen},
    {l:'Çakışan şekilleri ayır',run:()=>waSeparate(),en:()=>!!(doc&&doc.nodes.length)}]},
"""
    rep("  {l:'Araçlar',items:[\n",AM+"  {l:'Araçlar',items:[\n")
    # ---------- ana kod ----------
    CODE=r"""
/* ---------- 2.4.0: çalışma alanı · sığdırma · çakışma kontrolü ---------- */
const WA_F={px:1,mm:96/25.4,cm:96/2.54,in:96},WA_UL={px:'px',mm:'mm',cm:'cm',in:'inç'};
const WA_PRE={A0:[841,1189,'mm'],A1:[594,841,'mm'],A2:[420,594,'mm'],A3:[297,420,'mm'],A4:[210,297,'mm'],A5:[148,210,'mm'],A6:[105,148,'mm'],B4:[250,353,'mm'],B5:[176,250,'mm'],Letter:[8.5,11,'in'],Legal:[8.5,14,'in'],Tabloid:[11,17,'in'],HD:[1080,1920,'px'],'4:3':[768,1024,'px']};
const WA_SCR=['HD','4:3'];
const waR2=v=>Math.round(v*100)/100;
const waNum=v=>{const x=parseFloat(String(v).replace(',','.'));return isFinite(x)?x:NaN};
const waFmt=(px,u)=>{const v=px/WA_F[u];return String(+v.toFixed(u==='px'?0:2)).replace('.',',')};
const waList=()=>doc&&Array.isArray(doc.wa)?doc.wa:[];
const waById=id=>waList().find(a=>a.id===id);
function waDims(pre,land){const p=WA_PRE[pre];if(!p)return null;const f=WA_F[p[2]];let w=p[0]*f,h=p[1]*f;if(land!==(w>h)){const t=w;w=h;h=t}return [waR2(w),waR2(h)]}
const waInner=a=>{const m=Math.max(0,Math.min(+a.m||0,Math.min(a.w,a.h)/2-5));return {x:a.x+m,y:a.y+m,w:a.w-2*m,h:a.h-2*m}};
function waLabel(a){const u=a.u||'cm';return (WA_PRE[a.pre]?a.pre+' '+(a.w>a.h?'yatay':'dikey')+' · ':'')+waFmt(a.w,u)+' × '+waFmt(a.h,u)+' '+WA_UL[u]}
function waExpArea(){return doc?waList().find(a=>a.exp)||null:null}
const waEls=new Map();let waAct=null,waD=null,waPOpen=false,waPT=0,waChk=null;
function waZ(){const L=document.getElementById('waL');if(L)L.style.setProperty('--iz',String(1/view.z))}
function waBind(el,id){
  const chip=el.querySelector('.wa-chip'),rz=el.querySelector('.wa-rz');
  const down=k=>e=>{if(e.button!==0)return;e.stopPropagation();e.preventDefault();const a=waById(id);if(!a)return;if(editing)endEdit();
    waAct=id;waD={k,id,sx:e.clientX,sy:e.clientY,x0:a.x,y0:a.y,w0:a.w,h0:a.h,moved:false,snap:snapshot(),alt:e.altKey,cap:e.currentTarget};
    try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}waRender()};
  chip.addEventListener('pointerdown',down('mv'));rz.addEventListener('pointerdown',down('rz'));
  for(const t of [chip,rz]){t.addEventListener('pointermove',waMove);t.addEventListener('pointerup',waUp);t.addEventListener('pointercancel',waUp)}
}
function waRender(){
  const L=document.getElementById('waL');if(!L)return;
  const list=doc&&!doc.waOff&&doc.kind!=='tags'?waList():[],seen=new Set();
  for(const a of list){seen.add(a.id);let el=waEls.get(a.id);
    if(!el){el=document.createElement('div');el.className='wa';el.dataset.id=a.id;
      el.innerHTML='<div class="wa-m"></div><div class="wa-chip" title="Sürükle: alanı içindekilerle birlikte taşı · Alt + sürükle: yalnız alanı taşı · Tıkla: ayarlar"></div><div class="wa-rz" title="Sürükle: alanı boyutlandır (Shift: oranı koru)"></div>';
      L.appendChild(el);waEls.set(a.id,el);waBind(el,a.id)}
    const st=el.style;st.left=a.x+'px';st.top=a.y+'px';st.width=a.w+'px';st.height=a.h+'px';
    const m=Math.max(0,Math.min(+a.m||0,Math.min(a.w,a.h)/2-5)),mm=el.firstChild;mm.style.display=m>0?'':'none';mm.style.left=mm.style.top=mm.style.right=mm.style.bottom=m+'px';
    const chip=el.children[1],lab='<b>'+esc(a.name||'Alan')+'</b><small>'+esc(waLabel(a))+(a.exp?' · dışa aktarma':'')+(a.clamp?' · sınırlı':'')+'</small>';
    if(chip.dataset.h!==lab){chip.innerHTML=lab;chip.dataset.h=lab}
    el.classList.toggle('act',waAct===a.id)}
  for(const [id,el] of waEls)if(!seen.has(id)){el.remove();waEls.delete(id)}
  waZ();if(waPOpen)waPanelSoon();
}
{const _r=render;render=function(){_r.apply(this,arguments);try{waRender()}catch(e){console.error(e)}}}
{const _a=applyView;applyView=function(){_a.apply(this,arguments);waZ()}}
function waContent(a){const out=[];for(const n of doc.nodes){if(isL(n))continue;const b=vbox(n),cx=b.x+b.w/2,cy=b.y+b.h/2;if(cx>=a.x&&cx<=a.x+a.w&&cy>=a.y&&cy<=a.y+a.h)out.push(n.id)}return out}
function waMove(e){
  const d=waD;if(!d||d.dead)return;const a=waById(d.id);if(!a)return;
  const dx=(e.clientX-d.sx)/view.z,dy=(e.clientY-d.sy)/view.z;
  if(!d.moved){if(Math.hypot(dx*view.z,dy*view.z)<4)return;if(doc.locked){d.dead=true;lockMsg(true);return}d.moved=true;
    if(d.k==='mv'&&!d.alt){const ids=waContent(a);d.st=new Map(ids.map(i=>{const n=get(i);return [i,[n.x,n.y]]}));d.ws=new Map();
      for(const ed of doc.edges){if(!(ed.way&&ed.way.length))continue;const ia=d.st.has(ed.a),ib=d.st.has(ed.b);if(ia&&ib)d.ws.set(ed.id,ed.way.map(p=>[p[0],p[1]]));else if(ia||ib)delete ed.way}}}
  if(d.k==='mv'){a.x=Math.round(d.x0+dx);a.y=Math.round(d.y0+dy);
    if(d.st){const ddx=a.x-d.x0,ddy=a.y-d.y0;for(const [id,[x,y]] of d.st){const n=get(id);if(n){n.x=waR2(x+ddx);n.y=waR2(y+ddy)}}for(const [eid,w] of d.ws){const ed=getE(eid);if(ed)ed.way=w.map(p=>[waR2(p[0]+ddx),waR2(p[1]+ddy)])}}}
  else{let w=Math.max(60,d.w0+dx),h=Math.max(60,d.h0+dy);if(e.shiftKey)h=w*d.h0/d.w0;a.w=Math.round(w);a.h=Math.round(h);a.pre='custom';a.land=a.w>a.h}
  render();
}
function waUp(e){const d=waD;waD=null;if(!d)return;try{d.cap.releasePointerCapture(e.pointerId)}catch(_){}
  if(d.dead)return;if(!d.moved){if(d.k==='mv')waOpen(d.id);return}
  pushHist(d.snap);render();
}
function waView(a){const W=vp.clientWidth,H=vp.clientHeight,pad=70;const z=Math.max(.05,Math.min(16,2,(W-pad*2)/a.w,(H-pad*2)/a.h));
  view.z=z;view.x=(W-a.w*z)/2-a.x*z;view.y=(H-a.h*z)/2-a.y*z;renderUI();renderOverlay();applyView()}
function waSelIn(a){const ids=waContent(a);sel=new Set(ids);selEdge=null;render();toast(ids.length?ids.length+' öğe seçildi':'Bu alanın içinde öğe yok')}
function waPick(fn){const L=waList();if(!L.length)return;const r=vp.getBoundingClientRect();
  showCtx(r.left+70,r.top+40,L.map(a=>({l:'<i data-ns style="font-style:normal">'+esc(a.name||'Alan')+'</i>',k:waLabel(a),run:()=>{waAct=a.id;fn(a)}})))}
/* ----- alan penceresi ----- */
let waEd=null,waS=null,waAfter=null;
function waSync(skip){
  const u=waS.u;if(skip!=='w')$('#waWv').value=waFmt(waS.w,u);if(skip!=='h')$('#waHv').value=waFmt(waS.h,u);if(skip!=='m')$('#waMg').value=waFmt(waS.m||0,u);
  $('#waPs').value=waS.pre;$('#waOr').value=waS.w>waS.h?'land':'por';$('#waUn').value=u;
  const pxs=Math.round(waS.w)+' × '+Math.round(waS.h)+' px';
  const inf=$('#waInfo');inf.className='wa-note';
  inf.textContent='= '+pxs+' (1 inç = 96 px)'+(waS.w>8000||waS.h>8000?' · çok büyük alan: dışa aktarırken ölçeği düşük seç':'');
}
function waOpen(id){
  if(!doc)return;if(doc.kind==='tags'){toast('Etiket sayfasında çalışma alanı kullanılmaz');return}
  if(editing)endEdit();closePops();waEd=id||null;const a=id?waById(id):null;
  if(a){waS={pre:WA_PRE[a.pre]?a.pre:'custom',u:a.u||'cm',w:a.w,h:a.h,m:a.m||0}}
  else{const d=waDims('A4',false);waS={pre:'A4',u:'cm',w:d[0],h:d[1],m:waR2(WA_F.cm)}}
  $('#waNm').value=a?a.name||'':'Alan '+(waList().length+1);
  $('#waCl').checked=!!(a&&a.clamp);$('#waEx').checked=!!(a&&a.exp);
  $('#waT').textContent=a?'Çalışma alanı ayarları':'Yeni çalışma alanı';$('#waOk').textContent=a?'Uygula':'Oluştur';
  for(const b of ['#waDel','#waSelC','#waFit','#waRfL'])$(b).hidden=!a;$('#waRf').checked=false;
  waSync();$('#waDlg').hidden=false;setTimeout(()=>{const t=$('#waNm');t.focus();t.select()},20);
}
function waClose(){$('#waDlg').hidden=true;waEd=null;waAfter=null}
$('#waPs').addEventListener('change',()=>{const v=$('#waPs').value;
  if(v==='custom'){waS.pre='custom';waSync();return}
  const p=WA_PRE[v];waS.pre=v;waS.u=p[2]==='mm'?'cm':p[2];const land=WA_SCR.includes(v)?true:waS.w>waS.h&&waS.pre!=='custom'?waS.w>waS.h:false;
  const d=waDims(v,WA_SCR.includes(v)?true:($('#waOr').value==='land'));waS.w=d[0];waS.h=d[1];
  if(!waEd)waS.m=WA_SCR.includes(v)?0:waR2(WA_F.cm);waSync()});
$('#waOr').addEventListener('change',()=>{const land=$('#waOr').value==='land';
  if(WA_PRE[waS.pre]){const d=waDims(waS.pre,land);waS.w=d[0];waS.h=d[1]}else if((waS.w>waS.h)!==land){const t=waS.w;waS.w=waS.h;waS.h=t}waSync()});
$('#waUn').addEventListener('change',()=>{waS.u=$('#waUn').value;waSync()});
for(const [id,k] of [['#waWv','w'],['#waHv','h'],['#waMg','m']])$(id).addEventListener('input',()=>{
  const v=waNum($(id).value);if(!(v>=0))return;const px=v*WA_F[waS.u];waS[k]=px;
  if(k!=='m'){waS.pre='custom'}waSync(k)});
$('#waNo').onclick=waClose;
$('#waDlg').addEventListener('pointerdown',e=>{if(e.target.id==='waDlg')waClose()});
$('#waDel').onclick=()=>{const a=waById(waEd);if(!a||boardLocked())return;pushHist();doc.wa=waList().filter(x=>x!==a);if(!doc.wa.length)delete doc.wa;if(waAct===a.id)waAct=null;waClose();render();toast('Alan silindi (içindeki çizim yerinde kaldı)')};
$('#waSelC').onclick=()=>{const a=waById(waEd);if(!a)return;waClose();waSelIn(a)};
$('#waFit').onclick=()=>{const id=waEd;waClose();wfOpen({t:id,sc:'all'})};
$('#waOk').onclick=()=>{
  if(boardLocked())return;const w=waS.w,h=waS.h;
  if(!(w>=20&&h>=20&&w<=400000&&h<=400000)){toast('Ölçü geçersiz: en az 20 px, en çok 400 000 px');return}
  const nm=$('#waNm').value.trim()||'Alan';pushHist();let a=waEd?waById(waEd):null;
  let refit=null;if(a&&$('#waRf').checked&&(Math.abs(a.w-w)>.5||Math.abs(a.h-h)>.5)){const ids=waContent(a);if(ids.length)refit=ids}
  if(!a){a={id:uid('wa'),x:0,y:0};const r=vp.getBoundingClientRect(),c=toWorld(r.left+r.width/2,r.top+r.height/2);a.x=Math.round(c[0]-w/2);a.y=Math.round(c[1]-h/2);
    const L=waList();if(L.some(o=>a.x<o.x+o.w&&a.x+w>o.x&&a.y<o.y+o.h&&a.y+h>o.y)){a.x=Math.round(Math.max(...L.map(o=>o.x+o.w))+80);a.y=Math.round(L.find(o=>o.x+o.w>=a.x-81).y)}
    doc.wa=L;doc.wa.push(a)}
  Object.assign(a,{name:nm,pre:waS.pre,land:w>h,u:waS.u,w:waR2(w),h:waR2(h),m:waR2(Math.max(0,waS.m||0)),clamp:$('#waCl').checked,exp:$('#waEx').checked});
  if(!a.clamp)delete a.clamp;if(!a.exp)delete a.exp;
  if(a.exp)for(const o of waList())if(o!==a)delete o.exp;
  waAct=a.id;const cb=waAfter,isNew=!waEd;waEd=null;waAfter=null;$('#waDlg').hidden=true;render();
  if(refit){const keep=sel;sel=new Set(refit);const r=waDoFit(a,{t:a.id,sc:'sel',md:'fit',al:'c',up:true,fs:true,lw:true,inn:true});sel=keep;if(r){toast('Alan güncellendi · içindeki çizim %'+(Math.round(r.k*1000)/10).toLocaleString('tr-TR')+' ölçeğiyle yeniden sığdırıldı');if(cb)cb();return}}
  if(isNew)waView(a);toast(isNew?'Alan oluşturuldu: '+waLabel(a):'Alan güncellendi');if(cb)cb();
};
/* ----- sürüklerken alanla sınırla ----- */
function waClampMove(d,dx,dy){
  if(d.wah===undefined){d.wah=null;const L=waList().filter(a=>a.clamp);
    if(L.length&&d.start.size){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const id of d.start.keys()){const n=get(id);if(!n||n.shape==='pt')continue;const b=vbox(n),o=d.start.get(id);const bx=b.x-n.x+o[0],by=b.y-n.y+o[1];x0=Math.min(x0,bx);y0=Math.min(y0,by);x1=Math.max(x1,bx+b.w);y1=Math.max(y1,by+b.h)}
      if(isFinite(x0)){d.wab={x0,y0,x1,y1};const cx=(x0+x1)/2,cy=(y0+y1)/2;d.wah=L.find(a=>cx>=a.x&&cx<=a.x+a.w&&cy>=a.y&&cy<=a.y+a.h)||null}}}
  const a=d.wah;if(!a)return [dx,dy];const I=waInner(a),b=d.wab;
  if(b.x1-b.x0<=I.w)dx=Math.max(I.x-b.x0,Math.min(I.x+I.w-b.x1,dx));if(b.y1-b.y0<=I.h)dy=Math.max(I.y-b.y0,Math.min(I.y+I.h-b.y1,dy));
  return [dx,dy];
}
/* ----- sığdır / ger / taşı ----- */
const wfSt={t:null,sc:'all',md:'fit',al:'c',up:false,fs:true,lw:true,inn:true,pc:100};
function waScope(sc){return sc==='sel'&&sel.size?expandGroups(new Set([...sel].filter(i=>get(i)))):new Set(doc.nodes.map(n=>n.id))}
function waSrcBox(ids){
  let x0=1/0,y0=1/0,x1=-1/0,y1=-1/0;const add=(x,y)=>{if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y};
  for(const id of ids){const n=get(id);if(!n)continue;const b=vbox(n);add(b.x,b.y);add(b.x+b.w,b.y+b.h)}
  for(const e of doc.edges){if(!ids.has(e.a)||!ids.has(e.b))continue;const g=edgeGeom(e);if(!g)continue;for(const p of [g.p1,g.p2])add(p[0],p[1]);
    if(e.style!=='straight'){const m=[...g.d.matchAll(/-?\d+(\.\d+)?/g)].map(v=>+v[0]);for(let i=0;i+1<m.length;i+=2)add(m[i],m[i+1])}}
  return isFinite(x0)?{x:x0,y:y0,w:Math.max(1,x1-x0),h:Math.max(1,y1-y0)}:null;
}
function waPlan(a,o){
  const ids=waScope(o.sc),S=waSrcBox(ids);if(!S)return null;
  const T=o.inn?waInner(a):{x:a.x,y:a.y,w:a.w,h:a.h};let kx=1,ky=1;
  if(o.md==='fit'){let k=Math.min(T.w/S.w,T.h/S.h);if(!o.up)k=Math.min(k,1);kx=ky=k}
  else if(o.md==='stretch'){kx=T.w/S.w;ky=T.h/S.h}
  else if(o.md==='pct'){kx=ky=Math.max(.01,Math.min(100,(+o.pc||100)/100))}
  const W=S.w*kx,H=S.h*ky,tx=o.al==='tl'?T.x:T.x+(T.w-W)/2,ty=o.al==='tl'?T.y:T.y+(T.h-H)/2;
  let mf=1e9;for(const id of ids){const n=get(id);if(n&&n.text&&n.shape!=='pt')mf=Math.min(mf,n.fs)}
  return {ids,S,T,kx,ky,tx,ty,W,H,minFs:isFinite(mf)?mf*(o.fs?Math.min(kx,ky):1):null,over:W>T.w+.5||H>T.h+.5};
}
function waDoFit(a,o){
  if(boardLocked())return null;
  const P=waPlan(a,o);if(!P){toast('Sığdırılacak öğe yok');return null}
  if(editing)endEdit();pushHist();
  {const S0=waScan(a.id);waCf0=S0.ov.length+S0.ed.length+S0.out.length}
  const {ids,S,kx,ky,tx,ty}=P,km=Math.min(kx,ky),uni=Math.abs(kx-ky)<1e-9;
  const mx=x=>tx+(x-S.x)*kx,my=y=>ty+(y-S.y)*ky,info=new Map();
  for(const id of ids){const n=get(id);if(!n)continue;
    const h0=n.h||n.mh,mh0=n.mh,r=rotOf(n),cx=mx(n.x+n.w/2),cy=my(n.y+h0/2),rq=r===90||r===270,odd=r%90!==0;
    const lw=odd?km:rq?ky:kx,lh=odd?km:rq?kx:ky;let w1,m1;
    if(n.shape==='pt'){info.set(id,{cx,cy,eh:h0,pt:1});n.x=waR2(cx-n.w/2);n.y=waR2(cy-h0/2);continue}
    if(n.shape==='table'){const tb=tbOf(n);tb.c=tb.c.map(v=>Math.max(3,waR2(v*lw)));tb.r=tb.r.map(v=>Math.max(3,waR2(v*lh)));w1=tb.c.reduce((q,v)=>q+v,0);m1=tb.r.reduce((q,v)=>q+v,0)}
    else if(n.shape==='image'||n.qr){w1=n.w*km;m1=waR2(w1*(n.ar||1))}
    else if(isSym(n)&&!AR[n.shape]){w1=n.w*km;m1=mh0*km}
    else{w1=n.w*lw;m1=mh0*lh}
    if(o.fs){n.fs=Math.max(4,Math.round(n.fs*km*2)/2);if(Math.abs(km-1)>1e-9&&!isSym(n)){const pk=(n.pk>0?n.pk:1)*km;if(Math.abs(pk-1)<.002)delete n.pk;else n.pk=Math.round(pk*10000)/10000}}
    if(o.lw&&n.sw)n.sw=Math.max(.5,Math.round(n.sw*km*10)/10);
    n.w=waR2(w1);n.mh=waR2(m1);if(symFixed(n))n.mh=symMinH(n);
    let eh=n.mh;if(h0>mh0+1)eh=Math.max(eh,h0*Math.min(lw,lh));
    n.x=waR2(cx-n.w/2);n.y=waR2(cy-eh/2);info.set(id,{cx,cy,eh,tr:n.shape==='table'?n.tb.r.slice():null});
  }
  let dropped=0;
  for(const e of doc.edges){const ia=ids.has(e.a),ib=ids.has(e.b);
    if(ia&&ib){if(e.way&&e.way.length)e.way=e.way.map(p=>[waR2(mx(p[0])),waR2(my(p[1]))]);if(o.lw&&e.w)e.w=Math.max(.75,Math.round(e.w*km*10)/10)}
    else if((ia||ib)&&e.way&&e.way.length){delete e.way;dropped++}}
  if(uni&&doc.scale&&ids.size===doc.nodes.length&&Math.abs(km-1)>1e-9)doc.scale=Math.round(doc.scale/km*1000)/1000;
  if(o.fs){for(let pass=0;pass<12;pass++){render();let bad=0;
    for(const [id,I] of info){const n=get(id);if(!n||I.pt||!(n.text||n.shape==='table'))continue;
      if(I.tr){const grown=n.tb.r.some((v,i)=>v>I.tr[i]+.5);if(grown&&n.fs>4){n.fs=Math.max(4,Math.round(n.fs*.93*2)/2);n.tb.r=I.tr.slice();bad++}continue}
      const h=n.h||n.mh;if(h>I.eh+2.5&&n.fs>4){n.fs=Math.max(4,Math.round(n.fs*.93*2)/2);bad++}}
    if(!bad)break}}
  render();
  for(const [id,I] of info){const n=get(id);if(!n||I.pt)continue;const h=n.h||n.mh;n.x=waR2(I.cx-n.w/2);n.y=waR2(I.cy-h/2)}
  waAct=a.id;render();waView(a);
  let mf=1e9;for(const id of ids){const n=get(id);if(n&&n.text&&n.shape!=='pt')mf=Math.min(mf,n.fs)}
  const S2=waScan(a.id),cf=S2.ov.length+S2.ed.length+S2.out.length,cf0=waCf0;
  return {k:km,kx,ky,minFs:isFinite(mf)?mf:null,conflicts:cf,newConf:Math.max(0,cf-cf0),dropped,over:P.over};
}
function wfFill(){
  const L=waList(),sel_=$('#wfTg');sel_.innerHTML=L.map(a=>`<option data-ns value="${a.id}">${esc(a.name||'Alan')} · ${esc(waLabel(a))}</option>`).join('');
  sel_.value=wfSt.t;$('#wfSc').value=wfSt.sc;$('#wfMd').value=wfSt.md;$('#wfPc').value=String(wfSt.pc).replace('.',',');$('#wfAl').value=wfSt.al;
  $('#wfUp').checked=wfSt.up;$('#wfFs').checked=wfSt.fs;$('#wfLw').checked=wfSt.lw;$('#wfIn').checked=wfSt.inn;
  $('#wfSc').querySelector('option[value=sel]').disabled=!sel.size;wfInfo();
}
function wfRead(){const pc=waNum($('#wfPc').value);wfSt.pc=pc>0?pc:100;wfSt.t=$('#wfTg').value;wfSt.sc=$('#wfSc').value;wfSt.md=$('#wfMd').value;wfSt.al=$('#wfAl').value;wfSt.up=$('#wfUp').checked;wfSt.fs=$('#wfFs').checked;wfSt.lw=$('#wfLw').checked;wfSt.inn=$('#wfIn').checked}
function wfInfo(){
  wfRead();const a=waById(wfSt.t),el=$('#wfInfo');el.className='wa-note';if(!a){el.textContent='';return}
  if(wfSt.md==='stretch'){if(!wfSt._s){wfSt._s=true;wfSt._up=$('#wfUp').checked}$('#wfUp').checked=true;wfSt.up=true}else if(wfSt._s){wfSt._s=false;$('#wfUp').checked=wfSt._up;wfSt.up=wfSt._up}
  $('#wfPcL').hidden=wfSt.md!=='pct';
  $('#wfUp').disabled=wfSt.md==='move'||wfSt.md==='stretch'||wfSt.md==='pct';$('#wfFs').disabled=$('#wfLw').disabled=wfSt.md==='move';$('#wfAl').disabled=false;
  const P=waPlan(a,wfSt);if(!P){el.textContent='Sığdırılacak öğe yok.';return}
  const f=v=>Math.round(v).toLocaleString('tr-TR'),pc=v=>(Math.round(v*1000)/10).toLocaleString('tr-TR');
  let t='Çizim '+f(P.S.w)+' × '+f(P.S.h)+' px → hedef '+f(P.T.w)+' × '+f(P.T.h)+' px. ';
  if(wfSt.md==='move')t+='Boyut değişmez, yalnız taşınır.';else if(wfSt.md==='fit'||wfSt.md==='pct')t+='Ölçek %'+pc(P.kx)+'.';else t+='Yatay ölçek %'+pc(P.kx)+', boy ölçek %'+pc(P.ky)+' (şekil oranı değişir; görsel/QR/semboller oranını korur).';
  if(wfSt.md!=='move'&&P.minFs!=null&&wfSt.fs){const mm=P.minFs*25.4/96;t+=' En küçük yazı ≈ '+(Math.round(P.minFs*10)/10).toLocaleString('tr-TR')+' px ('+(Math.round(mm*10)/10).toLocaleString('tr-TR')+' mm)'+(P.minFs<6.5?' — okunaksız olabilir, daha büyük alan seç.':'.')}
  if(P.over){t+=' Çizim bu alana sığmıyor; önce “Orantılı sığdır”ı seç.';el.className='wa-note warn'}
  else if(P.minFs!=null&&P.minFs<6.5&&wfSt.fs&&wfSt.md!=='move')el.className='wa-note warn';
  el.textContent=t;
}
function wfOpen(o){
  if(!doc)return;if(doc.kind==='tags'){toast('Etiket sayfasında çalışma alanı kullanılmaz');return}
  if(!waList().length){toast('Önce bir çalışma alanı oluştur');waAfter=()=>wfOpen(o);waOpen(null);return}
  if(editing)endEdit();closePops();Object.assign(wfSt,o||{});
  if(!wfSt.t||!waById(wfSt.t))wfSt.t=waAct&&waById(waAct)?waAct:waList()[0].id;
  if(wfSt.sc==='sel'&&!sel.size)wfSt.sc='all';
  wfFill();$('#wfDlg').hidden=false;
}
function wfClose(){$('#wfDlg').hidden=true}
for(const id of ['wfTg','wfSc','wfMd','wfAl','wfUp','wfFs','wfLw','wfIn'])$('#'+id).addEventListener('change',wfInfo);
$('#wfPc').addEventListener('input',wfInfo);
$('#wfNo').onclick=wfClose;$('#wfDlg').addEventListener('pointerdown',e=>{if(e.target.id==='wfDlg')wfClose()});
$('#wfNew').onclick=()=>{wfRead();wfClose();waAfter=()=>wfOpen();waOpen(null)};
$('#wfGo').onclick=()=>{wfRead();const a=waById(wfSt.t);if(!a)return;const o={...wfSt};
  if(o.md==='move'){o.fs=false;o.lw=false}
  if(o.md==='pct'&&!(o.pc>0)){toast('Geçerli bir yüzde yaz');return}
  wfClose();const r=waDoFit(a,o);if(!r)return;
  let m=o.md==='move'?'Alana taşındı':o.md==='pct'?'Ölçeklendi · %'+(Math.round(r.k*1000)/10).toLocaleString('tr-TR')+' (alanın '+(o.al==='tl'?'sol üstüne':'ortasına')+' yerleşti)':'Sığdırıldı · ölçek %'+(Math.round(r.k*1000)/10).toLocaleString('tr-TR');
  if(o.md==='stretch')m='Alana gerildi · %'+(Math.round(r.kx*1000)/10).toLocaleString('tr-TR')+' × %'+(Math.round(r.ky*1000)/10).toLocaleString('tr-TR');
  if(r.minFs!=null&&r.minFs<6.5&&o.fs)m+=' · en küçük yazı '+r.minFs+' px (küçük)';
  if(r.dropped)m+=' · '+r.dropped+' dışarıya giden çizginin ara noktaları sıfırlandı';
  if(r.over)m+=' · çizim alandan taşıyor';
  if(r.newConf){m+=' · '+r.newConf+' yeni çakışma: panelden bak';waPanelOpen(a.id)}else if(r.conflicts)m+=' · önceden var olan '+r.conflicts+' çakışma (Alan → Çakışma kontrolü)'
  toast(m)};
/* ----- çakışma taraması ----- */
let waCf0=0,waTol=false;
const waInter=(a,b)=>({ix:Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),iy:Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)});
const waCont=(r,q)=>r.x<=q.x+1&&r.y<=q.y+1&&r.x+r.w>=q.x+q.w-1&&r.y+r.h>=q.y+q.h-1;
function waSegRect(pts,q){
  for(let i=0;i+1<pts.length;i++){let [x0,y0]=pts[i],[x1,y1]=pts[i+1],t0=0,t1=1;const dx=x1-x0,dy=y1-y0;
    const clip=(p,qq)=>{if(Math.abs(p)<1e-9)return qq>=0;const t=qq/p;if(p<0){if(t>t1)return false;if(t>t0)t0=t}else{if(t<t0)return false;if(t<t1)t1=t}return true};
    if(clip(-dx,x0-q.x)&&clip(dx,q.x+q.w-x0)&&clip(-dy,y0-q.y)&&clip(dy,q.y+q.h-y0)&&t1-t0>1e-6&&Math.hypot(dx*(t1-t0),dy*(t1-t0))>3)return [x0+dx*(t0+t1)/2,y0+dy*(t0+t1)/2]}
  return null}
function waEdgePts(e){const g=edgeGeom(e);if(!g)return null;if(g.pts&&g.pts.length>1)return g.pts.map(p=>[p[0],p[1]]);
  try{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',g.d);const L=p.getTotalLength(),out=[];for(let t=0;t<=L;t+=8){const q=p.getPointAtLength(t);out.push([q.x,q.y])}const q=p.getPointAtLength(L);out.push([q.x,q.y]);return out}catch(_){return [g.p1,g.p2]}}
const waIsAnc=(a,b)=>{let p=b.parent,g=0;while(p&&g++<200){if(p===a.id)return true;const n=get(p);p=n&&n.parent}return false};
function waScan(areaId,onlyOv,tol){tol=tol===undefined?waTol:tol;
  const out={ov:[],ed:[],out:[]};if(!doc)return out;
  const ns=doc.nodes.filter(n=>n.shape!=='pt'&&lyVis(n)&&!effBack(n)),R=new Map(ns.map(n=>[n.id,vbox(n)]));
  const srt=ns.slice().sort((p,q)=>R.get(p.id).x-R.get(q.id).x);
  for(let i=0;i<srt.length;i++){const A=srt[i],ra=R.get(A.id);
    for(let j=i+1;j<srt.length;j++){const B=srt[j],rb=R.get(B.id);if(rb.x>=ra.x+ra.w-1.5)break;
      const {ix,iy}=waInter(ra,rb);if(ix<=3||iy<=3)continue;if(A.grp&&A.grp===B.grp)continue;
      const inter=ix*iy,a1=ra.w*ra.h,a2=rb.w*rb.h,mn=Math.min(a1,a2);if(inter>=mn*.9&&Math.max(a1,a2)>=mn*1.25)continue;if(tol&&inter<=mn*.3)continue;
      out.ov.push({t:'ov',a:A.id,b:B.id,r:{x:Math.max(ra.x,rb.x),y:Math.max(ra.y,rb.y),w:ix,h:iy}})}}
  if(onlyOv)return out;
  for(const e of doc.edges){if(!eVis(e))continue;const A=get(e.a),B=get(e.b);if(!A||!B)continue;const pts=waEdgePts(e);if(!pts||pts.length<2)continue;
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of pts){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
    const rA=vbox(A),rB=vbox(B);
    for(const O of ns){if(O.id===e.a||O.id===e.b)continue;const r=R.get(O.id);if(r.x>x1||r.x+r.w<x0||r.y>y1||r.y+r.h<y0)continue;
      if(waCont(r,rA)||waCont(r,rB))continue;const q={x:r.x+2,y:r.y+2,w:r.w-4,h:r.h-4};if(q.w<=0||q.h<=0)continue;
      const hit=waSegRect(pts,q);if(hit)out.ed.push({t:'ed',e:e.id,n:O.id,p:hit})}}
  const ar=areaId?waById(areaId):null;
  if(ar){const I=waInner(ar);for(const n of ns){const r=R.get(n.id);if(r.x<I.x-1||r.y<I.y-1||r.x+r.w>I.x+I.w+1||r.y+r.h>I.y+I.h+1)out.out.push({t:'out',n:n.id,r})}}
  return out;
}
const waNm=id=>{const n=get(id);if(!n)return '?';let t=String(n.text||'').split('\n')[0].trim().slice(0,22);if(!t){try{t=shapeName(n.shape)}catch(_){}}return t||'Şekil'};
/* ----- çakışma paneli ----- */
function waPanelOpen(areaId){
  if(!doc)return;if(doc.kind==='tags'){toast('Etiket sayfasında kullanılmaz');return}
  waPOpen=true;$('#waP').hidden=false;$('#waPt').checked=waTol;
  const sel_=$('#waPa');sel_.innerHTML='<option value="">Kapalı</option>'+waList().map(a=>`<option data-ns value="${a.id}">${esc(a.name||'Alan')}</option>`).join('');
  waChk=typeof areaId==='string'&&waById(areaId)?areaId:(waChk&&waById(waChk)?waChk:'');sel_.value=waChk||'';waPanelRender();
}
function waPanelClose(){waPOpen=false;$('#waP').hidden=true;$('#waO').innerHTML=''}
function waPanelSoon(){clearTimeout(waPT);waPT=setTimeout(()=>{if(waPOpen)waPanelRender()},220)}
let waLast=null;
function waPanelRender(){
  if(!waPOpen||!doc)return;const S=waScan(waChk||null);waLast=S;
  const L=$('#waPl'),rows=[];
  if(S.ov.length){rows.push('<h4>Şekiller üst üste ('+S.ov.length+')</h4>');S.ov.forEach((c,i)=>rows.push(`<button data-k="ov" data-i="${i}">${esc(waNm(c.a))} ↔ ${esc(waNm(c.b))}</button>`))}
  if(S.ed.length){rows.push('<h4>Çizgi şeklin içinden geçiyor ('+S.ed.length+')</h4>');S.ed.forEach((c,i)=>{const e=getE(c.e);rows.push(`<button data-k="ed" data-i="${i}">${esc(waNm(e.a))} → ${esc(waNm(e.b))}  ✕  ${esc(waNm(c.n))}</button>`)})}
  if(S.out.length){rows.push('<h4>Alan dışında ('+S.out.length+')</h4>');S.out.forEach((c,i)=>rows.push(`<button data-k="out" data-i="${i}">${esc(waNm(c.n))}</button>`))}
  const tot=S.ov.length+S.ed.length+S.out.length;
  L.innerHTML=rows.length?rows.join(''):'<div class="ok">✓ Çakışma yok'+(waChk?'':' (alan dışı kontrolü kapalı)')+'</div>';
  $('#waPsum').textContent=tot?tot+' sorun · satıra tıkla: seç ve göster · şekilleri sürükleyerek ya da “Çakışanları ayır” ile düzelt':'Şekiller ve çizgiler birbirine girmiyor.';
  $('#waPsum').style.color=tot?'#c0392b':'#1e8449';
  $('#waPsep').disabled=!S.ov.length;$('#waPin').disabled=!S.out.length;
  waMarks(S);
}
function waMarks(S){
  const o=$('#waO'),z=view.z,rect=(r,c,fill)=>`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${3/z}" fill="${fill||'none'}" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-dasharray="6 4"/>`;
  let h='';
  for(const c of S.ov){const a=vbox(get(c.a)),b=vbox(get(c.b));h+=rect(a,'#e74c3c')+rect(b,'#e74c3c')+rect(c.r,'#e74c3c','rgba(231,76,60,.28)')}
  for(const c of S.ed){const n=vbox(get(c.n));h+=rect(n,'#e67e22')+`<circle cx="${c.p[0]}" cy="${c.p[1]}" r="${8/z}" fill="rgba(230,126,34,.35)" stroke="#e67e22" stroke-width="2" vector-effect="non-scaling-stroke"/>`}
  for(const c of S.out)h+=rect(c.r,'#2f80ed','rgba(47,128,237,.12)');
  o.innerHTML=h;
}
for(const ev of ['pointerdown','pointerup','dblclick','contextmenu','wheel'])$('#waP').addEventListener(ev,e=>e.stopPropagation());
$('#waPt').addEventListener('change',()=>{waTol=$('#waPt').checked;waPanelRender()});
$('#waPx').onclick=waPanelClose;$('#waPr').onclick=waPanelRender;
$('#waPa').addEventListener('change',()=>{waChk=$('#waPa').value||null;waPanelRender()});
$('#waPl').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b||!waLast)return;const c=waLast[b.dataset.k][+b.dataset.i];if(!c)return;
  let r;
  if(c.t==='ov'){sel=new Set([c.a,c.b]);selEdge=null;r=c.r}
  else if(c.t==='ed'){sel=new Set([c.n]);selEdge=c.e;r=vbox(get(c.n))}
  else{sel=new Set([c.n]);selEdge=null;r=c.r}
  const W=vp.clientWidth,H=vp.clientHeight;if(view.z<.3)view.z=.6;view.x=W/2+80-(r.x+r.w/2)*view.z;view.y=H/2-(r.y+r.h/2)*view.z;renderUI();applyView();render()});
$('#waPsep').onclick=()=>{const n=waSeparate(true);if(n===0)toast('Ayrılacak çakışma yok')};
$('#waPin').onclick=()=>waPull();
/* ----- çakışanları ayır / alana çek ----- */
function waSeparate(inPanel){
  if(!doc||boardLocked())return 0;
  const GAP=12,snap=snapshot();let moved=0,left=0;
  for(let pass=0;pass<80;pass++){
    const S=waScan(null,true);left=S.ov.length;if(!left)break;
    const acc=new Map(),add=(n,dx,dy)=>{const k=n.grp||n.id,v=acc.get(k)||[0,0,n];v[0]+=dx;v[1]+=dy;acc.set(k,v)};
    for(const p of S.ov){const A=get(p.a),B=get(p.b);if(!A||!B)continue;const la=isL(A),lb=isL(B);if(la&&lb)continue;
      const ra=vbox(A),rb=vbox(B),{ix,iy}=waInter(ra,rb),ax=ra.x+ra.w/2,ay=ra.y+ra.h/2,bx=rb.x+rb.w/2,by=rb.y+rb.h/2;
      let ux=0,uy=0;if(ix<=iy)ux=(ax<=bx?-1:1)*(ix+GAP);else uy=(ay<=by?-1:1)*(iy+GAP);
      let fa=.5,fb=.5;if(waIsAnc(A,B)){fa=0;fb=1}else if(waIsAnc(B,A)){fa=1;fb=0}if(la){fa=0;fb=1}if(lb){fb=0;fa=1}
      if(fa)add(A,ux*fa,uy*fa);if(fb)add(B,-ux*fb,-uy*fb)}
    if(!acc.size)break;
    const units=[],d=[];for(const [k,v] of acc){const mem=v[2].grp?doc.nodes.filter(m=>m.grp===v[2].grp):[v[2]];for(const m of mem){units.push({ns:[m]});d.push([Math.round(v[0]),Math.round(v[1])])}}
    if(d.every(q=>!q[0]&&!q[1]))break;moveUnits(units,d);moved++;
  }
  if(!moved){return 0}
  pushHist(snap);render();left=waScan(null,true).ov.length;
  toast(left?'Ayrıldı · '+left+' çakışma kaldı (elle düzelt ya da alanı büyüt)':'Çakışan şekiller ayrıldı');return moved;
}
function waPull(){
  if(!doc||boardLocked()||!waChk)return;const a=waById(waChk);if(!a)return;const S=waScan(a.id),I=waInner(a),units=[],d=[];
  for(const c of S.out){const n=get(c.n),r=c.r;if(!n||isL(n))continue;let dx=0,dy=0;
    if(r.w<=I.w){if(r.x<I.x)dx=I.x-r.x;else if(r.x+r.w>I.x+I.w)dx=I.x+I.w-(r.x+r.w)}else dx=I.x+I.w/2-(r.x+r.w/2);
    if(r.h<=I.h){if(r.y<I.y)dy=I.y-r.y;else if(r.y+r.h>I.y+I.h)dy=I.y+I.h-(r.y+r.h)}else dy=I.y+I.h/2-(r.y+r.h/2);
    if(dx||dy){units.push({ns:[n]});d.push([Math.round(dx),Math.round(dy)])}}
  if(!units.length){toast('Alana çekilecek şekil yok');return}
  pushHist();moveUnits(units,d);render();toast(units.length+' şekil alanın içine çekildi')}
"""
    rep("/* ---------- 2.2.0: QR kod ---------- */",CODE+"\n/* ---------- 2.2.0: QR kod ---------- */")
    return s
