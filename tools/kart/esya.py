"""Kart sahnelerinin eşyaları: ölçü aletleri, mutfak, ev, doğa. Hepsi betikle üretilir; marka ve yazı yoktur."""
from ortak import *


def cevir(L, eksen, aci):
    for o in (L if isinstance(L, list) else [L]): o.data.transform(Matrix.Rotation(rad(aci), 4, eksen))
    return L


# ---------------------------------------------------------------- yiyecek (metre)
def yumurta(konum, aci=0, yarim=False, renk='#E9CFAE'):
    if yarim:
        ak = mal('ak', hx('#F8F4EA'), puruz=.26, ss=.5, ssr=(1, .9, .8), sso=.003, cila=.25); sr = mal('sari', hx('#F2A62A'), hx('#E99414'), 60, puruz=.5, ss=.4, ssr=(1, .5, .1), sso=.003)
        o = kure(.022, (0, 0, 0), (1.28, 1, 1), ak, 48); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_outer=True); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary]); bm.to_mesh(o.data); bm.free()
        return grup([o, kure(.0125, (.002, 0, -.0005), (1, 1, .28), sr, 32)], (konum[0], konum[1], konum[2] + .0195), aci)
    o = kure(.022, (0, 0, 0), (1, 1, 1.28), mal('kabuk', hx(renk), hx('#DDBB94'), 300, puruz=.55, ss=.15, sso=.002, kab=[('gurultu', 500, .08)]), 48); bukum(o, lambda x, y, z: (x * (1 - 5.5 * z * (z > 0)), y * (1 - 5.5 * z * (z > 0)), z))
    if aci: cevir(o, 'Y', 80); o.rotation_euler.z = rad(aci); o.location = (konum[0], konum[1], konum[2] + .021)
    else: o.location = (konum[0], konum[1], konum[2] + .028)
    return o


YOG = lambda: mal('yog', hx('#FBF8F1'), hx('#F1EADB'), 6, puruz=.32, ss=.4, sso=.004, cila=.2)
KABUK = ('#B4682A', '#8E4A18')


def dilim_ekmek(konum=(0, 0, 0), aci=0, egim=(0, 0), tam=False, boy=.10):
    """Tost dilimi biçiminde ekmek: gözenekli iç, kızarmış kenar."""
    ic = mal('ic', hx('#B98A56' if tam else '#F0DDB6'), hx('#9C6E3E' if tam else '#E4CB9A'), 60, puruz=.95, ss=.2, sso=.002, kab=[('voronoi', 260, -1), ('gurultu', 420, .7)], kavruk=hx(KABUK[1] if tam else KABUK[0]), benek=(hx('#6E4521'), 160, .64) if tam else (hx('#D9BC86'), 220, .60))
    w = boy; D = []
    for i in range(300):
        t = 2 * pi * i / 300; x, y = cos(t), sin(t); r = (abs(x) ** 4.5 + abs(y) ** 4.5) ** (-1 / 4.5); px, py = x * r * w * .46, y * r * w * .46
        if py > 0: px *= 1 + .10 * sin(min(1, py / (w * .46)) * pi) ; py *= 1 + .10 * cos(px / (w * .5) * pi)
        D.append((px, py))
    o = levha('dilim', D, .013, .003, lambda x, y: .0006 * noise.noise(V((x * 200, y * 200, 0))), m=ic, nr=60, yan=4, kenar_k=.9); a = o.data.attributes['k']; n = len(o.data.vertices); k = [0] * n
    for v in o.data.vertices: q = max(abs(v.co.x) / (w * .47), abs(v.co.y) / (w * .485)); k[v.index] = urun.yum(.93, 1.0, q)
    a.data.foreach_set('value', k); o.location = konum; o.rotation_euler = (rad(egim[0]), rad(egim[1]), rad(aci)); return o


def somun(konum=(0, 0, 0), aci=0, boy=.24, tam=False, kesik=0):
    """Köy ekmeği: çizikli, unlu kabuk."""
    c = ('#8A5426', '#6B3C16') if tam else ('#C07A34', '#96531C'); m = mal('kab', hx(c[0]), hx(c[1]), 18, puruz=.72, kavruk=hx('#EFD9AE'), kab=[('gurultu', 60, .5), ('gurultu', 220, .3)]); o = kure(1, (0, 0, 0), (boy / 2, boy * .27, boy * .20), m, 96)
    kk = o.data.attributes.new('k', 'FLOAT', 'POINT'); K = []
    for v in o.data.vertices:
        u = v.co.x / (boy / 2); c_ = min(abs(((u * 2.4 + v.co.y / (boy * .27) * .35 + 9.5) % 1) - .5) * 2, 1); d = max(0, 1 - c_ * 5) * (v.co.z > .02) * (abs(u) < .8); v.co.z -= .006 * d; v.co.z = max(v.co.z, -boy * .09); K.append(min(1, d * 1.1 + .15 * (noise.noise(V(v.co) * 40) > .1)))
    kk.data.foreach_set('value', K); boz(o, .003, 18); o.data.transform(Matrix.Translation((0, 0, boy * .09))); o.location = konum; o.rotation_euler.z = rad(aci); return o


def simit(konum, aci=0, R=.052, r=.0135):
    m = mal('sm', hx('#B2652A'), hx('#8E4716'), 60, puruz=.55, cila=.15, kab=[('gurultu', 90, .4)]); L = []
    for f in (0, pi): L.append(tup('s', [((R + r * .45 * cos(9 * t + f)) * cos(t), (R + r * .45 * cos(9 * t + f)) * sin(t), r * .95 + r * .45 * sin(9 * t + f)) for t in np.linspace(0, 2 * pi, 200)], r * .72, m, 18, 0))
    s = kure(.0016, (0, 0, 0), (1.6, 1, .5), mal('ss', hx('#F1DDAE'), puruz=.5), 8); s.hide_render = True
    for _ in range(620):
        o = L[int(rnd.random() * 2)]; v = o.data.vertices[int(rnd.random() * len(o.data.vertices))]
        if v.normal.z < -.2: continue
        q = bpy.data.objects.new('ss', s.data); bpy.context.collection.objects.link(q); q.location = v.co + v.normal * .0005; q.rotation_mode = 'QUATERNION'; q.rotation_quaternion = v.normal.to_track_quat('Z', 'X') @ Matrix.Rotation(rnd.uniform(0, 6), 4, 'Z').to_quaternion(); L.append(q)
    return grup(L, konum, aci)


def elma(konum, renk=('#C8281E', '#E0A23A'), r=.037):
    P = [(r * sin(t) * (1 + .10 * cos(t)), r * (.93 * -cos(t)) - .010 * (t > 2.6) * (t - 2.6) * 2 + .006 * (t < .5) * (.5 - t) * 2) for t in np.linspace(0, pi, 48)]; P[0] = (0, P[0][1]); P[-1] = (0, P[-1][1])
    o = donel('elma', P, mal('elma', hx(renk[0]), hx(renk[1]), 26, gecis=(.52, .85), puruz=.22, cila=.5, ss=.15, sso=.002, uzat=(3, 3, .6)), 80); s = tup('sap', [(0, 0, r * .72), (.001, 0, r * .95), (.004, 0, r * 1.18)], .0013, m_('#5B3B1E', .8), 8, 2); return grup([o, s], (konum[0], konum[1], konum[2] + r * .95))


