// 2.6.1: tahta ölçeği (1:N) kaydedilip açılınca korunmalı
const {chromium}=require('playwright');const fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
let bad=0;const chk=(k,ok)=>{console.log(ok?'GEÇTİ':'KALDI',k);if(!ok)bad++};
for(const sc of [25,50,100]){
  const txt=await p.evaluate(s=>{__t.setScale(s);return __t.projText()},sc);
  chk('kayıtta '+sc,JSON.parse(txt).boards[0].scale===sc);
  const f=path.join(os.tmpdir(),'wd-scale-'+sc+'.wdf');fs.writeFileSync(f,txt);
  await p.setInputFiles('#fileIn',f);await p.waitForTimeout(500);
  chk('açılınca '+sc,await p.evaluate(()=>__t.doc.scale)===sc);
  fs.unlinkSync(f)}
// ölçek 1 (varsayılan) dosyaya yazılmaz, açılınca da tanımsız kalır
const t1=await p.evaluate(()=>{__t.setScale(1);return __t.projText()});
chk('1:1 yazılmıyor',JSON.parse(t1).boards[0].scale===undefined);
console.log('hata',errs);await b.close();process.exit(bad||errs.length?1:0)})();
