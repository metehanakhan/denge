# Marka ürün görsellerini ve besin değerlerini Open Food Facts'ten indirir (17 Aralık 2026).
#
# Kullanım (depo kökünden):
#   python tools/urun-indir.py                 # tüm kategoriler
#   python tools/urun-indir.py cips gofret     # yalnız bazı kategoriler (manifestteki diğerleri korunur)
#   python tools/urun-indir.py --yeniden       # önbelleği yok sayıp API'den yeniden çeker
#
# Çıktılar:
#   img/urun/<barkod>.webp          ön yüz görseli: en uzun kenar 160 px, ≤8 KB (uygulamada en çok 48 px kare
#                                   gösterilir; katalog oturumuyla 17 Aralık anlaşması, ilk tarif 256 px/25 KB idi)
#   tools/veri/urun-manifest.json   ürün listesi (alanlar aşağıda, URUN_ALANLARI)
#
# Kaynak yalnız Open Food Facts (https://world.openfoodfacts.org):
#   - Keşif: search.openfoodfacts.org (OFF'un resmî arama hizmeti). world.openfoodfacts.org/api/v2/search
#     Aralık 2026'da anonim istemcilere kapandı (oturum istiyor); hesap açmıyoruz.
#   - Ayrıntı: world.openfoodfacts.org/api/v2/product/<barkod> (anonim açık; sınır dakikada 100 okuma).
#   - Görsel: OFF'un AWS açık veri kovası (openfoodfacts-images.s3.eu-west-3.amazonaws.com/data/...). Bu ağdan
#     images.openfoodfacts.org TLS el sıkışmasında kesiliyor; kova aynı ham yüklemeleri sunar. Seçili ön yüzün
#     kırpma ve döndürme bilgisi ürün ucundan okunur ve yerelde uygulanır (OFF'un kendi kırpmasıyla aynı kare).
#   - Lisans: veriler ODbL 1.0, görseller CC BY-SA 3.0 (https://world.openfoodfacts.org/terms-of-use).
#     Atıf: docs/LISANSLAR.md. Her ürünün kaynak sayfası ve görseli yükleyen kullanıcı manifestte.
#   - Nazik istek: tanımlı User-Agent (kişisel bilgi yok), sıralı istekler, arama 1,2 sn / ürün 0,7 sn arayla.
#
# Ayıklama (elenenler manifestin "ozet.elenen" alanında sayılır):
#   - Türkiye'de satılmayan (countries_tags'te en:turkey yok) ya da markası/adı olmayan
#   - Zorunlu besin değeri eksik: Türk Gıda Kodeksi etiketindeki yedi değer (enerji, yağ, doymuş yağ,
#     karbonhidrat, şeker, protein, tuz). Lif etikette isteğe bağlı olduğu için boş (null) kalabilir.
#   - Tutarsız: kcal, 4·protein + 4·karbonhidrat + 9·yağ (+2·lif) hesabından %15'ten fazla sapıyor
#     (20 kcal altı içeceklerde ±5 kcal); şeker > karbonhidrat, doymuş yağ > yağ, makro toplamı > 100 g,
#     kcal > 900; ml ile satılan içecekte (dondurma hariç) kcal > 120 (çoğu porsiyon değerinin 100 ml'ye yazılması).
#   - Seçili ön yüz görseli olmayan ya da görseli çok küçük (uzun kenar < 100 px)
#   - Yinelenen: aynı barkod ya da aynı marka + ad (farklı gramajlar; en popüler olan kalır)
#
# Bağımlılık: Python 3.10+ ve Pillow (yalnız bu derleme aracı; web koduna girmez).
# Önbellek: urun-kaynak/ (depoya girmez, .gitignore). Yeniden çalıştırma aynı çıktıyı üretir.
import io, json, math, os, re, sys, time, urllib.parse, urllib.request
from collections import Counter
from datetime import date
from PIL import Image

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ONBELLEK = os.path.join(KOK, 'urun-kaynak')
GORSEL_DIZIN = os.path.join(KOK, 'img', 'urun')
MANIFEST = os.path.join(KOK, 'tools', 'veri', 'urun-manifest.json')

UA = 'KiloaUrunIndir/1.0 (acik kaynak kalori uygulamasi; tek seferlik indirme)'
ARAMA = 'https://search.openfoodfacts.org/search'
URUN = 'https://world.openfoodfacts.org/api/v2/product/'
KAYNAK_SAYFA = 'https://world.openfoodfacts.org/product/'
KOVA = 'https://openfoodfacts-images.s3.eu-west-3.amazonaws.com/data/'
ARAMA_ARA, URUN_ARA, GORSEL_ARA = 1.2, 0.7, 0.2

KUTU, AZAMI_BAYT = 160, 8 * 1024
SAYFA, AZAMI_SAYFA = 100, 4

