// Health Connect verisinin Denge'ye birleştirilmesi (saf işlevler; Prompt S). Akıllı saat (ör. Huawei Watch GT 4 →
// Huawei Health → Health Sync → Health Connect) ve akıllı tartı verisi buradan geçer. Tarayıcı ve eklenti bilgisi yok:
// saglikbag.js okur, bu modül store durumunu (s) yerinde günceller ve kaç kaydın değiştiğini döndürür.
//
// Kurallar (docs/YOL_HARITASI.md Prompt S):
// - Elle girilen kayıt her zaman önceliklidir; Health Connect kaydı "hc" kaynaklı işaretlenir ve kaynak uygulama adı tutulur.
// - Saatin kalorisi hedefe doğrudan eklenmez: hareket kaydının kcal'i, saat değeri ile MET hesabı çok farklıysa küçüğü.
//   Hedefe ne kadarının ekleneceğine calc.hareketEki karar verir (uyarlanabilir harcamada hiç, formülde yarısı).
// - Vücut yağı (tartı) Navy yüzdesiyle karıştırılmaz: ayrı seri.
import { HAREKETLER } from './calc.js';

const iki = (n) => String(n).padStart(2, '0');
export const gunAnahtari = (d) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
const saatDk = (d) => `${iki(d.getHours())}:${iki(d.getMinutes())}`;
const gunKaydi = (s, t) => (s.gunler[t] ??= { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [] });

// ---------- Kaynak adı: paket adından okunur ad
const KAYNAK_AD = [
  [/huawei\.health|com\.huawei/i, 'Huawei Health'], [/healthsync|health\.sync|appyhapps/i, 'Health Sync'], [/samsung/i, 'Samsung Health'],
  [/xiaomi|mi\.health|mifit|zepp/i, 'Mi Fitness / Zepp'], [/google\.android\.apps\.fitness|fit\b/i, 'Google Fit'], [/fitbit/i, 'Fitbit'],
  [/garmin/i, 'Garmin Connect'], [/withings/i, 'Withings'], [/renpho/i, 'Renpho'], [/strava/i, 'Strava'], [/kiloa|denge|io\.github\.denge/i, 'Kiloa'],
];
export function kaynakAdi(ham) {
  if (!ham) return 'Health Connect';
  for (const [re, ad] of KAYNAK_AD) if (re.test(ham)) return ad;
  return /\./.test(ham) ? ham.split('.').pop() : ham;
}
// Denge'nin kendi yazdığı kayıt geri okunmasın (çift kayıt olmasın)
export const kendiKaydimiz = (x) => /io\.github\.denge|denge/i.test(`${x?.sourceId || ''} ${x?.sourceName || ''}`);

// ---------- Egzersiz oturumu türü → Denge hareketi
const TUR_ESLE = [
  [/walk|hik/i, 'yuruyus'], [/run|jog/i, 'kosu'], [/stationary|indoor.?cycl|spin/i, 'kondisyon-bisiklet'], [/cycl|bik/i, 'bisiklet'],
  [/strength|weight|functional/i, 'agirlik'], [/swim/i, 'yuzme'], [/ellip/i, 'eliptik'], [/stair|step/i, 'merdiven'], [/yoga|stretch/i, 'yoga'],
  [/pilates/i, 'pilates'], [/danc/i, 'dans'], [/soccer|football/i, 'futbol'], [/basket/i, 'basketbol'], [/tennis|padel|racket/i, 'tenis'],
];
export function hareketTuru(workoutType) {
  for (const [re, id] of TUR_ESLE) if (re.test(workoutType || '')) return HAREKETLER.find((h) => h.id === id);
  return { id: 'diger', ad: 'Egzersiz', met: 4 };
}

// Saatin kalorisi ile MET hesabı: %25'ten fazla farklıysa küçüğü (cihazlar genelde abartır; MET net harcamadır)
export function egzersizKcal(saatKcal, metKcal) {
  if (!(saatKcal > 0)) return metKcal;
  const a = Math.round(saatKcal);
  return Math.abs(a - metKcal) / Math.max(a, metKcal, 1) > 0.25 ? Math.min(a, metKcal) : a;
}

