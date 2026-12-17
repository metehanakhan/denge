# Market rafını kontrol listesi olarak kullanıp ürün manifestini genişletir (17 Aralık 2026).
#
# Kullanım (depo kökünden, tools/urun-indir.py'den SONRA):
#   python tools/urun-indir.py && python tools/urun-market.py
#
# Ne yapar:
#   1. Migros Sanal Market'in herkese açık kategori listelerinden (robots.txt'e uygun: yalnız kategori ekranları,
#      /arama değil; hesap yok, giriş yok, istekler 1,5 sn arayla) atıştırmalık rafının ürün adlarını, markalarını
#      ve gramajlarını çeker. Marketin görselleri, açıklamaları ve içindekiler metni ALINMAZ.
#   2. Open Food Facts'in Türkiye verisini toplu çeker (search.openfoodfacts.org, ~120 sayfa) ve her market ürününü
#      yerelde marka + ad benzerliğiyle eşleştirir. Eşleşme, marketin etiket kcal'ıyla (varsa) ±%15 doğrulanır.
#      Eşleşen ürünün görseli ve değerleri OFF'tan gelir (CC BY-SA 3.0 / ODbL), tools/urun-indir.py'nin aracıyla.
#   3. OFF'ta olmayan ürünlerde marketin ürün ekranındaki besin tablosu (yalnız sayılar) bilgi amaçlı alınır;
#      bu ürünlerde görsel yoktur: gorsel null, kaynak "market-etiketi", barkod null, marketKodu dolu.
#   4. tools/veri/urun-kapsam.md: kategori başına raf sayısı, kapsam ve bulunamayanlar.
#   5. Katalog barkodları (js/paketli.js ya da --katalog <json>): değerleri katalogda olan ürünlerin yalnız
#      görseli üretilir (img/urun/<barkod>.webp); hangilerinin görseli olduğu manifestte ozet.katalogGorsel'de.
#
# Manifestin OFF tabanı (urun-indir.py çıktısı) ilk çalıştırmada urun-kaynak/off-taban.json'a saklanır;
# yeniden çalıştırmada oradan kurulur, böylece market adımı iki kez eklenmez.
import importlib.util, json, os, re, sys, urllib.parse
from collections import Counter, defaultdict

_spec = importlib.util.spec_from_file_location('urun_indir', os.path.join(os.path.dirname(__file__), 'urun-indir.py'))
ui = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ui)

KOK = ui.KOK
MARKET_ONBELLEK = os.path.join(ui.ONBELLEK, 'market')
TABAN = os.path.join(ui.ONBELLEK, 'off-taban.json')
KAPSAM = os.path.join(KOK, 'tools', 'veri', 'urun-kapsam.md')
MIGROS = 'https://www.migros.com.tr/rest/'
MIGROS_ARA = 1.5
MARKET_ADI = 'Migros Sanal Market'

# (Migros yaprak kategorisi, manifest kategorisi). Su, buz, şuruplar, kahve kreması gibi atıştırmalık olmayanlar yok.
RAF = [
    ('cips-c-440', 'cips'), ('misir-ve-pirinc-patlagi-c-1202e', 'cips'),
    ('cikolata-c-439', 'cikolata'), ('cikolata-bar-c-27e0', 'cikolata'), ('gofret-c-43a', 'gofret'),
    ('protein-fonksiyonel-bar-c-27e1', 'bar'), ('tahilli-bar-c-27e2', 'bar'), ('meyve-bar-c-27e3', 'bar'),
    ('biskuvi-c-43c', 'biskuvi'), ('kek-c-43d', 'kek'), ('kraker-c-27ea', 'kraker'),
    ('sekerleme-c-444', 'sekerleme'), ('krokan-c-113cb', 'sekerleme'), ('sakiz-c-443', 'sakiz'),
    ('kuruyemis-c-442', 'kuruyemis'), ('kuru-meyve-c-441', 'kuru-meyve'),
    ('kap-dondurma-c-2763', 'dondurma'), ('tek-dondurma-c-2764', 'dondurma'),
    ('kola-c-465', 'gazli-icecek'), ('gazoz-c-467', 'gazli-icecek'), ('tonik-suyu-c-469', 'gazli-icecek'),
    ('malt-icecegi-c-46a', 'gazli-icecek'), ('maden-suyu-c-85', 'gazli-icecek'),
    ('enerji-icecegi-c-46b', 'enerji-icecegi'),
    ('meyve-suyu-c-46c', 'meyveli-icecek'), ('limonata-c-46f', 'meyveli-icecek'), ('soguk-cay-c-28be', 'meyveli-icecek'),
    ('salgam-suyu-c-46e', 'diger-icecek'), ('toz-icecek-c-474', 'diger-icecek'), ('boza-c-47c', 'diger-icecek'),
    ('fonksiyonel-icecek-c-473', 'diger-icecek'), ('sporcu-icecekleri-c-28a3', 'diger-icecek'),
    ('milkshake-c-471', 'diger-icecek'),
    ('ayran-c-47a', 'kefir-ayran'), ('kefir-c-47b', 'kefir-ayran'),
    ('hazir-kahve-c-11222', 'hazir-kahve'), ('soguk-kahve-c-28bd', 'hazir-kahve'),
    ('sicak-cikolata-ve-salep-c-28c8', 'hazir-kahve'),
    ('turk-kahvesi-c-28c4', 'kahve'), ('filtre-kahve-c-11223', 'kahve'), ('kapsul-kahve-c-11224', 'kahve'),
    ('cekirdek-kahve-c-11225', 'kahve'),
    ('dokme-cay-c-28c1', 'cay'), ('demlik-poset-cay-c-1121e', 'cay'), ('bardak-poset-cay-c-1121f', 'cay'),
    ('bitki-cayi-c-28c0', 'bitki-cayi'), ('form-cayi-c-28c2', 'bitki-cayi'),
    ('kaymakli-yogurt-c-40f', 'yogurt'), ('sade-yogurt-c-410', 'yogurt'), ('suzme-cesnili-yogurt-c-411', 'yogurt'),
    ('meyveli-yogurt-c-2748', 'yogurt'), ('diger-yogurtlar-c-2749', 'yogurt'),
]
EK_KATEGORI = {'sekerleme': 'Şekerleme', 'sakiz': 'Sakız', 'kuru-meyve': 'Kuru meyve',
               'enerji-icecegi': 'Enerji içeceği', 'diger-icecek': 'Diğer içecek (şalgam, boza, ayran dışı)',
               'kahve': 'Kahve (Türk, filtre, kapsül, çekirdek)', 'cay': 'Çay',
               # Katalog (js/paketli.js) ürünlerinden, OFF etiketi bizim kategorilere uymayanlar:
               'tatli': 'Tatlı', 'ekmek-tahil': 'Ekmek ve tahıl', 'kahvaltilik': 'Kahvaltılık',
               'sut-urunu': 'Süt ürünü', 'diger-atistirmalik': 'Diğer atıştırmalık'}
