// Hafif Türk tarifleri kütüphanesi, haftalık menü planlayıcı ve alışveriş listesi.
// Besin değerleri elle yazılmaz: her tarif, tarif hesaplayıcıdan (tarif.js → tarifHesapla) malzemelerinden hesaplanır.
// Yağ miktarları "hafif" sürümlerdir: tencereye giren yağ ölçülüdür (ör. menemen 1 tatlı kaşığı, taze fasulye 2 yemek kaşığı).
import { FOODS } from './foods.js';
import { tarifHesapla, ykGram, TUZ_CK } from './tarif.js';
import { gunEkle, tarihten } from './store.js';
import { EK_KAHVALTI, EK_ANA, EK_ARA, EK_YAN } from './tariflerEk.js';
import { icerikBul, butceDostu, tercihUyar, tercihBos } from './alerjen.js';

// Malzeme: [besin id, gram, ev ölçüsü (gösterim)]
const m = (f, g, o = '') => ({ fid: f, g, o });

export const ETIKETLER = [
  { id: 'hizli', ad: '20 dakikada' },
  { id: 'protein', ad: 'Yüksek protein' },
  { id: 'tencere', ad: 'Tek tencere' },
  { id: 'ise', ad: 'İşe götürülebilir' },
  { id: 'misafir', ad: 'Misafir' },
  // Aşağıdakiler malzemeden ve hesaptan türetilir (js/alerjen.js, LIF_ESIK); tarife elle yazılmaz
  { id: 'butce', ad: 'Bütçe dostu' },
  { id: 'lif', ad: 'Yüksek lif' },
  { id: 'vejetaryen', ad: 'Vejetaryen' },
  { id: 'vegan', ad: 'Vegan' },
];
// "Yüksek lif": 100 kcal'de en az 3 g (Türk Gıda Kodeksi Beslenme ve Sağlık Beyanları Yönetmeliği Ek-1, "yüksek lifli")
export const LIF_ESIK = 3;
// "Yüksek protein": enerjinin en az %20'si proteinden (aynı Ek-1) ve öğüne yetecek kadar protein (gram / porsiyon)
export const PROTEIN_ESIK = { oran: 0.2, kahvalti: 15, ana: 20, ara: 8, yan: 8 };
export const TURLER = [
  { id: 'kahvalti', ad: 'Kahvaltı' },
  { id: 'ana', ad: 'Ana yemek' },
  { id: 'ara', ad: 'Ara öğün' },
  { id: 'yan', ad: 'Yanında' },
];
// Hangi tür hangi öğüne konabilir
const TUR_OGUN = { kahvalti: ['kahvalti'], ana: ['ogle', 'aksam'], ara: ['ara'] };

