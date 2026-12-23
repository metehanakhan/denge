// Health Connect bağlantısı (yalnızca APK, @capgo/capacitor-health). Prompt S: akıllı saat ve tartı verileri.
// Okur: adım (günlük toplam), kilo, egzersiz oturumları, uyku, dinlenme nabzı, HRV, oksijen doygunluğu, vücut yağı, tansiyon.
// Yazar: elle girilen kilo, içilen su ve tamamlanmış günlerin öğün toplamları (kcal, protein).
// Kural: aynı günün elle girilmiş değeri her zaman önceliklidir. Health Connect'ten gelenler "hc" kaynaklı ve kaynak
// uygulama adıyla işaretlenir. Birleştirme kuralları js/hcVeri.js'te (saf, testli); bu dosya yalnızca eklentiyle konuşur.
// Eklentinin 7.x sürümünde yalnızca adım/kilo/nabız/kalori/mesafe türleri ve readSamples var; 8.x egzersiz, uyku,
// toplama (aggregate) ve geçmiş izni ekler. Sürüm getPluginVersion ile anlaşılır, olmayan tür hiç istenmez.
import { store, anahtar, gun } from './store.js';
import { eklenti } from './surum.js';

const H = () => eklenti('Health');
export const hcDestek = () => !!H();
export const hcBagli = () => !!store.get().hc?.bagli && hcDestek();

// Okunan / yazılan türler: Denge adı → eklenti türü, gereken eklenti ana sürümü, izin ekranındaki gerekçe
export const HC_OKU = [
  { id: 'adim', tur: 'steps', surum: 7, ad: 'Adım', neden: 'Günlük adımın; telefon ve saat birlikteyse Health Connect çift sayımı kendisi ayıklar.' },
  { id: 'kilo', tur: 'weight', surum: 7, ad: 'Kilo', neden: 'Akıllı tartı ya da başka uygulamadaki tartıların trend grafiğine girsin.' },
  { id: 'egzersiz', tur: 'workouts', surum: 8, ad: 'Egzersiz', neden: 'Saatin kaydettiği yürüyüş, koşu, bisiklet ve kuvvet antrenmanları hareket listene eklensin.' },
  { id: 'uyku', tur: 'sleep', surum: 8, ad: 'Uyku', neden: 'Sağlık > Uyku kendiliğinden dolsun (yatış, kalkış, derin ve REM payı).' },
  { id: 'nabiz', tur: 'restingHeartRate', surum: 8, ad: 'Dinlenme nabzı', neden: 'Kondisyonun iyileştikçe düşen nabzı tartı dışı zafer olarak göstermek için.' },
  { id: 'hrv', tur: 'heartRateVariability', surum: 8, ad: 'Kalp hızı değişkenliği', neden: 'Yalnızca gösterge olarak.' },
  { id: 'spo2', tur: 'oxygenSaturation', surum: 8, ad: 'Oksijen doygunluğu', neden: 'Gece ortalaması; birkaç gece üst üste düşükse doktora danışman için not.' },
  { id: 'yag', tur: 'bodyFat', surum: 8, ad: 'Vücut yağı (tartı)', neden: 'Akıllı tartın ölçüyorsa, mezura yüzdesinden ayrı bir seri olarak.' },
  { id: 'tansiyon', tur: 'bloodPressure', surum: 8, ad: 'Tansiyon', neden: 'Saat ya da cihaz ölçüyorsa Sağlık > Tansiyon\'a eklensin.' },
  // yeni: 24 Aralık. Eskiden bağlanmış kişide izin verilmemiştir; saat sayfası "Yeni veriler için izin ver" düğmesiyle ister.
  { id: 'kalp', tur: 'heartRate', surum: 8, ad: 'Nabız', yeni: true, neden: 'Gün içindeki en düşük, ortalama ve en yüksek nabzın Sağlık ekranında görünsün.' },
  { id: 'mesafe', tur: 'distance', surum: 8, ad: 'Mesafe', yeni: true, neden: 'Saatinin ölçtüğü günlük yol.' },
  { id: 'aktifKalori', tur: 'calories', surum: 8, ad: 'Hareket kalorisi', yeni: true, neden: 'Yalnız gösterilir, günlük kalori hedefine eklenmez.' },
  { id: 'kat', tur: 'flightsClimbed', surum: 8, ad: 'Çıkılan kat', yeni: true, neden: 'Merdivende geçen emeğin görünsün.' },
  { id: 'solunum', tur: 'respiratoryRate', surum: 8, ad: 'Solunum', yeni: true, neden: 'Uykudaki solunum sayın, yalnız gösterge.' },
  { id: 'vo2', tur: 'vo2Max', surum: 8, ad: 'Kondisyon (VO₂ max)', yeni: true, neden: 'Saatinin kondisyon tahmini.' },
];
export const HC_YAZ = [
  { id: 'kilo', tur: 'weight', surum: 7, ad: 'Kilo', neden: 'Kiloa\'da girdiğin tartı diğer uygulamalarda da görünsün.' },
  { id: 'su', tur: 'dietaryWater', surum: 7, ad: 'Su', neden: 'İçtiğin su Google Health\'te de görünsün.' },
  { id: 'beslenme', tur: ['dietaryEnergyConsumed', 'dietaryProtein'], surum: 8, ad: 'Beslenme (gün toplamı)', neden: 'Bir önceki günün kalori ve proteini Google Health\'e yazılsın.' },
];
const turler = (l) => l.flatMap((x) => (Array.isArray(x.tur) ? x.tur : [x.tur]));