/** Egzersiz oturumları → gunler[t].hareket. workouts: [{ workoutType, duration (sn), totalEnergyBurned?, startDate, endDate, sourceName?, platformId? }] */
export function egzersizBirlestir(s, workouts, kg = s.profil.kilo) {
  let n = 0;
  for (const w of workouts || []) {
    if (kendiKaydimiz(w)) continue;
    const bas = new Date(w.startDate);
    const dk = Math.round((w.duration || (new Date(w.endDate) - bas) / 1000) / 60);
    if (!(dk >= 3 && dk <= 600)) continue;
    const t = gunAnahtari(bas);
    const g = gunKaydi(s, t);
    g.hareket ??= [];
    const id = 'hc-' + (w.platformId || bas.getTime());
    const tur = hareketTuru(w.workoutType);
    const kayit = { id, tip: tur.id, ad: tur.ad, dk, kcal: egzersizKcal(w.totalEnergyBurned, Math.round((tur.met - 1) * kg * (dk / 60))), kaynak: 'hc', kaynakAd: kaynakAdi(w.sourceName || w.sourceId), saat: saatDk(bas) };
    if (s.hc?.silinen?.[id]) continue; // kullanıcı sildiyse geri getirme
    const i = g.hareket.findIndex((x) => x.id === id);
    if (i >= 0) {
      if (g.hareket[i].kaynak !== 'hc') continue; // kullanıcı düzelttiyse onunki geçerli
      if (JSON.stringify(g.hareket[i]) !== JSON.stringify(kayit)) { g.hareket[i] = kayit; n++; }
      continue;
    }
    // Aynı gün aynı türden elle girilmiş hareket varsa saat kaydı eklenmez (elle girilenin saati yok; aynı oturum sayılır)
    if (g.hareket.some((x) => x.kaynak !== 'hc' && x.tip === tur.id)) continue;
    g.hareket.push(kayit);
    n++;
  }
  return n;
}

/** Uyku: oturumlar (8.x 'sleep' örnekleri, evreler varsa stages) → saglikVeri.uyku. Elle girilen gece önceliklidir. */
export function uykuBirlestir(s, ornekler) {
  const geceler = {};
  for (const x of ornekler || []) {
    if (kendiKaydimiz(x)) continue;
    const bas = new Date(x.startDate), son = new Date(x.endDate);
    if (!(son > bas)) continue;
    const t = gunAnahtari(son); // gece, uyanılan güne yazılır
    const ge = (geceler[t] ??= { bas, son, uyanik: 0, derin: 0, rem: 0, evreli: false, kaynak: x.sourceName || x.sourceId });
    if (bas < ge.bas) ge.bas = bas;
    if (son > ge.son) ge.son = son;
    const dk = (son - bas) / 60000;
    if (x.sleepState === 'awake') ge.uyanik += dk;
    if (x.sleepState === 'deep') ge.derin += dk;
    if (x.sleepState === 'rem') ge.rem += dk;
    for (const e of x.stages || []) {
      ge.evreli = true;
      const edk = e.durationMinutes ?? (new Date(e.endDate) - new Date(e.startDate)) / 60000;
      if (e.stage === 'awake') ge.uyanik += edk;
      else if (e.stage === 'deep') ge.derin += edk;
      else if (e.stage === 'rem') ge.rem += edk;
    }
    if (['deep', 'rem', 'light'].includes(x.sleepState)) ge.evreli = true;
  }
  s.saglikVeri ??= {};
  const l = (s.saglikVeri.uyku ??= []);
  let n = 0;
  for (const [t, ge] of Object.entries(geceler)) {
    const toplam = (ge.son - ge.bas) / 60000;
    const uyku = toplam - ge.uyanik;
    if (uyku < 60 || toplam > 16 * 60) continue;
    const kayit = { t, yatis: saatDk(ge.bas), kalkis: saatDk(ge.son), saat: Math.round((uyku / 60) * 10) / 10, kaynak: 'hc', kaynakAd: kaynakAdi(ge.kaynak),
      ...(ge.evreli && uyku > 0 ? { derin: Math.round((ge.derin / uyku) * 100), rem: Math.round((ge.rem / uyku) * 100) } : {}) };
    const i = l.findIndex((x) => x.t === t);
    if (i >= 0 && l[i].kaynak !== 'hc') continue; // elle girilen (ya da düzeltilen) gece
    if (i >= 0) { if (JSON.stringify(l[i]) !== JSON.stringify(kayit)) { l[i] = kayit; n++; } } else { l.push(kayit); n++; }
  }
  l.sort((a, b) => a.t.localeCompare(b.t));
  return n;
}

