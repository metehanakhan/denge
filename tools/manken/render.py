"""2. adım (Blender 4.2, Cycles CPU): cikti/geo.json → cikti/render/*.png + cikti/render/izdusum.json
Çalıştır:  blender -b --factory-startup -P tools/manken/render.py -- [govde|yakin] [id...] [--ornek 64]

- Gövde: her varyant için ön ve 3/4 görünüm, ortografik, şeffaf zemin, kil malzeme, 3 noktalı ışık.
- Yakın çekim: BKİ 29 varyantında bölge başına doğru ve yanlış mezura (gerçek 3B şerit + metal kanca).
- İzdüşüm: her halkanın görüntüdeki elipsi (merkez, iki eksen, derinlik bileşenleri) ve işaret noktaları.
Koordinat dönüşümü: MakeHuman (x, y yukarı, z öne; cm) → Blender (x, -z, y; m). Manken -Y yönüne bakar.
"""
import json
import math
import os
import sys

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

KOK = os.path.dirname(os.path.abspath(__file__))
CIKTI = os.path.join(KOK, 'cikti')
RENDER = os.path.join(CIKTI, 'render')
GOVDE_W, GOVDE_H = 480, 768       # 5:8 (telefonda ~240×384 CSS px'in 2 katı); 12 açı tek şeritte
ACILAR = [-30.0 * k for k in range(12)]  # k=1: mankenin sağ yanı kameraya döner
YAKIN_W, YAKIN_H = 720, 540       # 4:3 (kartta ~360×270 CSS px'in 2 katı)
ACI_34 = -35.0                    # yakın çekimler: mankenin sağ yanı (görüntünün solu) kameraya döner
YUKSEKLIK_ON = 6.0                # kamera hafif yukarıdan: halkalar elips görünür
YUKSEKLIK_YAKIN = 12.0
MERCAN = (1.0, 0.478, 0.349)      # #FF7A59 (sRGB) — malzemede doğrusal değere çevrilir


def arg():
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    ornek = 64
    if '--ornek' in a:
        i = a.index('--ornek'); ornek = int(a[i + 1]); del a[i:i + 2]
    tur = a[0] if a else 'hepsi'
    return tur, set(a[1:]), ornek


def bl(p):
    """MakeHuman cm → Blender m."""
    return Vector((p[0] / 100.0, -p[2] / 100.0, p[1] / 100.0))


def srgb_dogrusal(c):
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


# ---------------------------------------------------------------- sahne
def sahne_kur(ornek):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = ornek
    s.cycles.use_adaptive_sampling = True
    s.cycles.use_denoising = True
    s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.max_bounces = 6
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'None'
    dunya = bpy.data.worlds.new('dunya')
    dunya.use_nodes = True
    bg = dunya.node_tree.nodes['Background']
    bg.inputs[0].default_value = (0.06, 0.065, 0.075, 1)
    bg.inputs[1].default_value = 0.5
    s.world = dunya

    def isik(ad, konum, guc, boyut, renk=(1, 1, 1)):
        l = bpy.data.lights.new(ad, 'AREA')
        l.energy = guc
        l.size = boyut
        l.color = renk
        o = bpy.data.objects.new(ad, l)
        s.collection.objects.link(o)
        o.location = Vector(konum)
        yon = Vector((0, 0, 1.0)) - o.location
        o.rotation_euler = yon.to_track_quat('-Z', 'Y').to_euler()
        return o
    # Yumuşak stüdyo: sol üst ana ışık, sağ dolgu, arkadan kenar ışığı
    isik('ana', (-2.2, -2.6, 2.7), 260, 1.8, (1.0, 0.96, 0.92))
    isik('dolgu', (2.6, -2.2, 1.3), 70, 2.4, (0.90, 0.94, 1.0))
    isik('kenar', (1.2, 2.6, 2.4), 300, 0.9, (0.92, 0.96, 1.0))
    isik('kenar2', (-1.6, 2.2, 1.6), 160, 0.9, (0.92, 0.96, 1.0))
    # Gölge yakalayıcı zemin (yalnızca temas gölgesi alfa'ya düşer)
    # Zemin gölgesi render'a girmez: uygulama ayakların altına yumuşak CSS gölgesi çizer (iki temada da temiz kenar)
    cam = bpy.data.cameras.new('kamera')
    cam.type = 'ORTHO'
    co = bpy.data.objects.new('kamera', cam)
    s.collection.objects.link(co)
    s.camera = co
    return s, co


