"""Giysiler: manken gövdesinden kesilen kabuk, bolluk payı ve kumaş benzetimi (Blender bpy, Cycles CPU).
Birim metre, eksenler Blender (x, -z, y). Manken -Y yönüne bakar."""
import math
import os
import sys

import bpy
import bmesh
import numpy as np
from mathutils import Vector as V, noise
from mathutils.bvhtree import BVHTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manken as M  # noqa: E402


def dog(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c)


bl = lambda p: np.c_[p[..., 0], -p[..., 2], p[..., 1]] / 100 if p.ndim == 2 else np.array([p[0], -p[2], p[1]]) / 100


# ---------------------------------------------------------------- malzeme
def _nt(ad):
    m = bpy.data.materials.new(ad)
    m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes['Principled BSDF']


def ten(b):
    """Doğal ten; dudak rengi ağız çevresinde yumuşak elips (gölgelendiricide, ağa bağlı değil)."""
    m, nt, bs = _nt('ten')
    N, L = nt.nodes, nt.links
    k = b['cins'] == 'k'
    bs.inputs['Roughness'].default_value = .50
    bs.inputs['Specular IOR Level'].default_value = .32
    bs.inputs['Subsurface Weight'].default_value = .18
    bs.inputs['Subsurface Radius'].default_value = (1, .35, .2)
    bs.inputs['Subsurface Scale'].default_value = .006
    ag = bl(np.mean([b['eklem'][b['iskelet']['bones'][x]['tail']] for x in ('oris03.L', 'oris03.R')], axis=0))
    tk = N.new('ShaderNodeTexCoord')
    mp = N.new('ShaderNodeMapping')
    mp.vector_type = 'TEXTURE'
    ag = ag + np.array((0, 0, -.0065))
    b['agiz'] = ag
    mp.inputs['Location'].default_value = tuple(ag)
    mp.inputs['Scale'].default_value = (.0235 if k else .0245, .03, .0088 if k else .0080)
    L.new(tk.outputs['Object'], mp.inputs['Vector'])
    gr = N.new('ShaderNodeVectorMath')
    gr.operation = 'LENGTH'
    L.new(mp.outputs['Vector'], gr.inputs[0])
    rm = N.new('ShaderNodeMapRange')
    rm.interpolation_type = 'SMOOTHSTEP'
    rm.inputs['From Min'].default_value = .75
    rm.inputs['From Max'].default_value = 1.12
    rm.inputs['To Min'].default_value = .85 if k else .45
    rm.inputs['To Max'].default_value = 0
    L.new(gr.outputs['Value'], rm.inputs['Value'])
    mx = N.new('ShaderNodeMix')
    mx.data_type = 'RGBA'
    mx.inputs['A'].default_value = (*dog('#CE9778' if k else '#C08A6A'), 1)
    mx.inputs['B'].default_value = (*dog('#A94C46' if k else '#A5604F'), 1)
    L.new(rm.outputs['Result'], mx.inputs['Factor'])
    son = mx.outputs['Result']
    for cx, _r in b['gozler']:  # yanakta çok hafif pembelik
        p = bl(np.array(cx))
        mp2, gr2, rm2, m2 = N.new('ShaderNodeMapping'), N.new('ShaderNodeVectorMath'), N.new('ShaderNodeMapRange'), N.new('ShaderNodeMix')
        mp2.vector_type, gr2.operation, m2.data_type, rm2.interpolation_type = 'TEXTURE', 'LENGTH', 'RGBA', 'SMOOTHSTEP'
        mp2.inputs['Location'].default_value = (p[0] * 1.38, p[1] - .01, p[2] - .030)
        mp2.inputs['Scale'].default_value = (.024, .03, .018)
        rm2.inputs['From Min'].default_value, rm2.inputs['From Max'].default_value = .1, 1.1
        rm2.inputs['To Min'].default_value, rm2.inputs['To Max'].default_value = (.34 if k else .16), 0
        m2.inputs['B'].default_value = (*dog('#D0705E'), 1)
        L.new(tk.outputs['Object'], mp2.inputs['Vector'])
        L.new(mp2.outputs['Vector'], gr2.inputs[0])
        L.new(gr2.outputs['Value'], rm2.inputs['Value'])
        L.new(rm2.outputs['Result'], m2.inputs['Factor'])
        L.new(son, m2.inputs['A'])
        son = m2.outputs['Result']
    L.new(son, bs.inputs['Base Color'])
    return m


def kumas(ad, renk, tur='orme', acik=None):
    """tur: orme (tişört), denim, dokuma (gömlek, kumaş), dolgu (mont)."""
    m, nt, b = _nt(ad)
    N, L = nt.nodes, nt.links
    tk = N.new('ShaderNodeTexCoord')
    b.inputs['Roughness'].default_value = .9 if tur != 'dolgu' else .55
    b.inputs['Specular IOR Level'].default_value = .2 if tur != 'dolgu' else .4
    b.inputs['Sheen Weight'].default_value = {'orme': .45, 'denim': .25, 'dokuma': .3, 'dolgu': .1}[tur]
    b.inputs['Sheen Roughness'].default_value = .5
    a = N.new('ShaderNodeTexNoise')
    a.inputs['Scale'].default_value = {'orme': 900, 'denim': 700, 'dokuma': 1100, 'dolgu': 60}[tur]
    a.inputs['Detail'].default_value = 3
    L.new(tk.outputs['Object'], a.inputs['Vector'])
    bump = N.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = {'orme': .25, 'denim': .45, 'dokuma': .18, 'dolgu': .1}[tur]
    bump.inputs['Distance'].default_value = .0006
    L.new(a.outputs['Fac'], bump.inputs['Height'])
    L.new(bump.outputs['Normal'], b.inputs['Normal'])
    c0 = dog(renk)
    c1 = dog(acik) if acik else tuple(min(1, x * 1.12) for x in c0)
    k = N.new('ShaderNodeMix')
    k.data_type = 'RGBA'
    k.inputs['A'].default_value = (*c0, 1)
    k.inputs['B'].default_value = (*c1, 1)
    if tur == 'denim':
        # Yıkanmış kot: uyluk önünde açılma ('acilma' özniteliği) ve iplik deseni
        at = N.new('ShaderNodeAttribute')
        at.attribute_name = 'acilma'
        g2 = N.new('ShaderNodeTexNoise')
        g2.inputs['Scale'].default_value = 260
        g2.inputs['Detail'].default_value = 6
        mp = N.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (1, 1, .18)
        L.new(tk.outputs['Object'], mp.inputs['Vector'])
        L.new(mp.outputs['Vector'], g2.inputs['Vector'])
        t = N.new('ShaderNodeMath')
        t.operation = 'MULTIPLY_ADD'
        L.new(g2.outputs['Fac'], t.inputs[0])
        t.inputs[1].default_value = .42
        L.new(at.outputs['Fac'], t.inputs[2])
        L.new(t.outputs[0], k.inputs['Factor'])
    else:
        L.new(a.outputs['Fac'], k.inputs['Factor'])
    L.new(k.outputs['Result'], b.inputs['Base Color'])
    return m


def duz(ad, renk, puruz=.5, metal=0.0, parla=0.0):
    m, nt, b = _nt(ad)
    b.inputs['Base Color'].default_value = (*dog(renk), 1)
    b.inputs['Roughness'].default_value = puruz
    b.inputs['Metallic'].default_value = metal
    if parla:
        b.inputs['Emission Color'].default_value = (*dog(renk), 1)
        b.inputs['Emission Strength'].default_value = parla
    return m


# ---------------------------------------------------------------- sahne
def sahne(ornek=48, en=640, boy=900):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = ornek
    s.cycles.use_adaptive_sampling = True
    s.cycles.use_denoising = True
    s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.max_bounces = 5
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.resolution_x, s.render.resolution_y = en, boy
    d = bpy.data.worlds.new('dunya')
    d.use_nodes = True
    bg = d.node_tree.nodes['Background']
    bg.inputs[0].default_value = (.07, .075, .09, 1)
    bg.inputs[1].default_value = .7
    s.world = d

    def isik(ad, konum, guc, boyut, renk=(1, 1, 1), hedef=(0, 0, 1.0)):
        l = bpy.data.lights.new(ad, 'AREA')
        l.energy, l.size, l.color = guc, boyut, renk
        o = bpy.data.objects.new(ad, l)
        s.collection.objects.link(o)
        o.location = V(konum)
        o.rotation_euler = (V(hedef) - o.location).to_track_quat('-Z', 'Y').to_euler()
    isik('ana', (-2.6, -2.3, 2.6), 235, 1.2, (1.0, .965, .93))
    isik('dolgu', (2.6, -2.4, 1.2), 48, 2.4, (.86, .92, 1.0))
    isik('kenar', (1.5, 2.4, 2.4), 340, .9, (.86, .92, 1.0))
    isik('kenar2', (-1.8, 2.2, 1.7), 200, .9, (.90, .94, 1.0))
    c = bpy.data.cameras.new('kamera')
    c.type = 'ORTHO'
    co = bpy.data.objects.new('kamera', c)
    s.collection.objects.link(co)
    s.camera = co
    return s