# Öncelik sırası önemli: bir ürün birden çok kategoriye uyuyorsa ilk uyduğu kategoriye girer
# (ör. çikolatalı gofret gofret'e, protein bar bar'a, meyveli soda gazlı içeceğe).
# etiket: OFF kategori etiketi; metin: ad içinde geçen sözcük (etiketi zayıf kategoriler için).
KATEGORILER = [
    {'id': 'bar', 'ad': 'Bar', 'hedef': 300,
     'etiket': ['en:protein-bars', 'en:cereal-bars', 'en:nut-bars', 'en:energy-bars', 'en:fruit-bars'],
     'metin': []},
    {'id': 'protein', 'ad': 'Protein ürünleri', 'hedef': 300,
     'etiket': ['en:protein-powders', 'en:bodybuilding-supplements'], 'metin': ['protein']},
    {'id': 'kefir-ayran', 'ad': 'Kefir ve ayran', 'hedef': 300,
     'etiket': ['en:kefir', 'en:ayran', 'en:fermented-milk-drinks'], 'metin': ['kefir', 'ayran']},
    {'id': 'quark', 'ad': 'Quark ve skyr', 'hedef': 300, 'etiket': ['en:quarks', 'en:skyrs', 'en:fromage-blanc'],
     'metin': ['quark', 'skyr']},
    # en:dairy-desserts yoğurtları da kapsar (OFF taksonomisi): puding yalnız en:puddings ile aranır.
    {'id': 'puding', 'ad': 'Puding ve sütlü tatlı', 'hedef': 300, 'etiket': ['en:puddings'],
     'metin': ['puding', 'sütlaç', 'kazandibi']},
    {'id': 'yogurt', 'ad': 'Yoğurt', 'hedef': 300,
     'etiket': ['en:yogurts', 'en:greek-style-yogurts', 'en:plant-based-yogurts', 'en:drinkable-yogurts'],
     'metin': ['yoğurt', 'yoğurdu']},
    {'id': 'dondurma', 'ad': 'Dondurma', 'hedef': 300,
     'etiket': ['en:ice-creams', 'en:ice-cream-bars', 'en:frozen-desserts'], 'metin': []},
    {'id': 'gofret', 'ad': 'Gofret', 'hedef': 300, 'etiket': ['en:wafers'], 'metin': ['gofret']},
    {'id': 'kek', 'ad': 'Kek', 'hedef': 300, 'etiket': ['en:cakes'], 'metin': []},
    {'id': 'biskuvi', 'ad': 'Bisküvi', 'hedef': 300,
     'etiket': ['en:biscuits', 'en:chocolate-biscuits', 'en:sandwich-biscuits'], 'metin': []},
    {'id': 'kraker', 'ad': 'Kraker', 'hedef': 300,
     'etiket': ['en:crackers', 'en:breadsticks', 'en:crispbreads', 'en:puffed-rice-cakes'],
     'metin': ['kraker*', 'krakerli', 'galeta', 'grissini']},
    {'id': 'cikolata', 'ad': 'Çikolata', 'hedef': 300,
     'etiket': ['en:chocolates', 'en:milk-chocolates', 'en:dark-chocolates', 'en:chocolate-bars'], 'metin': []},
    {'id': 'cips', 'ad': 'Cips', 'hedef': 300,
     'etiket': ['en:crisps', 'en:potato-crisps', 'en:corn-chips', 'en:popcorn', 'en:puffed-salty-snacks'],
     'metin': ['cips']},
    {'id': 'kuruyemis', 'ad': 'Kuruyemiş', 'hedef': 300,
     'etiket': ['en:nuts-and-their-products', 'en:nuts', 'en:mixed-nuts', 'en:seeds', 'en:dried-fruits'],
     'metin': ['leblebi', 'çekirdek', 'fıstık', 'fındık', 'badem', 'kuruyemiş']},
    {'id': 'hazir-kahve', 'ad': 'Hazır kahve', 'hedef': 300,
     'etiket': ['en:instant-coffees', 'en:coffee-drinks', 'en:iced-coffees'],
     'metin': ['latte', 'cappuccino', '3ü1', '2si1', 'nescafe']},
    {'id': 'bitki-cayi', 'ad': 'Bitki çayı', 'hedef': 300,
     'etiket': ['en:herbal-teas', 'en:green-teas', 'en:teas'],
     'metin': ['"bitki çayı"', 'ıhlamur', 'papatya', 'adaçayı', 'kuşburnu', '"yeşil çay"', 'rezene', 'melisa']},
    {'id': 'gazli-icecek', 'ad': 'Gazlı içecek', 'hedef': 300,
     'etiket': ['en:colas', 'en:sodas', 'en:carbonated-drinks', 'en:carbonated-mineral-waters', 'en:energy-drinks'],
     'metin': []},
    {'id': 'meyveli-icecek', 'ad': 'Meyveli ve soğuk çay içeceği', 'hedef': 300,
     'etiket': ['en:fruit-juices', 'en:fruit-based-beverages', 'en:iced-teas', 'en:tea-based-beverages',
                'en:lemonade'],
     'metin': []},
    # 17 Aralık ek (koordinatör): konserve, salça/turşu, hazır yemek
    {'id': 'konserve', 'ad': 'Konserve', 'hedef': 300,
     'etiket': ['en:canned-foods', 'en:canned-vegetables', 'en:canned-fishes', 'en:tunas', 'en:canned-legumes',
                'en:canned-chickpeas', 'en:canned-common-beans', 'en:canned-corn', 'en:canned-meals'],
     'metin': ['konserve', '"ton balığı"']},
    {'id': 'salca-tursu', 'ad': 'Salça ve turşu', 'hedef': 300,
     'etiket': ['en:tomato-pastes', 'en:pickles', 'en:pickled-vegetables'], 'metin': ['salça', 'turşu', 'turşusu']},
    {'id': 'hazir-yemek', 'ad': 'Hazır yemek ve çorba', 'hedef': 300,
     'etiket': ['en:meals', 'en:soups', 'en:instant-noodles', 'en:dehydrated-soups', 'en:stuffed-vine-leaves'],
     'metin': ['"hazır yemek"', 'noodle', '"hazır çorba"']},
]
SIVI_KATEGORI = {'kefir-ayran', 'gazli-icecek', 'meyveli-icecek', 'hazir-kahve', 'bitki-cayi'}
# 100 ml'de 120 kcal sınırı yalnız içeceklerde (dondurma da ml ile satılır ama 200+ kcal olağandır).
ICECEK = {'kefir-ayran', 'gazli-icecek', 'meyveli-icecek', 'enerji-icecegi', 'diger-icecek'}

