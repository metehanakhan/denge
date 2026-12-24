"""Ölçü modelinin sade kıyafetleri: gövdeden kabuk, kenarı işaretli mesafeyle düz kesilir (malzemede)."""
import sys,math
sys.path.insert(0,'/home/claude/denge/tools/giyim')
import bpy,bmesh,numpy as np, giysi as G
def yum(t,a,b):
    x=np.clip((t-a)/(b-a),0,1); return x*x*(3-2*x)
def malzeme(ad,renk,serit,en=.013,puruz=.85):
    m=G.kumas(ad,renk,'orme'); N,L=m.node_tree.nodes,m.node_tree.links
    bs=next(n for n in N if n.type=='BSDF_PRINCIPLED'); out=next(n for n in N if n.type=='OUTPUT_MATERIAL')
    bs.inputs['Roughness'].default_value=puruz
    at=N.new('ShaderNodeAttribute'); at.attribute_name='kenar'
    kes=N.new('ShaderNodeMath'); kes.operation='GREATER_THAN'; kes.inputs[1].default_value=0; L.new(at.outputs['Fac'],kes.inputs[0])
    if serit:
        s=N.new('ShaderNodeMapRange'); s.interpolation_type='SMOOTHSTEP'; s.inputs['From Min'].default_value=en*.92; s.inputs['From Max'].default_value=en*1.08; L.new(at.outputs['Fac'],s.inputs['Value'])
        mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs['A'].default_value=(*G.dog(serit),1); L.new(s.outputs['Result'],mx.inputs['Factor'])
        e=bs.inputs['Base Color'].links[0].from_socket; L.new(e,mx.inputs['B']); L.new(mx.outputs['Result'],bs.inputs['Base Color'])
    tr=N.new('ShaderNodeBsdfTransparent'); ms=N.new('ShaderNodeMixShader'); L.new(kes.outputs[0],ms.inputs[0]); L.new(tr.outputs[0],ms.inputs[1]); L.new(bs.outputs[0],ms.inputs[2]); L.new(ms.outputs[0],out.inputs['Surface'])
    return m
def dizi(bm):
    bm.verts.ensure_lookup_table(); bm.verts.index_update(); return np.array([v.co for v in bm.verts]),np.array([v.normal for v in bm.verts]),np.array([(e.verts[0].index,e.verts[1].index) for e in bm.edges])
def duzle(P,E,w,tur,l=.6):
    n=len(P); der=np.maximum(np.bincount(E.ravel(),minlength=n),1)[:,None]
    for _ in range(tur):
        s=np.zeros_like(P); np.add.at(s,E[:,0],P[E[:,1]]); np.add.at(s,E[:,1],P[E[:,0]]); P=P+(s/der-P)*(w*l)[:,None]
    return P
def yap(ad,b,gv,alan,renk,serit,pay,sec,sis=None,tur=2):
    bm=G.kabuk(gv); lay=bm.verts.layers.float['kol']
    P,_,_=dizi(bm); k=np.array([v[lay] for v in bm.verts]); g=sec(P,k)
    bmesh.ops.delete(bm,geom=[v for v,x in zip(list(bm.verts),g) if not x],context='VERTS'); bm.normal_update()
    P,N,E=dizi(bm); k=np.array([v[lay] for v in bm.verts]); d=alan(P,k); kn=np.array([v.is_boundary for v in bm.verts])
    Q=P+N*(pay(P) if callable(pay) else pay)[:,None] if callable(pay) else P+N*pay
    if sis is not None: Q=sis(Q,P,N,E,kn)
    if tur: Q=duzle(Q,E,np.where(kn,0,1.0),tur,.5)
    for v,q in zip(bm.verts,Q): v.co=q
    o=G._nesnele(bm,ad,malzeme(ad,renk,serit))
    a=o.data.attributes.new('kenar','FLOAT','POINT'); a.data.foreach_set('value',d.astype(np.float32))
    s=o.modifiers.new('a','SUBSURF'); s.levels=1; s.render_levels=1; o.data.shade_smooth(); return o
