"""Ölçüler sekmesinin çevrilen modeli: python3 tools/giyim/doner.py e07 [--ornek 24] [--kare 0,3] [--cikti KLASÖR] [--halka]
16 vücut seviyesi × kadın, erkek; 12 açı tek şeritte (img/manken/<id>.webp, js/manken.js). Çıktı: <cikti>/<id>/NN.png ve <id>.json
(kamera, ölçü halkalarının elipsleri; cm, MakeHuman eksenleri). --paketle: kareler → şerit, json'lar → img/manken/manken.json."""
import glob
import json
import math
import os
import sys

KOK = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, KOK)
CIKTI = os.path.join(KOK, 'cikti', 'doner')
HEDEF = os.path.join(KOK, '..', '..', 'img', 'manken')
EN, BOY, YUKSEKLIK = 480, 768, 6.0
BOLGELER = ('boyun', 'omuz', 'gogus', 'kol', 'onkol', 'bilek', 'bel', 'karin', 'kalca', 'uyluk', 'baldir')


def elips(KP):
    """Mezura yolu → [merkez, a·e1, b·e2] (cm; x, y yukarı, z öne)."""
    import numpy as np
    P = np.array([[p.x * 100, p.z * 100, -p.y * 100] for p in KP])
    m = P.mean(axis=0)
    _u, _s, vt = np.linalg.svd(P - m)
    c, e = m.copy(), []
    for a in vt[:2]:
        d = (P - m) @ a
        c += a * (d.max() + d.min()) / 2
        e.append(a * (d.max() - d.min()) / 2)
    return [round(float(q), 2) for q in (*c, *e[0], *e[1])]


def yap(ad, ornek=24, secili=None, cikti=CIKTI):
    import bpy
    from mathutils import Vector as V
    import giysi as G
    import manken as M
    import rehber as R
    import spor as S
    cins, seviye = ad[0], int(ad[1:])
    G.sahne(ornek, EN, BOY)
    s = bpy.context.scene
    s.render.use_persistent_data = True
    s.cycles.max_bounces = 3
    S.isik()
    b = M.kur(cins, seviye)
    gv = S.kisi(b)
    # Halkalar: ölçü rehberiyle aynı yerler; giysi giyilmeden, tenin üstünden
    H = b['H'] / 100
    G.carpan(gv)
    el, cevre = {}, {}
    bos = G.duz('bos', '#FFFFFF')
    for bolge in BOLGELER:
        A = R.BOLGE[bolge]
        x = R.yer(G, b, gv, bolge)
        hedef = R.uzuv_ag(gv, A['uzuv']) if 'uzuv' in A else bpy.data.objects['kolsuz'] if bolge in ('gogus', 'bel', 'karin', 'kalca') else gv
        o, KP, _n = G.mezura_halka([hedef], x['z'], .002, bos, egim=x['egim'], pay=.001, eks=x['eksen'], yari=A.get('r', .6))
        el[bolge] = elips(KP)
        cevre[bolge] = round(sum((KP[(i + 1) % len(KP)] - KP[i]).length for i in range(len(KP))) * 100, 1)
        for q in [o] + ([hedef] if 'uzuv' in A else []):
            bpy.data.objects.remove(q, do_unlink=True)
    # Uygulama görüntünün solundaki kolu ve bacağı işaretler (manken.js SOL_SUTUN): modelin sağı, x eksi. Gövde bakışımlı
    for bo in ('kol', 'onkol', 'bilek', 'uyluk', 'baldir'):
        if el[bo][0] > 0:
            el[bo] = [-v if i % 3 == 0 else v for i, v in enumerate(el[bo])]
    if secili != []:
        S.sac(b, gv)
        S.giydir(b, gv)
    olcek = H * 1.10
    tabla, eks = S.tabla(b)
    kam = {'merkez': [0, round(eks, 4), round(H * .505, 4)], 'olcek': round(olcek, 5), 'en': EN, 'boy': BOY, 'yukseklik': YUKSEKLIK, 'acilar': [-30 * k for k in range(12)]}
    G.kamera((0, eks, H * .505), olcek, 0, YUKSEKLIK)
    d = os.path.join(cikti, ad)
    os.makedirs(d, exist_ok=True)
    kontrol = {}
    if ad == 'e00':  # tests/manken.test.mjs: uygulamanın izdüşümü bu kamerayla aynı mı
        from bpy_extras.object_utils import world_to_camera_view as W
        for k in (0, 2, 7):
            tabla.rotation_euler = (0, 0, math.radians(30 * k))
            bpy.context.view_layer.update()
            iz = lambda q: (lambda p: (p.x, 1 - p.y))(W(s, s.camera, tabla.matrix_world @ (V((q[0] / 100, -q[2] / 100, q[1] / 100)) - V((0, eks, 0)))))
            kontrol[k] = {}
            for bo in ('bel', 'kol', 'uyluk'):
                e = el[bo]
                c, x1, x2 = iz(e[:3]), iz([e[i] + e[3 + i] for i in range(3)]), iz([e[i] + e[6 + i] for i in range(3)])
                kontrol[k][bo] = [round(v, 5) for v in (*c, x1[0] - c[0], x1[1] - c[1], x2[0] - c[0], x2[1] - c[1])]
    json.dump({'id': ad, 'kamera': kam, 'elips': el, 'cevre': cevre, **({'kontrol': kontrol} if kontrol else {})}, open(os.path.join(cikti, ad + '.json'), 'w'))
    for k in range(12) if secili is None else secili:
        tabla.rotation_euler = (0, 0, math.radians(30 * k))
        G.cek(os.path.join(d, f'{k:02d}.png'))


