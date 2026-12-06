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

// ---------- Z6-F4 Referans kıyafetlerim (Giysi ölçülerim altında) ----------
// Saklama, doğrulama ve liste özeti burada: beden asistanı (ve hikâyelerin bedenEkran zinciri) bu modülü zaten yükler,
// "Bu ürüne bak" hesapları (bedenUrun.js) ve ekranları (bedenUrunEkran.js) ise yalnız dokununca gelir.
export const UB_TURLER = [{ id: 'ust', ad: 'Üst' }, { id: 'pantolon', ad: 'Pantolon' }];
// Beden asistanının türünden ekranın tür çipine: gömlek, dış giyim, takım → üst; jean → pantolon
export const ubGrup = (tur) => (['pantolon', 'jean'].includes(tur) ? 'pantolon' : 'ust');
export const HATA_METNI = {
  harf: 'Yalnız sayı yaz (ör. 52 ya da 52,5)',
  sifir: 'Sıfırdan büyük bir sayı yaz',
  kucuk: 'Bu sayı çok küçük; ürün tablosuna yeniden bak',
  buyuk: 'Bu sayı çok büyük; fazladan bir rakam olabilir',
};

// ---------- Referans kıyafetlerim ----------
// Saklama: s.beden.referans = [{ id, ad, tur: 'ust' | 'pantolon', olcu: { … } }] (küçük JSON; en çok 20 kıyafet).
// Ölçüler düz zeminde alınır; genişlikler (göğüs, bel, uyluk) çevre olarak saklanır (en × 2), paça yarım kalır
// (bedenEslestir sözleşmesi). Ekleme 4 sayı + ad: üstte göğüs eni ve boy şart, omuz ve kol isteğe bağlı;
// pantolonda bel eni ve iç bacak şart, uyluk eni ve paça eni isteğe bağlı (PLAN_BEDEN2 F4, PANTOLON_REHBERI §1).
export const REF_SINIR = 20;
export const AD_SINIR = 40;
export const REF_ALANLAR = {
  ust: [
    { id: 'gogus', ad: 'Göğüs eni', not: 'Koltuk altından koltuk altına', carp: 2, sart: true, aralik: [25, 100] },
    { id: 'boy', ad: 'Boy', not: 'Yakadan etek ucuna, arkadan', sart: true, aralik: [40, 120] },
    { id: 'omuz', ad: 'Omuz', not: 'Omuz dikişinden dikişe', aralik: [30, 75] },
    { id: 'kol', ad: 'Kol boyu', not: 'Omuz dikişinden kol ucuna', aralik: [10, 95] },
  ],
  pantolon: [
    { id: 'bel', ad: 'Bel eni', not: 'Düğmeli, bir uçtan öbür uca', carp: 2, sart: true, aralik: [25, 100] },
    { id: 'icBacak', ad: 'İç bacak', not: 'Ağ dikişinden paça ucuna', sart: true, aralik: [40, 120] },
    { id: 'uyluk', ad: 'Uyluk eni', not: 'Ağın hemen altından', carp: 2, aralik: [15, 50] },
    { id: 'paca', ad: 'Paça eni', not: 'Paça ağzı, düz', aralik: [8, 40] },
  ],
};

// Saklanan biçimi doğrula (yedekten ya da elle düzenlenmiş veriden gelebilir): bozuk kayıt atılır
export function referansNormalize(liste) {
  if (!Array.isArray(liste)) return [];
  const sonuc = [];
  for (const r of liste) {
    if (!r || typeof r !== 'object' || !REF_ALANLAR[r.tur] || typeof r.id !== 'string' || !r.id) continue;
    const ad = String(r.ad ?? '').trim().slice(0, AD_SINIR);
    if (!ad || !r.olcu || typeof r.olcu !== 'object') continue;
    const olcu = {};
    for (const a of REF_ALANLAR[r.tur]) {
      const v = r.olcu[a.id];
      const [lo, hi] = a.aralik.map((x) => x * (a.carp || 1));
      if (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi) olcu[a.id] = Math.round(v * 10) / 10;
    }
    if (REF_ALANLAR[r.tur].some((a) => a.sart && olcu[a.id] == null)) continue;
    sonuc.push({ id: r.id, ad, tur: r.tur, olcu });
    if (sonuc.length >= REF_SINIR) break;
  }
  return sonuc;
}
export const referanslar = (s, grup = null) => referansNormalize(s?.beden?.referans).filter((r) => !grup || r.tur === grup);

// Ekleme: degerler = { gogus: '52', boy: '72', … } (düz ölçüler, ham). Döner { tamam, hata, hatalar, kayit }.
export function referansEkle(s, { ad, tur, degerler = {} }, id) {
  const alanlar = REF_ALANLAR[tur];
  if (!alanlar) return { tamam: false, hata: 'Tür seç' };
  const temizAd = String(ad ?? '').trim().slice(0, AD_SINIR);
  const hatalar = {};
  const olcu = {};
  for (const a of alanlar) {
    const s0 = String(degerler[a.id] ?? '').replace(/\s/g, '');
    if (!s0) { if (a.sart) hatalar[a.id] = 'Bu ölçü şart'; continue; }
    if (!/^[-+]?\d+(?:[.,]\d+)?$/.test(s0)) { hatalar[a.id] = HATA_METNI.harf; continue; }
    const d = +s0.replace(',', '.');
    if (!(d > 0)) { hatalar[a.id] = HATA_METNI.sifir; continue; }
    if (d < a.aralik[0] || d > a.aralik[1]) { hatalar[a.id] = `${a.aralik[0]}–${a.aralik[1]} cm arasında olmalı`; continue; }
    olcu[a.id] = Math.round(d * (a.carp || 1) * 10) / 10;
  }
  if (!temizAd) hatalar.ad = 'Kıyafete bir ad ver';
  const mevcut = referanslar(s);
  if (mevcut.length >= REF_SINIR) return { tamam: false, hata: `En çok ${REF_SINIR} kıyafet saklanır`, hatalar };
  if (Object.keys(hatalar).length) return { tamam: false, hata: Object.values(hatalar)[0], hatalar };
  const kayit = { id: id || `ref-${Date.now().toString(36)}`, ad: temizAd, tur, olcu };
  s.beden = { ...(s.beden || {}), referans: [...mevcut, kayit] };
  return { tamam: true, kayit, hatalar: {} };
}
export function referansSil(s, id) {
  if (!s.beden?.referans) return;
  s.beden = { ...s.beden, referans: referansNormalize(s.beden.referans).filter((r) => r.id !== id) };
}
// Liste satırı: girilen düz ölçülerle "Göğüs eni 52 cm, boy 72 cm"
export function referansOzet(r) {
  return REF_ALANLAR[r.tur].filter((a) => r.olcu[a.id] != null)
    .map((a, i) => `${i ? a.ad.toLocaleLowerCase('tr') : a.ad} ${String(Math.round((r.olcu[a.id] / (a.carp || 1)) * 10) / 10).replace('.', ',')} cm`)
    .join(', ');
}
