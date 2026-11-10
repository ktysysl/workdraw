const {chromium}=require('playwright');
const res=[];const ok=(n,c,i)=>res.push((c?'GEÇTİ ':'KALDI ')+n+(i?'  '+i:''));
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(500);await p.click('[data-act="blank"]');await p.waitForTimeout(150);
const E=(f,a)=>p.evaluate(f,a);const N=()=>E(()=>Object.fromEntries(window.__t.doc.nodes.map(n=>[n.id,{x:n.x,y:n.y,g:n.grp||null,t:n.text}])));
const S=()=>E(()=>window.__t.sel.slice().sort());
const add=async(s,x,y)=>{await p.click('#shGrp summary').catch(()=>{});if(!(await E(()=>document.getElementById('shGrp').open)))await p.click('#shGrp summary');await p.click(`#shPop [data-shape="${s}"]`);await p.mouse.click(x,y);await p.waitForTimeout(80);await p.mouse.click(1300,790);await p.waitForTimeout(450);return E(()=>window.__t.doc.nodes.at(-1).id)};
const a=await add('rect',350,350),bb=await add('ellipse',600,350),c=await add('diamond',900,350);
const ctr=id=>p.$eval(`.node[data-id="${id}"]`,e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+8]});
let pa=await ctr(a),pb=await ctr(bb),pc=await ctr(c);
// iki öğe seç (Shift) → Ctrl+G
await p.mouse.click(pa[0],pa[1]);await p.keyboard.down('Shift');await p.mouse.click(pb[0],pb[1]);await p.keyboard.up('Shift');await p.waitForTimeout(80);
ok('Shift ile iki öğe seçildi',(await S()).length===2);
ok('Biçim çubuğunda "Grupla" düğmesi',await E(()=>!document.querySelector('#fGroup').hidden&&document.querySelector('#fGroupL').textContent==='Grupla'));
await p.keyboard.press('Control+g');await p.waitForTimeout(80);let n=await N();
ok('Ctrl+G ile gruplandı',n[a].g&&n[a].g===n[bb].g&&!n[c].g);
ok('Düğme "Grubu çöz" oldu',await E(()=>document.querySelector('#fGroupL').textContent==='Grubu çöz'));
ok('Grup çevresinde kesik çerçeve',await E(()=>[...document.querySelectorAll('#overlay rect')].some(r=>r.getAttribute('stroke-dasharray'))));
await p.mouse.click(1300,790);await p.waitForTimeout(450);
// tek üyeye tıkla → tüm grup seçilir
await p.mouse.click(pa[0],pa[1]);await p.waitForTimeout(80);ok('Bir üyeye tıklayınca tüm grup seçiliyor',JSON.stringify(await S())===JSON.stringify([a,bb].sort()));
// sürükle → birlikte taşınır
const n0=await N();await p.mouse.move(pb[0],pb[1]);await p.mouse.down();await p.mouse.move(pb[0]+100,pb[1]+120,{steps:8});await p.mouse.up();await p.waitForTimeout(100);n=await N();
const da=[n[a].x-n0[a].x,n[a].y-n0[a].y],db=[n[bb].x-n0[bb].x,n[bb].y-n0[bb].y];
ok('Grup birlikte taşındı',da[0]!==0&&da[0]===db[0]&&da[1]===db[1],JSON.stringify([da,db]));
ok('Grup dışındaki öğe yerinde kaldı',n[c].x===n0[c].x&&n[c].y===n0[c].y);
await p.mouse.click(1300,790);await p.waitForTimeout(450);
// alan seçimi bir üyeye değerse tüm grup
pa=await ctr(a);await p.keyboard.down('Shift');await p.mouse.move(pa[0]-120,pa[1]-60);await p.mouse.down();await p.mouse.move(pa[0]+5,pa[1]+10,{steps:5});await p.mouse.up();await p.keyboard.up('Shift');await p.waitForTimeout(80);
ok('Alan seçimi bir üyeye değince tüm grup seçiliyor',(await S()).includes(bb)&&(await S()).includes(a));
// kopyala-yapıştır → yeni grup
await p.keyboard.press('Control+c');await p.mouse.move(700,650);await E(()=>document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:new DataTransfer()})));await p.waitForTimeout(100);
n=await N();const pasted=(await S());ok('Yapıştırılan kopyalar kendi gruplarını aldı',pasted.length===2&&n[pasted[0]].g&&n[pasted[0]].g===n[pasted[1]].g&&n[pasted[0]].g!==n[a].g);
await p.mouse.click(1300,790);await p.waitForTimeout(450);
// sağ tık menüsü ve grubu çöz
pa=await ctr(a);await p.mouse.click(pa[0],pa[1],{button:'right'});await p.waitForTimeout(80);
{const tx=await E(()=>[...document.querySelectorAll('#ctx button')].map(b=>b.textContent));ok('Sağ tık menüsünde Grupla / Grubu çöz',tx.filter(t=>/Grupla|Grubu/.test(t)).length===2,JSON.stringify(tx))}
await p.click('#ctx button:has-text("Grubu çöz")');await p.waitForTimeout(80);n=await N();ok('Grubu çöz çalışıyor',!n[a].g&&!n[bb].g);
await p.mouse.click(1300,790);await p.waitForTimeout(450);await p.mouse.click(pa[0],pa[1]);await p.waitForTimeout(80);ok('Çözülünce tek öğe seçiliyor',(await S()).length===1);
// geri al → grup geri gelir
await p.keyboard.press('Control+z');await p.waitForTimeout(100);n=await N();ok('Geri al grubu geri getiriyor',n[a].g&&n[a].g===n[bb].g);
// tek öğeyle gruplama uyarısı, düzen menüsü
await p.mouse.click(1300,790);await p.waitForTimeout(450);pc=await ctr(c);await p.mouse.click(pc[0],pc[1]);await p.keyboard.press('Control+g');await p.waitForTimeout(80);n=await N();ok('Tek öğe gruplanmıyor',!n[c].g);
// kaydet/aç: grup bilgisi projede
ok('Grup bilgisi projede saklanıyor',await E(()=>JSON.stringify(window.__t.doc).includes('"grp"')));
ok('Sayfa hatası yok',errs.length===0,JSON.stringify(errs));
console.log(res.join('\n'));await b.close()})().catch(e=>{console.log(res.join('\n'));console.log('TEST HATASI',e.message.slice(0,400));process.exit(1)});