def kamera(hedef, olcek, aci=0.0, yuksek=4.0):
    """olcek: çerçevenin uzun kenarı (m). aci: derece; eksi, mankenin sağ yanını kameraya getirir."""
    co = bpy.context.scene.camera
    a, e = math.radians(aci), math.radians(yuksek)
    y = V((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    co.location = V(hedef) + y * 5
    co.rotation_euler = (-y).to_track_quat('-Z', 'Y').to_euler()
    co.data.ortho_scale = olcek


def cek(yol):
    bpy.context.scene.render.filepath = yol
    bpy.ops.render.render(write_still=True)


# ---------------------------------------------------------------- gövde
def _nesne(ad, v, f, m=None):
    me = bpy.data.meshes.new(ad)
    me.from_pydata([tuple(x) for x in v], [], [tuple(x) for x in f])
    me.validate()
    o = bpy.data.objects.new(ad, me)
    bpy.context.scene.collection.objects.link(o)
    if m:
        me.materials.append(m)
    me.shade_smooth()
    return o


def govde_nesne(b, m):
    """Gövde + gözler. Köşe öznitelikleri: kol, bacak ağırlığı (giysi kesimi için)."""
    yeni = -np.ones(len(b['v']), int)
    yeni[b['kose']] = np.arange(len(b['kose']))
    o = _nesne('govde', bl(b['v'][b['kose']]), [[yeni[i] for i in f] for f in b['yuz']], m)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    for ad in ('kol', 'bacak'):
        at = o.data.attributes.new(ad, 'FLOAT', 'POINT')
        at.data.foreach_set('value', b[ad][b['kose']].astype(np.float32))
    o.data.shade_smooth()
    s = o.modifiers.new('alt', 'SUBSURF')
    s.levels = 1
    s.render_levels = 2
    for c, r in b['gozler']:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r / 100 * .98, location=bl(np.array(c)), segments=24, ring_count=12)
        g = bpy.context.active_object
        g.data.shade_smooth()
        g.data.materials.append(duz('gozak', '#E9E4DE', .25))
        g.name = 'goz'
        for ad, rr, on, renk, pz in (('goziris', .66, .43, '#5A3420', .2), ('gozbebek', .40, .72, '#120A07', .12)):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=r / 100 * rr, location=bl(np.array(c)) + np.array((0, -r / 100 * on, 0)), segments=24, ring_count=12)
            g = bpy.context.active_object
            g.data.shade_smooth()
            g.data.materials.append(duz(ad, renk, pz))
            g.name = ad
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r / 100 * .10, location=bl(np.array(c)) + np.array((-r / 100 * .22, -r / 100 * 1.07, r / 100 * .26)), segments=12, ring_count=8)
        g = bpy.context.active_object
        g.data.materials.append(duz('gozparilti', '#FFFFFF', .3, 0, 2.5))
        g.name = 'gozparilti'
    return o


def kabuk(o):
    """Gövdenin bir kez alt bölünmüş kopyası (bmesh)."""
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg)
    bm = bmesh.new()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
    return bm


def kes(bm, nokta, normal, secim=None):
    """normal yönündeki tarafı atar; secim(v): yalnız bu köşelere dokunan yüzlerde."""
    yz = [f for f in bm.faces if secim is None or all(secim(v) for v in f.verts)]
    kn = {e for f in yz for e in f.edges}
    ks = {v for f in yz for v in f.verts}
    bmesh.ops.bisect_plane(bm, geom=list(ks) + list(kn) + yz, dist=1e-5, plane_co=V(nokta), plane_no=V(normal), clear_outer=True, clear_inner=False)


def kenarlar(bm):
    """Açık kenar halkaları: [[köşe...], ...]"""
    acik = [e for e in bm.edges if e.is_boundary]
    kom = {}
    for e in acik:
        a, b = e.verts
        kom.setdefault(a, []).append(b)
        kom.setdefault(b, []).append(a)
    gor, L = set(), []
    for v in kom:
        if v in gor:
            continue
        h = [v]
        gor.add(v)
        while True:
            n = [x for x in kom[h[-1]] if x not in gor]
            if not n:
                break
            h.append(n[0])
            gor.add(n[0])
        L.append(h)
    return sorted(L, key=len, reverse=True)


def en_buyuk_parca(bm):
    gor, L = set(), []
    for v in bm.verts:
        if v in gor:
            continue
        y, p = [v], []
        gor.add(v)
        while y:
            x = y.pop()
            p.append(x)
            for e in x.link_edges:
                w = e.other_vert(x)
                if w not in gor:
                    gor.add(w)
                    y.append(w)
        L.append(p)
    L.sort(key=len, reverse=True)
    if len(L) > 1:
        bmesh.ops.delete(bm, geom=[v for p in L[1:] for v in p], context='VERTS')