KATALOG_KAT = {'Paketli Atıştırmalık': 'diger-atistirmalik', 'Kuruyemiş & Atıştırmalık': 'kuruyemis',
               'Tatlılar': 'tatli', 'Ekmek & Tahıl': 'ekmek-tahil', 'Kek & Kurabiye': 'kek', 'İçecekler': 'diger-icecek',
               'Kahvaltılık': 'kahvaltilik', 'Süt Ürünleri': 'sut-urunu', 'Kahve & Çay': 'hazir-kahve'}
# OFF etiketinden ek kategoriler (ui.KATEGORILER'den önce bakılır).
OFF_EK = [('en:chewing-gum', 'sakiz'), ('en:candies', 'sekerleme'), ('en:confectioneries', 'sekerleme'),
          ('en:energy-drinks', 'enerji-icecegi'), ('en:dried-fruits', 'kuru-meyve')]
# (varsayılan porsiyon g/ml, bu miktara kadar olan paket tek porsiyon sayılır). Kaynak: etiketlerde yaygın porsiyonlar.
PORSIYON = {'cips': (30, 50), 'cikolata': (25, 50), 'gofret': (35, 50), 'bar': (35, 60), 'biskuvi': (30, 60),
            'kek': (40, 70), 'kraker': (30, 50), 'sekerleme': (20, 40), 'sakiz': (3, 0), 'kuruyemis': (30, 50),
            'kuru-meyve': (30, 50), 'dondurma': (70, 150), 'yogurt': (150, 200), 'kefir-ayran': (200, 330),
            'protein': (30, 60), 'gazli-icecek': (330, 500), 'enerji-icecegi': (250, 500),
            'meyveli-icecek': (200, 330), 'diger-icecek': (200, 330), 'hazir-kahve': (20, 250), 'kahve': (7, 0),
            'cay': (2, 0), 'bitki-cayi': (2, 0), 'tatli': (100, 150), 'ekmek-tahil': (50, 80),
            'kahvaltilik': (20, 40), 'sut-urunu': (200, 250), 'diger-atistirmalik': (30, 60)}
SIVI = {'gazli-icecek', 'enerji-icecegi', 'meyveli-icecek', 'diger-icecek', 'kefir-ayran'}
ALANLAR = ui.URUN_ALANLARI + ['marketKodu', 'lifTahmin', 'lifKaynak', 'porsiyonKaynak']

DOLGU = {'adet', 'li', 'lu', 'lı', 'lü', 'paket', 'x', 'gr', 'g', 'ml', 'lt', 'l', 'kg', 'cl', 've', 'ile', 'the',
         'cok', 'mini', 'maxi', 'klasik', 'original', 'orijinal', 'pet', 'sise', 'kutu', 'cam', 'teneke', 'net', 'aile',
         'boy', 'ekonomik', 'avantaj', 'paketi', 'firsat', 'kampanya', 'multipack', 'multi', 'ekstra', 'extra'}


def kaydet(yerel, veri):
    os.makedirs(os.path.dirname(yerel), exist_ok=True)
    json.dump(veri, open(yerel, 'w', encoding='utf-8'), ensure_ascii=False)


