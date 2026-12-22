# tools/tarif-tabak.py içinden okunur: parça kitaplığı ve tarif başına kurulum. Koordinatlar kaynağın yüzdesi.
YESIL = [(52, 96, 34), (74, 122, 44), (38, 78, 30)]
DERE = [(70, 104, 48), (94, 128, 62), (52, 84, 38)]
PUL = [(168, 44, 24), (132, 30, 18), (196, 70, 34)]
KARA = [(40, 32, 26), (70, 56, 44)]
TARCIN = [(136, 82, 44), (108, 62, 32)]
SUSAM = [(236, 222, 190), (214, 196, 158)]
SALCA = (.62, .17, .07)


def _k(ad, *l):
    return [ep(ad, *q) for q in l]


def _t(ad, *l):
    return [temizle(ad, elips(*q)) for q in l]


def _y(ad, *l):
    return [yuvar(ad, *q, yumusak=1.6) for q in l]


def nohut():
    return _y('nohut-yemegi', (46.6, 21, 2.9, 3.1), (47.2, 27.6, 3.2, 2.9), (52.6, 27, 2.7, 2.6), (52.4, 31.2, 2.4, 2.3), (53, 37.3, 2.8, 2.7), (68.2, 35.6, 2.8, 2.7),
              (39.4, 59.3, 3.2, 2.9), (42.8, 68.3, 3, 2.7), (56, 77.4, 2.9, 2.6), (63.5, 74, 3, 3.2), (72.8, 47.2, 2.6, 2.6), (25, 66, 3, 2.9), (45.8, 80.4, 2.9, 2.6), (61.6, 60.2, 2.6, 2.6))


def karnabahar():
    return _k('karnabahar-kizartmasi', (50.8, 25, 4.5, 6.5), (59.4, 28.8, 4.2, 5), (71, 30.3, 8, 4.5), (68.2, 37.1, 6, 5.5), (66.7, 52.3, 5, 5.8), (73.5, 49, 4.5, 6.5),
              (58.8, 60.6, 4.6, 7.6), (72, 60.6, 6.5, 5), (66.7, 69, 5, 4.6), (59, 38, 3.5, 5.5))


def patlican():
    return _k('patlican-kizartmasi', (74, 25, 5, 14, -12), (61.4, 31.8, 4.5, 10, 38), (27, 59, 4.5, 15, -22), (51.5, 63, 15, 4.5, 8), (53, 74, 15, 3.5, 5), (57.6, 84, 11, 4.5, -3),
              (44, 32.6, 8, 4.5, -25), (31.8, 43, 11, 4, 20), (51.5, 54.5, 11, 3.5, 10))


def et():
    return _k('haslama-et', (54, 45, 5.5, 4.2), (57.5, 65, 4.5, 5), (45, 65, 5, 4.5), (52.5, 25, 3.2, 5.5), (65, 44, 4.8, 3.5), (54, 57, 4.5, 3))


def dana_sote():
    return _k('et-sote', (40, 32, 5, 4), (45, 52, 6, 5), (58, 40, 5, 5), (36, 60, 5, 5), (55, 60, 5, 5), (47, 68, 4.5, 4))


def domates_ceyrek():
    return _t('avokadolu-salata', (40.2, 22.7, 5.6, 4.8), (59.4, 21.5, 5.6, 4.6), (21.7, 44, 4.6, 6), (77.6, 46, 5, 5), (25.5, 63.3, 5, 5.6), (72, 64, 3.8, 5.8), (43.6, 77.6, 5.6, 4.6), (61, 77.6, 5.6, 5))


def ceri():
    return _y('izgara-kofte', (42.4, 62.6, 5.4, 5.3), (50, 67.4, 4.7, 4.7), (41.2, 75.5, 4.4, 4.2), (51, 75.8, 4.7, 4.5))


def ceri_yarim():
    return _y('coban-salata', (25.8, 33.3, 4.8, 4.8), (31, 72.3, 4.7, 4.7), (56.4, 77.3, 4.2, 4.4), (70, 29.5, 4.5, 4.5), (71, 65, 4.4, 4.4))


def kabak_dilim():
    return _y('izgara-kofte', (28.8, 47, 8, 8.2), (41, 48.4, 6.8, 7.8))


def kozlenmis_patlican():
    return _k('izgara-kofte', (62, 66, 8.5, 7), (74, 66, 6.5, 7), (73.5, 54.5, 5.5, 4))


def kirmizi_biber():
    return _k('izgara-kofte', (58.5, 46, 5, 15, 30), (63, 29.5, 6.5, 5), (79.5, 47, 7.5, 4, 25))


def ispanak_yaprak():
    return _t('avokadolu-salata', (25.3, 33.6, 4.6, 5.4), (72.7, 35.6, 4, 5.5), (33, 70.5, 7, 5), (62, 69, 5, 4.5))


def patates():
    return _k('firin-patates', (40, 33.6, 6.5, 3.4), (30, 38.6, 3.7, 7.5), (46, 27.6, 3.3, 4.6), (21, 55, 7, 4.6), (48, 64.4, 6, 6.5), (55, 46, 4, 5.6), (72.7, 46, 3.4, 8), (63.3, 51.5, 5.5, 5),
              (33, 61, 4.6, 5.6), (54.5, 67, 4.6, 3.8), (65, 66, 5.4, 4.5), (57, 75.8, 6, 4))


def patates_kup():
    return _k('kiymali-bezelye', (37.9, 34.8, 5.5, 8), (25.8, 56, 5.5, 4), (36.4, 57.6, 5, 5), (49.2, 73.5, 5, 6), (62, 67.4, 4.5, 4.8), (53.8, 58.3, 4, 4))


def mantar_dilim():
    b = 'mantar-corbasi'
    return [parca(b, ((39, 48), (46, 45.5), (55, 45.5), (61, 50), (61.5, 57), (56, 59.5), (55, 64), (49, 64), (47, 58), (40, 57)), False), parca(b, ((33, 47), (36, 40), (45, 38), (51, 41), (51.5, 45), (43, 46), (38, 52), (33, 50)), False)]


def brokoli():
    return _t('firin-tavuk-sebzeli', (39.4, 23.5, 7.5, 6), (72, 35.6, 8, 8), (48.5, 62.9, 7.5, 8), (72.7, 57.6, 6.5, 6), (25.8, 56.8, 4.8, 5), (31, 69, 7, 7), (39.4, 79.5, 4.5, 5))


def havuc_cubuk():
    return _k('firin-tavuk-sebzeli', (63.6, 28.8, 2.2, 12, 8), (49.2, 75, 13, 3, 22), (22, 60.6, 3.4, 12, -8))


def yumurta_yarim():
    """Haşlanmış yumurtanın yarısı: çizim (ak, sarı, hafif ışık)."""
    n = 420
    y, x = np.mgrid[0:n, 0:n].astype(np.float32)
    u, v = (x - n / 2) / (n * .40), (y - n / 2) / (n * .47)
    d = np.hypot(u * (1 + .13 * v), v)
    s = np.hypot((x - n * .5) / (n * .215), (y - n * .56) / (n * .215))
    g = cv2.GaussianBlur(np.random.default_rng(5).normal(0, 1, (n, n)).astype(np.float32), (0, 0), 3); g /= g.std()
    ak = np.array([.985, .975, .945])[None, None] * (1 - .16 * np.clip((d - .80) / .2, 0, 1) ** 1.4 - .05 * np.clip((x + y) / n - .9, 0, 1))[..., None]
    sar = np.array([.975, .74, .22])[None, None] * (1 - .22 * np.clip((s - .72) / .28, 0, 1) + .035 * g)[..., None]
    m = np.clip((1 - s) * n * .215 / 2.5, 0, 1)[..., None]
    c = ak * (1 - m) + sar * m
    a = np.clip((1 - d) * n * .4 / 1.6, 0, 1)
    return [_kirp(np.dstack([np.clip(c, 0, 1) * 255, a * 255]).astype(np.uint8))]


def ceviz():
    return _t('yulaf-muzlu-cevizli', (74, 25, 5.4, 5), (74, 41.7, 5, 6), (82.6, 43, 2.8, 5.5), (66.7, 54.5, 5, 6), (66.7, 69.7, 5, 5), (78, 68, 3.6, 4.6), (56.8, 73.5, 4, 5))


def muz_dilim():
    return _y('yulaf-muzlu-cevizli', (44, 77.8, 8.6, 8.2))


def cilek_dilim():
    return _k('yulaf-lapasi', (70.5, 45.5, 10, 5.5), (75.8, 56.8, 5.5, 6.5), (47.7, 71, 6, 7), (62, 69, 4, 7.5), (39.4, 78, 6, 6))


def karides():
    return _k('karides', (47.7, 19, 6.5, 6), (57.6, 23.5, 6, 6), (40, 50, 8, 6.5), (53, 36, 5.5, 6.5), (56.8, 56.8, 8.5, 6), (22, 56.8, 7, 5.5), (44, 79.5, 6.5, 6.5), (53, 66.7, 7.5, 6), (38.6, 62.9, 5.5, 5), (26.5, 66.7, 5.5, 7))


def tavuk_et():
    return _k('doner-tavuk', (35.6, 70.9, 4.6, 8, 30), (52.3, 64.4, 5, 3.5), (60.6, 56.8, 3, 6), (28.8, 59.8, 4, 4), (60.6, 77.3, 6.5, 4, 35), (79.5, 55.3, 4, 6, -30), (33.3, 34.8, 4, 5.5), (57.6, 43.2, 4.5, 3.5), (66, 70.5, 5, 4))


def tavuk_sote():
    return _k('tavuk-sote', (51.5, 27, 5, 3), (59.8, 34.8, 4.5, 5), (50, 54.5, 6.5, 4, -35), (62.9, 61.4, 2.8, 6), (58.3, 50, 6.5, 4, -30), (47, 62.9, 8, 3, -8), (28.8, 41.7, 4, 5))


def biber_halka():
    return _k('hamsi-tava', (50, 46, 6.8, 4.8), (67.4, 44, 4.2, 6.2), (47, 58.3, 7, 5), (53, 63.6, 6.5, 6), (42.4, 20.8, 5, 4.6), (67.4, 28.8, 5.2, 4.8), (31, 70.5, 8.6, 4.4, 10))


def salatalik():
    return [parca('ton-balikli-salata', ((41.5, 14), (46, 15), (50, 16), (50.5, 28), (46, 30), (43.5, 27))), parca('ton-balikli-salata', ((46, 72), (51, 70), (55, 74), (55.5, 82), (51, 84), (47.5, 82)))]


def salatalik_halka():
    a = kaynak('ton-balikli-salata')
    return _y('ton-balikli-salata', (47, 21.5, 3.5, 6), (51.2, 77.5, 3.6, 5.6))


def limon():
    return [parca('sardalya-izgara', ((35, 75), (45, 72), (55, 69), (61, 65), (67, 68), (69, 74), (64, 80), (52, 83), (40, 81)))]


