# Uygulama sorusunun hangi ekrana, hangi ayrıntıya ait olduğunu öğrenen ikinci, küçük model (docs/tasarim/ASISTAN_EGITIM.md).
# Sınıflar: "x" (uygulama sorusu değil), konu kimliği, konu#ayrıntı sırası. Kaynak: veri/uygulama + veri/uygulama-soz.
#   python3 tools/asistan-egitim/egit-uygulama.py js/zeka/uygulama.bin --tam   uygulamadaki model
#   python3 tools/asistan-egitim/egit-uygulama.py /tmp/deneme.bin             her birimden bir cümle ayrılır, başarısı yazılır
import sys,json,glob,random,os,time
import numpy as np,torch,torch.nn as nn,torch.nn.functional as F
from multiprocessing import Pool
import egit; torch.set_num_threads(int(os.environ.get("IPLIK","4")))
from egit import norm,oku,yig,isle,oz,KOK
KOVA,D,NG=int(os.environ.get('KOVAU','12288')),int(os.environ.get('BOYUTU','64')),(3,4,5)
DISI={'n:rehber'+x for x in('Ayar','Foto','Hareket','Hatirlatma','Ogun','Su','Tarti','Yedek')}|{'n:gizlilik','n:internetsizNasil','n:yardim','k-ac'}
def veri(tut):
    r=random.Random(3); K=[x for f in sorted(glob.glob(KOK+'uygulama/*.jsonl')) for x in oku(f)]
    S={x['id']:x for f in sorted(glob.glob(KOK+'uygulama-soz/*.jsonl')) if 'olumsuz' not in f and not f.endswith('/ek.jsonl') for x in oku(f)}
    P=[]; T=[]
    for x in K:
        s=S.get(x['id'],{}); g=[q for t in('nerede','nedir','nasil','yok') for q in s.get(t,[])]; r.shuffle(g)
        if tut: T+=[(norm(q),x['id']) for q in g[:2]]; g=g[2:]
        P+=[(norm(q),x['id']) for q in g+x.get('soz',[])+[x['ad']]]
        for i,a in enumerate(x.get('ayrinti') or []):
            l=list((s.get('a',[])+[[]]*99)[i]); e=f"{x['id']}#{i}"
            if tut and len(l)>2: T.append((norm(l[0]),e)); l=l[1:]
            P+=[(norm(q),e) for q in l]+[(norm(x['ad']+' '+k),e) for k in a['k']]
    Y=[(norm(q),x['e']) for x in oku(KOK+'uygulama-soz/ek.jsonl') for q in x['q']] # sonradan eklenen söyleyişler: e = konu ya da konu#ayrıntı sırası
    if tut: r.shuffle(Y); T+=Y[:1600]; Y=Y[1600:]
    P+=Y
    V,*_=egit.yukle(); say=set(q for q,_ in P)
    A=[norm(q) for e in V for q in V[e] if e not in DISI and (e[:2] in('k-','s-') or e.startswith('n:') and not e.startswith('n:dn-'))]
    B=[norm(q) for e in V for q in V[e] if (e.startswith('n:dn-') or e[:6]=='bilgi:' or e[:3]=='sg:') and not q.startswith('zq')]; r.shuffle(B)
    O=[norm(x['q']) for x in oku(KOK+'uygulama-soz/olumsuz.jsonl')]; r.shuffle(O)
    G=[norm(q) for f in('soz','soz-ek','konusma') for x in oku(KOK+f'gundelik/{f}.jsonl') for q in x['q']]; r.shuffle(G); G=G[:int(os.environ.get('SOHBETN','3000'))] # gündelik sohbet: ekran sorusu değil
    if tut: T+=[(q,'x') for q in O[:300]+B[-400:]]; O=O[300:]; B=B[:-400]
    X=[q for q in A+B[:int(os.environ.get('DIGER','12000'))]+G+O*2 if q and q not in say]
    return P+[(q,'x') for q in X],T
if __name__=='__main__':
    tam='--tam' in sys.argv; t0=time.time(); P,T=veri(not tam); E=['x']+sorted({e for _,e in P if e!='x'}); ix={e:i for i,e in enumerate(E)}
    konu=sorted({e.split('#')[0] for e in E}); kx=torch.tensor([konu.index(e.split('#')[0]) for e in E]); print(len(P),len(T),len(E),len(konu))
    kopya=5; ep=int(os.environ.get('EP','16'))
    with Pool(4) as H: X=[H.map(isle,[(q,(-1 if c==0 else c*1000003+i),KOVA,NG) for i,(q,_) in enumerate(P)],chunksize=500) for c in range(kopya)]
    y=torch.tensor([ix[e] for _,e in P]); torch.manual_seed(int(os.environ.get('TOHUM','0'))); m=egit.Net(KOVA,D,len(E),0,float(os.environ.get('DUS','.25'))); B=256; N=len(P); TT=ep*(N//B+1)
    op=torch.optim.Adam(m.parameters(),lr=.005); sc=torch.optim.lr_scheduler.OneCycleLR(op,max_lr=.005,total_steps=TT,pct_start=.15)
    def konuKayip(z,t): # konu olasılığı: birimlerinin toplamı
        p=torch.log_softmax(z,1); g=torch.full((z.shape[0],len(konu)),-1e9); g=torch.zeros(z.shape[0],len(konu)).index_add(1,kx,p.exp()).clamp_min(1e-9).log(); return F.nll_loss(g,kx[t])
    for e in range(ep):
        m.train(); pm=torch.randperm(N); xs=X[e%kopya]
        for i in range(0,N,B):
            j=pm[i:i+B]
            if len(j)<2: continue
            z=m(*yig([xs[k] for k in j.tolist()])); l=F.cross_entropy(z,y[j],label_smoothing=float(os.environ.get('YUM','.05')))+konuKayip(z,y[j]); op.zero_grad(); l.backward(); op.step(); sc.step()
    m.eval()
    egit.D=D; egit.KOVA=KOVA; egit.NG=NG; n,W,C=egit.yaz(m,E,1.0,sys.argv[1],4,'2026-12-23'); print(n,'bayt',f'{time.time()-t0:.0f} sn')
    if T:
        m.e.weight.data=W; m.c.weight.data=C
        with torch.no_grad(): p=torch.softmax(m(*yig([np.array(oz(q,KOVA,NG)) for q,_ in T])),1); g=torch.zeros(len(T),len(konu)).index_add(1,kx,p)
        ky=torch.tensor([konu.index(e.split('#')[0]) for _,e in T]); u=torch.tensor([e!='x' for _,e in T]); xi=konu.index('x'); g2=g.clone(); g2[:,xi]=-1
        print('konu ic1',(g2.argmax(1)==ky)[u].float().mean().item(),'ic3',(g2.topk(3,1).indices==ky[:,None]).any(1)[u].float().mean().item(),'birim ic1',(p[:,1:].argmax(1)+1==torch.tensor([ix[e] for _,e in T]))[u].float().mean().item())
        for t in(.2,.3,.5,.7): print('eşik',t,'yakalanan',(1-g[u][:,xi]>=t).float().mean().item(),'boş',(1-g[~u][:,xi]>=t).float().mean().item())
