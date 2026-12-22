# Kendi üretimimiz görseller, altıncı parti (22 Aralık): ne olduğu araştırılan son paketli ürünler (kullanıcı: "gerçeği andırsın").
# Ambalajsız, markasız, logosuz; aynı kâse, tabak, ışık ve kamera. Kitaplık urun.py ile yemek*.py'de.
#   python tools/render/yemek6.py [tür ...] [--cikti img/urun/tur] [--buyuk img/uretim] [--boyut 800] [--ornek 64]
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import urun, yemek4, yemek5
from yemek5 import *
from yemek4 import yigma, km_, tablet, biskuvi_m
TUR.clear()

# ---------------------------------------------------------------- içecek tozu, ezme, sos
def kahve_tozu():  # çözünür kahve: iri, açık ve koyu kahverengi taneler
    m = [mal('kh' + a, hx(a), hx(b), 9, puruz=.7, cila=.1, kab=[('gurultu', 30, .6)]) for a, b in (('#6A3A1C', '#54290F'), ('#8A5630', '#73431F'), ('#9C6A3E', '#83522A'))]
    f = lambda x, y: .30 * yum(1.05, 0, math.hypot(x, y)) + .03 * gur(x * 4, y * 4)
    kase(); yuzey(.46, f, m[0]); S = [boz(kupb(x, w, w * .8, w * .7, .012), .03, 9) for x in m for w in (.075, .10)]
    for i in range(1500):
        q, a = .99 * rnd.random() ** .5, rnd.uniform(0, 6.3); x, y = q * cos(a), q * sin(a)
        kopya(S[i % 6], (x, y, .475 + f(x, y) + rnd.uniform(0, .035)), [rnd.uniform(0, 360) for _ in range(3)])
    sil(*S)
tur('kahve-tozu', 38, 0, .90, 'Kâsede çözünür kahve tozu')(kahve_tozu)
KT('hurma-ezmesi', 'Kâsede hurma ezmesi', ('#5A2C16', '#46200E'), lambda z: sac(boz(kure(.17, (0, 0, 0), (1.5, .85, .7), yas('hurma', '#6A3014', '#4A1E0C', puruz=.2, cila=.6), 24), .02, 5), [(-.22, .10), (.20, .16), (.02, -.26)], z + .07, 20), .07)
KT('limon-pure', 'Kâsede limon püresi', ('#F4DC5A', '#ECD044'), lambda z: sac(disk(mal('lm', hx('#F6E27A'), hx('#EBCB3A'), 5, puruz=.25, cila=.5, ss=.6), .22, .05), [(-.16, .06), (.20, -.10)], z + .05, 12), .05)
KT('humus-citir', 'Kâsede köz biberli humus ve kıtır ekmek', ('#E8CF9C', '#DDC088'), lambda z: [sac(biber(), 9, z + .03, 25, ayri=.2, R=.42), sac(maydanoz(), 10, z + .02, 30, ayri=.1, R=.6), yer(boz(levha('e', dis_dik(.62, .50, .10, 200, .03), .07, .02, m=EKMEK('#D9A860', '#BC8238'), nr=26), .02, 6), (.52, .42, z + .26), (62, 0, -38)), yer(boz(levha('e', dis_dik(.62, .50, .10, 200, .03), .07, .02, m=EKMEK('#D9A860', '#BC8238'), nr=26), .02, 6), (.20, .66, z + .30), (66, 0, -14))], .05)
def grissini_krem(z): return [boz(tup('g', [(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z - .12 + 1.0 * t) for t in np.linspace(0, 1, 40)], lambda t: .066 * (1 if t < .96 else .9), EKMEK('#DDAE66', '#C48C40'), 22, 5), .014, 8) for x0, y0, x1, y1 in ((.12, .10, .46, .92), (.36, .02, .86, .66), (-.10, .20, .02, 1.02))]
KT('krema-grissini', 'Kâsede fıstık kreması ve çubuk ekmek', ('#D9A860', '#CC9848'), grissini_krem, .05)
taneli('zeytin-salatasi', 'Kâsede dilimli zeytin salatası', [(lambda: zeytin('#8E9440', '#7A8030'), 5), (lambda: zeytin(), 4), (misir, 2), (lambda: biber(), 2), (lambda: mantar(), 1)], 92, '#B79A4E')
fas_y = lambda: boz(tup('f', [(.60 * t - .30, .055 * sin(3 * t), 0) for t in np.linspace(0, 1, 26)], lambda t: .058 * (sin(pi * min(1, .10 + .84 * t)) ** .35), yas('fas', '#7E8A34', '#667226', puruz=.3, cila=.4), 16, 4, bicim=lambda f, t: 1 if abs(cos(f)) > .5 else .72), .008, 8)
KS('fasulye-zeytinyagli', 'Kâsede zeytinyağlı taze fasulye', SALCA, [(fas_y, 54, 14, .20, .80), (lambda: kupb(yas('dom', '#D2341E', '#BE2412', puruz=.16, cila=.6), .16), 9, 40, .2)])

