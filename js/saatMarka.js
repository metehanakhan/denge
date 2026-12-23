// "Saatini bağla" akışının verisi: marka marka gerçek yol. Saf veri; çizim js/saatEkran.js, resimli anlatım js/nasilYap.js.
// Kaynaklar (24 Aralık 2026'da yeniden bakıldı):
// - Samsung: developer.samsung.com/health/health-connect-faq.html (adım, egzersiz, nabız, uyku)
// - Google Health (eski Fitbit; Pixel Watch): support.google.com/googlehealth/answer/14506680
// - Garmin: androidcentral.com "everything Garmin will and won't share" (HRV ve VO2 max paylaşılmıyor)
// - Zepp: gadgetsandwearables.com 2025/01/24; Mi Fitness ve Zepp veri türleri: fitmesh.fit; OHealth: support.heiaheia.com
// - Huawei, doğrudan yol: Huawei Health gizlilik bildirimi (10 Eylül 2026) Ben › Gizlilik yönetimi › Veri paylaşımı ve
//   yetkilendirme'de Health Connect'i sayıyor; Türkiye'deki telefonda DENENMEDİ. Bu yüzden "listede yoksa" yolu hep yanında.
// - Huawei, köprü: Health Sync healthsync.app/f-a-q (1 hafta deneme, sonra ücretli). Dosya: Huawei "Verilerini iste" (js/huaweiDosya.js)
// - Telefonun kendi adımı: developer.android.com/health-and-fitness/health-connect/features/steps (Android 14+)
// Apple Watch yalnız iPhone ile eşleşir (support.apple.com/guide/watch/apdde4d6f98e); web sürümü Apple Sağlık'ı okuyamaz:
// dosyadan (js/appleDosya.js) ya da kestirmeyle (js/iphoneSaglik.js) alınır.
// gelir: o markadan beklenen türler. Emin olunmayan tür yazılmaz; gelirse zaten görünür. kaynak: verinin üstünde görünen uygulamalar.
const IZIN = { baslik: 'Kiloa’ya izin ver', izin: true };
export const MARKALAR = [
  { id: 'huawei', ad: 'Huawei', uygulama: 'Huawei Health', gelir: ['adim', 'uyku', 'kalp', 'egzersiz'], kaynak: ['Huawei Health', 'Health Sync', 'Google Fit'], zincir: ['Huawei Health'],
    adimlar: [
      { baslik: 'Saatini eşitle', metin: 'Huawei Health’te ana ekranı aşağı çek, dünkü uykun görünsün.', dugme: 'Huawei Health’i aç', hedef: 'huaweiHealth' },
      { baslik: 'Health Connect’i aç', metin: 'Huawei Health’te Ben › Gizlilik yönetimi › Veri paylaşımı ve yetkilendirme. Health Connect’i aç.', dugme: 'Huawei Health’i aç', hedef: 'huaweiHealth', yoksa: 'Listede Health Connect yok' }, IZIN],
    yollar: [
      // Ücretsizler önde (kullanıcı: ücretli uygulama istemiyor); ücretli yol en sonda ve etiketli
      { id: 'dosya', ad: 'Huawei’den dosya al', alt: 'Ücretsiz. Uykun, adımın ve nabzın dosyayla gelir; Huawei’nin hazırlaması birkaç gün sürer.' },
      { id: 'telefon', ad: 'Telefonunun adımı', alt: 'Ücretsiz. Yalnız adım, telefon yanındayken.' },
      { id: 'elle', ad: 'Elle gir', alt: 'Ücretsiz. Uykunu ve adımını yazarsın.' },
      { id: 'healthsync', ad: 'Health Sync ile', alt: 'Ayrı bir uygulama. İlk hafta deneme, sonra para ister.', ucretli: true, zincir: ['Huawei Health', 'Health Sync'],
        adimlar: [
          { baslik: 'Health Sync’i kur', metin: 'Huawei verisini telefonuna o taşır. İlk hafta deneme, sonra ücretli.', dugme: 'Health Sync’i aç', hedef: 'healthSync' },
          { baslik: 'Huawei’den Health Connect’e', metin: 'Kaynak Huawei Health, hedef Health Connect olsun. Adım, uyku ve nabzı aç.', not: 'Hedefte Google Fit yerine Health Connect’i seç; Google Fit kapanıyor.', dugme: 'Health Sync’i aç', hedef: 'healthSync' }, IZIN] },
    ],
    gelmezse: [['Huawei Health’i aç', 'Ana ekranı aşağı çek, saatin eşitlensin.', 'huaweiHealth'], ['Pil kısıtını kaldır', 'Huawei Health (varsa Health Sync) “Kısıtlanmamış” olsun.', 'pil']] },
  { id: 'samsung', ad: 'Samsung', alt: 'Galaxy Watch', uygulama: 'Samsung Health', gelir: ['adim', 'uyku', 'kalp', 'egzersiz'], kaynak: ['Samsung Health'], zincir: ['Samsung Health'],
    adimlar: [{ baslik: 'Samsung Health’te aç', metin: 'Ayarlar › Health Connect › Uygulama izinleri › Samsung Health. Hepsine izin ver.', dugme: 'Samsung Health’i aç', hedef: 'samsung' }, IZIN],
    gelmezse: [['Samsung Health’i eşitle', 'Ayarlar › Samsung hesabıyla eşitle › Şimdi eşitle.', 'samsung']] },
  { id: 'xiaomi', ad: 'Xiaomi', alt: 'Redmi, Mi Band', uygulama: 'Mi Fitness', gelir: ['adim', 'uyku', 'kalp', 'egzersiz'], kaynak: ['Mi Fitness'], zincir: ['Mi Fitness'],
    adimlar: [{ baslik: 'Mi Fitness’te aç', metin: 'Profil › Ayarlar. Health Connect satırını bul, aç ve izin ver.', dugme: 'Mi Fitness’i aç', hedef: 'xiaomi' }, IZIN],
    gelmezse: [['Mi Fitness’i aç', 'Ana ekranı aşağı çekip saati eşitle.', 'xiaomi']] },
  { id: 'google', ad: 'Pixel, Fitbit', alt: 'Google Health', uygulama: 'Google Health', gelir: ['adim', 'uyku', 'kalp', 'egzersiz', 'nabiz', 'hrv', 'solunum'], kaynak: ['Google Health'], zincir: ['Google Health'],
    adimlar: [{ baslik: 'Google Health’te aç', metin: 'Bağlantılar › İş ortağı uygulamalar. Eşitlemeyi kur, bütün verilere izin ver.', dugme: 'Google Health’i aç', hedef: 'google' }, IZIN],
    gelmezse: [['Google Health’i aç', 'Saatini bir kez eşitle.', 'google']] },
  { id: 'garmin', ad: 'Garmin', uygulama: 'Garmin Connect', gelir: ['adim', 'uyku', 'kalp', 'egzersiz', 'kat'], kaynak: ['Garmin Connect'], zincir: ['Garmin Connect'],
    adimlar: [{ baslik: 'Garmin Connect’te aç', metin: 'Menü › Ayarlar › Bağlı uygulamalar › Health Connect.', dugme: 'Garmin Connect’i aç', hedef: 'garmin' }, IZIN],
    gelmezse: [['Garmin Connect’i aç', 'Saatini bir kez eşitle.', 'garmin']] },
  { id: 'amazfit', ad: 'Amazfit', alt: 'Zepp', uygulama: 'Zepp', gelir: ['adim', 'uyku', 'kalp', 'egzersiz'], kaynak: ['Zepp'], zincir: ['Zepp'],
    adimlar: [{ baslik: 'Zepp’te aç', metin: 'Profil › Üçüncü taraf hesap bağlama › Health Connect. Bütün verileri aç.', dugme: 'Zepp’i aç', hedef: 'amazfit' }, IZIN],
    gelmezse: [['Zepp’i aç', 'Ana ekranı aşağı çekip saati eşitle.', 'amazfit']] },
  { id: 'apple', ad: 'Apple Watch', uygulama: 'Apple Sağlık', gelir: ['adim', 'uyku', 'kalp', 'egzersiz', 'nabiz', 'hrv', 'spo2'], kaynak: ['Apple Watch', 'iPhone', 'Apple Sağlık'], zincir: ['Apple Sağlık'], adimlar: [] },
  { id: 'diger', ad: 'Başka saat', alt: 'Oppo, OnePlus, Oura', uygulama: 'Saatinin uygulaması', gelir: ['adim'], kaynak: [], zincir: ['Saatinin uygulaması'],
    adimlar: [{ baslik: 'Saatinin uygulamasında aç', metin: 'Ayarlarında Health Connect’i ya da veri paylaşımını ara, aç.', not: 'OHealth, Oura, Withings ve Polar’da var. Yoksa Health Sync aracı olabilir, ücretli.', dugme: 'Health Sync’e bak', hedef: 'healthSync' }, IZIN],
    gelmezse: [['Saatini eşitle', 'Kendi uygulamasını açıp verinin orada göründüğüne bak.', null]] },
];
/** Seçili yol: Huawei'de doğrudan (varsayılan) ya da Health Sync. Dönen marka nesnesinde adimlar ve zincir o yolunkidir. */
export const markaYolu = (m, yolId) => { const y = m?.yollar?.find((x) => x.id === yolId && x.adimlar); return y ? { ...m, adimlar: y.adimlar, zincir: y.zincir, yolId } : m; };
export const marka = (id) => MARKALAR.find((x) => x.id === id) || null;