def raf_listesi():
    """Her yaprak kategoriden ürünler: {id, sku, ad, marka, kategori, yaprak}."""
    urunler, gorulen = [], set()
    for yaprak, kat in RAF:
        sayfa, toplam = 1, 1
        while sayfa <= toplam:
            ad = f'liste_{yaprak}_{sayfa}.json'
            yerel = os.path.join(MARKET_ONBELLEK, ad)
            if os.path.exists(yerel):
                ozet = json.load(open(yerel, encoding='utf-8'))
            else:
                d = ui.getir(MIGROS + f'search/screens/{yaprak}?sayfa={sayfa}', 'migros', MIGROS_ARA)
                si = ((d or {}).get('data') or {}).get('searchInfo') or {}
                ozet = {'pageCount': si.get('pageCount') or 0,
                        'urunler': [{'id': p.get('id'), 'sku': p.get('sku'), 'ad': p.get('name'),
                                     'marka': (p.get('brand') or {}).get('name')}
                                    for p in si.get('storeProductInfos') or []]}
                kaydet(yerel, ozet)
            toplam = ozet['pageCount']
            for p in ozet['urunler']:
                if p['sku'] and p['sku'] not in gorulen:
                    gorulen.add(p['sku'])
                    urunler.append({**p, 'kategori': kat, 'yaprak': yaprak})
            sayfa += 1
        print(f'  raf {yaprak}: toplam {len(urunler)}', flush=True)
    return urunler


def sayi_oku(s):
    if s is None:
        return None
    m = re.search(r'\d+(?:[.,]\d+)?', str(s))
    return float(m.group().replace(',', '.')) if m else None


def migros_besin(p):
    """Ürün ekranının besin tablosu (100 g/ml). Yalnız sayılar saklanır."""
    yerel = os.path.join(MARKET_ONBELLEK, f'urun_{p["id"]}.json')
    if os.path.exists(yerel):
        return json.load(open(yerel, encoding='utf-8'))
    d = ui.getir(MIGROS + f'products/screens/{p["id"]}', 'migros', MIGROS_ARA)
    dto = ((d or {}).get('data') or {}).get('storeProductInfoDTO') or {}
    tablo, net = {}, None
    for tur, liste in (dto.get('propertyInfosMap') or {}).items():
        for o in liste or []:
            if tur == 'NUTRITIONAL':
                tablo[o.get('customId') or o.get('name') or ''] = o.get('value')
            elif o.get('customId') == 'netKg':
                net = o.get('value')
    sonuc = {'tablo': tablo, 'net': net}
    kaydet(yerel, sonuc)
    return sonuc


def besin_migros(t):
    def bul(*anahtarlar):
        for k, v in t.items():
            kk = ui.tr_kucuk(k)
            if any(a in kk for a in anahtarlar):
                return sayi_oku(v)
        return None
    kcal, kj = sayi_oku(t.get('energyKcal')), sayi_oku(t.get('energyKj'))
    if kcal is not None and kj is not None and kcal > kj:      # sitede kcal ile kJ yer değiştirmiş olabiliyor
        kcal, kj = kj, kcal
    if kcal is None and kj is not None:
        kcal = kj / 4.184
    b = {'kcal': kcal, 'yag': sayi_oku(t.get('fat')), 'doymusYag': sayi_oku(t.get('saturatedFat')),
         'karbonhidrat': sayi_oku(t.get('carbohydrate')), 'seker': sayi_oku(t.get('glucose')),
         'protein': sayi_oku(t.get('protein')), 'tuz': sayi_oku(t.get('salt')),
         'lif': bul('lif', 'fiber', 'posa')}
    if b['seker'] is None:
        b['seker'] = bul('şeker', 'seker')
    if any(b[k] is None for k in ui.ZORUNLU):
        return None
    return b


def kok(w):
    return w[:5] if len(w) > 5 else w


def jetonlar(s, cikar=()):
    s = ui.tr_kucuk(s or '')
    s = re.sub(r'\d+\s*[x×]\s*\d+([.,]\d+)?\s*(g|gr|ml|l|lt|cl|kg)?\b', ' ', s)
    s = re.sub(r'\d+([.,]\d+)?\s*(g|gr|ml|l|lt|cl|kg|adet|li|lu|lı|lü)\b', ' ', s)
    s = s.translate(str.maketrans('çğıöşüâîû', 'cgiosuaiu'))
    t = {kok(w) for w in re.split(r'[^a-z0-9]+', s) if w and not w.isdigit() and w not in DOLGU and len(w) > 1}
    return t - {kok(c) for c in cikar}


def gramaj(ad):
    s = ui.tr_kucuk(ad or '')
    m = re.search(r'(\d+)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*(g|gr|ml|l|lt|cl|kg)\b', s)
    if m:
        return ui.miktar(float(m.group(1)) * float(m.group(2).replace(',', '.')), m.group(3).replace('gr', 'g').replace('lt', 'l'))
    m = re.findall(r'(\d+(?:[.,]\d+)?)\s*(g|gr|ml|l|lt|cl|kg)\b', s)
    if m:
        v, u = m[-1]
        return ui.miktar(float(v.replace(',', '.')), u.replace('gr', 'g').replace('lt', 'l'))
    return None


def off_toplu():
    """OFF Türkiye ürünleri (869 barkodlular + diğerleri; her sorgu 10.000 sınırının altında)."""
    urunler = {}
    for sorgu in ('code:869*', 'NOT code:869*'):
        for sayfa in range(1, 101):
            url = ui.ARAMA + '?' + urllib.parse.urlencode({
                'q': f'countries:"en:turkey" AND {sorgu}', 'page_size': 100, 'page': sayfa, 'sort_by': 'code',
                'fields': 'code,product_name,product_name_tr,brands,nutriments,selected_images,popularity_key'})
            ad = f'toplu_{"869" if sorgu.startswith("code") else "diger"}_{sayfa}.json'
            d = ui.onbellekli_json(ad, url, 'ara', ui.ARAMA_ARA, False)
            hits = (d or {}).get('hits') or []
            for h in hits:
                if re.fullmatch(r'\d{8,14}', str(h.get('code') or '')):
                    urunler[str(h['code'])] = h
            if len(hits) < 100:
                break
        print(f'  OFF toplu {sorgu}: {len(urunler)}', flush=True)
    return urunler


