"""Ö TUR 1: hareket.py çekimlerini uygulamaya paketler.

tools/manken/cikti/hareket/<cins>-<hareket>-<k>.png (k = 0 … 6) →
UYARI (1.20.2): bu şeritler uygulamadan çıktı, yerine medya/hareket/ klipleri var (tools/hareket/). Betik yalnız kayıt için duruyor.
  img/hareket/<cins>-<hareket>.webp      film şeridi: 7 kare yan yana (uygulama CSS steps ile oynatır)
  img/hareket/<cins>-<hareket>-a.webp    ilk kare (başlangıç; boyut ve azaltılmış hareket)
  img/hareket/<cins>-<hareket>-b.webp    son kare (bitiş; özet küçük görseli, hikâye kartları)
- Bir hareketin bütün kareleri aynı kutuyla kırpılır (şerit oynarken gövde kaymaz); kenarda %4 pay.
- Geniş yumuşak gölgeler bastırılır (alfa < 0,9 → alfa²·0,8): yalnız temas gölgesi kalır, koyu temada leke olmaz.
- Kare genişliği en çok 560 px, WebP kalite 78.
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
EN = 560
KARE = 7


def golge_bastir(im):
    a = np.asarray(im).astype(np.float32)
    al = a[:, :, 3] / 255.0
    a[:, :, 3] = np.clip(np.where(al < 0.9, al * al * 0.8, al) * 255, 0, 255)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def kaydet(im, ad):
    yol = os.path.join(CIKTI, ad)
    im.save(yol, 'WEBP', quality=78, method=4)
    return os.path.getsize(yol) // 1024


def main():
    os.makedirs(CIKTI, exist_ok=True)
    adlar = sorted({re.sub(r'-\d+\.png$', '', os.path.basename(y)) for y in glob.glob(os.path.join(GIRDI, '*-[0-9].png'))})
    for ad in adlar:
        yollar = [os.path.join(GIRDI, f'{ad}-{k}.png') for k in range(KARE)]
        if not all(os.path.exists(y) for y in yollar):
            print('eksik kare:', ad)
            continue
        ims = [golge_bastir(Image.open(y).convert('RGBA')) for y in yollar]
        kutular = [np.argwhere(np.asarray(i)[:, :, 3] > 6) for i in ims]
        y0 = min(k[:, 0].min() for k in kutular); y1 = max(k[:, 0].max() for k in kutular)
        x0 = min(k[:, 1].min() for k in kutular); x1 = max(k[:, 1].max() for k in kutular)
        w, h = ims[0].size
        pay = int(0.04 * max(x1 - x0, y1 - y0))
        kutu = (max(0, x0 - pay), max(0, y0 - pay), min(w, x1 + pay), min(h, y1 + pay))
        kareler = []
        for im in ims:
            k = im.crop(kutu)
            if k.width > EN:
                k = k.resize((EN, round(k.height * EN / k.width)), Image.LANCZOS)
            kareler.append(k)
        kw, kh = kareler[0].size
        serit = Image.new('RGBA', (kw * KARE, kh), (0, 0, 0, 0))
        for i, k in enumerate(kareler):
            serit.paste(k, (i * kw, 0))
        b = [kaydet(serit, f'{ad}.webp'), kaydet(kareler[0], f'{ad}-a.webp'), kaydet(kareler[-1], f'{ad}-b.webp')]
        print(ad, f'{kw}×{kh}', 'şerit/a/b KB:', b)


if __name__ == '__main__':
    main()
