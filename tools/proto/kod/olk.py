"""kadın: önden genişlikler (boya oranı): omuz, göğüs, bel (en dar), kalça (en geniş), uyluk, baldır, üst kol"""
import sys,numpy as np
from PIL import Image
def olk(p):
    a=np.array(Image.open(p).convert('RGBA'))[:,:,3]>128; y=np.where(a.any(1))[0]; b=y[-1]; H=(b-y[0])/1.045; c=a.shape[1]/2
    def orta(h):
        x=np.where(a[int(b-h*H)])[0]; g=[q for q in np.split(x,np.where(np.diff(x)>1)[0]+1) if len(q)>3]; m=min(g,key=lambda q:0 if q[0]<=c<=q[-1] else abs(q.mean()-c)); return g,m
    w=lambda h:len(orta(h)[1])/H
    gv=[(h,w(h)) for h in np.arange(.50,.70,.004)]
    tam=lambda h:(orta(h)[0][-1][-1]-orta(h)[0][0][0])/H
    bel=min(gv,key=lambda t:t[1]); kal=max([(h,w(h)) for h in np.arange(.47,.56,.004)],key=lambda t:t[1]); g=orta(.36)[0]; l=[len(q)/H for q in g if abs(q.mean()-c)<.15*H]; k=[len(q)/H for q in orta(.66)[0]]
    return dict(omuz=round(max(tam(h) for h in np.arange(.74,.82,.01)),3),bel=round(bel[1],3),bel_y=round(bel[0],2),kalca=round(kal[1],3),uyluk=[round(q,3) for q in l],baldir=round(max(len(q)/H for h in np.arange(.18,.25,.01) for q in orta(h)[0]),3),kol=[round(q,3) for q in k])
if __name__=='__main__':
    for p in sys.argv[1:]: print(p,olk(p))