def marka_anahtarlari(h):
    out = set()
    b = h.get('brands') or []
    if isinstance(b, str):
        b = b.split(',')
    for x in b:
        x = re.sub(r'^[a-z]{2}:', '', str(x).strip())
        k = ui.anahtar(x)
        if len(k) > 1:
            out.add(k)
    return out


def eslestir_hazirla(off):
    dizin = defaultdict(list)
    for kod, h in off.items():
        mk = marka_anahtarlari(h)
        ad = h.get('product_name_tr') or h.get('product_name') or ''
        if not mk or not ad:
            continue
        kayit = (kod, mk, ad, h)
        for k in mk:
            dizin[k].append(kayit)
    return dizin


def eslesme(p, dizin, migros_kcal):
    mb = ui.anahtar(p['marka'] or '')
    adlar = (p['ad'] or '').split()
    aday_marka = {mb} | {ui.anahtar(w) for w in adlar[:2]}
    adaylar = {}
    for k in aday_marka:
        for kayit in dizin.get(k, []):
            adaylar[kayit[0]] = kayit
    if not adaylar:
        return None, 0
    en_iyi, en_puan = None, 0
    for kod, mk, ad, h in adaylar.values():
        cikar = mk | {mb}
        a = jetonlar(p['ad'], cikar | {ui.anahtar(w) for w in adlar[:1]})
        b = jetonlar(ad, cikar)
        if not a or not b:
            continue
        puan = len(a & b) / len(a | b)
        ok = (h.get('nutriments') or {}).get('energy-kcal_100g')
        if migros_kcal and ok:
            try:
                fark = abs(float(ok) - migros_kcal) / max(migros_kcal, 1)
            except (TypeError, ValueError):
                fark = 1
            if migros_kcal >= 20 and fark > 0.15:
                continue
            if fark <= 0.05:
                puan += 0.1
        if puan > en_puan or (puan == en_puan and en_iyi and
                              (h.get('popularity_key') or 0) > (en_iyi[3].get('popularity_key') or 0)):
            en_iyi, en_puan = (kod, mk, ad, h), puan
    esik = 0.6 if migros_kcal else 0.7
    return (en_iyi, en_puan) if en_puan >= esik else (None, en_puan)


def marka_ad_ayir(p):
    marka = ui.marka_duzelt(p['marka'] or '')
    ad = p['ad'] or ''
    if marka and ui.anahtar(ad).startswith(ui.anahtar(marka)):
        kelime = len(marka.split())
        ad = ' '.join(ad.split()[kelime:])
    return marka, ui.ad_duzelt(ad) or ui.ad_duzelt(p['ad'])


def birim_bul(ad, kat):
    s = ui.tr_kucuk(ad or '')
    if re.search(r'\d\s*(ml|cl|lt|l)\b', s):
        return 'ml'
    if re.search(r'\d\s*(g|gr|kg)\b', s):
        return 'g'
    return 'ml' if kat in SIVI else 'g'


def off_kayit(kod, kat, ad_anahtarlari):
    """Eşleşen OFF ürününden manifest kaydı (görselli ya da görselsiz). (kayit, durum) ya da (None, neden)."""
    d = ui.onbellekli_json(f'urun_{kod}.json', ui.URUN + kod + '?fields=' + ui.URUN_ALANLARI_API, 'urun',
                           ui.URUN_ARA, False)
    p = (d or {}).get('product')
    if not p:
        return None, 'urun-okunamadi'
    ad = ui.ad_duzelt(p.get('product_name_tr') or p.get('product_name') or p.get('product_name_en'))
    marka = ui.marka_duzelt(p.get('brands'))
    b, neden = ui.besin_oku(p.get('nutriments') or {})
    if neden or not ad or not marka:
        return None, 'off-eksik'
    birim = ui.birim_bul(p, kat)
    if ui.tutarsiz(b, birim, kat):
        return None, 'off-tutarsiz'
    anahtar = ui.anahtar(marka) + '|' + ui.anahtar(ad)
    if anahtar in ad_anahtarlari:
        return None, 'yinelenen:' + ad_anahtarlari[anahtar]
    sec, ham = ui.on_yuz(p)
    g = ui.gorsel_hazirla(kod, sec, ham, False) if sec else None
    y = lambda v: None if v is None else round(v, 2 if v < 1 else 1)
    porsiyon = ui.miktar(p.get('serving_quantity'), p.get('serving_quantity_unit') or birim)
    paket = ui.miktar(p.get('product_quantity'), p.get('product_quantity_unit') or birim)
    if porsiyon and paket and porsiyon > paket * 1.01:
        porsiyon = None
    kayit = {'barkod': kod, 'marka': marka, 'ad': ad, 'kategori': kat, 'birim': birim,
             'kcal': round(b['kcal']), 'protein': y(b['protein']), 'yag': y(b['yag']), 'doymusYag': y(b['doymusYag']),
             'karbonhidrat': y(b['karbonhidrat']), 'seker': y(b['seker']), 'lif': y(b['lif']), 'tuz': y(b['tuz']),
             'sodyumMg': round(b['tuz'] / 2.5 * 1000), 'porsiyonG': porsiyon, 'paketG': paket,
             'gorsel': g[0] if g else None, 'gorselBoyut': g[1] if g else None,
             'kaynak': ui.KAYNAK_SAYFA + kod, 'yukleyici': (ham or {}).get('uploader') if g else None,
             'lisans': dict(ui.LISANS) if g else {'veri': ui.LISANS['veri']}, 'marketKodu': None}
    return kayit, 'off-gorselli' if g else 'off-gorselsiz'


