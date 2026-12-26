// Mebran'ın kendisi: kim olduğu, kimin geliştirdiği, neyle çalıştığı, "haftanı bilirim" sözünün devamı ve motivasyon konuşması
// (kullanıcı isteği, 24 Aralık). Kurallar:
//  - Yapay zekâ olduğunu soran olursa açıkça söyler; insan olduğunu hiç söylemez. Güncel bilgiye erişimi olmadığını saklamaz.
//  - Geliştiren hakkında adı ve Kiloa'yı geliştirdiği dışında bir şey söylemez.
//  - Hafta ve motivasyon sözlerindeki her sayı kayıttan gelir; kaydı olmayana uydurma övgü yok, ayrı söz var.
//  - Kilo, yemek ya da beden üzerinden suçlama yok; aç kalmaya, aşırı spora çağrı yok. Şaka ayarı kapalıysa sade konuşur.
import { ASISTAN_ADI, TASARIMCI } from './asistanAd.js';
import { gunHedefi, gunToplam, ogrenmeHaftasi, plan, kayitGunu, kayitModu, kiloVermeEngeli, seriDurumu, adimHedefi, suHedefi } from './calc.js';
import { sakaVar } from './mebraEspri.js';
import { saatYaz } from './mebraSaat.js';
import { gulmeMi } from './mebraHediye.js';
import { TUR_SON_RE, turSonu, turHalim, TUR_HAL_RE } from './mebraTurkiye.js';
import { gunEkle, gunFarki } from './store.js';
import { sayi, ondalikSabit } from './ui.js';

const C = (metin, niyet, ek = {}) => ({ metin, niyet, kartlar: [], ciplar: [], eylemler: [], adimlar: [], tepki: null, ...ek });
const GUN = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'];

