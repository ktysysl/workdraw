const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(500);await p.click('[data-act="blank"]');await p.waitForTimeout(150);
await p.evaluate(()=>window.__t.libAddItems([{name:'Test cihaz',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><rect x="1" y="1" width="98" height="18" fill="none" stroke="#000"/><circle cx="10" cy="10" r="5" fill="none" stroke="#000"/></svg>',wIn:19,hIn:1.75,ru:1,rw:19}],'t'));
const items=[['shGrp','#shPop [data-shape="ellipse"]'],['shGrp','#shPop [data-shape="diamond"]'],['shGrp','#shPop [data-shape="round"]'],['shGrp','#shPop [data-shape="hexagon"]'],[null,'.tb-text'],['bcGrp','#bcGrp [data-shape="router"]'],['itGrp','#itGrp [data-shape="it_cloud"]'],['elGrp','#elGrp [data-shape="el_strip"]'],['elGrp','#elGrp [data-shape="el_bulb"]'],['libGrp','#libGrp [data-lib]']];
let i=0;for(const [g,sel] of items){
  if(g){const open=await p.evaluate(g=>document.getElementById(g).open,g);if(!open)await p.click('#'+g+' summary');await p.waitForTimeout(40)}
  await p.click(sel);await p.waitForTimeout(40);
  await p.mouse.move(250,320);await p.mouse.down();await p.mouse.move(470,450,{steps:6});await p.waitForTimeout(60);
  await p.screenshot({path:`t152/p${String(i).padStart(2,'0')}.png`,clip:{x:200,y:280,width:320,height:220}});
  await p.keyboard.press('Escape');await p.mouse.up();await p.waitForTimeout(60);
  await p.evaluate(()=>{const D=window.__t.doc;D.nodes.length=0;D.edges.length=0});await p.mouse.click(1300,780);await p.waitForTimeout(450);i++}
await p.click('#shGrp summary');await p.waitForTimeout(60);await p.screenshot({path:'t152/p-row.png',clip:{x:0,y:130,width:700,height:70}});
console.log(JSON.stringify(errs));await b.close()})();
