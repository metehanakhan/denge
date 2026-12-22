# --uygula DURDURULDU (kullanıcı kararı, 22 Aralık 2026): market görselleri lisanssız olduğu için uygulamadan çıkarıldı.
# Ürün görselleri artık türe göre ortak: tools/veri/urun-tur.json, tools/urun-tur-gorsel.py.
# Görseli olmayan ürünlere market ürün sayfasından görsel bulur (18 Aralık 2026, kullanıcı kararı: "49 ürüne de
# resmini bulun"; görselsiz kalan bütün ürünler için).
#
# Kaynaklar: Migros, Macrocenter (Migros grubu) ve ŞOK site haritaları (robots.txt'te yayımlanan sitemap; arama
# sayfaları robots.txt'te yasak olduğu için kullanılmaz). A101 (Cloudflare doğrulaması) ve CarrefourSA (403)
# denenmez. Hesap/giriş yok; tanımlı User-Agent; istekler arasında bekleme.
#
# Eşleşme (yanlış görsel, görselsizden kötüdür):
#   - markanın bütün kelimeleri ürün adresinde (slug) geçmeli,
#   - marka dışı ad kelimelerinin (ilk 5 harf) Jaccard benzerliği ≥ 0,67,
#   - gramaj: iki tarafta da varsa %5 içinde eşit (çoklu paket "3 x 40 g" toplamıyla da kabul),
#   - ya da (ikinci kural) gramaj birebir, benzerlik ≥ 0,5 ve ürün adının en çok bir kelimesi markette yok,
#   - RED listesindekiler (paftada gözle reddedilen) hiç eşleşmez. Bulunanların hepsi paftada gözle doğrulandı.
# Görsel: Migros/Macrocenter ürün kodu adresteki onaltılık kimlikten çıkar, REST ürün ekranından PRODUCT_HD (1650 px)
# alınır; ŞOK'ta ürün sayfasının ilk ürün görseli (özgün boy).
#
# Kullanım (depo kökünden):
#   python tools/urun-gorsel-bul.py            # bul → tools/veri/gorsel-bul.json (karar ve nedenleri)
#   python tools/urun-gorsel-bul.py --off      # OFF fotoğraflı ürünlere de market stüdyo görseli ara
#   python tools/urun-gorsel-bul.py --uygula   # bulunanları manifeste işle (sonra tools/zemin-sil.py --urun)
import importlib.util, json, os, re, sys, time

KARAR = ('Durduruldu (kullanıcı kararı, 22 Aralık 2026): market ve marka görselleri lisanssız olduğu için uygulamadan çıkarıldı. '
         'Ürünler türlerinin ortak görselini alır: tools/veri/urun-tur.json, tools/urun-tur-gorsel.py. '
         'Bu araç market görselini geri getireceği için çalışmaz.')

if __name__ == '__main__' and '--uygula' in sys.argv:
    sys.exit(KARAR)


_d = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('urun_indir', os.path.join(_d, 'urun-indir.py'))
ui = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ui)

KOK = ui.KOK
ONBELLEK = os.path.join(ui.ONBELLEK, 'sitemap')
CIKTI = os.path.join(KOK, 'tools', 'veri', 'gorsel-bul.json')
ESIK = 0.67
# Paftada gözle bakılıp reddedilen adaylar (çeşit tutmuyor): barkod → neden
RED = {
    '8683206346190': 'Jovia %100 kakao; markette yalnız %85 kakao var (çeşit farklı)',
    '8681324006149': 'Hüptrik çeşidi kayıtta yok; markette çilekli (çeşit belirsiz)',
    '8691225156935': 'kayıt dilimli kaşar; markette blok taze kaşar (biçim farklı)',
    '8683845051936': 'kayıt tuzlu yer fıstığı; markette yalnız "Osmaniye yer fıstığı" (tuzlu mu belirsiz)',
    '8691090002184': 'kayıt zeytinyağlı sade grissini; markette organik seri (çeşit belirsiz)',
    '8691588111565': 'kayıt vişne reçeli; markette organik seri (çeşit belirsiz)',
    '8690188373311': 'kayıt ithal pirinç; markette yerli pirinç (çeşit farklı)',
    '8691483019812': 'kayıt sade gouda; markette füme (çeşit farklı)',
}
# OFF fotoğrafı yerine adaylarda paftada gözle reddedilenler (çok sayıda; ayrı dosyada)
_RED_DOSYA = os.path.join(KOK, 'tools', 'veri', 'gorsel-bul-red.json')
if os.path.exists(_RED_DOSYA):
    RED.update(json.load(open(_RED_DOSYA, encoding='utf-8'))['red'])
