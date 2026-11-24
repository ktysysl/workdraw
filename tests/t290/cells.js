// 2.8.0: tablo hücre biçimleri — dolgu, yazı rengi, kalın, tarama, resim; başlık rengi düzenlenebilir
const {chromium}=require('playwright');const fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')||r.request().url().startsWith('data:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);await p.click('[data-cat="blank"]');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
let bad=0;const chk=(k,ok,info)=>{console.log(ok?'GEÇTİ':'KALDI',k,ok?'':(info===undefined?'':JSON.stringify(info)));if(!ok)bad++};
const E=(f,a)=>p.evaluate(f,a);
await E(()=>{__t.addTableAt({r:3,c:3,hd:true},[400,300]);__t.fit()});await p.waitForTimeout(150);
const id=await E(()=>__t.doc.nodes[0].id);
await E(id=>{const n=__t.doc.nodes[0];n.tb.t=[['A','B','C'],['d','e','f'],['g','h','i']];__t.render()},id);
const cellXY=(r,c)=>E(([id,r,c])=>{const e=__t.nodeEls.get(id).querySelector(`.tbc[data-r="${r}"][data-c="${c}"]`).getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]},[id,r,c]);
const bgOf=(r,c)=>E(([id,r,c])=>{const x=[...__t.nodeEls.get(id).querySelectorAll('.tbx')].find(x=>x.style.gridRowStart===String(r+1)&&x.style.gridColumnStart===String(c+1));return x?getComputedStyle(x).backgroundColor:'none'},[id,r,c]);
chk('başlık satırı varsayılan renkte',(await bgOf(0,1))==='rgb(230, 235, 245)',await bgOf(0,1));
chk('başlık katmanı yalnız kendi hücresini kaplar',await E(id=>[...__t.nodeEls.get(id).querySelectorAll('.tbx')].every(x=>{const c=__t.nodeEls.get(id).querySelector(`.tbc[data-r="${+x.style.gridRowStart-1}"][data-c="${+x.style.gridColumnStart-1}"]`).getBoundingClientRect(),r=x.getBoundingClientRect();return Math.abs(r.width-c.width)<2&&Math.abs(r.height-c.height)<2}),id));
// 1) bütün tabloya dolgu → başlık da aynı renk
await E(()=>{__t.sel=[__t.doc.nodes[0].id];__t.render()});
await E(()=>__t.setNodes('fill','#ffeeaa'));
chk('tüm tablo dolgusu başlığı da boyar',(await bgOf(0,0))==='rgb(255, 238, 170)',await bgOf(0,0));
await E(()=>__t.undo());chk('geri al: başlık eski renk',(await bgOf(0,0))==='rgb(230, 235, 245)');
// 2) hücre seçimi: seçili tabloda tık + Shift+tık
await E(()=>{__t.sel=[__t.doc.nodes[0].id];__t.render()});await p.waitForTimeout(500);
const selRange=async()=>{await E(()=>{__t.sel=[__t.doc.nodes[0].id];__t.render()});await p.waitForTimeout(300);let [x,y]=await cellXY(1,1);await p.mouse.click(x,y);await p.waitForTimeout(700);
 [x,y]=await cellXY(2,2);await p.keyboard.down('Shift');await p.mouse.click(x,y);await p.keyboard.up('Shift');await p.waitForTimeout(80)};
