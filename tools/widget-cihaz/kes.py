#!/usr/bin/env python3
"""Öykünücü görüntüsünden (cek.sh, "ana" sahnesi) widget seçicisinin örnek görsellerini keser: köşeler saydam.
python3 tools/widget-cihaz/kes.py <görüntü klasörü> native/android/widget/res"""
import sys
from PIL import Image, ImageDraw
G, R, Y = sys.argv[1], sys.argv[2], 2.625
# tür: (sahne, x, y, genişlik, yükseklik) dp; cek.sh A1 ve A2 düzenleriyle aynı
YER = {'ozet': ('ana', 26, 24, 360, 234), 'hizli': ('ana', 26, 274, 360, 109), 'su': ('ana', 26, 399, 78, 109),
       'mebran': ('ana', 120, 399, 172, 234), 'kilo': ('ana', 26, 649, 360, 234)}
for tema, klasor in (('gun', 'drawable-nodpi'), ('gece', 'drawable-night-nodpi')):
    for tur, (sahne, x, y, w, h) in YER.items():
        k = [round(v * Y) for v in (x, y, x + w, y + h)]
        im = Image.open(f'{G}/sonra-{sahne}-{tema}.png').convert('RGBA').crop(k)
        m = Image.new('L', (im.width * 4, im.height * 4), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, m.width - 1, m.height - 1), 28 * Y * 4, fill=255)
        im.putalpha(m.resize(im.size, Image.LANCZOS))
        im = im.resize((round(w * 1.75), round(h * 1.75)), Image.LANCZOS)
        im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(f'{R}/{klasor}/wg_onizleme_{tur}.png', optimize=True)
