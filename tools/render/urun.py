# Paketli ürünlerin ambalajsız ortak tür görselleri: 3B sahne, ortak ışık, kamera ve gölge (kullanıcı isteği, 22 Aralık 2026).
# Tamamen bu projede üretilir; marka, logo, kabartma yazı, tanınan ürün kalıbı ya da fotoğraf kullanılmaz: türün sade hâli.
# Gerekli: Blender'ın Python paketi (pip install bpy; yalnız derleme aracı, uygulamaya girmez), numpy ve Pillow.
#   python tools/render/urun.py [tür ...] [--cikti img/urun/tur] [--boyut 520] [--ornek 64]
# İçecekler icecek.py'de. Son adım (kırpma, %84 kadraj, ortak gölge, ≤ 24 KB) tools/urun-tur-gorsel.py ile aynı ölçülerde.
import io, math, os, random, sys, tempfile, time
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector, noise

W, ORAN, SINIR = 320, .84, 24 * 1024
rnd = random.Random(7)
pi, sin, cos = math.pi, math.sin, math.cos

def arg(ad, v):
    return type(v)(sys.argv[sys.argv.index(ad) + 1]) if ad in sys.argv else v

def hx(s):
    """#RRGGBB (sRGB) → doğrusal RGB"""
    c = [int(s.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)

def yum(a, b, x):
    t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

def gur(x, y, z=0, okt=4):
    return noise.fractal(Vector((x, y, z)), 1, 2, okt)

# ---------------------------------------------------------------- malzeme
def mal(ad, renk, renk2=None, olcek=3, gecis=(.38, .62), kavruk=None, puruz=.5, puruz_oyna=0, ss=0, ssr=(1, .5, .3), sso=.08, cila=0, parlak=.5,
        kab=(), rast=(0, 0, 0), benek=None, gecir=0, ior=1.45, uzat=(1, 1, 1), metal=0, tuy=0):
    """Principled + prosedürel doku. renk/renk2: gürültüyle karışır; kavruk: 'k' köşe niteliğiyle (0..1) karışan pişme rengi;
    kab: [(tür, ölçek, güç)] kabartma katmanları; rast: nesne başına (ton, doygunluk, parlaklık) oynaması; benek: (renk, ölçek, eşik)."""
    m = bpy.data.materials.new(ad); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; N.clear()
    out = N.new('ShaderNodeOutputMaterial'); p = N.new('ShaderNodeBsdfPrincipled'); L.new(p.outputs[0], out.inputs['Surface'])
    tc = N.new('ShaderNodeTexCoord'); oi = N.new('ShaderNodeObjectInfo'); vm = N.new('ShaderNodeVectorMath'); vm.operation = 'MULTIPLY_ADD'
    vm.inputs[1].default_value = uzat; L.new(tc.outputs['Object'], vm.inputs[0])
    sc = N.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs[0].default_value = (31, 17, 23); L.new(oi.outputs['Random'], sc.inputs['Scale']); L.new(sc.outputs[0], vm.inputs[2])
    def nz(tur, o, det=4):
        if tur == 'voronoi' or tur == 'hucre':
            n = N.new('ShaderNodeTexVoronoi'); n.inputs['Scale'].default_value = o
            if tur == 'hucre': n.feature = 'DISTANCE_TO_EDGE'
        elif tur == 'dalga':
            n = N.new('ShaderNodeTexWave'); n.inputs['Scale'].default_value = o; n.inputs['Distortion'].default_value = 3; n.inputs['Detail'].default_value = 3
        else:
            n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = o; n.inputs['Detail'].default_value = det
        L.new(vm.outputs[0], n.inputs['Vector']); return n.outputs['Color'] if tur == 'dalga' else n.outputs[0]
    def oran(s, a, b):
        r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = a; r.inputs[2].default_value = b; r.interpolation_type = 'SMOOTHSTEP'; L.new(s, r.inputs[0]); return r.outputs[0]
    def kar(f, a, b):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(f, x.inputs[0])
        for i, v in ((6, a), (7, b)):
            if isinstance(v, tuple): x.inputs[i].default_value = (*v, 1)
            else: L.new(v, x.inputs[i])
        return x.outputs[2]
    c = renk
    if renk2: c = kar(oran(nz('gurultu', olcek, 6), *gecis), c, renk2)
    if benek: c = kar(oran(nz('gurultu', benek[1], 2), benek[2], benek[2] + .06), c, benek[0])
    if kavruk:
        a = N.new('ShaderNodeAttribute'); a.attribute_name = 'k'; c = kar(a.outputs['Fac'], c, kavruk)
    if any(rast):
        h = N.new('ShaderNodeHueSaturation')
        for i, (k, r) in enumerate(zip(('Hue', 'Saturation', 'Value'), rast)):
            q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = 7.13 * (i + 1); L.new(oi.outputs['Random'], q.inputs[0])
            f = N.new('ShaderNodeMath'); f.operation = 'FRACT'; L.new(q.outputs[0], f.inputs[0])
            r2 = N.new('ShaderNodeMapRange'); o = .5 if k == 'Hue' else 1; r2.inputs[3].default_value = o - r; r2.inputs[4].default_value = o + r; L.new(f.outputs[0], r2.inputs[0]); L.new(r2.outputs[0], h.inputs[k])
        if isinstance(c, tuple): h.inputs['Color'].default_value = (*c, 1)
        else: L.new(c, h.inputs['Color'])
        c = h.outputs[0]
    if isinstance(c, tuple): p.inputs['Base Color'].default_value = (*c, 1)
    else: L.new(c, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = puruz
    if puruz_oyna:
        r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = puruz - puruz_oyna; r.inputs[4].default_value = puruz + puruz_oyna
        L.new(nz('gurultu', 5), r.inputs[0]); L.new(r.outputs[0], p.inputs['Roughness'])
    p.inputs['IOR'].default_value = ior; p.inputs['Metallic'].default_value = metal
    p.inputs['Specular IOR Level'].default_value = parlak; p.inputs['Coat Weight'].default_value = cila; p.inputs['Coat Roughness'].default_value = .12
    p.inputs['Transmission Weight'].default_value = gecir
    if tuy: p.inputs['Sheen Weight'].default_value = tuy
    if ss:
        p.inputs['Subsurface Weight'].default_value = ss; p.inputs['Subsurface Radius'].default_value = ssr; p.inputs['Subsurface Scale'].default_value = sso
    son = None
    for tur, o, g in kab:
        b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = min(1, abs(g) * 1.0); b.inputs['Distance'].default_value = .02 * max(1, abs(g)); b.invert = g < 0; L.new(nz(tur, o, 5), b.inputs['Height'])
        if son: L.new(son, b.inputs['Normal'])
        son = b.outputs[0]
    if son: L.new(son, p.inputs['Normal'])
    return m

# ---------------------------------------------------------------- biçimler
def orgu(ad, kose, yuz, m=None, k=None, duz=True):
    me = bpy.data.meshes.new(ad); me.from_pydata([tuple(v) for v in kose], [], yuz); me.validate(); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if duz: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if k is not None and len(k) == len(me.vertices): me.attributes.new('k', 'FLOAT', 'POINT').data.foreach_set('value', k)
    o = bpy.data.objects.new(ad, me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    return o

def halkalar(ad, H, m=None, k=None, uc=(True, True)):
    """Aynı sayıda noktalı kapalı halkalardan yüzey; tek noktalı halka uçtur."""
    kose, yuz, bas = [], [], []
    for h in H: bas.append((len(kose), len(h))); kose += h
    for (a, na), (b, nb) in zip(bas, bas[1:]):
        n = max(na, nb)
        for i in range(n):
            j = (i + 1) % n
            if na == 1: yuz.append((a, b + j, b + i))
            elif nb == 1: yuz.append((a + i, a + j, b))
            else: yuz.append((a + i, a + j, b + j, b + i))
    return orgu(ad, kose, yuz, m, k)

def donel(ad, profil, m=None, n=96):
    return halkalar(ad, [[(0, 0, z)] if r < 1e-6 else [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n), z) for i in range(n)] for r, z in profil], m)

def dis_daire(r, n=256, oyna=0, dis=0, ngen=0):
    s = rnd.uniform(0, 99); c = []
    for i in range(n):
        t = 2 * pi * i / n; q = r * (1 + oyna * noise.noise(Vector((cos(t) * 1.3, sin(t) * 1.3, s)))) + (dis * abs(sin(ngen * t / 2)) if ngen else 0)
        c.append((q * cos(t), q * sin(t)))
    return c

def dis_dik(w, d, r=.1, n=360, oyna=0, tirtik=0, adim=.2):
    """Yuvarlak köşeli dikdörtgen çevresi (merkezli); tirtik: kenar dalgası"""
    r = min(r, w / 2 - 1e-3, d / 2 - 1e-3); c = []; s = rnd.uniform(0, 99)
    parca = []
    for cx, cy, a in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, pi / 2), (-w / 2 + r, -d / 2 + r, pi), (w / 2 - r, -d / 2 + r, 1.5 * pi)):
        parca += [(cx + r * cos(a + pi / 2 * i / 12), cy + r * sin(a + pi / 2 * i / 12)) for i in range(13)]
    parca.append(parca[0]); uz = [0]
    for a, b in zip(parca, parca[1:]): uz.append(uz[-1] + math.dist(a, b))
    L = uz[-1]; adet = round(L / adim); xs = [p[0] for p in parca]; ys = [p[1] for p in parca]
    for i in range(n):
        u = L * i / n; x, y = float(np.interp(u, uz, xs)), float(np.interp(u, uz, ys)); q = math.hypot(x, y) or 1
        e = tirtik * abs(sin(pi * adet * i / n)) + oyna * noise.noise(Vector((x * 1.4, y * 1.4, s)))
        c.append((x + x / q * e, y + y / q * e))
    return c

