"""Bilgi kartlarının sahneleri için ortak stüdyo (Blender bpy, Cycles CPU): masa, renkli duvar, pencere ışığı, eşya, insan ve kamera.
Yemekler tools/render/ altındaki kendi modellerimiz, insanlar tools/hareket/uret.py'nin antrenörleri (Microsoft Rocketbox, MIT;
depoya girmez, tools/hareket/indir.sh çeker). Ölçü birimi metre, yemek modelleri `al` ile gerçek boyuna küçültülür.
Resimler img/kart/<ad>.webp: 800 × 728, iki temada aynı; yazı ve sayı resme konmaz, js/hikayeCizim.js üstüne yazar."""
import io, math, os, sys, tempfile, time
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector as V, noise
K = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(K, '..', 'render'), os.path.join(K, '..', 'hareket')]
import urun


class Arsiv(dict):
    """Render betikleri ortak TUR listesini boşaltarak başlar; boşaltılanlar burada saklanır, `al('ad')` hepsini bulur."""
    eski = {}
    def clear(s): Arsiv.eski.update(s); super().clear()


urun.TUR = Arsiv(urun.TUR)
import tatli, yemek, yemek2, yemek3, yemek4, yemek5, yemek6, icecek, uret
from urun import hx, donel, levha, dis_dik, dis_daire, kure, tup, halkalar, boz, bukum, rnd, orgu
from uret import kutu, silindir, srgb
pi, sin, cos, rad = math.pi, math.sin, math.cos, math.radians
EN, BOY = 800, 728
SAHNE = {}


def sahne(ad, **k):
    """@sahne('ad', kisi=True): kisi olan sahne kadın (-k) ve erkek (-e) için ayrı çekilir."""
    def d(f): SAHNE[ad] = (f, k); return f
    return d


# ---------------------------------------------------------------- yerleştirme
def _yeni(once): return [o for o in bpy.data.objects if o.name not in once]


def grup(L, konum=(0, 0, 0), aci=0, olcek=1.0, egim=None):
    e = bpy.data.objects.new('grup', None); bpy.context.collection.objects.link(e)
    for o in L:
        if o.parent is None: o.parent = e
    e.location = konum; e.rotation_euler = (*(rad(x) for x in (egim or (0, 0))), rad(aci)); e.scale = (olcek,) * 3; return e


def al(fn, konum=(0, 0, 0), olcek=.06, aci=0, egim=None, tohum=None):
    """Yemek modelini (fn) kurar, olcek ile gerçek boyuna indirir. Kabartma ve ışık geçirme uzaklıkları da küçülür."""
    o0 = {o.name for o in bpy.data.objects}; m0 = {m.name for m in bpy.data.materials}
    if tohum is not None: rnd.seed(tohum)
    if isinstance(fn, str): fn = bul(fn)
    fn(); bpy.context.view_layer.update()
    for m in bpy.data.materials:
        if m.name in m0 or not m.node_tree: continue
        for n in m.node_tree.nodes:
            if n.type == 'BUMP': n.inputs['Distance'].default_value *= olcek
            elif n.type == 'BSDF_PRINCIPLED': n.inputs['Subsurface Scale'].default_value *= olcek
            elif n.type == 'VOLUME_ABSORPTION': n.inputs['Density'].default_value /= olcek
    return grup(_yeni(o0), konum, aci, olcek, egim)


def bul(ad): return {**Arsiv.eski, **urun.TUR}[ad][0]


def icec(ad, konum, olcek=.058, aci=0):
    """Bardakta içecek (icecek.py): kur() sahneyi sıfırladığı için ışığı ve kamerası atılarak ayrı dosyadan alınır."""
    p = os.path.join(tempfile.gettempdir(), f'kart-icecek-{ad}.blend')
    if not os.path.exists(p):
        import subprocess
        subprocess.run([sys.executable, '-c', f"import sys; sys.path.insert(0, {os.path.dirname(icecek.__file__)!r}); import bpy, icecek; icecek.kur({ad!r}, 64, 1)\nfor o in list(bpy.data.objects):\n    if o.type in ('LIGHT', 'CAMERA'): bpy.data.objects.remove(o)\nbpy.ops.wm.save_as_mainfile(filepath={p!r})"], check=True, stdout=subprocess.DEVNULL)
    def f():
        with bpy.data.libraries.load(p) as (a, b): b.objects = a.objects
        for o in b.objects:
            if o: bpy.context.collection.objects.link(o)
    return al(f, konum, olcek, aci)


