// Yemek fotoğrafları kaydı (bağımlılıksız; ilk yüklemede yemek seçici bunu okur, ayrıntı modülü tembel yüklenir).
// Kaynak ve lisans: docs/gorsel/KAYNAKLAR.md. Dosyalar tools/gorsel-hazirla.py ile üretilir.
// Fotoğraflı kayıtlar: img/yemek/<id>.webp. alt: Türkçe açıklama; foto: fotoğrafçı (Pexels); temsili: fotoğraf yemeği birebir göstermiyorsa;
// eksik: eşleşen lisanslı fotoğraf yok, yerine tabak çizimi (KOC_PAKETI §5.2, docs/gorsel/EKSIK.md).
import { YAPAY } from './yapayGorsel.js';
export const YEMEK_GORSELLERI = {
  sutlac: { alt: 'Toprak kâsede fırın sütlaç, üstünde fındık, tam üstten', foto: 'Cafer Caner Şavli' },
  // 1.20.1 ad ve görsel uyumu: adla birebir uyan yeni fotoğraflar; adla uyan görseli olmayan tarifli kayıtlar tabak çizimiyle (EKSIK.md)
  'yulaf-muzlu-cevizli': { alt: 'Beyaz kâsede muzlu, cevizli ve yaban mersinli yulaf lapası, tam üstten', foto: 'Cup of Couple' },
  'ispanakli-yumurta-tava': { dosya: 'ispanakli-yumurta' },
  // 1.20.1 ad ve görsel uyumu: adla uyan temsilî görsel (aynı tür ve tat)
  'gloria-jeans-cheesecake-limonlu': { dosya: 'cheesecake-limonlu' },
  'starbucks-limonlu-cheesecake': { dosya: 'cheesecake-limonlu' },
  'kahve-dunyasi-limonlu-cheesecake': { dosya: 'cheesecake-limonlu' },
  'espressolab-key-lime-cheesecake': { dosya: 'cheesecake-limonlu' },
  'coffy-limonlu-cheesecake': { dosya: 'cheesecake-limonlu' },
  'arabica-limonlu-cheesecake': { dosya: 'cheesecake-limonlu' },
  'gloria-jeans-yaban-mersinli-cheesecake': { dosya: 'cheesecake-yaban-mersinli' },
  'espressolab-oreo-cheesecake': { dosya: 'cheesecake-oreo' },
  'starbucks-banana-bread': { dosya: 'banana-bread' },
  'caribou-banana-bread': { dosya: 'banana-bread' },
  'muzlu-kek': { dosya: 'banana-bread' },
  'caribou-cheesecake-frambuazli': { dosya: 'cheesecake-frambuazli' },
  'starbucks-ahududulu-cheesecake': { dosya: 'cheesecake-frambuazli' },
  'kahve-dunyasi-frambuazli-cheesecake': { dosya: 'cheesecake-frambuazli' },
  'simit-sarayi-frambuazli-cheesecake': { dosya: 'cheesecake-frambuazli' },
  'gloria-jeans-frambuazli-cheesecake': { dosya: 'cheesecake-frambuazli' },
  'coffy-frambuazli-cheesecake': { dosya: 'cheesecake-frambuazli' },
  'arabica-frambuazli-cheesecake': { dosya: 'cheesecake-frambuazli' },
  'starbucks-cilekli-cheesecake-cup': { dosya: 'cheesecake-cilekli' },
  'gloria-jeans-mango-cheesecake': { dosya: 'cheesecake-mango' },
  'starbucks-fit-cookie': { dosya: 'kurabiye-yulafli' },
  'dondurma-kulah': { dosya: 'dondurma-kulah-top' },
  'mado-cevizli-baklava': { dosya: 'cevizli-baklava' },
  'karakoy-gulluoglu-cevizli-baklava': { dosya: 'cevizli-baklava' },
  'sakiz-sekersiz': { dosya: 'sakiz-sekerli' },
  'coffy-havuclu-pasta': { dosya: 'havuclu-kek' },
  // 1.20.1 ad ve görsel uyumu: adla uyan temsilî görsel (aynı tür ve tat)
  'kahve-dunyasi-lotus-cheesecake': { dosya: 'cheesecake-lotus' },
  'simit-sarayi-lotuslu-cheesecake': { dosya: 'cheesecake-lotus' },
  'starbucks-elmali-kek': { dosya: 'elmali-tarcinli-kek' },
  'kahve-dunyasi-elmali-tarcinli-kek': { dosya: 'elmali-tarcinli-kek' },
  'elmali-kek': { dosya: 'elmali-tarcinli-kek' },
  // 1.20.1 görselsiz kalmasın: katalogdaki adla uyan görsel (porsiyon, süt ve zincir çeşitleri)
  'starbucks-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'starbucks-kruvasan-cikolatali': { dosya: 'kruvasan-cikolatali' },
  'kahve-dunyasi-kruvasan-peynirli': { dosya: 'kruvasan-cikolatali' },
  'simit-sarayi-kruvasan-cikolatali': { dosya: 'kruvasan-cikolatali' },
  'gloria-jeans-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'caribou-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'espressolab-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'enerji-icecegi-sekersiz': { dosya: 'enerji-icecegi' },
  'yer-fistigi-cig': { dosya: 'yer-fistigi' },
  'gofret-findikli': { dosya: 'gofret' },
  'starbucks-brownie': { dosya: 'brownie' },
  'kahve-dunyasi-brownie': { dosya: 'brownie' },
  'gloria-jeans-brownie': { dosya: 'brownie' },
  'caribou-brownie': { dosya: 'brownie' },
  'espressolab-brownie': { dosya: 'brownie' },
  'starbucks-muffin-yaban-mersinli': { dosya: 'muffin-yabanmersini' },
  'caribou-muffin-yaban-mersinli': { dosya: 'muffin-yabanmersini' },
  'starbucks-muffin-cikolatali': { dosya: 'muffin-cikolatali' },
  'gloria-jeans-muffin-cikolatali': { dosya: 'muffin-cikolatali' },
  'kahve-dunyasi-tiramisu': { dosya: 'tiramisu' },
  'espressolab-tiramisu': { dosya: 'tiramisu' },
  kurabiye: { alt: 'Cam tabakta çikolatalı kurabiyeler, tam üstten', foto: 'Judy Lai' },
  // G4: fotoğrafı henüz bulunmayan tarifli kayıtlar (EKSIK.md); ayrıntı sayfası tabak çizimiyle açılır
  // Tarif malzemeleri (22 Aralık): çiğ hâlin fotoğrafı yok, aynı malzemenin eldeki fotoğrafı temsilî
  'makarna-tam-bugday-cig': { dosya: 'makarna-cig' }, 'nohut-unu': { dosya: 'bugday-unu' }, 'bamya-cig': { dosya: 'bamya-etli' }, 'enginar-cig': { dosya: 'zeytinyagli-enginar' }, 'karides-cig': { dosya: 'karides' },
  // Salatalar (6 Aralık gece)
  'kinoa-salatasi': { alt: 'Beyaz kâsede nohutlu kinoa salatası, tam üstten', foto: 'Mohammed-Ali Hamadache', temsili: true },
  'nohut-salatasi': { alt: 'Beyaz kâsede nohut salatası, tam üstten', foto: 'Cajsa Lilliehook from Portland', lisans: 'CC BY-SA 2.0' },
  'makarna-salatasi': { alt: 'Kâsede ton balıklı makarna salatası, tam üstten', foto: 'Eiliv Aceron' },
  // Ürün seti (otomatik: tools/urun-kayit.py)
  sogan: { alt: 'Soğan, tek ürün', foto: 'Paul Seling', urun: true },
  domates: { alt: 'Domates, tek ürün', foto: 'Frank Schrader', urun: true },
  zeytinyagi: { alt: 'Zeytinyağı, tek ürün', foto: 'Polina Tankilevitch', urun: true },
  tuz: { alt: 'Tuz, tek ürün', foto: 'Monstera Production', urun: true },
  'limon-suyu': { alt: 'Limon suyu, tek ürün', foto: 'Yiğit Can Özay', urun: true },
  'bugday-unu': { alt: 'Buğday unu (beyaz), tek ürün', foto: 'Tara Winstead', urun: true },
  'yesil-biber': { alt: 'Yeşil biber (sivri/çarliston), tek ürün', foto: 'Munawar Hussain', urun: true },
  sarimsak: { alt: 'Sarımsak, tek ürün', foto: 'Татьяна Довгополик', urun: true },
  maydanoz: { alt: 'Maydanoz, tek ürün', foto: 'alleksana', urun: true },
  'patates-cig': { alt: 'Patates (çiğ), tek ürün', foto: 'Bruno Scramgnon', urun: true },
  'patlican-cig': { alt: 'Patlıcan (çiğ), tek ürün', foto: 'Burak The Weekender', urun: true },
  salatalik: { alt: 'Salatalık, tek ürün', foto: 'kaboompics', urun: true },
  kabak: { alt: 'Kabak (çiğ/haşlanmış), tek ürün', foto: 'Rahime Gül', urun: true },
  'kirmizi-biber': { alt: 'Kırmızı biber (kapya), tek ürün', foto: 'Екатерина', urun: true },
  seker: { alt: 'Şeker (toz/küp), tek ürün', foto: 'Irma Sjachlan', urun: true },
  'pirinc-cig': { alt: 'Pirinç (çiğ), tek ürün', foto: 'Waskyria Miranda', urun: true },
  'yogurt-tam-yagli': { alt: 'Yoğurt (tam yağlı), tek ürün', foto: 'mustafa türkeri', urun: true },
  havuc: { alt: 'Havuç, tek ürün', foto: 'Dziana Hasanbekava', urun: true },
  marul: { alt: 'Marul / yeşillik, tek ürün', foto: 'This Life\'s Illusions', urun: true },
  dereotu: { alt: 'Dereotu, tek ürün', foto: 'Polina Tankilevitch', urun: true },
  ceviz: { alt: 'Ceviz içi, tek ürün', foto: 'kaboompics', urun: true },
  'nohut-cig': { alt: 'Nohut (çiğ, kuru), tek ürün', foto: 'Paula Berken', urun: true },
  mantar: { alt: 'Mantar (çiğ/haşlanmış), tek ürün', foto: 'alleksana', urun: true },
  'ispanak-cig': { alt: 'Ispanak (çiğ), tek ürün', foto: 'Bogdan Krupin', urun: true },
  'kirmizi-mercimek-cig': { alt: 'Kırmızı mercimek (çiğ, kuru), tek ürün', foto: 'MART PRODUCTION', urun: true },
  'makarna-cig': { alt: 'Çiğ spagetti demeti', foto: 'Polina Tankilevitch', urun: true },
  'pirinc-haslanmis': { alt: 'Kâsede haşlanmış pirinç, tam üstten', foto: 'Robert Moutongoh', urun: true },
  elma: { alt: 'Elma, tek ürün', foto: 'mali maeder', urun: true },
  muz: { alt: 'Muz, tek ürün', foto: 'wutthichai charoenburi', urun: true },
  portakal: { alt: 'Portakal, tek ürün', foto: 'Hanna Pad', urun: true },
  mandalina: { alt: 'Mandalina, tek ürün', foto: 'Daniel Lee', urun: true },
  greyfurt: { alt: 'Greyfurt, tek ürün', foto: 'Liana Horodetska', urun: true },
  karpuz: { alt: 'Karpuz, tek ürün', foto: 'Rodion Kutsaiev', urun: true },
  kavun: { alt: 'Kavun, tek ürün', foto: 'kaboompics', urun: true },
  uzum: { alt: 'Üzüm, tek ürün', foto: 'ready made', urun: true },
  cilek: { alt: 'Çilek, tek ürün', foto: 'kaboompics', urun: true },
  kiraz: { alt: 'Kiraz, tek ürün', foto: 'Lisa Fotios', urun: true },
  visne: { alt: 'Vişne, tek ürün', foto: 'Veronika Kozlova', urun: true, temsili: true },
  armut: { alt: 'Armut, tek ürün', foto: 'Evgeniy Alekseyev', urun: true },
  incir: { alt: 'İncir (taze), tek ürün', foto: 'Tijana Drndarski', urun: true },
  kayisi: { alt: 'Kayısı (taze), tek ürün', foto: 'kaboompics', urun: true },
  erik: { alt: 'Erik, tek ürün', foto: 'Polina Tankilevitch', urun: true },
  kivi: { alt: 'Kivi, tek ürün', foto: 'César Guel', urun: true },
  nar: { alt: 'Nar, tek ürün', foto: 'Gustavo Fring', urun: true },
  hurma: { alt: 'Hurma, tek ürün', foto: 'Ebru DOĞAN', urun: true },
  'kuru-incir': { alt: 'Kuru incir, tek ürün', foto: 'Vural Yavas', urun: true },
  findik: { alt: 'Fındık, tek ürün', foto: 'Engin Akyurt', urun: true },
  badem: { alt: 'Badem, tek ürün', foto: 'Gantas Vaičiulėnas', urun: true },
  'antep-fistigi': { alt: 'Antep fıstığı (kavrulmuş, tuzlu), tek ürün', foto: 'paul wence', urun: true },
  'karisik-kuruyemis': { alt: 'Karışık kuruyemiş, tek ürün', foto: 'Ilona Jurtschenko-Roelofs', urun: true },
  'kabak-cekirdegi': { alt: 'Kabak çekirdeği (içi), tek ürün', foto: 'Vie Studio', urun: true },
  cips: { alt: 'Patates cipsi, tek ürün', foto: 'icon0 com', urun: true },
  biskuvi: { alt: 'Bisküvi (sade/petibör), tek ürün', foto: 'Леся Терехова', urun: true, temsili: true },
  'pirinc-patlagi': { alt: 'Pirinç patlağı, tek ürün', foto: 'Eva Bronzini', urun: true },
  'protein-bar': { alt: 'Protein bar, tek ürün', foto: 'Towfiqu barbhuiya', urun: true, temsili: true },
  'meyve-suyu': { alt: 'Meyve suyu (nektar), tek ürün', foto: 'César O\'neill', urun: true },
  soda: { alt: 'Soda / maden suyu (sade), tek ürün', foto: 'Srattha Nualsate', urun: true },
  bira: { alt: 'Bira, tek ürün', foto: 'Adonyi Gábor', urun: true },
  'sarap-kirmizi': { alt: 'Şarap (kırmızı), tek ürün', foto: 'Alexandru Molnar', urun: true },
  'ton-baligi-suda': { alt: 'Ton balığı konserve (suda, süzülmüş), tek ürün', foto: 'Towfiqu barbhuiya', urun: true },
  roka: { alt: 'Roka, tek ürün', foto: 'Polina Tankilevitch', urun: true },
  brokoli: { alt: 'Brokoli (haşlanmış), tek ürün', foto: 'Sixpath Of Dewa', urun: true },
  karnabahar: { alt: 'Karnabahar (haşlanmış), tek ürün', foto: 'Mustafa Akın', urun: true },
  bezelye: { alt: 'Bezelye (haşlanmış), tek ürün', foto: 'R Khalil', urun: true },
  'misir-haslanmis': { alt: 'Mısır (haşlanmış koçan), tek ürün', foto: 'mackling', urun: true, temsili: true },
  pancar: { alt: 'Pancar (haşlanmış), tek ürün', foto: 'Eva Bronzini', urun: true, temsili: true },
  avokado: { alt: 'Avokado, tek ürün', foto: 'Jessica Lewis thepaintedsquare', urun: true },
  'pirasa-cig': { alt: 'Pırasa (çiğ), tek ürün', foto: 'Larisa P.', urun: true },
  'taze-fasulye-cig': { alt: 'Taze fasulye (çiğ), tek ürün', foto: 'kaboompics', urun: true },
  'lahana-cig': { alt: 'Beyaz lahana (çiğ), tek ürün', foto: 'Markus Winkler', urun: true },
  'balkabagi-cig': { alt: 'Bal kabağı (çiğ), tek ürün', foto: 'Leeloo The First', urun: true, temsili: true },
  'ay-cekirdegi': { alt: 'Ay çekirdeği (tuzlu, içi), tek ürün', foto: 'Nivedha Somasundaram', urun: true },
  kraker: { alt: 'Kraker (tuzlu), tek ürün', foto: 'Edita Brus', urun: true, temsili: true },
  'patlamis-misir': { alt: 'Patlamış mısır (yağlı, tuzlu), tek ürün', foto: 'Srattha Nualsate', urun: true },
  'ayicek-yagi': { alt: 'Ayçiçek yağı, tek ürün', foto: 'Mareefe', urun: true, temsili: true },
  ketcap: { alt: 'Ketçap, tek ürün', foto: 'Teja J', urun: true },
  // Tarif tabağını paylaşan yemekler (img/tarif)
  'firin-nohut': { tarif: 'firin-nohut-cerez' },
  cacik: { tarif: 'cacik' },
  // Malzemesi yemeğin kendisi olan atıştırmalık: tarif vitrininin aynısı (tools/tarif-vitrin.py)
  'elma-fistik-ezmesi': { alt: 'Elma ve fıstık ezmesi, yan yana', foto: 'mali maeder ve ROMAN ODINTSOV', urun: true, kume: true },
  'yulaf-ezmesi': { alt: 'Yulaf ezmesi (kuru), tek ürün', foto: 'Karyna Panchenko', urun: true },
  'mercimek-haslanmis': { alt: 'Siyah tabakta mercimek yemeği, tam üstten', foto: 'Vural Yavas', urun: true, temsili: true },
  'misir-gevregi': { alt: 'Kâsede sütlü mısır gevreği, tam üstten', foto: 'Salah Özil', urun: true },
  'dana-kiyma': { alt: 'Kâsede pişmiş kıyma, tam üstten', foto: 'IARA MELO', urun: true },
  leblebi: { alt: 'Kâsede leblebi, tam üstten', foto: 'Mustafa Akın', urun: true },
  'yer-fistigi': { alt: 'Kâsede kavrulmuş yer fıstığı, tam üstten', foto: 'Elizabeth Ntalalai', urun: true },
  mozzarella: { alt: 'Tabakta taze mozzarella ve domates, tam üstten', foto: 'Manuel Mouzo', urun: true, temsili: true },
  'whey-protein': { alt: 'Ölçü kaşığında protein tozu, tek ürün', foto: 'Towfiqu barbhuiya', urun: true },
  ayva: { alt: 'Yapraklı ayva, tek ürün', foto: 'Sylwester Ficek', urun: true },
  'asma-yapragi-salamura': { alt: 'Asma yaprağı, tek ürün', foto: 'tugay aydın', urun: true },
  'sarap-beyaz': { alt: 'Kadehte beyaz şarap, tek ürün', foto: 'Aurelijus U.', urun: true },
  recel: { alt: 'Kavanozda reçel, tam üstten', foto: 'kaboompics', urun: true },
  'kuru-kayisi': { alt: 'Desenli tabakta gün kurusu kayısı, tam üstten', foto: 'Golboo Maghooli', urun: true },
  'bulgur-cig': { alt: 'Tahta kaşıkta bulgur, tek ürün', foto: 'Victoria Bowers', urun: true },
  raki: { alt: 'Bardakta anasonlu beyaz içecek, tek ürün', foto: 'Charlotte May', urun: true, temsili: true },
  seftali: { alt: 'Kâsede şeftali, tam üstten', foto: 'Sibel Ö.', urun: true },
  'biber-salcasi': { alt: 'Kâsede biber ezmesi ve limon, tam üstten', foto: 'Wahyu Prabowo', urun: true, temsili: true },
  'yesil-mercimek-cig': { alt: 'Kâsede yeşil bakliyat, tam üstten', foto: 'Vie Studio', urun: true, temsili: true },
  'enerji-icecegi': { alt: 'Etiketsiz içecek kutusu, tek ürün', foto: 'Леся Терехова', urun: true, temsili: true },
  gofret: { alt: 'Gofret, tek ürün', foto: 'Jacek Halicki', lisans: 'CC BY-SA 4.0', urun: true },
  hardal: { alt: 'Sos kabında Dijon hardalı, tam üstten', foto: 'Andy Li', lisans: 'CC0', urun: true },
  'cookie-fistik-ezmeli': { alt: 'Beyaz tabakta çatal izli üç fıstık ezmeli kurabiye', foto: 'Aimee Plesa from Springboro OH, USA', lisans: 'CC BY 2.0', urun: true },
  'muffin-sade': { alt: 'Kâğıt kalıbında sade vanilyalı muffin', foto: 'W.carter', lisans: 'CC BY-SA 4.0', urun: true },
  'muffin-frambuazli': { alt: 'Üstünde frambuaz parçaları görünen tek muffin', foto: 'Famartin', lisans: 'CC BY-SA 4.0', urun: true },
  'elmali-tarcinli-kek': { alt: 'Mavi tabakta tarçınlı elma dilimli bir kare elmalı kek, üstten', foto: 'Samar Hameed', urun: true },
  'affogato-tatli': { alt: 'Tabaklı beyaz fincanda espresso içinde vanilyalı dondurma (affogato)', foto: 'mohammad khorram', urun: true },
  'kuru-armut': { alt: 'Beyaz kâsede kuru armut dilimleri, üstten', foto: 'Joris Egger', lisans: 'CC BY-SA 3.0', urun: true },
  'banana-bread': { alt: 'Beyaz zeminde cevizli muzlu kek ve iki dilimi, üstten', foto: 'Polina Tankilevitch', urun: true },
  'san-sebastian-cikolatali': { alt: 'Beyaz tabakta üstüne çikolata sos dökülmüş bir dilim San Sebastian cheesecake', foto: 'Melike B', urun: true },
  'brownie-cevizli': { alt: 'Beyaz servis tabağında üstü cevizli bir dilim brownie', foto: 'Ashwin Kumar', urun: true },
  'simit-sarayi-sade-cookie': { alt: 'Beyaz zeminde tek, sade çatlak yüzeyli kurabiye', foto: 'Kate L.', urun: true },
  'simit-sarayi-cikolatali-ekler': { alt: 'Beyaz zeminde çikolata kaplı tek ekler', foto: 'Max Griss', urun: true },
  'cikolatali-bar': { alt: 'Beyaz zeminde üst üste dizilmiş, kesiti görünen karamelli fıstıklı çikolata bar parçaları', foto: 'Polina Tankilevitch', urun: true },
  'tarif-peynirli-ekmek': { alt: 'Açık renk tabakta beyaz peynir ve domatesli tek dilim kızarmış ekmek', foto: 'Roman Odintsov', urun: true },
  'arabica-visneli-brownie': { alt: 'Desenli tabakta vişneli ve beyaz çikolata parçalı bir dilim brownie', foto: 'Arda Kaykısız', urun: true },
  'dondurma-kulah-top': { alt: 'Külahta iki top dondurma, üstünde çikolata sos ve renkli şeker', foto: 'Claudio Ruiz', urun: true },
  'tarif-suzme-kase': { alt: 'Beyaz kâsede yoğurt üstünde dilimlenmiş çilekler, tam üstten', foto: 'elif tekkaya', urun: true },
  'muz-cipsi': { alt: 'Kırmızı tabakta kızarmış yuvarlak muz cipsi, üstten', foto: 'Barthateslisa', lisans: 'CC BY-SA 4.0', urun: true },
  'jole-seker': { alt: 'Beyaz zeminde bir avuç renkli ayıcık jelibon', foto: 'David O\'Hare', lisans: 'CC BY 2.0', urun: true },
  'sakiz-sekerli': { alt: 'Siyah zeminde birkaç beyaz draje sakız', foto: 'Pascua Theus', lisans: 'CC BY-SA 2.5', urun: true },
  draje: { alt: 'Beyaz zeminde bir avuç renkli şeker kaplı draje çikolata', foto: 'Anka Albrecht', lisans: 'CC BY 2.0', urun: true },
  'findikli-cikolata': { alt: 'Bütün fındıklı sütlü çikolata parçaları ve fındıklar', foto: 'Susanne Jutzeler', urun: true },
  'uc-sutlu-pasta': { alt: 'Sütlü şerbetine oturmuş bir dilim üç sütlü pasta, kremalı ve vişneli', foto: 'Cristian Arteaga', urun: true },
  'kartopu-pasta': { alt: 'Hindistan cevizi rendesiyle kaplı bir dilim kartopu pasta', foto: 'Roman Odintsov', urun: true },
  // Ürün seti sonu
  'yogurt-light': { dosya: 'yogurt-tam-yagli' }, // temsilî: aynı görünüş
  'lor-yagsiz': { dosya: 'lor-peyniri' }, // temsilî: aynı görünüş
  'ton-baligi-zeytinyagli': { dosya: 'ton-baligi-suda' }, // temsilî: aynı görünüş
  'tam-bugday-unu': { dosya: 'bugday-unu' }, // temsilî: beyaz un
  'misir-nisastasi': { dosya: 'bugday-unu' }, // temsilî: beyaz un
  'patlamis-misir-sade': { dosya: 'patlamis-misir' }, // temsilî: aynı görünüş
  'taze-fasulye-haslanmis': { dosya: 'taze-fasulye-cig' }, // temsilî: çiğ taze fasulye
  margarin: { dosya: 'tereyagi' }, // temsilî: tereyağı
  'suzme-yogurt': { dosya: 'yogurt-tam-yagli' }, // temsilî: kâsede yoğurt
  'suzme-yogurt-yagsiz': { dosya: 'yogurt-tam-yagli' }, // temsilî: kâsede yoğurt
  'leblebi-tuzlu': { dosya: 'leblebi' }, // temsilî: sade leblebi
  'dana-kiyma-yagsiz': { dosya: 'dana-kiyma' }, // temsilî: orta yağlı kıyma
  yufka: { dosya: 'lavas' }, // temsilî: tabakta lavaş
  kaju: { dosya: 'karisik-kuruyemis' }, // temsilî: karışık kuruyemiş
  'kasar-light': { dosya: 'kasar-peyniri' }, // temsilî: sarı peynir
  'proteinli-puding': { dosya: 'puding' }, // temsilî: çikolatalı puding
  kuskus: { alt: 'Tabakta kuskus, tam üstten', foto: 'HaJunkiyada', lisans: 'CC BY-SA 4.0' },
  'kuru-uzum': { alt: 'Tabakta kuru üzüm, tam üstten', foto: 'Jacek Halicki', lisans: 'CC BY-SA 4.0' },
  mayonez: { alt: 'Cam kâsede mayonez, tam üstten', foto: 'Stacy Spensley', lisans: 'CC BY 2.0' },
  'soya-sosu': { alt: 'Cam kâsede soya sosu, tam üstten', foto: '국립국어원', lisans: 'CC BY-SA 2.0 kr' },
  'domates-salcasi': { alt: 'Kâsede domates salçası, tam üstten', foto: 'Lajmmoore', lisans: 'CC BY-SA 4.0' },
  'kuru-fasulye-cig': { alt: 'Tabakta kuru fasulye, tam üstten', foto: 'Valereee', lisans: 'CC BY-SA 4.0' },
  'mayonez-light': { dosya: 'mayonez' }, // temsilî: mayonez
  'nar-eksisi': { dosya: 'pekmez' }, // temsilî: koyu şurup
  'barbunya-cig': { dosya: 'kuru-fasulye-cig' }, // temsilî: kuru fasulye
  krema: { dosya: 'yogurt-tam-yagli' }, // temsilî: kâsede yoğurt
  semizotu: { dosya: 'roka' }, // temsilî: roka
  // İkinci dalga (17 Aralık): yeni kayıtlar benzer yemeğin fotoğrafını temsilî paylaşır; kafe zinciri ürünlerinde zincir fotoğrafı yok
  'coban-salata-sossuz': { dosya: 'coban-salata' },
  'gavurdagi-salatasi-sossuz': { dosya: 'gavurdagi-salatasi' },
  'sezar-salata-sossuz': { dosya: 'sezar-salata' },
  'ton-balikli-salata-sossuz': { dosya: 'ton-balikli-salata' },
  'kinoa-salatasi-sossuz': { dosya: 'kinoa-salatasi' },
  'mercimek-salatasi-sossuz': { dosya: 'yesil-mercimek-salatasi' },
  'nohut-salatasi-sossuz': { dosya: 'nohut-salatasi' },
  'roka-parmesan-sossuz': { dosya: 'roka-parmesan-salatasi' },
  'mevsim-salata-sossuz': { dosya: 'mevsim-salata' },
  'hellimli-salata-sossuz': { dosya: 'hellimli-salata' },
  'rus-salatasi-yogurtlu': { dosya: 'rus-salatasi' },
  'urfa-porsiyon-pilavli': { dosya: 'adana-porsiyon-pilavli' },
  'akdeniz-salatasi-sossuz': { dosya: 'akdeniz-salatasi' },
  'yunan-salatasi-sossuz': { dosya: 'akdeniz-salatasi' },
  'avokadolu-salata-sossuz': { dosya: 'avokadolu-salata' },
  'tavuklu-salata-sossuz': { dosya: 'tavuklu-salata' },
  'starbucks-cheesecake': { dosya: 'cheesecake' },
  'starbucks-cookie': { dosya: 'kurabiye' },
  'kahve-dunyasi-san-sebastian': { dosya: 'san-sebastian' }, // 1.20.1: ad ve görsel uyumu
  'kahve-dunyasi-cookie': { dosya: 'kurabiye' },
  'simit-sarayi-pogaca-patatesli': { dosya: 'pogaca-sade' },
  'simit-sarayi-su-boregi': { dosya: 'su-boregi' },
  'simit-sarayi-cheesecake': { dosya: 'cheesecake' },
  'simit-sarayi-profiterol': { dosya: 'profiterol' },
  'simit-sarayi-sutlac': { dosya: 'sutlac' },
  'gloria-jeans-cookie': { dosya: 'kurabiye' },
  'gloria-jeans-cheesecake': { dosya: 'cheesecake' },
  'caribou-cookie': { dosya: 'kurabiye' },
  'espressolab-cookie': { dosya: 'kurabiye' },
  'espressolab-san-sebastian': { dosya: 'san-sebastian' }, // 1.20.1: ad ve görsel uyumu
  'mado-kaymakli-dondurma': { dosya: 'dondurma' },
  'mado-fistikli-baklava': { dosya: 'fistikli-baklava' },
  'mado-kunefe': { dosya: 'kunefe' },
  'mado-dondurmali-irmik-helvasi': { dosya: 'irmik-helvasi' },
  'mado-sutlac': { dosya: 'sutlac' },
  'mado-profiterol': { dosya: 'profiterol' },
  // 120/tatli-meyve: meyve ve tatlı görselleri (Wikimedia Commons)
  limon: { alt: 'Bütün ve yarım limonlar, tek ürün', foto: 'André Karwath aka Aka', lisans: 'CC BY-SA 2.5', urun: true },
  'misket-limonu': { alt: 'Bütün ve yarım misket limonu, tek ürün', foto: 'Evan-Amos', lisans: 'CC0', urun: true },
  ananas: { alt: 'Ananas, tek ürün', foto: 'Alvesgaspar', lisans: 'CC BY-SA 3.0', urun: true },
  mango: { alt: 'Mango, tek ürün', foto: 'Rhododendrites', lisans: 'CC BY-SA 4.0', urun: true },
  nektarin: { alt: 'Nektarin, tek ürün', foto: 'Rhododendrites', lisans: 'CC BY-SA 4.0', urun: true },
  bogurtlen: { alt: 'Böğürtlen, tek ürün', foto: 'Ivar Leidus', lisans: 'CC BY-SA 4.0', urun: true },
  ahududu: { alt: 'Ahududu, tek ürün', foto: 'Rhododendrites', lisans: 'CC BY-SA 4.0', urun: true },
  'yaban-mersini': { alt: 'Kâsede yaban mersini, tek ürün', foto: 'Petar Milošević', lisans: 'CC BY-SA 4.0', urun: true },
  'trabzon-hurmasi': { alt: 'Trabzon hurması, tek ürün', foto: 'Rhododendrites', lisans: 'CC BY-SA 4.0', urun: true },
  'ejder-meyvesi': { alt: 'Bütün ve kesilmiş ejder meyvesi, tek ürün', foto: 'SMasters', lisans: 'CC BY-SA 3.0', urun: true },
  lici: { alt: 'Liçi, tek ürün', foto: 'Filo gèn\'', lisans: 'CC BY-SA 4.0', urun: true },
  guava: { alt: 'Guava, tek ürün', foto: 'Amada44', lisans: 'CC BY 3.0', urun: true },
  musmula: { alt: 'Muşmula, tek ürün', foto: 'Amada44', lisans: 'Kamu malı', urun: true },
  yenidunya: { alt: 'Yenidünya, tek ürün', foto: 'Dinkun Chen', lisans: 'CC BY-SA 4.0', urun: true },
  'hindistan-cevizi-taze': { alt: 'Kırılmış taze hindistan cevizi, tek ürün', foto: 'Filo gèn\'', lisans: 'CC BY-SA 4.0', urun: true },
  kumkuat: { alt: 'Kumkuat, tek ürün', foto: 'David R. Tribble', lisans: 'CC BY-SA 3.0', urun: true },
  'yildiz-meyvesi': { alt: 'Bütün ve dilimlenmiş yıldız meyvesi, tek ürün', foto: 'SMasters', lisans: 'CC BY-SA 3.0', urun: true },
  dut: { alt: 'Dalında beyaz dut, tek ürün', foto: 'Famartin', lisans: 'CC BY-SA 4.0', urun: true },
  karadut: { alt: 'Tabakta karadut, tek ürün', foto: 'Fanghong', lisans: 'CC BY 2.5', urun: true },
  papaya: { alt: 'Yarım papaya, tek ürün', foto: 'Judgefloro', lisans: 'CC0', urun: true },
  carkifelek: { alt: 'Yarım çarkıfelek meyveleri, tek ürün', foto: 'Filo gèn\'', lisans: 'CC BY-SA 4.0', urun: true },
  murver: { alt: 'Mürver salkımı, tek ürün', foto: 'AnRo0002', lisans: 'CC0', urun: true },
  kizilcik: { alt: 'Kızılcık, tek ürün', foto: 'AnRo0002', lisans: 'CC0', urun: true },
  'frenk-uzumu': { alt: 'Kırmızı frenk üzümü salkımı, tek ürün', foto: 'AnRo0002', lisans: 'CC0', urun: true },
  'frenk-uzumu-siyah': { alt: 'Siyah frenk üzümü salkımı, tek ürün', foto: 'Paolo Neo', lisans: 'Kamu malı', urun: true },
  alic: { alt: 'Dalında alıç, tek ürün', foto: 'Borealis55', lisans: 'Kamu malı', urun: true },
  kusburnu: { alt: 'Dalında kuşburnu, tek ürün', foto: 'Константинъ Буркут', lisans: 'CC BY-SA 4.0', urun: true },
  pomelo: { alt: 'Bütün ve yarım pomelo, tek ürün', foto: 'Ananda', lisans: 'CC BY-SA 3.0', urun: true },
  'elma-yesil': { alt: 'Yeşil elma (Granny Smith), tek ürün', foto: 'Dmitry Makeev', lisans: 'CC BY-SA 4.0', urun: true },
  'uzum-siyah': { alt: 'Siyah üzüm salkımı, tek ürün', foto: 'USDA', lisans: 'Kamu malı', urun: true },
  'can-erigi': { alt: 'Can eriği, tek ürün', foto: 'Matteo Zandi', lisans: 'CC BY-SA 3.0', urun: true },
  'kuru-mango': { alt: 'Kuru mango dilimleri, tek ürün', foto: 'Pannet', lisans: 'CC BY-SA 4.0', urun: true },
  'goji-uzumu': { alt: 'Goji üzümü, tek ürün', foto: 'OttawaAC', lisans: 'CC BY-SA 3.0', urun: true },
  'kuru-erik': { alt: 'Sarı kuru erik, tek ürün', foto: 'Safa.daneshvar', lisans: 'CC BY-SA 4.0', urun: true },
  'kuru-yaban-mersini': { alt: 'Kuru yaban mersini, tek ürün', foto: 'André Costa (WMSE)', lisans: 'CC BY-SA 3.0', urun: true },
  'dut-pestili': { alt: 'Dut pestili, tek ürün', foto: 'Artvinorganikurunleri', lisans: 'CC BY-SA 4.0', urun: true },
  'kuru-ananas': { alt: 'Kuru ananas halkaları, tek ürün', foto: 'Sebastian Koppehel', lisans: 'CC BY 4.0', urun: true },
  'kuru-visne': { alt: 'Tabakta kuru vişne, tek ürün', foto: 'Geoff', lisans: 'CC BY-SA 3.0', urun: true },
  'meyve-salatasi': { alt: 'Beyaz kâsede meyve salatası, tam üstten', foto: 'Zé Carlos Barretta', lisans: 'CC BY 2.0', urun: true },
  cupcake: { alt: 'Kremalı cupcake\'ler, tek ürün', foto: 'Sergio Suazo', lisans: 'CC0', urun: true },
  // 120/tatli-meyve: meyve çeşitleri, kuru meyve, tatlı ve zincir ürünleri için temsilî fotoğraf (benzer ürün; zincirin kendi fotoğrafı değil)
  'elma-kirmizi': { dosya: 'elma' },
  'elma-golden': { dosya: 'elma' },
  'elma-fuji': { dosya: 'elma' },
  'elma-gala': { dosya: 'elma' },
  'uzum-yesil': { dosya: 'uzum' },
  'uzum-kirmizi': { dosya: 'uzum-siyah' },
  'hurma-medjool': { dosya: 'hurma' },
  'meyve-salatasi-yogurtlu': { dosya: 'meyve-salatasi' },
  'meyve-salatasi-kremali': { dosya: 'meyve-salatasi' },
  'meyve-tabagi': { dosya: 'meyve-salatasi' },
  'profiterollu-pasta': { dosya: 'profiterol' },
  'red-velvet-cupcake': { dosya: 'cupcake' },
  'cookie-bitter': { dosya: 'cookie' },
  'cookie-findikli': { dosya: 'cookie' },
  'cookie-levain': { dosya: 'cookie' },
  'cookie-dolgulu': { dosya: 'cookie' },
  'kruvasan-sade': { dosya: 'kruvasan-cikolatali' },
  'cruffin': { dosya: 'kruvasan-cikolatali' },
  'tart-portekiz': { dosya: 'meyveli-tart' },
  'ekler-beyaz': { dosya: 'ekler' },
  'paris-brest': { dosya: 'ekler' },
  'kunefe-hatay': { dosya: 'kunefe' },
  'kadayif-kunefe-kup': { dosya: 'kunefe' },
  'krep-meyveli': { dosya: 'krep' },
  'pankek-protein': { dosya: 'pankek' },
  'sakizli-muhallebi': { dosya: 'muhallebi' },
  'zerdeli-sutlac': { dosya: 'sutlac' },
  'kis-baklavasi': { dosya: 'fistikli-baklava' },
  'starbucks-tereyagli-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'starbucks-tereyagli-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'starbucks-yuvarlak-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'starbucks-peynirli-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'starbucks-dereotlu-scone': { dosya: 'pogaca-sade' },
  'starbucks-peynirli-simit': { dosya: 'simit' },
  'starbucks-misto-cookie': { dosya: 'cookie' },
  'starbucks-triple-chocolate-cookie': { dosya: 'cookie' },
  'starbucks-dolgulu-ucgen-kurabiye': { dosya: 'kurabiye' },
  'starbucks-mozaik-kek': { dosya: 'mermer-kek' },
  'starbucks-tiramisu': { dosya: 'tiramisu' },
  'starbucks-visneli-kirintili-cheesecake': { dosya: 'cheesecake-visneli' },
  'starbucks-irmikli-portekiz-tart': { dosya: 'meyveli-tart' },
  'starbucks-dort-peynirli-tostie': { dosya: 'tost-karisik' },
  'kahve-dunyasi-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'kahve-dunyasi-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'kahve-dunyasi-dolgulu-cookie': { dosya: 'cookie' },
  'kahve-dunyasi-bitter-dolgulu-cookie': { dosya: 'cookie' },
  'kahve-dunyasi-fit-brownie': { dosya: 'brownie' },
  'kahve-dunyasi-profiterol': { dosya: 'profiterol' },
  'simit-sarayi-san-sebastian': { dosya: 'san-sebastian' },
  'simit-sarayi-tiramisu': { dosya: 'tiramisu' },
  'simit-sarayi-tereyagli-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'simit-sarayi-dereotlu-corek': { dosya: 'pogaca-sade' },
  'gloria-jeans-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'gloria-jeans-triple-chocolate-cookie': { dosya: 'cookie' },
  'gloria-jeans-bask-cheesecake': { dosya: 'san-sebastian' },
  'gloria-jeans-tostie': { dosya: 'tost-karisik' },
  'caribou-cikolatali-muffin': { dosya: 'muffin-cikolatali' },
  'caribou-tiramisu': { dosya: 'tiramisu' },
  'caribou-red-velvet-pasta': { dosya: 'red-velvet' },
  'caribou-profiterol-pasta': { dosya: 'profiterol' },
  'caribou-tart-frutti': { dosya: 'meyveli-tart' },
  'caribou-anne-pogacasi': { dosya: 'pogaca-sade' },
  'espressolab-peynir-dolgulu-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'espressolab-uc-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'espressolab-levain-kuki': { dosya: 'cookie' },
  'espressolab-cilekli-tart': { dosya: 'tart-cilekli' },
  'espressolab-profiterol': { dosya: 'profiterol' },
  'espressolab-izmir-bombasi': { dosya: 'cookie' },
  'espressolab-cookie-brownie': { dosya: 'cookie' },
  'espressolab-philadelphia-cheesecake': { dosya: 'cheesecake' },
  'espressolab-paris-brest': { dosya: 'ekler' },
  'mado-kuru-baklava': { dosya: 'kuru-baklava' },
  'mado-kazandibi': { dosya: 'kazandibi' },
  'mado-cheesecake': { dosya: 'cheesecake' },
  'mado-san-sebastian': { dosya: 'san-sebastian' },
  'mado-ekler-tabagi': { dosya: 'ekler' },
  'mado-tartolet-tabagi': { dosya: 'meyveli-tart' },
  'mado-kavanoz-tiramisu': { dosya: 'tiramisu' },
  'mado-cikolatali-waffle': { dosya: 'waffle' },
  'mado-dovme-dondurma': { dosya: 'dondurma' },
  'coffy-tereyagli-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'coffy-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'coffy-dereotlu-pogaca': { dosya: 'pogaca-sade' },
  'coffy-profiterollu-pasta': { dosya: 'profiterol' },
  'coffy-mozaik-kek': { dosya: 'mermer-kek' },
  'coffy-yaban-mersinli-muffin': { dosya: 'muffin-yabanmersini' },
  'coffy-cikolatali-muffin': { dosya: 'muffin-cikolatali' },
  'coffy-tiramisu': { dosya: 'tiramisu' },
  'coffy-cikolatali-cookie': { dosya: 'cookie' },
  'arabica-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'arabica-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'arabica-jambonlu-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'arabica-san-sebastian': { dosya: 'san-sebastian' },
  'arabica-red-velvet': { dosya: 'red-velvet' },
  'arabica-tiramisu': { dosya: 'tiramisu' },
  'arabica-cookie-drop': { dosya: 'cookie' },
  'arabica-cookie-dark': { dosya: 'cookie' },
  'arabica-mini-panini': { dosya: 'tost-karisik' },
  'ozsut-kazandibi': { dosya: 'kazandibi' },
  'ozsut-firin-sutlac': { dosya: 'sutlac' },
  'ozsut-zerdeli-sutlac': { dosya: 'sutlac' },
  'ozsut-fistikli-muhallebi': { dosya: 'fistikli-muhallebi' },
  'ozsut-sakizli-muhallebi': { dosya: 'muhallebi' },
  'ozsut-profiterol': { dosya: 'profiterol' },
  'ozsut-karamelli-trilece': { dosya: 'trilece' },
  'ozsut-asure': { dosya: 'asure' },
  'ozsut-rituelle': { dosya: 'ekler' },
  'ozsut-tiramisu': { dosya: 'tiramisu' },
  'ozsut-brownie': { dosya: 'brownie' },
  'ozsut-parca-cikolatali-kurabiye': { dosya: 'kurabiye' },
  'ozsut-chocolate-trio-cookie': { dosya: 'cookie' },
  'ozsut-red-velvet-cookie': { dosya: 'red-velvet-cookie' },
  'ozsut-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'ozsut-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'saray-muhallebicisi-tavukgogsu': { dosya: 'tavuk-gogsu-tatlisi' },
  'saray-muhallebicisi-kazandibi': { dosya: 'kazandibi' },
  'saray-muhallebicisi-firin-sutlac': { dosya: 'sutlac' },
  'saray-muhallebicisi-saray-muhallebisi': { dosya: 'muhallebi' },
  'saray-muhallebicisi-ekmek-kadayifi': { dosya: 'kaymakli-ekmek-kadayifi' },
  'saray-muhallebicisi-kunefe': { dosya: 'kunefe' },
  'karakoy-gulluoglu-fistikli-baklava': { dosya: 'fistikli-baklava' },
  'karakoy-gulluoglu-kuru-baklava': { dosya: 'kuru-baklava' },
  'karakoy-gulluoglu-soguk-baklava': { dosya: 'soguk-baklava' },
  'karakoy-gulluoglu-havuc-dilimi': { dosya: 'havuc-dilimi-baklava' },
  'karakoy-gulluoglu-sobiyet': { dosya: 'sobiyet' },
  'karakoy-gulluoglu-midye-baklava': { dosya: 'midye-baklava' },
  'karakoy-gulluoglu-durum-sarma': { dosya: 'fistikli-sarma' },
  'hafiz-mustafa-fistikli-baklava': { dosya: 'fistikli-baklava' },
  'hafiz-mustafa-fistikli-lokum': { dosya: 'lokum-fistikli' },
  'hafiz-mustafa-kunefe': { dosya: 'kunefe' },
  'hafiz-mustafa-kazandibi': { dosya: 'kazandibi' },
  'haci-bekir-gul-lokum': { dosya: 'lokum-fistikli' },
  'haci-bekir-fistikli-lokum': { dosya: 'lokum-fistikli' },
  'cemilzade-fistikli-lokum': { dosya: 'lokum-fistikli' },
  'inci-profiterol': { dosya: 'profiterol' },
  'faruk-gulluoglu-fistikli-baklava': { dosya: 'fistikli-baklava' },
  'faruk-gulluoglu-su-boregi': { dosya: 'su-boregi' },
  'bolulu-hasan-usta-kazandibi': { dosya: 'kazandibi' },
  // 1206: zincir ürünü kendi adındaki yemeğin resmini gösterir (mermer kek simit görünüyordu)
  'kahve-dunyasi-tost-kasarli': { dosya: 'tost-kasarli' },
  'simit-sarayi-kartopu-pasta': { dosya: 'kartopu-pasta' },
  'simit-sarayi-mermer-kek': { dosya: 'mermer-kek' },
  'caribou-marble-kek': { dosya: 'mermer-kek' },
  'espressolab-mermer-kek': { dosya: 'mermer-kek' },
  'saray-muhallebicisi-profiterol': { dosya: 'profiterol' },
  'saray-muhallebicisi-asure': { dosya: 'asure' },
  // 120/tatli-meyve son
};
// Kendi ürettirdiğimiz resimde "temsilî" ve kaynak yazısı yoktur (kullanıcı, 25 Aralık: "hepsi bize ait"); üretimi docs/LISANSLAR.md'de yazar.
// Yapay zekâ ile üretilen tek takım resimler fotoğrafın ve çizimin önündedir (js/yapayGorsel.js); paylaşan kayıt aynı dosyayı kullanır.
const YAPAY_ID = new Set();
for (const [id, [alt, pay = '']] of Object.entries(YAPAY)) {
  YEMEK_GORSELLERI[id] = { alt, yapay: true }; YAPAY_ID.add(id);
  for (const p of pay.split(' ').filter(Boolean)) { YEMEK_GORSELLERI[p] = { dosya: id }; YAPAY_ID.add(p); }
}

