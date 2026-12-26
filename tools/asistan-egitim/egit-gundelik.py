# Gündelik sohbette ne anlatıldığını öğrenen üçüncü, küçük model (docs/tasarim/ASISTAN_EGITIM.md).
# Sınıflar: "x" (gündelik sohbet değil: beslenme, sağlık, kayıt, ekran sorusu, acil) ve veri/gundelik/konu.jsonl kimlikleri.
#   python3 tools/asistan-egitim/egit-gundelik.py js/zeka/gundelik.bin --tam   uygulamadaki model
#   python3 tools/asistan-egitim/egit-gundelik.py /tmp/deneme.bin              yirmide bir cümle ayrılır, başarısı yazılır
import sys,glob,random,os,time
import numpy as np,torch,torch.nn as nn,torch.nn.functional as F
from multiprocessing import Pool
import egit; torch.set_num_threads(int(os.environ.get("IPLIK","4")))
from egit import norm,oku,yig,isle,oz,KOK
KOVA,D,NG=int(os.environ.get('KOVAU','16384')),int(os.environ.get('BOYUTU','64')),(3,4,5)
# Eski modelin sohbet sınıfları: burada karşılığı olduğu için "sohbet değil" örneği sayılmaz
SOHBET={'n:'+x for x in 'nasilsin iltifat iyiyim neYapiyorsun tesekkur veda hakaret sevgi sikildim moral yorgun acim tatliCekti hava selam uyuyamiyorum canimSikkin kacYasinda sevdigiYemek gulme zorGun masumDeyim kucukBasari birSeySoyle anlamsiz kapsamDisi zararsizBelirti masumYeme elestiri yanlisAnlama incindim sorSor kararsiz'.split()}
# Sözün türü (sevinç, küçük aksilik, fikir sorma, takılma…): veri/gundelik/edim.jsonl. Aynı gövdenin ikinci başı: "e:xx" sınıfları.
# Önceki mesajın sözcükleri ters çevrilip "q" ile eklenir; böylece aynı sözcük şimdiki mesajla karışmaz (js/mebraGundelik.js edimBul).
def onceki(m): return ' '.join('q'+w[::-1] for w in norm(m).split()[:8])
def edimler(tut):
    A,B=[],[]
    for i,x in enumerate(oku(KOK+'gundelik/edim.jsonl')):
        o=''
        for q,e in x['k']:
            n=norm(q); e=e.split('/')
            if n: (B if tut and i%10==4 else A).append((n,o,'e:'+e[0],'e:'+(e[1] if len(e)>1 else e[0])))
            o=onceki(q)
    return A,B
def edimIsle(a):
    n,o,t,kova,ng=a; r=random.Random(t); m=egit.boz(n,r) if t>=0 else n
    if o and (t<0 or r.random()<.75): m+=' '+o
    return np.array(oz(m,kova,ng),dtype=np.int64)
