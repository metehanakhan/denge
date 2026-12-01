"""Manken geometrisi: MakeHuman CC0 gövdesine makro ve çevre hedeflerini uygular, varyantları başvuru
çevrelerine ve hacimden ölçülen BKİ'ye göre kalibre eder, anatomik işaretlerden ölçü kesitlerini
(mezura yolu = kesitin dışbükey zarfı) çıkarır.

Saf numpy; Blender gerektirmez (render.py bu modülü Blender'ın Python'unda içe aktarır).
Birim: santimetre. Eksenler MakeHuman'daki gibi: y yukarı, z öne, +x mankenin solu.
"""
import os
import numpy as np

KOK = os.path.dirname(os.path.abspath(__file__))
KAYNAK = os.path.join(KOK, 'kaynak')

# Temsilî boylar (Türkiye yetişkin ortalamasına yakın yuvarlak değerler) ve vücut yoğunluğu
BOY = {'e': 176.0, 'k': 162.0}
YOGUNLUK = 1.01  # g/cm³; obezitede ~1,00'a iner, BKİ'de fark < %1
HEDEF_BKI = [round(20 + 22 * i / 15, 2) for i in range(16)]  # 16 seviye, BKİ 20–42 eşit adım
CINS = {'e': 'male', 'k': 'female'}
BOLGE_SIRA = ['boyun', 'omuz', 'gogus', 'kol', 'onkol', 'bilek', 'bel', 'karin', 'kalca', 'uyluk', 'baldir']

# Bölge → MakeHuman measure hedefi
OLCU_HEDEF = {'boyun': 'neck', 'gogus': 'bust', 'bel': 'waist', 'kalca': 'hips', 'kol': 'upperarm',
              'uyluk': 'thigh', 'baldir': 'calf', 'bilek': 'wrist'}

# Başvuru çevreleri (cm) = a × BKİ + b. Yaklaşık yetişkin ortalamaları. Dayanaklar:
#  bel: Lean ve ark., BMJ 1995;311:158 — erkek 94/102, kadın 80/88 cm ≈ BKİ 25/30;
#       koordinatör kontrolü: erkek BKİ 34 → 115–125 cm.
#  boyun: Ben-Noun ve ark., Obes Res 2001;9:470 — BKİ ≥ 25 eşiği erkek 37, kadın 34 cm.
#  diğerleri: bel ve kalçaya göre tipik oranlardan türetilmiş yaklaşık eğriler; doğrulamada ±%6 tolerans.
REF = {
    'e': {'boyun': (0.60, 22.0), 'omuz': (2.0, 66.0), 'gogus': (1.7, 58.0), 'bel': (2.4, 34.0), 'karin': (2.45, 35.5),
          'kalca': (1.5, 62.0), 'kol': (0.75, 14.0), 'onkol': (0.45, 17.0), 'bilek': (0.15, 13.5), 'uyluk': (0.85, 32.0),
          'baldir': (0.5, 25.5)},
    'k': {'boyun': (0.45, 22.75), 'omuz': (1.8, 57.0), 'gogus': (1.8, 50.0), 'bel': (2.0, 30.0), 'karin': (2.05, 34.5),
          'kalca': (1.9, 54.0), 'kol': (0.8, 10.0), 'onkol': (0.45, 13.5), 'bilek': (0.13, 12.2), 'uyluk': (1.1, 30.0),
          'baldir': (0.55, 23.0)},
}
TOLERANS = 0.06
# Çözücü ağırlık sınırları (varsayılan −2,0…2,5). Erkekte pazu hedefi 0,45'te durur: üstünde omuz-pazu geçişinde
# yumru yapıyordu (e15, T2 koordinatör notu); kalan dolgunluk kilo makrosundan gelir.
SINIR = {'e': {'uyluk': (-1.0, 0.6), 'kalca': (-0.4, 2.5), 'kol': (-2.0, 0.45)},
         'k': {'uyluk': (-1.0, 0.6), 'kalca': (-0.4, 2.5)}}
# stomach-pregnant hedefi alt karında sarkık bir çıkıntı yapar; 0,6'nın üstü gerçekçi görünmüyor
KARIN_UST = {'e': 0.6, 'k': 0.35}


def referans(cins, bolge, bki):
    a, b = REF[cins][bolge]
    return a * bki + b


