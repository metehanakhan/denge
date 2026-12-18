// Mebran plan koçu öğretici konuları (dal 119/mebran-plan, docs/tasarim/MEBRA.md §17). mebraBilgi düzeninde: 2–4 cümle,
// kaynaklı, güncel kılavuz; düz metinde rakam yok (sayılar KILAVUZ'dan ya da calc.js'ten). Tıbbi konularda teşhis ve
// tedavi yok, hekime yönlendirilir. Kayıt modunda (hamilelik / emzirme) ky metni; oruç geçen her satırda "önerilmez".
// Güvenlik sınırları anlatılır, gevşetilmez: taban E 1500 / K 1200, açık ≤ 1000 kcal ve ≤ TDEE %30 (yoğun mod: açık
// ≤ 1250 kcal ve ≤ %40, taban yine aynı; kullanıcı kararı 11 Aralık). HOMA-IR hesabı mebraPlan.homaIr niyetindedir.
import { KILAVUZ, KURUMLAR, ALANLAR, konuEkle } from './mebraBilgi.js';
// 120/mebran: lif hedefi kadın 25 g, erkek 30 g (TÜBER 2022); EFSA 2010 ve DSÖ 2023 yetişkin için en az 25 g
const LIF = { kadin: 25, erkek: 30, kaynak: `Türkiye Beslenme Rehberi (TÜBER) 2022; ${KILAVUZ.lif.kaynak}; DSÖ (WHO) 2023, Carbohydrate intake for adults and children` };
// Var olan kılavuz sayısının üzerine yazılmaz (119/bilgi ile aynı anahtarlar: taban, açık); yalnız eksik olan eklenir
function kilavuzaEkle(o) { for (const [k, v] of Object.entries(o)) if (!(k in KILAVUZ)) KILAVUZ[k] = v; }

kilavuzaEkle({
  proteinKayip: { deger: 1.2, ust: 1.6, birim: 'g/kg', kaynak: 'Leidy HJ ve ark., Am J Clin Nutr 2015;101:1320S; Morton RW ve ark., Br J Sports Med 2018;52:376; ISSN 2017 protein görüşü' },
  tabanErkek: { deger: 1500, birim: 'kcal/gün', kaynak: 'Kiloa güvenlik tabanı; NIH NHLBI 1998 (çok düşük kalorili diyet yalnız hekim gözetiminde)' },
  tabanKadin: { deger: 1200, birim: 'kcal/gün', kaynak: 'Kiloa güvenlik tabanı; NIH NHLBI 1998 (çok düşük kalorili diyet yalnız hekim gözetiminde)' },
  acikUst: { deger: 1000, oran: 30, birim: 'kcal/gün', kaynak: 'Kiloa güvenlik sınırı; NIH NHLBI 1998 (günde 500–1000 kcal açık)' },
  yogunAcik: { deger: 1250, oran: 40, hafta: 12, kontrol: [4, 8], birim: 'kcal/gün', kaynak: 'Kiloa yoğun mod sınırı (kullanıcı kararı, 11 Aralık); NIH NHLBI 1998' },
  oruc: { deger: 16, pencere: 8, birim: 'saat', kaynak: 'Liu D ve ark., NEJM 2022;386:1495; Lowe DA ve ark., JAMA Intern Med 2020;180:1491' },
});
KURUMLAR.push('Diabetologia', 'Br J Sports Med', 'Int J Obes', 'JAMA Intern Med', 'PLoS', 'ESC/EAS');
ALANLAR.plan = 'Plan koçu';