// Günlük tek değerli ölçüler (dinlenme nabzı): gün başına ortalama; elle girilen gün önceliklidir
function gunlukOrtalama(ornekler) {
  const g = {};
  for (const x of ornekler || []) {
    if (kendiKaydimiz(x) || !(x.value > 0)) continue;
    const t = gunAnahtari(new Date(x.startDate));
    (g[t] ??= { top: 0, n: 0, kaynak: x.sourceName || x.sourceId });
    g[t].top += x.value; g[t].n++;
  }
  return Object.entries(g).map(([t, v]) => ({ t, deger: v.top / v.n, kaynak: v.kaynak }));
}

/** Dinlenme nabzı → saglikVeri.nabiz (gün başına bir kayıt) */
export function nabizBirlestir(s, ornekler) {
  s.saglikVeri ??= {};
  const l = (s.saglikVeri.nabiz ??= []);
  let n = 0;
  for (const { t, deger, kaynak } of gunlukOrtalama(ornekler)) {
    const d = Math.round(deger);
    if (!(d >= 30 && d <= 150)) continue;
    const i = l.findIndex((x) => x.t === t);
    if (i >= 0 && l[i].kaynak !== 'hc') continue;
    const kayit = { t, deger: d, kaynak: 'hc', kaynakAd: kaynakAdi(kaynak) };
    if (i >= 0) { if (l[i].deger !== d) { l[i] = kayit; n++; } } else { l.push(kayit); n++; }
  }
  l.sort((a, b) => a.t.localeCompare(b.t));
  return n;
}

/** Kalp hızı değişkenliği ve oksijen doygunluğu: yalnızca gösterge (hcGosterge), gece/gün ortalaması, son 60 gün */
export function gostergeBirlestir(s, { hrv = [], spo2 = [] } = {}, bugun = gunAnahtari(new Date())) {
  s.hcGosterge ??= {};
  let n = 0;
  const sinir = gunAnahtari(new Date(new Date(bugun + 'T12:00:00').getTime() - 60 * 86400000));
  for (const [ad, ornek, yuvarla] of [['hrv', hrv, 0], ['spo2', spo2, 1]]) {
    const eski = s.hcGosterge[ad] || [];
    const yeni = new Map(eski.map((x) => [x.t, x]));
    for (const { t, deger } of gunlukOrtalama(ornek)) {
      const d = Math.round(deger * 10 ** yuvarla) / 10 ** yuvarla;
      if (ad === 'spo2' && !(d >= 70 && d <= 100)) continue;
      if (yeni.get(t)?.deger !== d) n++;
      yeni.set(t, { t, deger: d });
    }
    s.hcGosterge[ad] = [...yeni.values()].filter((x) => x.t >= sinir).sort((a, b) => a.t.localeCompare(b.t));
  }
  return n;
}

/** Vücut yağı (akıllı tartı) → saglikVeri.yagTarti: Navy yüzdesinden ayrı seri */
export function yagBirlestir(s, ornekler) {
  s.saglikVeri ??= {};
  const l = (s.saglikVeri.yagTarti ??= []);
  let n = 0;
  for (const { t, deger, kaynak } of gunlukOrtalama(ornekler)) {
    const d = Math.round(deger * 10) / 10;
    if (!(d >= 3 && d <= 70)) continue;
    const i = l.findIndex((x) => x.t === t);
    const kayit = { t, yuzde: d, kaynak: 'hc', kaynakAd: kaynakAdi(kaynak) };
    if (i >= 0) { if (l[i].yuzde !== d) { l[i] = kayit; n++; } } else { l.push(kayit); n++; }
  }
  l.sort((a, b) => a.t.localeCompare(b.t));
  return n;
}

