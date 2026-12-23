// Denge — metin içerikleri: ölçü rehberi ve bilgi kartları.

export const OLCUM_GENEL = [
  'Sabah, kahvaltıdan önce ve tuvaletten sonra ölç.',
  'Esnemeyen, bez ya da plastik bir terzi mezurası kullan.',
  'Mezura cilde değsin ama bastırmasın; deride iz bırakmamalı.',
  'Mezurayı yere paralel tut. Ayna karşısında ölçmek bunu kolaylaştırır.',
  'Her bölgeyi iki kez ölç, ortalamasını yaz.',
  'İki haftada bir ölçmen yeterli; her gün ölçmek dalgalanmayı büyütür.',
];

// x,y: manken üzerindeki dokunma noktası (viewBox 0 0 200 440). cift: sağ-sol olan bölgeler.
export const BOLGELER = [
  {
    id: 'boyun', ad: 'Boyun', x: 100, y: 74, onem: 'Vücut yağı hesabı için gerekli.',
    hata: 'Mezurayı âdem elmasının üstünden geçirmek ya da boynu sıkmak.',
    neden: 'Vücut yağı formülünün parçası; boyun kalınlığı uyku apnesi riskiyle de ilişkili.',
    adimlar: [
      'Dik dur, başını düz tut, karşıya bak.',
      'Mezurayı erkeklerde âdem elmasının hemen altından, kadınlarda boynun en ince yerinden geçir.',
      'Mezura hafifçe öne doğru eğik olabilir; omuzları kaldırma.',
    ],
  },
  {
    id: 'omuz', ad: 'Omuz', x: 100, y: 96,
    hata: 'Omuzları kaldırmak ya da şeridi kol kaslarının altından geçirmek.',
    neden: 'Üst gövdedeki değişimi gösterir; kilo verirken kası koruduğunun işaretlerinden biri.',
    adimlar: [
      'Kollar iki yanda serbest, omuzlar gevşek.',
      'Omuzların en geniş noktasından, kol kaslarının üstünden tam tur geçir.',
      'Bu ölçüyü birinin yardımıyla alman daha doğru olur.',
    ],
  },
  {
    id: 'gogus', ad: 'Göğüs', x: 100, y: 122,
    hata: 'Nefesi tutup göğsü şişirmek ya da şeridin sırtta yukarı kayması.',
    neden: 'Göğüs ve sırttaki yağ kaybını izlemeye yarar.',
    adimlar: [
      'Kollar iki yanda, normal nefes al ve ver.',
      'Mezurayı meme ucu hizasından, sırtta kürek kemiklerinin altından geçir.',
      'Nefes verişinin sonunda oku, göğsü şişirme.',
    ],
  },
  {
    id: 'kol', ad: 'Pazu', x: 58, y: 150, cift: true,
    hata: 'Kası sıkmak ya da her seferinde farklı kolu ölçmek.',
    neden: 'Kol yağını ve kas değişimini gösterir; ev antrenmanıyla birlikte izlenir.',
    adimlar: [
      'Kolu yanda serbest bırak, kası sıkma.',
      'Omuz ile dirsek arasının tam ortasını bul, o hizadan ölç.',
      'Her seferinde aynı kolu (tercihen sağ) ölç.',
    ],
  },
  {
    id: 'onkol', ad: 'Ön kol', x: 46, y: 196, cift: true,
    hata: 'Dirseğe çok yakından ya da bileğe doğru aşağıdan ölçmek.',
    neden: 'Kas korumanın yan göstergesi; genelde yavaş değişir.',
    adimlar: [
      'Kol düz ve gevşek, avuç içi öne baksın.',
      'Dirseğin 3–5 cm altındaki en kalın yerden ölç.',
    ],
  },
  {
    id: 'bilek', ad: 'Bilek', x: 38, y: 232, cift: true, onem: 'Kemik yapını gösterir; genelde değişmez, bir kez ölçmen yeter.',
    hata: 'Bilek kemiği çıkıntısında değil, kola doğru daha yukarıdan ölçmek.',
    neden: 'Kemik yapını gösterir; bir kez ölçmen yeter.',
    adimlar: [
      'El gevşek, bilek düz.',
      'Bilek kemiği çıkıntısının hemen el tarafından ölç.',
    ],
  },
  {
    id: 'bel', ad: 'Bel', x: 100, y: 174, onem: 'Sağlık riskinin en iyi göstergesi: bel/boy oranı 0,5\'in altı hedef.',
    hata: 'Karnı içe çekmek ya da şeridi göbek deliğinin altından geçirmek.',
    neden: "Sağlık riskinin en iyi göstergesi: bel/boy oranı 0,5’in altı hedef.",
    adimlar: [
      'Dik dur, karnını içeri çekme.',
      'En alt kaburga ile kalça kemiğinin üst ucu arasının tam ortasını bul (çoğu kişide göbeğin biraz üstü).',
      'Normal nefes verişinin sonunda oku.',
    ],
  },
  {
    id: 'karin', ad: 'Karın (göbek hizası)', x: 100, y: 200, onem: 'Erkeklerde vücut yağı hesabı bu ölçüyle yapılır.',
    hata: 'Şeridin arkada aşağı kayması; önden bakınca düz görünse de arkası eğik kalır.',
    neden: 'Erkeklerde vücut yağı hesabı bu ölçüyle yapılır.',
    adimlar: [
      'Dik dur, karnı içeri çekme, kası sıkma.',
      'Mezurayı tam göbek deliğinin üzerinden geçir.',
      'Arkada mezuranın aşağı kaymadığını aynadan kontrol et.',
      'Nefes verişinin sonunda oku.',
    ],
  },
  {
    id: 'kalca', ad: 'Kalça', x: 100, y: 228, onem: 'Kadınlarda vücut yağı hesabı ve bel/kalça oranı için gerekli.',
    hata: 'Şeridi kalça kemiği hizasından, yani çok yukarıdan geçirmek.',
    neden: 'Kadınlarda vücut yağı hesabı ve bel/kalça oranı için gerekli.',
    adimlar: [
      'Ayaklar bitişik dur.',
      'Kalçanın arkada en çok çıkıntı yapan noktasını bul.',
      'Mezurayı o hizadan, yere paralel tam tur geçir.',
    ],
  },
  {
    id: 'uyluk', ad: 'Uyluk', x: 80, y: 272, cift: true,
    hata: 'Dizine yakın ölçmek ya da ağırlığı tek bacağa vermek.',
    neden: 'Alt vücuttaki yağ kaybını gösterir.',
    adimlar: [
      'Ayaklar omuz genişliğinde, ağırlık iki bacakta eşit.',
      'Kasık çizgisinin 2–3 cm altında, uyluğun en kalın yerinden ölç.',
      'Her seferinde aynı bacağı ölç.',
    ],
  },
  {
    id: 'baldir', ad: 'Baldır', x: 78, y: 350, cift: true,
    hata: 'Dizin hemen altından ölçmek; en kalın yeri atlamak.',
    neden: 'Alt bacaktaki değişimi izler; genelde en son incelen bölgelerden biridir.',
    adimlar: [
      'Ayakta dur, ağırlık iki bacakta eşit.',
      'Diz ile ayak bileği arasında baldırın en kalın yerini bul ve ölç.',
    ],
  },
];

