#!/usr/bin/env python3
# "Tabağın dengesi" kartının çizilmiş tabağı (18 Aralık 2026). Fotoğraf değil, foto-gerçekçi olmayan zarif illüstrasyon:
# bölmeli tabak (yarısı salata, çeyreği ızgara tavuk, çeyreği bulgur), yemekler birbirine ve duvara değmez.
# Duvarlar halka bölümleriyle aynı açıda: dikey duvar -90/90 derece, sol yatay duvar 180 derece.
#   python tools/tabak-cizim.py [a|b|c] [--cikti yol.webp] [--onizleme klasör]
#   a: bölmeli, beyaz porselen (uygulanan)   b: düz tabak, yemekler aralıklı   c: bölmeli, krem taş seramik
# Ayrıca js/beslenmeKalite.js TABAK_YEMEK için yemek çokgenlerini (tabak yarıçapı biriminde) yazdırır.
import sys, json, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops

S = 2160                 # 4 kat büyük çizilir, 540'a indirilir
C = S / 2
R = S / 2.4              # tabak yarıçapı (kadraj 1.2 r, eski fotoğrafla aynı)
KUYU = 0.84              # iç çukurun yarıçapı
DUVAR = 0.042            # bölme duvarı kalınlığı (r biriminde)
OUT = 540

def P(u, v): return (C + u * R, C + v * R)
def rr(x): return x * R

def katman(): return Image.new('RGBA', (S, S), (0, 0, 0, 0))

