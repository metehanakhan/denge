"""MakeHuman CC0 varlıklarını tools/manken/kaynak/ altına indirir (depoya girmez, .gitignore).

Kaynak: https://github.com/makehumancommunity/makehuman (varlıklar CC0 1.0, LICENSE.md bölüm C).
Kullanım: python tools/manken/indir.py
"""
import os
import urllib.request

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kaynak')
TABAN = 'https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data'


def dosyalar():
    yield 'base.obj', f'{TABAN}/3dobjs/base.obj'
    yield 'LICENSE.md', 'https://raw.githubusercontent.com/makehumancommunity/makehuman/master/LICENSE.md'
    for g in ('male', 'female'):
        for e in ('caucasian', 'african', 'asian'):
            yield f'{e}-{g}-young.target', f'{TABAN}/targets/macrodetails/{e}-{g}-young.target'
        for w in ('min', 'max'):
            ad = f'universal-{g}-young-averagemuscle-{w}weight.target'
            yield ad, f'{TABAN}/targets/macrodetails/{ad}'
    # Çevre ayarı (measure) ve karın çıkıntısı hedefleri: varyantları başvuru çevrelerine oturtmak için
    for b in ('neck', 'bust', 'waist', 'hips', 'upperarm', 'thigh', 'calf', 'wrist'):
        for y in ('incr', 'decr'):
            yield f'measure-{b}-circ-{y}.target', f'{TABAN}/targets/measure/measure-{b}-circ-{y}.target'
    yield 'stomach-pregnant-incr.target', f'{TABAN}/targets/stomach/stomach-pregnant-incr.target'


def main():
    os.makedirs(KOK, exist_ok=True)
    for ad, url in dosyalar():
        hedef = os.path.join(KOK, ad)
        if os.path.exists(hedef) and os.path.getsize(hedef) > 0:
            continue
        print('indiriliyor', ad)
        urllib.request.urlretrieve(url, hedef)
    print('tamam:', KOK)


if __name__ == '__main__':
    main()
