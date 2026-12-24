"""python3 on.py cikti cins '<ayar json>' kare  → önizleme"""
import sys,json,math,os
sys.path.insert(0,'/tmp/yeni')
import numpy as np, sekil as S
from sekil import M,G as GEO
def b_yap(c,A):
    f=M.govde(); 
    v0=S.beden(c,A) if hasattr(S,'beden') else S.olcekle(S.makro(c,A['kilo'],A['kas'],A['oran']),c)
    M.ekli_govde=lambda *a,**k:v0
    p=dict(elpay=2.8,dirsek=31,bacak=7,parmak=-.85,acil=6,basparmak=15,egim=8); p.update(A.get('poz',{}))
    b=M.kur(c,A.get('seviye',5),**p)
    B=GEO.bolgeler(f,v0,c); b['bolge']={k:{'cevre':x['cevre'],'merkez':x['merkez'].tolist()} for k,x in B.items()}
    b['v0']=v0; k0=np.mean([b['kemik'][f'upperleg01.{t}'][0][1] for t in 'LR']); print('kalça-kasik oran',(k0-b['kasik'])/b['H']); b['kasik_sabit']=k0-.047*b['H'];  print(c,A.get('seviye'),'BKİ',round(f.bki(v0,c)[0],1),{q:round(x['cevre']) for q,x in B.items()})
    return b
def isik(bpy):
    for o,k in (('kenar',.10),('kenar2',.13),('ana',.80),('dolgu',1.7)): bpy.data.lights[o].energy*=k
    bpy.data.lights['ana'].size=1.7
def ten(b):
    """giysi.ten üstüne: hafif ton dalgası, erkekte belli belirsiz sakal gölgesi"""
    import giysi as G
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
def goz(bpy):
    import giysi as G
    for o in bpy.data.objects:
        if o.name.startswith(('goziris','gozbebek')): o.scale=(o.scale.x*1.08,o.scale.y,o.scale.z*1.08); o.location.z+=.0021 if o.name.startswith('goziris') else .0027
        if o.name.startswith('gozparilti'): o.location.z+=.0014; o.scale=(.8,.8,.8)
    for m in bpy.data.materials:
        if m.name.startswith('gozak'):
            for n in m.node_tree.nodes:
                if n.type=='BSDF_PRINCIPLED': n.inputs['Base Color'].default_value=(*G.dog('#D3CBC2'),1)
def halka_yeri(b):
    """karın halkası göbek deliği hizası, bel onun üstündeki en ince yer"""
    f=b['g']; v=b['v']; H=b['H']; g=np.unique(S.t('stomach-navel-in')[0]); y=float(v[g,1].mean()); z=float(b['bolge']['karin']['merkez'][2]); C=[]
    for q in np.linspace(y+.020*H,y+.036*H,5):
        k=GEO.kesit(f,v,np.array([0,q,0.]),[0,1,0],yakin_nokta=np.array([0,q,z])); C.append((k['cevre'],q))
    ky=b['kasik_sabit']; q=v[f.govde_kose]; q=q[(np.abs(q[:,0])<.10*H)&(q[:,1]>ky)&(q[:,1]<ky+.085*H)]; w=np.argsort(q[:,2])[:12]; b['kalca_z']=(ky+.035*H)/100
    b['bolge']=dict(b['bolge'],karin=dict(b['bolge']['karin'],merkez=[0,y-.0075*H,z]),bel=dict(b['bolge']['bel'],merkez=[0,min(C)[1],z])); print('göbek',round(y/H,3),'bel',round(min(C)[1]/H,3))
def giydir(b,gv,c,A):
    import giysi as G; H=b['H']/100
    import kiyafet as Y
    g=A.get('giy','1')
    if g=='3':
        import kiyafet2 as Z
        L=[__import__('bolsort').bol(b,gv,Z.RENK['e'])] if c=='e' else [Z.alt(b,gv,Z.RENK['k'],.10,ustpay=-.034,egim=.006,band=.036,pen=.024),Z.ust(b,gv,Z.RENK['k'])]
        Y.tensil(gv,L,b)
        if c=='e': Z.ip(b,L[0])
        import kaslar
        gn=np.unique(S.t('stomach-navel-in')[0]); kaslar.kabart(b,gv,S.kas_gucu(S.hedefler(c,A['bki'],{})[1]),b['bolge']['gogus']['merkez'][1]/100,float(b['v'][gn,1].mean())/100)
        return
    if 1:
        L=[]
        if g=='1' and c=='e': L=[Y.alt(b,gv,.085,'#2B3654','#222B44',bol=.012,ustpay=-.055,egim=.012)]
        if g=='1' and c=='k': L=[Y.alt(b,gv,.10,'#2B3654','#222B44'),Y.ust(b,gv,'bra','#2B3654','#222B44',c)]
        if g=='2' and c=='e': L=[Y.alt(b,gv,.10,'#2B3654','#222B44',bol=.012),Y.ust(b,gv,'atlet','#7C99DC','#6B89D0',c)]
        if g=='2' and c=='k': L=[Y.alt(b,gv,.19,'#2B3654','#222B44'),Y.ust(b,gv,'atlet','#7C99DC','#6B89D0',c)]
        Y.tensil(gv,L,b)
        if A.get("ayak"): G.ayakkabi(b,gv,"spor")
if __name__=='__main__':
    import bpy, giysi as G, importlib.util
    cik,c,A,kare=sys.argv[1],sys.argv[2],json.loads(sys.argv[3]),[int(x) for x in sys.argv[4].split(',')]
    sp=importlib.util.spec_from_file_location('gu','/home/claude/denge/tools/giyim/uret.py'); U=importlib.util.module_from_spec(sp); sp.loader.exec_module(U)
    b=b_yap(c,A); G.sahne(int(os.environ.get('ORNEK','6')),360,576); s=bpy.context.scene; s.render.use_persistent_data=True; s.cycles.max_bounces=3
    isik(bpy)
    gv=G.govde_nesne(b,ten(b)); goz(bpy); H=b['H']/100
    G.ayrinti_sil(b,gv,gogus=True,gobek=False); (G.gogus_yumusat(b,gv,12) if c=='k' else None)
    G.carpan(gv); G.sac(b,gv,yakin=True,alin=A.get('alin',.16 if c=='e' else .08))
    giydir(b,gv,c,A)
    eks=-float(b['v0'][b['g'].eklem_kose['joint-pelvis'],2].mean())/100; tab=bpy.data.objects.new('tabla',None); s.collection.objects.link(tab); tab.location=(0,eks,0); bpy.context.view_layer.update()
    for o in list(s.collection.objects):
        if o.type not in('LIGHT','CAMERA') and o!=tab and o.parent is None: o.parent=tab; o.matrix_parent_inverse=tab.matrix_world.inverted()
    G.kamera((0,eks,H*.505),H*1.10,0,6.0)
    for k in kare:
        tab.rotation_euler=(0,0,math.radians(30*k)); G.cek(f'{cik}-{k:02d}.png')
