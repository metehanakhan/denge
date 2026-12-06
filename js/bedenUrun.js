// Z6-F4 "Bu ürüne bak" (ANA_PLAN §3.4, PLAN_BEDEN2 F4): 2 sayı girişi, metin yapıştırma sonucu ve referans kıyafetlerim.
// Saf işlevler: store'a ve DOM'a dokunmaz (referans kayıtları verilen durum nesnesine yazılır, store.guncelle içinde çağrılır).
// Hesap çekirdeği bedenEslestir.js (karşılaştırma, ağırlıklar, fark etiketleri, bolluk payı) ve bedenAyristir.js
// (tablo ayrıştırıcı); kalıp tahmini pantolonKalip.pacadanKalip. Burada yeni hesap sabiti yok: bolluk payı
// bedenEslestir.BOLLUK_UST / BOLLUK_PANTOLON_BEL (BEDEN2 §4 "Giysi ölçüsü ↔ vücut ölçüsü" tablosunun orta değerleri).
// Ekran görüntüsü yolu (ML Kit metin tanıma) bu fazda yok: yeni Capacitor eklentisi ister (Z1c), yalnız CI'da doğrulanır.
import { YARIM_ESIK, tabloAyristir } from './bedenAyristir.js';
import { ikiSayi, karsilastir, referansEslestir, vucuttanReferans, farkSatirlari, BOLLUK_UST, BOLLUK_PANTOLON_BEL } from './bedenEslestir.js';
import { pacadanKalip } from './pantolonKalip.js';

export const UB_TURLER = [{ id: 'ust', ad: 'Üst' }, { id: 'pantolon', ad: 'Pantolon' }];
// Beden asistanının türünden ekranın tür çipine: gömlek, dış giyim, takım → üst; jean → pantolon
export const ubGrup = (tur) => (['pantolon', 'jean'].includes(tur) ? 'pantolon' : 'ust');

// Giriş denetimi aralıkları (cm). Hesap eşiği değil, yazım hatasını yakalamak içindir: alt sınırın altı "çok küçük",
// üst sınırın üstü "çok büyük" (ör. fazladan sıfır). Göğüs ve bel hem en (düz) hem çevre olarak girilebildiği için
// aralık ikisini de kapsar (en 25 cm'den, çevre 200 cm'ye).
export const GIRIS_ARALIK = {
  gogus: [20, 200], bel: [20, 200], boy: [30, 130], icBacak: [30, 130], paca: [5, 60],
};
// 2 sayı alanları: [ölçü, etiket]
export const IKI_ALAN = { ust: [['gogus', 'Göğüs'], ['boy', 'Boy']], pantolon: [['bel', 'Bel'], ['icBacak', 'İç bacak']] };

// Ham girdi → { durum, deger }. durum: 'bos' | 'harf' | 'sifir' (≤ 0) | 'kucuk' | 'buyuk' | 'tamam'
export function sayiOku(ham, olcu) {
  const s = String(ham ?? '').replace(/\s/g, '');
  if (!s) return { durum: 'bos', deger: null };
  if (!/^[-+]?\d+(?:[.,]\d+)?$/.test(s)) return { durum: 'harf', deger: null };
  const d = +s.replace(',', '.');
  if (!(d > 0)) return { durum: 'sifir', deger: null };
  const [lo, hi] = GIRIS_ARALIK[olcu] || [0, Infinity];
  if (d < lo) return { durum: 'kucuk', deger: d };
  if (d > hi) return { durum: 'buyuk', deger: d };
  return { durum: 'tamam', deger: Math.round(d * 10) / 10 };
}
export const HATA_METNI = {
  harf: 'Yalnız sayı yaz (ör. 52 ya da 52,5)',
  sifir: 'Sıfırdan büyük bir sayı yaz',
  kucuk: 'Bu sayı çok küçük; ürün tablosuna yeniden bak',
  buyuk: 'Bu sayı çok büyük; fazladan bir rakam olabilir',
};

