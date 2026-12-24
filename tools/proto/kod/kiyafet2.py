"""Ölçü modelinin spor kıyafeti: gövdeye oturan kabuk, renk bloklu yan panel, ince biye, geniş bel bandı, dikişli etek."""
import sys,math
sys.path.insert(0,'/home/claude/denge/tools/giyim')
import bpy,bmesh,numpy as np, giysi as G
from kiyafet import yum,dizi,duzle,tensil
def malzeme(ad,renk,panel,biye,bant,etek,puruz=.78):
    m=G.kumas(ad,renk,'orme'); N,L=m.node_tree.nodes,m.node_tree.links
    bs=next(n for n in N if n.type=='BSDF_PRINCIPLED'); out=next(n for n in N if n.type=='OUTPUT_MATERIAL')
    bs.inputs['Roughness'].default_value=puruz; bs.inputs['Specular IOR Level'].default_value=.25; bs.inputs['Sheen Weight'].default_value=.25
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
def kur(ad,b,gv,alanlar,mat,pay,sec,sis):
    bm=G.kabuk(gv); lay=bm.verts.layers.float['kol']; P,_,_=dizi(bm); k=np.array([v[lay] for v in bm.verts]); g=sec(P,k)
    bmesh.ops.delete(bm,geom=[v for v,x in zip(list(bm.verts),g) if not x],context='VERTS'); bm.normal_update()
    P,N,E=dizi(bm); k=np.array([v[lay] for v in bm.verts]); D=alanlar(P,k); kn=np.array([v.is_boundary for v in bm.verts])
    Q=sis(P+N*pay,P,N,E,kn); Q=duzle(Q,E,np.where(kn,0,1.0),2,.5)
    if 'bant' in D: Q=Q+N*(.0016*yum(D['bant'],-.0005,.004)*yum(D['kenar'],0,.004))[:,None]  # bant kumaştan bir parmak izi kadar kabarık
    for v,q in zip(bm.verts,Q): v.co=q
    o=G._nesnele(bm,ad,mat)
    for a,d in {**{'panel':np.full(len(P),-1.),'bant':np.full(len(P),-1.),'etek':np.full(len(P),1.)},**D}.items():
        x=o.data.attributes.new(a,'FLOAT','POINT'); x.data.foreach_set('value',np.asarray(d,np.float32))
    s=o.modifiers.new('a','SUBSURF'); s.levels=1; s.render_levels=2; o.data.shade_smooth(); return o
def alt(b,gv,R,uzun=.10,bol=0.0,ustpay=-.045,egim=0.0,band=.030,pen=.026):
    H=b['H']/100; kz=b['kasik_sabit']/100; zu=b['bolge']['karin']['merkez'][1]/100+ustpay*H; za=kz-uzun*H; ego=egim*H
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
    from sekil import pch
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
