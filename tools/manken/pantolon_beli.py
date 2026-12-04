"""Z6-F2 pilot (docs/PLAN_BEDEN2.md §5): pantolon beli kesiti → cikti/geo.json yakin[cins]['pantolonBel'].

Pantolon beli, pantolonun ve kemerin oturduğu çevre: göbek deliğinin 3–5 cm altı, kalça kemiğinin üstü,
önde hafif aşağı eğik (ISO 8559-1 "hip-waist" ile aynı fikir; jean W numarasını belirler).
Yükseklik: karın kesitinin (göbek hizası) 4 cm altı. Eğim: düzlem normali yatay eksen (x) etrafında 8° (önü aşağı).
Kesit doğrudan yakın çekim varyantının OBJ'sinden alınır (BKİ 28,8; kadın ve erkek), uret.py yeniden koşmaz.

Çalıştır:  python tools/manken/pantolon_beli.py
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geometri as G  # noqa: E402
from uret import kesit_json  # noqa: E402

CIKTI = os.path.join(G.KOK, 'cikti')
ASAGI_CM = 4.0      # göbek hizasından aşağı
EGIM = 8.0          # derece, önü aşağı


class ObjGovde:
    """kesit() için yalnız üçgenler gerekir."""
    def __init__(self, yol):
        self.v, yuzler, _ = G.obj_oku(yol)
        u = []
        for f in yuzler:
            for k in range(1, len(f) - 1):
                u.append((f[0], f[k], f[k + 1]))
        self.ucgen = np.array(u)


def dondur(n, derece, eksen=np.array([1.0, 0.0, 0.0])):
    a = np.radians(derece)
    return n * np.cos(a) + np.cross(eksen, n) * np.sin(a) + eksen * (eksen @ n) * (1 - np.cos(a))


def main():
    yol = os.path.join(CIKTI, 'geo.json')
    geo = json.load(open(yol, encoding='utf-8'))
    for cins, bolgeler in geo['yakin'].items():
        vid = bolgeler['karin']['varyant']
        v = next(x for x in geo['varyantlar'] if x['id'] == vid)
        g = ObjGovde(os.path.join(CIKTI, v['obj']))
        karin = bolgeler['karin']['dogru']
        kalca = bolgeler['kalca']['dogru']
        y = karin['merkez'][1] - ASAGI_CM
        assert y > kalca['merkez'][1] + 2, f'{cins}: pantolon beli kalçanın üstünde olmalı ({y:.1f} / {kalca["merkez"][1]:.1f})'
        m = np.array([0.0, y, karin['merkez'][2]])
        n = dondur(np.array([0.0, 1.0, 0.0]), EGIM)
        k = G.kesit(g, g.v, m, n, yakin_nokta=m)
        k['isaret'] = []
        bolgeler['pantolonBel'] = {'varyant': vid, 'dogru': kesit_json(k)}
        on = k['yol'][np.argmax(k['yol'][:, 2])]
        arka = k['yol'][np.argmin(k['yol'][:, 2])]
        print(f'{cins}: pantolon beli {k["cevre"]:.1f} cm (karın {karin["cevre"]:.1f}, kalça {kalca["cevre"]:.1f}); '
              f'önü {on[1]:.1f}, arkası {arka[1]:.1f} cm yükseklikte')
    json.dump(geo, open(yol, 'w', encoding='utf-8'), ensure_ascii=False)


if __name__ == '__main__':
    main()
