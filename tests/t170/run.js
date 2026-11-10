const {chromium}=require('playwright'),fs=require('fs');
const res=[];const ok=(name,cond,info)=>{res.push((cond?'GEÇTİ ':'KALDI ')+name+(info?'  '+info:''))};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});if(/jspdf/.test(u)){const f=fs.readdirSync(process.env.WD_APP||__dirname+'/../../app').find(x=>/jspdf/.test(x));return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/'+f),contentType:'text/javascript'})}return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const E=(f,a)=>p.evaluate(f,a);const nodes=()=>E(()=>window.__t.doc.nodes.filter(n=>n.shape!=='pt').map(n=>({id:n.id,s:n.shape,x:Math.round(n.x),y:Math.round(n.y),w:Math.round(n.w),h:Math.round(n.mh),ff:n.ff,b:n.b,text:n.text,tc:n.tc,fs:n.fs})));
const W=(x,y)=>E(([x,y])=>window.__t.toWorld(x,y).map(Math.round),[x,y]);
const last=async()=>(await nodes()).at(-1);const cnt=async()=>(await nodes()).length;
const fmtOn=()=>E(()=>!document.querySelector('#fmt').classList.contains('empty'));
const rowOpen=id=>E(id=>document.getElementById(id).open,id);
const openRow=async id=>{if(!(await rowOpen(id)))await p.click('#'+id+' summary');await p.waitForTimeout(40)};
const drag=async(x0,y0,x1,y1)=>{await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move(x1,y1,{steps:6});await p.mouse.up();await p.waitForTimeout(120)};

// 1 Şekil: seçince eklenmez, sürükleyince boyutlu eklenir
// --- 1.7.0 testleri ---
const cs=await E(()=>({n:Object.keys(window.__t.SYMMETA).length,cats:window.__t.SCATS.length,bad:Object.keys(window.__t.SYMMETA).filter(k=>!window.__t.SYMDEF[k])}));
ok('Katalog yüklendi (≥300 sembol, 9 kategori)',cs.n>=300&&cs.cats>=9,JSON.stringify({n:cs.n,cats:cs.cats}));
ok('Her katalog sembolünün çizimi var',cs.bad.length===0,cs.bad.slice(0,5).join(','));
await p.click('#scGrp summary');await p.waitForTimeout(80);
ok('Semboller menüsü açıldı',await rowOpen('scGrp'));
const tabN=await E(()=>document.querySelectorAll('#scTabs button').length);ok('Kategori sekmeleri',tabN>=9,''+tabN);
await p.fill('#scQ','vaviyen');await p.waitForTimeout(120);
const hits=await E(()=>[...document.querySelectorAll('#scGrid [data-shape]')].map(b=>b.dataset.shape));
ok('Arama "vaviyen" sonuç verir',hits.length>0,hits.slice(0,4).join(','));
await p.fill('#scQ','DIN 1986');await p.waitForTimeout(120);
const h2=await E(()=>document.querySelectorAll('#scGrid [data-shape]').length);ok('Standarda göre arama',h2>0,''+h2);
await p.fill('#scQ','');await p.waitForTimeout(60);
await p.fill('#scQ','ampermetre');await p.waitForTimeout(120);
let k0=await cnt();await p.click('#scGrid [data-shape="ol_ampermetre"]');await p.waitForTimeout(80);
ok('Sembol seçince eklenmiyor',await cnt()===k0);
await drag(400,300,560,360);let n=await last();
ok('Ampermetre sürüklenerek eklendi',n&&n.s==='ol_ampermetre',JSON.stringify(n));
// sağ tık sembol bilgisi
const sid=n.id;await E(id=>{},sid);
const bx=await E(id=>{const el=document.querySelector(`[data-id="${id}"]`);if(!el)return null;const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},sid);
if(bx){await p.mouse.click(bx[0],bx[1],{button:'right'});await p.waitForTimeout(100);
 const has=await E(()=>[...document.querySelectorAll('#ctx button')].some(b=>/Sembol bilgisi/.test(b.textContent)));ok('Sağ tıkta "Sembol bilgisi…"',has);
 if(has){await E(()=>[...document.querySelectorAll('#ctx button')].find(b=>/Sembol bilgisi/.test(b.textContent)).click());await p.waitForTimeout(150);
  const rv=await E(()=>({open:!document.querySelector('#refM').hidden,txt:document.querySelector('#refBody').textContent}));
  ok('Sözlük açıldı ve sembol gösteriliyor',rv.open&&/Ampermetre/.test(rv.txt))}}
else ok('Sembol DOM öğesi bulundu',false);
await E(()=>window.__t.openRef('dict'));await p.waitForTimeout(100);
await p.fill('#refQ','priz');await p.waitForTimeout(120);const rn=await E(()=>document.querySelector('#refN').textContent);ok('Sözlük araması',/\d/.test(rn)&&!/^0/.test(rn),rn);
await p.screenshot({path:'t170/r-dict.png'});
await p.click('#refTabs [data-t="terms"]');await p.waitForTimeout(80);ok('Terimler sekmesi dolu',await E(()=>document.querySelector('#refBody').textContent.length>500));
await p.click('#refTabs [data-t="tables"]');await p.waitForTimeout(80);
const tb=await E(()=>[...document.querySelectorAll('#refBody [data-tb]')].map(b=>b.dataset.tb));ok('Teknik tablolar (≥15)',tb.length>=15,tb.join(','));
await p.click('#refBody [data-tb="aws"]');await p.waitForTimeout(60);ok('AWs tablosu gösteriliyor',await E(()=>document.querySelectorAll('#refBody table.ref-t tr').length>5));
await p.screenshot({path:'t170/r-tables.png'});
await p.click('#refTabs [data-t="calc"]');await p.waitForTimeout(80);
// pis su: 1 klozet, 1 lavabo...
await E(()=>{const set=(sel,v)=>{const e=document.querySelector(sel);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};
 document.querySelectorAll('[data-fx]').forEach((e,i)=>{if(i<3)set(`[data-fx="${i}"]`,4)});set('#cA',200);set('#cR',300);set('#cAlan',90);set('#cGP',24)});
await p.waitForTimeout(100);
const out=await E(()=>Object.fromEntries(['cOutS','cOutR','cOutE','cOutD','cOutP','cOutG'].map(i=>[i,document.getElementById(i).textContent.trim()])));
for(const [k,v] of Object.entries(out))ok('Hesap çıktısı '+k,v.length>5&&!/NaN|undefined|Infinity/.test(v),v.slice(0,110));
await p.screenshot({path:'t170/r-calc.png',fullPage:false});
await p.keyboard.press('Escape');await p.waitForTimeout(80);ok('Esc başvuru penceresini kapatır',await E(()=>document.querySelector('#refM').hidden));
// cetvel
const rl=await E(()=>{const t=document.querySelector('#rulT'),l=document.querySelector('#rulL');return {t:t&&t.offsetWidth>100&&t.offsetHeight>10,l:l&&l.offsetHeight>100,c:document.querySelector('#rulC').textContent}});
ok('Ekranda üst ve sol cetvel var',rl.t&&rl.l,JSON.stringify(rl));
await p.click('#rulC');await p.waitForTimeout(100);
const sc=await E(()=>[...document.querySelectorAll('#ctx button')].map(b=>b.textContent));ok('Ölçek menüsü',sc.some(s=>/1:50/.test(s)),sc.join('|').slice(0,120));
await E(()=>[...document.querySelectorAll('#ctx button')].find(b=>/1:50\b/.test(b.textContent))?.click());await p.waitForTimeout(100);
ok('Ölçek 1:50 olarak kaydedildi',await E(()=>window.__t.doc.scale===50));
ok('Ölçek düğmesi 1:50 gösteriyor',/50/.test(await E(()=>document.querySelector('#rulC').textContent)));
await p.screenshot({path:'t170/r-ruler.png'});
// svg dışa aktarma cetvelli
const svgR=await E(()=>window.__t.svgString());
await p.click('#bExport');await p.waitForTimeout(80);
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),p.click('#expMenu [data-x="svg"]')]);
let svgTxt='';if(dl){const pth=await dl.path();svgTxt=fs.readFileSync(pth,'utf8')}
ok('SVG dışa aktarımda cetvel (cm etiketleri)',/cm|>\s*\d+\s*</.test(svgTxt)&&svgTxt.length>svgR.length,svgTxt.length+' vs '+svgR.length);
await p.click('#bExport');await p.waitForTimeout(80);await E(()=>{document.querySelector('#xRuler').checked=false});
const [dl2]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),p.click('#expMenu [data-x="svg"]')]);
let s2='';if(dl2)s2=fs.readFileSync(await dl2.path(),'utf8');ok('Cetvel kapalıyken SVG daha küçük',s2&&s2.length<svgTxt.length,s2.length+'');
// PNG cetvelli
await p.click('#bExport');await p.waitForTimeout(80);await E(()=>{document.querySelector('#xRuler').checked=true});
const [dl3]=await Promise.all([p.waitForEvent('download',{timeout:8000}).catch(()=>null),p.click('#expMenu [data-x="png"]')]);
if(dl3){fs.copyFileSync(await dl3.path(),'t170/exp-ruler.png')}ok('PNG cetvelli indirildi',!!dl3);
// baskı önizleme
await p.keyboard.press('Control+p');await p.waitForTimeout(700);
const pr=await E(()=>({open:!document.querySelector('#printM').hidden,ck:document.querySelector('#pRuler').checked,pages:document.querySelectorAll('.pm-page').length}));
ok('Baskıda cetvel varsayılan açık',pr.open&&pr.ck&&pr.pages>0,JSON.stringify(pr));
await p.screenshot({path:'t170/r-print.png'});
// görünüm menüsünden cetvel gizle
await p.keyboard.press('Escape');await p.waitForTimeout(200);
ok('Hata yok',errs.length===0,errs.join(' | ').slice(0,300));
console.log(res.join('\n'));const f=res.filter(r=>r.startsWith('KALDI')).length;console.log(`\n${res.length-f}/${res.length}`);await b.close()})();
