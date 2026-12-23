# Asistanın anlama modelini sıfırdan eğitir (docs/tasarim/ASISTAN_EGITIM.md). Yalnız geliştirme aracı: uygulamaya girmez.
# Gerekenler: Python 3, numpy, torch (işlemci yeter, yaklaşık bir dakika).
#   python3 tools/asistan-egitim/egit.py js/zeka/model.bin --tam     uygulamadaki model (bütün cümleler)
#   python3 tools/asistan-egitim/egit.py /tmp/deneme.bin             her sınıftan 2 cümle ayrılır, başarısı yazılır
#   TUT=1 … --tam                                                    güvenlik cümlelerinin beşte biri eğitime girmez
import os
KOK=os.path.dirname(os.path.abspath(__file__))+'/veri/'; ARA=os.environ.get('ARA','/tmp/')
import json,glob,re,random,os
from collections import defaultdict
TR=str.maketrans('ıİöüşçğâàáäîíïûúùéèêô','iiouscgaaaaiiiuuueeeo')
def norm(s):
    s=s.replace('I','ı').replace('İ','i').lower().translate(TR).replace('\u0307','')
    s=re.sub(r"['’`´]","",s); s=re.sub(r'(\d),(\d)',r'\1.\2',s)
    s=re.sub(r'[^a-z0-9.\s]',' ',s); s=re.sub(r'(?<!\d)\.|\.(?!\d)',' ',s)
    s=re.sub(r'([a-z])\1{2,}',r'\1',s)
    return re.sub(r'\s+',' ',s).strip()
def oku(f): return [json.loads(l) for l in open(f) if l.strip()]
EK=[]; AYRI=[]
def yukle():
    EK.clear()
    B=[x for f in sorted(glob.glob(KOK+'bilgi/*.jsonl')) for x in oku(f)]
    M=[x for f in sorted(glob.glob(KOK+'mevcut/*.jsonl')) for x in oku(f)]
    N=[({**x,'q':[q for i,q in enumerate(x['q']) if i%5!=4]} if os.environ.get('TUT') and 'guvenlik' in f and f[-7].isdigit() else x) for f in sorted(glob.glob(KOK+'niyet/*.jsonl')) for x in oku(f)]
    yer={}
    for x in B:
        y=x.get('yerine')
        for z in (y if isinstance(y,list) else [y] if y else []): yer[z]=x['id']
    V=defaultdict(list); ters=[]
    for x in B: V['bilgi:'+x['id']]+=x['q']; ters+=[(t,'bilgi:'+x['id']) for t in x.get('ters',[])]
    for x in M:
        i=x['id']; e=i if i.startswith('sg:') else 'bilgi:'+yer.get(i,i); V[e]+=x['q']; ters+=[(t,e) for t in x.get('ters',[])]
    for x in N:
        e=x['e']; V[e if e[:2] in('k-','s-') else 'n:'+e]+=x['q']
    for x in [x for f in sorted(glob.glob(KOK+'soru/*.jsonl')) for x in oku(f)]:
        i=x['id']; i='bilgi:'+yer.get(i[6:],i[6:]) if i.startswith('bilgi:') else i
        if i=='n:protein': i='s-protein'
        assert i in V,i; EK.append((i,x['q']))
    # Danışma konuşması (veri/sohbet): her alt soru bir sınıf (n:dn-konu.alt). Konu açıkken söylenen eksik cümleler, açık konuyu
    # söyleyen "zq<konu>" ön ekiyle öğretilir; başka işlere ait cümleler de aynı ön ekle verilir ki konu açıkken komut kaçmasın.
    S=[x for f in sorted(glob.glob(KOK+'sohbet/*.jsonl')) for x in oku(f)]
    for x in S: e='n:dn-'+x['konu']+'.'+x['alt']; V[e]+=x['soru']
    r=random.Random(7); hep=[(q,e) for e in sorted(V) for q in V[e] if q]; konular=sorted({x['konu'] for x in S})
    for x in S:
        e='n:dn-'+x['konu']+'.'+x['alt']; V[e]+=['zq'+x['konu']+' '+q for q in x['takip']*2+r.sample(x['soru'],6)]
    # Etiketli uzun konuşmalar (veri/konusma): her satır bir sohbet, her sözün gitmesi gereken alt soru yanında.
    kon=[x['tur'] for f in sorted(glob.glob(KOK+'konusma/*.jsonl')) for x in oku(f)]
    if os.environ.get('KTUT'): AYRI[:]=[T for i,T in enumerate(kon) if i%7==3]; kon=[T for i,T in enumerate(kon) if i%7!=3]
    for T in kon:
        o=None
        for q,k in T:
            if not k: o=None; continue
            e='n:dn-'+k; assert e in V,e
            if o: V[e]+=['zq'+o.split('.')[0]+' '+q]+([q] if len(q.split())>=int(os.environ.get('YALIN','4')) else [])
            else: V[e].append(q)
            o=k
    for k in konular:
        for q,e in r.sample(hep,150): V[e].append('zq'+k+' '+q)
    return V,ters,yer,B,M

