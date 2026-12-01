"""tools/vucut3d-cekim.mjs sonra'nın kare dizilerinden belge GIF'leri: zaman, döndürme, kaydetme animasyonu.
Çalıştır: python tools/manken/gif.py → docs/tasarim/vucut3d/{zaman,dondur,animasyon}.gif
"""
import glob
import os

from PIL import Image

KOK = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
KARE = os.path.join(KOK, 'tools', 'manken', 'cikti', 'kareler')
CIKTI = os.path.join(KOK, 'docs', 'tasarim', 'vucut3d')


def gif(ad, sure_ms, son_bekle=1200, genislik=330, adim=1, renk=80):
    dosyalar = sorted(glob.glob(os.path.join(KARE, f'{ad}-*.png')))[::adim]
    if not dosyalar:
        return
    kareler = []
    for f in dosyalar:
        im = Image.open(f).convert('RGB')
        im = im.resize((genislik, round(im.height * genislik / im.width)), Image.LANCZOS)
        kareler.append(im.quantize(colors=renk, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE))
    sureler = [sure_ms] * len(kareler)
    sureler[-1] = son_bekle
    yol = os.path.join(CIKTI, ad + '.gif')
    kareler[0].save(yol, save_all=True, append_images=kareler[1:], duration=sureler, loop=0, optimize=True, disposal=2)
    print(ad, len(kareler), 'kare', round(os.path.getsize(yol) / 1024), 'KB')


if __name__ == '__main__':
    gif('zaman', 260, adim=2)
    gif('dondur', 110, 600)
    gif('animasyon', 90, 1500)
