# Izgara resminden (ör. 3x3 tabak, düz gri zemin) tek tek yemek resmi keser ve uygulamanın tek tip setine çevirir.
#
# Kullanım (depo kökünden):
#   python3 tools/tabak-kirp.py <ızgara.jpg> 3x3 rafadan,kayisi,...      # yalnız dener: çıktı --cikti klasörüne
#   python3 tools/tabak-kirp.py <ızgara.jpg> 3x3 id,id,... --yaz         # img/yemek/<id>.webp ve img/yemek/k/<id>.webp yazar
# Sıra soldan sağa, yukarıdan aşağıya. Beğenilmeyen kare için id yerine "-" yazılır.
#
# Tabağın kenarı, düz zeminden tabağa geçişteki en dıştaki keskin kenardır (gölge yumuşak olduğu için sayılmaz):
# kenarında ince renkli çizgi olan tabakta çizgi de içeride kalır. Kesim o dairedendir; zemin ve ızgaranın kendi
# gölgesi atılır, ölçek, gölge ve parlaklık tools/gorsel-hazirla.py ile aynıdır. Resmin içeriği değiştirilmez.
import argparse, importlib.util, os, sys
import numpy as np
from PIL import Image, ImageFilter

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_s = importlib.util.spec_from_file_location('gorsel_hazirla', os.path.join(KOK, 'tools', 'gorsel-hazirla.py'))
G = importlib.util.module_from_spec(_s); _s.loader.exec_module(G)
ACI = np.linspace(0, 2 * np.pi, 720, endpoint=False)


def daire_uydur(p):
    A = np.c_[2 * p, np.ones(len(p))]
    s = np.linalg.lstsq(A, (p ** 2).sum(1), rcond=None)[0]
    return s[0], s[1], float(np.sqrt(s[2] + s[0] ** 2 + s[1] ** 2))


def isin(x, cx, cy, rr):
    """Merkezden dışa ışınlar: [açı, yarıçap, renk], çift doğrusal örnekleme."""
    h, w, _ = x.shape
    X = np.clip(cx + np.cos(ACI)[:, None] * rr, 0, w - 1.01); Y = np.clip(cy + np.sin(ACI)[:, None] * rr, 0, h - 1.01)
    i, j = Y.astype(int), X.astype(int); fy, fx = (Y - i)[..., None], (X - j)[..., None]
    return (x[i, j] * (1 - fy) * (1 - fx) + x[i, j + 1] * (1 - fy) * fx + x[i + 1, j] * fy * (1 - fx) + x[i + 1, j + 1] * fy * fx)


def tabak_bul(im):
    """Kareyi 800 pikselde arar (kenar kalınlığı her çözünürlükte aynı kalsın), sonucu özgün ölçüye çevirir."""
    k = max(1.0, min(im.size) / 800)
    cx, cy, r, sapma, oran = _bul(np.asarray(im.resize((round(im.width / k), round(im.height / k)), Image.LANCZOS) if k > 1 else im).astype(np.float32))
    return cx * k, cy * k, r * k, sapma * k, oran


def _bul(x):
    """(cx, cy, r, sapma). Sapma: kenarın daireden en çok ayrıldığı yer (piksel); büyükse tabak yuvarlak değil ya da taşan parça var."""
    h, w, _ = x.shape
    cx, cy, k = w / 2, h / 2, min(w, h) / 2
    rr = np.arange(k * 0.45, k * 0.995, 0.5)
    for _ in range(3):
        g = np.abs(np.diff(isin(x, cx, cy, rr), axis=1, n=1)); g = (g[:, :-2] + g[:, 1:-1] + g[:, 2:]).sum(2)
        nokta = []
        for a in range(len(ACI)):
            esik = max(14.0, 0.35 * np.percentile(g[a], 99.5))
            v = np.nonzero(g[a] > esik)[0]
            if len(v):
                t = v[-1]
                while t > 0 and g[a][t - 1] > g[a][t]: t -= 1  # en dıştaki tepe: renkli kenar çizgisinin dışı
                nokta.append((a, rr[t + 1]))
        n = np.array(nokta); p = np.c_[cx + np.cos(ACI[n[:, 0].astype(int)]) * n[:, 1], cy + np.sin(ACI[n[:, 0].astype(int)]) * n[:, 1]]
        # Üç noktadan geçen dairelerden en çok noktayı tutanı (taşan kulp ve parça, çizginin iç kenarı elenir), sonra o noktalarla uydur
        rng = np.random.default_rng(7); en = (0, None)
        for _ in range(400):
            a, b, r = daire_uydur(p[rng.choice(len(p), 3, replace=False)])
            if not 0.5 * k < r < 1.02 * k: continue
            t = np.abs(np.hypot(p[:, 0] - a, p[:, 1] - b) - r) < 1.5; puan = t.sum() * (r / k) ** 2
            if puan > en[0]: en = (puan, t)
        for _ in range(3):
            q = p[en[1]]; a, b, r = daire_uydur(q); en = (1, np.abs(np.hypot(p[:, 0] - a, p[:, 1] - b) - r) < 1.5)
        p = q
        cx, cy = a, b
    d = np.hypot(p[:, 0] - cx, p[:, 1] - cy) - r
    return cx, cy, r, float(np.abs(d).max()), len(p) / len(ACI)


