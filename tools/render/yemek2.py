# Kendi üretimimiz yemek görselleri, ikinci parti: tabakta kebap, köfte, balık, börek, tost, tava, dolma, fırın yemeği ve kalan tatlılar.
# Aynı sade seramik tabak, kâse, ışık, kamera ve gölge. Kitaplık urun.py, tatli.py ve yemek.py'de.
#   python tools/render/yemek2.py [tür ...] [--cikti img/urun/tur] [--buyuk img/uretim] [--boyut 800] [--ornek 64]
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import urun, yemek
from yemek import *
TUR.clear()
SER = lambda: mal('seramik', hx('#B9A88F'), hx('#AD9A7E'), 2.5, puruz=.42, cila=.18, benek=(hx('#7A6248'), 34, .69), kab=[('gurultu', 90, .04)])
def tabak(R=1.52): return donel('tabak', [(0, .03), (R * .55, .03), (R * .57, 0), (R * .62, 0), (R * .66, .04), (R * .84, .09), (R, .20), (R + .015, .225), (R, .245), (R * .97, .235), (R * .82, .135), (R * .66, .095), (R * .4, .085), (0, .085)], SER(), 160)
Z = .09
def T(ad, acik, *F, yuk=34, isik=.90): tur(ad, yuk, 0, isik, acik, True)(lambda: dolu(F))
def dolu(F):
    t = tabak(); [f() for f in F]; bpy.context.view_layer.update()  # yemek tabağı doldursun: 48 px karede de okunur
    for o in bpy.context.scene.objects:
        if o is not t and o.type == 'MESH' and not o.hide_render: o.matrix_world = Matrix.Diagonal((1.2, 1.2, 1.2, 1)) @ o.matrix_world
def koy(yap, L, olcek=1):
    """L: [(x, y, z, (ex, ey, ez))]"""
    def f():
        for x, y, z, a in L: yer(yap(), (x, y, Z + z), a, olcek)
    return f
def kopyala(yap, L, olcek=1):
    def f():
        s = [yap() for _ in range(3)]
        for i, (x, y, z, a) in enumerate(L): kopya(s[i % 3], (x, y, Z + z), a, olcek * rnd.uniform(.94, 1.06))
        sil(*s)
    return f
def pilav_y(x=.75, y=.55, r=.52, tane=pirinc, renk='#F3ECDC', n=420):
    def f():
        b = levha('p', dis_daire(r, 120, .05), .22, .10, lambda a, b_: .12 * yum(r, 0, math.hypot(a, b_)), m=yas('p', renk, renk), nr=24, kenar_k=0); yer(b, (x, y, Z)); s = [tane() for _ in range(2)]
        for i in range(n):
            q, a = r * 1.02 * rnd.random() ** .5, rnd.uniform(0, 6.3); kopya(s[i % 2], (x + q * cos(a), y + q * sin(a), Z + .235 + .12 * yum(r, 0, q) - .22 * yum(r * .82, r * 1.02, q)), [rnd.uniform(0, 360) for _ in range(3)])
        sil(*s)
    return f
IZG_D = lambda: levha('d', dis_daire(.24, 90, .03), .09, .025, m=yas('domates', '#CC2F1E', '#B5301A', puruz=.25), nr=16, kenar_k=0)
def biber_i(): return tup('b', [(.62 * t - .31, .10 * t * t, .06) for t in np.linspace(0, 1, 24)], lambda t: .085 * (1 - .75 * t ** 2), yas('biber', '#5E8E2C', '#3E641A', puruz=.3), 18, 4)
SUS = [kopyala(IZG_D, [(.84, -.52, .075, (6, -10, 0)), (.55, -.78, .06, (10, -4, 40))]), kopyala(biber_i, [(1.02, -.15, 0, (0, 0, 60)), (.90, -.02, 0, (0, 0, 75))])]
SOGAN_ = lambda x=-.95, y=.55: kopyala(sogan, [(x + rnd.uniform(-.24, .24), y + rnd.uniform(-.09, .09), .03 + .012 * i, (rnd.uniform(-10, 10), rnd.uniform(-10, 10), 40 * i)) for i in range(9)])
def sis_kebap(renk=('#8A4A28', '#6A3218'), L=1.75, r=.125, dalga=True):
    m = et_m(*renk); s = rnd.uniform(0, 9); return boz(tup('s', [(t * L / 2, .03 * sin(3 * t + s), r * .82) for t in np.linspace(-1, 1, 90)], lambda t: r * (1 + (.10 * sin(t * 44 + s) if dalga else 0)) * (1 - .25 * abs(2 * t - 1) ** 8), m, 26, 5, bicim=lambda f, t: 1.12 if abs(cos(f)) > .7 else .92), .014, 7)
def kusbasi_sis(yap, L=1.7):
    def f():
        c = tup('c', [(t * L / 2 * 1.12, 0, .15) for t in (-1, 0, 1)], .018, mal('cubuk', hx('#C9A268'), puruz=.7), 10, 3); G = [c]
        for i in range(7): o = yap(); yer(o, ((i - 3) * L / 7.4, 0, .15), (rnd.uniform(-30, 30), rnd.uniform(-20, 20), rnd.uniform(0, 40))); uygula(o); G.append(o)
        return birles(G)
    return f
def lavas_alt(): m = mal('lavas', hx('#EFD7A6'), hx('#E2C186'), 3, benek=(hx('#A8682C'), 5.5, .60), puruz=.7, ss=.2, sso=.03, kab=[('gurultu', 12, .3)]); o = levha('l', dis_dik(1.95, 1.05, .22, 360, .04), .035, .012, lambda x, y: .03 * noise.noise(Vector((x * 2.5, y * 2.5, 3))), m=m, nr=50, kenar_k=0); yer(o, (-.15, .12, Z + .03), (0, 0, 14))
def sisler(yap, n=2, y0=.22, d=-.42, a=14): return koy(yap, [(-.12 + .06 * i, y0 + d * i, .06, (0, 0, a)) for i in range(n)])
KIZIL = lambda: sis_kebap(('#9A4420', '#7A2E12')); T('kebap-adana', 'Tabakta lavaş üstünde şiş kebap, köz biber ve domates', lavas_alt, sisler(KIZIL), *SUS, SOGAN_(-.42, .84)); T('kebap-pilavli', 'Tabakta pilavlı şiş kebap', pilav_y(), sisler(KIZIL, 2, -.02, -.42, 10), *SUS)
T('ciger-sis', 'Tabakta ciğer şiş, soğan ve köz biberle', lavas_alt, sisler(kusbasi_sis(lambda: topak(et_m('#7A3E26', '#5A2A18'), .15)), 2), *SUS, SOGAN_(-.42, .84)); T('kebap-patlican', 'Tabakta patlıcan kebabı', sisler(lambda: kusbasi_sis_k(), 2, .30, -.52), *SUS)
def kusbasi_sis_k():
    G = [tup('c', [(t * 1.0, 0, .17) for t in (-1, 0, 1)], .018, mal('cubuk', hx('#C9A268'), puruz=.7), 10, 3)]
    for i in range(9):
        o = topak(et_m('#8A4A28', '#6A3218'), .17, (.75, 1, .95)) if i % 2 else donel('p', [(0, -.07), (.17, -.07), (.195, -.05), (.195, .05), (.17, .07), (0, .07)], mal('patlican', hx('#4A2440'), hx('#7A5A3A'), 5, puruz=.3, cila=.3), 30); yer(o, ((i - 4) * .205, 0, .17), (0, 0 if i % 2 else 90, 0)); uygula(o); G.append(o)
    return birles(G)