def malzeme_kil():
    """Kil ten: çok hafif alt yüzey saçılımı (ışık kenarlarda yumuşak geçer). 'giysi' köşe özniteliği > 0 olan
    yerde mat koyu kumaş (tene oturan şort / kadında spor üstü), ince örgü pürüzüyle (V2)."""
    m = bpy.data.materials.new('kil')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Specular IOR Level'].default_value = 0.35
    b.inputs['Sheen Roughness'].default_value = 0.5
    b.inputs['Subsurface Radius'].default_value = (1.0, 0.45, 0.3)
    b.inputs['Subsurface Scale'].default_value = 0.006  # m: kil gibi kısa saçılım, mum gibi görünmesin
    at = nt.nodes.new('ShaderNodeAttribute')
    at.attribute_name = 'giysi'
    esik = nt.nodes.new('ShaderNodeMath')
    esik.operation = 'GREATER_THAN'
    esik.inputs[1].default_value = 0.0
    nt.links.new(at.outputs['Fac'], esik.inputs[0])
    renk = nt.nodes.new('ShaderNodeMix')
    renk.data_type = 'RGBA'
    renk.inputs['A'].default_value = (*srgb_dogrusal((0.66, 0.64, 0.62)), 1)
    renk.inputs['B'].default_value = (*srgb_dogrusal((0.15, 0.16, 0.20)), 1)
    nt.links.new(esik.outputs[0], renk.inputs['Factor'])
    nt.links.new(renk.outputs['Result'], b.inputs['Base Color'])

    def aralik(lo, hi, hedef):
        """esik 0 (ten) → lo, 1 (kumaş) → hi"""
        r = nt.nodes.new('ShaderNodeMapRange')
        r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = lo, hi
        nt.links.new(esik.outputs[0], r.inputs['Value'])
        nt.links.new(r.outputs['Result'], b.inputs[hedef])
        return r
    aralik(0.2, 0.35, 'Sheen Weight')
    aralik(0.52, 0.88, 'Roughness')
    aralik(0.12, 0.0, 'Subsurface Weight')
    # Kumaş pürüzü: nesne koordinatında ince gürültü (~3 mm) → yalnızca kumaşta tümsek
    tk = nt.nodes.new('ShaderNodeTexCoord')
    gur = nt.nodes.new('ShaderNodeTexNoise')
    gur.inputs['Scale'].default_value = 320.0
    gur.inputs['Detail'].default_value = 4.0
    gur.inputs['Roughness'].default_value = 0.65
    nt.links.new(tk.outputs['Object'], gur.inputs['Vector'])
    tum = nt.nodes.new('ShaderNodeBump')
    tum.inputs['Distance'].default_value = 0.0004
    nt.links.new(gur.outputs['Fac'], tum.inputs['Height'])
    guc = nt.nodes.new('ShaderNodeMapRange')
    guc.inputs['To Min'].default_value, guc.inputs['To Max'].default_value = 0.0, 0.35
    nt.links.new(esik.outputs[0], guc.inputs['Value'])
    nt.links.new(guc.outputs['Result'], tum.inputs['Strength'])
    nt.links.new(tum.outputs['Normal'], b.inputs['Normal'])
    return m


def malzeme_hata():
    """Yanlış örnek işareti: doygun kırmızı, ışıktan bağımsız (yayıcı); beyaz kontur ayrı malzeme."""
    sonuc = []
    for ad, c, guc in (('hata', (0.90, 0.05, 0.09), 1.25), ('hata_kontur', (1.0, 1.0, 1.0), 0.9)):
        m = bpy.data.materials.new(ad)
        m.use_nodes = True
        nt = m.node_tree
        for n in list(nt.nodes):
            nt.nodes.remove(n)
        e = nt.nodes.new('ShaderNodeEmission')
        e.inputs['Color'].default_value = (*srgb_dogrusal(c), 1)
        e.inputs['Strength'].default_value = guc
        o = nt.nodes.new('ShaderNodeOutputMaterial')
        nt.links.new(e.outputs[0], o.inputs['Surface'])
        sonuc.append(m)
    return sonuc


