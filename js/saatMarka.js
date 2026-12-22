// "Saatini bağla" akışının verisi (22 Aralık 2026): marka marka gerçek yol. Saf veri; çizim js/saatEkran.js.
// Kaynaklar (22 Aralık 2026'da bakıldı):
// - Samsung: developer.samsung.com/health/health-connect-faq.html
// - Google Health (eski Fitbit; Pixel Watch): support.google.com/googlehealth/answer/14506680
// - Garmin: Garmin Connect Health Connect'e yazar (androidcentral.com ve 10000steps.org.au yol tarifi)
// - Zepp, Mi Fitness: support.heiaheia.com bağlama sayfaları; Google'ın veri listesi answer/14236613
// - Huawei: Huawei Health'ten Health Connect'e resmî bir yol bulunamadı (consumer.huawei.com en-us01057432 yalnız kendi
//   bulutunu anlatır); köprü Health Sync: healthsync.app/f-a-q ve /about (1 hafta deneme, sonra ücretli)
// - Telefonun kendi adımı: developer.android.com/health-and-fitness/health-connect/features/steps (Android 14+)
// Apple Watch yalnız iPhone ile eşleşir (support.apple.com/guide/watch/apdde4d6f98e); web sürümü Apple Sağlık'ı okuyamaz.
// gelir: o markadan beklenen türler. Emin olunmayan tür yazılmaz; gelirse zaten görünür.
const IZIN = { baslik: 'Kiloa’ya izin ver', izin: true };
export const MARKALAR = [
  { id: 'huawei', ad: 'Huawei', uygulama: 'Huawei Health', gelir: ['adim', 'uyku', 'egzersiz'], zincir: ['Huawei Health', 'Health Sync'],
    adimlar: [
      { baslik: 'Saatini eşitle', metin: 'Huawei Health’te ana ekranı aşağı çek, dünkü uykun görünsün.', dugme: 'Huawei Health’i aç', hedef: 'huaweiHealth' },
      { baslik: 'Health Sync’i kur', metin: 'Huawei verisini telefonuna o taşır. İlk hafta deneme, sonra ücretli.', dugme: 'Health Sync’i aç', hedef: 'healthSync' },
      { baslik: 'Huawei’den Health Connect’e', metin: 'Health Sync’te kaynak Huawei Health, hedef Health Connect olsun. Uyku ve adımı aç.', not: 'Huawei hesabını sorar. HMS Core isterse onu da kur.', dugme: 'Health Sync’i aç', hedef: 'healthSync' }, IZIN],
    gelmezse: [['Health Sync’i aç', 'Elle bir kez eşitle; ilk veri 15 dakikayı bulabilir.', 'healthSync'], ['Pil kısıtını kaldır', 'Health Sync ve Huawei Health “Kısıtlama yok” olsun.', 'pil']] },
  { id: 'samsung', ad: 'Samsung', alt: 'Galaxy Watch', uygulama: 'Samsung Health', gelir: ['adim', 'uyku', 'egzersiz', 'spo2'], zincir: ['Samsung Health'],
    adimlar: [{ baslik: 'Samsung Health’te aç', metin: 'Ayarlar › Health Connect. Bütün izinleri aç.', dugme: 'Samsung Health’i aç', hedef: 'samsung' }, IZIN],
    gelmezse: [['Samsung Health’i eşitle', 'Ayarlar › Samsung hesabıyla eşitle › Şimdi eşitle.', 'samsung']] },
  { id: 'xiaomi', ad: 'Xiaomi', alt: 'Redmi, Mi Band', uygulama: 'Mi Fitness', gelir: ['adim', 'uyku', 'egzersiz'], zincir: ['Mi Fitness'],
    adimlar: [{ baslik: 'Mi Fitness’te aç', metin: 'Profil ya da Ayarlar’da Health Connect’i bul ve aç.', dugme: 'Mi Fitness’i aç', hedef: 'xiaomi' }, IZIN],
    gelmezse: [['Mi Fitness’i aç', 'Ana ekranı aşağı çekip saati eşitle.', 'xiaomi']] },
  { id: 'google', ad: 'Pixel, Fitbit', alt: 'Google Health', uygulama: 'Google Health', gelir: ['adim', 'uyku', 'egzersiz', 'nabiz', 'hrv'], zincir: ['Google Health'],
    adimlar: [{ baslik: 'Google Health’te aç', metin: 'Sol üstte Bağlantılar › iş ortağı uygulamalar. Health Connect’i kur ve izin ver.', dugme: 'Google Health’i aç', hedef: 'google' }, IZIN],
    gelmezse: [['Google Health’i aç', 'Saatini bir kez eşitle.', 'google']] },
  { id: 'garmin', ad: 'Garmin', uygulama: 'Garmin Connect', gelir: ['adim', 'uyku', 'egzersiz'], zincir: ['Garmin Connect'],
    adimlar: [{ baslik: 'Garmin Connect’te aç', metin: 'Menü › Ayarlar › Bağlı uygulamalar › Health Connect.', dugme: 'Garmin Connect’i aç', hedef: 'garmin' }, IZIN],
    gelmezse: [['Garmin Connect’i aç', 'Saatini bir kez eşitle.', 'garmin']] },
  { id: 'amazfit', ad: 'Amazfit', alt: 'Zepp', uygulama: 'Zepp', gelir: ['adim', 'uyku', 'egzersiz'], zincir: ['Zepp'],
    adimlar: [{ baslik: 'Zepp’te aç', metin: 'Profil › üçüncü taraf hesaplar › Health Connect.', dugme: 'Zepp’i aç', hedef: 'amazfit' }, IZIN],
    gelmezse: [['Zepp’i aç', 'Ana ekranı aşağı çekip saati eşitle.', 'amazfit']] },
  { id: 'apple', ad: 'Apple Watch', uygulama: 'Apple Sağlık', gelir: [], zincir: [], adimlar: [] },
  { id: 'diger', ad: 'Başka saat', uygulama: 'Saatinin uygulaması', gelir: ['adim'], zincir: ['Saatinin uygulaması'],
    adimlar: [{ baslik: 'Saatinin uygulamasında aç', metin: 'Ayarlarında Health Connect’i ara ve aç. Oura, Withings ve Polar’da var.', not: 'Health Connect yoksa Health Sync aracı olabilir.', dugme: 'Health Sync’e bak', hedef: 'healthSync' }, IZIN],
    gelmezse: [['Saatini eşitle', 'Kendi uygulamasını açıp verinin orada göründüğüne bak.', null]] },
];
export const marka = (id) => MARKALAR.find((x) => x.id === id) || null;

