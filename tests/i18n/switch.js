// Dil geçişi: varsayılan dil, kalıcılık, TR↔EN gidiş-dönüş (özgün metinler eksiksiz geri gelir)
// node switch.js <web/workdraw.html (test kancasız, ön ayarsız)>
const {chromium}=require('playwright');
const F=process.argv[2];let bad=0;const ok=(n,c,i)=>{console.log((c?'GEÇTİ ':'KALDI ')+n+(i?'  '+String(i).slice(0,200):''));if(!c)bad++};
const snap=p=>p.evaluate(()=>{const o=[];for(const e of document.querySelectorAll('body *')){if(e.closest('script,style'))continue;for(const a of ['title','aria-label','placeholder','alt'])if(e.hasAttribute(a))o.push(a+'='+e.getAttribute(a));}
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(n.nodeValue.trim()&&!/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName))o.push('t='+n.nodeValue);return o.join('\n')});
(async()=>{const b=await chromium.launch();
 for(const [loc,exp] of [['tr-TR','tr'],['en-US','en'],['de-DE','en'],['tr','tr']]){
  const c=await b.newContext({locale:loc,viewport:{width:1400,height:850}});const p=await c.newPage();await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
  await p.goto('file://'+F);await p.waitForTimeout(500);ok('varsayılan '+loc,(await p.evaluate(()=>I18N.lang()))===exp);
  await p.evaluate(()=>{window.__x=1});await c.close()}
 const c=await b.newContext({locale:'tr-TR',viewport:{width:1400,height:850}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await p.goto('file://'+F);await p.waitForTimeout(500);
 const tr0=await snap(p);ok('TR başlangıç ekranı Türkçe','Boş çizim'.length&&tr0.includes('Boş çizim'));
 await p.click('[data-lang="en"]');await p.waitForTimeout(400);
 const en1=await snap(p);ok('EN düğmesi çalıştı',(await p.evaluate(()=>I18N.lang()))==='en'&&!en1.includes('Boş çizim')&&/Blank/i.test(en1));
 ok('EN: html lang',(await p.evaluate(()=>document.documentElement.lang))==='en');
 ok('EN düğmesi işaretli',(await p.evaluate(()=>document.querySelector('[data-lang="en"]').classList.contains('on'))));
 await p.reload();await p.waitForTimeout(500);ok('seçim yenilemede kalıcı',(await p.evaluate(()=>I18N.lang()))==='en');
 await p.click('[data-lang="tr"]');await p.waitForTimeout(400);
 const tr2=await snap(p);ok('TR geri: metinler özgün',tr2===tr0,tr2===tr0?'':(()=>{const a=tr0.split('\n'),b2=tr2.split('\n');for(let i=0;i<a.length;i++)if(a[i]!==b2[i])return i+': '+a[i]+' | '+b2[i];return 'len'})());
 // menüden değiştir (çizim ekranında)
 await p.evaluate(()=>{});await p.click('[data-cat="blank"]').catch(()=>{});await p.waitForTimeout(500);
 const trB=await snap(p);
 await p.evaluate(()=>I18N.set('en'));await p.waitForTimeout(400);const enB=await snap(p);
 await p.evaluate(()=>I18N.set('tr'));await p.waitForTimeout(400);const trB2=await snap(p);
 ok('çizim ekranı: TR→EN→TR özgün',trB===trB2,trB===trB2?'':(()=>{const a=trB.split('\n'),b2=trB2.split('\n');for(let i=0;i<a.length;i++)if(a[i]!==b2[i])return i+': '+a[i]+' | '+b2[i];return 'len '+a.length+' '+b2.length})());
 ok('çizim ekranı EN farklı',enB!==trB);
 // menü öğesi ile dil
 const r=await p.evaluate(()=>{const m=__t_menu=null;return typeof MENUS!=='undefined'});
 console.log('hatalar',errs);console.log(bad?'KALDI '+bad:'HEPSİ GEÇTİ');await b.close()})();