def levha(ad, dis, kal, yuv=.05, ust=None, alt=None, m=None, nr=60, yan=3, kenar_k=.35, k_ad=None):
    """Kurabiye, kraker, dilim, blok: çevresi dis olan, kenarı yuvarlatılmış levha. ust(x, y) → dz ya da (dz, k); merkez z = 0 taban."""
    n = len(dis); H, K = [], []
    nor = []
    for i in range(n):
        a, b = dis[i - 1], dis[(i + 1) % n]; tx, ty = b[0] - a[0], b[1] - a[1]; q = math.hypot(tx, ty) or 1; nor.append((ty / q, -tx / q))
    al = sum(dis[i - 1][0] * dis[i][1] - dis[i][0] * dis[i - 1][1] for i in range(n))
    if al < 0: nor = [(-a, -b) for a, b in nor]
    g = 7; nor = [(sum(nor[(i + j) % n][0] for j in range(-g, g + 1)), sum(nor[(i + j) % n][1] for j in range(-g, g + 1))) for i in range(n)]; nor = [(a / (math.hypot(a, b) or 1), b / (math.hypot(a, b) or 1)) for a, b in nor]
    ic = [(p[0] - q[0] * yuv, p[1] - q[1] * yuv) for p, q in zip(dis, nor)]
    if n > 100: ic = [(sum(ic[(i + j) % n][0] for j in range(-g, g + 1)) / (2 * g + 1), sum(ic[(i + j) % n][1] for j in range(-g, g + 1)) / (2 * g + 1)) for i in range(n)]  # kenar dalgası içeride katlanmasın
    R = sum(math.hypot(*p) for p in dis) / n
    def deg(f, x, y):
        if not f: return 0, 0
        v = f(x, y); return v if isinstance(v, tuple) else (v, 0)
    def ek(p, z, k): H[-1].append((p[0], p[1], z)); K.append(k)
    def tepe(sira, f, yon, z0):
        for s in sira:
            H.append([])
            if s == 0: dz, k = deg(f, 0, 0); ek((0, 0), z0 + yon * dz, k); continue
            for p in ic: x, y = p[0] * s, p[1] * s; dz, k = deg(f, x, y); ek((x, y), z0 + yon * dz, min(1, k + kenar_k * yum(.72, 1.05, s)))
    S = [j / nr for j in range(nr + 1)]
    tepe(S, ust, 1, kal)
    for j in range(1, 7):
        f = pi / 2 * j / 6; H.append([])
        for p, q in zip(ic, dis):
            x, y = p[0] + (q[0] - p[0]) * sin(f), p[1] + (q[1] - p[1]) * sin(f); dz, k = deg(ust, p[0], p[1]); ek((x, y), kal - yuv * (1 - cos(f)) + dz * cos(f), min(1, kenar_k * 1.1 + k * .5))
    for j in range(1, yan):
        H.append([])
        for p in dis: ek(p, kal - yuv - (kal - 2 * yuv) * j / yan, kenar_k * .8)
    for j in range(7):
        f = pi / 2 * (1 - j / 6); H.append([])
        for p, q in zip(ic, dis): ek((p[0] + (q[0] - p[0]) * sin(f), p[1] + (q[1] - p[1]) * sin(f)), yuv * (1 - cos(f)), kenar_k * 1.2)
    tepe(S[-2::-1], alt, -1, 0)
    return halkalar(ad, H, m, K)

def kure(r, konum=(0, 0, 0), olcek=(1, 1, 1), m=None, ayrinti=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=ayrinti * 2, ring_count=ayrinti, radius=r, location=konum); o = bpy.context.object; o.scale = olcek
    uygula(o); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    if m: o.data.materials.append(m)
    return o

def uygula(o):
    me = o.data; me.transform(o.matrix_basis); o.matrix_basis = Matrix(); me.update(); return o

def boz(o, guc, olcek, okt=4, tohum=None, yon=None, fn=None):
    """Köşeleri normal boyunca gürültüyle oynatır (gerçek girinti çıkıntı)."""
    s = rnd.uniform(0, 99) if tohum is None else tohum; me = o.data; kay = Vector((s, s * .7, -s)); N = [v.normal.copy() for v in me.vertices]
    for v, n in zip(me.vertices, N):
        q = v.co * olcek + kay; f = fn(q) if fn else noise.fractal(q, 1, 2, okt)
        v.co += n * guc * f if not yon else Vector((n.x * yon[0], n.y * yon[1], n.z * yon[2])) * guc * f
    me.update(); return o

def bukum(o, fn):
    for v in o.data.vertices: v.co = Vector(fn(*v.co))
    o.data.update(); return o

def tup(ad, yol, r, m=None, n=24, uc=5, bicim=None, k=None):
    """Yol boyunca tüp; r sayı ya da r(t); uçlar yarım küre."""
    P = [Vector(p) for p in yol]; H, K = [], []; rf = r if callable(r) else (lambda t: r); L = len(P) - 1
    T = [(P[min(i + 1, L)] - P[max(i - 1, 0)]).normalized() for i in range(L + 1)]
    u = T[0].orthogonal().normalized(); cer = []
    for t in T: u = (u - t * u.dot(t)).normalized(); cer.append((u.copy(), t.cross(u)))
    def halka(c, e, r0, t):
        H.append([tuple(c + (e[0] * cos(2 * pi * i / n) + e[1] * sin(2 * pi * i / n)) * r0 * (bicim(2 * pi * i / n, t) if bicim else 1)) for i in range(n)]); K.extend([k(t) if k else 0] * n)
    if uc: H.append([tuple(P[0] - T[0] * rf(0))]); K.append(k(0) if k else 0)
    for j in range(1, uc): f = pi / 2 * j / uc; halka(P[0] - T[0] * rf(0) * cos(f), cer[0], rf(0) * sin(f), 0)
    for i, c in enumerate(P): halka(c, cer[i], rf(i / L), i / L)
    for j in range(uc - 1, 0, -1): f = pi / 2 * j / uc; halka(P[L] + T[L] * rf(1) * cos(f), cer[L], rf(1) * sin(f), 1)
    if uc: H.append([tuple(P[L] + T[L] * rf(1))]); K.append(k(1) if k else 0)
    return halkalar(ad, H, m, K)

def birles(L):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.join(); return bpy.context.object

def yer(o, konum=(0, 0, 0), aci=(0, 0, 0), olcek=1):
    from mathutils import Euler
    o.matrix_world = Matrix.LocRotScale(Vector(konum), Euler([math.radians(a) for a in aci]), Vector((olcek,) * 3)); return o

def kopya(o, *a, **k):
    c = bpy.data.objects.new(o.name, o.data); bpy.context.collection.objects.link(c); return yer(c, *a, **k)

def sil(*L):
    for o in L: bpy.data.objects.remove(o)

def bool_(o, c, islem='DIFFERENCE'):
    d = o.modifiers.new('b', 'BOOLEAN'); d.operation = islem; d.solver = 'EXACT'; d.object = c
    bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='b')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35)); return o

def serp(o, n, m, boy=(.012, .022), esik=.6, bic='tuz'):
    """Yüzeyin üstüne tuz, susam gibi taneler (nesneye katılır)."""
    V = [v for v in o.data.vertices if v.normal.z > esik]; L = []
    for v in rnd.sample(V, min(n, len(V))):
        q = rnd.uniform(*boy); bpy.ops.mesh.primitive_cube_add(size=1, location=v.co + v.normal * q * .25, rotation=[rnd.uniform(0, 3) for _ in range(3)]); c = bpy.context.object
        c.scale = (q, q * rnd.uniform(.7, 1.2), q * rnd.uniform(.6, 1)); uygula(c)
        if m: c.data.materials.append(m)
        L.append(c)
    return birles([o] + L) if L else o

