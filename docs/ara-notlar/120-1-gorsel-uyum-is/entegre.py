# 1.20.1: ajan sonuçlarını kayda işler. python entegre.py <uyum klasörü>  (depo kökünden)
import json, sys, os, re, glob
U = sys.argv[1]
KOK = os.getcwd()
tur = json.load(open(f'{U}/turler.json', encoding='utf-8'))
tur['klasik-kahvalti'] = {'uye': [['tarif', 'h:klasik-hafif', 'Klasik kahvaltı (hafif)']]}
eski = json.load(open(f'{U}/eski-turler.json', encoding='utf-8'))
for k, v in eski.items():
    uy = [['yemek', i, ad] for i, ad in v['uye']]
    if k in tur: tur[k]['uye'] += uy
    elif 'tek:' + k in tur: tur['tek:' + k]['uye'] += uy
    else: tur['e-' + k] = {'uye': uy}
EK_TARIF = {'e-cilbir': ['h:cilbir-hafif'], 'e-izmir-kofte': ['h:izmir-kofte-firin'], 'g-eriste': ['y:eriste'],
            'g-kiymali-patates': ['y:kiymali-patates'], 'g-firin-elma': ['h:firin-elma'], 'g-islak-hamburger': ['y:islak-hamburger']}
for k, ts in EK_TARIF.items():
    tur.setdefault(k, {'uye': []})
    for t in ts:
        tur[k]['uye'].append(['tarif', t, ''])
        if t.startswith('y:'): tur[k]['uye'].append(['yemek', t[2:], ''])
son = []
for f in [f'{U}/ajan/liste-{n}.sonuc.json' for n in sys.argv[2].split(',')]:
    son += json.load(open(f, encoding='utf-8'))
MARKA = re.compile(r'^(starbucks|caribou|gloria|kahve-dunyasi|simit-sarayi|espressolab|coffy|arabica|ozsut|mado|karakoy|baylan)')
ayar_p = 'tools/urun-ayar.json'; ayar = json.load(open(ayar_p, encoding='utf-8'))
mevcut = {u['id'] for u in ayar['urunler']}
plan, bulunamayan = [], []
for r in son:
    k = r['tur']; anahtar = k if k in tur else 'tek:' + k
    if anahtar not in tur: bulunamayan.append((k, 'tür listede yok', [])); continue
    uye = tur[anahtar]['uye']
    if not r.get('bulundu'):
        bulunamayan.append((k, r.get('neden', ''), [u[2] for u in uye])); continue
    if not os.path.exists(f"gorsel-kaynak/{r['kaynak']}.jpg"):
        bulunamayan.append((k, 'kaynak dosyası inmemiş', [u[2] for u in uye])); continue
    yem = [u[1] for u in uye if u[0] == 'yemek']
    yem = list(dict.fromkeys(yem))
    aday = [i for i in yem if not MARKA.match(i)] + [i for i in yem if MARKA.match(i)]
    kanon = next((i for i in aday if not os.path.exists(f'img/yemek/{i}.webp') and i not in mevcut), None)
    yalniz = False
    if not kanon:
        kanon = 'tarif-' + k; yalniz = True
        assert not os.path.exists(f'img/yemek/{kanon}.webp')
    e = {'id': kanon, 'kaynak': r['kaynak'], 'sayfa': r['sayfa'], 'foto': r['foto'], 'lisans': r['lisans'], 'mod': r['mod'], 'alt': r['alt'],
         'not': '1.20.1 ad ve görsel uyumu' + (f"; {r['not']}" if r.get('not') else '')}
    if r['lisans'] == 'Pexels License' and not re.fullmatch(r'https://www\.pexels\.com/photo/[a-z0-9-]+-\d+/', r['sayfa']):
        bulunamayan.append((k, 'Pexels sayfa adresi biçimsiz: ' + r['sayfa'], [u[2] for u in uye])); continue
    if r['mod'] == 'daire': e['daire'] = r['daire']
    else: e['tek'] = True
    if r['lisans'] == 'Pexels License':  # lisans alanı yalnız Commons'ta (fotoAltyazi "Wikimedia, <lisans>" yazar)
        del e['lisans']
    plan.append({'tur': k, 'kanon': kanon, 'yalniz': yalniz, 'ayar': e, 'yemek': [i for i in yem if i != kanon],
                 'tarif': list(dict.fromkeys(u[1] for u in uye if u[0] == 'tarif'))})
json.dump({'plan': plan, 'bulunamayan': bulunamayan}, open(f'{U}/plan-{sys.argv[2]}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
import shutil; shutil.copy(f'{U}/plan-{sys.argv[2]}.json', f'{U}/plan.json')
print('plan', len(plan), 'bulunamayan', len(bulunamayan))
for p in plan:
    if p['kanon'] not in mevcut:
        ayar['urunler'].append(p['ayar']); mevcut.add(p['kanon'])
json.dump(ayar, open(ayar_p, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=2)
print('hazırla:', ' '.join(p['kanon'] for p in plan))
