#!/usr/bin/env python3
"""Tabağı yamuk, kesik ya da ortalanmamış yemek fotoğrafları (22 Aralık, kullanıcı: "enginar resmi ortalanmamış, yamuk tabak").

Yemek fotoğrafın kendisidir; yalnız eğik çekilmiş kap düzleştirilir ya da yemek ortalanıp düz bir tabağa alınır. Her görselde tek
fotoğraf kullanılır, lisansı ve künyesi aynı kalır; değişiklik docs/gorsel/KAYNAKLAR.md "Tabağı yenilenen fotoğraflar"da yazılıdır.
Girdi: düzeltmeden önceki kare (git, tools/tarif-tabak.py OZGUN_SURUM). Çıktı: img/yemek/<id>.webp ve img/yemek/k/<id>.webp.
Kullanım: python3 tools/gorsel-duzelt.py [id ...]
"""
import os
import sys
from multiprocessing import Pool

exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tarif-tabak.py'), encoding='utf8').read().split("if __name__ ==")[0], 'tarif-tabak.py', 'exec'))
R = 468  # setteki tabak yarıçapı


def kap(ad, cx, cy, rx, ry):
    """Fotoğraftaki kabın kendisi: elips çerçevesinden düz daireye."""
    d = Yemek('beyaz', r=R)
    d.im = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    return d.koy(kesit(ad, cx, cy, rx, ry, R, 0, kenar=0), 50, 50, golge=0)


def cerceveli(ad, tur, cx, cy, rx, ry):
    """Kenarı ahşaba oturan tabak: düzleştirilir, ince bir kenarla çevrilir."""
    d = Yemek(tur, r=R)
    return d.koy(kesit(ad, cx, cy, rx, ry, R * .955, 0, kenar=0), 50, 50, golge=.4, yuks=4)


def dolu(ad, tur, cx, cy, rx, ry, dalga=.012, oran=.99):
    """Sulu ya da kabı dolduran yemek: fotoğraftaki yüzeyi düz bir kâsede."""
    d = Yemek(tur, r=R)
    return d.koy(kesit(ad, cx, cy, rx, ry, d.ic * oran, dalga, 3), 50, 50, golge=.45, yuks=6)


def konmus(p, tur, boy, oy=1.0, temiz=True, esik=48, koyu=0):
    """Fotoğraftan alınan yemek öbeği düz bir tabağın ortasında; oy: eğik çekimin dikey düzeltmesi;
    temiz: eski tabağın artığını ayıkla (beyaz yemekte kapalı, yemek beyaz tabağa konur)."""
    d = Yemek(tur, r=R)
    if temiz:
        p = arindir(arindir(p, esik, 6000, koyu), esik, 6000, koyu)
    if oy != 1:
        p = p.resize((p.width, round(p.height * oy)), Image.LANCZOS)
    return d.koy(p, 50, 50, boy, 0, .6, yuks=12)


def enginar():
    return konmus(parca('zeytinyagli-enginar', ((24, 20), (30, 15), (39, 18), (45, 15), (52, 14), (69, 15), (72, 28), (74, 44), (78, 52), (72, 60), (74, 66), (60, 70.5), (48, 68), (42, 66.5), (34, 66), (25, 55), (25, 42), (28, 31))), 'beyaz', 640)


def sis():
    d = Yemek('beyaz', r=R)
    p = [arindir(parca('tavuk-sis', q)) for q in (
        ((45.5, 14), (52, 14), (58, 20), (58, 34), (58.5, 50), (52, 53), (46, 52), (44, 40), (45, 28)),
        ((31, 20), (38, 17), (45, 19), (44, 33), (45, 41), (43, 54), (34, 54), (31, 42), (30, 30)),
        ((58, 26), (65, 24), (72, 27), (74, 36), (72, 45), (72, 58), (64, 60), (56, 56), (60, 45), (58, 35)))]
    for x, q, a in ((31, p[1], 2), (50, p[0], -1), (69, p[2], -3)):
        cubuk = Image.new('RGBA', (16, 760), (0, 0, 0, 0))
        ImageDraw.Draw(cubuk).rounded_rectangle((2, 0, 13, 759), 6, fill=(176, 128, 78, 255))
        d.koy(cubuk, x, 50, None, a, .5, yuks=5)
        d.koy(q, x, 50, 500, a, .6, yuks=11)
    return d