def malzeme_mezura():
    """Mercan şerit: 10 cm'lik karo, mm / 5 mm / cm çizgileri; numpy ile doku."""
    w, h = 1024, 64
    img = bpy.data.images.new('mezura_doku', w, h, alpha=False)
    p = np.ones((h, w, 4), np.float32)
    p[:, :, :3] = srgb_dogrusal(MERCAN)
    koyu = srgb_dogrusal((0.20, 0.09, 0.06))
    for mm in range(100):
        x = int(mm * w / 100)
        boy = 0.62 if mm % 10 == 0 else 0.40 if mm % 5 == 0 else 0.22
        kal = 3 if mm % 10 == 0 else 2
        for kenar in (0, 1):  # iki kenardan içeri
            if kenar == 0:
                p[h - int(h * boy):, x:x + kal, :3] = koyu
            else:
                p[:int(h * boy * 0.6), x:x + kal, :3] = koyu if mm % 10 == 0 else p[:int(h * boy * 0.6), x:x + kal, :3]
    img.pixels.foreach_set(p.ravel())
    img.pack()
    m = bpy.data.materials.new('mezura')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = img
    t.interpolation = 'Linear'
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.42
    b.inputs['Coat Weight'].default_value = 0.25
    return m


def malzeme_metal():
    m = bpy.data.materials.new('kanca')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.78, 0.78, 0.80, 1)
    b.inputs['Metallic'].default_value = 1.0
    b.inputs['Roughness'].default_value = 0.28
    return m


def malzeme_isaret():
    m = bpy.data.materials.new('isaret')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (1, 1, 1, 1)
    b.inputs['Emission Color'].default_value = (1, 1, 1, 1)
    b.inputs['Emission Strength'].default_value = 2.5
    return m


# ---------------------------------------------------------------- nesneler
def malzeme_kumas():
    m = bpy.data.materials.new('kumas')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*srgb_dogrusal((0.20, 0.22, 0.27)), 1)
    b.inputs['Roughness'].default_value = 0.8
    b.inputs['Sheen Weight'].default_value = 0.5
    b.inputs['Sheen Roughness'].default_value = 0.4
    return m


def giysi_ozellik(o, sinir):
    """Köşe başına işaretli mesafe (cm): > 0 kıyafetin içi. Blender m → MakeHuman cm (y = z·100)."""
    v = np.empty(len(o.data.vertices) * 3, np.float32)
    o.data.vertices.foreach_get('co', v)
    v = v.reshape(-1, 3) * 100
    y, x = v[:, 2], np.abs(v[:, 0])
    a, u, xm = sinir['sort']
    d = np.minimum(np.minimum(y - a, u - y), xm - x)  # eller şort hizasında: yatay sınırla dışarıda
    if 'ust' in sinir:
        a2, u2, yan = sinir['ust']
        d = np.maximum(d, np.minimum(np.minimum(y - a2, u2 - y), yan - x))
    at = o.data.attributes.new('giysi', 'FLOAT', 'POINT')
    at.data.foreach_set('value', d.astype(np.float32))


def govde_yukle(s, yol, kil, gozler, ad='govde', giysi=None):
    v, f = [], []
    with open(yol, encoding='utf-8') as d:
        for satir in d:
            if satir.startswith('v '):
                v.append(bl([float(x) for x in satir.split()[1:4]]))
            elif satir.startswith('f '):
                f.append([int(x) - 1 for x in satir.split()[1:]])
    me = bpy.data.meshes.new(ad)
    me.from_pydata([tuple(x) for x in v], [], f)
    me.validate()
    # Normaller dışa dönük ve tutarlı (V2: yakın çekimde çokgen kenarı seçilmesin)
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    o = bpy.data.objects.new(ad, me)
    s.collection.objects.link(o)
    o.data.materials.append(kil)
    if giysi:
        giysi_ozellik(o, giysi)
    alt = o.modifiers.new('yumusat', 'SUBSURF')
    alt.levels = 2
    alt.render_levels = 2
    alt.quality = 4
    for c, r in gozler:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r / 100.0 * 0.98, location=bl(c), segments=24, ring_count=12)
        g = bpy.context.active_object
        g.data.shade_smooth()
        g.data.materials.append(kil)
        g.name = 'goz'
    return o


def temizle(*onekler):
    for o in list(bpy.data.objects):
        if any(o.name.startswith(x) for x in onekler):
            bpy.data.objects.remove(o, do_unlink=True)