/** Tansiyon → saglikVeri.tansiyon (aynı gün ve saatte kayıt varsa eklenmez) */
export function tansiyonBirlestir(s, ornekler) {
  s.saglikVeri ??= {};
  const l = (s.saglikVeri.tansiyon ??= []);
  let n = 0;
  for (const x of ornekler || []) {
    if (kendiKaydimiz(x) || !(x.systolic > 60 && x.diastolic > 30)) continue;
    const d = new Date(x.startDate);
    const t = gunAnahtari(d), zaman = saatDk(d);
    if (l.some((y) => y.t === t && y.zaman === zaman)) continue;
    l.push({ t, zaman, buyuk: Math.round(x.systolic), kucuk: Math.round(x.diastolic), kaynak: 'hc', kaynakAd: kaynakAdi(x.sourceName || x.sourceId) });
    n++;
  }
  l.sort((a, b) => (a.t + (a.zaman || '')).localeCompare(b.t + (b.zaman || '')));
  return n;
}

// ---------- Tartı dışı zafer ve uyarılar
/** Son 4 haftada dinlenme nabzı düşüşü (ilk ve son hafta ortalaması). ≥ 3 atım düşüş: "kondisyon iyileşiyor". */
export function nabizDususu(s, bugun = gunAnahtari(new Date())) {
  const l = s.saglikVeri?.nabiz || [];
  const gun = (n) => gunAnahtari(new Date(new Date(bugun + 'T12:00:00').getTime() - n * 86400000));
  const ort = (a, b) => { const x = l.filter((y) => y.t > a && y.t <= b).map((y) => y.deger); return x.length >= 3 ? x.reduce((p, q) => p + q, 0) / x.length : null; };
  const ilk = ort(gun(28), gun(21)), son = ort(gun(7), bugun);
  if (ilk == null || son == null) return null;
  const fark = Math.round(ilk - son);
  return { ilk: Math.round(ilk), son: Math.round(son), fark, iyi: fark >= 3 };
}

/** Birkaç gece üst üste oksijen doygunluğu %92'nin altında mı? (yargısız "doktora danış" notu; tanı değil) */
export function spo2Dusuk(s, gece = 3) {
  const l = (s.hcGosterge?.spo2 || []).slice(-gece);
  return l.length === gece && l.every((x) => x.deger < 92) ? l : null;
}

// ---------- Tanılama: her tür için son 7 günde kaç kayıt, hangi kaynaktan, son kayıt
export function taniOzeti(ornekler, bugun = new Date()) {
  const sinir = bugun.getTime() - 7 * 86400000;
  const l = (ornekler || []).filter((x) => new Date(x.startDate).getTime() >= sinir);
  const kaynaklar = [...new Set(l.map((x) => kaynakAdi(x.sourceName || x.sourceId)))];
  const son = l.reduce((m, x) => Math.max(m, new Date(x.endDate || x.startDate).getTime()), 0);
  return { sayi: l.length, kaynaklar, son: son ? new Date(son).toISOString() : null };
}

// ---------- Yazma: tamamlanmış günlerin öğün toplamları (Google Health'te de kalori görünsün)
/** Yazılacak günler: dünden geriye en çok 7 gün, kaydı olan ve daha önce yazılmamış günler */
export function yazilacakGunler(s, bugun = gunAnahtari(new Date())) {
  const yazilan = s.hc?.yazilan || {};
  return Object.keys(s.gunler).filter((t) => t < bugun && !yazilan[t] && t >= gunAnahtari(new Date(new Date(bugun + 'T12:00:00').getTime() - 7 * 86400000))
    && Object.values(s.gunler[t].ogun || {}).some((l) => l.length)).sort();
}