# Atıştırmalık aramasına geniş etiketle karışan (badem sütü en:nuts-and-their-products, kuru fasulye en:seeds gibi)
# atıştırmalık dışı ürünler: OFF etiketinde bunlardan biri varsa kategori buna düzeltilir (sıra önemli).
DUZELT = [
    ('quark', {'en:quarks', 'en:skyrs', 'en:fromage-blanc'}),
    ('yogurt', {'en:yogurts', 'en:greek-style-yogurts', 'en:plant-based-yogurts', 'en:drinkable-yogurts'}),
    ('puding', {'en:puddings'}),
    ('sut-urunu', {'en:plant-based-milks', 'en:milk-substitutes', 'en:almond-milks', 'en:oat-milks', 'en:soy-milks',
                   'en:rice-milks', 'en:dairy-substitutes', 'en:milks', 'en:flavoured-milks', 'en:cheeses',
                   'en:butters', 'en:creams', 'en:plant-based-beverages'}),
    ('temel-gida', {'en:legumes', 'en:dried-legumes', 'en:pulses', 'en:beans', 'en:lentils', 'en:chickpeas',
                    'en:rices', 'en:cereal-grains', 'en:pastas', 'en:flours', 'en:bulgur', 'en:grains', 'en:vegetable-oils', 'en:sugars', 'en:salts', 'en:spices'}),
    ('kahvaltilik', {'en:breakfast-cereals', 'en:spreads', 'en:sweet-spreads', 'en:jams', 'en:honeys',
                     'en:hazelnut-spreads', 'en:cocoa-and-hazelnuts-spreads', 'en:olives', 'en:tahini', 'en:molasses',
                     'en:mueslis', 'en:granolas', 'en:peanut-butters'}),
]
ATISTIRMALIK = {'bar', 'protein', 'gofret', 'kek', 'biskuvi', 'kraker', 'cikolata', 'cips', 'kuruyemis',
                'kuru-meyve', 'sekerleme', 'sakiz', 'diger-atistirmalik', 'dondurma'}


def kategori_duzelt(etiketler, kat):
    """Atıştırmalık sanılan ama süt / temel gıda / kahvaltılık olan ürünün kategorisi; değişmezse kat."""
    if kat not in ATISTIRMALIK:
        return kat
    e = set(etiketler or [])
    for hedef, kume in DUZELT:
        if e & kume:
            # Granola bar, sütlü çikolata gibi: kendi atıştırmalık etiketi de varsa dokunma.
            if e & {'en:bars', 'en:cereal-bars', 'en:chocolates', 'en:biscuits', 'en:wafers', 'en:crisps', 'en:cakes',
                     'en:ice-creams', 'en:frozen-desserts', 'en:ice-cream-bars'}:
                return kat
            return hedef
    return kat


# Manifestteki her ürünün alanları (katalog oturumu bu adlara bağlanır; değiştirme).
URUN_ALANLARI = ['barkod', 'marka', 'ad', 'kategori', 'birim', 'kcal', 'protein', 'yag', 'doymusYag',
                 'karbonhidrat', 'seker', 'lif', 'tuz', 'sodyumMg', 'porsiyonG', 'paketG', 'gorsel',
                 'gorselBoyut', 'kaynak', 'yukleyici', 'lisans']