def brokoli_dal(konum, olcek=1.0, aci=0): return al(lambda: urun.birles([yemek.brokoli()]) if 0 else yemek.brokoli(), konum, .055 * olcek * 1.9, aci)


def sebze(ad, konum, olcek=.06, aci=0, egim=None, **k): return al(lambda: getattr(yemek, ad)(**k), konum, olcek, aci, egim)


def bol(fn, konum, r, n=80, olcek=.06, kat=1.0, tohum=1):
    """fn parçalarını (r) yarıçaplı alana fizik yerine katmanlı serper: salata, pilav, kuruyemiş."""
    def f():
        rnd.seed(tohum); S = [q() for q in (fn if isinstance(fn, (list, tuple)) else [fn]) for _ in range(3)]
        for o in S: o.hide_render = True
        for i in range(n):
            a = rnd.uniform(0, 2 * pi); q = (r / olcek) * math.sqrt(rnd.random()) * .92; h = kat * (1 - (q / (r / olcek)) ** 2) * rnd.random() ** .5; o = S[i % len(S)]; c = bpy.data.objects.new('p', o.data); bpy.context.collection.objects.link(c); c.location = (q * cos(a), q * sin(a), h + .06); c.rotation_euler = (rnd.uniform(-.7, .7), rnd.uniform(-.7, .7), rnd.uniform(0, 6.3)); c.scale = (rnd.uniform(.85, 1.15),) * 3
    return al(f, konum, olcek)


def salata(konum, r=.06, n=60, kat=.5): return bol([lambda: yemek.yaprak(.34), lambda: yemek.yaprak(.28, '#8FBE4A', '#6FA534'), yemek.cherry, lambda: yemek.salatalik(.19), yemek.havuc_ip if hasattr(yemek, 'havuc_ip') else yemek.havuc, lambda: yemek.yaprak(.30, '#5C8F2E', '#457A22')], konum, r, n, .06, kat, 4)
def pilav(konum, r=.05, bulgur=False, n=900, kat=.42):
    f = yemek.bulgur if bulgur else yemek.pirinc; m = m_('#C99A55' if bulgur else '#F3ECDC', .7); o = kure(1, (konum[0], konum[1], konum[2]), (r * .96, r * .96, kat * .06 * .98), m, 48); kes_alt(o); bol(f, konum, r, n, .06, kat, 3); return o
def kes_alt(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -.0001 - 1e-6 and v.co.z < -.12 * o.dimensions.z], context='VERTS'); bm.to_mesh(o.data); bm.free()


def tavuk_gogsu(konum, aci=0, olcek=1.0):
    """Izgara izli tavuk göğsü."""
    m = mal('tv', hx('#D9A05A'), hx('#C08040'), 30, puruz=.42, ss=.25, ssr=(1, .6, .3), sso=.003, cila=.25, kavruk=hx('#3E200E'), kab=[('gurultu', 60, .5), ('gurultu', 200, .3)]); o = kure(1, (0, 0, 0), (.070, .042, .016), m, 96); kk = o.data.attributes.new('k', 'FLOAT', 'POINT'); K = []
    for v in o.data.vertices:
        t = v.co.x / .07; v.co.y *= 1 - .38 * t; v.co.z *= 1 - .25 * t; q = abs((((v.co.x + v.co.y * .55) / .017 + 9) % 1) - .5) * 2; K.append(.92 * max(0, 1 - q * 3.2) * (v.normal.z > .35))
    kk.data.foreach_set('value', K); boz(o, .0035, 22); o.scale = (olcek,) * 3; o.location = (konum[0], konum[1], konum[2] + .013 * olcek); o.rotation_euler.z = rad(aci); return o


def balik_fileto(konum, aci=0): return al('somon-fileto', konum, .055, aci)


def limon(konum, aci=0):
    k = mal('lk', hx('#F2C927'), puruz=.35, cila=.3, kab=[('gurultu', 300, .2)]); i = mal('li', hx('#F6E27A'), hx('#EFD24E'), 60, puruz=.3, ss=.4, sso=.003, cila=.4); L = [levha('l', dis_daire(.024, 80), .006, .002, m=k, nr=20, kenar_k=0)]
    for n in range(8): a = 2 * pi * n / 8; q = levha('d', [(.0115 * cos(t) * .62, .0115 * sin(t) * .36) for t in np.linspace(0, 2 * pi, 40, endpoint=False)], .0012, .0005, m=i, nr=8, yan=1, kenar_k=0); q.location = (.0125 * cos(a), .0125 * sin(a), .0056); q.rotation_euler.z = a; L.append(q)
    w = levha('b', dis_daire(.0215, 80), .0008, .0003, m=m_('#F8F1D6', .6), nr=8, yan=1, kenar_k=0); w.location.z = .0053; L.append(w); return grup(L, konum, aci)


def kup_seker(konum, aci=0, a=.014):
    o = levha('sk', dis_dik(a, a, a * .10, 120, .0003), a, a * .09, m=mal('sk', hx('#FFFDF8'), puruz=.8, ss=.3, sso=.002, kab=[('gurultu', 900, 1), ('voronoi', 700, .6)]), nr=20, yan=12, kenar_k=0); o.location = konum; o.rotation_euler.z = rad(aci); return o


# ---------------------------------------------------------------- içecek
def ince_belli(konum, dolu=True, tabakli=True, olcek=1.0):
    """İnce belli çay bardağı, altlığı ve kaşığı."""
    P = [(.0215, 0), (.0225, .003), (.0245, .012), (.0235, .024), (.0195, .038), (.0185, .046), (.0205, .058), (.0245, .070), (.0262, .080)]; zz = np.linspace(0, .080, 40); rr = np.interp(zz, [p[1] for p in P], [p[0] for p in P]); rr = np.convolve(np.pad(rr, 3, 'edge'), np.ones(7) / 7, 'valid'); d = list(zip(rr, zz)); L = []
    g = donel('cam', [(0, .0005), (rr[0] - .002, .0005)] + d + [(r - .0016, z) for r, z in reversed(d) if z > .005] + [(0, .006)], cam(), 96); L.append(g)
    if dolu:
        s = [(r - .00155, z) for r, z in d if .0058 < z < .069]; c = donel('cay', [(0, .0062)] + s + [(0, s[-1][1])], icecek.icecek_mat('berrak', (.42, .055, .006), {'yogun': 26 * 1.2}), 96); L.append(c)
    if tabakli:
        L.append(donel('alt', [(0, .001), (.030, .001), (.046, .006), (.0535, .0095), (.0535, .011), (.045, .008), (.028, .0035), (0, .0035)], cam((.96, .98, 1, 1)), 96))
        for o in L[:-1]: o.location.z = .0036
    return grup(L, konum, 0, olcek)


def bardak(konum, ad='su', olcek=.050): return icec(ad, konum, olcek)


def surahi(konum, su=True):
    P = [(.040, 0), (.052, .008), (.056, .05), (.050, .10), (.034, .145), (.032, .165), (.040, .195)]; zz = np.linspace(0, .195, 60); rr = np.interp(zz, [p[1] for p in P], [p[0] for p in P]); rr = np.convolve(np.pad(rr, 4, 'edge'), np.ones(9) / 9, 'valid'); d = list(zip(rr, zz)); L = [donel('sr', [(0, .001), (rr[0] - .004, .001)] + d + [(r - .0022, z) for r, z in reversed(d) if z > .006] + [(0, .007)], cam(), 96)]
    if su: s = [(r - .0021, z) for r, z in d if .0072 < z < .12]; L.append(donel('su', [(0, .0072)] + s + [(0, s[-1][1])], icecek.icecek_mat('berrak', (.93, .97, 1), {'saydam': True}), 96))
    return grup(L, konum)


