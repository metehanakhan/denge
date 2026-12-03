"""Z6-F2: numaralı mezura dokusu (0–160 cm), gerçek terzi mezurası gibi. Klipte uçların buluştuğu yerde
mankenin gerçek çevresi okunur. Renk Kiloa turuncusu #FF8A5B (storyboard), çizgi ve rakam koyu.

  python tools/manken/mezura_doku.py   → cikti/mezura-turuncu.png (9600×120; 1 cm = 60 px, şerit eni 2 cm)
Blender (klip_pantolon.py) dokuyu bu dosyadan yükler; UV x = uzunluk / 1,6 m.
"""
import os

from PIL import Image, ImageDraw, ImageFont

KOK = os.path.dirname(os.path.abspath(__file__))
CIKTI = os.path.join(KOK, 'cikti')
CM, UZUN, EN = 60, 160, 120   # kare piksel: 1 cm = 60 px iki yönde, şerit eni 2 cm = 120 px
ZEMIN = (255, 138, 91)
KOYU = (58, 26, 16)


def font(boy):
    for ad in ('arialbd.ttf', 'segoeuib.ttf', 'DejaVuSans-Bold.ttf'):
        try:
            return ImageFont.truetype(ad, boy)
        except OSError:
            continue
    return ImageFont.load_default()


def main():
    im = Image.new('RGB', (CM * UZUN, EN), ZEMIN)
    d = ImageDraw.Draw(im)
    f, f3 = font(int(EN * 0.40)), font(int(EN * 0.31))  # iki basamak 1 cm'ye sığsın; 100 ve üstü daha küçük
    # Klipte 1 cm ≈ 18 px: mm çizgileri kalabalık yapar, yalnız cm (uzun) ve 5 mm (kısa) çizgisi, üst kenardan
    for yarim in range(UZUN * 2 + 1):
        x = yarim * CM / 2
        boy, kal = (0.34, 5) if yarim % 2 == 0 else (0.18, 4)
        d.rectangle([x - kal / 2, 0, x + kal / 2, EN * boy], fill=KOYU)
    for cm in range(1, UZUN):
        x = cm * CM
        yazi = str(cm)
        ff = f3 if cm >= 100 else f
        d.text((x, EN * 0.66), yazi, font=ff, fill=KOYU, anchor='mm')  # rakam cm çizgisinin altında, ortalı
    os.makedirs(CIKTI, exist_ok=True)
    im.save(os.path.join(CIKTI, 'mezura-turuncu.png'))
    print('mezura-turuncu.png', im.size)


if __name__ == '__main__':
    main()
