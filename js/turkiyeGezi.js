// Türkiye turu: illerin içindeki gezi yerleri. Yer listesi, pasaport sayfaları ve çizim kayıtları (çizimler js/turkiyeGezi34*.js).
// Her yer: ad, damgadaki kısa yazı, ışık, tohum (gökyüzü ve tepeler için), kaynağı görülmüş tek cümle, damga biçimi [çerçeve, mürekkep, eğim].
import { gezifirca } from './turkiyeGeziArac.js';
import { istanbul1 } from './turkiyeGezi34.js';
import { istanbul2 } from './turkiyeGezi34b.js';
import { istanbul3 } from './turkiyeGezi34c.js';
export function GEZI_KUR(F) { const f = { ...F, ...gezifirca(F) }; return { ...istanbul1(f), ...istanbul2(f), ...istanbul3(f) }; }
const Y = (id, plaka, tohum, ad, isik, cumle, damga, kisa = ad) => [id, { gezi: id, plaka, tohum, ad, kisa, isik, cumle, damga }];
// Kaynaklar: ktb.gov.tr, goturkiye.com, millisaraylar.gov.tr, islamansiklopedisi.org.tr, iett.istanbul, uskudar.bel.tr
export const GEZI_YER = Object.fromEntries([
  Y('ayasofya', 34, 101, 'Ayasofya', 'safak', "537'de tamamlandı, kubbesinin çapı 32,6 metre.", ['c', 0, -7]),
  Y('sultanahmet', 34, 102, 'Sultanahmet Camii', 'gunduz', 'Altı minaresinde toplam 16 şerefe var.', ['yildiz', 2, 5], 'Sultanahmet'),
  Y('topkapi', 34, 103, 'Topkapı Sarayı', 'gunduz', 'Yaklaşık 400 yıl boyunca padişahların eviydi.', ['kemer', 1, -4], 'Topkapı'),
  Y('yerebatan', 34, 104, 'Yerebatan Sarnıcı', 'aksam', "Bizans'tan kalan 80.000 metreküplük su deposu.", ['o', 5, 6], 'Yerebatan'),
  Y('suleymaniye', 34, 105, 'Süleymaniye Camii', 'aksam', "Mimar Sinan'ın eseri, 1557'de açıldı.", ['yonca', 6, -6], 'Süleymaniye'),
  Y('kapalicarsi', 34, 106, 'Kapalıçarşı', 'aksam', '64 sokakta yaklaşık 4.000 dükkân.', ['pul', 4, 4]),
  Y('istiklal', 34, 107, 'İstiklal Caddesi', 'aksam', "Tramvay 1990'dan beri Tünel ile Taksim arasında.", ['r', 0, -5], 'İstiklal'),
  Y('kizkulesi', 34, 108, 'Kız Kulesi', 'aksam', 'Üsküdar kıyısından yaklaşık 200 metre açıkta.', ['yonca', 3, 6]),
  Y('dolmabahce', 34, 109, 'Dolmabahçe Sarayı', 'gunduz', '285 odası ve 44 salonu var.', ['pul', 2, -4], 'Dolmabahçe'),
  Y('ortakoy', 34, 110, 'Ortaköy', 'gece', 'Boğaz kıyısındaki cami, köprünün yanı başında.', ['kemer', 6, 5]),
  Y('rumelihisari', 34, 111, 'Rumeli Hisarı', 'safak', "1452'de yaklaşık dört ayda yapıldı.", ['h', 1, -6]),
  Y('buyukada', 34, 112, 'Büyükada', 'gunduz', 'Adaların en büyüğü.', ['c', 5, 7]),
]);
// Birden çok pasaport sayfası olan iller. 'g:' ile başlayan gezi yeridir; yalnız plaka ilin ana damgasıdır (js/turkiyeDurak*.js).
export const GEZI_SAYFA = {
  34: [
    { ad: 'Tarihî Yarımada', d: ['g:ayasofya', 'g:sultanahmet', 'g:topkapi', 'g:yerebatan'], fon: 'sultanahmet' },
    { ad: 'Çarşı ve Haliç', d: ['34', 'g:suleymaniye', 'g:kapalicarsi', 'g:istiklal'], fon: 'suleymaniye' },
    { ad: 'Boğaz ve Adalar', d: ['g:kizkulesi', 'g:dolmabahce', 'g:ortakoy', 'g:rumelihisari', 'g:buyukada'], fon: 'ortakoy' },
  ],
};
