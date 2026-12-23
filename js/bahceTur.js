// Bahçedeki türlerin evre adları ve çizimleri: bitkiCiz(tur, bakım) o türün o andaki resmini verir.
import { boya, kis, lale } from './bahceBitki.js';
import { papatya, lavanta, aycicegi, gelincik, gul, nergis } from './bahceCicek.js';
import { kiraz } from './bahceAgac.js';

// Evre adı resimde görüneni söyler (kullanıcı kuralı, 23 Aralık); ağaçların son evresi "Erişkin ağaç"
export const EVRE_ADI = {
  lale: ['Soğan', 'Toprağı yardı', 'İlk yaprak', 'Yapraklandı', 'Küçük tomurcuk', 'Sapı uzadı', 'Tomurcuk kızardı', 'Açılıyor', 'Çiçek açtı'],
  papatya: ['Tohum', 'Filizlendi', 'İlk yapraklar', 'Yapraklandı', 'Küçük tomurcuk', 'Sapı uzadı', 'Beyaz uç verdi', 'Açılıyor', 'Çiçek açtı'],
  lavanta: ['Tohum', 'Filizlendi', 'İlk yapraklar', 'Yapraklandı', 'Öbeklendi', 'Başak verdi', 'Başaklar morardı', 'Açılıyor', 'Çiçek açtı'],
  aycicegi: ['Çekirdek', 'Filizlendi', 'İlk yapraklar', 'Yapraklandı', 'Boy attı', 'Tomurcuklandı', 'Sarı uç verdi', 'Açılıyor', 'Çiçek açtı'],
  gelincik: ['Tohum', 'Filizlendi', 'İlk yapraklar', 'Yapraklandı', 'Eğik tomurcuk', 'Sapı uzadı', 'Kırmızı uç verdi', 'Açılıyor', 'Çiçek açtı'],
  gul: ['Dikilen dal', 'Sürgün verdi', 'İlk yapraklar', 'Yapraklandı', 'Dallandı', 'Tomurcuklandı', 'Pembe uç verdi', 'Açılıyor', 'Çiçek açtı'],
  nergis: ['Soğan', 'Toprağı yardı', 'İlk yapraklar', 'Yapraklandı', 'Küçük tomurcuk', 'Sapı uzadı', 'Tomurcuk sarardı', 'Açılıyor', 'Çiçek açtı'],
  kiraz: ['Çekirdek', 'Çimlendi', 'Fide', 'Küçük fidan', 'Fidan', 'Genç ağaç', 'Tomurcuklandı', 'Çiçekleniyor', 'Erişkin ağaç'],
};
const CIZ = { lale, papatya, lavanta, aycicegi, gelincik, gul, nergis, kiraz };
/** @param {string} tur @param {number} b bakım, 0–8 (ara değer olur) */
export function bitkiCiz(tur, b, isik = 'gunduz', yatak = true) { const B = boya(isik); B.yatak = yatak; return B.sar(CIZ[tur](B, kis(b, 0, 8))); }
export const cizilen = (tur) => tur in CIZ;
