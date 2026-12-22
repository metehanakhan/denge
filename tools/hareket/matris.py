"""is.json → GitHub Actions matrisi. is.json: {"hareket": [yeniden çekilecekler], "cins": "ke", "en": 640, "ornek": 12,
"parca": 1, "ekle": [önceki koşuların numaraları]}. Çekilmeyen hareketler "ekle" koşularının karelerinden paketlenir."""
import json, os
K = os.path.dirname(os.path.abspath(__file__)); i = json.load(open(f'{K}/is.json')); n = i.get('parca', 1)
l = [{'ad': f'{c}-{h}-{p}', 'arg': f"{c} {h} parca:{p}/{n} {i['en']} {i['ornek']} --tur temiz"} for h in i['hareket'] for c in i['cins'] for p in range(n)]
print('ekle=' + ' '.join(map(str, i.get('ekle', []))))
print('matris=' + json.dumps({'include': l}))
