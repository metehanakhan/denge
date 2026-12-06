"""Sıra 17: klip_olcu.py karelerini uygulamaya hazır dosyalara çevirir (pilot paketleyicisiyle aynı hat).

  python tools/manken/klip_olcu_paketle.py [boyun gogus ...] [--serit]

Girdi: cikti/klip/e-<bölge>/0000–0095.png, oku.png (şeffaf) + kaplama.json
Her tema için (gece koyu zemin, gun açık zemin; pilotla aynı renkler):
  medya/beden/<ad>-<tema>.webm      VP9, sessiz, 720×720, 30 kare/sn, döngü (≤ 150 KB, KARARLAR 4)
  medya/beden/<ad>-<tema>.mp4       H.264 yedeği, faststart (≤ 150 KB)
  medya/beden/<ad>-<tema>.jpg       poster: uçlar buluşmuş, değer balonu
  medya/beden/<ad>-<tema>-bul.jpg   ölçüm modu "Bul" adımı: kamera yerinde, şerit yok (kare 17)
  medya/beden/<ad>-<tema>-oku.jpg   ölçüm modu "Oku" adımı: 0 ucunun yakın çekimi (kesit çevresi çizgisinin üstünde)
  medya/beden/<ad>-<tema>-sonuc.jpg cetvel ekranının küçük görseli: uçlar buluşmuş, balonsuz (mankenin sayısı
                                    kullanıcının kendi ölçüsünün üstünde görünmesin)
Balon: mankenin kesit çevresi; tam sayıya 0,05 cm'den uzaksa bir ondalık ("17,8 cm"), mezurada okunan sayıyla aynı.
Okuma noktası denetimi (pilotla aynı yöntem, render pikselinden): 0 ucunun solundaki son 5 tam santimetre çizgisi;
balondan 0,15 cm'den büyük sapmada hata. Sonuç cikti/klip/e-<bölge>/okuma.json; özet (nirengi noktaları, kesit
çizgisi, okuma) cikti/klip/ozet.json; js/olcumIcerik.js BEDEN_BUL bloğu bu özetten yeniden yazılır (elle konum yok).
--serit: onay kare şeridi docs/tasarim/onay/sira17/klip-<ad>-<gece|gun>.png (0,30 / 1,20 / 2,20 / 2,95 sn + yakın çekim).
Gerekenler: Pillow, imageio-ffmpeg.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import klip_pantolon_paketle as P  # noqa: E402
from PIL import Image  # noqa: E402

KOK = P.KOK
ONAY = os.path.normpath(os.path.join(KOK, '..', '..', 'docs', 'tasarim', 'onay', 'sira17'))
# Dosya adı (uygulamadaki BEDEN_KLIP ile aynı; kullanıcıya görünen ad: "kol" bölgesi Pazu)
AD = {'boyun': 'boyun', 'omuz': 'omuz', 'gogus': 'gogus', 'kol': 'pazu', 'onkol': 'on-kol', 'bilek': 'bilek',
      'karin': 'karin', 'kalca': 'kalca', 'uyluk': 'uyluk', 'baldir': 'baldir'}
TOLERANS = 0.15   # cm


def balon_yazi(c):
    return f'{round(c)} cm' if abs(c - round(c)) < 0.05 else f'{c:.1f}'.replace('.', ',') + ' cm'


def egri_okuma(o, olcum, W):
    """o: okuma_olc sonucu (bulunan çizgiler ve uç kenarı, px); olcum: kaplama izdüşümleri (0–1)."""
    iz = sorted((int(k), v[0] * W) for k, v in olcum['cizgi'].items())
    bul = {int(k): v for k, v in o['cizgiler_px'].items()}
    kayma = sum(bul[c] - x for c, x in iz if c in bul) / len(bul)
    kenar = o['uc_kenari_px'] - kayma
    for (c0, x0), (c1, x1) in zip(iz, iz[1:]):
        if x0 <= kenar <= x1:
            return {'egri_okunan_cm': round(c0 + (kenar - x0) / (x1 - x0), 3), 'cizgi_kaymasi_px': round(kayma, 2)}
    raise RuntimeError('uç kenarı izdüşüm çizgilerinin dışında')


def kareler(klasor, tema, kap):
    """Pilotun kareler()'i; balon yazısı ondalıklı olabilir."""
    kap = {**kap, 'cevre': balon_yazi(kap['cevre_tam']).removesuffix(' cm')}
    return P.kareler(klasor, tema, kap)


