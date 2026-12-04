// Beden takvimi (Z6-F5, PLAN_BEDEN2 s4 §4 F5): kilo verdikçe bir alt bedene ne zaman geçilir?
// Referans: docs/bilim/beden_takvim.py (koordinatör). Çekirdek `takvimHesapla` onunla birebir; vektör
// docs/bilim/beden-takvim-vektor.json (tarih ±1 gün). Gün = bugüne göre gün (0 = bugün, eksi = geçmiş).
//
// Model:
// 1) Kişisel oran b (cm/kg): bölge ölçümlerinin, ölçüm günündeki TREND kiloya karşı doğrusal regresyon eğimi;
//    yalnız n ≥ 3 ölçüm ve ölçümler arası trend kilo farkı ≥ 2 kg ise.
// 2) Fizyolojik sınır: b bölgenin [alt, üst] aralığına kırpılır.
// 3) Büzülme: w = min(0,7, max(0, (n − 2) / 10)); b_etkin = w·b + (1 − w)·b0.
// 4) Tahmin: cm(t) = c0 − b_etkin · (kg0 − kg_proj(t)); c0 son ölçüm, kg0 o günkü trend kilo.
// 5) Geçiş: cm(t) ≤ alt bedenin üst sınırı − 0,5 cm. Senaryolar (iyi / orta / kötü) → [erken, geç].
// 6) Trend kilo son 21 günde artıyorsa ya da 365 günde geçiş yoksa takvim yok.
import { anahtar, gunEkle, gunFarki } from './store.js';
import { trend as trendHesapla, hallYolu } from './calc.js';
import { araliklar, tabloSutunu } from './beden.js';

export const BOLGE = { // varsayılan oran (cm/kg) ve fizyolojik sınır; erkek / kadın
  gogus: { e: 0.7, k: 0.6, sinir: [0.3, 1.2] },
  bel: { e: 0.9, k: 0.8, sinir: [0.4, 1.5] },
  karin: { e: 1.0, k: 0.9, sinir: [0.5, 1.6] },
  pantolonBel: { e: 0.9, k: 0.8, sinir: [0.4, 1.5] },
  kalca: { e: 0.6, k: 0.8, sinir: [0.3, 1.2] },
};
export const PAY = 0.5;
export const TAKVIM = { enAzOlcum: 3, enAzKgFark: 2, wUst: 0.7, artisGun: 21, ufukGun: 365, enCokGecis: 2 };
// Senaryo bandı: "Hedefe yolculuk" kartındaki gibi hedefin %90'ını (iyi), tamamını (orta), %110'unu (kötü) yemek
export const SENARYO_ORAN = { iyi: 0.9, orta: 1, kotu: 1.1 };

const yuvarla = (x, b) => Math.round(x * 10 ** b) / 10 ** b;

export function egim(xs, ys) {
  const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  return sxx ? xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / sxx : null;
}

// olcumler: [[gün, cm]], trend: { gün: kg }. Döner: { oran (etkin), w, kisisel (null: varsayılan) }
export function oran(olcumler, trend, bolge, cins) {
  const b0 = BOLGE[bolge][cins === 'k' ? 'k' : 'e'];
  const kgs = olcumler.map(([g]) => trend[g]);
  if (olcumler.length < TAKVIM.enAzOlcum || Math.max(...kgs) - Math.min(...kgs) < TAKVIM.enAzKgFark) return { oran: b0, w: 0, kisisel: null };
  let b = egim(kgs, olcumler.map(([, c]) => c));
  if (b == null) return { oran: b0, w: 0, kisisel: null };
  const [lo, hi] = BOLGE[bolge].sinir;
  b = Math.min(hi, Math.max(lo, b));
  const w = Math.min(TAKVIM.wUst, Math.max(0, (olcumler.length - 2) / 10));
  return { oran: w * b + (1 - w) * b0, w, kisisel: b };
}

// Çekirdek (beden_takvim.py `gecisler` ile aynı). projeksiyon: { iyi, orta, kotu: [[gün, kg]] gün sıralı };
// bedenler: [[ad, alt, üst]] küçükten büyüğe. Döner: { durum: 'tamam' | 'uzak' | 'yok', … }
// simdiki (isteğe bağlı, ekran için): şimdiki bedenin indeksi verilirse geçişler ondan başlar (önerinin kalıp, kumaş ve
// geri bildirimle seçtiği beden; F5 çapraz inceleme). Verilmezse c0'ı içeren beden (beden_takvim.py ile aynı).
export function takvimHesapla({ olcumler, trend, projeksiyon, bedenler, bolge, cins, simdiki = null }) {
  const gunler = Object.keys(trend).map(Number).sort((a, b) => a - b);
  const sonGun = gunler.at(-1);
  const son21 = gunler.filter((g) => g >= sonGun - TAKVIM.artisGun).map((g) => trend[g]);
  if (son21.at(-1) - son21[0] > 0) return { durum: 'yok', neden: 'kilo artiyor' };
  const { oran: b, w, kisisel } = oran(olcumler, trend, bolge, cins);
  const [g0, c0] = olcumler.at(-1);
  const kg0 = trend[g0];
  // Şu anki beden: c0'ı içeren (üst sınırı c0'dan büyük ya da eşit olan ilk beden), yoksa en büyük
  let i = bedenler.findIndex(([, , u]) => c0 <= u);
  if (i < 0) i = bedenler.length - 1;
  if (simdiki != null && simdiki >= 0 && simdiki < bedenler.length) i = simdiki;
  const sonuc = { durum: 'tamam', oran: yuvarla(b, 4), w: yuvarla(w, 3), oranKisisel: kisisel == null ? null : yuvarla(kisisel, 4), simdiki: bedenler[i][0], gecisler: [] };
  for (let j = i - 1; j > Math.max(-1, i - 1 - TAKVIM.enCokGecis); j--) {
    const hedef = bedenler[j][2] - PAY;
    const tarih = {};
    for (const [sen, seri] of Object.entries(projeksiyon)) tarih[sen] = seri.find(([, kg]) => c0 - b * (kg0 - kg) <= hedef)?.[0] ?? null;
    if (tarih.orta == null) break;
    sonuc.gecisler.push({ beden: bedenler[j][0], hedefCm: yuvarla(hedef, 2), gun: tarih.orta, erken: tarih.iyi, gec: tarih.kotu });
  }
  if (!sonuc.gecisler.length) sonuc.durum = 'uzak';
  return sonuc;
}