// Eklenti çağrısına zaman aşımı (118/adim). Health Connect hizmeti bazen hiç yanıt vermez (hizmet bağlantısı kopması,
// güncelleme sırasında, düşük bellek). Yanıtsız kalan tek bir söz eşitlemenin tek-uçuş kilidini (surer) oturum boyunca
// açık tutuyordu: sonraki her yenileme aynı asılı söze bağlanıyor, uygulama kapatılıp açılana dek adım gelmiyordu.
// Testler kısaltabilsin diye nesne içinde (ms).
export const HC_SURE = { asim: 20000 };
export function sureli(soz, ms = HC_SURE.asim, ad = 'istek') {
  let z;
  const asim = new Promise((_, red) => { z = setTimeout(() => red(Object.assign(new Error(`Health Connect yanıt vermedi (${ad}, ${Math.round(ms / 1000)} sn)`), { code: 'zaman-asimi' })), ms); });
  return Promise.race([Promise.resolve(soz), asim]).finally(() => clearTimeout(z));
}

// Eklenti ana sürümü (7 ya da 8+); bilinmiyorsa 7 varsay (en dar tür kümesi)
let surumSoz = null;
export function hcSurum() {
  const h = H();
  if (!h) return Promise.resolve(0);
  surumSoz ??= sureli(h.getPluginVersion(), 5000, 'sürüm').then((x) => parseInt(String(x?.version || '7'), 10) || 7).catch(() => 7);
  return surumSoz;
}
// Kullanıcı türü kapatmadıysa açık. Sonradan eklenen türler, kişi yalnız adımı seçtiyse (telefonum saysın) kendiliğinden açılmaz.
const YENI = new Set(HC_OKU.filter((x) => x.yeni).map((x) => x.id));
export const turAcik = (s, yon, id) => { const o = s.hc?.[yon]; return o?.[id] ?? (yon === 'oku' && YENI.has(id) && o ? o.nabiz !== false || o.uyku !== false : true); };
const acik = turAcik;
export async function hcTurleri(s = store.get()) {
  const v = await hcSurum();
  const oku = HC_OKU.filter((x) => x.surum <= v && acik(s, 'oku', x.id));
  const yaz = HC_YAZ.filter((x) => x.surum <= v && acik(s, 'yaz', x.id));
  return { v, oku, yaz };
}

// Saf: saatlik adım (8.x, bucket 'hour') → gunler[t].adimSaatlik [24]; elle girilmiş günde dokunulmaz
export function hcSaatlikBirlestir(s, saatlik) {
  const gunluk = {};
  for (const x of saatlik || []) {
    const d = new Date(x.startDate);
    const t = anahtar(d);
    (gunluk[t] ??= Array(24).fill(0))[d.getHours()] += Math.max(0, Math.round(x.value || 0));
  }
  for (const [t, l] of Object.entries(gunluk)) {
    const g = (s.gunler[t] ??= gun(t));
    if (g.adim && g.adimKaynak !== 'hc' && g.adimKaynak !== 'tel') continue;
    g.adimSaatlik = l;
  }
}
// Yerel gece yarısı, n gün önce (yaz saati geçişinde de doğru gün: setDate takvimle sayar)
export function gunBasi(d = new Date(), n = 0) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - n);
  return x;
}

