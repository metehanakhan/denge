# Ürün içerik bilgilerini manifeste ekler ve katkı sözlüğünü üretir (17 Aralık 2026).
#
# Kullanım (depo kökünden, urun-indir.py ve urun-market.py'den SONRA):
#   python tools/urun-bilgi.py
#
# Kaynak yalnız Open Food Facts (ODbL): ürün ucu /api/v2/product/<barkod> ve OFF taksonomileri
# (additives.json, additives_classes.json; https://world.openfoodfacts.org/data/taxonomies/).
# Barkodu olmayan market etiketi kayıtlarında alanlar null kalır.
#
# Her ürüne eklenen alanlar (kaynakta yoksa null; hiçbiri uydurulmaz):
#   icindekiler        içindekiler metni: ingredients_text_tr, yoksa ingredients_text (ürünün etiket dili)
#   alerjenler, izEser OFF allergens_tags / traces_tags, Türkçe adlarla
#   katkilar           E-kodları (additives_tags), ayrıntı tools/veri/katki-sozlugu.json'da
#   nova               1-4 işlenme düzeyi (nova_group)
#   nutriscore         a-e (nutriscore_grade; 'unknown'/'not-applicable' ise null)
#   palmYagi           'evet' | 'hayır' | 'bilinmiyor'
#   tatlandirici       içindekiler/katkılarda bulunan tatlandırıcılar (liste) ya da null
#   vegan, vejetaryen, glutensiz   yalnız etikette açıkça yazıyorsa (labels_tags) true, yoksa null
#   uretici, mensei    brand_owner / manufacturing_places, origin_tr / origins
#   kaynakTarihi       verinin çekildiği gün
import importlib.util, json, os, re, sys
from collections import Counter
from datetime import date

_spec = importlib.util.spec_from_file_location('urun_indir', os.path.join(os.path.dirname(__file__), 'urun-indir.py'))
ui = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ui)

KOK = ui.KOK
TAKSONOMI = os.path.join(ui.ONBELLEK, 'taksonomi')
SOZLUK = os.path.join(KOK, 'tools', 'veri', 'katki-sozlugu.json')
BILGI_ALANLARI = ('code,lang,ingredients_text_tr,ingredients_text,allergens_tags,traces_tags,additives_tags,'
                  'nova_group,nutriscore_grade,ingredients_from_palm_oil_n,ingredients_analysis_tags,labels_tags,'
                  'brand_owner,manufacturing_places,origins,origin_tr')
YENI_ALANLAR = ['icindekiler', 'alerjenler', 'izEser', 'katkilar', 'nova', 'nutriscore', 'palmYagi', 'tatlandirici',
                'vegan', 'vejetaryen', 'glutensiz', 'uretici', 'mensei', 'kaynakTarihi']

ALERJEN = {'gluten': 'gluten', 'milk': 'süt', 'eggs': 'yumurta', 'nuts': 'sert kabuklu yemiş',
           'peanuts': 'yer fıstığı', 'soybeans': 'soya', 'sesame-seeds': 'susam', 'celery': 'kereviz',
           'mustard': 'hardal', 'fish': 'balık', 'crustaceans': 'kabuklu deniz ürünü', 'molluscs': 'yumuşakça',
           'lupin': 'acı bakla', 'sulphur-dioxide-and-sulphites': 'sülfit', 'gelatin': 'jelatin', 'pork': 'domuz',
           'beef': 'sığır', 'chicken': 'tavuk', 'apple': 'elma', 'orange': 'portakal', 'peach': 'şeftali',
           'banana': 'muz', 'kiwi': 'kivi'}
