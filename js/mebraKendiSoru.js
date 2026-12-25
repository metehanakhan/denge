// Mebran: cümle kişinin kendi kaydını mı soruyor? Yalnız metne bakar (kayıt okumaz), bu yüzden sohbet ve güvenlik katmanı da kullanır.
// Cevabı js/mebraKendi.js verir.
// ---------- Cümle: ekran mı, genel bilgi mi, kendi kaydı mı ----------
const EKRAN = /(^| )(nerede[a-z]*|nerde[a-z]*|nereye|nereden|nerden|neresi[a-z]*|nasil (gir|ekle|sil|duzelt|yaz|olc|gor|bak|bagla|degis|kaydet|hesapla|ayarla|yap|dusur|artir|azalt|ac|kapat|indir|yuksel|ulas)[a-z]*|ne ise yara[a-z]*|ne demek|neden|niye|hangi (ekran|sekme|sayfa|menu|baslik|sira)[a-z]*|ekran[a-z]*|sekme[a-z]*|sayfa[a-z]*|kart(i|ta|in|lar)?|kutu[a-z]*|dugme[a-z]*|ayar[a-z]*|grafi[kg][a-z]*|bildirim[a-z]*|hatirlat[a-z]*|gorunmuyo[a-z]*|goremiyo[a-z]*|cikmiyo[a-z]*|gelmiyo[a-z]*|(gir|ekle|yaz|kaydet|duzelt|degistir)(ebil|ece|ice|cem|cam|sem|sam|meli|mali|mek|mak|eyim|ayim|iliyo|ilir)[a-z]*|kaydedili[a-z]*|hesaplani[a-z]*|gor(ebil|mek|mem)[a-z]*|nasil (say|cal|gel)[a-z]*)( |$)|(girince|yazinca|ekleyince|olcunce) ne/;
const GENEL = /(^| )(siz|sizin|goren|goruyo[nr]?u?[mn]?[ui]z[a-z]*|olmali[a-z]*|gerek(li|ir|iyo|iyor|en)?|normal|insan[a-z]*|yetiskin[a-z]*|kisi|sayilir|onerilen|saglikli (mi|aralik)|ideal|zararli|faydali|tehlikeli|yasindaki|kadinlarda|erkeklerde|toz[a-z]*|zarar[a-z]*|fayda[a-z]*|[a-z]+(ebilirim|abilirim|maliyim|meliyim|irsa|irse|arsa|erse|ursa|urse))( |$)|m[ae]k lazim/;
const ISTEK = /(^| )(gonder|paylas|indir|yazdir|goster|rapor|ekle|kaydet|sil|duzelt|degistir|ayarla|kapat|baslat|kaldir)[a-z]*( |$)|(^| )(al|bana olur|bugune al)$|bana olur|genislig|(^| )(ozetle|yaz)( |$)/;
// Uygulamanın nasıl davrandığını soran cümle: "nabız gelir mi", "yazınca değişir mi", "saatten okur mu", "taşıyabilir miyim"
const ISLEYIS = /(^| )(?!alabilir|sayar mis|ozetler mis|soyler mis|bakar mis|toplar mis|cikarir mis|hatirlar mis)[a-z]+(ir|er|ar|ur|maz|mez)( mi| mu| miyim| muyum| misin| musun)( |$)|(^| )(?!al|bul)[a-z]*[ae]bil(ir|iyo)[a-z]*|(^| )(?!hatirli)[a-z]+[iu]yo(r)? ?(mus|mis)[iu]n( |$)|(^| )(?!bakinca|toplayinca|kiyas|karsilas|yoksa|kisaca)([a-z]{2,}(ince|unca|inca|dikca|dikce|irsa|irse|arsa|erse|ursa|urse|ersem|arsam|irsem|irsam|asam|esem)) |(^| )(uygulama[a-z]*|kiloa[a-z]*|mebran[a-z]*|telefon[a-z]*|iphone[a-z]*|android[a-z]*|web[a-z]*|tarayici[a-z]*|dosya[a-z]*|takvim[a-z]*|gezgin[a-z]*|tur|turda|program[a-z]*|antrenman var|saatim(in|den|deki)|saat(in|ten|inki)|health|huawei|mail[a-z]*|yazisi|seri(si|yle)|neye gore|zorunlu|sart mi|yanlis[a-z]*|sifir[a-z]*|esitle[a-z]*|baglama[a-z]*|ne (degisir|olacak|oluyo|olur|kullan)[a-z]*|kac (dakikada|gunde|gunluk|saniye|tane)|hangi (gunlerden|veri)[a-z]*)( |$)/;
const AGRI = /(agri|aci(yo|di)|tutul|sanci|kirildi|sis(ti|iyo)|uyus|zonk)/;
const SORU = /(^| )(kac[a-z]*|ne|neydi|neymis|nasil[a-z]*|mi|mu|miyim|muyum|miyiz|misim|miymis|muymus|miydi|muydu|hangi|ort(a)?lama[a-z]*|toplam[a-z]*|son durum|nedir|kiyasla[a-z]*|karsilastir[a-z]*|soyle|soylesene|bak|baksana|durum[a-z]*)( |$)/;
// "kaldımı", "yüksekmi", "kaçtı": bitişik yazılan soru eki
const EKSIZ = /[a-z]{3,}(mi|mu)$|[a-z]{3,}(dimi|dumu|timi|tumu|mismi|musmu|yomu|kmi|kmu)( |$)/;
const DAKIKA = /(^| )(dk|dakika|saat)( |$)/;

