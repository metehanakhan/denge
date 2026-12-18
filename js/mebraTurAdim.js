// 120/hareket: Mebran rehberli turunun adımları (js/mebraTur.js). Ekran başına dizi: { secici, metin, sekme? }.
// secici virgüllü liste olabilir (ilk bulunan); bulunamayan ya da görünmeyen öğenin adımı atlanır. sekme: İlerleme'nin
// iç sekmesi (data-ilerleme-sekme) ya da Ölçüm'ün bölümü (data-olcum-bolum); adımdan önce o sekmeye geçilir.
// Metinler yeni başlayana koç dilinde, her biri en çok 15 kelime (tests/mebra-tur.test.mjs denetler).
export const ROTA = { bugun: 'bugun', ogunler: 'ogunler', ilerleme: 'ilerleme', olcum: 'vucut' };
export const EN_COK_KELIME = 15;

export const ADIMLAR = {
  bugun: [
    { secici: '.bolum-kalori .kalori-gosterge, .bolum-kalori', metin: 'Bu yay bugün yediğin kaloriyi gösterir. Dolu kısım yediğin, boşluk kalan payın.' },
    { secici: '.gorev-kart', metin: 'Bugünün tek görevi burada. Yapınca işaretle, gerisini ben takip ederim.' },
    { secici: '.protein-kart', metin: 'Makrolar: protein, karbonhidrat ve yağ. Protein tok tutar, kasını korur.' },
    { secici: '.kutu-su, .su-kart', metin: 'Her bardak suyu buradan ekle. Hedefin kilona göre hesaplanır.' },
    { secici: '.kilo-kart', metin: 'Tartını buraya yaz. Günlük oynamaya değil, haftalık eğilime bakarız.' },
    { secici: '.ogun-bolum', metin: 'Yediklerini buradan ekle; yay ve toplamlar kendiliğinden güncellenir.' },
  ],
  ogunler: [
    { secici: '.ogun-ozet', metin: 'Günün özeti: toplam kalori ve makrolar tek bakışta burada.' },
    { secici: '[data-ogun-kart="kahvalti"], .ogun-kart', metin: 'Her öğünün kendi kartı var. Artıya dokunup yediğini ekle.' },
    { secici: '.tabak-kart, [data-tur="tabak"]', metin: 'Tabağın dengesi: yarısı sebze, çeyreği protein, çeyreği tahıl olsun.' },
    { secici: '.menu-tanitim', metin: 'Ne yiyeceğini bilemezsen buradan hazır bir menü seçebilirsin.' },
  ],
  ilerleme: [
    { sekme: 'ozet', secici: '[data-tur="yolculuk"]', metin: 'Hedefe yolculuk: nereden başladın, ne kadar yol kaldı.' },
    { sekme: 'kilo', secici: '.ilerleme-kilo', metin: 'Kilo trendi: noktalar tartıların, çizgi gerçek eğilimin. Tek tartıya takılma.' },
    { sekme: 'kilo', secici: '.ilerleme-kilo .ilg-alan', metin: 'Gölgeli alan beklenen yol. Çizgi içinde kalıyorsa doğru gidiyorsun.' },
    { sekme: 'beslenme', secici: '[data-tur="kalori"]', metin: 'Günlük kalorilerin. Tek güne değil, haftalık ortalamaya bak.' },
    { sekme: 'beslenme', secici: '.tabak-kart, [data-tur="tabak"]', metin: 'Tabak dengen: hangi bölüm eksik kalıyor, burada görürsün.' },
    { sekme: 'vucut', secici: '[data-tur="olcu-rozet"], [data-tur="olcu"]', metin: 'Ölçülerin kilodan dürüst konuşur. Bel inceliyorsa iyi gidiyorsun.' },
  ],
  olcum: [
    { sekme: 'olculer', secici: '.manken-kart', metin: 'Bu senin bedenin. Ölçü girdikçe manken sana benzer.' },
    { sekme: 'olculer', secici: '[data-olculer]', metin: 'Bel, kalça ve boyun ölçülerin. Ayda bir, aynı yerden ölç.' },
    { sekme: 'olculer', secici: '[data-tur="kompozisyon"]', metin: 'Vücut kompozisyonu: yağ ve yağsız kütlenin tahmini.' },
    { sekme: 'olculer', secici: '[data-tur="foto"]', metin: 'Fotoğraflar yalnız telefonunda kalır. Değişimi kendi gözünle görürsün.' },
  ],
};
