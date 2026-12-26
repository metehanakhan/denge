# Üretilen yemek resimlerinin kesim denetimi (1206/yemek-menusu): ortada mı, içinde delik var mı, kopuk parça ya da kenarda zemin grisi kaldı mı,
# aynı takımda kap boyu ve taban çizgisi aynı mı. Kullanım: python3 tools/kesim-denetle.py [--pafta klasör]
# --pafta: bütün resimleri koyu ve açık zeminde gösteren toplu görüntüler yazar.
import os, re, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
import cv2

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDLER = re.findall(r"^  '?([a-z0-9çğıöşü-]+)'?: \[", open(os.path.join(KOK, 'js', 'yapayGorsel.js'), encoding='utf8').read(), re.M)
# Cam bardak ve kupun boş camı saydamdır: parıltıları ayrı parça görünür, tabaklısında kap yukarı uzar
CAM = set(re.findall(r"^  '?([a-z0-9çğıöşü-]+)'?: \['[^']*(?:cam|ince belli) ", open(os.path.join(KOK, 'js', 'yapayGorsel.js'), encoding='utf8').read(), re.M | re.I))
YAN = set(re.findall(r"^  '?([a-z0-9çğıöşü-]+)'?: \['[^']*(?:tabakta|fincanda) ", open(os.path.join(KOK, 'js', 'yapayGorsel.js'), encoding='utf8').read(), re.M | re.I))  # yandan tabak ve fincan: gri kap, delikli kulp


def olc(ad):
    x = np.asarray(Image.open(os.path.join(KOK, 'img', 'yemek', f'{ad}.webp')).convert('RGBA')); a = x[..., 3]; h, w = a.shape
    d = (a > 200).astype(np.uint8)  # gölgenin saydamlığı en çok 107
    n, e, ist, _ = cv2.connectedComponentsWithStats(d); s = ist[1:]; b = s[s[:, 4].argmax()]; ana = (e == 1 + int(s[:, 4].argmax())).astype(np.uint8)
    kopuk = int(s[:, 4].sum() - b[4])
    c, _ = cv2.findContours(ana, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); dolu = np.zeros_like(ana); cv2.drawContours(dolu, c, -1, 1, -1); delik = int((dolu.sum() - ana.sum()) * (1200 / ana.shape[1]) ** 2)  # eşikler 1200 px kapağa göre
    # Kenar halkası: 3 piksel içeride, zemin grisine (nötr, orta parlak) benzeyen piksel oranı; gri tabak ve metal kapta doğaldır
    halka = (cv2.erode(ana, np.ones((3, 3), np.uint8)) - cv2.erode(ana, np.ones((9, 9), np.uint8))) > 0; p = x[halka][:, :3].astype(int)
    gri = float(((p.max(1) - p.min(1) < 12) & (abs(p.mean(1) - 135) < 30)).mean())
    # Kenar pürüzü: çevre uzunluğunun yumuşatılmış çevreye oranı
    K = max(c, key=len)[:, 0].astype(np.float32); f = np.ones(31) / 31; Y = np.c_[[np.convolve(np.r_[K[-15:, i], K[:, i], K[:15, i]], f, 'valid') for i in (0, 1)]].T
    cev = lambda q: np.hypot(*np.diff(np.r_[q, q[:1]], axis=0).T).sum(); K5 = np.c_[[np.convolve(np.r_[K[-3:, i], K[:, i], K[:3, i]], np.ones(7) / 7, 'valid') for i in (0, 1)]].T
    kesik = int(max(a[0].max(), a[-1].max(), a[:, 0].max(), a[:, -1].max()))  # gölge karenin kenarında kesiliyor mu
    oran = b[2] / b[3]; tur = 'tabak' if 0.985 < oran < 1.015 else 'tahta' if b[2] > 0.88 * w and b[3] < 0.8 * h else 'kase' if 1.2 < oran < 1.24 else 'kulplu'
    return dict(ad=ad, kesik=kesik, tur=tur, x=(b[0] + b[2] / 2) / w - 0.5, y=(b[1] + b[3] / 2) / h - 0.5, en=b[2] / w, boy=b[3] / h, taban=(b[1] + b[3]) / h, delik=delik, kopuk=kopuk, gri=gri, puruz=cev(K5) / cev(Y))


def main():
    with ProcessPoolExecutor(4) as h: L = list(h.map(olc, IDLER))
    kotu = []
    for t in ('tabak', 'kase', 'tahta', 'kulplu'):
        g = [o for o in L if o['tur'] == t]
        if not g: continue
        a = lambda k: (min(o[k] for o in g), max(o[k] for o in g))
        print(f"{t}: {len(g)} resim, en %{a('en')[0] * 100:.1f}-{a('en')[1] * 100:.1f}, taban çizgisi %{a('taban')[0] * 100:.1f}-{a('taban')[1] * 100:.1f}, pürüz {a('puruz')[0]:.3f}-{a('puruz')[1]:.3f}")
    for o in L:
        n = []
        cam, yan = o['ad'] in CAM, o['ad'] in YAN
        if not cam and abs(o['x']) > 0.006 or not cam and abs(o['y']) > {'tabak': 0.006, 'kase': 0.006, 'tahta': 0.08, 'kulplu': 0.03}[o['tur']]: n.append(f"ortada değil ({o['x'] * 100:+.1f}, {o['y'] * 100:+.1f})")
        if 60 < o['delik'] < 20000 and not (cam or yan):  # kulpun halkası doğal delik
            n.append(f"delik {o['delik']} px")
        if o['kesik'] > 4: n.append(f"gölge kenarda kesik ({o['kesik']})")
        if o['kopuk'] > 60 and not cam: n.append(f"kopuk parça {o['kopuk']} px")
        if not (cam or yan) and (o['tur'] == 'tahta' and o['gri'] > 0.02 or o['tur'] == 'kase' and o['gri'] > 0.06): n.append(f"kenarda gri %{o['gri'] * 100:.0f}")
        if o['puruz'] > (1.02 if o['tur'] in ('tabak', 'kase') else 1.12) + (0.02 if yan else 0.1 if cam else 0): n.append(f"pürüz {o['puruz']:.3f}")
        if n: kotu.append(o['ad']); print(f"  {o['ad']} ({o['tur']}): {', '.join(n)}")
    print(f'{len(L)} resim, {len(kotu)} tanesine gözle bak')
    if '--pafta' in sys.argv:
        k = sys.argv[sys.argv.index('--pafta') + 1]; os.makedirs(k, exist_ok=True); L.sort(key=lambda o: ('tabak', 'kase', 'tahta', 'kulplu').index(o['tur']) * 1000 + IDLER.index(o['ad']))
        for bas in range(0, len(L), 40):
            for ad, z in (('koyu', (14, 19, 34)), ('acik', (247, 248, 250))):
                g = L[bas:bas + 40]; o = Image.new('RGB', (8 * 250, -(-len(g) // 8) * 262), z); c = ImageDraw.Draw(o)
                for i, r in enumerate(g):
                    m = Image.open(os.path.join(KOK, 'img', 'yemek', f"{r['ad']}.webp")).convert('RGBA').resize((250, 250), Image.LANCZOS); o.paste(m, (i % 8 * 250, i // 8 * 262), m)
                    c.text((i % 8 * 250 + 8, i // 8 * 262 + 246), r['ad'], fill=(150, 150, 150))
                o.save(os.path.join(k, f'pafta-{bas // 40 + 1}-{ad}.jpg'), quality=88)


if __name__ == '__main__':
    main()
