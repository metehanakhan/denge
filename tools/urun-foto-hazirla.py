# Markalı paketli ürün fotoğrafları (17 Aralık): Open Food Facts ön yüz fotoğrafı (CC BY-SA 3.0) → img/urun/<barkod>.webp.
# Kullanım (depo kökünden): python tools/urun-foto-hazirla.py <gorsel.json>
#   gorsel.json: [{id, kod, url, s3}] (tools/paketli-hazirla.mjs isle + foto-no üretir; s3 varsa OFF'un AWS deposundan iner). Kaynak JPEG'ler gorsel-kaynak/urun/ altına iner
#   (depoya girmez); varsa yeniden indirilmez.
# Çıktı: 160×160 px, ürün ortada ve tümü görünür (kırpma yok), beyaz zemin, WebP ≤ 8 KB. Listede 40 px, porsiyon
# sayfasında 112 px gösterilir (2,8× ekran için 112 px → 160 px yeter). Kaynak ve lisans: docs/gorsel/KAYNAKLAR.md.
import io, json, os, sys, time, urllib.request
from PIL import Image

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KAYNAK = os.path.join(KOK, 'gorsel-kaynak', 'urun')
CIKTI = os.path.join(KOK, 'img', 'urun')
S = 160
SINIR = 8 * 1024


def indir(url, yol):
    if os.path.exists(yol) and os.path.getsize(yol) > 1000:
        return True
    # 400 px sürüm yeter (özgün 1000+ px gerekmez); OFF görsel sunucusu ayrı, arama kotasına girmez
    url = url.replace('.full.jpg', '.400.jpg')
    for deneme in range(3):
        try:
            iste = urllib.request.Request(url, headers={'User-Agent': 'KiloaKatalog/1.0'})
            with urllib.request.urlopen(iste, timeout=30) as r:
                veri = r.read()
            with open(yol, 'wb') as f:
                f.write(veri)
            return True
        except Exception as e:
            print('  indirilemedi', url, e)
            time.sleep(2 + deneme * 3)
    return False


def hazirla(kaynak, hedef):
    im = Image.open(kaynak).convert('RGB')
    im.thumbnail((S - 8, S - 8), Image.LANCZOS)
    zemin = Image.new('RGB', (S, S), (255, 255, 255))
    zemin.paste(im, ((S - im.width) // 2, (S - im.height) // 2))
    for q in (80, 72, 64, 56, 48, 40, 32):
        zemin.save(hedef, 'WEBP', quality=q, method=6)
        if os.path.getsize(hedef) <= SINIR:
            return q
    return q


def main():
    liste = json.load(open(sys.argv[1], encoding='utf-8'))
    os.makedirs(KAYNAK, exist_ok=True)
    os.makedirs(CIKTI, exist_ok=True)
    tamam, hata = 0, []
    for i, x in enumerate(liste):
        k = os.path.join(KAYNAK, x['id'] + '.jpg')
        h = os.path.join(CIKTI, x['kod'] + '.webp')
        if not indir(x.get('s3') or x['url'], k):
            hata.append(x['id'])
            continue
        try:
            hazirla(k, h)
            tamam += 1
        except Exception as e:
            print('  işlenemedi', x['id'], e)
            hata.append(x['id'])
        if i % 50 == 0:
            print(i, '/', len(liste))
        time.sleep(0.15)
    json.dump(hata, open(os.path.join(KAYNAK, 'hata.json'), 'w'))
    print('tamam', tamam, 'hata', len(hata))


if __name__ == '__main__':
    main()
