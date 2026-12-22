# Paketsiz tatlı, kek, kurabiye ve sandviçlerin kendi üretimimiz görselleri; ürünlerle aynı ışık, kamera ve gölge (22 Aralık 2026).
# Zincir ya da marka ürününün kopyası değildir: aynı türün sade, genel hâli. Kitaplık ve son işlem urun.py'de.
#   python tools/render/tatli.py [tür ...] [--cikti img/urun/tur] [--buyuk img/uretim] [--boyut 800] [--ornek 64]
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import urun
from urun import *
from mathutils import kdtree
TUR.clear()

# ---------------------------------------------------------------- süs parçaları
KREMA = lambda c='#F4EADA', d=None: mal('krema', hx(c), hx(d) if d else None, puruz=.42, ss=.45, ssr=(1, .85, .7), sso=.05, cila=.06, kab=[('gurultu', 9, .10)])
def rozet(m, r=.22, h=.30, dis=7):
    H = []
    for j in range(34):
        t = j / 33; q = r * ((1 - t) ** .62 * (1 + .18 * sin(t * 3.2 * pi)) if t < 1 else 0)
        H.append([(0, 0, h)] if t == 1 else [(q * (1 + .16 * cos(dis * a - 5.5 * t)) * cos(a), q * (1 + .16 * cos(dis * a - 5.5 * t)) * sin(a), h * t) for a in (2 * pi * i / 140 for i in range(140))])
    return halkalar('rozet', [[(0, 0, 0)]] + H, m)
def cilek(r=.21, yarim=False):
    m = mal('cilek', hx('#C8141C'), hx('#B00D18'), 3, puruz=.26, ss=.5, ssr=(1, .12, .1), sso=.05, cila=.35); t = mal('cekirdek', hx('#E9C15A'), puruz=.4); y = mal('yaprak', hx('#4E8A2C'), hx('#3C7220'), 5, puruz=.55, ss=.2, sso=.02)
    P = [(0, 1.30), (.10, 1.29), (.24, 1.20), (.42, 1.02), (.60, .78), (.76, .50), (.82, .26), (.76, .08), (.58, -.02), (.25, -.03), (0, -.01)]
    u = np.linspace(0, len(P) - 1, 48); g = donel('c', [(max(0, float(np.interp(k, range(len(P)), [p[0] for p in P]))) * r, float(np.interp(k, range(len(P)), [p[1] for p in P])) * r) for k in u], m, 64); L = [kes(g, -1, 1, -1, 0) if yarim else g]
    for i in range(70):
        z = .08 + 1.08 * (i + .5) / 70; a = i * 2.4; q = float(np.interp(-z, [-p[1] for p in P[:7]], [p[0] for p in P[:7]]))
        if yarim and sin(a) > -.05: continue
        s = kure(.011 * r / .21, (0, 0, 0), (.7, .35, 1), t, 5); s.matrix_world = Matrix.Translation((q * r * .995 * cos(a), q * r * .995 * sin(a), z * r)) @ Matrix.Rotation(a + pi / 2, 4, 'Z'); uygula(s); L.append(s)
    for i in range(0 if yarim else 6):
        a = 2 * pi * i / 6; L.append(tup('y', [(r * s * .85 * cos(a), r * s * .85 * sin(a), -.03 * r - .10 * r * sin(s * 3)) for s in np.linspace(0, 1, 9)], lambda q: .15 * r * sin(pi * min(.97, .25 + .75 * q)) , y, 8, 2, bicim=lambda f, q: .35 + .65 * abs(cos(f))))
    return birles(L)
def cilek_yarim(r=.21):
    k = cilek(r, True); d = mal('et', hx('#F0716C'), hx('#F7B8AE'), 5, puruz=.3, ss=.5, ssr=(1, .3, .25), sso=.05, cila=.3)
    P = [(x * r * .97, .004, z * r) for x, z in [(0, 1.27), (.24, 1.17), (.42, 1.0), (.60, .76), (.75, .50), (.80, .26), (.72, .09), (.5, 0), (0, 0), (-.5, 0), (-.72, .09), (-.80, .26), (-.75, .5), (-.6, .76), (-.42, 1), (-.24, 1.17)]]
    return birles([k, orgu('d', P, [tuple(range(len(P)))], d, duz=False)])
def visne(r=.15):
    m = mal('visne', hx('#7A0A18'), puruz=.10, ss=.5, ssr=(1, .1, .1), sso=.05, cila=.8); s = mal('sap', hx('#5E7A2A'), puruz=.5); return birles([kure(r, (0, 0, r * .95), (1, 1, .95), m, 24), tup('s', [(.10 * t * t, 0, r * 1.75 + .34 * t) for t in np.linspace(0, 1, 14)], .011, s, 8, 2)])
def parca(m, n=5, r=.04):
    """Kırık kuruyemiş, bisküvi ya da çikolata kırıntısı şablonları"""
    L = []
    for i in range(n): o = kure(r * rnd.uniform(.7, 1.2), (0, 0, 0), (1, rnd.uniform(.6, .9), rnd.uniform(.45, .8)), m, 8); L.append(boz(o, r * .45, 12, 2))
    return L
def dilim_disk(m, r, h=.05, kab=None): return levha('disk', dis_daire(r, 120, .02), h, .012, m=m, nr=16, kenar_k=0)
def muz(): return mal('muz', hx('#EDD28A'), hx('#DDB45C'), 9, puruz=.4, ss=.4, ssr=(1, .8, .4), sso=.05, cila=.15)
RENK = {'fistik': ('#8FA544', '#6E8A2E'), 'findik': ('#D9A868', '#B97F40'), 'ceviz': ('#C08A50', '#94602E'), 'krokan': ('#D9953C', '#B66F1F'), 'lotus': ('#B8692C', '#96501C'), 'hindistan': ('#F6F1E6', '#EDE4D2'), 'cikolata': ('#4A2412', '#371808'), 'badem': ('#EBCB98', '#D9AE70'), 'kadayif': ('#D99A3E', '#BE7A24'), 'beyaz': ('#F0E0BC', '#E6D2A6'), 'kestane': ('#9A6236', '#7C4822'), 'hashas': ('#2A2F3C', '#1C2029'), 'kakao': ('#54301A', '#3F2110'), 'susam': ('#EBD3A0', '#DDBE80'), 'yaban': ('#2B3560', '#4A5B8C'), 'ekmek': ('#E8CB94', '#D8B272'), 'limon': ('#F0CB2E', '#E0B21C')}
def km(ad): a, b = RENK[ad]; return mal(ad, hx(a), hx(b), 9, puruz=.6, ss=.2, sso=.02, rast=(.008, .08, .15), kab=[('gurultu', 30, .3)])
def serpis(o_noktalar, m, r=.035, adet=5, donme=True):
    S = parca(m, adet, r); [kopya(rnd.choice(S), p, [rnd.uniform(0, 360) for _ in range(3)], rnd.uniform(.7, 1.25)) for p in o_noktalar]; sil(*S)

# ---------------------------------------------------------------- pasta dilimi
ACI, YAR = math.radians(44), 2.15
def sektor(pay=0, n=560):
    """Dilim çevresi: sivri ucu solda, uzun kesiti kameraya bakar; ağırlık merkezi (0, 0)."""
    P = [(0, 0), (YAR, 0)] + [(YAR * cos(ACI * i / 24), YAR * sin(ACI * i / 24)) for i in range(1, 25)]; gx = 2 * YAR * sin(ACI / 2) / (3 * ACI / 2); gx, gy = gx * cos(ACI / 2), gx * sin(ACI / 2)
    P = [(x - gx, y - gy) for x, y in P]; Q = P + [P[0]]; uz = [0]
    for a, b in zip(Q, Q[1:]): uz.append(uz[-1] + math.dist(a, b))
    C = [(float(np.interp(uz[-1] * i / n, uz, [p[0] for p in Q])), float(np.interp(uz[-1] * i / n, uz, [p[1] for p in Q]))) for i in range(n)]
    return [(x + pay * x / (math.hypot(x, y) or 1), y + pay * y / (math.hypot(x, y) or 1)) for x, y in C], (gx, gy)
