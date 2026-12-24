import sys,os
sys.path.insert(0,'/home/claude/denge/tools/manken'); sys.path.insert(0,'/home/claude/denge/tools/giyim')
import numpy as np, geometri as G
import manken as M
MH='/tmp/mh/'
_c={}
def t(ad):
    if ad not in _c:
        d=np.loadtxt(MH+ad+'.target',comments='#',ndmin=2); _c[ad]=(d[:,0].astype(int),d[:,1:4]) if d.size else (np.zeros(0,int),np.zeros((0,3)))
    return _c[ad]
def ekle(v,ad,a):
    if a:
        i,d=t(ad); np.add.at(v,i,d*a)
def makro(cins,kilo,kas,oran):
    g=G.CINS[cins]; f=M.govde(); v=f.v0.copy()
    for e in ('caucasian','african','asian'): f._ekle(v,f'{e}-{g}-young.target',{'caucasian':.7,'african':.15,'asian':.15}[e])
    ks={'minmuscle':max(0,1-2*kas),'maxmuscle':max(0,2*kas-1)}; ks['averagemuscle']=1-sum(ks.values())
    ws={'minweight':max(0,1-2*kilo),'maxweight':max(0,2*kilo-1)}; ws['averageweight']=1-sum(ws.values())
    for a,x in ks.items():
        for b,y in ws.items():
            ekle(v,f'universal-{g}-young-{a}-{b}',x*y); ekle(v,f'{g}-young-{a}-{b}-idealproportions',x*y*oran)
    return v
def olcekle(v,cins):
    f=M.govde(); z=v[f.eklem_kose['joint-ground']].mean(axis=0)[1]; u=v[f.govde_kose,1].max(); v=v.copy(); v[:,1]-=z; return v*(G.BOY[cins]/(u-z))
if __name__=='__main__':
    f=M.govde()
    for c in 'ek':
        for kas in (.4,.5,.65,.8):
            print(c,kas,[(k,round(f.bki(olcekle(makro(c,k,kas,.6),c),c)[0],1)) for k in (0,.25,.5,.75,1,1.25)])
    for c in 'ek':
      for k in (.5,.75,1):
        v=olcekle(makro(c,k,.6,.6),c); b=G.bolgeler(f,v,c); B=f.bki(v,c)[0]
        print(c,k,round(B,1),{q:(round(x['cevre']),round(G.referans(c,q,B))) for q,x in b.items()})
        J=lambda a:f.eklem(v,a); hh=v[f.govde_kose,1].max(); 

# ---------- yeni beden: makro + düzgün yağ profili ----------
def yum(t,a,b):
    x=np.clip((t-a)/(b-a),0,1); return x*x*(3-2*x)
def egri(y,Y,D,sig):
    """kontrol noktaları → yumuşak eğri (parçalı doğrusal + gauss)"""
    i=np.argsort(Y); Y=np.array(Y)[i]; D=np.array(D)[i]; g=np.arange(Y[0]-40,Y[-1]+40,.5); e=np.interp(g,Y,D)
    n=int(sig*4/.5); k=np.exp(-(np.arange(-n,n+1)*.5/sig)**2/2); e=np.convolve(np.pad(e,n,mode='edge'),k/k.sum(),'valid'); return np.interp(y,g,e)
_kn=None
def kenarlar():
    global _kn
    if _kn is None:
        E=set()
        for f in M.govde().govde_yuz:
            for a,b in zip(f,f[1:]+f[:1]): E.add((min(a,b),max(a,b)))
        _kn=np.array(sorted(E))
    return _kn
def taubin(v,w,tur,l=.55,m=-.57):
    E=kenarlar(); n=len(v); der=np.maximum(np.bincount(E.ravel(),minlength=n),1).astype(float)[:,None]; v=v.copy()
    for i in range(tur*2):
        s=np.zeros_like(v); np.add.at(s,E[:,0],v[E[:,1]]); np.add.at(s,E[:,1],v[E[:,0]])
        v+=(s/der-v)*(w*(l if i%2==0 else m))[:,None]
    return v
# yağ yönü: (yan, ön, arka) — bölge çevresi hedefe otururken büyüme hangi yöne gitsin
YON={'e':{'gogus':(1,.75,.8),'bel':(.75,1.75,.35),'karin':(.7,1.9,.3),'kalca':(.8,.7,.8)},
     'k':{'gogus':(1,.7,.7),'bel':(1,1.15,.55),'karin':(1,1.25,.5),'kalca':(1.05,.6,.8)}}
