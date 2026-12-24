"""Giyim görselleri: python3 tools/giyim/uret.py <ad> [<ad> ...] [--ornek 40] [--boy 1] [--cikti klasör]
ad örnekleri (hepsi: --liste):
  kalip-e7-normal          giyinik manken (dar | normal | rahat), bütün boy
  karin-e7-duz             yandan karın (duz | orta | siskin)
  gogus-e7-dar, kalca-k7-genis   önden şekil (dar | orta | genis)
  tur-e-gomlek             tür (gomlek | dis | pantolon | takim; kadında elbise)
  pbel-e7, icbacak-e7      pantolon beli ve iç bacak ölçümü
  esya-ust, esya-pantolon  yalnız giysi
Çıktı: tools/giyim/cikti/<ad>.png (şeffaf); paketle.py img/giyim/*.webp yapar."""
import math
import os
import re
import sys
import time

KOK = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, KOK)
CIKTI = os.path.join(KOK, 'cikti')
SEVIYE = (3, 7, 11)  # BKİ 24, 30, 36: ince, orta, dolgun
EN, BOY = 620, 1000


def liste():
    L = []
    for c in 'ek':
        for s in SEVIYE:
            L += [f'kalip-{c}{s}-{k}' for k in ('dar', 'normal', 'rahat')]
            L += [f'karin-{c}{s}-{k}' for k in ('duz', 'orta', 'siskin')]
            L += [f'{"gogus" if c == "e" else "kalca"}-{c}{s}-{k}' for k in ('dar', 'orta', 'genis')]
            L += [f'pbel-{c}{s}', f'icbacak-{c}{s}']
        L += [f'tur-{c}-{t}' for t in ('gomlek', 'dis', 'pantolon', 'takim') + (('elbise',) if c == 'k' else ())]
    return L + ['esya-ust', 'esya-pantolon']