# ---------------------------------------------------------------- gereçler
def mal(*a, **k):
    """urun.mal, metre ölçüsünde: kabartma derinliği yemek biriminden (≈ 6 cm) metreye indirilir."""
    m = urun.mal(*a, **k)
    for n in m.node_tree.nodes:
        if n.type == 'BUMP': n.inputs['Distance'].default_value *= .05
    return m


def duz(ad, renk, *a, **k): return uret.duz(ad, renk.lstrip('#'), *a, **k)
def m_(renk, puruz=.5, **k): return mal('m', hx(renk), puruz=puruz, **k)
def seramik(renk='#F4EFE6', **k): return mal('seramik', hx(renk), puruz=.28, cila=.5, ss=.1, sso=.002, **k)
def ahsap(renk='C99A66', o=(14, 1.2, 14), puruz=.42): return duz('ahsap', renk, puruz, o)
def metal(renk='#D9DCE0', puruz=.22): return mal('metal', hx(renk), puruz=puruz, metal=1)
def cam(renk=(1, 1, 1, 1), puruz=0.0): return icecek.cam('cam', renk, 1.45, puruz)
def kumas(renk, renk2=None, o=60, guc=.5): return mal('kumas', hx(renk), hx(renk2) if renk2 else None, 5, puruz=.95, tuy=.3, kab=[('gurultu', o, guc)])
def parlayan(renk, guc=1.0):
    m = bpy.data.materials.new('isik'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = (*hx(renk), 1); b.inputs['Emission Strength'].default_value = guc; return m


def tabak(konum=(0, 0, 0), r=.13, renk='#F6F2EA', kenar=None):
    p = [(0, .004), (r * .58, .004), (r * .66, .006), (r * .80, .014), (r * .97, .021), (r, .0235), (r * .985, .026), (r * .80, .019), (r * .64, .0105), (r * .58, .009), (0, .009)]
    o = donel('tabak', p, seramik(renk), 160); o.location = konum
    if kenar: q = donel('kenar', [(r * .955, .0212), (r * 1.004, .0236), (r * .985, .0268), (r * .955, .0245)], seramik(kenar), 160); q.location = konum
    return o


def kase(konum=(0, 0, 0), r=.07, h=.055, renk='#F4EFE6', ic=None, dolu=None, seviye=.78):
    """Kâse; dolu: iç malzeme (yoğurt, çorba...) düz yüzeyle."""
    d = []
    for i in range(15): t = i / 14; d.append((r * (.42 + .58 * sin(t * pi / 2) ** .9), h * (1 - cos(t * pi / 2)) ** .8))
    p = [(0, .001), (r * .40, .001)] + d + [(r * .985, h + .0015)] + [(max(0, x - .0045), z + .004) for x, z in reversed(d)] + [(0, .006)]
    o = donel('kase', p, seramik(renk), 128); o.location = konum
    if dolu:
        z = h * seviye; rr = float(np.interp(z, [a[1] for a in d], [a[0] for a in d])) - .004
        q = levha('dolu', dis_daire(rr, 128), .006, .0025, lambda x, y: .0018 * noise.noise(V((x * 40, y * 40, 1))), m=dolu, nr=40, kenar_k=0); q.location = (konum[0], konum[1], konum[2] + z - .006)
    return o


def catal(konum, aci=0, tur='catal', renk=None, boy=.19):
    m = renk or metal(); L = []
    L.append(tup('sap', [(0, -boy * .5 + boy * .68 * t, .003 + .004 * sin(t * pi)) for t in np.linspace(0, 1, 24)], lambda t: .0042 * (1 - .35 * t) + .002 * (t < .12), m, 14, 4, bicim=lambda f, t: 1 - .5 * abs(sin(f))))
    y0 = boy * .18
    if tur == 'catal':
        L.append(levha('kok', dis_dik(.024, .034, .010, 90), .0022, .001, m=m, nr=16, yan=2, kenar_k=0)); L[-1].location = (0, y0 + .012, .003)
        for i in range(4): L.append(tup('dis', [(-.0093 + i * .0062, y0 + .024 + .042 * t, .004 + .004 * t * t) for t in np.linspace(0, 1, 10)], lambda t: .0019 * (1 - .55 * t), m, 10, 3))
    elif tur == 'bicak': L.append(levha('agiz', [(x * (1 if x > 0 else .75), y) for x, y in dis_dik(.017, .11, .0082, 140)], .0016, .0007, m=m, nr=14, yan=2, kenar_k=0)); L[-1].location = (0, y0 + .045, .003)
    else:
        o = kure(1, (0, 0, 0), (.021, .031, .0075), m, 32); kes_ust(o); o.data.transform(Matrix.Diagonal((1, 1, -1, 1)) if 0 else Matrix()); L.append(o); o.location = (0, y0 + .026, .009); s = o.modifiers.new('k', 'SOLIDIFY'); s.thickness = .0013
    return grup(L, konum, aci)


def kes_ust(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > .0004], context='VERTS'); bm.to_mesh(o.data); bm.free()