def zeytinyagi(konum=(0, 0, 0), dolu=.75, egim=0, aci=0, mantar=True, agiz=None):
    """agiz: verilirse şişe eğik durur ve ağzı bu noktaya gelir (dökme)."""
    if agiz: e = rad(egim); konum = (agiz[0] - .213 * sin(e), agiz[1], agiz[2] - .213 * cos(e))
    P = [(.030, 0), (.034, .004), (.034, .135), (.030, .150), (.014, .172), (.0125, .205), (.015, .208), (.015, .215)]; d = [(a, b) for a, b in P]; L = [donel('sise', [(0, .001), (.026, .001)] + d + [(r - .0022, z) for r, z in reversed(d) if z > .003] + [(0, .006)], cam((.93, .98, .90, 1)), 96)]
    s = [(r - .0021, z) for r, z in d if .003 < z < .215 * dolu]; s = [(.0318, .0062)] + s + [(s[-1][0], .150 * dolu)] if dolu < .65 else [(.0318, .0062), (.0318, .133), (.0278, .149)]
    if agiz: s = [(r - .0021, z) for r, z in [(.034, .118), (.034, .135), (.030, .150), (.014, .172), (.0125, .205), (.015, .208), (.015, .213)]]
    L.append(donel('yag', [(0, s[0][1])] + s + [(0, s[-1][1])], YAG(), 96))
    if mantar: L.append(donel('mn', [(0, .200), (.0100, .200), (.0110, .232), (0, .232)], m_('#C69A6A', .9, kab=[('voronoi', 300, .6)]), 32))
    et = donel('etk', [(.0343, .040), (.0345, .040), (.0345, .100), (.0343, .100)], m_('#F1E6CE', .8), 96); L.append(et); L.append(donel('etk2', [(.0346, .062), (.0347, .062), (.0347, .078), (.0346, .078)], m_('#7E8F3E', .8), 96)); q = grup(L); q.location = konum; q.rotation_euler = (0, rad(egim), rad(aci)); return q


def YAG():
    m = mal('yag', hx('#D9A514'), puruz=.04, ss=.75, ssr=(1, .62, .06), sso=.02, cila=.8, parlak=.7); return m


def akis(a, b, r0=.0035, r1=.0018):
    """Dökülen yağ ya da su ipi."""
    a, b = V(a), V(b); return tup('akis', [tuple(a.lerp(b, t) + V((.020 * (1 - (1 - t) ** 2) * 0, 0, 0))) for t in np.linspace(0, 1, 30)], lambda t: r0 + (r1 - r0) * min(1, t * 2), YAG(), 16, 3)


def tencere(konum=(0, 0, 0), r=.11, h=.085, renk='#D9573F', kapak=False, kulp=True):
    m = mal('emaye', hx(renk), puruz=.18, cila=.9); i = mal('emic', hx('#F3ECDD'), puruz=.25, cila=.6); L = [donel('t', [(0, .001), (r * .93, .001), (r, .010), (r, h), (r + .003, h + .002), (r + .002, h + .005), (r - .004, h + .003)], m, 128), donel('ti', [(r - .004, h + .003), (r - .005, .012), (r * .90, .006), (0, .006)], i, 128)]
    if kulp:
        for s in (-1, 1): L.append(tup('k', [(s * (r + .002 + .030 * sin(t)), .030 * cos(t), h * .80) for t in np.linspace(0, pi, 24)], .0060, m, 16, 3))
    return grup(L, konum)


def tava(konum, r=.10, sap=20, renk='#2B2D33'):
    m = mal('dokum', hx(renk), puruz=.45, metal=.4, kab=[('gurultu', 300, .15)]); L = [donel('tv', [(0, .001), (r * .82, .001), (r * .90, .006), (r, .036), (r + .003, .038), (r - .003, .037), (r * .86, .008), (0, .006)], m, 128), tup('sp', [(r + t * .15, 0, .034 + .012 * t) for t in np.linspace(-.04, 1, 20)], lambda t: .008 + .003 * t, ahsap('8A5A30', (1, 14, 14)), 18, 4, bicim=lambda f, t: 1 - .25 * abs(sin(f)))]
    return grup(L, konum, sap)


def dolu_kasik(konum, aci=0, icinde=None, boy=.17, olcek=1.0):
    """İçi görünen yemek kaşığı."""
    m = metal('#E4E6EA', .16); n = 40; KO, F = [], []
    for i in range(n + 1):
        for j in range(n * 2): q = i / n; a = pi * j / n; rx = .0195 * q; ry = .0285 * q * (1 + .12 * sin(a)); KO.append((rx * cos(a), ry * sin(a), -.0095 * (1 - q ** 2.2)))
    for i in range(n):
        for j in range(n * 2): k = (j + 1) % (n * 2); F.append((i * n * 2 + j, (i + 1) * n * 2 + j, (i + 1) * n * 2 + k, i * n * 2 + k))
    o = orgu('kepce', KO, F, m); s = o.modifiers.new('k', 'SOLIDIFY'); s.thickness = .0011; L = [o, tup('sap', [(0, -.026 - boy * t, .0005 + .013 * sin(min(1, t * 2.2) * pi / 2) - .004 * t) for t in np.linspace(0, 1, 40)], lambda t: .0030 + .0022 * t, m, 16, 4, bicim=lambda f, t: 1 - .45 * abs(sin(f)))]
    if icinde == 'yag': y = levha('y', [(.0182 * cos(a), .0268 * sin(a) * (1 + .12 * sin(a))) for a in np.linspace(0, 2 * pi, 100, endpoint=False)], .003, .0012, m=YAG(), nr=30, kenar_k=0); y.location.z = -.0035; L.append(y)
    if icinde == 'tuz': t = kure(1, (0, 0, -.002), (.0172, .0255, .0075), mal('tz', hx('#FFFFFF'), puruz=.75, ss=.3, sso=.001, kab=[('gurultu', 1400, 1), ('voronoi', 1100, .8)]), 48); L.append(t)
    return grup(L, (konum[0], konum[1], konum[2] + .0100 * olcek), aci, olcek)


# ---------------------------------------------------------------- tartı ve ölçü
def tarti(konum=(0, 0, 0), aci=0, en=.30, renk='#F3F1EC', egim=(0, 0)):
    """Banyo tartısı: cam tabla, metal kenar, koyu ekran (yazısı uygulamada)."""
    g = levha('g', dis_dik(en, en, .045, 360), .026, .009, m=mal('gv', hx(renk), puruz=.25, cila=.7), nr=30, yan=4, kenar_k=0); L = [g]
    for sx in (-1, 1): q = levha('p', dis_dik(en * .30, en * .52, .03, 200), .0012, .0005, m=mal('tb', hx('#D5D2CB'), puruz=.6, kab=[('voronoi', 220, .5)]), nr=16, yan=1, kenar_k=0); q.location = (sx * en * .22, -en * .07, .0255); L.append(q)
    e = levha('e', dis_dik(en * .36, en * .15, .010, 160), .0014, .0006, m=mal('ek', hx('#10151F'), puruz=.06, cila=1), nr=14, yan=1, kenar_k=0); e.location = (0, en * .36, .0255); L.append(e)
    for sx in (-1, 1):
        for sy in (-1, 1): L.append(silindir((sx * en * .36, sy * en * .36, -.010), (sx * en * .36, sy * en * .36, .003), .014, .014, m_('#3A3F4A', .7)))
    return grup(L, (konum[0], konum[1], konum[2] + .010), aci, 1, egim)