def yap(ad, ornek=40, kat=1.0, cikti=CIKTI):
    import bpy
    import numpy as np
    from mathutils import Vector as V
    import giysi as G
    import manken as M
    G.sahne(ornek, int(EN * kat), int(BOY * kat))
    p = ad.split('-')
    tur = p[0]
    cins, sev = ('e', 5) if tur == 'esya' else (p[1][0], int(p[1][1:] or 3))
    sekil = {}
    if tur in ('karin', 'gogus', 'kalca'):
        sekil = {tur: {'duz': -1, 'dar': -1, 'orta': 0, 'siskin': .65 if cins == 'k' else 1, 'genis': 1}[p[2]]}  # kadında karın abartılmasın
    b = M.kur(cins, sev, **sekil, **({'kol': 28, 'geri': 34, 'onkol': 0} if tur == 'karin' else {'bacak': -2.0} if tur == 'icbacak' else {'elpay': 5.0, 'dirsek': -2.0} if tur in ('kalca', 'pbel') else {'elpay': 6.0} if tur == 'kalip' and p[2] == 'rahat' or tur == 'tur' and p[2] in ('gomlek', 'dis', 'takim') else {}))
    kil = G.ten(b)
    gv = G.govde_nesne(b, kil)
    if tur in ('kalip', 'tur', 'esya', 'pbel', 'icbacak') or cins == 'k':
        G.ayrinti_sil(b, gv, gogus=cins == 'k' or tur in ('kalip', 'tur', 'esya'))
    if cins == 'k':
        G.gogus_yumusat(b, gv)
    elif tur == 'karin' and p[2] != 'duz':
        G.karin_yuvarla(b, gv)
    if tur != 'esya':
        G.sac(b, gv)
        G.ayakkabi(b, gv, {'takim': 'deri', 'gomlek': 'deri', 'elbise': 'babet'}.get(p[2] if tur == 'tur' else '', 'spor'))
    H = b['H'] / 100
    kz = b['kasik'] / 100
    kot = lambda: G.kumas('kot', '#1B2D50', 'denim', '#5E82B4')
    ip = lambda: G.duz('ip', '#D9963F', .7)
    mt = lambda: G.duz('mt', '#C98A4B', .3, 1)
    tam = lambda aci=-14: G.kamera((0, 0, .5 * H), 1.07 * H, aci, 4)
    if tur == 'kalip':
        pan, *_ = G.pantolon(b, gv, kot(), 'jean')
        # Dolgun kadın gövdesinde kasık aşağıda: etek kalça üstünde biter, bol kalıp kumaşı kol altında dolanmaz
        ek = {'dar': dict(etek=.085), 'normal': dict(etek=.082), 'rahat': dict(etek=.045, ge=.08, su=.55, ko=.30, kb=.60)}[p[2]] if cins == 'k' and sev >= 11 else None
        o, h = G.tisort(b, gv, G.kumas('mercan', '#E8512F'), None, p[2], ek, **({'kare': 10} if cins == 'k' and p[2] == 'dar' else {}))
        G.yaka_bandi(h[0], G.kumas('riba', '#CB4522'))
        G.altina_sok(pan, o)
        tam()
    elif tur in ('karin', 'gogus', 'kalca'):
        sort(G, b, gv, H, kz, cins)
        z = {'karin': b['bolge']['karin']['merkez'][1] / 100, 'gogus': b['bolge']['gogus']['merkez'][1] / 100, 'kalca': b['bolge']['kalca']['merkez'][1] / 100}[tur]
        en = .020
        _o, KP, KN = G.mezura_halka([G.carpan(gv) and bpy.data.objects['kolsuz']], z, en, G.duz('mez', '#FF7A59', .42), yari=.45, eks=(0, -b['bolge'][tur]['merkez'][2] / 100))
        G.cizgiler(KP, KN, en, G.duz('cz', '#4A1D10', .7))
        tam(-78 if tur == 'karin' else 0)
    elif tur == 'pbel':
        pan, bant, (P, N, en, ust) = G.pantolon(b, gv, kot(), 'jean', ip(), mt())
        ustluk(G, b, gv, H, cins)
        e = .024
        _o, KP, KN = G.mezura_halka([bant, pan], ust + .036 * H / 1.7 * .5, e, G.duz('mez', '#FFC64B', .42), pay=.0065, yari=.34)
        G.cizgiler(KP, KN, e, G.duz('cz', '#3A2A10', .7))
        tam(-10)
    elif tur == 'icbacak':
        pan, *_ = G.pantolon(b, gv, kot(), 'jean', ip(), mt())
        ustluk(G, b, gv, H, cins)
        w = .011
        y0 = -.075
        KO = [(-w, y0, kz - .004), (w, y0, kz - .004), (w, y0, .002), (-w, y0, .002)]
        t = G._nesne('serit', KO, [(0, 3, 2, 1)], G.duz('mez', '#FFC64B', .42, 0, .25))
        t.modifiers.new('k', 'SOLIDIFY').thickness = .0015
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, y0 + .045, kz - .012))
        kt = bpy.context.active_object
        kt.scale = (.028, .15, .15)
        kt.location.z = kz - .080
        kt.data.materials.append(G.duz('kitap', '#E8512F', .6))
        kt.modifiers.new('b', 'BEVEL').width = .003
        y0 = -.082 - .035
        for q in t.data.vertices:
            q.co.y = y0
        cz = G.duz('cz', '#3A2A10', .7)
        KO, F = [], []
        for k in range(int((kz - .01) * 100)):
            z = .002 + k * .01
            u = w * (1.2 if k % 5 == 0 else .7)
            j = len(KO)
            KO += [(-w, y0 - .0022, z), (-w + u, y0 - .0022, z), (-w + u, y0 - .0022, z + .0014), (-w, y0 - .0022, z + .0014)]
            F.append((j, j + 1, j + 2, j + 3))
        G._nesne('cizgi', KO, F, cz)
        tam(0)
    elif tur == 'tur':
        TUR[p[2]](G, b, gv, H, kz, kot, ip, mt)
        tam()
    elif tur == 'esya':
        if p[1] == 'ust':
            o, h = G.tisort(b, gv, G.kumas('mercan', '#E8512F'), None, 'normal')
            G.yaka_bandi(h[0], G.kumas('riba', '#CB4522'))
            G.kamera((0, 0, .68 * H), .62 * H, 0, 4)
        else:
            G.pantolon(b, gv, kot(), 'jean', ip(), mt())
            G.kamera((0, 0, .30 * H), .68 * H, 0, 4)
        for o in bpy.data.objects:
            if o.name.startswith(('govde', 'goz', 'kas')):
                o.hide_render = True
    ust = [o for o in bpy.data.objects if o.name.startswith('tisort') and not o.hide_render]
    if ust and tur != 'esya':
        G.ortuleni_sil(gv, ust, kolpay=.012 if tur == 'kalip' and p[2] != 'dar' and cins == 'k' and sev >= 11 else .032)
    if tur == 'tur' and p[-1] in ('gomlek', 'dis', 'takim'):  # uzun kolun içindeki kol teni manşetten taşmasın
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(gv.data)
        kol = bm.verts.layers.float['kol']
        sil = []
        for t, y in (('L', 1), ('R', -1)):
            q, r = (V(G.bl(np.array(b['kemik'][k][0]))) for k in (f'lowerarm01.{t}', f'wrist.{t}'))
            d = (r - q).normalized()
            sil += [v for v in bm.verts if v[kol] > .4 and v.co.x * y > 0 and (v.co - q).dot(d) < (r - q).length * .86 - .012]
        bmesh.ops.delete(bm, geom=sil, context='VERTS')
        bm.to_mesh(gv.data)
        bm.free()
    if p[-1] == 'dis' and ust:  # dolgulu montun altında gövde teni hiç kalmaz
        import bmesh
        Z = [(ust[0].matrix_world @ v.co).z for v in ust[0].data.vertices]
        bm = bmesh.new()
        bm.from_mesh(gv.data)
        kol = bm.verts.layers.float['kol']
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v[kol] < .6 and min(Z) + .05 < v.co.z < max(Z) - .09], context='VERTS')
        bm.to_mesh(gv.data)
        bm.free()
    os.makedirs(cikti, exist_ok=True)
    G.cek(os.path.join(cikti, ad + '.png'))


