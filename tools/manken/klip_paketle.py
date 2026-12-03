"""Prompt R §4b: klip karelerini (cikti/klip/<cins>-<bolge>/*.png, şeffaf) uygulamaya hazır dosyalara çevirir.

  python tools/manken/klip_paketle.py [e-bel ...]

Her klip ve tema için (gece: koyu zemin, gun: açık zemin; zemin CSS'teki --klip-zemin ile aynı):
  img/manken/klip/<cins>-<bolge>-<tema>.mp4   H.264, sessiz, 720×720, 24 kare/sn, faststart
  img/manken/klip/<cins>-<bolge>-<tema>.webm  VP9 yedeği
  img/manken/klip/<cins>-<bolge>-<tema>.webp      "Oku" posteri: son kare (şerit yerinde; azaltılmış harekette görünen)
  img/manken/klip/<cins>-<bolge>-<tema>-bul.webp  "Bul" durağanı: kare 20 (şerit yok; nirengi noktaları HTML ile)
  img/manken/klip/<cins>-<bolge>-<tema>-sar.webp  "Sar" posteri: kare 46 (şerit sarılmış, kanca yerinde)
  img/manken/klip/klip.json                       Bul kaplaması için ekran konumları (klip.py yazar)
Sınır: video başına ≤ 250 KB. Kalite (crf) sınıra sığana kadar artırılır.
Gerekenler: Pillow, imageio-ffmpeg (yalnızca bu araç için).
"""
import glob
import io
import os
import subprocess
import sys

import imageio_ffmpeg
from PIL import Image

KOK = os.path.dirname(os.path.abspath(__file__))
KLIP = os.path.join(KOK, 'cikti', 'klip')
HEDEF = os.path.normpath(os.path.join(KOK, '..', '..', 'img', 'manken', 'klip'))
TEMALAR = {'gece': (32, 38, 55), 'gun': (234, 240, 237)}  # css: --klip-zemin
SINIR = 250 * 1024
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def kareler(klasor, zemin):
    for yol in sorted(glob.glob(os.path.join(klasor, '*.png'))):
        im = Image.open(yol).convert('RGBA')
        z = Image.new('RGBA', im.size, (*zemin, 255))
        z.alpha_composite(im)
        yield z.convert('RGB')


def kodla(ham, w, h, cikis, tur, crf):
    if tur == 'mp4':
        kod = ['-c:v', 'libx264', '-preset', 'slow', '-crf', str(crf), '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart']
    else:
        kod = ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', str(crf), '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', '-pix_fmt', 'yuv420p']
    komut = [FFMPEG, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', '24', '-i', '-',
             '-an', *kod, cikis]
    subprocess.run(komut, input=ham, check=True)
    return os.path.getsize(cikis)


def main():
    secili = set(sys.argv[1:])
    os.makedirs(HEDEF, exist_ok=True)
    for klasor in sorted(glob.glob(os.path.join(KLIP, '*-*'))):
        ad = os.path.basename(klasor)
        if secili and ad not in secili or not os.path.isdir(klasor):
            continue
        if len(glob.glob(os.path.join(klasor, '*.png'))) < 48:
            print('eksik kare, atlandı:', ad)
            continue
        for tema, zemin in TEMALAR.items():
            liste = list(kareler(klasor, zemin))
            w, h = liste[0].size
            ham = b''.join(k.tobytes() for k in liste)
            taban = os.path.join(HEDEF, f'{ad}-{tema}')
            for tur, crf in (('mp4', 26), ('webm', 36)):
                boyut = kodla(ham, w, h, f'{taban}.{tur}', tur, crf)
                while boyut > SINIR and crf < 51:
                    crf += 2
                    boyut = kodla(ham, w, h, f'{taban}.{tur}', tur, crf)
                print(f'{ad}-{tema}.{tur}: {boyut // 1024} KB (crf {crf})', flush=True)
            for ek, kare in (('', liste[-1]), ('-bul', liste[20]), ('-sar', liste[46])):
                b = io.BytesIO()
                kare.save(b, 'WEBP', quality=78, method=6)
                open(f'{taban}{ek}.webp', 'wb').write(b.getvalue())
                print(f'{ad}-{tema}{ek}.webp: {len(b.getvalue()) // 1024} KB', flush=True)
    kj = os.path.join(KLIP, 'klip.json')
    if os.path.exists(kj):
        import json
        json.dump(json.load(open(kj, encoding='utf-8')), open(os.path.join(HEDEF, 'klip.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main()
