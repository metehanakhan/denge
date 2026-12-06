# Tabak dairesini kenar taramasıyla inceltir ve yeni değeri yazdırır (ayar dosyasına elle konur).
# Kullanım: python tools/gorsel-daire.py <id> [<id> ...]
import json, os, sys
import numpy as np, cv2
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ayar = json.load(open(os.path.join(KOK, 'tools', 'gorsel-ayar.json'), encoding='utf-8'))
for y in ayar['yemekler']:
    if y['id'] not in sys.argv[1:]:
        continue
    im = cv2.imread(os.path.join(KOK, 'gorsel-kaynak', y['kaynak'] + '.jpg'))
    h, w = im.shape[:2]; sc = 1000 / w
    g = cv2.GaussianBlur(cv2.cvtColor(cv2.resize(im, (1000, int(h * sc))), cv2.COLOR_BGR2GRAY).astype(np.float32), (5, 5), 0)
    gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)
    cx0, cy0, r0 = (v * 1000 for v in y['daire'])
    t = np.linspace(0, 2 * np.pi, 720, endpoint=False)
    def puan(cx, cy, r):
        x = cx + r * np.cos(t); yy = cy + r * np.sin(t)
        ok = (x > 1) & (x < g.shape[1] - 2) & (yy > 1) & (yy < g.shape[0] - 2)
        if ok.mean() < 0.6: return -1
        xi, yi = x[ok].astype(int), yy[ok].astype(int)
        rad = np.abs(gx[yi, xi] * np.cos(t[ok]) + gy[yi, xi] * np.sin(t[ok]))
        return float(np.median(rad)) * ok.mean()
    en = (puan(cx0, cy0, r0), cx0, cy0, r0)
    for adim in (12, 4, 1.5):
        b = en
        for dx in np.arange(-3, 4) * adim:
            for dy in np.arange(-3, 4) * adim:
                for dr in np.arange(-3, 4) * adim:
                    p = puan(en[1] + dx, en[2] + dy, en[3] + dr)
                    if p > b[0]: b = (p, en[1] + dx, en[2] + dy, en[3] + dr)
        en = b
    print(y["id"], "eski", y["daire"], "yeni", [round(float(en[1]) / 1000, 4), round(float(en[2]) / 1000, 4), round(float(en[3]) / 1000, 4)], 'puan', round(en[0], 1))