// 1.20.1 ad ve görsel uyumu: adla uyan görseli olmayan için uyumsuz görsel kaldırıldı (docs/gorsel/EKSIK.md,
// docs/ara-notlar/120-1-gorsel-uyum.md). "Her meyve fotoğraflı" ve "her hafif tarifin kapağı var" kuralları bunları bekler.
export const GORSEL_BEKLEYEN = new Set(['kalkan-tava']);
// Hazır menü kalemi (js/menuler.js) ya da besin kaydı: küçük görsel yolu. Tarif kaleminde tarifin görseli
// Kalemin görselinde ne var: tarifin vitrin nesneleri ya da tek fotoğraf (bir günün üç öğünü birbirine benzemesin)
const AYNI_KARE = { 'bulgur-pilavi': 'kisir', 'tavuk-kofte': 'izgara-kofte' }; // aynı fotoğraftan kesilmiş iki dosya
const kare = (id) => AYNI_KARE[id] || id;
export const gorselParcalari = (b) => (b?.tarif ? (TARIF_TABAK[b.tarif] && [`tabak:${b.tarif}`]) || TARIF_VITRIN[b.tarif] || (TARIF_GORSELLERI[b.tarif] ? [TARIF_GORSELLERI[b.tarif].foto] : []) : b?.id ? (YEMEK_GORSELLERI[b.id]?.tarif ? gorselParcalari(YEMEK_GORSELLERI[b.id]) : [URETIM_ID.get(b.id) || YEMEK_GORSELLERI[b.id]?.dosya || b.id]) : []).map(kare);
export const kalemGorseli = (b) => (b?.tarif ? tarifGorseli(b.tarif) : yemekGorseli(b?.id))?.kucuk || null;
export const GORSEL_BEKLEYEN_TARIF = new Set([]);