// Giyim için isteğe bağlı ölçüler (beden asistanı). Manken ve ölçü günü bunları kullanmaz.
export const GIYIM_BOLGELERI = [
  {
    id: 'pantolonBel', ad: 'Pantolon beli', giyim: true, sekil: 'pantolon-bel',
    hata: 'Göbek deliği hizasından ölçmek: orası "bel"dir, pantolon genelde daha aşağıda oturur.',
    neden: 'Pantolon ve jean bedeni bu ölçüye göre seçilir. Karnı olan biri için bel ölçüsünden belirgin farklıdır.',
    adimlar: [
      'En sık giydiğin pantolonu giy; kemerin oturduğu yeri bul (genelde göbeğin altı, kalça kemiklerinin hizası).',
      'Pantolonu çıkar, mezurayı aynı hizadan yere paralel tam tur geçir.',
      'Normal nefes ver ve oku; karnı içeri çekme, mezurayı sıkma.',
    ],
  },
  {
    id: 'icBacak', ad: 'İç bacak boyu', giyim: true, sekil: 'ic-bacak',
    hata: 'Ayakkabıyla ölçmek ya da mezurayı bacak arasına tam dayamamak.',
    neden: 'Pantolon ve jeanin boyunu (L) seçmeye yarar; paçanın yere sürtüp sürtmeyeceğini söyler.',
    adimlar: [
      'Çıplak ayakla, ayaklar omuz genişliğinde, sırtın duvara dönük dur.',
      'Bacak arasına bir kitabı sırtı yukarı gelecek şekilde hafifçe dayat.',
      'Kitabın üst kenarından yere kadar dik ölç (ya da iyi oturan bir pantolonun iç dikişini ölç).',
    ],
  },
];
// Sıra 0b (H2/H4, güvenlik): hamilelikte ve emzirmede (kayıt modu) bel ve yağ oranı ölçütleri geçerli değil. Bu dört
// bölgenin "Neden önemli?" metni (ölçü hikâyesinin son kartı ve bölge kartı) kayıt modunda değişir; ölçü girişi açık.
// Kayıt modu sorgusu calc.js'ten kurulur (content.js bağımlılıksız kalır; sorgu yoksa kilo verme metni).
let kayitSorgusu = () => false;
export const kayitSorgusuKur = (f) => { kayitSorgusu = f; };
export const OLCU_NEDEN_KAYIT = 'Hamilelikte bel ve yağ oranı ölçütleri geçerli değil. Ölçünü yine yazabilir, değişimi doktorunla konuşabilirsin.';
for (const r of BOLGELER.filter((x) => ['boyun', 'bel', 'karin', 'kalca'].includes(x.id))) {
  const { neden, onem } = r;
  Object.defineProperty(r, 'neden', { enumerable: true, get: () => (kayitSorgusu() ? OLCU_NEDEN_KAYIT : neden) });
  Object.defineProperty(r, 'onem', { enumerable: true, get: () => (kayitSorgusu() ? OLCU_NEDEN_KAYIT : onem) });
}
export const TUM_BOLGELER = [...BOLGELER, ...GIYIM_BOLGELERI];

