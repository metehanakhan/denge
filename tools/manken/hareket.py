"""Ö TUR 1: ev kuvvet programının 8 hareketi için gerçekçi görseller (Blender 4.x, Cycles CPU, şeffaf zemin).

Manken (aynı kil ten, aynı stüdyo ışığı: render.py) MakeHuman CC0 iskeletiyle (hareket_rig.py) pozlanır; her hareketin
başlangıç (a) ve bitiş (b) pozu aynı kadrajda çekilir. Çalışan kas bölgesi gövdede mercan tonla (iskelet ağırlıkları).
Sandalye, duvar, tezgâh, basamak ve çanta basit, mat açık gri nesneler; zemine yalnız temas gölgesi düşer.

Çalıştır:  blender -b --factory-startup -P tools/manken/hareket.py -- [e09 k09] [--hareket otur-kalk,...] [--ornek 32]
Çıktı:     tools/manken/cikti/hareket/<cins>-<hareket>-<k>.png (720×480, k = 0 … KARE-1); paketleme: hareket_paketle.py

Kareler (kullanıcı, 7 Aralık: "otur-kalk animasyonu iç içe geçmiş"): iki poz üst üste soldurulmaz; a'dan b'ye KARE
ara kare çekilir (açılar doğrusal; varsa 'orta' poz t = 0,5'te ara durak), uygulamada film şeridi gibi oynar.

Açılar yan düzlemde (derece): 0 ileri (yüzün baktığı yan), 90 aşağı, -90 yukarı, 180 geri. Uzak taraf (sol) "2" ekiyle.
"""
import json
import math
import os
import sys

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

KOK = os.path.dirname(os.path.abspath(__file__))
_kaynak = open(os.path.join(KOK, 'render.py'), encoding='utf-8').read()
_kaynak = _kaynak[:_kaynak.rstrip().rfind('main()')]
exec(compile(_kaynak, os.path.join(KOK, 'render.py'), 'exec'))  # sahne_kur, malzeme_kil, govde_yukle, kamera, cek, bl …

HAREKET = os.path.join(CIKTI, 'hareket')
W, H = 720, 480
ACI, YUKSEK = -64.0, 9.0   # 3/4 yandan, hafif yukarıdan (yüz görüntünün sağına bakar)
MERCAN_K = (1.0, 0.478, 0.349)
KOL = ['upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02']
BACAK = ['upperleg01', 'upperleg02']

