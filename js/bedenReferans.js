// Z6-F4 Referans kıyafetlerim: saklama, doğrulama ve liste özeti (bağımlılıksız saf modül). Beden asistanı
// (bedenEkran.js) yalnız bunu yükler; "Bu ürüne bak" hesapları (bedenUrun.js) ve ekranları tembel yüklenir.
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
