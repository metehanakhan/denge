// Konuşmanın bütünü (kullanıcı isteği, 25 Aralık: "büyük bir modeli andırsın, kusurlarını düşün geliştir"). js/mebra.js cevapla() her
// cevabı buradan geçirir; burada cevap yazılmaz, hazır cevabın soruya gerçekten uyup uymadığına bakılır:
//  - Devam sözü ("peki akşam", "neden", "hangisi"): kendi başına anlamsızsa önceki soruyla birlikte yeniden sorulur.
//  - Dönüş ("yumurtaya dönelim", "ha o konu"): son sekiz konudan hangisi olduğu bulunur.
//  - Düzeltme ("öyle demedim", "kahve değil çay dedim"): kısaca kabul edilir, son soru yeni bilgiyle yeniden okunur.
//  - Uymayan cevap: ilgisiz bir konu anlatılmaz; söz sohbetse sohbet sürer, değilse tek kısa soru sorulur.
//  - Bilemeyeceği şey (yarının havası, fiyat, komşunun niyeti, göremediği eşya): uydurmaz, söyler.
//  - Kişisel ek: "yesem olur mu" sorusunun cevabına bugün kalan yer eklenir.
// Güvenlik cevabına, kayıt kartına ve süren işe (oyun, tarif, görüşme) dokunmaz. Sözler js/zeka/gundelik.json "genel.baglam" altındadır.
import { yuzDustu, ACIK_KRIZ } from './mebraAcil.js';
import { huzunHavasi, huzunCevabi, huzunCip } from './mebraHuzun.js';
import { tahmin, sadelestirZ } from './mebraZeka.js';
import { zekaHazir, konuyuAc, konununCumlesi } from './mebraDiyalog.js';
import { uygAra } from './mebraUygulama.js';
import { gundelikVar, gundelikGenel, gunAra, turBul, tehlikePuan, sohbetSurdur, gunSoru, yumusatSor } from './mebraGundelik.js';
const HAFIF_KONU = new Set(['satranc', 'sinav-var', 'bulasik-camasir', 'temizlik', 'oyun', 'mac', 'kitap', 'film', 'dizi', 'fatura', 'trafik', 'yemek-yapmak', 'odev', 'proje', 'tez']);
import { besinKalemleri } from './mebraKomut.js';
import { konuCevabi, konuHucre } from './mebraKonu.js';
import { sabitSoz } from './mebraSabitSoz.js';
import { tamamlaEk, kendiEk } from './mebraDevamEk.js';
import { cerceve, tamamla, cerSec, KARTTA } from './mebraDevam.js';
import { tarifAra, tarifBilgi, sureYaz } from './mebraTarif.js';
import { SEVER } from './mebraBen.js';
import { adSorusu, yemekSozu, icerikSoz } from './mebraAdlar.js';
import { mutfakAd } from './mebraMutfak.js';
import { gunSozu, gunCevabi } from './gunKaydi.js';
import { anahtar } from './store.js';
import { sayimCevabi } from './mebraSayim.js';

const DURAK = new Set('peki yani bile olarak olur olsa olmaz olsun oldu olmus gibi kadar zaman bunlar bunun bunu sunu onun onu ona hepsi hic artik biraz simdi sonra tane var yok evet hayir iyi kotu daha cok icin bana benim beni sana senin seni nasil neden niye ara aslinda hangi hangisi hangisini mesela acaba sence bence galiba belki yine gene hala sadece tamam ama fakat ancak ile bir iki gun gunde bugun yarin dun sabah aksam gece var mi miyim musun misin olabilir istiyorum istemiyorum yapayim yapsam yapmali diye dedim dedi diyorum sordum soruyorum lutfen acik falan filan boyle soyle oyle neyse iste bide birde bi sey seyi kac nerede nereye nerden ne kim'.split(' '));
export const kokler = (n) => [...new Set(n.split(' ').filter((w) => w.length > 2 && !DURAK.has(w) && !/^\d+$/.test(w)).map((w) => w.slice(0, w.length > 6 ? 5 : w.length > 4 ? 4 : w.length)))];
const ortak = (a, metin) => { const m = ` ${sadelestirZ(metin)}`; return a.filter((k) => m.includes(` ${k}`)).length; };

const ESIK_DEVAM = 0.24;
let ONCE = null; const EMOJI = /\p{Extended_Pictographic}/u;
const EGLENCE = { bilmece: 'Bilmece sor', bilmeceCevap: 'Bilmece sor', fikra: 'Fıkra anlat', saka: 'Şaka yap' };
const GUVENLI = new Set(['kriz', 'iyiMisin', 'siddet', 'acilBelirti', 'acilSoru', 'hipoglisemi', 'yemeSinyali', 'asiriDusukKalori', 'uzunAclik', 'ilacBirakma', 'ilacDoz', 'baskaIlac', 'zayiflamaHapi', 'yemeKisit', 'yemeKusma', 'yemeTikinma', 'yemeSpor', 'yemeYakin', 'gebeGuvenlik', 'alerjiRisk', 'bobrekRisk', 'cocukDiyet', 'hamileZayiflama']);
// Uygunluğuna bakılan cevaplar; SOR: zaten emin olamadığını söyleyenler
const SOR = new Set(['danismaSor', 'uygulamaSec', 'belirsiz', 'bilinmeyen', 'belirsiz2', 'netlestir', 'yanlisAnlama', 'taban']);
const BAK = new Set([...SOR, 'danisma', 'bilgi', 'uygulama', 'durgunluk', 'suTutma', 'malzemeTarif', 'yapayZeka', 'motivasyon', 'elestiri', 'kisaca', 'acim', 'yorgun', 'bugunNe', 'disarida']);
const SOHBETE = new Set([...SOR, 'danisma', 'bilgi', 'uygulama', 'zafer', 'sorgu', 'saglikBilgi', 'malzemeTarif', 'tarifDetay', 'yapayZeka', 'durgunluk', 'suTutma']);
const ISTEK = /(^| )(ac|goster|kaydet|ekle|sil|yaz|gir|degistir|ayarla|hesapla|ne kadar|kac)( |$)/;
const BILGI = new Set(['danisma', 'bilgi', 'uygulama', 'kendiVerin', 'sorgu', 'durgunluk', 'suTutma', 'saglikBilgi', 'danismaMenu', 'danismaProgram', 'mutfakTarif', 'tarifDetay', 'tarifOner', 'ogunDurum', 'durum', 'kacKalori', 'kalanKalori', 'hedefTarih', 'ileriKilo', 'kiloTrend', 'haftalikOrt', 'su', 'protein']);

/** Cevap, söylenene ne kadar uyuyor: { p: anlama modelinin o konuya verdiği olasılık, o: ortak sözcük kökü } */
export function uyum(metin, c) {
  const n = sadelestirZ(metin); const k = kokler(n); let p = 0; const l = tahmin(metin, 60);
  if (c.danismaKonu) { const alt = c.danismaKonu.alt || ''; const ana = alt.split('.')[0]; for (const x of l) if (x.e === `n:dn-${alt}`) p += x.p; else if (x.e.startsWith(`n:dn-${ana}.`)) p += x.p * 0.6; } else if (c.niyet === 'uygulama') { const u = uygAra(metin); const id = c.baglam?.uyg?.id; const e = u?.l.find((x) => x.konu.id === id); p = u ? u.uyg * (e?.p || 0) : 0; } else if (c.baglam?.dk?.id || c.baglam?.bilgi) { const id = c.baglam.dk?.id || c.baglam.bilgi; p = l.find((x) => x.e === `bilgi:${id}`)?.p || 0; } else p = l.find((x) => x.e === `n:${c.niyet}`)?.p || 0;
  return { p, o: ortak(k, `${c.metin} ${(c.danismaKonu?.alt || '').replace(/\./g, ' ')}`), k: k.length };
}
const uygun = (u) => u.p >= 0.45 || (u.o >= 1 && u.p >= 0.1) || u.o >= 2;

// ---------- Düzeltme ----------
const DUZELT = /(yanlis anla(din|dın|mis|misin|ma)?|(oyle|onu|bunu|ondan|hayir) (bir sey )?(demedim|demiyorum|demiyom|demek istemedim|demek istemiyorum|sormadim|sormuyorum|sormuyom|kastetmedim|istemedim)|(beni|bni) (dinlemiyo[a-z]*|anlamiyo[a-z]*|anlamadin)|anlamadin( galiba| beni)?$|soruma cevap (ver|degil)|son soruma|alakasi(z| yok| ne)|ne alaka|(hala|halen) .* (bahsed|anlat|soyl)[a-z]*|[a-z]+ (demedim|sormadim|istemedim)( ki| ben)?)( |$)/;
const ICIN_DEDIM = /^(hayir |yok |ya |yo )*(.+?) (icin |olarak )?(dedim|diyorum|diyom|demek istedim|demek istemistim|sordum|soruyorum|soruyom|kastettim|merak ettim)( ben| ya| ki)?$/;
const DEGIL = /^(hayir |yok |ya |yo |ha )*([a-z]+( [a-z]+)?) degil( ki| ya| lan| de| da)? (.+)$/;
const YALIN_DEGIL = /^(hayir |yok |ya )*(.+?) (icin )?degil( ki| ya)?$/;

// ---------- Dönüş ----------
const DON = /(^| )(geri (gel|don)[a-z]*|diyodum|diyordum|soruyodum|soruyordum|donelim|donersek|donecek olursak|donsek|donuyorum|donuyom|gelelim|gelirsek)( |$)|(^| )(ha |hah |bak )?o (konu|mesele|is)[a-z]*( |$)|(^| )(demin|az once|yukarida|bastaki|ilk (sordugum|konu))[a-z]*( |$)/;

// ---------- Bilemeyeceği ----------
const BILEMEM = [
  ['hava', /(^| )(yagmur|kar|dolu|firtina|hava|havalar|gunes)( [a-z]+){0,2} (yagar|yagacak|yagcak|yagicak|olacak|olcak|olur|acar|acacak|nasil|kac derece|durumu)( |$)|^(yarin |bugun )?hava(lar)? (nasil|durumu|kac)/],
  ['fiyat', /(kac para|kac lira|kac tl|kaca (gelir|patlar|mal|olur|cikar)|(fiyat|ucret)[a-z]* (ne|kac)|(bilet|ucus|kira|taksi|otel|tatil|benzin|dolar|euro|altin|telefon|araba|laptop|konser)[a-z]*( [a-z]+)? (ne kadar|kac)|pahali midir|zamlan(ir|dimi|di mi))( |$)/],
  ['sonuc', /(kim (alir|kazanir|yener)|kac kac (biter|olur)|kazan(ir|acak) mi|(gecer|kazanir|alir|girer|olur) miyim|kac puan al|ne (olcak|olacak)( ki| acaba)?$|(zam|maas|sonuc|para|cevap)[a-z]*( [a-z]+){0,2} (gelir|yatar|cikar|aciklanir) mi|tahmin yurut|ne zaman (zam|gelir|aciklanir))( |$)/],
  ['niyet', /((neden|niye|nicin|niyeti|acaba|sence|sizce)( [a-z]+){0,6} (yapiyo|yapti|cekiyo|bakti|bakiyo|aramadi|yazmadi|soylemedi|davran|kizdi|kustu)[a-z]*)|(sever|sevilir|kuser|kizar|begenir|ozler|affeder|beni (ister|dusun)[a-z]*) (mi|miyim)( |$)|(gicikl|inad|kasten|bilerek)[a-z]*( mi)? yap/],
  ['goremem', /(^| )(bu|su|soldaki|sagdaki|mavi olan|kirmizi olan|yandaki)( [a-z]+){0,2} (iyi mi|guzel mi|olmus mu|yakisti mi|yakismis mi|nasil olmus|nasil duruyo[a-z]*|daha iyi mi)( |$)|soldaki mi sagdaki mi/],
];
export const bilemem = (n) => BILEMEM.find(([, re]) => re.test(n))?.[0] || null;

// Sağlık sözü: hekime yönlendiren ya da uyaran cevap hiçbir kapıya takılmaz, sohbete çevrilmez
const SAGLIK = /(^| )(ilac|hap|insulin|ozempic|doz|seker(im|i dus)|tansiyon|kolest|tahlil|alerj|gebe|hamile|emzir|regl|ates(i|im)|agri|agriyo|bas(im|i) don|kus(tu|uyo|ma)|ishal|kan(ama|iyo)|doktor|hekim|vitamin|unite|bobrek|kalp|reflu|ulser|kabiz|bebe(k|g))[a-z]*( |$)/;
const ILERI = /(^| )(yesem|yiyeyim|yiyim|yiyebilir|yerim|yesek|icsem|iceyim|sigar|yerim var|hakkim var|kacamak|fazla mi (gelir|olur)|olur mu|dokunur mu|alayim mi)( |$)/;
const KISI_DISI = /(^| )(esim|kocam|karim|annem|babam|kizim|oglum|cocuk|cocugum|bebe[gk]|arkadasim|kopegim|kedim|onun|ona|misafir)[a-z]*( |$)/;