def bez(en, boy, konum=(0, 0, 0), aci=0, renk='#E9E2D3', renk2=None, serit=None, kirisik=.004):
    """Peçete, örtü: hafif kıvrımlı kumaş; serit: kenar çizgisi rengi."""
    n = 90; s = rnd.uniform(0, 50); KO, F = [], []
    for i in range(n):
        for j in range(n):
            x, y = (i / (n - 1) - .5) * en, (j / (n - 1) - .5) * boy; KO.append((x + .004 * noise.noise(V((y * 14, s, 0))), y + .004 * noise.noise(V((x * 14, s, 3))), .0025 + kirisik * max(0, noise.noise(V((x * 11, y * 11, s))) + .25)))
    for i in range(n - 1):
        for j in range(n - 1): F.append((i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j))
    o = orgu('bez', KO, F, kumas(renk, renk2, 500, .25)); q = o.modifiers.new('k', 'SOLIDIFY'); q.thickness = .0018
    if serit:
        o.data.materials.append(kumas(serit, None, 500, .25))
        for p in o.data.polygons:
            y = p.center.y / boy
            if .36 < abs(y) < .395 or .415 < abs(y) < .43: p.material_index = 1
    o.location = konum; o.rotation_euler.z = rad(aci); return o


def saksi(konum=(0, 0, 0), olcek=1.0, renk='#D98E6A', yap='#4F8A5C', tohum=2, n=26, boy=.30):
    """Yapraklı saksı bitkisi."""
    R = np.random.default_rng(tohum); s = donel('saksi', [(0, 0), (.055, 0), (.062, .004), (.080, .105), (.083, .112), (.080, .115), (.074, .112), (.070, .095), (0, .092)], m_(renk, .7, kab=[('gurultu', 90, .15)])); L = [s]
    ym = mal('yap', hx(yap), hx('#2F6B45'), 3, puruz=.38, ss=.25, ssr=(.4, 1, .3), sso=.004, rast=(.02, .12, .18), cila=.2)
    for i in range(n):
        a = R.uniform(0, 2 * pi); e = R.uniform(.15, 1.05); q = R.uniform(.55, 1) * boy; u = V((cos(a) * sin(e), sin(a) * sin(e), cos(e))); yol = [V((0, 0, .09)) + u * q * t + V((0, 0, -.32 * q * t * t * sin(e))) for t in np.linspace(0, 1, 12)]; L.append(tup('sap', [tuple(p) for p in yol], .0018, ym, 8, 2))
        bas = yol[-1]; yon = (yol[-1] - yol[-3]).normalized(); yan = yon.cross(V((0, 0, 1))).normalized(); nrm = yan.cross(yon); LL = R.uniform(.75, 1.2) * boy * .38; W = LL * .30; KO, F = [], []
        for k in range(13):
            t = k / 12; w = W * sin(pi * t ** .75) ** .8 if 0 < t < 1 else 0
            for q2 in (-1, 0, 1): KO.append(tuple(bas + yon * LL * t + yan * w * q2 + nrm * (.18 * w * abs(q2) - .28 * LL * t * t)))
        for k in range(12):
            for q2 in range(2): F.append((k * 3 + q2, k * 3 + q2 + 1, k * 3 + q2 + 4, k * 3 + q2 + 3))
        L.append(orgu('yp', KO, F, ym))
    return grup(L, konum, 0, olcek)


