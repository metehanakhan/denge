// Mebra kişiliği (118/anlama; docs/tasarim/MEBRA.md §11): yeni gündelik niyetler, anlaşılmayanlar listesi ("Mebra'ya
// öğret") ve cevap uzunluğu tercihi. Saf: s okunur, yazma yalnız kayıt nesnesiyle (mebra.kayitUygula). Kriz önce gelir
// (mebra.anla); buradaki hiçbir niyet krizin önüne geçmez. Ton: diyetisyenle konuşuyormuş gibi; dinler, yansıtır,
// yargılamaz, öneriyi gerekçesiyle verir ve uygun yerde tek bir soruyla biter.
import { ASISTAN_ADI } from './asistanAd.js';
import * as B from './bedenSohbet.js';
import { anahtar, ramazanMi } from './store.js';
import { seriDurumu } from './calc.js';
import { tarifEsle } from './mebraTarif.js';

const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], adimlar: [], tepki: null, ...ek });
export const ANLASILMAYAN_SINIR = 30;
const seriGun = (s, a) => { try { return seriDurumu(a, s).gun || 0; } catch { return 0; } };

// ---------- Anahtar kelimeler (mebra.js KELIMELER'e eklenir) ----------
export const KELIMELER = {
  uyuyamiyorum: [['uyuyamiyorum', 10], ['uyuyamiyom', 10], ['uykum kacti', 10], ['uyku tutmuyor', 10], ['uykum tutmuyor', 10], ['uyku gelmiyor', 10], ['uykum gelmiyor', 10], ['uykusuzluk', 9], ['uykuya dalamiyorum', 11], ['uyku problemi', 9], ['uyku sorunu', 9], ['gece uyanip duruyorum', 10], ['uyuyamiyorum ya', 10]],
  canimSikkin: [['canim sikkin', 10], ['canim cok sikkin', 11], ['keyfim kacti', 10], ['icim daraldi', 10], ['icim sikiliyor', 10], ['tadim yok', 8], ['sinirliyim', 8], ['gerginim', 8], ['canim sikildi bugun', 9], ['her sey ust uste geldi', 9], ['cok bunaldim', 9], ['kafam bozuk', 9], ['modum dusuk', 9]],
  kacYasinda: [['kac yasindasin', 11], ['yasin kac', 11], ['kac yasinda', 9], ['ne zaman dogdun', 10], ['dogum gunun', 10], ['yasini soyle', 10], ['kac yasina girdin', 11], ['ne zamandir varsin', 9]],
  sevdigiYemek: [['en sevdigin yemek', 12], ['sevdigin yemek', 11], ['ne yemeyi seversin', 12], ['yemeyi seversin', 11], ['hangi yemegi seversin', 12], ['sen ne yersin', 10], ['sen yemek yer misin', 11], ['favori yemegin', 12], ['en sevdigin tarif', 12], ['yemek sever misin', 10]],
  fikra: [['fikra', 10], ['fikra anlat', 12], ['temel fikrasi', 12], ['bir fikra', 11], ['fikra bilir misin', 12], ['nasreddin hoca', 10], ['fikralar', 10]],
  bilmece: [['bilmece', 10], ['bilmece sor', 12], ['bilmeceler', 10], ['bilmece bilir misin', 12], ['bilmece sorsana', 12], ['bir bilmece', 11]],
  gulme: [['hahaha', 9], ['kahkaha', 9], ['cok komik', 8], ['komiksin', 9], ['guldum', 8], ['guldurdun', 9], ['gulmekten', 9], ['cok guldum', 9], ['komikmis', 8]],
  ozur: [['pardon', 8], ['ozur dilerim', 10], ['kusura bakma', 10], ['yanlis yazdim', 9], ['affedersin', 9], ['ozur', 7], ['yanlislikla', 8], ['kusura bakmayin', 10], ['sorry', 8]],
  nefes: [['nefes egzersizi', 11], ['nefes alalim', 10], ['nefes calismasi', 11], ['rahatlama egzersizi', 10], ['sakinlesmek istiyorum', 9]],
  ogret: [['anlamadigin cumleler', 11], ['anlamadiklarin', 10], ['anlamadiklarini', 10], ['neleri anlamadin', 11], ['sana ogreteyim', 11], ['sana ogretmek istiyorum', 11], ['anlamadigin seyler', 11], ['anlamadigin sorular', 11], ['anlamadigin mesajlar', 11]],
  ogretSil: [['anlamadiklarini sil', 25], ['anlamadiklarini temizle', 25], ['anlamadigin listeyi sil', 25], ['anlamadiklarini unut', 25], ['ogretme listesini sil', 25]],
  uzunluk: [['kisa anlat', 12], ['daha kisa', 11], ['kisa yaz', 11], ['kisa kes', 11], ['kisaca anlat', 11], ['kisa cevap', 11], ['uzatma', 9], ['daha detayli', 12], ['detayli anlat', 12], ['detayli yaz', 11], ['uzun uzun anlat', 12], ['uzun anlat', 11], ['ayrintili anlat', 12], ['daha uzun', 10], ['uzun cevap', 11]],
};
const SOHBET = ['uzunluk', 'uyuyamiyorum', 'canimSikkin', 'kacYasinda', 'sevdigiYemek', 'fikra', 'bilmece', 'bilmeceCevap', 'gulme', 'ozur', 'nefes', 'ogret', 'ogretSil'];
export const ALAN = Object.fromEntries(SOHBET.map((k) => [k, 'sohbet']));
export const ORNEK = {
  ogret: `${B.adEki('yonelme')} öğret`, ogretSil: 'Anlamadıklarını sil', uzunluk: 'Kısa anlat', uyuyamiyorum: 'Uyuyamıyorum', canimSikkin: 'Canım sıkkın', kacYasinda: 'Kaç yaşındasın?',
  sevdigiYemek: 'En sevdiğin yemek ne?', fikra: 'Fıkra anlat', bilmece: 'Bilmece sor', nefes: 'Nefes egzersizi',
  selam: 'Merhaba', tesekkur: 'Teşekkürler', veda: 'Görüşürüz', kimsin: 'Sen kimsin?', kimYapti: 'Seni kim yaptı?', moral: 'Moralim bozuk', sikildim: 'Sıkıldım', tatliCekti: 'Canım tatlı çekti', birSeySoyle: 'Bana bir şey söyle',
  acim: 'Çok acıktım', yorgun: 'Yorgunum', iltifat: 'Harikasın', seri: 'Serim kaç gün?', ozet: 'Bugün nasıldı?', aliskanlik: 'Alışkanlıklarım', yarinMenu: 'Yarının menüsü', alisveris: 'Alışveriş listesi', malzemeTarif: 'Elimde tavuk ve brokoli var',
};