// Kendi üretimimiz görseller (kullanıcı kararı 22 Aralık: ürünlerdeki ambalajsız, tek tip görünüş "uygulamadaki her resim"de; bardak içecekler
// tek tip): içecekler tools/render/icecek.py, tatlı, kek ve sandviçler tools/render/tatli.py, öteki yemekler tools/render/yemek.py ve yemek2.py, ötekiler tools/render/urun.py ile çizilir.
// Küçük img/urun/tur/<ad>.webp (320 px, ürünlerle ortak), kapak img/uretim/<ad>.webp (800 px). Türün genel hâlidir, kapakta "temsilî" yazar.
// Kendi kabı tanıdık içecekler (Türk kahvesi, espresso, cappuccino, salep, boza, bira, şarap) fotoğrafında kalır. ad: [alt metin, 'kayıtlar']
export const URETIM = {
  'icecek-oralet': ['Cam kupada turuncu oralet', 'oralet'],
  'icecek-karisik': ['Bir bardak meyve suyu', 'meyve-suyu'],
  'icecek-soda': ['Bir bardak köpüren maden suyu', 'soda'],
  'icecek-enerji': ['Bir bardak enerji içeceği', 'enerji-icecegi enerji-icecegi-sekersiz'],
  keten: ['Kâsede keten tohumu', 'keten-tohumu'],
  chia: ['Kâsede çiya tohumu', 'chia-tohumu'],
  'cips-misir': ['Üçgen mısır cipsi', 'misir-cipsi'],
  'cubuk-kraker': ['Tuzlu çubuk kraker', 'cubuk-kraker'],
  'biskuvi-cikolatali': ['Üstü çikolata kaplı bisküviler', 'cikolata-kapli-biskuvi'],
  'biskuvi-kremali': ['Kakao kremalı sandviç bisküviler', 'kremali-biskuvi'],
  'kek-kremali': ['Kremalı kakaolu kek', 'paket-kek'],
  'sert-seker': ['Renkli sert şekerler', 'akide-sekeri haci-bekir-akide'],
  marsmelov: ['Marşmelov', 'marshmallow'],
  'patlak-cikolatali': ['Çikolata kaplı tahıl patlağı', 'pirinc-patlagi-cikolatali'],
  'dondurma-cubuk': ['Çikolata kaplı çubuk dondurma', 'dondurma-cubuk'],
  'bar-meyve': ['Hurmalı, kuruyemişli meyve bar', 'meyve-bar'],
  'meyve-topu': ['Hurma ve kuruyemiş topları', 'enerji-topu'],
  'yogurt-meyveli': ['Kâsede orman meyveli yoğurt', 'meyveli-yogurt'],
  'puding-sade': ['Kâsede vanilyalı puding', 'puding-vanilya'],
  'cikolata-dolgulu': ['Dolgulu çikolatalar', 'divan-pralin'],
  'kek-rulo': ['Kremalı rulo kek dilimleri', 'rulo-pasta'],
  'pasta-meyveli': ['Meyveli, kremalı bir dilim yaş pasta', 'yas-pasta meyveli-pasta simit-sarayi-yas-pasta starbucks-meyveli-yaz-pastasi'],
  'pasta-cikolatali': ['Bir dilim çikolatalı pasta', 'cikolatali-pasta karamelli-cikolatali-pasta belcika-cikolatali-pasta kahve-dunyasi-cikolatali-pasta espressolab-cikolatali-pasta starbucks-belcika-cikolatali-pasta kahve-dunyasi-truf-cikolatali-pasta kahve-dunyasi-imza-pasta caribou-cikolatali-pasta arabica-gianduja-cake'],
  'pasta-karamelli': ['Bir dilim karamelli pasta', 'karamelli-pasta kahve-dunyasi-karamelli-cikolatali-pasta'],
  'pasta-frambuazli': ['Bir dilim frambuazlı pasta', 'frambuazli-pasta mado-frambuazli-pasta'],
  'pasta-cilekli': ['Bir dilim çilekli pasta', 'cilekli-pasta cilekli-yas-pasta-butun starbucks-cilekli-pasta'],
  'pasta-fistikli': ['Bir dilim Antep fıstıklı pasta', 'fistikli-pasta fistikli-cilekli-pasta kahve-dunyasi-fistikli-pasta caribou-fistik-ruyasi coffy-fistikli-pasta espressolab-strawberry-pistachio'],
  'pasta-findikli': ['Bir dilim fındıklı pasta', 'findikli-pasta'],
  'pasta-krokanli': ['Bir dilim krokanlı pasta', 'krokanli-pasta mado-krokanli-pasta ozsut-krokanli'],
  'pasta-lotuslu': ['Karamelize bisküvili bir dilim pasta', 'lotuslu-pasta arabica-lotus-pasta'],
  'pasta-kahveli': ['Bir dilim kahveli pasta', 'kahveli-pasta starbucks-kahveli-pasta caribou-latte-pasta simit-sarayi-latte-pasta'],
  'pasta-beyaz-cikolatali': ['Bir dilim beyaz çikolatalı pasta', 'beyaz-cikolatali-pasta'],
  'pasta-kara-orman': ['Vişneli, kremalı bir dilim kara orman pastası', 'kara-orman-pastasi ozsut-karaorman-visne ozsut-karaorman-krokan'],
  'pasta-visneli': ['Bir dilim vişneli pasta', 'visneli-pasta'],
  'pasta-kestaneli': ['Bir dilim kestaneli pasta', 'kestaneli-pasta'],
  'pasta-ananasli': ['Bir dilim ananaslı pasta', 'ananasli-pasta'],
  'pasta-mangolu': ['Bir dilim mangolu pasta', 'mango-pasta'],
  'pasta-orman-meyveli': ['Orman meyveli bir dilim pasta', 'orman-meyveli-pasta gloria-jeans-orman-meyveli-pasta gloria-jeans-yaban-mersinli-pasta'],
  'pasta-balli-cevizli': ['Ballı, cevizli, çok katlı bir dilim pasta', 'balli-cevizli-pasta arabica-balli-cevizli-pasta'],
  'pasta-snickers': ['Karamelli, yer fıstıklı bir dilim pasta', 'snickers-pasta'],
  'pasta-mousse': ['Üç katlı bir dilim çikolatalı mus pasta', 'cikolatali-mousse-pasta kahve-dunyasi-uc-cikolatali-mousse'],
  'pasta-havuclu': ['Kremalı bir dilim havuçlu kek', 'havuclu-kek starbucks-havuclu-kek gloria-jeans-havuclu-kek caribou-havuclu-kek starbucks-vegan-havuclu-kek kahve-dunyasi-havuclu-kek simit-sarayi-havuclu-kek'],
  'pasta-opera': ['Kahveli, çikolatalı bir dilim opera pasta', 'opera-pasta arabica-opera-cake'],
  'cheesecake-sade': ['Bir dilim vanilyalı cheesecake', 'ozsut-vanilyali-cheesecake'],
  'cheesecake-bogurtlenli': ['Bir dilim böğürtlenli cheesecake', 'cheesecake-bogurtlenli'],
  'cheesecake-balkabakli': ['Bir dilim bal kabaklı cheesecake', 'cheesecake-balkabakli starbucks-balkabakli-cheesecake'],
  'cheesecake-cikolatali': ['Bir dilim çikolatalı cheesecake', 'cheesecake-cikolatali starbucks-brownie-cheesecake espressolab-rocher-cheesecake'],
  'cheesecake-kadayifli': ['Kadayıflı bir dilim cheesecake', 'cheesecake-kadayifli simit-sarayi-kadayifli-cheesecake'],
  'brownie-beyaz': ['Beyaz çikolatalı brownie dilimi', 'brownie-beyaz-cikolatali espressolab-beyaz-cikolatali-brownie arabica-beyaz-cikolatali-brownie'],
  'kek-limonlu': ['Limonlu, haşhaşlı kek dilimleri', 'limonlu-kek limonlu-hashasli-kek espressolab-limonlu-hashasli-kek starbucks-limonlu-kek kahve-dunyasi-limonlu-kek'],
  'kek-portakalli': ['Portakallı kek dilimleri', 'portakalli-kek'],
  'kek-cevizli': ['Cevizli kek dilimleri', 'cevizli-kek'],
  'kek-sade': ['Sade kek dilimleri', 'yogurtlu-kek pandispanya'],
  'kek-findikli': ['Fındıklı kek dilimleri', 'findikli-kek-dilim kahve-dunyasi-findikli-dilim-kek'],
  'kek-tahinli': ['Tahinli, susamlı kek dilimleri', 'tahinli-kek'],
  'kek-yulafli': ['Yulaflı kek dilimleri', 'yulafli-kek'],
  'kek-havuclu': ['Havuçlu, cevizli kek dilimleri', 'arabica-balli-havuclu-kek'],
  'rulo-muzlu': ['Muzlu, kremalı rulo pasta dilimleri', 'muzlu-rulo-pasta starbucks-muzlu-rulo-pasta espressolab-muzlu-rulo'],
  'rulo-cilekli': ['Çilekli, kremalı rulo pasta dilimleri', 'cilekli-rulo-pasta'],
  'rulo-cikolatali': ['Kakaolu, kremalı rulo pasta dilimleri', 'starbucks-kitkatli-rulo-pasta'],
  'rulo-matcha': ['Yeşil çaylı, kremalı rulo pasta dilimleri', 'coffy-matcha-rulo'],
  'donut-sekerli': ['Pudra şekerli donutlar', 'donut'],
  'donut-cikolatali': ['Çikolata soslu donutlar', 'donut-cikolatali starbucks-cikolatali-donut'],
  'donut-cilekli': ['Çilek soslu pembe donutlar', 'donut-cilekli starbucks-cilekli-donut espressolab-cilek-dolgulu-donut'],
  'donut-karamelli': ['Karamel soslu donutlar', 'donut-karamelli espressolab-karamel-dolgulu-donut'],
  'donut-findikli': ['Çikolata soslu, fındıklı donutlar', 'espressolab-findikli-donut'],
  berliner: ['Kremalı, pudra şekerli berliner', 'berliner gloria-jeans-berliner'],
  'muffin-muzlu': ['Muzlu muffinler', 'muffin-muzlu'],
  'muffin-kepekli': ['Kepekli muffinler', 'muffin-kepekli'],
  'muffin-limonlu': ['Limonlu, haşhaşlı muffinler', 'muffin-limonlu'],
  'muffin-havuclu': ['Havuçlu, cevizli muffinler', 'muffin-havuclu'],
  'muffin-hindistan': ['Hindistan cevizli muffinler', 'muffin-hindistan coffy-kokinali-muffin'],
  'cupcake-cikolatali': ['Çikolata kremalı kekler', 'caribou-cup-cake'],
  'cake-pop': ['Çikolata kaplı çubuk kek topları', 'cake-pop starbucks-cake-pop'],
  'cookie-fistikli': ['Antep fıstıklı kurabiyeler', 'cookie-fistikli espressolab-fistikli-kuki'],
  'cookie-kakaolu': ['Kakaolu, çikolata parçalı kurabiyeler', 'simit-sarayi-kakaolu-cookie espressolab-kakaolu-levain-kuki'],
  'kurabiye-susamli': ['Susamlı kurabiyeler', 'susamli-kurabiye kurabiye-tuzlu'],
  'kurabiye-tahinli': ['Tahinli, cevizli kurabiyeler', 'tahinli-kurabiye kurabiye-glutensiz'],
  'kurabiye-corekotlu': ['Çörek otlu tuzlu kurabiyeler', 'mahlepli-kurabiye caribou-corek-otlu-kurabiye'],
  magnolia: ['Kâsede bisküvili magnolia', 'magnolia'],
  'magnolia-cilekli': ['Kâsede çilekli magnolia', 'magnolia-cilekli ozsut-cilekli-mag starbucks-cilekli-magnolya'],
  'magnolia-muzlu': ['Kâsede muzlu magnolia', 'magnolia-muzlu ozsut-muzlu-mag starbucks-muzlu-magnolya'],
  supangle: ['Kâsede supangle', 'supangle ozsut-supangle'],
  'krem-sokola': ['Kâsede krem şokola', 'krem-sokola saray-muhallebicisi-krem-sokola'],
  keskul: ['Kâsede bademli keşkül', 'keskul ozsut-keskul saray-muhallebicisi-keskul'],
  'su-muhallebisi': ['Kâsede su muhallebisi', 'su-muhallebisi saray-muhallebicisi-su-muhallebisi'],
  'kup-griye': ['Karamel soslu, fındıklı dondurma kupası', 'kup-griye baylan-kup-griye'],
  'sandvic-tavuklu': ['Tavuklu, marullu sandviç', 'starbucks-sandvic-tavuk gloria-jeans-sandvic-tavuk caribou-sandvic-tavuk espressolab-sandvic-tavuk starbucks-tavuklu-mantarli-sandvic starbucks-tavuklu-pesto-sandvic espressolab-korean-chicken'],
  'baget-tavuklu': ['Tavuklu baget sandviç', 'coffy-tavuklu-baget tavuk-sis-ekmek'],
  'sandvic-hindi': ['Hindi fümeli, peynirli sandviç', 'starbucks-sandvic-hindi kahve-dunyasi-sandvic-hindi starbucks-xl-hindi-fume-sandvic coffy-hindi-fumeli-sandvic simit-sarayi-puf-sandvic'],
  'baget-hindi': ['Hindi fümeli baget sandviç', 'starbucks-hindi-fumeli-baget'],
  'baget-dana': ['Dana fümeli baget sandviç', 'starbucks-dana-fumeli-baget kahve-dunyasi-dana-jambonlu-baget'],
  'ciabatta-dana': ['Etli, pestolu ciabatta', 'espressolab-roastbeef-ciabatta caribou-roast-beef-sandvic'],
  'ciabatta-tavuklu': ['Tavuklu ciabatta', 'gloria-jeans-tavuklu-ciabatta'],
  'baget-mozzarella': ['Mozzarella ve domatesli baget', 'starbucks-sandvic-mozzarella espressolab-sandvic-mozzarella kahve-dunyasi-mozzarellali-baget'],
  'baget-beyaz-peynirli': ['Beyaz peynirli, domatesli baget', 'starbucks-ezine-peynirli-sandvic starbucks-beyaz-peynirli-baget kahve-dunyasi-beyaz-peynirli-sandvic'],
  'sandvic-peynirli': ['Kaşarlı, domatesli sandviç', 'simit-sarayi-sandvic-kasarli starbucks-hashasli-uc-peynirli'],
  'sandvic-ton': ['Ton balıklı sandviç', 'starbucks-sandvic-ton'],
  'bagel-peynirli': ['Krem peynirli bagel', 'bagel-krem-peynirli kahve-dunyasi-uc-peynirli-bagel simit-sarayi-dort-peynirli-bagel gloria-jeans-bagel-sandvic arabica-dort-peynirli-bagel'],
  'corba-hazir': ['Kâsede hazır çorba', 'paket-corba'],
  'salata-sebze-cubuk': ['Kâsede havuç ve salatalık çubukları', 'sebze-cubuklari'],
  edamame: ['Kâsede haşlanmış edamame', 'edamame'],
  ramen: ['Kâsede yumurtalı ramen', 'ramen'],
  'durum-tavuk': ['Tavuklu dürüm, ikiye kesilmiş', 'tavuk-wrap starbucks-wrap-tavuk'],
  'tart-fistikli': ['Antep fıstıklı tartlar', 'tart-fistikli espressolab-fistikli-tart'],
  'tart-seftalili': ['Şeftalili tartlar', 'tart-seftalili starbucks-seftalili-tart'],
  'tart-elmali': ['Elmalı tartlar', 'elmali-turta starbucks-elmali-portekiz-tart'],
  sufle: ['Beyaz kapta çikolatalı sufleler', 'sufle coffy-sufle ozsut-sufle'],
  'sufle-beyaz': ['Beyaz kapta beyaz çikolatalı sufleler', 'sufle-beyaz'],
  'scone-uzumlu': ['Üzümlü scone', 'scone-uzumlu espressolab-uzumlu-scone'],
  'corek-cevizli': ['Cevizli çörekler', 'cevizli-corek'],
  madlen: ['Madlen kekler', 'madlen'],
  'kruvasan-cilekli': ['Çilekli, kremalı kruvasanlar', 'kruvasan-cilekli simit-sarayi-cilekli-kruvasan'],
  'kruvasan-kakaolu': ['Kakao kremalı kruvasanlar', 'paket-kruvasan'],
  'sarma-kaymakli': ['Fıstıklı saray sarması dilimleri', 'saray-sarmasi'],
  'baklava-cikolatali': ['Çikolatalı baklava dilimleri', 'cikolatali-baklava karakoy-gulluoglu-cikolatali-baklava'],
  'ekmek-kadayifi': ['Kaymaklı ekmek kadayıfı dilimleri', 'ekmek-kadayifi kaymakli-ekmek-kadayifi ozsut-ekmek-kadayifi ozsut-asansor bolulu-hasan-usta-kaymakli-ekmek-kadayifi'],
  'peynir-tatlisi': ['Şerbetli peynir tatlıları', 'peynir-tatlisi ozsut-peynir-tatlisi'],
  sobiyet: ['Fıstıklı şöbiyet', 'sobiyet hafiz-mustafa-sobiyet'],
  tavukgogsu: ['Tavukgöğsü tatlısı, tarçınlı', 'tavuk-gogsu-tatlisi mado-tavuk-gogsu ozsut-tavukgogsu bolulu-hasan-usta-tavukgogsu'],
  'ezme-badem': ['Badem ezmesi parçaları', 'badem-ezmesi cemilzade-badem-ezmesi'],
  'ezme-fistik': ['Antep fıstığı ezmesi parçaları', 'fistik-ezmesi-tatli cemilzade-fistik-ezmesi'],
  'kestane-sekeri': ['Kestane şekerleri', 'kestane-sekeri divan-kestane-sekeri'],
  'incir-tatlisi': ['Cevizli, kaymaklı incir tatlısı', 'incir-tatlisi hafiz-mustafa-incir-tatlisi'],
  makadamya: ['Makadamya', 'makadamya'],
  'brezilya-cevizi': ['Brezilya cevizi', 'brezilya-cevizi'],
  'pekan-cevizi': ['Pekan cevizi', 'pekan-cevizi'],
  'kestane-kebap': ['Közlenmiş kestane', 'kestane-kebap'],
  susam: ['Susam', 'susam'],
  'hindistan-rende': ['Rendelenmiş hindistan cevizi', 'hindistan-cevizi-rende'],
  'kuru-dut': ['Kuru dut', 'kuru-dut'],
  'kuru-kizilcik': ['Kuru kızılcık', 'kuru-kizilcik'],
  'kuru-elma': ['Halka kuru elma', 'kuru-elma elma-cipsi'],
  'kuru-seftali': ['Kuru şeftali', 'kuru-seftali'],
  'cig-kuruyemis': ['Karışık çiğ kuruyemiş', 'cig-kuruyemis'],
  falafel: ['Tabakta falafel', 'falafel'],
  'kunefe-cikolatali': ['Tepside çikolatalı künefe', 'kunefe-cikolatali'],
  focaccia: ['Domatesli, zeytinli focaccia', 'starbucks-focaccia'],
  'puf-borek': ['Puf börekler', 'kahve-dunyasi-tavuklu-puf'],
  'puf-tatli': ['Milföy puf hamuru', 'arabica-hindistan-cevizli-puf'],
  'club-sandvic': ['Üç katlı club sandviç', 'club-sandvic caribou-club-sandvic'],
  'simit-tost': ['Kaşarlı simit tost', 'simit-tost simit-sarayi-simit-tost coffy-simit-sandvic'],
  'simit-peynirli': ['Beyaz peynirli, domatesli simit', 'simit-sarayi-simit-arasi-peynir'],
  kumru: ['Kaşarlı, sucuklu kumru', 'arabica-kumru-sandvic'],
  'sandvic-meze': ['Peynir ezmeli, yeşillikli sandviç', 'starbucks-girit-ezmeli-sandvic'],
  'mozaik-pasta': ['Bisküvili mozaik pasta dilimleri', 'mozaik-pasta kahve-dunyasi-mozaik-pasta caribou-mozaik-pasta espressolab-mozaik-pasta coffy-mozaik-pasta arabica-mozaik-pasta ozsut-mozaik-pasta simit-sarayi-mozaik-pasta'],
  'mozaik-fistikli': ['Fıstıklı mozaik pasta dilimleri', 'mado-fistikli-mozaik'],
  'kurabiye-portakalli': ['Portakallı kurabiyeler', 'simit-sarayi-portakalli-kurabiye'],
  'cookie-karamelli': ['Karamelli kurabiyeler', 'coffy-cookie-cups'],
  'truf-karamelli': ['Karamelli çikolata topları', 'arabica-karamelli-truff'],
  'kazandibi-fistikli': ['Fıstıklı kazandibi', 'fistikli-kazandibi ozsut-fistikli-kazandibi'],
  'kabak-dondurmali': ['Dondurmalı kabak tatlısı', 'dondurmali-kabak-tatlisi'],
  'yulaf-bar': ['Ev yapımı yulaf barlar', 'yulaf-bar-ev'],
  'panna-cotta-fistikli': ['Kâsede fıstıklı panna cotta', 'gloria-jeans-fistikli-panna-cotta'],
  'krem-santi': ['Kâsede krem şanti', 'krem-santi'],
  'kahve-surubu': ['Kâsede karamel şurubu', 'kahve-surubu'],
  'kahve-kremasi': ['Kâsede toz kahve kreması', 'kahve-kremasi'],
  'kadayif-tel': ['Çiğ tel kadayıf', 'tel-kadayif'],
  'pamuk-seker': ['Pembe pamuk şeker', 'pamuk-seker'],
  'misir-koz': ['Közlenmiş koçan mısır', 'misir-koçan-koz'],
  'tava-keki': ['Tavada pişen sade kek dilimleri', 'tava-keki'],
  'pasta-dondurma': ['Bir dilim dondurmalı pasta', 'pasta-dondurma'],
  cruffin: ['Çikolatalı cruffin', 'arabica-cruffin'],
};
const URETIM_ID = new Map(Object.entries(URETIM).flatMap(([g, [, l]]) => l.split(' ').map((id) => [id, g])).filter(([id]) => !YAPAY_ID.has(id)));
const uretimGorseli = (g) => ({ alt: URETIM[g][0], render: true, urun: true, temsili: true, kapak: `img/uretim/${g}.webp`, kucuk: `img/urun/tur/${g}.webp` });

