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
SURE = {'kart': 4, 'bul': 4, 'oku': 4, 'hata': 4, 'sar': 6}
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


# genlik: sağa sola dönüş (derece); aci0: dönüşün ortası (eksi: modelin sol yanı öne gelir); cerceve: kadrajın eni (m); en: mezura eni;
# dz: kadraj merkezi (ölçü yerine göre, m); hata: (dz, egim) ölçünün önü dz kadar kayar, egim > 0 arkası yukarı; hata_aci: hatada dönüşün ortası
def kalca_yeri(G, gv, z0):
    """Kalçanın arkada en çok çıkıntı yapan yüksekliği (iki yanın ortalaması)."""
    import bpy
    from mathutils import Vector as V
    dg = bpy.context.evaluated_depsgraph_get()
    t = G.BVHTree.FromObject(gv.evaluated_get(dg), dg)
    e = []
    for i in range(-40, 71):
        z = z0 + i * .002
        q = [t.ray_cast(V((x, .8, z)), V((0, -1, 0)))[0] for x in (-.075, .075)]
        if all(q):
            e.append((sum(p.y for p in q), z))
    m = max(e)[0]
    d = [z for y, z in e if y > m - .003]
    return max(z0 - .02, min(z0 + .06, sum(d) / len(d)))


BOLGE = {
    'boyun': dict(genlik=32, cerceve=.30, en=.015, dz=-.008, yuk=3, kur=dict(bas=16), hata=(-.030, -.004), kadin=dict(olcu=33)),
    'omuz': dict(genlik=26, cerceve=.62, en=.020, dz=-.03, yuk=6, zarf=1, hata=(0, -.042), hata_aci=-48),
    'gogus': dict(genlik=28, cerceve=.56, en=.020, dz=.0, yuk=6, hata=(0, .042), hata_aci=-48, kadin=dict(pay=.0028, zarf=1)),
    'kol': dict(genlik=26, aci0=-38, cerceve=.40, en=.016, dz=-.01, yuk=4, uzuv='kol', hata=(0, .020), r=.12, kur=dict(dirsek=26, elpay=8)),
    'onkol': dict(genlik=26, aci0=-38, cerceve=.36, en=.015, dz=-.03, yuk=4, uzuv='kol', hata=(-.085, 0), r=.10, kur=dict(dirsek=26, elpay=8)),
    'bilek': dict(genlik=30, aci0=-45, cerceve=.26, en=.012, dz=-.02, yuk=4, uzuv='kol', hata=(.045, 0), r=.07, kur=dict(dirsek=26, elpay=8)),
    'bel': dict(genlik=28, cerceve=.54, en=.020, dz=.0, yuk=6, hata=(0, -.042), hata_aci=-62, hata_kur=dict(kol=30, geri=-52, onkol=0)),
    'karin': dict(genlik=28, cerceve=.54, en=.020, dz=.02, yuk=6, hata=(0, -.042), hata_aci=-62, hata_kur=dict(kol=30, geri=-52, onkol=0)),
    'kalca': dict(genlik=28, aci0=-62, cerceve=.58, en=.020, dz=.0, yuk=6, hata=(.085, 0), pay=.0028, zarf=1, kur=dict(kol=30, geri=-52, onkol=0)),
    'pantolonBel': dict(genlik=28, cerceve=.54, en=.024, dz=.0, yuk=6, hata=(.085, 0), pay=.0065, zarf=1, r=.34, kur=dict(kol=2, dirsek=14)),
    'uyluk': dict(genlik=26, aci0=-14, cerceve=.50, en=.018, dz=-.03, yuk=4, uzuv='bacak', hata=(-.15, 0), r=.16, kur=dict(kol=30, geri=-62, onkol=0)),
    'baldir': dict(genlik=30, aci0=-70, cerceve=.46, en=.017, dz=.01, yuk=4, uzuv='bacak', hata=(.10, 0), r=.13),
}


