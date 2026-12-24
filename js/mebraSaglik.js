// 118/saglik — asistanın sağlık bilinçlendirme bilgisi (internetsiz, gömülü). Kilo yönetiminde hekimle konuşulabilecek
// kontroller ve testler, uyarı işaretleri, ilaç ve takviye bilinci, kişiye göre "Senin için konuşulabilecek kontroller" ve
// "Kontrollerim" günlüğü (s.mebra.kontrol, küçük JSON). Kaynaklar: docs/saglik/KAYNAKLAR.md (her bilgi oradaki bir kılavuza
// dayanır; kaynağı olmayan bilgi "Genel bilgi" diye açıkça yazılır).
// Kurallar: teşhis yok; ilaç, doz ve takviye önerisi yok; kullanıcının yazdığı sonuç yorumlanmaz ("bu değer hastalık" denmez),
// yalnız saklanır ve hatırlatılır. Acil işaretlerde 112. Kayıt modunda (hamilelik / emzirme) nötr metinler.
// Bu dosya saf: DOM yok; metinler sadeleştirilmiş soru (bedenSohbet.sadelestir: küçük harf, aksansız) üzerinde eşlenir.
import { bki, kayitModu } from './calc.js';
import { anahtar, gunFarki } from './store.js';
import { apneRiski } from './saglik.js';

export const UYARI = 'Bu bilgi tıbbi tavsiye değildir; hekiminle konuş.';
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const tarihMetni = (a) => { const [y, m, g] = String(a).split('-').map(Number); return y && m && g ? `${g} ${AYLAR[m - 1]} ${y}` : ''; };
const KAYIT_KIM = 'Bu dönemde doktorunun planına göre.';
const SAGLIK_EYLEM = { tip: 'saglik', ad: 'Sağlık bilgilerim' };

