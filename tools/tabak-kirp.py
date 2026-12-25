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


def tabak_bul(x):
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
        for _ in range(8):  # aykırı noktaları at: taşan parça, zemindeki kırıntı; içte kalan nokta (çizginin iç kenarı) daha sıkı atılır
            a, b, r = daire_uydur(p); d = np.hypot(p[:, 0] - a, p[:, 1] - b) - r
            tut = (d <= max(2.0, 2.5 * np.median(np.abs(d)))) & (d >= -1.2)
            if tut.all() or tut.sum() < 0.35 * len(ACI): break
            p = p[tut]
        cx, cy = a, b
    d = np.hypot(p[:, 0] - cx, p[:, 1] - cy) - r
    return cx, cy, r, float(np.abs(d).max()), len(p) / len(ACI)


def kes(im, cx, cy, r, pay):
    """Tabağı saydam 1200 px kareye oturtur. pay: kenardan içeri kesilen oran (zeminin grisi kenarda kalmasın)."""
    r2 = r * (1 - pay); olcek = G.TABAK * G.S / (2 * r2)
    k = G.S / olcek / 2
    kare = im.transform((G.S, G.S), Image.AFFINE, (1 / olcek, 0, cx - k, 0, 1 / olcek, cy - k), Image.BICUBIC)
    if olcek > 1.05: kare = kare.filter(ImageFilter.UnsharpMask(radius=1.1 * olcek, percent=55, threshold=2))
    a = G.daire_maske(G.S, G.S, G.S / 2, G.S / 2, G.TABAK * G.S / 2, yumusak=3.0)
    rgb, kazanc, par = G.renk_esitle(np.asarray(kare), a, en_az=0.96)  # beyaz tabak grileşmesin
    tabak = Image.fromarray(np.dstack([rgb, (a * 255).astype(np.uint8)]), 'RGBA')
    golge = Image.new('RGBA', (G.S, G.S), (24, 16, 10, 0))
    golge.putalpha(tabak.getchannel('A').filter(ImageFilter.GaussianBlur(G.S * 0.022)).point(lambda v: int(v * 0.42)))
    son = Image.new('RGBA', (G.S, G.S), (0, 0, 0, 0))
    son.alpha_composite(golge, (round(G.S * 0.014), round(G.S * 0.022))); son.alpha_composite(tabak)
    return son, olcek


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('izgara'); ap.add_argument('duzen'); ap.add_argument('idler')
    ap.add_argument('--yaz', action='store_true'); ap.add_argument('--cikti', default='/tmp/tabak-kirp'); ap.add_argument('--pay', type=float, default=0.006)
    s = ap.parse_args()
    kol, sat = (int(v) for v in s.duzen.split('x')); idler = s.idler.split(',')
    if len(idler) != kol * sat: sys.exit(f'{kol * sat} kare var, {len(idler)} ad verildi')
    im = Image.open(s.izgara).convert('RGB'); W, H = im.size
    kapak = os.path.join(KOK, 'img', 'yemek') if s.yaz else s.cikti
    for i, ad in enumerate(idler):
        if ad == '-': continue
        c, r0 = i % kol, i // kol
        kutu = (round(c * W / kol), round(r0 * H / sat), round((c + 1) * W / kol), round((r0 + 1) * H / sat))
        h = im.crop(kutu); cx, cy, r, sapma, oran = tabak_bul(np.asarray(h).astype(np.float32))
        img, olcek = kes(h, cx, cy, r, s.pay)
        kb, q = G.kaydet_webp(img, os.path.join(kapak, f'{ad}.webp'), G.S, 120, alfa=95)
        kk, kq = G.kaydet_webp(img, os.path.join(kapak, 'k', f'{ad}.webp'), 400, 25, alfa=95)
        uyari = ' DİKKAT: kenar düzgün bulunamadı, gözle bak' if sapma > 0.02 * r or oran < 0.35 else ''
        print(f'{ad}: tabak {2 * r:.0f} px, büyütme {olcek:.2f}, sapma {sapma:.1f} px, kenar %{oran * 100:.0f}, kapak {kb} KB (q{q}), küçük {kk} KB{uyari}')


if __name__ == '__main__':
    main()