// Gündelik niyetlerin ek kalıpları: mebra.js secici bu anahtarlardaki listelere ekler (her niyet en az 5 kalıp; aynı
// cümle art arda gelmez). Diyetisyen tonu: dinler, yansıtır, yargılamaz, gerekçeli öneri, gerekirse tek soru.
export const EK_KALIP = {
  nasilsin: ['İyiyim, sorduğun için teşekkür ederim. Senin günün nasıl geçiyor, anlatmak ister misin?', 'Buradayım ve iyiyim. Seni merak ettim; bugün kendini nasıl hissediyorsun?'],
  iyiyim: ['İyi hissetmen güzel; bu enerjiyle küçük bir adım atmak kolaylaşır. Bugün için bir şey planlayalım mı?', 'Sevindim. İyi günler alışkanlık kurmak için en uygun günlerdir; ne yapmak istersin?'],
  onay: ['Tamam. Aklına takılan bir şey olursa buradayım.', 'Anladım. İstediğin an kaldığımız yerden devam ederiz.'],
  neYapiyorsun: ['Senin bugünkü kayıtlarını düzenliyordum. Sen neler yapıyorsun?'],
  tesekkur: ['Rica ederim. Sorman, kendine iyi baktığını gösteriyor.', 'Ne demek; birlikte çalışıyoruz zaten.'],
  veda: ['Hoşça kal; ne zaman istersen buradayım.', 'Kendine iyi bak; yine konuşuruz.', 'Görüşürüz. Bugün attığın adımlar boşa gitmez.'],
  moral: ['Anlıyorum; insan bazen kendini böyle hisseder ve bu yolun doğal bir parçası. Bugün sana iyi gelecek küçük bir şey ne olabilir?', 'Bunu benimle paylaşman önemli. Kendine yüklenmeden, sadece bugünü düşünelim; neye ihtiyacın var?'],
  'moral-beden': ['Bedenine bakarken zorlandığını söylüyorsun; bunu duymak üzücü ama çok anlaşılır. İlerleme yalnız tartıda değil; uykun, enerjin, merdiveni çıkışın da sayılır.', 'Kendini eleştirdiğin anlar yorucu olabilir. Bugün bedeninin senin için yaptığı bir şeyi düşünsen ne olurdu?', 'Aynadaki görüntü günden güne değişir, ışık bile fark yaratır. Sen bu yolda adım atan kişisin; bu değerli.'],
  yorgun: ['Yorgun olduğunu söylüyorsun; bunu dikkate almak önemli. Bugün büyük hedef yerine dinlenmeyi seçmek de bir adım.', 'Yorgunken iştah ve tatlı isteği artar; bu irade eksikliği değil, vücudun enerjisi düşük. Su ve erken bir uyku iyi gelir.', 'Anlıyorum. Kısa bir mola, bir bardak su ve proteinli küçük bir ara öğün enerjini toparlar.'],
  tatliCekti: ['Tatlı çekmesi çok insani; tümden kesmek genelde isteği büyütür. Küçük bir porsiyonu oturarak, tadını çıkararak yemek en iyisi.', 'Canının tatlı çektiğini söylüyorsun. Önce bir bardak su, sonra hâlâ istiyorsan meyveli yoğurt ya da iki kare bitter çikolata; ikisi de yazılabilir.'],
  kimsin: [`Ben ${ASISTAN_ADI}; bu yolda yanında olan, sorularını dinleyen ve gerekçesiyle öneri veren koçunum.`, `${ASISTAN_ADI} benim adım. Kalori, kilo, yemek ve beden konularında telefonundaki verilerle konuşurum.`],
  kimYapti: ['Kiloa\'yı yapan ekip beni de yazdı; cevaplarım bu telefonda, internetsiz çalışır.', 'Beni Kiloa ekibi hazırladı. Seninle konuştukça yeni bir şey öğrenmiyorum ama verilerine bakarak sana uygun cevabı seçiyorum.'],
  uyuyorMusun: ['Buradayım, uyumuyorum. Aklındaki ne?', 'Hiç uyumam; sen yazınca hemen buradayım.', 'Buradayım. Sana nasıl yardım edebilirim?'],
  gercekMisin: ['Bir insan değilim ama söylediklerimin hepsi senin gerçek kayıtlarına dayanıyor.', 'Duygularım yok; yine de seni dinlemek ve doğru bilgiyi vermek için tasarlandım.'],
  hava: ['Havayı göremiyorum, internete çıkmıyorum. Ama hava ne olursa olsun 10 dakikalık bir yürüyüş ya da evde esneme her zaman sayılır.'],
  yapayZeka: ['Büyük bir dil modeli değilim; telefonunda kurallarla çalışırım. Bilmediğimi uydurmam, bilmiyorum derim.', 'Kural tabanlı bir asistanım: sorunu anlamaya çalışır, cevabı senin kayıtlarınla kurarım. İnternete hiç bağlanmam.'],
  sikildim: ['Sıkıldığını söylüyorsun; can sıkıntısı bazen mutfağa yöneltir, bu çok yaygın. Kısa bir yürüyüş ya da bir fıkra iyi gelebilir; hangisi?'],
  iltifat: ['Teşekkür ederim; ama asıl tebriği sen hak ediyorsun, her gün buraya geliyorsun.'],
  gizlilik: ['Hesap açmadıysan kayıtların yalnız bu telefonda durur. Google ile hesap açıp onay verdiysen bir kopyası da hesabında saklanır. Bizim sohbetimiz iki durumda da telefonundan çıkmaz.', 'Kayıtların satılmaz, reklama gitmez. Hesabında saklamayı sen seçersin; seçmezsen telefonundan çıkmaz. Fotoğrafların ve bu sohbet ise hiçbir zaman gitmez.', 'Öğünlerin, tartın, ölçülerin bu telefonda. Hesabında da dursun dersen Avrupa\'daki sunucuda bir kopyası olur, istediğin gün kapatırsın. Ben cevaplarımı telefonunun içinde hazırlarım.', 'Konuştuklarımız cihazında kalır; anlamadığım cümleleri bile yalnız burada not alırım. Kayıtlarının hesabına gidip gitmeyeceğine de yalnız sen karar verirsin.'],
  yardim: ['Sana bugün ne yapacağını söyleyebilirim, kalan kalorini ve suyunu gösterebilirim, kalorine uyan tarif bulabilirim, kilonun gidişini yorumlayabilirim. Sohbet de ederiz; nereden başlayalım?', 'Neler mi? Yazdığın yemeği kaydederim, tarif öneririm, yarının menüsünü kurarım, bedenini bulurum, kavramları sade anlatırım. Ne merak ediyorsun?', 'Bir koç gibi düşün: günün planı, yemek fikirleri, kilo ve ölçü yorumları, uygulamanın nasıl kullanılacağı. Hangisiyle başlayalım?', 'Kalori, su, öğün, tartı, beden ve tarif; hepsini senin verilerinle konuşabilirim. Bir de şaka, fıkra ve bilmece var.'],
};
// Her niyetin cevabından sonra en az üç takip sorusu: niyetin kendi çipleri azsa bunlar eklenir (sonra kişisel öneriler)
export const EK_CIP = {
  selam: ['Bugün ne yapayım?', 'Akşama ne yesem?', 'Nasılsın?'], nasilsin: ['İyiyim', 'Moralim bozuk', 'Bugün ne yapayım?'], iyiyim: ['Bugün ne yapayım?', 'Ne pişireyim?', 'Şaka yap'],
  onay: ['Bugün ne yapayım?', 'Kaç kalorim kaldı?', 'Ne pişireyim?'], tesekkur: ['Bugün ne yapayım?', 'Ne pişireyim?', 'Bana bir şey söyle'], veda: ['Bugün nasıldı?', 'Yarının menüsü', 'Bugün ne yapayım?'],
  iltifat: ['Bana bir şey söyle', 'Şaka yap', 'Bugün ne yapayım?'], hakaret: ['Neler yapabilirsin?', 'Bugün ne yapayım?', 'Kaç kalorim kaldı?'], sevgi: ['Şaka yap', 'Bana bir şey söyle', 'Bugün ne yapayım?'],
  sikildim: ['Fıkra anlat', 'Bilmece sor', 'Ne pişireyim?'], moral: ['Küçük zaferlerim', 'Bugün ne yapayım?', 'Nefes egzersizi'], yorgun: ['Ara öğün fikri', 'Bugün ne yapayım?', 'Nefes egzersizi'],
  acim: ['Ara öğün fikri', 'Ne pişireyim?', 'Kaç kalorim kaldı?'], tatliCekti: ['Ara öğün fikri', 'Kaç kalorim kaldı?', 'Ne pişireyim?'], saka: ['Bir tane daha', 'Fıkra anlat', 'Bilmece sor'],
  birSeySoyle: ['Bir tane daha', 'Şaka yap', 'Bana bir şey öğret'], kimsin: ['Neler yapabilirsin?', 'Yapay zekâ mısın?', 'Seni kim yaptı?'], kimYapti: ['Sen kimsin?', 'Yapay zekâ mısın?', 'Verilerim nerede?'],
  uyuyorMusun: ['Bugün ne yapayım?', 'Nasılsın?', 'Şaka yap'], gercekMisin: ['Yapay zekâ mısın?', 'Verilerim nerede?', 'Sen kimsin?'], hava: ['Hareket nasıl eklenir?', 'Bugün ne yapayım?', 'Suyum ne durumda?'],
  saat: ['Bugün ne yapayım?', 'Kaç kalorim kaldı?', 'Suyum ne durumda?'], gun: ['Bugün ne yapayım?', 'Haftam nasıl geçti?', 'Serim kaç gün?'], yapayZeka: ['Verilerim nerede?', 'Neler yapabilirsin?', 'Sen kimsin?'],
  gizlilik: ['Yedek nasıl alınır?', 'Yapay zekâ mısın?', 'Neler yapabilirsin?'], yardim: ['Bugün ne yapayım?', 'Ne pişireyim?', 'Kilom nasıl gidiyor?'], temizle: ['Bugün ne yapayım?', 'Neler yapabilirsin?', 'Ne pişireyim?'],
  kacKalori: ['Kaç kalorim kaldı?', 'Ne pişireyim?', 'Bunu ekle'], protein: ['Ne pişireyim?', 'Ara öğün fikri', 'Kaç kalorim kaldı?'], ogunFikri: ['Ne pişireyim?', 'Protein nereden alırım?', 'Kaç kalorim kaldı?'],
  ogunDurum: ['Kaç kalorim kaldı?', 'Ne pişireyim?', 'Suyum ne durumda?'], su: ['Su nasıl eklenir?', 'Bugün ne yapayım?', 'Kaç kalorim kaldı?'], kalanKalori: ['Ne pişireyim?', 'Ara öğün fikri', 'Neden?'],
  tarifDetay: ['Kaç kalorim kaldı?', 'Başka tarif öner', 'Kaç kalori o?'], yazKayit: ['Kaç kalorim kaldı?', 'Suyum ne durumda?', 'Bugün ne yedim?'], kavramKalori: ['Kalori açığı ne?', 'TDEE nedir?', 'Kaç kalorim kaldı?'],
  kaloriAcigi: ['TDEE nedir?', 'Neden daha az yemiyorum?', 'Kaç kalorim kaldı?'], tdee: ['BMR nedir?', 'Kalori açığı ne?', 'Kaç kalorim kaldı?'], bmr: ['TDEE nedir?', 'Kalori açığı ne?', 'Neden daha az yemiyorum?'],
  taban: ['Kalori açığı ne?', 'Hedefime ne zaman ulaşırım?', 'Kaç kalorim kaldı?'], makro: ['Protein nereden alırım?', 'Kalori nedir?', 'Ne pişireyim?'], ogrenmeHaftasi: ['Kaç kalorim kaldı?', 'Öğün nasıl eklenir?', 'Bugün ne yapayım?'],
  sodyum: ['Tartı neden arttı?', 'Suyum ne durumda?', 'Bana bir şey öğret'], kiloTrend: ['Haftalık ortalamam ne?', 'Hedefime ne zaman ulaşırım?', 'Neden kilo vermiyorum?'],
  haftalikOrt: ['Kilom nasıl gidiyor?', 'Hedefime ne zaman ulaşırım?', 'Tartı neden arttı?'], durgunluk: ['Tartı neden arttı?', 'Kalori açığı ne?', 'Bugün ne yapayım?'], suTutma: ['Tuz neden önemli?', 'Kilom nasıl gidiyor?', 'Haftalık ortalamam ne?'],
  hedefTarih: ['Kilom nasıl gidiyor?', 'Haftalık ortalamam ne?', 'Neden daha az yemiyorum?'], seri: ['Küçük zaferlerim', 'Bugün ne yapayım?', 'Bugün nasıldı?'], zafer: ['Serim kaç gün?', 'Kilom nasıl gidiyor?', 'Bugün ne yapayım?'],
  zorGun: ['Bugün ne yapayım?', 'Ara öğün fikri', 'Yarının menüsü'], rehberFoto: ['Yeni ölçü gireceğim', 'Bugün ne yapayım?', 'Yedek nasıl alınır?'], rehberHatirlatma: ['Bugün ne yapayım?', 'Su nasıl eklenir?', 'Yedek nasıl alınır?'],
  rehberYedek: ['Verilerim nerede?', 'Hatırlatmaları nasıl açarım?', 'Neler yapabilirsin?'], rehberTarti: ['Kilom nasıl gidiyor?', 'Tartı neden arttı?', 'Haftalık ortalamam ne?'], rehberOgun: ['Kaç kalorim kaldı?', 'Ne pişireyim?', 'Bugün ne yedim?'],
  rehberSu: ['Suyum ne durumda?', 'Bugün ne yapayım?', 'Hatırlatmaları nasıl açarım?'], rehberHareket: ['Kaç kalorim kaldı?', 'Bugün ne yapayım?', 'Suyum ne durumda?'], rehberAyar: ['Hedefime ne zaman ulaşırım?', 'Kaç kalorim kaldı?', 'Neler yapabilirsin?'],
  rehberBeden: ['Bedenim ne?', 'Nasıl ölçerim?', 'Yeni ölçü gireceğim'], olcuGir: ['Bedenim ne?', 'Nasıl ölçerim?', 'Kilom nasıl gidiyor?'], saglik: ['Neler yapabilirsin?', 'Bugün ne yapayım?', 'Verilerim nerede?'],
  hamile: ['Bugün ne yedim?', 'Suyum ne durumda?', 'Neler yapabilirsin?'], ozet: ['Haftam nasıl geçti?', 'Alışkanlıklarım', 'Bugün ne yapayım?'], aliskanlik: ['Bugün nasıldı?', 'Haftam nasıl geçti?', 'Bugün ne yapayım?'],
  tercih: ['Tercihlerim', 'Ne pişireyim?', 'Başka öner'], tercihListe: ['Ne pişireyim?', 'Tercihlerimi unut', 'Başka öner'], tercihUnut: ['Ne pişireyim?', 'Bugün ne yapayım?', 'Neler yapabilirsin?'],
  malzemeTarif: ['Ne pişireyim?', 'Alışveriş listesi', 'Yarının menüsü'], yarinMenu: ['Alışveriş listesi', 'Neden?', 'Ne pişireyim?'], alisveris: ['Yarının menüsü', 'Ne pişireyim?', 'Bugün ne yapayım?'],
  disarida: ['Kaç kalorim kaldı?', 'Neden?', 'Bugün ne yapayım?'], disaridaSecim: ['Kaç kalorim kaldı?', 'Bugün ne yedim?', 'Suyum ne durumda?'], bugunNe: ['Neden?', 'Ne pişireyim?', 'Kaç kalorim kaldı?'],
  nedenOneri: ['Bugün ne yapayım?', 'Ne pişireyim?', 'Kaç kalorim kaldı?'], nedenYok: ['Ne pişireyim?', 'Kaç kalorim kaldı?', 'Bugün ne yapayım?'], ders: ['Sıradaki ders', 'Bugünün dersi', 'Bugün ne yapayım?'],
  dersDevam: ['Sıradaki ders', 'Bugün ne yapayım?', 'Ne pişireyim?'], tarifTur: ['Başka tür öner', 'Ne pişireyim?', 'Kaç kalorim kaldı?'], tarifRed: ['Başka öner', 'Başka tür öner', 'Kaç kalorim kaldı?'],
  tarifBaska: ['Salata öner', 'Çorba öner', 'Kaç kalorim kaldı?'], tarifOner: ['Başka öner', 'Daha hafifi var mı?', 'Kaç kalorim kaldı?'], belirsiz: ['Bugün ne yapayım?', 'Neler yapabilirsin?', 'Ne pişireyim?'],
  bilinmeyen: ['Bugün ne yapayım?', 'Neler yapabilirsin?', 'Ne pişireyim?'],
};

