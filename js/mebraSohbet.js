// Mebran sohbet, etkileşim ve sohbetle plan (120/mebran gece eğitimi, 17-18 Aralık; docs/tasarim/MEBRA.md §20).
// Kullanıcı isteği: "Genel sohbeti ve etkileşimi artır. Sohbet ederek plan hazırlayabilsin. Kullanıcıya soruyla dönüş
// sağlayabilsin. 'Seni kim tasarladı' gibi sorulara tasarımcının adını diyebilsin." (ad: js/asistanAd.js TASARIMCI)
//   1. Kimlik ve genel sohbet   kim tasarladı, kimsin, neden bu ad, insan mısın, nerede çalışıyorsun; bugün çok iyiydi,
//                               motive et, günün sözü. Ton sıcak ve kısa; sonunda soru ya da çip.
//   2. Soruyla dönüş (akış)     belirsiz soruda tahmin yok, kısa netleştirme sorusu ve seçenek çipleri: "Ne yesem?" (hangi
//                               öğün), "Menü hazırla" (bugün, yarın, hafta), "Kilo veremiyorum" (kaç hafta, tartı, kayıt;
//                               sonra plato rehberi), "Bu ekran ne işe yarar?" (hangi ekran). Durum baglam.akis'te.
//   3. Sohbetle plan            "Bana bir haftalık menü hazırla": hedef, sevmediklerin, alerji, bütçe, süre, öğün sayısı,
//                               ara öğün; sonra katalogdan 7 günlük menü (kalori ve protein dengeli, tekrar sınırlı).
//                               Kaydetmeden önce onay. "Bugünü planla", "spor gününe göre plan", "dışarıda yiyeceğim".
//   4. Ekran anlatımı ve tur    Bugün, Öğünler, İlerleme (özet, kilo, beslenme, vücut), Ölçüm; "Bana göster" çipi
//                               uygulamada turu başlatır (cevaptaki tur alanı; js/mebraEkran.js kiloa:mebranTur olayını yayar).
// Güvenlik: kalori tabanı E 1500 / K 1200 ve açık sınırları hiçbir planda delinmez (hedef profilden; "biraz daha az" en çok
// güvenli alt sınıra iner). Kriz ve yeme bozukluğu sinyali js/mebra.js'te bu modülden önce gelir. Kayıt modunda (hamilelik,
// emzirme) menü kalori açığı olmadan kurulur ve kilo dili yok.
import { ASISTAN_ADI, TASARIMCI } from './asistanAd.js';
import * as B from './bedenSohbet.js';
import * as K from './mebraKisilik.js';
import { sayi } from './ui.js';
import { yarininMenusu, MENU_TABAN } from './mebraMenu.js';
import { tarifBilgi, tarifListesi, tercihOku, kacinmaEkle, oneriSec } from './mebraTarif.js';
import { konuEkle } from './mebraBilgi.js';

const sade = (x) => B.sadelestir(String(x ?? ''));
const kcal = (x) => `${sayi(Math.round(x))} kcal`;
const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], adimlar: [], tepki: null, ...ek });
const sec = (l, i = 0) => l[Math.abs(i) % l.length];

// ---------- 1. Kimlik ----------
export const KIMLIK = {
  kimYapti: [
    `Beni ${TASARIMCI} tasarladı. Kiloa'nın içinde, senin telefonunda çalışıyorum; konuştuklarımız yalnız bu telefonda kalır. Bugün sana nasıl yardım edebilirim?`,
    `Beni ${TASARIMCI} tasarladı. Amacım her gün ne yapacağını sade bir dille söylemek; konuştuklarımız hiçbir yere gitmez, telefonunda kalır. Nereden başlayalım?`,
    `Beni ${TASARIMCI} tasarladı. Bu yolda yanında olmak için buradayım; konuştuklarımız yalnız senin telefonunda. Sana bir öneri vermemi ister misin?`,
    `Beni ${TASARIMCI} tasarladı. Cevaplarımı bu telefonun içinde hazırlarım; bu yüzden internetin yokken de yanındayım. Bugün neye bakmak istersin?`,
    `Beni ${TASARIMCI} tasarladı. Yeni başlayan biri için sade bir koç olayım istendi; konuştuklarımız telefonunda kalır. Sana nasıl yardım edebilirim?`,
  ],
  kimsin: [
    `Ben ${ASISTAN_ADI}, Kiloa'nın koçuyum. Beni ${TASARIMCI} tasarladı; kalorini, öğünlerini ve ölçülerini telefonundaki bilgilerle anlatırım, konuştuklarımız telefonundan çıkmaz. Bugün ne konuşalım?`,
    `Adım ${ASISTAN_ADI}. Beni ${TASARIMCI} tasarladı; her gün ne yapacağını söyleyen bir koç gibiyim ve konuştuklarımız yalnız bu telefonda kalır. Sana nasıl yardım edebilirim?`,
    `Ben ${ASISTAN_ADI}; bu yolda yanında olan, sorularını dinleyen ve gerekçesiyle öneri veren koçunum. Beni ${TASARIMCI} tasarladı ve konuştuklarımız telefonundan çıkmaz. Bugün neye bakalım?`,
    `${ASISTAN_ADI} benim adım. Beni ${TASARIMCI} tasarladı; kalori, yemek, ölçü ve beden konularında telefonundaki verilerle konuşurum. Ne merak ediyorsun?`,
    `Ben ${ASISTAN_ADI}, Kiloa'daki asistanın. Beni ${TASARIMCI} tasarladı; görevim işini kolaylaştırmak ve konuştuklarımız yalnız bu telefonda kalır. Nereden başlayalım?`,
  ],
  yapayZeka: [
    `Kural tabanlı bir asistanım; internete bağlanmam, telefonunda çalışırım. Beni ${TASARIMCI} tasarladı ve bilmediğimi uydurmam. Ne sormak istersin?`,
    `Büyük bir dil modeli değilim; senin kayıtlarınla ve önceden hazırlanmış bilgilerle cevap veririm. Beni ${TASARIMCI} tasarladı; konuştuklarımız yalnız bu telefonda kalır. Nereden başlayalım?`,
    `Bildiğin anlamda bir yapay zekâ değilim; kurallarla çalışırım ama senin verilerinle konuşurum. Beni ${TASARIMCI} tasarladı ve konuştuklarımız telefondan çıkmaz. Ne sormak istersin?`,
    `İnternetsiz, telefonda çalışan bir asistanım; bilmediğimi dürüstçe söylerim. Beni ${TASARIMCI} tasarladı. Bugün sana nasıl yardım edebilirim?`,
    `Bir dil modeli gibi metin üretmem; sorunu anlamaya çalışır, cevabı kayıtlarınla kurarım. Beni ${TASARIMCI} tasarladı; konuştuklarımız bu telefonda kalır. Hangi konuda konuşalım?`,
  ],
  gercekMisin: [
    `İnsan değilim; telefonunda çalışan bir asistanım. Beni ${TASARIMCI} tasarladı ve söylediklerimin hepsi senin kayıtlarına dayanır. Bugün nasılsın?`,
    `Duygularım yok ama sayılarım gerçek: hepsi senin kayıtlarından gelir. Beni ${TASARIMCI} tasarladı ve konuştuklarımız telefonunda kalır. Sen nasılsın?`,
    `Bir insan değilim; Kiloa'nın içinde çalışan bir asistanım. Beni ${TASARIMCI} sana iyi gelmek için tasarladı; konuştuklarımız yalnız bu telefonda. Ne konuşalım?`,
    `Gerçek bir program olarak buradayım ama hissetmem; telefonunda çalışırım. Beni ${TASARIMCI} tasarladı. Bugün neye ihtiyacın var?`,
    `İnsan değilim ama seni dinlemek için buradayım. Beni ${TASARIMCI} tasarladı ve konuştuklarımız telefonundan çıkmaz. Aklında ne var?`,
  ],
};
// Gündelik niyetlerin kalıp listeleri (js/mebraKisilik.js EK_KALIP) kimlik cümleleriyle değişir: her kalıp tasarımcıyı söyler
Object.assign(K.EK_KALIP, { kimYapti: [], kimsin: [], yapayZeka: [], gercekMisin: [] });
Object.assign(K.EK_CIP, { kimYapti: ['Sen kimsin?', 'Verilerim nerede?', 'Neler yapabilirsin?'] });