def gurultu(boy, olcek, guc, tohum):
    rng = np.random.default_rng(tohum)
    n = rng.normal(0, 1, (boy // olcek + 2, boy // olcek + 2)).astype(np.float32)
    im = Image.fromarray(((n * 40) + 128).clip(0, 255).astype(np.uint8)).resize((boy, boy), Image.BICUBIC)
    return (np.asarray(im, np.float32) - 128) / 40 * guc

def alfa_carp(im, maske):
    a = ImageChops.multiply(im.getchannel('A'), maske)
    im.putalpha(a); return im

def golge(sil, ofs=(0.012, 0.022), bulanik=0.018, opak=0.34):
    a = sil.getchannel('A').filter(ImageFilter.GaussianBlur(rr(bulanik)))
    a = a.point(lambda x: int(x * opak))
    g = Image.new('RGBA', (S, S), (40, 28, 16, 0)); g.putalpha(a)
    return ImageChops.offset(g, int(rr(ofs[0])), int(rr(ofs[1])))

def doku(im, guc, tohum, olcek=6):
    a = np.asarray(im, np.float32)
    n = gurultu(S, olcek, guc, tohum)[..., None]
    a[..., :3] = (a[..., :3] + n).clip(0, 255)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

# ---------- bölmeler ----------
def bolge_maskesi(ad, payi):
    """Bölmenin içi, duvara ve kuyu kenarına 'payi' kadar uzak (r biriminde). L kipi maske."""
    y, x = np.mgrid[0:S, 0:S].astype(np.float32)
    u = (x - C) / R; v = (y - C) / R
    r = np.hypot(u, v)
    m = r < KUYU - payi
    if ad == 'sebze': m &= u > DUVAR / 2 + payi
    if ad == 'protein': m &= (u < -DUVAR / 2 - payi) & (v > DUVAR / 2 + payi)
    if ad == 'tahil': m &= (u < -DUVAR / 2 - payi) & (v < -DUVAR / 2 - payi)
    return Image.fromarray((m * 255).astype(np.uint8))

def yuvarla(maske, yaricap, puruz=0.0, tohum=1):
    """Köşeleri yuvarlatır, kenara hafif doğal pürüz katar: bulanıklaştır, gürültü ekle, eşikle."""
    a = np.asarray(maske.filter(ImageFilter.GaussianBlur(rr(yaricap))), np.float32)
    taban = a > 60                                        # pürüz yalnız kenarda; uzakta leke çıkmaz
    if puruz: a = a + gurultu(S, int(rr(.035)), puruz, tohum)
    return Image.fromarray((((a > 150) & taban) * 255).astype(np.uint8))

# ---------- yemekler ----------
def yaprak(d, cx, cy, en, boy, aci, renk, damar):
    pts = []
    for i in range(28):
        t = i / 27 * 2 * math.pi
        k = 1 + 0.08 * math.sin(5 * t)               # tırtıklı kenar
        pts.append((math.cos(t) * en * k, math.sin(t) * boy * k))
    ca, sa = math.cos(aci), math.sin(aci)
    d.polygon([(cx + x * ca - y * sa, cy + x * sa + y * ca) for x, y in pts], fill=renk)
    d.line([(cx - en * .85 * ca, cy - en * .85 * sa), (cx + en * .85 * ca, cy + en * .85 * sa)], fill=damar, width=max(2, int(boy * .12)))

def salata(rng, bolge, dar):
    L = katman(); d = ImageDraw.Draw(L)
    m = np.asarray(dar) > 0
    ys, xs = np.nonzero(m)
    YESIL = [(88, 150, 58), (112, 172, 70), (70, 128, 44), (140, 190, 88), (60, 112, 40)]
    secim = lambda: rng.integers(0, len(xs))
    for _ in range(46):
        i = secim(); en = rr(rng.uniform(.085, .14)); boy = en * rng.uniform(.5, .7)
        c = YESIL[rng.integers(0, len(YESIL))]
        yaprak(d, xs[i], ys[i], en, boy, rng.uniform(0, math.pi), c + (255,), tuple(min(255, k + 50) for k in c) + (255,))
    for _ in range(7):                                # salatalık dilimi
        i = secim(); r0 = rr(.062)
        d.ellipse([xs[i] - r0, ys[i] - r0, xs[i] + r0, ys[i] + r0], fill=(58, 112, 42, 255))
        r1 = r0 * .86; d.ellipse([xs[i] - r1, ys[i] - r1, xs[i] + r1, ys[i] + r1], fill=(214, 230, 168, 255))
        r2 = r0 * .45; d.ellipse([xs[i] - r2, ys[i] - r2, xs[i] + r2, ys[i] + r2], fill=(196, 216, 140, 255))
        for k in range(6):
            a = k / 6 * 2 * math.pi; sx, sy = xs[i] + math.cos(a) * r2 * .62, ys[i] + math.sin(a) * r2 * .62
            d.ellipse([sx - r0 * .07, sy - r0 * .1, sx + r0 * .07, sy + r0 * .1], fill=(236, 240, 206, 255))
    for _ in range(6):                                # domates yarımı
        i = secim(); r0 = rr(.058)
        d.ellipse([xs[i] - r0, ys[i] - r0, xs[i] + r0, ys[i] + r0], fill=(196, 52, 38, 255))
        r1 = r0 * .8; d.ellipse([xs[i] - r1, ys[i] - r1, xs[i] + r1, ys[i] + r1], fill=(226, 84, 60, 255))
        for k in range(3):
            a = k / 3 * 2 * math.pi + .4; sx, sy = xs[i] + math.cos(a) * r1 * .45, ys[i] + math.sin(a) * r1 * .45
            d.ellipse([sx - r1 * .26, sy - r1 * .2, sx + r1 * .26, sy + r1 * .2], fill=(244, 170, 120, 255))
    for _ in range(9):                                # üstte birkaç yaprak
        i = secim(); en = rr(rng.uniform(.07, .11)); c = YESIL[rng.integers(0, 3)]
        yaprak(d, xs[i], ys[i], en, en * .55, rng.uniform(0, math.pi), c + (255,), tuple(min(255, k + 50) for k in c) + (255,))
    L = alfa_carp(L, bolge)
    return doku(L, 7, 11, 5)

def tavuk(rng, bolge, merkez):
    L = katman(); d = ImageDraw.Draw(L)
    mx, my = merkez
    for k, (ou, ov) in enumerate([(-.14, -.13), (0, 0), (.14, .13)]):
        cx, cy = P(mx + ou * .9, my + ov * .9)
        en, boy, aci = rr(.215), rr(.095), math.radians(-34)
        ca, sa = math.cos(aci), math.sin(aci)
        sil = katman(); ds = ImageDraw.Draw(sil)
        pts = [(math.cos(t) * en * (1 + .06 * math.sin(3 * t + k)), math.sin(t) * boy) for t in np.linspace(0, 2 * math.pi, 60)]
        pts = [(cx + x * ca - y * sa, cy + x * sa + y * ca) for x, y in pts]
        ds.polygon(pts, fill=(214, 160, 96, 255))
        # içe doğru açık, kenarda koyu kızarma
        ic = katman(); ImageDraw.Draw(ic).polygon(pts, fill=(240, 204, 146, 255))
        ic = ic.filter(ImageFilter.GaussianBlur(rr(.03)))
        sil = Image.alpha_composite(sil, alfa_carp(ic, sil.getchannel('A')))
        izler = katman(); di = ImageDraw.Draw(izler)
        for j in range(-2, 3):                         # ızgara izi
            ox, oy = j * rr(.068) * ca, j * rr(.068) * sa
            di.line([(cx + ox - boy * 1.3 * -sa * -1, cy + oy - boy * 1.3 * ca), (cx + ox + boy * 1.3 * -sa * -1, cy + oy + boy * 1.3 * ca)], fill=(128, 74, 34, 165), width=int(rr(.014)))
        izler = izler.filter(ImageFilter.GaussianBlur(rr(.004)))
        sil = Image.alpha_composite(sil, alfa_carp(izler, sil.getchannel('A')))
        L = Image.alpha_composite(L, golge(sil, (.006, .01), .01, .3))
        L = Image.alpha_composite(L, sil)
    L = alfa_carp(L, bolge)
    return doku(L, 6, 23, 4)

def bulgur(rng, bolge, dar):
    L = katman(); d = ImageDraw.Draw(L)
    m = np.asarray(dar) > 0
    ys, xs = np.nonzero(m)
    cx, cy = xs.mean(), ys.mean()
    RENK = [(226, 200, 146), (210, 178, 118), (238, 220, 176), (196, 160, 100), (232, 208, 160)]
    for _ in range(4600):
        i = rng.integers(0, len(xs)); x, y = xs[i], ys[i]
        e = rr(rng.uniform(.011, .017)); b = e * rng.uniform(.5, .7); a = rng.uniform(0, math.pi)
        c = RENK[rng.integers(0, len(RENK))]
        # tepeye yakın taneler biraz açık (yığın hacmi)
        yak = 1 - min(1, math.hypot(x - cx, y - cy) / rr(.32))
        c = tuple(int(min(255, k + 16 * yak)) for k in c)
        ca, sa = math.cos(a), math.sin(a)
        d.polygon([(x + math.cos(t) * e * ca - math.sin(t) * b * sa, y + math.cos(t) * e * sa + math.sin(t) * b * ca) for t in np.linspace(0, 2 * math.pi, 10)], fill=c + (255,))
    L = alfa_carp(L, bolge)
    # yığının kenarı biraz koyu: hacim
    kenar = np.asarray(bolge.filter(ImageFilter.GaussianBlur(rr(.05))), np.float32) / 255
    a = np.asarray(L, np.float32); a[..., :3] *= (0.86 + 0.14 * kenar)[..., None]
    return doku(Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA'), 5, 37, 3)

# ---------- tabak ----------
def tabak(tur):
    krem = tur == 'c'
    taban = (238, 230, 216) if krem else (248, 247, 244)
    L = katman(); d = ImageDraw.Draw(L)
    d.ellipse([C - R, C - R, C + R, C + R], fill=taban + (255,))
    a = np.asarray(L, np.float32)
    y, x = np.mgrid[0:S, 0:S].astype(np.float32)
    u = (x - C) / R; v = (y - C) / R; r = np.hypot(u, v)
    isik = (-u - v) / 1.414                               # ışık sol üstten
    kenar = ((r > KUYU) & (r <= 1)).astype(np.float32)
    # kenar bandı: dışa doğru hafif yuvarlak, ışığa bakan taraf açık
    egri = np.clip((r - KUYU) / (1 - KUYU), 0, 1)
    ton = kenar * (10 * isik * np.sin(egri * math.pi) - 10 * egri ** 3)
    # çukur: kenara yakın iç gölge (ışığın tersinde)
    cuk = (r <= KUYU).astype(np.float32)
    ic_golge = cuk * np.exp(-((KUYU - r) / .05) ** 2) * (10 + 12 * isik.clip(-1, 1) * -1)
    a[..., :3] = (a[..., :3] + ton[..., None] - ic_golge[..., None] - cuk[..., None] * 3).clip(0, 255)
    L = Image.fromarray(a.astype(np.uint8), 'RGBA')
    if krem:                                              # taş seramik benekleri
        d = ImageDraw.Draw(L); rng = np.random.default_rng(5)
        for _ in range(900):
            t = rng.uniform(0, 2 * math.pi); q = math.sqrt(rng.uniform(0, 1)) * .99
            px, py = P(math.cos(t) * q, math.sin(t) * q); s = rng.uniform(1.2, 3.2)
            d.ellipse([px - s, py - s, px + s, py + s], fill=(150, 126, 96, int(rng.uniform(60, 140))))
    if tur in ('a', 'c'):                                 # bölme duvarları
        duvar = katman(); dd = ImageDraw.Draw(duvar); w = rr(DUVAR)
        dd.rounded_rectangle([C - w / 2, C - rr(KUYU + .02), C + w / 2, C + rr(KUYU + .02)], radius=w / 2, fill=taban + (255,))
        dd.rounded_rectangle([C - rr(KUYU + .02), C - w / 2, C, C + w / 2], radius=w / 2, fill=taban + (255,))
        L = Image.alpha_composite(L, golge(duvar, (.014, .018), .016, .22))
        sirt = katman(); ImageDraw.Draw(sirt).line([(C - w * .12, C - rr(KUYU)), (C - w * .12, C + rr(KUYU))], fill=(255, 255, 255, 150), width=int(w * .3))
        ImageDraw.Draw(sirt).line([(C - rr(KUYU), C - w * .12), (C - w * .5, C - w * .12)], fill=(255, 255, 255, 150), width=int(w * .3))
        duvar = Image.alpha_composite(duvar, alfa_carp(sirt.filter(ImageFilter.GaussianBlur(w * .2)), duvar.getchannel('A')))
        L = Image.alpha_composite(L, duvar)
    # parlak ince kenar yansıması (sol üst)
    yan = katman(); ImageDraw.Draw(yan).arc([C - R * .985, C - R * .985, C + R * .985, C + R * .985], 190, 280, fill=(255, 255, 255, 170), width=int(rr(.012)))
    L = Image.alpha_composite(L, yan.filter(ImageFilter.GaussianBlur(rr(.006))))
    L = doku(L, 1.6, 3, 8)
    ImageDraw.Draw(m := Image.new('L', (S, S), 0)).ellipse([C - R, C - R, C + R, C + R], fill=255)
    return alfa_carp(L, m)

def cokgen(maske):
    import cv2
    a = (np.asarray(maske.resize((540, 540), Image.BILINEAR)) > 40).astype(np.uint8) * 255
    a = cv2.dilate(a, np.ones((5, 5), np.uint8))
    cs, _ = cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    c = max(cs, key=cv2.contourArea)
    c = cv2.approxPolyDP(c, 4, True)[:, 0, :]
    r5 = 540 / 2.4
    return [[round((x - 270) / r5, 2), round((y - 270) / r5, 2)] for x, y in c]

def ciz(tur):
    rng = np.random.default_rng(42)
    pay = .07 if tur == 'b' else .05
    global DUVAR
    DUVAR = .16 if tur == 'b' else .042                   # düz tabakta duvar yok, yalnız daha geniş ara
    bol = {k: yuvarla(bolge_maskesi(k, pay), .07) for k in ('sebze', 'protein', 'tahil')}
    dar = {'sebze': yuvarla(bolge_maskesi('sebze', pay + .1), .06),
           'tahil': yuvarla(bolge_maskesi('tahil', pay + .01), .09, 22, 7)}
    tab = tabak(tur)
    yemek = {
        'sebze': salata(rng, bol['sebze'], dar['sebze']),
        'protein': tavuk(rng, bol['protein'], (-.4, .4)),
        'tahil': bulgur(rng, dar['tahil'], dar['tahil']),
    }
    im = tab
    for k in ('tahil', 'protein', 'sebze'):
        im = Image.alpha_composite(im, golge(yemek[k]))
        im = Image.alpha_composite(im, yemek[k])
    poly = {k: cokgen(v.getchannel('A')) for k, v in yemek.items()}
    return im.resize((OUT, OUT), Image.LANCZOS), poly

if __name__ == '__main__':
    arg = sys.argv[1:]
    def bayrak(ad):
        if '--' + ad in arg: i = arg.index('--' + ad); v = arg[i + 1]; del arg[i:i + 2]; return v
    cikti, onizleme = bayrak('cikti'), bayrak('onizleme')
    for tur in (arg or ['a']):
        im, poly = ciz(tur)
        if cikti: im.save(cikti, 'WEBP', quality=82, method=6)
        if onizleme: im.save(f'{onizleme}/tabak-{tur}.png')
        print(tur, json.dumps(poly))
