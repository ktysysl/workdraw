// 2.11.0: otomatik kaydetme (masaüstü köprüsü taklit edilir) + main.js yazma kuralları
const {chromium}=require('playwright');const fs=require('fs'),os=require('os'),path=require('path'),Module=require('module');
let bad=0;const ok=(c,m)=>{console.log((c?'  ok ':'FAIL ')+m);if(!c)bad++};
(async()=>{
// ---- main.js gerçek dosyayla
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'wdas-')),H={},O={};const el={app:new Proxy({getPath:()=>dir,addRecentDocument(){},whenReady:()=>new Promise(()=>{}),on(){},requestSingleInstanceLock:()=>true,getLocale:()=>'tr',getVersion:()=>'x',quit(){},setAppUserModelId(){},isPackaged:true},{get:(t,k)=>k in t?t[k]:()=>{}}),BrowserWindow:class{},ipcMain:{on:(k,f)=>O[k]=f,handle:(k,f)=>H[k]=f},dialog:{showErrorBox(){throw Error('pencere açıldı')},showSaveDialog(){throw Error('pencere açıldı')}},Menu:{},shell:{},clipboard:{},nativeImage:{}};
const load=Module._load;Module._load=function(r){return r==='electron'?el:load.apply(this,arguments)};require(path.join(__dirname,'../../main.js'));Module._load=load;
const f=path.join(dir,'a.wdf'),S=o=>H['save-project'](null,o);
ok((await S({text:'1',path:f,quiet:true})).error==='missing'&&!fs.existsSync(f),'dosya yoksa otomatik kayıt oluşturmaz');
fs.writeFileSync(f,'ilk');await H['open-path'](null,f);O['file-loaded'](null,f);
ok((await S({text:'iki',path:f,quiet:true})).path===f&&fs.readFileSync(f,'utf8')==='iki','açılan dosyaya yazar');
ok((await S({text:'üç',path:f,quiet:true})).path===f&&fs.readFileSync(f,'utf8')==='üç','art arda yazar');
fs.writeFileSync(f,'başkası');fs.utimesSync(f,new Date(),new Date(Date.now()+5000));
ok((await S({text:'dört',path:f,quiet:true})).error==='changed'&&fs.readFileSync(f,'utf8')==='başkası','başka yerde değişen dosyanın üzerine yazmaz');
await H['open-path'](null,f);ok((await S({text:'dört',path:f,quiet:true})).error==='changed','yalnız okumak (proje zaten açıkken) korumayı kaldırmaz');
ok((await S({text:'beş',path:f})).path===f&&(await S({text:'altı',path:f,quiet:true})).path===f&&fs.readFileSync(f,'utf8')==='altı','elle kaydedince otomatik kayıt sürer');
ok((await S({text:'x',path:path.join(dir,'e.cbs'),quiet:true})).error&&(await S({text:'x',path:null,quiet:true})).error,'eski biçim veya yolsuz projede sessizce durur');
ok(!fs.readdirSync(dir).some(x=>/tmp$/.test(x)),'geçici dosya kalmaz');
// ---- arayüz
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort());
await p.addInitScript(()=>{window.__S=[];window.__R=null;window.cbs={saveProject:async o=>{__S.push(o);if(window.__D)await new Promise(r=>setTimeout(r,__D));return o.quiet?(__R||{path:o.path}):{path:o.path||'C:\\iş\\yeni.wdf'}},openProject:async()=>window.__O,setState(s){window.__st=s},ready(){},onOpenFile(f){window.__of=f},onMenu(f){window.__m=f},listPrinters:async()=>[],fileLoaded(x){window.__fl=x}}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(700);await p.click('[data-cat="blank"]');await p.waitForTimeout(300);
const add=()=>p.evaluate(()=>{const q=__t.toWorld(600+Math.random()*200,400);__t.addShapeAt('round',q)}).then(()=>p.keyboard.press('Escape')).then(()=>p.keyboard.press('Escape'));
const Q=()=>p.evaluate(()=>__S.filter(x=>x.quiet).length),st=()=>p.textContent('#asSt'),dirty=()=>p.evaluate(()=>__st.dirty);
const en=/app_en/.test(process.argv[2]);
await add();await p.waitForTimeout(12500);ok(await Q()===0&&await p.evaluate(()=>__S.length)===0,'dosyası olmayan projede pencere açmaz, kaydetmez');console.log('     durum:',await st());
await p.evaluate(()=>__m('save'));await p.waitForTimeout(200);ok(!await dirty()&&/\d\d:\d\d/.test(await st()),'elle kayıt durumu yazar: '+await st());
await add();ok(await dirty(),'değişiklik işaretli');await p.waitForTimeout(5000);ok(await Q()===0,'hemen değil');await p.waitForTimeout(8000);
ok(await Q()===1&&!await dirty(),'birkaç saniye sonra kendiliğinden kaydetti');ok(await p.evaluate(()=>{const o=__S.filter(x=>x.quiet)[0],j=JSON.parse(o.text);return j.boards[0].nodes.length===2&&/yeni\.wdf$/.test(o.path)}),'dosyaya giden içerik tam');
await p.waitForTimeout(4500);ok(await Q()===1,'değişiklik yoksa yeniden yazmaz');
// yazarken karışmaz; pencereden çıkınca hemen
await add();await p.evaluate(()=>dispatchEvent(new Event('blur')));await p.waitForTimeout(150);ok(await Q()===2,'pencereden çıkınca hemen kaydeder');
await p.evaluate(()=>{const n=__t.doc.nodes[0];__t.sel=[n.id];__t.render()});await p.keyboard.press('F2');await p.keyboard.type('abc');if(await p.evaluate(()=>!!__t.editing)){await p.evaluate(()=>dispatchEvent(new Event('blur')));await p.waitForTimeout(150);ok(await Q()===2&&await p.evaluate(()=>!!__t.editing),'yazı yazarken araya girmez')}await p.keyboard.press('Escape');await p.keyboard.press('Escape');
// yazma sürerken yapılan değişiklik kaybolmaz
await add();await p.evaluate(()=>{window.__D=600;dispatchEvent(new Event('blur'))});await p.waitForTimeout(100);await add();await p.waitForTimeout(800);ok(await dirty(),'yazma sürerken yapılan değişiklik kaydedilmedi sayılır');await p.evaluate(()=>{window.__D=0;dispatchEvent(new Event('blur'))});await p.waitForTimeout(150);ok(!await dirty(),'sonra o da kaydedilir');
// hata: durur, işaret kalır, bir kez söyler
await add();const n0=await Q();await p.evaluate(()=>{window.__R={error:'changed'};dispatchEvent(new Event('blur'))});await p.waitForTimeout(200);ok(await dirty()&&await p.evaluate(()=>document.querySelector('#asSt').classList.contains('w')),'çakışmada durur: '+await st());
await p.evaluate(()=>dispatchEvent(new Event('blur')));await p.waitForTimeout(150);ok(await Q()===n0+1,'durunca tekrar denemez');await p.evaluate(()=>{window.__R=null;__m('save')});await p.waitForTimeout(150);await add();await p.evaluate(()=>dispatchEvent(new Event('blur')));await p.waitForTimeout(150);ok(await Q()===n0+2&&!await dirty(),'elle kaydedince sürer');
// dosyadan açma + arka plandaki sekme
await p.evaluate(()=>{const t=JSON.parse(__t.projText());t.title='İki';__of({text:JSON.stringify(t),name:'iki.wdf',path:'D:\\iki.wdf'})});await p.waitForTimeout(300);ok(await p.evaluate(()=>window.__fl)==='D:\\iki.wdf','açılan dosya bildirildi');
await add();await p.locator('.pt').first().locator('.pt-n').click();await p.waitForTimeout(200);await p.evaluate(()=>dispatchEvent(new Event('blur')));await p.waitForTimeout(200);
ok(await p.evaluate(()=>{const o=__S[__S.length-1];return o.quiet&&/iki\.wdf$/.test(o.path)&&JSON.parse(o.text).title==='İki'}),'arka plandaki sekme kendi dosyasına kaydedildi');ok(await p.locator('.pt-d').count()===0,'kaydedilmedi noktası kalmadı');
// resmi yüklenmemiş proje yazılmaz
await add();const n1=await Q();await p.evaluate(()=>{const n=__t.doc.nodes[0];n.shape='image';n.imgId='yok1';dispatchEvent(new Event('blur'))});await p.waitForTimeout(150);ok(await Q()===n1,'resmi eksik proje dosyanın üzerine yazılmaz');await p.evaluate(()=>{const n=__t.doc.nodes[0];n.shape='round';delete n.imgId});
// kapatma, hatırlama
const item=en?/^✓ Autosave$/:/^✓ Otomatik kaydet$/;await p.locator('#mbar').getByText(en?'File':'Dosya',{exact:true}).click();await p.screenshot({path:'t330/menu.png'});await p.getByText(item).last().click();await p.waitForTimeout(100);
const n2=await Q();await add();await p.evaluate(()=>dispatchEvent(new Event('blur')));await p.waitForTimeout(150);ok(await Q()===n2&&await dirty(),'kapatılınca kaydetmez: '+await st());await p.screenshot({path:'t330/off.png'});
await p.reload();await p.waitForTimeout(800);ok(await p.evaluate(()=>localStorage.getItem('wd-autosave'))==='0'&&/kapalı|off/i.test(await st()),'seçim hatırlanır');
ok(!errs.length,'hata yok '+errs.slice(0,3));
// tarayıcı sürümü: seçenek görünmez
const p2=await b.newPage();await p2.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort());await p2.goto('file://'+process.argv[2]);await p2.waitForTimeout(700);ok(await p2.evaluate(()=>document.querySelector('#asSt').hidden),'tarayıcıda durum yazısı yok');
fs.rmSync(dir,{recursive:true});console.log(bad?'HATA '+bad:'HEPSİ GEÇTİ');await b.close();process.exit(bad?1:0)})();
