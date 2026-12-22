#!/usr/bin/env python3
"""Paketli ürünlerin ortak tür görselleri (1.20.2; kullanıcı kararı 22 Aralık: ambalaj fotoğrafı yok, bütün ürünler
ambalajsız, tek tip, türünü doğru gösteren ortak görselle).

Girdi: tools/veri/urun-tur.json "gorseller" (kaynak dosya, lisans, işlem adımları) ve img/yemek/ altındaki lisanslı fotoğraflar
(Pexels, Unsplash, CC0, kamu malı; docs/gorsel/KAYNAKLAR.md). Çıktı: img/urun/tur/<görsel>.webp (320×320, saydam, en çok 24 KB).

Her görsel aynı adımlardan geçer: kaynağın eski gölgesi atılır, varsa "islem" adımları uygulanır (kırpma, garnitürü çıkarma),
konu saydam kenardan kırpılır, uzun kenarı kadrajın %84'üne küçültülür (hiç büyütülmez), parlaklık hafifçe eşitlenir, altına aynı
yumuşak gölge düşer. "uretim" alanı olan görseller (icecek-*) başka yerde üretilir, bu araç dokunmaz.

Kullanım (depo kökünden; Pillow, numpy, scipy): python3 tools/urun-tur-gorsel.py [görsel ...]
"""
import io
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOZLUK = os.path.join(KOK, 'tools', 'veri', 'urun-tur.json')
CIKTI = os.path.join(KOK, 'img', 'urun', 'tur')
W, ORAN, SINIR = 320, 0.84, 24 * 1024


def bolge(bicim, boy, yumusak=1.2):
    """Çokgen ([[x, y], …]) ya da elips ({"e": [cx, cy, rx, ry, açı]}) maskesi, 0..1, yumuşak kenarlı."""
    h, w = boy
    if isinstance(bicim, dict):
        cx, cy, rx, ry, *a = bicim['e']
        t = np.deg2rad(a[0] if a else 0)
        yy, xx = np.mgrid[0:h, 0:w]
        x, y = xx - cx, yy - cy
        u, v = x * np.cos(t) + y * np.sin(t), -x * np.sin(t) + y * np.cos(t)
        d = np.sqrt((u / rx) ** 2 + (v / ry) ** 2)
        return np.clip((1 - d) * min(rx, ry) / (2 * yumusak) + 0.5, 0, 1)
    im = Image.new('L', (w, h), 0)
    ImageDraw.Draw(im).polygon([tuple(p) for p in bicim], fill=255)
    return nd.gaussian_filter(np.asarray(im) / 255.0, yumusak)


def doygunluk(rgb):
    en, az = rgb.max(-1), rgb.min(-1)
    return (en - az) / np.maximum(en, 1e-3)