// Kısa dersler. Bugün ekranında her gün biri gösterilir.
export const BILGI_KARTLARI = [
  { id: 'kalori', baslik: 'Kalori nedir, neden sayarız?', metin: 'Kalori, yiyeceklerin vücuda verdiği enerjinin ölçüsüdür. Vücudun her gün belli bir enerji harcar; bundan azını yersen eksik kalan depolardan, yani yağdan karşılanır ve kilo verirsin. Saymak, “az yiyorum” sanırken gerçekte ne kadar yediğini gösterir. Bugün ekranındaki halka senin günlük yakıt bütçen.' },
  { id: 'porsiyon', baslik: 'El ölçüsü: tartısız porsiyon', metin: 'Avuç içi (parmaklar hariç) ≈ 100–120 g et, tavuk ya da balık. Sıkılı yumruk ≈ 1 su bardağı pilav, makarna ya da sebze yemeği. Bir avuç ≈ 30 g kuruyemiş ya da bir porsiyon meyve. Başparmak ≈ 1 yemek kaşığı yağ ya da fıstık ezmesi. Elin her zaman yanında ve tam senin bedenine göre.' },
  { id: 'disarida', baslik: 'Dışarıda yemek', metin: 'Izgara, haşlama, fırın seç; kızartma ve kremalı soslardan kaçın. Pilav yerine salata iste, ekmeği masaya gelince geri gönder. Uygulamada en yakın yemeği bul ve porsiyonu bir tık büyük yaz: restoran porsiyonları ev porsiyonundan büyüktür.' },
  { id: 'kotu-gun', baslik: 'Fazla bir gün planı bozmaz', metin: '500 kcal fazla yemek yaklaşık 65 g yağ demek; bir haftalık ilerlemenin küçük bir parçası. Ertesi gün aç kalarak telafi etmeye çalışma, bu yalnızca bir sonraki aşırı yemeği hazırlar. Kaydı yine de yaz ve normal planına dön. Önemli olan haftanın toplamı, tek gün değil.' },
  { id: 'misafir', baslik: 'Misafirlikte ve davetlerde', metin: 'Gitmeden önce hafif ve proteinli bir şey ye; aç gitmek ikram karşısında direnci kırar. Tabağına önce salata ve et koy, hamur işi ve tatlıdan küçük bir tadım al. “Teşekkürler, çok doydum” demek ayıp değil. Eve dönünce tahminle de olsa yaz.' },
  { id: 'trend', baslik: 'Tartı yalan söylemez ama abartır', metin: 'Tuz, su ve bağırsak içeriği tartıyı bir günde 1–2 kg oynatabilir. Kiloa günlük sayıya değil, dalgalanmayı yumuşatan trend çizgisine bakar. Haftada en az 3 kez, sabah aç karnına tartıl.' },
  { id: 'protein', baslik: 'Protein seni tok tutar, kasını korur', metin: 'Kilo verirken yeterli protein kas kaybını azaltır ve en doyurucu besindir. Her öğüne avuç içi kadar bir protein ekle: yumurta, tavuk, balık, yoğurt, lor, baklagil.' },
  { id: 'sivi-kalori', baslik: 'İçilen kalori sayılmaz sanılır', metin: 'Bir kutu kola ~140 kcal, bir şekerli çay ~12 kcal, bir latte ~150 kcal. Günde birkaç tane, haftada bir öğün eder. Su, sade çay, sade kahve ve zero içecekler kalorisizdir.' },
  { id: 'yag', baslik: 'Bir kaşık yağ ≈ 120 kcal', metin: 'Zeytinyağı sağlıklıdır ama yoğundur. Ev yemeklerinin kalorisinin büyük kısmı tencereye giren yağdan gelir. Kaşıkla ölçerek koymak kolay bir kazançtır.' },
  { id: 'yuruyus', baslik: 'En güçlü egzersiz: yürüyüş', metin: '120 kg bir yetişkin tempolu 30 dakikalık yürüyüşte yaklaşık 200 kcal yakar ve eklemlerini zorlamaz. Günde 2.000 adım artırarak başla, her hafta biraz daha ekle.' },
  { id: 'uyku', baslik: 'Az uyku iştahı açar', metin: '6 saatin altında uyku açlık hormonunu (grelin) artırır, tokluk hormonunu (leptin) azaltır. 7–8 saat uyumak diyetin parçasıdır.' },
  { id: 'olcu', baslik: 'Tartı durunca mezura konuşur', metin: 'Özellikle egzersize başladığında kilo durabilir ama bel küçülmeye devam eder. İki haftada bir ölçü almak motivasyonu korur. Ölçüm sekmesindeki mankene dokun.' },
  { id: 'tabak', baslik: 'Tabak kuralı', metin: 'Tabağın yarısı sebze ya da salata, dörtte biri protein, dörtte biri tahıl ya da baklagil olsun. Kalori saymadan da porsiyonu dengeler.' },
  { id: 'ekmek', baslik: 'Ekmeği sayılabilir yap', metin: 'Bir dilim ekmek ~71 kcal. Yemeğin yanında 3–4 dilim farkında olmadan 250 kcal eder. Tam buğday ya da çavdar seç, dilim sayısını önceden belirle.' },
  { id: 'su-aclik', baslik: 'Susuzluk açlık gibi hissettirir', metin: 'Atıştırmak istediğinde önce bir bardak su iç ve 10 dakika bekle. Yemekten önce iki bardak su içmek öğünde daha az yemeyi sağlar.' },
  { id: 'hafta-sonu', baslik: 'Hafta sonu dengesi', metin: 'Hafta içi kazanılan açık iki serbest günde kapanabilir. Hafta sonu da kayıt tut; amaç kısıtlamak değil, farkındalık.' },
  { id: 'plato', baslik: 'Plato normaldir', metin: 'Kilo verdikçe harcaman da düşer. Kiloa son 4 haftadaki gerçek verinle harcamanı yeniden hesaplar ve hedefini kendisi ayarlar. 2–3 haftalık duraklama sorun değil.' },
  { id: 'tuz', baslik: 'Tuz ve tansiyon', metin: 'Günlük sodyum 2.300 mg\'ı (≈ 1 çay kaşığı tuz) geçmesin. Turşu, salamura peynir, sucuk, hazır çorba ve cips en büyük kaynaklardır.' },
  { id: 'lif', baslik: 'Lif: doygunluğun gizli kahramanı', metin: 'Sebze, meyve, baklagil ve tam tahıl midede hacim yapar, kan şekerini dengeler. Günde 30 g lif hedefle.' },
  { id: 'aksam', baslik: 'Akşam açlığına plan', metin: 'Gün boyu az yiyip akşam aşırı yemek yaygındır. Kahvaltıda ve öğlende yeterli protein almak akşam atıştırmasını azaltır.' },
  { id: 'kucuk', baslik: 'Küçük adımlar birikir', metin: 'Her gün 100 kcal daha az ve 2.000 adım daha fazla, bir yılda yaklaşık 10 kg eder. Mükemmel gün değil, tutarlı hafta hedefle.' },
  { id: 'doktor', baslik: 'Kontrollerini aksatma', metin: 'Yılda bir kan şekeri (HbA1c), kolesterol, karaciğer ve tansiyon ölçtür. Kilo verdikçe bu değerlerin iyileştiğini görmek en büyük ödüldür.' },
];