def serit(s, kesit, kamera_yon, mezura, metal, govde_merkez):
    """Kesit yolundan 3B mezura: genişlik 1,5 cm, gövdeden 1 mm dışarıda, sonunda metal kanca.
    Şerit uçları kameraya bakan tarafta biter (kanca görünür); 3 cm üst üste biner."""
    yol = [bl(p) for p in kesit['yol']]
    n = bl(kesit['normal']) - bl([0, 0, 0])
    n.normalize()
    c = bl(kesit['merkez'])
    # Kameraya en çok bakan noktadan başla
    on = max(range(len(yol)), key=lambda i: -((yol[i] - c).normalized().dot(kamera_yon)))
    yol = yol[on:] + yol[:on]
    L = sum((yol[(i + 1) % len(yol)] - yol[i]).length for i in range(len(yol)))
    adim = L / len(yol)
    tasma = int(0.03 / adim)
    noktalar = []
    for i in range(len(yol) + tasma):
        p = yol[i % len(yol)]
        disa = (p - c) - n * (p - c).dot(n)
        disa.normalize()
        ek = 0.001 + (0.0009 if i >= len(yol) else 0.0) + 0.0007 * i / (len(yol) + tasma)  # üst üste binen uç bir kat dışarıda
        noktalar.append((p + disa * ek, disa))
    kv, ky, uv = [], [], []
    yari = 0.0075
    s_top = 0.0
    for i, (p, d) in enumerate(noktalar):
        if i:
            s_top += (p - noktalar[i - 1][0]).length
        kv += [p - n * yari, p + n * yari]
        uv += [(s_top / 0.10, 0.0), (s_top / 0.10, 1.0)]
    for i in range(len(noktalar) - 1):
        ky.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
    me = bpy.data.meshes.new('serit')
    me.from_pydata([tuple(x) for x in kv], [], ky)
    uvl = me.uv_layers.new(name='UV')
    for poly in me.polygons:
        for li in poly.loop_indices:
            uvl.data[li].uv = uv[me.loops[li].vertex_index]
    me.shade_smooth()
    o = bpy.data.objects.new('serit', me)
    s.collection.objects.link(o)
    o.data.materials.append(mezura)
    kal = o.modifiers.new('kalinlik', 'SOLIDIFY')
    kal.thickness = 0.0005
    kal.offset = 1.0
    # Metal kanca: şeridin ucunda küçük kıvrık levha
    p, d = noktalar[-1]
    t = (noktalar[-1][0] - noktalar[-2][0]).normalized()
    bpy.ops.mesh.primitive_cube_add(size=1, location=p + d * 0.0025 + t * 0.002)
    k = bpy.context.active_object
    k.name = 'serit_kanca'
    k.scale = (1, 1, 1)
    m = k.matrix_world.copy()
    eks_x, eks_y, eks_z = t, d, n
    from mathutils import Matrix
    R = Matrix((eks_x, eks_y, eks_z)).transposed().to_4x4()
    k.matrix_world = Matrix.Translation(p + d * 0.003 + t * 0.003) @ R @ Matrix.Diagonal((0.006, 0.005, 0.017, 1))
    k.data.materials.append(metal)
    bev = k.modifiers.new('pah', 'BEVEL')
    bev.width = 0.0008
    bev.segments = 2
    return o


def isaret_koy(s, kesit, malz):
    c = bl(kesit['merkez'])
    sonuc = []
    for ad, p in kesit['isaret']:
        q = bl(p)
        d = q - c
        d.normalize()
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.0045, location=q + d * 0.004, segments=16, ring_count=8)
        o = bpy.context.active_object
        o.name = 'isaret'
        o.data.shade_smooth()
        o.data.materials.append(malz)
        sonuc.append((ad, o.location.copy()))
    return sonuc


def _duz_sekil(s, ad, noktalar2, merkez, ex, ey, ileri, malz, geri=0.0):
    """2B çokgen (m) → kameraya bakan düz yüz. geri > 0: kameradan uzaklaştır (kontur arkada kalır)."""
    kv = [merkez + ex * x + ey * y + ileri * geri for x, y in noktalar2]
    me = bpy.data.meshes.new(ad)
    me.from_pydata([tuple(p) for p in kv], [], [list(range(len(kv)))])
    o = bpy.data.objects.new(ad, me)
    s.collection.objects.link(o)
    o.data.materials.append(malz)
    o.visible_shadow = False
    return o


