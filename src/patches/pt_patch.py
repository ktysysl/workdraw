def patch(s):
    def rep(o, n, cnt=1):
        nonlocal s
        assert s.count(o) == cnt, (s.count(o), o[:100])
        s = s.replace(o, n)

    # ---------- CSS ----------
    CSS = """
body{display:flex;flex-direction:column}
#app{height:auto!important;flex:1 1 0;min-height:0}
#ptabs{flex:none;display:flex;align-items:flex-end;gap:4px;height:37px;padding:5px 8px 0 8px;background:var(--bg);border-bottom:1px solid var(--line);user-select:none}
#ptList{display:flex;align-items:flex-end;gap:2px;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
#ptList::-webkit-scrollbar{display:none}
.pt{display:flex;align-items:center;gap:2px;flex:0 1 200px;min-width:96px;max-width:240px;height:31px;padding:0 3px 0 4px;border:1px solid transparent;border-bottom:0;border-radius:9px 9px 0 0;color:var(--mute);box-sizing:border-box;position:relative}
.pt:hover{background:var(--panel-2)}
.pt.on{background:var(--panel);border-color:var(--line);color:var(--ink);height:32px;margin-bottom:-1px}
.pt-n{flex:1;min-width:0;height:100%;border:0;background:none;color:inherit;font:inherit;font-size:13px;font-weight:600;text-align:left;padding:0 6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}
.pt-d{flex:none;width:7px;height:7px;border-radius:50%;background:var(--warm);margin-left:5px}
.pt-x{flex:none;width:20px;height:20px;border:0;border-radius:5px;background:none;color:inherit;font-size:16px;line-height:1;cursor:pointer;opacity:.55;padding:0}
.pt:hover .pt-x,.pt.on .pt-x{opacity:.9}
.pt-x:hover{background:var(--hover,rgba(127,127,127,.2));opacity:1}
#ptNew{flex:none;width:28px;height:28px;margin-bottom:3px;border:0;border-radius:7px;background:none;color:var(--mute);font-size:19px;line-height:1;cursor:pointer}
#ptNew:hover{background:var(--panel-2);color:var(--ink)}
.ptd-r{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ptd-r3{display:grid;grid-template-columns:1fr 1fr 90px;gap:10px}
#asSt{margin-left:auto;align-self:center;flex:none;font-size:12px;color:var(--mute);white-space:nowrap;padding:0 4px}#asSt.w{color:var(--danger);font-weight:600}
@media print{#ptabs{display:none}}
"""
    rep("#rotMenu{min-width:200px}", "#rotMenu{min-width:200px}" + CSS)

    # ---------- HTML ----------
    STRIP = """<div id="ptabs" role="tablist" aria-label="Açık projeler"><div id="ptList"></div><button id="ptNew" title="Yeni proje" aria-label="Yeni proje">+</button><span id="asSt" aria-live="off" hidden></span></div>
"""
    rep('<div id="app">', STRIP + '<div id="app">')
    DLG = """<div class="modal" id="ptDlg" hidden><div role="dialog" aria-modal="true" aria-labelledby="ptT" class="wad">
  <h3 id="ptT">Yeni proje</h3>
  <label class="pf">Proje adı<input type="text" id="ptNm" maxlength="60" autocomplete="off" spellcheck="false" placeholder="Adsız proje"></label>
  <div class="ptd-r"><label class="pf">Çalışma alanı<select id="ptPs"></select></label>
  <label class="pf">Yön<select id="ptOr"><option value="por">Dikey</option><option value="land">Yatay</option></select></label></div>
  <div class="ptd-r3" id="ptCu" hidden><label class="pf">Genişlik<input type="text" id="ptWv" inputmode="decimal" autocomplete="off"></label><label class="pf">Yükseklik<input type="text" id="ptHv" inputmode="decimal" autocomplete="off"></label><label class="pf">Birim<select id="ptUn"><option value="cm">cm</option><option value="mm">mm</option><option value="in">inç</option><option value="px">px</option></select></label></div>
  <div class="wa-note" id="ptInfo"></div>
  <div id="ptOpts">
  <label class="ck"><input type="checkbox" id="ptCl" checked><span>Sürüklerken şekiller alanın dışına çıkmasın</span></label>
  <label class="ck"><input type="checkbox" id="ptEx" checked><span>PNG / SVG / PDF dışa aktarmayı ve yazdırmayı yalnız bu alanla sınırla</span></label>
  </div>
  <div class="wa-note">Başka bir projeden kopyalamak için: o projede şekilleri seç, Ctrl+C; bu projenin sekmesine geç, Ctrl+V. Yapıştırınca alana sığdırma penceresi açılır.</div>
  <div class="row"><button class="btn" id="ptTpl" style="margin-right:auto">Şablondan başla…</button><button class="btn" id="ptNo">Vazgeç</button><button class="btn pri" id="ptOk">Proje oluştur</button></div>
</div></div>
"""
    rep('<div class="modal" id="choiceM" hidden>', DLG + '<div class="modal" id="choiceM" hidden>')

    # ---------- var olan kodda küçük değişiklikler ----------
    # kirli durumu tüm sekmeleri kapsayacak şekilde bildir
    rep("function markDirty(v){dirty=v;if(host)host.setState({dirty,filePath,title:proj&&proj.title})}",
        "function markDirty(v){dirty=v;psSync()}")
    # otomatik kayıt: açık diğer sekmeler de yazılsın
    rep("localStorage.setItem(KEY,JSON.stringify(projLite()));if(window.cbs)",
        "localStorage.setItem(KEY,JSON.stringify(projLite()));psPersist();if(window.cbs)")
    # yeni proje: yeni sekme (alan seçimiyle)
    i0 = s.index("$('#bNew').onclick=()=>askModal('Yeni proje'")
    i1 = s.index("startEdit(n.id,null,true)});", i0) + len("startEdit(n.id,null,true)});")
    s = s[:i0] + "$('#bNew').onclick=()=>psNewDlg();" + s[i1:]
    # dosya aç / şablon / örnek: boş değilse yeni sekmede
    rep("if(editing)endEdit();if(proj)pushHist();\n  if(!d.title&&name)",
        "if(editing)endEdit();{const ex=psFind(path);if(ex){psSwitch(ex.id);hideStart();toast('Bu dosya zaten açık: sekmesine geçildi');return true}}psSpawn();if(proj)pushHist();\n  if(!d.title&&name)")
    rep("  if(proj)pushHist();proj={title,boards:[b],active:b.id,assets:{},opts:{}};doc=b;navStack=[];filePath=null;",
        "  psSpawn();if(proj)pushHist();proj={title,boards:[b],active:b.id,assets:{},opts:{}};doc=b;navStack=[];filePath=null;")
    rep("const {proj:p,meta}=sampleProj();if(proj)pushHist();proj=p;",
        "const {proj:p,meta}=sampleProj();psSpawn();if(!psCur)psSmp=true;if(proj)pushHist();proj=p;")
    # projeyi kapat = sekmeyi kapat
    rep("setLineMode(false);if(route)finishRoute(null);freshProject('Adsız proje');past=[];future=[];render();showStart();",
        "setLineMode(false);if(route)finishRoute(null);psDrop();")
    # pencere kapanırken tüm sekmeleri kaydet
    rep("else if(cmd==='new')$('#bNew').click();else if(cmd==='undo')undo();else if(cmd==='redo')redo()});",
        "else if(cmd==='new')$('#bNew').click();else if(cmd==='closesave')psSaveAll();else if(cmd==='undo')undo();else if(cmd==='redo')redo()});")
    # kopyala / yapıştır: projeler arası
    rep("  try{navigator.clipboard&&navigator.clipboard.writeText(CLIP_MARK).catch(()=>{})}catch(_){}}",
        "  clip.pid=psCur?psCur.id:null;clip.assets={};for(const n of clip.nodes)for(const a of nAssets(n))if(proj.assets&&proj.assets[a])clip.assets[a]=proj.assets[a];\n  try{navigator.clipboard&&navigator.clipboard.writeText(CLIP_MARK).catch(()=>{})}catch(_){}}")
    rep("function paste(dup){if(!clip||boardLocked())return;pushHist();",
        "function paste(dup){if(!clip||boardLocked())return;const xp=!dup&&psXPaste();pushHist();")
    rep("const mp=dup?null:ptrW();", "const mp=dup?null:(xp?psViewCenter():ptrW());")
    rep("clip.edges.forEach(e=>{if(e.way)e.way=e.way.map(p=>[p[0]+30,p[1]+30])})}render()}",
        "clip.edges.forEach(e=>{if(e.way)e.way=e.way.map(p=>[p[0]+30,p[1]+30])})}render();if(xp)psAfterXPaste()}")
    # açılış
    rep("  showStart();libLoad();\n", "  psBoot();\n  showStart();libLoad();\n")

    CODE = r"""
/* ---------- 2.5.0: proje sekmeleri ---------- */
let PS=[],psCur=null,psSmp=false;
const psMk=()=>({id:uid('p'),proj:null,docId:null,navStack:[],past:[],future:[],filePath:null,dirty:false,waAct:null,lite:''});
const psLite=p=>{const {assets,...r}=p;return JSON.stringify(r)};
const psBlank=()=>{const b={id:uid('b'),name:'Ana tablo',nodes:[],edges:[],view:null,bg:null};return {title:'Adsız proje',boards:[b],active:b.id,assets:{},opts:{}}};
const psName=s=>((s===psCur?proj:s.proj)||{}).title||'Adsız proje';
const psAny=()=>PS.some(s=>s===psCur?dirty:s.dirty);
const psFind=p=>p?PS.find(s=>(s===psCur?filePath:s.filePath)===p)||null:null;
function psViewCenter(){const r=vp.getBoundingClientRect();return toWorld(r.left+r.width/2,r.top+r.height/2)}
function psSync(){if(psCur){renderPT();asNote()}if(host)host.setState({dirty,any:psAny(),filePath,title:proj&&proj.title})}
function renderPT(){
  const L=$('#ptList');if(!L)return;
  L.innerHTML=PS.map(s=>{const cur=s===psCur,d=cur?dirty:s.dirty,fp=cur?filePath:s.filePath;
    return `<div class="pt${cur?' on':''}" data-pid="${s.id}" role="tab" aria-selected="${cur}"><button class="pt-n" data-pid="${s.id}" title="${esc(fp||'Henüz dosyaya kaydedilmedi')}">${esc(psName(s))}</button>${d?'<i class="pt-d" title="Kaydedilmemiş değişiklik"></i>':''}<button class="pt-x" data-px="${s.id}" title="Projeyi kapat (Ctrl+W)" aria-label="Projeyi kapat">×</button></div>`}).join('');
  const on=L.querySelector('.pt.on');if(on&&on.scrollIntoView)try{on.scrollIntoView({block:'nearest',inline:'nearest'})}catch(_){}
}
function psSave(){const s=psCur;if(!s||!proj)return;if(editing)endEdit();if(doc)doc.view={...view};
  Object.assign(s,{proj,docId:doc&&doc.id,navStack,past,future,filePath,dirty,waAct});try{s.lite=psLite(proj)}catch(_){s.lite=''}}
function psLoad(s){
  psCur=s;proj=s.proj;proj.assets=proj.assets||{};navStack=s.navStack||[];past=s.past||[];future=s.future||[];filePath=s.filePath||null;dirty=!!s.dirty;waAct=s.waAct||null;
  doc=boardById(s.docId)||boardById(proj.active)||proj.boards[0];proj.active=doc.id;
  sel.clear();selEdge=null;editing=null;drag=null;tagForce=true;
  try{closePops();closeMenu();hideCtx()}catch(_){}
  for(const id of ['#waDlg','#wfDlg','#ptDlg','#waP'])if($(id))$(id).hidden=true;waPOpen=false;
  $('#title').value=proj.title||'';
  if(doc.view){view={...doc.view};render()}else{view={x:Math.round(vp.clientWidth/2),y:Math.round(vp.clientHeight/3),z:1};render();fit()}
  renderTabs();psSync();persist();loadAssets();
}
function psSwitch(id){const s=PS.find(x=>x.id===id);if(!s||s===psCur)return;
  if(route)finishRoute(null);setLineMode(false);hideStart();psSave();psLoad(s)}
function psEmptyCur(){if(psCur&&psCur.smp&&!filePath&&!dirty)return true;return !!proj&&!filePath&&!dirty&&proj.boards.length===1&&!proj.boards[0].nodes.length&&proj.boards[0].kind!=='tags'&&!(proj.boards[0].wa&&proj.boards[0].wa.length)}
// yeni bir sekme açar (geçerli sekme boş ve kaydedilmemişse onu kullanır)
function psSpawn(force){
  if(!psCur)return;if(!force&&psEmptyCur())return;
  if(route)finishRoute(null);setLineMode(false);psSave();
  const s=psMk();s.proj=psBlank();s.docId=s.proj.boards[0].id;PS.push(s);psLoad(s);
}
async function psDrop(){ // geçerli sekmeyi (sorusuz) kapatır
  const i=PS.indexOf(psCur);PS.splice(i,1);
  if(!PS.length){const s=psMk();s.proj=psBlank();s.docId=s.proj.boards[0].id;PS.push(s);psLoad(s);past=[];future=[];markDirty(false);showStart();return}
  psLoad(PS[Math.min(i,PS.length-1)]);
}
async function psClose(id){const s=PS.find(x=>x.id===id);if(!s)return;if(s!==psCur)psSwitch(id);await closeProject()}
async function psSaveAll(){
  for(const s of PS.slice()){if(!PS.includes(s))continue;const d=s===psCur?dirty:s.dirty;if(!d)continue;
    if(s!==psCur)psSwitch(s.id);
    if(!proj.boards.some(b=>b.nodes.length||b.kind==='tags')){markDirty(false);continue}
    await saveProject(false);if(host&&dirty)return}
}
function psDup(){
  psSave();const d=JSON.parse(psLite(proj));d.assets={...proj.assets};d.title=(d.title||'Adsız proje')+' (kopya)';if(d.opts)delete d.opts.pub;
  const s=psMk();s.proj=d;s.docId=doc.id;s.dirty=true;PS.splice(PS.indexOf(psCur)+1,0,s);psSwitch(s.id);toast('Proje yeni sekmede kopyalandı')}
/* ----- otomatik kayıt: açık diğer sekmeler ----- */
function psPersist(){
  try{if(!psCur)return;const o=[];
    for(const s of PS){if(s===psCur||!s.lite)continue;o.push('"'+s.id+'":{"p":'+s.lite+',"fp":'+JSON.stringify(s.filePath||null)+',"d":'+(s.dirty?1:0)+',"b":'+JSON.stringify(s.docId||null)+'}')}
    if(!o.length){localStorage.removeItem(KEY+'-tabs');return}
    localStorage.setItem(KEY+'-tabs','{"ord":'+JSON.stringify(PS.map(s=>s.id))+',"act":"'+psCur.id+'","items":{'+o.join(',')+'}}');
  }catch(e){try{localStorage.removeItem(KEY+'-tabs')}catch(_){}}
}
function psBoot(){
  const cur=psMk();cur.smp=psSmp;let list=[cur];
  try{const t=JSON.parse(localStorage.getItem(KEY+'-tabs')||'null');
    if(t&&Array.isArray(t.ord)&&t.items&&t.act){cur.id=t.act;const L=[];
      for(const id of t.ord){if(id===t.act){L.push(cur);continue}const it=t.items[id];if(!it)continue;const p=normalizeProj(it.p);if(!p)continue;
        const s=psMk();s.id=id;s.proj=p;s.docId=it.b;s.filePath=it.fp||null;s.dirty=!!it.d;try{s.lite=psLite(p)}catch(_){}L.push(s)}
      if(L.includes(cur))list=L}}catch(e){}
  PS=list;psCur=cur;renderPT();psSync();
}
/* ----- şerit ----- */
$('#ptList').addEventListener('click',e=>{const x=e.target.closest('[data-px]');if(x){psClose(x.dataset.px);return}const n=e.target.closest('[data-pid]');if(n)psSwitch(n.dataset.pid)});
$('#ptList').addEventListener('auxclick',e=>{if(e.button!==1)return;const n=e.target.closest('[data-pid]');if(n){e.preventDefault();psClose(n.dataset.pid)}});
$('#ptList').addEventListener('contextmenu',e=>{const n=e.target.closest('[data-pid]');if(!n)return;e.preventDefault();const id=n.dataset.pid;
  showCtx(e.clientX,e.clientY,[
    {l:'Yeniden adlandır',run:()=>{psSwitch(id);setTimeout(()=>{const t=$('#title');t.focus();t.select()},30)}},
    {l:'Projeyi çoğalt (yeni sekmede)',run:()=>{psSwitch(id);psDup()}},'-',
    {l:'Kapat',k:'Ctrl+W',run:()=>psClose(id)},
    {l:'Diğerlerini kapat',run:async()=>{psSwitch(id);for(const s of PS.filter(x=>x.id!==id)){const was=psCur;psSwitch(s.id);const n0=PS.length;await closeProject();if(PS.length===n0){break}}
      if(PS.some(x=>x.id===id)&&psCur&&psCur.id!==id)psSwitch(id)},en:()=>PS.length>1}])});
$('#ptList').addEventListener('wheel',e=>{if(e.deltaY&&!e.shiftKey){e.currentTarget.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
$('#ptNew').onclick=()=>psNewDlg();
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Tab'&&PS.length>1){e.preventDefault();e.stopPropagation();
  const i=PS.indexOf(psCur);psSwitch(PS[(i+(e.shiftKey?-1:1)+PS.length)%PS.length].id)}},true);
/* ----- yeni proje penceresi ----- */
const PT_KEY='wd-newproj';
let ptS={pre:'none',land:false,u:'cm',w:0,h:0};
function ptLoadPref(){try{const o=JSON.parse(localStorage.getItem(PT_KEY)||'null');if(o&&typeof o.pre==='string')ptS={...ptS,...o}}catch(_){}}
function ptSync(src){
  const cu=ptS.pre==='custom',none=ptS.pre==='none';
  $('#ptCu').hidden=!cu;$('#ptOr').disabled=none;$('#ptOpts').style.display=none?'none':'';
  if(WA_PRE[ptS.pre]){const d=waDims(ptS.pre,ptS.land);ptS.w=d[0];ptS.h=d[1]}
  else if(cu){if(ptS.land!==(ptS.w>ptS.h)&&ptS.w!==ptS.h){const t=ptS.w;ptS.w=ptS.h;ptS.h=t}}
  if(cu&&src!=='w'&&src!=='h'){$('#ptWv').value=waFmt(ptS.w,ptS.u);$('#ptHv').value=waFmt(ptS.h,ptS.u)}
  $('#ptPs').value=ptS.pre;$('#ptOr').value=ptS.land?'land':'por';$('#ptUn').value=ptS.u;
  const el=$('#ptInfo');el.className='wa-note';
  el.textContent=none?'Çalışma alanı olmadan boş, sınırsız bir tahta açılır. Alanı sonradan “Alan” menüsünden de ekleyebilirsin.'
    :'Tahtada '+Math.round(ptS.w)+' × '+Math.round(ptS.h)+' px ('+waFmt(ptS.w,'cm')+' × '+waFmt(ptS.h,'cm')+' cm) boyutunda çerçeveli bir alan oluşur; çizimini bunun içine yaparsın.';
}
function psNewDlg(){
  if(editing)endEdit();closePops();closeMenu();hideStart();ptLoadPref();
  $('#ptPs').innerHTML='<option value="none">Yok (boş, sınırsız tahta)</option>'+$('#waPs').innerHTML;
  $('#ptNm').value='';ptSync();$('#ptDlg').hidden=false;setTimeout(()=>{$('#ptPs').focus()},20);
}
function ptClose(){$('#ptDlg').hidden=true}
$('#ptPs').addEventListener('change',()=>{const v=$('#ptPs').value;ptS.pre=v;
  if(WA_PRE[v]){ptS.u=WA_PRE[v][2]==='mm'?'cm':WA_PRE[v][2];if(WA_SCR.includes(v))ptS.land=true}
  else if(v==='custom'&&!(ptS.w>0&&ptS.h>0)){const d=waDims('A4',false);ptS.w=d[0];ptS.h=d[1];ptS.u='cm'}
  ptSync()});
$('#ptOr').addEventListener('change',()=>{ptS.land=$('#ptOr').value==='land';ptSync()});
$('#ptUn').addEventListener('change',()=>{ptS.u=$('#ptUn').value;ptSync()});
for(const [id,k] of [['#ptWv','w'],['#ptHv','h']])$(id).addEventListener('input',()=>{const v=waNum($(id).value);if(!(v>0))return;ptS[k]=v*WA_F[ptS.u];ptS.land=ptS.w>ptS.h;ptSync(k)});
$('#ptNo').onclick=ptClose;
$('#ptDlg').addEventListener('pointerdown',e=>{if(e.target.id==='ptDlg')ptClose()});
$('#ptDlg').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();ptClose()}else if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type==='text'){e.preventDefault();$('#ptOk').click()}});
$('#ptTpl').onclick=()=>{ptClose();psSpawn(true);showStart()};
$('#ptOk').onclick=()=>{
  const none=ptS.pre==='none';
  if(!none&&!(ptS.w>=20&&ptS.h>=20&&ptS.w<=400000&&ptS.h<=400000)){toast('Ölçü geçersiz: en az 20 px, en çok 400 000 px');return}
  try{localStorage.setItem(PT_KEY,JSON.stringify({pre:ptS.pre,land:ptS.land,u:ptS.u,w:ptS.w,h:ptS.h}))}catch(_){}
  const o={title:$('#ptNm').value.trim()||'Adsız proje'};
  if(!none)o.area={name:WA_PRE[ptS.pre]?ptS.pre:'Alan',pre:ptS.pre,land:ptS.w>ptS.h,u:ptS.u,w:waR2(ptS.w),h:waR2(ptS.h),m:WA_SCR.includes(ptS.pre)?0:waR2(WA_F.cm),clamp:$('#ptCl').checked,exp:$('#ptEx').checked};
  ptClose();psCreate(o)};
function psCreate(o){
  psSpawn(true);
  proj.title=o.title||'Adsız proje';$('#title').value=proj.title;
  let a=null;
  if(o.area){a=Object.assign({id:uid('wa'),x:0,y:0},o.area);if(!a.clamp)delete a.clamp;if(!a.exp)delete a.exp;doc.wa=[a];waAct=a.id}
  renderTabs();render();
  if(a)waView(a);
  else{const n=mkNode({x:0,y:0,shape:'pill',w:200,fs:18,b:true});doc.nodes.push(n);view={x:vp.clientWidth/2-100,y:vp.clientHeight/3,z:1};render();markDirty(true);startEdit(n.id,null,true)}
  persist();psSync();
  toast(a?'Yeni proje: '+waLabel(a):'Yeni proje açıldı');
}
/* ----- projeler arası yapıştırma ----- */
function psXPaste(){ // true: pano başka bir projeden geliyor
  if(!clip||!clip.pid||!psCur||clip.pid===psCur.id)return false;
  proj.assets=proj.assets||{};
  if(clip.assets)for(const [k,v] of Object.entries(clip.assets))if(!proj.assets[k]){proj.assets[k]=v;idbPut(k,v)}
  return true}
function psAfterXPaste(){
  // eski projedeki tablolara giden bağlantılar burada anlamsız
  for(const id of sel){const n=get(id);if(!n)continue;if(n.link&&String(n.link).startsWith('board:'))n.link=null;if(n.tagSrc)n.tagSrc=null;if(n.tagSrc2)n.tagSrc2=null}
  clip.pid=psCur.id;   // aynı projede ikinci yapıştırma doğrudan olsun
  render();
  if(doc.kind!=='tags'&&waList().length){wfOpen({sc:'sel',md:'fit',up:false});toast('Başka projeden yapıştırıldı: alana sığdırma ayarını seç ya da Vazgeç')}
  else toast('Başka projeden yapıştırıldı');
}
"""
    rep("/* ---------- 2.2.0: QR kod ---------- */", CODE + "\n/* ---------- 2.2.0: QR kod ---------- */")
    return s