# Hareketler: kas = vurgulanan kemikler (".X" iki yan), nesne = sahne nesneleri, a / b pozlar.
# Poz alanları: govde, bas, kol/onkol/uyluk/baldir/ayak (+ "2" uzak yan), el / el2: 'kaydet' (FK sonucu el noktası
# hedef olarak saklanır) ya da 'hedef' (a'da saklanan noktaya iki eklemli çözüm), sabit: (kemik, uç) yatayda sabit nokta,
# zemin: gövdenin en alt noktasının yüksekliği (m).
HAREKETLER = {
    'otur-kalk': {
        'kas': ['upperleg01.X', 'upperleg02.X', 'pelvis.X'], 'nesne': ['sandalye'],
        'a': {'govde': -66, 'bas': -78, 'kol': 6, 'onkol': 2, 'uyluk': 2, 'baldir': 98, 'ayak': 0, 'sabit': ('foot.R', 'bas'), 'zemin': 0},
        # Kalkarken gövde öne eğilir (ağırlık ayaklara geçer), sonra dikleşir
        'orta': {'govde': -42, 'bas': -56, 'kol': 10, 'onkol': 6, 'uyluk': 30, 'baldir': 104, 'ayak': 0, 'sabit': ('foot.R', 'bas'), 'zemin': 0},
        'b': {'govde': -88, 'bas': -90, 'kol': 8, 'onkol': 4, 'uyluk': 90, 'baldir': 90, 'ayak': 0, 'sabit': ('foot.R', 'bas'), 'zemin': 0},
    },
    'duvar-sinav': {
        'kas': ['breast.X', 'shoulder01.X', 'upperarm01.X', 'upperarm02.X', 'lowerarm01.X'], 'nesne': ['duvar'], 'aci': -122,
        'a': {'govde': -66, 'bas': -68, 'kol': 2, 'onkol': 2, 'uyluk': 114, 'baldir': 114, 'ayak': 0, 'el': 'kaydet', 'sabit': ('foot.R', 'bas'), 'zemin': 0},
        'b': {'govde': -50, 'bas': -54, 'uyluk': 130, 'baldir': 130, 'ayak': -10, 'el': 'hedef', 'sabit': ('foot.R', 'bas'), 'zemin': 0},
    },
    'tezgah-sinav': {
        'kas': ['breast.X', 'shoulder01.X', 'upperarm01.X', 'upperarm02.X', 'lowerarm01.X'], 'nesne': ['tezgah'],
        'a': {'govde': -40, 'bas': -42, 'kol': 62, 'onkol': 62, 'uyluk': 140, 'baldir': 140, 'ayak': -14, 'el': 'kaydet', 'sabit': ('foot.R', 'bas'), 'zemin': 0},
        'b': {'govde': -24, 'bas': -26, 'uyluk': 156, 'baldir': 156, 'ayak': -26, 'el': 'hedef', 'sabit': ('foot.R', 'bas'), 'zemin': 0},
    },
    'kalca-kopru': {
        'kas': ['pelvis.X', 'upperleg01.X', 'upperleg02.X', 'spine05'], 'nesne': [],
        'a': {'govde': 186, 'bas': 184, 'kol': -3, 'onkol': -3, 'uyluk': -50, 'baldir': 58, 'ayak': 0, 'sabit': ('spine01', 'uc'), 'zemin': 0},
        'b': {'govde': 164, 'bas': 176, 'kol': 2, 'onkol': -1, 'uyluk': -16, 'baldir': 78, 'ayak': 0, 'sabit': ('spine01', 'uc'), 'zemin': 0},
    },
    'tek-kol-cekis': {
        'kas': ['upperarm01.R', 'upperarm02.R', 'shoulder01.R', 'clavicle.R', 'spine01'], 'nesne': ['sandalye-on', 'canta'],
        'a': {'govde': -14, 'bas': -10, 'kol': 92, 'onkol': 92, 'kol2': 78, 'onkol2': 84, 'uyluk': 100, 'baldir': 92, 'uyluk2': 76, 'baldir2': 98, 'ayak': 0, 'sabit': ('foot.R', 'bas'), 'zemin': 0},
        'b': {'govde': -14, 'bas': -10, 'kol': 205, 'onkol': 96, 'kol2': 78, 'onkol2': 84, 'uyluk': 100, 'baldir': 92, 'uyluk2': 76, 'baldir2': 98, 'ayak': 0, 'sabit': ('foot.R', 'bas'), 'zemin': 0},
    },
    'duvar-plank': {
        'kas': ['spine03', 'spine04', 'spine05', 'breast.X'], 'nesne': ['duvar'], 'aci': -122,
        'a': {'govde': -52, 'bas': -56, 'kol': 18, 'onkol': -88, 'uyluk': 128, 'baldir': 128, 'ayak': -12, 'el': 'kaydet', 'sabit': ('foot.R', 'bas'), 'zemin': 0},
        'b': {'govde': -48, 'bas': -52, 'uyluk': 132, 'baldir': 132, 'ayak': -14, 'el': 'hedef', 'sabit': ('foot.R', 'bas'), 'zemin': 0},
    },
    'basamak': {
        'kas': ['upperleg01.R', 'upperleg02.R', 'pelvis.R', 'lowerleg01.R'], 'nesne': ['basamak'], 'aci': -76,
        'a': {'govde': -80, 'bas': -86, 'kol': 80, 'onkol': 70, 'kol2': 100, 'onkol2': 104, 'uyluk': 34, 'baldir': 108, 'uyluk2': 94, 'baldir2': 92, 'ayak': 0, 'sabit': ('foot.R', 'bas'), 'zemin': 0},
        'b': {'govde': -90, 'bas': -90, 'kol': 96, 'onkol': 96, 'kol2': 84, 'onkol2': 82, 'uyluk': 90, 'baldir': 90, 'ayak': 0, 'sabit': ('foot.R', 'bas'), 'zemin': 'basamak'},
    },
    'superman': {
        'kas': ['spine01', 'spine02', 'spine03', 'spine04', 'spine05', 'pelvis.X'], 'nesne': [],
        'a': {'govde': 0, 'bas': 4, 'kol': -2, 'onkol': 0, 'uyluk': 180, 'baldir': 180, 'ayak': 92, 'sabit': ('root', 'bas'), 'zemin': 0},
        'b': {'govde': -3, 'bas': -12, 'kol': -22, 'onkol': -20, 'kol2': -2, 'onkol2': 0, 'uyluk': 180, 'baldir': 180, 'uyluk2': 192, 'baldir2': 194, 'ayak': 92, 'ayak2': 100, 'sabit': ('root', 'bas'), 'zemin': 0},
    },
}


