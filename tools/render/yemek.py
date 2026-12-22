# Fotoğrafı bulunmayan yemeklerin kendi üretimimiz görselleri: çorba, salata, kâse, pilav, makarna, tencere yemeği, dürüm, tart, şerbetli
# tatlı, hamur işi, peynir ve kuruyemiş. Aynı kâse, ışık, kamera ve gölge (22 Aralık 2026). Marka ya da zincir ürününün kopyası değildir.
#   python tools/render/yemek.py [tür ...] [--cikti img/urun/tur] [--buyuk img/uretim] [--boyut 800] [--ornek 64]
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import urun, tatli
from tatli import *
TUR.clear()

# ---------------------------------------------------------------- malzemeler ve parça şablonları (kapanı ağırlık merkezinde)
def yas(ad, a, b, **k): return mal(ad, hx(a), hx(b), 6, **{'puruz': .32, 'ss': .4, 'ssr': (1, .5, .3), 'sso': .05, 'cila': .25, 'rast': (.008, .08, .10), 'kab': [('gurultu', 14, .2)], **k})
def et_m(a='#8A5434', b='#6E3E24'): return mal('et', hx(a), hx(b), 6, puruz=.45, ss=.15, sso=.02, cila=.18, rast=(.006, .08, .15), kab=[('gurultu', 18, .6), ('voronoi', 30, .4)])
def yaprak(boy=.30, a='#7FAF3A', b='#5E9428', kiv=.30):
    m = mal('yaprak', hx(a), hx(b), 4, puruz=.42, ss=.35, ssr=(.5, 1, .2), sso=.03, rast=(.02, .1, .15), kab=[('gurultu', 9, .4)]); s = rnd.uniform(0, 50); H = []
    n = 14; V = []
    for ust in (0, 1):
        for i in range(n):
            for j in range(n):
                u, v = 2 * i / (n - 1) - 1, 2 * j / (n - 1) - 1; w = (1 - .55 * abs(u) ** 2.4) * (1 + .16 * noise.noise(Vector((u * 4, v * 3, s)))); z = kiv * boy * (u * u * .9 + .5 * sin(5 * v + s) * abs(v) + noise.noise(Vector((u * 2.5, v * 2.5, s + 3)))); V.append((u * boy, v * w * boy * .8, z + ust * .012))
    F = []
    for i in range(n - 1):
        for j in range(n - 1): a_ = i * n + j; F.append((a_, a_ + 1, a_ + n + 1, a_ + n)); F.append((n * n + a_, n * n + a_ + n, n * n + a_ + n + 1, n * n + a_ + 1))
    kn = [(i, 0) for i in range(n)] + [(n - 1, j) for j in range(1, n)] + [(i, n - 1) for i in range(n - 2, -1, -1)] + [(0, j) for j in range(n - 2, 0, -1)]
    for (i, j), (k, l) in zip(kn, kn[1:] + kn[:1]): F.append((i * n + j, k * n + l, n * n + k * n + l, n * n + i * n + j))
    return orgu('yaprak', V, F, m)
def kupb(m, a=.20, b=None, c=None, oy=.012):
    b, c = b or a, c or a; o = levha('k', dis_dik(a, b, min(a, b) * .16, 80, oy * .6), c, min(a, b, c) * .14, m=m, nr=9, yan=5, kenar_k=0); o.data.transform(Matrix.Translation((0, 0, -c / 2))); return boz(o, oy, 5)
def top(m, r=.13, ol=(1, 1, 1), oy=.05): return boz(kure(r, (0, 0, 0), ol, m, 20), r * oy, 1.0 / r * .8)
def topak(m, r=.15, ol=(1.2, .9, .7)): return boz(boz(kure(r, (0, 0, 0), ol, m, 22), r * .30, .55 / r, 4), r * .10, 1.6 / r, 3)
def cubuk(m, L=.4, r=.04, eg=.06, bic=None): s = rnd.uniform(-1, 1); return tup('c', [(t * L / 2, eg * s * (1 - t * t), eg * .5 * rnd.uniform(-1, 1) * t * t) for t in np.linspace(-1, 1, 12)], r, m, 10, 3, bicim=bic)
def cherry(): return boz(kure(.17, (0, 0, 0), (1, 1, .95), yas('domates', '#D42A1C', '#C01E14', puruz=.14, cila=.7), 24), .006, 4)
def domates(): o = kure(.27, (0, 0, 0), (1, 1, .9), yas('domates', '#CF2B1C', '#DB4630', puruz=.2, cila=.5), 24); kes(o, 0, 1, 0, 1); o.data.transform(Matrix.Translation((-.10, -.10, 0))); return o
def salatalik(r=.19):
    m = mal('salatalik', hx('#CFE0A0'), hx('#BCD185'), 7, kavruk=hx('#2F5F1E'), puruz=.28, ss=.4, ssr=(.7, 1, .4), sso=.04, cila=.3); o = levha('s', dis_daire(r, 70, .02), .05, .012, m=m, nr=12, kenar_k=0); o.data.attributes['k'].data.foreach_set('value', [yum(.90, .97, math.hypot(v.co.x, v.co.y) / r) for v in o.data.vertices]); o.data.transform(Matrix.Translation((0, 0, -.025))); return o
def zeytin(a='#231A1E', b='#33262A'): return donel('z', [((.085 + .045 * cos(f)), .06 * sin(f)) for f in np.linspace(0, 2 * pi, 20)], yas('zeytin', a, b, puruz=.2, cila=.5), 40)
def peynir(a='#F7F3E8', b='#EDE6D4', r=.18): return kupb(mal('peynir', hx(a), hx(b), 5, puruz=.5, ss=.4, ssr=(1, .85, .6), sso=.05, kab=[('gurultu', 18, .3)]), r)
def misir(): o = kure(.085, (0, 0, 0), (1, .8, 1.05), yas('misir', '#F5C42E', '#EEB01C', cila=.4), 14); return bukum(o, lambda x, y, z: (x * (1 - 1.8 * max(0, -z)), y * (1 - 2.4 * max(0, -z)), z))
def nohut(): return boz(kure(.105, (0, 0, 0), (1.05, 1, .95), yas('nohut', '#E3BE78', '#D5AA5E', puruz=.42, cila=.12), 18), .010, 7)
def fasulye(a='#6E1C1A', b='#571412'): o = kure(.12, (0, 0, 0), (1.15, .62, .6), yas('fasulye', a, b, puruz=.22, cila=.4), 16); return bukum(o, lambda x, y, z: (x, y + 2.2 * x * x, z))
def bezelye(): return top(yas('bezelye', '#7FA32F', '#6C8E26', ssr=(.6, 1, .2)), .085)
def havuc(): return kupb(yas('havuc', '#E57A1C', '#D66612'), .15)
def havuc_ip(): return cubuk(yas('havuc', '#E8801E', '#DA6C12'), .42, .022, .10)
def lahana(a='#EDEFCF', b='#D5E0A4'): return cubuk(yas('lahana', a, b), .46, .028, .13, lambda f, t: .35 + .65 * abs(cos(f)))
def mor(): return lahana('#8A3F7E', '#6E2C66')
def kruton(): return kupb(mal('kruton', hx('#D9A256'), hx('#B97A30'), 6, puruz=.8, kab=[('voronoi', 20, -.6), ('gurultu', 40, .5)]), .20, .17, .13, .02)
def tavuk(): return topak(mal('tavuk', hx('#E8C692'), hx('#C08A48'), 5, puruz=.5, ss=.25, ssr=(1, .7, .5), sso=.03, cila=.12, rast=(.006, .08, .10), kab=[('gurultu', 16, .5)]), .16, (1.35, .75, .6))
def somon(): return kupb(mal('somon', hx('#F2834E'), hx('#F7B48E'), 9, uzat=(1, 4, 1), puruz=.25, ss=.5, ssr=(1, .4, .2), sso=.06, cila=.4), .22, .20, .15, .015)
def ton(): return topak(mal('ton', hx('#D9A98E'), hx('#C28E72'), 7, puruz=.5, ss=.3, sso=.04, kab=[('gurultu', 18, .5)]), .15)
def ton_cig(): return kupb(mal('ton', hx('#B53A3E'), hx('#C95A5A'), 7, puruz=.25, ss=.5, ssr=(1, .2, .2), sso=.06, cila=.4), .22, .20, .15, .015)
def et(r=.17): return topak(et_m(), r, (1.15, .95, .8))
def patates(): return topak(yas('patates', '#EFD283', '#E2BE62', puruz=.42, cila=.15), .20, (1.1, .9, .75))
def biber(a='#C6241A', b='#AF1A12'): return tup('b', [(.17 * cos(t), .17 * sin(t) * .9, .03 * sin(2 * t)) for t in np.linspace(.3, 2.9, 16)], .045, yas('biber', a, b, puruz=.16, cila=.6), 12, 3, bicim=lambda f, t: .35 + .65 * abs(sin(f)))
def biber_y(): return biber('#5C9A2A', '#4A8420')
def sogan(): return biber('#EFE4EC', '#D6A8C8')
def mantar():
    m = mal('mantar', hx('#E6D3B4'), hx('#CDB48E'), 6, kavruk=hx('#8A6440'), puruz=.45, ss=.3, sso=.03, cila=.1); D = [(.21 * cos(t), .02 + .17 * sin(t)) for t in np.linspace(-.15, pi + .15, 40)] + [(-.07, -.02), (-.06, -.16), (.06, -.16), (.07, -.02)]; Q = D + [D[0]]; C = []
    for p, q in zip(Q, Q[1:]): n = max(1, int(math.dist(p, q) / .012)); C += [(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n) for i in range(n)]
    o = levha('m', C, .06, .015, m=m, nr=12, kenar_k=.7); o.data.transform(Matrix.Translation((0, 0, -.03))); return o
def brokoli(a='#4E8A2C', b='#3A6E20', s='#A9C46C'):
    m = yas('brokoli', a, b, puruz=.6, cila=0, kab=[('voronoi', 40, .8), ('gurultu', 60, .6)]); L = [tup('s', [(0, 0, -.18), (0, 0, .02)], .06, yas('sap', s, s), 12, 3)]
    for i in range(9): a_ = i * 2.4; q = .13 * (i / 8) ** .5; L.append(boz(kure(.085, (q * cos(a_), q * sin(a_), .07 - q * .35), m=m, ayrinti=14), .016, 16, 3))
    return birles(L)
