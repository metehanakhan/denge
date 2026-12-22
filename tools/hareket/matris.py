"""is.json → GitHub Actions matrisi. is.json: {"hareket": [...], "cins": "ke", "en": 640, "ornek": 24, "parca": 4}. Süreler uret.py'den okunur."""
import json, re, os
K = os.path.dirname(os.path.abspath(__file__)); i = json.load(open(f'{K}/is.json')); l = []; tur = i.get('tur', '')  # temiz | kas (kosu: temiz karelerin koşu numarası) | boş: ikisi
for h in i['hareket']:
    for c in i['cins']:
        for g in i.get('gorunum', ['']):
          for p in range(i['parca']): l.append({'ad': f'{c}-{h}-{p}' + ('-kas' if tur == 'kas' else '') + (f'-{g}' if g else ''), 'arg': f"{c} {h} parca:{p}/{i['parca']} {i['en']} {i['ornek']}" + (f' --tur {tur}' if tur else '') + (f" --gorunum {g}" if g else '') + (f" --fps {i['fps']}" if 'fps' in i else '') + (' --alt temiz' if tur == 'kas' else ''), 'desen': f'{c}-{h}-*'})
print(f"anatomi={'evet' if any(g in ('isima', 'cam') for g in i.get('gorunum', [])) else ''}")
print('gorunum=' + (' '.join(i['gorunum']) if len(i.get('gorunum', [])) > 1 else ''))
print(f"kosu={i.get('kosu', '')}")
print('matris=' + json.dumps({'include': l}))