// Referansı seç: kayıtlı kıyafet (ölçüleri çevre) ya da vücut ölçüsü + bolluk payı (BEDEN2 §4, kalıp tercihiyle)
export function referansSec({ grup, referans = null, vucut = {}, kalip = 'normal' }) {
  if (referans?.olcu && ubGrup(referans.tur) === grup) return { olcu: referans.olcu, kaynak: 'referans', ad: referans.ad };
  const v = vucuttanReferans(vucut, grup, kalip);
  if (!v) return null;
  const { kaynak, kalip: k, ...olcu } = v;
  if (grup === 'pantolon' && olcu.bel == null) return null;
  // Gösterilen pay: üstte göğüs, pantolonda bel (motorun kullandığı değer)
  const pay = grup === 'ust' ? BOLLUK_UST[kalip] ?? BOLLUK_UST.normal : BOLLUK_PANTOLON_BEL[kalip] ?? BOLLUK_PANTOLON_BEL.normal;
  // Pantolonda paça vücuttan gelmez (kalıbın varsayılan paçası); ürün paçasıyla karşılaştırılmaz, kalıp tahminine gider
  if (grup === 'pantolon') delete olcu.paca;
  return { olcu, kaynak: 'vucut', kalip, pay };
}

// Özet başlığı: belirleyici genişlik (göğüs ya da bel) önce, sonra uzunluk
const BELIRLEYICI = { ust: 'gogus', pantolon: 'bel' };
export function ozet(satirlar, grup) {
  if (!satirlar.length) return null;
  const ana = satirlar.find((x) => x.olcu === BELIRLEYICI[grup]);
  const uzun = satirlar.filter((x) => x.olcu !== BELIRLEYICI[grup]);
  if (satirlar.every((x) => x.etiket === 'tam olur')) return { baslik: 'Bu beden sana tam olur', ton: 'iyi' };
  if (ana && /dar$/.test(ana.etiket)) return { baslik: 'Dar gelebilir; bir üst bedene bak', ton: 'dikkat' };
  if (ana && ana.etiket === 'bol') return { baslik: 'Bol gelebilir; bir alt bedene bak', ton: 'dikkat' };
  if (ana && ana.etiket === 'biraz bol') return { baslik: 'Biraz bol; rahat seviyorsan olur', ton: 'bilgi' };
  if (uzun.some((x) => /kısa$/.test(x.etiket))) return { baslik: 'Genişlik tam; boyu kısa kalabilir', ton: 'bilgi' };
  return { baslik: 'Genişlik tam; boyu uzun gelebilir', ton: 'bilgi' };
}

// 2 sayı sonucu. a, b: ham girdi (dizge ya da sayı); enMi: null = kendiliğinden (eşiğin altı "en"), true/false = kullanıcı
// paca: isteğe bağlı yarım paça eni (pantolon), kalıp tahmini için. vucut: { gogus, pantolonBel, uyluk, icBacak }.
// Döner: { durum: 'bekliyor' | 'hata' | 'referansYok' | 'tamam', hatalar, en, enVarsayildi, urun, ref, satirlar, eksik, ozet, kalip }
export function ikiSayiSonuc({ tur = 'ust', a, b, enMi = null, paca = null, referans = null, vucut = {}, kalip = 'normal', esnek = false } = {}) {
  const grup = ubGrup(tur);
  const [[k1], [k2]] = IKI_ALAN[grup];
  const x = sayiOku(a, k1), y = sayiOku(b, k2), p = grup === 'pantolon' ? sayiOku(paca, 'paca') : { durum: 'bos' };
  const hatalar = {};
  if (!['bos', 'tamam'].includes(x.durum)) hatalar[k1] = HATA_METNI[x.durum];
  if (!['bos', 'tamam'].includes(y.durum)) hatalar[k2] = HATA_METNI[y.durum];
  if (!['bos', 'tamam'].includes(p.durum)) hatalar.paca = HATA_METNI[p.durum];
  const esik = YARIM_ESIK[grup === 'ust' ? 'gogus' : 'bel'];
  const enVarsayildi = enMi == null && x.durum === 'tamam' && x.deger < esik;
  const en = enMi ?? (x.durum === 'tamam' && x.deger < esik);
  const taban = { grup, hatalar, en, enVarsayildi };
  if (Object.keys(hatalar).length) return { durum: 'hata', ...taban };
  if (x.durum === 'bos' || y.durum === 'bos') return { durum: 'bekliyor', ...taban };
  const { urun } = ikiSayi(grup, x.deger, y.deger, { enMi: en });
  // Çevrilen genişlik makul değilse (ör. çevre seçili ama 30 cm): uyarı, sonuç yok
  const genislik = urun[k1];
  if (genislik < 50) return { durum: 'hata', ...taban, hatalar: { [k1]: `${String(genislik).replace('.', ',')} cm çevre çok küçük; bu bir en (düz ölçü) olabilir` } };
  if (p.durum === 'tamam') urun.paca = p.deger;
  const ref = referansSec({ grup, referans, vucut, kalip });
  const kalipTahmin = grup === 'pantolon' && urun.paca != null ? pacadanKalip(urun.paca) : null;
  if (!ref) return { durum: 'referansYok', ...taban, urun, kalip: kalipTahmin };
  const { farklar } = karsilastir(urun, ref.olcu, { tur: grup, esnek });
  const satirlar = farkSatirlari(farklar, grup);
  // Üründe olup referansta olmayan ölçüler (ör. vücut ölçüsüyle tişört boyu) sonuçta "karşılaştırılamadı" diye geçer
  const eksik = [k1, k2].filter((k) => farklar[k] == null);
  return { durum: 'tamam', ...taban, urun, ref, satirlar, eksik, ozet: ozet(satirlar, grup), kalip: kalipTahmin };
}

