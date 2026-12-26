// Kategori ağacı (17 Aralık, kullanıcı isteği: "Getir ve Yemeksepeti mantığı gibi kategoriye bölmek"). Yemek ekleme ekranında
// arama kutusunun altındaki ızgara ve kategori sayfası bu ağacı kullanır. Saf modül: DOM yok; yemekSec.js tembel içe aktarır
// (ilk yükleme modül sayısı değişmez).
// Her kayıt (genel, kafe zinciri, markalı paketli) tam olarak bir birincil yere düşer: { ust, alt }. "Sağlıklı atıştırmalık"
// ikincil bir raftır: ürün kendi kategorisinde de kalır. Kural sırası önemlidir: önce marka ve kafe zinciri, sonra ad, en son
// uygulama kategorisi (foods.js kat). Hiçbir kural tutmazsa üst kategorinin "Diğer" rafı (kategorisiz ürün kalmaz).

import { ilkPorsiyon, pismemis } from './foods.js';
import { PAKET_YER } from './katalogRaf.js';
import { eskiAd } from './yemekAd.js';

const kucuk = (x) => String(x || '').toLocaleLowerCase('tr');
const PAKETLI_KAT = new Set(['Paketli Atıştırmalık']);

// Üst kategoriler: sıra ızgaradaki sıradır; kisa: kutucuktaki ad (360 px'te iki satıra sığar); temsil: ızgarada fotoğrafı gösterilecek kayıt kimlikleri (ilk bulunan)
export const UST = [
  // 18 Aralık (1.20.1, kullanıcı: "kategorize etmeyi ve resim uyuşmasını baştan geçirsin"): 16 kutucuk; Dondurulmuş Hazır yemeğe
  // katıldı, Ekmek ve Dondurma kendi kutucuğunda; Sağlıklı bir süzgeç (ikincil; ızgarada yok, "Hazır listeler"de)
  { id: 'kahvalti', kisa: 'Kahvaltılık', ad: 'Kahvaltılık', temsil: ['menemen', 'beyaz-peynir', 'haslanmis-yumurta'], ikon: 'ogun',
    alt: [['yumurta', 'Yumurta'], ['sicak', 'Sıcak kahvaltılık'], ['peynir', 'Peynir'], ['sarkuteri', 'Sucuk, salam ve pastırma'], ['zeytin', 'Zeytin'], ['recel', 'Reçel, bal ve pekmez'], ['krem', 'Krem ve sürülebilir'], ['hamur', 'Poğaça, simit ve börek'], ['tost', 'Tost ve ekmek üstü'], ['gevrek', 'Yulaf, gevrek ve kase'], ['yogurt', 'Yoğurt'], ['diger', 'Diğer']] },
  { id: 'ekmek', kisa: 'Ekmek, unlu', ad: 'Ekmek ve unlu mamul', temsil: ['tam-bugday-ekmek', 'simit', 'lavas'], ikon: 'ekmek',
    alt: [['ekmek', 'Ekmek'], ['simit', 'Simit, poğaça ve açma'], ['lavas', 'Lavaş, yufka ve pide'], ['galeta', 'Galeta ve gevrek ekmek'], ['diger', 'Diğer']] },
  { id: 'ev', kisa: 'Ev yemekleri', ad: 'Ev yemekleri', temsil: ['mercimek-corbasi', 'karniyarik', 'kuru-fasulye'], ikon: 'ogun',
    alt: [['corba', 'Çorba'], ['et', 'Et ve köfte'], ['tavuk', 'Tavuk'], ['balik', 'Balık'], ['sebze', 'Sebze yemekleri'], ['bakliyat', 'Bakliyat'], ['pilav', 'Pilav ve makarna'], ['borek', 'Börek ve hamur işi'], ['yoresel', 'Yöresel yemekler'], ['diger', 'Diğer']] },
  { id: 'salata', kisa: 'Salata ve meze', ad: 'Salata, meze ve bowl', temsil: ['coban-salata', 'sezar-salata', 'akdeniz-salatasi'], ikon: 'yaprak',
    alt: [['salata', 'Salatalar'], ['meze', 'Mezeler'], ['sossuz', 'Sossuz salatalar'], ['bowl', 'Bowl’lar']] },
  { id: 'fastfood', kisa: 'Fast food', ad: 'Fast food ve restoran', temsil: ['hamburger', 'pizza-karisik', 'lahmacun'], ikon: 'ogun',
    alt: [['burger', 'Burger'], ['pizza', 'Pizza'], ['kebap', 'Döner, kebap ve ızgara'], ['sokak', 'Sokak lezzetleri'], ['dunya', 'Dünya mutfağı'], ['diger', 'Diğer']] },
  { id: 'hazir', kisa: 'Hazır yemek', ad: 'Hazır yemek', temsil: ['manti', 'durum-doner-tavuk', 'pizza-margarita'], ikon: 'ogun',
    alt: [['corba', 'Çorba'], ['makarna', 'Makarna, pilav ve mantı'], ['et', 'Et, tavuk ve köfte'], ['durum', 'Dürüm, sandviç ve çiğ köfte'], ['pizza', 'Pizza ve börek'], ['meze', 'Meze ve salata'], ['donuk', 'Dondurulmuş'], ['diger', 'Diğer']] },
  { id: 'atistirmalik', kisa: 'Atıştırmalık', ad: 'Atıştırmalık', temsil: ['cips', 'gofret', 'biskuvi'], ikon: 'yildiz',
    alt: [['cips', 'Cips ve kraker'], ['cikolata', 'Çikolata ve gofret'], ['biskuvi', 'Bisküvi ve kek'], ['kuruyemis', 'Kuruyemiş ve tohum'], ['seker', 'Şekerleme'], ['bar', 'Bar ve enerji topu'], ['diger', 'Diğer']] },
  { id: 'tatli', kisa: 'Tatlılar', ad: 'Tatlılar', temsil: ['fistikli-baklava', 'sutlac', 'cheesecake'], ikon: 'yildiz',
    alt: [['sutlu', 'Sütlü'], ['serbetli', 'Şerbetli'], ['pasta', 'Pasta, cheesecake ve tart'], ['kek', 'Kek ve muffin'], ['kurabiye', 'Kurabiye'], ['hamur', 'Kruvasan, çörek ve donut'], ['waffle', 'Waffle, krep ve pankek'], ['helva', 'Helva ve lokum'], ['diger', 'Dondurmalı ve diğer']] },
  { id: 'dondurma', kisa: 'Dondurma', ad: 'Dondurma', temsil: ['dondurma'], ikon: 'yildiz',
    alt: [['cubuk', 'Çubuk ve külah'], ['kap', 'Kap ve kutu']] },
  { id: 'icecek', kisa: 'İçecekler', ad: 'İçecekler', temsil: ['cay-sekersiz', 'ayran', 'latte'], ikon: 'damla',
    alt: [['su', 'Su ve maden suyu'], ['gazli', 'Gazlı'], ['meyve-suyu', 'Meyve suyu ve smoothie'], ['kahve', 'Kahve'], ['cay', 'Çay ve bitki çayı'], ['sut', 'Süt içecekleri'], ['enerji', 'Enerji ve spor'], ['alkol', 'Alkollü'], ['diger', 'Diğer']] },
  { id: 'sut', kisa: 'Süt, yoğurt', ad: 'Süt, yoğurt ve kefir', temsil: ['yogurt-tam-yagli', 'sut-tam-yagli', 'kefir'], ikon: 'damla',
    alt: [['yogurt', 'Yoğurt, quark ve kefir'], ['sut', 'Süt ve bitkisel süt'], ['puding', 'Puding ve sütlü'], ['diger', 'Diğer']] },
  // 17 Aralık gece: görsel partisinin yeni rafları (peynir ve şarküteri, hazır yemek, dondurulmuş, tahıl ve kuru gıda; 4×4 ızgara)
  { id: 'sarkuteri', kisa: 'Peynir, salam', ad: 'Peynir ve şarküteri', temsil: ['kasar-peyniri', 'sucuk', 'beyaz-peynir'], ikon: 'ogun',
    alt: [['peynir', 'Peynir'], ['sarkuteri', 'Sucuk, salam ve sosis'], ['diger', 'Diğer']] },
  { id: 'meyve', kisa: 'Meyve, sebze', ad: 'Meyve ve sebze', temsil: ['elma', 'muz', 'domates'], ikon: 'yaprak',
    alt: [['meyve', 'Meyve'], ['kuru', 'Kuru meyve'], ['sebze', 'Sebze']] },
// Derleme: içindekilerin asıl rafı Ev yemekleri ve Hazır yemek'te kalır; çiğ pirinç, makarna ve bakliyat burada da görünmez (26 Aralık)
  { id: 'tahil', kisa: 'Pilav, makarna', ad: 'Pilav, makarna ve bakliyat', temsil: ['pirinc-pilavi', 'spagetti-bolonez', 'nohut-haslanmis'], ikon: 'ekmek', derleme: true,
    alt: [['pilav', 'Pilav'], ['makarna', 'Makarna, erişte ve mantı'], ['bakliyat', 'Fasulye, nohut ve mercimek']] },
  { id: 'diger', kisa: 'Sos, konserve', ad: 'Sos, yağ ve konserve', temsil: ['domates-salcasi', 'zeytinyagi', 'siyah-zeytin'], ikon: 'damla',
    alt: [['konserve', 'Konserve'], ['salca', 'Salça ve turşu'], ['yag', 'Yağ'], ['sos', 'Sos ve baharat'], ['takviye', 'Protein tozu'], ['diger', 'Diğer']] },
  { id: 'kafe', kisa: 'Kafe zincirleri', ad: 'Kafe ve zincirler', temsil: ['starbucks-cheesecake', 'simit-sarayi-simit', 'latte'], ikon: 'damla',
    alt: [['starbucks', 'Starbucks'], ['kahve-dunyasi', 'Kahve Dünyası'], ['simit-sarayi', 'Simit Sarayı'], ['diger', 'Diğer zincirler']] },
  { id: 'saglikli', kisa: 'Sağlıklı', ad: 'Sağlıklı atıştırmalık', temsil: ['badem', 'leblebi', 'elma'], ikon: 'yaprak', ikincil: true,
    alt: [['protein', 'Proteini yüksek'], ['lif', 'Lifli'], ['seker', 'Şekeri az'], ['hafif', '100 kcal altı']] },
];
export const UST_BY = new Map(UST.map((u) => [u.id, u]));