def yumusat(bm, tur, guc=.5, sabit_kenar=True):
    bm.verts.ensure_lookup_table()
    vs = [v for v in bm.verts if v.link_edges and not (sabit_kenar and v.is_boundary)]
    kom = {v: [e.other_vert(v) for e in v.link_edges] for v in vs}
    for _ in range(tur):
        y = {v: sum((k.co for k in kom[v]), V()) / len(kom[v]) for v in vs}
        for v in vs:
            v.co = v.co.lerp(y[v], guc)
    # Kenar halkaları kendi içinde yumuşar
    for h in kenarlar(bm):
        for _ in range(max(2, tur // 3)):
            c = [v.co.copy() for v in h]
            for i, v in enumerate(h):
                v.co = c[i] * .5 + (c[i - 1] + c[(i + 1) % len(h)]) * .25


def benzet(o, carpan, kare=36, sabit=None, sertlik=8, egilme=.6, kucul=0.0, kutle=.25, itme=.0025):
    """Kumaş benzetimi; sabit: köşe grubunun adı."""
    s = bpy.context.scene
    c = carpan.modifiers.get('carp') or carpan.modifiers.new('carp', 'COLLISION')
    carpan.collision.thickness_outer = itme
    carpan.collision.thickness_inner = .02
    carpan.collision.cloth_friction = 12
    carpan.collision.damping = .6
    m = o.modifiers.new('kumas', 'CLOTH')
    t = m.settings
    t.quality = 6
    t.mass = kutle
    t.air_damping = 2.5
    t.tension_stiffness = t.compression_stiffness = sertlik
    t.shear_stiffness = sertlik * .5
    t.bending_stiffness = egilme
    t.tension_damping = t.compression_damping = 6
    t.shrink_min = kucul
    if sabit:
        t.vertex_group_mass = sabit
        t.pin_stiffness = 1
    k = m.collision_settings
    k.collision_quality = 3
    k.distance_min = itme
    k.use_self_collision = False
    m.point_cache.frame_start, m.point_cache.frame_end = 1, kare
    s.frame_start, s.frame_end = 1, kare
    for f in range(1, kare + 1):
        s.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg)
    o.modifiers.remove(m)
    eski = o.data
    o.data = me
    bpy.data.meshes.remove(eski)
    s.frame_set(1)
    return o


def _oturt(vs, ad, c, r):
    """c çevresindeki r yarıçaplı yer, dışındaki halkaya oturan ikinci derece yüzeye çekilir; kenarda sönümlü."""
    yak = [v for v in vs if (v.co - c).length < 2.1 * r and v.normal.y < .1]
    dis = [v for v in yak if r < (v.co - c).length < (1.7 if ad == 'uc' else 2.1) * r and v.normal.y < -.25]
    if len(dis) < 12:
        return
    n = sum((v.normal for v in dis), V()).normalized()
    u = n.cross(V((0, 0, 1))).normalized()
    w = n.cross(u)
    A = lambda p: [1, p[0], p[1], p[0] ** 2, p[0] * p[1], p[1] ** 2]
    yer = lambda v: ((v.co - c).dot(u), (v.co - c).dot(w))
    k, *_ = np.linalg.lstsq(np.array([A(yer(v)) for v in dis]), np.array([(v.co - c).dot(n) for v in dis]), rcond=None)
    for v in yak:
        d = math.hypot(*yer(v))
        if d < 1.5 * r:
            t = min(1, max(0, (1.5 * r - d) / (.6 * r)))
            t = t * t * (3 - 2 * t)
            v.co += n * (float(np.dot(A(yer(v)), k)) - (v.co - c).dot(n)) * t


def ayrinti_sil(b, gv, gogus=True, gobek=True):
    """Giyinik gövdede göğüs ucu ve göbek çukuru kumaşa çıkmasın: ağın sık halkalı yeri bulunur, çevresindeki yüzeye
    oturan ikinci derece yüzeyle değiştirilir (kenarda sönümlü)."""
    H = b['H'] / 100
    gz, kz = b['bolge']['gogus']['merkez'][1] / 100, b['bolge']['karin']['merkez'][1] / 100
    bm = bmesh.new()
    bm.from_mesh(gv.data)
    bm.normal_update()
    kol = bm.verts.layers.float['kol']
    on = [v for v in bm.verts if v[kol] < .3 and v.normal.y < -.25]
    yerler = []
    for ad, sec, r in ([('uc', lambda v: v.co.x > .035 * H and abs(v.co.z - gz) < .09 * H, .064), ('uc', lambda v: v.co.x < -.035 * H and abs(v.co.z - gz) < .09 * H, .064)] if gogus else []) + ([('gobek', lambda v: abs(v.co.x) < .02 * H and abs(v.co.z - kz) < .09 * H, .034)] if gobek else []):
        aday = [v for v in on if sec(v)]
        if len(aday) < 8:
            continue
        # Halkaların ortası: çevresinde en çok köşe toplanan yer
        c = max(aday, key=lambda v: sum(1 for q in aday if (q.co - v.co).length < .012))
        ic = [q.co for q in aday if (q.co - c.co).length < .012]
        yerler.append((ad, sum(ic, V()) / len(ic), r))
    for ad, c, r in yerler:
        _oturt([v for v in bm.verts if v[kol] < .3], ad, c, r)
    bm.to_mesh(gv.data)
    bm.free()
    gv.data.update()
    b['yerler'] = yerler


def _tel_yigini(ad, teller, m):
    """teller: [(noktalar, kök yarıçapı)]; uca doğru incelen saç tutamları tek eğri nesnesinde."""
    c = bpy.data.curves.new(ad, 'CURVE')
    c.dimensions = '3D'
    c.bevel_depth = 1
    c.bevel_resolution = 1
    c.resolution_u = 2
    for P, r in teller:
        sp = c.splines.new('NURBS')
        sp.points.add(len(P) - 1)
        for i, p in enumerate(P):
            t = i / (len(P) - 1)
            sp.points[i].co = (*p, 1)
            sp.points[i].radius = r * min(1, .35 + 3 * t) * (1 - .8 * t ** 4)
        sp.use_endpoint_u = True
        sp.order_u = 3
    o = bpy.data.objects.new(ad, c)
    bpy.context.scene.collection.objects.link(o)
    c.materials.append(m)
    return o


def _sac_malzeme(koyu, acik):
    m, nt, bs = _nt('sac')
    N, L = nt.nodes, nt.links
    oi, rr = N.new('ShaderNodeTexCoord'), N.new('ShaderNodeTexNoise')
    mp = N.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (160, 12, 60)
    rr.inputs['Detail'].default_value = 3
    mx = N.new('ShaderNodeMix')
    mx.data_type = 'RGBA'
    mx.inputs['A'].default_value, mx.inputs['B'].default_value = (*dog(koyu), 1), (*dog(acik), 1)
    L.new(oi.outputs['Object'], mp.inputs['Vector'])
    L.new(mp.outputs['Vector'], rr.inputs['Vector'])
    L.new(rr.outputs['Fac'], mx.inputs['Factor'])
    L.new(mx.outputs['Result'], bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value = .56
    bs.inputs['Specular IOR Level'].default_value = .3
    return m


def sac(b, gv, yakin=False, alin=0.0, percem=False):
    """Saç: kafa derisine oturan koyu taban ve üstünde taranmış tutamlar. Kadında gevşek topuz ve şakakta iki perçem,
    erkekte yana taranmış kısa kesim. Kaş, kirpik çizgisi ve yanak rengi de burada.
    yakin (ölçü rehberi, boyun): şakak ve kulak arkası saçla dolar, saç kulağın çevresinde deriye oturur, gevşek perçem yok."""
    import random
    R = random.Random(7)
    k = b['cins'] == 'k'
    m = _sac_malzeme('#2E1D15' if k else '#1E1410', '#6A4630' if k else '#46301F')
    g = [V(bl(np.array(c))) for c, _r in b['gozler']]
    gr = b['gozler'][0][1] / 100
    go = (g[0] + g[1]) / 2
    # Kaşlar: göz üstünde kalın başlayıp uca incelen yumuşak yay; kirpik: üst kapakta ince koyu çizgi
    km = duz('kas', '#4A3226' if k else '#2C1E17', .7)
    for c in g:
        y = 1 if c.x > 0 else -1
        for ad, X, zf, wf in (
            ('kas', np.linspace(-.62, 1.05, 18), lambda t: gr * (1.36 if k else 1.22) + .0028 * (1 - (t - .45) ** 2 * 1.6), lambda t: (.0022 if k else .0032) * (1 - .8 * max(0, t) ** 2.4)),
            ('kirpik', np.linspace(-.98, 1.10, 16), lambda t: gr * (.10 + .47 * max(0, 1 - t * t) ** .8 + .10 * t), lambda t: (.00085 if k else .00045) * (.5 + .5 * min(1, t + 1.1))),
        ):
            P = yuzeye(gv, [(c.x + y * gr * (1.22 if ad == 'kas' else .86) * t, 0, c.z + zf(t)) for t in X], pay=.0003)
            KO, F = [], []
            for p, t in zip(P, X):
                KO += [V(p) + V((0, 0, wf(t))), V(p) - V((0, 0, wf(t)))]
            F = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(P) - 1)]
            q = _nesne(ad, KO, F, km)
            q.modifiers.new('k', 'SOLIDIFY').thickness = .0009
    bm = kabuk(gv)
    bm.normal_update()
    deri = BVHTree.FromBMesh(bm)
    tepe = max(v.co.z for v in bm.verts)
    boy = tepe - go.z  # göz hizasından tepeye

    ky, kz = 0, 0
    if yakin:
        u = max((v.co for v in bm.verts if abs(v.co.z - go.z) < boy * .5), key=lambda c: abs(c.x))
        ky, kz = u.y, u.z

    def kulagi(p):  # kulağın çevresindeki oval: 1'in içi kulak
        return math.hypot((p.y - ky + boy * .05) / (boy * .30), (p.z - kz + boy * .10) / (boy * .40)) if abs(p.x) > boy * .60 else 9

    def ic(p):  # saç çizgisi: alında yüksek ve hafif dalgalı, şakaktan kulağın üstüne ve enseye iner
        geri = max(0, min(1, (p.y - go.y) / (boy * 1.45)))
        dal = .035 * math.cos(p.x / boy * 5.2) + alin * math.exp(-((abs(p.x) / boy - .44) / .17) ** 2)
        if k and yakin:  # alın çizgisi şakaktan kulağın önüne yumuşakça iner
            return p.z - (go.z + boy * (.52 + dal - .62 * geri ** .8 - .62 * max(0, min(1, (geri - .30) / .5)) ** 1.2))
        if k:
            return p.z - (go.z + boy * (.50 + dal - 1.02 * geri ** .9))
        favori = max(0, 1 - abs(geri - .45) / .13) * .34
        return p.z - (go.z + boy * (.54 + dal - .96 * geri ** 1.15 - favori))
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < go.z - boy * .95], context='VERTS')
    kulak = (lambda c: kulagi(c) < 1) if yakin else lambda c: abs(c.x) > boy * .74 and c.z < go.z + boy * .12
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if ic(f.calc_center_median()) < 0 or kulak(f.calc_center_median())], context='FACES')
    en_buyuk_parca(bm)
    yumusat(bm, 10)
    bm.normal_update()
    for v in bm.verts:
        d = max(0, min(1, ic(v.co) / .030))
        if yakin:
            d = min(d, max(0, min(1, (kulagi(v.co) - 1.02) / .5)))
        ust = max(0, v.normal.z)
        on = max(0, -v.normal.y) * max(0, min(1, (v.co.z - go.z) / boy - .5)) * 2
        v.co += v.normal * ((.0008 + .0125 * d * (2 - d)) if k else (.0006 + (.0035 + .0145 * ust + .006 * on) * d * (2 - d)))
    yumusat(bm, 3)
    bm.normal_update()
    agac = BVHTree.FromBMesh(bm)
    yuzler = [(f.calc_center_median(), f.normal.copy(), f.calc_area()) for f in bm.faces]
    o = _nesnele(bm, 'sac', m)
    s = o.modifiers.new('k', 'SOLIDIFY')
    s.thickness, s.offset = .003, -1
    o.data.shade_smooth()
    # Tutamlar: kökten yüzeyi izleyerek akar
    if k:
        hedef = V((0, go.y + boy * 1.22, tepe - boy * .20))
    ag = [a for *_x, a in yuzler]
    teller = []
    n = 1500 if k else 1900
    for c, nr, _a in R.choices(yuzler, ag, k=n):
        p = c + V((R.uniform(-.004, .004), R.uniform(-.004, .004), R.uniform(-.004, .004)))
        kenar = ic(p) < .012
        if kenar:  # saç çizgisi yumuşak: tutamlar çizginin biraz önünden çıkar
            p = p + V((0, -.002, -R.uniform(0, .0045)))
        L = R.uniform(.05, .13) if k else R.uniform(.018, .034) * (1.25 if nr.z > .5 else .8)
        ad = 12 if k else 7
        P, ka = [], R.uniform(-.25, .25)
        lif = R.uniform(.0002, .0016) if k else R.uniform(.0004, .0034)
        for i in range(ad):
            q, nn, _i, _d = agac.find_nearest(p)
            t = i / (ad - 1)
            P.append(q + nn * (lif * (math.sin(math.pi * min(1, t * 1.1)) if k else t ** 1.3) - (.0004 if i == 0 else 0)))
            if k:
                yon = hedef - q
                if yon.length < .012:
                    break
            else:  # sol ayrımdan sağa ve geriye; yanlarda aşağı-geri
                ustte = max(0, min(1, (nn.z - .15) / .5))
                yon = V((.95 + .2 * ka, .55, .15)) * ustte + V((0, .75, -.8)) * (1 - ustte)
                if q.z > go.z + boy * .55 and nn.y < -.35:  # ön kâkül yukarı ve yana kalkar
                    yon = V((.75, .35, .9))
            yon = (yon - nn * yon.dot(nn)).normalized()
            yan = nn.cross(yon)
            p = q + (yon + yan * (ka * .35 * math.cos(3 * t))).normalized() * (L / ad)
        if len(P) > 3:
            teller.append((P, R.uniform(.0009, .0019) if k else R.uniform(.0008, .0016)))
    if k:
        # Topuz: elipsoide sarılı tutamlar
        M_, E = V((0, go.y + boy * 1.40, tepe - boy * .10)), V((boy * .37, boy * .33, boy * .35))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=32, ring_count=16, location=M_)
        t = bpy.context.active_object
        t.scale = E * .93
        t.data.shade_smooth()
        t.data.materials.append(m)
        t.name = 'topuz'
        for _ in range(420):
            e1 = V((R.gauss(0, .5), R.gauss(0, 1), R.gauss(0, .6))).normalized()
            e2 = e1.cross(V((R.gauss(0, .3), 1, R.gauss(0, .3)))).normalized()
            a0, a1, rr = R.uniform(0, 6.28), R.uniform(1.2, 2.8), R.uniform(.96, 1.05)
            P = []
            for i in range(11):
                a = a0 + a1 * i / 10
                q = (e1 * math.cos(a) + e2 * math.sin(a)).normalized() * rr
                P.append(M_ + V((q.x * E.x, q.y * E.y, q.z * E.z)))
            teller.append((P, R.uniform(.0010, .0021)))
        # Şakakta gevşek perçemler
        for y in (1, -1) if percem or not yakin else ():
            for j in range(7):
                x0, z0 = y * boy * (.70 + .02 * R.random()), go.z + boy * (.40 + .03 * j / 7)
                P = []
                for i in range(12):
                    t = i / 11
                    q = V((x0 + y * boy * (.10 * math.sin(t * 2.4) - .22 * t), go.y + boy * (.30 + .03 * j / 7 - .10 * math.sin(t * 2.8)), z0 - t * (.070 + .010 * R.random())))
                    P.append(q)
                P = [deri.find_nearest(q)[0] + deri.find_nearest(q)[1] * (.0025 + .0035 * math.sin(3.1 * i / 11)) for i, q in enumerate(P)]
                teller.append((P, .0010))
    _tel_yigini('sactel', teller, m)
    return o


