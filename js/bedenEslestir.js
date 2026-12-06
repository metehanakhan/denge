// Ürün tablosunu "referans kıyafetim" ile eşleştirme (Z6-F4). Saf işlevler.
// Kaynak: docs/PLAN_BEDEN2.md F4, BEDEN2.md §4 (bolluk payı) ve §5, PANTOLON_REHBERI §1 (pantolon alanları).
//
// Referans kıyafet (sevdiğin kıyafetten düz zeminde ölçülür, saklanırken çevreye çevrilir):
//   üst (tişört, gömlek): gogus = koltuk altı genişliği × 2, boy; gömlekte omuz, kol
//   pantolon: bel = düz × 2, uyluk = düz × 2, paca = paça ağzı düz genişliği (yarım), icBacak, onAg
// Tablo değerleri bedenAyristir.tabloAyristir çıktısıdır; yarım sütunlar çevreye çevrilir (paça yarım kalır).
import { YARIM_ESIK } from './bedenAyristir.js';
import { pacadanKalip, PANTOLON_KALIPLARI } from './pantolonKalip.js';

export const AGIRLIK = {
  ust: { gogus: 2, boy: 1, omuz: 1, kol: 1 },
  pantolon: { bel: 2, uyluk: 2, paca: 1, icBacak: 1, onAg: 1 },
};
const UST_TURLER = ['ust', 'gomlek', 'dis', 'takim'];
const grup = (tur) => (UST_TURLER.includes(tur) ? 'ust' : 'pantolon');
export const ESNEK_TOLERANS = 1;     // cm: kumaş esnekse her ölçüde bu kadar fark yok sayılır
const UZUNLUK = ['boy', 'icBacak', 'kol', 'onAg', 'disBacak'];
const AD = { gogus: 'göğüs', bel: 'bel', kalca: 'kalça', uyluk: 'uyluk', paca: 'paça', icBacak: 'iç bacak', onAg: 'ön ağ', boy: 'boy', omuz: 'omuz', kol: 'kol' };

// Tablo satırının ölçülerini karşılaştırılabilir tek sayıya çevir (aralık orta noktası; yarım → çevre; paça yarım)
export function satirDegerleri(tablo, satir) {
  const yarim = Object.fromEntries((tablo.sutunlar || []).map((c) => [c.olcu, c.yarim]));
  const o = {};
  for (const [k, v] of Object.entries(satir.olcu || {})) {
    if (!v) continue;
    let x = (v[0] + v[1]) / 2;
    if (k === 'paca') x = yarim.paca === false ? x / 2 : x;
    else if (YARIM_ESIK[k] && yarim[k]) x *= 2;
    o[k] = Math.round(x * 10) / 10;
  }
  return o;
}

// Fark etiketi: |d| ≤ 1,5 tam olur; 4'e kadar "biraz", üstü tam sıfat
export function farkEtiketi(olcu, d) {
  if (Math.abs(d) <= 1.5) return 'tam olur';
  const uz = UZUNLUK.includes(olcu);
  const sifat = d > 0 ? (uz ? 'uzun' : 'bol') : (uz ? 'kısa' : 'dar');
  return Math.abs(d) <= 4 ? `biraz ${sifat}` : sifat;
}

export const farkSayisi = (d) => {
  const r = Math.round(d * 10) / 10;
  const m = String(Math.abs(r)).replace('.', ',');
  return r > 0 ? `+${m}` : r < 0 ? `−${m}` : '0';
};

// Z6-F4 sonuç satırları: ağırlığa göre sıralı { olcu, ad, fark, sayi, etiket }; metin "göğüs +1 cm (tam olur)"
export function farkSatirlari(farklar, tur = 'ust') {
  const w = AGIRLIK[grup(tur)];
  return Object.entries(farklar)
    .sort((a, b) => (w[b[0]] || 0) - (w[a[0]] || 0))
    .map(([k, d]) => ({ olcu: k, ad: AD[k] || k, fark: d, sayi: farkSayisi(d), etiket: farkEtiketi(k, d), metin: `${AD[k] || k} ${farkSayisi(d)} cm (${farkEtiketi(k, d)})` }));
}

// "göğüs +1 cm (tam olur), boy −2 cm (biraz kısa)"
export function farkMetni(farklar, tur = 'ust') {
  return farkSatirlari(farklar, tur).map((x) => x.metin).join(', ');
}