LISANS = {'gorsel': 'CC BY-SA 3.0', 'veri': 'ODbL 1.0'}
ZORUNLU = {'kcal': 'energy-kcal_100g', 'protein': 'proteins_100g', 'yag': 'fat_100g',
           'doymusYag': 'saturated-fat_100g', 'karbonhidrat': 'carbohydrates_100g', 'seker': 'sugars_100g',
           'tuz': 'salt_100g'}

ARAMA_ALANLARI = 'code,product_name,product_name_tr,brands,countries,nutriments,selected_images,popularity_key'
URUN_ALANLARI_API = ('code,product_name,product_name_tr,product_name_en,brands,categories_tags,countries_tags,lang,'
                     'nutriments,quantity,product_quantity,product_quantity_unit,serving_size,serving_quantity,'
                     'serving_quantity_unit,images')

# Küçük harfle (Türkçe harfsiz) girilmiş yaygın markaların doğru yazımı; yalnız marka tamamen küçük harfse uygulanır.
MARKA_YAZIM = {
    'ulker': 'Ülker', 'eti': 'Eti', 'torku': 'Torku', 'tadim': 'Tadım', 'pinar': 'Pınar', 'sutas': 'Sütaş',
    'icim': 'İçim', 'nestle': 'Nestlé', 'solen': 'Şölen', 'algida': 'Algida', 'uludag': 'Uludağ',
    'beypazari': 'Beypazarı', 'kizilay': 'Kızılay', 'nescafe': 'Nescafé', 'dogadan': 'Doğadan', 'caykur': 'Çaykur',
    'lays': "Lay's", "lay's": "Lay's", 'coca-cola': 'Coca-Cola', 'coca cola': 'Coca-Cola', 'sek': 'SEK',
    'ozmo': 'Ozmo', 'cokokrem': 'Çokokrem', 'tukas': 'Tukaş', 'sirma': 'Sırma', 'erikli': 'Erikli',
    'mahmudpasa': 'Mahmudpaşa', 'kurukahveci mehmet efendi': 'Kurukahveci Mehmet Efendi', 'koska': 'Koska',
    'tamek': 'Tamek', 'dimes': 'Dimes', 'cappy': 'Cappy', 'lipton': 'Lipton', 'danone': 'Danone',
    'yorsan': 'Yörsan', 'tahsildaroglu': 'Tahsildaroğlu', 'birsah': 'Birşah', 'mis': 'Mis',
    'cerez pazari': 'Çerez Pazarı', 'peyman': 'Peyman', 'tadelle': 'Tadelle', 'eker': 'Eker',
}

_son_istek = {}


def bekle(tur, ara):
    gecen = time.monotonic() - _son_istek.get(tur, 0)
    if gecen < ara:
        time.sleep(ara - gecen)
    _son_istek[tur] = time.monotonic()


def getir(url, tur, ara, ikili=False, deneme=4):
    for d in range(deneme):
        bekle(tur, ara)
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60)
            veri = r.read()
            return veri if ikili else json.loads(veri.decode('utf-8'))
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if e.code == 429 or e.code >= 500:
                time.sleep(10 * (d + 1))
                continue
            raise
        except (urllib.error.URLError, TimeoutError, ConnectionError, json.JSONDecodeError) as e:
            print(f'    yeniden deneniyor ({e})', flush=True)
            time.sleep(5 * (d + 1))
    return None


def onbellekli_json(ad, url, tur, ara, yeniden):
    yol = os.path.join(ONBELLEK, 'json', ad)
    if not yeniden and os.path.exists(yol):
        return json.load(open(yol, encoding='utf-8'))
    veri = getir(url, tur, ara)
    if veri is not None:
        os.makedirs(os.path.dirname(yol), exist_ok=True)
        json.dump(veri, open(yol, 'w', encoding='utf-8'), ensure_ascii=False)
    return veri


def guvenli_ad(s):
    return re.sub(r'[^a-z0-9]+', '_', s.lower()).strip('_')[:80]


def ara(sorgu, sayfa, yeniden):
    q = f'countries:"en:turkey" AND ({sorgu})'
    url = ARAMA + '?' + urllib.parse.urlencode({'q': q, 'page_size': SAYFA, 'page': sayfa,
                                                'sort_by': '-popularity_key', 'fields': ARAMA_ALANLARI})
    ad = f'ara_{guvenli_ad(sorgu.encode("ascii", "backslashreplace").decode())}_{sayfa}.json'
    d = onbellekli_json(ad, url, 'ara', ARAMA_ARA, yeniden)
    return (d or {}).get('hits') or []