# OFF katkı sınıflarının Türkçesi (Türk Gıda Kodeksi Gıda Katkı Maddeleri Yönetmeliği'ndeki işlev adları).
SINIF = {'colour': 'renklendirici', 'natural-colours': 'doğal renklendirici', 'preservative': 'koruyucu',
         'natural-preservative': 'doğal koruyucu', 'antioxidant': 'antioksidan',
         'natural-antioxidant': 'doğal antioksidan', 'emulsifier': 'emülgatör', 'natural-emulsifier': 'doğal emülgatör',
         'emulsifying-salts': 'eritme tuzu', 'thickener': 'kıvam arttırıcı', 'natural-thickener': 'doğal kıvam arttırıcı',
         'stabiliser': 'stabilizör', 'natural-stabilizer': 'doğal stabilizör', 'gelling-agent': 'jelleştirici',
         'sweetener': 'tatlandırıcı', 'flavour-enhancer': 'aroma arttırıcı', 'acidity-regulator': 'asitlik düzenleyici',
         'acid': 'asit', 'raising-agent': 'kabartıcı', 'anti-caking-agent': 'topaklanmayı önleyici',
         'humectant': 'nem verici', 'glazing-agent': 'parlatıcı', 'firming-agent': 'sertleştirici',
         'sequestrant': 'sekestran (metal bağlayıcı)', 'bulking-agent': 'dolgu maddesi', 'carrier': 'taşıyıcı',
         'modified-starch': 'modifiye nişasta', 'flour-treatment-agent': 'un işlem maddesi',
         'anti-foaming-agent': 'köpük önleyici', 'foaming-agent': 'köpürtücü', 'packaging-gas': 'ambalaj gazı',
         'propellent-gas': 'itici gaz', 'colour-retention-agent': 'renk koruyucu', 'colour-stabiliser': 'renk sabitleyici',
         'minerals': 'mineral', 'amino-acids': 'amino asit', 'enriching-substances': 'zenginleştirici',
         'other-nutritional-substances': 'besin öğesi', 'salt-substitute': 'tuz ikamesi',
         'carbonating-agent': 'karbonatlaştırıcı', 'bleaching-agent': 'ağartıcı', 'bread-improver': 'ekmek geliştirici',
         'release-agent': 'ayırıcı', 'coagulant': 'pıhtılaştırıcı', 'creaming-agent': 'kremalaştırıcı',
         'nucleotides': 'nükleotit', 'enhancer': 'arttırıcı', 'fruit-preservative': 'meyve koruyucu',
         'concentrated-plant-colour': 'konsantre bitki rengi', 'anti-bulking-agent': 'topaklanma önleyici',
         'cooking-enhancer': 'pişirme yardımcısı', 'natural-firming-agent': 'doğal sertleştirici'}