def mutfak_tartisi(konum=(0, 0, 0), aci=0):
    g = levha('g', dis_dik(.17, .21, .022, 260), .020, .006, m=mal('gv', hx('#E8684A'), puruz=.3, cila=.6), nr=24, yan=3, kenar_k=0); p = levha('p', dis_daire(.072, 128), .004, .0015, m=metal('#DADDE2', .25), nr=20, yan=2, kenar_k=0); p.location = (0, .028, .021); e = levha('e', dis_dik(.070, .026, .005, 120), .001, .0004, m=mal('ek', hx('#10151F'), puruz=.06, cila=1), nr=10, yan=1, kenar_k=0); e.location = (0, -.075, .0197); return grup([g, p, e], konum, aci)


def mezura_rulo(konum=(0, 0, 0), aci=0, kuyruk=.22, renk='#FFC857', en=.018, tur=4.5):
    """Dik duran rulo mezura ve öne uzanan ucu."""
    P = []; n = 220
    for i in range(n): t = i / (n - 1); a = -2 * pi * tur * (1 - t) - pi / 2; r = .010 + .020 * t; P.append((r * cos(a), r * sin(a), en / 2 + .0006))
    x0, y0 = P[-1][0], P[-1][1]
    for i in range(1, 60): t = i / 59; P.append((x0 + kuyruk * t, y0 - .010 * sin(t * pi * 1.6), en / 2 + .0006))
    o = mezura(P, en, renk); L = [o] + [q for q in bpy.data.objects if q.name.startswith('c') and q.type == 'MESH' and q.parent is None and len(q.data.vertices) == 4]
    b = kutu((x0 + kuyruk, y0 - .010 * sin(pi * 1.6), en / 2 + .0006), (.006, .0022, en + .001), metal('#C9CCD2'), .0004); L.append(b); return grup(L, konum, aci)


def cember_mezura(merkez, rx, ry, en=.016, renk='#FF7A59', egim=0, bas=-pi / 2):
    """Bedene sarılı mezura halkası."""
    return mezura([(merkez[0] + rx * cos(bas + t), merkez[1] + ry * sin(bas + t), merkez[2] + egim * sin(bas + t) * ry) for t in np.linspace(0, 2 * pi, 140)], en, renk)


# ---------------------------------------------------------------- ev ve ofis
def saat(konum, r=.11, s=9, dk=0, renk='#F7F1E4', cerceve='#2C3240', kol=True, cizgi=True, dik=True):
    L = [donel('kd', [(0, 0), (r * 1.02, 0), (r * 1.08, .006), (r * 1.08, .026), (r * 1.02, .032), (r * .97, .026), (r * .97, .014)], mal('cr', hx(cerceve), puruz=.35, cila=.4), 128), donel('kd2', [(0, .013), (r * .975, .013), (r * .975, .0145), (0, .0145)], m_(renk, .6), 96)]; k = m_('#2A2F3C', .5)
    if cizgi:
        for i in range(12): a = 2 * pi * i / 12; u = r * (.10 if i % 3 else .16); q = kutu((0, 0, 0), (r * (.022 if i % 3 else .036), u, .0016), k, .0004); q.location = ((r * .88 - u / 2) * sin(a), (r * .88 - u / 2) * cos(a), .0152); q.rotation_euler.z = -a; L.append(q)
    if kol:
        for a, u, w, z, c in ((2 * pi * ((s % 12) + dk / 60) / 12, r * .50, r * .055, .0175, k), (2 * pi * dk / 60, r * .74, r * .036, .0195, k)): q = kutu((0, 0, 0), (w, u, .0016), c, .0005); q.data.transform(Matrix.Translation((0, u * .42, 0))); q.location.z = z; q.rotation_euler.z = -a; L.append(q)
        L.append(donel('gb', [(0, .016), (r * .055, .016), (r * .055, .0225), (0, .0225)], mal('gb', hx('#E8684A'), puruz=.4), 32))
    e = grup(L, konum); e.rotation_euler = (rad(90), 0, 0) if dik else (0, 0, 0); return e


def calar_saat(konum, s=7, dk=0, aci=0, renk='#E8684A'):
    m = mal('cs', hx(renk), puruz=.28, cila=.7); e = saat((0, 0, 0), .050, s, dk, cerceve=renk); g = donel('gv', [(0, 0), (.052, 0), (.054, .030), (0, .030)], m, 96); cevir(g, 'X', -90); g.location = (0, .0005, 0); L = [e, g]
    for sx in (-1, 1): L.append(kure(.0165, (sx * .029, .010, .060), (1, 1, .82), metal('#E3C27A', .25), 32)); L.append(silindir((sx * .022, .006, -.045), (sx * .032, .004, -.062), .004, .003, m))
    L.append(tup('kl', [(.020 * cos(t), .010, .066 + .016 * sin(t)) for t in np.linspace(0, pi, 20)], .0022, metal('#E3C27A', .25), 12, 3)); return grup(L, (konum[0], konum[1], konum[2] + .063), aci)


def kagit(en, boy, konum, aci=0, egim=0, renk='#FBF7EE'):
    o = levha('kg', dis_dik(en, boy, .003, 160), .0009, .0003, lambda x, y: .0006 * noise.noise(V((x * 12, y * 12, 3))), m=m_(renk, .85), nr=20, yan=1, kenar_k=0); o.location = konum; o.rotation_euler = (rad(egim), 0, rad(aci)); return o


def sunucu_pano(konum=(0, 0, 0), en=.20, boy=.27, egim=78, aci=0, renk='A8743F', satir=0):
    """Kıskaçlı yazı altlığı; kâğıdı boş (yazısı uygulamada)."""
    b = kutu((0, 0, 0), (en, boy, .006), ahsap(renk, (14, 1.2, 14)), .002); k = levha('kg', dis_dik(en * .90, boy * .90, .003, 160), .0010, .0003, m=m_('#FBF7EE', .85), nr=16, yan=1, kenar_k=0); k.location = (0, -boy * .025, .0032); L = [b, k]; m = metal('#C9CCD2', .25)
    L += [kutu((0, boy * .455, .008), (en * .42, .020, .010), m, .003), kutu((0, boy * .49, .012), (en * .20, .018, .012), m, .004)]
    for i in range(satir): L.append(kutu((-en * .02, boy * (.26 - i * .13), .0045), (en * .58, .006, .0004), m_('#CFC6B4', .9), 0))
    q = grup(L); q.location = konum; q.rotation_euler = (rad(egim), 0, rad(aci)); return q


def kalem(konum, aci=0, renk='#F2B632', boy=.15):
    L = [silindir((-boy / 2, 0, 0), (boy * .36, 0, 0), .0036, .0036, mal('klm', hx(renk), puruz=.35, cila=.4)), silindir((boy * .36, 0, 0), (boy * .47, 0, 0), .0036, .0010, m_('#E7C79C', .8)), silindir((boy * .47, 0, 0), (boy * .5, 0, 0), .0010, .0002, m_('#22252E', .5)), silindir((-boy * .5 - .008, 0, 0), (-boy / 2, 0, 0), .0036, .0036, m_('#E98A8A', .8))]; return grup(L, (konum[0], konum[1], konum[2] + .0038), aci)