# ---------------------------------------------------------------- yığın (sert cisim)
def vekil(o, n=46):
    """Çarpışma için az köşeli dışbükey vekil (gerçek örgü yalnız çekimde): fizik hızlı ve kararlı."""
    V = np.array([tuple(v.co) for v in o.data.vertices]); g = pi * (3 - 5 ** .5); I = set()
    for i in range(n): z = 1 - 2 * (i + .5) / n; q = (1 - z * z) ** .5; I.add(int((V @ np.array([q * cos(g * i), q * sin(g * i), z])).argmax()))
    bm = bmesh.new(); [bm.verts.new(V[i]) for i in I]; h = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=[x for x in h['geom_interior'] + h['geom_unused'] if isinstance(x, bmesh.types.BMVert)], context='VERTS')
    me = bpy.data.meshes.new('vekil'); bm.to_mesh(me); bm.free(); return me, float(np.linalg.norm(V, axis=1).max())

def yigin(sablon, n, r=1.0, taban=None, engel=(), surt=.8, tut=None, agirlik=None, z0=.1, kare=(150, 70), yatik=None, son_r=None):
    """Şablon kopyalarını görünmez r yarıçaplı çit içine kat kat düşürür, sonra çiti kaldırıp yığını oturtur. engel: çarpılan sabit
    nesneler (kâse; o zaman çit kalkmaz). yatik: en çok eğim (derece). tut(konum) yanlışsa parça atılır."""
    sc = bpy.context.scene; VK = [vekil(s) for s in sablon]; b = max(v[1] for v in VK); L = []; z = z0 + b; katta = []
    for i in range(n):
        for dene in range(60):
            a = rnd.uniform(0, 2 * pi); q = max(0, r - b * .9) * rnd.random() ** .5; x, y = q * cos(a), q * sin(a)
            if all(math.hypot(x - u, y - w) > 1.75 * b for u, w in katta): break
        else: katta = []; z += 1.9 * b
        katta.append((x, y)); t = rnd.choices(range(len(sablon)), agirlik)[0]
        o = bpy.data.objects.new('v', VK[t][0]); bpy.context.collection.objects.link(o); e = yatik if yatik is not None else 180
        yer(o, (x, y, z), (rnd.uniform(-e, e), rnd.uniform(-e, e), rnd.uniform(0, 360))); o['t'] = t; L.append(o)
    for s in sablon: s.location = (0, 0, -99); s.hide_render = True
    def benzet(L, cit, kare, son):
        ek = []
        if not engel: bpy.ops.mesh.primitive_plane_add(size=60); ek.append(bpy.context.object)
        if cit: ek.append(donel('cit', [(r, -.2), (r * 1.02, 40)], n=48))
        bpy.ops.object.select_all(action='DESELECT'); bpy.ops.rigidbody.world_add(); rw = sc.rigidbody_world; rw.substeps_per_frame = 12; rw.solver_iterations = 20; rw.point_cache.frame_start = 1; rw.point_cache.frame_end = kare + 5; sc.frame_end = kare + 5
        for liste, tr in ((L, 'ACTIVE'), (list(engel) + ek, 'PASSIVE')):
            bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in liste]; bpy.context.view_layer.objects.active = liste[0]; bpy.ops.rigidbody.objects_add(type=tr)
            for o in liste:
                c = o.rigid_body; c.collision_shape = 'CONVEX_HULL' if tr == 'ACTIVE' else 'MESH'; c.friction = .05 if o.name.startswith('cit') else surt; c.restitution = 0; c.use_margin = True; c.collision_margin = .002
                if tr == 'ACTIVE': c.angular_damping = .5 if not son else .9; c.linear_damping = .05 if not son else .5
        for f in range(1, kare + 1): sc.frame_set(f)
        M = [o.matrix_world.copy() for o in L]; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L + list(engel)]; bpy.context.view_layer.objects.active = L[0]
        bpy.ops.rigidbody.objects_remove(); bpy.ops.rigidbody.world_remove(); sc.frame_set(1); sil(*ek)
        for o, m in zip(L, M): o.matrix_world = m
    benzet(L, True, kare[0] + int(6 * z ** .5), False)
    if not engel: benzet(L, False, kare[1], True)
    K = []; sr = son_r or r * 1.45
    for o in L:
        m = o.matrix_world.copy(); p = m.translation; t = o['t']; bpy.data.objects.remove(o)
        if p.z < -.3 or p.z > 6 or math.hypot(p.x, p.y) > sr or (tut and not tut(p)): continue
        c = bpy.data.objects.new('p', sablon[t].data); bpy.context.collection.objects.link(c); c.matrix_world = m; K.append(c)
    return K

# ---------------------------------------------------------------- ortak kâse
def kase(r=1.25, h=.78, m=None):
    """Bütün kâseli görsellerde aynı sade seramik kâse; dolgu yüzeyi z ≈ h * .8"""
    m = m or mal('seramik', hx('#B9A88F'), hx('#AD9A7E'), 2.5, puruz=.42, cila=.18, benek=(hx('#7A6248'), 34, .69), kab=[('gurultu', 90, .04)])
    pr = [(0, .04), (r * .42, .04), (r * .44, 0), (r * .52, 0), (r * .55, .05)]
    for i in range(1, 19): t = i / 18; pr.append((r * (.55 + .45 * sin(t * pi / 2) ** .85), .05 + (h - .05) * (1 - cos(t * pi / 2)) ** .82 if t < 1 else h))
    d = .065; pr += [(r - d * .5 + d * .5 * cos(a * pi / 6), h + d * .5 * sin(a * pi / 6)) for a in range(1, 6)]
    ic = [(r * (.50 + .5 * sin(i / 18 * pi / 2) ** .85) - d, .12 + (h - .12) * (1 - cos(i / 18 * pi / 2)) ** .82) for i in range(18, 0, -1)]
    return donel('kase', pr + [(r - d, h)] + ic[1:] + [(r * .3, .12), (0, .12)], m, 128)

def kase_ic(z, r=1.25, h=.78):
    """İç duvarın z yüksekliğindeki yarıçapı"""
    en = r - .065
    for i in range(18, 0, -1):
        q, w = r * (.50 + .5 * sin(i / 18 * pi / 2) ** .85) - .065, .12 + (h - .12) * (1 - cos(i / 18 * pi / 2)) ** .82
        if w <= z: return q + (en - q) * min(1, (z - w) / .12)
        en = q
    return en

def yuzey(z, fn, m, r=None, nr=90, n=200, kenar=.03):
    """Kâsedeki sıvı/krem yüzeyi: yükseklik alanı, kenarda hafif tırmanır."""
    R = (r or kase_ic(z)) + .01; H, K = [], []
    for j in range(nr + 1):
        s = j / nr
        if s == 0: v = fn(0, 0); v = v if isinstance(v, tuple) else (v, 0); H.append([(0, 0, z + v[0])]); K.append(v[1]); continue
        h = []
        for i in range(n):
            x, y = R * s * cos(2 * pi * i / n), R * s * sin(2 * pi * i / n); v = fn(x, y); v = v if isinstance(v, tuple) else (v, 0)
            h.append((x, y, z + v[0] * (1 - yum(.88, 1, s)) + kenar * yum(.93, 1, s))); K.append(v[1])
        H.append(h)
    return halkalar('yuzey', H, m, K)

# ---------------------------------------------------------------- ortak renkler
SUTLU, BITTER, BEYAZ_C = hx('#6B3A1E'), hx('#38190C'), hx('#F0DDB4')
def cikolata(renk=SUTLU, **k):
    return mal('cikolata', renk, tuple(x * .86 for x in renk), 2, puruz=.34, puruz_oyna=.06, cila=.15, ss=.12, sso=.03, **{'kab': [('gurultu', 7, .10), ('gurultu', 60, .04)], **k})
def biskuvi_m(a='#DDA65C', b='#D09449', kav='#9A5A22', **k):
    return mal('biskuvi', hx(a), hx(b), 5, kavruk=hx(kav), puruz=.72, ss=.12, sso=.03, **{'kab': [('gurultu', 26, .35), ('gurultu', 110, .28), ('voronoi', 70, .12)], **k})
def tuz_m(): return mal('tuz', hx('#FFFFFF'), puruz=.2, ss=.3, sso=.02, ssr=(1, 1, 1))
def susam_m(): return mal('susam', hx('#EBD3A0'), puruz=.5, ss=.3, sso=.02)