# ---------------------------------------------------------------- OBJ ve hedefler
def obj_oku(yol=os.path.join(KAYNAK, 'base.obj')):
    v, yuzler, gruplar, grup = [], [], {}, None
    with open(yol, encoding='utf-8') as f:
        for satir in f:
            if satir.startswith('v '):
                v.append([float(x) for x in satir.split()[1:4]])
            elif satir.startswith('g '):
                grup = satir.split()[1]
            elif satir.startswith('f '):
                idx = [int(p.split('/')[0]) - 1 for p in satir.split()[1:]]
                yuzler.append(idx)
                gruplar.setdefault(grup, []).append(len(yuzler) - 1)
    return np.array(v, dtype=np.float64), yuzler, gruplar


def hedef_oku(ad):
    d = np.loadtxt(os.path.join(KAYNAK, ad), comments='#', ndmin=2)
    if d.size == 0:
        return np.zeros((0,), int), np.zeros((0, 3))
    return d[:, 0].astype(int), d[:, 1:4]


class Govde:
    """Taban mesh + hedefler; sekil(...) yeni köşe dizisi döndürür."""

    def __init__(self):
        self.v0, self.yuzler, self.gruplar = obj_oku()
        govde = [self.yuzler[i] for i in self.gruplar['body']]
        self.govde_yuz = govde
        self.govde_kose = np.unique(np.concatenate([np.array(f) for f in govde]))
        ucg = []
        for f in govde:
            for k in range(1, len(f) - 1):
                ucg.append((f[0], f[k], f[k + 1]))
        self.ucgen = np.array(ucg)
        # Eklem noktaları: MakeHuman'da eklem = joint-* grubundaki köşelerin ortalaması
        self.eklem_kose = {}
        for g, yl in self.gruplar.items():
            if g.startswith('joint-') or (g.startswith('helper-') and g.endswith('-eye')):
                self.eklem_kose[g] = np.unique(np.concatenate([np.array(self.yuzler[i]) for i in yl]))
        self._hedef = {}

    def hedef(self, ad):
        if ad not in self._hedef:
            self._hedef[ad] = hedef_oku(ad)
        return self._hedef[ad]

    def _ekle(self, v, ad, agirlik):
        if agirlik == 0:
            return
        i, d = self.hedef(ad)
        if len(i):
            np.add.at(v, i, d * agirlik)

    def sekil(self, cins, kilo, olcu=None, karin=0.0, ham=False):
        """kilo: MakeHuman kilo kaydırıcısı (0 en zayıf, 0,5 ortalama, 1 en kilolu; 1'in üstü doğrusal uzatma).
        olcu: {bölge: ağırlık} — measure-*-circ-incr (+) / -decr (−). karin: stomach-pregnant-incr ağırlığı."""
        g = CINS[cins]
        v = self.v0.copy()
        for e in ('caucasian', 'african', 'asian'):  # etnik karışım eşit
            self._ekle(v, f'{e}-{g}-young.target', 1 / 3)
        if kilo < 0.5:
            self._ekle(v, f'universal-{g}-young-averagemuscle-minweight.target', (0.5 - kilo) * 2)
        else:
            self._ekle(v, f'universal-{g}-young-averagemuscle-maxweight.target', (kilo - 0.5) * 2)
        for b, a in (olcu or {}).items():
            self._ekle(v, f'measure-{OLCU_HEDEF[b]}-circ-{"incr" if a > 0 else "decr"}.target', abs(a))
        self._ekle(v, 'stomach-pregnant-incr.target', karin)
        if ham:
            return v
        # Ölçek: zemin (joint-ground) 0, tepe noktası temsilî boy
        zemin = v[self.eklem_kose['joint-ground']].mean(axis=0)[1]
        tepe = v[self.govde_kose, 1].max()
        olcek = BOY[cins] / (tepe - zemin)
        v[:, 1] -= zemin
        v *= olcek
        if cins == 'e':
            self._sarkma(v, float(np.clip((kilo - 1.2) / 0.75, 0, 1)))
        return v

    def _sarkma(self, v, g):
        """Kilolu erkekte karın yan profilde öne çıkar ve şortun üstüne hafifçe sarkar; kasık önündeki sivri çıkıntı
        düzleşir (T2 koordinatör notu: yan görünümde şortun ön altı karın altından öne taşıyordu). cm cinsinden,
        ölçeklenmiş gövdede; g = 0 (BKİ ≲ 32) … 1 (BKİ 42). Çevre çözücüsü bu hâli ölçer, sapma kalmaz."""
        if g <= 0:
            return
        p = v[self.govde_kose]
        pel = self.eklem(v, 'joint-pelvis')
        x, y, z = p[:, 0], p[:, 1], p[:, 2]
        on = np.clip((z - pel[2]) / 8.0, 0, 1)  # yalnızca ön yüz
        orta = np.exp(-(x / 15.0) ** 2)
        karin = np.exp(-((y - (pel[1] + 16.0)) / 5.5) ** 2)  # göbek ve bel hizası; kalça ölçü bandına taşmaz
        sark = np.exp(-((y - (pel[1] + 9.5)) / 2.5) ** 2)  # şort bel bandının hemen üstü: hafifçe aşağı
        kasik = np.exp(-((y - (pel[1] - 9.0)) / 5.0) ** 2) * np.exp(-(x / 8.0) ** 2)
        p[:, 2] += g * on * (6.0 * orta * karin - 3.5 * kasik)
        p[:, 1] -= g * on * 1.5 * orta * sark
        v[self.govde_kose] = p

    def eklem(self, v, ad):
        return v[self.eklem_kose[ad]].mean(axis=0)

    def hacim(self, v):
        a, b, c = v[self.ucgen[:, 0]], v[self.ucgen[:, 1]], v[self.ucgen[:, 2]]
        return abs(np.einsum('ij,ij->i', a, np.cross(b, c)).sum()) / 6.0

    def bki(self, v, cins):
        kg = self.hacim(v) * YOGUNLUK / 1000.0
        return kg / (BOY[cins] / 100) ** 2, kg