// Ek sohbet türleri: [tür, kalıp, cevaplar, çipler]
const SOHBET = [
  ['nedenAd', /(neden|niye|nicin) (adin|ismin)( |$)|(adin|ismin) (neden|niye|nereden)|(adini|ismini) kim (koydu|verdi)|bu (isim|ad) (nereden|nerden)|neden (mebran|mebra)( adin)?$|adinin anlami|isminin anlami/,
    [`Adımı beni tasarlayan ${TASARIMCI} seçti; kısa, sıcak ve akılda kalsın istendi. Asıl önemli olan sensin; bugün ne konuşalım?`],
    ['Sen kimsin?', 'Seni kim tasarladı?', 'Neler yapabilirsin?']],
  ['nerede', /(nerede|nerde) (calisiyorsun|yasiyorsun|duruyorsun|kayitlisin)|sunucun (nerede|var mi)|internette mi(sin)?|bulutta mi(sin)?|hangi sunucu/,
    [`Senin telefonunda çalışıyorum; cevap vermek için internete bağlanmam. Beni ${TASARIMCI} böyle tasarladı: konuştuklarımız yalnız bu telefonda kalır. Başka merak ettiğin bir şey var mı?`],
    ['Verilerim nerede?', 'Yedek nasıl alınır?', 'Seni kim tasarladı?']],
  ['insan', /(^| )(insan misin|insanmisin|insan mi(sin)?|gercek biri mi(sin)?|biri mi yaziyor|karsimda kim var|bot musun yoksa insan)( |$)/,
    KIMLIK.gercekMisin, ['Seni kim tasarladı?', 'Yapay zekâ mısın?', 'Verilerim nerede?']],
  ['gunIyi', /^(bugun|bu gun)( gercekten| cok| cok cok| harika| super)? (iyiydi|guzeldi|harikaydi|superdi|iyi gecti|guzel gecti|harika gecti|basarili gecti)|harika bir gun(du| gecirdim)|cok iyi bir gun(du| gecirdim)|guzel bir gun(du| gecirdim)|bugun kendimle gurur/,
    ['Ne güzel! İyi geçen günleri fark etmek alışkanlığı güçlendirir. En çok neye sevindin?', 'Bunu duymak çok güzel. İyi günler yarın için de güç verir; bugünü özel yapan neydi?', 'Harika! Kendini iyi hissettiğin günlerde küçük bir not almak bile motivasyonu taşır. Ne iyi gitti?'],
    ['Küçük zaferlerim', 'Bugün nasıldı?', 'Yarının menüsü']],
  ['motivasyon', /(beni )?motive et|motivasyon (ver|lazim|istiyorum|gerek|verir misin|ver bana)|gaz ver|beni yureklendir|cesaret ver|bana guc ver|bana destek ol|beni gaza getir/,
    ['Her gün mükemmel olmak gerekmiyor; yalnız dünkü adımı bugün de atmak yeter. Bugün atabileceğin en küçük adım ne?',
      'Buraya gelip soru sorman bile işin içinde olduğunu gösteriyor. Değişim küçük ve sıkıcı adımların toplamıdır; bugün bir öğünü yazmaya ne dersin?',
      'Tartı bir gün inip bir gün çıkar; senin alışkanlıkların ise her gün birikir. Bu hafta neyi daha iyi yapıyorsun, birlikte bakalım mı?',
      'Zor günler bu işin parçası; vazgeçmeden yavaşlamak da ilerlemektir. Bugün kendine iyi gelecek bir şey seç, gerisini birlikte planlarız.'],
    ['Küçük zaferlerim', 'Bugün ne yapayım?', 'Günün sözü']],
  ['soz', /gunun sozu|bugunun sozu|(bir|guzel bir|anlamli bir|motive edici bir|guzel) soz (soyle|ver|yaz)|bana (bir )?soz (soyle|ver)|ozlu soz|gunun mesaji/,
    ['Günün sözü: Küçük adımlar, büyük değişimlerin sessiz başlangıcıdır.', 'Günün sözü: Mükemmel bir gün beklemek yerine iyi bir öğünle başla.', 'Günün sözü: Bedenine düşmanı gibi değil, en yakın arkadaşı gibi bak.',
      'Günün sözü: Bugün yaptığın seçim yarınki rutinin olur.', 'Günün sözü: Bir tabak sebze, bir bardak su ve kısa bir yürüyüş; günün çoğu bundan kurulur.', 'Günün sözü: İlerleme düz bir çizgi değildir; önemli olan yönündür.'],
    ['Başka bir söz', 'Motive et', 'Bugün ne yapayım?']],
];
// anla() başında (rutin görüşmesi ve beden motorundan önce) bakılan kesin kalıplar: sohbet türü ve "bugünü planla"
// Kilo verince beden ne zaman düşer: beden motorunun takvim cevabı (ölçü ve marka tablosundan tarih) "Ne zaman küçülürüm?"
const BEDEN_DUSUS = /(kilo verince|kac kilo verince|kac kiloda|kac kilo vermem|kac kilo vermeliyim|zayiflayinca).*(beden|bedenim)|(bir )?beden (dusmek|kuculmek|inmek|kuculmem) icin|beden(im)? ne zaman (duser|kuculur|iner|azalir)|ne zaman (bir )?beden (duserim|kuculurum|inerim)|bir beden (kac kilo|kac santim|kac cm)/;
export function erkenNiyet(n) {
  if (BEDEN_DUSUS.test(n)) return { yonlendir: 'Ne zaman küçülürüm?' };
  const st = sohbetTuru(n);
  if (st) return { niyet: 'sohbetEk', akis: { tip: 'sohbet', tur: st } };
  if (GUN_PLAN.test(n)) return { niyet: 'gunPlan', akis: { tip: 'gunPlan' } };
  return null;
}
export function sohbetTuru(n) {
  const x = SOHBET.find(([, r]) => r.test(n));
  return x ? x[0] : null;
}
function sohbetCevabi(tur, X) {
  const x = SOHBET.find(([t]) => t === tur);
  const metin = X.sec ? X.sec(`sohbet:${tur}`, x[2]) : x[2][0];
  const tekrar = ['soz', 'motivasyon'].includes(tur);
  return C(metin, { adimlar: ['Ne demek istediğini anladım', tur === 'soz' ? 'Sana bir söz seçtim' : 'Kısa ve sıcak bir cevap seçtim'], tepki: ['gunIyi', 'soz', 'motivasyon'].includes(tur) ? 'mutlu' : 'selam', ciplar: x[3], akis: tekrar ? { tip: 'tekrar', tur } : null });
}

// ---------- 2. Ekranlar ve tur ----------
// Ekran kimlikleri kiloa:mebranTur olayının detail.ekran değeriyle aynı (tur motoru js/mebraTur.js)
export const EKRANLAR = {
  bugun: { ad: 'Bugün', c: 'Bugün ekranı günün özetidir: kalan kalorin, suyun, öğünlerin ve küçük görevlerin burada. Üstteki halka bugün ne kadar yediğini gösterir; boş kalan kısım bugün kalanındır. Güne buradan bakıp tek bir adım seçmen yeter.',
    ky: 'Bugün ekranı günün özetidir: öğünlerin, suyun ve küçük görevlerin burada. Güne buradan bakıp tek bir adım seçmen yeter.' },
  ogunler: { ad: 'Öğünler', c: 'Öğünler ekranında kahvaltı, öğle, akşam ve ara öğünlerini yazarsın. Bir besini arayıp porsiyonunu seçince değerleri kendiliğinden hesaplanır; tarifler de burada. Ne kadar düzenli yazarsan önerilerim o kadar isabetli olur.' },
  'ilerleme-ozet': { ad: 'İlerleme özeti', c: 'İlerleme özeti haftanın kısa hikâyesidir: gidişin, kaç gün kayıt tuttuğun ve küçük zaferlerin. Tek tek günlere değil haftanın yönüne bakar; günlük dalgalanma burada normal görünür.' },
  'ilerleme-kilo': { ad: 'Kilo sekmesi', c: 'Kilo sekmesi tartılarını ve trend çizgisini gösterir. Trend günlük su ve tuz dalgalanmasını yumuşatır, bu yüzden tartıdan farklı olabilir ve asıl yönü o söyler. Beklenen yol çizgisi de planına göre nerede olabileceğini gösterir.',
    ky: 'Kilo sekmesi tartılarını ve trend çizgisini gösterir. Bu dönemde tartıyı yalnız kayıt için tutuyoruz; değişimi doktorunla konuşman en doğrusu.' },
  'ilerleme-beslenme': { ad: 'Beslenme sekmesi', c: 'Beslenme sekmesi son günlerde ne yediğini toplar: kalori, protein, makrolar ve tabağının dengesi. Hangi besin grubunun eksik kaldığını burada görürsün; sonraki öğünü ona göre seçmek kolaylaşır.' },
  'ilerleme-vucut': { ad: 'Vücut sekmesi', c: 'Vücut sekmesi bel, kalça ve diğer ölçülerinin zaman içindeki değişimini gösterir. Tartı yerinde sayarken bel incelebilir; bu sekme o ilerlemeyi görünür kılar.' },
  olcum: { ad: 'Ölçüm', c: 'Ölçüm ekranında mezurayla bel, kalça ve göğüs gibi ölçülerini kaydedersin; nasıl ölçeceğin adım adım anlatılır. Ayda bir, aynı saatte ölçmek yeter; beden önerileri de bu ölçülerden gelir.' },
};
// Çip metinleri (her biri ekranBul ile kendi ekranına gider) ve bir ekrandan sonra önerilen iki ekran
for (const [k, c] of Object.entries({ bugun: 'Bugün ekranı ne işe yarar?', ogunler: 'Öğünler ekranı ne işe yarar?', 'ilerleme-ozet': 'İlerleme özeti ne gösteriyor?', 'ilerleme-kilo': 'Kilo sekmesi ne işe yarar?',
  'ilerleme-beslenme': 'Beslenme sekmesi ne işe yarar?', 'ilerleme-vucut': 'Vücut sekmesi ne işe yarar?', olcum: 'Ölçüm ekranı ne işe yarar?' })) EKRANLAR[k].cip = c;
const EKRAN_SIRA = { bugun: ['ogunler', 'ilerleme-ozet'], ogunler: ['bugun', 'ilerleme-beslenme'], 'ilerleme-ozet': ['ilerleme-kilo', 'ilerleme-beslenme'], 'ilerleme-kilo': ['ilerleme-beslenme', 'ilerleme-vucut'],
  'ilerleme-beslenme': ['ilerleme-vucut', 'ogunler'], 'ilerleme-vucut': ['olcum', 'ilerleme-kilo'], olcum: ['ilerleme-vucut', 'bugun'] };
