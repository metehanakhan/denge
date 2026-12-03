// Denge — enerji motoru 2.0 (saf işlevler, store'a dokunmaz). docs/bilim/referans.py'nin birebir JS karşılığı;
// tests/enerji.test.mjs docs/bilim/enerji-vektor.json'daki değerleri tutturur. Gerekçe: docs/bilim/BILIM_PLANI.md.
// Koordinatör hazırladı (1 Aralık gecesi); calc.js entegrasyonu Prompt M'de.

const KJ = 1 / 4.184;
export const RHO_F = 39500 * KJ; // yağ dokusu ≈ 9441 kcal/kg
export const RHO_L = 7600 * KJ; // yağsız doku ≈ 1816 kcal/kg
export const RHO_G = 17600 * KJ; // glikojen ≈ 4207 kcal/kg
const GAM_F = 13 * KJ, GAM_L = 92 * KJ; // dinlenme harcaması katsayıları (kcal/kg/gün)
const ETA_F = 750 * KJ, ETA_L = 960 * KJ; // doku yapım/yıkım maliyeti (kcal/kg)
const B_TEF = 0.1, B_AT = 0.14, TAU_AT = 14;
const C_FORBES = (10.4 * RHO_L) / RHO_F; // ≈ 2,0 kg; enerji paylaşımı p = C / (C + F)
const SU_G = 2.7, G0 = 0.5; // glikojenle depolanan su (g/g), başlangıç glikojeni (kg)

export const mifflin = (kg, boy, yas, erkek) => 10 * kg + 6.25 * boy - 5 * yas + (erkek ? 5 : -161);
export function navy(erkek, boy, bel, boyun, kalca) {
  if (erkek) return 495 / (1.0324 - 0.19077 * Math.log10(bel - boyun) + 0.15456 * Math.log10(boy)) - 450;
  return 495 / (1.29579 - 0.35004 * Math.log10(bel + kalca - boyun) + 0.221 * Math.log10(boy)) - 450;
}
export const rfm = (erkek, boy, bel) => 64 - (20 * boy) / bel + (erkek ? 0 : 12);
export const deurenberg = (bki, yas, erkek) => 1.2 * bki + 0.23 * yas - 10.8 * (erkek ? 1 : 0) - 5.4;

// Yağ oranı: ölçü varsa Navy ile RFM'nin ortalaması (6 puandan fazla ayrışırsa RFM), yoksa Deurenberg.
export function yagOrani({ erkek, boy, kilo, yas, bel, boyun, kalca }) {
  const bki = kilo / (boy / 100) ** 2;
  if (!bel) return { oran: deurenberg(bki, yas, erkek), yontem: 'deurenberg' };
  const r = rfm(erkek, boy, bel);
  const n = boyun && (erkek || kalca) && bel - boyun > 0 ? navy(erkek, boy, bel, boyun, kalca) : null;
  if (n == null || !Number.isFinite(n)) return { oran: r, yontem: 'rfm', rfm: r };
  if (Math.abs(n - r) > 6) return { oran: r, yontem: 'rfm', rfm: r, navy: n, ayrisma: true };
  return { oran: (n + r) / 2, yontem: 'ortalama', rfm: r, navy: n };
}

// Kilo değişiminin enerji yoğunluğu (kcal/kg); Forbes: dL/dF = 10,4 / F. F bilinmiyorsa 7700.
export const kgEnerji = (F) => (F > 0 ? (RHO_F * F + RHO_L * 10.4) / (F + 10.4) : 7700);

// Dinamik kilo modeli (Hall ve ark. Lancet 2011). Projeksiyon için; günlük adım.
export class Hall {
  constructor({ kilo, boy, yas, erkek, pal, yagYuzde, karbOran = 0.5 }) {
    this.F = (kilo * yagYuzde) / 100; this.G = G0; this.L = kilo - this.F - G0 * (1 + SU_G);
    this.rmr0 = mifflin(kilo, boy, yas, erkek); this.ei0 = pal * this.rmr0;
    this.delta = (((1 - B_TEF) * pal - 1) * this.rmr0) / kilo;
    this.K = this.rmr0 - GAM_F * this.F - GAM_L * this.L;
    this.ci0 = karbOran * this.ei0; this.kG = this.ci0 / G0 ** 2; this.AT = 0;
  }
  get kilo() { return this.F + this.L + this.G * (1 + SU_G); }
  // Bu kiloda dengede kalmak için gereken alım (TEF dahil, uyum sıfır): bakım kalorisi.
  bakim() { return (this.K + GAM_F * this.F + GAM_L * this.L + this.delta * this.kilo) / (1 - B_TEF); }
  gun(ei, ci) {
    const dG = (ci - this.kG * this.G ** 2) / RHO_G;
    const E = ei - (this.K + GAM_F * this.F + GAM_L * this.L + this.delta * this.kilo + B_TEF * ei + this.AT) - RHO_G * dG;
    const p = C_FORBES / (C_FORBES + this.F);
    const X = E / (1 + (ETA_F * (1 - p)) / RHO_F + (ETA_L * p) / RHO_L);
    this.F += ((1 - p) * X) / RHO_F; this.L += (p * X) / RHO_L; this.G += dG;
    this.AT += (B_AT * (ei - this.ei0) - this.AT) / TAU_AT;
  }
}

