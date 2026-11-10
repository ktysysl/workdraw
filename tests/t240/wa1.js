const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text())});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const log=(k,v)=>console.log(k,JSON.stringify(v));
const menu=async(m,item)=>{await p.click('#mbar .mi:has(button:text-is("'+m+'")) > button');await p.click('#mbar .dd button:has-text("'+item+'")')};
await menu('Alan','Yeni çalışma alanı');await p.waitForTimeout(100);
log('dlg-acik',await p.evaluate(()=>!document.getElementById('waDlg').hidden));
log('varsayilan',await p.evaluate(()=>({ps:waPs.value,w:waWv.value,h:waHv.value,u:waUn.value,m:waMg.value,nm:waNm.value})));
await p.selectOption('#waPs','A3');await p.selectOption('#waOr','land');
log('A3-yatay',await p.evaluate(()=>({w:waWv.value,h:waHv.value,u:waUn.value,m:waMg.value,info:waInfo.textContent})));
await p.selectOption('#waUn','in');log('inc',await p.evaluate(()=>({w:waWv.value,h:waHv.value})));
await p.selectOption('#waUn','px');log('px',await p.evaluate(()=>({w:waWv.value,h:waHv.value})));
await p.selectOption('#waUn','mm');log('mm',await p.evaluate(()=>({w:waWv.value,h:waHv.value,m:waMg.value})));
await p.selectOption('#waUn','cm');
await p.fill('#waWv','50,5');log('ozel',await p.evaluate(()=>({ps:waPs.value,or:waOr.value,info:waInfo.textContent})));
await p.selectOption('#waPs','A3');
await p.click('#waOk');await p.waitForTimeout(200);
log('olustu',await p.evaluate(()=>{const a=__t.doc.wa[0];return {a,label:__t.waLabel(a),els:document.querySelectorAll('#waL .wa').length,chip:document.querySelector('.wa-chip').textContent,view:__t.view}}));
await p.screenshot({path:'wa1.png'});
// A4 dikey ikinci alan: sağa yerleşmeli
await menu('Alan','Yeni çalışma alanı');await p.selectOption('#waPs','A4');await p.click('#waOk');await p.waitForTimeout(150);
log('ikinci',await p.evaluate(()=>__t.doc.wa.map(a=>[a.name,a.x,a.y,Math.round(a.w),Math.round(a.h),a.pre,a.land])));
await p.screenshot({path:'wa2.png'});
// kaydet-yükle (JSON dolaşımı)
const rt=await p.evaluate(()=>{const s=JSON.stringify(__t.proj);return JSON.parse(s).boards[0].wa.length});log('json',rt);
// undo/redo
await p.evaluate(()=>__t.undo());log('undo',await p.evaluate(()=>__t.doc.wa.length));
log('hata',errs);await b.close()})();