const R = (s) => new RegExp(s);
const AD = {
  corba: R('corba|çorba|tarhana|paça|ramen'), kofte: R('köfte|kofte|keba[pb]|kavurma|kıyma|biftek|bonfile|pirzola|incik|tandır|ciğer|sucuk|pastırma|kuşbaşı|şiş|sac '),
  tavuk: R('tavu[kğ]|hindi|piliç|kanat|baget|şinitzel|cordon'), balik: R('balık|hamsi|levrek|çipura|somon|alabalık|palamut|uskumru|sardalya|ton balığı|karides|kalamar|midye|ahtapot|lüfer|kalkan|barbun(?!ya)|istavrit|mezgit|deniz (ürün|mahsul|levre)'),
  pilav: R('pilav|makarna|spagetti|penne|lazanya|mantı|erişte|kuskus|bulgur|noodle|risotto|gnocchi|ravioli|fettuccine|karbonara|mac and'),
  borek: R('böre[kğ]|gözleme|pişi|poğaça|açma|katmer|pide|çiğ böre[kğ]|talaş'), bakliyat: R('fasulye|nohut|mercimek|barbunya|bakla|börülce|humus|fava|piyaz'),
  salata: R('salata|bowl|kısır|tabule|fattuş|coleslaw|söğüş|ezme|gavurdağı|piyaz'),
  burger: R('burger|hamburger'), pizza: R('pizza'), kebap: R('döner|keba[pb]|dürüm|iskender|adana|urfa|beyti|şiş|kokoreç|tantuni|ali nazik|çökertme'),
  dunya: R('sushi|suşi|roll|nigiri|taco|burrito|quesadilla|fajita|noodle|pad thai|ramen|paella|tikka|butter chicken|kung pao|falafel|fish and|club|wrap|bagel|fried rice|kızarmış pilav'),
  sokak: R('lahmacun|pide|tost|kumpir|midye|çiğ köfte|kokoreç|simit|sandviç|sosisli|balık ekme[kğ]|kumru|patates kızart|nugget|etli ekme[kğ]'),
  sutlu: R('sütlaç|kazandibi|muhallebi|puding|keşkül|supangle|tavu[kğ] göğsü|profiterol|güllaç|aşure|krem karamel|panna|krem brüle|magnolia|trileçe|sufle|irmik tatlısı|sütlü nuriye|laz böreği|kemalpaşa'),
  serbetli: R('baklava|künefe|kadayıf|şekerpare|tulumba|revani|şöbiyet|lokma|halka|burma|sarma|bülbül|hanım göbeği|dilber|vezir|şam tatlısı|kalburabastı|ekme[kğ] kadayıfı|katmer|tatlısı'),
  pasta: R('pasta|cheesecake|tiramisu|brownie|browni|red velvet|ekler|opera|san sebastian|tart|rulo'),
  kurabiye: R('kurabiye|cookie|kek|muffin|cupcake|madlen|makaron|donut|berliner|kruvasan|milföy|çöre[kğ]|banana bread|cake pop'),
  dondurma: R('dondurma|sundae|banana split|affogato|cornetto|magnum|max|carte d|nogger|maraş'),
  peynir: R('peynir(?! tatlısı)|kaşar|(^|\\s)lor(\\s|$|u)|labne|hellim|mozzarella|tulum(?!ba)|çökelek'), zeytin: R('zeytin'), yumurta: R('yumurta|omlet|menemen|sahanda|çılbır'),
  recel: R('reçel|bal|pekmez|tahin|krema|nutella|ezmesi|çokokrem|marmelat|kaymak'), gevrek: R('yulaf|granola|müsli|gevrek|corn flakes|cocopops|kinoa'),
  ekmek: R('ekme[kğ]|simit|poğaça|açma|bazlama|lavaş|galeta|grissini|bagel|kruvasan|pide|tost|yufka'),
  cips: R('cips|chips|doritos|ruffles|pringles|cheetos|nachos|patos|lay|çerezza|fırından|çerez|popcorn|patlamış mısır|pops|taco|hitos|çizi|cizi|patates|crisps|crunchies|bruschette|snacks'), cikolata: R('çikolata|cikolata|chocolat|bitter|tablet|kare|bounty|snickers|twix|mars|milka|toblerone|kit ?kat|nestle crunch|nestlé crunch|after eight|kinder|ferrero|raffaello|godiva|lindt|lindor|ritter|schogetten|toffifee|m&m|elit|tadelle|laviva|albeni|caramio|karam|truffle|pralin|bonte|çokomel|coco ?star|santino|sarelle|torku no|alpia|canga|tadım|damak|nutella|yumurta|egg|gala|dubaco|napoliten|go ahead'),
  gofret: R('gofret|wafer|waffer|gaufrette|çokonat|kat kat|dido|gofrik|coco mio|della|delisso|metro|probis'), biskuvi: R('bisküvi|biskuvi|biscuit|biscit|biscotti|biscolata|kurabiye|cookie|petibor|petit beurre|digestive|hanımeller|burçak|biskrem|oreo|halley|krem|çokoprens|tutku|eti cin|hoşbeş|saklıköy|altınbaşak|altinbasak|bidolu|\bpto\b|eti form|eti lif|mcvitie|sandwich|ikram|istanbul|ülker h$|smores|choco|pingui|country|bueno|chocotti|\btea\b|santino'),
  kraker: R('kraker|kraler|krispi|galeta|grissini|çubuk|tuzlu|patla[kğ]|crax|cracker|gevrek|gong|scrocchi|wasa|tortilla'), kek: R('kek|browni|brownie|muffin|kruvasan|rulo|pasta|dankek|8 kek|olala'),
  seker: R('şeker|jelibon|lokum|loukoum|sakız|draje|dragee|lolipop|lollipop|marshmallow|akide|mentol|mentos|bonbon|jöle|jelly|haribo|lokumu|candy|gummy|licorice|caramel|karamela|yupo|puf|oyuncak|toys|sürpriz|surprize|kumbara|petbox|bonibox|misket|rocco|sour|popsy|hoppo|wanted|kombo|lezzet süsü|çakıltaşı|eğlenjeli|ozmo|mini eggs'),
  kuruyemis: R('fındık|fıstık|badem|ceviz|kaju|leblebi|çekirdek|kuruyemiş|karışık|antep|fıstığı|kabak çekirdeği'),
  bar: R('bar\\b|bar$| bar |barı|protein'),
  kahve: R('kahve|latte|espresso|americano|cappuccino|mocha|macchiato|frappe|nescafe|nescafé|cold brew|filtre|türk kahvesi|flat white|cortado|affogato'),
  cay: R('çay|cay|ıhlamur|adaçayı|papatya|rezene|kuşburnu|nane|melisa|hibiskus|bitki|ice tea|iced tea|fuse tea|lipton|matcha|rooibos|zencefil|tea'),
  gazli: R('kola(?!t)|(^|[^o])cola(?!t)|gazoz|soda|fanta|sprite|pepsi|7up|gazlı|(^|[^o])tonik|schweppes|uludağ|sarıyer|çamlıca|frutti'),
  meyveSuyu: R('meyve suyu|nektar|suyu|smoothie|limonata|şalgam|cappy|dimes|meysu'), enerji: R('enerji|energy|red bull|monster|(^|\\s)burn(\\s|$)|izotonik|sporcu içece|redbull|hotline|power'),
  suyu: R('maden suyu|su$|^su |mineralli|sparkling|soda|kızılay|beypazarı|uludağ maden|sırma|erikli|hayat su|damla su'),
  sutIcecek: R('süt|ayran|kefir|boza|salep|sütlü'), yogurt: R('yoğur[td]|yogurt|skyr|cacık|haydari'), puding: R('puding|muhallebi|sütlaç|kazandibi|keşkül'),
  kuruMeyve: R('kuru(?!yemiş)|(^|[^n] )hurma(?!sı)|kurutulmuş|gün kurusu|cipsi|pestil|köme'), yag: R('yağ|tereyağ|margarin'), sos: R('sos|ketçap|mayonez|hardal|salça|baharat|tuz|şeker$|toz şeker|sirke'),
};
const varMi = (re, ad) => re.test(ad);
const SARKUTERI = /sucuk|salam|sosis|jambon|pastırma|füme|kavurma|hindi dilim|dilimlenmiş hindi|piliç dilim|sujuk/;
const peynirYeri = (ad) => ({ ust: 'sarkuteri', alt: SARKUTERI.test(ad) && !/peynir/.test(ad) ? 'sarkuteri' : varMi(AD.peynir, ad) ? 'peynir' : SARKUTERI.test(ad) ? 'sarkuteri' : 'diger' });
const tahilYeri = (ad) => ({ ust: 'tahil', alt: varMi(AD.bakliyat, ad) || /bohnen|beans|maş|bezelye/.test(ad) ? 'bakliyat' : /pirinç|bulgur|kinoa|freekeh|karabuğday/.test(ad) ? 'pirinc' : /makarna|spagetti|erişte|penne|fusilli|noodle|şehriye|kuskus/.test(ad) ? 'makarna' : /(^|\s)un(\s|$)|unu\b|irmik|nişasta/.test(ad) ? 'un' : 'diger' });
const sosYeri = (ad) => ({ ust: 'diger', alt: /\bton\b|tuna|somon|sardalya|uskumru|hamsi/.test(ad) ? 'konserve' : /salça|turşu|zeytin(?!yağ)|salamura/.test(ad) ? 'salca' : /konserve|haşlanmış|garnitür|ton balığı|közlenmiş|mısır/.test(ad) ? 'konserve' : varMi(AD.yag, ad) ? 'yag' : varMi(AD.sos, ad) || /sos|ketçap|mayonez|hardal|baharat|ezme|tahin|ekşisi|limon suyu|sirke|pekmez/.test(ad) ? 'sos' : 'diger' });
const DONUK = /dondurulmuş|donuk|frozen|superfresh|feast|kroket|soğan halka|nugget|buzlu/;
const hazirYeri = (ad) => (DONUK.test(ad) ? donukYeri(ad) : { ust: 'hazir', alt: varMi(AD.corba, ad) ? 'corba' : /ezme|haydari|humus|meze|piyaz|pilaki|fava|cacık|atom|salata|sarma|dolma|közlenmiş|zeytinyağlı|imam bayıldı|sushi|roll\b/.test(ad) ? 'meze' : /dürüm|sandviç|wrap|çiğ ?köfte|tost|burger/.test(ad) ? 'durum' : /pizza|börek|pide|lahmacun|gözleme/.test(ad) ? 'pizza' : varMi(AD.pilav, ad) || /mantı|mac n|fusilli|farfalle|tortellini/.test(ad) ? 'makarna' : varMi(AD.tavuk, ad) || varMi(AD.kofte, ad) || varMi(AD.balik, ad) || /etli|dana|kuzu|beğendi|tas kebabı|güveç|sote|kavurma/.test(ad) ? 'et' : 'diger' });
// hazirYeri dondurulmuşu donukYeri'ne verir (function hoisting yok: const sırası önemsiz, çağrı anında tanımlı)
const donukYeri = (ad) => ({ ust: 'donuk', alt: /patates|kroket|elma dilim/.test(ad) ? 'patates' : /börek|pizza|mantı|poğaça|milföy|yufka|hamur|simit|açma/.test(ad) ? 'hamur' : varMi(AD.tavuk, ad) || varMi(AD.kofte, ad) || varMi(AD.balik, ad) || /nugget|schnitzel|şinitzel/.test(ad) ? 'et' : /sebze|bezelye|ıspanak|brokoli|fasulye|mısır|bamya|karnabahar|garnitür|enginar/.test(ad) ? 'sebze' : 'diger' });
const DONDURMA = /migros (ekstra )?stick|^mis |gruvi|donmuş|dondurma|algida|golf|panda|kechy|magnum|cornetto|carte d|nogger|maraş|sundae|banana split|mado|max\b|frigola|boom boom|buz parmak|dövme|barrattolino|plombir|sorbe|frigo|granstecco|mitico|kornet|sütlü buz|kids stick|stick (kakao|vanilya|klasik|karadut|matcha)|mövenpick (passion|vanilya)|dondurulmuş tatlı|çilek vanilya kakao|kakao vanilya|vanilya vişne|ekstra çilek mango|^migros vanilya$/;
// Paketli atıştırmalık rafına düşen ama atıştırmalık olmayanlar: içecek, temel gıda, sos, protein tozu, geleneksel tatlı
const ICECEK = /içece[kğ]|[iı]cece[kğ]|süt\b|sütü|ayran|kefir|smoothie|shake|meyve suyu|nektar/;
const TEMEL = /bohnen|beans|kidney|konserve|bezelye|fasulye|nohut|mercimek|bulgur|makarna|spagetti|(^|\s)un(\s|$)|irmik|pirinç(\s|$)(?!patla|ve)/;
const TAKVIYE = /whey|proteini? tozu|protein powder|pea protein|plant based protein|protein blend|protein glow|isolate|kreatin|gainer|bcaa/;
const HELVA = /helva|pişmaniye|pismaniye|cezerye|lokum|loukoum/;
const KURU_MEYVE = /pestil|hurma|kurutulmuş|kuru (mango|kayısı|incir|üzüm|erik|dut)|meyve kurusu/;