def _leke(G, ad, b, gv, H, alt, ust, yan, renk='#2A3040'):
    """Tene oturan koyu şort ya da üstlük: gövdeden kesilen ince kabuk."""
    import bmesh
    bm = G.kabuk(gv)
    kol = bm.verts.layers.float['kol']
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v[kol] > .35 or v.co.z > ust + .03 or v.co.z < alt - .03], context='VERTS')
    G.kes(bm, (0, 0, ust), (0, 0, 1))
    G.kes(bm, (0, 0, alt), (0, 0, -1))
    if ad == 'ustluk':
        G.yumusat(bm, 34)
    bm.normal_update()
    for v in bm.verts:
        v.co += v.normal * (.0045 if ad == 'ustluk' else .0018)
    o = G._nesnele(bm, ad, G.kumas(ad, renk, 'orme'))
    G.bitir(o, .0016)
    if ad == 'ustluk':  # yumuşatılan üstlüğün altından ten çıkmasın
        bm = bmesh.new()
        bm.from_mesh(gv.data)
        kol = bm.verts.layers.float['kol']
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v[kol] < .30 and alt + .024 < v.co.z < ust - .022], context='VERTS')
        bm.to_mesh(gv.data)
        bm.free()
        gv.data.update()
    return o


def sort(G, b, gv, H, kz, cins):
    ust = b['bolge']['karin']['merkez'][1] / 100 - .055 * H
    _leke(G, 'sort', b, gv, H, kz - .055 * H, ust, 0)
    if cins == 'k':
        g = b['bolge']['gogus']['merkez'][1] / 100
        _leke(G, 'ustluk', b, gv, H, g - .062 * H, g + .026 * H, 0)


def ustluk(G, b, gv, H, cins):
    if cins == 'k':
        g = b['bolge']['gogus']['merkez'][1] / 100
        _leke(G, 'ustluk', b, gv, H, g - .062 * H, g + .026 * H, 0)


def _gomlek(G, b, gv, H, renk, pan, kalip='normal', etek=.012, **k):
    m = G.kumas('gomlek', renk, 'dokuma')
    o, h = G.tisort(b, gv, m, None, kalip, dict(uzun=.87, etek=etek, ko=.30, yaka=.55, egil=2.0, **k))
    G.altina_sok(pan, o)
    G.gomlek_yaka(h[0], m, H)
    zu = min(p.z for p, _ in h[0]) - .002
    za = min(v.co.z for v in o.data.vertices)
    G.on_serit(o, -.013, .013, za + .004, zu, m)
    G.dugmeler(o, 0, [zu - .035 - i * .078 for i in range(12) if zu - .035 - i * .078 > za + .05], .0052, G.duz('dg', '#F7F4EC', .3), pay=.0045)
    for x in h[-2:] if len(h) == 4 else []:
        pass
    kollar = [x for x in h[1:] if abs(sum(p.x for p, _ in x) / len(x)) > .1]
    for x in kollar:
        G.manset(x, m, .045)
    return o