def icinde(x, y, pay=.12):
    """Merkezlenmiş (x, y) noktası dilimin üstünde mi (kenardan pay kadar içeride)"""
    _, (gx, gy) = sektor(0, 8); x += gx; y += gy; r = math.hypot(x, y); a = math.atan2(y, x)
    return y > pay and x * sin(ACI) - y * cos(ACI) > pay and r < YAR - pay
def ustte(n, pay=.10):
    L = []
    while len(L) < n:
        x, y = rnd.uniform(-1.6, 1.0), rnd.uniform(-.8, 1.0)
        if icinde(x, y, pay): L.append((x, y))
    return L
def kat_kek(c, dis, h, z, benek=None):
    o = levha('kek', dis, h, .012, m=kek_m(*c, **({'benek': (hx(RENK[benek][0]), 14, .62)} if benek else {})), nr=60, yan=max(6, int(h * 55)), kenar_k=0); gozenek(o, .024, 12); o.location.z = z; uygula(o); return o
def kat_krem(c, dis, h, z, m=None):
    o = levha('kr', dis, h, min(.03, h * .3), m=m or KREMA(c), nr=24, yan=8, kenar_k=0); boz(o, .010, 4); o.location.z = z; uygula(o); return o
def pasta(katlar, ust, sus=None, kap=None, h_ust=.07, dis=None):
    """katlar: [('k', (renk, renk2)[, benek], kalınlık) ya da ('c', renk, kalınlık) ya da ('m', malzeme, kalınlık)]; ust: üst kaplama rengi ya da malzemesi; kap: yay tarafının rengi"""
    D = dis or sektor()[0]; z = 0
    for k in katlar:
        h = k[-1]
        if k[0] == 'k': kat_kek(k[1], D, h, z, k[2] if len(k) > 3 else None)
        elif k[0] == 'c': kat_krem(k[1], D, h, z)
        else: o = levha('m', D, h, .012, m=k[1], nr=50, yan=max(5, int(h * 40)), kenar_k=0); gozenek(o, .016, 16); o.location.z = z; uygula(o)
        z += h
    if ust: kat_krem(None, sektor(.012)[0] if not dis else [(x * 1.008, y * 1.012) for x, y in dis], h_ust, z - .004, ust if not isinstance(ust, str) else KREMA(ust)); z += h_ust - .004
    if kap and not dis:  # yay kaplaması
        _, (gx, gy) = sektor(0, 8); n = 60; A = [ACI * i / n for i in range(n + 1)]
        P = [((YAR - .02) * cos(a) - gx, (YAR - .02) * sin(a) - gy) for a in A]; Q = [((YAR + .06) * cos(a) - gx, (YAR + .06) * sin(a) - gy) for a in A]; H = [[(x, y, w) for x, y in P] + [(x, y, w) for x, y in reversed(Q)] for w in np.linspace(0, z - .02, 20)]
        o = halkalar('kap', H, kap if not isinstance(kap, str) else KREMA(kap)); boz(o, .012, 4)
    if sus: sus(z)
    bpy.context.view_layer.update()
    for o in bpy.context.scene.objects: o.matrix_world = Matrix.Rotation(math.radians(20 if not dis else 24), 4, 'Z') @ o.matrix_world
VAN, KAK, RED, HAV, YES = ('#EFCB7E', '#E3B65E'), ('#4A2816', '#3A1E10'), ('#A02227', '#8A181E'), ('#B26A2C', '#9A5520'), ('#A9B45C', '#93A046')
def ara(kek, krem, n=3, k=.21, c=.09, benek=None):
    L = []
    for i in range(n): L.append(('k', kek, benek, k) if benek else ('k', kek, k)); i < n - 1 and L.append(('c', krem, c))
    return L
def arka(z, f, n=2):
    """Yay kenarına yakın n süs"""
    _, (gx, gy) = sektor(0, 8)
    for i in range(n): a = ACI * (i + .5) / n; f((1.78 * cos(a) - gx, 1.78 * sin(a) - gy, z), i)
def kirinti(ad, n=150, r=.035, pay=.05): return lambda z: serpis([(x, y, z + .008) for x, y in ustte(n, pay)], km(ad), r)
def meyveli(yap, n=3, donus=(0, 0, 0), yer_=None):
    def f(z):
        s = yap(); N = yer_ or [(-.05, .02), (.52, -.10), (.50, .42), (-.55, -.18), (.12, .30)]
        for i, (x, y) in enumerate(N[:n]): kopya(s, (x, y, z + (.15 if donus[0] == 90 else 0)), (donus[0], donus[1], donus[2] + 70 * i))
        sil(s)
    return f
def hep(*F): return lambda z: [f(z) for f in F]
def rozetler(c='#F6EEE0', ust=None, n=2):
    def f(z):
        m = KREMA(c)
        def koy(p, i):
            yer(rozet(m, .21, .27), p)
            if ust: yer(ust(), (p[0], p[1], p[2] + .22), (0, 0, 60 * i))
        arka(z, koy, n)
    return f
def sos(c, **k): return mal('sos', hx(c), puruz=.12, ss=.35, ssr=(1, .4, .2), sso=.05, cila=.5, **k)
def bog(): return bogurtlen(mal('ahududu', hx('#C2183A'), hx('#A80F2C'), 6, puruz=.32, ss=.6, ssr=(1, .15, .15), sso=.05), .16)
def bogkara(): return bogurtlen(mal('bogurtlen', hx('#2A1030'), hx('#3C1638'), 6, puruz=.2, ss=.4, ssr=(1, .15, .3), sso=.04, cila=.4), .17)
def yab(): return yaban(mal('yaban', hx('#2B3560'), hx('#4A5B8C'), 5, puruz=.5, kab=[('gurultu', 20, .1)]))
def P(ad, katlar, ust, sus=None, kap=None, acik='', **k): tur(ad, 27, 0, .86, acik, True)(lambda: pasta(katlar() if callable(katlar) else katlar, ust() if callable(ust) else ust, sus, kap, **k))

