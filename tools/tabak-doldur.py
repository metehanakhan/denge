# Büyük tabakta küçük kalan yemeği (boş tabak tabanı) tabaktan ayırır ve kadrajı doldurur (7 Aralık, kullanıcı uyarısı:
# "boş tabanlar kaseler var resimlerde"). Kaynak, depodaki tabaklı kapaktır (img/yemek/<id>.webp); ilk çalıştırmada
# gorsel-kaynak/doldur/<id>-tabakli.webp olarak saklanır ve sonraki çalıştırmalar hep o kopyadan başlar.
# Kullanım (depo kökünden): python tools/tabak-doldur.py <id> [<id> ...]
#   Yeni fotoğrafla: python tools/tabak-doldur.py kazandibi=commons-kazandibi-2023-jpg (gorsel-kaynak/<ad>.jpg)
#   Maske: birefnet-general-lite (beyaz zemine basılmış tabak üstünde yemek belirgin); yemeğin en büyük parçasının
#   %4'ünden küçük kırıntılar atılır. Ölçek: uzun kenar kadrajın %80'i, ama en çok 1,6 kat büyütme (kapak bulanıklaşmasın).
#   Gölge ve boyut sınırları urun-parca-sil.py ile aynı (S*0.025 bulanık, %38, sağ alt; kapak ≤120 KB, küçük ≤25 KB).
# Bu kayıtlar gorsel-ayar.json / urun-ayar.json'da "doldur" ile işaretli; gorsel-hazirla.py ve urun-hazirla.py onları atlar.
# Uyarı: gorsel-kaynak/doldur/ yoksa (başka bilgisayar) depodaki görsel zaten doldurulmuştur; yeniden çalıştırma.
import os, sys, shutil
import numpy as np, cv2
from PIL import Image, ImageFilter
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KAYNAK = os.path.join(KOK, 'gorsel-kaynak', 'doldur')
S = 1200
ORAN, AZAMI = 0.80, 1.6
MODEL = 'birefnet-general-lite'
TABAK_AYIKLA = {'profiterol'}  # yemeği koyu, tabağı beyaz olan ve maskeye tabak kenarı giren kayıtlar


def kaydet(im, yol, sinir):
    for q in (86, 82, 76, 70, 64, 58, 52, 46, 40, 34, 28):
        im.save(yol, 'WEBP', quality=q, method=6, alpha_quality=70)
        if os.path.getsize(yol) <= sinir:
            return q
    return q


_oturum = None
def maske(im, yol):
    global _oturum
    if not os.path.exists(yol):
        if _oturum is None:
            os.environ['U2NET_HOME'] = os.path.expanduser(f'~/.rembg/models/{MODEL}')
            from rembg import new_session
            _oturum = new_session(MODEL)
        from rembg import remove
        zem = Image.new('RGB', im.size, (255, 255, 255)); zem.paste(im, mask=im.getchannel('A'))
        remove(zem, session=_oturum, only_mask=True).save(yol)
    m = np.asarray(Image.open(yol).convert('L')) / 255.0
    return m * (np.asarray(im)[..., 3] > 128)


def doldur(kimlik, kaynak=None):
    os.makedirs(KAYNAK, exist_ok=True)
    if kaynak:  # yeni fotoğraf: gorsel-kaynak/<kaynak>.jpg (eğik çekimde tabak daire olmadığı için yalnız yemek alınır)
        im = Image.open(os.path.join(KOK, 'gorsel-kaynak', kaynak + '.jpg')).convert('RGBA')
        im.thumbnail((2400, 2400))
    else:
        asil = os.path.join(KAYNAK, kimlik + '-tabakli.webp')
        if not os.path.exists(asil):
            shutil.copyfile(os.path.join(KOK, 'img', 'yemek', kimlik + '.webp'), asil)
        im = Image.open(asil).convert('RGBA')
    m = maske(im, os.path.join(KAYNAK, kimlik + '-maske.png'))
    if kimlik in TABAK_AYIKLA:  # maskeye giren beyaz tabak kenarı: açık ve renksiz pikseller atılır, ince artıklar açılır
        d = np.asarray(im)[..., :3].astype(int)
        mx, mn = d.max(-1), d.min(-1)
        yemek = ((mx - mn) / np.maximum(mx, 1) > 0.38) | (mx < 90)  # hamur turuncu-kahve (doygun), sos koyu
        y = ((m > .5) & yemek).astype(np.uint8)
        y = cv2.morphologyEx(y, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
        y = cv2.morphologyEx(y, cv2.MORPH_OPEN, np.ones((21, 21), np.uint8))
        kont, _ = cv2.findContours(y, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)  # sostaki parlama delikleri doldurulur
        y = cv2.drawContours(np.zeros_like(y), [max(kont, key=cv2.contourArea)], -1, 1, -1)  # yalnız yemek kümesi
        m = cv2.GaussianBlur(y.astype(np.float32), (0, 0), 1.5)
    n, et, st, _ = cv2.connectedComponentsWithStats((m > .5).astype(np.uint8))
    en = st[1:, cv2.CC_STAT_AREA].max()
    tut = np.zeros_like(m)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= 0.04 * en:
            tut = np.maximum(tut, m * (et == i))
    ys, xs = np.where(tut > .5)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    d = np.asarray(im).copy(); d[..., 3] = (tut * 255).astype(np.uint8)
    kes = Image.fromarray(d, 'RGBA').crop((x0, y0, x1 + 1, y1 + 1))
    o = min(ORAN * S / max(kes.size), AZAMI)
    kes = kes.resize((round(kes.width * o), round(kes.height * o)), Image.LANCZOS)
    tuval = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    tuval.alpha_composite(kes, ((S - kes.width) // 2, (S - kes.height) // 2))
    golge_a = tuval.getchannel('A').filter(ImageFilter.GaussianBlur(S * 0.025)).point(lambda v: int(v * 0.38))
    golge = Image.new('RGBA', (S, S), (24, 16, 10, 0)); golge.putalpha(golge_a)
    son = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    son.alpha_composite(golge, (round(S * 0.014), round(S * 0.022)))
    son.alpha_composite(tuval)
    q1 = kaydet(son, os.path.join(KOK, 'img', 'yemek', kimlik + '.webp'), 120 * 1024)
    q2 = kaydet(son.resize((400, 400), Image.LANCZOS), os.path.join(KOK, 'img', 'yemek', 'k', kimlik + '.webp'), 25 * 1024)
    print(f'{kimlik}: x{o:.2f} · kapak q{q1} · küçük q{q2}', flush=True)


if __name__ == '__main__':
    for k in sys.argv[1:]:
        doldur(*k.split('=', 1)) if '=' in k else doldur(k)
