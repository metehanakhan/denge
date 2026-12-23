// Türkiye turu: illerin içindeki gezi yerleri (yalnız veri; çizimler js/turkiyeGezi<plaka>*.js, yükleyici js/turkiyeGezi.js).
// Yer: [kimlik, ad, ışık, cümle, damga (çerçeve, mürekkep, eğim), damgadaki kısa ad]. Cümle yalnız kaynağı görülmüş bilgidir ('' = yok).
// Kaynaklar docs/LISANSLAR.md "Türkiye turu, gezi yerleri" bölümünde. Sayfa: pasaportta o ilin bir sayfası; '34' gibi yalın plaka ilin ana damgasıdır.
const ILLER = {
  34: { dosya: ['34', '34b', '34c', '34d', '34e', '34f'], ana: 'Galata Kulesi', kisa: 'Galata Kulesi', yer: [
    ['ayasofya', 'Ayasofya', 'safak', "537'de tamamlandı, kubbesinin çapı 32,6 metre.", ['c', 0, -7]],
    ['sultanahmet', 'Sultanahmet Camii', 'gunduz', 'Altı minaresinde toplam 16 şerefe var.', ['yildiz', 2, 5], 'Sultanahmet'],
    ['topkapi', 'Topkapı Sarayı', 'gunduz', 'Yaklaşık 400 yıl boyunca padişahların eviydi.', ['kemer', 1, -4], 'Topkapı'],
    ['yerebatan', 'Yerebatan Sarnıcı', 'aksam', "Bizans'tan kalan 80.000 metreküplük su deposu.", ['o', 5, 6], 'Yerebatan'],
    ['suleymaniye', 'Süleymaniye Camii', 'aksam', "Mimar Sinan'ın eseri, 1557'de açıldı.", ['yonca', 6, -6], 'Süleymaniye'],
    ['kapalicarsi', 'Kapalıçarşı', 'aksam', '64 sokakta yaklaşık 4.000 dükkân.', ['pul', 4, 4]],
    ['misircarsisi', 'Mısır Çarşısı', 'gunduz', "Eskiden Yeni Çarşı ve Valide Çarşısı denirdi.", ['kemer', 0, -5]],
    ['galatakoprusu', 'Galata Köprüsü', 'safak', '490 metre boyunca oltacıların yeri.', ['r', 2, 4], 'Galata Köprüsü'],
    ['istiklal', 'İstiklal Caddesi', 'aksam', "Tramvay 1990'dan beri Tünel ile Taksim arasında.", ['r', 0, -5], 'İstiklal'],
    ['taksim', 'Taksim Meydanı', 'aksam', "Cumhuriyet Anıtı 1928'den beri meydanda.", ['c', 2, 6], 'Taksim'],
    ['balat', 'Balat', 'gunduz', 'Dar yokuşlarda yan yana renkli evler.', ['pul', 3, -4]],
    ['pierreloti', 'Pierre Loti Tepesi', 'aksam', "Adını İstanbul'u sık sık gezen Fransız yazardan alır.", ['o', 4, 5], 'Pierre Loti'],
    ['kariye', 'Kariye Camii', 'safak', 'Mozaikleriyle tanınan Bizans yapısı.', ['yildiz', 6, -4], 'Kariye'],
    ['surlar', 'İstanbul Surları', 'gunduz', "Güney ucunda Yedikule Hisarı var.", ['h', 1, 5], 'Surlar'],
    ['dolmabahce', 'Dolmabahçe Sarayı', 'gunduz', '285 odası ve 44 salonu var.', ['pul', 2, -4], 'Dolmabahçe'],
    ['ortakoy', 'Ortaköy', 'gece', 'Boğaz kıyısındaki cami, köprünün yanı başında.', ['kemer', 6, 5]],
    ['rumelihisari', 'Rumeli Hisarı', 'safak', "1452'de yaklaşık dört ayda yapıldı.", ['h', 1, -6]],
    ['emirgan', 'Emirgan Korusu', 'gunduz', "Boğaz'a bakan koruda sarı, pembe ve beyaz köşk.", ['yonca', 0, 6], 'Emirgan'],
    ['japonbahcesi', 'Japon Bahçesi', 'safak', "2003'te tamamlandı, 6.137 metrekare.", ['c', 3, -5]],
    ['kizkulesi', 'Kız Kulesi', 'aksam', 'Üsküdar kıyısından yaklaşık 200 metre açıkta.', ['yonca', 3, 6]],
    ['beylerbeyi', 'Beylerbeyi Sarayı', 'gunduz', "1861-1865'te yapıldı, altı salonu var.", ['r', 5, -4], 'Beylerbeyi'],
    ['camlica', 'Çamlıca', 'safak', 'Kule 369 metre, ucu denizden 587 metre yukarıda.', ['h', 6, 5]],
    ['haydarpasa', 'Haydarpaşa Garı', 'sis', '21 metrelik 1.100 ahşap kazığın üstünde.', ['pul', 1, -5], 'Haydarpaşa'],
    ['buyukada', 'Büyükada', 'gunduz', 'Adaların en büyüğü.', ['c', 5, 7]],
    ['sile', 'Şile Feneri', 'gece', "1859'da yapılan 19 metrelik sekizgen fener.", ['yonca', 2, -5]],
    ['agva', 'Ağva', 'gunduz', 'Dere kıyısında iskeleler ve sandallar.', ['o', 1, 4]],
  ], sayfa: [
    ['Tarihî Yarımada', 'sultanahmet', ['ayasofya', 'sultanahmet', 'topkapi', 'yerebatan']],
    ['Çarşılar ve Eminönü', 'suleymaniye', ['suleymaniye', 'kapalicarsi', 'misircarsisi', 'galatakoprusu']],
    ['Beyoğlu', 'istiklal', ['34', 'istiklal', 'taksim']],
    ['Haliç ve surlar', 'surlar', ['pierreloti', 'balat', 'kariye', 'surlar']],
    ['Boğaz', 'ortakoy', ['dolmabahce', 'ortakoy', 'rumelihisari', 'emirgan', 'japonbahcesi']],
    ['Anadolu yakası', 'kizkulesi', ['kizkulesi', 'beylerbeyi', 'camlica', 'haydarpasa']],
    ['Adalar ve Karadeniz', 'sile', ['buyukada', 'sile', 'agva']],
  ] },
};
export const GEZI_YER = {}; // kimlik → yer
export const GEZI_IL = {}; // plaka → { ana, yerler: [kimlik], sayfa: [{ ad, fon, d }], dosya }
// Işığın ve bulutların yeri kimlikten çıkar: araya yer eklenince öbür resimler değişmez
const tohumu = (k) => [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) + 101;
for (const [p, i] of Object.entries(ILLER)) {
  for (const [k, ad, isik, cumle, damga, kisa = ad] of i.yer) GEZI_YER[k] = { gezi: k, il: +p, tohum: tohumu(k), ad, kisa, isik, cumle, damga };
  GEZI_IL[p] = { ana: i.ana, kisa: i.kisa || i.ana, dosya: i.dosya, sayfa: i.sayfa.map(([ad, fon, d]) => ({ ad, fon, d })), yerler: i.sayfa.flatMap((s) => s[2]).filter((k) => k !== p) };
}