def t_gomlek(G, b, gv, H, kz, kot, ip, mt):
    pan, *_ = G.pantolon(b, gv, kot(), 'jean')
    _gomlek(G, b, gv, H, '#C9D8F0', pan)


def t_pantolon(G, b, gv, H, kz, kot, ip, mt):
    pan, _bant, (_P, _N, en, ust) = G.pantolon(b, gv, G.kumas('chino', '#B89464', 'dokuma', '#CBAA7C'), 'chino', ip(), G.duz('dg', '#6B4A2A', .4))
    o, h = G.tisort(b, gv, G.kumas('krem', '#E9E3D6'), None, 'dar', dict(etek=.10, ge=.03, ko=.14, kb=.5, kucul=0))
    G.yaka_bandi(h[0], G.kumas('riba', '#D8D0C0'))
    # Tişört pantolonun içinde: kemerin altı kesilir, üstü kemere doğru içeri girer
    import bmesh
    z0 = ust - en * .5
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < z0 - .012], context='VERTS')
    ey = sum(v.co.y for v in bm.verts) / len(bm.verts)
    kol = bm.verts.layers.float.get('kol')
    for v in bm.verts:
        if v.co.z < z0 + .05 and not (kol and v[kol] > .3):
            t = min(1, (z0 + .05 - v.co.z) / .05)
            k = 1 - .10 * t * t
            v.co.x *= k
            v.co.y = ey + (v.co.y - ey) * k
    bm.to_mesh(o.data)
    bm.free()


def t_dis(G, b, gv, H, kz, kot, ip, mt):
    pan, *_ = G.pantolon(b, gv, kot(), 'jean')
    m = G.kumas('mont', '#1E7C74', 'dolgu')
    o, h = G.tisort(b, gv, m, None, 'normal', dict(uzun=.85, etek=.030, ge=.13, su=.7, ko=.62, yaka=1.6, egil=6), kare=14, bas=G.dolgu_bas())
    G.altina_sok(pan, o)
    n = len(h[0])
    from mathutils import Vector as V
    c = sum((p for p, _ in h[0]), V()) / n
    P = [p for p, _ in h[0]]
    for _ in range(8):
        P = [(P[i - 1] + P[i] * 2 + P[(i + 1) % n]) / 4 for i in range(n)]
    W = [V(((p - c).x, (p - c).y, 0)).normalized() for p in P]
    G.serit_halka('yaka', [p + w * .004 - V((0, 0, .008)) for p, w in zip(P, W)], W, .055, .014, m, [(V((0, 0, 1)) - w * .10).normalized() for w in W])
    zu = min(p.z for p in P) + .035
    za = min(v.co.z for v in o.data.vertices) + .006
    G.on_serit(o, -.011, .011, za, zu, G.duz('fr', '#12514C', .6), pay=.004)
    G.on_serit(o, -.0026, .0026, za, zu, G.duz('fm', '#D9DCE0', .25, 1), pay=.0062, k=2)
    alt = min(h[1:], key=lambda x: sum(p.z for p, _ in x) / len(x))
    r = G.kumas('rb', '#155F59', 'orme')
    for x in h[1:]:
        if x is not alt and abs(sum(p.x for p, _ in x) / len(x)) > .1:
            G.manset(x, r, .035, .004)


