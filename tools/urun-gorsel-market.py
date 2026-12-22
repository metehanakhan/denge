# DURDURULDU (kullanıcı kararı, 22 Aralık 2026): market görselleri lisanssız olduğu için uygulamadan çıkarıldı; bu araç çalışmaz.
# Kod yalnız kayıt içindir. Ürün görselleri artık türe göre ortak: tools/veri/urun-tur.json, tools/urun-tur-gorsel.py.
# Open Food Facts'te görseli olmayan ürünlere market ürün görseli ekler (18 Aralık 2026, kullanıcı kararı).
#
# Kullanıcı 18 Aralık'ta bu iş için açık onay verdi: paketli ürünlerde OFF görseli yoksa marketin ürün görseli
# kullanılır. Görseller LİSANSLI DEĞİLDİR; her birinin kaynağı manifestte (gorselKaynak, gorselSayfa, gorselUrl) ve
# tools/veri/gorsel-kaynaklari.md'de yazılıdır, hak sahibi isterse tek tek kaldırılır.
#
# Kullanım (depo kökünden; urun-indir → urun-market → urun-bilgi'den SONRA):
#   python tools/urun-gorsel-market.py --parti <urun-market'teki --parti listesi> [--sinir N]
#   --sinir N: bu çalıştırmada en çok N görselsiz ürün işlenir (partiler hâlinde commit için; önceki işlenenler
#   önbellekten gelir).
#
# Kaynak sırası: Migros'ta eşleşen ürünün stüdyo görseli varsa o (OFF görselinin yerine de geçer); yoksa OFF. Migros: market etiketi
# kaydında kendi ürün kodu, OFF kaydında raf eşleşmesindeki ürün kodu (urun-kaynak/market/durumlar.json).
# Migros: herkese açık kategori listeleri (robots.txt'e uygun, hesap/giriş yok, 1,5 sn arayla), görseller
# images.migrosone.com'dan 0,3 sn arayla. Diğer marketler ve marka siteleri bu sürümde denenmedi.
#
# İşleme: beyaz zemin kenardan başlayan dolguyla saydamlaştırılır (yalnız kenara bağlı neredeyse-beyaz alan; ürünün
# içindeki beyaz korunur), kenar 1 px yumuşatılır. Dolgu beyaz ambalajın kenarına sızmışsa (ön plan doluluğu < 0,93)
# o görselde saydamlaştırma kapatılır, beyaz zeminiyle kırpılır; ürün kutusuna kırpılır, en uzun kenar 160 px, ≤8 KB saydam WebP.
# Zemini beyaz olmayan fotoğraflarda (kenarın %2'sinden azı beyaz) saydamlaştırma yapılmaz.
import importlib.util, io, json, os, re, sys

KARAR = ('Durduruldu (kullanıcı kararı, 22 Aralık 2026): market ve marka görselleri lisanssız olduğu için uygulamadan çıkarıldı. '
         'Ürünler türlerinin ortak görselini alır: tools/veri/urun-tur.json, tools/urun-tur-gorsel.py. '
         'Bu araç market görselini geri getireceği için çalışmaz.')

if __name__ == '__main__':
    sys.exit(KARAR)

import numpy as np
from PIL import Image, ImageFilter

_d = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('urun_market', os.path.join(_d, 'urun-market.py'))
um = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(um)
ui = um.ui

KOK = ui.KOK
GORSEL_ONBELLEK = os.path.join(ui.ONBELLEK, 'market-gorsel')
KAYNAKLAR = os.path.join(KOK, 'tools', 'veri', 'gorsel-kaynaklari.md')
GORSEL_ARA = 0.3
LISANS_NOT = 'Migros ürün görseli; lisanslı değil, kullanıcı kararıyla (18 Aralık 2026) eklendi, talep hâlinde kaldırılır'


AD_ESIK = 0.67


def _jetonlar(ad, marka):
    k = lambda x: (x or '').replace('İ', 'i').replace('I', 'ı').lower()
    s = k(ad)
    for m in k(marka).split():
        s = s.replace(m, ' ')
    return {w for w in re.findall(r'[a-zçğıöşü]+', s)
            if w not in {'g', 'gr', 'ml', 'l', 'lt', 'kg', 'cl', 'li', 'lı', 'lu', 'lü', 'x', 've', 'adet', 'paket'}}