def karnabahar(): return brokoli('#F3EAD2', '#E8D9B4', '#DDE3B4')
def bamya(): return tup('b', [(0, 0, z) for z in np.linspace(-.17, .17, 14)], lambda t: .075 * (1 - .75 * t ** 2.2), yas('bamya', '#7D9438', '#6A822C'), 40, 3, bicim=lambda f, t: 1 + .08 * cos(5 * f))
def pirasa(): return donel('p', [(0, -.07), (.10, -.07), (.13, -.05), (.135, 0), (.13, .05), (.115, .07), (.105, .058), (.09, .07), (.075, .058), (.06, .07), (.04, .058), (0, .07)], yas('pirasa', '#D9E3A8', '#B5CC74'), 36)
def pancar(): return kupb(yas('pancar', '#8A1238', '#6E0C2C', cila=.5), .19)
def elma(): return kupb(mal('elma', hx('#F3ECC8'), hx('#EADFAE'), 5, puruz=.35, ss=.45, ssr=(1, .9, .5), sso=.05, cila=.15), .19, .16, .14)
def ceviz(): return topak(km('ceviz'), .13, (1.1, 1, .7))
def kinoa(): return top(yas('kinoa', '#E6CF9A', '#D6B878', cila=.05, puruz=.5), .045)
def pirinc(a='#F7F1E3', b='#EFE6D0'): return kure(.075, (0, 0, 0), (1, .36, .34), yas('pirinc', a, b, puruz=.4, cila=.08), 9)
def bulgur(): return kure(.05, (0, 0, 0), (1, .75, .7), yas('bulgur', '#D99A4A', '#C98638', puruz=.45, cila=.08), 8)
def kuskus(): return top(yas('kuskus', '#F0D28E', '#E4C070', puruz=.35, cila=.2), .048)
def sehriye(a='#C98A44', b='#B07230'): return cubuk(yas('sehriye', a, b), .24, .022, .03)
def arpa(): return kure(.085, (0, 0, 0), (1, .42, .40), yas('arpa', '#EFCB80', '#DDB058', cila=.15), 9)
def yumurta():
    b = mal('ak', hx('#F8F4EA'), puruz=.28, ss=.5, ssr=(1, .9, .8), sso=.05, cila=.2); s = mal('sari', hx('#F2A92A'), hx('#EB9A1C'), 6, puruz=.5, ss=.4, ssr=(1, .5, .1), sso=.04); o = kure(.21, (0, 0, 0), (1.25, 1, 1), b, 24); kes(o, -1, 1, -1, 1, -1, 0); return birles([o, kure(.115, (0, 0, -.045), (1, 1, .55), s, 18)])
def avokado():
    m = mal('avokado', hx('#DDE08A'), hx('#C3D066'), 3, kavruk=hx('#5E7E26'), puruz=.35, ss=.4, ssr=(.8, 1, .3), sso=.05, cila=.15); D = [((.26 + .02 * sin(t)) * cos(t), (.26) * sin(t)) for t in np.linspace(0, pi, 60)] + [(.14 * cos(t), .14 * sin(t) - .01) for t in np.linspace(pi, 0, 40)]; D = [(x, y - .16) for x, y in D]
    o = levha('a', D, .07, .015, m=m, nr=10, kenar_k=.5); o.data.transform(Matrix.Translation((0, 0, -.035))); return o
def falafel(): return boz(boz(kure(.24, (0, 0, 0), (1, 1, .82), mal('falafel', hx('#9A5E24'), hx('#7A4516'), 8, puruz=.85, kab=[('gurultu', 22, .8), ('voronoi', 34, .6)]), 28), .022, 8), .010, 20)
def kofte(r=.20): return topak(et_m('#7E4A2C', '#63361E'), r, (1.2, .9, .7))
def edam(): return birles([boz(kure(.10, (x, 0, 0), (1, .8, .7), yas('edamame', '#86B23C', '#73A02E', kab=[('gurultu', 40, .5)]), 16), .005, 9) for x in (-.15, 0, .15)])
def maydanoz(): return yaprak(.05, '#4E8A2C', '#3C7220', .4)
def nar(): return top(yas('nar', '#B3122C', '#960C22', puruz=.12, cila=.7), .055, (1, .8, .8))
def susam_(): return kure(.026, (0, 0, 0), (1, .6, .4), susam_m(), 6)
def sac(o_, N, z, egim=25, olcek=(.85, 1.15), ayri=.0, R=.85):
    """Şablonun N kopyasını kâsenin yüzeyine serpiştirir (üst üste binmeyi azaltır); N sayı ya da [(x, y)]"""
    P = []
    if isinstance(N, int):
        for _ in range(N):
            for d in range(40):
                q, a = R * rnd.random() ** .5, rnd.uniform(0, 2 * pi); p = (q * cos(a), q * sin(a))
                if all(math.dist(p, u) > ayri for u in P): break
            P.append(p)
    else: P = N
    for p in P: kopya(o_, (p[0], p[1], z(p) if callable(z) else z), (rnd.uniform(-egim, egim), rnd.uniform(-egim, egim), rnd.uniform(0, 360)), rnd.uniform(*olcek))
    sil(o_)

# ---------------------------------------------------------------- çorba
def corba(renk, sus=(), krem=None, puruz=.22, dalga=.02):
    kase(); m = mal('corba', hx(renk[0]), hx(renk[1]), 3, puruz=puruz, ss=.35, ssr=(1, .6, .35), sso=.06, cila=.35, kab=[('gurultu', 10, .10)]); yuzey(.64, sarmal(dalga, 1.4), m)
    if krem: tup('kr', [((.10 + .050 * a) * cos(a * 1.9), (.10 + .050 * a) * sin(a * 1.9), .672) for a in np.linspace(0, 9, 160)], lambda t: .030 * (1 - .5 * t), mal('krem', hx(krem), puruz=.3, ss=.4, sso=.04, cila=.2), 14, 3, bicim=lambda f, t: 1 if abs(cos(f)) > .5 else .6)
    for f, n, egim, ayri, R in sus: sac(f(), n, .655, egim, ayri=ayri, R=R)
def CB(ad, acik, *a, **k): tur(ad, 38, 0, .80, acik, True)(lambda: corba(*a, **k))
CB('corba-balkabagi', 'Kâsede kremalı bal kabağı çorbası', ('#E8871E', '#DC7812'), [(lambda: top(km('fistik'), .04, (1.4, .8, .5)), 16, 20, .1, .5)], '#F8EFDD')
CB('corba-tavuk-kremali', 'Kâsede kremalı tavuk çorbası', ('#F0DDB0', '#E8D09A'), [(tavuk, 9, 15, .3, .75), (havuc, 7, 40, .2, .8), (maydanoz, 26, 30, .1, .85)])
CB('corba-patates', 'Kâsede patates çorbası', ('#EFD486', '#E6C56C'), [(lambda: kupb(yas('patates', '#F3DC94', '#E6C66E'), .17), 9, 30, .28, .7), (maydanoz, 34, 30, .1, .8)], '#F8F0DE')
CB('corba-pirasa', 'Kâsede pırasa çorbası', ('#DDE0A0', '#CDD488'), [(pirasa, 9, 15, .3, .75), (maydanoz, 14, 30, .1, .8)])
CB('corba-misir', 'Kâsede sütlü mısır çorbası', ('#F4DC8A', '#EDCF6C'), [(misir, 34, 60, .1, .8), (maydanoz, 14, 30, .1, .8)])
CB('corba-hazir', 'Kâsede hazır çorba', ('#D9932E', '#CC8420'), [(kruton, 7, 35, .3, .6), (maydanoz, 12, 30, .1, .8)])
CB('corba-toyga', 'Kâsede yoğurtlu toyga çorbası', ('#EDE4CE', '#E4D8BC'), [(nohut, 10, 40, .25, .75), (lambda: top(mal('nane', hx('#4E6A2A'), hx('#3A5420'), 9, puruz=.8), .018, (1.4, .8, .4)), 90, 20, .03, .8)], '#C8541E')
CB('corba-sehriye', 'Kâsede domatesli şehriye çorbası', ('#C9441C', '#BA3814'), [(lambda: arpa(), 80, 20, .06, .92), (maydanoz, 18, 30, .1, .8)], puruz=.12)

# ---------------------------------------------------------------- salata ve kâseler
def salata(parca_, n=60, dip='#5E8A2A', ust=(), z=.55, sos_=None):
    """parca_: [(şablon, ağırlık)] kâseye fizikle dolar; ust: [(şablon, adet ya da yerler, eğim)] tepeye"""
    S, A = [], []
    for f, w in parca_:
        for _ in range(3 if f in (YES_, KOYU_) else 1): S.append(f()); A.append(w / (3 if f in (YES_, KOYU_) else 1))
    kaseye(S, n, yas('dip', dip, dip), z, agirlik=A)
    ustz = 1.04 if any(f in (YES_, KOYU_) for f, _ in parca_) else .92
    for f, N, eg in ust: sac(f(), N, lambda p: ustz - .16 * (p[0] ** 2 + p[1] ** 2), eg, ayri=.3, R=.72)