# ---------------------------------------------------------------- şeker, çikolata, bisküvi
yigma('seker-sutlu', 'Sütlü yumuşak şekerler', lambda: kupb(km_('#F6EBD2', '#EEDFBE', puruz=.35, cila=.3, ss=.5), .34, .24, .20, .012), 36)
karma('patlayan-seker', 'Patlayan şeker taneleri', [lambda c=c: boz(kupb(mal('ps' + c, hx(c), puruz=.12, cila=.6, ss=.7), .11, .09, .08, .010), .03, 9) for c in ('#E8416A', '#F28AA6', '#F7C6D2', '#E05A9A')], 190, 1.0, 34)
karma('cikolata-top-beyaz', 'Beyaz çikolata topları', [lambda: boz(kure(.24, (0, 0, 0), (1, 1, .97), cikolata(BEYAZ_C), 30), .008, 6), lambda: birles([boz(kure(.24, (0, 0, 0), (1, 1, .97), cikolata(BEYAZ_C), 30), .008, 6)] + [kure(.02, (.235 * cos(a) * cos(b), .235 * sin(a) * cos(b), .235 * sin(b)), (1, 1, .7), km_('#3A241A', '#2A1810'), 6) for a, b in ((rnd.uniform(0, 6.3), rnd.uniform(-1.4, 1.4)) for _ in range(26))])], 18, .95, 34)
tur('cikolata-matcha', 32, 0, .95, 'Çilek parçalı matcha çikolata')(tablet(lambda: cikolata(hx('#9CB060')), sus=lambda: (lambda: boz(kupb(km_('#D8385A', '#C02846', puruz=.6), .08, None, None, .014), .015, 8))))
def kasik(m, dolu):  # tahta kaşık, çukurunda çikolata
    od = mal('kasik', hx('#E3C08A'), hx('#CFA468'), 4, uzat=(6, .6, 6), puruz=.6, kab=[('gurultu', 24, .12)])
    d = lambda k: [(x * k, y * k) for x, y in ((.30 * cos(a) * (1 + .10 * cos(a)), .22 * sin(a)) for a in np.linspace(0, 2 * pi, 200, endpoint=False))]
    L = [levha('k', d(1), .09, .03, m=od, nr=20, kenar_k=0), tup('s', [(-.26 - 1.15 * t, 0, .045 + .05 * t) for t in np.linspace(0, 1, 30)], lambda t: .05 + .02 * t, od, 18, 5, bicim=lambda f, t: 1 if abs(cos(f)) > .5 else .6),
         yer(levha('c', d(.86), .17, .07, lambda x, y: .012 * gur(x * 5, y * 5), m=m, nr=24, kenar_k=0), (0, 0, .05))]
    if dolu: L += [uygula(yer(boz(kure(.035, (0, 0, 0), (1.3, .9, .6), dolu(), 8), .01, 9), (.20 * q * cos(a), .13 * q * sin(a), .225), (0, 0, rnd.uniform(0, 360)))) for q, a in ((rnd.random() ** .5, rnd.uniform(0, 6.3)) for _ in range(12))]
    for o in L: uygula(o)
    return birles(L)
