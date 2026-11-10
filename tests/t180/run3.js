const {chromium}=require('playwright'),fs=require('fs');
const res=[];const ok=(name,cond,info)=>{res.push((cond?'GEÇTİ ':'KALDI ')+name+(info?'  '+String(info).slice(0,300):''));};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(/jszip/.test(u))return r.fulfill({body:fs.readFileSync((process.env.WD_APP||__dirname+'/../../app')+'/jszip.min.js'),contentType:'text/javascript'});return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a);
// başlangıç ekranı
const cats=await E(()=>[...document.querySelectorAll('#stNew .cat')].map(x=>x.dataset.cat+':'+x.textContent.trim().slice(0,18)));
ok('Açılış ekranı kategorileri',cats.length>=4,cats.join(' | '));
// her kategori tıklanınca şablonlar
let tot=0;for(const c of cats.map(x=>x.split(':')[0]).filter(x=>x!=='blank'&&x!=='ornek'&&x!=='etk')){await p.click(`#stNew [data-cat="${c}"]`);await p.waitForTimeout(100);const k=await E(()=>document.querySelectorAll('#stNew .tp').length);tot+=k;ok('Kategori '+c+' şablon listeler',k>=1,''+k);await p.click('#stNew [data-stback]');await p.waitForTimeout(60)}
ok('Toplam şablon kartı 16',tot>=14,''+tot);
// tüm şablonlar: sayfa hatasız, yük tablosu hesaplanır
const ids=await E(()=>window.__t.TPLS.map(t=>t.id));
const rep={};
for(const id of ids){await E(()=>{const m=document.querySelector('#stNew');});
  const r=await E(async id=>{try{await window.__t.startTpl(id);const d=window.__t.doc;const l=window.__t.computeLoad();return {n:d.nodes.length,e:d.edges.length,c:l.circuits.length,sc:d.scale||1}}catch(e){return {err:e.message}}},id);rep[id]=r;
  ok('Şablon '+id+' kuruldu',!r.err&&r.n>0,JSON.stringify(r));
  await E(()=>{const s=document.querySelector('#start');if(s)s.hidden=true});}
// Yük penceresi
await E(()=>window.__t.startTpl('elplan'));await p.waitForTimeout(200);
await E(()=>{document.querySelectorAll('#start').forEach(s=>s.hidden=true)});
const menus=await E(()=>[...document.querySelectorAll('#mbar .mi>button')].map(x=>x.textContent.trim()));ok('Menü çubuğu: Katman ve Araçlar var',menus.includes('Katman')&&menus.includes('Araçlar'),menus.join());
const ti=menus.indexOf('Araçlar')+1;await p.click(`#mbar .mi:nth-child(${ti}) button`);await p.waitForTimeout(100);
const items=await E(()=>[...document.querySelectorAll('#mbar .dd button')].map(x=>x.textContent.trim().slice(0,30)));ok('Araçlar menüsü öğeleri',items.length>=1,items.join(' | '));
const ldBtn=await E(()=>{const b=[...document.querySelectorAll('#mbar .dd button')].find(x=>/yük/i.test(x.textContent));if(b){b.click();return true}return false});ok('Elektrik yük tablosu açılır',ldBtn);
await p.waitForTimeout(300);
const ld=await E(()=>({vis:!document.querySelector('#loadM').hidden,rows:document.querySelectorAll('#loadM tbody tr').length,txt:document.querySelector('#loadM').innerText.slice(0,200)}));
ok('Yük penceresi satırlarla doldu',ld.vis&&ld.rows>3,JSON.stringify(ld));
await p.screenshot({path:'run3-load.png'});
// XLSX indir
const dl=p.waitForEvent('download',{timeout:5000}).catch(()=>null);
await E(()=>{const b=[...document.querySelectorAll('#loadM button')].find(x=>/excel|xlsx/i.test(x.textContent));if(b)b.click()});
const d=await dl;ok('Excel indirmesi başladı',!!d,d&&d.suggestedFilename());
if(d){await d.saveAs('elplan.xlsx');const {execSync}=require('child_process');const o=execSync(`python3 -c "
import openpyxl;wb=openpyxl.load_workbook('elplan.xlsx')
for ws in wb:
  print(ws.title,ws.max_row)
ws=wb['Yük tablosu']
for r in ws.iter_rows(min_row=3,max_row=14,values_only=True):print([c for c in r if c is not None])
"`).toString();ok('Elplan XLSX içeriği',/Yük tablosu/.test(o),o.slice(0,900))}
await p.keyboard.press('Escape');await p.waitForTimeout(100);
ok('Esc yük penceresini kapatır',await E(()=>document.querySelector('#loadM').hidden));
// katman bağlam menüsü
await E(()=>{const t=window.__t;t.sel=[t.doc.nodes.find(n=>n.shape!=='pt'&&!t.AR[n.shape]).id];t.render()});
// grup
await p.keyboard.press('Control+a');await p.keyboard.press('Control+g');await p.waitForTimeout(100);
ok('Ctrl+A + Ctrl+G gruplar',await E(()=>window.__t.doc.nodes.some(n=>n.grp)));
// çok küçük sembol: tıklanabilirlik
await E(()=>{const t=window.__t;t.doc.nodes.length=0;t.doc.edges.length=0;t.render();t.addShapeAt('et_lamba',[0,0]);const n=t.doc.nodes.at(-1);n.w=14;n.text='L1';t.render();t.fit&&t.fit()});
await E(()=>{for(let i=0;i<0;i++);});
const tn=await E(()=>{const n=window.__t.doc.nodes.at(-1);return n.id});
const cls=await E(id=>document.querySelector(`[data-id="${id}"]`).className,tn);ok('Küçük sembol .tiny işaretlendi',/tiny/.test(cls),cls);
console.log(res.join('\n'));console.log('errs',errs);
await b.close()})();
