// Hafif Türk tarifleri kütüphanesi, haftalık menü planlayıcı ve alışveriş listesi.
// Besin değerleri elle yazılmaz: her tarif, tarif hesaplayıcıdan (tarif.js → tarifHesapla) malzemelerinden hesaplanır.
// Yağ miktarları "hafif" sürümlerdir: tencereye giren yağ ölçülüdür (ör. menemen 1 tatlı kaşığı, taze fasulye 2 yemek kaşığı).
import { FOODS } from './foods.js';
import { tarifHesapla, ykGram } from './tarif.js';
import { gunEkle, tarihten } from './store.js';

// Malzeme: [besin id, gram, ev ölçüsü (gösterim)]
const m = (f, g, o = '') => ({ fid: f, g, o });

export const ETIKETLER = [
  { id: 'hizli', ad: 'Hızlı (≤20 dk)' },
  { id: 'protein', ad: 'Yüksek protein' },
  { id: 'tencere', ad: 'Tek tencere' },
  { id: 'ise', ad: 'İşe götürülebilir' },
  { id: 'misafir', ad: 'Misafir' },
];
export const TURLER = [
  { id: 'kahvalti', ad: 'Kahvaltı' },
  { id: 'ana', ad: 'Ana yemek' },
  { id: 'ara', ad: 'Ara öğün' },
  { id: 'yan', ad: 'Yanında' },
];
// Hangi tür hangi öğüne konabilir
const TUR_OGUN = { kahvalti: ['kahvalti'], ana: ['ogle', 'aksam'], ara: ['ara'] };

