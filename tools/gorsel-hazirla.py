# Yemek fotoğraflarını tek tip sete çevirir (docs/besin/KOC_PAKETI.md §5.2 "TEK TİP SET").
#
# Kullanım (depo kökünden):
#   python tools/gorsel-hazirla.py            # img/yemek/ çıktıları + onay paftaları
#   python tools/gorsel-hazirla.py kisir      # yalnız bir yemek
#
# Adımlar, aynı girdiden hep aynı çıktı:
#   1. Kaynak: gorsel-kaynak/<kaynak>.jpg (Pexels/Unsplash/CC0; depoya girmez, yoksa ayar dosyasındaki
#      adresten 3200 px indirilir). Lisans kaydı: docs/gorsel/KAYNAKLAR.md.
#   2. Dekupe: tabak, ayar dosyasındaki daireyle (tam üstten tabak yuvarlaktır) kesilir; kenar 0,6 % yumuşatılır.
#      "ek": true ise rembg (isnet-general-use) maskesinden tabağa değen eşlikçiler (limon gibi) de tutulur.
#      İçerik değiştirilmez: yalnız kırpma, ölçek, beyaz dengesi ve parlaklık.
#   3. Ortak ölçek ve yer: tabak çapı kare kadrajın %78'i, tam ortada.
#   4. Ortak gölge: sol üstten ışık; sağ alta aynı yumuşak gölge.
#   5. Ortak renk: beyaz dengesi yalnız tabak gibi nötr alanlardan; ortalama parlaklık hedefe (±%15). Doygunluk artırılmaz.
#   6. Zemin dosyaya basılmaz: çıktı saydamdır; gece/gün zemini CSS'te (img/yemek/zemin-*.webp) gelir.
#      Böylece iki tema için tek dosya yeter.
# Çıktılar: img/yemek/<id>.webp (800 px kapak, ≤90 KB; tools/gorsel-kucult.py), img/yemek/k/<id>.webp (400 px küçük, ≤25 KB),
#           img/yemek/zemin-koyu.webp, img/yemek/zemin-acik.webp, docs/tasarim/onay/gorsel/pilot-*.jpg
import json, os, sys, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KAYNAK = os.path.join(KOK, 'gorsel-kaynak')
CIKTI = os.path.join(KOK, 'img', 'yemek')
ONAY = os.path.join(KOK, 'docs', 'tasarim', 'onay', 'gorsel')
S = 1200            # kapak kenarı
TABAK = 0.78        # tabak çapı / kadraj
HEDEF_L = 0.56      # ön planın hedef ortalama parlaklığı (0–1)


def kaynak_yukle(y):
    yol = os.path.join(KAYNAK, y['kaynak'] + '.jpg')
    if not os.path.exists(yol):
        os.makedirs(KAYNAK, exist_ok=True)
        url = y['url'] + '?auto=compress&cs=tinysrgb&w=3200'
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        open(yol, 'wb').write(urllib.request.urlopen(req, timeout=60).read())
    return Image.open(yol).convert('RGB')


def rembg_maske(y, boyut):
    yol = os.path.join(KAYNAK, 'maske', y['kaynak'] + '.png')
    if not os.path.exists(yol):
        os.environ.setdefault('U2NET_HOME', os.path.expanduser('~/.rembg/models/isnet-general-use'))
        from rembg import remove, new_session
        os.makedirs(os.path.dirname(yol), exist_ok=True)
        remove(kaynak_yukle(y), session=new_session('isnet-general-use'), only_mask=True).save(yol)
    return np.asarray(Image.open(yol).convert('L').resize(boyut)) / 255.0


def daire_maske(w, h, cx, cy, r, yumusak):
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    return np.clip((r - d) / yumusak + 0.5, 0, 1)


def ek_bilesenler(m, daire, cx, cy, r):
    """rembg maskesinde tabak dairesine değen bileşenler (eşlikçi limon vb.), 1,35 r içinde."""
    import cv2
    ikili = (m > 0.5).astype(np.uint8)
    n, etiket = cv2.connectedComponents(ikili)
    h, w = m.shape
    yy, xx = np.mgrid[0:h, 0:w]
    uzak = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) > 1.35 * r
    halka = (daire > 0.5)
    tut = np.zeros_like(m)
    for k in range(1, n):
        b = etiket == k
        if (b & halka).any() and not (b & uzak).any():
            tut = np.maximum(tut, m * b)
    return tut