# Elle eşleme (marka yazımı ya da ad farkı yüzünden kurala uymayan, gözle doğrulanmış): barkod → (site, ürün sayfası)
ELLE = {
    '8682887547582': ('migros', 'https://www.migros.com.tr/m-life-slim-style-elmali-bogurtlenli-meyve-bar-20-g-p-6ddd10'),
    '8694023910907': ('macrocenter', 'https://www.macrocenter.com.tr/m-life-yulaf-ezmesi-500-g-p-4dc044'),
    '54023567': ('migros', 'https://www.migros.com.tr/coca-cola-450-ml-p-7a3d6e'),
    '8692134668922': ('migros', 'https://www.migros.com.tr/ganik-sut-receli-270-g-p-6b9519'),
    '8697409147409': ('migros', 'https://www.migros.com.tr/migros-kirmizi-biber-dolgulu-yesil-zeytin-161-200-adet-kg-720-g-p-f47255'),
}
SITELER = {
    'migros': ('https://www.migros.com.tr/hermes/api/sitemaps/sitemap.xml', 'https://www.migros.com.tr/rest/'),
    'macrocenter': ('https://www.macrocenter.com.tr/hermes/api/sitemaps/sitemap.xml', 'https://www.macrocenter.com.tr/rest/'),
    'sok': ('https://www.sokmarket.com.tr/sitemap/sitemap.xml', None),
}
SITE_ADI = {'migros': 'Migros', 'macrocenter': 'Macrocenter', 'sok': 'ŞOK'}
# Manifestteki gorselKaynak: Migros sayfasından bulunanlar 'migros-sayfa' (urun-gorsel-market.py'nin raf görselleri
# 'migros'; o araç her çalışmada yalnız kendi 'migros' kayıtlarını baştan kurar).
KAYNAK = {'migros': 'migros-sayfa', 'macrocenter': 'macrocenter', 'sok': 'sok'}
KAYNAKLAR = os.path.join(KOK, 'tools', 'veri', 'gorsel-kaynaklari.md')
TR = str.maketrans('çğıöşüâîûÇĞİÖŞÜ', 'cgiosuaiuCGIOSU')
DUR = {'g', 'gr', 'ml', 'l', 'lt', 'kg', 'cl', 'li', 'lu', 'x', 've', 'adet', 'paket', 'p', 'and'}


def fold(s):
    return (s or '').replace('İ', 'i').replace('I', 'ı').lower().translate(TR)


def jet(s):
    """Ad kelimeleri; Türkçe ekler için ilk 5 harf (fıstığı/fıstık, chialı/chia, reçeli/reçel)."""
    return {w[:5] for w in re.findall(r'[a-z]+', fold(s)) if w not in DUR and len(w) > 1}


def gram(s):
    s = fold(s)
    m = re.search(r'(\d+)\s*x\s*(\d+(?:[.,]\d+)?)[-\s]*(kg|g|gr|ml|l|lt|cl)(?![a-z])', s.replace('-', ' '))
    carpan = 1
    if m:
        carpan, s = int(m.group(1)), f'{m.group(2)} {m.group(3)}'
    m = re.search(r'(\d+(?:[.,]\d+)?)[-\s]*(kg|g|gr|ml|l|lt|cl)(?![a-z])', s)
    if not m:
        return None
    return carpan * float(m.group(1).replace(',', '.')) * {'kg': 1000, 'g': 1, 'gr': 1, 'ml': 1, 'l': 1000,
                                                            'lt': 1000, 'cl': 10}[m.group(2)]


def metin(url, ara=1.0):
    veri = ui.getir(url, 'sitemap', ara, ikili=True)
    return veri.decode('utf-8', 'replace') if veri else ''


def site_haritasi(site):
    yol = os.path.join(ONBELLEK, site + '.txt')
    if os.path.exists(yol):
        return open(yol, encoding='utf-8').read().split()
    kok = metin(SITELER[site][0])
    parcalar = [u for u in re.findall(r'<loc>([^<]+)</loc>', kok) if 'product' in u]
    urller = []
    for p in parcalar:
        urller += re.findall(r'<loc>([^<]+)</loc>', metin(p))
    os.makedirs(ONBELLEK, exist_ok=True)
    open(yol, 'w', encoding='utf-8').write('\n'.join(urller))
    return urller