const SIRA = { 4: 'dördüncü', 8: 'sekizinci' };
const KAYNAK_ALISKANLIK = 'NIH NIDDK, Changing Your Habits for Better Health';
export const PLAN_KONULARI = [
  { id: 'aralikli-oruc', alan: 'plan', k: [['aralikli oruc nedir', 19], ['aralikli oruc ise yarar', 20], ['aralikli oruc zayiflatir', 20], ['16 8 nedir', 19], ['16 8 diyeti', 19], ['16 8 aralikli', 19], ['zaman kisitli beslenme', 19], ['aralikli oruc', 15]],
    c: (h) => `Aralıklı oruç, yemekleri günün belli bir saat aralığına toplamaktır; ${h.KL.oruc.deger}:${h.KL.oruc.pencere} düzeninde ${h.KL.oruc.deger} saat yenmez, ${h.KL.oruc.pencere} saatlik aralıkta yenir. Araştırmalarda aynı kaloriyle her gün biraz az yemekten daha fazla kilo kaybettirmediği görülüyor; işe yaradığında nedeni toplam kalorinin azalmasıdır. Hamilelikte, emzirirken, şeker ilacı ya da insülin kullananlarda ve yemekle zorlu bir ilişki geçmişi olanlarda önerilmez; çok acıkırsan ya da başın dönerse beklemek zorunda değilsin.`,
    ky: 'Hamilelikte ve emzirirken aralıklı oruç ve uzun açlık önerilmez; öğünlerini düzenli saatlerde yemek en doğrusu. Beslenme düzenini doktorunla birlikte planla.',
    cip: ['Yeme pencerem açıldı mı?', 'Öğün sayısı önemli mi?'], kaynak: `${KILAVUZ.oruc.kaynak}; ADA Standards of Care 2025` },
  { id: 'hdl-yukselt', alan: 'plan', k: [['hdl yukselt', 20], ['hdl nasil yuksel', 20], ['hdl artir', 20], ['hdl dusuk', 19], ['iyi kolesterol yukselt', 20], ['iyi kolesterolu artir', 20]],
    c: 'HDL “iyi kolesterol” diye bilinir; düzenli hareket, özellikle tempolu yürüyüş, sigarayı bırakmak ve fazla kiloyu vermek onu yükseltmenin en etkili yollarıdır. Trans yağı ve şekerli yiyecekleri azaltıp zeytinyağı, kuruyemiş ve balık gibi doymamış yağları seçmek de yardım eder. Değerini ve tedavi gerekip gerekmediğini hekimin değerlendirir.',
    ky: 'HDL “iyi kolesterol” diye bilinir; düzenli hafif hareket, sigaradan uzak durmak ve zeytinyağı, kuruyemiş, balık gibi doymamış yağlar onu destekler. Hamilelikte kan yağları doğal olarak değişir; değerlerini doktorun değerlendirir.',
    cip: ['Omega 3 nedir?', 'Kolesterol için ne yemeli?'], tibbi: true, kaynak: 'AHA, HDL (Good), LDL (Bad) Cholesterol and Triglycerides; ESC/EAS 2019 Dislipidemi kılavuzu' },
  { id: 'b12-metilkobalamin', alan: 'plan', k: [['metilkobalamin', 18], ['siyanokobalamin', 18], ['b12 hangi form', 20], ['b12 metil', 20], ['metil b12', 20], ['b12 cesitleri', 20], ['b12 hangisi daha iyi', 20]],
    c: 'B12 takviyelerinde en sık siyanokobalamin ve metilkobalamin bulunur; ikisi de vücutta aynı işi yapan etkin biçime dönüşür ve çoğu insanda birinin ötekinden üstün olduğu gösterilmemiştir. Hangi biçimi, hangi dozda ve ne kadar süre kullanacağına tahlil sonucuna göre hekimin karar verir. B12 en çok et, balık, yumurta ve süt ürünlerinde bulunur.',
    cip: ['B12 nelerde var?', 'Takviye kullanmalı mıyım?'], tibbi: true, kaynak: 'NIH ODS, Vitamin B12 Fact Sheet for Health Professionals' },
  { id: 'ferritin-demir', alan: 'plan', k: [['ferritin ile demir', 20], ['ferritin demir fark', 20], ['demir ve ferritin', 20], ['ferritin demir ayni', 20], ['serum demir ferritin', 20], ['demir ferritin farki', 20]],
    c: 'Serum demiri kandaki o anki demiri gösterir ve gün içinde, hatta son öğüne göre değişir; ferritin ise vücudun demir deposunu yansıtır. Bu yüzden demir eksikliğini anlamada ferritin daha güvenilir bir göstergedir, ama iltihap ya da enfeksiyon varken yanıltıcı biçimde yüksek çıkabilir. Değerlerini birlikte hekimin yorumlar; demir takviyesine de o karar verir.',
    cip: ['Demir eksikliği', 'Çay demir emilimini etkiler mi?'], tibbi: true, kaynak: 'DSÖ (WHO) 2020, Guideline on use of ferritin concentrations to assess iron status; NIH ODS, Iron Fact Sheet' },
  { id: 'protein-kas-koruma', alan: 'plan', k: [['kilo verirken protein', 20], ['protein kas koru', 20], ['yuksek protein diyeti', 20], ['diyette kac gram protein', 20], ['kilo verirken kac gram protein', 20], ['yuksek proteinli beslenme', 19]],
    c: (h) => `Kilo verirken yeterli protein kası korumaya yardım eder; araştırmalar kilo başına günde yaklaşık ${h.bir(h.KL.proteinKayip.deger)}–${h.bir(h.KL.proteinKayip.ust)} g'ın direnç çalışmasıyla birlikte kas kaybını azalttığını gösteriyor. Fazla kilolularda hesap genellikle referans kiloyla yapılır; Kiloa'nın protein hedefi de böyle hesaplanır ve ilk haftalarda yavaşça yükselir. Böbrek hastalığın varsa protein miktarını doktorunla belirle.`,
    ky: 'Protein kasların ve dokuların yapı taşıdır; her öğüne bir protein kaynağı koymak iyi bir başlangıçtır. Hamilelikte ve emzirirken protein ihtiyacı artar; miktarını doktorunla ya da diyetisyeninle belirle.',
    cip: ['Protein nereden alırım?', 'Direnç antrenmanı neden önemli?'], kaynak: KILAVUZ.proteinKayip.kaynak },
  { id: 'ogun-siralamasi', alan: 'plan', k: [['siralama kurali', 20], ['once sebze sonra', 20], ['yemek sirasi', 18], ['yemek siralamasi', 19], ['once protein sonra karbonhidrat', 20], ['sebzeyle basla', 18], ['salatayla basla', 18]],
    c: 'Öğüne önce sebze ya da salatayla, sonra proteinle başlayıp karbonhidratı en sona bırakmak, yemek sonrası kan şekerinin daha yavaş yükselmesine yardım eder. Lif ve protein mideyi daha yavaş boşaltır ve tokluğu uzatır. Bu bir sihir değil, toplam kalori yine belirleyicidir; ama uygulaması kolay bir alışkanlıktır.',
    cip: ['Glisemik indeks nedir?', 'Tabak modeli nedir?'], kaynak: 'Shukla AP ve ark., Diabetes Care 2015;38:e98 (yemek sırası ve kan şekeri)' },
  { id: 'lif-hedef', alan: 'plan', k: [['gunde kac gram lif', 20], ['kac gram lif yemeli', 20], ['lif ne kadar olmali', 20], ['lif hedefim kac', 20], ['ne kadar lif yemeli', 20]],
    // 120/mebran: kişiye göre (kadın 25 g, erkek 30 g; TÜBER 2022), EFSA ve DSÖ yetişkin için en az 25 g
    c: (h) => `Günlük lif hedefi kadınlarda ${LIF.kadin} g, erkeklerde ${LIF.erkek} g; senin için yaklaşık ${h.p.cinsiyet === 'e' ? LIF.erkek : h.p.cinsiyet === 'k' ? LIF.kadin : `${LIF.kadin}–${LIF.erkek}`} g. EFSA ve DSÖ de yetişkinlere günde en az ${h.KL.lif.deger} g önerir. Her öğüne sebze, baklagil ya da tam tahıl koymak bu hedefe kendiliğinden götürür; lifi birkaç haftada yavaşça artır ve suyunu da artır.`,
    cip: ['Lifi nasıl artırırım?', 'Lif gaz yapar mı?', 'Besin çeşitliliği nedir?'], kaynak: `${LIF.kaynak}; Harvard T.H. Chan, The Nutrition Source: Fiber` },
  { id: 'eklenen-yag', alan: 'plan', k: [['eklenen yag', 19], ['yag limiti', 18], ['yag siniri', 18], ['yemege kac kasik yag', 20], ['gunde kac kasik zeytinyagi', 20], ['yagi olcerek', 18], ['eklenen yag siniri', 20]],
    c: (h) => `Yağ sağlıklıdır ama gramı en yüksek kalorili besindir: ${h.pk('zeytinyagi', 1)}. Bu yüzden planlarda yemeğe eklenen yağ kaşıkla ölçülür ve gün için bir sınır konur. Tencereye gözle dökmek yerine kaşıkla ölçmek, fark edilmeden biriken kaloriyi önler.`,
    cip: ['Zeytinyağı kilo aldırır mı?', 'Kızartma yerine ne yapabilirim?'], kaynak: 'Türkiye Beslenme Rehberi (TÜBER) 2022; FAO 2003 enerji katsayıları; USDA FoodData Central' },
  { id: 'haftalik-tarti-trend', alan: 'plan', k: [['haftalik tarti neden', 20], ['haftada bir tartilmak', 20], ['neden haftada bir tarti', 20], ['ayni gun tartil', 19], ['haftada bir tartil', 19]],
    c: 'Kilo gün içinde su, tuz ve bağırsak içeriğine göre bir iki kilo oynar; tek bir tartı bu yüzden yanıltabilir. Haftada bir, aynı gün ve aynı koşulda (sabah, tuvaletten sonra, aç karnına) tartılmak ve haftalar boyunca trende bakmak gerçek değişimi gösterir. Kiloa tartılarının hareketli ortalamasını bu yüzden çizer.',
    ky: 'Hamilelikte kilo değişimini doktorun izler; tartıyı aynı gün ve aynı koşulda yapmak karşılaştırmayı kolaylaştırır. Değerlendirmeyi doktoruna bırak.',
    cip: ['Tartı neden arttı?', 'Trend nasıl hesaplanıyor?'], kaynak: 'Hall KD ve ark., Lancet 2011;378:826; NIH NIDDK, Body Weight Planner' },
  { id: 'asamali-hedef', alan: 'plan', k: [['asamali hedef', 19], ['ara hedef nedir', 19], ['hedefi asamalara bol', 20], ['kilometre tasi hedef', 19], ['asama asama kilo', 20], ['hedef neden asamali', 20]],
    c: (h) => `Büyük bir hedefi birkaç aşamaya bölmek yolu yönetilebilir kılar: ilk durak genellikle kilonun yüzde ${h.KL.kayipYuzde.deger}–${h.KL.kayipYuzde.ust}'udur. Bu ilk kayıp bile tansiyon, kan şekeri ve kan yağlarında anlamlı iyileşme sağlar. Bazı planlar aşamalar arasında kısa bir bakım dönemi koyar; bu yeni kiloya alışmayı kolaylaştırabilir.`,
    ky: 0,
    cip: ['Bakım kalorisi nedir?', 'Küçük hedef koymak işe yarar mı?'], kaynak: `${KILAVUZ.kayipYuzde.kaynak}; Byrne NM ve ark., Int J Obes 2018;42:129` },
  { id: 'bakim-kalorisi', alan: 'plan', k: [['bakim kalorisi nedir', 20], ['hedefe ulasinca ne yiyecegim', 20], ['kiloyu korumak icin kac kalori', 20], ['bakim donemi', 18], ['hedefe ulastiktan sonra', 19], ['hedefe ulasinca kalori', 20]],
    c: (h) => `Bakım kalorisi kilonu korumak için harcadığın kadar yemendir; senin için bugün yaklaşık ${h.kcal(h.pl.tdee)}. Hedefe ulaşınca kaloriyi birden değil, birkaç haftada adım adım bu düzeye çıkarmak kiloyu korumayı kolaylaştırır. Kilo verdikçe harcama da biraz azalır; bu yüzden bakım kalorisi zamanla yeniden hesaplanır.`,
    ky: 0,
    cip: ['TDEE nedir?', 'Hedefime ne zaman ulaşırım?'], kaynak: 'Hall KD ve ark., Lancet 2011;378:826; NIH NIDDK, Body Weight Planner' },
  { id: 'sapma-yonetimi', alan: 'plan', k: [['sapmadan sonra', 20], ['sapma olunca', 19], ['plandan saptiktan sonra', 20], ['sapma yonetimi', 19], ['sapma yapinca ne yap', 20]],
    c: 'Plan dışı bir öğün planı bozmaz; asıl fark yaratan sonraki öğündür. Sonraki öğünü atlamadan her zamanki düzeninle ye; telafi etmeye çalışmak çoğu zaman yeni bir sapma getirir. Kısa bir yürüyüş ve bol su iyi gelir; tek bir güne değil, haftanın geneline bak.',
    cip: ['Bugün çok yedim', 'Plan dışı yedim'], kaynak: `${KAYNAK_ALISKANLIK}; Smith CF ve ark., Appetite 1999;32:295` },
  { id: 'kafein-su', alan: 'plan', k: [['kahve susuzluk', 20], ['kafein su kaybettir', 20], ['kahve idrar sok', 20], ['kahve vucudu kurutur', 20], ['kafein susuzluk', 20]],
    c: (h) => `Ölçülü kahve ve çay vücudu susuz bırakmaz; içindeki su, kafeinin hafif idrar söktürücü etkisini büyük ölçüde karşılar. Yine de sıvının çoğunu sudan almak ve kafeini günde ${h.sayi(h.KL.kafein.deger)} mg'ın altında tutmak iyi bir kuraldır. Öğleden sonra kafeini azaltmak uykuya da iyi gelir.`,
    ky: (h) => `Ölçülü kahve ve çay vücudu susuz bırakmaz, ama sıvının çoğunu sudan almak en iyisidir. Hamilelikte ve emzirirken EFSA kafeini günde ${h.sayi(h.KL.kafeinGebe.deger)} mg ile sınırlamayı önerir.`,
    cip: ['Çay sudan sayılır mı?', 'Günde kaç kahve içebilirim?'], kaynak: `${KILAVUZ.kafein.kaynak}; Mayo Clinic, Water: How much should you drink every day?` },
  { id: 'uyku-kortizol', alan: 'plan', k: [['stres hormonu kilo', 20], ['kortizol nedir', 19], ['stres hormonu', 18], ['kortizol yuksek', 19], ['kortizolu dusur', 20], ['kortizol hormonu', 19]],
    c: (h) => `Kortizol, stres ve uykusuzlukla yükselen bir hormondur; kısa uyku açlık ve tokluk hormonlarını da bozarak iştahı artırır. Gecede en az ${h.KL.uyku.deger} saat uyku, düzenli yatış saati ve gün içinde kısa yürüyüşler stresi ve iştahı dengeler. Kortizolü düşürdüğü söylenen takviyelerin kanıtı zayıftır; sürekli yorgunluk ya da açıklanamayan kilo değişimi varsa hekimine danış.`,
    cip: ['Uykusuzluk kilo aldırır mı?', 'Stresliyken yiyorum'], kaynak: `${KILAVUZ.uyku.kaynak}; Spiegel K ve ark., Ann Intern Med 2004;141:846` },
  { id: 'sabah-ac-yuruyus', alan: 'plan', k: [['sabah ac yuruyus', 20], ['sabah ac karnina yuruyus', 20], ['kahvaltidan once yuruyus', 20], ['ac karnina yurumek', 20], ['sabah yuruyusu ac', 20]],
    c: 'Sabah aç karnına yürüyüşün o saatte biraz daha fazla yağ kullandırdığı gösterilmiştir, ama gün sonunda toplam kayıpta tok yürüyüşten belirgin bir farkı yoktur; kanıt düzeyi düşük ile orta arasıdır. Asıl değeri, günü hareketle başlatan kolay bir alışkanlık olmasıdır. Şeker ilacı kullanıyorsan ya da başın dönüyorsa önce hafif bir şey ye.',
    ky: 'Sabah hafif bir yürüyüş günü hareketle başlatan kolay bir alışkanlıktır. Hamilelikte aç karnına uzun yürüyüş yerine hafif bir şey yedikten sonra yürümek daha güvenlidir; hareket planını doktorunla konuş.',
    cip: ['Aç karnına spor yağ yakar mı?', 'Günde kaç adım atmalıyım?'], kaynak: 'Schoenfeld BJ ve ark., J Int Soc Sports Nutr 2014;11:54 (aç ve tok kardiyo)' },
  { id: 'direnc-kilo-verirken', alan: 'plan', k: [['direnc antrenmani neden', 20], ['direnc antrenmani onemli', 20], ['kilo verirken agirlik', 20], ['agirlik kaldirmak kilo verirken', 20], ['direnc calismasi', 19]],
    c: (h) => `Kilo verirken direnç çalışması kasa hâlâ gerekli olduğunu söyler; böylece kaybedilenin daha büyük kısmı yağdan gelir. DSÖ yetişkinlere haftada en az ${h.KL.kuvvetGun.deger} gün kas güçlendirici çalışma önerir; squat, şınav ve kürek gibi büyük kas gruplarını çalıştıran hareketlerle başlanabilir. Ağırlığı haftalar içinde yavaşça artırmak ilerlemeyi sürdürür.`,
    ky: 0,
    cip: ['Evde nasıl kuvvet çalışırım?', 'Kas kaybını nasıl önlerim?'], kaynak: `${KILAVUZ.kuvvetGun.kaynak}; Cava E ve ark., Adv Nutr 2017;8:511` },
  { id: 'agresif-acik', alan: 'plan', k: [['agresif acik nedir', 20], ['agresif acik', 18], ['hizlandirilmis diyet nedir', 20], ['neden daha fazla acik', 20], ['acigi neden artirmiyorsun', 20], ['daha buyuk acik neden', 20]],
    c: (h) => `Agresif açık, harcamanın çok altında yemektir; ilk haftalarda tartı hızlı iner ama kaybın daha büyük kısmı su ve kastır, yorgunluk ve sonradan geri alma da artar. Kiloa bu yüzden günlük hedefi ${h.kadin ? 'kadınlarda' : 'erkeklerde'} ${h.kcal(h.kadin ? h.KL.tabanKadin.deger : h.KL.tabanErkek.deger)} altına indirmez; açığı da günde en çok ${h.kcal(h.KL.acikUst.deger)} ve harcamanın %${h.KL.acikUst.oran}'u ile sınırlar. Daha hızlı ilerlemek istersen adımı, direnç çalışmasını, proteini ve uykuyu artırmak güvenli yollardır.`,
    ky: 0,
    cip: ['Kas kaybını nasıl önlerim?', 'Kalori açığı ne?'], kaynak: `${KILAVUZ.acikUst.kaynak}; Cava E ve ark., Adv Nutr 2017;8:511` },
  { id: 'yogun-mod', alan: 'plan', k: [['yogun mod nedir', 20], ['yogun mod riskleri', 20], ['yogun mod guvenli', 20], ['yogun mod tehlikeli', 20], ['yogun modun riski', 20], ['yogun mod ne demek', 20]],
    c: (h) => { const y = h.KL.yogunAcik; return `Yoğun mod, Kiloa'nın yalnız belirli koşullarda ve onayınla açtığı daha büyük bir açıktır: açık en çok ${h.kcal(y.deger)} ve harcamanın %${y.oran}'ı olur, taban hiç değişmez; en çok ${y.hafta} hafta sürer ve ${SIRA[y.kontrol[0]]} ile ${SIRA[y.kontrol[1]]} haftada kontrol edilir. Hızlı kayıp kas kaybını, safra kesesi taşı riskini, yorgunluğu ve baş dönmesini artırabilir. Başlamadan önce hekiminle konuşmanı öneririm; halsizlik ya da baş dönmesi olursa normal moda dön.`; },
    ky: 'Hamilelikte ve emzirirken yoğun mod sunulmaz; bu dönemde kilo vermeye çalışılmaz. Beslenmeni doktorunla birlikte planlamak en doğrusu.',
    cip: ['Kas kaybını nasıl önlerim?', 'Günlük hedeflerim neler?'], tibbi: true, kaynak: `${KILAVUZ.yogunAcik.kaynak}; Johansson K ve ark., Int J Obes 2014;38:279 (düşük kalorili diyette safra taşı riski)` },
];
konuEkle(PLAN_KONULARI);
