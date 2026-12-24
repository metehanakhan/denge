"""Giyinik manken: tools/manken gövdesini (MakeHuman CC0) istenen seviye ve şekilde kurar, kollarını indirir.

Saf numpy. Önce: python3 tools/manken/indir.py; python3 tools/manken/uret.py (cikti/geo.json) ve hareket_rig.indir_rig().
Birim cm, eksenler MakeHuman'daki gibi (y yukarı, z öne, +x mankenin solu).
"""
import json
import os
import sys

import numpy as np

KOK = os.path.dirname(os.path.abspath(__file__))
MANKEN = os.path.join(KOK, '..', 'manken')
sys.path.insert(0, MANKEN)
import geometri as G  # noqa: E402

_g = None
_rig = None


def govde():
    global _g
    if _g is None:
        _g = G.Govde()
    return _g


def rig():
    global _rig
    if _rig is None:
        y = os.path.join(MANKEN, 'kaynak', 'rig')
        s = json.load(open(os.path.join(y, 'default.mhskel'), encoding='utf-8'))
        w = json.load(open(os.path.join(y, 'default_weights.mhw'), encoding='utf-8'))['weights']
        n = len(govde().v0)
        W = {}
        for ad, l in w.items():
            a = np.zeros(n)
            for i, x in l:
                a[i] = x
            W[ad] = a
        _rig = (s, W)
    return _rig


def donus(eksen, derece):
    a = np.radians(derece)
    x, y, z = np.asarray(eksen, float) / np.linalg.norm(eksen)
    c, s = np.cos(a), np.sin(a)
    C = 1 - c
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s],
                     [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
                     [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])


def pozla(v, acilar):
    """acilar: {kemik: [(eksen, derece), ...]} dünya eksenlerinde, kemiğin başı etrafında; çocuklara aktarılır."""
    s, W = rig()
    eklem = {ad: v[np.array(k)].mean(axis=0) for ad, k in s['joints'].items()}
    M = {}

    def matris(ad):
        if ad in M:
            return M[ad]
        b = s['bones'][ad]
        ust = matris(b['parent']) if b['parent'] else np.eye(4)
        R = np.eye(3)
        for e, d in acilar.get(ad, []):
            R = donus(e, d) @ R
        h = eklem[b['head']]
        T = np.eye(4)
        T[:3, :3] = R
        T[:3, 3] = h - R @ h
        M[ad] = ust @ T
        return M[ad]
    v4 = np.c_[v, np.ones(len(v))]
    top = np.zeros(len(v))
    y = np.zeros_like(v)
    for ad in s['bones']:
        w = W.get(ad)
        if w is None:
            continue
        y += w[:, None] * (v4 @ matris(ad).T)[:, :3]
        top += w
    bos = top < 1e-6
    y[~bos] /= top[~bos][:, None]
    y[bos] = v[bos]
    yeni = {ad: (matris_uygula(M, s, ad, e)) for ad, e in eklem.items()}
    return y, yeni


def matris_uygula(M, s, eklem_ad, p):
    """Eklemin yeni yeri: onu baş olarak kullanan kemiğin üstünün dönüşümü (yoksa ucu olduğu kemik)."""
    for ad, b in s['bones'].items():
        if b['tail'] == eklem_ad and ad in M:
            return (M[ad] @ np.r_[p, 1])[:3]
    for ad, b in s['bones'].items():
        if b['head'] == eklem_ad and ad in M:
            return (M[ad] @ np.r_[p, 1])[:3]
    return p


# Kadın mankeni: MakeHuman'ın kendi (CC0) hedefleriyle ince boyun, dar omuz, oval yüz, göğüs ve bel hattı.
# Ölçülen çevreler (göğüs, bel, kalça) seviyeden gelir; bunlar oranı ve hattı verir.
KADIN_EK = {
    'female-young-averagemuscle-averageweight-idealproportions': .85, 'measure-shoulder-dist-decr': .55, 'torso-vshape-decr': .25,
    'neck-scale-horiz-decr': .8, 'neck-scale-depth-decr': .6, 
    'torso-scale-horiz-decr': .35, 'hip-scale-horiz-incr': .25, 'head-fat-decr': .1, 'head-oval': .30, 'chin-width-decr': .5, 'head-scale-horiz-decr': .15,
    'female-young-averagemuscle-averageweight-maxcup-averagefirmness': .32, 'measure-underbust-circ-decr': .35, 'torso-muscle-pectoral-decr': .5,
}