// Kafe zincirleri: marka adından alt raf
const ZINCIR = { Starbucks: 'starbucks', 'Kahve Dünyası': 'kahve-dunyasi', 'Simit Sarayı': 'simit-sarayi' };

// Genel yemeklerin elle belirlenen rafı (25 Aralık, kullanıcı: "kategori adam akıllı olmalı", "Peynirde niye tulumba var").
// Ad kuralı sözcük parçasına bakar; yemeğin ne olduğunu bilmez ("barbunya" barbun balığı, "çikolatalı" kola sanılıyordu).
// Kuralın yanlış ya da belirsiz kaldığı genel kayıtlar burada kimliğiyle durur ve kuraldan önce gelir. Her satır: raf → kayıtlar.
// Yeni genel yemek eklenince tests/kategori-genel.test.mjs rafını denetler.
const YER = new Map(Object.entries({
  'kahvalti/yumurta': 'ispanak-pose-yumurta sucuklu-yumurta pastirmali-yumurta kavurmali-yumurta kiymali-yumurta sosisli-yumurta yumurta-rafadan yumurta-kayisi yumurta-cirpma omlet-mantarli',
  'kahvalti/sicak': 'mihlama murtuga pisi krep pankek yumurtali-ekmek french-toast sigara-boregi bal-kaymak-tabagi kahvalti-tabagi',
  'kahvalti/tost': 'tost-kasarli tost-karisik simit-tost ayvalik-tostu avokadolu-ekmek avokado-tost fistik-ezmeli-ekmek bagel-krem-peynirli kruvasan-sandvic',
  'kahvalti/gevrek': 'misir-gevregi misir-gevregi-sutlu chia-puding smoothie-bowl yogurt-bal-ceviz granola-yogurt',
  'kahvalti/yogurt': 'yogurt-tam-yagli yogurt-light suzme-yogurt suzme-yogurt-yagsiz meyveli-yogurt',
  'kahvalti/krem': 'tahin fistik-ezmesi acuka labne krem-peynir krem-peynir-light',
  'ekmek/simit': 'kruvasan kruvasan-peynirli gevrek-kurabiye pogaca-cikolatali tahinli-corek paskalya-coregi boyoz pogaca-kasarli pogaca-zeytinli acma-zeytinli acma-kasarli acma-peynirli acma-cikolatali pogaca-dereotlu kir-pidesi-kiymali kir-pidesi-peynirli kir-pidesi-patatesli',
  'ev/corba': 'karalahana-corbasi yuvalama lebeniye ayran-asi balik-corbasi',
  'ev/et': 'begendili-incik hunkar-begendi et-sote begendili-kofte begendili-kuzu-tandir',
  'ev/sebze': 'firin-patates izgara-sebze zeytinyagli-taze-fasulye zeytinyagli-taze-bakla',
  'ev/bakliyat': 'etli-nohut zeytinyagli-barbunya mercimek-koftesi',
  'ev/pilav': 'kinoa pirinc-haslanmis kremali-tavuklu-makarna',
  'ev/borek': 'kiymali-borek-tava',
  'ev/yoresel': 'kayseri-yaglama keskek tirit karalahana-sarmasi hamsili-pilav perde-pilavi pideli-kofte tokat-kebabi kabak-cicegi-dolmasi anali-kizli icli-kofte testi-kebabi comlek-kebabi',
  'salata/salata': 'portakalli-kinoa mor-lahana-salatasi kisir',
  'salata/bowl': 'guc-kasesi',
  'salata/meze': 'cacik kuru-cacik girit-ezmesi kopoglu cerkez-tavugu topik tarama lakerda levrek-marin mutebbel pembe-sultan kabak-borani zahter-salatasi visneli-sarma haydari humus fava babagannus muhammara atom-meze deniz-borulcesi acili-ezme patlican-salatasi patlican-kozlenmis rus-salatasi rus-salatasi-yogurtlu kozlenmis-biber-salatasi semizotu-salatasi havuc-salatasi-yogurtlu ahtapot-salatasi tursu humus-havuc-tabagi',
  'fastfood/kebap': 'adana-kebap urfa-kebap kuzu-sis ciger-sis cag-kebabi cop-sis sis-kofte patlican-kebap doner-et doner-tavuk iskender tavuk-sis kanat-porsiyon pirzola-porsiyon kofte-porsiyon',
  'fastfood/sokak': 'nohutlu-tavuklu-pilav kofte-ekmek kokorec misir-koçan-koz sosisli-sandvic kestane-kebap cig-kofte-durum',
  'fastfood/dunya': 'ramen kori-soslu-tavuk tavuk-tikka-masala butter-chicken kung-pao-tavuk',
  'tatli/serbetli': 'tulumba peynir-tatlisi sutlu-nuriye sambali kunefe-dondurmali',
  'tatli/sutlu': 'zerde hosmerim irmik-tatlisi krem-sokola',
  'tatli/pasta': 'snickers-pasta paris-brest pasta-dondurma elmali-turta milfoy',
  'tatli/kek': 'kek havuclu-kek islak-kek mermer-kek limonlu-kek portakalli-kek cevizli-kek muzlu-kek elmali-kek yogurtlu-kek tahinli-kek yulafli-kek tava-keki pandispanya muffin-cikolatali muffin-yabanmersini cupcake madlen kek-glutensiz muffin-sade muffin-muzlu muffin-kepekli muffin-limonlu muffin-frambuazli muffin-havuclu muffin-hindistan banana-bread limonlu-hashasli-kek findikli-kek-dilim elmali-tarcinli-kek cake-pop brownie brownie-beyaz-cikolatali brownie-cevizli brownie-fit red-velvet-cupcake',
  'tatli/kurabiye': 'red-velvet-cookie',
  'tatli/hamur': 'ay-coregi cevizli-corek donut berliner kruvasan-cikolatali kruvasan-sade kruvasan-bademli kruvasan-cilekli kruvasan-fistikli cruffin cinnamon-roll tarcinli-rulo scone scone-uzumlu donut-cilekli donut-cikolatali donut-karamelli',
  'tatli/waffle': 'waffle waffle-sade waffle-muzlu-cikolatali krep-cikolatali krep-muzlu krep-meyveli pankek-akcaagac pankek-meyveli pankek-cikolatali pankek-protein',
  'tatli/helva': 'irmik-helvasi un-helvasi tahin-helvasi lokum lokum-fistikli kaymakli-lokum pismaniye cezerye kestane-sekeri cevizli-sucuk badem-ezmesi fistik-ezmesi-tatli',
  'icecek/meyve-suyu': 'smoothie-muz smoothie-tropikal',
  'icecek/sut': 'milkshake',
  'icecek/enerji': 'sporcu-icecegi',
  'icecek/cay': 'kusburnu-cayi kombucha',
  'icecek/kahve': 'affogato frappe-karamel',
  'icecek/alkol': 'bira raki sarap-kirmizi sarap-beyaz',
  'atistirmalik/kuruyemis': 'antep-fistigi yer-fistigi leblebi-tuzlu ay-cekirdegi',
  'atistirmalik/cikolata': 'cikolata-sutlu cikolata-bitter',
  'atistirmalik/bar': 'enerji-topu',
  'meyve/meyve': 'uzum erik trabzon-hurmasi frenk-uzumu frenk-uzumu-siyah uzum-siyah uzum-yesil uzum-kirmizi can-erigi',
  'meyve/kuru': 'elma-cipsi muz-cipsi hurma hurma-medjool goji-uzumu',
  'meyve/sebze': 'sebze-cubuklari',
  'sarkuteri/sarkuteri': 'hindi-fume kavurma salam-fistikli salam-tavuk salam-macar sosis-kokteyl jambon-dana dana-fume',
  // Çiğ malzemenin yeri yalnız adı içindir: raflara girmez (agacKur, foods.js PISMEMIS)
  'tahil/diger': 'dana-kiyma-cig dana-kusbasi-cig tavuk-gogsu-cig tavuk-but-cig hindi-gogsu-cig hamsi-cig mezgit-cig somon-cig karides-cig',
  'tahil/un': 'nohut-unu tel-kadayif',
  'diger/yag': 'krema',
  'diger/sos': 'seker',
}).flatMap(([y, l]) => l.split(' ').map((id) => [id, y.split('/')])));

