"""Ölçü modelinin sahnesi ve spor kıyafeti: ten, göz, ışık; erkekte bol antrenman şortu (üst çıplak), kadında V sırtlı spor üst ve yüksek
belli şort. Kıyafet gövdeden çıkan kabuktur; kenarı işaretli uzaklıkla malzemede düz kesilir, biye, bant ve dikiş aynı uzaklıktan boyanır.

giydir(b, gv, tur): 'spor' (olağan) · 'kisa' (bacağa oturan kısa antrenman şortu; uyluk ve kalça ölçüsü)."""
import math

import bmesh
import bpy
import numpy as np

import beden as S
import giysi as G
from beden import pch

GEO = S.G


def yum(t,a,b):
    x=np.clip((t-a)/(b-a),0,1); return x*x*(3-2*x)
def dizi(bm):
    bm.verts.ensure_lookup_table(); bm.verts.index_update(); return np.array([v.co for v in bm.verts]),np.array([v.normal for v in bm.verts]),np.array([(e.verts[0].index,e.verts[1].index) for e in bm.edges])
def duzle(P,E,w,tur,l=.6):
    n=len(P); der=np.maximum(np.bincount(E.ravel(),minlength=n),1)[:,None]
    for _ in range(tur):
        s=np.zeros_like(P); np.add.at(s,E[:,0],P[E[:,1]]); np.add.at(s,E[:,1],P[E[:,0]]); P=P+(s/der-P)*(w*l)[:,None]
    return P
def malzeme(ad,renk,panel,biye,bant,etek,puruz=.78):
    m=G.kumas(ad,renk,'orme'); N,L=m.node_tree.nodes,m.node_tree.links
    bs=next(n for n in N if n.type=='BSDF_PRINCIPLED'); out=next(n for n in N if n.type=='OUTPUT_MATERIAL')
    bs.inputs['Roughness'].default_value=puruz; bs.inputs['Specular IOR Level'].default_value=.25; bs.inputs['Sheen Weight'].default_value=0  # kadife parlaması yok: yandan bakışta kasık kıvrımını griye boyuyordu
    def at(a): n=N.new('ShaderNodeAttribute'); n.attribute_name=a; return n.outputs['Fac']
    def ara(s,a,b):  # s>a..b arası yumuşak 0→1
        n=N.new('ShaderNodeMapRange'); n.interpolation_type='SMOOTHSTEP'; n.inputs['From Min'].default_value=a; n.inputs['From Max'].default_value=b; L.new(s,n.inputs['Value']); return n.outputs['Result']
    def carp(a,b): n=N.new('ShaderNodeMath'); n.operation='MULTIPLY'; L.new(a,n.inputs[0]); L.new(b,n.inputs[1]); return n.outputs[0]
    def ters(a): n=N.new('ShaderNodeMath'); n.operation='SUBTRACT'; n.inputs[0].default_value=1; L.new(a,n.inputs[1]); return n.outputs[0]
    e=[bs.inputs['Base Color'].links[0].from_socket]
    def boya(f,c,guc=1.0):
        mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs['B'].default_value=(*G.dog(c),1); L.new(e[0],mx.inputs['A'])
        if guc<1: k=N.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=guc; L.new(f,k.inputs[0]); f=k.outputs[0]
        L.new(f,mx.inputs['Factor']); e[0]=mx.outputs['Result']
    kn,pn,bn,et=at('kenar'),at('panel'),at('bant'),at('etek')
    seri=lambda s,o,h,y=.0009: carp(ara(s,o-h-y,o-h),ters(ara(s,o+h,o+h+y)))
    boya(ara(pn,-.0006,.0006),panel); boya(seri(pn,0,.0021),biye); boya(seri(pn,-.0062,.0006),'#0C1020',.45)
    boya(seri(et,.017,.0007),'#0C1020',.55); boya(seri(et,.0205,.0007),'#0C1020',.4)
    boya(ara(bn,-.0006,.0006),bant); boya(seri(bn,0,.0010),'#0C1020',.6); boya(seri(bn,.0035,.0006),biye,.55)
    boya(ters(ara(kn,.0035,.0050)),etek,.9)
    L.new(e[0],bs.inputs['Base Color'])
    kes=N.new('ShaderNodeMath'); kes.operation='GREATER_THAN'; kes.inputs[1].default_value=0; L.new(kn,kes.inputs[0])
    tr=N.new('ShaderNodeBsdfTransparent'); ms=N.new('ShaderNodeMixShader'); L.new(kes.outputs[0],ms.inputs[0]); L.new(tr.outputs[0],ms.inputs[1]); L.new(bs.outputs[0],ms.inputs[2]); L.new(ms.outputs[0],out.inputs['Surface'])
    return m