// Uyarlanabilir harcama: 2 durumlu Kalman filtresi.
// Durum: W = su dalgası ayıklanmış doku kilosu, T = YAZILAN kaloriyle denk günlük harcama (eksik yazmayı kendiliğinden telafi eder).
export const KALMAN = { q_T: 18, r: 0.6, imp_sd: 0.25, log_sd: 0.08, P_W: 1, P_T: 350, egim: 24 };
// gunler: [{ yazilan: kcal | null, tarti: kg | null }] tarih sırasıyla, gün atlamadan. Dönen: her gün { T, T_sd, W, yenilik }.
export function kalman(gunler, formul, yag0, ayar = KALMAN) {
  const a_ = ayar;
  const ilk = gunler.find((g) => g.tarti != null);
  if (!ilk) return gunler.map(() => ({ T: formul, T_sd: a_.P_T, W: null }));
  let W = ilk.tarti, T = formul, F = yag0;
  let P00 = a_.P_W ** 2, P01 = 0, P10 = 0, P11 = a_.P_T ** 2;
  const son = [], out = [];
  for (const g of gunler) {
    const rho = kgEnerji(Math.max(F, 5));
    let eiK, qW;
    if (g.yazilan == null) {
      // Y3 (GEMINI_DEGERLENDIRME, referans.py `hs`): boş gün aynı türden (hafta içi / hafta sonu) son 4 kaydın
      // ortalamasıyla doldurulur; o türden kayıt yoksa ya da gün türü verilmediyse eski davranış: son 7 kayıt.
      // Hafta sonu daha çok yenip yazılmadığında harcamanın düşük tahmin edilmesini önler.
      let l = g.hs == null ? [] : son.filter((x) => x.hs === g.hs).slice(-4);
      if (!l.length) l = son.slice(-7);
      eiK = l.length ? l.reduce((x, y) => x + y.v, 0) / l.length : T; qW = ((a_.imp_sd * eiK) / rho) ** 2;
    } else { eiK = g.yazilan; son.push({ v: g.yazilan, hs: g.hs }); qW = ((a_.log_sd * g.yazilan) / rho) ** 2; }
    const dW = (eiK - T) / rho;
    W += dW; T += a_.egim * dW; F += dW * (F / (F + 10.4));
    const a = -1 / rho;
    const A00 = 1, A01 = a, A10 = a_.egim, A11 = 1 + a_.egim * a;
    // P = A P Aᵀ + Q
    const B00 = A00 * P00 + A01 * P10, B01 = A00 * P01 + A01 * P11, B10 = A10 * P00 + A11 * P10, B11 = A10 * P01 + A11 * P11;
    P00 = B00 * A00 + B01 * A01 + qW; P01 = B00 * A10 + B01 * A11; P10 = B10 * A00 + B11 * A01; P11 = B10 * A10 + B11 * A11 + a_.q_T ** 2;
    let yenilik = null;
    if (g.tarti != null) {
      const S = P00 + (g.r ?? a_.r) ** 2, inn = g.tarti - W; // g.r: o günün ölçüm gürültüsü (ör. diyetin ilk 2 haftası: su/glikojen)
      yenilik = inn / Math.sqrt(S);
      if (Math.abs(yenilik) <= 4 || g.zorla) { // 4σ dışı tartı filtreye girmez (olağandışı tartı)
        const K0 = P00 / S, K1 = P10 / S;
        W += K0 * inn; T += K1 * inn;
        const n00 = (1 - K0) * P00, n01 = (1 - K0) * P01, n10 = P10 - K1 * P00, n11 = P11 - K1 * P01;
        P00 = n00; P01 = n01; P10 = n10; P11 = n11;
      }
    }
    out.push({ T, T_sd: Math.sqrt(Math.max(P11, 0)), W, yenilik });
  }
  return out;
}

// Güven: T_sd < 120 yüksek, < 220 orta, değilse düşük.
export const guvenDuzeyi = (sd) => (sd < 120 ? 'yuksek' : sd < 220 ? 'orta' : 'dusuk');