// dosya: birebir fotoğrafı olmayan yemek, görünüşü çok yakın başka bir yemeğin fotoğrafını "temsilî" etiketle paylaşır
// (kullanıcı kararı 6 Aralık: benzer yemek, temsilî). Alt metin ve fotoğrafçı o dosyanınki. Kendi üretimimiz görsel varsa o kullanılır.
export const yemekGorseli = (id) => {
  const u = URETIM_ID.get(id);
  if (u) return uretimGorseli(u);
  const g = YEMEK_GORSELLERI[id];
  if (!g) return null;
  if (g.eksik) return { ...g, kapak: null, kucuk: null };
  if (g.tarif) return { ...tarifGorseli(g.tarif), urun: true, temsili: true, vitrin: false };
  const d = g.dosya || id;
  const k = g.dosya ? { ...YEMEK_GORSELLERI[d], ...g, temsili: !YEMEK_GORSELLERI[d].yapay } : g;
  const f = d.replace(/ş/g, 's'); // 'vişne-nektari' kimliği eski, dosya adı düz harfle: paket ve önbellek Türkçe harfte takılmasın
  return { ...k, kapak: `img/yemek/${f}.webp`, kucuk: `img/yemek/k/${f}.webp` };
};
// Ayrıntı sayfası olan kayıtlar: her tarifli kaydın görsel kaydı da var (fotoğraf yoksa ileride yer tutucu; test denetler).
// Yalnız tarif kapağı olan görsel kayıtları (katalogda yemek kaydı yok): ayrıntı sayfası açmaz
const YALNIZ_TARIF = new Set(['yulaf-muzlu-cevizli', 'tarif-peynirli-ekmek', 'tarif-suzme-kase']);
export const AYRINTILI = new Set([...Object.keys(YEMEK_GORSELLERI), ...URETIM_ID.keys()].filter((id) => !YALNIZ_TARIF.has(id)));

