# Test kopyası: web/workdraw.html + window.__t kancası -> tests/app.html
# Kullanım: python3 tests/make_test_app.py   (önce: python3 src/build.py)
import os,re,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=open(R+'/web/workdraw.html',encoding='utf-8').read()
hook=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hook.js'),encoding='utf-8').read()
k=s.rindex('})();\n</script>')
open(R+'/tests/app.html','w',encoding='utf-8').write(s[:k]+hook+s[k:])
print('tests/app.html hazır')