DUZELT = {
    'zeytinyagli-enginar': enginar,
    'piyaz': lambda: konmus(piyaz_kume(), 'beyaz', 660),
    'babagannus': lambda: kap('babagannus', 50, 49.7, 35.3, 30),
    'kizarmis-pilav': lambda: konmus(parca('kizarmis-pilav', elips(49.5, 45.5, 26.2, 20.8)), 'mavi', 650, 1.2, esik=75),
    'quesadilla-tavuklu': lambda: konmus(parca('quesadilla-tavuklu', ((15, 42), (24, 29), (31, 23), (36, 26), (42, 28), (46, 24), (54, 26), (64, 27), (76, 33), (77, 44), (80, 53), (86, 58), (75, 66), (64, 71), (48, 72), (32, 70), (18, 60))), 'beyaz', 720, 1.25, False),
    'sulu-kofte': lambda: dolu('sulu-kofte', 'kase', 47, 41, 30.5, 26),
    'hamsi-tava': lambda: dolu('hamsi-tava', 'kase', 50, 43.5, 32, 26),
    'etli-taze-fasulye': lambda: dolu('etli-taze-fasulye', 'kase-krem', 49.5, 48.5, 36.5, 36.5),
    'zeytinyagli-taze-fasulye': lambda: dolu('zeytinyagli-taze-fasulye', 'kase', 50, 46.5, 34, 33),
    'bamya-etli': lambda: dolu('bamya-etli', 'kase-gri', 48.5, 42.5, 33, 30),
    'zeytinyagli-pirasa': lambda: dolu('zeytinyagli-pirasa', 'kase-krem', 55, 46.5, 30, 26),
    'yesil-mercimek-salatasi': lambda: dolu('yesil-mercimek-salatasi', 'kase-mavi', 49, 54, 34, 31),
    'tavuk-sis': sis,
    'mercimek-koftesi': lambda: dolu('mercimek-koftesi', 'beyaz', 49.5, 48, 35.5, 35.5, 0, 1.12),
    'levrek-bugulama': lambda: dolu('levrek-bugulama', 'kase', 50, 48.5, 32, 27.5),
    'ispanak-kiymali': lambda: dolu('ispanak-kiymali', 'kase', 47.5, 50.5, 33.5, 34.5),
    'durum-doner-tavuk': lambda: cerceveli('durum-doner-tavuk', 'gri', 50, 50, 38.2, 36.2),
    'meyve-salatasi': lambda: dolu('meyve-salatasi', 'kase', 49.5, 50, 28, 21),
    'coban-salata': lambda: konmus(parca('coban-salata', ((20, 28), (27, 27), (32, 18), (36, 19), (40, 20), (56, 20), (60, 17), (65, 20), (66, 24), (75, 24), (75, 34), (80, 40), (79, 45), (74, 52), (70, 55), (76, 61), (76, 68), (72, 79), (67, 78), (61, 76), (60, 82), (52, 82), (46, 78), (40, 71), (35, 72), (34, 78), (26, 76), (27, 67), (30, 62), (21, 54), (26, 47), (24, 39), (20, 36))), 'beyaz', 690, esik=30),
    'mercimek-corbasi': lambda: dolu('mercimek-corbasi', 'guvec', 52.5, 48.3, 24, 23.5, .004),
    'mucver': lambda: dolu('mucver', 'gri', 49.5, 48, 35.5, 35.5, 0, 1.12),
    'mantar-corbasi': lambda: dolu('mantar-corbasi', 'kase', 48.8, 50.7, 33, 29, .004),
    'lahana-sarmasi': lambda: dolu('lahana-sarmasi', 'kase-krem', 49.5, 57, 24, 24.5, .01),
    'mevsim-salata': lambda: konmus(parca('mevsim-salata', ((27, 41), (29, 27), (34, 24), (46, 21), (64, 24), (70, 36), (69, 45), (67.5, 50), (67, 60), (64, 68), (62, 72), (48, 74), (30, 72), (24, 57))), 'siyah', 600, koyu=40),
    'yesil-mercimek-yemegi': lambda: dolu('yesil-mercimek-yemegi', 'kase-siyah', 46.5, 49.5, 26, 26),
    'kinoa-salatasi': lambda: kinoa_tabagi(R),
    'krep': lambda: konmus(krep_dilim(), 'krem', 700),
    'omlet-peynirli': lambda: konmus(omlet_butun(), 'beyaz', 680),
    'sebze-corbasi': lambda: corba_kasesi(R),
    'pizza-margarita': lambda: konmus(pizza_butun(), 'ahsap', 800),
    'humus': lambda: dolu('humus', 'kase-krem', 47.5, 50.5, 28.5, 28.5),
}
assert set(DUZELT) == OZGUN


def yap(k):
    t = golgeli(DUZELT[k]().im)
    yaz(t, os.path.join(KAYNAK, k + '.webp'), 120 * 1024)
    yaz(t.resize((400, 400), Image.LANCZOS), os.path.join(KAYNAK, 'k', k + '.webp'), 25 * 1024)


if __name__ == '__main__':
    sec = sys.argv[1:] or list(DUZELT)
    with Pool(min(4, os.cpu_count() or 1)) as h:
        list(h.imap_unordered(yap, sec))
    print(len(sec), 'görsel')