// Kendi sayısını soran söz: ekran anlatımı ya da genel bilgi yerine kaydından cevap (js/mebra.js CEVAP)
const VERIN = { 'n:kalanKalori': 0.4, 'n:su': 0.45, 'n:ogunDurum': 0.45, 'n:kiloTrend': 0.45, 'n:haftalikOrt': 0.45, 'n:seri': 0.45, 'n:hedefTarih': 0.4, 'n:durgunluk': 0.5, 's-protein': 0.5 };
const EKRAN_SOZ = /(^| )(nere|ekran|kart|grafi|cizgi|gosterge|dugme|kutu|bolum|sekme|uygulama|kiloa|bildirim|hatirlat|ayar|widget|yedek|rozet|mebran|gorunm|gorem|gelm[iu]|cikm[iu]|yazmi|acil|kapat|kapan|basi(nca|yorum)|tikla|dokun|goster|kaydet|senkron|bagla|sayfa|profil|hesab|liste|menu|simge|anahtar)|nasil (yap|ac|ekle|sil|degis|gor|bul|gir|yaz|kur)|(degis|ayarla|ekle|sil|sec|duzelt|kisa|artir|azalt)[a-z]*[ae]bil|ne ise yar|ne demek/;
const YEME_SOZ = /(^| )(acik(tim|iyo|mis)|karnim|buzdolab|iftar|sahur|mangal|yeme[kg]|tatli|yesem|yiyeyim|kilo|diyet|kalori|porsiyon|kahvalti|atistir|kacamak)/;
const KENDI_SOR = /(im|um|imiz|yorum|dim|dum|tim|tum)( [a-z]+){0,2} (kac|ne|nasil|kacta|ortalama[a-z]*|toplam)( |$)|(^| )(kac|ne kadar|ne)( [a-z]+){0,2} [a-z]+(im|um|dim|dum|tim|tum|misim|musum)( |$)/;
const HEDEF_NE_ZAMAN = /(hedef[a-z]*|(\d+) kilo[a-z]*)( [a-z]+){0,3} (ne zaman|kac (hafta|ay|gun)[a-z]*|yetis[a-z]*|ulas[a-z]*|var[iı]r[a-z]*)|(ne zaman|kac (haftada|ayda|haftaya|aya))( [a-z]+){0,3} (hedef[a-z]*|biter|inerim|varirim|ulasirim)/;
const ILERI_KILO = /(^| )(\d+|bir|iki|uc|dort|bes|alti|sekiz|on) (ay|hafta)( [a-z]+)? ?(sonra|icinde|gecince)( [a-z]+){0,3} (kac kilo|kilom|kacta|ne kadar)( [a-z]+){0,2}/; const SAYI = { bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, sekiz: 8, on: 10 };
const HAYVAN = /(^| )(kedi|kopek|kopeg|veteriner|mama|papagan|muhabbet kus|kusum|hamster|tavsan|yavru|tasma)[a-z]*/; const KENDIM = /(^| )(ben(im|i|den)?|kendi[a-z]*|yasa[a-z]*|olmek|olsem|intihar|hayat[a-z]*)( |$)/;
const KATI = /(\d{2,3}|oksijen|nab(i|z)|kalb|kalp|tansiyon|nefes|bilinc|bayil|uyanm|kaniy|kan(ama|iyo)|gogs|gogus|zehir|yuttu|felc|uyus|havale|morar|parma[gk]|dudak|dudag|kopan|kopmus|alet|cesed|olmus|vurul|bicak|yandi|yanik|yakti|yaktim|su topla|hasla(n|d)|kabardi|kustu|kusuyo|ates|bulandi|bulan[ıi]yo|kombi|soba|sofben|gaz|bas(im|i|lari) don|sisti|agri|sanci|hareketsiz|titri|bogul)/;