AYAKKABI = {  # üst, taban, taban kalınlığı, bilek yüksekliği (m), eğim (öne doğru alçalma)
    'spor': ('#F1EEE8', '#FFFFFF', .024, .078, .10),
    'deri': ('#2A2422', '#171413', .016, .070, .16),
    'babet': ('#7C2A50', '#4A1830', .012, .056, .24),
}


def ayakkabi(b, gv, tur='spor'):
    """Ayağın dışbükey kabuğundan sade ayakkabı: üst, taban ve sporda bağcık. Ayağın altta kalan teni silinir."""
    ust, tab, kal, boy, egim = AYAKKABI[tur]
    mu, mt = duz('ayk', ust, .55 if tur == 'spor' else .35), duz('aykt', tab, .6)
    tum = kabuk(gv)
    for y in (1, -1):
        P = [v.co.copy() for v in tum.verts if v.co.z < .115 and v.co.x * y > 0]
        P = [p for p in P if abs(p.x) < .30]
        arka = max(p.y for p in P)
        kesit = lambda p: boy - egim * max(0, (arka - .055) - p.y)
        A = [p for p in P if p.z < max(.030, kesit(p)) + .012]
        bm = bmesh.new()
        for p in A:
            bm.verts.new(p)
        bmesh.ops.convex_hull(bm, input=bm.verts)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
        o = _nesnele(bm, 'ayk', mu)
        r = o.modifiers.new('r', 'REMESH')
        r.mode, r.voxel_size = 'VOXEL', .004
        bm = kabuk(o)
        bpy.data.objects.remove(o)
        yumusat(bm, 6)
        bm.normal_update()
        for v in bm.verts:
            v.co += v.normal * (.0050 if tur == 'spor' else .0035)
        # Bilek ağzı: eğik düzlem
        n = V((0, -math.sin(math.atan(egim)), math.cos(math.atan(egim))))
        kes(bm, (0, arka - .055, boy), n)
        o = _nesnele(bm, 'ayk', mu)
        q = o.modifiers.new('k', 'SOLIDIFY')
        q.thickness, q.offset = .0035, 1
        o.data.shade_smooth()
        # Taban: ayak izinin dışbükey çizgisi
        bm = bmesh.new()
        iz = [v.co for v in o.data.vertices if v.co.z < .035]
        c = sum((V((p.x, p.y, 0)) for p in iz), V()) / len(iz)
        for p in iz:
            d = (V((p.x, p.y, 0)) - c)
            bm.verts.new(c + d + d.normalized() * .0035)
        bmesh.ops.convex_hull(bm, input=bm.verts)
        K = [v.co.copy() for v in bm.verts]
        bm.free()
        # Açıya göre sıralı çevre
        K = sorted(K, key=lambda p: math.atan2(p.y - c.y, p.x - c.x))
        H2 = []
        for p in K:
            while len(H2) >= 2 and (H2[-1] - H2[-2]).cross(p - H2[-1]).z <= 0:
                H2.pop()
            H2.append(p)
        # Eşit aralıkla örnekle
        U = [0]
        for i in range(len(H2)):
            U.append(U[-1] + (H2[(i + 1) % len(H2)] - H2[i]).length)
        E = []
        for i in range(72):
            u = U[-1] * i / 72
            j = max(k for k in range(len(U) - 1) if U[k] <= u)
            E.append(H2[j].lerp(H2[(j + 1) % len(H2)], (u - U[j]) / max(1e-9, U[j + 1] - U[j])))
        for _ in range(3):
            E = [(E[i - 1] + E[i] * 2 + E[(i + 1) % 72]) / 4 for i in range(72)]
        z1, z0 = .010, .010 - kal
        KO = [V((p.x, p.y, z1)) for p in E] + [V((p.x, p.y, z0)) for p in E]
        F = [(i, (i + 1) % 72, 72 + (i + 1) % 72, 72 + i) for i in range(72)] + [tuple(range(72))[::-1], tuple(range(72, 144))]
        t = _nesne('aykt', KO, F, mt)
        bv = t.modifiers.new('b', 'BEVEL')
        bv.width, bv.segments, bv.limit_method = min(.0045, kal * .35), 3, 'ANGLE'
        if tur == 'spor':
            mb = duz('bagcik', '#C9C5BD', .7)
            orta = sorted(iz, key=lambda p: p.y)
            for i in range(4):
                yy = arka - .125 - i * .020
                x0 = [p.x for p in iz if abs(p.y - yy) < .012]
                if not x0:
                    continue
                xo = (min(x0) + max(x0)) / 2
                Q = yuzeye(o, [(xo + dx, yy, 0) for dx in np.linspace(-.016, .016, 7)], yon=(0, 0, -1), pay=.0012)
                if len(Q) > 3:
                    egri('bagcik', Q, .0019, mb)
    tum.free()
    # Ayakkabının içinde kalan ten
    bm = bmesh.new()
    bm.from_mesh(gv.data)
    arka = max(v.co.y for v in bm.verts if v.co.z < .06)
    sil = [v for v in bm.verts if v.co.z < min(.055, boy - egim * max(0, (arka - .055) - v.co.y)) - (.018 if tur == 'spor' else .024)]
    bmesh.ops.delete(bm, geom=sil, context='VERTS')
    bm.to_mesh(gv.data)
    bm.free()
    gv.data.update()


def gogus_yumusat(b, gv, kez=16):
    """Kadın gövdesinde göğüs, giysi altında tek yumuşak hacim olsun: yalnız göğüs kuşağı, yer yer sönümlü düzleştirme."""
    H = b['H'] / 100
    z = b['bolge']['gogus']['merkez'][1] / 100
    bm = bmesh.new()
    bm.from_mesh(gv.data)
    kol = bm.verts.layers.float['kol']
    vs = {v: max(0, 1 - ((v.co.z - z) / (.095 * H)) ** 2) * max(0, 1 - 2 * v[kol]) for v in bm.verts if not v.is_boundary}
    vs = {v: w for v, w in vs.items() if w > 0}
    kom = {v: [e.other_vert(v) for e in v.link_edges] for v in vs}
    for _ in range(kez):
        y = {v: sum((k.co for k in kom[v]), V()) / len(kom[v]) for v in vs}
        for v, w in vs.items():
            v.co = v.co.lerp(y[v], .7 * w)
    bm.to_mesh(gv.data)
    bm.free()
    gv.data.update()