def yer(G, b, gv, ad):
    """Ölçü yeri: {z, egim, isaret: [(açı, z)…], eksen: (x, y)}; metre ve derece (0 önden, + modelin sol yanı)."""
    K = lambda k, i=0: [q / 100 for q in (b['kemik'][k][i][0], -b['kemik'][k][i][2], b['kemik'][k][i][1])]
    ara = lambda p, q, t: [p[i] + (q[i] - p[i]) * t for i in range(3)]
    B = b['bolge'].get(ad)
    if ad == 'boyun':
        c, u = boyun_yeri(G, b, gv)
        g = c + .66 * (u - c)  # gırtlak çıkıntısı
        k = b['cins'] == 'k'
        eg = .010 if k else .021  # önde hafif aşağı: arkada omuz kasının üstünden geçer
        return dict(z=c + (.45 if k else .47) * (u - c) + eg, egim=eg, isaret=[(0, g if not k else c + .45 * (u - c))], eksen=(0, K('neck02')[1]), girtlak=g)
    if ad in ('omuz', 'gogus', 'bel', 'karin', 'kalca'):
        z, y = B['merkez'][1] / 100, -B['merkez'][2] / 100
        if ad == 'kalca':
            z = kalca_yeri(G, gv, z)
        i = {'omuz': [(90, z), (-90, z)], 'gogus': [] if b['cins'] == 'k' else [(33, z), (-33, z)], 'bel': [(48, z + .045), (48, z - .045)], 'karin': [(0, z)], 'kalca': [(150, z)]}[ad]
        return dict(z=z, egim=0, isaret=i, eksen=(0, y))
    omz, dir_, blk, el = K('upperarm01.L'), K('lowerarm01.L'), K('wrist.L'), K('wrist.L', 1)
    if ad == 'kol':
        p = ara(omz, dir_, .5)
    elif ad == 'onkol':
        d = math.dist(dir_, blk)
        p = ara(dir_, blk, .05 / d)
    elif ad == 'bilek':
        d = math.dist(blk, el)
        p = ara(blk, el, -.006 / d)  # eklem avucun kökünde: çıkıntının hemen el tarafı onun 6 mm üstü
    else:
        z = b['kasik'] / 100 - .025 if ad == 'uyluk' else B['merkez'][1] / 100
        a, c = (K('upperleg01.L'), K('lowerleg01.L')) if ad == 'uyluk' else (K('lowerleg01.L'), K('foot.L'))
        p = ara(a, c, (a[2] - z) / (a[2] - c[2]))
    i = {'kol': [(35, p[2])], 'onkol': [(35, p[2])], 'bilek': [(60, p[2] + .012)], 'uyluk': [(20, p[2])], 'baldir': [(110, p[2])]}[ad]
    return dict(z=p[2], egim=0, isaret=i, eksen=(p[0], p[1]))


def uzuv_ag(gv, ad):
    """Yalnız sol kolun ya da sol bacağın ağı: ışınlar gövdeye çarpmasın. Çizilmez."""
    import bmesh
    import bpy
    bm = bmesh.new()
    bm.from_mesh(gv.data)
    w = bm.verts.layers.float[ad]
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.x < .004 or v[w] < (.35 if ad == 'kol' else .02)], context='VERTS')
    me = bpy.data.meshes.new('uzuv')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('uzuv', me)
    bpy.context.scene.collection.objects.link(o)
    o.hide_render = True
    return o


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


def rakamlar(G, KP, KN, en, m, birim):
    """"Oku" adımında mezuranın üstünde gerçek santimetre sayıları: 0 ucundan başlar, uçların buluştuğu yerde ölçünün kendisi okunur."""
    import bpy
    import numpy as np
    from mathutils import Matrix, Vector as V
    n = len(KP)
    uz = [0]
    for i in range(n):
        uz.append(uz[-1] + (KP[(i + 1) % n] - KP[i]).length)
    import glob
    f = bpy.data.fonts.load(next(q for ad in ('InterDisplay-Bold.otf', 'Inter-Bold.otf', 'Inter-Bold.ttf', 'DejaVuSans-Bold.ttf') for q in glob.glob('/usr/share/fonts/**/' + ad, recursive=True)))
    for k in range(1, int((uz[-1] - .011) / birim) + 1):
        d = k * birim
        i = min(n - 1, int(np.searchsorted(uz, d, 'right')) - 1)
        nr = KN[i].normalized()
        if nr.y > .35:  # arkada kalan görünmez
            continue
        p = KP[i].lerp(KP[(i + 1) % n], (d - uz[i]) / (uz[i + 1] - uz[i])) + nr * .0025 + V((0, 0, en * .50))
        c = bpy.data.curves.new('rakam', 'FONT')
        c.body, c.font, c.align_x, c.size = str(k), f, 'CENTER', min(en * .52, birim * .82)
        c.materials.append(m)
        o = bpy.data.objects.new('rakam', c)
        bpy.context.scene.collection.objects.link(o)
        x = (-nr).cross(V((0, 0, 1))).normalized()
        o.matrix_world = Matrix.Translation(p) @ Matrix((x, nr.cross(x), nr)).transposed().to_4x4()
        o.visible_shadow = False