# OFF'ta Türkçe adı olmayan, raflarımızda sık geçen katkıların Türkçe adı.
AD_TR = {'e100': 'Kurkumin', 'e101': 'Riboflavin', 'e110': 'Gün batımı sarısı FCF', 'e120': 'Karmin',
         'e129': 'Allura kırmızısı AC', 'e133': 'Brilliant mavisi FCF', 'e140': 'Klorofil',
         'e141': 'Klorofil bakır kompleksleri', 'e150a': 'Sade karamel', 'e150c': 'Amonyak karameli',
         'e150d': 'Sülfit amonyak karameli', 'e153': 'Bitkisel karbon', 'e160a': 'Karotenler', 'e160c': 'Paprika ekstraktı',
         'e162': 'Pancar kırmızısı', 'e163': 'Antosiyaninler', 'e170': 'Kalsiyum karbonat', 'e171': 'Titanyum dioksit',
         'e200': 'Sorbik asit', 'e202': 'Potasyum sorbat', 'e211': 'Sodyum benzoat', 'e220': 'Kükürt dioksit',
         'e223': 'Sodyum metabisülfit', 'e270': 'Laktik asit', 'e290': 'Karbondioksit', 'e296': 'Malik asit',
         'e300': 'Askorbik asit', 'e301': 'Sodyum askorbat', 'e306': 'Tokoferol', 'e307': 'Alfa-tokoferol',
         'e322': 'Lesitinler', 'e322i': 'Lesitin', 'e325': 'Sodyum laktat', 'e330': 'Sitrik asit', 'e331': 'Sodyum sitratlar',
         'e332': 'Potasyum sitratlar', 'e333': 'Kalsiyum sitratlar', 'e334': 'Tartarik asit', 'e338': 'Fosforik asit',
         'e339': 'Sodyum fosfatlar', 'e340': 'Potasyum fosfatlar', 'e341': 'Kalsiyum fosfatlar', 'e401': 'Sodyum aljinat',
         'e406': 'Agar', 'e407': 'Karragenan', 'e410': 'Keçiboynuzu gamı', 'e412': 'Guar gamı', 'e414': 'Arap zamkı',
         'e415': 'Ksantan gam', 'e418': 'Gellan gam', 'e420': 'Sorbitol', 'e422': 'Gliserol', 'e440': 'Pektinler',
         'e440i': 'Pektin', 'e442': 'Amonyum fosfatidler', 'e450': 'Difosfatlar', 'e450i': 'Disodyum difosfat',
         'e451': 'Trifosfatlar', 'e452': 'Polifosfatlar', 'e460': 'Selüloz', 'e466': 'Karboksi metil selüloz',
         'e471': 'Yağ asitlerinin mono ve digliseritleri', 'e472e': 'Mono ve digliseritlerin diasetil tartarik asit esterleri',
         'e476': 'Poligliserol polirisinoleat', 'e481': 'Sodyum stearoil-2-laktilat', 'e491': 'Sorbitan monostearat',
         'e500': 'Sodyum karbonatlar', 'e500ii': 'Sodyum bikarbonat', 'e501': 'Potasyum karbonatlar',
         'e503': 'Amonyum karbonatlar', 'e503ii': 'Amonyum bikarbonat', 'e504': 'Magnezyum karbonatlar',
         'e508': 'Potasyum klorür', 'e509': 'Kalsiyum klorür', 'e516': 'Kalsiyum sülfat', 'e551': 'Silisyum dioksit',
         'e621': 'Monosodyum glutamat', 'e627': 'Disodyum guanilat', 'e631': 'Disodyum inosinat',
         'e635': 'Disodyum 5\'-ribonükleotitler', 'e901': 'Balmumu', 'e903': 'Karnauba mumu', 'e904': 'Şellak',
         'e950': 'Asesülfam K', 'e951': 'Aspartam', 'e952': 'Siklamatlar', 'e954': 'Sakarin', 'e955': 'Sukraloz',
         'e960': 'Steviol glikozitleri', 'e965': 'Maltitol', 'e967': 'Ksilitol', 'e968': 'Eritritol',
         'e1100': 'Amilaz', 'e1400': 'Dekstrin', 'e1404': 'Okside nişasta', 'e1412': 'Distarch fosfat',
         'e1414': 'Asetillenmiş distarch fosfat', 'e1420': 'Asetillenmiş nişasta', 'e1422': 'Asetillenmiş distarch adipat',
         'e1442': 'Hidroksipropil distarch fosfat', 'e1450': 'Nişasta sodyum oktenil süksinat', 'e1520': 'Propilen glikol',
         # OFF'ta Türkçe adı olmayan ya da yarım çevrilmiş olanlar (1.20.2)
         'e14xx': 'Modifiye nişasta', 'e141ii': 'Klorofilin bakır kompleksleri', 'e160ai': 'Beta-karoten',
         'e160aii': 'Bitkisel karotenler', 'e160aiii': 'Beta-karoten (mantar kaynaklı)', 'e160b': 'Annatto',
         'e160bii': 'Annatto norbiksin', 'e160e': "Beta-apo-8'-karotenal", 'e172': 'Demir oksitler',
         'e210': 'Benzoik asit', 'e262ii': 'Sodyum diasetat', 'e282': 'Kalsiyum propiyonat',
         'e304i': 'Askorbil palmitat', 'e316': 'Sodyum eritorbat', 'e320': 'Bütillenmiş hidroksianisol (BHA)',
         'e331iii': 'Trisodyum sitrat', 'e333iii': 'Trikalsiyum sitrat', 'e336i': 'Monopotasyum tartarat',
         'e339ii': 'Disodyum fosfat', 'e339iii': 'Trisodyum fosfat', 'e341i': 'Monokalsiyum fosfat',
         'e341iii': 'Trikalsiyum fosfat', 'e417': 'Tara zamkı', 'e420ii': 'Sorbitol şurubu', 'e432': 'Polisorbat 20',
         'e433': 'Polisorbat 80', 'e435': 'Polisorbat 60', 'e444': 'Sakaroz asetat izobütirat',
         'e445': 'Odun reçinesi gliserol esterleri', 'e450iii': 'Tetrasodyum difosfat', 'e452i': 'Sodyum polifosfat',
         'e461': 'Metil selüloz', 'e464': 'Hidroksipropil metil selüloz',
         'e472a': 'Mono ve digliseritlerin asetik asit esterleri',
         'e472b': 'Mono ve digliseritlerin laktik asit esterleri', 'e475': 'Yağ asitlerinin poligliserol esterleri',
         'e492': 'Sorbitan tristearat', 'e501i': 'Potasyum karbonat', 'e502': 'Karbonatlar',
         'e503i': 'Amonyum karbonat', 'e507': 'Hidroklorik asit', 'e521': 'Alüminyum sodyum sülfat',
         'e536': 'Potasyum ferrosiyanür', 'e570': 'Yağ asitleri', 'e575': 'Glukono delta lakton'}