def delik(noktalar, r=.035, der=.05, tumsek=0):
    def f(x, y):
        d = min(math.hypot(x - a, y - b) for a, b in noktalar); return -der * (1 - yum(r * .5, r * 1.5, d)) + tumsek * yum(r * 1.2, r * 3.2, d), .45 * (1 - yum(r * .8, r * 1.8, d))
    return f

TUR = {}
def tur(ad, yuk=27, yon=0, isik=1.0, aciklama=''):
    def d(f): TUR[ad] = (f, yuk, yon, isik, aciklama); return f
    return d

# ---------------------------------------------------------------- türler
@tur('gofret', 27, 0, aciklama='Kakao kremalı gofret dilimleri, biri çikolata kaplı')
def gofret():
    wm = mal('gofret', hx('#E0B06C'), hx('#CF9A52'), 6, kavruk=hx('#B47A38'), puruz=.75, kab=[('gurultu', 45, .3), ('voronoi', 90, .25)], ss=.1, sso=.02)
    kr = mal('krema', hx('#5B2F17'), hx('#6B3A1E'), 5, puruz=.5, kab=[('gurultu', 30, .3)])
    def izgara(x, y):
        a, b = (x / .17) % 1, (y / .17) % 1; d = min(a, 1 - a, b, 1 - b) * .17; q = 1 - yum(.012, .04, d); return .032 * q - .016, .25 * (1 - q)
    def bar(w=2.5, d=.74):
        L, z = [], 0
        for i in range(5):
            son = i == 4; o = levha('yaprak', dis_dik(w, d, .015, 640 if son else 240, .004), .065, .012, izgara if son else None, m=wm, nr=70 if son else 12, yan=3, kenar_k=.15); yer(o, (rnd.uniform(-.008, .008), rnd.uniform(-.008, .008), z)); L.append(o); z += .065
            if i < 4: o = levha('krema', dis_dik(w - .02, d - .02, .02, 300, .012), .062, .02, m=kr, nr=6); yer(o, (0, 0, z - .002)); L.append(o); z += .058
        for o in L: uygula(o)
        return birles(L), z
    a, h = bar(); yer(a, (.10, .62, 0), (0, 0, -9))
    b, _ = bar(); yer(b, (-.02, .50, h * .99), (0, 0, 9))
    c, _ = bar(2.0, .60); c.data.transform(Matrix.Scale(.80, 4, (0, 0, 1))); hc = h * .80
    kap = levha('kaplama', dis_dik(2.1, .70, .05, 520, .006), hc + .085, .045, lambda x, y: .014 * sin(x * 11 + 1.2 * sin(y * 5)) + .008 * gur(x * 3, y * 3), m=cikolata(), nr=70, yan=8); boz(kap, .010, 2.2)
    yer(c, (0, 0, .042)); uygula(c)
    # Kaplamanın iki ucu kesik: kat kat içi görünür
    for x in (-1.42, 1.42):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 0, .3)); k = bpy.context.object; k.scale = (1, 3, 3); uygula(k); k.data.transform(Matrix.Translation((x, 0, .3)) @ Matrix.Translation((0, 0, 0))) if abs(k.data.vertices[0].co.x) < .6 else None; bool_(kap, k); sil(k)
    for v in c.data.vertices: v.co.x = min(max(v.co.x, -.932), .932)
    c = birles([kap, c]); yer(c, (-.22, -.62, 0), (0, 0, 27))

@tur('makarna-kesme', 34, aciklama='Kalem makarna')
def makarna_kesme():
    m = mal('makarna', hx('#EDBE57'), hx('#E3AC40'), 3, puruz=.42, ss=.55, ssr=(1, .55, .15), sso=.10, rast=(.006, .06, .07), kab=[('gurultu', 40, .10)])
    def kalem(L=1.0, r=.165, t=.042):
        n = 84; H = []
        for ic, sira in ((0, range(0, 13)), (1, range(12, -1, -1))):
            for j in sira:
                u = -1 + 2 * j / 12; h = []
                for i in range(n):
                    a = 2 * pi * i / n; q = (r - t if ic else r + .009 * cos(14 * a)) ; x, y = q * cos(a), q * sin(a)
                    yv = (.010 if j in (0, 12) else 0) * (-1 if not ic else 1); h.append((u * L / 2 + x * .85 * 1 + (-yv if j == 12 else yv if j == 0 else 0) * 0, y, x * 1.0) if False else (u * L / 2 + x * .85, y, x))
                H.append(h)
        H.append(H[0]); return halkalar('kalem', H, m)
    S = [kalem(rnd.uniform(.92, 1.06)) for _ in range(3)]
    for o in S: bukum(o, lambda x, y, z: (x, y + .05 * x * x, z))
    yigin(S, 62, r=1.0, surt=.8)

def _seri(ad, yarim_w=.72, ust=1.05):
    return dis_dik(2 * yarim_w, 2 * ust, .62, 420, .006)

@tur('dondurma-cubuk', 8, 24, aciklama='Çikolata kaplı çubuk dondurma')
def dondurma_cubuk():
    ck = cikolata(hx('#5A2E17'), kab=[('gurultu', 4, .16), ('gurultu', 40, .04)]); kr = mal('dondurma', hx('#FBF1DA'), hx('#F6E6C4'), 4, puruz=.6, ss=.5, ssr=(1, .8, .5), sso=.08, kab=[('gurultu', 22, .5), ('voronoi', 40, .3)])
    od = mal('cubuk', hx('#E3C08A'), hx('#CFA468'), 4, uzat=(6, .6, 6), puruz=.6, kab=[('gurultu', 24, .12)])
    def bir(isirik):
        f = lambda x, y: .012 * gur(x * 1.6, y * 1.6, 3)
        k = levha('kaplama', _seri('a'), .50, .20, f, f, ck, nr=60, yan=6, kenar_k=0); d = levha('ic', dis_dik(1.33, 1.99, .58, 360), .43, .18, m=kr, nr=40, yan=5); d.location.z = .035; uygula(d)
        if isirik:
            ks = [(.62, .92, .34), (.30, 1.05, .30), (.74, .58, .27), (.02, 1.16, .24)]
            for o, e in ((k, .012), (d, 0)):
                C = []
                for x, y, r in ks: C.append(kure(r + e, (x, y, .25), (1, 1, 2.2), ayrinti=20)); 
                for c in C: boz(c, .025, 5, tohum=3); bool_(o, c); sil(c)
            boz_yalniz_ic(d)
        s = levha('cubuk', dis_dik(.24, 1.25, .12, 200), .07, .025, m=od, nr=20); s.location = (0, -1.42, .215); uygula(s)
        return birles([k, d, s])
    a = bir(True); b = bir(False)
    yer(b, (-.60, .55, 0), (90, 14, 0)); yer(a, (.50, -.25, -.12), (90, -9, 0))