def kur(ad,b,gv,alanlar,mat,pay,sec,sis,ince=True):
    """ince: kenar, biye ve dikiş uzaklıkları iki kez bölünmüş ağda yeniden hesaplanır (yakın çekimde kenar tırtıklı durmaz)."""
    bm=G.kabuk(gv); lay=bm.verts.layers.float['kol']; P,_,_=dizi(bm); k=np.array([v[lay] for v in bm.verts]); g=sec(P,k)
    bmesh.ops.delete(bm,geom=[v for v,x in zip(list(bm.verts),g) if not x],context='VERTS'); bm.normal_update()
    P,N,E=dizi(bm); k=np.array([v[lay] for v in bm.verts]); D=alanlar(P,k); kn=np.array([v.is_boundary for v in bm.verts])
    Q=sis(P+N*pay,P,N,E,kn); Q=duzle(Q,E,np.where(kn,0,1.0),2,.5)
    if 'bant' in D: Q=Q+N*(.0016*yum(D['bant'],-.0005,.004)*yum(D['kenar'],0,.004))[:,None]  # bant kumaştan bir parmak izi kadar kabarık
    for v,q in zip(bm.verts,Q): v.co=q
    o=G._nesnele(bm,ad,mat)
    for a,d in {**{'panel':np.full(len(P),-1.),'bant':np.full(len(P),-1.),'etek':np.full(len(P),1.)},**D}.items():
        x=o.data.attributes.new(a,'FLOAT','POINT'); x.data.foreach_set('value',np.asarray(d,np.float32))
    s=o.modifiers.new('a','SUBSURF'); s.levels=1; s.render_levels=2; o.data.shade_smooth()
    if ince:
        s.levels=2; bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.remove(s); o.data=me; P=np.array([v.co for v in me.vertices])
        for a,d in alanlar(P,None).items(): me.attributes[a].data.foreach_set('value',np.asarray(d,np.float32))
        me.update()
    return o
def alt(b,gv,R,uzun=.10,bol=0.0,ustpay=-.045,egim=0.0,band=.030,pen=.026):
    H=b['H']/100; kz=b['kasik']/100; zu=b['bolge']['karin']['merkez'][1]/100+ustpay*H; za=kz-uzun*H; ego=egim*H
    ka=[np.array(G.bl(np.array(b['kemik'][f'upperleg01.{t}'][0]))) for t in 'LR']; di=[np.array(G.bl(np.array(b['kemik'][f'lowerleg01.{t}'][0]))) for t in 'LR']; yo=ka[0][1]
    ust_z=lambda P:zu+ego*np.clip((P[:,1]-yo)/(.075*H),-1.5,1.2)
    def bacak(P):
        x=np.zeros((len(P),3)); 
        for A,D,y in zip(ka,di,(1,-1)):
            t=np.clip((P[:,2]-A[2])/(D[2]-A[2]),0,1); m=P[:,0]*y>=0; x[m]=(A+t[:,None]*(D-A))[m]
        return x
    def alanlar(P,k):
        ex=bacak(P); r=np.hypot(P[:,0]-ex[:,0],P[:,1]-ex[:,1]); a=np.arctan2(P[:,1]-ex[:,1]-.010,(P[:,0]-ex[:,0])*np.sign(P[:,0])); arc=r*np.abs(a)
        gen=(pen*(.75+.55*np.clip((zu-P[:,2])/(zu-za),0,1)))*H
        kn=np.minimum(ust_z(P)-P[:,2],P[:,2]-za); return {'kenar':kn,'panel':gen-arc,'bant':P[:,2]-(ust_z(P)-band*H),'etek':P[:,2]-za}
    def sis(Q,P,N,E,kn):
        w=np.exp(-((P[:,2]-kz-.015*H)/(.055*H))**2)*np.exp(-(P[:,0]/(.060*H))**2)*yum(-N[:,1],-.2,.4); Q=duzle(Q,E,w,55,.6)
        w=np.exp(-((P[:,2]-kz-.045*H)/(.055*H))**2)*np.exp(-(P[:,0]/(.05*H))**2)*yum(N[:,1],-.2,.4); Q=duzle(Q,E,w,34,.6)
        ex=bacak(Q); r=Q-ex; r[:,2]=0; rr=np.maximum(np.linalg.norm(r,axis=1),1e-6); r/=rr[:,None]; y=np.sign(Q[:,0]); s=yum(kz+.05*H-Q[:,2],0,kz+.05*H-za); ic=np.clip(r[:,0]*y+.85,0,1); te=np.arctan2(r[:,1],r[:,0]*y)
        if bol:
            Q=Q+r*(bol*s*ic)[:,None]; w=yum(kz+.10*H-Q[:,2],0,.06*H)*(~kn); Q=duzle(Q,E,w,14,.5)
            kat=np.sin(te*5+.8+9*(Q[:,2]-za)/H)+.6*np.sin(te*8-1.2-14*(Q[:,2]-za)/H); Q=Q+r*(.0020*kat*s*ic)[:,None]  # dökümlü kumaşın yumuşak katları
        else:
            kat=np.sin((Q[:,2]-kz)/H*150+te*2.2); Q=Q+r*(.0007*kat*np.exp(-((Q[:,2]-kz+.005*H)/(.030*H))**2)*yum(-r[:,1],0,.5))[:,None]
        return Q
    return kur('sort',b,gv,alanlar,malzeme('sort',*R),.0030,lambda P,k:(P[:,2]>za-.03)&(P[:,2]<zu+.03+abs(ego)*1.5)&(k<.35),sis)
