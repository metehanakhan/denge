// Türkiye turu: illerin içindeki gezi yerleri (çizim kayıtları). Yer listesi ve pasaport sayfaları js/turkiyeGeziYer.js içinde.
import { gezifirca } from './turkiyeGeziArac.js';
import { istanbul1 } from './turkiyeGezi34.js';
import { istanbul2 } from './turkiyeGezi34b.js';
import { istanbul3 } from './turkiyeGezi34c.js';
export function GEZI_KUR(F) { const f = { ...F, ...gezifirca(F) }; return { ...istanbul1(f), ...istanbul2(f), ...istanbul3(f) }; }
export const GEZI_YER = {
  'ayasofya': { gezi: 'ayasofya', plaka: 34, tohum: 101, ad: 'Ayasofya', isik: 'safak' },
  'sultanahmet': { gezi: 'sultanahmet', plaka: 34, tohum: 102, ad: 'Sultanahmet Camii', isik: 'gunduz' },
  'topkapi': { gezi: 'topkapi', plaka: 34, tohum: 103, ad: 'Topkapı Sarayı', isik: 'gunduz' },
  'yerebatan': { gezi: 'yerebatan', plaka: 34, tohum: 104, ad: 'Yerebatan Sarnıcı', isik: 'aksam' },
  'suleymaniye': { gezi: 'suleymaniye', plaka: 34, tohum: 105, ad: 'Süleymaniye Camii', isik: 'aksam' },
  'kapalicarsi': { gezi: 'kapalicarsi', plaka: 34, tohum: 106, ad: 'Kapalıçarşı', isik: 'aksam' },
  'istiklal': { gezi: 'istiklal', plaka: 34, tohum: 107, ad: 'İstiklal Caddesi', isik: 'aksam' },
  'kizkulesi': { gezi: 'kizkulesi', plaka: 34, tohum: 108, ad: 'Kız Kulesi', isik: 'aksam' },
  'dolmabahce': { gezi: 'dolmabahce', plaka: 34, tohum: 109, ad: 'Dolmabahçe Sarayı', isik: 'gunduz' },
  'ortakoy': { gezi: 'ortakoy', plaka: 34, tohum: 110, ad: 'Ortaköy', isik: 'gece' },
  'rumelihisari': { gezi: 'rumelihisari', plaka: 34, tohum: 111, ad: 'Rumeli Hisarı', isik: 'safak' },
  'buyukada': { gezi: 'buyukada', plaka: 34, tohum: 112, ad: 'Büyükada', isik: 'gunduz' },
};
