"""Mankenin bedeni: MakeHuman CC0 hedeflerinden (kas × kilo × oran karışımı) kurulur, bölge çevreleri hedefe oturtulur, ön ve yan hat
yumuşak eğrilerle çizilir. İnce hâl fit (erkek kaslı, kadın kum saati), orta hâl hafif fit, kilolu hâl yumuşak ve abartısızdır.

beden(cins, {'bki': …, 'sekil': {'karin' | 'gogus' | 'kalca': −1…1}}) → köşeler (cm, tools/manken eksenleri). Saf numpy."""
import os

import numpy as np

import manken as M

G = M.G
MH = os.path.join(M.MANKEN, 'kaynak', 'beden')
_c={}
def t(ad):
    if ad not in _c:
        d=np.loadtxt(os.path.join(MH,ad+'.target'),comments='#',ndmin=2); _c[ad]=(d[:,0].astype(int),d[:,1:4]) if d.size else (np.zeros(0,int),np.zeros((0,3)))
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
KADIN_YUZ={'chin-width-decr':.60,'head-oval':.40,'nose-scale-horiz-decr':.25,'eyebrows-trans-up':.25}
YUZEK={'e':{'mouth-corner-puller':.55,'mouth-laugh-lines-in':.15},'k':{'l-eye-height2-decr':.05,'r-eye-height2-decr':.05,'mouth-corner-puller':.55}}
YON={'e':{'gogus':(1,.75,.8),'bel':(.75,1.75,.35),'karin':(.7,1.9,.3),'kalca':(.8,.7,.8)},
     'k':{'gogus':(1,.7,.7),'bel':(1,1.15,.55),'karin':(1,1.25,.5),'kalca':(1.05,.6,.8)}}
def atletik(b):
    """1 ince ve fit → 0 orta kilo; kesintisiz söner"""
    return float(1-yum(np.array(b,float),21.8,27.0))
def kas_gucu(b):
    """kas hattı: ince 1, orta kilo (BKİ 33) ~0,4, kilolu 0; akıcı"""
    return float(pch(np.array([b],float),[18,21.6,25.5,29.2,32.6,40],[1,1,.72,.42,.0,0])[0])
KASLAR={'e':{'torso-muscle-pectoral-incr':.95,'torso-muscle-dorsi-incr':.55,'torso-vshape-incr':.35,'stomach-tone-incr':1.5,'upperarm-muscle-incr':.75,'upperarm-shoulder-muscle-incr':.60,'lowerarm-muscle-incr':.50,'upperleg-muscle-incr':.75,'lowerleg-muscle-incr':.45},
       'k':{'stomach-tone-incr':1.0,'torso-muscle-dorsi-incr':.12,'upperarm-muscle-incr':.22,'upperarm-shoulder-muscle-incr':.25,'upperleg-muscle-incr':.35,'lowerleg-muscle-incr':.18}}
# şekil kaydırması 1 olunca çevrelerin farkı (cm)
SEKIL={'karin':{'bel':5.5,'karin':7.0},'gogus':{'gogus':7.5,'kol':1.0,'bel':4.0,'karin':2.6},'kalca':{'kalca':10.0,'uyluk':4.5}}  # göğüs ve kalça: küçük resimde bir bakışta ayrılsın
def hedefler(c,bki,ek={},sekil={}):
    # görünüm yumuşak artar, uçta abartı yok: 33 → 29,4, 40 → 32,5
    b=bki if bki<24 else 24+(bki-24)*(.62 if bki<30 else .62*6/(bki-24)+.48*(bki-30)/(bki-24))
    if c=='k': b=float(pch(np.array([bki],float),[16,18,21.5,27,33,40,44],[17.5,18.6,20.3,24.0,28.0,33.4,35.6])[0])  # kadında üç hâl bir bakışta ayrılır
    r={q:G.referans(c,q,b) for q in ('boyun','gogus','bel','karin','kalca','kol','onkol','bilek','uyluk','baldir')}
    y=max(0,b-22)
    if c=='e':
        r['boyun']+=1.6-.12*y; r['gogus']+=3.5-.35*y; r['kol']+=.8-.08*y; r['bel']-=5-.10*y; r['karin']-=4-.15*y; r['uyluk']+=1-.05*y; r['baldir']-=.12*y; r['kalca']-=.15*y
    else:
        r['boyun']-=1.4+.05*y; r['gogus']+=.5-.25*y; r['bel']-=4.0+.45*y; r['karin']-=2.5+.30*y; r['kalca']+=1.5+.1*y; r['uyluk']+=.2; r['kol']-=.8+.12*y; r['baldir']-=.12*y; r['bilek']-=1.2
    k=atletik(b)
    for q,x in (dict(gogus=5,kol=2.8,onkol=1.0,bel=-1.5,karin=-1.5,uyluk=1.8,baldir=1.0,boyun=.6) if c=='e' else dict(gogus=2.6,kol=-1.4,onkol=-1.1,bel=-3.2,karin=-3.4,uyluk=-.4,kalca=-5.5,baldir=-3.3,boyun=-.8)).items(): r[q]+=x*k
    for q,x in ek.items(): r[q]+=x
    for s,D in SEKIL.items():  # aynı kiloda farklı yapı: karın, göğüs, kalça
        for q,x in D.items(): r[q]+=x*sekil.get(s,0)
    return r,b
