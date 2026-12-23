// Apple Sağlık verisinin ortak saf işlevleri: kestirme metni (js/iphoneSaglik.js) ve dışa aktarma dosyası (js/appleDosya.js) kullanır.
// Hiçbir modül almaz: döngüsel bağımlılık olmasın, ekran ve kayıt olmadan da çalışsın.
const iki = (n) => String(n).padStart(2, '0');
export const gunAnahtari = (d) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
export const KAYNAK = 'com.apple.health';

const AY = { oca: 1, sub: 2, mar: 3, nis: 4, may: 5, haz: 6, tem: 7, agu: 8, eyl: 9, eki: 10, kas: 11, ara: 12 };
const sade = (x) => String(x || '').toLocaleLowerCase('tr').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').trim();
// ISO 8601 ya da telefonun Türkçe yazımı ("22 Ara 2026 07:10", "22.12.2026 07:10")
export function tarihCoz(m) {
  const t = String(m || '').trim();
  let e;
  if (/^\d{4}-\d{2}-\d{2}/.test(t)) { const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(t) ? t + 'T00:00:00' : t.replace(/([+-]\d{2})(\d{2})$/, '$1:$2')); return Number.isNaN(+d) ? null : d; }
  const saat = /(\d{1,2})[:.](\d{2})(?::\d{2})?\s*$/.exec(t), s = saat ? [+saat[1], +saat[2]] : [0, 0];
  if ((e = /^(\d{1,2})[./](\d{1,2})[./](\d{4})/.exec(t))) return new Date(+e[3], e[2] - 1, +e[1], ...s);
  if ((e = /^(\d{1,2})\s+(\p{L}+)\s+(\d{4})/u.exec(t)) && AY[sade(e[2]).slice(0, 3)]) return new Date(+e[3], AY[sade(e[2]).slice(0, 3)] - 1, +e[1], ...s);
  return null;
}
// "8.432", "8,432", "8432 adım" → 8432 (tam); "82,4 kg", "82.4" → 82.4; pound kiloya çevrilir
export function sayiCoz(m, tam = false) {
  const t = String(m || '').replace(/[\s\u00a0\u202f]/g, ' ').trim(), e = /^-?\d[\d., ]*/.exec(t);
  if (!e) return null;
  let x = e[0].trim().replace(/ /g, '').replace(/[.,]$/, '');
  if (tam && /^\d{1,3}([.,]\d{3})+/.test(x)) x = x.replace(/[.,](?=\d{3}(\D|$))/g, '');
  const son = Math.max(x.lastIndexOf('.'), x.lastIndexOf(','));
  if (son >= 0) x = x.slice(0, son).replace(/[.,]/g, '') + '.' + x.slice(son + 1);
  const n = Number(x);
  if (!Number.isFinite(n)) return null;
  return tam ? Math.round(n) : /\b(lb|lbs|pound)\b/i.test(t) ? n * 0.45359237 : n;
}
// Evre adları: iOS 26.5'in kendi Türkçesi (Yüzeyel, Derin, Uykuda, Yatakta, Uyanık) ve İngilizcesi
const EVRE = [[/^(core|yuzeyel|temel)/, 'hafif'], [/^(deep|derin)/, 'derin'], [/^rem/, 'rem'], [/^(asleep|uykuda|uyuyor|uyku)/, 'uyku'], [/^(in ?bed|yatakta)/, 'yatak'], [/^(awake|uyanik)/, 'uyanik']];
export const evreCoz = (m) => EVRE.find(([re]) => re.test(sade(m)))?.[1] || null;

// ---------- Uyku
const birlesim = (l) => { let top = 0, uc = -Infinity; for (const x of [...l].sort((a, b) => a.bas - b.bas)) { if (x.son > uc) { top += x.son - Math.max(uc, x.bas); uc = x.son; } } return top / 60000; };
// Uyku parçaları → gece başına bir oturum. Saat ve telefon aynı geceyi yazar: süreler toplanmaz, aralıkların birleşimi alınır.
// En ayrıntılı kaynak (evreli, yoksa en uzun) seçilir; 3 saatten uzun ara yeni uykudur, günün en uzunu geçerlidir.
export function geceler(parcalar) {
  const kume = [];
  for (const x of [...parcalar].sort((a, b) => a.bas - b.bas)) { const k = kume.at(-1); if (k && x.bas - k.son < 3 * 3600000) { k.l.push(x); k.son = Math.max(k.son, x.son); } else kume.push({ son: x.son, l: [x] }); }
  const gun = {};
  for (const { l } of kume) {
    const kaynaklar = Object.values(Object.groupBy ? Object.groupBy(l, (x) => x.kaynak) : l.reduce((o, x) => ((o[x.kaynak] ??= []).push(x), o), {}))
      .map((k) => ({ k, uyku: k.filter((x) => ['hafif', 'derin', 'rem', 'uyku'].includes(x.evre)), evreli: k.some((x) => ['derin', 'rem', 'hafif'].includes(x.evre)) }))
      .map((x) => ({ ...x, uyku: x.uyku.length ? x.uyku : x.k.filter((y) => y.evre === 'yatak') })).filter((x) => x.uyku.length)
      .map((x) => ({ ...x, dk: birlesim(x.uyku) })).sort((a, b) => b.evreli - a.evreli || b.dk - a.dk);
    const e = kaynaklar[0];
    if (!e) continue;
    const bas = Math.min(...e.uyku.map((x) => x.bas)), son = Math.max(...e.uyku.map((x) => x.son)), t = gunAnahtari(new Date(son));
    if (gun[t] && gun[t].dk >= e.dk) continue;
    const ev = (ad) => birlesim(e.uyku.filter((x) => x.evre === ad));
    gun[t] = { t, dk: e.dk, startDate: new Date(bas), endDate: new Date(son), sourceName: e.k[0].kaynak, stages: [{ stage: 'awake', durationMinutes: (son - bas) / 60000 - e.dk }, ...(e.evreli ? [{ stage: 'deep', durationMinutes: ev('derin') }, { stage: 'rem', durationMinutes: ev('rem') }] : [])],
      ...(e.evreli ? { evreler: e.k.filter((x) => ['hafif', 'uyku', 'derin', 'rem', 'uyanik'].includes(x.evre) && x.son > bas && x.bas < son).map((x) => ({ startDate: new Date(x.bas), endDate: new Date(x.son), stage: { derin: 'deep', rem: 'rem', uyanik: 'awake' }[x.evre] || 'light' })) } : {}) };
  }
  return Object.values(gun).sort((a, b) => a.t.localeCompare(b.t));
}