P('pasta-meyveli', ara(VAN, '#F6EEE0'), '#F8F1E5', hep(meyveli(cilek_yarim, 1, (90, 0, 20), [(-.45, -.22)]), meyveli(cilek, 1, (0, 0, 0), [(.50, .22)]), meyveli(yab, 4, yer_=[(.05, -.05), (.12, .22), (-.12, .10), (.62, -.16)]), meyveli(bog, 1, yer_=[(.28, -.12)])), '#F8F1E5', 'Meyveli, kremalı bir dilim yaş pasta')
P('pasta-cikolatali', ara(KAK, '#5A3018'), lambda: sos('#2E1408'), rozetler('#5E331B', None), '#4A2612', 'Bir dilim çikolatalı pasta')
P('pasta-karamelli', ara(KAK, '#D9A866'), lambda: sos('#B5691E'), hep(rozetler('#E3BC84'), kirinti('krokan', 40, .04, .2)), '#D9A866', 'Bir dilim karamelli pasta')
P('pasta-frambuazli', ara(VAN, '#E9A9B4'), '#F3D4D6', hep(meyveli(bog, 5)), '#F3D4D6', 'Bir dilim frambuazlı pasta')
P('pasta-cilekli', ara(VAN, '#F6EEE0', 3, .21, .11), '#F8F1E5', hep(meyveli(cilek_yarim, 3, (90, 0, 25), [(-.45, -.20), (.10, .02), (.60, -.08)]), meyveli(cilek, 1, yer_=[(.52, .42)])), '#F8F1E5', 'Bir dilim çilekli pasta')
P('pasta-muzlu', ara(VAN, '#F3E3B4'), '#F6EBD2', lambda z: [kopya(s, (x, y, z), (8, 0, 60 * i)) or 0 for s in [dilim_disk(muz(), .19, .06)] for i, (x, y) in enumerate([(-.5, -.2), (-.05, -.02), (.38, -.16), (.30, .28), (.72, .22)])] and None, '#F6EBD2', 'Bir dilim muzlu pasta')
P('pasta-fistikli', ara(YES, '#DDE0B4'), '#E3E5C0', kirinti('fistik', 420, .036), '#CDD39A', 'Bir dilim Antep fıstıklı pasta')
P('pasta-findikli', ara(KAK, '#C79A68'), '#C9A070', hep(kirinti('findik', 330, .04), rozetler('#B98552')), '#C9A070', 'Bir dilim fındıklı pasta')
P('pasta-krokanli', ara(VAN, '#EBCB94'), '#F0D9AE', kirinti('krokan', 420, .038), '#E9C78C', 'Bir dilim krokanlı pasta')
P('pasta-lotuslu', ara(('#B8743A', '#A2622C'), '#EAD0A4'), lambda: sos('#B06A2A'), hep(kirinti('lotus', 170, .035), rozetler('#EAD3AC')), '#E2BF8C', 'Karamelize bisküvili bir dilim pasta')
P('pasta-kahveli', ara(('#A87442', '#946030'), '#E0C49C'), '#D8B88C', hep(kirinti('kakao', 60, .02), rozetler('#EAD8BC')), '#D8B88C', 'Bir dilim kahveli pasta')
P('pasta-beyaz-cikolatali', ara(VAN, '#F4E8CC'), '#F5EAD0', kirinti('beyaz', 300, .045), '#F5EAD0', 'Bir dilim beyaz çikolatalı pasta')
P('pasta-kara-orman', ara(KAK, '#F4ECE0', 3, .20, .13), '#F6EFE4', hep(kirinti('cikolata', 220, .038, .06), rozetler('#F6EFE4', visne)), '#F6EFE4', 'Vişneli, kremalı bir dilim kara orman pastası')
P('pasta-visneli', ara(KAK, '#B0384A'), lambda: sos('#6E0A1A'), hep(meyveli(visne, 4), ), '#F0E4D8', 'Bir dilim vişneli pasta')
P('pasta-kestaneli', ara(('#8A5A34', '#754826'), '#D9B98E'), '#C79E6C', hep(kirinti('kestane', 160, .04), rozetler('#D9B98E')), '#C79E6C', 'Bir dilim kestaneli pasta')
P('pasta-ananasli', ara(VAN, '#F6EEDA'), '#F8F1E0', lambda z: serpis([(x, y, z + .03) for x, y in ustte(34, .14)], mal('ananas', hx('#F5CF3A'), hx('#E9B820'), 6, puruz=.25, ss=.5, ssr=(1, .7, .1), sso=.05, cila=.4), .085), '#F8F1E0', 'Bir dilim ananaslı pasta')
P('pasta-mangolu', ara(VAN, '#F9D88C'), lambda: sos('#F29A12'), lambda z: serpis([(x, y, z + .03) for x, y in ustte(16, .18)], mal('mango', hx('#F7A81E'), hx('#EE920E'), 6, puruz=.25, ss=.5, ssr=(1, .5, .1), sso=.05, cila=.4), .095), '#F9E3B4', 'Bir dilim mangolu pasta')
P('pasta-orman-meyveli', ara(VAN, '#D9A6BC'), '#F2DCE2', hep(meyveli(bog, 2, yer_=[(-.40, -.16), (.42, .10)]), meyveli(bogkara, 2, yer_=[(.05, .02), (.62, -.12)]), meyveli(yab, 4, yer_=[(-.12, -.16), (.22, -.14), (.24, .28), (.62, .42)])), '#F2DCE2', 'Orman meyveli bir dilim pasta')
P('pasta-balli-cevizli', lambda: ara(('#C98A44', '#B47430'), '#F0DFBC', 7, .085, .055), '#EAD2A4', kirinti('ceviz', 360, .036), '#E3C48E', 'Ballı, cevizli, çok katlı bir dilim pasta')
P('pasta-snickers', lambda: [('k', KAK, .24), ('c', '#D9A866', .10), ('k', KAK, .24), ('c', '#B5691E', .09)], lambda: sos('#4A2410'), kirinti('findik', 110, .055, .08), '#4A2612', 'Karamelli, yer fıstıklı bir dilim pasta')
P('pasta-mousse', lambda: [('k', KAK, .16), ('c', '#4A2614', .26), ('c', '#8A5430', .24), ('c', '#EBD9B8', .22)], lambda: sos('#EBD9B8'), kirinti('cikolata', 60, .035, .15), None, 'Üç katlı bir dilim çikolatalı mus pasta')
P('pasta-havuclu', lambda: ara(HAV, '#F6EEDE', 2, .34, .12, 'ceviz'), '#F7F0E2', kirinti('ceviz', 90, .045, .1), '#F7F0E2', 'Kremalı bir dilim havuçlu kek')
P('pasta-red-velvet', ara(RED, '#F6EEE2'), '#F8F1E6', lambda z: serpis([(x, y, z + .01) for x, y in ustte(150, .06)], mal('kirmizi', hx('#A02227'), hx('#8A181E'), 5, puruz=.9), .028), '#F8F1E6', 'Bir dilim kırmızı kadife pasta')
PEY = lambda c='#F3E3B8', d='#EBD49C': mal('peynirli', hx(c), hx(d), 3, puruz=.55, ss=.35, ssr=(1, .8, .5), sso=.05, kab=[('gurultu', 14, .18), ('gurultu', 60, .12)])
TAB = lambda c='#B8783A', d='#96581F': mal('taban', hx(c), hx(d), 14, puruz=.85, kab=[('gurultu', 40, .6), ('voronoi', 30, .4)])
def CK(ad, ust, sus, acik, pey=('#F3E3B8', '#EBD49C'), tab=('#B8783A', '#96581F')): P(ad, lambda: [('m', TAB(*tab), .16), ('m', PEY(*pey), .74)], ust, sus, None, acik, h_ust=.06)
CK('cheesecake-sade', lambda: mal('ust', hx('#E9C078'), hx('#DBA654'), 2, puruz=.4, ss=.3, sso=.04), None, 'Bir dilim vanilyalı cheesecake')
CK('cheesecake-fistikli', lambda: sos('#8E9E3A'), kirinti('fistik', 200, .036), 'Bir dilim fıstıklı cheesecake')
CK('cheesecake-bogurtlenli', lambda: sos('#4A1236'), meyveli(bogkara, 5), 'Bir dilim böğürtlenli cheesecake')
CK('cheesecake-balkabakli', lambda: mal('ust', hx('#E08A2A'), hx('#CF7418'), 3, puruz=.35, ss=.3, sso=.04), rozetler('#F6EEE0'), 'Bir dilim bal kabaklı cheesecake', ('#E9A75A', '#DE9240'))
CK('cheesecake-cikolatali', lambda: sos('#331609'), kirinti('cikolata', 60, .04, .15), 'Bir dilim çikolatalı cheesecake', ('#7A4A2C', '#6B3E22'), ('#4A2816', '#331808'))
def kadayif(z):
    m = km('kadayif')
    for x, y in ustte(170, .04): a = rnd.uniform(0, 6.3); L = rnd.uniform(.08, .16); tup('t', [(x + L * t * cos(a + .8 * t), y + L * t * sin(a + .8 * t), z + .01 + rnd.uniform(0, .05) + .03 * sin(3 * t)) for t in np.linspace(-1, 1, 7)], .010, m, 6, 1)