TATLANDIRICI_E = {'e420', 'e421', 'e950', 'e951', 'e952', 'e953', 'e954', 'e955', 'e957', 'e959', 'e960', 'e960a',
                  'e961', 'e962', 'e964', 'e965', 'e966', 'e967', 'e968', 'e969'}
TATLANDIRICI_SOZ = {'aspartam': 'Aspartam', 'sukraloz': 'Sukraloz', 'asesülfam': 'Asesülfam K', 'acesulfam': 'Asesülfam K',
                    'stevya': 'Steviol glikozitleri', 'stevia': 'Steviol glikozitleri', 'steviol': 'Steviol glikozitleri',
                    'sakarin': 'Sakarin', 'siklamat': 'Siklamatlar', 'maltitol': 'Maltitol', 'sorbitol': 'Sorbitol',
                    'ksilitol': 'Ksilitol', 'eritritol': 'Eritritol', 'isomalt': 'İzomalt', 'izomalt': 'İzomalt'}


def taksonomi(ad):
    yol = os.path.join(TAKSONOMI, ad + '.json')
    if not os.path.exists(yol):
        veri = ui.getir(f'https://world.openfoodfacts.org/data/taxonomies/{ad}.json', 'ara', ui.ARAMA_ARA)
        os.makedirs(TAKSONOMI, exist_ok=True)
        json.dump(veri, open(yol, 'w', encoding='utf-8'), ensure_ascii=False)
    return json.load(open(yol, encoding='utf-8'))


def etiket_ad(t):
    t = str(t)
    if t.startswith('en:'):
        return ALERJEN.get(t[3:], t[3:].replace('-', ' '))
    return re.sub(r'^[a-z]{2}:', '', t).replace('-', ' ')


def ekod(t):
    m = re.fullmatch(r'en:(e\d+[a-z]*)', str(t))
    return m.group(1) if m else None


def ekod_yaz(k):
    return 'E' + k[1:]          # e322i → E322i (son ek küçük harf, AB yazımı)


def metin_temizle(s):
    s = re.sub(r'\s+', ' ', (s or '').replace('_', '')).strip()
    return s or None