// ---------- 1. Konular ----------
// tur: kontrol (test / ölçüm), uyari (uyarı işareti), bilinc (bilinçlendirme). guclu: tek başına yeter; zayif: soru bağlamıyla
// (BAGLAM) birlikte. besin: beslenme sorusu ("B12 nelerde var") bu konuya gelmez (bilgi bankasının alanı). kontrol: Kontrollerim
// kimliği. kayit: kayıt modunda (hamilelik / emzirme) değişen alanlar; verilmeyen alanlar aynen kalır, kim ve aralık gizlenir.
export const KONULAR = [
  // --- Acil uyarı işaretleri (önce: göğüs ağrısı her şeyin önünde) ---
  {
    id: 'gogusAgrisi', tur: 'uyari', acil: true, ad: 'Göğüs ağrısı',
    guclu: /gogus(um|te|un)? ?(agri|sikis|sanc|bask|yan)|gogsum(de|u)? ?(agri|sikis|yan|bask|sanc)|kalbim (agri|sikis|sanc)|kalp krizi|kalp agrisi/,
    metin: 'Göğüste ağrı, baskı ya da sıkışma varsa, özellikle terleme, nefes darlığı ya da bulantıyla birlikteyse beklemeden 112\'yi ara. Kendin araç kullanarak hastaneye gitme. Bu sırada egzersize ya da plana devam etme; önce güvenliğin.',
    neden: 'Göğüs ağrısının nedeni zararsız da olabilir, ciddi de; ayırt etmek ancak muayeneyle olur. Kalple ilgili durumlarda dakikalar önemlidir.',
    kaynak: 'Genel acil durum bilgisi, 112 tek acil numara (İçişleri Bakanlığı, 2021)',
  },
  {
    id: 'nefesDarligi', tur: 'uyari', acil: true, ad: 'Nefes darlığı',
    guclu: /nefes darlig|nefesim daral|nefes alamiyorum|nefes alam|nefesim kesil|nefes almakta zorlan|solugum kesil|nefessiz kal|bogulacak gibi/,
    metin: 'Dinlenirken başlayan, giderek artan ya da göğüs ağrısı, dudaklarda morarma ya da bayılma hissiyle gelen nefes darlığında beklemeden 112\'yi ara. Hafif bir eforun ardından kısa süren ve dinlenince geçen nefes nefese kalma farklıdır; yine de yeni başladıysa ya da artıyorsa hekimine söyle.',
    neden: 'Nefes darlığı kalp, akciğer ya da başka bir sorunun işareti olabilir; nedenini ancak muayene gösterir.',
    kaynak: 'Genel acil durum bilgisi, 112 tek acil numara (İçişleri Bakanlığı, 2021)',
  },
  {
    id: 'bayilma', tur: 'uyari', acil: true, ad: 'Bayılma',
    guclu: /bayildim|bayilma|bayiliyorum|bayilacak (gibi|oldum)|bayilir gibi|bilincimi kaybet|gozum karardi|gozlerim karar|gozum kararip/,
    metin: 'Bayıldıysan ya da bayılacak gibi oluyorsan önce otur ya da uzan. Göğüs ağrısı, çarpıntı, nefes darlığı varsa ya da egzersiz sırasında bayıldıysan beklemeden 112\'yi ara. Geçmiş görünse de bayılmayı hekimine mutlaka söyle.',
    neden: 'Bayılmanın basit nedenleri de (uzun süre aç ya da susuz kalmak gibi) ciddi nedenleri de (kalp ritmi gibi) olabilir. Hangisi olduğunu hekim ayırır.',
    kaynak: 'Genel acil durum bilgisi, 112 tek acil numara (İçişleri Bakanlığı, 2021)',
  },
  // --- Diğer uyarı işaretleri ---
  {
    id: 'uyarilar', tur: 'uyari', ad: 'Ne zaman beklemeden yardım istemeli?',
    guclu: /ne zaman (doktora|hekime|hastaneye|acile) (git|basvur|gidil)|hangi durumlarda (doktor|hekim|hastane|acil|112)|(tehlike|uyari|alarm) (isaret|belirti)|tehlikeli belirti|acile ne zaman|112 (yi|ye)? ?ne zaman|ne zaman 112|doktora gitmem gereken|hekime gitmem gereken/,
    metin: 'Göğüs ağrısı, ani ya da artan nefes darlığı ve bayılma beklenmez: 112\'yi ara. Sürekli susama ve sık idrar, istemeden kilo kaybı, bacaklarda yeni şişlik ya da yeme düşüncelerinin günü kaplaması ise birkaç gün içinde hekime görünmeyi gerektirir. Belirtini ve ne zaman başladığını yazıp götürmek işini kolaylaştırır.',
    neden: 'Kilo verirken yaşanan bazı yakınmalar plandan değil, fark edilmemiş bir sağlık sorunundan kaynaklanabilir. Erken bakılması çoğu sorunu kolaylaştırır.',
    kaynak: 'ADA 2025 (şeker belirtileri), AAFP 2021 (istemsiz kilo kaybı), NICE NG69 (yeme bozukluğu), 112 (İçişleri, 2021)',
    kayit: { metin: 'Göğüs ağrısı, ani nefes darlığı ve bayılma beklenmez: 112\'yi ara. Hamilelikte ve emzirirken kendini iyi hissetmediğin, alışılmadık bir şey fark ettiğin her durumda doktorunu ara ya da 112\'ye başvur.', neden: 'Bu dönemde küçük görünen bir değişikliği de doktoruna söylemek en doğrusu.' },
  },
  {
    id: 'susama', tur: 'uyari', ad: 'Aşırı susama ve sık idrar',
    guclu: /(cok|surekli|asiri|hep) su(s|z)u(yorum|yorum)|surekli susu|asiri susa|susuzluk hissi|agzim (surekli|hep) kuru|sik (sik )?(idrar|tuvalete|ise)|surekli (idrar|tuvalete)|cok idrar|gece (idrara|tuvalete)|idrara cok cik/,
    metin: 'Sürekli susama ve sık, bol idrara çıkma (özellikle geceleri), istemeden kilo kaybıyla birlikteyse kan şekeri yüksekliğinin işareti olabilir. Bunu kendi kendine ayırt etmek mümkün değil; birkaç gün içinde hekimine görün. Bulantı, kusma ya da sersemlik eşlik ediyorsa beklemeden 112\'yi ara.',
    neden: 'Şeker yüksekliği belirti verdiğinde bile çoğu kişi bunu sıcağa ya da yorgunluğa bağlar. Basit bir kan testi durumu netleştirir.',
    kaynak: 'ADA 2025 (yüksek şekerin klasik belirtileri)',
    kayit: { metin: 'Hamilelikte sık idrara çıkmak sık görülür. Ama çok susama, bitkinlik ya da alışılmadık bir değişiklik fark edersen doktoruna söyle; bulantı, kusma ya da sersemlik eşlik ediyorsa beklemeden 112\'yi ara.' },
  },
  {
    id: 'kiloKaybi', tur: 'uyari', ad: 'Açıklanamayan kilo kaybı',
    guclu: /(aciklanamayan|sebepsiz|nedensiz|istemsiz|istemeden|ugrasmadan|diyet yapmadan|hicbir sey yapmadan|kendiliginden|farkinda olmadan|durduk yere|bir anda) (kilo (kayb|ver|dus|eri)|zayifl)|kilo (kaybediyorum|veriyorum|eriyor) (sebepsiz|nedensiz|istemeden|diyet yapmadan)|kilo kaybi (tehlikeli|ne zaman)/,
    metin: 'Kilo vermeye çalışmadığın hâlde kilo kaybediyorsan bunu hekimine söyle. Hekimler 6–12 ayda vücut ağırlığının %5\'inden fazlasının istemeden kaybını değerlendirilmesi gereken bir işaret sayar (ör. 80 kg için 4 kg). Halsizlik ya da iştahsızlık eşlik ediyorsa beklemeden git.',
    neden: 'İstemsiz kilo kaybının tiroid, şeker, sindirim ya da başka nedenleri olabilir. Nedeni bulmak ancak muayene ve testlerle olur.',
    kaynak: 'AAFP 2021, Sağlık Bakanlığı HYP Tarama ve Takip Kılavuzu',
    kayit: { metin: 'Hamilelikte ya da emzirirken beklenmedik bir kilo değişimi fark edersen doktoruna söyle; bu dönemde kilo değişimini doktorun izler.', neden: 'Bu dönemde beslenme ve kilo değişimi doktorun takibindedir.' },
  },
  {
    id: 'kiloArtisi', tur: 'uyari', ad: 'Açıklanamayan kilo artışı ve şişlik',
    guclu: /(aciklanamayan|sebepsiz|nedensiz|durduk yere) (cok )?kilo (aldim|aliyorum|artti|artisi)|kilo (aliyorum|artiyor) (sebepsiz|nedensiz)|(ayaklarim|bacaklarim|bileklerim|ayak bileklerim|ellerim|yuzum) (sis|sism)|her yerim sis|vucudum sis/,
    metin: 'Tartıda günden güne 1–2 kg oynama çoğu zaman sudur. Ama birkaç gün içinde belirgin kilo artışına ayak bileklerinde ya da bacaklarda yeni şişlik ve nefes darlığı eşlik ediyorsa hekimine görün; nefes darlığı ağırsa 112\'yi ara. Uzun süredir açıklayamadığın kilo artışını da hekiminle konuş.',
    neden: 'Yeni başlayan şişlik kalp, böbrek ya da ilaçlarla ilgili olabilir; ayırt etmek muayeneyle olur.',
    kaynak: 'Genel bilgi; belirli bir kılavuz değil',
    kayit: { metin: 'Hamilelikte kilo değişimini ve şişlikleri doktorun izler. Ani şişlik olur ya da kendini iyi hissetmezsen beklemeden doktoruna ya da 112\'ye başvur.', neden: 'Bu dönemde yeni bir şişliği doktoruna söylemek en doğrusu.' },
  },
  {
    id: 'yemeBozuklugu', tur: 'uyari', ad: 'Yeme bozukluğu işaretleri', yumusak: true,
    guclu: /yeme bozuklu|anoreksi|bulimi|tikinircasina|tikinma|binge|yeme atag|kontrolsuz yeme|yemek uzerinde kontrol|kalori (saymak )?takinti|kilo almaktan (cok )?korkuyorum|yedikten sonra (sucluluk|pisman)|yiyip pisman|yemekle ilgili sorunum/,
    metin: 'Yemek, kilo ya da beden düşünceleri günün büyük kısmını kaplıyorsa; öğün atlama, kusma, ishal ilacı ya da kontrol edemediğin yeme atakları oluyorsa bu bir yeme bozukluğunun işareti olabilir. Bu bir irade sorunu değil, tedavi edilebilen bir sağlık sorunu. Bir hekimle ya da ruh sağlığı uzmanıyla konuşmak ilk adım; kendini güvende hissetmiyorsan 112\'yi ara.',
    neden: 'Erken destek iyileşmeyi kolaylaştırır. Kalori saymak sana sıkıntı veriyorsa bir süre ara vermek de olur; bunu hekiminle konuş.',
    kaynak: 'NICE NG69 (2017), USPSTF 2022',
  },
  // --- Kontrol ve testler ---
  {
    id: 'hba1c', tur: 'kontrol', ad: 'HbA1c (3 aylık şeker ortalaması)', kontrol: 'seker', besin: true,
    guclu: /hba1c|hba 1c|hb a1c|(^| )a1c|(uc|3) aylik (kan )?seker|seker ortalamasi|hemoglobin a1c|glike hemoglobin|glikozile/,
    olcer: 'Kandaki şekerin son 2–3 aydaki ortalamasını. Aç gelmen gerekmez.',
    metin: 'HbA1c, kanındaki şekerin son 2–3 aydaki ortalamasını yansıtır; aç gelmen gerekmez. Diyabet taramasında açlık şekerinin yerine ya da yanında kullanılabilir. Diyabeti olanlarda ne sıklıkla bakılacağını hekim belirler.',
    neden: 'Prediyabet ve tip 2 diyabet yıllarca belirti vermeden ilerleyebilir. Erken fark edilirse yaşam tarzı değişiklikleriyle ilerlemesi yavaşlatılabilir.',
    kim: 'ADA: 35 yaşından itibaren herkes; BKİ 25 ve üstüyle birlikte bir risk etkeni varsa daha erken. Sonuç normalse en az 3 yılda bir, prediyabette yılda bir.',
    aralik: 'ADA 2025: %5,7 altı normal; %5,7–6,4 prediyabet aralığı; %6,5 ve üstü diyabet tanı eşiği. Tanı tek ölçümle değil, hekimin tekrarıyla konur.',
    kaynak: 'ADA 2025, USPSTF 2021',
    kayit: { metin: 'HbA1c kandaki şekerin son birkaç aydaki ortalamasını yansıtır. Hamilelikte şeker taramasını ve hangi testin ne zaman yapılacağını doktorun planlar.' },
  },
  {
    id: 'aclikSeker', tur: 'kontrol', ad: 'Açlık kan şekeri', kontrol: 'seker', besin: true,
    guclu: /aclik (kan )?seker|kan sekeri|seker (testi|tahlili|olcumu|olcmek|olctur|baktir|taramasi|degeri|degerim|seviyesi|duzeyi|kac olmali|normali)|glukoz|glikoz|ogtt|seker yukleme|prediyabet|gizli seker|diyabet (testi|taramasi|tahlili)|diyabet var mi|seker hastasi miyim|diyabet miyim/,
    olcer: '8–12 saat bir şey yemeden verilen kanda şekerin düzeyini.',
    metin: 'Açlık kan şekeri, 8–12 saat bir şey yemeden verilen kanda şekerin ne düzeyde olduğunu gösterir. Diyabet ve gizli şekerin (prediyabet) taranmasında en yaygın testtir. Ne zaman yaptıracağını aile hekiminle konuşabilirsin.',
    neden: 'Prediyabet ve tip 2 diyabet yıllarca belirti vermeden ilerleyebilir. Erken fark edilirse yaşam tarzı değişiklikleriyle ilerlemesi yavaşlatılabilir.',
    kim: 'ADA: 35 yaşından itibaren herkes; BKİ 25 ve üstüyle birlikte bir risk etkeni (ailede diyabet, yüksek tansiyon, hareketsizlik gibi) varsa daha erken; normalse en az 3 yılda bir. Sağlık Bakanlığı: 40 yaşından itibaren 3 yılda bir.',
    aralik: 'ADA 2025: 100 mg/dL altı normal; 100–125 prediyabet aralığı; 126 ve üstü diyabet tanı eşiği. Tanı tek ölçümle değil, hekimin tekrarıyla konur.',
    kaynak: 'ADA 2025, USPSTF 2021, Sağlık Bakanlığı HYP',
    kayit: { metin: 'Açlık kan şekeri, bir süre bir şey yemeden verilen kanda şekerin düzeyini gösterir. Hamilelikte şeker taramasını (gebelik diyabeti dahil) doktorun ya da ebe planlar; zamanı ve testi onlar söyler.' },
  },
  {
    id: 'lipid', tur: 'kontrol', ad: 'Lipid profili (kolesterol)', kontrol: 'lipid', besin: true,
    guclu: /kolesterol|lipid|(^| )ldl|(^| )hdl|trigliserid|trigliserit|kan yag|lp ?a( |$)|lipoprotein/,
    olcer: 'Kandaki yağları: LDL (damarda birikebilen kolesterol), HDL ("iyi" kolesterol) ve trigliserid.',
    metin: 'Lipid profili kandaki yağları ölçer: LDL (damarda birikebilen kolesterol), HDL ("iyi" kolesterol) ve trigliserid. Yüksek LDL damar sertliği ve kalp-damar hastalığı riskini artırır. Genel risk değerlendirmesi için aç gelmek çoğu zaman şart değil; hekimin ayrıca isteyebilir.',
    neden: 'Kolesterol yüksekliği hiçbir şey hissettirmez; ancak kan testiyle anlaşılır. Kilo vermek, hareket ve beslenme bu değerleri olumlu etkileyebilir.',
    kim: 'ESC/EAS: erkekte 40, kadında 50 yaşından sonra ya da menopozdan sonra risk değerlendirmesiyle birlikte. Diyabet, yüksek tansiyon ya da obezite varsa hekimin daha erken isteyebilir. Lp(a) hayatta en az bir kez ölçülebilir.',
    aralik: 'LDL için herkese uyan tek bir "normal" yok; hedefini kalp-damar riskine göre hekimin belirler.',
    kaynak: 'ESC/EAS 2019 ve 2025 güncellemesi, TEMD 2024',
    kayit: { neden: 'Kolesterol yüksekliği hiçbir şey hissettirmez; ancak kan testiyle anlaşılır. Hamilelikte değerler farklı değerlendirilir; doktorun yorumlar.' },
  },
  {
    id: 'evdeTansiyon', tur: 'kontrol', ad: 'Evde doğru tansiyon ölçümü', kontrol: 'tansiyon',
    guclu: /tansiyon(umu|u)? (nasil |dogru )+olc|evde tansiyon|tansiyon (aleti|olcme|olcer|olcumu nasil|nasil olculur)|dogru tansiyon|tansiyon (manset|manson|kolum|hangi kol)|tansiyon(umu|u)? (ne zaman|hangi saatte|sabah mi|gunde kac) olc|tansiyon (olcmeden once|olcerken)/,
    olcer: 'Evde, günlük hayatındaki gerçek tansiyonunu.',
    metin: 'Ölçmeden önce 5 dakika sırtın destekli, bacakların çapraz olmadan otur; son 30 dakikada kahve, sigara ve egzersiz olmasın, tuvaletini yap. Manşonu çıplak üst koluna, kalp hizasında tak. 1–2 dakika arayla iki kez ölç; sabah (ilaç ve kahvaltıdan önce) ve akşam, 3–7 gün boyunca.',
    neden: 'Muayenehanede heyecanla tansiyon farklı çıkabilir. Doğru yapılan ev ölçümleri hekimine gerçek tabloyu gösterir.',
    kim: 'Tansiyonu yüksek bulunan ya da takibi istenen herkes; ortalamayı hekimine götür. İlk seferde iki koldan ölçmek önerilir.',
    aralik: 'ESC 2024: ev ölçümlerinin ortalamasında 135/85 ve üstü hipertansiyon eşiğidir. Manşonun koluna uygun boyda olması sonucu değiştirir.',
    kaynak: 'ESC 2024, Sağlık Bakanlığı HYP',
  },
  {
    id: 'tansiyon', tur: 'kontrol', ad: 'Tansiyon (kan basıncı)', kontrol: 'tansiyon',
    guclu: /kan basinc|hipertansiyon|buyuk tansiyon|kucuk tansiyon|tansiyon (kac olmali|normali|degerleri|sinirlari|siniflari|nedir|ne olmali|kac olursa|yuksek sayilir|kontrolu|taramasi|olcumu)/,
    zayif: /tansiyon/,
    olcer: 'Kalbin pompaladığı kanın damar duvarına yaptığı basıncı; büyük ve küçük iki sayıyla (ör. 120/80).',
    metin: 'Tansiyon, kalbin pompaladığı kanın damar duvarına yaptığı basınçtır; büyük ve küçük iki sayıyla yazılır (ör. 120/80). Yüksek tansiyon çoğu zaman belirti vermez, bu yüzden düzenli ölçmek tek yoldur. Tanı tek ölçümle değil, tekrarlanan ve ev ölçümleriyle konur.',
    neden: 'Uzun süre yüksek kalan tansiyon kalp krizi, inme ve böbrek hastalığı riskini artırır. Kilo vermek ve tuzu azaltmak tansiyonu düşürmeye yardım eder.',
    kim: 'ESC 2024: 40 yaşın altında ve tansiyonun yüksek değilse en az 3 yılda bir; 40 yaş ve üstünde ya da yükselmişse yılda bir. Sağlık Bakanlığı: 40 yaş üstü herkes yılda bir.',
    aralik: 'ESC 2024 (muayenehane): 120/70 altı yüksek değil; 120/70 ile 139/89 arası yükselmiş; 140/90 ve üstü hipertansiyon. Evde ölçümde eşik 135/85.',
    kaynak: 'ESC 2024, USPSTF 2021, Sağlık Bakanlığı HYP',
    kayit: { metin: 'Tansiyon, kanın damar duvarına yaptığı basınçtır. Hamilelikte tansiyon takibi önemlidir ve doktorun ya da ebe tarafından düzenli ölçülür. Evde ölçüyorsan değerleri doktoruna göstermek için Sağlık bölümüne yazabilirsin.', neden: 'Hamilelikte tansiyon değişiklikleri önemlidir; kendini iyi hissetmiyorsan beklemeden doktoruna ya da 112\'ye başvur.' },
  },
  {
    id: 'tsh', tur: 'kontrol', ad: 'TSH (tiroid testi)', kontrol: 'tsh', besin: true,
    guclu: /(^| )tsh|tiroid (testi|tahlili|hormon|degeri|degerleri|bak|kontrol|taramasi|fonksiyon)|tiroid(im)? (mi|mu|olabilir|kilo)|kilo (tiroid|tiroidden)|tiroidden mi|hipotiroid|hipertiroid|hashimoto|(^| )t3( |$)|(^| )t4( |$)|serbest t4|guatr/,
    zayif: /tiroid/,
    olcer: 'Tiroid bezinin ne kadar çalıştığını gösteren ana hormonu.',
    metin: 'TSH, tiroid bezinin ne kadar çalıştığını gösteren ana kan testidir. Tiroidin az çalışması yorgunluk, üşüme ve kilo artışıyla; fazla çalışması çarpıntı ve kilo kaybıyla kendini gösterebilir. Belirtilerin varsa hekimin bu testi isteyebilir.',
    neden: 'Tiroid sorunları enerjiyi ve kilo değişimini etkileyebilir; belirti varsa test bunu ortaya çıkarır. Tiroid ilacını kullanıyorsan dozunu yalnız hekimin ayarlar.',
    kim: 'USPSTF (2015, 2024\'te geçerliliği teyit edildi): belirtisi olmayan erişkinde rutin tarama için kanıt yetersiz. TEMD 2024: obezitede başlangıç tetkikleri arasında.',
    aralik: 'Normal aralık laboratuvara ve yöntemine göre değişir; sonucunu hekimin değerlendirir.',
    kaynak: 'USPSTF 2015, TEMD 2024',
    kayit: { metin: 'TSH, tiroid bezinin ne kadar çalıştığını gösteren kan testidir. Hamilelikte tiroid değerleri farklı değerlendirilir; testin gerekip gerekmediğini doktorun söyler.' },
  },
  {
    id: 'karaciger', tur: 'kontrol', ad: 'Karaciğer testleri ve yağlı karaciğer (MASLD)', kontrol: 'karaciger', besin: true,
    guclu: /karaciger|masld|nafld|mash( |$)|(^| )(alt|ast|ggt) (ve |ile )?(alt|ast|ggt)? ?(degeri|degerim|enzim|yuksek|kac|nedir|testi|cikti)|(^| )alt ast|(^| )ast alt|fib ?4|elastografi|fibroscan/,
    olcer: 'Karaciğer enzimlerini (ALT, AST, GGT); gerekirse hekimin istediği skorlar ya da görüntüleme ile yağlanmayı ve sertleşmeyi.',
    metin: 'Karaciğer yağlanmasının yeni adı MASLD\'dir (metabolik işlev bozukluğuyla ilişkili yağlı karaciğer). Kilo fazlalığı, tip 2 diyabet ve yüksek tansiyonla sık görülür ve çoğu zaman belirti vermez. Kan testleri (ALT, AST, GGT) ve hekimin uygun gördüğü skorlar ya da ultrason ile değerlendirilir.',
    neden: 'Fark edilmeyen yağlanma yıllar içinde karaciğerde sertleşmeye (fibroz) ilerleyebilir. Kilo vermek ve hareket karaciğer yağını azaltmanın en etkili yollarındandır.',
    kim: 'EASL–EASD–EASO 2024: herkese tarama yok; tip 2 diyabeti olanlarda ya da obezite ile ek metabolik riski olanlarda hedefli değerlendirme, önce FIB-4 gibi basit bir kan skoru. TEMD 2024: obezitesi olan herkes yağlı karaciğer ve fibroz yönünden değerlendirilmeli.',
    aralik: 'ALT ve AST aralığı laboratuvara göre değişir. Enzimler normalken de yağlanma olabilir; bu yüzden hekim ek değerlendirme isteyebilir.',
    kaynak: 'EASL–EASD–EASO 2024, TEMD 2024, MASLD adlandırması 2023',
    kayit: { neden: 'Karaciğer testleri hamilelikte de istenebilir; ne zaman ve neden bakılacağını doktorun söyler.' },
  },
  {
    id: 'bobrek', tur: 'kontrol', ad: 'Böbrek testleri (kreatinin, eGFR, idrarda albümin)', kontrol: 'bobrek', besin: true,
    guclu: /kreatinin|(^| )e?gfr|bobrek (testi|testleri|tahlili|fonksiyon|degeri|degerleri|kontrol|taramasi|saglikli mi|calisiyor mu)|bobreklerim (saglikli|calisiyor|nasil)|idrarda (protein|albumin)|mikroalbumin|albumin kreatinin|uacr|idrar tahlili/,
    zayif: /bobrek/,
    olcer: 'Böbreklerin kanı ne kadar süzdüğünü (kreatininden hesaplanan eGFR) ve idrara albümin kaçıp kaçmadığını.',
    metin: 'Kandaki kreatininden hesaplanan eGFR, böbreklerin kanı ne kadar süzdüğünü gösterir. İdrarda albümin (idrar albümin/kreatinin oranı) böbrek hasarını erken yakalar. İki test birlikte bakıldığında daha çok bilgi verir.',
    neden: 'Böbrek hastalığı uzun süre belirti vermez. Diyabet ve yüksek tansiyon en sık nedenlerdendir; erken fark etmek ilerlemesini yavaşlatmaya yardım eder. Böbrek hastalığında protein miktarını hekimin belirler.',
    kim: 'KDIGO 2024: risk altındakilerde (diyabet, yüksek tansiyon, kalp-damar hastalığı gibi) eGFR ve idrar albümini birlikte. TEMD 2024: obezitede başlangıç tetkikleri arasında.',
    aralik: 'KDIGO 2024: 3 aydan uzun süren eGFR 60\'ın altı ya da idrar albümin/kreatinin oranı 30 mg/g ve üstü böbrek hastalığı ölçütüdür; anormal bir sonuç tekrarla doğrulanır.',
    kaynak: 'KDIGO 2024, TEMD 2024',
  },
  {
    id: 'dVitamini', tur: 'kontrol', ad: 'D vitamini testi', kontrol: 'dVitamini', besin: true,
    guclu: /(^| )d vitamin|(^| )d vit( |$)|vitamin d|25 ?oh|(^| )d3( |$)|d3 vitamin/,
    olcer: 'Kandaki 25-OH D vitamini düzeyini.',
    metin: 'D vitamini testi kandaki 25-OH D düzeyini ölçer. Endocrine Society\'nin 2024 kılavuzu sağlıklı kişilerde bu testin rutin yapılmasını önermiyor. TEMD 2024 ise obezitede başlangıç tetkikleri arasında sayıyor; senin için gerekip gerekmediğine hekimin karar verir.',
    neden: 'D vitamini kemik sağlığı için gereklidir. Takviye almak ya da miktarını seçmek hekim kararıdır; yüksek miktarda kendi başına alınmamalıdır.',
    kim: 'Endocrine Society 2024 ve USPSTF 2021: belirtisi olmayan erişkinde rutin tarama önerilmiyor. Hekimin gerekli görürse ister.',
    aralik: 'Hangi düzeyin yeterli sayılacağı kılavuzlar arasında farklıdır; sonucunu hekimin değerlendirir.',
    kaynak: 'Endocrine Society 2024, USPSTF 2021, TEMD 2024',
    kayit: { metin: 'D vitamini testi kandaki 25-OH D düzeyini ölçer. Hamilelikte ve emzirirken D vitamini ve diğer takviyeleri yalnız doktorunun önerdiği biçimde kullan.' },
  },
  {
    id: 'b12', tur: 'kontrol', ad: 'B12 vitamini', kontrol: 'b12', besin: true,
    guclu: /(^| )b12|(^| )b 12|kobalamin/,
    olcer: 'Kandaki B12 vitamini düzeyini.',
    metin: 'B12 vitamini sinirlerin ve kan hücrelerinin sağlığı için gereklidir. Eksikliği yorgunluk, kansızlık, ellerde ve ayaklarda uyuşma yapabilir. Uzun süre metformin kullananlarda hekimler B12 düzeyini dönem dönem kontrol edebilir.',
    neden: 'Belirtileri belirsiz olduğu için gözden kaçabilir. Ölçmeden takviyeye ya da iğneye başlamak doğru değil; karar hekimindir.',
    kim: 'ADA 2025: metformin kullananlarda dönemsel B12 izlemi, özellikle uyuşma ya da kansızlık varsa. Diğer durumlarda belirti varsa hekimin ister.',
    aralik: 'Normal aralık laboratuvara göre değişir; sonucunu hekimin değerlendirir.',
    kaynak: 'ADA 2025',
    kayit: { metin: 'B12 vitamini sinirlerin ve kan hücrelerinin sağlığı için gereklidir. Hamilelikte ve emzirirken vitamin takviyelerini yalnız doktorunun önerdiği biçimde kullan.' },
  },
  {
    id: 'demir', tur: 'kontrol', ad: 'Demir, ferritin ve kan sayımı', kontrol: 'demir', besin: true,
    guclu: /ferritin|demir (eksik|testi|degeri|depo|tahlili|seviyesi|duzeyi|takviye|ilaci|hapi)|kansizlik|anemi|hemogram|kan sayimi|tam kan|hemoglobin(?! a1c)|demir(im)? (dusuk|az)/,
    olcer: 'Ferritin vücudun demir depolarını; hemogram (tam kan sayımı) kansızlığı gösterir.',
    metin: 'Ferritin vücudun demir depolarını gösterir; hemogram (tam kan sayımı) kansızlığı ortaya koyar. Demir eksikliği yorgunluk, solukluk ve çabuk nefes nefese kalmaya yol açabilir. Kansızlığın nedenini araştırmak hekimin işidir.',
    neden: 'Demir eksikliğinin bir nedeni olur (ör. kan kaybı); yalnız takviyeyle kapatmak bu nedeni gözden kaçırabilir. Demirin fazlası da zararlıdır.',
    kim: 'TEMD 2024: obezitede başlangıç tetkikleri arasında hemogram var. Belirti varsa ya da hekimin gerekli görürse.',
    aralik: 'Ferritin ve hemoglobin aralığı yaşa, cinsiyete ve laboratuvara göre değişir; iltihap varken ferritin yanıltıcı olabilir. Sonucunu hekimin değerlendirir.',
    kaynak: 'TEMD 2024, DSÖ 2020 ferritin kılavuzu',
    kayit: { metin: 'Ferritin demir depolarını, hemogram kansızlığı gösterir. Hamilelikte kan sayımı rutin kontrollerin parçasıdır; demir ve diğer takviyeleri yalnız doktorunun önerdiği biçimde kullan.' },
  },
  {
    id: 'urikAsit', tur: 'kontrol', ad: 'Ürik asit', kontrol: 'urikAsit', besin: true,
    guclu: /urik asit|(^| )urik|gut hastalig|(^| )gut( |$)|hiperurisemi/,
    olcer: 'Kandaki ürik asit düzeyini.',
    metin: 'Ürik asit, vücudun kendi hücrelerinin ve bazı besinlerin yıkımından oluşur; böbreklerle atılır. Yüksek kaldığında eklemlerde kristal birikip gut atağına yol açabilir. Kilo fazlalığında ve böbrek sorunlarında yükselebilir.',
    neden: 'Gut atakları çok ağrılıdır ve tekrarlayabilir. ACR 2020 kılavuzuna göre atağı ya da eklemde birikimi olmayan kişide yalnız yüksek ürik asit için ilaca başlanması önerilmiyor; karar hekimindir.',
    kim: 'TEMD 2024: obezitede başlangıç tetkikleri arasında. Eklemde ani ağrı ve şişlikte hekimin ister.',
    aralik: 'Normal aralık laboratuvara göre değişir; sonucunu hekimin değerlendirir.',
    kaynak: 'ACR 2020, TEMD 2024',
  },
  {
    id: 'uykuApnesi', tur: 'kontrol', ad: 'Uyku apnesi', kontrol: 'uykuApnesi',
    guclu: /uyku apne|(^| )apne|uykuda nefes|uyurken nefes|horla|horluyorum|horlama|nefesim duruyor|stop ?bang|uyku testi|polisomnografi|gunduz (cok )?(uyukluyorum|uykulu)|gun icinde uyukl|uyandigimda yorgun/,
    olcer: 'Uykuda nefesin durup durmadığını; tanı uyku testiyle konur.',
    metin: 'Uyku apnesi, uykuda nefesin tekrar tekrar durması ya da azalmasıdır. Yüksek sesle horlama, birinin fark ettiği nefes durmaları, nefes nefese uyanma ve gündüz aşırı uykululuk başlıca işaretlerdir. Tanı anketle değil, uyku testiyle konur.',
    neden: 'Tedavi edilmeyen uyku apnesi yorgunluk ve dikkat dağınıklığıyla, yüksek tansiyon ve kalp-damar riskleriyle ilişkilidir. Kilo fazlalığında daha sık görülür.',
    kim: 'USPSTF 2022: belirtisi olmayanlarda tarama için kanıt yetersiz; belirtin varsa hekimine söyle. TEMD 2024: obezitede, özellikle kısa ve kalın boyunlularda değerlendirme (STOP-BANG ön anketi).',
    kaynak: 'USPSTF 2022, AASM 2017, TEMD 2024',
    kayit: { neden: 'Uykudaki nefes sorunlarını doktoruna söyle; bu dönemde uyku düzeni zaten değişebilir, ayırt etmeyi doktorun yapar.' },
  },
  {
    id: 'belBoy', tur: 'kontrol', ad: 'Bel/boy oranı', kontrol: 'bel',
    guclu: /bel boy|bel boya|belin boyun yarisi|belim boyumun yarisi|whtr/,
    haric: /(nasil olc|nereden olc|nereyi olc|olcumu (gir|kaydet|yaz)|olcu (gir|ekle|kaydet))/,
    olcer: 'Bel çevresinin boya oranını.',
    metin: 'Bel/boy oranı, bel çevresinin boya bölünmesiyle bulunur. Basit bir kural: belin, boyunun yarısından az olsun. Oran 0,5\'i geçtiğinde karın çevresinde artmış yağlanmayı düşündürür.',
    neden: 'Boya göre değerlendirdiği için kısa ve uzun boylularda bel çevresinden daha adil bir ölçüttür; BKİ\'nin göremediği karın içi yağı yakalar.',
    kim: 'NICE 2025: BKİ 35\'in altında olanlarda BKİ ile birlikte kullanılır.',
    aralik: 'NICE 2025: 0,5–0,59 artmış, 0,6 ve üstü yüksek merkezi yağlanma. EASO 2024: BKİ 25 ve üstüyle birlikte 0,5\'in üstü artmış risk.',
    kaynak: 'NICE NG246 (2025), EASO 2024',
    kayit: { ad: 'Bel ölçütleri', metin: 'Hamilelikte ve emzirirken bel ile boy oranı ölçütü geçerli değil; bu dönemde beden değişimi doğaldır ve takibini doktorun yapar.', neden: 'Bu ölçütler hamilelik dışındaki erişkinler için yazıldı.', olcer: null },
  },
  {
    id: 'bel', tur: 'kontrol', ad: 'Bel çevresi', kontrol: 'bel',
    guclu: /bel cevre(si|m|mi)? (kac|onemli|neden|riski|olmali|siniri|nedir|ne olmali|tehlikeli|riskli)|bel cevresi (riski|neden|onemi|siniri)|belim kac (cm )?olmali|gobek (riski|yagi tehlikeli|yagi neden)|karin (ici )?yag(i|lanma) (tehlikeli|riskli|neden|onemli)|ic yaglanma|visseral|organ yaglanmasi/,
    haric: /(nasil olc|nereden olc|nereyi olc|olcumu (gir|kaydet|yaz)|olcu (gir|ekle|kaydet))/,
    olcer: 'Karın içindeki yağın kabaca miktarını.',
    metin: 'Bel çevresi, karın içindeki yağın kabaca bir göstergesidir; BKİ\'nin göremediğini gösterir. Karın içi yağ kalp-damar hastalığı ve tip 2 diyabet riskiyle daha yakından ilişkilidir. Kiloa\'nın Ölçüm bölümünde belini düzenli yazabilirsin.',
    neden: 'Aynı kilodaki iki kişiden beli kalın olanın riski daha yüksek olabilir. 2025 Lancet komisyonu da obeziteyi yalnız BKİ ile değil, bel gibi bir vücut ölçüsüyle birlikte değerlendirmeyi öneriyor.',
    kim: 'EASO 2024: BKİ\'si 35\'in altında olan herkeste bel ölçülmeli.',
    aralik: 'TEMD 2024: Türkiye için kadında 90 cm, erkekte 100 cm ve üstü; Avrupa için kullanılan eşik kadında 80, erkekte 94 cm. Ölçünü hekiminle birlikte değerlendir.',
    kaynak: 'TEMD 2024, EASO 2024, Lancet Komisyonu 2025',
    kayit: { ad: 'Bel ölçütleri', metin: 'Hamilelikte ve emzirirken bel çevresi ölçütleri geçerli değil; bu dönemde beden değişimi doğaldır ve takibini doktorun yapar.', neden: 'Bu ölçütler hamilelik dışındaki erişkinler için yazıldı.', olcer: null },
  },
  // --- Bilinçlendirme ---
  {
    id: 'obeziteTanimi', tur: 'bilinc', ad: 'Obezite nasıl tanımlanıyor?',
    guclu: /klinik obezite|obezite (nedir|ne demek|hastalik mi|bir hastalik mi|tanimi|nasil tanimlan)|obez miyim|bki (yeterli|yaniltici|guvenilir|yetmez|her sey mi)|sadece bki/,
    metin: '2025\'te 75 kuruluşun desteklediği Lancet komisyonu obeziteyi iki biçimde tanımladı: fazla yağ dokusu organlarda işlev bozukluğuna ya da günlük işlerde kısıtlanmaya yol açıyorsa "klinik obezite", yoksa "klinik öncesi obezite". Yalnız BKİ\'ye bakılmaz; bel gibi en az bir vücut ölçüsü de gerekir. Hangisinin söz konusu olduğunu hekim değerlendirir.',
    neden: 'BKİ kas ile yağı ayırmaz. Bel ölçüsü ve sağlık kontrolleri, kilonun sağlığını nasıl etkilediğini daha iyi gösterir.',
    kim: 'DSÖ: erişkinde BKİ 25 ve üstü fazla kilo, 30 ve üstü obezite. EASO 2024: BKİ 25 ve üstüyle birlikte bel/boy 0,5\'in üstü artmış risk.',
    kaynak: 'Lancet Komisyonu 2025, DSÖ 2026, EASO 2024',
    kayit: { metin: 'Hamilelikte ve emzirirken obezite ölçütleri kullanılmaz; bu dönemde kilo değişimini doktorun izler.', neden: 'Bu ölçütler hamilelik dışındaki erişkinler için yazıldı.', kim: null },
  },
  {
    id: 'glp1', tur: 'bilinc', ad: 'Zayıflama iğneleri (GLP-1 ilaçları)',
    guclu: /ozempic|wegovy|mounjaro|saxenda|zepbound|semaglutid|tirzepatid|liraglutid|(^| )glp ?1|(^| )glp( |$)|zayiflama (igne|ilac)|kilo verdiren (igne|ilac)|obezite (ilac|igne)|kilo (ilaci|ignesi)|zayiflatan (igne|ilac)|igneyle (kilo|zayif)|zayiflama ignesi|mide ignesi/,
    metin: 'GLP-1 ilaçları (semaglutid, tirzepatid, liraglutid gibi) iştahı azaltan, reçeteyle verilen ilaçlardır. DSÖ 2025 kılavuzu bunları BKİ 30 ve üstü erişkinlerde, beslenme ve hareket desteğiyle birlikte, koşullu olarak öneriyor; hamilelikte kullanılmaz. Senin için uygun olup olmadığına ancak hekimin karar verir; ben ilaç öneremem. Kullanıyorsan az yediğin günlerde önce proteini ye, suyu ve lifi ihmal etme, haftada iki gün kuvvet çalış.',
    neden: 'Bu ilaçların yan etkileri olabilir ve uzun dönem güvenlik verisi henüz sınırlı. DSÖ, internetten satılan sahte ürünlere karşı da uyarıyor; reçetesiz ya da kaynağı belirsiz ürün kullanma.',
    kim: 'DSÖ 2025: obezitesi olan erişkinlerde uzun süreli tedavi seçeneği; ilaç tek başına yetmez, karar hekimle.',
    kaynak: 'DSÖ 2025 GLP-1 kılavuzu',
    kayit: { metin: 'Hamilelikte bu ilaçlar kullanılmaz (DSÖ 2025); emzirirken de her ilacı doktorunla konuş. Kiloa bu dönemde yalnız kayıt tutar.', neden: 'İlaç ve takviye kararı bu dönemde de doktorundadır.', kim: null },
  },
  {
    id: 'zayiflamaUrunu', tur: 'bilinc', ad: 'Zayıflama hapları ve detoks ürünleri',
    guclu: /zayiflama (hap|cay|urun|tozu|kapsul)|detoks|yag yakici|yag yakan (hap|cay|urun)|zayiflatan (cay|hap|urun)|kilo verdiren (cay|hap|urun)|internetten (ilac|hap|urun)|bitkisel zayiflama|metabolizma hizlandiran (hap|urun|cay)|zayiflama hapi/,
    metin: 'Detoks çayları, "yağ yakıcı" haplar ve internetten satılan zayıflama ürünlerinin etkisi ve içeriği çoğu zaman güvenilir biçimde denetlenmez. DSÖ, internette satılan sahte zayıflama ilaçlarına karşı ayrıca uyarıyor. Bir ürünü kullanmadan önce hekimine ya da eczacına sor.',
    neden: 'Kalıcı kilo kaybı bir üründen değil, güvenli bir kalori ve alışkanlık planından gelir. Denetimsiz ürünler kullandığın ilaçlarla etkileşebilir.',
    kaynak: 'DSÖ 2025 GLP-1 kılavuzu (sahte ürün uyarısı)',
    kayit: { metin: 'Hamilelikte ve emzirirken zayıflama ürünü, detoks çayı ya da yağ yakıcı kullanılmaz; her ürünü doktorunla konuş.', neden: 'Bu dönemde aldığın her şey bebeği de etkileyebilir.' },
  },
  {
    id: 'takviye', tur: 'bilinc', ad: 'Vitamin ve takviyeler', besin: true,
    guclu: /takviye|multivitamin|vitamin (almali|kullanmali|ici|hapi|takviyesi|igne|kullansam|alsam)|hangi vitamin|vitamin hap|supplement|omega ?3 (hap|kapsul|al)|magnezyum (hap|al|kullan)|cinko (hap|al)|kolajen/,
    metin: 'Takviye ve vitamin hapları ilaç gibi etki edebilir; bazıları kullandığın ilaçlarla etkileşir, fazlası zarar verebilir. Eksiklik olup olmadığını ve ne kadar alınacağını hekimin belirler; ben takviye öneremem.',
    neden: 'Endocrine Society 2024, 75 yaş altı sağlıklı erişkinlerde günlük önerilen miktarın üstünde D vitamini önermiyor. Bir eksiklik varsa nedenini bulmak da takviye kadar önemlidir.',
    kaynak: 'Endocrine Society 2024',
    kayit: { metin: 'Hamilelikte ve emzirirken vitamin ve takviyeleri yalnız doktorunun önerdiği biçimde kullan; kendi başına ekleme ya da bırakma.', neden: 'Bu dönemde bazı takviyeler gerekli, bazıları zararlı olabilir; ayrımı doktorun yapar.' },
  },
  {
    id: 'ilac', tur: 'bilinc', ad: 'Düzenli ilaç kullanırken',
    guclu: /ilac(im|imi|lari|larimi)? (birak|kes|azalt|doz)|dozumu|ilacimi ne zaman|kilo ver(ince|dikce) ilac|ilac(lar)? kilo (yapar|aldirir|aldiriyor)|ilactan kilo|ilac (iste|istah)/,
    metin: 'Kilo verdikçe bazı ilaçların (ör. tansiyon ve şeker ilaçları) dozunun değişmesi gerekebilir; bu ayarı yalnız hekimin yapar. İlacını kendi başına kesme, azaltma ya da artırma. Bazı ilaçlar iştahı ya da kiloyu etkileyebilir; fark ettiğin değişikliği hekimine söyle.',
    neden: 'Kilo ve beslenme değişince ilacın vücuttaki etkisi de değişebilir. Düzenli kontrol, ilacın sana hâlâ uygun olduğunu gösterir.',
    kaynak: 'Genel bilgi; belirli bir kılavuz değil',
    kayit: { metin: 'Hamilelikte ve emzirirken her ilacı ve takviyeyi doktorunla konuş; ilacını kendi başına kesme ya da değiştirme.', neden: 'Bu dönemde ilaçların uygunluğunu doktorun değerlendirir.' },
  },
  {
    id: 'hamileKontrol', tur: 'bilinc', ad: 'Hamilelikte ve emzirirken kontroller',
    guclu: /(hamile|gebe|emzir|lohusa)\w* .*(test|tahlil|kontrol|tarama|olcum|vitamin|takviye|ilac|seker yukleme|tansiyon)|(test|tahlil|kontrol|tarama|vitamin|takviye|ilac)\w* .*(hamile|gebe|emzir|lohusa)/,
    metin: 'Hamilelikte ve emzirirken hangi testin ne zaman yapılacağını doktorun ya da ebe planlar; buradaki genel tarama bilgileri bu dönem için yazılmadı. Vitamin ve takviyeleri de yalnız doktorunun önerdiği biçimde kullan. Ölçümlerini Sağlık bölümüne yazıp kontrollerde gösterebilirsin.',
    neden: 'Bu dönemde tansiyon, şeker ve kan sayımı gibi değerler farklı ölçütlerle izlenir.',
    kaynak: 'USPSTF tarama önerileri gebe olmayan erişkinler içindir, DSÖ 2025',
  },
  {
    id: 'kronik', tur: 'bilinc', ad: 'Kronik hastalıkta kilo vermeye başlamak',
    guclu: /(seker hastasi|seker hastaligi|diyabet|insulin|tansiyon hastasi|tansiyon ilac|hipertansiyon|bobrek hasta|bobrek yetmez|diyaliz|kalp hasta|kalp yetmez|bypass|stent|kronik hastalig|tiroid hasta|karaciger hasta)\w* .*(diyet|kilo ver|zayifla|kalori|basla|azalt|yapabilir miyim|yapsam|plan|dikkat)|(diyet|kilo ver|zayifla)\w* .*(seker hastasi|diyabet|insulin|tansiyon hastasi|bobrek hasta|kalp hasta|kronik)/,
    metin: 'Diyabet, yüksek tansiyon, böbrek ya da kalp hastalığın varsa kilo vermeye başlamadan önce hekiminle ya da bir diyetisyenle konuş. İnsülin ya da şeker düşürücü ilaç kullanıyorsan yemeği azaltmak şekerinin düşmesine yol açabilir ve dozun ayarlanması gerekebilir. Böbrek hastalığında protein miktarını hekimin belirler; ilacını kendi başına kesme ya da değiştirme.',
    neden: 'Kiloa, Sağlık bölümüne yazdığın durumlara göre hedefini daha temkinli kurar (ör. şeker ilacında daha yavaş hız). Ama bu, hekim kontrolünün yerini tutmaz.',
    kaynak: 'KDIGO 2024 (böbrekte protein), ADA 2025',
    eylem: SAGLIK_EYLEM,
    kayit: { metin: 'Kronik bir hastalığın varsa hamilelikte ve emzirirken beslenmeni ve ilaçlarını doktorunla planla; ilacını kendi başına kesme ya da değiştirme. Sağlık bölümüne durumunu yazabilirsin.', neden: 'Bu dönemde hem senin hem bebeğin ihtiyacını doktorun birlikte değerlendirir.' },
  },
];
export const KONU = Object.fromEntries(KONULAR.map((k) => [k.id, k]));
export const KONU_SAYISI = KONULAR.length;

