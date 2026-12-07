# ANSUR II katsayı betiği: js/bedenTahmin.js'teki regresyon katsayılarını üretir (bir kez çalıştırılır, sonuç elle aktarılır).
#
# Veri: ANSUR II (2012 Anthropometric Survey of U.S. Army Personnel; Gordon CC ve ark. 2014, NATICK/TR-15/007), kamu malı.
#   İndirme: Penn State Open Design Lab, https://www.openlab.psu.edu/ansur2/
#   Gereken iki dosya: ANSUR_II_MALE_Public.csv ve ANSUR_II_FEMALE_Public.csv (toplam ~3 MB). CSV'ler depoya EKLENMEZ.
#
# Kullanım (indirilen dosyalar güvenilmeyen veri sayılır: -I ile, betik veri klasörünün dışından çalıştırılır):
#   python -I tools/ansur-katsayi.py <veri klasörü>
#
# Model (cinsiyete göre ayrı, en küçük kareler): ölçü_cm = a + kg·kilo + boy·boy_cm + yas·yaş
#   gogus   = chestcircumference
#   karin   = waistcircumference (göbek hizası, omphalion; doğal bel değil)
#   kalca   = buttockcircumference
#   boyun   = neckcircumference
#   icBacak = crotchheight
# sd: artıkların standart sapması (cm), r2: belirleme katsayısı. ANSUR'da kilo (weightkg) 0,1 kg, uzunluklar mm birimindedir.
# Bağımlılık yok (yalnız Python standart kütüphanesi).
import csv
import json
import statistics as st
import sys


def oku(p):
    with open(p, encoding='latin-1', newline='') as f:
        return list(csv.DictReader(f))


def coz(X, y):
    # Normal denklemler (X'X)b = X'y, kısmi pivotlu Gauss eleme
    n = len(X[0])
    A = [[sum(r[i] * r[j] for r in X) for j in range(n)] + [sum(r[i] * v for r, v in zip(X, y))] for i in range(n)]
    for i in range(n):
        p = max(range(i, n), key=lambda k: abs(A[k][i]))
        A[i], A[p] = A[p], A[i]
        for k in range(n):
            if k != i:
                f = A[k][i] / A[i][i]
                A[k] = [a - f * b for a, b in zip(A[k], A[i])]
    return [A[i][n] / A[i][i] for i in range(n)]


SUT = {'gogus': 'chestcircumference', 'karin': 'waistcircumference', 'kalca': 'buttockcircumference',
       'boyun': 'neckcircumference', 'icBacak': 'crotchheight'}

if len(sys.argv) < 2:
    sys.exit('Kullanım: python -I tools/ansur-katsayi.py <veri klasörü>')

sonuc = {}
for cins, ad in [('e', 'MALE'), ('k', 'FEMALE')]:
    r = oku(sys.argv[1] + f'/ANSUR_II_{ad}_Public.csv')
    kg = [float(x['weightkg']) / 10 for x in r]
    cm = [float(x['stature']) / 10 for x in r]
    yas = [float(x['Age']) for x in r]
    X = [[1, a, b, c] for a, b, c in zip(kg, cm, yas)]
    sonuc[cins] = {'n': len(r), 'aralik': {'kg': [min(kg), max(kg)], 'boy': [min(cm), max(cm)], 'yas': [min(yas), max(yas)]}}
    for m, s in SUT.items():
        y = [float(x[s]) / 10 for x in r]
        b = coz(X, y)
        t = [sum(bi * xi for bi, xi in zip(b, row)) for row in X]
        art = [a - c for a, c in zip(y, t)]
        sd = st.pstdev(art)
        r2 = 1 - sum(a * a for a in art) / sum((v - st.mean(y)) ** 2 for v in y)
        sonuc[cins][m] = {'a': round(b[0], 3), 'kg': round(b[1], 4), 'boy': round(b[2], 4), 'yas': round(b[3], 4),
                          'sd': round(sd, 2), 'r2': round(r2, 3)}

print(json.dumps(sonuc, ensure_ascii=False, indent=1))