// Tür tür: izin ekranındaki kısa ad ve gerekçe
export const TUR_KISA = {
  adim: 'Günlük adımın', uyku: 'Yatış, kalkış ve uyku evreleri', egzersiz: 'Yürüyüş ve antrenmanların', nabiz: 'Kondisyonun nasıl değişiyor', hrv: 'Yalnız gösterge',
  spo2: 'Gece ortalaması', kilo: 'Akıllı tartın varsa', yag: 'Akıllı tartın ölçüyorsa', tansiyon: 'Tansiyon aletin varsa',
};
export const TUR_SIMGE = { adim: 'adim', kilo: 'kilo', egzersiz: 'spor', uyku: 'uyku', nabiz: 'kalp', hrv: 'nabizAralik', spo2: 'oksijen', yag: 'vucutYag', tansiyon: 'tansiyonAlet', su: 'su', beslenme: 'ogun' };

const son = (l) => (l?.length ? l[l.length - 1] : null);
const saDk = (saat) => { const dk = Math.round(saat * 60); return `${Math.floor(dk / 60)} sa ${dk % 60} dk`; };
const bin = (n) => Math.round(n).toLocaleString('tr-TR');
/** Saf: Health Connect'ten (ya da telefonun sayacından) gelen son değerler: { tür: { deger, t } }. Elle girilen sayılmaz. */
export function sonDegerler(s) {
  const o = {}, gunler = Object.keys(s.gunler || {}).sort().reverse().slice(0, 30);
  const a = gunler.find((t) => s.gunler[t].adim > 0 && ['hc', 'tel'].includes(s.gunler[t].adimKaynak));
  if (a) o.adim = { deger: bin(s.gunler[a].adim), t: a };
  for (const t of gunler) { const h = (s.gunler[t].hareket || []).filter((x) => x.kaynak === 'hc').at(-1); if (h) { o.egzersiz = { deger: `${h.dk} dk`, ne: h.ad.replace(/ \(.*/, ''), t }; break; } }
  const v = s.saglikVeri || {}, hc = (l) => son((l || []).filter((x) => x.kaynak === 'hc'));
  const u = hc(v.uyku); if (u) o.uyku = { deger: saDk(u.saat), t: u.t, gece: true };
  const n = hc(v.nabiz); if (n) o.nabiz = { deger: `${n.deger} atım`, t: n.t };
  const y = hc(v.yagTarti); if (y) o.yag = { deger: `%${String(y.yuzde).replace('.', ',')}`, t: y.t };
  const tn = hc(v.tansiyon); if (tn) o.tansiyon = { deger: `${tn.buyuk}/${tn.kucuk}`, t: tn.t };
  const k = hc(s.tarti); if (k) o.kilo = { deger: `${k.kg.toFixed(1).replace('.', ',')} kg`, t: k.t };
  const hr = son(s.hcGosterge?.hrv); if (hr) o.hrv = { deger: `${hr.deger} ms`, t: hr.t };
  const sp = son(s.hcGosterge?.spo2); if (sp) o.spo2 = { deger: `%${String(sp.deger).replace('.', ',')}`, t: sp.t };
  return o;
}