// Saf: eklentinin günlük ve saatlik toplama dilimleri → [{ t, deger }].
// Eklenti 8.x 'day' dilimini Health Connect'in süre (Duration) toplamasıyla, BAŞLANGIÇ ANINDAN itibaren 24 saatlik
// parçalara böler; bu yüzden sorgu yerel gece yarısından başlatılır. Gün anahtarı dilimin ortasından alınır (yaz saati
// geçişinde dilim 23:00 ya da 01:00'de başlasa bile doğru güne düşer). Bugünün toplamı saatlik dilimlerden de çıkar:
// ikisi aynı Health Connect toplamasıdır (çift sayımı Health Connect ayıklar); günlük dilim gelmezse saatlik toplam geçer.
// saatlikBas verilirse (118/adim) o andan sonraki günler YALNIZ saatlik dilimlerden toplanır: 24 saatlik süre dilimleri
// yaz saati geçişinden sonra 23:00 ya da 01:00'de başlar, gece yarısına yakın adımı komşu güne yazar (sonbaharda bugün
// şişer, ilkbaharda dün şişer); saat dilimleri ise geçişten sonra da yerel saat başına denk gelir.
export function adimGunluk(gunluk = [], saatlik = [], bugunT = anahtar(), saatlikBas = null) {
  const top = {};
  for (const x of gunluk || []) {
    const bas = new Date(x.startDate).getTime();
    const son = x.endDate ? new Date(x.endDate).getTime() : bas + 86400000;
    if (!Number.isFinite(bas) || !(x.value > 0)) continue;
    const t = anahtar(new Date(bas + Math.max(0, son - bas) / 2));
    top[t] = (top[t] || 0) + x.value;
  }
  if (saatlikBas && Array.isArray(saatlik)) {
    const ilk = anahtar(saatlikBas), basMs = saatlikBas.getTime();
    for (const t of Object.keys(top)) if (t >= ilk) delete top[t];
    for (const x of saatlik) {
      const d = new Date(x.startDate);
      if (!(d.getTime() >= basMs)) continue;
      const t = anahtar(d);
      top[t] = (top[t] || 0) + Math.max(0, x.value || 0);
    }
    return Object.entries(top).filter(([, d]) => d > 0).map(([t, deger]) => ({ t, deger }));
  }
  const saatToplam = (saatlik || []).filter((x) => anahtar(new Date(x.startDate)) === bugunT).reduce((a, x) => a + Math.max(0, x.value || 0), 0);
  if (saatToplam > (top[bugunT] || 0)) top[bugunT] = saatToplam;
  return Object.entries(top).map(([t, deger]) => ({ t, deger }));
}

// Eklentiden adım okuma (8.x toplama, 7.x örnekler). h: Health eklentisi; döner { adim: [{ t, deger }], saatlik }
// saatGun: son kaç gün saatlik dilimlerden (yaz saatinde de kesin gün toplamı + adım detayının saat saat grafiği)
export async function adimOku(h, v, bitis = new Date(), { gunSayisi = 30, kisaBas = gunBasi(bitis, gunSayisi), saatGun = 7 } = {}) {
  if (v >= 8) {
    const bas = gunBasi(bitis, gunSayisi);
    const { samples } = await sureli(h.queryAggregated({ dataType: 'steps', startDate: ISO(bas), endDate: ISO(bitis), bucket: 'day', aggregation: 'sum' }), HC_SURE.asim, 'adım günlük');
    // Son saatGun günün saat saat dağılımı (bugün dahil, yerel gece yarısından); olmazsa yalnız günlük dilimler geçer
    const saatlikBas = gunBasi(bitis, Math.max(1, saatGun) - 1);
    let saatlik = null;
    try {
      saatlik = (await sureli(h.queryAggregated({ dataType: 'steps', startDate: ISO(saatlikBas), endDate: ISO(bitis), bucket: 'hour', aggregation: 'sum' }), HC_SURE.asim, 'adım saatlik')).samples || [];
    } catch (e) { console.warn('HC saatlik adım okunamadı', e); }
    return { adim: adimGunluk(samples, saatlik, anahtar(bitis), saatlik ? saatlikBas : null), saatlik };
  }
  // 7.x: toplama yok; örnekleri güne topla (aynı adımı yazan iki kaynak varsa çok olanı al: çift sayım olmasın)
  const l = await oku(h, 'steps', kisaBas, bitis, 5000);
  const gunler = {};
  for (const x of l) {
    const t = anahtar(new Date(x.startDate)), k = x.sourceId || x.sourceName || '?';
    ((gunler[t] ??= {})[k] = (gunler[t][k] || 0) + x.value);
  }
  return { adim: Object.entries(gunler).map(([t, kaynak]) => ({ t, deger: Math.max(...Object.values(kaynak)) })), saatlik: null };
}

// Eklenti hatası → sade Türkçe (kullanıcıya); teknik ayrıntı ayrıca "ayrinti"de tutulur (tanılamada kopyalanır).
// Kotlin tarafının iletileri: HealthPlugin.availabilityReason, queryAggregated 'permission-denied', HC kota iletisi.
export function hcHataMetni(e) {
  const m = `${e?.code || ''} ${e?.message || e || ''}`;
  if (/zaman-asimi|yanıt vermedi/i.test(m)) return 'Health Connect yanıt vermedi. Biraz sonra yeniden denenir; sürerse telefonu yeniden başlat.';
  if (/needs an update|update required/i.test(m)) return 'Health Connect güncellenmeli. Play Store\'dan güncelle.';
  if (/unavailable|not installed|availability unknown/i.test(m)) return 'Bu telefonda Health Connect yok ya da kapalı.';
  if (/permission|securityexception|not allowed|izin/i.test(m)) return 'Kiloa\'nın bu veriyi okuma izni yok ya da geri alınmış.';
  if (/rate.?limit|quota/i.test(m)) return 'Health Connect kısa sürede çok sorgulandı; birkaç dakika sonra kendiliğinden düzelir.';
  if (/background|foreground/i.test(m)) return 'Uygulama arka plandayken okunamadı; öne gelince yeniden denenir.';
  return 'Health Connect veriyi veremedi.';
}
export const hcHataKaydi = (e) => ({ hata: hcHataMetni(e), ayrinti: `${e?.code ? `${e.code}: ` : ''}${String(e?.message || e)}`.slice(0, 300) });