def bilgi(kod):
    d = ui.onbellekli_json(f'bilgi_{kod}.json', ui.URUN + kod + '?fields=' + BILGI_ALANLARI, 'urun', ui.URUN_ARA, False)
    p = (d or {}).get('product') or {}
    icindekiler = metin_temizle(p.get('ingredients_text_tr')) or metin_temizle(p.get('ingredients_text'))
    katkilar = {k for k in map(ekod, p.get('additives_tags') or []) if k}
    # OFF hem üst kodu hem alt kodu yazar (E322 ve E322i): alt kod varsa üst kodu atla.
    katkilar = sorted((k for k in katkilar if not any(o != k and o.startswith(k) and not o[len(k)].isdigit()
                                                      for o in katkilar)),
                      key=lambda k: (int(re.search(r'\d+', k).group()), k))
    etiketler = set(p.get('labels_tags') or [])
    analiz = set(p.get('ingredients_analysis_tags') or [])
    kucuk = ui.tr_kucuk(icindekiler or '')
    if (p.get('ingredients_from_palm_oil_n') or 0) > 0 or 'palm' in kucuk or 'en:palm-oil' in analiz:
        palm = 'evet'
    elif 'en:palm-oil-free' in analiz or (
            icindekiler and not re.search(r'bitkisel (ya[gğ]|ya[gğ]lar)|margarin|vegetable (oil|fat)|shortening', kucuk)):
        # Türü yazılmamış "bitkisel yağ" palm olabilir: o durumda 'bilinmiyor'.
        palm = 'hayır'
    else:
        palm = 'bilinmiyor'
    tatli = {AD_TR.get(k, k.upper()) for k in katkilar if k in TATLANDIRICI_E}
    tatli |= {v for s, v in TATLANDIRICI_SOZ.items() if s in kucuk}
    nova = p.get('nova_group')
    ns = (p.get('nutriscore_grade') or '').lower()
    return {
        'icindekiler': icindekiler,
        'alerjenler': sorted({etiket_ad(t) for t in p.get('allergens_tags') or [] if t != 'en:none'}) or None,
        'izEser': sorted({etiket_ad(t) for t in p.get('traces_tags') or [] if t != 'en:none'}) or None,
        'katkilar': [ekod_yaz(k) for k in katkilar] or None,
        'nova': int(nova) if str(nova) in ('1', '2', '3', '4') else None,
        'nutriscore': ns if ns in ('a', 'b', 'c', 'd', 'e') else None,
        'palmYagi': palm,
        'tatlandirici': sorted(tatli) or None,
        'vegan': True if 'en:vegan' in etiketler else None,
        'vejetaryen': True if ('en:vegetarian' in etiketler or 'en:vegan' in etiketler) else None,
        'glutensiz': True if ('en:no-gluten' in etiketler or 'en:gluten-free' in etiketler) else None,
        'uretici': metin_temizle(p.get('brand_owner')) or metin_temizle(p.get('manufacturing_places')),
        'mensei': metin_temizle(p.get('origin_tr')) or metin_temizle(p.get('origins')),
        'kaynakTarihi': date.today().isoformat(),
    }, katkilar