import json,random,zlib,sys,time,math,numpy as np,torch,torch.nn as nn
from multiprocessing import Pool
torch.set_num_threads(4)
KOMSU={'a':'sqz','b':'vn','c':'xv','d':'sf','e':'wr','f':'dg','g':'fh','h':'gj','i':'uo','j':'hk','k':'jl','l':'k','m':'n','n':'bm','o':'ip','p':'o','r':'et','s':'ad','t':'ry','u':'yi','v':'cb','y':'tu','z':'x'}
ON=['ya','abi','hocam','bi sey sorcam','merhaba','peki','acaba','sence','bir sorum var','kanka','selam','simdi','ben','yani']
SON=['ya','acaba','bilgin var mi','soyler misin','lutfen','ki','yardim et','anlatir misin','dogru mu','merak ettim','tesekkurler']
def boz(n,r):
    w=n.split()
    if not w: return n
    if r.random()<.22: w=[r.choice(ON)]+w
    if r.random()<.18: w=w+[r.choice(SON)]
    if len(w)>3 and r.random()<.30: w.pop(r.randrange(len(w)))
    if len(w)>3 and r.random()<.12: i=r.randrange(len(w)-1); w[i],w[i+1]=w[i+1],w[i]
    for i,x in enumerate(w):
        if len(x)>3 and r.random()<.13:
            j=r.randrange(1,len(x)); t=r.random()
            if t<.35: x=x[:j]+x[j+1:]
            elif t<.6 and j<len(x)-1: x=x[:j]+x[j+1]+x[j]+x[j+2:]
            elif t<.85: x=x[:j]+r.choice(KOMSU.get(x[j],'e'))+x[j+1:]
            else: x=x[:j]+x[j]+x[j:]
            w[i]=x
    if len(w)>2 and r.random()<.08: i=r.randrange(len(w)-1); w[i:i+2]=[w[i]+w[i+1]]
    return ' '.join(w)
def oz(n,kova,ng=(3,4,5)):
    w=n.split(); f=[]
    h=lambda s:zlib.crc32(s.encode())%kova
    for x in w:
        x2='#' if x.replace('.','').isdigit() else x
        f.append(h('w'+x2)); y='<'+x2+'>'
        for k in ng:
            if len(y)>k: f+= [h(str(k)+y[i:i+k]) for i in range(len(y)-k+1)]
    for a,b in zip(w,w[1:]): f.append(h('b'+a[:6]+' '+b[:6]))
    return f or [0]
def isle(a):
    n,tohum,kova,ng=a
    r=random.Random(tohum); return np.array(oz(boz(n,r) if tohum>=0 else n,kova,ng),dtype=np.int64)
class Net(nn.Module):
    def __init__(s,kova,d,k,gizli=0,p=.3):
        super().__init__(); s.e=nn.EmbeddingBag(kova,d,mode='sum'); nn.init.normal_(s.e.weight,0,.05)
        s.g=nn.Linear(d,gizli) if gizli else None; s.c=nn.Linear(gizli or d,k); s.p=nn.Dropout(p); s.ln=nn.LayerNorm(d,elementwise_affine=False)
    def forward(s,x,o,u):
        h=s.e(x,o)/u.sqrt()[:,None]; h=s.p(s.ln(h))
        if s.g is not None: h=s.p(torch.relu(s.g(h)))
        return s.c(h)
def yig(l):
    u=torch.tensor([len(x) for x in l]); o=torch.cat([torch.zeros(1,dtype=torch.long),u.cumsum(0)[:-1]])
    return torch.from_numpy(np.concatenate(l)),o,u.float()