// ---------- Terimler sözlüğü: ekranlardaki (?) düğmeleri ----------
export const SOZLUK = {
  kcal: { baslik: 'Kalori (kcal)', metin: 'Yiyeceklerin vücuda verdiği enerjinin ölçüsü. Vücudun her gün belli bir enerji harcar; bundan azını yersen eksik kalan yağ depolarından karşılanır ve kilo verirsin. Bir dilim ekmek ~71, bir yumurta ~78, bir kutu kola ~139 kcal.' },
  protein: { baslik: 'Protein', metin: 'Kasları korur ve en uzun tok tutan besindir. Et, tavuk, balık, yumurta, süt ürünleri ve baklagillerde bulunur. Kilo verirken yeterli protein, verilen kilonun yağdan gitmesini sağlar.' },
  karbonhidrat: { baslik: 'Karbonhidrat', metin: 'Vücudun hızlı enerji kaynağı: ekmek, pilav, makarna, patates, meyve ve şeker. Hepsi yenebilir; tam tahıllı olanlar, sebze ve meyve daha uzun tok tutar. Şeker ve beyaz unu azaltmak kalori bütçesini rahatlatır.' },
  yag: { baslik: 'Yağ', metin: 'Gerekli bir besin ama en yoğun olanı: 1 gram yağ 9 kcal, protein ve karbonhidrat 4 kcal. Bir yemek kaşığı yağ ~120 kcal eder; bu yüzden küçük miktarlar bile bütçeyi hızla doldurur.' },
  harcama: { baslik: 'Günlük harcama', metin: 'Vücudunun bir günde yaktığı toplam enerji: dinlenirken harcadığın, yürüdüğün, sindirdiğin her şey. Bundan az yersen kilo verirsin. Kiloa önce formülle tahmin eder, birkaç hafta sonra tartı ve kayıtlarından gerçek değerini hesaplar.' },
  // Sıra 10 (Denetim 8 Paket 2 teftişi, P2): Bugün ve Öğünler'de makrolar için tek (?); üç terimin ilk kartı bir arada
  makro: { baslik: 'Protein, karbonhidrat ve yağ', metin: 'Yediklerindeki üç ana besin. Protein kası korur ve tok tutar; karbonhidrat hızlı enerji verir; yağ gereklidir ama gramı en yoğun olanıdır (9 kcal).' },
  trend: { baslik: 'Trend', metin: 'Tartıdaki günlük oynamaları (su, tuz, bağırsak) süzen ortalama çizgi. Tartı bir gün 1 kg artsa bile trend yalnızca biraz kıpırdar. Kararlarını günlük sayıya değil trendin yönüne göre ver.' },
  bki: { baslik: 'Beden kitle indeksi (BKİ)', metin: 'Kilonun boyunun karesine bölümü. 18,5–24,9 normal, 25–29,9 fazla kilolu, 30 ve üstü obezite sayılır. Kas ile yağı ayırmaz; bu yüzden bel ölçüsüyle birlikte değerlendirilir.' },
  // K8 metin diyeti (İnceleme 3 madde 4): ekranlardan kaldırılan açıklamalar burada ve hikâye kartlarında yaşar
  yolculuk: { baslik: 'Hedefe yolculuk', metin: 'Tahmini varış, hedefini her hafta güncelleyen enerji modeliyle hesaplanır. Hedefin %90’ını yersen daha erken, %110’unu yersen daha geç varırsın; kilo verdikçe hız doğal olarak yavaşlar. İlk haftaların hızlı düşüşünün çoğu su. Başlangıç kilonun %5–10’unu vermek bile tansiyon, kan şekeri ve eklem ağrısında ölçülebilir iyileşme sağlar.' },
  denge: { baslik: 'Enerji dengesi', metin: 'Dün aldığın ile harcadığın kalori arasındaki fark. Şeridin sol tarafı açık (kilo verdirir), sağ tarafı fazla. Üçgen, planındaki günlük açık.' },
  seker: { baslik: 'Eklenen şeker', metin: 'Bugün ekranındaki çay ve şeker sayaçlarından hesaplanır; bir küp şeker yaklaşık 2,8 g (≈ 11 kcal). Dünya Sağlık Örgütü (DSÖ) eklenen şekerin günde 25 g’ın altında kalmasını önerir; grafikteki çizgi bu sınır.' },
  suhedef: { baslik: 'Su hedefi', metin: 'Boş bırakırsan hedefe yakın referans kilona göre hesaplanır (35 ml/kg, 2–3,5 L) ve hareket ettiğin günlerde artar. Böbrek ya da kalp hastalığın varsa hedefi doktorunla belirle.' },
  adimhedef: { baslik: 'Adım hedefi', metin: 'Rehberli program sürerken hedefin ilk haftanın ortalamasından başlar ve her hafta 1.000 artar. Sonra son haftanın ortalamasından biraz fazlası olur; 3 gün kayıttan sonra sana göre ayarlanır. En çok 10.000, 60 yaş ve üstünde 8.000 adım.' },
  vucutyagi: { baslik: 'Vücut yağı', metin: 'ABD Donanması formülüyle boyun ve karın (kadınlarda boyun, bel ve kalça) ölçülerinden hesaplanır. ±3–4 puan sapabilir; değişimi izlemek için idealdir. Yağsız kütlenin korunması, verdiğin kilonun yağdan gittiğini gösterir.' },
  foto: { baslik: 'İlerleme fotoğrafları', metin: 'Tartı durduğunda en güçlü motivasyon aynadaki değişimdir. İki haftada bir ön, yan ve arkadan çek; önceki fotoğraf kamerada yarı saydam görünür, aynı pozu kolayca yakalarsın. Fotoğraflar yalnızca bu telefonda durur, hiçbir yere gönderilmez.' },
  kuvvet: { baslik: 'Ev kuvvet programı', metin: 'Kilo verirken kasını korumak için ekipmansız, eklem dostu 7 hareket. İlk iki hafta haftada 2, sonra 3 gün; yaklaşık 20 dakika. Rehberli programın 3. haftasında başlar; istersen hemen başlayabilirsin.' },
  tibbi: { baslik: 'Tıbbi uyarı', metin: 'Kiloa tıbbi bir cihaz değildir ve tanı koymaz. Hesaplamalar bilimsel formüllere dayanan tahminlerdir. Kronik hastalığın, hamileliğin ya da düzenli ilacın varsa beslenme değişikliğini doktorunla planla.' },
  belboy: { baslik: 'Bel / boy oranı', metin: 'Bel çevrenin boyuna bölümü. 0,5\'in altı sağlıklı sayılır: belin boyunun yarısından ince olmalı. Karın bölgesindeki yağı gösterdiği için kalp ve şeker riskini BKİ\'den daha iyi tahmin eder.' },
};

// ---------- Rehberli 4 haftalık başlangıç programı ----------
// Hiç diyet yapmamış biri için: önce görmek, sonra bütçe, sonra hareket, sonra ustalık.
// kontrol: görevin kendiliğinden işaretlenme koşulu (js/program.js). null = kullanıcı kendisi işaretler.
// eylem: görevin düğmesi (tarti, yemek, olcu, su, adim, hareket, tamamla, oneri, ozet, kart:<id>).
// simge ve kisa: "Başlangıç programı" yol haritasındaki hafta kutusu (Y-10); amac: haftanın planında
export const HAFTALAR = [
  { no: 1, ad: 'Öğrenme haftası', simge: 'ogun', kisa: 'Yediğini yaz, nerede olduğunu gör.', amac: 'Bu hafta hedefe uymaya çalışma. Yediğin her şeyi dürüstçe yaz; nerede olduğunu görmek ilk adım.' },
  { no: 2, ad: 'Bütçe haftası', simge: 'hesap', kisa: 'Günlük kalorini aşmamayı dene.', amac: 'Artık günlük kalori hedefini aşmamaya çalışıyoruz. Protein seni tok tutacak, sıvı kalorileri bırakıyoruz.' },
  { no: 3, ad: 'Hareket haftası', simge: 'adim', kisa: 'Su, yürüyüş ve ev antrenmanı ekle.', amac: 'Su, yürüyüş ve haftada iki gün 20 dakikalık ev antrenmanı ekliyoruz. Spor salonu şart değil; sandalye ve duvar yeter.' },
  { no: 4, ad: 'Ustalık haftası', simge: 'baslangic', kisa: 'Dışarıda ve zor günde ne yapacağını öğren.', amac: 'Dışarıda, misafirlikte ve zor bir günde ne yapacağını öğreniyorsun. Hafta sonunda kendi koçun olacaksın.' },
];

