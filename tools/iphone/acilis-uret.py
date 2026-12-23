#!/usr/bin/env python3
"""iPhone açılış görselleri (apple-touch-startup-image): iPhone bunu manifestten üretmez, yoksa açılışta boş ekran gösterir.
Kullanım: python3 tools/iphone/acilis-uret.py  → icons/acilis/<en>x<boy>.png ve index.html'e konacak satırlar"""
import os
from PIL import Image, ImageDraw
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
BOYLAR = [(440, 956, 3), (420, 912, 3), (402, 874, 3), (430, 932, 3), (393, 852, 3), (428, 926, 3), (390, 844, 3), (375, 812, 3), (414, 896, 3), (414, 896, 2), (375, 667, 2)]
ZEMIN = (0x0E, 0x13, 0x22)
simge = Image.open(os.path.join(KOK, 'icons', 'icon-512.png')).convert('RGBA')
os.makedirs(os.path.join(KOK, 'icons', 'acilis'), exist_ok=True)
for g, y, o in BOYLAR:
    W, H, b = g * o, y * o, 112 * o
    k = simge.resize((b, b), Image.LANCZOS)
    m = Image.new('L', (b * 4, b * 4), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, b * 4 - 1, b * 4 - 1), b * 4 * .235, fill=255)
    m = m.resize((b, b), Image.LANCZOS)
    im = Image.new('RGB', (W, H), ZEMIN)
    zemin = Image.new('RGBA', (b, b), ZEMIN + (255,)); zemin.alpha_composite(k)
    im.paste(zemin.convert('RGB'), ((W - b) // 2, (H - b) // 2), m)
    im.quantize(128, dither=Image.Dither.NONE).save(os.path.join(KOK, 'icons', 'acilis', f'{W}x{H}.png'), optimize=True)
    print(f'  <link rel="apple-touch-startup-image" media="(device-width: {g}px) and (device-height: {y}px) and (-webkit-device-pixel-ratio: {o}) and (orientation: portrait)" href="icons/acilis/{W}x{H}.png">')