const OLCULER = [ // [kimlik, söz, kişiye ait olduğu ayrıca aransın mı]
  ['yagOran', /(^| )(vucut yag[a-z]*|yag (oran|yuzde)[a-z]*)( |$)/], ['bki', /(^| )(bmi|bki|vucut kitle|kitle indeks)[a-z]*/], ['belKalca', /bel ?(\/|ve)? ?kalca oran[a-z]*/],
  ['hrv', /kalp hizi degisken[a-z]*|(^| )hrv[a-z]*/], ['nabizIc', /(^| )nab(z|iz)[a-z]*.*(vur|cik(mis|ti)|en yuksek|en az|en dusuk|en cok|max|zirve|inmis|indi)|(kosar|spor|yuru|antren|egzersiz|merdiven)[a-z]* .*(nab(z|iz)|kalp at)[a-z]*/],
  ['nabiz', /(^| )(nabz|nabiz|kalp at)[a-z]*/], ['spo2', /(^| )(kan(daki|imdaki)? )?oks(i)?jen[a-z]*|(^| )spo2[a-z]*/], ['solunum', /(^| )(solunum|nefes sayi)[a-z]*|dakikada kac nefes|kac nefes al/], ['vo2', /(^| )(vo2|kondisyon)[a-z]*/],
  ['tansiyon', /(^| )tansiy?o?n[a-z]*/], ['kat', /(^| )(kac )?kat( |$).*(cik|merdiven)|merdiven[a-z]* .*kac kat|(^| )kac kat( |$)|kat (sayim|ortalama)|(cik|merdiven)[a-z]* .*(^| )kat( |$)/],
  ['evre', /(^| )(derin|rem|hafif) (uyku|uyu)[a-z]*/], ['uyanma', /(uyku|gece)[a-z]* .*uyan[a-z]*|uyan(mis|di)[a-z]* .*(gece|uyku)|kac (kere|kez|defa) uyan/], ['uyku', /(^| )(uyku|uyu(du|mus|yo|ya))[a-z]*/],
  ['egzersiz', /(^| )(egzersiz|spor(a|um|umu|u)?|antrenman|idman|hareket)[a-z]*/], ['mesafe', /(^| )(km|kilometre|kac km|mesafe|yol|yolu)[a-z]*( |$)/], ['adim', /(^| )ad(i)?m+(i|im|imi|imda|lar|larim|larimi|lari|a)?( |$)|(^| )adim[a-z]*|(^| )yurudum mu/],
  ['su', /(^| )su(yu|yum|yumu|dan|yun)?( |$)/], ['c', /(^| )(karbonhidrat|karb)[a-z]*/], ['p', /(^| )protein[a-z]*/], ['l', /(^| )lif(i|im|imi|ten|e)?( |$)/], ['s', /(^| )(tuz|sodyum)[a-z]*( |$)/],
  ['kilo', /(^| )(kilo(m|mu|yu|dan|ydum|da|mda|luyum|yum)?|kg|tarti[a-z]*)( |$)/], ['k', /(^| )(kalori[a-z]*|kcal)( |$)/], ['f', /(^| )yag(i|im|imi|dan|lar|lari)?( |$)/],
];
export const BOLGE = [['kalca', /(^| )(kalca|basen)[a-z]*/, 'kalça'], ['gogus', /(^| )(gogus|gogsu)[a-z]*/, 'göğüs'], ['boyun', /(^| )boy(un|nu)[a-z]*/, 'boyun'], ['karin', /(^| )(karn|karin|gobe)[a-z]*/, 'karın'], ['bel', /(^| )bel(i|im|imi|imden|ime|den)?( |$)/, 'bel'], ['omuz', /(^| )om(uz|zu)[a-z]*/, 'omuz'], ['kol', /(^| )(kol(um|umu|umdan)?|pazu[a-z]*)( |$)/, 'pazu'], ['uyluk', /(^| )(uylu[a-z]*|ust bacak[a-z]*)( |$)/, 'uyluk'], ['baldir', /(^| )baldir[a-z]*/, 'baldır']];
const KISI = /(im|imi|um|umu|imda|imdan|umdan|larim|larimi|erim|erimi)( |$)|(^| )(ben|benim|bana|bende|bendeki|benden)( |$)|(dim|tim|dum|tum|misim|musum|yorum|iyom|iyorum|uyorum|yom|ecem|icam|miyim|muyum)( |$)|[a-z]{3,}(mi|ti|du|tu)simdir|(^| )(yuzdem|kalcam|ort(a)?lamam|adimm+|hedefim|serim)[a-z]*( |$)/;
const GECTI = /(^| )(nasil (gecti|gecti mi|geciyo[a-z]*|gitti|gidiyo[a-z]*|gecmis|gitmis|gittim|gecirdim|gecirmis[a-z]*)|nasildi|nasil bir|ozet[a-z]*|dokum[a-z]*|ne yaptim|iyi miyim|ne durumdayim|rakamlara bak)( |$)/;
const BASKA_KONU = /(sinav|toplanti|(^| )mac|tatil|mulakat|dugun|(^| )is |okul|ders|randevu|bulusma|gorusme|(^| )sen |senin|sene)/;
const INCELDI = /(toplam|kac|ne kadar|olcu)[a-z ]*(incel|kucul)|(^| )(kac|toplam) (cm|santim)[a-z]* (verdim|gitti|kaybettim|eksildi|inceldim)$|incelme[a-z]* (ne|kac|toplam)/;

