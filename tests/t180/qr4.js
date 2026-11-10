const {chromium}=require('playwright');const jsQR=require('../qrlib/node_modules/jsqr');const {PNG}=require('../qrlib/node_modules/pngjs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const log=(k,v)=>console.log(k,JSON.stringify(v));
const texts=['A','https://example.com/cihaz/42','Cihaz: SW-01\nIP: 10.0.0.5\nKonum: Rack A\nSeri no: ÇĞŞ123','https://workdraw.hesabin.workers.dev/t/mJvRqC1T0DdFd6KJ','x'.repeat(300),'y'.repeat(700)];
let fails=0,total=0;
for(const [logo,clr] of [['black',true],['code',true],['black',false],['code',false]]) for(const t of texts){
  total++;
  const shot=await p.evaluate(async([t,logo,clr])=>{const svg=window.__t.qrSvg(t,'M','#000000','#ffffff',logo,clr);const im=new Image();im.src='data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(svg)));await im.decode();const c=document.createElement('canvas');c.width=c.height=700;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,700,700);x.drawImage(im,0,0,700,700);return c.toDataURL('image/png')},[t,logo,clr]).catch(er=>'ERR '+er.message);
  if(shot.startsWith('ERR')){log('hata '+logo+clr+' '+t.length,shot.slice(0,100));fails++;continue}
  const png=PNG.sync.read(Buffer.from(shot.split(',')[1],'base64'));const r=jsQR(new Uint8ClampedArray(png.data),png.width,png.height);
  const ok=!!r&&r.data===t;if(!ok)fails++;log((ok?'OK ':'XX ')+logo+' temiz='+clr+' len'+t.length,ok);
}
log('toplam',{total,fails});
// renkli: mavi kod + mavi logo, mavi kod + siyah logo
for(const [logo,fg] of [['code','#1a3c8f'],['black','#1a3c8f']]){
 const shot=await p.evaluate(async([logo,fg])=>{const svg=window.__t.qrSvg('renkli test https://x.y/z','M',fg,'#fff7d6',logo,true);const im=new Image();im.src='data:image/svg+xml;base64,'+btoa(svg);await im.decode();const c=document.createElement('canvas');c.width=c.height=500;c.getContext('2d').drawImage(im,0,0,500,500);return c.toDataURL('image/png')},[logo,fg]);
 const png=PNG.sync.read(Buffer.from(shot.split(',')[1],'base64'));const r=jsQR(new Uint8ClampedArray(png.data),png.width,png.height);log('renkli '+logo,r&&r.data);
 require('fs').writeFileSync('t180/qrlogo_'+logo+'.png',Buffer.from(shot.split(',')[1],'base64'));
}
// arayüz
await p.click('#addGrp summary');await p.click('#addGrp [data-imp="qr"]');await p.waitForTimeout(200);
await p.fill('#qrTxt','https://workdraw.hesabin.workers.dev/t/mJvRqC1T0DdFd6KJ');await p.waitForTimeout(200);
log('logo secimi',await p.evaluate(()=>({logo:document.getElementById('qrLogo').value,eccDis:document.getElementById('qrEcc').disabled,ecc:document.getElementById('qrEcc').value,msg:document.getElementById('qrMsg').textContent})));
await p.screenshot({path:'t180/qrlogo_ui.png'});
await p.selectOption('#qrLogo','none');await p.waitForTimeout(100);
log('logo yok',await p.evaluate(()=>({eccDis:document.getElementById('qrEcc').disabled,ecc:document.getElementById('qrEcc').value})));
await p.selectOption('#qrLogo','code');await p.click('#qrYes');await p.waitForTimeout(150);
const vp=await p.evaluate(()=>{const r=document.querySelector('#vp').getBoundingClientRect();return [r.left,r.top]});
await p.mouse.click(vp[0]+400,vp[1]+300);await p.waitForTimeout(300);
log('node',await p.evaluate(()=>{const n=window.__t.doc.nodes.at(-1);return {qr:n.qr,w:n.w}}));
log('HATALAR',errs);await b.close()})();
