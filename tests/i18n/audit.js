// İngilizce mod denetimi: menüler, diyaloglar, şablonlar, semboller, toast'lar. Çevrilmemiş Türkçe arar.
// node audit.js <app.html> [bolum]    bolum: start|tpl|menu|sym|ref|ctx (varsayılan hepsi)
const {chromium}=require('playwright');const {scanFn}=require('./scan.js');
const APP=process.argv[2],ONLY=process.argv[3]||'all';
const seen=new Set();let total=0;
const TRC=/[ğüşıöçĞÜŞİÖÇ]/;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:900},locale:'en-US'});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss());
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
const fs=require('fs');
const TRW=(()=>{const en=new Set(),tr=new Set();for(const l of fs.readFileSync(__dirname+'/../../src/i18n/en.tsv','utf8').split('\n')){if(!l||l[0]==='#')continue;const a=l.split('\t');for(const w of (a[1]||'').toLowerCase().match(/\p{L}{3,}/gu)||[])en.add(w);for(const w of a[0].toLowerCase().match(/\p{L}{3,}/gu)||[])tr.add(w)}
 const keep=new Set(['kutu','dosya']);return [...tr].filter(w=>!en.has(w)&&!/^(din|meb|tse|iec|dvgw|vde)$/.test(w))})();
await p.addInitScript(w=>{window.__TRW=new Set(w)},TRW);
const load=async()=>{await p.goto('file://'+APP);await p.waitForTimeout(600);
await p.evaluate(()=>{window.__toasts=[];const t=document.getElementById('toast');new MutationObserver(()=>{if(t.textContent)window.__toasts.push(t.textContent)}).observe(t,{childList:true,characterData:true,subtree:true})})};
await load();
const WORDS=/\b(ile|için|bir|bu|yok|var|seç|sil|ekle|aç|kapat|kaydet|tablo|tablolar|şekil|çizgi|yazı|kutu|alan|katman|öğe|ayar|düzenle|göster|gizle|taşı|hizala|yükle|dosya|proje|sayfa|hata|geri|yeni|tamam|iptal|uygula|vazgeç|önce|sonra|kadar|veya|ama|daha|çok|tüm|hepsi|boş|dolu|açık|kapalı|sol|sağ|üst|orta|yatay|dikey)\b/i;
async function scan(tag){
  let r=await p.evaluate(scanFn);
  const ts=await p.evaluate(()=>{const a=window.__toasts;window.__toasts=[];return a});
  for(const t of ts)if(TRC.test(t)||WORDS.test(t))r.push(['toast',t.slice(0,120),'']);
  // kutu yazıları (kullanıcı içeriği değil, şablon/sembol üretimi)
  const nt=await p.evaluate(()=>{try{return __t.doc.nodes.map(n=>n.text||'').filter(x=>x)}catch(e){return []}});
  for(const t of nt)if(TRC.test(t))r.push(['nodetext',t.slice(0,80),'']);
  for(const x of r){const k=x[0]+'|'+x[1];if(seen.has(k))continue;seen.add(k);total++;console.log(`[${tag}]`,JSON.stringify(x))}
}
const esc=async()=>{for(let i=0;i<3;i++){await p.keyboard.press('Escape');await p.waitForTimeout(40)}};
const fresh=async(id)=>{await p.evaluate(i=>{try{__t.startTplId(i)}catch(e){}},id||'elplan');await p.waitForTimeout(250)};
const want=s=>ONLY==='all'||ONLY===s;
if(want('start')){
 await scan('start');
 const cats=await p.evaluate(()=>[...document.querySelectorAll('[data-cat]')].map(x=>x.dataset.cat));
 for(const c of cats){await load();await p.evaluate(c=>{const e=document.querySelector('[data-cat="'+c+'"]');if(e)e.click()},c);await p.waitForTimeout(250);await scan('start:'+c)}
 await load();
 for(const q of ['elektrik','rack','xyz','oda']){await p.fill('#stQ',q);await p.waitForTimeout(80);await scan('start-q:'+q)}
 await p.fill('#stQ','');
}
if(want('tpl')){
 const ids=await p.evaluate(()=>__t.TPLS.map(t=>t.id));
 for(const id of ids){await fresh(id);await scan('tpl:'+id)}
}
if(want('menu')){
 const nM=await p.evaluate(()=>__t.MENUS.length);
 for(let i=0;i<nM;i++){
  const items=await p.evaluate(i=>__t.MENUS[i].items.map((it,j)=>typeof it==='string'||it.sep||it.h||(typeof it.l==='function'&&/Türkçe|English/.test(it.l()))?null:j),i);
  for(const j of items){if(j===null)continue;
   await fresh('elplan');
   await p.evaluate(()=>{const T=__t;T.sel=T.doc.nodes.slice(0,3).map(n=>n.id)});
   await p.evaluate(i=>document.querySelector('#mbar').children[i].firstChild.click(),i);await p.waitForTimeout(60);
   await scan(`menu${i}`);
   const dis=await p.evaluate(j=>{const b=document.querySelector('#mbar .dd button[data-j="'+j+'"]');return !b||b.disabled},j);
   if(!dis){await p.evaluate(j=>{document.querySelector('#mbar .dd button[data-j="'+j+'"]').click()},j).catch(()=>{});await p.waitForTimeout(150);await scan(`menu${i}.${j}`)}
   await esc();
  }
 }
}