const G = {
  tarti: { id: 'tarti', metin: 'Sabah aç karnına tartıl', kontrol: 'tarti', eylem: 'tarti', nasil: 'Tuvaletten sonra, kahvaltıdan önce, aynı kıyafetle tartıl. Tartıyı düz ve sert bir zemine koy (halı olmasın). Çıkan sayıyı yaz; düne göre artması normaldir, Kiloa günlük sayıya değil trende bakar.' },
  yaz: { id: 'yaz', metin: 'Yediğin ve içtiğin her şeyi yaz', kontrol: 'ogunler3', eylem: 'yemek', nasil: 'Kahvaltı, öğle ve akşamı en az birer kalemle yaz. Yemekten hemen sonra yazmak unutmayı önler. Tam bulamazsan en yakın yemeği seç: yaklaşık doğru, hiç yazmamaktan iyidir.' },
  tamam: { id: 'tamam', metin: 'Gün sonunda “Günü tamamla”ya dokun', kontrol: 'tamam', eylem: 'tamamla', nasil: 'Öğünler ekranındaki ilk kartta. Bu, Kiloa’ya o günün eksiksiz yazıldığını söyler. Gerçek harcaman yalnızca tamamlanmış günlerden hesaplanır.' },
  hedef: { id: 'hedef', metin: 'Günlük kalori hedefini aşma', kontrol: 'hedef', eylem: 'yemek', nasil: 'Bugün ekranındaki halka senin yakıt bütçen. Akşama kadar halkayı taşırmamaya çalış. Gün sonunda “Günü tamamla” dediğinde bu görev kendiliğinden işaretlenir.' },
  protein: { id: 'protein', metin: 'Protein hedefinin en az %80’ine ulaş', kontrol: 'protein', eylem: 'oneri', nasil: 'Her öğüne avuç içi kadar protein ekle: yumurta, tavuk, balık, köfte, süzme yoğurt, lor, baklagil. 100 g tavuk göğsü ~30 g, 200 g süzme yoğurt ~20 g, bir yumurta ~6 g protein.' },
  su: { id: 'su', metin: 'Su hedefini tamamla', kontrol: 'su', eylem: 'su', nasil: 'Her öğünle bir bardak, aralarda saat başı bir bardak. Yanında bir şişe taşımak işi kolaylaştırır. Hepsini birden içme.' },
  olcu: { id: 'olcu', metin: '4 temel ölçünü al: boyun, bel, karın, kalça', kontrol: 'olcu4', eylem: 'olcu', nasil: 'Terzi mezurası yoksa bir ip ya da şarj kablosuyla ölç, parmağınla işaretle, sonra cetvel veya metreyle uzunluğunu oku. Ayna karşısında, sabah aç karnına ölç. Her bölgenin nasıl ölçüleceğini kart adım adım gösterir.' },
  ozet: { id: 'ozet', metin: 'Haftanın özetine bak', kontrol: 'ozet', eylem: 'ozet', nasil: 'Bu hafta kaç gün yazdın, ortalama ne kadar yedin, kilonun yönü ne? Özet sana bir sonraki hafta için tek bir öneri verir.' },
};
G.antrenman = { id: 'antrenman', metin: 'Ev antrenmanı (~20 dakika)', kontrol: 'antrenman', eylem: 'antrenman', nasil: 'Sandalye, duvar, basamak ve su şişeli bir çantayla 7 hareket. Ekran seni adım adım yönlendirir, setler arasında dinlenme sayar. Ağrı olursa her hareketin kolay alternatifi var. Antrenman kalori hedefini artırmaz; amacı kilo verirken kasını korumak.' };
G.adimHedef = { id: 'adim', metin: 'Bu haftanın adım hedefine ulaş', kontrol: 'adimHedef', eylem: 'adim', nasil: 'Hedef ilk haftaki ortalama adımından başlar ve her hafta 1.000 artar (en fazla 10.000; 60 yaş ve üstünde 8.000). Bugün’deki adım kutusu aynı hedefi gösterir. Telefonundaki sağlık uygulamasındaki adımı akşam buraya yaz ya da Health Connect bağlıysa kendiliğinden gelir. Hava uygun değilse evde: koridorda tempolu yürü, yerinde yürü, merdiven in-çık.' };
// Sıra 9 / P1-10: yüksek tansiyonda haftada bir ölçüm görevi (programın her haftasının 2. günü, sonra da aynı döngü;
// program.js gununGorevleri ekler). Hamilelik ve emzirmede de geçerli (kilo verme görevi değil).
export const TANSIYON_GOREVI = { id: 'tansiyon', metin: 'Tansiyonunu ölç (haftada bir)', kontrol: 'tansiyon', eylem: 'tansiyon', nasil: 'Sabah, kahvaltıdan ve ilaçtan önce ölç. 5 dakika oturup dinlen, kolun kalp hizasında olsun, konuşma. Bir dakika arayla iki kez ölç, ikisini de yaz. İki ölçümde de 140/90 ve üstü çıkarsa Kiloa doktora görünmeni söyler.' };
const kart = (id, metin) => ({ id: 'kart-' + id, metin, kontrol: 'kart:' + id, eylem: 'kart:' + id });
const adim = (n) => ({ id: 'adim', metin: `${n.toLocaleString('tr-TR')} adım at`, kontrol: `adim:${n}`, eylem: 'adim', nasil: 'Telefonundaki sağlık uygulamasında günlük adımına bak, akşam buraya yaz. Adımı artırmanın kolay yolları: telefonla konuşurken yürü, bir durak önce in, asansör yerine merdiven, yemekten sonra kısa tur.' });
const yuru = (dk) => ({ id: 'yuruyus', metin: dk <= 10 ? 'Yemekten sonra 10 dakika yürü' : `${dk} dakika tempolu yürü`, kontrol: `yuruyus:${dk}`, eylem: 'hareket', nasil: 'Konuşabileceğin ama şarkı söyleyemeyeceğin hızda yürü. Bölebilirsin: üç kez 10 dakika da sayılır. “Hareket ekle”den yürüyüşü seç; Kiloa kaç kalori yaktığını hesaplar.' });