// Pişirmeden yenen ya da suyla hazır olan tahıl ürünü "tahıl" adında bir rafta kalmaz (o raf derleme): noodle ve taze makarna hazır yemeğe, tohum kuruyemişe
const hazirTahil = (y, ad, b) => (y.ust !== 'tahil' || pismemis(b) ? y : /chia|keten/.test(ad) ? { ust: 'atistirmalik', alt: 'kuruyemis' } : /freeze/.test(ad) ? { ust: 'meyve', alt: 'kuru' } : /filiz/.test(ad) ? { ust: 'diger', alt: 'konserve' } : { ust: 'hazir', alt: 'makarna' });
// Derleme raflar: kaydın asıl yerinin yanında bir de burada görünür. Kahvaltılık'ta peynir, şarküteri ve hamur işi yalnız genel yemeklerden (markalılar kendi rafında)
const KAHVALTI_BOREK = /börek|böreği|gözleme/;
export function derlemeYeri(b, y) {
  const r = `${y.ust}/${y.alt}`, ad = kucuk(b.ad), paketli = b.barkod !== undefined;
  if (!paketli && r === 'sarkuteri/peynir') return ['kahvalti', 'peynir'];
  if (!paketli && r === 'sarkuteri/sarkuteri') return ['kahvalti', 'sarkuteri'];
  if (!paketli && (r === 'ekmek/simit' || (r === 'ev/borek' && KAHVALTI_BOREK.test(ad)))) return ['kahvalti', 'hamur'];
  if (r === 'ev/pilav' || r === 'hazir/makarna') return ['tahil', MAKARNA.test(ad) || /mantı|risotto|gnocchi|fettuccine|karbonara|lasagn/.test(ad) && !/risotto/.test(ad) ? 'makarna' : 'pilav'];
  if (r === 'ev/bakliyat') return ['tahil', 'bakliyat'];
  return null;
}
// Birincil yer
export function yerBul(b) {
  const e = b.barkod === undefined ? YER.get(b.id) : PAKET_YER.get(b.id);
  return e ? { ust: e[0], alt: e[1] } : hazirTahil(duzenle(yerBul0(b), kucuk(eskiAd(b)), b), kucuk(eskiAd(b)), b);
}
// Alt raf birleştirmeleri ve yeni kutucuklar (1.20.1)
const SPOR_ICECEK = /whey|protein (shake|içece|drink|milk)|proteinli içecek|sporcu|isotonic|izotonik|powerade|gatorade|amino|bcaa/;
const KREM = /krema|nutella|ezme|tahin|kaymak|krem\b|kremi|sürülebilir|çokokrem|kakaolu fındık|fındık kreması|labne/;
function ekmekAlt(ad) { return /simit|poğaça|açma|kruvasan|çöre[kğ]|pişi|kumru/.test(ad) ? 'simit' : /lavaş|yufka|tortilla|dürüm|pide|bazlama|wrap/.test(ad) ? 'lavas' : /galeta|grissini|gevrek ekme|peksimet|wasa|etimek|kraker ekme|rusk/.test(ad) ? 'galeta' : /ekme[kğ]|somun|baget|çavdar|tam buğday|tost/.test(ad) ? 'ekmek' : 'diger'; }
const dondurmaAlt = (ad) => (/stick|çubu[kğ]|magnum|cornetto|külah|kornet|\bmax\b|buz parmak|sandviç|kone|cone/.test(ad) ? 'cubuk' : 'kap');
// Örneklem denetimi düzeltmeleri (1.20.1; her kategoriden 30 rastgele ürün, 480'de ~25 yanlış raf): kuralla doğru rafa
const MAKARNA = /ravioli|tortellini|mantı|makarna|spagett|penne|fusilli|farfalle|rotini|fiyonk|burgu|tagliatelle|linguine|casarecce|pappardelle|şehriye|erişte|lazanya|noodle|kuskus/;
function denetim(y, ad, b) {
  const { ust, alt } = y;
  const paketli = b.barkod !== undefined;
  if (HELVA.test(ad) && /helva/.test(ad) && ust !== 'tatli' && ust !== 'dondurma') return { ust: 'tatli', alt: 'diger' };
  if (ust === 'tatli' && alt === 'dondurma' && /^dondurmalı/.test(ad)) return { ust: 'tatli', alt: 'diger' };
  if (ust === 'kahvalti' && /\bsos(u)?\b|sauce/.test(ad) && !/kahvaltılık sos/.test(ad)) return { ust: 'diger', alt: 'sos' };
  if (ust === 'kahvalti' && /kinoalı|mercimek|bulgur|pirinç/.test(ad) && !/gevre|granola|müsli/.test(ad)) return tahilYeri(ad);
  if (/margarin/.test(ad)) return { ust: 'diger', alt: 'yag' };
  if (ust === 'salata' && /^salatalık/.test(ad)) return { ust: 'meyve', alt: 'sebze' };
  if (ust === 'hazir' && /sauce|\bsos\b/.test(ad)) return { ust: 'diger', alt: 'sos' };
  if ((ust === 'hazir' || ust === 'diger') && /kıtır ekmek|cips/.test(ad)) return { ust: 'atistirmalik', alt: 'cips' };
  if (ust === 'atistirmalik' && !paketli && /koçan|haşlanmış mısır/.test(ad)) return { ust: 'meyve', alt: 'sebze' };
  if (ust === 'tatli' && paketli && /çiko|cikolata|chocolate/.test(ad) && !/pasta|kek|tart|sufle|pudin/.test(ad)) return { ust: 'atistirmalik', alt: 'cikolata' };
  if (ust === 'icecek' && alt === 'diger' && /orman meyve|meyveli|nektar|şeftali|vişne|portakal|elma|kayısı|nar\b|ananas/.test(ad)) return { ust, alt: 'meyve-suyu' };
  if (ust === 'sut' && /\bbeyaz\b/.test(ad) && !/yoğur|pudin|çikolata/.test(ad)) return { ust: 'sarkuteri', alt: 'peynir' };
  if (ust === 'sarkuteri' && alt === 'diger' && /morta?d?e?ll?a|mortedella|kokteyl|kavurma|pastırma|salam|sosis/.test(ad)) return { ust, alt: 'sarkuteri' };
  if (ust === 'meyve' && /protein|\bbar\b|barı/.test(ad)) return { ust: 'atistirmalik', alt: 'bar' };
  if (ust === 'meyve' && alt === 'kuru' && /taze/.test(ad)) return { ust, alt: 'meyve' };
  if (ust === 'tahil' && /ciabatt|sandviç|baget|ekme[kğ]/.test(ad)) return { ust: 'ekmek', alt: ekmekAlt(ad) };
  if (ust === 'tahil' && /gevre[kğ]|cookie|rings|flakes|granola|müsli|crunch|pops\b/.test(ad)) return { ust: 'kahvalti', alt: 'gevrek' };
  if (ust === 'tahil' && (alt === 'diger' || alt === 'un') && MAKARNA.test(ad)) return { ust, alt: 'makarna' };
  if (ust === 'tahil' && alt === 'diger' && /baldo|osmancık|basmati|jasmine|pilavlık|karabuğday/.test(ad)) return { ust, alt: 'pirinc' };
  if (ust === 'diger' && alt === 'salca' && /\bton\b|tuna|somon|sardalya|uskumru/.test(ad)) return { ust, alt: 'konserve' };
  if (ust !== 'kafe' && /peynirli|ıspanaklı|patatesli/.test(ad) && /poğaça|çöre[kğ]|simit|açma/.test(ad)) return { ust: 'ekmek', alt: 'simit' };
  if (ust === 'kahvalti' && /çöre[kğ]|poğaça|simit/.test(ad)) return { ust: 'ekmek', alt: 'simit' };
  if (ust === 'ekmek' && /bruschette|cracker|kraker|chips|cips/.test(ad)) return { ust: 'atistirmalik', alt: 'cips' };
  if (ust === 'atistirmalik' && (alt === 'diger' || alt === 'kuruyemis') && /gün kurusu|kuru (kayısı|erik|incir|üzüm|dut|mango)|kurutulmuş/.test(ad)) return { ust: 'meyve', alt: 'kuru' };
  if (ust === 'atistirmalik' && /cocktail|kokteyl|karışık kuruyemiş/.test(ad)) return { ust, alt: 'kuruyemis' };
  if (ust === 'tatli' && /bounty|\bmars\b|snickers|twix|kitkat|milka|nestle|nestlé|toblerone/.test(ad)) return { ust: 'atistirmalik', alt: 'cikolata' };
  if (ust === 'diger' && alt === 'diger' && /\bton\b|tuna|sardalya|konserve|uskumru/.test(ad)) return { ust, alt: 'konserve' };
  if (ust === 'diger' && alt === 'diger' && /püre|salça/.test(ad)) return { ust, alt: 'salca' };
  return y;
}
function duzenle(y0, ad, b) {
  const y = denetim(y0, ad, b);
  const { ust, alt } = y;
  if (ust === 'atistirmalik') return { ust, alt: { kraker: 'cips', gofret: 'cikolata', kek: 'biskuvi' }[alt] || alt };
  if (ust === 'icecek') return { ust, alt: (alt === 'sut' || alt === 'diger') && SPOR_ICECEK.test(ad) ? 'enerji' : alt };
  if (ust === 'kahvalti' && alt === 'ekmek') return { ust: 'ekmek', alt: ekmekAlt(ad) };
  if (ust === 'kahvalti' && alt === 'recel' && KREM.test(ad)) return { ust, alt: 'krem' };
  if (ust === 'kahvalti' && alt === 'diger' && KREM.test(ad)) return { ust, alt: 'krem' };
  if (ust === 'tatli' && alt === 'dondurma') return { ust: 'dondurma', alt: dondurmaAlt(ad) };
  if (ust === 'donuk') return { ust: 'hazir', alt: 'donuk' };
  if ((ust === 'tahil' || ust === 'kahvalti' || ust === 'atistirmalik') && /ekme[kğ]|simit|lavaş|yufka|tortilla|galeta|grissini|bazlama|baget|wasa|etimek|peksimet|sandviç ekme|hamburger ekme|tost ekme/.test(ad) && !/ekmek kadayıf|kızarmış ekmek cips|kraker/.test(ad)) return { ust: 'ekmek', alt: ekmekAlt(ad) };
  return y;
}
function yerBul0(b) {
  const ad = kucuk(eskiAd(b)), kat = b.kat; // kurallar kısalmamış adla çalışır: "çiğ", "haşlanmış" gibi sözler rafı belirler
  const paketli = b.barkod !== undefined; // js/paketli.js (Open Food Facts ya da market etiketi)
  // Kafe zinciri (yk) ve zincir adı taşıyan genel kayıtlar
  if (b.yk || (b.marka && !paketli)) return { ust: 'kafe', alt: ZINCIR[b.marka] || 'diger' };
  if (TAKVIYE.test(ad) && !/\bbar\b|waffle|pankek|içeceği/.test(ad)) return { ust: 'diger', alt: 'takviye' };
  // Peynir ve şarküteri (genel ve paketli): kendi rafı
  if (!paketli && (varMi(AD.peynir, ad) && !/poğaça|çörek|simit|açma|peynirli|omlet|börek|gözleme|tost|pide|salata|makarna|pizza|cheesecake|kek/.test(ad) || /^(sucuk|salam|sosis|pastırma|jambon)/.test(ad))) return peynirYeri(ad);
  // Manifestin üst grubu (gece partisi): paketli ürünün rafı grupla uyumlu; alt raf yine adından
  if (paketli && b.gr) return grupYeri(b.gr, ad, b);
  if (paketli && kat === 'Baklagil') return tahilYeri(ad);
  if (paketli && kat === 'Ev Yemekleri') return hazirYeri(ad);
  if (paketli && kat === 'Yağ, Sos & Ek') return sosYeri(ad);
  // İçecekler (paketli ve genel)
  if (kat === 'İçecekler' || kat === 'Kahve & Çay') {
    if (!paketli && kat === 'Kahve & Çay' && b.marka) return { ust: 'kafe', alt: ZINCIR[b.marka] || 'diger' };
    const alt = varMi(AD.enerji, ad) ? 'enerji' : varMi(AD.kahve, ad) ? 'kahve' : varMi(AD.cay, ad) ? 'cay' : varMi(AD.sutIcecek, ad) ? 'sut'
      : varMi(AD.gazli, ad) && !/maden|mineral/.test(ad) ? 'gazli' : /maden suyu|mineralli|sparkling|^su\b|kaynak suyu|içme suyu/.test(ad) ? 'su'
        : varMi(AD.meyveSuyu, ad) ? 'meyve-suyu' : kat === 'Kahve & Çay' ? 'cay' : 'diger';
    return { ust: 'icecek', alt };
  }
  if (kat === 'Süt Ürünleri') {
    if (/ayran|kefir|boza|içecek|shot|süt\b|sütü|latte|kakaolu süt|çilekli süt|muzlu süt/.test(ad) && !/yoğur[td]/.test(ad)) return { ust: 'icecek', alt: 'sut' };
    if (varMi(AD.peynir, ad) && !varMi(AD.yogurt, ad)) return peynirYeri(ad);
    const alt = varMi(AD.yogurt, ad) || /quark|kefir/.test(ad) ? 'yogurt' : varMi(AD.puding, ad) ? 'puding' : /süt/.test(ad) ? 'sut' : 'diger';
    return { ust: 'sut', alt };
  }
  if (kat === 'Çorbalar') return { ust: 'ev', alt: 'corba' };
  if (kat === 'Baklagil') return varMi(AD.salata, ad) ? { ust: 'salata', alt: 'salata' } : /çiğ|kuru\)/.test(ad) ? tahilYeri(ad) : { ust: 'ev', alt: 'bakliyat' };
  if (kat === 'Sebze') {
    if (/bowl/.test(ad)) return { ust: 'salata', alt: 'bowl' };
    if (varMi(AD.salata, ad)) return { ust: 'salata', alt: /sossuz|yağsız/.test(ad) ? 'sossuz' : 'salata' };
    return { ust: 'meyve', alt: 'sebze' };
  }
  if (kat === 'Meyve') return { ust: 'meyve', alt: varMi(AD.kuruMeyve, ad) ? 'kuru' : 'meyve' };
  if (kat === 'Ev Yemekleri') {
    const alt = varMi(AD.corba, ad) ? 'corba' : varMi(AD.balik, ad) ? 'balik' : varMi(AD.tavuk, ad) ? 'tavuk' : varMi(AD.pilav, ad) ? 'pilav'
      : varMi(AD.borek, ad) ? 'borek' : varMi(AD.kofte, ad) || /etli|kuzu|dana/.test(ad) ? 'et' : varMi(AD.bakliyat, ad) ? 'bakliyat' : 'sebze';
    return { ust: 'ev', alt };
  }
  if (kat === 'Et, Tavuk & Balık') return { ust: 'ev', alt: varMi(AD.balik, ad) ? 'balik' : varMi(AD.tavuk, ad) ? 'tavuk' : 'et' };
  if (kat === 'Fast Food & Dışarıda') {
    const alt = varMi(AD.burger, ad) ? 'burger' : varMi(AD.pizza, ad) ? 'pizza' : varMi(AD.dunya, ad) ? 'dunya' : varMi(AD.kebap, ad) ? 'kebap' : varMi(AD.sokak, ad) ? 'sokak' : 'diger';
    return { ust: 'fastfood', alt };
  }
  if (kat === 'Ekmek & Tahıl') {
    if (paketli) return { ust: 'kahvalti', alt: varMi(AD.gevrek, ad) ? 'gevrek' : varMi(AD.kraker, ad) ? 'ekmek' : 'ekmek' };
    if (varMi(AD.pilav, ad) && !/çiğ|kuru\)|unu/.test(ad)) return { ust: 'ev', alt: 'pilav' };
    if (varMi(AD.gevrek, ad)) return { ust: 'kahvalti', alt: 'gevrek' };
    if (/çiğ|unu|nişasta|kuru\)|yufka|tel kadayıf/.test(ad)) return tahilYeri(ad);
    return { ust: 'kahvalti', alt: 'ekmek' };
  }
  if (kat === 'Kahvaltılık') {
    if (varMi(AD.borek, ad) && !/simit|poğaça|açma/.test(ad)) return { ust: 'ev', alt: 'borek' };
    if (varMi(AD.peynir, ad) && !varMi(AD.yumurta, ad)) return peynirYeri(ad);
    const alt = varMi(AD.yumurta, ad) ? 'yumurta' : varMi(AD.zeytin, ad) ? 'zeytin' : varMi(AD.recel, ad) ? 'recel'
      : varMi(AD.gevrek, ad) ? 'gevrek' : varMi(AD.ekmek, ad) ? 'ekmek' : 'diger';
    return { ust: 'kahvalti', alt };
  }
  // Paketli atıştırmalık rafına düşen içecek, temel gıda, protein tozu, helva ve kuru meyve
  if (paketli && ['Paketli Atıştırmalık', 'Kuruyemiş & Atıştırmalık', 'Kek & Kurabiye', 'Tatlılar'].includes(kat)) {
    const k = paketliDisi(ad, b);
    if (k) return k;
  }
  // Dondurma (paketli markalar dahil) her zaman tatlılarda
  if (DONDURMA.test(`${kucuk(b.marka)} ${ad}`) && ['Tatlılar', 'Paketli Atıştırmalık', 'Kek & Kurabiye', 'Süt Ürünleri'].includes(kat) && !/gofret|bisküvi|biskuvi|çikolata kaplı bisküvi/.test(ad)) return { ust: 'tatli', alt: 'dondurma' };
  if (kat === 'Tatlılar') {
    if (paketli && !/dondurma|sütlaç|puding|muhallebi|kazandibi|keşkül|supangle|baklava|cheesecake|tiramisu/.test(ad) && !varMi(AD.dondurma, ad)) return { ust: 'atistirmalik', alt: atistirmalikAlt(ad) };
    const alt = varMi(AD.dondurma, ad) ? 'dondurma' : varMi(AD.pasta, ad) ? 'pasta' : varMi(AD.serbetli, ad) ? 'serbetli' : varMi(AD.sutlu, ad) ? 'sutlu' : varMi(AD.kurabiye, ad) ? 'kurabiye' : 'diger';
    return { ust: 'tatli', alt };
  }
  if (kat === 'Kek & Kurabiye') {
    if (paketli) return { ust: 'atistirmalik', alt: atistirmalikAlt(ad, 'kek') };
    return { ust: 'tatli', alt: varMi(AD.pasta, ad) && !/kek/.test(ad) ? 'pasta' : 'kurabiye' };
  }
  if (kat === 'Kuruyemiş & Atıştırmalık') {
    if (!paketli && /^(elma|muz|havuç|salatalık)|sebze çubuk|meyve/.test(ad)) return { ust: 'meyve', alt: 'meyve' };
    if (varMi(AD.kuruMeyve, ad) && !varMi(AD.kuruyemis, ad) && !/cips/.test(ad)) return { ust: 'meyve', alt: 'kuru' };
    return { ust: 'atistirmalik', alt: atistirmalikAlt(ad, 'kuruyemis') };
  }
  if (PAKETLI_KAT.has(kat)) return { ust: 'atistirmalik', alt: atistirmalikAlt(ad) };
  if (kat === 'Yağ, Sos & Ek') return sosYeri(ad);
  return { ust: 'diger', alt: 'diger' };
}
// Grup → üst raf (manifestin `grup` alanı). "Dondurma ve tatlı" ile "Süt ürünleri" içinde içecek ya da dondurma ayrılır.
// Bilinmeyen grup "Diğer"e düşer (Sos, yağ ve konserve › Diğer): kategorisiz ürün kalmaz.
const kahveCay = (ad) => ({ ust: 'icecek', alt: varMi(AD.kahve, ad) ? 'kahve' : 'cay' });
function grupYeri(gr, ad, b) {
  const g = kucuk(gr);
  if (/^atıştırmalık|^atistirmalik/.test(g)) { const k = paketliDisi(ad, b); return k || { ust: 'atistirmalik', alt: atistirmalikAlt(ad) }; }
  if (/dondurulmuş|donuk/.test(g)) return donukYeri(ad);
  if (/dondurma|tatlı/.test(g)) return DONDURMA.test(`${kucuk(b.marka)} ${ad}`) || /dondurma/.test(ad) ? { ust: 'tatli', alt: 'dondurma' } : { ust: 'tatli', alt: varMi(AD.pasta, ad) ? 'pasta' : varMi(AD.sutlu, ad) || /puding/.test(ad) ? 'sutlu' : varMi(AD.serbetli, ad) ? 'serbetli' : varMi(AD.kurabiye, ad) ? 'kurabiye' : 'diger' };
  if (/kahve|çay/.test(g)) return kahveCay(ad);
  if (/^içecek|^icecek/.test(g)) return { ust: 'icecek', alt: varMi(AD.enerji, ad) ? 'enerji' : varMi(AD.gazli, ad) && !/maden|mineral/.test(ad) ? 'gazli' : /maden suyu|mineralli|^su\b|içme suyu/.test(ad) ? 'su' : varMi(AD.sutIcecek, ad) ? 'sut' : varMi(AD.meyveSuyu, ad) ? 'meyve-suyu' : varMi(AD.kahve, ad) ? 'kahve' : varMi(AD.cay, ad) ? 'cay' : 'diger' };
  if (/peynir|şarküteri|sarkuteri/.test(g)) return peynirYeri(ad);
  if (/süt/.test(g)) {
    if (varMi(AD.peynir, ad) && !varMi(AD.yogurt, ad)) return peynirYeri(ad);
    if (/ayran|[iı][çc]ece[kğ]|milk|shot|alpro|bitkisel|mandel|\boat\b/.test(ad) || (/süt\b|sütü/.test(ad) && !/yoğur[td]|puding/.test(ad))) return { ust: 'icecek', alt: 'sut' };
    return { ust: 'sut', alt: varMi(AD.yogurt, ad) || /quark|kefir|skyr|activia|danino|probiyotik|petit|kremala/.test(ad) ? 'yogurt' : varMi(AD.puding, ad) ? 'puding' : 'diger' };
  }
  if (/kahvaltı/.test(g)) return varMi(AD.peynir, ad) && !varMi(AD.yumurta, ad) ? peynirYeri(ad) : { ust: 'kahvalti', alt: varMi(AD.yumurta, ad) ? 'yumurta' : varMi(AD.zeytin, ad) ? 'zeytin' : varMi(AD.recel, ad) ? 'recel' : varMi(AD.gevrek, ad) ? 'gevrek' : varMi(AD.ekmek, ad) ? 'ekmek' : 'diger' };
  if (/yumurta|protein/.test(g)) return TAKVIYE.test(ad) ? { ust: 'diger', alt: 'takviye' } : { ust: 'kahvalti', alt: 'yumurta' };
  if (/ekmek/.test(g)) return { ust: 'kahvalti', alt: varMi(AD.gevrek, ad) ? 'gevrek' : 'ekmek' };
  if (/tahıl|tahil|kuru gıda/.test(g)) return varMi(AD.gevrek, ad) && !/bulgur|pirinç/.test(ad) ? { ust: 'kahvalti', alt: 'gevrek' } : tahilYeri(ad);
  if (/sos|yağ/.test(g)) return sosYeri(ad);
  if (/temel|konserve/.test(g)) {
    if (varMi(AD.kuruyemis, ad) && !/ezme|un\b/.test(ad)) return { ust: 'atistirmalik', alt: 'kuruyemis' };
    if (varMi(AD.gevrek, ad) && !/bulgur|pirinç/.test(ad)) return { ust: 'kahvalti', alt: 'gevrek' };
    const t = tahilYeri(ad);
    return /konserve|haşlanmış|salça|turşu|zeytin|salamura|sos|ketçap|mayonez|yağ\b|garnitür|ton balığı/.test(ad) || t.alt === 'diger' ? sosYeri(ad) : t;
  }
  if (/hazır yemek|hazir yemek/.test(g)) return hazirYeri(ad);
  return { ust: 'diger', alt: 'diger' };
}
function paketliDisi(ad, b = {}) {
  if (TAKVIYE.test(ad) && !/\bbar\b|waffle|pankek|içeceği/.test(ad)) return { ust: 'diger', alt: 'takviye' };
  if (/puding/.test(ad)) return { ust: 'sut', alt: 'puding' };
  if (/protein (milk|coffee|süt|çilek|vanilya)|protein pro|fit protein|proteinli süt/.test(ad)) return { ust: 'icecek', alt: 'sut' };
  if (/mayonez|ketçap|hardal sos|salsa|dip sos/.test(ad)) return { ust: 'diger', alt: 'sos' };
  if (TEMEL.test(ad) && !/patla[kğ]|cips|çerez|kraker|kurabiye|gofret|çikolata/.test(ad)) return /konserve/.test(ad) ? sosYeri(ad) : tahilYeri(ad);
  if (ICECEK.test(ad) && !/çikolata|gofret|bisküvi|kaplı|dondurma|buz\b/.test(ad)) return { ust: 'icecek', alt: /süt|ayran|kefir|protein|badem|hindistan|yulaf|soya|bitkisel|milk/.test(ad) ? 'sut' : 'diger' };
  if (HELVA.test(ad)) return { ust: 'tatli', alt: 'diger' };
  // Porsiyonu mililitreyle yazılı ürün içecektir ("Spor gıdası, 1 şişe (330 ml)")
  if (/\d\s*ml\b/i.test(b.por?.[0]?.[0] || '') && !DONDURMA.test(`${kucuk(b.marka)} ${ad}`)) return { ust: 'icecek', alt: /süt|protein|kefir|ayran|whey|badem|hindistan|yulaf|soya|bitkisel|milk/.test(ad) ? 'sut' : 'diger' };
  // Atıştırmalık rafında 100 g'ı 70 kcal altı: bitki sütü, proteinli içecek (kuruyemiş ya da bisküvi değil)
  if (b.k != null && b.k < 70 && (b.p ?? 0) < 12 && !/cips|kraker|patla[kğ]|jöle|jelly|sakız/.test(ad)) return { ust: 'icecek', alt: 'sut' };
  if (KURU_MEYVE.test(ad)) return { ust: 'meyve', alt: 'kuru' };
  return null;
}
function atistirmalikAlt(ad, varsayilan = 'diger') {
  if (varMi(AD.bar, ad) && !/barbekü|bardak/.test(ad)) return 'bar';
  if (varMi(AD.gofret, ad)) return 'gofret';
  if (varMi(AD.cips, ad) && !/meyve cipsi|elma cipsi/.test(ad)) return 'cips';
  if (varMi(AD.kraker, ad)) return 'kraker';
  if (varMi(AD.biskuvi, ad)) return 'biskuvi';
  if (varMi(AD.kek, ad)) return 'kek';
  if (/çikolata|cikolata/.test(ad) && !/kaplı (badem|fındık|fıstık)/.test(ad)) return 'cikolata';
  if (varMi(AD.seker, ad)) return 'seker';
  if (varMi(AD.kuruyemis, ad)) return 'kuruyemis';
  if (varMi(AD.cikolata, ad)) return 'cikolata';
  return varsayilan;
}

