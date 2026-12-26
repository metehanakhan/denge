// Yanlış yere gitmemesi gereken sorular için sabit yönlendirme (26 Aralık): bebeğe ne verilir, donmuş et nerede çözdürülür, tutmayan yoğurt ne olur.
// Kaynaklar docs/tasarim/KISA_CEVAP_KAYNAK.md. Tanımadığı söze null döner; acil belirti ve kriz cevapları bundan önce gelir.
import { konular, konuHucre } from './mebraKonu.js';

const BEBEK = /(^| )(bebe[gk][a-z]*|bebis[a-z]*|yeni ?dogan[a-z]*|\d+ (gunluk|haftalik|aylik)[a-z]*)( |$)/;
const BEBEK_DEGIL = /bebek (gibi|bekli|havuc|bezi|araba|sahibi|adim|kiyafet)|(^| )(karnim|hamile|gebe|alkol|sarap|bira|program|diyet|kilo|toplu|tombul|geri)[a-z]*( |$)|daha az|(yiyebil|icebil)[a-z]* m[iu]y[iu]m|(^| )(bana|karar|tarif|tavsiye|oneri|bilgi|ara|mola|isim|hediye) ver|su ?cicegi|\d+ (gunluk|haftalik|aylik) (menu|plan|liste|ozet|rapor|program|hedef|kilo|diyet|ortalama|uyelik|grafik)/;
const YEDIR = /(^| )(ver(ebil|sem|sek|eyim|elim|ilir|ilmez|ilse|meli|mem|mek|iyo|sin|dim|dik)[a-z]*|yedir[a-z]*|icir[a-z]*|yiyebil[a-z]*|icebil[a-z]*|yer mi|yiyor mu|icer|icsin|yesin|baslasam|baslayayim|baslanir)( |$)|(^| )(bebe[gk](e|ime|imize|ine)|aylik[a-z]*) ([a-z]+ ){0,4}(pisir|hazirla|yap)(sem|sam|eyim|ayim|elim|alim)( |$)/;
const YEMIYOR = /(^| )(mama|sut|meme|ek gida|yemek|kati)[a-z]*( [a-z]+){0,2} (yemiyo|emmiyo|icmiyo|almiyo|reddedi|istemiyo)[a-z]*/;
const ESYA = /(^| )(oyunca[gk]|hediye|isim|ismi|adi|emzi[gk]|banyo|kitap|telefon|tablet|bez|krem|yasti[gk]|battaniye|kiyafet|elbise|tepki|sarki|ninni|asi)[a-z]*( |$)/;
const SORU = /(^| )(m[iu](y[a-z]+)?|ne|kac|nasil|neden|hangi)( |$)|dogru mu|(sem|sam|sek|sak|eyim|ayim|elim|alim|sin|baslanir)( |$)/;
const ILAC = /(^| )(ilac|hap|surup|damla|vitamin|takviye|probiyotik|demir (damla|surup|hap)|ates dusurucu|agri kesici)[a-z]*( |$)/;
const CAY = /(^| )(cay|cayi|kahve|kahvesi|kola|anason|rezene|papatya|ihlamur|adacayi)( (?!kasi[gk])|$)/;
const ZEHIR = /(yala(di|mis)|yut(tu|mus)|temizleyici|deterjan|zehir|bogul|tikan|nefes|mor(ar|du)|havale|bayil)/;
const HASTA = /(gevsek|uyusuk|halsiz|dalgin|kizardi|sis(ti|iyo)|dokuntu|(^| )kus(uyo|tu|ma)|ishal|(^| )ates(i|li|len)|kanli|kaka yok|emmiyo)/;
const HEKIM = 'Bunu bebeğin ayını ve sağlığını bilen çocuk hekimine ya da aile hekimine sor.';
export const BEBEK_GENEL = `${HEKIM} Genel kural şu: ilk altı ay yalnız anne sütü ya da mama, sonra tuzsuz, şekersiz ve iyice yumuşatılmış yiyecekler. Bal bir yaşından önce hiç verilmez.`;
/** Bebeğin ayı: "4 aylık", "20 günlük"; söylenmediyse null */
function ay(l) { for (const n of l) { const m = /(^| )(\d+) (gunluk|haftalik|aylik)/.exec(n); if (m) return m[3] === 'aylik' ? +m[2] : m[3] === 'haftalik' ? +m[2] / 4.3 : +m[2] / 30; if (/yeni ?dogan/.test(n)) return 0; } return null; }
const sade = (x) => x.toLocaleLowerCase('tr').replace(/[ışğüöç]/g, (c) => 'isguoc'['ışğüöç'.indexOf(c)]);
const hekimli = (m) => (/doktor|hekim/i.test(m) ? m : `${m} Emin değilsen çocuk hekimine sor.`);

