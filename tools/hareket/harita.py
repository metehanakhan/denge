"""Köşedeki kas haritası: antrenörün sade bedeni ayakta, önden ve arkadan yan yana; asıl çalışan kaslar mercan, yardımcılar
açık tonda, gerçek biçimiyle (anatomi.py, BodyParts3D). Zemin saydam. Aynı kasları çalıştıran hareketler tek çekimi paylaşır.
python3 tools/hareket/harita.py <e|k> <hareket[,..] | hepsi> <klasör> [örnek=10] [--png]  →  <c>-<hareket>-harita.webp"""
import bpy, math, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import uret, anatomi
from mathutils import Vector as V
png = '--png' in sys.argv; A = [a for a in sys.argv[1:] if a != '--png']; c, sec, cik = A[:3]; orn = int(A[3]) if len(A) > 3 else 10; os.makedirs(cik, exist_ok=True); G, Y = 150, 330
# Haritada uret.py'deki kaslardan ayrılanlar (js/hareketAnlatim.js'deki asıl ve yardımcı kaslarla aynı)
FARK = {'lastik-acis': {'sirt_ust': 1, 'omuz': .9}, 'superman': {'bel': 1, 'kalca': .7, 'sirt': .4},
        'kalca-kopru': {'kalca': 1, 'arka_bacak': .6}, 'lastik-otur-kalk': {'on_bacak': 1, 'kalca': 1, 'kalca_yan': .6}, 'lastik-gogus': {'gogus': 1, 'triseps': .6, 'omuz': .6}}
bpy.ops.wm.read_factory_settings(use_empty=True); uret.GORUNUM = 'harita'; ins = uret.Insan(c); gruplar = {}
for hid in (uret.HAREKET if sec == 'hepsi' else sec.split(',')):
    k = FARK.get(hid) or uret.HAREKET[hid](ins).kas; gruplar.setdefault(tuple(sorted(k.items())), []).append(hid)
for o in [o for o in bpy.data.objects if o not in (ins.arm, ins.mesh)]: bpy.data.objects.remove(o)
ins.poz(uret.ayakta(ins, kol={y: {'yon': (4, 10), 'yan': (.20, .10)} for y in 'LR'})); an = anatomi.Ayakta(ins); uret.malzeme(ins, {})


def ton(ad, acik):
    m = uret.kas_malzeme(ad, True); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    if acik:
        x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; f, a, bb = (next(q for q in x.inputs if q.name == n and q.enabled) for n in ('Factor', 'A', 'B')); f.default_value = .72; bb.default_value = uret.srgb('F6C3AE'); nt.links.new(b.inputs['Base Color'].links[0].from_socket, a); nt.links.new(next(q for q in x.outputs if q.enabled), b.inputs['Base Color'])
    return m


KOYU, ACIK = ton('asil', False), ton('yardimci', True); s = bpy.context.scene
class K: kam = (-90, 0, .02, .9, 2.0, 0)
uret.sahne(K, Y * 2, orn); s.render.resolution_x, s.render.resolution_y = G * 2, Y * 2; s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; s.world.node_tree.nodes['Background'].inputs[1].default_value = .7
k = s.camera; k.data.dof.use_dof = False; k.data.type = 'ORTHO'; boy = float(ins.en_alt()[:, 2].max()); k.data.ortho_scale = boy * 1.02; y0 = ins.nokta('Pelvis').y; kaslar = [o for L in an.kas.values() for o in L]
ARKA = ('gluteus', 'femoris', 'semi', 'gastroc', 'soleus', 'triceps', 'dorsi', 'trapez', 'rhomb', 'infra', 'teres', 'costalis', 'longissimus', 'spinal part'); IKI = ('acromial', 'gluteus medius')
yuz = lambda ad, arka: any(x in ad for x in IKI) or (any(x in ad for x in ARKA) and 'rectus femoris' not in ad) == arka


def cek(arka):
    a = 90 if arka else -90; k.location = V((0, y0 + 5 * math.sin(math.radians(a)), boy / 2)); k.rotation_euler = (V((0, y0, boy / 2)) - k.location).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = f'{cik}/_{c}.png'; bpy.ops.render.render(write_still=True); return Image.open(s.render.filepath).copy()


for o in kaslar: o.hide_render = True
beden = [cek(False), cek(True)]; ins.mesh.hide_render = True
for g, L in gruplar.items():
    guc = {}
    for ad, w in g:
        for y in ('L',) if '@' in ad else 'LR':
            for o in an.kas[(ad.split('@')[0], y)]: guc[o] = max(guc.get(o, 0), min(w, .6) if 'oblique' in o.name else w)  # düz karın kası öne çıkar, yan karın açık tonda
    im = Image.new('RGBA', (G * 4, Y * 2))
    for i, arka in enumerate((False, True)):
        f = beden[i].copy(); ust = 'bel' in dict(g) or dict(g).get('karin', 0) >= .75  # bel sırtın, düz karın yan karnın altında kalır: asıl çalışan üstte ayrı çekilir
        for o in kaslar: o.data.materials.clear(); o.data.materials.append(KOYU if guc.get(o, 1) >= .75 else ACIK)
        for sec_ in ((lambda w: w < .75, lambda w: w >= .75) if ust else (lambda w: True,)):
            n = 0
            for o in kaslar: o.hide_render = not (o in guc and sec_(guc[o]) and yuz(o.name, arka)); n += not o.hide_render
            n and f.alpha_composite(cek(arka))
        im.paste(f, (i * G * 2, 0))
    kucuk = im.resize((G * 2, Y), Image.LANCZOS)
    for hid in L: kucuk.save(f'{cik}/{c}-{hid}-harita.webp', quality=72, alpha_quality=70, method=6); png and im.save(f'{cik}/{c}-{hid}-harita.png')
    print('HARİTA', c, dict(g), L, flush=True)
os.remove(f'{cik}/_{c}.png')