// ---------- Kimlik ----------
const KIM = {
  kimsin: [
    `Ben ${ASISTAN_ADI}, Kiloa'nın içindeki yol arkadaşın. Öğünün, adımın, uykun, hepsinde yanındayım. Beni ${TASARIMCI} geliştirdi. Dünya haberlerini bilmem ama öğretilenlerle güzel sohbet ederim 😄`,
    `${ASISTAN_ADI} derler bana. Kiloa için geliştirilmiş, telefonunun içinde yaşayan bir asistanım. ${TASARIMCI} beni sana eşlik edeyim diye yaptı. Yemek, uyku, hareket ya da uygulamanın bir köşesi, sen sor ben anlatayım.`,
    `Ben ${ASISTAN_ADI}. Yarı diyet arkadaşı, yarı uygulama rehberi, tamamı yapay zekâ 😄 Kiloa'yı geliştiren ${TASARIMCI} beni de bu iş için yetiştirdi. İnternete bakmam, bildiğimi öğrendiklerimden söylerim.`,
    `Kiloa'nın sağ alt köşesindeki o yuvarlak yüz var ya, işte o benim 😄 Adım ${ASISTAN_ADI}. ${TASARIMCI} geliştirdi beni. Kayıtlarını okur, sorularını cevaplar, canın sıkılınca da laflarım.`,
  ],
  kimYapti: [
    `Beni ${TASARIMCI} geliştirdi. Kiloa'yı da beni de o büyüttü; ben biraz fazla konuşkan çıktım, orası benden 😅`,
    `${TASARIMCI}. Kiloa'yı geliştiren kişi, yani bir bakıma ustam. Soruları bana o öğretti, espriler için de ona kızabilirsin 😄`,
    `Mimarım ${TASARIMCI}. Önce Kiloa'yı yaptı, sonra içine konuşacak biri lazım deyip beni geliştirdi. İyi ki de yapmış, yoksa seninle nasıl tanışacaktık?`,
    `Bu soruyu severim. Beni ${TASARIMCI} geliştirdi; Kiloa'nın içindeki asistan olayım, işini kolaylaştırayım diye.`,
  ],
  model: [
    `Kiloa için özel yetiştirilmiş küçük bir yapay zekâyım. Telefonunun içinde, internetsiz çalışırım. Dünün haberini bilmem ama senin haftanı bilirim 😄`,
    `Arkamdan ünlü bir marka çıkmasını bekliyorsan üzgünüm, ev yapımıyım 😄 Beni ${TASARIMCI} Kiloa için eğitti: beslenme, hareket, uyku ve uygulamanın kendisi. Güncel bilgiye erişimim yok, öğretilenlerle konuşurum.`,
    `Türkçe sorularla eğitilmiş, telefonuna sığacak kadar küçük bir modelim. Cevaplarım öğretilmiş bilgilerden ve senin kayıtlarından gelir; internete çıkmam, bana yazdıklarını da kimseye göndermem.`,
    `Adı sanı duyulmuş bir model değilim, Kiloa'nın kendi ${ASISTAN_ADI}'ıyım. İşim dünyayı bilmek değil, seni ve bu uygulamayı iyi bilmek 😊`,
  ],
  insan: [
    `Yapay zekâyım, insan değilim. Çayımı da bu yüzden hep sen içiyorsun 😄 Kiloa için geliştirildim; öğretilenlerle cevap verir, sohbet ederim.`,
    `İnsan değilim, telefonunun içinde çalışan bir yapay zekâyım. Yorulmam, acıkmam, gece üçte buzdolabına da gitmem. Ama derdini dinlerim.`,
    `Açık konuşayım: ben bir yapay zekâyım. Kalbim yok ama seninle ilgilenmek için yapıldım. Beni ${TASARIMCI} Kiloa'nın içine yerleştirdi.`,
  ],
  gelistiren: [
    `${TASARIMCI}, Kiloa'yı ve beni geliştiren kişi. Hakkında bildiğim bu kadar; gerisini bana anlatmadı, ben de uydurmam 😄`,
    `Kiloa'nın geliştiricisi. Bu ekranları da, benim bu çenemi de ${TASARIMCI} yaptı 😅 Daha fazlasını bilmiyorum.`,
  ],
  tanisma: [
    `Aa, ${TASARIMCI} mı? Beni geliştiren kişinin adı da bu! Gerçekten sensen hoş geldin usta, bak beni nasıl büyüttün 😄 Söyle, bugün neye bakıyoruz?`,
    `${TASARIMCI} mı dedin? Kiloa'yı yapan kişinin adı! Sensen önünde saygıyla zıplarım, değilsen de adaşına selam olsun 😄 Ne lazım?`,
  ],
  guncel: [
    `Güncel haberlere, hava durumuna, maçlara erişimim yok; internete çıkmıyorum. Ben öğretilmiş bilgilerle ve senin kayıtlarınla konuşurum. Orada iddialıyım 😄`,
    `Orası beni aşar, çünkü internete bağlanmıyorum. Dünyada ne olduğunu bilmem ama dün ne yediğini, ne kadar yürüdüğünü sor, hemen söyleyeyim.`,
  ],
};
const AD = TASARIMCI.toLowerCase().split(' ')[0]; const SOY = TASARIMCI.toLowerCase().split(' ').at(-1);
const KIM_RE = [
  ['tanisma', new RegExp(`^(merhaba |selam |ben |benim adim |adim |ben senin (gelistiricin|yapimcin) )*(ben|benim adim|adim) ${AD}( ${SOY})?$|^ben (seni|kiloayi) (yapan|gelistiren|yaratan)|^seni ben (yaptim|gelistirdim|yazdim|yarattim)`)],
  ['gelistiren', new RegExp(`(^| )${AD}( ${SOY})?[a-z]* (kim|kimdir|kim ki|kim ya|kimmis|nerede|kac yasinda|hakkinda|taniyor musun|taniyo musun|taniyomusun|biliyor musun|biliyo musun)|(taniyor|taniyo|biliyor) ?mu(sun)? ${AD}|(gelistirici|yapimci|yaratici|tasarimci)(n|nin|ni)? .*(kim|taniyo|hakkinda|anlat)`)],
  ['kimYapti', /(^| )(kim|kimler|kimin) .{0,16}(yapti|yapmis|gelistir[a-z]*|yarat[a-z]*|tasarla[a-z]*|yazdi|kodla[a-z]*|egitti|urunu|eseri)|(seni|sizi|kiloayi|uygulamayi|bunu|mebrani) (kim|kimler) |(sahibin|yaraticin|yapimcin|gelistiricin|ustan|mimarin|baban|annen)( kim| var mi)?$|kim tarafindan/],
  ['model', /(^| )(model(in|iniz)?|surumun|motorun|altyapin|beynin)( ne| nedir| hangi| kim| neymis| hangisi| adi ne)( |$)|hangi (model|yapay zeka|zeka|dil modeli|ai)|(sen|senin) .*model|(chat ?gpt|gpt|claude|gemini|siri|copilot|alexa|deepseek|llama)[a-z]* (mi|misin|musun|mu|kullan|tabanli|ile)|(neyle|nasil|ne ile) (calisiyorsun|calisiyon|calisiyosun|egitildin|ogrendin)|nasil (egitildin|egitiyolar|bir yapay zekasin)/],
  ['insan', /(^| )(insan|robot|bot|gercek|makine|yapay zeka|canli|program) ?(misin|musun|mi|mu|biri misin|insan misin|sin)( sen| yoksa.*)?$|^(sen )?(insan|gercek|robot|bot) .{0,14}(misin|musun|yoksa)|karsimda (kim|insan)|yapay zeka ?mi(sin)?/],
  ['kimsin', /^(sen |sende |pardon |peki |e |ya |iyi de |merhaba |selam |siz )*(kimsin|kimsiniz|nesin|neysin|kim sin|ne sin|necisin|ne ayaksin|kim oluyorsun|kimsin ya|kim)( sen| ya| ki| peki| acaba| mebran| boyle)*$|(kendini|kendinden) (tanit|bahset|anlat)[a-z]*|(adin|ismin) (ne|neydi|nedir)( |$)|(^| )sen (kimsin|nesin|necisin|tam olarak nesin)|^(sen )?ne tur (bir )?(seysin|asistansin)|mebran (kim|kimdir|nedir|ne demek|necisin)$|kiminle konusuyorum/],
  ['guncel', /(guncel|son dakika|bugunku) (haber|bilgi|olay)[a-z]*|haberler(de|i)? (ne|neler|oku|soyle|var)|internete? (bak|gir|bagla|eris|cik|ara)[a-z]*( mi(sin)?| misin| musun)?$|internete? (bagli|cikiyo|giriyo|baglani)[a-z]* ?(misin|musun|mi|mu)|(dolar|euro|altin) (kac|ne kadar)|mac (kac kac|sonucu|ne oldu)|(cumhurbaskani|basbakan) kim|bilgilerin (guncel|yeni) mi|ne kadar guncel/],
];
const KIM_CIP = { kimsin: ['Seni kim yaptı?', 'Modelin ne?', 'Haftam nasıl geçti?'], kimYapti: ['Sen kimsin?', 'Modelin ne?', 'Beni motive et'], model: ['Neymiş haftam?', 'İnternet olmadan nasıl çalışıyorsun?', 'Seni kim yaptı?'], insan: ['Seni kim yaptı?', 'Modelin ne?', 'Beni motive et'], gelistiren: ['Sen kimsin?', 'Neler yapabilirsin?'], tanisma: ['Haftam nasıl geçti?', 'Neler yapabilirsin?', 'Beni motive et'], guncel: ['Bugün ne yedim?', 'Bugün kaç adım attım?', 'Neler yapabilirsin?'] };
const sade = (m) => m.replace(/\s?[\u{1F300}-\u{1FAFF}]/gu, '');