def ust(b,gv,R,cins='k',band=.026):
    H=b['H']/100; B=b['bolge']; zg=B['gogus']['merkez'][1]/100; xo,yo,zo=np.array(G.bl(np.array(b['kemik']['upperarm01.L'][0])))
    askI=.046*H; askO=min(.082*H,xo-.020*H); zk=zg+.056*H; za=zg-.062*H; zi=zg+.022*H; zt=zo+.035*H; yg=float(np.mean([v.co.y for v in gv.data.vertices if abs(v.co.z-zg)<.03 and abs(v.co.x)<.10*H]))
    W=max(abs(v.co.x) for v in gv.data.vertices if abs(v.co.z-zg)<.02 and gv.data.attributes['kol'].data[v.index].value<.1)
    def egri(z,Y,D,sg):
        g=np.arange(Y[0],Y[-1],.001); e=np.interp(g,Y,D); n=int(sg*3/.001); k=np.exp(-(np.arange(-n,n+1)*.001/sg)**2/2); return np.interp(z,g,np.convolve(np.pad(e,n,mode='edge'),k/k.sum(),'valid'))
    def alan(P,k):
        x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]; on=yum(-(y-yo),-.02,.03)
        # yaka: önde yumuşak oval, arkada kürek kemiklerinin arasında yüksek (Y sırt)
        u=np.clip(x/askI,0,3); onde=((zk+(zt-zk)*np.clip(u,0,1.6)**2.9)-z)*.62
        xi=pch(z,[zg+.045*H,zg+.066*H,zg+.082*H,zg+.102*H,zg+.125*H],[-.03*H,-.001*H,.016*H,.035*H,askI]); d1=onde*on+(x-xi)*(1-on)
        t=np.clip((z-zi)/(zo-zi),0,1.3); xs=askO+(xo+.03*H-askO)*(1-np.minimum(t,1))**2.6
        xb=egri(z,[zi-.02*H,zi,zi+.010*H,zg+.044*H,zg+.066*H,zg+.088*H,zg+.108*H,zg+.16*H],[xo+.05*H,xo+.03*H,.088*H,.064*H,.054*H,.064*H,askO,askO],.008)
        xs=xs*on+xb*(1-on)
        d2=np.where(z>zi,xs-x,1.0); d2=np.where(z<zi+.012*H,np.maximum(d2,0.03*(zi+.012*H-z)/(.012*H)),d2); return np.minimum(np.minimum(d1,d2),z-za)
    def alanlar(P,k):
        t=np.clip((P[:,2]-za)/(zi+.05*H-za),0,1.4); xs=W*(.64+.17*t+.10*t*t-.05*np.sin(t*3.1))
        return {'kenar':alan(P,k),'panel':(np.abs(P[:,0])-xs)*.75,'bant':za+band*H-P[:,2]}
    def sis(Q,P,N,E,kn):
        w=np.exp(-((P[:,2]-zg)/(.075*H))**2)*yum(-N[:,1],-.3,.3)*(~kn); w=w*yum(alan(P,None),.004,.05); Q=duzle(Q,E,w,46,.6); Q=Q+N*(.0035*yum(N[:,1],.1,.6)*yum(P[:,2],zg+.03*H,zg+.07*H))[:,None]; return Q
    return kur('ust',b,gv,alanlar,malzeme('ust',*R),.0045,lambda P,k:(P[:,2]>za-.03)&(P[:,2]<zt+.05)&(k<.62),sis)