// Soru bağlamı (zayıf terim için): test, ölçüm, normal mi, ne zaman, nedir…
const BAGLAM = /(^| )(test\w*|tahlil\w*|tetkik\w*|kontrol\w*|tarama\w*|olc\w*|baktir\w*|yaptir\w*|nedir|ne demek|ne ise yarar|onemli|kac olmali|normal\w*|yuksek\w*|dusuk\w*|ne zaman|ne siklikla|kimler|gerekli|gerekir|nasil|deger\w*|seviye\w*|duzey\w*|belirti\w*|isaret\w*|risk\w*|anlami|sinir\w*|aralig\w*|bilgi\w*|anlat\w*|hakkinda|ders\w*|ogret\w*)( |$)/;
// Beslenme sorusu ("B12 hangi yiyeceklerde var", "kolesterol düşüren yiyecekler"): bilgi bankasının alanı
const BESLENME = /(hangi (yiyecek|besin|gida|yemek)|nelerde|nerede bulunur|nelerden al|hangi yemeklerde|iceren (yiyecek|besin|gida)|dusuren (yiyecek|besin|gida|yemek)|yukselten (yiyecek|besin|gida|yemek)|iyi gelen (yiyecek|besin|gida)|kac kalori|tarif|ne yemeli|ne yiyeyim|ne yesem|yemeliyim)/;
// Sağlık bölümünün değer kaydı ve sonuç sorusu ("HbA1c'm 6.1 çıktı", "tansiyonum 150/95")
const SONUC = /(cikti|geldi|sonuc\w*|degerim|degerlerim|normal mi|iyi mi|kotu mu|yuksek mi|dusuk mu|tehlikeli mi|sorun var mi|ne demek)/;
const YAPTIRDIM = /(yaptirdim|verdim|olctum|olcturdum|baktirdim|yaptim|oldum|gittim|kontrole gittim|tahlile gittim)/;
const TEST_SOZ = /(tahlil|test|tetkik|kontrol|check ?up|kan (verdim|aldirdim))/;