// ---------- Selam: saat, haftanın günü, seri ve özel günler (yılbaşı, Ramazan'da iftar/sahur, hafta sonu) ----------
export function ozelGun(simdi, a) {
  const ay = simdi.getMonth() + 1, gun = simdi.getDate(), saat = simdi.getHours();
  if ((ay === 12 && gun === 31) || (ay === 1 && gun === 1)) return { id: 'yilbasi', on: ay === 1 ? 'Mutlu yıllar! Yeni yılın ilk günü.' : 'Yılın son günü; yeni yıla az kaldı.' };
  if (ramazanMi(a)) {
    if (saat >= 2 && saat < 6) return { id: 'sahur', on: 'Hayırlı sahurlar.' };
    if (saat >= 15 && saat < 20) return { id: 'iftar', on: 'Hayırlı iftarlar; iftara az kaldı.' };
    return { id: 'ramazan', on: 'Hayırlı Ramazanlar.' };
  }
  return null;
}
export function selamCevabi(s, a, X) {
  const ad = X.ad ? `, ${X.ad}` : '';
  const saat = X.saat;
  const bugun = anahtar(X.simdi);
  X.gun(0); // eski selam gibi günün durumunu hesaplar (calc.js hesap önbelleği ilk mesajda dolar; sonraki cevaplar veri yazmaz)
  const gunNo = X.simdi.getDay();
  const st = seriGun(s, bugun);
  const og = ozelGun(X.simdi, bugun);
  const [dilim, l] = saat < 5 ? ['gece', [`Merhaba${ad}. Bu saatte de buradayım; uykun mu kaçtı?`, `Selam${ad}. Gece yarısı sohbeti; kısa tutalım, uyku da önemli.`, `Gece kuşu musun${ad}? Uyumadan önce bakmak istediğin bir şey varsa buradayım.`, `Selam${ad}. Geç oldu ama seni duymak güzel. Aklında ne var?`, `Merhaba${ad}. Gecenin bu saatinde ne düşünüyorsun?`]]
    : saat < 11 ? ['sabah', [`Günaydın${ad}. Güne kahvaltını yazarak başlamak iyi gelir.`, `Günaydın${ad}. Bugün nereden başlamak istersin?`, `Günaydın${ad}. Güne bir bardak suyla başladın mı?`, `Günaydın${ad}. Kahvaltıyı yazdıysan gerisini birlikte planlarız.`, `Günaydın${ad}. Uykun nasıldı, dinlenebildin mi?`]]
      : saat < 17 ? ['ogle', [`Merhaba${ad}. Günün nasıl gidiyor?`, `Selam${ad}. Öğleden sonra enerjin nasıl?`, `Merhaba${ad}. Kalorin, kilon ya da bedenin; ne sorarsan bakarım.`, `Merhaba${ad}. Sana nasıl yardım edebilirim?`, `Selam${ad}. Öğle yemeğini yazdın mı, yoksa birlikte mi bakalım?`]]
        : ['aksam', [`İyi akşamlar${ad}. Günün nasıl geçti?`, `Merhaba${ad}. Akşam yemeğini düşündün mü?`, `Selam${ad}. Günü kapatmadan bir bakalım mı?`, `İyi akşamlar${ad}. Bugün seni en çok ne yordu?`, `Merhaba${ad}. Akşamları neler yaptığını merak ediyorum; bugün nasıldı?`]];
  let m = X.sec(`selam-${dilim}`, l);
  if (og) m = `${og.on} ${m}`;
  else if (gunNo === 1 && saat < 14) m += ` ${X.sec('selam-pzt', ['Yeni haftaya hoş geldin; bu hafta tek bir küçük hedef seçmeye ne dersin?', 'Pazartesi, yeni bir sayfa.'])}`;
  else if (gunNo === 5 && saat >= 14) m += ` ${X.sec('selam-cuma', ['Hafta sonu yaklaşıyor; planlı bir hafta sonu işini kolaylaştırır.', 'Cuma akşamı; haftayı güzel kapatalım.'])}`;
  else if ((gunNo === 0 || gunNo === 6) && saat >= 9) m += ` ${X.sec('selam-hs', ['Hafta sonu keyfini çıkar; bir öğünü önceden düşünmek yeterli.', 'Hafta sonu ritim değişir, bu normal; kaydı sürdürmek yeter.'])}`;
  if (st >= 3) m += ` ${X.sec('selam-seri', [`Serin ${st} gün, güzel gidiyor.`, `${st} gündür buradasın; bu süreklilik değerli.`, `${st} günlük serin var; aynen devam.`])}`;
  return C(m, { adimlar: ['Selamını aldım', og ? 'Bugünün özel bir gün olduğunu gördüm' : 'Saate baktım'], tepki: 'selam', ciplar: og?.id === 'iftar' ? ['İftarda ne yesem?', 'Kaç kalorim kaldı?', 'Suyum ne durumda?'] : og?.id === 'sahur' ? ['Sahurda ne yesem?', 'Suyum ne durumda?', 'Bugün ne yapayım?'] : saat >= 17 ? ['Akşama ne yesem?', 'Bugün nasıldı?', 'Kaç kalorim kaldı?'] : ['Bugün ne yapayım?', 'Akşama ne yesem?', 'Kaç kalorim kaldı?'] });
}