YES_ = lambda: yaprak(rnd.uniform(.20, .28)); KOYU_ = lambda: yaprak(rnd.uniform(.20, .28), '#3F7A26', '#2E611A')
def SL(ad, acik, *a, **k): tur(ad, 40, 0, .92, acik)(lambda: salata(*a, **k))
SL('salata-hellimli', 'Kâsede ızgara hellimli yeşil salata', [(YES_, 5), (cherry, 3), (salatalik, 3)], 44, ust=[(lambda: kupb(mal('hellim', hx('#F0DDA8'), hx('#B8742A'), 4, gecis=(.45, .62), puruz=.5, ss=.3, sso=.04), .42, .28, .10), 5, 14)])
SL('salata-caprese', 'Kâsede domatesli, mozzarellalı salata', [(domates, 4), (lambda: top(mal('mozzarella', hx('#F9F6EE'), puruz=.3, ss=.5, ssr=(1, .9, .8), sso=.05, cila=.2), .20), 4), (KOYU_, 3)], 34)
SL('salata-fattus', 'Kâsede kızarmış ekmekli fattuş salatası', [(YES_, 5), (cherry, 2), (salatalik, 3), (kruton, 4), (sogan, 1)], 52)
SL('salata-coleslaw', 'Kâsede havuçlu lahana salatası', [(lahana, 7), (havuc_ip, 3), (mor, 1)], 240, '#EDEBCF')
SL('salata-pancar', 'Kâsede pancar salatası', [(pancar, 6), (lambda: yaprak(.12, '#4E8A2C', '#3C7220'), 1)], 80, '#6E0C2C')
SL('salata-waldorf', 'Kâsede elmalı, cevizli waldorf salatası', [(elma, 5), (ceviz, 3), (lambda: kupb(yas('kereviz', '#C5D98A', '#B2CA70'), .15), 3), (YES_, 1)], 80, '#EFE8CC')
SL('salata-nicoise', 'Kâsede ton balıklı, yumurtalı niçoise salatası', [(YES_, 4), (cherry, 2), (ton, 3), (zeytin, 2), (lambda: cubuk(yas('fasulye', '#6E9A34', '#5C8628'), .5, .038), 3)], 54, ust=[(yumurta, 4, 14)])
SL('salata-cobb', 'Kâsede tavuklu, yumurtalı cobb salatası', [(YES_, 5), (cherry, 2), (tavuk, 4), (misir, 2)], 54, ust=[(yumurta, 3, 14), (avokado, 3, 14)])
SL('salata-ahtapot', 'Kâsede ahtapot salatası', [(lambda: donel('ah', [(0, -.07), (.13, -.07), (.15, -.04), (.15, .04), (.13, .07), (0, .07)], mal('ahtapot', hx('#F3DDD2'), hx('#B0506A'), 5, gecis=(.42, .62), puruz=.3, ss=.4, sso=.04, cila=.3), 30), 6), (biber, 2), (YES_, 2), (zeytin, 1)], 62)
SL('salata-biber', 'Kâsede közlenmiş biber salatası', [(biber, 8), (lambda: biber('#D9561C', '#B83C10'), 3), (lambda: yaprak(.10, '#4E8A2C', '#3C7220'), 1)], 90, '#A82016')
SL('salata-rus', 'Kâsede mayonezli rus salatası', [(havuc, 3), (bezelye, 4), (lambda: kupb(yas('patates', '#F1E2AE', '#E6D290'), .16), 5), (lambda: topak(mal('mayonez', hx('#F5EFDC'), puruz=.3, ss=.4, sso=.05, cila=.3), .16), 3)], 95, '#F0E8CE')
SL('salata-sebze-cubuk', 'Kâsede havuç ve salatalık çubukları', [(lambda: kupb(yas('havuc', '#E57A1C', '#D66612'), .85, .13, .13, .008), 1), (lambda: kupb(yas('salatalik', '#BBD484', '#8DB34C'), .85, .13, .13, .008), 1)], 34, '#CFE0A0')
SL('edamame', 'Kâsede haşlanmış edamame', [(edam, 1)], 66, '#7AA630')
SL('bowl-kinoa-tavuk', 'Kâsede tavuklu kinoa', [(kinoa, 1)], 620, '#DCC286', z=.62, ust=[(tavuk, 7, 30), (cherry, 4, 20), (avokado, 3, 14)])
SL('bowl-poke-somon', 'Kâsede somonlu poke', [(pirinc, 1)], 560, '#F3ECDC', z=.62, ust=[(somon, 9, 30), (avokado, 3, 14), (salatalik, 4, 20), (edam, 3, 30)])
SL('bowl-poke-ton', 'Kâsede ton balıklı poke', [(pirinc, 1)], 560, '#F3ECDC', z=.62, ust=[(ton_cig, 9, 30), (avokado, 3, 14), (salatalik, 4, 20), (havuc_ip, 8, 20)])
SL('bowl-falafel', 'Kâsede humuslu falafel', [(YES_, 4), (cherry, 2), (salatalik, 2), (nohut, 2)], 50, ust=[(falafel, 5, 40)])
SL('bowl-burrito', 'Kâsede tavuklu burrito', [(pirinc, 1)], 520, '#F3ECDC', z=.60, ust=[(fasulye, 14, 60), (misir, 16, 60), (tavuk, 6, 30), (cherry, 3, 20), (avokado, 2, 14)])
SL('bowl-vegan', 'Kâsede nohutlu, kinoalı sebze', [(kinoa, 1)], 600, '#DCC286', z=.60, ust=[(nohut, 14, 60), (brokoli, 4, 25), (cherry, 4, 20), (avokado, 2, 14), (mor, 9, 20)])

# ---------------------------------------------------------------- pilav
def PL(ad, acik, tane, n, dip, ust=(), ek=()): tur(ad, 40, 0, .90, acik)(lambda: salata([(tane, 30)] + list(ek), n, dip, ust, .62))
PL('pilav-sehriyeli', 'Kâsede şehriyeli pirinç pilavı', pirinc, 640, '#F3ECDC', ek=[(sehriye, 5)]); PL('pilav-ic', 'Kâsede fıstıklı, üzümlü iç pilav', lambda: pirinc('#E8CF9E', '#D9B878'), 600, '#DDBE86', ek=[(lambda: top(mal('uzum', hx('#3A1B12'), puruz=.45), .06), 2), (lambda: kure(.06, (0, 0, 0), (1.3, .6, .5), km('badem'), 8), 2)])
PL('pilav-etli', 'Kâsede etli pilav', lambda: pirinc('#EBD3A2', '#DDBE82'), 540, '#DDBE86', [(et, 8, 40)]); PL('pilav-nohutlu', 'Kâsede nohutlu pilav', pirinc, 520, '#F3ECDC', ek=[(nohut, 3)]); PL('pilav-arpa', 'Kâsede arpa şehriye pilavı', arpa, 520, '#E8C478')
PL('pilav-kuskus', 'Kâsede kuskus pilavı', kuskus, 620, '#EBCB80')

# ---------------------------------------------------------------- makarna
MAK = lambda a='#EFC667', b='#E6B650': mal('makarna', hx(a), hx(b), 3, puruz=.30, ss=.5, ssr=(1, .6, .2), sso=.06, cila=.3, rast=(.004, .06, .07), kab=[('gurultu', 30, .1)])
def penne(renk=('#EFC667', '#E6B650')):
    m = MAK(*renk); r, t, L = .115, .028, .42; H = []
    for ic, sira in ((0, range(8)), (1, range(7, -1, -1))):
        for j in sira: u = -1 + 2 * j / 7; H.append([(u * L / 2 + (r - t * ic) * cos(a) * .8, (r - t * ic + (0 if ic else .006 * cos(12 * a))) * sin(a), (r - t * ic) * cos(a)) for a in (2 * pi * i / 48 for i in range(48))])
    return halkalar('p', H + [H[0]], m)
def yuva_spag(renk, n=46, r=.030, serit=False, z=.62):
    """Spagetti ya da şerit makarna: kâsede dolanan teller"""
    m = MAK(*renk); kase(); yuzey(z - .10, lambda x, y: .12 * yum(1, 0, math.hypot(x, y)), m, nr=30, n=80, kenar=0)
    for i in range(n):
        R0, f, s, tk = rnd.uniform(.18, .92), rnd.uniform(0, 6.3), rnd.uniform(0, 50), rnd.uniform(.5, 1.3); cx, cy = rnd.uniform(-.15, .15), rnd.uniform(-.15, .15); P = []
        for t in np.linspace(0, 1, 60):
            a = f + 2 * pi * tk * t; q = min(1.02, R0 + .16 * noise.noise(Vector((3 * t, s, 0)))); x, y = cx + q * cos(a), cy + q * sin(a); h = math.hypot(x, y)
            if h > 1.02: x, y = x * 1.02 / h, y * 1.02 / h; h = 1.02
            P.append((x, y, z + .20 * yum(1.0, .1, h) + .07 * noise.noise(Vector((4 * t, s, 5))) + .05 * (i % 3) * yum(1, .6, h)))
        tup('t', P, (.062 if serit else r), m, 12, 3, bicim=(lambda fi, t: .16 / max(.16, abs(sin(fi))) if abs(sin(fi)) > .16 else 1) if serit else None)
def bolonez(c=('#A8361C', '#8E2812'), n=60, R=.60, z=.86):
    m = yas('sos', *c, puruz=.25, cila=.4); e = [topak(m, r) for r in (.09, .12, .07)]; k = topak(m, .46, (1.15, 1.05, .30)); yer(k, (0, 0, z)); 
    for i in range(n): q, a = R * rnd.random() ** .5, rnd.uniform(0, 6.3); kopya(rnd.choice(e), (q * cos(a), q * sin(a), z + .14 * yum(R, 0, q)), [rnd.uniform(0, 360) for _ in range(3)])
    sil(*e)
def MK(ad, acik, fn): tur(ad, 38, 0, .88, acik, True)(fn)
def spag(renk, ust=(), et_=None, **k):
    def f():
        yuva_spag(renk, **k)
        if et_: bolonez(*et_)
        for t, n, eg in ust: sac(t(), n, .90, eg, ayri=.2, R=.65)
    return f
def kisa(sab, n, dip, ust=(), et_=None):
    def f():
        salata([(sab, 1)], n, dip, (), .58)
        if et_: bolonez(*et_, z=1.04)
        for t, k, eg in ust: sac(t(), k, lambda p: 1.12 - .22 * (p[0] ** 2 + p[1] ** 2), eg, ayri=.2, R=.72)
    return f
parmesan = lambda: kupb(mal('parmesan', hx('#F3E6BE'), hx('#E8D59C'), 5, puruz=.6, ss=.3, sso=.03), .10, .05, .02, .01)
SADE_M = ('#F0CB72', '#E8BC58'); KREM_M = ('#F5E6B8', '#EEDA9E'); DOM_M = ('#DB6A26', '#CC5618'); PES_M = ('#A9B244', '#95A034')
MK('makarna-bolonez', 'Kâsede kıymalı bolonez makarna', spag(SADE_M, [(maydanoz, 10, 40), (parmesan, 24, 60)], (('#A8361C', '#8E2812'),))); MK('makarna-kiymali', 'Kâsede kıymalı kalem makarna', kisa(penne, 62, '#E6B650', [(maydanoz, 10, 40)], (('#A03418', '#86260F'),)))
MK('makarna-arabiata', 'Kâsede acılı domates soslu penne', kisa(lambda: penne(DOM_M), 66, '#C44A14', [(maydanoz, 14, 40), (lambda: biber('#C01812', '#A0100C'), 5, 30)])); MK('makarna-alfredo', 'Kâsede kremalı fettuccine', spag(KREM_M, [(maydanoz, 14, 40), (parmesan, 24, 60)], serit=True, n=34))
MK('makarna-pesto', 'Kâsede pesto soslu makarna', spag(PES_M, [(parmesan, 24, 60), (KOYU_, 3, 20)])); MK('makarna-karbonara', 'Kâsede karbonara makarna', spag(KREM_M, [(lambda: kupb(et_m('#B0523C', '#8E3A2A'), .15, .13, .08), 16, 40), (parmesan, 22, 60), (maydanoz, 8, 40)]))
MK('makarna-ton', 'Kâsede ton balıklı makarna', kisa(penne, 62, '#E6B650', [(ton, 10, 40), (zeytin, 6, 40), (maydanoz, 12, 40)])); MK('makarna-tavuk-kremali', 'Kâsede kremalı tavuklu makarna', kisa(lambda: penne(KREM_M), 62, '#EEDA9E', [(tavuk, 9, 40), (maydanoz, 12, 40)]))
MK('makarna-mantar-kremali', 'Kâsede kremalı mantarlı makarna', kisa(lambda: penne(KREM_M), 62, '#EEDA9E', [(mantar, 10, 40), (maydanoz, 12, 40)]))
def gnocchi(): return boz(kure(.17, (0, 0, 0), (1.25, .85, .8), yas('gnocchi', '#EFCF8E', '#E6BE72', puruz=.4), 20), .010, 5)
MK('gnocchi', 'Kâsede domates soslu gnocchi', lambda: tencere(('#C8401A', '#B43212'), [(gnocchi, 24, 20, .27)], [(KOYU_, 3, 20), (parmesan, 18, 60)]))
def ravioli():
    m = MAK('#F1D691', '#E8C878'); o = levha('r', dis_dik(.44, .44, .02, 240, 0, .008, .055), .05, .012, lambda x, y: .10 * yum(.17, .06, max(abs(x), abs(y))), m=m, nr=30, kenar_k=0); o.data.transform(Matrix.Translation((0, 0, -.03))); return o
