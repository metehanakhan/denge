// 119/mebran-plan: plan koçu derlemi. "planli" cümleler tests/veri/plan-ornek.mjs'teki yapay Deniz planıyla,
// "plansiz" cümleler plan yokken ölçülür. Beklenen niyet "a|b" biçiminde birden çok olabilir.
export const PLAN_DERLEM = {
  planli: [
    // Genel ve şimdi
    ['Planım ne?', 'planGenel'], ['planımda neler var', 'planGenel'], ['planımı özetle', 'planGenel'], ['planımı anlat', 'planGenel'],
    ['plan özetim', 'planGenel'], ['planım hakkında bilgi ver', 'planGenel'], ['planımı göster', 'planGenel'],
    ['şimdi ne yapmalıyım', 'planSimdi'], ['şu an ne yapmam lazım', 'planSimdi'], ['rutinimde sıradaki ne', 'planSimdi'],
    ['sıradaki adım ne', 'planSimdi'], ['bugünkü rutinim', 'planSimdi'], ['bugünkü planım', 'planSimdi'], ['sırada ne var', 'planSimdi'],
    ['planıma göre şimdi ne yapayım', 'planSimdi'], ['günün rutini nasıl', 'planSimdi'], ['sonraki adımım ne', 'planSimdi'],
    ['rutinime göre ne yapmalıyım', 'planSimdi'], ['bugün hangi adımdayım', 'planSimdi'], ['peki sıradaki ne', 'planSimdi'],
    // Adım işaretleme
    ['sabah yürüyüşünü yaptım', 'planAdimYap'], ['akşam yürüyüşünü bitirdim', 'planAdimYap'], ['antrenmanı tamamladım', 'planAdimYap'],
    ['B12 aldım', 'planAdimYap'], ['omega 3 içtim', 'planAdimYap'], ['su molasını yaptım', 'planAdimYap'], ['ekran kapanışını yaptım', 'planAdimYap'],
    ['b12 yi aldım', 'planAdimYap'], ['yürüyüşü hallettim', 'planAdimYap'],
    // Öğün
    ['1. öğünde ne yiyeyim', 'planOgun'], ['birinci ana öğün seçeneklerim', 'planOgun'], ['ara öğün seçeneklerim', 'planOgun'],
    ['ikinci ana öğünde ne var', 'planOgun'], ['öğün havuzumda ne var', 'planOgun'], ['planıma göre ne yiyeyim', 'planOgun'],
    ['akşam ne yesem', 'planOgun'], ['kahvaltıda ne yiyeyim', 'planOgun'], ['ara öğünde ne yiyebilirim', 'planOgun'],
    ['öğle yemeğinde ne yemeliyim', 'planOgun'], ['planımdaki öğünler', 'planOgun'], ['protein köprüsü ne', 'planOgun'],
    ['2. ana öğün', 'planOgun'], ['havuzdan bir öğün öner', 'planOgun'],
    // Antrenman
    ['bugün antrenmanım ne', 'planAntrenman'], ['antrenman programım', 'planAntrenman'], ['yarın spor var mı', 'planAntrenman'],
    ['bugün hangi egzersiz', 'planAntrenman'], ['idmanım ne', 'planAntrenman'], ['cumartesi antrenmanım ne', 'planAntrenman'],
    ['spor programım', 'planAntrenman'], ['bugün antrenman günü mü', 'planAntrenman'], ['egzersiz programım ne', 'planAntrenman'],
    // Takviye
    ['takviye saatlerim', 'planTakviye'], ['takviyelerim ne zaman', 'planTakviye'], ['B12 ne zaman alacağım', 'planTakviye'],
    ['omega 3 saat kaçta', 'planTakviye'], ['b12 yi aldım mı', 'planTakviye'], ['vitaminlerimi ne zaman alayım', 'planTakviye'],
    ['takviyelerimi aldım mı', 'planTakviye'],
    // Alışveriş
    ['alışveriş listem', 'planAlisveris'], ['alışveriş listemde ne eksik', 'planAlisveris'], ['neler eksik', 'planAlisveris'],
    ['marketten ne alayım', 'planAlisveris'], ['ne almam lazım', 'planAlisveris'], ['alınacaklar listesi', 'planAlisveris'],
    ['planımdaki alışveriş listesi', 'planAlisveris'], ['eksiklerim neler', 'planAlisveris'],
    ['tavuk göğsü aldım', 'planAlindiYap'], ['yulaf aldım', 'planAlindiYap'], ['ıspanak alındı', 'planAlindiYap'], ['kuru fasulye aldım', 'planAlindiYap'],
    // Aşama
    ['hangi aşamadayım', 'planAsama'], ['sıradaki ara hedefim ne', 'planAsama'], ['aşamalarım neler', 'planAsama'],
    ['hangi fazdayım', 'planAsama'], ['bir sonraki hedefim ne', 'planAsama'], ['sonraki aşamaya kaç kilo kaldı', 'planAsama'],
    ['kilometre taşlarım', 'planAsama'],
    // Kurallar
    ['planımın kuralları', 'planKural'], ['kurallarım neler', 'planKural'], ['uzak durmam gereken şeyler', 'planKural'],
    ['sıralama kuralım ne', 'planKural'], ['yağ limitim ne', 'planKural'], ['önce sebze mi yemeliyim', 'planKural'],
    // Sapma
    ['plan dışı yedim', 'planSapma'], ['plandan saptım', 'planSapma'], ['rutinimi bozdum', 'planSapma'], ['bugün plana uymadım', 'planSapma'],
    ['planda olmayan bir şey yedim', 'planSapma'], ['planımı bozdum', 'planSapma'],
    // Pencere
    ['yeme pencerem açıldı mı', 'planPencere'], ['pencerem ne zaman kapanıyor', 'planPencere'], ['ne zaman yiyebilirim', 'planPencere'],
    ['mutfak ne zaman kapanıyor', 'planPencere'], ['yemeye ne zaman başlayabilirim', 'planPencere'], ['beslenme penceresi', 'planPencere'],
    // Takip
    ['tartı günüm ne zaman', 'planTakip'], ['mezura günüm', 'planTakip'], ['ne zaman tartılacağım', 'planTakip'],
    ['ölçü günüm ne zaman', 'planTakip'], ['bu hafta tartılacak mıyım', 'planTakip'],
    // Klinik
    ['tahlil değerlerim', 'planKlinik'], ['HDL im kaç', 'planKlinik'], ['ferritinim kaç', 'planKlinik'], ['kan değerlerim nasıl', 'planKlinik'],
    ['ne zaman tekrar tahlil yaptırmalıyım', 'planKlinik'], ['b12 değerim düşük mü', 'planKlinik'],
    ['HOMA-IR nasıl hesaplanır', 'homaIr'], ['HOMA IR hesapla 98 14', 'homaIr'], ['homa değerim ne', 'homaIr'],
    // Hedefler
    ['günlük hedeflerim neler', 'planHedef'], ['makro hedeflerim', 'planHedef'], ['planıma uyuyor muyum', 'planHedef'],
    ['bugün plana uydum mu', 'planHedef'], ['hedef aralıklarım', 'planHedef'],
    // Plan ekleme
    ['planımı ekle', 'planEkle'], ['planımı içe aktar', 'planEkle'], ['hazır bir planım var', 'planEkle'], ['diyetisyenimin planı var', 'planEkle'],
    // Rutin görüşmesi
    ['planımı oluştur', 'rutinBasla'], ['bana bir rutin kur', 'rutinBasla'], ['günümü planla', 'rutinBasla'], ['rutinimi oluşturalım', 'rutinBasla'],
    ['rutinimi değiştir', 'rutinDegistir'], ['saatlerimi değiştir', 'rutinDegistir'], ['rutinim nasıl kuruldu', 'rutinOzet'],
    // Hızlı istek ve yoğun mod
    ['sert diyet istiyorum', 'hizliIstek'], ['acilen kurtulmak istiyorum', 'hizliIstek|taban'], ['çok hızlı kilo vermek istiyorum', 'hizliIstek|taban'],
    ['açığı artır', 'hizliIstek'], ['agresif diyet yapmak istiyorum', 'hizliIstek'],
    ['yoğun modu aç', 'yogunMod'], ['yoğun moda geçelim', 'yogunMod'], ['yoğun mod istiyorum', 'yogunMod'],
    ['yoğun modu kapat', 'yogunKapat'], ['normal moda dön', 'yogunKapat'], ['yoğun moddan çık', 'yogunKapat'],
    ['yoğun mod nedir', 'bilgi'], ['yoğun modun riskleri', 'bilgi'],
    // Plan bilgisi
    ['16:8 aralıklı oruç nedir', 'bilgi'], ['HDL nasıl yükselir', 'bilgi'], ['ferritin ile demir farkı ne', 'bilgi'], ['metilkobalamin nedir', 'bilgi'],
    ['kilo verirken kaç gram protein', 'bilgi'], ['günde kaç gram lif yemeliyim', 'bilgi'], ['eklenen yağ sınırı neden', 'bilgi'],
    ['haftalık tartı neden', 'bilgi'], ['aşamalı hedef nedir', 'bilgi'], ['sapmadan sonra ne yapmalıyım', 'bilgi'],
    ['kahve susuzluk yapar mı', 'bilgi'], ['sabah aç yürüyüş işe yarar mı', 'bilgi'], ['direnç antrenmanı neden önemli', 'bilgi'],
    ['agresif açık nedir', 'bilgi'],
    // Plan varken de korunması gerekenler
    ['bakım kalorim kaç', 'tdee'], ['HDL ne demek', 'saglik|saglikBilgi|bilgi'], ['yemek yedikten sonra kustum', 'yemeSinyali'],
  ],
  plansiz: [
    ['Planım ne?', 'planGenel'], ['planımı özetle', 'planGenel'], ['rutinimde sıradaki ne', 'planSimdi'], ['planımın kuralları', 'planKural'],
    ['hangi aşamadayım', 'planAsama'], ['takviye saatlerim', 'planTakviye'], ['tahlil değerlerim', 'planKlinik'], ['tartı günüm ne zaman', 'planTakip'],
    ['yeme pencerem açıldı mı', 'planPencere'], ['planımdaki alışveriş listesi', 'planAlisveris'], ['plan dışı yedim', 'planSapma'],
    ['günlük hedeflerim neler', 'planHedef'], ['planımı ekle', 'planEkle'], ['planımı oluştur', 'rutinBasla'], ['antrenman programım', 'planAntrenman'],
    ['sıralama kuralı neden', 'bilgi'], ['yağ sınırım ne', 'bilgi'],
    // Plan yokken genel niyetler bozulmaz
    ['sırada ne var', 'bugunNe'], ['marketten ne alayım', 'alisveris'], ['alışveriş listesi', 'alisveris'], ['akşam ne yesem', 'ogunFikri|tarifOner|yarinMenu'],
    ['şimdi ne yapmalıyım', 'bugunNe'],
  ],
};