def oznitelik(o, ad, f):
    import numpy as np
    d = np.array([f(v.co) for v in o.data.vertices], np.float32)
    (o.data.attributes.get(ad) or o.data.attributes.new(ad, 'FLOAT', 'POINT')).data.foreach_set('value', d)


def parilti(G, gv, x, en, m, eks, r, zarf=None):
    """Ölçü yerini saran ışıltılı kuşak: ortası dolu, altı ve üstü eriyen üç sıralı bant."""
    import bpy
    from mathutils import Vector as V
    KO, F = [], []
    S = (-1, -.55, -.2, .2, .55, 1)
    halka = []
    dg = bpy.context.evaluated_depsgraph_get()
    t = G.BVHTree.FromObject((gv[0] if zarf is not None else gv).evaluated_get(dg), dg)
    n = 144
    for i in range(n):
        a = 2 * math.pi * i / n
        d = V((math.sin(a), -math.cos(a), 0))
        for s in S:
            z = x['z'] - x['egim'] * math.cos(a) + s * en / 2
            q, _n, _i, _u = t.ray_cast(V((eks[0], eks[1], z)) + d * r, -d)
            KO.append(tuple((q if q is not None else V((eks[0], eks[1], z))) + d * .0016))
        halka.append(a)
    if zarf is not None:  # kol ile gövde arasındaki boşluğu ya da giysiyi mezura gibi atlar
        _o, KP, KN = G.mezura_halka(gv, x['z'], en, m, egim=x['egim'], pay=zarf, eks=eks, n=n, yari=r)
        import bpy as _b
        _b.data.objects.remove(_o, do_unlink=True)
        KO = [tuple(KP[i] + V((0, 0, en / 2 + s * en / 2))) for i in range(n) for s in S]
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


def isaret(G, gv, p, eks, uzak, m_ic, m_dis, r=.0052):
    """Nirengi noktası: yüzeye yapışık parlak düğme ve çevresinde eriyen hale."""
    import bpy
    import numpy as np
    from mathutils import Vector as V
    dg = bpy.context.evaluated_depsgraph_get()
    t = G.BVHTree.FromObject(gv.evaluated_get(dg), dg)
    a = math.radians(p[0])
    d = V((math.sin(a), -math.cos(a), 0))
    q, nr, _i, _u = t.ray_cast(V((eks[0], eks[1], p[1])) + d * uzak, -d)
    if q is None:
        q, nr, _i, _u = t.find_nearest(V((eks[0], eks[1], p[1])) + d * .12)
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


# ---------------------------------------------------------------- iç bacak: kitap ve yere inen düz mezura
IC = {'bul': (.30, .62), 'sar': (.24, .56), 'oku': (.085, .30), 'hata': (.24, .56)}  # kadraj: ortanın yüksekliği, boyu (boy oranı)