// ---------- Hafta ----------
export function haftaBilgi(s, bugun) {
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(bugun, i - 6)); const dolu = gunler.filter((t) => kayitGunu(t, s));
  const ilk = Object.keys(s.gunler || {}).filter((t) => kayitGunu(t, s)).sort()[0] || null; const yas = ilk ? gunFarki(ilk, bugun) + 1 : 0;
  const ad = gunler.map((t) => [t, s.gunler?.[t]?.adim || 0]).filter(([, x]) => x > 0); const enAdim = ad.reduce((a, x) => (x[1] > (a?.[1] || 0) ? x : a), null);
  const uy = (s.saglikVeri?.uyku || []).filter((x) => x.saat > 0 && x.saat < 18 && x.t >= gunler[0] && x.t <= bugun);
  let suGun = 0; try { suGun = gunler.filter((t) => { const h = suHedefi(s.profil, s.gunler?.[t]); const hm = typeof h === 'number' ? h : h?.hedef || h?.ml || 0; return hm > 0 && (s.gunler?.[t]?.su || 0) >= hm; }).length; } catch { suGun = 0; }
  const spor = gunler.reduce((a, t) => a + (s.gunler?.[t]?.hareket || []).reduce((b, h) => b + (h.dk || 0), 0), 0);
  return { kayit: dolu.length, pencere: Math.min(7, yas || 7), yas, ortAdim: ad.length >= 2 ? Math.round(ad.reduce((a, x) => a + x[1], 0) / ad.length) : 0, enAdim, uykuOrt: uy.length >= 3 ? uy.reduce((a, x) => a + x.saat, 0) / uy.length : 0, suGun, spor };
}
const gunAdi = (t) => GUN[new Date(`${t}T12:00:00`).getDay()];
const HAFTA_YOK = ['Yakaladın beni 😅 Haftanı bilmem için önce senin Kiloa’ya uğraman lazım. Bugün bir öğün yaz, haftaya dedikodunu yaparız.', 'Haftan şu an benim için bembeyaz bir sayfa 😄 Uygulamayı düzenli kullanmaya bir başla, bak sonra nasıl anlatıyorum. İlk cümle senden: bugün ne yedin?', 'Boş sayfadan masal okuyamam ki 😅 Önce birkaç gün yaz, sonra gel “neymiş haftam” de, uzun uzun anlatayım.'];
const HAFTA_AZ = ['{k} günlük veriyle haftalık özet mi bekliyorsun, şakacı seni 😅 {b} gün daha yaz, sana öyle bir özet çıkarayım ki kendin bile şaşır.', 'Elimde {k} gün var, sen benden hafta istiyorsun; şakacısın vesselam 😄 {b} gün daha yaz, dört başı mamur anlatayım.', '{k} günden hafta çıkmaz, şakacı seni 😂 En fazla fragman olur 🍿 Kalan {b} günü de yaz, filmi birlikte izleyelim.', 'Haftanın {k} gününü biliyorum, {b} günü gizli dosya 🕵️ Şakacı seni, önce o dosyaları bana bir ver!'];
const HAFTA_YENI = ['Daha {k} günlük arkadaşız ve hiç aksatmamışsın 👏 Film yeni başlıyor, haftanı birkaç gün sonra anlatırım.', '{k} gündür yazıyorsun, ilk izlenimim çok iyi 😄 Birkaç gün daha ver, haftanı baştan sona anlatayım.'];
const HAFTA_VAR = ['Hazırsan anlatıyorum, çünkü ben her şeyi not ettim 😄', 'Otur, çayını al, haftanın özeti geliyor ☕', 'Bak şimdi, dersime çalıştım 😎'];
export function haftaSozu(s, bugun, X, saka = true) {
  const h = haftaBilgi(s, bugun); const y = (m) => (saka ? m : sade(m)); const doldur = (m, b) => m.replace('{k}', h.kayit).replace('{b}', b);
  if (!h.kayit) return C(y(X.sec('haftaYok', HAFTA_YOK)), 'haftaSoz', { ciplar: ['Öğün nasıl yazılır?', 'Beni motive et', 'Neler yapabilirsin?'], adimlar: ['Haftana baktım'] });
  if (h.yas < 7 && h.kayit >= h.yas - 1 && h.kayit < 5) return C(y(doldur(X.sec('haftaYeni', HAFTA_YENI), 0)), 'haftaSoz', { ciplar: ['Bugün ne yedim?', 'Bugün ne yapayım?'], adimlar: ['Haftana baktım'] });
  if (h.kayit < 5) return C(y(doldur(X.sec('haftaAz', HAFTA_AZ), h.pencere - h.kayit)), 'haftaSoz', { ciplar: ['Öğün nasıl yazılır?', 'Bugün ne yedim?', 'Beni motive et'], adimlar: ['Haftana baktım'] });
  // Düzenli yazan: espriyle açılır, ardından haftanın kendi özeti ve kartı gelir (js/mebra.js ozet)
  const ek = h.enAdim && h.enAdim[1] >= 5000 ? ` En hareketli günün ${gunAdi(h.enAdim[0])}: ${sayi(h.enAdim[1])} adım.` : '';
  return { devret: 'Haftam nasıl geçti?', on: `${y(X.sec('haftaVar', HAFTA_VAR))} `, son: `${ek}${h.uykuOrt ? ` Geceleri ortalama ${saatYaz(Math.round(h.uykuOrt * 12) / 12)} uyudun.` : ''}`, ben: 'hafta2' };
}

