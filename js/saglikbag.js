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
];
export const HC_YAZ = [
  { id: 'kilo', tur: 'weight', surum: 7, ad: 'Kilo', neden: 'Denge\'de girdiğin tartı diğer uygulamalarda da görünsün.' },
  { id: 'su', tur: 'dietaryWater', surum: 7, ad: 'Su', neden: 'İçtiğin su Google Health\'te de görünsün.' },
  { id: 'beslenme', tur: ['dietaryEnergyConsumed', 'dietaryProtein'], surum: 8, ad: 'Beslenme (gün toplamı)', neden: 'Bir önceki günün kalori ve proteini Google Health\'e yazılsın.' },
];
const turler = (l) => l.flatMap((x) => (Array.isArray(x.tur) ? x.tur : [x.tur]));

// Eklenti ana sürümü (7 ya da 8+); bilinmiyorsa 7 varsay (en dar tür kümesi)
let surumSoz = null;
export function hcSurum() {
  const h = H();
  if (!h) return Promise.resolve(0);
  surumSoz ??= h.getPluginVersion().then((x) => parseInt(String(x?.version || '7'), 10) || 7).catch(() => 7);
  return surumSoz;
}
const acik = (s, yon, id) => s.hc?.[yon]?.[id] !== false; // kullanıcı türü kapatmadıysa açık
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
    if (g.adim && g.adimKaynak !== 'hc') continue;
    g.adimSaatlik = l;
  }
}
// Saf birleştirme (adım ve kilo): adimlar [{ t, deger }], kilolar [{ t, kg, zaman, kaynakAd? }]
export function hcBirlestir(s, adimlar, kilolar) {
  let degisen = 0;
  for (const { t, deger } of adimlar) {
    const g = s.gunler[t] || gun(t);
    const adim = Math.round(deger);
    if (adim <= 0) continue;
    if (!g.adim || g.adimKaynak === 'hc') {
      if (g.adim !== adim) degisen++;
      g.adim = adim;
      g.adimKaynak = 'hc';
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

export async function hcBaglan() {
  const h = H();
  if (!h) return { ok: false, neden: 'apk' };
  const uygun = await h.isAvailable().catch(() => ({ available: false }));
  if (!uygun.available) return { ok: false, neden: 'yok' };
  const { v, oku, yaz } = await hcTurleri();
  const istek = { read: turler(oku), write: turler(yaz), ...(v >= 8 ? { requestHistoryAccess: true } : {}) };
  try {
    await h.requestAuthorization(istek);
  } catch {
    return { ok: false, neden: 'red' };
  }
  const durum = await h.checkAuthorization(istek).catch(() => null);
  const okuma = durum?.readAuthorized || [];
  if (durum && !okuma.length) return { ok: false, neden: 'red' };
  store.guncelle((s) => {
    s.hc = { ...(s.hc || {}), bagli: true, tarih: new Date().toISOString(), izin: okuma, izinYaz: durum?.writeAuthorized || [], gecmisIzin: !!durum?.historyAccessAuthorized };
  });
  await hcSenkron();
  return { ok: true };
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
  const { samples } = await h.readSamples({ dataType, startDate: ISO(bas), endDate: ISO(bitis), limit });
  return samples || [];
}

let surer = null;
export function hcSenkron() {
  surer ??= senkron().finally(() => { surer = null; });
  return surer;
}
async function senkron() {
  const h = H();
  if (!h || !store.get().hc?.bagli) return 0;
  const hv = await import('./hcVeri.js');
  const { v, oku: okunan, yaz } = await hcTurleri();
  const bitis = new Date();
  const s0 = store.get();
  // Geçmiş izni varsa ilk eşitlemede son 12 ayın kilo ve adımı (uyarlanabilir harcama ve manken zaman çizelgesi dolu başlar)
  const gecmisAl = v >= 8 && s0.hc?.gecmisIzin && !s0.hc?.gecmisAlindi;
  const uzun = gunOnce(bitis, gecmisAl ? 365 : 30);
  const kisa = gunOnce(bitis, s0.hc?.sonSenk ? 10 : 30);
  const veri = {}, tani = {};
  const tur = (id) => okunan.some((x) => x.id === id);
  const dene = async (id, fn) => { try { veri[id] = await fn(); } catch (e) { console.warn('HC okunamadı:', id, e); tani[id] = { hata: String(e?.message || e) }; } };

  if (tur('adim')) await dene('adim', async () => {
    if (v >= 8) {
      const { samples } = await h.queryAggregated({ dataType: 'steps', startDate: ISO(uzun), endDate: ISO(bitis), bucket: 'day', aggregation: 'sum' });
      // Bugünün saat saat dağılımı (adım detayı); olmazsa yalnız günlük toplam gösterilir
      try {
        const sabah = new Date(bitis); sabah.setHours(0, 0, 0, 0);
        veri.adimSaatlik = (await h.queryAggregated({ dataType: 'steps', startDate: ISO(sabah), endDate: ISO(bitis), bucket: 'hour', aggregation: 'sum' })).samples || [];
      } catch (e) { console.warn('HC saatlik adım okunamadı', e); }
      return (samples || []).map((x) => ({ t: anahtar(new Date(x.startDate)), deger: x.value, startDate: x.startDate }));
    }
    // 7.x: toplama yok; örnekleri güne topla (aynı adımı yazan iki kaynak varsa çok olanı al: çift sayım olmasın)
    const l = await oku(h, 'steps', kisa, bitis, 5000);
    const gunler = {};
    for (const x of l) {
      const t = anahtar(new Date(x.startDate)), k = x.sourceId || x.sourceName || '?';
      ((gunler[t] ??= {})[k] = (gunler[t][k] || 0) + x.value);
    }
    return Object.entries(gunler).map(([t, kaynak]) => ({ t, deger: Math.max(...Object.values(kaynak)), startDate: `${t}T12:00:00` }));
  });
  if (tur('kilo')) await dene('kilo', async () => (await oku(h, 'weight', uzun, bitis)).filter((x) => !hv.kendiKaydimiz(x))
    .map((x) => ({ t: anahtar(new Date(x.startDate)), kg: x.value, zaman: new Date(x.startDate).getTime(), kaynakAd: hv.kaynakAdi(x.sourceName || x.sourceId), startDate: x.startDate, sourceName: x.sourceName })));
  if (tur('egzersiz')) await dene('egzersiz', async () => (await h.queryWorkouts({ startDate: ISO(kisa), endDate: ISO(bitis), limit: 200 })).workouts || []);
  for (const [id, dt] of [['uyku', 'sleep'], ['nabiz', 'restingHeartRate'], ['hrv', 'heartRateVariability'], ['spo2', 'oxygenSaturation'], ['yag', 'bodyFat'], ['tansiyon', 'bloodPressure']]) {
    if (tur(id)) await dene(id, () => oku(h, dt, id === 'yag' ? uzun : kisa, bitis));
  }
  for (const x of okunan) if (!tani[x.id]) tani[x.id] = hv.taniOzeti(veri[x.id], bitis);

  let degisen = 0;
  store.guncelle((s) => {
    degisen += hcBirlestir(s, veri.adim || [], veri.kilo || []);
    if (veri.adimSaatlik) hcSaatlikBirlestir(s, veri.adimSaatlik);
    if (veri.egzersiz) degisen += hv.egzersizBirlestir(s, veri.egzersiz);
    if (veri.uyku) degisen += hv.uykuBirlestir(s, veri.uyku);
    if (veri.nabiz) degisen += hv.nabizBirlestir(s, veri.nabiz);
    if (veri.hrv || veri.spo2) degisen += hv.gostergeBirlestir(s, { hrv: veri.hrv, spo2: veri.spo2 });
    if (veri.yag) degisen += hv.yagBirlestir(s, veri.yag);
    if (veri.tansiyon) degisen += hv.tansiyonBirlestir(s, veri.tansiyon);
    s.hc.sonSenk = bitis.toISOString();
    s.hc.tani = tani;
    if (gecmisAl && veri.kilo) s.hc.gecmisAlindi = true;
  });
  // Beslenme yazımı: tamamlanmış ve henüz yazılmamış günlerin öğün toplamı
  if (yaz.some((x) => x.id === 'beslenme')) await beslenmeYaz(h, hv);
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
      await h.saveSample({ dataType: 'dietaryEnergyConsumed', value: Math.round(top.k), startDate: ISO(bas), endDate: ISO(son) });
      if (top.p > 0) await h.saveSample({ dataType: 'dietaryProtein', value: Math.round(top.p), startDate: ISO(bas), endDate: ISO(son) }).catch(() => {});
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

let baslatildi = false;
export function hcBaslat() {
  if (!hcBagli() || baslatildi) return;
  baslatildi = true;
  hcSenkron();
  const gorunur = () => document.visibilityState === 'visible';
  document.addEventListener('visibilitychange', () => { if (gorunur()) hcSenkron(); });
  document.addEventListener('resume', () => hcSenkron()); // Capacitor: uygulama öne gelince
  setInterval(() => { if (gorunur()) hcSenkron(); }, 10 * 60 * 1000);
}
