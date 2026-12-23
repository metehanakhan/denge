// "Ne kadar emin?": bir ölçünün belirsizliğinden bedenlerin olasılığı, giyilen kıyafetten gelen dayanak ve sonucu kesinleştirecek
// tek ölçü (saf işlevler; store'a dokunmaz, testlenir). Öneriyi beden.js bedenOner verir; burada aynı motor, ölçü belirsizliği
// kadar oynatılarak yeniden sorulur. Doğruluk ölçümü: docs/beden/DOGRULUK.md
import { bedenOner, araliklar, tabloSutunu, birincilOlculer, kadinAlt, ALT_GIYIM } from './beden.js';
import { kiloEgimi } from './bedenTahmin.js';

export const MEZURA_SD = 1.2; // cm: evde mezurayla ölçümün yinelenebilirliği (yaklaşık)
export const TABLO_SD = 2;    // cm: resmî kaynağı görülemeyen tablonun payı
export const GIYIM_SD = 2.5;  // cm: "tam oturuyor" sözünün payı (kalıp ve kumaş farkı)
const KG_SD = 0.25;           // giyilen bedenden bu yana her kg değişim için ek pay (cm)

// Ölçülerin birlikte oynatıldığı düzenli örneklem (Halton dizisi, normal dağılıma çevrilmiş): rastgelelik yok, aynı girdi
// hep aynı sonucu verir. Her ölçünün kendi ekseni var.
const ORNEK = 72;
const EKSEN = ['gogus', 'pantolonBel', 'kalca', 'bel', 'karin', 'boyun'];
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
// Ters normal dağılım (Acklam'ın kısa hâli: Beasley ve Springer yaklaşımı; uçlarda ±2,6 yeter)
const tersNormal = (p) => { const t = Math.sqrt(-2 * Math.log(Math.min(p, 1 - p))); const z = t - (2.30753 + 0.27061 * t) / (1 + 0.99229 * t + 0.04481 * t * t); return p < 0.5 ? -z : z; };
const DIZI = Object.fromEntries(EKSEN.map((m, k) => [m, Array.from({ length: ORNEK }, (_, i) => tersNormal(halton(i + 11, [2, 3, 5, 7, 11, 13][k])))]));

// giyilen: { tablo, beden, his: 'dar'|'tam'|'bol', kilo }; simdi: { cins, boy, kilo }. Döner: [{ olcu, orta, sd }]
export function giyilenGozlem(giyilen, simdi) {
  const t = giyilen?.tablo;
  if (!t) return [];
  const i = t.bedenler.findIndex((b) => b.ad === giyilen.beden);
  if (i < 0) return [];
  // Kadın alt giyiminde ve elbisede birkaç ölçü birden belirler; her biri kendi aralığıyla, daha geniş payla dayanak olur
  const olculer = (kadinAlt(t) || t.tur === 'elbise' ? birincilOlculer(t) : [ALT_GIYIM.includes(t.tur) ? 'pantolonBel' : 'gogus']);
  const kay = { dar: 1.2, tam: 0, bol: -1.2 }[giyilen.his] ?? 0;
  const dKg = giyilen.kilo > 0 && simdi.kilo > 0 ? simdi.kilo - giyilen.kilo : 0;
  return olculer.map((olcu) => {
  const ar = araliklar(t, tabloSutunu(t, olcu))?.[i];
  if (!ar) return null;
  const yari = (ar[1] - ar[0]) / 2;
  // Motor sınırda büyük bedeni seçer: bir bedeni giyenin ölçüsü aralığın ortasından biraz küçüktür (−0,5 cm)
  const orta = (ar[0] + ar[1]) / 2 - (olculer.length > 1 ? 1.5 : 0.5) + kay * Math.max(2, yari) + dKg * kiloEgimi(simdi.cins, olcu, simdi.boy, simdi.kilo);
  const sd = Math.hypot(yari / Math.sqrt(3), olculer.length > 1 ? GIYIM_SD + 1 : GIYIM_SD, t.dogrulandi ? 0 : TABLO_SD, Math.abs(dKg) * KG_SD);
  return { olcu, orta, sd };
  }).filter(Boolean);
}

// olcu: motorun ölçüleri; sd: { ölçü: standart sapma } (mezurayla alınan ölçü için MEZURA_SD). secenek: bedenOner seçenekleri.
// Döner: { olasi: [{ beden, i, p }] (büyükten küçüğe), p: önerilen bedenin payı, derece: 'kesin'|'guclu'|'arada'|'zayif', ikinci, belirsiz }
export function bedenOlasiligi(tablo, olcu, sd, secenek = {}, ana = null) {
  const r0 = ana || bedenOner(tablo, olcu, secenek);
  if (r0.durum === 'olcuYok') return null;
  const birincil = birincilOlculer(tablo).filter((m) => olcu[m] != null && araliklar(tablo, tabloSutunu(tablo, m)));
  if (!birincil.length) return null;
  const pay = tablo.dogrulandi ? 0 : TABLO_SD;
  const say = new Map();
  let top = 0;
  const kos = (o) => {
    const r = bedenOner(tablo, o, secenek);
    const k = r.durum === 'yok' ? `yok-${r.yon}` : r.beden;
    say.set(k, (say.get(k) || 0) + 1);
    top += 1;
  };
  // Üst giyimde karın da oynar (göbek kuralı)
  const eksen = birincil.filter((m) => DIZI[m]);
  if (!ALT_GIYIM.includes(tablo.tur) && olcu.karin != null && !eksen.includes('karin')) eksen.push('karin');
  const s = Object.fromEntries(eksen.map((m) => [m, Math.hypot(sd[m] ?? MEZURA_SD, pay)]));
  for (let n = 0; n < ORNEK; n++) {
    const o = { ...olcu };
    for (const m of eksen) o[m] = olcu[m] + DIZI[m][n] * s[m];
    kos(o);
  }
  const sira = (k) => (k === 'yok-buyuk' ? tablo.bedenler.length : k === 'yok-kucuk' ? -1 : tablo.bedenler.findIndex((b) => b.ad === k));
  const olasi = [...say].map(([k, n]) => ({ beden: k, i: sira(k), p: n / top })).sort((a, b) => b.p - a.p || a.i - b.i);
  const anaAd = r0.durum === 'yok' ? `yok-${r0.yon}` : r0.beden;
  const p = olasi.find((x) => x.beden === anaAd)?.p || 0;
  const ikinci = olasi.find((x) => x.beden !== anaAd) || null;
  const derece = p >= 0.85 && tablo.dogrulandi ? 'kesin' : p >= 0.65 ? 'guclu' : p >= 0.4 ? 'arada' : 'zayif';
  // Sonucu en çok hangi ölçü kesinleştirir: belirsizliği en büyük olan birincil ölçü (mezurayla alınmışsa yok)
  const acik = birincil.filter((m) => (sd[m] ?? MEZURA_SD) > MEZURA_SD + 0.3).sort((a, b) => sd[b] - sd[a]);
  return { olasi, p, derece, ikinci, belirsiz: acik[0] || null };
}