# ---------- nohutlular ----------
def etli_nohut():
    """Etli nohut yemeği: salçalı suda kuşbaşı et ve nohut."""
    d = Yemek('guvec', tohum=5)
    salca(d, renk=(1.02, .74, .56), r=d.ic * .99)
    d.sac(nohut(), 95, boy=(54, 64), min_ara=.86, r=d.ic * .9, golge=.45, renk=dict(renk=(1, .84, .66)), yuks=5)
    d.sosla(SALCA, .40, .5)
    d.sac(kusbasi(d.rs), 20, boy=(120, 160), min_ara=.92, r=d.ic * .78, golge=.65, yuks=11)
    d.sac(nohut(), 38, boy=(54, 64), min_ara=1.4, r=d.ic * .86, golge=.55, renk=dict(renk=(1.02, .88, .70)), yuks=6)
    d.sosla(SALCA, .10, .4, tane=18)
    return d.benekle(YESIL, 90, boy=(4, 9))


def kusbasi(rs):
    """Haşlanıp sosta pişmiş kuşbaşı et: köşeleri yumuşak küpler."""
    c = []
    for x, y in ((37, 46), (36, 35), (57, 43), (53, 46), (55, 70), (33, 62)):
        sk = [(600 + rs.uniform(84, 100) * a, 600 + rs.uniform(68, 86) * b) for a, b in ((-1, -.7), (-.5, -1), (.6, -1), (1, -.5), (1, .6), (.5, 1), (-.6, 1), (-1, .5))]
        c.append(kaplama('haslama-et', (54, 46, 5, 4), sk, renk=dict(renk=(.92, .60, .46), isik=1.0), olcek=1.3 + .1 * (x % 3)))
    return c


def firin_nohut():
    d = Yemek('tepsi', tohum=8)
    d.sac(nohut(), 230, boy=(54, 62), min_ara=.84, r=d.ic * .93, golge=.6, renk=dict(renk=(.88, .66, .44), doy=1.02), yuks=6)
    d.sac(nohut(), 190, boy=(54, 63), min_ara=.9, r=d.ic * .84, golge=.65, renk=dict(renk=(1.0, .77, .52), doy=1.05), yuks=7)
    d.sac(nohut(), 60, boy=(54, 63), min_ara=1.0, r=d.ic * .62, golge=.65, renk=dict(renk=(1.08, .86, .60), doy=1.02), yuks=7)
    d.benekle(PUL, 420, boy=(2, 4.5)); d.benekle(KARA, 160, boy=(1.5, 3.5))
    return d.benekle(YESIL, 45, boy=(5, 10))


def karnabahar_cicek(rs):
    """Fırınlanmış karnabahar çiçekleri: baş fotoğrafından boğumlu biçimde kesilir, uçları kızarır."""
    c = []
    for i, (x, y) in enumerate(((49, 24), (63, 30), (32, 32), (27, 45), (75, 48), (44, 45), (57, 52), (36, 60), (70, 62), (50, 68))):
        n, f = 7 + i % 3, rs.uniform(0, 6)
        sk = [(600 + (88 + 13 * abs(math.sin(n * u / 2 + f)) + 7 * math.sin(3 * u + f)) * math.cos(u), 600 + (78 + 13 * abs(math.sin(n * u / 2 + f))) * math.sin(u)) for u in np.linspace(0, 6.28, 90)]
        p = np.asarray(kaplama('karnabahar', (x, y, 8, 8), sk, renk=dict(renk=(1.06, .88, .58), doy=1.05), olcek=1.05)).astype(np.float32)
        h, w = p.shape[:2]
        g = cv2.GaussianBlur(rs.normal(0, 1, (h, w)).astype(np.float32), (0, 0), 13); g /= g.std()
        yy, xx = np.mgrid[0:h, 0:w]
        e = np.clip(np.hypot((xx / w - .5) * 2, (yy / h - .5) * 2), 0, 1) ** 3
        k = np.clip(g * .42 + e * .62 - .12, 0, .78)[..., None]
        p[..., :3] = p[..., :3] * (1 - k) + p[..., :3] * np.array([.62, .40, .22]) * k
        c.append(Image.fromarray(np.clip(p, 0, 255).astype(np.uint8)))
    return c


def karnabahar_nohut():
    """Fırında karnabahar ve nohut: tepside kızarmış çiçekler, arada çıtır nohut."""
    d = Yemek('tepsi', tohum=11)
    k = karnabahar_cicek(d.rs)
    kv = dict(renk=(1.0, .80, .52), doy=1.05)
    d.sac(nohut(), 90, boy=(50, 58), min_ara=.95, r=d.ic * .92, golge=.55, renk=kv)
    d.sac(k, 24, boy=(150, 205), min_ara=.80, r=d.ic * .80, golge=.65, yuks=13)
    d.sac(nohut(), 34, boy=(50, 58), min_ara=1.5, r=d.ic * .84, golge=.6, renk=kv)
    d.benekle(PUL, 220, boy=(2, 5))
    return d.benekle(YESIL, 110, boy=(5, 11))


def nohutlu_ispanak():
    d = Yemek('tava', tohum=4)
    d.zemin('ispanak-zeytinyagli', (69, 50, 9, 17), renk=dict(renk=(1.05, 1.12, .98), isik=1.05), dalga=.03, r=d.ic * .9, olcek=1.25)
    d.sac(nohut(), 60, boy=(54, 62), min_ara=1.0, r=d.ic * .84, golge=.55)
    d.sac(ispanak_yaprak(), 34, boy=(100, 150), min_ara=.62, r=d.ic * .82, golge=.55, renk=dict(renk=(.80, .82, .70), isik=.95), yuks=6)
    d.sac(nohut(), 58, boy=(54, 62), min_ara=1.15, r=d.ic * .82, golge=.6)
    d.sac(domates_ceyrek(), 12, boy=(74, 96), min_ara=1.6, r=d.ic * .75, golge=.55, renk=dict(renk=(1, .88, .8)))
    return d.benekle(PUL, 120, boy=(2, 5))


def nohutlu_patlican():
    d = Yemek('kase-krem', tohum=9)
    d.zemin('biber-salcasi', (42, 56, 16, 14), renk=dict(renk=(.95, .82, .74)), r=d.ic * .98, dalga=.01, olcek=1.3)
    d.sac(nohut(), 60, boy=(54, 62), min_ara=.95, golge=.45, renk=dict(renk=(1, .84, .68)))
    d.sac(patlican(), 20, boy=(200, 280), min_ara=.45, r=d.ic * .76, golge=.6, yuks=10)
    d.sosla(SALCA, .30, .5)
    d.sac(domates_ceyrek(), 7, boy=(84, 106), min_ara=1.5, r=d.ic * .75, golge=.5, renk=dict(renk=(1, .85, .8)))
    d.sac(nohut(), 52, boy=(54, 62), min_ara=1.1, r=d.ic * .84, golge=.55, renk=dict(renk=(1.02, .88, .72)))
    return d.benekle(YESIL, 100, boy=(5, 11))


def nohutlu_kuskus():
    d = Yemek('kase-mavi', tohum=6)
    d.zemin('bulgur-cig', (50, 52, 24, 20), renk=dict(renk=(1.08, 1.02, .84), doy=.8, isik=1.12), dalga=.015, olcek=.42, r=d.ic * .96)
    d.sac(_k('coban-salata', (47.5, 32, 3.5, 2.5), (67, 48, 3, 2.5), (45, 68, 3, 2.6)), 40, boy=(44, 60), min_ara=1.0, golge=.45)
    d.sac(kirmizi_biber(), 34, boy=(46, 66), min_ara=1.0, golge=.45)
    d.sac(nohut(), 74, boy=(54, 62), min_ara=1.05, golge=.55)
    return d.benekle(YESIL, 260, boy=(6, 13))


def pilav_nohut():
    d = Yemek('beyaz', tohum=2)
    d.zemin('pirinc-haslanmis', (50, 50, 23, 23), renk=dict(renk=(1.04, 1.0, .88)), dalga=.03, r=d.ic * 1.12, olcek=.62)
    d.sac(nohut(), 66, boy=(50, 57), min_ara=1.05, golge=.5, r=d.ic * 1.02)
    d.sac(tavuk_et(), 30, boy=(110, 165), min_ara=.5, r=d.ic * .52, golge=.5, renk=dict(renk=(1.08, 1.02, .92)))
    d.sac(nohut(), 12, boy=(50, 57), min_ara=1.6, golge=.5, r=d.ic * .55)
    return d.benekle(KARA, 160, boy=(1.5, 3.5))


def ton_nohut():
    d = Yemek('beyaz')
    d.im = Image.fromarray(kaynak('ton-balikli-salata').copy())
    d.sac(nohut(), 30, boy=(46, 53), min_ara=1.3, r=240, halka=.35, golge=.5)
    return d


# ---------- ortak yüzeyler ----------
def pirinc(d, r=None, **k):
    return d.zemin('pirinc-haslanmis', (50, 50, 23, 23), renk=dict(renk=(1.04, 1.0, .9)), dalga=.03, r=r or d.ic, olcek=.62, **k)


def salca(d, r=None, renk=(.95, .82, .74), **k):
    return d.zemin('biber-salcasi', (42, 56, 16, 14), renk=dict(renk=renk), r=r or d.ic * .98, dalga=.01, olcek=1.3, **k)


def yogurt(d, r=None, x=50, y=50, renk=(.965, .955, .925), tohum=1):
    """Yoğurt yüzeyi: kaşık izli, yumuşak ışıklı."""
    r = r or d.ic * .97
    B = int(2 * r) + 20
    yy, xx = np.mgrid[0:B, 0:B].astype(np.float32) - B / 2
    q, t = np.hypot(xx, yy) / r, np.arctan2(yy, xx)
    f = np.random.default_rng(tohum).uniform(0, 6, 3)
    z = 11 * np.sin(q * 15 + t * 1.0 + f[0]) * np.clip(1 - q, 0, 1) ** .5 + 7 * np.sin(q * 5 - 2 * t + f[1])
    z += 60 * np.clip(1 - q, 0, .06)
    c = _isik(cv2.GaussianBlur(z, (0, 0), 6), .62, .05, renk, 24)
    c *= (.80 + .20 * np.clip((1 - q) / .12, 0, 1) ** .6)[..., None]
    a = np.clip((1 - q) * r / 2.2, 0, 1)
    return d.koy(Image.fromarray(np.dstack([np.clip(c, 0, 1) * 255, a * 255]).astype(np.uint8)), x, y, golge=.35, yuks=5)


def yulaf(d, r=None, **k):
    return d.zemin('yulaf-lapasi', (33, 36, 12, 13), renk=dict(renk=(1.12, 1.08, 1.0)), dalga=.006, r=r or d.ic * .98, olcek=1.2, **k)


