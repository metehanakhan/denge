"""Kot kalıpları ve giysi ölçüleri: python3 tools/giyim/ek.py <ad> [<ad> ...] [--ornek 48] [--boy 1] [--cikti klasör]
  kot-e-slim            belden aşağı kot kalıbı (js/pantolonKalip.js kimlikleri), kadın ve erkek
  olcu-e-omuzGenisligi  sırttan omuz ucundan omuz ucuna düz mezura (olcu-e-kolBoyu, olcu-e-disBacak)
Çıktı: <cikti>/<ad>.png (şeffaf); --paketle: img/giyim/<ad>.webp."""
import importlib.util
import math
import os
import sys
import time

KOK = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, KOK)
CIKTI = os.path.join(KOK, 'cikti', 'ek')
# uy, bol: uyluk payı; diz, paca: yarıçap (boy oranı)
# renk: koyu ve açık ton; küçük kart resminde kalıplar ilk bakışta ayrılsın diye her kalıbın yıkaması ayrı
KOT = {
    'skinny': dict(ust=.116, bol=.0, uy=.0, diz=.020, paca=.016, renk=('#0D1220', '#2A3550')),
    'slim': dict(ust=.118, bol=.008, uy=.05, diz=.039, paca=.031, renk=('#1B2D50', '#5E82B4')),
    'slim-tapered': dict(ust=.118, bol=.018, uy=.22, diz=.048, paca=.027, renk=('#34527E', '#8FB2DC')),
    'regular': dict(ust=.118, bol=.014, uy=.16, diz=.051, paca=.047, renk=('#1F3A6B', '#6C93C8')),
    'athletic': dict(ust=.120, bol=.024, uy=.34, diz=.058, paca=.038, renk=('#27364F', '#7389A8')),
    'relaxed': dict(ust=.118, bol=.024, uy=.32, diz=.064, paca=.058, renk=('#4A6C9B', '#A9C6E6')),
    'baggy': dict(ust=.116, bol=.030, uy=.40, diz=.072, paca=.067, renk=('#2A4A7C', '#7FA3D0')),
}
OLCU = ('omuzGenisligi', 'kolBoyu', 'disBacak')


def liste():
    return [f'kot-{c}-{k}' for c in 'ek' for k in KOT] + [f'olcu-{c}-{k}' for c in 'ek' for k in OLCU]


def duz_mezura(G, P, N, en, uclar=True):
    """Açık uçlu mezura: P yol, N yüzey dışı yön; üstünde cm çizgileri, iki uçta mercan işaret."""
    import bpy
    import numpy as np
    n = len(P)
    T = [(P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized() for i in range(n)]
    D = [T[i].cross(N[i]).normalized() for i in range(n)]
    G.acik_bant('mezura', [P[i] - D[i] * en / 2 for i in range(n)], D, N, [en] * n, .0014, G.duz('mez', '#FFC64B', .42, 0, .2))
    uz = [0]
    for i in range(n - 1):
        uz.append(uz[-1] + (P[i + 1] - P[i]).length)
    KO, F = [], []
    for k in range(1, int(uz[-1] * 100)):
        i = min(n - 2, int(np.searchsorted(uz, k / 100, 'right')) - 1)
        s = (k / 100 - uz[i]) / (uz[i + 1] - uz[i])
        p, d, w = P[i].lerp(P[i + 1], s), D[i].lerp(D[i + 1], s).normalized(), N[i].lerp(N[i + 1], s).normalized()
        t = T[i] * .0006
        a, z = p - d * en * .5 + w * .0026, p + d * en * (.18 if k % 5 == 0 else -.12) + w * .0034
        j = len(KO)
        KO += [tuple(a - t), tuple(a + t), tuple(z + t), tuple(z - t)]
        F.append((j, j + 1, j + 2, j + 3))
    G._nesne('cizgi', KO, F, G.duz('cz', '#3A2A10', .7))
    if uclar:
        m = G.duz('uc', '#FF7A59', .35, 0, .5)
        for i in (0, n - 1):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=en * .62, location=P[i] + N[i] * .004, segments=32, ring_count=16)
            o = bpy.context.active_object
            o.scale = (1, 1, 1)
            o.data.shade_smooth()
            o.data.materials.append(m)


