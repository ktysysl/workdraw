// Türkçe kalıntı tarayıcı: görünen tüm metin ve özniteliklerde çevrilmemiş Türkçe arar
// Kullanım: node scan.js <app.html>   (uygulama İngilizce modda başlatılır)
module.exports.scanFn=`(()=>{
 const TRC=/[ğüşıöçĞÜŞİÖÇ]/;
 const WORDS=/\\b(ile|için|bir|bu|yok|var|seç|sil|ekle|aç|kapat|kaydet|tablo|tablolar|şekil|çizgi|yazı|kutu|alan|katman|öğe|ayar|düzenle|göster|gizle|taşı|hizala|yükle|dosya|proje|sayfa|hata|geri|yeni|tamam|iptal|uygula|vazgeç|önce|sonra|kadar|veya|ama|daha|çok|tüm|hepsi|boş|dolu|açık|kapalı|sol|sağ|üst|orta|yatay|dikey)\\b/i;
 const out=[];const TW=window.__TRW||null;const tokHit=v=>{if(!TW)return false;for(const w of v.match(/\\p{L}{3,}/gu)||[])if(TW.has(w.toLowerCase()))return w;return false};const ALLOW=/^(Türkiye|Bremervörde|Göttingen|Köln|Lübeck|Mönchengladbach|Mühlhausen|München|Neumünster|Osnabrück|Rüsselsheim|Tübingen|Gießen|Çak Bi Sistım|Türkçe)$/;
 const vis=el=>{for(let e=el;e&&e!==document.documentElement;e=e.parentElement){if(e.hidden)return false;const cs=getComputedStyle(e);if(cs.display==='none')return false}return true};
 const EX=el=>el.closest('#nodes,#nodesBack,#edges,#waO,#overlay,#waL,script,style,[data-nt]');
 const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while((n=tw.nextNode())){const v=n.nodeValue.trim();if(!v)continue;const el=n.parentElement;if(!el||!vis(el))continue;
  if(el.closest('kbd'))continue;
  if(EX(el)&&!el.closest('.lnk,.hidb,[data-t]'))continue;
  if(ALLOW.test(v))continue;
  if(/Türkiye/.test(v)&&!WORDS.test(v.replace(/Türkiye/g,'')))continue;
  if(TRC.test(v)||WORDS.test(v)||tokHit(v))out.push(['text',v.slice(0,100),(el.id||el.className||el.tagName).toString().slice(0,30)])}
 for(const el of document.querySelectorAll('[title],[placeholder],[aria-label],[alt]')){if(el.closest('script,style'))continue;
  for(const a of ['title','placeholder','aria-label','alt']){const v=el.getAttribute(a);if(!v)continue;if(TRC.test(v)||WORDS.test(v)||tokHit(v))out.push(['attr:'+a,v.slice(0,100),(el.id||el.className||el.tagName).toString().slice(0,30)])}}
 return out})()`;