KARE = 7


def ara_poz(h, t, kayit):
    """t ∈ [0, 1]: a → (orta) → b arası poz. Eksik açı aynı pozun yakın yanından ya da öbür pozdan; el: ilk kare a'nınki,
    sonrakiler b 'hedef' ise hedefe çözülür. Zemin yüksekliği doğrusal ('basamak' = a'da ölçülen basamak)."""
    duraklar = [(0.0, h['a'])] + ([(0.5, h['orta'])] if 'orta' in h else []) + [(1.0, h['b'])]
    for (t0, p0), (t1, p1) in zip(duraklar, duraklar[1:]):
        if t <= t1:
            break
    u = 0.0 if t1 == t0 else (t - t0) / (t1 - t0)
    zemin = lambda p: kayit.get('basamak_h', 0) if p['zemin'] == 'basamak' else p['zemin']  # noqa: E731
    deger = lambda p, q, k: p.get(k, p.get(k.rstrip('2'), q.get(k, q.get(k.rstrip('2')))))  # noqa: E731
    acilar = {k for p in (p0, p1) for k, v in p.items() if isinstance(v, (int, float)) and k != 'zemin'}
    p = {k: deger(p0, p1, k) + (deger(p1, p0, k) - deger(p0, p1, k)) * u for k in acilar}
    p['sabit'] = h['a']['sabit']
    p['zemin'] = zemin(p0) + (zemin(p1) - zemin(p0)) * u
    if t == 0:
        if 'el' in h['a']:
            p['el'] = h['a']['el']
    elif h['b'].get('el') == 'hedef':
        p['el'] = 'hedef'
    return p


def argumanlar():
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    ornek, secili = 32, None
    if '--ornek' in a:
        i = a.index('--ornek'); ornek = int(a[i + 1]); del a[i:i + 2]
    if '--hareket' in a:
        i = a.index('--hareket'); secili = a[i + 1].split(','); del a[i:i + 2]
    return a or ['e09', 'k09'], secili or list(HAREKETLER), ornek


def yon(a, lat=0.0):
    r = math.radians(a)
    return Vector((lat, -math.cos(r), -math.sin(r))).normalized()


def aci_bul(d):
    return math.degrees(math.atan2(-d.z, -d.y))


def guncelle():
    bpy.context.view_layer.update()


# ---------------------------------------------------------------- iskelet
def iskelet_kur(s, govde, rig):
    ad = bpy.data.armatures.new('iskelet')
    arm = bpy.data.objects.new('iskelet', ad)
    s.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    eb = {}
    for n, k in rig['kemik'].items():
        b = ad.edit_bones.new(n)
        b.head, b.tail = bl(k['bas']), bl(k['uc'])
        if (b.tail - b.head).length < 1e-4:
            b.tail = b.head + Vector((0, 0, 0.005))
        eb[n] = b
    for n, k in rig['kemik'].items():
        if k['ust']:
            eb[n].parent = eb[k['ust']]
    bpy.ops.object.mode_set(mode='OBJECT')
    for n, l in rig['agirlik'].items():
        g = govde.vertex_groups.new(name=n)
        for i, w in l:
            g.add([i], w, 'REPLACE')
    m = govde.modifiers.new('iskelet', 'ARMATURE')
    m.object = arm
    m.use_deform_preserve_volume = True
    govde.modifiers.move(govde.modifiers.find('iskelet'), 0)
    govde.parent = arm
    return arm


