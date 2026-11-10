def patch(s):
    def rep(o,n,cnt=1):
        nonlocal s
        assert s.count(o)==cnt,(s.count(o),o[:100])
        s=s.replace(o,n)
    # ---------- gizleme: kaç harf varsa o kadar * ----------
    rep("const maskT=t=>String(t).split('\\n').map(l=>l.trim()?'******':'').join('\\n');",
        "const maskT=t=>String(t).replace(/\\S/gu,'*');")
    rep("const expN=n=>n&&n.hide&&n.text?{...n,text:n.hide==='full'?'':maskT(n.text)}:n;",
        "const expN=n=>n&&n.hide&&n.text?{...n,text:maskT(n.text)}:n;")
    rep("    if(editing!==n.id&&t.textContent!==n.text)t.textContent=n.text;\n    t.style.visibility=n.hide==='full'&&editing!==n.id?'hidden':'';",
        "    {const dt=n.hide==='full'?maskT(n.text):n.text;if(editing!==n.id&&t.textContent!==dt)t.textContent=dt}\n    t.style.visibility='';")
    rep("title=n.hide==='print'?'Baskıda gizli (** olarak basılır)':n.hide==='full'?'Yazı gizli':'';",
        "title=n.hide==='print'?'Baskıda ve dışa aktarmada gizli (* olarak çıkar)':n.hide==='full'?'Yazı gizli (* olarak görünür)':'';")
    rep("toast(mode==='print'?'Yazı baskıda ve dışa aktarmada ** olarak görünecek':mode==='full'?'Yazı gizlendi · geri getirmek için sağ tık → Gizlenenleri göster':'Yazı gösteriliyor')",
        "toast(mode==='print'?'Yazı baskıda, dışa aktarmada ve yayınlanan sayfada * olarak görünecek':mode==='full'?'Yazı gizlendi: harf sayısı kadar * görünür · geri getirmek için sağ tık → Yazıyı göster':'Yazı gösteriliyor')")
    rep("{l:'Baskıda gizle',k:'** görünür',","{l:'Baskıda gizle',k:'ekranda açık',")
    rep("{l:'Tamamen gizle',k:'programda da',","{l:'Tamamen gizle',k:'* görünür',")
    rep("<dd>Baskıda gizle (** basılır) veya tamamen gizle · Gizlenenleri göster: geri getir</dd>",
        "<dd>Baskıda gizle (baskıda * çıkar) veya tamamen gizle (programda da harf sayısı kadar *) · Yayınlanan sayfada PIN ile açılır</dd>")
    # ---------- SVG: gizli yazıları ayır ----------
    a=s.index("    if(n.text&&isVt(n))h+=svgVt(n);\n    else if(n.text){const p=pads(n),lines=wrapLines(n)")
    b_=s.index("    h+='</g>'};",a)
    new=("    const txtS=m=>{if(!m.text)return '';if(isVt(m))return svgVt(m);const p=pads(m),lines=wrapLines(m),lh=m.fs*1.3,x=m.al==='left'?p.l:m.al==='right'?m.w-p.r:p.l+(m.w-p.l-p.r)/2,y0=(m.h+p.t-p.b-lines.length*lh)/2+lh/2;\n"
         "      let q=`<text font-family=\"'${esc(m.ff)}', sans-serif\" font-size=\"${m.fs}\" font-weight=\"${m.b?700:400}\" font-style=\"${m.i?'italic':'normal'}\" fill=\"${m.tc}\" text-anchor=\"${m.al==='left'?'start':m.al==='right'?'end':'middle'}\">`;\n"
         "      lines.forEach((l,i)=>{q+=`<tspan x=\"${r1(x)}\" y=\"${r1(y0+i*lh)}\" dominant-baseline=\"central\">${esc(l)||' '}</tspan>`});return q+'</text>'};\n"
         "    if(SECOUT&&n0.hide&&n0.text){h+=`<g data-m=\"${esc(n0.id)}\">${txtS(n)}</g>`;SECOUT[n0.id]=txtS({...n,text:n0.text})}else h+=txtS(n);\n")
    s=s[:a]+new+s[b_:]
    # ---------- geri al: yayın bilgisi kaybolmasın ----------
    rep("function restore(s){tagForce=true;const curId=doc&&doc.id,keep=proj.assets;proj=JSON.parse(s);proj.assets=keep||{};",
        "function restore(s){tagForce=true;const curId=doc&&doc.id,keep=proj.assets,kpub=proj.opts&&proj.opts.pub;proj=JSON.parse(s);proj.assets=keep||{};if(kpub){proj.opts=proj.opts||{};proj.opts.pub=kpub}")
    # ---------- menü ----------
    rep("    {l:'Paylaş…',run:openShare},","    {l:'Sayfayı yayınla (QR ile telefondan aç)…',run:()=>pubOpen()},\n    {l:'Paylaş…',run:openShare},")
    rep("  if(!$('#qrM').hidden){if(e.key==='Escape')qrClose();return}",
        "  if(!$('#pubM').hidden){if(e.key==='Escape')pubClose();return}\n  if(!$('#qrM').hidden){if(e.key==='Escape')qrClose();return}")
    # QR penceresine \"yayınlanan sayfa\"
    rep('<button type="button" data-p="free">Serbest metin</button>','<button type="button" data-p="free">Serbest metin</button><button type="button" data-p="pub">Yayınlanan sayfa</button>')
    rep("const t=$('#qrTxt');t.value=QR_PRE[b.dataset.p];qrPreview();",
        "const t=$('#qrTxt');if(b.dataset.p==='pub'){const r=pubRec();if(!r){toast('Bu sayfa henüz yayınlanmadı: Dosya → Sayfayı yayınla');return}t.value=r.url}else t.value=QR_PRE[b.dataset.p];qrPreview();")
    # ---------- CSS + HTML ----------
    CSS=r"""
/* 2.3.0: sayfa yayınlama */
.pubd{width:min(540px,calc(100vw - 24px));max-width:100%}
.pubd label.pf{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:600;color:var(--mute);margin-top:10px}
.pubd input[type=text],.pubd input[type=password],.pubd input[type=url]{font:inherit;font-size:14px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:inherit;width:100%;box-sizing:border-box}
.pubd .pub-note{font-size:12.5px;color:var(--mute);margin:6px 0 0;line-height:1.45}
.pubd .pub-msg{font-size:13px;min-height:18px;margin-top:10px}.pubd .pub-msg.err{color:#c0392b}.pubd .pub-msg.ok{color:#1e8449}
.pubd .pub-res{margin-top:12px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--panel-2,#f4f6fa)}
.pubd .pub-res .rr{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.pubd .pub-res .rr button{font-size:12.5px;padding:5px 10px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:inherit;cursor:pointer}
.pubd .pub-res .rr button:hover{border-color:var(--accent)}
.pubd .pub-res .rr .dng{color:#c0392b}
"""
    rep("#rotMenu{min-width:200px}","#rotMenu{min-width:200px}"+CSS)
    HTML="""<div class="modal" id="pubM" hidden><div role="dialog" aria-modal="true" aria-labelledby="pubT" class="pubd">
  <h3 id="pubT">Sayfayı yayınla</h3>
  <p class="pub-note" id="pubWhat"></p>
  <label class="pf">Sunucu adresi (Cloudflare Worker)<input type="url" id="pubUrl" placeholder="https://workdraw.hesabin.workers.dev" autocomplete="off" spellcheck="false"></label>
  <label class="pf">Yayın parolası<input type="password" id="pubTok" autocomplete="off" spellcheck="false"></label>
  <label class="pf">PIN (gizli yazıları görmek için)<input type="text" id="pubPin" placeholder="4–32 karakter" autocomplete="off" spellcheck="false" maxlength="32"></label>
  <p class="pub-note" id="pubHid"></p>
  <div class="pub-msg" id="pubMsg"></div>
  <div class="pub-res" id="pubRes" hidden><div style="font-size:12px;font-weight:600;color:var(--mute)">Yayınlanan bağlantı</div>
    <input type="text" id="pubLink" readonly style="margin-top:6px">
    <div class="rr"><button type="button" id="pubCopy">Bağlantıyı kopyala</button><button type="button" id="pubQr">QR kod olarak tahtaya ekle</button><button type="button" id="pubOpenL">Aç</button><button type="button" id="pubDel" class="dng">Yayını kaldır</button></div></div>
  <div class="row" style="margin-top:14px"><button class="btn" id="pubTest">Bağlantıyı dene</button><span style="flex:1"></span><button class="btn" id="pubNo">Kapat</button><button class="btn pri" id="pubGo">Yayınla</button></div>
</div></div>
"""
    rep('<div class="modal" id="qrM" hidden>',HTML+'<div class="modal" id="qrM" hidden>')
    CODE=r"""
/* ---------- 2.3.0: sayfa yayınlama (QR ile telefondan görüntüleme) ---------- */
let SECOUT=null;
const PUB_KEY='wd-pub';
function pubCfg(){try{return JSON.parse(localStorage.getItem(PUB_KEY)||'{}')||{}}catch(_){return {}}}
function pubSaveCfg(c){try{localStorage.setItem(PUB_KEY,JSON.stringify(c))}catch(_){}}
const pubNorm=u=>{u=String(u||'').trim().replace(/\/+$/,'');if(u&&!/^https?:\/\//i.test(u))u='https://'+u;return u};
const pubRec=()=>doc&&proj&&proj.opts&&proj.opts.pub&&proj.opts.pub[doc.id]||null;
const pubHidden=()=>doc.nodes.filter(n=>n.hide&&n.text&&String(n.text).trim()).length;
function pubMsg(t,c){const m=$('#pubMsg');m.className='pub-msg'+(c?' '+c:'');m.textContent=t||''}
function pubRefresh(){
  const r=pubRec(),n=pubHidden();
  $('#pubT').textContent=r?'Yayını güncelle':'Sayfayı yayınla';$('#pubGo').textContent=r?'Güncelle':'Yayınla';
  $('#pubWhat').textContent='“'+doc.name+'” sayfası Cloudflare sunucuna yüklenir; QR kodu okutan telefonda açılır. Sonradan Güncelle dersen bağlantı (ve basılı QR) aynı kalır, içerik yenilenir.';
  $('#pubHid').textContent=n?n+' gizli yazı var: sayfada harf sayısı kadar * görünür, PIN girilince açılır. Gerçek yazılar PIN girilene kadar telefona hiç gönderilmez.':'Bu sayfada gizlenmiş yazı yok: QR kodu okutan herkes sayfanın tamamını görür. (Gizlemek için yazıya sağ tık → Yazıyı gizle.)';
  $('#pubRes').hidden=!r;if(r)$('#pubLink').value=r.url;
}
function pubOpen(){
  if(!doc)return;if(editing)endEdit();const c=pubCfg(),r=pubRec();
  $('#pubUrl').value=c.url||'';$('#pubTok').value=c.tok||'';$('#pubPin').value=r&&r.pin||'';pubMsg('');pubRefresh();
  $('#pubM').hidden=false;setTimeout(()=>{(!c.url?$('#pubUrl'):$('#pubPin')).focus()},20);
}
function pubClose(){$('#pubM').hidden=true}
function pubBusy(b){for(const id of ['pubGo','pubTest','pubDel'])$('#'+id).disabled=b}
async function pubCall(url,path,tok,opt){
  const r=await fetch(url+path,{...opt,headers:{authorization:'Bearer '+tok,'content-type':'application/json'}});
  const j=await r.json().catch(()=>({}));return {r,j};
}
async function pubTest(){
  const url=pubNorm($('#pubUrl').value),tok=$('#pubTok').value.trim();
  if(!url||!tok){pubMsg('Sunucu adresi ve yayın parolası gerekli','err');return}
  pubBusy(true);pubMsg('Deneniyor…');
  try{const {r,j}=await pubCall(url,'/api/ping',tok);
    if(r.ok&&j.ok){pubMsg('Bağlantı tamam: sunucu çalışıyor, parola doğru.','ok');pubSaveCfg({url,tok})}
    else pubMsg(j.hata||('Sunucu yanıtı: '+r.status),'err')}
  catch(_){pubMsg('Sunucuya ulaşılamadı. Adresi ve internet bağlantısını kontrol et.','err')}
  pubBusy(false);
}
async function pubPublish(){
  const url=pubNorm($('#pubUrl').value),tok=$('#pubTok').value.trim(),pin=$('#pubPin').value,n=pubHidden();
  if(!url||!tok){pubMsg('Sunucu adresi ve yayın parolası gerekli','err');return}
  if(n&&(pin.length<4||pin.length>32)){pubMsg('Gizli yazı var: 4–32 karakterlik bir PIN yaz','err');return}
  let pay;try{SECOUT={};const svg=svgString(false);pay={svg,secrets:SECOUT}}finally{SECOUT=null}
  const old=pubRec();pubBusy(true);pubMsg('Yükleniyor…');
  try{
    const {r,j}=await pubCall(url,'/api/publish',tok,{method:'POST',body:JSON.stringify({id:old&&old.url&&old.url.startsWith(url+'/')?old.id:undefined,title:(proj.title||'Çizim')+' · '+doc.name,svg:pay.svg,secrets:pay.secrets,pin:n?pin:''})});
    if(!r.ok||!j.ok){pubMsg(j.hata||('Sunucu hatası ('+r.status+')'),'err');pubBusy(false);return}
    proj.opts=proj.opts||{};proj.opts.pub=proj.opts.pub||{};proj.opts.pub[doc.id]={id:j.id,url:j.url,pin:n?pin:'',t:Date.now()};
    pubSaveCfg({url,tok});persist();if(!dirty)markDirty(true);pubRefresh();
    pubMsg(old&&old.id===j.id?'Güncellendi: bağlantı aynı kaldı.':'Yayınlandı. Şimdi QR kodunu tahtaya ekleyebilirsin.','ok');
  }catch(_){pubMsg('Sunucuya ulaşılamadı. Adresi ve internet bağlantısını kontrol et.','err')}
  pubBusy(false);
}
async function pubRemove(){
  const r0=pubRec();if(!r0)return;const url=pubNorm($('#pubUrl').value),tok=$('#pubTok').value.trim();
  if(!url||!tok){pubMsg('Kaldırmak için sunucu adresi ve yayın parolası gerekli','err');return}
  pubBusy(true);pubMsg('Kaldırılıyor…');
  try{const {r,j}=await pubCall(url,'/api/pages/'+r0.id,tok,{method:'DELETE'});
    if(!r.ok||!j.ok){pubMsg(j.hata||('Sunucu hatası ('+r.status+')'),'err');pubBusy(false);return}
    delete proj.opts.pub[doc.id];persist();if(!dirty)markDirty(true);pubRefresh();pubMsg('Yayın kaldırıldı: bu bağlantı artık açılmaz.','ok')}
  catch(_){pubMsg('Sunucuya ulaşılamadı.','err')}
  pubBusy(false);
}
$('#pubGo').onclick=pubPublish;$('#pubTest').onclick=pubTest;$('#pubNo').onclick=pubClose;$('#pubDel').onclick=pubRemove;
$('#pubCopy').onclick=async()=>{const r=pubRec();if(!r)return;try{await navigator.clipboard.writeText(r.url);pubMsg('Bağlantı kopyalandı.','ok')}catch(_){$('#pubLink').select();pubMsg('Bağlantıyı seçip Ctrl+C ile kopyala.')}};
$('#pubOpenL').onclick=()=>{const r=pubRec();if(r)window.open(r.url,'_blank','noopener')};
$('#pubQr').onclick=()=>{const r=pubRec();if(!r)return;pubClose();setPlace({qr:{t:r.url,e:'M',fg:'#000000',bg:'#ffffff'}})};
$('#pubM').addEventListener('pointerdown',e=>{if(e.target.id==='pubM')pubClose()});
"""
    rep("/* ---------- 2.2.0: QR kod ---------- */",CODE+"\n/* ---------- 2.2.0: QR kod ---------- */")
    return s
