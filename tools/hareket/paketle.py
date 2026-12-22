"""Kareler → medya/hareket/<cins>-<hareket>.webm (VP9; üst yarı temiz, alt yarı kaslı, js/hareketOynat.js canvas'ta karıştırır)
ve durağan kareler <ad>.webp (ilk), <ad>-b.webp (zorlanma anı), <ad>-kas.webp. Kullanım: python3 paketle.py <kare klasörü> <çıktı> [crf]"""
import glob, json, os, re, subprocess, sys
from PIL import Image
G, C = sys.argv[1:3]; CRF = sys.argv[3] if len(sys.argv) > 3 else '34'; os.makedirs(C, exist_ok=True)
# Harita (uret.py): yinelenen kareler tekil karenin bağıyla tamamlanır
for j in glob.glob(f'{G}/?-*.json'):
    ad = os.path.basename(j)[:-5]
    for ek, L in (('', 'temiz'), ('-kas', 'kas')):
        for k, u in enumerate(json.load(open(j))[L]):
            h = f'{G}/{ad}{ek}-{k:03d}.png'
            if k != u and not os.path.exists(h) and os.path.exists(f'{G}/{ad}{ek}-{u:03d}.png'): os.symlink(os.path.abspath(f'{G}/{ad}{ek}-{u:03d}.png'), h)
adlar = sorted({re.sub(r'-\d{3}\.png$', '', os.path.basename(p)) for p in glob.glob(f'{G}/*.png')})
for ad in [a for a in adlar if not a.endswith('-kas')]:
    n = len(glob.glob(f'{G}/{ad}-[0-9][0-9][0-9].png')); k = len(glob.glob(f'{G}/{ad}-kas-*.png'))
    if not k:  # kaslı hâl henüz çekilmedi: temiz kare iki yarıya da konur
        for i in range(n): os.symlink(os.path.abspath(f'{G}/{ad}-{i:03d}.png'), f'{G}/{ad}-kas-{i:03d}.png')
        k = n
    if n != k: print('EKSİK', ad, n, k); continue
    ort = ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', CRF, '-g', '240', '-row-mt', '1', '-pix_fmt', 'yuv420p', '-an']
    gir = ['ffmpeg', '-v', 'error', '-y', '-framerate', '24', '-i', f'{G}/{ad}-%03d.png', '-framerate', '24', '-i', f'{G}/{ad}-kas-%03d.png', '-filter_complex', 'vstack']
    for p in ('1', '2'): subprocess.run(gir + ort + ['-pass', p, '-passlogfile', f'/tmp/{ad}'] + (['-f', 'null', '/dev/null'] if p == '1' else [f'{C}/{ad}.webm']), check=True)
    orta = int(n * float(os.environ.get('ORTA', '.42')))
    for ek, d in (('', f'{ad}-000'), ('-b', f'{ad}-{orta:03d}'), ('-kas', f'{ad}-kas-{orta:03d}')): Image.open(f'{G}/{d}.png').convert('RGB').save(f'{C}/{ad}{ek}.webp', quality=80, method=6)
    print(ad, n, 'kare', os.path.getsize(f'{C}/{ad}.webm') // 1024, 'KB')
