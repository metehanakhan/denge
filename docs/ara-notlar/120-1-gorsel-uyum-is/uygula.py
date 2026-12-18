# 1.20.1: plan.json'u uygular (urun-hazirla ve urun-kayit SONRASI). python uygula.py <uyum klasörü>  (depo kökünden)
import json, sys, re, os
U = sys.argv[1]
P = json.load(open(f'{U}/plan.json', encoding='utf-8'))['plan']
P = [p for p in P if os.path.exists(f"img/yemek/{p['kanon']}.webp")]
g = 'js/yemekGorsel.js'; s = open(g, encoding='utf-8', newline='').read()
# eksik ve eski temsilî satırlarını kaldır (artık görseli var); kanon kaydı Ürün seti bloğunda
for p in P:
    i = p['kanon']
    s = re.sub(r"^  (?:'%s'|%s): \{ dosya: '[^']*' \},[^\n]*\n" % (re.escape(i), re.escape(i)), '', s, flags=re.M)
    for i in [p['kanon']] + p['yemek']:
        s = re.sub(r"^  '%s': \{ alt: '[^']*', eksik: true \},\n" % re.escape(i), '', s, flags=re.M)
# temsilî bağlar
sat = []
for p in P:
    for i in p['yemek']:
        s = re.sub(r"^  (?:'%s'|%s): \{ dosya: '[^']*' \},[^\n]*\n" % (re.escape(i), re.escape(i)), '', s, flags=re.M)  # eski temsilî bağ
        assert not re.search(r"^  (?:'%s'|%s): \{" % (re.escape(i), re.escape(i)), s, re.M), ('zaten var', i)
        sat.append(f"  '{i}': {{ dosya: '{p['kanon']}' }},")
BAS = "  // 1.20.1 ad ve görsel uyumu: adla uyan temsilî görsel (aynı tür ve tat)\n"
a = "  'ispanakli-yumurta-tava': { dosya: 'ispanakli-yumurta' },\n"
assert s.count(a) == 1
s = s.replace(a, a + BAS + '\n'.join(sat) + '\n')
# bekleyen listeleri
bul_y = {i for p in P for i in [p['kanon']] + p['yemek']}
bul_t = {t.split(':', 1)[1] for p in P for t in p['tarif'] if t.startswith('h:')}
def liste_sil(ad, kume):
    global s
    m = re.search(r"export const %s = new Set\(\[([^\]]*)\]\);" % ad, s)
    ids = [x.strip().strip("'") for x in m.group(1).split(',') if x.strip()]
    kal = [i for i in ids if i not in kume]
    s = s.replace(m.group(0), f"export const {ad} = new Set([{', '.join(repr(i) for i in kal)}]);")
    return kal
kal_y = liste_sil('GORSEL_BEKLEYEN', bul_y)
kal_t = liste_sil('GORSEL_BEKLEYEN_TARIF', bul_t)
# yalnız tarif kayıtları
yal = [p['kanon'] for p in P if p['yalniz']]
m = re.search(r"const YALNIZ_TARIF = new Set\(\[([^\]]*)\]\);", s)
ids = [x.strip().strip("'") for x in m.group(1).split(',') if x.strip()] + yal
s = s.replace(m.group(0), f"const YALNIZ_TARIF = new Set([{', '.join(repr(i) for i in dict.fromkeys(ids))}]);")
# TARIF_GORSELLERI
i = s.index('export const TARIF_GORSELLERI'); j = s.index('\n};', i)
blok = s[i:j]; ek = []
for p in P:
    for t in p['tarif']:
        if not t.startswith('h:'): continue
        tid = t[2:]
        blok = re.sub(r"^  (?:'%s'|%s): \{[^}]*\},?[^\n]*\n" % (re.escape(tid), re.escape(tid)), '', blok, flags=re.M)
        ek.append(f"  '{tid}': {{ foto: '{p['kanon']}' }}, // 1.20.1")
s = s[:i] + blok + '\n' + '\n'.join(ek) + s[j:]
open(g, 'w', encoding='utf-8', newline='').write(s)
# mebraTarif GORSEL_DUZELT
m_p = 'js/mebraTarif.js'; t = open(m_p, encoding='utf-8', newline='').read()
for p in P:
    for k in p['tarif']:
        pat = re.compile(r"^  '%s': [^\n]*?,?\n" % re.escape(k), re.M)
        yeni = f"  '{k}': '{p['kanon']}',\n"
        if pat.search(t): t = pat.sub(yeni, t)
        else: t = t.replace('const GORSEL_DUZELT = {\n', 'const GORSEL_DUZELT = {\n' + yeni, 1)
open(m_p, 'w', encoding='utf-8', newline='').write(t)
print('uygulanan tür', len(P), 'kalan bekleyen', kal_y, kal_t)