if(want('sym')){
 await load();await fresh('elsema');
 await p.evaluate(()=>document.getElementById('scGrp').click());await p.waitForTimeout(150);await scan('sym');
 const tabs=await p.evaluate(()=>[...document.querySelectorAll('.sc-tab')].map((e,i)=>i));
 for(const i of tabs){await p.evaluate(i=>document.querySelectorAll('.sc-tab')[i].click(),i);await p.waitForTimeout(100);await scan('sym-tab'+i)}
 for(const q of ['priz','sigorta','DIN','pompa','xyz']){await p.evaluate(q=>{const e=document.querySelector('#scQ,#scSearch,.sc-q input,input[type=search][id*=sc]');if(e){e.value=q;e.dispatchEvent(new Event('input',{bubbles:true}))}},q);await p.waitForTimeout(120);await scan('sym-q:'+q)}
 // her sembolü tahtaya bırak: kutu yazıları ve başlıklar
 const ids=await p.evaluate(()=>Object.keys(__t.SYMDEF));
 await p.evaluate(()=>{__t.doc.nodes.length=0});
 for(let k=0;k<ids.length;k+=40){
  await p.evaluate(([a,b])=>{const T=__t;const L=Object.keys(T.SYMDEF).slice(a,b);let x=0;for(const id of L){try{T.addShapeAt(id,[(x%10)*200,Math.floor(x/10)*200],false)}catch(e){}x++}T.render()},[k,k+40]);
  await p.waitForTimeout(150);await scan('symdrop'+k);
  await p.evaluate(()=>{__t.doc.nodes.length=0;__t.render()});
 }
}
if(want('ref')){
 await load();await fresh('elplan');
 for(const m of ['dict','terms','tables','calc']){
  await p.evaluate(m=>{__t.openRef('dict');document.querySelector('#refTabs [data-t="'+m+'"]').click()},m);await p.waitForTimeout(200);await scan('ref:'+m);
  const n=await p.evaluate(()=>document.querySelectorAll('#refBody .ref-nav button').length);
  for(let i=0;i<n;i++){await p.evaluate(i=>document.querySelectorAll('#refBody .ref-nav button')[i].click(),i);await p.waitForTimeout(70);await scan('ref:'+m+'.'+i)}
  // hesaplar: tüm select/giriş değerleri değiştir
  if(m==='calc'){
   for(let r=0;r<3;r++){await p.evaluate(r=>{for(const s of document.querySelectorAll('#refBody select')){const o=s.options.length;s.selectedIndex=(s.selectedIndex+1+r)%o;s.dispatchEvent(new Event('change',{bubbles:true}));s.dispatchEvent(new Event('input',{bubbles:true}))}for(const i of document.querySelectorAll('#refBody input[type=number],#refBody input:not([type])')){i.value=String(2+r*7);i.dispatchEvent(new Event('input',{bubbles:true}))}},r);await p.waitForTimeout(120);await scan('calc-vary'+r)}
  }
  await esc();
 }
}

