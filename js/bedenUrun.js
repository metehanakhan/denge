// Z6-F4 "Bu ürüne bak" (ANA_PLAN §3.4, PLAN_BEDEN2 F4): 2 sayı girişi, metin yapıştırma sonucu ve referans kıyafetlerim.
// Saf işlevler: store'a ve DOM'a dokunmaz (referans kayıtları verilen durum nesnesine yazılır, store.guncelle içinde çağrılır).
// Hesap çekirdeği bedenEslestir.js (karşılaştırma, ağırlıklar, fark etiketleri, bolluk payı) ve bedenAyristir.js
// (tablo ayrıştırıcı); kalıp tahmini pantolonKalip.pacadanKalip. Burada yeni hesap sabiti yok: bolluk payı
// bedenEslestir.BOLLUK_UST / BOLLUK_PANTOLON_BEL (BEDEN2 §4 "Giysi ölçüsü ↔ vücut ölçüsü" tablosunun orta değerleri).
// Ekran görüntüsü yolu (ML Kit metin tanıma) bu fazda yok: yeni Capacitor eklentisi ister (Z1c), yalnız CI'da doğrulanır.
import { YARIM_ESIK, tabloAyristir } from './bedenAyristir.js';
import { ikiSayi, karsilastir, referansEslestir, vucuttanReferans, farkSatirlari, BOLLUK_UST, BOLLUK_PANTOLON_BEL } from './bedenEslestir.js';
import { pacadanKalip } from './pantolonKalip.js';

// Referans kıyafet saklama, tür eşlemesi ve hata metinleri js/giysiOlcu.js'te (beden asistanı onu zaten yükler;
// hikâyelerin bedenEkran zinciri ayrıştırıcıyı ve eşleştiriciyi yüklemesin). Burada yeniden dışa aktarılır.
import {
  UB_TURLER, ubGrup, HATA_METNI, REF_SINIR, AD_SINIR, REF_ALANLAR, referansNormalize, referanslar, referansEkle, referansSil, referansOzet,
} from './giysiOlcu.js';

export { UB_TURLER, ubGrup, HATA_METNI, REF_SINIR, AD_SINIR, REF_ALANLAR, referansNormalize, referanslar, referansEkle, referansSil, referansOzet };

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

// Referansı seç: kayıtlı kıyafet (ölçüleri çevre) ya da vücut ölçüsü + bolluk payı (BEDEN2 §4, kalıp tercihiyle).
// tahmini: "Bedenimi bul" tahminiyle dolan vücut ölçüsü adları; belirleyici ölçü (üstte göğüs, pantolonda pantolon beli)
// tahminse referans "tahmini" işaretlenir (sonuç satırında rozet).
export function referansSec({ grup, referans = null, vucut = {}, kalip = 'normal', tahmini = [] }) {
  if (referans?.olcu && ubGrup(referans.tur) === grup) return { olcu: referans.olcu, kaynak: 'referans', ad: referans.ad };
  const v = vucuttanReferans(vucut, grup, kalip);
  if (!v) return null;
  const { kaynak, kalip: k, ...olcu } = v;
  if (grup === 'pantolon' && olcu.bel == null) return null;
  // Gösterilen pay: üstte göğüs, pantolonda bel (motorun kullandığı değer)
  const pay = grup === 'ust' ? BOLLUK_UST[kalip] ?? BOLLUK_UST.normal : BOLLUK_PANTOLON_BEL[kalip] ?? BOLLUK_PANTOLON_BEL.normal;
  // Pantolonda paça vücuttan gelmez (kalıbın varsayılan paçası); ürün paçasıyla karşılaştırılmaz, kalıp tahminine gider
  if (grup === 'pantolon') delete olcu.paca;
  const r = { olcu, kaynak: 'vucut', kalip, pay };
  if (tahmini.includes(grup === 'ust' ? 'gogus' : 'pantolonBel')) r.tahmini = true;
  return r;
}

