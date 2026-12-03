// Giysi ölçülerim (Z6-F1, PLAN_BEDEN2 s4 §4 F1; BEDEN2 §2): vücut ölçüleriyle karışmayan, yalnız giysi bedeni için
// alınan ölçüler. Veri: s.giysiOlcu = { alan: [{ t, deger }] } (tarihe göre sıralı, günde bir kayıt).
// Tek kaynak: uyluk ve pazu Ölçüm sekmesindeki `uyluk` ve `kol` bölgeleridir, burada kopyası tutulmaz.
// Pantolon beli ve iç bacak zaten Ölçüm'deki giyim bölgeleri (content.js `giyim: true`).
// Z6-Aksesuar alanları (ayak, baş, el, parmak, bilek, alt göğüs) bu fazda yok.
// Alan tanımı ve normalize store.js'te (veri göçü ilk yüklemede yeni modül getirmesin); burada yeniden dışa aktarılır
import { GIYSI_ALANLARI, GIYSI_ID, giysiNormalize } from './store.js';

export { GIYSI_ALANLARI, GIYSI_ID, giysiNormalize };
// Ölçüm sekmesinden okunan ortak alanlar: giysi adı → Ölçüm bölgesi
export const ORTAK_ALANLAR = { uyluk: 'uyluk', pazu: 'kol' };
const alanBul = (id) => GIYSI_ALANLARI.find((a) => a.id === id);
const tarihMi = (t) => typeof t === 'string' && /^\d{4}-\d\d-\d\d$/.test(t);

// Kayıt: aynı gün varsa üstüne yazılır. Geçersizse false.
export function giysiKaydet(s, id, deger, t) {
  const a = alanBul(id);
  const d = typeof deger === 'string' ? +deger.replace(',', '.') : deger;
  if (!a || !tarihMi(t) || !Number.isFinite(d) || d < a.aralik[0] || d > a.aralik[1]) return false;
  s.giysiOlcu ??= {};
  const l = (s.giysiOlcu[id] || []).filter((x) => x.t !== t);
  l.push({ t, deger: Math.round(d * 10) / 10 });
  s.giysiOlcu[id] = l.sort((x, y) => (x.t < y.t ? -1 : 1));
  return true;
}
export function giysiSil(s, id, t) {
  if (!s.giysiOlcu?.[id]) return;
  s.giysiOlcu[id] = s.giysiOlcu[id].filter((x) => x.t !== t);
  if (!s.giysiOlcu[id].length) delete s.giysiOlcu[id];
}

// Son değerler: { omuzGenisligi, kolBoyu, disBacak, uyluk, pazu } → { deger, t } (ortaklar Ölçüm'den)
export function sonGiysi(s) {
  const o = {};
  for (const id of GIYSI_ID) { const x = s.giysiOlcu?.[id]?.at(-1); if (x) o[id] = { deger: x.deger, t: x.t }; }
  for (const [ad, bolge] of Object.entries(ORTAK_ALANLAR)) {
    const x = (s.olcum || []).filter((k) => k[bolge] != null && k[bolge] !== '').at(-1);
    if (x) o[ad] = { deger: +x[bolge], t: x.t };
  }
  return o;
}

// Türün şart ölçüleri (BEDEN2 §2, en çok 3): "Ölçülerim %N tamam" yalnız bunları sayar.
export const SART_OLCULER = {
  ust: ['gogus'],
  gomlek: ['boyun', 'gogus'],
  dis: ['gogus'],
  pantolon: ['pantolonBel', 'kalca'],
  jean: ['pantolonBel', 'icBacak'],
  takim: ['gogus', 'pantolonBel'],
};
// olcu: { gogus, pantolonBel, … } (cm). Döner: { yuzde, tamam: [], eksik: [] }
export function olcuTamamlik(tur, olcu) {
  const l = SART_OLCULER[tur] || [];
  const tamam = l.filter((m) => olcu[m] != null && olcu[m] !== '');
  return { yuzde: l.length ? Math.round((tamam.length / l.length) * 100) : 100, tamam, eksik: l.filter((m) => !tamam.includes(m)) };
}

// CSV satırları (rapor.js csvDosyalari): Tarih; Ölçü; Değer (cm)
export function giysiCsvSatirlari(s) {
  const l = [];
  for (const a of GIYSI_ALANLARI) for (const x of s.giysiOlcu?.[a.id] || []) l.push([x.t, a.ad, x.deger]);
  return [['Tarih', 'Ölçü', 'Değer (cm)'], ...l.sort((a, b) => a[0].localeCompare(b[0]))];
}