#        kumaş     panel     biye      bant      kenar
RENK={'e':('#212D50','#DDE4F6','#DDE4F6','#18213C','#18213C'),
      'k':('#5A2A50','#80446F','#F2BCC8','#4A2042','#A8688F')}

def ip(b,o,renk='#E6EBF8'):
    """bel bağcığı: önde iki kısa uç"""
    from mathutils.bvhtree import BVHTree
    me=o.data; a=np.zeros(len(me.vertices),np.float32); me.attributes['bant'].data.foreach_get('value',a); P=np.array([v.co for v in me.vertices]); q=P[(np.abs(P[:,0])<.02)&(np.abs(a)<.012)&(P[:,1]<np.median(P[:,1]))]
    if not len(q): return
    z=q[:,2].mean(); m=G.duz('ip',renk,.7)
    for y,L in ((1,.055),(-1,.047)):
        X=[(y*(.004+.010*t+.006*math.sin(t*2.6)),0,z+.004-L*t) for t in np.linspace(0,1,9)]
        Q=G.yuzeye(o,X,pay=.0022); 
        if len(Q)>4: G.egri('ip',Q,.0021,m); bpy.ops.mesh.primitive_uv_sphere_add(radius=.0036,location=Q[-1]); bpy.context.active_object.data.materials.append(m)


def bol(b,gv,R,paca=.322,genis=.021,band=.024,ustpay=-.055,egim=.012,serit=.0020):
    H=b['H']/100; kz=b['kasik']/100; zu=b['bolge']['karin']['merkez'][1]/100+ustpay*H; za=paca*H; ego=egim*H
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
    try: o=kur('sort',b,gv,alanlar,malzeme('sort',*R),.0032,lambda P,k:(P[:,2]>za-.035)&(P[:,2]<zu+.03+abs(ego)*1.5)&(k<.35),sis,ince=False)
    finally: m0.levels=l0; bpy.context.view_layer.update()
    s=o.modifiers.new('k','SOLIDIFY'); s.thickness=.0022; s.offset=-1; o.modifiers['a'].render_levels=1
    return o


