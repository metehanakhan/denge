#!/usr/bin/env python3
"""Kategori kapak görselleri (1.20.1; kullanıcı: "Resimlerle içerik örtüşmüyor ... resim uyuşmasını baştan geçirsin").

Tek görsel dili: her kapak, uygulamanın lisanslı zeminsiz yemek fotoğraflarından (img/yemek/k, Wikimedia Commons ve Pexels;
kaynak ve fotoğrafçı docs/gorsel/KAYNAKLAR.md ve js/yemekGorsel.js) kurulmuş 1-4 nesnelik bir küme. Her nesne kendi
dolu alanına göre ölçeklenir (kartı benzer oranda doldurur), altına aynı yumuşak gölge düşer (aynı ışık). Çıktı
img/kategori/<kimlik>.webp (320 px, saydam). Kullanım: python tools/kategori-kapak.py
"""
import os
import sys
from PIL import Image, ImageDraw, ImageFilter

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KAYNAK = os.path.join(KOK, 'img', 'yemek', 'k')
TUR = os.path.join(KOK, 'img', 'urun', 'tur')  # "tur/ad": kendi çizimimiz (CC BY ve CC BY-SA fotoğraf kapağa girmez)
CIKTI = os.path.join(KOK, 'img', 'kategori')
W = 320

# Kategori → kümedeki nesneler (arkadan öne). İçeriği temsil eder: paketli ağırlıklı raflarda ürünün kendisi.
KAPAK = {
    # Vitrin kapakları (kullanıcı 18 Aralık: "kategorideki o bizim vitrinimiz"): elle yerleşim (ad, merkez x, taban y, en uzun kenar),
    # nesneler birbirine biner, dört alt rafı birden anlatır
    'kahvalti': [('bal', .30, .60, .50), ('fistik-ezmesi', .72, .58, .44), ('siyah-zeytin', .34, .98, .56), ('haslanmis-yumurta', .76, .94, .44)],
    'ekmek': ['tam-bugday-ekmek', 'lavas', 'tur/ekmek-susamli'],
    'ev': ['kuru-fasulye', 'pirinc-pilavi', 'mercimek-corbasi'],
    'salata': ['sezar-salata', 'akdeniz-salatasi', 'coban-salata'],
    'fastfood': ['pizza-margarita', 'lahmacun', 'hamburger'],
    'hazir': [('manti', .30, .62, .52), ('patates-kizartmasi', .72, .60, .50), ('tavuk-nugget', .50, .98, .58)],
    'atistirmalik': [('karisik-kuruyemis', .36, .62, .58), ('tur/gofret', .74, .60, .46), ('tur/kurabiye-damla', .76, .92, .40), ('cips', .40, .98, .66)],
    'tatli': [('sutlac', .30, .62, .52), ('tur/tiramisu', .72, .62, .48), ('baklava', .50, .98, .60)],
    'dondurma': [('waffle', .66, .66, .56), ('dondurma', .40, .98, .72)],
    'icecek': [('tur/icecek-kola', .24, .70, .56), ('tur/icecek-karisik', .52, .62, .54), ('tur/icecek-limonata', .80, .72, .52), ('tur/icecek-soguk-cay', .46, .99, .62)],
    'sut': ['sut-tam-yagli', 'kefir', 'yogurt-tam-yagli'],
    'sarkuteri': ['salam', 'sucuk', 'kasar-peyniri'],
    'meyve': ['muz', 'domates', 'elma'],
    'tahil': ['makarna-cig', 'pirinc-cig', 'nohut-cig', 'kirmizi-mercimek-cig'],
    'diger': ['zeytinyagi', 'ketcap', 'tursu'],
    'kafe': ['tur/icecek-sutlu-kahve', 'muffin-cikolatali', 'tur/kruvasan'],
}
# "ad*1.3": tabaksız gevşek nesne (cips, bisküvi) dolu alanı az olduğundan büyütülür
# (merkez x, taban y, en uzun kenar) kesir olarak; nesne sayısına göre
YERLESIM = {
    1: [(0.50, 0.94, 0.86)],
    2: [(0.34, 0.80, 0.60), (0.64, 0.95, 0.62)],
    3: [(0.30, 0.62, 0.54), (0.70, 0.60, 0.54), (0.50, 0.96, 0.60)],
    4: [(0.29, 0.56, 0.48), (0.71, 0.56, 0.48), (0.30, 0.96, 0.50), (0.70, 0.96, 0.50)],
}


def kirp(im):
    a = im.getchannel('A').point(lambda v: 255 if v > 24 else 0)
    k = a.getbbox()
    return im.crop(k) if k else im


def kapak(adlar):
    tuval = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    golge = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(golge)
    parcalar = []
    yer = adlar if isinstance(adlar[0], tuple) else [(a, *y) for a, y in zip(adlar, YERLESIM[len(adlar)])]
    for ad, cx, ty, boy in yer:
        ad, _, kat = ad.partition('*')
        boy = min(0.95, boy * float(kat or 1))
        im = kirp(Image.open(os.path.join(TUR, ad[4:] + '.webp') if ad.startswith('tur/') else os.path.join(KAYNAK, ad + '.webp')).convert('RGBA'))
        o = boy * W / max(im.size)
        im = im.resize((max(1, round(im.width * o)), max(1, round(im.height * o))), Image.LANCZOS)
        x = round(cx * W - im.width / 2)
        y = round(ty * W - im.height)
        x = min(max(x, 2), W - im.width - 2)
        y = min(max(y, 2), W - im.height - 2)
        parcalar.append((im, x, y))
        gw, gh = im.width * 0.78, max(6, im.width * 0.12)
        gx, gy = x + im.width / 2, y + im.height - gh * 0.35
        d.ellipse([gx - gw / 2, gy - gh / 2, gx + gw / 2, gy + gh / 2], fill=(0, 0, 0, 70))
    tuval.alpha_composite(golge.filter(ImageFilter.GaussianBlur(7)))
    for im, x, y in parcalar:
        tuval.alpha_composite(im, (x, y))
    return tuval


def main():
    os.makedirs(CIKTI, exist_ok=True)
    secili = sys.argv[1:] or list(KAPAK)
    for k in secili:
        kapak(KAPAK[k]).save(os.path.join(CIKTI, k + '.webp'), 'WEBP', quality=82, method=4)
        print(k, os.path.getsize(os.path.join(CIKTI, k + '.webp')), 'bayt')


if __name__ == '__main__':
    main()