// Kişiye göre liste ve Kontrollerim
const LISTE = /(hangi (test|tahlil|tetkik|kontrol)|ne (test|tahlil)\w* (yaptir|ver)|check ?up|cekap|genel (saglik )?kontrol|saglik (kontrol|taramas)\w*|kontrol listesi|tahlil listesi|benim icin (kontrol|test|tahlil)|senin icin (kontrol|konusulabilecek)|yaptirmam gereken|yaptirmali\w*|kan (tahlili|testi) (yaptir|ver)\w*|rutin (kontrol|tahlil|test)|yillik (kontrol|tahlil|check)|hangi kontrolleri|neleri kontrol ettir)/;
const KONTROLLERIM = /(kontrollerim|tahlillerim|testlerim|kontrol (tarih|gunlu)|tahlil (tarih|gunlu)|son tahlil|son kontrol|en son ne zaman (tahlil|test|tetkik|kontrol|kan)|kontrolleri(mi)? (yaz|kaydet|not)|tahlil(imi)? (yaz|kaydet|not))/;

// Sağlık dersleri (7): kısa özet, devamı ve "Bugün dene"; kayıt modunda nötr metin (null: bu dönemde gösterilmez)
export const SAGLIK_DERSLERI = [
  { no: 1, baslik: 'Kilonun ötesine bak', konular: ['bel', 'belBoy', 'obeziteTanimi'], kaynak: 'Lancet Komisyonu 2025, EASO 2024',
    ozet: 'Sağlığını yalnız tartı söylemez; tansiyon, kan şekeri, kolesterol ve bel çevresi de en az kilo kadar önemli.',
    devam: 'Bu dördü çoğu zaman belirti vermeden değişir ve ancak ölçerek anlaşılır. 2025 Lancet komisyonu da obeziteyi yalnız BKİ ile değil, bel gibi bir vücut ölçüsüyle değerlendirmeyi öneriyor.',
    dene: 'Bu hafta belini ölç ve Ölçüm\'e yaz; son tansiyon ve şeker ölçümünün ne zaman olduğunu hatırlamaya çalış.',
    kayit: { ozet: 'Hamilelikte sağlığını doktorun düzenli kontrollerle izler; tansiyon ve şeker bu kontrollerin parçasıdır.', devam: 'Kontrollerde sormak istediklerini önceden not almak işini kolaylaştırır.', dene: 'Bir sonraki kontrolün için aklına gelen bir soruyu not al.' } },
  { no: 2, baslik: 'Tansiyonu evde doğru ölçmek', konular: ['evdeTansiyon', 'tansiyon'], kaynak: 'ESC 2024',
    ozet: 'Doğru ölçülmeyen tansiyon yanıltır; ölçümden önce 5 dakika sırtın destekli otur.',
    devam: 'Son 30 dakikada kahve, sigara ve egzersiz olmasın; manşon çıplak üst kolda ve kalp hizasında dursun. Sabah ve akşam 1–2 dakika arayla ikişer kez ölç, 3–7 gün sürdür ve ortalamayı hekimine götür.',
    dene: 'Tansiyon aletin varsa bu akşam kurala uygun iki ölçüm yap ve Sağlık bölümüne yaz.' },
  { no: 3, baslik: 'Şekerini bilmek', konular: ['aclikSeker', 'hba1c'], kaynak: 'ADA 2025, USPSTF 2021',
    ozet: 'Prediyabet çoğu zaman belirti vermez ve ancak kan testiyle anlaşılır.',
    devam: 'Açlık kan şekeri ya da HbA1c ile taranır; ADA 35 yaşından itibaren en az 3 yılda bir, kilo fazlası ve bir risk etkeni varsa daha erken taramayı öneriyor. Erken fark edilen prediyabette yaşam tarzı değişikliği çok işe yarar.',
    dene: 'Son şeker testinin tarihini biliyorsan "Kontrollerim"e yaz; bilmiyorsan aile hekimine sor.',
    kayit: { ozet: 'Hamilelikte şeker taramasını doktorun planlar.', devam: 'Gebelik diyabeti taraması da doktorunun takvimindedir; ne zaman yapılacağını ona sorabilirsin.', dene: 'Bir sonraki kontrolünde şeker taramasının ne zaman olacağını sor.' } },
  { no: 4, baslik: 'Kolesterol sessizdir', konular: ['lipid'], kaynak: 'ESC/EAS 2019 ve 2025',
    ozet: 'Kolesterol yüksekliği hiçbir şey hissettirmez; yalnız kan testi gösterir.',
    devam: 'Lipid profili LDL, HDL ve trigliseridi ölçer; LDL hedefi herkese aynı değildir, riskine göre hekimin belirler. ESC/EAS erkekte 40, kadında 50 yaşından sonra risk değerlendirmesini öneriyor.',
    dene: 'Ailende erken yaşta kalp hastalığı olan var mı, öğren; bu bilgi hekimin için değerli.' },
  { no: 5, baslik: 'Karaciğer de yağlanır', konular: ['karaciger'], kaynak: 'EASL–EASD–EASO 2024',
    ozet: 'Yağlı karaciğer (MASLD) kilo fazlalığı ve diyabetle sık görülür ve genelde sessiz ilerler.',
    devam: 'Enzimler normalken de yağlanma olabilir; hekimler önce FIB-4 gibi basit kan skorlarına bakar. Kilo vermek ve hareket karaciğer yağını azaltmanın en etkili yollarındandır.',
    dene: 'Bu hafta iki gün 20 dakikalık yürüyüş planla.', kayit: null },
  { no: 6, baslik: 'Ne zaman beklemeden yardım istemeli', konular: ['uyarilar', 'gogusAgrisi', 'nefesDarligi', 'bayilma'], kaynak: 'ADA 2025, AAFP 2021, 112 (İçişleri, 2021)',
    ozet: 'Göğüs ağrısı, ani nefes darlığı ve bayılma beklenmez: 112\'yi ara.',
    devam: 'Sürekli susama ve sık idrar, istemeden kilo kaybı ya da bacaklarda yeni şişlik ise birkaç gün içinde hekime görünmeyi gerektirir. Belirtiyi yazıp hekimine göstermek işini kolaylaştırır.',
    dene: 'Acil durumda aranacak bir yakınını ve 112\'yi telefonunda kolay bulunur yere koy.',
    kayit: { devam: 'Hamilelikte kendini iyi hissetmediğin, alışılmadık bir şey fark ettiğin her durumda doktorunu ara ya da 112\'ye başvur.' } },
  { no: 7, baslik: 'İlaç ve takviyede karar hekimde', konular: ['glp1', 'takviye', 'zayiflamaUrunu', 'ilac'], kaynak: 'DSÖ 2025, Endocrine Society 2024',
    ozet: 'Zayıflama iğneleri, haplar ve vitaminler etkili olabildiği kadar risk de taşıyabilir.',
    devam: 'DSÖ 2025, GLP-1 ilaçlarını yalnız belirli kişilerde, davranış desteğiyle birlikte öneriyor ve sahte ürünlere karşı uyarıyor. Takviyenin gerekip gerekmediğine ve miktarına hekimin karar verir.',
    dene: 'Kullandığın bütün ilaç ve takviyelerin listesini yaz; bir sonraki muayenede hekimine göster.',
    kayit: { ozet: 'Hamilelikte ve emzirirken her ilaç ve takviye kararı doktorunla verilir.', devam: 'Zayıflama ürünleri ve iğneleri bu dönemde kullanılmaz; vitaminleri doktorunun önerdiği biçimde al.', dene: 'Kullandığın bütün ilaç ve takviyelerin listesini bir sonraki kontrolüne götür.' } },
];
export const DERS_TOPLAM = SAGLIK_DERSLERI.length;
export function dersler({ kayit = false } = {}) {
  if (!kayit) return SAGLIK_DERSLERI;
  return SAGLIK_DERSLERI.filter((d) => d.kayit !== null).map((d) => ({ ...d, ...(d.kayit || {}) }));
}
const DERS_ISTEK = /saglik (dersi|dersleri|dersini)|sagligimi ogret|saglik (bilgisi )?ogret|saglik hakkinda (bir sey )?ogret|saglikla ilgili (bir sey )?ogret|saglik bilgisi ver|bir saglik dersi|siradaki saglik|bana saglik/;
const DERS_KONU_ISTEK = /(^| )(ders|dersi|ogret|ogretir misin)( |$)/;
const DEVAM = /^(devami|devam|devam et|devamini anlat|devamini oku|devamini goster|daha fazla|daha fazla anlat|anlatmaya devam|devamini soyle|ee sonra|siradaki|sonraki|siradaki ders|bir sonraki)$/;

