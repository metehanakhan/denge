// Türkiye turu: durakların adı, Türkçe ekleri ve iki il arasındaki kuş uçuşu mesafe. Turun hesabı js/turkiyeTur.js'te.
import { IL } from './turkiyeIller.js';

// İl olmayan durak: Tuz Gölü (Şereflikoçhisar kıyısı)
export const EK = { tuz: { ad: 'Tuz Gölü', b: 'ic', tur: 'tuz', isik: 'safak', yer: 'Tuz Gölü', diger: [], cumle: '', boylam: 33.54, enlem: 38.94, da: "Tuz Gölü'nde", ya: "Tuz Gölü'ne" } };
export const durak = (k) => EK[k] || IL[k] || null;

const R = 6371, rad = (x) => (x * Math.PI) / 180;
export function kusUcusu(a, b) {
  const f1 = rad(a.enlem), f2 = rad(b.enlem), df = f2 - f1, dl = rad(b.boylam - a.boylam);
  const h = Math.sin(df / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export const durakAdi = (k) => durak(k)?.ad || '';

// ---------- Türkçe ekler (kesme işaretiyle): bulunma (İstanbul'da), yönelme (Ankara'ya)
const SERT = /[fstkçşhp]$/i, UNLU = /[aeıioöuü]/gi;
const sonUnlu = (ad) => (ad.toLocaleLowerCase('tr').match(UNLU) || ['a']).at(-1);
const kalin = (ad) => 'aıou'.includes(sonUnlu(ad));
const ozel = (ad) => Object.values(EK).find((x) => x.ad === ad);
export const bulunma = (ad) => ozel(ad)?.da || `${ad}'${SERT.test(ad) ? 't' : 'd'}${kalin(ad) ? 'a' : 'e'}`;
export const yonelme = (ad) => ozel(ad)?.ya || `${ad}'${/[aeıioöuüâ]$/i.test(ad) ? 'y' : ''}${kalin(ad) ? 'a' : 'e'}`;
export const varisSozu = (ad) => { const b = bulunma(ad); return b + (b.endsWith('a') ? 's\u0131n' : 'sin'); };
export const ayrilma = (ad) => { const b = bulunma(ad); return `${b}n`; }; // Erzincan'dan, Muş'tan
// "Ayasofya'dasın", "Topkapı Sarayı'ndasın": iyelik ekli tamlamada araya n girer (Cami bir ek değildir)
export const yerdesin = (ad) => { const b = /\s/.test(ad) && /[ıiuü]$/.test(ad) && !/ (Cami|Peri|Su|Köprülü)$/.test(ad) ? bulunma(ad).replace(/'d/, "'nd") : bulunma(ad); return b + (b.endsWith('a') ? 'sın' : 'sin'); };
