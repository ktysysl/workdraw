const acorn=require('acorn'),fs=require('fs');
const src=fs.readFileSync(process.argv[2],'utf8');
const TR=/[çğıöşüÇĞİÖŞÜ]/;
const out=new Map();const add=(s,k)=>{s=s.replace(/\s+/g,' ').trim();if(!s||s.length<2||s.length>600)return;if(!/\p{L}/u.test(s))return;if(!out.has(s))out.set(s,k)};
function frag(s,k){ // html parçalarını ayır
  if(/<[a-z!\/]/i.test(s)&&/>/.test(s)){
    for(const m of s.matchAll(/(?:title|placeholder|aria-label|alt|data-tip|label)=["']([^"'<>]*)["']/g))add(m[1],k+':attr');
    const t=s.replace(/<style[\s\S]*?<\/style>/gi,'').replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<[^>]*>/g,'\u0001');
    for(const p of t.split('\u0001'))add(p,k+':html');
  } else add(s,k);
}
// 1) <script> dışı statik HTML
const scripts=[];let html=src.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi,(m,b)=>{scripts.push(b);return '\u0001'});
html=html.replace(/<style[\s\S]*?<\/style>/gi,'');frag(html,'static');
// 2) JS
for(const [i,code] of scripts.entries()){
  let ast;try{ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true})}catch(e){console.error('parse',i,e.message.slice(0,100));continue}
  (function walk(n){if(!n||typeof n.type!=='string')return;
    if(n.type==='Literal'&&typeof n.value==='string')frag(n.value,'js');
    else if(n.type==='TemplateElement')frag(n.value.cooked||'','tpl');
    for(const k in n){const v=n[k];if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v.type==='string')walk(v)}})(ast);
}
const arr=[...out.keys()];
fs.writeFileSync('all.json',JSON.stringify(arr,null,0));
const tr=arr.filter(s=>TR.test(s));
console.log('toplam',arr.length,'diakritikli',tr.length);