// Tür tür: izin ekranındaki kısa ad ve gerekçe
export const TUR_KISA = {
  adim: 'Günlük adımın', uyku: 'Yatış, kalkış ve uyku evreleri', egzersiz: 'Yürüyüş ve antrenmanların', nabiz: 'Kondisyonun nasıl değişiyor', hrv: 'Yalnız gösterge',
  spo2: 'Gece ortalaması', kilo: 'Akıllı tartın varsa', yag: 'Akıllı tartın ölçüyorsa', tansiyon: 'Tansiyon aletin varsa',
  kalp: 'Gün içindeki en düşük ve en yüksek', mesafe: 'Günlük yolun', aktifKalori: 'Yalnız gösterilir, hedefe eklenmez', kat: 'Merdivenlerin', solunum: 'Uykudaki solunum sayın', vo2: 'Saatinin kondisyon tahmini',
};
export const TUR_SIMGE = { adim: 'adim', kilo: 'kilo', egzersiz: 'spor', uyku: 'uyku', nabiz: 'kalp', hrv: 'nabizAralik', spo2: 'oksijen', yag: 'vucutYag', tansiyon: 'tansiyonAlet', su: 'su', beslenme: 'ogun', kalp: 'nabizAtim', mesafe: 'yol', aktifKalori: 'alev', kat: 'merdiven', solunum: 'nefes', vo2: 'kondisyon' };