const rich=async()=>{await fresh('elplan');await p.evaluate(()=>{const T=__t,d=T.doc;
  const bx=(x,y,t,o)=>{const n=T.mkNode({x,y,text:t,w:160,mh:52,...o});d.nodes.push(n);return n};
  const a=bx(900,0,'KULLANICI Priz'),b=bx(900,150,'Kullanıcı Sigorta panosu',{link:'url:https://example.com'});
  d.edges.push(T.mkEdge(a.id,'bottom',b.id,'top',{}));
  try{T.addTableAt({r:3,c:3,hd:true,cont:true},[900,400],null)}catch(e){}
  try{T.addQrAt&&T.addQrAt([1200,0],{text:'Cihaz: x'})}catch(e){}
  for(const s of ['patch','nswitch','server','rackcab','el_brk','pc'])try{T.addShapeAt(s,[1300+Math.random()*300,300+Math.random()*300],false)}catch(e){}
  const h=bx(900,600,'Gizli yazı',{hide:'full'});const l=bx(900,700,'Kilitli',{lock:true});
  T.render()});await p.waitForTimeout(200)};
const rclick=async(sel,idx)=>{const box=await p.evaluate(([sel,idx])=>{const e=document.querySelectorAll(sel)[idx];if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+Math.min(r.height/2,20)]},[sel,idx]);
  if(!box)return false;await p.mouse.click(box[0],box[1],{button:'right'}).catch(()=>{});await p.waitForTimeout(100);return true};
if(want('ctx')){
 await load();await rich();
 const nN=await p.evaluate(()=>document.querySelectorAll('#nodes .node').length);
 for(let i=0;i<nN;i++){await p.evaluate(i=>{const e=document.querySelectorAll('#nodes .node')[i];if(e)e.scrollIntoView({block:'center',inline:'center'})},i).catch(()=>{});
  await p.evaluate(i=>{const T=__t;const id=(document.querySelectorAll('#nodes .node')[i]||{dataset:{}}).dataset.id;T.sel=[id];T.render()},i);
  await rclick('#nodes .node',i);await scan('ctx-node'+i);await esc()}
 // her bağlam menüsü öğesi: alt menüler ve diyaloglar
 for(const i of [0,1,2,3,nN-1]){const cnt=await (async()=>{await p.evaluate(i=>{const T=__t;const id=(document.querySelectorAll('#nodes .node')[i]||{dataset:{}}).dataset.id;T.sel=[id];T.render()},i);await rclick('#nodes .node',i);return p.evaluate(()=>document.querySelectorAll('.dd.ctx button').length)})();await esc();
  for(let j=0;j<cnt;j++){await p.evaluate(()=>__t.render());await p.evaluate(i=>{const T=__t;const id=(document.querySelectorAll('#nodes .node')[i]||{dataset:{}}).dataset.id;T.sel=[id]},i);await rclick('#nodes .node',i);const lbl=await p.evaluate(j=>{const b=document.querySelectorAll('.dd.ctx button')[j];return b?b.innerText:''},j);if(/^(Delete|Sil)/.test(lbl)){await esc();continue}
   await p.evaluate(j=>{const b=document.querySelectorAll('.dd.ctx button')[j];if(b&&!b.disabled)b.click()},j).catch(()=>{});await p.waitForTimeout(120);await scan('ctxitem'+i+'.'+j);await esc()}}
 // tahta / sekmeler / katman
 await p.mouse.click(60,500,{button:'right'});await p.waitForTimeout(100);await scan('ctx-canvas');await esc();
 for(const s of ['#ptList .pt','#tabs .tab','#boards .bt','.ly-l .ly']){const k=await p.evaluate(s=>document.querySelectorAll(s).length,s);for(let i=0;i<Math.min(k,2);i++){await rclick(s,i);await scan('ctx '+s);await esc()}}
}


