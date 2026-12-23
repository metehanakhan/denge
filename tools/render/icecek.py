# Tek tip içecek görselleri: hepsi aynı bardak, açı, ölçek, ışık ve gölge; yalnız içecek değişir (kullanıcı isteği, 22 Aralık 2026).
# Tamamen bu projede üretilen 3B render; hiçbir marka, logo ya da fotoğraf kullanılmaz.
# Gerekli: Blender'ın Python paketi (pip install bpy, yalnız derleme aracı; uygulamaya girmez) ve Pillow.
#   python tools/render/icecek.py --cikti img/urun/tur [ad ...] [--boyut 640] [--ornek 96]
import math, os, random, sys, tempfile
import bpy

SOGUK, SICAK = 'bardak', 'kupa'
# ad: (kap, tür, renk (doğrusal RGB), {seçenek}); tür: berrak | bulanik | sut
ICECEK = {
    'su': (SOGUK, 'berrak', (.93, .97, 1), {'saydam': True}),
    'soda': (SOGUK, 'berrak', (.93, .97, 1), {'kabarcik': 260, 'saydam': True}),
    'gazoz': (SOGUK, 'berrak', (.96, .99, .97), {'kabarcik': 200, 'buz': 3, 'saydam': True}),
    'meyveli-soda': (SOGUK, 'berrak', (.93, .26, .30), {'kabarcik': 220, 'buz': 3}),
    'kola': (SOGUK, 'berrak', (.075, .016, .004), {'kabarcik': 120, 'buz': 3, 'yogun': 2}),
    'enerji': (SOGUK, 'berrak', (.95, .62, .06), {'kabarcik': 180, 'buz': 3}),
    'soguk-cay': (SOGUK, 'berrak', (.80, .26, .035), {'buz': 3, 'yogun': 1.3}),
    'elma': (SOGUK, 'berrak', (.93, .55, .06), {}),
    'uzum': (SOGUK, 'berrak', (.32, .015, .06), {'yogun': 2.2}),
    'visne': (SOGUK, 'berrak', (.36, .006, .016), {}),
    'nar': (SOGUK, 'berrak', (.72, .02, .06), {'yogun': 1.8}),
    'salgam': (SOGUK, 'berrak', (.42, .01, .07), {'yogun': 2.6}),
    'limonata': (SOGUK, 'bulanik', (.98, .88, .42), {'buz': 3}),
    'portakal': (SOGUK, 'bulanik', (1.0, .40, .015), {}),
    'seftali': (SOGUK, 'bulanik', (1.0, .50, .13), {}),
    'kayisi': (SOGUK, 'bulanik', (.98, .42, .06), {}),
    'mango': (SOGUK, 'bulanik', (1.0, .52, .02), {}),
    'ananas': (SOGUK, 'bulanik', (1.0, .78, .13), {}),
    'karisik': (SOGUK, 'bulanik', (.98, .24, .04), {}),
    'cilek': (SOGUK, 'bulanik', (.85, .07, .06), {}),
    'domates': (SOGUK, 'bulanik', (.72, .045, .015), {}),
    'smoothie': (SOGUK, 'sut', (.80, .16, .26), {'kopuk': 40}),
    'sut': (SOGUK, 'sut', (.93, .91, .86), {}),
    'ayran': (SOGUK, 'sut', (.93, .93, .91), {'kopuk': 620}),
    'kefir': (SOGUK, 'sut', (.93, .90, .81), {'kopuk': 90}),
    'bitkisel-sut': (SOGUK, 'sut', (.88, .80, .66), {}),
    'kakaolu-sut': (SOGUK, 'sut', (.36, .16, .075), {'kopuk': 60}),
    'cilekli-sut': (SOGUK, 'sut', (.94, .52, .56), {'kopuk': 60}),
    'muzlu-sut': (SOGUK, 'sut', (.95, .82, .48), {'kopuk': 60}),
    'soguk-kahve': (SOGUK, 'sut', (.52, .29, .15), {'buz': 3}),
    'malt': (SOGUK, 'berrak', (.42, .13, .012), {'kabarcik': 120, 'kopuk': 420}),
    'sporcu': (SOGUK, 'berrak', (.05, .36, .85), {'buz': 3}),
    'kokteyl': (SOGUK, 'berrak', (.95, .30, .06), {'buz': 3}),
    'kefir-meyveli': (SOGUK, 'sut', (.90, .66, .72), {'kopuk': 90}),
    'havuc': (SOGUK, 'bulanik', (.95, .22, .012), {}),
    'buzlu-kahve': (SOGUK, 'berrak', (.13, .035, .008), {'buz': 3, 'yogun': 2}),
    'smoothie-yesil': (SOGUK, 'sut', (.26, .46, .09), {'kopuk': 40}),
    'smoothie-yaban': (SOGUK, 'sut', (.34, .13, .38), {'kopuk': 40}),
    'bogurtlen': (SOGUK, 'berrak', (.20, .008, .09), {'yogun': 2}),
    'hindistan-cevizi': (SOGUK, 'bulanik', (.94, .93, .88), {}),
    'milkshake-fistikli': (SOGUK, 'sut', (.66, .72, .36), {'kopuk': 420}),
    'tarhun': (SOGUK, 'berrak', (.10, .62, .16), {'kabarcik': 160, 'buz': 3}),
    'mocha-frappe': (SOGUK, 'sut', (.40, .21, .11), {'kopuk': 200, 'krema': True}),
    'meyve-cayi': (SICAK, 'berrak', (.62, .02, .035), {}),
    'oralet': (SICAK, 'berrak', (.95, .33, .02), {}),
    'cay': (SICAK, 'berrak', (.60, .085, .006), {}),
    'yesil-cay': (SICAK, 'berrak', (.80, .72, .20), {}),
    'bitki-cayi': (SICAK, 'berrak', (.93, .55, .10), {}),
    'kahve': (SICAK, 'berrak', (.10, .028, .008), {'yogun': 4}),
    'sutlu-kahve': (SICAK, 'sut', (.55, .31, .17), {'kopuk': 160}),
    'sicak-cikolata': (SICAK, 'sut', (.24, .095, .04), {'kopuk': 60}),
}

