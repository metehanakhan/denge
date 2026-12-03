"""Z6-F2 pilot: pantolon beli klibini uygulamaya hazır dosyalara çevirir (docs/PLAN_BEDEN2.md §4 F2, §5).

  python tools/manken/klip_pantolon_paketle.py [e]

Girdi: cikti/klip/<cins>-pantolonBel/0000–0095.png (şeffaf, klip_pantolon.py) + kaplama.json
Her tema için (gece: koyu zemin, gun: açık zemin; CSS --klip-zemin ile aynı):
  medya/beden/pantolon-beli-<tema>.webm  VP9, sessiz, 720×720, 30 kare/sn, döngü
  medya/beden/pantolon-beli-<tema>.mp4   H.264 yedeği, faststart
  medya/beden/pantolon-beli-<tema>.jpg   poster: son kare (uçlar buluşmuş, değer balonu)
  medya/beden/pantolon-beli-<tema>-durus.jpg  'Duruş' kartı: klibin ilk karesi (önden, şerit yok)
  medya/beden/pantolon-beli-<tema>-oku.jpg    'Oku' kartı: buluşma noktasının yakın çekimi (klip_pantolon.py oku.png)
Kaplamalar (Blender dışında, keskin): 1,8–2,6 sn yan kenarda bir parmak payı ipucu (ince beyaz parmak silüeti),
2,6–3,2 sn ön buluşma noktasında değer balonu (Gece beyaz zemin + koyu yazı, Gün koyu zemin + beyaz yazı; grafik
balonlarıyla aynı). Son 6 kare ilk kareye karışır: döngü atlamadan döner. Sınır: klip başına ≤ 400 KB.
Gerekenler: Pillow, imageio-ffmpeg.
"""
import glob
import json
import os
import subprocess
import sys

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

KOK = os.path.dirname(os.path.abspath(__file__))
KLIP = os.path.join(KOK, 'cikti', 'klip')
HEDEF = os.path.normpath(os.path.join(KOK, '..', '..', 'medya', 'beden'))
FONT = os.path.normpath(os.path.join(KOK, '..', '..', 'fonts'))
TEMALAR = {
    'gece': {'zemin': (32, 38, 55), 'balon': (255, 255, 255), 'yazi': (14, 19, 34)},
    'gun': {'zemin': (234, 240, 237), 'balon': (20, 32, 27), 'yazi': (255, 255, 255)},
}
SINIR = 400 * 1024
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
KARIS = 6   # son kareler ilk kareye karışır


def yazi_tipi(boy):
    # Pillow woff2'yi açıp harf çizemiyor (kutucuk); sistemdeki kalın yazı tipi
    for ad in ('segoeuib.ttf', 'arialbd.ttf', 'DejaVuSans-Bold.ttf'):
        try:
            f = ImageFont.truetype(ad, boy)
            try:
                f.set_variation_by_axes([620])
            except Exception:
                pass
            return f
        except OSError:
            continue
    return ImageFont.load_default()