# Yüz: yumuşak, sıcak bakışlı (gülümseme, daha açık göz, yumuşak çene). İki cins ortak, üstüne kendi farkı.
YUZ = {
    'l-eye-scale-incr': .95, 'r-eye-scale-incr': .95, 'l-eye-height2-incr': .38, 'r-eye-height2-incr': .38, 'l-eye-corner2-up': .3, 'r-eye-corner2-up': .3,
    'mouth-angles-up': .75, 'mouth-scale-horiz-incr': .25, 'nose-scale-horiz-decr': .35, 'nose-hump-decr': .4, 'l-cheek-volume-incr': .35, 'r-cheek-volume-incr': .35,
    'chin-jaw-drop-decr': .35, 'eyebrows-trans-up': .3,
}
YUZ_K = {'mouth-upperlip-volume-incr': .45, 'mouth-lowerlip-volume-incr': .45, 'nose-width2-decr': .5, 'nose-width3-decr': .5, 'nose-scale-vert-decr': .2, 'chin-height-decr': .3, 'l-cheek-bones-decr': .2, 'r-cheek-bones-decr': .2}


def ekli_govde(g, cins, kilo, olcu, karin, seviye):
    if cins == 'k':
        ince = 1.05 - .045 * max(0, seviye - 3)  # dolgun gövdede bel hattı daha yumuşak
        olcu = dict(olcu, bel=olcu['bel'] - ince, boyun=min(olcu.get('boyun', 0), 0) - .4)
        karin *= .5
    v = g.sekil(cins, kilo, olcu, karin, ham=True)
    for l in (KADIN_EK if cins == 'k' else {}, YUZ, YUZ_K if cins == 'k' else {}):
        for ad, a in l.items():
            g._ekle(v, f'ek/{ad}.target', a * (.6 if cins == 'e' and '-eye-' in ad else 1))
    zemin = v[g.eklem_kose['joint-ground']].mean(axis=0)[1]
    tepe = v[g.govde_kose, 1].max()
    v[:, 1] -= zemin
    return v * (G.BOY[cins] / (tepe - zemin))