def uygula(rgb, a, adim):
    """Tek işlem adımı; rgb 0..1, a 0..1. Dönen (rgb, a)."""
    boy = a.shape
    tur = adim['is']
    if tur == 'tut':  # yalnız bu bölge(ler) kalır
        m = np.zeros(boy)
        for b in adim['bolge']:
            m = np.maximum(m, bolge(b, boy))
        return rgb, a * m
    if tur == 'cikar':
        for b in adim['bolge']:
            a = a * (1 - bolge(b, boy))
        return rgb, a
    if tur == 'doygun':  # beyaz tabaktan renkli yiyeceği ayırır
        s = nd.gaussian_filter(doygunluk(rgb), 1.5)
        m = (s > adim['esik']) & (a > 0.5)
        if 'parlak' in adim:
            m &= nd.gaussian_filter(rgb.max(-1), 1.5) > adim['parlak']
        if 'kirmizi' in adim:  # yeşil garnitürü dışarıda bırakır: R - G farkı
            m &= nd.gaussian_filter(rgb[..., 0] - rgb[..., 1], 1.5) > adim['kirmizi']
        m = nd.binary_opening(m, iterations=adim.get('ac', 2))
        m = nd.binary_closing(m, iterations=adim.get('kapat', 4))
        if adim.get('doldur', True):
            m = nd.binary_fill_holes(m)
        et, n = nd.label(m)
        if n:
            alan = nd.sum(m, et, range(1, n + 1))
            m = np.isin(et, [i + 1 for i, x in enumerate(alan) if x >= adim.get('enAz', 1500)])
        m = nd.binary_erosion(m, iterations=1)
        return rgb, a * nd.gaussian_filter(m.astype(float), 1.0)
    if tur == 'klon':  # bölgeyi komşu dokuyla örter (nane yaprağı gibi garnitür)
        m = nd.gaussian_filter(bolge(adim['bolge'][0], boy), adim.get('yumusak', 5))[..., None]
        k = np.roll(rgb, (-adim['kay'][1], -adim['kay'][0]), axis=(0, 1))
        return rgb * (1 - m) + k * m, a
    if tur == 'dolgu':  # düz yüzeydeki garnitürü çevresinin rengiyle doldurur (yoğurdun üstündeki nane)
        m = np.zeros(boy)
        for b in adim['bolge']:
            m = np.maximum(m, bolge(b, boy))
        gecerli = ((m < 0.02) & (a > 0.9)).astype(float)
        if 'sinir' in adim:
            gecerli = gecerli * (bolge(adim['sinir'], boy) > 0.98)
        t, d = np.zeros_like(rgb), np.zeros(boy)
        for s in (6, 12, 25, 50, 90):  # yakın komşu önce, uzak komşu yalnız yakını olmayana
            ag = nd.gaussian_filter(gecerli, s)
            k = np.stack([nd.gaussian_filter(rgb[..., i] * gecerli, s) for i in range(3)], -1)
            u = np.clip(1 - d * 4, 0, 1)
            t += k * u[..., None]
            d += ag * u
        t /= np.maximum(d, 1e-6)[..., None]
        m = nd.gaussian_filter(m, 3)[..., None]
        return rgb * (1 - m) + t * m, a
    if tur == 'opak':  # dekupenin yanlışlıkla kopardığı parça geri gelir (önce, rengini çevresinden alan "dolgu" ile)
        m = np.zeros(boy)
        for b in adim['bolge']:
            m = np.maximum(m, bolge(b, boy))
        return rgb, np.maximum(a, m)
    if tur == 'yumusat':
        m = nd.gaussian_filter(bolge(adim['bolge'][0], boy), 3)[..., None]
        b = np.stack([nd.gaussian_filter(rgb[..., i], adim['r']) for i in range(3)], -1)
        return rgb * (1 - m) + b * m, a
    if tur == 'kaydir':  # ayrı duran parçayı yaklaştırır
        x0, y0, x1, y1 = adim['kutu']
        dx, dy = adim['kay']
        pr, pa = rgb[y0:y1, x0:x1].copy(), a[y0:y1, x0:x1].copy()
        a = a.copy(); rgb = rgb.copy()
        a[y0:y1, x0:x1] = 0
        ya, xa = slice(y0 + dy, y1 + dy), slice(x0 + dx, x1 + dx)
        alt = a[ya, xa]
        t = pa + alt * (1 - pa)
        rgb[ya, xa] = np.where(t[..., None] > 0, (pr * pa[..., None] + rgb[ya, xa] * (alt * (1 - pa))[..., None]) / np.maximum(t, 1e-6)[..., None], rgb[ya, xa])
        a[ya, xa] = t
        return rgb, a
    if tur == 'bilesen':  # en büyük n parça
        m = a > 0.5
        et, n = nd.label(m)
        alan = nd.sum(m, et, range(1, n + 1))
        tut = np.argsort(alan)[::-1][:adim['n']] + 1
        genis = nd.binary_dilation(np.isin(et, tut), iterations=2)
        return rgb, a * genis
    if tur == 'beyaz':  # örnek bölge nötr olur (beyaz dengesi)
        m = bolge(adim['bolge'][0], boy) > 0.5
        o = rgb[m].mean(0)
        return np.clip(rgb * (o.mean() / np.maximum(o, 1e-3)), 0, 1), a
    if tur == 'renk':  # doygunluk oranı ve isteğe bağlı kanal kazancı (rengi kaymış fotoğraf doğal tonuna döner)
        g = (rgb @ np.array([0.2126, 0.7152, 0.0722]))[..., None]
        return np.clip((g + (rgb - g) * adim['doygunluk']) * np.array(adim.get('rgb', [1, 1, 1])), 0, 1), a
    if tur == 'ton':  # parlaklığa göre koyudan açığa tek renk ailesi (camgöbeğine kaymış çikolata yüzeyi)
        g = np.clip(rgb @ np.array([0.33, 0.34, 0.33]), 0, 1)
        k = np.array(adim['renkler'])
        yer = np.linspace(0, 1, len(k))
        return np.stack([np.interp(g, yer, k[:, i]) for i in range(3)], -1), a
    if tur == 'kazanc':
        return np.clip(np.power(rgb, adim.get('gama', 1)) * np.array(adim['rgb']), 0, 1), a
    raise ValueError(tur)


