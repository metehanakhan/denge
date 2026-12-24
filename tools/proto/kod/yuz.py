import sys,json,math
sys.path.insert(0,'/tmp/yeni')
import on, bpy, giysi as G, numpy as np
cik,c,A=sys.argv[1],sys.argv[2],json.loads(sys.argv[3])
b=on.b_yap(c,A); G.sahne(10,420,420); s=bpy.context.scene; s.render.use_persistent_data=True
for o,k in (('kenar',.22),('kenar2',.30),('ana',.92),('dolgu',1.5)): bpy.data.lights[o].energy*=k
gv=G.govde_nesne(b,G.ten(b)); G.carpan(gv); G.sac(b,gv,yakin=True,alin=A.get('alin',0))
g=np.mean([x[0] for x in b['gozler']],axis=0)
for i,(x,y) in enumerate(((0,-1),(.6,-.8))):
    G.kamera((0,-g[2]/100+.06,g[1]/100-.02),.36,[0,35][i],3.0); G.cek(f'{cik}-{i}.png')