CK('cheesecake-kadayifli', '#F0DDB0', kadayif, 'Kadayıflı bir dilim cheesecake')
# Kare dilimler
def KARE(ad, katlar, ust, sus, acik, w=1.75, d=1.05, h_ust=.05): P(ad, katlar, ust, sus, None, acik, h_ust=h_ust, dis=dis_dik(w, d, .03, 560))
def kare_serp(ad, n=120, r=.035, w=1.6, d=.92): return lambda z: serpis([(rnd.uniform(-w / 2, w / 2), rnd.uniform(-d / 2, d / 2), z + .008) for _ in range(n)], km(ad), r)
KARE('pasta-opera', lambda: ara(('#9A6636', '#845226'), '#4A2614', 5, .085, .075), lambda: sos('#2A1106'), None, 'Kahveli, çikolatalı bir dilim opera pasta')
KARE('islak-kek', [('k', KAK, .52)], lambda: sos('#3A1A0C'), kare_serp('hindistan', 140, .022), 'Bir dilim ıslak kek')
KARE('brownie-beyaz', [('k', ('#E3B870', '#D4A254'), 'beyaz', .50)], lambda: mal('kabuk', hx('#D9A658'), hx('#C68E3E'), 4, puruz=.4, cila=.2, kab=[('voronoi', 9, .4)]), kare_serp('beyaz', 16, .06), 'Beyaz çikolatalı brownie dilimi', 1.7, 1.05)
KARE('krem-tatli-kare', lambda: [('m', mal('sutlu', hx('#EFE2C8'), hx('#E8D6B4'), 3, puruz=.45, ss=.4, ssr=(1, .85, .6), sso=.05, kab=[('gurultu', 30, .15)]), .55)], '#C98A44', kare_serp('fistik', 40, .03), 'Kare kesilmiş sütlü tatlı')

# ---------------------------------------------------------------- baton kek dilimi
def baton(renk, ek=(), kav='#96531E', ust=None, serpme=None):
    """renk: içi; ek: [(renk adı, adet, boy)]; ust: tepedeki şekerli sos rengi"""
    from functools import reduce
    ic = kek_m(*renk, kavruk=hx(kav)); mm = [(km(a), n, r) for a, n, r in ek]
    def prof(n=360, b=1):
        D = []
        for i in range(n): t = 2 * pi * i / n; c, s = cos(t), sin(t); r = b / (abs(c / .62) ** 5 + abs(s / .52) ** 5) ** .2; D.append((r * c * (1 + .05 * s), r * s + (.13 * (1 - (c * r / .62) ** 2) if s > 0 else 0)))
        return D
    def dilim(k):
        o = levha('d', prof(), k, .02, m=ic, nr=110, yan=max(4, int(k * 40)), kenar_k=0); v = np.array([tuple(x.co) for x in o.data.vertices]); D = np.array(prof(120))
        kd = kdtree.KDTree(2880); [kd.insert((x, y, 0), i) for i, (x, y) in enumerate(prof(2880))]; kd.balance()
        d = np.array([kd.find((x, y, 0))[2] for x, y, _ in v]); o.data.attributes['k'].data.foreach_set('value', np.clip(1.15 - d / .045, 0, 1)); esk = [v.co.copy() for v in o.data.vertices]; gozenek(o, .034, 9)
        for w_, e, dd in zip(o.data.vertices, esk, d):
            if dd < .03: w_.co = e  # kabuk düzgün kalır
        T = [q for q in o.data.polygons if abs(q.normal.z) > .7 and np.sqrt(((np.array(q.center[:2]) - D) ** 2).sum(-1)).min() > .07]; L = [o]
        for m, n, r in mm:
            for q in rnd.sample(T, n): e = boz(kure(r * rnd.uniform(.7, 1.2), (0, 0, 0), (1, .8, .5), m, 9), r * .25, 14); e.matrix_world = Matrix.Translation(q.center) @ Matrix.Rotation(rnd.uniform(0, 6), 4, 'Z'); uygula(e); L.append(e)
        if ust:
            U = [(x * 1.03, y * 1.02 + .035) for x, y in prof(360) if y > .20 + .10 * noise.noise(Vector((x * 5, k, 0)))]; A = [(x * .93, y * .93 - .02) for x, y in reversed(U)]
            L.append(halkalar('u', [[(x, y, z) for x, y in U + A] for z in np.linspace(-.012, k + .012, max(4, int(k * 30)))], sos(ust) if ust != '#F7F0E2' else KREMA(ust)))
            sm = L[-1]; bm = bmesh.new(); bm.from_mesh(sm.data); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary]); bm.to_mesh(sm.data); bm.free()
        return birles(L)
    a = dilim(1.15); a.data.transform(Matrix.Rotation(pi / 2, 4, 'X')); yer(a, (-.25, 1.05, .52), (0, 0, 32)); b = dilim(.28); b.data.transform(Matrix.Rotation(pi / 2, 4, 'X')); yer(b, (.50, -.42, .50), (-14, 0, 32))
def BK(ad, acik, *a, **k): tur(ad, 26, aciklama=acik)(lambda: baton(*a, **k))
BK('kek-limonlu', 'Limonlu, haşhaşlı kek dilimleri', ('#F2D67E', '#E9C660'), [('hashas', 60, .016)], ust='#F6F0DC')
BK('kek-portakalli', 'Portakallı kek dilimleri', ('#EDB452', '#E2A23C'), [], ust='#F0A43A')
BK('kek-cevizli', 'Cevizli kek dilimleri', ('#D9A65C', '#C98F44'), [('ceviz', 34, .06)])
BK('kek-sade', 'Sade kek dilimleri', ('#F0CD80', '#E4BA60'))
BK('kek-findikli', 'Fındıklı kek dilimleri', ('#D8A35C', '#C68C44'), [('findik', 40, .05)])
BK('kek-tahinli', 'Tahinli, susamlı kek dilimleri', ('#D6AC6C', '#C59852'), [('susam', 70, .02)])
BK('kek-yulafli', 'Yulaflı kek dilimleri', ('#C99B60', '#B5854A'), [('ekmek', 60, .035), ('ceviz', 10, .05)])
BK('kek-havuclu', 'Havuçlu, cevizli kek dilimleri', HAV, [('ceviz', 24, .05), ('krokan', 26, .03)])

