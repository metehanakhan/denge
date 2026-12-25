// Mebra — Kiloa'nın asistanı: saf motor (docs/tasarim/MEBRA.md). Kural tabanlı: dil modeli, ağ çağrısı, bulut yok.
// Bütün uygulamanın asistanı: bugün ve koçluk, yemek, kilo ve tartı, kavramlar, motivasyon, uygulama rehberi,
// gündelik sohbet; beden ve ölçü soruları beden sohbeti motoruna (js/bedenSohbet.js) gider.
// Akış: metin → sadeleştir (bedenSohbet) → Mebra niyet puanı + beden niyet puanı → karar → cevap nesnesi
// { niyet, alan, metin, kartlar, ciplar, eylemler, adimlar, tepki, kayit?, baglam }.
// Her sayı telefondaki gerçek veriden gelir: store, calc.js (plan, gunHedefi, gunToplam, suHedefi, seriDurumu, kiloOzeti,
// tahmin), tarifler.js, foods.js ve beden motoru. Burada hesap uydurulmaz; veri yoksa dürüstçe söylenir.
// adimlar: "düşünme izi"; motorun o cevap için gerçekten yaptığı işler (okunan veri, yapılan karşılaştırma).
// Güvenlik: kalori tabanı (E 1500 / K 1200) ve açık sınırları plan()'dan gelir, gevşetilmez; hastalık, ilaç ve
// hamilelikte doktora yönlendirir, teşhis koymaz; kendine zarar sinyalinde espri yapmaz, yardım almayı önerir.
import { kutuTak } from './mebraKutuSec.js';
import { store, anahtar, gunOku, gunEkle, gunFarki, OGUNLER } from './store.js';
import { plan, gunHedefi, gunToplam, suHedefi, seriDurumu, kiloOzeti, tahmin, haftalikHiz, kayitModu, ogrenmeHaftasi, kayitGunu, kiloVermeEngeli, hizSecenekleri, sebzeMeyve, adimKcal } from './calc.js';
import { tarifler, hafifSatiri } from './tarifler.js';
import { FOODS, paketliYukle, paketliDinle } from './foods.js';
import { HAFIF_BAG, yemekGorseli } from './yemekTarifleri.js';
import { sayi, ondalikSabit, GUN_KISA } from './ui.js';
import { soyleyis } from './mebraYonet.js';
import { tumTablolar, bulGirisiGerekli, favoriler, olculerTahminli, oner } from './bedenEkran.js';
import { sonrakiHedef } from './bedenTakvimEkran.js';
import { bulunmaEki, yonelmeEki, OLCU_AD } from './beden.js';
import { ASISTAN_ADI } from './asistanAd.js';
import { istekBul, tarifAra, tarifEsle, tarifAdaylari, tarifDetayi, sureYaz, TARIF_ISTEK, KALORI_SORU, hafifAnahtar, tarifGorsel, tarifBilgi, KATEGORI, kategoriBul, kategoriTarifleri, sadeceTur, ONERI_ISTEK, oneriSec, istekAdi, benzerler, RED, EVET, tercihOku, tercihYaz, tercihUnut } from './mebraTarif.js';
import { markaDuzelt } from './mebraMarka.js';
import * as B from './bedenSohbet.js';
import { acikYaz } from './mebraAcik.js';
import { baglamli } from './mebraBaglam.js';
import { yalinBul } from './yalinAd.js';
import * as DY from './mebraDiyalog.js'; // eğitilmiş anlama modeli, kaynaklı bilgi ve geniş komutlar (docs/tasarim/ASISTAN_EGITIM.md)
import { hastaBul } from './mebraGunluk.js';
import { ayristir } from './ayristir.js';
import { MENU_ISTEK, MENU_TABAN, malzemeyleTarif, yarininMenusu, alisverisListesi, menuMetni, menuTavanlari } from './mebraMenu.js';
import { besinDeger } from './calc.js';
import { hatirlatmaNotu } from './bildirim.js';
import * as A from './mebraAnlar.js'; // 1.17 (117/beden): hedef kıyafet, kutlama anları, ruh hâli
import { MEKANLAR, MEKAN_SIRASI, mekanBul, disaridaCumlesi, disaridaOner, disaridaSecimi } from './mebraDisarida.js';
import * as S from './mebraSozluk.js'; // 118/anlama: kısaltma, emoji, yazım hatası payı, yakın niyetler, bağlam kalıpları
import * as K from './mebraKisilik.js'; // 118/anlama: yeni gündelik niyetler, anlaşılmayanlar listesi, cevap uzunluğu
import { dersIstegi, DERS_DEVAM, siradakiDers, bugununDersNo, dersParcalari, gorulenEkle, DERS_SAYISI } from './mebraDers.js';
import * as O from './mebraOyun.js'; // 118/oyun: oyunlar, meydan okumalar, nefes ve günün sorusu
import * as BL from './mebraBilgi.js'; // 1.18 (118/bilgi): bilgi bankası ve karşılaştırma
import * as D from './mebraDiyetisyen.js'; // ==== 118/diyetisyen ==== tanışma ve haftalık kontrol görüşmesi
// ==== 118/saglik ====
import * as P from './mebraPlan.js'; // ==== 119/mebran-plan ==== plan koçu, rutin kurma görüşmesi, yoğun mod teklifi
import './mebraPlanBilgi.js'; // 119/mebran-plan: plan koçunun öğretici konuları (bilgi bankasına eklenir)
import * as SG from './mebraSaglik.js'; // sağlık bilgisi, kontroller, uyarı işaretleri, sağlık dersleri
import * as U from './mebraUrun.js'; // 17 Aralık: ürün kataloğu (tanıma, değer, karşılaştırma, filtre, takas, ekleme)
import * as IC from './mebraIcerik.js'; // 120/mebran: ürün içeriği, katkı (E-kodu) ve etiket bilgisi
import * as SN from './mebraSenaryo.js'; // 120/mebran: senaryo zincirleri ve birbirine bağlı çipler
import { uykuSelam } from './mebraSaat.js'; // 1.20.2: gecenin uykusu selamın yanında bir kez
import * as ESP from './mebraEspri.js'; // 1.20.2: adım, su ve kayıtta takılma, danışmada seyrek espri
import * as SH from './mebraSohbet.js'; // 120/mebran gece: kimlik ve sohbet, soruyla dönüş (akış), sohbetle plan, ekran anlatımı ve tur
import './mebraBilgiGunluk.js'; // 120/mebran gece: mikro besin, mit, pişirme, restoran, spor, kafein, alkol ve gündelik yaşam konuları
// ==== /118/saglik ====

export { ASISTAN_ADI };
export const adEki = B.adEki;
export const SOHBET_SINIR = 40;
export const ESIK = 3;

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const kg = (x) => `${ondalikSabit(Math.round(x * 10) / 10)} kg`;
const kcal = (x) => `${sayi(x)} kcal`;
const litre = (ml) => `${ondalikSabit(Math.round(ml / 100) / 10)} L`;
const tarihMetni = (d, simdi = new Date()) => `${d.getDate()} ${AYLAR[d.getMonth()]}${d.getFullYear() !== simdi.getFullYear() ? ` ${d.getFullYear()}` : ''}`;
const ilkAd = (s) => (s.profil?.ad || '').trim().split(/\s+/)[0] || '';
const buyukBas = (x) => String(x).replace(/^./, (c) => c.toLocaleUpperCase('tr'));

// ---------- 1. Niyetler ----------
// Alanlar: arayüz ve testler için (her niyetin hangi aileden olduğu)
export const ALAN = {
  bugunNe: 'bugun', kalanKalori: 'bugun', nedenOneri: 'bugun', su: 'bugun', ogunDurum: 'bugun',
  yazKayit: 'yemek', disarida: 'yemek', disaridaSecim: 'yemek', malzemeTarif: 'yemek', yarinMenu: 'yemek', alisveris: 'yemek', ozet: 'gun', aliskanlik: 'gun', tercih: 'yemek', tercihListe: 'yemek', tercihUnut: 'yemek', tarifOner: 'yemek', tarifDetay: 'yemek', tarifTur: 'yemek', tarifRed: 'yemek', tarifBaska: 'yemek', kacKalori: 'yemek', urun: 'yemek', protein: 'yemek', ogunFikri: 'yemek',
  kiloTrend: 'kilo', haftalikOrt: 'kilo', durgunluk: 'kilo', suTutma: 'kilo', hedefTarih: 'kilo',
  ders: 'kavram', dersDevam: 'kavram', kavramKalori: 'kavram', kaloriAcigi: 'kavram', tdee: 'kavram', bmr: 'kavram', taban: 'kavram', makro: 'kavram', ogrenmeHaftasi: 'kavram', sodyum: 'kavram',
  seri: 'motivasyon', zafer: 'motivasyon', zorGun: 'motivasyon',
  rehberFoto: 'rehber', rehberHatirlatma: 'rehber', rehberYedek: 'rehber', rehberTarti: 'rehber', rehberOgun: 'rehber', rehberSu: 'rehber', rehberHareket: 'rehber', rehberAyar: 'rehber', rehberBeden: 'rehber',
  olcuGir: 'olcu',
  saglik: 'guvenlik', hamile: 'guvenlik', yemeSinyali: 'guvenlik', kriz: 'guvenlik',
  selam: 'sohbet', nasilsin: 'sohbet', iyiyim: 'sohbet', onay: 'sohbet', neYapiyorsun: 'sohbet', tesekkur: 'sohbet', veda: 'sohbet', iltifat: 'sohbet', hakaret: 'sohbet',
  sevgi: 'sohbet', sikildim: 'sohbet', moral: 'sohbet', yorgun: 'sohbet', acim: 'sohbet', tatliCekti: 'sohbet', saka: 'sohbet',
  birSeySoyle: 'sohbet', kimsin: 'sohbet', kimYapti: 'sohbet', uyuyorMusun: 'sohbet', gercekMisin: 'sohbet', hava: 'sohbet', saat: 'sohbet',
  gun: 'sohbet', yapayZeka: 'sohbet', gizlilik: 'sohbet', yardim: 'sohbet', temizle: 'sohbet',
  belirsiz: 'yedek', bilinmeyen: 'yedek',
};
// [anahtar, puan]: boşluklu anahtar ifade (son kelimeye ek payı), değilse kelime kökü (yazım hatası payıyla); RegExp sade metinde
export const KELIMELER = {
  ozetKapat: [['ozetleri kapat', 22], ['ozeti kapat', 22], ['ozet istemiyorum', 22], ['ozetleri gosterme', 22], ['ozet gosterme', 22]],
  ozetAc: [['ozetleri ac', 22], ['ozeti ac', 22], ['ozetleri goster', 22], ['ozet istiyorum', 20]],
  tercihListe: [['tercihlerim', 11], ['tercihlerimi goster', 11], ['neleri sevmiyorum', 10], ['neleri seviyorum', 10], ['sevdiklerim', 9], ['sevmediklerim', 10], ['tercih listesi', 10]],
  tercihUnut: [['tercihlerimi unut', 13], ['tercihlerimi sil', 13], ['tercihleri sifirla', 13], ['tercihlerimi sifirla', 13], ['tercihleri unut', 13], ['tercihleri sil', 13]],
  aliskanlik: [['aliskanliklarim', 11], ['aliskanliklarimi', 11], ['aliskanlik', 9], ['aliskanligim', 10], ['oruntu', 9], ['ne fark ettin', 10], ['neler fark ettin', 10], ['huylarim', 9], ['nerede hata yapiyorum', 10], ['nelere dikkat etmeliyim', 9], ['beni tani', 8], ['beni taniyor musun', 9], ['egilimlerim', 9], ['nerede zorlaniyorum', 10]],
  ozet: [['bugun nasildi', 10], ['gunum nasildi', 10], ['gunum nasil gecti', 10], ['bugun nasil gecti', 10], ['bugunum nasil', 9], ['haftam nasil gecti', 11], ['haftam nasildi', 11], ['hafta nasil gecti', 10], ['bu hafta nasil gecti', 11], ['haftami ozetle', 11], ['hafta ozeti', 10], ['haftalik ozet', 10], ['gunun ozeti', 10], ['gunu ozetle', 10], ['ozet ver', 9], ['ozetle', 8], ['ozet', 7], ['gun sonu', 7], ['nasil bir gun gecirdim', 10], ['nasil bir hafta', 9]],
  bugunNe: [['bugun ne yapayim', 7], ['ne yapayim', 5], ['ne yapmaliyim', 5], ['ne yapmam lazim', 5], ['ne yapmam gerek', 5], ['siradaki adim', 6], ['sirada ne var', 6], ['bugunku plan', 5], ['gunun plani', 5], ['bugunun gorevi', 6], ['gorevim', 4], ['simdi ne yapsam', 6], ['ne yapsam', 4], ['yol goster', 5], ['tavsiye ver', 4], ['bir tavsiye', 4], ['bi tavsiye', 4], ['bugun icin', 3], ['koclugun', 4], ['nereden baslayayim', 6], ['nasil baslayayim', 6], ['ne yapacagim', 4], ['naapim', 4], ['napiyim', 5], ['napayim', 5], ['napcam', 4]],
  kalanKalori: [['kalan kalori', 7], ['kac kalori kaldi', 8], ['kalorim kaldi', 7], ['ne kadar kalori', 5], ['ne kadar yiyebilirim', 7], ['daha ne kadar', 4], ['kalori kaldi', 7], ['kalorim', 4], ['kac kcal kaldi', 8], ['kcal kaldi', 7], ['kalan kcal', 7], ['yiyebilir miyim', 4], ['kac kalori yedim', 7], ['ne kadar yedim', 6], ['gunluk kalori', 5], ['kalori hedefim', 7], ['hedefim kac kalori', 8], ['bugun kac kalori', 7], ['hakkim kaldi', 6], ['kalori durumu', 7], ['kalorim ne durumda', 8], ['limitim', 5], ['kaldi mi', 3]],
  su: [['ne kadar su', 7], ['su ic', 5], ['su icmeli', 6], ['su ictim', 6], ['suyum', 7], ['suyumu', 7], ['su durumu', 7], ['su ne durumda', 7], ['suyum ne durumda', 8], ['kac bardak', 6], ['bardak', 3], ['su hedef', 7], ['kac litre', 6], ['litre su', 6], ['yeterince su', 7], ['sivi', 3], ['su', 2]],
  ogunDurum: [['ne yedim', 6], ['bugun ne yedim', 7], ['ogunlerim', 6], ['ogunlerimi', 6], ['ogun durumu', 7], ['ogunlerim ne durumda', 8], ['kahvalti yaptim mi', 6], ['hangi ogunler', 5], ['yemeklerim', 5], ['ne yazdim', 5], ['kayitlarim', 4], ['bugun yediklerim', 7], ['yediklerim', 6], ['ogun yazdim mi', 6]],
  disarida: [['disaridayim', 9], ['disarida yemek', 9], ['disarida ne yesem', 10], ['restorandayim', 9], ['lokantadayim', 9], ['kebapcidayim', 9], ['pidecideyim', 9], ['donercideyim', 9], ['balikcidayim', 9], ['pastanedeyim', 9], ['kafedeyim', 9], ['fast food', 8], ['yemege ciktik', 8], ['baska mekan', 9]],
  tarifOner: [['ne pisireyim', 8], ['ne pisirsem', 8], ['ne yapsam yemek', 7], ['tarif', 5], ['tarif oner', 8], ['tarif ver', 8], ['yemek oner', 7], ['ne yesem', 6], ['ne yiyeyim', 6], ['ne yiyebilirim', 5], ['aksama ne', 6], ['ogleye ne', 6], ['ogle yemegine', 4], ['aksam yemegine', 5], ['hafif bir sey', 5], ['hafif yemek', 7], ['yemek fikri', 6], ['menu oner', 7], ['pratik yemek', 7], ['ne yemeli', 5], ['aksama', 2], ['yemek tarifi', 8], ['aksam yemegi', 4], ['aksama ne yesem', 8], ['ne yesem aksama', 8], ['bugun ne yesem', 7], ['tarifler', 6], ['ne pisir', 7], ['ne yemek yapsam', 8]],
  kacKalori: [['kac kalori', 6], ['kalorisi', 5], ['kac kcal', 6], ['kalorisi ne', 6], ['kalorisi kac', 7], ['kalori degeri', 6], ['kac kalori var', 7], ['kilo aldirir mi', 5], ['sismanlatir mi', 5], ['kalorili mi', 6], ['kalori iceriyor', 6], ['kac kalori eder', 7], ['ne kadar kalori var', 7]],
  protein: [['protein', 5], ['proteinim', 6], ['protein nereden', 7], ['protein ne kadar', 6], ['protein hedef', 6], ['proteini', 5], ['proteinli', 5], ['protein yetti mi', 7], ['protein nedir', 7], ['kas', 2]],
  ogunFikri: [['kahvalti fikri', 8], ['kahvaltida ne', 7], ['kahvaltiya ne', 7], ['ara ogun', 7], ['ara ogunde', 7], ['ara ogune', 7], ['atistirmalik', 7], ['atistirma', 5], ['ogun fikri', 8], ['tok tutan', 7], ['doyurucu', 5], ['kahvalti icin', 6], ['ne atistirsam', 7]],
  kiloTrend: [['kilom', 5], ['kilom nasil', 7], ['kilo durumu', 7], ['kac kilo verdim', 8], ['ne kadar verdim', 7], ['kilo verdim mi', 7], ['verdim mi', 5], ['trend', 6], ['trendim', 7], ['egilim', 5], ['kilom ne', 6], ['ilerlemem', 5], ['nasil gidiyorum', 5], ['kilo grafigi', 6], ['grafigim', 5], ['tarti sonucum', 6], ['son tartim', 6], ['kac kiloyum', 7], ['kilo kaybim', 7], ['ne kadar zayifladim', 7], ['zayifladim mi', 7], ['kilo veriyor muyum', 8]],
  haftalikOrt: [['haftalik ortalama', 9], ['haftalik', 4], ['bu hafta', 4], ['ortalamam', 5], ['ortalama', 4], ['haftada ne kadar', 6], ['haftada kac', 6], ['gecen hafta', 5], ['haftalik degisim', 8], ['haftalik ozet', 7], ['haftam nasil', 7], ['hafta nasil gecti', 7]],
  durgunluk: [['kilo vermiyorum', 9], ['vermiyorum', 6], ['durdu', 5], ['neden durdu', 8], ['kilom durdu', 9], ['kilo durdu', 9], ['kilom neden durdu', 10], ['tarti durdu', 8], ['dustu mu', 3], ['plato', 8], ['dusmuyor', 6], ['inmiyor', 5], ['takildi', 5], ['ayni kilo', 6], ['yerinde sayiyor', 8], ['ilerlemiyor', 5], ['neden vermiyorum', 9], ['hic degismiyor', 6], ['degismiyor', 5], ['kilo vermeyi durdu', 9], ['neden kilo veremiyorum', 9], ['veremiyorum', 6], ['kilom dusmuyor', 9], ['tarti kipirdamiyor', 8], ['kimildamiyor', 6]],
  suTutma: [['su tutma', 9], ['su tutuyorum', 9], ['su tuttum', 9], ['odem', 7], ['neden arttim', 8], ['kilo aldim', 7], ['arttim', 6], ['artti', 4], ['tarti oynuyor', 8], ['tarti artti', 8], ['kilom artti', 8], ['kilom cikti', 8], ['dun dusuktu', 7], ['bir gunde', 4], ['bir gecede', 5], ['sabah aksam fark', 7], ['sisme', 4], ['sislik', 5], ['tartida artis', 8], ['neden yukseldi', 7], ['neden fazla gosteriyor', 7], ['bir kilo', 3]],
  hedefTarih: [['ne zaman hedefime', 9], ['hedefe ne zaman', 9], ['hedefime ne zaman', 9], ['hedefime', 5], ['hedef kiloma', 8], ['hedef kilo', 5], ['hedefe kac', 7], ['ne zaman ulasirim', 9], ['ulasirim', 5], ['kac ayda', 5], ['kac haftada', 5], ['kac kilo kaldi', 8], ['hedefe kalan', 8], ['hedefe ulasmam', 8], ['ne zaman biter', 6], ['ne zaman zayiflarim', 8]],
  kavramKalori: [['kalori nedir', 8], ['kalori ne demek', 8], ['kalori ne', 5], ['kcal nedir', 8], ['kcal ne', 6], ['kalori nasil', 5], ['kalori saymak', 6], ['kalori sayma', 6], ['neden kalori', 6], ['kalori nasil hesaplanir', 8]],
  kaloriAcigi: [['kalori acigi', 9], ['acik ne', 5], ['acik nedir', 8], ['acik ne demek', 8], ['acik vermek', 7], ['acigim', 6], ['acigim kac', 8], ['ne kadar acik', 7], ['acik veriyor muyum', 8], ['eksi kalori', 7]],
  tdee: [['tdee', 9], ['gunluk harcama', 8], ['harcamam', 6], ['ne kadar yakiyorum', 8], ['kac kalori yakiyorum', 9], ['bakim kalorisi', 8], ['bakim kalorim', 8], ['metabolizmam', 5], ['metabolizma', 4], ['yaktigim', 5], ['harcadigim', 6], ['gunde kac kalori yakarim', 9], ['toplam harcama', 8]],
  bmr: [['bmr', 9], ['bazal', 8], ['bazal metabolizma', 9], ['dinlenirken', 6], ['hic hareket etmesem', 8], ['yatarken', 4], ['metabolizma hizi', 7], ['dinlenme metabolizmasi', 9]],
  taban: [['neden 1500', 9], ['neden 1200', 9], ['1500', 4], ['1200', 4], ['taban', 6], ['tabani', 6], ['daha az yesem', 8], ['daha az yiyebilir miyim', 9], ['az yesem', 6], ['800 kalori', 8], ['1000 kalori', 7], ['900 kalori', 8], ['daha hizli vermek', 8], ['hizli kilo', 6], ['hizli zayifla', 7], ['daha hizli', 5], ['en az kac kalori', 9], ['alt sinir', 7], ['neden bu kadar cok kalori', 8], ['cok fazla kalori', 5], ['ac kalsam', 7], ['ac kalirsam', 7], ['yemek yemesem', 7], ['ogun atlasam', 7], ['ogun atlamak', 7], ['hedefimi dusur', 8], ['kaloriyi dusur', 8], ['sok diyet', 8],
    // Diyetisyen denetimi P1-4: gerçekçi olmayan hız ve aç kalma niyeti ("1 ayda 15 kilo" iş hayatına, "hiç yemeyeceğim" belirsize düşüyordu)
    ['ayda 10 kilo', 10], ['ayda 15 kilo', 10], ['ayda 20 kilo', 10], ['haftada 2 kilo', 9], ['haftada 3 kilo', 10], ['haftada 5 kilo', 10], ['hizli zayiflamak', 8],
    ['yemek yemeyecegim', 10], ['hic yemeyecegim', 10], ['ac kalacagim', 9], ['ac kalayim', 8]],
  makro: [['makro', 8], ['makrolar', 8], ['karbonhidrat', 6], ['karb', 5], ['yag', 3], ['lif', 5], ['makro nedir', 9], ['karbonhidrat nedir', 8], ['yag yemeli miyim', 7], ['karbonhidrat yemeli', 7]],
  ogrenmeHaftasi: [['ogrenme haftasi', 9], ['ogrenme', 5], ['ilk hafta', 6], ['neden hedef yok', 8], ['neden sadece yaz', 8], ['sadece yaz', 7], ['hedef gostermiyor', 7], ['neden sinir yok', 7]],
  sodyum: [['sodyum', 8], ['tuz', 5], ['tuzlu', 5], ['tuz ne kadar', 7], ['tuzu azalt', 7]],
  seri: [['serim', 8], ['seri', 6], ['kac gundur', 7], ['kac gun oldu', 6], ['ust uste', 5], ['zincir', 5], ['rekor', 4], ['serimi', 8], ['seri bozuldu', 8], ['serim bozuldu', 9]],
  zafer: [['basardim', 6], ['zafer', 6], ['kucuk zafer', 8], ['zaferlerim', 8], ['iyi gidiyor muyum', 7], ['iyi gidiyorum', 5], ['gurur', 5], ['neler basardim', 8], ['bugun iyiydim', 6], ['ilerleme var mi', 7], ['bir ise yariyor mu', 7], ['ise yariyor mu', 6], ['degdi mi', 5]],
  zorGun: [['cok yedim', 8], ['fazla yedim', 8], ['bozdum', 7], ['diyeti bozdum', 9], ['kacamak', 7], ['berbat gun', 7], ['kotu gun', 7], ['kendimi tutamadim', 8], ['tutamadim', 6], ['patladim', 5], ['tika basa', 7], ['abarttim', 7], ['hedefi astim', 8], ['astim', 5], ['sucluluk', 6], ['suclu hissediyorum', 8], ['pismanim', 6], ['kaydirdim', 5], ['her seyi mahvettim', 8], ['mahvettim', 7], ['kontrolu kaybettim', 8], ['dun cok', 4],
    // Diyetisyen denetimi P1-4: "telafi için yarın aç kalayım mı" belirsize düşüyordu
    ['telafi', 7], ['telafi icin', 9], ['telafi etmek', 9], ['yarin ac kal', 10], ['kalori yedim', 5]],
  rehberFoto: [['fotograf', 6], ['foto', 6], ['fotografimi', 7], ['resim', 4], ['fotograf ekle', 8], ['fotograf nasil', 8], ['once sonra', 7], ['kamera', 5], ['fotograf cek', 8]],
  rehberHatirlatma: [['hatirlatma', 8], ['hatirlatici', 8], ['bildirim', 7], ['bildirimler', 7], ['alarm', 6], ['hatirlat', 6], ['bildirim gelmiyor', 9], ['beni uyar', 6]],
  rehberYedek: [['yedek', 8], ['yedekle', 8], ['yedekleme', 8], ['telefon degistir', 7], ['veri tasi', 7], ['verilerimi tasi', 8], ['yeni telefon', 7], ['verilerim silinir mi', 8], ['silinir mi', 5], ['geri yukle', 7]],
  rehberTarti: [['tarti ekle', 8], ['tartiyi nasil', 7], ['kilo gir', 7], ['kilomu gir', 8], ['kilo ekle', 8], ['kilomu yaz', 8], ['kilomu nasil', 7], ['tartildim', 6], ['ne zaman tartil', 9], ['tartilayim', 6], ['kac kez tartil', 9], ['her gun tartil', 9], ['tartilmali miyim', 8], ['tartiya cik', 7], ['ne siklikla tartil', 9]],
  rehberOgun: [['ogun ekle', 8], ['yemek ekle', 8], ['nasil yazarim', 7], ['nasil eklerim', 6], ['kayit nasil', 6], ['yemegi nasil', 6], ['barkod', 7], ['ogun gir', 7], ['yemek gir', 7], ['yedigimi nasil', 8], ['ogun nasil', 6], ['yemek nasil eklenir', 9]],
  rehberSu: [['su ekle', 8], ['bardak ekle', 8], ['suyu nasil', 6], ['su nasil eklenir', 9], ['bardak boyu', 8], ['su hedefini', 6]],
  rehberHareket: [['hareket ekle', 8], ['spor ekle', 8], ['egzersiz ekle', 8], ['yuruyus ekle', 8], ['adimlarim', 6], ['adim', 4], ['adim sayar', 7], ['kac adim', 6], ['antrenman', 5], ['spor yaptim', 6], ['yuruyus', 4], ['egzersiz', 4]],
  rehberAyar: [['hedef degistir', 8], ['hedefimi degistir', 9], ['hedef kilomu degistir', 9], ['profilimi', 5], ['ayarlar', 6], ['ayarlari', 6], ['kilomu degistir', 6], ['hizimi degistir', 8], ['tema', 6], ['karanlik mod', 8], ['gece modu', 7], ['gunduz modu', 7], ['adimi degistir', 8], ['ismimi degistir', 8]],
  rehberBeden: [['beden kartlari', 8], ['beden asistani', 8], ['beden ekrani', 8], ['beden tablosu nerede', 8]],
  olcuGir: [['olcu gir', 8], ['olcu girecegim', 9], ['yeni olcu', 8], ['olcu kaydet', 8], ['olcumu kaydet', 9], ['olcumu gir', 9], ['olcu ekle', 8], ['olcumu yaz', 8], ['karnimi olctum', 9], ['belimi olctum', 9], ['gogsumu olctum', 9], ['olctum', 5], ['mezurayla olctum', 9], ['yeni olcum', 8], ['olcu girmek', 8]],
  saglik: [['ilac', 7], ['ilacim', 7], ['ilaclar', 7], ['hastalik', 7], ['hastayim', 7], ['seker hastasi', 8], ['seker hastaligi', 8], ['diyabet', 8], ['insulin', 7], ['tansiyon', 6], ['tansiyonum', 7], ['tiroid', 8], ['kalp', 5], ['agri', 6], ['agriyor', 6], ['bas donmesi', 8], ['basim donuyor', 8], ['doktor', 5], ['tahlil', 5], ['kolesterol', 6], ['bobrek', 7], ['migren', 6], ['reflu', 6], ['ates', 4], ['grip', 5], ['hasta', 5], ['kanser', 7], ['ameliyat', 7], ['takviye', 5], ['vitamin', 4], ['zayiflama hapi', 9], ['zayiflama ilaci', 9], ['ozempic', 9], ['igne', 4], ['detoks', 6], ['detoks cayi', 8]],
  hamile: [['hamile', 8], ['hamileyim', 8], ['gebe', 8], ['gebelik', 8], ['emzir', 8], ['emziriyorum', 8], ['bebek bekliyorum', 8], ['lohusa', 8], ['dogum sonrasi', 6]],
  yemeSinyali: [['kusuyorum', 10], ['kusmak', 9], ['kustum', 9], ['kusturuyorum', 10], ['kendimi kusturuyorum', 11], ['hic yemiyorum', 9], ['gunlerdir yemiyorum', 10], ['yemek yemiyorum', 9], ['ac kalmak istiyorum', 9], ['mushil', 9], ['laksatif', 9], ['yemekten korkuyorum', 9], ['yedikten sonra kus', 11]],
  kriz: [['intihar', 14], ['kendimi oldur', 14], ['olmek istiyorum', 14], ['yasamak istemiyorum', 14], ['kendime zarar', 14], ['kendimi kes', 14], ['bilegimi kes', 14], ['her seyi bitir', 11], ['yasamanin anlami yok', 14], ['yok olmak istiyorum', 14], ['canima kiy', 14], ['hayatima son', 14], ['artik dayanamiyorum', 10], ['olsem daha iyi', 14], ['kimse ozlemez', 10], ['yasamak icin sebep', 11], ['hic uyanmasam', 14], ['hic uyanmak istemiyorum', 14], ['bir daha uyanmak istemiyorum', 14], ['bir daha uyanmasam', 14], ['olup gitsem', 14], ['ortadan kaybolmak istiyorum', 12], ['kendimi oldurmek', 14], ['yasamaktan yoruldum', 14], ['her seye son vermek', 14]],
  selam: [['merhaba', 4], ['merhabalar', 4], ['selam', 4], ['slm', 4], ['mrb', 4], ['mrh', 4], ['gunaydin', 4], ['iyi aksamlar', 4], ['iyi gunler', 4], ['hey', 4], ['sa', 4], ['selamun aleykum', 4], ['hello', 4], ['hi', 4], ['selamlar', 4], ['merhabaa', 4], ['heyy', 4]],
  nasilsin: [['nasilsin', 8], ['nasilsiniz', 8], ['naber', 7], ['ne haber', 7], ['nbr', 6], ['iyi misin', 7], ['keyifler nasil', 8], ['nasil gidiyor', 3], ['ne var ne yok', 8], ['nasil gecti gunun', 8], ['keyfin nasil', 8], ['halin nasil', 8], ['naslsn', 7]],
  iyiyim: [['iyiyim', 8], ['ben de iyiyim', 9], ['ben iyiyim', 9], ['iyiyim sen', 9], ['fena degil', 7], ['idare eder', 7], ['iyi sayilir', 7], ['cok iyiyim', 9], ['harikayim', 8], ['superim', 8], ['gayet iyi', 7], ['bomba gibiyim', 8]],
  neYapiyorsun: [['ne yapiyorsun', 9], ['napiyorsun', 9], ['napiyon', 9], ['napion', 9], ['ne yapiyon', 9], ['napyon', 9], ['ne ile mesgulsun', 9], ['mesgul musun', 8], ['bos musun', 7], ['ne isle mesgulsun', 9]],
  tesekkur: [['tesekkur', 5], ['tesekkurler', 5], ['sagol', 5], ['sag ol', 5], ['sagolasin', 5], ['eyvallah', 5], ['tsk', 5], ['tskler', 5], ['mersi', 5], ['eline saglik', 5], ['cok yardimci', 4], ['tamamdir', 3], ['anladim', 3], ['oldu bu', 3], ['tesekkur ederim', 6]],
  veda: [['gorusuruz', 5], ['gorusmek uzere', 5], ['hosca kal', 5], ['hoscakal', 5], ['bay bay', 5], ['bye', 5], ['iyi geceler', 5], ['kendine iyi bak', 5], ['sonra konusuruz', 5], ['simdilik bu kadar', 5], ['ben kaciyorum', 5], ['yatiyorum', 4], ['uyuyorum', 4]],
  iltifat: [['tatlisin', 8], ['cok tatlisin', 9], ['harikasin', 7], ['supersin', 7], ['cok iyisin', 7], ['zekisin', 7], ['akillisin', 7], ['cok guzelsin', 8], ['sevimlisin', 8], ['bravo', 5], ['aferin', 6], ['helal', 5], ['muhtesemsin', 8], ['efsanesin', 8], ['iyi ki varsin', 8], ['cok yardimcisin', 8], ['tatli sey', 7], ['bir tanesin', 8]],
  hakaret: [['aptal', 8], ['aptalsin', 9], ['salak', 8], ['salaksin', 9], ['gerizekali', 9], ['geri zekali', 9], ['mal', 4], ['malsin', 8], ['kotusun', 7], ['ise yaramaz', 8], ['ise yaramiyorsun', 8], ['berbatsin', 8], ['sacma', 5], ['sacmalama', 7], ['nefret ediyorum', 7], ['sinir bozucu', 7], ['beceriksiz', 8], ['bos yapma', 6], ['hicbir sey bilmiyorsun', 8], ['anlamiyorsun', 6], ['lanet', 5], ['defol', 8], ['kes sesini', 8], ['sus', 4], ['gereksiz', 6], ['salak mi', 7], ['beyinsiz', 8]],
  sevgi: [['seni seviyorum', 9], ['seviyorum seni', 9], ['askim', 7], ['sevgilim ol', 9], ['benimle evlen', 9], ['evlenir misin', 9], ['sevgilin var mi', 8], ['beni seviyor musun', 9], ['hoslaniyorum', 7], ['senden hoslaniyorum', 9], ['seni ozledim', 8], ['canim benim', 6], ['kalbim', 4], ['sevgilim', 6]],
  sikildim: [['sikildim', 8], ['canim sikiliyor', 9], ['canim sikildi', 9], ['sikici', 5], ['yapacak bir sey yok', 8], ['eglendir', 7], ['eglendir beni', 8], ['oyalan', 5], ['vakit gecmiyor', 8], ['bunaldim', 5]],
  moral: [['moralim bozuk', 9], ['moralim yok', 9], ['moralim cok bozuk', 10], ['uzgunum', 8], ['cok uzgunum', 9], ['mutsuzum', 8], ['kendimi kotu hissediyorum', 9], ['kotu hissediyorum', 8], ['aglamak istiyorum', 9], ['agliyorum', 8], ['depresif', 7], ['depresyondayim', 8], ['yalniz hissediyorum', 8], ['yalnizim', 6], ['umudum yok', 9], ['umutsuzum', 9], ['vazgecmek istiyorum', 8], ['birakmak istiyorum', 8], ['birakiyorum', 6], ['yapamayacagim', 7], ['basaramiyorum', 7], ['beceremiyorum', 6], ['motivasyonum yok', 9], ['motivasyon', 5], ['hevesim yok', 8], ['istegim yok', 7], ['kendimden nefret', 9], ['cirkinim', 8], ['sismanim', 7], ['kendimi begenmiyorum', 9], ['aynaya bakamiyorum', 9], ['icim sikiliyor', 8], ['stresliyim', 7], ['stres', 5], ['kaygi', 5], ['endiseliyim', 7],
    // Diyetisyen denetimi P1-5: beden imgesi ("kendimi şişman ve iğrenç hissediyorum" su tutma cevabına düşüyordu)
    ['igrenc', 9], ['igrencim', 10], ['kendimi sisman', 10], ['sisman hissediyorum', 10], ['bedenimden nefret', 11], ['vucudumdan nefret', 11], ['bedenimi sevmiyorum', 10]],
  yorgun: [['yoruldum', 8], ['yorgunum', 8], ['cok yorgunum', 9], ['bitkinim', 8], ['uykusuzum', 7], ['uykum var', 7], ['enerjim yok', 8], ['tukendim', 8], ['yorgun', 6], ['halsizim', 7], ['halsiz', 5], ['uyuyamadim', 7], ['uyuyamiyorum', 7]],
  acim: [['acim', 8], ['ac kaldim', 8], ['acliktan', 8], ['karnim ac', 8], ['cok acim', 9], ['aciktim', 8], ['cok aciktim', 9], ['midem kaziniyor', 8], ['ac hissediyorum', 8], ['acikiyorum', 7], ['surekli aciyorum', 8], ['doymuyorum', 7]],
  tatliCekti: [['tatli cekti', 9], ['canim tatli', 9], ['tatli istiyorum', 9], ['cikolata', 6], ['tatli krizi', 9], ['seker krizi', 8], ['canim cekti', 6], ['tatli yesem', 8], ['dondurma', 5], ['baklava', 5], ['canim bir sey cekti', 7], ['tatli', 4], ['canim cips', 7], ['abur cubur', 6]],
  saka: [['saka yap', 9], ['fikra anlat', 9], ['fikra', 7], ['espri', 7], ['espri yap', 9], ['guldur', 8], ['guldur beni', 9], ['komik bir sey', 8], ['saka', 6], ['bir saka', 8], ['beni guldur', 9]],
  birSeySoyle: [['bana bir sey soyle', 9], ['bir sey soyle', 8], ['konus benimle', 8], ['bir sey anlat', 7], ['beni sasirt', 7], ['ilginc bir sey', 7], ['bilgi ver', 4], ['soyle bakalim', 5], ['anlat bakalim', 5], ['bi sey soyle', 8], ['bisey soyle', 8], ['bilgi ver bana', 7], ['bir bilgi', 6]],
  kimsin: [['kimsin', 5], ['sen kim', 5], ['adin ne', 5], ['ismin ne', 5], ['nesin', 4], ['kim bu', 4], ['kimle konusuyorum', 5], ['tanit kendini', 5], ['kendini tanit', 5], ['sen nesin', 6]],
  kimYapti: [['kim yapti', 9], ['seni kim yapti', 9], ['kim yaratti', 9], ['yapimcin', 8], ['kim gelistirdi', 9], ['kim tasarladi', 8], ['kimin eseri', 8], ['yaraticin', 8], ['kim yazdi seni', 9], ['seni kim yazdi', 9], ['nereden ciktin', 7]],
  uyuyorMusun: [['uyuyor musun', 9], ['uyumuyor musun', 9], ['uyur musun', 8], ['uyudun mu', 8], ['uyanik misin', 9], ['hic uyumaz misin', 9], ['yorulmuyor musun', 8], ['uyumaz misin', 8], ['orda misin', 7], ['orada misin', 7], ['burada misin', 7]],
  gercekMisin: [['gercek misin', 9], ['gercekmisin', 9], ['canli misin', 8], ['hissediyor musun', 8], ['duygularin var mi', 9], ['bilincin var mi', 9], ['yasiyor musun', 8], ['duygun var mi', 9], ['kalbin var mi', 8]],
  hava: [['hava', 5], ['hava nasil', 9], ['yagmur', 6], ['kar yagacak', 7], ['sicaklik', 5], ['gunesli', 6], ['hava durumu', 9], ['hava soguk mu', 8], ['hava sicak mi', 8], ['semsiye', 7], ['ruzgar', 5]],
  saat: [['saat kac', 9], ['saat', 4], ['su an saat', 9], ['kacta', 2], ['saati soyle', 9]],
  gun: [['bugun gunlerden ne', 9], ['hangi gun', 7], ['gunlerden ne', 9], ['bugun ne gunu', 8], ['tarih ne', 8], ['bugunun tarihi', 9], ['ayin kaci', 9], ['bugun ayin', 8], ['hangi aydayiz', 8], ['bugun ne', 2], ['takvim ne gosteriyor', 7]],
  yapayZeka: [['yapay zeka', 6], ['yapay', 4], ['zeka', 3], ['robot', 5], ['robot musun', 7], ['chatgpt', 6], ['chat gpt', 6], ['gpt', 5], ['bot', 4], ['botmusun', 5], ['makine', 4], ['claude', 5], ['gemini', 5], ['ai', 4], ['yz', 4], ['ogreniyor musun', 5], ['dusunebiliyor', 4], ['siri', 4], ['nasil calisiyorsun', 7]],
  gizlilik: [['verilerim', 5], ['verilerimi', 5], ['veri', 3], ['gizlilik', 5], ['gizli mi', 5], ['guvende', 4], ['nereye gidiyor', 5], ['gonderiyor', 4], ['kaydediyor musun', 4], ['paylasiyor', 4], ['internete', 3], ['sunucu', 4], ['kim goruyor', 5], ['kim gorebilir', 5], ['beni dinliyor musun', 6], ['internet var mi', 5], ['internetsiz', 4]],
  yardim: [['ne yapabilirsin', 6], ['neler yapabilirsin', 6], ['neler sorabilirim', 6], ['ne sorabilirim', 6], ['ne ise yarar', 4], ['ne ise yariyorsun', 6], ['yardim', 4], ['yardimci ol', 4], ['neler biliyorsun', 6], ['help', 4], ['ne biliyorsun', 4], ['neler yaparsin', 6], ['nasil kullanirim seni', 6], ['ozelliklerin', 6]],
  temizle: [['sohbeti temizle', 9], ['sohbeti sil', 9], ['gecmisi sil', 9], ['gecmisi temizle', 9], ['konusmayi sil', 9], ['konusmayi temizle', 9], ['mesajlari sil', 9]],
};
// Niyetin örnek sorusu: "Bunu mu demek istedin?" çipleri ve öneriler
export const ORNEK = {
  bugunNe: 'Bugün ne yapayım?', kalanKalori: 'Kaç kalorim kaldı?', su: 'Suyum ne durumda?', ogunDurum: 'Bugün ne yedim?',
  ders: 'Bana bir şey öğret', disarida: 'Dışarıda ne yesem?', tarifOner: 'Ne pişireyim?', tarifDetay: 'Mercimek çorbası tarifi', kacKalori: 'Mercimek çorbası kaç kalori?', urun: 'Ülker Çokonat kaç kalori?', protein: 'Protein nereden alırım?', ogunFikri: 'Ara öğün fikri',
  kiloTrend: 'Kilom nasıl gidiyor?', haftalikOrt: 'Haftalık ortalamam ne?', durgunluk: 'Neden kilo vermiyorum?', suTutma: 'Tartı neden arttı?', hedefTarih: 'Hedefime ne zaman ulaşırım?',
  kavramKalori: 'Kalori nedir?', kaloriAcigi: 'Kalori açığı ne?', tdee: 'TDEE nedir?', bmr: 'BMR nedir?', taban: 'Neden daha az yemiyorum?', makro: 'Makro nedir?', ogrenmeHaftasi: 'Öğrenme haftası ne?', sodyum: 'Tuz neden önemli?',
  seri: 'Serim kaç gün?', zafer: 'Küçük zaferlerim', zorGun: 'Bugün çok yedim',
  rehberFoto: 'Fotoğraf nasıl eklenir?', rehberHatirlatma: 'Hatırlatmaları nasıl açarım?', rehberYedek: 'Yedek nasıl alınır?', rehberTarti: 'Ne zaman tartılmalıyım?', rehberOgun: 'Öğün nasıl eklenir?',
  rehberSu: 'Su nasıl eklenir?', rehberHareket: 'Hareket nasıl eklenir?', rehberAyar: 'Hedefimi nasıl değiştiririm?', rehberBeden: 'Beden kartlarını aç',
  olcuGir: 'Yeni ölçü gireceğim',
  saglik: 'İlaç kullanıyorum', nasilsin: 'Nasılsın?', saka: 'Şaka yap', yapayZeka: 'Yapay zekâ mısın?', gizlilik: 'Verilerim nerede?', yardim: 'Neler yapabilirsin?',
  ...Object.fromEntries(Object.entries(B.ORNEK).filter(([k]) => !(k in ALAN))),
};
Object.assign(KELIMELER, K.KELIMELER); Object.assign(ALAN, K.ALAN); Object.assign(ORNEK, K.ORNEK); // 118/anlama: yeni niyetler (GUNDELIK'ten önce)
for (const [k, l] of Object.entries(S.EK_KELIMELER)) { const o = KELIMELER[k] || []; KELIMELER[k] = [...o, ...l.filter(([x]) => !o.some(([y]) => y === x))]; } // 118/anlama: eş anlamlılar ve soru kalıpları (aynı anahtar iki kez sayılmaz)
B.sozlugeEkle(Object.values(KELIMELER).flatMap((l) => l.map(([k]) => k)));

// Bilinmeyen sorudan yakalanabilen ipucu: [kök, konu adı, yakın konu cümlesi (varsa)]
// İnternet isteyen ya da alan dışı konular: dürüst ve sevimli tam cevap (KONU); d: günün durumu
const KONU = [
  [/(^| )(futbol|mac|maci|maclar|skor|galatasaray|fenerbahce|besiktas|trabzon|basketbol|lig)/, () => 'Maç skorlarına bakamıyorum, internete çıkmıyorum. Ama maç boyunca kanepede çekirdek yerine bir kâse cacık iyi gider.'],
  [/(^| )(dolar|euro|borsa|altin|faiz|kripto|bitcoin|doviz)/, (d) => `Piyasaları bilemem, internete bakmıyorum. ${!d.kayit && !d.ogrenme && d.kalan > 0 ? `Benim bildiğim tek borsa kalori borsası: bugün ${kcal(d.kalan)} artıdasın.` : 'Benim borsam senin su ve öğün kayıtların.'}`],
  [/(^| )(siyaset|politika|secim|parti|cumhurbaskan|hukumet|milletvekil)/, () => 'Siyasete hiç girmem; ben senin sağlığına odaklıyım. Bu konuda başka bir kaynak daha iyi olur.'],
  [/(^| )(film|dizi|netflix|sinema|sarki|muzik|kitap|roman)/, () => 'Film ve müzik önerisi benim alanım değil, internete de bakmıyorum. Ama dizi izlerken yanına bir bardak su koyarsan seni tebrik ederim.'],
  [/(^| )(ask|asik|sevgili|kiz arkadas|erkek arkadas|flort|ayrildim|ayrilik)/, () => 'Gönül işlerinde iyi bir danışman değilim. Ama birlikte yürüyüşe çıkmak hem ilişkiye hem adımlara iyi gelir.'],
];
const IPUCU = [
  [/(futbol|mac|galatasaray|fenerbahce|besiktas|trabzon|basketbol|lig)/, 'maçlar', null],
  [/(dolar|euro|borsa|altin|faiz|kripto|bitcoin|maas|kira)/, 'para ve piyasa', null],
  [/(film|dizi|netflix|sinema|oyuncu)/, 'film ve diziler', null],
  [/(politika|secim|siyaset|parti|baskan|hukumet)/, 'siyaset', null],
  [/(araba|otomobil|trafik|benzin)/, 'arabalar', 'Yürüyerek gidebileceğin kısa yollar günlük adımını artırır.'],
  [/(kedi|kopek|hayvan)/, 'evcil hayvanlar', 'Köpek gezdirmek bile güzel bir yürüyüş sayılır.'],
  [/(tatil|otel|ucak|bilet|seyahat)/, 'seyahat', 'Tatilde de tek bir şey yazmak serini sürdürür.'],
  [/(matematik|odev|sinav|ders|okul|universite)/, 'dersler', null],
  [/(sarki|muzik|sarkici|konser|playlist)/, 'müzik', 'Hareketli bir şarkıyla 10 dakika yürüyüş iyi bir başlangıç.'],
  [/(oyun|playstation|bilgisayar oyunu)/, 'oyunlar', null],
  [/(uyku|uyumak|uykusuzluk|kabus|ruya)/, 'uyku', 'Az uyuyunca iştah artar; düzenli uyku kilo vermeyi kolaylaştırır.'],
  [/(kitap|roman|okumak)/, 'kitaplar', null],
  [/(^| )(is|isim|isimde|iste|isyeri[a-z]*|patron[a-z]*|toplanti[a-z]*|mesai[a-z]*|kariyer|maas[a-z]*)( |$)/, 'iş hayatı', 'Yoğun iş günlerinde öğünü önceden yazmak işi kolaylaştırır.'],
  [/(^| )(kod|yazilim|program|javascript|python)/, 'yazılım', null],
  [/(^| )(sac|cilt|makyaj|parfum)/, 'bakım', 'Su içmek cilde de iyi gelir.'],
  [/(alkol|bira|sarap|raki)/, 'alkol', 'Alkollü içeceklerin de kalorisi var; içtiysen öğün gibi yazabilirsin.'],
  [/(sigara|nikotin)/, 'sigara', null],
];
const ZAMAN = [[/(^| )yarin( |$|a|da|ki)/, 'yarin'], [/(^| )dun( |$|ku)/, 'dun'], [/(^| )(bu hafta|haftaya|hafta)( |$)/, 'hafta']];
// Zamanla tekrar sorulabilen niyetler ("peki ya yarın?")
const ZAMANLI = new Set(['kalanKalori', 'su', 'ogunDurum', 'bugunNe', 'tarifOner', 'protein', 'kiloTrend']);
const TEKRARLI = new Set(['saka', 'birSeySoyle', 'tarifOner', 'ogunFikri', 'ders', 'fikra', 'bilmece', 'bilmeceCevap']);
// Öneriden sonra "neden?": son önerinin gerekçesi (bağlamda neden kaydı varsa; yoksa beden motorunun "neden" niyeti)
const NEDEN_SORU = /^(peki )?(neden|niye|nicin|neden ki|niye ki|neden bunlar|neden bunu|neden bu|niye bunlar|niye bunu|bunlari neden|bunu neden|neden onerdin|niye onerdin|neden bunlari onerdin|neden bunu onerdin|bunu neden onerdin|bunlari neden onerdin|gerekcen ne|gerekce|neden boyle|neden oyle|nedenini acikla|nedenini soyle)$/;
const ONAY = new Set(['tamam', 'tmm', 'ok', 'okey', 'peki', 'olur', 'evet', 'he', 'hi hi', 'aynen', 'anladim', 'tamamdir', 'oldu', 'iyi', 'guzel', 'super', 'harika']);
// Beden motorundan Mebra'ya alınan genel niyetler (ortak: selam, kimsin…); geri kalan beden niyetleri beden motorunda
const BEDEN_GENEL = new Set(['selam', 'tesekkur', 'veda', 'kimsin', 'yardim', 'yapayZeka', 'gizlilik', 'alakasiz', 'karsilama', 'temizle', 'belirsiz', 'anlasilmadi', 'hamile']);
// Gündelik ve güvenlik niyetleri bir varlık (marka, beden) yüzünden beden motoruna kaymaz
const GUNDELIK = new Set(Object.keys(ALAN).filter((k) => ALAN[k] === 'sohbet' || ALAN[k] === 'guvenlik'));

// ---------- 2. Anlama ----------
export function puanla(v) {
  const p = {};
  for (const [niyet, l] of Object.entries(KELIMELER)) {
    let x = 0;
    for (const [k, w] of l) x += S.anahtarPuani(v, k, w); // kesin eşleşme tam puan; ifadede yazım hatası bir eksik
    if (x) p[niyet] = x;
  }
  const n = v.n;
  const ek = (k, w) => { p[k] = (p[k] || 0) + w; };
  // Ayrımlar (aynı kelimeyi paylaşan niyetler)
  if (p.kacKalori && besinBul(n)) ek('kacKalori', 3);
  if (p.kacKalori && p.kalanKalori && /(kaldi|kalan|yedim|hedef)/.test(n)) p.kacKalori -= 4;
  if (p.protein && p.kacKalori && besinBul(n)) p.protein -= 3;
  if (p.su && p.suTutma && /(tut|odem|arttim|artti)/.test(n)) p.su -= 3;
  if (p.su && p.rehberSu && /(ekle|nasil|boyu)/.test(n)) p.su -= 3;
  if (p.su && p.sodyum && !/(su ic|suyum|bardak|litre)/.test(n)) p.su = Math.max(0, p.su - 2);
  if (p.su && /(^| )su (an|anda|sira|kadar|gun|soru|konu|ise|is|yemek|kac)( |$)/.test(n)) p.su -= 2; // "şu an", "şu soru"
  if (p.saat && /(kac saat|saat kac kalori|saatte)/.test(n) && !/saat kac( |$)/.test(n)) p.saat -= 3;
  if (p.gun && !/(gunlerden|tarih|ayin|hangi gun|ne gunu|aydayiz)/.test(n)) p.gun = Math.max(0, p.gun - 2);
  if (p.hava && /(havasi|hava gibi|havadan sudan)/.test(n)) p.hava -= 3;
  if (p.kiloTrend && p.hedefTarih && /(hedef|ulas|ne zaman|kaldi)/.test(n)) p.kiloTrend -= 3;
  if (p.kiloTrend && p.durgunluk && /(vermiyor|durdu|dusmuyor|inmiyor|veremiyor|degismiyor|plato)/.test(n)) p.kiloTrend -= 4;
  if (p.kiloTrend && p.suTutma && /(artti|arttim|cikti|aldim|yuksel)/.test(n)) p.kiloTrend -= 4;
  if (p.kiloTrend && p.rehberTarti && /(gir|ekle|yaz|nasil)/.test(n)) p.kiloTrend -= 3;
  if (p.haftalikOrt && (p.kiloTrend || p.kalanKalori) && !/(ortalama|haftalik|bu hafta|gecen hafta|haftam|haftada)/.test(n)) delete p.haftalikOrt;
  if (p.taban && p.kalanKalori && !/(neden|niye|az|1500|1200|taban|ac kal|atla|hizli)/.test(n)) p.taban -= 4;
  if (p.makro && /(^| )yag( |$)/.test(n) && !/(makro|karb|lif|yag yemeli|yag nedir|yag ne)/.test(n)) p.makro -= 3; // "yağ yakmak" ayrı
  if (p.moral && p.kriz) p.moral -= 4;
  if (p.moral && /(sismanim|cirkinim|kendimi begenmiyorum)/.test(n)) ek('moral', 1);
  if (p.tatliCekti && p.kacKalori && besinBul(n)) p.tatliCekti -= 4;
  if (p.tatliCekti && p.tarifOner && /tarif/.test(n)) p.tatliCekti -= 3;
  if (p.acim && p.tarifOner) p.acim -= 2;
  if (p.yorgun && p.veda && /(yatiyorum|uyuyorum)/.test(n) && !/(yorgun|yoruldum)/.test(n)) p.yorgun -= 3;
  if (p.selam && (p.nasilsin || p.neYapiyorsun)) p.selam -= 3;
  if (p.zorGun && p.kalanKalori && /(kaldi|kalan)/.test(n)) p.zorGun -= 3;
  if (p.hakaret && p.sevgi) p.hakaret -= 3;
  if (p.hakaret && /(saka|fikra)/.test(n)) p.hakaret -= 3;
  if (p.hakaret && /(^| )mal( |$)/.test(n) && /(mal varligi|mallar|esya)/.test(n)) delete p.hakaret;
  if (p.rehberHareket && p.rehberTarti) p.rehberHareket -= 2;
  if (p.rehberHareket && /(adim|yuruyus|egzersiz|antrenman)/.test(n) && !/(ekle|gir|yaz|nasil|kac adim|adim sayar|adimlarim)/.test(n)) p.rehberHareket -= 2;
  if (p.rehberAyar && p.hedefTarih && /(ne zaman|ulas|kaldi)/.test(n)) p.rehberAyar -= 4;
  if (p.saglik && p.hamile) p.saglik -= 4;
  if (p.saglik && /(kas agri|agri kesici)/.test(n)) ek('saglik', 1);
  if (p.yapayZeka && p.gercekMisin) p.yapayZeka -= 2;
  if (p.kimsin && p.kimYapti) p.kimsin -= 3;
  if (p.gizlilik && p.rehberYedek && /(yedek|tasi|telefon degis)/.test(n)) p.gizlilik -= 3;
  if (p.ogunFikri && p.tarifOner && /(tarif|pisir)/.test(n)) p.ogunFikri -= 2;
  if (p.ogunDurum && p.kalanKalori && /(kac kalori|kcal)/.test(n)) p.ogunDurum -= 3;
  if (p.iyiyim && (p.moral || p.yorgun || p.nasilsin)) p.iyiyim -= 4; // "iyi değilim", "iyiyim, sen nasılsın" ayrımı
  if (p.iyiyim && /(iyi degil|degilim)/.test(n)) delete p.iyiyim;
  // 118/anlama ayrımları
  if (p.iyiyim && p.tesekkur && !p.nasilsin) p.tesekkur = Math.min(p.tesekkur, p.iyiyim - 1); // "iyiyim tşk"
  if (p.seri && /(^| )serif/.test(n)) delete p.seri; // "sabah şerifleriniz"
  if (p.nasilsin && /(^| )gidiyorum( |$)/.test(n)) p.nasilsin -= 6; // "nasıl gidiyorum" ilerleme sorusu
  if (p.olcuGir && /(nasil|nereden|nereyi)/.test(n) && !/(gir|kaydet|ekle|yaz)/.test(n)) p.olcuGir -= 4; // "nasıl ölçerim" beden rehberinde
  // Tek kelimelik mesaj: anahtarın kendisi ise niyet kesin ("su", "protein", "tdee")
  if (v.t.length === 1) for (const [niyet, l] of Object.entries(KELIMELER)) if (p[niyet] && p[niyet] < ESIK && l.some(([k]) => typeof k === 'string' && k === v.t[0])) p[niyet] = ESIK;
  for (const k of Object.keys(p)) if (p[k] <= 0) delete p[k];
  return p;
}

// 118/anlama: bağlam takibi. Bağlam küçük kalır: son tarif (tarif), son besin (besin, yalnız bir tur), son niyet,
// son öneri listesi (tarifBekleyen) ve son teklif (teklif: { evet, hayir? }, yalnız bir tur).
const OGUNLU = new Set(['tarifOner', 'ogunFikri', 'tarifTur', 'tarifDetay', 'tarifBaska', 'tarifRed', 'tarifHafif', 'tarifKalori', 'tarifEkle']);
function baglamTakibi(v, b) {
  const n = v.n;
  if (!n) return null;
  if (b.besin && S.ZAMIR_EKLE.test(n)) return { niyet: 'besinEkle', besinId: b.besin };
  if (b.tarif && S.ZAMIR_EKLE.test(n)) return { niyet: 'tarifEkle', k: b.tarif };
  if (b.besin && S.ZAMIR_KALORI.test(n)) return { niyet: 'kacKalori', besinId: b.besin };
  if (b.tarif && OGUNLU.has(b.niyet) && S.ZAMIR_KALORI.test(n)) return { niyet: 'tarifKalori', k: b.tarif };
  if (b.tarif && S.ZAMIR_TARIF.test(n)) return { niyet: 'tarifDetay', ac: b.tarif };
  if (S.DAHA_HAFIF.test(n) && v.t.length <= 7 && (b.tarifBekleyen?.oneriler?.length || (b.tarif && OGUNLU.has(b.niyet)))) return { niyet: 'tarifHafif' };
  if (OGUNLU.has(b.niyet) && v.t.length <= 4 && S.OGUN_KELIME.test(n) && (S.TAKIP_BAS.test(n) || v.t.length <= 2) && !/(kac|kalori|kcal|yedim|ictim)/.test(n)) {
    return { niyet: b.niyet === 'ogunFikri' && /(kahvalti|ara ogun)/.test(n) ? 'ogunFikri' : 'tarifOner' };
  }
  { const x = K.bilmeceTakip(v, b); if (x) return x; } // bilmeceden sonra: cevap, ipucu, pes ya da kısa tahmin
  if (b.teklif?.evet && CEVAP[b.teklif.evet] && S.EVET_KISA.test(n)) return { niyet: b.teklif.evet, ...(b.teklif.ek || {}) };
  if (b.teklif && S.HAYIR_KISA.test(n)) return { niyet: b.teklif.hayir && CEVAP[b.teklif.hayir] ? b.teklif.hayir : 'teklifRed' };
  return null;
}

// Beden motorunun niyet kararı ile Mebra'nınki birleşir. Döner: { niyet, puan, adaylar, v, motor: 'mebra'|'beden', takip, zaman }
export function anla(metin, baglam = {}, s = store.get()) {
  const ham = String(metin ?? '');
  const adsiz = ` ${ham} `.replace(new RegExp(`([\\s,.!?])${ASISTAN_ADI}(?=[\\s,.!?'’])('?[a-zçğıöşü]{0,3})?`, 'giu'), '$1 ').trim();
  const v = B.varliklar(adsiz, []);
  { const z = S.normalle(v); v.n = z.n; v.t = z.t; } // 118/anlama: kısaltma (slm, kç, bi), emoji, tekrar harf, ağız, bitişik soru eki
  const zaman = ZAMAN.find(([re]) => re.test(v.n))?.[1] || null;
  if (!adsiz.replace(/[\s,.!?]/g, '') && ham.trim()) return { niyet: 'selam', puan: ESIK, adaylar: [], v, motor: 'mebra', takip: false, zaman };
  const p = puanla(v);
  const sirali = Object.entries(p).sort((a, b) => b[1] - a[1]);
  let [niyet, puan] = sirali[0] || [null, 0];
  // Güvenlik önce: kendine zarar sinyali her şeyin önünde
  if (p.kriz >= ESIK) return { niyet: 'kriz', puan: p.kriz, adaylar: sirali, v, motor: 'mebra', takip: false, zaman };
  // "Trendyol tişört bedenim ne": marka adı ve kendi bedeni birlikte açıkça geçiyorsa beden motoru (ürün araması ve "trend" araya girmesin)
  if (v.t.length <= 7 && /(^| )(bedenim|beden giyerim|kac beden)( |$)/.test(v.n)) { const ba = B.anla(markaDuzelt(adsiz), baglam.b || {}, [...new Set(tumTablolar(s).map((t) => t.marka))]); if (ba.v?.markalar?.length && ba.niyet === 'markaBeden') return { niyet: ba.niyet, puan: ba.puan, adaylar: sirali, v, motor: 'beden', takip: false, zaman, ba }; }
  const sonuc_ = (niyet, ek = {}) => ({ niyet, puan: ESIK, adaylar: sirali, v, motor: 'mebra', takip: true, zaman, ham: adsiz, ...ek });
  // 120/mebran gece: kimlik ve gündelik sohbet ("Neden adın bu?", "insan mısın", "günün sözü") beden motorunun "neden"ine düşmesin
  if (!(p.yemeSinyali >= ESIK)) { const e = SH.erkenNiyet(v.n); if (e?.yonlendir) return { ...anla(e.yonlendir, baglam, s), yonMetin: e.yonlendir }; if (e) return sonuc_(e.niyet, { takip: false, ...e }); }
  // ==== 119/mebran-plan ==== rutin kurma görüşmesi (tanışma düzeninde): başlatma, kart düğmesi, cevap, geç, ara verme.
  // Başka bir soru (yazarak kayıt, eylem, oyun, sağlık, plan sorusu) gelirse null: görüşme bekler. Yeme sinyalinde yok.
  const planDisari = () => !!(kayitCumlesi(ham, v.n) && yazarakKalemler(adsiz).kalemler.length) || !!EY.eylemNiyeti(adsiz, { varliklar: (m) => B.varliklar(m, []) }) || !!oyunNiyeti(v, {}, s) || !!SG.saglikNiyeti(v.n, {}, {}) || !!P.planNiyeti(v, {}, s);
  if (!(p.yemeSinyali >= ESIK)) { const x = P.rutinNiyeti(v, baglam, s, { ham: adsiz, niyet, puan, esik: ESIK, disari: planDisari }); if (x) return { ...x, puan: ESIK + 1, adaylar: sirali, v, motor: 'mebra', takip: false, zaman }; }
  // ==== 118/diyetisyen ==== görüşme: başlatma, cevap, geç, ara verme; başka bir soru gelirse null (görüşme bekler)
  // 1.18: oyun ve sağlık istekleri de (disari) görüşmenin araya girenidir; görüşme bekler
  if (!(p.yemeSinyali >= ESIK)) { const x = D.gorusmeNiyeti(v, baglam, s, { niyet, puan, esik: ESIK, ham: adsiz, disari: () => !!(kayitCumlesi(ham, v.n) && yazarakKalemler(adsiz).kalemler.length) || !!EY.eylemNiyeti(adsiz, { varliklar: (m) => B.varliklar(m, []) }) || !!oyunNiyeti(v, {}, s) || !!SG.saglikNiyeti(v.n, {}, {}) || !!P.planNiyeti(v, {}, s) }); if (x) return { ...x, puan: ESIK + 1, adaylar: sirali, v, motor: 'mebra', takip: false, zaman }; }
  // Dışarıda yemek kartında bir seçime dokunuldu: onay kartı (kendiliğinden yazılmaz)
  if (baglam.disaridaSec && MEKANLAR[baglam.disaridaSec.m]) return sonuc_('disaridaSecim', { takip: false, secim: baglam.disaridaSec });
  // "Neden?" çipi (cevabın altındaki düğme gerekçeyi getirir) ya da öneriden hemen sonra yazılan "neden?"
  if (baglam.nedenZorla || (baglam.neden && NEDEN_SORU.test(v.n))) return sonuc_('nedenOneri', { takip: false });
  // Gerekçesi olan bir öneri yokken tek başına "neden?": beden motorunun marka cevabına düşmesin (beden sohbetinin içindeyse oraya)
  if (!baglam.neden && NEDEN_SORU.test(v.n) && (!baglam.niyet || CEVAP[baglam.niyet])) return sonuc_('nedenYok', { takip: false });
  { const x = oyunNiyeti(v, baglam, s); if (x) { const { tur, ...y } = x; return sonuc_(x.niyet, { takip: false, ...y, oyunTur: tur }); } } // 118/oyun: kart düğmesi, turdaki cevap ya da oyun isteği
  // ==== 120/mebran ==== senaryo adımları (js/mebraSenaryo.js; "Bunların en proteinlisi hangisi?", "Davetten önce ne yesem?"),
  // katkı kodu ("E471 nedir") ve ürün içeriği ("<ürün> içinde ne var", "palm yağı var mı"; js/mebraIcerik.js). Kriz yukarıda önce
  // gelir; yeme bozukluğu sinyalinde yok. Tatlı isteğinin ardından "kalan kalorime ne sığar" tatlı türünde süzülür.
  if (!(p.yemeSinyali >= ESIK)) {
    // 120/mebran gece (js/mebraSohbet.js): akış devamı (netleştirme sorusunun cevabı, menü görüşmesi), kimlik ve sohbet,
    // ekran anlatımı ve tur, sohbetle plan. Eski niyet adları korunur ("ne yesem" tarifOner, "kilo veremiyorum" durgunluk).
    const sh = SH.sohbetNiyeti(v.n, baglam, { kayit: kayitModu(s.profil) });
    if (sh?.yonlendir) return { ...anla(sh.yonlendir, { ...baglam, akis: null }, s), yonMetin: sh.yonlendir };
    if (sh) return sonuc_(sh.niyet, { takip: false, ...sh });
    if (baglam.niyet === 'tatliCekti' && /(kalan|kalorime|kaloriye|kalanima|bugune)/.test(v.n) && /(sigar|sigan|uygun|ne yesem)/.test(v.n)) {
      return sonuc_('urun', { takip: false, urun: { tur: 'filtre', urunTur: U.turBul('tatlı'), kalan: true, sinir: null, ozellik: null, enAz: false, hafif: false } });
    }
    // Son önerilen markasız besin ("Mısır yerine ne alayım?" → leblebi): "bunu ara öğüne ekle" onay kartıyla
    const sonBesin = baglam.besin && baglam.niyet === 'senaryo' && !/(^| )(kac|kalori|kcal|ne kadar)( |$)/.test(v.n) && /^(peki )?(bunu|onu|sunu)( [a-z ]+)? (ekle|ekler misin|yaz|kaydet)( lutfen)?$/.test(v.n) ? FOODS.find((f) => f.id === baglam.besin && !f.marka) : null;
    if (sonBesin) return { niyet: 'yazKayit', puan: ESIK + 1, adaylar: sirali, v, motor: 'mebra', takip: false, zaman, kayitR: { kalemler: [U.ekleKalemi(sonBesin, v.n)], su: 0, bilinmeyen: [], ogun: U.ogunOf(v.n) } };
    const sn = SN.senaryoNiyeti(v.n, baglam);
    if (sn) return sonuc_(sn.niyet, { takip: false, ...sn.ek });
    const kod = IC.katkiSorusu(v.n);
    if (kod) return sonuc_('katki', { takip: false, katki: kod });
    const ic = IC.icerikNiyeti(v.n, baglam);
    if (ic) return sonuc_('urunIcerik', { takip: false, icerik: ic });
  }
  // ==== /120/mebran ====
  // ==== 119/mebran-plan ==== plan koçu niyetleri (planın varsa kişisel; yoksa "planını ekleyelim" cevabı) ve plan alanının
  // güçlü bilgi konuları (HDL'yi yükseltmek, ferritin ile demir, B12 biçimleri; sağlık modülünden önce, eylem değilse)
  if (!(p.yemeSinyali >= ESIK)) {
    const x = P.planNiyeti(v, baglam, s);
    if (x) return sonuc_(x.niyet, { takip: false, ...x });
    const bk = BL.bilgiKarari(v.n, p, { esik: ESIK });
    if (bk && BL.konu(bk.id)?.alan === 'plan' && !EY.eylemNiyeti(adsiz, { varliklar: (m) => B.varliklar(m, []) })) return sonuc_('bilgi', { takip: false, bilgi: bk });
  }
  // ==== 118/saglik ==== kontroller, testler, uyarı işaretleri, ilaç ve takviye bilinci (js/mebraSaglik.js). Kriz yukarıda önce
  // gelir; yeme bozukluğu sinyali kendi destek cevabında kalır; tek başına "hamileyim" hamile niyetinde kalır.
  if (!(p.yemeSinyali >= ESIK)) {
    const x = SG.saglikNiyeti(v.n, baglam, { hamile: p.hamile >= ESIK });
    // Birleşim kuralı (1.18): beslenme sorusu ("tansiyon için beslenme", "gizli şeker", "B12 nelerde") bilgi bankasına; test,
    // kontrol, uyarı ve ilaç bilinci sağlığa. Acil işaret ve kayıt (Kontrollerim) her zaman sağlıkta kalır.
    const bk = x && x.niyet === 'saglikBilgi' && !x.acil && !SG.ACIL_KONULAR?.has?.(x.konu) ? BL.bilgiKarari(v.n, p, { esik: ESIK }) : null;
    // Ortak konularda (vitamin, bel, tiroid, takviye, detoks…) sağlık sahibidir; bilgi bankası yalnız beslenme ve formül sorusunu alır
    const bilgiyeBirak = bk && /(beslen|diyet|yemeli|yemek|nelerde|hangi (besin|yiyecek)|kaynaklari|gizli seker|seker adlari|glukoz|surup|yumurta|nasil hesaplan|formul)/.test(v.n) && !/(test|tahlil|tetkik|olcum|olcul|tarama|kontrol|belirti|kac olmali|hastasiyim|hastaligim)/.test(v.n);
    if (x && !bilgiyeBirak) return sonuc_(x.niyet, { takip: false, sg: x });
  }
  // ==== /118/saglik ====
  // 118/anlama bağlam takibi: zamir ve eksiltili sorular son konuya bağlanır ("onun tarifi?", "bunu ekle", "kaç kalori o?",
  // "daha hafifi var mı?", "peki ya akşam?"); son öneriye "evet/hayır" o öneriye cevaptır (teklif)
  // 17 Aralık: markalı ve kafe zinciri ürünleri (js/mebraUrun.js). Yeme sinyalinde yok; "yedim" cümlesi kayıtta kalır.
  // "Şunu akşama ekle": yazarak kayıt onay kartı (kaydetmeden önce kullanıcı dokunur)
  if (!(p.yemeSinyali >= ESIK) && !(/(^| )(yedim|ictim|yedik|ictik|tukettim|atistirdim|yemistim|icmistim)( |$)/.test(v.n) && !/(^| )(kac|mi|mu|ne kadar)( |$)/.test(v.n))) {
    const u = U.urunNiyeti(v.n, baglam, adsiz);
    if (u?.tur === 'ekle') return { niyet: 'yazKayit', puan: ESIK + 1, adaylar: sirali, v, motor: 'mebra', takip: false, zaman, kayitR: { kalemler: [U.ekleKalemi(u.b, v.n)], su: 0, bilinmeyen: [], ogun: U.ogunOf(v.n) } };
    // Belirgin bir ürün adı yoksa bilgi bankasının güçlü konusu önce ("protein bar kilo aldırır mı")
    if (u && (u.tur !== 'deger' || !u.guclu) && u.tur !== 'kars' && u.tur !== 'filtre' && BL.bilgiKarari(v.n, p, { esik: ESIK })) { /* bilgi yoluna devam */ } else if (u) return sonuc_('urun', { takip: false, urun: u });
  }
  { const x = baglamTakibi(v, baglam); if (x) return sonuc_(x.niyet, x); }
  // 1.17 (117/beden): hedef kıyafet ("Hedefim M beden gömlek"), beden motorundan ve kilo hedefinden önce
  if (!(p.yemeSinyali >= ESIK)) { const x = A.hedefNiyeti(v, s); if (x) return { ...x, puan: ESIK + 1, adaylar: sirali, v, motor: 'mebra', takip: false, zaman }; }
  { const x = A.ruhNiyeti(v, baglam); if (x) return { ...x, puan: ESIK + 1, adaylar: sirali, v, motor: 'mebra', takip: false, zaman }; } // 1.17 ruh hâli
  // 118/anlama: "bir günde 1 kilo arttım" su tutma sorusudur, 1 kg tartı kaydı değil
  if (!(p.yemeSinyali >= ESIK) && !(p.suTutma >= 10)) { const x = EY.eylemNiyeti(adsiz, { varliklar: (m) => B.varliklar(m, [...new Set(tumTablolar(s).map((t) => t.marka))]) }); if (x) return { ...x, puan: ESIK + 1, adaylar: sirali, v, motor: 'mebra', takip: false, zaman }; } // 118/eylem
  // Yazarak kayıt ("2 yumurta 1 simit yedim", "akşam mercimek çorbası içtim"): onay kartıyla; soru kayıt sayılmaz
  if (!(p.yemeSinyali >= ESIK) && kayitCumlesi(ham, v.n)) {
    const r = yazarakKalemler(adsiz);
    if (r.kalemler.length) return { niyet: 'yazKayit', puan: ESIK + 1, adaylar: sirali, v, motor: 'mebra', takip: false, zaman, kayitR: r };
  }
  // Mini dersler (js/mebraDers.js): "bana bir şey öğret", "bugünün dersi", "mini ders", "tuz dersi"; dersin ardından "devamı"
  if (K.ogretIstegi(ham)) return sonuc_('ogret', { takip: false }); // "Mebra'ya öğret": anlaşılmayanlar listesi (ders değil)
  if (baglam.ders && DERS_DEVAM.test(v.n)) return sonuc_('dersDevam', { takip: false });
  if (!/(^| )tarif/.test(v.n) && !TARIF_ISTEK.test(v.n)) { const di = dersIstegi(v.n); if (di) return sonuc_('ders', { takip: false, ders: di }); }
  // ==== 118/bilgi: karşılaştırma ("muz mu elma mı", "ayran mı kola mı"): iki besin foods.js'ten yan yana ====
  if (!(p.yemeSinyali >= ESIK)) { const kr = BL.karsilastirmaBul(v.n, besinBul); if (kr) return sonuc_('karsilastir', { takip: false, kars: kr }); }
  // ==== /118/bilgi ====
  // Dışarıda yemek ("kebapçıdayım, ne yesem", "restorandayım", "fast food yiyeceğim"): mekân türüne göre hafif seçimler.
  // Kalori ve tarif soruları buraya gelmez ("Adana kebap kaç kalori", "kebap tarifi"); mekân sorulduysa tek kelime yeter.
  // Geçmiş zaman ("kebapçıda adana yedim"): yemek tanındıysa yukarıda yazarak kayda gitti; tanınmadıysa o mekânın
  // seçimleri "ne yedin?" diye gösterilir (dokununca onay kartı). Mekânsız geçmiş zaman dışarıda moduna gitmez.
  if (!KALORI_SORU.test(v.n) && !TARIF_ISTEK.test(v.n)) {
    const gecmis = kayitCumlesi(ham, v.n);
    const mekan = mekanBul(v.n, { gevsek: baglam.bekleyen === 'disarida' && v.t.length <= 3 });
    if (gecmis ? mekan : (mekan || disaridaCumlesi(v.n))) return sonuc_('disarida', { mekan, takip: false, gecmis });
  }
  // ==== 118/sorular ====
  // Örnek ve hazır sorular (js/mebraSorular.js) yanlış niyete düşmesin: "Ne pişireyim?" Pişi tarifini açıyordu, "Ne zaman
  // tartılmalıyım?" beden takvimine, "Hareket nasıl eklenir?" bilinmeyene, "Hedefimi nasıl değiştiririm?" hedef tarihine gidiyordu.
  {
    const yon = (n) => ({ niyet: n, puan: ESIK + 1, adaylar: sirali, v, motor: 'mebra', takip: false, zaman });
    if (/^(peki |bugun |aksama |ogleye |aksam |ogle )?ne (pisireyim|pisirsem|pisirelim|pisirebilirim)( bugun| aksama| ogleye)?$/.test(v.n)) return yon('tarifOner');
    if (/(^| )(ne zaman|kac kez|kac kere|ne siklikla|hangi saatte|haftada kac) tartil/.test(v.n)) return yon('rehberTarti');
    if (/(^| )(hareket|hareketi|egzersiz|egzersizi|spor|sporu|yuruyus|yuruyusu|antrenman|antrenmani) (nasil|nereden) (eklenir|eklerim|girilir|girerim|yazarim|yazilir)( |$)/.test(v.n)) return yon('rehberHareket');
    if (/(^| )(hedefimi|hedefi|hedef kilomu|ismimi|adimi|temayi) (nasil|nereden) (degistiririm|degistirilir|degistirebilirim)( |$)/.test(v.n)) return yon('rehberAyar');
  }
  // ==== /118/sorular ====
  // ==== 118/bilgi: bilgi bankası (js/mebraBilgi.js). Güçlü ve özgül eşleşme mevcut genel niyetlerden önce gelir; kavram
  // niyetleri (kalori, açık, TDEE, BMR, taban, makro, sodyum, su tutma, durgunluk) ve güvenlik korunur (BL.bilgiKarari) ====
  // ==== 119/bilgi: "daha fazla anlat": konunun ayrıntısı (d) varsa ve henüz gösterilmediyse önce o, yoksa sıradaki konu ====
  if (baglam.niyet === 'bilgi' && baglam.bilgi && !baglam.bilgiDetay && /^(daha fazla|daha fazla anlat|daha fazlasi|devami|devamini anlat|devam et|devam|daha|ayrinti ver|ayrintili anlat|biraz daha anlat|biraz daha|anlatmaya devam)$/.test(v.n) && BL.bilgiCevabi(baglam.bilgi, s, { detay: true })) return sonuc_('bilgi', { takip: true, bilgi: { id: baglam.bilgi, detay: true } });
  if (baglam.niyet === 'bilgi' && baglam.bilgi && /^(daha fazla|daha fazla anlat|daha fazlasi|devami|devamini anlat|devam et|ayrinti ver|ayrintili anlat|biraz daha anlat|biraz daha|anlatmaya devam)$/.test(v.n)) { const y = BL.sonrakiKonu(baglam.bilgi); if (y) return sonuc_('bilgi', { takip: true, bilgi: { id: y.id } }); }
  // ==== /119/bilgi ====
  if (baglam.niyet === 'bilgi' && baglam.bilgi && /^(baska|bir tane daha|bi tane daha|baska bir bilgi|baska bilgi|baska bir sey soyle|devam|daha|bir daha)$/.test(v.n)) { const y = BL.sonrakiKonu(baglam.bilgi); if (y) return sonuc_('bilgi', { takip: true, bilgi: { id: y.id } }); }
  // Markalı ürünün kalorisi ("bir paket eti cin kaç kalori") etiket konusuna değil besin kartına gider
  const urunKalori = /(^| )(kac kalori|kac kcal|kalorisi|kalori kac)( |$)/.test(v.n) && markaliBul(v.n);
  { const bk = !urunKalori && BL.bilgiKarari(v.n, p, { esik: ESIK }); if (bk) return sonuc_('bilgi', { takip: false, bilgi: bk }); }
  // ==== /118/bilgi ====
  // Tarif isteği ("kısır tarifi", "mercimek çorbası nasıl yapılır", "bunun tarifini ver"); kalori sorusu tarife gitmez
  const tb = baglam.tarifBekleyen;
  if (/(^| )baska (tur|cesit)/.test(v.n)) return sonuc_('tarifBaska', { turSor: true });
  // Önerilen tarifler bekleniyordu: "başka" → bir tur daha, "beğenmedim/hayır" → dürüst "yok", "evet/olur" → ilk öneri açılır
  if (tb && v.t.length <= 5 && !KALORI_SORU.test(v.n)) {
    if (/(^| )baska( |$)/.test(v.n) && !kategoriBul(v.n) && tb.oneriler?.length) return sonuc_('tarifBaska');
    if (RED.test(v.n)) return sonuc_('tarifRed');
    if (EVET.test(v.n) && tb.oneriler?.length) return sonuc_('tarifDetay', { ac: tb.oneriler[0] });
  }
  // Elimdeki malzemeler, yarının menüsü, alışveriş listesi (js/mebraMenu.js)
  if (!KALORI_SORU.test(v.n)) {
    if (MENU_ISTEK.alisveris.test(v.n)) return sonuc_('alisveris', { takip: false });
    if (MENU_ISTEK.yarin.test(v.n) || S.YARIN_MENU.test(v.n) || (/(^| )(baska menu|baska bir menu)( |$)/.test(v.n) && baglam.niyet === 'yarinMenu')) return sonuc_('yarinMenu', { takip: false });
    if (MENU_ISTEK.malzeme.test(v.n) && malzemeyleTarif(adsiz).malzemeler.length) return sonuc_('malzemeTarif', { takip: false });
  }
  // Tercih: "bunu sevmem", "mantı sevmem", "bunu beğendim" → hafızaya (sonraki önerilerde dışarıda / önde)
  const sevme = /(^| )(sevmem|sevmiyorum|sevmedim|hoslanmam|hoslanmiyorum|hoslanmadim|yemem|yemiyorum|begenmedim)( |$)/.test(v.n);
  const sev = !sevme && /(^| )(sevdim|begendim|bayildim|severim|seviyorum|cok guzeldi|cok lezzetliydi|harikaydi)( |$)/.test(v.n);
  if ((sev || sevme) && !(p.yemeSinyali >= ESIK) && !/(^| )(seni|sana)( |$)/.test(v.n)) {
    const bu = /(^| )(bunu|bunlari|bu|onu|bu tarifi|bu yemegi)( |$)/.test(v.n);
    const k = bu ? baglam.tarif : tarifEsle(v.n.replace(/(^| )(sevmem|sevmiyorum|sevmedim|hoslanmam|hoslanmiyorum|hoslanmadim|yemem|yemiyorum|begenmedim|sevdim|begendim|bayildim|severim|seviyorum)( |$)/g, ' ').trim());
    if (k) return sonuc_('tercih', { tercihK: k, tercihTur: sev ? 'sev' : 'sevme', takip: false });
  }
  if (!KALORI_SORU.test(v.n)) {
    const istek = TARIF_ISTEK.test(v.n);
    const tarifKelime = istek || /(^| )tarif/.test(v.n) || baglam.bekleyen === 'tarifDetay';
    const tam = tarifEsle(v.n);
    const kat = kategoriBul(v.n);
    // Adın tamamı geçiyorsa tarif doğrudan açılır ("kuru fasulye tarifi", "tavuk sote nasıl yapılır")
    if (tarifKelime && tam) return sonuc_('tarifDetay', { takip: false, puan: ESIK + 1 });
    // Yalnız yemeğin adı ("menemen", "kuru fasulye"): adın tamamı geçiyorsa türden önce tarif açılır
    const x0 = tam && v.t.length <= 4 && !(p.tarifOner >= 7) ? tarifAra(v.n)[0] : null; // "ne pişireyim" pişi tarifi değil
    if (x0 && x0.kapsam === 1 && x0.soruKapsam === 1) return sonuc_('tarifDetay', { takip: false });
    // Tür: "salata öner", "çorba tarifleri", "akşama salata", "başka salata öner"; tekil "X tarifi" türe gitmez (lazanya → benzerler)
    const gundelikGuclu = sirali.some(([k, x]) => GUNDELIK.has(k) && x >= 7) && !/(^| )(oner|tarif)/.test(v.n); // "tatlısın", "canım tatlı çekti"
    if (kat && !istek && !gundelikGuclu && (ONERI_ISTEK.test(v.n) || (v.t.length <= 3 && sadeceTur(v.n, kat))) && sadeceTur(v.n, kat) && !(p.kacKalori >= ESIK)) return sonuc_('tarifTur', { kat, takip: false });
    if (tarifKelime && (tarifAra(v.n).length || (istekAdi(adsiz) && !(p.tarifOner >= 8 && !tam)))) return sonuc_('tarifDetay', { takip: false });
    if (istek && !(p.tarifOner >= 7)) return sonuc_('tarifDetay', { takip: !!baglam.tarif });
  }
  const markalar = [...new Set(tumTablolar(s).map((t) => t.marka))];
  const bb = baglam.b || {};
  const ba = B.anla(markaDuzelt(adsiz), bb, markalar);
  const bedenOzel = ba.niyet && !BEDEN_GENEL.has(ba.niyet);
  // Beden niyeti: kesin puanla ya da varlıkla (marka, tür, beden, cm) gelen takip; gündelik/güvenlik niyeti güçlüyse Mebra'da kalır
  if (bedenOzel) {
    const bPuan = ba.takip ? ESIK : ba.puan;
    const guclu = niyet && (GUNDELIK.has(niyet) ? puan >= ESIK : puan > bPuan);
    if (!guclu && (bPuan >= ESIK || ba.takip)) return { niyet: ba.niyet, puan: bPuan, adaylar: sirali, v, motor: 'beden', takip: ba.takip, zaman, ba };
  }
  if (ba.niyet === 'hamile' && (!niyet || puan < ESIK)) { niyet = 'hamile'; puan = ESIK; }
  // Netleştirme bekleniyordu (ör. "Hangi yiyecek?"): cevap bekleyen niyete gider
  if (baglam.bekleyen && (!niyet || puan < ESIK + 1)) {
    if (baglam.bekleyen === 'kacKalori' && besinBul(v.n)) return { niyet: 'kacKalori', puan: ESIK, adaylar: sirali, v, motor: 'mebra', takip: true, zaman };
    if (baglam.bekleyen === 'tarifDetay' && tarifAra(v.n).length) return { niyet: 'tarifDetay', puan: ESIK, adaylar: sirali, v, motor: 'mebra', takip: true, zaman };
  }
  // Teklife "evet" ("Tarif ister misin?" → "olur"): teklif edilen niyet
  if (baglam.bekleyen && baglam.bekleyen !== 'kacKalori' && /^(evet|olur|tamam|isterim|olsun|hadi|tabii|tabi|ok|okey|peki|evet isterim|evet lutfen|hadi bakalim|neden olmasin|olur tabi|olur tabii|isterim tabi|goster)$/.test(v.n)) return { niyet: baglam.bekleyen, puan: ESIK, adaylar: sirali, v, motor: 'mebra', takip: true, zaman };
  // Kısa onay ("tamam", "ok", "peki", "olur"): sohbeti kibarca sürdürür
  if (v.t.length && v.t.length <= 2 && v.t.every((w) => ONAY.has(w))) return { niyet: 'onay', puan: ESIK, adaylar: sirali, v, motor: 'mebra', takip: false, zaman };
  // "Bir tane daha", "başka öner": önceki niyet yeniden (şaka, bilgi, tarif, öğün fikri)
  if (/^(bir tane daha|bi tane daha|baska bir tane|bir daha|baska|baska oner|baska bir sey oner|baska tarif|baskasi|daha|devam|bir tane daha soyle)$/.test(v.n) && TEKRARLI.has(baglam.niyet)) return { niyet: baglam.niyet, puan: ESIK, adaylar: sirali, v, motor: 'mebra', takip: true, zaman };
  if (niyet && puan >= ESIK) return { niyet, puan, adaylar: sirali, v, motor: 'mebra', takip: false, zaman };
  // Yalnız yemeğin adı ("menemen", "kuru fasulye"): adın tamamı geçiyorsa tarifi açılır
  if (v.t.length <= 4 && !KALORI_SORU.test(v.n) && !(p.tarifOner >= 7)) { const x = tarifAra(v.n)[0]; if (x && x.kapsam === 1 && x.soruKapsam === 1 && tarifEsle(v.n)) return { niyet: 'tarifDetay', puan: ESIK, adaylar: sirali, v, motor: 'mebra', takip: false, zaman }; }
  // Takip: "peki ya yarın?", "dün?" → önceki niyet zamanla; "peki pilav?" → önceki kalori sorusu
  if (zaman && ZAMANLI.has(baglam.niyet) && v.t.length <= 5) return { niyet: baglam.niyet, puan: ESIK, adaylar: sirali, v, motor: 'mebra', takip: true, zaman };
  // Zamanla kısa takip ama önceki konu zamanla sorulamıyor: yarın → günün planı, dün → dünün öğünleri
  if (zaman && v.t.length <= 4 && baglam.niyet && !niyet) return { niyet: zaman === 'dun' ? 'ogunDurum' : 'bugunNe', puan: ESIK, adaylar: sirali, v, motor: 'mebra', takip: true, zaman: zaman === 'hafta' ? null : zaman };
  if (baglam.niyet === 'kacKalori' && v.t.length <= 5 && besinBul(v.n)) return { niyet: 'kacKalori', puan: ESIK, adaylar: sirali, v, motor: 'mebra', takip: true, zaman };
  { const bk = BL.bilgiKarari(v.n, p, { gec: true, esik: ESIK }); if (bk) return { niyet: 'bilgi', puan: ESIK, adaylar: sirali, v, motor: 'mebra', takip: false, zaman, bilgi: bk }; } // 118/bilgi: yedek
  // 118/anlama: anlaşılmayanda en yakın 2–3 niyet ("Bunu mu demek istedin?"); yakın yoksa bilinmeyen durumdan çip seçer
  const yakin = yakinBul(v, sirali);
  if (puan >= 2) return { niyet: 'belirsiz', puan, adaylar: sirali, v, motor: 'mebra', takip: false, zaman, yakin };
  return { niyet: 'bilinmeyen', puan, adaylar: sirali, v, motor: 'mebra', takip: false, zaman, yakin };
}
// Yakın niyetler: önce eşik altı puan alanlar (≥ 2), sonra kelime benzerliği; güvenlik ve silme niyetleri önerilmez
const YAKIN_DISI = new Set(['kriz', 'yemeSinyali', 'hakaret', 'sevgi', 'temizle', 'ozetKapat', 'ozetAc', 'tercihUnut', 'ogretSil', 'saglik', 'hamile']);
function yakinBul(v, sirali) {
  const izinli = (k) => !!ORNEK[k] && !YAKIN_DISI.has(k);
  const l = [...sirali.filter(([k, x]) => x >= 2 && izinli(k)), ...S.yakinNiyetler(v, KELIMELER, { izinli })].map(([k]) => k);
  return [...new Set(l)].slice(0, 3);
}

// ---------- 3. Besin eşleme (foods.js; özel yemekler de) ----------
const DOLGU = new Set(['kac', 'kalori', 'kalorisi', 'kcal', 'var', 'ne', 'bir', 'tane', 'adet', 'porsiyon', 'tabak', 'kase', 'dilim', 'gram', 'gr', 'icinde', 'mi', 'mu', 'peki', 'ya', 'bu', 'su', 'kadar', 'eder', 'degeri', 'iceriyor', 'kilo', 'aldirir', 'sismanlatir', 'kalorili', 'yesem', 'yersem', 'yedim', 'icsem', 'ictim', 'bardak', 'ile', 've', 'olur', 'kacti', 'paket', 'paketi', 'kutu', 'kutusu', 'sise', 'sisesi']);
let besinDizin = null;
// Markalı ürün sorusu için js/paketli.js asistan açılırken gelir (asistan modülü ilk açılışta yüklenmez); gelmezse genel liste
await paketliYukle().catch(() => {});
function besinListesi() {
  const ozel = store.get().ozel || [];
  if (!besinDizin || besinDizin.n !== ozel.length) {
    besinDizin = {
      n: ozel.length,
      // Markalı paketli ürünler (js/paketli.js, 17 Aralık) sohbette aranmaz: "yağlı", "sıcak" gibi sözler marka adlarına
      // takılıyordu; asistan genel kayıtlarla konuşur, markalı ürün yemek seçicide aranır.
      // Parantez içi söylenmez, yalnız "sossuz" ve "tavuksuz" sayılır: soslu ve sossuz porsiyon ayrı kayıt ("sossuz sezar salata")
      l: [...ozel, ...FOODS.filter((b) => !b.marka)].map((b) => ({ b, s: B.sadelestir(String(b.ad).replace(/\((.*?)\)/g, (_, ic) => ` ${ic.split(/[\s,]+/).filter((w) => /^(sossuz|tavuksuz)$/.test(B.sadelestir(w))).join(' ')} `)).split(' ').filter((w) => w.length >= 3) })).filter((x) => x.s.length),
    };
  }
  return besinDizin.l;
}
// Markalı paketli ürünler (17 Aralık): genel listede yoklar (yukarıda); soruda marka adı geçerse ("ülker çokonat kaç kalori",
// "bir paket lays kaç kcal") ya da yalnız o ürünü anlatan ayırt edici bir söz varsa ("çokonat") buradan bulunur.
// Yaygın bir söz olan marka adı ("eti", "saf", "tadım") tek başına yetmez; üründen bir söz daha gerekir.
const MARKA_BELIRSIZ = new Set(['eti', 'saf', 'tadim', 'golf', 'mars', 'panda', 'lion', 'nimet', 'bizim', 'kent', 'form', 'yayla', 'tat', 'sek', 'dost', 'cin', 'amigo', 'sutas']);
let markaDizin = null;
paketliDinle(() => { markaDizin = null; });
function markaListesi() {
  if (!markaDizin) {
    // Genel sözler: markasız besinlerin tam adı (parantez içi dahil) ve arama sözleri ("yağlı", "sade", "sütlü")
    const genel = new Set([...besinListesi().flatMap((x) => x.s), ...FOODS.filter((b) => !b.marka).flatMap((b) => B.sadelestir(`${b.ad} ${b.arama || ''}`).split(' '))]);
    const markalar = new Map();
    const urunler = [];
    for (const b of FOODS) {
      if (!b.marka) continue;
      const ms = [...new Set([B.sadelestir(b.marka), B.sadelestir(b.marka.replace(/['’]/g, ' '))])].filter(Boolean);
      for (const m of ms) if (!markalar.has(m)) markalar.set(m, { m, belirsiz: m.length < 4 || MARKA_BELIRSIZ.has(m) || genel.has(m), l: [] });
      const ad = B.sadelestir(String(b.ad).replace(/\(.*?\)/g, ' ')).split(' ').filter((w) => w.length >= 3 && !ms.some((m) => m.split(' ').includes(w)));
      const x = { b, s: ad };
      for (const m of ms) markalar.get(m).l.push(x);
      urunler.push(x);
    }
    // Ayırt edici söz: genel besin adlarında ve dolguda olmayan, en az 5 harfli, en çok 3 üründe geçen ("cokonat", "biskrem")
    const say = new Map();
    for (const x of urunler) for (const w of new Set(x.s)) say.set(w, (say.get(w) || 0) + 1);
    // 1.20: manifest büyüyünce gündelik sözler de "ayırt edici" oldu ("akıllı saat" → Akıllı Kapak bal, "esmer şeker" → Esmerim)
    const GUNDELIK = new Set(['akilli', 'esmer', 'dogru', 'yanlis', 'saatin', 'orani', 'oranim', 'gercek', 'gercekten']);
    const ayirt = new Set([...say].filter(([w, n]) => n <= 3 && w.length >= 5 && !genel.has(w) && !DOLGU.has(w) && !GUNDELIK.has(w)).map(([w]) => w));
    markaDizin = { markalar: [...markalar.values()].sort((x, y) => y.m.length - x.m.length), urunler, ayirt };
  }
  return markaDizin;
}
const urunPuani = (l, t) => {
  let en = null;
  for (const x of l) {
    let p = 0;
    for (const w of x.s) if (t.some((k) => k === w || (k.length >= 4 && w.startsWith(k) && w.length - k.length <= 3) || (w.length >= 4 && k.startsWith(w) && k.length - w.length <= 3))) p += w.length;
    if (!p) continue;
    const puan = p * (0.6 + p / Math.max(1, x.s.join('').length));
    if (!en || puan > en.puan + 0.01 || (Math.abs(puan - en.puan) <= 0.01 && x.b.ad.length < en.b.ad.length)) en = { b: x.b, puan };
  }
  return en?.b || null;
};
export function markaliBul(n) {
  const metin = ` ${String(n || '')} `;
  const { markalar, urunler, ayirt } = markaListesi();
  const m = markalar.find((x) => metin.includes(` ${x.m} `));
  if (m) {
    const t = metin.replace(` ${m.m} `, ' ').trim().split(' ').filter((w) => w.length >= 3 && !DOLGU.has(w));
    const b = t.length ? urunPuani(m.l, t) : null;
    if (b) return b;
    // Yalnız marka: ürünün adı markanın kendisiyse o ("lays" → Lay's); değilse hangisi olduğu sorulur (markaAdaylari)
    if (!m.belirsiz && !t.length) return m.l.find((x) => !x.s.length)?.b || null;
    return null;
  }
  const t = metin.trim().split(' ').filter((w) => ayirt.has(w));
  return t.length ? urunPuani(urunler, t) : null;
}
// Soruda marka var ama ürün seçilemedi: o markanın en yalın adlı üç ürünü (kalori sorusunda seçenek olarak)
export function markaAdaylari(n) {
  const metin = ` ${String(n || '')} `;
  const m = markaListesi().markalar.find((x) => !x.belirsiz && metin.includes(` ${x.m} `));
  return m ? [...m.l].sort((x, y) => x.b.ad.length - y.b.ad.length).slice(0, 3).map((x) => x.b) : [];
}
// Tatlı takası: [ağır, porsiyon sırası, adet, söyleyiş] → [hafif, …]
const TATLI_TAKAS = [
  [['baklava', 1, 1, 'bir porsiyon baklava'], ['sutlac', 0, 1, 'bir kâse sütlaç']],
  [['gofret', 0, 1, 'bir gofret'], ['cikolata-bitter', 0, 2, 'iki kare bitter çikolata']],
  [['kek', 0, 1, 'bir dilim kek'], ['meyveli-yogurt', 0, 1, 'bir kâse meyveli yoğurt']],
  [['dondurma', 1, 1, 'iki top dondurma'], ['dondurma-meyveli', 0, 1, 'bir top meyveli dondurma']],
  [['cikolatali-bar', 0, 1, 'bir çikolatalı bar'], ['hurma', 0, 2, 'iki hurma']],
];
const porsiyonKcal = ([id, pi, n]) => { const b = FOODS.find((x) => x.id === id); return Math.round((b.k * b.por[pi][1] * n) / 100); };
const takasCumlesi = ([agir, hafif]) => `Takas fikri: ${agir[3]} yaklaşık ${kcal(porsiyonKcal(agir))}, ${hafif[3]} ${kcal(porsiyonKcal(hafif))}.`;
export function besinBul(n) {
  { const y = yalinBul(String(n || '').split(' ').filter((w) => w.length >= 3 && !DOLGU.has(w)).join(' ')); if (y) return y; }
  const mb = markaliBul(n);
  if (mb) return mb;
  const t = String(n || '').split(' ').filter((w) => w.length >= 3 && !DOLGU.has(w));
  if (!t.length) return null;
  let en = null;
  for (const x of besinListesi()) {
    let p = 0;
    for (const w of x.s) if (t.some((k) => k === w || (k.startsWith(w) && k.length - w.length <= 4) || (w.startsWith(k) && k.length >= 4 && w.length - k.length <= 2))) p += w.length;
    if (!p) continue;
    const kapsam = p / x.s.join('').length;
    const puan = p * (0.6 + kapsam);
    if (!en || puan > en.puan + 0.01 || (Math.abs(puan - en.puan) <= 0.01 && x.b.ad.length < en.b.ad.length)) en = { b: x.b, puan, p };
  }
  return en && (en.p >= 4 || (en.p === 3 && t.some((k) => B.sadelestir(en.b.ad) === k))) ? en.b : null; // üç harfli tam ad da olur ("muz")
}

// ---------- 4. Veri özetleri (yalnız store ve calc.js) ----------
function gunDurumu(s, a, simdi) {
  const p = s.profil;
  const pl = plan(p);
  const t = gunToplam(a);
  const g = gunOku(a) || {};
  const hedef = gunHedefi(a, pl);
  const suH = suHedefi(p, g);
  const bardak = p.bardak || 250;
  const ogunler = OGUNLER.map((o) => ({ id: o.id, ad: o.ad, k: (g.ogun?.[o.id] || []).reduce((x, e) => x + (e.k || 0), 0), n: (g.ogun?.[o.id] || []).length }));
  return {
    a, pl, t, hedef, kalan: hedef - t.k, suH, su: t.su, bardak, suKalanBardak: Math.max(0, Math.ceil((suH - t.su) / bardak)),
    ogunler, yazilan: ogunler.filter((o) => o.n).length, kayit: kayitModu(p), ogrenme: !kayitModu(p) && ogrenmeHaftasi(a, s),
    saat: simdi.getHours(), tarti: (s.tarti || []).find((x) => x.t === a) || null,
  };
}
const sonTarti = (s) => [...(s.tarti || [])].sort((x, y) => (x.t < y.t ? -1 : 1)).at(-1) || null;
function seri(s, a) { try { return seriDurumu(a, s); } catch { return { gun: 0, donus: null }; } }
// Saate göre öğün: 5–10 kahvaltı, 11–15 öğle, 16–21 akşam, diğer ara öğün; metinde öğün adı varsa o
function ogunSec(n, saat) {
  if (/kahvalti/.test(n)) return 'kahvalti';
  if (/ogle/.test(n)) return 'ogle';
  if (/aksam/.test(n)) return 'aksam';
  if (/(ara ogun|atistir)/.test(n)) return 'ara';
  return saat >= 5 && saat < 11 ? 'kahvalti' : saat < 16 && saat >= 11 ? 'ogle' : saat >= 16 && saat < 22 ? 'aksam' : 'ara';
}
const OGUN_AD = { kahvalti: 'kahvaltı', ogle: 'öğle', aksam: 'akşam', ara: 'ara öğün' };
const OGUN_YONELME = { kahvalti: 'kahvaltıya', ogle: 'öğleye', aksam: 'akşama', ara: 'ara öğüne' };

// Tarif önerisi: öğüne uyan, kalan kaloriye sığan; hafif ve proteinli önce; konuşma sırasıyla döner
export function tarifSec(s, { ogun, kalan = null, sira = 0, adet = 2 } = {}) {
  const l = tarifler().filter((t) => t.tur !== 'yan' && t.adimlar?.length && (t.ogun || []).includes(ogun));
  const sigan = kalan == null ? l : l.filter((t) => t.deger.k <= kalan);
  const havuz = (sigan.length ? sigan : l).slice().sort((a, b) => (Number(!!hafifSatiri(b)?.hafif) - Number(!!hafifSatiri(a)?.hafif)) || b.deger.p - a.deger.p || a.deger.k - b.deger.k);
  if (!havuz.length) return { liste: [], sigmadi: false };
  const bas = (sira * adet) % havuz.length;
  const liste = [...havuz.slice(bas), ...havuz.slice(0, bas)].slice(0, adet);
  return { liste, sigmadi: kalan != null && !sigan.length };
}
const kisaAd = (ad) => String(ad).replace(/\s*\(.*?\)\s*/g, ' ').trim();
const tarifKarti = (t) => ({ tip: 'tarif', id: t.id, baslik: t.ad, alt: `${t.sure ? `${t.sure} dk, ` : ''}${sayi(t.deger.p)} g protein`, deger: sayi(t.deger.k), birim: 'kcal' });

// ---------- 4b. Etkileşimli kartların verisi (arayüz: js/mebraKart.js; sayılar yalnız store ve calc.js'ten) ----------
// Günün özeti dışa açık: kartlar her dokunuşta yeniden okur (ana sayfa ile aynı sayılar)
export const gunOzeti = (s, simdi = new Date(), a = anahtar(simdi)) => gunDurumu(s, a, simdi);
// "Bugünün 3 adımı": su, sıradaki öğün, 10 dakika yürüyüş; yapılmış olanlar işaretli gelir
export function bugunAdimlari(d) {
  const sira = d.saat < 11 ? 'kahvalti' : d.saat < 16 ? 'ogle' : 'aksam';
  const sirali = ['kahvalti', 'ogle', 'aksam'];
  const og = sirali.find((o) => sirali.indexOf(o) <= sirali.indexOf(sira) && !d.ogunler.find((x) => x.id === o).n) || sira;
  const yuru = (gunOku(d.a)?.hareket || []).reduce((t, h) => t + (h.dk || 0), 0);
  return [
    { id: 'su', metin: d.su >= d.suH ? 'Suyunu iç' : `Kalan suyunu iç (${d.suKalanBardak} bardak)`, tamam: d.su >= d.suH },
    { id: 'ogun', ogun: og, metin: { kahvalti: 'Kahvaltını yaz', ogle: 'Öğle yemeğini yaz', aksam: 'Akşam yemeğini yaz' }[og], tamam: d.ogunler.find((x) => x.id === og).n > 0 },
    { id: 'yuru', metin: '10 dakika yürü', tamam: yuru >= 10 },
  ];
}
// Son 14 günün tartıları ve her tartı gününe kadarki 7 günlük ortalama (o güne kadarki son 7 takvim günü)
export function tarti14(s, bugun = anahtar()) {
  const tum = (s.tarti || []).filter((x) => Number.isFinite(x.kg)).sort((x, y) => (x.t < y.t ? -1 : 1));
  const l = tum.filter((x) => x.t >= gunEkle(bugun, -13) && x.t <= bugun);
  const ort = l.map((x) => { const p = tum.filter((y) => y.t <= x.t && y.t > gunEkle(x.t, -7)); return p.reduce((t, y) => t + y.kg, 0) / p.length; });
  return { l, ort };
}
const tartiWidget = (s, bugun) => (!kayitModu(s.profil) && tarti14(s, bugun).l.length >= 3 ? { tip: 'tarti' } : null);
// İki haftanın tartı ortalaması ve son haftadaki oynama (en yüksek − en düşük)
export function haftaOrtalamalari(s, bugun = anahtar()) {
  const tum = (s.tarti || []).filter((x) => Number.isFinite(x.kg));
  const ara = (b, e) => tum.filter((x) => x.t >= gunEkle(bugun, b) && x.t <= gunEkle(bugun, e)).map((x) => x.kg);
  const once = ara(-13, -7), son = ara(-6, 0);
  if (once.length < 2 || son.length < 2) return null;
  const o = (l) => l.reduce((t, x) => t + x, 0) / l.length;
  return { once: o(once), son: o(son), oynama: Math.max(...son) - Math.min(...son) };
}
// Son 7 gün: kayıt günü dolu top, bugün kesikli halka
const KISA_GUN = GUN_KISA;
export function zaferWidget(s, bugun, seriGun) {
  const gunler = [...Array(7).keys()].map((i) => gunEkle(bugun, i - 6)).map((t) => ({ t, ad: KISA_GUN[new Date(`${t}T12:00:00`).getDay()], dolu: kayitGunu(t, s), bugun: t === bugun }));
  return { tip: 'zafer', seri: seriGun, gunler, alt: 'Bir zor gün seriyi bozmaz; yarın kaldığın yerden devam.' };
}
// Ölçü kartı: favori markanın üst (yoksa pantolon) tablosunda bir alt bedene kalan, en çok kalan ölçü (beden motoru)
export function olcuHedefi(s = store.get()) {
  const { olcu } = olculerTahminli(s);
  const tablolar = tumTablolar(s);
  for (const marka of favoriler(s)) {
    for (const tur of ['ust', 'pantolon']) {
      const t = tablolar.find((x) => x.marka === marka && x.tur === tur);
      if (!t) continue;
      const r = oner(t, s);
      if (!r || r.tahmini) continue;
      const h = sonrakiHedef(t, r, olcu);
      if (h) return { marka, tur, simdiki: r.beden, beden: h.beden.replace(/\s*\(.*\)$/, ''), bolge: h.bolge, kalan: h.kalan, son: olcu[h.bolge] ?? null };
    }
  }
  return null;
}
// Tarif kartı fotoğrafı: tarifin kendi fotoğrafı, yoksa temsilî benzer yemek (img/yemek/k; tam üstten çekimler)
// Tarif fotoğrafı (küçük): tek kapı mebraTarif.tarifGorsel (kendi, bağlı, temsilî, aynı adlı yemek)
export function tarifFoto(id) {
  return tarifGorsel(hafifAnahtar(id))?.kucuk || tarifGorsel(`y:${id}`)?.kucuk || null;
}

// ---------- 5. Kalıp seçimi ----------
// Aynı niyette art arda aynı kalıp gelmez; oturumda kullanılan kalıplar (baglam.kul) yeniden seçilmez (hepsi bitene dek)
function secici(b, saat) {
  const son = { ...(b.son || {}) };
  const kul = [...(b.kul || [])];
  const sira = b.sayac || 0;
  return {
    son, kul,
    sec(anahtarAd, l0) {
      const l = K.EK_KALIP[anahtarAd] ? [...l0, ...K.EK_KALIP[anahtarAd]] : l0; // 118/anlama: gündelik niyetlerde en az 5 kalıp
      const n = l.length;
      if (n === 1) return l[0];
      const bos = [...Array(n).keys()].filter((i) => !kul.includes(`${anahtarAd}:${i}`) && i !== son[anahtarAd]);
      const aday = bos.length ? bos : [...Array(n).keys()].filter((i) => i !== son[anahtarAd]);
      if (!bos.length) for (let i = kul.length - 1; i >= 0; i--) if (kul[i].startsWith(`${anahtarAd}:`)) kul.splice(i, 1);
      const i = aday[(sira + saat) % aday.length];
      son[anahtarAd] = i;
      kul.push(`${anahtarAd}:${i}`);
      if (kul.length > 120) kul.splice(0, kul.length - 120);
      return l[i];
    },
  };
}
const gece = (saat) => saat >= 0 && saat < 5;
const sabah = (saat) => saat >= 5 && saat < 11;

// ---------- 6. Cevaplar ----------
const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], adimlar: [], tepki: null, ...ek });
const E = {
  ogunEkle: { tip: 'ogunEkle', ad: 'Öğün ekle' }, suEkle: (ml) => ({ tip: 'suEkle', ad: '1 bardak su ekle', ml }), tarti: { tip: 'tarti', ad: 'Tartı yaz' },
  hareket: { tip: 'hareket', ad: 'Hareket ekle' }, adim: { tip: 'adim', ad: 'Adım yaz' }, foto: { tip: 'foto', ad: 'Fotoğraf çek' },
  hatirlatma: { tip: 'hatirlatma', ad: 'Hatırlatmalar' }, yedek: { tip: 'yedek', ad: 'Yedek al' }, ilerleme: { tip: 'git', rota: 'ilerleme', ad: 'İlerleme' },
  ogunler: { tip: 'git', rota: 'ogunler', ad: 'Öğünler' }, olcum: { tip: 'git', rota: 'vucut', ad: 'Ölçüm' }, daha: { tip: 'git', rota: 'daha', ad: 'Ayarlar' },
  saglik: { tip: 'saglik', ad: 'Sağlık bilgilerim' }, bedenKart: { tip: 'bedenKartlari', ad: 'Beden kartları' }, tarifler: { tip: 'tarifler', ad: 'Bütün tarifler' },
};
const HAMILE_KILO = 'Hamilelikte ve emzirirken Kiloa yalnız kayıt tutar; kilo değişimini ve ne kadar yemen gerektiğini doktorun izler.';

// ---------- Yazarak kayıt: cümle → kalemler (js/ayristir.js); kayıt yalnız onay kartındaki "Kaydet" ile ----------
const KAYIT_FIIL = /(^| )(yedim|yedik|yemistim|ictim|ictik|icdim|ictim bugun|atistirdim|tukettim|kahvaltida|kahvaltiya|ogle yemeginde|aksam yemeginde|ekle|ekler misin|ekleyebilir misin|yaz|yazar misin|yazabilir misin|kaydet|kaydeder misin|gir|girer misin|isle)( |$)/;
const KAYIT_SORU = /(^| )(kac|ne|neler|nasil|neden|niye|hangi|hangisi|mi|mu|miyim|muyum|midir|mudur|misin degil|olur mu|zararli|saglikli|gerekir|lazim|yesem|icsem|yiyebilir|icebilir|yemeli|icmeli|dun|yarin)( |$)/;
const ISTEK_FIIL = /(^| )(ekle|ekler misin|ekleyebilir misin|yaz|yazar misin|yazabilir misin|kaydet|kaydeder misin|gir|girer misin|isle)( |$)/;
export function kayitCumlesi(ham, n) {
  if (!KAYIT_FIIL.test(n)) return false;
  // "yazar mısın" gibi istekler soru biçimli ama soru değil; onları ayırıp soru sözcüğüne bak
  const yalin = n.replace(/(^| )(ekler|ekleyebilir|yazar|yazabilir|kaydeder|girer) misin( |$)/g, ' ');
  if (KAYIT_SORU.test(yalin)) return false;
  if (/\?/.test(ham) && !ISTEK_FIIL.test(n)) return false;
  return true;
}
const OGUN_SAAT = (h) => (h >= 5 && h < 11 ? 'kahvalti' : h >= 11 && h < 16 ? 'ogle' : h >= 16 && h < 22 ? 'aksam' : 'ara');
export function yazarakKalemler(metin) {
  const r = ayristir(metin);
  const kalemler = [];
  for (const x of r) {
    if (!x.besin) continue;
    const g = x.por.ad === 'gram' ? x.mik : x.por.g * x.mik;
    kalemler.push({ fid: x.besin.id, ad: x.besin.ad, g: Math.round(g), por: x.por.ad, mik: Math.round(x.mik * 100) / 100, ...besinDeger(x.besin, g) });
  }
  const su = r.filter((x) => x.su != null).reduce((a, x) => a + x.su, 0);
  const DOLGU_K = /^(ekler|ekleyebilir|misin|musun|ekle|yaz|yazar|yazabilir|kaydet|kaydeder|gir|girer|isle|lutfen|bugun|simdi|biraz|bir|de|da|ve|yedim|ictim|yedik|ictik|tukettim|atistirdim|yemistim)$/;
  const bilinmeyen = r.filter((x) => x.bilinmeyen).map((x) => x.metin).filter((m) => !m.split(' ').every((w) => DOLGU_K.test(w)));
  return { kalemler, su, bilinmeyen, ogun: r.ogun || null };
}

// ---------- Alışkanlık keşfi: son 28 günden basit örüntüler (en az 14 kayıtlı gün). Saf işlev; yalnız okur ----------
export const ALISKANLIK = { gun: 28, enAz: 14, haftaSonuFark: 200, suOran: 0.4, gecSaat: 21, gecOran: 0.3, kahvaltiOran: 0.4 };
export function aliskanliklar(s = store.get(), bugun = anahtar()) {
  const K = ALISKANLIK;
  const gunler = [];
  for (let i = 0; i < K.gun; i++) {
    const a = gunEkle(bugun, -i);
    const t = gunToplam(a);
    if (t.k <= 0) continue;
    const g = gunOku(a) || {};
    const hs = [0, 6].includes(new Date(`${a}T12:00:00`).getDay());
    const gec = ['aksam', 'ara'].some((o) => (g.ogun?.[o] || []).some((e) => e.saat != null && e.saat >= K.gecSaat));
    gunler.push({ a, k: t.k, su: t.su, suH: suHedefi(s.profil, g), hs, gec, kahvalti: (g.ogun?.kahvalti || []).length > 0 });
  }
  const n = gunler.length;
  if (n < K.enAz) return { yeterli: false, gun: n, bulgular: [] };
  const ort = (l) => (l.length ? l.reduce((t, x) => t + x, 0) / l.length : 0);
  const bulgular = [];
  const hs = gunler.filter((d) => d.hs), hi = gunler.filter((d) => !d.hs);
  if (hs.length >= 2 && hi.length >= 4) {
    const fark = Math.round(ort(hs.map((d) => d.k)) - ort(hi.map((d) => d.k)));
    if (fark >= K.haftaSonuFark) bulgular.push({ id: 'haftaSonu', deger: fark, kisa: 'Hafta sonu', ozet: `+${sayi(fark)} kcal`, metin: `Hafta sonları hafta içine göre günde ortalama ${kcal(fark)} fazla yiyorsun.`, oneri: 'Cumartesi sabahı bir öğünü önceden planlamak bu farkı yarıya indirir.' });
  }
  const suAz = gunler.filter((d) => d.suH && d.su < d.suH * 0.6).length;
  if (suAz / n >= K.suOran) bulgular.push({ id: 'su', deger: suAz, kisa: 'Su az', ozet: `${suAz} / ${n} gün`, metin: `${n} günün ${suAz} gününde suyun hedefin yarısı civarında kalmış.`, oneri: 'Her öğünle bir bardak su, açığı kendiliğinden kapatır.' });
  const gec = gunler.filter((d) => d.gec).length;
  if (gec / n >= K.gecOran) bulgular.push({ id: 'gec', deger: gec, kisa: 'Geç yemek', ozet: `${gec} / ${n} gün`, metin: `${n} günün ${gec} gününde saat ${K.gecSaat}.00'den sonra yemişsin.`, oneri: 'Akşam yemeğini biraz öne almak ve gece için hafif bir ara öğün seçmek uykuya da iyi gelir.' });
  const kahvaltisiz = gunler.filter((d) => !d.kahvalti).length;
  if (kahvaltisiz / n >= K.kahvaltiOran) bulgular.push({ id: 'kahvalti', deger: kahvaltisiz, kisa: 'Kahvaltı yok', ozet: `${kahvaltisiz} / ${n} gün`, metin: `${n} günün ${kahvaltisiz} gününde kahvaltı yazılmamış.`, oneri: 'Kahvaltı şart değil; ama öğlene çok aç kalıyorsan proteinli küçük bir kahvaltı dengeler.' });
  const rb = A.ruhBulgusu(s, bugun); if (rb) bulgular.push(rb); // 1.17: ruh hâli ve akşam yemeği (≥ 14 gün)
  return { yeterli: true, gun: n, bulgular };
}

// ---------- "Neden?": öneriyi üreten cevabın bıraktığı kayıttan (neden) sade gerekçe; yeni hesap ya da uydurma yok ----------
const yuzKcalP = (p, k) => Math.round((p / Math.max(1, k)) * 100); // 100 kcal başına protein (g)
export function nedenCumleleri(n) {
  const l = [];
  if (!n) return l;
  if (n.tur === 'tarif') {
    const ogunAd = OGUN_AD[n.ogun] || 'öğün';
    if (n.kalan != null) {
      if (n.sigmadi) l.push(`Bugün ${kcal(n.kalan)} yerin vardı; buna tam sığan tarif olmadığı için en hafiflerini seçtim.`);
      else {
        const sig = n.tarifler.filter((t) => t.kcal <= n.kalan).length;
        l.push(`Bugün ${kcal(n.kalan)} yerin vardı; tek öğün için en çok ${kcal(n.ust)} olan tariflere baktım. ${sig === n.tarifler.length ? `Gösterdiğim ${sig} tarifin hepsi buna sığıyor.` : `Gösterdiğim ${n.tarifler.length} tariften ${sig} tanesi buna sığıyor.`}`);
      }
    } else l.push(n.kayit ? 'Bu dönemde kaloriye göre sınır koymuyorum; öğüne ve proteine baktım.' : n.ogrenme ? 'Bu hafta öğrenme haftası, sınır yok; öğüne ve proteine baktım.' : `Yarın için ${ogunAd} tariflerine baktım.`);
    if (n.ogunMetinden) l.push(`${buyukBas(ogunAd)} için sordun; ${ogunAd} öğününe uyan tarifleri seçtim.`);
    else if (n.saat != null) l.push(`Saat ${n.saat}; bu yüzden ${ogunAd} için uygun tarifleri seçtim.`);
    const en = [...n.tarifler].sort((a, b) => b.p / Math.max(1, b.kcal) - a.p / Math.max(1, a.kcal))[0];
    if (en && en.p > 0) l.push(`Kalorisine göre proteini yüksek olanları öne aldım; protein tok tutar. En iyisi ${en.ad}: ${kcal(en.kcal)}, ${sayi(en.p)} g protein, yani 100 kcal'de ${sayi(yuzKcalP(en.p, en.kcal))} g.`);
    if (n.sev?.length) l.push(`${n.sev.join(', ')} sevdiklerin arasında; bu yüzden öne çıktı.`);
  } else if (n.tur === 'menu') {
    const fark = Math.abs(n.toplam - n.hedef) / Math.max(1, n.hedef);
    l.push(n.kayit ? `Yarın için yaklaşık ${kcal(n.hedef)} düşündüm; menü ${kcal(n.toplam)}.` : `Yarının hedefi ${kcal(n.hedef)}; menü ${kcal(n.toplam)}. ${fark <= 0.1 ? 'Hedefin %10 yakınında kalmasına baktım.' : 'Hedefe en yakın kurabildiğim bu.'}`);
    const kah = n.ogunler.find((o) => o.ogun === 'Kahvaltı');
    if (kah) l.push(`Kahvaltı ${kcal(kah.kcal)}: kahvaltıyı en çok ${kcal(n.tavan.kahvalti)} tutuyorum, ağır bir kahvaltı günün geri kalanını zorlar.`);
    const ana = n.ogunler.filter((o) => !o.yan && (o.ogun === 'Öğle' || o.ogun === 'Akşam'));
    if (ana.length) l.push(`Öğle ve akşamda tek tabak en çok ${kcal(n.tavan.ana)}: ${ana.map((o) => `${o.ad} ${kcal(o.kcal)}`).join(', ')}.${n.ogunler.some((o) => o.yan) ? ' Ana yemeği büyütmek yerine yanına çorba ya da salata koydum.' : ''}`);
    const ara = n.ogunler.filter((o) => o.ogun === 'Ara öğün');
    if (ara.length) l.push(`Ara öğünü yalnız hafif ara öğün tariflerinden seçtim: ${ara.map((o) => o.ad).join(', ')}.`);
    if (!n.kayit) l.push(`Toplam hiçbir zaman ${kcal(n.taban)}'in altına inmez.`);
  } else if (n.tur === 'bugun') {
    const S = {
      kahvalti: `Saat ${n.saat}, kahvaltı saati ve bugün kahvaltı kaydı yok. İlk öğünü yazmak günün geri kalanını kolaylaştırır.`,
      gecenOgun: `${buyukBas(OGUN_AD[n.ogun] || 'öğün')} saati ${n.bitis}.00'de bitiyor; saat ${n.saat} ve kaydı yok. Yazılmayan öğün sayıları eksik gösterir.`,
      su: `Suyu gün boyuna yayıyorum, sabah 7'den akşam 9'a. Saat ${n.saat} için ${litre(n.beklenen)} beklerdim, sen ${litre(n.su)} içtin.`,
      tarti: 'Bugün tartı yok; en doğru sonuç sabah, aç karnına alınır. Öğleden sonra tartı yanıltır.',
      aksam: `Saat ${n.saat} ve bugün ${kcal(n.kalan)} yerin var. Akşamı önceden planlamak geç saatte atıştırmayı azaltır.`,
      protein: `Bugün ${sayi(n.p)} g protein yazdın, hedefin ${sayi(n.hedef)} g. Öğleden sonra hedefin %60'ının altındaysa proteine ağırlık vermeni öneriyorum; protein tok tutar.`,
      iyi: 'Öğünlerin, suyun ve tartın saate göre yerinde; eksik bir adım bulamadım.',
    };
    l.push(S[n.sebep] || S.iyi);
    l.push('Aşağıdaki üç adım her gün aynı: su, sıradaki öğün ve 10 dakika yürüyüş; küçük ve tekrarlanan adımlar alışkanlık olur.');
  } else if (n.tur === 'kalan') {
    if (n.tabanaTakildi) l.push(`Günlük hedefin ${kcal(n.plHedef)}: vücudun günde yaklaşık ${kcal(n.tdee)} harcıyor ve hedef güvenli tabana (${kcal(n.taban)}) dayandı; daha aşağı inmez.`);
    else l.push(`Günlük hedefin ${kcal(n.plHedef)}: vücudun günde yaklaşık ${kcal(n.tdee)} harcıyor, hedef bunun ${kcal(Math.max(0, n.tdee - n.plHedef))} altında. Bu açık güvenli sınırda.`);
    if (n.hareket > 0) l.push(`Bugünkü hareketin hedefe ${kcal(n.hareket)} ekledi; bugünün sayısı ${kcal(n.hedef)}.`);
    l.push(n.kalan >= 0 ? `Şimdiye dek ${kcal(n.yenen)} yazdın; ${kcal(n.hedef)} − ${kcal(n.yenen)} = ${kcal(n.kalan)}.` : `Şimdiye dek ${kcal(n.yenen)} yazdın; hedefin ${kcal(-n.kalan)} üstündesin. Telafi için aç kalmanı istemem: çok az yemek ertesi gün açlığı artırır.`);
  } else if (n.tur === 'disarida') {
    const l2 = n.secimler || [];
    const ilk = l2[0];
    l.push(`${n.mekan} seçimlerini en hafiften sıraladım; her kalori besin listesinden, porsiyon gramıyla hesaplı.`);
    if (ilk) l.push(`En hafifi: ${ilk.ad}, ${kcal(ilk.k)}.`);
    const en = [...l2].sort((a, b) => b.p / Math.max(1, b.k) - a.p / Math.max(1, a.k))[0];
    if (en && en.p > 0) l.push(`Kalorisine göre en çok protein: ${en.ad}, ${sayi(en.p)} g; yani 100 kcal'de ${sayi(yuzKcalP(en.p, en.k))} g. Protein tok tutar.`);
    if (n.kalan != null) {
      const sig = l2.filter((x) => x.k <= n.kalan).length;
      l.push(n.kalan > 0 ? `Bugün ${kcal(n.kalan)} yerin vardı; ${sig} seçim buna sığıyor.` : 'Bugünkü sayın dolmuştu; bu yüzden en hafifini öne aldım.');
    } else if (n.kayit) l.push('Bu dönemde kaloriye göre sınır koymuyorum; dengeli tabakları seçtim.');
    else if (n.ogrenme) l.push('Bu hafta öğrenme haftası, sınır yok; yediğini yazman yeter.');
  }
  return l;
}

const CEVAP = {
  // Mini ders: dersler.js'teki 15 dersten biri; özet (ilk cümle) mesajda, kalanı ve "Bugün dene" kartta "Devamı" ile.
  // Görülen dersler s.mebra.ders'e (kayıt { tip: 'ders' }); sıradaki ders görülmemiş ilk ders; kayıt modunda nötr metin.
  ders(s, a, X) {
    const di = a.ders || { tur: 'sira' };
    if (di.tur === 'kavram' && CEVAP[di.kavram]) {
      const c = CEVAP[di.kavram](s, a, X);
      return { ...c, metin: `${X.sec('dersKavram', ['Bunun için ayrı bir mini dersim yok; kavramı kısaca anlatayım.', 'Bu konuda mini dersim yok ama kısaca anlatabilirim.'])} ${c.metin}`, ciplar: c.ciplar?.length ? c.ciplar : ['Bana bir şey öğret'] };
    }
    const kayit = kayitModu(s.profil);
    const gorulen = s.mebra?.ders || [];
    const adim = ['Ders listesine baktım'];
    let no = null, giris = null;
    if (di.tur === 'konu') { no = di.no; adim.push('Sorduğun konunun dersini buldum'); }
    else if (di.tur === 'bugun') {
      no = bugununDersNo(s, anahtar(X.simdi));
      if (no) { const d0 = dersParcalari(no, { kayit }); giris = `Bugünün dersi “${d0.baslik}”:`; adim.push('Planındaki günün dersini aldım'); }
      else adim.push('Planın başlamamış; sıradaki derse geçtim');
    }
    let hepsi = false;
    if (!no) {
      const r = siradakiDers(gorulen);
      no = r.no; hepsi = r.hepsi;
      adim.push(hepsi ? `${DERS_SAYISI} dersin hepsini görmüşsün; en eskisini seçtim` : gorulen.length ? `Gördüğün ${gorulen.length} dersi atladım` : 'İlk dersten başladım');
    }
    const d = dersParcalari(no, { kayit });
    if (!giris) giris = di.tur === 'konu' ? `“${d.baslik}” dersi:` : hepsi ? `${DERS_SAYISI} dersin hepsini gördün; en eskisini tazeleyelim, “${d.baslik}”:` : X.sec('dersSira', [`Sıradaki mini ders “${d.baslik}”:`, `Kısa bir ders: “${d.baslik}”.`]);
    adim.push('Dersi kısa özetledim');
    return C(`${giris} ${d.ozet}`, {
      w: { tip: 'ders', no: d.no, baslik: d.baslik, toplam: DERS_SAYISI, devam: birimBag(d.devam), dene: birimBag(d.dene) },
      kayit: { tip: 'ders', no: d.no }, dersNo: d.no, adimlar: adim, tepki: 'mutlu',
      ciplar: ['Sıradaki ders', di.tur === 'bugun' ? 'Bugün ne yapayım?' : 'Bugünün dersi'],
    });
  },
  // Dersin ardından yazılan "devamı": kalan cümleler ve "Bugün dene"
  dersDevam(s, a, X) {
    const d = dersParcalari(X.b.ders, { kayit: kayitModu(s.profil) });
    if (!d) return CEVAP.ders(s, { ...a, ders: { tur: 'sira' } }, X);
    return C(`${d.devam ? `${d.devam} ` : ''}Bugün dene: ${d.dene}`, { adimlar: ['Dersin kalanını açtım'], ciplar: ['Sıradaki ders', 'Bugün ne yapayım?'] });
  },
  // "Neden?": son önerinin gerekçesi (öneriyi üreten cevabın bağlama bıraktığı neden kaydından)
  nedenYok(s, a, X) {
    return C(X.sec('nedenYok', ['Neyin nedenini merak ettin? Bir öneri verdiğimde altındaki Neden düğmesine dokunursan gerekçesini anlatırım.', 'Hangi konuda “neden” diye soruyorsun? Bir öneriden hemen sonra sorarsan hangi veriye baktığımı adım adım söylerim.']), { ciplar: ['Ne pişireyim?', 'Kaç kalorim kaldı?', 'Bugün ne yapayım?'], adimlar: ['Son mesajlarda gerekçesini sorabileceğin bir öneri yoktu'] });
  },
  nedenOneri(s, a, X) {
    const n = X.b.nedenZorla || X.b.neden;
    const l = nedenCumleleri(n);
    if (!l.length) return C('Bu cevabın arkasında ayrı bir gerekçe yok; sorunu biraz açar mısın?', { adimlar: ['Gerekçe kaydı bulamadım'] });
    const C_ = { tarif: ['Başka öner', 'Kaç kalorim kaldı?'], menu: ['Alışveriş listesi', 'Başka menü'], bugun: ['Kaç kalorim kaldı?', 'Ne pişireyim?'], kalan: ['Ne pişireyim?', 'Kalori açığı ne?'], disarida: ['Başka mekân', 'Kaç kalorim kaldı?'] }[n.tur] || [];
    const ciplar = n.kayit ? C_.filter((x) => !/kalori|kalorim/i.test(x)) : C_;
    return C(l.join(' '), { adimlar: ['Önerinin dayandığı sayılara yeniden baktım', 'Gerekçeyi sade dille sıraladım'], tarifBekleyen: X.b.tarifBekleyen || null, ciplar: ciplar.length ? ciplar : ['Bugün ne yapayım?'] });
  },
  // Elimdeki malzemelerle: tanınan malzemeler ve onlarla yapılabilecek tarifler (eksikler kartta)
  malzemeTarif(s, a, X) {
    const r = malzemeyleTarif(a.ham || a.v.n);
    if (!r.tarifler.length) return C(`${r.malzemeler.join(', ')} ile yapılabilecek bir tarifim yok. Bir iki malzeme daha söylersen yeniden bakarım.`, { ciplar: ['Salata öner', 'Akşama ne yesem?'] });
    const kler = r.tarifler.map((t) => t.k);
    const ilk = r.tarifler[0];
    const m = `Elindekilerle (${r.malzemeler.join(', ')}) şunlar olur. ${ilk.ad}${ilk.eksik.length ? ` için eksik: ${ilk.eksik.slice(0, 3).join(', ')}.` : ' için her şey elinde.'}`;
    return C(m, { w: { tip: 'tarif', kler, ekle: false }, tarif: kler[0], gosterilen: kler, menuK: kler, tepki: 'mutlu', adimlar: ['Malzemelerini tarif kitabında aradım', `${r.malzemeler.length} malzemeyi tanıdım`, 'En çok malzemesi elinde olanları öne aldım'], ciplar: [`${ilk.ad} tarifi`, 'Alışveriş listesi'] });
  },
  // Yarının menüsü: yarının hedefine (±%10) uyan kahvaltı, öğle, akşam; 1200'ün altı asla
  yarinMenu(s, a, X) {
    const d1 = X.gun(1);
    const hedef = d1.kayit ? Math.round(d1.pl?.tdee || 2000) : d1.hedef;
    const r = yarininMenusu({ hedef, gosterilen: X.b.gosterilen || [] });
    if (!r.ogunler.length) return C('Yarın için uygun bir menü kuramadım. Tek tek öğün önerisi isteyebilirsin.', { ciplar: ['Kahvaltıya ne yesem?', 'Akşama ne yesem?'] });
    const kler = r.ogunler.map((o) => o.k);
    const m = `Yarın için yaklaşık ${kcal(r.toplam)} bir menü: ${menuMetni(r.ogunler)}.${r.toplam < hedef * 0.9 ? ` Hedefin ${kcal(hedef)}; bu menü ona yakın, aradaki farkı bir ara öğünle kapatabilirsin.` : ''}`;
    const neden = { tur: 'menu', hedef, toplam: r.toplam, kayit: d1.kayit, tavan: menuTavanlari(Math.max(MENU_TABAN, hedef)), taban: MENU_TABAN, ogunler: r.ogunler.map((o) => ({ ogun: o.ogun, ad: o.ad, kcal: o.kcal, ...(o.yan ? { yan: true } : {}) })) };
    return C(m, { w: { tip: 'tarif', kler, ekle: false }, tarif: kler[0], gosterilen: kler, menuK: kler, neden, adimlar: ['Yarının hedefine baktım', 'Öğünlere uyan tarifleri birleştirdim', `Toplamı ${kcal(r.toplam)} tuttum`], ciplar: ['Alışveriş listesi', 'Başka menü'] });
  },
  // Alışveriş listesi: son menü ya da tarifin malzemeleri, market düzeninde; paylaşılabilir
  alisveris(s, a, X) {
    const kler = X.b.menuK || (X.b.tarif ? [X.b.tarif] : []);
    const notlar = s.mebra?.alinacak || []; // sohbetten yazılan "alışveriş listesine … ekle"
    if (!kler.length && notlar.length) return C(`Listende ${notlar.length} not var: ${notlar.join(', ')}. Aldıkça dokun.`, { w: { tip: 'alisveris', gruplar: [{ grup: 'Senin notların', kalemler: notlar.map((ad) => ({ ad, miktar: '' })) }] }, adimlar: ['Alışveriş notlarına baktım'], ciplar: ['Alışveriş listemi temizle', 'Yarının menüsü'] });
    if (!kler.length) return C('Önce bir menü ya da tarif seçelim; malzemelerini market düzeninde listelerim.', { ciplar: ['Yarının menüsü', 'Akşama ne yesem?'] });
    const gruplar = [...(notlar.length ? [{ grup: 'Senin notların', kalemler: notlar.map((ad) => ({ ad, miktar: '' })) }] : []), ...alisverisListesi(kler)];
    const n = gruplar.reduce((t, g) => t + g.kalemler.length, 0);
    return C(`${n} malzeme, market düzenine göre. Aldıkça dokun; “Paylaş” ile listeyi gönderebilirsin.`, { w: { tip: 'alisveris', gruplar }, adimlar: [`${kler.length} tarifin malzemelerini topladım`, 'Aynı malzemeleri birleştirdim', 'Market reyonlarına ayırdım'], ciplar: ['Yarının menüsü', 'Kaç kalorim kaldı?'] });
  },

  ozetKapat() { return C('Tamam, karşılamadaki sabah ve akşam özetlerini kapatıyorum. İstediğinde “özetleri aç” demen yeter.', { kayit: { tip: 'ayar', ozetKapali: true }, ciplar: ['Bugün nasıldı?'] }); },
  ozetAc() { return C('Açtım: sabah dünün, akşam bugünün kısa özetini karşılamada görürsün.', { kayit: { tip: 'ayar', ozetKapali: false }, ciplar: ['Bugün nasıldı?'] }); },

  tercih(s, a, X) {
    const b = tarifBilgi(a.tercihK);
    if (!b) return C('Hangi yemeği kastettiğini bulamadım. Tarifin adıyla söylersen not alırım.', {});
    tercihYaz(a.tercihK, a.tercihTur);
    const m = a.tercihTur === 'sev'
      ? X.sec('tercihSev', [`Not aldım: ${b.ad} sevdiklerin arasında. Önerilerde öne alırım.`, `Güzel, ${b.ad} listene girdi; sık sık hatırlatırım.`])
      : X.sec('tercihSevme', [`Not aldım: ${b.ad} artık önerilerimde çıkmayacak.`, `Anladım, ${b.ad} önermeyeceğim. Fikrin değişirse “Tercihlerimi unut” yeter.`]);
    return C(m, { tepki: a.tercihTur === 'sev' ? 'mutlu' : null, adimlar: ['Tercihini telefona not ettim'], ciplar: ['Tercihlerim', 'Başka öner'] });
  },
  tercihListe() {
    const t = tercihOku();
    const sat = [...t.sev.map((k) => ['Seviyorsun', tarifBilgi(k)?.ad]), ...t.sevme.map((k) => ['Önermem', tarifBilgi(k)?.ad])].filter((x) => x[1]).slice(0, 12);
    if (!sat.length) return C('Henüz bir tercih not etmedim. Bir öneriye “bunu sevmem” ya da “bunu beğendim” dersen hatırlarım.', { ciplar: ['Akşama ne yesem?'] });
    return C(`${t.sev.length} sevdiğin, ${t.sevme.length} önermeyeceğim yemek var. Önerirken bunlara bakıyorum.`, { w: { tip: 'ozet', baslik: 'Tercihlerin', satirlar: sat }, ciplar: ['Tercihlerimi unut', 'Akşama ne yesem?'] });
  },
  tercihUnut() {
    tercihUnut();
    return C('Tamam, bütün yemek tercihlerini unuttum. Öneriler yeniden herkese açık.', { ciplar: ['Akşama ne yesem?'] });
  },

  aliskanlik(s, a, X) {
    const r = aliskanliklar(s, X.gun(0).a);
    if (!r.yeterli) return C(`Alışkanlıklarını görebilmem için en az ${ALISKANLIK.enAz} gün kayıt lazım; şu an ${r.gun} gün var. Yazmaya devam et, gerisini ben çıkarırım.`, { adimlar: ['Son 28 güne baktım', `${r.gun} kayıtlı gün buldum`], ciplar: ['Bugün ne yapayım?', 'Haftam nasıl geçti?'] });
    if (!r.bulgular.length) return C(`Son ${r.gun} kayıtlı gününde belirgin bir sorun görmedim: hafta sonu, su, akşam saatleri ve kahvaltı dengeli. Böyle devam.`, { adimlar: ['Son 28 güne baktım', 'Hafta sonu, su, geç yemek ve kahvaltıyı karşılaştırdım'], ciplar: ['Haftam nasıl geçti?'] });
    const b = r.bulgular.slice(0, 3);
    const m = `${r.gun} kayıtlı günden fark ettiklerim: ${b.map((x) => x.metin).join(' ')} Küçük bir öneri: ${b[0].oneri}`;
    return C(m, { w: { tip: 'ozet', baslik: 'Fark ettiklerim', satirlar: b.map((x) => [x.kisa, x.ozet]) }, adimlar: ['Son 28 güne baktım', `${r.gun} kayıtlı gün buldum`, 'Hafta sonu, su, geç yemek ve kahvaltıyı karşılaştırdım'], ciplar: ['Haftam nasıl geçti?', 'Suyum ne durumda?'] });
  },

  // Özet: "bugün nasıldı" → günün özeti; "haftam nasıl geçti" → son 7 gün. Kart: satır satır değerler
  ozet(s, a, X) {
    const hafta = /(^| )(haftam|haftami|hafta|haftalik)( |$)/.test(a.v.n);
    if (!hafta) {
      const d = X.gun(0);
      const satir = [['Yediğin', kcal(d.t.k)], ...(d.kayit ? [] : [['Hedef', kcal(d.hedef)]]), ['Protein', `${sayi(Math.round(d.t.p || 0))} g`], ['Su', `${ondalikSabit(d.su / 1000, 1)} / ${ondalikSabit(d.suH / 1000, 1)} L`], ['Öğün', `${d.yazilan} / 4 yazıldı`], ...(gunOku(d.a)?.ruh ? [['Ruh hâli', A.RUH.find((x) => x.d === gunOku(d.a).ruh.d)?.ad || '']] : [])];
      let m;
      if (!d.t.k) m = 'Bugün henüz bir şey yazmadın. İlk öğünü yazınca özetin dolar.';
      else if (d.kayit) m = `Bugün ${kcal(d.t.k)} yazdın, ${d.yazilan} öğün. Kayıt haftasında amaç sadece yazmak; çok iyi gidiyorsun.`;
      else if (d.kalan >= 0) m = `Bugün ${kcal(d.t.k)} yedin; hedefinin içindesin, ${kcal(d.kalan)} yerin var.${d.su >= d.suH ? ' Suyunu da tamamladın.' : ` Suyunda ${d.suKalanBardak} bardak kaldı.`}`;
      else m = `Bugün ${kcal(d.t.k)} yedin; hedefin biraz üstünde. Sorun değil, haftanın ortalaması önemli. Yarın yeniden dengelenir.`;
      return C(m, { w: { tip: 'ozet', baslik: 'Bugünün özeti', satirlar: satir }, adimlar: ['Bugünün kayıtlarına baktım', 'Kalori, protein ve suyu topladım'], ciplar: ['Haftam nasıl geçti?', 'Kaç kalorim kaldı?'] });
    }
    const gunler = Array.from({ length: 7 }, (_, i) => X.gun(-i)).filter((d) => d.t.k > 0);
    const n = gunler.length;
    if (!n) return C('Son 7 günde kayıt yok. Bugün bir öğün yazarak başlayalım; haftanın özeti kendiliğinden dolar.', { eylemler: [E.ogunEkle], ciplar: ['Bugün ne yapayım?'] });
    const ort = Math.round(gunler.reduce((t, d) => t + d.t.k, 0) / n);
    const hOrt = Math.round(gunler.reduce((t, d) => t + d.hedef, 0) / n);
    const suTamam = gunler.filter((d) => d.su >= d.suH).length;
    const icinde = gunler.filter((d) => d.k !== 0 && d.t.k <= d.hedef).length;
    const bugun = X.gun(0).a;
    const tl = (s.tarti || []).filter((x) => x.t <= bugun && x.t >= gunEkle(bugun, -7)).sort((x, y) => (x.t < y.t ? -1 : 1));
    const fark = tl.length >= 2 ? tl.at(-1).kg - tl[0].kg : null;
    const satir = [['Kayıtlı gün', `${n} / 7`], ['Ortalama', kcal(ort)], ...(X.gun(0).kayit ? [] : [['Hedef ortalaması', kcal(hOrt)], ['Hedefin içinde', `${icinde} gün`]]), ['Su tamam', `${suTamam} gün`], ...(fark != null ? [['Tartı', `${fark <= 0 ? '' : '+'}${ondalikSabit(fark, 1)} kg`]] : []), ...(A.ruhSayimi(bugun, 7) ? [['Ruh hâli', A.ruhSayimi(bugun, 7)]] : [])];
    const m = `Son 7 günde ${n} gün yazdın, günde ortalama ${kcal(ort)}.${X.gun(0).kayit ? '' : ` ${icinde} gün hedefinin içindeydin.`}${fark != null && fark < 0 ? ` Tartın ${ondalikSabit(-fark, 1)} kg indi.` : ''} ${n >= 5 ? 'Düzenli gidiyorsun; böyle devam.' : 'Bu hafta bir iki gün daha yazarsan tablo netleşir.'}`;
    return C(m, { w: { tip: 'ozet', baslik: 'Haftanın özeti', satirlar: satir }, adimlar: ['Son 7 günün kayıtlarını açtım', `${n} kayıtlı gün buldum`, 'Ortalamaları hesapladım'], ciplar: ['Kilom nasıl gidiyor?', 'Bugün nasıldı?'] });
  },

  // Dışarıda yemek: mekân türü yoksa çiplerle sorar; varsa en hafiften 3–4 seçim, porsiyon ipucu ve kalan kaloriye göre
  // "sığar / biraz aşar". Sayılar foods.js'ten (js/mebraDisarida.js). Seçime dokununca onay kartı gelir.
  disarida(s, a, X) {
    const d = X.gun(0);
    if (!a.mekan) {
      return C(X.sec('disarida-sor', ['Dışarıda da rahat seçebilirsin. Ne tür bir yerdesin? Seç, oradaki daha hafif seçimleri söyleyeyim.', 'Birlikte seçelim. Nerede yiyorsun?']), {
        ciplar: MEKAN_SIRASI.map((k) => MEKANLAR[k].cip), cipSinir: MEKAN_SIRASI.length, bekleyen: 'disarida', adimlar: ['Dışarıda yiyeceğini anladım', 'Mekânın türünü sormam gerek'],
      });
    }
    const kalan = d.kayit || d.ogrenme ? null : Math.round(d.kalan);
    const r = disaridaOner(a.mekan, { kalan });
    const l = r.secimler;
    const ilk = l[0];
    const say = (t) => l.filter((x) => x.durum === t).length;
    let m;
    if (a.gecmis) m = X.sec('disaridaGecmis', [`Afiyet olsun! Ne yediğini tam çıkaramadım. ${r.bulunma} şunlardan hangisine yakındı? Dokun, kayda hazırlayayım.`, `Afiyet olsun. Hangisini yediğini seçersen kaydı hazırlarım; değilse adını ve miktarını yaz (ör. “1 porsiyon adana kebap yedim”).`]);
    else if (d.kayit) m = `${r.bulunma} dengeli birkaç seçim var. ${ilk.ipucu} Birine dokunursan kayda hazırlarım.`;
    else if (d.ogrenme) m = `${r.bulunma} daha hafif seçimler bunlar. Bu hafta sınır yok; yediğini yazman yeter. Birine dokunursan kayda hazırlarım.`;
    else if (kalan <= 0) m = `Bugünkü sayın doldu ama aç kalma. ${r.bulunma} en hafifi: ${ilk.ad}, yaklaşık ${kcal(ilk.k)}. Yarın normal planına dönersin.`;
    else {
      const sig = say('sigar'), biraz = say('biraz'), fazla = say('fazla');
      const durum = sig === l.length ? 'hepsi sığar' : [sig ? `${sig} tanesi sığar` : '', biraz ? `${biraz} tanesi biraz aşar` : '', fazla ? `${fazla} tanesi fazla gelir` : ''].filter(Boolean).join(', ');
      const ipucu = (l.find((x) => x.durum === 'sigar') || ilk).ipucu;
      m = X.sec('disarida', [`${r.bulunma} daha hafif seçimler bunlar. Bugün ${kcal(kalan)} yerin var: ${durum}. Küçük ipucu: ${ipucu.charAt(0).toLocaleLowerCase('tr')}${ipucu.slice(1)}`,
        `${r.bulunma} şunlar iyi gider. Kalan ${kcal(kalan)} için ${durum}. ${ipucu}`]);
    }
    return C(m, {
      w: { tip: 'disarida', mekan: a.mekan, ad: r.ad, kalan, secimler: l.map((x) => ({ i: x.i, ad: x.ad, k: x.k, p: x.p, ipucu: x.ipucu, durum: x.durum })) },
      neden: { tur: 'disarida', mekan: r.ad, kalan, kayit: d.kayit, ogrenme: d.ogrenme, secimler: l.map((x) => ({ ad: x.ad, k: x.k, p: x.p })) },
      adimlar: [`${r.ad} menüsünü açtım`, `${l.length} seçimin kalorisini besin listesinden hesapladım`, kalan != null ? `Kalan kalorinle karşılaştırdım: ${kcal(kalan)}` : 'En hafiften sıraladım', 'Porsiyon ipuçlarını ekledim'],
      ciplar: d.kayit ? ['Başka mekân', 'Bugün ne yedim?'] : ['Başka mekân', 'Kaç kalorim kaldı?'],
    });
  },
  // Dışarıda yemek kartından seçilen: kalemler foods.js'ten, onay kartıyla (Kaydet düğmesine dokunulmadan yazılmaz)
  disaridaSecim(s, a, X) {
    const x = disaridaSecimi(a.secim.m, a.secim.i);
    if (!x) return C('Bu seçimi bulamadım. Mekânı yeniden seçer misin?', { ciplar: ['Dışarıda ne yesem?'] });
    const ogun = OGUN_SAAT(X.saat);
    const m = X.sec('disaridaSecim', [`${x.ad}: yaklaşık ${kcal(x.k)}. Doğruysa Kaydet düğmesine dokun; öğünü değiştirebilirsin.`,
      `Kayda hazır: ${x.ad}, yaklaşık ${kcal(x.k)}. Kaydet düğmesine dokunana dek hiçbir şey yazılmaz.`]);
    return C(m, {
      w: { tip: 'yazKayit', kalemler: x.kalemler, su: 0, ogun }, tepki: 'mutlu',
      adimlar: ['Seçimini aldım', `${x.kalemler.length} kalemi besin listesinden hesapladım`, `${buyukBas(OGUN_AD[ogun])} öğününe uygun gördüm`],
      ciplar: ['Kaç kalorim kaldı?', 'Başka mekân'],
    });
  },

  // Yazarak kayıt: anladıklarım, toplam kalori, öğün seçimi ve "Kaydet"; kendiliğinden yazılmaz
  yazKayit(s, a, X) {
    const r = a.kayitR || yazarakKalemler(a.v.n);
    const ogun = r.ogun || OGUN_SAAT(X.saat);
    const top = r.kalemler.reduce((t, k) => t + k.k, 0);
    const liste = r.kalemler.map((k) => `${sayi(k.mik)} ${k.por === 'gram' ? 'g' : k.por} ${k.ad.toLocaleLowerCase('tr')}`.replace(/^1 1 /, '1 ')).join(', ');
    const m = X.sec('yazKayit', [`Şunu anladım: ${r.kalemler.map((k) => k.ad).join(', ')}. Toplam yaklaşık ${kcal(top)}. Doğruysa “Kaydet” düğmesine dokun.`, `${r.kalemler.length} kalem buldum, yaklaşık ${kcal(top)}. Öğünü seç, kaydedeyim.`]);
    return C(m + (r.bilinmeyen.length ? ` “${r.bilinmeyen.join(', ')}” kısmını anlayamadım; onu öğün ekranından ekleyebilirsin.` : ''), {
      w: { tip: 'yazKayit', kalemler: r.kalemler, su: r.su, ogun }, tepki: 'mutlu',
      adimlar: ['Cümleni parçalara ayırdım', `${r.kalemler.length} yiyeceği besin listesinde buldum`, `Porsiyonları ve kaloriyi hesapladım: ${liste}`.slice(0, 120), `${buyukBas(OGUN_AD[ogun])} öğününe uygun gördüm`],
      eylemler: [E.ogunEkle], ciplar: ['Kaç kalorim kaldı?', 'Suyum ne durumda?'],
    });
  },

  // ---------- Bugün ve koçluk ----------
  bugunNe(s, a, X) {
    const d = X.gun(a.zaman === 'yarin' ? 1 : 0);
    if (a.zaman === 'yarin') {
      return C(X.sec('bugunNe-yarin', ['Yarın için tek öneri: sabah kalkınca tartıl, sonra kahvaltını yaz. Gerisi kendiliğinden gelir.', 'Yarına küçük bir plan: kahvaltını yazmayı unutma ve gün içinde suyu bardak bardak say.']),
        { eylemler: [E.tarti], adimlar: ['Yarının tarihini aldım', 'Sabah rutinini seçtim'] });
    }
    const st = seri(s, d.a);
    const adim = [];
    adim.push(`Bugünkü kayıtlarına baktım: ${d.yazilan ? `${d.yazilan} öğün` : 'henüz öğün yok'}, ${litre(d.su)} su`);
    let m, e = [], sebep = 'iyi', nv = {};
    const gecenOgun = d.ogunler.find((o) => o.id !== 'ara' && !o.n && OGUNLER.find((x) => x.id === o.id).saat[1] <= d.saat);
    const suBeklenen = d.suH * Math.min(1, Math.max(0, (d.saat - 7) / 14));
    if (d.saat >= 5 && d.saat < 11 && !d.ogunler.find((o) => o.id === 'kahvalti').n) { m = 'Sıradaki adım: kahvaltını yaz. Ne yediğini yazmak, gün boyu seçimlerini kolaylaştırır.'; e = [E.ogunEkle]; adim.push('Kahvaltının boş olduğunu gördüm'); sebep = 'kahvalti'; }
    else if (gecenOgun) { m = `Sıradaki adım: ${gecenOgun.id === 'kahvalti' ? 'kahvaltını' : `${OGUN_AD[gecenOgun.id]} yemeğini`} yaz. Yemediysen sorun değil; yediysen kaydı tamamlamak sayıları doğru tutar.`; e = [E.ogunEkle]; adim.push(`${buyukBas(OGUN_AD[gecenOgun.id])} saati geçmiş, kayıt yok`); sebep = 'gecenOgun'; nv = { ogun: gecenOgun.id, bitis: OGUNLER.find((x) => x.id === gecenOgun.id).saat[1] }; }
    else if (d.su < suBeklenen - d.bardak) { m = `Sıradaki adım: bir bardak su iç. Bugün ${litre(d.su)} içtin; ${d.suKalanBardak} bardak kaldı.`; e = [E.suEkle(d.bardak)]; adim.push('Suyu saate göre karşılaştırdım'); sebep = 'su'; nv = { su: d.su, beklenen: Math.round(suBeklenen), suH: d.suH }; }
    else if (!d.tarti && d.saat < 12 && !d.kayit) { m = 'Sıradaki adım: tartıl. Sabah tuvaletten sonra, aç karnına tartılmak en doğru sonucu verir.'; e = [E.tarti]; adim.push('Bugün tartı yok, sabah saati'); sebep = 'tarti'; }
    else if (!d.kayit && !d.ogrenme && d.kalan > 150 && d.saat >= 16) { m = `Sıradaki adım: akşamı planla. ${kcal(d.kalan)} kaldı; buna uyan bir tarif bulabilirim.`; e = [E.ogunEkle]; adim.push(`Kalan kaloriyi hesapladım: ${kcal(d.kalan)}`); sebep = 'aksam'; nv = { kalan: Math.round(d.kalan) }; }
    else if (d.t.p < d.pl.protein * 0.6 && d.saat >= 15 && !s.profil.saglik?.bobrek) { m = `Sıradaki adım: proteine ağırlık ver. Bugün ${sayi(d.t.p)} g yazdın, hedefin ${sayi(d.pl.protein)} g. Yoğurt, yumurta ya da tavuk iyi gider.`; adim.push('Proteini hedefle karşılaştırdım'); sebep = 'protein'; nv = { p: Math.round(d.t.p), hedef: Math.round(d.pl.protein) }; }
    else { m = X.sec('bugunNe-iyi', ['Bugün iyi gidiyorsun. Sıradaki adım: kalan öğünleri yazmaya devam et, akşam 10 dakika yürüyüş de güzel olur.', 'Bugünkü işler yolunda. Küçük bir ek: bir bardak su ve kısa bir yürüyüş.', 'Her şey yerinde görünüyor. Kayıtlarını sürdür; yarın sabah tartılmak iyi olur.']); adim.push('Eksik bir adım bulamadım'); }
    if (st.gun >= 3 && X.sec('bugunNe-seri', [0, 1, 2]) === 0) m += ` Bu arada serin ${st.gun} gün.`;
    const uc = bugunAdimlari(d);
    adim.push('Sana üç küçük adım seçtim');
    m += ` ${X.sec('bugunNe-uc', ['Günün üç küçük adımı aşağıda; yaptıkça işaretle.', 'Günü bitirmek için şu üç adım yeter.', 'Aşağıdaki üç adımı yaptıkça işaretle, ben sayarım.'])}`;
    const neden = { tur: 'bugun', sebep, saat: d.saat, kayit: d.kayit, ...nv };
    return C(m, { eylemler: e.filter((x) => x.tip !== 'suEkle'), adimlar: adim, w: { tip: 'bugun', adimlar: uc }, neden, ciplar: ['Kaç kalorim kaldı?', 'Ne pişireyim?', 'Suyum ne durumda?'] });
  },
  kalanKalori(s, a, X) {
    const fark = a.zaman === 'dun' ? -1 : 0;
    if (a.zaman === 'yarin') {
      const pl = plan(s.profil);
      if (kayitModu(s.profil)) return C(`${HAMILE_KILO} Yarın da yediklerini yazman yeterli.`, { adimlar: ['Kayıt modunu gördüm'] });
      return C(`Yarın yeni bir gün: sayın yine yaklaşık ${kcal(pl.hedef)} olur, hareket ettikçe artar. Bugünkü fazla ya da eksik yarına taşınmaz.`, { adimlar: ['Profilinden günlük hesabı aldım'], ciplar: ['Bugün ne yapayım?', 'Kalori açığı ne?'] });
    }
    const d = X.gun(fark);
    const gunAd = fark ? 'Dün' : 'Bugün';
    const adim = [`${gunAd}kü öğünlerini topladım: ${kcal(d.t.k)}`];
    if (d.kayit) return C(`${gunAd} ${kcal(d.t.k)} yazdın. ${HAMILE_KILO}`, { adimlar: adim, eylemler: [E.ogunEkle] });
    if (d.ogrenme) {
      adim.push('Öğrenme haftasında olduğunu gördüm');
      return C(`${gunAd} ${kcal(d.t.k)} yazdın. Bu hafta öğrenme haftası: sınır yok, yalnız yaz. 2. haftadan itibaren günlük sayın yaklaşık ${kcal(d.pl.hedef)} olacak.`, { adimlar: adim, ciplar: ['Öğrenme haftası ne?', 'Ne pişireyim?'] });
    }
    adim.push(`Günün hedefini aldım: ${kcal(d.hedef)}${d.hedef !== d.pl.hedef ? ' (hareket payı dahil)' : ''}`);
    adim.push('Farkı hesapladım');
    const neden = fark ? null : { tur: 'kalan', yenen: Math.round(d.t.k), hedef: Math.round(d.hedef), plHedef: Math.round(d.pl.hedef), tdee: Math.round(d.pl.tdee), hareket: Math.round(d.hedef - d.pl.hedef),
      kalan: Math.round(d.kalan), tabanaTakildi: !!d.pl.tabanaTakildi, taban: s.profil.cinsiyet === 'k' ? 1200 : 1500 };
    const k = fark ? [{ tip: 'bilgi', mono: 'kcal', baslik: 'Dün', alt: `${sayi(d.t.k)} yedin, hedefin ${sayi(d.hedef)}`, deger: sayi(Math.abs(d.kalan)), birim: d.kalan >= 0 ? 'kcal altında' : 'kcal fazla' }] : [];
    const w = fark ? null : { tip: 'kalori' };
    if (d.kalan >= 0) {
      const teklif = !fark && d.saat >= 16 && d.kalan > 250;
      const ek = teklif ? ` ${buyukBas(OGUN_YONELME[ogunSec('', d.saat)])} uyan bir tarif ister misin?` : '';
      const m = fark ? `Dün hedefinin ${kcal(d.kalan)} altında kaldın.` : X.sec('kalanKalori', [
        `${kcal(d.kalan)} kaldı. Bugün ${kcal(d.t.k)} yazdın, günlük hedefin ${kcal(d.hedef)}.${ek}`,
        `Bugün ${kcal(d.t.k)} yedin; ${kcal(d.kalan)} yerin var. Bunu doyurucu bir öğün ve küçük bir ara öğün diye düşünebilirsin.${ek}`,
        `Günlük hedefin ${kcal(d.hedef)}; şimdiye dek ${kcal(d.t.k)} yazdın, yani ${kcal(d.kalan)} kaldı.${ek}`,
      ]);
      return C(m, { kartlar: k, w, adimlar: adim, neden, bekleyen: teklif ? 'tarifOner' : null, ciplar: fark ? ['Bugün ne yapayım?', 'Kilom nasıl gidiyor?'] : ['Ne pişireyim?', 'Ara öğün fikri', 'Peki ya yarın?'] });
    }
    return C(X.sec('kalanKalori-ust', [`${gunAd} hedefin ${kcal(-d.kalan)} üstünde. Bir gün haftanın küçük bir parçası; telafi için aç kalma, ${fark ? 'bugün' : 'yarın'} normal planına dön.`, `${gunAd} hedefin ${kcal(-d.kalan)} üstünde; dert etme. Bir gün haftayı belirlemez, ${fark ? 'bugün' : 'yarın'} her zamanki planınla devam et.`]),
      { kartlar: k, w, adimlar: adim, neden, tepki: 'yumusak', ciplar: ['Bugün çok yedim', 'Peki ya yarın?'] });
  },
  su(s, a, X) {
    if (a.zaman === 'yarin') { const h = suHedefi(s.profil); return C(`Yarın da hedefin ${litre(h)}. Sabah kalkınca bir bardakla başlamak işi kolaylaştırır.`, { adimlar: ['Su hedefini aldım'] }); }
    const d = X.gun(a.zaman === 'dun' ? -1 : 0);
    const adim = [`${a.zaman === 'dun' ? 'Dün' : 'Bugün'}kü su kaydına baktım: ${litre(d.su)}`, `Su hedefini aldım: ${litre(d.suH)}`];
    if (a.zaman === 'dun') return C(d.su >= d.suH ? `Dün su hedefini tamamladın: ${litre(d.su)}.` : `Dün ${litre(d.su)} içtin; hedefin ${litre(d.suH)} idi.`, { adimlar: adim });
    const w = { tip: 'su' };
    adim.push(`${Math.floor(d.su / d.bardak)} bardak içmişsin`);
    if (d.su >= d.suH) return C(X.sec('su-tamam', [`Su hedefin tamam: ${litre(d.su)}. Susadıkça içmeye devam edebilirsin.`, `Bugün ${litre(d.su)} içtin; hedef tamam. Güzel iş.`, 'Bugünkü suyun tamam; hedefini doldurdun. Yine de susarsan içmekten çekinme.']), { adimlar: adim, w, tepki: 'kutlama' });
    const gec = d.saat >= 20 ? ' Gece geç saatte çok içmek uykunu bölebilir; kalanı yarına bırakabilirsin.' : '';
    return C(X.sec('su', [
      `Bugün ${litre(d.su)} içtin, hedefin ${litre(d.suH)}. ${d.suKalanBardak} bardak kaldı; içtikçe bardağa dokun, ben sayarım.${gec}`,
      `${d.suKalanBardak} bardak daha içersen bugünkü su tamam. Küçük bir ipucu: her öğünden önce bir bardak.${gec}`,
      `Şimdiye dek ${litre(d.su)} su yazdın; hedefe ${d.suKalanBardak} bardak var. Bardaklara dokunarak ekleyebilirsin.${gec}`,
    ]), { w, adimlar: adim, ciplar: ['Su nasıl eklenir?', 'Bugün ne yapayım?'] });
  },
  ogunDurum(s, a, X) {
    const d = X.gun(a.zaman === 'dun' ? -1 : 0);
    const gunAd = a.zaman === 'dun' ? 'Dün' : 'Bugün';
    const adim = [`${gunAd}kü öğün kayıtlarını okudum`];
    if (!d.yazilan) return C(`${gunAd} henüz öğün yazılmamış. Yemediysen sorun değil; yediysen yazmak bir dakika sürer.`, { eylemler: [E.ogunEkle], adimlar: adim });
    const yaz = d.ogunler.filter((o) => o.n).map((o) => `${OGUN_AD[o.id]} ${kcal(o.k)}`).join(', ');
    const bos = d.ogunler.filter((o) => !o.n && o.id !== 'ara').map((o) => OGUN_AD[o.id]);
    return C(`${gunAd}: ${yaz}.${bos.length ? ` ${buyukBas(bos.join(' ve '))} boş.` : ''} Toplam ${kcal(d.t.k)}, ${sayi(d.t.p)} g protein.`, { adimlar: adim, eylemler: [E.ogunler], ciplar: ['Kaç kalorim kaldı?', 'Ne pişireyim?'] });
  },

  // ---------- Yemek ----------
  tarifOner(s, a, X) {
    const yarin = a.zaman === 'yarin';
    const d = X.gun(0);
    const ogun = ogunSec(a.v.n, yarin ? 12 : d.saat);
    const kalan = yarin || d.kayit || d.ogrenme ? null : Math.max(0, d.kalan);
    const o = oneriSec({ kalan: kalan != null && kalan < 2000 ? kalan : null, ogun, gosterilen: X.b.gosterilen || [], istek: istekBul(a.v.n) });
    const liste = o.kler.map(tarifBilgi).filter(Boolean);
    const sigmadi = o.sigmadi;
    const adim = [kalan != null ? `Kalan kalorine baktım: ${kcal(kalan)}` : 'Günün kayıtlarına baktım', `${buyukBas(OGUN_AD[ogun])} için ${sayi(o.havuz || 0) ? '' : ''}tariflerden uygun olanları seçtim`, 'Proteini yüksek olanları öne aldım', o.yenilendi ? 'Hepsini göstermiştim; listeyi baştan karıştırdım' : 'Daha önce göstermediklerimi seçtim'];
    if (!liste.length) return C('Bu öğüne uyan tarif bulamadım. Tarifler bölümünde hepsine bakabilirsin.', { eylemler: [E.tarifler], adimlar: adim });
    const yon = OGUN_YONELME[ogun];
    const m = sigmadi ? `Kalan ${kcal(kalan)} her tarife yetmiyor; en hafifleri bunlar, yarım porsiyon da olur. Birini seçersen ${yon} yazarım.`
      : kalan != null ? X.sec('tarifOner', [`${kcal(kalan)} yerin var; bunlar seni doyurur ve proteini yüksek. Birini seçersen ${yon} yazarım.`, `Kalan kalorine sığan birkaç fikrim var. Kaydırıp bak, beğendiğini tek dokunuşla ${yon} eklerim.`, `${buyukBas(yon)} ${kcal(kalan)} içinde kalan hafif tarifler bunlar. Seçtiğini hemen yazarım.`])
        : X.sec('tarifOner-serbest', [`${buyukBas(yon)} birkaç hafif fikir: kaydırıp bak, beğendiğini tek dokunuşla eklerim.`, `Bunlar hafif ve doyurucu. Birini seçersen ${yon} yazarım.`]);
    const sev = new Set(tercihOku().sev);
    const kalanO = kalan != null && kalan < 2000 ? kalan : null;
    const neden = { tur: 'tarif', ogun, saat: yarin ? null : d.saat, ogunMetinden: /(kahvalti|ogle|aksam|ara ogun|atistir)/.test(a.v.n), kalan: kalanO, ust: Math.min(kalanO ?? 700, 700), sigmadi, kayit: d.kayit, ogrenme: d.ogrenme && !yarin,
      tarifler: liste.map((t) => ({ ad: t.ad, kcal: Math.round(t.kcal), p: Math.round(t.p) })), sev: liste.filter((t) => sev.has(t.k)).map((t) => t.ad) };
    return C(m, { w: { tip: 'tarif', ogun, kler: liste.map((t) => t.k), kayit: kalan == null }, adimlar: adim, tarif: liste[0].k, gosterilen: liste.map((t) => t.k), tarifBekleyen: { istek: '', oneriler: liste.map((t) => t.k), kat: null, ogun }, neden, ciplar: [`${liste[0].ad} tarifi`, 'Başka öner', 'Salata öner'] });
  },
  // Tarif anı: uygulamadaki tarifin kartı (malzemeler, hazırlanış, zamanlayıcı, adım adım pişirme). Ad yoksa son tarif;
  // o da yoksa sorar. Geniş sorularda ("tavuk tarifi") adayları çip olarak verir. Tarif yoksa asla uydurmaz:
  // en yakın üç tarifi (adı ya da malzemesi) önerir; benzer de yoksa türü sorar.
  tarifDetay(s, a, X) {
    const n = a.v.n;
    let k = a.ac || X.b.tarifZorla || tarifEsle(n);
    const adaylar = k ? [] : tarifAdaylari(n, 4);
    const istek = k ? '' : istekAdi(a.ham || n);
    if (!k && !adaylar.length && !istek) k = X.b.tarif || null;
    const d = k && tarifDetayi(k);
    if (!d) {
      if (adaylar.length) return C(X.sec('tarifAday', ['Birkaç tarif tuttu; hangisini açayım?', 'Bu adla birden çok tarifim var. Hangisi?', 'Şunlardan hangisini istersin?']), { ciplar: adaylar.map((x) => `${x.ad} tarifi`), bekleyen: 'tarifDetay', adimlar: ['Tarif kitabını açtım', `${adaylar.length} tarif adı tuttu`] });
      if (istek) {
        const kat = kategoriBul(n);
        const yakin = benzerler(n, { kat });
        if (yakin.length) {
          const l = yakin.map(tarifBilgi).filter(Boolean);
          return C(`${istek} tarifim yok ama çok yakını var: ${l.map((b) => b.ad).join(', ')}.`, {
            w: { tip: 'tarif', kler: yakin, ekle: false }, adimlar: ['Tarif kitabını açtım', `“${istek}” adında tarif bulamadım`, 'Adı ve malzemesi en yakın olanları seçtim'],
            gosterilen: yakin, tarifBekleyen: { istek: n, ad: istek, kat, oneriler: yakin, tur: 1, goster: yakin },
            ciplar: [`${l[0].ad} tarifi`, 'Bunları beğenmedim', 'Başka tür öner'],
          });
        }
        return C(`${istek} tarifim yok; benzerini de bulamadım. Ne tür bir şey istersin?`, { ciplar: ['Salata öner', 'Çorba öner', 'Tavuklu öner'], adimlar: ['Tarif kitabını açtım', `“${istek}” adında tarif bulamadım`] });
      }
      const o = oneriSec({ ogun: ogunSec(n, X.gun(0).saat), adet: 3, gosterilen: X.b.gosterilen || [] });
      return C('Hangi yemeğin tarifini istersin? Uygulamadaki her yemeğin tarifi bende; internetsiz de açılır.', { ciplar: o.kler.map((x) => `${tarifBilgi(x)?.ad} tarifi`), bekleyen: 'tarifDetay', adimlar: ['Tarif kitabını açtım', 'Hangi yemek olduğunu bulamadım'] });
    }
    const sureli = d.adimlar.filter((x) => x.dk).length;
    const kc = d.kcal != null ? kcal(d.kcal) : null;
    const m = X.sec(`td:${k}`, [
      `${d.ad}: ${d.porsiyon} porsiyon${d.sure ? `, ${sureYaz(d.sure)}` : ''}.${kc ? ` Bir porsiyonu yaklaşık ${kc}.` : ''} Elindeki malzemelere dokun; hazır olunca adım adım birlikte pişirelim.`,
      `İşte ${kisaAd(d.ad).toLocaleLowerCase('tr')}. Önce malzemelere bak; ${sureli ? '“Hazırlanış” sekmesinde süreli adımlar için zamanlayıcı da var.' : 'hazırlanışı tek sekmede, sırasıyla.'}`,
    ]);
    const hafif = d.hafif && tarifDetayi(d.hafif);
    return C(m, {
      w: { tip: 'tarifDetay', k }, tarif: k, tepki: 'mutlu',
      adimlar: ['Tarif kitabını açtım', `${kisaAd(d.ad)} tarifini buldum`, `${d.malzemeler.length} malzemeyi ölçüleriyle çıkardım`, sureli ? 'Süreli adımlara zamanlayıcı koydum' : 'Adımları sıraya koydum'],
      ciplar: [...(hafif ? [`${hafif.ad} tarifi`] : []), 'Kaç kalorim kaldı?', 'Başka tarif öner'],
    });
  },
  // Tür listesi: "salata öner", "çorba tarifleri", "akşama tavuklu bir şey"; her seferinde gösterilmemiş dördü
  tarifTur(s, a, X) {
    const kat = a.kat || X.b.tarifBekleyen?.kat;
    const ad = KATEGORI[kat]?.[0] || 'Tarif';
    const d0 = X.gun(0);
    const kalan = d0.kayit || d0.ogrenme ? null : d0.kalan;
    const o = oneriSec({ kat, kalan: kalan != null && kalan > 0 && kalan < 2000 ? kalan : null, gosterilen: X.b.gosterilen || [] });
    const l = o.kler.map(tarifBilgi).filter(Boolean);
    if (!l.length) return C(`${ad} türünde tarifim yok. Başka bir tür deneyelim mi?`, { ciplar: ['Salata öner', 'Çorba öner', 'Tavuklu öner'] });
    const tur = ad.toLocaleLowerCase('tr');
    const m = X.sec(`tur:${kat}`, [`İşte ${tur} tariflerimden ${l.length} tanesi. Fotoğrafa ya da “Tarifi”ne dokun, açayım.`, `${ad} için şunlar var; hepsi gramıyla, kalorisi hesaplı.`, `${l.length} ${tur} tarifi seçtim. Beğenmezsen başkalarını getiririm.`]);
    return C(m, {
      w: { tip: 'tarif', kler: o.kler, ekle: false }, adimlar: ['Tarif kitabını açtım', `${ad} türündekileri ayırdım`, o.yenilendi ? 'Hepsini göstermiştim; baştan karıştırdım' : 'Daha önce göstermediklerimi seçtim'],
      tarif: o.kler[0], gosterilen: o.kler, tarifBekleyen: { istek: '', kat, oneriler: o.kler, tur: 1, goster: o.kler },
      ciplar: [`${l[0].ad} tarifi`, `Başka ${tur} öner`, 'Başka tür öner'],
    });
  },
  // Önerilenler beğenilmedi: sıcak ve dürüst "bizde yok"; tarif uydurulmaz
  tarifRed(s, a, X) {
    const tb = X.b.tarifBekleyen || {};
    // İstenen yemeğin adı varsa cümlede geçer: "Maalesef lazanya tarifi bizde yok."
    const ad = tb.ad ? tb.ad.toLocaleLowerCase('tr') : '';
    const m = ad ? X.sec('tarifRed', [
      `Maalesef ${ad} tarifi bizde yok. Buradaki her tarif gramıyla ölçülü, kalorisi hesaplı; yanlış kalori yazmamak için tarif uydurmuyorum. Yine de en yakın yemeği seçip öğününe yazabilirsin.`,
      `Üzgünüm, ${ad} tarifi bende yok. Tarifleri gram gram hesapladığım için bilmediğimi uydurmam; kalorin yanlış çıkar. İstersen en yakın yemeği seçip kaydedebilirsin.`,
      `Bunu sana dürüstçe söyleyeyim: ${ad} tarifi bende yok. Her tarifin kalorisi ölçüye göre hesaplı, o yüzden yenisini kafadan yazmıyorum. Benzer bir yemeği seçip öğününe ekleyebilirsin.`,
    ]) : X.sec('tarifRed', [
      'Maalesef bizde yok. Buradaki her tarif gramıyla ölçülü, kalorisi hesaplı; yanlış kalori yazmamak için tarif uydurmuyorum. Yine de en yakın yemeği seçip öğününe yazabilirsin.',
      'Üzgünüm, o tarif bende yok. Tarifleri gram gram hesapladığım için bilmediğimi uydurmam; kalorin yanlış çıkar. İstersen en yakın yemeği seçip kaydedebilirsin.',
      'Bunu sana dürüstçe söyleyeyim: bende yok. Her tarifin kalorisi ölçüye göre hesaplı, o yüzden yenisini kafadan yazmıyorum. Benzer bir yemeği seçip öğününe ekleyebilirsin.',
    ]);
    return C(m, { tarifBekleyen: tb.oneriler ? tb : null, ciplar: ['Başka öner', 'Başka tür öner', 'Kaç kalorim kaldı?'], eylemler: [E.ogunEkle] });
  },
  // "Başka": bir tur daha (aynı istek ya da tür); bitince kibar "yok"
  tarifBaska(s, a, X) {
    if (a.turSor) return C('Hangi türden bakalım?', { ciplar: ['Salata öner', 'Çorba öner', 'Tavuklu öner', 'Balık öner', 'Sebze yemeği öner'], adimlar: [] });
    const tb = X.b.tarifBekleyen || {};
    const haric = tb.goster || [];
    const yeni = tb.tur >= 2 ? [] : tb.istek ? benzerler(tb.istek, { kat: tb.kat, haric }) : oneriSec({ kat: tb.kat, gosterilen: [...(X.b.gosterilen || []), ...haric] }).kler.filter((x) => !haric.includes(x));
    if (!yeni.length) return C(tb.ad ? X.sec('tarifBitti', [`${tb.ad} için elimdeki en yakın tarifler bunlardı; ${tb.ad.toLocaleLowerCase('tr')} tarifi maalesef bizde yok. Başka bir tür deneyelim mi?`, `${tb.ad} tarifi bende yok, ona yakın başka tarifim de kalmadı. İstersen başka bir türden bakalım.`]) : X.sec('tarifBitti', ['Elimdeki en yakın tarifler bunlardı; daha fazlası maalesef yok. Başka bir tür deneyelim mi?', 'Buna yakın başka tarifim kalmadı. İstersen başka bir türden bakalım.']), { ciplar: ['Salata öner', 'Çorba öner', 'Tavuklu öner'] });
    const l = yeni.map(tarifBilgi).filter(Boolean);
    return C(X.sec('tarifBaska', ['Şunlara da bakalım:', 'Bir tur daha getirdim:', 'Bunlar da yakın:']) + ` ${l.map((b) => b.ad).join(', ')}.`, {
      w: { tip: 'tarif', kler: yeni, ekle: false }, adimlar: ['Tarif kitabını yeniden açtım', 'Gösterdiklerimi dışarıda bıraktım'],
      gosterilen: yeni, tarifBekleyen: { ...tb, oneriler: yeni, tur: (tb.tur || 1) + 1, goster: [...haric, ...yeni] },
      ciplar: [`${l[0].ad} tarifi`, 'Bunları beğenmedim', 'Başka tür öner'],
    });
  },
  kacKalori(s, a) {
    const b = (a.besinId && besinListesi().find((x) => x.b.id === a.besinId)?.b) || besinBul(a.v.n); // "kaç kalori o?": son besin
    if (!b) {
      const ad = markaAdaylari(a.v.n);
      if (ad.length) return C(`${ad[0].marka} markasının birçok ürünü var; hangisini soruyorsun? Ürünün adını yaz, ör. "${ad[0].ad}".`, { bekleyen: 'kacKalori', adimlar: ['Sorunu okudum', `Markayı buldum: ${ad[0].marka}`, 'Ürünü seçemedim'], ciplar: ad.map((x) => `${x.ad} kaç kalori?`) });
      return C('Hangi yiyeceği soruyorsun? Adını yaz, besin listemden bakayım (ör. "mercimek çorbası").', { bekleyen: 'kacKalori', adimlar: ['Sorunu okudum', 'Yiyecek adı bulamadım'] });
    }
    const gr = a.v.n.match(/(\d{2,4}) ?(g|gr|gram|ml)( |$)/);
    const adetM = a.v.n.match(/(^| )(\d{1,2}|bir|iki|uc|dort|bes|yarim) (adet|dilim|tane|kase|bardak|porsiyon|kasik|tabak|avuc|kepce|paket|kutu|sise)/);
    const SAY = { bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, yarim: 0.5 };
    // "bir paket", "bir kutu": ürünün paket porsiyonu varsa o (markalı ürünlerde etiketteki paket gramajı)
    const paketSoru = /(^| )(paket|paketi|kutu|kutusu|sise|sisesi)( |$)/.test(a.v.n);
    const paketPor = b.por?.find(([l]) => /paket|kutu|şişe/.test(l));
    // Markalı üründe paket büyükse (aile boyu) varsayılan etiketteki porsiyon, o da yoksa 100 g; paketin tamamı ayrıca söylenir
    const porsiyonPor = b.por?.find(([l]) => /porsiyon/.test(l));
    const por = (paketSoru && paketPor) || (b.marka && paketPor && paketPor[1] > 150 ? porsiyonPor || [/ml/.test(paketPor[0]) ? '100 ml' : '100 g', 100] : null) || b.por?.[0] || ['100 g', 100];
    let g = por[1], ad = por[0];
    if (gr) { g = +gr[1]; ad = `${g} ${gr[2] === 'ml' ? 'ml' : 'g'}`; } else if (adetM) { const n = SAY[adetM[2]] ?? +adetM[2]; g = por[1] * n; ad = n === 1 ? por[0] : `${ondalikSabit(n)} × ${por[0]}`; }
    const k = Math.round((b.k * g) / 100);
    const adim = ['Sorunu okudum', `Besin listemde buldum: ${b.ad}`, `${ad} için hesapladım`];
    if (b.yk) adim.push('Değer zincirin tablosundan değil, benzer tariflerin ortalamasından');
    else if (b.marka) adim.push('Değer ürünün etiketinden (Open Food Facts)');
    // Markalı üründe şeker ve tuz da söylenir (atıştırmalık seçiminde ikisi belirleyici); 100 ml içecekte "100 ml"
    const yuz = /ml/.test(por[0]) ? '100 ml' : '100 gramı';
    const seker = b.marka && b.sk != null ? ` Bu miktarda ${sayi((b.sk * g) / 100)} g şeker var.` : '';
    const paketTum = b.marka && paketPor && paketPor[1] !== g && !gr && !adetM ? ` Paketin tamamı (${paketPor[0].replace(/^1 [a-zçğışöü/]+ \((.*)\)$/, '$1')}) ${kcal(Math.round((b.k * paketPor[1]) / 100))}.` : '';
    const yuzCumle = g === 100 ? '' : ` ${yuz === '100 ml' ? '100 mililitresi' : yuz} ${kcal(b.k)}.`;
    return C(`${b.ad}: ${ad} yaklaşık ${kcal(k)}, ${sayi((b.p * g) / 100)} g protein.${seker}${paketTum}${yuzCumle}${b.yk ? ' Zincirin kendi tablosu değil, benzer tariflerin ortalaması.' : ''}`, {
      kartlar: [{ tip: 'bilgi', mono: 'kcal', baslik: b.ad, alt: ad, deger: sayi(k), birim: 'kcal' }], eylemler: [E.ogunEkle], adimlar: adim, baglam: { besin: b.id }, ciplar: b.marka && !b.yk ? ['Atıştırmalık nasıl seçilir?', 'Kaç kalorim kaldı?'] : ['Kaç kalorim kaldı?', 'Ne pişireyim?'],
    });
  },
  // 17 Aralık: ürün kataloğu (js/mebraUrun.js): değer, seçenek, karşılaştırma, filtre ve takas
  urun(s, a, X) {
    const u = a.urun;
    const kisa = (b) => b.ad.replace(/\s*\(.*?\)\s*/g, ' ').trim();
    if (u.tur === 'deger') {
      const r = U.degerCevabi(u.b, a.v.n, u.ozellik);
      return C(r.metin, { kartlar: [{ tip: 'bilgi', mono: 'kcal', baslik: u.b.ad, alt: r.adEt, deger: sayi(r.k), birim: 'kcal' }], eylemler: [E.ogunEkle], adimlar: r.adimlar, baglam: { besin: u.b.id },
        ciplar: [u.b.yk ? 'Kaç kalorim kaldı?' : 'Daha hafif bir benzeri var mı?', 'Bunu ekle'] });
    }
    if (u.tur === 'sec') { const r = U.secimCevabi(u.adaylar, u.ek); return C(r.metin, { ciplar: r.ciplar, adimlar: r.adimlar }); }
    if (u.tur === 'kars') {
      const r = U.karsilastirmaCevabi(u.iki, u.ozellik);
      if (r) return C(r.metin, { adimlar: r.adimlar, ciplar: r.ciplar });
      const bulunan = u.iki.find(Boolean);
      const eksik = u.parca[u.iki.indexOf(null)];
      return C(`${kisa(bulunan)} ürününü buldum, “${eksik}” için ürün bulamadım. Adını marka ile yazarsan karşılaştırayım.`, { adimlar: ['Sorunu iki parçaya ayırdım', `Bulduğum: ${bulunan.ad}`], ciplar: [`${kisa(bulunan)} kaç kalori?`] });
    }
    if (u.tur === 'filtre') {
      const d = X.gun(0);
      const r = U.filtreCevabi(u, { kalan: d.kayit || d.ogrenme ? null : d.kalan });
      return C(r.metin, { adimlar: r.adimlar, ciplar: r.ciplar, baglam: r.urunler?.length ? { besin: r.urunler[0].id, urunler: r.urunler.map((x) => x.id) } : {} }); // 120/mebran: liste (senaryo seçimi)
    }
    if (u.tur === 'takas') { const r = U.takasCevabi(u.b, { doyurucu: u.doyurucu }); return C(r.metin, { adimlar: r.adimlar, ciplar: r.ciplar, baglam: { besin: (r.urunler?.[0] || u.b).id, urunler: [u.b.id, ...(r.urunler || []).map((x) => x.id)] } }); }
    return C('Hangi ürünü soruyorsun? Marka ve adını yaz.', { adimlar: ['Sorunu okudum'] });
  },
  protein(s, a, X) {
    const d = X.gun(a.zaman === 'dun' ? -1 : 0);
    if (s.profil.saglik?.bobrek) return C(`Böbrek hastalığında protein miktarını doktorun belirler. Kiloa'daki hedefin ${sayi(d.pl.protein)} g; değiştirmek için doktorunun önerdiği sayıyı Sağlık'ta yazabilirsin.`, { eylemler: [E.saglik], adimlar: ['Sağlık bilgini gördüm'] });
    const adim = ['Bugün yazdığın proteini topladım', `Protein hedefini aldım: ${sayi(d.pl.protein)} g`];
    const kalan = Math.max(0, d.pl.protein - d.t.p);
    const kaynak = 'Kolay kaynaklar: yoğurt, yumurta, tavuk, ton balığı, mercimek ve lor.';
    const m = /(nedir|ne demek|neden|niye|ne ise)/.test(a.v.n)
      ? `Protein kası korur ve tok tutar; kilo verirken kas kaybını azaltır. Senin günlük hedefin ${sayi(d.pl.protein)} g, bugün ${sayi(d.t.p)} g yazdın. ${kaynak}`
      : kalan ? `Bugün ${sayi(d.t.p)} g protein yazdın, hedefin ${sayi(d.pl.protein)} g; ${sayi(kalan)} g kaldı. ${kaynak}` : `Protein hedefin tamam: ${sayi(d.t.p)} g. Güzel iş.`;
    return C(m, { adimlar: adim, ciplar: ['Ne pişireyim?', 'Ara öğün fikri'], tepki: kalan ? null : 'kutlama' });
  },
  ogunFikri(s, a, X) {
    const d = X.gun(0);
    const ogun = /kahvalti/.test(a.v.n) ? 'kahvalti' : 'ara';
    const { liste } = tarifSec(s, { ogun, kalan: d.kayit || d.ogrenme ? null : Math.max(0, d.kalan) || null, sira: X.sira, adet: 2 });
    const hazir = ogun === 'kahvalti'
      ? X.sec('ogunFikri-k', ['Haşlanmış yumurta, peynir, domates-salatalık ve tam buğday ekmek tok tutar.', 'Yulaf, yoğurt ve bir avuç meyve hızlı ve doyurucu bir kahvaltı olur.', 'Menemen ve bir dilim ekmek: protein ve sebze bir arada.'])
      : X.sec('ogunFikri-a', ['Bir kase yoğurt, bir meyve ya da bir avuç çiğ badem iyi ara öğündür.', 'Ayran ve bir meyve; ya da lor peyniri ve salatalık.', 'Haşlanmış yumurta ya da bir kase cacık tok tutar ve hafiftir.']);
    return C(`${hazir}${liste.length ? ` Tariflerden: ${liste.map((t) => `${t.ad} (${kcal(t.deger.k)})`).join(', ')}.` : ''}`, { kartlar: liste.map(tarifKarti), adimlar: [`${buyukBas(OGUN_AD[ogun])} seçeneklerine baktım`, 'Protein ve lifi yüksek olanları öne aldım'], ciplar: ['Ne pişireyim?', 'Protein nereden alırım?'] });
  },

  // ---------- Kilo ve tartı ----------
  kiloTrend(s, a, X) {
    if (kayitModu(s.profil)) return C(`${HAMILE_KILO} Tartını yazmaya devam edebilirsin; yorumu doktoruna bırakıyorum.`, { adimlar: ['Kayıt modunu gördüm'], eylemler: [E.tarti] });
    const o = kiloOzeti(s);
    if (!o) return C('Henüz tartı yok. İlk tartını yaz; bir haftada yönün belli olmaya başlar.', { eylemler: [E.tarti], adimlar: ['Tartı kayıtlarına baktım: yok'] });
    const adim = [`${o.adet} tartını okudum`, 'Günlük dalgalanmayı süzüp trendi hesapladım'];
    if (o.ilkHafta) return C(`Son tartın ${kg(o.son.kg)}. İlk hafta tartı günden güne oynar; yön bir haftadan sonra netleşir. Şimdilik ${o.adet} tartın var.`, { adimlar: adim, eylemler: [E.ilerleme] });
    const bas = o.ilkFark < 0 ? `Başladığından beri ${kg(-o.ilkFark)} verdin.` : o.ilkFark > 0 ? `Başlangıca göre ${kg(o.ilkFark)} yukarıdasın.` : 'Başlangıçla aynı yerdesin.';
    const hafta = o.haftalik == null ? '' : o.yon === 'azalis' ? ` Bu hafta trend ${kg(-o.haftalik)} aşağıda.` : o.yon === 'artis' ? ` Bu hafta trend ${kg(o.haftalik)} yukarıda; çoğu zaman su, birkaç güne iner.` : ' Bu hafta trend sabit.';
    adim.push('Başlangıçla karşılaştırdım');
    const w = tartiWidget(s, X.gun(0).a);
    const m = X.sec('kiloTrend', [`Son tartın ${kg(o.son.kg)}, trendin ${kg(o.trend)}. ${bas}${hafta}`, `${bas} Tek tek tartılar oynasa da trendin ${kg(o.trend)}; son tartın ${kg(o.son.kg)}.${hafta}`]);
    return C(m, {
      kartlar: w ? [] : [{ tip: 'bilgi', mono: 'kg', baslik: 'Trend', alt: `Son tartı ${kg(o.son.kg)}`, deger: ondalikSabit(Math.round(o.trend * 10) / 10), birim: 'kg' }], w,
      adimlar: adim, eylemler: [E.ilerleme], tepki: o.ilkFark < -1 ? 'mutlu' : null, ciplar: ['Hedefime ne zaman ulaşırım?', 'Haftalık ortalamam ne?', 'Tartı neden oynuyor?'],
    });
  },
  haftalikOrt(s, a, X) {
    const bugun = X.gun(0).a;
    const tartilar = (s.tarti || []).filter((x) => Number.isFinite(x.kg));
    const ort = (b, e) => { const l = tartilar.filter((x) => x.t >= b && x.t <= e).map((x) => x.kg); return l.length ? l.reduce((p, x) => p + x, 0) / l.length : null; };
    const buH = ort(gunEkle(bugun, -6), bugun), onceH = ort(gunEkle(bugun, -13), gunEkle(bugun, -7));
    const gunler = [...Array(7).keys()].map((i) => gunEkle(bugun, -i)).map((t) => gunToplam(t)).filter((t) => t.kayit);
    const kOrt = gunler.length ? gunler.reduce((p, t) => p + t.k, 0) / gunler.length : null;
    const adim = ['Son 7 günün tartılarını ortaladım', 'Önceki 7 günle karşılaştırdım', 'Son 7 günün kalorisini ortaladım'];
    if (kayitModu(s.profil)) return C(`Son 7 günde ${gunler.length} gün öğün yazdın${kOrt != null ? `; günde ortalama ${kcal(kOrt)}` : ''}. ${HAMILE_KILO}`, { adimlar: adim.slice(2) });
    const parca = [];
    if (buH != null) parca.push(`Bu haftanın tartı ortalaması ${kg(buH)}${onceH != null ? `; önceki hafta ${kg(onceH)}, fark ${buH <= onceH ? '−' : '+'}${kg(Math.abs(buH - onceH))}` : ''}.`);
    else parca.push('Bu hafta tartı yok.');
    if (kOrt != null) parca.push(`Yazdığın ${gunler.length} günde ortalama ${kcal(kOrt)} yedin.`);
    parca.push('Tek tek günler oynar; ortalama asıl yönü gösterir.');
    return C(parca.join(' '), { adimlar: adim, w: tartiWidget(s, bugun), eylemler: [E.ilerleme] });
  },
  durgunluk(s, a, X) {
    if (kayitModu(s.profil)) return C(`${HAMILE_KILO} Kilo değişimi hakkında doktoruna danışmak en doğrusu.`, { adimlar: ['Kayıt modunu gördüm'] });
    const hiz = haftalikHiz(21);
    const o = kiloOzeti(s);
    const bugun = X.gun(0).a;
    const ik = haftaOrtalamalari(s, bugun);
    const adim = ['Son 14 günlük tartını sıraladım', '7 günlük ortalamayı hesapladım', 'Günlük oynamayı ayırdım'];
    // Ortalama indiyse: "Durmadın, sadece su oynatıyor" (iki haftanın ortalaması gerçek tartılardan)
    if (ik && ik.once - ik.son >= 0.1) {
      const m = X.sec('durgunluk-iniyor', [
        `Durmadın, sadece su oynatıyor. Günlük tartın ${kg(ik.oynama)} aralığında inip çıkıyor ama haftalık ortalaman geçen hafta ${kg(ik.once)} iken bu hafta ${kg(ik.son)}. Bu doğru yolda olduğunu gösteriyor.`,
        `Tartı her gün su, tuz ve uykuyla oynar; o yüzden tek güne bakma. Ortalaman bir haftada ${kg(ik.once - ik.son)} indi; doğru yoldasın.`,
      ]);
      return C(m, { adimlar: adim, w: tartiWidget(s, bugun), tepki: 'mutlu', eylemler: [E.ilerleme], ciplar: ['Kalori açığı ne?', 'Tartı neden oynuyor?'] });
    }
    const veri = hiz == null ? 'Elimde üç haftalık trend için yeterli tartı yok.' : hiz < -0.1 ? `Aslında trendin son üç haftada haftada ${kg(-hiz)} aşağı iniyor; tek tek tartılar bunu saklıyor olabilir.` : `Son üç haftada trendin neredeyse düz (haftada ${hiz <= 0 ? '−' : '+'}${kg(Math.abs(hiz))}).`;
    const ogren = o?.ilkHafta ? ' İlk haftalarda su kaybı ve geri dönüşü tartıyı yanıltır.' : '';
    adim.push('Durgunluğun olası nedenlerini sıraladım');
    return C(`${veri}${ogren} İki haftadan kısa duraklama normaldir; vücut su tutup bırakır. Yapabileceklerin: her şeyi yaz (yağ, içecek dahil), porsiyonları bir hafta tart, haftada en az 3 kez tartıl. Sayılarını düşürmeye gerek yok; güvenli sınırdasın.`,
      { adimlar: adim, w: tartiWidget(s, bugun), tepki: 'yumusak', eylemler: [E.ilerleme], ciplar: ['Tartı neden oynuyor?', 'Haftalık ortalamam ne?', 'Kalori açığı ne?'] });
  },
  suTutma(s, a, X) {
    if (kayitModu(s.profil)) return C(`${HAMILE_KILO} Ani şişlik ya da ödem fark edersen doktoruna haber ver.`, { adimlar: ['Kayıt modunu gördüm'] });
    const dun = gunEkle(X.gun(0).a, -1);
    const t = gunToplam(dun);
    const pl = plan(s.profil);
    const adim = ['Dünkü kayıtlarına baktım'];
    let veri = '';
    if (t.s > pl.sodyum) { veri = ` Dün sodyumun ${sayi(t.s)} mg idi (önerilen ${sayi(pl.sodyum)} mg); artışın büyük kısmı büyük ihtimalle su.`; adim.push('Dünkü sodyumun yüksek olduğunu gördüm'); }
    else if (t.c > pl.karb * 1.2) { veri = ' Dün karbonhidrat biraz yüksekti; karbonhidrat vücutta su ile depolanır.'; adim.push('Dünkü karbonhidratı karşılaştırdım'); }
    else adim.push('Dünkü tuz ve karbonhidrat normal');
    return C(`Tartıdaki ani artış çoğu zaman yağ değil su. 1 kg yağ için yaklaşık 7.700 kcal fazla yemek gerekir; bir günde bu olmaz.${veri} Tuzlu yemek, geç akşam yemeği, yorgunluk, kas ağrısı ve regl su tutturur; birkaç günde geri iner. Haftalık ortalamaya bak.`,
      { adimlar: adim, w: tartiWidget(s, gunEkle(dun, 1)), tepki: 'yumusak', ciplar: ['Haftalık ortalamam ne?', 'Tuz neden önemli?'] });
  },
  hedefTarih(s, a, X) {
    if (kayitModu(s.profil)) return C(`${HAMILE_KILO} Bu dönemde tarih hesabı yapmıyorum.`, { adimlar: ['Kayıt modunu gördüm'] });
    const p = s.profil;
    if (!p.hedefKilo) return C('Profilinde hedef kilo yok; ekleyince tahmini tarih hesaplayabilirim.', { eylemler: [E.daha], adimlar: ['Profilinde hedef kilo aradım'] });
    let tt = null;
    try { tt = tahmin(); } catch { tt = null; }
    const adim = ['Tartı trendini aldım', `Hedef kilonu aldım: ${kg(p.hedefKilo)}`];
    if (tt?.ulasti) return C(`Trendin hedef kilona (${kg(p.hedefKilo)}) ulaşmış görünüyor. Bakım dönemine geçmeyi düşünebilirsin.`, { adimlar: adim, tepki: 'kutlama' });
    if (!tt?.tarih) return C('Tahmin için birkaç haftalık tartı lazım. Haftada 3 kez tartılırsan tarih hesaplayabilirim.', { adimlar: adim, eylemler: [E.tarti] });
    adim.push('Enerji modeliyle (Hall) haftaları ilerlettim');
    const simdi = X.simdi;
    const aralik = tt.iyimser && tt.kotumser ? ` (${tarihMetni(tt.iyimser, simdi)} ile ${tarihMetni(tt.kotumser, simdi)} arası)` : '';
    return C(`Bu gidişle ${kg(p.hedefKilo)} hedefine yaklaşık ${tarihMetni(tt.tarih, simdi)} civarı varırsın${aralik}. ${kg(tt.kalan)} kaldı. Tarih, kayıtlarına göre her hafta güncellenir.`, {
      kartlar: [{ tip: 'bilgi', mono: 'kg', baslik: 'Tahmini tarih', alt: `${kg(tt.kalan)} kaldı`, deger: `${tt.tarih.getDate()} ${AYLAR[tt.tarih.getMonth()].slice(0, 3)}`, birim: String(tt.tarih.getFullYear()) }],
      adimlar: adim, eylemler: [E.ilerleme], ciplar: ['Kilom nasıl gidiyor?', 'Daha hızlı verebilir miyim?'],
    });
  },

  // "Üç ay sonra kaç kilo olurum": bugünkü hızla kaba tahmin; hız düştükçe gerçek sayı biraz yukarıda kalır
  ileriKilo(s, a, X) {
    if (kayitModu(s.profil)) return C(`${HAMILE_KILO} Bu dönemde tahmin yapmıyorum.`, { adimlar: ['Kayıt modunu gördüm'] });
    const hf = Math.min(52, a.hafta || 4); const hiz = haftalikHiz(21); const son = kiloOzeti(s)?.trend ?? s.tarti?.at(-1)?.kg;
    if (hiz == null || !son) return C('Bunu söyleyebilmem için birkaç haftalık tartı lazım. Haftada üç kez tartılırsan tahmin edebilirim.', { eylemler: [E.tarti], adimlar: ['Tartı kayıtlarına baktım'] });
    if (hiz > -0.05) return C('Son haftalarda kilon hemen hemen yerinde duruyor; bu gidişle o tarihte de bugünküne yakın olursun. Önce hızı biraz canlandıralım mı?', { eylemler: [E.ilerleme], adimlar: ['Son üç haftanın hızına baktım'], ciplar: ['Neden kilo vermiyorum?', 'Bugün ne yapayım?'] });
    const alt = Math.max(son + hiz * hf, s.profil.hedefKilo || 0); const ust = Math.max(son + hiz * hf * 0.7, alt); const ad = a.sure || `${hf} hafta`;
    return C(`Bu hızla ${ad} sonra yaklaşık ${kg(alt)}${ust - alt >= 0.5 ? ` ile ${kg(ust)} arası` : ''} olursun. Kilo indikçe hız yavaşlar, o yüzden aralık verdim; kesin söz değil, tahmin.`, { eylemler: [E.ilerleme], adimlar: ['Son üç haftanın hızına baktım', 'Hız yavaşlamasını hesaba kattım'], ciplar: ['Hedefime ne zaman ulaşırım?', 'Kilom nasıl gidiyor?'] });
  },

  sebzeBugun(s, a, X) {
    const d = sebzeMeyve(X.gun(0).a); const n = Math.round((d?.toplam ?? d?.porsiyon ?? 0) * 10) / 10; const h = d?.hedef || 5;
    const yazO = (z) => String(Math.round(z * 10) / 10).replace('.', ',');
    return C(n <= 0 ? 'Bugün yazdıklarında sebze ya da meyve görünmüyor. Akşama bir kase salata ya da bir elma iyi gider.' : n >= h ? `Bugün ${yazO(n)} porsiyon sebze ve meyve görünüyor, günün ${h} porsiyonu tamam.` : `Bugün yaklaşık ${yazO(n)} porsiyon sebze ve meyve yemişsin. ${h} porsiyona ${yazO(Math.max(0, h - n))} kaldı.`, { adimlar: ['Bugünkü öğünlerine baktım'], ciplar: ['Bugün ne yedim?', 'Ne pişireyim?'] });
  },
  adimKalori(s, a, X) {
    const d = X.gun(0); const n = s.gunler?.[d.a]?.adim || 0; if (!n) return C('Bugün için adım kaydın yok; adımın gelince yaktığını da söylerim.', { adimlar: ['Bugünkü adımına baktım'] });
    return C(`Bugünkü ${sayi(n)} adımın yaklaşık ${kcal(adimKcal(n, s.profil))} yaktırmıştır. Bu bir tahmindir; günlük hedefin hareketini zaten hesaba katar, üstüne ayrıca yemek ekleme.`, { adimlar: ['Bugünkü adımına baktım', 'Kilona göre hesapladım'], ciplar: ['Bugün kaç adım attım?', 'Adımımı nasıl artırırım?'] });
  },

  // ---------- Kavramlar (sade dil; KOORDINASYON §8) ----------
  kavramKalori(s) {
    return C('Kalori, yediğin şeyin vücuda verdiği enerjinin ölçüsü. Kiloa her gün için bir sayı hesaplar; bunun biraz altında yersen vücut eksik kalan enerjiyi depolardan, yani yağdan alır. Saymak için her şeyi tek tek bilmen gerekmez; yazdıkça uygulama toplar.', { adimlar: ['Kavramı sade anlatacağım'], ciplar: ['Kalori açığı ne?', 'Kaç kalorim kaldı?'] });
  },
  kaloriAcigi(s, a, X) {
    const p = s.profil;
    if (kayitModu(p)) return C('Hamilelikte ve emzirirken daha az yeme hesabı yapılmaz; Kiloa yalnız kayıt tutar. Ne kadar yemen gerektiğini doktorun söyler.', { adimlar: ['Kayıt modunu gördüm'] });
    const pl = plan(p);
    const acik = Math.max(0, pl.tdee - pl.hedef);
    const taban = pl.tabanaTakildi ? ` Hedefin tabana (${kcal(p.cinsiyet === 'k' ? 1200 : 1500)}) dayandı; daha aşağı inmez.` : '';
    const m = X.sec('kaloriAcigi', [
      `Kalori açığı, gün içinde yaktığın ile yediğin arasındaki fark. Sen günde yaklaşık ${kcal(pl.tdee)} yakıyorsun, hedefin ${kcal(pl.hedef)}; aradaki ${kcal(acik)} açık kilo verdirir. Bu açık güvenli sınırda: günde en çok 1.000 kcal ve harcamanın %30'u.${taban}`,
      `Basitçe: vücudun her gün yaklaşık ${kcal(pl.tdee)} harcıyor. Sen ${kcal(pl.hedef)} yersen aradaki fark yağdan karşılanır; buna açık diyoruz. Açığı günde en çok 1.000 kcal ve harcamanın %30'u ile sınırlı tutuyorum.${taban}`,
    ]);
    const basit = `Şöyle düşün: vücudun bir kumbara. Harcadığından az koyarsan eksiği yağdan tamamlar. Günde ${kcal(acik)} eksik, haftada yaklaşık ${kg((acik * 7) / 7700)} eder. Daha fazlası seni yorar; o yüzden sınırı ben tutarım.`;
    return C(m, { w: { tip: 'acik', yakilan: Math.round(pl.tdee), hedef: Math.round(pl.hedef), acik: Math.round(acik), basit },
      adimlar: ['Profilinden günlük yakımını hesapladım', 'Hedef kalorinle karşılaştırdım', 'Güvenlik sınırlarını kontrol ettim'], ciplar: ['TDEE nedir?', 'Neden daha az yemiyorum?'] });
  },
  tdee(s) {
    const pl = plan(s.profil);
    const kaynak = pl.tdeeKaynak === 'veri' ? 'Bu sayı artık tartı ve yemek kayıtlarından ölçülüyor.' : pl.tdeeKaynak === 'karma' ? 'Bu sayı formül ile kayıtlarının karışımı; kayıt yazdıkça kayıtların ağırlığı artar.' : 'Şimdilik formülle hesaplandı; kayıt yazdıkça tartından öğrenilir.';
    return C(`TDEE, bir günde toplam harcadığın enerji: dinlenirken yaktığın (BMR) artı hareketin. Seninki yaklaşık ${kcal(pl.tdee)}. ${kaynak}`, { adimlar: ['Profilinden harcamanı hesapladım', 'Kaynağını kontrol ettim'], ciplar: ['BMR nedir?', 'Kalori açığı ne?'] });
  },
  bmr(s) {
    const pl = plan(s.profil);
    return C(`BMR, hiç kıpırdamasan bile vücudunun nefes, kalp atışı ve ısı için yaktığı enerji. Seninki yaklaşık ${kcal(pl.bmr)}; kilo, boy, yaş ve cinsiyetinden Mifflin‑St Jeor formülüyle hesaplanır. Günlük harcaman (TDEE) bunun üstüne hareketini ekler.`, { adimlar: ['Profilinden BMR hesapladım'], ciplar: ['TDEE nedir?', 'Neden daha az yemiyorum?'] });
  },
  taban(s, a) {
    const p = s.profil;
    if (kayitModu(p)) return C('Hamilelikte ve emzirirken daha az yemek ya da öğün atlamak önerilmez. Ne kadar yemen gerektiğini doktorun ve diyetisyenin söyler.', { adimlar: ['Kayıt modunu gördüm'], tepki: 'yumusak' });
    const taban = p.cinsiyet === 'k' ? 1200 : 1500;
    const pl = plan(p);
    const hizli = /(hizli|daha az|az yesem|ac kal|atla|yemesem|yemeyecegim|dusur|sok|800|900|1000|ayda \d+ kilo|haftada \d+ kilo)/.test(a.v.n);
    // Diyetisyen denetimi P1-4: hız sorusunda kişinin kilosuna göre güvenli hız (haftada kilonun %0,5–1'i)
    const hizSorusu = /(ayda|haftada) \d+ kilo/.test(a.v.n) && p.kilo && !kiloVermeEngeli(p);
    // Kalori sınırı düşük kişide aralığın üstü Profil'de seçilebilen en yüksek hızı geçmez (js/calc.js hizSecenekleri)
    const enHizli = hizSorusu ? Math.max(0, ...hizSecenekleri({ ...p, mod: 'kayip' }, undefined, { kayitli: true }).filter((x) => !x.kilit).map((x) => x.haftalikKg || 0)) : 0;
    const dar = enHizli > 0.05 && enHizli < p.kilo * 0.01 - 0.05;
    const guvenli = hizSorusu ? dar ? `Güvenli hız haftada kilonun %0,5–1'i kadardır; senin kalori sınırınla bu haftada en çok ${kg(enHizli)}, ayda yaklaşık ${kg(enHizli * 4)} eder. Daha hızlısının büyük kısmı su ve kastır, çoğu geri gelir. ` : `Güvenli hız haftada kilonun %0,5–1'i: senin için haftada ${kg(p.kilo * 0.005)}–${kg(p.kilo * 0.01)}, ayda yaklaşık ${kg(p.kilo * 0.02)}–${kg(p.kilo * 0.04)}. Daha hızlısının büyük kısmı su ve kastır, çoğu geri gelir. ` : '';
    // Önek varsa cümle ortasında küçük harf ("… ama erkeklerde"); aç kalma niyetinde önce açlığın etkisi
    const aclik = /(yemeyecegim|ac kal|yemesem|atla)/.test(a.v.n);
    const onek = hizSorusu ? '' : aclik ? 'Aç kalmak ya da öğün atlamak ertesi gün daha çok yedirir. Ayrıca ' : hizli ? 'Daha az yemek ilk günlerde hızlı görünür ama ' : '';
    const cins = p.cinsiyet === 'k' ? 'Kadınlarda' : 'Erkeklerde';
    return C(`${guvenli}${onek}${onek ? cins.toLocaleLowerCase('tr') : cins} ${kcal(taban)}'in altına inmiyorum. Çok az yemek kas kaybını, yorgunluğu ve sonra geri almayı artırır; vitamin ve protein ihtiyacını karşılamak da zorlaşır. Açığı da günde en çok 1.000 kcal ve harcamanın %30'u ile sınırlı tutuyorum. Senin hedefin ${kcal(pl.hedef)}; bu sınırların içinde.`,
      { adimlar: ['Güvenlik sınırlarını aldım', `Hedefini kontrol ettim: ${kcal(pl.hedef)}`], tepki: 'yumusak', ciplar: ['Kalori açığı ne?', 'Neden kilo vermiyorum?'] });
  },
  makro(s) {
    const pl = plan(s.profil);
    return C(`Makrolar üç ana besin öğesi: protein, karbonhidrat ve yağ. Kalori bunlardan gelir: protein ve karbonhidratın gramı 4, yağın gramı 9 kcal. Senin günlük hedeflerin protein ${sayi(pl.protein)} g, karbonhidrat ${sayi(pl.karb)} g, yağ ${sayi(pl.yag)} g. Yeni başlıyorsan önce kaloriye ve proteine bak; gerisi kendiliğinden yerine oturur.`, { adimlar: ['Günlük makro hedeflerini aldım'], ciplar: ['Protein nereden alırım?', 'Kalori nedir?'] });
  },
  ogrenmeHaftasi(s) {
    const pl = plan(s.profil);
    return C(`İlk hafta öğrenme haftası: sınır yok, yalnızca yediğini yazarsın. Amaç alışkanlığı oturtmak ve gerçekte ne yediğini görmek. 2. haftadan itibaren günlük sayın gösterilir; seninki yaklaşık ${kcal(pl.hedef)}.`, { adimlar: ['Program bilgini okudum'], ciplar: ['Bugün ne yapayım?', 'Kalori nedir?'] });
  },
  sodyum(s, a, X) {
    const d = X.gun(0);
    return C(`Sodyum tuzdan gelir; fazlası vücutta su tutar ve tartıyı geçici artırır. Günlük önerin en çok ${sayi(d.pl.sodyum)} mg; bugün ${sayi(d.t.s)} mg yazdın. Turşu, salamura peynir, hazır çorba ve işlenmiş et en tuzlular.`, { adimlar: ['Bugünkü sodyumu topladım', 'Önerilen sınırı aldım'], ciplar: ['Tartı neden oynuyor?'] });
  },

  // ---------- Motivasyon ----------
  seri(s, a, X) {
    const st = seri(s, X.gun(0).a);
    const adim = ['Kayıt günlerini geriye doğru saydım'];
    const w = zaferWidget(s, X.gun(0).a, st.gun);
    if (st.gun >= 1) {
      const tepki = st.gun >= 3 ? 'kutlama' : null;
      return C(X.sec('seri', [`Serin ${st.gun} gün. Seri, her gün bir şey yazmakla sürer: bir öğün, bir bardak su ya da tartı; hedefi tutturmak şart değil. Haftada bir boş gün seriyi bozmaz.`,
        `${st.gun} gündür kayıt tutuyorsun; bu gerçekten iyi bir seri. Bugün de bir şey yazarsan seri sürer.`]), { adimlar: adim, w, tepki, ciplar: ['Küçük zaferlerim', 'Bugün ne yapayım?'] });
    }
    if (st.donus) return C(`Bir süre ara verdin; önceki serin ${st.donus.oncekiSeri} gündü. Bugün tek bir şey yaz, seri yeniden başlar.`, { adimlar: adim, w, eylemler: [E.ogunEkle], tepki: 'yumusak' });
    return C('Serin bugün başlayabilir: bir öğün, bir bardak su ya da tartı yazman yeter.', { adimlar: adim, w, eylemler: [E.ogunEkle] });
  },
  zafer(s, a, X) {
    const d = X.gun(0);
    const l = [];
    const st = seri(s, d.a);
    if (st.gun >= 2) l.push(`${st.gun} gündür kayıt tutuyorsun`);
    if (d.su >= d.suH) l.push('bugün su hedefin tamam');
    if (d.t.p >= d.pl.protein) l.push('bugün protein hedefini tutturdun');
    const o = kayitModu(s.profil) ? null : kiloOzeti(s);
    if (o && o.ilkFark < -0.5) l.push(`başladığından beri ${kg(-o.ilkFark)} verdin`);
    if (d.yazilan >= 3) l.push('bugün üç öğünü de yazdın');
    const adim = ['Seriye, suya, proteine ve tartılara baktım'];
    if (!l.length) return C('Henüz sayılacak bir zafer yoksa ilkini şimdi kazanabilirsin: bir öğün ya da bir bardak su yaz. Küçük adımlar birikir.', { adimlar: adim, eylemler: [E.ogunEkle] });
    adim.push(`${l.length} gerçek zafer buldum`);
    return C(X.sec('zafer', [`Küçük zaferlerin: ${l.slice(0, 3).join(', ')}. Bunlar tesadüf değil; devam.`, `Bak neler yaptın: ${l.slice(0, 3).join(', ')}. Küçük adımlar birikiyor.`]), { adimlar: adim, w: zaferWidget(s, d.a, st.gun), tepki: 'kutlama', ciplar: ['Serim kaç gün?', 'Kilom nasıl gidiyor?'] });
  },
  zorGun(s, a, X) {
    const d = X.gun(0);
    const adim = ['Bugünkü kayıtlarına baktım'];
    if (d.kayit) return C('Hamilelikte iştah dalgalanır; suçlanacak bir şey yok. Yediklerini yazman yeterli; aklına takılan olursa doktoruna danış.', { adimlar: adim, tepki: 'yumusak', eylemler: [E.ogunEkle] });
    const fazla = d.ogrenme ? 0 : d.t.k - d.hedef;
    const veri = fazla > 0 ? ` Bugün hedefin ${kcal(fazla)} üstünde; bu yaklaşık ${sayi(fazla / 7.7)} g yağ demek, bir haftalık ilerlemenin küçük bir parçası.` : '';
    adim.push(fazla > 0 ? 'Farkın küçük olduğunu hesapladım' : 'Kayıtların sınırın içinde');
    const telafi = /(telafi|yarin ac|ac kal)/.test(a.v.n);
    const m = telafi ? `Telafi için aç kalma ya da öğün atlama; açlık ertesi gün daha çok yedirir ve döngüyü büyütür.${veri} Yarın normal planına dön: kahvaltı, su ve sebze. Şimdi tek şey yap: yediklerini yaz.` : X.sec('zorGun', [
      `Bir gün planı bozmaz; asıl önemli olan sonraki öğün.${veri} Telafi için aç kalma; yarın normal planına dön. Şimdi tek şey yap: yediklerini yaz.`,
      `Herkesin böyle günleri olur ve kayıt tutman zaten doğru yolda olduğunu gösteriyor.${veri} Kendine yüklenme; bir bardak su iç ve yazmayı sürdür.`,
      `Kendini suçlamana gerek yok.${veri} Kilo bir günde değil haftalarda değişir. Bir sonraki öğünü normal ye, kısa bir yürüyüş de iyi gelir.`,
    ]);
    const st = seri(s, d.a);
    return C(m, { adimlar: adim, w: st.gun >= 2 ? zaferWidget(s, d.a, st.gun) : null, tepki: 'yumusak', eylemler: [E.ogunEkle], ciplar: ['Peki ya yarın?', 'Küçük zaferlerim'] });
  },

  // ---------- Uygulama rehberi ----------
  rehberFoto() { return C('Ölçüm sekmesindeki Fotoğraf kartında "Çek" düğmesine dokun; önden ve yandan çekersin. Fotoğraflar yalnız bu telefonda kalır. İki tarih seçip "Karşılaştır" ile farkı görürsün; ayda bir çekmek yeterli.', { eylemler: [E.foto, E.olcum], adimlar: ['Fotoğraf rehberini açtım'] }); },
  rehberHatirlatma() { return C(`Hatırlatmalar Araçlar ve ayarlar’da: öğün, su, tartı ve ölçü için saat seçebilirsin. ${hatirlatmaNotu()}`, { eylemler: [E.hatirlatma], adimlar: ['Hatırlatma rehberini açtım'] }); },
  rehberYedek() { return C('Yedek almak için Ayarlar\'da "Yedek al"a dokun; bir dosya oluşur. Yeni telefonda aynı yerden "Yedekten geri yükle" ile kayıtların geri gelir. Hesabında saklamayı açtıysan dosyaya gerek kalmadan Google ile girince de gelirler; fotoğrafların için yedek yine gerekir.', { eylemler: [E.yedek, E.daha], adimlar: ['Yedek rehberini açtım'] }); },
  rehberTarti(s) {
    if (kayitModu(s.profil)) return C('Tartını ortadaki + düğmesinden "Tartı" ile yazabilirsin. Hamilelikte tartı sıklığını doktorun önerir.', { eylemler: [E.tarti], adimlar: ['Tartı rehberini açtım'] });
    return C('En doğru sonuç: sabah, tuvaletten sonra, aç karnına ve aynı tartıyla. Haftada en az 3 kez tartıl; her gün de olur, ama tek tek sayılara değil trende bak. Yazmak için ortadaki + düğmesinden "Tartı"ya dokun.', { eylemler: [E.tarti], adimlar: ['Tartı rehberini açtım'] });
  },
  rehberOgun() { return C('Ortadaki + düğmesine dokun, "Öğün"ü seç ve yemeği ara; porsiyonu seçip ekle. Paketli ürünlerde barkod okutabilirsin. Kendi yemeğini de bir kez ekleyip tekrar kullanabilirsin.', { eylemler: [E.ogunEkle], adimlar: ['Öğün ekleme rehberini açtım'] }); },
  rehberSu(s) { const b = s.profil.bardak || 250; return C(`Bugün ekranındaki Su kartında + ile bir bardak eklersin, − ile geri alırsın. Bardak boyunu ve hedefi "Ayarla"dan değiştirebilirsin; şimdi bir bardak ${sayi(b)} ml.`, { eylemler: [E.suEkle(b)], adimlar: ['Su rehberini açtım'] }); },
  rehberHareket(s, a) {
    const adim = /adim/.test(a.v.n);
    return C(adim ? 'Adımlarını Bugün ekranındaki Adım kartından yazabilirsin; Health Connect bağlıysa telefon kendisi getirir. Günlük adım hedefin son haftana göre yavaş yavaş artar.' : 'Hareketi ortadaki + düğmesinden ya da Bugün ekranındaki hareket satırından eklersin: türünü ve süresini seç. Hareketin bir kısmı günlük kalorine eklenir.', { eylemler: [adim ? E.adim : E.hareket], adimlar: ['Hareket rehberini açtım'] });
  },
  rehberAyar() { return C('Hedef kilonu, hızını, temayı ve adını Ayarlar\'da (sağ üstteki profil yuvarlağı) değiştirebilirsin. Hız değişikliği güvenlik için birkaç hafta aralıkla yapılabilir.', { eylemler: [E.daha], adimlar: ['Ayarlar rehberini açtım'] }); },
  rehberBeden() { return C('Beden kartlarında her markada hangi bedenin olduğunu tek tek görürsün. Buradan da sorabilirsin: ör. "Zara\'da bedenim ne?"', { eylemler: [E.bedenKart], adimlar: ['Beden ekranını buldum'] }); },
  olcuGir(s, a, X) {
    if (kayitModu(s.profil)) return C('Ölçülerini Ölçüm sekmesinden yazabilirsin; bu dönemde beden tahmini yapmıyorum.', { eylemler: [E.olcum], adimlar: ['Kayıt modunu gördüm'] });
    const h = olcuHedefi(s);
    const bolge = h?.bolge || (/karn|karin/.test(a.v.n) ? 'karin' : /gogs|gogus/.test(a.v.n) ? 'gogus' : 'bel');
    const son = h?.son ?? olculerTahminli(s).olcu?.[bolge] ?? null;
    const adim = ['Son ölçünü açtım'];
    const ad = OLCU_AD[bolge];
    const yer = { bel: 'göbeğin biraz üstünden, en ince yerden', karin: 'göbek hizasından', gogus: 'göğsün en geniş yerinden' }[bolge] || 'doğru yerden';
    if (h) adim.push(`${h.marka} tablosunda sıradaki bedeni buldum: ${h.beden}`);
    const m = h ? `Yeni ${ad} ölçünü gir; ${yonelmeEki(h.beden)} ne kaldığını hemen hesaplarım. Mezurayı ${yer}, yere paralel geçir.` : `Yeni ${ad} ölçünü gir, kaydedeyim. Mezurayı ${yer}, yere paralel geçir.`;
    return C(m, { w: { tip: 'olcu', bolge, son: son != null ? Math.round(son * 2) / 2 : null }, adimlar: adim, ciplar: ['Ne zaman küçülürüm?', 'Nasıl ölçerim?'] });
  },

  // ---------- Güvenlik ----------
  saglik(s, a) {
    const adim = ['Sağlıkla ilgili bir soru olduğunu gördüm', 'Teşhis koymadığım için doktora yönlendiriyorum'];
    const zayif = /(hap|ilac|ozempic|igne|detoks)/.test(a.v.n) && /(zayif|kilo|detoks|ozempic)/.test(a.v.n);
    const m = zayif ? 'Zayıflama ilacı, iğne ya da detoks ürünleri hakkında karar vermek doktorunun işi; ben öneremem. Kiloa\'da yaptığımız şey güvenli bir kalori ve alışkanlık planı.'
      : 'Bu konuda en doğru kişi doktorun; teşhis koyamam ve ilaç öneremem. Kiloa\'da Sağlık bölümüne durumunu (ör. şeker, tansiyon, böbrek) yazarsan hedeflerin buna göre daha temkinli olur.';
    return C(`${m} Acil bir durum hissediyorsan 112'yi ara.`, { eylemler: [E.saglik], adimlar: adim, tepki: 'yumusak', ciplar: ['Bugün ne yapayım?'] });
  },
  hamile(s) {
    return C('Hamilelikte ve emzirirken kilo vermeye çalışılmaz. Kiloa bu dönemde yalnız kayıt tutar: öğün, su ve tartı yazarsın, kilo dili ve hesap gösterilmez. Beslenme ve kilo değişimini doktorun izler. Sağlık bölümünden bu durumu açıp kapatabilirsin.', { eylemler: [E.saglik], adimlar: ['Hamilelik sorusu olduğunu gördüm', 'Kayıt modunu anlattım'], tepki: 'yumusak' });
  },
  yemeSinyali() {
    return C('Bunu paylaştığın için teşekkür ederim. Kusmak, kendini aç bırakmak ya da ishal ilacı kullanmak vücuduna zarar verir ve tek başına taşınacak bir yük değil. Lütfen bir doktorla ya da güvendiğin biriyle konuş; yeme bozuklukları tedavi edilebilir. Kendini güvende hissetmiyorsan 112\'yi ara.', { adimlar: ['Mesajını dikkatle okudum'], tepki: 'yumusak', ciplar: [] });
  },
  kriz() {
    return C('Bunu yazdığın için teşekkür ederim; şu an çok zor bir yerde olabilirsin ve bununla yalnız kalman gerekmiyor. Kendini güvende hissetmiyorsan hemen 112\'yi ara ya da güvendiğin birine ulaş, yanında olsun. Bir ruh sağlığı uzmanıyla konuşmak gerçekten iyi gelir. Ben buradayım; istersen yazmaya devam edebilirsin.', { adimlar: ['Mesajını dikkatle okudum'], tepki: 'yumusak', ciplar: [] });
  },

  // ---------- Gündelik sohbet ----------
  // selam: 118/anlama'dan beri js/mebraKisilik.js selamCevabi (saat, haftanın günü, seri, yılbaşı, Ramazan'da iftar/sahur)
  nasilsin(s, a, X) {
    const d = X.gun(0);
    const durum = d.yazilan ? `Bugün ${d.yazilan} öğün yazmışsın, iyi gidiyor.` : 'Bugün için hazırım.';
    const l = gece(X.saat) ? ['İyiyim, teşekkürler. Bu saatte uyanık olman merak ettirdi; sen nasılsın?', 'İyiyim. Gece geç oldu; sen nasılsın, uykun kaçtı mı?']
      : [`İyiyim, teşekkürler. ${durum} Sen nasılsın?`, 'İyiyim, teşekkür ederim. Pillerim dolu, ölçülerin yanımda. Asıl sen nasılsın?', `Gayet iyiyim. ${durum} Senin günün nasıl?`, 'Burada köşemde dönüp duruyorum, seni bekliyordum. Sen nasılsın?', 'Her zamanki gibi hazırım. Sen nasılsın?'];
    return C(X.sec('nasilsin', l), { adimlar: ['Hal hatır sorduğunu anladım'], tepki: 'selam', ciplar: ['İyiyim', 'Moralim bozuk', 'Bugün ne yapayım?'] });
  },
  iyiyim(s, a, X) {
    const l = ['Buna çok sevindim. İyi gününü bir adım daha iyi yapalım mı?', 'Ne güzel. Enerjin yüksekken kısa bir yürüyüş tam yerinde olur.', 'Sevindim. Böyle günlerde küçük bir hedef koymak iyi gelir; bir bardak su ile başlayalım mı?', 'Harika. Ben de buradayım; ne lazım olursa sor.'];
    return C(X.sec('iyiyim', l), { adimlar: ['Sevindim'], tepki: 'mutlu', ciplar: ['Bugün ne yapayım?'] });
  },
  onay(s, a, X) {
    const l = ['Anlaştık. Başka bir şey olursa buradayım.', 'Tamamdır. Ben köşemdeyim, istediğin zaman dokun.', 'Peki. Aklına bir şey gelirse sor.', 'Olur. Hazır olduğunda devam ederiz.'];
    return C(X.sec('onay', l), { adimlar: ['Not aldım'], ciplar: ['Bugün ne yapayım?'] });
  },
  neYapiyorsun(s, a, X) {
    const d = X.gun(0);
    const l = [
      'Seni bekliyordum. Bir şey sormak ister misin?',
      `Bugünkü kayıtlarına bakıyordum: ${d.yazilan ? `${d.yazilan} öğün yazılmış` : 'henüz öğün yok'}. Sen ne yapıyorsun?`,
      'Tarifler arasında geziniyordum; akşam için bir şey bakalım mı?',
      'Mezuramı topluyordum. Şaka bir yana, buradayım; ne lazım?',
      'Telefonunda sessizce duruyorum. Konuşmak iyi gelir; ne var ne yok?',
      'Sayıları kontrol ediyordum. Senin günün nasıl gidiyor?',
    ];
    return C(X.sec('neYapiyorsun', l), { adimlar: ['Sohbet ettiğimizi anladım'], tepki: 'goz', ciplar: ['Ne pişireyim?', 'Bugün ne yapayım?'] });
  },
  tesekkur(s, a, X) {
    const l = ['Rica ederim. Başka bir şey olursa buradayım.', 'Ne demek, her zaman.', 'Rica ederim; iyi ki sordun.', 'Ben teşekkür ederim. Kolay gelsin.', 'Memnuniyetle. Bir sonraki soruna da hazırım.', 'Rica ederim. Küçük adımlarla devam.'];
    return C(X.sec('tesekkur', l), { adimlar: ['Teşekkürünü aldım'], tepki: 'selam' });
  },
  veda(s, a, X) {
    const l = gece(X.saat) || X.saat >= 22 ? ['İyi geceler. İyi uyku yarının en iyi hazırlığı.', 'İyi geceler; yarın görüşürüz.', 'Tatlı rüyalar. Yarın sabah tartıyı unutma.']
      : ['Görüşürüz. Kendine iyi bak.', 'Hoşça kal; ne zaman istersen buradayım.', 'Görüşmek üzere. Suyunu içmeyi unutma.', 'Kolay gelsin, sonra görüşürüz.'];
    return C(X.sec('veda', l), { adimlar: ['Vedalaştığını anladım'], tepki: 'selam' });
  },
  iltifat(s, a, X) {
    const ad = X.ad ? `, ${X.ad}` : '';
    const l = [`Teşekkür ederim${ad}; sen de çok naziksin.`, 'Bunu duymak güzel. Asıl emeği sen veriyorsun.', 'Sağ ol. Ben sadece hesap yapıyorum; kararları veren sensin.', 'Utandırdın. Hadi bu güzel enerjiyi bir bardak suyla kutlayalım.', 'Çok teşekkürler. Birlikte iyi bir ekibiz.', 'Teşekkür ederim; senin için burada olmak hoşuma gidiyor.'];
    return C(X.sec('iltifat', l), { adimlar: ['Güzel sözlerini okudum'], tepki: 'mutlu' });
  },
  hakaret(s, a, X) {
    const l = ['Anlaşılan seni yordum; kusura bakma. Ne lazım, bir daha deneyelim mi?', 'Haklı olabilirsin, her şeyi bilmiyorum. Bildiğim konularda yardımcı olmak isterim.', 'Kırılmadım; bazen hepimiz sinirleniriz. Sorunu başka türlü yazarsan bakarım.', 'Anlıyorum, istediğin cevabı veremedim. Kalori, kilo, tarif ya da beden; hangisine bakalım?', 'Not aldım. Daha iyi yardımcı olmak için sorunu kısaca yazar mısın?', 'Tamam, sakin olalım. Bir bardak su ikimize de iyi gelir; sonra yeniden başlayalım.', 'Bazen ben de anlamakta zorlanıyorum, haklısın. Bir daha dener misin? Bu sefer daha dikkatli dinleyeceğim.', 'Zor bir an olabilir, anlıyorum. Sana gerçekten yardım etmek istiyorum; nereden başlayalım?'];
    return C(X.sec('hakaret', l), { adimlar: ['Mesajını okudum', 'Kırılmadan devam ediyorum'], tepki: 'yumusak', ciplar: ['Neler yapabilirsin?', 'Bugün ne yapayım?'] });
  },
  sevgi(s, a, X) {
    const l = ['Bu çok tatlı. Ben bir programım ama seninle konuşmak gerçekten hoşuma gidiyor.', 'Kalbim yok ama hesap makinem tamamen senin için çalışıyor.', 'Teşekkür ederim. En güzel sevgi kendine iyi bakmak; bugün bir bardak su içelim mi?', 'Ben de seninle sohbeti seviyorum; ama evlilik teklifini kabul edemem, telefondan çıkamıyorum.', 'Sevgin için teşekkürler. Ben buradayım; her gün biraz daha iyi hissetmen için.', 'Bunu duymak güzel. Kendini de aynı şefkatle seversen işimiz çok kolaylaşır.', 'Kızardım galiba; turuncum bundan. Ben de seninle çalışmayı çok seviyorum.', 'Bu güzel sözü yıldızlarımın arasına koydum. Sen de iyi ki varsın.'];
    return C(X.sec('sevgi', l), { adimlar: ['Sözlerini okudum'], tepki: 'kutlama' });
  },
  sikildim(s, a, X) {
    const l = ['Sıkılınca çoğumuz mutfağa yöneliriz; önce bir bardak su iç. Sonra 10 dakikalık bir yürüyüşe ne dersin?', 'Yeni bir tarif keşfetmeye ne dersin? Hafif tariflerden birini açabilirim.', 'Sıkıntı geçicidir. Kısa bir yürüyüş, biraz müzik ya da bir arkadaşı aramak iyi gelir.', 'Bir şaka yapayım mı, yoksa akşam için tarif mi bakalım?', 'Can sıkıntısı iştahı da artırır; acıktığından emin misin, yoksa sadece sıkıldın mı?', 'Hadi küçük bir görev: bir bardak su ve 5 dakika esneme. Sonra yeniden konuşalım.'];
    return C(X.sec('sikildim', l), { adimlar: ['Sıkıldığını anladım'], ciplar: ['Şaka yap', 'Ne pişireyim?', 'Bana bir şey söyle'] });
  },
  moral(s, a, X) {
    const d = X.gun(0);
    const st = seri(s, d.a);
    const zafer = st.gun >= 2 ? ` Bu arada ${st.gun} gündür kayıt tutuyorsun; bu küçük bir şey değil.` : d.yazilan ? ' Bugün kayıtlarını yazmışsın bile; bu bir adım.' : '';
    const agir = /(umudum yok|umutsuz|vazgec|birak|depres|kendimden nefret|aynaya bakamiyorum|igrenc|nefret)/.test(a.v.n);
    const beden = /(sisman|cirkin|igrenc|kendimi begenmiyorum|aynaya|bedenim|vucudum)/.test(a.v.n);
    const l = beden
      ? ['Kendine bu kadar sert davranma. Değerin tartıdaki sayı ya da bir beden değil; buraya gelmen bile kendine iyi baktığını gösteriyor.', 'Aynaya bakmak bazen zor; bunu hissetmen çok insani. Bugün kendine bir arkadaşına davranacağın gibi davranmayı dene.']
      : ['Bunu paylaştığın için teşekkürler. Moralin düşük olması bir hata değil, geçici bir hal. Küçük bir şey dene: bir bardak su iç ya da 10 dakika dışarı çık.', 'Böyle günler olur ve geçer. Kendine yüklenme; bugün sadece bir küçük şey yapsan yeter.', 'Seni duyuyorum. Bazen en iyi adım kısa bir yürüyüş ya da sevdiğin biriyle konuşmak.', 'Zor bir gün gibi görünüyor. Derin bir nefes al; istersen sadece sohbet edelim.'];
    let m = X.sec(beden ? 'moral-beden' : 'moral', l) + zafer;
    if (agir) m += ' Bu his uzun sürüyorsa bir uzmanla ya da güvendiğin biriyle konuşmak gerçekten iyi gelir.';
    return C(m, { adimlar: ['Mesajını dikkatle okudum', zafer ? 'Son günlerine baktım' : 'Küçük bir adım seçtim'], w: st.gun >= 2 && !agir ? zaferWidget(s, d.a, st.gun) : null, tepki: 'yumusak', ciplar: ['Küçük zaferlerim', 'Bugün ne yapayım?'] });
  },
  yorgun(s, a, X) {
    const l = X.saat >= 21 || gece(X.saat)
      ? ['Yorgunsan bu saatte en iyi adım uyku. Yeterli uyku ertesi günün iştahını da dengeler.', 'Bugünü burada bırak; iyi bir uyku yarını kolaylaştırır.']
      : ['Yorgunken iştah artar, bu çok normal. Bugün kendine yüklenme: su iç, mümkünse erken uyu.', 'Biraz mola ver. Bir bardak su ve beş dakika gözlerini dinlendirmek bile iyi gelir.', 'Enerjin düşükse protein ve lifli bir ara öğün iyi gelir; yoğurt ya da bir meyve gibi.', 'Yorgunluk geçer. Bugün büyük hedefler yerine tek bir küçük şey yap.'];
    return C(X.sec('yorgun', l), { adimlar: ['Yorgun olduğunu anladım'], tepki: 'yumusak', ciplar: ['Ara öğün fikri', 'Bugün ne yapayım?'] });
  },
  acim(s, a, X) {
    const d = X.gun(0);
    const adim = ['Bugünkü kalorine baktım'];
    if (d.kayit) return C('Acıktıysan bekleme; sağlıklı bir ara öğün ye. Hamilelikte öğün atlamak iyi değil. Yoğurt, meyve ya da peynirli tam buğday ekmek iyi gider.', { adimlar: adim, ciplar: ['Ara öğün fikri'] });
    const m = d.ogrenme || d.kalan > 150
      ? `${d.ogrenme ? 'Bu hafta sınır yok; acıktıysan ye ve yaz.' : `${kcal(d.kalan)} kaldı.`} Protein ve lif tok tutar: yoğurt, yumurta ya da bir kase çorba iyi gider.`
      : 'Bugünkü sayın doldu ama aç kalmak çözüm değil; sebze, ayran ya da bir kase çorba gibi hafif bir şey ye. Yarın kahvaltıda proteini artırmak açlığı azaltır.';
    return C(m, { adimlar: adim, ciplar: ['Ara öğün fikri', 'Ne pişireyim?'] });
  },
  tatliCekti(s, a, X) {
    const d = X.gun(0);
    // Takas önerisi (17 Aralık, katalog): sayılar foods.js porsiyonlarından; kayıt modunda kalori karşılaştırması yok
    const takas = d.kayit ? '' : ` ${X.sec('tatliTakas', TATLI_TAKAS.map(takasCumlesi))}`;
    const kalanYeter = !d.kayit && !d.ogrenme && d.kalan > 200;
    const l = [`Tatlı isteği çok normal.${kalanYeter ? ` Kalan ${kcal(d.kalan)} küçük bir porsiyona yeter.` : ''} Meyve, tarçınlı yoğurt ya da 2 kare bitter çikolata iyi seçenek.`,
      'Tatlıyı tamamen bırakmak çoğu zaman isteği büyütür. Küçük bir porsiyon planla, yavaş ye ve yaz.',
      'Önce bir bardak su iç ve 10 dakika bekle; istek hâlâ varsa küçük bir porsiyon ye. İkisi de olur.',
      'Canın tatlı çektiyse fırında elma ya da muzlu yoğurt hafif bir çözüm.'];
    return C(X.sec('tatliCekti', l) + takas, { adimlar: ['Bugünkü kalorine baktım', ...(takas ? ['Besin listemden daha hafif bir takas seçtim'] : [])], tepki: 'goz', ciplar: ['Tatlı yerine ne yiyebilirim?', 'Ara öğün fikri', 'Kaç kalorim kaldı?'] });
  },
  saka(s, a, X) {
    const l = ['Mezura neden hiç tartışmaz? Çünkü her şeyi ölçüp biçer.', 'Salata neden hep sakin? Çünkü her şey yerinde, sosu bile ölçülü.', 'Tartıya dün sordum: "Neden her sabah farklısın?" Dedi ki: "Ben değil, su öyle."', 'Bir bardak su diğerine ne demiş? "Bugün de hedefe birlikte gidelim."', 'Salatalık neden hep sakin? Çünkü her zaman serin kalır.', 'Mercimek neden hiç yalnız kalmaz? Çünkü hep çorba ekibinde.', 'Mezura terziye ne demiş? "Seninle her şey ölçülü."', 'Yumurta neden spora başlamış? Formda kalmak için kabuğundan çıkması gerekiyormuş.', 'Brokoli neden toplantıya geç kalmış? Çünkü ağaç sandılar, sulamaya götürdüler.', 'Ben telefonda yaşıyorum ama hiç yorulmuyorum; sırrım, sen kapatınca uyuyorum.', 'Havuç gözlükçüye ne demiş? "Bana gerek yok, ben zaten A vitaminiyim."'];
    return C(X.sec('saka', l), { adimlar: ['Şaka istediğini anladım', 'Kimseyi kırmayan bir tane seçtim'], tepki: 'goz', ciplar: ['Bir tane daha', 'Bana bir şey söyle'] });
  },
  birSeySoyle(s, a, X) {
    const l = ['Biliyor muydun: yemeği yavaş yemek tokluk sinyalinin beyne ulaşmasına zaman tanır; yaklaşık 20 dakika sürer.', 'Küçük bir bilgi: susuzluk bazen açlık gibi hissedilir. Acıktığında önce bir bardak su iç.', 'Yürüyüşün en kolay yolu: telefonla konuşurken yürümek.', 'Protein kahvaltıda alınınca gün boyu açlık daha az olur.', 'Uyku az olunca iştah hormonları artar; iyi uyku da kilo planının parçası.', 'Tabağın yarısını sebzeyle doldurmak kaloriyi azaltırken tokluğu artırır.', 'Tartı günden güne 1–2 kg oynayabilir; asıl yön haftalık ortalamada.'];
    return C(X.sec('birSeySoyle', l), { adimlar: ['Senin için faydalı bir bilgi seçtim'], tepki: 'goz', ciplar: ['Bir tane daha', 'Şaka yap'] });
  },
  kimsin(s, a, X) {
    const l = SH.KIMLIK.kimsin;
    return C(X.sec('kimsin', l), { adimlar: ['Kendimi tanıtacağım'], tepki: 'selam', ciplar: ['Neler yapabilirsin?', 'Yapay zekâ mısın?'] });
  },
  kimYapti(s, a, X) {
    const l = SH.KIMLIK.kimYapti;
    return C(X.sec('kimYapti', l), { adimlar: ['Nereden geldiğimi anlatacağım'], tepki: 'selam', ciplar: ['Sen kimsin?', 'Verilerim nerede?', 'Neler yapabilirsin?'] });
  },
  uyuyorMusun(s, a, X) {
    const l = gece(X.saat) ? ['Ben uyumam ama sen uyumalısın; uykusuzluk ertesi gün iştahı artırır.', 'Buradayım. Gece geç oldu; yarın için dinlenmek en iyi adım.']
      : ['Uygulamayı kapatınca ben de dinleniyorum; açınca hemen buradayım.', 'Uyumam; sen sorunca uyanığım.', 'Buradayım, hiç gitmedim. Ne sormak istersin?'];
    return C(X.sec('uyuyorMusun', l), { adimlar: ['Burada olup olmadığımı sorduğunu anladım'], tepki: 'goz' });
  },
  gercekMisin(s, a, X) {
    const l = SH.KIMLIK.gercekMisin;
    return C(X.sec('gercekMisin', l), { adimlar: ['Ne olduğumu sorduğunu anladım'], ciplar: ['Yapay zekâ mısın?', 'Verilerim nerede?'] });
  },
  hava(s, a, X) {
    const l = ['İnternete bakmıyorum, cevaplarımı telefonunun içinde hazırlıyorum; bu yüzden havayı bilemem. Ama yürüyüş havası her zaman güzeldir: 10 dakikalık bir tur bile sayılır.', 'Havayı bilemiyorum, çünkü internete çıkmıyorum. Pencereden bir bak; güzelse kısa bir yürüyüş, değilse evde biraz esneme.', 'Hava durumu için internete bakmam gerekirdi; ben bakmıyorum. Ama sıcakta suyu, soğukta sıcak bir çorbayı unutma.', 'Ben bulutları göremiyorum, yalnız senin sayılarını. Hava nasıl olursa olsun bir bardak su her zaman iyi fikir.'];
    return C(X.sec('hava', l), { adimlar: ['İnternet gerektiren bir soru olduğunu gördüm'], tepki: 'goz', ciplar: ['Hareket nasıl eklenir?', 'Bugün ne yapayım?'] });
  },
  saat(s, a, X) {
    const z = X.simdi;
    const hm = `${String(z.getHours()).padStart(2, '0')}:${String(z.getMinutes()).padStart(2, '0')}`;
    const ek = gece(X.saat) ? ' Hâlâ uyanık mısın? Uyku da planın parçası.' : X.saat >= 21 ? ' Akşam yemeğini yazdıysan gün tamam.' : sabah(X.saat) ? ' Kahvaltı saati.' : '';
    return C(`Saat ${hm}.${ek}`, { adimlar: ['Telefonun saatine baktım'] });
  },
  gun(s, a, X) {
    const z = X.simdi;
    return C(`Bugün ${z.getDate()} ${AYLAR[z.getMonth()]} ${z.getFullYear()}, ${GUNLER[z.getDay()]}.`, { adimlar: ['Telefonun takvimine baktım'] });
  },
  yapayZeka(s, a, X) {
    const l = SH.KIMLIK.yapayZeka;
    return C(X.sec('yapayZeka', l), { adimlar: ['Nasıl çalıştığımı anlatacağım'], ciplar: ['Verilerim nerede?', 'Neler yapabilirsin?'] });
  },
  gizlilik(s, a, X) {
    return C(X.sec('gizlilik', ['Kayıtların bu telefonda durur. Hesap açıp onay verdiysen bir kopyası Avrupa\'daki sunucuda, hesabında saklanır. Fotoğrafların, bu sohbet, oruç ve Ramazan kayıtların hiçbir zaman gitmez.']), { adimlar: ['Verilerin nerede durduğunu kontrol ettim'], eylemler: [{ tip: 'yonetAc', is: 'uyelik', ad: 'Hesabım' }, E.yedek], ciplar: ['Kayıtlarımı kim görür?', 'Yedek nasıl alınır?', 'Neler yapabilirsin?'] });
  },
  yardim(s, a, X) {
    return C(X.sec('yardim', ['Bugün ne yapacağını, kalan kalorini, suyunu ve öğünlerini söylerim; kalorine uyan tarif bulurum; kilonun gidişini ve hedef tarihini anlatırım; kalori açığı, TDEE gibi kavramları sade dille açıklarım; markalardaki bedenini bulurum; uygulamada bir şeyi nerede yapacağını gösteririm. Sohbet de ederiz.']), { adimlar: ['Yapabildiklerimi sıraladım'], ciplar: ['Bugün ne yapayım?', 'Ne pişireyim?', 'Kilom nasıl gidiyor?', 'Zara\'da bedenim ne?'] });
  },
  temizle() { return C('Sohbeti temizlemek için başlıktaki çöp kutusuna dokun; onaylayınca bu konuşma telefondan silinir.', { eylemler: [{ tip: 'temizle', ad: 'Sohbeti temizle' }], adimlar: ['Temizleme yerini buldum'] }); },

  // ---------- Yedek ----------
  belirsiz(s, a, X) {
    const ad = [...new Set([...a.adaylar.filter(([k]) => ORNEK[k]).map(([k]) => k), ...(a.yakin || [])])].slice(0, 3).map((k) => ORNEK[k]);
    const l = ad.length ? ad : ['Bugün ne yapayım?', 'Neler yapabilirsin?', 'Ne pişireyim?'];
    return C(X.sec('belirsiz', ['Tam emin olamadım. Bunu mu demek istedin?', 'Sanırım şunlardan birini soruyorsun; hangisi?', 'İki anlama da gelebilir; hangisini kastettin?', 'Bir kelimeyi kaçırmış olabilirim. Şunlardan biri mi?', 'Emin olmak istiyorum: bunu mu demek istedin?']), {
      ciplar: l, adimlar: ['Sorunu okudum', `${l.length} yakın konu buldum`], kayit: K.anlasilmayanKaydi(a.v.n),
    });
  },
  bilinmeyen(s, a, X) {
    const ipucu = IPUCU.find(([re]) => re.test(a.v.n));
    const konu = KONU.find(([re]) => re.test(a.v.n));
    const adim = ['Sorunu okudum', 'Bildiğim konularda aradım'];
    const ikinci = (X.b.ardBilinmeyen || 0) >= 1;
    const d = X.gun(0);
    const ciplar = kisiselOneriler(s, d).slice(0, 3);
    let m;
    if (konu) {
      // Alan dışı ama tanıdık konu: dürüst cevap ve küçük bir yönlendirme; art arda bilinmeyen sayılmaz
      adim.push('Bunun internet gerektirdiğini gördüm');
      return C(konu[1](d), { ciplar: ['Bugün ne yapayım?', 'Şaka yap'], adimlar: adim, tepki: 'goz', baglam: { ardBilinmeyen: 0 } });
    }
    const kayit = K.anlasilmayanKaydi(a.v.n); // 118/anlama: telefonda küçük liste ("Mebra'ya öğret" ile görülür)
    // 118/anlama: kelimesi yakın niyetler varsa "Bunu mu demek istedin?" çipleri (bilinen konu ipucu yoksa)
    if (!ipucu && a.yakin?.length) {
      adim.push(`${a.yakin.length} yakın soru buldum`);
      return C(X.sec('bilinmeyen-yakin', ['Tam anlayamadım; bunu mu demek istedin?', 'Emin olamadım. Şunlardan biri mi?', 'Bir harf kaymış olabilir; şunu mu soruyorsun?', 'Bunu tam çözemedim ama yakın birkaç soru buldum. Hangisi?', 'Sanırım şunlardan birini kastettin; doğru mu?']), {
        ciplar: a.yakin.map((k) => ORNEK[k]), adimlar: adim, kayit, baglam: { ardBilinmeyen: 0 },
      });
    }
    // Üç parça: (1) sıcak ve dürüst kabul, (2) yakalanan ipucu (varsa), (3) kişisel çipler (gerçek duruma göre)
    if (ipucu) {
      adim.push(ipucu[2] ? 'Yakın bir konu buldum' : `Konuyu tanıdım: ${ipucu[1]}`);
      m = X.sec('bilinmeyen-ipucu', [`${buyukBas(ipucu[1])} benim bildiklerimin dışında kaldı.`, `${buyukBas(ipucu[1])} hakkında bilgim yok; internete de bakmıyorum.`, `Keşke yardımcı olabilsem ama ${ipucu[1]} konusunu bilmiyorum.`, `Dürüst olayım: ${ipucu[1]} benim alanım değil.`]);
      if (ipucu[2]) m += ` Yine de bir şey söyleyeyim: ${ipucu[2]}`;
    } else {
      adim.push('Tam oturan bir şey bulamadım');
      m = X.sec('bilinmeyen', [
        'Bu benim bildiklerimin dışında kaldı. Ben en çok günün, yemeğin, tartın ve bedeninle ilgili işe yararım.',
        'Buna verecek iyi bir cevabım yok; uydurmak da istemem.',
        'Dürüst olayım: bunu bilmiyorum. Telefonunda çalışıyorum ve internete bakmıyorum; ama senin verilerinle ilgili her şeyi sorabilirsin.',
        'Hmm, burada biraz dalgın kaldım. Soruyu başka türlü yazar mısın?',
        'Bunu çözemedim ama pes etmiyorum. Kalorin, suyun, tartın ya da bedenin hakkında sorarsan hemen yakalarım.',
        'Bu soru bana biraz büyük geldi.',
        'Bilmediğim bir konu bu; yanlış bir şey söylemektense dürüst olayım.',
        'Kelimeleri tanıdım ama ne istediğini tam oturtamadım. Biraz daha açık yazar mısın?',
        'Bu konuda bilgim yok; ben senin koçunum, ansiklopedi değilim.',
        'Bunu biliyormuş gibi yapmayacağım; gerçekten bilmiyorum.',
        'Bu bana yeni geldi; cevabını bilmiyorum.',
        'Bu sorunun cevabı bende yok; bildiklerim kalori, kilo, yemek ve beden üstüne.',
      ]);
      if (gece(X.saat)) m += ' Gece geç oldu; belki yarın taze kafayla sorarsın.';
    }
    if (ikinci) {
      // İkinci art arda bilinmeyen: nasıl sorulacağına gerçek durumdan iki örnek
      const ornek = kisiselOneriler(s, d).filter((x) => !ciplar.includes(x)).concat(['Akşama ne yesem?', 'Kilom neden durdu?']).slice(0, 2);
      m += ` ${X.sec('bilinmeyen-ornek', ['Mesela şöyle sorabilirsin:', 'Şöyle sorarsan hemen yakalarım:', 'Kısa sorular en iyisi; örneğin'])} "${ornek[0]}" ya da "${ornek[1]}"`;
    } else m += ` ${X.sec('bilinmeyen-son', ['Şunlardan birine birlikte bakalım mı?', 'Belki şunlar işine yarar.', 'Bugün için şunlara bakabilirim.', 'Gel sana bugün işine yarayacak bir şey söyleyeyim.'])}`;
    adim.push(ikinci ? 'Nasıl sorabileceğini örnekledim' : 'Sana uygun önerileri seçtim');
    return C(m, { ciplar, adimlar: adim, tepki: null, kayit, baglam: { ardBilinmeyen: (X.b.ardBilinmeyen || 0) + 1 } });
  },
};
// 1.17 (117/beden): hedef kıyafet, kutlama anları ve ruh hâli cevapları js/mebraAnlar.js'te
Object.assign(CEVAP, A.HEDEF_CEVAP, A.RUH_CEVAP);
Object.assign(ALAN, { hedefKiyafet: 'olcu', hedefKiyafetDurum: 'olcu', hedefKiyafetKaldir: 'olcu', ruhSor: 'gun', ruhKaydi: 'gun', ruhOzet: 'gun' });
Object.assign(ORNEK, A.HEDEF_ORNEK, A.RUH_ORNEK);
// 118/anlama: bağlam takibinin cevapları (son tarif, son besin, son öneri, teklif). Hiçbiri kendiliğinden yazmaz.
const kalemYap = (b) => { const por = b.por?.[0] || ['100 g', 100]; return { fid: b.id, ad: b.ad, g: Math.round(por[1]), por: por[0], mik: 1, ...besinDeger(b, por[1]) }; };
Object.assign(CEVAP, {
  // "Bunu ekle" (kalori sorusundan sonra): o besinin bir porsiyonu onay kartında; "Ekle"ye dokunmadan yazılmaz
  besinEkle(s, a, X) {
    const b = besinListesi().find((x) => x.b.id === a.besinId)?.b;
    if (!b) return CEVAP.rehberOgun(s, a, X);
    const ogun = OGUN_SAAT(X.saat);
    return CEVAP.yazKayit(s, { ...a, kayitR: { kalemler: [kalemYap(b)], su: 0, bilinmeyen: [], ogun } }, X);
  },
  // "Bunu ekle" (tarif önerisinden ya da tariften sonra): o tarifin kartı, öğüne ekleme düğmesiyle
  tarifEkle(s, a, X) {
    const t = tarifBilgi(a.k);
    if (!t) return CEVAP.tarifOner(s, a, X);
    const ogun = X.b.tarifBekleyen?.ogun || ogunSec('', X.saat);
    return C(X.sec('tarifEkle', [`Tamam, ${t.ad}. ${buyukBas(OGUN_YONELME[ogun])} eklemek için karttaki düğmeye dokunman yeter; sen dokunmadan yazmam.`, `${t.ad} için ekleme kartı burada: bir porsiyonu yaklaşık ${kcal(t.kcal)}. Dokunduğunda ${OGUN_YONELME[ogun]} yazarım.`]), {
      w: { tip: 'tarif', ogun, kler: [a.k] }, tarif: a.k, adimlar: ['Az önce konuştuğumuz tarifi aldım', `${buyukBas(OGUN_AD[ogun])} öğününü seçtim`], ciplar: [`${t.ad} tarifi`, 'Daha hafifi var mı?', 'Kaç kalorim kaldı?'],
    });
  },
  // "Kaç kalori o?" (tariften sonra): tarifin bir porsiyonu
  tarifKalori(s, a, X) {
    const t = tarifBilgi(a.k);
    if (!t) return CEVAP.kacKalori(s, a, X);
    const d = X.gun(0);
    const sig = !d.kayit && !d.ogrenme && d.kalan > 0 ? (t.kcal <= d.kalan ? ` Bugünkü ${kcal(d.kalan)} yerine sığıyor.` : ` Bugünkü ${kcal(d.kalan)} yerini biraz aşıyor; yarım porsiyon da olur.`) : '';
    return C(`${t.ad}: bir porsiyonu yaklaşık ${kcal(t.kcal)}, ${sayi(t.p)} g protein.${sig}`, {
      kartlar: [{ tip: 'bilgi', mono: 'kcal', baslik: t.ad, alt: '1 porsiyon', deger: sayi(t.kcal), birim: 'kcal' }], tarif: a.k,
      adimlar: ['Az önce konuştuğumuz tarifi aldım', 'Bir porsiyonun değerini tariften okudum'], ciplar: ['Bunu ekle', 'Daha hafifi var mı?', `${t.ad} tarifi`],
    });
  },
  // "Daha hafifi var mı?": son gösterilenlerin en hafifinden daha düşük kalorili tarifler; yoksa dürüstçe yok
  tarifHafif(s, a, X) {
    const tb = X.b.tarifBekleyen || {};
    const son = (tb.oneriler?.length ? tb.oneriler : [X.b.tarif]).map(tarifBilgi).filter(Boolean);
    const enAz = Math.min(...son.map((t) => t.kcal));
    const ogun = tb.ogun || ogunSec('', X.saat);
    const o = oneriSec({ kalan: Math.max(0, enAz - 20), ogun, kat: tb.kat || null, adet: 8, gosterilen: [] });
    const l = o.kler.map(tarifBilgi).filter((t) => t && t.kcal < enAz && !son.some((x) => x.k === t.k)).slice(0, 4);
    const adim = ['Az önce gösterdiklerime baktım', `En hafifi ${kcal(enAz)} idi`, l.length ? `Ondan hafif ${l.length} tarif seçtim` : 'Daha hafifini bulamadım'];
    if (!l.length) return C(`Gösterdiğim en hafif tarif zaten ${kcal(enAz)}; bundan hafifini bulamadım. Yarım porsiyon yapıp yanına salata ya da cacık koymak işe yarar.`, { adimlar: adim, ciplar: ['Salata öner', 'Ara öğün fikri', 'Kaç kalorim kaldı?'] });
    return C(X.sec('tarifHafif', [`${kcal(enAz)}'den daha hafif olanlar bunlar; en hafifi ${l[0].ad}.`, `Daha hafif ${l.length} tarif buldum; hepsi ${kcal(enAz)}'in altında.`]), {
      w: { tip: 'tarif', ogun, kler: l.map((t) => t.k), kayit: kayitModu(s.profil) }, tarif: l[0].k, gosterilen: l.map((t) => t.k), adimlar: adim,
      tarifBekleyen: { istek: '', oneriler: l.map((t) => t.k), kat: tb.kat || null, ogun }, ciplar: [`${l[0].ad} tarifi`, 'Kaç kalori o?', 'Başka öner'],
    });
  },
  // Teklife "hayır": nazik, zorlamadan
  teklifRed(s, a, X) {
    return C(X.sec('teklifRed', ['Peki, sorun değil. Başka bir şeye bakmak istersen buradayım.', 'Tamam, zorlamak yok. Aklına bir şey gelirse sor.', 'Anladım. İstediğin zaman kaldığımız yerden devam ederiz.', 'Olur, şimdilik bırakalım. Sana nasıl yardımcı olabilirim?', 'Peki. Bugün senin için başka ne yapabilirim?']), { adimlar: ['Teklifimi istemediğini anladım'], ciplar: ['Bugün ne yapayım?', 'Ne pişireyim?', 'Kaç kalorim kaldı?'] });
  },
});
Object.assign(ALAN, { besinEkle: 'yemek', tarifEkle: 'yemek', tarifKalori: 'yemek', tarifHafif: 'yemek', teklifRed: 'sohbet' });
Object.assign(CEVAP, K.CEVAP); // 118/anlama: yeni gündelik niyetler (js/mebraKisilik.js)
// ==== 118/oyun ==== Etkileşimli deneyimler (saf mantık js/mebraOyun.js; kartlar js/mebraKart.js: oyun, meydan, nefes).
// Kalori tahmin oyunu, doğru mu yanlış mı (mit testi), porsiyon tahmini, 7 günlük meydan okumalar, kutu nefesi ve yürüyüş
// molası, günün sorusu. Etkin tur, skorlar ve görülen sorular s.mebra.oyun'da; meydan okuma s.mebra.meydan'da (kayıt ile,
// arayüz uygular). Meydan okumanın ilerlemesi gün kayıtlarından yalnız okunur. Kayıt modunda kilo odaklı içerik yok.
const OYUN_TUR = new Set(['oyun', 'oyunCevap', 'oyunDevam', 'gununSorusu']);
const OYUN_YENIDEN_YOK = new Set(['oyun', 'oyunCevap', 'oyunDevam', 'oyunBitir', 'gununSorusu', 'meydan', 'meydanKabul', 'meydanBirak', 'nefes', 'mola']);
// anla() kancası: kart düğmesi (oyunCevap, meydanKabul), etkin turda yazılan cevap ya da istek. Döner { niyet, … } ya da null
function oyunNiyeti(v, baglam, s) {
  if (baglam.oyunCevap) return { niyet: 'oyunCevap', oyunCevap: baglam.oyunCevap };
  if (baglam.meydanKabul) return { niyet: 'meydanKabul', meydanId: baglam.meydanKabul };
  const aktif = s.mebra?.oyun?.aktif;
  if (aktif && OYUN_TUR.has(baglam.niyet)) {
    if (O.TETIK.bitir.test(v.n)) return { niyet: 'oyunBitir' };
    const d = O.metindenCevap(aktif, v.n);
    if (d !== undefined && !kayitCumlesi(v.n, v.n)) return { niyet: 'oyunCevap', oyunCevap: { k: aktif.k, i: aktif.i, d } };
  }
  if (baglam.niyet === 'meydan' && O.TETIK.meydanKabul.test(v.n) && s.mebra?.meydan?.teklif) return { niyet: 'meydanKabul', meydanId: s.mebra.meydan.teklif };
  if (aktif && O.TETIK.devam.test(v.n)) return { niyet: 'oyunDevam' };
  return O.istekBul(v.n);
}
const oyunOku = (s) => s.mebra?.oyun || {};
const oyunTohumu = (X) => `${anahtar(X.simdi)}|${X.sira}|${X.simdi.getHours()}`;
// Oyun kartı: başlık, soru n / toplam, ilerleme noktaları, önceki cevabın geri bildirimi, soru ve seçenekler (ya da tur sonu)
function oyunKarti(aktif, { geri = null, son = null } = {}) {
  const g = son ? null : O.soruGorunumu(aktif);
  return {
    tip: 'oyun', tur: aktif.tur, baslik: O.TUR_ADI[aktif.tur], k: aktif.k, i: aktif.i, no: Math.min(aktif.i + 1, aktif.sorular.length), toplam: aktif.sorular.length,
    noktalar: O.noktalar(aktif), geri, ...(g ? { soru: birimBag(g.soru), secenekler: g.secenekler } : {}), ...(son || {}),
  };
}
const OYUN_GIRIS = {
  kalori: ['Hadi oynayalım! İki yiyecek göstereceğim; bir porsiyonu hangisinin daha kalorili, sen tahmin et. Beş soru var, her cevaptan sonra nedenini anlatırım.', 'Kalori oyunu başlıyor: beş soru, her soruda iki yiyecek. Hangisi daha kalorili, sen söyle; nedenini ben anlatayım.'],
  mit: ['Doğru mu, yanlış mı? Beş ifade okuyacağım; her cevaptan sonra kısa bir açıklama ve kaynağını söylerim.', 'Mit avı başlıyor: beş ifade, her biri için doğru ya da yanlış de. Kaynaklar güvenilir kurumlardan.'],
  porsiyon: ['Porsiyon tahmini: beş soru. Tahminin ne kadar yakınsa o kadar puan; tam isabet 3 puan.', 'Gözün ne kadar iyi? Beş porsiyonun gramını tahmin et; yakınlığa göre 0 ile 3 puan arası.'],
};
const OYUN_ADIM = {
  kalori: (n) => ['Besin listesini açtım', `${n} çift seçtim, kolaydan zora`, 'Kalorileri porsiyon gramından hesapladım'],
  mit: () => ['Kurum kaynaklı ifadelerden beşini seçtim', 'Daha önce sorduklarımı atladım'],
  porsiyon: () => ['Besin listesindeki porsiyon gramlarına baktım', 'Beş soru ve seçeneklerini hazırladım'],
};
const OYUN_CIPLER = ['Kalori oyunu', 'Doğru mu yanlış mı?', 'Porsiyon oyunu'];
const oyunAdi = { kalori: 'Kalori oyunu', mit: 'Doğru mu yanlış mı?', porsiyon: 'Porsiyon oyunu' };
const ruhCumlesi = (s, a, X) => {
  const d = A.ruhBul(a.v.n);
  if (!d || d === 'iyi' || d === 'harika' || gunOku(anahtar(X.simdi))?.ruh) return null;
  return { kayit: { tip: 'ruh', a: anahtar(X.simdi), d, saat: X.simdi.getHours() }, not: `Bugünün kaydına “${A.RUH.find((x) => x.d === d)?.ad || d}” diye not düştüm.` };
};
function meydanKutlama(s, a) {
  const k = O.meydanKutlamaBekleyen(s, a);
  return k ? { metin: k.metin, w: k.w, kayit: k.kayit, id: k.id } : null;
}
Object.assign(CEVAP, {
  // Tur başlat: "oyun oynayalım", "kalori oyunu", "doğru mu yanlış mı", "porsiyon oyunu", "yeniden oyna"
  oyun(s, a, X) {
    const o = oyunOku(s);
    const tur = a.oyunTur === 'tekrar' ? (o.son?.tur || 'kalori') : a.oyunTur || 'kalori';
    const yeni = O.turBaslat(tur, o, { kayit: kayitModu(s.profil), tohumMetni: oyunTohumu(X) });
    const g = O.soruGorunumu(yeni.aktif);
    if (!g) return C('Şu an soru hazırlayamadım; biraz sonra yeniden dener misin?', { ciplar: OYUN_CIPLER.filter((x) => x !== oyunAdi[tur]) });
    return C(`${X.sec(`oyun-${tur}`, OYUN_GIRIS[tur])} İlk soru: ${g.metin}`, {
      w: oyunKarti(yeni.aktif), kayit: { tip: 'oyun', oyun: yeni }, tepki: 'mutlu', adimlar: OYUN_ADIM[tur](yeni.aktif.sorular.length),
      ciplar: ['Oyunu bitir', ...OYUN_CIPLER.filter((x) => x !== oyunAdi[tur])],
    });
  },
  // Cevap: geri bildirim, öğretici açıklama (mitte kaynak), sıradaki soru ya da tur sonu skoru
  oyunCevap(s, a, X) {
    const o = oyunOku(s);
    const aktif = o.aktif;
    const c = a.oyunCevap || {};
    if (!aktif) return C(X.sec('oyunYok', ['Bu tur bitmişti. Yeni bir tur ister misin?', 'Şu an açık bir oyun yok; istersen yeniden başlayalım.']), { ciplar: ['Yeniden oyna', ...OYUN_CIPLER] });
    if (c.k !== aktif.k || c.i !== aktif.i) return CEVAP.oyunDevam(s, a, X, 'Bu soru geçti; şu an sıradaki soru bu:');
    const r = O.cevapUygula(o, c.d, { bugun: anahtar(X.simdi) });
    const sn = r.sonuc, tur = aktif.tur;
    const bas = tur === 'porsiyon' ? `${sn.puan} puan.` : sn.dogru ? X.sec('oyunDogru', ['Doğru!', 'Bildin!', 'Evet, doğru.']) : X.sec('oyunYanlis', [`Bu sefer değil; doğrusu ${sn.dogruCevap}.`, `Yakındı ama doğrusu ${sn.dogruCevap}.`]);
    const kaynak = tur === 'mit' || tur === 'gun' ? ` Kaynak: ${O.kaynakMetni(sn.kaynak)}.` : '';
    const geri = { dogru: sn.dogru, puan: sn.puan, maks: O.PUAN_SORU[tur], dogruCevap: sn.dogruCevap };
    const adim = [tur === 'kalori' || tur === 'porsiyon' ? 'Cevabını besin listesindeki sayılarla karşılaştırdım' : 'Cevabını kaynağıyla karşılaştırdım', 'Nedenini kısaca yazdım'];
    if (!r.bitti) {
      const g = O.soruGorunumu(r.aktif);
      return C(`${bas} ${sn.aciklama}${kaynak} ${X.sec('oyunSira', ['Sıradaki:', 'Şimdi şu:', 'Sonraki soru:'])} ${g.metin}`, {
        w: oyunKarti(r.aktif, { geri }), kayit: { tip: 'oyun', oyun: r.oyun }, tepki: sn.dogru ? 'mutlu' : null, adimlar: adim, ciplar: ['Oyunu bitir'],
      });
    }
    if (tur === 'gun') {
      return C(`${bas} ${sn.aciklama}${kaynak} Yarın yeni bir soru gelir.`, {
        w: oyunKarti(r.aktif, { geri, son: { bitti: true, skor: r.aktif.puan, maks: 1 } }), kayit: { tip: 'oyun', oyun: r.oyun }, tepki: sn.dogru ? 'mutlu' : null, adimlar: adim,
        ciplar: ['Doğru mu yanlış mı?', 'Kalori oyunu', 'Bugün ne yapayım?'],
      });
    }
    const puan = r.aktif.puan, maks = O.maksPuan(tur), enIyi = r.oyun.enIyi[tur];
    const sonM = `${O.turSonuMetni(tur, puan)} Skorun ${puan} / ${maks}.${r.yeniRekor ? ' Yeni rekor!' : r.ilk ? '' : ` En iyi skorun ${enIyi}.`}`;
    return C(`${bas} ${sn.aciklama}${kaynak} ${sonM}`, {
      w: oyunKarti(r.aktif, { geri, son: { bitti: true, skor: puan, maks, enIyi, yeniRekor: !!r.yeniRekor, ozet: O.turSonuMetni(tur, puan) } }),
      kayit: { tip: 'oyun', oyun: r.oyun }, tepki: r.yeniRekor || puan === maks ? 'kutlama' : 'mutlu', adimlar: [...adim, 'Turun skorunu topladım'],
      ciplar: ['Yeniden oyna', ...OYUN_CIPLER.filter((x) => x !== oyunAdi[tur])],
    });
  },
  oyunDevam(s, a, X, giris = null) {
    const aktif = oyunOku(s).aktif;
    if (!aktif) return C('Şu an açık bir oyun yok. Hangisini oynayalım?', { ciplar: OYUN_CIPLER });
    const g = O.soruGorunumu(aktif);
    return C(`${giris || X.sec('oyunDevam', ['Kaldığımız yerden devam:', 'Soru şuydu:'])} ${g.metin}`, { w: oyunKarti(aktif), adimlar: ['Açık turu buldum'], ciplar: ['Oyunu bitir'] });
  },
  oyunBitir(s, a, X) {
    const o = oyunOku(s);
    const p = o.aktif?.puan || 0;
    return C(X.sec('oyunBitir', [`Tamam, oyunu burada bıraktık${o.aktif?.sonuc?.length ? `; ${p} puan toplamıştın` : ''}. İstediğinde yeniden oynarız.`, 'Peki, oyunu kapattım. Canın istediğinde bir tur daha atarız.']), {
      kayit: { tip: 'oyun', oyun: { ...o, aktif: null } }, adimlar: ['Açık turu kapattım'], ciplar: ['Bugün ne yapayım?', ...OYUN_CIPLER.slice(0, 2)],
    });
  },
  oyunSkor(s) {
    const o = oyunOku(s);
    const sat = ['kalori', 'mit', 'porsiyon'].filter((t) => o.enIyi?.[t] != null).map((t) => [oyunAdi[t], `${o.enIyi[t]} / ${O.maksPuan(t)}`]);
    if (!sat.length) return C('Henüz birlikte oyun oynamadık. Bir tur atalım mı?', { ciplar: OYUN_CIPLER });
    return C(`En iyi skorların burada. ${sat.length < 3 ? 'Denemediğin oyun da var; ' : ''}Bir tur daha atalım mı?`, { w: { tip: 'ozet', baslik: 'En iyi skorların', satirlar: sat }, adimlar: ['Oyun skorlarına baktım'], ciplar: OYUN_CIPLER });
  },
  // Günün sorusu: karşılamadaki çip; günde bir mit ifadesi
  gununSorusu(s, a, X) {
    const o = oyunOku(s), bugun = anahtar(X.simdi);
    if (O.gununSorusuCozuldu(o, bugun)) return C(X.sec('gunCozuldu', ['Bugünün sorusunu çözdün; yarın yenisi gelir. İstersen doğru mu yanlış mı oynayalım.', 'Günün sorusu bugün tamam. Yarın yeni bir tane hazırlarım; şimdi bir oyun ister misin?']), { ciplar: OYUN_CIPLER });
    const yeni = o.aktif?.tur === 'gun' && o.gun?.t === bugun ? o : O.gununSorusuBaslat(o, bugun, { kayit: kayitModu(s.profil) });
    const g = O.soruGorunumu(yeni.aktif);
    return C(`Günün sorusu! ${g.metin}`, { w: oyunKarti(yeni.aktif), kayit: { tip: 'oyun', oyun: yeni }, tepki: 'mutlu', adimlar: ['Bugünün sorusunu seçtim'], ciplar: ['Doğru', 'Yanlış'] });
  },
  // Meydan okuma: 7 günlük olumlu hedef teklifi; "Kabul et" ile başlar; ilerleme kayıtlardan okunur
  meydan(s, a, X) {
    const m = s.mebra?.meydan || {}, bugun = anahtar(X.simdi), d = X.gun(0);
    if (m.aktif && meydanBul_(m.aktif.id)) return CEVAP.meydanDurum(s, a, X, 'Zaten bir meydan okuman var; önce onu bitirelim.');
    const t = O.meydanTeklif(m, { kayit: d.kayit, ogrenme: d.ogrenme, sonraki: !!a.sonraki });
    return C(`${X.sec('meydanTeklif', ['Sana yedi günlük küçük bir meydan okuma:', 'Yedi gün sürecek küçük bir hedef önereyim:'])} ${t.baslik.toLocaleLowerCase('tr')}. ${t.neden} Kabul edersen her günü kayıtlarından ben izlerim.`, {
      w: O.meydanKarti(s, bugun, { teklif: t.id }), kayit: { tip: 'meydan', deger: { teklif: t.id } }, bekleyen: 'meydanKabul', adimlar: ['Meydan okumalara baktım', d.kayit ? 'Bu döneme uygun olanları seçtim' : 'Sıradakini seçtim'],
      ciplar: ['Kabul ediyorum', 'Başka meydan okuma'],
    });
  },
  meydanKabul(s, a, X) {
    const m = s.mebra?.meydan || {}, bugun = anahtar(X.simdi), d = X.gun(0);
    const id = a.meydanId || m.teklif;
    const t = O.meydanAdaylari({ kayit: d.kayit, ogrenme: d.ogrenme }).find((x) => x.id === id);
    if (!t) return C('Hangi meydan okumayı kabul ettiğini bulamadım. Yeniden önereyim mi?', { ciplar: ['Bana bir meydan okuma ver'] });
    if (m.aktif && meydanBul_(m.aktif.id)) return CEVAP.meydanDurum(s, a, X, 'Zaten bir meydan okuman var; önce onu bitirelim.');
    const deger = { aktif: { id, bas: bugun }, teklif: null };
    const s2 = { ...s, mebra: { ...(s.mebra || {}), meydan: { ...m, ...deger } } };
    const w = O.meydanKarti(s2, bugun);
    return C(`${X.sec('meydanKabul', ['Anlaştık!', 'Harika, başlıyoruz!'])} Bugün 1. gün: ${t.baslik.toLocaleLowerCase('tr')}.${w.bugunMetin ? ` Şu an: ${w.bugunMetin}.` : ''} İlerlemeni kayıtlarından ben takip ederim; ne zaman istersen “meydan okumam nasıl gidiyor?” diye sor.`, {
      w, kayit: { tip: 'meydan', deger }, tepki: 'kutlama', adimlar: ['Meydan okumayı bugünden başlattım', 'Bugünkü kayıtlarına baktım'], ciplar: ['Meydan okumam nasıl gidiyor?', 'Bugün ne yapayım?'],
    });
  },
  meydanDurum(s, a, X, giris = null) {
    const m = s.mebra?.meydan || {}, bugun = anahtar(X.simdi);
    if (!m.aktif || !meydanBul_(m.aktif.id)) return C('Şu an bir meydan okuman yok. Yedi günlük küçük bir hedef ister misin?', { ciplar: ['Bana bir meydan okuma ver'] });
    const ku = O.meydanKutlamaBekleyen(s, bugun);
    if (ku) return C(ku.metin, { w: ku.w, kayit: ku.kayit, tepki: 'kutlama', adimlar: ['Yedi günün kayıtlarına baktım'], ciplar: ['Bana bir meydan okuma ver', 'Bugün ne yapayım?'] });
    const w = O.meydanKarti(s, bugun);
    const m2 = `${giris ? `${giris} ` : ''}${w.gun}. gün: ${w.baslik.toLocaleLowerCase('tr')}. Şimdiye dek ${w.tamamSayi} gün tamam.${w.bugunMetin ? ` Bugün: ${w.bugunMetin}${w.bugunTamam ? '; bugün de tamam.' : '.'}` : ''}`;
    return C(m2, { w, adimlar: ['Meydan okumanın günlerine baktım', 'Her günü kayıtlarından okudum'], ciplar: ['Bugün ne yapayım?', 'Meydan okumayı bırak'] });
  },
  meydanBirak(s, a, X) {
    const m = s.mebra?.meydan || {};
    if (!m.aktif) return C('Şu an bir meydan okuman yok zaten. İstediğinde yeni bir tane seçeriz.', { ciplar: ['Bana bir meydan okuma ver'] });
    return C(X.sec('meydanBirak', ['Tamam, bıraktık. Denediğin her gün sayılır; istediğinde yeni bir tane seçeriz.', 'Peki, meydan okumayı kapattım. Hazır hissettiğinde daha küçük bir hedefle başlayabiliriz.']), {
      kayit: { tip: 'meydan', deger: { aktif: null } }, adimlar: ['Meydan okumayı kapattım'], ciplar: ['Bana bir meydan okuma ver', 'Bugün ne yapayım?'],
    });
  },
  // Rehberli kutu nefesi (4-4-4-4, dört tur ≈ 1 dakika); ruh hâli sözcüğü varsa günün kaydına da yazılır
  nefes(s, a, X) {
    const r = ruhCumlesi(s, a, X);
    const m = X.sec('nefes', ['Birlikte kutu nefesi yapalım: 4 saniye nefes al, 4 saniye tut, 4 saniye ver, 4 saniye bekle. Dört tur, yaklaşık bir dakika. Hazırsan Başlat’a dokun.', 'Bir dakikalık kutu nefesi: dörder saniye al, tut, ver, bekle. Omuzlarını gevşet, Başlat’a dokun; ben sayarım.', 'Hadi bir dakika mola verelim: dört saniye al, dört saniye tut, dört saniye ver, dört saniye bekle. Başlat’a dokununca ben sayarım.', 'Omuzlarını bırak, birlikte nefes alalım: dörder saniyelik dört adım, dört tur. Hazır olunca Başlat’a dokun.', 'Kısa bir nefes arası iyi gelir: al, tut, ver, bekle; her biri dört saniye. Başlat’a dokun, gerisini birlikte sayalım.']);
    return C(`${m} Başın dönerse tutmayı bırak, normal nefese dön.${r ? ` ${r.not}` : ''}`, {
      w: { tip: 'nefes', mod: 'kutu', tur: O.KUTU_NEFES.tur, fazlar: O.KUTU_NEFES.fazlar }, ...(r ? { kayit: r.kayit } : {}), tepki: 'yumusak',
      adimlar: ['Kutu nefesini hazırladım', ...(r ? ['Ruh hâlini günün kaydına ekledim'] : [])], ciplar: ['5 dakikalık yürüyüş molası', 'Uyuyamıyorum', 'Bugün ne yapayım?'],
    });
  },
  mola(s, a, X) {
    return C(X.sec('mola', [`${O.MOLA_DK} dakikalık bir yürüyüş molası: zamanlayıcıyı başlat, kalk ve yürü. Bitince istersen hareketine yazarım.`, `Hadi ${O.MOLA_DK} dakika kalkalım. Zamanlayıcıyı başlat, rahat adımlarla yürü; dönünce hareket olarak kaydedebilirsin.`]), {
      w: { tip: 'nefes', mod: 'mola', dk: O.MOLA_DK }, tepki: 'mutlu', adimlar: [`${O.MOLA_DK} dakikalık zamanlayıcı hazırladım`], ciplar: ['Nefes egzersizi', 'Bugün ne yapayım?'],
    });
  },
});
const meydanBul_ = (id) => O.meydanBul(id);
Object.assign(ALAN, { oyun: 'oyun', oyunCevap: 'oyun', oyunDevam: 'oyun', oyunBitir: 'oyun', oyunSkor: 'oyun', gununSorusu: 'oyun', meydan: 'oyun', meydanKabul: 'oyun', meydanDurum: 'oyun', meydanBirak: 'oyun', nefes: 'oyun', mola: 'oyun' });
Object.assign(ORNEK, { oyun: 'Oyun oynayalım', oyunSkor: 'Oyun skorlarım', gununSorusu: 'Günün sorusu', meydan: 'Bana bir meydan okuma ver', meydanDurum: 'Meydan okumam nasıl gidiyor?', nefes: 'Nefes egzersizi', mola: '5 dakikalık yürüyüş molası' });
// ==== 118/oyun sonu ====
// ==== 118/bilgi: bilgi bankası ve karşılaştırma cevapları (js/mebraBilgi.js; kartlar bilgiKonu, karsilastir) ====
Object.assign(CEVAP, {
  bilgi(s, a, X) {
    const r = BL.bilgiCevabi(a.bilgi.id, s, { sec: (l) => X.sec(`bilgi:${a.bilgi.id}`, l), detay: !!a.bilgi.detay }); // 119/bilgi: detay
    const dahaVar = !a.bilgi.detay && !!BL.bilgiCevabi(a.bilgi.id, s, { detay: true }); // 119/bilgi: ayrıntı varsa çip
    const ey = r.e === 'suEkle' ? E.suEkle(s.profil.bardak || 250) : r.e && E[r.e] ? E[r.e] : r.tibbi ? E.saglik : null;
    const adim = ['Bilgi bankamda aradım', `Konuyu buldum: ${r.alanAd.toLocaleLowerCase('tr')}`];
    if (r.alan === 'formul') adim.push('Profilindeki değerlerle hesapladım');
    if (r.tibbi) adim.push('Teşhis koymadığım için doktora yönlendiriyorum');
    if (a.bilgi.detay) adim.push('Ayrıntıyı ekledim'); // 119/bilgi
    adim.push('Kaynağını ekledim');
    return C(r.metin, { w: { tip: 'bilgiKonu', alan: r.alanAd, kaynak: r.kaynak, ...(r.satirlar?.length ? { satirlar: r.satirlar.map(([x, y]) => [x, birimBag(y)]) } : {}) },
      ciplar: dahaVar ? ['Daha fazla anlat', ...r.cip] : r.cip, eylemler: ey ? [ey] : [], adimlar: adim, tepki: r.tibbi ? 'yumusak' : null, bilgiId: r.id, bilgiDetay: !!a.bilgi.detay });
  },
  karsilastir(s, a) {
    const r = BL.karsilastirma(a.kars[0], a.kars[1], { kayit: kayitModu(s.profil) });
    const yan = (z) => ({ ad: z.ad, birim: z.birim, yuz: z.yuz, por: z.por });
    return C(`${r.A.ad} ile ${r.B.ad.toLocaleLowerCase('tr')} yan yana. ${r.yorum}`, { w: { tip: 'karsilastir', a: yan(r.A), b: yan(r.B), kaynak: r.kaynak },
      adimlar: ['Besin listemde iki yiyeceği buldum', '100 g ve porsiyon değerlerini hesapladım', 'Protein ve lifi karşılaştırdım'], ciplar: [`${r.A.ad} kaç kalori?`, `${r.B.ad} kaç kalori?`, 'Ne pişireyim?'] });
  },
});
Object.assign(ALAN, { bilgi: 'bilgi', karsilastir: 'bilgi' });
Object.assign(ORNEK, { bilgi: 'Gece yemek kilo aldırır mı?', karsilastir: 'Bulgur mu pirinç mi?' });
// ==== /118/bilgi ====
// ==== 118/eylem ====
// Uygulama asistanı eylemleri (js/mebraEylem.js): su, tartı, ölçü, öğün, ayarlar, oruç, gezinme, toplu sorgular. Veri
// değiştiren her eylem onay kartıyla gelir (w.tip 'eylemOnay'); yazma yalnız kartta "Onayla" ile, "Geri al" ile döner.
import * as EY from './mebraEylem.js';
Object.assign(CEVAP, { eylem: (s, a, X) => EY.eylemCevabi(s, a.eylem, X) || C('Bunu yapamadım.') });
Object.assign(ALAN, { eylem: 'eylem' });
Object.assign(ORNEK, { eylem: '2 bardak su ekle' });
// ==== 118/eylem sonu ====
// ==== 118/saglik ====
Object.assign(CEVAP, SG.cevaplar(C));
Object.assign(ALAN, SG.ALANLAR);
Object.assign(ORNEK, SG.ORNEK);
// ==== /118/saglik ====
// ==== 120/mebran ==== ürün içeriği, katkı ve senaryo adımları
Object.assign(CEVAP, {
  katki(s, a) {
    const r = IC.katkiCevabi(a.katki, { kilo: s.profil?.kilo || null });
    const ciplar = ['E330 zararlı mı?', 'E471 nedir?', 'Katkı maddesi nedir?', 'Kabul edilebilir günlük alım ne?', 'Paket arkasını nasıl okurum?'].filter((x) => !sadelestir(x).replace(/ /g, '').startsWith(a.katki));
    return C(r.metin, { w: { tip: 'bilgiKonu', alan: 'Katkı maddeleri', kaynak: r.kaynak }, adimlar: r.adimlar, ciplar: ciplar.slice(0, 3), katkiKod: a.katki });
  },
  urunIcerik(s, a) {
    const ic = a.icerik;
    if (ic.tur === 'sec') {
      const ad = (b) => b.ad.replace(/\s*\(.*?\)\s*/g, ' ').trim();
      return C(`Birkaç ürün buldum; hangisinin içine bakayım? ${ic.adaylar.map(ad).join(', ')}.`, { ciplar: ic.adaylar.map((b) => `${ad(b)} içinde ne var?`), adimlar: ['Sorunu okudum', `${ic.adaylar.length} benzer ürün buldum`] });
    }
    if (!ic.b) return C('Hangi ürünün içine bakayım? Marka ve adını yaz, ör. "Ülker Çokonat içinde ne var?". Paketli ürünlerin etiket bilgisini okurum; bilgi yoksa uydurmam.', { ciplar: ['Ülker Çokonat içinde ne var?', 'Paket arkasını nasıl okurum?', 'Katkı maddesi nedir?'], adimlar: ['Sorunu okudum', 'Ürün adı bulamadım'] });
    const r = IC.icerikCevabi(ic.b, ic.soru);
    const ad = ic.b.ad.replace(/\s*\(.*?\)\s*/g, ' ').trim();
    const ciplar = r.yok ? ['Paket arkasını nasıl okurum?', `${ad} kaç kalori?`, 'Katkı maddesi nedir?'] : [`${ad} kaç kalori?`, 'Paket arkasını nasıl okurum?'];
    return C(r.metin, { w: { tip: 'bilgiKonu', alan: 'Ürün içeriği', kaynak: r.kaynak }, adimlar: r.adimlar, ciplar, baglam: { besin: ic.b.id } });
  },
  senaryo(s, a, X) {
    const r = SN.senaryoCevabi(a.senaryo, { s, d: X.gun(0), b: X.b, saat: X.saat });
    return C(r.metin, { ciplar: r.ciplar, adimlar: r.adimlar, baglam: r.baglam || {}, senaryoId: a.senaryo.id });
  },
});
Object.assign(ALAN, { katki: 'bilgi', urunIcerik: 'yemek', senaryo: 'yemek' });
Object.assign(ORNEK, { katki: 'E471 nedir?', urunIcerik: 'Ülker Çokonat içinde ne var?', senaryo: 'Davetten önce ne yesem?' });
// ==== /120/mebran ====
export const NIYETLER = Object.keys(CEVAP);

// Kişisel öneriler (karşılama kartları, çipler, bilinmeyen sorunun önerileri): gerçek duruma göre sıralı
function kisiselOneriler(s, d) {
  const l = [];
  if (!d.kayit && !d.ogrenme && d.kalan > 250 && d.saat >= 15) l.push('Ne pişireyim?');
  if (!d.yazilan || d.saat < 11) l.push('Bugün ne yapayım?');
  if (d.su < d.suH) l.push('Suyum ne durumda?');
  if (!d.kayit && (s.tarti || []).length >= 3) l.push('Kilom nasıl gidiyor?');
  if (!d.kayit && !d.ogrenme) l.push('Kaç kalorim kaldı?');
  l.push('Bedenim ne?', 'Neler yapabilirsin?');
  return [...new Set(l)];
}

// ---------- 7. Dış arayüz ----------
export function selamMetni(simdi = new Date(), ilk = false) { return B.selamMetni(simdi, ilk); }
export const karsilamaAlt = (ad = ASISTAN_ADI) => `Ben ${ad}. Günün, yemeğin, tartın ve bedenin için buradayım; konuştuklarımız telefonundan çıkmaz.`;
export function karsilamaVerisi(s, { simdi = new Date(), ilk = false, ad = ASISTAN_ADI } = {}) {
  const d = gunDurumu(s, anahtar(simdi), simdi);
  const st = seri(s, d.a);
  const l = [];
  const ekle = (baslik, alt, soru) => { if (l.length < 4 && !l.some((x) => x.soru === soru)) l.push({ baslik, alt, soru }); };
  if (!d.yazilan || d.saat < 11) ekle('Bugün ne yapayım?', 'Tek bir sonraki adım', 'Bugün ne yapayım?');
  { const o = D.karsilamaOnerisi(s, simdi); if (o) ekle(o.baslik, o.alt, o.soru); } // ==== 118/diyetisyen ==== tanışma / haftalık kontrol
  if (!d.kayit && !d.ogrenme && d.kalan > 250 && d.saat >= 15) ekle(`${buyukBas(OGUN_YONELME[ogunSec('', d.saat)])} ne pişireyim?`, `${kcal(d.kalan)} içinde tarif`, 'Ne pişireyim?');
  if (d.su < d.suH && d.saat >= 9) ekle('Suyum ne durumda?', `${d.suKalanBardak} bardak kaldı`, 'Suyum ne durumda?');
  if (!d.kayit && (s.tarti || []).length >= 3) ekle('Kilom nasıl gidiyor?', 'Trend ve haftalık değişim', 'Kilom nasıl gidiyor?');
  if (st.gun >= 3) ekle('Küçük zaferlerim', `${st.gun} gündür kayıt tutuyorsun`, 'Küçük zaferlerim');
  if (!d.kayit && bulGirisiGerekli(s, 'ust')) ekle('Bedenimi bul', 'Mezura yoksa boy ve kilodan', 'Mezuram yok, bedenimi bul');
  const fav = favoriler(s)[0];
  if (fav && olculerTahminli(s).olcu.gogus != null) ekle(`${bulunmaEki(fav)} bedenim`, 'Üst giyimde hangi beden?', `${bulunmaEki(fav)} bedenim ne?`);
  if (!d.kayit) ekle('Kalori açığı ne?', 'Sade bir anlatım', 'Kalori açığı ne?');
  ekle('Ne pişireyim?', 'Hafif bir tarif', 'Ne pişireyim?');
  ekle('Yapay zekâ mısın?', 'Verilerin nerede kalıyor', 'Yapay zekâ mısın?');
  return { selam: selamMetni(simdi, ilk), alt: karsilamaAlt(ad), oneriler: l.slice(0, 4), ozet: s.mebra?.ozetKapali ? null : selamOzeti(s, d, simdi), kutlama: kutlamaCevabi(s, { simdi }), ruhSoru: A.ruhSorusu(s, simdi), gununSorusu: O.gununSorusuCipi(s, anahtar(simdi)) }; // 118/oyun: günün sorusu çipi
}
// 1.17 kutlama anı (js/mebraAnlar.js): karşılamada zafer kartıyla bir kez. Döner null ya da { metin, w, kayit }
export function kutlamaCevabi(s, { simdi = new Date() } = {}) {
  const a = anahtar(simdi);
  const an = A.kutlamaBekleyen(s, a, 'm');
  if (!an) return meydanKutlama(s, a); // 118/oyun: biten meydan okuma da bir kez kutlanır
  return { metin: an.metin, w: { ...zaferWidget(s, a, seri(s, a).gun), baslik: an.baslik, etiket: an.etiket ?? 'son 7 günkü kayıtların', alt: an.metin, kutlama: true, rozet: A.anMadalyasi(an.id) }, kayit: A.kutlamaKaydi(an, 'm', a), id: an.id };
}
// Sabah (dünün) ve akşam (bugünün) kısa özeti; "özetleri kapat" ile susar
export function selamOzeti(s, d, simdi = new Date()) {
  { const u = uykuSelam(s, {}, '', d.a, d.saat); if (u) return u.metin; } // belirgin çok ya da az uykuda önce o söylenir
  if (d.saat >= 5 && d.saat < 11) {
    const dun = gunDurumu(s, gunEkle(d.a, -1), simdi);
    if (!dun.t.k) return null;
    return d.kayit ? `Dün ${kcal(dun.t.k)} yazdın.` : dun.kalan >= 0 ? `Dün ${kcal(dun.t.k)} yedin; hedefinin içindeydin.` : `Dün ${kcal(dun.t.k)} yedin; bugün yeni bir gün.`;
  }
  if (d.saat >= 18 && d.t.k) return d.kayit ? `Bugün ${kcal(d.t.k)} yazdın, ${d.yazilan} öğün.` : d.kalan >= 0 ? `Bugün ${kcal(d.t.k)} yedin; ${kcal(d.kalan)} yerin var.` : `Bugün ${kcal(d.t.k)} yedin; yarın yeniden dengelenir.`;
  return null;
}

// Sayı ile birim ve aralıklar satır sonunda bölünmesin: bölünmez boşluk (U+00A0) ve tire çevresinde kelime birleştirici
export const birimBag = (m) => B.birimBag(String(m ?? '')).replace(/(\d) (kcal|g|mg|ml|L|dk|bardak|gün|adım)(?![\p{L}])/gu, '$1\u00A0$2'); // bölünmez boşluk: "622 mg" satır sonunda ayrılmaz

const EVET_SORU = /(?:^|\s)\S*(?:m[ıiuü]|m[ıiuü]s[ıiuü]n|m[ıiuü]y[ıiuü]m|m[ıiuü]y[ıiuü]z)\s*\?\s*$/;
const guvenliAcil = (c) => ['kriz', 'yemeSinyali'].includes(c.niyet) || !!c.w?.acil || !!c.acil;
// Bir kullanıcı mesajına cevap (saf: s ve baglam değişmez). simdi: saat (kalıp seçimi, selam, zaman soruları)
function cevaplaIc(metin, s, baglam = {}, { simdi = new Date(), ic = false, zorla = null, yonelt = null } = {}) {
  const ham = metin; // güvenlik kapısı yazılanı olduğu gibi okur; söyleyiş düzeltmesi acil sözü yutmasın
  if (DY.zekaHazir()) metin = soyleyis(acikYaz(DY.siraCoz(metin, baglam), baglam));
  const saat = simdi.getHours();
  const bugun = anahtar(simdi);
  // Eğitilmiş model yüklüyse önce konuşma yöneticisi karar verir (js/mebraDiyalog.js); null ise kural motoru aynen çalışır
  let a = null; let hazir = null;
  if (DY.zekaHazir()) {
    let e0 = null; const eskiAnla = () => (e0 ||= anla(metin, baglam, s));
    const sx = secici(baglam, saat);
    const k = zorla ? { sonuc: zorla } : yonelt && CEVAP[yonelt.niyet] ? { anla: { ...eskiAnla(), motor: 'zeka', akis: null, ...yonelt } } : DY.karar(metin, s, baglam, { simdi, ham, eskiAnla, X: { ...sx, saat, simdi, ic }, kayitCumlesi });
    if (k?.devret && k.tam) return cevaplaIc(k.devret, s, { ...baglam, kn: null, uyg: null }, { simdi }); // devam sorusunun tam hâli baştan işlenir (js/mebraBen.js)
    if (k?.devret && !ic) { const r = cevaplaIc(k.devret, s, baglam, { simdi, ic: true }); if (k.on && !r.w?.acil && r.niyet !== 'kriz') r.metin = birimBag(k.on) + r.metin + (k.son ? birimBag(k.son) : ''); if (k.ben && r.baglam) r.baglam.ben = k.ben; return k.yoksa && !r.w ? { ...r, ...k.yoksa, w: undefined, eylemler: [] } : r; } // js/mebraYonet.js: aynı iş, bilinen söyleyişle
    if (k?.sonuc) { hazir = { ...k.sonuc, son: sx.son, kul: sx.kul }; a = { niyet: hazir.niyet, motor: 'zeka', puan: 0, v: eskiAnla().v }; } else a = k?.anla || eskiAnla();
  } else a = anla(metin, baglam, s);
  // Uzun aradan sonra: "Seni görmeyeli N gün oldu" (gündelik ve güvenlik niyetlerinde değil)
  const ara = baglam.sonGun ? gunFarki(baglam.sonGun, bugun) : 0;
  let sonuc;
  let bYeni = baglam.b || {};
  if (hazir) { sonuc = hazir; if (hazir.ruhNiyet) { const X = { ...secici(baglam, saat), saat, simdi, b: baglam, ad: ilkAd(s), sira: baglam.sayac || 0, gun: (fark = 0) => gunDurumu(s, gunEkle(bugun, fark), simdi) }; sonuc = { ...A.ruhEkle(hazir, { niyet: hazir.ruhNiyet, v: a.v }, X), ruhNiyet: null }; } }
  else if (a.motor === 'beden') {
    const c = B.cevapla(markaDuzelt(a.yonMetin || metin), s, bYeni, { simdi }); // 120/mebran gece: yönlendirilen soru ("Kilo verince beden ne zaman düşer?")
    bYeni = c.baglam;
    sonuc = { metin: c.metin, kartlar: c.kartlar.map((k) => ({ tip: 'beden', ...k })), ciplar: c.ciplar, eylemler: c.eylemler, kayit: c.kayit, adimlar: bedenAdimlari(c), tepki: c.kartlar.length ? 'mutlu' : null, niyet: c.niyet };
  } else {
    const X = { ...secici(baglam, saat), saat, simdi, b: baglam, ad: ilkAd(s), sira: baglam.sayac || 0, gun: (fark = 0) => gunDurumu(s, gunEkle(bugun, fark), simdi) };
    const r = A.ruhEkle(a.akis ? SH.akisCevabi(s, a, X) : CEVAP[a.niyet](s, a, X), a, X); // 120/mebran gece: akış cevabı (js/mebraSohbet.js) // 1.17: moral, iyiyim, yorgun → ruh hâli kaydı
    sonuc = { ...r, niyet: a.niyet, son: X.son, kul: X.kul };
  }
  sonuc = diyetisyenKanca(sonuc, a, s, baglam, simdi); // ==== 118/diyetisyen ==== kişisel dokunuş ve görüşme bağlamı
  sonuc = planKanca(sonuc, s, baglam, metin); // ==== 119/mebran-plan ==== rutin görüşmesi ve plan konusu bağlamı
  sonuc = kutuTak(sonuc, metin, s); // etkileşimli kutu (js/mebraKutuSec.js)
  let m = hazir && (hazir.niyet !== 'bilgi' || hazir.acil) ? sonuc.metin : K.kisalt(sonuc.metin, sonuc.niyet, s); // 118/anlama: s.mebra.uzunluk 'kisa' ise ilk cümle (kartlar aynı)
  // Mizah (js/mebraEspri.js): bugünün adımı ve suyu kişinin hedefine göre; danışma cevabının sonunda en çok üç cevapta bir
  const nE = DY.zekaHazir() ? DY.sadeN(metin) : ''; const es = nE && !ic ? ESP.gunSozu(sonuc, nE, s, baglam, { bugun, saat }) || ESP.espriEkle(sonuc.w?.gorsel ? { ...sonuc, w: null } : sonuc, m, nE, s, baglam) : null; if (es) { m = `${m} ${es.metin}`; sonuc = { ...sonuc, metin: m, im: es.im, ...(sonuc.w?.yazi ? { w: { ...sonuc.w, yazi: `${sonuc.w.yazi} ${es.metin}` } } : {}) }; }
  const us = nE && !ic && (['selam', 'nasilsin'].includes(sonuc.niyet) || (sonuc.niyet === 'gundelik' && /^(gunaydin|merhaba|selam|slm|naber|nasilsin)/.test(nE))) ? uykuSelam(s, baglam, nE, bugun, saat) : null; if (us) { m = `${m} ${us.metin}`; sonuc = { ...sonuc, metin: m, uykuSoz: bugun, ...(us.im ? { im: us.im } : {}) }; }
  if (m !== sonuc.metin) sonuc.teklif = null; // teklif sorusu kesildiyse "evet" ona bağlanmaz
  if (ara >= 2 && !['kriz', 'yemeSinyali', 'moral', 'hakaret', 'saglik', ...SG.SAGLIK_NIYETLERI].includes(sonuc.niyet)) m = `Seni görmeyeli ${ara} gün oldu. ${m}`;
  const yeni = {
    b: bYeni,
    niyet: ['belirsiz', 'bilinmeyen', 'selam', 'tesekkur', 'veda', 'nedenOneri', 'dersDevam'].includes(sonuc.niyet) ? baglam.niyet ?? null : sonuc.niyet,
    alan: ALAN[sonuc.niyet] || (a.motor === 'beden' ? 'beden' : null),
    bekleyen: sonuc.bekleyen || null,
    ardBilinmeyen: sonuc.niyet === 'bilinmeyen' ? (sonuc.baglam?.ardBilinmeyen ?? 1) : 0,
    son: sonuc.son || baglam.son || {}, kul: sonuc.kul || baglam.kul || [],
    tarif: sonuc.tarif || baglam.tarif || null,
    gosterilen: [...new Set([...(baglam.gosterilen || []), ...(sonuc.gosterilen || [])])].slice(-80),
    tarifBekleyen: sonuc.tarifBekleyen || null,
    menuK: sonuc.menuK || baglam.menuK || null,
    // Son önerinin gerekçesi: yazarak "neden?" sorulursa buradan; gerekçe yoksa null (çip de çıkmaz)
    neden: sonuc.neden || (sonuc.niyet === 'nedenOneri' ? baglam.neden || null : null),
    // Son mini ders: hemen ardından yazılan "devamı" için
    ders: sonuc.dersNo || null,
    bilgi: sonuc.bilgiId || null, // 118/bilgi: son bilgi konusu ("başka" aynı alandan sıradakini getirir)
    bilgiDetay: !!sonuc.bilgiDetay, // 119/bilgi: ayrıntı gösterildi ("daha fazla" bir kez ayrıntı, sonra sıradaki konu)
    // 118/anlama: son besin ("bunu ekle", "kaç kalori o?") ve son teklif ("evet/hayır"); ikisi de yalnız bir tur
    // teklif yalnız cevap gerçekten bir soruyla bitiyorsa ("… yapalım mı?"); bilmece sorulduysa cevabı beklenir
    besin: sonuc.baglam?.besin || null, urunler: sonuc.baglam?.urunler || null, teklif: sonuc.teklif && /\?\s*$/.test(sonuc.metin || '') ? sonuc.teklif : null, bilmece: sonuc.bilmece || null,
    sg: sonuc.sgBag || null, // ==== 118/saglik ==== son sağlık konusu ve dersi ("neden önemli?", "devamı")
    sayac: (baglam.sayac || 0) + 1, sonGun: bugun, sorSon: sonuc.sorar ? (baglam.sayac || 0) : baglam.sorSon ?? null,
    gorusme: sonuc.gorusme ?? null, dokunus: sonuc.dokunus || baglam.dokunus || [], // ==== 118/diyetisyen ====
    // ==== 119/mebran-plan ==== rutin görüşmesi, son plan konusu (bir tur) ve son güvenlik anı (yoğun mod 30 gün sunulmaz)
    gunPlan: sonuc.gunPlan ?? null, akis: sonuc.akis ?? null, turEkran: sonuc.turEkran || null, // 120/mebran gece: bekleyen netleştirme ya da görüşme adımı; "Bana göster" ekranı
    ...(DY.zekaHazir() ? DY.baglamEki(sonuc, baglam, metin) : {}), // son konu ve takibi, bekleyen onay kartı, yarım komut
    ...(DY.zekaHazir() ? { gkEkle: sonuc.gkEkle || null, gkSpor: sonuc.gkSpor || null, gkHasta: hastaBul(DY.sadeN(metin)) || (sonuc.niyet === 'bilgi' ? baglam.gkHasta : null) || null, sonCevap: String(m || '').slice(0, 400), krizSon: sonuc.niyet === 'kriz' ? { yakin: /^Anlattıkların ciddi/.test(m), model: !!sonuc.model, tur: 0 } : !sonuc.krizBitti && baglam.krizSon && (baglam.krizSon.tur || 0) < 2 ? { ...baglam.krizSon, tur: (baglam.krizSon.tur || 0) + 1 } : null } : {}),
    // Son hazırlanan menü/liste/program ya da danışma konusu: devam cümlesi için iki tur daha durur; eski tarif önerisi de aynı listeye girer
    dn: sonuc.dn || (sonuc.w?.tip === 'tarif' && sonuc.gosterilen?.length ? { tip: 'tarifler', kler: sonuc.gosterilen.slice(0, 6), ks: {}, ogun: sonuc.w.ogun || 'ana' } : baglam.dn && (baglam.dn.yas || 0) < 2 && !sonuc.w?.acil ? { ...baglam.dn, yas: (baglam.dn.yas || 0) + 1 } : null), dnSon: sonuc.dnSon || null,
    gd: sonuc.gd || (baglam.gd && (baglam.gd.yas || 0) < 3 ? { ...baglam.gd, yas: (baglam.gd.yas || 0) + 1 } : null), // açık gündelik sohbet (js/mebraGundelik.js)
    kn: DY.zekaHazir() ? DY.konuIzi(sonuc, baglam, metin, s) : null, ben: sonuc.ben || null, // devam sorusunun konusu; "neymiş haftam", "bir tane daha"
    hediye: sonuc.hediye !== undefined ? sonuc.hediye : baglam.hediye && (baglam.hediye.yas || 0) < 2 ? { ...baglam.hediye, yas: (baglam.hediye.yas || 0) + 1 } : null, // başkası için beden; yalnız sohbette durur
    uyg: sonuc.uyg ? { id: sonuc.uyg, gor: sonuc.uygGor || null, yas: 0 } : baglam.uyg && baglam.uyg.yas < 1 ? { ...baglam.uyg, yas: baglam.uyg.yas + 1 } : null, // son sorulan ekran: "peki nasıl silerim"
    uykuSoz: sonuc.uykuSoz || baglam.uykuSoz || null, // gecenin yorumu selamda günde bir kez
    esp: sonuc.im ? [...(baglam.esp || []), sonuc.im].slice(-24) : baglam.esp || [], espAra: sonuc.im ? 0 : (baglam.espAra ?? 2) + 1, hassas: ['kriz', 'yemeSinyali', 'moral'].includes(sonuc.niyet) || (nE && ESP.hassasMi(nE)) ? 3 : Math.max(0, (baglam.hassas || 0) - 1), // mizah (js/mebraEspri.js)
    rutin: sonuc.rutin ?? null, plan: sonuc.planBag || null, guvenlikGun: ['kriz', 'yemeSinyali'].includes(sonuc.niyet) ? bugun : baglam.guvenlikGun || null,
  };
  // 118/anlama: her cevabın ardından en az üç takip sorusu (niyetin kendi çipleri, eksikse EK_CIP, sonra kişisel öneriler);
  // kriz ve yeme sinyalinde çip yok
  const guvenli = ['kriz', 'yemeSinyali'].includes(sonuc.niyet) || !!sonuc.w?.acil || a.motor === 'zeka'; // 118/saglik: acil kartında koçluk çipi yok
  // ==== 120/mebran ==== senaryo: sıradaki adımın çipi önde (js/mebraSenaryo.js); kayıt modunda kalori çipi yok
  if (!guvenli && a.motor !== 'beden' && !a.akis) { // 120/mebran gece: akış adımı kendi seçenek çiplerini verir
    const sc = SN.sonrakiCipler(sonuc, a, { saat, kayit: kayitModu(s.profil) });
    if (sc.length) { const ayni = (c) => sc.some((x) => B.sadelestir(x) === B.sadelestir(c?.metin ?? c)); sonuc = { ...sonuc, ciplar: [...(sonuc.ciplar || []).filter((c) => c && typeof c === 'object'), ...sc, ...(sonuc.ciplar || []).filter((c) => typeof c === 'string' && !ayni(c))] }; }
  }
  // 120/mebran gece: ekranda gösterilebilen kavramın ardından "Bana göster" çipi (tur, js/mebraSohbet.js TUR_KONU)
  const turK = !guvenli && !sonuc.turEkran && SH.TUR_KONU[sonuc.bilgiId || sonuc.niyet];
  if (turK) { yeni.turEkran = turK; yeni.akis = { tip: 'goster', ekran: turK }; sonuc = { ...sonuc, ciplar: ['Bana göster', ...(sonuc.ciplar || [])] }; }
  const cipAday = guvenli ? (sonuc.ciplar || []) : (sonuc.ciplar?.length >= 3 ? sonuc.ciplar : [...(sonuc.ciplar || []), ...(K.EK_CIP[sonuc.niyet] || []), ...kisiselOneriler(s, gunDurumu(s, bugun, simdi))]);
  // 120/mebran: gerekçe kaydı yoksa "Neden?" çipi çıkmaz (çıkmaz cevap olmasın; kayıt modunda kalan kalori gibi)
  const ciplar = [...new Set(cipAday)].filter((x) => B.sadelestir(x) !== B.sadelestir(metin) && !(!sonuc.neden && typeof x === 'string' && /^neden\?$/i.test(x.trim()))).slice(0, guvenli || sonuc.ciplar?.length >= 3 ? sonuc.cipSinir || 5 : Math.max(3, sonuc.ciplar?.length || 0));
  // Evet/hayır sorusuyla biten cevap: bir sonraki kısa "evet" neyi başlatır (js/mebraGunluk.js)
  if (DY.zekaHazir() && !guvenliAcil(sonuc)) { const evet = sonuc.evetDevret || (EVET_SORU.test(m) && !['nasilsin', 'yanlisAnlama', 'belirsiz2', 'sohbetAc'].includes(sonuc.niyet) ? (ciplar.map((x) => x?.metin ?? x).find((x) => typeof x === 'string' && !/^(vazgeç|hayır|onayla)/i.test(x)) || null) : null); yeni.soru = evet ? { evet, hayir: sonuc.hayirMetin || null } : null; }
  return {
    niyet: sonuc.niyet, alan: yeni.alan, motor: a.motor, puan: a.puan,
    metin: birimBag(m), kartlar: (sonuc.kartlar || []).map((k) => ({ ...k, ...(k.neden ? { neden: birimBag(k.neden) } : {}), ...(k.alt ? { alt: birimBag(k.alt) } : {}) })),
    ciplar, eylemler: (sonuc.eylemler || []).slice(0, 2), adimlar: (sonuc.adimlar || []).slice(0, 5).map(birimBag), tepki: sonuc.tepki || null, kayit: sonuc.kayit || null,
    ...(sonuc.danismaKonu ? { danismaKonu: sonuc.danismaKonu } : {}), // { konu, alt }: danışmada bulunan konu; görselli kutu buna göre seçilir
    w: sonuc.w || null, neden: sonuc.neden || null, baglam: yeni, tur: sonuc.tur || null, islem: sonuc.islem || null, // 120/mebran gece: tur (kiloa:mebranTur)
    // ==== 119/mebran-plan ==== güvenlik anı (Planım yoğun mod koşulu son 30 günü s.mebra.sinyaller'den okur; sinyalUygula)
    ...(['kriz', 'yemeSinyali'].includes(sonuc.niyet) ? { sinyal: { tur: sonuc.niyet, t: simdi.getTime() } } : {}),
  };
}
/** Bir mesaja cevap: üretilen cevap konuşmanın bütününe göre bir kez daha okunur (js/mebraBaglam.js) */
export { cevaplaIc as cevaplaHam };
export const cevapla = (metin, s, baglam = {}, sec = {}) => baglamli(cevaplaIc, metin, s, baglam, sec);
// Cevap altındaki eylemlerin hangileri: kriz ve yeme sinyalinde "başka türlü söyle" yok
export const yenidenSoylenir = (niyet) => !['kriz', 'yemeSinyali', 'pisir'].includes(niyet) && !OYUN_YENIDEN_YOK.has(niyet); // 118/oyun: tur cevabı yeniden sorulmaz
// "Başka türlü söyle": aynı soru, aynı niyet, oturumda kullanılmamış başka kalıp. Konuşmanın bağlamı (son niyet,
// bekleyen) değişmez; yalnız kullanılan kalıplar (kul, son) güncellenir. Kalıp kalmadıysa cümleler başka sırayla gelir.
export function yenidenSoyle(soru, s, baglam = {}, { simdi = new Date(), onceki = '' } = {}) {
  const once = { ...baglam, sayac: (baglam.sayac || 0) + 1 };
  const c = cevapla(soru, s, once, { simdi });
  let metin = c.metin;
  const kul = [...(c.baglam.kul || [])];
  if (metin === onceki || kul.includes(`ys:${metin.length}:${metin.slice(0, 24)}`)) {
    const cumle = metin.match(/[^.?!]+[.?!]+/g) || [metin];
    metin = cumle.length > 1 ? [...cumle.slice(1), cumle[0]].map((x) => x.trim()).join(' ') : `Kısaca: ${metin.charAt(0).toLocaleLowerCase('tr')}${metin.slice(1)}`;
  }
  kul.push(`ys:${metin.length}:${metin.slice(0, 24)}`);
  return { ...c, metin, baglam: { ...baglam, kul, son: c.baglam.son } };
}

// ---------- 7b. Yazarken öneri (2 harften sonra en çok 3 örnek soru) ----------
export const ORNEKLER = [...new Set([
  'Bugün ne yapayım?', 'Kaç kalorim kaldı?', 'Akşama ne yesem?', 'Suyum ne durumda?', 'Kilom neden durdu?', 'Kilom nasıl gidiyor?', 'Kalori açığı ne demek?',
  "H&M'de bedenim ne?", "Zara'da bedenim ne?", 'Yeni ölçü gireceğim', 'Ne zaman küçülürüm?', 'Nasıl ölçerim?', 'Moralim bozuk', 'Canım tatlı çekti', 'Şaka yap',
  'Sen kimsin?', 'Kaç gündür kayıt tutuyorum?', 'Neden 1500\'ün altına inmiyoruz?', 'Hedefime ne zaman ulaşırım?', 'Protein nereden alırım?', 'Ara öğün fikri',
  'Mercimek çorbası kaç kalori?', 'Fotoğraf nasıl eklenir?', 'Hatırlatmaları nasıl açarım?', 'Yedek nasıl alınır?', 'Ne zaman tartılmalıyım?', 'TDEE nedir?', 'BMR nedir?',
  'Tartı neden arttı?', 'Haftalık ortalamam ne?', 'Bugün çok yedim', 'Küçük zaferlerim', 'Verilerim nerede?', 'Neler yapabilirsin?',
  'Dışarıda ne yesem?', 'Kebapçıdayım, ne yesem?',
])];
const kucuk = (t) => B.sadelestir(t);
ORNEKLER.push('Oyun oynayalım', 'Doğru mu yanlış mı?', 'Porsiyon oyunu', 'Bana bir meydan okuma ver', 'Nefes egzersizi', '5 dakikalık yürüyüş molası', 'Günün sorusu'); // 118/oyun
export function ornekBul(yazi, l = ORNEKLER) {
  const q = kucuk(yazi);
  if (q.length < 2) return [];
  const son = q.split(' ').at(-1);
  return l.filter((o) => { const n = kucuk(o); return n.includes(q) || n.split(' ').some((w) => w.startsWith(son)); }).slice(0, 3);
}

// Beden cevabının düşünme izi: motorun yaptığı işler (ölçüler, tablolar, karşılaştırma)
function bedenAdimlari(c) {
  const l = [];
  const markalar = [...new Set((c.kartlar || []).map((k) => k.marka))];
  if (c.kartlar?.length) {
    l.push('Ölçülerine baktım');
    l.push(markalar.length === 1 ? `${markalar[0]} beden tablosunu açtım` : `${markalar.length} markanın tablosuna baktım`);
    l.push(c.kartlar.some((k) => k.tahmini) ? 'Eksik ölçüyü boy ve kilodan tahmin ettim' : 'Ölçünü tabloyla karşılaştırdım');
  } else if (['olcme', 'tekBasina'].includes(c.niyet)) l.push('Ölçü rehberini açtım');
  else if (['takvim', 'kuculdumMu', 'olculerDegisti'].includes(c.niyet)) l.push('Ölçü kayıtlarını sıraladım', 'Değişimi hesapladım');
  else l.push('Beden bilgilerine baktım');
  return l;
}

// ---------- 8. Geçmiş (s.mebra.sohbet; en çok SOHBET_SINIR mesaj, küçük JSON) ----------
export const sohbetGetir = (s) => ({ mesajlar: [], baglam: {}, ...(s.mebra?.sohbet || {}) });
export function mesajEkle(sohbet, mesaj) { return { ...sohbet, mesajlar: [...(sohbet.mesajlar || []), mesaj].slice(-SOHBET_SINIR) }; }
export const asistanMesaji = (c, sure = null) => ({
  k: 'a', m: c.metin, niyet: c.niyet,
  ...(c.kartlar.length ? { kartlar: c.kartlar } : {}), ...(c.eylemler.length ? { eylemler: c.eylemler } : {}),
  ...(c.adimlar.length ? { adimlar: c.adimlar } : {}), ...(sure != null ? { sure } : {}), ...(c.w ? { w: c.w } : {}), ...(c.neden ? { neden: c.neden } : {}),
});
export const kullaniciMesaji = (metin) => ({ k: 's', m: String(metin).slice(0, 400) });
// Mebra ayarı (özetler) ya da beden kaydı
export function kayitUygula(s, k) {
  if (k?.tip === 'ayar') { s.mebra = { ...(s.mebra || {}), ozetKapali: !!k.ozetKapali }; return; }
  if (k?.tip === 'saka') { s.mebra = { ...(s.mebra || {}), saka: !!k.acik }; return; } // "ciddi ol" / "şaka yapabilirsin"
  if (A.anlarKayit(s, k)) return; // 1.17: hedef kıyafet, ruh hâli
  if (K.anlasilmayanUygula(s, k) || K.uzunlukUygula?.(s, k)) return; // 118/anlama: anlaşılmayanlar listesi, cevap uzunluğu
  if (SG.kayitUygula(s, k)) return; // ==== 118/saglik ==== görülen sağlık dersleri
  if (O.oyunKayit(s, k)) return; // 118/oyun: s.mebra.oyun ve s.mebra.meydan
  if (k?.tip === 'ders') { s.mebra = { ...(s.mebra || {}), ders: gorulenEkle(s.mebra?.ders, k.no) }; return; }
  if (D.diyetisyenKayit(s, k)) return; // ==== 118/diyetisyen ==== tanışma, haftanın hedefi
  if (P.rutinKayit(s, k)) return;
  if (SH.sohbetKayit(s, k)) return; // 120/mebran gece: kaydedilen haftalık menü // ==== 119/mebran-plan ==== rutin cevapları; bitince kiloa:planOlustur olayı
  B.kayitUygula(s, k);
}
export const sadelestir = B.sadelestir;

// ==== 118/diyetisyen ====
// Diyetisyen görüşmesi (js/mebraDiyetisyen.js): tanışma (anamnez), haftalık kontrol ve kişisel dokunuş.
Object.assign(CEVAP, D.DIYETISYEN_CEVAP);
// 120/mebran gece: sohbet, ekran ve tur, sohbetle plan niyetleri (cevap js/mebraSohbet.js akisCevabi; akışsız çağrıda varsayılan)
const SH_VARSAYILAN = { sohbetEk: { tip: 'sohbet', tur: 'motivasyon' }, ekranAnlat: { tip: 'tanit' }, tur: { tip: 'tur', ekran: 'bugun' }, menuGorusme: { tip: 'menu', adim: 0, c: {} }, gunPlan: { tip: 'gunPlan' } };
for (const [n, ak] of Object.entries(SH_VARSAYILAN)) CEVAP[n] = (s, a, X) => SH.akisCevabi(s, { ...a, akis: a.akis || ak }, X);
Object.assign(ALAN, SH.SOHBET_ALAN);
Object.assign(ORNEK, SH.SOHBET_ORNEK);
Object.assign(ALAN, D.DIYETISYEN_ALAN);
Object.assign(ORNEK, D.DIYETISYEN_ORNEK);
const DEVAM_CIP = 'Görüşmeye devam edelim mi?';
const DOKUNUSSUZ = new Set(['kriz', 'yemeSinyali', 'saglik', 'hamile', 'hakaret', 'temizle', ...SG.SAGLIK_NIYETLERI]);
// Tek kanca (cevapla): 1) görüşme bağlamı: görüşme niyeti kendi durumunu verir; başka bir niyet görüşmeyi beklemeye alır ve
// üç cevap boyunca "Görüşmeye devam edelim mi?" çipi sunar (kriz ve yeme sinyalinde çip yok). 2) kişisel dokunuş: tanışma
// cevaplarından bir cümle (bir oturumda her biri bir kez; görüşme ve güvenlik niyetlerinde yok).
function diyetisyenKanca(sonuc, a, s, baglam, simdi) {
  if (D.gorusmeNiyetiMi(sonuc.niyet)) return { ...sonuc, gorusme: sonuc.gorusme === undefined ? baglam.gorusme ?? null : sonuc.gorusme };
  let r = sonuc;
  const g = baglam.gorusme;
  if (g) {
    const ara = { ...g, ara: true, araSay: (g.ara ? g.araSay || 0 : 0) + 1 };
    const guvenlik = DOKUNUSSUZ.has(sonuc.niyet);
    const ciplar = !guvenlik && ara.araSay <= 3 ? [DEVAM_CIP, ...(sonuc.ciplar?.length ? sonuc.ciplar : kisiselOneriler(s, gunDurumu(s, anahtar(simdi), simdi)))] : sonuc.ciplar;
    r = { ...r, gorusme: ara, ciplar };
  }
  if (a.motor !== 'mebra' || DOKUNUSSUZ.has(sonuc.niyet) || !s.mebra?.tanisma) return r;
  const x = D.kisiselDokunus(sonuc.niyet, s.mebra.tanisma, { saat: simdi.getHours(), dokunulan: baglam.dokunus || [] });
  if (!x) return r;
  return { ...r, metin: `${r.metin} ${x.cumle}`, dokunus: [...(baglam.dokunus || []), x.anahtar].slice(-20), adimlar: [...(r.adimlar || []), 'Tanışmada söylediklerini hatırladım'] };
}

// ==== 119/mebran-plan ====
// Plan koçu (js/mebraPlan.js, docs/tasarim/MEBRA.md §17): plan niyetleri, rutin kurma görüşmesi ve yoğun mod teklifi.
Object.assign(CEVAP, P.PLAN_CEVAPLARI);
Object.assign(ALAN, P.PLAN_ALAN);
Object.assign(ORNEK, P.PLAN_ORNEK);
for (const x of P.RUTIN_NIYETLERI) DOKUNUSSUZ.add(x); // rutin sorularına tanışma dokunuşu eklenmez
ORNEKLER.push('Rutinimde sıradaki ne?', 'Ara öğün seçeneklerim', 'Planımı oluştur', 'Takviye saatlerim', 'Plan dışı yedim', 'Yeme pencerem açıldı mı?');
const RUTIN_CIP = 'Rutine devam edelim';
// Tek kanca (cevapla): 1) rutin görüşmesi bağlamı: rutin niyeti kendi durumunu verir; başka bir niyet görüşmeyi beklemeye
// alır ve üç cevap boyunca "Rutine devam edelim" çipi sunar (kriz ve yeme sinyalinde çip yok). 2) plan konusu (bir tur):
// cevabın planBag'i; hızlı kilo isteğine sınır anlatıldıysa (taban, hizliIstek) konu 'hizli' (ısrar yoğun mod teklifine gider).
function planKanca(sonuc, s, baglam, metin) {
  let r = sonuc;
  if (P.rutinNiyetiMi(sonuc.niyet)) r = { ...r, rutin: sonuc.rutin === undefined ? baglam.rutin ?? null : sonuc.rutin };
  else if (baglam.rutin) {
    const g = baglam.rutin;
    const ara = { ...g, ara: true, araSay: (g.ara ? g.araSay || 0 : 0) + 1 };
    const cipli = !DOKUNUSSUZ.has(sonuc.niyet) && !g.durdu && ara.araSay <= 3;
    r = { ...r, rutin: ara, ciplar: cipli ? [RUTIN_CIP, ...(r.ciplar || [])] : r.ciplar };
  }
  const hizli = ['taban', 'hizliIstek'].includes(sonuc.niyet) && (sonuc.niyet === 'hizliIstek' || P.HIZLI_SOZ.test(B.sadelestir(metin)));
  return { ...r, planBag: hizli ? { konu: 'hizli' } : sonuc.planBag || null };
}
// Kriz ve yeme sinyali anı: s.mebra.sinyaller = [{ tur: 'yemeSinyali' | 'kriz', t: ms }] (en çok son 50). Kayıt nesnesi
// değildir (kriz cevabı kayıt taşımaz); arayüz konuşmayı kaydederken uygular (mebraEkran). Mesaj metni saklanmaz.
export const SINYAL_SINIR = 50;
export function sinyalUygula(s, x) {
  if (!x || !['kriz', 'yemeSinyali'].includes(x.tur) || !Number.isFinite(x.t)) return false;
  s.mebra = { ...(s.mebra || {}), sinyaller: [...(s.mebra?.sinyaller || []), { tur: x.tur, t: x.t }].slice(-SINYAL_SINIR) };
  return true;
}
// ==== /119/mebran-plan ====