def kabart(b,gv,guc,zg,zgb):
    if guc<=0: return
    H=b['H']/100; bpy.context.view_layer.objects.active=gv; m=gv.modifiers['alt']; m.levels=2; bpy.ops.object.select_all(action='DESELECT'); gv.select_set(True); bpy.ops.object.modifier_apply(modifier='alt')
    me=gv.data; n=len(me.vertices); P=np.empty(n*3); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); N=np.empty(n*3); me.vertex_normals.foreach_get('vector',N); N=N.reshape(-1,3); kol=np.empty(n,np.float32); me.attributes['kol'].data.foreach_get('value',kol)
    e=b['cins']=='e'; u=np.abs(P[:,0])/H; z=P[:,2]/H; g=zg/H; gb=zgb/H; go=np.clip(1-kol*2.2,0,1); on=yum(-N[:,1],.05,.55)*go; ar=yum(N[:,1],.05,.55)*go; h=np.zeros(n); k=guc; k2=guc**1.6
    gs=lambda d,s:np.exp(-(d/s)**2)
    if e:
        # göğüs kası: yayvan levha, alt kenarı belirgin, köprücüğe doğru erir
        alt=g-.020+.030*np.clip((u-.020)/.075,0,1.3)**2; h+=on*k*.0062*yum(z-alt,-.002,.012)*(1-yum(z,g+.035,g+.075))*yum(u,.003,.014)*(1-yum(u,.090,.112))
        h-=on*k*.0022*gs(z-alt+.004,.006)*yum(u,.012,.03)*(1-yum(u,.085,.10))
        ks=g+.098+.10*np.clip(u-.02,0,.1); h+=on*k**.7*.0030*gs(z-ks,.0055)*yum(u,.008,.02)*(1-yum(u,.085,.11))
        a=k2
        for i,q in enumerate((.012,.045,.076)): h-=on*a*.0021*gs(z-(gb+q+.10*u),.0042)*(1-yum(u,.030,.043))*yum(u,.002,.008)
        h-=on*k*.0030*gs(u,.0045)*yum(z,gb-.03,gb+.01)*(1-yum(z,g-.03,g+.05)*.55)
        ls=.044+.004*np.sin((z-gb)*30); h-=on*k*.0030*gs(u-ls,.0060)*yum(z,gb-.045,gb-.005)*(1-yum(z,g-.045,g-.022))
        v=gb-.012-(.088-u)*1.05; h-=on*k*.0026*gs((z-v)*.7,.0050)*yum(u,.045,.058)*(1-yum(u,.082,.095))
        for i in range(3): h-=yum(-N[:,1],-.35,.25)*go*k2*.0018*gs(z-(g-.045-.022*i+.55*(u-.085)),.0045)*yum(u,.066,.076)*(1-yum(u,.090,.102))
        h-=ar*k*.0040*gs(u,.0075)*yum(z,gb-.02,gb+.03)*(1-yum(z,g+.07,g+.12)); h+=ar*k*.0030*gs(z-(g+.020-.25*u),.028)*yum(u,.025,.045)*(1-yum(u,.08,.10))
    else:
        h-=on*k*.0016*gs(u,.0050)*yum(z,gb-.02,gb+.01)*(1-yum(z,g-.06,g-.03)); ls=.042; h-=on*k*.0018*gs(u-ls,.0075)*yum(z,gb-.04,gb)*(1-yum(z,g-.06,g-.03))
    for t in 'LR':  # kol ve bacak: kemik eksenine göre
        y=1 if t=='L' else -1; q=lambda ad:np.array([b['kemik'][f'{ad}.{t}'][0][0],-b['kemik'][f'{ad}.{t}'][0][2],b['kemik'][f'{ad}.{t}'][0][1]])/100
        A,B=q('upperarm01'),q('lowerarm01'); d=B-A; L2=d@d; s=(P-A)@d/L2; r=P-A-s[:,None]*d; rn=r/np.maximum(np.linalg.norm(r,axis=1),1e-6)[:,None]; m=(kol>.3)*(P[:,0]*y>0); f=-rn[:,1]; di=rn[:,0]*y; o=.55 if not e else 1
        h+=m*o*k*(.0045*gs(s-.62,.17)*yum(f,.1,.8)-.0032*gs(s-(.44-.10*f),.045)*yum(di,-.1,.7)+.0030*gs(s-.20,.15)*yum(di,.2,.9)+.0034*gs(s-.50,.18)*yum(-f,.2,.9))
        A,B,C=q('upperleg01'),q('lowerleg01'),q('foot'); w=np.zeros(n,np.float32); me.attributes['bacak'].data.foreach_get('value',w); m=(w>.4)*(P[:,0]*y>0); d=B-A; s=(P-A)@d/(d@d); r=P-A-s[:,None]*d; rn=r/np.maximum(np.linalg.norm(r,axis=1),1e-6)[:,None]; f=-rn[:,1]; ici=-rn[:,0]*y
        h+=m*o*k*(.0045*gs(s-.80,.085)*gs(ici-.55,.40)*yum(f,.2,.7)+.0032*gs(s-.70,.12)*gs(ici+.60,.40)*yum(f,.2,.7)-.0024*gs(ici-.12,.14)*yum(f,.5,.9)*gs(s-.80,.10)+.0022*gs(s-1.0,.035)*yum(f,.75,.98))
        d=C-B; s=(P-B)@d/(d@d); r=P-B-s[:,None]*d; rn=r/np.maximum(np.linalg.norm(r,axis=1),1e-6)[:,None]; ici=-rn[:,0]*y; ark=rn[:,1]; h+=m*o*k*(.0030*gs(s-.28,.12)*yum(ark,.2,.8)*(1+.3*ici)-.0020*gs(s-.50,.07)*yum(ark,.4,.9))
    P+=N*h[:,None]; me.vertices.foreach_set('co',P.ravel()); me.update(); me.shade_smooth()