def tabaklar(im, kol, sat):
    """Izgaradaki tabakların [cx, cy, r, sapma, oran] listesi, soldan sağa, yukarıdan aşağıya. Tabaklar hücreye tam ortalı
    olmayabilir; önce hepsi birden aranır, sonra her biri kendi çevresinde ince ayarlanır."""
    if kol * sat == 1: return [tabak_bul(im)]
    import cv2
    k = im.width / (400 * kol); L = cv2.GaussianBlur(np.asarray(im.resize((400 * kol, round(im.height / k)), Image.LANCZOS).convert('L')), (0, 0), 1.6)
    en_az, bul = 260, []
    for p2 in (60, 50, 42, 35, 28, 22):
        h = cv2.HoughCircles(L, cv2.HOUGH_GRADIENT, 1, en_az, param1=60, param2=p2, minRadius=120, maxRadius=205)
        bul = [] if h is None else h[0].tolist()
        if len(bul) >= kol * sat: break
    bul = bul[:kol * sat]
    if len(bul) < kol * sat: sys.exit(f'{kol * sat} tabaktan {len(bul)} tanesi bulundu')
    r0 = float(np.median([b[2] for b in bul]))
    satirlar = sorted(bul, key=lambda b: b[1]); sonuc = []
    for i in range(sat):
        for x, y, _ in sorted(satirlar[i * kol:(i + 1) * kol]):
            y2 = r0 * 1.13 * k; kx, ky = round(x * k - y2), round(y * k - y2)
            cx, cy, r, sapma, oran = tabak_bul(im.crop((kx, ky, round(kx + 2 * y2), round(ky + 2 * y2))))
            sonuc.append((kx + cx, ky + cy, r, sapma, oran))
    return sonuc


def tasan(x, cx, cy, r):
    """Kaptan taşan kulp: dairenin dışında, zeminin nötr ve düz grisinden renk ve dokuyla ayrılan, kaba değen parça (yumuşak maske).
    Gölge de zemin gibi nötr ve düzdür, bu yüzden kulba karışmaz."""
    import cv2
    h, w = x.shape[:2]; y0, y1, x0, x1 = (max(0, int(v)) for v in (cy - 1.55 * r, cy + 1.55 * r, cx - 1.55 * r, cx + 1.55 * r))
    k = x[y0:y1, x0:x1].astype(np.float32); yy, xx = np.mgrid[y0:y0 + k.shape[0], x0:x0 + k.shape[1]]
    d = np.hypot(xx - cx, yy - cy) / r; bos = np.zeros((h, w), np.float32)
    L = k.mean(2); renk = cv2.GaussianBlur(k[..., 0] - k[..., 2], (0, 0), 1.0)
    doku = np.sqrt(np.maximum(cv2.GaussianBlur(L * L, (0, 0), 1.6) - cv2.GaussianBlur(L, (0, 0), 1.6) ** 2, 0))
    tohum = (renk > 13) & (d > 1.05) & (d < 1.5)
    n, e, ist, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(tohum.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)))
    buyuk = [t for t in range(1, n) if ist[t, cv2.CC_STAT_AREA] > 0.004 * r * r]
    if not buyuk: return bos
    # Yalnız kulbun bulunduğu açılar: kabın kendi kenarını daire keser
    aci = (np.degrees(np.arctan2(yy - cy, xx - cx)) % 360).astype(int); var = np.zeros(360, bool); var[np.unique(aci[np.isin(e, buyuk)])] = True
    var = np.any([np.roll(var, t) for t in range(-9, 10)], axis=0)[aci]
    oz = np.dstack([L, 128 + renk * 5, doku * 9]).clip(0, 255).astype(np.uint8)
    m = np.full(L.shape, cv2.GC_PR_BGD, np.uint8); m[(renk > 7) & (d < 1.5)] = cv2.GC_PR_FGD; m[np.isin(e, buyuk) & tohum] = cv2.GC_FGD
    m[(np.abs(renk) < 3) & (doku < 1.3)] = cv2.GC_BGD; m[~var | (d > 1.5)] = cv2.GC_BGD; m[(d < 1.0) & var & (d > 0.93)] = cv2.GC_PR_FGD; m[d <= 0.93] = cv2.GC_BGD
    cv2.setRNGSeed(7); cv2.grabCut(oz, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    f = (((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)) | (d < 1.0)).astype(np.uint8)
    f = cv2.morphologyEx(f, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    n, e = cv2.connectedComponents(f); f = (e == e[int(cy) - y0, int(cx) - x0]) & var
    f = cv2.erode(f.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)), iterations=2) | (f & (d < 1.004)).astype(np.uint8)  # zeminin grisi kenarda ışımasın
    bos[y0:y1, x0:x1] = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.1)
    return bos