def takvim(konum, aci=0, en=.21, boy=.15, sutun=7, satir=4, dolu=()):
    """Masa takvimi: spiralli, gün kutuları kabartma; dolu: renkli günler."""
    g = kutu((0, 0, 0), (en, .003, boy), m_('#FCF8EF', .8), .001); a = kutu((0, .032, 0), (en, .003, boy), m_('#E9E0CE', .8), .001); g.rotation_euler.x = rad(-12); a.rotation_euler.x = rad(12); u = kutu((0, -.0022, boy * .39), (en * .995, .0016, boy * .20), mal('ub', hx('#E8684A'), puruz=.6), .0004); L = [g, a]; K = [u]
    for r in range(satir):
        for c in range(sutun): n = r * sutun + c; K.append(kutu(((c - (sutun - 1) / 2) * en * .128, -.0022, boy * (.18 - r * .165)), (en * .098, .0018, boy * .118), mal('gk', hx('#54B68A' if n in dolu else '#EDE4D3'), puruz=.6), .0010))
    for o in K: o.parent = g
    for i in range(14): L.append(tup('sp', [((i - 6.5) * en * .066, .016 + .011 * cos(t), boy * .495 + .011 * sin(t)) for t in np.linspace(0, 2 * pi, 24)], .0010, metal('#8D929C'), 8, 0))
    return grup(L, (konum[0], konum[1], konum[2] + boy * .495), aci)


def kavanoz(konum, fn=None, n=260, r=.036, h=.10, kapak='#C7A06A', tohum=1, olcek=.045):
    d = [(r * .92, 0), (r, .005), (r, h * .80), (r * .80, h * .92), (r * .80, h)]; L = [donel('kv', [(0, .001), (r * .85, .001)] + d + [(q - .0016, z) for q, z in reversed(d) if z > .004] + [(0, .005)], cam(), 96), donel('kp', [(0, h + .012), (r * .82, h + .012), (r * .86, h + .009), (r * .86, h - .004), (r * .82, h - .004), (r * .82, h + .001), (0, h + .001)], m_(kapak, .6) if kapak.startswith('#') else ahsap(kapak), 96)]; e = grup(L, konum)
    if fn:
        def f():
            rnd.seed(tohum); S = [fn() for _ in range(3)]
            for o in S: o.hide_render = True
            R_, H_ = (r - .004) / olcek, h * .74 / olcek; q0 = max(S[0].dimensions) * .42 or .1
            for i in range(n):
                a = rnd.uniform(0, 2 * pi); q = (R_ - q0) * (1 if rnd.random() < .72 else math.sqrt(rnd.random())); z = q0 + (H_ - q0) * i / n; o = bpy.data.objects.new('t', S[i % 3].data); bpy.context.collection.objects.link(o); o.location = (q * cos(a), q * sin(a), z); o.rotation_euler = (rnd.uniform(0, 6), rnd.uniform(0, 6), rnd.uniform(0, 6))
        al(f, (konum[0], konum[1], konum[2] + .004), olcek)
    return e


def saklama(konum, en=.15, boy=.11, h=.05, aci=0, renk='#F4EFE6'):
    """Saklama kabı."""
    n = 200; D0 = dis_dik(en, boy, .022, n); H = []
    for s, z in ((.86, .001), (.93, .006), (1.0, h), (.975, h), (.91, .008), (.86, .005)): H.append([(x * s, y * s, z) for x, y in D0[::-1]])
    o = halkalar('sk', [[(0, 0, .001)]] + H + [[(0, 0, .005)]], seramik(renk)); return grup([o], konum, aci)


def akilli_saat(konum, aci=0, egim=72, olcek=1.0, kordon='#2E4A6B', ekran='#0F1424'):
    """Akıllı saat: yuvarlak köşeli kare gövde, kordon; ekranı boş."""
    g = levha('g', dis_dik(.040, .046, .012, 200), .010, .0034, m=mal('g', hx('#C9CDD6'), puruz=.22, metal=.9), nr=22, yan=3, kenar_k=0); e = levha('e', dis_dik(.0365, .0425, .0105, 200), .0010, .0004, m=mal('e', hx(ekran), puruz=.05, cila=1), nr=16, yan=1, kenar_k=0); e.location.z = .0095; km = mal('kd', hx(kordon), puruz=.7, kab=[('gurultu', 700, .2)]); L = [g, e, silindir((.0195, .004, .005), (.0235, .004, .005), .0034, .0034, metal())]
    for s in (-1, 1):
        KO, F = [], []; n = 40
        for i in range(n + 1): t = i / n; a = t * 2.35; y, z = s * (.021 + .030 * sin(a)), .005 - .030 * (1 - cos(a)); w = .0155 - .004 * t; KO += [(-w, y, z), (w, y, z)]
        for i in range(n): F.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
        o = orgu('k', KO, F, km); q = o.modifiers.new('k', 'SOLIDIFY'); q.thickness = .0030; L.append(o)
    q = grup(L); q.location = konum; q.rotation_euler = (rad(egim), 0, rad(aci)); q.scale = (olcek,) * 3; return q


def dambil(konum, aci=0, renk='#3D6B8E', boy=.18, r=.036):
    m = mal('vn', hx(renk), puruz=.55, kab=[('gurultu', 500, .2)]); L = [silindir((-boy * .3, 0, 0), (boy * .3, 0, 0), .0125, .0125, metal('#C9CCD2', .3))]
    for s in (-1, 1): o = donel('ag', [(0, 0), (r * .86, 0), (r, .006), (r, boy * .22), (r * .86, boy * .22 + .006), (0, boy * .22 + .006)], m, 8); cevir(o, 'Y', 90); o.location.x = s * boy * .38 - boy * .13; L.append(o); [setattr(p, 'use_smooth', False) for p in o.data.polygons]
    return grup(L, (konum[0], konum[1], konum[2] + r * .92), aci)


def ayakkabi(cins='e'):
    """Antrenörün spor ayakkabıları (Rocketbox, MIT): gövdeden ayrılmış iki tek. (sol, sağ) döner; tabanı z = 0."""
    i, e = insan(cins, lambda i: dur(i), (0, 0, 0)); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); i.mesh.modifiers['sub'].levels = 1; dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(i.mesh.evaluated_get(dg)); M = i.mesh.matrix_world.copy(); R = []
    ust = i.h[uret.B + 'L Foot'].z + (.020 if cins == 'e' else .012)
    for s in (1, -1):
        m = me.copy(); m.transform(M); bm = bmesh.new(); bm.from_mesh(m); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > ust or v.co.x * s < 0], context='VERTS'); bm.to_mesh(m); bm.free(); o = bpy.data.objects.new('ayk', m); bpy.context.collection.objects.link(o); c = sum((v.co for v in m.vertices), V()) / len(m.vertices); z0 = min(v.co.z for v in m.vertices); m.transform(Matrix.Translation((-c.x, -c.y, -z0))); R.append(o)
    for o in [i.mesh, i.arm]: bpy.data.objects.remove(o)
    return R


