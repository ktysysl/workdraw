const {chromium}=require('playwright'),fs=require('fs');
const OUT=(process.env.WD_OUT||'/tmp')+'/';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:850}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();return u.startsWith('file:')?r.continue():r.abort()});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);
await p.click('[data-cat="blank"]');await p.waitForTimeout(200);
// yoğun çizim: 6x4 kutu, tablo, uzun metinler
const svg=await p.evaluate(()=>{const T=__t,d=T.doc;
 for(let i=0;i<24;i++){const n=T.mkNode({x:(i%6)*210,y:Math.floor(i/6)*110,text:i%5===0?'Uzun bir kutu metni burada':'Kutu '+i,w:170,mh:60});d.nodes.push(n);if(i%6)d.edges.push(T.mkEdge(d.nodes[i-1].id,'right',n.id,'left',{}))}
 T.addTableAt({r:5,c:4,hd:true,cont:true},[0,520],null);const t=d.nodes.at(-1);t.x=0;t.y=480;t.tb.t[0]=['Cihaz','Adet','Konum','Not'];t.tb.t[1]=['Switch','12','Rack A','Yedek var'];t.tb.t[2]=['Patch panel','24','Rack A','Cat6a kablo uzun açıklama'];T.render();
 const [w,h]=T.waDims('A6',true);d.wa=[{id:'W',name:'S',pre:'A6',land:true,u:'cm',x:0,y:2000,w,h,m:37.8,exp:true}];T.render();
 const r=T.waDoFit(d.wa[0],{t:'W',sc:'all',md:'fit',al:'c',up:false,fs:true,lw:true,inn:true});
 window.__r=r;T.waView(d.wa[0]);return T.svgString(false)});
console.log(JSON.stringify(await p.evaluate(()=>({r:__r,pk:__t.doc.nodes.slice(0,2).map(n=>n.pk),tpk:__t.doc.nodes.find(n=>n.shape==='table').pk,scan:(()=>{const S=__t.waScan('W');return [S.ov.length,S.ed.length,S.out.length]})()}))));
await p.screenshot({path:OUT+'d1-canvas.png'});
const q=await b.newPage({viewport:{width:1250,height:900}});await q.setContent('<body style="margin:0;background:#fff">'+svg+'</body>');await q.screenshot({path:OUT+'d2-svg.png'});
console.log('hata',errs);await b.close()})();