tur('cikolata-kasik', 30, 0, .95, 'Kaşık çikolatalar')(lambda: [yer(kasik(cikolata(m), s), p, (0, 0, a)) for m, s, p, a in ((SUTLU, lambda: km_('#B8783E', '#9A5E2A'), (.45, .52, 0), 12), (BITTER, None, (.62, .02, 0), 6), (BEYAZ_C, None, (.50, -.48, 0), -4))])
def kutu_cik():  # karışık çikolata: sade karton tepside değişik biçimler, yazı yok
    kt = mal('karton', hx('#D9C09A'), hx('#CDB288'), 5, puruz=.8, kab=[('gurultu', 40, .15)]); W, D = 2.1, 1.5
    L = [yer(levha('t', dis_dik(W, D, .05, 300), .05, .01, m=kt, nr=8, kenar_k=0), (0, 0, 0))]
    L += [yer(levha('y', dis_dik(w, d, .015, 200), .19, .01, m=kt, nr=6, kenar_k=0), (x, y, 0)) for w, d, x, y in ((W, .05, 0, D / 2), (W, .05, 0, -D / 2), (.05, D, W / 2, 0), (.05, D, -W / 2, 0), (.03, D, -.35, 0), (.03, D, .35, 0), (W, .03, 0, 0))]
    R_ = (SUTLU, BITTER, BEYAZ_C); B = [
        lambda m: boz(kure(.21, (0, 0, .20), (1, 1, .95), m, 28), .01, 6), lambda m: levha('a', dis_dik(.42, .42, .07, 160), .24, .06, m=m, nr=24, kenar_k=0),
        lambda m: donel('d', [(0, 0), (.24, 0), (.25, .05), (.19, .20), (.10, .27), (0, .29)], m, 80), lambda m: levha('o', dis_daire(.23, 160, .01), .22, .07, lambda x, y: .012 * sin(40 * x), m=m, nr=24, kenar_k=0),
        lambda m: levha('k', dis_dik(.46, .30, .10, 160), .22, .08, lambda x, y: .015 * sin(26 * (x + y)), m=m, nr=26, kenar_k=0), lambda m: birles([levha('f', dis_daire(.22, 140, .01), .16, .05, m=m, nr=20, kenar_k=0)] + [uygula(yer(kure(.10, (0, 0, 0), (1, 1, .8), km_('#B8783E', '#9A5E2A'), 16), (0, 0, .19)))])]
    for i in range(12):
        c, r = i % 3, i // 3; x = (c - 1) * .70 + (-.16 if r % 2 == 0 else .16); y = (.56 if r < 1 else .20 if r < 2 else -.20 if r < 3 else -.56)
        o = B[(i * 5 + r) % 6](cikolata(R_[(i + r) % 3])); uygula(o); yer(o, (x, y, .07), (0, 0, rnd.uniform(-12, 12)), .78)
tur('cikolata-karisik', 40, 0, .95, 'Kutuda karışık çikolatalar')(kutu_cik)
def kulah_c():  # krema dolgulu mini gofret külahlar
    f = lambda: birles([donel('k', [(0, -.62), (.05, -.62), (.32, .28), (.35, .30), (.31, .32), (.28, .28), (.02, -.50), (0, -.50)], biskuvi_m('#C98A42', '#B4742E', '#7E4818', kab=[('voronoi', 16, .5)]), 80), donel('c', [(0, .24), (.27, .24), (.25, .36), (.17, .46), (.07, .53), (0, .55)], cikolata(SUTLU), 80)])
    for p, a in (((-.62, .36, .32), (86, 0, 30)), ((.30, .46, .32), (86, 0, 8)), ((-.28, -.36, .32), (86, 0, 40)), ((.62, -.28, .32), (86, 0, -6))): yer(f(), p, a)
tur('kulah-cikolatali', 32, 0, .95, 'Çikolata kremalı mini külahlar')(kulah_c)