def _agac(nesneler):
    import bpy
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get()
    return [BVHTree.FromObject(o.evaluated_get(dg), dg) for o in nesneler]


def _dus(agaclar, p, yon, uzak=.35):
    """p'nin dışından içeri: en dıştaki yüzey noktası."""
    en, sonuc = 9, None
    for a in agaclar:
        q, _n, _i, u = a.ray_cast(p + yon * uzak, -yon, uzak * 1.6)
        if q is not None and u < en:
            en, sonuc = u, q
    return sonuc


def _yumusat(L, kez=6, uc=True):
    for _ in range(kez):
        L = [L[i] if i in (0, len(L) - 1) and uc else (L[max(0, i - 1)] + L[i] * 2 + L[min(len(L) - 1, i + 1)]) / 4 for i in range(len(L))]
    return L


def cevir(aci):
    """Işık yerinde kalır, model döner (sırttan çekimde ten ve mezura solmaz)."""
    import bpy
    s = bpy.context.scene
    t = bpy.data.objects.new('tabla', None)
    s.collection.objects.link(t)
    bpy.context.view_layer.update()
    for o in list(s.collection.objects):
        if o.type not in ('LIGHT', 'CAMERA') and o != t and o.parent is None:
            o.parent = t
    t.rotation_euler = (0, 0, math.radians(aci))


