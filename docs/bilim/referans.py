"""Denge enerji motoru 2.0 — KOORDİNATÖR REFERANS UYGULAMASI (Python). js/enerji.js bunu birebir taşır;
tests/enerji.test.mjs, tests/enerji-vektor.json'daki değerleri ±1 kcal / ±0,01 kg içinde tutturmalı.
Kaynaklar: Hall ve ark. Lancet 2011 (+ web eki); Forbes 1987 / Hall 2007; Woolcott & Bergman 2018 (RFM); Hodgdon & Beckett 1984 (Navy)."""
import math, statistics as st
KJ = 1/4.184
RHO_F, RHO_L, RHO_G = 39500*KJ, 7600*KJ, 17600*KJ   # kcal/kg: yağ 9441, yağsız 1816, glikojen 4207
GAM_F, GAM_L = 13*KJ, 92*KJ                           # dinlenme harcaması katsayıları kcal/kg/gün
ETA_F, ETA_L = 750*KJ, 960*KJ                         # doku yapım/yıkım maliyeti kcal/kg
B_TEF, B_AT, TAU_AT = 0.10, 0.14, 14.0
C_FORBES = 10.4*RHO_L/RHO_F                           # ≈ 2,0 kg
SU_G, G0 = 2.7, 0.5

def mifflin(kg, boy, yas, erkek): return 10*kg + 6.25*boy - 5*yas + (5 if erkek else -161)
def navy(erkek, boy, bel, boyun, kalca=None):
    if erkek: return 495/(1.0324-0.19077*math.log10(bel-boyun)+0.15456*math.log10(boy))-450
    return 495/(1.29579-0.35004*math.log10(bel+kalca-boyun)+0.22100*math.log10(boy))-450
def rfm(erkek, boy, bel): return 64-20*boy/bel+(0 if erkek else 12)
def deurenberg(bki, yas, erkek): return 1.2*bki+0.23*yas-10.8*(1 if erkek else 0)-5.4   # ölçü yoksa
def kg_enerji(F):
    """Kilo değişiminin enerji yoğunluğu (kcal/kg). Forbes: dL/dF = 10,4/F."""
    return (RHO_F*F + RHO_L*10.4)/(F+10.4)

class Hall:
    """Dinamik kilo modeli (projeksiyon). Günlük adım."""
    def __init__(s, kg, boy, yas, erkek, pal, yag_yuzde, karb_oran=0.5):
        s.F = kg*yag_yuzde/100; s.G = G0; s.L = kg - s.F - G0*(1+SU_G)
        s.rmr0 = mifflin(kg, boy, yas, erkek); s.ei0 = pal*s.rmr0
        s.delta = ((1-B_TEF)*pal-1)*s.rmr0/kg
        s.K = s.rmr0 - GAM_F*s.F - GAM_L*s.L
        s.ci0 = karb_oran*s.ei0; s.kG = s.ci0/G0**2; s.AT = 0.0
    @property
    def bw(s): return s.F + s.L + s.G*(1+SU_G)
    def gun(s, ei, ci):
        dG = (ci - s.kG*s.G**2)/RHO_G
        E = ei - (s.K + GAM_F*s.F + GAM_L*s.L + s.delta*s.bw + B_TEF*ei + s.AT) - RHO_G*dG
        p = C_FORBES/(C_FORBES+s.F)
        X = E/(1 + ETA_F*(1-p)/RHO_F + ETA_L*p/RHO_L)
        s.F += (1-p)*X/RHO_F; s.L += p*X/RHO_L; s.G += dG
        s.AT += (B_AT*(ei-s.ei0) - s.AT)/TAU_AT

# Uyarlanabilir harcama: 2 durumlu Kalman filtresi. Durum: W (doku kilosu), T (YAZILAN kaloriyle denk harcama).
KALMAN = dict(q_T=18.0, r=0.6, imp_sd=0.25, log_sd=0.08, P_W=1.0, P_T=350.0, egim=24.0)
def kalman(gunler, formul, yag0, ayar=KALMAN):
    """gunler: [{'yazilan': kcal|None, 'tarti': kg|None, 'hs': bool (isteğe bağlı: hafta sonu)}] tarih sırasıyla, gün atlamadan (kayıtsız gün = None).
    Dönen: her gün için {'T','T_sd','W'}."""
    a_ = ayar; W = next(g['tarti'] for g in gunler if g['tarti'] is not None); T = formul
    P = [[a_['P_W']**2, 0.0], [0.0, a_['P_T']**2]]; F = yag0; son = []; out = []
    for g in gunler:
        rho = kg_enerji(max(F, 5.0)); ei = g['yazilan']
        hs = g.get('hs')  # hafta sonu mu (Cmt/Paz)? Verilmediyse eski davranış
        if ei is None:
            if hs is None: l = [x for x, _ in son][-7:]
            else: l = [x for x, h in son if h == hs][-4:] or [x for x, _ in son][-7:]
            ei_k = st.mean(l) if l else T; qW = (a_['imp_sd']*ei_k/rho)**2
        else:
            ei_k = ei; son.append((ei, hs)); qW = (a_['log_sd']*ei/rho)**2
        dW = (ei_k - T)/rho
        W += dW; T += a_['egim']*dW; F += dW*(F/(F+10.4))
        a = -1/rho; A = [[1, a], [a_['egim'], 1 + a_['egim']*a]]
        AP = [[sum(A[i][m]*P[m][j] for m in range(2)) for j in range(2)] for i in range(2)]
        P = [[sum(AP[i][m]*A[j][m] for m in range(2)) for j in range(2)] for i in range(2)]
        P[0][0] += qW; P[1][1] += a_['q_T']**2
        if g['tarti'] is not None:
            S = P[0][0] + a_['r']**2; K0 = P[0][0]/S; K1 = P[1][0]/S; inn = g['tarti'] - W
            W += K0*inn; T += K1*inn
            P = [[(1-K0)*P[0][0], (1-K0)*P[0][1]], [P[1][0]-K1*P[0][0], P[1][1]-K1*P[0][1]]]
        out.append({'T': T, 'T_sd': math.sqrt(max(P[1][1], 0)), 'W': W})
    return out