# ---------------------------------------------------------------- rulo pasta
def rulo(kek, krem, parcalar=None):
    ic = kek_m(*kek, kab=[('voronoi', 13, -1), ('gurultu', 22, 1), ('gurultu', 60, .7)]); kr = KREMA(krem)
    def dilim(L):
        n = 420; T = 2.6; Q = []; b = .148; tk = .100
        for sgn, sira in ((1, range(n)), (-1, range(n - 1, -1, -1))):
            for i in sira: a = 2 * pi * T * i / (n - 1); r = .10 + b * a / (2 * pi) + sgn * tk / 2; Q.append((r * cos(a), r * sin(a)))
        o = halkalar('s', [[(x, y, z) for x, y in Q] for z in np.linspace(-L / 2, L / 2, 14)], ic); bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); N = 2 * n
        for k in (0, 13):
            for i in range(n - 1): bm.faces.new([bm.verts[k * N + q] for q in (i, i + 1, N - 2 - i, N - 1 - i)])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); R = .10 + b * T - .03
        k = halkalar('k', [[(0, 0, -L / 2 + .012)]] + [[(q * cos(2 * pi * i / 120), q * sin(2 * pi * i / 120), z) for i in range(120)] for q, z in ((R * .5, -L / 2 + .012), (R, -L / 2 + .012), (R, L / 2 - .012), (R * .5, L / 2 - .012))] + [[(0, 0, L / 2 - .012)]], kr); G = [o, k]
        if parcalar:
            m = parcalar[0]()
            for _ in range(parcalar[1]): a = rnd.uniform(3, 2 * pi * 1.40); r = .10 + b * (a / (2 * pi) + .5); e = boz(kure(parcalar[2], (r * cos(a), r * sin(a), L / 2 - .02), (1, 1, .5), m, 9), .01, 9); G.append(e)
        g = birles(G); g.data.transform(Matrix.Rotation(pi / 2, 4, 'X')); return g
    yer(dilim(1.5), (-.35, .75, .52), (0, 0, 28)); yer(dilim(.34), (.55, -.62, .50), (-14, 0, 28))
def RL(ad, acik, *a): tur(ad, 26, aciklama=acik)(lambda: rulo(*a))
RL('rulo-muzlu', 'Muzlu, kremalı rulo pasta dilimleri', VAN, '#F5EBD2', (muz, 7, .075))
RL('rulo-cilekli', 'Çilekli, kremalı rulo pasta dilimleri', VAN, '#F8F0E4', (lambda: mal('c', hx('#D42A2E'), hx('#E8615C'), 7, puruz=.3, ss=.5, ssr=(1, .2, .2), sso=.05), 8, .06))
RL('rulo-cikolatali', 'Kakaolu, kremalı rulo pasta dilimleri', KAK, '#F5EBD8', (lambda: mal('c', hx('#3A1C0C'), hx('#5A3018'), 7, puruz=.35, cila=.2), 7, .06))
RL('rulo-matcha', 'Yeşil çaylı, kremalı rulo pasta dilimleri', ('#93A64A', '#7E923A'), '#F6F0E0')

# ---------------------------------------------------------------- donut, muffin, kurabiye
HAMUR = lambda: mal('hamur', hx('#C98740'), hx('#B06C2A'), 3, kavruk=hx('#F0D49A'), puruz=.62, ss=.15, sso=.03, kab=[('gurultu', 30, .3), ('gurultu', 90, .2)])
def halka_donut(R=.62, r=.37):
    H, K = [], []
    for j in range(72):
        f = 2 * pi * j / 72; h = []
        for i in range(160): a = 2 * pi * i / 160; q = R + r * cos(f); h.append((q * cos(a), q * sin(a), .80 * r * sin(f) + .30)); K.append(yum(.22, .02, abs(sin(f) + .08)) * (.9 if cos(f) > 0 else .5))
        H.append(h)
    return halkalar('d', H + [H[0]], HAMUR(), K + K[:160])
def donut_sir(m, R=.62, r=.37):
    H = []; s = rnd.uniform(0, 9)
    for j in range(41):
        h = []
        for i in range(200):
            a = 2 * pi * i / 200; k = .10 + .16 * noise.noise(Vector((cos(a) * 2.6, sin(a) * 2.6, s))); f = pi / 2 + (j / 20 - 1) * (pi / 2 + k); e = r + .035 * (1 - abs(j / 20 - 1) ** 8); q = R + e * cos(f); h.append((q * cos(a), q * sin(a), .80 * e * sin(f) + .305))
        H.append(h)
    return halkalar('sir', H, m)
def donutlar(sir, serpme=None):
    def bir():
        L = [halka_donut()]
        if sir:
            g = donut_sir(sos(sir) if sir != 'seker' else mal('seker', hx('#F3E8D4'), hx('#D9A462'), 11, gecis=(.50, .72), puruz=.9, ss=.2, sso=.02, kab=[('gurultu', 80, .8)])); L.append(g)
            if serpme:
                V = [v for v in g.data.vertices if v.normal.z > .55]; S = parca(km(serpme), 5, .035)
                for v in rnd.sample(V, 90): c = S[rnd.randrange(5)].copy(); c.data = c.data.copy(); bpy.context.collection.objects.link(c); yer(c, v.co, [rnd.uniform(0, 360) for _ in range(3)]); uygula(c); L.append(c)
                sil(*S)
        return birles(L)
    yer(bir(), (-.28, .46, 0), (0, 0, 0)); yer(bir(), (.34, -.40, .36), (30, 0, 60))
def DN(ad, acik, *a): tur(ad, 34, 0, .9, acik, True)(lambda: donutlar(*a))
DN('donut-sekerli', 'Pudra şekerli donutlar', 'seker'); DN('donut-cikolatali', 'Çikolata soslu donutlar', '#3A1A0C'); DN('donut-cilekli', 'Çilek soslu pembe donutlar', '#E87A92'); DN('donut-karamelli', 'Karamel soslu donutlar', '#C07A26', 'krokan'); DN('donut-findikli', 'Çikolata soslu, fındıklı donutlar', '#4A2412', 'findik')
@tur('berliner', 24, aciklama='Kremalı, pudra şekerli berliner')
def berliner():
    m = HAMUR(); sk = mal('pudra', hx('#F4EAD8'), hx('#D9A462'), 13, gecis=(.52, .74), puruz=.95, ss=.2, sso=.02, kab=[('gurultu', 60, .6)])
    def bir():
        o = kure(.68, (0, 0, .47), (1, 1, .68), None, 80); o.data.materials.append(m); boz(o, .02, 2); a = o.data.attributes.new('k', 'FLOAT', 'POINT'); a.data.foreach_set('value', [yum(.09, .02, abs(v.co.z - .45)) for v in o.data.vertices])
        t = kure(.692, (0, 0, .47), (1, 1, .68), sk, 80); boz(t, .012, 6)
        bm = bmesh.new(); bm.from_mesh(t.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < .66 + .05 * noise.noise(v.co * 3)], context='VERTS'); bm.to_mesh(t.data); bm.free()
        k = rozet(KREMA('#F3DC9A'), .16, .16); k.location.z = .90; uygula(k); return birles([o, t, k])
    yer(bir(), (-.42, .42, 0)); yer(bir(), (.42, -.38, 0), (0, 0, 50))
def muffin(renk, kab_, ek=(), tepe=None, sus=None):
    m = kek_m(*renk, kavruk=hx(kab_[0])); kg = mal('kagit', hx(kab_[1]), puruz=.8, ss=.2, sso=.02, kab=[('gurultu', 50, .1)])
    def bir():
        n = 288; H = [[((r + .022 * (1 if i % 8 < 4 else -1) * min(1, r)) * cos(2 * pi * i / n), (r + .022 * (1 if i % 8 < 4 else -1)) * sin(2 * pi * i / n), z) for i in range(n)] for r, z in [(.44 + .20 * t, .74 * t) for t in np.linspace(0, 1, 24)]]; k = halkalar('kagit', [[(0, 0, 0)]] + H, kg); L = [k]
        if tepe: o = donel('t', [(0, .80), (.4, .79), (.60, .74), (.62, .70), (.3, .55), (0, .5)], m, 96); L.append(o); r = rozet(KREMA(tepe), .62, .72, 9); r.location.z = .74; uygula(r); L.append(r); V = [v for v in r.data.vertices if v.normal.z > .1]
        else:
            o = kure(.74, (0, 0, .74), (1, 1, .66), m, 90); a = o.data.attributes.new('k', 'FLOAT', 'POINT'); a.data.foreach_set('value', [.25 + .55 * yum(.75, 1.2, v.co.z) for v in o.data.vertices])
            for v in o.data.vertices: v.co.z = max(v.co.z, .66 + .10 * (math.hypot(v.co.x, v.co.y) / .74) ** 2)
            boz(o, .055, 3, 4); gozenek(o, .035, 9); L.append(o); V = [v for v in o.data.vertices if v.normal.z > .25]
        for ad, adet, r_ in ek:
            q = km(ad)
            for v in rnd.sample(V, adet): e = boz(kure(r_ * rnd.uniform(.7, 1.2), (0, 0, 0), (1, .8, .7), q, 10), r_ * .25, 10); e.location = v.co; uygula(e); L.append(e)
        if sus: s = sus(); s.location.z = 1.40 if tepe else 1.18; uygula(s); L.append(s)
        return birles(L)
    yer(bir(), (-.50, .45, 0), (0, 0, 30)); yer(bir(), (.50, -.40, 0), (0, 0, 75))