def telefon(konum=(0, 0, 0), egim=0, aci=0, renk='#20242E', ekran='#0F1424', boy=.155, isik=.0):
    """Dik telefon; ekranı düz koyu: arayüz yazısı uygulamada üstüne konur. Ekran yüzü -y'ye bakar."""
    en = boy * .485; g = levha('govde', dis_dik(en, boy, en * .15, 360), .008, .0022, m=mal('g', hx(renk), puruz=.3, metal=.6), nr=24, yan=3, kenar_k=0); e = levha('ekran', dis_dik(en - .005, boy - .005, en * .125, 360), .0006, .0002, m=parlayan(ekran, 1.0) if isik else mal('e', hx(ekran), puruz=.08, cila=1), nr=16, yan=1, kenar_k=0); e.location.z = .0079
    for o in (g, e): o.data.transform(Matrix.Rotation(pi / 2, 4, 'X') @ Matrix.Translation(o.location)); o.location = (0, 0, 0)
    q = grup([g, e]); q.location = konum; q.rotation_euler = (rad(-egim), 0, rad(aci)); return q


def mezura(yol, en=.018, renk='#FFC857', cizgi=True):
    """Terzi mezurası: yol boyunca dik duran şerit (yol: noktalar, z şeridin orta yüksekliği)."""
    KO, F = [], []; P = [V(p) for p in yol]
    for p in P: KO += [tuple(p - V((0, 0, en / 2))), tuple(p + V((0, 0, en / 2)))]
    for i in range(len(P) - 1): F.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    o = orgu('mezura', KO, F, mal('mez', hx(renk), puruz=.55)); s = o.modifiers.new('k', 'SOLIDIFY'); s.thickness = .0008
    if cizgi:
        uz = np.cumsum([0] + [(b - a).length for a, b in zip(P, P[1:])]); km = mal('cz', hx('#2A2233'), puruz=.6)
        for k in range(int(uz[-1] / .005)):
            d = k * .005; i = int(np.searchsorted(uz, d, 'right')) - 1; i = min(i, len(P) - 2); t = (d - uz[i]) / max(1e-6, uz[i + 1] - uz[i]); p = P[i].lerp(P[i + 1], t); yn = (P[i + 1] - P[i]).normalized(); nr = V((yn.y, -yn.x, 0)); h = en * (.62 if k % 10 == 0 else .45 if k % 5 == 0 else .28)
            for sg in (1, -1):
                b = p + nr * .00065 * sg + V((0, 0, en / 2 - h / 2)); w = yn * .0003; orgu('c', [tuple(b - w - V((0, 0, h / 2))), tuple(b + w - V((0, 0, h / 2))), tuple(b + w + V((0, 0, h / 2))), tuple(b - w + V((0, 0, h / 2)))], [(0, 1, 2, 3)], km)
    return o


# ---------------------------------------------------------------- mekân
def studyo(duvar='#3B6E68', masa='ahsap', masa_renk=None, arka=.75, pencere=True, isi=1.0):
    """Masa üstü çekim: önde masa, arkada renkli sıva duvar, duvara düşen pencere ışığı."""
    if masa == 'ahsap': mm = duz('masa', masa_renk or 'C39262', .45, (1.2, 14, 14))
    elif masa == 'tas': mm = mal('tas', hx(masa_renk or '#E9E4DA'), hx('#CFC8BA'), 14, gecis=(.45, .75), puruz=.3, cila=.3)
    else: mm = kumas(masa_renk or '#E8DFCE', None, 900, .3)
    kutu((0, 0, -.02), (3.2, 2 * arka, .04), mm, .003); d = kutu((0, arka + .06, 1.0), (5, .1, 3.4), mal('duvar', hx(duvar), puruz=.92, kab=[('gurultu', 9, .25), ('gurultu', 60, .08)]), 0); d.name = 'duvar'
    ISIK['pencere'] = pencere; ISIK['guc'] = isi


