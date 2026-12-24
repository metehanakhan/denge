"""önden siluet genişlikleri (boya oran): bacak tek yan genişliği, dış aralık"""
import sys,numpy as np
from PIL import Image
def olc(p):
    a=np.array(Image.open(p).convert('RGBA'))[:,:,3]>128; y=np.where(a.any(1))[0]; t,b=y[0],y[-1]; H=b-t; o=[]
    for h in (.52,.48,.45,.42,.38,.34,.30,.285,.26,.22,.18,.14,.10,.07,.055,.04):
        r=a[int(b-h*H)]; x=np.where(r)[0]; g=np.split(x,np.where(np.diff(x)>1)[0]+1); g=[q for q in g if len(q)>8]; c=(a.any(0).nonzero()[0].mean())
        l=[q for q in g if abs(q.mean()-r.size/2)<.16*H]; o.append((h,[round(len(q)/H,3) for q in l],round((l[-1][-1]-l[0][0])/H,3) if l else None))
    return o
if __name__=='__main__':
    R=[olc(p) for p in sys.argv[1:]]
    for i in range(16): print(R[0][i][0],*[f'{str(r[i][1]):28s}{r[i][2]}' for r in R],sep='  ')
