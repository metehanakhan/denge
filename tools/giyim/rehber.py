"""Ölçü rehberi klipleri (Bul · Sar · Oku · hata): python3 tools/giyim/rehber.py <cins>-<bölge>-<adım> … [--ornek 16] [--boy 720] [--kare 0,12] [--cikti klasör]
Adımlar: bul (ölçü yeri parlar), sar (mezura önden başlayıp sarılır), oku (uç uca gelen yer, yakın), hata (kaymış ya da eğik mezura).

Model ekseni etrafında yavaşça sağa sola döner; ışık ve kamera yerinde kalır. Dönüş ve parlama aynı sinüsten geldiği için
döngünün başı ile sonu birleşir. Sar dışındaki adımlar çeyrek dönüşte simetriktir: yarısı çizilir, öteki yarısı aynıdır.
Paketleme: tools/giyim/rehber_paketle.py (mavi sahne, webm ve mp4). Önce tools/giyim/uret.py'nin gerekleri."""
import json
import math
import os
import sys
import time

KOK = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, KOK)
CIKTI = os.path.join(KOK, 'cikti', 'rehber')
HIZ = 25  # kare/sn
SURE = {'bul': 4, 'oku': 4, 'hata': 4, 'sar': 6}
SARI, KIRMIZI = '#FFC64B', '#FF3D2E'