def oda(duvar='#C9D6CE', zemin='C9A57C', arka=1.6, sol=None, supurgelik='F6F4EF', isi=1.0, pencere=True):
    """İnsan boyu sahne: parke, renkli duvar, süpürgelik."""
    zem = duz('z', zemin, .4, (14, 1.2, 14)); du = mal('duvar', hx(duvar), puruz=.92, kab=[('gurultu', 2, .1)])
    for i in range(-16, 17): kutu((i * .19, 0, -.01), (.186, 9, .02), zem, .002)
    kutu((0, arka + .05, 1.6), (9, .1, 3.4), du, 0); kutu((0, arka - .008, .055), (9, .018, .11), duz('sp', supurgelik, .5), .003)
    if sol is not None: kutu((sol - .05, 0, 1.6), (.1, 9, 3.4), du, 0); kutu((sol + .008, 0, .055), (.018, 9, .11), duz('sp', supurgelik, .5), .003)
    ISIK['pencere'] = pencere; ISIK['guc'] = isi


ISIK = {}
ISARET = {}


def isaret(**k):
    """Kartın üstüne yazı konacak noktalar: ad=(x, y, z) → resimde 0..1 (soldan, yukarıdan); js/kartSahne.js'e yazılır."""
    ISARET.update(k)


def lamba(yer, hedef, guc, boy, renk=(1, 1, 1), tur='AREA'):
    d = bpy.data.lights.new('l', tur); d.energy = guc; d.color = renk
    if tur == 'AREA': d.shape = 'RECTANGLE'; d.size, d.size_y = boy if isinstance(boy, tuple) else (boy, boy)
    elif tur == 'SPOT': d.spot_size = rad(boy); d.shadow_soft_size = .02; d.spot_blend = .1
    o = bpy.data.objects.new('l', d); bpy.context.collection.objects.link(o); o.location = yer; o.rotation_euler = (V(hedef) - V(yer)).to_track_quat('-Z', 'Y').to_euler(); return o


def isiklar(hedef, R, duvar_y, gece=False):
    """Sol önden yumuşak ana ışık, sağdan serin dolgu, arkadan kenar ışığı; duvara çerçeveli pencere ışığı."""
    h = V(hedef); g = ISIK.get('guc', 1.0) * R * R
    if gece: lamba(h + V((-1.6, -1.2, 2.2)) * R, h, 34 * g, 1.6 * R, (.62, .74, 1)); lamba(h + V((2, .6, 1.4)) * R, h, 26 * g, .8 * R, (1, .74, .46))
    else:
        lamba(h + V((-2.1, -1.5, 2.3)) * R, h, 100 * g, 1.3 * R, (1, .95, .88)); lamba(h + V((2.4, -1.4, 1.3)) * R, h, 26 * g, 2.2 * R, (.86, .93, 1)); a = lamba(h + V((.9, 1.6, 2.1)) * R, h, 46 * g, (1.8 * R, .7 * R), (1, .93, .84)); a.visible_camera = False
        if ISIK.get('pencere') and duvar_y is not None:
            gun = lamba((h.x - 2.6 * R, duvar_y - 2.1 * R, h.z + 1.9 * R), (h.x + .15 * R, duvar_y, h.z + .42 * R), 900 * g, 40, (1, .86, .66), 'SPOT'); p = gun.location; yn = (V((h.x + .15 * R, duvar_y, h.z + .42 * R)) - p); u = yn.normalized(); o = p + yn * .42; s = yn.length * .42
            sg = u.cross(V((0, 0, 1))).normalized(); us = sg.cross(u); km = m_('#101010', 1)
            def cubuk(a, b, w): c = o + sg * a + us * b; q = kutu((0, 0, 0), w, km, 0); q.matrix_world = Matrix.Translation(c) @ Matrix((sg, us, -u)).transposed().to_4x4(); q.visible_camera = False; q.visible_glossy = False
            W, H = .20 * s, .26 * s
            for a in (-W, 0, W): cubuk(a, 0, (.022 * s, 2 * H, .002))
            for b in (-H, -.09 * s, .08 * s, H): cubuk(0, b, (2 * W, .022 * s, .002))
            for a, b, w in ((-W - .5 * s, 0, (s, 2 * s, .002)), (W + .5 * s, 0, (s, 2 * s, .002)), (0, H + .5 * s, (3 * s, s, .002)), (0, -H - .5 * s, (3 * s, s, .002))): cubuk(a, b, w)
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background'] if 'Background' in w.node_tree.nodes else w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.10, .14, .26, 1) if gece else (1, .97, .93, 1); bg.inputs[1].default_value = .35 if gece else .42