export const PROGRAM = [
  { baslik: 'Başlangıç günü', not: 'Bugün sadece mevcut durumu kaydediyoruz: kilon, ölçülerin ve ne yediğin. Hedef yok, yargı yok.', gorevler: [G.tarti, G.olcu, G.yaz] },
  { baslik: 'Kalori nedir?', gorevler: [kart('kalori', '“Kalori nedir?” kartını oku'), G.yaz, G.tarti] },
  { baslik: 'Gizli kaloriler', not: 'Çoğu insan yediğinin bir kısmını yazmayı unutur: yağ, şeker, ekmek, atıştırmalık.', gorevler: [{ id: 'gizli', metin: 'Salata yağını, çaydaki şekeri ve ekmeği de yaz', kontrol: null, nasil: 'Bir yemek kaşığı yağ ~120 kcal, bir küp şeker ~11 kcal, bir dilim ekmek ~71 kcal. Ev yemeklerindeki pişirme yağı Kiloa’daki değerlere zaten dahil; ama salataya döktüğün yağı ve çaya attığın şekeri ayrıca yaz.' }, G.yaz, G.tamam] },
  { baslik: 'Tartı neden oynar?', gorevler: [kart('trend', '“Tartı neden oynar?” kartını oku'), G.tarti, G.yaz] },
  { baslik: 'Gözle porsiyon', gorevler: [kart('porsiyon', '“El ölçüsü” kartını oku'), G.yaz, G.tamam] },
  { baslik: 'Hafta sonu da yaz', gorevler: [kart('hafta-sonu', '“Hafta sonu dengesi” kartını oku'), G.yaz, { id: 'checkup', metin: 'Başlangıç kontrolü için kan tahlili randevusu al (isteğe bağlı)', kontrol: null, eylem: 'tahlil', nasil: 'Aile hekiminden isteyebilirsin: açlık şekeri, HbA1c, kolesterol (LDL, HDL, trigliserit) ve ALT. Sonuçları Ölçüm > Sağlık > Kan tahlili’ne yaz; üç ay sonra tekrarlatınca kilo verdikçe değerlerin nasıl düzeldiğini rakamla görürsün. Randevuyu aldıysan ya da istemiyorsan işaretle.' }] },
  { baslik: 'İlk haftanın özeti', not: 'İlk hafta kilo hızlı düşebilir; bunun çoğu su. Hızın yavaşlaması normal.', gorevler: [G.ozet, G.tarti, G.tamam] },

  { baslik: 'Bütçe haftası başlıyor', not: 'Halka artık senin bütçen. Bugün ilk kez hedefi aşmamayı deniyoruz.', gorevler: [G.hedef, kart('yag', '“Bir kaşık yağ ≈ 120 kcal” kartını oku'), G.tarti] },
  { baslik: 'Her öğüne protein', gorevler: [kart('protein', '“Protein” kartını oku'), G.protein, G.hedef] },
  { baslik: 'Sıvı kaloriyi bırak', gorevler: [{ id: 'sivi', metin: 'Şekerli içecek içme (kola, meyve suyu, şekerli çay)', kontrol: 'sivi', eylem: 'kart:sivi-kalori', nasil: 'Yerine su, soda, sade çay ya da kahve, ayran veya zero içecek. Gün sonunda “Günü tamamla” dediğinde kayıtlarına bakılarak işaretlenir.' }, { id: 'cayseker', metin: 'Çay şekerini yarıya indir', kontrol: 'cayseker', eylem: 'sayac', nasil: 'Bugün ekranındaki çay sayacına her bardağı ve her küp şekeri işaretle. Geçen hafta ortalaman kaç küpse bugün en fazla yarısı. Sayaç geçmişin yoksa: iki bardağa en fazla bir küp. Günde 8 çay × 2 şeker ≈ 170 kcal; yarıya indirmek ayda ~2.600 kcal eder.' }, G.hedef] },
  { baslik: 'Ekmeği say', gorevler: [kart('ekmek', '“Ekmeği sayılabilir yap” kartını oku'), { id: 'ekmek', metin: 'Her öğünden önce kaç dilim ekmek yiyeceğine karar ver', kontrol: null, nasil: 'Dilimleri baştan tabağına al, ekmek sepetini masada bırakma. İki dilim yeterli; tam buğday ya da çavdar daha uzun tok tutar.' }, G.hedef] },
  { baslik: 'Akşamı planla', gorevler: [{ id: 'plan', metin: 'Akşam yemeğini öğleden planla', kontrol: null, eylem: 'oneri', nasil: 'Öğünler ekranında “Kalan kalori için öneriler”e bak; akşam ne yiyeceğini önceden seçmek, acıkınca rastgele yemeyi önler.' }, G.protein, G.tarti] },
  { baslik: 'Dışarıda yemek', gorevler: [kart('disarida', '“Dışarıda yemek” kartını oku'), G.hedef, G.tarti] },
  { baslik: 'İki haftalık değerlendirme', not: 'Ölçülerine yeniden bak: tartı yavaşlasa bile bel genelde küçülmeye devam eder.', gorevler: [G.ozet, G.olcu, G.tarti] },

  { baslik: 'Hareket haftası başlıyor', not: 'Bugün ev kuvvet programının ilk antrenmanı: kilo verirken kasını korur.', gorevler: [G.antrenman, G.adimHedef, G.tarti] },
  { baslik: 'Yemekten sonra 10 dakika', not: 'Yemekten sonra kısa yürüyüş kan şekerini dengeler ve tatlı isteğini azaltır.', gorevler: [yuru(10), G.hedef, G.su] },
  { baslik: 'Susuzluk açlık gibi hissettirir', gorevler: [kart('su-aclik', '“Susuzluk açlık gibi” kartını oku'), G.su, G.adimHedef] },
  { baslik: 'Fazla bir gün olursa', gorevler: [G.antrenman, kart('kotu-gun', '“Fazla bir gün planı bozmaz” kartını oku'), G.hedef] },
  { baslik: 'Yarım saat', gorevler: [yuru(30), G.su, G.tarti] },
  { baslik: 'Uyku da diyetin parçası', gorevler: [kart('uyku', '“Az uyku iştahı açar” kartını oku'), G.adimHedef, G.protein] },
  { baslik: 'Üç haftanın özeti', gorevler: [G.ozet, G.adimHedef, G.tarti] },

  { baslik: 'Tabak modeli', not: 'Kalori saymadan da dengeli tabak kurmayı öğreniyoruz.', gorevler: [kart('tabak', '“Tabak kuralı” kartını oku'), G.antrenman, G.hedef] },
  { baslik: 'Misafirlik', gorevler: [kart('misafir', '“Misafirlikte” kartını oku'), G.adimHedef, G.su] },
  { baslik: 'Plato nedir?', gorevler: [kart('plato', '“Plato normaldir” kartını oku'), G.protein, G.tarti] },
  { baslik: 'Kendi başına bir gün', not: 'Bugün kart okumak yok; öğrendiklerini uygula.', gorevler: [G.antrenman, G.hedef, G.protein] },
  { baslik: 'Kendi kuralın', gorevler: [{ id: 'kural', metin: 'Kendine bir kural koy', kontrol: null, nasil: 'Örnek: “Akşam 21’den sonra yemem”, “Kola yerine soda”, “Ekmek en fazla iki dilim”, “Her öğünde önce salata”. Kendi koyduğun kural, dışarıdan gelenden daha uzun yaşar.' }, G.hedef, G.adimHedef] },
  { baslik: 'Tuzu fark et', gorevler: [kart('tuz', '“Tuz ve tansiyon” kartını oku'), yuru(30), G.su] },
  { baslik: 'Program tamam: ölçü günü', not: 'Dört hafta önceki sana bak. Bundan sonra Kiloa seni haftalık rutinle takip edecek.', gorevler: [G.olcu, G.ozet, G.tarti] },
];