def isle(kayit):
    im = Image.open(os.path.join(KOK, kayit['kaynakDosya'])).convert('RGBA')
    x = np.asarray(im).astype(float) / 255
    rgb, a = x[..., :3].copy(), np.clip((x[..., 3] - 0.45) / 0.55, 0, 1)  # eski gölge (≤ 0,45) atılır
    if not kayit.get('cam'):  # dekupede yarı saydam kalmış iç alan (beyaz ekmek içi, porselen) koyu zeminde lekelenir: opak olur
        ic = nd.binary_erosion(nd.binary_closing(x[..., 3] > 0.5, iterations=2), iterations=4)
        a = np.maximum(a, nd.gaussian_filter(ic.astype(float), 1.2) * (x[..., 3] > 0.5))
    for adim in kayit.get('islem', []):
        rgb, a = uygula(rgb, a, adim)
    ys, xs = np.where(a > 0.35)
    x0, x1, y0, y1 = max(0, xs.min() - 1), xs.max() + 2, max(0, ys.min() - 1), ys.max() + 2
    rgb, a = rgb[y0:y1, x0:x1], a[y0:y1, x0:x1]
    # Hafif parlaklık eşitlemesi: koyu ve soluk kareler ortak seviyeye biraz yaklaşır, renk değişmez
    m = a > 0.8
    parlak = (rgb[m] @ np.array([0.2126, 0.7152, 0.0722])).mean()
    rgb = np.clip(rgb * np.clip((0.52 / max(parlak, 0.05)) ** 0.3, 0.92, kayit.get('enParlak', 1.18)), 0, 1)
    hedef = round(W * ORAN)
    olcek = hedef / max(a.shape)
    if olcek > 1:
        raise ValueError(f"{kayit['kaynakDosya']}: konu {max(a.shape)} px, büyütmek gerekirdi")
    w, h = max(1, round(a.shape[1] * olcek)), max(1, round(a.shape[0] * olcek))
    on = Image.fromarray((np.dstack([rgb * a[..., None], a]) * 255 + 0.5).astype('uint8'), 'RGBA')  # ön çarpılmış
    kanal = [np.asarray(k.resize((w, h), Image.LANCZOS)).astype(float) / 255 for k in on.split()]
    al = np.clip(kanal[3], 0, 1)
    kr = np.clip(np.dstack(kanal[:3]) / np.maximum(al, 1e-3)[..., None], 0, 1)
    konu = Image.fromarray((np.dstack([kr, al]) * 255 + 0.5).astype('uint8'), 'RGBA')
    konu = Image.merge('RGBA', (*konu.convert('RGB').filter(ImageFilter.UnsharpMask(0.8, 45, 2)).split(), konu.getchannel('A')))
    ox, oy = (W - w) // 2, (W - h) // 2 - 3
    # Ortak zemin gölgesi: hep aynı yönde (biraz sağa, aşağıya), aynı yumuşaklıkta
    sil = Image.new('L', (W, W), 0)
    sil.paste(konu.getchannel('A'), (ox, oy))
    s = np.asarray(sil).astype(float) / 255
    s = np.roll(s, (8, 3), axis=(0, 1))
    s = 0.24 * nd.gaussian_filter(s, 7) + 0.10 * nd.gaussian_filter(np.roll(s, (-4, -1), axis=(0, 1)), 2.5)
    tuval = Image.fromarray(np.dstack([np.full((W, W), 18), np.full((W, W), 16), np.full((W, W), 14), s * 255]).astype('uint8'), 'RGBA')
    ust = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    ust.paste(konu, (ox, oy))
    return Image.alpha_composite(tuval, ust)


def kaydet(im, yol):
    for q in (90, 86, 82, 78, 74, 70, 64, 58, 50, 42):
        b = io.BytesIO()
        im.save(b, 'WEBP', quality=q, method=6, alpha_quality=90 if q > 60 else 70)
        if b.tell() <= SINIR:
            break
    with open(yol, 'wb') as f:
        f.write(b.getvalue())
    return b.tell(), q


def main():
    with open(SOZLUK, encoding='utf-8') as f:
        g = json.load(f)['gorseller']
    os.makedirs(CIKTI, exist_ok=True)
    adlar = sys.argv[1:] or [k for k, v in g.items() if not v.get('uretim')]
    top = 0
    for ad in adlar:
        b, q = kaydet(isle(g[ad]), os.path.join(CIKTI, ad + '.webp'))
        top += b
        print(f'{ad}: {b / 1024:.1f} KB (kalite {q})')
    print(f'{len(adlar)} görsel, {top / 1024:.0f} KB')


if __name__ == '__main__':
    main()
