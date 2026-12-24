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
    z = koni(x, y, -.26, 0, .98, 1.16, 1.42, .26, 9, .9, .05); z = np.maximum(z, koni(x, y, -.16, .03, .55, 1.02, 1.0, .25, 7, .2, .05))
    return np.maximum(z, koni(x, y, .74, .14, .46, .66, 1.28, .10, 9, 0))
def suphan(x, y):
    y = y * 1.45
    z = koni(x, y, 0, 0, 1.0, .74, 1.3, .24, 9, .3, .24); z = np.maximum(z, koni(x, y, .17, -.02, .40, .84, .9, .2, 7, 1, .12)); z = np.maximum(z, koni(x, y, -.25, .02, .32, .76, .9, .2, 7, 2, .1))
    return z - .10 * np.exp(-(((x + .05) / .10) ** 2 + ((y - .06) / .12) ** 2))
def hasan(x, y):
    y = y * 1.45
    z = koni(x, y, -.22, 0, .86, .98, 1.5, .28, 8, .5); z = np.maximum(z, koni(x, y, .40, .03, .56, .80, 1.2, .22, 7, 1.7))
    return np.maximum(z, koni(x, y, -.66, .26, .18, .14, 1.1))
def uludag(x, y): return np.maximum(sira(x, y, [(-1.12, .06, .34, .5), (-.72, 0, .60, .60), (-.30, -.05, .80, .62), (.10, 0, .92, .66), (.52, .02, .74, .60), (.95, .08, .42, .52)], 1.25), koni(x, y * 1.9, .1, .1, 1.25, .40, 1.0))
def kackar(x, y): return sira(x, y, [(-1.45, .04, .52, .42), (-1.08, -.08, .74, .44), (-.70, .04, .64, .40), (-.32, -.05, .96, .46), (.02, .05, .72, .38), (.38, -.06, .86, .44), (.76, .04, .60, .40), (1.10, -.05, .74, .42), (1.48, .05, .48, .40)], 1.0)
def cilo(x, y): return sira(x, y, [(-1.0, .04, .58, .42), (-.62, -.05, .86, .42), (-.24, .03, 1.02, .44), (.12, -.04, .80, .36), (.48, .03, .94, .42), (.92, .02, .60, .42)], .95)
def toros1(x, y): return sira(x, y, [(-1.5, .10, .34, .44), (-1.10, -.02, .56, .50), (-.62, .06, .66, .52), (-.14, -.04, .80, .54), (.34, .05, .70, .50), (.78, -.04, .84, .54), (1.22, .04, .60, .50), (1.6, .10, .36, .42)], 1.2)
# Orta Toroslar: Mut'un kuzeyinden Bolkarlar'a, oradan Aladağlar'a; doruklar gerçek yerlerinde (haritada en 200 birim = 1), kuzeydoğuya kıvrılır
TOROS = [(33.00, 36.68, .50, .30), (33.22, 36.79, .72, .31), (33.44, 36.84, .62, .29), (33.65, 36.97, .82, .32), (33.88, 37.02, .70, .30), (34.10, 37.15, .90, .33), (34.33, 37.21, .78, .30), (34.57, 37.35, 1.1, .37), (34.80, 37.43, .82, .30), (34.95, 37.59, .74, .28), (35.12, 37.76, 1.06, .33), (35.27, 37.92, .74, .27)]
TX, TY = 34.13, 37.30
def toros(x, y): return sira(x, y, [((b - TX) * 186.66 / 200, -(e - TY) * 239.72 / 200 / .588, h * .54, r * .72) for b, e, h, r in TOROS], .92, .15, .46)
def beydag(x, y): return sira(x, y, [(-.80, -.04, .46, .46), (-.36, .03, .72, .50), (.10, -.04, .84, .52), (.56, .04, .62, .48), (.95, .08, .34, .4)], 1.15)
def munzur(x, y): return sira(x, y, [(-1.3, .05, .46, .42), (-.92, -.04, .70, .44), (-.50, .04, .62, .42), (-.10, -.04, .82, .46), (.32, .04, .68, .42), (.74, -.03, .78, .44), (1.2, .06, .46, .42)], 1.0)
def ilgaz(x, y): return sira(x, y, [(-.95, .05, .34, .5), (-.45, -.03, .54, .56), (.08, .02, .62, .58), (.55, -.03, .52, .54), (1.0, .05, .32, .46)], 1.3)
def palandoken(x, y): return sira(x, y, [(-1.0, .05, .40, .52), (-.5, -.03, .62, .58), (.02, .03, .70, .6), (.52, -.03, .60, .56), (1.0, .06, .38, .5)], 1.35)
DAG = {  # en px, (yarı en, yarı boy), biçim, kar, orman, tohum
    'erciyes': (76, (1.02, .74), erciyes, .43, 0, 3), 'agri': (92, (1.24, .80), agri, .54, 0, 5), 'suphan': (64, (1.02, .74), suphan, .46, 0, 7), 'hasan': (60, (1.1, .72), hasan, .54, 0, 9),
    'uludag': (72, (1.55, .72), uludag, .52, .40, 11), 'kackar': (88, (1.85, .56), kackar, .56, .30, 13), 'cilo': (64, (1.4, .56), cilo, .58, 0, 15), 'toros1': (86, (1.95, .60), toros1, .58, .20, 17),
    'toros': (166, (1.29, 1.60), toros, .50, .15, 19), 'beydag': (56, (1.35, .58), beydag, .62, .22, 23), 'munzur': (64, (1.7, .56), munzur, .54, 0, 25), 'ilgaz': (54, (1.45, .6), ilgaz, .52, .46, 27), 'palandoken': (56, (1.5, .6), palandoken, .34, 0, 31),
}
def karis(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def ciz(ad, klasor):
    en, (rx, ry), f, kar, orman, tohum = DAG[ad]; r = np.random.default_rng(tohum); n1, n2 = gurultu(tohum), gurultu(tohum + 100)
    adim = .074 * max(1, rx / 1.1) ** .5 * (74 / en) ** .35 * (.74 if ad == 'toros' else 1); nx, ny = int(2 * rx / adim), int(2 * ry / (adim * .9))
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
    for ad in sys.argv[2:] or DAG: olcu[ad] = ciz(ad, k); print(ad, olcu[ad], (k / f'{ad}.webp').stat().st_size)
    o.write_text(json.dumps(olcu))
