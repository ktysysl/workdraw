// 2.10.0: Visio içe aktarma — küçük kutular büyümez, çizgi uçları yerinde kalır, grup yazıları gelir, kaydet/aç ve taşıma
const {chromium}=require('playwright');const fs=require('fs'),os=require('os'),path=require('path'),root=path.join(__dirname,'../..');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort());
await p.addInitScript({path:path.join(root,'app/jszip.min.js')});await p.goto('file://'+process.argv[2]);await p.waitForTimeout(700);await p.click('[data-cat="blank"]');await p.waitForTimeout(300);
let bad=0;const chk=(k,ok,i)=>{console.log(ok?'GEÇTİ':'KALDI',k,ok?'':JSON.stringify(i));if(!ok)bad++};const E=(f,a)=>p.evaluate(f,a);
const N='xmlns="http://schemas.microsoft.com/office/visio/2012/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"',R='http://schemas.microsoft.com/visio/2010/relationships/';
const C=o=>Object.entries(o).map(([k,v])=>`<Cell N="${k}" V="${v}"/>`).join('');
const rect='<Section N="Geometry" IX="0"><Cell N="NoFill" V="0"/><Cell N="NoLine" V="0"/><Cell N="NoShow" V="0"/><Row T="RelMoveTo" IX="1"><Cell N="X" V="0"/><Cell N="Y" V="0"/></Row>'+[[1,0],[1,1],[0,1],[0,0]].map(([x,y],i)=>`<Row T="RelLineTo" IX="${i+2}"><Cell N="X" V="${x}"/><Cell N="Y" V="${y}"/></Row>`).join('')+'</Section>';
const chr=fs=>`<Section N="Character"><Row IX="0"><Cell N="Font" V="Calibri"/><Cell N="Size" V="${fs/96}"/><Cell N="Color" V="0"/></Row></Section>`;
const box=(id,x,y,w,h,t,o={},ex='')=>`<Shape ID="${id}" Type="${ex?'Group':'Shape'}">${C({PinX:x/96,PinY:y/96,Width:w/96,Height:h/96,LocPinX:w/192,LocPinY:h/192,Angle:0,FillPattern:1,FillForegnd:'#ffffff',LinePattern:1,LineColor:0,LineWeight:.01,...o})}${chr(8)}${rect}${t?`<Text>${t}</Text>`:''}${ex?`<Shapes>${ex}</Shapes>`:''}</Shape>`;
const line=(id,x1,y1,x2,y2,ar=0)=>`<Shape ID="${id}" Type="Shape">${C({PinX:(x1+x2)/192,PinY:y1/96,Width:(x2-x1)/96,Height:0,LocPinX:(x2-x1)/192,LocPinY:0,Angle:0,BeginX:x1/96,BeginY:y1/96,EndX:x2/96,EndY:y2/96,EndArrow:ar,LinePattern:1,LineColor:1,LineWeight:.01})}<Section N="Geometry" IX="0"><Cell N="NoFill" V="1"/><Row T="MoveTo" IX="1"><Cell N="X" V="0"/><Cell N="Y" V="0"/></Row><Row T="LineTo" IX="2"><Cell N="X" V="${(x2-x1)/96}"/><Cell N="Y" V="0"/></Row></Section></Shape>`;
let sh='';for(let i=0;i<12;i++)sh+=box(10+i,100,900-i*13,40,11,'A'+(i+1)); // 13 px aralıklı 11 px'lik satırlar
sh+=line(40,120,900,300,900,42)+line(41,140,700,300,700)+box(50,500,700,200,100,'',{},box(51,60,50,60,12,'SDI IN')+box(52,150,50,60,12,'KEY',{FlipY:1}))+box(60,800,600,60,12,'DİKEY',{Angle:Math.PI/2})+`<Shape ID="70" Type="Guide">${C({PinX:2,PinY:2,Width:0,Height:0})}</Shape>`;
const files={'[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>','_rels/.rels':`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="${R}document" Target="visio/document.xml"/></Relationships>`,
 'visio/document.xml':`<VisioDocument ${N}/>`,'visio/_rels/document.xml.rels':`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="${R}pages" Target="pages/pages.xml"/></Relationships>`,
 'visio/pages/pages.xml':`<Pages ${N}><Page ID="0" NameU="S1"><PageSheet>${C({PageWidth:1000/96,PageHeight:1000/96})}</PageSheet><Rel r:id="r1"/></Page></Pages>`,'visio/pages/_rels/pages.xml.rels':`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="${R}page" Target="page1.xml"/></Relationships>`,
 'visio/pages/page1.xml':`<PageContents ${N}><Shapes>${sh}</Shapes></PageContents>`};