// Varsayılan porsiyon (yemek seçicinin ilk porsiyonu) ve onun değerleri
export const porsiyon = ilkPorsiyon;
export const porsiyonKcal = (b) => Math.round((b.k * porsiyon(b).g) / 100);

// Sağlıklı atıştırmalık rafı (ikincil): atıştırmalık, kuruyemiş, meyve ya da süt ürünü; bir porsiyonu ≤ 250 kcal; şekeri
// 100 g'da ≤ 15 g; protein ya da lif yüksek ya da porsiyonu hafif. Alt raf ölçütü: protein ≥ 10 g / 100 g, lif ≥ 6 g / 100 g,
// şeker ≤ 5 g / 100 g, porsiyon < 100 kcal.
const SAGLIK_UST = new Set(['atistirmalik', 'meyve', 'sut']);
export function saglikliAltlar(b, yer = yerBul(b)) {
  if ((!SAGLIK_UST.has(yer.ust) && yer.alt !== 'yogurt') || (yer.ust === 'meyve' && yer.alt === 'sebze')) return [];
  const pk = porsiyonKcal(b);
  if (pk > 250 || pk <= 0 || (b.sk ?? 0) > 15) return [];
  const l = [];
  if (b.p >= 10) l.push('protein');
  if (b.l >= 6) l.push('lif');
  if (b.sk != null && b.sk <= 5) l.push('seker');
  if (pk < 100) l.push('hafif');
  return l.length >= 1 && (b.p >= 10 || b.l >= 6 || (b.sk != null && b.sk <= 5) || yer.ust === 'meyve') ? l : [];
}

