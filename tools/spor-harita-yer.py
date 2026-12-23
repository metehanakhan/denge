#!/usr/bin/env python3
"""Köşedeki kas haritasının konabileceği boş yer: her hareket ve antrenör için klibin bütün anlarında bedenin (ve lastiğin)
kapladığı satırlar. Çıktı js/hareketYer.js. tools/hareket/uret.py'de poz ya da kadraj değişince yeniden çalıştırılır:
python3 tools/spor-harita-yer.py [parça i/n → /tmp/yer-i.json]   |   python3 tools/spor-harita-yer.py yaz /tmp/yer-*.json"""
import json, os, sys
K = os.path.dirname(os.path.abspath(__file__)); N = 20; H = '0123456789abcdefghijklmnopqrstuvwxyz'
if sys.argv[1:2] == ['yaz']:
    d = {}
    for y in sys.argv[2:]: d.update(json.load(open(y)))
    open(f'{K}/../js/hareketYer.js', 'w').write('// ÜRETİLDİ: tools/spor-harita-yer.py (elle değiştirme). Karenin üstten alta 20 satırında, soldan ve sağdan antrenöre kadar boş\n// genişlik (0–z = karenin 0–35/35\'i): kas haritası antrenörü hiç kapatmadan bu boşluğa yerleşir (js/hareketOynat.js haritaYeri).\nexport const YER = {\n' + ''.join(f"  '{k}': '{d[k]}',\n" for k in sorted(d)) + '};\n'); print(len(d), 'kayıt'); sys.exit()
sys.path.insert(0, os.environ.get('URET', f'{K}/hareket')); import bpy, numpy as np, uret
from bpy_extras.object_utils import world_to_camera_view as w
from mathutils import Vector as V
i, n = map(int, (sys.argv[1] if len(sys.argv) > 1 else '0/1').split('/')); d = {}
for k, (c, h) in enumerate((c, h) for h in uret.HAREKET for c in 'ke'):
    if k % n != i: continue
    bpy.ops.wm.read_factory_settings(use_empty=True); ins = uret.Insan(c); x = uret.HAREKET[h](ins); ins.poz(x.poz(0)); x.esya(); hasattr(x, 'sonra') and x.sonra(0); uret.sahne(x, 64, 1); hasattr(uret, 'sigdir') and uret.sigdir(ins, x); s = bpy.context.scene; q = []
    for j in range(25):
        t = x.sure * j / 25; ins.poz(x.poz(t)); hasattr(x, 'sonra') and x.sonra(t); p = [V(a) for a in ins.en_alt()[::2]]; dg = bpy.context.evaluated_depsgraph_get()
        for o in bpy.data.objects:
            if o.name.startswith(('lastik', 'halka')) or o is getattr(x, 'torba', None): e = o.evaluated_get(dg); m = e.to_mesh(); p += [o.matrix_world @ a.co for a in m.vertices]; e.to_mesh_clear()
        q += [w(s, s.camera, a)[:2] for a in p]
    q = np.array(q); r = ((1 - q[:, 1]) * N).astype(int); L = np.ones(N); R = np.ones(N)
    for a in range(N):
        m = (r >= a - 1) & (r <= a + 1) if 0 < a < N - 1 else (np.abs(r - a) <= 1) | (r < 0 if a == 0 else r >= N)
        if m.any(): L[a] = max(0, q[m, 0].min() - .012); R[a] = max(0, 1 - q[m, 0].max() - .012)
    d[f'{c}-{h}'] = ''.join(H[int(min(1, b) * 35)] for b in (*L, *R)); print('YER', c, h, d[f'{c}-{h}'], flush=True)
json.dump(d, open(f'/tmp/yer-{i}.json', 'w'))