// ---------- Motivasyon ----------
// Kişinin kendi kaydından övülecek şeyler; hepsi olumlu ve doğru. Yoksa boş liste
export function ovgu(s, bugun) {
  const l = []; const h = haftaBilgi(s, bugun); let g = 0; try { g = seriDurumu(bugun, s).gun; } catch { g = 0; }
  if (g >= 3) l.push(`${g} gündür kayıt tutuyorsun. Bunu heves değil sen yaptın.`);
  else if (h.kayit >= 3) l.push(`Son 7 günün ${h.kayit} gününü yazmışsın, sandığından daha düzenlisin.`);
  if (h.enAdim && h.enAdim[1] >= 6000) l.push(`Daha ${h.enAdim[0] === bugun ? 'bugün' : gunAdi(h.enAdim[0])} ${sayi(h.enAdim[1])} adım attın; o ayaklar hâlâ sende.`);
  if (h.suGun >= 2) l.push(`Bu hafta ${h.suGun} gün su hedefini tutturdun.`);
  if (h.spor >= 20) l.push(`Son 7 günde ${sayi(h.spor)} dakika hareket etmişsin, bunlar çöpe gitmiyor.`);
  if (h.uykuOrt >= 7) l.push(`Geceleri ortalama ${saatYaz(Math.round(h.uykuOrt * 12) / 12)} uyuyorsun, bu işin yarısı zaten uyku.`);
  if (!kayitModu(s.profil) && !kiloVermeEngeli(s.profil)) { const t = [...(s.tarti || [])].sort((a, b) => (a.t < b.t ? -1 : 1)); const bas = t[0]?.kg ?? t[0]?.k; const son = t.at(-1)?.kg ?? t.at(-1)?.k; if (t.length >= 4 && bas - son >= 1) l.push(`Başladığından beri ${ondalikSabit(bas - son)} kg yol aldın. Bunu kimse sana hediye etmedi.`); }
  return l;
}
const GAZ = { // istek: "motive et", "gaz ver"
  giris: ['Gel bakalım şöyle 💪', 'Emrin olur, gaz pedalı bende 🔥', 'Kaptan konuşuyor, kemerleri bağla 😄', 'Tamam, koç şapkamı taktım 🧢', 'Bir dakika, müziği açıyorum… Hazırsan başlıyoruz 🎶'],
  son: ['Mükemmel gün bekleyen çok bekler; biz bugün elimizdeki günle oynuyoruz.', 'Büyük değişim dediğin, küçük şeylerin inat etmesidir.', 'Bugün yüzde yüz olmana gerek yok, yüzde yirmi de sayılır.', 'Dünü değiştiremeyiz, yarın da henüz gelmedi. Elimizde güzel bir bugün var.', 'Kimseyle yarışmıyorsun. Dünkü sen bile sana tezahürat yapıyor.'],
};
const ISTEKSIZ = { // "canım istemiyor", "üşeniyorum"
  giris: ['Olur öyle günler, sende bir bozukluk yok.', 'Anlıyorum, bazen koltuk çok ikna edici konuşuyor 😄', 'Canın istemeden de olur, inan. İstek çoğu zaman başladıktan sonra gelir.', 'Hevesin çay molasına çıkmış olabilir 😅 Döner o.'],
  son: ['Büyük hedefi bırak, gerisini sonra konuşuruz.', 'Yapınca “iyi ki” dersin, yapmazsan da yarın yine buradayım.', 'Az yapmak, hiç yapmamaktan hep iyidir.'],
};
const ZOR = { // "yapamıyorum", "başaramayacağım"
  giris: ['Dur bir nefes al. Zorlanman, yapamadığın anlamına gelmez.', 'Bunu söyleyen çok kişi oldu, çoğu da yola devam etti.', 'Bazı günler ağır gelir, haklısın. Ama bir gün bütün yolu anlatmaz.'],
  son: ['Kendine, sevdiğin bir arkadaşına davrandığın gibi davran. Ben buradayım.', 'Hepsini birden taşımak zorunda değilsin, bugünlük bir küçük parça yeter.'],
};
const ADIM = (s, bugun, saat) => {
  const g = s.gunler?.[bugun] || {}; const l = []; const gebe = kayitModu(s.profil);
  if (saat >= 22 || saat < 5) return ['Bugünlük tek işin var: telefonu bırakıp güzelce uyumak.', 'Bu saatte en iyi hamle uyku. Yarın sabah bir bardak suyla başlarız.'];
  if (!kayitGunu(bugun, s)) l.push('Şimdi tek bir şey yap: bugün yediğin bir öğünü yaz. Otuz saniye sürmez.');
  if ((g.su || 0) < 1000) l.push('Şimdi kalk, bir bardak su iç. İlk adım bu kadar.');
  l.push(gebe ? 'Hekimin uygun gördüyse beş on dakikalık sakin bir yürüyüş iyi gelir.' : 'On dakika yürüyelim, sadece on. Beğenmezsen dönersin.');
  l.push('Sevdiğin bir şarkıyı aç, o bitene kadar ayakta kal. Bugünün hareketi o olsun.');
  return l;
};
const GAZ_RE = /(^| )(motive|motivasyon (ver|konusmasi|cumlesi|sozu|lazim|konus)|motivasyona ihtiyac|gaz ver|gaza getir|gazla|cesaretlendir|yureklendir|moral ver|guc ver|destek ol|ilham ver|coştur|costur|heveslendir|hirslandir|sirtimi sivazla|enerji ver|guzel bir (soz|sey) (soyle|de))/;
const ISTEKSIZ_RE = /(^| )(canim|icimden|hic) .{0,14}(istemiyo[a-z]*|gelmiyo[a-z]*|yapasim yok)( |$)|(^| )(useniyo[a-z]*|usendim|usengec[a-z]*|erindim|erini[a-z]*|motivasyonum (yok|dustu|bitti|sifir|kalmadi|gitti)|hevesim (yok|kacti|kalmadi|bitti|gitti)|istegim (yok|kalmadi)|halim yok|modum (yok|dusuk)|havamda degilim)( |$)/;
const ZOR_RE = /(^| )(yapamiyo[a-z]*|yapamicam|yapamayacagim|basaramiyo[a-z]*|basaramayacagim|basaramicam|beceremiyo[a-z]*|olmayacak bu is|olmuyo bu is|devam edemiyo[a-z]*|zorlaniyorum|cok zor geliyo[a-z]*|pes ettim|pes edicem|pes ediyorum)( |$)/;
const DISARI = /(nefret|olmek|yasamak|degersiz|umut|depres|kendime zarar|aglad|agliyo|kus(tum|uyorum|mak)|yemek yemek|yemegi|yemek|su |icmek|agri|hasta|ilac|uyku|uyumak|sinav|calisma|ders )/;
export function motivasyon(tur, s, bugun, saat, X, saka) {
  const K = tur === 'gaz' ? GAZ : tur === 'isteksiz' ? ISTEKSIZ : ZOR; const o = ovgu(s, bugun); const y = (m) => (saka ? m : sade(m));
  const parca = [y(X.sec(`mv-${tur}`, K.giris))];
  parca.push(o.length ? X.sec('mv-ovgu', o) : X.sec('mv-ilk', ['İlk günler böyledir; henüz elimde övecek bir kayıt yok ama ilkini bugün birlikte yazabiliriz.', 'Yolun başındasın, bu da en kolay günlerden biri: ne yapsan ilk olacak.']));
  parca.push(X.sec('mv-adim', ADIM(s, bugun, saat))); parca.push(X.sec(`mv-son-${tur}`, K.son));
  return C(parca.join(' '), 'motivasyon', { ben: 'motive', tepki: tur === 'gaz' ? 'kutlama' : 'yumusak', w: o.length && haftaBilgi(s, bugun).kayit >= 3 ? { tip: 'hafta', ne: 'adim' } : null, ciplar: ['Bir tane daha', 'Bugün ne yapayım?', tur === 'gaz' ? 'Haftam nasıl geçti?' : 'Yürüyüşe nasıl başlarım?'], adimlar: ['Kayıtlarına baktım', 'Övülecek şeyi buldum'] });
}

