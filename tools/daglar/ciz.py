#!/usr/bin/env python3
"""Türkiye turu haritasının dağları: her dağ kendi biçiminde (doruk sayısı, yan koniler, sırtlar, kar) üç boyutlu, düz yüzlü çizilir.
Kendi üretimimizdir: biçimler bilinen ölçülerden (yükseklik, doruklar, yan doruğun yönü) elle yazıldı; ölçülmüş yükseklik verisi, fotoğraf ya da hazır çizim yoktur.
    python3 tools/daglar/ciz.py çıktı-klasörü [ad ad …]   → ad.webp (3 kat), olcu.json (ekranda en, boy, dibin yeri)
Birim: dağın yarı eni 1. x doğu, y güney (bakana doğru), z yukarı; bakış güneyden, haritanın kabartmasıyla aynı yandan. Işık soldan üstten."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

KAT, UST = 3, 4                       # ekran pikseli başına resim pikseli; kenar yumuşatma
EGIM = np.radians(36)                  # bakışın yerden yüksekliği
ISIK = np.array([-.56, .50, .70]); ISIK /= np.linalg.norm(ISIK)

def gurultu(tohum):                    # yumuşak değer gürültüsü
    r = np.random.default_rng(tohum); g = r.random((64, 64))
    def f(x, y):
        x, y = np.asarray(x) + 20.0, np.asarray(y) + 20.0; i, j = np.floor(x).astype(int), np.floor(y).astype(int); a, b = x - i, y - j; a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
        q = lambda m, n: g[(i + m) % 64, (j + n) % 64]
        return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b
    return f
def koni(x, y, X, Y, r, h, us=1.5, sirt=0, n=7, faz=0.0, tepe=0.0):
    """Yanardağ: içbükey yamaç; sırt: doruktan inen damarlar; tepe: düz doruğun yarıçapı"""
    dx, dy = x - X, y - Y; d = np.hypot(dx, dy) / r; a = np.arctan2(dy, dx)
    d = np.clip((d - tepe) / (1 - tepe), 0, 1); damar = np.abs(np.sin(a * n / 2 + faz + 1.1 * np.sin(a * 2 + faz)))
    return h * (1 - d) ** us * (1 - sirt * damar * np.clip(d * 3, 0, 1) * (1 - d))
def sira(x, y, l, us=1.15, sirt=.42, boyun=.30):
    """Sıradağ: (x, y, yükseklik, yarıçap) doruklarının en yükseği; aralarında boyun kalır"""
    z = np.zeros_like(x); l = [(a, b, h * 1.12, r) for a, b, h, r in l]
    for X, Y, h, r in l: z = np.maximum(z, koni(x, y, X, Y, r, h, us, .5, 5, X * 9 + Y * 5))
    for (a, b, h, _), (c, d, k, _) in zip(l, l[1:]):
        t = np.clip(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2), 0, 1); m = np.hypot(x - a - t * (c - a), y - b - t * (d - b)); z = np.maximum(z, (h + (k - h) * t) * (1 - boyun * np.sin(np.pi * t)) * np.clip(1 - m / sirt, 0, 1) ** 1.2)
    return z

KAR, KAR2 = (255, 255, 255), (172, 192, 226)
TAS, TAS2 = (196, 164, 136), (98, 76, 82)
ETEK, ETEK2 = (164, 168, 104), (92, 104, 78)
ORMAN, ORMAN2 = (72, 156, 106), (26, 88, 72)
# ad: en (ekran px), yarı en/boy, biçim, kar sınırı, orman sınırı
def erciyes(x, y):
    y = y * 1.45
    z = koni(x, y, -.05, 0, 1.0, 1.12, 1.55, .34, 9, .4)
    z = np.maximum(z, koni(x, y, .10, .02, .62, .92, 1.35, .3, 7, 1.2)); z -= .20 * np.exp(-(((x - .16) / .16) ** 2 + ((y - .12) / .2) ** 2))  # doğudaki çöküntü
    for X, Y, r, h in [(.56, .06, .42, .46), (-.64, -.05, .24, .25), (-.44, .50, .18, .22), (.20, .66, .17, .20), (-.82, .30, .13, .15), (.82, .40, .15, .16)]: z = np.maximum(z, koni(x, y, X, Y, r, h, 1.1))
    return z
def agri(x, y):
    y = y * 1.5
    z = koni(x, y, -.22, 0, .90, 1.16, 1.42, .26, 9, .9, .05); z = np.maximum(z, koni(x, y, -.16, .03, .55, 1.02, 1.0, .25, 7, .2, .05))
    return np.maximum(z, koni(x, y, .56, .20, .42, .64, 1.28, .10, 9, 0))
def suphan(x, y):
    y = y * 1.45
    z = koni(x, y, 0, 0, 1.0, .74, 1.3, .24, 9, .3, .24); z = np.maximum(z, koni(x, y, .17, -.02, .40, .84, .9, .2, 7, 1, .12)); z = np.maximum(z, koni(x, y, -.25, .02, .32, .76, .9, .2, 7, 2, .1))
    return z - .10 * np.exp(-(((x + .05) / .10) ** 2 + ((y - .06) / .12) ** 2))
def hasan(x, y):
    y = y * 1.45
    z = koni(x, y, -.22, 0, .86, .98, 1.5, .28, 8, .5); z = np.maximum(z, koni(x, y, .40, .03, .56, .80, 1.2, .22, 7, 1.7))
    return np.maximum(z, koni(x, y, -.66, .26, .18, .14, 1.1))
def uludag(x, y): return np.maximum(sira(x, y, [(-1.12, .06, .34, .5), (-.72, 0, .60, .60), (-.30, -.05, .80, .62), (.10, 0, .92, .66), (.52, .02, .74, .60), (.95, .08, .42, .52)], 1.25), koni(x, y * 1.9, .1, .1, 1.25, .40, 1.0))
# Sıradağlar haritaya kendi hattıyla oturur: (boylam, enlem, yükseklik, yarıçap) dorukları gerçek yerinde; 200 harita birimi = 1. Doruk yerleri: Medetsiz 37.39/34.63, Demirkazık 37.80/35.16,
# Tahtalı 36.54/30.44, Geyik Dağları 36.70-37.22/31.63-32.53, Kaçkar 40.84/41.16, Reşko 37.49/44.00, Bobek 37.53/43.82, Samdi 37.31/44.25, Munzur 39.45/39.03 (Wikipedia, GeoNames, Doğa Derneği, DergiPark 710910)
HAT = {
    'bati': [(30.37, 36.50, .27, .15), (30.24, 36.60, .19, .12), (30.10, 36.62, .37, .19), (30.05, 36.78, .24, .15), (30.17, 36.92, .27, .15), (30.27, 37.09, .18, .12), None, (30.55, 37.29, .19, .12), (30.74, 37.40, .24, .14), (30.95, 37.42, .17, .11), (31.10, 37.52, .24, .14), (31.27, 37.50, .34, .18), None, (31.52, 37.31, .22, .13), (31.68, 37.17, .29, .15), (31.88, 37.09, .20, .13), (32.04, 36.96, .37, .19), (32.23, 36.86, .22, .13), (32.42, 36.71, .27, .15)],
    'orta': [(32.72, 36.50, .23, .14), (32.92, 36.41, .28, .15), (33.13, 36.45, .17, .11), None, (33.38, 36.50, .20, .12), (33.57, 36.63, .16, .11), (33.77, 36.74, .23, .14), (33.95, 36.93, .20, .12), (34.10, 37.02, .31, .16), (34.27, 37.18, .25, .14), (34.42, 37.23, .39, .19), (34.62, 37.35, .50, .23), (34.81, 37.38, .33, .16)],
    'ala': [(35.00, 37.55, .27, .14), (35.13, 37.69, .43, .19), (35.17, 37.85, .52, .22), (35.32, 38.00, .30, .15), None, (35.56, 38.07, .22, .13), (35.76, 38.16, .32, .16), (36.02, 38.24, .38, .18), (36.22, 38.36, .23, .13), None, (36.52, 38.36, .34, .17), (36.70, 38.44, .22, .12)],
    'dogu': [(37.24, 37.86, .16, .10), (37.43, 37.97, .30, .15), (37.62, 38.00, .16, .10), None, (37.90, 38.03, .22, .12), (38.12, 38.06, .16, .10), (38.34, 38.08, .20, .11), None, (38.76, 38.12, .15, .10), (38.98, 38.11, .18, .11), None, (39.36, 38.29, .23, .12), (39.57, 38.34, .16, .10), None, (39.92, 38.43, .20, .12), (40.12, 38.48, .15, .09), None, (40.55, 38.62, .19, .11), (40.76, 38.61, .25, .13), (40.98, 38.60, .18, .11), None, (41.34, 38.45, .17, .10), (41.54, 38.39, .20, .11), None, (42.02, 38.15, .15, .10), (42.24, 38.11, .20, .11), (42.46, 38.08, .14, .10), (42.72, 38.02, .20, .11), (42.92, 38.00, .28, .14)],
    'kackar': [(40.52, 40.56, .22, .13), (40.70, 40.66, .27, .15), (40.90, 40.71, .38, .18), (41.03, 40.80, .27, .14), (41.17, 40.82, .47, .21), (41.31, 40.92, .30, .15), (41.44, 40.97, .37, .17), (41.56, 41.08, .24, .13)],
    'munzur': [(38.58, 39.32, .17, .11), (38.77, 39.39, .24, .14), (38.99, 39.40, .30, .16), (39.20, 39.44, .34, .17), (39.42, 39.40, .23, .14), (39.62, 39.41, .26, .14), (39.82, 39.34, .17, .11)],
    'cilo': [(43.69, 37.57, .24, .13), (43.82, 37.52, .36, .17), (43.99, 37.50, .50, .21), (44.09, 37.44, .27, .14), (44.20, 37.39, .34, .15)],
}
def yer(b, e): return b * 186.66 - 4790.63, 577.006 + (39.70 - e) * 239.72
def hat(ad):
    """Hat üstündeki doruklar kümeler hâlinde (None: gerçekte de vadinin kestiği yer); her doruğun iki yanına alçak yan tepeler eklenir ki hat tek kütük gibi durmasın"""
    l = [(*yer(q[0], q[1]), q[2], q[3]) for q in HAT[ad] if q]; x0, x1, y0, y1 = min(q[0] for q in l), max(q[0] for q in l), min(q[1] for q in l), max(q[1] for q in l); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; s = float(np.sin(EGIM))
    kume, r = [[]], np.random.default_rng(len(ad) * 7 + 5)
    for q in HAT[ad]:
        if q is None: kume.append([]); continue
        a, b = yer(q[0], q[1]); kume[-1].append(((a - cx) / 200, (b - cy) / 200 / s, q[2], q[3]))
    def yan(k):
        o = []
        for n, (a, b, h, w) in enumerate(k):
            c, d = k[min(n + 1, len(k) - 1)][:2]; e, g = k[max(n - 1, 0)][:2]; t = np.array([c - e, d - g]); t = t / (np.hypot(*t) + 1e-9); m = np.array([-t[1], t[0]])
            for i in (1, -1): p = np.array([a, b]) + m * i * w * r.uniform(.62, .92) + t * w * r.uniform(-.5, .5); o.append((p[0], p[1], h * r.uniform(.38, .60), w * r.uniform(.55, .72)))
        return o
    Y = [yan(k) for k in kume]
    def f(x, y):
        z = np.zeros_like(x)
        for k, o in zip(kume, Y):
            z = np.maximum(z, sira(x, y, k, .88, .17, .52))
            for a, b, h, w in o: z = np.maximum(z, koni(x, y, a, b, w, h, .95, .4, 5, a * 9))
        return z
    return round(((x1 - x0) / 200 + .60) * 200 / 2.7), ((x1 - x0) / 400 + .30, (y1 - y0) / 400 / s + .34), f
def hatOlcu(ad, o):
    """Haritanın bileceği yer: ortası (boylam, enlem), hattın noktaları (harita birimi) ve her doruğun gövdesi (resme oranla kutu)"""
    l = [(*yer(q[0], q[1]), q[2], q[3]) for q in HAT[ad] if q]; cx, cy = (min(q[0] for q in l) + max(q[0] for q in l)) / 2, (min(q[1] for q in l) + max(q[1] for q in l)) / 2; w, h, ox, oy = o; t = lambda v: round(float(v), 3)
    return {'o': o, 'b': round((cx + 4790.63) / 186.66, 3), 'e': round(39.70 - (cy - 577.006) / 239.72, 3), 'hat': [[round(a), round(b)] for a, b, _, _ in l],
            'oz': [[t((ox + (a - cx - r * 150) / 2.7) / w), t((oy + (b - cy - z * 160) / 2.7) / h), t(r * 300 / 2.7 / w), t((z * 160 + r * 70) / 2.7 / h)] for a, b, z, r in l]}
def ilgaz(x, y): return sira(x, y, [(-.95, .05, .34, .5), (-.45, -.03, .54, .56), (.08, .02, .62, .58), (.55, -.03, .52, .54), (1.0, .05, .32, .46)], 1.3)
def palandoken(x, y): return sira(x, y, [(-1.0, .05, .40, .52), (-.5, -.03, .62, .58), (.02, .03, .70, .6), (.52, -.03, .60, .56), (1.0, .06, .38, .5)], 1.35)
DAG = {  # en px, (yarı en, yarı boy), biçim, kar, orman, tohum
    'erciyes': (76, (1.02, .74), erciyes, .43, 0, 3), 'agri': (92, (1.24, .80), agri, .54, 0, 5), 'suphan': (64, (1.02, .74), suphan, .46, 0, 7), 'hasan': (60, (1.1, .72), hasan, .54, 0, 9),
    'uludag': (72, (1.55, .72), uludag, .52, .40, 11), 'ilgaz': (54, (1.45, .6), ilgaz, .52, .46, 27), 'palandoken': (56, (1.5, .6), palandoken, .34, 0, 31),
    **{ad: (*hat(ad), *q) for ad, q in {'bati': (.50, .20, 17), 'orta': (.44, .18, 19), 'ala': (.42, .10, 21), 'dogu': (.60, 0, 23), 'kackar': (.48, .32, 13), 'munzur': (.48, 0, 25), 'cilo': (.46, 0, 15)}.items()},
}
def karis(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def ciz(ad, klasor):
    en, (rx, ry), f, kar, orman, tohum = DAG[ad]; r = np.random.default_rng(tohum); n1, n2 = gurultu(tohum), gurultu(tohum + 100)
    adim = .074 * max(1, rx / 1.1) ** .5 * (74 / en) ** .35 ; adim = .042 if ad in HAT else adim; nx, ny = int(2 * rx / adim), int(2 * ry / (adim * .9))
    gx, gy = np.meshgrid(np.linspace(-rx, rx, nx + 1), np.linspace(-ry, ry, ny + 1)); gx = gx + (np.arange(ny + 1) % 2)[:, None] * adim * .5
    gx += r.uniform(-.30, .30, gx.shape) * adim; gy += r.uniform(-.30, .30, gy.shape) * adim
    if ad == 'erciyes':
        t = f(gx, gy); j, i = np.unravel_index(t.argmax(), t.shape); ince = np.linspace(-1, 1, 41) * adim; Xi, Yi = np.meshgrid(gx[j, i] + ince, gy[j, i] + ince); ti = f(Xi, Yi); m, k_ = np.unravel_index(ti.argmax(), ti.shape); gx[j, i], gy[j, i] = Xi[m, k_], Yi[m, k_]  # doruk tam bir köşeye oturur
    def yuk(x, y):
        z = f(x, y); k = 1 + .30 * (n1(x * 5.5, y * 5.5) - .5) + .20 * (n2(x * 12, y * 12) - .5); return np.where(z > .02, z * k, z)
    gz = yuk(gx, gy); olcek = en * KAT * UST / (2 * rx); s, c = np.sin(EGIM), np.cos(EGIM)
    enust = float((gz * c - gy * s).max()); W, H = int(en * KAT * UST) + 24 * UST, int((enust + ry * s + .06) * olcek) + 16 * UST; ox, oy = W / 2, enust * olcek + 8 * UST
    px, py = ox + gx * olcek, oy + (gy * s - gz * c) * olcek
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); P = np.stack([gx, gy, gz], -1); hmax = gz.max(); alfa = Image.new('L', (W, H), 0); da = ImageDraw.Draw(alfa)
    for j in range(ny):
        for i in range(nx):
            a, b, e, g = (j, i), (j, i + 1), (j + 1, i), (j + 1, i + 1)
            for u in ([(a, b, e), (b, g, e)] if j % 2 else [(a, b, g), (a, g, e)]):
                q = np.array([P[k] for k in u]); zm = q[:, 2].mean()
                if q[:, 2].max() < .012: continue
                m = np.cross(q[1] - q[0], q[2] - q[0]); m = m if m[2] > 0 else -m; m = m / (np.linalg.norm(m) + 1e-9); isik = float(np.clip(m @ ISIK, 0, 1)); isik = np.clip((isik - .30) / .60, 0, 1); isik = isik * isik * (3 - 2 * isik)
                x, y = q[:, 0].mean(), q[:, 1].mean(); h = zm / hmax; ks = kar + .16 * (n1(x * 7 + 3, y * 7) - .5) + .10 * (n2(x * 17, y * 17) - .5) + (.10 if m[2] < .55 else 0)
                if h > ks: renk = karis(KAR2, KAR, isik ** .8)
                elif orman and h < orman + .14 * (n2(x * 9, y * 9) - .5): renk = karis(ORMAN2, ORMAN, isik)
                elif h < .20 + .08 * (n1(x * 8, y * 8) - .5) and not orman: renk = karis(karis(TAS2, ETEK2, .55), karis(TAS, ETEK, .55), isik)
                else: renk = karis(TAS2, TAS, isik)
                k = r.uniform(-5, 5); l = [(px[t], py[t]) for t in u]; d.polygon(l, fill=tuple(int(np.clip(v + k, 0, 255)) for v in renk) + (255,)); da.polygon(l, fill=int(255 * np.clip((zm - .012) / .075, 0, 1)), outline=None)
                d.line(l + l[:1], fill=tuple(int(np.clip(v + k, 0, 255)) for v in renk) + (255,), width=1)
    alfa = alfa.filter(ImageFilter.GaussianBlur(1.1 * KAT * UST * .5)); a0 = im.getchannel('A'); im.putalpha(Image.fromarray(np.minimum(np.asarray(a0), np.asarray(alfa).astype(int) * 1).astype('uint8')))
    # Yere düşen gölge: sağa ve bakana doğru, yumuşak
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ga = Image.new('L', (W, H), 0); dg = ImageDraw.Draw(ga); sx, sy = px + gz * .42 * olcek, oy + (gy * s + gz * .10) * olcek
    for j in range(ny):
        for i in range(nx):
            if gz[j:j + 2, i:i + 2].max() > .05: dg.polygon([(sx[j, i], sy[j, i]), (sx[j, i + 1], sy[j, i + 1]), (sx[j + 1, i + 1], sy[j + 1, i + 1]), (sx[j + 1, i], sy[j + 1, i])], fill=80)
    ga = ga.filter(ImageFilter.GaussianBlur(1.6 * KAT * UST)); g.paste((28, 18, 40, 255), (0, 0, W, H)); g.putalpha(ga); g.alpha_composite(im)
    kutu = g.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox(); g = g.crop(kutu); w, h = round(g.width / UST), round(g.height / UST); g = g.resize((w, h), Image.LANCZOS)
    g.save(klasor / f'{ad}.webp', quality=86, method=6, alpha_quality=90); return [round(w / KAT, 1), round(h / KAT, 1), round((ox - kutu[0]) / UST / KAT, 1), round((oy - kutu[1]) / UST / KAT, 1)]
if __name__ == '__main__':
    k = Path(sys.argv[1]); k.mkdir(parents=True, exist_ok=True); o = k / 'olcu.json'; olcu = json.loads(o.read_text()) if o.exists() else {}
    for ad in sys.argv[2:] or DAG: olcu[ad] = ciz(ad, k); olcu[ad] = hatOlcu(ad, olcu[ad]) if ad in HAT else olcu[ad]; print(ad, olcu[ad] if ad not in HAT else olcu[ad]['o'], (k / f'{ad}.webp').stat().st_size)
    o.write_text(json.dumps(olcu))