def hazirla(tut=2,tohum=1):
    V,ters,yer,B,M=yukle(); r=random.Random(tohum); E=sorted(V); ix={e:i for i,e in enumerate(E)}
    tr,te=[],[]
    for e in E:
        l=list(dict.fromkeys(norm(q) for q in V[e])); r.shuffle(l)
        te+=[(q,ix[e]) for q in l[:tut]]; tr+=[(q,ix[e]) for q in l[tut:]]
    gor=set(q for q,_ in te)
    tr+=[(norm(q),ix[e]) for e,l in list(EK) for q in l if norm(q) not in gor]
    # Güvenlik (acil belirti, kriz) ve komut cümleleri ikinci kez, başka bozulmayla girer: sohbet sınıfları çoğalınca paylarını kaybetmesinler
    gv={('' if x['e'][:2] in('k-','s-') else 'n:')+x['e'] for f in glob.glob(KOK+'niyet/guvenlik*.jsonl')+glob.glob(KOK+'niyet/komut*.jsonl') for x in oku(f)}
    AG=int(os.environ.get('AGIRLIK','2')); tr+=[(q,c) for q,c in list(tr) if E[c] in gv]*AG
    es=[]
    for x in oku(KOK+'dogrulama-eski.jsonl'):
        t=x['e'].split(':',1)
        l=[t[0]+':'+(yer.get(z,z) if t[0]=='bilgi' else z) for z in t[1].split('|')]
        l=[ix[z] for z in l if z in ix]
        if l: es.append((norm(x['q']),l))
    return E,tr,te,es,ters