def kas_ozellik(govde, rig, kas):
    n = len(govde.data.vertices)
    d = np.zeros(n, np.float32)
    for k in kas:
        for ad in ([k.replace('.X', '.L'), k.replace('.X', '.R')] if k.endswith('.X') else [k]):
            for i, w in rig['agirlik'].get(ad, []):
                d[i] += w
    d = np.clip(d * 1.25, 0, 1)
    at = govde.data.attributes.get('kas') or govde.data.attributes.new('kas', 'FLOAT', 'POINT')
    at.data.foreach_set('value', d)
    govde.data.update()


def kil_kas_ekle(m):
    """Kil malzemeye 'kas' özniteliği: tenin ve kumaşın üstüne mercan ton (anatomi uygulamalarındaki gibi)."""
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    eski = b.inputs['Base Color'].links[0].from_socket
    at = nt.nodes.new('ShaderNodeAttribute')
    at.attribute_name = 'kas'
    carp = nt.nodes.new('ShaderNodeMath')
    carp.operation = 'MULTIPLY'
    carp.inputs[1].default_value = 0.82
    nt.links.new(at.outputs['Fac'], carp.inputs[0])
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    nt.links.new(carp.outputs[0], mix.inputs['Factor'])
    nt.links.new(eski, mix.inputs['A'])
    mix.inputs['B'].default_value = (*srgb_dogrusal(MERCAN_K), 1)
    nt.links.new(mix.outputs['Result'], b.inputs['Base Color'])


def poz_sifirla(arm):
    for pb in arm.pose.bones:
        pb.matrix_basis = Matrix()
    guncelle()


def yonelt(arm, n, d):
    pb = arm.pose.bones.get(n)
    if not pb:
        return
    rest = pb.bone.matrix_local.to_3x3()
    R = rest.col[1].normalized().rotation_difference(d.normalized()).to_matrix() @ rest
    M = R.to_4x4()
    M.translation = pb.head.copy()
    pb.matrix = M
    guncelle()


def dondur_kok(arm, d):
    pb = arm.pose.bones['root']
    R = Vector((0, 0, 1)).rotation_difference(d).to_matrix() @ pb.bone.matrix_local.to_3x3()
    M = R.to_4x4()
    M.translation = pb.bone.head_local.copy()
    pb.matrix = M
    guncelle()


def dunya(arm, v):
    return arm.matrix_world @ v


def yerel(arm, v):
    return arm.matrix_world.inverted() @ v


def kol_coz(arm, yan, hedef_dunya, ipucu):
    """İki eklemli çözüm: omuzdan (upperarm01 başı) el bileğine (lowerarm02 ucu) hedef noktası; dirsek ipucu yönünde."""
    pb = arm.pose.bones
    S = pb['upperarm01' + yan].head.copy()
    L1 = pb['upperarm01' + yan].length + pb['upperarm02' + yan].length
    L2 = pb['lowerarm01' + yan].length + pb['lowerarm02' + yan].length
    T = yerel(arm, hedef_dunya)
    u = T - S
    d = min(L1 + L2 - 1e-4, max(abs(L1 - L2) + 1e-4, u.length))
    u.normalize()
    w = ipucu - u * ipucu.dot(u)
    w.normalize()
    a = math.acos(max(-1, min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))))
    dirsek = S + (u * math.cos(a) + w * math.sin(a)) * L1
    for n in ('upperarm01', 'upperarm02'):
        yonelt(arm, n + yan, dirsek - S)
    for n in ('lowerarm01', 'lowerarm02', 'wrist'):
        yonelt(arm, n + yan, S + u * d - dirsek)