def ad_benzerligi(ad1, marka1, ad2, marka2):
    """Marka ve gramaj atılmış ad jetonlarının Jaccard benzerliği."""
    a, b = _jetonlar(ad1, marka1), _jetonlar(ad2, marka2)
    return len(a & b) / max(1, len(a | b))


def raf_gorselleri():
    """sku → (görsel URL, ürün sayfası). Liste sayfaları ayrı önbellekte (glistesi_*) tutulur."""
    out = {}
    for yaprak, _kat in um.etkin_raf():
        sayfa, toplam = 1, 1
        while sayfa <= toplam:
            yerel = os.path.join(um.MARKET_ONBELLEK, f'glistesi_{yaprak}_{sayfa}.json')
            if os.path.exists(yerel):
                oz = json.load(open(yerel, encoding='utf-8'))
            else:
                d = ui.getir(um.MIGROS + f'search/screens/{yaprak}?sayfa={sayfa}', 'migros', um.MIGROS_ARA)
                si = ((d or {}).get('data') or {}).get('searchInfo') or {}
                oz = {'pageCount': si.get('pageCount') or 0, 'urunler': []}
                for p in si.get('storeProductInfos') or []:
                    url = None
                    for g in p.get('images') or []:
                        u = (g.get('urls') or {})
                        url = u.get('PRODUCT_DETAIL') or u.get('PRODUCT_HD') or u.get('PRODUCT_LIST')
                        if url:
                            break
                    oz['urunler'].append({'sku': p.get('sku'), 'url': url, 'sayfa': p.get('prettyName')})
                um.kaydet(yerel, oz)
            toplam = oz['pageCount']
            for p in oz['urunler']:
                if p['sku'] and p['url'] and p['sku'] not in out:
                    out[p['sku']] = (p['url'], 'https://www.migros.com.tr/' + (p['sayfa'] or ''))
            sayfa += 1
    return out


def kenar_dolgu(a):
    """Kenara bağlı neredeyse-beyaz pikseller (4-komşu yayılım, numpy ile)."""
    mn, mx = a.min(axis=2), a.max(axis=2)
    beyaz = (mn >= 244) & ((mx - mn) <= 10)
    ulas = np.zeros_like(beyaz)
    ulas[0, :], ulas[-1, :], ulas[:, 0], ulas[:, -1] = beyaz[0, :], beyaz[-1, :], beyaz[:, 0], beyaz[:, -1]
    while True:
        y = ulas.copy()
        y[1:, :] |= ulas[:-1, :]
        y[:-1, :] |= ulas[1:, :]
        y[:, 1:] |= ulas[:, :-1]
        y[:, :-1] |= ulas[:, 1:]
        y &= beyaz
        if (y == ulas).all():
            return ulas
        ulas = y


def dolu_oran(on):
    """Ön plan alanı / satır ve sütun aralıklarıyla doldurulmuş alan. Ambalajlar neredeyse dışbükeydir; dolgu
    beyaz ambalajın kenarına sızınca girintiler oluşur ve oran düşer."""
    if on.sum() < 50:
        return 1.0
    def aralik(m):
        var = m.any(axis=1)
        ilk = np.where(var, m.argmax(axis=1), 0)
        son = np.where(var, m.shape[1] - 1 - m[:, ::-1].argmax(axis=1), -1)
        x = np.arange(m.shape[1])
        return (x[None, :] >= ilk[:, None]) & (x[None, :] <= son[:, None])
    dolu = aralik(on) & aralik(on.T).T
    return on.sum() / max(1, dolu.sum())