// Adım kartının boş durumu (adım yokken alt satır). destek: Health eklentisi var mı (yalnız APK).
export function adimBosNotu(s, destek = hcDestek()) {
  if (!destek) return 'Telefon uygulamasında kendiliğinden gelir';
  if (s.saatKur?.telBas || (s.telAdim?.acik && !s.hc?.bagli)) return 'Telefonun sayıyor, henüz adım yok';
  if (!s.hc?.bagli) return 'Henüz adım yok';
  if (s.hc.durum?.hazir === false) return /update/i.test(s.hc.durum.neden || '') ? 'Health Connect güncellenmeli' : 'Health Connect kullanılamıyor';
  if (s.hc.tani?.adim?.izinYok || (Array.isArray(s.hc.izin) && !s.hc.izin.includes('steps'))) return 'Adım izni verilmedi';
  if (s.hc.tani?.adim?.hata) return 'Adım okunamadı';
  return 'Henüz adım gelmedi';
}

// Saf birleştirme (adım ve kilo): adimlar [{ t, deger }], kilolar [{ t, kg, zaman, kaynakAd? }]
export function hcBirlestir(s, adimlar, kilolar) {
  let degisen = 0;
  for (const { t, deger, kaynakAd, yer, kaynaklar, saatlik } of adimlar) {
    const adim = Math.round(deger);
    if (!(adim > 0)) continue;
    const g = (s.gunler[t] ??= { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [], adim: 0 });
    // Telefonun kendi sayacı ('tel') yedektir: Health Connect o gün adım veriyorsa onunki geçer, ikisi toplanmaz
    if (!g.adim || g.adimKaynak === 'hc' || g.adimKaynak === 'tel') {
      if (g.adim !== adim) degisen++;
      g.adim = adim;
      g.adimKaynak = 'hc';
      delete g.adimHc;
      // Hangi uygulama, saat mi telefon mu: ekranda açıkça yazılır (bilinmiyorsa eskisi kalır)
      if (kaynakAd) { g.adimKaynakAd = kaynakAd; if (yer) g.adimYer = yer; else delete g.adimYer; if (kaynaklar?.length > 1) g.adimKaynaklar = kaynaklar.slice(0, 4); else delete g.adimKaynaklar; }
      if (saatlik) g.adimSaatlik = saatlik;
    } else if (g.adimHc !== adim) {
      // Elle girilmiş gün (118/adim kök neden 5): elle girilen geçerli kalır, ama Health Connect'in sayısı yanında
      // tutulur. Eskiden hiç görünmüyordu; sabah elle yazılan sayı akşama dek "eşitleme çalışmıyor" gibi duruyordu.
      g.adimHc = adim;
    }
  }
  // Aynı günün son ölçümü geçerli. Denge kurulumundan önceki tartılar "geçmiş" işaretli (grafikte gri).
  const gunluk = {};
  for (const k of kilolar) if (!gunluk[k.t] || k.zaman > gunluk[k.t].zaman) gunluk[k.t] = k;
  const kurulum = s.profil?.baslangicTarih;
  for (const k of Object.values(gunluk)) {
    const kg = Math.round(k.kg * 10) / 10;
    if (!(kg >= 30 && kg <= 350)) continue;
    const i = s.tarti.findIndex((x) => x.t === k.t);
    const kayit = { t: k.t, kg, kaynak: 'hc', ...(k.kaynakAd ? { kaynakAd: k.kaynakAd } : {}), ...(kurulum && k.t < kurulum ? { gecmis: true } : {}) };
    if (i < 0) { s.tarti.push(kayit); degisen++; }
    else if (s.tarti[i].kaynak === 'hc' && s.tarti[i].kg !== kg) { s.tarti[i] = kayit; degisen++; }
  }
  if (degisen) {
    s.tarti.sort((a, b) => a.t.localeCompare(b.t));
    if (s.tarti.length) s.profil.kilo = s.tarti[s.tarti.length - 1].kg;
  }
  return degisen;
}

