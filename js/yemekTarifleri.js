// Yemek kayıtlarının (foods.js) tarifi ve fotoğrafı: besin ayrıntı sayfası bunları gösterir (KOC_PAKETI §5.5).
// Hafif tarifler (tarifler.js) ayrıdır; burada kaydın kendisinin, yani lokantada ya da evde alışılmış hâlinin tarifi var.
// Hassasiyet kuralı: malzemelerden hesaplanan 100 g değeri (pişmiş ağırlığa göre), kaydın 100 g değerinin ±%10 içinde
// (tests/yemek-tarifleri.test.mjs). Pişmiş ağırlık (pismisG) tahmindir: buharlaşma, pirinç ve bulgurun su çekmesi,
// etin firesi hesaba katıldı; her tarifte gerekçesi yazılı. Hazırlanış metinleri bu proje için yazıldı.
// Fotoğraf kaynakları: docs/gorsel/KAYNAKLAR.md. Dosya: img/yemek/<id>.webp (kapak), img/yemek/k/<id>.webp (küçük).
import { tarifHesapla } from './tarif.js';

const m = (fid, g, o = '') => ({ fid, g, o });

// adim: { m: metin, dk?: zamanlayıcı dakikası, mal?: o adımda kullanılan malzeme id'leri }
export const YEMEK_TARIFLERI = {
  kisir: {
    porsiyon: 6, sure: 30, pismisG: 900, // bulgur sıcak suyu tamamen çeker; ~%4 buharlaşma
    gerekce: 'Bulgur 300 g suyu çeker; demlenirken birazı buharlaşır.',
    malzemeler: [
      m('bulgur-cig', 200, '1 su bardağı + 4 yemek kaşığı ince bulgur'), m('domates-salcasi', 30, '2 yemek kaşığı'),
      m('biber-salcasi', 20, '1 yemek kaşığı'), m('zeytinyagi', 65, '5 yemek kaşığı'), m('sogan', 50, '1 küçük soğan ya da 4 dal yeşil soğan'),
      m('domates', 150, '1 büyük domates'), m('yesil-biber', 60, '3 sivri biber'), m('maydanoz', 40, '1 küçük demet'),
      m('limon-suyu', 30, '2 yemek kaşığı'), m('nar-eksisi', 20, '1 yemek kaşığı'),
    ],
    adimlar: [
      { m: 'Bulguru geniş bir kaba al, üzerine 300 ml kaynar su dök. Kapağını kapatıp 15 dakika demlendir.', dk: 15, mal: ['bulgur-cig'] },
      { m: 'Salçaları ve zeytinyağını ekle, bulgur ılıyınca elinle 2–3 dakika yoğur.', mal: ['domates-salcasi', 'biber-salcasi', 'zeytinyagi'] },
      { m: 'Soğanı, domatesi, biberi ve maydanozu ince ince doğra.', mal: ['sogan', 'domates', 'yesil-biber', 'maydanoz'] },
      { m: 'Sebzeleri, limon suyunu ve nar ekşisini bulgura kat; tuz ve kimyonla tadını ayarla.', mal: ['limon-suyu', 'nar-eksisi'] },
      { m: 'Buzdolabında 20 dakika dinlendir, marul yaprağıyla servis et.', dk: 20 },
    ],
  },
  mucver: {
    porsiyon: 4, sure: 40, pismisG: 800, // kabağın suyu sıkılır (~300 g su gider), kızarırken nem kaybı
    gerekce: 'Rendelenmiş kabağın suyu sıkılınca yaklaşık 300 g su gider; kızartırken yağ çeker, nem kaybeder.',
    malzemeler: [
      m('kabak', 800, '3 orta kabak'), m('havuc', 60, '1 küçük havuç'), m('sogan', 60, '1 küçük soğan'),
      m('haslanmis-yumurta', 150, '3 yumurta'), m('beyaz-peynir', 100, '1 kibrit kutusundan biraz büyük'),
      m('bugday-unu', 100, '6 yemek kaşığı (tepeleme)'), m('dereotu', 15, 'yarım demet'), m('maydanoz', 15, 'yarım demet'),
      m('ayicek-yagi', 45, 'kızartma yağından çekilen, ~3,5 yemek kaşığı'),
    ],
    adimlar: [
      { m: 'Kabağı ve havucu rendele, tuzlayıp 10 dakika beklet. Suyunu avuçlarınla iyice sık.', dk: 10, mal: ['kabak', 'havuc'] },
      { m: 'Soğanı rendele; dereotunu ve maydanozu ince doğra.', mal: ['sogan', 'dereotu', 'maydanoz'] },
      { m: 'Yumurtaları çırp; kabak, ufalanmış peynir, otlar ve unla kaşıktan akmayan bir harç yap.', mal: ['haslanmis-yumurta', 'beyaz-peynir', 'bugday-unu'] },
      { m: 'Tavada 1 parmak yağı kızdır, harçtan kaşıkla dök. Her yüzünü 2–3 dakika kızart.', dk: 3, mal: ['ayicek-yagi'] },
      { m: 'Kâğıt havluya alıp yağını süz; yoğurtla servis et.' },
    ],
  },
  'zeytinyagli-sarma': {
    porsiyon: 8, sure: 120, pismisG: 1300, // pirinç ~2,5 kat su çeker; tencere suyunun çoğu çekilir
    gerekce: 'Pirinç pişerken yaklaşık 2,5 katı su çeker; tencerede az su kalır.',
    malzemeler: [
      m('asma-yapragi-salamura', 250, '~60 yaprak'), m('pirinc-cig', 250, '1 su bardağı + 3 yemek kaşığı'),
      m('sogan', 300, '3 orta soğan'), m('zeytinyagi', 90, '1 çay bardağı'), m('domates-salcasi', 15, '1 yemek kaşığı'),
      m('kuru-uzum', 30, '2 yemek kaşığı kuş üzümü'), m('seker', 10, '2 çay kaşığı'), m('maydanoz', 20, 'yarım demet (dereotu ve nane de olur)'),
      m('limon-suyu', 40, '1 limonun suyu'),
    ],
    adimlar: [
      { m: 'Yaprakları sıcak sudan geçir, saplarını kes. Tuzunu almak için bir kez daha yıka.', mal: ['asma-yapragi-salamura'] },
      { m: 'Soğanı zeytinyağının yarısıyla 8 dakika kavur; yıkanmış pirinci, salçayı, üzümü ve şekeri ekleyip 3 dakika çevir.', dk: 8, mal: ['sogan', 'zeytinyagi', 'pirinc-cig', 'domates-salcasi', 'kuru-uzum', 'seker'] },
      { m: 'Ocaktan al; doğranmış maydanozu, tuzu, karabiberi ve tarçını kat. İç yarı pişmiş kalır.', mal: ['maydanoz'] },
      { m: 'Her yaprağın ortasına 1 çay kaşığı iç koy, yanlarını kapatıp sıkıca sar.' },
      { m: 'Tencereye diz, kalan yağı, limon suyunu ve 2 su bardağı sıcak su ekle. Üstüne ters tabak kapat, kısık ateşte 45 dakika pişir.', dk: 45, mal: ['limon-suyu'] },
      { m: 'Tencerede soğumaya bırak; soğuk servis et.' },
    ],
  },
  'zeytinyagli-taze-fasulye': {
    porsiyon: 5, sure: 60, pismisG: 1100, // fasulye ve domates suyunu bırakır, yarım su bardağı su eklenip çoğu buharlaşır
    gerekce: 'Fasulye ve domates kendi suyunda pişer; eklenen yarım su bardağı suyun çoğu buharlaşır.',
    malzemeler: [
      m('taze-fasulye-cig', 1000, '1 kg ayşe kadın ya da yassı fasulye'), m('sogan', 150, '2 orta soğan'),
      m('domates', 400, '3 orta domates'), m('zeytinyagi', 60, '4,5 yemek kaşığı'), m('seker', 5, '1 çay kaşığı'),
    ],
    adimlar: [
      { m: 'Fasulyelerin uçlarını kes, kılçıklarını ayıkla ve ikiye böl. Yıka, süz.', mal: ['taze-fasulye-cig'] },
      { m: 'Soğanı yarım ay doğra, zeytinyağında 5 dakika pembeleştir.', dk: 5, mal: ['sogan', 'zeytinyagi'] },
      { m: 'Fasulyeyi ekle, kapağı kapalı 10 dakika kendi suyunu salsın.', dk: 10 },
      { m: 'Rendelenmiş domatesi, şekeri, tuzu ve yarım su bardağı sıcak suyu ekle.', mal: ['domates', 'seker'] },
      { m: 'Kısık ateşte fasulyeler yumuşayana kadar 40 dakika pişir. Tencerede ılıt, soğuk servis et.', dk: 40 },
    ],
  },
  'tavuk-sote': {
    porsiyon: 4, sure: 30, pismisG: 980, // tavuk ~%25 fire, sebzeler suyunu bırakıp buharlaşır
    gerekce: 'Tavuk pişince yaklaşık %25 fire verir; sebzelerin suyunun bir kısmı buharlaşır.',
    malzemeler: [
      m('tavuk-gogsu-cig', 600, '2 bütün göğüs (4 yarım)'), m('yesil-biber', 120, '1 çarliston + 3 sivri biber'),
      m('kirmizi-biber', 120, '1 kapya biber'), m('domates', 200, '2 küçük domates'), m('sogan', 100, '1 orta soğan'),
      m('sarimsak', 10, '2 diş'), m('zeytinyagi', 45, '3,5 yemek kaşığı'), m('domates-salcasi', 15, '1 yemek kaşığı'),
    ],
    adimlar: [
      { m: 'Tavuğu şerit doğra. Geniş tavada yağı kızdır, tavuğu yüksek ateşte 6–7 dakika suyunu çekene kadar sotele.', dk: 7, mal: ['tavuk-gogsu-cig', 'zeytinyagi'] },
      { m: 'Soğanı ve sarımsağı ekle, 3 dakika çevir.', dk: 3, mal: ['sogan', 'sarimsak'] },
      { m: 'Biberleri ekle, 4 dakika diri kalacak şekilde sotele.', dk: 4, mal: ['yesil-biber', 'kirmizi-biber'] },
      { m: 'Salçayı ve küp doğranmış domatesi ekle; tuz, karabiber ve kekikle 5 dakika daha pişir.', dk: 5, mal: ['domates-salcasi', 'domates'] },
    ],
  },
  'mercimek-corbasi': {
    porsiyon: 8, sure: 40, pismisG: 2000, // 2 litre suyun yaklaşık 600 g'ı buharlaşır
    gerekce: '2 litre su eklenir; 30 dakika kaynarken yaklaşık 600 g su buharlaşır.',
    malzemeler: [
      m('kirmizi-mercimek-cig', 250, '1 su bardağı + 4 yemek kaşığı'), m('sogan', 100, '1 orta soğan'), m('havuc', 100, '1 orta havuç'),
      m('patates-cig', 100, '1 küçük patates'), m('bugday-unu', 15, '1,5 yemek kaşığı'), m('domates-salcasi', 15, '1 yemek kaşığı'),
      m('zeytinyagi', 15, '1 yemek kaşığı'), m('tereyagi', 20, '1 yemek kaşığı (sos)'),
    ],
    adimlar: [
      { m: 'Soğanı, havucu ve patatesi küp doğra. Zeytinyağında 5 dakika kavur.', dk: 5, mal: ['sogan', 'havuc', 'patates-cig', 'zeytinyagi'] },
      { m: 'Unu ve salçayı ekleyip 1 dakika çevir.', mal: ['bugday-unu', 'domates-salcasi'] },
      { m: 'Yıkanmış mercimeği ve 2 litre sıcak suyu ekle. Kısık ateşte 30 dakika pişir.', dk: 30, mal: ['kirmizi-mercimek-cig'] },
      { m: 'Blenderdan geçir, tuzla. Koyuysa biraz sıcak su ekle.' },
      { m: 'Tereyağını eritip pul biberle kızdır, servis ederken üstüne gezdir. Limonla ver.', mal: ['tereyagi'] },
    ],
  },
  'domates-corbasi': {
    porsiyon: 6, sure: 35, pismisG: 1350, // 25 dakikada yaklaşık 370 g su buharlaşır
    gerekce: 'Kaynarken yaklaşık 370 g su buharlaşır.',
    malzemeler: [
      m('domates', 800, '6 orta domates'), m('bugday-unu', 50, '5 yemek kaşığı'), m('tereyagi', 30, '2 yemek kaşığı'),
      m('zeytinyagi', 10, '2 tatlı kaşığı'), m('domates-salcasi', 30, '2 yemek kaşığı'), m('sut-tam-yagli', 200, '1 su bardağı'),
    ],
    adimlar: [
      { m: 'Domateslerin kabuğunu soy, rendele.', mal: ['domates'] },
      { m: 'Tereyağı ve zeytinyağını erit, unu kısık ateşte 3 dakika kokusu çıkana kadar kavur.', dk: 3, mal: ['tereyagi', 'zeytinyagi', 'bugday-unu'] },
      { m: 'Salçayı ekle, 1 dakika çevir. Domatesi ve 3 su bardağı sıcak suyu çırparak ekle.', mal: ['domates-salcasi'] },
      { m: 'Kaynayınca kısık ateşte 20 dakika pişir, blenderdan geçir.', dk: 20 },
      { m: 'Ocaktan almadan sütü azar azar ekle, tuzla. Bir taşım daha kaynat; üstüne kuru nane ya da fesleğenle ver.', mal: ['sut-tam-yagli'] },
    ],
  },
  sutlac: {
    porsiyon: 10, sure: 75, pismisG: 2100, // pişirme ve fırında yaklaşık 520 g su buharlaşır
    gerekce: 'Ocakta ve fırında toplam yaklaşık 520 g su buharlaşır.',
    malzemeler: [
      m('pirinc-cig', 100, 'yarım su bardağı'), m('sut-tam-yagli', 2060, '2 litre'), m('seker', 200, '1 su bardağı'),
      m('misir-nisastasi', 40, '5 yemek kaşığı'),
    ],
    adimlar: [
      { m: 'Pirinci yıka, 2 su bardağı suyla pirinç yumuşayana kadar 15 dakika haşla.', dk: 15, mal: ['pirinc-cig'] },
      { m: 'Sütü ekle, kaynayınca şekeri kat.', mal: ['sut-tam-yagli', 'seker'] },
      { m: 'Nişastayı yarım su bardağı soğuk suyla aç, karıştırarak tencereye ekle. 10 dakika koyulaşana kadar pişir.', dk: 10, mal: ['misir-nisastasi'] },
      { m: 'Toprak ya da ısıya dayanıklı kâselere paylaştır, fırın tepsisine diz. Tepsiye kâselerin yarısına gelecek kadar soğuk su koy.' },
      { m: 'Fırının yalnız üst ızgarasında 220 °C\'de üstleri kızarana kadar 15–20 dakika tut.', dk: 18 },
      { m: 'Oda sıcaklığında soğut, buzdolabında 3 saat dinlendir.' },
    ],
  },
  baklava: {
    porsiyon: 50, sure: 120, pismisG: 1900, // şerbet kaynarken ~400 g su buharlaşır; tepside ~100 g nem kaybı
    gerekce: 'Şerbet kaynarken yaklaşık 400 g su buharlaşır; fırında yufka ve tereyağı nem kaybeder.',
    malzemeler: [
      m('yufka', 500, 'baklavalık ince yufka, ~40 yaprak'), m('tereyagi', 300, '300 g (1 paket ve biraz)'), m('antep-fistigi', 250, '2 su bardağı, iri çekilmiş'),
      m('seker', 750, '3,5 su bardağı (şerbet)'), m('limon-suyu', 15, '1 yemek kaşığı (şerbet)'),
    ],
    adimlar: [
      { m: 'Şerbet: şekeri 3,5 su bardağı suyla 15 dakika kaynat, limonu ekle, tamamen soğut.', dk: 15, mal: ['seker', 'limon-suyu'] },
      { m: 'Tereyağını erit, köpüğünü al.', mal: ['tereyagi'] },
      { m: 'Tepsiye yufkaların yarısını her kata tereyağı sürerek ser. Fıstığı yay, kalan yufkaları da yağlayarak üstüne ser.', mal: ['yufka', 'antep-fistigi'] },
      { m: 'Kare ya da baklava dilimi kes, kalan tereyağını üstüne gezdir.' },
      { m: '170 °C fırında altı ve üstü kızarana kadar 50 dakika pişir.', dk: 50 },
      { m: 'Sıcak baklavaya soğuk şerbeti dök. En az 4 saat şerbetini çeksin.' },
    ],
  },
  lahmacun: {
    porsiyon: 8, sure: 60, pismisG: 1050, // hamur ve iç fırında yaklaşık %30 su kaybeder
    gerekce: 'Çok sıcak fırında hamur ve iç yaklaşık %30 su kaybeder.',
    malzemeler: [
      m('bugday-unu', 400, '3 su bardağı + 4 yemek kaşığı'), m('dana-kiyma-cig', 300, 'orta yağlı, 300 g'), m('sogan', 150, '2 orta soğan'),
      m('domates', 200, '2 orta domates'), m('yesil-biber', 100, '5 sivri biber'), m('maydanoz', 40, '1 küçük demet'),
      m('sarimsak', 10, '2 diş'), m('biber-salcasi', 30, '2 yemek kaşığı'), m('domates-salcasi', 15, '1 yemek kaşığı'),
      m('zeytinyagi', 15, '1 yemek kaşığı'),
    ],
    adimlar: [
      { m: 'Unu, 1 tatlı kaşığı tuzu ve 1 su bardağı ılık suyu yoğurup yumuşak bir hamur yap. 30 dakika dinlendir.', dk: 30, mal: ['bugday-unu'] },
      { m: 'Soğanı, domatesi, biberi, sarımsağı ve maydanozu robotta çek ya da çok ince kıy.', mal: ['sogan', 'domates', 'yesil-biber', 'sarimsak', 'maydanoz'] },
      { m: 'Kıymayı, salçaları, zeytinyağını, pul biberi ve tuzu ekleyip iç harcı iyice yoğur.', mal: ['dana-kiyma-cig', 'biber-salcasi', 'domates-salcasi', 'zeytinyagi'] },
      { m: 'Hamuru 8 bezeye böl, her birini ince ve yuvarlak aç. İç harcı ince bir kat sür.' },
      { m: 'Fırını en yüksek sıcaklıkta (250 °C) ısıt, lahmacunları kenarları kızarana kadar 6–7 dakika pişir.', dk: 7 },
      { m: 'Maydanoz, soğan ve limonla sıcak servis et.' },
    ],
  },
};