def tisort(konum, olcek=1.0, renk='#E8A23C', aci=0):
    """Askıda tişört: ön yüz, kıvrımlı kumaş."""
    D = [(-.095, .302), (-.055, .262), (0, .246), (.055, .262), (.095, .302), (.19, .275), (.29, .17), (.215, .115), (.175, .155), (.178, 0), (.180, -.28), (0, -.29), (-.180, -.28), (-.178, 0), (-.175, .155), (-.215, .115), (-.29, .17), (-.19, .275)]; P = []
    for a, b in zip(D, D[1:] + D[:1]): P += [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0, 1, 16, endpoint=False)]
    P = [(sum(P[(i + k) % len(P)][0] for k in range(-3, 4)) / 7, sum(P[(i + k) % len(P)][1] for k in range(-3, 4)) / 7) for i in range(len(P))]; s = 7.3
    o = levha('ts', P, .030, .012, lambda x, y: .010 * sin(x * 26 + 2 * noise.noise(V((x * 5, y * 4, s)))) * max(0, .25 - y) * 2.0 + .006 * noise.noise(V((x * 14, y * 9, s))), m=kumas(renk, None, 420, .25), nr=80, yan=4, kenar_k=0); cevir(o, 'X', 90)
    ya = tup('ya', [(x, -.030, y - .001) for x, y in ((.092 * -cos(t), .300 - .056 * sin(t) ** .8) for t in np.linspace(0, pi, 40))], .0052, kumas(renk, None, 420, .25), 12, 3); ic = levha('ic', [(.090 * -cos(t), .300 - .054 * sin(t) ** .8) for t in np.linspace(0, pi, 40)] + [(.088 * cos(t), .300 + .016 * sin(t)) for t in np.linspace(0, pi, 30)][1:-1], .002, .0006, m=kumas('#6E6458', None, 420, .2), nr=16, yan=1, kenar_k=0); cevir(ic, 'X', 90); ic.location.y = -.004
    h = metal('#D9B26A', .25); L = [o, ya, ic, tup('as', [(.0 + .020 * sin(t * 4.4), .012, .285 + .075 * t + .018 * (1 - cos(t * 4.4)) * 0) for t in np.linspace(0, .5, 20)] + [(.022 * cos(a) * 1.0 + .0, .012, .345 + .022 * sin(a)) for a in np.linspace(-.6, 3.6, 30)], .0026, h, 10, 3)]
    return grup(L, konum, aci, olcek)


def kot(konum, aci=0, katli=True, renk=('#3F6289', '#2C4767')):
    """Katlanmış kot pantolon."""
    m = mal('kot', hx(renk[0]), hx(renk[1]), 14, puruz=.95, tuy=.2, kab=[('dalga', 900, .3), ('gurultu', 500, .4)], uzat=(1, 1, 1)); L = []
    for k in range(3): o = levha('kt', dis_dik(.27 - .006 * k, .20 - .004 * k, .022, 300, .003), .022, .010, lambda x, y, k=k: .003 * noise.noise(V((x * 16, y * 16, k))), m=m, nr=50, yan=5, kenar_k=0); o.location = (rnd.uniform(-.003, .003), 0, k * .021); L.append(o)
    dk = m_('#D49A4A', .7)
    for y in (-.082, -.078): L.append(tup('dk', [(x, y, .0655 + .0006 * abs(sin(x * 700))) for x in np.linspace(-.12, .12, 200)], .0007, dk, 6, 1))
    c = levha('cep', [(-.045, .040), (.045, .040), (.045, -.022), (0, -.045), (-.045, -.022)], .0030, .0010, m=m, nr=12, yan=1, kenar_k=0) if 0 else kutu((.055, .012, .0665), (.095, .090, .004), m, .002); L.append(c)
    for a, b in (((.012, -.030), (.012, .054)), ((.098, -.030), (.098, .054)), ((.012, -.030), (.098, -.030))): L.append(tup('d2', [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, .0690) for t in np.linspace(0, 1, 40)], .0006, dk, 6, 1))
    return grup(L, konum, aci)


def kemer(konum, aci=0, renk='#6B3F22'):
    P = [(.050 * (1 + .10 * t) * cos(t * 2 * pi * 1.0), .050 * (1 + .10 * t) * sin(t * 2 * pi), .016) for t in np.linspace(0, 2.4, 200)]; x0, y0 = P[-1][:2]; P += [(x0 + (-.5 * y0) * t * 2.2 - .0, y0 + (.5 * x0) * t * 2.2, .016) for t in np.linspace(.02, 1, 30)]
    o = mezura(P, .032, renk, False); o.modifiers['k'].thickness = .0034; m = metal('#D9B26A', .25); e = P[-1]; L = [o]
    t = tup('tk', [(e[0] + .001, e[1], .016 + 0) for _ in range(2)], .001, m, 6, 1); bpy.data.objects.remove(t); L.append(tup('tk', [(e[0] + .0 + .022 * cos(a) * .9, e[1] + .012 * cos(a), .016 + .020 * sin(a)) for a in np.linspace(0, 2 * pi, 40)], .0026, m, 12, 0)); return grup(L, konum, aci)


def stetoskop(konum, aci=0, renk='#2F6F8F'):
    m = mal('hrt', hx(renk), puruz=.4, cila=.3); g = metal('#D9DCE2', .2); z = .006
    P = [V(p) for p in ((-.055, .165, z), (-.070, .10, z), (-.040, .035, z), (0, .0, z), (.030, -.045, z), (.085, -.060, z), (.110, -.020, z), (.095, .030, z))]; Q = [V(p) for p in ((.055, .165, z), (.070, .10, z), (.040, .035, z), (0, .0, z))]
    def eg(P, n=14):
        R_ = []; X = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]
        for i in range(1, len(X) - 2):
            for t in np.linspace(0, 1, n, endpoint=False): a, b, c, d = X[i - 1:i + 3]; R_.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
        return R_ + [tuple(P[-1])]
    L = [tup('h', eg(P), .0046, m, 16, 3), tup('h2', eg(Q), .0046, m, 16, 3)]
    for s in (-1, 1): L.append(tup('m', eg([V((s * .055, .165, z)), V((s * .052, .20, z + .004)), V((s * .030, .235, z + .010)), V((s * .012, .245, z + .012))]), .0028, g, 12, 3)); L.append(kure(.0062, (s * .010, .246, z + .012), m=m_('#23272F', .5)))
    d = donel('dy', [(0, 0), (.020, 0), (.0225, .003), (.0225, .008), (.017, .012), (.010, .016), (0, .016)], g, 64); d.location = (.090, .044, 0); L += [d]; q = donel('dy2', [(0, .0162), (.0095, .0162), (.0095, .0175), (0, .0175)], m, 48); q.location = (.090, .044, 0); L.append(q); return grup(L, konum, aci)


def tup_kan(konum, renk='#8E1420', kapak='#7A4FB0', egim=0, h=.075, dolu=.62):
    L = [donel('tp', [(0, .0002)] + [(.0062 * sin(t), .0062 * (1 - cos(t))) for t in np.linspace(.2, pi / 2, 8)] + [(.0062, h), (.0054, h)] + [(.0054, .0070), (.0040, .0025), (0, .0012)], cam(), 48), donel('kn', [(0, .0014), (.0040, .0028), (.0053, .0070), (.0053, h * dolu), (0, h * dolu)], mal('kan', hx(renk), puruz=.15, ss=.2, sso=.001, cila=.6), 48), donel('kp', [(0, h - .008), (.0052, h - .008), (.0052, h - .001), (.0082, h - .001), (.0082, h + .014), (.0072, h + .016), (0, h + .016)], m_(kapak, .55), 48)]; e = grup(L, konum); e.rotation_euler = (0, rad(egim), 0); return e


