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
  [/google\.android\.apps\.fitness|google fit/i, 'Google Fit'], [/fitbit|google health/i, 'Google Health'],
  [/garmin/i, 'Garmin Connect'], [/withings/i, 'Withings'], [/renpho/i, 'Renpho'], [/strava/i, 'Strava'], [/kiloa|denge|io\.github\.denge/i, 'Kiloa'],
  [/oura/i, 'Oura'], [/polar/i, 'Polar'], [/gadgetbridge/i, 'Gadgetbridge'],
];
export function kaynakAdi(ham) {
  if (!ham) return 'Health Connect';
  for (const [re, ad] of KAYNAK_AD) if (re.test(ham)) return ad;
  return /\./.test(ham) ? ham.split('.').pop() : ham;
}
// Kaydın kaynağı: önce yazan uygulama (sourceId). sourceName cihaz etiketi olabilir ("HUAWEI WATCH GT 4"); yalnız ona bakılınca
// Health Sync'in taşıdığı kayıt Huawei Health'in kendisinden gelmiş gibi görünüyordu. Tanınmayan paket adında cihaz adı yazılır.
export const kayitKaynagi = (x) => (x?.sourceId === 'com.apple.health' ? x.sourceName || 'Apple Sağlık' : x?.sourceId && KAYNAK_AD.some(([re]) => re.test(x.sourceId)) ? kaynakAdi(x.sourceId) : kaynakAdi(x?.sourceName || x?.sourceId));
// Kayıt nerede ölçüldü: 'tel' telefonun sayacı, 'saat' bilek ya da yüzük, null bilinmiyor (uygulama ikisini de yazabilir)
const SAAT_TIP = ['watch', 'fitnessBand', 'ring', 'chestStrap'];
export function kayitYeri(x) {
  if (SAAT_TIP.includes(x?.deviceType)) return 'saat';
  if (x?.deviceType === 'phone' || kaynakAdi(x?.sourceId) === 'Telefon') return 'tel';
  return null;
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
    const kayit = { id, tip: tur.id, ad: tur.ad, dk, kcal: egzersizKcal(w.totalEnergyBurned, Math.round((tur.met - 1) * kg * (dk / 60))), kaynak: 'hc', kaynakAd: kayitKaynagi(w), saat: saatDk(bas) };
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
const EVRE_KOD = { awake: 'u', light: 'h', asleep: 'h', deep: 'd', rem: 'r' };
const CIZGI_GECE = 30; // evre çizgisi son 30 gecede tutulur (localStorage küçük kalsın)
export function uykuBirlestir(s, ornekler) {
  const kaynaklar = {};
  for (const x of ornekler || []) {
    if (kendiKaydimiz(x)) continue;
    const bas = new Date(x.startDate), son = new Date(x.endDate);
    if (!(son > bas)) continue;
    const dk = (son - bas) / 60000;
    const p = { bas, son, uyanik: x.sleepState === 'awake' ? dk : 0, derin: x.sleepState === 'deep' ? dk : 0, rem: x.sleepState === 'rem' ? dk : 0, evreli: ['deep', 'rem'].includes(x.sleepState), cizgi: [] };
    for (const e of x.stages || []) {
      const edk = e.durationMinutes ?? (new Date(e.endDate) - new Date(e.startDate)) / 60000;
      // Yalnız "uyuyor" evresi gönderen uygulamada derin ve REM ölçülmemiştir: %0 yazılmaz
      if (['deep', 'rem'].includes(e.stage) && edk > 0) p.evreli = true;
      if (['awake', 'deep', 'rem'].includes(e.stage)) p[{ awake: 'uyanik', deep: 'derin', rem: 'rem' }[e.stage]] += edk;
      if (EVRE_KOD[e.stage] && e.startDate && e.endDate) p.cizgi.push([+new Date(e.startDate), Math.round(edk), EVRE_KOD[e.stage]]);
    }
    for (const e of x.evreler || []) if (EVRE_KOD[e.stage]) p.cizgi.push([+new Date(e.startDate), Math.round((new Date(e.endDate) - new Date(e.startDate)) / 60000), EVRE_KOD[e.stage]]); // Apple: süreler toplam, çizgi parça parça
    if (!x.stages?.length && EVRE_KOD[x.sleepState]) p.cizgi.push([+bas, Math.round(dk), EVRE_KOD[x.sleepState]]);
    (kaynaklar[x.sourceId || x.sourceName || '?'] ??= { ad: kayitKaynagi(x), l: [] }).l.push(p);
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
        o.uyanik += p.uyanik + Math.max(0, (p.bas - o.son) / 60000); o.derin += p.derin; o.rem += p.rem; o.evreli ||= p.evreli; o.cizgi.push([+o.son, Math.round((p.bas - o.son) / 60000), 'u'], ...p.cizgi); o.son = p.son;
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
    const kayit = { t, yatis: saatDk(ge.bas), kalkis: saatDk(ge.son), saat: Math.round((ge.uyku / 60) * 10) / 10, kaynak: 'hc', kaynakAd: ge.kaynak,
      ...(ge.evreli ? { derin: Math.round((ge.derin / ge.uyku) * 100), rem: Math.round((ge.rem / ge.uyku) * 100), evre: evreOzeti(ge) } : {}), ...(sekerleme ? { sekerleme } : {}) };
    const i = l.findIndex((x) => x.t === t);
    if (silindi(s, 'uyku', t)) continue;
    if (i >= 0 && l[i].kaynak !== 'hc') continue; // elle girilen (ya da düzeltilen) gece
    if (i >= 0) { if (JSON.stringify(l[i]) !== JSON.stringify(kayit)) { l[i] = kayit; n++; } } else { l.push(kayit); n++; }
  }
  l.sort((a, b) => a.t.localeCompare(b.t));
  for (const x of l.slice(0, -CIZGI_GECE)) if (x.evre?.c) delete x.evre.c;
  return n;
}
// Dakikalar ve çizgi: { d, r, h, u: dakika, c: "h40 d55 r20 …" } (c sırayla evre ve dakikası; yatıştan kalkışa boşluksuz).
// Saatin evre yazmadığı 5 dakikadan uzun aralık 'x' olur (ölçülmedi): uydurma evre çizilmez, kısa boşluk komşusuna katılır
function evreOzeti(o) {
  const l = o.cizgi.filter((x) => x[1] > 0).sort((a, b) => a[0] - b[0]), c = [];
  let uc = +o.bas;
  const ekle = (k, dk) => { dk = Math.round(dk); if (dk <= 0) return; const son = c.at(-1); if (son?.[0] === k) son[1] += dk; else c.push([k, dk]); };
  for (const [b, dk, k] of l) { const s1 = b + dk * 60000; if (s1 <= uc) continue; if (b - uc >= 60000) ekle(b - uc >= 3e5 ? 'x' : c.at(-1)?.[0] || k, (b - uc) / 60000); ekle(k, (s1 - Math.max(b, uc)) / 60000); uc = s1; }
  if (+o.son - uc >= 60000) ekle(+o.son - uc >= 3e5 ? 'x' : c.at(-1)?.[0] || 'x', (+o.son - uc) / 60000);
  const y = (x) => Math.round(x), bos = l.length ? c.filter((x) => x[0] === 'x').reduce((a, x) => a + x[1], 0) : 0;
  return { d: y(o.derin), r: y(o.rem), h: Math.max(0, y(o.uyku - o.derin - o.rem - bos)), u: y(o.uyanik), ...(bos ? { x: bos } : {}), ...(l.length ? { c: c.map(([k, dk]) => k + dk).join(' ') } : {}) };
}
// Kişinin sildiği saat kaydı sonraki eşitlemede geri gelmesin (yazan: js/saglik.js sil)
const silindi = (s, tur, no) => !!s.hc?.silinen?.[`${tur}-${no}`];

// Günlük tek değerli ölçüler (dinlenme nabzı): gün başına ortalama; elle girilen gün önceliklidir
function gunlukOrtalama(ornekler) {
  const g = {};
  for (const x of ornekler || []) {
    if (kendiKaydimiz(x) || !(x.value > 0)) continue;
    const t = gunAnahtari(new Date(x.startDate));
    (g[t] ??= { top: 0, n: 0, kaynak: kayitKaynagi(x) });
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
    if (silindi(s, 'nabiz', t) || (i >= 0 && l[i].kaynak !== 'hc')) continue;
    const kayit = { t, deger: d, kaynak: 'hc', kaynakAd: kaynak };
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
      if (t < sinir || (ad === 'spo2' && !(d >= 70 && d <= 100))) continue;
      if (yeni.get(t)?.deger !== d) n++;
      yeni.set(t, { t, deger: d });
    }
    s.hcGosterge[ad] = [...yeni.values()].filter((x) => x.t >= sinir).sort((a, b) => a.t.localeCompare(b.t));
  }
  return n;
}

