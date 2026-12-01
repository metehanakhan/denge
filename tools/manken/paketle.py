"""3. adım: render çıktılarını uygulamaya paketler.
  img/manken/<id>.webp       12 açılık şerit (480×768 kare, yatayda 12 kare), şeffaf zemin
  img/manken/yakin/*.webp    bölge yakın çekimleri (doğru / yanlış), 720×540
  img/manken/manken.json     kamera, varyant çevreleri ve 3B halka elipsleri, yakın çekim işaretleri
  docs/tasarim/vucut3d/      karşılaştırma görselleri ve dogrulama.md
Çalıştır: python tools/manken/paketle.py
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geometri as G  # noqa: E402

KOK = os.path.abspath(os.path.join(G.KOK, '..', '..'))
CIKTI = os.path.join(G.KOK, 'cikti')
RENDER = os.path.join(CIKTI, 'render')
HEDEF = os.path.join(KOK, 'img', 'manken')
DOC = os.path.join(KOK, 'docs', 'tasarim', 'vucut3d')
KALITE_SERIT, KALITE_YAKIN = 74, 80
ADLAR = {'boyun': 'Boyun', 'omuz': 'Omuz', 'gogus': 'Göğüs', 'kol': 'Pazu', 'onkol': 'Ön kol', 'bilek': 'Bilek',
         'bel': 'Bel', 'karin': 'Karın', 'kalca': 'Kalça', 'uyluk': 'Uyluk', 'baldir': 'Baldır'}


def kb(yol):
    return os.path.getsize(yol) / 1024


def yaz_font(boy):
    for f in ('C:/Windows/Fonts/segoeui.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, boy)
    return ImageFont.load_default()


def main():
    geo = json.load(open(os.path.join(CIKTI, 'geo.json'), encoding='utf-8'))
    izd = json.load(open(os.path.join(RENDER, 'izdusum.json'), encoding='utf-8'))
    os.makedirs(os.path.join(HEDEF, 'yakin'), exist_ok=True)
    os.makedirs(DOC, exist_ok=True)
    boyut = {'serit': [], 'yakin': []}

    # ---- şeritler
    for v in geo['varyantlar']:
        kareler = [Image.open(os.path.join(RENDER, f"{v['id']}-{k:02d}.png")) for k in range(12)]
        w, h = kareler[0].size
        s = Image.new('RGBA', (w * 12, h), (0, 0, 0, 0))
        for k, im in enumerate(kareler):
            s.paste(im, (k * w, 0))
        yol = os.path.join(HEDEF, v['id'] + '.webp')
        s.save(yol, 'WEBP', quality=KALITE_SERIT, method=6, alpha_quality=80)
        boyut['serit'].append(kb(yol))

    # ---- yakın çekimler
    yakin = {}
    for ad, bilgi in izd['yakin'].items():
        im = Image.open(os.path.join(RENDER, ad + '.png'))
        yol = os.path.join(HEDEF, 'yakin', ad + '.webp')
        im.save(yol, 'WEBP', quality=KALITE_YAKIN, method=6, alpha_quality=80)
        boyut['yakin'].append(kb(yol))
        cins, bolge, hal = ad.split('-')
        yakin.setdefault(cins, {}).setdefault(bolge, {})[hal] = {
            'tur': bilgi['tur'], 'isaret': [[a, round(p[0], 4), round(p[1], 4)] for a, p in bilgi['isaret']]}

    # ---- uygulama JSON'u (halka elipsleri MakeHuman cm koordinatında: merkez, a·e1, b·e2)
    varyantlar = {'e': [], 'k': []}
    for v in geo['varyantlar']:
        el = {}
        for b in G.BOLGE_SIRA:
            e = v['bolge'][b]['elips']
            el[b] = [round(x, 2) for x in e['merkez'] + [e['a'] * c for c in e['e1']] + [e['b'] * c for c in e['e2']]]
        varyantlar[v['cins']].append({'id': v['id'], 'bki': v['bki'], 'cevre': {b: round(v['bolge'][b]['cevre'], 1) for b in G.BOLGE_SIRA}, 'elips': el})
    veri = {'surum': 1, 'kaynak': 'MakeHuman CC0 (docs/LISANSLAR.md)', 'kamera': izd['kamera'], 'varyantlar': varyantlar,
            'yakin': yakin, 'kontrol': izd['govde'].get('e00', {})}
    jyol = os.path.join(HEDEF, 'manken.json')
    json.dump(veri, open(jyol, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

    # ---- doğrulama tablosu
    satir = ['# Manken doğrulaması', '',
             'Model çevreleri (dışbükey zarf = mezura) başvuru eğrileriyle karşılaştırıldı. Başvuru: `a × BKİ + b` (tools/manken/geometri.py `REF`).',
             'Dayanaklar: bel — Lean ve ark., BMJ 1995;311:158 (erkek 94/102, kadın 80/88 cm ≈ BKİ 25/30); boyun — Ben-Noun ve ark., Obes Res 2001;9:470 (BKİ ≥ 25: erkek 37, kadın 34 cm); koordinatör kontrolü: erkek BKİ 34 → bel 115–125 cm. Diğer bölgeler bel ve kalçaya göre tipik oranlardan türetilmiş yaklaşık eğrilerdir. Tolerans ±%6.',
             '', '**Hacim BKİ\'si:** mesh hacmi × 1,01 g/cm³ ÷ boy². Çevreler başvuruya oturtulduğunda MakeHuman gövdesinin hacmi yüksek BKİ\'de %8–10 düşük kalır (gövde derinliği nüfus ortalamasından sığ); bu yüzden varyant etiketi çevre eşdeğeri BKİ\'dir, hacim yalnızca denetim içindir.',
             '', '**Bilinen sapmalar:** *Omuz* — manken A-pozunda (kollar 45° açık) durduğundan omuz kesiti kolları da içine alır; değer gerçek ölçümün ~%15–20 üstündedir, yalnızca halka konumu için kullanılır. *Ön kol* — MakeHuman\'da ön kol çevre hedefi yok; yüksek BKİ\'de %15–25 ince kalır.', '']
    for cins, ad in (('e', 'Erkek (boy 176 cm)'), ('k', 'Kadın (boy 162 cm)')):
        satir += [f'## {ad}', '', '| BKİ | Hacim BKİ | ' + ' | '.join(ADLAR[b] for b in G.BOLGE_SIRA) + ' |', '|---|---|' + '---|' * len(G.BOLGE_SIRA)]
        for v in [x for x in geo['varyantlar'] if x['cins'] == cins]:
            hucre = []
            for b in G.BOLGE_SIRA:
                m, r = v['bolge'][b]['cevre'], v['referans'][b]
                fark = (m - r) / r
                isaret = '' if abs(fark) <= G.TOLERANS else (' ⚠' if b not in ('omuz', 'onkol') else ' ◦')
                hucre.append(f'{m:.0f} / {r:.0f}{isaret}')
            satir.append(f"| {str(v['bki']).replace('.', ',')} | {str(round(v['hacim_bki'], 1)).replace('.', ',')} | " + ' | '.join(hucre) + ' |')
        satir.append('')
    satir += ['Hücre: model / başvuru (cm). ⚠ = ±%6 dışında; ◦ = bilinen sapma (yukarıda).', '',
              f"**Boyutlar:** şerit başına ortalama {sum(boyut['serit']) / len(boyut['serit']):.0f} KB (en büyük {max(boyut['serit']):.0f} KB), "
              f"toplam şerit {sum(boyut['serit']) / 1024:.1f} MB; yakın çekim ortalama {sum(boyut['yakin']) / len(boyut['yakin']):.0f} KB, toplam {sum(boyut['yakin']) / 1024:.1f} MB; "
              f"manken.json {kb(jyol):.0f} KB. Uygulama ilk açılışta yalnızca 2 şerit + JSON indirir (≈ {2 * max(boyut['serit']) + kb(jyol):.0f} KB üst sınır).", '']
    open(os.path.join(DOC, 'dogrulama.md'), 'w', encoding='utf-8').write('\n'.join(satir))

    # ---- karşılaştırma görselleri (2x): her cinsiyet için 16 seviye, önden ve 3/4
    f = yaz_font(26)
    for cins in ('e', 'k'):
        vs = [x for x in geo['varyantlar'] if x['cins'] == cins]
        for kare, ad in ((0, 'on'), (1, 'yan')):
            ims = [Image.open(os.path.join(RENDER, f"{v['id']}-{kare:02d}.png")) for v in vs]
            w, h = ims[0].size
            for zemin, tema in (((16, 24, 51), 'koyu'), ((245, 247, 252), 'acik')):
                m = Image.new('RGB', (w * 8, (h + 44) * 2), zemin)
                d = ImageDraw.Draw(m)
                for i, (im, v) in enumerate(zip(ims, vs)):
                    x, y = (i % 8) * w, (i // 8) * (h + 44)
                    m.paste(im, (x, y), im)
                    d.text((x + w // 2, y + h + 6), f"BKİ {str(v['bki']).replace('.', ',')}", fill=(238, 241, 250) if tema == 'koyu' else (14, 20, 48), font=f, anchor='mt')
                m.save(os.path.join(DOC, f'varyantlar-{cins}-{ad}-{tema}.png'), optimize=True)
    # yakın çekimler: doğru | yanlış (| 2. yanlış) yan yana
    for ad in sorted({k.rsplit('-', 1)[0] for k in izd['yakin']}):
        ims = [Image.open(os.path.join(RENDER, f'{ad}-{h}.png')) for h in ('dogru', 'yanlis', 'yanlis2') if f'{ad}-{h}' in izd['yakin']]
        w = ims[0].width
        m = Image.new('RGB', (w * len(ims) + 16 * (len(ims) - 1), ims[0].height), (16, 24, 51))
        for i, im in enumerate(ims):
            m.paste(im, (i * (w + 16), 0), im)
        m.save(os.path.join(DOC, f'yakin-{ad}.png'), optimize=True)
    print(f"şerit {len(boyut['serit'])} adet, toplam {sum(boyut['serit']) / 1024:.2f} MB, en büyük {max(boyut['serit']):.0f} KB; "
          f"yakın {len(boyut['yakin'])} adet {sum(boyut['yakin']) / 1024:.2f} MB; json {kb(jyol):.0f} KB")


if __name__ == '__main__':
    main()