const son = (l) => (l?.length ? l[l.length - 1] : null);
const saDk = (saat) => { const dk = Math.round(saat * 60); return `${Math.floor(dk / 60)} sa ${dk % 60} dk`; };
const bin = (n) => Math.round(n).toLocaleString('tr-TR');
/** Saf: Health Connect'ten (ya da telefonun sayacından) gelen son değerler: { tür: { deger, t } }. Elle girilen sayılmaz. */
export function sonDegerler(s) {
  const o = {}, gunler = Object.keys(s.gunler || {}).sort().reverse().slice(0, 30);
  const a = gunler.find((t) => s.gunler[t].adim > 0 && ['hc', 'tel'].includes(s.gunler[t].adimKaynak));
  if (a) { const g = s.gunler[a]; o.adim = { deger: bin(g.adim), t: a, kaynakAd: g.adimKaynak === 'tel' ? 'Telefon' : g.adimKaynakAd, yer: g.adimKaynak === 'tel' ? 'tel' : g.adimYer || null }; }
  for (const t of gunler) { const h = (s.gunler[t].hareket || []).filter((x) => x.kaynak === 'hc').at(-1); if (h) { o.egzersiz = { deger: `${h.dk} dk`, ne: h.ad.replace(/ \(.*/, ''), t, kaynakAd: h.kaynakAd }; break; } }
  const v = s.saglikVeri || {}, hc = (l) => son((l || []).filter((x) => x.kaynak === 'hc'));
  const u = hc(v.uyku); if (u) o.uyku = { deger: saDk(u.saat), t: u.t, gece: true, kaynakAd: u.kaynakAd };
  const n = hc(v.nabiz); if (n) o.nabiz = { deger: `${n.deger} atım`, t: n.t, kaynakAd: n.kaynakAd };
  const y = hc(v.yagTarti); if (y) o.yag = { deger: `%${String(y.yuzde).replace('.', ',')}`, t: y.t, kaynakAd: y.kaynakAd };
  const tn = hc(v.tansiyon); if (tn) o.tansiyon = { deger: `${tn.buyuk}/${tn.kucuk}`, t: tn.t, kaynakAd: tn.kaynakAd };
  const k = hc(s.tarti); if (k) o.kilo = { deger: `${k.kg.toFixed(1).replace('.', ',')} kg`, t: k.t, kaynakAd: k.kaynakAd };
  const hr = son(s.hcGosterge?.hrv); if (hr) o.hrv = { deger: `${hr.deger} ms`, t: hr.t };
  const sp = son(s.hcGosterge?.spo2); if (sp) o.spo2 = { deger: `%${String(sp.deger).replace('.', ',')}`, t: sp.t };
  const h = s.hcGunluk || {}, g = (id, yaz) => { const x = son(h[id]); if (x) o[id] = { deger: yaz(x), t: x.t, kaynakAd: h.kaynak?.[id] }; };
  g('kalp', (x) => (x.min ? `${x.min}–${x.max}` : `${x.ort} atım`)); g('mesafe', (x) => `${(x.deger / 1000).toFixed(1).replace('.', ',')} km`); g('aktifKalori', (x) => `${bin(x.deger)} kcal`);
  g('kat', (x) => `${x.deger} kat`); g('solunum', (x) => `${String(x.deger).replace('.', ',')}`); g('vo2', (x) => `${String(x.deger).replace('.', ',')}`);
  return o;
}