def arg(ad, v):
    return type(v)(sys.argv[sys.argv.index(ad) + 1]) if ad in sys.argv else v

def donel(ad, profil, n=128):
    """(r, z) profilini eksen etrafında döndürür; r = 0 uçları tek noktada kapanır."""
    kose, yuz, halka = [], [], []
    for r, z in profil:
        if r < 1e-6:
            halka.append([len(kose)]); kose.append((0, 0, z))
        else:
            halka.append(list(range(len(kose), len(kose) + n)))
            kose += [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for i in range(n)]
    for a, b in zip(halka, halka[1:]):
        for i in range(n):
            j = (i + 1) % n
            if len(a) == 1: yuz.append((a[0], b[j], b[i]))
            elif len(b) == 1: yuz.append((a[i], a[j], b[0]))
            else: yuz.append((a[i], a[j], b[j], b[i]))
    m = bpy.data.meshes.new(ad); m.from_pydata(kose, [], yuz); m.validate(); m.update()
    import bmesh
    bm = bmesh.new(); bm.from_mesh(m); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(m); bm.free()
    for p in m.polygons: p.use_smooth = True
    o = bpy.data.objects.new(ad, m); bpy.context.collection.objects.link(o)
    return o

def yay(r0, z0, r1, z1, n=8, ic=False):
    """Yuvarlatılmış köşe: (r0,z0) → (r1,z1) çeyrek elips"""
    c = []
    for i in range(n + 1):
        t = math.pi / 2 * i / n
        c.append((r0 + (r1 - r0) * (math.sin(t) if not ic else 1 - math.cos(t)), z0 + (z1 - z0) * (1 - math.cos(t) if not ic else math.sin(t))))
    return c

