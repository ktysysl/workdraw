// ---- 1.9.0: yeni sembol kategorileri ve kayıt ----
const SCATS2=[['lo','Mantık kapıları, dijital'],['og','Santral, şalt, OG'],['ot','Otomasyon, sensör'],['bv','Boru, vana, armatür']];
for(const [c,n] of SCATS2){SCATS.push([c,n]);SYMCATS[c]=[]}
const SYMCAT2=[...SYMCAT_LO,...SYMCAT_EK,...(typeof SYMCAT_MK!=='undefined'?SYMCAT_MK:[]),...(typeof SYMCAT_OG!=='undefined'?SYMCAT_OG:[]),...(typeof SYMCAT_OT!=='undefined'?SYMCAT_OT:[]),...(typeof SYMCAT_BV!=='undefined'?SYMCAT_BV:[]),...(typeof SYMCAT_X!=='undefined'?SYMCAT_X:[])];
for(const [id,cat,name,a,w,draw,mean,src] of SYMCAT2){if(XS[id]){console.warn('yinelenen sembol',id);continue}
  if(!SYMCATS[cat]){console.warn('bilinmeyen kategori',cat,id);continue}
  XS[id]={l:name,a,w,d(g){dslRun(g,draw)}};SYMMETA[id]={c:cat,m:mean||'',s:src||''};SYMCATS[cat].push(id);SYMS.push(id);
  SYM_L[id]=name;SYMDEF[id]={w,text:name,fill:'none',stroke:'#1c2230',sw:1.4,fs:13}}
