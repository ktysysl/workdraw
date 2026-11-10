const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1400,height:850}}),p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push('console:'+m.text())});
await p.addInitScript(()=>{window.cbs={saveProject:async o=>{(window.__saves=window.__saves||[]).push({path:o.path,t:JSON.parse(o.text).title});return {path:o.path||('C:\\\\wd\\\\'+(o.defaultName||'x.wdf'))}},setState:s=>{(window.__st=window.__st||[]).push(s)},ready(){},onOpenFile(cb){window.__open=cb},onMenu(cb){window.__menu=cb},openProject:async()=>null,listPrinters:async()=>[],openPath:async()=>null,showInFolder(){},copyImage:async()=>{}}});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
const log=(k,v)=>console.log(k,JSON.stringify(v));
const mkTab=async(name,nn)=>{await p.evaluate(([name,nn])=>{const T=__t;T.psSpawn(true);T.proj.title=name;document.getElementById('title').value=name;for(let i=0;i<nn;i++){const n=T.mkNode({x:i*200,y:0,text:name+i,w:160,mh:50});T.doc.nodes.push(n)}T.render();T.pushHist()},[name,nn])};
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
await mkTab('Alfa',2);await mkTab('Beta',3);await mkTab('Gama',1);
log('3sekme',await p.evaluate(()=>({n:__t.PS.length,tabs:[...document.querySelectorAll('#ptList .pt-n')].map(x=>x.textContent),dirty:__t.PS.map(s=>s===__t.psCur?__t.dirty:s.dirty)})));
// Ctrl+Tab
await p.keyboard.press('Control+Tab');await p.waitForTimeout(150);
log('ctrl-tab',await p.evaluate(()=>__t.proj.title));
await p.keyboard.press('Control+Shift+Tab');await p.waitForTimeout(150);
log('ctrl-shift-tab',await p.evaluate(()=>__t.proj.title));
// bağımsız geri alma/dirty: Alfa'ya geç, değiştir
await p.click('#ptList .pt:nth-child(2) .pt-n');await p.waitForTimeout(150);
log('alfa',await p.evaluate(()=>({t:__t.proj.title,nodes:__t.doc.nodes.length,past:__t.past})));
// yeniden yükle: sekmeler geri geliyor mu
await p.waitForTimeout(500);
await p.reload();await p.waitForTimeout(700);
log('reload-sekmeler',await p.evaluate(()=>({n:__t.PS.length,tabs:[...document.querySelectorAll('#ptList .pt-n')].map(x=>x.textContent),cur:__t.proj.title,dirty:__t.PS.map(s=>s===__t.psCur?__t.dirty:s.dirty)})));
await p.click('#stCont');await p.waitForTimeout(150);
await p.click('#ptList .pt:nth-child(3) .pt-n');await p.waitForTimeout(250);
log('reload-beta',await p.evaluate(()=>({t:__t.proj.title,nodes:__t.doc.nodes.length,dom:document.querySelectorAll('#nodes .node').length})));
// aynı dosyayı iki kez aç
const proj1=JSON.stringify({app:'cak-bi-sistim',v:2,title:'Dosya',boards:[{id:'b1',name:'Ana',nodes:[{id:'n1',x:0,y:0,w:160,mh:50,text:'x',shape:'round'}],edges:[]}],active:'b1',opts:{}});
await p.evaluate(t=>{__t.loadProjectText(t,'dosya.wdf','C:\\\\a\\\\dosya.wdf')},proj1);await p.waitForTimeout(200);
await p.evaluate(t=>{__t.loadProjectText(t,'dosya.wdf','C:\\\\a\\\\dosya.wdf')},proj1);await p.waitForTimeout(200);
log('dosya-iki-kez',await p.evaluate(()=>({n:__t.PS.length,tabs:[...document.querySelectorAll('#ptList .pt-n')].map(x=>x.textContent),fp:__t.filePath,dirty:__t.dirty})));
// Electron open-file olayı
await p.evaluate(t=>{window.__open({text:t.replace('"Dosya"','"Ikinci"'),name:'ikinci.wdf',path:'C:\\\\a\\\\ikinci.wdf'})},proj1);await p.waitForTimeout(200);
log('open-file',await p.evaluate(()=>({n:__t.PS.length,cur:__t.proj.title})));
// bölüm: kapatma
log('state-any',await p.evaluate(()=>window.__st.at(-1)));
// kirli sekme kapat: × (Beta kirli) → soru
await p.click('#ptList .pt:nth-child(3) .pt-x');await p.waitForTimeout(200);
log('kapat-soru',await p.evaluate(()=>({choice:!document.getElementById('choiceM').hidden,title:document.getElementById('cT').textContent,cur:__t.proj.title})));
await p.click('#cRow button:nth-child(1)');await p.waitForTimeout(150);   // Vazgeç
log('vazgec',await p.evaluate(()=>({n:__t.PS.length,cur:__t.proj.title})));
await p.click('#ptList .pt:nth-child(3) .pt-x');await p.waitForTimeout(150);await p.click('#cRow button:nth-child(2)');await p.waitForTimeout(250); // kaydetmeden kapat
log('kapandi',await p.evaluate(()=>({n:__t.PS.length,tabs:[...document.querySelectorAll('#ptList .pt-n')].map(x=>x.textContent),cur:__t.proj.title})));
// orta tuşla kapat (dosya sekmesi temiz)
// sağ tık: çoğalt
await p.click('#ptList .pt:nth-child(2) .pt-n',{button:'right'});await p.waitForTimeout(100);
await p.click('#ctx button:has-text("çoğalt")');await p.waitForTimeout(250);
log('cogalt',await p.evaluate(()=>({n:__t.PS.length,cur:__t.proj.title,nodes:__t.doc.nodes.length,fp:__t.filePath})));
// pencere kapanırken: closesave
await p.evaluate(()=>{window.__saves=[];window.__st=[]});
log('onceki-dirty',await p.evaluate(()=>__t.PS.map(s=>[s.proj?s.proj.title:'',s===__t.psCur?__t.dirty:s.dirty])));
await p.evaluate(()=>window.__menu('closesave'));await p.waitForTimeout(800);
log('closesave',await p.evaluate(()=>({saves:window.__saves,last:window.__st.at(-1),dirty:__t.PS.map(s=>s===__t.psCur?__t.dirty:s.dirty)})));
// son sekmeleri kapat
for(let i=0;i<8&&await p.evaluate(()=>__t.PS.length>1);i++){await p.click('#ptList .pt.on .pt-x');await p.waitForTimeout(250);if(await p.evaluate(()=>!document.getElementById('choiceM').hidden))await p.click('#cRow button:nth-child(2)');await p.waitForTimeout(150)}
await p.keyboard.press('Control+w');await p.waitForTimeout(300);
log('son-sekme',await p.evaluate(()=>({n:__t.PS.length,start:!document.getElementById('startM').hidden,tabs:[...document.querySelectorAll('#ptList .pt-n')].map(x=>x.textContent)})));
log('hata',errs);await b.close()})();