def boz_yalniz_ic(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bm.to_mesh(o.data); bm.free()

@tur('biskuvi-kremali', 27, aciklama='Kakao kremalı sandviç bisküviler')
def biskuvi_kremali():
    bm_ = biskuvi_m(); kr = mal('krema', hx('#4E2814'), hx('#5B3019'), 6, puruz=.42, kab=[('gurultu', 18, .25)])
    P = [(.62 * cos(2 * pi * i / 8), .62 * sin(2 * pi * i / 8)) for i in range(8)] + [(.27 * cos(2 * pi * i / 4 + .4), .27 * sin(2 * pi * i / 4 + .4)) for i in range(4)]
    def cift():
        f0 = delik(P, .034, .055)
        def f(x, y): q = math.hypot(x, y); a, k = f0(x, y); return a + .010 * gur(x * 3, y * 3) + .022 * yum(.80, .86, q) - .0 * q, k + .10 * max(0, gur(x * 2, y * 2, 5))
        L = []
        for i in range(2):
            o = levha('b', dis_daire(1, 320, .012, .022, 44), .165, .05, f, m=bm_, nr=90, kenar_k=.4)
            if i == 0: yer(o, (0, 0, .165), (180, 0, 0))
            else: yer(o, (rnd.uniform(-.015, .015), 0, .165 + .13), (0, 0, rnd.uniform(0, 360)))
            uygula(o); L.append(o)
        k = levha('k', dis_daire(.945, 200, .03), .15, .06, m=kr, nr=10, yan=6); boz(k, .012, 4); k.location.z = .155; uygula(k); return birles(L + [k])
    S = [cift() for _ in range(2)]; h = .46
    kopya(S[0], (0, .25, 0), (0, 0, 20)); kopya(S[1], (.05, .21, h), (0, 0, 80)); kopya(S[0], (-.03, .27, 2 * h), (0, 0, 190)); yer(S[1], (.93, -.72, .60), (62, 0, 38)); sil(S[0])

@tur('kraker', 32, aciklama='Tuzlu kare krakerler')
def kraker():
    km = mal('kraker', hx('#E9C07A'), hx('#DDA955'), 3, gecis=(.35, .7), kavruk=hx('#A9682A'), puruz=.6, ss=.12, sso=.03, kab=[('gurultu', 30, .3), ('gurultu', 90, .2)]); t = tuz_m()
    P = [(-.42 + .42 * i, -.42 + .42 * j) for i in range(3) for j in range(3)] + [(-.21 + .42 * i, -.21 + .42 * j) for i in range(2) for j in range(2)]
    def bir():
        s = rnd.uniform(0, 50); f0 = delik(P, .032, .05, .03)
        def f(x, y):
            a, k = f0(x, y); b = max(0, noise.noise(Vector((x * 3.2, y * 3.2, s)))); return a + .055 * b + .05 * (x * x + y * y) * noise.noise(Vector((x, y, s))), min(1, k * .7 + 1.1 * max(0, b - .28))
        o = levha('kr', dis_dik(1.42, 1.42, .16, 420, .02, .035, .118), .10, .04, f, m=km, nr=80, kenar_k=.62)
        e = rnd.uniform(-.05, .08); bukum(o, lambda x, y, z: (x, y, z + e * (x * x - y * y * .5))); return serp(o, 34, t, (.022, .036))
    S = [bir() for _ in range(4)]
    for i in range(4): kopya(S[i], (-.25 + rnd.uniform(-.05, .05), .35 + rnd.uniform(-.05, .05), i * .125), (0, 0, 28 + rnd.uniform(-14, 14)))
    kopya(S[1], (-.50, -.62, .46), (50, -4, -22)); kopya(S[2], (.80, -.30, .47), (48, 6, 34))
    sil(*S)

@tur('biskuvi', 27, aciklama='Sade bisküviler')
def biskuvi():
    bm_ = biskuvi_m('#E2B067', '#D59C4E', '#9C5F26'); P = [(-.72 + .36 * i, -.36 + .24 * j) for i in range(5) for j in range(4)]
    f0 = delik(P, .026, .05)
    def bir():
        def f(x, y): a, k = f0(x, y); q = max(abs(x) - .83, abs(y) - .48); return a + .010 * gur(x * 3, y * 3, 1) + .018 * yum(-.02, .03, q), k + .12 * max(0, gur(x * 1.5, y * 1.5, 9))
        return levha('b', dis_dik(2.02, 1.32, .12, 620, .008, .045, .13), .15, .045, f, m=bm_, nr=100, kenar_k=.5)
    S = [bir() for _ in range(3)]
    for i in range(5): kopya(S[i % 3], (rnd.uniform(-.04, .04), .3 + rnd.uniform(-.04, .04), i * .163), (0, 0, 14 + rnd.uniform(-7, 7) + 180 * (i % 2)))
    yer(S[0], (.18, -.72, .50), (52, 0, -10)); sil(*S[1:])

JOLE = ['#E0282E', '#EE8A22', '#F2C531', '#5F9F33', '#C93A6B']
def jole(c, **k):
    r = tuple(x * .72 for x in hx(c)); return mal('jole', r, **{'puruz': .30, 'ss': .7, 'ssr': tuple(max(.10, x) for x in r), 'sso': .22, 'ior': 1.38, 'gecir': .45, 'parlak': .4, 'kab': [('gurultu', 9, .08)], **k})

@tur('jelibon', 36, aciklama='Renkli yumuşak şekerler')
def jelibon():
    S = []
    for i, c in enumerate(JOLE):
        m = jole(c)
        if i % 2 == 0:  # halka
            o = halkalar('halka', [[((.27 + .125 * cos(b)) * cos(2 * pi * j / 48), (.27 + .125 * cos(b)) * sin(2 * pi * j / 48), .115 * sin(b)) for j in range(48)] for b in [2 * pi * q / 24 for q in range(25)]], m)
        else:  # kalp
            D = []
            for j in range(200): t = 2 * pi * j / 200; D.append((.0225 * 16 * sin(t) ** 3 * .95, .0225 * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) + .04))
            D = [(sum(D[(j + g) % 200][0] for g in range(-6, 7)) / 13, sum(D[(j + g) % 200][1] for g in range(-6, 7)) / 13) for j in range(200)]
            o = levha('kalp', D, .20, .07, lambda x, y: .02 - .12 * (x * x + y * y), m=m, nr=16, kenar_k=0)
        S.append(o)
    yigin(S, 44, r=.95)

@tur('biskuvi-cikolatali', 30, aciklama='Üstü çikolata kaplı bisküviler')
def biskuvi_cikolatali():
    bm_ = biskuvi_m('#D9A45A', '#C98E45'); ck = cikolata(hx('#5F3219'))
    def bir():
        o = levha('b', dis_daire(1, 320, .015, .012, 60), .17, .06, lambda x, y: .015 * gur(x * 3, y * 3), m=bm_, nr=50); boz(o, .010, 9)
        s = rnd.uniform(0, 9)
        def f(x, y): return .034 * sin(8.5 * x + 1.1 * sin(3.2 * y + s) + s) - .03 * yum(.80, .97, math.hypot(x, y))
        c = levha('c', dis_daire(.985, 320, .03), .085, .038, f, m=ck, nr=90, kenar_k=0); c.location.z = .135; uygula(c); return birles([o, c])
    S = [bir() for _ in range(3)]
    for i in range(3): kopya(S[i], (-.2 + rnd.uniform(-.05, .05), .35, i * .225), (0, 0, 60 * i + 10))
    kopya(S[0], (.28, -.62, .66), (54, 0, 14)); sil(*S)

@tur('cips-misir', 36, aciklama='Üçgen mısır cipsi')
def cips_misir():
    m = mal('cips', hx('#EDB64E'), hx('#E0A03A'), 4, kavruk=hx('#B06A22'), puruz=.55, ss=.2, sso=.03, benek=(hx('#C06A25'), 26, .66), rast=(.008, .08, .08), kab=[('gurultu', 28, .5), ('gurultu', 90, .25)])
    def bir(e):
        D = []; K = [(cos(pi / 2 + 2 * pi * i / 3) * .62, sin(pi / 2 + 2 * pi * i / 3) * .62) for i in range(3)]; K.append(K[0])
        for a, b in zip(K, K[1:]):
            for i in range(80): t = i / 80; D.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
        n = len(D); D = [(sum(D[(j + g) % n][0] for g in range(-9, 10)) / 19, sum(D[(j + g) % n][1] for g in range(-9, 10)) / 19) for j in range(n)]
        s = rnd.uniform(0, 50)
        def f(x, y): b = max(0, noise.noise(Vector((x * 5, y * 5, s))) - .18); return .16 * b, 1.6 * max(0, b - .12)
        o = levha('c', D, .035, .015, f, m=m, nr=46, yan=2, kenar_k=.45)
        bukum(o, lambda x, y, z: (x, y, z + e * x * x + .22 * e * y * y + .05 * noise.noise(Vector((x * 1.6, y * 1.6, s))))); return o
    S = [bir(e) for e in (.55, .75, .4, .65, .5)]
    yigin(S, 34, r=1.0, yatik=50)

def cekirdekli(o, m, n, boy, esik=.2, gom=.5, ez=.6):
    V = [v for v in o.data.vertices if v.normal.z > esik or v.normal.y < -.5 or abs(v.normal.x) > .6]; L = []
    for v in rnd.sample(V, n):
        q = rnd.uniform(*boy); k = kure(q, (0, 0, 0), (1, rnd.uniform(.6, .85), ez), None, 10); boz(k, q * .25, 3 / q * .25); k.data.materials.append(rnd.choice(m))
        k.matrix_world = Matrix.LocRotScale(v.co - v.normal * q * ez * (gom - .3), v.normal.to_track_quat('Z', 'Y') @ Matrix.Rotation(rnd.uniform(0, 6), 3, 'Z').to_quaternion(), Vector((1, 1, 1))); uygula(k); L.append(k)
    return birles([o] + L)