// ---------- Uygulama verisinden girdi ----------
// Günlük trend kilo (calc.trend tartı günlerinde; arası doğrusal, ilk tartıdan önce ilk değer), bugüne göre gün → kg
export function gunlukTrend(tarti, bas, bugun) {
  const tr = trendHesapla(tarti);
  if (!tr.length) return null;
  const nok = tr.map((x) => [gunFarki(bugun, x.t), x.trend]);
  const kgAt = (g) => {
    if (g <= nok[0][0]) return nok[0][1];
    for (let k = 1; k < nok.length; k++) if (g <= nok[k][0]) { const [ga, a] = nok[k - 1], [gb, b2] = nok[k]; return a + ((b2 - a) * (g - ga)) / (gb - ga); }
    return nok.at(-1)[1];
  };
  const t = {};
  for (let g = Math.min(bas, nok[0][0]); g <= 0; g++) t[g] = kgAt(g);
  return t;
}

// Hall projeksiyonu (calc.hallYolu, haftalık noktalar) → gün gün [[gün, kg]], 1..ufuk; hedefe varınca kilo sabit kalır
export function hallProjeksiyonu(p, kg0, ufuk = TAKVIM.ufukGun) {
  const sonuc = {};
  for (const [sen, o] of Object.entries(SENARYO_ORAN)) {
    const { yol: haftalik, varis, son } = hallYolu(p, kg0, o, { gun: ufuk + 7 });
    // hallYolu hedefe vardığı günü yola eklemez (yalnız haftalık noktalar): varış noktası eklenir, sonra kilo sabit
    const yol = varis != null && haftalik.at(-1).g < varis ? [...haftalik, { g: varis, kg: son.kilo }] : haftalik;
    const kgAt = (g) => {
      for (let k = 1; k < yol.length; k++) if (g <= yol[k].g) { const a = yol[k - 1], b = yol[k]; return a.kg + ((b.kg - a.kg) * (g - a.g)) / (b.g - a.g); }
      return yol.at(-1).kg;
    };
    sonuc[sen] = Array.from({ length: ufuk }, (_, d) => [d + 1, kgAt(d + 1)]);
  }
  return sonuc;
}

// Bir bölge ve beden tablosu için takvim. s: store durumu; bolge: gogus | bel | karin | pantolonBel | kalca.
// Döner: takvimHesapla sonucu + her geçişe tarihler ({ tarih, erkenTarih, gecTarih }) ya da { durum: 'veriYok' }.
// simdikiAd: şimdiki beden adı (takvimHesapla simdiki); tabloda yoksa yok sayılır.
export function bedenTakvimi(s, bolge, tablo, { bugun = anahtar(), projeksiyon = null, simdikiAd = null } = {}) {
  if (!BOLGE[bolge]) return { durum: 'veriYok', neden: 'bolge' };
  const sut = tabloSutunu(tablo, bolge) || bolge;
  const ar = araliklar(tablo, sut);
  if (!ar) return { durum: 'veriYok', neden: 'tablo' };
  const bedenler = tablo.bedenler.map((b, k) => (ar[k] ? [b.ad, ar[k][0], ar[k][1]] : null)).filter(Boolean);
  const olcumler = (s.olcum || []).filter((o) => o[bolge] != null && o.t <= bugun).map((o) => [gunFarki(bugun, o.t), +o[bolge]]);
  const tarti = (s.tarti || []).filter((x) => x.t <= bugun);
  if (!olcumler.length || !tarti.length || bedenler.length < 2) return { durum: 'veriYok', neden: !olcumler.length ? 'olcum' : !tarti.length ? 'tarti' : 'tablo' };
  const trend = gunlukTrend(tarti, olcumler[0][0], bugun);
  const proj = projeksiyon || hallProjeksiyonu(s.profil, trend[0]);
  const si = simdikiAd != null ? bedenler.findIndex((b) => b[0] === simdikiAd) : -1;
  const r = takvimHesapla({ olcumler, trend, projeksiyon: proj, bedenler, bolge, cins: s.profil?.cinsiyet === 'k' ? 'k' : 'e', simdiki: si >= 0 ? si : null });
  if (r.gecisler) for (const x of r.gecisler) Object.assign(x, { tarih: gunEkle(bugun, x.gun), erkenTarih: x.erken != null ? gunEkle(bugun, x.erken) : null, gecTarih: x.gec != null ? gunEkle(bugun, x.gec) : null });
  return { ...r, olcumSayisi: olcumler.length };
}