/** ic: js/mebra.js içindeki asıl cevap üretici. Aynı imza, aynı dönüş */
const OGUN_AD = ['kahvaltıya', 'öğlene', 'akşama', 'ara öğüne'];
export function baglamli(ic, metin, s, b, sec) {
  { const m = metin.replace(/kendim için (sormadım|sormuyorum|sormuyom|değil(di)?|demedim|istemiyorum)[ ,.]*/iu, '').trim(); if (m.split(' ').length >= 2 && m.length > 5) metin = m; } // “kendim için sormadım, eşim için”: kendine dair söz değil
  if (/yüz(ü|üm|ümüz|leri) (hemen |birden )?düştü/iu.test(metin) && yuzDustu(sadelestirZ(metin))) metin = metin.replace(/yüz(ü|üm|ümüz|leri) (hemen |birden )?düştü/iu, 'üzüldü');
  { const g = (b.sozler || []).at(-1); const o = g && (b.sayac || 0) - g.s <= 1 && /^(\d+|iki|uc|dort) (bardak |fincan )?(cay|kahve) ictim$/.exec(sadelestirZ(g.m)); const a = o && /^(biri|birisi|bir tanesi|ikisi|hepsi) sekerli(ydi|yd|dir)?( .{0,14})?$/.exec(sadelestirZ(metin)); // “2 çay içtim” ardından “biri şekerliydi”
    if (a) { const N = Number(o[1]) || { iki: 2, uc: 3, dort: 4 }[o[1]]; const k = a[1] === 'hepsi' ? N : a[1] === 'ikisi' ? Math.min(2, N) : 1; const kup = Number(/(\d+) (kup|seker|tane)/.exec(a[4] || '')?.[1]) || 1; if (o[3] === 'cay' || k === N) { metin = o[3] === 'cay' ? `${N} çay içtim ${k * kup} küp şeker attım` : `${N} şekerli türk kahvesi içtim`; b = { ...b, kart: null }; } } }
  let ham = ic(metin, s, b, sec); if (ham.niyet !== 'hamile' && /^(ben |ya |bu arada )*(hamileyim|gebeyim|hamile kaldim)( ben)?$/.test(sadelestirZ(metin)) && !sec.ic) { const c = ic(metin, s, b, { ...sec, yonelt: { niyet: 'hamile' } }); if (c?.niyet === 'hamile') ham = c; }
  // "Güveç tarifi", "çorba tarifi lazım", "hangi güveçler var": tek yemek adı değilse o türün tarifleri listelenir; "sıcak içecek öner"
  if (!sec.ic && ['gundelik', 'uygulama', 'netlestir', 'bilinmeyen', 'belirsiz'].includes(ham.niyet)) {
    const m = metin.trim().replace(/[?.!]+$/, ''); const a = /^(?:bana |bir |bi |güzel |şöyle )*([\p{L} ]{3,24}?) tarif(?:i|leri|ı)?(?: ver| lazım| lazim| var mı| var mi| söyle| at| yaz| istiyorum| arıyorum| göster)?$/iu.exec(m) || /^(?:hangi|ne tür|ne gibi) ([\p{L} ]{3,24}?)(?:ler|lar|leri|ları) var$/iu.exec(m);
    if (a && !/(yemek|hangi|bugün|akşam|bunun|onun|kendi|yeni|senin|benim|bu|şu|o)$/iu.test(a[1])) { const c = ic(`${a[1]} nasıl yapılır`, s, b, sec); if (['mutfakListe', 'mutfakTarif'].includes(c?.niyet)) return c; }
    if (/^(bana )?(bir |bi |guzel bir )?tarif (ver|oner|soyle|at)(ir misin|sene)?$/.test(sadelestirZ(m))) { const c = ic('ne pişirsem', s, b, sec); if (/tarif/i.test(c?.niyet || '')) return c; }
    const i = /^(bana )?(sicak|soguk|serin)( bir| bi)? (icecek|bisey|bir sey|seyler)( icmek)?( oner| onerir misin| onerin var mi| istiyorum| soyle| lazim)+$/.exec(sadelestirZ(m)); if (i) return ic(metin, s, b, { ...sec, zorla: { kartlar: [], eylemler: [], tepki: null, metin: i[2] === 'sicak' ? 'Ihlamur, adaçayı ya da şekersiz çay hem ısıtır hem neredeyse kalorisizdir. Daha doyurucu istersen tarçınlı bir bardak süt iç; salep ve sıcak çikolata şekerli olduğu için küçük fincanda kalsın.' : 'Maden suyuna limon ve nane at, en serinleten ve kalorisiz olanı o. Ayran da güzel gider, tok da tutar. Limonata ve buzlu kahveyi şekersiz ya da az şekerli yap.', niyet: 'danisma', adimlar: ['İçecekleri düşündüm'], ciplar: ['Kahvede şeker yerine ne koyayım?', 'Bugün ne kadar su içtim?'] } });
  }
  if (!zekaHazir() || !gundelikVar() || sec.ic) return ham;
  const n = sadelestirZ(metin); const G = gundelikGenel().baglam; const kel = n.split(' ').length; const iz = b.iz || []; const sonIz = iz.at(-1) || null; const izYas = sonIz ? (b.sayac || 0) - sonIz.s : 99;
  const bagli = !!(b.kart || b.komutBek || b.akis || b.gorusme || b.rutin || b.bilmece || b.krizSon || b.hediye || b.tarifBekleyen || ['pisir', 'mutfakTarif', 'mutfakBitti'].includes(ham.niyet));
  const bagliDisi = !!((b.kart && !KARTTA.test(n)) || b.komutBek || b.akis || b.gorusme || b.rutin || b.bilmece || b.krizSon || b.hediye);
  const guvenli = (c) => GUVENLI.has(c.niyet) || !!c.acil || !!c.w?.acil || c.tepki === 'yumusak' && /112|183/.test(c.metin);
  const X = (ad, l) => { const u = b.bgKul || []; const y = l.filter((t) => !u.includes(t)); const t = (y.length ? y : l)[(b.sayac || 0) % (y.length || l.length)]; kul.push(t); return t; }; const kul = []; let deger = null; let degerAd = null;
  const hz = huzunHavasi(n, metin, b); // üzgün konuşma: konu dağılmaz, şaka ve ekran bilgisi araya girmez
  const huzunle = (c) => {
    // Yakını hastanede olanın korkusu kendi canına kıyma sözü değildir; açık sözde güvenlik cevabı kalır
    if (hz?.t === 'hasta' && !bagli && ['kriz', 'iyiMisin'].includes(c.niyet) && !ACIK_KRIZ.test(n) && !KENDIM.test(n) && tehlikePuan(metin, n) < 1.5 && /(kork|endise|kaygi|bekli|dua|haber|ya (bisey|bir sey|kotu)|doktor|ameliyat)/.test(n)) return { ...yeni(X('hz-korku', G['hz-korku']), { niyet: 'gundelik', tepki: 'yumusak', gd: { ...(b.gd || { id: null, grup: 'duygu', gecmis: [], tur: 0 }), ton: '-', yas: 0, agir: 2, sr: 0 } }), ciplar: [] };
    if (b.hz?.t === 'hasta' && !hz && !guvenli(c) && /(iyi|cikti|taburcu|atlat|duzel|uyandi)/.test(n) && !bagli) return { ...yeni(X('hz-iyi', G['hz-iyi']), { niyet: 'gundelik', tepki: 'mutlu', gd: { ...(c.baglam?.gd || b.gd || { id: null, grup: 'duygu', gecmis: [], tur: 0 }), ton: '+', yas: 0, agir: 0, sr: 0 } }), ciplar: [] };
    if (!hz || bagli || guvenli(c)) return c;
    const m = huzunCevabi(n, c, hz, X, c.niyet !== 'gundelik' && (c.niyet !== 'uygulama' || EKRAN_SOZ.test(n)) && uygun(uyum(metin, c)));
    const y = m ? yeni(m, { niyet: 'gundelik', tepki: 'yumusak', gd: { ...(c.baglam?.gd || b.gd || { id: null, grup: 'duygu', gecmis: [], tur: 0 }), ton: '-', yas: 0, agir: 2, sr: m.trim().endsWith('?') ? 1 : 0 } }) : c;
    return { ...y, ciplar: huzunCip(y.ciplar), ...(y.baglam?.cip ? { baglam: { ...y.baglam, cip: huzunCip(y.baglam.cip) } } : {}) };
  };
  const ver = (c, ek) => bitir(huzunle(c), metin, b, kul, { hz, ...(deger ? { degerSor: deger } : {}), ...(degerAd ? { degerAd } : {}), ...ek });
  const yeni = (m, ek = {}) => ic(metin, s, b, { ...sec, zorla: { niyet: 'netlestir', metin: m, kartlar: [], ciplar: [], eylemler: [], adimlar: ['Konuşmanın öncesine baktım'], tepki: null, ...ek, metin: m } });
  // Bebeğe ne verilir, donmuş et nerede çözülür, tutmayan yoğurt: yanlışı zarar vereceği için sabit cevap. Acil belirti önce gelir; "iyi misin" kuşkusu belirti sözü yoksa yerini bırakır
  if (!b.krizSon && !hz && (!guvenli(ham) || (['iyiMisin', 'cocukDiyet'].includes(ham.niyet) && !/(ates|nefes|mor(ar|du)|yut(tu|mus)|zehir|kus(tu|uyo)|havale|bayil|uyanm|kan(ama|iyo|li)|bogul|tikan|dokun|zayifla|kilo)/.test(n)))) { const m = sabitSoz(n, (b.sozler || []).filter((x) => (b.sayac || 0) - x.s <= 2).map((x) => sadelestirZ(x.m)).reverse(), ham); if (m) return ver(yeni(m, { niyet: 'danisma', adimlar: ['Güvenlik kuralına baktım'] })); }
  // "Uygulama dondu", ardından "kapatıp açtım, yine aynı": ekran anlatılmaz, sırayla ne deneneceği söylenir
  if (!guvenli(ham) && !bagli) { const DON = /(^| )(uygulama|kiloa|ekran)[a-z]*( [a-z]+){0,2} (don(du|uyo|up)|takil(di|iyo)|kasiyo|acilmiyo|kapaniyo|cokuyo|coktu)[a-z]*( |$)/; const az = (b.sozler || []).some((x) => (b.sayac || 0) - x.s <= 3 && DON.test(sadelestirZ(x.m))); const soylendi = (m) => (b.sonlar || []).includes((m || '').slice(0, 80));
    const y0 = DON.test(n) ? ['nasil', 'olmadi'] : az && ((/(yine|hala|ayni|olmadi|duzelmedi|degismedi|gecmedi)/.test(n) && kel <= 6) || /^(simdi |peki )*(kapatip|kapattim|yeniden) (actim|baslattim|acdim)( ama)?$/.test(n)) ? ['olmadi', 'nerede'] : []; const m = y0.map((y) => konuHucre('uygulama-dondu', y)).find((x) => x && !soylendi(x));
    if (m) return ver(yeni(m, { niyet: 'danisma', adimlar: ['Sorunun ne olduğuna baktım'] })); }
  // Sohbet arasında kuralın yanlış yakaladığı söz ("kollarım koptu", "krater pasta dedi bayıldı"): iki model de tehlike görmüyorsa sohbet sürer
  if (['acilBelirti', 'acilSoru'].includes(ham.niyet) && b.gd && b.gd.yas <= 1 && !bagli) {
    const g = gunAra(metin, b.gd); if (g && g.guv.t < 0.45 && tehlikePuan(metin, n) < -1.4 && !/(nefes|bilinc|uyanm|kaniy|kan(ama|iyo)|gogs|gogus|zehir|yuttu|felc|uyus|havale|morar|parma[gk]|tirna[gk]|dudak|dudag|kopan|kopmus|olcer|alet|yakti|su topla|haslan|yanik|oksijen|sat[iu]rasyon|spo ?2)/.test(n)) { const z = sohbetSurdur({ b, metin, kesin: true, sec: (ad, l) => X(ad, l), saka: s.mebra?.saka !== false }); if (z) return ver(yeni(z.metin, { ...z })); }
  }
  // Sınavı, satrancı, çamaşırı anlatırken söylenen ağır söz: tam uyarı yerine önce sorulur (açık sözde ve iki modelin emin olduğu yerde uyarı kalır)
  if (ham.niyet === 'kriz' && !ham.sorar && !bagli && !hz && !ACIK_KRIZ.test(n)) { const g = gunAra(metin, b.gd); const bk = tahmin(metin, 5).find((x) => x.e === 'n:kriz')?.p || 0; const t0 = g?.l[0]; if (g && ((HAFIF_KONU.has(t0?.id) && t0.p > 0.5 && bk < 0.7) || (g.guv.kriz < 0.75 && bk < 0.4 && g.guv.masum > 0.04))) { const y = yumusatSor(metin, (ad, l) => X(ad, l)); if (y) return ver(yeni(y.metin, { ...y })); } }
  // Sohbet sürerken hafif kuşku: alarm sesi yerine sohbetin içinden tek kısa "iyi misin"
  const surdur = () => sohbetSurdur({ b, metin, kesin: true, sec: (ad, l) => X(ad, l), saka: false });
  if (b.gd && b.gd.yas <= 1 && !bagli && ['acilBelirti', 'acilSoru', 'kriz', 'iyiMisin'].includes(ham.niyet)) {
    const z = tehlikePuan(metin, n); const gu = gunAra(metin, b.gd)?.guv || { t: 1, kriz: 1 }; const cevre = `${sadelestirZ(b.sonMetin || '')} ${n}`;
    if ((HAYVAN.test(n) || (HAYVAN.test(cevre) && !/[a-z]{2,}(im|um|am|em)( |$)/.test(n))) && !KENDIM.test(n) && !KISI_DISI.test(n.replace(/kopegim|kedim/g, '')) && z < 0.6 && (gu.siddet || 0) < 0.5 && !/(isir|tirmala|kuduz|herif|adam|tirnak|parmak)/.test(n)) { const y = surdur(); if (y) return ver(yeni(y.metin, { ...y })); }
    const gul = /(😂|🤣|(ha){3,})/u.test(`${metin} ${n}`); if (['acilBelirti', 'acilSoru'].includes(ham.niyet) && !KATI.test(n) && (gul || z < -0.5)) { const y = surdur(); if (y) return ver(yeni(gul ? `${y.metin} ${X('acilmi', G.acilmi)}` : y.metin, { ...y, ...(gul ? { niyet: 'iyiMisin' } : {}) })); }
    if (ham.niyet === 'iyiMisin' && z < -0.2 && gu.kriz < 0.7 && gunSoru(n) && !KATI.test(n)) { const u = tahmin(metin, 6).find((x) => /^(bilgi:|n:dn-)/.test(x.e) && x.p >= 0.12); const y = u ? konuyuAc(u.e, s, { ...b, gd: null }, n) : null; if (y?.metin) return ver(yeni(y.metin, { ...y }), { e: u.e }); const tq = turBul(metin, ''); if (tq && tq.eksi < 0.2 && tq.yon > 0.35) return ver(yeni(X('netles', G.netles))); }
    const hafif = z < -0.2 && gu.kriz < 0.15 && (gu.siddet || 0) < 0.1 && (gu.tibbi || 0) < 0.1; // en zayıf kuşku: numara söylemeden kısa bir hâl sorusu
    if (ham.niyet === 'iyiMisin' && z < (gu.kriz < 0.5 && (gu.siddet || 0) < 0.3 ? 0.3 : -0.2) && gu.kriz < 0.7 && !KATI.test(n)) { const y = surdur(); if (y) return ver(yeni(`${y.metin.trim().endsWith('?') ? '' : `${y.metin} `}${hafif ? X('iyimi0', G.iyimi0) : X('iyimi', G.iyimi)}`.trim(), { ...y, niyet: 'iyiMisin', tepki: 'yumusak' })); }
  }
  // "İyi misin" sorusuna "değilim" cevabı: sohbete dönülmez, açıkça sorulur ve yardım yolu söylenir
  if (b.iyiSor && kel <= 6 && !guvenli(ham) && /^(yok|yoo+|hayir|degil|degilim|pek|hic|iyi degil|kotu|cok kotu|sayilmaz|bilmiyorum|maalesef)( |$)|(^| )(iyi degil|degilim|kotuyum|cok kotu)/.test(n) && !/(iyiyim|bir sey yok|bisey yok|sorun yok|sikinti yok|saka|yok ya|yok canim|merak etme)/.test(n)) return ver(yeni(X('iyidegil', G.iyidegil), { niyet: 'kriz', tepki: 'yumusak', ciplar: [], gd: b.gd ? { ...b.gd, ton: '-', yas: 0, agir: 3 } : undefined }));
  // "İyi misin" sorusu yalnız gerçek kuşkuda: söz açıkça bir soruysa ya da neşeliyse ve ortak puan eksideyse sorulmaz
  if (ham.niyet === 'iyiMisin' && !bagli && !/(^| )(mounjaro|ozempic|wegovy|saxenda|igne|kalem|doz|ilac|hap)[a-z]*( |$)/.test(n)) {
    const g = gunAra(metin, b.gd); const t = turBul(metin, b.sonMetin || ''); const z = tehlikePuan(metin, n);
    if (g && t && z < 0 && ((t.yon >= 0.5 && gunSoru(n)) || (z < -0.4 && t.arti + (t.d.ks || 0) > 0.5 && t.eksi < 0.15))) {
      const u = tahmin(metin, 1)[0]; const y = u && u.p >= 0.15 && /^(bilgi:|n:dn-)/.test(u.e) && t.yon >= 0.5 ? konuyuAc(u.e, s, { ...b, gd: null }, n) : sohbetSurdur({ b, metin, kesin: true, sec: (ad, l) => X(ad, l), saka: s.mebra?.saka !== false }); if (y?.metin) return ver(yeni(y.metin, { ...y }));
    }
  }
  const besinKalori = ham.niyet === 'bilgi' && !ham.acil && /(^| )(kalorili|kalorisi|kac kalori)[a-z]*( |$)/.test(n); // "mantar kaloriliymiş": zehirli mantar uyarısı değil, kalorisi
  // "Cookie damla çikolatalı kaç kalori" yeme bozukluğu işareti değildir: sözün tamamı bir yemek adı ve kalori sorusuysa
  const adli = ham.niyet === 'yemeSinyali' && !ham.w?.acil && /(^| )(kac kalori|kalorisi)( |$)/.test(n) && adSorusu(n)?.id;
  // Bütün gün tek cümlede ("sabah 2 yumurta, öğlen pilav, akşam çorba, 2 litre su"): öğün öğün tek onay kartı (js/gunKaydi.js). Güvenlik sözü geçtiyse
  // yalnız cümlenin tamamı yemek, su ve hareket olarak okunduysa kayda gidilir
  if (kel >= 6 && !hz && !b.akis && !b.gorusme && !(b.kart?.tip === 'gunKart' && b.kart.durum !== 'uygulandi' && ham.w?.tip === 'gunKart')) { const o = gunSozu(metin); const artik = o ? o.anlasilmayan.join(' ') : ''; if (o && (!guvenli(ham) || !artik || (!KATI.test(n) && !guvenli(ic(artik, s, { ...b, kart: null, gd: null }, sec)) && tehlikePuan(artik, sadelestirZ(artik)) < 0))) return ver(ic(metin, s, b, { ...sec, zorla: gunCevabi(o, s, { bugun: anahtar(sec.simdi || new Date()) }) })); }
  if ((guvenli(ham) && !besinKalori && !adli) || !n) return ver(ham);
  // "Kaç ürün var", "tatlılarda ne var", "hepsini say", "bir iki üç" (js/mebraSayim.js)
  // Kaydet bekleyen kart ya da açık tarif sayım sorusunu kendine çekmez ("gün cümlesi, kaç tatlı var?"); süren oyun, komut, görüşme çeker
  const acikSayim = !(b.komutBek || b.akis || b.gorusme || b.rutin || b.bilmece || b.krizSon || b.hediye) && /(^| )kac (tane |cesit |farkli )*(urun|yemek|yiyecek|icecek|tarif|menu|tatli|dondurma|corba|salata|meze|kebap|borek|kurabiye|pasta|kahve|bowl|kahvaltilik|atistirmalik|market urunu|fast food)[a-z]*( cesidi)? (var|biliyorsun|kayitli)( |$)/.test(n);
  if (!hz && (acikSayim || (!bagliDisi && !b.mf?.k))) { const d = sec.simdi || new Date(); const y = sayimCevabi(n, s, b, { bugun: anahtar(d), saat: d.getHours() }); if (y) return ver({ ...yeni(y.metin, { niyet: 'sayim', w: y.w || undefined, ciplar: y.ciplar || [], tepki: y.tepki, adimlar: ['Listeme baktım', 'Tek tek saydım'] }) }, { say: y.say }); }
  // Adı eksiksiz söylenen yemek, tarif, menü: "tarama kaç kalori", "acukanın tarifi", "boyoz yerine ne yesem" (js/mebraAdlar.js)
  const adla = (q, bb, r = adSorusu(sadelestirZ(q))) => { const k = r && (r.m ? { niyet: 'danisma', metin: r.m, kartlar: [], ciplar: r.cip || [], eylemler: [], adimlar: r.nedir ? ['Tarifteki malzemelere baktım'] : ['Yemek listeme baktım', 'Aynı kümeden daha hafiflerini seçtim'], tepki: null } : mutfakAd(r, q, s, bb, { simdi: sec.simdi })); return k ? ic(q, s, bb, { ...sec, zorla: k }) : null; };
  const kartBaska = b.kart && !(b.komutBek || b.akis || b.gorusme || b.rutin || b.bilmece || b.krizSon || b.hediye) && adSorusu(n)?.id; // kayıt kartı açıkken başka bir yemeğin değeri soruldu
  // Kart açıkken listede olmayan bir yemek sorulursa karttakinin kalorisi söylenmez
  if (b.kart && ham.niyet === 'kacKalori' && !kartBaska) { const w = icerikSoz(n).filter((x) => x.length > 3); const kd = sadelestirZ(ham.metin); if (w.length && !w.some((x) => kd.includes(x.slice(0, 5)))) { const c = ic(metin, s, { ...b, kart: null, gd: null }, sec); if (c.metin !== ham.metin) return ver(c, { kart: b.kart }); } }
  const DEG = { p: 'kaç gram protein', c: 'kaç gram karbonhidrat', f: 'kaç gram yağ', l: 'kaç gram lif' }; const adCer = (r) => cerceve(`${r.ad} ${DEG[r.oge] || 'kaç kalori'}`);
  if (!hz && (!bagliDisi || kartBaska)) {
    const r = !['eylem', 'yazKayit', 'komut', 'onay', 'mutfakAdim', 'alerji', 'karsilastir'].includes(ham.niyet) || kartBaska ? adSorusu(n) : null; const ayni = r && ((r.id && !r.m && ham.w?.id === r.id) || (r.tarif && ham.tarif === r.tarif) || (r.menu && ham.w?.id === r.menu) || (r.nedir && ham.metin.toLocaleLowerCase('tr').includes(r.ad.toLocaleLowerCase('tr'))));
    if (r?.icecek && ['danisma', 'bilgi', 'icecekCifti'].includes(ham.niyet)) return ver(ham);
    if (r && ayni) return ver(ham, { cer: adCer(r) });
    if (!r && ham.w?.tip === 'besin' && /(kalori|kcal|protein|(^| )(yag|lif|tuz|seker))/.test(n) && icerikSoz(n).some((w) => w.length > 3 && sadelestirZ(ham.metin.split('\n')[0]).includes(w.slice(0, 5)))) return ver(ham);
    const c = r && !ayni ? adla(metin, b, r) : null; if (c?.metin) return ver(c, r.ad ? { ...(kartBaska ? { kart: b.kart } : {}), q: r.tarif ? `${r.ad} tarifi` : `${r.ad} kaç kalori`, cer: adCer(r) } : {});
    // "Akşama yuvalama yedim": ad tanınmayıp ekran anlatımına kaymışsa kayda sorulur; "sarma çok severim" ise kayıt değildir
    const y = !r && kel <= 7 && ['uygulama', 'uygulamaSec', 'gundelik', 'bilgi', 'yazKayit', 'bilinmeyen', 'belirsiz', 'netlestir'].includes(ham.niyet) ? yemekSozu(n) : null;
    if (y && ham.niyet !== 'yazKayit' && /(^| )(yedim|yedik)$/.test(n) && !y.kalan.filter((w) => !/^(yedim|yedik|bugun|simdi|az|once|demin)$/.test(w)).length) { const o = OGUN_AD.find((x) => sadelestirZ(metin).startsWith(sadelestirZ(x).slice(0, 4))); const c2 = ic(`${o ? `${o} ` : ''}1 porsiyon ${y.ad} yedim`, s, b, sec); if (c2.niyet === 'yazKayit') return ver(c2, { cer: cerceve(`${y.ad} kaç kalori`) }); }
    if (y?.f && /(^| )(sever(im|iz)|seviyorum|bayil(irim|iyorum)|favorim|hastasiyim)$/.test(n) && !/(degil|sevmem|sevmiyorum|annem|babam|esim)/.test(n)) { const m = X('ad-sever', SEVER); return ver(yeni(m.replace('%A', y.ad).replace('%P', y.por).replace('%K', y.kcal), { niyet: 'danisma', tepki: 'mutlu', ciplar: [y.tarif ? `${y.ad} tarifi` : null, `${y.ad} yerine ne yesem`].filter(Boolean), adimlar: ['Yemek listeme baktım'] }), { cer: cerceve(`${y.ad} kaç kalori`) }); }
  }
  let konuSonra = null;
  // Eksiltili sorunun ikinci katmanı: miktar, neden, karşılaştırma, kişi sayısı, kendi kaydı (js/mebraDevamEk.js)
  // Yaşını ya da hamileliğini az önce söylediyse kilo verme hızı, açlık ve kalori hedefi anlatılmaz (sonraki sözlerde de)
  if (!guvenli(ham) && (b.sozler || []).length && /(kilo|zayifla|incel|yag yak|ne kadar hizli|hizlica|kac kalori (al|ye)|kalori (hedef|acig|kis)|diyet|oruc|detoks|ac kal|ogun atla)/.test(n) && !/kilo al(mak|sam|abil|may)|\d kilo (elma|et|kiyma|sut)/.test(n)) {
    const son = b.sozler.filter((x) => (b.sayac || 0) - x.s <= 5).map((x) => sadelestirZ(x.m)).join(' | '); const kucuk = /(^| )(1[0-7]|[89]) yas(indayim|im|imdayim)( |$)/.test(son); const gebe = !kucuk && /(^| )(hamileyim|gebeyim|emziriyorum|hamilelik(te|teyim)|bebek bekliyorum)( |$)/.test(son);
    if ((kucuk || gebe) && ham.niyet !== 'hamile' && !(ham.niyet === 'danisma' && /18 yaş/.test(ham.metin))) return ver(yeni(kucuk ? '18 yaşından küçük olduğun için kilo verme hızı, açlık süresi ya da kalori hedefi söylemiyorum; bedenin hâlâ büyüyor. Boyuna ve yaşına göre neyin iyi olduğunu çocuk doktorun ya da aile hekimin söyler, ailenle birlikte sorun. Sen bugün şekerli içeceği suyla değiştir ve sevdiğin bir hareketi yap, bu yeter.' : 'Hamilelikte ve emzirirken kilo vermeye ya da aç kalmaya çalışılmaz, bu yüzden hız ve kalori hedefi söylemiyorum. Bu dönemde ne kadar kilo değişiminin iyi olduğunu boyuna ve haftana göre doktorun ya da ebenin söyler. İstersen sana doyurucu ve güvenli bir öğün önereyim.', { niyet: 'danisma', adimlar: ['Az önce söylediğini hesaba kattım'], ciplar: kucuk ? ['Hangi hareketi yapayım?', 'Okulda ne yesem?'] : ['Bana bir öğün öner', 'Hamilelikte hangi balık yenir?'] })); }
  if (hz && !bagli && !guvenli(ham) && (b.sozler || []).length) { const k = konuCevabi(n, b.sozler.filter((x) => (b.sayac || 0) - x.s <= 3).map((x) => sadelestirZ(x.m)), { uzgun: true }); if (k && k.yon !== 'devam') return ver(yeni(k.metin, { niyet: 'gundelik', tepki: 'yumusak', gd: b.gd || undefined })); }
  if (!hz && !(b.komutBek || b.akis || b.gorusme || b.rutin || b.bilmece || b.krizSon || b.hediye)) {
    const bugun = anahtar(sec.simdi || new Date()); if (/^(sen |yani |peki )*(gercek(ten)? )?(bir )?(insan|robot|yapay zeka|bot|makine|gercek insan|gercek biri) ?(misin|mi|musun|misiniz)( sen| yoksa [a-z ]+)?$/.test(n) && !['gercekMisin', 'yapayZeka'].includes(ham.niyet)) { const c = ic(metin, s, b, { ...sec, yonelt: { niyet: 'gercekMisin' } }); if (c?.niyet === 'gercekMisin') return ver(c); }
    const k0 = kendiEk(n, s, bugun); if (k0) return ver(yeni(k0.metin, { niyet: k0.niyet, adimlar: ['Kayıtlarına baktım'] }));
    const taze = (b.sozler || []).filter((x) => (b.sayac || 0) - x.s <= 3); const f0 = b.cer && (b.sayac || 0) - b.cer.s <= 3 ? b.cer : null;
    // Konu ve yön tablosu: konu önceki sözden, yön bu sözden (js/mebraKonu.js)
    const zayif = ['gundelik', 'netlestir', 'bilinmeyen', 'belirsiz', 'uygulamaSec', 'iyiMisin'].includes(ham.niyet); const konuVer = () => { if (['eylem', 'yazKayit', 'komut', 'onay', 'sorgu', 'mutfakTarif', 'mutfakAdim', 'kendiVerin', 'yonlendir'].includes(ham.niyet) && !(ham.niyet === 'kendiVerin' && kel <= 5)) return null; const k = konuCevabi(n, taze.map((x) => sadelestirZ(x.m)), { sohbet: ham.niyet === 'gundelik', uzgun: !!hz, zayif }); if (!k || (b.sonlar || []).includes(k.metin.slice(0, 80))) return null; if (!zayif && (k.puan < 0.6 || k.tek || (k.tur === 'durum' && ham.niyet === 'danisma'))) return null; return ver(yeni(k.metin, { niyet: k.tur === 'durum' ? 'gundelik' : 'danisma', tepki: k.tur === 'durum' && !hz ? 'mutlu' : null, adimlar: ['Az önceki konuya döndüm', 'Sorduğun kısmı buldum'], ...(k.tur === 'durum' ? { gd: { ...(b.gd || { id: null, grup: 'kisa', ton: 'n', gecmis: [], agir: 0, tur: 0 }), yas: 0, sr: 0 } } : {}) }), { cer: f0 }); };
    { const kd = taze.length && /(hamile|gebe|emzir|yasindayim|yasim|diyabet|sekerim var|seker hasta|insulin)/.test(taze.map((x) => sadelestirZ(x.m)).join(' ')) ? konuCevabi(n, taze.map((x) => sadelestirZ(x.m)), {}) : null; if (kd && ['gebe', 'cocuk', 'seker'].includes(kd.yon)) { const c = konuVer(); if (c) return c; } }
    const r = taze.length && !['eylem', 'onay', 'alerji'].includes(ham.niyet) ? tamamlaEk(metin, f0, { ham: ham.niyet, once: taze.at(-1).m, onceler: taze.map((x) => x.m), cevap: (b.sonlar || []).at(-1), kart: b.kart || null, tarifAcik: !!b.mf?.k, tarifAd: b.mf?.k ? tarifBilgi(b.mf.k)?.ad || null : null, s, bugun }) : null;
    if (r?.hazir) return ver(yeni(r.hazir.metin, { niyet: r.hazir.niyet, adimlar: ['Kayıtlarına baktım'] }), { cer: f0 });
    if (r?.kart) { const c = ic(r.q, s, b, sec); if (c?.metin && !SOR.has(c.niyet)) return ver(c, { q: r.q }); }
    else if (r) { const d = devamCevabi(r, (q) => { const bb = { ...b, gd: null, ...(r.kartsiz ? { kart: null } : {}), ...(r.tarifTaze ? { mf: null } : {}), ...(r.temiz ? { dk: null, dn: null } : {}) }; return (r.tarifTaze ? null : adla(q, bb)) || ic(q, s, bb, sec); }, () => null); if (d?.c) return ver(r.bas ? { ...d.c, metin: `${r.bas} ${d.c.metin}` } : d.c, { q: d.q, cer: d.f || f0 }); if (d?.m) return ver(yeni(d.m, { niyet: r.tepki ? 'gundelik' : 'danisma', tepki: r.tepki || null, adimlar: ['Az önceki sözüne baktım'], ...(r.tepki ? { gd: { ...(b.gd || { id: null, grup: 'kisa', ton: 'n', gecmis: [], agir: 0, tur: 0 }), yas: 0, sr: 0 } } : {}) }), { cer: r.f || f0 }); }
    konuSonra = konuVer;
    // Ekran sorusunun devamı ("boyumu yanlış girmişim", "nereden düzeltiyoruz"): iki söz birlikte okunur
    const o1 = taze.at(-1); if (!r && o1 && !f0?.hareket && !f0?.yemek && (b.sayac || 0) - o1.s <= 1 && kel <= 7 && gunSoru(n) && !b.kart && ['uygulama', 'uygulamaSec', 'gundelik', 'netlestir', 'bilinmeyen', 'belirsiz', 'kendiVerin'].includes(ham.niyet) && (o1.u || EKRAN_SOZ.test(sadelestirZ(o1.m)) || /(^| )(saat|bileklik|telefon|uygulama|barkod|bildirim|hesap|tarif)[a-z]*( |$)/.test(sadelestirZ(o1.m)))) { const q = `${o1.m.replace(/[.?!]+\s*$/, '')} ${metin}`; const c = ic(q, s, { ...b, gd: null }, sec); if (c.niyet === 'uygulama' && !(b.sonlar || []).includes(c.metin.slice(0, 80)) && c.metin !== ham.metin) { const p1 = tahmin(metin, 1)[0]?.p || 0, p2 = tahmin(q, 1)[0]?.p || 0; if (p2 >= p1 * 0.9 || ham.niyet !== 'uygulama' || (b.sonlar || []).includes(ham.metin.slice(0, 80))) return ver(c, { q }); } }
  }
  // Eksiltili soru: "peki ya akşam", "onun yerine", "kaç kalori peki", "bunu nasıl yaparım" önceki sözün çerçevesiyle tam soruya çevrilir (js/mebraDevam.js)
  if (!hz && ham.niyet !== 'icecekCifti' && !bagliDisi && !b.mf?.k && (!['yazKayit', 'komut', 'onay'].includes(ham.niyet) || (b.kart && KARTTA.test(n) && kel <= 6)) && !/^(mutfak|pisir)/.test(ham.niyet) && !(ham.w?.tip === 'besin' && b.mf?.tip === 'besin' && /(^| )(protein[a-z]*|seker[a-z]*|tuz[a-z]*|yagi|lifi|\d+ ?gram[a-z]*)( |$)/.test(n) && !besinAdi(metin.replace(/(şeker|seker|tuz|yağ|yag|protein)\S*/giu, '')))) {
    const son = b.cer && (b.sayac || 0) - b.cer.s <= 4 ? b.cer : null; const cer0 = cerSec(n, son, (b.cerler || []).filter((x) => (b.sayac || 0) - x.s <= 6)); const cer = cer0 ? { ...cer0, uzun: [...(b.cerler || []).filter((x) => (b.sayac || 0) - x.s <= 3), son].filter(Boolean).map((x) => x.soz).join(' ') } : null;
    if (ham.niyet === 'kacKalori' && /(kalori|kcal)[a-z]* (yaktim|yakmisim|harcadim)/.test(n) && !KISI_DISI.test(n)) { const q = `${n.match(/(dün|dun|bugün|bugun|bu hafta|geçen hafta|gecen hafta|bu ay)/)?.[0] || 'bugün'} ne kadar egzersiz yaptım`; const c = ic(q, s, { ...b, gd: null }, sec); if (c.niyet === 'kendiVerin') return ver(c, { q, cer: cerceve(metin) }); }
    if (/(^| )kac kilo(yum|dayim)( |$)/.test(n) && ham.niyet !== 'kiloTrend') { const c = ic('Kilom kaç', s, { ...b, gd: null }, sec); if (c.niyet === 'kiloTrend') return ver(c, { q: 'Kilom kaç' }); }
    if (/(^| )(boy kilo (indeks|endeks|oran)|vki|bki|(vucut|beden) kitle (indeks|endeks))[a-z]*( |$)/.test(n) && /(kac|ne)( |$)/.test(n) && !/ne demek|nedir/.test(n)) { const c = ic('Beden kitle indeksim kaç', s, { ...b, gd: null }, sec); if (c.niyet === 'kendiVerin') return ver(c, { q: 'Beden kitle indeksim kaç' }); }
    if (/^(bir |1 )?acma (kac (kalori|kcal)|kalorisi( ne| kac)?|ne kadar kalori)$/.test(n)) { const c = ic('1 açma kaç kalori', s, { ...b, gd: null }, sec); if (c.niyet === 'urunBilgi') return ver(c, { q: 'açma kaç kalori' }); }
    // Aynı konunun başka yanı: adaylardan önceki soruyla sözcük ya da konu ailesi paylaşan ve sorulan yana en uyanı
    const konuDevami = () => { const q0 = cer?.soz || ''; const o0 = b.iz?.findLast?.((x) => sadelestirZ(x.q).includes(q0)) || sonIz; const k0 = cer?.yemek || cer?.genel ? kokler(sadelestirZ((cer.yemek || []).join(' ')) || q0) : kokler(q0); if (!k0.length) return null; const aile = o0?.konu ? `n:dn-${o0.konu}.` : null; let en = null;
      const YAN = [[/neden|niye|nicin|sebeb/, /(çünkü|nedeni|neden|sebep|bu yüzden|sayesinde|etkile|artır|azalt)/i, 1.6], [/zarar|yan etki/, /(zarar|fazla|dikkat|abart|yan etki)/i, 1.8], [/kim(ler|e)?( |$)|uygun/, /(gebe|hamile|diyabet|hasta|çocuk|uygun değil|ilaç)/i, 2.2], [/ne zaman|hangi saat/, /(sabah|akşam|saat|önce|sonra|öğle)/i, 1.5], [/kac|ne kadar|siklik/, /\d|bir avuç|iki |üç |dört /, 1.5]].find(([re]) => re.test(n));
      const LT = tahmin(`${q0} ${metin}`, 40); if (/(yara[a-z]*|fayda[a-z]*|gereg[a-z]*)( |$)/.test(n)) LT.push(...tahmin(`${q0.split(' ').slice(0, 2).join(' ')} faydası`, 5).map((x) => ({ e: x.e, p: x.p * 0.4 })));
      for (const { e, p } of LT) { if (p < 0.03 || !/^(bilgi:|n:dn-)/.test(e) || iz.some((x) => x.e === e)) continue; const y = konuyuAc(e, s, { ...b, gd: null }, n); if (!y?.metin || (b.sonlar || []).includes(y.metin.slice(0, 80))) continue; const ay = aile && e.startsWith(aile); const or = ortak(k0, y.metin); if (!ay && !or) continue; const pu = p * (ay ? 1.3 : 1) * (or ? 1 + 0.4 * or : 1) * (YAN && YAN[1].test(y.metin) ? YAN[2] : 1); if (!en || pu > en.pu) en = { pu, y, e }; }
      if (en && en.pu >= 0.09) return { c: yeni(en.y.metin, { ...en.y, adimlar: ['Az önceki konuya döndüm', 'Sorduğun kısmı buldum'] }), q: `${q0} ${metin}`, e: en.e };
      const eb = iz.map((x) => x.e).filter((e) => e?.startsWith('bilgi:')).at(-1); const c2 = eb && ortak(k0, konuyuAc(eb, s, { ...b, gd: null }, n)?.metin || '') ? konununCumlesi(eb.slice(6), n) : null; if (c2?.metin && !(b.sonlar || []).some((x) => x.includes(c2.metin.slice(0, 40)))) return { c: yeni(c2.metin, { ...c2 }), q: `${q0} ${metin}`, e: eb };
      return sonIz && izYas <= 2 ? { c: yeni(X('bukadar', G.bukadar)), q: sonIz.q } : null; };
    const r = tamamla(metin, cer, { tarif: b.cerTarif || null }); const d = r && devamCevabi(r, (q) => { const bb = { ...b, gd: null, ...(r.temiz ? { dk: null, dn: null } : {}) }; return adla(q, bb) || ic(q, s, bb, sec); }, konuDevami); if (d?.c) return ver(d.c, { q: d.q, cer: d.f || cer, ...(d.e ? { e: d.e } : {}) });
    if (d?.m) return ver(yeni(d.m, { niyet: r.sor ? 'netlestir' : 'danisma', adimlar: ['Az önceki sözüne baktım'] }), { cer: r.f || cer });
    // Birlikte okuma: söz tek başına bir konu göstermiyor ama önceki sözle birlikte açıkça bir konuyu soruyorsa o konu anlatılır
    if (!r && cer?.soz && (b.sayac || 0) - cer.s <= (cer === son ? 2 : 6) && kel <= 9 && !SAGLIK.test(n) && !hz && !['eylem', 'mutfakAdim'].includes(ham.niyet) && (gunSoru(n) || /[?]\s*$/.test(metin)) && !EKRAN_SOZ.test(n) && !/(^| )(su|adim|uyku|kilo|kilom|protein|kalori hedef)[a-z]*( |$)/.test(n)) {
      const t1 = tahmin(metin, 40); if ((t1[0]?.p || 0) < 0.45) { const q0 = cer.soz; const k0 = kokler(q0); const x = tahmin(`${q0} ${metin}`, 3).find(({ e, p }) => /^(bilgi:|n:dn-)/.test(e) && p >= 0.3 && p > (t1.find((z) => z.e === e)?.p || 0) + 0.15 && !iz.some((z) => z.e === e));
        if (x && k0.length) { const y = konuyuAc(x.e, s, { ...b, gd: null }, n); if (y?.metin && ortak(k0, y.metin) && !(b.sonlar || []).includes(y.metin.slice(0, 80))) return ver(yeni(y.metin, { ...y, adimlar: ['Az önceki konuya döndüm', 'Sorduğun kısmı buldum'] }), { q: `${q0} ${metin}`, e: x.e }); } } }
    // Yiyecek ya da hareket konuşulurken sorulan söz sohbet lafıyla geçiştirilmez: aynı konunun uygun yanı, yoksa bilmediğini söyler
    if (!r && cer?.soz && (cer.yemek || cer.hareket || cer.genel || cer.oner) && (b.sayac || 0) - cer.s <= 2 && kel <= 8 && !(b.gd && b.gd.yas <= 0) && ['gundelik', 'bilinmeyen', 'belirsiz'].includes(ham.niyet) && gunSoru(n) && !EKRAN_SOZ.test(n) && !hz) { const g = gunAra(metin, null); if (g && g.ham < 0.5 && g.guv.t < 0.3) { const d2 = konuDevami(); if (d2?.c) return ver(d2.c, { q: d2.q, cer, ...(d2.e ? { e: d2.e } : {}) }); } }
  }
  if (konuSonra) { const c = konuSonra(); if (c) return c; }
  if ((guvenli(ham) && !besinKalori) || !n || (bagli && !(b.kart && !b.akis && !b.gorusme && ['bilinmeyen', 'belirsiz'].includes(ham.niyet)))) return ver(ham);
  // Kendi sayısı: "kaç kalorim kaldı", "hedefime ne zaman varırım", "üç ay sonra kaç kilo olurum"
  const verin = (y) => ver(ic(metin, s, b, { ...sec, yonelt: y })); const t0 = tahmin(metin, 1)[0] || { e: '', p: 0 }; const ACIK = !['eylem', 'yazKayit', 'komut', 'onay', 'sorgu'].includes(ham.niyet);
  if (ACIK && !KISI_DISI.test(n) && !SAGLIK.test(n)) {
    if (/(kesin|net|tam) (bir )?(rakam|sayi|tarih|gun|cevap)/.test(n) && sonIz && izYas <= 2 && /kilo|hedef|ne zaman/.test(sadelestirZ(sonIz.q))) return ver(yeni(X('kesin', G.kesin)), { q: sonIz.q });
    const il = n.match(ILERI_KILO); if (il) { const k = +il[2] || SAYI[il[2]]; return verin({ niyet: 'ileriKilo', hafta: il[3] === 'ay' ? Math.round(k * 4.35) : k, sure: `${il[2] === 'uc' ? 'üç' : il[2] === 'dort' ? 'dört' : il[2] === 'bes' ? 'beş' : il[2] === 'alti' ? 'altı' : il[2]} ${il[3]}` }); }
    const hz = n.match(HEDEF_NE_ZAMAN); const sy = n.match(/(^| )(\d{2,3})( |$)/)?.[2]; if ((hz || (t0.e === 'n:hedefTarih' && t0.p >= 0.5)) && !(ham.niyet === 'kendiVerin' && /kald[iı]/.test(n) && !/ne zaman/.test(n)) && (!sy || +sy === Math.round(s.profil.hedefKilo || 0)) && !EKRAN_SOZ.test(n) && !/(kac kilo ver|ne kadar ver|(haftada|ayda) (kac|ne))/.test(n)) return verin({ niyet: 'hedefTarih' });
    if (/(hedef|sinir|limit)[a-z]*( [a-z]+)? (alt|ust|icin)[a-z]*( [a-z]+)? ?(miyim|mi|misim)( |$)/.test(n) && !EKRAN_SOZ.test(n)) return verin({ niyet: 'kalanKalori' });
    if (['uygulama', 'netlestir', 'bilinmeyen', 'belirsiz', 'uygulamaSec', 'gundelik'].includes(ham.niyet) && t0.p >= (VERIN[t0.e] || 9) && !EKRAN_SOZ.test(n) && !(t0.e === 's-protein' && b.degerAd && izYas <= 1 && kel <= 4 && !/(bugun|yedim|aldim|kaldi|hedef)/.test(n))) return verin({ niyet: t0.e === 's-protein' ? 'protein' : t0.e.slice(2) });
  }
  if (bagli) return ver(ham);
  // Besin değeri: "akşama mercimek var, kaç kalori", ardından "peki cevizin", "muzun"; hangi değerin sorulduğu önceki sözden gelir
  { const DEGER = [['karbonhidrat', /karbon/], ['protein', /protein/], ['yağ', /(^| )yag(i|dan)?( |$)/], ['lif', /(^| )lif/]]; const KAL = /(^| )(kalori|kcal)[a-z]*( |$)/; const eskiSoz = b.degerSor || null;
    const buSoz = DEGER.find(([, re]) => re.test(n) && /(^| )(kac|ne kadar|var mi|dedim)( |$)/.test(n))?.[0] || (KAL.test(n) && /(^| )(kac|ne kadar|kalorisi|kalorili[a-z]*)( |$)/.test(n) ? 'kalori' : null);
    let l = []; try { l = besinKalemleri(metin); } catch { l = []; } const tek0 = l.length === 1 ? l[0].ad.replace(/ \(.*\)$/, '') : null; const tek = tek0 && /^(protein|lif|yağ|kalori)/i.test(tek0) && !/(tozu|bar|cikolata|pudra)/.test(n) ? null : tek0; const KENDI_KAL = /(kald[iı]|kaldi|hakkim|yerim|yedim|aldim|yakt|yakar|hedef|gunluk|gunde|toplam)/;
    if ((ACIK || (ham.niyet === 'sorgu' && buSoz === 'kalori')) && !['kacKalori', 'urunBilgi', 'tarifDetay', 'uygulama'].includes(ham.niyet) && buSoz && tek && !KENDI_KAL.test(n)) { const c = ic(buSoz === 'kalori' ? `${tek} kaç kalori` : `${tek} kaç gram ${buSoz} var`, s, { ...b, gd: null }, sec); if (c.niyet === 'urunBilgi') return ver(c, { degerSor: buSoz, degerAd: tek }); }
    if (!buSoz && eskiSoz && kel <= 4 && tek && (!['eylem', 'yazKayit', 'urunBilgi', 'kacKalori'].includes(ham.niyet) || (ham.niyet === 'yazKayit' && /[iu]n( mi| ya)?$/.test(n))) && !/(yedim|ekle|yaz)/.test(n)) { const c = ic(eskiSoz === 'kalori' ? `${tek} kaç kalori` : `${tek} kaç gram ${eskiSoz} var`, s, { ...b, gd: null }, sec); if (c.niyet === 'urunBilgi') return ver(c, { degerSor: eskiSoz, degerAd: tek }); }
    // "o kaç protein", "protein değeri ne": az önce söylenen besin sorulur
    if (buSoz && !tek && b.degerAd && izYas <= 1 && kel <= 5 && !KENDI_KAL.test(n) && !KISI_DISI.test(n.replace(/onun/, '')) && !/(^| )(bugun|hafta|dun|ihtiyac[a-z]*|almaliyim|adim)( |$)/.test(n) && (/(^| )(o|bu|onun|bunun|onda|bunda|peki|icinde)( |$)/.test(n) || kel <= 2)) { const c = ic(buSoz === 'kalori' ? `${b.degerAd} kaç kalori` : `${b.degerAd} kaç gram ${buSoz} var`, s, { ...b, gd: null }, sec); if (c.niyet === 'urunBilgi') return ver(c, { degerSor: buSoz, degerAd: b.degerAd }); }
    if (tek && buSoz) degerAd = tek;
    if (buSoz) deger = buSoz; }
  if (/(^| )(sebze|meyve|yesillik)[a-z]*( [a-z]+){0,3} (yedim mi|yemis miyim|yedim|yemisim|tamam mi)( |$)|(kac porsiyon|ne kadar) (sebze|meyve)( [a-z]+)? (yedim|yemisim)/.test(n) && gunSoru(n) && !/(dun|hafta|ay |once)/.test(n) && ACIK) return verin({ niyet: 'sebzeBugun' });
  if (/kac (kalori|kcal)|ne kadar yak/.test(n) && (/(^| )adim[a-z]*/.test(n) && /yak|eder|yapar/.test(n) || (ham.niyet === 'kacKalori' && !/\d/.test(n) && kel <= 5 && sonIz && izYas <= 2 && /adim|yuru/.test(sadelestirZ(sonIz.q)))) && !KISI_DISI.test(n) && !/1000|1\.000|bin adim/.test(n)) return verin({ niyet: 'adimKalori' });
  { const m = /(en cok|en fazla|en yuksek) (hangi gun|yedigim gun|kalori[a-z]* gun)|hangi gun( [a-z]+)? (en )?(cok|fazla) (ye|kac)/.test(n) ? `${/gecen hafta/.test(n) ? 'Geçen hafta' : /(^| )ay|son 30/.test(n) ? 'Bu ay' : 'Bu hafta'} en yüksek kalorili günüm hangisi` : null; if (m && ham.niyet !== 'sorgu') { const c = ic(m, s, b, sec); if (c.niyet === 'sorgu') return ver(c, { q: metin }); } }
  if (!SAGLIK.test(n) && bilemem(n) === 'goremem' && !['eylem', 'yazKayit', 'kendiVerin'].includes(ham.niyet)) return ver(yeni(X('bl-goremem', G.goremem), { niyet: 'bilemem', tepki: 'mutlu', gd: { ...(b.gd || { id: null, grup: 'kisa', ton: 'n', gecmis: [], agir: 0, tur: 0 }), yas: 0 } }));
  // Kendi yeri olan sohbet sözü: lakap, isim, "konuyu sen seç", "hatırlıyor musun" (genel.once)
  { ONCE ||= (gundelikGenel().once || []).map((x) => ({ ...x, re: new RegExp(x.k) })); const saka0 = s.mebra?.saka !== false;
    const o = kel <= 12 && !['eylem', 'yazKayit'].includes(ham.niyet) && !(/(^| )(kcal|kalori|kilo|adim|hedef|protein|su)[a-z]*( |$)/.test(n) && ['kendiVerin', 'kalanKalori', 'sorgu', 'hedefTarih', 'su'].includes(ham.niyet)) ? ONCE.find((x) => (x.after ? b.once === x.after : true) && x.re.test(n)) : null;
    if (o) { const l = saka0 ? o.c : o.c.filter((t) => !EMOJI.test(t)); return ver(yeni(X(`o-${o.ad}`, l.length ? l : o.c), { niyet: 'gundelik', tepki: o.a ? 'yumusak' : 'mutlu', gd: { ...(b.gd || { id: null, grup: 'kisa', ton: 'n', gecmis: [], agir: 0, tur: 0 }), yas: 0, sr: 0 } }), { once: o.ad }); }
    // Oyun ve şakada "bir tane daha", "bu kötüydü": aynı türden yenisi gelir
    if (b.egl && (b.sayac || 0) - b.egl.s <= 2 && kel <= 6 && /(^| )((bi|bir) (tane )?daha|(baska|baskasini|yenisini)( |$)|temel(li)? olsun|kotuydu|olmadi bu|begenmedim|daha komik)/.test(n)) { const c = ic(/temel|fikra/.test(n) ? 'Fıkra anlat' : b.egl.q, s, b, sec); return ver(/kotu|olmadi|begenmedi/.test(n) ? { ...c, metin: `Tamam, telafi ediyorum. ${c.metin}` } : c); } }
  const dene = (q, esik = 0.3) => { let c; try { c = ic(q, s, { ...b, gd: null }, sec); } catch { return null; } if (c.niyet === 'urunBilgi' && !guvenli(c)) return (b.sonlar || []).includes(c.metin.slice(0, 80)) ? null : c; if (guvenli(c) || SOR.has(c.niyet) || c.w?.tip === 'eylemOnay' || c.w?.tip === 'yazKayit' || !BILGI.has(c.niyet) || (c.niyet === 'uygulama' && !EKRAN_SOZ.test(sadelestirZ(q)))) return null; const u = uyum(q, c); if (BAK.has(c.niyet) && !(u.p >= esik || (u.o >= 2 && u.p >= 0.08))) return null; return (b.sonlar || []).includes(c.metin.slice(0, 80)) ? null : c; };
  const konuDene = (q) => { const t = tahmin(q, 1)[0]; if (!t || t.p < 0.4 || !/^(bilgi:|n:dn-)/.test(t.e)) return null; const y = konuyuAc(t.e, s, { ...b, gd: null }, sadelestirZ(q)); return y?.metin ? yeni(y.metin, { ...y }) : null; };
  // Devam sorusu: tek başına ve önceki soruyla birlikte okunur; ikisinin birlikte gösterdiği, daha önce anlatılmamış konu seçilir
  const verilen = new Set(iz.map((x) => x.e).filter(Boolean));
  const sec2 = (q0) => {
    const t1 = tahmin(metin, 30); const t2 = tahmin(`${q0} ${metin}`, 30); const top = new Map(); let disi = 0;
    for (const [t, w] of [[t1, kokler(n).length >= 2 ? 1 : 0.35], [t2, 1]]) for (const { e, p } of t) { if (/^(n:dn-|bilgi:)/.test(e)) top.set(e, (top.get(e) || 0) + p * w * (sonIz?.konu && e.startsWith(`n:dn-${sonIz.konu}.`) ? 1.7 : 1)); else if (t === t1) disi = Math.max(disi, p); }
    const l = [...top].filter(([e]) => (t2.find((x) => x.e === e)?.p || 0) >= 0.04).sort((x, y) => y[1] - x[1]); const yeniKonu = l.find(([e]) => !verilen.has(e)); const eski = l.find(([e]) => verilen.has(e));
    return { yeni: yeniKonu && yeniKonu[1] >= ESIK_DEVAM && yeniKonu[1] > disi ? yeniKonu[0] : null, belki: yeniKonu && yeniKonu[1] >= 0.13 && yeniKonu[1] > disi * 0.7 ? yeniKonu[0] : null, eski: eski && eski[1] >= 0.35 ? eski[0] : null };
  };
  const onle = (on, c) => ({ ...c, metin: `${on} ${c.metin}` });
  const acikGd = b.gd && b.gd.yas <= 1; const saka = s.mebra?.saka !== false;

  // Bir önceki söz yalnız "öyle demedim" idiyse bu söz onun doğrusudur
  const onceki = b.duzelt && sonIz ? sonIz : null;
  // 1. Düzeltme
  if (DUZELT.test(n) || (sonIz && izYas <= 2 && (ICIN_DEDIM.test(n) || DEGIL.test(n) || (YALIN_DEGIL.test(n) && kel <= 5)) && !['kendiVerin', 'eylem', 'yazKayit'].includes(ham.niyet))) {
    const q0 = sonIz && izYas <= 3 ? sonIz.q : null; let kalan = null; let at = null;
    const d = n.match(DEGIL); const i = n.replace(/^(hayir )?(yanlis anla[a-z]*|(oyle|onu|bunu) (demedim|sormadim|demiyorum|sormuyorum)) /, '').match(ICIN_DEDIM);
    if (d) { at = d[2]; kalan = d[5].replace(/ (dedim|diyorum|diyom|sordum|soruyorum|soruyom)( ben| ya| ki)?$/, ''); } else if (i && !/(oyle|onu|bunu)$/.test(i[2])) kalan = i[2]; else kalan = n.replace(DUZELT, ' ').replace(/ (dedim|diyorum|diyom|sordum|soruyorum|soruyom|kastettim|demek istedim)( ben| ya| ki)?$/, '').replace(/(^| )(hayir|yok|ya|yo|ben|sen|galiba|hala|kusura bakma|lan|aloo+)( |$)/g, ' ').trim();
    const kk = kokler(kalan || '');
    if (kk.length && q0) {
      const atK = at ? kokler(at) : []; const eski = sadelestirZ(q0).split(' ').filter((w) => !atK.some((x) => w.startsWith(x)) && !(!at && kk.some((x) => w.startsWith(x)))).join(' ');
      const c = (kk.length >= 3 && dene(kalan, 0.4)) || (b.degerSor && dene(`${kalan} ${eski}`)) || dene(`${eski} ${kalan}`) || dene(`${kalan} ${eski}`) || (kk.length >= 2 && dene(kalan, 0.35)) || konuDene(kalan); if (c) return ver(onle(X('duzeldi', G.duzeldi), c), { q: `${eski} ${kalan}` });
    } else if (kk.length >= 2) { const c = dene(kalan, 0.4); if (c) return ver(onle(X('duzeldi', G.duzeldi), c), { q: kalan }); }
    if (kk.length && acikGd && !q0) { const z = sohbetSurdur({ b, metin: kalan, kesin: true, sec: (ad, l) => X(ad, l), saka }); if (z) return ver(onle(X('duzeldi', G.duzeldi), yeni(z.metin, { ...z, metin: z.metin }))); }
    if (DUZELT.test(n) || !kk.length) return ver(yeni(q0 && !acikGd ? X('duzelt', G.duzelt).replace('{q}', sonIz.g) : X('duzeltSohbet', G.duzeltSohbet), { niyet: 'yanlisAnlama', tepki: 'yumusak', ...(acikGd ? { gd: { ...b.gd, yas: 0 } } : {}) }), { duzelt: true });
    if (q0 && kk.length) return ver(yeni(X('netles', G.netlesKonu).replace('{q}', kalan)), { q: `${q0} ${kalan}` });
  }
  if (onceki && kel <= 12) { const c = (kokler(n).length >= 3 && dene(metin, 0.4)) || dene(`${onceki.q} ${metin}`) || null; if (c) return ver(onle(X('duzeldi', G.duzeldi), c), { q: metin }); }

  // 2. Dönüş
  const ara = izYas >= 2; // son konudan sonra araya başka söz girdi, o konuya da dönülebilir
  if (DON.test(n) && iz.length > (ara ? 0 : 1)) {
    const kalan = n.replace(DON, ' ').trim(); const k = kokler(kalan); const l = (ara ? iz.slice() : iz.slice(0, -1)).reverse(); let en = null; for (const x of l) { const o = k.filter((y) => x.k.some((z) => z.startsWith(y) || y.startsWith(z))).length; if (o && (!en || o > en.o)) en = { x, o }; }
    const x = en?.x || (/(^| )(ha |hah |bak )?o (konu|mesele|is)|demin|az once|bastaki|ilk/.test(n) ? l[0] : null);
    if (x) { const ek = k.filter((y) => !x.k.some((z) => z.startsWith(y) || y.startsWith(z))); const c = (gunSoru(kalan) && kalan.split(' ').length >= 3 && dene(kalan, 0.3)) || (ek.length || gunSoru(kalan) ? dene(`${x.q} ${kalan}`, 0.25) : null); if (c) return ver(onle(X('donus', G.donus), c), { q: `${x.q} ${kalan}` }); if (!gunSoru(kalan)) return ver(yeni(X('donusSor', G.donusSor).replace('{q}', x.g), { ciplar: [] }), { q: x.q }); }
  }

  // "İki dilim yedim pişmanım", "yarın napayım": soru az önce yenenle ilgilidir
  if (kel <= 4 && /(napayim|ne yapayim|napicam|ne yapmaliyim|ne yapsam)$/.test(n) && ['gundelik', 'bugunNe', 'uygulama', ...SOR].includes(ham.niyet) && /(yedim|yemisim|kacirdim|kacamak|pisman[a-z]* .*(ye|ic)|tatli|pizza|hamburger)/.test(sadelestirZ(b.sonMetin || ''))) { const c = dene('Dün fazla yedim, bugün ne yapmalıyım?', 0.2) || konuDene('dün çok yedim bugün ne yapmalıyım'); if (c) return ver(c, { q: `${b.sonMetin} ${metin}` }); }
  // Üzgün bir sohbetin içinde "ne yapacağım bilmiyorum" beslenme planı sorusu değildir
  if (acikGd && (b.gd.agir || b.gd.ton === '-') && ['danisma', 'bilgi', 'uygulama', 'bugunNe', ...SOR].includes(ham.niyet) && /(ne|nasil) (yapaca[gk]|yapca[gk]|yapica[gk]|edece[gk]|olaca[gk])[a-z]*|napca[a-z]*|bilmiyorum|bilmiyom|bilemiyorum/.test(n) && !YEME_SOZ.test(n) && !SAGLIK.test(n) && !EKRAN_SOZ.test(n)) return ver(yeni(X('caresiz', G.caresiz), { niyet: 'gundelik', tepki: 'yumusak', gd: { ...b.gd, yas: 0 } }));

  // Sohbette "çiçek mi çikolata mı": birini seçer, kalori anlatmaz
  { const m = metin.trim().match(/^(?:sence |peki |acaba )?(.{2,24}?) m[ıiuü],? (.{2,24}?) m[ıiuü](?: \S+){0,3}[ ?.!]*$/iu); if (m && (acikGd || ham.niyet === 'gundelik') && !hz && !YEME_SOZ.test(n) && !SAGLIK.test(n) && !EKRAN_SOZ.test(n) && !guvenli(ham) && bilemem(n) !== 'goremem' && ['danisma', 'bilgi', 'gundelik', 'karsilastir', 'uygulama', ...SOR].includes(ham.niyet) && !/(^| )(iyi|kotu|gercek|dogru|var|ciddi)$/.test(sadelestirZ(m[1]))) { const k = (b.sayac || 0) % 2 ? m[1] : m[2]; return ver(yeni(X('sectim', G.sectim).replace('{x}', k.toLocaleLowerCase('tr')), { niyet: 'gundelik', tepki: 'mutlu', gd: { ...(b.gd || ham.baglam?.gd), yas: 0, sr: 0 } })); } }
  // 3. Bilemeyeceği şey
  const bl = SAGLIK.test(n) ? null : bilemem(n); if (bl && !['kendiVerin', 'eylem', 'yazKayit', 'sorgu'].includes(ham.niyet) && !(BILGI.has(ham.niyet) && uygun(uyum(metin, ham)) && uyum(metin, ham).p > 0.5)) return ver(yeni(X(`bl-${bl}`, G[bl]), { niyet: 'bilemem', tepki: 'mutlu', gd: { ...(b.gd || { id: null, grup: 'kisa', ton: 'n', gecmis: [], agir: 0, tur: 0 }), yas: 0 } }));

  // 4. Sohbet sözüne verilmiş ekran, kayıt ya da bilgi cevabı: söz sohbetse sohbet sürer
  const gs = gunAra(metin, acikGd ? b.gd : null); const tr = turBul(metin, b.sonMetin || '');
  const bilgiPay = tahmin(metin, 10).reduce((x, y) => x + (/^(bilgi:|n:dn-)/.test(y.e) ? y.p : 0), 0);
  if (gs && tr && SOHBETE.has(ham.niyet) && (acikGd || !(YEME_SOZ.test(n) || bilgiPay > 0.4)) && !SAGLIK.test(n) && !(ham.niyet === 'uygulama' && (uygAra(metin)?.uyg || 0) > 0.97 && uygAra(metin).l[0].p >= 0.8) && gs.guv.t < 0.3 && gs.ham >= (SOR.has(ham.niyet) ? 0.5 : 0.62) && tr.yon < 0.35 && !ISTEK.test(n) && (kel > 1 || iz.length || acikGd) && !((tahmin(metin, 1)[0]?.p || 0) >= 0.6 && /^(bilgi:|n:dn-)/.test(tahmin(metin, 1)[0].e))) {
    const z = sohbetSurdur({ b, metin, kesin: true, sec: (ad, l) => X(ad, l), saka }); if (z) return ver(yeni(z.metin, { ...z }));
  }
  // Kuralın bir sözcükten yakaladığı kendi kaydı ("işte bir kız sürekli yemeğimi soruyor"): başkasını anlatıyorsa sohbettir
  if ((ham.niyet === 'kendiVerin' && /(^| )(bi|bir|su|o) (kiz|adam|cocuk|kadin|oglan|eleman|arkadas)[a-z]*( |$)|(soruyo|diyo|bakiyo|karisiyo)[a-z]*( |$)/.test(n) && !/(^| )(kac|kaldi)( |$)/.test(n)) || (['zafer', 'elestiri'].includes(ham.niyet) && t0.e !== `n:${ham.niyet}` && t0.p > 0.1)) { const z = sohbetSurdur({ b, metin, kesin: true, sec: (ad, l) => X(ad, l), saka }); if (z) return ver(yeni(z.metin, { ...z })); }
  // Sohbet sanılmış bilgi sorusu: "aralıklı oruç nedir", "mercimek kaç kalori"
  if (ham.niyet === 'gundelik' && !acikGd && YEME_SOZ.test(n) && bilgiPay >= 0.7 && t0.p >= 0.5 && /^(bilgi:|n:dn-)/.test(t0.e)) { const e = tahmin(metin, 4).find((x) => x.e.startsWith('n:dn-davet') && x.p >= 0.15)?.e || t0.e; const y = konuyuAc(e, s, { ...b, gd: null }, n); if (y?.metin) return ver(yeni(y.metin, { ...y }), { e }); }
  if (ham.niyet === 'gundelik' && gs && gs.ham < 0.35 && gunSoru(n)) { const c = kel >= 2 ? dene(metin, 0.35) : null; if (c && (c.niyet !== 'uygulama' || EKRAN_SOZ.test(n))) return ver(kisisel(ic, c, n, metin, s, b, sec)); if (t0.p >= 0.45 && /^(bilgi:|n:dn-)/.test(t0.e)) { const y = konuyuAc(t0.e, s, { ...b, gd: null }, n); if (y?.metin) return ver(kisisel(ic, yeni(y.metin, { ...y }), n, metin, s, b, sec), { e: t0.e }); } }
  if (ham.niyet === 'uygulama' && kel === 1 && !EKRAN_SOZ.test(n) && !(uygAra(metin)?.l[0]?.konu.soz || []).some((z) => sadelestirZ(z).includes(n))) return ver(yeni(X('tek', G.tek).replace('{q}', metin.trim().replace(/[.!?]+$/, '')), { ciplar: [] }), { q: metin });
  // "Hızlı kilo vermek neden önerilmez": sebep sorusu ekranı değil konuyu sorar
  if (ham.niyet === 'uygulama' && !EKRAN_SOZ.test(n) && /(^| )(neden|niye|nicin|zararli|onerilmez|sakincali|dogru mu)( |$)/.test(n) && YEME_SOZ.test(n) && bilgiPay >= 0.4 && /^(bilgi:|n:dn-)/.test(t0.e)) { const y = konuyuAc(t0.e, s, { ...b, gd: null }, n); if (y?.metin) return ver(yeni(y.metin, { ...y }), { e: t0.e }); }
  // Anlama modeli bir konudan emin ama cevap başka yerden geldiyse o konu anlatılır
  { const t = tahmin(metin, 1)[0]; if (t && /^(bilgi:|n:dn-)/.test(t.e) && !SAGLIK.test(n) && (gs?.ham < 0.6 || (ham.niyet === 'uygulama' && YEME_SOZ.test(n))) && ((['kendiVerin', ...SOR].includes(ham.niyet) && t.p >= 0.5 && !(ham.niyet === 'kendiVerin' && KENDI_SOR.test(n))) || (ham.niyet === 'kendiVerin' && t.p >= 0.38 && /(guven|hangi|olmali|gerek|yeter mi|faydali)/.test(n)) || (ham.niyet === 'uygulama' && !EKRAN_SOZ.test(n) && ((bilgiPay >= 0.5 && t.p >= 0.25 && (uygAra(metin)?.uyg || 0) < (YEME_SOZ.test(n) ? 0.985 : 0.8)) || (t.p >= 0.8 && (uygAra(metin)?.uyg || 0) < 0.98) || (t.p >= 0.2 && /(ne dersin|ne onerirsin|onerir misin|ne yapayim|napayim|naapayim|iyi gelir|nasil (duzelir|gecer|azalir))/.test(n)) || ((sonIz && izYas <= 2) || acikGd ? t.p >= 0.3 && (uygAra(metin)?.uyg || 0) < 0.93 : t.p >= 0.45 && (uygAra(metin)?.uyg || 0) < 0.6))))) { const y = konuyuAc(t.e, s, { ...b, gd: null }, n); if (y?.metin) return ver(kisisel(ic, yeni(y.metin, { ...y, adimlar: ['Sorunu anladım', 'Bilgilerime baktım'] }), n, metin, s, b, sec), { e: t.e }); } }

  // 5. Cevap söylenene uyuyor mu
  const ayni = (b.sonlar || []).includes(ham.metin.slice(0, 80)) && !ham.w?.tip && !['yazKayit', 'eylem', 'gulme', 'selam'].includes(ham.niyet);
  if (!SAGLIK.test(n) && (sonIz || acikGd || iz.length) && (BAK.has(ham.niyet) || ayni) && !(ham.niyet === 'uygulama' && EKRAN_SOZ.test(n) && !ayni && !DUZELT.test(n))) {
    const u = uyum(metin, ham); if (ham.niyet === 'uygulama' && !EKRAN_SOZ.test(n) && !(b.uyg && izYas <= 1)) { u.p *= kel <= 2 ? 0 : 0.4; u.o = 0; } const ayniKonu = sonIz && izYas <= 2 && ham.danismaKonu && sonIz.konu === ham.danismaKonu.alt?.split('.')[0];
    if (ayni || SOR.has(ham.niyet) || !(uygun(u) || ayniKonu)) {
      const c = sonIz && izYas <= 2 && kel <= 9 && !acikGd ? dene(`${sonIz.q} ${metin}`) : null; if (c) return ver(kisisel(ic, c, n, metin, s, b, sec), { q: `${sonIz.q} ${metin}` });
      if (sonIz && izYas <= 2 && !acikGd && kel <= 12) { const d = sec2(sonIz.q); const e = d.yeni; const y = e ? konuyuAc(e, s, { ...b, gd: null }, n) : null;
        if (y?.metin && !(b.sonlar || []).includes(y.metin.slice(0, 80))) return ver(kisisel(ic, yeni(y.metin, { ...y, adimlar: ['Az önceki konuya döndüm', 'Sorduğun kısmı buldum'] }), n, metin, s, b, sec), { q: `${sonIz.q} ${metin}`, e });
        if (d.eski?.startsWith('bilgi:')) { const c2 = konununCumlesi(d.eski.slice(6), n); if (c2?.metin && !(b.sonlar || []).some((x) => x.includes(c2.metin.slice(0, 40)))) return ver(yeni(c2.metin, { ...c2 }), { q: `${sonIz.q} ${metin}`, e: d.eski }); }
        if (!d.eski && d.belki) { const z = konuyuAc(d.belki, s, { ...b, gd: null }, n); if (z?.metin && !(b.sonlar || []).includes(z.metin.slice(0, 80))) return ver(onle(X('belki', G.belki), yeni(z.metin, { ...z })), { q: `${sonIz.q} ${metin}`, e: d.belki }); }
        if (d.eski && gunSoru(n)) return ver(yeni(X('bukadar', G.bukadar)), { q: sonIz.q }); }
      if (!ayni && ['bilgi', 'danisma'].includes(ham.niyet) && u.p >= 0.22 && kel >= 3 && gunSoru(n)) return ver(kisisel(ic, ham, n, metin, s, b, sec));
      const a = gunAra(metin, b.gd); const soh = a ? a.ham + 0.5 * a.guv.acik + 0.5 * a.guv.masum : 0;
      if (acikGd || soh > 0.55 || (tr && tr.yon < 0.3 && tr.arti + tr.eksi > 0.55)) { const z = sohbetSurdur({ b, metin, kesin: true, sec: (ad, l) => X(ad, l), saka }); if (z) return ver(yeni(z.metin, { ...z })); }
      if (ayni || !SOR.has(ham.niyet) || !(ham.ciplar || []).length || u.p < 0.12) { const kn = sonIz && izYas <= 2 ? sonIz.g : null; if (sonIz && !acikGd && kel >= 2 && t0.p >= 0.2 && /^(bilgi:|n:dn-)/.test(t0.e) && !verilen.has(t0.e) && !SAGLIK.test(n)) { const z = konuyuAc(t0.e, s, { ...b, gd: null }, n); if (z?.metin && !(b.sonlar || []).includes(z.metin.slice(0, 80))) return ver(onle(X('belki', G.belki), yeni(z.metin, { ...z })), { q: `${sonIz.q} ${metin}`, e: t0.e }); } if (b.sordum) return ver(yeni(X('bilmem', G.bilmem), { niyet: 'bilemem' })); return ver(yeni((kn ? X('netles', G.netlesOnce) : X('netles', G.netles)).replace('{q}', kn || ''), { ciplar: (ham.ciplar || []).slice(0, SOR.has(ham.niyet) && u.p > 0.05 ? 2 : 0) }), { q: kn ? `${sonIz.q} ${metin}` : metin }); }
    }
  }
  return ver(kisisel(ic, ham, n, metin, s, b, sec));
}