def ic_bacak(ad, ornek, boy, secili, cikti):
    import bpy
    import numpy as np
    from mathutils import Vector as V
    import giysi as G
    import manken as M
    import importlib.util
    sp = importlib.util.spec_from_file_location('giyim_uret', os.path.join(KOK, 'uret.py'))
    U = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(U)
    cins, _b, adim = ad.split('-')
    sade = 'sar' if adim == 'kart' else adim
    G.sahne(ornek, boy, boy)
    s = bpy.context.scene
    s.render.use_persistent_data = True
    s.cycles.max_bounces, s.cycles.adaptive_threshold, s.cycles.transparent_max_bounces = 2, .05, 16
    s.cycles.denoising_prefilter = 'FAST'
    b = M.kur(cins, 5, bacak=-2.0, elpay=8, dirsek=26)
    gv = G.govde_nesne(b, G.ten(b))
    G.ayrinti_sil(b, gv, gogus=cins == 'k')
    H, kz = b['H'] / 100, b['kasik'] / 100
    U._leke(G, 'sort', b, gv, H, kz - .10 * H, b['bolge']['karin']['merkez'][1] / 100 - .024 * H, 0)
    U.ustluk(G, b, gv, H, cins)
    hata = sade == 'hata'
    if hata:
        G.ayakkabi(b, gv, 'spor')
    y0, ust = -.088, kz - (.075 if hata else .004)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, y0 + .055, ust - .070))
    kt = bpy.context.active_object
    kt.name = 'kitap'
    kt.scale = (.026, .16, .14)
    kt.data.materials.append(G.duz('kitap', '#2F9E8F', .55))
    kt.modifiers.new('b', 'BEVEL').width = .003
    guc, acik = [], None
    ob = lambda k, m, n, boya: G._nesne(k, m, n, boya)
    if sade != 'bul':
        w, yy = .012, y0 - .034
        mz, mc = G.duz('mezura', KIRMIZI if hata else SARI, .42, 0, .1), G.duz('cizgi', '#3A2A10' if not hata else '#5A0E08', .7)
        n = 60
        KO = [q for k in range(n + 1) for q in ((-w, yy, ust - (ust - .002) * k / n), (w, yy, ust - (ust - .002) * k / n))]
        t = ob('mezura', KO, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(n)], mz)
        t.modifiers.new('k', 'SOLIDIFY').thickness = .0014
        KO, F = [], []
        for k in range(1, int((ust - .002) * 100)):
            z, u = ust - k * .01, w * (1.25 if k % 5 == 0 else .75)
            j = len(KO)
            KO += [(-w, yy - .0022, z), (-w + u, yy - .0022, z), (-w + u, yy - .0022, z + .0014), (-w, yy - .0022, z + .0014)]
            F.append((j, j + 1, j + 2, j + 3))
        c = ob('cizgi', KO, F, mc)
        for q in (t, c):
            oznitelik(q, 'uz', lambda p: (ust - p.z) / ust * .998 + .001)
        uc = ob('uc', [(sx * w * 1.25, yy + dy, ust + dz) for dy in (-.0028, .001) for sx, dz in ((-1, -.006), (1, -.006), (1, .003), (-1, .003))], [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (3, 2, 6, 7), (0, 3, 7, 4), (1, 5, 6, 2)], G.duz('metal', '#D9DEE8', .25, 1))
        uc.modifiers.new('b', 'BEVEL').width = .0008
        if adim == 'sar':
            acik = [acilir(q) for q in (mz, mc)]
    if sade in ('bul', 'sar', 'oku'):  # ölçünün başladığı (Bul, Sar) ya da bittiği (Oku) yer
        m, v = isilti(G, 'halka', '#FFE08A' if sade != 'oku' else '#FFFFFF', 3.2)
        guc.append((v, 1.0))
        z, r = (.004 if sade == 'oku' else ust), (.030 if sade == 'oku' else .040)
        KO, F, D = [], [], []
        for h, g in ((0, 0), (.55, 0), (.78, .8), (1, 0)):
            for i in range(48):
                a = 2 * math.pi * i / 48
                KO.append((math.cos(a) * r * h, y0 - .042, z + math.sin(a) * r * h + (r * .5 if sade == 'oku' else 0)))
                D.append(g)
        for j in range(3):
            for i in range(48):
                F.append((j * 48 + i, j * 48 + (i + 1) % 48, (j + 1) * 48 + (i + 1) % 48, (j + 1) * 48 + i))
        k = ob('halka', KO, F, m)
        k.data.attributes.new('sol', 'FLOAT', 'POINT').data.foreach_set('value', np.array(D, np.float32))
        k.visible_shadow = False
    tabla = bpy.data.objects.new('tabla', None)
    s.collection.objects.link(tabla)
    bpy.context.view_layer.update()
    for o in list(s.collection.objects):
        if o.type not in ('LIGHT', 'CAMERA') and o != tabla and o.parent is None:
            o.parent = tabla
    or_, cr = IC[sade]
    G.kamera((0, 0, or_ * H), cr * H, 0, 6)
    os.makedirs(os.path.join(cikti, ad), exist_ok=True)
    for i in kareler(adim) if secili is None else secili:
        u = evre(adim, i)
        tabla.rotation_euler = (0, 0, math.radians((14 if sade == 'oku' else 24) * math.sin(2 * math.pi * u)))
        for v, g in guc:
            v.outputs[0].default_value = g * (.62 + .38 * math.cos(4 * math.pi * u))
        if acik:
            t = u * SURE['sar']
            for v, k in acik:
                v.outputs[0].default_value = yumusak((t - .4) / 2.4) * (1 - yumusak((t - 5.1) / .65)) * 1.001
                k.outputs[0].default_value = 1
        G.cek(os.path.join(cikti, ad, f'{i:03d}.png'))


