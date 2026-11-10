// Kanarya: kullanıcı içeriği sözlük anahtarına eşit olsa bile EN modunda çevrilmemeli.
// node canary.js <app.html>   (app: WD_LANG=en ile üretilmiş test kopyası)
const {chromium}=require('playwright');
const C={title:'Gaz sayacı (G4)',board:'Yerden montajlı klozet (38×70)',board2:'Gaz hattının ev girişi',layer:'Duvarda asılı klozet',node:'Gaz emniyet (tahliye) ventili',node2:'Gaz ısıtma kazanı',edge:'Gaz hattının yapıya girişi (duvar geçişi)',area:'Gaz cihazı: oda hacmi ve yanma havası'};
const BAD=['Gas meter','Floor-mounted toilet','house entry','Wall-hung toilet','relief','heating boiler','entry into the building','room volume'];
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:900},locale:'en-US'});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss());
await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(600);
console.log('lang',await p.evaluate(()=>I18N.lang()));
await p.evaluate(()=>__t.startTplId('elplan'));await p.waitForTimeout(250);
await p.evaluate(C=>{const T=__t;const d=JSON.parse(T.projText());d.title=C.title;d.boards[0].name=C.board;
 d.boards.push({id:'bx2',name:C.board2,nodes:[],edges:[],view:null});
 T.loadProjectText(JSON.stringify(d),'x.wdf');
 const doc=T.doc;const a=T.mkNode({x:900,y:0,text:C.node,w:160,mh:52}),b=T.mkNode({x:900,y:150,text:C.node2,w:160,mh:52});
 doc.nodes.push(a,b);doc.edges.push(T.mkEdge(a.id,'bottom',b.id,'top',{label:C.edge}));
 T.lyNew(C.layer);doc.wa=[{id:'wa1',name:C.area,x:0,y:0,w:2000,h:1400,u:'cm',m:0}];T.sel=[a.id];T.render();T.renderTabs()},C);
await p.waitForTimeout(300);
const dump=()=>p.evaluate(()=>{const o=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(n.nodeValue.trim()&&!/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName))o.push(['t',n.nodeValue.trim(),(()=>{let e=n.parentElement,s=[];for(let i=0;e&&i<4;i++,e=e.parentElement)s.push(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:''));return s.join('<')})()]);
 for(const e of document.querySelectorAll('*')){for(const a of ['title','aria-label','placeholder','alt'])if(e.hasAttribute(a))o.push([a,e.getAttribute(a),(e.className+'').slice(0,30)]);if(('value' in e)&&typeof e.value==='string'&&e.value&&e.tagName!=='BUTTON'&&e.tagName!=='OPTION')o.push(['v',e.value,e.id])}
 for(const e of document.querySelectorAll('option'))o.push(['opt',e.textContent,e.parentElement.id]);return o});
let bad=0;const seen=new Set();
const check=async tag=>{for(const x of await dump())if(BAD.some(w=>x[1].includes(w))){const k=tag+x[0]+x[1];if(seen.has(k))continue;seen.add(k);bad++;console.log('SIZINTI',tag,JSON.stringify(x).slice(0,200))}};
await check('base');
const run=async(mi,pred,tag)=>{const j=await p.evaluate(([mi,s])=>__t.MENUS[mi].items.findIndex(i=>i&&typeof i!=='string'&&new RegExp(s).test(typeof i.l==='function'?i.l():i.l)),[mi,pred]);
 if(j<0){console.log('yok',tag);return}
 await p.evaluate(([mi,j])=>{try{__t.MENUS[mi].items[j].run()}catch(e){}},[mi,j]);await p.waitForTimeout(250);await check(tag);for(let i=0;i<3;i++){await p.keyboard.press('Escape');await p.waitForTimeout(40)}};
await run(3,'Katmanlar panelini','layers');
await run(3,'Seçili öğeleri katmana','layer-move');
await run(1,'^Bul','find');
await run(6,'Bağlantı ver','link');
await run(4,'Yeni çalışma alanı','area-new');
await run(4,'Alana git','area-go');
await run(4,'Seçili öğeleri alana','area-move');
await run(4,'Alanı düzenle','area-edit');
await run(4,'Çizimi alana','area-fit');
await run(4,'Çakışma','overlap');
await run(0,'Başka projeden','import');
await run(0,'Yazdır','print');
await run(2,'Alta hizala','align');
await run(5,'Elektrik yük','loadtbl');
await run(0,'Elektrik yük tablosu','xlsx');
await run(0,'Paylaş','share');
// kutuyu / çizgiyi seçip biçim çubuğu
await p.evaluate(()=>{const T=__t;T.sel=[T.doc.nodes[T.doc.nodes.length-1].id];T.render()});await p.waitForTimeout(150);await check('fmt-node');
await p.evaluate(()=>{const T=__t;T.sel=[];T.render()});
await p.evaluate(()=>{const e=document.querySelector('#edges path[data-id]');if(e)e.dispatchEvent(new MouseEvent('click',{bubbles:true}))});await p.waitForTimeout(150);await check('fmt-edge');
// dil değiştirip geri
await p.evaluate(()=>I18N.set('tr'));await p.waitForTimeout(300);
const trdump=await dump();const miss=[C.title,C.board,C.board2,C.layer].filter(s=>!trdump.some(x=>x[1].includes(s)));console.log('TR modda eksik kullanıcı adları',miss);
await p.evaluate(()=>I18N.set('en'));await p.waitForTimeout(300);await check('en-again');
console.log('sızıntı',bad,'hatalar',errs);await b.close()})();
