"""Kiloa Z6-F5 Beden takvimi: referans uygulama (koordinatör).
JS (`js/bedenTakvim.js`) bu dosyanın ürettiği beden-takvim-vektor.json ile birebir (tarih ±1 gün) eşleşmeli.

Model
1) Kişisel oran b (cm/kg): bölge ölçümlerinin, ölçüm günündeki TREND kiloya karşı doğrusal regresyon eğimi.
   Kişisel oran yalnız n >= 3 ölçüm VE ölçümler arası trend kilo farkı >= 2 kg ise hesaplanır; yoksa w = 0.
2) Fizyolojik sınır: b, BOLGE[bolge]['sinir'] aralığına kırpılır.
3) Büzülme (Gemini önerisi): w = min(0.7, max(0, (n - 2) / 10));  b_etkin = w*b + (1-w)*b0
4) Tahmin: cm(t) = c0 - b_etkin * (kg0 - kg_proj(t)); c0 = son ölçüm, kg0 = o günkü trend kilo.
5) Bir alt bedene geçiş: cm(t) <= alt bedenin üst sınırı - PAY  (PAY = 0.5 cm; sınırda "arada" kalmasın).
   Senaryo bandı: kg_proj üç senaryo (iyi / orta / kötü) -> tarih aralığı [erken, geç], gösterilen = orta.
6) Trend kilo son 21 günde artıyorsa ya da tahmin 365 günü aşıyorsa takvim yok.
"""
import json, math, datetime as dt

BOLGE = {  # varsayılan oran (cm/kg) ve fizyolojik sınır; erkek / kadın
    'gogus':       {'e': 0.7, 'k': 0.6, 'sinir': (0.3, 1.2)},
    'bel':         {'e': 0.9, 'k': 0.8, 'sinir': (0.4, 1.5)},
    'karin':       {'e': 1.0, 'k': 0.9, 'sinir': (0.5, 1.6)},
    'pantolonBel': {'e': 0.9, 'k': 0.8, 'sinir': (0.4, 1.5)},
    'kalca':       {'e': 0.6, 'k': 0.8, 'sinir': (0.3, 1.2)},
}
PAY = 0.5

def egim(xs, ys):
    n = len(xs); mx = sum(xs)/n; my = sum(ys)/n
    sxx = sum((x-mx)**2 for x in xs)
    return sum((x-mx)*(y-my) for x, y in zip(xs, ys))/sxx if sxx else None

def oran(olcumler, trend_kg, bolge, cins):
    """olcumler: [(gun, cm)], trend_kg: gun -> kg (dict). Döner: (b_etkin, w, b_kisisel)"""
    b0 = BOLGE[bolge][cins]
    n = len(olcumler)
    kgs = [trend_kg[g] for g, _ in olcumler]
    if n < 3 or max(kgs) - min(kgs) < 2:
        return b0, 0.0, None
    b = egim(kgs, [c for _, c in olcumler])
    if b is None:
        return b0, 0.0, None
    lo, hi = BOLGE[bolge]['sinir']
    b = min(hi, max(lo, b))
    w = min(0.7, max(0.0, (n-2)/10))
    return w*b + (1-w)*b0, w, b

def gecisler(olcumler, trend_kg, projeksiyon, bedenler, bolge, cins):
    """projeksiyon: {'iyi'|'orta'|'kotu': [(gun, kg)] gün sıralı, bugünden 365 gün}
    bedenler: [(ad, alt, ust)] küçükten büyüğe. Döner: dict"""
    son_gun = max(trend_kg)
    son21 = [trend_kg[g] for g in sorted(trend_kg) if g >= son_gun-21]
    if son21[-1] - son21[0] > 0:
        return {'durum': 'yok', 'neden': 'kilo artiyor'}
    b, w, bk = oran(olcumler, trend_kg, bolge, cins)
    g0, c0 = olcumler[-1]; kg0 = trend_kg[g0]
    # şu anki beden: c0'ı içeren (ya da en küçük üst sınırı c0'dan büyük olan)
    i = next((k for k, (_, a, u) in enumerate(bedenler) if c0 <= u), len(bedenler)-1)
    sonuc = {'durum': 'tamam', 'oran': round(b, 4), 'w': round(w, 3), 'oranKisisel': None if bk is None else round(bk, 4),
             'simdiki': bedenler[i][0], 'gecisler': []}
    for j in range(i-1, max(-1, i-3), -1):  # en çok iki alt beden
        hedef = bedenler[j][2] - PAY
        tarih = {}
        for sen, seri in projeksiyon.items():
            gun = next((g for g, kg in seri if c0 - b*(kg0-kg) <= hedef), None)
            tarih[sen] = gun
        if tarih['orta'] is None:
            break
        sonuc['gecisler'].append({'beden': bedenler[j][0], 'hedefCm': round(hedef, 2), 'gun': tarih['orta'],
                                  'erken': tarih['iyi'], 'gec': tarih['kotu']})
    if not sonuc['gecisler']:
        sonuc['durum'] = 'uzak'
    return sonuc