// Program bittikten sonra her gün: tartı ve hedef; pazartesi haftalık değerlendirme, iki haftada bir ölçü günü.
G.hazirlik = { id: 'hazirlik', metin: 'Pazar hazırlığı', eylem: 'haftalikMenu', nasil: 'Yaklaşık 45 dakika. Haftanın baklagilini haşla (kavanozda buzdolabında 4–5 gün dayanır), tavuğu marine et, 6–8 yumurta haşla, sebzeleri yıkayıp doğra. Hafta içi akşam yemeği 15 dakikaya iner, dışarıdan söyleme isteği azalır. Haftalık menün varsa alışveriş listesi hazır.' };

// Hafifletme önerileri (takas). ayni: aynı gramla değiştir; porsiyon: seçeneğin kendi 1 porsiyonu.
export const TAKASLAR = [
  { kaynak: ['patates-kizartmasi'], yerine: 'firin-patates', olcu: 'ayni', neden: 'kızartma yerine fırın' },
  { kaynak: ['hamsi-tava'], yerine: 'hamsi-izgara', olcu: 'ayni', neden: 'tava yerine ızgara' },
  { kaynak: ['patlican-kizartmasi'], yerine: 'patlican-kozlenmis', olcu: 'ayni', neden: 'kızartma yerine közleme' },
  { kaynak: ['tavuk-but-derili'], yerine: 'tavuk-but-izgara', olcu: 'ayni', neden: 'derisini çıkar' },
  { kaynak: ['tavuk-nugget', 'kalamar-tava'], yerine: 'tavuk-sis', olcu: 'porsiyon', neden: 'pane yerine ızgara' },
  { kaynak: ['sahanda-yumurta'], yerine: 'haslanmis-yumurta', olcu: 'ayni', neden: 'yağsız pişir' },
  { kaynak: ['mihlama', 'sucuklu-yumurta'], yerine: 'menemen', olcu: 'porsiyon', neden: 'daha hafif yumurta' },
  { kaynak: ['beyaz-peynir'], yerine: 'beyaz-peynir-light', olcu: 'ayni', neden: 'light peynir' },
  { kaynak: ['kasar-peyniri'], yerine: 'kasar-light', olcu: 'ayni', neden: 'light kaşar' },
  { kaynak: ['lor-peyniri'], yerine: 'lor-yagsiz', olcu: 'ayni', neden: 'yağsız lor' },
  { kaynak: ['yogurt-tam-yagli'], yerine: 'yogurt-light', olcu: 'ayni', neden: 'light yoğurt' },
  { kaynak: ['suzme-yogurt'], yerine: 'suzme-yogurt-yagsiz', olcu: 'ayni', neden: 'yağsız süzme' },
  { kaynak: ['sut-tam-yagli'], yerine: 'sut-yarim-yagli', olcu: 'ayni', neden: 'yarım yağlı süt' },
  { kaynak: ['krem-peynir'], yerine: 'krem-peynir-light', olcu: 'ayni', neden: 'light krem peynir' },
  { kaynak: ['mayonez'], yerine: 'mayonez-light', olcu: 'ayni', neden: 'light mayonez' },
  { kaynak: ['dana-kiyma'], yerine: 'dana-kiyma-yagsiz', olcu: 'ayni', neden: 'yağsız kıyma' },
  { kaynak: ['latte'], yerine: 'latte-yagsiz', olcu: 'ayni', neden: 'yağsız sütle' },
  { kaynak: ['beyaz-ekmek'], yerine: 'tam-bugday-ekmek', olcu: 'ayni', neden: 'aynı dilim, daha çok lif', lif: true },
  { kaynak: ['kola', 'gazoz', 'enerji-icecegi', 'meyveli-soda', 'buzlu-cay', 'limonata'], yerine: 'soda', olcu: 'ayni', neden: 'şekersiz içecek' },
  { kaynak: ['meyve-suyu', 'portakal-suyu'], yerine: 'portakal', olcu: 'porsiyon', neden: 'meyvenin kendisi tok tutar' },
  { kaynak: ['cay-sekerli'], yerine: 'cay-sekersiz', olcu: 'ayni', neden: 'şekersiz çay' },
  { kaynak: ['turk-kahvesi-sekerli'], yerine: 'turk-kahvesi-sade', olcu: 'ayni', neden: 'sade kahve' },
  { kaynak: ['pirinc-pilavi'], yerine: 'bulgur-pilavi', olcu: 'ayni', neden: 'pilav yerine bulgur' },
  { kaynak: ['baklava', 'kadayif', 'sekerpare', 'kunefe', 'tulumba', 'revani', 'trilece', 'profiterol'], yerine: 'sutlac', olcu: 'porsiyon', neden: 'şerbetli yerine sütlü tatlı' },
  { kaynak: ['cips', 'kraker'], yerine: 'leblebi', olcu: 'ayni', neden: 'cips yerine leblebi' },
  { kaynak: ['cikolata-sutlu'], yerine: 'cikolata-bitter', olcu: 'ayni', neden: 'bitter çikolata', lif: true },
];

// Sıra 9 / P1-2: ölçü günü dışarıdan gelir (calc.js olcuGunuMu, tek kaynak; bildirim ve Ölçüm ekranıyla aynı gün).
// Eskiden "programGunu % 14 === 1" idi: programın 28. günündeki ölçünün ertesi günü (29.) yine ölçü günüydü.
export function rutinGorevleri(programGunu, haftaGunu, { bakim = false, ayinGunu = 0, olcuGunu = false } = {}) {
  // Bakım: haftalık tartı (pazartesi), aylık ölçü (ayın ilk günü); her gün tartı ve ölçü yükü yok.
  if (bakim) {
    if (ayinGunu === 1) return { baslik: 'Aylık ölçü', gorevler: [G.olcu, G.hedef] };
    if (haftaGunu === 1) return { baslik: 'Haftalık bakım kontrolü', gorevler: [G.tarti, G.ozet, G.hedef] };
    if ([2, 4, 6].includes(haftaGunu)) return { baslik: 'Antrenman günü', gorevler: [G.antrenman, G.hedef] };
    return { baslik: 'Bakım günü', gorevler: [G.hedef, haftaGunu === 0 ? G.hazirlik : G.su] };
  }
  if (olcuGunu) return { baslik: 'Ölçü günü', gorevler: [G.tarti, G.olcu, G.hedef] };
  if (haftaGunu === 1) return { baslik: 'Haftalık değerlendirme', gorevler: [G.tarti, G.ozet, G.hedef] };
  // Salı, perşembe, cumartesi ev antrenmanı (haftada 3).
  if ([2, 4, 6].includes(haftaGunu)) return { baslik: 'Antrenman günü', gorevler: [G.tarti, G.antrenman, G.hedef] };
  if (haftaGunu === 0) return { baslik: 'Hazırlık günü', gorevler: [G.tarti, G.hazirlik, G.hedef] };
  return { baslik: 'Günlük rutin', gorevler: [G.tarti, G.hedef, programGunu % 2 ? G.su : G.adimHedef] };
}

