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
  // Telefonun kendi sayacı: Haziran 2026'ya dek "android", sonra cihaza özel com.android.healthconnect.phone.* (Android belgesi)
  [/^android$|healthconnect\.phone/i, 'Telefon'], [/xiaomi|mi\.health|mifit|mi fitness/i, 'Mi Fitness'], [/zepp|huami|amazfit/i, 'Zepp'],
  [/google\.android\.apps\.fitness|google fit|\.fit\b/i, 'Google Fit'], [/fitbit|google health/i, 'Google Health'],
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
  // Aynı antrenmanı iki uygulama yazdıysa (ör. Health Sync ve Google Health) uzun olan alınır, öteki sayılmaz
  const aralik = (w) => [new Date(w.startDate).getTime(), new Date(w.endDate).getTime()];
  const kaynak = (w) => w.sourceId || w.sourceName || '?';
  const sirali = [...(workouts || [])].filter((w) => !kendiKaydimiz(w)).sort((a, b) => (aralik(b)[1] - aralik(b)[0]) - (aralik(a)[1] - aralik(a)[0]) || kaynak(a).localeCompare(kaynak(b)));
  const alinan = [];
  for (const w of sirali) {
    const bas = new Date(w.startDate);
    const [b1, s1] = aralik(w);
    const cift = alinan.some((x) => { if (kaynak(x) === kaynak(w)) return false; const [b2, s2] = aralik(x); return Math.min(s1, s2) - Math.max(b1, b2) > (s1 - b1) / 2; });
    if (cift) {
      const g0 = s.gunler?.[gunAnahtari(bas)], i0 = (g0?.hareket || []).findIndex((x) => x.id === 'hc-' + (w.platformId || b1) && x.kaynak === 'hc');
      if (i0 >= 0) { g0.hareket.splice(i0, 1); n++; }
      continue;
    }
    alinan.push(w);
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

/** Uyku: oturumlar (8.x 'sleep' örnekleri, evreler varsa stages) → saglikVeri.uyku. Elle girilen gece önceliklidir.
 *  Bir gece = aralarında en çok 3 saat uyanıklık olan parçalar; aradaki boşluk uyku sayılmaz. Öğle uykusu geceye katılmaz,
 *  sekerleme (dk) olarak ayrı durur. Aynı geceyi iki uygulama yazdıysa (ör. Health Sync ve Google Health) yalnız biri alınır. */
const UYKU_ARA = 180; // dk
export function uykuBirlestir(s, ornekler) {
  const kaynaklar = {};
  for (const x of ornekler || []) {
    if (kendiKaydimiz(x)) continue;
    const bas = new Date(x.startDate), son = new Date(x.endDate);
    if (!(son > bas)) continue;
    const dk = (son - bas) / 60000;
    const p = { bas, son, uyanik: x.sleepState === 'awake' ? dk : 0, derin: x.sleepState === 'deep' ? dk : 0, rem: x.sleepState === 'rem' ? dk : 0, evreli: ['deep', 'rem', 'light'].includes(x.sleepState) };
    for (const e of x.stages || []) {
      p.evreli = true;
      const edk = e.durationMinutes ?? (new Date(e.endDate) - new Date(e.startDate)) / 60000;
      if (['awake', 'deep', 'rem'].includes(e.stage)) p[{ awake: 'uyanik', deep: 'derin', rem: 'rem' }[e.stage]] += edk;
    }
    (kaynaklar[x.sourceId || x.sourceName || '?'] ??= { ad: x.sourceName || x.sourceId, l: [] }).l.push(p);
  }
  // Kaynak kaynak bloklar; blok, uyanılan güne yazılır
  const gunler = {};
  for (const { ad, l } of Object.values(kaynaklar)) {
    l.sort((a, b) => a.bas - b.bas || b.son - a.son);
    const bloklar = [];
    for (const p of l) {
      const o = bloklar.at(-1);
      if (o && p.son <= o.son) continue; // aynı oturumun tekrarı ya da içinde kalan parça
      if (o && (p.bas - o.son) / 60000 <= UYKU_ARA) {
        o.uyanik += p.uyanik + Math.max(0, (p.bas - o.son) / 60000); o.derin += p.derin; o.rem += p.rem; o.evreli ||= p.evreli; o.son = p.son;
      } else bloklar.push({ ...p, kaynak: ad });
    }
    for (const o of bloklar) {
      o.uyku = (o.son - o.bas) / 60000 - o.uyanik;
      const sa = o.bas.getHours();
      o.gunduz = o.uyku < 180 && sa >= 10 && sa < 20;
      ((gunler[gunAnahtari(o.son)] ??= {})[ad] ??= []).push(o);
    }
  }
  s.saglikVeri ??= {};
  const l = (s.saglikVeri.uyku ??= []);
  let n = 0;
  for (const [t, kay] of Object.entries(gunler)) {
    const gece = (bl) => bl.filter((o) => !o.gunduz && o.uyku >= 60 && (o.son - o.bas) / 60000 <= 16 * 60).sort((a, b) => b.uyku - a.uyku)[0];
    const aday = Object.values(kay).map((bl) => ({ bl, g: gece(bl) })).filter((x) => x.g).sort((a, b) => (b.g.evreli - a.g.evreli) || (b.g.uyku - a.g.uyku))[0];
    if (!aday) continue;
    const ge = aday.g, sekerleme = Math.round(aday.bl.filter((o) => o.gunduz && o.uyku >= 10).reduce((a, o) => a + o.uyku, 0));
    const kayit = { t, yatis: saatDk(ge.bas), kalkis: saatDk(ge.son), saat: Math.round((ge.uyku / 60) * 10) / 10, kaynak: 'hc', kaynakAd: kaynakAdi(ge.kaynak),
      ...(ge.evreli ? { derin: Math.round((ge.derin / ge.uyku) * 100), rem: Math.round((ge.rem / ge.uyku) * 100) } : {}), ...(sekerleme ? { sekerleme } : {}) };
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
    if (i >= 0 && l[i].kaynak !== 'hc') continue; // elle girilen gün önceliklidir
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