def kur(cins, seviye, karin=0.0, gogus=0.0, kalca=0.0, kol=24.0, bacak=4.0, dirsek=6.0, geri=0.0, onkol=16.0, avuc=0.0, parmak=1.0, basparmak=34.0, elpay=2.7, bas=0.0, acil=None, egim=4.0):
    """seviye: 0..15 (BKİ 20..42). karin, gogus, kalca: şekil kaydırması (-1, 0, 1). Döner: sözlük (v, W, eklem, bilgi)."""
    geo = json.load(open(os.path.join(MANKEN, 'cikti', 'geo.json'), encoding='utf-8'))
    x = next(q for q in geo['varyantlar'] if q['id'] == f'{cins}{seviye:02d}')
    olcu = dict(x['olcu'])
    ek_karin = x['karin']
    if karin:
        olcu['bel'] = olcu['bel'] + (0.95 if karin > 0 else 1.15) * karin
        ek_karin = max(0.0, ek_karin + (0.52 if karin > 0 else 0.22) * karin)
    if gogus:
        olcu['gogus'] = olcu['gogus'] + 1.15 * gogus
    if kalca:
        kk = 1 - .05 * max(0, seviye - 3)
        olcu['kalca'] = olcu['kalca'] + .85 * kalca * kk
        olcu['uyluk'] = olcu['uyluk'] + 0.45 * kalca * kk
    g = govde()
    v = ekli_govde(g, cins, x['kilo'], olcu, ek_karin, seviye)
    if karin < 0:  # düz karın: ön karın duvarı hafifçe içeri
        p = v[g.govde_kose]
        pel = g.eklem(v, 'joint-pelvis')
        on = np.clip((p[:, 2] - pel[2]) / 10.0, 0, 1)
        yan = np.exp(-((p[:, 1] - (pel[1] + 13)) / 9.0) ** 2) * np.exp(-(p[:, 0] / 14.0) ** 2)
        p[:, 2] += 2.2 * karin * on * yan
        v[g.govde_kose] = p
    sk, WW = rig()
    kw = sum(WW[k] for k in WW if k.split('.')[0] in ('upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist', 'shoulder01') or 'finger' in k or 'metacarpal' in k)
    govdede = np.zeros(len(v), bool)
    govdede[g.govde_kose] = True
    govdede &= kw < .05
    bilek = 0.0
    J = {ad: v[np.array(k)].mean(axis=0) for ad, k in sk['joints'].items()}
    uc = lambda ad: (J[sk['bones'][ad]['head']], J[sk['bones'][ad]['tail']])
    for _tur in range(9):  # el kalçanın hemen yanında, parmaklar aşağı bakacak biçimde kol açısı bulunur
        aci = {}
        for t, y in (('L', 1), ('R', -1)):
            aci[f'clavicle.{t}'] = [((0, 0, 1), -y * 5)]
            aci[f'upperarm01.{t}'] = [((0, 0, 1), -y * kol)] + ([((1, 0, 0), geri)] if geri else [])
            # Ön kol aşağı sarkar, avuç uyluğa döner, parmaklar gevşek kıvrık
            p, q = uc(f'lowerarm02.{t}')
            aci[f'lowerarm01.{t}'] = [((1, 0, 0), dirsek), ((0, 0, 1), -y * onkol)]
            aci[f'lowerarm02.{t}'] = [(q - p, y * avuc)]
            aci[f'wrist.{t}'] = [((0, 0, 1), y * bilek)]
            f2, f5 = uc(f'finger2-1.{t}'), uc(f'finger5-1.{t}')
            yan = f5[0] - f2[0]
            for i, k in ((2, .7), (3, .9), (4, 1.05), (5, 1.2)):
                for j, d in ((1, 16), (2, 24), (3, 14)):
                    aci[f'finger{i}-{j}.{t}'] = [(yan, -y * d * k * parmak)]
                aci[f'finger{i}-1.{t}'].append((np.cross(yan, f2[1] - f2[0]), y * (i - 3.4) * (-5 * parmak if acil is None else acil)))
            # Başparmak ele yaklaşır, parmaklarla aynı yöne iner
            b0, b1 = uc(f'finger1-1.{t}')
            bn = np.cross(b1 - b0, f2[1] - f2[0])
            aci[f'finger1-1.{t}'] = [(bn, basparmak)]
            aci[f'finger1-2.{t}'] = [(bn, basparmak * .35)]
            aci[f'upperleg01.{t}'] = [((0, 0, 1), -y * bacak)]
            aci[f'foot.{t}'] = [((0, 0, 1), y * bacak)]
        if bas:  # çene hafif yukarıda (derece): boynun önü görünür
            aci['neck03'] = [((1, 0, 0), -bas * .4)]
            aci['head'] = [((1, 0, 0), -bas * .6)]
        v2, eklem = pozla(v, aci)
        if geri:
            break
        o0, o1 = eklem[sk['bones']['wrist.L']['head']], eklem[sk['bones']['finger3-3.L']['tail']]
        q = v2[govdede & (v2[:, 1] > o1[1] - 2) & (v2[:, 1] < o0[1] + 6)]
        fark = (o0[0] + o1[0]) / 2 - (q[:, 0].max() + elpay)
        yatik = np.degrees(np.arctan2(o1[0] - o0[0], o0[1] - o1[1]))
        if abs(fark) < .5 and abs(yatik + egim) < 2:
            break
        bilek = float(np.clip(bilek - .8 * (yatik + egim), -25, 25))
        d = fark * 1.6
        onkol += d
        if onkol < 2:
            kol, onkol = kol + (onkol - 2) * .55, 2.0
        if onkol > 18:
            onkol = 18.0
    # Ayaklar yere: bacak dönüşü boyu değiştirir
    b = g.govde_kose
    v2[:, 1] -= v2[b, 1].min()
    s, W = rig()
    kolW = sum(W[k] for k in W if k.split('.')[0] in ('upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist') or 'finger' in k or 'metacarpal' in k)
    elW = sum(W[k] for k in W if k.split('.')[0] in ('wrist',) or 'finger' in k or 'metacarpal' in k)
    bacakW = sum(W[k] for k in W if k.split('.')[0] in ('upperleg01', 'upperleg02', 'lowerleg01', 'lowerleg02', 'foot') or 'toe' in k)
    H = G.BOY[cins]
    e2 = {a: v2[np.array(k)].mean(axis=0) for a, k in s['joints'].items()}
    kasik = G.kasik_y(g, v2, H)
    return {'v': v2, 'cins': cins, 'H': H, 'kol': kolW, 'el': elW, 'bacak': bacakW, 'eklem': e2, 'kasik': kasik,
            'bolge': x['bolge'], 'kose': g.govde_kose, 'yuz': g.govde_yuz, 'gozler': G.goz_kureleri(g, v2), 'iskelet': s, 'g': g,
            'kemik': {a: (e2[b['head']], e2[b['tail']]) for a, b in s['bones'].items()}}
