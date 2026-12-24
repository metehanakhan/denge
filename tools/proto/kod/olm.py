import sys; sys.path.insert(0,'/tmp/yeni'); import sekil as S,numpy as np,json
f=S.M.govde(); sk,W=S.M.rig(); kw=sum(W[k] for k in W if k.split('.')[0].startswith(('upperarm','lowerarm','wrist','finger','metacarpal')))
g=np.zeros(len(kw),bool); g[f.govde_kose]=True
for l in open('/tmp/yeni/hep3.txt'):
    a,c,j=l.strip().split('|')
    if c!='k' or a[2] not in 'iou': continue
    v=S.beden(c,json.loads(j)); H=162; m=g&(kw<.05); w=lambda h:2*np.abs(v[m&(np.abs(v[:,1]-h*H)<1.8)][:,0]).max()
    B=S.G.bolgeler(f,v,c); hs=np.arange(.46,.70,.01); G=[w(h) for h in hs]; i=np.argmin(G[12:])+12
    print(a,'en: bel %.1f (%.2fH) kalça %.1f (%.2fH) göğüs %.1f | çevre'%(G[i],hs[i],max(G[:10]),hs[int(np.argmax(G[:10]))],w(.72)),{q:round(B[q]['cevre'],1) for q in('gogus','bel','kalca','uyluk','baldir','kol')},'bel/kalça %.2f'%(B['bel']['cevre']/B['kalca']['cevre']),'BKİ %.1f'%f.bki(v,c)[0])
