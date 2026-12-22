// Hareketlerin anlatımı: klibin hangi anında ne söyleneceği. Zamanlar saniye ve medya/hareket/ klipleriyle birebir
// (tools/hareket/uret.py aynı süreleri kullanır; tests/spor-anlatim.test.mjs karşılaştırır). Teknik adımlar ve ağrı
// seçenekleri antrenman.js HAREKETLER_K ve antrenmanKutuphane.js HAREKETLER_EK'te.
// Kaynaklar: docs/bilim/HAREKET_ANLATIM.md.
// fazlar: [bitiş sn, ad, metin, nefes ('al' | 'ver' | 'dogal')]; kas: [ad, 1 en çok çalışan | 0 destek]; hatalar: [yanlış, doğru]
const f = (sure, fazlar, kas, hatalar) => {
  let bas = 0;
  return { sure, fazlar: fazlar.map(([son, ad, metin, nefes]) => { const x = { bas, son, ad, metin, nefes }; bas = son; return x; }), kas, hatalar };
};
export const ANLATIM = {
  // ---- 8 haftalık program
  'otur-kalk': f(4.75, [[2.35, 'Yavaşça otur', 'Kalçanı geriye it, sırtın düz kalsın', 'al'], [3.0, 'Hafifçe öne eğil', 'Ağırlığın ayaklarına geçsin', ''], [4.75, 'İterek kalk', 'Topuklarından güç al, karşıya bak', 'ver']],
    [['Ön bacak', 1], ['Kalça', 1], ['Arka bacak', 0]], [['Kendini sandalyeye bırakmak', 'İnişi yavaş tut, iki saniyede otur'], ['Dizlerin içe düşmesi', 'Dizlerin ayak uçlarınla aynı yöne baksın']]),
  'duvar-sinav': f(4, [[2.2, 'Duvara yaklaş', 'Bedenin tek çizgi, dirsekler geriye', 'al'], [4, 'Duvarı it', 'Kalçan geride kalmasın', 'ver']],
    [['Göğüs', 1], ['Arka kol', 1], ['Omuz', 0]], [['Kalçanın geride kalması', 'Baştan topuğa tek çizgi ol'], ['Dirsekleri yana açmak', 'Dirseklerin biraz aşağıya ve geriye baksın']]),
  'tezgah-sinav': f(4, [[2.2, 'Göğsünü indir', 'Tezgâhın kenarına doğru, bedenin düz', 'al'], [4, 'Tezgâhı it', 'Karnın sıkı, kalçan sarkmasın', 'ver']],
    [['Göğüs', 1], ['Arka kol', 1], ['Omuz', 0]], [['Belin çökmesi', 'Karnını sık, kalçanı omuzlarınla hizala'], ['Başı öne uzatmak', 'Enseni uzun tut, ellerinin biraz önüne bak']]),
  'kalca-kopru': f(4.5, [[1.5, 'Kalçanı kaldır', 'Topuklarından it, karnın sıkı', 'ver'], [2.5, 'Tepede bekle', 'Kalçanı sık', ''], [4.5, 'Yavaşça in', 'Önce sırtın, sonra belin mindere değsin', 'al']],
    [['Kalça', 1], ['Arka bacak', 0]], [['Beli çukurlaştırarak yükselmek', 'Omuz, kalça ve diz tek çizgide dursun'], ['Ayak ucuna basmak', 'Gücü topuklarından al']]),
  'tek-kol-cekis': f(4, [[1.6, 'Dirseğini çek', 'Kalçana doğru, omzun aşağıda', 'ver'], [4, 'Yavaşça indir', 'Sırtın düz kalsın', 'al']],
    [['Sırt', 1], ['Pazı', 0]], [['Gövdeyi döndürerek çekmek', 'Göğsün yere baksın, yalnız kolun çalışsın'], ['Sırtı yuvarlamak', 'Göğsünü öne uzat, belini düz tut']]),
  'duvar-plank': f(4, [[2, 'Dümdüz dur', 'Karnını sık, ön kolların duvarda', 'al'], [4, 'Nefesini tutma', 'Kalçan ne geride ne önde', 'ver']],
    [['Karın', 1], ['Omuz', 0]], [['Nefesi tutmak', 'Sakin nefes al, sakin ver'], ['Kalçayı geride bırakmak', 'Karnını sık, bedenini tek çizgiye getir']]),
  basamak: f(5.2, [[1.0, 'Ayağını bas', 'Tabanının tamamı basamakta', 'al'], [2.7, 'İterek çık', 'Topuğundan güç al, dik dur', 'ver'], [5.2, 'Kontrollü in', 'Aynı ayakla başla, acele etme', 'al']],
    [['Ön bacak', 1], ['Kalça', 1], ['Arka bacak', 0]], [['Arkadaki ayakla zıplamak', 'Yükselten bacak basamaktaki olsun'], ['Yarım basmak', 'Tabanının tamamını basamağa koy']]),
  superman: f(7.2, [[1.2, 'Çaprazı kaldır', 'Bir kol ve karşı bacak, birkaç santim', 'ver'], [2.7, 'Bekle', 'Enseni uzun tut, yere bak', 'dogal'], [3.6, 'İndir', 'Yavaşça', 'al'], [4.8, 'Öbür çapraz', 'Diğer kol ve bacak', 'ver'], [6.3, 'Bekle', 'Kalçan yerde kalsın', 'dogal'], [7.2, 'İndir', 'Yavaşça', 'al']],
    [['Bel', 1], ['Kalça', 0], ['Sırt', 0]], [['Çok yükseğe kaldırmak', 'Birkaç santim yeter'], ['Başı geriye atmak', 'Alnın havluya yakın, yere bak']]),
  // ---- Direnç lastiği
  'lastik-otur-kalk': f(4.75, [[2.35, 'Yavaşça otur', 'Dizlerinle lastiği dışa it', 'al'], [3.0, 'Hafifçe öne eğil', 'Lastiği gergin tut', ''], [4.75, 'İterek kalk', 'Dizlerin içe kaçmasın', 'ver']],
    [['Ön bacak', 1], ['Kalça', 1], ['Kalçanın yanı', 0]], [['Lastiğin dizleri içe çekmesi', 'Dizlerini ayak uçlarının üstünde tut'], ['Kendini bırakmak', 'İki saniyede otur']]),
  'lastik-cekis': f(4, [[1.6, 'Kendine çek', 'Dirseklerin gövdene yakın', 'ver'], [2.1, 'Kürekleri sıkıştır', 'Omuzların aşağıda', ''], [4, 'Yavaşça bırak', 'Lastik seni çekmesin', 'al']],
    [['Sırt', 1], ['Pazı', 0], ['Omuz', 0]], [['Geriye yaslanarak çekmek', 'Gövden dik kalsın, kolların çalışsın'], ['Omuzları kulağa kaldırmak', 'Omuzlarını aşağı bırak']]),
  'lastik-gogus': f(4, [[1.6, 'Öne it', 'Ellerin göğüs hizasında', 'ver'], [2.1, 'Dur', 'Dirseklerini kilitleme', ''], [4, 'Yavaşça dön', 'Lastiği kontrol et', 'al']],
    [['Göğüs', 1], ['Arka kol', 0], ['Omuz', 0]], [['Beli geriye bükmek', 'Karnını sık, bir ayağın önde dursun'], ['Lastiği birden bırakmak', 'Dönüş itişten yavaş olsun']]),
  'lastik-acis': f(4, [[1.6, 'Kollarını aç', 'Göğüs hizasında, dirsekler hafif bükük', 'ver'], [2.1, 'Kürekleri sıkıştır', 'Göğsün açık', ''], [4, 'Yavaşça kapat', 'Lastik gevşemesin', 'al']],
    [['Sırtın üstü', 1], ['Omuz', 1]], [['Omuzları kaldırmak', 'Boynun uzun, omuzların aşağıda'], ['Belden geriye yatmak', 'Gövden sabit dursun']]),
  'lastik-biseps': f(4, [[1.6, 'Yukarı kıvır', 'Dirseklerin gövdende sabit', 'ver'], [2.1, 'Sık', 'Bileğin düz', ''], [4, 'Yavaşça indir', 'Kolunu tam aç', 'al']],
    [['Pazı', 1]], [['Dirsekleri öne taşımak', 'Dirseklerin belinin yanında kalsın'], ['Gövdeyle sallanmak', 'Yalnız ön kolların hareket etsin']]),
  'lastik-yana': f(4.8, [[1.0, 'Yana adım at', 'Lastiği gergin tut', 'ver'], [2.3, 'Öbür ayağı getir', 'Ayakların kalça genişliğinde kalsın', 'al'], [3.4, 'Geri dön', 'Dizlerin bükülü kalsın', 'ver'], [4.8, 'Yerine gel', 'Gövden sallanmasın', 'al']],
    [['Kalçanın yanı', 1], ['Kalça', 0], ['Ön bacak', 0]], [['Ayakları tamamen birleştirmek', 'Lastik hep gergin kalsın'], ['Dizleri kilitlemek', 'Hafif çömelik dur']]),
  // ---- Step tahtası
  'step-cik': f(5.2, [[1.0, 'Step’e bas', 'Tabanının tamamı tahtada', 'al'], [2.7, 'İterek çık', 'Dik dur, karşıya bak', 'ver'], [5.2, 'Kontrollü in', 'Aynı ayakla başla', 'al']],
    [['Ön bacak', 1], ['Kalça', 1], ['Arka bacak', 0]], [['Kenara basmak', 'Ayağın tahtanın ortasında olsun'], ['Yere çarparak inmek', 'Sessizce, yavaşça in']]),
  'step-dokunus': f(2.8, [[1.4, 'Bir ayak dokun', 'Parmak ucunla hafifçe dokun', 'dogal'], [2.8, 'Öbür ayak dokun', 'Kolların da çalışsın', 'dogal']],
    [['Ön bacak', 1], ['Kalça', 0]], [['Ağırlığı öne vermek', 'Ağırlığın yerdeki ayakta kalsın'], ['Öne eğilmek', 'Gövden dik olsun']]),
  'step-yan': f(5, [[.95, 'Yandan bas', 'Step’e yakın ayağınla', 'al'], [2.6, 'Yüksel', 'Öbür ayağını yanına getir', 'ver'], [5, 'Kontrollü in', 'Önce sonradan çıkan ayak', 'al']],
    [['Ön bacak', 1], ['Kalça', 1], ['Kalçanın yanı', 0]], [['Dizin içe dönmesi', 'Dizin ayak ucunla aynı yöne baksın'], ['Gövdeyi yana yatırmak', 'Omuzların düz kalsın']]),
  'step-topuk': f(3.6, [[1.45, 'Topuklarını kaldır', 'Ellerin duvarda, dizlerin düz', 'ver'], [1.9, 'Bekle', 'Parmak uçlarında dik dur', ''], [3.6, 'Yavaşça in', 'Topukların step hizasına insin', 'al']],
    [['Baldır', 1]], [['Hızla inip kalkmak', 'İnişi çıkıştan yavaş yap'], ['Ayak bileğinin dışa dönmesi', 'Ağırlığını ayak başparmağına yakın tut']]),
  // ---- Ekipmansız
  'yerinde-yuruyus': f(2.4, [[1.2, 'Dizini kaldır', 'Karşı kolun önde', 'dogal'], [2.4, 'Öbür dizin', 'Sessizce bas', 'dogal']],
    [['Ön bacak', 1], ['Karın', 0], ['Kalça', 0]], [['Geriye yaslanmak', 'Gövden dik, karnın sıkı'], ['Yere sert basmak', 'Önce parmak ucun değsin']]),
  'yana-adim': f(3.2, [[.75, 'Yana adım', 'Kollarını yana aç', 'dogal'], [1.6, 'Ayağını getir', 'Dizlerin yumuşak', 'dogal'], [2.35, 'Öbür yana', 'Aynı ritimle', 'dogal'], [3.2, 'Ayağını getir', 'Omuzların rahat', 'dogal']],
    [['Kalçanın yanı', 1], ['Ön bacak', 0], ['Omuz', 0]], [['Dizleri kilitlemek', 'Dizlerin hep biraz bükük olsun'], ['Yere bakmak', 'Karşıya bak, göğsün açık']]),
  'yana-bacak': f(3.8, [[1.5, 'Bacağını yana aç', 'Ayak ucun karşıya baksın', 'ver'], [2.0, 'Bekle', 'Gövden dik', ''], [3.8, 'Yavaşça indir', 'Birden bırakma', 'al']],
    [['Kalçanın yanı', 1], ['Kalça', 0]], [['Gövdeyi yana yatırmak', 'Bacağını daha az aç, dik dur'], ['Ayak ucunu tavana çevirmek', 'Ayak ucun öne baksın']]),
  'kus-kopek': f(6.8, [[1.2, 'Uzat', 'Bir kol ve karşı bacak', 'ver'], [2.5, 'Bekle', 'Sırtında bardak var gibi', 'dogal'], [3.4, 'Geri getir', 'Yavaşça', 'al'], [4.6, 'Öbür çapraz', 'Kalçan dönmesin', 'ver'], [5.9, 'Bekle', 'Enseni uzun tut', 'dogal'], [6.8, 'Geri getir', 'Yavaşça', 'al']],
    [['Bel', 1], ['Kalça', 1], ['Karın', 0]], [['Belin çukurlaşması', 'Karnını sık, bacağını kalça hizasında tut'], ['Kalçanın dönmesi', 'İki kalça kemiğin de yere baksın']]),
  'olu-bocek': f(6.8, [[1.6, 'Uzat', 'Bir kol ve karşı bacak', 'al'], [3.4, 'Topla', 'Belin minderden kalkmasın', 'ver'], [5.0, 'Öbür çapraz', 'Yavaşça', 'al'], [6.8, 'Topla', 'Karnın sıkı', 'ver']],
    [['Karın', 1]], [['Belin yerden kalkması', 'Bacağını daha yukarıda tut'], ['Nefesi tutmak', 'Uzatırken nefes al, toplarken ver']]),
  // ---- Esneme
  'kedi-deve': f(6, [[2.6, 'Sırtını yuvarla', 'Karnını içeri çek, başını bırak', 'ver'], [5.2, 'Göğsünü aç', 'Belin yumuşakça insin', 'al'], [6, 'Ortaya dön', 'Acele etme', 'dogal']],
    [['Bel', 1], ['Sırt', 0], ['Karın', 0]], [['Hızlı yapmak', 'Her yön bir nefes sürsün'], ['Boynu zorlamak', 'Başın sırtını izlesin']]),
  'gogus-acma': f(5.6, [[1.6, 'Kollarını aç', 'Avuçların karşıya baksın', 'al'], [4.0, 'Orada kal', 'Göğsünün gerildiğini hisset', 'dogal'], [5.6, 'Gevşet', 'Omuzlarını indir', 'ver']],
    [['Göğüs', 1], ['Omuz', 0]], [['Beli geriye bükmek', 'Karnını sık, yalnız göğsün açılsın'], ['Zorlamak', 'Hafif gerilme yeter, ağrı olmasın']]),
  'arka-bacak-germe': f(5.6, [[1.8, 'Kalçadan öne eğil', 'Öndeki dizin düz, topuğun yerde', 'ver'], [4.2, 'Orada kal', 'Uyluğunun arkası gerilsin', 'dogal'], [5.6, 'Doğrul', 'Yavaşça', 'al']],
    [['Arka bacak', 1]], [['Sırtı yuvarlamak', 'Göğsünü öne uzat, sırtın düz'], ['Yaylanmak', 'Sabit dur, nefes al']]),
  'baldir-germe': f(5.6, [[1.6, 'Duvara doğru eğil', 'Arkadaki topuğun yerde', 'ver'], [4.2, 'Orada kal', 'Baldırın gerilsin', 'dogal'], [5.6, 'Gevşet', 'Yavaşça', 'al']],
    [['Baldır', 1]], [['Topuğun kalkması', 'Ayağını biraz öne al'], ['Ayağın dışa dönmesi', 'İki ayak ucun da duvara baksın']]),
  'on-bacak-germe': f(5.6, [[1.6, 'Topuğunu çek', 'Kalçana doğru, bir elin sandalyede', 'ver'], [4.2, 'Orada kal', 'Dizlerin yan yana', 'dogal'], [5.6, 'Gevşet', 'Yavaşça', 'al']],
    [['Ön bacak', 1]], [['Dizi yana açmak', 'İki dizin yan yana dursun'], ['Belin çukurlaşması', 'Karnını hafifçe sık']]),
};
export const anlatimVar = (id) => !!ANLATIM[id];
export const fazBul = (a, t) => { const i = a.fazlar.findIndex((x) => t < x.son); return i < 0 ? a.fazlar.length - 1 : i; };