// Elle girilmiş günde "Health Connect'inkini kullan": gün yeniden Health Connect kaynaklı olur (sonraki eşitlemeler günceller)
export function hcAdimKullan(s, t) {
  const g = s.gunler?.[t];
  if (!g?.adimHc) return false;
  g.adim = g.adimHc;
  g.adimKaynak = 'hc';
  delete g.adimHc;
  return true;
}

// turler: { oku: [id], yaz: [id] } verilirse yalnız onlar istenir ve açık kalır (saat akışı, "Telefonum saysın").
// Android izin penceresini üst üste iki kez reddedince bir daha göstermez: red sayısı tutulur, ekran ayara yönlendirir.
export async function hcBaglan({ turler: secim } = {}) {
  const h = H();
  if (!h) return { ok: false, neden: 'apk' };
  const uygun = await sureli(h.isAvailable(), 5000, 'durum').catch(() => ({ available: false }));
  if (!uygun?.available) return { ok: false, neden: /update/i.test(uygun?.reason || '') ? 'guncelle' : 'yok' };
  if (secim) store.guncelle((s) => {
    s.hc = { ...(s.hc || {}), oku: Object.fromEntries(HC_OKU.map((x) => [x.id, secim.oku.includes(x.id)])), yaz: Object.fromEntries(HC_YAZ.map((x) => [x.id, (secim.yaz || []).includes(x.id)])) };
  });
  const { v, oku, yaz } = await hcTurleri();
  const istek = { read: turler(oku), write: turler(yaz), ...(v >= 8 ? { requestHistoryAccess: true } : {}) };
  const red = () => {
    const kez = (store.get().hc?.red || 0) + 1;
    store.guncelle((s) => { s.hc = { ...(s.hc || {}), red: kez }; });
    return { ok: false, neden: 'red', kez };
  };
  try {
    await h.requestAuthorization(istek);
  } catch {
    return red();
  }
  const durum = await sureli(h.checkAuthorization(istek), 10000, 'izin').catch(() => null);
  if (durum && !(durum.readAuthorized || []).length) return red();
  await bagliYaz(durum);
  return { ok: true };
}
async function bagliYaz(durum) {
  store.guncelle((s) => {
    s.hc = { ...(s.hc || {}), bagli: true, tarih: new Date().toISOString(), izin: durum?.readAuthorized || [], izinYaz: durum?.writeAuthorized || [], gecmisIzin: !!durum?.historyAccessAuthorized };
    delete s.hc.red;
  });
  await hcSenkron().catch((e) => { console.warn('HC ilk eşitleme', e); });
  hcBaslat(); // açılışta bağlı değilse dinleyiciler kurulmamıştı: öne gelince yenileme bu oturumda da çalışsın
}
/** Pencere açmadan izne bakar: kullanıcı izni Health Connect ayarından verip döndüyse bağlar. Döner: bağlı mı */
export async function hcIzinBak() {
  const h = H();
  if (!h?.checkAuthorization) return false;
  try {
    const { oku, yaz } = await hcTurleri();
    const durum = await sureli(h.checkAuthorization({ read: turler(oku), write: turler(yaz) }), 10000, 'izin');
    if (!(durum?.readAuthorized || []).length) return false;
    await bagliYaz(durum);
    return true;
  } catch { return false; }
}

export function hcKes() {
  store.guncelle((s) => { s.hc = { ...(s.hc || {}), bagli: false }; });
}

export function hcTurAc(yon, id, acikMi) {
  store.guncelle((s) => { s.hc ??= {}; (s.hc[yon] ??= {})[id] = acikMi; });
}

const ISO = (d) => d.toISOString();
const gunOnce = (d, n) => new Date(d.getTime() - n * 86400000);
async function oku(h, dataType, bas, bitis, limit = 1000) {
  const { samples } = await sureli(h.readSamples({ dataType, startDate: ISO(bas), endDate: ISO(bitis), limit }), HC_SURE.asim, dataType);
  return samples || [];
}