def bacak_boyu(v,o,yk,yb,yo,kw):
    """kalça ekleminin altı o katına kısalır, kalça–boyun arası o kadar uzar; baş yerinde"""
    d=yk*(1-o); Y=[-5,0,yk*.5,yk,yk+(yb-yk)*.5,yb,yb+60]; D=[0,0,-d*.5,-d,-d*.5,0,0]; f=lambda y:pch(y,Y,D); r=v.copy(); r[:,1]+=f(v[:,1])*(1-kw)+f(np.array([yo]))[0]*kw; return r
def pch(y,Y,D):
    """monoton kübik (PCHIP): tepe noktası taşmaz"""
    i=np.argsort(Y); Y=np.array(Y,float)[i]; D=np.array(D,float)[i]; h=np.diff(Y); e=np.diff(D)/h; m=np.zeros_like(Y); m[0],m[-1]=e[0],e[-1]
    for k in range(1,len(Y)-1):
        if e[k-1]*e[k]>0: w1,w2=2*h[k]+h[k-1],h[k]+2*h[k-1]; m[k]=(w1+w2)/(w1/e[k-1]+w2/e[k])
    y=np.clip(y,Y[0],Y[-1]); k=np.clip(np.searchsorted(Y,y)-1,0,len(h)-1); t=(y-Y[k])/h[k]
    return (1+2*t)*(1-t)**2*D[k]+t*(1-t)**2*h[k]*m[k]+t*t*(3-2*t)*D[k+1]+t*t*(t-1)*h[k]*m[k+1]
def on_hat(p,sec,Y):
    """orta hattın ön eğrisi: ön köşelerden yüksekliğe göre (seyrek yerde ara değer), yumuşak"""
    m=sec&(np.abs(p[:,0])<3.2)&(p[:,2]>np.median(p[sec,2])+3); q=p[m][np.argsort(p[m,1])]; r=[]
    for y in Y:
        d=np.abs(q[:,1]-y); k=np.argsort(d)[:8]; k=k[d[k]<max(3.0,d[k[2]]+.1)]; w=np.exp(-(d[k]/1.6)**2)+1e-6; t=q[k,2]; t0=np.percentile(t,70); w=w*np.exp(-np.clip(t0-t,0,None)/.8); r.append((w*t).sum()/w.sum())
    return np.array(r)
