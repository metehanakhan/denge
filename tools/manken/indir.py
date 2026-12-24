"""MakeHuman CC0 varlıklarını tools/manken/kaynak/ altına indirir (depoya girmez, .gitignore).

Kaynak: https://github.com/makehumancommunity/makehuman (varlıklar CC0 1.0, LICENSE.md bölüm C).
Kullanım: python tools/manken/indir.py
"""
import os
import urllib.request

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kaynak')
TABAN = 'https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data'

EK_HEDEF = [
    'macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions',
    'measure/measure-shoulder-dist-decr',
    'torso/torso-vshape-decr',
    'neck/neck-scale-horiz-decr',
    'neck/neck-scale-depth-decr',
    'torso/torso-scale-horiz-decr',
    'hip/hip-scale-horiz-incr',
    'head/head-fat-decr',
    'head/head-oval',
    'chin/chin-width-decr',
    'head/head-scale-horiz-decr',
    'breast/female-young-averagemuscle-averageweight-maxcup-averagefirmness',
    'measure/measure-underbust-circ-decr',
    'torso/torso-muscle-pectoral-decr',
    'eyes/l-eye-scale-incr',
    'eyes/r-eye-scale-incr',
    'eyes/l-eye-height2-incr',
    'eyes/r-eye-height2-incr',
    'eyes/l-eye-corner2-up',
    'eyes/r-eye-corner2-up',
    'mouth/mouth-angles-up',
    'mouth/mouth-scale-horiz-incr',
    'nose/nose-scale-horiz-decr',
    'nose/nose-hump-decr',
    'cheek/l-cheek-volume-incr',
    'cheek/r-cheek-volume-incr',
    'chin/chin-jaw-drop-decr',
    'eyebrows/eyebrows-trans-up',
    'mouth/mouth-upperlip-volume-incr',
    'mouth/mouth-lowerlip-volume-incr',
    'nose/nose-width2-decr',
    'nose/nose-width3-decr',
    'nose/nose-scale-vert-decr',
    'chin/chin-height-decr',
    'cheek/l-cheek-bones-decr',
    'cheek/r-cheek-bones-decr',
]

# Bedenin kendisi (tools/giyim/beden.py): kas × kilo × oran karışımı, kas hatları, duruş ve yüz inceliği → kaynak/beden/
BEDEN_HEDEF = [f'macrodetails/{y}{g}-young-{k}muscle-{w}weight{s}' for y, s in (('universal-', ''), ('proportions/', '-idealproportions'))
               for g in ('male', 'female') for k in ('min', 'average', 'max') for w in ('min', 'average', 'max')] + [
    f'armslegs/{t}-{k}-muscle-incr' for t in 'lr' for k in ('upperarm', 'upperarm-shoulder', 'lowerarm', 'upperleg', 'lowerleg')] + [
    'torso/torso-muscle-pectoral-incr', 'torso/torso-muscle-dorsi-incr', 'torso/torso-vshape-incr', 'stomach/stomach-tone-incr', 'stomach/stomach-navel-in',
    'expression/units/caucasian/mouth-corner-puller', 'mouth/mouth-laugh-lines-in', 'eyes/l-eye-height2-decr', 'eyes/r-eye-height2-decr',
    'measure/measure-neck-height-incr', 'measure/measure-shoulder-dist-decr', 'buttocks/buttocks-volume-incr', 'neck/neck-scale-horiz-decr', 'head/head-fat-incr',
    'breast/female-young-averagemuscle-averageweight-maxcup-maxfirmness',
]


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
    # Giyinik mankenlerin oranı ve yüzü (tools/giyim/manken.py KADIN_EK, YUZ): boyun, omuz, yüz, göğüs
    for y in EK_HEDEF:
        yield f"ek/{y.split('/')[-1]}.target", f'{TABAN}/targets/{y}.target'
    for y in BEDEN_HEDEF:
        yield f"beden/{y.split('/')[-1]}.target", f'{TABAN}/targets/{y}.target'
    yield 'stomach-pregnant-incr.target', f'{TABAN}/targets/stomach/stomach-pregnant-incr.target'


def main():
    os.makedirs(KOK, exist_ok=True)
    for ad, url in dosyalar():
        hedef = os.path.join(KOK, ad)
        if os.path.exists(hedef) and os.path.getsize(hedef) > 0:
            continue
        os.makedirs(os.path.dirname(hedef), exist_ok=True)
        print('indiriliyor', ad)
        urllib.request.urlretrieve(url, hedef)
    print('tamam:', KOK)


if __name__ == '__main__':
    main()
