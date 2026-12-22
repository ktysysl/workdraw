/* WorkDraw i18n: Türkçe ↔ English (çalışma anında dil değiştirme)
   Kaynak metinler Türkçedir. İngilizce sözlük src/i18n/en.tsv dosyasından üretilir.
   - __T(s): metni geçerli dile çevirir (toast, varsayılan adlar, dışa aktarma başlıkları…)
   - DOM çevirici: metin düğümleri ve title/placeholder/aria-label/alt öznitelikleri, kullanıcı içeriği hariç
   - I18N.set('tr'|'en'): dili değiştirir, kalıcı yapar, masaüstü kabuğuna bildirir */
(function(){
'use strict';
const DATA=/*__I18N_DATA__*/null;
const D=new Map(DATA.d);            // tam eşleşme
const EXO=new Set(DATA.x);          // yalnız tam eşleşme (parça çevirisinde kullanılmaz)
const CTX=new Map();                // bağlamlı girişler: metin -> [{sel,en}]
for(const [k,sel,en] of DATA.c){if(!CTX.has(k))CTX.set(k,[]);CTX.get(k).push({sel,en})}
let lang='tr';
const HASL=/\p{L}/u,ISW=/[\p{L}\p{N}]/u;
const isW=c=>c!==undefined&&ISW.test(c);

/* ---- kurallar: standart kodları ve numaralı varsayılan adlar ---- */
const RULES=[
  [/^(\d+) kablonun portu silindi: en yakın porta alındı$/,'The port of $1 cable(s) was removed: moved to the nearest port'],
  [/^Kaydedildi (?=\d\d:\d\d$)/,'Saved '],
  [/\bMEB Tablo\b/g,'MEB Table'],
  [/\b(Sigortalar|Anahtarlar|Prizler|Sayaçlar|Transformatörler|Emniyet)-(?=\d)/g,(m,a)=>({Sigortalar:'Fuses',Anahtarlar:'Switches',Prizler:'Sockets','Sayaçlar':'Meters','Transformatörler':'Transformers',Emniyet:'Safety'})[a]+'-'],
  [/\bMEB (Sigortalar|Anahtarlar|Prizler|Sayaçlar|Transformatörler)\b/g,(m,a)=>'MEB '+({Sigortalar:'Fuses',Anahtarlar:'Switches',Prizler:'Sockets','Sayaçlar':'Meters','Transformatörler':'Transformers'})[a]],
  [/\bYapı (\d)/g,'Arch. $1'],
  [/\bGaz (\d)/g,'Gas $1'],
  [/\bŞ(\d+)\b/g,'B$1'],
  [/(\d+(?:[.,]\d+)?)['’](?:e|a|ye|ya|ne|na) kadar\b/g,'Up to $1'],
  [/(\d+(?:[.,]\d+)?)['’](?:in|ın|un|ün|nin|nın) üstünde\b/g,'Over $1'],
  [/\bMEB Fişler\b/g,'MEB Plugs'],
  [/(·|,) Tablo (\d+)/g,'$1 Table $2'],
  [/\bŞekil (\d)/g,'Fig. $1'],
  [/^Tablo (\d+)$/,'Board $1'],
  [/^Katman (\d+)$/,'Layer $1'],
  [/^Jak (\d+)$/,'Jack $1'],
  [/^(\d+) hücreye resim eklendi$/,'Image added to $1 cells'],
  [/^(\d+) hücreye resim ekle$/,'Add an image to $1 cells'],
  [/^(\d+) hücrenin yazısı silindi$/,(m,n)=>n==='1'?'Text of 1 cell deleted':'Text of '+n+' cells deleted'],
  [/^Alan (\d+)$/,'Area $1'],
  [/^Proje (\d+)$/,'Project $1'],
  [/^Yeni proje (\d+)$/,'New project $1'],
  [/^(.*) \(kopya\)$/,'$1 (copy)'],
  [/\b(\d+) (öğe|tablo|kutu|şekil|çizgi|sayfa|alan|katman|sorun|çakışma|devre|jak|parça|etiket|satır|sütun|hücre|cihaz|sembol|bağlantı|seçenek|dosya|proje|sonuç|karakter)\b/g,(m,n,u)=>n+' '+PL(+n,u)],
  [/^Tablo (\d+) \(kopya\)$/,'Board $1 (copy)'],
];
const PRE=[
  [/^Tıkla: “(.*)” tablosuna git · Çift tık: yazıyı düzenle$/s,'Click: go to board “$1” · Double-click: edit the text'],
  [/^“(.*)” tablosuna git$/s,'Go to board “$1”'],
];
const UNITS={öğe:['item','items'],tablo:['board','boards'],kutu:['box','boxes'],şekil:['shape','shapes'],çizgi:['line','lines'],sayfa:['page','pages'],alan:['area','areas'],katman:['layer','layers'],sorun:['issue','issues'],çakışma:['overlap','overlaps'],devre:['circuit','circuits'],jak:['jack','jacks'],parça:['part','parts'],etiket:['label','labels'],satır:['row','rows'],sütun:['column','columns'],hücre:['cell','cells'],cihaz:['device','devices'],sembol:['symbol','symbols'],bağlantı:['connection','connections'],seçenek:['option','options'],dosya:['file','files'],proje:['project','projects'],sonuç:['result','results'],karakter:['character','characters']};
function PL(n,u){const a=UNITS[u];return a?(n===1?a[0]:a[1]):u}
/* kullanıcı adlarının göründüğü yerlerde yalnız bu varsayılanlar çevrilir */
const DEFAULTS=new Set(['Çizim','Ana tablo','Adsız proje','Yeni tablo','Başlıksız','Proje','Çalışma alanı','Tablo','Etiket sayfası','Altlık','Genel']);

/* ---- parça (cümle içi) çeviri dizini ---- */
let IDX=null,IDXP=null;
function buildIdx(){
  IDX=new Map();IDXP=new Map();
  for(const [k,v] of D){
    if(EXO.has(k)||k===v||(k.length<4&&!/[:·]$/.test(k)))continue;
    if(!HASL.test(k))continue;
    const f=k[0],m=isW(f)?/^[\p{L}\p{N}]+/u.exec(k)[0]:f;
    const M=isW(f)?IDX:IDXP;
    if(!M.has(m))M.set(m,[]);M.get(m).push(k);
  }
  for(const M of [IDX,IDXP])for(const a of M.values())a.sort((x,y)=>y.length-x.length);
}
function phrase(s){
  if(!IDX)buildIdx();
  let out='',i=0,ch=false;const n=s.length;
  while(i<n){
    const c=s[i];let cand;
    if(isW(c)){
      if(i>0&&isW(s[i-1])){out+=c;i++;continue}
      let j=i;while(j<n&&isW(s[j]))j++;
      cand=IDX.get(s.slice(i,j));
    }else cand=IDXP.get(c);
    let hit=null;
    if(cand)for(const k of cand){
      if(!s.startsWith(k,i))continue;
      const e=i+k.length;
      if(isW(k[k.length-1])&&e<n&&isW(s[e]))continue;
      hit=k;break;
    }
    if(hit){out+=D.get(hit);i+=hit.length;ch=true}else{out+=c;i++}
  }
  return ch?out:s;
}
const cache=new Map();
function rules(s){let o=s;for(const [re,rep] of RULES)o=o.replace(re,rep);return o.replace(/(^|[^\p{L}\p{N}])%(\d+(?:[.,]\d+)?)/gu,'$1$2%')}
function compute(s){
  if(!HASL.test(s))return s;
  if(s.indexOf('\n')>=0){const o=D.get(s);if(o!==undefined)return o;return s.split('\n').map(x=>x?compute(x):x).join('\n')}
  let o=D.get(s);if(o!==undefined)return o;
  const t=s.trim();
  if(t&&t!==s){o=D.get(t);if(o!==undefined){const p=s.indexOf(t);return s.slice(0,p)+o+s.slice(p+t.length)}}
  const r=rules(s);if(r!==s&&D.has(r))return D.get(r);
  for(const [re,rep] of PRE){if(re.test(s))return s.replace(re,rep)}
  return qmask(s,x=>rules(phrase(x)));
}
/* “…” içindeki metin çoğunlukla kullanıcının verdiği addır: olduğu gibi bırakılır */
let QP=null;
function qmask(s,fn){
  if(!QP){QP=[];for(const [k,v] of D)if(k.includes('“')&&k.includes('”'))QP.push([k,v]);QP.sort((a,b)=>b[0].length-a[0].length)}
  const hold=[];
  for(const [k,v] of QP)if(s.includes(k)){s=s.split(k).join('\uE002'+hold.length+'\uE003');hold.push(v)}
  const keep=[];
  const m=s.replace(/“([^”\n]*)”/g,(a,x)=>{keep.push(x);return '“\uE000'+(keep.length-1)+'\uE001”'});
  let o=fn(m);
  if(keep.length)o=o.replace(/\uE000(\d+)\uE001/g,(_,i)=>keep[i]);
  if(hold.length)o=o.replace(/\uE002(\d+)\uE003/g,(_,i)=>hold[i]);
  return o;
}

function tr(s){
  if(lang!=='en'||typeof s!=='string'||s==='')return s;
  let r=cache.get(s);if(r!==undefined)return r;
  r=compute(s);if(cache.size>30000)cache.clear();cache.set(s,r);return r;
}
function trStrict(s){
  if(lang!=='en'||typeof s!=='string')return s;
  const t=s.trim();if(DEFAULTS.has(t)&&D.has(t))return s.replace(t,D.get(t));
  const r=rules(s);return r;
}
function trCtx(el,s){
  const t=s.trim(),a=CTX.get(t);
  if(a&&el)for(const c of a){try{if(el.closest(c.sel))return s.replace(t,c.en)}catch(_){}}
  return null;
}

/* ---- DOM çevirici ---- */
const ATTRS=['title','placeholder','aria-label','alt'];
const EXC='#nodes,#nodesBack,#edges,#waO,#overlay,#waL,[contenteditable="true"],[contenteditable=""],textarea,input,script,style,[data-nt]';
const INC='.lnk,.hidb,[data-t]';
const STRICT='.tab-n,.pt-n,.ptab-n,.ly-n,.ly-l .nm,.nm,.wa-n,[data-ns]';
const TS=new WeakMap(),AS=new WeakMap();
function zone(el){
  if(!el||!el.closest)return 0;
  const z=el.closest(EXC);
  if(z){const w=el.closest(INC);if(!(w&&z.contains(w)))return 1}
  return el.closest(STRICT)?2:0;
}
function conv(el,v,z){
  if(z===2)return trStrict(v);
  const c=trCtx(el,v);if(c!==null)return c;
  return tr(v);
}
function doText(n){
  const v=n.nodeValue;if(!v||!v.trim()){return}
  const st=TS.get(n);if(st&&st.out===v)return;
  if(lang!=='en'){if(st)TS.delete(n);return}
  const el=n.parentElement,z=zone(el);
  if(z===1){if(st)TS.delete(n);return}
  const o=conv(el,v,z);
  if(o!==v){TS.set(n,{orig:v,out:o});n.nodeValue=o}else if(st)TS.delete(n);
}
function doAttr(el,a){
  const v=el.getAttribute(a);if(!v)return;
  let m=AS.get(el);const st=m&&m.get(a);if(st&&st.out===v)return;
  if(lang!=='en'){if(st)m.delete(a);return}
  if(el.closest&&el.closest('[data-nt]'))return;
  const o=conv(el,v,0);
  if(o!==v){if(!m){m=new Map();AS.set(el,m)}m.set(a,{orig:v,out:o});el.setAttribute(a,o)}else if(st)m.delete(a);
}
function walk(root){
  if(root.nodeType===3){doText(root);return}
  if(root.nodeType!==1)return;
  const t=root.tagName;if(t==='SCRIPT'||t==='STYLE')return;
  for(const a of ATTRS)if(root.hasAttribute&&root.hasAttribute(a))doAttr(root,a);
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>n.nodeType===1&&(n.tagName==='SCRIPT'||n.tagName==='STYLE')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  let n;while((n=tw.nextNode())){
    if(n.nodeType===3)doText(n);
    else for(const a of ATTRS)if(n.hasAttribute(a))doAttr(n,a);
  }
}
function restore(root){
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;
  while((n=tw.nextNode())){
    if(n.nodeType===3){const st=TS.get(n);if(st&&st.out===n.nodeValue){n.nodeValue=st.orig}TS.delete(n)}
    else{const m=AS.get(n);if(m){for(const [a,st] of m)if(n.getAttribute(a)===st.out)n.setAttribute(a,st.orig);AS.delete(n)}}
  }
}
let mo=null,busy=false;
function onMut(recs){
  if(lang!=='en')return;
  for(const r of recs){
    if(r.type==='childList'){for(const x of r.addedNodes)walk(x)}
    else if(r.type==='characterData')doText(r.target);
    else if(r.type==='attributes')doAttr(r.target,r.attributeName);
  }
}
function observe(){
  if(mo)return;
  mo=new MutationObserver(onMut);
  mo.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
}

/* ---- dil durumu ---- */
function detect(){
  let l=null;try{l=localStorage.getItem('wd.lang')}catch(_){}
  if(l==='tr'||l==='en')return l;
  const n=String((navigator.languages&&navigator.languages[0])||navigator.language||'en').toLowerCase();
  return n.startsWith('tr')?'tr':'en';
}
function apply(){
  document.documentElement.lang=lang;
  if(lang==='en'){walk(document.body);walk(document.head.querySelector('title')||document.head)}
  else{restore(document.documentElement)}
  const t=document.querySelector('title');
  if(t){if(lang==='en'){if(!t.__o)t.__o=t.textContent;t.textContent=tr(t.__o)}else if(t.__o)t.textContent=t.__o}
  document.querySelectorAll('[data-lang]').forEach(b=>{b.classList.toggle('on',b.dataset.lang===lang);b.setAttribute('aria-pressed',b.dataset.lang===lang)});
}
function report(){try{if(window.cbs&&cbs.setState)cbs.setState({lang})}catch(_){}}
function set(l,opt){
  if(l!=='tr'&&l!=='en')return;
  const ch=l!==lang;lang=l;
  try{localStorage.setItem('wd.lang',l)}catch(_){}
  cache.clear();
  apply();report();
  if(ch||(opt&&opt.force)){try{window.dispatchEvent(new CustomEvent('wdlang',{detail:l}))}catch(_){}}
}
lang=detect();
window.__DEC=()=>lang==='en'?'.':',';
window.I18N={T:tr,lang:()=>lang,set,loc:()=>lang==='tr'?'tr-TR':'en-US',has:s=>D.has(s),dict:D,phrase:s=>phrase(s)};
window.__T=tr;
window.__SX=s=>lang==='en'?s+' '+tr(s):s;
window.__LOC=()=>lang==='tr'?'tr-TR':'en-US';
window.__TN=(s)=>s; // kullanıcı içeriği: asla çevrilmez
observe();
function boot(){apply();report()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.addEventListener('wdlang',()=>{
  try{if(typeof render==='function')render()}catch(_){}
});
})();