MK('ravioli', 'Kâsede peynirli ravioli', lambda: tencere(('#D8602A', '#C84E1C'), [(ravioli, 15, 16, .36)], [(KOYU_, 3, 20), (parmesan, 18, 60)]))
MK('noodle-tavuklu', 'Kâsede tavuklu, sebzeli noodle', spag(('#D9A44A', '#C88E34'), [(tavuk, 8, 40), (biber, 5, 30), (havuc_ip, 10, 30), (biber_y, 4, 30)])); MK('pad-thai', 'Kâsede tavuklu pad thai', spag(('#E0AC62', '#D0964A'), [(tavuk, 7, 40), (lambda: topak(km('findik'), .05), 18, 60), (maydanoz, 12, 40), (lahana, 9, 30)], serit=True, n=34))
def ramen():
    yuva_spag(('#F0D084', '#E6C068'), n=34, z=.50); yuzey(.66, lambda x, y: .008 * gur(x * 3, y * 3), mal('su', hx('#C98A3A'), hx('#B87828'), 3, puruz=.08, ss=.3, sso=.08, cila=.5, gecir=.55, ior=1.33)); 
    sac(yumurta(), [(-.38, .22), (-.05, .42)], .76, 8); sac(kupb(et_m('#C98A66', '#A8663E'), .46, .34, .07), [(.42, .18), (.48, -.10)], .74, 8); sac(yaprak(.24, '#3F7A26', '#2E611A'), [(-.45, -.18), (-.30, -.36)], .74, 16); sac(pirasa(), 12, .71, 10, (.4, .55), .1, .5); sac(misir(), [(.10 + .07 * i % .3, -.45 + .06 * (i // 3)) for i in range(9)], .72, 60)
MK('ramen', 'Kâsede yumurtalı ramen', ramen)

# ---------------------------------------------------------------- tencere yemeği (sulu, soslu)
def tencere(sos_, L, ust=(), z=.60):
    """L: [(şablon, adet, eğim, aralık)]; parçalar sosa yarı gömülü"""
    kase(); m = mal('sos', hx(sos_[0]), hx(sos_[1]), 3, puruz=.18, ss=.35, ssr=(1, .4, .2), sso=.06, cila=.45, kab=[('gurultu', 9, .15)]); yuzey(z, lambda x, y: .02 * gur(x * 2, y * 2) + .06 * yum(1, .2, math.hypot(x, y)), m); P = []
    for f, n, eg, ar, *R in L:
        s = [f() for _ in range(2)]
        for i in range(n):
            for d in range(60):
                q, a = (R[0] if R else .92) * rnd.random() ** .5, rnd.uniform(0, 6.3); p = (q * cos(a), q * sin(a))
                if all(math.dist(p, u) > (ar + v) / 2 * (1 - d / 90) for u, v in P): break
            P.append((p, ar)); kopya(s[i % 2], (p[0], p[1], z + .08 + .09 * yum(.9, .1, q) + rnd.uniform(-.02, .03)), (rnd.uniform(-eg, eg), rnd.uniform(-eg, eg), rnd.uniform(0, 360)), rnd.uniform(.88, 1.12))
        sil(*s)
    for f, n, eg in ust: sac(f(), n, z + .22, eg, ayri=.12, R=.7)
def TN(ad, acik, *a, **k): tur(ad, 40, 0, .88, acik, True)(lambda: tencere(*a, **k))
SALCA, KORI, KAHVE_S = ('#C4481A', '#B23A12'), ('#DB9A22', '#CC8816'), ('#8E4A22', '#7A3A16'); MAY = [(maydanoz, 16, 40)]
def kup_sebze(a, b): return lambda: kupb(yas('s', a, b), .19)
TN('guvec-tavuk', 'Kâsede sebzeli tavuk güveç', SALCA, [(tavuk, 14, 40, .30), (patates, 7, 40, .30), (biber_y, 6, 30, .2), (cherry, 4, 20, .28)], MAY); TN('guvec-et', 'Kâsede sebzeli et güveç', KAHVE_S, [(et, 16, 40, .28), (patates, 6, 40, .30), (biber, 5, 30, .2), (kup_sebze('#6E4A78', '#D8C78E'), 5, 40, .24)], MAY)
TN('orman-kebabi', 'Kâsede bezelyeli orman kebabı', KAHVE_S, [(et, 14, 40, .28), (havuc, 9, 40, .2), (bezelye, 26, 40, .12), (patates, 5, 40, .28)], MAY); TN('patates-yemegi', 'Kâsede salçalı patates yemeği', SALCA, [(patates, 24, 40, .30)], MAY)
TN('guvec-sebzeli', 'Kâsede sebzeli güveç', SALCA, [(kup_sebze('#6A3A72', '#D8C78E'), 9, 40, .24), (kup_sebze('#B8CC74', '#8DB34C'), 9, 40, .24), (biber, 7, 30, .2), (patates, 6, 40, .28)], MAY); TN('pirasa-etli', 'Kâsede etli pırasa', ('#D98A34', '#CA7A24'), [(pirasa, 20, 50, .22), (et, 10, 40, .26), (havuc, 7, 40, .18)])
TN('karnabahar-yemegi', 'Kâsede kıymalı karnabahar yemeği', SALCA, [(karnabahar, 13, 25, .34), (lambda: et(.09), 20, 40, .14)], MAY); TN('brokoli-yemegi', 'Kâsede brokoli yemeği', ('#DDA24A', '#CC9038'), [(brokoli, 15, 25, .32), (havuc, 10, 40, .18)])
TN('bamya', 'Kâsede zeytinyağlı bamya', SALCA, [(bamya, 44, 70, .15), (domates, 4, 40, .28)]); TN('kereviz', 'Kâsede zeytinyağlı kereviz', ('#E3C474', '#D6B45E'), [(kup_sebze('#F1E6BC', '#E6D79E'), 16, 40, .24), (havuc, 10, 40, .18), (bezelye, 22, 40, .12)], MAY)
TN('barbunya-zeytinyagli', 'Kâsede zeytinyağlı barbunya', SALCA, [(lambda: fasulye('#9A4A34', '#C98A6A'), 74, 50, .13), (havuc, 9, 40, .18)], MAY); TN('bakla', 'Kâsede zeytinyağlı taze bakla', ('#A8AE4A', '#98A03A'), [(lambda: cubuk(yas('bakla', '#7E9A38', '#6A862A'), .62, .085, .10, lambda f, t: .5 + .5 * abs(cos(f))), 26, 14, .16)], [(maydanoz, 30, 40)])
TN('kori-tavuk', 'Kâsede köri soslu tavuk', KORI, [(tavuk, 20, 40, .28)], MAY); TN('tikka-masala', 'Kâsede tavuk tikka masala', ('#D65A1C', '#C64A12'), [(tavuk, 20, 40, .28)], MAY + [(lambda: cubuk(KREMA(), .3, .02, .1), 5, 5)]); TN('butter-chicken', 'Kâsede tereyağlı tavuk', ('#E58A3A', '#D97A2A'), [(tavuk, 20, 40, .28)], [(maydanoz, 10, 40), (lambda: cubuk(KREMA(), .34, .022, .1), 7, 5)])
TN('kung-pao', 'Kâsede kung pao tavuk', ('#7A3212', '#66260A'), [(tavuk, 16, 40, .28), (biber, 7, 30, .2), (biber_y, 5, 30, .2), (lambda: top(km('findik'), .075, (1.3, .9, .9)), 18, 60, .12)]); TN('tavuk-haslama', 'Kâsede sebzeli tavuk haşlama', ('#E6C878', '#DAB862'), [(tavuk, 14, 40, .30), (patates, 6, 40, .30), (havuc, 9, 40, .2)], MAY)
TN('tavuk-kavurma', 'Kâsede tavuk kavurma', KAHVE_S, [(tavuk, 26, 40, .26), (biber_y, 6, 30, .2), (biber, 5, 30, .2)]); TN('comlek-kebabi', 'Kâsede çömlek kebabı', SALCA, [(et, 20, 40, .28), (biber_y, 6, 30, .2), (domates, 5, 40, .28), (mantar, 5, 30, .24)]); TN('kuzu-kapama', 'Kâsede marullu kuzu kapama', ('#C9A04A', '#B98E38'), [(lambda: et(.21), 13, 40, .34), (YES_, 6, 20, .34), (havuc, 7, 40, .18)])
TN('fajita', 'Kâsede tavuk fajita', KAHVE_S, [(tavuk, 18, 40, .26), (biber, 9, 30, .18), (biber_y, 8, 30, .18), (sogan, 7, 30, .18)]); TN('risotto', 'Kâsede mantarlı risotto', ('#EFE0B4', '#E6D3A0'), [(lambda: pirinc('#F3E6C0', '#EADAA8'), 420, 60, .03), (mantar, 10, 25, .26)], MAY + [(parmesan, 16, 60)]); TN('paella', 'Kâsede deniz ürünlü paella', ('#E0A02A', '#D0901E'), [(lambda: pirinc('#EFB83E', '#E2A528'), 420, 60, .03), (lambda: tup('k', [(.15 * cos(t), .15 * sin(t), 0) for t in np.linspace(0, 4.2, 30)], lambda t: .075 * (1 - .62 * t), yas('karides', '#F29A70', '#F7C2A4'), 16, 4), 8, 25, .28), (bezelye, 20, 40, .12), (biber, 6, 30, .2)])

# ---------------------------------------------------------------- dürüm
def durum(ic, renk=('#EFD7A6', '#E2C186'), citir=False):
    """İkiye kesilmiş iki dürüm: lavaş kabuk, kesitte iç malzeme"""
    m = mal('lavas', hx(renk[0]), hx(renk[1]), 3, benek=(hx('#A8682C'), 5.5, .60), puruz=.7, ss=.2, ssr=(1, .7, .4), sso=.03, kab=[('gurultu', 12, .3), ('gurultu', 50, .2)])
    def yarim():
        R, L = .40, 1.75; s = rnd.uniform(0, 50); H = []; n = 160
        def hal(r, x, ek=0): return [(x + ek * .30 * cos(a), r * (1 + .05 * noise.noise(Vector((cos(a) * 2, sin(a) * 2, x * 1.2 + s))) + (.05 * yum(.25, .0, (a % (2 * pi)) / 2 / pi))) * cos(a), r * sin(a)) for a in (2 * pi * i / n for i in range(n))]
        for t in np.linspace(0, 1, 40): H.append(hal(R * (1 - .55 * yum(.16, 0, t) ** 2), -L * .5 + L * t, yum(.7, 1, t)))
        for t in np.linspace(1, .82, 8): H.append(hal(R - .045, -L * .5 + L * t, yum(.7, 1, t)))
        o = halkalar('l', [[(-L * .5 - .01, 0, 0)]] + H + [[(L * .5 * .64, 0, 0)]], m); LL = [o]; S = [f() for f in ic]
        for i in range(34):
            q, a = (R - .13) * rnd.random() ** .5, rnd.uniform(0, 6.3); y, z_ = q * cos(a), q * sin(a); c = S[i % len(S)].copy(); c.data = c.data.copy(); bpy.context.collection.objects.link(c); yer(c, (L * .5 - .10 + .30 * cos(math.atan2(z_, y)) * q / R + rnd.uniform(-.04, .05), y, z_), [rnd.uniform(0, 360) for _ in range(3)], .85); uygula(c); LL.append(c)
        sil(*S); return birles(LL)
    yer(yarim(), (-.10, .46, .40), (0, 0, -38)); yer(yarim(), (.12, -.42, .40), (0, 0, -30)); 
def DR(ad, acik, *a, **k): tur(ad, 24, aciklama=acik)(lambda: durum(*a, **k))
kucuk_marul = lambda: yaprak(.16); lah = lambda: lahana()
DR('durum-kebap', 'Kebaplı dürüm, ikiye kesilmiş', [lambda: kofte(.17), kucuk_marul, lambda: kofte(.15), domates, lambda: kofte(.16), sogan]); DR('durum-kofte', 'Köfteli dürüm, ikiye kesilmiş', [lambda: kofte(.19), kucuk_marul, lambda: kofte(.18), domates]); DR('durum-et', 'Kuşbaşı etli dürüm, ikiye kesilmiş', [lambda: et(.15), biber_y, lambda: et(.14), domates, lambda: et(.15), sogan]); DR('durum-tavuk', 'Tavuklu dürüm, ikiye kesilmiş', [tavuk, kucuk_marul, tavuk, domates, tavuk])
DR('burrito', 'Tavuklu burrito, ikiye kesilmiş', [tavuk, fasulye, misir, lambda: topak(yas('pirinc', '#F7F1E3', '#EFE6D0'), .12), fasulye, misir, domates])

# ---------------------------------------------------------------- tart, hamur işi
def tart(ic, sus=None, hamur=('#D9A254', '#C98E3C')):
    m = biskuvi_m(*hamur, '#96561E')
    def bir():
        n = 288; dal = lambda a: 1 + .035 * abs(sin(12 * a)); H = [[(r * (dal(a) if r > .6 else 1) * cos(a), r * (dal(a) if r > .6 else 1) * sin(a), z) for a in (2 * pi * i / n for i in range(n))] for r, z in ((.55, 0), (.70, .02), (.78, .16), (.83, .30), (.82, .34), (.77, .34), (.74, .28))]
        t = halkalar('t', [[(0, 0, 0)]] + H + [[(0, 0, .26)]], m); boz(t, .008, 6); f = levha('f', dis_daire(.755, 240, .01), .07, .03, lambda x, y: .03 * yum(.75, .2, math.hypot(x, y)) + .008 * gur(x * 3, y * 3), m=ic(), nr=40, kenar_k=0); f.location.z = .26; uygula(f); L = [t, f]
        if sus: L += sus()
        return birles(L)
    yer(bir(), (-.67, .57, 0)); yer(bir(), (.67, -.57, .0), (0, 0, 40))  # iki tart birbirine girmez
def TR(ad, acik, *a, **k): tur(ad, 32, 0, .9, acik, True)(lambda: tart(*a, **k))
def t_serp(ad, n, r, R=.66):
    def f():
        S = parca(km(ad), 5, r); L = []
        for _ in range(n): q, a = R * rnd.random() ** .5, rnd.uniform(0, 6.3); c = rnd.choice(S).copy(); c.data = c.data.copy(); bpy.context.collection.objects.link(c); yer(c, (q * cos(a), q * sin(a), .365), [rnd.uniform(0, 360) for _ in range(3)], rnd.uniform(.7, 1.2)); uygula(c); L.append(c)
        sil(*S); return L
    return f
def t_dilim(a, b):
    def f():
        m = yas('dilim', a, b, cila=.6, puruz=.15); L = []
        for i in range(11): t = 2 * pi * i / 11; o = levha('d', [(.30 * cos(q), .13 * sin(q) * (1 if sin(q) > 0 else .35)) for q in np.linspace(0, 2 * pi, 80, endpoint=False)], .06, .02, m=m, nr=10, kenar_k=0); yer(o, (.40 * cos(t), .40 * sin(t), .37), (22, 0, math.degrees(t) + 20)); uygula(o); L.append(o)
        return L
    return f
TR('tart-fistikli', 'Antep fıstıklı tartlar', lambda: mal('krem', hx('#B9C06A'), hx('#A7AF54'), 4, puruz=.4, ss=.3, sso=.04), t_serp('fistik', 150, .04)); TR('tart-seftalili', 'Şeftalili tartlar', lambda: sos('#F2B23A'), t_dilim('#F5A62E', '#EE8E22')); TR('tart-elmali', 'Elmalı tartlar', lambda: sos('#C98432'), t_dilim('#EAC06A', '#D9A04A'))
def sufle(renk, ic_):
    c = mal('seramik', hx('#EFE9DD'), puruz=.3, cila=.3); m = mal('sufle', hx(renk[0]), hx(renk[1]), 7, puruz=.8, ss=.2, sso=.03, kab=[('voronoi', 9, .5), ('gurultu', 30, .6)]); pd = mal('pudra', hx('#FBF7EF'), puruz=.95)
    def bir():
        n = 240; dal = lambda a, z: 1 + .018 * sin(36 * a) * yum(.06, .14, z) * yum(.62, .54, z); H = [[(r * dal(a, z) * cos(a), r * dal(a, z) * sin(a), z) for a in (2 * pi * i / n for i in range(n))] for r, z in [(.50, 0), (.56, .02)] + [(.565 + .03 * t, .02 + .60 * t) for t in np.linspace(.05, 1, 22)] + [(.605, .66), (.575, .67), (.55, .64), (.54, .5)]]
        k = halkalar('k', [[(0, 0, 0)]] + H, c); o = kure(.565, (0, 0, .66), (1, 1, .52), m, 80)
        for v in o.data.vertices: v.co.z = max(v.co.z, .56)
        boz(o, .045, 3.2); L = [k, o]; V = [v for v in o.data.vertices if v.normal.z > .5]
        for v in rnd.sample(V, 130): e = kure(rnd.uniform(.006, .014), tuple(v.co), (1, 1, .5), pd, 5); L.append(e)
        return birles(L)
    yer(bir(), (-.44, .40, 0)); yer(bir(), (.46, -.38, 0), (0, 0, 60))
tur('sufle', 26, 0, .9, 'Beyaz kapta çikolatalı sufleler')(lambda: sufle(('#4A2816', '#35190C'), None)); tur('sufle-beyaz', 26, 0, .9, 'Beyaz kapta beyaz çikolatalı sufleler')(lambda: sufle(('#E3B870', '#CC9444'), None))
def pogaca(renk, ek=None, sekil=(1, 1, .62), bicim=None, n=3):
    m = mal('pogaca', hx(renk[0]), hx(renk[1]), 2.4, kavruk=hx('#F2DCAA'), puruz=.65 if bicim == 'midye' else .34, cila=0 if bicim == 'midye' else .3, ss=.15, sso=.03, kab=[('gurultu', 10, .15), ('gurultu', 60, .1)])
    def bir():
        o = kure(.56, (0, 0, .30), sekil, None, 70); o.data.materials.append(m); boz(o, .035, 2.2)
        if bicim == 'midye':
            for v in o.data.vertices: x, y, z = v.co; v.co = Vector((x, y * (1 + .55 * x), z + .030 * sin(13 * math.atan2(y, x + .95) * 2.2) * (z > .32)))
        if bicim == 'ay':
            for v in o.data.vertices: x, y, z = v.co; k_ = 1 - .75 * min(1, abs(x) / .72) ** 2; v.co = Vector((x, y * k_ - .62 * x * x + .15, .30 + (z - .30) * (.35 + .65 * k_)))
        for v in o.data.vertices: v.co.z = max(v.co.z, .012 + .03 * noise.noise(v.co * 3))
        a = o.data.attributes.new('k', 'FLOAT', 'POINT'); a.data.foreach_set('value', [yum(.16, .03, v.co.z) for v in o.data.vertices])
        if ek: o = serp(o, ek[1], km(ek[0]), ek[2], .35)
        return o
    for x, y, a in ((-.55, .42, 10), (.62, .36, 60), (.02, -.50, 120))[:n]: yer(bir(), (x, y, 0), (0, 0, a))
def PG(ad, acik, *a, **k): tur(ad, 28, aciklama=acik)(lambda: pogaca(*a, **k))
PG('corek-tahinli', 'Tahinli çörekler', ('#B8702C', '#9E581C'), ('susam', 200, (.025, .036))); PG('pogaca-cikolatali', 'Çikolatalı poğaçalar', ('#C98438', '#B06C26'), ('cikolata', 34, (.05, .08))); PG('scone-uzumlu', 'Üzümlü scone', ('#DDA858', '#CB9040'), ('kestane', 34, (.06, .09)), (1, 1, .78)); PG('corek-cevizli', 'Cevizli çörekler', ('#B9742E', '#A25E20'), ('ceviz', 60, (.05, .08)))
PG('madlen', 'Madlen kekler', ('#E0A94E', '#CC8E34'), None, (1.20, .72, .50), 'midye'); PG('corek-ay', 'Cevizli ay çörekleri', ('#A8662A', '#8E5018'), ('ceviz', 40, (.05, .07)), (1.30, .72, .60), 'ay')
def tarcinli(sir='#F6EEDC'):
    m = mal('rulo', hx('#D79A4C'), hx('#C48436'), 3, kavruk=hx('#7A3E14'), puruz=.55, ss=.2, sso=.03, kab=[('gurultu', 22, .3)])
    def bir():
        n = 420; T = 3.1; b = .20; L = []; H = []
        for w in np.linspace(0, .46, 10):
            h = []
            for sgn, sira in ((1, range(n)), (-1, range(n - 1, -1, -1))):
                for i in sira: a = 2 * pi * T * i / (n - 1); r = .05 + b * a / (2 * pi) + sgn * (.092 - .035 * yum(.36, .46, w) - .03 * yum(.08, 0, w)); h.append((max(.01, r) * cos(a), max(.01, r) * sin(a), w + .10 * (1 - r / .7)))
            H.append(h)
        o = halkalar('s', H, m); bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); N = 2 * n
        for k in (0, 9):
            for i in range(n - 1): bm.faces.new([bm.verts[k * N + q] for q in (i, i + 1, N - 2 - i, N - 1 - i)])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); L.append(o); d = donel('t', [(0, 0), (.62, 0), (.62, .33), (0, .42)], mal('tarcin', hx('#6E3512'), hx('#5A280C'), 8, puruz=.6, cila=.2)); L.append(d)
        if sir:
            s = sos(sir) if sir != '#F6EEDC' else mal('sir', hx(sir), puruz=.18, ss=.4, sso=.05, cila=.4)
            for i in range(5): f = rnd.uniform(0, 6); L.append(tup('s', [(-.40 + .80 * t, .13 * (i - 2) + .07 * sin(9 * t + f), .565 - .10 * math.hypot(-.40 + .80 * t, .13 * (i - 2))) for t in np.linspace(0, 1, 40)], .040, s, 12, 4))
        return birles(L)
    yer(bir(), (-.48, .44, 0)); yer(bir(), (.50, -.42, 0), (0, 0, 70))
tur('rulo-tarcinli', 32, 0, .9, 'Kremalı tarçınlı çörekler', True)(tarcinli)
def kruvasan(ic=None, renk=('#C67A2A', '#A85E18')):
    m = mal('kruvasan', hx(renk[0]), hx(renk[1]), 3, uzat=(1, 1, 1), kavruk=hx('#EFC67E'), puruz=.38, cila=.3, ss=.12, sso=.03, kab=[('gurultu', 12, .3), ('gurultu', 60, .15)])
    def bir():
        n = 220; P = [((1.0) * sin(1.25 * t), -.55 * cos(1.25 * t) + .30, .30 - .10 * abs(t) ** 2) for t in np.linspace(-1, 1, n)]; kat = 7
        def r(t): u = 2 * t - 1; w = (t * kat) % 1; return .33 * (1 - .80 * abs(u) ** 2.2) * (.90 + .16 * yum(0, .85, w) - .10 * yum(.93, 1, w))
        o = tup('k', P, r, m, 60, 6, k=lambda t: .75 * yum(.10, 0, (t * kat) % 1)); boz(o, .012, 5); L = [o]
        if ic:
            K = [(x * .92, y - .25, z + .17) for x, y, z in P[25:-25]]; q = tup('i', K, lambda t: .125 * (1 + .10 * sin(34 * t)), KREMA(ic[0]), 20, 4); L.append(q)
            if len(ic) > 1:
                S = ic[1]()
                for x, y, z in P[40:-40:18]: c = S.copy(); c.data = c.data.copy(); bpy.context.collection.objects.link(c); yer(c, (x * .92, y - .29, z + .27), [rnd.uniform(0, 360) for _ in range(3)]); uygula(c); L.append(c)
                sil(S)
        return birles(L)
    yer(bir(), (-.10, .52, 0), (0, 0, 8)); yer(bir(), (.12, -.52, 0), (0, 0, -6))
def KV(ad, acik, *a, **k): tur(ad, 30, aciklama=acik)(lambda: kruvasan(*a, **k))
KV('kruvasan-cilekli', 'Çilekli, kremalı kruvasanlar', ('#F6EEE0', lambda: cilek_yarim(.15))); KV('kruvasan-fistikli', 'Fıstık kremalı kruvasanlar', ('#A9B45C', lambda: topak(km('fistik'), .05))); KV('kruvasan-kakaolu', 'Kakao kremalı kruvasanlar', ('#4A2614',))

# ---------------------------------------------------------------- şerbetli tatlılar
def normaller(o): return list(zip(o.data.vertices, [v.normal.copy() for v in o.data.vertices]))  # köşe oynarken normal yeniden hesaplanmasın
YUF = lambda a='#D99434', b='#C27A20': mal('yufka', hx(a), hx(b), 4, uzat=(1, 1, 7), puruz=.28, cila=.55, ss=.25, ssr=(1, .55, .2), sso=.04, kab=[('gurultu', 7, .5), ('gurultu', 30, .3)])
FIS = lambda: mal('fistik', hx('#7E9A34'), hx('#96AA48'), 11, puruz=.6, ss=.25, ssr=(.7, 1, .3), sso=.03, kab=[('gurultu', 26, .8), ('voronoi', 34, .6)])
CEV = lambda: mal('ceviz', hx('#9A6432'), hx('#7C4A20'), 11, puruz=.65, kab=[('gurultu', 26, .8), ('voronoi', 34, .6)])
def ufalt(N, ad='fistik', r=.030): serpis(N, km(ad), r)
def sarma(ic, dis_=YUF, L=.62, R=.21, n=9):
    m = dis_(); f = ic()
    def bir():
        o = tup('s', [(0, y, 0) for y in np.linspace(-L / 2, L / 2, 30)], R, m, 60, 0, bicim=lambda a, t: 1 + .035 * sin(9 * a + 5 * t) + .02 * sin(23 * a)); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary]); bm.to_mesh(o.data); bm.free()
        c = tup('i', [(0, y, 0) for y in np.linspace(-L / 2 - .012, L / 2 + .012, 12)], R * .72, f, 40, 2); boz(c, .014, 9); return birles([o, c])
    i = 0
    for z, sira in ((R, 4), (R * 2.72, 3), (R * 4.4, 2)):
        for k in range(sira): yer(bir(), ((k - (sira - 1) / 2) * R * 2.04, rnd.uniform(-.03, .03), z), (0, rnd.uniform(0, 360), rnd.uniform(-2, 2)))
    bpy.context.view_layer.update()
    for o in list(bpy.context.scene.objects): o.matrix_world = Matrix.Rotation(math.radians(24), 4, 'Z') @ o.matrix_world