def el_noktasi(arm, yan):
    return dunya(arm, arm.pose.bones['lowerarm02' + yan].tail.copy())


def govde_noktalari(govde):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = govde.evaluated_get(dg)
    me = ev.to_mesh()
    v = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', v)
    ev.to_mesh_clear()
    v = v.reshape(-1, 3)
    M = np.array(govde.matrix_world)
    return v @ M[:3, :3].T + M[:3, 3]


def poz_uygula(arm, govde, p, kayit, rest_lat, foot_rest):
    poz_sifirla(arm)
    arm.location = (0, 0, 0)
    guncelle()
    dondur_kok(arm, yon(p['govde']))
    for n in ('neck01', 'neck02', 'neck03', 'head'):
        yonelt(arm, n, yon(p.get('bas', p['govde'])))
    for yan, ek in (('.R', ''), ('.L', '2')):
        uy, ba = p.get('uyluk' + ek, p['uyluk']), p.get('baldir' + ek, p['baldir'])
        for n in BACAK:
            yonelt(arm, n + yan, yon(uy, rest_lat[n + yan] * 0.7))
        for n in ('lowerleg01', 'lowerleg02'):
            yonelt(arm, n + yan, yon(ba, rest_lat[n + yan] * 0.5))
        yonelt(arm, 'foot' + yan, yon(foot_rest + p.get('ayak' + ek, p.get('ayak', 0)), rest_lat['foot' + yan]))
    # Yerleştir: sabit nokta yatayda kayıttaki yerde (ilk pozda 0), en alt nokta zemin yüksekliğinde
    kn, uc = p['sabit']
    pb = arm.pose.bones[kn]
    nokta = dunya(arm, (pb.head if uc == 'bas' else pb.tail).copy())
    hedef_y = kayit.setdefault('sabit_y', nokta.y)
    zemin = kayit.get('basamak_h', 0) if p['zemin'] == 'basamak' else float(p['zemin'])
    # Kollar yerleştirmeden önce (FK) gövdeye göre; el hedefleri dünyada olduğu için yerleştirmeden sonra çözülür
    lat_kol = {'.R': -0.22, '.L': 0.22}
    if p.get('el') != 'hedef':
        for yan, ek in (('.R', ''), ('.L', '2')):
            k, o = p.get('kol' + ek, p.get('kol', 90)), p.get('onkol' + ek, p.get('onkol', 90))
            for n in ('upperarm01', 'upperarm02'):
                yonelt(arm, n + yan, yon(k, lat_kol[yan]))
            for n in ('lowerarm01', 'lowerarm02', 'wrist'):
                yonelt(arm, n + yan, yon(o, lat_kol[yan] * 0.5))
    v = govde_noktalari(govde)
    arm.location = (0, hedef_y - nokta.y, zemin - float(v[:, 2].min()))
    guncelle()
    if p.get('el') == 'kaydet':
        kayit['el'] = {yan: el_noktasi(arm, yan) for yan in ('.R', '.L')}
    elif p.get('el') == 'hedef':
        for yan, dx in (('.R', -1), ('.L', 1)):
            kol_coz(arm, yan, kayit['el'][yan], Vector((dx * 0.6, 0.3, -1)).normalized())
        v = govde_noktalari(govde)
        arm.location.z += zemin - float(v[:, 2].min())
        guncelle()


# ---------------------------------------------------------------- nesneler
def malzeme_nesne():
    m = bpy.data.materials.new('nesne')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*srgb_dogrusal((0.78, 0.77, 0.75)), 1)
    b.inputs['Roughness'].default_value = 0.7
    return m


def kutu(ad, merkez, olcu, malz, yuvarla=0.006):
    bpy.ops.mesh.primitive_cube_add(size=1, location=merkez)
    o = bpy.context.active_object
    o.name = ad
    o.scale = olcu
    bpy.ops.object.transform_apply(scale=True)
    if yuvarla:
        bv = o.modifiers.new('pah', 'BEVEL')
        bv.width = yuvarla
        bv.segments = 3
    o.data.materials.append(malz)
    return o