def yumusak(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def parmak(d, x, y, guc):
    """Bir parmak payı: şeridin altına giren ince parmak silüeti (beyaz, 2 px çizgi)."""
    if guc <= 0:
        return
    a = int(255 * guc)
    w, h = 22, 70
    # Parmak ucu şeridin 1 cm kadar altına iner, gövdesi yukarıdan gelir
    d.rounded_rectangle([x - w / 2, y - h + 18, x + w / 2, y + 18], radius=w / 2, outline=(255, 255, 255, a), width=3)
    d.line([x - w / 2 + 5, y - h + 34, x + w / 2 - 5, y - h + 34], fill=(255, 255, 255, int(a * 0.6)), width=2)  # boğum


def balon(d, x, y, yazi, tema, guc, f):
    if guc <= 0:
        return
    T = TEMALAR[tema]
    a = int(255 * guc)
    w = d.textlength(yazi, font=f) + 36
    h = 46
    bx, by = max(8, min(720 - 8 - w, x - w / 2)), y - h - 34
    d.line([x, by + h, x, y - 8], fill=(*T['balon'], int(a * 0.5)), width=2)
    d.rounded_rectangle([bx, by, bx + w, by + h], radius=h / 2, fill=(*T['balon'], a))
    d.text((bx + w / 2, by + h / 2 + 1), yazi, font=f, fill=(*T['yazi'], a), anchor='mm')


def kareler(klasor, tema, kap):
    yollar = sorted(glob.glob(os.path.join(klasor, '[0-9][0-9][0-9][0-9].png')))  # oku.png kare değil
    n, fps = len(yollar), kap['fps']
    f = yazi_tipi(26)
    ham = []
    for i, yol in enumerate(yollar):
        im = Image.open(yol).convert('RGBA')
        z = Image.new('RGBA', im.size, (*TEMALAR[tema]['zemin'], 255))
        z.alpha_composite(im)
        kat = Image.new('RGBA', im.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(kat)
        sn = i / fps
        # Parmak payı ipucu: 1,9–2,5 sn (kamera döndüğünde yan kenarda)
        pg = yumusak((sn - 1.9) / 0.2) * (1 - yumusak((sn - 2.45) / 0.2))
        kx, ky = kap['kenar'][i]
        parmak(d, kx * 720 + 18, ky * 720, pg)
        # Değer balonu: 2,75 sn'den sonra
        bg = yumusak((sn - 2.75) / 0.2)
        ox, oy = kap['on'][i]
        balon(d, ox * 720, oy * 720, f"{kap['cevre']} cm", tema, bg, f)
        z.alpha_composite(kat)
        ham.append(z.convert('RGB'))
    # Döngü: son KARIS kare ilk karelere karışır
    for j in range(KARIS):
        t = (j + 1) / (KARIS + 1)
        ham[n - KARIS + j] = Image.blend(ham[n - KARIS + j], ham[j], yumusak(t))
    return ham, fps


def kodla(ham, fps, cikis, tur, crf):
    w, h = ham[0].size
    if tur == 'mp4':
        arg = ['-c:v', 'libx264', '-preset', 'veryslow', '-crf', str(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-tune', 'animation']
    else:
        arg = ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', str(crf), '-row-mt', '1', '-deadline', 'good', '-cpu-used', '1', '-pix_fmt', 'yuv420p']
    p = subprocess.Popen([FFMPEG, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(fps), '-i', '-',
                          '-an', *arg, cikis], stdin=subprocess.PIPE)
    for im in ham:
        p.stdin.write(im.tobytes())
    p.stdin.close()
    p.wait()
    return os.path.getsize(cikis)


def main():
    secili = sys.argv[1:] or ['e']
    os.makedirs(HEDEF, exist_ok=True)
    for cins in secili:
        klasor = os.path.join(KLIP, f'{cins}-pantolonBel')
        kap = json.load(open(os.path.join(klasor, 'kaplama.json'), encoding='utf-8'))
        for tema in TEMALAR:
            ham, fps = kareler(klasor, tema, kap)
            ad = os.path.join(HEDEF, f'pantolon-beli-{tema}')
            for tur, crf in (('webm', 30), ('mp4', 21)):
                while True:
                    boy = kodla(ham, fps, f'{ad}.{tur}', tur, crf)
                    if boy <= SINIR or crf >= 51:
                        break
                    crf += 2
                print(f'{os.path.basename(ad)}.{tur}: {boy // 1024} KB (crf {crf})')
            ham[-KARIS - 1].save(f'{ad}.jpg', quality=84, optimize=True, progressive=True)
            ham[8].save(f'{ad}-durus.jpg', quality=84, optimize=True, progressive=True)
            oku = os.path.join(klasor, 'oku.png')
            if os.path.exists(oku):
                im = Image.open(oku).convert('RGBA')
                z = Image.new('RGBA', im.size, (*TEMALAR[tema]['zemin'], 255))
                z.alpha_composite(im)
                z.convert('RGB').save(f'{ad}-oku.jpg', quality=86, optimize=True, progressive=True)
            for ek in ('.jpg', '-durus.jpg', '-oku.jpg'):
                if os.path.exists(ad + ek):
                    print(f'{os.path.basename(ad)}{ek}: {os.path.getsize(ad + ek) // 1024} KB')


if __name__ == '__main__':
    main()