def t_takim(G, b, gv, H, kz, kot, ip, mt):
    import bmesh
    from mathutils import Vector as V
    renk = '#59647C'
    pan, *_ = G.pantolon(b, gv, G.kumas('tk', renk, 'dokuma', '#66728C'), 'kumas')
    ic = G.kumas('ic', '#F1EFEA', 'dokuma')
    g, hg = G.tisort(b, gv, ic, None, 'dar', dict(etek=.07, kucul=0, ge=.01, yaka=.55, kb=.3), kare=0)
    if b['cins'] == 'e':
        G.gomlek_yaka(hg[0], ic, H, boy=.036)
    else:
        G.yaka_bandi(hg[0], ic)
    m = G.kumas('ck', renk, 'dokuma', '#66728C')
    o, h = G.tisort(b, gv, m, None, 'normal', dict(uzun=.88, etek=-.004, ge=.055, su=.45, ko=.34, yaka=.9, egil=8), kare=14)
    za = min(v.co.z for v in o.data.vertices)
    omz = b['eklem'][b['iskelet']['bones']['upperarm01.L']['head']][1] / 100
    dz = kz + .115 * H  # tek düğme
    yu = omz + .030 * H

    def acik(z):
        if z >= dz:
            t = min(1, (z - dz) / (yu - dz))
            return .006 + (.062 * H / 1.7) * t ** .85
        t = (dz - z) / (dz - za)
        return .0008 + .0035 * t ** 2.2
    # Ön açıklık
    for q in list(o.modifiers):
        o.modifiers.remove(q)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    ey = sum(v.co.y for v in bm.verts) / len(bm.verts)
    for v in bm.verts:  # açıklık kenarına yakın köşeler kenara çekilir: düzgün çizgi
        if v.co.y < ey and abs(v.co.x) < .2:
            a = acik(v.co.z)
            if abs(abs(v.co.x) - a) < .0065:
                v.co.x = a if v.co.x > 0 else -a
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().y < ey and all(abs(v.co.x) <= acik(v.co.z) + 1e-5 for v in f.verts)], context='FACES')
    bm.to_mesh(o.data)
    bm.free()
    G.altina_sok(pan, o)
    if b['cins'] == 'e':
        G.ayikla(o, g, .004, 1, min(v.co.z for v in g.data.vertices) + .04)
    G.ortuleni_sil(g, [o], .012)
    G.bitir(o, .0035)
    # Yakalar (klapa)
    import numpy as np
    for y in (1, -1):
        Z = np.linspace(dz + .004, yu + .004 * H, 26)
        P = G.yuzeye(o, [(y * (acik(z) + .009), 0, z) for z in Z], pay=.004)
        if len(P) < 8:
            continue
        P = [V((q[0] - y * .016, q[1], q[2])) for q in P]  # klapa kesik kenarın üstünü örter
        n = len(P)
        D, W, E = [], [], []
        for i in range(n):
            t = i / (n - 1)
            D.append(V((y * 1.0, .20, .10)).normalized())
            W.append(V((y * .15, -1, .1)).normalized())
            e = .060 * math.sin(min(1, t / .72) * math.pi / 2) if t < .72 else .060 * (1 - .52 * (t - .72) / .28)
            E.append(max(.003, e * H / 1.7))
        G.acik_bant('klapa', P, D, W, E, .003, m)
    G.dugmeler(o, .012, [dz - .006], .0085, G.duz('dg', '#2B3242', .35), pay=.007)
    if b['cins'] == 'k':
        return
    # Kravat
    k = G.kumas('kr', '#E8512F', 'dokuma')
    zt = min(p.z for p, _ in hg[0]) + .010
    KO, F = [], []
    Z = np.linspace(zt, dz - .02, 30)
    Q = G.yuzeye(g, [(0, 0, z) for z in Z], pay=.007)
    for i, q in enumerate(Q):
        t = i / (len(Q) - 1)
        w = .0165 - .006 * min(1, t / .10) if t < .10 else .0105 + .021 * (t - .10)
        for s in (-1, -.5, 0, .5, 1):
            KO.append((s * w, q[1] - .0035 * (1 - s * s) - (.006 * (1 - t / .10) if t < .10 else 0), q[2]))
    for i in range(len(Q) - 1):
        for j in range(4):
            F.append((i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5))
    kr = G._nesne('kravat', KO, F, k)
    kr.modifiers.new('k', 'SOLIDIFY').thickness = .002


def t_elbise(G, b, gv, H, kz, kot, ip, mt):
    o, h = G.tisort(b, gv, G.kumas('elbise', '#A83C6E', 'dokuma', '#B9527F'), None, 'normal', dict(etek=-.20, ge=.015, su=0, ko=.10, kb=.50, kucul=0, egil=1.6))
    G.yaka_bandi(h[0], G.kumas('riba', '#8E2F5B'), en=.010)


TUR = {'gomlek': t_gomlek, 'pantolon': t_pantolon, 'dis': t_dis, 'takim': t_takim, 'elbise': t_elbise}

if __name__ == '__main__':
    a = sys.argv[1:]
    if '--liste' in a:
        print('\n'.join(liste()))
        sys.exit()

    def al(k, v):
        if k in a:
            i = a.index(k)
            v = a[i + 1]
            del a[i:i + 2]
        return v
    ornek, kat, cikti = int(al('--ornek', 40)), float(al('--boy', 1)), al('--cikti', CIKTI)
    for ad in a:
        t = time.time()
        yap(ad, ornek, kat, cikti)
        print('BITTI', ad, round(time.time() - t), 'sn', flush=True)