def kes(im, cx, cy, r, pay, kulp=False):
    """Tabağı saydam 1200 px kareye oturtur. pay: kenardan içeri kesilen oran (zeminin grisi kenarda kalmasın)."""
    r2 = r * (1 - pay); olcek = G.TABAK * G.S / (2 * r2)
    k = G.S / olcek / 2
    cevir = lambda g: g.transform((G.S, G.S), Image.AFFINE, (1 / olcek, 0, cx - k, 0, 1 / olcek, cy - k), Image.BICUBIC)
    kare = cevir(im)
    if olcek > 1.05: kare = kare.filter(ImageFilter.UnsharpMask(radius=1.1 * olcek, percent=55, threshold=2))
    a = G.daire_maske(G.S, G.S, G.S / 2, G.S / 2, G.TABAK * G.S / 2, yumusak=3.0)
    if kulp:
        m = Image.fromarray((tasan(np.asarray(im), cx, cy, r) * 255).astype(np.uint8))
        e = np.asarray(cevir(m)).astype(np.float32) / 255; a = np.maximum(a, np.clip((e - 0.4) / 0.35, 0, 1))
    rgb, kazanc, par = G.renk_esitle(np.asarray(kare), a, en_az=0.96)  # beyaz tabak grileşmesin
    tabak = Image.fromarray(np.dstack([rgb, (a * 255).astype(np.uint8)]), 'RGBA')
    golge = Image.new('RGBA', (G.S, G.S), (24, 16, 10, 0))
    golge.putalpha(tabak.getchannel('A').filter(ImageFilter.GaussianBlur(G.S * 0.022)).point(lambda v: int(v * 0.42)))
    son = Image.new('RGBA', (G.S, G.S), (0, 0, 0, 0))
    son.alpha_composite(golge, (round(G.S * 0.014), round(G.S * 0.022))); son.alpha_composite(tabak)
    return son, olcek


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('izgara'); ap.add_argument('duzen', nargs='?'); ap.add_argument('idler', nargs='?')
    ap.add_argument('--yaz', action='store_true'); ap.add_argument('--cikti', default='/tmp/tabak-kirp'); ap.add_argument('--pay', type=float, default=0.006)
    ap.add_argument('--kulp', default='', help='kulpu dışarı taşan kaplar (id,id)')
    s = ap.parse_args([' ' + v if v.startswith('-,') else v for v in sys.argv[1:]])
    kol, sat = (int(v) for v in s.duzen.split('x')); idler = s.idler.strip().split(','); kulplu = s.kulp.split(',')
    if len(idler) != kol * sat: sys.exit(f'{kol * sat} kare var, {len(idler)} ad verildi')
    im = Image.open(s.izgara).convert('RGB')
    kapak = os.path.join(KOK, 'img', 'yemek') if s.yaz else s.cikti
    for ad, (cx, cy, r, sapma, oran) in zip(idler, tabaklar(im, kol, sat)):
        if ad == '-': continue
        img, olcek = kes(im, cx, cy, r, s.pay, ad in kulplu)
        for alfa in (95, 70):
            kb, q = G.kaydet_webp(img, os.path.join(kapak, f'{ad}.webp'), G.S, 119, alfa=alfa)
            if kb <= 118: break
        for alfa in (95, 80, 65, 50):
            kk, kq = G.kaydet_webp(img, os.path.join(kapak, 'k', f'{ad}.webp'), 400, 24.5, alfa=alfa)
            if kk <= 24: break
        uyari = ' DİKKAT: kenar düzgün bulunamadı, gözle bak' if sapma > 0.02 * r or oran < 0.35 else ''
        print(f'{ad}: tabak {2 * r:.0f} px, büyütme {olcek:.2f}, sapma {sapma:.1f} px, kenar %{oran * 100:.0f}, kapak {kb} KB (q{q}), küçük {kk} KB{uyari}')


if __name__ == '__main__':
    main()
