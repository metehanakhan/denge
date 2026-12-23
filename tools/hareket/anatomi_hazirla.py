"""BodyParts3D STL'leri → sadeleştirilmiş kas ağları (npz, metre). python3 anatomi_hazirla.py <depo klasörü> <çıktı> [i/n]
Kaynak: BodyParts3D, © The Database Center for Life Science, CC BY 4.0 (dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)."""
import bpy, os, sys, numpy as np
S, C = sys.argv[1] + '/assets/BodyParts3D_data/', sys.argv[2]; i, n = map(int, (sys.argv[3] if len(sys.argv) > 3 else '0/1').split('/')); os.makedirs(C, exist_ok=True)
for k, l in enumerate(open(os.path.dirname(os.path.abspath(__file__)) + '/anatomi_liste.tsv').read().split('\n')):
    if not l or k % n != i: continue
    f, ad = l.split('\t'); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.wm.stl_import(filepath=f'{S}stl/{f}.stl'); o = bpy.context.object
    o.modifiers.new('w', 'WELD').merge_threshold = .01; o.modifiers.new('d', 'DECIMATE').ratio = min(1, (40000 if ad == 'skin' else 7000) / len(o.data.polygons)); me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles()
    v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', v); t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', t); np.savez_compressed(f'{C}/{ad}.npz', v=v.reshape(-1, 3) / 1000, t=t.reshape(-1, 3))