// ---------- Sıra 0 (P0-1, güvenlik): hamilelik ya da emzirme (kayıt modu) ----------
// Kalori açığı önerilmez; Kiloa yalnız kayıt aracıdır. Görevler kayıt odaklı: yaz, günü tamamla, su, haftalık tartı ve özet.
// Kilo verme dili (hedef, bütçe, aşma, hız, varış) yok. Metinler her ekranda aynı (calc.js kayitModu).
export const KAYIT = {
  baslik: 'Doktorunla belirlediğin plan',
  cumle: 'Hamilelik ve emzirme döneminde kilo vermeye yönelik hedef koymuyoruz.',
  not: 'Ne kadar yiyeceğini ve kilo değişimini doktorunla ya da diyetisyeninle belirle; Kiloa kayıtlarını tutar.',
  harcama: 'günlük harcaman',
  // Diyetisyen denetimi P0-3: harcama sayısı hamileliğin 2. ve 3. üç ayında ve emzirmede ihtiyacın altında kalır
  // (IOM 2005 DRI: +340 / +452 kcal, emzirme +330–400; EFSA 2013: +260 / +500, emzirme +500). Sınır gibi okunmasın.
  ihtiyac: 'Hamileliğin dördüncü ayından sonra ve emzirirken ihtiyacın bunun üstündedir (günde yaklaşık 300–500 kcal); bu sayı bir sınır değil.',
  // Sıra 0b (H1–H3): kapanan kartların yerine gelen satırlar
  oruc: 'Hamilelik ve emzirmede aralıklı oruç önerilmez.',
  ramazan: 'Hamilelik ve emzirmede oruç önerilmez, bu yüzden Ramazan modu kapalı. Oruç tutmayı düşünüyorsan önce doktorunla konuş.',
  olcut: 'Hamilelikte bel ve yağ oranı ölçütleri geçerli değil.',
  kuvvet: 'Başlamadan önce doktorunla konuş.',
};
export const KAYIT_HAFTALARI = [1, 2, 3, 4].map((no) => ({
  no, ad: no === 1 ? 'Kayıt haftası' : `${no}. kayıt haftası`,
  simge: ['ogun', 'su', 'kartlar', 'rapor'][no - 1], kisa: ['Yediğini ve içtiğini yaz.', 'Suyunu da yazmaya devam et.', 'Her gün birkaç satır yeter.', 'Kayıtlarını doktoruna götür.'][no - 1],
  amac: no === 1 ? 'Yediğini ve içtiğini yaz. Kayıtların doktorunla konuşurken işine yarar.' : 'Yazmaya devam: düzenli kayıt, doktoruna götüreceğin en net bilgi.',
}));
const K = {
  doktor: { id: 'doktor', metin: 'Beslenme planını doktorunla ya da diyetisyeninle konuş', kontrol: null, eylem: null, nasil: 'Bu dönemde ne kadar yiyeceğin ve kilo değişimin kişiye özeldir. Bir sonraki kontrolünde sor; Kiloa’daki kayıtların ve doktor raporun (Ayarlar › Doktor raporu) bu konuşmayı kolaylaştırır. Konuştuysan işaretle.' },
  tartiHafta: { ...G.tarti, metin: 'Haftalık tartı: sabah aç karnına', nasil: 'Haftada bir, aynı gün ve aynı saatte tartılman yeterli. Tuvaletten sonra, kahvaltıdan önce, aynı kıyafetle. Kilo değişimini doktorun izler; Kiloa yalnızca kaydeder.' },
  ozet: { ...G.ozet, nasil: 'Bu hafta kaç gün yazdın, ortalama ne yedin, ne kadar su içtin? Özet kayıtlarını bir arada gösterir.' },
  tamam: { ...G.tamam, nasil: 'Öğünler ekranındaki ilk kartta. Bu, Kiloa’ya o günün eksiksiz yazıldığını söyler; haftanın özeti ve doktor raporu tamamlanmış günlerden hesaplanır.' },
};
function kayitGunu(haftaGunu, hafta) {
  if (haftaGunu === 1) return hafta === 1
    ? { baslik: 'Başlangıç günü', not: 'Bugün yalnızca kayıt: ne yediğini yaz, istersen tartıl. Hedef yok, yargı yok.', gorevler: [K.tartiHafta, G.yaz, K.doktor] }
    : { baslik: 'Haftalık tartı', gorevler: [K.tartiHafta, G.yaz, G.su] };
  if (haftaGunu === 7) return { baslik: 'Haftanın özeti', gorevler: [K.ozet, G.yaz, K.tamam] };
  return { baslik: 'Kayıt günü', gorevler: [G.yaz, G.su, K.tamam] };
}
export const KAYIT_PROGRAMI = Array.from({ length: 28 }, (_, i) => kayitGunu((i % 7) + 1, Math.floor(i / 7) + 1));
// Program bittikten sonra: haftanın ilk günü (programın 7'li döngüsüne göre) tartı ve özet, diğer günler kayıt
export function kayitRutini(programGunu) {
  const g = ((programGunu - 1) % 7) + 1;
  if (g === 1) return { baslik: 'Haftalık kayıt', gorevler: [K.tartiHafta, K.ozet, G.yaz] };
  return { baslik: 'Kayıt günü', gorevler: [G.yaz, G.su, K.tamam] };
}

export const ORUC_EVRELER = [
  { saat: 0, ad: 'Sindirim', metin: 'Vücut son öğünü sindiriyor, kan şekeri yükseliyor.' },
  { saat: 4, ad: 'Düşüş', metin: 'İnsülin düşmeye başlıyor, vücut depolardan enerji kullanıyor.' },
  { saat: 12, ad: 'Yağ kullanımı', metin: 'Karaciğer glikojeni azalıyor, yağ yakımı belirgin biçimde artıyor.' },
  { saat: 16, ad: 'Hedef bölge', metin: '16 saati geçtin. Bol su iç, öğünü proteinle aç.' },
  { saat: 18, ad: 'Derin oruç', metin: 'Ketonlar yükseliyor. Baş dönmesi ya da halsizlik olursa orucu bitir.' },
];