def mat(ad, kur):
    m = bpy.data.materials.new(ad); m.use_nodes = True
    n = m.node_tree.nodes; n.clear(); out = n.new('ShaderNodeOutputMaterial'); kur(n, m.node_tree.links, out); return m

def cam(ad='cam', renk=(1, 1, 1, 1), ior=1.45, puruz=0.0):
    def k(n, l, o):
        g = n.new('ShaderNodeBsdfGlass'); g.inputs['IOR'].default_value = ior; g.inputs['Roughness'].default_value = puruz; g.inputs['Color'].default_value = renk
        l.new(g.outputs[0], o.inputs['Surface'])
    return mat(ad, k)

def icecek_mat(tur, renk, sec):
    c = (*renk, 1)
    if tur == 'berrak':
        def k(n, l, o):
            g = n.new('ShaderNodeBsdfGlass'); g.inputs['IOR'].default_value = 1.33
            # Pürüz eşiğin (film_transparent_roughness) üstünde: içecek arka planı değil aydınlık stüdyoyu geçirir, rengi iki temada da aynı kalır
            g.inputs['Roughness'].default_value = 0 if sec.get('saydam') else .06
            if not sec.get('saydam'): g.inputs['Color'].default_value = tuple(x ** .55 for x in renk) + (1,)
            v = n.new('ShaderNodeVolumeAbsorption'); v.inputs['Color'].default_value = c; v.inputs['Density'].default_value = .9 * sec.get('yogun', 1)
            l.new(v.outputs[0], o.inputs['Volume'])
            if sec.get('saydam') or sec.get('duru'): l.new(g.outputs[0], o.inputs['Surface']); return
            # Berrak içecek stüdyoda arkadan ışıklı görünür: camsı yüzeye içeceğin kendi rengi karışır, yoksa gri kalıyor
            p = n.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = c; p.inputs['Roughness'].default_value = .05; p.inputs['IOR'].default_value = 1.33
            p.inputs['Subsurface Weight'].default_value = .6; p.inputs['Subsurface Radius'].default_value = tuple(max(.03, x) for x in renk); p.inputs['Subsurface Scale'].default_value = .2; p.inputs['Specular IOR Level'].default_value = .2
            m = n.new('ShaderNodeMixShader'); m.inputs[0].default_value = .5; l.new(g.outputs[0], m.inputs[1]); l.new(p.outputs[0], m.inputs[2]); l.new(m.outputs[0], o.inputs['Surface'])
        return mat('icecek', k)
    def k(n, l, o):
        p = n.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = c
        p.inputs['Roughness'].default_value = .16 if tur == 'bulanik' else .28; p.inputs['IOR'].default_value = 1.34
        p.inputs['Subsurface Weight'].default_value = .85 if tur == 'bulanik' else .5
        p.inputs['Subsurface Radius'].default_value = tuple(max(.05, x) for x in renk); p.inputs['Subsurface Scale'].default_value = .34 if tur == 'bulanik' else .12
        l.new(p.outputs[0], o.inputs['Surface'])
    return mat('icecek', k)

def duz_mat(ad, renk, puruz=.35, ss=.3):
    def k(n, l, o):
        p = n.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = (*renk, 1); p.inputs['Roughness'].default_value = puruz
        p.inputs['Subsurface Weight'].default_value = ss; p.inputs['Subsurface Scale'].default_value = .05; p.inputs['Subsurface Radius'].default_value = (1, 1, 1)
        l.new(p.outputs[0], o.inputs['Surface'])
    return mat(ad, k)