// ---------- Koç paketi 1: popüler hafif tarifler (docs/besin/KOC_PAKETI.md §1) ----------
// Malzeme, ölçü, adım ve porsiyon belgedeki "Tarif ayrıntıları"ndan. Değerler burada da elle yazılmaz.
// hafif: kartın "neden hafif" satırı.
//   neden   belgedeki açıklama (kartta paragraf)
//   kisa    tek satırın gerekçe kısmı ("Dükkândakinden 205 kcal az: <kisa>")
//   kiyas   karşılaştırılan şeyin ayrılma hâli ("Dükkândakinden", "Klasik tariften")
//   klasik  karşılaştırılan sürüm: aynı besin verisinden hesaplanır (malzemeler + porsiyon)
//   varsayim  klasik sürümün dayandığı varsayım (kartta küçük yazı)
// Ev lahmacunu ve ev çiğ köftesi dükkândakinden hafif değil; kart bunu sayıyla söyler (hafifSatiri).
const klasik = (ad, malzemeler, porsiyon = 1) => ({ ad, malzemeler, porsiyon });
const KOC1_KAHVALTI = [
  { id: 'firin-borek-ispanak', ad: 'Fırında ıspanaklı lorlu börek', tur: 'kahvalti', sure: 45, porsiyon: 8, etiket: ['ise', 'misafir'],
    malzemeler: [m('yufka', 240, '2 yufka'), m('ispanak-cig', 400, '1 bağ'), m('lor-yagsiz', 200, '1 kase'), m('haslanmis-yumurta', 100, '2 yumurta'), m('sut-yarim-yagli', 150, '3/4 su bardağı'), m('zeytinyagi', 15, '1 yemek kaşığı')],
    adimlar: ['Ispanağı doğra, suyunu sık; lor ve tuzla karıştır.', 'Yumurta, süt ve yağı çırp.', 'Yufkaları kat kat sosla sür, harcı arasına yay; 180 °C fırında 35 dakika pişir.'],
    hafif: { kiyas: 'Klasik tariften', kisa: 'peynir yerine yağsız lor, yağ fırçayla',
      neden: 'Yağ sosa değil fırçayla sürülür; peynirin yerine yağsız lor girer. Yağ 4 kaşıktan 1 kaşığa iner.',
      klasik: klasik('klasik tarif, 4–5 yemek kaşığı yağ ve tam yağlı peynirle', [m('yufka', 240), m('ispanak-cig', 400), m('beyaz-peynir', 200), m('haslanmis-yumurta', 100), m('sut-tam-yagli', 150), m('ayicek-yagi', 60)], 8) } },
  { id: 'lavas-gozleme', ad: 'Peynirli ıspanaklı lavaş gözleme', eski: 'Tavada lavaş gözleme (peynirli ıspanaklı)', tur: 'kahvalti', sure: 10, porsiyon: 1, etiket: ['ise'],
    malzemeler: [m('lavas', 60, '1 lavaş'), m('beyaz-peynir-light', 40, '1 küçük dilim'), m('ispanak-cig', 50, '1 avuç'), m('zeytinyagi', 3, 'birkaç damla')],
    adimlar: ['Lavaşın yarısına peynir ve doğranmış ıspanağı yay, ikiye katla.', 'Yapışmaz tavada iki yüzünü 2’şer dakika kızart, üstüne birkaç damla yağ sür.'],
    hafif: { kiyas: 'Pazar gözlemesinden', kisa: 'ince lavaş, tereyağı yok',
      neden: 'Hazır ince lavaş hamur açmayı ve tereyağını gereksiz kılar; yapışmaz tavada birkaç damla yağ yeter.',
      klasik: klasik('pazar gözlemesi, kalın hamur ve tereyağıyla', [m('yufka', 120), m('beyaz-peynir', 60), m('ispanak-cig', 50), m('tereyagi', 15)]) } },
  { id: 'cilbir-hafif', ad: 'Hafif çılbır', eski: 'Çılbır (hafif)', tur: 'kahvalti', sure: 10, porsiyon: 1, etiket: ['protein'],
    malzemeler: [m('haslanmis-yumurta', 100, '2 yumurta'), m('yogurt-light', 150, '1 kase'), m('sarimsak', 3, '1 diş'), m('tereyagi', 5, '1 tatlı kaşığı'), m('tam-bugday-ekmek', 30, '1 dilim')],
    adimlar: ['Sarımsaklı yoğurdu kaseye yay.', 'Yumurtaları sirkeli kaynar suda 3 dakika poşe et, yoğurdun üstüne al.', 'Tereyağını pul biberle erit, üstüne gezdir.'],
    hafif: { kiyas: 'Klasik çılbırdan', kisa: 'light yoğurt, tek kaşık tereyağı',
      neden: 'Pul biberli tereyağı lezzetin kendisi, ama bir tatlı kaşığı yeter. Yoğurt light, ekmek tam buğday ve tek dilim.',
      klasik: klasik('klasik çılbır: tam yağlı yoğurt, 1,5 yemek kaşığı tereyağı, 2 dilim beyaz ekmek', [m('haslanmis-yumurta', 100), m('yogurt-tam-yagli', 150), m('sarimsak', 3), m('tereyagi', 20), m('beyaz-ekmek', 60)]) } },
];
const KOC1_ANA = [
  { id: 'lavas-lahmacun', ad: 'Ev usulü lavaş lahmacun', eski: 'Lavaş lahmacun (ev usulü)', tur: 'ana', sure: 15, porsiyon: 1, etiket: [],
    malzemeler: [m('lavas', 60, '1 lavaş'), m('dana-kiyma-cig', 50, '2 yemek kaşığı'), m('domates', 40, 'yarım domates'), m('yesil-biber', 20, '1 sivri biber'), m('sogan', 20, 'çeyrek soğan'), m('biber-salcasi', 5, '1 tatlı kaşığı'), m('maydanoz', 10, 'birkaç dal'), m('limon-suyu', 10, 'yarım limon')],
    adimlar: ['Kıyma, ince doğranmış domates, biber, soğan, salça ve baharatı yoğur.', 'Harcı lavaşın üstüne ince ve eşit sür.', '220 °C fırında 6–8 dakika, kenarlar kızarınca çıkar.'],
    hafif: { kiyas: 'Dükkândakinden',
      // Belgedeki "daha az tuz" sözü çıkarıldı: varsayılan yarım çay kaşığı tuzla tek lavaşlık tarifin sodyumu
      // (≈1.000 mg) dükkân lahmacunundan (≈660 mg) fazla; kart, uygulamanın kendi sayısıyla çelişmesin.
      neden: 'Kalorisi dükkân lahmacunuyla aynı ama daha fazla protein ve sebze içerir. Asıl ders adette: 3 lahmacun yerine 1 lahmacun ve bir kase cacık.',
      klasik: klasik('dükkân lahmacunu, 1 adet', [m('lahmacun', 120)]) } },
  { id: 'ev-mantisi-hafif', ad: 'Tam buğday unlu ev mantısı', eski: 'Ev mantısı (tam buğday, hafif sos)', tur: 'ana', sure: 60, porsiyon: 4, etiket: ['misafir'],
    malzemeler: [m('tam-bugday-unu', 260, '2 su bardağı'), m('haslanmis-yumurta', 50, '1 yumurta'), m('dana-kiyma-cig', 150, '150 g'), m('sogan', 60, '1 küçük soğan'), m('yogurt-light', 480, '4 kase'), m('sarimsak', 8, '2 diş'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('zeytinyagi', 15, '1 yemek kaşığı')],
    adimlar: ['Un, yumurta, su ve tuzla sert hamur yoğur, 20 dakika dinlendir.', 'İnce aç, küçük kareler kes; kıyma ve rendelenmiş soğandan harcı koy, kapat.', 'Kaynar tuzlu suda 8–10 dakika haşla; sarımsaklı yoğurt ve salçalı yağla servis et.'],
    hafif: { kiyas: 'Lokanta mantısından', kisa: 'tam buğday hamur, tereyağsız sos',
      neden: 'Hamur tam buğday unundan; sos tereyağı yerine bir kaşık zeytinyağı ve salçayla yapılır. Yoğurt bol ve light: porsiyonun yarısı yoğurt.',
      klasik: klasik('lokanta mantısı, 1 porsiyon', [m('manti', 250)]) } },
  { id: 'zeytinyagli-sarma-hafif', ad: 'Hafif yaprak sarma', eski: 'Zeytinyağlı yaprak sarma (2 yk yağ)', tur: 'ana', sure: 90, porsiyon: 6, etiket: ['ise', 'misafir'],
    malzemeler: [m('asma-yapragi-salamura', 150, 'yaklaşık 40 yaprak'), m('pirinc-cig', 150, '1 kahve fincanından az'), m('sogan', 200, '2 soğan'), m('zeytinyagi', 27, '2 yemek kaşığı'), m('domates', 60, 'yarım domates'), m('limon-suyu', 30, '1 limon'), m('maydanoz', 20, 'yarım demet')],
    adimlar: ['Yaprakları haşla, salamuranın tuzu için yıka.', 'Soğanı yağda kavur, pirinç, domates, baharat ve maydanozla iç hazırla.', 'İnce sar, tencereye diz; üstüne su ve limon ekle, kısık ateşte 40 dakika pişir.'],
    hafif: { kiyas: 'Klasik tariften', kisa: 'yarım bardak yerine 2 kaşık yağ',
      neden: 'Sarmanın kalorisinin büyük kısmı yağdan gelir. 2 kaşık yağ yeterli parlaklığı verir; limon ve bol nane lezzeti taşır.',
      klasik: klasik('klasik tarif, yarım su bardağı zeytinyağıyla', [m('asma-yapragi-salamura', 150), m('pirinc-cig', 150), m('sogan', 200), m('zeytinyagi', 100), m('domates', 60), m('limon-suyu', 30), m('maydanoz', 20)], 6) } },
  { id: 'biber-dolma-etli', ad: 'Etli biber dolması', eski: 'Etli biber dolması (az pirinçli)', tur: 'ana', sure: 60, porsiyon: 5, etiket: ['tencere', 'misafir'],
    malzemeler: [m('yesil-biber', 500, '10 dolmalık biber'), m('dana-kiyma-cig', 250, '250 g'), m('pirinc-cig', 70, 'yarım çay bardağı'), m('sogan', 100, '1 soğan'), m('domates', 200, '2 domates'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('zeytinyagi', 10, '2 tatlı kaşığı')],
    adimlar: ['Kıyma, pirinç, rendelenmiş soğan ve domatesi baharatla yoğur.', 'Biberleri doldur, domates dilimiyle kapat.', 'Salçalı su ekle, kısık ateşte 40 dakika pişir.'],
    hafif: { kiyas: 'Tipik ev dolmasından', kisa: 'iç çoğu et ve domates, pirinç az',
      neden: 'İçin çoğu et ve domates, pirinç azdır; yağı kıymanın kendi yağı karşılar.',
      klasik: klasik('tipik ev dolması, 2 adet', [m('biber-dolma', 240)]) } },
  { id: 'lahana-sarma-etli', ad: 'Etli lahana sarması', tur: 'ana', sure: 75, porsiyon: 5, etiket: ['tencere', 'misafir'],
    malzemeler: [m('lahana-cig', 600, '1 orta lahana'), m('dana-kiyma-cig', 250, '250 g'), m('pirinc-cig', 70, 'yarım çay bardağı'), m('sogan', 100, '1 soğan'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('zeytinyagi', 10, '2 tatlı kaşığı')],
    adimlar: ['Lahana yapraklarını kaynar suda yumuşat, kalın damarlarını çıkar.', 'İçi hazırla, yaprakları sar, tencereye diz.', 'Salçalı su ekle, kısık ateşte 45 dakika pişir; yoğurtla servis et.'],
    hafif: { kiyas: 'Tipik ev sarmasından', kisa: 'hacmin çoğu lahana yaprağı',
      neden: 'Lahana yaprağı 100 g’da 25 kcal: sarmanın büyük hacmi neredeyse kalorisiz.',
      klasik: klasik('tipik ev sarması, 1 porsiyon', [m('lahana-sarmasi', 250)]) } },
  { id: 'imam-bayildi-firin', ad: 'Fırında imam bayıldı', eski: 'Fırında imam bayıldı (kızartmasız)', tur: 'ana', sure: 60, porsiyon: 4, etiket: ['ise', 'misafir'],
    malzemeler: [m('patlican-cig', 800, '4 patlıcan'), m('sogan', 200, '2 soğan'), m('domates', 300, '3 domates'), m('sarimsak', 15, '4 diş'), m('zeytinyagi', 30, '2 yemek kaşığı'), m('maydanoz', 20, 'yarım demet')],
    adimlar: ['Patlıcanları alacalı soy, fırça ile az yağ sürüp 200 °C’de 20 dakika yumuşat.', 'Soğan ve sarımsağı kalan yağda soldur, domates ve maydanozu ekle.', 'Patlıcanları yar, harcı doldur, az suyla 25 dakika daha pişir. Soğuk servis edilir.'],
    hafif: { kiyas: 'Kızartılmış klasiğinden', kisa: 'patlıcan kızartılmadı, fırında',
      neden: 'Patlıcan kızartılınca sünger gibi yağ çeker. Fırında yumuşatılan patlıcana yağ yalnız harçtan girer.',
      klasik: klasik('kızartılmış patlıcanla ev usulü, 1 porsiyon', [m('imam-bayildi', 250)]) } },
  { id: 'ezogelin-hafif', ad: 'Ezogelin çorbası', tur: 'ana', sure: 40, porsiyon: 6, etiket: ['tencere', 'ise'],
    malzemeler: [m('kirmizi-mercimek-cig', 150, '1 su bardağı'), m('bulgur-cig', 40, '3 yemek kaşığı'), m('pirinc-cig', 20, '1,5 yemek kaşığı'), m('sogan', 100, '1 soğan'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('biber-salcasi', 10, '1 tatlı kaşığı'), m('zeytinyagi', 15, '1 yemek kaşığı')],
    adimlar: ['Soğanı yağda soldur, salçaları ekle.', 'Yıkanmış mercimek, bulgur, pirinç ve 1,5 litre sıcak suyu ekle, 30 dakika pişir.', 'Kuru nane ve pul biberle servis et; ezmeden de olur.'],
    hafif: { kiyas: 'Lokanta kasesinden', kisa: 'naneli yağ yerine kuru nane',
      neden: 'Mercimek ve bulgur lif ve protein verir: bir kase uzun süre tok tutar. Naneli yağ yerine kuru nane serpilir.',
      klasik: klasik('lokanta kasesi', [m('ezogelin', 250)]) } },
  { id: 'ev-tavuk-durum', ad: 'Ev usulü tavuk dürüm', tur: 'ana', sure: 20, porsiyon: 1, etiket: ['protein', 'ise'],
    malzemeler: [m('tavuk-gogsu-cig', 130, 'yarım göğüs'), m('yogurt-light', 30, '2 yemek kaşığı (marine)'), m('lavas', 60, '1 lavaş'), m('domates', 60, 'yarım domates'), m('marul', 30, '2 yaprak'), m('sogan', 20, 'birkaç halka'), m('zeytinyagi', 3, 'birkaç damla')],
    adimlar: ['Tavuğu ince şeritle; yoğurt, salça, kimyon ve kekikle 15 dakika marine et.', 'Kızgın tavada az yağla 6–7 dakika pişir.', 'Lavaşa sebzelerle sar.'],
    hafif: { kiyas: 'Dükkândakinden', kisa: 'tavuk yağsız marine edildi',
      neden: 'Yoğurtlu baharatlı marine, döner tadını yağsız verir. Sos yerine domates ve sumaklı soğan.',
      klasik: klasik('dükkân tavuk dürüm, 1 adet', [m('durum-doner-tavuk', 300)]) } },
  { id: 'hunkar-hafif', ad: 'Hafif hünkâr beğendi', eski: 'Hünkâr beğendi (hafif beğendi)', tur: 'ana', sure: 90, porsiyon: 5, etiket: ['protein', 'misafir'],
    malzemeler: [m('dana-kusbasi-cig', 400, '400 g'), m('sogan', 100, '1 soğan'), m('domates', 200, '2 domates'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('zeytinyagi', 10, '2 tatlı kaşığı'), m('patlican-cig', 1000, '4 büyük patlıcan (közlenecek)'), m('sut-yarim-yagli', 300, '1,5 su bardağı'), m('tam-bugday-unu', 30, '2 yemek kaşığı'), m('kasar-light', 40, '2 dilim'), m('tereyagi', 10, '2 tatlı kaşığı')],
    adimlar: ['Eti soğanla kendi suyunda pişir; domates, salça ve yağı ekleyip 60 dakika kısık ateşte pişir.', 'Patlıcanları közle, kabuğunu soy, ince doğra.', 'Tereyağında unu kavur, sütü ekle, koyulaşınca patlıcan ve kaşarı karıştır. Beğendinin üstüne et.'],
    hafif: { kiyas: 'Lokanta porsiyonundan', kisa: 'yarım yağlı süt, light kaşar',
      neden: 'Beğendi tam yağlı süt, bol tereyağı ve kaşarla yapılır; burada yarım yağlı süt, 2 tatlı kaşığı tereyağı ve light kaşar.',
      klasik: klasik('lokanta porsiyonu', [m('hunkar-begendi', 300)]) } },
  { id: 'izmir-kofte-firin', ad: 'Fırında İzmir köfte', tur: 'ana', sure: 60, porsiyon: 5, etiket: ['misafir'],
    malzemeler: [m('dana-kiyma-cig', 400, '400 g'), m('galeta', 20, '2 yemek kaşığı galeta unu'), m('sogan', 50, 'yarım soğan'), m('patates-cig', 400, '3 patates'), m('yesil-biber', 150, '6 sivri biber'), m('domates', 300, '3 domates'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('zeytinyagi', 10, '2 tatlı kaşığı')],
    adimlar: ['Kıyma, galeta, rendelenmiş soğan ve baharatla köfte yoğur, parmak köfte yap.', 'Köfte, patates dilimleri ve biberi tepsiye diz.', 'Salçalı domates sosunu dök, 200 °C fırında 40 dakika pişir.'],
    hafif: { kiyas: 'Kızartmalı klasiğinden', kisa: 'köfte ve patates fırında',
      neden: 'Köfte ve patates kızartılmaz, fırında pişer. Kalorinin farkı tamamen kızartma yağından gelir.',
      klasik: klasik('klasik tarif, köfte ve patates kızartılarak', [m('dana-kiyma-cig', 400), m('galeta', 20), m('sogan', 50), m('patates-cig', 400), m('ayicek-yagi', 60), m('yesil-biber', 150), m('domates', 300), m('domates-salcasi', 15)], 5),
      varsayim: 'Kızartırken köfte ve patatesin yaklaşık 60 g yağ çektiği varsayıldı.' } },
  { id: 'tas-kebabi-hafif', ad: 'Patatesli tas kebabı', eski: 'Tas kebabı (patatesli)', tur: 'ana', sure: 90, porsiyon: 4, etiket: ['protein', 'tencere'],
    malzemeler: [m('dana-kusbasi-cig', 400, '400 g'), m('sogan', 150, '2 soğan'), m('domates', 300, '3 domates'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('zeytinyagi', 10, '2 tatlı kaşığı'), m('patates-cig', 300, '2 patates')],
    adimlar: ['Eti kendi suyunu çekene kadar kavur, soğanı ekle.', 'Domates, salça ve sıcak suyu ekle, kısık ateşte 60 dakika pişir.', 'Küp patatesi ekle, 20 dakika daha pişir.'],
    hafif: { kiyas: 'Lokanta porsiyonundan', kisa: 'et kendi suyunda, yağ az',
      neden: 'Et kendi yağında ve suyunda pişer, yağ eklemeye neredeyse gerek yok. Patates tabağı doyurur.',
      klasik: klasik('lokanta porsiyonu (patatessiz, pilavsız)', [m('dana-kusbasi-cig', 700), m('sogan', 250), m('domates', 300), m('domates-salcasi', 30), m('tereyagi', 30)], 4) } },
  { id: 'musakka-firin', ad: 'Fırında musakka', eski: 'Fırında musakka (kızartmasız)', tur: 'ana', sure: 70, porsiyon: 5, etiket: ['misafir'],
    malzemeler: [m('patlican-cig', 700, '3 patlıcan'), m('dana-kiyma-cig', 300, '300 g'), m('sogan', 100, '1 soğan'), m('domates', 300, '3 domates'), m('yesil-biber', 100, '4 biber'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('zeytinyagi', 15, '1 yemek kaşığı')],
    adimlar: ['Patlıcanı dilimle, tuzlu suda beklet, kurula, fırça ile az yağ sürüp 200 °C’de 20 dakika pişir.', 'Kıymayı soğan, biber, domates ve salçayla pişir.', 'Patlıcan ve harcı kat kat diz, az suyla 25 dakika fırınla.'],
    hafif: { kiyas: 'Kızartılmış klasiğinden', kisa: 'patlıcan fırında, kızartma yağı yok',
      neden: 'Patlıcan dilimleri fırında yumuşatılır; kızartmanın yağını hiç almaz.',
      klasik: klasik('kızartılmış patlıcanla ev usulü, 1 porsiyon', [m('musakka', 250)]) } },
  { id: 'cig-kofte-ev', ad: 'Ev yapımı etsiz çiğ köfte', tur: 'ana', sure: 40, porsiyon: 5, etiket: ['ise', 'misafir'],
    malzemeler: [m('bulgur-cig', 250, '1,5 su bardağı ince bulgur'), m('sogan', 100, '1 soğan'), m('biber-salcasi', 60, '4 yemek kaşığı'), m('domates-salcasi', 20, '1 yemek kaşığı'), m('zeytinyagi', 20, '1,5 yemek kaşığı'), m('nar-eksisi', 15, '1 yemek kaşığı'), m('maydanoz', 40, '1 demet'), m('limon-suyu', 20, 'yarım limon')],
    adimlar: ['Bulguru az sıcak suyla ıslat, örtüp 10 dakika beklet.', 'Salçalar, rendelenmiş soğan ve baharatla 15 dakika yoğur.', 'Yağ, nar ekşisi, limon ve maydanozu ekle; sıkım yap, marul yaprağıyla ye.'],
    hafif: { kiyas: 'Dükkândakinden',
      neden: 'Kalori dükkânınkiyle hemen hemen aynı (bulgur aynı bulgur). Asıl fark sarıldığı şeyde: marul yaprağı neredeyse 0 kcal, dürüm lavaşı ise porsiyona 150–200 kcal ekler.',
      klasik: klasik('çiğ köfteci, 1 porsiyon (dürümsüz)', [m('cig-kofte', 150)]) } },
];
const KOC1_TATLI = [
  { id: 'firin-sutlac-az-sekerli', ad: 'Az şekerli fırın sütlaç', eski: 'Fırın sütlaç (az şekerli)', tur: 'ara', sure: 60, porsiyon: 6, etiket: ['misafir'],
    malzemeler: [m('sut-yarim-yagli', 1000, '5 su bardağı'), m('pirinc-cig', 70, 'yarım çay bardağı'), m('seker', 60, '5 yemek kaşığı')],
    adimlar: ['Pirinci az suda yumuşayana kadar haşla.', 'Sütü ekle, kısık ateşte karıştırarak 25 dakika pişir; şekeri ekle.', 'Kaselere dök, fırının üst ızgarasında üstü kızarana kadar tut.'],
    hafif: { kiyas: 'Klasik tariften', kisa: 'şeker yarıdan az, yarım yağlı süt',
      neden: 'Şeker yarıdan fazla azalır; tarçın ve vanilya tatlılık hissini artırır. Yarım yağlı süt.',
      klasik: klasik('klasik tarif: tam yağlı süt, 1 su bardağına yakın şeker', [m('sut-tam-yagli', 1000), m('pirinc-cig', 70), m('seker', 150)], 6) } },
  { id: 'kabak-tatlisi-az-sekerli', ad: 'Az şekerli kabak tatlısı', eski: 'Kabak tatlısı (az şekerli, cevizli)', tur: 'ara', sure: 50, porsiyon: 6, etiket: ['misafir'],
    malzemeler: [m('balkabagi-cig', 600, '600 g'), m('seker', 60, '5 yemek kaşığı'), m('ceviz', 20, '4 ceviz içi')],
    adimlar: ['Kabağı dilimle, şekeri serp, 2 saat ya da bir gece beklet.', 'Kendi suyunda kapağı kapalı 30 dakika pişir.', 'Soğuyunca ceviz serp.'],
    hafif: { kiyas: 'Klasik tariften', kisa: 'şeker üçte bire indi',
      neden: 'Kabak kendi suyunda pişip tatlanır; şeker üçte bire iner. Ceviz kıtır ve tokluk verir.',
      klasik: klasik('klasik tarif: kabağın üçte biri kadar şeker', [m('balkabagi-cig', 600), m('seker', 200), m('ceviz', 30)], 6) } },
  { id: 'firin-elma', ad: 'Fırında tarçınlı elma', tur: 'ara', sure: 30, porsiyon: 2, etiket: ['misafir'],
    malzemeler: [m('elma', 360, '2 elma'), m('ceviz', 10, '2 ceviz içi'), m('bal', 5, 'yarım tatlı kaşığı'), m('yogurt-light', 100, '2 yemek kaşığı (yanına)')],
    adimlar: ['Elmanın çekirdek evini oy.', 'İçine ceviz, tarçın ve balı koy.', '180 °C fırında 25 dakika pişir; yoğurtla servis et.'],
    // Belgedeki "150 kcal altında" cümlesi hesapla tutmuyor (porsiyon 154 kcal); sayı karttaki hesaplanmış değerden okunur.
    hafif: { neden: 'Tatlı isteği geldiğinde lifli bir seçenek: elmanın kendi şekeri, tarçın ve yarım tatlı kaşığı bal yeter.' } },
];

const HAM = [
  // ---------- Kahvaltı ----------
  { id: 'menemen', ad: 'Hafif menemen', eski: 'Menemen (1 tatlı kaşığı yağ)', tur: 'kahvalti', sure: 15, porsiyon: 2, etiket: ['hizli'],
    malzemeler: [m('haslanmis-yumurta', 200, '4 yumurta'), m('domates', 360, '3 domates'), m('yesil-biber', 100, '4 sivri biber'), m('zeytinyagi', 5, '1 tatlı kaşığı')],
    adimlar: ['Biberleri doğra, yağla 3–4 dakika soldur.', 'Rendelenmiş ya da küp domatesi ekle, suyunu çekene kadar pişir.', 'Yumurtaları kır, hafifçe karıştır; tuz ve pul biber ekle, kıvamı gelince ocaktan al.'] },
  { id: 'yulaf-lapasi', ad: 'Muzlu cevizli yulaf lapası', tur: 'kahvalti', sure: 10, porsiyon: 1, etiket: ['hizli', 'ise'],
    malzemeler: [m('yulaf-ezmesi', 40, '4 yemek kaşığı'), m('sut-yarim-yagli', 200, '1 su bardağı'), m('muz', 60, 'yarım muz'), m('ceviz', 10, '2 ceviz içi')],
    adimlar: ['Yulafı sütle kısık ateşte 4–5 dakika karıştırarak pişir.', 'Üzerine dilimlenmiş muz, kırılmış ceviz ve tarçın ekle.', 'İşe götüreceksen akşamdan kavanozda soğuk sütle ıslat (gece yulafı).'] },
  { id: 'sebzeli-omlet', ad: 'Ispanaklı mantarlı omlet', tur: 'kahvalti', sure: 12, porsiyon: 1, etiket: ['hizli', 'protein'],
    malzemeler: [m('haslanmis-yumurta', 100, '2 yumurta'), m('ispanak-cig', 40, '1 avuç'), m('mantar', 50, '3 mantar'), m('beyaz-peynir-light', 20, '1 küçük dilim'), m('zeytinyagi', 3, 'yarım tatlı kaşığı')],
    adimlar: ['Mantarı yapışmaz tavada yağla soteleyip ıspanağı ekle, sönünce kenara al.', 'Yumurtaları çırp, tavaya dök.', 'Sebze ve ufalanmış peyniri yarısına koy, ikiye katla.'] },
  { id: 'lorlu-tabak', ad: 'Lorlu kahvaltı tabağı', tur: 'kahvalti', sure: 5, porsiyon: 1, etiket: ['hizli', 'protein', 'ise'],
    malzemeler: [m('lor-yagsiz', 80, '4 yemek kaşığı'), m('tam-bugday-ekmek', 60, '2 dilim'), m('domates', 120, '1 domates'), m('salatalik', 100, '2/3 salatalık'), m('yesil-zeytin', 20, '5 zeytin')],
    adimlar: ['Lora kekik, pul biber ve birkaç damla zeytinyağı ekle.', 'Sebzeleri doğra, ekmekle servis et.'] },
  { id: 'klasik-hafif', ad: 'Hafif klasik kahvaltı', eski: 'Klasik kahvaltı (hafif)', tur: 'kahvalti', sure: 12, porsiyon: 1, etiket: ['hizli'],
    malzemeler: [m('haslanmis-yumurta', 100, '2 yumurta'), m('beyaz-peynir-light', 30, '1 dilim'), m('tam-bugday-ekmek', 60, '2 dilim'), m('domates', 120, '1 domates'), m('salatalik', 100, '2/3 salatalık'), m('yesil-zeytin', 20, '5 zeytin')],
    adimlar: ['Yumurtaları kaynar suda 8–9 dakika haşla.', 'Peynir, zeytin ve sebzeyle tabakla; çayı şekersiz iç.'] },
  { id: 'suzme-kase', ad: 'Çilekli süzme yoğurt kasesi', tur: 'kahvalti', sure: 5, porsiyon: 1, etiket: ['hizli', 'protein', 'ise'],
    malzemeler: [m('suzme-yogurt-yagsiz', 200, '1 büyük kase'), m('cilek', 100, '6–7 çilek'), m('yulaf-ezmesi', 20, '2 yemek kaşığı'), m('bal', 5, 'yarım tatlı kaşığı')],
    adimlar: ['Yoğurdu kaseye al, üzerine doğranmış meyve ve yulafı ekle.', 'Balı en son gezdir. Mevsiminde çilek yerine şeftali ya da dut olur.'] },
  { id: 'ispanakli-yumurta', ad: 'Ispanaklı yumurta', tur: 'kahvalti', sure: 15, porsiyon: 1, etiket: ['hizli', 'tencere'],
    malzemeler: [m('ispanak-cig', 200, '1 küçük bağ'), m('sogan', 50, 'yarım soğan'), m('haslanmis-yumurta', 100, '2 yumurta'), m('zeytinyagi', 5, '1 tatlı kaşığı')],
    adimlar: ['Soğanı yağda kavur, doğranmış ıspanağı ekleyip sönene kadar pişir.', 'Ortasını açıp yumurtaları kır, kapağı kapatıp 3–4 dakika pişir.'] },
  { id: 'peynirli-tost', ad: 'Tam buğday peynirli tost', tur: 'kahvalti', sure: 8, porsiyon: 1, etiket: ['hizli', 'ise'],
    malzemeler: [m('tam-bugday-ekmek', 60, '2 dilim'), m('kasar-light', 30, '2 ince dilim'), m('domates', 60, 'yarım domates')],
    adimlar: ['Ekmeğin arasına kaşar ve domates koy.', 'Yağsız tost makinesinde ya da tavada kızart.'] },
  { id: 'firin-mucver', ad: 'Fırında mücver', tur: 'kahvalti', sure: 40, porsiyon: 4, etiket: ['ise', 'misafir'],
    malzemeler: [m('kabak', 600, '3 kabak'), m('haslanmis-yumurta', 100, '2 yumurta'), m('tam-bugday-unu', 40, '4 yemek kaşığı'), m('beyaz-peynir-light', 60, '2 dilim'), m('dereotu', 15, 'yarım demet'), m('sogan', 50, 'yarım soğan'), m('zeytinyagi', 10, '2 tatlı kaşığı')],
    adimlar: ['Kabakları rendele, tuzlayıp 10 dakika beklet ve suyunu iyice sık.', 'Yumurta, un, peynir, dereotu ve soğanı ekleyip karıştır.', 'Yağlanmış kalıba yay, 190 °C fırında 30 dakika pişir. Soğuk da yenir.'] },
  { id: 'yumurtali-durum', ad: 'Yumurtalı lavaş dürüm', tur: 'kahvalti', sure: 10, porsiyon: 1, etiket: ['hizli', 'ise'],
    malzemeler: [m('lavas', 60, '1 lavaş'), m('haslanmis-yumurta', 100, '2 yumurta'), m('domates', 60, 'yarım domates'), m('maydanoz', 10, 'birkaç dal')],
    adimlar: ['Yumurtaları yapışmaz tavada yağsız çırparak pişir.', 'Lavaşa domates ve maydanozla sarıp ikiye kes.'] },
  ...KOC1_KAHVALTI,
  ...EK_KAHVALTI,

  // ---------- Ana yemek ----------
  { id: 'mercimek-corbasi', ad: 'Hafif mercimek çorbası', eski: 'Mercimek çorbası (az yağlı)', tur: 'ana', sure: 35, porsiyon: 6, etiket: ['tencere', 'ise'],
    malzemeler: [m('kirmizi-mercimek-cig', 250, '1,5 su bardağı'), m('sogan', 110, '1 soğan'), m('havuc', 70, '1 havuç'), m('patates-cig', 150, '1 patates'), m('domates-salcasi', 10, '1 tatlı kaşığı'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Soğanı yağda soldur, salçayı ekle.', 'Yıkanmış mercimek, doğranmış havuç ve patatesi ekle; 1,5 litre sıcak su koy.', '25 dakika pişir, blenderdan geçir. Limonla servis et.'] },
  { id: 'firin-karniyarik', ad: 'Fırında karnıyarık', tur: 'ana', sure: 60, porsiyon: 4, etiket: ['misafir'],
    malzemeler: [m('patlican-cig', 1000, '4 patlıcan'), m('dana-kiyma-cig', 250, '250 g'), m('sogan', 110, '1 soğan'), m('domates', 240, '2 domates'), m('yesil-biber', 100, '4 sivri biber'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Patlıcanları alacalı soy, fırça ile az yağla; kızartmak yerine 200 °C fırında 20 dakika közle.', 'Kıymayı soğanla kavur, domates ve salçayı ekleyip pişir.', 'Patlıcanları yar, harcı doldur, üzerine biber ve domates koy; az suyla 20 dakika daha pişir.'],
    not: 'Kızartma yerine fırın: aynı lezzette porsiyon başına yaklaşık 150 kcal daha az.' },
  { id: 'taze-fasulye', ad: 'Zeytinyağlı taze fasulye', eski: 'Zeytinyağlı taze fasulye (2 yk yağ)', tur: 'ana', sure: 45, porsiyon: 4, etiket: ['ise', 'misafir'],
    malzemeler: [m('taze-fasulye-cig', 750, '750 g'), m('sogan', 110, '1 soğan'), m('domates', 360, '3 domates'), m('zeytinyagi', 27, '2 yemek kaşığı')],
    adimlar: ['Soğanı yağda soldur, fasulyeyi ekleyip 5 dakika çevir.', 'Domatesi ve yarım su bardağı sıcak su ekle, kısık ateşte 35 dakika pişir.', 'Ilık ya da soğuk servis et.'] },
  { id: 'tavuk-sote', ad: 'Mantarlı tavuk sote', tur: 'ana', sure: 25, porsiyon: 4, etiket: ['hizli', 'protein', 'tencere', 'ise'],
    malzemeler: [m('tavuk-gogsu-cig', 600, '2 göğüs'), m('kirmizi-biber', 120, '1 kapya'), m('yesil-biber', 100, '4 sivri biber'), m('sogan', 110, '1 soğan'), m('mantar', 200, '1 paket'), m('domates', 240, '2 domates'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Kuşbaşı tavuğu yağda suyunu salıp çekene kadar sotele.', 'Soğan, biber ve mantarı ekle, 5 dakika çevir.', 'Domatesi ekle, 10 dakika pişir.'] },
  { id: 'mercimek-koftesi', ad: 'Mercimek köftesi', tur: 'ana', sure: 40, porsiyon: 8, etiket: ['ise', 'misafir'],
    malzemeler: [m('kirmizi-mercimek-cig', 190, '1 su bardağı'), m('bulgur-cig', 160, '1 su bardağı ince bulgur'), m('sogan', 110, '1 soğan'), m('domates-salcasi', 30, '2 yemek kaşığı'), m('biber-salcasi', 15, '1 yemek kaşığı'), m('maydanoz', 50, '1 demet'), m('zeytinyagi', 27, '2 yemek kaşığı'), m('marul', 200, '1 marul'), m('limon-suyu', 15, '1 yemek kaşığı')],
    adimlar: ['Mercimeği 3 su bardağı suyla dağılana kadar haşla, sıcakken bulguru ekle ve kapağını kapat.', 'Soğanı yağda kavur, salçaları ekle; mercimeğe kat.', 'Ilınınca maydanoz ve limonu ekleyip yoğur, şekil ver; marul yaprağıyla servis et.'] },
  { id: 'firin-kofte', ad: 'Fırında köfte ve sebze', tur: 'ana', sure: 50, porsiyon: 4, etiket: ['protein', 'tencere', 'misafir'],
    malzemeler: [m('dana-kiyma-cig', 500, '500 g'), m('sogan', 110, '1 soğan'), m('haslanmis-yumurta', 50, '1 yumurta'), m('tam-bugday-ekmek', 30, '1 dilim (ıslatılmış)'), m('patates-cig', 400, '3 patates'), m('kabak', 200, '1 kabak'), m('kirmizi-biber', 120, '1 kapya'), m('domates', 240, '2 domates'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Kıyma, rendelenmiş soğan, yumurta ve ekmeği yoğur; köfte yap.', 'Doğranmış sebzeleri yağ ve baharatla tepsiye yay, köfteleri aralarına diz.', '200 °C fırında 35–40 dakika pişir.'] },
  { id: 'tavuklu-bulgur', ad: 'Tavuklu bulgur pilavı', tur: 'ana', sure: 35, porsiyon: 4, etiket: ['protein', 'tencere', 'ise'],
    malzemeler: [m('bulgur-cig', 320, '2 su bardağı'), m('tavuk-gogsu-cig', 300, '1 büyük göğüs'), m('sogan', 110, '1 soğan'), m('domates', 120, '1 domates'), m('biber-salcasi', 15, '1 yemek kaşığı'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Küp tavuğu yağda sotele, soğan ve salçayı ekle.', 'Domatesi ve bulguru ekleyip çevir, 3,5 su bardağı sıcak su koy.', 'Kısık ateşte 15 dakika pişir, 10 dakika demlendir.'] },
  { id: 'ton-salata', ad: 'Ton balıklı nohutlu salata', tur: 'ana', sure: 10, porsiyon: 2, etiket: ['hizli', 'protein', 'ise'],
    malzemeler: [m('ton-baligi-suda', 150, '2 küçük kutu (süzülmüş)'), m('marul', 150, 'yarım marul'), m('domates', 120, '1 domates'), m('salatalik', 150, '1 salatalık'), m('misir-haslanmis', 60, '3 yemek kaşığı'), m('nohut-haslanmis', 80, '5 yemek kaşığı'), m('limon-suyu', 15, '1 yemek kaşığı'), m('zeytinyagi', 10, '2 tatlı kaşığı')],
    adimlar: ['Sebzeleri doğra, nohut ve mısırı ekle.', 'Suyu süzülmüş ton balığını üzerine koy; limon ve yağla tatlandır.'] },
  { id: 'firin-tavuk', ad: 'Fırında tavuk ve sebze', tur: 'ana', sure: 50, porsiyon: 4, etiket: ['protein', 'tencere', 'misafir'],
    malzemeler: [m('tavuk-but-cig', 600, '4 but (derisiz)'), m('patates-cig', 400, '3 patates'), m('havuc', 140, '2 havuç'), m('sogan', 110, '1 soğan'), m('kabak', 200, '1 kabak'), m('zeytinyagi', 20, '1,5 yemek kaşığı')],
    adimlar: ['Derisi alınmış butları baharatla marine et.', 'İri doğranmış sebzeleri yağla tepsiye yay, butları üstüne koy.', '200 °C fırında 45 dakika pişir.'] },
  { id: 'nohut-yemegi', ad: 'Etsiz nohut yemeği', eski: 'Nohut yemeği (etsiz)', tur: 'ana', sure: 40, porsiyon: 5, etiket: ['tencere', 'ise'],
    malzemeler: [m('nohut-cig', 300, '1,5 su bardağı (akşamdan ıslatılmış)'), m('sogan', 110, '1 soğan'), m('domates-salcasi', 20, '1 yemek kaşığı'), m('domates', 240, '2 domates'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Islatılmış nohudu düdüklüde 20 dakika haşla (pazar hazırlığında yapılabilir).', 'Soğanı yağda soldur, salça ve domatesi ekle.', 'Nohudu ve haşlama suyunu ekleyip 15 dakika pişir.'] },
  { id: 'kuru-fasulye', ad: 'Hafif kuru fasulye', eski: 'Kuru fasulye (az yağlı)', tur: 'ana', sure: 50, porsiyon: 5, etiket: ['tencere'],
    malzemeler: [m('kuru-fasulye-cig', 350, '2 su bardağı (ıslatılmış)'), m('sogan', 110, '1 soğan'), m('domates-salcasi', 25, '1,5 yemek kaşığı'), m('biber-salcasi', 10, '1 tatlı kaşığı'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Akşamdan ıslattığın fasulyeyi düdüklüde 25 dakika haşla.', 'Soğanı yağda kavur, salçaları ekle.', 'Fasulyeyi ekle, 20 dakika kısık ateşte pişir. Yanına bulgur pilavı ve turşu.'] },
  { id: 'yesil-mercimek', ad: 'Bulgurlu yeşil mercimek', tur: 'ana', sure: 40, porsiyon: 5, etiket: ['tencere', 'ise'],
    malzemeler: [m('yesil-mercimek-cig', 250, '1,5 su bardağı'), m('bulgur-cig', 50, '3 yemek kaşığı'), m('sogan', 110, '1 soğan'), m('havuc', 70, '1 havuç'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Soğan ve havucu yağda soldur, salçayı ekle.', 'Mercimeği ve 5 su bardağı sıcak suyu ekle, 20 dakika pişir.', 'Bulguru ekle, 10 dakika daha pişir.'] },
  { id: 'tavuk-salata', ad: 'Izgara tavuklu salata', tur: 'ana', sure: 20, porsiyon: 1, etiket: ['hizli', 'protein', 'ise'],
    malzemeler: [m('tavuk-gogsu-cig', 180, '1 göğüs'), m('marul', 80, '5 yaprak'), m('roka', 20, '1 avuç'), m('domates', 120, '1 domates'), m('salatalik', 100, '2/3 salatalık'), m('zeytinyagi', 5, '1 tatlı kaşığı'), m('limon-suyu', 10, '2 tatlı kaşığı')],
    adimlar: ['Tavuğu inceltip baharatla yapışmaz tavada ya da ızgarada her yüzü 5–6 dakika pişir.', 'Sebzeleri doğra, dilimlenmiş tavuğu üstüne koy; limon ve yağla tatlandır.'] },
  { id: 'firin-somon', ad: 'Fırında somon ve brokoli', tur: 'ana', sure: 20, porsiyon: 2, etiket: ['hizli', 'protein', 'misafir'],
    malzemeler: [m('somon-izgara', 300, '2 dilim'), m('brokoli', 300, '1 küçük brokoli'), m('limon-suyu', 15, '1 yemek kaşığı'), m('zeytinyagi', 5, '1 tatlı kaşığı')],
    adimlar: ['Somonu ve brokoli çiçeklerini tepsiye diz, yağ ve limon gezdir.', '200 °C fırında 15 dakika pişir.'] },
  { id: 'levrek-bugulama', ad: 'Levrek buğulama', tur: 'ana', sure: 30, porsiyon: 2, etiket: ['protein', 'tencere', 'misafir'],
    malzemeler: [m('levrek-izgara', 400, '2 fileto'), m('domates', 240, '2 domates'), m('yesil-biber', 50, '2 sivri biber'), m('sogan', 110, '1 soğan'), m('mantar', 100, '6 mantar'), m('zeytinyagi', 5, '1 tatlı kaşığı')],
    adimlar: ['Tencerenin dibine soğan halkalarını diz, üstüne balığı koy.', 'Domates, biber ve mantarı ekle, yarım su bardağı su ve yağı gezdir.', 'Kapağı kapalı kısık ateşte 20 dakika buğula.'] },
  { id: 'kiymali-ispanak', ad: 'Hafif kıymalı ıspanak', eski: 'Kıymalı ıspanak (az yağlı)', tur: 'ana', sure: 30, porsiyon: 4, etiket: ['tencere'],
    malzemeler: [m('ispanak-cig', 1000, '1 kg'), m('dana-kiyma-cig', 200, '200 g'), m('sogan', 110, '1 soğan'), m('pirinc-cig', 30, '2 yemek kaşığı'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Kıymayı soğanla yağda kavur, salçayı ekle.', 'Doğranmış ıspanağı ve pirinci ekle, yarım su bardağı su koy.', '15 dakika pişir. Yanına yoğurt.'] },
  { id: 'zeytinyagli-pirasa', ad: 'Zeytinyağlı pırasa', tur: 'ana', sure: 40, porsiyon: 4, etiket: ['ise'],
    malzemeler: [m('pirasa-cig', 800, '4 pırasa'), m('havuc', 140, '2 havuç'), m('pirinc-cig', 40, '3 yemek kaşığı'), m('zeytinyagi', 27, '2 yemek kaşığı'), m('limon-suyu', 15, '1 yemek kaşığı')],
    adimlar: ['Pırasa ve havucu yağda 5 dakika çevir.', 'Pirinci ve 1 su bardağı sıcak su ekle, kısık ateşte 30 dakika pişir.', 'Limonu ekle, soğuk servis et.'] },
  { id: 'karnabahar-nohut', ad: 'Fırında karnabahar ve nohut', tur: 'ana', sure: 35, porsiyon: 3, etiket: ['ise'],
    malzemeler: [m('karnabahar', 600, '1 karnabahar'), m('nohut-haslanmis', 240, '1,5 su bardağı'), m('zeytinyagi', 13.5, '1 yemek kaşığı'), m('yogurt-light', 150, '1 küçük kase (sos)'), m('sarimsak', 5, '1 diş')],
    adimlar: ['Karnabahar çiçeklerini ve nohudu yağ, kimyon ve pul biberle harmanla.', '220 °C fırında 25 dakika kızarana kadar pişir.', 'Sarımsaklı yoğurtla servis et.'] },
  { id: 'tavuk-sis', ad: 'Fırında yoğurtlu tavuk şiş', eski: 'Yoğurtlu tavuk şiş (fırın)', tur: 'ana', sure: 35, porsiyon: 4, etiket: ['protein', 'misafir'],
    malzemeler: [m('tavuk-gogsu-cig', 700, '2 büyük göğüs'), m('yogurt-light', 150, '1 kase'), m('kirmizi-biber', 240, '2 kapya'), m('sogan', 110, '1 soğan'), m('domates-salcasi', 10, '1 tatlı kaşığı'), m('zeytinyagi', 10, '2 tatlı kaşığı')],
    adimlar: ['Kuşbaşı tavuğu yoğurt, salça, yağ ve baharatla en az 1 saat marine et (pazar hazırlığı).', 'Biber ve soğanla şişlere diz.', '220 °C fırında 20 dakika, yarısında çevirerek pişir.'] },
  { id: 'etli-turlu', ad: 'Hafif etli türlü', eski: 'Etli türlü (hafif)', tur: 'ana', sure: 60, porsiyon: 5, etiket: ['tencere'],
    malzemeler: [m('dana-kusbasi-cig', 300, '300 g'), m('patlican-cig', 300, '1 patlıcan'), m('kabak', 300, '2 kabak'), m('taze-fasulye-cig', 200, '200 g'), m('patates-cig', 200, '1 büyük patates'), m('domates', 240, '2 domates'), m('sogan', 110, '1 soğan'), m('yesil-biber', 100, '4 sivri biber'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Eti yağda suyunu çekene kadar kavur, soğanı ekle.', 'Sebzeleri iri doğrayıp kat kat ekle, domatesi üste koy.', 'Yarım su bardağı suyla kısık ateşte 40 dakika pişir.'] },
  { id: 'tavuklu-sebze-corbasi', ad: 'Tavuklu sebze çorbası', tur: 'ana', sure: 35, porsiyon: 5, etiket: ['tencere', 'ise'],
    malzemeler: [m('tavuk-gogsu-cig', 250, '1 göğüs'), m('havuc', 140, '2 havuç'), m('patates-cig', 150, '1 patates'), m('kabak', 200, '1 kabak'), m('sogan', 110, '1 soğan'), m('pirinc-cig', 30, '2 yemek kaşığı'), m('zeytinyagi', 5, '1 tatlı kaşığı')],
    adimlar: ['Tavuğu 1,5 litre suda 20 dakika haşla, didikle.', 'Küp sebzeleri ve pirinci suya ekle, 15 dakika pişir.', 'Tavuğu geri koy, limonla servis et.'] },
  { id: 'ton-makarna', ad: 'Ton balıklı makarna salatası', tur: 'ana', sure: 20, porsiyon: 4, etiket: ['hizli', 'ise'],
    malzemeler: [m('makarna-cig', 200, '200 g (yarım paket)'), m('ton-baligi-suda', 150, '2 küçük kutu'), m('misir-haslanmis', 80, '4 yemek kaşığı'), m('kirmizi-biber', 120, '1 kapya'), m('salatalik', 150, '1 salatalık'), m('yogurt-light', 100, 'yarım kase'), m('limon-suyu', 15, '1 yemek kaşığı')],
    adimlar: ['Makarnayı haşla, soğuk suyla durula.', 'Doğranmış sebze, mısır ve ton balığını ekle.', 'Yoğurt ve limonla karıştır; kapta 2 gün dayanır.'] },
  { id: 'yayla-corbasi', ad: 'Hafif yayla çorbası', eski: 'Yayla çorbası (light)', tur: 'ana', sure: 25, porsiyon: 5, etiket: ['tencere'],
    malzemeler: [m('yogurt-light', 500, '2,5 su bardağı'), m('pirinc-cig', 50, '4 yemek kaşığı'), m('haslanmis-yumurta', 50, '1 yumurta'), m('tam-bugday-unu', 15, '1,5 yemek kaşığı'), m('tereyagi', 5, '1 tatlı kaşığı (nane için)')],
    adimlar: ['Pirinci 1,5 litre suda haşla.', 'Yoğurt, yumurta ve unu çırp; sıcak sudan azar azar ekleyerek ılıştır.', 'Çorbaya ekleyip kesilmemesi için karıştırarak kaynat; naneli tereyağı gezdir.'] },
  { id: 'barbunya-pilaki', ad: 'Barbunya pilaki', tur: 'ana', sure: 50, porsiyon: 5, etiket: ['ise', 'misafir'],
    malzemeler: [m('barbunya-cig', 300, '1,5 su bardağı (ıslatılmış)'), m('havuc', 140, '2 havuç'), m('patates-cig', 150, '1 patates'), m('sogan', 110, '1 soğan'), m('sarimsak', 10, '2 diş'), m('zeytinyagi', 27, '2 yemek kaşığı'), m('domates', 240, '2 domates')],
    adimlar: ['Barbunyayı düdüklüde 20 dakika haşla.', 'Soğan, sarımsak, havuç ve patatesi yağda çevir, domatesi ekle.', 'Barbunyayı ekleyip 20 dakika pişir; soğuk servis et.'] },
  ...KOC1_ANA,
  ...EK_ANA,

  // ---------- Ara öğün ----------
  { id: 'elmali-yogurt', ad: 'Tarçınlı elmalı yoğurt', tur: 'ara', sure: 5, porsiyon: 1, etiket: ['hizli', 'ise'],
    malzemeler: [m('yogurt-light', 150, '1 küçük kase'), m('elma', 150, '1 küçük elma'), m('ceviz', 10, '2 ceviz içi')],
    adimlar: ['Elmayı küp doğra, yoğurda kat.', 'Tarçın ve kırık cevizle servis et.'] },
  { id: 'leblebi-mandalina', ad: 'Leblebi ve mandalina', tur: 'ara', sure: 1, porsiyon: 1, etiket: ['hizli', 'ise'],
    malzemeler: [m('leblebi', 30, '1 avuç'), m('mandalina', 160, '2 mandalina')],
    adimlar: ['Bir avuç leblebiyi küçük bir kaba koy, çantada taşı.'] },
  { id: 'humus-havuc', ad: 'Humus ve havuç çubukları', tur: 'ara', sure: 5, porsiyon: 1, etiket: ['hizli', 'ise'],
    malzemeler: [m('humus', 60, '3 yemek kaşığı'), m('havuc', 140, '2 havuç')],
    adimlar: ['Havucu çubuk doğra, humusa batırarak ye.'] },
  { id: 'kefir-badem', ad: 'Kefir ve badem', tur: 'ara', sure: 1, porsiyon: 1, etiket: ['hizli', 'ise'],
    malzemeler: [m('kefir', 200, '1 su bardağı'), m('badem', 12, '10 badem')],
    adimlar: ['Şekersiz kefiri soğuk iç; bademle tok tutar.'] },
  { id: 'cilekli-kefir', ad: 'Çilekli kefir smoothie', tur: 'ara', sure: 5, porsiyon: 1, etiket: ['hizli'],
    malzemeler: [m('kefir', 200, '1 su bardağı'), m('cilek', 100, '6–7 çilek'), m('yulaf-ezmesi', 15, '1,5 yemek kaşığı')],
    adimlar: ['Hepsini blenderdan geçir. Donuk meyveyle de olur.'] },
  { id: 'peynirli-ekmek', ad: 'Peynirli domatesli ekmek', tur: 'ara', sure: 3, porsiyon: 1, etiket: ['hizli', 'ise'],
    malzemeler: [m('tam-bugday-ekmek', 30, '1 dilim'), m('beyaz-peynir-light', 30, '1 dilim'), m('domates', 60, 'yarım domates')],
    adimlar: ['Ekmeğin üstüne peynir ve domates dilimleri koy; kekik serp.'] },
  { id: 'yumurta-salatalik', ad: 'Haşlanmış yumurta ve salatalık', tur: 'ara', sure: 10, porsiyon: 1, etiket: ['hizli', 'protein', 'ise'],
    malzemeler: [m('haslanmis-yumurta', 50, '1 yumurta'), m('salatalik', 150, '1 salatalık')],
    adimlar: ['Pazar günü 6–8 yumurta haşla, buzdolabında 5 gün dayanır.'] },
  { id: 'suzme-cevizli', ad: 'Ballı cevizli süzme yoğurt', tur: 'ara', sure: 3, porsiyon: 1, etiket: ['hizli', 'protein', 'ise'],
    malzemeler: [m('suzme-yogurt-yagsiz', 150, '1 kase'), m('ceviz', 10, '2 ceviz içi'), m('bal', 5, 'yarım tatlı kaşığı')],
    adimlar: ['Yoğurdu kaseye al, ceviz ve balı ekle.'] },
  ...KOC1_TATLI,
  ...EK_ARA,

  // ---------- Yanında ----------
  { id: 'yan-ekmek', ad: 'Tam buğday ekmeği', eski: 'Tam buğday ekmeği (1 dilim)', porAd: '1 dilim', tur: 'yan', ogun: ['kahvalti', 'ogle', 'aksam'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('tam-bugday-ekmek', 30, '1 dilim')], adimlar: [] },
  { id: 'bulgur-pilavi', ad: 'Hafif bulgur pilavı', eski: 'Bulgur pilavı (az yağlı)', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 25, porsiyon: 4, etiket: ['tencere', 'ise'],
    malzemeler: [m('bulgur-cig', 200, '1,25 su bardağı'), m('sogan', 50, 'yarım soğan'), m('domates', 120, '1 domates'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Soğanı yağda soldur, domatesi ekle.', 'Bulguru ekle, 2 su bardağı sıcak su koy; suyunu çekince 10 dakika demlendir.'] },
  { id: 'coban-salata', ad: 'Hafif çoban salata', eski: 'Çoban salata (1 tatlı kaşığı yağ)', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 10, porsiyon: 2, etiket: ['hizli'],
    malzemeler: [m('domates', 240, '2 domates'), m('salatalik', 150, '1 salatalık'), m('yesil-biber', 50, '2 sivri biber'), m('sogan', 50, 'yarım soğan'), m('maydanoz', 20, 'birkaç dal'), m('zeytinyagi', 10, '2 tatlı kaşığı'), m('limon-suyu', 10, '2 tatlı kaşığı')],
    adimlar: ['Sebzeleri küçük doğra, limon ve yağla karıştır.'] },
  { id: 'cacik', ad: 'Cacık', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 5, porsiyon: 3, etiket: ['hizli'],
    malzemeler: [m('yogurt-light', 300, '1,5 su bardağı'), m('salatalik', 200, '1 büyük salatalık'), m('sarimsak', 5, '1 diş'), m('dereotu', 10, 'birkaç dal')],
    adimlar: ['Salatalığı rendele ya da doğra, sarımsaklı yoğurtla karıştır; biraz su ve nane ekle.'] },
  { id: 'yogurt-kase', ad: 'Light yoğurt', eski: 'Yoğurt (1 kase, light)', porAd: '1 kase', tur: 'yan', ogun: ['kahvalti', 'ogle', 'aksam', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('yogurt-light', 200, '1 kase')], adimlar: [] },
  { id: 'yesil-salata', ad: 'Limonlu yeşil salata', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 5, porsiyon: 2, etiket: ['hizli'],
    malzemeler: [m('marul', 150, 'yarım marul'), m('roka', 40, '2 avuç'), m('havuc', 70, '1 havuç'), m('limon-suyu', 15, '1 yemek kaşığı'), m('zeytinyagi', 5, '1 tatlı kaşığı')],
    adimlar: ['Yeşillikleri doğra, havucu rendele; limon ve yağla tatlandır.'] },
  { id: 'semizotu', ad: 'Yoğurtlu semizotu', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 10, porsiyon: 3, etiket: ['hizli'],
    malzemeler: [m('semizotu', 300, '1 demet'), m('yogurt-light', 300, '1,5 su bardağı'), m('sarimsak', 5, '1 diş'), m('zeytinyagi', 5, '1 tatlı kaşığı')],
    adimlar: ['Semizotunu yıka, yapraklarını ayır.', 'Sarımsaklı yoğurtla karıştır, üzerine birkaç damla yağ gezdir.'] },
  { id: 'kisir', ad: 'Kısır', tur: 'yan', ogun: ['ogle', 'aksam', 'ara'], sure: 20, porsiyon: 6, etiket: ['ise', 'misafir'],
    malzemeler: [m('bulgur-cig', 160, '1 su bardağı ince bulgur'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('biber-salcasi', 15, '1 yemek kaşığı'), m('sogan', 50, '3 yeşil soğan'), m('maydanoz', 60, '1 demet'), m('domates', 120, '1 domates'), m('salatalik', 150, '1 salatalık'), m('nar-eksisi', 14, '2 tatlı kaşığı'), m('zeytinyagi', 13.5, '1 yemek kaşığı'), m('limon-suyu', 15, '1 yemek kaşığı')],
    adimlar: ['Bulguru 1 su bardağı kaynar suyla ıslatıp 15 dakika beklet.', 'Salçaları ekleyip yoğur.', 'İnce doğranmış yeşillik ve sebzeleri, nar ekşisi, limon ve yağı ekle.'] },
  { id: 'yan-elma', ad: 'Elma', eski: 'Elma (1 adet)', porAd: '1 adet', tur: 'yan', ogun: ['kahvalti', 'ogle', 'aksam', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('elma', 180, '1 elma')], adimlar: [] },
  { id: 'yan-mandalina', ad: 'Mandalina', eski: 'Mandalina (1 adet)', porAd: '1 adet', tur: 'yan', ogun: ['kahvalti', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('mandalina', 80, '1 mandalina')], adimlar: [] },
  { id: 'yan-sogus', ad: 'Domates ve salatalık', tur: 'yan', ogun: ['kahvalti', 'ara'], sure: 2, porsiyon: 1, etiket: [], malzemeler: [m('domates', 120, '1 domates'), m('salatalik', 150, '1 salatalık')], adimlar: [] },
  { id: 'yan-zeytin', ad: 'Yeşil zeytin', eski: 'Yeşil zeytin (5 adet)', porAd: '5 adet', tur: 'yan', ogun: ['kahvalti'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('yesil-zeytin', 20, '5 zeytin')], adimlar: [] },
  { id: 'yan-yumurta', ad: 'Haşlanmış yumurta', eski: 'Haşlanmış yumurta (1 adet)', porAd: '1 adet', tur: 'yan', ogun: ['kahvalti', 'ara'], sure: 10, porsiyon: 1, etiket: [], malzemeler: [m('haslanmis-yumurta', 50, '1 yumurta')], adimlar: [] },
  { id: 'yan-peynir', ad: 'Light beyaz peynir', eski: 'Beyaz peynir (light, 1 dilim)', porAd: '1 dilim', tur: 'yan', ogun: ['kahvalti'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('beyaz-peynir-light', 30, '1 dilim')], adimlar: [] },
  { id: 'yan-ayran', ad: 'Ayran', eski: 'Ayran (1 bardak)', porAd: '1 bardak', tur: 'yan', ogun: ['ogle', 'aksam', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('ayran', 200, '1 su bardağı')], adimlar: [] },
  { id: 'yan-pirinc', ad: 'Haşlanmış pirinç', eski: 'Sade pirinç (az tuzlu haşlama)', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 20, porsiyon: 1, etiket: [], malzemeler: [m('pirinc-haslanmis', 150, '1 porsiyon')], adimlar: [] },
  { id: 'yan-patates', ad: 'Haşlanmış patates', eski: 'Haşlanmış patates (1 adet)', porAd: '1 adet', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 25, porsiyon: 1, etiket: [], malzemeler: [m('patates-haslanmis', 150, '1 orta boy')], adimlar: [] },
  { id: 'yan-muz', ad: 'Muz', eski: 'Muz (1 adet)', porAd: '1 adet', tur: 'yan', ogun: ['kahvalti', 'ogle', 'aksam', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('muz', 120, '1 muz')], adimlar: [] },
  { id: 'yan-sut', ad: 'Yarım yağlı süt', eski: 'Süt (1 bardak, yarım yağlı)', porAd: '1 bardak', tur: 'yan', ogun: ['kahvalti', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('sut-yarim-yagli', 200, '1 su bardağı')], adimlar: [] },
  { id: 'yan-ceviz', ad: 'Ceviz', eski: 'Ceviz (3 adet)', porAd: '3 adet', tur: 'yan', ogun: ['kahvalti', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('ceviz', 15, '3 ceviz içi')], adimlar: [] },
  { id: 'yan-kayisi', ad: 'Kuru kayısı', eski: 'Kuru kayısı (4 adet)', porAd: '4 adet', tur: 'yan', ogun: ['kahvalti', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('kuru-kayisi', 32, '4 adet')], adimlar: [] },
  { id: 'yan-badem', ad: 'Badem', eski: 'Badem (10 adet)', porAd: '10 adet', tur: 'yan', ogun: ['ara', 'kahvalti'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('badem', 12, '10 badem')], adimlar: [] },
  ...EK_YAN,
];

// Tencereye giren tuz (gram, tarifin tamamı için). Ölçü: 1 çay kaşığı ≈ 3 g, 1 tatlı kaşığı ≈ 5 g.
// Hafif sürüm: ana yemekte porsiyon başına ~0,75–1 g (4 porsiyonluk tencerede ~1 çay kaşığı); kahvaltı ve salatada tutam.
export const VARSAYILAN_TUZ = TUZ_CK / 2; // çay kaşığının yarısı ≈ 1,5 g
// Hazır besinlerin (ekmek, peynir, zeytin, ton balığı, humus, leblebi) kendi tuzu zaten veritabanı değerlerinde.
export const TARIF_TUZ = {
  menemen: 1, 'sebzeli-omlet': 0.5, 'ispanakli-yumurta': 0.5, 'firin-mucver': 2, 'yumurtali-durum': 0.5,
  'mercimek-corbasi': 5, 'firin-karniyarik': 3, 'taze-fasulye': 3, 'tavuk-sote': 3, 'mercimek-koftesi': 5, 'firin-kofte': 3,
  'tavuklu-bulgur': 3, 'ton-salata': 0.5, 'firin-tavuk': 3, 'nohut-yemegi': 4, 'kuru-fasulye': 4, 'yesil-mercimek': 4,
  'tavuk-salata': 0.75, 'firin-somon': 1.5, 'levrek-bugulama': 1.5, 'kiymali-ispanak': 3, 'zeytinyagli-pirasa': 3,
  'karnabahar-nohut': 2, 'tavuk-sis': 3, 'etli-turlu': 4, 'tavuklu-sebze-corbasi': 4, 'ton-makarna': 2, 'yayla-corbasi': 4,
  'barbunya-pilaki': 4, 'bulgur-pilavi': 3, 'coban-salata': 1, cacik: 1.5, 'yesil-salata': 0.5, semizotu: 1.5, kisir: 4,
  // Koç paketi 1 (KOC_PAKETI §1): belgedeki değerler eklenen tuzu içermez; varsayılan çay kaşığının yarısı (tarifin tamamına).
  // Tatlılara (sütlaç, kabak tatlısı, fırın elma) tuz eklenmez.
  ...Object.fromEntries([...KOC1_KAHVALTI, ...KOC1_ANA].map((t) => [t.id, VARSAYILAN_TUZ])),
  ...Object.fromEntries([...EK_KAHVALTI, ...EK_ANA, ...EK_ARA, ...EK_YAN].filter((t) => t.tuz).map((t) => [t.id, t.tuz])),
};
export function tuzOlcusu(g) {
  if (g <= 1) return 'bir tutam';
  const ck = Math.round((g / 3) * 4) / 4;
  return `${ck.toString().replace('.', ',')} çay kaşığı`;
}

const EK_ID = new Set([...EK_KAHVALTI, ...EK_ANA, ...EK_ARA, ...EK_YAN].map((t) => t.id));

// Hesaplanmış değerler (ilk erişimde bir kez).
let _tarifler = null;
export function tarifler() {
  if (_tarifler) return _tarifler;
  _tarifler = HAM.map((t0) => {
    const tuz = TARIF_TUZ[t0.id];
    const t = tuz ? { ...t0, malzemeler: [...t0.malzemeler, m('tuz', tuz, tuzOlcusu(tuz))] } : t0;
    const h = tarifHesapla({ malzemeler: t.malzemeler, porsiyon: t.porsiyon });
    // "Hızlı" etiketi süreden türetilir (≤20 dk), elle yazılmaz.
    const d = h.porsiyonDeger;
    const icerik = icerikBul(t.malzemeler);
    const yemek = t.adimlar.length > 0;
    const proteinli = (d.p * 4) / Math.max(1, d.k) >= PROTEIN_ESIK.oran && d.p >= PROTEIN_ESIK[t.tur];
    const turetilen = yemek ? [...(EK_ID.has(t.id) && proteinli ? ['protein'] : []), ...(butceDostu(t) ? ['butce'] : []), ...(d.l >= 3 && (d.l * 100) / Math.max(1, d.k) >= LIF_ESIK ? ['lif'] : []),
      ...(icerik.vejetaryen ? ['vejetaryen'] : []), ...(icerik.vegan ? ['vegan'] : [])] : [];
    const etiket = [...(t.sure > 0 && t.sure <= 20 && yemek ? ['hizli'] : []), ...t.etiket.filter((e) => e !== 'hizli'), ...turetilen];
    // Klasik sürüm aynı besin verisinden hesaplanır (karşılaştırma yalnız kaloriyle yapılır; tuz kaloriyi değiştirmez).
    const hafif = t.hafif && { ...t.hafif, klasikDeger: t.hafif.klasik ? tarifHesapla(t.hafif.klasik).porsiyonDeger : null };
    return { ...t, ...(hafif ? { hafif } : {}), etiket, icerik, ogun: t.ogun || TUR_OGUN[t.tur], deger: h.porsiyonDeger, porsiyonG: h.porsiyonG };
  });
  return _tarifler;
}

// Tarif kartının tek satırı: "Dükkândakinden 205 kcal az: tavuk yağsız marine edildi".
// Fark 20 kcal'den azsa ya da tarif daha kalorili ise dürüstçe söyler: "Dükkândakinden hafif değil: 20 kcal fazla".
export const HAFIF_ESIK = 20;
export function hafifSatiri(t) {
  const h = t?.hafif;
  if (!h) return null;
  if (!h.klasikDeger) return { hafif: true, baslik: 'Neden hafif', metin: h.neden, fark: null };
  const fark = h.klasikDeger.k - t.deger.k;
  // Sayı ile "kcal" arasında bölünmez boşluk: dar ekranda "20 / kcal fazla" diye kırılmasın.
  const kc = (n) => `${n} kcal`;
  const kiyas = `Karşılaştırma: ${h.klasik.ad}, ${kc(h.klasikDeger.k)}; bu tarif ${kc(t.deger.k)}.`;
  if (fark >= HAFIF_ESIK) return { hafif: true, baslik: `${h.kiyas} ${kc(fark)} az: ${h.kisa}`, metin: h.neden, kiyas, varsayim: h.varsayim || '', fark };
  const baslik = Math.abs(fark) <= 5 ? `${h.kiyas} hafif değil: kalorisi aynı`
    : fark < 0 ? `${h.kiyas} hafif değil: ${kc(-fark)} fazla` : `${h.kiyas} yalnız ${kc(fark)} az`;
  return { hafif: false, baslik, metin: h.neden, kiyas, varsayim: h.varsayim || '', fark };
}
let _by = null;
// Sanal tarif "b:<besin>:<porsiyon gramı>": hazır menüdeki tarifsiz ya da klasik tarifli yemek de haftalık menüye ve
// alışveriş listesine girebilsin. Tarif listesinde ve otomatik doldurmada yer almaz.
const sanal = new Map();
function sanalTarif(id) {
  if (sanal.has(id)) return sanal.get(id);
  const [, fid, gr] = /^b:([^:]+):([\d.]+)$/.exec(id) || [];
  const b = besinBy.get(fid), g = Number(gr);
  let t = null;
  if (b && g > 0) {
    const malzemeler = [{ fid, g, o: '' }];
    t = { id, besin: fid, ad: b.ad, tur: 'yan', sure: 0, porsiyon: 1, etiket: [], malzemeler, adimlar: [], ogun: [...PLAN_OGUNLER], icerik: icerikBul(malzemeler), porsiyonG: g,
      porAd: b.por?.find(([, x]) => Math.abs(x - g) < 0.01)?.[0] || `${g} g`, deger: tarifHesapla({ malzemeler, porsiyon: 1 }).porsiyonDeger };
  }
  sanal.set(id, t);
  return t;
}
export const tarifBul = (id) => (String(id).startsWith('b:') ? sanalTarif(id) : (_by ||= new Map(tarifler().map((t) => [t.id, t]))).get(id) || null);
export const anaTarifler = () => tarifler().filter((t) => t.tur !== 'yan' || t.adimlar.length);

// Bir tarifin m porsiyonu → öğün kalemi (Öğünler'e eklenecek satır).
// az: tuz çarpanı (hazır menüden gelen "az tuzlu" yemek; js/menuler.js azTuzCarpani)
export const azTuzluAd = (ad) => (/\)$/.test(ad) ? ad.replace(/\)$/, ', az tuzlu)') : `${ad} (az tuzlu)`);
export function tarifKalemi(id, mik = 1, az = 1) {
  const t = tarifBul(id);
  const d = t.deger;
  const y = (x) => Math.round(x * mik * 10) / 10;
  return { ...(t.besin ? { fid: t.besin } : { fid: null, tarifK: t.id }), ad: az < 1 ? azTuzluAd(t.ad) : t.ad, g: Math.round(t.porsiyonG * mik), por: t.porAd || '1 porsiyon', mik, k: Math.round(d.k * mik), p: y(d.p), c: y(d.c), f: y(d.f), l: y(d.l), s: Math.round(d.s * mik * az) };
}

// ---------- Haftalık menü ----------
export const PLAN_OGUNLER = ['kahvalti', 'ogle', 'aksam', 'ara'];
const DAGILIM = { kahvalti: 25, ogle: 30, aksam: 30, ara: 15 };
export const TOLERANS = 0.05;

// Pazartesi
export function haftaBasi(a) {
  const g = tarihten(a).getDay();
  return gunEkle(a, -((g + 6) % 7));
}
export const planGunleri = (bas) => Array.from({ length: 7 }, (_, i) => gunEkle(bas, i));

// Basit tekrarlanabilir rastgele (aynı hafta + tohum → aynı plan)
function rastgele(tohum) {
  let x = 2166136261;
  for (const c of String(tohum)) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
  return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000; };
}
function karistir(dizi, r) {
  const a = [...dizi];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export const slotKcal = (slot = []) => slot.reduce((a, x) => a + (tarifBul(x.t)?.deger.k || 0) * x.m, 0);
export const gunKcal = (g = {}) => PLAN_OGUNLER.reduce((a, o) => a + slotKcal(g[o]), 0);

// Sodyum sınırı: günlük hedefin (2.000 mg; tansiyonda 1.500) en fazla %125'i.
export const SODYUM_PAY = 1.25;
export const sodyumSiniri = (hedefNa = 2000) => Math.round(hedefNa * SODYUM_PAY);
export const slotNa = (slot = []) => slot.reduce((a, x) => a + (tarifBul(x.t)?.deger.s || 0) * x.m * (x.az || 1), 0);
export const gunNa = (g = {}) => PLAN_OGUNLER.reduce((a, o) => a + slotNa(g[o]), 0);

// Bir günü kaloride ±%5'e, sodyumda sınırın altına getir: önce ana tarifin porsiyonu, sonra yanlar.
// Yan seçerken düşük tuzlu olan tercih edilir; hiçbir ekleme günü sodyum sınırının üstüne çıkaramaz.
function gunuDoldur(anaSec, hedef, kullanim = {}, naSinir = Infinity, uygun = () => true, taban = 0) {
  const ceza = (id) => (kullanim[id] || 0) * 45; // hafta içinde aynı yanı tekrar etmemeye çalış
  const tuzCeza = (y) => y.deger.s * 0.15; // ~150 mg sodyum ≈ 22 kcal'lik tercih farkı
  const g = {};
  const yanlar = tarifler().filter((t) => t.tur === 'yan' && uygun(t)).sort((a, b) => b.deger.k - a.deger.k);
  for (const o of PLAN_OGUNLER) {
    const butce = (hedef * DAGILIM[o]) / 100;
    const t = anaSec[o];
    const adaylar = [0.5, 1, 1.5, 2];
    let mik = adaylar.reduce((en, x) => (Math.abs(t.deger.k * x - butce * 0.75) < Math.abs(t.deger.k * en - butce * 0.75) ? x : en), 1);
    while (mik > 0.5 && t.deger.k * mik > butce * 1.05) mik -= 0.5;
    g[o] = [{ t: t.id, m: mik }];
  }
  for (const o of PLAN_OGUNLER) {
    const butce = (hedef * DAGILIM[o]) / 100;
    let kalan = butce - slotKcal(g[o]);
    for (let n = 0; n < 3; n++) {
      const y = yanlar.filter((x) => x.ogun.includes(o) && x.deger.k <= kalan + butce * 0.03 && !g[o].some((s) => s.t === x.id) && gunNa(g) + x.deger.s <= naSinir)
        .sort((a, b) => (b.deger.k - ceza(b.id) - tuzCeza(b)) - (a.deger.k - ceza(a.id) - tuzCeza(a)))[0];
      if (!y) break;
      g[o].push({ t: y.id, m: 1 });
      kullanim[y.id] = (kullanim[y.id] || 0) + 1;
      kalan -= y.deger.k;
    }
  }
  // Gün toplamını ince ayarla
  for (let i = 0; i < 40; i++) {
    const fark = hedef - gunKcal(g);
    const na = gunNa(g);
    const altta = gunKcal(g) < taban; // güvenli alt sınırın altında kalan gün, hedefe yakın olsa da bir adım büyür
    if (Math.abs(fark) <= hedef * (TOLERANS - 0.01) && na <= naSinir && !altta) break;
    if (na > naSinir) {
      // Tuz fazla: kalori başına en tuzlu adımı geri al (yan ya da yarım ana porsiyon); kalori sonra az tuzlu yanlarla tamamlanır.
      let en = null;
      for (const o of PLAN_OGUNLER) g[o].forEach((s, idx) => {
        const t = tarifBul(s.t);
        if (idx === 0 && s.m <= 0.5) return;
        const adimNa = idx === 0 ? t.deger.s * 0.5 : t.deger.s;
        const adimK = idx === 0 ? t.deger.k * 0.5 : t.deger.k;
        const oran = adimNa / Math.max(20, adimK);
        if (!en || oran > en.oran) en = { o, idx, oran };
      });
      if (!en) break;
      const s = g[en.o][en.idx];
      if (en.idx === 0) s.m -= 0.5; else if (s.m > 1) s.m -= 1; else g[en.o].splice(en.idx, 1);
      continue;
    }
    if (fark > 0) {
      // Ekle: farka en iyi uyan, sodyum sınırını aşmayan yan (ya da var olan yanın bir porsiyon fazlası)
      let en = null;
      for (const o of PLAN_OGUNLER) for (const y of yanlar) {
        if (!y.ogun.includes(o) || na + y.deger.s > naSinir) continue;
        const var_ = g[o].find((s) => s.t === y.id);
        if (var_ ? var_.m >= 2 : g[o].length >= 5) continue;
        const kalan = Math.abs(fark - y.deger.k);
        const tasma = Math.max(0, slotKcal(g[o]) + y.deger.k - (hedef * DAGILIM[o]) / 100 * 1.15); // öğün bütçesini aşırı doldurma
        const puan = kalan + ceza(y.id) + tuzCeza(y) + tasma * 0.6;
        if (!en || puan < en.puan) en = { o, y, kalan, puan };
      }
      const anaArt = PLAN_OGUNLER.map((o) => ({ o, s: g[o][0] })).filter((x) => x.s.m < 2 && na + tarifBul(x.s.t).deger.s * 0.5 <= naSinir)
        .map((x) => ({ ...x, kalan: Math.abs(fark - tarifBul(x.s.t).deger.k * 0.5) })).sort((a, b) => a.kalan - b.kalan)[0];
      if (anaArt && (!en || anaArt.kalan < en.kalan)) { anaArt.s.m += 0.5; continue; }
      if (!en || (en.kalan >= Math.abs(fark) && !(altta && en.kalan <= hedef * TOLERANS))) break;
      kullanim[en.y.id] = (kullanim[en.y.id] || 0) + 1;
      const var_ = g[en.o].find((s) => s.t === en.y.id);
      if (var_) var_.m += 1; else g[en.o].push({ t: en.y.id, m: 1 });
    } else {
      // Çıkar: farka en iyi uyan yanı (ya da ana porsiyonun yarımını) kaldır
      let en = null;
      for (const o of PLAN_OGUNLER) g[o].forEach((s, idx) => {
        const k = tarifBul(s.t).deger.k;
        const adim = idx === 0 ? (s.m > 0.5 ? k * 0.5 : 0) : k;
        if (!adim) return;
        const kalan = Math.abs(fark + adim);
        if (!en || kalan < en.kalan) en = { o, idx, kalan };
      });
      if (!en || en.kalan >= Math.abs(fark)) break;
      const s = g[en.o][en.idx];
      if (en.idx === 0) s.m -= 0.5;
      else if (s.m > 1) s.m -= 1;
      else g[en.o].splice(en.idx, 1);
    }
  }
  return g;
}
const gunUygun = (g, hedef, naSinir, taban = 0) => Math.abs(gunKcal(g) - hedef) <= hedef * TOLERANS && gunNa(g) <= naSinir && gunKcal(g) >= taban;

// 7 günü doldur: ana tarifler hafta içinde tekrar etmez (yeterli tarif varken).
// Bir gün sığmazsa (ör. tuzlu kahvaltı + iki tuzlu ana yemek) başka kahvaltı/ara öğün eşleşmeleri denenir.
// taban: güvenli günlük alt sınır (E 1500, K 1200; js/calc.js), hiçbir gün altında kalmaz.
// tercih: beslenme tercihi (js/alerjen.js); uymayan tarif hiç kullanılmaz. Yeterli tarif yoksa null döner (kısıt gevşetilmez).
export function otomatikDoldur(bas, hedef, tohum = 0, naSinir = sodyumSiniri(), tercih = null, taban = 0) {
  taban = Math.min(taban, hedef);
  const uygun = !tercih || tercihBos(tercih) ? () => true : (t) => tercihUyar(t.icerik, tercih);
  const r = rastgele(bas + ':' + tohum);
  const tur = (x) => karistir(tarifler().filter((t) => t.tur === x && uygun(t)), r);
  const kah = tur('kahvalti'), ana = tur('ana'), ara = tur('ara');
  if (!kah.length || ana.length < 4 || !ara.length) return null;
  const gunler = {};
  const kullanim = {};
  // Ana yemek havuzu: sırayla ikişer alınır; hafta içinde tekrar etmez. Sıradaki çift günü sığdıramazsa
  // (ör. tansiyonda iki tuzlu ana yemek: lavaş lahmacun + tavuk dürüm) havuzdaki başka bir çift denenir.
  let havuz = [...ana];
  const CIFT_SINIRI = 10;
  planGunleri(bas).forEach((a, i) => {
    if (havuz.length < 2) havuz = ana.filter((t) => !havuz.includes(t)).concat(havuz);
    const ciftler = [];
    for (let y = 1; y < havuz.length && ciftler.length < CIFT_SINIRI; y++) for (let x = 0; x < y && ciftler.length < CIFT_SINIRI; x++) ciftler.push([x, y]);
    let en = null;
    for (const [x, y] of ciftler) {
      for (let d = 0; d < kah.length * 2; d++) {
        const k = { ...kullanim };
        const sec = { kahvalti: kah[(i + d) % kah.length], ogle: havuz[x], aksam: havuz[y], ara: ara[(i + Math.floor(d / 2)) % ara.length] };
        const g = gunuDoldur(sec, hedef, k, naSinir, uygun, taban);
        if (gunUygun(g, hedef, naSinir, taban)) { en = { g, k, x, y, uygun: true }; break; }
        const puan = Math.abs(gunKcal(g) - hedef) / hedef + Math.max(0, gunNa(g) - naSinir) / naSinir + (gunKcal(g) < taban ? 1 : 0);
        if (!en || puan < en.puan) en = { g, k, x, y, puan };
      }
      if (en?.uygun) break;
    }
    Object.assign(kullanim, en.k);
    havuz = havuz.filter((_, j) => j !== en.x && j !== en.y);
    gunler[a] = en.g;
  });
  return gunler;
}

// ---------- Alışveriş listesi ----------
export const REYONLAR = [
  { id: 'manav', ad: 'Manav' },
  { id: 'kasap', ad: 'Kasap, tavukçu, balıkçı' },
  { id: 'sarkuteri', ad: 'Şarküteri' },
  { id: 'sut', ad: 'Süt ürünleri ve yumurta' },
  { id: 'kuru', ad: 'Bakliyat, kuru gıda, konserve' },
  { id: 'diger', ad: 'Fırın, yağ, sos ve diğer' },
];
const REYON_OZEL = {
  'haslanmis-yumurta': 'sut', 'ton-baligi-suda': 'kuru', 'humus': 'sarkuteri', 'leblebi': 'kuru', 'badem': 'kuru', 'ceviz': 'kuru',
  'tam-bugday-ekmek': 'diger', 'lavas': 'diger', 'bal': 'diger', 'yulaf-ezmesi': 'kuru', 'nohut-haslanmis': 'kuru', 'misir-haslanmis': 'kuru',
  'somon-izgara': 'kasap', 'levrek-izgara': 'kasap', 'nohut-unu': 'kuru', 'patates-haslanmis': 'manav', 'simit': 'diger', 'yulaf-ekmek': 'diger', 'cavdar-ekmek': 'diger', 'kepekli-ekmek': 'diger',
  'siyah-zeytin': 'sarkuteri', 'yesil-zeytin': 'sarkuteri', 'tursu': 'sarkuteri', 'chia-tohumu': 'kuru', 'tahin': 'diger', 'pekmez': 'diger',
};
const REYON_KAT = { 'Sebze': 'manav', 'Meyve': 'manav', 'Et, Tavuk & Balık': 'kasap', 'Kahvaltılık': 'sarkuteri', 'Süt Ürünleri': 'sut', 'Baklagil': 'kuru', 'Ekmek & Tahıl': 'kuru', 'Kuruyemiş & Atıştırmalık': 'kuru', 'Paketli Atıştırmalık': 'kuru', 'Yağ, Sos & Ek': 'diger' };
const besinBy = new Map(FOODS.map((f) => [f.id, f]));
export const besinAdi = (fid) => besinBy.get(fid)?.ad || fid;
export const malzemeAdi = (fid) => ALIS_AD[fid] || besinAdi(fid);
export const reyon = (fid) => REYON_OZEL[fid] || REYON_KAT[besinBy.get(fid)?.kat] || 'diger';
// Alışverişte adetle alınanlar (gram → adet)
const ADETLI = ['haslanmis-yumurta', 'domates', 'salatalik', 'sogan', 'yesil-biber', 'kirmizi-biber', 'patlican-cig', 'kabak', 'havuc', 'patates-cig', 'pirasa-cig', 'elma', 'mandalina', 'muz', 'portakal', 'armut', 'enginar-cig', 'avokado'];
const YAGLI = ['zeytinyagi', 'ayicek-yagi', 'tereyagi'];
const ALIS_AD = { 'haslanmis-yumurta': 'Yumurta' };
const ALINMAZ = new Set(['cay-sekersiz', 'su']);
const DEMETLI = ['maydanoz', 'dereotu', 'semizotu'];

// Seçilen günlerdeki tüm slotlardan malzeme toplamı: { fid: gram }
// klasik: { besinId: { malzemeler, pismisG } } (js/yemekTarifleri.js; tembel yüklenir): sanal tarifte pişmiş yemek yerine
// malzemeleri yazılır. Tarifi olmayan ızgara ve haşlama çiğ hâliyle alınır (pişme kaybı: USDA Cooking Yields, 2014).
const CIG_HAL = { 'tavuk-gogsu-izgara': ['tavuk-gogsu-cig', 0.75], 'tavuk-gogsu-haslama': ['tavuk-gogsu-cig', 0.75], 'patates-haslanmis': ['patates-cig', 0.95], 'somon-izgara': ['somon-cig', 0.8], 'hamsi-izgara': ['hamsi-cig', 0.8] };
export function malzemeToplami(gunler, tarihler = Object.keys(gunler), klasik = null) {
  const top = {};
  const ekle = (fid, g) => { if (fid !== 'tuz') top[fid] = (top[fid] || 0) + g; };
  for (const a of tarihler) for (const o of PLAN_OGUNLER) for (const s of gunler[a]?.[o] || []) {
    const t = tarifBul(s.t);
    if (!t) continue;
    const kl = t.besin && klasik?.[t.besin];
    if (kl) { for (const x of kl.malzemeler) ekle(x.fid, (x.g * t.porsiyonG * s.m) / kl.pismisG); continue; }
    const cig = t.besin && CIG_HAL[t.besin];
    if (cig) { ekle(cig[0], (t.porsiyonG * s.m) / cig[1]); continue; }
    for (const x of t.malzemeler) ekle(x.fid, (x.g * s.m) / t.porsiyon);
  }
  return top;
}

export function miktarYaz(fid, g) {
  const b = besinBy.get(fid);
  if (YAGLI.includes(fid)) { const yk = g / ykGram(fid); return yk < 1 ? `${Math.max(1, Math.round(g / 5))} tatlı kaşığı` : `${Math.ceil(yk * 2) / 2} yemek kaşığı`.replace('.5', ',5'); }
  if (DEMETLI.includes(fid)) { const d = b.por[0][1]; return `${Math.max(1, Math.ceil(g / d - 0.15))} demet`; }
  if (ADETLI.includes(fid)) {
    const adet = b.por.find(([ad]) => /adet/.test(ad))?.[1] || b.por[0][1];
    const n = Math.max(1, Math.ceil(g / adet - 0.15));
    return `${n} adet (~${g >= 1000 ? (Math.round(g / 100) / 10).toString().replace('.', ',') + ' kg' : Math.round(g / 10) * 10 + ' g'})`;
  }
  const y = g >= 200 ? Math.ceil(g / 50) * 50 : Math.ceil(g / 10) * 10;
  return y >= 1000 ? `${(y / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} kg` : `${y} g`;
}

export function alisverisListesi(gunler, tarihler, klasik = null) {
  const top = malzemeToplami(gunler, tarihler, klasik);
  // Parantezsiz adı aynı olan iki ürün ("Yoğurt": tam yağlı ve yarım yağlı) parantezli adla ayrılır
  const kisa = (fid) => ALIS_AD[fid] || (besinBy.get(fid)?.ad || fid).replace(/ \(.*\)$/, '');
  const sayac = {};
  for (const fid of Object.keys(top)) sayac[kisa(fid)] = (sayac[kisa(fid)] || 0) + 1;
  return REYONLAR.map((r) => ({
    ...r,
    kalemler: Object.entries(top).filter(([fid, g]) => reyon(fid) === r.id && g > 0 && !ALINMAZ.has(fid))
      .map(([fid, g]) => ({ fid, ad: sayac[kisa(fid)] > 1 ? besinAdi(fid) : kisa(fid), g, metin: miktarYaz(fid, g) }))
      .sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
  })).filter((r) => r.kalemler.length);
}

export function alisverisMetni(liste, isaretli = {}) {
  return ['Kiloa, alışveriş listesi', ...liste.flatMap((r) => [`\n${r.ad}`, ...r.kalemler.filter((k) => !isaretli[k.fid]).map((k) => `• ${k.ad}: ${k.metin}`)])].join('\n');
}