// ---------- Gündelik sohbet: sıcak, kısa, karşılık veren ----------
// Üzgün ya da sağlık derdi yazmış kişide (b.hassas) ve şaka kapalıyken çalışmaz; eski sakin sözler kalır.
const LAF = [
  ['kanka', /(^| )(kanka|kankam|kankacim|kanks|kanki)( |$)/, ['Kankam! Pil tam, keyif yerinde 😄 Sende durumlar nasıl?', 'Söyle kankam, emrindeyim. Ne lazım?', 'Ooo kanka gelmiş, ortam şenlendi 😄 Anlat, ne var ne yok?', 'Buradayım kanka, bir yere gittiğim yok. Bugün ne yapıyoruz?'], ['Haftam nasıl geçti?', 'Bugün ne yapayım?', 'Şaka yap'], 'hal'],
  ['nasilsin', /^(sen |peki |eee? |selam |merhaba |mebran )*(nasilsin|nasilsiniz|naber|nabersin|ne haber|n ?aber|nbr|nasil gidiyo[a-z]*|iyi misin|keyifler nasil|keyfin nasil)( sen| bugun| mebran| bakalim| ya| dostum| kanka)*$/, ['Pil yüzde yüz, keyif yüzde yüz on 😄 Sen nasılsın, bugün nasıl gidiyor?', 'İyiyim, köşemde seni bekliyordum. Senden ne haber?', 'Bomba gibiyim; ne kahvaltı derdim var ne pazartesi sendromu 😄 Sen nasılsın?', 'Sen yazınca daha iyi oldum 😊 Anlat bakalım, günün nasıl?'], ['İyiyim', 'Biraz yorgunum', 'Haftam nasıl geçti?'], 'hal'],
  ['neYapiyorsun', /^(sen |su an |simdi |eee? |mebran )*(napiyosun|napiyorsun|ne yapiyorsun|ne yapiyosun|naptin|ne yaptin|ne is|ne isle mesgulsun)( sen| bugun| mebran| bakalim| su an)*$/, ['Kayıtlarını tozunu alıyordum, sen geldin 😄 Sen ne yapıyorsun?', 'Ekranın köşesinde zıplıyordum, yakalandım 😅 Senin gün nasıl geçiyor?', 'Yeni bir espri çalışıyordum ama henüz hazır değil 😄 Sen anlat, ne var ne yok?'], ['Bugün ne yapayım?', 'Şaka yap', 'Haftam nasıl geçti?'], 'hal'],
  ['iyiyim', /^(ben |ben de |bende |cok |valla |gayet |e |sukur )*(iyiyim|iyi|iyidir|super|superim|harikayim|bomba gibiyim|fena degil|idare eder|cok iyi|sukur|iyi valla|sag ol iyiyim|iyiyim sen)( sen| ya| cok sukur| sukur| valla| tesekkurler| sagol| sag ol)*( nasilsin)?$/, ['Oh, mis. O enerjiyi harcamadan on dakikalık bir yürüyüşe çevirelim mi? 😄', 'Duyduğuma sevindim 😊 Bugün senin için ne yapayım?', 'Güzel haber! Bu modu bir bardak suyla kutlayalım 💧'], ['Bugün ne yapayım?', 'Haftam nasıl geçti?', 'Akşama ne yesem?']],
  ['sikildim', /^(cok |of+ |ya |valla |ben )*(sikildim|sikiliyorum|sikiliyom|canim (cok )?sikil(iyo|di)[a-z]*|canim cok sikkin degil sikildim|yapacak bi ?sey yok)( ya| ben| cok| of+)*$/, ['Sıkıldıysan iki seçeneğim var: ya bir bilmece sorarım ya da seni kapının dışına kadar yürütürüm 😄 Hangisi?', 'Can sıkıntısı buzdolabının en iyi arkadaşıdır, tanıştırmayalım 😅 Bir oyun oynayalım mı?', 'O zaman eğlendirme görevi bende. Bilmece mi, şaka mı, yoksa Türkiye turunda neredesin ona mı bakalım?'], ['Bilmece sor', 'Şaka yap', 'Türkiye turu nerede?']],
  ['sevgi', /^(ben |mebran |cok )*(seni (cok )?(seviyorum|seviyom|sevdim|ozledim)|sevdim seni|canimsin|bitanesin|kralsin|adamsin|tatlisin|cok tatlisin|benimle evlen(ir misin)?|askim|evlen benimle)( ya| mebran| sen| cok)*$/, ['Yanaklarım zaten turuncuydu, şimdi iyice kızardı 😊', 'Ben de seninle uğraşmayı seviyorum, hele su içtiğin günlerde 😄', 'Kalbim yok ama olsaydı şu an adım sayardı 😄', 'Bunu bir yere yazdım. Moralin düştüğünde sana geri okuyacağım 😊'], ['Beni motive et', 'Haftam nasıl geçti?', 'Şaka yap']],
  ['iltifat', /^(cok |vay |vay be |helal |valla |mebran |sen |bu )*(iyisin|akillisin|zekisin|super(sin)?|harikasin|efsanesin|komiksin|cok komik|guldum|guldurdun|helal olsun( sana)?|aferin( sana)?|bravo|eline saglik|iyi cevap|guzel cevap|begendim)( ya| mebran| sana| valla| be)*$/, ['Eyvallah 😄 Ustam duysa göğsü kabarır.', 'Şımartma beni, sonra her cevabın sonuna espri koyarım 😅', 'Teşekkür ederim! Alkışı ikiye bölelim, işi yapan sensin 👏', 'Bunu duymak iyi geldi 😊 Hız kesmeden devam?'], ['Haftam nasıl geçti?', 'Bugün ne yapayım?', 'Bana bir şey öğret']],
  ['tesekkur', /^(cok |peki |tamam |ok |canim |super |harika )*(tesekkur(ler| ederim| ettim)?|tsk(ler|r)?|tesekkurler|sag ?ol(asin|un)?|eyvallah|eyw|saol|var ol|allah razi olsun)( mebran| canim| cok| ya| kanka| dostum)*$/, ['Ne demek, her zaman 😊', 'Rica ederim. Ücreti bir bardak su, hemen şimdi 😄', 'Lafı olmaz! Ben buradayım, bir yere gittiğim yok zaten 😄', 'Afiyet olsun diyecektim, ağız alışkanlığı 😅 Rica ederim.'], ['Bugün ne yapayım?', 'Suyum ne durumda?', 'Haftam nasıl geçti?']],
  ['kustum', /^(sana |ben |seninle )*(kustum|darildim|konusmuyorum|kirildim|gicik oldum)( sana| artik| ya)*$/, ['Eyvah! Barışma teklifim hazır: bir şaka, bir bilmece ya da tam sessizlik. Hangisini istersin? 😅', 'Haklıysan özür dilerim. Neyi yanlış anladım, bir söyle, düzelteyim.'], ['Şaka yap', 'Bilmece sor', 'Yanlış anladın']],
];
const GULDU = ['😂 Sen gülünce ben de gülüyorum, bulaşıcı bu.', 'Güldürdüysem ne mutlu 😄 Devam mı?', '😄 O kahkahayı duydum. Karın kası da çalıştı, spor sayarız.', '😂 Tamam tamam, ciddileşelim. Nerede kalmıştık?'];
// Üzgün olana şaka yok; önce ne olduğunu sorar
const KOTU = ['Bunu yazman iyi oldu, buradayım. Moralin mi bozuk, yoksa bedenin mi rahatsız? Göğüs ağrısı, nefes darlığı ya da bayılma gibi bir şey varsa beklemeden 112’yi ara.', 'Üzüldüm. Biraz anlatmak ister misin: canını sıkan bir şey mi oldu, yoksa bir yerin mi ağrıyor? Ağrı şiddetliyse ya da nefesin daralıyorsa beklemeden 112’yi ara.'];
const YAS = [/(kac yasindasin|yasin kac|ne zaman dogdun|dogum gunun)/, ['Kiloa’yla yaşıtım sayılır. Kilom sıfır, boyum bir parmak ucu 😄', 'Telefon yaşıyla gencim, şaka yaşıyla biraz emekliyim 😅']];
// ---------- Karar ----------
// X: { b: bağlam, sec: tekrar etmeyen seçici, bugun, saat }
export function benCevabi(n, s, X) {
  const kel = n.split(' ').length; const b = X.b || {}; const saka = sakaVar(s, b, '') ; const y = (m) => (saka ? m : sade(m)); const sec = { sec: X.sec };
  if (kel <= 12) for (const [k, re] of KIM_RE) if (re.test(n)) {
    if (k === 'kimYapti' && /(yemek|tarif|corba|menu|plan|salata|kek|borek)/.test(n)) continue; if (k === 'guncel' && /(bilgi kart|agirlig|kilo)/.test(n)) continue; if (k === 'model' && /(telefon|saat|beden|pantolon|elbise|manken)/.test(n)) continue;
    let m = X.sec(`ben-${k}`, KIM[k]); if (k === 'model' && /haftanı bilirim/.test(m) && haftaBilgi(s, X.bugun).kayit < 3) m = m.replace('Dünün haberini bilmem ama senin haftanı bilirim 😄', 'Dünün haberini bilmem; seninkini öğrenmem için de biraz yazman lazım 😄');
    return C(y(m), k === 'insan' ? 'yapayZeka' : k === 'model' ? 'modelin' : k === 'gelistiren' || k === 'tanisma' ? 'kimYapti' : k, { ben: /haftanı|haftani|seninkini/.test(m) ? 'hafta' : k, tepki: 'selam', ciplar: KIM_CIP[k], adimlar: ['Kendimi tanıtıyorum'] });
  }
  if (kel <= 14 && TUR_SON_RE(n, b)) return turSonu(s, X, saka);
  if (kel <= 10 && TUR_HAL_RE.test(n)) { const t = turHalim(s, X.bugun); if (t) return t; }
  if (/^(peki |sen |burada |uygulamada |kiloada |bu uygulamada |bu uygulamayla |seninle |ben )*(neler|ne) (yapabilir(im|iz|sin|siniz)|yapabiliyo[a-z]*)( burada| uygulamada| kiloada| seninle)?$/.test(n) && n !== 'neler yapabilirsin') return { devret: 'neler yapabilirsin', tam: true };
  if (kel <= 8 && /(^| )metehan( |$)/.test(n) && !/(ekle|yaz|hediye|beden|mesaj|ara )/.test(n)) return C(y(X.sec('ben-gelistiren', KIM.gelistiren)), 'kimYapti', { ben: 'gelistiren', ciplar: KIM_CIP.gelistiren });
  if (saka && kel <= 8) {
    if (b.ben === 'hal' && /^(iyiyim|iyi|super|fena degil)/.test(n) && kel <= 4) return C(X.sec('laf-iyiyim', LAF.find((x) => x[0] === 'iyiyim')[2]), 'iyiyim', { ciplar: LAF.find((x) => x[0] === 'iyiyim')[3], tepki: 'mutlu' });
    if (YAS[0].test(n) && !/(annem|babam|ben |esim)/.test(n)) return C(X.sec('laf-yas', YAS[1]), 'kacYasinda', { ciplar: ['Seni kim yaptı?', 'Modelin ne?', 'Şaka yap'], tepki: 'mutlu' });
    if (gulmeMi(n)) return C(X.sec('laf-gulme', GULDU), 'gulme', { ben: b.ben || null, ciplar: ['Şaka yap', 'Bir tane daha', 'Bugün ne yapayım?'], tepki: 'mutlu', surdur: true });
    for (const [k, re, l, cip, ben] of LAF) if (re.test(n) && (k !== 'kanka' || (kel <= 4 && !/(al|beden|hediye|nasil |nerede|kac|ne ye|ekle|yaz)/.test(n.replace(/nasilsin/, ''))))) return C(X.sec(`laf-${k}`, l), k === 'kustum' ? 'ozur' : k === 'kanka' ? 'nasilsin' : k, { ben: ben || null, ciplar: cip, tepki: 'mutlu' });
  }
  if (/^(benim |bu |peki |ee? )*haftam (nasil|nasildi|nasil gecti|nasil geciyor|nasil gidiyor)( sence| mebran)?$/.test(n) || /(neymis|nasilmis|ne biliyo[a-z]*|neler biliyo[a-z]*|anlat|soyle|dokul|ozetle)[a-z ]* ?(benim |bu )?haft(am|ami|amla|amda|ayi)( |$)|haft(am|ami|amda)( |$).{0,16}(neymis|nasilmis|ne (var|biliyo)|anlat|soyle|bakalim|biliyo)|(haftami) (gercekten |cok |iyi )*(biliyo|taniyo)[a-z]* ?(mu|musun)?( |$)/.test(n) && kel <= 9) return haftaSozu(s, X.bugun, sec, saka);
  if (b.ben === 'hafta' && kel <= 5 && /^(e+ |hadi |peki |madem |iyi |oyle mi |o zaman )*(neymis|nasilmis|anlat|anlat bakalim|soyle|soyle bakalim|hadi( bakalim| anlat| soyle)?|oyle mi|ne biliyo[a-z]*|neler biliyo[a-z]*|ispatla|goster|dokul|e|evet)( bakalim| hadi| bana| ya| o zaman)*$/.test(n)) return haftaSozu(s, X.bugun, sec, saka);
  if (b.ben === 'hafta2' && kel <= 4 && /^(anlat|devam|baska|daha|e+$|hadi|soyle)/.test(n)) return { devret: 'neyi eksik yapıyorum', tam: true };
  if (b.ben === 'motive' && kel <= 5 && /^(bir tane daha|bi tane daha|bir daha|bi daha|baska|baska bir sey|devam|devam et|daha|biraz daha|daha fazla|yetmedi|yine|hadi|guzelmis|iyi geldi)( soyle| ver| et| devam)*$/.test(n)) return motivasyon('gaz', s, X.bugun, X.saat, sec, saka);
  if (X.kuskulu) return null; // model tehlike kuşkusu görüyorsa motivasyon sözü güvenlik katmanının önüne geçmez
  if (/^(bugun |ben |nedense |cok )*kendimi (cok |biraz |bugun |gercekten )*(kotu|berbat|igrenc|halsiz|mutsuz) hissed[a-z]*( bugun| ya| mebran)*$/.test(n)) return C(X.sec('ben-kotu', KOTU), 'moral', { ciplar: ['Moralim bozuk', 'Bir yerim ağrıyor', 'Nefes egzersizi'], tepki: 'yumusak' });
  if (GAZ_RE.test(n) && kel <= 10 && !/(nasil motive|ne motive|neden motiv)/.test(n)) return motivasyon('gaz', s, X.bugun, X.saat, sec, saka);
  if (!DISARI.test(n) && kel <= 6) { if (ISTEKSIZ_RE.test(n)) return motivasyon('isteksiz', s, X.bugun, X.saat, sec, saka); if (ZOR_RE.test(n)) return motivasyon('zor', s, X.bugun, X.saat, sec, saka); }
  return null;
}