def yap(ad, ornek=48, kat=1.0, cikti=CIKTI):
    import bpy
    import numpy as np
    from mathutils import Vector as V
    import giysi as G
    import manken as M
    sp = importlib.util.spec_from_file_location('giyim_uret', os.path.join(KOK, 'uret.py'))
    U = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(U)
    tur, cins, ne = ad.split('-', 2)
    en, boy = (640, 860) if tur == 'kot' else (760, 760) if ne != 'disBacak' else (640, 860)
    G.sahne(ornek, int(en * kat), int(boy * kat))
    poz = dict(kol=40, dirsek=10) if tur == 'kot' else dict(elpay=5.5, dirsek=28) if ne == 'omuzGenisligi' else dict(kol=24, dirsek=-14, onkol=0) if ne == 'kolBoyu' else dict(kol=28, geri=34, onkol=0)
    b = M.kur(cins, 3, **poz)
    gv = G.govde_nesne(b, G.ten(b))
    G.ayrinti_sil(b, gv, gogus=cins == 'k')
    if cins == 'k':
        G.gogus_yumusat(b, gv)
    G.sac(b, gv)
    H, kz = b['H'] / 100, b['kasik'] / 100
    J = lambda k, i=0: V(G.bl(np.array(b['kemik'][k][i])))
    kot = lambda: G.kumas('kot', '#1B2D50', 'denim', '#5E82B4')
    ip, mt = (lambda: G.duz('ip', '#D9963F', .7)), (lambda: G.duz('mt', '#C98A4B', .3, 1))
    if tur == 'kot':
        G.ayakkabi(b, gv, 'spor')
        k = dict(KOT[ne])
        renk = k.pop('renk')
        G.PANTOLON['kalip'] = dict(k, yat=.006, ust=k['ust'] - (.013 if cins == 'e' else 0))
        G.pantolon(b, gv, G.kumas('kot', renk[0], 'denim', renk[1]), 'kalip', ip(), mt())
        U.ustluk(G, b, gv, H, cins)
        G.kamera((0, 0, .305 * H), .665 * H, -22, 4)
    elif ne == 'disBacak':
        G.ayakkabi(b, gv, 'spor')
        pan, bant, (_P, _N, e, ust) = G.pantolon(b, gv, kot(), 'jean', ip(), mt())
        U.ustluk(G, b, gv, H, cins)
        A = _agac([pan, bant])
        kal, bil = J('upperleg01.L'), J('foot.L')
        P = []
        for k in range(41):
            z = ust + e * .8 - (ust + e * .8 - .004) * k / 40
            c = V((kal.x, bant and sum(p.y for p in _P) / len(_P) if z > kz else kal.y, z))
            s = max(0, min(1, (kz + .10 * H - z) / (.10 * H)))
            y0 = sum(p.y for p in _P) / len(_P)
            q = _dus(A, V((kal.x, y0 * (1 - s) + (kal.y * .5 + bil.y * .5) * s, z)), V((1, 0, 0)))
            P.append(V((q.x if q else bil.x + .05, y0 * (1 - s) + (kal.y * .5 + bil.y * .5) * s, z)))
        # Gergin şerit: dış kabuk (kalçadan yere düz iner, ayakkabının dışından geçer)
        x_yer = max(max((o.matrix_world @ v.co).x for v in o.data.vertices) for o in bpy.data.objects if o.name.startswith('ayakkabi') or o.name.startswith('taban')) if any(o.name.startswith(('ayakkabi', 'taban')) for o in bpy.data.objects) else bil.x + .05
        P[-1].x = max(P[-1].x, x_yer) + .002
        for _ in range(200):
            for i in range(1, 40):
                P[i].x = max(P[i].x, (P[i - 1].x + P[i + 1].x) / 2)
        P = _yumusat([p + V((.006, 0, 0)) for p in P], 4)
        duz_mezura(G, P, [V((1, 0, 0))] * 41, .026)
        G.kamera((0, 0, .305 * H), .665 * H, 62, 4)
    elif ne == 'omuzGenisligi':
        U.sort(G, b, gv, H, kz, cins)
        A = _agac([gv])
        sol, sag = J('upperarm01.L'), J('upperarm01.R')
        P = []
        for k in range(41):
            t = k / 40
            c = sol.lerp(sag, t)
            z = c.z + .004 * H + .012 * H * (1 - (2 * t - 1) ** 2)
            yon = V((0, 1, .25)).normalized()
            q = _dus(A, V((c.x * 1.13, c.y, z)), yon)
            P.append(q)
        P = [p for p in P if p]
        P = _yumusat(P, 12)
        N = _yumusat([V((0, 1, .30)).normalized()] * len(P), 1)
        P = [p + n * .003 for p, n in zip(P, N)]
        duz_mezura(G, P, N, .022)
        cevir(180)
        G.kamera((0, 0, .775 * H), .52 * H, 0, 8)
    else:
        U.sort(G, b, gv, H, kz, cins)
        A = _agac([gv])
        om, di, bi = J('upperarm01.L'), J('lowerarm01.L'), J('wrist.L')
        ek = [om.lerp(di, k / 22) for k in range(23)] + [di.lerp(bi, k / 20) for k in range(1, 21)]
        P, N = [], []
        for k, c in enumerate(ek):
            t = (ek[min(len(ek) - 1, k + 2)] - ek[max(0, k - 2)]).normalized()
            y = V((1, .55, 0))
            y = (y - t * y.dot(t)).normalized()
            q = _dus(A, c, y, .14)
            if q:
                P.append(q)
                N.append(y)
        N = [n.normalized() for n in _yumusat(N, 10)]
        P = [p + n * .003 for p, n in zip(_yumusat(P, 6), N)]
        duz_mezura(G, P, N, .020)
        cevir(-118)
        G.kamera((-.05 * H, 0, .66 * H), .60 * H, 0, 4)
    os.makedirs(cikti, exist_ok=True)
    G.cek(os.path.join(cikti, ad + '.png'))


def paketle(cikti=CIKTI, adlar=None):
    from PIL import Image
    hedef = os.path.join(KOK, '..', '..', 'img', 'giyim')
    for ad in adlar or liste():
        y = os.path.join(cikti, ad + '.png')
        if not os.path.exists(y):
            continue
        im = Image.open(y).convert('RGBA')
        im = im.resize((round(im.width * .75), round(im.height * .75)), Image.LANCZOS)
        im.save(os.path.join(hedef, ad + '.webp'), quality=84, method=6, alpha_quality=85)


if __name__ == '__main__':
    a = sys.argv[1:]

    def al(k, v):
        if k in a:
            i = a.index(k)
            v = a[i + 1]
            del a[i:i + 2]
        return v
    ornek, kat, cikti = int(al('--ornek', 48)), float(al('--boy', 1)), al('--cikti', CIKTI)
    if a and a[0] == '--paketle':
        paketle(cikti)
        sys.exit()
    for ad in a or liste():
        t = time.time()
        yap(ad, ornek, kat, cikti)
        print('BITTI', ad, round(time.time() - t), 'sn', flush=True)