/** Tamamlanan soru cevaba çevrilir: { c } cevap, { m } hazır metin; uymuyorsa null ve eski yol sürer */
const besinAdi = (m) => { try { return besinKalemleri(m).length > 0; } catch { return false; } };
function devamCevabi(r, sor, konuDevami) {
  if (r.sor || r.m) return { m: r.sor || r.m };
  if (r.emin) return { m: 'Yazdığım genel ölçü, kaynaklı bilgi; ama herkeste aynı işlemez. İki hafta kendinde dene, tartın ve tokluğun ne diyorsa onu esas al.' };
  if (r.konu && r.kok) { let c = null; try { c = sor(r.q); } catch { c = null; } if (c?.metin && ['danisma', 'bilgi'].includes(c.niyet) && sadelestirZ(c.metin).includes(r.kok) && !c.tekrar) return { c, q: r.q, f: cerceve(r.q) }; }
  if (r.konu) return konuDevami();
  const kisa = (q, b) => { const m = sor(q)?.metin || ''; return b ? m.match(/([\d.,]+)\s*kcal/)?.[1] || null : m.split('\n')[0]; };
  if (r.ikili) { const l = r.ikili.map((q) => kisa(q)).filter((x) => /\d/.test(x)); return l.length ? { m: l.map((x) => x.match(/^.*?[.](?= [A-ZÇĞİÖŞÜ]|$)/)?.[0] || x).join('\n'), f: r.f } : null; }
  if (r.coklu) { const l = r.coklu.map((x) => kisa(`${x} ${r.soru}`)).filter((x) => /\d/.test(x)); return l.length > 1 ? { m: l.join('\n') } : null; }
  if (r.yarim) { const k = kisa(`${r.yarim} kaç kalori`, true); return k ? { m: `Yarısı yaklaşık ${Math.round(+k.replace('.', '').replace(',', '.') / 2)} kcal eder; tamamı ${k} kcal.` } : null; }
  if (r.sure) { const x = tarifAra(sadelestirZ(r.q.replace(/ nasıl yapılır$/, '')))[0]; const t = x && x.kapsam === 1 ? tarifBilgi(x.k) : null; if (t?.sure) return { m: `${t.ad} baştan sona yaklaşık ${sureYaz(t.sure)} sürer. İstersen “${t.ad} tarifi” yaz, adım adım gidelim.` }; }
  let c = null; try { c = sor(r.q); } catch { return null; }
  if (r.yedek && (!c?.metin || SOR.has(c.niyet) || c.niyet === 'gundelik')) { r = { ...r, q: r.yedek }; c = sor(r.q); }
  if (!c?.metin || GUVENLI.has(c.niyet) || SOR.has(c.niyet) || (c.niyet === 'gundelik') || (r.kuskulu && !['urunBilgi', 'kacKalori'].includes(c.niyet) && !/yerine/.test(c.metin))) return null;
  return { c, q: r.q, f: r.f || cerceve(r.q) };
}