const exercise=async(root,tag)=>{
 await scan(tag);
 const n=await p.evaluate(root=>{const r=document.querySelector(root);return r?r.querySelectorAll('select,input[type=checkbox],input[type=radio],button.seg-b,.seg button,[role=tab]').length:0},root);
 if(process.env.V)console.log('  exercise',tag,root,'controls',n);
 for(let i=0;i<n;i++){
  await p.evaluate(([root,i])=>{const r=document.querySelector(root);if(!r)return;const e=r.querySelectorAll('select,input[type=checkbox],input[type=radio],button.seg-b,.seg button,[role=tab]')[i];if(!e||e.disabled||!e.offsetParent&&e.tagName!=='SELECT')return;
   if(e.tagName==='SELECT'){for(let k=0;k<e.options.length;k++){e.selectedIndex=k;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}}else e.click()},[root,i]).catch(()=>{});
  await p.waitForTimeout(40);
  if(i%3===2||i===n-1)await scan(tag+'.x'+i);
 }
};
if(want('dlg')){
 await load();await rich();
 for(const [btn,root] of [['#bPrint','#printM,.modal:not([hidden])'],['#bShare','#shareM'],['#bExport','.modal:not([hidden]),.pop'],['#bLoad','#loadM'],['#bLayers','#lyP'],['#bSearch','.fbar,#findBar,.pop']]){
  await p.evaluate(b=>{const e=document.querySelector(b);if(e)e.click()},btn);await p.waitForTimeout(250);
  await exercise(root,'dlg:'+btn);await esc();await p.waitForTimeout(80);
 }
 // doğrudan açılan diyaloglar
 for(const [fn,root] of [['pubOpen','#pubM'],['qrOpen','#qrM'],['waOpen','#waDlg'],['psNewDlg','#ptDlg'],['wfOpen','#wfDlg'],['waPanelOpen','#waP']]){
  await p.evaluate(fn=>{try{fn==='wfOpen'?__t.wfOpen({}):__t[fn]()}catch(e){}},fn);await p.waitForTimeout(250);
  await exercise(root,'dlg:'+fn);await esc();await p.waitForTimeout(80);
 }
}
if(want('fmt')){
 await load();await rich();
 const nN=await p.evaluate(()=>document.querySelectorAll('#nodes .node').length);
 for(let i=0;i<nN;i++){await p.evaluate(i=>{const T=__t;const id=(document.querySelectorAll('#nodes .node')[i]||{dataset:{}}).dataset.id;T.sel=[id];T.render()},i);await p.waitForTimeout(80);await exercise('#fmt,.fbar,#bar','fmt-node'+i)}
 await p.evaluate(()=>{const T=__t;T.sel=T.doc.nodes.map(n=>n.id);T.render()});await p.waitForTimeout(100);await exercise('#fmt,.fbar,#bar','fmt-all');
 const ne=await p.evaluate(()=>__t.doc.edges.length);
 for(let i=0;i<Math.min(ne,3);i++){await p.evaluate(i=>{const T=__t;T.sel=[];T.render();T.selEdge=T.doc.edges[i].id;T.render()},i);await p.waitForTimeout(80);await exercise('#fmt,.fbar,#bar','fmt-edge'+i)}
}

console.log('TOPLAM yeni',total,'hatalar',errs.slice(0,5));await b.close()})();