def _ok2(L, w, bas_u, bas_g, kontur=0.0):
    """Kuyruk (0,0) → uç (L,0) ok çokgeni; kontur > 0 ise her yöne genişletilmiş."""
    k = kontur
    g = w / 2 + k
    bu = bas_u + k * 1.6
    bg = bas_g / 2 + k
    return [(-k, -g), (L - bu, -g), (L - bu, -bg), (L + k * 1.8, 0), (L - bu, bg), (L - bu, g), (-k, g)]


def hata_ok(s, kuyruk, uc, ileri, malz, olcek):
    on = -ileri * 0.4  # gövdenin önüne (ortografik: görüntüde yer değişmez)
    d = uc - kuyruk
    d = d - ileri * d.dot(ileri)
    L = d.length
    d.normalize()
    dy = ileri.cross(d)
    dy.normalize()
    w = olcek * 0.018
    for ad, m, k, geri in (('hata_ok_k', malz[1], olcek * 0.006, 0.002), ('hata_ok', malz[0], 0.0, 0.0)):
        _duz_sekil(s, ad, _ok2(L, w, w * 2.6, w * 3.2, k), kuyruk + on, d, dy, ileri, m, geri)


def hata_halka(s, merkez, r, ileri, malz, olcek):
    on = -ileri * 0.4
    sag = Vector((0, 0, 1)).cross(ileri)
    sag.normalize()
    yuk = ileri.cross(sag)
    w = olcek * 0.014
    n = 64
    for ad, m, k, geri in (('hata_halka_k', malz[1], olcek * 0.005, 0.002), ('hata_halka', malz[0], 0.0, 0.0)):
        dis = [((r + w / 2 + k) * math.cos(2 * math.pi * i / n), (r + w / 2 + k) * math.sin(2 * math.pi * i / n)) for i in range(n)]
        ic = [((r - w / 2 - k) * math.cos(2 * math.pi * i / n), (r - w / 2 - k) * math.sin(2 * math.pi * i / n)) for i in range(n)]
        kv = [merkez + on + sag * x + yuk * y + ileri * geri for x, y in dis + ic]
        yuz = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        me = bpy.data.meshes.new(ad)
        me.from_pydata([tuple(p) for p in kv], [], yuz)
        o = bpy.data.objects.new(ad, me)
        s.collection.objects.link(o)
        o.data.materials.append(m)
        o.visible_shadow = False


def hata_isareti(s, dogru, yanlis, ileri, malz, olcek):
    """Hatanın yerini gösteren kırmızı ok ya da halka (V2):
    egik → şeridin doğru düzlemden en çok saptığı görünür noktayı sapma yönünden gösteren ok;
    cok_yukarida / cok_asagida → yanlış şeritten doğru yüksekliğe ok; karin_icerde → içe çekilmiş karnın çevresinde halka."""
    tur = yanlis.get('tur')
    c = bl(dogru['merkez'])
    n = bl(dogru['normal']) - bl([0, 0, 0])
    n.normalize()
    yol = [bl(p) for p in yanlis['yol']]
    cw = bl(yanlis['merkez'])
    nw = bl(yanlis['normal']) - bl([0, 0, 0])
    nw.normalize()

    def gorunur(p):
        o = (p - cw) - nw * (p - cw).dot(nw)
        return o.normalized().dot(-ileri) if o.length > 1e-6 else 0
    adaylar = [p for p in yol if gorunur(p) > 0.35] or yol
    if tur == 'egik':
        p = max(adaylar, key=lambda q: abs((q - c).dot(n)))
        sp = 1 if (p - c).dot(n) > 0 else -1
        uc = p + n * sp * 0.013
        hata_ok(s, uc + n * sp * olcek * 0.16, uc, ileri, malz, olcek)
    elif tur in ('cok_yukarida', 'cok_asagida'):
        p = max(adaylar, key=gorunur)
        kay = (p - c).dot(n)
        yon = -n if kay > 0 else n
        kuyruk = p + yon * 0.011
        uc = p + yon * max(0.02, abs(kay) - 0.004)
        hata_ok(s, kuyruk, uc, ileri, malz, olcek)
    elif tur == 'karin_icerde':
        p = max(adaylar, key=gorunur)
        hata_halka(s, p - Vector((0, 0, 0.03)), olcek * 0.16, ileri, malz, olcek)