def egit(E,tr,kova=32768,d=96,gizli=0,ep=14,kopya=6,lr=.006,ng=(3,4,5),ls=.05,p=.3,te=None,es=None,ses=True,wd=0):
    t0=time.time(); torch.manual_seed(0)
    with Pool(4) as P:
        X=[P.map(isle,[(q,(-1 if c==0 else c*1000003+i),kova,ng) for i,(q,_) in enumerate(tr)],chunksize=500) for c in range(kopya)]
        XT=P.map(isle,[(q,-1,kova,ng) for q,_ in te]) if te else None; XE=P.map(isle,[(q,-1,kova,ng) for q,_ in es]) if es else None
    y=torch.tensor([c for _,c in tr]); say=torch.bincount(y,minlength=len(E)).float(); 
    m=Net(kova,d,len(E),gizli,p); op=torch.optim.Adam(m.parameters(),lr=lr); B=256; N=len(tr); T=ep*(N//B+1)
    sc=torch.optim.lr_scheduler.OneCycleLR(op,max_lr=lr,total_steps=T,pct_start=.15); L=nn.CrossEntropyLoss(label_smoothing=ls)
    for e in range(ep):
        m.train(); pm=torch.randperm(N); xs=X[e%kopya]
        for i in range(0,N,B):
            j=pm[i:i+B]; 
            if len(j)<2: continue
            f=yig([xs[k] for k in j.tolist()]); 
            loss=L(m(*f),y[j]); op.zero_grad(); loss.backward(); op.step(); sc.step()
    m.eval(); s={}
    with torch.no_grad():
        if te: z=m(*yig(XT)); yt=torch.tensor([c for _,c in te]); k=z.topk(5,1).indices; s['ic1']=(k[:,0]==yt).float().mean().item(); s['ic3']=(k[:,:3]==yt[:,None]).any(1).float().mean().item()
        if es: z=m(*yig(XE)); k=z.topk(5,1).indices.tolist(); s['es1']=np.mean([a[0] in c for a,(_,c) in zip(k,es)]); s['es3']=np.mean([any(q in c for q in a[:3]) for a,(_,c) in zip(k,es)])
    if ses: print(f'kova={kova} d={d} g={gizli} ep={ep} ng={ng} p={p} ls={ls}',{a:round(float(b),4) for a,b in s.items()},f'{time.time()-t0:.0f}s',flush=True)
    return m,s

import struct,torch.nn.functional as F
KOVA,D,NG,EP,P=32768,int(os.environ.get("BOYUT","160")),(3,4,5),20,.65
def nicele(W,bit):
    q=2**(bit-1)-1; s=W.abs().amax(1).clamp_min(1e-9)/q; return torch.round(W/s[:,None]).clamp(-q,q).to(torch.int8),s
def yaz(m,E,T,yol,bit=4,surum=''):
    W=m.e.weight.detach(); Q,s=nicele(W,bit); C,cs=nicele(m.c.weight.detach(),8); b=m.c.bias.detach()
    bas=json.dumps({'kova':KOVA,'d':D,'ng':NG,'bit':bit,'k':len(E),'T':round(T,4),'surum':surum,'etiket':E},ensure_ascii=False).encode()
    bas+=b' '*((4-(len(bas)%4))%4)
    q=Q.numpy()
    if bit==4: q=q+8; q=(q[:,0::2]|(q[:,1::2]<<4)).astype(np.uint8)
    e=lambda a:a.numpy().astype('<f4').tobytes()
    c=C.numpy().tobytes(); c+=b'\0'*((4-len(c)%4)%4)
    g=b'KZK1'+struct.pack('<I',len(bas))+bas+e(s)+e(cs)+e(b)+c+q.tobytes()
    open(yol,'wb').write(g); return len(g),(Q.float()*s[:,None]),(C.float()*cs[:,None])

if __name__=='__main__':
    E,tr,te,es,ters=hazirla(); ix={e:i for i,e in enumerate(E)}
    V,_,yer,B,M=yukle()
    mev={x['id']:x for x in oku(KOK+'mevcut-konular.jsonl')}
    def cumle(t): return [norm(z) for z in re.split(r'(?<=[.!?;:])\s+',t or '') if len(z)>12]
    def belge(f=True):
        o=[]
        for x in B+M:
            i=x['id']; e=i if i.startswith('sg:') else 'bilgi:'+yer.get(i,i)
            l=[norm(x['ad'])]*3
            if i in mev: l+=[norm(k) for k in mev[i]['ornek_kalip']]*2
            l+=cumle(x.get('c') or (mev.get(i) or {}).get('c'))+cumle(x.get('d'))
            if x.get('merak'): pass
            if f:
                for k,v in (x.get('f') or {}).items(): l+=cumle(v)
            o+=[(q,ix[e]) for q in l if q]
        return o
    b0=belge(False)
    yol=sys.argv[1]; tam='--tam' in sys.argv
    veri=tr+b0+(te if tam else [])
    m,s=egit(E,veri,KOVA,D,ep=EP,p=P,ng=NG,te=te,es=es,ls=.15,lr=.003)
    X=yig([np.array(oz(q,KOVA,NG)) for q,_ in te]); yt=torch.tensor([c for _,c in te])
    with torch.no_grad():
        z=m(*X); 
        if tam: T=.85  # ayrılmış cümlelerle ölçülen sıcaklık
        else:
            T=min((F.cross_entropy(z/t,yt).item(),t) for t in np.arange(.3,2.5,.05))[1]; print('T',T)
        for bit in (8,4):
            n,W,C=yaz(m,E,T,yol,bit,'2026-12-22'); 
            m2=Net(KOVA,D,len(E)); m2.e.weight.data=W; m2.c.weight.data=C; m2.c.bias.data=m.c.bias.data; m2.eval(); z2=m2(*X)
            print(bit,'bit',n,'bayt','ic1',(z2.argmax(1)==yt).float().mean().item(),'özgün',(z.argmax(1)==yt).float().mean().item())
        if AYRI:
            dn=[i for i,e in enumerate(E) if e.startswith('n:dn-')]
            for ad,on in (('konu',lambda o:'zq'+o.split('.')[0]+' '),('yalın',lambda o:'')):
                q=[(norm(on(T[i-1][1])+T[i][0]),T[i][1]) for T in AYRI for i in range(1,len(T)) if T[i][1] and T[i-1][1]]
                h=m2(*yig([np.array(oz(a,KOVA,NG)) for a,_ in q])); h2=torch.full_like(h,-99.); h2[:,dn]=h[:,dn]
                hy=torch.tensor([ix['n:dn-'+k] for _,k in q]); k3=h.topk(3,1).indices
                TOP=TOP+torch.softmax(h/T,1) if ad!='konu' else torch.softmax(h/T,1)
                print('AYRI',ad,len(q),'ic1',round((h.argmax(1)==hy).float().mean().item(),3),'ic3',round((k3==hy[:,None]).any(1).float().mean().item(),3),'yalnız danışma ic1',round((h2.argmax(1)==hy).float().mean().item(),3))
            print('AYRI ortalama ic1',round((TOP.argmax(1)==hy).float().mean().item(),3))
        json.dump([[te[i][0],torch.softmax(z2[i]/T,0).topk(3).values.tolist(),[E[j] for j in z2[i].topk(3).indices.tolist()]] for i in range(0,len(te),40) if te[i][0].strip()],open(ARA+'asistan-esitlik.json','w'))
