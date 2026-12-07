# Malzeme fotoğrafı ortak seti (KOC_PAKETI §5.3, G5): 128 px saydam WebP, ≤ 8 KB; "bir soğan bütün tariflerde aynı soğan".
# Kullanım (depo kökünden): python tools/malzeme-hazirla.py [id ...]
#   mod 'nesne': beyaz zeminde tek ürün; rembg (isnet-general-use) ile dekupe, büyük bileşenler tutulur.
#   mod 'daire': kâse ya da tabakta; daire ayar dosyasında yoksa Hough ile bulunur.
# Ortak ölçek: ürünün uzun kenarı ya da kâse çapı karenin %80'i, ortada; yemek setiyle aynı yumuşak gölge.
# Kaynak fotoğraflar gorsel-kaynak/ altında (depoya girmez); yoksa Pexels'ten 1600 px indirilir.
import json, os, sys, urllib.request
import numpy as np
from PIL import Image, ImageFilter

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KAYNAK = os.path.join(KOK, 'gorsel-kaynak')
CIKTI = os.path.join(KOK, 'img', 'malzeme')
S = 256      # çalışma boyutu
SON = 128    # çıktı
ORAN = 0.80


def kaynak(m):
    yol = os.path.join(KAYNAK, f"pexels-{m['no']}.jpg")
    if not os.path.exists(yol):
        os.makedirs(KAYNAK, exist_ok=True)
        u = f"https://images.pexels.com/photos/{m['no']}/pexels-photo-{m['no']}.jpeg?auto=compress&cs=tinysrgb&w=1600"
        open(yol, 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read())
    return Image.open(yol).convert('RGB')


def nesne_maske(im, m):
    # model: ayarda 'model' yoksa isnet-general-use; ince dokulu/kırıntılı üründe 'birefnet-general-lite' daha temiz keser
    model = m.get('model', 'isnet-general-use')
    ek = '' if model == 'isnet-general-use' else '-' + model
    yol = os.path.join(KAYNAK, 'maske', f"pexels-{m['no']}-nesne{ek}.png")
    if not os.path.exists(yol):
        os.environ['U2NET_HOME'] = os.path.expanduser(f'~/.rembg/models/{model}')
        from rembg import remove, new_session
        os.makedirs(os.path.dirname(yol), exist_ok=True)
        k = im.copy(); k.thumbnail((1600, 1600))
        remove(k, session=new_session(model), only_mask=True).save(yol)
    a = np.asarray(Image.open(yol).convert('L').resize(im.size)) / 255.0
    import cv2
    n, et, st, _ = cv2.connectedComponentsWithStats((a > 0.5).astype(np.uint8))
    if n > 2:
        en = st[1:, cv2.CC_STAT_AREA].max()
        tut = np.zeros_like(a)
        for k in range(1, n):
            if st[k, cv2.CC_STAT_AREA] >= 0.08 * en:
                tut = np.maximum(tut, a * (et == k))
        a = tut
    return a


def daire_maske(im, m):
    w, h = im.size
    if m.get('daire'):
        cx, cy, r = (v * w for v in m['daire'])
    else:
        import cv2
        sc = 800 / max(w, h)
        g = cv2.medianBlur(cv2.cvtColor(np.asarray(im.resize((int(w * sc), int(h * sc)))), cv2.COLOR_RGB2GRAY), 5)
        mn = min(g.shape)
        cs = cv2.HoughCircles(g, cv2.HOUGH_GRADIENT, dp=1.2, minDist=mn * 0.15, param1=120, param2=45, minRadius=int(mn * 0.15), maxRadius=int(mn * 0.62))
        x, y, rr = cs[0][0] if cs is not None else (g.shape[1] / 2, g.shape[0] / 2, mn * 0.4)
        cx, cy, r = x / sc, y / sc, rr / sc
        m['daire'] = [round(float(cx) / w, 4), round(float(cy) / w, 4), round(float(r) / w, 4)]
    yy, xx = np.mgrid[0:h, 0:w]
    return np.clip((r - np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)) / max(2, r * 0.01) + 0.5, 0, 1)


def hazirla(m):
    im = kaynak(m)
    a = nesne_maske(im, m) if m['mod'] == 'nesne' else daire_maske(im, m)
    ys, xs = np.where(a > 0.5)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    uzun = max(x1 - x0, y1 - y0)
    olcek = ORAN * S / uzun
    rgba = Image.fromarray(np.dstack([np.asarray(im), (a * 255).astype(np.uint8)]), 'RGBA')
    kes = rgba.crop((x0, y0, x1 + 1, y1 + 1)).resize((max(1, round((x1 - x0 + 1) * olcek)), max(1, round((y1 - y0 + 1) * olcek))), Image.LANCZOS)
    tuval = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    tuval.alpha_composite(kes, ((S - kes.width) // 2, (S - kes.height) // 2))
    golge_a = tuval.getchannel('A').filter(ImageFilter.GaussianBlur(S * 0.03)).point(lambda v: int(v * 0.4))
    golge = Image.new('RGBA', (S, S), (24, 16, 10, 0)); golge.putalpha(golge_a)
    son = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    son.alpha_composite(golge, (round(S * 0.016), round(S * 0.026)))
    son.alpha_composite(tuval)
    son = son.resize((SON, SON), Image.LANCZOS)
    os.makedirs(CIKTI, exist_ok=True)
    yol = os.path.join(CIKTI, m['id'] + '.webp')
    for q in (80, 72, 64, 56, 48, 40):
        son.save(yol, 'WEBP', quality=q, method=6, alpha_quality=60)
        if os.path.getsize(yol) <= 8 * 1024:
            break
    return os.path.getsize(yol), q


def main():
    p = os.path.join(KOK, 'tools', 'malzeme-ayar.json')
    ayar = json.load(open(p, encoding='utf-8'))
    secili = set(sys.argv[1:])
    for m in ayar['malzemeler']:
        if secili and m['id'] not in secili:
            continue
        b, q = hazirla(m)
        print(f"{m['id']}: {b} B (q{q}) {m['mod']} {m.get('daire', '')}")
    json.dump(ayar, open(p, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=2)


if __name__ == '__main__':
    main()
