# i18n (Türkçe ↔ English): çalışma anında dil değiştirme
# Sözlük src/i18n/en.tsv; çalışma zamanı src/patches/i18n_runtime.js
import json,os,re

def load_dict(src):
    d=[];c=[];x=[];seen=set()
    for line in open(os.path.join(src,'i18n','en.tsv'),encoding='utf-8').read().split('\n'):
        if not line.strip() or line.startswith('#'):continue
        p=line.split('\t')
        if len(p)<2:raise SystemExit('en.tsv: bozuk satır: '+line[:60])
        k,v=p[0],p[1];ctx=p[2] if len(p)>2 else ''
        if ctx=='~':
            x.append(k)
        elif ctx:
            c.append([k,ctx,v]);continue
        if k in seen:continue
        seen.add(k);d.append([k,v])
    return {'d':d,'c':c,'x':x}

def rep(s,old,new,count=1):
    assert s.count(old)==count,(old[:70],s.count(old))
    return s.replace(old,new)

def patch(s,SRC):
    data=load_dict(SRC)
    rt=open(os.path.join(SRC,'patches','i18n_runtime.js'),encoding='utf-8').read()
    rt=rt.replace('/*__I18N_DATA__*/null',json.dumps(data,ensure_ascii=False,separators=(',',':')))
    assert '</script>' not in rt
    # toast ve sayısal biçimler
    s=rep(s,"function toast(m){const t=$('#toast');t.textContent=m;","function toast(m){m=__T(m);const t=$('#toast');t.textContent=m;")
    s=s.replace("'tr-TR'","__LOC()")
    s=rep(s,"{l:(l.id===cur?'✓ ':'')+l.name+(l.lock?'  🔒':'')+(l.vis===false?'  (gizli)':'')","{l:(l.id===cur?'✓ ':'')+'<i data-ns style=\"font-style:normal\">'+esc(l.name)+'</i>'+(l.lock?'  🔒':'')+(l.vis===false?'  (gizli)':'')")
    s=re.sub(r"\.bn=(\[[^\]]*\])",r".bn=\1.map(__T)",s)
    s=rep(s,"X(shapeName(n.shape)),X((n.text||'').replace","X(__T(shapeName(n.shape))),X((n.text||'').replace")
    s=rep(s,"k=shapeName(it.n.shape);const o=types","k=__T(shapeName(it.n.shape));const o=types")
    # tuvale çizilen / dışa verilen metinler: oluşturulurken geçerli dil
    s=rep(s,"fillText('Ölçek 1:1 · yazdırırken “Gerçek boyut / %100” seçin'","fillText(__T('Ölçek 1:1 · yazdırırken “Gerçek boyut / %100” seçin')")
    s=rep(s,"fillText('Kontrol cetveli: 0–100 arası tam 100 mm olmalı. Farklıysa yazıcıda ölçeklendirme açıktır.'","fillText(__T('Kontrol cetveli: 0–100 arası tam 100 mm olmalı. Farklıysa yazıcıda ölçeklendirme açıktır.')")
    s=rep(s,"`Sayfa ${idx+1} / ${total}`","`${__T('Sayfa')} ${idx+1} / ${total}`",2)
    s=rep(s,"`   ·   satır ${pg.r+1}, sütun ${pg.c+1}`","`   ·   ${__T('satır')} ${pg.r+1}, ${__T('sütun')} ${pg.c+1}`")
    s=rep(s,"(B.name||('Sayfa '+pn))","(B.name||(__T('Sayfa')+' '+pn))")
    s=rep(s,"('Sayfa '+(boards.length+1))","(__T('Sayfa')+' '+(boards.length+1))")
    s=rep(s,"('Şerit '+(it.si+1))","(__T('Şerit')+' '+(it.si+1))")
    s=rep(s,"`  ·  parça ${it.part}/${it.parts}`:'')+`  ·  ${c.n} jak · ","`  ·  ${__T('parça')} ${it.part}/${it.parts}`:'')+`  ·  ${c.n} ${__T('jak')} · ")
    s=rep(s,"const QR_PRE={url:'https://',dev:'Cihaz: \\nIP: \\nKonum: \\nSeri no: ',free:''};","const QR_PRE={url:'https://',get dev(){return __T('Cihaz:')+' \\nIP: \\n'+__T('Konum:')+' \\nSeri no: '.replace('Seri no:',__T('Seri no:'))},free:''};")
    s=rep(s,"(proj.title||'Çizim')","(proj.title||__T('Çizim'))")
    # aramalar: İngilizce modda hem Türkçe hem İngilizce adlarla eşleşir
    s=rep(s,"fold(shapeName(id)+' '+SYMMETA[id].m+' '+SYMMETA[id].s+' '+catName(SYMMETA[id].c))","fold(__SX(shapeName(id)+' '+SYMMETA[id].m+' '+SYMMETA[id].s+' '+catName(SYMMETA[id].c)))")
    s=rep(s,"fold(shapeName(id)+' '+SYMMETA[id].m+' '+SYMMETA[id].s)","fold(__SX(shapeName(id)+' '+SYMMETA[id].m+' '+SYMMETA[id].s))")
    s=rep(s,"fold_(T.t+' '+T.d+' '+T.tags.join(' '))","fold_(__SX(T.t+' '+T.d+' '+T.tags.join(' ')))")
    # dışa aktarma: dosya adları, Excel başlıkları / sayfa adları (oluşturulurken geçerli dil)
    s=s.replace("toLocaleLowerCase('tr')","toLocaleLowerCase(__LOC())").replace("toLocaleUpperCase('tr')","toLocaleUpperCase(__LOC())").replace("localeCompare(b.kind,'tr')","localeCompare(b.kind,__LOC())").replace("a.k.localeCompare(b.k,'tr')","a.k.localeCompare(b.k,__LOC())")
    s=rep(s,"(clean_(doc.name)||'tablo')","(clean_(doc.name)||(__LOC()==='tr-TR'?'tablo':'board'))")
    s=rep(s,"+'-tum-tablolar.pdf'","+(__LOC()==='tr-TR'?'-tum-tablolar.pdf':'-all-boards.pdf')")
    s=rep(s,"+'-yuk-tablosu.xlsx'","+(__LOC()==='tr-TR'?'-yuk-tablosu.xlsx':'-load-table.xlsx')")
    s=rep(s,"const KIND_L={lamba:'Aydınlatma',priz:'Priz',anahtar:'Anahtar',cihaz:'Cihaz',motor:'Motor'};",
      "const KIND_L={get lamba(){return __T('Aydınlatma')},get priz(){return __T('Priz')},get anahtar(){return __T('Anahtar')},get cihaz(){return __T('Cihaz')},get motor(){return __T('Motor')}};")
    s=rep(s,"function loadSheets(L,T){const H=s=>({v:s,s:1})","function loadSheets(L,T){const H=s=>({v:__T(s),s:1})")
    s=rep(s,"const CL=\"'Cihaz listesi'\"","const CL=\"'\"+__T('Cihaz listesi')+\"'\"")
    for k,w in (('Aydınlatma','lamba'),('Priz','priz'),('Anahtar','anahtar'),('Cihaz','cihaz'),('Motor','motor')):
        s=rep(s,',"'+k+'")',',"${KIND_L.'+w+'}")',1 if k not in('Cihaz','Motor') else 1)
    s=rep(s,"[{v:'Elektrik yük tablosu',s:7}]","[{v:__T('Elektrik yük tablosu'),s:7}]")
    s=rep(s,"· çizim ölçeği 1:${fmtCm(docScale())}","· ${__T('çizim ölçeği')} 1:${fmtCm(docScale())}")
    s=rep(s,"{v:'Toplam',s:8},{v:'',s:8},{v:'',s:8},{v:'',s:8}","{v:__T('Toplam'),s:8},{v:'',s:8},{v:'',s:8},{v:'',s:8}")
    s=rep(s,"const sumRow=(l,f,v,s)=>{Y.push([{v:l,s:8}","const sumRow=(l,f,v,s)=>{Y.push([{v:__T(l),s:8}")
    s=rep(s,"{v:'Akım: tek faz I","{v:__T('Akım: tek faz I")
    s=rep(s,"Ön boyutlandırma içindir.',s:9}","Ön boyutlandırma içindir.'),s:9}")
    s=rep(s,"[[{v:'Malzeme özeti',s:7}],[],['Sembol','Tür','Adet','Toplam güç (W)'].map(H)]","[[{v:__T('Malzeme özeti'),s:7}],[],['Sembol','Tür','Adet','Toplam güç (W)'].map(H)]")
    s=rep(s,"O.push([{v:'Toplam',s:8},{v:'',s:8},{f:`SUM(C4","O.push([{v:__T('Toplam'),s:8},{v:'',s:8},{f:`SUM(C4")
    s=rep(s,"O.push([{v:'Hat (çizgi) sayısı',s:8}","O.push([{v:__T('Hat (çizgi) sayısı'),s:8}")
    s=rep(s,"O.push([{v:'Toplam kablo uzunluğu (m)',s:8}","O.push([{v:__T('Toplam kablo uzunluğu (m)'),s:8}")
    s=rep(s,"return [{name:'Yük tablosu',","return [{name:__T('Yük tablosu'),")
    s=rep(s,"{name:'Cihaz listesi',cols:","{name:__T('Cihaz listesi'),cols:")
    s=rep(s,"{name:'Özet',cols:","{name:__T('Özet'),cols:")
    s=s.replace("replace('.',',')","replace('.',__DEC())")
    s=rep(s,"(a.w>a.h?'yatay':'dikey')","(a.w>a.h?__T('yatay'):__T('dikey'))")

    # varsayılan adlar (veriye yazılan): geçerli dilde oluşur
    s=s.replace("'Adsız proje'","__T('Adsız proje')").replace("'Ana tablo'","__T('Ana tablo')")
    s=s.replace("name:'Patch panel etiketleri'","name:__T('Patch panel etiketleri')").replace("name:'Kurgu akışı'","name:__T('Kurgu akışı')").replace("newBoard('Patch panel etiketleri'","newBoard(__T('Patch panel etiketleri')")
    s=rep(s,"name:name||('Katman '+(L.length+1))","name:name||__T('Katman '+(L.length+1))")

    # şablonlar ve semboller: oluşturulurken geçerli dile çevrilir
    s=rep(s,"function mkNode(o){return Object.assign({id:uid('n'),x:0,y:0,w:160,mh:52,h:52,text:'',parent:null},DEF,o)}",
      "let __tc=0;function mkNode(o){if(o&&typeof o.text==='string'&&o.text&&(__tc||(o.shape&&typeof SYMDEF!=='undefined'&&SYMDEF[o.shape]&&SYMDEF[o.shape].text===o.text)))o={...o,text:__T(o.text)};return Object.assign({id:uid('n'),x:0,y:0,w:160,mh:52,h:52,text:'',parent:null},DEF,o)}")
    s=rep(s,"try{TB[id](f)}catch(e){console.error(e);toast('Şablon oluşturulamadı: '+e.message)}}",
      "__tc=1;try{TB[id](f)}catch(e){console.error(e);toast('Şablon oluşturulamadı: '+e.message)}finally{__tc=0}}")
    s=rep(s,"function tplStart(title,o){o=o||{};freshProject(title);","function tplStart(title,o){o=o||{};freshProject(__T(title));")
    s=rep(s,"L[0].name='Elektrik';const id=lyNew(name||'Altlık (plan)',","L[0].name=__T('Elektrik');const id=lyNew(__T(name||'Altlık (plan)'),")
    s=rep(s,"if(!n.text||(wasSym&&SYMDEF[was]&&n.text===SYMDEF[was].text))n.text=d.text;",
      "if(!n.text||(wasSym&&SYMDEF[was]&&(n.text===SYMDEF[was].text||n.text===__T(SYMDEF[was].text))))n.text=__T(d.text);")

    s=rep(s,"function freshProject(title,board){","function freshProject(title,board){title=__T(title);")
    s=rep(s,"function sampleProj(){","function sampleProj(){__tc=1;try{return sampleProj0()}finally{__tc=0}}\nfunction sampleProj0(){")
    s=rep(s,"{proj:{title:'Prodüksiyon Sistemi (örnek)'","{proj:{title:__T('Prodüksiyon Sistemi (örnek)')")

    s=rep(s,"${esc(r[0].length>60?r[0].slice(0,58)+'…':r[0])} (${r[1]})","${esc((q=>q.length>60?q.slice(0,58)+'…':q)(__T(r[0])))} (${r[1]})")

    s=rep(s,"(n.text||'Şalter'):((n.bn&&n.bn[i])||('Ş'+(i+1)))","(n.text||__T('Şalter')):((n.bn&&n.bn[i])||(__LOC()==='tr-TR'?'Ş':'B')+(i+1))")
    s=rep(s,"$('#brNm').placeholder='Ş'+(cur+1)}","$('#brNm').placeholder=(__LOC()==='tr-TR'?'Ş':'B')+(cur+1)}")

    # dil seçimi: Görünüm menüsü
    s=rep(s,"    {l:'Kısayolları göster / gizle',run:()=>{const k=$('#keys');k.open=!k.open;k.style.display=''}},",
      "    {l:'Kısayolları göster / gizle',run:()=>{const k=$('#keys');k.open=!k.open;k.style.display=''}},'-',\n"
      "    {l:()=>(I18N.lang()==='tr'?'✓ ':'')+'Türkçe',run:()=>I18N.set('tr')},\n"
      "    {l:()=>(I18N.lang()==='en'?'✓ ':'')+'English',run:()=>I18N.set('en')},'-',")
    # dil seçimi: başlangıç ekranı
    s=rep(s,'<div class="st-brand">','<div class="st-lang" role="group" aria-label="Language"><button type="button" data-lang="tr" onclick="I18N.set(\'tr\')">TR</button><button type="button" data-lang="en" onclick="I18N.set(\'en\')">EN</button></div>\n  <div class="st-brand">')
    a=".st-box{width:min(1060px,100%);display:flex;flex-direction:column;gap:22px;margin:auto}"
    s=rep(s,a,a.replace("margin:auto}","margin:auto;position:relative}")+"\n.st-lang{position:absolute;top:10px;right:12px;display:flex;border:1px solid var(--line);border-radius:8px;overflow:hidden;z-index:2}.st-lang button{all:unset;cursor:pointer;padding:3px 9px;font:600 11px/1.4 inherit;font-family:inherit;color:var(--mute);background:var(--panel)}.st-lang button.on{background:var(--accent);color:#fff}.st-lang button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}")
    # çalışma zamanı: ana betikten önce (en sonda eklenir; böylece yukarıdaki değişimler ona dokunmaz)
    i=s.index('\n<script>')
    s=s[:i]+'\n<script>\n'+rt+'\n</script>'+s[i:]
    return s