@tur('bar-meyve', 28, aciklama='Hurmalı, kuruyemişli meyve bar')
def bar_meyve():
    m = mal('hurma', hx('#5A2E17'), hx('#7B4522'), 7, puruz=.42, ss=.35, ssr=(1, .4, .15), sso=.06, cila=.15, benek=(hx('#A56A35'), 24, .64), kab=[('gurultu', 14, .6), ('voronoi', 26, .5), ('gurultu', 60, .3)])
    fm = [mal('findik', hx('#E8C794'), hx('#D8AE74'), 6, puruz=.55, ss=.2, sso=.03, kab=[('gurultu', 24, .3)]), mal('kabuk', hx('#A5622F'), puruz=.5, kab=[('gurultu', 30, .3)]), jole('#A9242A', puruz=.35)]
    def bir(w=2.3):
        o = levha('bar', dis_dik(w, .80, .09, 520, .03), .42, .07, m=m, nr=80, yan=22, kenar_k=0); boz(o, .035, 4, 5); boz(o, .014, 14, 3); return cekirdekli(o, fm, 85, (.045, .095))
    a, b = bir(), bir(); yer(a, (0, .42, 0), (0, 0, 10)); yer(b, (.02, -.36, .235), (24, 0, -14))

def bogurtlen(m, r=.2):
    L = []
    for i in range(6):
        f = -.25 + 1.75 * i / 5; q = r * cos(f - .1) ** .7 if i < 5 else .02; n = max(1, round(2 * pi * q / (r * .42)))
        for j in range(n): a = 2 * pi * (j + .5 * (i % 2)) / n; L.append(kure(r * .27, (q * .82 * cos(a), q * .82 * sin(a), r * 1.05 * sin(f)), m=m, ayrinti=9))
    return birles(L)
def yaban(m):
    o = kure(.17, m=m, ayrinti=24)
    return bukum(o, lambda x, y, z: (x, y, .92 * z - (.05 * (1 - yum(.03, .075, math.hypot(x, y))) - .018 * yum(.05, .08, math.hypot(x, y)) * (1 - yum(.08, .10, math.hypot(x, y)))) * (1 if z > 0 else 0)))

YOGURT = lambda: mal('yogurt', hx('#F1ECE2'), puruz=.30, ss=.4, ssr=(1, .85, .7), sso=.05, cila=.1, kab=[('gurultu', 6, .04)])
def sarmal(gu=.05, don=2.2, faz=0):
    def f(x, y): q = math.hypot(x, y); a = math.atan2(y, x); return gu * (.5 + .5 * sin(don * 2 * pi * q / 1.1 - a + faz)) * yum(1.1, .5, q) * (1 - .55 * yum(.25, 0, q)) + .012 * gur(x * 1.5, y * 1.5)
    return f

@tur('yogurt-meyveli', 38, 0, .8, aciklama='Kâsede orman meyveli yoğurt')
def yogurt_meyveli():
    kase(); rm = mal('ahududu', hx('#C2183A'), hx('#A80F2C'), 6, puruz=.32, ss=.6, ssr=(1, .15, .15), sso=.05, rast=(.01, .05, .15)); ym = mal('yaban', hx('#2B3560'), hx('#4A5B8C'), 5, puruz=.5, kab=[('gurultu', 20, .1)], rast=(.01, .1, .15), ss=.1, sso=.02)
    recel = mal('sos', hx('#A3112F'), puruz=.12, ss=.7, ssr=(1, .12, .12), sso=.08, cila=.5)
    f = sarmal(.09, 1.6); ma = mal('yogurt', hx('#F1ECE2'), kavruk=hx('#B3163A'), puruz=.28, ss=.4, ssr=(1, .7, .6), sso=.05, cila=.15)
    def g(x, y): q = math.hypot(x, y); a = math.atan2(y, x); return f(x, y), .85 * yum(.55, .95, .5 - .5 * sin(1.6 * 2 * pi * q / 1.1 - a + .5) + .25 * gur(x * 2.5, y * 2.5, 3)) * yum(1.12, .9, q)
    yuzey(.64, g, ma)
    for x, y, a in ((-.02, -.10, 0), (.30, .02, 1), (.10, .26, 2), (-.30, .16, 3)): yer(bogurtlen(rm), (x, y, .80), (rnd.uniform(-35, 35), rnd.uniform(-35, 35), 40 * a))
    y0 = yaban(ym)
    for x, y in ((-.30, -.24), (.28, -.32), (.48, .24), (-.14, .46), (-.55, -.02), (.02, .02)): kopya(y0, (x, y, .80 if (x, y) != (.02, .02) else .98), (rnd.uniform(-50, 50), rnd.uniform(-50, 50), 0))
    sil(y0)

@tur('helva', 26, aciklama='Tahin helvası dilimleri')
def helva():
    m = mal('helva', hx('#CBAE84'), hx('#BC9B6C'), 5, puruz=.82, ss=.2, ssr=(1, .7, .4), sso=.04, uzat=(1, 1, 2.2), benek=(hx('#E0C8A0'), 18, .60), kab=[('gurultu', 12, .5), ('gurultu', 34, .5), ('gurultu', 100, .3)])
    fm = mal('fistik', hx('#7E9A3E'), hx('#A4B45A'), 6, puruz=.55, ss=.2, sso=.03, kab=[('gurultu', 24, .3)])
    def dil(w, d, h):
        o = levha('h', dis_dik(w, d, .05, 480, .02), h, .035, m=m, nr=80, yan=30, kenar_k=0); boz(o, .018, 2.4, 6); boz(o, .006, 16, 4); return cekirdekli(o, [fm], 24, (.03, .06), gom=.8, ez=.5)
    yer(dil(1.5, .95, .95), (-.25, .45, 0), (0, 0, 24)); yer(dil(1.35, .92, .26), (.42, -.55, 0), (0, 0, 14)); yer(dil(1.35, .92, .26), (.36, -.42, .27), (4, 0, 28))

SEKER = ['#D7141F', '#F58410', '#F7C70E', '#2E9E3F', '#8C2FA0']
@tur('sert-seker', 34, aciklama='Renkli sert şekerler')
def sert_seker():
    S = []
    for c in SEKER:
        r = hx(c); m = mal('seker', tuple(x ** .8 for x in r), puruz=.08, ss=.9, ssr=tuple(max(.1, x) for x in r), sso=.4, cila=.5, gecir=.12, ior=1.5)
        o = levha('s', dis_dik(.62, .42, .17, 160), .30, .13, lambda x, y: .02 - .22 * (x * x + y * y), lambda x, y: .02 - .22 * (x * x + y * y), m=m, nr=16, kenar_k=0); o.data.transform(Matrix.Translation((0, 0, -.15))); S.append(o)
    yigin(S, 55, r=.95)

@tur('fasulye-kuru', 38, 0, .85, aciklama='Kuru fasulye taneleri')
def fasulye_kuru():
    m = mal('fasulye', hx('#EDE0C6'), hx('#E2D0AE'), 4, puruz=.32, ss=.3, ssr=(1, .8, .6), sso=.04, rast=(.008, .15, .08), cila=.1); S = []
    for i in range(4):
        o = kure(.2, (0, 0, 0), (1, .58, .52), m, 22); e = rnd.uniform(.8, 1.3); bukum(o, lambda x, y, z: (x, y + e * x * x * .9 - .035 * math.exp(-(x / .06) ** 2) * (1 if y < 0 else 0) * -1, z)); boz(o, .008, 4); S.append(o)
    yigin(S, 230, r=1.05)

@tur('draje', 38, aciklama='Renkli draje şekerler')
def draje():
    S = []
    for c in ('#C9202B', '#E9791A', '#EDC21C', '#3E9A44', '#2E74B8', '#6B3A20'):
        S.append(kure(.2, (0, 0, 0), (1, 1, .56), mal('draje', hx(c), puruz=.22, cila=.35, ss=.15, sso=.02, ssr=(1, 1, 1), rast=(.004, .05, .06), kab=[('gurultu', 12, .05)]), 24))
    yigin(S, 150, r=.98)

@tur('misir-cerezi', 36, aciklama='Peynirli mısır çerezi')
def misir_cerezi():
    m = mal('cerez', hx('#EE9A2C'), hx('#E5851C'), 6, puruz=.72, ss=.2, sso=.03, kavruk=hx('#F4B955'), rast=(.008, .06, .08), kab=[('gurultu', 22, .5), ('voronoi', 50, .5), ('gurultu', 120, .3)]); S = []
    for i in range(5):
        e = rnd.uniform(.25, .6); L = rnd.uniform(.40, .55); P = [(L * u, e * u * u * .5, .06 * sin(3 * u + i)) for u in np.linspace(-1, 1, 40)]
        o = tup('c', P, lambda t: .135 * (1 + .12 * sin(t * 19 + i) + .1 * sin(t * 8 + 2 * i)), m, 40); boz(o, .032, 7, 4); boz(o, .012, 22, 3); S.append(o)
    yigin(S, 48, r=1.0)