def karin_yuvarla(b, gv, genis=.028):
    """Yandan bakışta karın sivri uçla değil yuvarlak biter: orta hattın ön eğrisi yükseklik boyunca yumuşatılır, gövdenin önü onu izler."""
    H = b['H'] / 100
    zk = b['bolge']['karin']['merkez'][1] / 100
    me = gv.data
    kol = np.zeros(len(me.vertices), np.float32)
    me.attributes['kol'].data.foreach_get('value', kol)
    P = np.zeros(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', P)
    P = P.reshape(-1, 3)
    Z = np.arange(zk - .24 * H, zk + .26 * H, .006)
    dg = bpy.context.evaluated_depsgraph_get()
    t = BVHTree.FromObject(gv.evaluated_get(dg), dg)
    on = []
    for z in Z:  # göbek çukuru dışarıda kalsın diye orta hattın iki yanından
        v = [q.y for q in (t.ray_cast(V((x, -.8, z)), V((0, 1, 0)))[0] for x in (-.022, .022)) if q is not None]
        on.append(min(v) if v else (on[-1] if on else 0))
    on = np.array(on)
    ag = np.exp(-(np.arange(-30, 31) * .006 / (genis * H)) ** 2 / 2)
    yum = np.convolve(np.pad(on, 30, mode='edge'), ag / ag.sum(), 'valid')
    kenar = np.clip(1 - np.abs(Z - zk) / (.20 * H), 0, 1)
    fark = (yum - on) * (kenar * kenar * (3 - 2 * kenar))
    arka = np.median(P[(kol < .3) & (np.abs(P[:, 2] - zk) < .1), 1])
    df, of = np.interp(P[:, 2], Z, fark, 0, 0), np.interp(P[:, 2], Z, on)
    w = np.clip((arka - P[:, 1]) / np.maximum(.02, arka - of), 0, 1) * (kol < .3)
    P[:, 1] += df * w
    me.vertices.foreach_set('co', P.ravel())
    me.update()


def carpan(gv):
    """Benzetim ve ayıklama için düzleştirilmiş gövde: göğüs ucu, göbek gibi ayrıntılar kumaşa çıkmaz. Kolsuz hâli mezura için."""
    if 'carpan' in bpy.data.objects:
        return bpy.data.objects['carpan']
    for ad, kolsuz in (('carpan', False), ('kolsuz', True)):
        bm = kabuk(gv)
        kol = bm.verts.layers.float['kol']
        vs = [v for v in bm.verts if v[kol] < .5 and not v.is_boundary]
        kom = {v: [e.other_vert(v) for e in v.link_edges] for v in vs}
        if not kolsuz:
            for _ in range(40 if gv.get('cins') == 'k' else 26):
                y = {v: sum((k.co for k in kom[v]), V()) / len(kom[v]) for v in vs}
                for v in vs:
                    v.co = v.co.lerp(y[v], .6)
            bm.normal_update()
            for v in vs:
                v.co += v.normal * (.004 if gv.get('cins') == 'k' else .003)
        else:
            bmesh.ops.delete(bm, geom=[v for v in bm.verts if v[kol] > .3], context='VERTS')
        me = bpy.data.meshes.new(ad)
        bm.to_mesh(me)
        bm.free()
        o = bpy.data.objects.new(ad, me)
        bpy.context.scene.collection.objects.link(o)
        o.hide_render = True
    return bpy.data.objects['carpan']


def ayikla(o, govde, pay=.0022, tekrar=2, zalt=-9):
    """Gövdeye giren köşeleri yüzeyin dışına iter."""
    dg = bpy.context.evaluated_depsgraph_get()
    t = BVHTree.FromObject(govde.evaluated_get(dg), dg)
    for _ in range(tekrar):
        for v in o.data.vertices:
            p, n, _i, d = t.find_nearest(v.co)
            if p is None or v.co.z < zalt:
                continue
            if (v.co - p).dot(n) < pay:
                v.co = p + n * pay
    o.data.update()


def bitir(o, kalin=.0022, seviye=1):
    q = o.modifiers.new('kalin', 'SOLIDIFY')
    q.thickness = kalin
    q.offset = 1
    q.use_rim = True
    s = o.modifiers.new('alt', 'SUBSURF')
    s.levels = seviye
    s.render_levels = seviye
    o.data.shade_smooth()


def serit_halka(ad, noktalar, normaller, en, kalin, m, yon=(0, 0, 1), egri=0):
    """Kapalı kenar bandı (yaka, manşet, kemer): noktalar boyunca, yon doğrultusunda en genişliğinde dikdörtgen kesit."""
    n = len(noktalar)
    KO, F = [], []
    for i in range(n):
        p, w = V(noktalar[i]), V(normaller[i]).normalized()
        y = V(yon[i]) if hasattr(yon[0], '__len__') else V(yon)
        for a, b in ((0, 0), (0, 1), (.5, 1.25), (1, 1), (1, 0)):
            KO.append(tuple(p + y * (en * a) + w * (kalin * b)))
    for i in range(n):
        j = (i + 1) % n
        for k in range(5):
            l = (k + 1) % 5
            F.append((i * 5 + k, i * 5 + l, j * 5 + l, j * 5 + k))
    o = _nesne(ad, KO, F, m)
    s = o.modifiers.new('alt', 'SUBSURF')
    s.levels = s.render_levels = 2
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    o.data.shade_smooth()
    return o


def egri(ad, noktalar, r, m, kapali=False):
    c = bpy.data.curves.new(ad, 'CURVE')
    c.dimensions = '3D'
    c.bevel_depth = r
    c.bevel_resolution = 2
    sp = c.splines.new('POLY')
    sp.points.add(len(noktalar) - 1)
    for i, p in enumerate(noktalar):
        sp.points[i].co = (*p, 1)
    sp.use_cyclic_u = kapali
    o = bpy.data.objects.new(ad, c)
    bpy.context.scene.collection.objects.link(o)
    c.materials.append(m)
    return o


def dikis(ad, noktalar, m, r=.0006, ada=.0032, ara=.0018):
    """Kesik dikiş: yol boyunca kısa ipler."""
    P = [V(p) for p in noktalar]
    uz = np.cumsum([0] + [(b - a).length for a, b in zip(P, P[1:])])
    c = bpy.data.curves.new(ad, 'CURVE')
    c.dimensions = '3D'
    c.bevel_depth = r
    c.bevel_resolution = 1

    def yer(d):
        i = min(len(P) - 2, max(0, int(np.searchsorted(uz, d, 'right')) - 1))
        return P[i].lerp(P[i + 1], (d - uz[i]) / max(1e-9, uz[i + 1] - uz[i]))
    d = 0
    while d + ada < uz[-1]:
        sp = c.splines.new('POLY')
        sp.points.add(1)
        sp.points[0].co = (*yer(d), 1)
        sp.points[1].co = (*yer(d + ada), 1)
        d += ada + ara
    o = bpy.data.objects.new(ad, c)
    bpy.context.scene.collection.objects.link(o)
    c.materials.append(m)
    return o


def yuzeye(o, noktalar, yon=(0, 1, 0), pay=.001):
    """Noktaları yon boyunca (kameradan içeri) giysinin yüzeyine düşürür."""
    dg = bpy.context.evaluated_depsgraph_get()
    t = BVHTree.FromObject(o.evaluated_get(dg), dg)
    L = []
    d = V(yon).normalized()
    for p in noktalar:
        q, n, _i, _d = t.ray_cast(V(p) - d * 1.0, d)
        if q is not None:
            L.append(tuple(q - d * pay))
    return L


# ---------------------------------------------------------------- giysiler
def _nesnele(bm, ad, m):
    me = bpy.data.meshes.new(ad)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # Açık ağda yön tahmini ters çıkabilir (kemer bandı gövdenin içine giriyordu): yüzler dışarı bakmalı
    or_ = sum((v.co for v in bm.verts), V()) / max(1, len(bm.verts))
    if sum(f.calc_area() * f.normal.dot(f.calc_center_median() - or_) for f in bm.faces) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(ad, me)
    bpy.context.scene.collection.objects.link(o)
    me.materials.append(m)
    me.shade_smooth()
    return o


def _grup(o, ad, agirlik):
    g = o.vertex_groups.new(name=ad)
    for i, w in enumerate(agirlik):
        if w > 0:
            g.add([i], float(min(1, w)), 'REPLACE')
    return ad


TISORT = {  # gövde payı (yarıçap oranı), kol payı, kol boyu (üst kol oranı), etek (kasıktan yukarı, H oranı), ensede payı
    'dar': dict(ge=.010, su=0, ko=.03, kb=.42, etek=.046, kucul=.03, egil=.5),
    'normal': dict(ge=.05, su=.55, ko=.24, kb=.58, etek=.018, kucul=0, egil=1.2),
    'rahat': dict(ge=.17, su=.95, ko=.66, kb=.88, etek=-.030, kucul=0, egil=2.5),
}
KADIN_TISORT = {  # kadın kalıbı: bele oturan, kısa kol, kalçada biten etek
    'dar': dict(kb=.34, etek=.070, kucul=.02),
    'normal': dict(ge=.03, su=.16, ko=.14, kb=.42, etek=.052, egil=.9),
    'rahat': dict(ge=.12, su=.62, ko=.42, kb=.66, etek=.012, egil=1.8),
}


def ust_kesim(b, gv, kb, etek, yaka=1.0, uzun=False):
    """Gövdeden tişört kabuğu: yaka, kol ağzı ve etek kesimi."""
    H = b['H'] / 100
    bm = kabuk(gv)
    kol = bm.verts.layers.float['kol']
    E = {k: V(bl(np.array(v))) for k, v in b['eklem'].items()}
    K = {k: (V(bl(np.array(p))), V(bl(np.array(q)))) for k, (p, q) in b['kemik'].items()}
    # Etek
    ek = b['kasik'] / 100 + max(etek, .012) * H
    kes(bm, (0, 0, ek), (0, 0, -1), None)
    # Kollar
    for y, t in ((1, 'L'), (-1, 'R')):
        p = K[f'upperarm01.{t}'][0]
        q = K[f'lowerarm01.{t}'][0]
        if uzun:
            p, q = q, K[f'wrist.{t}'][0]
        d = (q - p).normalized()
        kes(bm, p + (q - p) * kb, d, lambda v, y=y: v[kol] > .5 and v.co.x * y > 0)
    # Yaka: boynun dibinde öne eğik düzlem
    n0 = K['neck01'][0]
    z = n0.z + (.004 if yaka == 1.0 else .018 * yaka) * H
    if b['cins'] == 'k':
        z += (.011 if b['kasik'] < 74.5 else .005) * H
    kes(bm, (0, n0.y, z), (0, -.72 if b['cins'] == 'e' else -.61, 1), lambda v: abs(v.co.x) < .13 * H and v[kol] < .4)
    en_buyuk_parca(bm)
    return bm, E, K


def _ust_yumusat(o, z0, kez):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    vs = [v for v in bm.verts if v.co.z > z0 - .06 and not v.is_boundary]
    for _ in range(kez):
        y = {v: sum((e.other_vert(v).co for e in v.link_edges), V()) / len(v.link_edges) for v in vs}
        for v in vs:
            v.co = v.co.lerp(y[v], .5 * min(1, (v.co.z - z0 + .06) / .04))
    bm.to_mesh(o.data)
    bm.free()


def ortuleni_sil(gv, giysiler, pay=.022, uzak=.15, kolpay=.032):
    """Giysinin altında kalan ten silinir: kumaş yumuşatılınca ten dışarı taşmaz. Giysi kenarına yakın ten kalır."""
    dg = bpy.context.evaluated_depsgraph_get()
    agac = []
    for o in giysiler:
        bm = bmesh.new()
        bm.from_mesh(o.data)
        kn = [v.co.copy() for v in bm.verts if v.is_boundary]
        from mathutils.kdtree import KDTree
        kd = KDTree(max(1, len(kn)))
        for i, p in enumerate(kn):
            kd.insert(p, i)
        kd.balance()
        agac.append((BVHTree.FromBMesh(bm), kd))
        bm.free()
    bm = bmesh.new()
    bm.from_mesh(gv.data)
    bm.normal_update()
    kol = bm.verts.layers.float['kol']
    sil = []
    for v in bm.verts:
        for t, kd in agac:
            p, n, _i, d = t.ray_cast(v.co - v.normal * .055, v.normal, uzak)
            if p is not None and n.dot(v.normal) > (.75 if v[kol] > .02 else .1) and kd.find(p)[2] > (kolpay if v[kol] > .02 else pay) and kd.find(v.co)[2] > (kolpay if v[kol] > .02 else pay):
                sil.append(v)
                break
            # Dolgulu ve kırışık kumaşta ışın kıvrıma takılır: gövdede en yakın kumaş noktası da yeter
            if v[kol] <= .02 and kd.find(v.co)[2] > pay:
                p, _n, _i, d = t.find_nearest(v.co)
                if p is not None and d < .07 and kd.find(p)[2] > pay:
                    sil.append(v)
                    break
    bmesh.ops.delete(bm, geom=sil, context='VERTS')
    bm.to_mesh(gv.data)
    bm.free()
    gv.data.update()


def tisort(b, gv, m, m2, kalip='normal', ayar=None, kare=24, bas=None):
    a = dict(TISORT[kalip], **(KADIN_TISORT[kalip] if b['cins'] == 'k' else {}), **{})
    a.update(ayar or {})
    gv['cins'] = b['cins']
    cg = carpan(gv)
    H = b['H'] / 100
    uzun = a.get('uzun')
    bm, E, K = ust_kesim(b, gv, uzun or a['kb'], a['etek'], yaka=a.get('yaka', 1.0), uzun=bool(uzun))
    kol = bm.verts.layers.float['kol']
    bm.normal_update()
    # Yaka çizgisi düzgün oval olsun (küçültmeyen yumuşatma)
    yk = max(kenarlar(bm), key=lambda h: sum(v.co.z for v in h) / len(h))
    for i in range(60):
        w = .5 if i % 2 == 0 else -.52
        Q = [(yk[j - 1].co + yk[(j + 1) % len(yk)].co) / 2 - v.co for j, v in enumerate(yk)]
        for v, q in zip(yk, Q):
            v.co += q * w
    # Küçük girinti çıkıntılar (göbek, kas) kaybolsun
    nrm = {v: v.normal.copy() for v in bm.verts}
    yumusat(bm, 10 if kalip != 'dar' else 6)
    bm.normal_update()
    omuzz = K['upperarm01.L'][0].z
    # Yükseklik dilimlerinde gövdenin yarı eni (GX), yarı derinliği (GY) ve orta y'si (OY); sütun = en genişi
    P = np.array([v.co[:] for v in bm.verts if v[kol] < .25])
    z0, z1, dz = P[:, 2].min(), P[:, 2].max(), .012 * H
    n = int((z1 - z0) / dz) + 1
    GX, GY, OY = np.zeros(n), np.zeros(n), np.zeros(n)
    for i in range(n):
        q = P[abs(P[:, 2] - (z0 + (i + .5) * dz)) < dz]
        GX[i], GY[i], OY[i] = abs(q[:, 0]).max(), (q[:, 1].max() - q[:, 1].min()) / 2, (q[:, 1].max() + q[:, 1].min()) / 2
    for A in (GX, GY, OY):
        A[:] = np.convolve(np.r_[A[:1], A[:1], A, A[-1:], A[-1:]], np.ones(5) / 5, 'valid')
    alt_ = np.array([z0 + (i + .5) * dz < omuzz - .06 * H for i in range(n)])
    SX, SY = GX[alt_].max(), GY[alt_].max()
    for v in bm.verts:
        w = v[kol]
        y = 1 if v.co.x > 0 else -1
        t = 'L' if y > 0 else 'R'
        p, q = K[f'upperarm01.{t}'][0], K[f'lowerarm01.{t}'][0]
        d = (q - p).normalized()
        s = max(0, (v.co - p).dot(d))
        eks = p + d * s
        if uzun and s > (q - p).length:
            r_ = K[f'wrist.{t}'][0]
            d2 = (r_ - q).normalized()
            eks = q + d2 * max(0, (v.co - q).dot(d2))
        rk = v.co - eks
        # Kol: eksenden dışa; omuzda sıfır, ağızda tam
        uk = min(1, s / (.10 * H))
        kolp = rk * a['ko'] * uk
        # Gövde: düşey eksenden dışa; omuz hizasında sıfır, göğüste tam
        g = max(0, min(1, (omuzz + .02 * H - v.co.z) / (.11 * H)))
        # Kumaş göğüs, karın ve kalçanın en geniş yerinden düz iner: gövde kesiti 'sütun' oranında o sütuna yaklaşır
        zi = min(len(GX) - 1, max(0, int((v.co.z - z0) / dz)))
        fx, fy = 1 + a['su'] * (SX / GX[zi] - 1), 1 + a['su'] * (SY / GY[zi] - 1)
        gp = V((v.co.x * (fx * (1 + a['ge']) - 1), (v.co.y - OY[zi]) * (fy * (1 + a['ge'] * 1.1) - 1), 0)) * (g * g * (3 - 2 * g))
        v.co += gp * (1 - w) + kolp * w + v.normal * (.0035 if kalip == 'dar' else .006)
    if a['etek'] < .012:  # uzun etek: alt halka aşağı uzar
        alt = min(kenarlar(bm), key=lambda h: sum(v.co.z for v in h) / len(h))
        boy = (.012 - a['etek']) * H
        halka = alt
        kat = max(5, int(boy / .022))
        for _ in range(kat):
            yeni = [bm.verts.new(v.co - V((0, 0, boy / kat))) for v in halka]
            for i in range(len(halka)):
                j = (i + 1) % len(halka)
                bm.faces.new((halka[i], halka[j], yeni[j], yeni[i]))
            halka = yeni
    bm.normal_update()
    yumusat(bm, 4 if kalip != 'rahat' else 9)
    # Etek ve kol ağzı düz kalsın diye kenarlar işaretlenir
    H_ = sorted(kenarlar(bm), key=lambda h: -sum(v.co.z for v in h) / len(h))
    bm.verts.index_update()
    yaka = [v.index for v in H_[0]]
    nd = np.array([v.co[:] for v in bm.verts])
    o = _nesnele(bm, 'tisort', m)
    ym = nd[yaka]
    uz = np.array([np.min(np.linalg.norm(ym - p, axis=1)) for p in nd])
    if kare:
        _grup(o, 'sabit', np.clip(1.4 - uz / .035, 0, 1))
        benzet(o, cg, kare, 'sabit', egilme=a['egil'], kucul=a['kucul'], sertlik=10 if kalip != 'dar' else 20)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    yumusat(bm, {'dar': 2, 'normal': 4, 'rahat': 6}[kalip])
    # Göğüste kumaş kırışığı toplanmasın: göğüs altının üstü ayrıca düzleşir
    gz = b['bolge']['gogus']['merkez'][1] / 100 - .055 * H
    ust_ = [v for v in bm.verts if v.co.z > gz and not v.is_boundary]
    for _ in range(0 if a.get('uzun') else 26 if b['cins'] == 'k' and kalip != 'dar' else 6):
        y = {v: sum((e.other_vert(v).co for e in v.link_edges), V()) / len(v.link_edges) for v in ust_}
        for v in ust_:
            v.co = v.co.lerp(y[v], .5 * min(1, (v.co.z - gz) / .04))
    if bas:
        bas(bm, K, H)
    bm.to_mesh(o.data)
    bm.free()
    ayikla(o, cg)
    if b['cins'] == 'k':
        _ust_yumusat(o, gz, 14)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.normal_update()
    for ad, c, r in b.get('yerler', []):
        _oturt([v for v in bm.verts if not v.is_boundary], ad, c, r)
    bm.to_mesh(o.data)
    bm.free()
    # Yaka ribanası ve dikişler
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.normal_update()
    L = sorted(kenarlar(bm), key=lambda h: -sum(v.co.z for v in h) / len(h))
    halkalar = [[(v.co.copy(), v.normal.copy()) for v in h] for h in L]
    bm.free()
    bitir(o)
    return o, halkalar


def yaka_bandi(halka, m, en=.017, kalin=.0032):
    n = len(halka)
    c = sum((p for p, _ in halka), V()) / n
    P, N, Y = [], [], []
    for i in range(n):
        p, nr = halka[i]
        t = (halka[(i + 1) % n][0] - halka[i - 1][0]).normalized()
        ic = (c - p).normalized()
        nr = nr.normalized()
        y = nr.cross(t).normalized()
        if y.dot(ic + V((0, 0, .6))) < 0:
            y = -y
        P.append(p + nr * .0004 - y * .002)
        N.append(nr)
        Y.append((y + V((0, 0, .25)) + ic * .15).normalized())
    for _ in range(6):
        Y = [(Y[i - 1] + Y[i] * 2 + Y[(i + 1) % n]).normalized() for i in range(n)]
        N = [(N[i - 1] + N[i] * 2 + N[(i + 1) % n]).normalized() for i in range(n)]
    return serit_halka('yaka', P, N, en, kalin, m, Y)


# ---------------------------------------------------------------- pantolon
PANTOLON = {  # ust: bel çizgisi (kasık + H oranı), uy: uyluk payı, diz/paca: yarı genişlik (H oranı)
    'jean': dict(ust=.118, bol=.012, uy=.06, diz=.043, paca=.037),
    'chino': dict(ust=.120, bol=.014, uy=.08, diz=.042, paca=.034),
    'kumas': dict(ust=.122, bol=.014, uy=.12, diz=.047, paca=.042),
}


def pantolon(b, gv, m, tur='jean', dikisli=None, metal=None, kare=26, kemer=None):
    a = PANTOLON[tur]
    H = b['H'] / 100
    kz = b['kasik'] / 100
    bm = kabuk(gv)
    kol = bm.verts.layers.float['kol']
    K = {k: (V(bl(np.array(p))), V(bl(np.array(q)))) for k, (p, q) in b['kemik'].items()}
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v[kol] > .4], context='VERTS')
    ust = kz + a['ust'] * H
    kes(bm, (0, 0, ust), (0, .07, 1))
    kes(bm, (0, 0, .030 * H), (0, 0, -1))
    en_buyuk_parca(bm)
    yumusat(bm, 8)
    bm.normal_update()
    ek = {}
    for y, t in ((1, 'L'), (-1, 'R')):
        ek[y] = (K[f'upperleg01.{t}'][0], K[f'lowerleg01.{t}'][0], K[f'foot.{t}'][0])
    for v in bm.verts:
        y = 1 if v.co.x > 0 else -1
        kal, diz, bil = ek[y]
        z = v.co.z
        # Bacak ekseni: kalça → diz → bilek
        p, q = (kal, diz) if z > diz.z else (diz, bil)
        s = (p.z - z) / max(1e-6, p.z - q.z)
        c = p.lerp(q, max(0, min(1.15, s)))
        if z < kz + .01 * H:
            r = V((v.co.x - c.x, v.co.y - c.y, 0))
            u = max(1e-6, r.length)
            tt = max(0, min(1, (kz - z) / (kz - diz.z)))
            R = (a['diz'] if z > diz.z else a['diz'] + (a['paca'] - a['diz']) * min(1, (diz.z - z) / (diz.z - bil.z))) * H
            hed = max(u + .006, u * (1 - tt) * (1 + a['uy']) + tt * max(R, u + .006))
            g = max(0, min(1, (kz + .01 * H - z) / (.05 * H)))
            v.co += r * ((hed / u - 1) * g)
        v.co += v.normal * (.0045 + a['bol'] * H * .2 * max(0, 1 - abs(z - kz) / (.12 * H)))
        if v.co.x * y < .0015 and z < kz - .004:
            v.co.x = .0015 * y
    yumusat(bm, 5)
    nd = np.array([v.co[:] for v in bm.verts])
    o = _nesnele(bm, 'pantolon', m)
    if kare:
        _grup(o, 'sabit', np.clip(1.5 - (ust - nd[:, 2]) / (.05 * H), 0, 1))
        benzet(o, gv, kare, 'sabit', egilme=3, sertlik=14, kutle=.4)
    ayikla(o, gv)
    # Yıpranma özniteliği: uyluk önü ve diz
    ac = np.zeros(len(o.data.vertices), np.float32)
    for i, v in enumerate(o.data.vertices):
        y = 1 if v.co.x > 0 else -1
        kal, diz, bil = ek[y]
        c = kal.lerp(diz, .55) if v.co.z > diz.z else diz.lerp(bil, .3)
        on = max(0, -(v.co.y - c.y) / (.05 * H))
        ac[i] = min(1, on) * math.exp(-((v.co.x - c.x) / (.035 * H)) ** 2) * (math.exp(-((v.co.z - kal.lerp(diz, .55).z) / (.10 * H)) ** 2) + .5 * math.exp(-((v.co.z - diz.z) / (.04 * H)) ** 2)) * .75
    at = o.data.attributes.new('acilma', 'FLOAT', 'POINT')
    at.data.foreach_set('value', ac)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.normal_update()
    L = sorted(kenarlar(bm), key=lambda h: -sum(v.co.z for v in h) / len(h))
    halkalar = [[(v.co.copy(), v.normal.copy()) for v in h] for h in L]
    bm.free()
    bitir(o)
    bel = halkalar[0]
    # Kemer bandı
    n = len(bel)
    P = [p for p, _ in bel]
    N = [V((q.x, q.y, 0)).normalized() for _, q in bel]
    for _ in range(8):
        N = [(N[i - 1] + N[i] * 2 + N[(i + 1) % n]).normalized() for i in range(n)]
    P = [p - V((0, 0, .004)) + q * .0006 for p, q in zip(P, N)]
    en = .036 * H / 1.7
    carpan(gv)
    # Karın kemerin üstüne taşıyorsa bant onu izler: üst kenar gövdenin dışında kalacak kadar dışarı yatar
    dg = bpy.context.evaluated_depsgraph_get()
    t = BVHTree.FromObject(bpy.data.objects['kolsuz'].evaluated_get(dg), dg)  # kolsuz: bele değen el bandı itmez
    yat = [0.0] * n
    for i in range(n):
        for k in (.35, .7, 1, 1.15):
            c = P[i] + V((0, 0, en * k))
            q, _n, _i, u = t.ray_cast(c + N[i] * .06, -N[i], .06)
            if q is not None and .06 - u < a.get('yat', .06):
                yat[i] = max(yat[i], (.06 - u + .0025) / min(k, 1))
    genis = [max(yat[(i + j) % n] for j in range(-3, 4)) for i in range(n)]
    for _ in range(10):
        genis = [(genis[i - 1] + genis[i] * 2 + genis[(i + 1) % n]) / 4 for i in range(n)]
    Y = [V((0, 0, 1)) + N[i] * (max(genis[i], yat[i]) / en) for i in range(n)]
    bant = serit_halka('kemer', P, N, en, .0036, m, Y)
    at = bant.data.attributes.new('acilma', 'FLOAT', 'POINT')
    at.data.foreach_set('value', np.full(len(bant.data.vertices), .1, np.float32))
    if dikisli:
        _jean_dikis(b, gv, o, bant, P, N, en, dikisli, metal, kz, H, ust, ek, Y)
    return o, bant, (P, N, en, ust)


