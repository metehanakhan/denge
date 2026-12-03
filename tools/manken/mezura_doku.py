"""Z6-F2: numaralı mezura dokusu (0–160 cm), gerçek terzi mezurası gibi. Klipte metal 0 ucu, alttaki şeridin
kesit çevresine denk gelen çizgisinin (erkek mankende 98) tam üstüne gelir. Renk Kiloa turuncusu #FF8A5B
(storyboard), çizgi ve rakam koyu.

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
    """Dar kalın yazı (Arial Narrow Bold): üç basamak da 1 cm'ye boşlukla sığar. Yoksa kalın yazı biraz küçültülür."""
    for ad, k in (('ARIALNB.TTF', 1.0), ('arialbd.ttf', 0.82), ('DejaVuSansCondensed-Bold.ttf', 0.9)):
        try:
            return ImageFont.truetype(ad, int(boy * k))
        except OSError:
            continue
    return ImageFont.load_default()


def main():
    im = Image.new('RGB', (CM * UZUN, EN), ZEMIN)
    d = ImageDraw.Draw(im)
    f, f3 = font(int(EN * 0.40)), font(int(EN * 0.34))  # 1 cm = 60 px: "98" 44 px, "100" 54 px genişlikte
    # Klipte 1 cm ≈ 18 px: mm çizgileri kalabalık yapar, yalnız cm (uzun) ve 5 mm (kısa) çizgisi, üst kenardan
    for yarim in range(UZUN * 2 + 1):
        x = yarim * CM / 2
        boy, kal = (0.34, 5) if yarim % 2 == 0 else (0.18, 4)
        d.rectangle([x - kal / 2, 0, x + kal / 2, EN * boy], fill=KOYU)
    # Rakam, kendi çizgisinin hemen solundaki santimetrede (n-1 ile n arası) ortalı: 0 ucu 98 çizgisinin üstüne
    # geldiğinde "98" yazısının tamamı ucun solunda okunur (çizginin üstüne ortalansaydı yarısı metal ucun altında
    # kalırdı). 0-1 cm aralığı metal ucun altındadır; orada rakam yok.
    for cm in range(2, UZUN + 1):
        x = (cm - 0.5) * CM
        ff = f3 if cm >= 100 else f
        d.text((x, EN * 0.66), str(cm), font=ff, fill=KOYU, anchor='mm')
    os.makedirs(CIKTI, exist_ok=True)
    im.save(os.path.join(CIKTI, 'mezura-turuncu.png'))
    print('mezura-turuncu.png', im.size)


if __name__ == '__main__':
    main()