// Fotoğraflı kayıtlar: img/yemek/<id>.webp. alt: Türkçe açıklama; temsili: fotoğraf yemeği birebir göstermiyorsa.
export const YEMEK_GORSELLERI = {
  kisir: { alt: 'Beyaz tabakta kısır, tam üstten' },
  mucver: { alt: 'Tabakta halka hâlinde mücver, ortada yoğurt kâsesi, tam üstten' },
  'zeytinyagli-sarma': { alt: 'Desenli tabakta limonlu zeytinyağlı yaprak sarma, tam üstten' },
  'zeytinyagli-taze-fasulye': { alt: 'Açık renk tabakta zeytinyağlı taze fasulye, tam üstten' },
  'tavuk-sote': { alt: 'Desenli tabakta biberli tavuk sote, tam üstten' },
  'mercimek-corbasi': { alt: 'Yeşil tabakta kırmızı mercimek çorbası, tam üstten' },
  'domates-corbasi': { alt: 'Yeşil kâsede domates çorbası, tam üstten' },
  sutlac: { alt: 'Toprak kâsede fırın sütlaç, üstünde fındık, tam üstten' },
  baklava: { alt: 'Beyaz tabakta iki dilim baklava, tam üstten', temsili: true }, // fotoğraf cevizli, kayıt fıstıklı
  lahmacun: { alt: 'Yuvarlak tahtada dilimlenmiş lahmacun, limon ve maydanozla, tam üstten' },
};

export const yemekTarifi = (id) => YEMEK_TARIFLERI[id] || null;
export const yemekGorseli = (id) => (YEMEK_GORSELLERI[id] ? { ...YEMEK_GORSELLERI[id], kapak: `img/yemek/${id}.webp`, kucuk: `img/yemek/k/${id}.webp` } : null);

// Tarifin hesabı (tarif.js ile aynı yol): porsiyon, 100 g ve toplam.
export function yemekTarifHesabi(id) {
  const t = YEMEK_TARIFLERI[id];
  return t ? tarifHesapla({ malzemeler: t.malzemeler, porsiyon: t.porsiyon, pismisG: t.pismisG }) : null;
}