def _jean_dikis(b, gv, o, bant, P, N, en, ip, metal, kz, H, ust, ek, Y):
    n = len(P)
    kap = lambda l: list(l) + [l[0]]
    for t in (.14, .86):
        dikis('dk', [tuple(P[i] + N[i] * .0048 + Y[i] * (en * t)) for i in kap(range(n))], ip)
    yz = lambda L, yon=(0, 1, 0), pay=.0016: yuzeye(o, L, yon, pay)
    # Fermuar payı (J dikişi) ve ön orta dikiş
    d = .020 * H
    J = [(-d, 0, ust - .002 - t * .058 * H) for t in np.linspace(0, 1, 16)] + [(-d + d * (1 - math.cos(a)), 0, ust - .002 - .058 * H - d * 1.2 * math.sin(a)) for a in np.linspace(0, math.pi / 2, 9)]
    dikis('dk', yz(J), ip)
    dikis('dk', yz([(x + .003, y, z) for x, y, z in J]), ip)
    egri('ok', yz([(0, 0, ust - t * (ust - kz - .012 * H)) for t in np.linspace(.02, 1, 26)], pay=.0004), .0007, duz('ek', '#16233B', .9))
    # Ön cepler: kavisli ağız
    ykx = max(abs(p.x) for p in P)
    for y in (1, -1):
        x0, x1 = ykx * .50 * y, ykx * 1.0 * y
        C = [(x0 + (x1 - x0) * (1 - math.cos(a)) , 0, ust - .003 - .046 * H * math.sin(a)) for a in np.linspace(0, math.pi / 2, 22)]
        C = [(x, yy, z) for x, yy, z in C if abs(x) < ykx * .97]
        q = yz(C)
        dikis('dk', q, ip)
        dikis('dk', yz([(x * .995, yy, z - .0045) for x, yy, z in C]), ip)
        # Kemer köprüleri
        for x in (ykx * .56 * y,):
            i = min(range(n), key=lambda i: abs(P[i].x - x) + (0 if P[i].y < 0 else 9))
            t = V((-N[i].y, N[i].x, 0))
            k = [tuple(P[i] + N[i] * (.0052 + .0035 * math.sin(math.pi * s)) + Y[i] * (en * (1.08 * s - .06))) for s in np.linspace(0, 1, 9)]
            KO = [tuple(V(p) + t * w) for p in k for w in (-.0055, .0055)]
            q2 = _nesne('kopru', KO, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(8)], o.data.materials[0])
            q2.modifiers.new('k', 'SOLIDIFY').thickness = .0018
    # Düğme
    i = min(range(n), key=lambda i: abs(P[i].x) + (0 if P[i].y < 0 else 9))
    if metal:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=P[i] + N[i] * .0055 + Y[i] * (en * .5), segments=28, ring_count=14)
        d = bpy.context.active_object
        d.scale = (.0085, .0028, .0085)
        d.data.materials.append(metal)
        d.data.shade_smooth()


