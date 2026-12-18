# Görselin zeminini siler: ürün ya da nesne kalır, çevresi saydam olur (18 Aralık 2026, 1.20.1; kullanıcı kararı:
# "tüm resimlerin arka planı kaldırılacak, kalitesinden ödün verilmeden").
#
# Yerel arka plan ayırma modelleri (rembg; çevrimdışı, ~/.rembg/models/<model>/). Önce isnet-general-use; kesim
# denetimden geçmezse kenarına boşluk eklenmiş görselle isnet; ürün turunda birefnet-general-lite ayrı ikinci tur. Yalnız bu derleme aracı içindir; uygulamaya bağımlılık eklemez.
#
# Kullanım (depo kökünden):
#   python tools/zemin-sil.py a.jpg b.png ... --cikti img/kapak      # tek tek dosyalar → <cikti>/<ad>.webp
#   python tools/zemin-sil.py --urun [--sinir N]                      # manifestteki bütün ürün görselleri
#   python tools/zemin-sil.py --urun --yalniz-kodla                   # yalnız önbellekteki kesimlerden yeniden kodla
#   python tools/zemin-sil.py --urun --yedek                          # isnet'in geçemediklerini birefnet ile dene
#   (birefnet işlemcide görsel başına ~80 sn; ana turda kullanılmaz, ikinci turda yalnız başarısızlara)
# Seçenekler: --kutu 320 (kare kenar, px), --kalite 82, --azami 24576 (bayt; aşılırsa kalite düşer)
#
# Ürünlerde kaynak her zaman en yüksek çözünürlük: Migros ürün görselinin 1650 px HD sürümü, Open Food Facts'te
# seçili ön yüzün tam boy yüklemesi (OFF kırpması uygulanarak). Kesimler urun-kaynak/kesim/<ad>.png'ye (≤1024 px,
# saydam) yazılır; kodlama ayrı adımdır, boyut ya da kalite değişince model yeniden çalışmaz.
#
# Kesim: model maskesi → alfa sıkılaştırma → en büyük bileşen ve büyük parçalar (kırıntı/gölge adacıkları atılır),
# delikler doldurulur → saçak temizliği (yarı saydam kenarda zemin rengi çıkarılır, beyaz hale kalmaz) → nesne
# kutusuna kırpılır → kare saydam kadrajda ortalanır (uzun kenar kadrajın %94'ü), kenar 1 px yumuşak.
# Denetim: ön plan payı %1,5–%96; nesne kutusu doluluğu ≥ %25; birden çok kenarda geniş temas yok; Migros'un düz
# beyaz zeminli görsellerinde model maskesi, beyaz olmayan bölgenin ≥ %90'ını kapsamalı (ürün parçası gitmesin).
# İki model de geçemezse görsel eski hâliyle kalır ve tools/veri/zemin-rapor.json'da listelenir.
import hashlib, importlib.util, io, json, os, sys, time
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAPOR = os.path.join(KOK, 'tools', 'veri', 'zemin-rapor.json')
MODELLER = ('isnet-general-use', 'birefnet-general-lite')
MARKETLER = ('macrocenter', 'sok', 'migros-sayfa')   # tools/urun-gorsel-bul.py kaynakları (Migros dışı + Migros sayfa)
ISLEM = 1024                       # modele ve kesim önbelleğine giden uzun kenar
_oturum = {}


def arg(ad, varsayilan):
    return type(varsayilan)(sys.argv[sys.argv.index(ad) + 1]) if ad in sys.argv else varsayilan


def maske(im, model):
    from rembg import remove, new_session
    if model not in _oturum:
        os.environ['U2NET_HOME'] = os.path.expanduser(f'~/.rembg/models/{model}')
        # isnet ekran kartında (DirectML, ~0,7 sn); birefnet ekran kartı belleğine sığmıyor, işlemcide (~80 sn)
        gpu = model.startswith('isnet')
        _oturum[model] = new_session(model, providers=(['DmlExecutionProvider'] if gpu else []) + ['CPUExecutionProvider'])
    m = remove(im, session=_oturum[model], only_mask=True)
    return np.asarray(m.convert('L'), dtype=np.float32) / 255.0


