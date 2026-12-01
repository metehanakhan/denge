"""1. adım: 16 varyantın geometrisi → tools/manken/cikti/ (mesh .obj + kesit/işaret JSON).
Ardından render.py (Blender) ve paketle.py çalışır. Hepsi için: python tools/manken/yap.py

Çıktı: cikti/geo.json
  varyantlar[]: id, cins, bki, hacim_bki, kg, obj, gozler, bolge{ad: cevre, elips{merkez,e1,e2,a,b}, yol, isaret}
  yakin{cins: {bolge: {dogru: {...}, yanlis: {tur, yol, obj?}, yanlis2?: {...}}}}  (BKİ 29 varyantı üzerinde)
"""
import json
import os
import sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geometri as G  # noqa: E402

CIKTI = os.path.join(G.KOK, 'cikti')
YAKIN_BKI = G.HEDEF_BKI[6]  # BKİ 28,8: 16 seviyenin ortası
YAKIN_BOLGELER = G.BOLGE_SIRA  # 11 bölgenin hepsi


def elips(k):
    """Kesit zarfına düzlemde elips: merkez, eksenler (3B birim vektör), yarıçaplar (zarfın uzanımı)."""
    yol, m, u, w = k['yol'], k['merkez'], k['u'], k['w']
    p = np.c_[(yol - m) @ u, (yol - m) @ w]
    c = np.cov(p.T)
    deg, vek = np.linalg.eigh(c)
    eks = [vek[:, 1], vek[:, 0]]  # büyük, küçük
    sonuc = {}
    merkez2 = np.zeros(2)
    yar = []
    for e in eks:
        pr = p @ e
        merkez2 += e * (pr.max() + pr.min()) / 2
        yar.append((pr.max() - pr.min()) / 2)
    e1 = eks[0][0] * u + eks[0][1] * w
    e2 = eks[1][0] * u + eks[1][1] * w
    sonuc['merkez'] = (m + merkez2[0] * u + merkez2[1] * w).tolist()
    sonuc['e1'], sonuc['e2'] = e1.tolist(), e2.tolist()
    sonuc['a'], sonuc['b'] = float(yar[0]), float(yar[1])
    return sonuc


def yol_duzenle(k, adim=0.5):
    """Zarf yolunu ~0,5 cm aralıkla yeniden örnekler (mezura şeridi için)."""
    p = np.vstack([k['yol'], k['yol'][:1]])
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    t = np.arange(0, s[-1], adim)
    q = np.c_[[np.interp(t, s, p[:, i]) for i in range(3)]].T
    # Kapalı yolda hafif yumuşatma (≈2,5 cm pencere): deforme yüzeyde şerit kırışmasın
    pen = 5
    ek = np.vstack([q[-pen:], q, q[:pen]])
    y = np.array([ek[i:i + 2 * pen + 1].mean(axis=0) for i in range(len(q))])
    # Yumuşatma köşelerde yolu içeri çeker; her nokta en az zarfın kendi yarıçapına geri itilir (şerit gövdeye gömülmesin)
    c = q.mean(axis=0)
    rq, ry = np.linalg.norm(q - c, axis=1), np.linalg.norm(y - c, axis=1)
    return c + (y - c) * np.maximum(1.0, rq / np.maximum(ry, 1e-9))[:, None]


def kesit_json(k):
    return {'cevre': round(k['cevre'], 2), 'elips': elips(k), 'normal': k['normal'].tolist(),
            'merkez': k['merkez'].tolist(), 'yol': np.round(yol_duzenle(k), 3).tolist(),
            'isaret': [[ad, np.round(p, 3).tolist()] for ad, p in k['isaret']]}


