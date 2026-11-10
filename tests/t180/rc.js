const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
await p.evaluate(()=>{window.__t.addShapeAt('rect',[300,200])});await p.waitForTimeout(200);
const log=[];
// seçili şekil için dolgu rengi penceresi
await p.click('#fFill');await p.waitForTimeout(150);
log.push(['palRc hidden ilk',await p.$eval('#palRc',e=>e.hidden)]);
await p.$eval('#customColor',e=>{e.value='#12ab34';e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(200);
log.push(['popup kapandi',await p.$eval('#colorPop',e=>e.hidden)]);
await p.click('#fStroke');await p.waitForTimeout(150);
log.push(['palRc sayi',await p.$$eval('#palRc button',a=>a.map(x=>x.dataset.c))]);
await p.$eval('#customColor',e=>{e.value='#ab12cd';e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(200);
await p.click('#fFill');await p.waitForTimeout(150);
log.push(['sirali',await p.$$eval('#palRc button',a=>a.map(x=>x.dataset.c))]);
await p.screenshot({path:'t180/rc.png',clip:{x:0,y:0,width:700,height:400}});
// geçmiş rengine tıkla
await p.click('#palRc button[data-c="#12ab34"]');await p.waitForTimeout(200);
log.push(['uygulandi',await p.evaluate(()=>{const n=window.__t.doc.nodes.at(-1);return n.fill||n.bg||n.color||JSON.stringify(n).slice(0,200)})]);
// sağ tık siler
await p.click('#fFill');await p.waitForTimeout(150);
await p.click('#palRc button[data-c="#ab12cd"]',{button:'right'});await p.waitForTimeout(100);
log.push(['sag tik sonrasi',await p.$$eval('#palRc button',a=>a.map(x=>x.dataset.c))]);
// kalıcılık
log.push(['ls',await p.evaluate(()=>localStorage.getItem('wd-rc'))]);
log.push(['datalist',await p.$$eval('#rcDL option',a=>a.length),await p.$eval('#tColor',e=>e.getAttribute('list'))]);
// arka plan penceresi
await p.keyboard.press('Escape');await p.click('#zBg');await p.waitForTimeout(150);
log.push(['bgRc',await p.$$eval('#bgRc button',a=>a.map(x=>x.dataset.c)),await p.$eval('#bgRcH',e=>e.hidden)]);
await p.click('#bgRc button[data-c="#12ab34"]');await p.waitForTimeout(150);
log.push(['bg uygulandi',await p.$eval('#viewport,#vp',e=>e.style.backgroundColor).catch(()=>'?')]);
await p.screenshot({path:'t180/rc2.png'});
// sayfa yenileme sonrası
await p.reload();await p.waitForTimeout(500);
log.push(['reload ls',await p.evaluate(()=>localStorage.getItem('wd-rc'))]);
console.log(JSON.stringify(log,null,0).replace(/\],\[/g,'],\n['));console.log(errs);await b.close()})();