def gorsel_adresi(site, sayfa):
    if site in ('migros', 'macrocenter'):
        kimlik = int(sayfa.rsplit('-p-', 1)[1], 16)
        d = ui.onbellekli_json(f'{site}_urun_{kimlik}.json', SITELER[site][1] + f'products/screens/{kimlik}',
                               'migros', 1.5, False)
        s = json.dumps(d or {})
        m = re.search(r'"PRODUCT_HD": "([^"]+)"', s)
        return m.group(1) if m else None
    html = metin(sayfa, 1.5)
    m = re.search(r'images\.ceptesok\.com/[^"\\]*?(product-assets/[^"\\]+?\.(?:jpg|png|webp))', html)
    return 'https://images.ceptesok.com/' + m.group(1) if m else None


def bul():
    m = json.load(open(ui.MANIFEST, encoding='utf-8'))
    adres = []
    for site in SITELER:
        for url in site_haritasi(site):
            slug = re.sub(r'-p-[0-9a-f]+$', '', url.rstrip('/').split('/')[-1])
            adres.append((site, url, slug.replace('-', ' ')))
    # Önceki çalıştırmada bulunup manifeste işlenmiş olanlar korunur (yeniden aranmaz)
    onceki = json.load(open(CIKTI, encoding='utf-8')) if os.path.exists(CIKTI) else {}
    sonuc = {k: v for k, v in onceki.items() if v.get('durum') == 'bulundu' and k not in RED}
    off_modu = '--off' in sys.argv
    for u in m['urunler']:
        # --off: OFF fotoğrafı olan ürünlere de market stüdyo görseli aranır (elde tutulan / masada çekilmiş fotoğraflar)
        off_foto = off_modu and u.get('gorselKaynak') in ('off', 'off-benzer')
        if (u.get('gorsel') and not off_foto) or (u['barkod'] or u.get('marketKodu')) in sonuc:
            continue
        anahtar = u['barkod'] or u.get('marketKodu')
        mj, aj = jet(u['marka']), jet(u['ad']) - jet(u['marka'])
        kayit = {'ad': u['ad'], 'marka': u['marka'], 'paketG': u.get('paketG'), 'durum': 'bulunamadi'}
        if off_foto:
            kayit['offYerine'] = True
        if anahtar in ELLE:
            site, url = ELLE[anahtar]
            g = gorsel_adresi(site, url)
            if g:
                kayit.update({'durum': 'bulundu', 'site': site, 'sayfa': url, 'gorselUrl': g, 'yontem': 'elle',
                              'eslesen': re.sub(r'-p-[0-9a-f]+$', '', url.split('/')[-1]).replace('-', ' ')})
                sonuc[anahtar] = kayit
                continue
        if not mj or not aj:
            kayit['neden'] = 'marka ya da ad boş'
            sonuc[anahtar] = kayit
            continue
        adaylar, en_yakin = [], (0, None)
        for site, url, slug in adres:
            sj = jet(slug)
            if not mj <= sj:
                continue
            b = sj - mj
            j = len(aj & b) / max(1, len(aj | b))
            if j > en_yakin[0]:
                en_yakin = (j, slug)
            gm, pg = gram(slug), u.get('paketG')
            ayni_gram = bool(gm and pg and abs(gm - pg) / pg <= 0.05)
            if gm and pg and not ayni_gram:
                continue
            # İkinci kural: market adı daha uzun ama gramaj birebir ve ürün adının en çok bir kelimesi eksik.
            if j < ESIK and not (ayni_gram and j >= 0.5 and len(aj - b) <= 1):
                continue
            if anahtar in RED:
                continue
            adaylar.append((j + (0.05 if site != 'sok' else 0) + (0.1 if ayni_gram else 0), j, site, url, slug))
        if not adaylar and anahtar in RED:
            kayit['neden'] = RED[anahtar]
        elif not adaylar:
            kayit['neden'] = (f'en yakın: "{en_yakin[1]}" (benzerlik {en_yakin[0]:.2f}, eşik {ESIK}' +
                              (', ya da gramaj farklı)' if en_yakin[0] >= ESIK else ')')) if en_yakin[1] else \
                'marketlerde bu markanın ürünü yok'
        if not adaylar:
            sonuc[anahtar] = kayit
            continue
        adaylar.sort(key=lambda a: -a[0])
        for _, j, site, url, slug in adaylar[:3]:
            g = gorsel_adresi(site, url)
            if g:
                kayit.update({'durum': 'bulundu', 'site': site, 'sayfa': url, 'gorselUrl': g, 'eslesen': slug,
                              'benzerlik': round(j, 2)})
                break
        else:
            kayit['neden'] = 'eşleşen ürün sayfasında görsel yok'
        sonuc[anahtar] = kayit
    with open(CIKTI, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(sonuc, f, ensure_ascii=False, indent=1)
        f.write('\n')
    say = sum(1 for v in sonuc.values() if v['durum'] == 'bulundu' and not v.get('offYerine'))
    off = [v for v in sonuc.values() if v.get('offYerine')]
    print(f"görselsiz {len(sonuc) - len(off)}, bulunan {say}; OFF fotoğrafı yerine: aranan {len(off)}, "
          f"bulunan {sum(1 for v in off if v['durum'] == 'bulundu')}")


def uygula():
    sys.exit(KARAR)
    bulunan = json.load(open(CIKTI, encoding='utf-8'))
    m = json.load(open(ui.MANIFEST, encoding='utf-8'))
    n = 0
    for u in m['urunler']:
        anahtar_ = u['barkod'] or u.get('marketKodu')
        b = bulunan.get(anahtar_)
        if not b or b['durum'] != 'bulundu':
            continue
        if u.get('gorsel') and not (b.get('offYerine') and u.get('gorselKaynak') in ('off', 'off-benzer')):
            continue
        if anahtar_ in RED or (b.get('offYerine') and u.get('grup') == 'İçecek'):
            continue                # içecek rafları katalog penceresinde elle seçiliyor (img/urun/secim)
        ad = (u['barkod'] or 'm' + (u.get('marketKodu') or '').removeprefix('migros:')) + '.webp'
        u.update({'gorsel': f'img/urun/{ad}', 'gorselBoyut': None, 'gorselKaynak': KAYNAK[b['site']], 'gorselSayfa': b['sayfa'],
                  'gorselUrl': b['gorselUrl'], 'yukleyici': None,
                  'lisans': {**(u.get('lisans') or {}), 'gorsel': f'{SITE_ADI[b["site"]]} ürün görseli; lisanslı değil, '
                             'kullanıcı kararıyla (18 Aralık 2026) eklendi, talep hâlinde kaldırılır'}})
        n += 1
    m['alanlar']['gorselKaynak'] = ("'off' (kendi OFF kaydı, CC BY-SA 3.0) | 'off-benzer' (aynı ürünün başka barkodlu OFF "
                                    "kaydı, CC BY-SA 3.0) | 'migros' (Migros raf görseli) | 'migros-sayfa' | "
                                    "'macrocenter' | 'sok' (market ürün sayfası, tools/urun-gorsel-bul.py); market "
                                    "görselleri lisanssız | null")
    with open(ui.MANIFEST, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(m, f, ensure_ascii=False, indent=1)
        f.write('\n')
    # Kaynak listesine bu aracın bulduklarını ayrı bölüm olarak ekle (raf görselleri bölümü urun-gorsel-market.py'de).
    metin_ = open(KAYNAKLAR, encoding='utf-8').read().split('\n## Ürün sayfasından bulunanlar')[0].rstrip('\n')
    satir = ['', '## Ürün sayfasından bulunanlar (tools/urun-gorsel-bul.py)', '',
             '| Dosya | Marka | Ürün | Market | Kaynak sayfa | Görsel adresi |', '|---|---|---|---|---|---|']
    ters = {v: k for k, v in KAYNAK.items()}
    for u in sorted((u for u in m['urunler'] if u.get('gorselKaynak') in ters), key=lambda u: u['gorsel']):
        satir.append(f"| `{u['gorsel']}` | {u['marka']} | {(u['ad'] or '').replace('|', '/')} | "
                     f"{SITE_ADI[ters[u['gorselKaynak']]]} | {u['gorselSayfa']} | {u['gorselUrl']} |")
    with open(KAYNAKLAR, 'w', encoding='utf-8', newline='\n') as f:
        f.write(metin_ + '\n' + '\n'.join(satir) + '\n')
    print(f'manifeste işlenen {n}; görseller tools/zemin-sil.py --urun ile kesilir')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    uygula() if '--uygula' in sys.argv else bul()
