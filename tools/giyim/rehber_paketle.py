"""tools/giyim/cikti/rehber/<ad>/NNN.png → medya/rehber/<ad>.webm, .mp4, .webp: python3 tools/giyim/rehber_paketle.py [ad …] [--ara]
Simetrik adımlarda (bul, oku, hata) çizilen yarı aynalanır. --ara: kareler yarı hızda çizildiyse ara kareleri ffmpeg üretir."""
import glob
import os
import subprocess
import sys

import numpy as np
from PIL import Image

KOK = os.path.dirname(os.path.abspath(__file__))
CIK = os.path.join(KOK, '..', '..', 'medya', 'rehber')
UST, ALT = (0x24, 0x38, 0x9A), (0x4A, 0x68, 0xE6)  # css/olcum.css --or-ust, --or-alt ile aynı
HIZ = 25


def zemin(n):
    t = np.linspace(0, 1, n)[:, None]
    r = (np.array(UST) * (1 - t) + np.array(ALT) * t).round().astype(np.uint8)
    return Image.fromarray(np.repeat(r[:, None, :], n, 1)).convert('RGBA')


def paketle(ad, ara=False):
    P = sorted(glob.glob(os.path.join(KOK, 'cikti', 'rehber', ad, '*.png')))
    adim = ad.split('-')[-1]
    if adim != 'sar':
        P = P + P[-2:0:-1]
    n = Image.open(P[0]).width
    z = zemin(n)
    giris = b''.join(Image.alpha_composite(z, Image.open(p).convert('RGBA')).convert('RGB').tobytes() for p in P)
    os.makedirs(CIK, exist_ok=True)
    taban = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{n}x{n}', '-r', str(HIZ // 2 if ara else HIZ), '-i', '-']
    vf = ['-vf', (f'minterpolate=fps={HIZ}:mi_mode=mci:mc_mode=aobmc:vsbmc=1,' if ara else '') + 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p']
    renk = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
    y = os.path.join(CIK, ad)
    subprocess.run(taban + vf + ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '37', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2'] + renk + [y + '.webm'], input=giris, check=True)
    subprocess.run(taban + vf + ['-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-movflags', '+faststart'] + renk + [y + '.mp4'], input=giris, check=True)
    k = P[100] if adim == 'sar' else P[len(P) // 8]
    Image.alpha_composite(z, Image.open(k).convert('RGBA')).convert('RGB').save(y + '.webp', quality=80, method=6)
    print(ad, len(P), 'kare', *(f'{e} {os.path.getsize(y + e) // 1024} KB' for e in ('.webm', '.mp4', '.webp')))


if __name__ == '__main__':
    a = [q for q in sys.argv[1:] if q != '--ara']
    for ad in a or sorted(os.path.basename(p) for p in glob.glob(os.path.join(KOK, 'cikti', 'rehber', '*'))):
        paketle(ad, '--ara' in sys.argv)