def kiyma_topak(d, n=6, renk=(.95, .76, .60)):
    return [kaplama('dana-kiyma', (46, 70, 9, 5.5), dalgali(600, 600, 70, 54, d.rs, .16), renk=dict(renk=renk), olcek=1.0) for _ in range(n)]


def bulgur_pilav(d, r=None, renk=(1.12, 1.02, .82), doy=.85, isik=1.12):
    """Pişmiş bulgur: domatesli bulgur fotoğrafının dokusu."""
    return d.zemin('bulgur-pilavi', (46, 52, 15, 15), renk=dict(renk=renk, doy=doy, isik=isik), dalga=.025, olcek=1.0, r=r or d.ic * .98)


def surup(d, renk, r=None):
    return yogurt(d, r, renk=renk, tohum=4)


def lor(rs=0):
    return _k('lor-peyniri', (55.3, 30.3, 6, 5), (36, 51.5, 4.5, 6), (71, 51.5, 4, 4.5), (51.5, 73.5, 6, 3.6), (45, 32, 5, 4), (62, 36, 5, 4), (37, 62, 5, 4), (62, 66, 5, 4))


def ekmek():
    return parca('cavdar-ekmek', ((25, 22), (50, 20), (75, 22), (74, 50), (74, 80), (50, 80), (27, 79), (26, 50)))


def yumurta():
    """Tek sahanda yumurta: ak dalgalı kenarlı, ortasında sarısı."""
    t = np.linspace(0, 2 * math.pi, 60, endpoint=False)
    q = tuple((56 + (19 + 1.2 * math.sin(3 * u) + .8 * math.sin(7 * u)) * math.cos(u) * .93, 53 + (17 + 1.3 * math.sin(4 * u + 1)) * math.sin(u) * .95) for u in t)
    return parca('sahanda-yumurta', q, False, 3)


def omlet_yuzey(d, r=None):
    return d.zemin('omlet-sade', (56, 46, 8, 13), renk=dict(renk=(1.10, 1.06, .80), isik=1.06), r=r or d.ic * .92, dalga=.02, olcek=2.0)


def elma_dilim():
    """Kabuğu üstünde ince elma dilimi: çizim, kabuk dokusu elma fotoğrafından."""
    n = 360
    y, x = np.mgrid[0:n, 0:n].astype(np.float32)
    dis = np.hypot(x - n / 2, y - n * .95) - n * .80
    ic = np.hypot(x - n / 2, y - n * 1.32) - n * .80
    m = np.clip(np.minimum(-dis, ic) / 2, 0, 1)
    kab = np.clip((dis + n * .045) / 3, 0, 1)
    e = np.array([.965, .925, .76]) * (1 - .10 * np.clip(-dis / (n * .3), 0, 1))[..., None]
    c = e * (1 - kab[..., None]) + np.array([.74, .16, .13]) * kab[..., None]
    g = cv2.GaussianBlur(np.random.default_rng(3).normal(0, 1, (n, n)).astype(np.float32), (0, 0), 3)
    c += (g / g.std() * .012)[..., None]
    return [_kirp(np.dstack([np.clip(c, 0, 1) * 255, m * 255]).astype(np.uint8))]