def tensil(gv,nesneler,b):
    """Giysinin altında kalan ten: kenardan uzakta silinir, kenara yakında içe çekilir (yumuşatılan kumaştan ten çıkmaz)."""
    from mathutils.bvhtree import BVHTree
    bm=bmesh.new(); bm.from_mesh(gv.data); bm.normal_update(); kol=bm.verts.layers.float['kol']; sil=set()
    for o in nesneler:
        a=np.zeros(len(o.data.vertices),np.float32); o.data.attributes['kenar'].data.foreach_get('value',a)
        me=o.data; t=BVHTree.FromPolygons([v.co for v in me.vertices],[p.vertices for p in me.polygons]); F=np.array([min(a[i] for i in p.vertices) for p in me.polygons])
        for v in bm.verts:
            if v[kol]>.75: continue
            q,n,i,u=t.find_nearest(v.co)
            if q is None or u>.05: continue
            c=n.dot(v.normal)
            if abs(c)<.2: continue
            if c<0: n=-n  # yüz yönü ne olursa olsun dışarı bakan yön
            if abs(v.co.x)<.05 and F[i]>.01 and v.co.z<b['kasik']/100+.06: v.co.x+=(1 if v.co.x>0 else -1)*.022*min(1,F[i]/.03)
            if F[i]>.002:
                s=(v.co-q).dot(n); h=-.0035-.013*min(1,max(0,F[i]-.006)/.035)
                if s>h: v.co+=n*(h-s)
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if all(v in sil for v in f.verts)],context='FACES')
    bm.to_mesh(gv.data); bm.free(); gv.data.update()


def isik(kenar=.10,kenar2=.13,ana=.80,dolgu=1.7):
    """Döner model ve şekil resimleri: yumuşak ön ışık, zayıf kenar ışığı (arkadaki güçlü ışık göğse vurunca ten beyaza kaçıyordu)."""
    for o,k in (('kenar',kenar),('kenar2',kenar2),('ana',ana),('dolgu',dolgu)): bpy.data.lights[o].energy*=k
    bpy.data.lights['ana'].size=1.7
