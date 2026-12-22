# 2.12.0: cihaz blokları (portları düzenlenebilir), yayın / bilgisayar / akış sembolleri
def patch(s,S):
    def rep(o,n,c=1):
        nonlocal s
        assert s.count(o)==c,(s.count(o),o[:100])
        s=s.replace(o,n)
    a='// ---- 1.8.0: sigorta panosu';rep(a,open(S+'/patches/cat_yayin.js',encoding='utf-8').read()+'\n'+a)
    # boyut, kenarlar, çizim
    rep("const symLabelBelow=n=>[","const symLabelBelow=n=>!isDev(n)&&([")
    rep("||(n.shape==='nswitch'&&n.lp!=='above');\nconst symOff","||(n.shape==='nswitch'&&n.lp!=='above'));\nconst symOff")
    rep("const symFixed=n=>symLabelBelow(n)","const symFixed=n=>isDev(n)||symLabelBelow(n)")
    rep("const canFlip=n=>['bnc'","const canFlip=n=>!isDev(n)&&(['bnc'")
    rep("||!!(AR[n.shape]&&AR[n.shape].flip);","||!!(AR[n.shape]&&AR[n.shape].flip));")
    rep("function symMinH(n){return ","function symMinH(n){return isDev(n)?r1(symH(n)):")
    rep("function symH(n){\n","function symH(n){\n  if(isDev(n))return devGeo(n).H;\n")
    rep("const sidesFor=n=>","const sidesFor=n=>isDev(n)?['top','bottom',...devSides(n)]:")
    rep("function sidePts(n){","function sidePts(n){if(isDev(n))return devSides(n);")
    rep("  if(BRK.includes(n.shape)){brkPrims(","  if(isDev(n)){devPrims(n,P,ink,body,sw);return P}\n  if(BRK.includes(n.shape)){brkPrims(")
    rep("xk=xs.length?[n.shape,n.w,n.h,n.mh,n.lp,n.ru].join(','):''","xk=xs.length?[n.shape,n.w,n.h,n.mh,n.lp,n.ru].join(',')+(n.dv?JSON.stringify(n.dv):''):''")
    rep('px" title="Sürükleyerek bağla"></span>`}).join(\'\'))}','px" title="${isDev(n)?esc(devPortName(n,sd)):\'Sürükleyerek bağla\'}"></span>`}).join(\'\'))}')
    rep("const symKey=n=>JSON.stringify([","const symKey=n=>(isDev(n)?JSON.stringify([n.text,n.hide,n.dv||0]):'')+JSON.stringify([")
    # başlık bloğun içinde çizilir: ayrıca yazı kutusu çizilmez
    rep("const expN=","const expN=n=>{const x=expN0(n);return isDev(x)?{...x,text:'',dt:x.text}:x};\nconst expN0=")
    rep("ptype:n.ptype,lp:n.lp,text:n.text}))}","ptype:n.ptype,lp:n.lp,text:n.dt!=null?n.dt:n.text,dv:n.dv}))}")
    # çift tık ve sağ tık
    rep("{const z=get(id);if(z&&z.qr){","{const z=get(id);if(isDev(z)){if(isL(z)){lockMsg();return}devOpen(z);return}if(z&&z.qr){")
    rep("      ...(n.qr?[{l:'QR içeriğini düzenle…'","      ...(isDev(n)?[{l:'Cihazı düzenle (ad, portlar)…',k:'Çift tık',run:()=>devOpen(n),en:()=>!isL(n)&&!doc.locked}]:[]),\n      ...(n.qr?[{l:'QR içeriğini düzenle…'")
    rep("for(const k of ['ru','rw','cols','rows','ptype','lp'])delete n[k];","for(const k of ['ru','rw','cols','rows','ptype','lp','dv'])delete n[k];")
    rep("for(const k of ['ru','rw','cols','rows','ptype','lp','tagSrc','tagSrc2','fx','fy'])delete n[k];","for(const k of ['ru','rw','cols','rows','ptype','lp','tagSrc','tagSrc2','fx','fy','dv'])delete n[k];")
    rep("  if(!$('#qrM').hidden){if(e.key==='Escape')qrClose();return}","  if(!$('#dvM').hidden){if(e.key==='Escape')devClose();return}\n  if(!$('#qrM').hidden){if(e.key==='Escape')qrClose();return}")
    CSS="""
/* 2.12.0: cihaz bloğu */
.node[class*="sh-dv_"] .txt,.node[class*="sh-dv_"]>.port[data-side=left],.node[class*="sh-dv_"]>.port[data-side=right]{display:none!important}
#dvM .dvd{width:min(620px,calc(100vw - 24px));max-width:none}
#dvM .row{margin-top:14px}
.dvd .dv-r{display:grid;grid-template-columns:1.4fr 1fr;gap:10px;margin-bottom:10px}
.dvd label{display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:var(--mute);min-width:0}
.dvd input[type=text],.dvd textarea,.dvd input[type=number]{box-sizing:border-box;width:100%;font:inherit;font-size:14px;color:var(--ink);padding:7px 9px;border:1px solid var(--line);border-radius:8px;background:var(--panel)}
.dvd textarea{height:230px;resize:vertical;font-size:13px;line-height:1.45;white-space:pre;overflow:auto}
.dvd .dv-c{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.dvd .dv-n{display:flex;gap:6px;align-items:center;margin-top:6px;font-size:12.5px;color:var(--mute)}
.dvd .dv-n input{width:70px;padding:4px 7px}
.dvd .dv-h{font-size:12px;color:var(--mute);margin:10px 0 4px;line-height:1.4}
"""
    rep("#rotMenu{min-width:200px}","#rotMenu{min-width:200px}"+CSS)
    HTML="""<div class="modal" id="dvM" hidden><div role="dialog" aria-modal="true" aria-labelledby="dvT" class="dvd">
  <h3 id="dvT">Cihazı düzenle</h3>
  <div class="dv-r"><label>Cihaz adı<input type="text" id="dvN" maxlength="80"></label><label>Marka / konum<input type="text" id="dvB" maxlength="40"></label></div>
  <div class="dv-c"><div><label>Girişler (sol)<textarea id="dvL" spellcheck="false" wrap="off"></textarea></label><div class="dv-n"><span>Port sayısı</span><input type="number" id="dvLn" min="0" max="200" aria-label="Giriş sayısı"></div></div>
    <div><label>Çıkışlar (sağ)<textarea id="dvR" spellcheck="false" wrap="off"></textarea></label><div class="dv-n"><span>Port sayısı</span><input type="number" id="dvRn" min="0" max="200" aria-label="Çıkış sayısı"></div></div></div>
  <div class="dv-h">Her satır bir porttur. Boş satır aralık bırakır; # ile başlayan satır yeni bölüm açar.</div>
  <label>Alt yazı (IP adresi, not)<input type="text" id="dvF" maxlength="80"></label>
  <div class="row"><button class="btn" id="dvNo">Vazgeç</button><button class="btn pri" id="dvYes">Uygula</button></div>
</div></div>
"""
    rep('<div class="modal" id="qrM" hidden>',HTML+'<div class="modal" id="qrM" hidden>')
    CODE=r"""
/* ---------- 2.12.0: cihaz bloğu penceresi ---------- */
let dvCur=null;
const dvLines=t=>t.replace(/\s+$/,'').split('\n').map(s=>s.trimEnd().slice(0,60)).slice(0,260),dvIsP=s=>!!s.trim()&&!/^#/.test(s);
function devOpen(n){if(boardLocked())return;if(editing)endEdit();dvCur=n.id;const v=n.dv||{},{l,r}=devLists(n);
  $('#dvN').value=n.text||'';$('#dvB').value=v.b||'';$('#dvF').value=v.f||'';$('#dvL').value=l.join('\n');$('#dvR').value=r.join('\n');devCnt();$('#dvM').hidden=false;setTimeout(()=>{$('#dvN').focus();$('#dvN').select()},20)}
function devClose(){$('#dvM').hidden=true;dvCur=null}
function devCnt(){for(const k of ['L','R'])if(document.activeElement!==$('#dv'+k+'n'))$('#dv'+k+'n').value=dvLines($('#dv'+k).value).filter(dvIsP).length}
// sayı değişince: fazlalar sondan silinir, eksikler son portun adı sayarak eklenir
function devSetCnt(k){const T=$('#dv'+k),A=dvLines(T.value),want=Math.max(0,Math.min(200,Math.round(+$('#dv'+k+'n').value||0)));let c=A.filter(dvIsP).length;
  while(c>want){let i=A.length-1;while(i>=0&&!dvIsP(A[i]))i--;A.splice(i,1);c--}
  while(c<want){let i=A.length-1;while(i>=0&&!(dvIsP(A[i])&&/\d+$/.test(A[i])))i--;const m=i>=0?/^(.*?)(\d+)$/.exec(A[i].trim()):null;
    A.splice(i>=0?i+1:A.length,0,m?m[1]+String(+m[2]+1).padStart(m[2].length,'0'):(k==='L'?'IN ':'OUT ')+(c+1));c++}
  T.value=A.filter((x,i)=>i||x.trim()||A.length>1).join('\n')}
function devApply(){const n=get(dvCur);if(!n||isL(n)||boardLocked()){devClose();return}
  const l=dvLines($('#dvL').value),r=dvLines($('#dvR').value),D=DEV[n.shape],b=$('#dvB').value.trim(),f=$('#dvF').value.trim(),nv={},o0={...n},G0=devGeo(n).G;
  if(JSON.stringify(l)!==JSON.stringify(D.l))nv.l=l;if(JSON.stringify(r)!==JSON.stringify(D.r))nv.r=r;if(b)nv.b=b;if(f)nv.f=f;
  const t=$('#dvN').value.trim();if(t===(n.text||'')&&JSON.stringify(nv)===JSON.stringify(n.dv||{})){devClose();return}
  pushHist();n.text=t;if(Object.keys(nv).length)n.dv=nv;else delete n.dv;n.mh=symMinH(n);n.h=n.mh;
  // bağlı kablolar kendi portunda kalır: önce aynı adlı, yoksa aynı sıradaki port
  const G1=devGeo(n).G;let lost=0;for(const e of doc.edges)for(const [q,k] of [['a','as'],['b','bs']]){if(e[q]!==n.id)continue;const m=/^s:(left|right):([\d.]+)$/.exec(e[k]||'');if(!m)continue;
    const A=m[1]==='left'?G0.L:G0.R,B=m[1]==='left'?G1.L:G1.R;let i=A.findIndex(p=>Math.abs(p.y/G0.U-m[2])<1e-3);if(i<0)continue;
    const nm=A[i].t,nth=A.slice(0,i).filter(p=>p.t===nm).length;let c=B.filter(p=>p.t===nm)[nth]||(A.some((p,j)=>j!==i&&B[i]&&p.t===B[i].t)?null:B[i]);if(!c){c=B[Math.min(i,B.length-1)];lost++}
    e[k]=c?'s:'+m[1]+':'+Math.round(c.y/G1.U*1e5)/1e5:m[1]}
  devClose();render();toast(lost?lost+' kablonun portu silindi: en yakın porta alındı':'Cihaz güncellendi')}
for(const k of ['L','R']){$('#dv'+k).addEventListener('input',devCnt);$('#dv'+k+'n').addEventListener('change',()=>devSetCnt(k))}
$('#dvNo').onclick=devClose;$('#dvYes').onclick=devApply;$('#dvM').addEventListener('pointerdown',e=>{if(e.target.id==='dvM')devClose()});
$('#dvM').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey||e.target.tagName==='INPUT'&&e.target.type==='text')){e.preventDefault();devApply()}});
"""
    rep("/* ---------- 2.2.0: QR kod ---------- */",CODE+"/* ---------- 2.2.0: QR kod ---------- */")
    return s