def hedefler(c,bki,ek):
    # kilo büyüdükçe görünüm yumuşak artar: uçta abartı yok
    b=bki if bki<27 else 27+(bki-27)*.78
    r={q:G.referans(c,q,b) for q in ('boyun','gogus','bel','karin','kalca','kol','onkol','bilek','uyluk','baldir')}
    if c=='e':
        r['boyun']+=2; r['gogus']+=4-.15*(b-20); r['kol']+=.8; r['bel']-=5-.12*(b-20); r['karin']-=4-.1*(b-20); r['uyluk']+=1; r['baldir']-=.3*max(0,b-24)*.5; r['kalca']+=0
    else:
        r['boyun']-=1.2; r['gogus']+=1; r['bel']-=2.5; r['karin']-=1.5; r['kalca']+=1; r['uyluk']-=.5; r['kol']-=.6; r['baldir']-=.12*max(0,b-24); r['bilek']-=1.2
    for q,x in ek.items(): r[q]+=x
    return r,b
def beden(c,A):
    f=M.govde(); bki=A['bki']; T,b=hedefler(c,bki,A.get('ek',{}))
    kilo=float(np.interp(b,[19,23,30,38],[.35,.65,1.05,1.2] if c=='e' else [.45,.8,1.2,1.35])); kas=float(np.interp(b,[20,26,34],A.get('kas',[.62,.58,.5])))
    v=makro(c,kilo,kas,A.get('oran',.6))
    ekler=dict(A.get('hedef',{}))
    for ad,a in M.YUZ.items(): f._ekle(v,f'ek/{ad}.target',a*((.35 if c=='e' else .5) if '-eye-' in ad else 1)*A.get('yuz',1))
    if c=='k':
        for ad,a in M.YUZ_K.items(): f._ekle(v,f'ek/{ad}.target',a*A.get('yuz',1))
    if c=='k': ekle(v,'measure-shoulder-dist-decr',A.get('omuz',.6))
    for ad,a in ekler.items(): ekle(v,ad,a)
    v=olcekle(v,c); H=G.BOY[c]
    sk,W=M.rig(); J=lambda a:v[np.array(sk['joints'][a])].mean(axis=0)
    K=lambda *on:sum(W[k] for k in W if k.split('.')[0].startswith(on))
    kolW=K('upperarm','lowerarm','wrist','finger','metacarpal'); bacW=K('upperleg','lowerleg','foot','toe'); basW=K('head','jaw','oris','oculi','orbic','levator','special','risor','tempor','tongue','eye'); boyW=K('neck')
    govW=np.clip(1-kolW-bacW-basW-boyW,0,1)+.0
    # gövde alanı kalçanın yanına ve uyluk başına da uzansın (kalça hacmi)
    pel=f.eklem(v,'joint-pelvis')
    KM={ad:(J(b_['head']),J(b_['tail'])) for ad,b_ in sk['bones'].items()}
    olc={q:0.0 for q in T}  # büyüme (oran)
    B0=G.bolgeler(f,v,c)
    yr={q:B0[q]['merkez'][1] for q in('boyun','gogus','bel','karin','kalca')}; zm={q:B0[q]['merkez'][2] for q in yr}
    # sırt ve ön ekseni: büyüme merkezi
    kas_y=G.kasik_y(f,v,H); boyun_y=f.eklem(v,'joint-neck')[1]
    zc=lambda y:egri(y,[yr['kalca'],yr['karin'],yr['bel'],yr['gogus'],boyun_y],[zm['kalca'],zm['karin'],zm['bel'],zm['gogus'],zm['boyun']],3)
    x0,y0,z0=v[:,0].copy(),v[:,1].copy(),v[:,2].copy(); Z=zc(y0)
    ust=yr['gogus']+.075*H
    def uygula(o):
        p=v.copy()
        a=[]
        for i in range(3):
            Y=[kas_y-.10*H,kas_y-.01*H,yr['kalca'],yr['karin'],yr['bel'],yr['gogus'],ust,boyun_y]
            kal,kar,bel,gog=[o[q]*YON[c][q][i] for q in('kalca','karin','bel','gogus')]
            alt=(.45,.10,.75)[i]*kal  # kasık önü düz kalır
            D=[0,alt,kal,kar,bel,gog,gog*.45,0]
            a.append(egri(y0,Y,D,.022*H))
        on=yum(z0-Z,-3,3)  # 0 arka, 1 ön
        d=np.zeros_like(v); d[:,0]=x0*a[0]; d[:,2]=(z0-Z)*(a[1]*on+a[2]*(1-on))
        gw=np.clip(govW+bacW*yum(y0,kas_y-.10*H,kas_y+.02*H),0,1)
        p+=d*gw[:,None]
        # uzuvlar: kemik eksenine göre yarıçap; oran kemik boyunca kesintisiz
        for t in 'LR':
            o_,di,bi=KM[f'upperarm01.{t}'][0],KM[f'lowerarm01.{t}'][0],KM[f'wrist.{t}'][0]
            ka,diz,ay=KM[f'upperleg01.{t}'][0],KM[f'lowerleg01.{t}'][0],KM[f'foot.{t}'][0]
            for (P0,P1,P2),wad,anah in (((o_,di,bi),('upperarm01','upperarm02','lowerarm01','lowerarm02'),[(-.05,.45*o['kol']),(.45,o['kol']),(.95,(o['kol']+o['onkol'])/2*.8),(1.25,o['onkol']),(1.9,o['bilek']),(2.05,o['bilek']*.5)]),
                                        ((ka,diz,ay),('upperleg01','upperleg02','lowerleg01','lowerleg02'),[(.0,.55*o['uyluk']),(.28,o['uyluk']),(.62,.75*o['uyluk']+.1*o['baldir']),(1.0,.35*(o['uyluk']+o['baldir'])),(1.3,o['baldir']),(1.65,.6*o['baldir']),(1.95,.35*o['baldir'])])):
                w=sum(W[f'{k}.{t}'] for k in wad)
                if P0 is ka: w=w*(1-yum(y0,kas_y-.10*H,kas_y+.02*H))
                q=v; e1,e2=P1-P0,P2-P1; t1=np.clip(((q-P0)@e1)/(e1@e1),-.2,1); t2=np.clip(((q-P1)@e2)/(e2@e2),0,1.1); s=np.where(t2>0,1+t2,t1)
                m=P0+np.clip(t1,-.2,1)[:,None]*e1+np.clip(t2,0,1.1)[:,None]*e2*(t2>0)[:,None]
                r=np.interp(s,np.arange(-.3,2.2,.02),egri(np.arange(-.3,2.2,.02)*30,[x[0]*30 for x in anah],[x[1] for x in anah],2.5))
                p+=(q-m)*(r*w)[:,None]
            bw=boyW*yum(y0,boyun_y-2,boyun_y+3); m=np.c_[0*y0,y0,np.interp(y0,[boyun_y,f.eklem(v,'joint-head')[1]],[zm['boyun'],zm['boyun']])]
            if t=='L': p+=(v-m)*np.array([1,0,1])*(o['boyun']*bw)[:,None]
        return p
    BO=list(T); son=None
    for tur in range(7):
        p=uygula(olc); B=G.bolgeler(f,p,c,BO)
        fr=max(abs(B[q]['cevre']/T[q]-1) for q in BO)
        if fr<.012: break
        for q in BO: olc[q]=float(np.clip(olc[q]+(T[q]/B[q]['cevre']-1)*(1.0 if q not in('bel','karin','gogus','kalca') else .95),-.25,.9))
    p=uygula(olc)
    if A.get('dok'): print({k:round(x,2) for k,x in olc.items()},'hedef',{k:round(x) for k,x in T.items()})
    # baş: boyuna göre büyütme (7,3 baş boyu) ve kiloyla hafif dolgun yüz
    bh=J('head____head') if 'head____head' in sk['joints'] else KM['head'][0]
    s=A.get('bas',1.05); w=np.clip(basW+K('neck03')*.5,0,1)
    p+=(p-KM['head'][0])*((s-1)*w)[:,None]
    fat=.0 if b<23 else (b-23)*A.get('yanak',.035); ekle_o=t('head-fat-incr'); sc=H/16.0
    np.add.at(p,ekle_o[0],ekle_o[1]*sc*min(fat,.55))
    # yüzey: gövde ve bacak kas izleri yumuşar; yüz, el, ayak ayrıntısı kalır
    el=K('wrist','finger','metacarpal'); ay=K('foot','toe'); yw=np.clip(1-basW-el-ay-boyW*.5,0,1)
    cek=np.zeros(len(v)); cek[f.govde_kose]=1
    if A.get('puruz',3): p=taubin(p,yw*cek,A.get('puruz',3))
    return olcekle_y(p,c)
def olcekle_y(v,cins):
    f=M.govde(); u=v[f.govde_kose,1].max(); return v*(G.BOY[cins]/u)
