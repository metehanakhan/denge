"""Köşedeki kas haritası: antrenörün sade bedeni ayakta, önden ve arkadan; çalışan kaslar gerçek biçimiyle renkli. Zemin saydam.
python3 tools/hareket/harita.py <e|k> <hareket> <px> <örnek> <klasör>"""
import bpy, math, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import uret, anatomi
from mathutils import Vector as V
c, hid, en, orn, cik = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; os.makedirs(cik, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); uret.GORUNUM = 'harita'; ins = uret.Insan(c); h = uret.HAREKET[hid](ins); an = anatomi.Anatomi(ins, h.kas, komsu=False, pay=.97); ins.poz(uret.OturKalk(ins).poz(0)); uret.malzeme(ins, h.kas)
for o, g, *_ in an.nesne: o.data.materials.append(uret.kas_malzeme(o.name, True))
s = bpy.context.scene; h.kam = (-90, 0, .02, .9, 2.0, 0); uret.sahne(h, en * 2, orn); s.render.resolution_x = en; s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; s.world.node_tree.nodes['Background'].inputs[1].default_value = .7; k = s.camera; k.data.dof.use_dof = False; k.data.type = 'ORTHO'; k.data.ortho_scale = 1.95 if c == 'e' else 1.85
ARKA = ('gluteus', 'femoris', 'semi', 'gastroc', 'soleus', 'triceps', 'dorsi', 'trapez', 'rhomb', 'infra', 'teres', 'costalis', 'longissimus', 'spinal part')
arka = lambda ad: any(k in ad for k in ARKA) and 'rectus femoris' not in ad
for ad, a in (('on', -90), ('arka', 90)):
    y = ins.nokta('Pelvis').y; k.location = V((0, y + 5 * math.sin(math.radians(a)), .93 if c == 'e' else .88)); k.rotation_euler = (V((0, y, k.location.z)) - k.location).to_track_quat('-Z', 'Y').to_euler(); yol = f'{cik}/{c}-{hid}-harita-{ad}.png'
    # beden ve o yüzden görünen kaslar ayrı çekilip üst üste konur
    for tur in ('beden', 'kas'):
        for o in bpy.data.objects:
            if o.type == 'MESH': o.hide_render = (o.name.startswith('kas ')) if tur == 'beden' else not (o.name.startswith('kas ') and arka(o.name) == (ad == 'arka'))
        s.render.filepath = yol + tur + '.png'; bpy.ops.render.render(write_still=True)
    im = Image.open(yol + 'beden.png'); im.alpha_composite(Image.open(yol + 'kas.png')); im.save(yol); [os.remove(yol + t + '.png') for t in ('beden', 'kas')]