def market_kayit(p, b, kat, net):
    marka, ad = marka_ad_ayir(p)
    birim = birim_bul(p['ad'], kat)
    y = lambda v: None if v is None else round(v, 2 if v < 1 else 1)
    paket = gramaj(p['ad']) or ui.miktar(sayi_oku(net), birim)
    return {'barkod': None, 'marka': marka, 'ad': ad, 'kategori': kat, 'birim': birim,
            'kcal': round(b['kcal']), 'protein': y(b['protein']), 'yag': y(b['yag']), 'doymusYag': y(b['doymusYag']),
            'karbonhidrat': y(b['karbonhidrat']), 'seker': y(b['seker']), 'lif': y(b['lif']), 'tuz': y(b['tuz']),
            'sodyumMg': round(b['tuz'] / 2.5 * 1000), 'porsiyonG': None, 'paketG': paket,
            'gorsel': None, 'gorselBoyut': None, 'kaynak': 'market-etiketi', 'yukleyici': None, 'lisans': None,
            'marketKodu': f'migros:{p["sku"]}'}


def onyukle():
    """Yalnız market tarafını önbelleğe alır (liste + besin tabloları); OFF'a istek atmaz, görsel yazmaz."""
    raf = raf_listesi()
    for i, p in enumerate(raf, 1):
        migros_besin(p)
        if i % 200 == 0:
            print(f'  besin tablosu {i}/{len(raf)}', flush=True)
    print(f'önyükleme bitti: {len(raf)} ürün', flush=True)


def katalog_barkodlari():
    """[(barkod, katalog kategorisi)]: --katalog <json> ([{barkod, kat}]) ya da js/paketli.js'teki barkodlar."""
    if '--katalog' in sys.argv:
        yol = sys.argv[sys.argv.index('--katalog') + 1]
        if yol.endswith('.json'):
            veri = json.load(open(yol, encoding='utf-8'))
            out, gorulen = [], set()
            for x in veri:
                k = str(x.get('barkod') if isinstance(x, dict) else x)
                if re.fullmatch(r'\d{8,14}', k) and k not in gorulen:
                    gorulen.add(k)
                    out.append((k, x.get('kat') if isinstance(x, dict) else None))
            return out
        metin = open(yol, encoding='utf-8').read()
    elif os.path.exists(os.path.join(KOK, 'js', 'paketli.js')):
        metin = open(os.path.join(KOK, 'js', 'paketli.js'), encoding='utf-8').read()
    else:
        return []
    return [(k, None) for k in dict.fromkeys(re.findall(r'barkod"?\s*:\s*"(\d{8,14})"', metin))]


def off_kategori(etiketler):
    e = set(etiketler or [])
    for t, k in OFF_EK:
        if t in e:
            return k
    for k in ui.KATEGORILER:
        if e & set(k['etiket']):
            return k['id']
    return None


def katalog_ekle(barkodlar, urunler, barkod_dizin, ad_anahtarlari):
    """Katalog barkodlarını tam kayıt olarak ekler; görsel yalnız kaydı olan ürüne üretilir (yetim görsel yok)."""
    var, yok, nedenler = [], [], Counter()
    for i, (kod, kkat) in enumerate(barkodlar, 1):
        u = barkod_dizin.get(kod)
        if u:
            (var if u.get('gorsel') else yok).append(kod)
            if not u.get('gorsel'):
                nedenler['on-yuz-yok'] += 1
            continue
        d = ui.onbellekli_json(f'urun_{kod}.json', ui.URUN + kod + '?fields=' + ui.URUN_ALANLARI_API, 'urun',
                               ui.URUN_ARA, False)
        p = (d or {}).get('product')
        if not p:
            yok.append(kod)
            nedenler['offta-yok'] += 1
            continue
        kat = off_kategori(p.get('categories_tags')) or KATALOG_KAT.get(kkat or '', 'diger-atistirmalik')
        kayit, sonuc = off_kayit(kod, kat, ad_anahtarlari)
        if kayit:
            urunler.append(kayit)
            barkod_dizin[kod] = kayit
            ad_anahtarlari[ui.anahtar(kayit['marka']) + '|' + ui.anahtar(kayit['ad'])] = kod
            (var if kayit['gorsel'] else yok).append(kod)
            if not kayit['gorsel']:
                nedenler['on-yuz-yok'] += 1
        else:
            yok.append(kod)
            nedenler[sonuc.split(':')[0]] += 1
        if i % 100 == 0:
            print(f'  katalog {i}/{len(barkodlar)}: görselli {len(var)}', flush=True)
    return var, yok, nedenler


def medyan(v):
    v = sorted(v)
    n = len(v)
    return None if not n else (v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2)


