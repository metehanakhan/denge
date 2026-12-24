import sys,json,math
sys.path.insert(0,'/tmp/yeni')
import on, bpy, giysi as G, numpy as np
cik,c,A=sys.argv[1],sys.argv[2],json.loads(sys.argv[3])
b=on.b_yap(c,A); G.sahne(10,420,420); s=bpy.context.scene; s.render.use_persistent_data=True
on.isik(bpy); gv=G.govde_nesne(b,on.ten(b)); on.goz(bpy); G.ayrinti_sil(b,gv,gogus=True,gobek=False); (G.gogus_yumusat(b,gv,12) if c=='k' else None); G.carpan(gv); on.giydir(b,gv,c,A); G.sac(b,gv,yakin=True,alin=A.get('alin',0))
if len(sys.argv)>4:
    z=b['bolge']['gogus']['merkez'][1]/100+.05
    for i,a in enumerate((180,150,0)): G.kamera((0,0,z),.62,a,4.0); G.cek(f'{cik}-{i}.png')
    sys.exit()
g=np.mean([x[0] for x in b['gozler']],axis=0)
for i,(x,y) in enumerate(((0,-1),(.6,-.8))):
    G.kamera((0,-g[2]/100+.06,g[1]/100-.02),.36,[0,35][i],3.0); G.cek(f'{cik}-{i}.png')