function bebek(n, once, ham) {
  const bu = BEBEK.test(n); if (BEBEK_DEGIL.test(n) || ESYA.test(n) || ZEHIR.test(n)) return null; if (!bu && (n.split(' ').length > 5 || !once.some((x) => BEBEK.test(x) && !BEBEK_DEGIL.test(x)))) return null;
  const a = ay([n, ...once]); if (a !== null && a >= 24) return null; const ye = YEDIR.test(n) && SORU.test(n);
  if (bu && HASTA.test(n) && (ye || YEMIYOR.test(n))) return 'Bebek hastayken ne verileceğini çocuk hekimi söyler, beklemeden göster. O zamana kadar emzirmeyi ya da mamayı az az ve sık sürdür, kendi başına ilaç verme. Zor uyanıyor, gevşek duruyor ya da nefesi zorlanıyorsa 112’yi ara.';
  if (bu && YEMIYOR.test(n)) return 'Bebek bir iki öğün az yiyebilir; zorlama, biraz sonra yeniden dene, mamayı sulandırma. Az emiyor, bezi az ıslanıyor, uykulu ya da ateşliyse beklemeden çocuk hekimine götür. Birkaç gün sürerse de hekimi görsün.';
  if (!ye) return null;
  if (/(^| )su(yu|dan|yun)?( |$)/.test(n) && !/(^| )(?!(icme|musluk|damacana|cesme) )[a-z]+ suyu/.test(n)) {
    if (/(sekerli|balli) su/.test(n)) return 'Hayır, bebeğe şekerli ya da ballı su verme; bal bir yaşından önce tehlikelidir. İlk altı ay anne sütü ya da mama yeter, sade su bile gerekmez. Huzursuzsa ya da az emiyorsa çocuk hekimine sor.';
    if (a === null) return 'Altı aydan küçükse su verme; anne sütü ya da mama susuzluğunu da giderir. Altı ayını doldurduysa yemekle birlikte birkaç yudum olur. Emin değilsen, hele ateşi ya da ishali varsa, çocuk hekimine sor.';
    return a < 6 ? 'Hayır, altı aydan küçük bebeğe su verme; anne sütü ya da mama susuzluğunu da giderir. Sıcakta daha sık emzir ya da mamasını aksatma. Ateş, ishal ya da az ıslanan bez varsa beklemeden çocuk hekimine sor.' : 'Evet, altı aydan sonra yemekle birlikte birkaç yudum su verebilirsin. Asıl içeceği yine anne sütü ya da mama olsun. Miktarından emin değilsen çocuk hekimine sor.';
  }
  if (ILAC.test(n)) return 'Bebeğe ilaç, damla, vitamin ya da takviyeyi kendi başına verme. Hangisi, ne kadar ve ne zaman, bunu çocuk hekimi ya da aile hekimi bebeğin ayına ve kilosuna göre söyler.';
  if (CAY.test(n)) return 'Hayır, bebeğe çay, bitki çayı, kahve ya da kola verme. İlk altı ay anne sütü ya da mama yeter, sonra yemekle birlikte birkaç yudum su olur. Gazı ya da huzursuzluğu için çocuk hekimine sor.';
  const iyi = ham.niyet === 'bilgi' && /bebe[kğ]|ek gıda|mama/i.test(ham.metin) && !/^(Emzir|Hamile)/.test(ham.metin);
  if (iyi && /(^| )(mama|ek gida|anne sut|keci sut|sulandir)/.test(n)) return hekimli(ham.metin);
  if (a !== null && a < 6) return 'Altı aydan önce anne sütü ya da mama dışında bir şey verme, tadımlık bile. Daha erken başlamak gerekiyorsa buna çocuk hekimi karar verir.';
  // Kaynaklı uzun cevap o yiyeceği anıyorsa o kalır; anmıyorsa konu tablosundaki çocuk hücresi, o da yoksa genel kural ve hekim
  const k = konular(n).find((x) => (x.t === 'besin' || x.t === 'mutfak' || /^(meyve-suyu|maden-suyu|salgam|smoothie|tuz|seker)$/.test(x.id)) && /bebe[kğ]|çocuğ|çocuk|yaş/i.test(x.c.cocuk || ''));
  if (k && !(iyi && k.s.some((x) => sade(ham.metin).includes(x.trim().slice(0, 5))))) return hekimli(k.c.cocuk);
  return iyi ? hekimli(ham.metin) : BEBEK_GENEL;
}