// ---------- Fıkralar ve bilmeceler (özgün, kısa, kimseyi kırmayan) ----------
const FIKRALAR = [
  'Temel diyete başlamış. Dursun sormuş: "Nasıl gidiyor?" Temel: "Çok iyi, üç günde iki gün kaybettim."',
  'Temel tartıya çıkmış, ekranda 90 yazmış. Hemen telefonu cebinden çıkarıp tartının üstüne koymuş: "Hah, şimdi 90 değil, bilgi var!"',
  'Doktor Temel\'e "Günde iki litre su iç" demiş. Ertesi gün Temel: "Doktor bey, bir litre sabah içtim, bir litre de akşama sakladım, bayatlamasın diye."',
  'Temel salata yemiş, sonra yanına bir tepsi baklava almış. Dursun şaşırmış. Temel: "Salata yalnız kalmasın dedim."',
  'Hoca\'ya sormuşlar: "Hocam, akşam yemeğinden sonra yürümek iyi midir?" Hoca: "İyidir ama dönüşte de yürüyeceksen sofrayı yakın kur."',
  'Temel spor salonuna yazılmış. Bir ay sonra sormuşlar: "Ne kadar verdin?" Temel: "Üyelik parasını."',
  'Temel kalori saymaya başlamış. Dursun "Kaç kaldı?" demiş. Temel: "Yemekler bitti, sayılar kaldı."',
  'Temel mezurayla belini ölçmüş, mezura yetmemiş. "Bu mezura da benim gibi," demiş, "bir beden küçük almışlar."',
];
const BILMECELER = [
  { s: 'Kabuğum var ama kaplumbağa değilim; içimde sarı bir güneş saklarım. Kahvaltının yıldızıyım. Ben neyim?', c: 'yumurta', k: ['yumurta'] },
  { s: 'Yeşilim, uzunum, içim su dolu; cacığa girerim, yaz sofrasının en serinliyim. Ben neyim?', c: 'salatalık', k: ['salatalik', 'hiyar'] },
  { s: 'Ölçerim ama cetvel değilim; belini, göğsünü sararım, rakamlarım santim santim. Ben neyim?', c: 'mezura', k: ['mezura', 'serit metre', 'metre'] },
  { s: 'Küçücük ve yuvarlağım, kırmızım da var sarım da; kaynayınca çorba olurum. Ben neyim?', c: 'mercimek', k: ['mercimek'] },
  { s: 'Dalda sarı sarı sallanırım, kabuğumu soyarsın; maymunların favorisiyim. Ben neyim?', c: 'muz', k: ['muz'] },
  { s: 'Beyazım, ekşiyim, kaseye dolarım; suyla çırpılınca içecek olurum. Ben neyim?', c: 'yoğurt', k: ['yogurt', 'ayran'] },
  { s: 'Sabah üstüne çıkarsın, bir sayı söylerim; dün başka, bugün başka dediğim için bana kızma. Ben neyim?', c: 'tartı', k: ['tarti', 'baskul', 'terazi'] },
  { s: 'Rengim yok, kokum yok, tadım yok; ama bensiz gün tamam olmaz, bardak bardak sayılırım. Ben neyim?', c: 'su', k: ['su', 'suyu'] },
];
const BILMECE_PES = /(^| )(bilmiyorum|bilemedim|bilemiyorum|bilemem|pes|pes ediyorum|cevap|cevabi|cevabini|cevabi ne|soyle|soyle artik|hadi soyle|soylesene|bulamadim|bilmem|ne peki|neymis)( |$)/;
const BILMECE_IPUCU = /(^| )(ipucu|ipucu ver|ip ucu|bir ipucu)( |$)/;
const BILMECE_KOMUT = /(^| )(fikra|bilmece|saka|anlat|sor|yap|yapayim|yesem|pisireyim|nasil|neler|kac|kalori|tarif\w*|yardim|selam|merhaba|tamam|hayir|tesekkur\w*)( |$)/;
// Bilmece sorulduysa sonraki mesaj: doğru cevap, pes, ipucu ya da kısa tahmin (bağlam: bilmece = { i, d })
export function bilmeceTakip(v, b) {
  if (!b.bilmece) return null;
  const x = BILMECELER[b.bilmece.i];
  if (!x) return null;
  if (x.k.some((k) => new RegExp(`(^| )${k}[a-z]{0,4}( |$)`).test(v.n))) return { niyet: 'bilmeceCevap', bilmeceSonuc: 'dogru' };
  if (BILMECE_IPUCU.test(v.n)) return { niyet: 'bilmeceCevap', bilmeceSonuc: 'ipucu' };
  if (BILMECE_PES.test(v.n)) return { niyet: 'bilmeceCevap', bilmeceSonuc: 'pes' };
  // kısa tahmin; ama "fıkra anlat", "bugün ne yapayım" gibi komutlar bilmeceyi bırakır
  if (v.t.length && v.t.length <= 2 && !BILMECE_KOMUT.test(v.n)) return { niyet: 'bilmeceCevap', bilmeceSonuc: 'yanlis' };
  return null;
}