# ---------------------------------------------------------------- sahne
def yap(ad, ornek=16, boy=720, secili=None, cikti=CIKTI):
    if '-icBacak-' in ad:
        return ic_bacak(ad, ornek, boy, secili, cikti)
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
    s.cycles.max_bounces = 2
    s.cycles.adaptive_threshold = .05
    s.cycles.denoising_prefilter = 'FAST'
    s.cycles.transparent_max_bounces = 16
    cins, bolge, adim = ad.split('-')
    A = dict(BOLGE[bolge], **(BOLGE[bolge].get('kadin', {}) if cins == 'k' else {}))
    b = M.kur(cins, 5, **(A.get('hata_kur') if adim == 'hata' and 'hata_kur' in A else A.get('kur', {})))
    gv = G.govde_nesne(b, G.ten(b))
    G.ayrinti_sil(b, gv, gogus=cins == 'k', gobek=bolge != 'karin')  # karında göbek deliği görünür kalır
    if cins == 'k':
        G.gogus_yumusat(b, gv)
    kemer = None
    if bolge == 'pantolonBel':  # kot giyili: mezura kemerin oturduğu yerde
        ip, mt = G.duz('ip', '#D9963F', .7), G.duz('mt', '#C98A4B', .3, 1)
        pan, bant, (P_, _N, e_, ust_) = G.pantolon(b, gv, G.kumas('kot', '#1B2D50', 'denim', '#5E82B4'), 'jean', ip, mt)
        kemer = [bant, pan]
        x = dict(z=sum(p.z for p in P_) / len(P_) + e_ * .5, egim=0, isaret=[], eksen=(0, sum(p.y for p in P_) / len(P_)))
    else:
        x = yer(G, b, gv, bolge)
    if bolge == 'boyun' and cins == 'e':
        girtlak(gv, x)
    G.sac(b, gv, yakin=bolge == 'boyun')
    H, kz = b['H'] / 100, b['kasik'] / 100
    if bolge == 'uyluk':  # kısa iç çamaşırı: mezura tende
        U._leke(G, 'sort', b, gv, H, kz + .004, b['bolge']['karin']['merkez'][1] / 100 - .055 * H, 0)
        U.ustluk(G, b, gv, H, cins)
    elif bolge == 'kalca':  # yüksek belli şort: kalçanın en çıkıntılı yeri kumaşın ortasında kalır
        U._leke(G, 'sort', b, gv, H, kz - .055 * H, b['bolge']['karin']['merkez'][1] / 100 - .024 * H, 0)
        U.ustluk(G, b, gv, H, cins)
    elif kemer:
        U.ustluk(G, b, gv, H, cins)
    else:
        U.sort(G, b, gv, H, kz, cins)
    if A['cerceve'] > .3 and bolge in ('uyluk', 'baldir'):
        G.ayakkabi(b, gv, 'spor')
    kz0 = x['z']  # kadraj her adımda aynı yerde
    if adim == 'hata':
        dz, eg = A['hata']
        x = dict(x, z=x['z'] - x['egim'] + dz + eg, egim=eg)
    en, eks = A['en'], x['eksen']
    uzak = A.get('r', .5)
    if 'uzuv' in A:
        hedef = uzuv_ag(gv, A['uzuv'])
    elif bolge in ('gogus', 'bel', 'karin', 'kalca', 'pantolonBel'):
        G.carpan(gv)
        hedef = bpy.data.objects['kolsuz']
    else:
        hedef = gv
    hedefler = [hedef] + [o for o in s.collection.objects if bolge in ('gogus', 'kalca') and o.name in ('ustluk', 'sort')]  # mezura giysinin üstünden geçer
    if kemer and adim != 'hata':
        hedefler = kemer
    guc = []
    acik = None
    if adim in ('bul', 'sar'):
        m, v = isilti(G, 'kusak', '#FFB52E', 3.4)
        parilti(G, hedefler if 'zarf' in A else hedef, x, en * 2.6, m, eks, uzak, A.get('pay', .0022) if 'zarf' in A else None)
        guc.append((v, 1.0 if adim == 'bul' else .7))
    if adim == 'bul':
        m, v = isilti(G, 'hale', '#FFE08A', 3.0)
        guc.append((v, 1.0))
        for p in x['isaret']:
            isaret(G, hedef, p, eks, uzak, G.duz('nokta', '#FFFFFF', .3, 0, 1.6), m, .0052 * (A['cerceve'] / .30) ** .7)
    if adim != 'bul':
        renk = KIRMIZI if adim == 'hata' else SARI
        mz, mc = G.duz('mezura', renk, .42), G.duz('cizgi', '#3A2A10' if adim != 'hata' else '#5A0E08', .7)
        o, KP, KN = G.mezura_halka(hedefler, x['z'], en, mz, egim=x['egim'], pay=A.get('pay', .0022), eks=eks, yari=uzak)
        bas = math.radians(-A.get('aci0', 0))  # 0 ucu kameraya bakan yüzde durur
        i0 = round(bas / (2 * math.pi) * len(KP)) % len(KP)
        KP, KN = KP[i0:] + KP[:i0], KN[i0:] + KN[:i0]
        cevre = sum((KP[(i + 1) % len(KP)] - KP[i]).length for i in range(len(KP)))
        birim = cevre / A['olcu'] if 'olcu' in A else .01  # modelin yeri gerçek insandan inceyse (kadının boynu) sayılar gerçeğe göre
        print('CEVRE', ad, round(cevre * 100, 1))
        c = G.cizgiler(KP, KN, en, mc, adim=birim, boylar=(.42, .28) if adim == 'oku' else (.62, .38))
        if adim == 'oku':
            rakamlar(G, KP, KN, en, mc, birim)
        for q in (o, c):
            oznitelik(q, 'uz', lambda p: ((math.atan2(p.x - eks[0], -(p.y - eks[1])) - bas) / (2 * math.pi)) % 1.0 * .998 + .001)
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
            r = en * 1.55
            KO, F, D = [], [], []
            for h in (0, .55, .78, 1):
                for i in range(40):
                    a = 2 * math.pi * i / 40
                    KO.append(tuple(KP[0] + V((0, 0, en / 2)) + KN[0] * .0050 + t0 * math.cos(a) * r * h + V((0, 0, math.sin(a) * r * h))))
                    D.append({0: 0, .55: 0, .78: .45, 1: 0}[h])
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
    yakin = (.62 if bolge == 'boyun' or 'uzuv' in A else .78) if adim == 'oku' else 1
    G.kamera((eks[0], eks[1], kz0 + A['dz'] * yakin), A['cerceve'] * yakin, A.get('aci', 0), A['yuk'])
    orta = A.get('hata_aci', A.get('aci0', 0)) if adim == 'hata' else A.get('aci0', 0)
    genlik = A['genlik'] * (.55 if adim == 'oku' else 1)
    os.makedirs(os.path.join(cikti, ad), exist_ok=True)
    for i in kareler(adim) if secili is None else secili:
        u = evre(adim, i)
        tabla.rotation_euler = (0, 0, math.radians(orta + genlik * math.sin(2 * math.pi * u)))
        nabiz = .62 + .38 * math.cos(4 * math.pi * u)
        for v, g in guc:
            v.outputs[0].default_value = nabiz * g
        if acik:
            # 0,3 sn'de uç belirir, 0,5–3,1 sn sarılır, 5,1–5,75 sn geri toplanır (yarı saydam şerit kenarda benek bırakıyordu)
            t = u * SURE['sar']
            sol = yumusak((t - .1) / .3) * (1 - yumusak((t - 5.72) / .2))
            for v, k in acik:
                v.outputs[0].default_value = yumusak((t - .5) / 2.6) * (1 - yumusak((t - 5.1) / .65)) * 1.001
                k.outputs[0].default_value = 1
            ucm[1].outputs[0].default_value = sol
            guc[0][0].outputs[0].default_value = .7 * nabiz * (1 - yumusak((t - .5) / 1.6) + yumusak((t - 5.3) / .6))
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