// Özet başlığı: belirleyici genişlik (göğüs ya da bel) önce, sonra uzunluk
const BELIRLEYICI = { ust: 'gogus', pantolon: 'bel' };
export function ozet(satirlar, grup) {
  if (!satirlar.length) return null;
  const ana = satirlar.find((x) => x.olcu === BELIRLEYICI[grup]);
  const uzun = satirlar.filter((x) => x.olcu !== BELIRLEYICI[grup]);
  if (satirlar.every((x) => x.etiket === 'tam olur')) return { baslik: 'Bu beden sana tam olur', ton: 'iyi' };
  if (ana && ana.etiket === 'biraz dar') return { baslik: 'Biraz dar; dar seviyorsan olur', ton: 'dikkat' };
  if (ana && /dar$/.test(ana.etiket)) return { baslik: 'Dar gelir; bir üst bedene bak', ton: 'dikkat' };
  if (ana && ana.etiket === 'bol') return { baslik: 'Bol gelir; bir alt bedene bak', ton: 'dikkat' };
  if (ana && ana.etiket === 'biraz bol') return { baslik: 'Biraz bol; rahat seviyorsan olur', ton: 'bilgi' };
  if (uzun.some((x) => /kısa$/.test(x.etiket))) return { baslik: 'Genişlik tam; boyu kısa kalabilir', ton: 'bilgi' };
  return { baslik: 'Genişlik tam; boyu uzun gelebilir', ton: 'bilgi' };
}