const st=await E(async files=>{const z=new JSZip();for(const [k,v] of Object.entries(files))z.file(k,v);const bl=await z.generateAsync({type:'uint8array'});const r=await __t.readVsdx(new File([bl],'t.vsdx'));const B=r.boards[0],d=__t.doc;Object.assign(d,{nodes:B.nodes,edges:B.edges,layers:B.layers,lyA:B.lyA});__t.render();__t.fit();return d.nodes.map(n=>({s:n.shape,t:n.text,x:n.x,y:n.y,w:n.w,h:n.h,rot:n.rot||0,grp:n.grp,fs:n.fs}))},files);
const A=st.filter(n=>/^A\d/.test(n.t));
chk('12 satır geldi, 40×11 px kaldı',A.length===12&&A.every(n=>Math.abs(n.w-40)<.1&&Math.abs(n.h-11)<.1),A[0]);
let ov=0;A.forEach((a,i)=>A.forEach((c,j)=>{if(j>i&&a.y<c.y+c.h-.1&&c.y<a.y+a.h-.1)ov++}));chk('satırlar üst üste binmiyor',ov===0,ov);
chk('konum birebir',Math.abs(A[0].x-80)<.1&&Math.abs(A[0].y-94.5)<.1,A[0]);
const sd=st.find(n=>n.t==='SDI IN'),ky=st.find(n=>n.t==='KEY');chk('grup içi yazılar geldi ve gruplu',sd&&ky&&sd.grp&&sd.grp===ky.grp,{sd,ky});chk('ayna çevrilmiş kutuda yazı düz',ky&&ky.rot===0,ky);
chk('döndürülmüş yazı döndü (270°)',(st.find(n=>n.t==='DİKEY')||{}).rot===270);chk('kılavuz çizgisi alınmadı',st.filter(n=>n.s!=='pt'&&n.s!=='text').length===12+3+1,st.length);
const ends=()=>E(()=>__t.doc.edges.map(e=>[e.a,e.b].map((id,i)=>{const n=__t.doc.nodes.find(n=>n.id===id);const q=__t.anchor(n,i?e.bs:e.as);return q.map(v=>Math.round(v*10)/10)}).flat().concat(e.ak||'-')));
let en=await ends();chk('çizgi uçları yerinde',JSON.stringify(en)===JSON.stringify([[120,100,300,100,'dot'],[140,300,300,300,'-']]),en);
const at=await E(()=>{const e=__t.doc.edges[0],n=__t.doc.nodes.find(n=>n.id===e.a);const s=n.shape;n.x+=30;__t.render();return s});en=await ends();chk('kenardaki uç kutuya bağlı, kutuyla taşınır',at==='rect'&&en[0][0]===150,en);
const f=path.join(os.tmpdir(),'wd-vis.wdf');fs.writeFileSync(f,await E(()=>__t.projText()));await p.setInputFiles('#fileIn',f);await p.waitForTimeout(500);
chk('kaydet/aç: boyut korunur',await E(()=>{const n=__t.doc.nodes.find(n=>n.text==='A5');return n.fz===1&&n.h<11.2&&__t.nodeEls.get(n.id).offsetHeight===11}));chk('kaydet/aç: uçlar',JSON.stringify(await ends())===JSON.stringify(en));
const svg=await E(()=>__t.svgString(false));chk('SVG çıktısı',svg.includes('>SDI IN<')||svg.includes('SDI IN'));
console.log('hata',errs);await b.close();process.exit(bad||errs.length?1:0)})();