def SR(ad, acik, fn, yuk=27): tur(ad, yuk, 0, .92, acik, True)(fn)
SR('sarma-fistikli', 'Fıstıklı sarma dilimleri', lambda: sarma(FIS)); SR('sarma-kaymakli', 'Fıstıklı saray sarması dilimleri', lambda: sarma(FIS, lambda: YUF('#EBCB86', '#DDB462'), .50, .24))
def blok_tatli(m_, kat=0, ust=None, w=.72, d=.72, h=.42, yer_=((-.48, .42), (.50, .30), (.02, -.52)), sus=None, ic=None):
    for i, (x, y) in enumerate(yer_):
        m = m_(); o = levha('b', dis_dik(w, d, .04, 420, .010), h, .035, lambda a, b: .018 * gur(a * 4, b * 4), m=m, nr=60, yan=40, kenar_k=0); s = rnd.uniform(0, 50)
        if kat:
            for v, nr_ in normaller(o): v.co += nr_ * (.013 * sin(v.co.z * 2 * pi * kat / h + 1.5 * noise.noise(Vector((v.co.x * 4, v.co.y * 4, s)))) * (1 - abs(nr_.z)))
        L = [o]
        if ic: c = levha('c', dis_dik(w + .012, d + .012, .04, 200, .012), h * .22, .02, m=ic(), nr=10, kenar_k=0); boz(c, .010, 9); c.location.z = h * .40; uygula(c); L.append(c)
        if sus: L += sus(h)
        yer(birles(L), (x, y, 0), (0, 0, 18 + rnd.uniform(-5, 5)))