def MF(ad, acik, *a, **k): tur(ad, 24, aciklama=acik)(lambda: muffin(*a, **k))
MF('muffin-muzlu', 'Muzlu muffinler', ('#E8BE74', '#D9A856'), ('#A8652A', '#E9DCC4'), [('ceviz', 10, .06)])
MF('muffin-kepekli', 'Kepekli muffinler', ('#A06A38', '#8A5628'), ('#6E3E18', '#D8C4A2'), [('ekmek', 40, .035)])
MF('muffin-limonlu', 'Limonlu, haşhaşlı muffinler', ('#F2D57C', '#E8C35C'), ('#B87A30', '#F2EAD8'), [('hashas', 60, .016)])
MF('muffin-havuclu', 'Havuçlu, cevizli muffinler', HAV, ('#7A3E14', '#E4D2B4'), [('ceviz', 16, .06)])
MF('muffin-hindistan', 'Hindistan cevizli muffinler', ('#EED28E', '#E2C070'), ('#B47A36', '#F2EAD8'), [('hindistan', 130, .032)])
MF('cupcake-cikolatali', 'Çikolata kremalı kekler', KAK, ('#2E1408', '#5A3820'), [('cikolata', 26, .03)], tepe='#5A3018')
def cookie(renk, ek, kav='#8E5420', dolgu=None):
    m = biskuvi_m(*renk, kav, kab=[('gurultu', 14, .5), ('gurultu', 60, .4)])
    def bir(k=1.0):
        o = levha('c', dis_daire(.74, 300, .05), .24, .10, lambda x, y: .035 * gur(x * 4, y * 4) + .035 * noise.noise(Vector((x * 7, y * 7, 3))), m=m, nr=80, yan=4); boz(o, .012, 6); L = [o]; V = [v for v in o.data.vertices if v.normal.z > .6 and math.hypot(v.co.x, v.co.y) < .66]
        for ad, adet, r in ek:
            q = km(ad) if ad != 'cikolata' else cikolata(hx('#3C1B0C'))
            for v in rnd.sample(V, adet): e = boz(kure(r * rnd.uniform(.7, 1.25), (0, 0, 0), (1, .85, .7), q, 10), r * .3, 9); e.location = v.co; uygula(e); L.append(e)
        return birles(L)
    yer(bir(), (-.46, .44, 0), (0, 0, 20)); yer(bir(), (.52, .20, 0), (0, 0, 140)); yer(bir(), (.04, -.40, .24), (20, 0, 60))
def CO(ad, acik, *a): tur(ad, 34, aciklama=acik)(lambda: cookie(*a))
CO('cookie-fistikli', 'Antep fıstıklı kurabiyeler', ('#D9A95E', '#C99548'), [('fistik', 34, .055), ('beyaz', 10, .06)]); CO('cookie-kakaolu', 'Kakaolu, çikolata parçalı kurabiyeler', ('#54301A', '#43230F'), [('cikolata', 22, .07)], '#2C1408')
CO('kurabiye-susamli', 'Susamlı kurabiyeler', ('#D9A050', '#C98C3A'), [('susam', 220, .020)]); CO('kurabiye-tahinli', 'Tahinli, cevizli kurabiyeler', ('#D0A468', '#BF9050'), [('ceviz', 12, .07)]); CO('kurabiye-corekotlu', 'Çörek otlu tuzlu kurabiyeler', ('#E3B566', '#D6A24E'), [('hashas', 70, .022)], '#A5641F')
CO('kurabiye-hindistan', 'Hindistan cevizli kurabiyeler', ('#EBCF98', '#E0BC78'), [('hindistan', 260, .030)], '#B47A36')
@tur('kurabiye-un', 30, 0, .78, aciklama='Pudra şekerli un kurabiyeleri')
def kurabiye_un():
    m = mal('un', hx('#EFE4CE'), hx('#DDBE88'), 9, gecis=(.50, .78), puruz=.95, ss=.2, sso=.03, kab=[('hucre', 5, .5), ('gurultu', 40, .5)])
    def bir(): o = levha('u', dis_daire(.46, 200, .03), .34, .15, lambda x, y: .05 * yum(.4, 0, math.hypot(x, y)), m=m, nr=40, yan=4, kenar_k=0); return boz(o, .018, 4)
    for x, y, z in ((-.68, .42, 0), (.26, .60, 0), (-.18, -.36, 0), (.74, -.30, 0), (.02, .14, .40)): yer(bir(), (x, y, z), (0, 0, rnd.uniform(0, 360)))
@tur('kandil-simidi', 34, aciklama='Susamlı kandil simitleri')
def kandil_simidi():
    m = biskuvi_m('#C9822E', '#B56E20', '#7E4212', cila=.15); s = susam_m()
    def bir(): o = halkalar('h', [[((.52 + .13 * cos(f)) * cos(a), (.52 + .13 * cos(f)) * sin(a), .13 + .13 * sin(f)) for a in (2 * pi * i / 160 for i in range(160))] for f in (2 * pi * j / 36 for j in range(37))], m); boz(o, .012, 5); return serp(o, 330, s, (.030, .045), -.1)
    for x, y, z, a in ((-.58, .42, 0, 0), (.56, .40, 0, 0), (.0, -.42, 0, 0), (.06, .12, .27, 9)): yer(bir(), (x, y, z), (a, 0, rnd.uniform(0, 360)))
@tur('kurabiye-marmelatli', 32, 0, .76, aciklama='Marmelatlı, pudra şekerli kurabiyeler')
def kurabiye_marmelatli():
    m = biskuvi_m('#E8C484', '#DDB468', '#B9803A'); r = sos('#A8121E'); w = mal('pudra', hx('#F8F1E2'), hx('#EBD3A0'), 3, puruz=.95, kab=[('gurultu', 50, .5)])
    def bir():
        a = levha('a', dis_daire(.52, 260, 0, .05, 12), .11, .035, m=m, nr=30, yan=3); j = levha('j', dis_daire(.46, 120), .06, .02, m=r, nr=12, kenar_k=0); j.location.z = .10; uygula(j)
        H = [[((q + (.05 * abs(sin(6 * t)) if q > .3 else 0)) * cos(t), (q + (.05 * abs(sin(6 * t)) if q > .3 else 0)) * sin(t), z) for t in (2 * pi * i / 240 for i in range(240))] for q, z in ((.22, .15), (.50, .15), (.525, .18), (.525, .22), (.50, .25), (.24, .25), (.215, .23), (.21, .17), (.22, .15))]
        d = kure(.21, (0, 0, .19), (1, 1, .38), r, 20); return birles([a, j, halkalar('u', H, w), d])
    for x, y, z, a in ((-.58, .42, 0, 0), (.56, .44, 0, 0), (-.02, -.40, .02, 0), (.72, -.52, .30, 40)): yer(bir(), (x, y, z), (a, 0, rnd.uniform(0, 360)))
