const {chromium}=require('playwright');const fs=require('fs');const jsQR=require('../qrlib/node_modules/jsqr');const {PNG}=require('../qrlib/node_modules/pngjs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const log=(k,v)=>console.log(k,JSON.stringify(v));
const texts=['https://example.com/cihaz/42','Cihaz: SW-01\nIP: 10.0.0.5\nKonum: Rack A\nSeri no: ÇĞŞ123','x'.repeat(900)];
for(const e of ['L','M','Q','H']) for(const t of texts){
  const shot=await p.evaluate(async([t,e])=>{const svg=window.__t.qrSvg(t,e,'#000000','#ffffff');const im=new Image();im.src='data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(svg)));await im.decode();const c=document.createElement('canvas');c.width=c.height=600;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,600,600);x.imageSmoothingEnabled=false;x.drawImage(im,0,0,600,600);return c.toDataURL('image/png')},[t,e]).catch(er=>'ERR '+er.message);
  if(shot.startsWith('ERR')){log('qr '+e+' '+t.length,shot.slice(0,80));continue}
  const png=PNG.sync.read(Buffer.from(shot.split(',')[1],'base64'));const r=jsQR(new Uint8ClampedArray(png.data),png.width,png.height);
  log('okundu '+e+' len'+t.length,r&&r.data===t);
}
// kırmızı/mavi renk ile
const shot=await p.evaluate(async()=>{const svg=window.__t.qrSvg('renkli test','M','#1a3c8f','#fff7d6');const im=new Image();im.src='data:image/svg+xml;base64,'+btoa(svg);await im.decode();const c=document.createElement('canvas');c.width=c.height=400;c.getContext('2d').drawImage(im,0,0,400,400);return c.toDataURL('image/png')});
const png=PNG.sync.read(Buffer.from(shot.split(',')[1],'base64'));const r=jsQR(new Uint8ClampedArray(png.data),png.width,png.height);log('renkli okundu',r&&r.data);
await b.close()})();