def profil(p,c,b,H,yr,kas_y,boyun_y,Z,kolW,basW,boyW,A,x0,y0):
    f=M.govde(); p=p.copy(); gv=np.zeros(len(p),bool); gv[f.govde_kose]=True; gv&=(kolW<.2)&(basW<.3)
    y=y0; zg=yr['gogus']; yag=float(np.clip((b-22)/9,0,1.2)); fit=atletik(b); P=A.get('profil',{}); X=A.get('sekil',{}); kr=X.get('karin',0)*(.42 if c=='e' else .55)
    Yk=np.arange(kas_y-6,boyun_y+2,1.0); once=on_hat(p,gv,Yk); on=lambda q:float(np.interp(q,Yk,once))
    zc=on(zg)  # göğüs kemiği hizası
    if c=='e':  # göğüs düz ve yayvan; altından göbeğe tek yumuşak yay; tepe göbek hizasında, kemere kadar içeri döner
        ek=P.get('gogus',-.6*yag); K=[(kas_y-4,on(kas_y-4)),(kas_y+.015*H,on(kas_y+.015*H)-.3),(.528*H,zc-1.2+1.4*(yag+kr)),(.565*H,zc-.4+3.3*(yag+kr)),(.607*H,zc-.4+4.4*(yag+kr)),(.650*H,zc-.7+3.0*(yag+kr)),(.697*H,zc-.6+.8*yag),(zg,zc+ek),(zg+.045*H,on(zg+.045*H)-.2*yag),(boyun_y,on(boyun_y))]
    else:       # göbek hafif; bel içeri, alt karın yumuşak
        zu=on(zg-.055*H); K=[(kas_y-4,on(kas_y-4)),(kas_y+.015*H,on(kas_y+.015*H)-.3),(.535*H,zu-1.0+1.8*(yag+kr)),(.570*H,zu-.7+2.9*(yag+kr)),(.605*H,zu-.9+2.6*(yag+kr)),(.640*H,zu-.9+1.3*(yag+kr)),(zg-.055*H,zu),(zg,on(zg)),(boyun_y,on(boyun_y))]
    he=egri(Yk,list(Yk),list(pch(Yk,[k[0] for k in K],[k[1] for k in K])),1.6); d=np.interp(y,Yk,he-once,0,0); of=np.interp(y,Yk,once)
    w=np.clip((p[:,2]-Z)/np.maximum(of-Z,4),0,1)**.8*(1-np.clip(kolW*1.5,0,1))*(1-basW); p[:,2]+=d*w
    # yan hat: erkekte kaburga dar, bel simidi yumuşak dolgun; kadında bel oturur, kalça yuvarlanır
    S=P.get('yan') or ([(.50*H,0),(.545*H,.010*yag),(.592*H,.095*yag+.03*kr),(.645*H,.022*yag),(.695*H,-.035*yag+.030*X.get('gogus',0)),(zg,-.03*yag+.045*X.get('gogus',0)),(zg+.06*H,.02*X.get('gogus',0))] if c=='e' else [(.42*H,0),(.450*H,.012*fit),(.500*H,.018+.030*yag+.050*fit),(.540*H,.012+.012*yag+.030*fit),(.600*H,-.026-.008*yag-.012*fit),(.645*H,-.055-.012*yag-.020*fit),(.695*H,-.022-.015*yag),(zg,-.02*yag),(zg+.05*H,0)])
    gw=(1-np.clip(kolW*1.5,0,1))*(1-basW)
    if c=='e' or P.get('yan'):
        sx=egri(y,[k[0] for k in S],[k[1] for k in S],.012*H)
    else:  # kadında önden yan hat tek yumuşak eğri: en dar yer bel, en geniş yer kalça ekleminin hemen altı
        yk=np.arange(.40*H,.78*H,.5); en=np.array([np.abs(p[gv&(np.abs(p[:,1]-q)<1.8),0]).max() for q in yk]); en=egri(yk,list(yk),list(en),1.0)
        Yh=[.42,.45,.49,.52,.56,.60,.64,.69,.72]; T3=[[.200,.209,.214,.208,.186,.155,.137,.160,.178],[.239,.254,.266,.260,.236,.199,.172,.182,.192],[.268,.286,.300,.294,.269,.229,.199,.204,.210]]
        h=[float(pch(np.array([b],float),[17,20.3,28.0,33.4,37],[T3[0][i]*.97,T3[0][i],T3[1][i],T3[2][i],T3[2][i]*1.05])[0])*H/2*(1+.13*X.get('kalca',0)*(.4,.7,1,.95,.6,.2,0,0,0)[i]+.035*X.get('karin',0)*(0,0,0,.2,.6,1,1,.4,0)[i]) for i in range(9)]
        he=pch(yk,[q*H for q in Yh],h); o_=he/en-1; o_=o_*yum(yk,.405*H,.44*H)*(1-yum(yk,.72*H,.76*H)); sx=np.interp(y,yk,egri(yk,list(yk),list(o_),1.2),0,0)
    p[:,0]+=x0*sx*gw*yum(np.abs(x0),.02*H,.06*H)
    if X.get('gogus') and c=='e':  # dar / geniş göğüs: omuz genişliği de değişir; kol olduğu gibi yana kayar
        om_=.0150*H*X['gogus']; p[:,0]+=np.sign(x0)*om_*np.maximum(np.clip(kolW,0,1),np.clip(np.abs(x0)/(.105*H),0,1)*yum(y,.64*H,.76*H)*(1-basW)*(1-np.clip(boyW,0,1)))
    # dik duruş: baş ve boyun geriye, omuzlar açık
    ge=P.get('dik',3.2 if c=='e' else 2.6); s=ge*yum(y,.66*H,.90*H); om=ge*float(yum(np.array(.815*H),.66*H,.90*H)); kk=np.clip(kolW,0,1); p[:,2]-=s*(1-kk)+om*kk
    return p