def sayi(v):
    try:
        f = float(v)
        return f if math.isfinite(f) and f >= 0 else None
    except (TypeError, ValueError):
        return None


def besin_oku(n):
    """Zorunlu yedi değer + lif; eksikse (None, neden)."""
    b = {k: sayi(n.get(a)) for k, a in ZORUNLU.items()}
    if b['kcal'] is None:
        # Yalnız kJ girilmişse (OFF'ta energy_100g kJ'dir): 1 kcal = 4,184 kJ.
        kj = sayi(n.get('energy-kj_100g'))
        if kj is None:
            kj = sayi(n.get('energy_100g'))
        b['kcal'] = None if kj is None else kj / 4.184
    if any(v is None for v in b.values()):
        return None, 'besin-eksik'
    b['lif'] = sayi(n.get('fiber_100g'))
    return b, None


def tutarsiz(b, birim, kat=None):
    k, p, c, f, lif = b['kcal'], b['protein'], b['karbonhidrat'], b['yag'], b['lif'] or 0
    if k > 900:
        return True
    if b['seker'] > c + 0.5 or b['doymusYag'] > f + 0.3:
        return True
    if p + c + f + lif + b['tuz'] > 101:
        return True
    if birim == 'ml' and kat in ICECEK and k > 120:
        return True
    hesap = 4 * p + 4 * c + 9 * f + 2 * lif
    if k < 20:
        return abs(k - hesap) > 5
    return abs(k - hesap) / k > 0.15


def tr_kucuk(s):
    return s.replace('I', 'ı').replace('İ', 'i').lower()


def tr_baslik(s):
    s = tr_kucuk(s)
    return (s[0].replace('i', 'İ').upper() if s[0] == 'i' else s[0].upper()) + s[1:] if s else s


def ad_duzelt(s):
    s = re.sub(r'\s+', ' ', (s or '').replace(' ', ' ')).strip(' -,.')
    # Sondaki gramaj ("125 G", "1 L", "6x40 g") paket bilgisidir, ada girmez (paketG'de).
    s = re.sub(r'[\s,(-]*(\d+\s*[xX×]\s*)?\d+([.,]\d+)?\s*(g|gr|kg|ml|cl|l|lt)\.?\)?$', '', s, flags=re.I).strip(' -,.')
    harf = [ch for ch in s if ch.isalpha()]
    if len(harf) > 3 and all(ch.isupper() for ch in harf):
        s = tr_baslik(s)
    return s


def marka_duzelt(s):
    m = re.sub(r'\s+', ' ', (s or '').split(',')[0]).strip()
    if not m:
        return ''
    anahtar = m.lower()
    if anahtar in MARKA_YAZIM:
        return MARKA_YAZIM[anahtar]
    if m == m.lower() or m == m.upper():
        return ' '.join(tr_baslik(w) for w in m.split(' '))
    return m


def anahtar(s):
    tablo = str.maketrans('çğıöşüâîû', 'cgiosuaiu')
    return re.sub(r'[^a-z0-9]', '', tr_kucuk(s).translate(tablo))


def miktar(deger, birim):
    v = sayi(deger)
    if v is None or v <= 0:
        return None
    b = (birim or 'g').lower()
    if b in ('kg', 'l'):
        v *= 1000
    elif b == 'cl':
        v *= 10
    elif b not in ('g', 'ml', 'gr'):
        return None
    return round(v, 1) if v < 10 else round(v)


def birim_bul(p, kat):
    u = (p.get('product_quantity_unit') or '').lower()
    q = (p.get('quantity') or '').lower()
    if u in ('ml', 'l', 'cl') or re.search(r'\d\s*(ml|cl|lt|l)\b', q):
        return 'ml'
    if u in ('g', 'kg') or re.search(r'\d\s*(g|gr|kg)\b', q):
        return 'g'
    return 'ml' if kat in SIVI_KATEGORI - {'hazir-kahve', 'bitki-cayi'} else 'g'


def on_yuz(p):
    """Seçili ön yüz görseli: önce Türkçe, sonra ürün dili, sonra herhangi biri."""
    imgs = p.get('images') or {}
    sira = ['front_tr', f'front_{p.get("lang") or ""}', 'front_en'] + sorted(k for k in imgs if k.startswith('front_'))
    for k in sira:
        s = imgs.get(k)
        if isinstance(s, dict) and s.get('imgid') is not None:
            ham = imgs.get(str(s['imgid']))
            if isinstance(ham, dict):
                return s, ham
    return None, None


def kutu_dondur(w, h, aci):
    r = math.radians(aci)
    return abs(w * math.cos(r)) + abs(h * math.sin(r)), abs(w * math.sin(r)) + abs(h * math.cos(r))