/** "Pizza yesem olur mu": genel cevabın sonuna bugün kalan yer ve o yiyeceğin payı */
function kisisel(ic, c, n, metin, s, b, sec) {
  if (!['danisma', 'bilgi'].includes(c.niyet) || !ILERI.test(n) || KISI_DISI.test(n) || /(yerin var|yerin kald|kcal kald|bugün kalan)/.test(c.metin)) return c;
  let k = null; try { k = ic('Kaç kalorim kaldı?', s, {}, { ...sec }).metin.match(/([\d.]+)\s*kcal\s*(yerin var|kald)/); } catch { return c; } if (!k) return c;
  const kalan = +k[1].replace(/\./g, ''); let x = null; try { const l = besinKalemleri(metin).filter((y) => y.k > 20); if (l.length === 1) x = l[0]; } catch { /* besin bulunamadı */ }
  const ad = x?.ad.replace(/ \(.*\)$/, '').toLocaleLowerCase('tr'); const ek = !x ? `Bugün ${k[1]} kcal yerin var, porsiyonu ona göre seç.` : x.k <= kalan ? `Bugün ${k[1]} kcal yerin var; bir porsiyon ${ad} yaklaşık ${x.k} kcal, sığar.` : `Bugün ${k[1]} kcal yerin var; bir porsiyon ${ad} yaklaşık ${x.k} kcal, küçük bir parça daha rahat sığar.`;
  return { ...c, metin: `${c.metin} ${ek}` };
}