# ---------------------------------------------------------------- kamera ve izdüşüm
def kamera(co, merkez, aci, yukseklik, olcek, kayma=0.0):
    a, e = math.radians(aci), math.radians(yukseklik)
    co.rotation_euler = (math.radians(90) - e, 0, a)
    ileri = Vector((-math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), -math.sin(e)))
    sag = Vector((math.cos(a), math.sin(a), 0))
    co.location = merkez - ileri * 6.0 + sag * kayma
    co.data.ortho_scale = olcek
    co.data.clip_start, co.data.clip_end = 0.1, 20
    bpy.context.view_layer.update()
    return ileri


def iz(s, co, p):
    x, y, z = world_to_camera_view(s, co, p)
    return [round(x, 5), round(1 - y, 5), z]


def elips_iz(s, co, el):
    c = bl(el['merkez'])
    e1 = bl(el['e1']) - bl([0, 0, 0])
    e2 = bl(el['e2']) - bl([0, 0, 0])
    A, B = c + e1 * el['a'], c + e2 * el['b']  # e1, e2 zaten m/cm ölçeğinde (bl ÷100): a cm → a/100 m
    pc, pa, pb = iz(s, co, c), iz(s, co, A), iz(s, co, B)
    # [cx, cy, ax, ay, bx, by, da, db]: nokta(θ) = c + cosθ·a + sinθ·b ; derinlik(θ) = cosθ·da + sinθ·db (<0 önde)
    return [pc[0], pc[1], round(pa[0] - pc[0], 5), round(pa[1] - pc[1], 5), round(pb[0] - pc[0], 5), round(pb[1] - pc[1], 5),
            round(pa[2] - pc[2], 5), round(pb[2] - pc[2], 5)]


def cek(s, yol, w, h):
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.resolution_percentage = 100
    s.render.filepath = yol
    bpy.ops.render.render(write_still=True)