def gorsel_hazirla(kod, sec, ham, yeniden, sadece_kirp=False, hedef=None):
    """Ham yüklemeyi kovadan indirir, OFF'un seçili kırpmasını uygular, webp yazar. (yol, [w, h]) ya da None."""
    imgid = str(sec['imgid'])
    aci = int(float(sec.get('angle') or 0)) % 360
    tam = (ham.get('sizes') or {}).get('full') or {}
    kucuk = (ham.get('sizes') or {}).get('400') or {}
    tw, th = sayi(tam.get('w')), sayi(tam.get('h'))
    if not tw or not th:
        return None
    try:
        x1, y1, x2, y2 = (float(sec.get(a, -1)) for a in ('x1', 'y1', 'x2', 'y2'))
    except (TypeError, ValueError):
        x1 = y1 = x2 = y2 = -1
    kirp = x1 >= 0 and y1 >= 0 and x2 > x1 + 5 and y2 > y1 + 5
    if sec.get('coordinates_image_size') == 'full':
        rw, rh = kutu_dondur(tw, th, aci)
    else:
        kw, kh = sayi(kucuk.get('w')), sayi(kucuk.get('h'))
        if not kw:
            o = 400 / max(tw, th)
            kw, kh = tw * o, th * o
        rw, rh = kutu_dondur(kw, kh, aci)
    oran = ((x2 - x1) / rw, (y2 - y1) / rh) if kirp else (1, 1)
    # 400 px'lik ham küçük resim yetiyor mu? Kırpılan bölgenin uzun kenarı 200 px'in altındaysa tam boyu indir.
    k_w, k_h = kutu_dondur(*(lambda o: (tw * o, th * o))(min(1, 400 / max(tw, th))), aci)
    # sadece_kirp (tools/zemin-sil.py): kırpılan bölge hedef kenarın 1,25 katı değilse tam boy indirilir.
    esik = 1.25 * hedef if sadece_kirp and hedef else 200
    boy = '400' if max(k_w * oran[0], k_h * oran[1]) >= esik else 'full'
    # Önbellekte başka boyu varsa onu kullan (yeniden indirme yok); zemin-sil tam boy isterse 400'e düşmez.
    for b in ((boy,) if sadece_kirp and boy == 'full' else (boy, 'full', '400')):
        if not yeniden and os.path.exists(os.path.join(ONBELLEK, 'gorsel', f'{kod}_{imgid}_{b}.jpg')):
            boy = b
            break
    yol_parca = f'{kod[:3]}/{kod[3:6]}/{kod[6:9]}/{kod[9:]}' if len(kod) > 8 else kod
    ad = f'{kod}_{imgid}_{boy}.jpg'
    yerel = os.path.join(ONBELLEK, 'gorsel', ad)
    if yeniden or not os.path.exists(yerel):
        url = KOVA + yol_parca + (f'/{imgid}.400.jpg' if boy == '400' else f'/{imgid}.jpg')
        veri = getir(url, 'gorsel', GORSEL_ARA, ikili=True)
        if not veri:
            return None
        os.makedirs(os.path.dirname(yerel), exist_ok=True)
        open(yerel, 'wb').write(veri)
    try:
        im = Image.open(yerel)
        if boy == 'full' and im.format == 'JPEG':
            # Büyük JPEG'i küçültülmüş çöz (kırpılan bölge yine ≥ 2×KUTU kalır); koordinatlar orana göre ölçeklenir.
            f = min(1, 2 * (hedef or KUTU) / max(1, max(im.width * oran[0], im.height * oran[1])))
            im.draft('RGB', (max(1, round(im.width * f)), max(1, round(im.height * f))))
        im.load()
    except Exception:
        return None
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        zemin = Image.new('RGB', im.size, (255, 255, 255))
        zemin.paste(im, mask=im.split()[-1])
        im = zemin
    else:
        im = im.convert('RGB')
    if aci:
        im = im.rotate(-aci, expand=True, fillcolor=(255, 255, 255))
    if kirp:
        sx, sy = im.width / rw, im.height / rh
        kutu = (max(0, round(x1 * sx)), max(0, round(y1 * sy)),
                min(im.width, round(x2 * sx)), min(im.height, round(y2 * sy)))
        if kutu[2] - kutu[0] < 10 or kutu[3] - kutu[1] < 10:
            return None
        im = im.crop(kutu)
    if sadece_kirp:
        return im                      # tools/zemin-sil.py: OFF'un seçili kırpması, küçültülmeden
    if max(im.size) < 100:
        return None
    o = min(1, KUTU / max(im.size))
    if o < 1:
        im = im.resize((max(1, round(im.width * o)), max(1, round(im.height * o))), Image.LANCZOS)
    for kalite in (78, 72, 66, 60, 54, 48, 42, 36, 30):
        tampon = io.BytesIO()
        im.save(tampon, 'WEBP', quality=kalite, method=6)
        if tampon.tell() <= AZAMI_BAYT:
            break
    os.makedirs(GORSEL_DIZIN, exist_ok=True)
    open(os.path.join(GORSEL_DIZIN, f'{kod}.webp'), 'wb').write(tampon.getvalue())
    return f'img/urun/{kod}.webp', list(im.size)