// ---------- Ne soruluyor ----------
function tur(n) {
  if (/(ne zaman|hangi (gun|tarih)[a-z]* (tartil|olc|spor|yaz)|son (sporum|egzersizim|antrenmanim|tartim))/.test(n) && !/en (cok|az|fazla|iyi)/.test(n)) return 'sonne';
  if (/unutmus/.test(n)) return 'min';
  if (/(^| )en (cok|fazla|yuksek|uzun|iyi)( |$)|rekor|zirve/.test(n)) return 'max'; if (/(^| )en (az|dusuk|kisa|kotu)( |$)/.test(n)) return 'min';
  if (/kac (gun|gece|kere|kez|defa)( |$)/.test(n) && !/once/.test(n)) return 'gunsay';
  if (/(hedef|sinir|limit|hakk)[a-z]* .*(kaldi|kalan|var|lazim|ne|tut|gec|as|ulas|vardi)|(kaldi|kalan|kalmis|lazim|eksi[gk][a-z]*|hakkim|yerim)[a-z]*( mi| var| kac| ne)?( |$)|daha (lazim|gerek|yesem|icsem|yurusem)/.test(n) && !/kacta kaldi/.test(n)) return 'kalan';
  if (/(asti|asmis|abart|kacirdi|fazla (mi|kac)|tuttu|tutuyo|tuttur|yeter|ihmal|dogru duzgun|az mi|cok mu|ulas(ti|mis)|gectim mi hedef)/.test(n)) return 'asim';
  if (/(art(mis|ti|iyo)|azal|dus(mus|tu|uyo)|in(mis|di|iyo)|gitti|verdim|verdik|vermis|degis|kactan kaca|( |^)oynu|sabit|gore|beri|bu yana|kiyasla|karsilastir|bakinca|yukseldi|eksil|gectim mi|daha (cok|az|iyi)|(kilo|kg) (aldim|almisim)|fark)/.test(n)) return 'degisim';
  if (/(^| )(toplam[a-z]*|toplasana|toplasam|toplayinca)( |$)/.test(n)) return 'toplam';
  return 'deger';
}