// Tek satır ↔ referans: farklar (ürün − referans) ve ağırlıklı uzaklık (cm)
export function karsilastir(urun, referans, { tur = 'ust', esnek = false } = {}) {
  const w = AGIRLIK[grup(tur)];
  const tol = esnek ? ESNEK_TOLERANS : 0;
  const farklar = {};
  let top = 0, agir = 0;
  for (const [k, a] of Object.entries(w)) {
    if (urun[k] == null || referans[k] == null) continue;
    const d = Math.round((urun[k] - referans[k]) * 10) / 10;
    farklar[k] = d;
    top += a * Math.max(0, Math.abs(d) - tol);
    agir += a;
  }
  return { farklar, uzaklik: agir ? Math.round((top / agir) * 100) / 100 : null };
}

// Bütün bedenler: en yakından uzağa. Pantolonda en yakın bedenin paçasından kalıp tahmini (F7 kartı).
export function referansEslestir(tablo, referans, { tur = 'ust', esnek = false } = {}) {
  const sonuc = (tablo.bedenler || [])
    .map((b) => {
      const urun = satirDegerleri(tablo, b);
      return { beden: b.beden, urun, ...karsilastir(urun, referans, { tur, esnek }) };
    })
    .filter((x) => x.uzaklik != null)
    .sort((a, b) => a.uzaklik - b.uzaklik);
  if (!sonuc.length) return { sonuc, en: null, metin: null, kalip: null };
  const en = sonuc[0];
  return {
    sonuc,
    en: en.beden,
    metin: farkMetni(en.farklar, tur),
    kalip: grup(tur) === 'pantolon' && en.urun.paca != null ? pacadanKalip(en.urun.paca) : null,
  };
}

// Hızlı 2 sayı (ana yol): tişörtte göğüs ve boy, pantolonda bel ve iç bacak.
// enMi verilmezse: göğüs < 70 ya da pantolon beli < 60 → "en" (düz) varsayılır ve sorulur.
export function ikiSayi(tur, a, b, { enMi } = {}) {
  const ust = grup(tur) === 'ust';
  const esik = ust ? YARIM_ESIK.gogus : YARIM_ESIK.bel;
  const en = enMi ?? (a < esik);
  const ilk = en ? a * 2 : a;
  const urun = ust ? { gogus: ilk, boy: b } : { bel: ilk, icBacak: b };
  return { urun, enVarsayildi: enMi == null && a < esik, sor: enMi == null && a < esik };
}

// Referans yoksa: vücut ölçüsü + bolluk payı (BEDEN2 §4 orta değerleri; pantolonda uyluk ve paça F7 kalıbından).
export const BOLLUK_UST = { dar: 5, normal: 10, rahat: 14, oversize: 22 };
export const BOLLUK_PANTOLON_BEL = { dar: 1, normal: 3, rahat: 5 };
const KALIP_UYLUK = { skinny: 1, slim: 3, 'slim-tapered': 5, regular: 7, athletic: 10, relaxed: 12, baggy: 18 };
const KALIBA = { dar: 'slim', normal: 'regular', rahat: 'relaxed' };
export function vucuttanReferans(vucut, tur, kalip = 'normal') {
  if (grup(tur) === 'ust') {
    if (vucut.gogus == null) return null;
    return { gogus: vucut.gogus + (BOLLUK_UST[kalip] ?? BOLLUK_UST.normal), kaynak: 'vucut' };
  }
  const k = KALIBA[kalip] || kalip;
  const belPay = BOLLUK_PANTOLON_BEL[kalip] ?? (['skinny', 'slim', 'slim-tapered'].includes(k) ? 1 : ['relaxed', 'baggy'].includes(k) ? 5 : 3);
  const kk = PANTOLON_KALIPLARI.find((x) => x.id === k) || PANTOLON_KALIPLARI.find((x) => x.id === 'regular');
  const r = { kaynak: 'vucut', kalip: kk.id };
  if (vucut.pantolonBel != null) r.bel = vucut.pantolonBel + belPay;
  if (vucut.uyluk != null) r.uyluk = vucut.uyluk + KALIP_UYLUK[kk.id];
  if (vucut.icBacak != null) r.icBacak = vucut.icBacak;
  r.paca = (kk.paca[0] + kk.paca[1]) / 2;
  return r;
}