# ---------------------------------------------------------------- çekirdek, kuru meyve, dondurma, tabak
yigma('kavun-cekirdegi', 'Kavun çekirdeği', lambda: levha('k', [(.17 * cos(a) * (1 + .18 * cos(a)), .075 * sin(a)) for a in np.linspace(0, 2 * pi, 80, endpoint=False)], .045, .02, m=km_('#EBD8AC', '#D9C08A', puruz=.55), nr=12, kenar_k=0), 130)
yigma('kuru-lime', 'Kurutulmuş misket limonu dilimleri', lambda: birles([disk(mal('li', hx('#C9D27A'), hx('#AEBC54'), 9, puruz=.6, ss=.4), .27, .045), tup('kb', [(.27 * cos(a), .27 * sin(a), .02) for a in np.linspace(0, 2 * pi, 60)], .028, mal('lk', hx('#6E8A2A'), hx('#58721E'), 9, puruz=.6), 10, 2)] + [yer(tup('d', [(.05 + .19 * t, 0, .043) for t in (0, .5, 1)], .008, km_('#EEF0C8', '#E4E8B4'), 6, 2), (0, 0, 0), (0, 0, 45 * i)) for i in range(8)]), 26)
def buzlu():  # renk renk meyveli buz çubukları
    od = mal('cubuk', hx('#E3C08A'), hx('#CFA468'), 4, uzat=(6, .6, 6), puruz=.6, kab=[('gurultu', 24, .12)]); R_ = ('#E8364E', '#F28A2A', '#F4CE3A', '#6EBE4A', '#4AA0D8')
    def bir():
        L = []; n = len(R_); H = 1.75
        for i, c in enumerate(R_):
            y0, y1 = H / 2 - H * i / n, H / 2 - H * (i + 1) / n
            yr = lambda t, i=i: .40 * (max(0, 1 - max(0, (t - .15) / .85) ** 2) ** .5 if i == 0 else 1 if i < n - 1 or t > .2 else .82 + .18 * (1 - (1 - t / .2) ** 2) ** .5)
            o = tup('b', [(0, y1 + (y0 - y1) * t, 0) for t in (1 - (1 - np.linspace(0, 1, 40)) ** (1.6 if i == 0 else 1))], yr, mal('bz' + c, hx(c), puruz=.34, cila=.12, ss=.7), 60, 2); o.data.transform(Matrix.Translation((0, 0, .20)) @ Matrix.Diagonal((1, 1, .50, 1))); L.append(o)
        L.append(yer(levha('s', dis_dik(.16, .62, .08, 100), .07, .02, m=od, nr=12, kenar_k=0), (0, -H / 2 - .22, .13)))
        for o in L: uygula(o)
        return birles(L)
    yer(bir(), (-.42, .12, 0), (0, 0, 14)); yer(bir(), (.46, .02, .06), (0, 5, -16))
tur('dondurma-buzlu', 34, 0, .95, 'Renkli meyveli buz çubukları')(buzlu)
def sirdan(): return boz(tup('s', [(.95 * t - .47, .16 * sin(2.6 * t), 0) for t in np.linspace(0, 1, 50)], lambda t: .06 + .15 * sin(pi * min(1, .12 + .80 * t)) ** .7, mal('sir', hx('#E4C9A0'), hx('#CBA672'), 6, puruz=.42, cila=.35, ss=.4, ssr=(1, .7, .4), sso=.05, kab=[('gurultu', 8, .5), ('voronoi', 22, .3)]), 34, 5), .02, 5)
T('sirdan', 'Tabakta pirinç dolgulu şırdan', kopyala(sirdan, [(-.42, .48, .20, (0, 0, 12)), (.48, .32, .20, (0, 0, -20)), (-.40, -.12, .20, (0, 0, 24)), (.34, -.42, .20, (0, 0, 4))]), kopyala(maydanoz, [(rnd.uniform(-.7, .7), rnd.uniform(-.6, .6), .40, (0, 0, rnd.uniform(0, 360))) for _ in range(10)]))
def et_peynir():
    D = lambda m, w, d: levha('d', dis_dik(w, d, .16, 220, .05), .05, .016, lambda x, y: .02 * gur(x * 3, y * 3), lambda x, y: .02 * gur(x * 3, y * 3), m=m, nr=34, kenar_k=0)
    e, p = D(ET_('#C06064', '#A8484C')(), .74, .60), D(mal('pey', hx('#F0CE7E'), hx('#E6BE64'), 4, puruz=.4, ss=.5, sso=.05), .66, .58)
    for i in range(5): kopya(e, (-.66 + .20 * i, .34, Z + .07 + .055 * i), (0, -14, 76)); kopya(p, (-.58 + .22 * i, -.36, Z + .07 + .055 * i), (0, -14, 82))
    sil(e, p); sac(yaprak(.22), [(.88, .10), (.80, -.12)], Z + .06, 14)
T('peynir-et-tabagi', 'Tabakta dilim peynir ve füme et', et_peynir)

if __name__ == '__main__': urun.main()
