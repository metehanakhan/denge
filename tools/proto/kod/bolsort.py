"""Erkek: bol antrenman şortu. Kumaş kalçadan aşağı düz iner, belde lastik büzgüsü, paçada hafif kat ve yan yırtmaç."""
import sys
sys.path.insert(0,'/tmp/yeni')
import numpy as np, bpy, giysi as G, kiyafet2 as Z
from kiyafet import yum,duzle
def bol(b,gv,R,paca=.322,genis=.021,band=.024,ustpay=-.055,egim=.012,serit=.0020):
    H=b['H']/100; kz=b['kasik_sabit']/100; zu=b['bolge']['karin']['merkez'][1]/100+ustpay*H; za=paca*H; ego=egim*H
    ka=[np.array(G.bl(np.array(b['kemik'][f'upperleg01.{t}'][0]))) for t in 'LR']; di=[np.array(G.bl(np.array(b['kemik'][f'lowerleg01.{t}'][0]))) for t in 'LR']; yo=ka[0][1]
    ust_z=lambda P:zu+ego*np.clip((P[:,1]-yo)/(.075*H),-1.5,1.2)
    def bacak(P):
        x=np.zeros((len(P),3))
        for A,D,y in zip(ka,di,(1,-1)):
            t=np.clip((P[:,2]-A[2])/(D[2]-A[2]),0,1.1); m=P[:,0]*y>=0; x[m]=(A+t[:,None]*(D-A))[m]
        return x
    def aci(P,ex): return np.arctan2(P[:,1]-ex[:,1]-.006,(P[:,0]-ex[:,0])*np.where(P[:,0]>=0,1,-1))
    def alanlar(P,k):
        ex=bacak(P); r=np.hypot(P[:,0]-ex[:,0],P[:,1]-ex[:,1]); arc=r*np.abs(aci(P,ex))
        yirt=np.clip(1-arc/(.014*H),0,1)*.030*H  # yan yırtmaç: ters V
        alt_=P[:,2]-za-yirt; return {'kenar':np.minimum(ust_z(P)-P[:,2],alt_),'panel':np.where(P[:,2]<ust_z(P)-band*H,serit*H-np.abs(r*aci(P,ex)+.0135*H),-1.),'bant':P[:,2]-(ust_z(P)-band*H),'etek':alt_}
    def sis(Q,P,N,E,kn):
        w=np.exp(-((P[:,2]-kz-.015*H)/(.060*H))**2)*np.exp(-(P[:,0]/(.065*H))**2)*yum(-N[:,1],-.2,.4); Q=duzle(Q,E,w,70,.6)
        w=np.exp(-((P[:,2]-kz-.045*H)/(.060*H))**2)*np.exp(-(P[:,0]/(.055*H))**2)*yum(N[:,1],-.2,.4); Q=duzle(Q,E,w,60,.6)
        Q=Q+N*(.0035*yum(ust_z(P)-band*H-P[:,2],0,.03*H))[:,None]
        # düz iniş: her yönde kumaş, üstündeki en dolgun yerden aşağı sarkar
        ex=bacak(Q); d=Q-ex; d[:,2]=0; r=np.maximum(np.linalg.norm(d,axis=1),1e-6); n=d/r[:,None]; te=aci(Q,ex); s=np.clip((kz+.055*H-Q[:,2])/(kz+.055*H-za),0,1.05)
        nt,nz=40,44; ti=((te+np.pi)/(2*np.pi)*nt).astype(int)%nt; zs=np.linspace(zu,za-.02,nz); zi=np.clip(np.searchsorted(-zs,-Q[:,2]),0,nz-1)
        T=np.full((nz,nt),np.nan); 
        for i in range(nz):
            for j in range(nt):
                m=(zi==i)&(ti==j)
                if m.any(): T[i,j]=r[m].mean()
        for j in range(nt):
            g=~np.isnan(T[:,j]); T[:,j]=np.interp(np.arange(nz),np.where(g)[0],T[g,j]) if g.any() else .09
        ic=np.clip(-np.cos((np.arange(nt)+.5)/nt*2*np.pi-np.pi),0,1)  # iç bacak yönü
        M=T.copy(); dz=zs[0]-zs[1]
        for i in range(1,nz):
            if zs[i]<kz+.055*H: M[i]=np.maximum(T[i],M[i-1]-dz*(.10+.9*ic))
        for _ in range(3): M=(np.roll(M,1,1)+2*M+np.roll(M,-1,1))/4
        for _ in range(2): M[1:-1]=(M[:-2]+2*M[1:-1]+M[2:])/4
        fz=np.clip((zu-Q[:,2])/dz,0,nz-1.001); ft=((te+np.pi)/(2*np.pi)*nt-.5)%nt; a0=fz.astype(int); b0=ft.astype(int)%nt; u=fz-a0; v=ft-np.floor(ft); b1=(b0+1)%nt; a1=np.minimum(a0+1,nz-1)
        rt=(M[a0,b0]*(1-v)+M[a0,b1]*v)*(1-u)+(M[a1,b0]*(1-v)+M[a1,b1]*v)*u
        icv=np.clip(-n[:,0]*np.where(Q[:,0]>=0,1,-1),0,1); st=yum(s,0,.25)
        rn=np.maximum(r,rt)*st+r*(1-st)+genis*H*s**.8*(1-.55*icv)
        rn=rn+.016*H*icv*np.exp(-((Q[:,2]-kz+.012*H)/(.022*H))**2)  # ağ: iki paça ortada birleşir
        # kumaş katları: paçaya doğru büyüyen, belden büzgüyle başlayan
        fa=.0068*np.sin(te*4+.6+3.5*s)+.0050*np.sin(te*7-1.1-5*s); rn=rn+fa*s**1.15*(1-.5*icv)
        Q=ex+n*rn[:,None]*1.0; Q[:,2]=P[:,2]+(N[:,2]*.003)
        bz=np.sin(np.arctan2(P[:,1]-yo,P[:,0])*46)*.0013*np.exp(-np.clip(ust_z(P)-band*H-P[:,2],0,None)/(.030*H))*(P[:,2]<ust_z(P)-band*H); Q=Q+N*bz[:,None]
        Q=duzle(Q,E,(~kn)*yum(ust_z(P)-band*H-P[:,2],.004,.03),4,.5)
        return Q
    m0=gv.modifiers['alt']; l0=m0.levels; m0.levels=2; bpy.context.view_layer.update()
    try: o=Z.kur('sort',b,gv,alanlar,Z.malzeme('sort',*R),.0032,lambda P,k:(P[:,2]>za-.035)&(P[:,2]<zu+.03+abs(ego)*1.5)&(k<.35),sis)
    finally: m0.levels=l0; bpy.context.view_layer.update()
    s=o.modifiers.new('k','SOLIDIFY'); s.thickness=.0022; s.offset=-1; o.modifiers['a'].render_levels=1
    return o
