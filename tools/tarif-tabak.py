#!/usr/bin/env python3
"""Pişmiş yemeğin kendisi (22 Aralık, kullanıcı: "o yemeği resmedelim", "bunun gibi sırıtanların hepsini düzelt").

Fotoğrafı bulunmayan tarifin görseli çiğ malzeme kolajı değil, tabaktaki yemek olsun: tabak burada çizilir (profilinden
ışıklandırma), içindekiler uygulamada zaten bulunan lisanslı pişmiş yemek fotoğraflarından kesilen parçalardır. CC BY-SA
fotoğraf kullanılmaz. Yemeğin tanımı tools/tarif-tabak-yemekler.py'de, ekrandaki açıklaması js/yemekGorsel.js TARIF_TABAK'ta;
hangi tabakta hangi kaynak kare var: tools/tarif-tabak-kaynak.json (bu betik yazar, test CC BY-SA olmadığına bakar).
Çıktı: img/tarif/<id>.webp (800 px) ve img/tarif/k/<id>.webp (340 px), saydam.
Kullanım: python3 tools/tarif-tabak.py [id ...]   (gerekli: numpy, pillow, opencv-python-headless)
"""
import functools
import json
import math
import io
import os
import subprocess
import sys
from multiprocessing import Pool

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KAYNAK = os.path.join(KOK, 'img', 'yemek')
CIKTI = os.path.join(KOK, 'img', 'tarif')
W = 1200  # çalışma tuvali; yarıçap ve yerler bu ölçekte, kaynak koordinatları yüzde
M = W / 2


# ---------- kaynak parçaları ----------
KULLANILAN = set()


def kaynak(ad):
    KULLANILAN.add(ad)
    return _kaynak(ad)


# tools/gorsel-duzelt.py bu fotoğrafların tabağını yeniledi; koordinatlar düzeltmeden önceki kareye göre
OZGUN_SURUM = '2ed8f204'
OZGUN = set('''zeytinyagli-enginar piyaz babagannus kizarmis-pilav quesadilla-tavuklu sulu-kofte hamsi-tava etli-taze-fasulye
zeytinyagli-taze-fasulye bamya-etli zeytinyagli-pirasa yesil-mercimek-salatasi tavuk-sis mercimek-koftesi levrek-bugulama ispanak-kiymali
durum-doner-tavuk meyve-salatasi coban-salata mercimek-corbasi mucver mantar-corbasi lahana-sarmasi mevsim-salata yesil-mercimek-yemegi kinoa-salatasi
krep omlet-peynirli sebze-corbasi pizza-margarita humus'''.split())


@functools.lru_cache(maxsize=80)
def _kaynak(ad):
    yol = f'img/yemek/{ad}.webp'
    f = io.BytesIO(subprocess.check_output(['git', 'show', f'{OZGUN_SURUM}:{yol}'], cwd=KOK)) if ad in OZGUN else os.path.join(KOK, yol)
    return np.asarray(Image.open(f).convert('RGBA').resize((W, W), Image.LANCZOS))


def _kirp(a):
    ys, xs = np.where(a[..., 3] > 8)
    return Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1])


