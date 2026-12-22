# Ürün setini kayda işler: js/yemekGorsel.js'teki "Ürün seti" bloğunu ve docs/gorsel/KAYNAKLAR.md'deki "Ürün seti" tablosunu
# tools/urun-ayar.json'dan yeniden yazar. Kullanım: python tools/urun-kayit.py
import json, os, re
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ayar = json.load(open(os.path.join(KOK, 'tools', 'urun-ayar.json'), encoding='utf-8'))['urunler']
malz = {x['id']: x for x in json.load(open(os.path.join(KOK, 'tools', 'malzeme-ayar.json'), encoding='utf-8'))['malzemeler']}
foods = open(os.path.join(KOK, 'js', 'foods.js'), encoding='utf-8').read()
ad = dict(re.findall(r'\{ id: "([^"]+)", ad: "([^"]+)"', foods))
q = lambda x: x.replace('\\', '\\\\').replace("'", "\\'")
satir, tablo = [], []
# Ayarda olup kaydı bloğun DIŞINDA elle tutulanlar (ör. 1.20.0 meyve ve tatlı bloğu) bloğa ve tabloya ikinci kez yazılmaz.
_g = open(os.path.join(KOK, 'js', 'yemekGorsel.js'), encoding='utf-8').read()
_b, _s = '  // Ürün seti (otomatik: tools/urun-kayit.py)\n', '  // Ürün seti sonu\n'
_disari = _g[:_g.index(_b)] + _g[_g.index(_s) + len(_s):] if _b in _g else _g
_y0 = _disari.index('export const YEMEK_GORSELLERI'); _disari = _disari[_y0:_disari.index('\n};\n', _y0)]  # yalnız YEMEK_GORSELLERI (TARIF_GORSELLERI değil)
_k = open(os.path.join(KOK, 'docs', 'gorsel', 'KAYNAKLAR.md'), encoding='utf-8').read()
_tb = '## Ürün seti (tek ürünler)'
if _tb in _k:
    _i = _k.index(_tb); _j = _k.index('\n## ', _i + 3) + 1; _k = _k[:_i] + _k[_j:]
def disarida(i):
    return bool(re.search(r"^  (?:'%s'|%s): \{" % (re.escape(i), re.escape(i)), _disari, re.M)) or f'`img/yemek/{i}.webp`' in _k
ayar = [u for u in ayar if not disarida(u['id'])]
for u in ayar:
    k = dict(malz[u['malzeme']], **{'id': u['id']}) if u.get('malzeme') else u
    alt = u.get('alt') or f"{ad[u['id']]}, tek ürün"
    anahtar = u['id'] if re.fullmatch(r'[a-z]+', u['id']) else f"'{u['id']}'"
    lisans = k.get('lisans')  # yalnız Commons kaynaklılarda; Pexels'te alan yok
    satir.append(f"  {anahtar}: {{ alt: '{q(alt)}', foto: '{q(k['foto'])}'" + (f", lisans: '{q(lisans)}'" if lisans else '') + ", urun: true"
                 + (", temsili: true" if u.get('temsili') else '') + " },")
    sayfa = k.get('sayfa') or f"https://www.pexels.com/photo/{k['slug']}-{k['no']}/"
    tablo.append(f"| `img/yemek/{u['id']}.webp` | `{u['id']}` | {sayfa} | {k['foto']} | {lisans or 'Pexels License'} | {u.get('not') or ('malzeme setiyle aynı fotoğraf' if u.get('malzeme') else alt)} |")
g = os.path.join(KOK, 'js', 'yemekGorsel.js'); s = open(g, encoding='utf-8').read()
BAS, SON = '  // Ürün seti (otomatik: tools/urun-kayit.py)\n', '  // Ürün seti sonu\n'
blok = BAS + '\n'.join(satir) + '\n' + SON
if BAS in s:
    s = s[:s.index(BAS)] + blok + s[s.index(SON) + len(SON):]
else:
    son = s.index('\n};\n', s.index('export const YEMEK_GORSELLERI'))
    s = s[:son + 1] + blok + s[son + 1:]
open(g, 'w', encoding='utf-8', newline='\n').write(s)
k = os.path.join(KOK, 'docs', 'gorsel', 'KAYNAKLAR.md'); t = open(k, encoding='utf-8').read()
TB = '## Ürün seti (tek ürünler)'
metin = (TB + ", indirme tarihi 7 Aralık 2026\n\nEkmek, meyve, peynir, içecek gibi tabakta servis edilmeyen kayıtlar malzeme setiyle aynı dilde: arka planı silinmiş ürün, "
         "ortada, ortak gölge, uygulamanın zemininde (`tools/urun-hazirla.py`). Malzeme setinden gelenler aynı fotoğraftır. "
         "Wikimedia Commons kaynaklılar satırdaki CC lisansıyla; uyarlama yalnız dekupe, ölçek ve gölge (CC BY-SA olanlar aynı lisansla).\n\n"
         "| Dosya | Kayıt (`foods.js` id) | Kaynak sayfa | Fotoğrafçı | Lisans | Not |\n|---|---|---|---|---|---|\n" + '\n'.join(tablo) + '\n\n')
if TB in t:
    i = t.index(TB); j = t.index('\n## ', i + 3) + 1; t = t[:i] + metin + t[j:]
else:
    t = t.replace('## Malzeme seti (G5)', metin + '## Malzeme seti (G5)', 1)
open(k, 'w', encoding='utf-8', newline='\n').write(t)
print('ürün', len(ayar))