const NEDIR = (n) => /(^| )nedir( |$)/.test(n) && !/(ortalama|ortlama|sayim|sayi[ms]|son |su an|bugun|toplam)/.test(n);
export const ekranSorusu = (n) => EKRAN.test(n) || GENEL.test(n) || NEDIR(n);
/** Kendi kaydını soran cümle: { tur, … } ya da null. n: sadeleşmiş metin */
export function kendiSorusu(n0) {
  const n = n0.replace(/ölcü|olcus/g, 'olcu'); const kel = n.split(' ').length; if (kel > 13 || EKRAN.test(n) || GENEL.test(n) || NEDIR(n) || ISTEK.test(n) || ISLEYIS.test(n)) return null;
  if (/kac gundur [a-z ]*(kayit|yaz|aralik|ust uste|gir)|(^| )(serim|aralik?siz)[a-z]* .*kac/.test(n)) return { tur: 'seri' };
  if (INCELDI.test(n) && !/(kilo|kg|belim|karn|kalca|gogs|boyn|gobe)/.test(n)) return { tur: 'inceldi' };
  const soru = SORU.test(n) || EKSIZ.test(n); const kisi = KISI.test(n); const zaman = /(^| )(bugun|dun[a-z]*|bu (gece|hafta|ay|sabah|aksam|aralar)|gecen[a-z]*|son|evvelsi|simdi|su an|su ana kadar|haftalik|aylik|toplamda|simdiye|hafta|haftam)( |$)/.test(n) && (kisi || !/(^| )(haftada|gunde|ayda|gunluk|haftalik) .*(kac|ne kadar)/.test(n) || /ortalama|gecen|(^| )(bu|dun|son) /.test(n));
  if (/(^| )hedef(im|ime|imden)( |$)/.test(n) && /(kaldi|kac|ne kadar|uzak|yakin)/.test(n) && !OLCULER.some(([, re]) => re.test(n))) return { tur: 'olcum', id: 'kilo', ne: 'kalan' };
  let id = null; for (const [k, re] of OLCULER) if (re.test(n)) { id = k; break; }
  if (id === 'su' && /(su (an|ana|anda|siralar)( |$))/.test(n) && !/su(yu|yum|yumu) |su (ic|yaz)|litre|bardak/.test(n)) { id = null; for (const [k, re] of OLCULER) if (k !== 'su' && re.test(n)) { id = k; break; } }
  if (id === 'mesafe' && !/(km|kilometre|mesafe)/.test(n) && !/yol[a-z]* (git|yuru|kat|yap)/.test(n)) id = null;
  if (id === 'k' && /(yak(ti|mis|abil)|harca)/.test(n)) id = null; if (id === 'kat' && !/(cik|merdiven|kat sayim|kac kat)/.test(n)) id = null;
  const bolge = id === 'yagOran' || id === 'belKalca' || id === 'kilo' ? null : BOLGE.find(([, re]) => re.test(n)); const olcuSoz = /(olcu|cevre|cm|santim|kac|incel)/.test(n);
  if (!id && GECTI.test(n) && kel <= 9 && !BASKA_KONU.test(n) && (/(^| )(bugun|dun|gun[a-z]*|haf[a-z]*|ay[a-z]*|aralar|zamanlar[a-z]*|pazartesi|sali|carsamba|persembe|cuma|cumartesi|pazar)( |$)/.test(n))) return { tur: 'ozet' };
  if (!soru || AGRI.test(n) || /(^| )(yesem|icsem|yiyeyim|iceyim|ne yesem|ne yiyeyim|onerir misin|oner)( |$)/.test(n)) return null;
  if (bolge && (!id || id === 'k' || id === 'f') && olcuSoz && (kisi || zaman || /(olcu|cevre)/.test(n)) && !/(ayri|fark(i|li))/.test(n)) return { tur: 'bolge', id: bolge[0], ad: bolge[2], ne: tur(n) };
  if (!id) return null; const t = tur(n);
  // Kişinin kendi kaydı olduğu belli olmalı: "nabız kaç" yetmez, "nabzım kaç", "dün nabız kaçtı", "kaç adım attım" yeter
  if (!zaman && /(^| )(uzum|lokum|durum|hosmerim)( [a-z]+){0,2} ?(kac|ne kadar|kalorisi)( |$)/.test(n) && !/(^| )(ben|benim|bugun|aldim|yedim|yemisim|kaldi)( |$)/.test(n)) return null; // “üzüm kaç kalori”: “-üm” burada kişi eki değil
  if (!kisi && !zaman && !['kalan'].includes(t)) return null; if (/(^| )(var|bulunur|olur)( |$)/.test(n) && !zaman && !kisi) return null;
  if (/(^| )[a-z]+(da|de|ta|te) (ne kadar|kac) (kalori|protein|yag|lif|tuz|seker|karbonhidrat)/.test(n) && !zaman) return null; // "yumurtada kaç protein"
  if (/(yemek|menu|tarif|ogun|kahvalti|ogle|aksam yeme)[a-z]*( |$)/.test(n) && ['k', 'c', 'p', 'f', 'l', 's'].includes(id)) return null; // öğün ve yemek soruları kendi katmanında
  if (/\d/.test(n.replace(/vo2|spo2|(son )?\d+ ?(gun|haf|hf|ay)[a-z]*/g, ''))) return null;
  return { tur: 'olcum', id, ne: t };
}
/** Ekran modeli de emin olduğunda: cümlede kişinin günü, dönemi ya da geçmiş eylemi açıkça geçmiyorsa ekran anlatımı önce gelir */
export const kesinKendi = (n) => /(^| )(bugun|dun[a-z]*|bu (gece|hafta|ay|sabah|aksam)|gecen[a-z]*|evvelsi|simdi|su an|su ana kadar|son \d+|kac gundur|hedefime|ne durumda)( |$)|(mistim|mistik|dim|tim|dum|tum|misim|musum)( |$)|(^| )(im|imi)? ?kac( cm| santim| atim)?$/.test(n);