def kilit(konum, aci=0, olcek=1.0, renk='#E3B04B'):
    g = levha('g', dis_dik(.070, .058, .012, 260), .026, .006, m=metal(renk, .28), nr=30, yan=5, kenar_k=0); cevir(g, 'X', 90); g.location = (0, .013, .029); L = [g, tup('h', [(.022 * cos(t), 0, .072 + .024 * sin(t)) for t in np.linspace(0, pi, 40)], .0056, metal('#C9CDD6', .2), 20, 0), silindir((.022, 0, .050), (.022, 0, .073), .0056, .0056, metal('#C9CDD6', .2)), silindir((-.022, 0, .050), (-.022, 0, .073), .0056, .0056, metal('#C9CDD6', .2)), kure(.0062, (0, -.0125, .034), (1, .35, 1), m_('#3A2A14', .6), 24), kutu((0, -.0128, .024), (.0050, .0030, .016), m_('#3A2A14', .6), .001)]; return grup(L, konum, aci, olcek)


def mikrofon(konum, olcek=1.0):
    b = donel('bs', [(.0, .155)] + [(.030 * sin(t), .125 + .030 * -cos(t)) for t in np.linspace(pi, .75, 24)] if 0 else [(0, .095)] + [(.030 * sin(t), .125 - .030 * cos(t)) for t in np.linspace(.6, pi, 40)][:-1] + [(0, .155)], mal('tel', hx('#C9CDD6'), puruz=.3, metal=.9, kab=[('voronoi', 330, 1)]), 96)
    L = [b, donel('gv', [(0, .035), (.012, .035), (.020, .095), (.0225, .104), (.0205, .110), (0, .110)], mal('gvd', hx('#2D3342'), puruz=.35, cila=.4), 64), donel('hl', [(.0225, .103), (.0305, .110), (.0305, .118), (.0225, .112)], mal('hl', hx('#E8684A'), puruz=.35, cila=.4), 64), silindir((0, 0, .006), (0, 0, .040), .0040, .0040, metal()), donel('tb', [(0, 0), (.045, 0), (.047, .003), (.042, .009), (0, .011)], mal('gvd', hx('#2D3342'), puruz=.35, cila=.4), 96)]; return grup(L, konum, 0, olcek)


def laptop(konum, aci=0, olcek=1.0, ekran='#0F1424'):
    m = metal('#C5C9D1', .35); a = kutu((0, 0, .006), (.32, .22, .012), m, .004); k = kutu((0, .012, .0124), (.28, .11, .001), m_('#2D3342', .6), .0005); L = [a, k]; e = kutu((0, 0, .105), (.32, .007, .21), m, .003); d = kutu((0, -.0037, .106), (.306, .0008, .192), mal('ek', hx(ekran), puruz=.55, parlak=.1), 0)
    for o in (e, d): o.data.transform(Matrix.Translation(o.location)); o.location = (0, .108, .008); o.rotation_euler.x = rad(-14); L.append(o)
    return grup(L, konum, aci, olcek)


def defter(konum, aci=0, en=.13, boy=.18, renk='#2E6F78'):
    L = [kutu((0, 0, .003), (en, boy, .006), m_(renk, .7), .002), kutu((.002, 0, .010), (en - .008, boy - .006, .010), m_('#F6F0E2', .9), .001), kutu((0, 0, .0165), (en, boy, .003), m_(renk, .7, kab=[('gurultu', 500, .2)]), .0014), kutu((en * .36, 0, .0186), (.007, boy * 1.002, .001), m_('#E8A23C', .7), .0004)]; return grup(L, konum, aci)


def fincan(konum, renk='#F4EFE6', sivi='#2A1408', olcek=1.0, kopuk=None):
    r, h = .038, .062; d = [(r * .62, .001), (r * .80, .006), (r * .94, h * .45), (r, h), (r * .985, h + .0016), (r * .945, h), (r * .89, h * .45), (r * .74, .008), (0, .006)]; m = seramik(renk); L = [donel('f', [(0, .001)] + d, m, 96), donel('s', [(0, h * .84), (r * .925, h * .84)], mal('sv', hx(kopuk or sivi), hx(sivi) if kopuk else None, 60, puruz=.12, cila=.8, ss=.1, sso=.002), 64), tup('kl', [(r * .90 + .020 * sin(t), 0, h * .55 + .019 * cos(t)) for t in np.linspace(.15, pi - .15, 26)], .0040, m, 16, 3, bicim=lambda f, t: 1 - .2 * abs(cos(f)))]; return grup(L, konum, 0, olcek)


def cicek(konum, olcek=1.0, renk='#F2C14E', n=7, vazo='#5B8FB9'):
    L = [donel('vz', [(0, .001), (.022, .001), (.034, .02), (.036, .045), (.020, .085), (.018, .100), (.022, .108), (.019, .108), (.015, .098), (.0, .09)], seramik(vazo), 96)]; R = np.random.default_rng(5); y = mal('sp', hx('#5F8F4A'), puruz=.6); t = mal('ta', hx(renk), puruz=.6, ss=.3, sso=.002); g = m_('#8A5A20', .9)
    for i in range(n):
        a = 2 * pi * i / n + R.uniform(-.3, .3); e = R.uniform(.05, .5); u = V((cos(a) * sin(e), sin(a) * sin(e), cos(e))); b = V((0, 0, .09)); p = b + u * R.uniform(.10, .17); L.append(tup('s', [tuple(b.lerp(p, k)) for k in np.linspace(0, 1, 8)], .0014, y, 8, 1)); q = (u + V((0, -.7, .2))).normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4()
        for k in range(12): w = 2 * pi * k / 12; o = kure(1, (0, 0, 0), (.0105, .0048, .0014), t, 14); o.matrix_world = Matrix.Translation(p) @ q @ Matrix.Rotation(w, 4, 'Z') @ Matrix.Translation((.0135, 0, 0)) @ Matrix.Diagonal((1, 1, 1, 1)); L.append(o)
        o = kure(.0065, (0, 0, 0), (1, 1, .6), g, 16); o.matrix_world = Matrix.Translation(p) @ q; L.append(o)
    return grup(L, konum, 0, olcek)


def filiz(konum, boy=.10, yaprak=4, saksi_renk='#D98E6A', olcek=1.0): return saksi(konum, olcek, saksi_renk, '#5C9A58', 3 + yaprak, yaprak, boy)


# ---------------------------------------------------------------- doğa
def agac(konum, h=1.0, renk='#5E9A54', govde='#7A5233', tohum=1):
    L = [silindir((0, 0, 0), (0, 0, h * .42), h * .035, h * .024, m_(govde, .9))]; R = np.random.default_rng(tohum); m = mal('yp', hx(renk), hx('#3F7A48'), 8 / h, puruz=.8, ss=.2, sso=.02, kab=[('voronoi', 40 / h, 1), ('gurultu', 26 / h, 1)])
    for i in range(7): a = R.uniform(0, 6.3); q = R.uniform(0, .17) * h; o = kure(R.uniform(.15, .22) * h, (q * cos(a), q * sin(a), h * R.uniform(.48, .86)), (1, 1, .9), m, 40); boz(o, .05 * h, 6 / h, 4); L.append(o)
    return grup(L, konum)