def adaylar(kat, gorulen, elenen, yeniden):
    """Arama sonuçlarından ön elemeyi geçen barkodlar (popülerlik sırasıyla)."""
    sorgular = [f'categories:"{e}"' for e in kat['etiket']] + kat['metin']
    secilen, sinir = [], kat['hedef'] * 2
    for sorgu in sorgular:
        for sayfa in range(1, AZAMI_SAYFA + 1):
            hits = ara(sorgu, sayfa, yeniden)
            for h in hits:
                kod = str(h.get('code') or '')
                if not re.fullmatch(r'\d{8,14}', kod):
                    continue
                if kod in gorulen:
                    continue
                gorulen.add(kod)
                b, neden = besin_oku(h.get('nutriments') or {})
                if neden:
                    elenen[neden] += 1
                    continue
                if tutarsiz(b, 'ml' if kat['id'] in ICECEK else 'g', kat['id']):
                    elenen['besin-tutarsiz'] += 1
                    continue
                if not (h.get('selected_images') or {}).get('front'):
                    elenen['gorsel-yok'] += 1
                    continue
                secilen.append(kod)
            if len(hits) < SAYFA or len(secilen) >= sinir:
                break
        if len(secilen) >= sinir:
            break
    return secilen


def urun_isle(kod, kat, elenen, ad_anahtarlari, yeniden):
    d = onbellekli_json(f'urun_{kod}.json', URUN + kod + '?fields=' + URUN_ALANLARI_API, 'urun', URUN_ARA, yeniden)
    p = (d or {}).get('product')
    if not p:
        elenen['urun-okunamadi'] += 1
        return None
    if 'en:turkey' not in (p.get('countries_tags') or []):
        elenen['turkiye-disi'] += 1
        return None
    ad = ad_duzelt(p.get('product_name_tr') or p.get('product_name') or p.get('product_name_en'))
    marka = marka_duzelt(p.get('brands'))
    if not ad or not marka or 'fakeapp' in (ad + marka).lower():
        elenen['ad-marka-yok'] += 1
        return None
    b, neden = besin_oku(p.get('nutriments') or {})
    if neden:
        elenen[neden] += 1
        return None
    birim = birim_bul(p, kat['id'])
    if tutarsiz(b, birim, kat['id']):
        elenen['besin-tutarsiz'] += 1
        return None
    k = anahtar(marka) + '|' + anahtar(ad)
    if k in ad_anahtarlari:
        elenen['yinelenen'] += 1
        return None
    sec, ham = on_yuz(p)
    if not sec:
        elenen['gorsel-yok'] += 1
        return None
    g = gorsel_hazirla(kod, sec, ham, yeniden)
    if not g:
        elenen['gorsel-kucuk-bozuk'] += 1
        return None
    ad_anahtarlari.add(k)
    yuvarla = lambda v: None if v is None else round(v, 2 if v < 1 else 1)
    porsiyon = miktar(p.get('serving_quantity'), p.get('serving_quantity_unit') or birim)
    paket = miktar(p.get('product_quantity'), p.get('product_quantity_unit') or birim)
    if porsiyon and paket and porsiyon > paket * 1.01:
        porsiyon = None
    return {
        'barkod': kod, 'marka': marka, 'ad': ad, 'kategori': kategori_duzelt(p.get('categories_tags'), kat['id']),
        'birim': birim,
        'kcal': round(b['kcal']), 'protein': yuvarla(b['protein']), 'yag': yuvarla(b['yag']),
        'doymusYag': yuvarla(b['doymusYag']), 'karbonhidrat': yuvarla(b['karbonhidrat']),
        'seker': yuvarla(b['seker']), 'lif': yuvarla(b['lif']), 'tuz': yuvarla(b['tuz']),
        'sodyumMg': round(b['tuz'] / 2.5 * 1000),
        'porsiyonG': porsiyon, 'paketG': paket,
        'gorsel': g[0], 'gorselBoyut': g[1],
        'kaynak': KAYNAK_SAYFA + kod,
        'yukleyici': ham.get('uploader') or None,
        'lisans': dict(LISANS),
    }