def js_yaz(ozet):
    """js/olcumIcerik.js'teki BEDEN_BUL bloğunu özetten yazar (bölge sırası AD ile aynı)."""
    yol = os.path.normpath(os.path.join(KOK, '..', '..', 'js', 'olcumIcerik.js'))
    s = open(yol, encoding='utf-8').read()
    bas = s.index('export const BEDEN_BUL = {') + len('export const BEDEN_BUL = {')
    son = s.index('\n};', bas)
    sayi = lambda x: f'{x:.4f}'.rstrip('0').rstrip('.')
    satirlar = []
    for b in AD:
        if b not in ozet:
            continue
        o = ozet[b]
        isr = ', '.join(f"['{ad}', {sayi(x)}, {sayi(y)}]" for ad, x, y in o['isaret'])
        cz = f"[{', '.join(sayi(x) for x in o['cizgi'])}]" if o.get('cizgi') else 'null'
        satirlar.append(f'  {b}: {{ isaret: [{isr}], cizgi: {cz} }},')
    s = s[:bas] + '\n' + '\n'.join(satirlar) + s[son:]
    open(yol, 'w', encoding='utf-8', newline='').write(s)
    print('BEDEN_BUL', len(satirlar), 'bölge: js/olcumIcerik.js')


def main():
    arg = sys.argv[1:]
    serit = '--serit' in arg
    secili = [a for a in arg if not a.startswith('--')] or list(AD)
    os.makedirs(P.HEDEF, exist_ok=True)
    ozet_yol = os.path.join(P.KLIP, 'ozet.json')
    ozet = json.load(open(ozet_yol, encoding='utf-8')) if os.path.exists(ozet_yol) else {}
    for b in secili:
        klasor = os.path.join(P.KLIP, f'e-{b}')
        kap = json.load(open(os.path.join(klasor, 'kaplama.json'), encoding='utf-8'))
        hedef = kap['cevre_tam']
        son = math.ceil(hedef) - 1                       # 0 ucunun solundaki en büyük tam santimetre çizgisi
        # Son 3 çizgi (2 cm): uzuvlarda şerit yakın çekimde kıvrılır; 4–5 çizgiye doğru uydurmak ön kolda 1,6 mm
        # sapma veriyordu (geometri değil ölçüm yöntemi). Gövdede de aynı yöntem.
        cizgiler = range(son - 2, son + 1)
        okuma = {'kesit_cevresi_cm': hedef, 'balon': balon_yazi(hedef)}
        for ad, png, olc in (('yakin_cekim', 'oku.png', 'olcum_oku'), ('kare_2_95', f'{P.SONUC:04d}.png', 'olcum_kare')):
            try:
                o = P.okuma_olc(P.zemine(os.path.join(klasor, png), 'gece').convert('RGB'), kap[olc], hedef, cizgiler)
            except (RuntimeError, KeyError) as h:
                o = {'hata': str(h)}
            okuma[ad] = o
            if 'hata' in o:
                print(f'{b} okuma {ad}: ölçülemedi ({o["hata"]})')
                continue
            print(f"{b} okuma {ad}: 0 ucu {o['okunan_cm']} cm çizgisinde (hedef {hedef:.2f}; 1 cm = {o['cm_px']} px, "
                  f"sapma {o['sapma_mm']} mm)")
            if abs(o['okunan_cm'] - hedef) > TOLERANS:
                # Dar kıvrımda (bilek) çizgi aralığı uca doğru büyür; doğruya uydurma uçta sapar. Eğri yöntem: bulunan
                # çizgilerin render pikseli ile Blender izdüşümü arasındaki kayma ölçülür (≤ 1,5 px olmalı: çizgiler
                # geometrinin dediği yerde), uç kenarı izdüşümü çizgileri arasında parça parça doğrusal okunur.
                e = egri_okuma(o, kap[olc], 720)
                o.update(e)
                print(f"{b} okuma {ad} (eğri): {e['egri_okunan_cm']} cm, çizgi kayması {e['cizgi_kaymasi_px']} px")
                if abs(e['cizgi_kaymasi_px']) <= 1.5 and abs(e['egri_okunan_cm'] - hedef) <= TOLERANS:
                    continue
            if abs(o['okunan_cm'] - hedef) > TOLERANS:
                raise SystemExit(f'{b}: okuma noktası kaymış: {ad} {o["okunan_cm"]} cm, balon {okuma["balon"]}')
        if 'hata' in okuma['yakin_cekim']:
            raise SystemExit(f'{b}: yakın çekimde okuma noktası ölçülemedi')
        json.dump(okuma, open(os.path.join(klasor, 'okuma.json'), 'w', encoding='utf-8', newline=''), ensure_ascii=False, indent=1)
        if '--okuma' in arg:                             # yalnız okuma denetimi (kodlama yok)
            ozet.setdefault(b, {})['okuma'] = {k: v.get('okunan_cm') for k, v in okuma.items() if isinstance(v, dict)}
            continue
        ad = AD[b]
        ozet[b] = {'ad': ad, 'cevre': round(hedef, 2), 'balon': okuma['balon'], 'isaret': kap.get('isaret', []),
                   'cizgi': kap.get('cizgi'), 'okuma': {k: v.get('okunan_cm') for k, v in okuma.items() if isinstance(v, dict)},
                   'kb': {}}
        for tema in P.TEMALAR:
            ham, temiz, fps = kareler(klasor, tema, kap)
            yol = os.path.join(P.HEDEF, f'{ad}-{tema}')
            for tur, crf in (('webm', 26), ('mp4', 19)):   # pilotla aynı başlangıç
                while True:
                    boy = P.kodla(ham, fps, f'{yol}.{tur}', tur, crf)
                    if boy <= P.SINIR or crf >= 51:
                        break
                    crf += 2
                if boy > P.SINIR:
                    raise SystemExit(f'{yol}.{tur} {boy // 1024} KB > 150 KB')
                ozet[b]['kb'][f'{tema}.{tur}'] = round(boy / 1024)
                print(f'{ad}-{tema}.{tur}: {boy / 1024:.0f} KB (crf {crf})')
            ham[P.SONUC + 1].save(f'{yol}.jpg', quality=84, optimize=True, progressive=True)
            temiz[kap['bul_kare']].save(f'{yol}-bul.jpg', quality=84, optimize=True, progressive=True)
            temiz[P.SONUC].save(f'{yol}-sonuc.jpg', quality=84, optimize=True, progressive=True)
            oku = P.zemine(os.path.join(klasor, 'oku.png'), tema).convert('RGB')
            oku.save(f'{yol}-oku.jpg', quality=88, optimize=True, progressive=True)
            for ek in ('.jpg', '-bul.jpg', '-oku.jpg', '-sonuc.jpg'):
                ozet[b]['kb'][f'{tema}{ek}'] = round(os.path.getsize(yol + ek) / 1024)
            if serit:
                os.makedirs(ONAY, exist_ok=True)
                s = os.path.join(ONAY, f'klip-{ad}-{tema}.png')
                P.serit_yap(tema, ham, oku, s)
                print('şerit', os.path.relpath(s, os.path.join(KOK, '..', '..')))
        json.dump(ozet, open(ozet_yol, 'w', encoding='utf-8', newline=''), ensure_ascii=False, indent=1)
    if '--okuma' not in arg:
        js_yaz(ozet)


if __name__ == '__main__':
    main()
