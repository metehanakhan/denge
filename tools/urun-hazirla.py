# Tek ürün fotoğrafları (ekmek, meyve, peynir, içecek…): malzeme setiyle aynı dil, yemek kapağı boyutunda.
# Kullanım (depo kökünden): python tools/urun-hazirla.py [id ...]
#   Ayar: tools/urun-ayar.json → {id, no, slug, foto, mod, daire?} (malzeme-ayar ile aynı alanlar) ya da
#         {id, malzeme: '<malzeme id>'}: malzeme setindeki kaynağı ve kesimi kullanır (bir domates her yerde aynı domates).
#   Commons kaynağı: {id, kaynak: 'commons-…', sayfa, foto, lisans, mod} (kaynak dosyası gorsel-kaynak/ altında).
#   mod 'nesne': beyaz zeminde tek ürün, rembg (isnet-general-use) ile dekupe; mod 'daire': kâsede ya da tabakta.
# Ortak ölçek: ürünün uzun kenarı ya da kâse çapı karenin %72'si, ortada; tabak setiyle aynı yumuşak gölge (sağ alt).
# Çıktılar: img/yemek/<id>.webp (1200 px, ≤120 KB), img/yemek/k/<id>.webp (400 px, ≤25 KB); zemin CSS'ten (saydam).
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util
_s = importlib.util.spec_from_file_location('mh', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'malzeme-hazirla.py'))
mh = importlib.util.module_from_spec(_s); _s.loader.exec_module(mh)

KOK = mh.KOK
CIKTI = os.path.join(KOK, 'img', 'yemek')
S = 1200
ORAN = 0.72


def kaydet(im, yol, sinir):
    for q in (86, 82, 76, 70, 64, 58, 52, 46, 40, 34, 28):
        im.save(yol, 'WEBP', quality=q, method=6, alpha_quality=70)
        if os.path.getsize(yol) <= sinir:
            return q
    return q


def hazirla(m):
    if m.get('kaynak'):  # Wikimedia Commons: gorsel-kaynak/<kaynak>.jpg (yemek setiyle aynı indirme), maske adı kaynaktan
        im = Image.open(os.path.join(KOK, 'gorsel-kaynak', m['kaynak'] + '.jpg')).convert('RGB')
        m = dict(m, no=m['kaynak'])
    else:
        im = mh.kaynak(m)
    a = mh.nesne_maske(im, m) if m['mod'] == 'nesne' else mh.daire_maske(im, m)
    import cv2
    if m.get('ac'):  # ince artıkları (kulp gölgesi, tel gibi) morfolojik açmayla sil; değer piksel cinsinden çekirdek
        k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (m['ac'], m['ac']))
        a = a * (cv2.morphologyEx((a > 0.5).astype(np.uint8), cv2.MORPH_OPEN, k) > 0)
    if m.get('tek'):  # yalnız en büyük parça (yanındaki tahta, bıçak gibi artıkları at)
        n, et, st, _ = cv2.connectedComponentsWithStats((a > 0.5).astype(np.uint8))
        if n > 2:
            a = a * (et == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])))
    ys, xs = np.where(a > 0.5)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    uzun = max(x1 - x0, y1 - y0)
    olcek = m.get('oran', ORAN) * S / uzun  # dokusu çok ayrıntılı üründe (120 KB sınırı) ayardan küçültülebilir
    rgba = Image.fromarray(np.dstack([np.asarray(im), (a * 255).astype(np.uint8)]), 'RGBA')
    kes = rgba.crop((x0, y0, x1 + 1, y1 + 1)).resize((max(1, round((x1 - x0 + 1) * olcek)), max(1, round((y1 - y0 + 1) * olcek))), Image.LANCZOS)
    tuval = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    tuval.alpha_composite(kes, ((S - kes.width) // 2, (S - kes.height) // 2))
    golge_a = tuval.getchannel('A').filter(ImageFilter.GaussianBlur(S * 0.025)).point(lambda v: int(v * 0.38))
    golge = Image.new('RGBA', (S, S), (24, 16, 10, 0)); golge.putalpha(golge_a)
    son = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    son.alpha_composite(golge, (round(S * 0.014), round(S * 0.022)))
    son.alpha_composite(tuval)
    os.makedirs(os.path.join(CIKTI, 'k'), exist_ok=True)
    q1 = kaydet(son, os.path.join(CIKTI, m['id'] + '.webp'), 120 * 1024)
    q2 = kaydet(son.resize((400, 400), Image.LANCZOS), os.path.join(CIKTI, 'k', m['id'] + '.webp'), 25 * 1024)
    return q1, q2


def main():
    p = os.path.join(KOK, 'tools', 'urun-ayar.json')
    ayar = json.load(open(p, encoding='utf-8'))
    malz = {x['id']: x for x in json.load(open(os.path.join(KOK, 'tools', 'malzeme-ayar.json'), encoding='utf-8'))['malzemeler']}
    secili = set(sys.argv[1:])
    for u in ayar['urunler']:
        if secili and u['id'] not in secili:
            continue
        if u.get('doldur'):  # boş tabak düzeltmesi: tools/tabak-doldur.py üretir
            print(f"{u['id']}: atlandı, tools/tabak-doldur.py ile üretilir")
            continue
        m = dict(malz[u['malzeme']], id=u['id']) if u.get('malzeme') else u
        q1, q2 = hazirla(m)
        print(f"{u['id']}: kapak {os.path.getsize(os.path.join(CIKTI, u['id'] + '.webp')) // 1024} KB (q{q1}), küçük q{q2}")
    json.dump(ayar, open(p, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=2)


if __name__ == '__main__':
    main()
