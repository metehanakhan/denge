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


def golge_sig(v):
    """Gölge karenin kenarında kesilmesin: son 48 pikselde sıfıra iner."""
    k = np.minimum(np.arange(G.S), np.arange(G.S)[::-1]); k = np.clip(k / 48.0, 0, 1); k = k * k * (3 - 2 * k)
    a = np.asarray(v).astype(np.float32).copy(); a[..., 3] *= np.minimum(k[None, :], k[:, None]); return Image.fromarray(a.astype(np.uint8), 'RGBA')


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
    son.alpha_composite(golge, (round(G.S * 0.014), round(G.S * 0.022))); son = golge_sig(son); son.alpha_composite(tabak)
    return son, olcek


def serbest_maske(im):
    """Yuvarlak olmayan sunum (tahta, kâğıt, yandan kâse): düz gri zeminden renk ve dokuyla ayrılan tek parça. Gölge nötr ve
    düz olduğu için dışarıda kalır. Hücre 700 piksele indirilip aranır, sonuç özgün ölçüdedir (0–1)."""
    import cv2
    b = max(1.0, im.width / 700); x = np.asarray(im.resize((round(im.width / b), round(im.height / b)), Image.LANCZOS)).astype(np.float32)
    h, w = x.shape[:2]; L = x.mean(2); g = lambda v, t: cv2.GaussianBlur(v, (0, 0), t)
    renk = x.max(2) - x.min(2); doku = np.sqrt(np.maximum(g(L * L, 1.5) - g(L, 1.5) ** 2, 0))
    # Zeminin parlaklığı yavaş değişir: kenar şeridine ikinci derece yüzey
    yy, xx = np.mgrid[0:h, 0:w]; X, Y = xx / w - 0.5, yy / h - 0.5; T = np.stack([np.ones_like(X), X, Y, X * Y, X * X, Y * Y], -1)
    s = (np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy)) < 0.045 * w) & (renk < 14) & (doku < 3)
    fark = L - T @ np.linalg.lstsq(T[s], L[s], rcond=None)[0]
    kesin = (g(renk, 0.8) > 26) | (fark > 34); kesin = cv2.morphologyEx(kesin.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    n, e, ist, _ = cv2.connectedComponentsWithStats(kesin); ana = 1 + int(np.argmax(ist[1:, cv2.CC_STAT_AREA])); kesin = e == ana
    dolu = np.zeros((h, w), np.uint8); c, _ = cv2.findContours(kesin.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(dolu, c, -1, 1, -1)
    yakin = cv2.dilate(dolu, np.ones((19, 19), np.uint8))
    m = np.full((h, w), cv2.GC_BGD, np.uint8); m[yakin > 0] = cv2.GC_PR_BGD; m[(yakin > 0) & ((renk > 16) | (doku > 7))] = cv2.GC_PR_FGD
    m[cv2.erode(dolu, np.ones((5, 5), np.uint8)) > 0] = cv2.GC_FGD; m[(renk < 7) & (doku < 1.6) & (dolu == 0)] = cv2.GC_BGD
    oz = np.dstack([L, 128 + (x[..., 0] - x[..., 2]) * 2, doku * 8]).clip(0, 255).astype(np.uint8)
    cv2.setRNGSeed(7); cv2.grabCut(oz, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    f = ((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)).astype(np.uint8); f = cv2.morphologyEx(f, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    n, e, ist, _ = cv2.connectedComponentsWithStats(f); f = (e == 1 + int(np.argmax(ist[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    c, _ = cv2.findContours(f, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); f = np.zeros((h, w), np.uint8); cv2.drawContours(f, c, -1, 1, -1)
    # Tahtanın altındaki koyu değme gölgesi: zemine bitişik, nötr ve zeminden koyu ince şerit, dışarıdan içeri soyulur
    notr = ((g(renk, 0.7) < 21) & (fark < -6)) | ((g(renk, 0.7) < 34) & (L < 62) & (doku < 7))
    for _ in range(22): f[(cv2.dilate(1 - f, np.ones((3, 3), np.uint8)) > 0) & notr] = 0
    f = cv2.morphologyEx(f, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    # Tahtanın koyu budağı da nötrdür: soyulan çentik ve delik geri doldurulur, ama zemine bakan siyah gölge çizgisi doldurulmaz
    kapa = cv2.morphologyEx(f, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))); n, e, ist, _ = cv2.connectedComponentsWithStats(((kapa > 0) & (f == 0)).astype(np.uint8))
    for t in range(1, n):
        if min(ist[t, cv2.CC_STAT_WIDTH], ist[t, cv2.CC_STAT_HEIGHT]) >= 7 and renk[e == t].mean() > 9 and L[e == t].mean() < 75: f[e == t] = 1
    n, e, ist, _ = cv2.connectedComponentsWithStats(f); f = (e == 1 + int(np.argmax(ist[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    c, _ = cv2.findContours(f, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); f = np.zeros((h, w), np.uint8); cv2.drawContours(f, c, -1, 1, -1)
    buyuk = np.asarray(Image.fromarray(f * 255).resize(im.size, Image.BICUBIC)).astype(np.float32) / 255
    return np.clip((g(buyuk, 1.6 * b) - 0.55) / 0.3, 0, 1)  # yarım piksel içeriden: zeminin grisi kenarda ışımasın


def _kase_hazir(im):
    import cv2
    b = max(1.0, im.width / 700); x = np.asarray(im.resize((round(im.width / b), round(im.height / b)), Image.LANCZOS)).astype(np.float32)
    L = x.mean(2); renk = cv2.GaussianBlur(x.max(2) - x.min(2), (0, 0), 1.0); return b, np.dstack([renk, L, x[..., 0] - x[..., 2]])


def _kase_egri(o, cx, cy, R, bant=None):
    """Merkezden dışa ışınlarda kabın toprak rengi (gölge ve zemin nötrdür) ile en keskin geçiş birlikte aranır; komşu ışınlar
    birbirinden kopamaz (dinamik programlama), eğri yumuşatılır. bant: eğri bundan en çok %2,5 ayrılabilir. Sonuç r(açı) / R."""
    rr = np.arange(0.5 * R, 1.18 * R, 0.5); al = isin(o, cx, cy, rr); puan = np.clip((al[..., 0] - 16) / 4, -1, 1)
    kenar = np.zeros_like(puan); kenar[:, 3:-3] = np.abs(al[:, 6:, 1] - al[:, :-6, 1]) / 40 + np.abs(al[:, 6:, 2] - al[:, :-6, 2]) / 20
    V = np.cumsum(puan, 1) * 0.35 + np.clip(kenar, 0, 1.6) * 3; N, M = V.shape
    if bant is not None: V = np.where(np.abs(rr[None, :] / R - bant[:, None]) < 0.025, V, V - 1e4)
    V = np.vstack([V, V]); D = V.copy(); geri = np.zeros(V.shape, np.int8)
    for i in range(1, 2 * N):
        a = np.stack([np.pad(D[i - 1], (3, 3), constant_values=-1e9)[3 + t:3 + t + M] - 0.25 * abs(t) for t in range(-3, 4)]); j = a.argmax(0); D[i] += a[j, np.arange(M)]; geri[i] = j - 3
    y = np.zeros(2 * N, int); y[-1] = D[-1].argmax()
    for i in range(2 * N - 1, 0, -1): y[i - 1] = y[i] + geri[i][y[i]]
    r = np.roll(rr[y[N // 2:N // 2 + N]], N // 2); f = np.exp(-0.5 * (np.arange(-24, 25) / 6.0) ** 2)
    return np.convolve(np.r_[r[-24:], r, r[:24]], f / f.sum(), 'valid') / R


def hucreler(im, kol, sat):
    """Kapları ızgarada bulur: sütun ve satır, kabın renginin yatay ve dikey izdüşümünden (Gemini kapları eşit hücrelere dizmiyor)."""
    import cv2
    b = im.width / 600; x = np.asarray(im.resize((600, round(im.height / b)), Image.LANCZOS)).astype(np.float32)
    v = cv2.morphologyEx((cv2.GaussianBlur(x.max(2) - x.min(2), (0, 0), 1.0) > 18).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    def orta(iz, n):
        d = np.r_[0, (iz > 2).astype(int), 0]; bas, son = np.nonzero(np.diff(d) == 1)[0], np.nonzero(np.diff(d) == -1)[0]; p = [list(q) for q in zip(bas, son)]
        while len(p) > n: k = min(range(len(p) - 1), key=lambda i: p[i + 1][0] - p[i][1]); p[k][1] = p[k + 1][1]; del p[k + 1]
        return [(q[0] + q[1]) / 2 * b for q in p], max(q[1] - q[0] for q in p) * b
    (X, ex), (Y, ey) = orta(v.sum(0), kol), orta(v.sum(1), sat)
    if len(X) < kol or len(Y) < sat: X, ex = [(i + 0.5) * im.width / kol for i in range(kol)], im.width / kol * 0.8; Y, ey = [(i + 0.5) * im.height / sat for i in range(sat)], im.height / sat * 0.8
    gx = min(ex * 0.62, (X[1] - X[0]) / 2 if kol > 1 else 1e9); gy = min(ey * 0.66, (Y[1] - Y[0]) / 2 if sat > 1 else 1e9)
    return [im.crop((round(max(0, x - gx)), round(max(0, y - gy)), round(min(im.width, x + gx)), round(min(im.height, y + gy)))) for y in Y for x in X]


def kaseler(parca):
    """Izgaradaki yandan kâselerin yumuşak maskeleri. Kâseler aynıdır: önce her biri ayrı bulunur, ortanca biçim çıkarılır; sonra o biçim
    her karede en iyi oturduğu yere konur ve kenar onun çevresinde ince ayarlanır. Rengi zemine yakın kâse de böyle bulunur."""
    import cv2
    hazir = [_kase_hazir(p) for p in parca]; ilk = []
    for b, o in hazir:
        on = cv2.morphologyEx((o[..., 0] > 18).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n, e, ist, _ = cv2.connectedComponentsWithStats(on)
        q = ist[1:][ist[1:, cv2.CC_STAT_AREA] > 0.002 * on.size]; x0, y0, x1, y1 = q[:, 0].min(), q[:, 1].min(), (q[:, 0] + q[:, 2]).max(), (q[:, 1] + q[:, 3]).max()
        cx, cy, R = (x0 + x1) / 2, y0 + (y1 - y0) * 0.47, (x1 - x0) / 2
        for _ in range(2):  # merkez, bulunan eğrinin kutusunun ortasına çekilir
            r = _kase_egri(o, cx, cy, R) * R; X, Y = cx + np.cos(ACI) * r, cy + np.sin(ACI) * r; cx, cy, R = (X.min() + X.max()) / 2, (Y.min() + Y.max()) / 2, (X.max() - X.min()) / 2
        ilk.append((cx, cy, R, _kase_egri(o, cx, cy, R)))
    Ro = float(np.median([k[2] for k in ilk])); iyi = [k for k in ilk if abs(k[2] - Ro) < 0.02 * Ro] or ilk; bicim = np.median([k[3] for k in iyi], 0); son = []
    for (b, o), (cx, cy, R, _), p in zip(hazir, ilk, parca):
        h, w = o.shape[:2]
        def puan(cx, cy, R):
            t = []
            for k in (0.965, 1.035):
                X, Y = cx + np.cos(ACI) * bicim * R * k, cy + np.sin(ACI) * bicim * R * k; t.append(o[np.clip(Y, 0, h - 1).astype(int), np.clip(X, 0, w - 1).astype(int)])
            return float((np.clip(t[0][:, 0] - 16, -4, 4) - np.clip(t[1][:, 0] - 16, -4, 4) + np.clip(np.abs(t[0] - t[1])[:, 1:].sum(1) / 8, 0, 6)).mean())
        en = max(((puan(cx + dx * Ro, cy + dy * Ro, Ro), cx + dx * Ro, cy + dy * Ro) for dx in np.arange(-0.24, 0.241, 0.03) for dy in np.arange(-0.24, 0.241, 0.03)))
        for adim in (0.012, 0.004): en = max(((puan(en[1] + dx * adim * Ro, en[2] + dy * adim * Ro, Ro), en[1] + dx * adim * Ro, en[2] + dy * adim * Ro) for dx in range(-3, 4) for dy in range(-3, 4)))
        _, cx, cy = en; r = _kase_egri(o, cx, cy, Ro, bicim) * Ro; q = np.c_[cx + np.cos(ACI) * r, cy + np.sin(ACI) * r]
        m = np.zeros((h * 4, w * 4), np.uint8); cv2.fillPoly(m, [np.round(q * 4).astype(np.int32)], 255); m = np.asarray(Image.fromarray(m).resize(p.size, Image.LANCZOS)).astype(np.float32) / 255
        son.append(np.clip((cv2.GaussianBlur(m, (0, 0), 1.4 * b) - 0.62) / 0.3, 0, 1))
    return son


def kes_serbest(im, en=0.9, boy=0.86, kase=None):
    """Sunumu olduğu gibi keser, kareye en iyi sığan ölçüde ortalar. Kenar pikselinin rengi bir adım içeriden alınır."""
    import cv2
    a = serbest_maske(im) if kase is None else kase; yy, xx = np.nonzero(a > 0.5); x0, x1, y0, y1 = xx.min(), xx.max() + 1, yy.min(), yy.max() + 1
    x = np.asarray(im); ic = cv2.erode((a > 0.98).astype(np.uint8), np.ones((3, 3), np.uint8))
    _, et = cv2.distanceTransformWithLabels(1 - ic, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    renk = np.zeros((et.max() + 1, 3), np.uint8); renk[et[ic > 0]] = x[ic > 0]; x = np.where(ic[..., None] > 0, x, renk[et])
    olcek = min(en * G.S / (x1 - x0), boy * G.S / (y1 - y0)); cx, k = (x0 + x1) / 2, G.S / olcek / 2
    cy = y1 - 0.86 * G.S / olcek + k if kase is None else (y0 + y1) / 2  # tahtaların tabanı aynı çizgide; yükselen yemek yukarı taşar
    cevir = lambda g: g.transform((G.S, G.S), Image.AFFINE, (1 / olcek, 0, cx - k, 0, 1 / olcek, cy - k), Image.BICUBIC)
    kare = cevir(Image.fromarray(x))
    if olcek > 1.05: kare = kare.filter(ImageFilter.UnsharpMask(radius=1.1 * olcek, percent=55, threshold=2))
    al = np.asarray(cevir(Image.fromarray((a * 255).astype(np.uint8)))).astype(np.float32) / 255
    rgb, _, _ = G.renk_esitle(np.asarray(kare), al, en_az=0.96)
    sunum = Image.fromarray(np.dstack([rgb, (al * 255).astype(np.uint8)]), 'RGBA'); golge = Image.new('RGBA', (G.S, G.S), (24, 16, 10, 0))
    golge.putalpha(sunum.getchannel('A').filter(ImageFilter.GaussianBlur(G.S * 0.022)).point(lambda v: int(v * 0.42)))
    son = Image.new('RGBA', (G.S, G.S), (0, 0, 0, 0)); son.alpha_composite(golge, (round(G.S * 0.004), round(G.S * 0.022))); son = golge_sig(son); son.alpha_composite(sunum)
    return son, olcek, (x1 - x0, y1 - y0)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('izgara'); ap.add_argument('duzen', nargs='?'); ap.add_argument('idler', nargs='?')
    ap.add_argument('--yaz', action='store_true'); ap.add_argument('--en', type=float, default=0.84, help='--kase: kabın kareye oranı (sığ meze tabağı 0.78)'); ap.add_argument('--cikti', default='/tmp/tabak-kirp'); ap.add_argument('--pay', type=float, default=0.006)
    ap.add_argument('--kulp', default='', help='kulpu dışarı taşan kaplar (id,id)')
    ap.add_argument('--serbest', action='store_true', help='tahta, kâğıt ya da yandan kâse: daire aranmaz, sunumun kendi kenarı kesilir')
    ap.add_argument('--kase', action='store_true', help='yandan görülen kâse: düzgün kenar eğrisi')
    s = ap.parse_args([' ' + v if v.startswith('-,') else v for v in sys.argv[1:]])
    kol, sat = (int(v) for v in s.duzen.split('x')); idler = s.idler.strip().split(','); kulplu = s.kulp.split(',')
    s.serbest = s.serbest or s.kase
    if len(idler) != kol * sat: sys.exit(f'{kol * sat} kare var, {len(idler)} ad verildi')
    im = Image.open(s.izgara).convert('RGB')
    kapak = os.path.join(KOK, 'img', 'yemek') if s.yaz else s.cikti
    if s.kase:
        parca = hucreler(im, kol, sat)
        maske = kaseler(parca)
    for i, (ad, yer) in enumerate(zip(idler, [None] * len(idler) if s.serbest else tabaklar(im, kol, sat))):
        if ad == '-': continue
        if s.serbest:
            w, h = im.width / kol, im.height / sat; x, y = i % kol * w, i // kol * h; t = 0.03 * w  # sunum hücre çizgisini az aşabilir
            img, olcek, boy = (kes_serbest(parca[i], en=s.en, kase=maske[i]) if s.kase else kes_serbest(im.crop((round(max(0, x - t)), round(y), round(min(im.width, x + w + t)), round(y + h))))); r, sapma, oran = boy[0] / 2, 0, 1
        else:
            cx, cy, r, sapma, oran = yer; img, olcek = kes(im, cx, cy, r, s.pay, ad in kulplu)
        for alfa in (95, 88):  # 88'in altında gölge basamaklanır
            kb, q = G.kaydet_webp(img, os.path.join(kapak, f'{ad}.webp'), 800, 90, alfa=alfa)  # kaynak kare zaten 250-450 px: 800 üstü ayrıntı katmıyor
            if kb <= 89: break
        for alfa in (95, 88, 82):
            kk, kq = G.kaydet_webp(img, os.path.join(kapak, 'k', f'{ad}.webp'), 400, 24.5, alfa=alfa)
            if kk <= 24: break
        uyari = ' DİKKAT: kenar düzgün bulunamadı, gözle bak' if sapma > 0.02 * r or oran < 0.35 else ''
        print(f'{ad}: tabak {2 * r:.0f} px, büyütme {olcek:.2f}, sapma {sapma:.1f} px, kenar %{oran * 100:.0f}, kapak {kb} KB (q{q}), küçük {kk} KB{uyari}')


if __name__ == '__main__':
    main()