def us_topla(ad, n, r, R=.24, ex=.34, ey=.34):
    def f(h):
        S = parca(km(ad), 5, r); L = []
        for _ in range(n): x, y = max(-ex, min(ex, rnd.gauss(0, R * .5))), max(-ey, min(ey, rnd.gauss(0, R * .5))); c = rnd.choice(S).copy(); c.data = c.data.copy(); bpy.context.collection.objects.link(c); yer(c, (x, y, h + .02 + .04 * yum(R, 0, math.hypot(x, y)) * rnd.random()), [rnd.uniform(0, 360) for _ in range(3)]); uygula(c); L.append(c)
        sil(*S); return L
    return f
def kaymak(h): o = tup('k', [(-.20 + .40 * t, .03 * sin(6 * t), h + .09) for t in np.linspace(0, 1, 24)], .10, KREMA('#F8F3E6'), 30, 5, bicim=lambda a, t: 1 + .08 * sin(5 * a + 9 * t)); return [boz(o, .012, 6)]
def badem_tek(h): o = kure(.11, (0, 0, h + .02), (1.4, .8, .45), km('badem'), 14); return [o]
def ikisi(*F): return lambda h: [x for f in F for x in f(h)]
def dond_top(h): return [top_dondurma(.27, dondurma_m('#F6EDD8', '#EFE2C4'), (0, 0, h + .20))]
SR('baklava-cikolatali', 'Çikolatalı baklava dilimleri', lambda: blok_tatli(lambda: YUF('#5A2E16', '#43200E'), 9, sus=us_topla('fistik', 60, .026), ic=FIS)); SR('baklava-dondurmali', 'Dondurmalı baklava dilimleri', lambda: blok_tatli(YUF, 9, sus=ikisi(dond_top, us_topla('fistik', 30, .024)), ic=FIS)); SR('nuriye', 'Sütlü nuriye dilimleri', lambda: blok_tatli(lambda: YUF('#EFD8A0', '#E2C07A'), 9, sus=us_topla('fistik', 40, .024), ic=lambda: km('findik')))
SR('ekmek-kadayifi', 'Kaymaklı ekmek kadayıfı dilimleri', lambda: blok_tatli(lambda: mal('kadayif', hx('#B0501A'), hx('#943C10'), 6, puruz=.16, cila=.6, ss=.4, ssr=(1, .35, .1), sso=.06, kab=[('voronoi', 16, -.7), ('gurultu', 30, .4)]), 0, h=.32, sus=ikisi(kaymak, us_topla('fistik', 24, .022)))); SR('revani-badem', 'Bademli şam tatlısı dilimleri', lambda: blok_tatli(lambda: mal('irmik', hx('#D9962E'), hx('#C67F1E'), 7, puruz=.4, cila=.35, ss=.3, ssr=(1, .55, .2), sso=.04, kab=[('voronoi', 30, .5), ('gurultu', 40, .5)]), 0, h=.36, sus=badem_tek))
SR('laz-boregi', 'Muhallebili laz böreği dilimleri', lambda: blok_tatli(YUF, 8, h=.50, sus=us_topla('hindistan', 60, .014), ic=lambda: KREMA('#F4E6BE'))); SR('peynir-tatlisi', 'Şerbetli peynir tatlıları', lambda: toplu(('#D08A2E', '#B97220'), 9, .27, (1, 1, .68), kase_=True)); SR('irmik-tatlisi', 'Fıstıklı irmik tatlısı dilimleri', lambda: blok_tatli(lambda: mal('irmik', hx('#F0E2C2'), hx('#E6D3AA'), 7, puruz=.45, ss=.4, ssr=(1, .85, .6), sso=.05, kab=[('gurultu', 40, .3)]), 0, h=.42, sus=us_topla('fistik', 50, .026)))
def toplu(renk, n=16, r=.24, ol=(1, 1, .92), kase_=False, cizgi=False, mat=False):
    m = mal('lokma', hx(renk[0]), hx(renk[1]), 3, puruz=.16, cila=.7, ss=.2, ssr=(1, .5, .2), sso=.04, rast=(.006, .06, .10), kab=[('gurultu', 7, .3), ('gurultu', 30, .15)]); S = []
    if mat: m = mal('mat', hx(renk[0]), hx(renk[1]), 6, puruz=.75, ss=.3, ssr=(1, .7, .45), sso=.04, rast=(.004, .06, .08), kab=[('gurultu', 18, .5), ('gurultu', 60, .4)])
    for _ in range(3):
        o = kure(r, (0, 0, 0), ol, m, 36)
        if cizgi:
            for v, nr_ in normaller(o): v.co += nr_ * .018 * sin(v.co.x * 2 * pi / (r * .30))
        S.append(boz(o, r * .10, .6 / r))
    if kase_: b = kase(); yuzey(.42, lambda x, y: 0, sos('#D98A1E')); d = _d = donel('d', [(0, .40), (1.0, .40)], m); yigin(S, n, r=1.0, engel=(b, d), z0=.6, tut=lambda p: math.hypot(p.x, p.y) < 1.2 and p.z > .2); d.hide_render = True
    else: yigin(S, n, r=.92)