def renk_esitle(rgb, a, en_az=0.85):
    """Beyaz dengesi yalnız nötr alandan (tabak, porselen): yemeğin kendi rengi gri-dünyaya çekilmez.
    Nötr alan ön planın %3'ünden azsa beyaz dengesine dokunulmaz. Sonra ortalama parlaklık hedefe (±%15)."""
    x = rgb.astype(np.float32) / 255.0
    on = a > 0.5
    mx, mn = x.max(axis=2), x.min(axis=2)
    notr = on & (mx > 0.55) & ((mx - mn) / np.maximum(mx, 1e-3) < 0.12)
    kazanc = np.ones(3, np.float32)
    if notr.sum() > 0.03 * on.sum():
        ort = x[notr].mean(axis=0)
        kazanc = (ort.mean() / np.maximum(ort, 1e-3)) ** 0.6
        x = x * kazanc
    L = (x[on] @ np.array([0.2126, 0.7152, 0.0722])).mean()
    k = float(np.clip(HEDEF_L / max(L, 1e-3), en_az, 1.15))
    x = np.clip(x * k, 0, 1)
    return (x * 255 + 0.5).astype(np.uint8), kazanc, k


def hazirla(y):
    im = kaynak_yukle(y)
    w, h = im.size
    cx, cy, r = (v * w for v in y['daire'])
    a = daire_maske(w, h, cx, cy, r, yumusak=max(2.0, r * 0.012))
    if y.get('ek'):
        a = np.maximum(a, ek_bilesenler(rembg_maske(y, (w, h)), a, cx, cy, r))
    rgb, kazanc, k = renk_esitle(np.asarray(im), a)
    # Ölçek: tabak çapı = %78 kadraj; daire merkezi kadraj merkezine
    olcek = (TABAK * S) / (2 * r)
    yeni = (round(w * olcek), round(h * olcek))
    ox, oy = S / 2 - cx * olcek, S / 2 - cy * olcek
    rgba = np.dstack([rgb, (a * 255).astype(np.uint8)])
    buyuk = Image.fromarray(rgba, 'RGBA').resize(yeni, Image.LANCZOS)
    tuval = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    tuval.alpha_composite(buyuk, (round(ox), round(oy))) if ox >= 0 and oy >= 0 else tuval.paste(buyuk, (round(ox), round(oy)), buyuk)
    # Gölge: sol üstten ışık → sağ alta düşer
    alfa = tuval.getchannel('A')
    golge_a = alfa.filter(ImageFilter.GaussianBlur(S * 0.022)).point(lambda v: int(v * 0.42))
    golge = Image.new('RGBA', (S, S), (24, 16, 10, 0))
    golge.putalpha(golge_a)
    sonuc = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    sonuc.alpha_composite(golge, (round(S * 0.014), round(S * 0.022)))
    sonuc.alpha_composite(tuval)
    return sonuc, {'kazanc': [round(float(v), 3) for v in kazanc], 'parlaklik': round(k, 3)}


