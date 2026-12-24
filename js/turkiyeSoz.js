// Türkiye turunun güne göre sözü: bugün adım yoksa onu işlemeye çağrı, varmaya az kalınca o ilin daveti. Saf hesap, ekran yok.
// Adım izni ve sayımının kendi ekranları başka yerdedir.
import { IL } from './turkiyeIller.js';
import { yonelme } from './turkiyeRota.js';
import { DAVET } from './turkiyeDavet.js';

// Bugün adım yokken; her gün sıradaki söylenir (%s: gidilen il, yönelme hâlinde)
export const BOS_SOZ = [
  ['Gezginin yolda seni bekliyor', 'Bugünkü adımlarını işleyelim mi?'],
  ['Bugün %s doğru yürüyelim mi?', 'Adımların gelsin, gezginin yola koyulsun.'],
  ['Yol hazır, gezginin hazır', 'Bugünkü adımların onu yürütecek.'],
  ['Kısa bir yürüyüş bile yolu kısaltır', 'Bugünün adımlarını ekle, haritada gör.'],
  ['%s biraz daha yaklaşalım', 'Bugün attığın her adım yola yazılır.'],
];
/** Bugün atılabilecek adım: son günlerin ortalaması biraz payla, bugün atılanı düşerek; hiç kayıt yokken 2.500 */
export const atilabilir = (d) => Math.min(15000, Math.max(2500, Math.round((d.gunlukAdim || 0) * 1.2 - d.bugunAdim)));
/**
 * d: turDurumu; gunNo: sözü döndüren sayı; kaynak: 'bagli' (adım kendiliğinden geliyor) | 'baglanir' | '' (yalnız elle).
 * Döner: { tur, bas, alt, dugmeler: [[eylem, yazı]] } ya da null
 */
export function turSozu(d, { gunNo = 0, kaynak = '' } = {}) {
  if (!d || d.bitti || !d.hedef) return null;
  const il = yonelme(IL[d.hedef].ad);
  const dugmeler = d.bugunAdim ? [] : [...(kaynak === 'bagli' ? [['getir', 'Adımları getir']] : kaynak === 'baglanir' ? [['bagla', 'Adım sayımını aç']] : []), ['yaz', 'Adım yaz']];
  if (DAVET[d.hedef] && d.kalanAdim > 0 && d.kalanAdim <= atilabilir(d)) return { tur: 'yakin', bas: DAVET[d.hedef], alt: `${il} az kaldı`, dugmeler };
  if (d.bugunAdim) return null;
  const [bas, alt] = BOS_SOZ[gunNo % BOS_SOZ.length].map((x) => x.replace('%s', il)); return { tur: 'bos', bas, alt, dugmeler };
}
