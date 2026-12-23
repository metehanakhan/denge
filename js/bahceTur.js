// Bahçedeki türlerin evre adları ve çizimleri: bitkiCiz(tur, bakım) o türün o andaki resmini verir.
import { boya, kis, ara, kar, lale, toprak } from './bahceBitki.js';
import { papatya, lavanta, aycicegi, gelincik, gul, nergis, sumbul, ortanca } from './bahceCicek.js';
import { kiraz, limon, zeytin, nar, cam } from './bahceAgac.js';

// Evre adı resimde görüneni söyler (kullanıcı kuralı, 23 Aralık); ağaçların son evresi "Erişkin ağaç"
export const EVRE_ADI = {
  lale: ['Soğan', 'Toprağı yardı', 'İlk yaprak', 'Yapraklandı', 'Küçük tomurcuk', 'Sapı uzadı', 'Tomurcuk kızardı', 'Açılıyor', 'Çiçek açtı'],
  papatya: ['Tohum', 'Filizlendi', 'İlk yapraklar', 'Yapraklandı', 'Küçük tomurcuk', 'Sapı uzadı', 'Beyaz uç verdi', 'Açılıyor', 'Çiçek açtı'],
  lavanta: ['Tohum', 'Filizlendi', 'İlk yapraklar', 'Yapraklandı', 'Öbeklendi', 'Başak verdi', 'Başaklar morardı', 'Açılıyor', 'Çiçek açtı'],
  aycicegi: ['Çekirdek', 'Filizlendi', 'İlk yapraklar', 'Yapraklandı', 'Boy attı', 'Tomurcuklandı', 'Sarı uç verdi', 'Açılıyor', 'Çiçek açtı'],
  gelincik: ['Tohum', 'Filizlendi', 'İlk yapraklar', 'Yapraklandı', 'Eğik tomurcuk', 'Sapı uzadı', 'Kırmızı uç verdi', 'Açılıyor', 'Çiçek açtı'],
  gul: ['Dikilen dal', 'Sürgün verdi', 'İlk yapraklar', 'Yapraklandı', 'Dallandı', 'Tomurcuklandı', 'Pembe uç verdi', 'Açılıyor', 'Çiçek açtı'],
  nergis: ['Soğan', 'Toprağı yardı', 'İlk yapraklar', 'Yapraklandı', 'Küçük tomurcuk', 'Sapı uzadı', 'Tomurcuk sarardı', 'Açılıyor', 'Çiçek açtı'],
  sumbul: ['Soğan', 'Toprağı yardı', 'İlk yapraklar', 'Yapraklandı', 'Küçük başak', 'Sapı uzadı', 'Başak mavileşti', 'Açılıyor', 'Çiçek açtı'],
  ortanca: ['Dikilen dal', 'Sürgün verdi', 'İlk yapraklar', 'Yapraklandı', 'Dallandı', 'Yeşil tomurcuk', 'Renk aldı', 'Açılıyor', 'Çiçek açtı'],
  kiraz: ['Çekirdek', 'Çimlendi', 'Fide', 'Küçük fidan', 'Fidan', 'Genç ağaç', 'Tomurcuklandı', 'Çiçekleniyor', 'Erişkin ağaç'],
  limon: ['Çekirdek', 'Çimlendi', 'Fide', 'Küçük fidan', 'Fidan', 'Genç ağaç', 'Beyaz çiçekli', 'Yeşil limonlu', 'Erişkin ağaç'],
  zeytin: ['Çekirdek', 'Çimlendi', 'Fide', 'Küçük fidan', 'Fidan', 'Genç ağaç', 'Çiçeklendi', 'Yeşil zeytinli', 'Erişkin ağaç'],
  nar: ['Nar taneleri', 'Çimlendi', 'Fide', 'Küçük fidan', 'Fidan', 'Genç ağaç', 'Kırmızı çiçekli', 'Küçük narlı', 'Erişkin ağaç'],
  cam: ['Kozalak', 'Çimlendi', 'Fide', 'Küçük fidan', 'Fidan', 'Genç ağaç', 'Sıklaştı', 'Yeşil kozalaklı', 'Erişkin ağaç'],
};
const CIZ = { lale, papatya, lavanta, aycicegi, gelincik, gul, nergis, sumbul, ortanca, kiraz, limon, zeytin, nar, cam };
/** @param {string} tur @param {number} b bakım, 0–8 (ara değer olur) @param {string} isik @param {boolean|'on'} yatak toprak yatağıyla mı; 'on': yalnız dip toprağı */
export function bitkiCiz(tur, b, isik = 'gunduz', yatak = true) { const B = boya(isik); B.yatak = yatak; return B.sar(CIZ[tur](B, kis(b, 0, 8))); }
export const yatakCiz = (isik) => { const B = boya(isik); B.yatak = true; const { arka } = toprak(B, 0); return B.sar(arka); };
export const AGACLAR = new Set(['kiraz', 'limon', 'zeytin', 'nar', 'cam']);
export const evreAdi = (tur, b) => EVRE_ADI[tur][Math.floor(kis(b, 0, 8))];
// Küçük resimde bitkinin çevresi: fide yakından, büyüyen uzaktan görünür (genişlik ve yükseklik birlikte büyür)
export function kesit(tur, b) { const t = ara(b, 1, 6.6), h = AGACLAR.has(tur) ? kar(56, 160, t) : kar(56, tur === 'aycicegi' ? 146 : 124, t), w = Math.max(76, h * (AGACLAR.has(tur) ? 0.92 : 0.88)); return `${-w / 2} ${12 - h} ${w} ${h}`; }
export const bitkiSvg = (tur, b = 8, { isik = 'gunduz', yatak = false, cevre = kesit(tur, b) } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cevre}" aria-hidden="true">${bitkiCiz(tur, b, isik, yatak)}</svg>`;