def kamera(hedef, uzak, az=0, yuk=18, lens=60, dof=4.0, kay=(0, 0), isik_r=None, duvar_y=None, gece=False, isikli=True):
    """az: 0 tam önden (-y), + sağdan; yuk: derece yukarıdan. isik_r: ışık düzeninin ölçeği (varsayılan uzaklığa göre)."""
    s = bpy.context.scene; h = V(hedef); e, a = rad(yuk), rad(az); c = bpy.data.cameras.new('k'); o = bpy.data.objects.new('k', c); bpy.context.collection.objects.link(o); s.camera = o
    o.location = h + V((sin(a) * cos(e), -cos(a) * cos(e), sin(e))) * uzak; o.rotation_euler = (h - o.location).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.shift_x, c.shift_y = kay; c.clip_start = .01
    c.dof.use_dof = bool(dof); c.dof.focus_distance = uzak; c.dof.aperture_fstop = dof or 8
    if duvar_y is None:
        d = bpy.data.objects.get('duvar'); duvar_y = d.location.y - .05 if d else None
    if isikli: isiklar(hedef, isik_r or max(.35, uzak * .55), duvar_y, gece)
    return o


# ---------------------------------------------------------------- insan
def insan(cins, poz, konum=(0, 0, 0), aci=0, dirgen=None):
    """Antrenör karakteri; poz: uret.Insan.poz sözlüğü ya da işlev (ins → sözlük)."""
    o0 = {o.name for o in bpy.data.objects}; uret.GORUNUM = 'temiz'; i = uret.Insan(cins); i.poz(poz(i) if callable(poz) else poz); uret.malzeme(i, {}); e = grup([o for o in _yeni(o0) if o.parent is None], konum, aci); return i, e


def dur(i, kol=None, govde=(0, 0, 0, 0, 0, 0), x=.0, **k):
    """Ayakta doğal duruş."""
    y0 = i.h[uret.B + 'L Foot'].y; v = {'yon': (3, 12), 'yan': (.17, .10)}
    return {'kalca': (y0 - .02, i.kalca0.z - .006), 'govde': list(govde), 'ayak': {y: {'y': y0, 'x': x} for y in 'LR'}, 'kol': {y: (kol or {}).get(y, v) for y in 'LR'}, **k}


def otur(i, h=.45, kol=None, one=0.0, govde=(6, 4, 2, 0, 0, 2), **k):
    """Sandalyede oturuş; h oturak yüksekliği. Kalça y = 0."""
    return {'kalca': (0, h + .085), 'govde': list(govde), 'ayak': {y: {'y': -(i.L1 * .98) + one, 'x': .03} for y in 'LR'}, 'kol': {y: (kol or {}).get(y, {'yon': (20, 78), 'yan': (.12, -.02)}) for y in 'LR'}, **k}


# ---------------------------------------------------------------- çekim
def noktalar():
    from bpy_extras.object_utils import world_to_camera_view as w
    s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = EN, BOY; bpy.context.view_layer.update(); r = {}
    for k, p in ISARET.items(): q = w(s, s.camera, V(p)); r[k] = [round(q.x, 3), round(1 - q.y, 3)]
    return r


