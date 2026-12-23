// "Ne kadar emin?": bir ölçünün belirsizliğinden bedenlerin olasılığı, giyilen kıyafetten gelen dayanak ve sonucu kesinleştirecek
// tek ölçü (saf işlevler; store'a dokunmaz, testlenir). Öneriyi beden.js bedenOner verir; burada aynı motor, ölçü belirsizliği
// kadar oynatılarak yeniden sorulur. Doğruluk ölçümü: docs/beden/DOGRULUK.md
import { bedenOner, araliklar, tabloSutunu, turBul, ALT_GIYIM } from './beden.js';
import { kiloEgimi } from './bedenTahmin.js';

export const MEZURA_SD = 1.2; // cm: evde mezurayla ölçümün yinelenebilirliği (yaklaşık)
export const TABLO_SD = 2;    // cm: resmî kaynağı görülemeyen tablonun payı
export const GIYIM_SD = 2.5;  // cm: "tam oturuyor" sözünün payı (kalıp ve kumaş farkı)
const KG_SD = 0.25;           // giyilen bedenden bu yana her kg değişim için ek pay (cm)

// Normal dağılımın 15 eşit olasılıklı diliminin ortası
const DILIM = [-1.834, -1.282, -0.967, -0.728, -0.524, -0.341, -0.168, 0, 0.168, 0.341, 0.524, 0.728, 0.967, 1.282, 1.834];

// giyilen: { tablo, beden, his: 'dar'|'tam'|'bol', kilo }; simdi: { cins, boy, kilo }. Döner: [{ olcu, orta, sd }]
export function giyilenGozlem(giyilen, simdi) {
  const t = giyilen?.tablo;
  if (!t) return [];
  const i = t.bedenler.findIndex((b) => b.ad === giyilen.beden);
  if (i < 0) return [];
  const olcu = ALT_GIYIM.includes(t.tur) ? 'pantolonBel' : 'gogus';
  const ar = araliklar(t, tabloSutunu(t, olcu))?.[i];
  if (!ar) return [];
  const yari = (ar[1] - ar[0]) / 2;
  const kay = { dar: 1.2, tam: 0, bol: -1.2 }[giyilen.his] ?? 0;
  const dKg = giyilen.kilo > 0 && simdi.kilo > 0 ? simdi.kilo - giyilen.kilo : 0;
  // Motor sınırda büyük bedeni seçer: bir bedeni giyenin ölçüsü aralığın ortasından biraz küçüktür (−0,5 cm)
  const orta = (ar[0] + ar[1]) / 2 - 0.5 + kay * Math.max(2, yari) + dKg * kiloEgimi(simdi.cins, olcu, simdi.boy);
  const sd = Math.hypot(yari / Math.sqrt(3), GIYIM_SD, t.dogrulandi ? 0 : TABLO_SD, Math.abs(dKg) * KG_SD);
  return [{ olcu, orta, sd }];
}

// olcu: motorun ölçüleri; sd: { ölçü: standart sapma } (mezurayla alınan ölçü için MEZURA_SD). secenek: bedenOner seçenekleri.
// Döner: { olasi: [{ beden, i, p }] (büyükten küçüğe), p: önerilen bedenin payı, derece: 'kesin'|'guclu'|'arada'|'zayif', ikinci, belirsiz }
export function bedenOlasiligi(tablo, olcu, sd, secenek = {}, ana = null) {
  const r0 = ana || bedenOner(tablo, olcu, secenek);
  if (r0.durum === 'olcuYok') return null;
  const birincil = (tablo.birincil || turBul(tablo.tur).birincil).filter((m) => olcu[m] != null && araliklar(tablo, tabloSutunu(tablo, m)));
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
  // Üst giyimde karın da oynar (göbek kuralı); en çok iki ölçü birlikte taranır
  const eksen = [...birincil.slice(0, 2)];
  if (!ALT_GIYIM.includes(tablo.tur) && eksen.length < 2 && olcu.karin != null) eksen.push('karin');
  const s = (m) => Math.hypot(sd[m] ?? MEZURA_SD, pay);
  for (const z of DILIM) {
    if (eksen.length < 2) kos({ ...olcu, [eksen[0]]: olcu[eksen[0]] + z * s(eksen[0]) });
    else for (const w of DILIM.filter((_, k) => k % 2 === 1)) kos({ ...olcu, [eksen[0]]: olcu[eksen[0]] + z * s(eksen[0]), [eksen[1]]: olcu[eksen[1]] + w * s(eksen[1]) });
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