SR('lokma', 'Şerbetli lokma tatlısı', lambda: toplu(('#C9781E', '#B06212'), 24, .25)); SR('kemalpasa', 'Kâsede şerbetli kemalpaşa tatlısı', lambda: toplu(('#B5641C', '#9C4E10'), 12, .26, (1, 1, .72), True), 38); SR('kalburabasti', 'Cevizli kalburabastı', lambda: toplu(('#B8701E', '#9E5A14'), 12, .32, (1.35, .82, .70), False, True)); SR('hanim-gobegi', 'Şerbetli hanım göbeği', lambda: gobek())
def gobek():
    m = mal('g', hx('#C87C20'), hx('#B26614'), 3, puruz=.15, cila=.7, ss=.2, sso=.04, kab=[('gurultu', 8, .25)])
    for i, (x, y, z) in enumerate(((-.62, .45, 0), (.12, .60, 0), (.74, .22, 0), (-.30, -.22, 0), (.42, -.42, 0), (.10, .16, .42))):
        o = kure(.34, (0, 0, .24), (1, 1, .70), m, 44); 
        for v in o.data.vertices: q = math.hypot(v.co.x, v.co.y); v.co.z -= .14 * yum(.15, .03, q) if v.co.z > .24 else 0
        boz(o, .02, 3); f = kure(.075, (0, 0, .37), (1, 1, 1), km('findik'), 12); yer(birles([o, f]), (x, y, z))
def halka_t():
    m = mal('halka', hx('#C9781C'), hx('#AE6010'), 3, puruz=.16, cila=.7, ss=.2, sso=.04, kab=[('gurultu', 9, .2)])
    def bir():
        n = 220; H = []
        for j in range(61):
            f = 2 * pi * j / 60; q = .17 * (1 + .18 * abs(sin(4 * f))); H.append([((.44 + q * cos(f)) * cos(a), (.44 + q * cos(f)) * sin(a), .19 + q * sin(f)) for a in (2 * pi * i / n for i in range(n))])
        return boz(halkalar('h', H, m), .012, 4)
    for x, y, z, e in ((-.60, .44, 0, 0), (.58, .44, 0, 0), (0, -.44, 0, 0), (.02, .16, .36, 8)): yer(bir(), (x, y, z), (e, 0, 0))
SR('halka-tatli', 'Şerbetli halka tatlısı', halka_t, 34)
def parmak():
    m = mal('p', hx('#C87A20'), hx('#B06414'), 3, puruz=.16, cila=.7, ss=.2, sso=.04, kab=[('gurultu', 9, .2)])
    for x, y, z, a in ((-.05, .62, .19, 10), (0, .18, .19, 12), (.02, -.26, .19, 8), (.04, -.70, .19, 11), (-.02, .38, .52, 14), (.04, -.06, .52, 7)): yer(boz(tup('p', [(t * .62, 0, 0) for t in np.linspace(-1, 1, 40)], lambda t: .185 * (1 - .35 * abs(2 * t - 1) ** 4), m, 72, 6, bicim=lambda f, t: 1 + .10 * abs(sin(4 * f))), .012, 4), (x, y, z), (0, 0, a))
SR('vezir-parmagi', 'Şerbetli vezir parmağı', parmak, 30)
def yarim_ay(renk=('#CB8226', '#B46C18'), ic=None, tirtik=0):
    m = YUF(*renk)
    def bir():
        D = [(.62 * cos(t) * (1 + tirtik * abs(sin(9 * t))), .56 * sin(t) * (1 + tirtik * abs(sin(9 * t)))) for t in np.linspace(0, pi, 170)] + [(-.62 + 1.24 * t, -.05 * sin(pi * t)) for t in np.linspace(0, 1, 90)][1:-1]; D = [(x, y - .22) for x, y in D]
        o = levha('y', D, .20, .07, lambda x, y: .16 * yum(.42, .05, math.hypot(x * .8, y)) + .012 * sin(26 * math.atan2(y + .22, x)), m=m, nr=60, yan=6, kenar_k=0); boz(o, .014, 5); L = [o]
        if ic: L += [boz(kure(.13, (x, -.24, .12), (1.3, .7, .8), ic(), 14), .02, 9) for x in (-.36, -.12, .12, .36)]
        return birles(L)
    for x, y, z, a in ((-.55, .50, 0, 12), (.62, .40, 0, -10), (-.02, -.42, 0, 4)): yer(bir(), (x, y, z), (0, 0, a))
SR('midye-baklava', 'Fıstıklı midye baklava', lambda: yarim_ay(ic=FIS, tirtik=.04), 32); SR('dilber-dudagi', 'Şerbetli dilber dudağı', lambda: yarim_ay(('#C87A20', '#B06414')), 32)
def ucgen():
    for i, (x, y) in enumerate(((-.55, .42), (.55, .40), (0, -.52))):
        P = [(-.58, -.34), (.58, -.34), (0, .62)]; D = []
        for a, b in zip(P, P[1:] + P[:1]): D += [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0, 1, 110, endpoint=False)]
        o = levha('u', D, .34, .05, lambda a, b: .14 * yum(.5, .05, math.hypot(a, b)) + .014 * gur(a * 4, b * 4), m=YUF(), nr=60, yan=30, kenar_k=0); s = rnd.uniform(0, 50)
        for v, nr_ in normaller(o): v.co += nr_ * .012 * sin(v.co.z * 2 * pi * 7 / .34 + noise.noise(v.co * 4 + Vector((s, 0, 0)))) * (1 - abs(nr_.z))
        L = [o] + us_topla('fistik', 46, .026)(.48); yer(birles(L), (x, y, 0), (0, 0, 12 + 8 * i))
SR('sobiyet', 'Fıstıklı şöbiyet', ucgen, 30)
def bulbul():
    m = YUF()
    def bir():
        H = []; n = 200
        for j in range(37): f = 2 * pi * j / 36; H.append([((.36 + .15 * cos(f) * (1 + .10 * sin(31 * a + 5 * f))) * cos(a), (.36 + .15 * cos(f) * (1 + .10 * sin(31 * a + 5 * f))) * sin(a), .16 + .15 * sin(f) * (1 + .10 * sin(23 * a))) for a in (2 * pi * i / n for i in range(n))])
        k = topak(FIS(), .25, (1, 1, .55)); k.location.z = .16; uygula(k); return birles([boz(halkalar('b', H, m), .014, 6), k])
    for x, y, z in ((-.56, .44, 0), (.56, .42, 0), (-.02, -.44, 0)): yer(bir(), (x, y, z), (0, 0, rnd.uniform(0, 360)))
SR('bulbul-yuvasi', 'Fıstıklı bülbül yuvası', bulbul, 32)
def silindir(renk, ic=None, n=5, r=.24, L=1.0, sus=None, ara=2.1):
    m = mal('sil', hx(renk[0]), hx(renk[1]), 4, puruz=.45, ss=.3, ssr=(1, .7, .4), sso=.04, cila=.1, benek=ic, kab=[('gurultu', 16, .3)])
    for i in range(n): yer(boz(tup('s', [(t * L / 2, 0, 0) for t in np.linspace(-1, 1, 30)], r, m, 48, 3), .012, 4), ((i % 2) * .04, (i % 3 - 1) * r * ara + (r * 1.05 if i > 2 else 0), r if i < 3 else r * 2.78), (0, 0, 14 + rnd.uniform(-3, 3)))
    if sus: serpis([(rnd.uniform(-.4, .4), rnd.uniform(-.2, .7), r * 3.85) for _ in range(sus[1])], km(sus[0]), sus[2])
SR('tavukgogsu', 'Tavukgöğsü tatlısı, tarçınlı', lambda: silindir(('#E8DAB8', '#DFCDA2'), (hx('#A8662C'), 26, .60), 3, .21, 1.35, ara=2.7), 28); SR('ezme-badem', 'Badem ezmesi parçaları', lambda: toplu(('#EAD8AC', '#DFC68C'), 18, .24, (1.05, .95, .80), mat=True), 30); SR('ezme-fistik', 'Antep fıstığı ezmesi parçaları', lambda: toplu(('#98A83C', '#84942C'), 18, .24, (1.05, .95, .80), mat=True), 30); SR('cevizli-sucuk', 'Cevizli sucuk', lambda: silindir(('#6A2A14', '#54200E'), None, 5, .15, 1.5), 26)
SR('cezerye', 'Hindistan cevizli cezerye dilimleri', lambda: blok_tatli(lambda: mal('cezerye', hx('#B5521A'), hx('#9A3E10'), 6, puruz=.3, cila=.3, ss=.5, ssr=(1, .3, .1), sso=.06, benek=(hx('#D9A868'), 11, .62), kab=[('gurultu', 14, .3)]), 0, w=.62, d=.40, h=.24, yer_=((-.48, .46), (.42, .50), (-.30, -.08), (.56, .02), (.05, -.55)), sus=us_topla('hindistan', 90, .014, .45, .27, .16))); SR('un-helvasi', 'Un helvası lokmaları', lambda: toplu(('#C99650', '#B07A34'), 12, .30, (1.3, .8, .66), mat=True), 30)
SR('kestane-sekeri', 'Kestane şekerleri', lambda: toplu(('#7A421C', '#632F10'), 16, .25, (1.1, 1, .78)), 30); SR('kabak-tatlisi', 'Cevizli kabak tatlısı dilimleri', lambda: blok_tatli(lambda: yas('kabak', '#E8761A', '#D9620E', cila=.6, puruz=.14), 0, w=.85, d=.42, h=.34, yer_=((-.30, .52), (.36, .10), (-.10, -.42)), sus=us_topla('ceviz', 26, .040))); SR('meyve-tatlisi', 'Kaymaklı ayva tatlısı', lambda: toplu_kaymak(('#C23A22', '#AE2A16'))); SR('incir-tatlisi', 'Cevizli, kaymaklı incir tatlısı', lambda: toplu_kaymak(('#5E3418', '#4A260E')))
def toplu_kaymak(renk):
    for x, y in ((-.52, .40), (.54, .34), (.0, -.48)):
        o = kure(.46, (0, 0, .02), (1, .92, .62), yas('meyve', *renk, cila=.7, puruz=.12), 44); boz(o, .02, 3); kes(o, -1, 1, -1, 1, 0, 1); L = [o] + kaymak(.27) + us_topla('ceviz', 14, .032, .15)(.345); yer(birles(L), (x, y, 0), (0, 0, rnd.uniform(0, 60)))