def serit(ad, bolge, renk=None, n=8, tohum=1, en=15, boy=170):
    """Kaynağın dokusundan ince, kıvrık şeritler (rende havuç, doğranmış lahana)."""
    rs = np.random.default_rng(tohum)
    cx, cy, rx, ry = bolge
    a = kaynak(ad)[..., :3]
    cik = []
    for _ in range(n):
        k = Image.new('L', (boy + 60, 120), 0)
        dr = ImageDraw.Draw(k)
        f, g = rs.uniform(-28, 28), rs.uniform(0, 6)
        nk = [(30 + boy * i / 24, 60 + f * math.sin(math.pi * i / 24) + 5 * math.sin(i * .6 + g)) for i in range(25)]
        dr.line(nk, fill=255, width=int(en * rs.uniform(.7, 1.2)), joint='curve')
        k = k.filter(ImageFilter.GaussianBlur(1.2))
        x0 = int((cx + rs.uniform(-rx, rx)) * W / 100); y0 = int((cy + rs.uniform(-ry, ry)) * W / 100)
        x0, y0 = min(max(x0 - k.width // 2, 0), W - k.width), min(max(y0 - 60, 0), W - 120)
        b = a[y0:y0 + 120, x0:x0 + k.width].astype(np.float32)
        z = np.asarray(k.filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
        b = b * (.62 + .45 * z[..., None])
        im = Image.fromarray(np.dstack([np.clip(b, 0, 255), np.asarray(k)]).astype(np.uint8))
        im = _kirp(np.asarray(im))
        cik.append(ton(im, **renk) if renk else im)
    return cik


def rende():
    return _havuc_rende


_havuc_rende = None


def havuc_rende(t=1, boy=150):
    return serit('sigara-boregi', (68, 28, 7, 6), dict(renk=(1.08, .80, .55), doy=1.05), 10, t, 12, boy)


def lahana_serit(t=2, renk=(1.0, 1.0, .92), en=24, boy=230):
    return serit('lahana-cig', (50, 48, 16, 16), dict(renk=renk), 12, t, en, boy)


def kaplama(ad, bolge, sekil, renk=None, olcek=1.0):
    """Bir dokuyu verilen parçanın biçiminde keser (ekmek üstüne humus gibi); sekil: çokgen, piksel."""
    k = Image.new('L', (W, W), 0)
    ImageDraw.Draw(k).polygon([tuple(q) for q in sekil], fill=255)
    k = k.filter(ImageFilter.GaussianBlur(7)).point(lambda v: 0 if v < 90 else 255 if v > 165 else int((v - 90) * 3.4))
    cx, cy, rx, ry = bolge
    a = kaynak(ad)[int((cy - ry) * 12):int((cy + ry) * 12), int((cx - rx) * 12):int((cx + rx) * 12), :3]
    a = cv2.resize(a, None, fx=olcek, fy=olcek, interpolation=cv2.INTER_CUBIC)
    if min(a.shape[:2]) < W:
        a = yama(a, W, np.random.default_rng(int(cx * 7 + cy * 3 + sekil[0][0])))
    z = np.asarray(k.filter(ImageFilter.GaussianBlur(9))).astype(np.float32) / 255
    b = np.clip(a * (.6 + .42 * z[..., None]), 0, 255)
    im = _kirp(np.dstack([b, np.asarray(k)]).astype(np.uint8))
    return ton(im, **renk) if renk else im


def dalgali(cx, cy, rx, ry, rs, pay=.05, n=40):
    f = rs.uniform(0, 6, 3)
    return [(cx + rx * (1 + pay * math.sin(3 * u + f[0]) + pay * .7 * math.sin(7 * u + f[1])) * math.cos(u), cy + ry * (1 + pay * math.sin(4 * u + f[2])) * math.sin(u)) for u in np.linspace(0, 2 * math.pi, n, endpoint=False)]


def gezdir(d, renk, r, oran=.12, saydam=.85):
    """Üstüne kaşıkla gezdirilmiş bal ya da ezme: düzensiz, ince birikintiler."""
    return d.sosla(renk, oran, saydam, r=r, tane=20)


def damla(d, renk, noktalar, kal=8):
    """Serbest elle akıtılmış bal, tahin, pekmez."""
    k = Image.new('L', (W, W), 0); dr = ImageDraw.Draw(k)
    t = np.linspace(0, 1, 200); p = np.array(noktalar, float); q = np.linspace(0, 1, len(p))
    xs, ys = np.interp(t, q, p[:, 0]), np.interp(t, q, p[:, 1])
    xs = cv2.GaussianBlur(xs.reshape(1, -1), (0, 0), 6).ravel(); ys = cv2.GaussianBlur(ys.reshape(1, -1), (0, 0), 6).ravel()
    for i, (x, y) in enumerate(zip(xs, ys)):
        b = kal * (.8 + .4 * math.sin(i * .13) ** 2)
        dr.ellipse([x * 12 - b, y * 12 - b, x * 12 + b, y * 12 + b], fill=255)
    for i in range(199):
        dr.line([(xs[i] * 12, ys[i] * 12), (xs[i + 1] * 12, ys[i + 1] * 12)], fill=255, width=int(kal * 1.7))
    k = k.filter(ImageFilter.GaussianBlur(1.6))
    z = np.asarray(k.filter(ImageFilter.GaussianBlur(4))).astype(np.float32) / 255 * 12
    c = _isik(z, .7, .35, renk, 30)
    return d.koy(Image.fromarray(np.dstack([np.clip(c, 0, 1) * 255, np.asarray(k) * .93]).astype(np.uint8)), 50, 50, golge=.4, yuks=4)


BAL, TAHIN, PEKMEZ, FISTIK = (.80, .46, .10), (.80, .66, .46), (.30, .12, .06), (.70, .45, .22)


# ---------- kahvaltı ----------
def gece_yulafi():
    d = Yemek('kase', tohum=3)
    yulaf(d)
    e = elma_dilim()
    for i in range(9):
        d.koy(e[0], 33 + i * 4.0, 41 + 3.2 * math.sin(i * .5), 215, 72 - i * 5, .5, yuks=7)
    d.sac(ceviz(), 16, boy=(84, 112), min_ara=.8, x=51, y=65, r=d.ic * .46, oy=.55)
    return d.benekle(TARCIN, 260, boy=(1.5, 3), r=d.ic * .8)


def fistikli_yulaf():
    d = Yemek('kase-gri', tohum=5)
    yulaf(d)
    m = muz_dilim()[0]
    for i in range(9):
        a = math.radians(170 + i * 25)
        d.koy(m, 50 + 19.5 * math.cos(a), 52 + 19.5 * math.sin(a), 176, i * 47, .5, yuks=7)
    d.sosla(FISTIK, .55, .95, r=125, y=56, tane=20)
    return d.benekle(TARCIN, 120, boy=(1.5, 3))


def protein_omlet():
    d = Yemek('siyah', tohum=7)
    omlet_yuzey(d, d.ic * 1.02)
    d.sac(mantar_dilim(), 13, boy=(130, 165), min_ara=.8, r=d.ic * .8, golge=.5, renk=dict(renk=(1.0, .84, .64), isik=.98), yuks=6)
    d.sac(lor(), 26, boy=(56, 92), min_ara=.8, r=d.ic * .82, golge=.5, yuks=6)
    d.benekle(DERE, 150, boy=(5, 11), uzun=2.4)
    return d.benekle(KARA, 90, boy=(1.5, 3.5))


def cokelekli_biber():
    d = Yemek('beyaz'); d.im = Image.fromarray(kaynak('biber-kizartmasi').copy()); d.rs = np.random.default_rng(4)
    d.sac(lor(), 34, boy=(56, 96), min_ara=.75, r=300, golge=.55, yuks=6)
    d.sac(domates_ceyrek(), 6, boy=(80, 100), min_ara=1.6, r=300, golge=.5, renk=dict(renk=(1, .88, .8)))
    return d.benekle(PUL, 110, r=320, boy=(2, 4.5))


def patatesli_yumurta():
    d = Yemek('tava', tohum=6)
    d.sac(patates(), 70, boy=(120, 175), min_ara=.58, r=d.ic * .88, golge=.55, yuks=8)
    d.sac(patates(), 24, boy=(120, 170), min_ara=.75, r=d.ic * .8, golge=.55, yuks=8)
    y = yumurta()
    d.koy(y, 38, 43, 330, 20, .5); d.koy(y, 62, 56, 335, 150, .5)
    d.benekle(YESIL, 110, boy=(5, 11))
    return d.benekle(KARA + PUL, 90, boy=(1.5, 3.5))


def firin_yumurta():
    d = Yemek('guvec', tohum=12)
    d.zemin('menemen', (50, 50, 20, 20), r=d.ic * .99, dalga=.006, olcek=1.1)
    d.sac(kirmizi_biber(), 12, boy=(100, 150), min_ara=.9, golge=.45)
    d.sac(ispanak_yaprak(), 16, boy=(90, 130), min_ara=.8, golge=.5, renk=dict(renk=(.85, .88, .75)))
    y = yumurta()
    for x, yy, a in ((50, 33, 10), (34, 58, 130), (65, 59, 250)):
        d.koy(y, x, yy, 285, a, .5)
    d.sac(mantar_dilim(), 5, boy=(90, 115), min_ara=1.5, golge=.5, renk=dict(renk=(1, .86, .68)))
    d.benekle(YESIL, 80, boy=(5, 10))
    return d.benekle(KARA + PUL, 90, boy=(1.5, 3.5))


def _dilim(d, x, y, boy, aci):
    return d.koy(ekmek(), x, y, boy, aci, .55, yuks=10)


def humuslu_tost():
    d = Yemek('ahsap', tohum=4)
    for x, a in ((33, 8), (66, -7)):
        _dilim(d, x, 50, 440, a)
        h = kaplama('humus', (30, 58, 9, 9), dalgali(600, 600, 142, 165, d.rs), renk=dict(renk=(1.05, .98, .84)), olcek=1.3)
        d.koy(h, x, 50, None, a, .4, yuks=5)
        d.sac(_y('coban-salata', (31, 72.3, 4.7, 4.7), (56.4, 77.3, 4.2, 4.4)), 4, boy=(100, 118), min_ara=.9, x=x, y=48, r=130, golge=.5)
        d.sac(serit('kirmizi-biber', (50, 60, 6, 8), None, 6, 3, 17, 120), 5, boy=(90, 120), min_ara=.6, x=x, y=54, r=120, golge=.5)
        r = parca('roka', ((40, 46), (46, 46), (51, 60), (52, 78), (46, 86), (40, 78), (38, 60)))
        d.koy(r, x + 1, 44, 190, a + 60, .5); d.koy(r, x - 2, 60, 185, a - 70, .5, ayna=True)
    return d.benekle(PUL, 50, boy=(2, 4))


def tahinli_muzlu():
    d = Yemek('mavi', tohum=4)
    for x, y, a in ((36, 45, 12), (64, 56, -10)):
        _dilim(d, x, y, 400, a)
        t = kaplama('fistik-ezmesi', (50, 62, 8, 9), dalgali(600, 600, 130, 150, d.rs), renk=dict(renk=(1.12, 1.18, 1.25), doy=.72, isik=1.1))
        d.koy(t, x, y, None, a, .4, yuks=5)
        m = muz_dilim()[0]
        for i in range(6):
            d.koy(m, x - 5.4 + 10.8 * (i % 2), y - 9 + 9 * (i // 2), 128, 60 * i, .5, yuks=6)
        damla(d, PEKMEZ, [(x - 11, y - 11), (x + 9, y - 6), (x - 9, y + 1), (x + 9, y + 6), (x - 7, y + 12)], 7)
    return d.benekle(SUSAM, 80, boy=(3, 5))


def peynirli_tost():
    """Aynı tost fotoğrafı; kenardaki jambon erimiş kaşar rengine çevrilir."""
    d = Yemek('gri')
    a = kaynak('tost-karisik').copy()
    h = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV).astype(np.int32)
    pembe = (((h[..., 0] > 168) | (h[..., 0] < 8)) & (h[..., 1] > 28) & (h[..., 1] < 175) & (h[..., 2] > 130)).astype(np.uint8)
    pembe = cv2.dilate(cv2.morphologyEx(pembe, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), np.ones((13, 13), np.uint8))
    m = cv2.GaussianBlur(pembe.astype(np.float32), (0, 0), 4)[..., None]
    g = a[..., :3].astype(np.float32) @ np.array([.3, .59, .11], np.float32)
    s = np.dstack([g * 1.16 + 26, g * .98 + 12, g * .52])
    a[..., :3] = np.clip(a[..., :3] * (1 - m) + s * m, 0, 255)
    a[..., 3] = np.where(a[..., 3] < 200, 0, a[..., 3])
    p = _kirp(a)
    return d.koy(p, 50, 50, 700, 0, .5, yuks=12).sac(domates_ceyrek(), 3, boy=(90, 100), x=24, y=50, r=60, min_ara=1).benekle(YESIL, 20, boy=(4, 8))


def pankek():
    d = Yemek('krem', tohum=9)
    b = parca('bazlama', ((14, 18), (50, 12), (82, 18), (86, 40), (90, 60), (86, 76), (50, 82), (18, 74), (12, 50)))
    d.koy(b, 50, 54, 610, 0, .6, renk=dict(renk=(1.04, .90, .68)), yuks=14)
    m = muz_dilim()[0]
    for x, y, q in ((38, 33, 10), (47, 30, 80), (56, 32, 150), (45, 38, 220), (54, 39, 300)):
        d.koy(m, x, y, 125, q, .5, yuks=6)
    c = cilek_dilim()
    d.koy(c[1], 62, 38, 120, 20, .5); d.koy(c[2], 34, 41, 115, -30, .5)
    return d


def krep_dilim():
    """Dört katlanmış krep, uçları ortada (fotoğraftaki bal kâsesi çıkar)."""
    d = Yemek('beyaz')
    d.im = Image.new('RGBA', (W, W), (255, 255, 255, 0))
    a, b = (arindir(parca('krep', q)) for q in (
        ((30, 25.5), (35, 28.5), (45, 38), (52.5, 45), (52.5, 50), (40, 51), (18, 51), (17.5, 44), (20, 34), (25, 27)),
        ((18.5, 51), (36, 52), (55, 54.5), (51, 64), (44, 88), (32, 82), (22, 68))))
    for p, x, y in ((a, 35.5, 38), (b, 37.2, 62)):
        for don in (0, 180):  # dört krep, uçları ortada
            k = Image.new('RGBA', (W, W), (0, 0, 0, 0))
            k.paste(p, (round(x * 12 - p.width / 2), round(y * 12 - p.height / 2)))
            d.koy(_kirp(np.asarray(k.rotate(don))), x if not don else 100 - x, y if not don else 100 - y, golge=0)
    return _kirp(np.asarray(d.im))


def lorlu_krep():
    d = Yemek('gri', tohum=4)
    d.koy(krep_dilim(), 50, 50, 690, 0, .6, yuks=12)
    d.sac(lor(), 16, boy=(60, 90), min_ara=.95, r=230, golge=.5, yuks=6)
    return d.benekle(DERE, 90, r=240, boy=(5, 10), uzun=2.4)


def zeytin_siyah():
    return _k('siyah-zeytin', (43, 44, 8, 6.6, 20), (61.4, 45.5, 5.4, 9, -25), (26.5, 45, 6, 4.6), (74, 53, 5.4, 8, 25), (35.6, 55, 6, 6.4))


def zeytin_yesil():
    return _k('yesil-zeytin', (39, 34.8, 6, 4.6), (52.7, 34.8, 5.6, 5), (64, 36.8, 5.8, 5), (37, 45, 5.2, 5.5), (46.2, 48, 5, 5.7), (37.9, 57.6, 4.8, 6), (46.2, 65.6, 5.2, 7.6), (54.5, 61.8, 4.3, 5))


def peynir_kup():
    return [ton(p, renk=(1.04, 1.01, .93), doy=.25, isik=1.16) for p in _k('beyaz-peynir', (33, 48.5, 6.6, 7.6), (53, 33, 5, 6), (55, 44, 5, 5), (40, 62, 5.5, 5.5), (54, 59, 4.6, 5), (70.5, 64.4, 4.3, 5), (65, 75, 5, 5), (35, 73.5, 5, 4.7), (47.7, 75, 5.6, 4.3))]


def ekmek_ucgen(d, x, y, boy, aci):
    return d.koy(kaplama('cavdar-ekmek', (50, 50, 18, 18), [(480, 480), (720, 480), (480, 720)], olcek=1), x, y, boy, aci, .55)


def zeytinli_tabak():
    d = Yemek('mavi', tohum=3)
    s = salatalik_halka()
    for i in range(8):
        a = math.radians(196 + i * 21)
        d.koy(s[i % 2], 50 + 23 * math.cos(a), 52 + 23 * math.sin(a), 150, -90 - math.degrees(a) + 14, .5)
    d.sac(zeytin_siyah(), 20, boy=(92, 112), min_ara=.70, x=39, y=58, r=135)
    d.sac(ceri_yarim(), 6, boy=(120, 134), min_ara=.9, x=66, y=56, r=112)
    d.sac(ceviz(), 12, boy=(92, 118), min_ara=.72, x=51, y=42, r=100)
    ekmek_ucgen(d, 55, 71, 225, 45)
    return d.benekle(YESIL + PUL, 60, boy=(3, 7))


def ton_ekmek():
    d = Yemek('gri', tohum=8)
    t = _k('ton-balikli-salata', (47, 46, 6, 5), (54, 42, 6, 5), (50, 54, 7, 5), (57, 51, 5, 5), (45, 54, 5, 5))
    for x, y, a in ((35, 45, 14), (65, 56, -9)):
        _dilim(d, x, y, 410, a)
        d.sac(_t('mevsim-salata-sossuz', (62, 30, 9, 8), (34, 40, 8, 8)), 5, boy=(150, 190), min_ara=.6, x=x, y=y, r=90, golge=.45)
        d.sac(ceri_yarim(), 4, boy=(110, 122), min_ara=.9, x=x, y=y, r=125)
        d.sac(t, 11, boy=(100, 145), min_ara=.5, x=x, y=y, r=100, golge=.5)
        d.benekle(YESIL, 22, x=x, y=y, r=120, boy=(4, 8))
    return d.benekle(KARA, 70, boy=(1.5, 3.5))


def sahur():
    d = Yemek('krem', tohum=2)
    t, _ = tabak('kase', 185)
    d.koy(_kirp(t), 64, 38, 370, 0, .5, yuks=12)
    yogurt(d, 146, 64, 38)
    d.benekle(PUL, 26, x=64, y=38, r=90, boy=(2, 4))
    y = yumurta_yarim()[0]
    for x, yy, a in ((29, 38, 12), (40, 50, 60), (27, 56, -20), (40, 66, 100)):
        d.koy(y, x, yy, 190, a, .55)
    h = _k('hurma', (50, 36, 9, 10), (35.6, 38, 6, 8), (62, 44.7, 11, 5, -25))
    d.sac(h, 7, boy=(135, 160), min_ara=.72, x=63, y=68, r=125, golge=.6, renk=dict(renk=(1.05, .95, .9)))
    return d.benekle(KARA, 30, x=33, y=52, r=170, boy=(1.5, 3))


def avokadolu_ekmek():
    d = Yemek('siyah', tohum=5)
    av = _k('avokadolu-salata', (39.4, 45.5, 4.2, 12, 8), (61, 39.7, 3.2, 11, -30), (50, 60.6, 3.6, 11, 45), (65.5, 57, 3.6, 12, 52))
    for i, (x, y, a) in enumerate(((35, 45, 10), (65, 56, -12))):
        _dilim(d, x, y, 410, a)
        for j in range(4):
            q = (0, 2, 3, 0)[j]
            p = av[q].rotate((0, 0, 45, 52)[q], Image.BICUBIC, expand=True)
            d.koy(_kirp(np.asarray(p)), x - 9.6 + j * 6.2, y, 250, a, .5, yuks=6)
        d.koy(yumurta_yarim()[0], x + 1, y - 4, 150, 30 + 90 * i, .55)
        d.koy(yumurta_yarim()[0], x + 1, y + 8, 140, 200 + 60 * i, .55)
    d.benekle(PUL, 90, boy=(2, 4.5)); return d.benekle(KARA, 60, boy=(1.5, 3.5))


def yumurtali_durum():
    d = Yemek('ahsap', tohum=6)
    d.koy(ton(parca('lavas', ((8, 12), (20, 10), (55, 40), (52, 75), (40, 88), (28, 80)), True), renk=(1, 1, 1)), 40, 51, 610, 20, .55, yuks=9)
    d.zemin('menemen', (50, 50, 18, 18), r=225, x=52, y=52, dalga=.05, olcek=.95, oy=.62, renk=dict(renk=(1.08, 1.0, .8)))
    d.sac(_k('omlet-sade', (62, 42, 5, 5), (68, 56, 5, 6), (64, 66, 5, 5)), 14, boy=(90, 130), min_ara=.6, x=52, y=52, r=190, oy=.55, golge=.45)
    d.benekle(YESIL, 70, x=52, y=52, r=190, boy=(5, 11))
    d.koy(parca('lavas', ((57, 14), (75, 20), (88, 40), (90, 65), (75, 85), (56, 90), (54, 60))), 66, 50, 640, -14, .6, yuks=12)
    return d


def klasik_kahvalti():
    d = Yemek('beyaz', tohum=9)
    y = yumurta_yarim()[0]
    d.koy(y, 35, 34, 205, -14, .55); d.koy(y, 48, 29, 200, 20, .55)
    d.sac(peynir_kup(), 11, boy=(112, 136), min_ara=.70, x=66, y=41, r=118)
    s = salatalik_halka()
    for i in range(7):
        d.koy(s[i % 2], 26 + i * 1.9, 46 + i * 4.6, 138, 60 + 5 * i, .5)
    d.sac(ceri_yarim(), 7, boy=(122, 134), min_ara=.82, x=50, y=72, r=105)
    d.sac(zeytin_yesil(), 12, boy=(90, 104), min_ara=.72, x=69, y=62, r=100)
    ekmek_ucgen(d, 49, 50, 250, 200)
    return d.benekle(PUL + YESIL, 40, boy=(2, 5))


def lorlu_tabak():
    d = Yemek('yesil', tohum=4)
    d.sac(lor(), 90, boy=(90, 140), min_ara=.42, x=42, y=44, r=175, golge=.4, yuks=6)
    d.sac(lor(), 30, boy=(90, 130), min_ara=.55, x=42, y=43, r=115, golge=.45, yuks=6)
    d.sac(domates_ceyrek(), 8, boy=(130, 150), min_ara=.78, x=68, y=44, r=115)
    s = salatalik_halka()
    for i in range(8):
        d.koy(s[i % 2], 27 + i * 5.0, 66 + 5 * math.sin(i / 7 * math.pi), 145, 90 + 6 * i, .5)
    ekmek_ucgen(d, 69, 62, 220, 60)
    d.benekle(DERE, 60, x=42, y=44, r=170, boy=(5, 10), uzun=2.4)
    return d.benekle(PUL, 40, x=42, y=44, r=160, boy=(2, 4))


def foto(ad, tohum=1):
    d = Yemek('beyaz', tohum=tohum)
    a = kaynak(ad).copy()
    a[..., 3] = np.where(a[..., 3] < 200, 0, a[..., 3])
    d.im = Image.fromarray(a)
    return d


def omlet_butun():
    return parca('omlet-peynirli', ((16, 40), (22, 26), (35, 14), (50, 10.8), (62, 11.5), (68, 16), (76, 19), (84, 29), (88.5, 45), (87, 58), (79, 69), (66, 79), (54, 82), (45, 78), (33, 71), (29, 66), (19, 55)))


def sebzeli_omlet():
    d = Yemek('beyaz', tohum=3)
    d.koy(omlet_butun(), 50, 50, 660, 0, .6, yuks=12)
    d.sac(mantar_sote(), 5, boy=(80, 104), min_ara=.9, x=59, y=55, r=130, golge=.5, yuks=6)
    return d.sac(ispanak_yaprak(), 7, boy=(76, 100), min_ara=.9, x=58, y=55, r=145, golge=.5, renk=dict(renk=(.95, 1, .85)))


# ---------- ana yemekler ----------
def fasulye():
    return _k('kuru-fasulye', (45.5, 40, 5.6, 5), (55, 35.6, 5, 4.6), (46, 49, 4, 6.4), (60, 54.5, 6, 4.6), (47, 66, 5.6, 4.6), (71, 39.4, 5, 4.4), (54.5, 45.5, 4.6, 6), (66, 44.7, 4, 5.6), (40, 64.4, 4, 6), (57, 66, 4, 4.6), (33.8, 53, 5, 3.2))


def kofte_uzun():
    return [ton(p, renk=(.86, .80, .82), doy=.8) for p in _k('icli-kofte', (43, 44, 11, 9), (69, 43, 13, 9.5), (35.6, 72, 9.5, 14), (53, 63, 9.5, 11.5))]


def makarna_sade():
    return _k('makarna-salcali', (33, 36, 3, 9), (38.6, 28, 2.4, 6), (49, 32, 3, 9, -12), (28, 45, 7, 2.6, -12), (75, 60, 3, 8, 30), (45.5, 75, 3, 8, -25), (56.8, 65, 2.8, 8, 8), (29, 63, 3, 8, 15), (62.5, 30, 2.6, 9, 5))


def limon_kivrik(d, x, y, boy=190, aci=0):
    return d.koy(limon()[0], x, y, boy, aci, .55)


def karniyarik():
    d = Yemek('guvec', tohum=3)
    salca(d, r=d.ic * .99)
    p = parca('patlican-cig', ((44, 38), (50, 36), (57, 38), (63, 52), (66, 68), (62, 80), (52, 85), (43, 80), (39, 68), (40, 50)))
    p = ton(p, renk=(.36, .24, .27), doy=1.1, isik=.95)
    for x, a in ((30, 7), (50, 0), (70, -7)):
        d.koy(p, x, 50, 600, a, .65, yuks=12)
        ic = kaplama('patlican-kizartmasi', (52, 63, 10, 2.6), dalgali(600, 600, 72, 215, d.rs, .03), renk=dict(renk=(.95, .85, .72)), olcek=1.6)
        d.koy(ic, x, 50.5, None, a, .35, yuks=5)
        k = kaplama('dana-kiyma', (46, 70, 9, 5.5), dalgali(600, 600, 60, 200, d.rs, .06), renk=dict(renk=(1.0, .80, .62)), olcek=1.0)
        d.koy(k, x, 50.5, None, a, .55, yuks=8)
        d.koy(ceri_yarim()[1], x, 42, 112, a, .5)
        d.koy(biber_halka()[1], x, 57, 140, a + 80, .5)
    d.sosla(SALCA, .10, .35)
    return d.benekle(YESIL, 80, boy=(4, 10))


def mantar_sote():
    return [ton(p, renk=(1.05, .93, .76), isik=1.0) for p in mantar_dilim()]


def tavuk_mantar():
    d = Yemek('krem', tohum=5)
    d.zemin('tavuk-sote', (50, 50, 17, 17), r=d.ic * 1.02, dalga=.03, olcek=1.3)
    d.sac(mantar_sote(), 13, boy=(96, 124), min_ara=1.05, r=d.ic * .86, golge=.55)
    d.sac(tavuk_sote(), 30, boy=(120, 185), min_ara=.55, r=d.ic * .84, golge=.5)
    d.sac(mantar_sote(), 5, boy=(96, 120), min_ara=1.6, r=d.ic * .66, golge=.55)
    d.sac(kirmizi_biber(), 7, boy=(85, 120), min_ara=1.2, r=d.ic * .8, golge=.5)
    return d.benekle(YESIL, 90, boy=(4, 10))


def dana_mantar():
    d = foto('et-sote', 4)
    d.sac(mantar_sote(), 9, boy=(88, 112), min_ara=1.25, r=265, golge=.55)
    return d.benekle(YESIL, 60, r=270, boy=(4, 9))


def tavuklu_bulgur():
    d = Yemek('kase', tohum=6)
    bulgur_pilav(d, renk=(1.22, 1.12, .82), doy=.72)
    d.sac(tavuk_sote(), 30, boy=(125, 185), min_ara=.55, r=d.ic * .66, golge=.6, renk=dict(renk=(1.02, .95, .85)))
    return d.benekle(YESIL, 130, boy=(4, 10))


def bulgur_sade():
    d = Yemek('mavi', tohum=8)
    bulgur_pilav(d, r=d.ic * 1.08, renk=(1.30, 1.16, .74), doy=.78, isik=1.12)
    d.sac(domates_ceyrek(), 13, boy=(54, 74), min_ara=1.4, golge=.45, renk=dict(renk=(1, .86, .78)))
    return d.benekle(YESIL, 60, boy=(4, 9))


def firin_somon():
    d = Yemek('siyah', tohum=7)
    d.sac(brokoli(), 17, boy=(145, 190), min_ara=.66, x=56, y=38, r=185, golge=.5, renk=dict(renk=(1.05, 1.25, 1.0), isik=1.12))
    p = parca('somon-izgara', ((16, 62), (26.5, 35.6), (40, 39.4), (52, 45), (68, 54.5), (67.4, 78), (52, 75), (38, 72.7), (26, 68)))
    d.koy(p, 45, 60, 560, 10, .6, yuks=13)
    limon_kivrik(d, 73, 58, 190, -60)
    return d.benekle(DERE, 70, boy=(4, 8), uzun=2.2)


def somonlu_bulgur():
    d = Yemek('kase-gri', tohum=9)
    bulgur_pilav(d, renk=(1.28, 1.22, .86), doy=.5, isik=1.15)
    s = salatalik_halka()
    for i in range(8):
        a = math.radians(150 + i * 17)
        d.koy(s[i % 2], 50 + 24 * math.cos(a), 50 + 24 * math.sin(a), 140, -90 - math.degrees(a) + 12, .5)
    d.sac(ispanak_yaprak(), 9, boy=(110, 150), min_ara=.7, x=67, y=36, r=95, golge=.5)
    d.sac(ceri_yarim(), 6, boy=(108, 120), min_ara=.85, x=70, y=54, r=75)
    p = parca('somon-izgara', ((40, 41), (52, 45), (68, 54.5), (67.4, 78), (52, 75), (40, 72)))
    d.koy(p, 45, 60, 400, -12, .6, yuks=12)
    d.benekle(SUSAM, 60, boy=(3, 5))
    return d.benekle(DERE, 90, boy=(4, 9), uzun=2.4)


def sebzeli_makarna():
    d = foto('makarna-salcali', 5)
    d.sac(kabak_dilim(), 7, boy=(120, 140), min_ara=.95, r=250, golge=.55)
    d.sac(kirmizi_biber(), 8, boy=(95, 135), min_ara=.95, r=255, golge=.5)
    return d.sac(mantar_sote(), 4, boy=(90, 108), min_ara=1.3, r=240, golge=.5)


def ispanakli_makarna():
    d = Yemek('mavi', tohum=4)
    a = kaynak('makarna-salcali')
    k = parca('makarna-salcali', elips(51.5, 52, 30, 31, 0, 60), True)
    k = ton(k, renk=(1.38, 1.30, .98), doy=.30, isik=1.16)
    d.koy(k, 50, 50, 690, 65, .55, yuks=12)
    d.sac(ispanak_yaprak(), 26, boy=(95, 140), min_ara=.85, r=d.ic * .84, golge=.5, renk=dict(renk=(.9, .95, .8)))
    d.sac(lor(), 26, boy=(70, 105), min_ara=.85, r=d.ic * .74, golge=.5)
    return d.benekle(KARA + PUL, 90, boy=(1.5, 3.5))


def tonlu_fasulye():
    d = Yemek('mavi', tohum=8)
    f = [ton(p, renk=(1.10, 1.06, .98), doy=.55, isik=1.1) for p in fasulye()]
    d.sac(f, 120, boy=(84, 108), min_ara=.62, r=d.ic * .92, golge=.5, yuks=6)
    d.sac(f, 60, boy=(84, 108), min_ara=.75, r=d.ic * .75, golge=.5, yuks=6)
    d.sac(domates_ceyrek(), 9, boy=(88, 108), min_ara=1.4, r=d.ic * .82, golge=.5)
    t = _k('ton-balikli-salata', (47, 46, 6, 5), (54, 42, 6, 5), (50, 54, 7, 5), (57, 51, 5, 5), (45, 54, 5, 5))
    d.sac(t, 15, boy=(110, 165), min_ara=.5, r=d.ic * .42, golge=.5)
    d.sac(serit('sogan', (32, 55, 5, 6), dict(renk=(1.25, 1.1, 1.05), doy=.35, isik=1.25), 6, 4, 11, 110), 10, boy=(80, 110), min_ara=1, r=d.ic * .8, golge=.45)
    return d.benekle(YESIL, 170, boy=(5, 12))


def piyaz_kume():
    return arindir(parca('piyaz', ((20, 45), (22, 26), (32, 18.5), (40, 13.5), (56, 12), (69, 17), (76, 27), (81, 45), (79, 58), (74, 69), (56, 73), (38, 70), (23, 62))))


def yumurtali_piyaz():
    d = Yemek('yesil', tohum=6)
    d.koy(piyaz_kume(), 50, 50, 670, 0, .6, yuks=12, renk=dict(renk=(1.12, 1.06, .95), isik=1.06))
    y = yumurta_yarim()[0]
    for x, yy, a in ((36, 37, 15), (64, 37, -30), (36, 63, 70), (64, 63, 120)):
        d.koy(y, x, yy, 160, a, .55)
    d.sac(domates_ceyrek(), 6, boy=(85, 105), min_ara=1.4, r=135, golge=.5)
    d.sac(zeytin_siyah(), 4, boy=(66, 78), min_ara=1.5, r=120, golge=.5)
    return d.benekle(PUL, 90, r=240, boy=(2, 5))


def pizza_butun():
    return arindir(parca('pizza-margarita', elips(49.7, 48.4, 38.6, 36.2), True))


def lavas_pizza():
    d = Yemek('ahsap', tohum=7)
    d.koy(pizza_butun(), 50, 50, 790, 0, .6, yuks=12)
    d.sac(mantar_sote(), 8, boy=(74, 92), min_ara=1.2, r=240, golge=.45)
    d.sac(biber_halka(), 9, boy=(74, 94), min_ara=1.1, r=245, golge=.45)
    return d.sac(zeytin_siyah(), 9, boy=(50, 60), min_ara=1.3, r=240, golge=.45)


def hindi_sote():
    d = Yemek('tava', tohum=9)
    salca(d, r=d.ic * .80, renk=(.95, .78, .62))
    h = [ton(p, renk=(1.10, .96, .78)) for p in tavuk_et()]
    d.sac(h, 44, boy=(120, 175), min_ara=.5, r=d.ic * .84, golge=.55)
    d.sac(kirmizi_biber(), 13, boy=(110, 165), min_ara=.85, r=d.ic * .82, golge=.5)
    d.sac(biber_halka(), 13, boy=(92, 128), min_ara=.95, r=d.ic * .82, golge=.5)
    d.sac(h, 12, boy=(115, 160), min_ara=.9, r=d.ic * .7, golge=.55)
    d.sosla((.60, .26, .08), .16, .35)
    return d.benekle(KARA + YESIL, 150, boy=(2, 6))


def yogurtlu_tavuk():
    d = Yemek('yesil', tohum=6)
    d.sac(karnabahar(), 22, boy=(150, 205), min_ara=.55, x=62, y=46, r=215, golge=.55, renk=dict(renk=(1.04, .95, .85)))
    p = parca('tavuk-but-izgara', ((37, 48), (38, 44), (44, 40), (56, 40), (60, 45), (59, 68), (52, 71), (43, 70), (38, 62), (33, 55)))
    d.koy(p, 38, 52, 385, 10, .6, yuks=12)
    q = parca('tavuk-but-izgara', ((21, 40), (26, 37), (36, 40), (39, 44), (35, 48), (33, 54), (26, 52)))
    d.koy(q, 52, 71, 250, 30, .55, yuks=10)
    t, _ = tabak('kase', 120)
    d.koy(_kirp(t), 72, 68, 240, 0, .5, yuks=10)
    yogurt(d, 92, 72, 68)
    d.benekle(PUL, 24, x=72, y=68, r=60, boy=(2, 4))
    return d.benekle(YESIL, 90, boy=(5, 11))


def kiymali_patates():
    d = Yemek('kase-krem', tohum=3)
    salca(d)
    d.sac(patates_kup(), 34, boy=(130, 175), min_ara=.60, r=d.ic * .86, golge=.55, renk=dict(renk=(1.05, .92, .72)), yuks=9)
    k = kiyma_topak(d)
    d.sac(k, 22, boy=(110, 160), min_ara=.75, r=d.ic * .84, golge=.5, yuks=6)
    d.sosla(SALCA, .26, .45)
    d.sac(patates_kup(), 9, boy=(120, 155), min_ara=1.2, r=d.ic * .7, golge=.55, renk=dict(renk=(1.08, .95, .75)), yuks=9)
    return d.benekle(YESIL, 130, boy=(5, 11))


def slaw():
    return (70.5, 61, 9.5, 11)


def kapuska():
    """Kapuska: domatesli suda çökmüş lahana ve kıyma."""
    d = Yemek('kase-gri', tohum=5)
    salca(d, renk=(1.0, .80, .62))
    d.zemin('tavuk-kanat', (66, 62, 6, 8), renk=dict(renk=(1.16, .76, .42), doy=.42, isik=.86, gama=1.25), r=d.ic * .93, dalga=.035, olcek=1.45)
    d.sosla((.62, .18, .05), .30, .42, tane=30)
    d.sac(kiyma_topak(d), 24, boy=(95, 150), min_ara=.9, r=d.ic * .80, golge=.5, yuks=6)
    d.benekle(PUL, 130, boy=(2, 5))
    return d.benekle(YESIL, 60, boy=(4, 9))


def izmir_kofte():
    d = Yemek('guvec', tohum=11)
    salca(d, r=d.ic * .99, renk=(1.0, .80, .70))
    kf, pt = kofte_uzun(), patates()
    for i in range(7):
        a = math.radians(i * 51.4)
        d.koy(ton(pt[(3, 0, 4, 9, 10, 11, 3)[i]], renk=(1.0, .82, .6)), 50 + 21 * math.cos(a + .45), 50 + 21 * math.sin(a + .45), 215, -math.degrees(a) + 40, .55, yuks=10)
        d.koy(kf[i % 4], 50 + 19.5 * math.cos(a), 50 + 19.5 * math.sin(a), 235, (0, 10, 80, 60)[i % 4] - math.degrees(a), .6, yuks=12)
    d.koy(kf[1], 47, 47, 235, 30, .6, yuks=12); d.koy(kf[0], 56, 55, 225, 100, .6, yuks=12)
    d.sac(domates_ceyrek(), 6, boy=(90, 110), min_ara=1.6, r=d.ic * .8, golge=.5, renk=dict(renk=(1, .85, .78)))
    d.sac(biber_halka(), 6, boy=(90, 115), min_ara=1.5, r=d.ic * .8, golge=.5)
    d.sosla(SALCA, .22, .5)
    return d.benekle(YESIL, 70, boy=(5, 11))


def tantuni():
    d = Yemek('gri', tohum=7)
    alt = parca('lavas', ((8, 12), (20, 10), (55, 40), (52, 75), (40, 88), (28, 80)), True)
    ust = parca('lavas', ((57, 14), (75, 20), (88, 40), (90, 65), (75, 85), (56, 90), (54, 60)))
    e = [ton(p, renk=(1.35, 1.0, .74), isik=1.14) for p in et()]
    sg = serit('sogan', (32, 55, 5, 6), dict(renk=(1.25, 1.12, 1.08), doy=.3, isik=1.3), 6, 4, 12, 110)
    d.koy(alt, 40, 53, 600, 152, .55, yuks=9, ayna=True)
    d.sac(e, 30, boy=(85, 130), min_ara=.45, x=51, y=49, r=235, oy=.62, golge=.5, yuks=6)
    d.sosla((.66, .20, .08), .25, .35, x=51, y=49, r=190)
    d.sac(domates_ceyrek(), 9, boy=(70, 90), min_ara=1.0, x=49, y=48, r=205, oy=.6, golge=.5)
    d.sac(sg, 12, boy=(80, 115), min_ara=.8, x=49, y=48, r=205, oy=.6, golge=.45)
    d.benekle(YESIL, 90, x=49, y=48, r=200, boy=(5, 11))
    d.koy(ust, 64, 47, 620, 8, .6, yuks=12)
    limon_kivrik(d, 62, 78, 160, 10)
    return d


def mezgit():
    d = Yemek('gri', tohum=5)
    d.sac(patates(), 22, boy=(130, 180), min_ara=.62, x=62, y=42, r=205, golge=.55, renk=dict(renk=(1.05, 1, .9)))
    p = parca('levrek-izgara', ((26, 22), (30, 21), (38, 29), (48, 38), (56, 48), (62, 60), (72, 72), (76, 79), (68, 82), (58, 75), (46, 64), (38, 54), (31, 44), (28, 33)))
    p = ton(p, renk=(1.12, 1.06, .96), isik=1.06)
    d.koy(p, 42, 57, 590, 2, .6, yuks=12)
    limon_kivrik(d, 74, 63, 185, -40)
    return d.benekle(YESIL, 90, boy=(5, 11))


def mercimekli_bulgur():
    d = Yemek('yesil', tohum=7)
    bulgur_pilav(d, r=d.ic * 1.06, renk=(1.28, 1.18, .80), doy=.6, isik=1.12)
    k = [kaplama('mercimek-haslanmis', (49, 53, 9, 9), dalgali(600, 600, 78, 56, d.rs, .18), renk=dict(renk=(1.25, 1.2, 1.05), isik=1.15), olcek=.95) for _ in range(6)]
    d.sac(k, 24, boy=(95, 165), min_ara=.72, r=d.ic * .92, golge=.35, yuks=5)
    d.sac(havuc_kup(), 28, boy=(34, 46), min_ara=1.3, golge=.45, yuks=5)
    d.sac(biber_halka(), 10, boy=(62, 84), min_ara=1.4, golge=.45)
    return d.benekle(YESIL, 120, boy=(4, 9))


def havuc_kup():
    return [kaplama('sigara-boregi', (68, 27, 5, 4), [(560, 562), (640, 556), (644, 638), (562, 644)], renk=dict(renk=(1.05, .78, .5)), olcek=1.6)]


def ispanakli_mercimek():
    d = Yemek('kase-siyah', tohum=6)
    d.zemin('mercimek-corbasi', (50, 38, 9, 7), renk=dict(renk=(1.22, .92, .44), doy=1.25, isik=1.05), r=d.ic * .98, dalga=.005, olcek=1.6)
    k = _y('kirmizi-mercimek-cig', (40, 45, 1.5, 1.3), (50, 42, 1.5, 1.3), (58, 48, 1.5, 1.3), (46, 50, 1.5, 1.3), (64, 44, 1.5, 1.3))
    d.sac(k, 420, boy=(20, 28), min_ara=.95, golge=.3, renk=dict(renk=(1.06, 1.0, .75)), yuks=3, saydam=.85)
    d.sosla((.86, .56, .14), .35, .4, tane=26)
    d.sac(ispanak_yaprak(), 17, boy=(100, 150), min_ara=.8, r=d.ic * .8, golge=.45, renk=dict(renk=(.88, .92, .72)))
    d.sac(domates_ceyrek(), 8, boy=(78, 98), min_ara=1.4, r=d.ic * .75, golge=.5, renk=dict(renk=(1, .86, .78)))
    d.sosla((.86, .56, .14), .14, .5, tane=22)
    d.benekle(PUL, 130, boy=(2, 5))
    return d


def karides_guvec():
    d = Yemek('guvec', tohum=4)
    salca(d, r=d.ic * .99)
    d.sac(mantar_dilim(), 14, boy=(110, 140), min_ara=.85, r=d.ic * .85, golge=.5, renk=dict(renk=(1.0, .80, .60)))
    d.sac(biber_halka(), 10, boy=(90, 115), min_ara=1.1, r=d.ic * .85, golge=.5)
    d.sosla(SALCA, .25, .5)
    d.sac(karides(), 21, boy=(150, 185), min_ara=.72, r=d.ic * .82, golge=.6, yuks=10, renk=dict(renk=(1.06, .84, .72), doy=1.25))
    d.sosla((.96, .86, .62), .10, .6, tane=16)
    d.sosla(SALCA, .10, .35)
    return d.benekle(YESIL, 100, boy=(5, 11))


def mevsim_sebze():
    d = Yemek('tepsi', tohum=5)
    kr = dict(renk=(1.05, .95, .84))
    d.sac(patates(), 14, boy=(120, 160), min_ara=.7, r=d.ic * .86, golge=.55)
    d.sac(karnabahar(), 16, boy=(135, 180), min_ara=.7, r=d.ic * .86, golge=.55, renk=kr)
    d.sac(havuc_cubuk(), 12, boy=(190, 250), min_ara=.55, r=d.ic * .80, golge=.55)
    d.sac(kabak_dilim(), 11, boy=(125, 145), min_ara=.85, r=d.ic * .82, golge=.55)
    d.sac(brokoli(), 10, boy=(125, 165), min_ara=.95, r=d.ic * .82, golge=.55, renk=dict(renk=(1.05, 1.2, 1.0), isik=1.1))
    d.sac(kirmizi_biber(), 9, boy=(120, 175), min_ara=.9, r=d.ic * .78, golge=.55)
    return d.benekle(YESIL + KARA, 170, boy=(2, 7))


def corba_kasesi(r=452):
    """Tabak altlığındaki çorba kâsesi: yalnız kâse, ortada."""
    d = Yemek('beyaz', r=r)
    d.im = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    return d.koy(kesit('sebze-corbasi', 46.9, 38.6, 20.6, 20.1, r, 0, kenar=0), 50, 50, golge=0)


def tavuklu_corba():
    d = corba_kasesi()
    return d.sac(tavuk_et(), 9, boy=(105, 150), min_ara=.85, r=290, golge=.5, yuks=7).benekle(YESIL, 30, r=310, boy=(5, 10))


# ---------- salata, yoğurtlu, tatlı ----------
def tabule():
    d = Yemek('kase', tohum=6)
    bulgur_pilav(d, renk=(1.28, 1.20, .84), doy=.5, isik=1.15)
    d.benekle(YESIL + [(92, 140, 50)], 2300, r=d.ic * .93, boy=(6, 14))
    d.sac(domates_ceyrek(), 60, boy=(36, 54), min_ara=1.15, golge=.45, yuks=5)
    d.benekle(YESIL, 500, r=d.ic * .9, boy=(6, 13))
    return d.koy(limon()[0], 68, 33, 185, 25, .55)


def lahana_salata():
    d = Yemek('kase-krem', tohum=4)
    d.zemin('tavuk-kanat', (66, 62, 6, 8), renk=dict(renk=(1.06, 1.06, .92), doy=.9, isik=1.08), r=d.ic * .95, dalga=.035, olcek=1.7)
    d.sac(havuc_rende(3, 130), 50, boy=(75, 125), min_ara=.75, r=d.ic * .84, golge=.4, yuks=4)
    d.benekle(YESIL, 120, boy=(5, 11))
    return d.koy(limon()[0], 67, 67, 180, -30, .55)


def yogurtlu_havuc():
    d = Yemek('kase-mavi', tohum=4)
    d.zemin('sigara-boregi', (68, 27.5, 7, 6), renk=dict(renk=(1.10, .84, .60)), r=d.ic * .96, dalga=.02, olcek=1.35)
    d.sosla((.965, .945, .90), .72, .86, tane=22)
    d.sac(havuc_rende(6, 110), 60, boy=(60, 105), min_ara=.75, r=d.ic * .84, golge=.35, yuks=3, renk=dict(renk=(1.1, 1.0, .95)))
    d.sosla((.97, .955, .92), .30, .85, tane=16)
    d.benekle(DERE, 130, boy=(5, 10), uzun=2.4)
    return d


def cacik():
    d = Yemek('kase', tohum=5)
    yogurt(d, renk=(.95, .96, .92))
    s = [kaplama('ton-balikli-salata', (47, 22, 3, 5), [(565, 565), (640, 560), (642, 640), (560, 636)], renk=dict(renk=(1.0, 1.05, .9)), olcek=1.6)]
    d.sac(s, 95, boy=(34, 50), min_ara=1.05, r=d.ic * .88, golge=.35, yuks=4)
    d.benekle(DERE, 230, boy=(4, 9), uzun=2.6)
    n = _t('haydari', (60, 42, 11, 8, -8), (31, 57, 7, 9, 20))
    d.koy(n[0], 53, 49, 190, 0, .5); d.koy(n[1], 45, 54, 160, -20, .5)
    return d.benekle(PUL, 60, r=d.ic * .6, boy=(2, 4))


def lorlu_ezme():
    d = Yemek('ahsap', tohum=5)
    s = salatalik_halka()
    for i in range(16):
        a = math.radians(i * 22.5)
        d.koy(s[i % 2], 50 + 28.5 * math.cos(a), 50 + 28.5 * math.sin(a), 158, -math.degrees(a), .5)
    t, ic = tabak('kase', 285)
    d.koy(_kirp(t), 50, 50, 570, 0, .55, yuks=14)
    yogurt(d, ic * .97, renk=(.96, .955, .90))
    d.sac(lor(), 50, boy=(90, 130), min_ara=.45, r=ic * .74, golge=.3, yuks=4, renk=dict(renk=(1.02, 1.02, .94)))
    return d.benekle(DERE, 260, r=ic * .85, boy=(5, 11), uzun=2.6)


def elmali_yogurt():
    d = Yemek('kase-gri', tohum=6)
    yogurt(d, tohum=3)
    e = elma_dilim()
    for i in range(6):
        d.koy(e[0], 34 + i * 4.4, 36 + 2.5 * math.cos(i), 200, 60 - i * 12, .5, yuks=7)
    d.sac(ceviz(), 17, boy=(90, 120), min_ara=.75, x=54, y=61, r=165, oy=.7)
    return d.benekle(TARCIN, 420, r=d.ic * .7, boy=(1.5, 3.5))


def balli_yogurt():
    d = Yemek('kase-mavi', tohum=9)
    yogurt(d, tohum=2)
    d.sac(ceviz(), 19, boy=(100, 135), min_ara=.70, x=50, y=48, r=165, golge=.5)
    gezdir(d, BAL, 250, .16)
    return d


def cilekli_chia():
    d = Yemek('kase', tohum=9)
    yogurt(d, renk=(.95, .90, .88), tohum=5)
    r = np.random.default_rng(2)
    d.benekle([(62, 58, 60), (96, 90, 90)], 900, r=d.ic * .9, boy=(3, 5), uzun=1.2)
    c = cilek_dilim()
    d.sac([c[1], c[2], c[3], c[4]], 17, boy=(120, 165), min_ara=.68, x=50, y=50, r=175, golge=.5)
    return d


def firin_elma():
    n = 460
    y, x = np.mgrid[0:n, 0:n].astype(np.float32) - n / 2
    t = np.arctan2(y, x)
    d0 = np.hypot(x, y) / (n * .46 * (1 + .025 * np.sin(2 * t + 1) + .02 * np.sin(5 * t)))
    g = cv2.GaussianBlur(np.random.default_rng(8).normal(0, 1, (n, n)).astype(np.float32), (0, 0), 9); g /= g.std()
    et_ = np.array([.90, .70, .38])[None, None] * (1 - .13 * np.clip(g, 0, 2) * .6 - .22 * np.clip((d0 - .55) / .4, 0, 1))[..., None]
    kb = np.array([.60, .13, .09])[None, None] * (1 - .35 * np.clip((x + y) / n, -.4, .6))[..., None]
    m = np.clip((d0 - .90) / .02, 0, 1)[..., None]
    c = et_ * (1 - m) + kb * m
    c *= (1 - .55 * np.clip(1 - np.hypot(x, y) / (n * .15), 0, 1) ** .5)[..., None]
    p = _kirp(np.dstack([np.clip(c, 0, 1) * 255, np.clip((1 - d0) * n * .46 / 1.8, 0, 1) * 255]).astype(np.uint8))
    d = Yemek('kase-krem', tohum=3)
    surup(d, (.66, .36, .12), d.ic * .95)
    for xx, yy, a in ((37, 38, 0), (64, 40, 120), (49, 64, 220)):
        d.koy(p, xx, yy, 300, a, .6, yuks=13)
        d.sac(ceviz(), 6, boy=(70, 95), min_ara=.55, x=xx, y=yy, r=52, golge=.5)
    return d.benekle(TARCIN, 650, r=d.ic * .85, boy=(1.5, 3.5))


def kabak_tatlisi():
    d = Yemek('beyaz', tohum=4)
    surup(d, (.86, .46, .10), d.ic * .97)

    def dil():
        ds = [(600 + 190 * math.cos(u), 640 - 150 * math.sin(u)) for u in np.linspace(.12, math.pi - .12, 26)]
        ic_ = [(600 + 150 * math.cos(u), 668 - 62 * math.sin(u)) for u in np.linspace(math.pi - .2, .2, 26)]
        return kaplama('papaya', (24, 48, 4, 9), ds + ic_, renk=dict(renk=(1.0, .74, .42), doy=1.15), olcek=2.6)
    for x, y, a in ((37, 33, 24), (58, 32, -18), (36, 48, 12), (58, 47, -8), (40, 62, 18), (62, 62, -16), (50, 73, 4)):
        d.koy(dil(), x, y, 330, a, .6, yuks=13)
    d.sosla(TAHIN, .10, .9, r=d.ic * .7, tane=13)
    return d.sac(ceviz(), 15, boy=(72, 100), min_ara=1.0, r=d.ic * .72, golge=.5)


def humus_havuc():
    d = Yemek('kase-krem', tohum=3)
    d.koy(kesit('humus', 47.5, 50.5, 28.5, 28.5, d.ic * .99, .012, 3), 50, 50, golge=.4, yuks=6)
    a = ton(kaplama('papaya', (24, 48, 4, 9), [(400, 580), (780, 574), (796, 600), (780, 626), (402, 622)], renk=dict(renk=(1.0, .80, .52), doy=1.08), olcek=1.4))
    for i in range(6):
        d.koy(a, 63 + .9 * i, 69 - 3.4 * i, 290, 38 - 5 * i, .55, yuks=9)
    return d


def sogus():
    d = Yemek('beyaz', tohum=5)
    s = salatalik_halka()
    for i in range(13):
        a = math.radians(i * 27.7)
        d.koy(s[i % 2], 50 + 20 * math.cos(a), 50 + 20 * math.sin(a), 168, -math.degrees(a) + 8, .5)
    d.sac(domates_ceyrek(), 11, boy=(140, 165), min_ara=.70, r=150, golge=.55)
    d.benekle(KARA, 60, boy=(1.5, 3)); return d.benekle(YESIL, 50, boy=(5, 11))


def yumurta_hiyar():
    d = Yemek('gri', tohum=5)
    y = yumurta_yarim()[0]
    for x, yy, a in ((35, 38, 15), (48, 33, -10), (34, 55, 60), (47, 50, 100)):
        d.koy(y, x, yy, 210, a, .55)
    s = salatalik_halka()
    for i in range(9):
        a = math.radians(-38 + i * 18)
        d.koy(s[i % 2], 47 + 22 * math.cos(a), 50 + 22 * math.sin(a), 160, -math.degrees(a) + 10, .5)
    d.benekle(PUL, 70, boy=(2, 4)); return d.benekle(KARA, 60, boy=(1.5, 3))


def semizotu():
    """Yoğurtlu semizotu: küçük etli yapraklar (ıspanak yaprağı dokusundan kesilir)."""
    d = Yemek('kase-gri', tohum=12)
    yogurt(d, tohum=7)
    y = []
    for i in range(8):
        a, b = d.rs.uniform(26, 36), d.rs.uniform(44, 62)
        y.append(kaplama('avokadolu-salata', (33 + (i % 3) - 1, 70 + (i % 2), 4, 3), [(600 + a * math.cos(u) * (1 - .25 * math.sin(u)), 600 + b * math.sin(u)) for u in np.linspace(0, 6.28, 26)], renk=dict(renk=(1.12, 1.02, .82), doy=.62, isik=1.18), olcek=.9))
    d.sac(y, 200, boy=(58, 88), min_ara=.50, r=d.ic * .86, golge=.45, yuks=5)
    d.sosla((.97, .96, .93), .34, .9, tane=20)
    d.sac(y, 90, boy=(58, 86), min_ara=.80, r=d.ic * .80, golge=.5, yuks=6)
    d.sosla((.97, .96, .93), .10, .9, tane=12)
    return d.benekle(PUL, 110, boy=(2, 5))


def kinoa_tabagi(r=452):
    d = Yemek('beyaz', r=r, tohum=6)
    d.im = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    return d.koy(kesit('kinoa-salatasi', 51, 49.6, 36.7, 36.9, r, 0, kenar=0), 50, 50, golge=0)


def nohutlu_kinoa():
    d = kinoa_tabagi()
    d.sac(nohut(), 34, boy=(52, 60), min_ara=1.35, r=270, golge=.55, renk=dict(renk=(1.02, .92, .76)))
    d.sac(domates_ceyrek(), 7, boy=(70, 90), min_ara=1.5, r=250, golge=.5)
    return d.benekle(YESIL, 90, r=270, boy=(5, 11))


KAHVALTI = {
    'gece-yulafi-elma': gece_yulafi, 'fistikli-muzlu-yulaf': fistikli_yulaf, 'protein-omlet': protein_omlet, 'cokelekli-biber': cokelekli_biber,
    'patatesli-yumurta-hafif': patatesli_yumurta, 'firin-sebzeli-yumurta': firin_yumurta, 'humuslu-tost': humuslu_tost, 'tahinli-muzlu-ekmek': tahinli_muzlu,
    'peynirli-tost': peynirli_tost, 'muzlu-yulaf-pankek': pankek, 'lorlu-yulaf-krep': lorlu_krep, 'zeytinli-vegan-tabak': zeytinli_tabak, 'ton-sandvic': ton_ekmek,
    'sahur-tabagi': sahur, 'avokadolu-yumurta': avokadolu_ekmek, 'yumurtali-durum': yumurtali_durum, 'klasik-hafif': klasik_kahvalti, 'lorlu-tabak': lorlu_tabak,
}
ANA = {
    'firin-karniyarik': karniyarik, 'tavuk-sote': tavuk_mantar, 'mantarli-et-sote': dana_mantar, 'tavuklu-bulgur': tavuklu_bulgur, 'bulgur-pilavi': bulgur_sade,
    'firin-somon': firin_somon, 'somonlu-bulgur': somonlu_bulgur, 'sebzeli-makarna-tb': sebzeli_makarna, 'lorlu-ispanakli-makarna': ispanakli_makarna,
    'tonlu-piyaz': tonlu_fasulye, 'yumurtali-piyaz': yumurtali_piyaz, 'lavas-pizza': lavas_pizza, 'hindi-sote': hindi_sote, 'yogurtlu-baharatli-tavuk': yogurtlu_tavuk,
    'kiymali-patates-hafif': kiymali_patates, 'kiymali-kapuska': kapuska, 'izmir-kofte-firin': izmir_kofte, 'ev-tantunisi': tantuni, 'mezgit-patates': mezgit,
    'mercimekli-bulgur-pilavi': mercimekli_bulgur, 'baharatli-mercimek': ispanakli_mercimek, 'karides-guvec-hafif': karides_guvec, 'firin-mevsim-sebze': mevsim_sebze,
    'tavuklu-sebze-corbasi': tavuklu_corba,
}
HAFIF = {
    'tabule-ev': tabule, 'lahana-salatasi-limonlu': lahana_salata, 'yogurtlu-havuc': yogurtlu_havuc, 'cacik': cacik, 'semizotu': semizotu, 'lorlu-dip': lorlu_ezme, 'elmali-yogurt': elmali_yogurt,
    'suzme-cevizli': balli_yogurt, 'cilekli-chia': cilekli_chia, 'firin-elma': firin_elma, 'kabak-tatlisi-az-sekerli': kabak_tatlisi, 'humus-havuc': humus_havuc,
    'yan-sogus': sogus, 'yumurta-salatalik': yumurta_hiyar,
}
YEMEKLER = {
    'etli-nohut-hafif': etli_nohut, 'firin-nohut-cerez': firin_nohut, 'karnabahar-nohut': karnabahar_nohut, 'nohutlu-ispanak': nohutlu_ispanak,
    'nohutlu-patlican': nohutlu_patlican, 'nohutlu-kuskus': nohutlu_kuskus, 'tavuklu-nohutlu-pilav-ev': pilav_nohut, 'ton-salata': ton_nohut, 'kinoa-nohut-salata': nohutlu_kinoa, 'sebzeli-omlet': sebzeli_omlet, **KAHVALTI, **ANA, **HAFIF,
}