@tur('sosis', 30, aciklama='Sosisler, biri dilimlenmiş')
def sosis():
    m = mal('sosis', hx('#B95A38'), hx('#A84A2C'), 3, puruz=.34, puruz_oyna=.06, ss=.35, ssr=(1, .35, .2), sso=.05, cila=.2, kab=[('gurultu', 30, .10), ('gurultu', 5, .06)]); ic = mal('ic', hx('#E3A184'), hx('#D99274'), 14, puruz=.5, ss=.4, ssr=(1, .4, .25), sso=.05, benek=(hx('#F0C0A6'), 40, .62), kab=[('gurultu', 60, .2)])
    def bir(L=1.15, e=.10):
        o = tup('s', [(L * u, e * u * u, 0) for u in np.linspace(-1, 1, 50)], lambda t: .235 * (1 - .25 * abs(2 * t - 1) ** 8), m, 48, 8); u = kure(.04, (L + .215, e * 1.2, 0), (1.4, 1, 1), m, 8); v = kure(.04, (-L - .215, e * 1.2, 0), (1.4, 1, 1), m, 8); boz(o, .006, 3); return birles([o, u, v])
    yer(bir(), (-.1, .75, .235), (0, 0, 8)); yer(bir(), (.05, .24, .235), (0, 0, 3)); yer(bir(), (0, .50, .64), (0, 0, 10))
    for i in range(5):
        o = halkalar('d', [[(0, 0, -.07)]] + [[(q * cos(2 * pi * j / 48), q * sin(2 * pi * j / 48), z) for j in range(48)] for q, z in [(.12, -.07), (.215, -.07), (.228, -.062), (.235, -.05), (.235, .05), (.228, .062), (.222, .068)]], m)
        k = halkalar('k', [[(q * cos(2 * pi * j / 48), q * sin(2 * pi * j / 48), .068 + .004 * noise.noise(Vector((q * 20 * cos(j), q * 20 * sin(j), i)))) for j in range(48)] for q in (.223, .2, .15, .1, .05)] + [[(0, 0, .07)]], ic); d = birles([o, k])
        yer(d, (-.72 + i * .30, -.42 - .03 * i, .19), (-52 if i else -20, 26 if i else 10, 20))

def top_dondurma(r, m, konum=(0, 0, 0), etek=True):
    o = kure(r, (0, 0, 0), (1, 1, .94), m, 72)
    for v in o.data.vertices:
        p = v.co; h = p.z / r; q = math.hypot(p.x, p.y); n = noise.fractal(p * 3.2 / r + Vector(konum) * 3, 1, 2, 5); e = max(0, noise.noise(Vector((p.x * 9 / r, p.y * 9 / r, p.z * 26 / r))))
        k = .05 * n - .035 * e
        if etek and h < -.35: k += .20 * yum(-.35, -.62, h) * (1 + .5 * noise.noise(Vector((p.x * 7 / r, p.y * 7 / r, 3)))) - .5 * yum(-.70, -1, h)
        v.co = p * (1 + k)
    o.data.transform(Matrix.Translation(konum)); o.data.update(); return o
def dondurma_m(a, b, **k): return mal('dondurma', hx(a), hx(b), 4, puruz=.5, ss=.45, ssr=(1, .8, .55), sso=.06, **{'kab': [('gurultu', 18, .45), ('gurultu', 55, .3)], **k})

@tur('dondurma-kulah', 8, 0, .85, aciklama='Külahta vanilyalı ve çikolatalı dondurma')
def dondurma_kulah():
    m = mal('kulah', hx('#D39A52'), hx('#C2853C'), 4, kavruk=hx('#8E5420'), puruz=.62, ss=.1, sso=.02, kab=[('gurultu', 40, .25)]); R, B = .62, 1.75; H = []; K = []
    for j in range(241):
        t = j / 240; q = .055 + (R - .055) * t; h = []
        for i in range(300):
            a = 2 * pi * i / 300; u = 9 * a / (2 * pi); w = t * 7.5; d1 = abs((u + w) % 1 - .5); d2 = abs((u - w) % 1 - .5); c = max(yum(.36, .47, d1), yum(.36, .47, d2)); s = q + .034 * c * yum(0, .12, t) ; h.append((s * cos(a), s * sin(a), B * t)); K.append(.55 * (1 - c) * .55)
        H.append(h)
    H = [[(0, 0, -.03)]] + H + [[((R - .05) * cos(2 * pi * i / 300), (R - .05) * sin(2 * pi * i / 300), B) for i in range(300)], [((R - .08) * cos(2 * pi * i / 300), (R - .08) * sin(2 * pi * i / 300), B - .15) for i in range(300)]]; K = [.4] + K + [0] * 600
    halkalar('kulah', H, m, K)
    top_dondurma(.70, dondurma_m('#F4E6C6', '#EFDDB6'), (0, 0, B + .30)); top_dondurma(.60, dondurma_m('#6B3D22', '#5C3119', ssr=(1, .5, .3)), (.03, 0, B + 1.10))

@tur('cikolata-beyaz', 30, 0, .9, aciklama='Beyaz çikolata parçaları')
def cikolata_beyaz():
    m = mal('beyaz', hx('#EBD9AE'), hx('#E4CF9F'), 2, puruz=.36, ss=.45, ssr=(1, .8, .5), sso=.06, cila=.1, kab=[('gurultu', 7, .08)])
    def tablet(nx, ny, g=.50, d=.42):
        def f(x, y):
            a, b = ((x + nx * g / 2) % g) / g, ((y + ny * d / 2) % d) / d; e = min(min(a, 1 - a) * g, min(b, 1 - b) * d); return .115 * yum(.012, .085, e) - .115
        o = levha('t', dis_dik(nx * g, ny * d, .03, 160 * max(nx, 2)), .26, .02, f, m=m, nr=30 * max(nx, ny), kenar_k=0); return boz(o, .006, 3)
    yer(tablet(4, 3), (-.10, .42, .04), (5, -4, 16)); yer(tablet(2, 2), (.62, -.42, .16), (18, 10, -32)); yer(tablet(1, 2), (-.62, -.50, .01), (0, 0, 38)); yer(tablet(1, 1), (.02, -.82, 0), (0, 0, -14))