# ---------------------------------------------------------------- dondurma, peynir, kuruyemiş
def dondurma(L):
    kase(); yuzey(.42, lambda x, y: 0, KREMA('#F4EBD8'))
    for (a, b, bn), (x, y, z) in zip(L, ((-.38, -.12, .70), (.36, -.14, .70), (.02, .38, .74))): top_dondurma(.42, dondurma_m(a, b, **({'benek': (hx(RENK[bn][0]), 14, .62)} if bn else {})), (x, y, z))
def DO(ad, acik, a, b, bn=None): tur(ad, 34, 0, .82, acik)(lambda: dondurma([(a, b, bn)] * 3))
DO('dondurma-maras', 'Kâsede sade Maraş dondurması', '#F6EFDF', '#EFE5CE'); DO('dondurma-karamelli', 'Kâsede karamelli dondurma', '#DBA563', '#CC9250', 'krokan'); DO('dondurma-findikli', 'Kâsede fındıklı dondurma', '#D9BC92', '#CBAA7C', 'kestane')
def PY(ad, acik, fn, yuk=28): tur(ad, yuk, 0, .88, acik)(fn)
PM = lambda a, b, **k: mal('peynir', hx(a), hx(b), 3, **{'puruz': .5, 'ss': .4, 'ssr': (1, .85, .6), 'sso': .05, 'kab': [('gurultu', 16, .3), ('gurultu', 50, .2)], **k})
def ezine():
    def bir(w, d, h): o = levha('e', dis_dik(w, d, .04, 420, .02), h, .03, m=PM('#E9E1CC', '#DDD2B6'), nr=70, yan=36, kenar_k=0); gozenek(o, .030, 7); return o
    yer(bir(1.35, .85, .55), (-.12, .42, 0), (0, 0, 20)); yer(bir(.95, .30, .55), (.10, -.42, 0), (0, 0, 26)); yer(bir(.32, .30, .26), (.95, -.35, 0), (0, 0, 50))
PY('peynir-ezine', 'Ezine peyniri dilimleri', ezine)
def orgu_p():
    m = PM('#E9DDBC', '#DFD0A4'); L = []
    for k in range(3): L.append(tup('o', [(1.35 * t, .22 * sin(9 * t + 2 * pi * k / 3), .20 + .11 * sin(18 * t + 4 * pi * k / 3)) for t in np.linspace(-1, 1, 200)], lambda t: .155 * (1 - .4 * abs(2 * t - 1) ** 6), m, 26, 5, bicim=lambda f, t: 1 + .04 * sin(8 * f)))
    a = birles(L); b = kopya(a, (.10, -.52, 0), (0, 0, 14)); yer(a, (-.05, .42, 0), (0, 0, 20))
PY('peynir-orgu', 'Örgü peyniri', orgu_p, 32)
def keci():
    m = PM('#E6DECB', '#DAD0B8', kab=[('gurultu', 20, .5), ('voronoi', 30, .3)]); a = levha('k', dis_daire(.42, 260, .02), 1.25, .06, m=m, nr=50, yan=40, kenar_k=0); boz(a, .012, 6); a.data.transform(Matrix.Rotation(pi / 2, 4, 'Y')); yer(a, (-.75, .45, .42), (0, 0, 14))
    for x, y, e in ((.10, -.45, 0), (.72, -.30, 0), (.42, -.40, 24)): b = levha('d', dis_daire(.42, 260, .02), .16, .04, m=m, nr=50, yan=5, kenar_k=0); boz(b, .010, 6); yer(b, (x, y, .20 if e else 0), (e, 0, 0))
PY('peynir-keci', 'Keçi peyniri rulosu ve dilimleri', keci)
def gravyer():
    m = PM('#F2D488', '#EAC66C', kab=[('gurultu', 10, .1)]); P = [(-1.0, -.55), (1.0, -.55), (-1.0, .75)]; D = []
    for a, b in zip(P, P[1:] + P[:1]): D += [(a[0] + (b[0] - a[0]) * t + .3, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0, 1, 160, endpoint=False)]
    o = levha('g', D, .80, .03, m=m, nr=70, yan=40, kenar_k=0)
    for x, y, z, r in ((-.45, -.56, .50, .15), (.0, -.57, .28, .11), (.42, -.55, .52, .13), (.80, -.55, .30, .08), (-.20, .0, .82, .15), (-.52, .32, .80, .10), (.32, -.30, .81, .10), (-.35, -.35, .80, .07), (-.66, -.55, .22, .07)): c = kure(r, (x, y, z), m=m, ayrinti=20); bool_(o, c); sil(c)
    yer(o, (0, 0, 0), (0, 0, 12))
PY('peynir-gravyer', 'Delikli gravyer peyniri dilimi', gravyer, 24)
def hellim():
    m = PM('#F3E3B4', '#EAD494', kavruk=hx('#8E4E18'))
    for x, y, z, e, a in ((-.52, .42, 0, 0, 18), (.55, .30, 0, 0, 26), (.0, -.42, .10, 14, 12)):
        o = levha('h', dis_dik(1.05, .66, .06, 380, .012), .17, .035, m=m, nr=90, yan=6, kenar_k=0); o.data.attributes['k'].data.foreach_set('value', [.95 * yum(.055, .025, abs(((v.co.x + v.co.y * .5 + 9) % .24) - .12)) * (v.co.z > .15) for v in o.data.vertices]); boz(o, .008, 6); yer(o, (x, y, z), (e, 0, a))
PY('peynir-hellim', 'Izgara hellim dilimleri', hellim)
def yigma(ad, acik, sab, n, r=1.0, yuk=36): tur(ad, yuk, aciklama=acik)(lambda: yigin([sab() for _ in range(3)], n, r=r))
yigma('makadamya', 'Makadamya', lambda: top(km('beyaz'), .19, (1, 1, .97), .03), 62); yigma('brezilya-cevizi', 'Brezilya cevizi', lambda: boz(kure(.24, (0, 0, 0), (1.45, .68, .62), mal('br', hx('#E8D3A6'), hx('#9A6432'), 4, gecis=(.52, .66), puruz=.5, ss=.2, sso=.03, rast=(.006, .1, .1), kab=[('gurultu', 14, .3)]), 26), .018, 5), 46)
def pekan(): o = kure(.24, (0, 0, 0), (1.55, .72, .42), mal('pekan', hx('#9A5420'), hx('#7C3E14'), 4, uzat=(1, 6, 1), puruz=.45, cila=.12, rast=(.006, .08, .12), kab=[('gurultu', 20, .3)]), 40); return bukum(o, lambda x, y, z: (x, y, (z - .055 * abs(math.sin(y * 34)) * (z > 0) - .07 * math.exp(-(y / .03) ** 2) * (z > 0)) if True else z))
yigma('pekan-cevizi', 'Pekan cevizi', pekan, 44)
def kestane():
    m = mal('kestane', hx('#5A2A12'), hx('#451C0A'), 4, puruz=.3, cila=.3, kavruk=hx('#EBCB86'), rast=(.006, .08, .12), kab=[('gurultu', 8, .15)]); o = kure(.32, (0, 0, 0), (1.05, 1, .74), m, 44); boz(o, .014, 3); a = o.data.attributes.new('k', 'FLOAT', 'POINT'); a.data.foreach_set('value', [yum(.055, .025, abs(v.co.y + .03 * sin(9 * v.co.x))) * yum(.24, .16, abs(v.co.x)) * (v.co.z > 0) for v in o.data.vertices]); return o
yigma('kestane-kebap', 'Közlenmiş kestane', kestane, 24)
yigma('susam', 'Susam', lambda: kure(.055, (0, 0, 0), (1, .62, .36), yas('susam', '#EFDCB0', '#E2C98E', puruz=.5, cila=.05), 8), 560, .7); yigma('hindistan-rende', 'Rendelenmiş hindistan cevizi', lambda: cubuk(mal('hc', hx('#FAF7EF'), hx('#F1EBDC'), 5, puruz=.7, ss=.3, sso=.03), .26, .024, .06), 330, .85)
yigma('kuru-dut', 'Kuru dut', lambda: boz(boz(kure(.14, (0, 0, 0), (1.35, .85, .8), mal('dut', hx('#C9A060'), hx('#A87C3C'), 6, puruz=.55, ss=.25, sso=.03, rast=(.008, .1, .12), kab=[('voronoi', 22, .8)]), 26), .020, 14, 3), .02, 5), 110); yigma('kuru-kizilcik', 'Kuru kızılcık', lambda: topak(mal('kiz', hx('#8A1424'), hx('#6E0C1A'), 5, puruz=.28, ss=.4, ssr=(1, .15, .15), sso=.04, cila=.3, rast=(.01, .08, .15), kab=[('voronoi', 14, .5)]), .14, (1.25, .85, .55)), 120)
def elma_h():
    m = mal('elma', hx('#EFD69E'), hx('#DFBE78'), 5, kavruk=hx('#B0502A'), puruz=.6, ss=.35, ssr=(1, .8, .5), sso=.04, rast=(.006, .08, .08), kab=[('gurultu', 16, .5)]); H = []; n = 120; s = rnd.uniform(0, 50); K = []
    for q, z, k in ((.13, 0, .2), (.42, 0, 0), (.455, .02, 1), (.455, .045, 1), (.42, .06, 0), (.13, .06, .2), (.12, .03, .4)): H.append([(q * (1 + .06 * noise.noise(Vector((cos(a) * 2, sin(a) * 2, s)))) * cos(a), q * (1 + .06 * noise.noise(Vector((cos(a) * 2, sin(a) * 2, s)))) * sin(a), z + .07 * noise.noise(Vector((cos(a) * 1.6 * q * 2, sin(a) * 1.6 * q * 2, s + 5)))) for a in (2 * pi * i / n for i in range(n))]); K += [k] * n
    return halkalar('e', H + [H[0]], m, K + K[:n])
yigma('kuru-elma', 'Halka kuru elma', elma_h, 20, 1.0, 34)
yigma('kuru-seftali', 'Kuru şeftali', lambda: topak(mal('sef', hx('#D9741E'), hx('#B9540E'), 4, puruz=.42, ss=.4, ssr=(1, .4, .1), sso=.05, cila=.15, rast=(.01, .08, .12), kab=[('gurultu', 9, .5)]), .27, (1.2, .95, .38)), 34, 1.0, 34)
tur('cig-kuruyemis', 36, aciklama='Karışık çiğ kuruyemiş')(lambda: yigin([kure(.17, (0, 0, 0), (1.35, .8, .5), km('badem'), 18), top(km('findik'), .15), topak(km('ceviz'), .22, (1.1, 1, .7)), tup('kaju', [(.19 * cos(a) - .15, .19 * sin(a), 0) for a in np.linspace(-1.3, 1.2, 24)], lambda t: .06 + .04 * sin(pi * min(1, .12 + t * .9)), mal('kaju', hx('#EFDDB4'), hx('#E2C88E'), 4, puruz=.45, ss=.3, sso=.03), 20, 5)], 84, agirlik=[3, 3, 2, 3]))

if __name__ == '__main__': urun.main()