def alt(b,gv,uzun=.10,renk='#26304A',serit='#1C2438',bol=0.0,ustpay=-.045,egim=0.0):
    H=b['H']/100; kz=b['kasik_sabit']/100; zu=b['bolge']['karin']['merkez'][1]/100+ustpay*H; za=kz-uzun*H
    ka=[G.V(G.bl(np.array(b['kemik'][f'upperleg01.{t}'][0]))) for t in 'LR']; di=[G.V(G.bl(np.array(b['kemik'][f'lowerleg01.{t}'][0]))) for t in 'LR']
    ego=egim*H; yo_=np.array(b['kemik']['upperleg01.L'][0])[2]/-100
    ust_z=lambda P:zu+ego*np.clip((P[:,1]-yo_)/(.075*H),-1.5,1.2)
    alan=lambda P,k:np.minimum(ust_z(P)-P[:,2],P[:,2]-za)
    def sis(Q,P,N,E,kn):
        # kasık önü sade: ön orta düzleşir
        w=np.exp(-((P[:,2]-kz-.015*H)/(.050*H))**2)*np.exp(-(P[:,0]/(.055*H))**2)*yum(-N[:,1],-.2,.4)
        Q=duzle(Q,E,w,40,.6)
        w=np.exp(-((P[:,2]-kz-.045*H)/(.055*H))**2)*np.exp(-(P[:,0]/(.05*H))**2)*yum(N[:,1],-.2,.4); Q=duzle(Q,E,w,30,.6)
        if bol:
            for A,D,y in zip(ka,di,(1,-1)):
                A,D=np.array(A),np.array(D); e=D-A; t=np.clip(((Q-A)@e)/(e@e),0,1); r=Q-(A+t[:,None]*e); r/=np.maximum(np.linalg.norm(r,axis=1),1e-6)[:,None]
                s=yum(kz+.05*H-Q[:,2],0,kz+.05*H-za)*(Q[:,0]*y>0)
                ic=np.clip(r[:,0]*y+.75,0,1)  # iç bacakta az
                Q=Q+r*(bol*s*ic)[:,None]
            w=yum(kz+.10*H-Q[:,2],0,.06*H)*(~kn); Q=duzle(Q,E,w,14,.5)
        return Q
    return yap('sort',b,gv,alan,renk,serit,.0030,lambda P,k:(P[:,2]>za-.03)&(P[:,2]<zu+.03+abs(ego)*1.5)&(k<.35),sis)
def ust(b,gv,tur='atlet',renk='#6E8FD6',serit=None,cins='k'):
    H=b['H']/100; B=b['bolge']; zg=B['gogus']['merkez'][1]/100; e=b['eklem']; om=np.array(G.bl(np.array(b['kemik']['upperarm01.L'][0]))); xo,yo,zo=om
    # askı: omuz başının içinde; yaka: önde oyuk, arkada sığ
    askI,askO=(.044*H,.078*H) if tur=='bra' else (.045*H,.084*H)
    askO=min(askO,xo-.018*H) if tur!='bra' else min(askO,xo-.022*H)
    if cins=='e': askI,askO=.045*H,xo-.022*H
    zk=zg+(.050 if tur=='bra' else .052 if cins=='k' else .060)*H   # yakanın dibi
    za=min(B['kalca']['merkez'][1]/100+.030*H,B['karin']['merkez'][1]/100-.062*H) if tur!='bra' else zg-.068*H
    zi=zg+.022*H; zt=zo+(.07 if cins=='e' else .035)*H  # koltuk altı, omuz üstü
    def alan(P,k):
        x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]; on=yum(-(y-yo),-.02,.03)  # 1 önde
        dip=zk*on+(zg+.075*H)*(1-on)
        # yaka: |x|<askI içinde yükselen U
        u=np.clip(x/askI,0,3); yaka=dip+ (zt-dip)*np.clip(u,0,1.6)**3.2
        d1=(yaka-z)*.55
        # kol oyuğu
        t=np.clip((z-zi)/(zo-zi),0,1.3); xs=askO+(xo+.03*H-askO)*(1-np.minimum(t,1))**2.6
        d2=np.where(z>zi-.0,xs-x,1.0); d2=np.where(z<zi+.012*H,np.maximum(d2,0.03*(zi+.012*H-z)/(.012*H)),d2)
        d=np.minimum(d1,d2)
        return np.minimum(d,z-za)
    def sis(Q,P,N,E,kn):
        w=np.exp(-((P[:,2]-zg)/(.075*H))**2)*yum(-N[:,1],-.3,.3)*(~kn)
        w=w*yum(alan(P,None),.004,.05); Q=duzle(Q,E,w,22 if cins=='k' else 30,.6)
        if tur!='bra':  # karın üstünde kumaş dümdüz iner
            w=yum(zg-P[:,2],0,.05*H)*(~kn); Q=duzle(Q,E,w,16,.5); Q=Q+N*(.0075*w)[:,None]
        return Q
    zmax=zt+.05
    o=yap('ust',b,gv,alan,renk,serit,.0045,lambda P,k:(P[:,2]>za-.03)&(P[:,2]<zmax)&(k<.62),sis)
    # kumaşın altında kalan ten içe çekilir
    return o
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
            if abs(v.co.x)<.05 and F[i]>.01 and v.co.z<b['kasik_sabit']/100+.06: v.co.x+=(1 if v.co.x>0 else -1)*.022*min(1,F[i]/.03)
            if F[i]>.002:
                s=(v.co-q).dot(n); h=-.0035-.013*min(1,max(0,F[i]-.006)/.035)
                if s>h: v.co+=n*(h-s)
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if all(v in sil for v in f.verts)],context='FACES')
    bm.to_mesh(gv.data); bm.free(); gv.data.update()
