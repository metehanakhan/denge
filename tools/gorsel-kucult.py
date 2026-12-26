#!/usr/bin/env python3
"""Yemek resimlerini gözle fark edilmeyecek ölçüde küçültür (1206/yemek-menusu).

Ölçüm (26 Aralık 2026, 60 resim): kaynak kareler 250-560 px olduğundan 1200 px kapak ayrıntı taşımıyordu; 800 px kapağın telefonda (1080 px)
yapı benzerliği 0,95-0,97, üç kat yakından bakınca da ayırt edilmiyor. Dosyanın üçte biri gölgenin saydamlığıydı: gölge 1,5 px yumuşatılıp
üçer basamağa yuvarlanır, bantlaşma görünmez. Kapak: img/yemek/<ad>.webp 800 px, küçük: img/yemek/k/<ad>.webp 400 px.
Kullanım: python3 tools/gorsel-kucult.py [--yaz]   (800 px'ten büyük kapaklar; küçültülmüş dosyaya ikinci kez dokunmaz)
"""
import io, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np, cv2
from PIL import Image

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
YEMEK = os.path.join(KOK, 'img', 'yemek')
KAPAK, KUCUK = 800, 400


def alfa_sadele(im):
    """Gölge saydamlığını yumuşatıp basamaklar; nesnenin kenarına dokunmaz."""
    a = np.asarray(im.convert('RGBA')).copy(); al = a[..., 3].astype(np.float32)
    kenar = cv2.dilate((al > 120).astype(np.uint8), np.ones((5, 5))) > 0
    al = np.where((al < 100) & ~kenar, cv2.GaussianBlur(al, (0, 0), 1.5), al)
    y = np.where(al < 112, np.round(al / 3) * 3, np.round(al / 6) * 6); y[al > 248] = 255; y[al < 2] = 0
    a[..., 3] = y.clip(0, 255).astype(np.uint8); a[a[..., 3] == 0] = 0
    return Image.fromarray(a, 'RGBA')


def sikistir(im, boy, sinir_kb, q=76):
    x = alfa_sadele(im.resize((boy, boy), Image.LANCZOS) if im.width != boy else im)
    for q in range(q, 40, -4):
        t = io.BytesIO(); x.save(t, 'WEBP', quality=q, method=6, alpha_quality=100)
        if t.tell() <= sinir_kb * 1024: break
    return t.getvalue()


def benzer(a, b):
    p = lambda v: np.asarray(Image.alpha_composite(Image.new('RGBA', (200, 200), (128, 128, 128, 255)), v.convert('RGBA').resize((200, 200), Image.LANCZOS)).convert('L')).astype(float)
    return float(np.abs(p(a) - p(b)).mean())


def isle(f):
    k, kk = os.path.join(YEMEK, f), os.path.join(YEMEK, 'k', f); im = Image.open(k)
    if im.width <= KAPAK or im.width != im.height: return None
    im = im.convert('RGBA'); cik = {k: sikistir(im, KAPAK, 90)}
    if os.path.exists(kk) and benzer(im, Image.open(kk)) < 3:  # küçüğü ayrı hazırlanmış kayıt olduğu gibi kalır
        y = sikistir(im, KUCUK, 24.4, 80)
        if len(y) < os.path.getsize(kk): cik[kk] = y
    once, sonra = sum(os.path.getsize(p) for p in cik), sum(map(len, cik.values()))
    if '--yaz' in sys.argv:
        for p, v in cik.items(): open(p, 'wb').write(v)
    return f, once, sonra, len(cik)


if __name__ == '__main__':
    with ProcessPoolExecutor() as h: R = [r for r in h.map(isle, sorted(f for f in os.listdir(YEMEK) if f.endswith('.webp')), chunksize=8) if r]
    print(f"{len(R)} resim, {sum(r[1] for r in R) / 1e6:.1f} MB > {sum(r[2] for r in R) / 1e6:.1f} MB, küçüğü ayrı kalan {sum(r[3] == 1 for r in R)}")
