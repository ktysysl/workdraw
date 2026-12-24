import sys,os
SRC=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(SRC);S=SRC;PK=__import__('json').load(open(ROOT+'/package.json',encoding='utf-8'))
s=open(SRC+'/base/sistem-agaci-1.8.0.html',encoding='utf-8').read()
parts=[]
for f in ['cat_lo','cat_ek','cat_mk','cat_og','cat_ot','cat_bv','cat_x']:
    p=SRC+'/patches/'+f+'.js'
    if os.path.exists(p): parts.append(open(p,encoding='utf-8').read())
parts.append(open(SRC+'/patches/reg.js',encoding='utf-8').read())
anchor='// ---- 1.8.0: sigorta panosu'
assert s.count(anchor)==1
s=s.replace(anchor,'\n'.join(parts)+'\n'+anchor)

# 1.9.1: köşeye yakın kesişmelerde atlama yarıçapı küçülerek yine de çizilir
old="""      for(const h of hops[i]){if(h-hr<s0+1||h+hr>L-s1-1||h-hr<last+1)continue;
        const p1=[A[0]+u[0]*(h-hr),A[1]+u[1]*(h-hr)],p2=[A[0]+u[0]*(h+hr),A[1]+u[1]*(h+hr)];
        d+=`L${r1(p1[0])} ${r1(p1[1])}A${r1(hr)} ${r1(hr)} 0 0 ${sweep} ${r1(p2[0])} ${r1(p2[1])}`;last=h+hr}}"""
new="""      for(const h0 of hops[i]){const lo=Math.max(s0+.5,last+.5),hi=L-s1-.5,wd=hi-lo;if(wd<4)continue;
        const hq=Math.min(hr,wd/2),h=Math.max(lo+hq,Math.min(hi-hq,h0));if(Math.abs(h-h0)>=hq)continue;
        const p1=[A[0]+u[0]*(h-hq),A[1]+u[1]*(h-hq)],p2=[A[0]+u[0]*(h+hq),A[1]+u[1]*(h+hq)];
        d+=`L${r1(p1[0])} ${r1(p1[1])}A${r1(hq)} ${r1(hq)} 0 0 ${sweep} ${r1(p2[0])} ${r1(p2[1])}`;last=h+hq}}"""
assert s.count(old)==1
s=s.replace(old,new)

# köşe noktalarında (yol ortası) kesişme payı 1.5 px; bağlantı uçlarında 4 px
o1="function segX(a,b,c,d){"
n1="function segX(a,b,c,d,m){m=m||[4,4,4,4];"
o2="const La=Math.hypot(r[0],r[1]),Lc=Math.hypot(q[0],q[1]),ea=4/La,ec=4/Lc;\n  if(t<=ea||t>=1-ea||u<=ec||u>=1-ec)return null;return t*La;"
n2="const La=Math.hypot(r[0],r[1]),Lc=Math.hypot(q[0],q[1]);\n  if(t*La<=m[0]||(1-t)*La<=m[1]||u*Lc<=m[2]||(1-u)*Lc<=m[3])return null;return t*La;"
o3="const a=P[s],b=P[s+1],hs=[];"
n3="const a=P[s],b=P[s+1],hs=[],ma=[s===0?4:1.5,s===P.length-2?4:1.5];"
o4="const c=Q[t],d=Q[t+1],x=segX(a,b,c,d);"
n4="const c=Q[t],d=Q[t+1],x=segX(a,b,c,d,[ma[0],ma[1],t===0?4:1.5,t===Q.length-2?4:1.5]);"
for o,n in [(o1,n1),(o2,n2),(o3,n3),(o4,n4)]:
    assert s.count(o)==1,o
    s=s.replace(o,n)
import sys;sys.path.insert(0,SRC+'/patches');import rc_patch,al_patch,tbl_patch,qr_patch,pub_patch,dev_patch,wa_patch,pt_patch,brand_patch,rsz_patch,i18n_patch;s=rc_patch.patch(s);s=al_patch.patch(s);s=tbl_patch.patch(s);s=qr_patch.patch(s,S);s=pub_patch.patch(s);s=dev_patch.patch(s,S);s=wa_patch.patch(s);s=pt_patch.patch(s);s=brand_patch.patch(s,S);s=rsz_patch.patch(s);s=i18n_patch.patch(s,SRC)
assert "const APP_VERSION='1.8.0'" in s
s=s.replace("const APP_VERSION='1.8.0'","const APP_VERSION='"+PK['version']+"'")
os.makedirs(ROOT+'/web',exist_ok=True)
open(ROOT+'/web/workdraw.html','w',encoding='utf-8').write('<meta charset="utf-8">\n'+s)
# masaüstü sürümü: Electron'un yükleyeceği sarmalayıcı sayfa
open(ROOT+'/app/index.html','w',encoding='utf-8').write(open(SRC+'/wrapper-head.html',encoding='utf-8').read()+s)
print('ok',len(s),PK['version'])