def koftex(renk=('#7E4A2C', '#5E341C'), r=.26, ol=(1.35, .85, .55)): return lambda: topak(et_m(*renk), r, ol)
IZ = [(-.60, .55, .12, (0, 0, 20)), (-.05, .62, .12, (0, 0, 10)), (-.62, .05, .12, (0, 0, 15)), (-.05, .10, .12, (0, 0, 22)), (-.55, -.45, .12, (0, 0, 12)), (.02, -.42, .12, (0, 0, 18))]
T('kofte-tabak', 'Tabakta köfte, köz biber ve domates', kopyala(koftex(), IZ), *SUS); T('sis-kofte', 'Tabakta şiş köfte', koy(lambda: sis_kebap(L=1.15, r=.15), [(-.30, .62, .02, (0, 0, 16)), (-.28, .20, .02, (0, 0, 14)), (-.24, -.22, .02, (0, 0, 17)), (-.20, -.62, .02, (0, 0, 14))]), *SUS)
PANE = lambda a='#D9983E', b='#BE7A26': mal('pane', hx(a), hx(b), 9, puruz=.75, ss=.1, sso=.02, rast=(.006, .06, .10), kab=[('gurultu', 26, .9), ('voronoi', 40, .7)])
T('kofte-kadinbudu', 'Tabakta kadınbudu köfte', kopyala(lambda: boz(kure(.30, (0, 0, 0), (1.25, .85, .5), PANE('#E0A84A', '#C98A30'), 30), .02, 7), IZ), kopyala(lambda: yaprak(.24), [(.85, -.4, .08, (0, 0, 10)), (.95, 0, .08, (0, 0, 80))])); T('kofte-balik', 'Tabakta balık köftesi', kopyala(lambda: boz(kure(.27, (0, 0, 0), (1, 1, .55), PANE(), 30), .02, 7), IZ), kopyala(lambda: limon_d(), [(.85, -.55, .06, (0, 0, 0)), (.95, -.10, .06, (20, 0, 40))]))
def limon_d(): m = mal('limon', hx('#F6E27A'), hx('#EFD24E'), 7, kavruk=hx('#F2C81E'), puruz=.25, ss=.5, ssr=(1, .9, .3), sso=.05, cila=.3); o = levha('l', dis_daire(.24, 80), .07, .012, m=m, nr=14, kenar_k=0); o.data.attributes['k'].data.foreach_set('value', [yum(.86, .93, math.hypot(v.co.x, v.co.y) / .24) for v in o.data.vertices]); return o
T('falafel', 'Tabakta falafel', kopyala(falafel, [(x, y, .20 + z, (0, 0, 40 * i)) for i, (x, y, z) in enumerate(((-.62, .45, 0), (-.05, .55, 0), (-.60, -.12, 0), (-.05, -.02, 0), (.45, .25, 0), (-.32, .22, .34), (-.30, -.55, 0)))]), kopyala(lambda: yaprak(.26), [(.75, -.45, .08, (0, 0, 10)), (.98, .05, .08, (0, 0, 80)), (.40, -.85, .08, (0, 0, 40))]))
def sinitzel(): o = levha('s', dis_daire(.88, 300, .16), .17, .07, lambda x, y: .035 * gur(x * 2.2, y * 2.2), m=PANE(), nr=70, kenar_k=0); return boz(boz(o, .022, 7), .012, 18, 3)
def patates_c(): return kupb(mal('kizartma', hx('#F0C458'), hx('#DFA436'), 5, puruz=.5, ss=.3, sso=.03, cila=.1, kab=[('gurultu', 20, .3)]), .55, .10, .10, .008)
KIZ = lambda x=.80, y=.45, n=22: kopyala(patates_c, [(x + rnd.uniform(-.28, .28), y + rnd.uniform(-.30, .30), .06 + .055 * (i // 4), (rnd.uniform(-10, 10), rnd.uniform(-10, 10), rnd.uniform(0, 180))) for i in range(n)])
T('sinitzel', 'Tabakta tavuk şinitzel ve patates', koy(sinitzel, [(-.35, -.10, .02, (0, 0, 20))]), KIZ(.85, .55), kopyala(limon_d, [(.75, -.65, .05, (0, 0, 0))])); T('cordon-bleu', 'Tabakta kesilmiş cordon bleu', koy(lambda: cordon(), [(-.30, .28, .0, (0, 0, 14)), (.05, -.48, .0, (0, 0, 10))]), KIZ(.95, .60, 18))
def cordon():
    P_ = PANE(); L = []; o = levha('c', dis_dik(1.25, .72, .30, 300, .04), .42, .16, lambda x, y: .02 * gur(x * 3, y * 3), m=P_, nr=50, yan=14, kenar_k=0); boz(o, .02, 9); L.append(o)
    for h, z, c in ((.34, .04, ('#F2E3C6', '#E6D0A8')), (.07, .13, ('#E0918A', '#D27C76')), (.08, .20, ('#F6CB52', '#EDBB3A'))): i = levha('i', dis_dik(1.18, .64, .26, 260, .02), h, .02, m=yas('i', *c), nr=12, yan=6, kenar_k=0); i.location.z = z + (0 if h > .3 else 0); uygula(i); L.append(i)
    for k, o in enumerate(L): kes(o, -2, 2, -.20 - .012 * k, 2)
    return birles(L)
def balik(renk=('#D99A3E', '#B87424'), L=1.55):
    m = mal('balik', hx(renk[0]), hx(renk[1]), 6, puruz=.55, ss=.15, sso=.02, cila=.15, kab=[('gurultu', 24, .7), ('voronoi', 34, .5)]); o = tup('b', [(L * (t - .5), 0, .13) for t in np.linspace(0, .86, 60)], lambda t: .21 * (sin(pi * min(1, .10 + t * .86)) ** .8) + .02, m, 40, 5, bicim=lambda f, t: .62 if abs(cos(f)) < .3 else 1); V = [(L * .33, 0, .13), (L * .52, .20, .13), (L * .47, 0, .13), (L * .52, -.20, .13)]; k = levha('k', [(L * .32 + .34 * u * L / 1.55, (.03 + .20 * u) * s) for s, sira in ((1, np.linspace(0, 1, 40)), (-1, np.linspace(1, 0, 40))) for u in sira], .05, .015, m=m, nr=20, kenar_k=0); k.location.z = .10; uygula(k)
    g = kure(.022, (-L * .43, -.085, .185), m=mal('goz', hx('#2A1A12'), puruz=.2, cila=.5), ayrinti=8); return birles([boz(o, .014, 7), k, g])
T('balik-tava', 'Tabakta tava balık, limon ve yeşillikle', koy(balik, [(-.12, .52, 0, (0, 0, 12)), (-.08, .08, 0, (0, 0, 9)), (-.05, -.38, 0, (0, 0, 13))]), kopyala(limon_d, [(.85, -.72, .05, (0, 0, 0)), (1.05, -.42, .05, (0, 0, 40))]), kopyala(lambda: yaprak(.22), [(-.85, -.75, .08, (0, 0, 10)), (-.55, -.98, .08, (0, 0, 80))])); T('fish-and-chips', 'Tabakta pane balık ve patates kızartması', koy(lambda: boz(levha('f', dis_dik(1.35, .50, .22, 300, .06), .26, .11, m=PANE('#E0A040', '#C9842A'), nr=50, kenar_k=0), .03, 5), [(-.35, .30, 0, (0, 0, 16)), (-.28, -.32, 0, (0, 0, 12))]), KIZ(.80, .35, 30), kopyala(limon_d, [(.55, -.85, .05, (0, 0, 0))]))
T('midye-tava', 'Tabakta midye tava', kopyala(lambda: topak(PANE(), .16, (1.3, .8, .7)), [(rnd.uniform(-.75, .55), rnd.uniform(-.65, .75), .10 + .16 * (i // 14), (rnd.uniform(-40, 40), rnd.uniform(-40, 40), rnd.uniform(0, 180))) for i in range(34)]), kopyala(limon_d, [(.95, -.55, .05, (0, 0, 0)), (1.05, -.15, .05, (0, 0, 40))]))
def yog_sos(x=0, y=0, r=1.05, renk=('#F1ECE0', '#E8E0CE'), z=.0, h=.10):
    def f(): o = levha('y', dis_daire(r, 260, .16), h, h * .48, lambda a, b: .03 * gur(a * 2, b * 2), m=yas('y', *renk, puruz=.3), nr=50, kenar_k=0); yer(o, (x, y, Z + z))
    return f
def kirmizi_sos(x, y, r, z=.10): return yog_sos(x, y, r, ('#B8381A', '#9E2A10'), z, .05)
def doner_d(): m = et_m('#A8683A', '#84492A'); o = levha('d', dis_dik(.62, .22, .08, 160, .05), .03, .010, lambda x, y: .07 * sin(5 * x + rnd.random() * .01) + .02 * gur(x * 5, y * 5), m=m, nr=22, kenar_k=0); return o
T('iskender', 'Tabakta yoğurtlu, soslu iskender', kopyala(kruton, [(rnd.uniform(-.8, .6), rnd.uniform(-.7, .7), .09, (0, 0, 40 * i)) for i in range(26)]), kopyala(lambda: doner_d(), [(rnd.uniform(-.62, .52), rnd.uniform(-.55, .60), .20 + .035 * (i // 6), (rnd.uniform(-14, 14), rnd.uniform(-14, 14), rnd.uniform(-30, 40))) for i in range(34)]), kirmizi_sos(-.05, .05, .46, .36), yog_sos(.92, .15, .36, h=.24), kopyala(biber_i, [(-.95, -.40, .02, (0, 0, -40)), (.55, -.92, .02, (0, 0, 10))]))
T('ali-nazik', 'Tabakta yoğurtlu patlıcan üstünde et', yog_sos(-.02, .02, 1.02, ('#EBE3CC', '#DCD0B0'), 0, .16), kopyala(lambda: et(.14), [(q * cos(a), q * sin(a), .24 + .10 * yum(.6, 0, q), (0, 0, 60 * i)) for i, (q, a) in enumerate((.58 * rnd.random() ** .5, rnd.uniform(0, 6.3)) for _ in range(28))]), kopyala(maydanoz, [(rnd.uniform(-.6, .6), rnd.uniform(-.6, .6), .38, (20, 0, 50 * i)) for i in range(14)])); T('cokertme', 'Tabakta kibrit patates üstünde çökertme kebabı', kopyala(patates_c, [(-.12 + q * cos(a), .05 + q * .92 * sin(a), .04 + .045 * (i // 26), (rnd.uniform(-7, 7), rnd.uniform(-7, 7), rnd.uniform(0, 180))) for i, (q, a) in enumerate((.74 * rnd.random() ** .5, rnd.uniform(0, 6.3)) for _ in range(84))]), yog_sos(-.12, .06, .56, z=.17), kopyala(lambda: et(.14), [(-.12 + q * cos(a), .06 + q * sin(a), .30 + .08 * yum(.45, 0, q), (0, 0, 60 * i)) for i, (q, a) in enumerate((.42 * rnd.random() ** .5, rnd.uniform(0, 6.3)) for _ in range(20))]), *SUS)
def beyti(): L = [levha('b', dis_daire(.25, 100, .03), .26, .05, m=mal('lavas', hx('#E9C98C'), hx('#CF9A4E'), 4, puruz=.6, ss=.2, sso=.03), nr=16, yan=6, kenar_k=0), levha('i', dis_daire(.185, 90, .05), .275, .03, m=et_m('#8A4A28', '#6A3218'), nr=16, yan=4, kenar_k=0)]; return birles(L)
T('beyti', 'Tabakta yoğurtlu, domates soslu beyti sarma', yog_sos(-.05, .05, .52), koy(beyti, [(.78 * cos(a), .74 * sin(a), .02, (0, 0, 0)) for a in np.linspace(0, 2 * pi, 9, endpoint=False)]), kirmizi_sos(-.05, .05, .36, .09), kopyala(maydanoz, [(rnd.uniform(-.8, .8), rnd.uniform(-.8, .8), .34, (20, 0, 50 * i)) for i in range(16)]))
T('kebap-karisik', 'Tabakta karışık kebap', sisler(KIZIL, 1, .62, 0, 12), koy(kusbasi_sis(lambda: topak(mal('tavuk', hx('#DDA45A'), hx('#B87A34'), 6, puruz=.5, cila=.15), .15), 1.6), [(-.10, .18, .02, (0, 0, 13))]), kopyala(koftex(r=.20), [(-.55, -.32, .10, (0, 0, 10)), (-.10, -.28, .10, (0, 0, 14)), (-.35, -.68, .10, (0, 0, 12))]), *SUS); T('halep-isi', 'Tabakta domates soslu Halep işi kebap', kirmizi_sos(0, .05, .95, 0), sisler(lambda: sis_kebap(('#9A4420', '#7A2E12'), 1.5), 3, .45, -.40), kopyala(maydanoz, [(rnd.uniform(-.8, .8), rnd.uniform(-.7, .7), .10, (20, 0, 50 * i)) for i in range(20)]))
def incik():
    m = et_m('#8E5432', '#6A381E'); k = mal('kemik', hx('#EFE3C8'), puruz=.5); return birles([boz(kure(.42, (-.25, 0, .30), (1.35, 1, .82), m, 40), .04, 3), tup('k', [(.10 + .75 * t, .05 * t, .30 + .05 * t) for t in np.linspace(0, 1, 16)], lambda t: .07 + .035 * t ** 6, k, 18, 4)])
T('kuzu-incik', 'Tabakta fırın kuzu incik ve pilav', pilav_y(.55, .70, .48), koy(incik, [(-.45, .10, 0, (0, 0, -20)), (.10, -.52, 0, (0, 0, 10))]), kirmizi_sos(-.25, -.2, .60, 0)); T('kagit-kebabi', 'Kâğıtta sebzeli et', lambda: yer(levha('k', dis_dik(2.0, 1.6, .20, 300, .10), .04, .015, lambda x, y: .10 * yum(.55, .95, max(abs(x), abs(y) * 1.2)) + .02 * gur(x * 4, y * 4), m=mal('kagit', hx('#D9BE92'), hx('#C9A874'), 5, puruz=.85), nr=60, kenar_k=0), (0, 0, Z + .02), (0, 0, 15)), kopyala(lambda: et(.17), [(rnd.uniform(-.55, .55), rnd.uniform(-.42, .42), .20 + .14 * (i // 9), (0, 0, 60 * i)) for i in range(15)]), kopyala(patates, [(rnd.uniform(-.6, .6), rnd.uniform(-.45, .45), .20, (0, 0, 60 * i)) for i in range(5)]), kopyala(biber_y, [(rnd.uniform(-.55, .55), rnd.uniform(-.45, .45), .36, (0, 0, 60 * i)) for i in range(6)]), kopyala(cherry, [(.50, -.35, .20, (0, 0, 0)), (-.55, .38, .20, (0, 0, 0))]))

# ---------------------------------------------------------------- dolma, kızartma, meze, fırın
def dolma(renk, ol=(1, 1, 1.05), ic=('#D9A25A', '#C48A40')):
    def f(): o = boz(kure(.32, (0, 0, .30), ol, yas('sebze', *renk, puruz=.22, cila=.45), 34), .014, 3); u = topak(yas('ic', *ic, puruz=.5, cila=.1, kab=[('voronoi', 30, .8), ('gurultu', 30, .5)]), .24, (1, 1, .5)); u.location = (0, 0, .30 + .27 * ol[2]); uygula(u); return birles([o, u])
    return f
DY = [(-.62, .50, 0, (0, 0, 0)), (.08, .62, 0, (0, 0, 60)), (.74, .38, 0, (0, 0, 120)), (-.42, -.22, 0, (0, 0, 30)), (.34, -.18, 0, (0, 0, 90)), (-.02, -.80, 0, (0, 0, 150))]
T('dolma-domates', 'Tabakta etli domates dolması', kopyala(dolma(('#CF2B1C', '#B82416')), DY)); T('dolma-biber', 'Tabakta zeytinyağlı biber dolması', kopyala(dolma(('#6E9A34', '#557E24'), (.92, .92, 1.2), ('#EAD6A6', '#D9BE82')), DY)); T('dolma-kabak', 'Tabakta etli kabak dolması', kopyala(dolma(('#A9C46A', '#8FAE4C'), (.86, .86, 1.25)), DY)); T('dolma-patlican', 'Tabakta kuru patlıcan dolması', kopyala(dolma(('#4E2A2E', '#3A1C22'), (.85, .85, 1.25)), DY))
def kabak_d(): m = mal('kabak', hx('#E9C878'), hx('#C98F3A'), 6, kavruk=hx('#5E7E26'), puruz=.5, ss=.2, sso=.03, cila=.15, kab=[('gurultu', 16, .5)]); o = levha('k', dis_daire(.30, 90, .03), .07, .02, m=m, nr=20, kenar_k=0); o.data.attributes['k'].data.foreach_set('value', [yum(.92, .98, math.hypot(v.co.x, v.co.y) / .30) for v in o.data.vertices]); return o
YIG = lambda n, k=9, r=.75, h=.075: [((r * rnd.random() ** .5) * cos(a), (r * rnd.random() ** .5) * sin(a), .02 + h * (i // k), (rnd.uniform(-16, 16), rnd.uniform(-16, 16), rnd.uniform(0, 360))) for i, a in enumerate(rnd.uniform(0, 6.3) for _ in range(n))]
T('kabak-kizartmasi', 'Tabakta yoğurtlu kabak kızartması', lambda: kopyala(kabak_d, YIG(30))(), yog_sos(.05, .02, .42, z=.26)); T('muhammara', 'Tabakta cevizli muhammara', yog_sos(0, 0, 1.0, ('#A8401C', '#8E2E10'), 0, .16), kopyala(ceviz, [(rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), .22, (0, 0, 60 * i)) for i in range(9)]), kopyala(maydanoz, [(rnd.uniform(-.7, .7), rnd.uniform(-.7, .7), .20, (20, 0, 50 * i)) for i in range(12)]))
T('atom-meze', 'Tabakta yoğurtlu, kuru biberli atom mezesi', yog_sos(0, 0, 1.0, h=.16), kirmizi_sos(0, .02, .44, .15), kopyala(lambda: tup('b', [(.5 * t - .25, .12 * sin(3 * t), .03) for t in np.linspace(0, 1, 20)], lambda t: .055 * (1 - .8 * t), yas('kuru', '#8E1410', '#6E0C0A', puruz=.3), 14, 3), [(rnd.uniform(-.35, .35), rnd.uniform(-.35, .35), .22, (0, 0, 70 * i)) for i in range(8)])); T('deniz-borulcesi', 'Tabakta zeytinyağlı deniz börülcesi', lambda: kopyala(lambda: cubuk(yas('db', '#4E8630', '#3C6E22'), .75, .035, .18, lambda f, t: 1 + .15 * sin(40 * t)), YIG(120, 14, .85, .035))())
def tava(ic):
    def f():
        m = mal('tava', hx('#B0B2B4'), hx('#9C9EA0'), 4, puruz=.32, metal=.85); donel('tava', [(0, 0), (1.15, 0), (1.28, .08), (1.36, .34), (1.40, .345), (1.40, .37), (1.34, .37), (1.24, .12), (1.12, .05), (0, .05)], m, 140)
        for s in (1, -1): tup('k', [(1.36 * s + .22 * s * sin(pi * t), -.28 + .56 * t, .34) for t in np.linspace(0, 1, 24)], .045, m, 12, 3)
        [g() for g in ic]
    return f
def omlet(renk, sarilar=0):
    def f():
        yer(levha('o', dis_daire(1.14, 260, .03), .12, .05, lambda x, y: .06 * gur(x * 2.4, y * 2.4) + .03 * gur(x * 6, y * 6), m=mal('yumurta', hx(renk[0]), hx(renk[1]), 3.5, gecis=(.35, .65), puruz=.35, ss=.35, sso=.04, cila=.25, kab=[('gurultu', 12, .4)]), nr=60, kenar_k=0), (0, 0, .06))
        s = yas('sari', '#F4A81E', '#EE9A12', puruz=.15, cila=.5)
        for i in range(sarilar): a = 2 * pi * i / sarilar + .5; kure(.21, (.52 * cos(a), .52 * sin(a), .19), (1, 1, .55), s, 24)
    return f
def tv(ad, acik, ic): tur(ad, 38, 0, .88, acik, True)(tava(ic))
SAC = lambda f, n, z=.24, R=.85, e=30: lambda: sac(f(), n, z, e, ayri=.12, R=R)
AK = ('#F6F0E2', '#EFE2C4')
tv('menemen-peynirli', 'Sahanda peynirli menemen', [omlet(('#E0742A', '#EBB04A')), SAC(lambda: peynir(r=.13), 20), SAC(biber_y, 12, .22), SAC(maydanoz, 14, .26)]); tv('yumurta-kavurmali', 'Sahanda kavurmalı yumurta', [omlet(AK, 3), SAC(lambda: et(.11), 24, .23)]); tv('yumurta-pastirmali', 'Sahanda pastırmalı yumurta', [omlet(AK, 3), lambda: sac(levha('p', dis_dik(.52, .26, .06, 120, .03), .025, .008, lambda x, y: .05 * sin(6 * x), m=mal('pastirma', hx('#8E2A20'), hx('#6E1A14'), 6, kavruk=hx('#C97A2A'), puruz=.35, cila=.3), nr=16, kenar_k=.5), 9, .24, 12, ayri=.42, R=.85)]); tv('kunefe-cikolatali', 'Tepside çikolatalı künefe', [lambda: yer(levha('k', dis_daire(1.16, 280, .01), .22, .05, lambda x, y: .02 * gur(x * 8, y * 8), m=mal('kadayif', hx('#C97A24'), hx('#A85A12'), 14, puruz=.3, cila=.4, ss=.2, sso=.03, kab=[('hucre', 16, .8), ('gurultu', 40, .6)]), nr=70, kenar_k=0), (0, 0, .06)), lambda: [tup('s', [(-1.0 + 2.0 * t, .26 * (i - 2.5) + .10 * sin(9 * t + i), .305 - .03 * abs(2 * t - 1) ** 6) for t in np.linspace(.05 + .05 * abs(i - 2.5), .95 - .05 * abs(i - 2.5), 40)], .030, sos('#2E1408'), 12, 3) for i in range(6)], SAC(lambda: topak(FIS(), .05), 46, .33, .7)])
def firin_kare(kat, ust, sus=None, w=1.25, d=1.0):
    def f():
        z = 0; G = []
        for h, m_, dal in kat: o = levha('k', dis_dik(w, d, .06, 460, .015 + dal), h, min(.03, h * .4), lambda x, y: dal * gur(x * 4, y * 4), m=m_(), nr=60, yan=max(4, int(h * 40)), kenar_k=0); boz(o, .010 + dal * .3, 7); o.location.z = z; uygula(o); G.append(o); z += h - .01
        o = levha('u', dis_dik(w * 1.01, d * 1.01, .06, 360, .02), .07, .03, lambda x, y: .03 * gur(x * 3, y * 3), m=ust(), nr=60, kenar_k=0); boz(o, .014, 6); o.location.z = z - .01; uygula(o); G.append(o); yer(birles(G), (-.05, 0, Z), (0, 0, 22))
        if sus: serpis([(rnd.uniform(-.5, .4), rnd.uniform(-.4, .4), Z + z + .08) for _ in range(sus[1])], sus[0](), sus[2])
    return f
PEYNIR_U = lambda: mal('peynirli', hx('#EDBE5A'), hx('#B8661E'), 4.5, gecis=(.42, .66), puruz=.4, cila=.25, ss=.25, sso=.03, kab=[('gurultu', 9, .5), ('voronoi', 12, .3)])
KIYMA = lambda: mal('kiyma', hx('#A03C1E'), hx('#7E2A12'), 14, puruz=.5, cila=.2, kab=[('gurultu', 24, .9), ('voronoi', 30, .7)]); HAM = lambda: mal('hamur', hx('#F0D592'), hx('#E6C270'), 5, puruz=.4, ss=.3, sso=.04, cila=.15); BES = lambda: KREMA('#F4E8CC')
YESIL = lambda: mal('maydanoz', hx('#4E8A2C'), puruz=.6)
T('lazanya', 'Tabakta bir dilim lazanya', firin_kare([(.07, HAM, 0), (.13, KIYMA, .01), (.05, BES, 0), (.07, HAM, 0), (.13, KIYMA, .01), (.05, BES, 0), (.07, HAM, 0)], PEYNIR_U, (YESIL, 26, .022))); T('musakka-kabak', 'Tabakta kabak musakka', firin_kare([(.12, lambda: yas('kabak', '#B9C86E', '#97A84A'), .01), (.18, KIYMA, .02), (.12, lambda: yas('kabak', '#B9C86E', '#97A84A'), .01), (.12, BES, 0)], PEYNIR_U, (YESIL, 20, .022))); T('firin-makarna', 'Tabakta beşamelli fırın makarna', firin_kare([(.42, lambda: mal('mak', hx('#F0D592'), hx('#D9A84A'), 14, puruz=.45, ss=.3, sso=.04, kab=[('hucre', 9, .9), ('voronoi', 11, .8)]), .02), (.12, BES, 0)], PEYNIR_U))
T('borek-peynirli', 'Tabakta tepsi böreği dilimleri', firin_kare([(.05, lambda: YUF('#E6BE74', '#D2A050'), .008), (.05, HAM, .008), (.10, lambda: PM('#F4EDDA', '#E9DFC6'), .015), (.05, HAM, .008), (.05, lambda: YUF('#E6BE74', '#D2A050'), .008), (.08, lambda: PM('#F4EDDA', '#E9DFC6'), .015), (.05, HAM, .008)], lambda: YUF('#D08E36', '#B06C1C')))
KP = lambda x=0, y=0: None
def corba_m(ic): return ic

# ---------------------------------------------------------------- kâse: kalan yemekler
def KS(ad, acik, *a, **k): tur(ad, 40, 0, .88, acik, True)(lambda: tencere(*a, **k))
KS('saksuka', 'Kâsede domates soslu şakşuka', SALCA, [(kup_sebze('#5E3264', '#B8925A'), 18, 40, .24), (kup_sebze('#B8CC74', '#8DB34C'), 8, 40, .24), (biber_y, 7, 30, .2), (patates, 5, 40, .28)], MAY); KS('kabak-zeytinyagli', 'Kâsede zeytinyağlı kabak yemeği', ('#D9A24A', '#CC9038'), [(kup_sebze('#CFDD92', '#A9C464'), 22, 40, .24), (havuc, 8, 40, .18), (cherry, 3, 20, .28)], MAY + [(lambda: pirinc(), 40, 60)])
def macch(): R = .20; m = MAK('#F0B43C', '#E8A226'); return tup('m', [(R * cos(a) - .15, R * sin(a), 0) for a in np.linspace(-1.1, 1.1, 24)], .085, m, 20, 2)
MK('mac-and-cheese', 'Kâsede peynirli makarna', kisa(macch, 78, '#E8A226', [(lambda: parmesan(), 20, 60)])); T('pilav-hamsili', 'Tabakta hamsili pilav', pilav_y(-.02, .02, .95, lambda: pirinc('#EBD3A2', '#DDBE82'), '#DDBE86', 900), koy(lambda: balik(('#C98A3A', '#9A6A34'), .95), [(.42 * cos(a), .42 * sin(a), .30, (0, 0, math.degrees(a) + 180)) for a in np.linspace(0, 2 * pi, 8, endpoint=False)]))
T('pilav-perde', 'Tabakta perde pilavı', lambda: yer(donel('p', [(0, 0), (.92, 0), (.98, .04), (.86, .72), (.78, .82), (.5, .87), (0, .89)], mal('hamur', hx('#D99A44'), hx('#B8742A'), 3, puruz=.4, cila=.25, kab=[('gurultu', 12, .4)]), 120), (0, 0, Z)), lambda: [yer(kure(.10, (0, 0, 0), (1.5, .8, .4), km('badem'), 14), (.55 * cos(a), .55 * sin(a), Z + .87), (0, 0, math.degrees(a))) for a in np.linspace(0, 2 * pi, 8, endpoint=False)])

# ---------------------------------------------------------------- hamur işi ve tost
def hamur_u(): return mal('pisen', hx('#D99A44'), hx('#B8742A'), 3, kavruk=hx('#F0D8A4'), puruz=.42, cila=.22, ss=.15, sso=.03, kab=[('gurultu', 10, .5), ('gurultu', 40, .3)])
def pide(ic, sus, uzun=True):
    def f():
        w, d = (2.7, .95) if uzun else (2.05, 2.05); D = [(w / 2 * abs(cos(t)) ** .85 * (1 if cos(t) > 0 else -1), d / 2 * sin(t)) for t in np.linspace(0, 2 * pi, 400, endpoint=False)]
        kn = lambda x, y: math.hypot(x / (w / 2), y / (d / 2)); o = levha('p', D, .12, .05, lambda x, y: .13 * yum(.66, .84, kn(x, y)) * yum(1.02, .90, kn(x, y)), m=hamur_u(), nr=70, kenar_k=0); boz(o, .014, 6); G = [o]
        i = levha('i', [(x * .76, y * .74) for x, y in D], .06, .025, lambda x, y: .025 * gur(x * 4, y * 4), m=ic(), nr=60, kenar_k=0); i.location.z = .09; uygula(i); G.append(i)
        for yap, n in sus:
            s = yap()
            for _ in range(n):
                a, q = rnd.uniform(0, 6.3), .66 * rnd.random() ** .5; c = s.copy(); c.data = c.data.copy(); bpy.context.collection.objects.link(c); yer(c, (q * w / 2 * cos(a), q * d / 2 * sin(a), .19), (rnd.uniform(-15, 15), rnd.uniform(-15, 15), rnd.uniform(0, 360)), .7); uygula(c); G.append(c)
            sil(s)
        yer(birles(G), (0, 0, 0), (0, 0, 24 if uzun else 0))
    return f
def HM(ad, acik, fn, yuk=34): tur(ad, yuk, 0, .92, acik, True)(fn)
HM('pide-kasarli', 'Kaşarlı pide', pide(PEYNIR_U, [])); HM('etli-ekmek', 'Kıymalı etli ekmek', pide(KIYMA, [(maydanoz, 26), (biber_y, 6)])); HM('pizza-sebzeli', 'Sebzeli pizza', pide(PEYNIR_U, [(mantar, 7), (biber, 6), (biber_y, 7), (zeytin, 9), (IZG_D, 5), (KOYU_, 3)], False), 42); HM('focaccia', 'Domatesli, zeytinli focaccia', pide(lambda: mal('foc', hx('#E0AE5A'), hx('#C98E3A'), 4, puruz=.4, cila=.3, kab=[('voronoi', 6, -.9)]), [(cherry, 9), (zeytin, 9), (KOYU_, 4)], False), 40)
def dilimli(m_, w, d, h, n, ic=None, cizgi=0, yuv=.10):
    """Yan yana, biri öne yaslı börek parçaları"""
    def f():
        def bir():
            o = levha('b', dis_dik(w, d, min(w, d) * .3, 380, .02), h, min(yuv, h * .45), lambda x, y: .04 * (1 - (2 * x / w) ** 2) * (1 - (2 * y / d) ** 2), m=m_(), nr=60, yan=16, kenar_k=0); boz(o, .016, 5)
            if cizgi:
                for v, nr_ in normaller(o): v.co += nr_ * .013 * sin(v.co.x * 2 * pi * cizgi) * (.3 + .7 * abs(nr_.z))
            G = [o]
            if ic: i = levha('i', dis_dik(w * .985, d * .80, .06, 200, .03), h * .42, .04, m=ic(), nr=14, kenar_k=0); boz(i, .015, 8); i.location = (.035, 0, h * .28); uygula(i); G.append(i)
            return birles(G)
        for x, y, z, a in ((-.42, .52, 0, (0, 0, 18)), (.30, .10, 0, (0, 0, 22)), (-.10, -.52, .10, (16, 0, 14)))[:n]: yer(bir(), (x, y, z), a)
    return f
YB = lambda: YUF('#D08E36', '#B06C1C')
HM('borek-kol', 'Peynirli kol böreği dilimleri', dilimli(YB, 1.5, .52, .42, 3, lambda: PM('#F4EDDA', '#E9DFC6'), 5, .18), 28); HM('borek-pacanga', 'Paçanga börekleri', dilimli(YB, 1.35, .46, .30, 3, KIYMA, 0, .13), 28); HM('borek-talas', 'Etli talaş börekleri', dilimli(lambda: YUF('#D9A24A', '#BE7E2A'), 1.0, .85, .42, 3, KIYMA, 0, .10), 28); HM('puf-borek', 'Puf börekler', lambda: yarim_ay(('#DDA44C', '#C4842E')), 30); HM('borek-cig', 'Kızarmış çiğ börek', lambda: yarim_ay(('#D08A34', '#B4701E'), None, .015), 30); HM('puf-tatli', 'Milföy puf hamuru', dilimli(lambda: YUF('#DBA24A', '#C08030'), 1.05, .80, .44, 3, BES, 0, .08), 28)
def katmer_f():
    o = levha('k', dis_dik(1.9, 1.5, .12, 420, .03), .13, .045, lambda x, y: .02 * gur(x * 3, y * 3), m=YUF('#DBA24A', '#C08030'), nr=70, yan=10, kenar_k=0); yer(o, (0, 0, 0), (0, 0, 20)); serpis([(rnd.uniform(-.7, .7), rnd.uniform(-.55, .55), .16) for _ in range(170)], km('fistik'), .032); yer(rozet(KREMA('#F8F3E6'), .26, .24), (.02, .0, .14))
HM('katmer', 'Fıstıklı, kaymaklı katmer', katmer_f)
def tostlar(ek, sus=(), izgara=True, renk=('#DDA858', '#C08438'), kat2=True):
    def f():
        def bir():
            m = mal('tost', hx(renk[0]), hx(renk[1]), 4, kavruk=hx('#7A3E12'), puruz=.65, ss=.15, sso=.03, kab=[('voronoi', 26, -.4), ('gurultu', 40, .5)]); D = dis_dik(1.12, 1.02, .16, 360, .02); G = []; z = 0
            for kt in range(2 if kat2 else 1):
                o = levha('t', D, .15, .035, m=m, nr=80, yan=6, kenar_k=0); o.data.attributes['k'].data.foreach_set('value', [max(yum(.90, 1.0, max(abs(v.co.x) / .56, abs(v.co.y) / .51)) * .7, (.85 * yum(.045, .018, abs(((v.co.x + 9) % .22) - .11)) if izgara else 0) * (v.co.z > .12)) for v in o.data.vertices]); boz(o, .008, 8); o.location.z = z; uygula(o); G.append(o); z += .14
                if kt == 0:
                    for h, m_, pay in ek: q = levha('e', [(x * pay, y * pay) for x, y in dis_dik(1.12, 1.02, .16, 240, .03)], h, h * .4, lambda x, y: .012 * gur(x * 5, y * 5), m=m_(), nr=30, kenar_k=0); q.location.z = z; uygula(q); G.append(q); z += h * .92
            for yap, n in sus:
                s = yap()
                for i in range(n): c = s.copy(); c.data = c.data.copy(); bpy.context.collection.objects.link(c); a = 2 * pi * i / n + .4; r_ = .30 if n > 1 else 0; yer(c, (r_ * cos(a), r_ * sin(a), z + .05), (6, 0, 70 * i)); uygula(c); G.append(c)
                sil(s)
            return birles(G)
        yer(bir(), (-.42, .46, 0), (0, 0, 18)); yer(bir(), (.40, -.42, .0), (0, 0, 26))
    return f
KAS = lambda: mal('kasar', hx('#F2BE46'), hx('#E9AE30'), 4, puruz=.3, ss=.4, ssr=(1, .7, .2), sso=.05, cila=.25); AVO = lambda: mal('avokado', hx('#B9CC62'), hx('#98B044'), 6, puruz=.4, ss=.35, ssr=(.8, 1, .3), sso=.04, kab=[('gurultu', 12, .6)]); FEZ = lambda: mal('ezme', hx('#B8742E'), hx('#A5621E'), 4, puruz=.3, ss=.3, sso=.04, cila=.25)
HM('tost-avokado', 'Avokadolu ekmek dilimleri', tostlar([(.09, AVO, .94)], [(susam_, 12), (cherry, 3)], False, kat2=False)); HM('ekmek-muzlu', 'Fıstık ezmeli, muzlu ekmek dilimleri', tostlar([(.07, FEZ, .93)], [(lambda: dilim_disk(muz(), .19, .06), 4)], False, kat2=False)); HM('yumurtali-ekmek', 'Tavada yumurtalı ekmek dilimleri', tostlar([], [], False, ('#E5AE42', '#C27E22'), False))
def club():
    def bir():
        z = 0; G = []; U = [(-.62, -.40), (.62, -.40), (0, .72)]; D = []
        for a, b in zip(U, U[1:] + U[:1]): D += [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0, 1, 100, endpoint=False)]
        for h, m_, p_ in ((.12, EKMEK, 1), (.04, lambda: yas('marul', '#7FAF3A', '#5E9428', kab=[('gurultu', 9, .6)]), 1.05), (.07, lambda: yas('tavuk', '#EBCFA0', '#D9B27A'), .98), (.11, EKMEK, 1), (.06, lambda: yas('domates', '#CC2A1C', '#B82416'), .97), (.05, KAS, 1.02), (.04, lambda: yas('marul', '#7FAF3A', '#5E9428', kab=[('gurultu', 9, .6)]), 1.05), (.12, EKMEK, 1)):
            o = levha('c', [(x * p_, y * p_) for x, y in D], h, min(.03, h * .4), lambda x, y: .012 * gur(x * 5, y * 5), m=m_(), nr=40, yan=5, kenar_k=0); boz(o, .010, 7); o.location.z = z; uygula(o); G.append(o); z += h * .95
        G.append(tup('kurdan', [(0, 0, z - .1), (0, 0, z + .38)], .014, mal('kurdan', hx('#D9B47A'), puruz=.6), 8, 2)); c = cherry(); c.location = (0, 0, z + .20); uygula(c); c.data.transform(Matrix.Translation((0, 0, z + .2)) @ Matrix.Scale(.6, 4) @ Matrix.Translation((0, 0, -z - .2))); G.append(c); return birles(G)
    yer(bir(), (-.46, .40, 0), (0, 0, 12)); yer(bir(), (.46, -.36, 0), (0, 0, -20))
HM('club-sandvic', 'Üç katlı club sandviç', club, 22)
def simit_tost(ic):
    def f():
        m = biskuvi_m('#C07428', '#A85C18', '#7E4212', cila=.15); s = susam_m()
        def yarim_h(z, ust): H = [[((.80 + .24 * cos(f)) * cos(a), (.80 + .24 * cos(f)) * sin(a), z + max(0, .20 * sin(f)) * (1 if ust else -1)) for a in (2 * pi * i / 180 for i in range(180))] for f in (2 * pi * j / 40 for j in range(41))]; o = boz(halkalar('h', H, m), .010, 5); return serp(o, 900, s, (.030, .044), .15) if ust else o
        yarim_h(.20, False); z = .20
        for h, m_, tas in ic: H = [[((.80 + (.25 + tas) * cos(f)) * cos(a) * (1 + .02 * sin(9 * a)), (.80 + (.25 + tas) * cos(f)) * sin(a), z + h / 2 + h / 2 * sin(f) + (.02 * sin(23 * a) if tas > .03 else 0)) for a in (2 * pi * i / 180 for i in range(180))] for f in (2 * pi * j / 16 for j in range(17))]; halkalar('ic', H, m_()); z += h
        yarim_h(z, True)
    return f
YES_M = lambda: yas('marul', '#7FAF3A', '#5E9428', kab=[('gurultu', 9, .6)]); DOM_K = lambda: yas('domates', '#CC2A1C', '#B82416')
HM('simit-tost', 'Kaşarlı simit tost', simit_tost([(.09, KAS, .05)]), 30); HM('simit-peynirli', 'Beyaz peynirli, domatesli simit', simit_tost([(.05, YES_M, .06), (.07, DOM_K, .0), (.10, lambda: PM('#F2EBD8', '#E6DCC2'), .02)]), 30)
def SVK(ad, acik, *a, **k): tur(ad, 20, aciklama=acik)(lambda: tatli.sandvic(*a, **k))
tatli_ic = tatli.sandvic
SVK('ekmek-kofteli', 'Kebaplı yarım ekmek', 'baget', ['marul', 'dana', 'domates']); SVK('ekmek-doner', 'Tavuk dönerli yarım ekmek', 'baget', ['marul', 'tavuk', 'domates', 'salatalik']); SVK('kumru', 'Kaşarlı, sucuklu kumru', 'ciabatta', ['peynir', 'dana', 'domates'], 'susam', renk=('#D2934A', '#BC7830')); SVK('sandvic-meze', 'Peynir ezmeli, yeşillikli sandviç', 'ciabatta', ['krem', 'marul', 'salatalik', 'domates'], renk=('#DDB27A', '#CC9A5C'))

# ---------------------------------------------------------------- kalan tatlılar ve içecek yanı
tur('mozaik-pasta', 26, aciklama='Bisküvili mozaik pasta dilimleri')(lambda: tatli.baton(('#3E2010', '#2E160A'), [('ekmek', 30, .085)], '#241006')); tur('mozaik-fistikli', 26, aciklama='Fıstıklı mozaik pasta dilimleri')(lambda: tatli.baton(('#3E2010', '#2E160A'), [('ekmek', 20, .085), ('fistik', 34, .045)], '#241006'))
CO('kurabiye-acibadem', 'Acıbadem kurabiyeleri', ('#D9A45A', '#C68C40'), [('badem', 3, .10)], '#A86A24'); CO('kurabiye-portakalli', 'Portakallı kurabiyeler', ('#E9B45A', '#DDA040'), [('krokan', 26, .03)]); CO('cookie-karamelli', 'Karamelli kurabiyeler', ('#D9A050', '#C88C3C'), [('krokan', 16, .07), ('cikolata', 9, .07)])
SR('truf-karamelli', 'Karamelli çikolata topları', lambda: toplu(('#4A2612', '#3A1C0C'), 16, .27, (1, 1, .95), mat=True)); SR('hosmerim', 'Peynirli höşmerim dilimleri', lambda: blok_tatli(lambda: mal('hosmerim', hx('#E9B44E'), hx('#D99C36'), 9, puruz=.4, cila=.3, ss=.3, sso=.04, kab=[('voronoi', 20, .8), ('gurultu', 30, .6)]), 0, h=.30, sus=us_topla('hindistan', 40, .014))); SR('kazandibi-fistikli', 'Fıstıklı kazandibi', lambda: blok_tatli(lambda: PM('#F3E6CA', '#EAD8B0'), 0, w=.95, d=.62, h=.30, sus=lambda h: [levha_ust(h)] + us_topla('fistik', 46, .026)(h + .03)))
def levha_ust(h): o = levha('u', dis_dik(.955, .625, .04, 300, .01), .04, .015, m=mal('yanik', hx('#A8601E'), hx('#7E3E10'), 4, puruz=.35, cila=.3), nr=30, kenar_k=0); o.location.z = h - .01; uygula(o); return o
SR('kabak-dondurmali', 'Dondurmalı kabak tatlısı', lambda: blok_tatli(lambda: yas('kabak', '#E8761A', '#D9620E', cila=.6, puruz=.14), 0, w=.85, d=.62, h=.30, yer_=((-.42, .36), (.44, -.36)), sus=ikisi(dond_top, us_topla('ceviz', 20, .036)))); SR('yulaf-bar', 'Ev yapımı yulaf barlar', lambda: blok_tatli(lambda: mal('yulaf', hx('#D9AE6E'), hx('#B8864A'), 12, puruz=.7, ss=.2, sso=.03, kab=[('voronoi', 14, 1), ('gurultu', 24, .8)]), 0, w=1.35, d=.42, h=.24, yer_=((-.10, .52), (.02, .0), (.10, -.52)), sus=us_topla('ceviz', 26, .045, .8, .55, .14)))
KT('zerde', 'Kâsede fıstıklı zerde', ('#EFB82E', '#E4A81C'), hep(daire_serp('fistik', 50, .03, .5), daire_serp('hindistan', 30, .03, .7)), .02); KT('panna-cotta-fistikli', 'Kâsede fıstıklı panna cotta', ('#F4ECDA',), hep(daire_serp('fistik', 130, .032, .55), daire_serp('kadayif', 60, .04, .6)), .015); KT('krem-santi', 'Kâsede krem şanti', ('#F6EFE0',), lambda z: yer(rozet(KREMA('#EFE6D4'), .85, .75, 8), (0, 0, z - .06)), .02); KT('kahve-surubu', 'Kâsede karamel şurubu', ('#B5691E', '#9E5612'), None, .03)
tur('kahve-kremasi', 38, 0, .85, 'Kâsede toz kahve kreması')(lambda: (kase(), yuzey(.58, lambda x, y: .26 * yum(1.0, 0, math.hypot(x, y)) + .03 * gur(x * 3, y * 3), mal('toz', hx('#EFE3C8'), hx('#E6D6B4'), 5, puruz=.95, ss=.2, sso=.02, kab=[('gurultu', 60, .8), ('gurultu', 20, .4)]))))
def krep():
    m = mal('krep', hx('#E2B468'), hx('#C48A3A'), 5, benek=(hx('#A8662A'), 7, .60), puruz=.55, ss=.2, sso=.03, kab=[('gurultu', 14, .3)])
    for i, (x, y, a) in enumerate(((-.40, .42, 10), (.10, .02, 24), (.52, -.42, 16))):
        D = [(0, 0)] + [(1.25 * cos(t), 1.25 * sin(t)) for t in np.linspace(0, pi / 2.4, 120)]; Q = D + [D[0]]; C = []
        for p_, q_ in zip(Q, Q[1:]): n = max(1, int(math.dist(p_, q_) / .012)); C += [(p_[0] + (q_[0] - p_[0]) * k / n - .58, p_[1] + (q_[1] - p_[1]) * k / n - .42) for k in range(n)]
        G = []
        for k in range(3): o = levha('k', C, .035, .012, lambda u, v: .02 * gur(u * 3, v * 3, k), m=m, nr=40, kenar_k=0); o.location.z = .05 * k; uygula(o); G.append(o)
        s = sos('#2E1408'); G += [tup('s', [(-.40 + .95 * t, -.22 + .16 * j + .06 * sin(12 * t + j), .165) for t in np.linspace(0, .85 - .18 * j, 40)], .026, s, 10, 3) for j in range(3)]; yer(birles(G), (x, y, .10 * i), (0, 0, a))
SR('krep-cikolatali', 'Çikolata soslu krepler', krep, 34)
tur('kadayif-tel', 34, aciklama='Çiğ tel kadayıf')(lambda: [tup('t', [(q * cos(a + 2.2 * t) * 1.1, q * sin(a + 2.2 * t) * .85, z + .04 * sin(6 * t + a)) for t in np.linspace(0, 1, 26)], .014, MK_, 6, 1) for MK_ in [mal('tel', hx('#F3E3BC'), hx('#E9D3A0'), 4, puruz=.7, ss=.3, sso=.03)] for q, a, z in ((rnd.uniform(.12, 1.0), rnd.uniform(0, 6.3), rnd.uniform(.03, .10) + .34 * rnd.random() * yum(1.0, .2, 0)) for _ in range(620))])
def pamuk():
    m = mal('pamuk', hx('#F6B6CC'), hx('#F1A2BE'), 3, puruz=1, ss=.7, ssr=(1, .6, .7), sso=.14, tuy=.6, kab=[('gurultu', 30, 1), ('gurultu', 80, 1)]); o = kure(.85, (0, 0, 2.0), (1, 1, 1.05), m, 90); boz(o, .20, 1.6, 6); boz(o, .06, 7, 5); tup('c', [(0, 0, 0), (0, 0, .7), (0, 0, 1.4)], .035, mal('cubuk', hx('#EFE4CC'), puruz=.7), 12, 2)
tur('pamuk-seker', 10, aciklama='Pembe pamuk şeker')(pamuk)
def misir_koz():
    m = mal('misir', hx('#EFB72E'), hx('#D9941C'), 4, kavruk=hx('#5A2E10'), puruz=.35, cila=.25, ss=.35, sso=.04)
    def bir():
        H, K = [], []; n = 224; J = 150
        for j in range(J + 1):
            t = j / J; r = .30 * (1 - .55 * t ** 3) * yum(-.02, .05, t) ** .3; h = []
            for i in range(n): a = 2 * pi * i / n; e = abs(sin(a * 8)) ** .5 * abs(sin(t * 30 * pi)) ** .5; h.append((-1.1 + 2.2 * t, (r + .045 * e) * cos(a), .32 + (r + .045 * e) * sin(a))); K.append(yum(.08, .42, noise.noise(Vector((t * 7, cos(a) * 1.6, sin(a) * 1.6)))) * .9)
            H.append(h)
        return halkalar('m', [[(-1.11, 0, .32)]] + H + [[(1.12, 0, .32)]], m, [0] + K + [0])
    yer(bir(), (-.05, .40, 0), (0, 0, 16)); yer(bir(), (.10, -.42, 0), (0, 0, 10))
tur('misir-koz', 28, aciklama='Közlenmiş koçan mısır')(misir_koz)
tur('et-kusbasi', 34, aciklama='Çiğ dana kuşbaşı')(lambda: yigin([kupb(mal('et', hx('#A8242A'), hx('#C04A46'), 6, benek=(hx('#EFD0C4'), 7, .64), puruz=.3, ss=.5, ssr=(1, .2, .2), sso=.06, cila=.35, rast=(.005, .06, .10), kab=[('gurultu', 14, .3)]), a, b, .30, .03) for a, b in ((.38, .34), (.34, .30), (.42, .32))], 34, r=1.0))
PG('paskalya', 'Paskalya çöreği', ('#A85E1E', '#8E4A12'), ('badem', 30, (.07, .10)), (1.35, .95, .62), n=2)
tur('tava-keki', 27, aciklama='Tavada pişen sade kek dilimleri')(lambda: pasta([('k', VAN, .46)], mal('kabuk', hx('#C98A3E'), hx('#A8662A'), 3, puruz=.5, cila=.15), None, lambda_kap()))
def lambda_kap(): return mal('kabuk', hx('#C98A3E'), hx('#A8662A'), 3, puruz=.6)
tur('pasta-dondurma', 27, 0, .86, 'Bir dilim dondurmalı pasta', True)(lambda: pasta([('k', KAK, .16), ('m', dondurma_m('#F6EBD2', '#EEDFBE'), .28), ('m', dondurma_m('#E9A9B4', '#DE94A2'), .28)], sos('#3A1A0C'), hep(kirinti('fistik', 60, .035, .1), rozetler('#F6EEE0'))))

@tur('grissini', 34, aciklama='Çubuk ekmek (grissini)')
def grissini():
    m = mal('cubuk', hx('#E3B76E'), hx('#C98F45'), 4, uzat=(.6, 3, 3), puruz=.55, ss=.15, sso=.03, kab=[('gurultu', 24, .4)]); S = []
    for i in range(4):
        L = rnd.uniform(1.15, 1.3); e = rnd.uniform(-.05, .05); f = rnd.uniform(0, 6); o = tup('c', [(L * u, e * u * u, 0) for u in np.linspace(-1, 1, 70)], lambda t: .092 * (1 + .10 * sin(9 * t + f)) * (1 if .03 < t < .97 else .75), m, 22, 4); boz(o, .014, 5); S.append(o)
    for i in range(16): kopya(S[i % 4], (rnd.uniform(-.10, .10), (i % 6 - 2.5 + .5 * (i // 6 % 2)) * .21, .095 + (i // 6) * .175), (rnd.uniform(0, 360), rnd.uniform(-1.5, 1.5), 16 + rnd.uniform(-6, 6)))
    sil(*S)

if __name__ == '__main__': urun.main()