def ten(b):
    """giysi.ten üstüne: hafif ton dalgası, erkekte belli belirsiz sakal gölgesi"""
    m=G.ten(b); N,L=m.node_tree.nodes,m.node_tree.links; bs=next(n for n in N if n.type=='BSDF_PRINCIPLED'); e=bs.inputs['Base Color'].links[0].from_socket
    bs.inputs['Roughness'].default_value=.56; bs.inputs['Subsurface Weight'].default_value=.24; tk=N.new('ShaderNodeTexCoord')
    def kat(e,f,c):
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs['B'].default_value=(*G.dog(c),1); L.new(e,x.inputs['A']); L.new(f,x.inputs['Factor']); return x.outputs['Result']
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=7; n.inputs['Detail'].default_value=5; L.new(tk.outputs['Object'],n.inputs['Vector']); r=N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.45; r.inputs['From Max'].default_value=.8; r.inputs['To Max'].default_value=.22; L.new(n.outputs['Fac'],r.inputs['Value']); e=kat(e,r.outputs['Result'],'#B8694F')
    if b['cins']=='e':
        a=b['agiz']; mp=N.new('ShaderNodeMapping'); mp.vector_type='TEXTURE'; mp.inputs['Location'].default_value=(a[0],a[1]+.045,a[2]-.012); mp.inputs['Scale'].default_value=(.074,.085,.050); L.new(tk.outputs['Object'],mp.inputs['Vector'])
        g=N.new('ShaderNodeVectorMath'); g.operation='LENGTH'; L.new(mp.outputs['Vector'],g.inputs[0]); r=N.new('ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; r.inputs['From Min'].default_value=.70; r.inputs['From Max'].default_value=1.12; r.inputs['To Min'].default_value=.24; r.inputs['To Max'].default_value=0; L.new(g.outputs['Value'],r.inputs['Value'])
        # dudak dışarıda kalsın
        mp2=N.new('ShaderNodeMapping'); mp2.vector_type='TEXTURE'; mp2.inputs['Location'].default_value=tuple(a); mp2.inputs['Scale'].default_value=(.030,.04,.0115); L.new(tk.outputs['Object'],mp2.inputs['Vector']); g2=N.new('ShaderNodeVectorMath'); g2.operation='LENGTH'; L.new(mp2.outputs['Vector'],g2.inputs[0]); r2=N.new('ShaderNodeMapRange'); r2.interpolation_type='SMOOTHSTEP'; r2.inputs['From Min'].default_value=.8; r2.inputs['From Max'].default_value=1.3; L.new(g2.outputs['Value'],r2.inputs['Value'])
        k=N.new('ShaderNodeMath'); k.operation='MULTIPLY'; L.new(r.outputs['Result'],k.inputs[0]); L.new(r2.outputs['Result'],k.inputs[1]); e=kat(e,k.outputs[0],'#5A4236')
    L.new(e,bs.inputs['Base Color']); return m
def goz():
    """Bakış doğrudan karşıya, göz akı parlamaz."""
    for o in bpy.data.objects:
        if o.name.startswith(('goziris','gozbebek')): o.scale=(o.scale.x*1.08,o.scale.y,o.scale.z*1.08); o.location.z+=.0021 if o.name.startswith('goziris') else .0027
        if o.name.startswith('gozparilti'): o.location.z+=.0014; o.scale=(.8,.8,.8)
    for m in bpy.data.materials:
        if m.name.startswith('gozak'):
            for n in m.node_tree.nodes:
                if n.type=='BSDF_PRINCIPLED': n.inputs['Base Color'].default_value=(*G.dog('#D3CBC2'),1)
def kisi(b,giyinik=False):
    """Gövde nesnesi: ten, göz ve sade göğüs hattıyla; saç ve kıyafet ayrı eklenir. giyinik: göbek deliği de silinir, kumaşa çıkmaz."""
    gv=G.govde_nesne(b,ten(b)); goz(); G.ayrinti_sil(b,gv,gogus=True,gobek=giyinik)
    if b['cins']=='k': G.gogus_yumusat(b,gv,12)
    return gv
def sac(b,gv):
    G.sac(b,gv,yakin=True,alin=.16 if b['cins']=='e' else .03)
def giydir(b,gv,tur='spor'):
    """tur: 'spor' (olağan) · 'dar' (erkekte de kalçaya oturan şort) · 'kisa' (paçası kasık hizasında; uyluk teni açık) · 'altsiz' (alt
    giysiyi çağıran giydirdi). Ölçü halkaları ve hedef ağı bundan önce alınır: kumaşın altında kalan ten içe çekilir."""
    c=b['cins']; L=[]
    if tur=='altsiz': pass
    elif c=='e' and tur=='spor': L=[bol(b,gv,RENK['e'])]
    else:
        uzun=.007 if tur=='kisa' else .10
        L=[alt(b,gv,RENK['k'],uzun,ustpay=-.034,egim=.006,band=.036,pen=.024) if c=='k' else alt(b,gv,RENK['e'],uzun,ustpay=-.055,egim=.012,band=.026,pen=.010)]
    if c=='k': L.append(ust(b,gv,RENK[c]))
    if L: tensil(gv,L,b)
    if c=='e' and tur!='altsiz': ip(b,L[0])
    kabart(b,gv,S.kas_gucu(S.hedefler(c,b['bki'])[1]),b['bolge']['gogus']['merkez'][1]/100,b['halka']['gobek']/100)
    return L
def tabla(b):
    """Döner tabla: ışık ve kamera dışında her şey; ekseni leğenin ortası."""
    s=bpy.context.scene; eks=-b['eks']/100; t=bpy.data.objects.new('tabla',None); s.collection.objects.link(t); t.location=(0,eks,0); bpy.context.view_layer.update()
    for o in list(s.collection.objects):
        if o.type not in('LIGHT','CAMERA') and o!=t and o.parent is None: o.parent=t; o.matrix_parent_inverse=t.matrix_world.inverted()
    return t,eks