// Uzunluk tercihi ("kısa anlat" / "daha detaylı"): s.mebra.uzunluk = 'kisa' | 'normal'
export const uzunlukModu = (n) => (/(kisa|uzatma|ozet gec)/.test(n) ? 'kisa' : 'normal');
export function uzunlukUygula(s, k) {
  if (k?.tip !== 'uzunluk') return false;
  s.mebra = { ...(s.mebra || {}), uzunluk: k.uzunluk === 'kisa' ? 'kisa' : 'normal' };
  return true;
}
// Kısa modda cevap ilk cümlesiyle sınırlı (kartlar aynı). Güvenlik, sağlık ve oyun cevapları kısaltılmaz: kriz yardım
// hatları, yeme sinyali, sağlık/hamilelik uyarısı, fıkra, bilmece, nefes adımları ve öğretme listesi bütün kalır.
const KISALMAZ = new Set(['kriz', 'yemeSinyali', 'saglik', 'hamile', 'taban', 'fikra', 'bilmece', 'bilmeceCevap', 'nefes', 'ogret', 'uzunluk']);
export function kisalt(metin, niyet, s) {
  if (s?.mebra?.uzunluk !== 'kisa' || KISALMAZ.has(niyet) || !metin) return metin;
  const parca = metin.match(/[^.?!…]+(?:[.?!…]+|$)/g) || [metin];
  let m = parca[0].trim();
  if (m.length < 30 && parca[1]) m = `${m} ${parca[1].trim()}`; // "Günaydın, Deniz." tek başına yetmez
  return m;
}