// Hafif tariflerin kapakları (G3): tarifler.js id → fotoğraf anahtarı (img/yemek/<anahtar>.webp). Aynı yemeğin
// fotoğrafı paylaşılır; tarif görünüşü fotoğraftan belirgin ayrılıyorsa temsili: true ("temsilî" etiketi).
export const TARIF_GORSELLERI = {
  'zeytinyagli-sarma-hafif': { foto: 'zeytinyagli-sarma' },
  'firin-sutlac-az-sekerli': { foto: 'sutlac' },
  'lavas-lahmacun': { foto: 'lahmacun', temsili: true }, // lavaşla yapılır, fotoğraf klasik lahmacun
  // G3/G4 parti 1: hafif tarifin görünüşü kaydın fotoğrafıyla aynı yemek
  'ev-mantisi-hafif': { foto: 'manti' },
  'cig-kofte-ev': { foto: 'cig-kofte' },
  menemen: { foto: 'menemen' },
  'mercimek-corbasi': { foto: 'mercimek-corbasi' },
  kisir: { foto: 'kisir' },
  'kuru-fasulye': { foto: 'kuru-fasulye' },
  'yulaf-lapasi': { foto: 'yulaf-muzlu-cevizli' }, // muzlu cevizli (1.20.1)
  // parti 2
  'yesil-salata': { foto: 'mevsim-salata', temsili: true }, // limonlu yeşil salata
  'yesil-mercimek': { foto: 'yesil-mercimek-yemegi', temsili: true }, // bulgurlu
  // parti 3
  'ev-tavuk-durum': { foto: 'durum-doner-tavuk' },
  'firin-tavuk': { foto: 'firin-tavuk-sebzeli', temsili: true },
  // G3 kalanlar (6 Aralık gece): birebir fotoğraf yok, görünüşü aynı yemek "temsilî"
  'firin-borek-ispanak': { foto: 'ispanakli-borek', temsili: true }, // lorlu, fırında; fotoğraf peynirli sarma börek
  'biber-dolma-etli': { foto: 'biber-dolma' },
  'firin-mucver': { foto: 'mucver', temsili: true }, // fırında; fotoğraf tavada
  'coban-salata': { foto: 'coban-salata' },
 // yalnız domates ve salatalık
  'tavuk-sis': { foto: 'tavuk-sis', temsili: true }, // yoğurtlu, fırında
  'mercimek-koftesi': { foto: 'mercimek-koftesi' },
  // Salatalar (7 Aralık)
  'tavuk-salata': { foto: 'tavuklu-salata' },
  // Eşlemesi unutulan 51 tarif (7 Aralık): fotoğraflar zaten uygulamada, yalnız bağlanmamıştı (boş tabak çizimi çıkıyordu)
  // Kahvaltı
 // tabakta lor, ekmek, sebze
 // yumurta, peynir, ekmek, sebze
  'ispanakli-yumurta': { foto: 'ispanakli-yumurta' }, // ıspanak yatağında yumurta (1.20.1)
  'lavas-gozleme': { foto: 'gozleme-peynirli', temsili: true }, // lavaşla, ıspanaklı
  // Ana yemek
 // kıymalı
  'taze-fasulye': { foto: 'zeytinyagli-taze-fasulye' },
  'firin-kofte': { foto: 'izgara-kofte', temsili: true }, // fırında, sebzeyle
  'nohut-yemegi': { foto: 'nohut-yemegi' },
  'levrek-bugulama': { foto: 'levrek-bugulama' }, // 1.20.2: buğulama fotoğrafı
  'kiymali-ispanak': { foto: 'ispanak-kiymali' },
  'zeytinyagli-pirasa': { foto: 'zeytinyagli-pirasa' },
  'yayla-corbasi': { foto: 'yayla-corbasi' },
  'barbunya-pilaki': { foto: 'barbunya' },
  'lahana-sarma-etli': { foto: 'lahana-sarmasi' },
  'imam-bayildi-firin': { foto: 'imam-bayildi' },
  'hunkar-hafif': { foto: 'hunkar-begendi' },
  'tas-kebabi-hafif': { foto: 'tas-kebabi' },
  'musakka-firin': { foto: 'musakka' },
  // Ara öğün
 // fırında, tarçınlı
  // Yanına
  'yan-ekmek': { foto: 'tam-bugday-ekmek' },
  'yogurt-kase': { foto: 'yogurt-tam-yagli' },
  'yan-elma': { foto: 'elma' },
  'yan-mandalina': { foto: 'mandalina' },
  'yan-zeytin': { foto: 'yesil-zeytin' },
  'yan-yumurta': { foto: 'haslanmis-yumurta' },
  'yan-peynir': { foto: 'beyaz-peynir' },
  'yan-ayran': { foto: 'ayran' }, // bardakta ayran (URETIM)
  'yan-patates': { foto: 'patates-haslanmis' },
  'yan-muz': { foto: 'muz' },
  'yan-sut': { foto: 'sut-tam-yagli' },
  'yan-ceviz': { foto: 'ceviz' },
  'yan-kayisi': { foto: 'kuru-kayisi' },
  'yan-badem': { foto: 'badem' },

  'peynirli-ekmek': { foto: 'tarif-peynirli-ekmek' }, // 1.20.1
  'suzme-kase': { foto: 'tarif-suzme-kase' }, // 1.20.1
  'cilbir-hafif': { foto: 'cilbir' }, // 1.20.1
  // Tarif genişletmesi (22 Aralık, js/tariflerEk.js): yalnız adla uyuşan fotoğraf; uymayan tarif TARIF_VITRIN'de

  'yumurtali-sebzeli-pilav': { foto: 'kizarmis-pilav', temsili: true }, // fotoğrafta yeşil fasulyeli
  'tavuklu-kasarli-lavas': { foto: 'quesadilla-tavuklu' },
  'etli-taze-fasulye-hafif': { foto: 'etli-taze-fasulye' },
  'etli-bamya-hafif': { foto: 'bamya-etli' },
 // fotoğrafta etsiz
  'kiymali-bezelye-hafif': { foto: 'kiymali-bezelye' },
 // fotoğrafta bezelyeli
  'ev-burgeri': { foto: 'hamburger', temsili: true },
  'firin-hamsi': { foto: 'hamsi-tava', temsili: true }, // fotoğrafta tavada
  'enginar-hafif': { foto: 'zeytinyagli-enginar' },
  'mercimek-salatasi-ev': { foto: 'yesil-mercimek-salatasi' },
  'muzlu-yulaf-kurabiyesi': { foto: 'kurabiye-yulafli' },
  'muhallebi-az-sekerli': { foto: 'muhallebi' },
  'tarcinli-meyve-salatasi': { foto: 'meyve-salatasi' },
  'brokoli-corbasi-hafif': { foto: 'brokoli-corbasi' },
  'domates-corbasi-hafif': { foto: 'domates-corbasi' },
  'mantar-corbasi-hafif': { foto: 'mantar-corbasi' },
  'peynirli-domates-salatasi': { foto: 'akdeniz-salatasi' },
  'pirinc-pilavi-hafif': { foto: 'pirinc-pilavi' },
  'sehriyeli-pilav-hafif': { foto: 'sehriyeli-pilav' },
  'firin-patatesli-sebze': { foto: 'firin-sebze' },
  'firin-patates-baharatli': { foto: 'firin-patates' },
  'yan-portakal': { foto: 'portakal' }, 'yan-armut': { foto: 'armut' }, 'yan-hurma': { foto: 'hurma' }, 'yan-kefir': { foto: 'kefir' },
  'yan-suzme': { foto: 'yogurt-tam-yagli' }, 'yan-lor': { foto: 'lor-peyniri' }, 'yan-findik': { foto: 'findik' }, 'yan-leblebi': { foto: 'leblebi' },
  'sulu-kofte-hafif': { foto: 'sulu-kofte' },
  'cilekli-kefir': { foto: 'smoothie-cilek-muz', temsili: true }, // fotoğrafta çilekli muzlu içecek
  'ton-makarna': { foto: 'makarna-salatasi' },
  'yan-pirinc': { foto: 'pirinc-haslanmis' },
  'ezogelin-hafif': { foto: 'tarhana', temsili: true }, // görünüşü aynı kırmızı çorba
  'nohut-omleti': { foto: 'omlet-sade', temsili: true },
  'firin-falafel': { foto: 'falafel-durum', temsili: true },
  'kozlenmis-patlican-salatasi': { foto: 'babagannus', temsili: true },
  'etli-turlu': { foto: 'turlu' },
};
// Adıyla uyuşan fotoğrafı olmayan pişmiş yemek: yemeğin kendisi tabakta (img/tarif, tools/tarif-tabak.py). Lisanslı pişmiş
// yemek fotoğraflarından kesilen parçalarla kurulur, çiğ malzeme dizilmez; ekranda "temsilî". Kaynak kareler: tools/tarif-tabak-kaynak.json.
export const TARIF_TABAK = {
  'gece-yulafi-elma': 'Kâsede yulaf lapası, elma dilimleri ve ceviz',
  'fistikli-muzlu-yulaf': 'Kâsede yulaf lapası, muz dilimleri ve fıstık ezmesi',
  'kinoa-nohut-salata': 'Kâsede nohutlu kinoa salatası',
  'sebzeli-omlet': 'Tabakta sebzeli omlet, ıspanak ve mantar',
  'protein-omlet': 'Siyah tabakta mantarlı, lorlu omlet',
  'cokelekli-biber': 'Kâsede kızarmış biber, çökelek ve domates',
  'patatesli-yumurta-hafif': 'Tavada patates ve iki yumurta',
  'firin-sebzeli-yumurta': 'Güveçte sebzeli fırın yumurta',
  'humuslu-tost': 'Tahtada humuslu, domatesli iki dilim ekmek',
  'tahinli-muzlu-ekmek': 'Tabakta muz ve tahin pekmezli iki dilim ekmek',
  'peynirli-tost': 'Tabakta ikiye kesilmiş peynirli tost',
  'muzlu-yulaf-pankek': 'Tabakta muzlu pankek',
  'lorlu-yulaf-krep': 'Tabakta lorlu krep',
  'zeytinli-vegan-tabak': 'Tabakta zeytin, salatalık, domates, ceviz ve ekmek',
  'ton-sandvic': 'Tabakta ton balıklı iki dilim ekmek',
  'sahur-tabagi': 'Tabakta haşlanmış yumurta, yoğurt ve hurma',
  'avokadolu-yumurta': 'Tabakta avokadolu, yumurtalı iki dilim ekmek',
  'yumurtali-durum': 'Tahtada yumurtalı lavaş dürüm',
  'klasik-hafif': 'Tabakta yumurta, beyaz peynir, zeytin, domates, salatalık ve ekmek',
  'lorlu-tabak': 'Tabakta lor peyniri, domates, salatalık ve ekmek',
  'firin-karniyarik': 'Güveçte üç karnıyarık',
  'tavuk-sote': 'Tabakta mantarlı, biberli tavuk sote',
  'mantarli-et-sote': 'Desenli tabakta mantarlı et sote',
  'tavuklu-bulgur': 'Kâsede tavuklu bulgur pilavı',
  'bulgur-pilavi': 'Tabakta domatesli bulgur pilavı',
  'firin-somon': 'Tabakta somon, brokoli ve limon',
  'somonlu-bulgur': 'Kâsede bulgur, somon, salatalık ve domates',
  'sebzeli-makarna-tb': 'Tabakta sebzeli, domates soslu makarna',
  'lorlu-ispanakli-makarna': 'Tabakta ıspanaklı, lorlu makarna',
  'tonlu-piyaz': 'Tabakta ton balıklı fasulye piyazı',
  'yumurtali-piyaz': 'Tabakta yumurtalı fasulye piyazı',
  'lavas-pizza': 'Mantarlı, zeytinli ve biberli ince pizza',
  'hindi-sote': 'Tavada biberli hindi sote',
  'yogurtlu-baharatli-tavuk': 'Tabakta baharatlı tavuk, karnabahar ve yoğurt',
  'kiymali-patates-hafif': 'Kâsede kıymalı patates yemeği',
  'kiymali-kapuska': 'Kâsede kıymalı kapuska',
  'izmir-kofte-firin': 'Güveçte domates soslu köfte ve patates',
  'ev-tantunisi': 'Tabakta lavaş içinde tantuni ve limon',
  'mezgit-patates': 'Tabakta fırın balık, patates ve limon',
  'mercimekli-bulgur-pilavi': 'Tabakta mercimekli bulgur pilavı',
  'baharatli-mercimek': 'Kâsede ıspanaklı baharatlı mercimek',
  'karides-guvec-hafif': 'Güveçte domates soslu karides',
  'firin-mevsim-sebze': 'Tepside fırınlanmış mevsim sebzeleri',
  'tavuklu-sebze-corbasi': 'Kâsede tavuklu sebze çorbası',
  'tabule-ev': 'Kâsede maydanozlu, bulgurlu tabule',
  'lahana-salatasi-limonlu': 'Kâsede havuçlu lahana salatası ve limon',
  'yogurtlu-havuc': 'Kâsede yoğurtlu havuç',
  'cacik': 'Kâsede naneli cacık',
  'semizotu': 'Kâsede yoğurtlu semizotu',
  'lorlu-dip': 'Kâsede dereotlu lor, çevresinde salatalık dilimleri',
  'elmali-yogurt': 'Kâsede yoğurt, elma dilimleri ve ceviz',
  'suzme-cevizli': 'Kâsede süzme yoğurt, ceviz ve bal',
  'cilekli-chia': 'Kâsede çilekli chia puding',
  'firin-elma': 'Kâsede cevizli fırın elma',
  'kabak-tatlisi-az-sekerli': 'Tabakta cevizli kabak tatlısı',
  'humus-havuc': 'Tabakta humus ve havuç çubukları',
  'yan-sogus': 'Tabakta söğüş domates ve salatalık',
  'yumurta-salatalik': 'Tabakta haşlanmış yumurta ve salatalık dilimleri',
  'etli-nohut-hafif': 'Güveçte etli nohut yemeği',
  'firin-nohut-cerez': 'Tepside fırınlanmış baharatlı nohut',
  'karnabahar-nohut': 'Tepside fırınlanmış karnabahar ve nohut',
  'nohutlu-ispanak': 'Tavada nohutlu ıspanak',
  'nohutlu-patlican': 'Kâsede domates soslu patlıcan ve nohut',
  'nohutlu-kuskus': 'Kâsede nohutlu kuskus',
  'tavuklu-nohutlu-pilav-ev': 'Kâsede tavuklu, nohutlu pilav',
  'ton-salata': 'Tabakta nohutlu ton balığı salatası',
};
// Çiğ yenen atıştırmalık: yiyeceğin kendisi yan yana (img/tarif, tools/tarif-vitrin.py). Paylaşımlı lisanslı (CC BY-SA) fotoğraf girmez.
export const TARIF_VITRIN = {
  'leblebi-mandalina': ['mandalina', 'leblebi'],
  'kefir-badem': ['badem', 'kefir'],
  'elma-fistik': ['fistik-ezmesi', 'elma'],
  'muzlu-sut-ev': ['sut-tam-yagli', 'muz'],
  'cevizli-hurma': ['hurma', 'ceviz'],
};
const vitrinAd = (id) => (YEMEK_GORSELLERI[id]?.alt || id).replace(/, .*$/, '').toLocaleLowerCase('tr');
const kurulu = (id) => ({ kapak: `img/tarif/${id}.webp`, kucuk: `img/tarif/k/${id}.webp` });
export function tarifGorseli(id) {
  if (TARIF_TABAK[id]) return { alt: `${TARIF_TABAK[id]}, temsilî görsel`, temsili: true, ...kurulu(id) };
  const v = TARIF_VITRIN[id];
  if (v) return { alt: `Yan yana ${v.map(vitrinAd).join(', ')}`, vitrin: true, ...kurulu(id) };
  const t = TARIF_GORSELLERI[id];
  if (t && URETIM_ID.has(t.foto)) return yemekGorseli(t.foto);
  const y = t && YEMEK_GORSELLERI[t.foto];
  if (y?.eksik) return null;
  return y ? { ...y, temsili: !y.yapay && !!(t.temsili || y.temsili), kapak: `img/yemek/${t.foto}.webp`, kucuk: `img/yemek/k/${t.foto}.webp` } : null;
}