# ---------------- test vektörleri ----------------
def proj(kg_bugun, hiz_hafta, gun0=0, n=365, yavaslama=0.004):
    """Basit üstel yavaşlayan kayıp (Hall modelinin şekline benzer); JS testi projeksiyonu girdi olarak alır."""
    out = []; kg = kg_bugun
    for d in range(1, n+1):
        kg -= hiz_hafta/7*math.exp(-yavaslama*d)
        out.append((gun0+d, round(kg, 3)))
    return out

def senaryo(kg, hiz):
    return {'iyi': proj(kg, hiz*1.25), 'orta': proj(kg, hiz), 'kotu': proj(kg, hiz*0.75)}

ZARA_UST = [('S', 89, 93), ('M', 94, 98), ('L', 99, 103), ('XL', 104, 108), ('XXL', 109, 114)]
MAVI_JEAN = [('W38', 95, 99.5), ('W40', 99.5, 104), ('W42', 104, 108.5), ('W44', 108.5, 113.5), ('W46', 113.5, 118.5)]

def trend_seri(bas, gun_say, hiz_hafta):
    return {g: round(bas - hiz_hafta/7*(g+gun_say), 3) for g in range(-gun_say, 1)}

vektor = []
# 1) Çok ölçüm, temiz eğim (bel ~1.1 cm/kg), Mavi jean
tr = trend_seri(120, 60, 0.9)
ol = [(-60, 119.8), (-40, 117.4), (-20, 115.0), (0, 112.8)]
vektor.append({'ad': 'cok-olcum-jean', 'bolge': 'pantolonBel', 'cins': 'e', 'olcumler': ol, 'trend': tr,
               'projeksiyon': senaryo(tr[0], 0.8), 'bedenler': MAVI_JEAN})
# 2) 3 ölçüm, gürültülü (dik eğim) -> sınır + büzülme
tr2 = trend_seri(115, 30, 0.7)
ol2 = [(-30, 116.0), (-15, 112.5), (0, 110.0)]
vektor.append({'ad': 'uc-olcum-gurultu', 'bolge': 'gogus', 'cins': 'e', 'olcumler': ol2, 'trend': tr2,
               'projeksiyon': senaryo(tr2[0], 0.7), 'bedenler': ZARA_UST})
# 3) Tek ölçüm -> varsayılan oran
tr3 = trend_seri(118, 14, 0.8)
vektor.append({'ad': 'tek-olcum-varsayilan', 'bolge': 'gogus', 'cins': 'e', 'olcumler': [(0, 112.0)], 'trend': tr3,
               'projeksiyon': senaryo(tr3[0], 0.8), 'bedenler': ZARA_UST})
# 4) Kilo artıyor -> takvim yok
tr4 = {g: round(110 + 0.02*(g+30), 3) for g in range(-30, 1)}
vektor.append({'ad': 'kilo-artiyor', 'bolge': 'bel', 'cins': 'e', 'olcumler': [(-30, 112.0), (0, 112.5)], 'trend': tr4,
               'projeksiyon': senaryo(tr4[0], 0.5), 'bedenler': MAVI_JEAN})
# 5) Kadın, kalça, kişisel oran 2 kg altı fark -> w=0
tr5 = trend_seri(82, 20, 0.5)
vektor.append({'ad': 'kadin-az-fark', 'bolge': 'kalca', 'cins': 'k', 'olcumler': [(-20, 112.0), (-10, 111.5), (0, 111.2)], 'trend': tr5,
               'projeksiyon': senaryo(tr5[0], 0.5), 'bedenler': [('M', 98, 102), ('L', 102, 106), ('XL', 106, 110), ('XXL', 110, 116)]})

for v in vektor:
    v['beklenen'] = gecisler(v['olcumler'], v['trend'], v['projeksiyon'], v['bedenler'], v['bolge'], v['cins'])
    v['trend'] = {str(k): x for k, x in v['trend'].items()}

if __name__ == '__main__':
    for v in vektor:
        print(v['ad'], json.dumps(v['beklenen'], ensure_ascii=False))
    json.dump({'not': 'beden_takvim.py ile üretildi; gun = bugüne göre gün (0 = son ölçüm günü). JS ±1 gün eşleşmeli.',
               'vektorler': vektor}, open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'beden-takvim-vektor.json'), 'w'), ensure_ascii=False)