@tur('cubuk-kraker', 34, aciklama='Tuzlu çubuk kraker')
def cubuk_kraker():
    m = mal('cubuk', hx('#A85A22'), hx('#94491A'), 3, uzat=(.6, 3, 3), kavruk=hx('#E0AE66'), puruz=.36, cila=.25, rast=(.006, .06, .14), kab=[('gurultu', 24, .2)]); t = tuz_m(); S = []
    for i in range(4):
        L = rnd.uniform(1.1, 1.22); e = rnd.uniform(-.04, .04); o = tup('c', [(L * u, e * u * u, 0) for u in np.linspace(-1, 1, 60)], .072, m, 22, 4, k=lambda q: yum(.03, 0, min(q, 1 - q)) * .9); boz(o, .006, 5); S.append(serp(serp(o, 26, t, (.028, .045), .1), 14, t, (.025, .04), -1))
    for i in range(34): kopya(S[i % 4], (rnd.uniform(-.12, .12), (i % 9 - 4 + .5 * (i // 9 % 2)) * .155, .075 + (i // 9) * .135), (rnd.uniform(0, 360), rnd.uniform(-1.5, 1.5), 16 + rnd.uniform(-6, 6)))
    kopya(S[0], (.15, -.95, .075), (0, 0, 5)); kopya(S[1], (-.10, -.55, .62), (90, 3, 34)); sil(*S)

@tur('cikolata-dolgulu', 32, aciklama='Dolgulu çikolatalar')
def cikolata_dolgulu():
    a, b, w = cikolata(hx('#65361C')), cikolata(hx('#35180C')), mal('beyaz', hx('#EBD9AE'), puruz=.36, ss=.4, sso=.05, ssr=(1, .8, .5))
    def kub(m): return levha('k', dis_dik(.74, .74, .10, 200), .46, .07, lambda x, y: .02 * yum(.3, 0, max(abs(x), abs(y))), m=m, nr=30, yan=6, kenar_k=0)
    def cizgi(m, w_, d_, z, n=6):
        P = []; 
        for i in range(161): t = i / 160; P.append(((t - .5) * w_, (d_ / 2) * sin(t * n * 2 * pi), z))
        return tup('c', P, .020, m, 10, 3)
    k1 = birles([kub(a), cizgi(w, .56, .50, .485)]); yer(k1, (-.62, .42, 0), (0, 0, 20))
    d = donel('kubbe', [(0, .50), *[(.40 * sin(t), .08 + .42 * cos(t)) for t in np.linspace(.08, pi / 2, 24)], (.42, .06), (.41, .015), (.38, 0), (0, 0)], b); s = tup('s', [((.06 + .28 * t) * cos(9 * t) * (1 - t) * 1.0, (.06 + .28 * t) * sin(9 * t) * (1 - t), .505 - .02 * t) for t in np.linspace(0, .95, 60)], .02, a, 10, 3); d = birles([d, s]); yer(d, (.30, .55, 0))
    tr = mal('truf', hx('#4A2614'), hx('#5E3219'), 9, puruz=.85, kab=[('gurultu', 40, .5), ('gurultu', 110, .4)]); t = boz(kure(.40, m=tr, ayrinti=48), .035, 3, 5); yer(t, (1.10, .10, .40))
    # Kesilmiş parça: içindeki fındık kreması görünür
    k = kub(b); ic = levha('i', dis_dik(.60, .60, .06, 160), .33, .05, m=mal('dolgu', hx('#B07A45'), hx('#9C6735'), 6, puruz=.5, ss=.3, sso=.05, benek=(hx('#D9B27A'), 22, .62), kab=[('gurultu', 20, .35)]), nr=16); ic.location.z = .065; uygula(ic)
    for o, e in ((k, 0), (ic, -.012)):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0)); c = bpy.context.object; c.data.transform(Matrix.Translation((0, -.54 + e, .3)) @ Matrix.Diagonal((2, 1, 2, 1))); bool_(o, c); sil(c)
    yer(birles([k, ic]), (-.10, -.36, 0), (0, 0, -16))
    k3 = birles([kub(a)]); yer(k3, (.62, -.52, 0), (0, 0, 28)); f = kure(.17, (0, 0, 0), (1, 1, 1.05), mal('findik', hx('#B9793F'), hx('#9C5E2B'), 4, uzat=(1, 1, .3), puruz=.45, kab=[('gurultu', 14, .2)]), 20); yer(f, (.62, -.52, .57))

# ---------------------------------------------------------------- sahne, çekim, son işlem
def sahne(boyut, ornek, yuk, yon, guc):
    sc = bpy.context.scene; dg = bpy.context.evaluated_depsgraph_get(); dg.update(); P = []
    for o in sc.objects:
        if o.type != 'MESH' or o.hide_render: continue
        n = len(o.data.vertices); v = np.empty(n * 3, np.float32); o.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3)[::max(1, n // 1500)]
        M = np.array(o.matrix_world); P.append(v @ M[:3, :3].T + M[:3, 3])
    P = np.concatenate(P); mrk = (P.min(0) + P.max(0)) / 2; R = float(np.linalg.norm(P - mrk, axis=1).max()); s = R / 1.45; taban = float(P[:, 2].min())
    # Görünmez açık zemin: alttan gelen ışığı keser, nesne havada durmuyormuş gibi gölgelenir
    bpy.ops.mesh.primitive_plane_add(size=60 * s, location=(0, 0, taban - .002)); z = bpy.context.object; z.data.materials.append(mal('zemin', (.62, .61, .60), puruz=.9, parlak=.1)); z.visible_camera = False; z.visible_glossy = False
    def isik(ad, k, boy, g, renk=(1, 1, 1)):
        d = bpy.data.lights.new(ad, 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = boy[0] * s, boy[1] * s; d.energy = g * s * s * guc; d.color = renk
        o = bpy.data.objects.new(ad, d); o.location = mrk + np.array(k) * s; o.rotation_euler = (Vector(mrk) - o.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
    isik('ana', (-3.6, -3.0, 4.6), (2.6, 2.6), 520, (1, .985, .96)); isik('dolgu', (4.4, -2.4, 2.4), (1.1, 4.6), 200); isik('arka', (.6, 5, 3.6), (4.5, 2.4), 330)
    w = bpy.data.worlds.new('d'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .50
    c = bpy.data.cameras.new('c'); c.lens = 85; co = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(co); sc.camera = co
    e, a = math.radians(yuk), math.radians(yon); b = np.array([sin(a) * cos(e), -cos(a) * cos(e), sin(e)]); sag = np.array([cos(a), sin(a), 0]); ust = np.cross(b, sag); hedef = mrk.copy(); D = 6 * R; f = 85 / 36
    for _ in range(12):  # kadraj: konu karenin %90'ı, ortada
        q = P - (hedef + b * D); der = -(q @ b); x, y = f * (q @ sag) / der, f * (q @ ust) / der; en = max(np.ptp(x), np.ptp(y))
        hedef = hedef + sag * (x.max() + x.min()) / 2 * D / f + ust * (y.max() + y.min()) / 2 * D / f; D *= en / .90
    co.location = hedef + b * D; co.rotation_euler = Vector(-b).to_track_quat('-Z', 'Y').to_euler(); c.clip_end = 1000
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = ornek; cy.use_denoising = True; cy.max_bounces = 12; cy.transmission_bounces = 10; cy.transparent_max_bounces = 12
    cy.film_transparent_glass = True; cy.film_transparent_roughness = .03; cy.sample_clamp_indirect = 6; cy.caustics_reflective = False; cy.seed = 1
    sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = boyut; sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = 0; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'

def bitir(p, yol):
    """Kırpma, uzun kenar %84, hafif keskinlik, ortak zemin gölgesi (tools/urun-tur-gorsel.py ile aynı), ≤ 24 KB webp"""
    from PIL import Image, ImageChops, ImageEnhance, ImageFilter
    im = Image.open(p).convert('RGBA'); a = im.getchannel('A'); im = ImageEnhance.Color(im.convert('RGB')).enhance(1.08); im.putalpha(a)
    im = im.crop(a.point(lambda v: 255 if v > 40 else 0).getbbox()); o = round(W * ORAN) / max(im.size); w, h = (max(1, round(x * o)) for x in im.size)
    x = np.asarray(im).astype(np.float32) / 255; x[..., :3] *= x[..., 3:]; k = [np.asarray(Image.fromarray(x[..., i], 'F').resize((w, h), Image.LANCZOS)) for i in range(4)]
    al = np.clip(k[3], 0, 1); rgb = np.clip(np.dstack(k[:3]) / np.maximum(al, 1e-3)[..., None], 0, 1); im = Image.fromarray((np.dstack([rgb, al]) * 255 + .5).astype('uint8'), 'RGBA')
    im = Image.merge('RGBA', (*im.convert('RGB').filter(ImageFilter.UnsharpMask(.8, 40, 2)).split(), im.getchannel('A')))
    ox, oy = (W - w) // 2, (W - h) // 2 - 3; s = Image.new('L', (W, W), 0); s.paste(im.getchannel('A'), (ox + 3, oy + 8)); s2 = Image.new('L', (W, W), 0); s2.paste(im.getchannel('A'), (ox + 2, oy + 4))
    g = .24 * np.asarray(s.filter(ImageFilter.GaussianBlur(7))).astype(float) + .10 * np.asarray(s2.filter(ImageFilter.GaussianBlur(2.5))).astype(float)
    t = Image.fromarray(np.dstack([np.full((W, W), 18), np.full((W, W), 16), np.full((W, W), 14), g]).astype('uint8'), 'RGBA'); u = Image.new('RGBA', (W, W), (0, 0, 0, 0)); u.paste(im, (ox, oy)); t = Image.alpha_composite(t, u)
    for q in (90, 86, 82, 78, 74, 70, 64, 58, 50, 42):
        b = io.BytesIO(); t.save(b, 'WEBP', quality=q, method=6, alpha_quality=90 if q > 60 else 70)
        if b.tell() <= SINIR: break
    with open(yol, 'wb') as f: f.write(b.getvalue())
    return b.tell(), q

def main():
    cikti = arg('--cikti', 'img/urun/tur'); boyut = arg('--boyut', 520); ornek = arg('--ornek', 64); os.makedirs(cikti, exist_ok=True)
    for ad in [a for a in sys.argv[1:] if a in TUR] or list(TUR):
        t = time.time(); f, yuk, yon, guc, _ = TUR[ad]; rnd.seed(ad); bpy.ops.wm.read_factory_settings(use_empty=True)
        try: f()
        except Exception as e:
            import traceback; traceback.print_exc(); print('HATA', ad, e, flush=True); continue
        sahne(boyut, ornek, yuk, yon, guc); p = os.path.join(tempfile.gettempdir(), f'urun-{ad}.png'); bpy.context.scene.render.filepath = p; t2 = time.time(); bpy.ops.render.render(write_still=True)
        n, q = bitir(p, os.path.join(cikti, f'{ad}.webp')); print(f'yazıldı {ad} {n / 1024:.1f} KB q{q} kurma {t2 - t:.0f} sn çekim {time.time() - t2:.0f} sn', flush=True)

if __name__ == '__main__': main()