def nesneleri_kur(tur, kayit, malz, v_a):
    """Nesneler a pozundaki gövdeye göre yerleşir; iki pozda da aynı kalır."""
    l = []
    ust_y = lambda: float(v_a[:, 1].max())  # noqa: E731
    if tur in ('sandalye', 'sandalye-on'):
        if tur == 'sandalye':
            # Oturak: kalça altındaki en alçak nokta; arkası sırtın arkasında
            kalca = kayit['kalca']
            yakin = v_a[(np.abs(v_a[:, 1] - kalca.y) < 0.16)]
            h = float(yakin[:, 2].min())
            y0, y1 = kalca.y - 0.24, kalca.y + 0.2
        else:
            el = kayit['el2_fk']
            h = el.z - 0.01
            y0, y1 = el.y - 0.22, el.y + 0.18
        cy, d = (y0 + y1) / 2, (y1 - y0)
        x0 = kayit['x_merkez'] if tur == 'sandalye' else kayit['el2_fk'].x
        l.append(kutu('n-oturak', (x0, cy, h - 0.025), (0.46, d, 0.05), malz, 0.01))
        for sx in (-0.2, 0.2):
            for sy in (y0 + 0.03, y1 - 0.03):
                l.append(kutu('n-ayak', (x0 + sx, sy, (h - 0.05) / 2), (0.035, 0.035, h - 0.05), malz, 0.004))
        arka_y = y1 - 0.015 if tur == 'sandalye' else y0 + 0.015
        l.append(kutu('n-arka', (x0, arka_y, h + 0.22), (0.46, 0.03, 0.44), malz, 0.01))
    elif tur == 'duvar':
        el = min(kayit['el'].values(), key=lambda p: p.y)
        y = el.y - 0.035
        l.append(kutu('n-duvar', (kayit['x_merkez'], y - 0.05, 1.2), (1.6, 0.1, 2.4), malz, 0.0))
    elif tur == 'tezgah':
        el = min(kayit['el'].values(), key=lambda p: p.y)
        h = el.z - 0.03
        l.append(kutu('n-tezgah', (kayit['x_merkez'], el.y - 0.26, h / 2), (1.3, 0.62, h), malz, 0.012))
    elif tur == 'basamak':
        h = kayit['basamak_h']
        ay = kayit['ayak_r']
        l.append(kutu('n-basamak', (kayit['x_merkez'], ay.y - 0.04, h / 2), (1.0, 0.36, h), malz, 0.012))
    return l


def canta_kur(arm, malz):
    el = el_noktasi(arm, '.R')
    o = kutu('n-canta', (el.x, el.y, el.z - 0.17), (0.12, 0.26, 0.26), malz, 0.03)
    return [o]