// Tek uçuş: aynı anda iki eşitleme yapılmaz (eski sorgunun sonucu yenisinin üstüne yazılamaz, sırayla birleşir).
// Sürerken gelen istek (ör. "Şimdi eşitle") eskisine bağlanıp onun bayat sonucunu almaz: bitince bir kez daha okunur.
let surer = null, bekleyen = null;
export function hcSenkron() {
  sonDeneme = Date.now();
  if (!surer) {
    surer = senkron().finally(() => { surer = null; });
    return surer;
  }
  bekleyen ??= surer.catch(() => {}).then(() => { bekleyen = null; return hcSenkron(); });
  return bekleyen;
}
async function senkron() {
  const h = H();
  if (!h || !store.get().hc?.bagli) return 0;
  const hv = await import('./hcVeri.js');
  const { v, oku: okunan, yaz } = await hcTurleri();
  // Health Connect hazır mı (güncelleme gerekebilir, kaldırılmış olabilir): değilse okunmaz, kart ve tanılama sade söyler
  // Eksik eklentide (ör. duman testindeki sahte) yöntem yoksa engel sayılmaz
  const uygun = !h.isAvailable ? { available: true } : await sureli(h.isAvailable(), 5000, 'durum').catch((e) => ({ available: false, reason: String(e?.message || e) }));
  if (!uygun.available) {
    const k = hcHataKaydi(new Error(uygun.reason || 'Health Connect unavailable'));
    store.guncelle((s) => {
      if (!s.hc?.bagli) return;
      s.hc.durum = { hazir: false, neden: uygun.reason || null };
      s.hc.tani = { ...(s.hc.tani || {}), adim: k };
      s.hc.sonHata = { zaman: new Date().toISOString(), ...k };
    });
    return 0;
  }
  // İzin her eşitlemede yeniden sorulur (118/adim kök neden 3): izin yalnız bağlanırken kaydediliyordu; Health Connect
  // ayarından geri alınınca kart "okunamadı" diyor, sonradan verilince "izin verilmedi" yazısı takılı kalıyordu.
  // İzni olmayan tür hiç sorgulanmaz (her seferinde SecurityException ve kota harcamak yerine).
  const durum = !h.checkAuthorization ? null : await sureli(h.checkAuthorization({ read: turler(okunan), write: turler(yaz) }), 10000, 'izin').catch(() => null);
  const izinli = durum ? new Set(durum.readAuthorized || []) : null;
  const izinVar = (x) => !izinli || [].concat(x.tur).every((t) => izinli.has(t));
  const bitis = new Date();
  const s0 = store.get();
  // Geçmiş izni varsa ilk eşitlemede son 12 ayın kilo ve adımı (uyarlanabilir harcama ve manken zaman çizelgesi dolu başlar)
  const gecmisAl = v >= 8 && s0.hc?.gecmisIzin && !s0.hc?.gecmisAlindi;
  const uzun = gunOnce(bitis, gecmisAl ? 365 : 30);
  // Tür başına pencere: o tür daha önce geldiyse son eşitlemeden beri (en az 10 gün), hiç gelmediyse 30 gün. Eskiden ilk
  // eşitlemeden sonra her tür 10 güne iniyordu: uykuyu sonradan açanın önceki geceleri hiç okunmuyordu.
  const araGun = s0.hc?.sonSenk ? Math.ceil((bitis - new Date(s0.hc.sonSenk)) / 86400000) + 2 : 30;
  const pencere = (id) => (s0.hc?.gelen?.[id] ? Math.min(30, Math.max(10, araGun)) : 30);
  const kisa = (id) => gunOnce(bitis, pencere(id));
  const veri = {}, tani = {};
  for (const x of okunan) if (!izinVar(x)) tani[x.id] = { izinYok: true };
  const tur = (id) => okunan.some((x) => x.id === id && izinVar(x));
  const dene = async (id, fn) => { try { veri[id] = await fn(); } catch (e) { console.warn('HC okunamadı:', id, e); tani[id] = hcHataKaydi(e); } };

  if (tur('adim')) await dene('adim', async () => {
    const r = await adimOku(h, v, bitis, { gunSayisi: gecmisAl ? 365 : 30, kisaBas: kisa('adim') });
    if (r.saatlik) veri.adimSaatlik = r.saatlik;
    // Ham kayıtlar gün gün okunur (sınır günü kesmesin): hangi uygulama ne yazmış, saat mi telefon mu
    const hamGun = v < 8 ? 0 : Math.min(10, s0.hc?.gelen?.adim ? Math.max(2, araGun) : 10), ham = [];
    for (let i = 0; i < hamGun; i++) {
      try { ham.push(...await oku(h, 'steps', gunBasi(bitis, i), i ? gunBasi(bitis, i - 1) : bitis, 3000)); } catch (e) { console.warn('HC ham adım okunamadı', e); break; }
    }
    return hv.adimBirlestir(r.adim, hv.adimKaynaklari(ham)).map((x) => ({ ...x, startDate: `${x.t}T12:00:00` })); // taniOzeti örnek tarihine bakar: gün anahtarının öğlesi
  });
  if (tur('kilo')) await dene('kilo', async () => (await oku(h, 'weight', uzun, bitis)).filter((x) => !hv.kendiKaydimiz(x))
    .map((x) => ({ t: anahtar(new Date(x.startDate)), kg: x.value, zaman: new Date(x.startDate).getTime(), kaynakAd: hv.kayitKaynagi(x), startDate: x.startDate, sourceName: x.sourceName })));
  if (tur('egzersiz')) await dene('egzersiz', async () => (await sureli(h.queryWorkouts({ startDate: ISO(kisa('egzersiz')), endDate: ISO(bitis), limit: 200 }), HC_SURE.asim, 'egzersiz')).workouts || []);
  for (const [id, dt] of [['uyku', 'sleep'], ['nabiz', 'restingHeartRate'], ['hrv', 'heartRateVariability'], ['spo2', 'oxygenSaturation'], ['yag', 'bodyFat'], ['tansiyon', 'bloodPressure']]) {
    if (tur(id)) await dene(id, () => oku(h, dt, id === 'yag' ? uzun : kisa(id), bitis));
  }
  // Gün gün saat verileri: toplamı olanlar toplamadan (kaynağı birkaç ham kayıttan), ötekiler örneklerden
  const kaynak = {};
  for (const [id, dt] of [['kalp', 'heartRate'], ['mesafe', 'distance'], ['aktifKalori', 'calories']]) {
    if (tur(id)) await dene(id, async () => {
      const bas = gunBasi(bitis, pencere(id)), r = await sureli(h.queryAggregated({ dataType: dt, startDate: ISO(bas), endDate: ISO(bitis), bucket: 'day', aggregation: id === 'kalp' ? ['average', 'min', 'max'] : 'sum' }), HC_SURE.asim, dt);
      let l = hv.dilimGunleri(r.samples);
      // Health Connect toplamı yalnız öncelik listesindeki uygulamalardan yapar; saatin uygulaması listede değilse ham kayıtlar kaynak kaynak toplanır
      if (!l.length && id !== 'kalp') l = hv.ornekGunleri(await oku(h, dt, bas, bitis), true);
      const son = l.length ? await oku(h, dt, gunOnce(bitis, 7), bitis, 20).catch(() => []) : [];
      if (son.length) kaynak[id] = hv.kayitKaynagi(son[0]);
      if (id === 'kalp' && l.length) for (const t of hv.seriGunleri(store.get(), Array.from({ length: 7 }, (_, i) => anahtar(gunOnce(bitis, 6 - i))))) { // gün içi ölçümler: günün kendi kayıtları
        const b1 = new Date(`${t}T00:00:00`), son1 = new Date(b1); son1.setDate(son1.getDate() + 1);
        const o = await oku(h, dt, b1, son1 > bitis ? bitis : son1, 3000).catch(() => null); if (o) (veri.kalpSeri ??= {})[t] = o; else break;
      }
      return l.map((x) => ({ ...x, startDate: `${x.t}T12:00:00`, ...(kaynak[id] ? { kaynakAd: kaynak[id] } : {}) }));
    });
  }
  for (const [id, dt] of [['kat', 'flightsClimbed'], ['solunum', 'respiratoryRate'], ['vo2', 'vo2Max']]) {
    if (tur(id)) await dene(id, async () => { const l = await oku(h, dt, kisa(id), bitis); if (l.length) kaynak[id] = hv.kayitKaynagi(l[0]); return l; });
  }
  for (const x of okunan) if (!tani[x.id]) tani[x.id] = hv.taniOzeti(veri[x.id], bitis);

  let degisen = 0;
  let kesildi = false;
  store.guncelle((s) => {
    // Eşitleme sürerken bağlantı kesildiyse sonuç yazılmaz
    if (!s.hc?.bagli) { kesildi = true; return; }
    s.hc.durum = { hazir: true };
    if (durum) { s.hc.izin = durum.readAuthorized || []; s.hc.izinYaz = durum.writeAuthorized || []; }
    if (tani.adim?.hata) s.hc.sonHata = { zaman: bitis.toISOString(), ...tani.adim };
    else if (veri.adim) delete s.hc.sonHata; // adım yeniden okundu: eski hata tanılamada "var" görünmesin
    degisen += hcBirlestir(s, veri.adim || [], veri.kilo || []);
    if (veri.adimSaatlik) hcSaatlikBirlestir(s, veri.adimSaatlik);
    if (veri.egzersiz) degisen += hv.egzersizBirlestir(s, veri.egzersiz);
    if (veri.uyku) degisen += hv.uykuBirlestir(s, veri.uyku);
    if (veri.nabiz) degisen += hv.nabizBirlestir(s, veri.nabiz);
    if (veri.hrv || veri.spo2) degisen += hv.gostergeBirlestir(s, { hrv: veri.hrv, spo2: veri.spo2 });
    if (veri.yag) degisen += hv.yagBirlestir(s, veri.yag);
    if (veri.tansiyon) degisen += hv.tansiyonBirlestir(s, veri.tansiyon);
    for (const id of ['kalp', 'mesafe', 'aktifKalori']) if (veri[id]?.length) degisen += hv.gunlukBirlestir(s, id, veri[id], kaynak[id]);
    for (const id of ['kat', 'solunum', 'vo2']) if (veri[id]?.length) degisen += hv.gunlukBirlestir(s, id, hv.ornekGunleri(veri[id], id === 'kat'), kaynak[id]);
    if (veri.kalpSeri) { degisen += hv.seriBirlestir(s, veri.kalpSeri, anahtar(bitis)); delete s.hcGunluk.kalpSaat; }
    for (const x of okunan) if (veri[x.id]?.length) (s.hc.gelen ??= {})[x.id] ??= bitis.toISOString();
    s.hc.sonSenk = bitis.toISOString();
    s.hc.tani = tani;
    // Geçmiş bir kez alınır: kilo okuması kapalıysa da adım geldiyse (eskiden her eşitleme 365 gün sorguluyordu)
    if (gecmisAl && (veri.kilo || veri.adim)) s.hc.gecmisAlindi = true;
  });
  // Beslenme yazımı: tamamlanmış ve henüz yazılmamış günlerin öğün toplamı
  if (!kesildi && yaz.some((x) => x.id === 'beslenme') && (!durum || (durum.writeAuthorized || []).includes('dietaryEnergyConsumed'))) await beslenmeYaz(h, hv);
  return degisen;
}

