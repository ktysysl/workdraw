# Test kopyası: web/workdraw.html + window.__t kancası -> tests/app.html
# Kullanım: python3 tests/make_test_app.py   (önce: python3 src/build.py)
import os,re,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=open(R+'/web/workdraw.html',encoding='utf-8').read()
hook=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hook.js'),encoding='utf-8').read()
k=s.rindex('})();\n</script>')
# testler Türkçe metinlere bakar: varsayılan dil Türkçe (WD_LANG=en ile İngilizce)
lang=os.environ.get('WD_LANG','tr')
pre="<script>try{localStorage.setItem('wd.lang','"+lang+"')}catch(e){}</script>\n"
s=s[:k]+hook+s[k:]
i=s.index('\n<script>')
out=os.environ.get('WD_OUTFILE','app.html')
open(R+'/tests/'+out,'w',encoding='utf-8').write(s[:i]+'\n'+pre+s[i:])
print('tests/'+out+' hazır')
