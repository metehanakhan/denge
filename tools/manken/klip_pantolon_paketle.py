"""Z6-F2 pilot: pantolon beli klibini uygulamaya hazır dosyalara çevirir (docs/PLAN_BEDEN2.md §4 F2, §5).

  python tools/manken/klip_pantolon_paketle.py [e] [--serit]

Girdi: cikti/klip/<cins>-pantolonBel/0000–0095.png, oku.png, durus.png (şeffaf, klip_pantolon.py) + kaplama.json
Her tema için (gece: koyu zemin, gun: açık zemin; CSS --klip-zemin ile aynı):
  medya/beden/pantolon-beli-<tema>.webm  VP9, sessiz, 720×720, 30 kare/sn, döngü
  medya/beden/pantolon-beli-<tema>.mp4   H.264 yedeği, faststart
  medya/beden/pantolon-beli-<tema>.jpg   poster: uçlar buluşmuş, değer balonu
  medya/beden/pantolon-beli-<tema>-durus.jpg  'Duruş' kartı: bütün beden önden, şerit yok (720×540)
  medya/beden/pantolon-beli-<tema>-oku.jpg    'Oku' kartı: 0 ucunun yakın çekimi (98 çizgisinin üstünde)
  medya/beden/pantolon-beli-<tema>-sonuc.jpg  'Neye yarar' kartı: 2,95 sn karesi, balonsuz (W çipi uygulamada)
Kaplama (Blender dışında, keskin): 2,80 sn'den sonra (tam görünür 2,90 sn) 0 ucunun üstünde değer balonu (Gece beyaz zemin + koyu yazı,
Gün koyu zemin + beyaz yazı; grafik balonlarıyla aynı). Son 6 kare ilk kareye karışır: döngü atlamadan döner.
Sınır: klip başına ≤ 150 KB (koordinatör, KARARLAR 4).

Okuma noktası denetimi: yakın çekimde ve 2,95 sn karesinde 0 ucunun (metal kılıfın ucu) hangi cm çizgisine denk
geldiği render pikselinden ölçülür. Blender'ın verdiği izdüşüm (kaplama.json) yalnız arama penceresini verir;
çizgiler (turuncu zeminde koyu sütun) ve metal kenarı (düşük doygunluklu açık gri) görüntüden bulunur.
Sonuç cikti/klip/<cins>-pantolonBel/okuma.json'a yazılır; 0,1 cm'den büyük sapmada betik hata verir.
--serit: onay kare şeridi docs/tasarim/onay/beden/f2-pantolon-beli-klip-<gece|gun>.png (0,30 / 1,20 / 2,20 /
2,95 sn + yakın çekim).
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
ONAY = os.path.normpath(os.path.join(KOK, '..', '..', 'docs', 'tasarim', 'onay', 'beden'))
TEMALAR = {
    'gece': {'zemin': (32, 38, 55), 'balon': (255, 255, 255), 'yazi': (14, 19, 34), 'etiket': (200, 206, 220)},
    'gun': {'zemin': (234, 240, 237), 'balon': (20, 32, 27), 'yazi': (255, 255, 255), 'etiket': (60, 72, 66)},
}
SINIR = 150 * 1024
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
KARIS = 6      # son kareler ilk kareye karışır
SONUC = 88     # 2,95 sn (klip_pantolon.py ile aynı)
BALON_SN = 2.80


def yazi_tipi(boy):
    # Pillow woff2'yi açıp harf çizemiyor (kutucuk); sistemdeki kalın yazı tipi
    for ad in ('segoeuib.ttf', 'arialbd.ttf', 'DejaVuSans-Bold.ttf'):
        try:
            return ImageFont.truetype(ad, boy)
        except OSError:
            continue
    return ImageFont.load_default()


def yumusak(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def balon(d, x, y, yazi, tema, guc, f):
    if guc <= 0:
        return
    T = TEMALAR[tema]
    a = int(255 * guc)
    w = d.textlength(yazi, font=f) + 36
    h = 46
    bx, by = max(8, min(720 - 8 - w, x - w / 2)), y - h - 34
    d.line([x, by + h, x, y - 4], fill=(*T['balon'], int(a * 0.6)), width=2)
    d.rounded_rectangle([bx, by, bx + w, by + h], radius=h / 2, fill=(*T['balon'], a))
    d.text((bx + w / 2, by + h / 2 + 1), yazi, font=f, fill=(*T['yazi'], a), anchor='mm')


def zemine(yol, tema):
    im = Image.open(yol).convert('RGBA')
    z = Image.new('RGBA', im.size, (*TEMALAR[tema]['zemin'], 255))
    z.alpha_composite(im)
    return z


def kareler(klasor, tema, kap):
    yollar = sorted(glob.glob(os.path.join(klasor, '[0-9][0-9][0-9][0-9].png')))
    n, fps = len(yollar), kap['fps']
    assert n == kap['kare'], f'{n} kare var, {kap["kare"]} bekleniyor'
    f = yazi_tipi(26)
    ham, temiz = [], []
    for i, yol in enumerate(yollar):
        z = zemine(yol, tema)
        temiz.append(z.convert('RGB'))
        kat = Image.new('RGBA', z.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(kat)
        ox, oy = kap['on'][i]
        balon(d, ox * 720, oy * 720, f"{kap['cevre']} cm", tema, yumusak((i / fps - BALON_SN) / 0.10), f)
        z.alpha_composite(kat)
        ham.append(z.convert('RGB'))
    for j in range(KARIS):
        t = (j + 1) / (KARIS + 1)
        ham[n - KARIS + j] = Image.blend(ham[n - KARIS + j], ham[j], yumusak(t))
    return ham, temiz, fps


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


# ---------------------------------------------------------------- okuma noktası ölçümü
def _isik(px):
    r, g, b = px[:3]
    return 0.299 * r + 0.587 * g + 0.114 * b


def _metal(px):
    r, g, b = px[:3]
    return max(r, g, b) - min(r, g, b) < 28 and _isik(px) > 95


def okuma_olc(im, olcum, hedef=98, cizgiler=range(90, 98)):
    """Görüntüde 0 ucunun hangi cm çizgisine denk geldiğini ölçer. olcum: kaplama.json izdüşümleri (0–1).
    hedef: kesit çevresi (cm); cizgiler: 0 ucunun solunda görünen alttaki tur çizgileri (Sıra 17 öbür bölgeler)."""
    W, H = im.size
    px = im.load()
    iz = {int(k): (v[0] * W, v[1] * H) for k, v in olcum['cizgi'].items()}
    ux, uy = olcum['uc'][0] * W, olcum['uc'][1] * H
    c0, c1 = cizgiler[-1] - 4, cizgiler[-1]
    cm_px = abs(iz[c1][0] - iz[c0][0]) / 4
    pen = max(3, int(cm_px * 0.25))
    bulunan = {}
    for cm in cizgiler:                              # 0 ucunun solunda görünen alttaki tur çizgileri
        x0, y0 = iz[cm]
        if not (pen < x0 < W - pen):
            continue
        en, en_x = 1e9, None
        for x in range(int(x0) - pen, int(x0) + pen + 1):
            l = sum(_isik(px[x, int(y0) + dy]) for dy in (-1, 0, 1)) / 3
            if l < en:
                en, en_x = l, x
        # Alt piksel: en koyu sütun ve iki komşusunun koyuluk ağırlıklı ortası
        a = [255 - sum(_isik(px[x, int(y0) + dy]) for dy in (-1, 0, 1)) / 3 for x in (en_x - 1, en_x, en_x + 1)]
        bulunan[cm] = en_x + (a[2] - a[0]) / max(sum(a), 1e-6)
    # Metal kenarı: 0 ucunun satırında soldan sağa ilk kesintisiz 5 metal pikseli
    kenar = None
    y = int(round(uy))
    for x in range(int(ux - cm_px * 0.6), int(ux + cm_px * 0.6)):
        if all(_metal(px[x + j, y]) for j in range(5)):
            kenar = x - 0.5                          # metalin ilk pikselinin sol kenarı
            break
    if kenar is None or len(bulunan) < 3:
        raise RuntimeError(f'okuma ölçülemedi: kenar {kenar}, çizgi {sorted(bulunan)}')
    # Son 4 görünen çizgiye doğru (en küçük kareler): x = a + b·cm
    s = sorted(bulunan)[-4:]
    xs, ys = s, [bulunan[c] for c in s]
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    a = my - b * mx
    okunan = (kenar - a) / b
    return {'okunan_cm': round(okunan, 3), 'hedef_cizgi_px': round(a + b * hedef, 2), 'uc_kenari_px': round(kenar, 2),
            'cm_px': round(b, 2), 'sapma_mm': round((okunan - hedef) * 10, 2),
            'cizgiler_px': {str(c): round(bulunan[c], 2) for c in sorted(bulunan)}}


def serit_yap(tema, ham, oku, cikis):
    """Onay için kare şeridi: 0,30 / 1,20 / 2,20 / 2,95 sn ve yakın çekim; her biri 440 px, altında etiket."""
    T = TEMALAR[tema]
    sec = [(0.30, '0,30 sn'), (1.20, '1,20 sn'), (2.20, '2,20 sn'), (2.95, '2,95 sn')]
    G, A, E = 440, 16, 52
    tuval = Image.new('RGB', (A + 5 * (G + A), G + E + A), T['zemin'])
    d = ImageDraw.Draw(tuval)
    f = yazi_tipi(24)
    resimler = [(ham[min(int(sn * 30), len(ham) - 1)], ad) for sn, ad in sec] + [(oku, 'Yakın çekim (Oku kartı)')]
    for j, (im, ad) in enumerate(resimler):
        x = A + j * (G + A)
        tuval.paste(im.resize((G, G), Image.LANCZOS), (x, A))
        d.text((x + G / 2, A + G + E / 2), ad, font=f, fill=T['etiket'], anchor='mm')
    tuval.save(cikis, optimize=True)


def main():
    arg = sys.argv[1:]
    serit = '--serit' in arg
    secili = [a for a in arg if not a.startswith('--')] or ['e']
    os.makedirs(HEDEF, exist_ok=True)
    for cins in secili:
        klasor = os.path.join(KLIP, f'{cins}-pantolonBel')
        kap = json.load(open(os.path.join(klasor, 'kaplama.json'), encoding='utf-8'))
        # Okuma noktası: yakın çekim ve 2,95 sn karesi (zemin rengi ölçümü etkilemez; gece zemini kullanılır)
        okuma = {'yakin_cekim': okuma_olc(zemine(os.path.join(klasor, 'oku.png'), 'gece').convert('RGB'), kap['olcum_oku']),
                 'kare_2_95': okuma_olc(zemine(os.path.join(klasor, f'{SONUC:04d}.png'), 'gece').convert('RGB'), kap['olcum_kare']),
                 'kesit_cevresi_cm': kap['cevre_tam'], 'balon': f"{kap['cevre']} cm"}
        json.dump(okuma, open(os.path.join(klasor, 'okuma.json'), 'w', encoding='utf-8', newline=''), ensure_ascii=False, indent=1)
        for ad, o in okuma.items():
            if isinstance(o, dict):
                print(f"okuma {ad}: 0 ucu {o['okunan_cm']} cm çizgisinde (98 çizgisi {o['hedef_cizgi_px']} px, uç kenarı "
                      f"{o['uc_kenari_px']} px, 1 cm = {o['cm_px']} px, sapma {o['sapma_mm']} mm)")
                if abs(o['okunan_cm'] - kap['cevre']) > 0.1 + abs(kap['cevre_tam'] - kap['cevre']):
                    raise SystemExit(f'okuma noktası kaymış: {ad} {o["okunan_cm"]} cm, balon {kap["cevre"]} cm')
        for tema in TEMALAR:
            ham, temiz, fps = kareler(klasor, tema, kap)
            ad = os.path.join(HEDEF, f'pantolon-beli-{tema}')
            for tur, crf in (('webm', 26), ('mp4', 19)):
                while True:
                    boy = kodla(ham, fps, f'{ad}.{tur}', tur, crf)
                    if boy <= SINIR or crf >= 51:
                        break
                    crf += 2
                if boy > SINIR:
                    raise SystemExit(f'{ad}.{tur} {boy // 1024} KB > 150 KB')
                print(f'{os.path.basename(ad)}.{tur}: {boy / 1024:.0f} KB (crf {crf})')
            ham[SONUC + 1].save(f'{ad}.jpg', quality=84, optimize=True, progressive=True)
            temiz[SONUC].save(f'{ad}-sonuc.jpg', quality=84, optimize=True, progressive=True)
            zemine(os.path.join(klasor, 'durus.png'), tema).convert('RGB').save(f'{ad}-durus.jpg', quality=86, optimize=True, progressive=True)
            oku = zemine(os.path.join(klasor, 'oku.png'), tema).convert('RGB')
            oku.save(f'{ad}-oku.jpg', quality=88, optimize=True, progressive=True)
            for ek in ('.jpg', '-durus.jpg', '-oku.jpg', '-sonuc.jpg'):
                print(f'{os.path.basename(ad)}{ek}: {os.path.getsize(ad + ek) / 1024:.0f} KB')
            if serit:
                os.makedirs(ONAY, exist_ok=True)
                y = os.path.join(ONAY, f'f2-pantolon-beli-klip-{tema}.png')
                serit_yap(tema, ham, oku, y)
                print('şerit', os.path.relpath(y, os.path.join(KOK, '..', '..')))


if __name__ == '__main__':
    main()