def main():
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    arg = [a for a in sys.argv[1:] if not a.startswith('--')]
    yeniden = '--yeniden' in sys.argv
    secili = [k for k in KATEGORILER if not arg or k['id'] in arg]
    if arg and len(secili) != len(arg):
        sys.exit('Bilinmeyen kategori. Seçenekler: ' + ', '.join(k['id'] for k in KATEGORILER))
    eski = {}
    if arg and os.path.exists(MANIFEST):
        eski = json.load(open(MANIFEST, encoding='utf-8'))
    korunan = [u for u in eski.get('urunler', []) if u['kategori'] not in arg]
    gorulen = {u['barkod'] for u in korunan}
    ad_anahtarlari = {anahtar(u['marka']) + '|' + anahtar(u['ad']) for u in korunan}
    urunler, ozet_kat, elenen = list(korunan), {}, {}
    for kat in KATEGORILER:
        if kat not in secili:
            # Seçilmeyen kategoriler aramaya girmez, ama öncelik sırası korunsun diye barkodları görülmüş sayılır.
            continue
        e = {n: 0 for n in ('besin-eksik', 'besin-tutarsiz', 'gorsel-yok', 'gorsel-kucuk-bozuk', 'yinelenen',
                            'turkiye-disi', 'ad-marka-yok', 'urun-okunamadi', 'hedef-asimi')}
        print(f'[{kat["id"]}] aranıyor', flush=True)
        kodlar = adaylar(kat, gorulen, e, yeniden)
        tutulan = []
        for kod in kodlar:
            if len(tutulan) >= kat['hedef']:
                e['hedef-asimi'] += 1
                continue
            u = urun_isle(kod, kat, e, ad_anahtarlari, yeniden)
            if u:
                tutulan.append(u)
                print(f'  + {kod} {u["marka"]} · {u["ad"]}', flush=True)
        urunler += tutulan
        ozet_kat[kat['id']] = len(tutulan)
        elenen[kat['id']] = {k: v for k, v in e.items() if v}
        print(f'[{kat["id"]}] {len(tutulan)} ürün; elenen {elenen[kat["id"]]}', flush=True)
    # Görseli kalmayan eski dosyaları sil (yalnız img/urun altında, manifestte olmayan barkodlar).
    gecerli = {u['barkod'] for u in urunler}
    if os.path.isdir(GORSEL_DIZIN):
        for f in os.listdir(GORSEL_DIZIN):
            if f.endswith('.webp') and f[:-5] not in gecerli:
                os.remove(os.path.join(GORSEL_DIZIN, f))
    sira = {k['id']: i for i, k in enumerate(KATEGORILER)}
    urunler.sort(key=lambda u: (sira.get(u['kategori'], len(sira)), anahtar(u['marka']), anahtar(u['ad'])))
    kat_sayi = dict(Counter(u['kategori'] for u in urunler))
    boyut = sum(os.path.getsize(os.path.join(KOK, u['gorsel'])) for u in urunler)
    eski_elenen = (eski.get('ozet') or {}).get('elenen') or {}
    manifest = {
        'surum': 1,
        'uretim': date.today().isoformat(),
        'arac': 'tools/urun-indir.py',
        'kaynak': 'Open Food Facts (https://world.openfoodfacts.org)',
        'lisans': {'veri': 'Open Database License (ODbL) 1.0 — https://opendatacommons.org/licenses/odbl/1-0/',
                   'gorsel': 'Creative Commons Attribution-ShareAlike 3.0 — '
                             'https://creativecommons.org/licenses/by-sa/3.0/',
                   'atif': '© Open Food Facts katkıcıları. Görseller kırpıldı ve küçültüldü (yeniden boyutlandırma, '
                           'WebP sıkıştırma); içerik değiştirilmedi.'},
        'alanlar': {
            'birim': "Besin değerleri 100 g (birim 'g') ya da 100 ml (birim 'ml') başınadır.",
            'kcal': 'kcal', 'protein': 'g', 'yag': 'g', 'doymusYag': 'g', 'karbonhidrat': 'g', 'seker': 'g',
            'lif': 'g; etikette yoksa null', 'tuz': 'g', 'sodyumMg': 'mg (tuz / 2,5)',
            'porsiyonG': 'etiketteki porsiyon, g ya da ml; yoksa null',
            'paketG': 'paket miktarı, g ya da ml; yoksa null',
            'gorsel': 'depo köküne göre yol', 'gorselBoyut': '[genişlik, yükseklik] px',
            'kaynak': 'Open Food Facts ürün sayfası', 'yukleyici': 'görseli yükleyen OFF kullanıcısı',
            'kategori': {k['id']: k['ad'] for k in KATEGORILER},
        },
        'ozet': {'urun': len(urunler), 'kategori': kat_sayi, 'gorselToplamBayt': boyut,
                 'elenen': {**{k: v for k, v in eski_elenen.items() if k not in elenen}, **elenen}},
        'urunler': [{a: u.get(a) for a in URUN_ALANLARI} for u in urunler],
    }
    os.makedirs(os.path.dirname(MANIFEST), exist_ok=True)
    with open(MANIFEST, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print(f'\nToplam {len(urunler)} ürün, görseller {boyut / 1024 / 1024:.2f} MB')
    for k, v in kat_sayi.items():
        print(f'  {k:16} {v}')


if __name__ == '__main__':
    main()