/** Gün gün saat verileri (nabız aralığı, mesafe, aktif kalori, kat, solunum, kondisyon) → s.hcGunluk[id], son 60 gün.
 *  liste: [{ t, deger }]; 'kalp' için [{ t, ort, min?, max? }]. kaynakAd bilinmiyorsa eskisi kalır. */
const GUNLUK_SINIR = { kalp: [25, 240, 0], mesafe: [1, 300000, 0], aktifKalori: [1, 12000, 0], kat: [1, 600, 0], solunum: [4, 60, 1], vo2: [10, 95, 1] };
export function gunlukBirlestir(s, id, liste, kaynakAd = null, bugun = gunAnahtari(new Date())) {
  const [alt, ust, ond] = GUNLUK_SINIR[id] || [];
  if (alt == null) return 0;
  const sinir = gunAnahtari(new Date(new Date(bugun + 'T12:00:00').getTime() - 60 * 86400000)), y = (x) => Math.round(x * 10 ** ond) / 10 ** ond;
  s.hcGunluk ??= {};
  const m = new Map((s.hcGunluk[id] || []).map((x) => [x.t, x]));
  let n = 0;
  for (const x of liste || []) {
    const ana = id === 'kalp' ? x.ort : x.deger;
    if (x.t < sinir || x.t > bugun || !(ana >= alt && ana <= ust)) continue;
    const kayit = id === 'kalp' ? { t: x.t, ort: y(x.ort), ...(x.min >= alt && x.max <= ust ? { min: y(x.min), max: y(x.max) } : {}) } : { t: x.t, deger: y(x.deger) };
    if (JSON.stringify(m.get(x.t)) !== JSON.stringify(kayit)) n++;
    m.set(x.t, kayit);
  }
  s.hcGunluk[id] = [...m.values()].filter((x) => x.t >= sinir).sort((a, b) => a.t.localeCompare(b.t));
  if (kaynakAd && s.hcGunluk[id].length) (s.hcGunluk.kaynak ??= {})[id] = kaynakAd;
  return n;
}
/** Saf: toplama dilimleri ('day') → gün gün liste. values varsa nabız aralığı, yoksa tek değer. */
export function dilimGunleri(dilimler) {
  const m = {};
  for (const x of dilimler || []) {
    const b = +new Date(x.startDate), e = x.endDate ? +new Date(x.endDate) : b + 86400000;
    if (!Number.isFinite(b)) continue;
    const t = gunAnahtari(new Date(b + Math.max(0, e - b) / 2)), v = x.values;
    if (v && 'average' in v) { if (v.average > 0) m[t] = { t, ort: v.average, min: v.min, max: v.max }; } else if (x.value > 0) m[t] = { t, deger: (m[t]?.deger || 0) + x.value };
  }
  return Object.values(m).sort((a, b) => a.t.localeCompare(b.t));
}
/** Saf: ham örnekler → gün gün. topla: kaynak kaynak toplam, çok olan kaynak (çift sayım olmaz); değilse ortalama */
export function ornekGunleri(ornekler, topla = false) {
  if (!topla) return gunlukOrtalama(ornekler);
  return Object.entries(kaynakToplam(ornekler)).map(([t, k]) => ({ t, deger: Math.max(...Object.values(k).map((x) => x.adim)) }));
}