# ---------------------------------------------------------------- kesitler
def _kesit_parcalari(v, ucgen, merkez, normal):
    """Düzlem ∩ üçgenler → bağlı bileşenlere ayrılmış kesit noktaları."""
    d = (v - merkez) @ normal
    da, db, dc = d[ucgen[:, 0]], d[ucgen[:, 1]], d[ucgen[:, 2]]
    kes = ~(((da > 0) & (db > 0) & (dc > 0)) | ((da < 0) & (db < 0) & (dc < 0)))
    T = ucgen[kes]
    nokta, komsu = {}, {}
    for t in T:
        kenarlar = []
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            if (d[a] > 0) != (d[b] > 0):
                k = (min(a, b), max(a, b))
                if k not in nokta:
                    s = d[a] / (d[a] - d[b])
                    nokta[k] = v[a] + s * (v[b] - v[a])
                kenarlar.append(k)
        if len(kenarlar) == 2:
            komsu.setdefault(kenarlar[0], set()).add(kenarlar[1])
            komsu.setdefault(kenarlar[1], set()).add(kenarlar[0])
    gorulen, bilesen = set(), []
    for k in komsu:
        if k in gorulen:
            continue
        yigin, grup = [k], []
        gorulen.add(k)
        while yigin:
            x = yigin.pop()
            grup.append(nokta[x])
            for y in komsu[x]:
                if y not in gorulen:
                    gorulen.add(y)
                    yigin.append(y)
        if len(grup) >= 6:
            bilesen.append(np.array(grup))
    return bilesen


def _taban(normal):
    n = normal / np.linalg.norm(normal)
    yard = np.array([0.0, 0.0, 1.0]) if abs(n[2]) < 0.9 else np.array([1.0, 0.0, 0.0])
    u = np.cross(n, yard)
    u /= np.linalg.norm(u)
    w = np.cross(n, u)
    return n, u, w