# ---------------------------------------------------------------- ana
def main():
    ids, secili, ornek = argumanlar()
    os.makedirs(HAREKET, exist_ok=True)
    for vid in ids:
        rig = json.load(open(os.path.join(HAREKET, f'rig-{vid}.json'), encoding='utf-8'))
        s, co = sahne_kur(ornek)
        # Temas gölgesi: gölge yakalayıcı zemin
        bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, 0))
        zemin = bpy.context.active_object
        zemin.is_shadow_catcher = True
        kil = malzeme_kil()
        kil_kas_ekle(kil)
        malz = malzeme_nesne()
        govde = govde_yukle(s, os.path.join(CIKTI, f'{vid}.obj'), kil, rig['gozler'], giysi=rig['giysi'])
        govde.modifiers['yumusat'].levels = 0  # hesaplar hızlı; çekimde render_levels 2
        gozler = [o for o in s.collection.objects if o.name.startswith('goz')]
        arm = iskelet_kur(s, govde, rig)
        for g in gozler:
            mw = g.matrix_world.copy()
            g.parent = arm
            g.parent_type = 'BONE'
            g.parent_bone = 'head'
            guncelle()
            g.matrix_world = mw
        guncelle()
        rest_lat = {pb.name: (pb.bone.tail_local - pb.bone.head_local).normalized().x for pb in arm.pose.bones}
        fr = arm.pose.bones['foot.R'].bone
        foot_rest = aci_bul((fr.tail_local - fr.head_local).normalized())
        for hid in secili:
            h = HAREKETLER[hid]
            temizle('n-')
            kas_ozellik(govde, rig, h['kas'])
            kayit = {}
            # 1) a pozu: kayıtlar (el noktaları, kalça, ayak), nesneler
            poz_uygula(arm, govde, h['a'], kayit, rest_lat, foot_rest)
            pb = arm.pose.bones
            kayit['kalca'] = dunya(arm, pb['upperleg01.R'].head.copy())
            kayit['ayak_r'] = dunya(arm, pb['foot.R'].tail.copy())
            kayit['el2_fk'] = el_noktasi(arm, '.L')
            v_a = govde_noktalari(govde)
            kayit['x_merkez'] = float((v_a[:, 0].min() + v_a[:, 0].max()) / 2)
            if 'basamak' in h['nesne']:
                ayak_r = v_a[np.abs(v_a[:, 1] - kayit['ayak_r'].y) < 0.12]
                ayak_r = ayak_r[ayak_r[:, 0] < kayit['x_merkez']]
                kayit['basamak_h'] = float(ayak_r[:, 2].min())
            nesneler = []
            for n in h['nesne']:
                if n != 'canta':
                    nesneler += nesneleri_kur(n, kayit, malz, v_a)
            # 2) iki pozun ortak kadrajı
            noktalar = [v_a]
            for t in (0.25, 0.5, 0.75, 1.0):
                poz_uygula(arm, govde, ara_poz(h, t, kayit), kayit, rest_lat, foot_rest)
                noktalar.append(govde_noktalari(govde))
            for o in nesneler:
                noktalar.append(np.array([list(o.matrix_world @ Vector(c)) for c in o.bound_box]))
            P = np.concatenate(noktalar)
            merkez = Vector(((P[:, 0].min() + P[:, 0].max()) / 2, (P[:, 1].min() + P[:, 1].max()) / 2, (P[:, 2].min() + P[:, 2].max()) / 2))
            aci = h.get('aci', ACI)
            kamera(co, merkez, aci, YUKSEK, 3.0)
            s.render.resolution_x, s.render.resolution_y = W, H
            iz2 = np.array([world_to_camera_view(s, co, Vector(p))[:2] for p in P[::7]])
            gen = (iz2[:, 0].max() - iz2[:, 0].min()) * 3.0
            yuk = (iz2[:, 1].max() - iz2[:, 1].min()) * 3.0 * H / W
            olcek = max(gen, yuk * W / H) * 1.12
            kamera(co, merkez, aci, YUKSEK, olcek)
            iz2 = np.array([world_to_camera_view(s, co, Vector(p))[:2] for p in P[::7]])
            kx = (iz2[:, 0].min() + iz2[:, 0].max()) / 2 - 0.5
            ky = (iz2[:, 1].min() + iz2[:, 1].max()) / 2 - 0.5
            sag = Vector((math.cos(math.radians(aci)), math.sin(math.radians(aci)), 0))
            ust = co.matrix_world.to_3x3() @ Vector((0, 1, 0))
            co.location += sag * kx * olcek + ust * ky * olcek * H / W
            # 3) çekim
            govde.modifiers['yumusat'].levels = 0
            for k in range(KARE):
                poz_uygula(arm, govde, ara_poz(h, k / (KARE - 1), kayit), kayit, rest_lat, foot_rest)
                temizle('n-canta')
                if 'canta' in h['nesne']:
                    canta_kur(arm, malz)
                yol = os.path.join(HAREKET, f'{rig["cins"]}-{hid}-{k}.png')
                cek(s, yol, W, H)
                print('çekildi', yol)


main()