const EKRAN_SOZ = [
  ['ilerleme-ozet', /(ilerleme|ilerlemem)( ekrani| sayfasi)? ozet|ozet sekmesi|ilerleme ozeti/],
  ['ilerleme-kilo', /kilo sekmesi|ilerleme(deki)? kilo|kilo grafigi( ne| neyi)/],
  ['ilerleme-beslenme', /beslenme sekmesi|ilerleme(deki)? beslenme/],
  ['ilerleme-vucut', /vucut sekmesi|ilerleme(deki)? vucut/],
  ['ilerleme-ozet', /ilerleme (ekrani|sayfasi|sekmesi)|ilerleme ne ise|ilerleme neyi/],
  ['olcum', /olcum (ekrani|sayfasi|sekmesi)|olcu (ekrani|sayfasi)|olcum ne ise/],
  ['ogunler', /ogunler (ekrani|sayfasi|sekmesi)|ogun (ekrani|sayfasi)|ogunler ne ise/],
  ['bugun', /bugun (ekrani|sayfasi|sekmesi)|ana (ekran|sayfa)( ne| neyi)/],
];
const EKRAN_SORU = /( ne$|ne ise yarar|ne ise yariyor|ne gosteriyor|neyi gosteriyor|ne icin|nedir|ne demek|ne var|anlat|tanit|ne yapar|nasil kullanilir|nasil kullanirim)/;
export function ekranBul(n) {
  if (!EKRAN_SORU.test(n)) return null;
  return EKRAN_SOZ.find(([, r]) => r.test(n))?.[0] || null;
}
// Uygulama içi konum (js/mebraEkran.js baglam.ekran olarak verir): rota ve İlerleme sekmesi
export function ekranKimligi(rota, sekme) {
  const r = String(rota || '').replace(/^#?\/?/, '').split('?')[0];
  if (r === 'ilerleme') return `ilerleme-${['ozet', 'kilo', 'beslenme', 'vucut'].includes(sekme) ? sekme : 'ozet'}`;
  if (r === 'vucut' || r === 'olcum') return 'olcum';
  if (r === 'ogunler') return 'ogunler';
  if (r === 'bugun' || r === '') return 'bugun';
  return null;
}
const BU_EKRAN = /^(peki )?(bu|su|bura(si)?|bu sayfa|bu ekran)( ekran| sayfa| sekme)? (ne ise yarar|ne ise yariyor|ne|nedir|ne icin|ne gosteriyor|neyi gosteriyor|nasil kullanilir)( ki)?$|^burasi (ne|nedir|ne ise yarar)$|^bu sayfada ne var$|^bu ekranda ne var$/;
const TANIT = /(uygulamayi|kiloayi|kiloa yi|bu uygulamayi|programi) (tanit|anlat|acikla)|uygulama ne ise yarar|kiloa ne ise yarar|uygulamayi nasil kullanirim|uygulama nasil kullanilir|(bana )?uygulamayi gezdir/;
const TUR_AT = /(bana |bir )?(tur at|tur yap|tur attir|turu baslat|tura basla|tanitim turu|uygulama turu|gezdir beni|beni gezdir|ekranlari gezdir|ekranlari goster)/;
const BANA_GOSTER = /^(bana )?(goster|gosterir misin|goster bakalim|goster lutfen|gosterebilir misin|nerede goster|yerini goster|ekranda goster)$/;
// Ekran kavramları (Diyetisyen penceresinin "Mebran'a sor" soruları: "Beklenen yol ne demek?", "Trend neden tartıdan farklı?")
export const EKRAN_KONULARI = [
  { id: 'beklenen-yol', alan: 'olcu', k: [['beklenen yol', 22], ['beklenen yol ne', 24], ['beklenen cizgi', 20], ['beklenen yol cizgisi', 24], ['beklenen kilo yolu', 22], ['beklenen yolum', 22]],
    c: 'Beklenen yol, planındaki kalori açığına göre kilonun haftalar içinde nereye gidebileceğini gösteren çizgidir. Bir tahmindir, söz değildir: vücut kilo verdikçe biraz daha az enerji harcar, bu yüzden çizgi zamanla yataylaşır. Trendin bu çizginin biraz üstünde ya da altında olması normaldir; uzun süre çok uzak kalırsa hedefini birlikte gözden geçiririz.',
    ky: 'Beklenen yol çizgisi bir plana göre çizilen tahmindir; bu dönemde ona bakmana gerek yok. Tartıdaki değişimi doktorunla konuşman en doğrusu.',
    cip: ['Trend neden tartıdan farklı?', 'Hedefime ne zaman ulaşırım?', 'Plato nasıl kırılır?'], kaynak: 'NIH Body Weight Planner; Hall KD ve ark., Lancet 2011 (dinamik kilo modeli)' },
  { id: 'trend-tarti-farki', alan: 'olcu', k: [['trend neden tartidan farkli', 30], ['trend neden farkli', 26], ['trend ile tarti', 24], ['tarti ile trend', 24], ['trend tartidan farkli', 28], ['trend neden tutmuyor', 24], ['trend neden yuksek', 22], ['trend neden dusuk', 22]],
    c: 'Tartı o sabahki suyu, tuzu ve bağırsaktaki yiyeceği de tartar; bu yüzden günden güne bir iki kilo oynayabilir. Trend ise her günü önceki günlerle harmanlar, ani sıçramaları yumuşatır ve asıl yönü gösterir. Tartı trendden yüksekse çoğu zaman su tutmadır; birkaç gün içinde trend yerine oturur.',
    ky: 'Tartı o sabahki suyu, tuzu ve bağırsaktaki yiyeceği de tartar; bu yüzden günden güne oynayabilir. Trend her günü önceki günlerle harmanlar ve ani sıçramaları yumuşatır. Bu dönemde değişimi doktorunla konuşman en doğrusu.',
    cip: ['Beklenen yol ne demek?', 'Tartı neden oynuyor?', 'Haftalık ortalamam ne?'], kaynak: 'Kiloa trend hesabı (calc.js trend); Hall KD, Int J Obes 2008' },
];
konuEkle(EKRAN_KONULARI);
// Ekranda gösterilebilen kavramlar (bilgi konusu ya da niyet → ekran): cevabın ardından "Bana göster" çipi
export const TUR_KONU = {
  'tabak-dengesi': 'ilerleme-beslenme', 'makro-orani': 'ilerleme-beslenme', makro: 'ilerleme-beslenme', 'tabak-modeli': 'ilerleme-beslenme',
  'beklenen-yol': 'ilerleme-kilo', 'trend-tarti-farki': 'ilerleme-kilo', 'formul-trend': 'ilerleme-kilo', 'haftalik-tarti-trend': 'ilerleme-kilo', haftalikOrt: 'ilerleme-kilo', kiloTrend: 'ilerleme-kilo',
  'gercek-harcama': 'ilerleme-ozet', 'uyku-kilo': 'ilerleme-ozet', olcuGir: 'olcum', 'bel-olcumu': 'olcum',
};
function ekranCevabi(ekran, X, { kayit = false } = {}) {
  const e = EKRANLAR[ekran];
  return C(`${kayit && e.ky ? e.ky : e.c}`, { adimlar: ['Hangi ekranı sorduğunu anladım', `${e.ad} ekranını anlatıyorum`], ciplar: ['Bana göster', ...(EKRAN_SIRA[ekran] || []).map((k) => EKRANLAR[k].cip)], turEkran: ekran, akis: { tip: 'goster', ekran } });
}
function turBaslat(ekran) {
  const e = EKRANLAR[ekran] || EKRANLAR.bugun;
  return C(`Hadi bakalım; ${e.ad} ekranında sana yerleri tek tek göstereceğim. Turu istediğin an kapatabilirsin.`, { adimlar: ['Göstermemi istediğini anladım', `${e.ad} turunu başlattım`], tur: ekran in EKRANLAR ? ekran : 'bugun', tepki: 'mutlu', ciplar: ['Uygulamayı tanıt', 'Bugün ne yapayım?', 'Neler yapabilirsin?'] });
}
const EKRAN_SEC_CIP = ['Bugün ekranı', 'Öğünler ekranı', 'İlerleme ekranı', 'Ölçüm ekranı'];

// ---------- 3. Sohbetle plan: yardımcılar ----------
const GUN_ADLARI = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
// Sevmediği ve kaçındığı yiyecekler: grup ("g:balik") ya da sözcük kökü (js/mebraTarif.js KACIN_GRUP ile aynı biçim)
const KACIN_SOZ = [[/(balik|deniz urun|somon|hamsi)/, 'g:balik'], [/(kirmizi et|^et$|(^| )et( |$)|dana|kuzu|kiyma)/, 'g:kirmiziEt'], [/(tavuk|pilic|hindi)/, 'g:tavuk'], [/(sakatat|ciger|iskembe)/, 'g:sakatat'],
  [/(sut|laktoz|yogurt|peynir)/, 'g:laktoz'], [/(gluten|bugday|colyak|ekmek)/, 'g:gluten'], [/(kuruyemis|findik|ceviz|badem|fistik)/, 'g:kuruyemis'], [/(baklagil|bakliyat|nohut|fasulye|mercimek)/, 'g:baklagil']];
const KACIN_AD = { 'g:balik': 'balık', 'g:kirmiziEt': 'kırmızı et', 'g:tavuk': 'tavuk', 'g:sakatat': 'sakatat', 'g:laktoz': 'süt ürünleri', 'g:gluten': 'glutenli yiyecekler', 'g:kuruyemis': 'kuruyemiş', 'g:baklagil': 'kuru baklagiller' };
const YOK_SOZ = /^(yok|hayir|hicbiri|hic yok|yok hepsini yerim|hepsini yerim|her seyi yerim|fark etmez|farketmez|gec|atla|bilmiyorum|yok yok|yok sayilir|ozel bir sey yok|alerjim yok|yok alerjim)( .*)?$/;
const SEBZE_KOK = ['patlican', 'kabak', 'bamya', 'pirasa', 'ispanak', 'brokoli', 'karnabahar', 'lahana', 'kereviz', 'mantar', 'bezelye', 'enginar', 'biber', 'sogan', 'sarimsak', 'zeytin', 'yumurta', 'domates', 'havuc', 'pancar', 'bulgur', 'pirinc', 'makarna', 'patates'];
export function kacinCoz(n) {
  if (YOK_SOZ.test(n)) return [];
  const l = KACIN_SOZ.filter(([r]) => r.test(n)).map(([, g]) => g);
  for (const k of SEBZE_KOK) if (new RegExp(`(^| )${k}`).test(n)) l.push(k);
  return [...new Set(l)];
}
const kacinYaz = (l) => l.map((x) => KACIN_AD[x] || x).join(', ');
const PAHALI = ['somon', 'biftek', 'antrikot', 'bonfile', 'karides', 'kuzu', 'levrek', 'cupra', 'kalamar', 'pastirma'];
// Hedef: profilden. "Biraz daha az" güvenli alt sınıra kadar (taban E 1500 / K 1200, açık ≤ 1000 kcal ve ≤ TDEE %30); yoğun mod
// açıksa profil hedefi zaten onun sınırındadır, daha aşağı inilmez. Kayıt modunda TDEE (kalori açığı yok).
export function menuHedefi(d, cinsiyet, yon = 0) {
  const taban = cinsiyet === 'k' ? 1200 : 1500;
  const tdee = Math.round(d.pl?.tdee || 2000);
  if (d.kayit) return { hedef: Math.max(MENU_TABAN, tdee), alt: tdee, ust: tdee, sinirda: false };
  const h = Math.round(d.hedef || tdee);
  const guvenliAlt = Math.max(taban, Math.round(tdee - Math.min(1000, tdee * 0.3)));
  const alt = Math.min(h, guvenliAlt);
  const ust = Math.max(h, Math.min(tdee, h + 300));
  const yeni = yon < 0 ? Math.max(alt, h - 150) : yon > 0 ? Math.min(ust, h + 150) : h;
  return { hedef: Math.max(taban, yeni), alt, ust, sinirda: yon < 0 && yeni === h };
}
// 7 günlük menü: her gün yarınMenusu (hedefe ±%10, taban altı yok); önceki günlerin yemekleri bir sonraki güne önce girmez
// (tekrar sınırlı); her gün iki aday kurulur, hedefe yakın ve proteini yüksek olan seçilir.
// Haftalık menü ev yemeğinden kurulur: sokak ve hazır yemek (burger, döner, iskender, kızartma) menüye girmez
const DISARI_YEMEK = /(burger|iskender|doner|durum|ekmek arasi|balik ekmek|kofte ekmek|kokorec|kizartma|sokak|kumpir|pizza|tost|islak|pide|lahmacun|cig kofte|midye|tava\b|patso|kumru|sandvic|wrap)/;
const disariYemekler = () => tarifListesi().map((x) => x.k).filter((k) => DISARI_YEMEK.test(sade(tarifBilgi(k)?.ad || '')));
export function haftalikMenu({ hedef, kacin = [], sure = null, ogun = 3, ara = true, ekonomik = false, rast = Math.random, bas = new Date(), taban = MENU_TABAN } = {}) {
  let tercih = kacinmaEkle(tercihOku(), [...kacin, ...(ekonomik ? PAHALI : [])]);
  tercih = { sev: tercih.sev, sevme: [...new Set([...tercih.sevme, ...disariYemekler()])] };
  if (sure) {
    const uzun = tarifListesi().map((x) => x.k).filter((k) => (tarifBilgi(k)?.sure || 0) > sure);
    const u = new Set(uzun);
    tercih = { sev: tercih.sev.filter((x) => !u.has(x)), sevme: [...new Set([...tercih.sevme, ...uzun])] };
  }
  const gunler = [];
  const sayac = new Map();
  let dun = [];
  for (let i = 0; i < 7; i++) {
    // Dünün yemekleri ve haftada iki kez çıkanlar önce dışarıda; havuz darsa (çok kısıt) tekrar cezayla seçilir
    const cok = [...sayac].filter(([, x]) => x >= 2).map(([k]) => k);
    let en = null;
    for (let d = 0; d < 3; d++) {
      const r = yarininMenusu({ hedef, gosterilen: [...dun, ...cok], tercih, rast });
      if (!r.ogunler.length) continue;
      const p = Math.round(r.ogunler.reduce((t, o) => t + (tarifBilgi(o.k)?.p || 0), 0));
      const tekrar = r.ogunler.reduce((t, o) => t + (dun.includes(o.k) ? 1 : 0) + ((sayac.get(o.k) || 0) >= 2 ? 2 : 0), 0);
      const puan = Math.abs(r.toplam - hedef) - p * 3 + tekrar * 150 + (r.toplam < taban ? 5000 : 0); // taban altı gün seçilmez
      if (!en || puan < en.puan) en = { ...r, p, puan };
    }
    if (!en) break;
    // Ara öğün havuzu küçük olduğu için sırayla döner: en az kullanılan, kalorisi yakın (±%30) ara öğün tarifi
    const sevme = new Set(tercih.sevme);
    const araHavuz = tarifListesi().map((x) => tarifBilgi(x.k)).filter((b) => b && b.ara && b.kcal > 0 && b.kcal <= 350 && !sevme.has(b.k));
    en.ogunler = en.ogunler.map((o) => {
      if (o.ogun !== 'Ara öğün') return o;
      const aday = araHavuz.filter((b) => Math.abs(b.kcal - o.kcal) <= o.kcal * 0.3 && !en.ogunler.some((x) => x.k === b.k && x !== o))
        .sort((a, b) => (sayac.get(a.k) || 0) - (sayac.get(b.k) || 0) || Math.abs(a.kcal - o.kcal) - Math.abs(b.kcal - o.kcal));
      const y = aday[0];
      if (!y || (sayac.get(y.k) || 0) >= (sayac.get(o.k) || 0) || en.toplam + y.kcal - o.kcal < taban) return o;
      en.toplam += y.kcal - o.kcal; en.p += Math.round(y.p - (tarifBilgi(o.k)?.p || 0));
      return { ...o, k: y.k, ad: y.ad, kcal: Math.round(y.kcal) };
    });
    for (const o of en.ogunler) sayac.set(o.k, (sayac.get(o.k) || 0) + 1);
    dun = en.ogunler.map((o) => o.k);
    const z = new Date(bas); z.setDate(z.getDate() + i + 1);
    gunler.push({ gun: GUN_ADLARI[z.getDay()], ogunler: ogunDuzenle(en.ogunler, { ogun, ara }), toplam: en.toplam, p: en.p });
  }
  return gunler;
}
// Öğün sayısı ve ara öğün tercihi: yemekler atılmaz (toplam kalori aynı kalır), yalnız öğünler birleşir
function ogunDuzenle(l, { ogun, ara }) {
  let x = l.map((o) => ({ ...o }));
  if (!ara) {
    for (let i = 0; i < x.length; i++) if (x[i].ogun === 'Ara öğün') { const sonraki = x.slice(i + 1).find((o) => o.ogun !== 'Ara öğün'); x[i].ogun = sonraki?.ogun || 'Akşam'; x[i].yan = true; }
  }
  if (ogun === 2) x = x.map((o) => ({ ...o, ogun: ['Kahvaltı', 'Öğle'].includes(o.ogun) ? 'Birinci öğün' : o.ogun === 'Akşam' ? 'İkinci öğün' : o.ogun }));
  return x;
}
const gunSatiri = (g) => {
  const grup = [];
  for (const o of g.ogunler) { const son = grup.at(-1); if (son && son.ogun === o.ogun) son.ad.push(o.ad); else grup.push({ ogun: o.ogun, ad: [o.ad] }); }
  return `${g.gun}: ${grup.map((x) => `${x.ogun.toLocaleLowerCase('tr')} ${x.ad.map((a) => a.toLocaleLowerCase('tr')).join(' ve ')}`).join(', ')} (${kcal(g.toplam)}, ${sayi(g.p)} g protein).`;
};
const tekrarSayisi = (gunler) => { const m = new Map(); for (const g of gunler) for (const o of g.ogunler) m.set(o.k, (m.get(o.k) || 0) + 1); return Math.max(0, ...m.values()); };

// Görüşme adımları: [anahtar, soru, çipler]
const MENU_ADIMLAR = [
  ['hedef', null, ['Evet, bununla', 'Biraz daha az', 'Biraz daha fazla']],
  ['sevme', 'Sevmediğin ya da yemediğin yiyecekler var mı, örneğin balık, kırmızı et ya da patlıcan?', ['Yok, hepsini yerim', 'Balık sevmem', 'Kırmızı et yemem']],
  ['alerji', 'Alerjin ya da kaçınman gereken bir besin var mı?', ['Alerjim yok', 'Süt ürünleri', 'Gluten', 'Kuruyemiş']],
  ['butce', 'Alışverişte ne kadar harcamak istersin?', ['Ekonomik olsun', 'Orta', 'Fark etmez']],
  ['sure', 'Yemek hazırlamaya günde ne kadar vaktin var?', ['15 dakika', '30 dakika', '1 saat ve üstü']],
  ['ogun', 'Günde kaç ana öğün yemeyi seversin?', ['2 öğün', '3 öğün', 'Fark etmez']],
  ['ara', 'Ara öğün ister misin?', ['Evet, ara öğün olsun', 'Ara öğün istemem', 'Fark etmez']],
];
const ADIM_ADI = MENU_ADIMLAR.map((x) => x[0]);
function menuCevapCoz(adim, n) {
  if (adim === 'hedef') {
    if (/(^| )(az|azalt|azaltalim|eksilt|dusuk|dusur|daha az|biraz az)( |$)/.test(n) && !/(fazla|cok|artir|yuksek)/.test(n)) return -1;
    if (/(fazla|artir|yuksek|daha cok|biraz cok)/.test(n)) return 1;
    if (/(evet|tamam|olur|bununla|uygun|kalsin|ayni|aynen|fark etmez|farketmez|gec|olsun)/.test(n)) return 0;
    return undefined;
  }
  if (adim === 'sevme' || adim === 'alerji') {
    const l = kacinCoz(n);
    if (l.length || YOK_SOZ.test(n) || /(yok|yerim|hayir)/.test(n)) return l;
    return undefined;
  }
  if (adim === 'butce') {
    if (/(ekonomik|ucuz|dar|kisitli|az|hesapli|ogrenci|dusuk)/.test(n)) return 'ekonomik';
    if (/(orta|normal|fark etmez|farketmez|onemli degil|rahat|gec|bol|genis)/.test(n)) return 'orta';
    return undefined;
  }
  if (adim === 'sure') {
    const m = n.match(/(\d+)\s*(dk|dakika|saat|sa)?/);
    if (m) return /saat|sa/.test(m[2] || '') ? Number(m[1]) * 60 : Number(m[1]);
    if (/(yarim saat)/.test(n)) return 30;
    if (/(bir saat|1 saat|saat ve|bol vakit|vaktim var|fark etmez|farketmez|gec|sinir yok|onemli degil)/.test(n)) return null;
    if (/(az|hizli|pratik|cok az|vaktim yok|zamanim yok)/.test(n)) return 20;
    return undefined;
  }
  if (adim === 'ogun') {
    if (/(^| )(2|iki)( |$)/.test(n)) return 2;
    if (/(^| )(3|uc|4|dort)( |$)|fark etmez|farketmez|gec|normal/.test(n)) return 3;
    return undefined;
  }
  if (adim === 'ara') {
    if (/(istemem|istemiyorum|olmasin|hayir|yok|gerek yok)/.test(n)) return false;
    if (/(evet|olsun|isterim|olur|tamam|fark etmez|farketmez|gec)/.test(n)) return true;
    return undefined;
  }
  return undefined;
}

// ---------- 4. Niyet: anla() içinde, kriz ve yeme sinyalinden sonra ----------
// Dönüş: null ya da { niyet, akis: { tip, ... } }. Var olan niyet adları (tarifOner, durgunluk, yarinMenu) korunur ki eski
// derlem ve testler aynı yere gitsin; cevap js/mebra.js'te a.akis varsa buradan kurulur.
const NE_YESEM = /^(peki |simdi |acaba |ya )?(ben )?(ne yesem|ne yiyeyim|ne yiyebilirim|ne yemeliyim|ne yesem ki|bir sey yesem|ne yemek yesem|ne yiyelim|ne yesek)( acaba| ki| abi| simdi| bugun)?$/;
const OGUN_CEVAP = [['kahvalti', /(kahvalti|sabah|sahur)/], ['ogle', /(ogle|oglen|ogleye|oglene)/], ['aksam', /(aksam|iftar)/], ['ara', /(ara|atistir)/]];
const OGUN_SORU = { kahvalti: 'Kahvaltıya ne yesem?', ogle: 'Öğlene ne yesem?', aksam: 'Akşama ne yesem?', ara: 'Ara öğün fikri' };
const KILO_VEREMIYORUM = /^(ben )?(bir turlu |hala |yine |hic )?(kilo veremiyorum|kilo vermiyorum|kilo veremedim|kilom inmiyor|kilom dusmuyor|tarti dusmuyor|tarti inmiyor|zayiflayamiyorum|kilo veremiyom|kilo vermiyom)( artik| ya| hic| bir turlu)?$/;
const MENU_NE = /^(bana )?(bir )?(menu|beslenme plani|yemek plani|diyet listesi)( bir)? (hazirla|kur|olustur|yap|cikar|yaz)( bana| benim icin)?( lutfen)?$/;
const HAFTALIK = /(haftalik|bir haftalik|1 haftalik|7 gunluk|yedi gunluk|haftanin|gelecek haftanin|bu haftanin|haftaya)( bir)? (menu|menusu|yemek plani|beslenme plani|diyet listesi|diyet plani|yemek listesi|ogun plani)/;
const HAFTALIK_GOR = /(haftalik menum|kayitli menum|kaydettigim menu|menumu goster|menum ne|bu haftanin menusu ne|menude ne var)/;
const GUN_PLAN = /(bugunu planla|bugunumu planla|bugun icin plan|bugunun plani|bugunu planlayalim|gunumu planla|bugun icin menu|bugunun menusu|bugun ne yiyecegimi planla|bugun icin bir plan)/;
const SPOR_PLAN = /((spor|antrenman|idman|egzersiz) (gunu|gunume|gunu icin|gunune)|(spor|antrenman|idman)(a)? gore|spor yapacagim gun|antrenman yapacagim gun|spor gunu|maca gidecegim gun)( .*)?(plan|menu|ne yesem|beslen|planla)/;
// Yalnız açık "dengele" isteği: "Akşam dışarıda yiyeceğim" tek başına dışarıda yemek niyetinde (mekân sorulur) kalır
const DISARI_DENGE = /(gunu|gunumu|bugunu) (nasil )?(dengele|dengelerim|dengeleyelim)|disarida (yiyecegim|yiyecegiz|yemek yiyecegim)( icin)? (gunu|gunumu) (planla|dengele)/;
// Kıyafet: "Ne giysem?" (beden sorusu "ne giymeliyim" beden motorunda kalır) nereye diye sorar; ipucu ve beden çipleri
const KIYAFET = /(^| )(ne giysem|ne giyeyim|ne giyinsem|nasil giyinsem|nasil giyineyim|kombin oner|kombin yap|kombin oner misin|ne giysem acaba)( |$)/;
const KIYAFET_YER = [['is', /(^| )(ise|is icin|ofise|toplantiya|is)( |$)/], ['spor', /(spor|salona|kosuya|yuruyuse|antrenmana)/], ['davet', /(davet|dugun|nisan|kina|aksam yemegine|kutlama|parti)/], ['gunluk', /(gunluk|gezmeye|disari|alisverise|okula|gunluk hayat|her gun)/]];
const KIYAFET_CEVAP = {
  is: 'İş için üstte omuz dikişi omzuna oturan, belden hafif rahat bir kalıp hem düzgün durur hem gün boyu sıkmaz. Pantolonda kalçanın rahat olmasına bak; bedenin değişirken kemerle ayarlanabilen modeller işini kolaylaştırır. Bedenini markaya göre bulmamı ister misin?',
  spor: 'Spor için ter tutmayan, nefes alan kumaşlar ve hareketi kısıtlamayan bir kalıp seç. En önemli parça ayakkabıdır; akşamüstü ayağın biraz şişmişken dene. Hangi markada bedenine bakalım?',
  davet: 'Davette en çok üzerinde rahat hissettiğin parça işe yarar; omuzdan ve göğüsten oturan, belden ayarlanabilen modeller bedenin değişse de uzun süre giyilir. Yeni bir şey alacaksan bedenini ölçülerine göre bulayım mı?',
  gunluk: 'Günlük için katmanlı giyinmek sıcakta da soğukta da kolaylık sağlar; aşırı dar yerine bir tık rahat kalıplar daha uzun giyilir. Hava durumunu göremiyorum; pencereden bakıp bir katman eklemek en kolayı. Bedenine bakmamı ister misin?',
};
const ZAMAN_CEVAP = [['sabah', /(sabah|erken)/], ['ogle', /(ogle|oglen|gun ortasi)/], ['aksam', /(aksam|gece|is cikisi)/]];

export function sohbetNiyeti(n, baglam = {}, { kayit = false } = {}) {
  const ak = baglam.akis;
  // Akış devamı: beklenen cevaba uyuyorsa akış sürer; uymuyorsa akış biter ve soru normal yoluna gider
  if (ak) {
    const d = akisDevam(ak, n, { kayit });
    if (d) return d;
  }
  // Günün planından sonra "Başka öneri": aynı tür plan, önerilenler olmadan yeniden kurulur
  if (baglam.niyet === 'gunPlan' && baglam.gunPlan && /^(baska|baska oneri|baska oner|baska bir oneri|baska bir sey oner|baska plan|baska bir plan|begenmedim)$/.test(n)) return { niyet: 'gunPlan', akis: baglam.gunPlan };
  if (/(trend|trent) (neden|niye|nicin) (tartidan|tartiyla|tartiya gore) farkli|tarti(dan|yla)? (ve|ile) trend (farki|neden)|trend tartidan farkli/.test(n)) return { niyet: 'bilgi', bilgi: { id: 'trend-tarti-farki' } };
  if (/beklenen yol/.test(n)) return { niyet: 'bilgi', bilgi: { id: 'beklenen-yol' } };
  // Gündelik "ne yesem" soruları: iş yeri, sıcak ve soğuk hava bilgi konusuna (öğün önerisi değil)
  if (/(is yerinde|isyerinde|ofiste|mesaide|masa basinda) (ne yesem|ne yiyeyim|nasil beslen|ne yemeli)/.test(n)) return { niyet: 'bilgi', bilgi: { id: 'masa-basi' } };
  if (/(hava (cok )?sicak|sicakta|sicak havada|yazin|bu sicakta).*(ne yesem|ne yiyeyim|ne yemeli)/.test(n)) return { niyet: 'bilgi', bilgi: { id: 'sicak-hava-beslenme' } };
  if (/(hava (cok )?soguk|sogukta|soguk havada|kisin|bu sogukta).*(ne yesem|ne yiyeyim|ne yemeli)/.test(n)) return { niyet: 'bilgi', bilgi: { id: 'soguk-hava-beslenme' } };
  const st = sohbetTuru(n);
  if (st) return { niyet: 'sohbetEk', akis: { tip: 'sohbet', tur: st } };
  if (BU_EKRAN.test(n)) return { niyet: 'ekranAnlat', akis: { tip: 'buEkran', ekran: baglam.ekran || null } };
  const ek = ekranBul(n);
  if (ek) return { niyet: 'ekranAnlat', akis: { tip: 'ekran', ekran: ek } };
  if (TANIT.test(n)) return { niyet: 'ekranAnlat', akis: { tip: 'tanit' } };
  if (TUR_AT.test(n)) return { niyet: 'tur', akis: { tip: 'tur', ekran: baglam.ekran || 'bugun' } };
  if (BANA_GOSTER.test(n)) return { niyet: 'tur', akis: { tip: 'tur', ekran: baglam.turEkran || null, sor: !baglam.turEkran } };
  if (KIYAFET.test(n)) {
    const y = KIYAFET_YER.find(([, r]) => r.test(n));
    return { niyet: 'sohbetEk', akis: y ? { tip: 'kiyafet', yer: y[0] } : { tip: 'kiyafetSor' } };
  }
  if (NE_YESEM.test(n) && !OGUN_CEVAP.some(([, r]) => r.test(n))) return { niyet: 'tarifOner', akis: { tip: 'ogunSor' } };
  if (KILO_VEREMIYORUM.test(n) && !kayit) return { niyet: 'durgunluk', akis: { tip: 'plato', adim: 0, c: {} } };
  if (HAFTALIK_GOR.test(n)) return { niyet: 'menuGorusme', akis: { tip: 'menuGoster' } };
  if (HAFTALIK.test(n) && !/(goster|ac|nerede|gorebilir)( |$)/.test(n)) return { niyet: 'menuGorusme', akis: { tip: 'menu', adim: 0, c: {} } };
  if (MENU_NE.test(n)) return { niyet: 'yarinMenu', akis: { tip: 'menuNe' } };
  if (GUN_PLAN.test(n)) return { niyet: 'gunPlan', akis: { tip: 'gunPlan' } };
  if (SPOR_PLAN.test(n)) {
    const z = ZAMAN_CEVAP.find(([, r]) => r.test(n));
    return { niyet: 'gunPlan', akis: z ? { tip: 'spor', zaman: z[0] } : { tip: 'sporSor' } };
  }
  if (DISARI_DENGE.test(n)) {
    const o = /(ogle|oglen)/.test(n) ? 'ogle' : /(aksam)/.test(n) ? 'aksam' : null;
    return { niyet: 'gunPlan', akis: o ? { tip: 'disari', ogun: o } : { tip: 'disariSor' } };
  }
  return null;
}

function akisDevam(ak, n, { kayit }) {
  if (ak.tip === 'tekrar' && /^(bir tane daha|bi tane daha|baska|baska bir soz|baska bir tane|bir daha|devam|daha|bir soz daha|baska soz)$/.test(n)) return { niyet: 'sohbetEk', akis: { tip: 'sohbet', tur: ak.tur } };
  if (ak.tip === 'ogunSor') {
    const o = OGUN_CEVAP.find(([, r]) => r.test(n));
    if (o && n.split(' ').length <= 4) return { yonlendir: OGUN_SORU[o[0]] };
  }
  if (ak.tip === 'menuNe') {
    if (/^(bugun|bugunu|bugun icin|bugunun)( planla| olsun| icin)?$/.test(n)) return { niyet: 'gunPlan', akis: { tip: 'gunPlan' } };
    if (/^(yarin|yarin icin|yarinki|yarinin)( menu| olsun| icin)?$/.test(n)) return { yonlendir: 'Yarın için menü' };
    if (/^(bir )?(hafta|haftalik|bir haftalik|7 gun|yedi gun)( menu| olsun| icin)?$/.test(n)) return { niyet: 'menuGorusme', akis: { tip: 'menu', adim: 0, c: {} } };
  }
  if (ak.tip === 'plato') {
    if (n.split(' ').length > 7 || /(haftalik|menu|plan|kalori|nasil|neden)/.test(n)) return null; // başka bir soru: akış biter
    const c = { ...ak.c };
    if (ak.adim === 0) {
      const m = n.match(/(\d+)/);
      const hafta = /ay|aydan|aylardir/.test(n) ? 5 : m ? Number(m[1]) : /(bir|1) hafta/.test(n) ? 1 : /(iki|2)/.test(n) ? 2 : /(uc|3|dort|4)/.test(n) ? 3 : null;
      if (hafta == null) return null;
      c.hafta = hafta;
    } else if (ak.adim === 1) {
      if (/(her gun|hergun|gunluk|her sabah)/.test(n)) c.tarti = 'gunluk';
      else if (/(birkac|iki uc|2 3|haftada (2|3|iki|uc))/.test(n)) c.tarti = 'birkac';
      else if (/(haftada bir|haftada 1|nadiren|ayda|pek|hic|bazen|daha az)/.test(n)) c.tarti = 'seyrek';
      else return null;
    } else if (ak.adim === 2) {
      if (/(her ogun|hepsini|her seyi|duzenli|eksiksiz|her gun)/.test(n) && !/(degil|bazen)/.test(n)) c.kayit = 'tam';
      else if (/(cogu|genelde|cogunlukla|cogu zaman)/.test(n)) c.kayit = 'cogu';
      else if (/(ara sira|bazen|nadiren|pek|hic|yazmiyorum|unutuyorum)/.test(n)) c.kayit = 'seyrek';
      else return null;
    }
    return { niyet: 'durgunluk', akis: { tip: 'plato', adim: ak.adim + 1, c } };
  }
  if (ak.tip === 'menu') {
    const adim = ADIM_ADI[ak.adim];
    const v = menuCevapCoz(adim, n);
    if (v === undefined) return null;
    const c = { ...ak.c };
    if (adim === 'sevme' || adim === 'alerji') c[adim] = v; else c[adim] = v;
    return { niyet: 'menuGorusme', akis: { tip: 'menu', adim: ak.adim + 1, c } };
  }
  if (ak.tip === 'menuHazir') {
    if (/^(menuyu |menumu |bunu |planima |planim(a)? )?(kaydet|kaydeder misin|planima kaydet|planima ekle|kaydet lutfen|sakla)$/.test(n)) return { niyet: 'menuGorusme', akis: { ...ak, tip: 'menuOnay' } };
    if (/^(baska|baska bir|yeni|baska bir menu|baska menu|yeniden|tekrar)( menu)?( kur| hazirla| olustur| yap)?$/.test(n)) return { niyet: 'menuGorusme', akis: { tip: 'menu', adim: ADIM_ADI.length, c: ak.c, yeniden: true } };
  }
  if (ak.tip === 'menuOnay') {
    if (/^(evet|evet kaydet|kaydet|tamam|olur|onayliyorum|onayla)( lutfen)?$/.test(n)) return { niyet: 'menuGorusme', akis: { ...ak, tip: 'menuKaydet' } };
    if (/^(hayir|vazgec|vazgectim|iptal|kaydetme|gerek yok|simdilik hayir)$/.test(n)) return { niyet: 'menuGorusme', akis: { ...ak, tip: 'menuVazgec' } };
  }
  if (ak.tip === 'buEkran' || ak.tip === 'ekranSor') {
    const e = (n.match(/^(bugun|ogunler|ogun|ilerleme|olcum|olcu)( ekrani| sayfasi)?$/) || [])[1];
    if (e) return { niyet: 'ekranAnlat', akis: { tip: 'ekran', ekran: { bugun: 'bugun', ogunler: 'ogunler', ogun: 'ogunler', ilerleme: 'ilerleme-ozet', olcum: 'olcum', olcu: 'olcum' }[e] } };
  }
  if (ak.tip === 'goster' && BANA_GOSTER.test(n)) return { niyet: 'tur', akis: { tip: 'tur', ekran: ak.ekran } };
  if (ak.tip === 'kiyafetSor' && n.split(' ').length <= 4) {
    const y = KIYAFET_YER.find(([, r]) => r.test(n));
    if (y) return { niyet: 'sohbetEk', akis: { tip: 'kiyafet', yer: y[0] } };
  }
  if (ak.tip === 'sporSor') {
    const z = ZAMAN_CEVAP.find(([, r]) => r.test(n));
    if (z && n.split(' ').length <= 4) return { niyet: 'gunPlan', akis: { tip: 'spor', zaman: z[0] } };
  }
  if (ak.tip === 'disariSor') {
    if (/(ogle|oglen)/.test(n) && n.split(' ').length <= 4) return { niyet: 'gunPlan', akis: { tip: 'disari', ogun: 'ogle' } };
    if (/(aksam)/.test(n) && n.split(' ').length <= 4) return { niyet: 'gunPlan', akis: { tip: 'disari', ogun: 'aksam' } };
  }
  return null;
}

// ---------- 5. Cevaplar ----------
// X: js/mebra.js secici (sec, gun(fark), saat, b: baglam); s: durum
export function akisCevabi(s, a, X) {
  const ak = a.akis;
  const kayit = !!X.gun(0).kayit;
  if (ak.tip === 'sohbet') return sohbetCevabi(ak.tur, X);
  if (ak.tip === 'kiyafetSor') return C('Nereye giyineceksin? Ona göre söyleyeyim.', { adimlar: ['Ne giyeceğini sorduğunu anladım', 'Önce nereye gideceğini soruyorum'], ciplar: ['İşe', 'Spora', 'Davete', 'Günlük'], akis: { tip: 'kiyafetSor' } });
  if (ak.tip === 'kiyafet') return C(KIYAFET_CEVAP[ak.yer], { adimlar: ['Nereye giyineceğini aldım', 'Kalıp ve rahatlık ipucu seçtim'], ciplar: ['Bedenim ne?', 'Hangi beden alayım?', 'Ne zaman küçülürüm?'] });
  if (ak.tip === 'ekran') return ekranCevabi(ak.ekran, X, { kayit });
  if (ak.tip === 'buEkran') {
    if (ak.ekran && EKRANLAR[ak.ekran]) return ekranCevabi(ak.ekran, X, { kayit });
    return C('Hangi ekranı merak ediyorsun? Dört ana ekran var: Bugün, Öğünler, İlerleme ve Ölçüm.', { adimlar: ['Hangi ekranda olduğunu bilemedim', 'Seçmeni istiyorum'], ciplar: EKRAN_SEC_CIP, akis: { tip: 'ekranSor' } });
  }
  if (ak.tip === 'tanit') {
    return C('Kiloa dört ana ekrandan oluşur: Bugün günün özeti, Öğünler yediklerin, İlerleme haftanın gidişi, Ölçüm de mezura ölçülerin. Ben de her ekranda soru sorabileceğin koçunum. İstersen sana kısa bir tur attırayım mı?',
      { adimlar: ['Uygulamayı tanıtmamı istediğini anladım', 'Dört ekranı özetledim'], ciplar: ['Bana göster', 'Bugün ekranı ne işe yarar?', 'Öğünler ekranı ne işe yarar?'], turEkran: 'bugun', akis: { tip: 'goster', ekran: 'bugun' } });
  }
  if (ak.tip === 'tur') {
    if (ak.sor || !ak.ekran) return C('Neresini göstereyim? Bir ekran seç, orada yerleri tek tek göstereyim.', { adimlar: ['Göstermemi istediğini anladım', 'Hangi ekran olduğunu soruyorum'], ciplar: EKRAN_SEC_CIP, akis: { tip: 'ekranSor' } });
    return turBaslat(ak.ekran);
  }
  if (ak.tip === 'ogunSor') {
    return C('Hangi öğün için? Kahvaltı, öğle, akşam ya da ara öğün.', { adimlar: ['Ne yemek istediğini sordun', 'Önce hangi öğün olduğunu soruyorum'], ciplar: ['Kahvaltı', 'Öğle', 'Akşam', 'Ara öğün'], akis: { tip: 'ogunSor' } });
  }
  if (ak.tip === 'menuNe') {
    return C('Ne kadarlık bir menü istersin? Bugünü planlayabilirim, yarın için bir menü kurabilirim ya da bir haftalık menü hazırlayabiliriz.', { adimlar: ['Menü istediğini anladım', 'Kaç günlük olduğunu soruyorum'], ciplar: ['Bugünü planla', 'Yarın için menü', 'Bir haftalık menü'], akis: { tip: 'menuNe' } });
  }
  if (ak.tip === 'plato') return platoCevabi(s, ak, X);
  if (['menu', 'menuGoster', 'menuOnay', 'menuKaydet', 'menuVazgec'].includes(ak.tip)) return menuCevabi(s, ak, X);
  if (['gunPlan', 'spor', 'sporSor', 'disari', 'disariSor'].includes(ak.tip)) return gunPlanCevabi(s, ak, X);
  return C('Buradayım. Ne yapmak istersin?', { ciplar: ['Bugün ne yapayım?', 'Ne yesem?', 'Neler yapabilirsin?'] });
}

const PLATO_SORU = [
  ['Anlıyorum, bu can sıkıcı olabilir; birlikte nedenine bakalım. Kaç haftadır tartı yerinde sayıyor?', ['1-2 hafta', '3-4 hafta', 'Bir aydan fazla']],
  ['Ne sıklıkla tartılıyorsun?', ['Her gün', 'Haftada birkaç kez', 'Haftada bir ya da daha az']],
  ['Yediklerini ne kadar düzenli yazıyorsun?', ['Her öğünü yazıyorum', 'Çoğu zaman', 'Ara sıra']],
];
function platoCevabi(s, ak, X) {
  if (ak.adim < PLATO_SORU.length) {
    const [m, ciplar] = PLATO_SORU[ak.adim];
    return C(m, { adimlar: ['Kilo vermekte zorlandığını anladım', `Soru ${ak.adim + 1} / ${PLATO_SORU.length}: tahmin etmek yerine soruyorum`], ciplar, akis: ak, tepki: 'yumusak' });
  }
  const c = ak.c;
  const p = [];
  if (c.hafta <= 2) p.push('İki haftadan kısa duraklamalar çoğunlukla su ve tuz dalgalanmasıdır; yağ kaybı sürerken tartı bir süre yerinde sayabilir.');
  else p.push(`${c.hafta >= 5 ? 'Bir aydan uzun' : 'Üç dört haftalık'} bir duraklama gerçek bir plato olabilir; kilo verdikçe vücudun daha az enerji harcar ve eski hedef artık açık yaratmayabilir.`);
  if (c.tarti === 'seyrek') p.push('Seyrek tartıda tek bir ölçüm yanıltabilir; haftada en az üç sabah, aynı koşulda tartılıp haftalık ortalamaya bakmak daha doğru gösterir.');
  else if (c.tarti === 'gunluk') p.push('Her gün tartılman iyi; tek güne değil haftalık ortalamaya bak, o daha az oynar.');
  if (c.kayit === 'seyrek') p.push('Yazılmayan atıştırmalar, içecekler ve yemeğe eklenen yağ en sık gözden kaçanlardır; bir hafta her şeyi tartarak yazmak çoğu zaman cevabı verir.');
  else if (c.kayit === 'cogu') p.push('Kaçan birkaç kayıt bile toplamı değiştirir; özellikle hafta sonlarını ve içecekleri yazmaya dikkat et.');
  else p.push('Düzenli yazıyorsan sıradaki adım porsiyonları tartarak kontrol etmek ve günde birkaç bin adım eklemek olabilir.');
  p.push('Kaloriyi tabanın altına indirmiyoruz; önce kayıt ve hareketle başlamak en güvenlisi.');
  return C(p.join(' '), { adimlar: ['Üç cevabını birlikte değerlendirdim', 'Duraklamanın olası nedenlerini sıraladım', 'Sana uyan iki üç adımı seçtim'], ciplar: ['Haftalık ortalamam ne?', 'Plato nasıl kırılır?', 'Kalori açığı ne?'], akis: null });
}

function hedefMetni(d, mh) {
  return d.kayit ? `Bu dönemde menüyü kalori açığı olmadan, günlük ihtiyacın olan yaklaşık ${kcal(mh.hedef)} üzerinden kuruyorum.` : `Profiline göre günlük hedefin yaklaşık ${kcal(mh.hedef)}.`;
}
function menuCevabi(s, ak, X) {
  const d = X.gun(1);
  const cins = s.profil?.cinsiyet;
  if (ak.tip === 'menuGoster') {
    const m = s.mebra?.haftalikMenu;
    if (!m?.gunler?.length) return C('Kayıtlı bir haftalık menün yok. İstersen birkaç soruyla birlikte kuralım mı?', { ciplar: ['Bir haftalık menü', 'Yarın için menü', 'Bugünü planla'], adimlar: ['Kayıtlı menüye baktım'] });
    return C(`Kayıtlı haftalık menün: ${m.gunler.map(gunSatiri).join(' ')}`, { ciplar: ['Alışveriş listesi', 'Bir haftalık menü', 'Kaç kalorim kaldı?'], menuK: m.gunler.flatMap((g) => g.ogunler.map((o) => o.k)), adimlar: ['Kayıtlı menünü açtım'] });
  }
  if (ak.tip === 'menuKaydet') {
    return C('Kaydettim. "Haftalık menüm" dediğinde gösteririm; malzemeleri istersen alışveriş listesine çeviririm.', { kayit: { tip: 'haftalikMenu', menu: { t: X.simdi ? X.simdi.getTime() : Date.now(), hedef: ak.hedef, gunler: ak.gunler } }, ciplar: ['Alışveriş listesi', 'Haftalık menüm', 'Bugünü planla'], menuK: ak.gunler.flatMap((g) => g.ogunler.map((o) => o.k)), adimlar: ['Onayını aldım', 'Menüyü telefonuna kaydettim'], tepki: 'mutlu' });
  }
  if (ak.tip === 'menuVazgec') return C('Tamam, kaydetmedim. Menü burada duruyor; istersen alışveriş listesine çevirebilirim.', { ciplar: ['Alışveriş listesi', 'Başka bir menü kur', 'Bugünü planla'], menuK: ak.gunler.flatMap((g) => g.ogunler.map((o) => o.k)), akis: { ...ak, tip: 'menuHazir' } });
  if (ak.tip === 'menuOnay') return C('Bu 7 günlük menüyü telefonuna kaydediyorum; daha önce kaydettiğin bir menü varsa onun yerine geçer. Onaylıyor musun?', { ciplar: ['Evet, kaydet', 'Vazgeç', 'Alışveriş listesi'], akis: ak, adimlar: ['Kaydetmeden önce onayını soruyorum'] });
  // Görüşme adımları
  const adim = ak.adim;
  if (adim === 0) {
    const mh = menuHedefi(d, cins, 0);
    const soru = d.kayit ? 'Bu dönemde kalori açığı yapmıyoruz; menüyü günlük ihtiyacın üzerinden kuracağım. Devam edelim mi?' : `${hedefMetni(d, mh)} Bu hedefle mi kuralım?`;
    return C(`Bir haftalık menüyü birlikte kuralım; yedi kısa soru soracağım, istediğin soruyu "geç" diyerek atlayabilirsin. ${soru}`, { adimlar: ['Haftalık menü istediğini anladım', 'Profilindeki hedefe baktım', 'Soru 1 / 7'], ciplar: d.kayit ? ['Evet, bununla'] : MENU_ADIMLAR[0][2], akis: ak });
  }
  if (adim < MENU_ADIMLAR.length) {
    const [anahtar, soru, ciplar] = MENU_ADIMLAR[adim];
    let on = '';
    if (adim === 1) {
      const mh = menuHedefi(d, cins, ak.c.hedef || 0);
      on = ak.c.hedef < 0 ? (mh.sinirda ? `Hedefin zaten güvenli alt sınırda (${kcal(mh.hedef)}); daha aşağı inmiyoruz. ` : `Tamam, ${kcal(mh.hedef)} üzerinden kuruyorum; bu güvenli sınırın içinde. `) : ak.c.hedef > 0 ? `Tamam, ${kcal(mh.hedef)} üzerinden kuruyorum. ` : 'Tamam. ';
    } else if (anahtar === 'alerji' && ak.c.sevme?.length) on = `${buyukBas(kacinYaz(ak.c.sevme))} menüye girmeyecek. `;
    return C(`${on}${soru}`, { adimlar: [`Soru ${adim + 1} / ${MENU_ADIMLAR.length}`], ciplar, akis: ak });
  }
  // Menü
  const mh = menuHedefi(d, cins, ak.c.hedef || 0);
  const kacin = [...(ak.c.sevme || []), ...(ak.c.alerji || [])];
  const gunler = haftalikMenu({ hedef: mh.hedef, kacin, sure: ak.c.sure ?? null, ogun: ak.c.ogun || 3, ara: ak.c.ara !== false, ekonomik: ak.c.butce === 'ekonomik', bas: X.simdi || new Date(), taban: cins === 'k' ? 1200 : 1500 });
  if (!gunler.length) return C('Bu seçimlerle yeterli tarif bulamadım. Bir kısıtı gevşetip yeniden deneyelim mi?', { ciplar: ['Bir haftalık menü', 'Yarın için menü', 'Ne pişireyim?'], akis: null });
  const ortK = Math.round(gunler.reduce((t, g) => t + g.toplam, 0) / gunler.length);
  const ortP = Math.round(gunler.reduce((t, g) => t + g.p, 0) / gunler.length);
  const notlar = [];
  if (kacin.length) notlar.push(`${buyukBas(kacinYaz(kacin))} yok.`);
  if (ak.c.butce === 'ekonomik') notlar.push('Ekonomik olsun dediğin için somon ve biftek gibi pahalı malzemeleri çıkardım.');
  if (ak.c.sure) notlar.push(`Tariflerin hazırlığı ${sayi(ak.c.sure)} dakikayı geçmiyor.`);
  const tekrar = tekrarSayisi(gunler);
  if (tekrar > 2) notlar.push('Seçimlerin daraldığı için bazı yemekler hafta içinde tekrar ediyor; bir kısıtı gevşetirsen daha çeşitli olur.');
  const m = `${ak.yeniden ? 'Yeni bir menü kurdum. ' : ''}İşte 7 günlük menün; günlük ortalama ${kcal(ortK)} ve ${sayi(ortP)} g protein${tekrar <= 2 ? ', aynı yemek haftada en çok iki kez' : ''}. ${notlar.join(' ')} ${gunler.map(gunSatiri).join(' ')} Bu menüyü kaydedeyim mi, yoksa malzemeleri alışveriş listesine mi çevireyim?`.replace(/\s+/g, ' ');
  const kler = gunler.flatMap((g) => g.ogunler.map((o) => o.k));
  return C(m, {
    adimlar: ['Cevaplarını topladım', `Hedefi ${kcal(mh.hedef)} aldım${d.kayit ? ' (kalori açığı yok)' : ''}`, 'Kaçındıklarını ve süreyi tariflerden ayıkladım', 'Her gün için iki menü kurup proteini yüksek olanı seçtim', 'Aynı yemeği art arda günlere koymadım'],
    ciplar: ['Menüyü kaydet', 'Alışveriş listesi', 'Başka bir menü kur'], menuK: kler, gosterilen: kler,
    akis: { tip: 'menuHazir', c: ak.c, hedef: mh.hedef, gunler: gunler.map((g) => ({ gun: g.gun, toplam: g.toplam, p: g.p, ogunler: g.ogunler.map((o) => ({ ogun: o.ogun, k: o.k, ad: o.ad, kcal: o.kcal })) })) },
    neden: { tur: 'menu', hedef: mh.hedef, toplam: ortK, kayit: d.kayit, taban: MENU_TABAN, ogunler: gunler[0].ogunler.map((o) => ({ ogun: o.ogun, ad: o.ad, kcal: o.kcal })) },
  });
}
const buyukBas = (x) => (x ? x.charAt(0).toLocaleUpperCase('tr') + x.slice(1) : x);

// Bugünü planla, spor günü, dışarıda yemek: kalan kalori öğünlere paylaştırılır; toplam hedefi geçmez, taban altına inmez
const OGUN_PAY = { kahvalti: 0.25, ogle: 0.35, aksam: 0.3, ara: 0.1 };
const OGUN_ADI = { kahvalti: 'kahvaltı', ogle: 'öğle', aksam: 'akşam', ara: 'ara öğün' };
// Öğünün payına en yakın (en çok %15 üstü), proteini yüksek tarif
function oneri(ogun, tavan, haric = []) {
  const r = oneriSec({ kalan: Math.round(tavan * 1.15), ogun, gosterilen: haric, adet: 8 });
  const puan = (b) => Math.abs(b.kcal - tavan) / Math.max(1, tavan) - 2 * (b.p / Math.max(1, b.kcal));
  return r.kler.map(tarifBilgi).filter((x) => x && x.kcal <= tavan * 1.15 && !haric.includes(x.k) && !DISARI_YEMEK.test(sade(x.ad))).sort((x, y) => puan(x) - puan(y))[0] || null;
}
function gunPlanCevabi(s, ak, X) {
  const d = X.gun(0);
  if (ak.tip === 'sporSor') return C('Antrenmanın günün hangi saatinde? Ona göre öncesini ve sonrasını planlayalım.', { adimlar: ['Spor gününe göre plan istediğini anladım', 'Antrenman saatini soruyorum'], ciplar: ['Sabah', 'Öğlen', 'Akşam'], akis: { tip: 'sporSor' } });
  if (ak.tip === 'disariSor') return C('Hangi öğünü dışarıda yiyeceksin? Ona göre diğer öğünleri hafifletip dengeleyelim.', { adimlar: ['Dışarıda yiyeceğini anladım', 'Hangi öğün olduğunu soruyorum'], ciplar: ['Öğle', 'Akşam', 'Dışarıda ne yesem?'], akis: { tip: 'disariSor' } });
  const hedef = d.kayit ? Math.round(d.pl?.tdee || 2000) : d.hedef;
  const yazilan = new Set(d.ogunler.filter((o) => o.n).map((o) => o.id));
  const yenen = d.t.k || 0;
  let kalan = Math.max(0, hedef - yenen);
  const bos = ['kahvalti', 'ogle', 'aksam', 'ara'].filter((o) => !yazilan.has(o));
  const satir = [];
  const onceki = ak.haric || []; // "Başka öneri": daha önce önerilenler
  const haric = [];
  let disariPay = 0;
  if (ak.tip === 'disari') {
    disariPay = Math.round(hedef * 0.4);
    satir.push(d.kayit ? `${buyukBas(OGUN_ADI[ak.ogun])} dışarıda; bir ana yemek, yanında salata ya da ayran iyi bir seçim.` : `${buyukBas(OGUN_ADI[ak.ogun])} için yaklaşık ${kcal(disariPay)} ayırdım; dışarıda bir ana yemek, yanında salata ya da ayran bu paya rahat sığar.`);
  }
  const plan = bos.filter((o) => !(ak.tip === 'disari' && o === ak.ogun));
  // Hiç öğün yazılmamışsa (dışarıda yemek yoksa) bütün gün yarının menüsü gibi kurulur: hedefe ±%10, taban altı yok
  const tamGun = !yazilan.size && ak.tip !== 'disari' ? yarininMenusu({ hedef, gosterilen: onceki, tercih: (() => { const t = tercihOku(); return { sev: t.sev, sevme: [...new Set([...t.sevme, ...disariYemekler()])] }; })() }) : null;
  const payTop = plan.reduce((t, o) => t + OGUN_PAY[o], 0) || 1;
  const dagit = Math.max(0, kalan - disariPay);
  let top = 0;
  if (tamGun?.ogunler.length) {
    const g = [];
    for (const o of tamGun.ogunler) { const son = g.at(-1); if (son && son.ogun === o.ogun) son.l.push(o); else g.push({ ogun: o.ogun, l: [o] }); }
    for (const x of g) satir.push(`${x.ogun}: ${x.l.map((o) => o.ad.toLocaleLowerCase('tr')).join(' ve ')}${d.kayit ? '' : ` (${kcal(x.l.reduce((t, o) => t + o.kcal, 0))})`}.`);
    for (const o of tamGun.ogunler) haric.push(o.k);
    top = tamGun.toplam;
  }
  for (const o of tamGun?.ogunler.length ? [] : plan) {
    const tavan = Math.round(dagit * OGUN_PAY[o] / payTop);
    if (tavan < 80) continue;
    const b = oneri(o, tavan, [...onceki, ...haric]);
    if (!b) continue;
    haric.push(b.k); top += b.kcal;
    satir.push(`${buyukBas(OGUN_ADI[o])}: ${b.ad.toLocaleLowerCase('tr')}${d.kayit ? '' : ` (${kcal(b.kcal)})`}.`);
  }
  let bas;
  if (ak.tip === 'spor') {
    const ipucu = { sabah: 'Sabah antrenmanından bir saat kadar önce hafif bir şey (muz ya da yoğurt), sonrasında proteinli bir kahvaltı iyi gelir.', ogle: 'Öğlen antrenmanı için kahvaltın doyurucu olsun; antrenmandan sonraki öğle yemeğinde protein ve karbonhidrat birlikte olsun.', aksam: 'Akşam antrenmanından önce ikindi saatlerinde küçük bir ara öğün, sonrasında proteinli bir akşam yemeği iyi gelir.' }[ak.zaman];
    bas = `${ipucu} Spor günü de hedefin aynı kalıyor; harcadığını yemekle telafi etmek zorunda değilsin.`;
  } else if (ak.tip === 'disari') bas = 'Günü dengeleyelim:';
  else bas = d.kayit ? 'Bugün için öneri menün:' : `Bugün ${yenen ? `${kcal(yenen)} yedin, ` : ''}kalan ${kcal(kalan)}. Bunu öğünlere şöyle paylaştırdım:`;
  if (!satir.length || (!plan.length && ak.tip !== 'disari')) {
    if (ak.tip === 'spor') return C(`${bas} Bugünün öğünleri büyük ölçüde yazılmış; antrenman yarınsa yarın için menü kurabilirim.`, { ciplar: ['Yarın için menü', 'Antrenman sonrası ne yemeli?', 'Kaç kalorim kaldı?'], adimlar: ['Antrenman saatine göre ipucu seçtim', 'Bugünün kayıtlarına baktım'] });
    return C(`${yazilan.size >= 3 ? 'Bugünün öğünleri büyük ölçüde yazılmış; ' : ''}${d.kayit ? 'Bugün için ek bir plan gerekmiyor gibi görünüyor.' : `kalan ${kcal(kalan)}. Akşama hafif ve proteinli bir şey yeterli olur.`} İstersen yarını planlayalım.`, { ciplar: ['Yarın için menü', 'Ara öğün fikri', 'Kaç kalorim kaldı?'], adimlar: ['Bugünün kayıtlarına baktım'] });
  }
  const kler = haric;
  // Toplam hedefin belirgin altındaysa tamamlama notu (plan tabanın altına inmesin)
  const eksik = Math.round(hedef - yenen - disariPay - top);
  if (!d.kayit && eksik > Math.max(150, hedef * 0.12)) satir.push(`Toplam hedefinin yaklaşık ${kcal(eksik)} altında kalıyor; aradaki farkı bir ara öğün ya da öğünlere ek bir porsiyonla tamamla.`);
  return C(`${bas} ${satir.join(' ')} Planı beğendin mi, yoksa bir öğünü değiştirelim mi?`.replace(/\s+/g, ' '), {
    adimlar: ['Bugün yazdıklarına baktım', d.kayit ? 'Kalori açığı olmadan dağıttım' : `Kalan kaloriyi (${kcal(kalan)}) öğün paylarına böldüm`, 'Her öğüne proteini yüksek bir tarif seçtim'],
    ciplar: ['Alışveriş listesi', 'Başka öneri', 'Kaç kalorim kaldı?'], menuK: kler, gosterilen: kler, tarif: kler[0] || null,
    gunPlan: { tip: ak.tip, ...(ak.zaman ? { zaman: ak.zaman } : {}), ...(ak.ogun ? { ogun: ak.ogun } : {}), haric: [...onceki, ...kler].slice(-24) },
  });
}

// ---------- 6. Kayıt: kaydedilen haftalık menü (küçük JSON, localStorage) ----------
export function sohbetKayit(s, k) {
  if (k?.tip !== 'haftalikMenu') return false;
  s.mebra = { ...(s.mebra || {}), haftalikMenu: k.menu };
  return true;
}

export const SOHBET_ALAN = { sohbetEk: 'sohbet', ekranAnlat: 'rehber', tur: 'rehber', menuGorusme: 'yemek', gunPlan: 'yemek' };
export const SOHBET_ORNEK = { sohbetEk: 'Günün sözü', ekranAnlat: 'Uygulamayı tanıt', tur: 'Bana tur at', menuGorusme: 'Bir haftalık menü hazırla', gunPlan: 'Bugünü planla' };