// "Mebra'ya öğret", "Mebra'ya bir şey öğreteyim": ad kaldırılmadan önce ham metinde (adla seslenme silinir)
export function ogretIstegi(ham) {
  const n = B.sadelestir(ham);
  const ad = B.sadelestir(ASISTAN_ADI);
  return new RegExp(`(^| )${ad}[a-z]{0,4} (bir sey |bisey |yeni bir sey )?ogre(t|teyim|tecegim|tmek)`).test(n);
}

// ---------- Anlaşılmayanlar: cihazda küçük liste (s.mebra.anlasilmayan, en çok 30, yalnız sadeleştirilmiş metin) ----------
export function anlasilmayanKaydi(n) {
  const x = String(n || '').trim().slice(0, 80);
  if (x.length < 3 || !/[a-z]/.test(x)) return null;
  return { tip: 'anlasilmayan', n: x };
}
export function anlasilmayanUygula(s, k) {
  if (k?.tip === 'anlasilmayan') {
    const l = (s.mebra?.anlasilmayan || []).filter((x) => x !== k.n);
    s.mebra = { ...(s.mebra || {}), anlasilmayan: [...l, k.n].slice(-ANLASILMAYAN_SINIR) };
    return true;
  }
  if (k?.tip === 'anlasilmayanSil') { s.mebra = { ...(s.mebra || {}), anlasilmayan: [] }; return true; }
  return false;
}