// Takip: son sağlık konusundan sonra "neden önemli?", "kimler yaptırmalı?", "kaynağın ne?"
const TAKIP = [
  [/^(peki )?(bu )?(neden|niye) onemli( mi| ki)?$|^onemli mi$/, 'neden'],
  [/^(peki )?(kimler|kim) (yaptirmali|yaptirmalidir|icin|ne siklikla)|^(peki )?ne siklikla( yaptirmali\w*)?$|^(peki )?kac yilda bir$|^(peki )?ne zaman yaptirmali\w*$|^(peki )?ben yaptirmali miyim$/, 'kim'],
  [/^(peki )?(normali|normal) (ne|kac)|^(peki )?(aralik|araligi|degerler|sinirlar) ne$|^(peki )?kac olmali$/, 'aralik'],
  [/^(peki )?(kaynak|kaynagin|kaynagi|kaynagin ne|kaynak ne|hangi kilavuz|nereden biliyorsun|bunu kim soyluyor|kaynaklar)( ne)?$/, 'kaynak'],
  [/^(peki )?(ne olcer|ne ise yarar|neyi gosterir)$/, 'olcer'],
];

// ---------- 2. Anlama ----------
// Konu puanı: güçlü eşleşme 10 (acil 15); zayıf terim soru bağlamıyla 7; "haric" ve beslenme soruları elenir.
export function konuBul(n) {
  const besin = BESLENME.test(n);
  let en = null;
  for (const k of KONULAR) {
    if (k.haric?.test(n)) continue;
    if (besin && k.besin) continue;
    const p = k.guclu.test(n) ? (k.acil ? 15 : 10) : k.zayif?.test(n) && (BAGLAM.test(n) || SONUC.test(n)) ? 7 : 0;
    if (p && (!en || p > en.p)) en = { k, p };
  }
  return en?.k || null;
}
// Soru sağlık konusu mu? Döner: { niyet, konu?, odak?, ders?, vurgu?, yaz? } ya da null.
// h: { hamile: true } kullanıcı hamilelikten söz ediyor (hamile niyeti); kayıt modu profilden.
export function saglikNiyeti(n, baglam = {}, h = {}) {
  if (!n) return null;
  const sg = baglam.sg || {};
  // Sağlık dersinin ardından "devamı" / "sıradaki"
  if (sg.ders && DEVAM.test(n)) return { niyet: /sira|sonraki/.test(n) ? 'saglikDers' : 'saglikDersDevam', ders: sg.ders };
  // Son sağlık konusundan sonra kısa takip sorusu
  if (sg.konu && KONU[sg.konu]) { const t = TAKIP.find(([re]) => re.test(n)); if (t) return { niyet: 'saglikTakip', konu: sg.konu, odak: t[1] }; }
  // Sağlık dersi: "sağlık dersi", "bana sağlık öğret", "tansiyon dersi"
  if (DERS_ISTEK.test(n)) return { niyet: 'saglikDers' };
  const konu = konuBul(n);
  if (konu && DERS_KONU_ISTEK.test(n)) { const d = SAGLIK_DERSLERI.find((x) => x.konular.includes(konu.id)); if (d) return { niyet: 'saglikDers', no: d.no }; }
  // Acil işaretler her şeyden önce
  if (konu?.acil) return { niyet: 'saglikBilgi', konu: konu.id };
  // Yaptırdığı kontrolü yazmak ("bugün kan tahlili verdim", "HbA1c yaptırdım"): Kontrollerim kartı o satır açık (kendiliğinden yazılmaz)
  if (YAPTIRDIM.test(n) && (TEST_SOZ.test(n) || konu?.kontrol) && !SONUC.test(n)) return { niyet: 'kontrolListesi', yaz: true, vurgu: konu?.kontrol || null };
  // Sonuç sorusu: yorum yok, konu kartı ve hekim
  if (konu?.tur === 'kontrol' && /(^| )\d+(\.\d+)?( |$)/.test(n) && SONUC.test(n)) return { niyet: 'saglikSonuc', konu: konu.id };
  if (konu?.id === 'tansiyon' || konu?.id === 'evdeTansiyon') { if (/(^| )\d{2,3} \d{2,3}( |$)/.test(n)) return { niyet: 'saglikSonuc', konu: 'tansiyon' }; }
  if (KONTROLLERIM.test(n)) return { niyet: 'kontrolListesi', yaz: true, vurgu: konu?.kontrol || null };
  if (konu) {
    // "Hamileyim, hangi testleri…" → hamilelik kontrolleri; tek başına "hamileyim" hamile niyetinde kalır
    if (h.hamile && konu.id !== 'hamileKontrol' && konu.tur !== 'uyari') return { niyet: 'saglikBilgi', konu: 'hamileKontrol' };
    return { niyet: 'saglikBilgi', konu: konu.id };
  }
  if (LISTE.test(n)) return { niyet: h.hamile ? 'saglikBilgi' : 'kontrolListesi', ...(h.hamile ? { konu: 'hamileKontrol' } : {}) };
  return null;
}