// ---------- Adım: hangi uygulama ne kadar yazdı
// Health Connect'in günlük toplamı öncelik sırasıyla çalışır: üstteki uygulama tek "günlük toplam" kaydı yazdıysa saatin
// ayrıntılı adımını örter ve gün eksik çıkar. Bu yüzden ham kayıtlar kaynak kaynak toplanır; gün, Health Connect'in toplamı
// ile en çok sayan tek kaynağın büyüğüdür (iki kaynak hiçbir zaman toplanmaz).
const UZUN_KAYIT = 6 * 3600000; // bir kaynağın hem gün toplamını hem ayrıntısını yazması: ikisi ayrı sayılır, büyüğü geçer
function kaynakToplam(ornekler) {
  const gunler = {};
  for (const x of ornekler || []) {
    if (kendiKaydimiz(x) || !(x.value > 0)) continue;
    const b = +new Date(x.startDate), e = Math.max(b, +new Date(x.endDate || x.startDate));
    if (!Number.isFinite(b)) continue;
    const t = gunAnahtari(new Date(b + (e - b) / 2)), k = x.sourceId || x.sourceName || '?';
    const g = ((gunler[t] ??= {})[k] ??= { ad: kayitKaynagi(x), yer: null, uzun: 0, l: [] });
    g.yer = g.yer === 'saat' ? 'saat' : kayitYeri(x) || g.yer;
    if (e - b >= UZUN_KAYIT) g.uzun = Math.max(g.uzun, x.value); else g.l.push([b, e, x.value]);
  }
  for (const g of Object.values(gunler)) for (const k of Object.values(g)) {
    k.saatlik = Array(24).fill(0);
    let top = 0, uc = -Infinity;
    // Aynı uygulamanın çakışan kayıtları (yeniden eşitleme, düzeltilmiş dakika) bir kez sayılır
    for (const [b, e, v] of k.l.sort((a, c) => a[0] - c[0] || c[1] - a[1])) {
      if (e <= uc && e > b) continue;
      const pay = e > b ? v * ((e - Math.max(b, uc)) / (e - b)) : b === uc ? 0 : v;
      top += pay; k.saatlik[new Date(b).getHours()] += pay; uc = Math.max(uc, e);
    }
    k.adim = Math.max(top, k.uzun); k.tam = top >= k.uzun; delete k.l;
  }
  return gunler;
}
/** Saf: ham adım kayıtları → { [t]: { kaynaklar: [{ ad, yer, adim }] (çoktan aza), deger, ad, yer, saatlik } } */
export function adimKaynaklari(ornekler) {
  const cikti = {};
  for (const [t, g] of Object.entries(kaynakToplam(ornekler))) {
    const l = Object.values(g).filter((x) => x.adim > 0).sort((a, b) => b.adim - a.adim);
    if (!l.length) continue;
    const cok = l[0], asil = cok.yer !== 'tel' ? cok : l.find((x) => x.yer !== 'tel' && x.adim >= cok.adim / 2) || cok; // telefon biraz fazla saysa da saat asıl kaynaktır
    cikti[t] = { deger: Math.round(cok.adim), ad: asil.ad, yer: asil.yer, saatlik: cok.tam ? cok.saatlik.map(Math.round) : null, kaynaklar: l.map((x) => ({ ad: x.ad, yer: x.yer, adim: Math.round(x.adim) })) };
  }
  return cikti;
}
/** Saf: Health Connect toplamı + ham kaynaklar → gün listesi ({ t, deger, kaynakAd, yer, kaynaklar }) */
export function adimBirlestir(adim, ham) {
  const m = new Map((adim || []).map((x) => [x.t, { ...x }]));
  for (const [t, h] of Object.entries(ham || {})) {
    const o = m.get(t) || { t, deger: 0 };
    m.set(t, { ...o, deger: Math.max(o.deger, h.deger), kaynakAd: h.ad, yer: h.yer, kaynaklar: h.kaynaklar, ...(h.deger > o.deger * 1.02 && h.saatlik ? { saatlik: h.saatlik } : {}) });
  }
  return [...m.values()].sort((a, b) => a.t.localeCompare(b.t));
}