def serit(ad, cikti=CIKTI, hedef=HEDEF):
    from PIL import Image
    K = [Image.open(os.path.join(cikti, ad, f'{k:02d}.png')).convert('RGBA') for k in range(12)]
    w, h = K[0].size
    s = Image.new('RGBA', (w * 12, h), (0, 0, 0, 0))
    for k, im in enumerate(K):
        s.paste(im, (k * w, 0))
    os.makedirs(hedef, exist_ok=True)
    y = os.path.join(hedef, ad + '.webp')
    s.save(y, 'WEBP', quality=80, method=6, alpha_quality=85)
    print(ad, os.path.getsize(y) // 1024, 'KB')


def hizala(d):
    """Aynı elipsi (A, B) ve (−A, B), (B, A)… çizer; varyantlar arasında yön değişirse ara kiloda eksenler birbirini götürüp halka
    büzülür. Her varyantın eksenleri bir öncekine en yakın yöne çevrilir."""
    for c in d['varyantlar'].values():
        for b in c[0]['elips']:
            once = None
            for v in c:
                e = v['elips'][b]; A, B = e[3:6], e[6:9]
                ad = [([i * q for q in x], [j * q for q in y]) for x, y in ((A, B), (B, A)) for i in (1, -1) for j in (1, -1)]
                olc = (lambda t: -t[0][0] - t[1][2]) if once is None else (lambda t: sum((p - q) ** 2 for p, q in zip(t[0] + t[1], once[0] + once[1])))
                once = min(ad, key=olc); v['elips'][b] = [q + 0.0 for q in e[:3] + once[0] + once[1]]


def veri(cikti=CIKTI, hedef=HEDEF):
    """manken.json: kamera ve elipsler yeni modelden; seviye çevreleri (tahmin eğrisi) eskisi gibi kalır."""
    y = os.path.join(hedef, 'manken.json')
    v = json.load(open(y, encoding='utf-8'))
    for p in sorted(glob.glob(os.path.join(cikti, '[ek][0-9][0-9].json'))):
        d = json.load(open(p))
        c = d['id'][0]
        if d.get('kontrol'):
            v['kontrol'] = d['kontrol']
        v['kamera'][c] = d['kamera']
        next(q for q in v['varyantlar'][c] if q['id'] == d['id'])['elips'] = d['elips']
    hizala(v)
    json.dump(v, open(y, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    a = sys.argv[1:]

    def al(k, v):
        if k in a:
            i = a.index(k)
            v = a[i + 1]
            del a[i:i + 2]
        return v
    halka = '--halka' in a  # yalnız ölçü halkaları yeniden hesaplanır (kareler yerinde kalır)
    a = [q for q in a if q != '--halka']
    ornek, kare, cikti = int(al('--ornek', 24)), al('--kare', ''), al('--cikti', CIKTI)
    if a and a[0] == '--veri':
        veri(cikti)
        sys.exit()
    for ad in a:
        yap(ad, ornek, [] if halka else [int(q) for q in kare.split(',')] if kare else None, cikti)
        if not kare and not halka:
            serit(ad, cikti, os.path.join(cikti, 'serit'))
        print('BITTI', ad, flush=True)