// Ağaç: kayıtları raflara dağıtır. Döner { raf: Map(ust → Map(alt → [b])), sayi: Map(ust → n), yer: Map(id → {ust, alt}) }
export function agacKur(besinler) {
  const raf = new Map(UST.map((u) => [u.id, new Map(u.alt.map(([a]) => [a, []]))]));
  const yer = new Map();
  for (const b of besinler) {
    if (pismemis(b)) continue; // çiğ malzeme hiçbir rafta, süzgeçte ve öneride yok
    const y = yerBul(b);
    const r = raf.get(y.ust);
    (r.get(y.alt) || r.get('diger') || [...r.values()].at(-1)).push(b);
    yer.set(b.id, y);
    const d = derlemeYeri(b, y); if (d) raf.get(d[0]).get(d[1]).push(b);
    for (const a of saglikliAltlar(b, y)) raf.get('saglikli').get(a).push(b);
  }
  const sayi = new Map([...raf].map(([u, m]) => [u, u === 'saglikli' ? new Set([...m.values()].flat()).size : [...m.values()].reduce((t, l) => t + l.length, 0)]));
  return { raf, sayi, yer };
}

// Sıralama: önerilen, kcal artan, protein yüksek, lif yüksek, şeker az. Önerilen: görselli olan önce (kart tanınır), sonra
// doyuruculuk (100 g'da protein ve lifin kaloriye oranı, şeker eksi; 80 kcal altı 80 sayılır: neredeyse kalorisiz içecek
// ya da sebze listeyi kapmasın)
export const SIRALAMA = [['oneri', 'Önerilen'], ['kcal', 'Kalori artan'], ['protein', 'Protein yüksek'], ['lif', 'Lif yüksek'], ['seker', 'Şeker az']];
const cig = (b) => (/\(çiğ/.test(b.ad) ? 1 : 0); // çiğ malzeme önerinin başında durmaz
const doyurma = (b) => (b.p + b.l * 1.5 - (b.sk ?? 0) * 0.3) / Math.max(80, b.k);
export function sirala(l, tur = 'oneri', { gorselVar = (b) => !!b.gt } = {}) {
  const g = new Map();
  const gv = (b) => { if (!g.has(b.id)) g.set(b.id, gorselVar(b) ? 1 : 0); return g.get(b.id); };
  const f = { oneri: (a, b) => cig(a) - cig(b) || gv(b) - gv(a) || doyurma(b) - doyurma(a), kcal: (a, b) => porsiyonKcal(a) - porsiyonKcal(b), protein: (a, b) => b.p - a.p, lif: (a, b) => b.l - a.l, seker: (a, b) => (a.sk ?? 50) - (b.sk ?? 50) }[tur] || (() => 0);
  return [...l].sort((a, b) => f(a, b) || a.ad.localeCompare(b.ad, 'tr'));
}
// Kartta kısa porsiyon: "1 porsiyon (30 g)" yerine "30 g"; "1 paket (33 g)" yerine "1 paket"
export function kisaPorsiyon(b) {
  const ad = porsiyon(b).ad;
  const ic = ad.match(/\(([^)]+)\)/)?.[1];
  if (/^1 porsiyon/i.test(ad) && ic && /\d/.test(ic)) return ic;
  return ad.replace(/\s*\([^)]*\)/g, '').trim() || ad;
}