async function beslenmeYaz(h, hv) {
  const { gunToplam } = await import('./calc.js');
  const s = store.get();
  const yazilan = {};
  for (const t of hv.yazilacakGunler(s, anahtar())) {
    const top = gunToplam(t);
    const bas = new Date(`${t}T00:00:00`), son = new Date(`${t}T23:59:00`);
    try {
      await sureli(h.saveSample({ dataType: 'dietaryEnergyConsumed', value: Math.round(top.k), startDate: ISO(bas), endDate: ISO(son) }), HC_SURE.asim, 'beslenme');
      if (top.p > 0) await sureli(h.saveSample({ dataType: 'dietaryProtein', value: Math.round(top.p), startDate: ISO(bas), endDate: ISO(son) }), HC_SURE.asim, 'protein').catch(() => {});
      yazilan[t] = true;
    } catch (e) { console.warn('HC beslenme yazılamadı', e); break; }
  }
  if (Object.keys(yazilan).length) store.guncelle((x) => { x.hc.yazilan = { ...(x.hc.yazilan || {}), ...yazilan }; });
}

// Elle girilen kilo ve su Health Connect'e de yazılır (bağlıysa ve tür açıksa). Hata olursa sessizce geçilir.
export function hcKiloYaz(kg, tarih) {
  if (!hcBagli() || !acik(store.get(), 'yaz', 'kilo')) return;
  const zaman = tarih === anahtar() ? new Date() : new Date(tarih + 'T08:00:00');
  H().saveSample({ dataType: 'weight', value: kg, startDate: zaman.toISOString(), endDate: zaman.toISOString() }).catch(() => {});
}
export function hcSuYaz(ml) {
  if (!hcBagli() || ml <= 0 || !acik(store.get(), 'yaz', 'su')) return;
  const z = new Date();
  H().saveSample({ dataType: 'dietaryWater', value: ml / 1000, startDate: z.toISOString(), endDate: z.toISOString() }).catch(() => {});
}