// Metin yapıştırma sonucu. yarimDuzelt: kullanıcının "en mi?" cevabı { gogus: true|false, … } (ayrıştırıcının
// kararını ezer). Döner: { durum: 'bos' | 'tabloYok' | 'referansYok' | 'ortakYok' | 'tamam', tablo, soru, uyarilar, … }
export const METIN_SINIR = 6000;      // karakter: daha uzun yapıştırma kesilir (ürün sayfasının tamamı)
export const DEGER_SINIR = 300;       // cm: bundan büyük ya da sıfır değerli beden satırı atılır
export function metinSonuc({ metin = '', tur = 'ust', yarimDuzelt = {}, referans = null, vucut = {}, kalip = 'normal', esnek = false } = {}) {
  const grup = ubGrup(tur);
  const ham = String(metin ?? '');
  if (!ham.trim()) return { durum: 'bos', grup };
  const tablo = tabloAyristir(ham.slice(0, METIN_SINIR), { tur: grup });
  const uyarilar = [];
  if (ham.length > METIN_SINIR) uyarilar.push('kesildi');
  // Aşırı değerli (ya da sıfır) satırlar ayıklanır
  const once = tablo.bedenler.length;
  tablo.bedenler = tablo.bedenler.filter((b) => Object.values(b.olcu).every((v) => v[0] > 0 && v[1] <= DEGER_SINIR));
  if (tablo.bedenler.length < once) uyarilar.push('asiri');
  if (tablo.uyarilar.some((u) => ['kayik_sutun', 'eksik_hucre'].includes(u.tur))) uyarilar.push('kayik');
  if (!tablo.bedenler.length || !tablo.sutunlar.some((c) => c.olcu)) return { durum: 'tabloYok', grup, tablo, uyarilar };
  // Kullanıcının "en mi çevre mi?" cevabı
  for (const c of tablo.sutunlar) if (yarimDuzelt[c.olcu] != null) c.yarim = !!yarimDuzelt[c.olcu];
  const soru = tablo.uyarilar.filter((u) => u.tur === 'en_mi_sor' && yarimDuzelt[u.olcu] == null).map((u) => u.olcu)[0] || null;
  const ref = referansSec({ grup, referans, vucut, kalip });
  if (!ref) return { durum: 'referansYok', grup, tablo, soru, uyarilar };
  const r = referansEslestir(tablo, ref.olcu, { tur: grup, esnek });
  if (!r.en) return { durum: 'ortakYok', grup, tablo, soru, uyarilar, ref };
  const satirlar = farkSatirlari(r.sonuc[0].farklar, grup);
  return { durum: 'tamam', grup, tablo, soru, uyarilar, ref, en: r.en, sira: r.sonuc, satirlar, ozet: ozet(satirlar, grup), kalip: r.kalip };
}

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