def sozluk_yaz(kodlar):
    tak = taksonomi('additives')
    out = {}
    for k in sorted(kodlar, key=lambda k: (int(re.search(r'\d+', k).group()), k)):
        t = tak.get('en:' + k) or {}
        g = lambda alan: (t.get(alan) or {}).get('en')
        adlar = t.get('name') or {}
        ad = AD_TR.get(k) or re.sub(r'^E\w+\s*-\s*', '', adlar.get('tr') or '') or \
            re.sub(r'^E\w+\s*-\s*', '', adlar.get('en') or '') or k.upper()
        siniflar = [SINIF.get(c.strip().removeprefix('en:'), c.strip().removeprefix('en:').replace('-', ' '))
                    for c in (g('additives_classes') or '').split(',') if c.strip()]
        adi = g('efsa_evaluation_adi')
        islev = ', '.join(siniflar) if siniflar else None
        cumle = f'{ad}, gıdalarda {islev} olarak kullanılan, izinli bir katkı maddesidir.' if islev else \
            f'{ad}, gıdalarda kullanımına izin verilen bir katkı maddesidir.'
        if adi:
            cumle += (f' EFSA günlük kabul edilebilir alımını vücut ağırlığının kilogramı başına {adi} mg olarak '
                      'belirlemiştir; normal beslenmede bu miktara yaklaşılması beklenmez.')
        elif g('efsa_evaluation') or g('efsa_evaluation_url'):
            cumle += ' EFSA tarafından değerlendirilmiştir.'
        out[ekod_yaz(k)] = {
            'ad': ad,
            'adKaynak': 'ceviri' if k in AD_TR else ('off-tr' if adlar.get('tr') else 'off-en'),
            'islev': siniflar or None,
            'aciklama': cumle,
            'efsa': {'gunlukAlimMgKg': float(adi) if adi and re.fullmatch(r'\d+(\.\d+)?', adi) else adi,
                     'tarih': g('efsa_evaluation_date'), 'kaynak': g('efsa_evaluation_url'),
                     'asiriAlimRiski': {'en:no': 'yok', 'en:moderate': 'orta', 'en:high': 'yüksek'}.get(
                         g('efsa_evaluation_overexposure_risk'))} if (adi or g('efsa_evaluation_url')) else None,
            'tatlandirici': True if k in TATLANDIRICI_E else None,
            'palmKaynakli': True if g('from_palm_oil') == 'yes' else None,
        }
    veri = {'kaynak': 'Open Food Facts katkı taksonomisi (ODbL), EFSA bilimsel görüşleri (efsa.kaynak bağlantıları); '
                      'işlev adları Türk Gıda Kodeksi Gıda Katkı Maddeleri Yönetmeliği adlandırması',
            'uretim': date.today().isoformat(),
            'not': "efsa.gunlukAlimMgKg: kabul edilebilir günlük alım, mg / kg vücut ağırlığı / gün. adKaynak 'ceviri' "
                   "olanlar OFF'ta Türkçe adı olmadığı için bu projede Türkçeleştirildi.",
            'katkilar': out}
    with open(SOZLUK, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(veri, f, ensure_ascii=False, indent=1)
        f.write('\n')
    return out


def main():
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    m = json.load(open(ui.MANIFEST, encoding='utf-8'))
    tum_katki = set()
    for i, u in enumerate(m['urunler'], 1):
        if u.get('barkod') and (u.get('kaynak') or '').startswith('http'):
            b, katkilar = bilgi(u['barkod'])
            tum_katki |= set(katkilar)
        else:
            b = {a: None for a in YENI_ALANLAR}
            b['palmYagi'] = 'bilinmiyor'
        u.update(b)
        if i % 200 == 0:
            print(f'  {i}/{len(m["urunler"])}', flush=True)
    sozluk = sozluk_yaz(tum_katki)
    U = m['urunler']
    say = lambda a: sum(1 for u in U if u.get(a) not in (None, [], 'bilinmiyor'))
    m['alanlar'].update({
        'icindekiler': 'içindekiler metni (Türkçe varsa Türkçe); kaynakta yoksa null',
        'alerjenler': 'alerjenler (Türkçe adlar), OFF allergens_tags; yoksa null', 'izEser': 'iz miktarda bulunabilecekler',
        'katkilar': 'E-kodları; ayrıntı tools/veri/katki-sozlugu.json', 'nova': '1-4 işlenme düzeyi (NOVA)',
        'nutriscore': 'a-e; yoksa null', 'palmYagi': "'evet' | 'hayır' | 'bilinmiyor'",
        'tatlandirici': 'bulunan tatlandırıcılar; yoksa null',
        'vegan': 'yalnız etikette açıkça yazıyorsa true', 'vejetaryen': 'yalnız etikette açıkça yazıyorsa true',
        'glutensiz': 'yalnız etikette açıkça yazıyorsa true', 'uretici': 'marka sahibi ya da üretim yeri',
        'mensei': 'menşei', 'kaynakTarihi': 'içerik bilgisinin çekildiği gün'})
    m['ozet']['icerik'] = {a: say(a) for a in YENI_ALANLAR if a != 'kaynakTarihi'}
    m['ozet']['icerik']['katkiSozlugu'] = len(sozluk)
    m['arac'] = 'tools/urun-indir.py + tools/urun-market.py + tools/urun-bilgi.py'
    with open(ui.MANIFEST, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(m, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print(json.dumps(m['ozet']['icerik'], ensure_ascii=False))


if __name__ == '__main__':
    main()