def temizle(a):
    """Alfa sıkılaştırma; en büyük bileşen + alanı onun %8'inden büyük parçalar; delikler doldurulur."""
    a = np.clip((a - 0.12) / 0.76, 0, 1)
    ikili = a > 0.5
    etiket, n = ndimage.label(ikili)
    if n == 0:
        return a * 0
    alan = ndimage.sum(ikili, etiket, range(1, n + 1))
    tut = np.zeros(n + 1, bool)
    tut[1:] = alan >= 0.08 * alan.max()
    ikili = ndimage.binary_fill_holes(tut[etiket])
    a = np.where(ikili, np.maximum(a, 0.5 * ikili), a)
    return np.where(ndimage.binary_dilation(ikili, iterations=2), a, 0)


def sacak_temizle(rgb, a):
    """Yarı saydam kenar piksellerinden yerel zemin rengini çıkarır: C = a·F + (1−a)·B → F."""
    rgb = rgb.astype(np.float32)
    z = (a < 0.05).astype(np.float32)
    zp = ndimage.gaussian_filter(z, 6) + 1e-4
    B = np.dstack([ndimage.gaussian_filter(rgb[..., i] * z, 6) / zp for i in range(3)])
    kenar = (a > 0.02) & (a < 0.98)
    F = (rgb - (1 - a[..., None]) * B) / np.maximum(a[..., None], 0.25)
    rgb[kenar] = np.clip(F[kenar], 0, 255)
    return rgb.astype(np.uint8)


def denetle(a, referans=None):
    on = a > 0.5
    pay = on.mean()
    if pay < 0.015 or pay > 0.96:
        return f'ön plan payı {pay:.2f}'
    ys, xs = np.where(on)
    kutu = (ys.max() - ys.min() + 1) * (xs.max() - xs.min() + 1)
    if on.sum() / kutu < 0.25:
        return f'kutu doluluğu {on.sum() / kutu:.2f}'
    temas = [on[0, :].mean(), on[-1, :].mean(), on[:, 0].mean(), on[:, -1].mean()]
    if sum(t > 0.5 for t in temas) > 1:
        return 'birden çok kenarda geniş temas'
    if referans is not None and referans.sum() > 100:
        kapsam = (on & referans).sum() / referans.sum()
        if kapsam < 0.90:
            return f'ürünün {1 - kapsam:.0%} kadarı kesimde yok'
    return None


def beyaz_referans(rgb):
    """Düz beyaz zeminli görselde zemin dışı bölge (kenardan dolgu); zemin beyaz değilse None."""
    mn, mx = rgb.min(axis=2), rgb.max(axis=2)
    beyaz = (mn >= 244) & ((mx.astype(int) - mn) <= 10)
    etiket, _ = ndimage.label(beyaz)
    kenar = np.concatenate([etiket[0, :], etiket[-1, :], etiket[:, 0], etiket[:, -1]])
    zemin = np.isin(etiket, np.unique(kenar[kenar > 0]))
    if np.concatenate([zemin[0, :], zemin[-1, :], zemin[:, 0], zemin[:, -1]]).mean() < 0.6:
        return None
    ref = ndimage.binary_opening(~zemin, iterations=2)
    return ref if 0.02 < ref.mean() < 0.95 else None


def kes(im, beyaz_zemin=False, yedek=True):
    """PIL görseli → (RGBA kesim, nesneye kırpılmış, uzun kenar ≤ ISLEM; kullanılan model; hata)."""
    im = im.convert('RGB')
    im.thumbnail((ISLEM, ISLEM), Image.LANCZOS)
    rgb = np.asarray(im)
    ref = beyaz_referans(rgb) if beyaz_zemin else None
    hata = None
    w, h = im.size
    for model, pay in ((MODELLER[0], 0), (MODELLER[0], 0.08)) + (((MODELLER[1], 0),) if yedek else ()):
        if pay:                    # nesne kadraj kenarına değiyorsa: kenar rengiyle boşluk ekleyip yeniden dene
            p = round(max(w, h) * pay)
            renk = tuple(int(v) for v in np.median(np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]), axis=0))
            gen = Image.new('RGB', (w + 2 * p, h + 2 * p), renk)
            gen.paste(im, (p, p))
            a = maske(gen, model)[p:p + h, p:p + w]
        else:
            a = maske(im, model)
        a = temizle(a)
        hata = denetle(a, ref)
        if not hata:
            model = model + ('+boşluk' if pay else '')
            break
    if hata:
        return None, None, hata
    rgba = Image.fromarray(np.dstack([sacak_temizle(rgb, a), (a * 255).astype(np.uint8)]), 'RGBA')
    return rgba.crop(rgba.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox()), model, None


