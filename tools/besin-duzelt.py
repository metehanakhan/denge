#!/usr/bin/env python3
# Besin değeri denetimini (tools/veri/besin-denetim.json) ürün manifestine (tools/veri/urun-manifest.json) uygular.
#
# Kullanım (depo kökünden):
#   python3 tools/besin-duzelt.py            → manifesti günceller
#   python3 tools/besin-duzelt.py --kontrol  → yazmaz; manifest denetimle uyuşmuyorsa 1 ile çıkar
#   sonra: node tools/paketli-uret.mjs       → js/paketli.js ve js/urunDetay.js
#
# Yalnız besin, alerjen ve beyan alanlarına dokunur; görsel alanları değişmez. Yeniden çalıştırmak zararsızdır.
# Manifest baştan üretilirse (tools/urun-indir.py, tools/urun-market.py) bu betik yeniden çalıştırılmalı.
import json
import sys

MANIFEST = 'tools/veri/urun-manifest.json'
DENETIM = 'tools/veri/besin-denetim.json'
BESIN = ('kcal', 'protein', 'yag', 'doymusYag', 'karbonhidrat', 'seker', 'lif', 'tuz')
ALANLAR = {
    'dogrulama': "'iki-kaynak' (Open Food Facts değeri Türkçe etiketle karşılaştırıldı) | 'etiket' (Türkçe market etiketi) | 'gonullu' (yalnız Open Food Facts) | 'tahmini' | 'supheli' (kaynaklar ya da tablo kendi içinde tutmuyor)",
    'dogrulamaNeden': "'tahmini' ve 'supheli' kayıtta kısa açıklama",
    'dogrulamaKaynak': 'karşılaştırılan sayfa',
    'tuzTahmin': "tuz null ise benzer ürünlerin medyanı (g); uygulama 'yaklaşık' diye göstermeli",
    'hazirlanmis': 'değerler hazırlanmış (sulu ya da sütlü) hâl için; kuru paket gramı yerine kullanılacak porsiyonlar',
    'gizle': 'kaydın uygulamada gösterilmeme nedeni',
}


def uygula(manifest, denetim):
    kayit = denetim['urunler']
    n = 0
    for u in manifest['urunler']:
        e = kayit.get(u.get('barkod') or u.get('marketKodu'))
        if not e:
            continue
        once = json.dumps(u, sort_keys=True)
        for alan, deger in (e.get('alan') or {}).items():
            if alan not in BESIN:
                raise ValueError(f'besin alanı değil: {alan}')
            u[alan] = deger
        if 'tuz' in (e.get('alan') or {}):
            u['sodyumMg'] = None if u['tuz'] is None else round(u['tuz'] * 400)
        if (e.get('alan') or {}).get('lif') is not None:
            u['lifTahmin'] = None
            u['lifKaynak'] = 'market-etiketi'
        for alan, deger in (e.get('beyan') or {}).items():
            u[alan] = deger
        for anahtar, alan in (('alerjenEkle', 'alerjenler'), ('izEkle', 'izEser')):
            for a in e.get(anahtar) or []:
                if a not in (u.get(alan) or []):
                    u[alan] = (u.get(alan) or []) + [a]
        for kaynak, alan in (('dogrulama', 'dogrulama'), ('neden', 'dogrulamaNeden'), ('kaynak', 'dogrulamaKaynak'),
                             ('tuzTahmin', 'tuzTahmin'), ('hazirlanmis', 'hazirlanmis'), ('gizle', 'gizle')):
            if e.get(kaynak) is not None:
                u[alan] = e[kaynak]
            else:
                u.pop(alan, None)
        n += json.dumps(u, sort_keys=True) != once
    manifest['alanlar'].update(ALANLAR)
    return n


if __name__ == '__main__':
    with open(MANIFEST, encoding='utf8') as f:
        ham = f.read()
    m = json.loads(ham)
    with open(DENETIM, encoding='utf8') as f:
        d = json.load(f)
    n = uygula(m, d)
    if '--kontrol' in sys.argv:
        print(f'denetimle uyuşmayan kayıt: {n}')
        sys.exit(1 if n else 0)
    with open(MANIFEST, 'w', encoding='utf8') as f:
        f.write(json.dumps(m, ensure_ascii=False, indent=1) + ('\n' if ham.endswith('\n') else ''))
    print(f'{n} kayıt güncellendi')