def tamamla(urunler, migros_esles):
    """Lif, paket ve porsiyonu doldurur. Lif: OFF → market etiketi → kategori medyanı (lifTahmin)."""
    for u in urunler:
        # ml ile satılan çay/kahve içmeye hazırdır (OFF'ta soğuk çaylar da en:teas etiketli): porsiyon 2 g olmasın.
        if u['birim'] == 'ml' and u['kategori'] in ('bitki-cayi', 'cay'):
            u['kategori'] = 'meyveli-icecek'
        elif u['birim'] == 'ml' and u['kategori'] == 'kahve':
            u['kategori'] = 'hazir-kahve'
    for u in urunler:
        m = migros_esles.get(u['barkod']) if u['barkod'] else None
        if u['lif'] is not None:
            u['lifKaynak'] = 'off' if (u['kaynak'] or '').startswith('http') else 'market-etiketi'
        elif m and m['b'] and m['b'].get('lif') is not None:
            u['lif'] = round(m['b']['lif'], 2 if m['b']['lif'] < 1 else 1)
            u['lifKaynak'] = 'market-etiketi'
        if not u['paketG'] and m and m['paket']:
            u['paketG'] = m['paket']
    lifler = defaultdict(list)
    for u in urunler:
        if u['lif'] is not None:
            lifler[u['kategori']].append(u['lif'])
    hepsi = [x for v in lifler.values() for x in v]
    for u in urunler:
        if u['lif'] is None:
            t = medyan(lifler[u['kategori']]) if len(lifler[u['kategori']]) >= 3 else medyan(hepsi)
            u['lifTahmin'] = round(t, 1)
            u['lifKaynak'] = 'tahmin'
        else:
            u['lifTahmin'] = None
        varsayilan, tek = PORSIYON.get(u['kategori'], (30, 50))
        if u['porsiyonG']:
            u['porsiyonKaynak'] = 'etiket'
        elif u['paketG'] and u['paketG'] <= tek:
            u['porsiyonG'], u['porsiyonKaynak'] = u['paketG'], 'paket'
        else:
            u['porsiyonG'], u['porsiyonKaynak'] = varsayilan, 'kategori'