// 2 sayı sonucu. a, b: ham girdi (dizge ya da sayı); enMi: null = kendiliğinden (eşiğin altı "en"), true/false = kullanıcı
// paca: isteğe bağlı yarım paça eni (pantolon), kalıp tahmini için. vucut: { gogus, pantolonBel, uyluk, icBacak }.
// Döner: { durum: 'bekliyor' | 'hata' | 'referansYok' | 'tamam', hatalar, en, enVarsayildi, urun, ref, satirlar, eksik, ozet, kalip }
export function ikiSayiSonuc({ tur = 'ust', a, b, enMi = null, paca = null, referans = null, vucut = {}, kalip = 'normal', esnek = false, tahmini = [] } = {}) {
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
  const ref = referansSec({ grup, referans, vucut, kalip, tahmini });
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
export function metinSonuc({ metin = '', tur = 'ust', yarimDuzelt = {}, referans = null, vucut = {}, kalip = 'normal', esnek = false, tahmini = [] } = {}) {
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
  if (!tablo.bedenler.length || !tablo.sutunlar.some((c) => c.olcu)) return { durum: 'tabloYok', grup, tablo, uyarilar, ham: ham.slice(0, METIN_SINIR) };
  // Kullanıcının "en mi çevre mi?" cevabı
  for (const c of tablo.sutunlar) if (yarimDuzelt[c.olcu] != null) c.yarim = !!yarimDuzelt[c.olcu];
  const soru = tablo.uyarilar.filter((u) => u.tur === 'en_mi_sor' && yarimDuzelt[u.olcu] == null).map((u) => u.olcu)[0] || null;
  const ref = referansSec({ grup, referans, vucut, kalip, tahmini });
  if (!ref) return { durum: 'referansYok', grup, tablo, soru, uyarilar };
  const r = referansEslestir(tablo, ref.olcu, { tur: grup, esnek });
  if (!r.en) return { durum: 'ortakYok', grup, tablo, soru, uyarilar, ref };
  const satirlar = farkSatirlari(r.sonuc[0].farklar, grup);
  return { durum: 'tamam', grup, tablo, soru, uyarilar, ref, en: r.en, sira: r.sonuc, satirlar, ozet: ozet(satirlar, grup), kalip: r.kalip };
}


// ---------- "Sana uyar mı?" (saf) ----------
// Bedenle ürün arasında kalan boşluk (cm): ürünün çevresi − vücut ölçüsü. Yalnız ikisi de bilinen yerler.
const PAY_YER = { ust: [['gogus', 'gogus', 'göğüste'], ['bel', 'bel', 'belde']], pantolon: [['bel', 'pantolonBel', 'belde'], ['kalca', 'kalca', 'kalçada'], ['uyluk', 'uyluk', 'uylukta']] };
export function payListesi(urun = {}, vucut = {}, grup = 'ust') {
  return PAY_YER[ubGrup(grup)].filter(([u, v]) => urun[u] != null && vucut[v] != null)
    .map(([u, v, yer]) => ({ olcu: u, yer, cm: Math.round((urun[u] - vucut[v]) * 10) / 10 }));
}
export const paySozu = (x) => { const n = String(Math.abs(x.cm)).replace('.', ','); return x.cm > 0 ? `${x.yer} ${n} cm boşluk` : x.cm < 0 ? `${x.yer} ${n} cm eksik` : `${x.yer} hiç boşluk yok`; };
// Belirleyici genişliğin hükmü: 'dar' | 'tam' | 'bol' ve ekrandaki söz
export function uyum(farklar = {}, grup = 'ust') {
  const g = ubGrup(grup), d = farklar[BELIRLEYICI[g]];
  if (d == null) return null;
  const a = Math.abs(d);
  if (a <= 1.5) return { hukum: 'tam', soz: 'Tam', cevap: 'Evet' };
  const soz = a <= 4 ? (d > 0 ? 'Biraz bol' : 'Biraz dar') : d > 0 ? 'Bol' : 'Dar';
  return { hukum: d > 0 ? 'bol' : 'dar', soz, cevap: a <= 4 ? soz : 'Hayır' };
}
// Tablodaki en yakın bedenin sözü; tam oturmuyorsa tablodaki gerçek komşusuyla: "Biraz dar durur, bol seversen XXL".
// Komşu yoksa öneri yok. Tam oturuyorsa null (özet başlığı geçerli).
export function enYakinSozu(kartlar) {
  const u = kartlar.find((x) => x.en);
  if (!u || u.hukum === 'tam' || u.fark == null) return null;
  const yon = u.hukum === 'dar' ? 1 : -1;
  const komsu = kartlar.filter((x) => x.fark != null && (x.fark - u.fark) * yon > 0).sort((a, b) => (a.fark - b.fark) * yon)[0];
  return `${u.soz} durur${komsu ? `, ${yon > 0 ? 'bol' : 'dar'} seversen ${komsu.beden}` : ''}`;
}
// Yapıştırılan tablonun her bedeni, tablodaki sırayla: { beden, hukum, soz, fark, pay: [...], en }
export function bedenKartlari(sonuc, vucut = {}) {
  if (sonuc?.durum !== 'tamam') return [];
  const sira = sonuc.tablo.bedenler.map((b) => sonuc.sira.find((x) => x.beden === b.beden)).filter(Boolean);
  return sira.map((x) => ({ beden: x.beden, ...(uyum(x.farklar, sonuc.grup) || { hukum: 'tam', soz: '' }), fark: x.farklar?.[BELIRLEYICI[sonuc.grup]] ?? null, pay: payListesi(x.urun, vucut, sonuc.grup), en: x.beden === sonuc.en }));
}
// Tablo okunamadıysa ne eksik: beden adı mı, sayı mı, başlık satırı mı
export function tabloEksigi(metin = '') {
  const t = String(metin), sayi = (t.match(/\d{2,3}(?:[.,]\d)?/g) || []).length;
  const ad = /^\s*(xxs|xs|s|m|l|xl|xxl|[2-6]xl|3[2-9]|4\d|5[0-8])(?=[\s|;,:]|$)/im.test(t);
  const baslik = /g[öo][ğg][üu]s|bel|kal[çc]a|basen|boy|bacak|chest|waist|hip|length|bust|inseam/i.test(t);
  if (sayi < 2) return 'Metinde ölçü yok; tablodaki sayıları da kopyala.';
  if (!baslik) return 'Göğüs, bel ya da boy yazan başlık satırı eksik; onu da kopyala.';
  if (!ad) return 'S, M, L gibi beden adları eksik; ilk sütunu da kopyala.';
  return 'Satırlar karışmış; her beden kendi satırında olsun (ör. “M 53 72”).';
}