def isik(ad, konum, boy, guc, renk=(1, 1, 1)):
    d = bpy.data.lights.new(ad, 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = boy; d.energy = guc; d.color = renk
    o = bpy.data.objects.new(ad, d); o.location = konum
    from mathutils import Vector
    o.rotation_euler = (Vector((0, 0, 1.1)) - Vector(konum)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
    o.visible_transmission = False; return o  # ışığın kendisi içeceğin içinden parlak dikdörtgen olarak görünmesin

def kur(ad, boyut, ornek):
    kap, tur, renk, sec = ICECEK[ad]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; rnd = random.Random(7)
    H = 2.55 if kap == SOGUK else 1.75; R0, R1 = (.60, .80) if kap == SOGUK else (.80, .90); D = .035; T = .15
    r = lambda z: R0 + (R1 - R0) * z / H
    # Bardak: dış yüz, ağız, iç yüz (kapalı kabuk)
    dis = [(0, .015), (R0 - .1, .015), *yay(R0 - .1, 0, r(.1), .1)[1:], (r(H * .5), H * .5), (r(H - .02), H - .02)]
    agiz = [(r(H) - D * .5 + D * .5 * math.cos(math.pi * i / 6), H - .012 + D * .5 * math.sin(math.pi * i / 6)) for i in range(1, 6)]
    ic = [(r(H - .02) - D, H - .02), (r(H * .5) - D, H * .5), *[(x, z) for x, z in reversed(yay(r(T) - D - .13, T, r(T + .13) - D, T + .13))], (0, T)]
    bardak = donel('bardak', dis + agiz + ic); bardak.data.materials.append(cam())
    if kap == SICAK:  # cam kulp
        k = bpy.data.curves.new('kulp', 'CURVE'); k.dimensions = '3D'; k.bevel_depth = .062; k.bevel_resolution = 8; k.resolution_u = 24
        s = k.splines.new('BEZIER'); s.bezier_points.add(3)
        for p, (x, z, dx, dz) in zip(s.bezier_points, [(r(1.35) - .01, 1.38, .2, .06), (r(1) + .46, 1.12, 0, -.2), (r(.8) + .38, .66, -.1, -.16), (r(.4) - .01, .40, -.2, -.02)]):
            p.co = (x, 0, z); p.handle_right = (x + dx, 0, z + dz); p.handle_left = (x - dx, 0, z - dz)
        o = bpy.data.objects.new('kulp', k); o.rotation_euler = (0, 0, math.radians(-14)); bpy.context.collection.objects.link(o); o.data.materials.append(cam('kulp'))
    # İçecek cama hafifçe girer (arada hava kalırsa ek yansımalar rengi puslandırıyor), üstte cama tırmanan ince kenar
    S = H * (.70 if sec.get('krema') else .86 if kap == SOGUK else .84); e = -.008; ri = lambda z: r(z) - D - e
    sivi = [(0, T + e), *yay(ri(T) - .13, T + e, ri(T + .13), T + .13), (ri(S * .55), S * .55), (ri(S), S + .018), (ri(S) - .03, S + .003), (ri(S) - .09, S), (0, S)]
    o = donel('icecek', sivi); m = icecek_mat(tur, renk, sec); o.data.materials.append(m)
    def kure(x, y, z, q, malz, bas=1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=q, location=(x, y, z)); b = bpy.context.object
        b.scale = (1, 1, bas); b.data.materials.append(malz); [setattr(p, 'use_smooth', True) for p in b.data.polygons]; return b
    if sec.get('kabarcik'):  # çoğu cam yüzeyine tutunan küçük kabarcıklar ve yüzey halkası
        km = cam('kabarcik', ior=1 / 1.33); taban = kure(0, 0, -9, 1, km).data
        for i in range(sec['kabarcik']):
            a = rnd.uniform(0, 2 * math.pi); ust = rnd.random() < .34; q = rnd.uniform(.008, .02) * (1.15 if ust else 1)
            z = S - q if ust else T + .1 + (S - T - .2) * rnd.random() ** .8; y = (ri(z) - q * 1.6) * (rnd.uniform(.9, 1) if ust else 1 if rnd.random() < .75 else rnd.random() ** .5)
            b = bpy.data.objects.new('k', taban); b.scale = (q, q, q); b.location = (y * math.cos(a), y * math.sin(a), z); bpy.context.collection.objects.link(b)
    if sec.get('kopuk'):  # süt köpüğü: yüzeyde yarım kabarcıklar
        kp = duz_mat('kopuk', tuple(min(1, x * .9 + .1) for x in renk), .2, .4); taban = kure(0, 0, -9, 1, kp).data
        for i in range(sec['kopuk']):
            a = rnd.uniform(0, 2 * math.pi); kenar = rnd.random() < .45; q = rnd.choice([.012, .016, .02, .028, .04]) * (1 if sec['kopuk'] < 500 else 1.15)
            y = (ri(S) - q - .01) * (rnd.uniform(.9, 1) if kenar else rnd.random() ** .5)
            b = bpy.data.objects.new('k', taban); b.scale = (q, q, q * .55); b.location = (y * math.cos(a), y * math.sin(a), S); bpy.context.collection.objects.link(b)
    if sec.get('buz'):
        def bk(n, l, o):  # içi hafif puslu buz: koyu içecekte de seçilsin
            g = n.new('ShaderNodeBsdfGlass'); g.inputs['IOR'].default_value = 1.31; g.inputs['Roughness'].default_value = .08
            d = n.new('ShaderNodeBsdfDiffuse'); d.inputs['Color'].default_value = (.9, .94, .97, 1); m = n.new('ShaderNodeMixShader'); m.inputs[0].default_value = .3
            l.new(g.outputs[0], m.inputs[1]); l.new(d.outputs[0], m.inputs[2]); l.new(m.outputs[0], o.inputs['Surface'])
        bm = mat('buz', bk)
        for x, y, z, rx, rz in [(-.24, -.20, S - .02, .28, .5), (.27, -.05, S + .03, -.35, 1.1), (-.02, .30, S + .06, .4, .2)][:sec['buz']]:
            bpy.ops.mesh.primitive_cube_add(size=.46, location=(x, y, z), rotation=(rx, rx * .7, rz)); b = bpy.context.object
            v = b.modifiers.new('y', 'BEVEL'); v.width = .07; v.segments = 5; b.data.materials.append(bm); [setattr(p, 'use_smooth', True) for p in b.data.polygons]
    if sec.get('krema'):  # üç kat sıkma krem şanti, üstünde kakao sosu damlaları
        kr = duz_mat('krema', (.93, .90, .83), .42, .4); sos = duz_mat('sos', (.055, .018, .008), .14, .1); N, M = 160, 40
        for z0, r0, h in ((S - .02, ri(S) - .02, .40), (S + .27, .50, .36), (S + .53, .31, .42)):
            K = []
            for j in range(M + 1):
                t = j / M; q = r0 * (math.sin(math.pi * (.30 + .70 * t)) ** .8 if t < 1 else 0)
                K += [(q * (1 + .10 * math.cos(9 * (2 * math.pi * i / N + 1.1 * t))) * math.cos(2 * math.pi * i / N), q * (1 + .10 * math.cos(9 * (2 * math.pi * i / N + 1.1 * t))) * math.sin(2 * math.pi * i / N), z0 + h * t) for i in range(N)]
            m = bpy.data.meshes.new('krema'); m.from_pydata(K, [], [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(M) for i in range(N)]); m.validate(); m.update()
            [setattr(p, 'use_smooth', True) for p in m.polygons]; b = bpy.data.objects.new('krema', m); bpy.context.collection.objects.link(b); m.materials.append(kr)
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); KN = [o for o in sc.objects if o.name.startswith('krema')]
        from mathutils import Vector as V_
        for c in range(5):  # ince sos çizgileri: yukarıdan kremaya düşer
            a0 = c * 1.256; L = []
            for i in range(90):
                t = i / 89; a = a0 + .7 * math.sin(3 * t); q = .02 + .56 * t; x, y = q * math.cos(a), q * math.sin(a)
                v = sc.ray_cast(dg, V_((x, y, 4)), V_((0, 0, -1)))
                if v[0] and v[4].name.startswith('krema'): L.append((*v[1][:2], v[1][2] + .006))
            e_ = bpy.data.curves.new('sos', 'CURVE'); e_.dimensions = '3D'; e_.bevel_depth = .017; e_.bevel_resolution = 5; sp = e_.splines.new('POLY'); sp.points.add(len(L) - 1)
            for p, k in zip(sp.points, L): p.co = (*k, 1)
            b = bpy.data.objects.new('sos', e_); bpy.context.collection.objects.link(b); e_.materials.append(sos)
    # Zemin ve gölge render'da yok: aynı yumuşak gölge bütün görsellere sonradan eklenir (golge)
    isik('ana', (-3.6, -3.4, 5.2), (3, 3), 560, (1, .985, .96)); isik('dolgu', (4.4, -2.0, 3.2), (1.1, 4.6), 330, (1, 1, 1)); isik('arka', (.6, 5, 3.6), (4.5, 2.6), 300)
    w = bpy.data.worlds.new('d'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .58
    # Kamera: iki kapta aynı açı ve aynı ölçek
    from mathutils import Vector
    c = bpy.data.cameras.new('c'); c.lens = 85; co = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(co); sc.camera = co
    hedef = Vector((.1 if kap == SICAK else 0, 0, H * .47)); co.location = hedef + Vector((0, -9.2, 4.3)) * (.80 if kap == SOGUK else .74); co.rotation_euler = (hedef - co.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = ornek; cy.use_denoising = True; cy.max_bounces = 16; cy.transmission_bounces = 14; cy.transparent_max_bounces = 16
    cy.film_transparent_glass = True; cy.film_transparent_roughness = .03; cy.sample_clamp_indirect = 6; cy.caustics_reflective = False; cy.seed = 1
    sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = boyut; sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = .42 if min(renk) > .75 and tur == 'sut' else .12  # beyaz içecek gri durmasın; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'

def golge(im):
    """Nesnenin tabanına oturan yumuşak elips gölge; bütün içeceklerde aynı."""
    from PIL import Image, ImageDraw, ImageFilter
    n = im.width; x0, _, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()
    taban = im.crop((0, y1 - n // 12, n, y1)).getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox() or (x0, 0, x1, 0)
    g = Image.new('L', im.size, 0); w = (taban[2] - taban[0]); d = ImageDraw.Draw(g)
    d.ellipse((taban[0] - w * .04, y1 - n * .035, taban[2] + w * .10, y1 + n * .018), fill=120)
    g = g.filter(ImageFilter.GaussianBlur(n * .016)); alt = Image.new('RGBA', im.size, (0, 0, 0, 0)); alt.putalpha(g); alt.alpha_composite(im); return alt

def kaydet(im, yol, azami=24 * 1024):
    for k in range(90, 60, -4):  # 24 KB sınırına sığan en yüksek kalite
        im.save(yol, 'WEBP', quality=k, method=6)
        if os.path.getsize(yol) <= azami: return

def main():
    cikti = arg('--cikti', 'img/urun/tur'); buyuk = arg('--buyuk', ''); boyut = arg('--boyut', 640); ornek = arg('--ornek', 96); os.makedirs(cikti, exist_ok=True)
    adlar = [a for i, a in enumerate(sys.argv[1:], 1) if a in ICECEK and not sys.argv[i - 1].startswith('--')] or list(ICECEK)
    from PIL import Image, ImageEnhance
    for ad in adlar:
        kur(ad, boyut, ornek); p = os.path.join(tempfile.gettempdir(), f'icecek-{ad}.png'); bpy.context.scene.render.filepath = p; bpy.ops.render.render(write_still=True)
        im = Image.open(p).convert('RGBA'); a = im.getchannel('A'); im = ImageEnhance.Color(im.convert('RGB')).enhance(1.18); im.putalpha(a); im = golge(im)
        if buyuk: os.makedirs(buyuk, exist_ok=True); kaydet(im.resize((800, 800), Image.LANCZOS), os.path.join(buyuk, f'{ad}.webp'), 80 * 1024)  # ayrıntı sayfasının kapağı
        kaydet(im.resize((320, 320), Image.LANCZOS), os.path.join(cikti, f'icecek-{ad}.webp')); print('yazıldı', ad, flush=True)

if __name__ == '__main__': main()