def main():
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    if '--onyukle' in sys.argv:
        return onyukle()
    eski = json.load(open(ui.MANIFEST, encoding='utf-8'))
    if (eski.get('ozet') or {}).get('market') and os.path.exists(TABAN):
        taban = json.load(open(TABAN, encoding='utf-8'))
    else:
        taban = eski
        kaydet(TABAN, taban)
    urunler = [{**{a: u.get(a) for a in ALANLAR}} for u in taban['urunler']]
    barkod_dizin = {u['barkod']: u for u in urunler}
    ad_anahtarlari = {ui.anahtar(u['marka']) + '|' + ui.anahtar(u['ad']): (u['barkod'] or u['marketKodu'])
                      for u in urunler}

    print('1/4 raf listesi', flush=True)
    raf = raf_listesi()
    print(f'  rafta {len(raf)} ürün', flush=True)
    print('2/4 OFF Türkiye toplu', flush=True)
    off = off_toplu()
    dizin = eslestir_hazirla(off)
    print('3/4 eşleştirme ve besin tabloları', flush=True)
    durumlar, migros_esles = [], {}
    for i, p in enumerate(raf, 1):
        mb = migros_besin(p)
        b = besin_migros(mb['tablo'])
        if b and ui.tutarsiz(b, birim_bul(p['ad'], p['kategori']), p['kategori']):
            b_tutarsiz, b = True, None
        else:
            b_tutarsiz = False
        en, puan = eslesme(p, dizin, b['kcal'] if b else None)
        durum, neden = None, ''
        if en:
            kod = en[0]
            if kod not in migros_esles:
                migros_esles[kod] = {'b': b, 'paket': gramaj(p['ad']) or ui.miktar(sayi_oku(mb['net']),
                                                                                  birim_bul(p['ad'], p['kategori']))}
            if kod in barkod_dizin:
                if barkod_dizin[kod]:
                    # OFF kategori etiketleri gürültülü (ör. kaplamalı bisküvi "bar"); rafın kategorisi esas.
                    barkod_dizin[kod]['kategori'] = p['kategori']
                durum ='off-gorselli' if barkod_dizin[kod].get('gorsel') else 'off-gorselsiz'
            else:
                kayit, sonuc = off_kayit(kod, p['kategori'], ad_anahtarlari)
                if kayit:
                    urunler.append(kayit)
                    barkod_dizin[kod] = kayit
                    ad_anahtarlari[ui.anahtar(kayit['marka']) + '|' + ui.anahtar(kayit['ad'])] = kod
                    durum = sonuc
                elif sonuc.startswith('yinelenen:'):
                    hedef = sonuc.split(':', 1)[1]
                    u = barkod_dizin.get(hedef)
                    durum = ('off-gorselli' if u.get('gorsel') else 'off-gorselsiz') if u else 'market-etiketi'
                    if u:
                        barkod_dizin[kod] = u
                else:
                    neden = sonuc
        if not durum and b:
            kayit = market_kayit(p, b, p['kategori'], mb['net'])
            k = ui.anahtar(kayit['marka']) + '|' + ui.anahtar(kayit['ad'])
            if k in ad_anahtarlari:
                hedef = ad_anahtarlari[k]
                u = barkod_dizin.get(hedef)
                durum = ('off-gorselli' if u.get('gorsel') else 'off-gorselsiz') if u else 'market-etiketi'
            else:
                urunler.append(kayit)
                ad_anahtarlari[k] = kayit['marketKodu']
                durum = 'market-etiketi'
        if not durum:
            durum = 'bulunamadi'
            neden = neden or ('etiket-tutarsiz' if b_tutarsiz else ('tablo-yok' if not mb['tablo'] else 'tablo-eksik'))
        durumlar.append({'sku': p['sku'], 'ad': p['ad'], 'marka': p['marka'], 'kategori': p['kategori'],
                         'durum': durum, 'neden': neden, 'off': en[0] if en else None})
        if i % 100 == 0:
            print(f'  {i}/{len(raf)} {Counter(d["durum"] for d in durumlar)}', flush=True)

    print('4/5 katalog barkodları', flush=True)
    kat_var, kat_yok, kat_neden = katalog_ekle(katalog_barkodlari(), urunler, barkod_dizin, ad_anahtarlari)
    print(f'  katalog: {len(kat_var)} görselli, {len(kat_yok)} görselsiz {dict(kat_neden)}', flush=True)
    tamamla(urunler, migros_esles)
    print('5/5 manifest ve kapsam raporu', flush=True)
    kategori_ad = {k['id']: k['ad'] for k in ui.KATEGORILER} | EK_KATEGORI
    sira = list(kategori_ad)
    urunler.sort(key=lambda u: (sira.index(u['kategori']), u['gorsel'] is None, ui.anahtar(u['marka']),
                                ui.anahtar(u['ad'])))
    # Yetim görsel kalmasın: yalnız manifestte görseli yazılı barkodların dosyası durur.
    gecerli = {u['barkod'] for u in urunler if u['barkod'] and u['gorsel']}
    for f in os.listdir(ui.GORSEL_DIZIN):
        if f.endswith('.webp') and f[:-5] not in gecerli:
            os.remove(os.path.join(ui.GORSEL_DIZIN, f))
    boyut = sum(os.path.getsize(os.path.join(ui.GORSEL_DIZIN, f)) for f in os.listdir(ui.GORSEL_DIZIN)
                if f.endswith('.webp'))
    kat_sayi = {k: sum(1 for u in urunler if u['kategori'] == k) for k in sira}
    sayim = defaultdict(Counter)
    for d in durumlar:
        sayim[d['kategori']][d['durum']] += 1
    kapsanan = sum(1 for d in durumlar if d['durum'] != 'bulunamadi')
    manifest = dict(taban)
    manifest['uretim'] = eski.get('uretim') or taban.get('uretim')
    manifest['arac'] = 'tools/urun-indir.py + tools/urun-market.py'
    manifest['alanlar'] = dict(taban['alanlar'])
    manifest['alanlar']['kategori'] = kategori_ad
    manifest['alanlar']['barkod'] = "EAN/UPC; kaynak 'market-etiketi' olanlarda null"
    manifest['alanlar']['kaynak'] = ("Open Food Facts ürün sayfası ya da 'market-etiketi' (OFF'ta yok; değerler "
                                     "marketin ürün ekranındaki besin tablosundan, bilgi amaçlı; görsel yok)")
    manifest['alanlar']['marketKodu'] = "yalnız 'market-etiketi' kayıtlarında: 'migros:<ürün kodu>'; diğerlerinde null"
    manifest['alanlar']['lif'] = "g; gerçek değer yoksa null (bkz. lifTahmin)"
    manifest['alanlar']['lifTahmin'] = "lif null ise kategorinin gerçek lif medyanı (g); uygulama 'tahmini' diye göstermeli"
    manifest['alanlar']['lifKaynak'] = "'off' | 'market-etiketi' | 'tahmin'"
    manifest['alanlar']['porsiyonG'] = "g ya da ml; her üründe dolu (bkz. porsiyonKaynak)"
    manifest['alanlar']['porsiyonKaynak'] = ("'etiket' (OFF porsiyonu) | 'paket' (tek porsiyonluk paket) | "
                                             "'kategori' (kategorinin yaygın porsiyonu, tools/urun-market.py PORSIYON)")
    manifest['alanlar']['lisans'] = "OFF kayıtlarında {gorsel, veri}; görselsiz OFF kaydında {veri}; market-etiketi'nde null"
    manifest['ozet'] = {
        'urun': len(urunler), 'gorselli': sum(1 for u in urunler if u['gorsel']),
        'kategori': kat_sayi, 'gorselToplamBayt': boyut,
        'elenen': (taban.get('ozet') or {}).get('elenen'),
        'katalogGorsel': {'not': 'Katalog (js/paketli.js) barkodları: görseli olanlar img/urun/<barkod>.webp '
                                 've hepsi manifestte; yok listesindekilerin görseli yok (nedenler sayılı)',
                          'var': sorted(kat_var), 'yok': sorted(kat_yok), 'yokNeden': dict(kat_neden)},
        'lif': {'gercek': sum(1 for u in urunler if u['lifKaynak'] != 'tahmin'),
                'off': sum(1 for u in urunler if u['lifKaynak'] == 'off'),
                'marketEtiketi': sum(1 for u in urunler if u['lifKaynak'] == 'market-etiketi'),
                'tahmin': sum(1 for u in urunler if u['lifKaynak'] == 'tahmin')},
        'porsiyon': dict(Counter(u['porsiyonKaynak'] for u in urunler)),
        'paketYok': sum(1 for u in urunler if not u['paketG']),
        'market': {'ad': MARKET_ADI, 'rafUrun': len(durumlar), 'kapsanan': kapsanan,
                   'kapsamYuzde': round(100 * kapsanan / max(1, len(durumlar)), 1),
                   'durum': dict(Counter(d['durum'] for d in durumlar))},
    }
    manifest['urunler'] = [{a: u.get(a) for a in ALANLAR} for u in urunler]
    with open(ui.MANIFEST, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)
        f.write('\n')
    kapsam_yaz(durumlar, sayim, kategori_ad, manifest, boyut)
    print(f'Toplam {len(urunler)} ürün ({manifest["ozet"]["gorselli"]} görselli), görseller {boyut / 1048576:.2f} MB; '
          f'raf kapsamı %{manifest["ozet"]["market"]["kapsamYuzde"]} ({kapsanan}/{len(durumlar)})')


