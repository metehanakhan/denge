// Şekersiz ve şekerli içecek: "kola zero içsem olur mu", "zero mu normal mi", "cola light ile zero farkı", "şekersiz gazoz zararlı mı"
// (23 Aralık, kullanıcı: "Cola zero içinde cevap verebilsin normal cola ile farklarını anlatsın"). Çizim js/mebraKutuGorsel.js wIcecek.
// Kalori ve şeker ürün kataloğundan (etiket). Kataloğun yazmadığı tatlandırıcı ve kafein yalnız üreticinin Türkiye sayfasında yazıyorsa
// verilir, yazmıyorsa satır çıkmaz. Kaynaklar (22-23 Aralık 2026'da okundu):
//  - Kola: coca-cola.com/tr/tr/brands/coca-cola. Orijinal 98 mg/l kafein; Zero Sugar sukraloz, asesülfam K, 96 mg/l; Light aspartam,
//    asesülfam K, 128 mg/l, "Fenilalanin kaynağı içerir". Sprite: coca-cola.com/tr/tr/brands/sprite (ikisinde de aspartam var).
//  - DSÖ, 15 Mayıs 2023, Use of non-sugar sweeteners: kilo kontrolü için önerilmez (koşullu öneri; diyabeti olanlar kapsam dışı).
//  - DSÖ, IARC ve JECFA, 14 Temmuz 2023, aspartam: grup 2B; günlük sınır 40 mg/kg değişmedi (70 kg yetişkinde günde 9-14 kutudan fazlası).
//  - EFSA 2015, kafein: yetişkinde günde 400 mg, gebelikte 200 mg. Türk Gıda Kodeksi Enerji İçecekleri Tebliği 2017/4: en çok 150 mg/l.
//  - Reddy ve ark. 2016, JADA: kola pH 2,37; Zero 2,96; Light 3,10 (4'ün altı diş minesini aşındırır).
import { kayitBul } from './foods.js';
import { sayi } from './ui.js';
import { kayitModu } from './calc.js';

const SUK = 'Sukraloz, asesülfam K', ASP = 'Aspartam, asesülfam K';
// [katalog kaydı, katalog yüklenmediyse genel kayıt, görseli olan kayıt, kısa ad, { tat, kaf: mg/100 ml, fen }]
const CIFT = {
  kola: { ad: 'kola', ml: 330, s: ['coca-cola-orijinal-tat', 'kola', 'kola', 'Kola', { tat: 'Yok', kaf: 9.8 }], z: ['coca-cola-zero-sugar-pet', 'kola-zero', 'kola-zero', 'Kola zero', { tat: SUK, kaf: 9.6 }], l: ['coca-cola-light-gazli-icecek', 'kola-zero', 'kola-zero', 'Kola light', { tat: ASP, kaf: 12.8, fen: true }] },
  pepsi: { ad: 'Pepsi', ml: 330, s: ['pepsi-kola', 'kola', 'kola', 'Pepsi', {}], z: ['pepsi-zero-sugar-kola', 'kola-zero', 'kola-zero', 'Pepsi zero', {}] },
  sprite: { ad: 'Sprite', ml: 330, s: ['sprite', 'gazoz', 'gazli-limon', 'Sprite', { tat: ASP, fen: true }], z: ['sprite-sekersiz-gazli-icecek-gazoz', 'kola-zero', 'gazli-limon', 'Sprite şekersiz', { tat: 'Aspartam, asesülfam K, sukraloz', fen: true }] },
  fanta: { ad: 'Fanta', ml: 330, s: ['fanta', 'gazoz', 'gazli-portakal', 'Fanta', {}], z: ['fanta-zero-portakal-aromali-gazoz', null, 'gazli-portakal', 'Fanta zero', {}] },
  gazoz: { ad: 'gazoz', ml: 330, s: ['camlica-gazoz', 'gazoz', 'gazli-limon', 'Gazoz', {}], z: ['camlica-sekersiz', null, 'gazli-limon', 'Şekersiz gazoz', {}] },
  cay: { ad: 'soğuk çay', ml: 330, s: ['lipton-ice-tea-seftali', 'buzlu-cay', 'buzlu-cay', 'Soğuk çay', {}], z: ['lipton-ice-tea-zero-sugar', 'soguk-cay-sekersiz', 'soguk-cay-sekersiz', 'Şekersiz soğuk çay', {}] },
  enerji: { ad: 'enerji içeceği', ml: 250, s: ['red-bull-enerji-icecegi', 'enerji-icecegi', 'enerji-icecegi', 'Enerji içeceği', {}], z: ['red-bull-zero-sifir-seker', 'enerji-icecegi-sekersiz', 'enerji-icecegi', 'Şekersiz enerji', {}] },
  tonik: { ad: 'tonik', ml: 250, s: ['schweppes-tonik-cam-sise', 'tonik', 'tonik', 'Tonik', {}], z: ['schweppes-zero-tonik-pet', null, 'tonik', 'Tonik zero', {}] },
  limonata: { ad: 'limonata', ml: 200, s: ['limonata', 'limonata', 'limonata', 'Limonata', {}], z: ['kizilay-limonata-sekersiz', null, 'limonata', 'Şekersiz limonata', {}] },
};
const KUP = 2.8; // bir küp şeker, g (foods.js "seker")
function yan([id, genel, foto, ad, ek]) { const b = kayitBul(id) || (genel && kayitBul(genel)); return b ? { id: b.id, foto, ad, k: b.k, sk: b.sk ?? b.c ?? 0, ...ek } : null; }
/** Kutunun verisi: iki yan (100 ml başına), kutu boyu. w: { c, a, b } (a, b: 's' | 'z' | 'l') */
export function icecekVeri(w) { const c = CIFT[w.c]; const a = c?.[w.a] && yan(c[w.a]), b = c?.[w.b] && yan(c[w.b]); return a && b ? { ml: c.ml, a, b } : null; }
export const kupSay = (g) => Math.round(g / KUP);

