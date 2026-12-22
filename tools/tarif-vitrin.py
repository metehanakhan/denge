#!/usr/bin/env python3
"""Tarif malzeme vitrini (22 Aralık): adıyla uyuşan fotoğrafı olmayan tarifin görseli, malzemelerinin kendisi.

Kategori kapaklarıyla (tools/kategori-kapak.py) aynı görsel dili: uygulamadaki lisanslı, zeminsiz ve ambalajsız fotoğraflardan
2-4 nesnelik küme, aynı yumuşak gölge. Yemek fotoğrafı gibi sunulmaz: alt metin "malzemeleri" der, ekranda etiketi vardır.
Nesne listesi tek yerde: js/yemekGorsel.js TARIF_VITRIN (bu betik oradan okur). Gerçek fotoğraf bulununca satır
TARIF_GORSELLERI'ne taşınır, buradaki silinir.
Çıktı: img/tarif/<id>.webp (800 px) ve img/tarif/k/<id>.webp (340 px), saydam.
Kullanım: python3 tools/tarif-vitrin.py [id ...]
"""
import json
import os
import shutil
import subprocess
import sys
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFilter

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KAYNAK = os.path.join(KOK, 'img', 'yemek')
CIKTI = os.path.join(KOK, 'img', 'tarif')
W = 800
# (merkez x, taban y, en uzun kenar) kesir olarak, arkadan öne
YERLESIM = {
    2: [(0.35, 0.80, 0.64), (0.64, 0.95, 0.66)],
    3: [(0.29, 0.62, 0.55), (0.72, 0.60, 0.55), (0.50, 0.96, 0.62)],
    4: [(0.28, 0.55, 0.48), (0.72, 0.55, 0.48), (0.30, 0.96, 0.50), (0.71, 0.96, 0.50)],
}
# Dolu alanı az, ince nesneler büyütülür
KAT = {'havuc': 1.25, 'dereotu': 1.15, 'maydanoz': 1.1, 'domates': 1.0, 'makarna-cig': 1.1, 'sut-tam-yagli': 1.05, 'yesil-biber': 1.05, 'pekmez': 1.05,
       'haslanmis-yumurta': .92, 'sogan': 1.05, 'limon-suyu': .85, 'sarimsak': .75, 'elma': .85, 'salatalik': 1.05, 'hurma': .95, 'roka': 1.1, 'tavuk-gogsu-cig': 1.3, 'patlican-cig': 1.35, 'somon-izgara': 1.1}
# Elle yerleşim: kaynağın kesik kenarı öndeki nesnenin arkasında kalsın
OZEL = {'baharatli-mercimek': [(0.36, 0.90, 0.66), (0.76, 0.62, 0.50), (0.74, 0.97, 0.56)]}


def vitrinler():
    js = "globalThis.window=globalThis;import(process.argv[1]).then(m=>console.log(JSON.stringify(m.TARIF_VITRIN)))"
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js, os.path.join(KOK, 'js', 'yemekGorsel.js')]))


def golgesiz(im):
    # Kaynağın içindeki basamaklı gölge açık temada hale gibi duruyordu: yarı saydam pikseller silinir, gölgeyi tuval verir
    im.putalpha(im.getchannel('A').point(lambda a: 0 if a < 120 else 255 if a > 225 else round((a - 120) * 255 / 105)))
    return im


def kirp(im):
    k = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    return im.crop(k) if k else im


def vitrin(nesneler, yer=None):
    tuval = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    golge = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(golge)
    parca = []
    for ad, (cx, ty, boy) in zip(nesneler, yer or YERLESIM[len(nesneler)]):
        im = kirp(golgesiz(Image.open(os.path.join(KAYNAK, ad + '.webp')).convert('RGBA')))
        o = boy * KAT.get(ad, 1) * W / max(im.size)
        im = im.resize((max(1, round(im.width * o)), max(1, round(im.height * o))), Image.LANCZOS)
        x = min(max(round(cx * W - im.width / 2), 4), W - im.width - 4)
        y = min(max(round(ty * W - im.height), 4), W - im.height - 4)
        parca.append((im, x, y))
        gw, gh = im.width * 0.78, max(14, im.width * 0.12)
        gx, gy = x + im.width / 2, y + im.height - gh * 0.35
        d.ellipse([gx - gw / 2, gy - gh / 2, gx + gw / 2, gy + gh / 2], fill=(0, 0, 0, 70))
    tuval.alpha_composite(golge.filter(ImageFilter.GaussianBlur(17)))
    for im, x, y in parca:
        tuval.alpha_composite(im, (x, y))
    return tuval


def yaz(im, yol, azami):
    for q in (82, 74, 66, 56, 46, 36, 28, 22):
        im.save(yol, 'WEBP', quality=q, alpha_quality=95 if q > 50 else 75, method=4)
        if os.path.getsize(yol) <= azami:
            return
    raise RuntimeError(f'{yol} büyük: {os.path.getsize(yol)}')


def uret(k, nesneler):
    im = vitrin(nesneler, OZEL.get(k))
    yaz(im, os.path.join(CIKTI, k + '.webp'), 90 * 1024)
    yaz(im.resize((340, 340), Image.LANCZOS), os.path.join(CIKTI, 'k', k + '.webp'), 25 * 1024)


def main():
    os.makedirs(os.path.join(CIKTI, 'k'), exist_ok=True)
    v = vitrinler()
    secili = sys.argv[1:] or list(v)
    with Pool(min(4, os.cpu_count() or 1)) as havuz:
        havuz.starmap(uret, [(k, v[k]) for k in secili])
    # Katalogdaki aynı atıştırmalıklar da bu görseli kullanır
    for tarif, besin in (('elma-fistik', 'elma-fistik-ezmesi'), ('humus-havuc', 'humus-havuc-tabagi')):
        for alt in ('', 'k'):
            shutil.copyfile(os.path.join(CIKTI, alt, tarif + '.webp'), os.path.join(KAYNAK, alt, besin + '.webp'))
    print(len(v), 'vitrin')


if __name__ == '__main__':
    main()
