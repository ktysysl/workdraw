// Statik kapsam: çıkarılan tüm Türkçe aday metinler İngilizce modda değişiyor mu?
// node coverage.js <app.html> <cand.txt>
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({locale:'en-US'});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(500);
const L=fs.readFileSync(process.argv[3],'utf8').split('\n').filter(Boolean);
const un=await p.evaluate(L=>L.filter(s=>I18N.T(s)===s),L);
// kod/sembol/ad gibi çevrilmeyecekler
const skip=/^(DIN|IEC|MEB|TSE|P |PD |M\d|R |C |RF |PF |tr-TR|[A-Z]{1,3}\d?$|[A-Za-z]+\(|[0-9 ,.:+\-×x·/%A-Za-z²³]{0,24}$)/;
const rest=un.filter(s=>!skip.test(s));
console.log('toplam',L.length,'değişmeyen',un.length,'incelenecek',rest.length);
for(const s of rest)console.log(JSON.stringify(s));
await b.close()})();