def kareler(adim):
    """Çizilecek kare sıraları. Simetrik adımlarda t = −T/4 … T/4 yeter (paketleyici aynalar)."""
    n = SURE[adim] * HIZ
    return list(range(n)) if adim == 'sar' else list(range(n // 2 + 1))


def evre(adim, i):
    """Karenin döngüdeki yeri (0–1)."""
    n = SURE[adim] * HIZ
    return i / n if adim == 'sar' else i / n - .25


def yumusak(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


# ---------------------------------------------------------------- ölçü yerleri
def boyun_yeri(G, b, gv):
    """Boynun ön eğrisinden: köprücük çukuru (en içerideki yer) ile çene altı kıvrımı arası. Gırtlak çıkıntısı bunun üst yarısında;
    erkekte mezura çıkıntının hemen altından, kadında boynun en ince yerinden geçer."""
    import bpy
    from mathutils import Vector as V
    dg = bpy.context.evaluated_depsgraph_get()
    t = G.BVHTree.FromObject(gv.evaluated_get(dg), dg)
    z = b['kemik']['neck01'][0][1] / 100 - .045
    e = []
    while z < b['kemik']['head'][0][1] / 100 + .05:
        q = t.ray_cast(V((.0005, -.8, z)), V((0, 1, 0)))[0]
        e.append((z, q.y if q else 0))
        z += .002
    i = max(range(5, len(e)), key=lambda i: e[i - 5][1] - e[i][1])  # 1 cm'de en çok öne çıkan yer: çene altı
    cene = e[i - 4][0]
    cukur = max((q for q in e if q[0] < cene), key=lambda q: q[1])[0]
    return cukur, cene


BOLGE = {
    # genlik: sağa sola dönüş (derece); cerceve: kare kadrajın eni (m); en: mezura eni; dz: kadraj merkezi (ölçü yerine göre)
    'boyun': dict(genlik=32, cerceve=.30, en=.015, dz=-.008, yuk=3, kur=dict(bas=16), hata_z=-.030, hata_egim=-.004),
}


def yer(G, b, gv, ad):
    """Ölçü yeri: {z, egim, isaret: [(x, z)…] (gövdenin önünde), eksen: (x, y)}; hepsi metre."""
    if ad == 'boyun':
        c, u = boyun_yeri(G, b, gv)
        g = c + .66 * (u - c)  # gırtlak çıkıntısı
        k = b['cins'] == 'k'
        y = -(b['kemik']['neck02'][0][2]) / 100
        eg = .010 if k else .021  # önde hafif aşağı: arkada omuz kasının üstünden geçer
        return dict(z=c + (.45 if k else .47) * (u - c) + eg, egim=eg, isaret=[(0, g if not k else c + .45 * (u - c))], eksen=(0, y), girtlak=g)
    raise KeyError(ad)


def girtlak(gv, x, yaricap=.011, boy=.0055):
    """Erkekte gırtlak çıkıntısı: küçük, yumuşak bir tümsek (işaret gerçek yerini göstersin)."""
    me = gv.data
    for v in me.vertices:
        if v.co.y < x['eksen'][1] and abs(v.co.x) < .05:
            u = (v.co.x / yaricap) ** 2 + ((v.co.z - x['girtlak']) / (yaricap * 1.35)) ** 2
            if u < 9:
                v.co.y -= boy * math.exp(-u / 2)
    me.update()


# ---------------------------------------------------------------- malzemeler
def isilti(G, ad, renk, guc=2.2):
    """Kenarları eriyen ışıltı: opaklık köşe özniteliğinden (sol) ve kareye göre 'guc' düğmesinden gelir."""
    import bpy
    m = bpy.data.materials.new(ad)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    a = n.new('ShaderNodeAttribute')
    a.attribute_name = 'sol'
    v = n.new('ShaderNodeValue')
    v.name = 'guc'
    c = n.new('ShaderNodeMath')
    c.operation = 'MULTIPLY'
    e = n.new('ShaderNodeEmission')
    e.inputs[0].default_value = (*G.dog(renk), 1)
    e.inputs[1].default_value = guc
    s = n.new('ShaderNodeBsdfTransparent')
    x = n.new('ShaderNodeMixShader')
    o = n.new('ShaderNodeOutputMaterial')
    l.new(a.outputs['Fac'], c.inputs[0])
    l.new(v.outputs[0], c.inputs[1])
    l.new(c.outputs[0], x.inputs[0])
    l.new(s.outputs[0], x.inputs[1])
    l.new(e.outputs[0], x.inputs[2])
    l.new(x.outputs[0], o.inputs[0])
    return m, v


def acilir(m):
    """Mezura malzemesine açılma: 'uz' özniteliği 'acik' değerini geçince ve 'solgun' arttıkça saydam."""
    n, l = m.node_tree.nodes, m.node_tree.links
    o = next(q for q in n if q.type == 'OUTPUT_MATERIAL')
    eski = o.inputs[0].links[0].from_socket
    a = n.new('ShaderNodeAttribute')
    a.attribute_name = 'uz'
    v, s = n.new('ShaderNodeValue'), n.new('ShaderNodeValue')
    k = n.new('ShaderNodeMath')
    k.operation = 'LESS_THAN'
    c = n.new('ShaderNodeMath')
    c.operation = 'MULTIPLY'
    t = n.new('ShaderNodeBsdfTransparent')
    x = n.new('ShaderNodeMixShader')
    l.new(a.outputs['Fac'], k.inputs[0])
    l.new(v.outputs[0], k.inputs[1])
    l.new(k.outputs[0], c.inputs[0])
    l.new(s.outputs[0], c.inputs[1])
    l.new(c.outputs[0], x.inputs[0])
    l.new(t.outputs[0], x.inputs[1])
    l.new(eski, x.inputs[2])
    l.new(x.outputs[0], o.inputs[0])
    v.outputs[0].default_value = 2
    s.outputs[0].default_value = 1
    return v, s


def oznitelik(o, ad, f):
    import numpy as np
    d = np.array([f(v.co) for v in o.data.vertices], np.float32)
    (o.data.attributes.get(ad) or o.data.attributes.new(ad, 'FLOAT', 'POINT')).data.foreach_set('value', d)


def parilti(G, gv, x, en, m, eks):
    """Ölçü yerini saran ışıltılı kuşak: ortası dolu, altı ve üstü eriyen üç sıralı bant."""
    import bpy
    from mathutils import Vector as V
    KO, F = [], []
    S = (-1, -.55, -.2, .2, .55, 1)
    halka = []
    dg = bpy.context.evaluated_depsgraph_get()
    t = G.BVHTree.FromObject(gv.evaluated_get(dg), dg)
    n = 144
    for i in range(n):
        a = 2 * math.pi * i / n
        d = V((math.sin(a), -math.cos(a), 0))
        for s in S:
            z = x['z'] - x['egim'] * math.cos(a) + s * en / 2
            q, _n, _i, _u = t.ray_cast(V((eks[0], eks[1], z)) + d * .5, -d)
            KO.append(tuple((q if q is not None else V((eks[0], eks[1], z))) + d * .0016))
        halka.append(a)
    k = len(S)
    for i in range(n):
        j = (i + 1) % n
        for q in range(k - 1):
            F.append((i * k + q, j * k + q, j * k + q + 1, i * k + q + 1))
    o = G._nesne('parilti', KO, F, m)
    import numpy as np
    d = np.array([math.exp(-(S[i % k] / .5) ** 2) for i in range(len(KO))], np.float32)
    o.data.attributes.new('sol', 'FLOAT', 'POINT').data.foreach_set('value', d)
    o.visible_shadow = False
    return o


def isaret(G, gv, p, m_ic, m_dis, r=.0052):
    """Nirengi noktası: yüzeye yapışık parlak düğme ve çevresinde eriyen hale."""
    import bpy
    import numpy as np
    from mathutils import Vector as V
    dg = bpy.context.evaluated_depsgraph_get()
    t = G.BVHTree.FromObject(gv.evaluated_get(dg), dg)
    q, nr, _i, _u = t.ray_cast(V((p[0], -.8, p[1])), V((0, 1, 0)))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=40, ring_count=20)
    o = bpy.context.active_object
    o.scale = (r, r, r * .45)
    o.rotation_euler = nr.to_track_quat('Z', 'Y').to_euler()
    o.location = q
    o.data.materials.append(m_ic)
    o.data.shade_smooth()
    KO, F, D = [], [], []
    e1 = nr.orthogonal().normalized()
    e2 = nr.cross(e1)
    H = (0, 1.0, 1.7, 2.6, 3.4)
    for h in H:
        for i in range(36):
            a = 2 * math.pi * i / 36
            c = q + (e1 * math.cos(a) + e2 * math.sin(a)) * r * h
            y = t.find_nearest(c)
            KO.append(tuple(y[0] + y[1] * .0014))
            D.append(max(0, 1 - h / 3.4) ** 1.5 * .8)
    for j in range(len(H) - 1):
        for i in range(36):
            F.append((j * 36 + i, j * 36 + (i + 1) % 36, (j + 1) * 36 + (i + 1) % 36, (j + 1) * 36 + i))
    k = G._nesne('hale', KO, F, m_dis)
    k.data.attributes.new('sol', 'FLOAT', 'POINT').data.foreach_set('value', np.array(D, np.float32))
    k.visible_shadow = False
    return q


# ---------------------------------------------------------------- sahne
def yap(ad, ornek=16, boy=720, secili=None, cikti=CIKTI):
    import bpy
    import numpy as np
    from mathutils import Vector as V
    import giysi as G
    import manken as M
    import importlib.util
    sp = importlib.util.spec_from_file_location('giyim_uret', os.path.join(KOK, 'uret.py'))  # tools/manken/uret.py ile adı aynı
    U = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(U)
    G.sahne(ornek, boy, boy)
    s = bpy.context.scene
    s.render.use_persistent_data = True
    s.cycles.max_bounces = 3
    s.cycles.transparent_max_bounces = 16
    cins, bolge, adim = ad.split('-')
    A = BOLGE[bolge]
    b = M.kur(cins, 5, **A.get('kur', {}))
    gv = G.govde_nesne(b, G.ten(b))
    G.ayrinti_sil(b, gv, gogus=cins == 'k')
    if cins == 'k':
        G.gogus_yumusat(b, gv)
    x = yer(G, b, gv, bolge)
    if bolge == 'boyun' and cins == 'e':
        girtlak(gv, x)
    G.sac(b, gv)
    H, kz = b['H'] / 100, b['kasik'] / 100
    U.sort(G, b, gv, H, kz, cins)
    kz0 = x['z']  # kadraj her adımda aynı yerde
    if adim == 'hata':
        x = dict(x, z=x['z'] + A.get('hata_z', 0), egim=A.get('hata_egim', -.022))
    en, eks = A['en'], x['eksen']
    guc = []
    acik = None
    if adim in ('bul', 'sar'):
        m, v = isilti(G, 'kusak', '#FFB52E', 3.4)
        parilti(G, gv, x, en * 2.6, m, eks)
        guc.append((v, 1.0 if adim == 'bul' else .7))
    if adim == 'bul':
        m, v = isilti(G, 'hale', '#FFE08A', 3.0)
        guc.append((v, 1.0))
        for p in x['isaret']:
            isaret(G, gv, p, G.duz('nokta', '#FFFFFF', .3, 0, 1.6), m, A.get('nokta', .0052))
    if adim != 'bul':
        renk = KIRMIZI if adim == 'hata' else SARI
        mz, mc = G.duz('mezura', renk, .42), G.duz('cizgi', '#3A2A10' if adim != 'hata' else '#5A0E08', .7)
        o, KP, KN = G.mezura_halka([gv], x['z'], en, mz, egim=x['egim'], pay=.0022, eks=eks, yari=.5)
        c = G.cizgiler(KP, KN, en, mc)
        for q in (o, c):
            oznitelik(q, 'uz', lambda p: (math.atan2(p.x - eks[0], -(p.y - eks[1])) / (2 * math.pi)) % 1.0 * .998 + .001)
        # Metal 0 ucu önde: şerit oradan başlar, tam turda yanına döner
        w = .009
        t0 = (KP[1] - KP[0]).normalized()
        KO = [tuple(KP[0] + t0 * a + KN[0] * d + V((0, 0, en * h))) for d in (.0010, .0036) for a, h in ((-w, -.06), (w * .35, -.06), (w * .35, 1.06), (-w, 1.06))]
        uc = G._nesne('uc', KO, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (0, 3, 2, 1)], G.duz('metal', '#D9DEE8', .25, 1))
        uc.modifiers.new('b', 'BEVEL').width = .0008
        if adim == 'sar':
            acik = [acilir(q) for q in (mz, mc)]
            ucm = acilir(uc.data.materials[0])
        if adim == 'oku':
            m, v = isilti(G, 'okuma', '#FFFFFF', 3.0)
            guc.append((v, .9))
            r = en * 1.35
            KO, F, D = [], [], []
            for h in (0, .4, .7, 1):
                for i in range(40):
                    a = 2 * math.pi * i / 40
                    KO.append(tuple(KP[0] + V((0, 0, en / 2)) + KN[0] * .0050 + t0 * math.cos(a) * r * h + V((0, 0, math.sin(a) * r * h))))
                    D.append({0: 0, .4: .05, .7: .42, 1: 0}[h])
            for j in range(3):
                for i in range(40):
                    F.append((j * 40 + i, j * 40 + (i + 1) % 40, (j + 1) * 40 + (i + 1) % 40, (j + 1) * 40 + i))
            k = G._nesne('okuma', KO, F, m)
            k.data.attributes.new('sol', 'FLOAT', 'POINT').data.foreach_set('value', np.array(D, np.float32))
            k.visible_shadow = False
    # Döner tabla: ışık ve kamera dışında her şey
    tabla = bpy.data.objects.new('tabla', None)
    s.collection.objects.link(tabla)
    tabla.location = (eks[0], eks[1], 0)
    bpy.context.view_layer.update()
    for o in list(s.collection.objects):
        if o.type not in ('LIGHT', 'CAMERA') and o != tabla and o.parent is None:
            o.parent = tabla
            o.matrix_parent_inverse = tabla.matrix_world.inverted()
    yakin = .62 if adim == 'oku' else 1
    G.kamera((eks[0], eks[1], kz0 + A['dz'] * yakin), A['cerceve'] * yakin, A.get('aci', 0), A['yuk'])
    genlik = A['genlik'] * (.55 if adim == 'oku' else 1)
    os.makedirs(os.path.join(cikti, ad), exist_ok=True)
    for i in kareler(adim) if secili is None else secili:
        u = evre(adim, i)
        tabla.rotation_euler = (0, 0, math.radians(genlik * math.sin(2 * math.pi * u)))
        nabiz = .62 + .38 * math.cos(4 * math.pi * u)
        for v, g in guc:
            v.outputs[0].default_value = nabiz * g
        if acik:
            # 0,3 sn'de uç belirir, 0,5–3,1 sn sarılır, 5,5–6 sn söner
            t = u * SURE['sar']
            sol = yumusak((t - .1) / .3) * (1 - yumusak((t - 5.45) / .45))
            for v, k in acik:
                v.outputs[0].default_value = yumusak((t - .5) / 2.6) * 1.001
                k.outputs[0].default_value = sol
            ucm[1].outputs[0].default_value = sol
            guc[0][0].outputs[0].default_value = .7 * nabiz * (1 - yumusak((t - .5) / 1.6) + yumusak((t - 5.45) / .5))
        yol = os.path.join(cikti, ad, f'{i:03d}.png')
        if secili is None and os.path.exists(yol):
            continue
        G.cek(yol)


if __name__ == '__main__':
    a = sys.argv[1:]

    def al(k, v):
        if k in a:
            i = a.index(k)
            v = a[i + 1]
            del a[i:i + 2]
        return v
    ornek, boy, cikti, kare = int(al('--ornek', 16)), int(al('--boy', 720)), al('--cikti', CIKTI), al('--kare', '')
    for ad in a:
        t = time.time()
        yap(ad, ornek, boy, [int(q) for q in kare.split(',')] if kare else None, cikti)
        print('BITTI', ad, round(time.time() - t), 'sn', flush=True)
