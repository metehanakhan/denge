"""is.json → GitHub Actions matrisi. is.json: {"hareket": [...], "cins": "ke", "en": 640, "ornek": 24, "parca": 4}. Süreler uret.py'den okunur."""
import json, re, os
K = os.path.dirname(os.path.abspath(__file__)); i = json.load(open(f'{K}/is.json')); l = []
for h in i['hareket']:
    for c in i['cins']:
        for t in ('temiz', 'kas'):
            for p in range(i['parca']): l.append({'ad': f'{c}-{h}-{t}-{p}', 'arg': f"{c} {h} parca:{p}/{i['parca']} {i['en']} {i['ornek']}", 'tur': t})
print('matris=' + json.dumps({'include': l}))
