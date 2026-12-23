"""tools/giyim/cikti/*.png → img/giyim/*.webp: python3 tools/giyim/paketle.py
Bütün görseller aynı kameradan ve aynı çerçevede kalır (üst üste geçişte kayma olmaz); eşyalar kendi kenarına kırpılır."""
import glob
import os
from PIL import Image

KOK = os.path.dirname(os.path.abspath(__file__))
CIK = os.path.join(KOK, '..', '..', 'img', 'giyim')
os.makedirs(CIK, exist_ok=True)
top = 0
for p in sorted(glob.glob(os.path.join(KOK, 'cikti', '*.png'))):
    ad = os.path.splitext(os.path.basename(p))[0]
    im = Image.open(p).convert('RGBA')
    if ad.startswith('esya'):
        im = im.crop(im.getbbox())
    else:  # yatayda manken ortada; boş yanlar atılır, hepsi aynı kutu
        im = im.crop((60, 0, 560, 1000))
    im = im.resize((round(im.width * .72), round(im.height * .72)), Image.LANCZOS)
    c = os.path.join(CIK, ad + '.webp')
    im.save(c, quality=82, method=6, alpha_quality=80)
    top += os.path.getsize(c)
print(len(os.listdir(CIK)), 'görsel', round(top / 1e6, 2), 'MB')