# ---------------------------------------------------------------- ana
def main():
    tur, secili, ornek = arg()
    with open(os.path.join(CIKTI, 'geo.json'), encoding='utf-8') as f:
        geo = json.load(f)
    os.makedirs(RENDER, exist_ok=True)
    iz_yol = os.path.join(RENDER, 'izdusum.json')
    izd = json.load(open(iz_yol, encoding='utf-8')) if os.path.exists(iz_yol) else {'govde': {}, 'yakin': {}}
    s, co = sahne_kur(ornek)
    kil, mez, met, isr, kum = malzeme_kil(), malzeme_mezura(), malzeme_metal(), malzeme_isaret(), None
    hata = malzeme_hata()

    def kadraj(cins, H):
        """Cinsiyet başına sabit kadraj (çapraz solma ve döndürme için bütün varyantlar aynı kamerada):
        dönme ekseni pelvisten geçer; ölçek en kilolu varyantın 12 açıdaki en geniş izdüşümüne göre."""
        vs = [x for x in geo['varyantlar'] if x['cins'] == cins]
        pivot = Vector((0, -vs[-1]['pivot_z'] / 100.0, H * 0.505))
        temizle('govde', 'goz', 'giysi')
        o = govde_yukle(s, os.path.join(CIKTI, vs[-1]['obj']), kil, [])
        noktalar = [o.matrix_world @ p.co for p in list(o.data.vertices)[::5]]
        olcek = H * 1.10
        for k in range(len(ACILAR)):
            ileri = kamera(co, pivot, ACILAR[k], YUKSEKLIK_ON, olcek)
            sag = Vector((math.cos(math.radians(ACILAR[k])), math.sin(math.radians(ACILAR[k])), 0))
            gen = max(abs((p - pivot).dot(sag)) for p in noktalar) * 2 * 1.06
            olcek = max(olcek, gen * GOVDE_H / GOVDE_W)
        return pivot, olcek

    if tur == 'kontrol':
        # Render etmeden yalnızca izdüşüm kontrol değerleri (testler uygulamanın formülünü bununla karşılaştırır)
        for cins in ('e', 'k'):
            km = izd['kamera'][cins]
            pivot = Vector(km['merkez'])
            v = next(x for x in geo['varyantlar'] if x['cins'] == cins)
            s.render.resolution_x, s.render.resolution_y = GOVDE_W, GOVDE_H
            kontrol = {}
            for k in (0, 1, 3):
                kamera(co, pivot, ACILAR[k], YUKSEKLIK_ON, km['olcek'])
                kontrol[k] = {b: elips_iz(s, co, x['elips']) for b, x in v['bolge'].items() if b in ('bel', 'kol')}
            izd['govde'][v['id']] = kontrol
        json.dump(izd, open(iz_yol, 'w', encoding='utf-8'))
        print('kontrol yazıldı', flush=True)

    if tur in ('hepsi', 'govde'):
        izd.setdefault('kamera', {})
        kadrajlar = {}
        for cins, boy in (('e', 176), ('k', 162)):
            H = boy / 100.0
            if secili and cins in izd['kamera']:
                # Kısmi yeniden render: kayıtlı kamerayı kullan (bütün varyantlar aynı kadrajda kalmalı)
                pivot, olcek = Vector(izd['kamera'][cins]['merkez']), izd['kamera'][cins]['olcek']
            else:
                pivot, olcek = kadraj(cins, H)
            kadrajlar[cins] = (pivot, olcek)
            # Uygulama halkaları bu değerlerle kendisi izdüşürür (js/manken.js → izdus)
            izd['kamera'][cins] = {'merkez': [round(x, 5) for x in pivot], 'olcek': round(olcek, 5), 'en': GOVDE_W, 'boy': GOVDE_H,
                                   'yukseklik': YUKSEKLIK_ON, 'acilar': ACILAR}
            print('kadraj', cins, izd['kamera'][cins], flush=True)
        for v in geo['varyantlar']:
            if secili and v['id'] not in secili:
                continue
            temizle('govde', 'goz', 'giysi')
            govde_yukle(s, os.path.join(CIKTI, v['obj']), kil, v['gozler'], giysi=v['giysi'])
            pivot, olcek = kadrajlar[v['cins']]
            kontrol = {}
            for k, aci in enumerate(ACILAR):
                kamera(co, pivot, aci, YUKSEKLIK_ON, olcek)
                cek(s, os.path.join(RENDER, f"{v['id']}-{k:02d}.png"), GOVDE_W, GOVDE_H)
                if k in (0, 1, 3):  # testler: uygulamanın izdüşümü Blender'ınkiyle aynı mı?
                    kontrol[k] = {b: elips_iz(s, co, x['elips']) for b, x in v['bolge'].items() if b in ('bel', 'kol')}
            izd['govde'][v['id']] = kontrol
            json.dump(izd, open(iz_yol, 'w', encoding='utf-8'))
            print('çekildi', v['id'], flush=True)

    if tur in ('hepsi', 'yakin'):
        for cins, bolgeler in geo['yakin'].items():
            for b, y in bolgeler.items():
                if secili and f'{cins}-{b}' not in secili:
                    continue
                v = next(x for x in geo['varyantlar'] if x['id'] == y['varyant'])
                for hal in [h for h in ('dogru', 'yanlis', 'yanlis2') if h in y]:
                    k = y[hal]
                    temizle('govde', 'goz', 'serit', 'isaret', 'giysi', 'hata')
                    govde_yukle(s, os.path.join(CIKTI, k.get('obj') or v['obj']), kil, v['gozler'], giysi=v['giysi'])
                    c = bl(k['elips']['merkez'])
                    # Uzuvlarda kesit küçük: çerçeve en az 34 cm; gövdede halkanın ~1,9 katı
                    a = k['elips']['a'] / 100.0
                    olcek = 2 * a * 1.75 if b in ('gogus', 'bel', 'karin', 'kalca') else max(0.34, 2 * a * 2.6)
                    ileri = kamera(co, c, ACI_34, YUKSEKLIK_YAKIN, olcek)
                    serit(s, k, ileri, mez, met, c)
                    if hal != 'dogru':
                        hata_isareti(s, y['dogru'], k, ileri, hata, olcek)
                    isaretler = isaret_koy(s, y['dogru'], isr)
                    ad = f'{cins}-{b}-{hal}'
                    cek(s, os.path.join(RENDER, ad + '.png'), YAKIN_W, YAKIN_H)
                    izd['yakin'][ad] = {'tur': k.get('tur', 'dogru'), 'isaret': [[a, iz(s, co, p)[:2]] for a, p in isaretler]}
                    json.dump(izd, open(iz_yol, 'w', encoding='utf-8'))
                    print('çekildi', ad, flush=True)


main()