// Hazır koleksiyonlar (akıllı bölümler): ızgaranın üstünde yatay şerit
export const KOLEKSIYON = [
  // Sağlıklı bir süzgeç (1.20.1): ürünleri zaten birincil raflarında; burada protein ya da lifi yüksek, şekeri az, hafif olanlar
  { id: 'k-saglikli', ad: 'Sağlıklı seçimler', suz: (b, y) => saglikliAltlar(b, y).length > 0, sira: 'oneri' },
  { id: 'k-200', ad: '200 kcal altı atıştırmalık', suz: (b, y) => y.ust === 'atistirmalik' && porsiyonKcal(b) <= 200, sira: 'oneri' },
  { id: 'k-protein', ad: 'Proteinli atıştırmalık', suz: (b, y) => ['atistirmalik', 'sut'].includes(y.ust) && b.p >= 10 && porsiyonKcal(b) <= 300, sira: 'protein' },
  { id: 'k-lif', ad: 'Lifli kahvaltılık', suz: (b, y) => y.ust === 'kahvalti' && b.l >= 4, sira: 'lif' },
  { id: 'k-hafif-tatli', ad: 'Hafif tatlılar', suz: (b, y) => y.ust === 'tatli' && porsiyonKcal(b) <= 200, sira: 'kcal' },
  { id: 'k-sekersiz', ad: 'Şekersiz içecekler', suz: (b, y) => y.ust === 'icecek' && b.sk != null && b.sk <= 0.5 && b.k <= 10, sira: 'kcal' },
];