await selRange();let x,y;
chk('4 hücre seçili (vurgulu)',await E(()=>document.querySelectorAll('.tbc.cs').length)===4,await E(()=>document.querySelectorAll('.tbc.cs').length));
chk('tablo hâlâ seçili',await E(id=>__t.sel.length===1&&__t.sel[0]===id,id));
// 3) biçim çubuğundan dolgu → yalnız seçili hücreler
await p.click('#fFill');await p.waitForTimeout(100);
await E(()=>{const b=[...document.querySelectorAll('.pop:not([hidden]) button[data-c], .pop:not([hidden]) [data-c]')].find(b=>/#d93025|#e53935|#ef4444|#dc2626/i.test(b.dataset.c))||[...document.querySelectorAll('.pop:not([hidden]) [data-c]')][4];window.__col=b.dataset.c;b.click()});await p.waitForTimeout(100);
const col=await E(()=>window.__col);
const f11=await E(()=>__t.doc.nodes[0].tb.s[1][1]&&__t.doc.nodes[0].tb.s[1][1].f);await E(()=>__t.undo());const fu=await E(()=>!(__t.doc.nodes[0].tb.s&&__t.doc.nodes[0].tb.s[1][1]));chk('geri al hücre dolgusu',fu);await selRange();await E(()=>__t.setNodes('fill','#e02020'));
chk('paletten seçili hücre dolgusu',!!f11);
chk('seçili olmayan hücre dolgusuz',await E(()=>!__t.doc.nodes[0].tb.s[1][0]));
chk('tablo dolgusu değişmedi',await E(()=>__t.doc.nodes[0].fill)==='#ffffff');
// 4) tarama → seçili hücreler
await p.selectOption('#fHt','x');await p.waitForTimeout(100);
chk('tarama seçili hücrelerde',await E(()=>{const s=__t.doc.nodes[0].tb.s;return s[1][1].ht==='x'&&s[2][2].ht==='x'&&!(s[0][0]&&s[0][0].ht)}));
chk('tarama DOM da (pattern)',await E(id=>__t.nodeEls.get(id).querySelectorAll('.tbx pattern').length===4,id));
await p.selectOption('#fHg','4');await p.waitForTimeout(50);chk('tarama aralığı hücreye',await E(()=>__t.doc.nodes[0].tb.s[2][2].hg===4));
// 5) yazı rengi + kalın (biçim çubuğu K)
await E(()=>__t.setNodes('tc','#0000ff'));await E(()=>__t.setNodes('b',true));
chk('hücre yazı rengi ve kalın',await E(id=>{const c=__t.nodeEls.get(id).querySelector('.tbc[data-r="1"][data-c="1"]'),o=__t.nodeEls.get(id).querySelector('.tbc[data-r="1"][data-c="0"]');return getComputedStyle(c).color==='rgb(0, 0, 255)'&&getComputedStyle(c).fontWeight==='700'&&getComputedStyle(o).color!=='rgb(0, 0, 255)'},id));
// 6) sağ tık → Hücre → Resim ekle
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
await p.keyboard.press('Escape');[x,y]=await cellXY(1,2);await p.mouse.click(x,y,{button:'right'});await p.waitForTimeout(100);
chk('sağ tık seçim dışındaki hücreyi seçer',await E(()=>document.querySelectorAll('.tbc.cs').length)===1,await E(()=>[...document.querySelectorAll('.tbc.cs')].map(c=>c.dataset.r+','+c.dataset.c)));
await p.click('#ctx >> text=Hücre');await p.waitForTimeout(100);
const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('#ctx >> text=Resim ekle…')]);await fc.setFiles(path.join(__dirname,'green.png'));await p.waitForTimeout(300);
chk('hücre resmi',await E(()=>{const s=__t.doc.nodes[0].tb.s[1][2];return !!(s&&s.img&&s.fit==='contain')}),await E(()=>JSON.stringify({s:__t.doc.nodes[0].tb.s,cs:[...document.querySelectorAll('.tbc.cs')].map(c=>c.dataset.r+','+c.dataset.c)})));
chk('resim DOM da',await E(id=>!!__t.nodeEls.get(id).querySelector('.tbx img'),id));
// doldur (kırp)
[x,y]=await cellXY(1,2);await p.mouse.click(x,y,{button:'right'});await p.waitForTimeout(80);await p.click('#ctx >> text=Hücre');await p.waitForTimeout(80);await p.click('#ctx >> text=Resim: hücreyi doldur (kırp)');await p.waitForTimeout(80);
chk('resim kırp modu',await E(()=>__t.doc.nodes[0].tb.s[1][2].fit==='cover'));
// 7) Delete yalnız hücre yazısını siler, tabloyu değil
await p.keyboard.press('Delete');await p.waitForTimeout(80);
chk('Delete: tablo duruyor, hücre yazısı silindi',await E(()=>__t.doc.nodes.length===1&&__t.doc.nodes[0].tb.t[1][2]===''&&__t.doc.nodes[0].tb.t[1][1]==='e'));
// 8) oklar hücreyi değiştirir, tabloyu taşımaz
const x0=await E(()=>__t.doc.nodes[0].x);await p.keyboard.press('ArrowLeft');await p.waitForTimeout(50);
chk('ok tuşu: hücre seçimi kayar, tablo yerinde',await E(()=>document.querySelector('.tbc.cs').dataset.c)==='1'&&await E(()=>__t.doc.nodes[0].x)===x0);
// 9) Esc: hücre seçimi biter, tablo seçili kalır
await p.keyboard.press('Escape');await p.waitForTimeout(50);
chk('Esc: hücre seçimi bitti, tablo seçili',await E(()=>document.querySelectorAll('.tbc.cs').length===0&&__t.sel.length===1));
// 10) üstüne satır ekle → biçimler kayar
await E(()=>{const n=__t.doc.nodes[0];__t.tblAddRow(n,1,false)});
chk('satır ekleyince biçim aşağı kaydı',await E(()=>{const s=__t.doc.nodes[0].tb.s;return !s[1].some(Boolean)&&s[2][1].ht==='x'&&s[2][2].img}));
// 11) PNG
const px=await E(async()=>{const n=__t.doc.nodes[0],tb=n.tb;const {c,b}=await __t.toCanvas(1,'#ffffff');const ctx=c.getContext('2d');
  const cx=(r,cc)=>[n.x+tb.c.slice(0,cc).reduce((a,v)=>a+v,0),n.y+tb.r.slice(0,r).reduce((a,v)=>a+v,0),tb.c[cc],tb.r[r]];
  const stat=(r,cc)=>{const [x,y,w,h]=cx(r,cc);const d=ctx.getImageData(Math.round(x-b.x+4),Math.round(y-b.y+4),Math.round(w-8),Math.round(h-8)).data;const m={};let dark=0,green=0,red=0;for(let i=0;i<d.length;i+=4){if(d[i]<90&&d[i+1]<90&&d[i+2]<120)dark++;if(d[i+1]>140&&d[i]<60&&d[i+2]<60)green++;if(d[i]>180&&d[i+1]<90)red++}return {dark,green,red,n:d.length/4}};
  return {hd:stat(0,1),txt:stat(2,0),fillHatch:stat(3,1),img:stat(2,2),plain:stat(3,0)}});
console.log('PNG',JSON.stringify(px));
chk('PNG: başlık yazısı çizildi',px.hd.dark>10);chk('PNG: hücre yazısı çizildi',px.txt.dark>10);
chk('PNG: kırmızı dolgu + tarama',px.fillHatch.red>px.fillHatch.n*.3&&px.fillHatch.dark>20,px.fillHatch);
chk('PNG: hücre resmi',px.img.green>px.img.n*.5,px.img);
// 12) SVG
const svg=await E(()=>__t.svgString(false));
chk('SVG: hücre dolgusu, tarama, resim, yazı rengi',svg.includes('<image href="data:image/png')&&(svg.match(/<pattern id="th/g)||[]).length===4&&svg.includes('fill="#0000ff"')&&svg.includes('>e<'));
// 13) kaydet / aç (resim varlığı dosyada)
const txt=await E(()=>__t.projText());const f=path.join(os.tmpdir(),'wd-cells.wdf');fs.writeFileSync(f,txt);
chk('dosyada hücre resmi verisi',/"assets":\s*\{\s*"[^"]+":\s*"data:image\/png/.test(txt));
await p.setInputFiles('#fileIn',f);await p.waitForTimeout(600);
chk('açınca hücre biçimleri ve resim',await E(()=>{const n=__t.doc.nodes.find(n=>n.shape==='table'),s=n.tb.s;return s[2][1].ht==='x'&&s[2][2].fit==='cover'&&!!__t.nodeEls.get(n.id).querySelector('.tbx img')}));
// 14) kopyala-yapıştır bağımsız kopya
await E(()=>{const n=__t.doc.nodes.find(n=>n.shape==='table');__t.sel=[n.id];__t.copySel();__t.paste(true)});
chk('yapıştırılan tablo biçimleri taşır ve bağımsız',await E(()=>{const T=__t.doc.nodes.filter(n=>n.shape==='table');if(T.length!==2)return false;T[1].tb.s[2][1].ht='h';return T[0].tb.s[2][1].ht==='x'}));
await p.screenshot({path:'/tmp/cells.png'});
// 15) yazı düzenleme sonrası hücre seçili kalır ve yazınca o hücre düzenlenir
const id2=await E(()=>__t.doc.nodes.filter(n=>n.shape==='table').pop().id);
await E(id=>{__t.sel=[id];__t.render()},id2);await p.waitForTimeout(300);
const c2=await E(id=>{const e=__t.nodeEls.get(id).querySelector('.tbc[data-r="3"][data-c="0"]').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]},id2);
await p.mouse.click(c2[0],c2[1]);await p.waitForTimeout(80);await p.keyboard.type('Zz');await p.keyboard.press('Escape');await p.waitForTimeout(80);
chk('seçili hücreye yazınca o hücre düzenlenir',await E(id=>__t.doc.nodes.find(n=>n.id===id).tb.t[3][0],id2)==='Zz',await E(id=>__t.doc.nodes.find(n=>n.id===id).tb.t[3],id2));
console.log('hata',errs);await b.close();process.exit(bad||errs.length?1:0)})();