@tur('cake-pop', 14, aciklama='Çikolata kaplı çubuk kek topları')
def cake_pop():
    s = mal('cubuk', hx('#F2EDE2'), puruz=.6); T = [cikolata(hx('#4A2412')), mal('p', hx('#E89AA8'), puruz=.3, cila=.2, ss=.3, sso=.03), mal('b', hx('#F2E4C4'), puruz=.3, cila=.2, ss=.3, sso=.03)]
    for i, (x, a) in enumerate(((-.62, -16), (0, 0), (.62, 16))):
        o = boz(kure(.36, (0, 0, 1.45), (1, 1, .97), T[i], 40), .010, 3); L = [o, tup('c', [(0, 0, 0), (0, 0, .7), (0, 0, 1.3)], .032, s, 14, 3)]; V = [v for v in o.data.vertices if v.co.z > 1.50]; q = km(('findik', 'beyaz', 'cikolata')[i])
        for v in rnd.sample(V, 60): e = kure(.026, (0, 0, 0), (1, .5, .5), q, 6); e.matrix_world = Matrix.Translation(v.co) @ Matrix.Rotation(rnd.uniform(0, 6), 4, 'Z') @ Matrix.Rotation(rnd.uniform(0, 3), 4, 'X'); uygula(e); L.append(e)
        yer(birles(L), (x * .55, 0 if i == 1 else .15, 0), (0, a, 0))

# ---------------------------------------------------------------- kâse tatlıları
def kupa_tatli(c, sus=None, dalga=.05):
    c = tuple('#' + ''.join('%02X' % round(int(k[i:i + 2], 16) * .945) for i in (1, 3, 5)) for k in c); kase(); m = KREMA(*c); f = sarmal(dalga, 1.8); yuzey(.64, f, m)
    if sus: sus(.68)
def daire_serp(ad, n, r, R=.8, m=None): return lambda z: serpis([(q * cos(a), q * sin(a), z + .02) for q, a in ((R * rnd.random() ** .5, rnd.uniform(0, 6.3)) for _ in range(n))], m or km(ad), r)
def kutu_sus(yap, N, donus=(0, 0, 0)): return lambda z: [yer(yap(), (x, y, z + (.13 if donus[0] == 90 else 0)), (donus[0], donus[1], 80 * i)) for i, (x, y) in enumerate(N)]
def KT(ad, acik, *a, **k): tur(ad, 38, 0, .74, acik, True)(lambda: kupa_tatli(*a, **k))
UC = [(-.30, -.05), (.18, -.28), (.22, .28)]
KT('magnolia', 'Kâsede bisküvili magnolia', ('#F5E8C4',), daire_serp('ekmek', 90, .06)); KT('magnolia-cilekli', 'Kâsede çilekli magnolia', ('#F6EBD0',), hep(daire_serp('ekmek', 40, .05), kutu_sus(cilek_yarim, UC, (90, 0, 0))))
KT('magnolia-muzlu', 'Kâsede muzlu magnolia', ('#F5E8C4',), hep(daire_serp('ekmek', 40, .05), kutu_sus(lambda: dilim_disk(muz(), .19, .06), UC + [(-.06, .10)], (10, 0, 0)))); KT('magnolia-lotuslu', 'Kâsede karamelize bisküvili magnolia', ('#EED9B0',), daire_serp('lotus', 120, .055))
KT('supangle', 'Kâsede supangle', ('#4A2614', '#3E1E0E'), daire_serp('fistik', 60, .035, .5), .03); KT('krem-sokola', 'Kâsede krem şokola', ('#6A3C20', '#5C3018'), None, .06)
KT('keskul', 'Kâsede bademli keşkül', ('#F1E2BC', '#EAD8AA'), hep(daire_serp('fistik', 50, .03, .45), daire_serp('hindistan', 60, .03, .7)), .02); KT('su-muhallebisi', 'Kâsede su muhallebisi', ('#F8F5EE',), daire_serp('fistik', 50, .035, .45), .015)
KT('overnight', 'Kâsede çiya tohumlu gece yulafı', ('#E8DAC0', '#DCC9A6'), hep(daire_serp('hashas', 90, .014, 1.0), daire_serp('ekmek', 60, .05, .95), kutu_sus(yab, UC + [(0, 0), (.46, .02)])), .03)
KT('granola-yogurt', 'Kâsede granolalı yoğurt', ('#F3EEE4',), hep(daire_serp('krokan', 110, .055, .8), daire_serp('badem', 26, .06, .75), kutu_sus(yab, UC)), .03); KT('chia-puding', 'Kâsede çiyalı puding', ('#EDE4D2',), hep(daire_serp('hashas', 260, .017, 1.05), kutu_sus(bog, UC)), .02)
KT('yogurt-cevizli', 'Kâsede ballı, cevizli yoğurt', ('#F3EEE4',), hep(lambda z: tup('bal', [((.12 + .055 * a) * cos(a * 2.2), (.12 + .055 * a) * sin(a * 2.2), z + .01) for a in np.linspace(0, 9, 160)], .032, sos('#D98A12'), 14, 3), daire_serp('ceviz', 22, .085, .6)), .03)
KT('kup-griye', 'Karamel soslu, fındıklı dondurma kupası', ('#F2E2BE',), hep(lambda z: [top_dondurma(.40, dondurma_m(a, b), (x, y, z + .20)) for a, b, x, y in (('#F4E6C6', '#EFDDB6', -.34, -.10), ('#D9A566', '#CE9654', .36, -.08), ('#F4E6C6', '#EFDDB6', .02, .42))], lambda z: daire_serp('krokan', 70, .05, .7)(z + .34)), .02)

