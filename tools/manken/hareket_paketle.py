"""Ö TUR 1: hareket.py çekimlerini uygulamaya paketler.

tools/manken/cikti/hareket/<cins>-<hareket>-<a|b>.png → img/hareket/<cins>-<hareket>-<a|b>.webp
- Bir hareketin iki pozu aynı kutuyla kırpılır (uygulamada üst üste biner, geçiş kaymaz); kenarda %4 pay.
- Geniş yumuşak gölgeler bastırılır (alfa < 0,9 → alfa²·0,8): yalnız temas gölgesi kalır, koyu temada leke olmaz.
- En çok 640 px genişlik, WebP kalite 80.
Çalıştır:  python tools/manken/hareket_paketle.py
"""
import glob
import os
import re

import numpy as np
from PIL import Image

KOK = os.path.dirname(os.path.abspath(__file__))
GIRDI = os.path.join(KOK, 'cikti', 'hareket')
CIKTI = os.path.join(KOK, '..', '..', 'img', 'hareket')
EN = 640


def golge_bastir(im):
    a = np.asarray(im).astype(np.float32)
    al = a[:, :, 3] / 255.0
    yeni = np.where(al < 0.9, al * al * 0.8, al)
    a[:, :, 3] = np.clip(yeni * 255, 0, 255)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def main():
    os.makedirs(CIKTI, exist_ok=True)
    gruplar = {}
    for yol in glob.glob(os.path.join(GIRDI, '*-a.png')):
        ad = os.path.basename(yol)[:-6]
        if os.path.exists(os.path.join(GIRDI, ad + '-b.png')):
            gruplar[ad] = [os.path.join(GIRDI, f'{ad}-{p}.png') for p in 'ab']
    for ad, yollar in sorted(gruplar.items()):
        ims = [golge_bastir(Image.open(y).convert('RGBA')) for y in yollar]
        kutular = [np.argwhere(np.asarray(i)[:, :, 3] > 6) for i in ims]
        y0 = min(k[:, 0].min() for k in kutular); y1 = max(k[:, 0].max() for k in kutular)
        x0 = min(k[:, 1].min() for k in kutular); x1 = max(k[:, 1].max() for k in kutular)
        w, h = ims[0].size
        pay = int(0.04 * max(x1 - x0, y1 - y0))
        kutu = (max(0, x0 - pay), max(0, y0 - pay), min(w, x1 + pay), min(h, y1 + pay))
        for poz, im in zip('ab', ims):
            k = im.crop(kutu)
            if k.width > EN:
                k = k.resize((EN, round(k.height * EN / k.width)), Image.LANCZOS)
            hedef = os.path.join(CIKTI, f'{ad}-{poz}.webp')
            k.save(hedef, 'WEBP', quality=80, method=6)
            print(hedef, k.size, os.path.getsize(hedef) // 1024, 'KB')


if __name__ == '__main__':
    main()