const SIFIR = /(^| )(zero|zeero|zerro|sero|ziro|zro|zeroo|light|layt|lait|lite|diyet kola|diet|sekersiz|seker[sz]iz|sifir seker|max)[a-z]*( |$)/;
const ZERO = /(^| )(zero|zeero|zerro|sero|ziro|zro|zeroo)[a-z]*( |$)/, LIGHT = /(^| )(light|layt|lait|lite|diyet kola|diet)[a-z]*( |$)/;
const TUR = [['pepsi', /pepsi/], ['kola', /(^| )(kola|cola|coca|koka|kolo|colo)[a-z]*( |$)/], ['sprite', /sprite|spirte|sprayt/], ['fanta', /fanta/], ['enerji', /(enerji (icece|icecegi)|red ?bull|monster|burn)/], ['cay', /(soguk cay|buzlu cay|ice ?tea|aysti|fuse ?tea|lipton)/], ['tonik', /(^| )tonik/], ['limonata', /limonata/], ['gazoz', /gazoz/], ['kola', /(gazli icecek|asitli icecek|mesrubat|(light|zero|sekersiz) icecek)/]];
const BASKA = /(kac kalori|kac kcal|kalorisi (ne|kac)|besin deger|icindekiler|ictim|iciyorum su an|(^| )(ekle|yaz|kaydet|sil)( |$)|dun |tarif|(^| )(ayran|su|suyu|suya|soda|kahve|meyve|sut|bira|alkol|raki|viski)( |$))/;
const TIP = /(yemesem|yemeden|yemiyorum|ac kal|kus(ma|ar|tu)|sadece |ogun yerine|seker hasta|diyabet|hamile|gebe|emzir|tansiyon|kalp|bobrek|karaciger|mide(m|n)? |ulser|reflu|ilac|bebek|kanser(im|iyim|hasta)|kanser hast)/;
const NIYET = [['pku', /(fenilketonuri|pku|fenilalanin)/], ['cocuk', /(cocuk|cocug|oglum|kizim|yasinda)/], ['oruc', /(oruc|orucu|orucumu)/], ['dis', /(^| )(dis|disi|dise|disler|dislere|disim|asit|asidi|asitli)[a-z]*( |$)/], ['kafein', /(kafein|uyku|uyut|carpinti)/], ['kanser', /kanser/], ['zarar', /(zarar|saglikli|guvenli|tehlike|aspartam|tatlandirici|sukraloz|yan etki|kotu mu)/], ['acik', /(acikt|istah|tatli istegi)/], ['kilo', /(kilo|sismanlat|yag yap|gobek|zayiflat)/], ['kac', /(kac (tane|kutu|bardak|litre)|her gun|hergun|gunde|ne kadar ic)/], ['fark', /(fark|karsilastir|kiyasla|arasinda)/], ['hangi', /(hangisi|(^| )m[iu] .*(^| )m[iu]( |$)|yoksa|daha iyi|yerine)/], ['olur', /(olur|icsem|icebilir|icilir|icmeli|icilebilir|sorun|diyette|serbest|icmek|iceyim|hakkinda|nasil|ne dersin|sence)/]];
/** Cümle bir şekersiz / şekerli içecek sorusuysa { c, a, b, ne }; değilse null. onceki: bir önceki turun çifti. */
export function icecekOku(n, onceki = null) {
  const kel = n.split(' ').length; if (BASKA.test(n) || TIP.test(n) || kel > 14) return null; const t = TUR.find(([, re]) => re.test(n))?.[0]; const sifir = SIFIR.test(n); const ne = NIYET.find(([, re]) => re.test(n))?.[0];
  if (!sifir && !t && /aspartam/.test(n) && ne && ne !== 'fark') return { c: onceki?.c || 'kola', a: onceki?.a || 's', b: onceki?.b || 'l', ne };
  if (sifir ? !(t || ZERO.test(n) || (onceki && kel <= 4)) || (!ne && !onceki && !/(^| )(m[iu]|ne|nedir)( |$)/.test(n) && kel > 3) : !(onceki && kel <= 6 && (t || ne))) return null;
  if (!sifir && !t && !/^(peki|ya|light|zero|hangisi|kafein|zarar|gunde|kilo|her gun|dis|asit|oruc|acik|fark|aspartam|tatlandirici|cocuk|normal|saglik)/.test(n)) return null;
  const c = t || onceki?.c || 'kola'; const ikiSifir = c === 'kola' && ((ZERO.test(n) && LIGHT.test(n)) || (onceki?.c === 'kola' && kel <= 5 && LIGHT.test(n) && onceki.b === 'z' && !/normal/.test(n) && ['fark', 'hangi', undefined].includes(ne)));
  return { c, a: ikiSifir ? 'z' : 's', b: ikiSifir ? 'l' : c === 'kola' && (LIGHT.test(n) || (!sifir && !t && onceki?.b === 'l')) ? 'l' : 'z', ne: ne || 'fark' };
}
const g0 = (x) => sayi(Math.round(x));
const OZEL = /^(Pepsi|Sprite|Fanta)/;
const buyuk = (x) => x.replace(/^./, (h) => h.toLocaleUpperCase('tr')), kucuk = (x) => (OZEL.test(x) ? x : x.toLocaleLowerCase('tr'));
/** "kola" → "kolada", "Sprite" → "Sprite’ta" */
function icinde(ad) { const x = kucuk(ad); if (/şekersiz$/.test(x)) return `${x} olanda`; if (/light$|Sprite$/.test(x)) return `${x}${/e$/.test(x) ? '’' : ''}ta`; const son = [...x.toLocaleLowerCase('tr')].reverse().find((h) => 'aıoueiöü'.includes(h)); const ek = `${/[fstkçşhp]$/.test(x) ? 't' : 'd'}${'aıou'.includes(son) ? 'a' : 'e'}`; return `${x}${x === 'Pepsi' || x === 'Fanta' ? '’' : ''}${ek}`; }
/** Kısa anlatım ve kutunun "Ayrıntısı" metni. */
export function icecekCevabi(y, s) {
  const v = icecekVeri(y); if (!v) return null; const { a, b, ml } = v;
  const kayit = kayitModu(s.profil); const sg = s.profil?.saglik || {}; const kb = (x) => (x * ml) / 100;
  const kutu = ml === 330 ? 'kutu' : ml === 250 ? 'küçük kutu' : 'bardak'; const sek = kb(a.sk), kal = kb(a.k); const fen = [a, b].filter((z) => z.fen);
  const seker = `bir ${kutu} ${icinde(a.ad)} yaklaşık ${g0(sek)} g şeker var, ${kupSay(sek)} küp eder`; const kcal = kayit ? '' : ` Bu ${g0(kal)} kcal demek.`; const gunluk = 'Günlük içeceğin su, ayran ya da maden suyu olsun.';
  const ayrinti = ayrintiMetni(y, v, sg, kayit); const ver = (m) => ({ metin: buyuk(m.replace(/ +/g, ' ').trim()), ayrinti });
  if (y.ne === 'pku') return ver(fen.length ? `Fenilketonürin varsa ${fen.map((z) => kucuk(z.ad)).join(' ve ')} içme; aspartam içerir, etiketinde de “fenilalanin kaynağı içerir” yazar.` : `Fenilketonürin varsa aspartamlı içecek içme. ${y.c === 'kola' ? 'Türkiye’deki kola zeroda aspartam yok, lightta var.' : `${buyuk(CIFT[y.c].ad)} için elimde bu bilgi yok.`} Tarif değişebilir, her seferinde etikette “fenilalanin kaynağı içerir” yazısına bak.`);
  if (y.a === 'z') return ver(`İkisi de şekersiz, kalorileri de sıfıra yakın. Ayrıldıkları yer tatlandırıcı ve kafein: zeroda sukraloz, lightta aspartam var. Bir kutuda kafein zeroda ${g0(kb(a.kaf))}, lightta ${g0(kb(b.kaf))} mg. Tadını sevdiğini iç; uykun hafifse zero daha uygun.`);
  return ver({
    fark: `Asıl fark şeker: ${seker}, ${icinde(b.ad)} yok.${kcal} Şekersizin tadı tatlandırıcıdan gelir${a.kaf && y.b === 'z' ? ', kafeini de neredeyse aynıdır' : ''}. ${kayit ? gunluk : 'İkisi arasında kalırsan şekersizi seç, her gün içiyorsan maden suyuna geç.'}`,
    hangi: `${kayit ? 'İkisi de arada bir içilecek şeyler.' : `İkisi arasında ${kucuk(b.ad)} daha uygun.`} ${buyuk(seker)}.${kcal} Canın gerçekten normalini çekerse küçük boy al, keyfini çıkar. ${gunluk}`,
    olur: `Olur, arada bir ${kutu} içebilirsin. ${kayit ? '' : `Kalorisi ${kb(b.k) > 10 ? 'çok düşük' : 'sıfıra yakın'}; şekerlisi ${g0(kal)} kcal olurdu. `}Yemeğin yanında iç, suyun yerine sayma. Alışkanlık olduysa araya limonlu maden suyu koy.`,
    kilo: kayit ? `Kalorisi sıfıra yakın. ${gunluk}` : `Kendisi aldırmaz, kalorisi ${kb(b.k) > 10 ? 'çok düşük' : 'sıfıra yakın'}. Şekerlinin yerine içersen her ${kutu} ${g0(kal)} kcal azalır. Tek başına zayıflatmaz da; asıl kalori çoğu zaman yanında yediğindedir.`,
    acik: 'Herkeste aynı değil, sende nasıl olduğunu denemek en iyisi. Üç gün bunu, üç gün maden suyu iç. Hangisinde daha az atıştırıyorsan ona devam et.',
    kanser: `Kanıt sınırlı. Dünya Sağlık Örgütü aspartamı 2023’te “kanser yapması mümkün” grubuna aldı ama günlük sınırı değiştirmedi. 70 kiloluk biri o sınırı günde 9 ile 14 kutudan fazlasında aşar. Arada bir içtiğin kutu için kaygılanma.${y.c === 'kola' ? ' Türkiye’deki kola zeroda aspartam zaten yok, lightta var.' : ''}`,
    zarar: y.c === 'enerji' ? 'Şekersizinde şeker derdi kalkar ama kafein kalır, asıl bakılacak yer orası. Sağlıklı bir yetişkin arada bir küçük kutu içebilir. Çocuklar, hamileler, emzirenler, çarpıntısı ya da tansiyonu olanlar içmesin. Uykusuzluğu bununla kapatma.' : `Arada bir içen sağlıklı yetişkinde sorun beklenmez${y.c === 'kola' ? '; bir iki kutu, tatlandırıcı için konan günlük sınırın çok altında kalır' : ''}. Bilinen kusuru asidi: diş minesini aşındırır. Tatlı alışkanlığını da canlı tutabilir. Her gün içiyorsan bir kısmını maden suyuna çevir.`,
    kafein: a.kaf ? `Bir kutu ${icinde(a.ad)} ${g0(kb(a.kaf))}, ${icinde(b.ad)} ${g0(kb(b.kaf))} mg kafein var. Aynı boy kahvede bunun üç dört katı bulunur. ${kayit ? 'Hamilelikte ve emzirirken çay ve kahveyle birlikte günde 200 mg’ı geçme.' : 'Sağlıklı yetişkinde günde toplam 400 mg’a kadar sorun beklenmez.'} Uykun hafifse öğleden sonra içme.` : y.c === 'enerji' ? 'Şekersiz olması kafeini azaltmaz. Türkiye’de sınır litrede 150 mg; 250 ml kutuda en çok 38 mg eder. Çarpıntı yaparsa bırak, akşam içme, alkolle karıştırma.' : `${buyuk(CIFT[y.c].ad)} için elimde kafein bilgisi yok, uydurmak istemem. İçindekiler bölümünde “kafein” yazıyorsa vardır.`,
    dis: `Şekersiz olması dişini asitten korumaz: ${kucuk(b.ad)} da asitlidir ve mineyi yumuşatır. Şekerlisi buna bir de çürük riskini ekler. Yemekle birlikte iç, ağzında bekletme, ardından su iç.`,
    kac: `Günde bir ${kutu} çoğu sağlıklı yetişkinde sorun olmaz, ama her gün şart da değil. ${b.kaf ? `Kafeini ${g0(kb(b.kaf))} mg; çayın ve kahvenle birlikte say. ` : ''}İkinciye uzanıyorsan araya bir bardak maden suyu koy.`,
    oruc: 'Ramazan orucunu bozar, içilen her şey gibi. Aralıklı oruçta kalorisi sıfıra yakın olduğu için pek fark etmez. Yine de o saatlerde su, sade çay ya da maden suyu daha rahat olur.',
    cocuk: `Çocuk için ikisi de günlük içecek olmasın. Şekerlisinde çok şeker, ikisinde de asit var${a.kaf ? ', kolada ayrıca kafein var' : ''}. Evde su, süt ve ayran dursun; kutlamada küçük bir bardak dert değil.`,
  }[y.ne]);
}
function ayrintiMetni(y, v, sg, kayit) {
  const l = [];
  if (!sg.insulin && !sg.diyabet) l.push('Dünya Sağlık Örgütü 2023’te tatlandırıcıları kilo kontrolü için önermedi, çünkü uzun vadede yağ azaltan bir etki görülmedi. Bu koşullu bir öneri; diyabeti olanları kapsamıyor.');
  if (y.c === 'kola' || [v.a, v.b].some((z) => z.fen)) l.push(`${y.c === 'kola' ? 'Türkiye’deki kola lightta aspartam var, zeroda yok. ' : ''}Aspartam 2023’te “insanda kanser yapması mümkün, kanıt sınırlı” grubuna alındı; uzman kurulu günlük sınırı değiştirmedi. 70 kiloluk biri o sınırı günde 9 ile 14 kutudan fazlasında aşar.`);
  if (y.c === 'kola') l.push('Asit ölçümünde kola 2,4, zero 3,0, light 3,1 çıkmış; 4’ün altı mineyi aşındırıyor.');
  if (kayit) l.push('Hamilelikte ve emzirirken tatlandırıcılı içeceğin miktarını hekimine sor.');
  l.push(`Kaynak: ürün etiketleri${y.c === 'kola' ? ', üreticinin Türkiye sayfası, Dünya Sağlık Örgütü 2023, EFSA 2015, JADA 2016' : y.c === 'enerji' ? ', Türk Gıda Kodeksi 2017/4, Dünya Sağlık Örgütü 2023' : ', Dünya Sağlık Örgütü 2023'}.`);
  return l.join(' ');
}
export const icecekCip = (y) => (y.a === 'z' ? ['Zero mu normal mi?', 'Zero zararlı mı?', 'Kafeini ne kadar?'] : y.c === 'kola' ? ['Zero ile light farkı', 'Günde kaç kutu olur?', 'Dişe zararı var mı?'] : ['Zararlı mı?', 'Günde kaç tane olur?', 'Dişe zararı var mı?']).filter((x) => !(y.ne === 'dis' && /Diş/.test(x)) && !(y.ne === 'zarar' && /arlı/.test(x)));
