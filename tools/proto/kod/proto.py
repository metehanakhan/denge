"""python3 proto.py <ad> <cins> <json> <cikti klasörü> [kareler]  → NN.png (480×768) + elips json"""
import sys,json,math,os
sys.path.insert(0,'/tmp/yeni')
import on,bpy,numpy as np,giysi as G,kiyafet as Y,rehber as R,doner as D
ad,c,A,cik=sys.argv[1],sys.argv[2],json.loads(sys.argv[3]),sys.argv[4]; kare=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else range(12)
b=on.b_yap(c,A); G.sahne(int(os.environ.get('ORNEK','20')),D.EN,D.BOY); s=bpy.context.scene; s.render.use_persistent_data=True; s.cycles.max_bounces=3
on.isik(bpy)
gv=G.govde_nesne(b,on.ten(b)); on.goz(bpy); H=b['H']/100; G.ayrinti_sil(b,gv,gogus=True,gobek=False); (G.gogus_yumusat(b,gv,12) if c=='k' else None); G.carpan(gv)
eskiB=b['bolge']; on.halka_yeri(b); el,cev={},{}; bos=G.duz('bos','#FFFFFF')
for bo in D.BOLGELER:
    X=R.BOLGE[bo]; x=R.yer(G,b,gv,bo)
    if bo=='kalca': x['z']=b['kalca_z']; print('kalça',x['z']/H)
    h=R.uzuv_ag(gv,X['uzuv']) if 'uzuv' in X else bpy.data.objects['kolsuz'] if bo in('gogus','bel','karin','kalca') else gv
    o,KP,_=G.mezura_halka([h],x['z'],.002,bos,egim=x['egim'],pay=.001,eks=x['eksen'],yari=X.get('r',.6)); el[bo]=D.elips(KP)
    for q in [o]+([h] if 'uzuv' in X else []): bpy.data.objects.remove(q,do_unlink=True)
for bo in('kol','onkol','bilek','uyluk','baldir'):
    if el[bo][0]>0: el[bo]=[-v if i%3==0 else v for i,v in enumerate(el[bo])]
b['bolge']=eskiB
G.sac(b,gv,yakin=True,alin=A.get('alin',.16 if c=='e' else .03)); on.giydir(b,gv,c,A)
eks=-float(b['v0'][b['g'].eklem_kose['joint-pelvis'],2].mean())/100; olcek=H*1.10
kam={'merkez':[0,round(eks,4),round(H*.505,4)],'olcek':round(olcek,5),'en':D.EN,'boy':D.BOY,'yukseklik':D.YUKSEKLIK,'acilar':[-30*k for k in range(12)]}
tab=bpy.data.objects.new('tabla',None); s.collection.objects.link(tab); tab.location=(0,eks,0); bpy.context.view_layer.update()
for o in list(s.collection.objects):
    if o.type not in('LIGHT','CAMERA') and o!=tab and o.parent is None: o.parent=tab; o.matrix_parent_inverse=tab.matrix_world.inverted()
G.kamera((0,eks,H*.505),olcek,0,D.YUKSEKLIK); d=os.path.join(cik,ad); os.makedirs(d,exist_ok=True)
json.dump({'id':ad,'kamera':kam,'elips':el},open(d+'.json','w'))
for k in kare: tab.rotation_euler=(0,0,math.radians(30*k)); G.cek(f'{d}/{k:02d}.png')
