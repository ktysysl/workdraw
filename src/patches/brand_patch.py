import re,base64
def b64(p): return 'data:image/png;base64,'+base64.b64encode(open(p,'rb').read()).decode()
def patch(s,S):
    B=S+'/brand/'
    wm=b64(B+'wm600.png');fav=b64(B+'fav64.png');ab=b64(B+'about256.png')
    def sub1(pat,rep):
        nonlocal s
        n=len(re.findall(pat,s));assert n==1,(pat,n)
        s=re.sub(pat,lambda m:rep,s)
    sub1(r'<link rel="icon" type="image/png" href="data:[^"]*">','<link rel="icon" type="image/png" href="'+fav+'">')
    sub1(r'<img class="wm lt" src="data:[^"]*" alt="WorkDraw">','<img class="wm" src="'+wm+'" alt="WorkDraw">')
    sub1(r'<img class="wm dk" src="data:[^"]*" alt="WorkDraw">','')
    sub1(r'<img class="st-logo lt" src="data:[^"]*" alt="WorkDraw">','<img class="st-logo" src="'+wm+'" alt="WorkDraw">')
    sub1(r'<img class="st-logo dk" src="data:[^"]*" alt="WorkDraw">','')
    sub1(r'<img src="data:image/png;base64,[^"]*" alt="">','<img src="'+ab+'" alt="">')
    o=".brand img.wm{height:15px;width:auto;flex:none;margin:0 6px 0 2px}"
    assert s.count(o)==1;s=s.replace(o,".brand img.wm{height:24px;width:auto;flex:none;margin:0 8px 0 2px}")
    o=".st-brand img.st-logo{width:auto;height:52px;max-width:100%;object-fit:contain;margin-bottom:6px}"
    assert s.count(o)==1;s=s.replace(o,".st-brand img.st-logo{width:auto;height:46px;max-width:100%;object-fit:contain;margin-bottom:6px}")
    return s