def isle(veri, hedef):
    im = Image.open(io.BytesIO(veri)).convert('RGB')
    im.thumbnail((360, 360), Image.LANCZOS)
    a = np.asarray(im)
    zemin = kenar_dolgu(a)
    kenar = np.concatenate([zemin[0, :], zemin[-1, :], zemin[:, 0], zemin[:, -1]])
    oran = zemin.mean()
    durum = 'saydam'
    if kenar.mean() < 0.02 or oran > 0.97:
        durum = 'opak-zemin-yok'                         # beyaz zemin yok ya da ürün seçilemedi: olduğu gibi
    elif dolu_oran(~zemin) < 0.93:
        durum = 'opak-kenar'                             # dolgu beyaz ambalaja sızmış: saydamlaştırma kapalı
    if durum != 'saydam':
        rgba = im.convert('RGBA')
        if durum == 'opak-kenar':
            kutu = Image.fromarray(np.where(zemin, 0, 255).astype(np.uint8)).getbbox()
            if kutu:
                m = 6
                rgba = rgba.crop((max(0, kutu[0] - m), max(0, kutu[1] - m), min(rgba.width, kutu[2] + m),
                                  min(rgba.height, kutu[3] + m)))
    else:
        alfa = Image.fromarray(np.where(zemin, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
        rgba = im.copy()
        rgba.putalpha(alfa)
        kutu = alfa.point(lambda v: 255 if v > 8 else 0).getbbox()
        if kutu:
            x0, y0, x1, y1 = kutu
            m = 4
            rgba = rgba.crop((max(0, x0 - m), max(0, y0 - m), min(rgba.width, x1 + m), min(rgba.height, y1 + m)))
    o = min(1, ui.KUTU / max(rgba.size))
    if o < 1:
        rgba = rgba.resize((max(1, round(rgba.width * o)), max(1, round(rgba.height * o))), Image.LANCZOS)
    while True:
        for kalite in (78, 70, 62, 54, 46, 38, 30):
            t = io.BytesIO()
            rgba.save(t, 'WEBP', quality=kalite, method=6, alpha_quality=70)
            if t.tell() <= ui.AZAMI_BAYT:
                break
        if t.tell() <= ui.AZAMI_BAYT or max(rgba.size) < 100:
            break
        rgba = rgba.resize((round(rgba.width * 0.85), round(rgba.height * 0.85)), Image.LANCZOS)
    open(hedef, 'wb').write(t.getvalue())
    return list(rgba.size), durum


def main():
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    sinir = int(sys.argv[sys.argv.index('--sinir') + 1]) if '--sinir' in sys.argv else 10 ** 9
    m = json.load(open(ui.MANIFEST, encoding='utf-8'))
    U = m['urunler']
    durum = json.load(open(os.path.join(um.MARKET_ONBELLEK, 'durumlar.json'), encoding='utf-8'))
    off_sku = {}
    for d in durum:
        if d.get('off') and d['off'] not in off_sku:
            off_sku[d['off']] = d['sku']
    print('raf görsel adresleri', flush=True)
    raf = raf_gorselleri()
    os.makedirs(GORSEL_ONBELLEK, exist_ok=True)
    # Her çalıştırma market görsellerini baştan, önbellekten kurar (--sinir ile kısmi çalıştırmalar birikimli olur).
    for u in U:
        if u.get('gorselKaynak') == 'migros':
            yol = os.path.join(KOK, u['gorsel'])
            if os.path.exists(yol):
                os.remove(yol)
            u.update({'gorsel': None, 'gorselBoyut': None, 'gorselKaynak': None, 'gorselSayfa': None, 'gorselUrl': None})
            u['lisans'] = {k: v for k, v in (u.get('lisans') or {}).items() if k != 'gorsel'} or None
    islenen = eklenen = 0
    saydam = {}
    raf_ad = {d['sku']: d for d in durum}
    for u in U:
        sku = (u.get('marketKodu') or '').removeprefix('migros:')
        if not sku:
            # OFF kaydının raf eşleşmesi ad ve kaloriyle kurulmuş (Migros barkod vermiyor); görsel yalnız adı çok
            # yakınsa kullanılır, yoksa başka çeşidin görseli gösterilebilir (ör. "Form Kepekli" ↔ "Form Kakaolu").
            sku = off_sku.get(u.get('barkod'))
            d = raf_ad.get(sku)
            if not d or ad_benzerligi(u['ad'], u['marka'], d['ad'], d['marka']) < AD_ESIK:
                sku = None
        if not sku or sku not in raf:
            continue
        # OFF görselleri çoğunlukla elde/masada çekilmiş fotoğraflar; Migros'ta aynı ürünün stüdyo görseli varsa o
        # yeğlenir (18 Aralık 2026, zeminsiz görsel kararı). Kalan OFF görselleri tools/zemin-sil.py ile kesilir.
        if u.get('gorsel') and u.get('gorselKaynak') not in ('off', 'off-benzer'):
            continue
        if islenen >= sinir:
            break
        islenen += 1
        url, sayfa = raf[sku]
        yerel = os.path.join(GORSEL_ONBELLEK, sku + '.jpg')
        if not os.path.exists(yerel):
            veri = ui.getir(url, 'gorsel-market', GORSEL_ARA, ikili=True)
            if not veri:
                continue
            open(yerel, 'wb').write(veri)
        ad = (u['barkod'] or 'm' + sku) + '.webp'
        try:
            boyut, d = isle(open(yerel, 'rb').read(), os.path.join(ui.GORSEL_DIZIN, ad))
            saydam[d] = saydam.get(d, 0) + 1
        except Exception as e:
            print('  bozuk', sku, e, flush=True)
            continue
        u.update({'gorsel': f'img/urun/{ad}', 'gorselBoyut': boyut, 'gorselKaynak': 'migros', 'gorselSayfa': sayfa,
                  'gorselUrl': url, 'yukleyici': None,
                  'lisans': {**(u.get('lisans') or {}), 'gorsel': LISANS_NOT}})
        eklenen += 1
        if eklenen % 250 == 0:
            print(f'  {eklenen}', flush=True)
    for u in U:
        u.setdefault('gorselUrl', None)
    m['alanlar']['gorselKaynak'] = ("'off' (kendi OFF kaydı, CC BY-SA 3.0) | 'off-benzer' (aynı ürünün başka barkodlu OFF "
                                    "kaydı, CC BY-SA 3.0) | 'migros' (market ürün görseli, lisanssız) | null")
    m['alanlar']['gorselUrl'] = "yalnız 'migros' görsellerinde: indirilen görselin adresi"
    say = {}
    for u in U:
        k = u.get('gorselKaynak') or 'yok'
        say[k] = say.get(k, 0) + 1
    m['ozet']['gorselli'] = sum(1 for u in U if u['gorsel'])
    m['ozet']['gorselKaynak'] = say
    m['ozet']['gorselToplamBayt'] = sum(os.path.getsize(os.path.join(ui.GORSEL_DIZIN, f))
                                        for f in os.listdir(ui.GORSEL_DIZIN) if f.endswith('.webp'))
    with open(ui.MANIFEST, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(m, f, ensure_ascii=False, indent=1)
        f.write('\n')
    satir = ['# Market ürün görselleri: kaynak listesi', '',
             'Bu görseller lisanslı değildir; kullanıcının 18 Aralık 2026 kararıyla, Open Food Facts\'te görseli olmayan '
             'ürünler için eklendi. Hak sahibi isterse ilgili satırdaki dosya silinir ve manifestteki kaydın `gorsel`, '
             '`gorselKaynak`, `gorselSayfa`, `gorselUrl` alanları null yapılır (ya da `tools/urun-gorsel-market.py` '
             'atlanacak ürün koduyla yeniden çalıştırılır). Open Food Facts görselleri (CC BY-SA 3.0) burada yok; '
             'onların atfı `docs/LISANSLAR.md`\'de.', '',
             f'Toplam {say.get("migros", 0)} görsel.', '',
             '| Dosya | Marka | Ürün | Kaynak sayfa | Görsel adresi |', '|---|---|---|---|---|']
    for u in sorted((u for u in U if u.get('gorselKaynak') == 'migros'), key=lambda u: u['gorsel']):
        ad = (u['ad'] or '').replace('|', '/')
        satir.append(f"| `{u['gorsel']}` | {u['marka']} | {ad} | {u['gorselSayfa']} | {u['gorselUrl']} |")
    with open(KAYNAKLAR, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(satir) + '\n')
    m['ozet']['marketGorselZemin'] = saydam
    with open(ui.MANIFEST, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(m, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print(f'işlenen {islenen}, eklenen {eklenen}; kaynaklar {say}; zemin {saydam}', flush=True)


if __name__ == '__main__':
    main()