def mezura_halka(gv_list, z, en, m, egim=0.0, pay=.003, eks=(0, 0), n=160, yari=.5, yan=0.0):
    """Giysinin/gövdenin dışını saran 3B mezura bandı (z: orta yükseklik; egim: önde aşağı eğim; yan: iki yanda yükselme, m)."""
    dg = bpy.context.evaluated_depsgraph_get()
    T = [BVHTree.FromObject(o.evaluated_get(dg), dg) for o in gv_list]
    P, N = [], []
    for i in range(n):
        a = 2 * math.pi * i / n
        d = V((math.sin(a), -math.cos(a), 0))
        zz = z - egim * max(-1, min(1, math.cos(a))) + yan * math.sin(a) ** 2
        en_ = 0
        for t in T:
            for dz in (-.4, 0, .4):
                q, _n, _i, u = t.ray_cast(V((eks[0], eks[1], zz + dz * en)) + d * yari, -d)
                if q is not None:
                    en_ = max(en_, yari - u)
        P.append([a, en_, zz])
    r = np.array([p[1] for p in P])
    # Gergin şerit: dışbükey zarf
    xy = np.c_[r * np.sin([p[0] for p in P]), -r * np.cos([p[0] for p in P])]
    z2 = M.G._zarf(xy)
    ac = np.arctan2(z2[:, 0], -z2[:, 1]) % (2 * math.pi)
    KP, KN = [], []
    for a, _r, zz in P:
        d = np.array([math.sin(a), -math.cos(a)])
        en_ = 1e9
        for i in range(len(z2)):
            p, q = z2[i], z2[(i + 1) % len(z2)]
            nr = np.array([q[1] - p[1], -(q[0] - p[0])])
            u = nr @ d
            if u > 1e-9:
                en_ = min(en_, (nr @ p) / u)
        KP.append(V((d[0] * (en_ + pay) + eks[0], d[1] * (en_ + pay) + eks[1], zz - en / 2)))
        KN.append(V((d[0], d[1], 0)))
    o = serit_halka('mezura', KP, KN, en, .0012, m)
    return o, KP, KN