// Fotoğrafı olmayan yemekte yer tutucu: tasarımlı tabak çizimi (KOC_PAKETI §5.2; uydurma görsel yok).
export const TABAK_CIZIMI = '<svg class="tabak-cizim" viewBox="0 0 120 100" aria-hidden="true"><circle cx="60" cy="50" r="34" class="tc-dis"/><circle cx="60" cy="50" r="23" class="tc-ic"/><path d="M12 24v52M8 24v10a4 4 0 0 0 8 0V24M108 24c-5 4-6 12-6 18h6v34" class="tc-catal"/></svg>';

// Ayarlar > Hakkında > Fotoğraf kaynakları (KOC_PAKETI §5.2): fotoğrafçılara teşekkür. Tam kayıt docs/gorsel/KAYNAKLAR.md.
// Sayfa başındaki fotoğrafçı yazısı (çok küçük ve silik; lisans gereği adı ve kaynağı yazılır).
// lisans alanı yoksa fotoğraf Pexels'tendir (kaynak alanı varsa oradandır); Wikimedia Commons fotoğraflarında lisans kısa adı yazılır
// (ör. "CC BY-SA 4.0"). CC BY ve CC BY-SA değişikliğin belirtilmesini ister: zemini ayırıp ışığı eşitlediğimiz için "değiştirildi".
const ccMi = (g) => /^CC BY/.test(g?.lisans || '');
export const fotoYeri = (g) => (g.lisans ? 'Wikimedia' : g.kaynak || 'Pexels');
export const fotoAltyazi = (g) => (g?.foto ? `Fotoğraf: ${g.foto}, ${fotoYeri(g)}${g.lisans ? `, ${g.lisans}` : ''}${ccMi(g) ? ', değiştirildi' : ''}` : '');
// "CC BY-SA 4.0" → creativecommons.org/licenses/by-sa/4.0/ ("CC BY-SA 2.0 kr" ülke uyarlaması)
export const lisansAdresi = (l) => { const m = /^CC (BY(?:-SA)?) (\d\.\d)(?: (\w\w))?$/.exec(l || ''); return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/${m[3] ? `${m[3]}/` : ''}` : ''; };

export async function fotoKaynaklariAc() {
  const [{ sayfaAc, esc }, { FOODS }, { COMMONS }] = await Promise.all([import('./ui.js'), import('./foods.js'), import('./fotoKaynak.js')]);
  const ad = new Map(FOODS.map((f) => [f.id, f.ad]));
  const sirala = (l) => l.sort((a, b) => a[0].localeCompare(b[0], 'tr'));
  const satir = (f, y, alt) => `<div class="liste-ogesi"><span class="esnek"><b>${esc(f)}</b><span>${esc(y)}</span><span class="ikincil kucuk">${alt}</span></span></div>`;
  const dis = (adres, yazi) => `<a href="${esc(adres)}" target="_blank" rel="noopener">${esc(yazi)}</a>`;
  const cc = []; const kisi = new Map();
  for (const [id, g] of Object.entries(YEMEK_GORSELLERI)) {
    if (g.eksik || !g.foto) continue;
    if (ccMi(g)) { cc.push([g.foto, ad.get(id) || id, `${dis(`https://commons.wikimedia.org/wiki/File:${COMMONS[id]}`, 'Özgün fotoğraf')}, ${dis(lisansAdresi(g.lisans), g.lisans)}, değiştirildi`]); continue; }
    const k = `${g.foto}|${g.lisans ? `Wikimedia Commons, ${g.lisans}` : fotoYeri(g)}`;
    kisi.set(k, [...(kisi.get(k) || []), ad.get(id) || id]);
  }
  sayfaAc({
    baslik: 'Fotoğraf kaynakları', sinif: 'as as-kart fk-sayfa',
    icerik: `<p class="ikincil">Yemek fotoğrafları Wikimedia Commons, Pexels ve Unsplash'ten alındı ve uygulamanın içine kondu. Hepsinde yemeği zemininden ayırdık, boyutunu küçülttük, ışığını ve rengini hafifçe eşitledik; bazı tabakları düzleştirdik. Fotoğrafçılara teşekkürler.</p>
      <h3>Creative Commons fotoğrafları</h3>
      <p class="ikincil kucuk">CC BY-SA fotoğrafların bizim düzenlediğimiz hâli de aynı lisansla paylaşılır.</p>
      <div class="liste" data-cc>${sirala(cc).map((x) => satir(...x)).join('')}</div>
      <h3>Diğer fotoğraflar</h3>
      <div class="liste">${sirala([...kisi.entries()]).map(([k, l]) => { const [f, kay] = k.split('|'); return satir(f, l.join(', '), esc(kay)); }).join('')}</div>
      <p class="ikincil kucuk">"Temsilî" yazan görseller yemeğin genel hâlini gösterir.</p>
      <p class="ikincil kucuk">Fotoğrafı henüz bulunmayan yemeklerde tabak çizimi görürsün.</p>
      <p class="ikincil kucuk">Paketli ürünlerin görselleri temsilîdir: ürünün paketini değil, türünü gösterir. Çoğunu biz çizdik, kalanı yukarıdaki fotoğraflardan hazırlandı. Etiket değerleri Open Food Facts katkıcılarından (openfoodfacts.org), Open Database License (ODbL).</p>
      <h3>Spor görüntüleri</h3>
      <div class="liste" data-spor-kaynak>${satir('BodyParts3D', 'Kas haritaları', `© The Database Center for Life Science, ${dis('https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html', 'CC BY 4.0')}, değiştirildi`)}${satir('Microsoft Rocketbox', 'Antrenörler ve bilgi kartlarındaki kişiler', `Copyright (c) 2020 Microsoft, ${dis('https://github.com/microsoft/Microsoft-Rocketbox', 'MIT')}`)}</div>
      <h3>Türkiye haritası</h3>
      <div class="liste" data-harita-kaynak>${satir('Turkey-Maps-GeoJSON', 'İl sınırları', `${dis('https://github.com/alpers/Turkey-Maps-GeoJSON', 'Özgün harita')}, ${dis('https://www.apache.org/licenses/LICENSE-2.0', 'Apache License 2.0')}, değiştirildi`)}</div>`,
  });
}

// Malzeme fotoğrafı ortak seti (G5; img/malzeme/<id>.webp, 128 px): bir soğan bütün tariflerde aynı soğan.
// Listede olmayan malzemede (ve ikame malzemede) baş harfli yuvarlak kalır. Kaynak: tools/malzeme-ayar.json, KAYNAKLAR.md.
export const MALZEME_FOTOLARI = new Set(['sogan', 'domates', 'zeytinyagi', 'tuz', 'haslanmis-yumurta', 'limon-suyu', 'bugday-unu', 'yesil-biber', 'sarimsak', 'maydanoz', 'patates-cig', 'patlican-cig', 'salatalik', 'kabak', 'kirmizi-biber', 'tereyagi', 'seker', 'dana-kiyma-cig', 'sut-tam-yagli', 'pirinc-cig', 'yogurt-tam-yagli', 'havuc', 'tavuk-gogsu-cig', 'marul', 'dereotu', 'ceviz', 'nohut-cig', 'mantar', 'ispanak-cig', 'kirmizi-mercimek-cig', 'beyaz-ekmek', 'makarna-cig', 'ketcap', 'ayicek-yagi']);