def kapsam_yaz(durumlar, sayim, kategori_ad, manifest, boyut):
    oz = manifest['ozet']
    s = ['# Ürün kapsam raporu', '',
         f'Üretim: {manifest["uretim"]}, `tools/urun-indir.py` + `tools/urun-market.py`. Kontrol listesi: '
         f'{MARKET_ADI} herkese açık kategori listeleri (yalnız ad, marka, gramaj; görsel ve açıklama alınmadı).', '',
         f'- Manifestte **{oz["urun"]}** ürün; **{oz["gorselli"]}** tanesi görselli (Open Food Facts, CC BY-SA 3.0). '
         f'Görsellerin toplamı {boyut / 1048576:.2f} MB.',
         f'- Raftaki {oz["market"]["rafUrun"]} ürünün **{oz["market"]["kapsanan"]}** tanesi değerleriyle manifestte: '
         f'**%{oz["market"]["kapsamYuzde"]}** (hedef %80).', '',
         'Sütunlar: *OFF görselli* = Open Food Facts\'te görsel ve değerle bulundu; *OFF görselsiz* = OFF\'ta değer var, '
         'ön yüz görseli yok; *Market etiketi* = OFF\'ta yok, değerler marketin besin tablosundan (görsel yok); '
         '*Bulunamadı* = ne OFF\'ta ne market ekranında tutarlı besin tablosu var. Aynı ürünün farklı gramajları '
         'manifestte tek kayıttır; raf sayıları gramaj başınadır.', '',
         '| Kategori | Rafta | OFF görselli | OFF görselsiz | Market etiketi | Bulunamadı | Kapsam |',
         '|---|---:|---:|---:|---:|---:|---:|']
    top = Counter()
    for k, ad in kategori_ad.items():
        c = sayim.get(k)
        if not c:
            continue
        n = sum(c.values())
        top.update(c)
        s.append(f'| {ad} | {n} | {c["off-gorselli"]} | {c["off-gorselsiz"]} | {c["market-etiketi"]} | '
                 f'{c["bulunamadi"]} | %{round(100 * (n - c["bulunamadi"]) / n)} |')
    n = sum(top.values())
    s.append(f'| **Toplam** | {n} | {top["off-gorselli"]} | {top["off-gorselsiz"]} | {top["market-etiketi"]} | '
             f'{top["bulunamadi"]} | %{round(100 * (n - top["bulunamadi"]) / max(1, n))} |')
    s += ['', '## Manifestteki ürünler (kategori başına)', '', '| Kategori | Ürün | Görselli |', '|---|---:|---:|']
    for k, ad in kategori_ad.items():
        u = [x for x in manifest['urunler'] if x['kategori'] == k]
        if u:
            s.append(f'| {ad} | {len(u)} | {sum(1 for x in u if x["gorsel"])} |')
    s += ['', '## Bulunamayanlar', '',
          'Neden: *tablo-yok* = market ekranında besin tablosu yok; *tablo-eksik* = zorunlu yedi değerden biri eksik; '
          '*etiket-tutarsiz* = kcal makrolarla uyuşmuyor; *off-eksik / off-tutarsiz* = OFF eşleşmesi var ama değerleri '
          'kullanılamaz ve market tablosu da yok.', '']
    neden_say = Counter(d['neden'] for d in durumlar if d['durum'] == 'bulunamadi')
    s.append('Özet: ' + ', '.join(f'{k} {v}' for k, v in neden_say.most_common()) + '.')
    for k, ad in kategori_ad.items():
        b = [d for d in durumlar if d['kategori'] == k and d['durum'] == 'bulunamadi']
        if b:
            s += ['', f'### {ad} ({len(b)})', '']
            s += [f'- {d["ad"]} ({d["neden"]})' for d in sorted(b, key=lambda d: d['ad'] or '')]
    s += ['', '## Notlar', '',
          '- Eşleştirme: marka aynı ve ad jetonlarının benzerliği ≥ 0,6 (market etiketi kcal\'ı varsa OFF kcal\'ı ±%15 '
          'içinde olmalı); etiket yoksa ≥ 0,7.',
          '- Kahve ve çay kategorilerinde market tablosu kimi üründe kuru ürünün, kimi üründe hazırlanmış içeceğin '
          '100 g/ml değeridir; katalogda porsiyon hazırlanmış içecek üzerinden verilmeli.',
          '- Market etiketi değerleri bilgi amaçlıdır; ambalajdaki etiket her zaman önceliklidir.', '']
    with open(KAPSAM, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(s))


if __name__ == '__main__':
    main()