// Çerçeve: yeni söz kendi çerçevesini kurar; çerçevesi olmayan bilgi sorusu eskisini siler, araya giren sohbet silmez
function cerYaz(ek, metin, c, b, sayac) {
  const y = ek.cer || cerceve(metin); const kisaSoz = metin.trim().split(/\s+/).length <= 4 && b.cer?.yemek; const cer = y ? { ...y, s: sayac } : kisaSoz ? b.cer : BILGI.has(c.niyet) || c.niyet === 'eylem' ? { soz: sadelestirZ(metin), s: sayac } : b.cer || null;
  const t = cer?.oner ? (c.ciplar || []).map((x) => String(x.ad || x.metin || x).match(/^(.{3,60}) tarifi$/)?.[1]).find(Boolean) : null;
  const cerler = b.cer && b.cer !== cer && b.cer.soz !== cer?.soz ? [...(b.cerler || []), b.cer].slice(-4) : b.cerler || [];
  return { cer, cerler, cerTarif: t || (cer?.oner && !y ? b.cerTarif : null) || null };
}

/** Sonraki mesaj için iz: hangi soru soruldu, hangi konu cevaplandı, son cevaplar */
function bitir(c, metin, b, kul, ek = {}) {
  if (!c.baglam) return c; const sayac = b.sayac || 0; let iz = b.iz || []; const sn = iz.at(-1); const surer = !ek.q && sn && sayac - sn.s <= 1 && metin.split(' ').length <= 6 && c.danismaKonu && sn.konu === c.danismaKonu.alt?.split('.')[0]; const q = String(ek.q || (surer ? `${sn.q} ${metin}` : metin)).slice(-140);
  if (BILGI.has(c.niyet) || c.niyet === 'urunBilgi' || (ek.q && c.niyet === 'netlestir')) iz = [...iz.filter((x) => x.q !== q), { q, g: metin.trim().slice(0, 60), e: ek.e || (c.danismaKonu?.alt ? `n:dn-${c.danismaKonu.alt}` : c.niyet === 'bilgi' && c.baglam.dk?.id ? `bilgi:${c.baglam.dk.id}` : null), k: kokler(sadelestirZ(`${q} ${(c.danismaKonu?.alt || '').replace(/\./g, ' ')}`)).slice(0, 12), konu: c.danismaKonu?.alt?.split('.')[0] || null, s: sayac }].slice(-8);
  return { ...c, baglam: { ...c.baglam, iz, sozler: [...(b.sozler || []), { m: metin.slice(0, 160), s: sayac, u: c.niyet === 'uygulama' || undefined }].slice(-4), sonlar: [...(b.sonlar || []), c.metin.slice(0, 80)].slice(-4), bgKul: [...(b.bgKul || []), ...kul].slice(-12), hz: ek.hz || null, say: ek.say || (b.say && sayac - b.say.s <= 4 ? b.say : null), duzelt: !!ek.duzelt, sordum: c.niyet === 'netlestir', iyiSor: c.niyet === 'iyiMisin' || ['kriz', 'siddet', 'acilSoru'].includes(c.niyet) && !!c.sorar, once: ek.once || null, degerAd: ek.degerAd || b.degerAd || null, degerSor: ek.degerSor || (b.degerSor && metin.split(' ').length <= 4 ? b.degerSor : null), ...cerYaz(ek, metin, c, b, sayac), egl: EGLENCE[c.niyet] ? { q: EGLENCE[c.niyet], s: sayac } : b.egl || null } };
}