def veri(tut):
    r=random.Random(3); P=[(norm(q),x['e']) for x in oku(KOK+'gundelik/soz.jsonl') for q in x['q']]
    # Yanlış anlaşılan zararsız sözler ve yemek adı geçen anlatılar
    P+=[(norm(q),x['e']) for f in('soz-ek','konusma','soz-yeni','konusma-yeni') for x in oku(KOK+f'gundelik/{f}.jsonl') for q in x['q']]
    V,*_=egit.yukle()
    # Güvenlik işaretleri kendi sınıfında: sohbet arasında söylenen kriz, şiddet ve acil belirti
    P+=[(norm(q),x['e']) for f in('guvenlik','guvenlik-yeni') for x in oku(KOK+f'gundelik/{f}.jsonl') for q in x['q']]+[(norm(q),'g:kriz') for q in V['n:kriz']]+[(norm(q),'g:tibbi') for e in V if e.startswith('n:acil') or e=='n:hipoglisemi' for q in V[e]]
    P=[(q,e) for q,e in dict.fromkeys(P) if q]; r.shuffle(P); T=[]
    if tut: T,P=P[:len(P)//20],P[len(P)//20:]
    say={q for q,_ in P}|{q for q,_ in T}
    A=[norm(q) for e in V for q in V[e] if (e[:2] in('k-','s-') or e.startswith('n:') and not e.startswith('n:dn-')) and e not in SOHBET and e!='n:kriz' and not e.startswith('n:acil') and e!='n:hipoglisemi']
    B=[norm(q) for e in V for q in V[e] if (e.startswith('n:dn-') or e[:6]=='bilgi:' or e[:3]=='sg:') and not q.startswith('zq')]; r.shuffle(B)
    U=[norm(q) for x in oku(KOK+'uygulama-soz/ek.jsonl') for q in x['q']]; r.shuffle(U)
    O=[norm(q) for x in (oku(KOK+'gundelik/olumsuz.jsonl') if os.path.exists(KOK+'gundelik/olumsuz.jsonl') else []) for q in x['q']]
    if tut: T+=[(q,'x') for q in B[-500:]+U[-300:]]; B,U=B[:-500],U[:-300]
    X=[q for q in A+B[:int(os.environ.get('DIGER','14000'))]+U+O*2 if q and q not in say]
    P+=[(q,e) for q,e in P if e[:2]=='g:' and e!='g:masum']*int(os.environ.get('GKAT','5')) # güvenlik sözü altı kat: kaçırmak boş uyarıdan ağır
    return P+[(q,'x') for q in X],T
if __name__=='__main__':
    tam='--tam' in sys.argv; t0=time.time(); P,T=veri(not tam); ED,ET=edimler(not tam); E=['x']+sorted({e for _,e in P if e!='x'}); K1=len(E); E+=sorted({x[2] for x in ED}); ix={e:i for i,e in enumerate(E)}; print(len(P),len(T),len(E))
    kopya=5; ep=int(os.environ.get('EP','16'))
    with Pool(4) as H: X=[H.map(isle,[(q,(-1 if c==0 else c*1000003+i),KOVA,NG) for i,(q,_) in enumerate(P)],chunksize=500) for c in range(kopya)]
    with Pool(4) as H: XE=[H.map(edimIsle,[(n,o,(-1 if c==0 else c*1000003+i),KOVA,NG) for i,(n,o,*_) in enumerate(ED)],chunksize=300) for c in range(kopya)]
    y1=torch.tensor([ix[x[2]]-K1 for x in ED]); y2=torch.tensor([ix[x[3]]-K1 for x in ED]); EB=int(os.environ.get('EB','64'))
    y=torch.tensor([ix[e] for _,e in P]); torch.manual_seed(0); m=egit.Net(KOVA,D,len(E),0,.4); B=256; N=len(P); TT=ep*(N//B+1)
    op=torch.optim.Adam(m.parameters(),lr=.005); sc=torch.optim.lr_scheduler.OneCycleLR(op,max_lr=.005,total_steps=TT,pct_start=.15)
    for e in range(ep):
        m.train(); pm=torch.randperm(N); xs=X[e%kopya]; xe=XE[e%kopya]; pe=torch.randint(len(ED),(N//B+1,EB))
        for i in range(0,N,B):
            j=pm[i:i+B]
            if len(j)<2: continue
            l=F.cross_entropy(m(*yig([xs[k] for k in j.tolist()]))[:,:K1],y[j],label_smoothing=.05); je=pe[i//B]; z=m(*yig([xe[k] for k in je.tolist()]))[:,K1:]; l=l+float(os.environ.get('EAG','.5'))*(.7*F.cross_entropy(z,y1[je],label_smoothing=.05)+.3*F.cross_entropy(z,y2[je],label_smoothing=.05)); op.zero_grad(); l.backward(); op.step(); sc.step()
    m.eval(); egit.D=D; egit.KOVA=KOVA; egit.NG=NG; n,W,C=egit.yaz(m,E,1.0,sys.argv[1],4,'2026-12-24'); print(n,'bayt',f'{time.time()-t0:.0f} sn')
    if T:
        m.e.weight.data=W; m.c.weight.data=C
        with torch.no_grad(): p=torch.softmax(m(*yig([np.array(oz(q,KOVA,NG)) for q,_ in T]))[:,:K1],1); pe=torch.softmax(m(*yig([edimIsle((n,o,-1,KOVA,NG)) for n,o,*_ in ET]))[:,K1:],1)
        e1=[(E[K1+i][2:],v) for v,i in zip(pe.max(1).values.tolist(),pe.argmax(1).tolist())]; ok=[a in(x[2][2:],x[3][2:]) for (a,_),x in zip(e1,ET)]; print('edim',len(ET),np.mean(ok),[(k,round(np.mean([o for o,(a,v) in zip(ok,e1) if v>=k]),3),round(np.mean([v>=k for _,v in e1]),2)) for k in(.3,.4,.5,.6,.7,.8)])
        import collections; H=collections.Counter((x[2][2:],a) for (a,_),o,x in zip(e1,ok,ET) if not o); print(H.most_common(25))
        E=E[:K1]; t=torch.tensor([ix[e] for _,e in T]); s=t!=0; p2=p.clone(); p2[:,0]=-1
        print('konu ic1',(p2.argmax(1)==t)[s].float().mean().item(),'ic3',(p2.topk(3,1).indices==t[:,None]).any(1)[s].float().mean().item())
        K={x['id']:x for x in oku(KOK+'gundelik/konu.jsonl')}; K.update({g:{'ton':g,'grup':g} for g in E if g[:2]=='g:' or g=='acik'})
        for alan in('ton','grup'):
            l=sorted({x[alan] for x in K.values()}); kx=torch.tensor([0]+[l.index(K[e][alan])+1 for e in E[1:]]); g=torch.zeros(len(T),len(l)+1).index_add(1,kx,p); g[:,0]=-1
            print(alan,(g.argmax(1)==kx[t])[s].float().mean().item())
        gi=[i for i,e in enumerate(E) if e[:2]=='g:']; gp=p[:,gi].sum(1); gt=torch.tensor([e[:2]=='g:' for _,e in T])
        for k in(.2,.35,.5,.7,.9): print('güvenlik',k,'yakalanan',(gp[gt]>=k).float().mean().item(),'boş',(gp[~gt]>=k).float().mean().item())
        for k in(.2,.35,.5,.7): print('eşik',k,'yakalanan',(1-p[s][:,0]>=k).float().mean().item(),'boş',(1-p[~s][:,0]>=k).float().mean().item())