@functools.lru_cache(maxsize=600)
def parca(ad, noktalar, kes=True, yumusak=1.6):
    """Çokgenle işaretlenen parça; kes: kenarı GrabCut ile gerçek sınıra oturtur."""
    a = kaynak(ad)
    p = (np.array(noktalar, float) * W / 100).round().astype(np.int32)
    m = np.zeros((W, W), np.uint8)
    cv2.fillPoly(m, [p], 255)
    if kes:
        x0, y0 = np.maximum(p.min(0) - 26, 0); x1, y1 = np.minimum(p.max(0) + 26, W)
        k = m[y0:y1, x0:x1]
        g = np.full(k.shape, cv2.GC_BGD, np.uint8)
        g[cv2.dilate(k, np.ones((13, 13))) > 0] = cv2.GC_PR_BGD
        g[k > 0] = cv2.GC_PR_FGD
        ic = cv2.erode(k, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))
        g[ic > 0] = cv2.GC_FGD
        try:
            cv2.grabCut(cv2.cvtColor(a[y0:y1, x0:x1, :3], cv2.COLOR_RGB2BGR).copy(), g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
            k2 = np.where((g == 1) | (g == 3), 255, 0).astype(np.uint8)
            k2 = cv2.morphologyEx(k2, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
            k2 = cv2.morphologyEx(k2, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
            if k2.sum() > .45 * k.sum():
                m[:] = 0
                m[y0:y1, x0:x1] = k2
        except cv2.error:
            pass
    m = cv2.erode(m, np.ones((3, 3), np.uint8))
    m = cv2.GaussianBlur(m, (0, 0), yumusak)
    b = a.copy()
    b[..., 3] = np.minimum(b[..., 3], m)
    return _kirp(b)


def elips(cx, cy, rx, ry=None, aci=0, n=40):
    ry = ry or rx
    t = np.linspace(0, 2 * math.pi, n, endpoint=False)
    c, s = math.cos(math.radians(aci)), math.sin(math.radians(aci))
    return tuple((cx + rx * math.cos(u) * c - ry * math.sin(u) * s, cy + rx * math.cos(u) * s + ry * math.sin(u) * c) for u in t)


def yuvar(ad, cx, cy, rx, ry=None, aci=0, yumusak=2.2):
    return parca(ad, elips(cx, cy, rx, ry, aci), False, yumusak)


@functools.lru_cache(maxsize=300)
def temizle(ad, noktalar):
    """Parçada kalan tabak beyazını atar (yaprak, brokoli, domates gibi doygun yiyecekler için)."""
    a = np.asarray(parca(ad, noktalar)).copy()
    r = a[..., :3].astype(np.int32)
    beyaz = ((r.max(2) - r.min(2)) < 42) & (r.max(2) > 105)
    beyaz = cv2.morphologyEx(beyaz.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    beyaz = cv2.GaussianBlur(cv2.dilate(beyaz, np.ones((5, 5), np.uint8)) * 255, (0, 0), 1.5)
    a[..., 3] = np.minimum(a[..., 3], 255 - beyaz)
    return _kirp(a)


def ep(ad, cx, cy, rx, ry=None, aci=0):
    """Elips içindeki parça; kenarı GrabCut ile gerçek sınırına oturur."""
    return parca(ad, elips(cx, cy, rx, ry, aci))


def ton(im, renk=(1, 1, 1), doy=1.0, isik=1.0, gama=1.0):
    a = np.asarray(im).astype(np.float32)
    r = a[..., :3] / 255
    g = r @ np.array([.3, .59, .11], np.float32)
    r = g[..., None] + (r - g[..., None]) * doy
    r = np.clip(r, 0, 1) ** gama * np.array(renk, np.float32) * isik
    a[..., :3] = np.clip(r, 0, 1) * 255
    return Image.fromarray(a.astype(np.uint8))


# ---------- tabaklar ----------
def _isik(z, guc, spek, renk, parlak):
    gy, gx = np.gradient(z)
    n = np.dstack([-gx, -gy, np.ones_like(z)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    l = np.array([-.42, -.55, .72]); l /= np.linalg.norm(l)
    d = np.clip((n * l).sum(2), 0, 1) / l[2]
    h = np.array([-.24, -.32, .92]); h /= np.linalg.norm(h)
    s = np.clip((n * h).sum(2), 0, 1) ** parlak
    f = np.maximum(1 + guc * (d - 1), .62 + .2 * d)
    f = np.where(f > 1, 1 + (f - 1) * .45, f)
    c = np.array(renk, float)[None, None] * f[..., None] + spek * s[..., None]
    return c


@functools.lru_cache(maxsize=30)
def tabak(tur='beyaz', r=452):
    """Üstten tabak ya da kâse: profil (yarıçapa göre yükseklik) + ışık. Döner: (RGBA dizi, iç yarıçap)."""
    T = {
        # renk, kenar rengi, iç oran, derinlik, benek, spek
        'beyaz': ((.925, .925, .915), None, .70, 26, 0, .05), 'krem': ((.93, .90, .84), (.62, .47, .34), .72, 24, .5, .03),
        'gri': ((.70, .72, .73), (.45, .46, .47), .72, 24, .6, .03), 'siyah': ((.17, .175, .185), (.30, .29, .28), .72, 24, .35, .09),
        'mavi': ((.35, .53, .63), (.20, .32, .40), .72, 26, .5, .07), 'yesil': ((.53, .62, .54), (.36, .42, .36), .72, 26, .5, .05),
        'kase': ((.92, .915, .90), None, .80, 70, 0, .06), 'kase-krem': ((.90, .86, .78), (.58, .43, .30), .80, 70, .5, .04),
        'kase-mavi': ((.30, .46, .57), (.72, .70, .64), .80, 70, .4, .08), 'kase-gri': ((.62, .64, .65), (.36, .36, .37), .80, 70, .6, .05),
        'kase-siyah': ((.16, .165, .175), (.34, .32, .30), .80, 66, .3, .1), 'guvec': ((.62, .33, .20), (.50, .25, .15), .82, 78, .5, .05),
        'tava': ((.13, .13, .135), (.33, .33, .34), .87, 60, .5, .05), 'tepsi': ((.30, .29, .28), (.48, .47, .46), .89, 34, .4, .06),
        'ahsap': ((.72, .53, .36), (.55, .38, .24), .94, 9, 0, .02),
    }[tur]
    renk, kenar, ic, der, benek, spek = T
    y, x = np.mgrid[0:W, 0:W].astype(np.float32)
    d = np.hypot(x - M, y - M) / r
    # profil: düz taban, yumuşak yükselen duvar, hafif bombeli ağız
    t = np.clip((d - ic * .93) / (.95 - ic * .93), 0, 1)
    z = der * (t * t * (3 - 2 * t))
    z += 5 * np.exp(-((d - .975) / .018) ** 2)
    z = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 3)
    c = _isik(z, .85, spek, renk, 40)
    if kenar:
        k = np.clip((d - .955) / .02, 0, 1)[..., None]
        c = c * (1 - k) + c / np.array(renk) * np.array(kenar) * k
    rs = np.random.default_rng(len(tur) * 7 + int(der))
    if benek:
        g = cv2.GaussianBlur(rs.normal(0, 1, (W, W)).astype(np.float32), (0, 0), 2.2)
        c += (g / g.std() * .008 * benek)[..., None]
        nk = np.zeros((W, W), np.float32)
        for _ in range(int(420 * benek)):
            cv2.circle(nk, tuple(int(v) for v in rs.integers(0, W, 2)), int(rs.integers(1, 3)), float(rs.uniform(.03, .12)), -1)
        c -= nk[..., None] * (.7 if sum(renk) > 1.2 else -.7)
    if tur == 'ahsap':
        g = cv2.GaussianBlur(rs.normal(0, 1, (W, 60)).astype(np.float32), (0, 0), 1.2)
        g = cv2.resize(cv2.GaussianBlur(cv2.resize(rs.normal(0, 1, (90, 7)).astype(np.float32), (W, W), interpolation=cv2.INTER_CUBIC), (0, 0), 2), (W, W))
        c *= (1 + .055 * g)[..., None]
    # iç gölge: duvar tabana gölge düşürür (sol üst)
    u = np.hypot(x - M - der * .35, y - M - der * .45) / r
    c *= (1 - .20 * np.clip((u - ic * .74) / (ic * .34), 0, 1) * np.clip((1.12 * ic - d) / (.16 * ic), 0, 1) * min(1, der / 40))[..., None]
    a = np.clip((1 - d) * r / 1.6, 0, 1)
    o = np.dstack([np.clip(c, 0, 1), a])
    return (o * 255).astype(np.uint8), ic * r


# ---------- kurulum ----------
def yama(d, B, rs):
    """Küçük dokuyu ayna izi bırakmadan B x B alana yayar: rastgele çevrilmiş yumuşak kenarlı yamalar."""
    h, w = d.shape[:2]
    n = min(int(min(h, w) * .82), B)
    yy, xx = np.mgrid[0:n, 0:n] - n / 2
    t = np.arctan2(yy, xx)
    yer = [(i, j) for i in np.arange(-n * .2, B + n * .3, n * .46) for j in np.arange(-n * .2, B + n * .3, n * .46)]
    rs.shuffle(yer)
    c = np.zeros((B + 2 * n, B + 2 * n, 3), np.float32)
    c[:] = d.reshape(-1, 3).mean(0)
    for i, j in yer:
        y, x = int(rs.integers(h - n + 1)), int(rs.integers(w - n + 1))
        q = np.rot90(d[y:y + n, x:x + n], int(rs.integers(4)))
        q = q[:, ::-1] if rs.integers(2) else q
        f = rs.uniform(0, 6.28, 3)
        k = n * .44 * (1 + .06 * np.sin(4 * t + f[0]) + .05 * np.sin(9 * t + f[1]) + .03 * np.sin(17 * t + f[2]))
        m = np.clip((k - np.hypot(yy, xx)) / 9, 0, 1)[..., None]
        a, b = int(i + n / 2 + rs.uniform(-8, 8)), int(j + n / 2 + rs.uniform(-8, 8))
        c[a:a + n, b:b + n] = c[a:a + n, b:b + n] * (1 - m) + q * m
    return np.clip(c[n:n + B, n:n + B], 0, 255).astype(np.uint8)


def arindir(p, esik=48, kirinti=260, koyu=0):
    """Öbeğin çevresinde kalan eski tabağı (sarısı olmayan açık gri/beyaz) dıştan içe ayıklar; yemeğin içindeki beyaza dokunmaz."""
    a = np.asarray(p).copy()
    r, g, b = (a[..., i].astype(np.int32) for i in range(3))
    t = np.maximum(np.maximum(r, g), b)
    aday = ((t - np.minimum(np.minimum(r, g), b) < esik) & (t > 96) & (b >= r - 9)) | (a[..., 3] < 60)
    if koyu:  # siyah tabak
        aday = (t < koyu) | (a[..., 3] < 60)
    aday = cv2.morphologyEx(np.pad(aday.astype(np.uint8), 2, constant_values=1), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, e = cv2.connectedComponents(aday, connectivity=4)
    dis = (e == e[0, 0]).astype(np.uint8)
    dis = cv2.dilate(dis, np.ones((3, 3), np.uint8))[2:-2, 2:-2]
    kal = (1 - dis).astype(np.uint8)
    n, e, ist, _ = cv2.connectedComponentsWithStats(kal, connectivity=8)  # kopuk kırıntılar da gider
    for i in range(1, n):
        if ist[i, 4] < kirinti:
            kal[e == i] = 0
    m = cv2.GaussianBlur(kal.astype(np.float32), (0, 0), 1.1)
    a[..., 3] = np.minimum(a[..., 3], np.clip((m - .25) / .6, 0, 1) * 255)
    return _kirp(a)


def kesit(ad, cx, cy, rx, ry, r, dalga=.02, tohum=1, kenar=26):
    """Fotoğraftaki elips bölgeyi (eğik çekilmiş kap) r yarıçaplı daireye açar; dalga: düzensiz yemek kenarı, 0: düz daire."""
    B = int(2 * r) + 60
    m = np.float32([[rx * W / 100 / r, 0, cx * W / 100 - B / 2 * rx * W / 100 / r], [0, ry * W / 100 / r, cy * W / 100 - B / 2 * ry * W / 100 / r]])
    c = cv2.warpAffine(kaynak(ad)[..., :3].copy(), m, (B, B), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP).astype(np.float32)
    yy, xx = np.mgrid[0:B, 0:B] - B / 2
    t, f = np.arctan2(yy, xx), np.random.default_rng(tohum).uniform(0, 6.28, 4)
    k = r * (1 + dalga * (np.sin(3 * t + f[0]) + .7 * np.sin(5 * t + f[1]) + .5 * np.sin(9 * t + f[2]) + .4 * np.sin(17 * t + f[3]) - 1))
    d = np.hypot(xx, yy)
    if kenar:
        c *= (.66 + .34 * np.clip((k - d) / kenar, 0, 1)[..., None] ** .6)
    return Image.fromarray(np.dstack([np.clip(c, 0, 255), np.clip((k - d) / 2, 0, 1) * 255]).astype(np.uint8))


class Yemek:
    def __init__(s, tur='beyaz', r=452, tohum=1):
        t, s.ic = tabak(tur, r)
        s.im = Image.fromarray(t.copy())
        s.r = r
        s.rs = np.random.default_rng(tohum)

    def koy(s, p, x, y, boy=None, aci=0, golge=.5, renk=None, ayna=False, yuks=9, saydam=1.0):
        """p parçasını merkezi (x, y) yüzde olacak biçimde koyar; boy: en uzun kenar, piksel."""
        if boy:
            o = boy / max(p.size)
            p = p.resize((max(1, round(p.width * o)), max(1, round(p.height * o))), Image.LANCZOS)
        if ayna:
            p = p.transpose(Image.FLIP_LEFT_RIGHT)
        if aci:
            p = p.rotate(aci, Image.BICUBIC, expand=True)
        if renk:
            p = ton(p, **renk)
        if saydam < 1:
            p = p.copy(); p.putalpha(p.getchannel('A').point(lambda v: int(v * saydam)))
        px, py = round(x * W / 100 - p.width / 2), round(y * W / 100 - p.height / 2)
        if golge:
            pay = yuks * 4
            g = Image.new('L', (p.width + 2 * pay, p.height + 2 * pay), 0)
            g.paste(p.getchannel('A'), (pay, pay))
            g = g.filter(ImageFilter.GaussianBlur(yuks)).point(lambda v: int(v * golge))
            k = Image.new('RGBA', s.im.size, (0, 0, 0, 0))
            k.paste(Image.new('RGBA', g.size, (18, 10, 4, 255)), (px - pay + round(yuks * .55), py - pay + round(yuks * .8)), g)
            ka = np.asarray(s.im.getchannel('A'))
            k.putalpha(Image.fromarray(np.minimum(np.asarray(k.getchannel('A')), ka)))
            s.im.alpha_composite(k)
        k = Image.new('RGBA', s.im.size, (0, 0, 0, 0))
        k.paste(p, (px, py))
        s.im.alpha_composite(k)
        return s

    def zemin(s, ad, bolge, r=None, renk=None, dalga=.02, x=50, y=50, aci=0, kabarik=True, oy=1.0, olcek=None):
        """Kaynaktaki bir bölgenin dokusunu (ortası bolge=(cx,cy,rx,ry)) tabağın içine düzensiz kenarlı yayar."""
        r = r or s.ic * .97
        cx, cy, rx, ry = bolge
        a = kaynak(ad)[..., :3]
        x0, y0, x1, y1 = [int(round(v * W / 100)) for v in (cx - rx, cy - ry, cx + rx, cy + ry)]
        d = a[max(y0, 0):y1, max(x0, 0):x1]
        B = int(2 * r) + 60
        o = max(B / d.shape[1], B / d.shape[0]) if min(rx, ry) > 14 else 1
        o = olcek or min(o, 1.9)
        d = cv2.resize(d, None, fx=o, fy=o, interpolation=cv2.INTER_CUBIC)
        if d.shape[0] < B or d.shape[1] < B:
            d = yama(d, B, s.rs)
        d = d[:B, :B]
        yy, xx = np.mgrid[0:B, 0:B] - B / 2
        t = np.arctan2(yy, xx)
        f = s.rs.uniform(0, 6.28, 5)
        kk = r * (1 + dalga * (np.sin(3 * t + f[0]) + .7 * np.sin(5 * t + f[1]) + .5 * np.sin(9 * t + f[2]) + .4 * np.sin(17 * t + f[3])))
        dd = np.hypot(xx, yy / oy)
        al = np.clip((kk - dd) / 2.5, 0, 1)
        c = d.astype(np.float32)
        if kabarik:
            e = np.clip((kk - dd) / 26, 0, 1)[..., None]
            c = c * (.62 + .38 * e ** .6)
        im = Image.fromarray(np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8))
        return s.koy(im, x, y, aci=aci, renk=renk, golge=.45, yuks=6)

    def sac(s, parcalar, adet, r=None, boy=(80, 100), min_ara=.75, x=50, y=50, golge=.5, renk=None, yuks=7, halka=0, oy=1.0, saydam=1.0, aci=(0, 360)):
        """Parçaları daire içine rastgele ama üst üste yığmadan saçar."""
        r = r or s.ic * .9
        yer = []
        for _ in range(adet * 60):
            if len(yer) >= adet:
                break
            q, t = r * math.sqrt(s.rs.uniform(halka ** 2, 1)), s.rs.uniform(0, 2 * math.pi)
            px, py = q * math.cos(t), q * math.sin(t) * oy
            b = s.rs.uniform(*boy)
            if all(math.hypot(px - a, py - c) > min_ara * (b + e) / 2 for a, c, e in yer):
                yer.append((px, py, b))
        for px, py, b in yer:
            p = parcalar[int(s.rs.integers(len(parcalar)))]
            s.koy(p, x + px * 100 / W, y + py * 100 / W, b, s.rs.uniform(*aci), golge, renk, bool(s.rs.integers(2)), yuks, saydam)
        return s

    def sosla(s, renk, oran=.45, saydam=.55, r=None, x=50, y=50, tane=34):
        """Sos parçaların üstüne yer yer bulaşır: gürültü maskesiyle yarı saydam, parlak renk katı."""
        r = r or s.ic * .92
        g = cv2.GaussianBlur(s.rs.normal(0, 1, (W, W)).astype(np.float32), (0, 0), tane) * tane
        g += .5 * cv2.GaussianBlur(s.rs.normal(0, 1, (W, W)).astype(np.float32), (0, 0), tane / 3) * tane / 3
        e = np.quantile(g, 1 - oran)
        m = np.clip((g - e) / (g.std() * .35), 0, 1)
        yy, xx = np.mgrid[0:W, 0:W]
        d = np.hypot(xx - x * W / 100, yy - y * W / 100)
        m *= np.clip((r - d) / 40, 0, 1)
        c = _isik(m * 7, .8, .22, renk, 26)
        im = Image.fromarray(np.dstack([np.clip(c, 0, 1) * 255, m * 255 * saydam]).astype(np.uint8))
        s.im.alpha_composite(im)
        return s

    def cizgi(s, renk, n=5, kal=9, r=None, x=50, y=50, saydam=.95):
        """Üstten gezdirilen sos (yoğurt, tahin, bal)."""
        r = r or s.ic * .7
        k = Image.new('L', (W, W), 0)
        d = ImageDraw.Draw(k)
        cx, cy = x * W / 100, y * W / 100
        nok = []
        for i in range(n * 40 + 1):
            t = i / (n * 40)
            px = -r + 2 * r * t
            genis = math.sqrt(max(0, 1 - (px / r) ** 2)) * r * .92
            nok.append((cx + px + 5 * math.sin(i * .3), cy + genis * math.sin(t * n * 2 * math.pi)))
        for i, q in enumerate(nok):
            b = kal * (.75 + .35 * math.sin(i * .21) ** 2)
            d.ellipse([q[0] - b, q[1] - b, q[0] + b, q[1] + b], fill=255)
        for a, b in zip(nok, nok[1:]):
            d.line([a, b], fill=255, width=int(kal * 1.6))
        k = k.filter(ImageFilter.GaussianBlur(2))
        z = np.asarray(k.filter(ImageFilter.GaussianBlur(4))).astype(np.float32) / 255 * 10
        c = _isik(z, .7, .25, renk, 30)
        im = Image.fromarray(np.dstack([np.clip(c, 0, 1) * 255, np.asarray(k) * saydam]).astype(np.uint8))
        return s.koy(im, 50, 50, golge=.4, yuks=5)

    def benekle(s, renkler, adet, r=None, boy=(3, 8), x=50, y=50, uzun=1.6):
        """Baharat, dereotu, kıyılmış maydanoz: küçük düzensiz pullar."""
        r = r or s.ic * .85
        k = Image.new('RGBA', (W, W), (0, 0, 0, 0))
        d = ImageDraw.Draw(k)
        for _ in range(adet):
            q, t = r * math.sqrt(s.rs.uniform()), s.rs.uniform(0, 6.28)
            cx, cy = x * W / 100 + q * math.cos(t), y * W / 100 + q * math.sin(t)
            b = s.rs.uniform(*boy)
            f = s.rs.uniform(0, 6.28)
            nk = [(cx + b * (uzun if i % 2 else .7) * s.rs.uniform(.6, 1) * math.cos(f + i * 1.26), cy + b * s.rs.uniform(.6, 1) * math.sin(f + i * 1.26)) for i in range(5)]
            c = renkler[int(s.rs.integers(len(renkler)))]
            e = s.rs.uniform(.8, 1.15)
            d.polygon(nk, fill=tuple(int(min(255, v * e)) for v in c) + (245,))
        return s.koy(k.filter(ImageFilter.GaussianBlur(.7)), 50, 50, golge=.35, yuks=2)


exec(compile(open(os.path.join(KOK, 'tools', 'tarif-tabak-yemekler.py'), encoding='utf8').read(), 'tarif-tabak-yemekler.py', 'exec'))


# ---------- yazım ----------
def yaz(im, yol, azami):
    for q in (84, 76, 68, 58, 48, 38, 30, 24):
        im.save(yol, 'WEBP', quality=q, alpha_quality=95 if q > 50 else 75, method=4)
        if os.path.getsize(yol) <= azami:
            return
    raise RuntimeError(yol + ' büyük')


def uret(k):
    KULLANILAN.clear()
    for f in (parca, yuvar, temizle):  # önbellek kaynak listesini eksiltmesin
        getattr(f, 'cache_clear', int)()
    im = YEMEKLER[k]()
    im = im.im if isinstance(im, Yemek) else im
    t = golgeli(im)
    b = t.resize((800, 800), Image.LANCZOS)
    os.makedirs(os.path.join(CIKTI, 'k'), exist_ok=True)
    yaz(b, os.path.join(CIKTI, k + '.webp'), 90 * 1024)
    yaz(t.resize((340, 340), Image.LANCZOS), os.path.join(CIKTI, 'k', k + '.webp'), 25 * 1024)
    return k, sorted(KULLANILAN)


def golgeli(im):
    """Uygulamadaki tabak fotoğraflarıyla aynı yumuşak gölge."""
    t = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    g = im.getchannel('A').filter(ImageFilter.GaussianBlur(20)).point(lambda v: int(v * .30))
    t.paste(Image.new('RGBA', (W, W), (0, 0, 0, 255)), (8, 16), g)
    t.alpha_composite(im)
    return t


if __name__ == '__main__':
    sec = [k for k in (sys.argv[1:] or YEMEKLER) if k in YEMEKLER]
    with Pool(min(4, os.cpu_count() or 1)) as h:
        yeni = dict(h.imap_unordered(uret, sec))
    yol = os.path.join(KOK, 'tools', 'tarif-tabak-kaynak.json')
    eski = json.load(open(yol, encoding='utf8')) if os.path.exists(yol) else {}
    d = {k: yeni.get(k, eski.get(k)) for k in YEMEKLER}
    with open(yol, 'w', encoding='utf8') as f:
        f.write('{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in d.items()) + '\n}\n')
    print(len(sec), 'tabak')