// ---------- Cevaplar ----------
const sec2 = (X, k, l) => X.sec(k, l); // l: { m, teklif? } nesneleri de olabilir
export const CEVAP = {
  selam: selamCevabi,
  uyuyamiyorum(s, a, X) {
    const gece = X.saat < 5 || X.saat >= 22;
    const m = sec2(X, 'uyuyamiyorum', [
      'Uyku kaçınca dakikalar uzar, anlıyorum. Ekranın ışığını kısıp yavaş nefes almak işe yarar: 4 saniye al, 7 saniye tut, 8 saniyede ver. Birlikte kısa bir nefes egzersizi yapalım mı?',
      'Uyuyamamak yorucu; bunu söylemen iyi. Gece geç saatte gelen açlık çoğu zaman yorgunluktandır, bu senin suçun değil. Istersen sana bir nefes egzersizi göstereyim mi?',
      'Bazen zihin susmuyor, değil mi? Yarın için aklındakileri bir kâğıda yazmak zihni boşaltır. Ardından kısa bir nefes egzersizi yapalım mı?',
      'Anlıyorum. Az uyunan günün ertesinde iştah artar; bunu bilmek, yarın kendine yüklenmemeni kolaylaştırır. Şimdi gevşemek için bir nefes egzersizi ister misin?',
      'Uykusuz geceler herkesin başına gelir. Odayı serin ve karanlık tutmak, kafeini öğleden sonra kesmek uzun vadede iyi gelir. Şimdilik birlikte nefes alalım mı?',
    ].map((x) => (gece ? x : x.replace(/^Uyku kaçınca dakikalar uzar/, 'Uyku düzenin bozulduysa'))).map((x) => x.replace('Istersen', 'İstersen')));
    return C(m, { adimlar: ['Uyuyamadığını anladım', 'Uykuya yardım eden küçük bir adım seçtim'], tepki: 'yumusak', teklif: { evet: 'nefes' }, ciplar: ['Nefes egzersizi', 'Bana bir şey söyle', 'Yarının menüsü'] });
  },
  nefes(s, a, X) {
    return C(sec2(X, 'nefes', [
      'Birlikte yapalım: burnundan 4 saniye nefes al, 7 saniye tut, ağzından 8 saniyede yavaşça ver. Bunu dört kez tekrarla. Omuzların düştü mü?',
      'Rahat bir yere otur ya da uzan. Nefesini 4 saniye al, 4 saniye tut, 4 saniyede ver, 4 saniye bekle; bir kare çizer gibi. Beş tur yeter. Nasıl hissettin?',
      'Elini karnına koy; nefes alırken karnın yükselsin, verirken insin. Yavaş yavaş on nefes say. Acele yok; ben buradayım.',
      'Gözlerini kapat ve ayaklarından başlayarak her bölgeyi sırayla gevşet: ayak, baldır, karın, omuz, yüz. Her birinde bir nefes ver. Bitince bana nasıl olduğunu söyle.',
      'Kısa bir mola: 6 saniyede nefes al, 6 saniyede ver; dakikada beş nefes. İki dakika böyle devam etmek kalbi sakinleştirir.',
    ]), { adimlar: ['Kısa bir nefes egzersizi seçtim'], tepki: 'yumusak', ciplar: ['Uyuyamıyorum', 'Bana bir şey söyle', 'Bugün ne yapayım?'] });
  },
  canimSikkin(s, a, X) {
    const x = sec2(X, 'canimSikkin', [
      { m: 'Anlıyorum; bazı günler insanın içi daralır ve bunu söylemen iyi. Böyle günlerde yemek bazen teselliye dönüşür, bu çok insani. Ne oldu, anlatmak ister misin?' },
      { m: 'Canının sıkkın olduğunu duyuyorum. Bunu bastırmak yerine fark etmek bile bir adım. Biraz kafanı dağıtmak için sana bir fıkra anlatayım mı?', teklif: { evet: 'fikra' } },
      { m: 'Keyfinin kaçtığı günler olur; kendine bu konuda yumuşak davran. Kısa bir yürüyüş ya da bir bardak su ruh hâline de iyi gelir. Seni en çok ne yordu bugün?' },
      { m: 'Seni dinliyorum. Böyle anlarda büyük kararlar yerine küçük bir iyilik yapmak iyi gelir: bir bardak su, birkaç derin nefes. Birlikte bir nefes egzersizi yapalım mı?', teklif: { evet: 'nefes' } },
      { m: 'Moralin düşük gibi görünüyor; bu geçici bir hâl ve tamamen anlaşılır. Bugün sana iyi gelecek tek bir şey seçsen ne olurdu?' },
    ]);
    return C(x.m, { adimlar: ['Mesajını dikkatle okudum', 'Önce dinlemeyi seçtim'], tepki: 'yumusak', ...(x.teklif ? { teklif: x.teklif } : {}), ciplar: ['Nefes egzersizi', 'Fıkra anlat', 'Küçük zaferlerim'] });
  },
  kacYasinda(s, a, X) {
    const m = sec2(X, 'kacYasinda', [
      'Benim yaşım yok; ama seninle her konuştuğumuzda bir gün daha deneyim kazanmış sayılırım. Asıl önemli olan senin yaşın; hesaplarımı ona göre yapıyorum.',
      'Takvimle ölçülen bir yaşım yok. Telefonunda çalışan bir asistanım; açtığın an doğmuş gibi taptazeyim.',
      'Yaşımı söyleyemem, çünkü yok; ama sabırla dinleme konusunda epey olgunum. Senin için ne yapabilirim?',
      'Ben yaş almam, sürüm alırım. Sen ise her gün biraz daha iyi alışkanlıklar ediniyorsun; bu daha önemli.',
      'Yaşım yok ama bazı kalori hesaplarım senin yaşına göre değişir; BMR gibi. Merak edersen anlatayım mı?',
    ]);
    return C(m, { adimlar: ['Bana yaşımı sorduğunu anladım'], tepki: 'goz', ...(/BMR/.test(m) ? { teklif: { evet: 'bmr' } } : {}), ciplar: ['BMR nedir?', 'Sen kimsin?', 'En sevdiğin yemek ne?'] });
  },
  sevdigiYemek(s, a, X) {
    const k = tarifEsle('mercimek corbasi');
    const x = sec2(X, 'sevdigiYemek', [
      { m: 'Yemek yiyemiyorum ama tariflerin arasında en çok mercimek çorbasına bakıyorum: ucuz, tok tutar, proteini yüksek. Tarifini açayım mı?', teklif: k ? { evet: 'tarifDetay', ek: { ac: k } } : null },
      { m: 'Tadını bilemem ama sayılarıyla en sevdiğim, kalorisine göre proteini bol yemekler: tavuk sote, mercimek, yoğurtlu tabaklar. Senin en sevdiğin hangisi?' },
      { m: 'Benim favorim yok ama senin favorin önemli; sevdiğin yemekleri hayatından çıkarmak yerine porsiyonunu ayarlamak daha sürdürülebilir. Senin en sevdiğin yemek ne?' },
      { m: 'Bir asistan olarak midem yok; ama menemen tarifini çok açtıklarını görüyorum. Kahvaltıda hafif ve doyurucu. Sen menemeni sever misin?' },
      { m: 'Yemek yemem, sadece kalorisini hesaplarım. Yine de seçmem gerekse cacık derdim: serin, hafif, her yemeğin yanına uyar. Seninki ne?' },
    ]);
    return C(x.m, { adimlar: ['Sohbet ettiğimizi anladım'], tepki: 'goz', ...(x.teklif ? { teklif: x.teklif } : {}), ciplar: ['Mercimek çorbası tarifi', 'Ne pişireyim?', 'Fıkra anlat'] });
  },
  fikra(s, a, X) {
    return C(sec2(X, 'fikra', FIKRALAR), { adimlar: ['Fıkra istediğini anladım', 'Kimseyi kırmayan bir tane seçtim'], tepki: 'goz', teklif: { evet: 'fikra' }, ciplar: ['Bir tane daha', 'Bilmece sor', 'Şaka yap'] });
  },
  bilmece(s, a, X) {
    const x = X.sec('bilmece', BILMECELER);
    const i = BILMECELER.indexOf(x);
    return C(`${X.sec('bilmece-on', ['Bil bakalım:', 'Hazır mısın?', 'Bir bilmece:', 'Şunu bil:', 'Dinle:'])} ${x.s}`, { adimlar: ['Bilmece istediğini anladım', 'Yemek ve sağlıkla ilgili bir tane seçtim'], tepki: 'goz', bilmece: { i, d: 0 }, ciplar: ['İpucu ver', 'Bilmiyorum', 'Fıkra anlat'] });
  },
  bilmeceCevap(s, a, X) {
    const b = X.b.bilmece || { i: 0, d: 0 };
    const x = BILMECELER[b.i];
    const r = a.bilmeceSonuc;
    if (r === 'dogru') return C(`${X.sec('bilmece-dogru', ['Bildin! Cevap', 'Aferin, doğru:', 'Tam isabet:', 'Evet, bildin:', 'Harika, cevap'])} ${x.c}.`, { adimlar: ['Cevabını kontrol ettim'], tepki: 'kutlama', ciplar: ['Bir bilmece daha', 'Fıkra anlat', 'Bugün ne yapayım?'] });
    if (r === 'ipucu') return C(`İpucu: ${x.c.length} harfli, “${x.c[0].toLocaleUpperCase('tr')}” ile başlıyor. Tahminin ne?`, { adimlar: ['Cevabın ilk harfini verdim'], bilmece: b, ciplar: ['Bilmiyorum', 'Fıkra anlat', 'Bilmece sor'] });
    if (r === 'yanlis' && b.d < 1) return C(X.sec('bilmece-yanlis', ['Yaklaştın ama değil. Bir tahmin daha?', 'Güzel tahmin, ama değil. Bir daha dene?', 'Olmadı; istersen ipucu vereyim.', 'Hı-hı, o değil. Bir kez daha?', 'Değil ama pes etme; ipucu ister misin?']), { adimlar: ['Cevabını kontrol ettim'], bilmece: { ...b, d: b.d + 1 }, ciplar: ['İpucu ver', 'Bilmiyorum', 'Fıkra anlat'] });
    return C(`${r === 'yanlis' ? 'Bu da değil. ' : ''}Cevap: ${x.c}. ${X.sec('bilmece-pes', ['Bir dahakinde sen bilirsin.', 'Zor bir taneydi.', 'Bir tane daha ister misin?', 'Bu kolay değildi, haklısın.', 'Sıradaki daha kolay olabilir.'])}`, { adimlar: ['Cevabı söyledim'], tepki: 'goz', teklif: { evet: 'bilmece' }, ciplar: ['Bir bilmece daha', 'Fıkra anlat', 'Bugün ne yapayım?'] });
  },
  gulme(s, a, X) {
    return C(sec2(X, 'gulme', ['Güldüğüne sevindim; gülmek de küçük bir egzersiz sayılır, yüz kasların çalıştı. Bir tane daha ister misin?', 'Gülmen beni de neşelendirdi. İyi bir ruh hâli, iyi seçimlerin de yarısıdır.', 'Ha, güzel! Bir fıkra daha anlatayım mı?', 'Bu gülüş iyi geldi. Bu neşeyi bir bardak suyla kutlayalım.', 'Senin gülmen benim en sevdiğim tepki. Devam mı?']), { adimlar: ['Güldüğünü gördüm'], tepki: 'kutlama', teklif: { evet: 'fikra' }, ciplar: ['Fıkra anlat', 'Bilmece sor', 'Bugün ne yapayım?'] });
  },
  uzunluk(s, a) {
    const kisa = uzunlukModu(a.v?.n || '') === 'kisa';
    return C(kisa ? 'Tamam, bundan sonra kısa ve öz yazacağım; ayrıntı istersen “daha detaylı anlat” demen yeterli.' : 'Tamam, bundan sonra cevaplarımı ayrıntılı ve gerekçeleriyle yazacağım. Kısa istersen “kısa anlat” de.', { adimlar: ['Cevap uzunluğu tercihini aldım'], kayit: { tip: 'uzunluk', uzunluk: kisa ? 'kisa' : 'normal' }, ciplar: [kisa ? 'Daha detaylı anlat' : 'Kısa anlat', 'Bugün ne yapayım?', 'Kaç kalorim kaldı?'] });
  },
  ozur(s, a, X) {
    return C(sec2(X, 'ozur', ['Hiç sorun değil; ben her yazımı anlamaya çalışırım. Ne demek istemiştin?', 'Özür gerekmez. Ne sormak istediğini yaz, birlikte bakalım.', 'Dert değil; yazım hatalarını sık sık ben de düzeltirim. Devam edelim mi?', 'Olur öyle, hiç önemli değil. Sana nasıl yardım edebilirim?', 'Sorun yok. Kısaca yazarsan hemen yakalarım.']), { adimlar: ['Özrünü aldım'], ciplar: ['Neler yapabilirsin?', 'Bugün ne yapayım?', 'Ne pişireyim?'] });
  },
  ogret(s, a, X) {
    const l = s.mebra?.anlasilmayan || [];
    if (!l.length) return C('Şu an anlamadığım bir cümle listemde yok. Anlamadığım bir şey olursa sade hâlini telefonunda küçük bir listeye not alırım; en çok 30 cümle, hiçbir yere gönderilmez. Merak ettiğin bir şey var mı?', { adimlar: ['Anlamadıklarım listesine baktım: boş'], ciplar: ['Neler yapabilirsin?', 'Bugün ne yapayım?', 'Ne pişireyim?'] });
    const son = l.slice(-8).reverse();
    return C(`Son anlamadığım ${son.length === l.length ? `${l.length} cümle` : `${son.length} cümle (toplam ${l.length})`}: ${son.map((x) => `“${x}”`).join(', ')}. Bunları telefonunda tutuyorum, dışarı gitmez. Bana öğretmek istersen aynı şeyi daha kısa ya da başka kelimelerle sor; hangisini denemek istersin?`, {
      adimlar: ['Anlamadıklarım listesini açtım', `${l.length} cümle buldum`], ciplar: ['Anlamadıklarını sil', 'Neler yapabilirsin?', 'Bugün ne yapayım?'],
    });
  },
  ogretSil() {
    return C('Anlamadığım cümlelerin listesini sildim. Bundan sonra anlamadığım bir şey olursa yine yalnız telefonunda not alırım.', { kayit: { tip: 'anlasilmayanSil' }, adimlar: ['Anlamadıklarım listesini temizledim'], ciplar: ['Neler yapabilirsin?', 'Bugün ne yapayım?', 'Ne pişireyim?'] });
  },
};