// Bu öğüne uygun öneriler: öğüne göre raf ve kalan kaloriye sığan (kalan null ise yalnız raf), doyurucu önce
const OGUN_RAF = { kahvalti: ['kahvalti', 'sut', 'sarkuteri'], ogle: ['ev', 'salata', 'fastfood'], aksam: ['ev', 'salata'], ara: ['saglikli', 'meyve', 'sut', 'yogurt'] };
export function ogunOnerisi(besinler, yer, ogun, kalan = null, n = 8, secenek = {}) {
  const raf = new Set(OGUN_RAF[ogun] || OGUN_RAF.ara);
  const sinir = kalan == null ? Infinity : Math.max(80, kalan);
  const l = besinler.filter((b) => {
    const y = yer.get(b.id);
    if (!y) return false; // ağaçta olmayan (çiğ malzeme) öneri değil
    const r = raf.has(y.ust) || raf.has(y.alt) || (raf.has('saglikli') && saglikliAltlar(b, y).length);
    // Ana öğünde genel yemekler (paketli ürün ara öğünde)
    return r && (ogun === 'ara' || b.barkod === undefined) && porsiyonKcal(b) <= sinir && porsiyonKcal(b) >= 30;
  });
  return sirala(l, 'oneri', secenek).slice(0, n);
}

// Raf listesi (kategori sayfası): o rafın (alt yoksa üst kategorinin tamamı) ya da hazır listenin kayıtları, markaya süzülmüş
// ve sıralanmış. besinler: süzülecek kayıtlar (koleksiyon için), ag: agacKur sonucu
// İki sekme (1.20.1, kullanıcı: "ürünler kısmına ayrı yerden erişelim"): Yemekler (genel yemek kayıtları) ve Market ürünleri
// (markalı paketli ürünler ve markasız temel gıda: tahıl, sos ve konserve, süt ve yoğurt, hazır yemek). Her sekme 12 kutucuk.
export const TUR = {
  yemek: ['ev', 'salata', 'fastfood', 'kahvalti', 'tatli', 'kafe', 'meyve', 'icecek', 'atistirmalik', 'ekmek', 'sarkuteri', 'dondurma'],
  urun: ['atistirmalik', 'icecek', 'sut', 'kahvalti', 'sarkuteri', 'ekmek', 'tahil', 'diger', 'hazir', 'dondurma', 'tatli', 'meyve'],
};
const MARKET_GENEL = new Set(['tahil', 'diger', 'sut', 'hazir']);
const marketGenel = (b, y) => MARKET_GENEL.has(y.ust);
export const turUygun = (b, y, tur) => !tur || !y || (tur === 'urun' ? b.barkod !== undefined || marketGenel(b, y) : b.barkod === undefined && !marketGenel(b, y));
const turOnbellek = new WeakMap();
export function turSayi(ag, ust, tur) {
  let m = turOnbellek.get(ag); if (!m) turOnbellek.set(ag, (m = new Map()));
  const k = `${tur}:${ust}`;
  if (!m.has(k)) m.set(k, [...new Set([...(ag.raf.get(ust)?.values() || [])].flat())].filter((b) => turUygun(b, ag.yer.get(b.id), tur)).length);
  return m.get(k);
}
export function rafListesi(ag, besinler, { ust, alt = null, koleksiyon = null, marka = '', sira = 'oneri', tur = null, suzgec = null }, secenek = {}) {
  let l;
  if (suzgec) {
    // Süzgeç sayfası: bütün kayıtlar, seçili süzgeçlerin hepsine uyanlar (sekmeye göre aşağıda)
    l = besinler.filter((b) => { const y = ag.yer.get(b.id); return y && suzgecUygun(b, y, suzgec, secenek); });
  } else if (koleksiyon) {
    const k = KOLEKSIYON.find((x) => x.id === koleksiyon);
    l = k ? besinler.filter((b) => ag.yer.get(b.id) && k.suz(b, ag.yer.get(b.id))) : [];
    if (sira === 'oneri' && k) sira = k.sira;
  } else {
    const r = ag.raf.get(ust);
    l = alt ? r?.get(alt) || [] : [...new Set([...(r?.values() || [])].flat())];
  }
  if (tur) l = l.filter((b) => turUygun(b, ag.yer.get(b.id), tur));
  if (marka) l = l.filter((b) => (b.marka || '') === marka);
  return sirala(l, sira, secenek);
}
// Listedeki markalar, çoktan aza
export function markalar(l) {
  const say = new Map();
  for (const b of l) if (b.marka) say.set(b.marka, (say.get(b.marka) || 0) + 1);
  return [...say].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'));
}

// ---------- Süzgeçler (1.20.1, kullanıcı: "daha güzel menüler süzgeçleri elden geçir") ----------
// Eşikler 100 g (içecekte 100 ml) başınadır ve beslenme beyanı eşiklerine dayanır: Türk Gıda Kodeksi Beslenme ve Sağlık
// Beyanları Yönetmeliği (Resmî Gazete 26.01.2017, 29960) Ek-1 ile AB 1924/2006 Ek'i aynı eşikleri kullanır. "Tuzu yüksek değil"
// için İngiltere FSA ön yüz etiketi rehberi (2016) "yüksek" sınırı (tuz > 1,5 g / 100 g). Kaynaklar docs/saglik/KAYNAKLAR.md
// "Süzgeç ölçütleri" bölümünde. Birden çok süzgeç birlikte seçilince hepsine uyan kayıtlar kalır (VE).
export const siviMi = (b, y) => y?.ust === 'icecek' || (b.por || []).some(([l]) => /\d\s*ml\b|\blitre\b/i.test(l));
const TATLI_RAF = new Set(['tatli', 'dondurma']);
const SEKERLI_ALT = new Set(['cikolata', 'seker', 'biskuvi', 'recel']);
// Şeker bilinmiyorsa (genel yemek kayıtlarının çoğu) tatlı ve şekerleme rafları az şekerli sayılmaz
const azSekerli = (b, y, sinir) => (b.sk != null ? b.sk <= sinir : !TATLI_RAF.has(y.ust) && !SEKERLI_ALT.has(y.alt));
// nova: paketli ürünün NOVA işlenme düzeyi (js/urunDetay.js nv; yüklenmediyse bilinmiyor sayılır)
export function saglikliMi(b, y, { nova } = {}) {
  if (!y || !(b.k >= 0)) return false;
  if (nova && nova(b.id) === 4) return false;
  // İşlenmiş et (salam, sosis, sucuk; Dünya Sağlık Örgütü IARC 2015, grup 1) sayılmaz
  if (y.ust === 'fastfood' || SEKERLI_ALT.has(y.alt) || (y.ust === 'sarkuteri' && y.alt === 'sarkuteri')) return false;
  if (siviMi(b, y)) return b.k <= 20 && azSekerli(b, y, 2.5) && !['gazli', 'enerji'].includes(y.alt);
  const proteinKaynagi = b.k > 0 && (b.p * 4) / b.k >= 0.12;
  const lifKaynagi = !b.lt && b.l >= 3;
  return b.k <= 200 && azSekerli(b, y, 5) && (b.s == null || b.s <= 600) && (proteinKaynagi || lifKaynagi);
}
export const SUZGEC = [
  { id: 'saglikli', ad: 'Sağlıklı', ikon: 'yaprak', renk: 'yesil', suz: saglikliMi,
    kural: 'Ölçülü kalori (100 g’da en çok 200 kcal), az şeker (en çok 5 g), tuzu yüksek değil (en çok 1,5 g) ve protein ya da lif kaynağı; çok işlenmiş (NOVA 4), işlenmiş et (salam, sosis, sucuk), fast food, çikolata, şekerleme ve bisküvi sayılmaz. İçecekte: 100 ml’de en çok 20 kcal ve 2,5 g şeker; gazlı ve enerji içecekleri sayılmaz.' },
  { id: 'protein', ad: 'Yüksek protein', ikon: 'kuvvet', renk: 'mavi', suz: (b) => b.k > 0 && (b.p * 4) / b.k >= 0.2,
    kural: 'Kalorinin en az %20’si proteinden gelir (beslenme beyanında “yüksek protein” eşiği).' },
  { id: 'lif', ad: 'Lif kaynağı', ikon: 'basak', renk: 'amber', suz: (b) => !b.lt && b.l >= 3,
    kural: '100 g’da en az 3 g lif (“lif kaynağı” eşiği). Lif değeri tahmin olan ürün sayılmaz.' },
  { id: 'hafif', ad: 'Düşük kalorili', ikon: 'alev', renk: 'turkuaz', suz: (b, y) => b.k >= 0 && b.k <= (siviMi(b, y) ? 20 : 40),
    kural: '100 g’da en çok 40 kcal; içecekte 100 ml’de en çok 20 kcal (“düşük enerjili” eşiği).' },
  { id: 'sekersiz', ad: 'Şekersiz', ikon: 'kup', renk: 'mor', suz: (b) => b.sk != null && b.sk <= 0.5,
    kural: '100 g ya da 100 ml’de en çok 0,5 g şeker (“şeker içermez” eşiği). Şeker değeri bilinmeyen kayıt sayılmaz.' },
  { id: 'azyag', ad: 'Az yağlı', ikon: 'damla', renk: 'sari', suz: (b, y) => b.f != null && b.f <= (siviMi(b, y) ? 1.5 : 3),
    kural: '100 g’da en çok 3 g yağ; içecekte 100 ml’de en çok 1,5 g (“az yağlı” eşiği).' },
  { id: 'aztuz', ad: 'Az tuzlu', ikon: 'tuz', renk: 'gri', suz: (b) => b.s != null && b.s <= 120,
    kural: '100 g ya da 100 ml’de en çok 0,3 g tuz, yani 120 mg sodyum (“az tuzlu” eşiği).' },
];
export const SUZGEC_BY = new Map(SUZGEC.map((s) => [s.id, s]));
export function suzgecUygun(b, y, secili, ek = {}) {
  return secili.every((id) => SUZGEC_BY.get(id)?.suz(b, y, ek));
}