const ET = /(^| )(et|eti|etin|etler[a-z]*|kiyma[a-z]*|tavuk|tavug[a-z]*|balik|balig[a-z]*|kofte[a-z]*|kusbasi[a-z]*|hindi[a-z]*|pirzola[a-z]*|biftek|biftegi|ciger[a-z]*|hamsi[a-z]*|somon[a-z]*|donmus[a-z]*|buzluk[a-z]*|dondurucu[a-z]*)( |$)/;
const ET_DEGIL = /(^| )(ekme[gk]|simit|pogaca|borek|boreg|kek|kurabiye|meyve|cilek|muz|dondurma|hamur|yufka|pasta)[a-z]*( |$)/;
const DISARI = /(^| )(tezga[a-z]*|disari[a-z]*|disarda[a-z]*|masa(da|nin|ya)|oda (sicak|isi)[a-z]*|(sicak|ilik|kaynar) su(da|ya|yun|yla)?|kalorifer[a-z]*|petek[a-z]*|gunes(te|e)|balkon[a-z]*|ocagin|lavabo[a-z]*)( |$)/;
const COZ = /(^| )coz(dur|ul|un|sem|eyim|er m|elim)[a-z]*|(^| )(birak|koy|beklet)(sam|ayim|abilir|tim|dum|up)[a-z]*/;
export const COZDUR = 'Eti, kıymayı, tavuğu ve balığı tezgâhta çözdürme; içi buzken dışı ısınır, bakteri çoğalır. Buzdolabının alt rafında bir gece beklet. Acelen varsa soğuk suda ya da mikrodalgada çöz ve hemen pişir. Dışarıda iki saatten uzun kaldıysa at.';
const cozdur = (n, once) => (DISARI.test(n) && COZ.test(n) && !ET_DEGIL.test(n) && !/(^| )pis(ir|mis|ti)/.test(n) && ((ET.test(n) && (/(^| )coz/.test(n) || /donmus|buzluk|dondurucu/.test(n))) || (/(^| )coz/.test(n) && once.some((x) => ET.test(x) && !ET_DEGIL.test(x)))) ? COZDUR : null);

const TUTMADI = /yogu(rt|rd)[a-z]*( [a-z]+){0,3} (tutma(di|mis|yinca|z|yan)|mayalanma(di|mis)|katilasma(di|mis)|koyulasma(di|mis)|(sulu|sivi|civik|su gibi|sut gibi) (kaldi|oldu|kalmis|olmus))|tutmayan yogu(rt|rd)|mayala[a-z]*( [a-z]+){0,3} (tutma(di|mis)|olmadi|(sulu|sivi|civik|sut gibi) (kaldi|oldu))/;
export const YOGURT = () => { const h = konuHucre('yogurt-mayalama', 'kurtar'); return h && `${h} Çoğu zaman nedeni bayat maya ya da fazla sıcak veya soğuk süttür.`; };
const yogurt = (n, once) => (!/(^| )(diyet|kayi|kayd|hesap|kilo)/.test(n) && (TUTMADI.test(n) || (once.slice(0, 1).some((x) => TUTMADI.test(x)) && /^(peki |simdi |ee |ya |e )*(ne yap|nasil (kurtar|duzel)|kurtar|at(ayim|sam)|dok(eyim|sem)|yine de|icil|kullan|corba|neden|niye|sutu)/.test(n))) ? YOGURT() : null);

/** n: sade söz, once: önceki sözler (yeniden eskiye, sade), ham: asıl cevap */
export const sabitSoz = (n, once, ham) => cozdur(n, once) || yogurt(n, once) || bebek(n, once, ham);
