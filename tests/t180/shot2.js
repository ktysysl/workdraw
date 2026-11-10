const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:900,height:500},deviceScaleFactor:2});
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
await p.evaluate(()=>{const T=window.__t;const mk=(x,y)=>{T.addShapeAt('rect',[x+80,y+20]);const n=T.doc.nodes.at(-1);n.x=x;n.y=y;n.w=160;n.mh=n.h=40;return n};
 const C=mk(170,-200),D=mk(170,200),A=mk(-100,0),B=mk(400,8);const mid=(A.x+A.w+B.x)/2;C.x=D.x=mid+5-80;
 const e1=T.mkEdge(C.id,'bottom',D.id,'top'),e2=T.mkEdge(A.id,'right',B.id,'left');e1.style=e2.style='elbow';T.doc.edges.push(e1,e2);T.sel=[];T.render();T.fit&&T.fit()});
await p.waitForTimeout(300);await p.screenshot({path:'hop.png'});await b.close()})();
