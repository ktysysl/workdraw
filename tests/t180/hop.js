const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
const out=await p.evaluate(()=>{const T=window.__t;const mk=(x,y)=>{T.addShapeAt('rect',[x+80,y+20]);const n=T.doc.nodes.at(-1);n.x=x;n.y=y;n.w=160;n.mh=n.h=40;return n};
 const C=mk(170,-300),D=mk(170,300),A=mk(-100,0),B=mk(400,8);
 const res=[];
 for(const off of [3,5,8,12]){ // dikey çizgiyi dirsek köşesinden off px ileri koy
  T.doc.edges.length=0;
  const mid=(A.x+A.w+B.x)/2; // dirsek ortası
  C.x=mid+off-80;D.x=mid+off-80;
  const e1=T.mkEdge(C.id,'bottom',D.id,'top'),e2=T.mkEdge(A.id,'right',B.id,'left');e1.style=e2.style='elbow';T.doc.edges.push(e1,e2);T.render();
  const hm=T.computeHops();const g=T.edgeGeom(e2,hm);
  res.push({off,pts:g.pts.map(p=>p.map(Math.round)).join('|'),arcs:(g.d.match(/A/g)||[]).length,hops:JSON.stringify(hm&&hm.get(e2.id))});
 }
 return res});
console.log(JSON.stringify(out,null,1));console.log(errs);await b.close()})();
