# Hazır ürün kapağından dekupede kalan açık renkli artığı (peçete, kâğıt) siler, gölgeyi yeniden çizer.
# Kullanım (depo kökünden): python tools/urun-parca-sil.py <id> [<malzeme id>]
# Örnek (7 Aralık): yogurt-tam-yagli kâsesinin arkasındaki peçete → python tools/urun-parca-sil.py yogurt-tam-yagli yogurt-tam-yagli
# Artık: ürüne yapışık, beyaz/gri (düşük doygunluk), dış kenara değen en büyük açık parça. Yoğurt yüzeyi gibi
# kâsenin içinde kalan açık alanlar dış kenara değmediği için korunur.
# Gölge urun-hazirla.py ile aynı (S*0.025 bulanık, %38, sağ alt); çıktı boyut sınırları da aynı.
import os, sys
import numpy as np, cv2
from PIL import Image, ImageFilter
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = 1200


def kaydet(im, yol, sinir):
    for q in (86, 82, 76, 70, 64, 58, 52, 46, 40, 34, 28):
        im.save(yol, 'WEBP', quality=q, method=6, alpha_quality=70)
        if os.path.getsize(yol) <= sinir:
            return q
    return q


def temizle(im, bulanik=0.025, koyu=0.38, kay=(0.014, 0.022)):
    d = np.asarray(im.convert('RGBA')).copy()
    r, g, b, a = [d[..., i].astype(int) for i in range(4)]
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
    acik = (a > 200) & ((mx - mn) / np.maximum(mx, 1) < 0.18) & (mx > 150)
    n, et, st, _ = cv2.connectedComponentsWithStats(acik.astype(np.uint8))
    dis = cv2.dilate((a < 40).astype(np.uint8), np.ones((25, 25), np.uint8)) > 0  # büyütülmüş küçük simgede kenar yumuşak
    adaylar = [k for k in range(1, n) if (et == k)[dis].any() and st[k, cv2.CC_STAT_AREA] > 0.005 * a.size]
    if not adaylar:
        raise SystemExit('silinecek parça bulunamadı')
    k = max(adaylar, key=lambda k: st[k, cv2.CC_STAT_AREA])
    parca = cv2.dilate(cv2.morphologyEx((et == k).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)), np.ones((7, 7), np.uint8))
    nesne = ((a > 200) & (parca == 0)).astype(np.uint8)
    n2, et2, st2, _ = cv2.connectedComponentsWithStats(nesne)
    nesne = (et2 == 1 + int(np.argmax(st2[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    nesne = cv2.erode(nesne, np.ones((3, 3), np.uint8))
    alfa = cv2.GaussianBlur(nesne.astype(np.float32), (0, 0), 1.2)
    d[..., 3] = (alfa * 255).astype(np.uint8)
    tuval = Image.fromarray(d, 'RGBA')
    golge_a = tuval.getchannel('A').filter(ImageFilter.GaussianBlur(S * bulanik)).point(lambda v: int(v * koyu))
    golge = Image.new('RGBA', (S, S), (24, 16, 10, 0)); golge.putalpha(golge_a)
    son = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    son.alpha_composite(golge, (round(S * kay[0]), round(S * kay[1])))
    son.alpha_composite(tuval)
    return son


def main():
    kimlik = sys.argv[1]
    son = temizle(Image.open(os.path.join(KOK, 'img', 'yemek', kimlik + '.webp')))
    print('kapak q', kaydet(son, os.path.join(KOK, 'img', 'yemek', kimlik + '.webp'), 120 * 1024))
    print('küçük q', kaydet(son.resize((400, 400), Image.LANCZOS), os.path.join(KOK, 'img', 'yemek', 'k', kimlik + '.webp'), 25 * 1024))
    if len(sys.argv) > 2:  # malzeme seti simgesi (128 px, ≤ 8 KB): kendi kesimi ve malzeme-hazirla.py'nin gölgesiyle
        yol = os.path.join(KOK, 'img', 'malzeme', sys.argv[2] + '.webp')
        m = temizle(Image.open(yol).convert('RGBA').resize((S, S), Image.LANCZOS), 0.03, 0.4, (0.016, 0.026))
        print('malzeme q', kaydet(m.resize((128, 128), Image.LANCZOS), yol, 8 * 1024))


if __name__ == '__main__':
    main()