def beden(c,A):
    f=M.govde(); bki=A['bki']; T,b=hedefler(c,bki,A.get('ek',{}),A.get('sekil',{}))
    kilo=float(np.interp(b,[19,23,30,38],[.35,.62,.95,1.1] if c=='e' else [.45,.75,1.1,1.3])); kas=float(np.interp(b,[20,26,34],A.get('kas',[.62,.60,.56] if c=='e' else [.55,.5,.46])))+(.36 if c=='e' else .18)*kas_gucu(b)
    v=makro(c,kilo,kas,A.get('oran',.6+(.35*atletik(b) if c=='k' else 0)))
    ekler=dict(A.get('hedef',{}))
    for ad,a in M.YUZ.items(): f._ekle(v,f'ek/{ad}.target',a*((.35 if c=='e' else .5) if '-eye-' in ad else 1)*A.get('yuz',1))
    if c=='k':
        for ad,a in list(M.YUZ_K.items())+list(KADIN_YUZ.items()): f._ekle(v,f'ek/{ad}.target',a*A.get('yuz',1))
        ekle(v,'measure-neck-height-incr',.35*atletik(b)); ekle(v,'buttocks-volume-incr',.22*atletik(b)+.10); ekle(v,'female-young-averagemuscle-averageweight-maxcup-maxfirmness',.10+.16*atletik(b)); ekle(v,'neck-scale-horiz-decr',.45)
    for ad,a in A.get('yuzek',YUZEK[c]).items(): ekle(v,ad,a)
    if c=='k': ekle(v,'measure-shoulder-dist-decr',A.get('omuz',.6+.15*atletik(b)))
    for ad,a in ekler.items(): ekle(v,ad,a)
    ka=atletik(b); kg=kas_gucu(b)
    for ad,a in KASLAR[c].items():
        for q in ([ad] if ad.startswith(('torso','stomach')) else ['l-'+ad,'r-'+ad]): ekle(v,q,a*(kg**2 if 'tone' in ad else kg))
    v=olcekle(v,c); H=G.BOY[c]
    sk,W=M.rig(); J=lambda a:v[np.array(sk['joints'][a])].mean(axis=0)
    K=lambda *on:sum(W[k] for k in W if k.split('.')[0].startswith(on))
    kolW=K('upperarm','lowerarm','wrist','finger','metacarpal'); bacW=K('upperleg','lowerleg','foot','toe'); basW=K('head','jaw','oris','oculi','orbic','levator','special','risor','tempor','tongue','eye'); boyW=K('neck')
    govW=np.clip(1-kolW-bacW-basW-boyW,0,1)+.0
    v=bacak_boyu(v,A.get('bacakboy',.955 if c=='e' else .985+.017*atletik(b)),J(sk['bones']['upperleg01.L']['head'])[1],J('neck____head')[1] if 'neck____head' in sk['joints'] else J(sk['bones']['neck01']['head'])[1],J(sk['bones']['upperarm01.L']['head'])[1],np.clip(kolW,0,1))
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
    dk=.010*max(0,b-23)-(.06*atletik(b) if c=='k' else 0); bk=(.17 if c=='e' else .13)+.015*max(0,b-21)+(.08 if c=='e' else -.09)*atletik(b)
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
                                        ((ka,diz,ay),('upperleg01','upperleg02','lowerleg01','lowerleg02'),[(.0,.55*o['uyluk']),(.28,o['uyluk']),(.62,.75*o['uyluk']+.1*o['baldir']),(1.0,.35*(o['uyluk']+o['baldir'])+dk),(1.32,o['baldir']),(1.62,.7*o['baldir']+.35*bk),(1.82,.4*o['baldir']+.85*bk),(1.97,bk),(2.1,bk)])):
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
    p=uygula(olc); p=profil(p,c,b,H,yr,kas_y,boyun_y,Z,kolW,basW,boyW,A,x0,y0)
    fb,fe=A.get('ayakolcu',(1.06,1.24+.012*max(0,b-22)) if c=='e' else (1.13,1.20+.010*max(0,b-22)))
    for t_,y_ in (('L',1),('R',-1)):
        w=W[f'foot.{t_}']+sum(W[k] for k in W if k.startswith('toe') and k.endswith('.'+t_)); h=p[np.array(sk['joints'][sk['bones'][f'foot.{t_}']['head']])].mean(axis=0); e=p[np.array(sk['joints'][sk['bones'][f'toe2-1.{t_}']['head']])].mean(axis=0)-h; e[1]=0; e/=np.linalg.norm(e); n=np.array([e[2],0,-e[0]]); r=p-h
        p+=((r@e)*(fb-1)*w)[:,None]*e+((r@n)*(fe-1)*w)[:,None]*n
    # baş: boyuna göre büyütme (7,3 baş boyu) ve kiloyla hafif dolgun yüz
    bh=J('head____head') if 'head____head' in sk['joints'] else KM['head'][0]
    s=A.get('bas',1.05); w=np.clip(basW+K('neck03')*.5,0,1)
    p+=(p-KM['head'][0])*((s-1)*w)[:,None]
    fat=.0 if b<23 else (b-23)*A.get('yanak',.035); ekle_o=t('head-fat-incr'); sc=H/16.0
    np.add.at(p,ekle_o[0],ekle_o[1]*sc*min(fat,.55))
    # yüzey: gövde ve bacak kas izleri yumuşar; yüz, el, ayak ayrıntısı kalır
    el=K('wrist','finger','metacarpal'); ay=K('foot','toe'); yw=np.clip(1-basW-el-ay-boyW*.5,0,1)
    gb=t('stomach-navel-in')[0]; gm=p[gb].mean(axis=0); yw=yw*(1-.9*np.exp(-(np.linalg.norm(p-gm,axis=1)/3.2)**2)); cek=np.zeros(len(v)); cek[f.govde_kose]=1
    pz=A.get('puruz',3-3*kg)
    if pz: p=taubin(p,yw*cek*min(1,pz/3+.03),3)
    i,d=t('stomach-navel-in'); g=np.unique(i); d=d*sc
    y_=float(np.clip((b-20)/12,0,1)); np.add.at(p,i,d*A.get('gobek',.55+.35*y_))
    m=p[g].mean(axis=0); q=p[g]-m; p[g]=m+q*np.array([1+.28*y_,1-.12*y_,1.0])
    return olcekle_y(p,c)
def olcekle_y(v,cins):
    f=M.govde(); u=v[f.govde_kose,1].max(); return v*(G.BOY[cins]/u)


def halka(cins, f, v, H, bolge, kasik):
    """Ölçü halkalarının yüksekliği (cm): karın göbek deliği hizası, bel onun üstündeki en ince yer, kalça en geniş yer."""
    y = float(v[np.unique(t('stomach-navel-in')[0]), 1].mean())
    z = float(bolge['karin']['merkez'][2])
    ust = .036 if cins == 'e' else .026  # kadında spor üstün bandı mezuraya değmez
    C = [(G.kesit(f, v, np.array([0, q, 0.]), [0, 1, 0], yakin_nokta=np.array([0, q, z]))['cevre'], q) for q in np.linspace(y + .020 * H, y + ust * H, 5)]
    return {'karin': y - .0075 * H, 'bel': float(min(C)[1]), 'kalca': kasik + .035 * H, 'gobek': y}
