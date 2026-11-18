// 2.7.0: hareket ince hassasiyette (ızgaraya yapış varsayılan kapalı); açılırsa 10 px adım
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
let bad=0;const chk=(k,ok)=>{console.log(ok?'GEÇTİ':'KALDI',k);if(!ok)bad++};
await p.evaluate(()=>{const n=__t.mkNode({shape:'rect',x:200,y:200,w:160,mh:60,text:'A'});__t.doc.nodes.push(n);__t.fit&&0;__t.render()});
const id=await p.evaluate(()=>__t.doc.nodes[0].id);
async function drag(dx,dy){
  const box=await p.evaluate(id=>{const r=document.querySelector('.node[data-id="'+id+'"]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},id);
  await p.mouse.move(box[0],box[1]);await p.mouse.down();await p.mouse.move(box[0]+dx/2,box[1]+dy/2,{steps:3});await p.mouse.move(box[0]+dx,box[1]+dy,{steps:3});await p.mouse.up();await p.waitForTimeout(100)}
const pos=()=>p.evaluate(()=>{const n=__t.doc.nodes[0];return [n.x,n.y,__t.view?__t.view.z:1]});
let a=await pos();console.log('başlangıç',a);
const z=await p.evaluate(()=>document.querySelector('#nodesL, .nodes')?1:1);
await drag(7,3);let c=await pos();console.log('7,3 sonrası',c);
const dxw=(c[0]-a[0]),dyw=(c[1]-a[1]);
chk('10 un katı olmayan adım (x)',Math.abs(dxw%10)>0.01);
chk('adım ~ fare (x)',Math.abs(dxw*(c[2]||1)-7)<1.1);
chk('adım ~ fare (y)',Math.abs(dyw*(c[2]||1)-3)<1.1);
// ızgaraya yapış açık
await p.evaluate(()=>{document.querySelector('#snapG').checked=true;document.querySelector('#snapG').dispatchEvent(new Event('change'))});
a=await pos();await drag(23,14);c=await pos();console.log('snap sonrası',c);
chk('ızgara: x 10 un katı',Math.abs(c[0]%10)<0.01||Math.abs(Math.abs(c[0]%10)-10)<0.01);
chk('localStorage',await p.evaluate(()=>localStorage.getItem('wd-snap'))==='1');
await p.evaluate(()=>{document.querySelector('#snapG').checked=false;document.querySelector('#snapG').dispatchEvent(new Event('change'))});
console.log('hata',errs);await b.close();process.exit(bad||errs.length?1:0)})();
