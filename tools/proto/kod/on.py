"""python3 on.py cikti cins '<ayar json>' kare  → önizleme"""
import sys,json,math,os
sys.path.insert(0,'/tmp/yeni')
import numpy as np, sekil as S
from sekil import M,G as GEO
def b_yap(c,A):
    f=M.govde(); 
    v0=S.beden(c,A) if hasattr(S,'beden') else S.olcekle(S.makro(c,A['kilo'],A['kas'],A['oran']),c)
    M.ekli_govde=lambda *a,**k:v0
    p=dict(elpay=2.8,dirsek=31,bacak=5,parmak=-.85,acil=6,basparmak=15,egim=8); p.update(A.get('poz',{}))
    b=M.kur(c,A.get('seviye',5),**p)
    B=GEO.bolgeler(f,v0,c); b['bolge']={k:{'cevre':x['cevre'],'merkez':x['merkez'].tolist()} for k,x in B.items()}
    b['v0']=v0; k0=np.mean([b['kemik'][f'upperleg01.{t}'][0][1] for t in 'LR']); print('kalça-kasik oran',(k0-b['kasik'])/b['H']); b['kasik_sabit']=k0-.047*b['H'];  print(c,A.get('seviye'),'BKİ',round(f.bki(v0,c)[0],1),{q:round(x['cevre']) for q,x in B.items()})
    return b
def giydir(b,gv,c,A):
    import giysi as G; H=b['H']/100
    import kiyafet as Y
    g=A.get('giy','1')
    if 1:
        L=[]
        if g=='1' and c=='e': L=[Y.alt(b,gv,.085,'#2B3654','#222B44',bol=.012)]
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
    for o,k in (('kenar',.22),('kenar2',.30),('ana',.78),('dolgu',1.5)): bpy.data.lights[o].energy*=k
    gv=G.govde_nesne(b,G.ten(b)); H=b['H']/100
    G.ayrinti_sil(b,gv,gogus=True,gobek=False)
    G.carpan(gv); G.sac(b,gv,yakin=True,alin=A.get('alin',.16 if c=='e' else .08))
    giydir(b,gv,c,A)
    eks=-float(b['v0'][b['g'].eklem_kose['joint-pelvis'],2].mean())/100; tab=bpy.data.objects.new('tabla',None); s.collection.objects.link(tab); tab.location=(0,eks,0); bpy.context.view_layer.update()
    for o in list(s.collection.objects):
        if o.type not in('LIGHT','CAMERA') and o!=tab and o.parent is None: o.parent=tab; o.matrix_parent_inverse=tab.matrix_world.inverted()
    G.kamera((0,eks,H*.505),H*1.10,0,6.0)
    for k in kare:
        tab.rotation_euler=(0,0,math.radians(30*k)); G.cek(f'{cik}-{k:02d}.png')
