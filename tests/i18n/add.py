# Sözlüğe satır ekler: stdin'den "türkçe<TAB>english[<TAB>bağlam]" satırları okur; varsa atlar/uyarır
import sys,os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','src','i18n','en.tsv')
cur=open(P,encoding='utf-8').read();have={}
for l in cur.split('\n'):
    if l and not l.startswith('#'):
        a=l.split('\t');have[(a[0],a[2] if len(a)>2 else '')]=a[1]
new=[]
for l in sys.stdin.read().split('\n'):
    if not l.strip():continue
    a=l.split('\t')
    if len(a)<2:print('BAD',l[:50]);continue
    k=(a[0],a[2] if len(a)>2 else '')
    if k in have:
        if have[k]!=a[1]:print('VAR',a[0][:40],'|',have[k][:30],'|',a[1][:30])
        continue
    have[k]=a[1];new.append(l)
if new:
    if not cur.endswith('\n'):cur+='\n'
    open(P,'w',encoding='utf-8').write(cur+'\n'.join(new)+'\n')
print('eklendi',len(new))
