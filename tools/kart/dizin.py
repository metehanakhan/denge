"""js/kartSahne.js ve sw.js KARTLAR listesi üretimi: sahnelerin işaretli noktaları (nokta/*.json), ortalama rengi (resim gelene kadar zemin) ve
kadın / erkek çekimi olan sahnelerin listesi. Çalıştır: python3 tools/kart/dizin.py"""
import glob, json, os
from PIL import Image

K = os.path.dirname(os.path.abspath(__file__)); KOK = os.path.join(K, '..', '..'); R = os.environ.get('KART') or os.path.join(KOK, 'img', 'kart')
ad = sorted(os.path.basename(f)[:-5] for f in glob.glob(os.path.join(R, '*.webp')))
nokta = {}
for a in ad:
    f = os.path.join(K, 'nokta', a + '.json')
    if os.path.exists(f): nokta[a] = {k: [round(v[0], 3), round(v[1], 3)] for k, v in json.load(open(f)).items()}
zemin = {a: '#%02x%02x%02x' % Image.open(os.path.join(R, a + '.webp')).convert('RGB').resize((1, 1), Image.BOX).getpixel((0, 0)) for a in ad}
kisili = sorted(a[:-2] for a in ad if a.endswith('-k') and a[:-2] + '-e' in ad)
j = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
with open(os.path.join(KOK, 'js', 'kartSahne.js'), 'w') as f:
    f.write('// Üretilen dosya: tools/kart/dizin.py. Elle düzenleme; sahneler tools/kart/*.py içinde.\n// NOKTA: sahnedeki işaretli yerler (0..1, sol üstten); ZEMIN: resmin ortalama rengi; KISILI: kadın / erkek çekimi olanlar.\n')
    f.write('export const NOKTA = {\n' + ''.join(f"  '{a}': {j(n)},\n" for a, n in nokta.items()) + '};\n')
    f.write('export const ZEMIN = {\n  ' + ', '.join(f"'{a}': '{r}'" for a, r in zemin.items()) + ',\n};\n')
    f.write('export const KISILI = [' + ', '.join(f"'{a}'" for a in kisili) + '];\n')
sw = os.path.join(KOK, 'sw.js'); s = open(sw).read(); i, k = s.index('/*kart*/') + 8, s.index('/*kart-son*/')
satir = [', '.join(f"'{a}'" for a in ad[n:n + 8]) for n in range(0, len(ad), 8)]
open(sw, 'w').write(s[:i] + '\n  ' + ',\n  '.join(satir) + ',\n' + s[k:])
print(len(ad), 'sahne', len(kisili), 'kişili', round(sum(os.path.getsize(os.path.join(R, a + '.webp')) for a in ad) / 1e6, 2), 'MB')