def kaydet_webp(img, yol, boyut, sinir_kb, alfa=70):
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    x = img.resize((boyut, boyut), Image.LANCZOS) if img.width != boyut else img
    if boyut <= 800:  # gölgenin saydamlığı dosyanın üçte biriydi (tools/gorsel-kucult.py)
        from importlib import util as iu; m = iu.spec_from_file_location('kucult', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gorsel-kucult.py')); k = iu.module_from_spec(m); m.loader.exec_module(k); x = k.alfa_sadele(x); alfa = 100
    for q in (82, 76, 70, 64, 58, 52, 46, 40, 34):  # 40 ve 34: çok dokulu yemek (ıspanak) sınırı aşmasın
        x.save(yol, 'WEBP', quality=q, method=6, alpha_quality=alfa)
        if os.path.getsize(yol) <= sinir_kb * 1024:
            break
    return os.path.getsize(yol) // 1024, q


def zemin(tur, boyut=1200):
    """Ortak zemin, rastgele tohumla her seferinde aynı. Koyu: sıcak taş; açık: keten."""
    rng = np.random.default_rng(20261206 if tur == 'koyu' else 20261207)
    def gurultu(olcek):
        k = rng.random((max(2, boyut // olcek), max(2, boyut // olcek)))
        return np.asarray(Image.fromarray((k * 255).astype(np.uint8)).resize((boyut, boyut), Image.BICUBIC)) / 255.0
    if tur == 'koyu':
        n = 0.5 * gurultu(160) + 0.3 * gurultu(40) + 0.2 * gurultu(8)
        taban = np.array([46, 40, 36], np.float32)
        x = taban[None, None, :] * (0.86 + 0.28 * n[..., None])
        benek = rng.random((boyut, boyut)) > 0.9985
        x[benek] *= 1.35
    else:
        yatay = np.asarray(Image.fromarray((rng.random((boyut, 1)) * 255).astype(np.uint8)).resize((boyut, boyut), Image.NEAREST)) / 255.0
        dikey = np.asarray(Image.fromarray((rng.random((1, boyut)) * 255).astype(np.uint8)).resize((boyut, boyut), Image.NEAREST)) / 255.0
        n = 0.45 * gurultu(200) + 0.3 * yatay + 0.25 * dikey
        taban = np.array([238, 231, 219], np.float32)
        x = taban[None, None, :] * (0.955 + 0.07 * n[..., None])
    img = Image.fromarray(np.clip(x, 0, 255).astype(np.uint8), 'RGB').filter(ImageFilter.GaussianBlur(0.6))
    return img


def pafta(sonuclar, zemin_img, yol, baslik):
    hucre, bosluk = 300, 16
    kol = 5
    sat = (len(sonuclar) + kol - 1) // kol
    W, H = kol * hucre + (kol + 1) * bosluk, sat * (hucre + 26) + (sat + 1) * bosluk + 30
    zem = zemin_img.resize((max(W, H),) * 2).crop((0, 0, W, H)).convert('RGBA')
    d = ImageDraw.Draw(zem)
    acik = sum(zemin_img.getpixel((5, 5))) > 380
    renk = (40, 34, 30) if acik else (236, 228, 216)
    d.text((bosluk, 8), baslik, fill=renk)
    for i, (yid, img) in enumerate(sonuclar):
        x = bosluk + (i % kol) * (hucre + bosluk)
        y = 30 + bosluk + (i // kol) * (hucre + 26 + bosluk)
        zem.alpha_composite(img.resize((hucre, hucre), Image.LANCZOS), (x, y))
        d.text((x + 4, y + hucre + 6), yid, fill=renk)
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    zem.convert('RGB').save(yol, quality=88)


def main():
    ayar = json.load(open(os.path.join(KOK, 'tools', 'gorsel-ayar.json'), encoding='utf-8'))
    secili = set(sys.argv[1:])
    sonuclar, rapor = [], []
    for y in ayar['yemekler']:
        if secili and y['id'] not in secili:
            continue
        if y.get('doldur'):  # boş tabak düzeltmesi: tools/tabak-doldur.py üretir (true: tabaklı kapaktan, ad: yeni kaynaktan)
            rapor.append(f"{y['id']}: atlandı, tools/tabak-doldur.py ile üretilir")
            continue
        img, bilgi = hazirla(y)
        kb, q = kaydet_webp(img, os.path.join(CIKTI, y['id'] + '.webp'), S, 120)
        kkb, kq = kaydet_webp(img, os.path.join(CIKTI, 'k', y['id'] + '.webp'), 400, 25)
        sonuclar.append((y['id'], img))
        rapor.append(f"{y['id']}: kapak {kb} KB (q{q}), küçük {kkb} KB (q{kq}), renk {bilgi}")
    koyu, acik = zemin('koyu'), zemin('acik')
    for ad, z in (('koyu', koyu), ('acik', acik)):
        z.save(os.path.join(CIKTI, f'zemin-{ad}.webp'), 'WEBP', quality=72, method=6)
    if not secili:
        pafta(sonuclar, koyu, os.path.join(ONAY, 'pilot-pafta-koyu.jpg'), 'G PILOT - gece zemini (tek tip set)')
        pafta(sonuclar, acik, os.path.join(ONAY, 'pilot-pafta-acik.jpg'), 'G PILOT - gun zemini (tek tip set)')
    print('\n'.join(rapor))
    for ad in ('koyu', 'acik'):
        print(f"zemin-{ad}.webp: {os.path.getsize(os.path.join(CIKTI, f'zemin-{ad}.webp')) // 1024} KB")


if __name__ == '__main__':
    main()