def _zarf(p2):
    """2B dışbükey zarf (Andrew monoton zinciri), saat yönünün tersine."""
    p = sorted(map(tuple, p2))
    if len(p) < 3:
        return np.array(p)

    def capraz(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    alt, ust = [], []
    for q in p:
        while len(alt) >= 2 and capraz(alt[-2], alt[-1], q) <= 0:
            alt.pop()
        alt.append(q)
    for q in reversed(p):
        while len(ust) >= 2 and capraz(ust[-2], ust[-1], q) <= 0:
            ust.pop()
        ust.append(q)
    return np.array(alt[:-1] + ust[:-1])


def _icinde(z, p):
    a, b = z, np.roll(z, -1, axis=0)
    return bool(np.all((b[:, 0] - a[:, 0]) * (p[1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (p[0] - a[:, 0]) >= -1e-9))


def kesit(govde, v, merkez, normal, yakin_nokta=None, tum=False, tek_yan=False):
    """Düzlem kesiti → mezura yolu. Varsayılan: ekseni (yakin_nokta) içine alan en büyük bileşen
    (ağız içi gibi iç halkalar elenir). tum=True: bütün bileşenlerin ortak zarfı (omuz)."""
    merkez = np.asarray(merkez, float)
    n, u, w = _taban(np.asarray(normal, float))
    bilesen = _kesit_parcalari(v, govde.ucgen, merkez, n)
    if not bilesen:
        return None
    ref = np.asarray(yakin_nokta if yakin_nokta is not None else merkez, float)
    if tum:
        noktalar = np.vstack(bilesen)
    else:
        r2 = np.array([(ref - merkez) @ u, (ref - merkez) @ w])
        aday = []
        for b in bilesen:
            z = _zarf(np.c_[(b - merkez) @ u, (b - merkez) @ w])
            if len(z) >= 3 and _icinde(z, r2):
                aday.append((len(b), b))
        noktalar = max(aday, key=lambda x: x[0])[1] if aday else min(bilesen, key=lambda b: np.linalg.norm(b.mean(axis=0) - ref))
    if tek_yan and abs(merkez[0]) > 1:
        # Birbirine değen uyluk/baldırlar tek bileşen olur: yalnızca ölçülen bacağın tarafı (orta hattın 0,5 cm ötesine kadar)
        sec = noktalar[:, 0] * np.sign(merkez[0]) >= -0.5
        if sec.sum() >= 6:
            noktalar = noktalar[sec]
    z = _zarf(np.c_[(noktalar - merkez) @ u, (noktalar - merkez) @ w])
    cevre = float(np.linalg.norm(np.roll(z, -1, axis=0) - z, axis=1).sum())
    m2 = z.mean(axis=0)
    return {'cevre': cevre, 'yol': merkez + z[:, :1] * u + z[:, 1:2] * w,
            'merkez': merkez + m2[0] * u + m2[1] * w, 'normal': n, 'u': u, 'w': w}


def _ara(fn, araliklar, amac):
    en = None
    for t in araliklar:
        k = fn(t)
        if k is None:
            continue
        k['t'] = float(t)
        if en is None or (amac == 'min' and k['cevre'] < en['cevre']) or (amac == 'max' and k['cevre'] > en['cevre']):
            en = k
    return en


def bolgeler(govde, v, cins, yalniz=None):
    """11 ölçü bölgesi. Her öğe: kesit + 'isaret' [(ad, 3B nokta)] + 'egik' (yanlış ölçüm için eğik düzlem kesiti)."""
    H = BOY[cins]
    E = lambda ad: govde.eklem(v, ad)
    boyun_e, bas_e = E('joint-neck'), E('joint-head')
    omuz_r, dirsek_r, el_r = E('joint-r-shoulder'), E('joint-r-elbow'), E('joint-r-hand')
    kalca_r, diz_r, bilek_r = E('joint-r-upper-leg'), E('joint-r-knee'), E('joint-r-ankle')
    pelvis = E('joint-pelvis')
    gm = lambda y: np.array([0.0, y, pelvis[2]])
    yatay = lambda y, ref=None: kesit(govde, v, np.array([0.0, y, 0.0]), [0, 1, 0], yakin_nokta=gm(y) if ref is None else ref)
    gerek = lambda b: yalniz is None or b in yalniz
    s = {}

    if gerek('boyun'):  # âdem elmasının hemen altı: boyunun en ince yatay kesiti
        yb = np.linspace(boyun_e[1] + 0.05 * (bas_e[1] - boyun_e[1]), boyun_e[1] + 0.5 * (bas_e[1] - boyun_e[1]), 12)
        s['boyun'] = _ara(lambda y: yatay(y, np.array([0, y, boyun_e[2]])), yb, 'min')
    if gerek('omuz'):  # deltoidlerin en geniş yeri, kollarla birlikte
        s['omuz'] = _ara(lambda y: kesit(govde, v, gm(y), [0, 1, 0], tum=True), np.linspace(omuz_r[1] - 0.03 * H, omuz_r[1] + 0.005 * H, 8), 'max')
    if gerek('gogus'):  # koltuk altının altı, meme ucu hizasında en geniş gövde kesiti
        s['gogus'] = _ara(yatay, np.linspace(omuz_r[1] - 0.12 * H, omuz_r[1] - 0.075 * H, 10), 'max')
    bel = _ara(yatay, np.linspace(0.603 * H, 0.638 * H, 8), 'min')  # son kaburga–kalça kemiği arası (DSÖ)
    if gerek('bel'):
        s['bel'] = bel
    # Göbek hizası: belin 0,02 × boy altı (göbek çukuru tespiti seviyeden seviyeye zıplıyordu; sabit oran halkayı kararlı tutar)
    yk = bel['merkez'][1] - 0.02 * H
    karin = yatay(yk)
    if gerek('karin'):
        s['karin'] = karin
    if gerek('kalca'):
        kasik = kasik_y(govde, v, H)
        s['kalca'] = _ara(yatay, np.linspace(kasik + 0.015 * H, karin['merkez'][1] - 0.02 * H, 12), 'max')

    def uzuv(a, b, t, tek_yan=False):
        m = a + t * (b - a)
        return kesit(govde, v, m, b - a, yakin_nokta=m, tek_yan=tek_yan)
    if gerek('kol'):
        s['kol'] = uzuv(omuz_r, dirsek_r, 0.5)
    if gerek('onkol'):
        s['onkol'] = _ara(lambda t: uzuv(dirsek_r, el_r, t), np.linspace(0.12, 0.38, 7), 'max')
    if gerek('bilek'):
        s['bilek'] = _ara(lambda t: uzuv(dirsek_r, el_r, t), np.linspace(0.84, 0.94, 5), 'min')
    if gerek('uyluk'):  # kalça kıvrımının hemen altı (kasığın ~3 cm altı), bacak eksenine dik
        kasik = kasik_y(govde, v, H)
        tu = float(np.clip((kalca_r[1] - (kasik - 3.0)) / (kalca_r[1] - diz_r[1]), 0.05, 0.6))
        s['uyluk'] = uzuv(kalca_r, diz_r, tu, True)
    if gerek('baldir'):
        s['baldir'] = _ara(lambda t: uzuv(diz_r, bilek_r, t, True), np.linspace(0.18, 0.5, 9), 'max')
    for ad, k in s.items():
        k['isaret'] = isaretler(ad, k)
    return s


def _on_profil(govde, v, y0, y1, x_genis=1.2):
    """Ön orta hat profili: |x| < x_genis köşelerinin y'ye göre en öndeki z'si."""
    p = v[govde.govde_kose]
    p = p[(np.abs(p[:, 0]) < x_genis) & (p[:, 1] > y0) & (p[:, 1] < y1)]
    kutu = np.linspace(y0, y1, 40)
    z = np.full(len(kutu) - 1, np.nan)
    for i in range(len(kutu) - 1):
        q = p[(p[:, 1] >= kutu[i]) & (p[:, 1] < kutu[i + 1])]
        if len(q):
            z[i] = q[:, 2].max()
    return (kutu[:-1] + kutu[1:]) / 2, z


def gobek_y(govde, v, H, bel_y):
    """Göbek deliği: bel ile 0,52 × boy arasında ön orta hattın yerel çukuru; bulunamazsa 0,595 × boy."""
    y, z = _on_profil(govde, v, 0.565 * H, bel_y)
    en, en_y = 0, None
    for i in range(2, len(z) - 2):
        if np.isnan(z[i - 2:i + 3]).any():
            continue
        derin = min(z[i - 2], z[i + 2]) - z[i]
        if derin > en:
            en, en_y = derin, y[i]
    return en_y if en_y is not None and en > 0.2 else 0.59 * H


def kasik_y(govde, v, H):
    """Kasık: yukarı doğru tarandığında iki bacağın birleştiği ilk yükseklik."""
    for y in np.linspace(0.40 * H, 0.56 * H, 33):
        b = _kesit_parcalari(v, govde.ucgen, np.array([0.0, y, 0.0]), np.array([0.0, 1.0, 0.0]))
        bacak = [x for x in b if len(x) > 20 and x[:, 0].min() * x[:, 0].max() > 0 and abs(x.mean(axis=0)[0]) < 0.12 * H]
        if len(bacak) < 2:
            return y
    return 0.47 * H


def isaretler(ad, k):
    """Anatomik işaretler: kesit yolunda ya da yakınında beyaz nokta + etiket."""
    yol, m = k['yol'], k['merkez']
    on = yol[np.argmax(yol[:, 2])]
    yan = yol[np.argmin(yol[:, 0])]  # mankenin sağ yanı (önden bakınca görüntünün solu)
    if ad == 'boyun':
        return [('Âdem elması', on + np.array([0, 1.8, 0]))]
    if ad == 'gogus':
        sag_on = yol[yol[:, 0] < m[0] - 4]
        return [('Meme ucu hizası', sag_on[np.argmax(sag_on[:, 2])] if len(sag_on) else on)]
    if ad == 'bel':
        return [('Son kaburga', yan + np.array([0.6, 4.5, 0])), ('Kalça kemiği', yan + np.array([0.6, -5.5, 0]))]
    if ad == 'karin':
        return [('Göbek deliği', on)]
    if ad == 'kalca':
        return [('Kalçanın en çıkıntılı yeri', yan)]
    if ad == 'kol':
        return [('Omuz ile dirseğin ortası', yol[np.argmax(yol[:, 2])])]
    if ad == 'uyluk':
        return [('Kalça kıvrımının hemen altı', on)]
    if ad == 'baldir':
        return [('Baldırın en kalın yeri', on)]
    if ad == 'omuz':
        return [('Omuz başı', yan)]
    if ad == 'onkol':
        return [('Dirseğin hemen altı', on)]
    if ad == 'bilek':
        return [('Bilek kemiğinin hemen üstü', on)]
    return []


# ---------------------------------------------------------------- varyant çözücü
def varyant(govde, cins, hedef_bki, kayit=print, baslangic=None):
    """Hedef BKİ için şekil: çevre hedefleri bölgeleri başvuru eğrisine oturtur (Newton), kilo makrosu
    kalan yerleri (yüz, sırt, ön kol) doldurur. Karın çıkıntısı BKİ ile sabit oranda verilir (çözülmez);
    BKİ'nin kendisi zorlanmaz, mesh hacminden ölçülür ve doğrulamada karşılaştırılır."""
    hedefler = {b: referans(cins, b, hedef_bki) for b in OLCU_HEDEF}
    karin = KARIN_UST[cins] * float(np.clip((hedef_bki - 24) / 18, 0, 1))
    # Sürekli çözüm: bir önceki seviyenin ağırlıklarından başla (komşu seviyeler birbirine benzer kalır)
    olcu = dict(baslangic) if baslangic else {b: 0.0 for b in OLCU_HEDEF}
    COZ = list(OLCU_HEDEF)

    def vektor(r):
        return np.array([r[b]['cevre'] for b in COZ])

    def uygula(x, kilo):
        return govde.sekil(cins, kilo, {b: x[i] for i, b in enumerate(OLCU_HEDEF)}, karin)

    def coz(kilo):
        """Newton: J[i, j] = j. hedefin i. bölge çevresine etkisi (cm/birim), bir kez ölçülür."""
        nonlocal olcu
        x = np.array([olcu[b] for b in OLCU_HEDEF])
        # Bölgeye göre sınır: kalça daraltma + uyluk şişirme birlikte uylukta balon yapıyordu (V2); bacak dolgunluğu
        # büyük ölçüde kilo makrosundan gelir, uyluk/kalça hedefleri yalnızca ince ayar yapar
        sin = SINIR[cins]
        alt = np.array([sin.get(b, (-2.0, 2.5))[0] for b in OLCU_HEDEF])
        ust = np.array([sin.get(b, (-2.0, 2.5))[1] for b in OLCU_HEDEF])
        t = np.array([hedefler[b] for b in COZ])
        c0 = vektor(bolgeler(govde, uygula(x, kilo), cins, COZ))
        J = np.zeros((len(COZ), len(COZ)))
        for j in range(len(COZ)):
            x2 = x.copy(); x2[j] += 0.4
            J[:, j] = (vektor(bolgeler(govde, uygula(x2, kilo), cins, COZ)) - c0) / 0.4
        c = c0
        for _ in range(9):
            if np.abs(c - t).max() < 0.4:
                break
            # Sönümlü (Levenberg) adım, en çok 0,6 birim: kesit konumu değişince doğrusal varsayım bozulur
            dx = np.linalg.solve(J.T @ J + 4.0 * np.eye(len(COZ)), J.T @ (t - c))
            dx *= min(1.0, 0.6 / max(1e-9, np.abs(dx).max()))
            x = np.clip(x + dx, alt, ust)
            c = vektor(bolgeler(govde, uygula(x, kilo), cins, COZ))
        olcu = {b: float(x[i]) for i, b in enumerate(OLCU_HEDEF)}
        return uygula(x, kilo)

    # Kilo makrosu yüz, sırt ve ön kolu doldurur; çevreler ölçü hedefleriyle tam oturtulur.
    # BKİ'nin kendisi zorlanmaz: hacimden ölçülür ve doğrulamada başvuru BKİ'siyle karşılaştırılır.
    # Kadında yağ dağılımı daha çok makroya bırakılır (pazu hedefi tek başına kası şişirir)
    x1 = float(np.interp(hedef_bki, [18, 24, 30, 42], [0.2, 0.7, 1.1, 1.95] if cins == 'e' else [0.2, 0.75, 1.3, 2.2]))
    v = coz(x1)
    bki, kg = govde.bki(v, cins)
    son = bolgeler(govde, v, cins, COZ)
    for b in COZ:
        if abs(son[b]['cevre'] - hedefler[b]) > TOLERANS * hedefler[b]:
            kayit(f'  ! {cins} BKİ {hedef_bki}: {b} {son[b]["cevre"]:.1f} / {hedefler[b]:.1f}')
    kayit(f'  {cins} BKİ {hedef_bki}: kilo={x1:.2f} karın={karin:.2f} hacim BKİ={bki:.1f} ({kg:.1f} kg) '
          + ' '.join(f'{b}={w:+.2f}' for b, w in olcu.items()))
    return {'cins': cins, 'bki': hedef_bki, 'hacim_bki': bki, 'kg': kg, 'kilo': x1, 'olcu': dict(olcu),
            'karin': karin, 'v': v, 'bolge': bolgeler(govde, v, cins)}


# ---------------------------------------------------------------- yardımcılar
def obj_yaz(govde, v, yol):
    """Yalnızca gövde grubunu (helper/joint olmadan) yazar; render.py içe aktarır."""
    kullan = govde.govde_kose
    yeni = -np.ones(len(v), int)
    yeni[kullan] = np.arange(len(kullan))
    with open(yol, 'w', encoding='utf-8') as f:
        for p in v[kullan]:
            f.write(f'v {p[0]:.4f} {p[1]:.4f} {p[2]:.4f}\n')
        for y in govde.govde_yuz:
            f.write('f ' + ' '.join(str(yeni[i] + 1) for i in y) + '\n')


def tepe_normalleri(govde, v):
    n = np.zeros_like(v)
    for f in govde.govde_yuz:
        p = v[f]
        fn = np.cross(p[1] - p[0], p[2] - p[0])
        if len(f) == 4:
            fn = fn + np.cross(p[2] - p[0], p[3] - p[0])
        n[f] += fn
    return n / np.maximum(1e-9, np.linalg.norm(n, axis=1))[:, None]


def giysi_sinirlari(govde, v, cins, bolge):
    """Tene oturan şort (kadında + spor üstü) sınırları. Render'da her köşeye işaretli mesafe yazılır ve
    malzeme 0 eşiğinden kesilir: sınır yüz kenarını değil, düz bir çizgiyi izler."""
    H = BOY[cins]
    kasik = kasik_y(govde, v, H)
    g = {'sort': [round(kasik - 0.035 * H, 2), round(bolge['karin']['merkez'][1] - 0.02 * H, 2), round(0.17 * H, 2)]}
    if cins == 'k':
        y = bolge['gogus']['merkez'][1]
        yan = float(np.abs(bolge['gogus']['yol'][:, 0]).max()) - 1.0  # gövde yan sınırı; kollar dışarıda kalır
        g['ust'] = [round(y - 0.065 * H, 2), round(y + 0.025 * H, 2), round(yan, 2)]
    return g


def goz_kureleri(govde, v):
    """Göz yuvalarını dolduracak küreler (merkez, yarıçap)."""
    sonuc = []
    for t in ('l', 'r'):
        p = v[govde.eklem_kose[f'helper-{t}-eye']]
        m = p.mean(axis=0)
        sonuc.append((m, float(np.linalg.norm(p - m, axis=1).mean())))
    return sonuc


if __name__ == '__main__':
    import sys
    g = Govde()
    for c in (sys.argv[1:2] or ['e', 'k']):
        for b in ([int(x) for x in sys.argv[2:]] or HEDEF_BKI):
            x = varyant(g, c, b)
            print('   ', ' '.join(f"{k}={x['bolge'][k]['cevre']:.1f}/{referans(c, k, b):.0f}" for k in BOLGE_SIRA))