/** Vücut yağı (akıllı tartı) → saglikVeri.yagTarti: Navy yüzdesinden ayrı seri */
export function yagBirlestir(s, ornekler) {
  s.saglikVeri ??= {};
  const l = (s.saglikVeri.yagTarti ??= []);
  let n = 0;
  for (const { t, deger, kaynak } of gunlukOrtalama(ornekler)) {
    const d = Math.round(deger * 10) / 10;
    if (!(d >= 3 && d <= 70) || silindi(s, 'yagTarti', t)) continue;
    const i = l.findIndex((x) => x.t === t);
    const kayit = { t, yuzde: d, kaynak: 'hc', kaynakAd: kaynak };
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
    if (silindi(s, 'tansiyon', `${t}-${zaman}`) || l.some((y) => y.t === t && y.zaman === zaman)) continue;
    l.push({ t, zaman, buyuk: Math.round(x.systolic), kucuk: Math.round(x.diastolic), kaynak: 'hc', kaynakAd: kayitKaynagi(x) });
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
  const kaynaklar = [...new Set(l.map((x) => x.kaynakAd || kayitKaynagi(x)))];
  // Son kayıt bütün okunan aralıktan: 7 günden eskiyse "ne zamandır gelmiyor" söylenebilsin
  const son = (ornekler || []).reduce((m, x) => Math.max(m, new Date(x.endDate || x.startDate).getTime()), 0);
  return { sayi: l.length, kaynaklar, son: son ? new Date(son).toISOString() : null };
}

// ---------- Yazma: tamamlanmış günlerin öğün toplamları (Google Health'te de kalori görünsün)
/** Yazılacak günler: dünden geriye en çok 7 gün, kaydı olan ve daha önce yazılmamış günler */
export function yazilacakGunler(s, bugun = gunAnahtari(new Date())) {
  const yazilan = s.hc?.yazilan || {};
  return Object.keys(s.gunler).filter((t) => t < bugun && !yazilan[t] && t >= gunAnahtari(new Date(new Date(bugun + 'T12:00:00').getTime() - 7 * 86400000))
    && Object.values(s.gunler[t].ogun || {}).some((l) => l.length)).sort();
}

// ---------- Gün içi nabız ----------
// Ölçümler 5 dakikalık ortalamayla saklanır: 'başlangıç:değer değer…|başlangıç:…' (dilim numarası 0–287; son 7 gün)
const DILIM = 5, SERI_GUN = 7;
/** Saf: saklanan yazı → [[dakika, atım]] */
export const seriOku = (c) => String(c || '').split('|').filter(Boolean).flatMap((p) => { const [b, l] = p.split(':'); return l.split(' ').map((v, i) => [(+b + i) * DILIM, +v]); });
/** Saf: bir günün ham ölçümleri → saklanan yazı. İki uygulama yazdıysa en çok ölçümü olan alınır */
export function seriYaz(ornekler, t) {
  const kay = {};
  for (const x of ornekler || []) { const d = new Date(x.startDate); if (kendiKaydimiz(x) || !(x.value >= 25 && x.value <= 240) || gunAnahtari(d) !== t) continue; const k = (kay[x.sourceId || x.sourceName || '?'] ??= { n: 0, m: new Map() }), i = Math.floor((d.getHours() * 60 + d.getMinutes()) / DILIM), o = k.m.get(i) || [0, 0]; o[0] += x.value; o[1]++; k.n++; k.m.set(i, o); }
  const en = Object.values(kay).sort((a, b) => b.n - a.n)[0]; if (!en) return '';
  const z = seriZirve(ornekler, t); if (z) en.m.set(Math.floor(z[0] / DILIM), [z[1], 1]); // günün zirvesi ortalamada erimesin: çizgi ile yazılan sayı aynı
  let c = '', once = -2; for (const [i, [top, n]] of [...en.m].sort((a, b) => a[0] - b[0])) { c += i === once + 1 ? ` ${Math.round(top / n)}` : `${c ? '|' : ''}${i}:${Math.round(top / n)}`; once = i; }
  return c;
}
const gunArasi = (a, b) => Math.round((new Date(`${b}T12:00:00`) - new Date(`${a}T12:00:00`)) / 864e5);
/** gunler: { t: ham ölçümler }. tam: üzerinden iki gün geçmişken okundu, yeniden okunmaz (saat dünün verisini bugün de gönderebilir) */
/** Saf: günün en yüksek tek ölçümü [dakika, atım] (seriyle aynı uygulamadan; dilim ortalaması zirveyi düşürür) */
export function seriZirve(ornekler, t) {
  const n = {}, l = (ornekler || []).filter((x) => !kendiKaydimiz(x) && x.value >= 25 && x.value <= 240 && gunAnahtari(new Date(x.startDate)) === t); for (const x of l) { const k = x.sourceId || x.sourceName || '?'; n[k] = (n[k] || 0) + 1; }
  const en = Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0], z = l.filter((x) => (x.sourceId || x.sourceName || '?') === en).reduce((a, x) => (!a || x.value > a.value ? x : a), null); if (!z) return null;
  const d = new Date(z.startDate); return [d.getHours() * 60 + d.getMinutes(), Math.round(z.value)];
}
export function seriBirlestir(s, gunler, bugun) {
  let n = 0; const k = ((s.hcGunluk ??= {}).kalpSeri ??= {});
  for (const [t, l] of Object.entries(gunler)) { const c = seriYaz(l, t), eski = k[t], tam = gunArasi(t, bugun) >= 2; if (!c) { if (tam) k[t] = { ...eski, s: eski?.s || '', tam }; continue; } if (eski?.s !== c) n++; k[t] = { s: c, z: seriZirve(l, t), ...(tam ? { tam } : {}) }; }
  for (const t of Object.keys(k).sort().slice(0, -SERI_GUN)) delete k[t];
  return n;
}
/** Okunacak günler: bugün, ardından bitmemiş en yeni iki gün (Health Connect okuma sınırı için azar azar) */
export const seriGunleri = (s, son7) => { const k = s.hcGunluk?.kalpSeri || {}; return [son7.at(-1), ...son7.slice(0, -1).reverse().filter((t) => !k[t]?.tam).slice(0, 2)]; };