// ---------- 3. Kişiye göre kontroller ve Kontrollerim ----------
// KONTROL: Kontrollerim'de tutulabilecek kayıtlar (kimlik → ad, bilgi konusu, kılavuzun önerdiği en kısa yaygın aralık yıl)
export const KONTROL = {
  tansiyon: { ad: 'Tansiyon ölçümü', konu: 'tansiyon' },
  seker: { ad: 'Açlık şekeri ya da HbA1c', konu: 'aclikSeker' },
  lipid: { ad: 'Lipid profili (kolesterol)', konu: 'lipid' },
  bel: { ad: 'Bel çevresi', konu: 'bel' },
  karaciger: { ad: 'Karaciğer testleri', konu: 'karaciger' },
  bobrek: { ad: 'Böbrek testleri (eGFR, idrarda albümin)', konu: 'bobrek' },
  tsh: { ad: 'TSH (tiroid)', konu: 'tsh' },
  demir: { ad: 'Kan sayımı (hemogram)', konu: 'demir' },
  urikAsit: { ad: 'Ürik asit', konu: 'urikAsit' },
  dVitamini: { ad: 'D vitamini', konu: 'dVitamini' },
  b12: { ad: 'B12 vitamini', konu: 'b12' },
  uykuApnesi: { ad: 'Uyku apnesi belirtileri', konu: 'uykuApnesi' },
};
export const kontrolGunlugu = (s) => s?.mebra?.kontrol || {};
// Kontrollerim'e yazar (yalnız tarih ve isteğe bağlı kısa not; not yorumlanmaz). s: store taslağı (store.guncelle içinde)
export function kontrolYaz(s, id, t, not = '') {
  if (!KONTROL[id] || !/^\d{4}-\d{2}-\d{2}$/.test(String(t))) return false;
  const k = { t: String(t) };
  const n = String(not || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (n) k.not = n;
  s.mebra = { ...(s.mebra || {}), kontrol: { ...kontrolGunlugu(s), [id]: k } };
  return true;
}
export function kontrolSil(s, id) {
  const g = { ...kontrolGunlugu(s) };
  if (!(id in g)) return false;
  delete g[id];
  s.mebra = { ...(s.mebra || {}), kontrol: g };
  return true;
}
// Bir kontrolün bilinen son tarihi: Kontrollerim, Sağlık bölümünün tansiyon ve tahlil kayıtları ya da Ölçüm'deki bel
export function kontrolSon(s, id) {
  const l = [];
  const g = kontrolGunlugu(s)[id];
  if (g?.t) l.push({ t: g.t, not: g.not || '', kaynak: 'kontrollerim' });
  const v = s?.saglikVeri || {};
  const th = (alanlar) => [...(v.tahlil || [])].reverse().find((x) => alanlar.some((a) => x[a] != null));
  const ek = (x, kaynak) => { if (x?.t) l.push({ t: x.t, not: '', kaynak }); };
  if (id === 'tansiyon') ek(v.tansiyon?.at?.(-1), 'saglik');
  if (id === 'seker') ek(th(['aclikSeker', 'hba1c']), 'saglik');
  if (id === 'lipid') ek(th(['ldl', 'hdl', 'trigliserit']), 'saglik');
  if (id === 'karaciger') ek(th(['alt']), 'saglik');
  if (id === 'bel') ek([...(s?.olcum || [])].reverse().find((o) => o.bel), 'olcum');
  return l.sort((a, b) => (a.t < b.t ? 1 : -1))[0] || null;
}
// Kılavuz ölçütleriyle kişiye göre liste (teşhis yok). Döner: { kayit, cocuk, eksik, yas, bki, satirlar: [{ id, ad, neden, sik, konu }] }
export function kisiselKontroller(s) {
  const p = s?.profil || {};
  const kayit = kayitModu(p);
  const yas = Number(p.yas) || null;
  const cins = p.cinsiyet === 'k' ? 'k' : 'e';
  const b = p.kilo && p.boy ? Math.round(bki(p.kilo, p.boy) * 10) / 10 : null;
  const sg = p.saglik || {};
  const r = { kayit, cocuk: false, eksik: !yas || !b, yas, bki: b, cins, satirlar: [] };
  const ekle = (id, neden, sik = null) => r.satirlar.push({ id, ad: KONTROL[id].ad, konu: KONTROL[id].konu, neden, sik });
  if (kayit) {
    // Hamilelik / emzirme: kılavuzların yaşa göre tarama önerileri bu dönem için değil; yalnız kayıt tutulabilecek üç kontrol
    ekle('tansiyon', KAYIT_KIM); ekle('seker', KAYIT_KIM); ekle('demir', KAYIT_KIM);
    return r;
  }
  if (yas != null && yas < 18) { r.cocuk = true; return r; }
  const y = yas ?? 0;
  // Tansiyon: herkes (ESC 2024, USPSTF 2021)
  if (sg.tansiyon) ekle('tansiyon', 'Tansiyonun olduğunu yazdın; ölçüm sıklığını hekiminle planla (ESC 2024).');
  else if (y >= 40) ekle('tansiyon', '40 yaş ve üstü: yılda bir (ESC 2024, Sağlık Bakanlığı).', 1);
  else if (b != null && b >= 25) ekle('tansiyon', 'BKİ 25 ve üstü risk etkeni sayılır: yılda bir (USPSTF 2021).', 1);
  else ekle('tansiyon', '40 yaşın altında ve tansiyonun yüksek değilse en az 3 yılda bir (ESC 2024).', 3);
  // Şeker (ADA 2025, USPSTF 2021)
  if (sg.diyabet || sg.insulin) ekle('seker', 'Şeker durumunu yazdın; HbA1c takibini hekimin planlar (ADA 2025).');
  else if (y >= 35) ekle('seker', `35 yaş ve üstü: normalse en az 3 yılda bir (ADA 2025${b != null && b >= 25 && y <= 70 ? '; USPSTF 2021: 35–70 yaş ve BKİ 25 üstü' : ''}).`, 3);
  else if (b != null && b >= 25) ekle('seker', 'BKİ 25 ve üstü: ailede diyabet, yüksek tansiyon ya da hareketsizlik gibi bir risk etkenin varsa yaşını beklemeden (ADA 2025).', 3);
  // Lipid (ESC/EAS 2019; TEMD 2024)
  if ((cins === 'e' && y >= 40) || (cins === 'k' && y >= 50)) ekle('lipid', `${cins === 'e' ? 'Erkekte 40' : 'Kadında 50'} yaş ve üstü: risk değerlendirmesiyle birlikte (ESC/EAS 2019).`);
  else if ((b != null && b >= 30) || sg.diyabet || sg.tansiyon || sg.kalp) ekle('lipid', 'Obezite, diyabet, tansiyon ya da kalp hastalığında hekimin daha erken isteyebilir (TEMD 2024).');
  else if (cins === 'k' && y >= 40) ekle('lipid', 'Menopoz sonrasıysan kadında 50 yaşı beklemeden (ESC/EAS 2019).');
  // Bel: BKİ 35 altı herkes (EASO 2024)
  if (b == null || b < 35) ekle('bel', 'BKİ 35\'in altında herkes; Ölçüm bölümünde düzenli yazabilirsin (EASO 2024).');
  // Karaciğer (TEMD 2024, EASL–EASD–EASO 2024)
  if ((b != null && b >= 30) || sg.diyabet) ekle('karaciger', 'Obezite ya da tip 2 diyabette yağlı karaciğer yönünden değerlendirme (TEMD 2024, EASL 2024).');
  // Böbrek (KDIGO 2024; TEMD 2024)
  if (sg.bobrek) ekle('bobrek', 'Böbrek hastalığını yazdın; takibini hekimin planlar (KDIGO 2024).');
  else if (sg.diyabet || sg.tansiyon || sg.kalp) ekle('bobrek', 'Diyabet, tansiyon ya da kalp hastalığında eGFR ve idrarda albümin (KDIGO 2024).');
  else if (b != null && b >= 30) ekle('bobrek', 'Obezitede başlangıç tetkikleri arasında (TEMD 2024).');
  // TEMD 2024 obezite başlangıç tetkikleri
  if (b != null && b >= 30) {
    ekle('tsh', 'Obezitede başlangıç tetkikleri arasında (TEMD 2024).');
    ekle('demir', 'Obezitede başlangıç tetkiklerinde hemogram var (TEMD 2024).');
    ekle('urikAsit', 'Obezitede başlangıç tetkikleri arasında (TEMD 2024).');
    ekle('dVitamini', 'TEMD 2024 sayıyor, Endocrine Society 2024 rutin önermiyor; gerekip gerekmediğine hekimin karar verir.');
  }
  if (sg.insulin) ekle('b12', 'Şeker ilacın metforminse B12\'yi hekiminle konuş (ADA 2025).');
  // Uyku apnesi: belirti sorusu (TEMD 2024, USPSTF 2022)
  let apne = false; try { apne = apneRiski(s); } catch { /* ölçü yok */ }
  if ((b != null && b >= 30) || apne || (cins === 'e' && y >= 40 && b != null && b >= 25)) ekle('uykuApnesi', 'Horlama, uykuda nefes durması ya da gündüz uykululuğu varsa hekimine söyle (TEMD 2024, USPSTF 2022).');
  return r;
}
// Satırlar ve son tarihler; sik (yıl) dolduysa "gecti". Kontrollerim'de olup listede olmayan kayıtlar da sonda gösterilir.
export function kontrolSatirlari(s, bugun = anahtar()) {
  const r = kisiselKontroller(s);
  const satir = (x) => {
    const son = kontrolSon(s, x.id);
    const yil = son ? gunFarki(son.t, bugun) / 365.25 : null;
    return { ...x, son: son ? { t: son.t, metin: tarihMetni(son.t), not: son.not, kaynak: son.kaynak } : null, gecti: !!(x.sik && son && yil >= x.sik) };
  };
  const l = r.satirlar.map(satir);
  for (const id of Object.keys(kontrolGunlugu(s))) if (KONTROL[id] && !l.some((x) => x.id === id)) l.push(satir({ id, ad: KONTROL[id].ad, konu: KONTROL[id].konu, neden: 'Kendi notun.', sik: null }));
  return { ...r, satirlar: l };
}

// ---------- 4. Cevaplar ----------
const KISA_HEKIM = ['Senin için anlamını hekimin değerlendirir.', 'Ayrıntısını hekiminle konuş.', 'Son söz hekiminde.'];
const sec = (l, i = 0) => l[Math.abs(i) % l.length];
// Konunun kayıt modunda hâli (verilmeyen alanlar aynen; kim ve aralık gizli)
export function konuMetni(k, kayit = false) {
  if (!kayit) return k;
  const x = k.kayit || {};
  return { ...k, kim: 'kim' in x ? x.kim : (k.tur === 'kontrol' ? KAYIT_KIM : null), aralik: null, ...x };
}
const etiket = (k) => (k.acil ? 'Acil' : k.tur === 'uyari' ? 'Uyarı işareti' : k.tur === 'kontrol' ? 'Kontrol' : 'Bilgi');
export function bilgiKarti(k, { kayit = false, acik = false } = {}) {
  const x = konuMetni(k, kayit);
  const satirlar = [];
  if (x.olcer) satirlar.push(['Ne ölçer', x.olcer]);
  if (x.kim) satirlar.push(['Kimler, ne sıklıkla', x.kim]);
  if (x.aralik) satirlar.push(['Genel aralık', x.aralik]);
  return { tip: 'saglikBilgi', konu: k.id, baslik: x.ad, etiket: etiket(k), acil: !!k.acil, ara: !!(k.acil || k.yumusak || /112/.test(x.metin)), satirlar, neden: x.neden, kaynak: x.kaynak, uyari: UYARI, kontrol: k.kontrol || null, ...(acik ? { acik: true } : {}) };
}
// İlgili konular (çipler için örnek sorular)
const SORU = {
  hba1c: 'HbA1c nedir?', aclikSeker: 'Şeker testi ne zaman yaptırılır?', lipid: 'Kolesterol testi nedir?', evdeTansiyon: 'Tansiyon nasıl doğru ölçülür?',
  tansiyon: 'Tansiyon kaç olmalı?', tsh: 'Tiroid testi ne işe yarar?', karaciger: 'Yağlı karaciğer nedir?', bobrek: 'Böbrek testleri neler?',
  dVitamini: 'D vitamini testi gerekli mi?', b12: 'B12 eksikliği nedir?', demir: 'Ferritin nedir?', urikAsit: 'Ürik asit nedir?', uykuApnesi: 'Uyku apnesi belirtileri neler?',
  belBoy: 'Bel boy oranı nedir?', bel: 'Bel çevresi neden önemli?', obeziteTanimi: 'Klinik obezite nedir?', glp1: 'Zayıflama iğneleri nedir?',
  zayiflamaUrunu: 'Detoks çayı işe yarar mı?', takviye: 'Takviye almalı mıyım?', ilac: 'Kilo verince ilacım değişir mi?', kronik: 'Şeker hastasıyım, diyete başlayabilir miyim?',
  uyarilar: 'Ne zaman doktora gitmeliyim?', yemeBozuklugu: 'Yeme bozukluğu belirtileri neler?', kiloKaybi: 'Sebepsiz kilo kaybı ne zaman tehlikeli?',
  susama: 'Sürekli susamak neyin işareti?', hamileKontrol: 'Hamilelikte hangi kontroller yapılır?',
};
export const ORNEK_SORULAR = SORU;
const ILGILI = {
  hba1c: ['aclikSeker'], aclikSeker: ['hba1c'], lipid: ['tansiyon'], evdeTansiyon: ['tansiyon'], tansiyon: ['evdeTansiyon'], tsh: ['takviye'], karaciger: ['bel'],
  bobrek: ['tansiyon'], dVitamini: ['takviye'], b12: ['demir'], demir: ['b12'], urikAsit: ['bobrek'], uykuApnesi: ['bel'], belBoy: ['bel'], bel: ['belBoy'],
  obeziteTanimi: ['bel'], glp1: ['zayiflamaUrunu'], zayiflamaUrunu: ['glp1'], takviye: ['dVitamini'], ilac: ['kronik'], kronik: ['ilac'], uyarilar: ['kiloKaybi'],
  yemeBozuklugu: [], kiloKaybi: ['uyarilar'], kiloArtisi: ['uyarilar'], susama: ['aclikSeker'], hamileKontrol: ['takviye'], gogusAgrisi: [], nefesDarligi: [], bayilma: [],
};
const KAYIT_CIP = new Set(['tansiyon', 'evdeTansiyon', 'takviye', 'hamileKontrol', 'uyarilar', 'aclikSeker', 'demir']);
function ciplar(k, kayit) {
  if (k.acil || k.id === 'yemeBozuklugu') return ['Ne zaman doktora gitmeliyim?']; // koçluk çipi yok (boş liste kişisel önerilere düşerdi)
  const l = (ILGILI[k.id] || []).filter((x) => !kayit || KAYIT_CIP.has(x)).map((x) => SORU[x]).filter(Boolean);
  return [...l, kayit ? 'Kontrollerim' : 'Senin için kontroller', 'Sağlık dersi'];
}
// Mebra cevap nesneleri (C: mebra.js'in cevap kurucusu). a.sg: saglikNiyeti sonucu
export function cevaplar(C) {
  const kayitMi = (s) => kayitModu(s.profil);
  const o = {
    saglikBilgi(s, a) {
      const k = KONU[a.sg.konu];
      const kayit = kayitMi(s);
      const x = konuMetni(k, kayit);
      const adimlar = [k.acil ? 'Acil bir belirti olduğunu gördüm' : 'Sağlık bilgisi sorusu olduğunu gördüm', `Gömülü kılavuz notlarından “${x.ad}” konusunu açtım`, kayit ? 'Hamilelik ve emzirme metnini seçtim' : 'Kaynağı ve hekim notunu ekledim'];
      const eylemler = k.eylem ? [k.eylem] : [];
      return C(x.metin, { w: bilgiKarti(k, { kayit }), adimlar, ciplar: ciplar(k, kayit), eylemler, tepki: k.acil || k.yumusak ? 'yumusak' : null, sgBag: { konu: k.id } });
    },
    saglikTakip(s, a) {
      const k = KONU[a.sg.konu];
      const x = konuMetni(k, kayitMi(s));
      const sayac = (s.mebra?.sohbet?.mesajlar || []).length;
      const odak = a.sg.odak;
      const govde = odak === 'neden' ? x.neden : odak === 'kim' ? (x.kim || 'Bu konu için yaşa bağlı bir tarama aralığı yok; gerekip gerekmediğini hekimin söyler.')
        : odak === 'aralik' ? (x.aralik || 'Bu konuda herkese uyan bir sayı vermiyorum; aralık laboratuvara ve kişiye göre değişir.')
          : odak === 'olcer' ? (x.olcer || x.metin) : `Bu bilgi şu kılavuzlardan: ${x.kaynak}. Kaynakların tam listesi uygulamanın sağlık kaynakları belgesinde.`;
      return C(`${govde} ${odak === 'kaynak' ? UYARI : `${sec(KISA_HEKIM, sayac)} Kaynak: ${x.kaynak}.`}`, { adimlar: [`“${x.ad}” konusuna devam ettim`], ciplar: ciplar(k, kayitMi(s)), sgBag: { konu: k.id }, saglikKaynak: x.kaynak });
    },
    saglikSonuc(s, a) {
      const k = KONU[a.sg.konu];
      const kayit = kayitMi(s);
      const m = `Sonucunu yorumlayamam: aynı sayı kişiye ve laboratuvara göre farklı anlam taşır, değerlendirmesini hekimin yapar. Değerini Sağlık bölümüne yazarak saklayabilir, kontrole götürebilirsin.${k.id === 'tansiyon' ? ' Baş ağrısı, göğüs ağrısı, nefes darlığı ya da görme bozukluğu eşlik ediyorsa beklemeden 112\'yi ara.' : ''}`;
      return C(m, { w: bilgiKarti(k, { kayit }), eylemler: [SAGLIK_EYLEM], adimlar: ['Bir test sonucu yazdığını gördüm', 'Sonuçları yorumlamadığım için genel bilgiyi ve hekim notunu getirdim'], ciplar: ['Kontrollerim', SORU[k.id]].filter(Boolean), tepki: 'yumusak', sgBag: { konu: k.id } });
    },
    kontrolListesi(s, a, X) {
      const r = kontrolSatirlari(s, anahtar(X?.simdi || new Date()));
      const yaz = !!a.sg?.yaz;
      let m;
      if (r.kayit) m = 'Hamilelik ve emzirme döneminde kontrollerini doktorun planlar; kılavuzların yaşa göre tarama önerileri bu dönem için yazılmadı. İstersen yaptırdığın kontrollerin tarihini burada not edebilirsin.';
      else if (r.cocuk) m = '18 yaşın altındakiler için tarama kılavuzları farklı; kontrolleri çocuk doktorunla ya da aile hekiminle konuş. İstersen yaptırdığın kontrollerin tarihini burada not edebilirsin.';
      else if (yaz) m = 'Kontrollerini buraya not edebilirsin: bir satıra dokun, tarihini (istersen kısa bir notu da) yaz. Sonucu yorumlamam; yalnız saklar ve zamanı gelince hatırlatırım.';
      else m = `${r.eksik ? 'Profilinde yaş ya da boy-kilo eksik; liste genel kaldı.' : `Yaşına (${r.yas}), cinsiyetine ve BKİ'ne göre kılavuzların konuşmayı önerdiği ${r.satirlar.length} kontrol var.`} Bu bir teşhis değil; listeyi aile hekimine götürebilirsin.`;
      const gecen = r.satirlar.filter((x) => x.gecti);
      if (gecen.length) m += ` ${gecen.map((x) => x.ad.toLocaleLowerCase('tr')).join(' ve ')} için önerilen süre dolmuş görünüyor; hekiminle konuşabilirsin.`;
      const w = { tip: 'kontrolListesi', baslik: r.kayit ? 'Kontrollerim' : 'Senin için konuşulabilecek kontroller', alt: r.kayit || r.cocuk || r.eksik ? '' : `${r.yas} yaş, ${r.cins === 'k' ? 'kadın' : 'erkek'}`, yaz, vurgu: a.sg?.vurgu || null, kaynak: r.kayit ? 'Doktorunun planı' : 'ESC 2024, ADA 2025, USPSTF 2021–2022, ESC/EAS 2019, EASO 2024, KDIGO 2024, TEMD 2024', uyari: UYARI };
      return C(m, { w, adimlar: ['Profilindeki yaşı, cinsiyeti ve BKİ\'ni okudum', 'Kılavuzların yaş ve risk ölçütleriyle karşılaştırdım', 'Kontrollerim\'deki tarihlere baktım'], ciplar: r.kayit ? ['Hamilelikte hangi kontroller yapılır?', 'Sağlık dersi'] : ['Ne zaman doktora gitmeliyim?', 'Tansiyon nasıl doğru ölçülür?', 'Sağlık dersi'], sgBag: {} });
    },
    saglikDers(s, a) {
      const l = dersler({ kayit: kayitMi(s) });
      const gorulen = s.mebra?.saglikDers || [];
      let d = a.sg?.no ? l.find((x) => x.no === a.sg?.no) : null;
      const hepsi = !d && l.every((x) => gorulen.includes(x.no));
      if (!d && a.sg?.ders) { const i = l.findIndex((x) => x.no === a.sg.ders); d = l[(i + 1) % l.length]; }
      if (!d) d = l.find((x) => !gorulen.includes(x.no)) || l.find((x) => x.no === gorulen[0]) || l[0];
      const sira = l.indexOf(d) + 1;
      const giris = hepsi ? `${l.length} sağlık dersinin hepsini gördün; tazeleyelim, “${d.baslik}”:` : `Sağlık dersi: “${d.baslik}”.`;
      return C(`${giris} ${d.ozet}`, {
        w: { tip: 'saglikBilgi', ders: true, konu: d.konular[0], baslik: d.baslik, etiket: `Sağlık dersi ${sira} / ${l.length}`, satirlar: [], devam: d.devam, dene: d.dene, kaynak: d.kaynak, uyari: UYARI },
        kayit: { tip: 'saglikDers', no: d.no }, adimlar: ['Sağlık derslerinden sıradakini seçtim', 'Kaynağı ve hekim notunu ekledim'], tepki: 'mutlu',
        ciplar: ['Sıradaki sağlık dersi', kayitMi(s) ? 'Kontrollerim' : 'Senin için kontroller'], sgBag: { ders: d.no, konu: d.konular[0] },
      });
    },
    saglikDersDevam(s, a) {
      const d = dersler({ kayit: kayitMi(s) }).find((x) => x.no === a.sg.ders);
      if (!d) return o.saglikDers(s, { sg: {} });
      return C(`${d.devam} Bugün dene: ${d.dene}`, { adimlar: ['Dersin kalanını açtım'], ciplar: ['Sıradaki sağlık dersi'], sgBag: { ders: d.no, konu: d.konular[0] }, saglikKaynak: d.kaynak });
    },
  };
  return o;
}
export const ALANLAR = { saglikBilgi: 'saglik', saglikTakip: 'saglik', saglikSonuc: 'saglik', kontrolListesi: 'saglik', saglikDers: 'saglik', saglikDersDevam: 'saglik' };
export const ORNEK = { saglikBilgi: 'Hangi tahlilleri yaptırmalıyım?', kontrolListesi: 'Senin için kontroller', saglikDers: 'Sağlık dersi' };
// "Seni görmeyeli" girişi yazılmayan niyetler (acil bilgiyi geciktirmesin)
export const SAGLIK_NIYETLERI = Object.keys(ALANLAR);
// Görülen sağlık dersleri (s.mebra.saglikDers: ders numaraları, en son görülen sonda)
export function kayitUygula(s, k) {
  if (k?.tip !== 'saglikDers') return false;
  s.mebra = { ...(s.mebra || {}), saglikDers: [...(s.mebra?.saglikDers || []).filter((x) => x !== k.no), k.no].slice(-DERS_TOPLAM) };
  return true;
}