def cam_gecir():
    """Cam ve sıvı gölge ile dolaylı ışığı geçirir: kavanozun, bardağın içi karanlık kalmaz (kostik kapalı)."""
    for m in bpy.data.materials:
        if not m.node_tree: continue
        N, L = m.node_tree.nodes, m.node_tree.links
        cam_mi = any(n.type == 'BSDF_GLASS' for n in N) or any(n.type == 'BSDF_PRINCIPLED' and not n.inputs['Transmission Weight'].is_linked and n.inputs['Transmission Weight'].default_value > .4 for n in N)
        out = next((n for n in N if n.type == 'OUTPUT_MATERIAL'), None)
        if not cam_mi or not out or not out.inputs['Surface'].links: continue
        k = out.inputs['Surface'].links[0].from_socket; lp = N.new('ShaderNodeLightPath'); mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; L.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); L.new(lp.outputs['Is Diffuse Ray'], mx.inputs[1])
        t = N.new('ShaderNodeBsdfTransparent'); g = next((n for n in N if n.type == 'BSDF_GLASS'), None); c = tuple(g.inputs['Color'].default_value) if g and not g.inputs['Color'].is_linked else (1, 1, 1, 1); t.inputs[0].default_value = c; x = N.new('ShaderNodeMixShader'); L.new(mx.outputs[0], x.inputs[0]); L.new(k, x.inputs[1]); L.new(t.outputs[0], x.inputs[2]); L.new(x.outputs[0], out.inputs['Surface'])


def cek(yol, en=EN, boy=BOY, ornek=48):
    cam_gecir(); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = ornek; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 10; c.transmission_bounces = 10; c.transparent_max_bounces = 24; c.sample_clamp_indirect = 4; c.caustics_reflective = False; c.caustics_refractive = False; c.seed = 3
    s.render.resolution_x, s.render.resolution_y = en, boy; s.render.resolution_percentage = 100; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = ISIK.get('poz', .55)
    s.render.filepath = yol; bpy.ops.render.render(write_still=True)


def paketle(png, yol, sinir=62 * 1024):
    from PIL import Image, ImageEnhance, ImageFilter
    im = ImageEnhance.Color(Image.open(png).convert('RGB')).enhance(1.0); im = im.resize((EN, BOY), Image.LANCZOS) if im.size != (EN, BOY) else im; im = im.filter(ImageFilter.UnsharpMask(1.0, 35, 2))
    for q in (80, 76, 72, 68, 64, 60, 55, 50):
        b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
        if b.tell() <= sinir: break
    open(yol, 'wb').write(b.getvalue()); return b.tell() // 1024, q


def main():
    a = sys.argv[1:]; ar = lambda ad, v: type(v)(a[a.index(ad) + 1]) if ad in a else v
    cikti = ar('--cikti', os.path.join(K, '..', '..', 'img', 'kart')); olc = ar('--olcek', 1.0); orn = ar('--ornek', 48); p, P = map(int, ar('--parca', '0/1').split('/')); os.makedirs(cikti, exist_ok=True)
    sec = [x for i, x in enumerate(a) if not x.startswith('--') and (i == 0 or not a[i - 1].startswith('--'))]; is_ = []
    for ad, (f, k) in SAHNE.items():
        for c in ('ke' if k.get('kisi') else ' '):
            t = ad + ('-' + c if c != ' ' else '')
            if not sec or ad in sec or t in sec: is_.append((t, f, c, k))
    for n, (t, f, c, k) in enumerate(is_):
        if n % P != p: continue
        t0 = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); ISIK.clear(); ISARET.clear(); rnd.seed(t)
        try: f(c) if c != ' ' else f()
        except Exception:
            import traceback; traceback.print_exc(); print('HATA', t, flush=True); continue
        png = os.path.join(tempfile.gettempdir(), f'kart-{t}-{os.getpid()}.png'); t1 = time.time()
        if ISARET: import json; os.makedirs(os.path.join(K, 'nokta'), exist_ok=True); json.dump(noktalar(), open(os.path.join(K, 'nokta', t + '.json'), 'w'))
        if '--nokta' in a: continue  # yalnız işaretli yerler; çekim yok
        cek(png, round(EN * olc), round(BOY * olc), orn); print(t, *paketle(png, os.path.join(cikti, t + '.webp')), 'KB q', f'kurma {t1 - t0:.0f} çekim {time.time() - t1:.0f} sn', flush=True); os.remove(png)