def kodla(kesim, kutu=320, kalite=82, azami=24576):
    """Kesim → kare saydam kadraj (nesne ortada, uzun kenar %94) → WebP baytları."""
    boyut = round(kutu * 0.94)
    nes = kesim.copy()
    nes.thumbnail((boyut, boyut), Image.LANCZOS)
    a = nes.getchannel('A').filter(ImageFilter.GaussianBlur(0.5))      # 1 px yumuşak kenar
    nes.putalpha(a)
    kadraj = Image.new('RGBA', (kutu, kutu), (0, 0, 0, 0))
    kadraj.alpha_composite(nes, ((kutu - nes.width) // 2, (kutu - nes.height) // 2))
    for q in range(kalite, 29, -6):
        t = io.BytesIO()
        kadraj.save(t, 'WEBP', quality=q, method=6, alpha_quality=90)
        if t.tell() <= azami:
            break
    return t.getvalue()


def yaz(yol, veri):
    """Önce geçici dosyaya yazar, sonra yerine koyar (Windows'ta tarayıcı/dizinleyici kilidine karşı 5 deneme)."""
    gecici = yol + '.yeni'
    for deneme in range(5):
        try:
            with open(gecici, 'wb') as f:
                f.write(veri)
            os.replace(gecici, yol)
            return
        except OSError:
            if deneme == 4:
                raise
            time.sleep(1 + deneme)


def kesim_adi(u):
    """Kesim önbelleği adı kaynağa bağlı: aynı görsel dosyası Migros'tan ya da OFF'tan gelebilir."""
    ad = os.path.basename(u['gorsel'])[:-5]
    if u.get('gorselKaynak') == 'migros':
        return f"{ad}.m{(u.get('gorselUrl') or '').split('/product/')[-1].split('/')[0]}.png"
    if u.get('gorselKaynak') in MARKETLER:
        return f"{ad}.{u['gorselKaynak']}-{hashlib.sha1(u['gorselUrl'].encode()).hexdigest()[:10]}.png"
    return f'{ad}.off.png'


def urun_kaynagi(u, ui, hedef):
    """Ürün görselinin en yüksek çözünürlüklü kaynağı ve zeminin düz beyaz olup olmadığı."""
    kod = os.path.basename(u['gorsel'])[:-5]
    if u.get('gorselKaynak') == 'migros':
        url = (u.get('gorselUrl') or '')
        hd = url[:-4] + '-1650x1650.jpg' if url.endswith('.jpg') else url
        sku = url.split('/product/')[-1].split('/')[0]
        yol = os.path.join(ui.ONBELLEK, 'market-hd', sku + '.jpg')
        if not os.path.exists(yol):
            veri = ui.getir(hd, 'gorsel-market', 0.3, ikili=True)
            if veri:
                os.makedirs(os.path.dirname(yol), exist_ok=True)
                open(yol, 'wb').write(veri)
            else:
                yol = os.path.join(ui.ONBELLEK, 'market-gorsel', sku + '.jpg')       # 330 px yedek
        return (Image.open(yol) if os.path.exists(yol) else None), True
    if u.get('gorselKaynak') in MARKETLER:          # tools/urun-gorsel-bul.py: gorselUrl zaten özgün boy
        yol = os.path.join(ui.ONBELLEK, 'bul-gorsel', hashlib.sha1(u['gorselUrl'].encode()).hexdigest()[:16] + '.jpg')
        if not os.path.exists(yol):
            veri = ui.getir(u['gorselUrl'], 'gorsel-market', 0.3, ikili=True)
            if not veri:
                return None, True
            os.makedirs(os.path.dirname(yol), exist_ok=True)
            open(yol, 'wb').write(veri)
        return Image.open(yol), True
    d = ui.onbellekli_json(f'urun_{kod}.json', ui.URUN + kod + '?fields=' + ui.URUN_ALANLARI_API, 'urun',
                           ui.URUN_ARA, False)
    p = (d or {}).get('product')
    sec, ham = ui.on_yuz(p) if p else (None, None)
    return (ui.gorsel_hazirla(kod, sec, ham, False, sadece_kirp=True, hedef=2 * hedef) if sec else None), False


def urunler():
    spec = importlib.util.spec_from_file_location('urun_indir', os.path.join(KOK, 'tools', 'urun-indir.py'))
    ui = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ui)
    kutu, kalite, azami = arg('--kutu', 320), arg('--kalite', 82), arg('--azami', 24576)
    sinir, yalniz, yedek = arg('--sinir', 10 ** 9), '--yalniz-kodla' in sys.argv, '--yedek' in sys.argv
    if yedek:                      # ikinci tur: yalnız isnet'in geçemediklerini birefnet ile yeniden dene
        rapor0 = json.load(open(RAPOR, encoding='utf-8')) if os.path.exists(RAPOR) else {}
        rapor0['basarisiz'] = {}
        with open(RAPOR, 'w', encoding='utf-8', newline='\n') as f:
            json.dump(rapor0, f, ensure_ascii=False, indent=1)
    onbellek = os.path.join(ui.ONBELLEK, 'kesim')
    os.makedirs(onbellek, exist_ok=True)
    m = json.load(open(ui.MANIFEST, encoding='utf-8'))
    rapor = json.load(open(RAPOR, encoding='utf-8')) if os.path.exists(RAPOR) else {}
    rapor.setdefault('basarisiz', {})
    rapor.setdefault('model', {})
    yeni = 0
    for u in m['urunler']:
        if not u.get('gorsel'):
            continue
        kesim_yol = os.path.join(onbellek, kesim_adi(u))
        if not os.path.exists(kesim_yol) and not yalniz and u['gorsel'] not in rapor['basarisiz'] and yeni < sinir:
            yeni += 1
            try:
                kaynak, beyaz = urun_kaynagi(u, ui, kutu)
                kesim, model, hata = kes(kaynak, beyaz, yedek) if kaynak else (None, None, 'kaynak yok')
            except Exception as e:
                kesim, model, hata = None, None, f'hata: {e}'
            if kesim:
                kesim.save(kesim_yol + '.yeni.png', optimize=False, compress_level=3)
                os.replace(kesim_yol + '.yeni.png', kesim_yol)
                rapor['model'][u['gorsel']] = model
            else:
                rapor['basarisiz'][u['gorsel']] = hata
            if yeni % 100 == 0:
                print(f'  {yeni} kesildi', flush=True)
        if os.path.exists(kesim_yol):
            try:
                yaz(os.path.join(KOK, u['gorsel']), kodla(Image.open(kesim_yol), kutu, kalite, azami))
                u['gorselBoyut'] = [kutu, kutu]
            except OSError as e:
                print('  yazılamadı', u['gorsel'], e, flush=True)
    gorselli = [u for u in m['urunler'] if u.get('gorsel')]
    kesik = sum(1 for u in gorselli if os.path.exists(os.path.join(onbellek, kesim_adi(u))))
    boyutlar = [os.path.getsize(os.path.join(KOK, u['gorsel'])) for u in gorselli]
    ozet = {'gorselli': len(gorselli), 'zeminsiz': kesik, 'basarisiz': len(rapor['basarisiz']),
            'bekleyen': len(gorselli) - kesik - len(rapor['basarisiz']), 'kutu': kutu, 'kalite': kalite,
            'toplamMB': round(sum(boyutlar) / 1048576, 2), 'ortalamaKB': round(sum(boyutlar) / len(boyutlar) / 1024, 1),
            'modeller': {k: list(rapor['model'].values()).count(k) for k in sorted(set(rapor['model'].values()))}}
    rapor['ozet'] = ozet
    m['ozet']['zemin'] = ozet
    m['ozet']['gorselToplamBayt'] = sum(os.path.getsize(os.path.join(ui.GORSEL_DIZIN, f))
                                        for f in os.listdir(ui.GORSEL_DIZIN) if f.endswith('.webp'))
    for yol, veri in ((ui.MANIFEST, m), (RAPOR, rapor)):
        with open(yol, 'w', encoding='utf-8', newline='\n') as f:
            json.dump(veri, f, ensure_ascii=False, indent=1)
            f.write('\n')
    print('özet', json.dumps(ozet, ensure_ascii=False), flush=True)


def main():
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    if '--urun' in sys.argv:
        return urunler()
    deger = {'--cikti', '--kutu', '--azami', '--kalite'}
    dosyalar = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and sys.argv[i - 1] not in deger]
    cikti = arg('--cikti', '.')
    os.makedirs(cikti, exist_ok=True)
    for d in dosyalar:
        kesim, model, hata = kes(Image.open(d))
        hedef = os.path.join(cikti, os.path.splitext(os.path.basename(d))[0] + '.webp')
        if kesim:
            open(hedef, 'wb').write(kodla(kesim, arg('--kutu', 320), arg('--kalite', 82), arg('--azami', 24576)))
            print('tamam', model, hedef)
        else:
            print('BAŞARISIZ', d, hata)


if __name__ == '__main__':
    main()