def tepe(merkez, r, h, renk, renk2=None, n=140, oy=.08, tohum=1, plato=None):
    """Yumuşak tepe (yükselti alanı)."""
    KO, F = [], []
    for i in range(n):
        for j in range(n):
            x, y = (i / (n - 1) * 2 - 1), (j / (n - 1) * 2 - 1); d = math.hypot(x, y); z = max(0, 1 - d) ** 2 * (3 - 2 * max(0, 1 - d)); z += oy * noise.fractal(V((x * 2.4, y * 2.4, tohum)), 1, 2, 5) * min(1, max(0, 1.2 - d) * 2)
            KO.append((merkez[0] + x * r, merkez[1] + y * r, merkez[2] + z * h))
    for i in range(n - 1):
        for j in range(n - 1): a = i * n + j; F.append((a, a + n, a + n + 1, a + 1))
    return orgu('tepe', KO, F, mal('ot', hx(renk), hx(renk2) if renk2 else None, 3 / r, puruz=.95, kab=[('gurultu', 60 / r, .6)]))


def bayrak(konum, h=.3, renk='#E8684A'):
    KO, F = [], []; n = 24
    for i in range(n + 1): t = i / n; KO += [(t * h * .55, .035 * h * sin(t * 7), h * .98 - .10 * h * t * .3), (t * h * .55, .035 * h * sin(t * 7 + .3), h * .62 + .03 * h * t)]
    for i in range(n): F.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    b = orgu('by', KO, F, kumas(renk, None, 300 / max(h, .1) * .1, .1)); b.modifiers.new('k', 'SOLIDIFY').thickness = .004 * h; return grup([silindir((0, 0, 0), (0, 0, h), .014 * h, .010 * h, m_('#F6F1E6', .5)), kure(.022 * h, (0, 0, h), m=metal('#E3C27A')), b], konum)


def yatak(konum=(0, 0, 0), ort='#5E7FA8', carsaf='#F1ECE2', basligi='B07B4A', dolu=None, en=1.0):
    """Baş ucu +y'de tek kişilik yatak: başlık, şilte, yastık, yorgan (dolu: altındaki bedenin nokta bulutu)."""
    kutu((0, 0, .16), (en + .04, 2.04, .18), ahsap(basligi, (1.2, 14, 14)), .02); kutu((0, .03, .34), (en, 1.96, .20), kumas(carsaf, None, 200, .1), .06); kutu((0, 1.05, .55), (en + .08, .05, .95), ahsap(basligi, (14, 14, 1.2)), .02)
    ys = levha('yst', dis_dik(.66, .42, .12, 300), .13, .06, lambda x, y: .012 * noise.noise(V((x * 8, y * 8, 2))) - .035 * math.exp(-(x * x + y * y) / .012), m=kumas('#FBF8F2', None, 300, .1), nr=70, yan=6, kenar_k=0); ys.location = (0, .74, .43)
    n, k = 150, 190; X = np.linspace(-en / 2 - .07, en / 2 + .07, n); Y = np.linspace(-1.00, .40, k); Z = np.full((n, k), .478)
    if dolu is not None:
        P = np.asarray(dolu) - np.array(konum); ix = np.clip(((P[:, 0] - X[0]) / (X[-1] - X[0]) * (n - 1)).astype(int), 0, n - 1); iy = np.clip(((P[:, 1] - Y[0]) / (Y[-1] - Y[0]) * (k - 1)).astype(int), 0, k - 1); ok = (P[:, 1] < Y[-1] + .02); np.maximum.at(Z, (ix[ok], iy[ok]), P[ok, 2] + .040)
        for _ in range(9): Z = np.maximum.reduce([Z, np.roll(Z, 1, 0) - .0015, np.roll(Z, -1, 0) - .0015, np.roll(Z, 1, 1) - .0015, np.roll(Z, -1, 1) - .0015])
        for _ in range(34): Z[1:-1, 1:-1] = (Z[1:-1, 1:-1] * 2 + Z[:-2, 1:-1] + Z[2:, 1:-1] + Z[1:-1, :-2] + Z[1:-1, 2:]) / 6
    KO, F = [], []
    for i in range(n):
        for j in range(k):
            x, y = X[i], Y[j]; d = max(0, abs(x) - en / 2 + .02); z = Z[i, j] - d * 2.4 - (d > 0) * .02 + .016 * noise.fractal(V((x * 3.4, y * 3.4, 4)), 1, 2, 4) + .010 * sin(y * 9 + 3 * noise.noise(V((x * 2, y * 2, 1)))); KO.append((x, y, z))
    for i in range(n - 1):
        for j in range(k - 1): a = i * k + j; F.append((a, a + k, a + k + 1, a + 1))
    y = orgu('yorgan', KO, F, kumas(ort, None, 160, .12)); y.modifiers.new('k', 'SOLIDIFY').thickness = .03; kt = kutu((0, .36, .475), (en + .10, .20, .035), kumas('#FBF8F2', None, 300, .1), .015)
    if dolu is not None: bpy.data.objects.remove(kt)
    return y


def pencere(x, y, z, en=.9, boy=1.2, gok='#BFE0F2', guc=1.6, cerceve='F6F4EF', perde='#F0E4D0'):
    """Arka duvarda pencere: ışıyan gök, çerçeve, perde."""
    kutu((x, y - .004, z), (en, .006, boy), parlayan(gok, guc), 0); c = duz('cr', cerceve, .5)
    for a, b, w in ((x - en / 2, z, (.05, .05, boy + .05)), (x + en / 2, z, (.05, .05, boy + .05)), (x, z, (.035, .04, boy)), (x, z - boy / 2, (en + .05, .05, .05)), (x, z + boy / 2, (en + .05, .05, .05)), (x, z + boy * .12, (en, .04, .035))): kutu((a, y - .02, b), w, c, .004)
    kutu((x, y - .06, z - boy / 2 - .035), (en + .18, .14, .03), c, .005)
    if perde:
        for s in (-1, 1):
            KO, F = [], []; n, k = 60, 12; w = en * .34
            for i in range(n):
                for j in range(k): t = i / (n - 1); u = j / (k - 1); KO.append((x + s * (en * .62 - w * t * (1 - .25 * sin(pi * u))), y - .10 + .022 * sin(t * 26), z + boy * .62 - u * boy * 1.32))
            for i in range(n - 1):
                for j in range(k - 1): a = i * k + j; F.append((a, a + 1, a + k + 1, a + k))
            orgu('perde', KO, F, kumas(perde, None, 200, .1))
        silindir((x - en * .72, y - .10, z + boy * .63), (x + en * .72, y - .10, z + boy * .63), .012, .012, metal('#D9B26A'))


def kapi(x=0, y=.62, acik=62, renk='#E8A25C', pervaz='#F3EDE1', en=.42, boy=.92, z=-.32):
    """Aralık duran kapı; arkasından ışık gelir."""
    kutu((x, y + .02, z + boy / 2), (en + .09, .05, boy + .05), duz('pv', pervaz, .5), .006); kutu((x, y - .006, z + boy / 2 - .02), (en, .012, boy), parlayan('#FFD9A0', 1.6), 0); k = kutu((0, 0, 0), (en, .025, boy), duz('kapi', renk, .45), .004); L = [k]
    for a, b in ((boy * .24, boy * .34), (-boy * .22, boy * .36)): L.append(kutu((0, -.013, a), (en * .66, .008, b), duz('kapi2', renk, .45), .004))
    L.append(silindir((en * .40, -.013, 0), (en * .40, -.05, 0), .007, .007, metal('#E8C77A'))); L.append(kure(.016, (en * .40, -.058, 0), m=metal('#E8C77A')))
    for o in L: o.location.x += en / 2
    return grup(L, (x - en / 2, y - .02, z + boy / 2), -acik)
