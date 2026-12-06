"""Ö TUR 1: ev kuvvet programı görselleri için manken iskeleti (saf numpy; Blender gerektirmez).

MakeHuman CC0 varsayılan iskeleti (data/rigs/default.mhskel + default_weights.mhw, lisans CC0; indir: aşağıdaki
RIG_ADRES) varyant gövdesine oturtulur: eklem = iskelet dosyasındaki köşe listesinin ortalaması (yardımcı köşeler
dahil; bu yüzden gövde geometri.Govde ile baştan kurulur), ağırlıklar yalnız gövde köşelerine (obj sırası) çevrilir.

Çalıştır:  python tools/manken/hareket_rig.py [e09 k09 ...]
Girdi:     tools/manken/cikti/geo.json (uret.py), tools/manken/kaynak/rig/ (indir_rig())
Çıktı:     tools/manken/cikti/hareket/rig-<id>.json  {kemik: {bas, uc, ust}, agirlik: {kemik: [[i, w], ...]}} (cm, MakeHuman ekseni)
"""
import json
import os
import sys
import urllib.request

import numpy as np

KOK = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, KOK)
import geometri as G  # noqa: E402

RIG = os.path.join(KOK, 'kaynak', 'rig')
CIKTI = os.path.join(KOK, 'cikti', 'hareket')
RIG_ADRES = 'https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/rigs/'


def indir_rig():
    os.makedirs(RIG, exist_ok=True)
    for ad in ('default.mhskel', 'default_weights.mhw'):
        yol = os.path.join(RIG, ad)
        if not os.path.exists(yol):
            urllib.request.urlretrieve(RIG_ADRES + ad, yol)


def main():
    indir_rig()
    ids = sys.argv[1:] or ['e09', 'k09']
    os.makedirs(CIKTI, exist_ok=True)
    geo = json.load(open(os.path.join(KOK, 'cikti', 'geo.json'), encoding='utf-8'))
    iskelet = json.load(open(os.path.join(RIG, 'default.mhskel'), encoding='utf-8'))
    agirlik = json.load(open(os.path.join(RIG, 'default_weights.mhw'), encoding='utf-8'))['weights']
    govde = G.Govde()
    obj_sira = -np.ones(len(govde.v0), int)
    obj_sira[govde.govde_kose] = np.arange(len(govde.govde_kose))
    for vid in ids:
        x = next(v for v in geo['varyantlar'] if v['id'] == vid)
        v = govde.sekil(x['cins'], x['kilo'], x['olcu'], x['karin'])
        # Doğrulama: yeniden kurulan gövde varyant obj'siyle aynı olmalı
        obj = np.array([list(map(float, s.split()[1:4])) for s in open(os.path.join(KOK, 'cikti', x['obj']), encoding='utf-8') if s.startswith('v ')])
        fark = float(np.abs(v[govde.govde_kose] - obj).max())
        assert fark < 0.01, f'{vid}: gövde obj ile eşleşmiyor ({fark:.3f} cm)'
        eklem = {ad: v[np.array(k)].mean(axis=0) for ad, k in iskelet['joints'].items()}
        kemik = {ad: {'bas': eklem[b['head']].round(3).tolist(), 'uc': eklem[b['tail']].round(3).tolist(), 'ust': b['parent']}
                 for ad, b in iskelet['bones'].items()}
        ag = {}
        for ad, l in agirlik.items():
            y = [[int(obj_sira[i]), round(w, 4)] for i, w in l if obj_sira[i] >= 0 and w > 0.002]
            if y:
                ag[ad] = y
        yol = os.path.join(CIKTI, f'rig-{vid}.json')
        json.dump({'id': vid, 'cins': x['cins'], 'kemik': kemik, 'agirlik': ag, 'giysi': x['giysi'], 'gozler': x['gozler']},
                  open(yol, 'w', encoding='utf-8'))
        print(vid, len(kemik), 'kemik,', sum(len(a) for a in ag.values()), 'ağırlık →', yol)


if __name__ == '__main__':
    main()