// ---------- Birimler (HealthKit birim adları; "Cal" ile "kcal" aynı, küçük harfli "cal" binde biri)
const METRE = { km: 1000, m: 1, mi: 1609.344, ft: 0.3048, yd: 0.9144, cm: 0.01, metre: 1, mil: 1609.344 }, KCAL = { kcal: 1, Cal: 1, cal: 0.001, kJ: 1 / 4.184, J: 1 / 4184 };
const KG = { kg: 1, g: 0.001, lb: 0.45359237, lbs: 0.45359237, st: 6.35029318, oz: 0.028349523 };
export const metreye = (n, birim) => n * (METRE[birim] ?? 1000), kcale = (n, birim) => n * (KCAL[birim] ?? 1), kiloya = (n, birim) => n * (KG[birim] ?? 1);
export const yuzdeye = (n) => (n <= 1 ? n * 100 : n); // Apple yüzdeyi 0–1 arası yazar

// ---------- Egzersiz
// Kestirmenin Türkçe adları → hcVeri.hareketTuru'nun tanıdığı İngilizce ad. Sıra önemli: "kapalı alanda bisiklet" önce; tanınmayan ad olduğu gibi kalır
const EGZERSIZ = [[/(kapali|sabit|kondisyon).*bisiklet/, 'indoorCycling'], [/bisiklet/, 'cycling'], [/kuvvet|agirlik/, 'strengthTraining'], [/yuruyus|yurume/, 'walking'], [/kosu/, 'running'], [/yuzme/, 'swimming'],
  [/eliptik/, 'elliptical'], [/merdiven|basamak/, 'stairs'], [/esneme|esneklik/, 'stretching'], [/dans/, 'dance'], [/futbol/, 'soccer'], [/basketbol/, 'basketball'], [/tenis/, 'tennis']];
export function egzersizTuru(ad) {
  const h = String(ad || '').trim().replace(/^HKWorkoutActivityType/, '');
  return EGZERSIZ.find(([re]) => re.test(sade(h)))?.[1] || (h === 'Flexibility' ? 'stretching' : h.slice(0, 1).toLowerCase() + h.slice(1, 60)) || 'other';
}
// Aynı antrenmanı saat ve bir uygulama ayrı ayrı yazar; hepsinin sourceId'si aynı olduğundan hcVeri ayıramaz: yarısından çoğu çakışanın uzunu kalır
export function egzersizTekle(l) {
  const an = (w) => [+new Date(w.startDate), +new Date(w.endDate)], alinan = [];
  for (const w of [...l].sort((a, b) => (an(b)[1] - an(b)[0]) - (an(a)[1] - an(a)[0]))) {
    const [b, s] = an(w), es = alinan.find((x) => { const [b2, s2] = an(x); return Math.min(s, s2) - Math.max(b, b2) > (s - b) / 2; });
    if (!es) alinan.push(w); else if (!es.totalEnergyBurned && w.totalEnergyBurned) es.totalEnergyBurned = w.totalEnergyBurned;
  }
  return alinan.sort((a, b) => an(a)[0] - an(b)[0]);
}
export const egzersizKimligi = (basMs) => 'apple-' + Math.round(basMs / 1000); // dosya ile kestirme aynı antrenmanı iki kez yazmasın

// "Kiloa" kestirmesinin iCloud bağlantısı. Yalnız iPhone'u olan biri üretebilir (docs/IPHONE.md); yazılınca Apple Watch kartında
// "Tek dokunuşla al" başa geçer, boşken kişi kestirmeyi kendisi kurar.
export const KESTIRME = { ad: 'Kiloa', url: null };