const HAM = [
  // ---------- Kahvaltı ----------
  { id: 'menemen', ad: 'Menemen (1 tatlı kaşığı yağ)', tur: 'kahvalti', sure: 15, porsiyon: 2, etiket: ['hizli'],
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
  { id: 'klasik-hafif', ad: 'Klasik kahvaltı (hafif)', tur: 'kahvalti', sure: 12, porsiyon: 1, etiket: ['hizli'],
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

  // ---------- Ana yemek ----------
  { id: 'mercimek-corbasi', ad: 'Mercimek çorbası (az yağlı)', tur: 'ana', sure: 35, porsiyon: 6, etiket: ['tencere', 'ise'],
    malzemeler: [m('kirmizi-mercimek-cig', 250, '1,5 su bardağı'), m('sogan', 110, '1 soğan'), m('havuc', 70, '1 havuç'), m('patates-cig', 150, '1 patates'), m('domates-salcasi', 10, '1 tatlı kaşığı'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Soğanı yağda soldur, salçayı ekle.', 'Yıkanmış mercimek, doğranmış havuç ve patatesi ekle; 1,5 litre sıcak su koy.', '25 dakika pişir, blenderdan geçir. Limonla servis et.'] },
  { id: 'firin-karniyarik', ad: 'Fırında karnıyarık', tur: 'ana', sure: 60, porsiyon: 4, etiket: ['misafir'],
    malzemeler: [m('patlican-cig', 1000, '4 patlıcan'), m('dana-kiyma-cig', 250, '250 g'), m('sogan', 110, '1 soğan'), m('domates', 240, '2 domates'), m('yesil-biber', 100, '4 sivri biber'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Patlıcanları alacalı soy, fırça ile az yağla; kızartmak yerine 200 °C fırında 20 dakika közle.', 'Kıymayı soğanla kavur, domates ve salçayı ekleyip pişir.', 'Patlıcanları yar, harcı doldur, üzerine biber ve domates koy; az suyla 20 dakika daha pişir.'],
    not: 'Kızartma yerine fırın: aynı lezzette porsiyon başına yaklaşık 150 kcal daha az.' },
  { id: 'taze-fasulye', ad: 'Zeytinyağlı taze fasulye (2 yk yağ)', tur: 'ana', sure: 45, porsiyon: 4, etiket: ['ise', 'misafir'],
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
    adimlar: ['Derisi alınmış butları baharat, yoğurt ya da salçayla marine et.', 'İri doğranmış sebzeleri yağla tepsiye yay, butları üstüne koy.', '200 °C fırında 45 dakika pişir.'] },
  { id: 'nohut-yemegi', ad: 'Nohut yemeği (etsiz)', tur: 'ana', sure: 40, porsiyon: 5, etiket: ['tencere', 'ise'],
    malzemeler: [m('nohut-cig', 300, '1,5 su bardağı (akşamdan ıslatılmış)'), m('sogan', 110, '1 soğan'), m('domates-salcasi', 20, '1 yemek kaşığı'), m('domates', 240, '2 domates'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Islatılmış nohudu düdüklüde 20 dakika haşla (pazar hazırlığında yapılabilir).', 'Soğanı yağda soldur, salça ve domatesi ekle.', 'Nohudu ve haşlama suyunu ekleyip 15 dakika pişir.'] },
  { id: 'kuru-fasulye', ad: 'Kuru fasulye (az yağlı)', tur: 'ana', sure: 50, porsiyon: 5, etiket: ['tencere'],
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
  { id: 'kiymali-ispanak', ad: 'Kıymalı ıspanak (az yağlı)', tur: 'ana', sure: 30, porsiyon: 4, etiket: ['tencere'],
    malzemeler: [m('ispanak-cig', 1000, '1 kg'), m('dana-kiyma-cig', 200, '200 g'), m('sogan', 110, '1 soğan'), m('pirinc-cig', 30, '2 yemek kaşığı'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Kıymayı soğanla yağda kavur, salçayı ekle.', 'Doğranmış ıspanağı ve pirinci ekle, yarım su bardağı su koy.', '15 dakika pişir. Yanına yoğurt.'] },
  { id: 'zeytinyagli-pirasa', ad: 'Zeytinyağlı pırasa', tur: 'ana', sure: 40, porsiyon: 4, etiket: ['ise'],
    malzemeler: [m('pirasa-cig', 800, '4 pırasa'), m('havuc', 140, '2 havuç'), m('pirinc-cig', 40, '3 yemek kaşığı'), m('zeytinyagi', 27, '2 yemek kaşığı'), m('limon-suyu', 15, '1 yemek kaşığı')],
    adimlar: ['Pırasa ve havucu yağda 5 dakika çevir.', 'Pirinci ve 1 su bardağı sıcak su ekle, kısık ateşte 30 dakika pişir.', 'Limonu ekle, soğuk servis et.'] },
  { id: 'karnabahar-nohut', ad: 'Fırında karnabahar ve nohut', tur: 'ana', sure: 35, porsiyon: 3, etiket: ['ise'],
    malzemeler: [m('karnabahar', 600, '1 karnabahar'), m('nohut-haslanmis', 240, '1,5 su bardağı'), m('zeytinyagi', 13.5, '1 yemek kaşığı'), m('yogurt-light', 150, '1 küçük kase (sos)'), m('sarimsak', 5, '1 diş')],
    adimlar: ['Karnabahar çiçeklerini ve nohudu yağ, kimyon ve pul biberle harmanla.', '220 °C fırında 25 dakika kızarana kadar pişir.', 'Sarımsaklı yoğurtla servis et.'] },
  { id: 'tavuk-sis', ad: 'Yoğurtlu tavuk şiş (fırın)', tur: 'ana', sure: 35, porsiyon: 4, etiket: ['protein', 'misafir'],
    malzemeler: [m('tavuk-gogsu-cig', 700, '2 büyük göğüs'), m('yogurt-light', 150, '1 kase'), m('kirmizi-biber', 240, '2 kapya'), m('sogan', 110, '1 soğan'), m('domates-salcasi', 10, '1 tatlı kaşığı'), m('zeytinyagi', 10, '2 tatlı kaşığı')],
    adimlar: ['Kuşbaşı tavuğu yoğurt, salça, yağ ve baharatla en az 1 saat marine et (pazar hazırlığı).', 'Biber ve soğanla şişlere diz.', '220 °C fırında 20 dakika, yarısında çevirerek pişir.'] },
  { id: 'etli-turlu', ad: 'Etli türlü (hafif)', tur: 'ana', sure: 60, porsiyon: 5, etiket: ['tencere'],
    malzemeler: [m('dana-kusbasi-cig', 300, '300 g'), m('patlican-cig', 300, '1 patlıcan'), m('kabak', 300, '2 kabak'), m('taze-fasulye-cig', 200, '200 g'), m('patates-cig', 200, '1 büyük patates'), m('domates', 240, '2 domates'), m('sogan', 110, '1 soğan'), m('yesil-biber', 100, '4 sivri biber'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Eti yağda suyunu çekene kadar kavur, soğanı ekle.', 'Sebzeleri iri doğrayıp kat kat ekle, domatesi üste koy.', 'Yarım su bardağı suyla kısık ateşte 40 dakika pişir.'] },
  { id: 'tavuklu-sebze-corbasi', ad: 'Tavuklu sebze çorbası', tur: 'ana', sure: 35, porsiyon: 5, etiket: ['tencere', 'ise'],
    malzemeler: [m('tavuk-gogsu-cig', 250, '1 göğüs'), m('havuc', 140, '2 havuç'), m('patates-cig', 150, '1 patates'), m('kabak', 200, '1 kabak'), m('sogan', 110, '1 soğan'), m('pirinc-cig', 30, '2 yemek kaşığı'), m('zeytinyagi', 5, '1 tatlı kaşığı')],
    adimlar: ['Tavuğu 1,5 litre suda 20 dakika haşla, didikle.', 'Küp sebzeleri ve pirinci suya ekle, 15 dakika pişir.', 'Tavuğu geri koy, limonla servis et.'] },
  { id: 'ton-makarna', ad: 'Ton balıklı makarna salatası', tur: 'ana', sure: 20, porsiyon: 4, etiket: ['hizli', 'ise'],
    malzemeler: [m('makarna-cig', 200, '200 g (yarım paket)'), m('ton-baligi-suda', 150, '2 küçük kutu'), m('misir-haslanmis', 80, '4 yemek kaşığı'), m('kirmizi-biber', 120, '1 kapya'), m('salatalik', 150, '1 salatalık'), m('yogurt-light', 100, 'yarım kase'), m('limon-suyu', 15, '1 yemek kaşığı')],
    adimlar: ['Makarnayı haşla, soğuk suyla durula.', 'Doğranmış sebze, mısır ve ton balığını ekle.', 'Yoğurt ve limonla karıştır; kapta 2 gün dayanır.'] },
  { id: 'yayla-corbasi', ad: 'Yayla çorbası (light)', tur: 'ana', sure: 25, porsiyon: 5, etiket: ['tencere'],
    malzemeler: [m('yogurt-light', 500, '2,5 su bardağı'), m('pirinc-cig', 50, '4 yemek kaşığı'), m('haslanmis-yumurta', 50, '1 yumurta'), m('tam-bugday-unu', 15, '1,5 yemek kaşığı'), m('tereyagi', 5, '1 tatlı kaşığı (nane için)')],
    adimlar: ['Pirinci 1,5 litre suda haşla.', 'Yoğurt, yumurta ve unu çırp; sıcak sudan azar azar ekleyerek ılıştır.', 'Çorbaya ekleyip kesilmemesi için karıştırarak kaynat; naneli tereyağı gezdir.'] },
  { id: 'barbunya-pilaki', ad: 'Barbunya pilaki', tur: 'ana', sure: 50, porsiyon: 5, etiket: ['ise', 'misafir'],
    malzemeler: [m('barbunya-cig', 300, '1,5 su bardağı (ıslatılmış)'), m('havuc', 140, '2 havuç'), m('patates-cig', 150, '1 patates'), m('sogan', 110, '1 soğan'), m('sarimsak', 10, '2 diş'), m('zeytinyagi', 27, '2 yemek kaşığı'), m('domates', 240, '2 domates')],
    adimlar: ['Barbunyayı düdüklüde 20 dakika haşla.', 'Soğan, sarımsak, havuç ve patatesi yağda çevir, domatesi ekle.', 'Barbunyayı ekleyip 20 dakika pişir; soğuk servis et.'] },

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

  // ---------- Yanında ----------
  { id: 'yan-ekmek', ad: 'Tam buğday ekmeği (1 dilim)', tur: 'yan', ogun: ['kahvalti', 'ogle', 'aksam'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('tam-bugday-ekmek', 30, '1 dilim')], adimlar: [] },
  { id: 'bulgur-pilavi', ad: 'Bulgur pilavı (az yağlı)', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 25, porsiyon: 4, etiket: ['tencere', 'ise'],
    malzemeler: [m('bulgur-cig', 200, '1,25 su bardağı'), m('sogan', 50, 'yarım soğan'), m('domates', 120, '1 domates'), m('zeytinyagi', 13.5, '1 yemek kaşığı')],
    adimlar: ['Soğanı yağda soldur, domatesi ekle.', 'Bulguru ekle, 2 su bardağı sıcak su koy; suyunu çekince 10 dakika demlendir.'] },
  { id: 'coban-salata', ad: 'Çoban salata (1 tatlı kaşığı yağ)', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 10, porsiyon: 2, etiket: ['hizli'],
    malzemeler: [m('domates', 240, '2 domates'), m('salatalik', 150, '1 salatalık'), m('yesil-biber', 50, '2 sivri biber'), m('sogan', 50, 'yarım soğan'), m('maydanoz', 20, 'birkaç dal'), m('zeytinyagi', 10, '2 tatlı kaşığı'), m('limon-suyu', 10, '2 tatlı kaşığı')],
    adimlar: ['Sebzeleri küçük doğra, limon ve yağla karıştır.'] },
  { id: 'cacik', ad: 'Cacık', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 5, porsiyon: 3, etiket: ['hizli'],
    malzemeler: [m('yogurt-light', 300, '1,5 su bardağı'), m('salatalik', 200, '1 büyük salatalık'), m('sarimsak', 5, '1 diş'), m('dereotu', 10, 'birkaç dal')],
    adimlar: ['Salatalığı rendele ya da doğra, sarımsaklı yoğurtla karıştır; biraz su ve nane ekle.'] },
  { id: 'yogurt-kase', ad: 'Yoğurt (1 kase, light)', tur: 'yan', ogun: ['kahvalti', 'ogle', 'aksam', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('yogurt-light', 200, '1 kase')], adimlar: [] },
  { id: 'yesil-salata', ad: 'Limonlu yeşil salata', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 5, porsiyon: 2, etiket: ['hizli'],
    malzemeler: [m('marul', 150, 'yarım marul'), m('roka', 40, '2 avuç'), m('havuc', 70, '1 havuç'), m('limon-suyu', 15, '1 yemek kaşığı'), m('zeytinyagi', 5, '1 tatlı kaşığı')],
    adimlar: ['Yeşillikleri doğra, havucu rendele; limon ve yağla tatlandır.'] },
  { id: 'semizotu', ad: 'Yoğurtlu semizotu', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 10, porsiyon: 3, etiket: ['hizli'],
    malzemeler: [m('semizotu', 300, '1 demet'), m('yogurt-light', 300, '1,5 su bardağı'), m('sarimsak', 5, '1 diş'), m('zeytinyagi', 5, '1 tatlı kaşığı')],
    adimlar: ['Semizotunu yıka, yapraklarını ayır.', 'Sarımsaklı yoğurtla karıştır, üzerine birkaç damla yağ gezdir.'] },
  { id: 'kisir', ad: 'Kısır', tur: 'yan', ogun: ['ogle', 'aksam', 'ara'], sure: 20, porsiyon: 6, etiket: ['ise', 'misafir'],
    malzemeler: [m('bulgur-cig', 160, '1 su bardağı ince bulgur'), m('domates-salcasi', 15, '1 yemek kaşığı'), m('biber-salcasi', 15, '1 yemek kaşığı'), m('sogan', 50, '3 yeşil soğan'), m('maydanoz', 60, '1 demet'), m('domates', 120, '1 domates'), m('salatalik', 150, '1 salatalık'), m('nar-eksisi', 14, '2 tatlı kaşığı'), m('zeytinyagi', 13.5, '1 yemek kaşığı'), m('limon-suyu', 15, '1 yemek kaşığı')],
    adimlar: ['Bulguru 1 su bardağı kaynar suyla ıslatıp 15 dakika beklet.', 'Salçaları ekleyip yoğur.', 'İnce doğranmış yeşillik ve sebzeleri, nar ekşisi, limon ve yağı ekle.'] },
  { id: 'yan-elma', ad: 'Elma (1 adet)', tur: 'yan', ogun: ['kahvalti', 'ogle', 'aksam', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('elma', 180, '1 elma')], adimlar: [] },
  { id: 'yan-mandalina', ad: 'Mandalina (1 adet)', tur: 'yan', ogun: ['kahvalti', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('mandalina', 80, '1 mandalina')], adimlar: [] },
  { id: 'yan-sogus', ad: 'Domates ve salatalık', tur: 'yan', ogun: ['kahvalti', 'ara'], sure: 2, porsiyon: 1, etiket: [], malzemeler: [m('domates', 120, '1 domates'), m('salatalik', 150, '1 salatalık')], adimlar: [] },
  { id: 'yan-zeytin', ad: 'Yeşil zeytin (5 adet)', tur: 'yan', ogun: ['kahvalti'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('yesil-zeytin', 20, '5 zeytin')], adimlar: [] },
  { id: 'yan-yumurta', ad: 'Haşlanmış yumurta (1 adet)', tur: 'yan', ogun: ['kahvalti', 'ara'], sure: 10, porsiyon: 1, etiket: [], malzemeler: [m('haslanmis-yumurta', 50, '1 yumurta')], adimlar: [] },
  { id: 'yan-peynir', ad: 'Beyaz peynir (light, 1 dilim)', tur: 'yan', ogun: ['kahvalti'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('beyaz-peynir-light', 30, '1 dilim')], adimlar: [] },
  { id: 'yan-ayran', ad: 'Ayran (1 bardak)', tur: 'yan', ogun: ['ogle', 'aksam', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('ayran', 200, '1 su bardağı')], adimlar: [] },
  { id: 'yan-pirinc', ad: 'Sade pirinç (az tuzlu haşlama)', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 20, porsiyon: 1, etiket: [], malzemeler: [m('pirinc-haslanmis', 150, '1 porsiyon')], adimlar: [] },
  { id: 'yan-patates', ad: 'Haşlanmış patates (1 adet)', tur: 'yan', ogun: ['ogle', 'aksam'], sure: 25, porsiyon: 1, etiket: [], malzemeler: [m('patates-haslanmis', 150, '1 orta boy')], adimlar: [] },
  { id: 'yan-muz', ad: 'Muz (1 adet)', tur: 'yan', ogun: ['kahvalti', 'ogle', 'aksam', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('muz', 120, '1 muz')], adimlar: [] },
  { id: 'yan-sut', ad: 'Süt (1 bardak, yarım yağlı)', tur: 'yan', ogun: ['kahvalti', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('sut-yarim-yagli', 200, '1 su bardağı')], adimlar: [] },
  { id: 'yan-ceviz', ad: 'Ceviz (3 adet)', tur: 'yan', ogun: ['kahvalti', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('ceviz', 15, '3 ceviz içi')], adimlar: [] },
  { id: 'yan-kayisi', ad: 'Kuru kayısı (4 adet)', tur: 'yan', ogun: ['kahvalti', 'ara'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('kuru-kayisi', 32, '4 adet')], adimlar: [] },
  { id: 'yan-badem', ad: 'Badem (10 adet)', tur: 'yan', ogun: ['ara', 'kahvalti'], sure: 0, porsiyon: 1, etiket: [], malzemeler: [m('badem', 12, '10 badem')], adimlar: [] },
];

// Tencereye giren tuz (gram, tarifin tamamı için). Ölçü: 1 çay kaşığı ≈ 3 g, 1 tatlı kaşığı ≈ 5 g.
// Hafif sürüm: ana yemekte porsiyon başına ~0,75–1 g (4 porsiyonluk tencerede ~1 çay kaşığı); kahvaltı ve salatada tutam.
// Hazır besinlerin (ekmek, peynir, zeytin, ton balığı, humus, leblebi) kendi tuzu zaten veritabanı değerlerinde.
export const TARIF_TUZ = {
  menemen: 1, 'sebzeli-omlet': 0.5, 'ispanakli-yumurta': 0.5, 'firin-mucver': 2, 'yumurtali-durum': 0.5,
  'mercimek-corbasi': 5, 'firin-karniyarik': 3, 'taze-fasulye': 3, 'tavuk-sote': 3, 'mercimek-koftesi': 5, 'firin-kofte': 3,
  'tavuklu-bulgur': 3, 'ton-salata': 0.5, 'firin-tavuk': 3, 'nohut-yemegi': 4, 'kuru-fasulye': 4, 'yesil-mercimek': 4,
  'tavuk-salata': 0.75, 'firin-somon': 1.5, 'levrek-bugulama': 1.5, 'kiymali-ispanak': 3, 'zeytinyagli-pirasa': 3,
  'karnabahar-nohut': 2, 'tavuk-sis': 3, 'etli-turlu': 4, 'tavuklu-sebze-corbasi': 4, 'ton-makarna': 2, 'yayla-corbasi': 4,
  'barbunya-pilaki': 4, 'bulgur-pilavi': 3, 'coban-salata': 1, cacik: 1.5, 'yesil-salata': 0.5, semizotu: 1.5, kisir: 4,
};
export function tuzOlcusu(g) {
  if (g <= 1) return 'bir tutam';
  const ck = Math.round((g / 3) * 4) / 4;
  return `${ck.toString().replace('.', ',')} çay kaşığı`;
}

// Hesaplanmış değerler (ilk erişimde bir kez).
let _tarifler = null;
export function tarifler() {
  if (_tarifler) return _tarifler;
  _tarifler = HAM.map((t0) => {
    const tuz = TARIF_TUZ[t0.id];
    const t = tuz ? { ...t0, malzemeler: [...t0.malzemeler, m('tuz', tuz, tuzOlcusu(tuz))] } : t0;
    const h = tarifHesapla({ malzemeler: t.malzemeler, porsiyon: t.porsiyon });
    // "Hızlı" etiketi süreden türetilir (≤20 dk), elle yazılmaz.
    const etiket = [...(t.sure > 0 && t.sure <= 20 && t.adimlar.length ? ['hizli'] : []), ...t.etiket.filter((e) => e !== 'hizli')];
    return { ...t, etiket, ogun: t.ogun || TUR_OGUN[t.tur], deger: h.porsiyonDeger, porsiyonG: h.porsiyonG };
  });
  return _tarifler;
}
export const tarifBul = (id) => tarifler().find((t) => t.id === id) || null;
export const anaTarifler = () => tarifler().filter((t) => t.tur !== 'yan' || t.adimlar.length);

// Bir tarifin m porsiyonu → öğün kalemi (Öğünler'e eklenecek satır).
export function tarifKalemi(id, mik = 1) {
  const t = tarifBul(id);
  const d = t.deger;
  const y = (x) => Math.round(x * mik * 10) / 10;
  return { fid: null, tarifK: t.id, ad: t.ad, g: Math.round(t.porsiyonG * mik), por: '1 porsiyon', mik, k: Math.round(d.k * mik), p: y(d.p), c: y(d.c), f: y(d.f), l: y(d.l), s: Math.round(d.s * mik) };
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
export const slotNa = (slot = []) => slot.reduce((a, x) => a + (tarifBul(x.t)?.deger.s || 0) * x.m, 0);
export const gunNa = (g = {}) => PLAN_OGUNLER.reduce((a, o) => a + slotNa(g[o]), 0);

// Bir günü kaloride ±%5'e, sodyumda sınırın altına getir: önce ana tarifin porsiyonu, sonra yanlar.
// Yan seçerken düşük tuzlu olan tercih edilir; hiçbir ekleme günü sodyum sınırının üstüne çıkaramaz.
function gunuDoldur(anaSec, hedef, kullanim = {}, naSinir = Infinity) {
  const ceza = (id) => (kullanim[id] || 0) * 45; // hafta içinde aynı yanı tekrar etmemeye çalış
  const tuzCeza = (y) => y.deger.s * 0.15; // ~150 mg sodyum ≈ 22 kcal'lik tercih farkı
  const g = {};
  const yanlar = tarifler().filter((t) => t.tur === 'yan').sort((a, b) => b.deger.k - a.deger.k);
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
    if (Math.abs(fark) <= hedef * (TOLERANS - 0.01) && na <= naSinir) break;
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
      if (!en || en.kalan >= Math.abs(fark)) break;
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
const gunUygun = (g, hedef, naSinir) => Math.abs(gunKcal(g) - hedef) <= hedef * TOLERANS && gunNa(g) <= naSinir;

// 7 günü doldur: ana tarifler hafta içinde tekrar etmez (yeterli tarif varken).
// Bir gün sığmazsa (ör. tuzlu kahvaltı + iki tuzlu ana yemek) başka kahvaltı/ara öğün eşleşmeleri denenir.
export function otomatikDoldur(bas, hedef, tohum = 0, naSinir = sodyumSiniri()) {
  const r = rastgele(bas + ':' + tohum);
  const tur = (x) => karistir(tarifler().filter((t) => t.tur === x), r);
  const kah = tur('kahvalti'), ana = tur('ana'), ara = tur('ara');
  const gunler = {};
  const kullanim = {};
  planGunleri(bas).forEach((a, i) => {
    let en = null;
    for (let d = 0; d < kah.length * 2; d++) {
      const k = { ...kullanim };
      const sec = { kahvalti: kah[(i + d) % kah.length], ogle: ana[(2 * i) % ana.length], aksam: ana[(2 * i + 1) % ana.length], ara: ara[(i + Math.floor(d / 2)) % ara.length] };
      const g = gunuDoldur(sec, hedef, k, naSinir);
      if (gunUygun(g, hedef, naSinir)) { en = { g, k }; break; }
      const puan = Math.abs(gunKcal(g) - hedef) / hedef + Math.max(0, gunNa(g) - naSinir) / naSinir;
      if (!en || puan < en.puan) en = { g, k, puan };
    }
    Object.assign(kullanim, en.k);
    gunler[a] = en.g;
  });
  return gunler;
}

// ---------- Alışveriş listesi ----------
export const REYONLAR = [
  { id: 'manav', ad: 'Manav' },
  { id: 'kasap', ad: 'Kasap / tavukçu / balıkçı' },
  { id: 'sarkuteri', ad: 'Şarküteri' },
  { id: 'sut', ad: 'Süt ürünleri ve yumurta' },
  { id: 'kuru', ad: 'Bakliyat, kuru gıda, konserve' },
  { id: 'diger', ad: 'Diğer (fırın, yağ, sos)' },
];
const REYON_OZEL = {
  'haslanmis-yumurta': 'sut', 'ton-baligi-suda': 'kuru', 'humus': 'sarkuteri', 'leblebi': 'kuru', 'badem': 'kuru', 'ceviz': 'kuru',
  'tam-bugday-ekmek': 'diger', 'lavas': 'diger', 'bal': 'diger', 'yulaf-ezmesi': 'kuru', 'nohut-haslanmis': 'kuru', 'misir-haslanmis': 'kuru',
  'somon-izgara': 'kasap', 'levrek-izgara': 'kasap',
};
const REYON_KAT = { 'Sebze': 'manav', 'Meyve': 'manav', 'Et, Tavuk & Balık': 'kasap', 'Kahvaltılık': 'sarkuteri', 'Süt Ürünleri': 'sut', 'Baklagil': 'kuru', 'Ekmek & Tahıl': 'kuru', 'Kuruyemiş & Atıştırmalık': 'kuru', 'Yağ, Sos & Ek': 'diger' };
const besinBy = new Map(FOODS.map((f) => [f.id, f]));
export const besinAdi = (fid) => besinBy.get(fid)?.ad || fid;
export const reyon = (fid) => REYON_OZEL[fid] || REYON_KAT[besinBy.get(fid)?.kat] || 'diger';
// Alışverişte adetle alınanlar (gram → adet)
const ADETLI = ['haslanmis-yumurta', 'domates', 'salatalik', 'sogan', 'yesil-biber', 'kirmizi-biber', 'patlican-cig', 'kabak', 'havuc', 'patates-cig', 'pirasa-cig', 'elma', 'mandalina', 'muz'];
const YAGLI = ['zeytinyagi', 'ayicek-yagi', 'tereyagi'];
const DEMETLI = ['maydanoz', 'dereotu', 'semizotu'];

// Seçilen günlerdeki tüm slotlardan malzeme toplamı: { fid: gram }
export function malzemeToplami(gunler, tarihler = Object.keys(gunler)) {
  const top = {};
  for (const a of tarihler) for (const o of PLAN_OGUNLER) for (const s of gunler[a]?.[o] || []) {
    const t = tarifBul(s.t);
    if (!t) continue;
    for (const x of t.malzemeler) if (x.fid !== 'tuz') top[x.fid] = (top[x.fid] || 0) + (x.g * s.m) / t.porsiyon;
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

export function alisverisListesi(gunler, tarihler) {
  const top = malzemeToplami(gunler, tarihler);
  return REYONLAR.map((r) => ({
    ...r,
    kalemler: Object.entries(top).filter(([fid, g]) => reyon(fid) === r.id && g > 0)
      .map(([fid, g]) => ({ fid, ad: (besinBy.get(fid)?.ad || fid).replace(/ \(.*\)$/, ''), g, metin: miktarYaz(fid, g) }))
      .sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
  })).filter((r) => r.kalemler.length);
}

export function alisverisMetni(liste, isaretli = {}) {
  return ['Denge, alışveriş listesi', ...liste.flatMap((r) => [`\n${r.ad}`, ...r.kalemler.filter((k) => !isaretli[k.fid]).map((k) => `• ${k.ad}: ${k.metin}`)])].join('\n');
}