def yanlis(govde, x, bolge):
    """'Yanlış' ölçümler [(tur, kesit, köşeler|None), ...]: eğik şerit ya da yanlış yükseklik.
    Bel (V2): 1. belirgin eğik şerit (önde aşağı, arkada yukarı), 2. içe çekilmiş karın / tutulan nefes."""
    v, r, c = x['v'], x['bolge'], x['cins']
    k = r[bolge]
    m, n = k['merkez'], k['normal']

    def egik(derece, eksen=np.array([1.0, 0.0, 0.0])):
        a = np.radians(derece)
        # Rodrigues: normali eksen etrafında döndür (önü aşağı, arkası yukarı)
        nn = n * np.cos(a) + np.cross(eksen, n) * np.sin(a) + eksen * (eksen @ n) * (1 - np.cos(a))
        return G.kesit(govde, v, m, nn, yakin_nokta=m)

    def kaydir(cm):
        return G.kesit(govde, v, m + n * cm, n, yakin_nokta=m + n * cm)

    def karin_icerde():
        # Karın içe çekilmiş: göbek çevresinde ön duvar ~3 cm geri itilir, şerit o hâliyle sıkı sarılır
        v2 = v.copy()
        y0 = k['merkez'][1]
        p = v2[govde.govde_kose]
        on = np.clip((p[:, 2] - m[2]) / 12.0, 0, 1)
        yan = np.exp(-((p[:, 1] - y0 + 3) / 9.0) ** 2) * np.exp(-(p[:, 0] / 18.0) ** 2)
        p[:, 2] -= 5.0 * on * yan
        v2[govde.govde_kose] = p
        k2 = G.kesit(govde, v2, m, n, yakin_nokta=m)
        k2['isaret'] = k['isaret']
        return 'karin_icerde', k2, v2
    if bolge == 'bel':
        k2 = egik(22)
        k2['isaret'] = k['isaret']
        return [('egik', k2, None), karin_icerde()]
    tur, k2 = {
        'boyun': ('egik', lambda: egik(16)),
        'gogus': ('egik', lambda: egik(-13)),
        'karin': ('egik', lambda: egik(14)),
        'kalca': ('cok_yukarida', lambda: kaydir(9.0)),
        'omuz': ('egik', lambda: egik(12)),
        'onkol': ('cok_asagida', lambda: kaydir(7.0)),
        'bilek': ('cok_yukarida', lambda: kaydir(-5.0)),
        'kol': ('egik', lambda: egik(20, np.array([0.0, 0.0, 1.0]))),
        'uyluk': ('cok_asagida', lambda: kaydir(11.0)),  # uzuv normali aşağı (kalça→diz) bakar
        'baldir': ('cok_yukarida', lambda: kaydir(-8.0)),
    }[bolge]
    k2 = k2()
    k2['isaret'] = k['isaret']
    return [(tur, k2, None)]


def main():
    os.makedirs(CIKTI, exist_ok=True)
    govde = G.Govde()
    kayit = []
    varyantlar, yakin = [], {}
    for cins in ('e', 'k'):
        onceki = None
        for bki in G.HEDEF_BKI:
            x = G.varyant(govde, cins, bki, kayit=lambda s: (print(s), kayit.append(s)), baslangic=onceki)
            onceki = x['olcu']
            vid = f'{cins}{G.HEDEF_BKI.index(bki):02d}'
            G.obj_yaz(govde, x['v'], os.path.join(CIKTI, vid + '.obj'))
            varyantlar.append({
                'id': vid, 'cins': cins, 'bki': bki, 'hacim_bki': round(x['hacim_bki'], 2), 'kg': round(x['kg'], 1),
                'kilo': round(x['kilo'], 3), 'olcu': {k: round(w, 3) for k, w in x['olcu'].items()}, 'karin': round(x['karin'], 3),
                'boy': G.BOY[cins], 'obj': vid + '.obj', 'pivot_z': round(float(govde.eklem(x['v'], 'joint-pelvis')[2]), 3), 'giysi': G.giysi_sinirlari(govde, x['v'], cins, x['bolge']),
                'gozler': [[c.tolist(), r] for c, r in G.goz_kureleri(govde, x['v'])],
                'bolge': {b: kesit_json(x['bolge'][b]) for b in G.BOLGE_SIRA},
                'referans': {b: round(G.referans(cins, b, bki), 1) for b in G.BOLGE_SIRA},
            })
            if bki == YAKIN_BKI:
                yakin[cins] = {}
                for b in YAKIN_BOLGELER:
                    yakin[cins][b] = {'varyant': vid, 'dogru': kesit_json(x['bolge'][b])}
                    for n, (tur, k2, v2) in enumerate(yanlis(govde, x, b)):
                        hal = 'yanlis' if n == 0 else f'yanlis{n + 1}'
                        y = {'tur': tur, **kesit_json(k2)}
                        if v2 is not None:
                            y['obj'] = f'{vid}-{b}-{hal}.obj'
                            G.obj_yaz(govde, v2, os.path.join(CIKTI, y['obj']))
                        yakin[cins][b][hal] = y
    with open(os.path.join(CIKTI, 'geo.json'), 'w', encoding='utf-8') as f:
        json.dump({'varyantlar': varyantlar, 'yakin': yakin, 'kayit': kayit}, f, ensure_ascii=False)
    print('yazıldı:', os.path.join(CIKTI, 'geo.json'))


if __name__ == '__main__':
    main()
