#!/usr/bin/env python3
"""DURDURULDU (kullanıcı kararı, 22 Aralık 2026): marka ve market görselleri uygulamadan çıkarıldı; bu araç çalışmaz.

Elle seçilmiş ürün görselleri (18 Aralık 2026; kullanıcı: "el gözükmesin, tek ürün gözüken, masa gözükmesin").

tools/veri/gorsel-secim.json: kayıt kimliği → kaynak görsel (marka sitesi ya da market ürün görseli). Bu araç kaynağı
urun-kaynak/secim/ önbelleğinden alır (yoksa adresinden indirir), zemini siler ve img/urun/secim/<kimlik>.webp yazar:
en uzun kenar 320 px, saydam, ürünün kutusuna kırpılmış. node tools/paketli-uret.mjs seçimi manifestin üstüne uygular.

Zemin: kaynak zaten saydamsa alfa kanalı kullanılır; değilse kenardan başlayan dolguyla yalnız kenara bağlı açık renkli
düz zemin silinir (ürünün içindeki beyaz ve cam parlaması korunur), kenar 1 px yumuşatılır.
Kullanım (depo kökünden): python tools/urun-secim.py [kimlik ...]
"""
import json, os, sys, time, urllib.request

KARAR = ('Durduruldu (kullanıcı kararı, 22 Aralık 2026): market ve marka görselleri lisanssız olduğu için uygulamadan çıkarıldı. '
         'Ürünler türlerinin ortak görselini alır: tools/veri/urun-tur.json, tools/urun-tur-gorsel.py. '
         'Bu araç market görselini geri getireceği için çalışmaz.')

if __name__ == '__main__':
    sys.exit(KARAR)

import numpy as np
from PIL import Image, ImageFilter

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SECIM = os.path.join(KOK, 'tools', 'veri', 'gorsel-secim.json')
ONBELLEK = os.path.join(KOK, 'urun-kaynak', 'secim')
CIKTI = os.path.join(KOK, 'img', 'urun', 'secim')
KUTU = 320


def kenar_dolgu(a, esik=236, ton=14):
    """Kenara bağlı, açık ve renksiz pikseller (4-komşu yayılım)."""
    mn, mx = a.min(axis=2), a.max(axis=2)
    acik = (mn >= esik) & ((mx - mn) <= ton)
    ulas = np.zeros_like(acik)
    ulas[0, :], ulas[-1, :], ulas[:, 0], ulas[:, -1] = acik[0, :], acik[-1, :], acik[:, 0], acik[:, -1]
    while True:
        y = ulas.copy()
        y[1:, :] |= ulas[:-1, :]
        y[:-1, :] |= ulas[1:, :]
        y[:, 1:] |= ulas[:, :-1]
        y[:, :-1] |= ulas[:, 1:]
        y &= acik
        if (y == ulas).all():
            return ulas
        ulas = y


def satir_doldur(on):
    """Her satırda en sol ve en sağ ön plan pikseli arası ön plan: şişe her satırda tek aralıktır; kenara değen beyaz
    etikete sızan dolgu böylece geri kapanır."""
    var = on.any(axis=1)
    ilk = np.where(var, on.argmax(axis=1), 0)
    son = np.where(var, on.shape[1] - 1 - on[:, ::-1].argmax(axis=1), -1)
    x = np.arange(on.shape[1])
    return (x[None, :] >= ilk[:, None]) & (x[None, :] <= son[:, None])


def isle(kaynak, hedef, esik=236, alt=0.0, satir=True, govde=None):
    """esik: zemin sayılacak en koyu açık ton (beyaz etiketli üründe yükseltilir); alt: kaynağın alttan kesilen payı
    (zemin yansıması); satir: tek şişe ya da kutu (satır başına tek aralık), paket görselinde kapalı; govde: [üst, alt]
    satır payı, ürünün sütun aralığı bu satırlardan ölçülür ve dışı silinir (şişenin yanına düşen zemin gölgesi)."""
    im = Image.open(kaynak)
    if alt:
        im = im.crop((0, 0, im.width, round(im.height * (1 - alt))))
    if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getchannel('A').getextrema()[0] < 16:
        rgba = im.convert('RGBA')
    else:
        rgb = im.convert('RGB')
        rgb.thumbnail((900, 900), Image.LANCZOS)
        zemin = kenar_dolgu(np.asarray(rgb), esik=esik, ton=6 if esik >= 248 else 14)
        if govde:
            h = zemin.shape[0]
            on = ~zemin[round(h * govde[0]):round(h * govde[1])]
            sut = np.where(on.any(axis=0))[0]
            if len(sut):
                zemin[:, :sut[0]] = True
                zemin[:, sut[-1] + 1:] = True
        if satir:
            zemin = ~satir_doldur(~zemin)
        # Maske 1 px içeri çekilir: kenardaki açık hale (streç ambalaj, kenar yumuşatması) koyu temada görünmesin
        alfa = Image.fromarray(np.where(zemin, 0, 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
        rgba = rgb.convert('RGBA')
        rgba.putalpha(alfa)
    kutu = rgba.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()
    if kutu:
        m = 2
        rgba = rgba.crop((max(0, kutu[0] - m), max(0, kutu[1] - m), min(rgba.width, kutu[2] + m), min(rgba.height, kutu[3] + m)))
    o = KUTU / max(rgba.size)
    rgba = rgba.resize((max(1, round(rgba.width * o)), max(1, round(rgba.height * o))), Image.LANCZOS)
    rgba.save(hedef, 'WEBP', quality=82, method=6, alpha_quality=85)
    return rgba.size


def main():
    secim = json.load(open(SECIM, encoding='utf-8'))['secim']
    os.makedirs(ONBELLEK, exist_ok=True)
    os.makedirs(CIKTI, exist_ok=True)
    adlar = sys.argv[1:] or list(secim)
    for k in adlar:
        s = secim[k]
        hedef = os.path.join(CIKTI, k + '.webp')
        if s.get('gorsel', 1) is None:
            if os.path.exists(hedef):
                os.remove(hedef)
            print(k, 'görsel kaldırıldı (ambalaj kartı)')
            continue
        yerel = os.path.join(ONBELLEK, s['dosya'])
        if not os.path.exists(yerel):
            if not str(s.get('url', '')).startswith('https://'):
                print(k, 'kaynak yok:', s['dosya'])
                continue
            r = urllib.request.urlopen(urllib.request.Request(s['url'], headers={'User-Agent': 'Mozilla/5.0'}), timeout=30)
            open(yerel, 'wb').write(r.read())
            time.sleep(0.5)
        boy = isle(yerel, hedef, esik=s.get('esik', 236), alt=s.get('alt', 0.0), satir=s.get('satir', True), govde=s.get('govde'))
        print(k, boy, os.path.getsize(hedef), 'bayt')


if __name__ == '__main__':
    main()