# ---------------------------------------------------------------- sandviç
EKMEK = lambda a='#D2934A', b='#BC7830': mal('kabuk', hx(a), hx(b), 2.6, gecis=(.3, .7), kavruk=hx('#F3E2BC'), puruz=.55, ss=.12, sso=.03, kab=[('gurultu', 22, .3), ('gurultu', 80, .25)])
def sandvic(sekil, ic, serpme=None, renk=('#D2934A', '#BC7830')):
    """sekil: 'baget' | 'yuvarlak' | 'bagel' | 'dilim'; ic: alttan üste ['marul', 'domates', 'peynir', 'hindi', ...]"""
    m = EKMEK(*renk); w, d = {'baget': (2.6, .86), 'yuvarlak': (1.45, 1.45), 'bagel': (1.5, 1.5), 'dilim': (1.55, 1.45), 'ciabatta': (1.95, 1.15)}[sekil]
    dis = lambda pay=0, n=420, oy=.02: dis_dik(w + pay, d + pay, {'baget': .42, 'yuvarlak': .72, 'bagel': .75, 'dilim': .22, 'ciabatta': .30}[sekil], n, oy)
    def ekmek(h, tepe):
        o = levha('e', dis(), h, min(.17, h * .46) if tepe else .07, (lambda x, y: .16 * (1 - min(1, (2 * x / w) ** 2)) ** .5 * (1 - min(1, (2 * y / d) ** 2)) ** .5) if tepe and sekil != 'dilim' else None, m=m, nr=70, yan=8, kenar_k=0)
        zz = [v.co.z for v in o.data.vertices]; o.data.attributes['k'].data.foreach_set('value', [yum(.07, .015, z) if tepe else yum(h - .06, h - .015, z) for z in zz]); boz(o, .014, 4)
        if tepe and sekil == 'baget':
            for v in o.data.vertices:
                if v.co.z > h * .6: a = abs(((v.co.x + v.co.y * .6 + .32) % .64) - .32); v.co.z -= .055 * yum(.07, 0, a)
        if sekil == 'bagel': c = donel('c', [(0, -1), (.22, -1), (.22, 2), (0, 2)], n=64); c.data.materials.append(m); bool_(o, c); sil(c)
        if tepe and serpme: o = serp(o, {'susam': 420}.get(serpme, 260), km(serpme), (.026, .042) if serpme != 'hashas' else (.016, .026), .35)
        return o
    z = .26; ekmek(.26, False)
    def dalgali(m_, pay, h, dal, z0, n=300):
        """Marul, füme gibi ince, kenarı dalgalı katman; ekmekten biraz taşar"""
        H = []
        for u in (0, 1):
            for j in (range(26) if not u else range(25, -1, -1)):
                s = j / 25; h_ = []
                for i, (x, y) in enumerate(dis(pay, n, .05)): a = 2 * pi * i / n; g = dal * yum(.72, 1, s); h_.append((x * s, y * s, z0 + u * h + g * (sin(17 * a) + .6 * sin(29 * a + 1)) - .06 * yum(.85, 1, s)))
                H.append(h_ if j else [h_[0]])
        return halkalar('d', H, m_)
    for k in ic:
        if k == 'marul': dalgali(mal('marul', hx('#7FAF3A'), hx('#5E9428'), 4, puruz=.4, ss=.4, ssr=(.5, 1, .2), sso=.04, kab=[('gurultu', 12, .4)]), .20, .02, .045, z + .04); z += .07
        elif k in ('hindi', 'jambon', 'dana', 'somon'):
            c = {'hindi': ('#EBC4A4', '#DFAE8C'), 'jambon': ('#E29A92', '#D5837C'), 'dana': ('#9A4A40', '#7E352E'), 'somon': ('#F08A5A', '#E67444')}[k]; q = mal(k, hx(c[0]), hx(c[1]), 5, puruz=.4, ss=.35, ssr=(1, .5, .4), sso=.04, cila=.1)
            for i in range(3): dalgali(q, .10 - .03 * i, .022, .030, z + .02 + .035 * i)
            z += .13
        elif k in ('peynir', 'beyaz-peynir', 'mozzarella', 'hellim'):
            c = {'peynir': '#F2C24E', 'beyaz-peynir': '#F7F2E6', 'mozzarella': '#F8F4EA', 'hellim': '#EFDDB2'}[k]; q = mal(k, hx(c), puruz=.4, ss=.4, ssr=(1, .85, .5), sso=.05, kab=[('gurultu', 16, .12)])
            if k == 'peynir': o = levha('p', dis_dik(w * .96, d * 1.08, .05, 200), .05, .012, m=q, nr=16, kenar_k=0); bukum(o, lambda x, y, zz: (x, y, zz - .09 * yum(d * .46, d * .56, abs(y)))); o.location.z = z + .03; z += .07
            else:
                n = 4 if w > 2 else 3
                for i in range(n): o = levha('p', dis_daire(.30, 120, .04) if k == 'mozzarella' else dis_dik(w / n * .92, d * .94, .04, 160, .02), .10, .03, m=q, nr=14, kenar_k=0); boz(o, .01, 5); o.location = ((i - (n - 1) / 2) * w / n * .96, -d * .16 if k == 'mozzarella' else 0, z)
                z += .11
        elif k in ('domates', 'salatalik'):
            q = mal(k, hx('#CC2A1C') if k == 'domates' else hx('#C9DB9A'), hx('#DB4630') if k == 'domates' else hx('#B5CC80'), 7, puruz=.2, ss=.45, ssr=(1, .25, .15) if k == 'domates' else (.7, 1, .4), sso=.05, cila=.4); n = 4 if w > 2 else 3
            for i in range(n):
                for y in (-d * .22, d * .20): o = dilim_disk(q, .30 if k == 'domates' else .24, .06); yer(o, ((i - (n - 1) / 2) * w / n * .92, y, z), (rnd.uniform(-3, 3), 0, 0))
            z += .08
        elif k in ('tavuk', 'ton', 'falafel'):
            c = {'tavuk': ('#E3BC84', '#C98F4E'), 'ton': ('#D9B08A', '#C4946A')}[k]; q = mal(k, hx(c[0]), hx(c[1]), 6, puruz=.55, ss=.3, ssr=(1, .7, .5), sso=.04, kab=[('gurultu', 18, .5)])
            for i in range(46 if w > 2 else 38): x, y = rnd.uniform(-w * .46, w * .46), rnd.uniform(-d * .47, d * .47); o = boz(kure(.13, (0, 0, 0), (1.3, .7, .5), q, 14), .025, 7); yer(o, (x, y, z + .05), (rnd.uniform(-15, 15), rnd.uniform(-15, 15), rnd.uniform(0, 180)))
            z += .15
        elif k in ('pesto', 'zeytin-ezme', 'krem'): o = levha('s', dis(-.05, 300, .05), .05, .02, m=sos({'pesto': '#5C7A24', 'zeytin-ezme': '#2E2418', 'krem': '#F4ECDC'}[k]), nr=16, kenar_k=0); boz(o, .02, 5); o.location.z = z; z += .04
    u = ekmek(.36, True); u.location.z = z + .01
    bpy.context.view_layer.update()
    for o in list(bpy.context.scene.objects): o.matrix_world = Matrix.Rotation(math.radians({'baget': 26, 'ciabatta': 24}.get(sekil, 20)), 4, 'Z') @ o.matrix_world
def SV(ad, acik, *a, **k): tur(ad, 20, aciklama=acik)(lambda: sandvic(*a, **k))
KOYU = ('#A8662C', '#8E4E1C')
SV('sandvic-tavuklu', 'Tavuklu, marullu sandviç', 'yuvarlak', ['marul', 'tavuk', 'domates']); SV('baget-tavuklu', 'Tavuklu baget sandviç', 'baget', ['marul', 'tavuk', 'domates']); SV('sandvic-hindi', 'Hindi fümeli, peynirli sandviç', 'yuvarlak', ['marul', 'peynir', 'hindi', 'domates'], 'susam'); SV('baget-hindi', 'Hindi fümeli baget sandviç', 'baget', ['marul', 'peynir', 'hindi'])
SV('baget-dana', 'Dana fümeli baget sandviç', 'baget', ['marul', 'dana', 'peynir']); SV('ciabatta-dana', 'Etli, pestolu ciabatta', 'ciabatta', ['pesto', 'marul', 'dana', 'domates'], renk=('#DDB27A', '#CC9A5C')); SV('ciabatta-tavuklu', 'Tavuklu ciabatta', 'ciabatta', ['marul', 'tavuk', 'pesto'], renk=('#DDB27A', '#CC9A5C')); SV('baget-mozzarella', 'Mozzarella ve domatesli baget', 'baget', ['pesto', 'marul', 'domates', 'mozzarella'])
SV('baget-beyaz-peynirli', 'Beyaz peynirli, domatesli baget', 'baget', ['marul', 'beyaz-peynir', 'domates'], 'susam'); SV('sandvic-peynirli', 'Kaşarlı, domatesli sandviç', 'yuvarlak', ['marul', 'peynir', 'domates'], 'hashas'); SV('sandvic-ton', 'Ton balıklı sandviç', 'yuvarlak', ['marul', 'ton', 'salatalik']); SV('bagel-peynirli', 'Krem peynirli bagel', 'bagel', ['krem', 'peynir'], 'susam', renk=KOYU)

if __name__ == '__main__': urun.main()