// ---------- Devam sorusu ----------
// Kısa, konusunu söylemeyen devam cümlesi ("peki neden", "ne yapayım", "nereye yazıyorum") son konunun tam sorusuna çevrilir.
const KONU = [
  ['uyku', /(^| )(uyku[a-z]*|uyu(dum|yor|mus|yam|mak|yunca)[a-z]*|yatis|yattim|kalktim)( |$)/, { neden: 'uyku neden önemli', nedenAz: 'neden iyi uyuyamıyorum', yap: 'daha iyi uyumak için ne yapayım', kac: 'kaç saat uyumalıyım', gecen: 'geçen hafta nasıl uyudum', yaz: 'uyku nasıl eklenir', nerede: 'uykumu nerede görürüm', etki: 'az uyuyunca neden acıkıyorum' }],
  ['adim', /(^| )(adim[a-z]*|yuru[a-z]*)( |$)/, { neden: 'yürümek neden önemli', yap: 'adımımı artırmak için ne yapayım', kac: 'günde kaç adım atmalıyım', gecen: 'bu hafta ortalama kaç adım', yaz: 'adım elle nasıl yazılır', nerede: 'adımlarımı nerede görürüm' }],
  ['su', /(^| )(su|suyu|suyum|suyumu)( |$).*|susa[a-z]*/, { neden: 'su içmek neden önemli', yap: 'su içmeyi nasıl hatırlarım', kac: 'günde ne kadar su içmeliyim', gecen: 'bu hafta ne kadar su içtim', yaz: 'su nasıl eklenir', nerede: 'su kutusu nerede' }],
  ['protein', /(^| )protein[a-z]*( |$)/, { neden: 'protein neden önemli', yap: 'proteinimi nasıl artırırım', kac: 'günde ne kadar protein almalıyım', gecen: 'bu hafta protein ortalamam ne', nerede: 'protein ortalamamı nerede görürüm' }],
  ['tansiyon', /(^| )tansiyon[a-z]*( |$)/, { kac: 'tansiyon kaç olmalı', yaz: 'tansiyon nasıl eklenir', nerede: 'tansiyon nerede yazıyor', gecen: 'son tansiyonum kaçtı' }],
  ['kalori', /(^| )(kalori[a-z]*|kcal)( |$)/, { neden: 'kalori hedefim neden bu kadar', yap: 'kalorimi tutturmak için ne yapayım', kac: 'günde kaç kalori almalıyım', gecen: 'bu hafta ortalama kaç kalori aldım', yaz: 'yemek nasıl eklenir', nerede: 'kalori grafiğim nerede' }],
  ['kilo', /(^| )(kilom|kilomu|kilo|tarti[a-z]*|trend[a-z]*)( |$)/, { neden: 'kilom neden inmiyor', yap: 'kilo vermek için ne yapmalıyım', kac: 'haftada kaç kilo vermeliyim', gecen: 'geçen aya göre kaç kilo verdim', yaz: 'tartı nasıl eklenir', nerede: 'kilo grafiğim nerede' }],
  ['olcu', /(^| )(bel|belim|kalca|gogus|olcu[a-z]*)( |$)/, { neden: 'bel ölçüm neden önemli', yap: 'belimi inceltmek için ne yapayım', kac: 'bel kaç cm olmalı', yaz: 'ölçü nasıl yazılır', nerede: 'ölçülerim nerede' }],
  ['yemek', /(^| )(yedim|yemisim|yediklerim[a-z]*|kahvaltida|ogunlerim[a-z]*|ogunum[a-z]*)( |$)/, { yaz: 'yemek nasıl eklenir', nerede: 'dünün öğünlerini nerede görürüm' }],
];
const ON = '^(peki |ya |e |ee |iyi de |ama |tamam |tamam da |hmm |anladim |anladim da |ok |o zaman |yani |valla |hee |ha )*'; const SN = '( peki| ya| ki| acaba| o zaman| yani| bu| bunu| simdi| sence| ben)*$';
const DEVAM = [
  ['sil', new RegExp(`${ON}(bunu |onu |yanlisi |yanlis yazdim |yanlis yaptim |yanlis ekledim )*(nasil|nereden|nerden|nasi) (sil|duzelt|degistir|geri al|azalt)[a-z]*${SN}`)],
  ['nerede', new RegExp(`${ON}(bunu |bunlari |onu |onlari |hepsini |bu |o |grafigi |grafigini |gecmisi |gecmisini |listesi |listesini )*(nereden|nerden|nerede|nerde|nereye|hangi ekranda|hangi ekrandan) ?(gorurum|gorucem|gorebilirim|goruyorum|bakarim|bakicam|bakabilirim|bakiyorum|var|yaziyor|yaziyo|bulurum|gorunuyor|gorunuyo|cikiyo)?${SN}|${ON}(grafigi|gecmisi|tablosu|listesi|ekrani) (var mi|nerede|nerde|varmi)${SN}`)],
  ['yaz', new RegExp(`${ON}(bunu |bunlari |onu |elle |kendim |yenisini |uygulamaya |buraya )*(nereye|nasil|nereden|nerden|nerede|nasi) (elle )?(yaz|gir|ekl|kayded|isle)[a-z]*${SN}`)],
  ['neden', new RegExp(`${ON}(bu |bunun |o |boyle )*(neden|niye|nicin|sebebi ne|neden boyle|niye boyle|neden oyle|neden onemli|neden ki|(neden|niye) bu kadar( az| cok| dusuk| yuksek)?|nedenmis|neden oluyo|neden oluyor)( onemli| boyle| oyle| oluyor| oluyo| oldu)*${SN}`)],
  ['yap', new RegExp(`${ON}(bunun icin |bu durumda |simdi |daha iyi olmasi icin )*(ne yapayim|ne yapmaliyim|ne yapmam lazim|napayim|napcam|napicam|ne yapabilirim|ne onerirsin|nasil duzeltirim|nasil duzelir|nasil duzeltebilirim|nasil artiririm|nasil arttiririm|nasil iyilesir|nasil azaltirim|nasil duzene girer|onerin ne|onerin var mi|bi onerin var mi|cozumu ne|cozum ne)${SN}`)],
  ['kac', new RegExp(`${ON}(bu |o |sence |simdi )*(az mi|cok mu|yeterli mi|yeter mi|iyi mi|normal mi|kotu mu|kac olmali|ne kadar olmali|ideali ne|ideali kac|normali ne|normali kac|kac saat olmali|fazla mi)( bu| sence| peki)*${SN}`)],
  ['gecen', new RegExp(`${ON}(bu |gecen |onceki |gecmis )*(hafta|ay|gunler)[a-z]* ?(nasildi|nasil|ne kadardi|kacti|ne kadar|peki|ortalamam|ortalama ne)?${SN}`)],
];
export function konuBul(n) { for (const [k, re] of KONU) if (re.test(n)) return k; return null; }
// Kendi verisine bakarak iki kısa cevap: "az mı / çok mu" ve "peki neden". Veri yoksa null; o zaman genel bilgi gelir.
function devamSozu(t, k, s, bugun) {
  const h = haftaBilgi(s, bugun); const uy = (s.saglikVeri?.uyku || []).filter((x) => x.saat > 0 && x.saat < 18 && x.t <= bugun).sort((a, b) => (a.t < b.t ? 1 : -1))[0];
  if (k === 'uyku' && uy) {
    const x = uy.saat, z = saatYaz(x), o = h.uykuOrt;
    if (t === 'kac') return x < 6 ? `Biraz az: ${z}. Yetişkinlerin çoğuna 7-9 saat iyi gelir. Bu akşam yarım saat erken yatmak bile fark eder.` : x < 7 ? `Sınırda: ${z}. Yetişkinlerin çoğuna 7-9 saat iyi gelir; yarım saat daha eklersen tamamsın.` : x <= 9.2 ? `Hayır, gayet yerinde: ${z}. Yetişkinlerin çoğuna 7-9 saat iyi gelir${o && o < 6.8 ? `, yalnız haftalık ortalaman ${saatYaz(Math.round(o * 12) / 12)}; bu geceki gibi devam` : ''}.` : `Biraz uzun: ${z}. Arada olur, yorgun haftanın ardından beden kapatır. Hep böyleyse ve yine de yorgun kalkıyorsan doktoruna söyle.`;
    if (t === 'neden') return x < 6.5 ? `Kesin nedeni kayıttan göremem ama en sık olanlar belli: geç saatte ekran, öğleden sonra kahve ya da çay, ağır akşam yemeği, her gün değişen yatış saati. Hangisi tanıdık geldi? Az uyku ertesi gün açlığı da artırır, o yüzden önemsiyorum.` : `Çünkü uyku iştahı da enerjiyi de ayarlar: az uyuyunca canın daha çok tatlı ister, hareket etmek zorlaşır. Senin bu gecen ${z}; yatış ve kalkış saatini aynı tutmak bunu korumanın en kolay yolu.`;
  }
  if (k === 'uyku' && t === 'neden') return 'Çünkü uyku iştahı da enerjiyi de ayarlar: az uyuyunca canın daha çok tatlı ister, hareket etmek zorlaşır. Yetişkinlerin çoğuna 7-9 saat iyi gelir.';
  if (k === 'adim') { if (t === 'neden') return 'Yürümek kan şekerini, tansiyonu ve uykuyu iyi etkiler, üstelik iştahı kabartmadan enerji harcatır. Yemekten sonra 10 dakika bile sayılır.'; }
  if (k === 'protein' && t === 'neden') return 'Protein uzun süre tok tutar ve kilo verirken kasını korur. Her öğünde yumurta, yoğurt, et, balık ya da baklagilden biri olursa gerisi kolay.';
  if (k === 'kalori') { if (kayitModu(s.profil) || ogrenmeHaftasi(bugun, s)) return null; const y = Math.round(gunToplam(bugun).k), hedef = Math.round(gunHedefi(bugun, plan(s.profil))); if (t === 'kac' && y > 0 && hedef) return y > hedef * 1.05 ? `Hedefinin ${sayi(y - hedef)} kcal üstünde. Tek gün haftayı değiştirmez; yarın olağan planına dön, öğün atlama.` : y > hedef * 0.75 ? `Hayır, hedefine yakın gidiyorsun: ${sayi(y)} / ${sayi(hedef)} kcal.` : `Hayır, çok değil: bugün ${sayi(y)} kcal yazdın, hedefin ${sayi(hedef)} kcal. Kalan ${sayi(hedef - y)} kcal için bir öğün daha rahat sığar.`; if (t === 'neden' && hedef) return `Günlük hedefin ${sayi(hedef)} kcal; boyundan, kilondan, yaşından ve hareketinden hesaplandı, kilo verme hızına göre de biraz düşürüldü. Güvenli alt sınırın altına inmez. Kilon değiştikçe o da yenilenir.`; }
  if (k === 'kilo' && t === 'neden') { const l = (s.tarti || []).filter((x) => x.kg).slice(-14); const f = l.length >= 4 ? l[0].kg - l.at(-1).kg : 0; const b = 'Günlük iniş çıkış çoğu zaman su, tuz ve bağırsak içeriğidir; o yüzden tek güne değil haftalık ortalamaya bak.';
    return kayitModu(s.profil) ? b : f >= 0.4 ? `Çünkü son haftalarda yediğin, harcadığından az kaldı; tartı da bunu gösteriyor. ${b}` : f <= -0.4 ? `Tartının çıkması hemen yağ demek değil. ${b} İki üç hafta böyle giderse porsiyonlara birlikte bakalım.` : `Şu an yerinde sayıyor gibi. ${b} İki üç hafta sürerse porsiyonları ve adımını birlikte gözden geçirelim.`; }
  return null;
}
/** Devam cümlesinin tam hâli ya da null. k: { a: konu, yas } */
export function devamCumlesi(n, k, s, bugun) {
  if (!k?.a || n.split(' ').length > 7) return null; const K = KONU.find((x) => x[0] === k.a)?.[2]; if (!K) return null;
  for (const [t, re] of DEVAM) if (re.test(n) && !konuBul(n)) {
    if (t === 'sil') return { t, m: '' };
    const c = devamSozu(t, k.a, s, bugun); if (c) return { t, c };
    if (t === 'neden' && k.a === 'uyku') { const u = haftaBilgi(s, bugun).uykuOrt; return { t, m: k.bilgi ? K.etki : u && u < 6.5 ? K.nedenAz : K.neden }; }
    return K[t] ? { t, m: K[t] } : null;
  }
  return null;
}

/** "Yaprak sarması çok severim": kayıt değil zevk; %A ad, %P porsiyon, %K kalori besin listesinden */
export const SEVER = ['%A güzel seçim 😋 %P %K kcal; ölçüsünü bilince her zaman yeri var.', 'Zevkin yerinde 😄 %A, %P %K kcal.', '%A deyince akan sular durur 😅 %P %K kcal.'];