def mezura_malzeme(renk='#FFC64B'):
    return duz('mezura', renk, .45)


def cizgiler(KP, KN, en, m, adim=.01, kalin=.0012, boylar=(.62, .38)):
    """Mezura üstünde cm çizgileri: ince koyu dikdörtgenler."""
    n = len(KP)
    uz = [0]
    for i in range(n):
        uz.append(uz[-1] + (KP[(i + 1) % n] - KP[i]).length)
    KO, F = [], []
    k = 0
    d = 0
    while d < uz[-1] - adim * .5:
        i = min(n - 1, int(np.searchsorted(uz, d, 'right')) - 1)
        s = (d - uz[i]) / (uz[i + 1] - uz[i])
        p = KP[i].lerp(KP[(i + 1) % n], s) + KN[i] * .0024
        t = (KP[(i + 1) % n] - KP[i]).normalized() * kalin * .5
        b = en * boylar[k % 5 != 0]
        j = len(KO)
        KO += [tuple(p - t + V((0, 0, en * .06))), tuple(p + t + V((0, 0, en * .06))), tuple(p + t + V((0, 0, b))), tuple(p - t + V((0, 0, b)))]
        F.append((j, j + 1, j + 2, j + 3))
        d += adim
        k += 1
    return _nesne('cizgi', KO, F, m)


def altina_sok(pan, ust, pay=.009):
    """Üst pantolonun üstünde durur: pantolonun kapanan yeri silinir, etek pantolona değmesin diye açıya göre yumuşak bir profille dışarı itilir."""
    alt = min((ust.matrix_world @ v.co).z for v in ust.data.vertices)
    bm = bmesh.new()
    bm.from_mesh(pan.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > alt + .030], context='VERTS')
    bm.to_mesh(pan.data)
    bm.free()
    for o in list(bpy.data.objects):
        if o.name.split('.')[0] in ('kemer', 'dk', 'ok', 'kopru', 'Sphere') and o.name != 'goz':
            bpy.data.objects.remove(o, do_unlink=True)
    dg = bpy.context.evaluated_depsgraph_get()
    t = BVHTree.FromObject(pan.evaluated_get(dg), dg)
    bm = bmesh.new()
    bm.from_mesh(ust.data)
    en_buyuk_parca(bm)
    bm.to_mesh(ust.data)
    bm.free()
    A = [v for v in ust.data.vertices if v.co.z < alt + .045]
    cy = sum(v.co.y for v in A) / len(A)
    N = 72
    it = np.zeros(N)
    for v in A:
        p, n, _i, d = t.find_nearest(v.co)
        if p is None or d > .08:
            continue
        i = int((math.atan2(v.co.y - cy, v.co.x) / (2 * math.pi) % 1) * N) % N
        it[i] = max(it[i], pay - (v.co - p).dot(n))
    it = np.max([np.roll(it, k) for k in range(-3, 4)], axis=0)
    g = np.exp(-np.arange(-6, 7) ** 2 / 14.0)
    it = sum(np.roll(it, k) * w for k, w in zip(range(-6, 7), g / g.sum()))
    for v in ust.data.vertices:
        w = min(1, max(0, (alt + .16 - v.co.z) / .13))
        if w <= 0:
            continue
        w = w * w * (3 - 2 * w)
        r = V((v.co.x, v.co.y - cy, 0))
        u = (math.atan2(r.y, r.x) / (2 * math.pi) % 1) * N - .5
        i = int(math.floor(u))
        q = it[i % N] * (1 - (u - i)) + it[(i + 1) % N] * (u - i)
        v.co += r.normalized() * q * w
    ust.data.update()


def acik_bant(ad, P, D, W, en, kalin, m):
    """Açık uçlu yatık şerit: P tabanı, D genişlik yönü, W dış yön, en nokta başına genişlik."""
    KO, F = [], []
    n = len(P)
    for i in range(n):
        for k in range(5):
            u = k / 4
            KO.append(tuple(P[i] + D[i] * (en[i] * u) + W[i] * (kalin * 2.2 * math.sin(math.pi * u) * .5)))
    for i in range(n - 1):
        for k in range(4):
            F.append((i * 5 + k, i * 5 + k + 1, (i + 1) * 5 + k + 1, (i + 1) * 5 + k))
    o = _nesne(ad, KO, F, m)
    q = o.modifiers.new('k', 'SOLIDIFY')
    q.thickness = kalin
    q.offset = 0
    s = o.modifiers.new('a', 'SUBSURF')
    s.levels = s.render_levels = 2
    o.data.shade_smooth()
    return o


def _on(halka):
    return min(range(len(halka)), key=lambda i: abs(halka[i][0].x) + (0 if halka[i][0].y < sum(p.y for p, _ in halka) / len(halka) else 9))


def gomlek_yaka(halka, m, H, boy=.040, dik=.026, bosluk=.010):
    """Dik yaka + dışa katlanan yaka yaprağı (önde açık)."""
    i0 = _on(halka)
    n = len(halka)
    P = [halka[(i0 + k) % n][0].copy() for k in range(n)]
    c = sum(P, V()) / n
    for _ in range(6):
        P = [(P[k - 1] + P[k] * 2 + P[(k + 1) % n]) / 4 for k in range(n)]
    W = [V(((p - c).x, (p - c).y, 0)).normalized() for p in P]
    serit_halka('yaka', [p - V((0, 0, .004)) + w * -.001 for p, w in zip(P, W)], W, dik, .0025, m, [(V((0, 0, 1)) - w * .22).normalized() for w in W])
    uz = np.cumsum([0] + [(P[(k + 1) % n] - P[k]).length for k in range(n)])
    T = uz[-1]
    sec = [k for k in range(n) if bosluk < uz[k] < T - bosluk]
    PP, D, WW, E = [], [], [], []
    for k in sec:
        t = min(uz[k], T - uz[k]) / T
        w = W[k]
        PP.append(P[k] + V((0, 0, dik - .005)) - w * (.22 * dik - .002))
        D.append((w * .62 + V((0, 0, -1))).normalized())
        WW.append((w + V((0, 0, .45))).normalized())
        E.append(boy * (1 + .75 * math.exp(-t / .05)))
    acik_bant('yaprak', PP, D, WW, E, .0026, m)


def on_serit(o, x0, x1, z0, z1, m, pay=.0016, n=60, k=5):
    """Ön orta boyunca giysiye yatan şerit (düğme payı)."""
    dg = bpy.context.evaluated_depsgraph_get()
    t = BVHTree.FromObject(o.evaluated_get(dg), dg)
    KO, F, son = [], [], None
    for i in range(n + 1):
        z = z1 + (z0 - z1) * i / n
        for j in range(k + 1):
            x = x0 + (x1 - x0) * j / k
            q, _n, _i, _d = t.ray_cast(V((x, -1, z)), V((0, 1, 0)))
            y = q.y - pay if q is not None else (son if son is not None else -.1)
            son = y
            KO.append((x, y, z))
    for i in range(n):
        for j in range(k):
            a = i * (k + 1) + j
            F.append((a, a + 1, a + k + 2, a + k + 1))
    q = _nesne('serit', KO, F, m)
    q.modifiers.new('k', 'SOLIDIFY').thickness = .0016
    return q


def dugmeler(o, x, zler, r, m, pay=.004):
    for p in yuzeye(o, [(x, 0, z) for z in zler], pay=pay):
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=.0022, location=p, rotation=(math.pi / 2, 0, 0), vertices=32)
        d = bpy.context.active_object
        d.name = 'dugme'
        d.modifiers.new('b', 'BEVEL').width = .0007
        d.data.materials.append(m)


def manset(halka, m, en, kalin=.003):
    c = sum((p for p, _ in halka), V()) / len(halka)
    n = len(halka)
    t = V()
    for i in range(n):
        t += (halka[i][0] - c).cross(halka[(i + 1) % n][0] - c)
    t.normalize()
    if t.z > 0:
        t = -t
    P = [p - t * .004 for p, _ in halka]
    N = [((p - c) - t * (p - c).dot(t)).normalized() for p, _ in halka]
    return serit_halka('manset', P, N, en, kalin, m, tuple(t))


def dolgu_bas(aralik=.062, guc=.016):
    """Mont: yatay dolgu bölmeleri (gövdede yükseklik, kolda kol boyu)."""
    def f(bm, K, H):
        kol = bm.verts.layers.float.get('kol')
        bm.normal_update()
        nrm = {v: v.normal.copy() for v in bm.verts}
        for v in bm.verts:
            w = v[kol] if kol else 0
            t = 'L' if v.co.x > 0 else 'R'
            p, q = K[f'upperarm01.{t}'][0], K[f'wrist.{t}'][0]
            s = (v.co - p).dot((q - p).normalized())
            u = (p.z - s * 1.0) if w > .5 else v.co.z
            v.co += nrm[v] * guc * (abs(math.sin(math.pi * u / aralik)) ** .55 - .25)
    return f