// Health Connect ayarlarını aç (8.x; uygulama önceliği ayarı için)
export function hcAyarlariAc() {
  return H()?.openHealthConnectSettings?.().then(() => true).catch(() => false) ?? Promise.resolve(false);
}

// Uygulama öne gelince yenileme: görünürlük, Capacitor 'resume', pencere odağı aynı anda gelebilir; 20 sn içinde
// ikinci kez okunmaz. Açık durdukça 5 dakikada bir (adım gün içinde sürekli artar).
const YENILE_ARALIK = 20 * 1000;
let sonDeneme = 0;
export function hcYenile(simdi = Date.now()) {
  const tel = !!store.get().telAdim?.acik;
  if ((!hcBagli() && !tel) || simdi - sonDeneme < YENILE_ARALIK) return null;
  sonDeneme = simdi;
  // Önce Health Connect, sonra telefonun kendi sayacı (yalnız Health Connect'in adım vermediği günleri doldurur)
  return (hcBagli() ? hcSenkron().catch(() => 0) : Promise.resolve(0)).then(async (n) => (tel ? n + (await (await import('./telefonAdim.js')).telSenkron().catch(() => 0)) : n));
}
let baslatildi = false;
export function hcBaslat() {
  if ((!hcBagli() && !store.get().telAdim?.acik) || baslatildi || typeof document === 'undefined') return;
  baslatildi = true;
  hcYenile();
  const gorunur = () => document.visibilityState === 'visible';
  document.addEventListener('visibilitychange', () => { if (gorunur()) hcYenile(); });
  document.addEventListener('resume', () => hcYenile()); // Capacitor: uygulama öne gelince
  globalThis.addEventListener?.('focus', () => { if (gorunur()) hcYenile(); });
  eklenti('App')?.addListener?.('appStateChange', (d) => { if (d?.isActive) hcYenile(); });
  setInterval(() => { if (gorunur()) hcYenile(); }, 5 * 60 * 1000);
}
