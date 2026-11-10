import os
def patch(s,S):
    def rep(o,n):
        nonlocal s
        assert s.count(o)==1,(s.count(o),o[:90])
        s=s.replace(o,n)
    lib=open(S+'/patches/qr_lib.js',encoding='utf-8').read()
    lib=lib.replace('</script','<\\/script')
    CSS=r"""
/* 2.2.0: QR */
.qrd{width:min(520px,calc(100vw - 24px));max-width:100%}
.qrd textarea{width:100%;box-sizing:border-box;min-height:92px;resize:vertical;font-family:inherit;font-size:14px;line-height:1.4;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--ink,inherit)}
.qrd .qr-pre{display:flex;gap:14px;align-items:flex-start;margin:10px 0}
.qrd .qr-box{flex:0 0 150px;height:150px;border:1px solid var(--line);border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fff}
.qrd .qr-box svg{width:100%;height:100%;display:block}
.qrd .qr-set{flex:1;display:flex;flex-direction:column;gap:8px;font-size:13px}
.qrd .qr-set label{display:flex;align-items:center;justify-content:space-between;gap:8px}
.qrd .qr-set select,.qrd .qr-set input[type=color]{width:100px;min-width:0;box-sizing:border-box}
.qrd .qr-set label{min-width:0}
.qrd .qr-presets{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 8px}
.qrd .qr-presets button{font-size:12px;padding:4px 9px;border:1px solid var(--line);border-radius:999px;background:var(--panel);color:inherit;cursor:pointer}
.qrd .qr-presets button:hover{border-color:var(--accent)}
.qrd .qr-msg{font-size:12px;color:var(--mute);min-height:16px}
.qrd .qr-msg.err{color:#c0392b}
"""
    rep("#rotMenu{min-width:200px}","#rotMenu{min-width:200px}"+CSS)
    HTML="""<div class="modal" id="qrM" hidden><div role="dialog" aria-modal="true" aria-labelledby="qrT" class="qrd">
  <h3 id="qrT">QR kod</h3>
  <div class="qr-presets"><span style="font-size:12px;color:var(--mute);align-self:center">Hazır:</span>
    <button type="button" data-p="url">Web bağlantısı</button><button type="button" data-p="dev">Cihaz etiketi</button><button type="button" data-p="free">Serbest metin</button></div>
  <textarea id="qrTxt" placeholder="QR koda yazılacak içerik (bağlantı, cihaz bilgisi, serbest metin…)" spellcheck="false"></textarea>
  <div class="qr-pre"><div class="qr-box" id="qrBox"></div>
    <div class="qr-set">
      <label>Hata düzeltme<select id="qrEcc"><option value="L">Düşük (7)</option><option value="M" selected>Orta (15)</option><option value="Q">Yüksek (25)</option><option value="H">En yüksek (30)</option></select></label>
      <label>Kod rengi<input type="color" id="qrFg" value="#000000"></label>
      <label>Zemin rengi<input type="color" id="qrBg" value="#ffffff"></label>
      <label>WD logosu<select id="qrLogo"><option value="black">Siyah</option><option value="code">Kod rengi</option><option value="none">Yok</option></select></label>
      <label style="justify-content:flex-start"><input type="checkbox" id="qrClr" checked> Logo çevresini temizle (okunaklı olur)</label>
      <div class="qr-msg" id="qrMsg"></div></div></div>
  <div class="row"><button class="btn" id="qrNo">Vazgeç</button><button class="btn pri" id="qrYes">Tahtaya ekle</button></div>
</div></div>
"""
    rep('<div class="modal" id="choiceM" hidden>',HTML+'<div class="modal" id="choiceM" hidden>')
    # kısayol / ESC
    rep("  if(!$('#shareM').hidden){if(e.key==='Escape')$('#shareM').hidden=true;return}",
        "  if(!$('#qrM').hidden){if(e.key==='Escape')qrClose();return}\n  if(!$('#shareM').hidden){if(e.key==='Escape')$('#shareM').hidden=true;return}")
    # düzenleme: QR ise pencereyi aç
    rep("{const z=get(id);if(z&&(z.shape==='image'||z.shape==='pt'))return;",
        "{const z=get(id);if(z&&z.qr){if(isL(z)){lockMsg();return}qrOpen(z);return}if(z&&(z.shape==='image'||z.shape==='pt'))return;")
    # yerleştirme
    rep("toast((t.table?'Tablo':t.shape==='text'?'Yazı':'Şekil')+':","toast((t.qr?'QR kod':t.table?'Tablo':t.shape==='text'?'Yazı':'Şekil')+':")
    rep("  if(T.table){addTableAt(T.table,","  if(T.qr){addQrAt(T.qr,p||[rect.x+rect.w/2,rect.y+rect.h/2],rect);return}\n  if(T.table){addTableAt(T.table,")
    rep("  if(T.table){const q=T.table,w=Math.max(q.c*24,r.w)",
        "  if(T.qr){const w=Math.max(40,Math.min(r.w,r.h)),sv=qrSvg(T.qr.t,T.qr.e,T.qr.fg,T.qr.bg,T.qr.logo,T.qr.clr);\n"
        "    return `<g transform=\"translate(${r.x} ${r.y})\"><image href=\"${svgUrl(sv)}\" width=\"${r1(w)}\" height=\"${r1(w)}\" opacity=\".6\"/><rect width=\"${r1(w)}\" height=\"${r1(w)}\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"${r1(1.5/z)}\" ${dash}/></g>`}\n"
        "  if(T.table){const q=T.table,w=Math.max(q.c*24,r.w)")
    # sağ tık menüsü
    rep("      {l:'Döndür',k:'▸',run:()=>showCtx(e.clientX,e.clientY,rotItems()),en:()=>!isL(n)&&!doc.locked},",
        "      ...(n.qr?[{l:'QR içeriğini düzenle…',k:'Çift tık',run:()=>qrOpen(n),en:()=>!isL(n)&&!doc.locked}]:[]),\n"
        "      {l:'Döndür',k:'▸',run:()=>showCtx(e.clientX,e.clientY,rotItems()),en:()=>!isL(n)&&!doc.locked},")
    # üst menü + araç çubuğu
    rep("    {l:'Tablo…',k:'satır × sütun',","    {l:'QR kod…',k:'bağlantı, cihaz, metin',run:()=>qrOpen(null)},\n    {l:'Tablo…',k:'satır × sütun',")
    rep("""<span>Dosya</span></button>`}""",
        """<span>Dosya</span></button>
    <button class="shp-b imp" data-imp="qr" title="QR kod ekle (bağlantı, cihaz bilgisi veya serbest metin)"><svg width="40" height="26" viewBox="0 0 40 26" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="9" y="1.5" width="9" height="9" rx="1"/><rect x="22" y="1.5" width="9" height="9" rx="1"/><rect x="9" y="14.5" width="9" height="9" rx="1"/><path d="M12 4.5h3v3h-3zM25 4.5h3v3h-3zM12 17.5h3v3h-3zM22 15h3v3h-3zM28 18v5M22 21h3"/></svg><span>QR kod</span></button>`}""")
    rep("if(g)g.open=false;pickFiles(b.dataset.imp)}});","if(g)g.open=false;if(b.dataset.imp==='qr')qrOpen(null);else pickFiles(b.dataset.imp)}});")
    # ana kod
    CODE=r"""
/* ---------- 2.2.0: QR kod ---------- */
const QRLIB=(()=>{__QRLIB__;return qrcode})();
QRLIB.stringToBytes=QRLIB.stringToBytesFuncs['UTF-8'];
const QR_LG=__QRLG__;
function qrSvg(text,ecc,fg,bg,logo,clr){
  logo=logo||'black';if(clr===undefined)clr=true;
  const useL=logo!=='none';let q=null;
  if(useL){for(let t=5;t<=40&&!q;t++){try{const x=QRLIB(t,'H');x.addData(String(text),'Byte');x.make();q=x}catch(_){}}if(!q)throw new Error('uzun')}
  else{q=QRLIB(0,ecc||'M');q.addData(String(text),'Byte');q.make()}
  const N=q.getModuleCount(),Q=4,Z=N+2*Q;
  let cx0=0,cy0=0,cw=0,ch=0,sc=1,lx=0,ly=0;
  if(useL){const lw=N*0.34;sc=lw/QR_LG.w;const lh=QR_LG.h*sc;cw=Math.ceil(lw)+2;ch=Math.ceil(lh)+2;if((N-cw)%2)cw++;if((N-ch)%2)ch++;cx0=(N-cw)/2;cy0=(N-ch)/2;lx=Q+(N-lw)/2;ly=Q+(N-lh)/2}
  const dk=(r,c)=>q.isDark(r,c)&&!(useL&&clr&&r>=cy0&&r<cy0+ch&&c>=cx0&&c<cx0+cw);
  let d='';
  for(let r=0;r<N;r++){let c=0;while(c<N){if(dk(r,c)){let e=c;while(e<N&&dk(r,e))e++;d+=`M${c+Q} ${r+Q}h${e-c}v1h-${e-c}z`;c=e}else c++}}
  const lg=useL?`<path transform="translate(${lx.toFixed(3)} ${ly.toFixed(3)}) scale(${sc.toFixed(5)})" d="${QR_LG.d}" fill="${logo==='code'?(fg||'#000000'):'#000000'}" fill-rule="evenodd"/>`:'';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Z*8}" height="${Z*8}" viewBox="0 0 ${Z} ${Z}" shape-rendering="crispEdges"><rect width="${Z}" height="${Z}" fill="${bg||'#ffffff'}"/><path d="${d}" fill="${fg||'#000000'}"/>${lg}</svg>`;
}
let qrCur=null;
const QR_PRE={url:'https://',dev:'Cihaz: \nIP: \nKonum: \nSeri no: ',free:''};
function qrLum(h){h=/^#[0-9a-f]{6}$/i.test(h)?h:'#000000';const v=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(c=>c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]}
let qrEccUser='M';
function qrVal(){const lg=$('#qrLogo').value;return {t:$('#qrTxt').value.replace(/\s+$/,''),e:lg!=='none'?qrEccUser:$('#qrEcc').value,fg:$('#qrFg').value,bg:$('#qrBg').value,logo:lg,clr:$('#qrClr').checked}}
function qrPreview(){
  const lgOn=$('#qrLogo').value!=='none',se=$('#qrEcc');if(lgOn&&!se.disabled){qrEccUser=se.value;se.value='H';se.disabled=true}else if(!lgOn&&se.disabled){se.disabled=false;se.value=qrEccUser}$('#qrClr').disabled=!lgOn;
  const v=qrVal(),m=$('#qrMsg'),box=$('#qrBox');m.className='qr-msg';$('#qrYes').disabled=false;
  if(!v.t.trim()){box.innerHTML='';m.textContent='İçerik yaz; önizleme burada görünür.';$('#qrYes').disabled=true;return false}
  try{box.innerHTML=qrSvg(v.t,v.e,v.fg,v.bg,v.logo,v.clr)}catch(err){box.innerHTML='';m.className='qr-msg err';m.textContent='İçerik çok uzun. Metni kısalt, logoyu kapat ya da hata düzeltme düzeyini düşür.';$('#qrYes').disabled=true;return false}
  m.textContent=v.t.length+' karakter'+(lgOn?' · Logo açıkken hata düzeltme otomatik En yüksek olur.':'')+(qrLum(v.fg)>=qrLum(v.bg)?' · Uyarı: kod rengi zeminden açık; bazı okuyucular ters renkli kodu okuyamaz.':'');return true;
}
function qrOpen(n){
  if(boardLocked())return;qrCur=n||null;if(editing)endEdit();
  const q=n&&n.qr?n.qr:{t:'',e:'M',fg:'#000000',bg:'#ffffff'};
  $('#qrEcc').disabled=false;qrEccUser=q.e||'M';$('#qrTxt').value=q.t;$('#qrEcc').value=qrEccUser;$('#qrFg').value=q.fg;$('#qrBg').value=q.bg;$('#qrLogo').value=q.logo||'black';$('#qrClr').checked=q.clr!==false;
  $('#qrT').textContent=n?'QR kodu düzenle':'QR kod ekle';$('#qrYes').textContent=n?'Güncelle':'Tahtaya ekle';
  $('#qrM').hidden=false;qrPreview();setTimeout(()=>{const t=$('#qrTxt');t.focus();t.setSelectionRange(t.value.length,t.value.length)},20);
}
function qrClose(){$('#qrM').hidden=true;qrCur=null}
for(const id of ['qrTxt','qrEcc','qrFg','qrBg','qrLogo','qrClr']){const el=document.getElementById(id);el.addEventListener('input',qrPreview);el.addEventListener('change',qrPreview)}
document.querySelector('.qr-presets').addEventListener('click',e=>{const b=e.target.closest('button[data-p]');if(!b)return;const t=$('#qrTxt');t.value=QR_PRE[b.dataset.p];qrPreview();t.focus();t.setSelectionRange(t.value.length,t.value.length)});
$('#qrNo').onclick=qrClose;
$('#qrM').addEventListener('pointerdown',e=>{if(e.target.id==='qrM')qrClose()});
$('#qrYes').onclick=()=>{
  if(!qrPreview())return;const v=qrVal(),n=qrCur;
  if(n){if(isL(n)||boardLocked()){qrClose();return}pushHist();n.qr=v;n.imgId=addAsset(svgUrl(qrSvg(v.t,v.e,v.fg,v.bg,v.logo,v.clr)));n.ar=1;render();qrClose();toast('QR kod güncellendi');return}
  qrClose();setPlace({qr:v});
};
function addQrAt(o,p,rect){
  if(boardLocked())return;pushHist();
  const side=rect&&Math.min(rect.w,rect.h)>12?Math.max(60,Math.round(Math.min(rect.w,rect.h)/10)*10):140;
  o={logo:'black',clr:true,...o};const n=makeImageNode(svgUrl(qrSvg(o.t,o.e,o.fg,o.bg,o.logo,o.clr)),side,side,p,side);
  n.qr={...o};n.ar=1;n.w=side;n.mh=side;n.h=side;n.sw=0;n.fill='none';
  if(rect&&Math.min(rect.w,rect.h)>12){n.x=snap10(rect.x);n.y=snap10(rect.y)}
  if(editing)endEdit();sel=new Set([n.id]);selEdge=null;render();
}
"""
    CODE=CODE.replace('__QRLIB__',lib).replace('__QRLG__',open(S+'/patches/qr_logo.json',encoding='utf-8').read())
    rep("/* ---------- 2.1.0: tablo ---------- */",CODE+"\n/* ---------- 2.1.0: tablo ---------- */")
    return s
