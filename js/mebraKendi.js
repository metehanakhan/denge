// Mebran: kendi kaydını soran cümleler ("nabzım kaç", "bu hafta ortalama proteinim ne", "karnım geçen aydan beri kaç cm indi",
// "son 10 günde kaç gün hedefi aştım", "geçen ay nasıl geçti"). Cümle üç parçaya ayrılır: hangi ölçü, hangi dönem, ne soruluyor.
// Cevap yalnız kayıttan gelir; kayıt yoksa bunu söyler ve nereden girileceğini gösterir. Ekranın kendisini soran cümle
// ("nerede", "nasıl girerim", "ne işe yarar") ve genel bilgi sorusu ("kaç olmalı") buraya girmez. Yorum ve tanı yok.
import { gunEkle } from './store.js';
import { gunToplam, plan, kayitModu, lifHedefi, gunlukSodyumSiniri, vucutYagi, sonOlcumler, suHedefi, adimHedefi, bki } from './calc.js';
import { sayi, ondalik, ondalikSabit } from './ui.js';
import { gunBul, gunAdi } from './mebraKomut.js';
import { saatYaz } from './mebraSaat.js';

const buyuk = (t) => t.charAt(0).toLocaleUpperCase('tr') + t.slice(1);
const ort = (l) => l.reduce((a, x) => a + x, 0) / (l.length || 1);
const top = (l) => l.reduce((a, x) => a + x, 0);
const yuv = (v, b = 10) => Math.round(v * b) / b;
const C = (metin, ek = {}) => ({ metin, niyet: 'kendiVerin', kartlar: [], ciplar: [], eylemler: [], tepki: 'mutlu', adimlar: ['Kayıtlarına baktım'], ...ek });

// ---------- Cümle: ekran mı, genel bilgi mi, kendi kaydı mı ----------
const EKRAN = /(^| )(nerede[a-z]*|nerde[a-z]*|nereye|nereden|nerden|neresi[a-z]*|nasil (gir|ekle|sil|duzelt|yaz|olc|gor|bak|bagla|degis|kaydet|hesapla|ayarla|yap|dusur|artir|azalt|ac|kapat|indir|yuksel|ulas)[a-z]*|ne ise yara[a-z]*|nedir|ne demek|neden|niye|hangi (ekran|sekme|sayfa|menu|baslik|sira)[a-z]*|ekran[a-z]*|sekme[a-z]*|sayfa[a-z]*|kart(i|ta|in|lar)?|kutu[a-z]*|dugme[a-z]*|ayar[a-z]*|grafi[kg][a-z]*|bildirim[a-z]*|hatirlat[a-z]*|gorunmuyo[a-z]*|goremiyo[a-z]*|cikmiyo[a-z]*|gelmiyo[a-z]*|(gir|ekle|yaz|kaydet|duzelt|degistir)(ebil|ece|ice|cem|cam|sem|sam|meli|mali|mek|mak|eyim|ayim|iliyo|ilir)[a-z]*|kaydedili[a-z]*|hesaplani[a-z]*)( |$)/;
const GENEL = /(^| )(olmali[a-z]*|gerek(li|ir|iyo|iyor|en)?|normal|insan[a-z]*|yetiskin[a-z]*|kisi|sayilir|onerilen|saglikli (mi|aralik)|ideal|zararli|faydali|tehlikeli|yasindaki|kadinlarda|erkeklerde)( |$)/;
const ISTEK = /(^| )(gonder|paylas|indir|yazdir|goster|cikti|rapor|ekle|kaydet|sil|duzelt|degistir|ayarla|kapat|baslat)[a-z]*( |$)|(^| )(ozetle|yaz)( |$)/;
const AGRI = /(agri|aci(yo|di)|tutul|sanci|kirildi|sis(ti|iyo)|uyus|zonk)/;
const SORU = /(^| )(kac[a-z]*|ne|neydi|neymis|nasil[a-z]*|mi|mu|miyim|muyum|miyiz|misim|miymis|muymus|miydi|muydu|hangi|ortalama[a-z]*|toplam[a-z]*|son durum|kiyasla[a-z]*|karsilastir[a-z]*|soyle|soylesene|bak|baksana|durum[a-z]*)( |$)/;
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
const BOLGE = [['kalca', /(^| )(kalca|basen)[a-z]*/, 'kalça'], ['gogus', /(^| )(gogus|gogsu)[a-z]*/, 'göğüs'], ['boyun', /(^| )boy(un|nu)[a-z]*/, 'boyun'], ['karin', /(^| )(karn|karin|gobe)[a-z]*/, 'karın'], ['bel', /(^| )bel(i|im|imi|imden|ime|den)?( |$)/, 'bel'], ['omuz', /(^| )om(uz|zu)[a-z]*/, 'omuz'], ['kol', /(^| )(kol(um|umu|umdan)?|pazu[a-z]*)( |$)/, 'pazu'], ['uyluk', /(^| )(uylu[a-z]*|ust bacak[a-z]*)( |$)/, 'uyluk'], ['baldir', /(^| )baldir[a-z]*/, 'baldır']];
const KISI = /(im|imi|um|umu|imda|imdan|umdan|larim|larimi|erim|erimi)( |$)|(^| )(ben|benim|bana|bende|bendeki|benden)( |$)|(dim|tim|dum|tum|misim|musum|yorum|iyom|iyorum|uyorum|yom|ecem|icam|miyim|muyum)( |$)|[a-z]{3,}(mi|ti|du|tu)simdir/;
const GECTI = /(^| )(nasil (gecti|gecti mi|geciyo[a-z]*|gitti|gidiyo[a-z]*|gecmis|gitmis|gittim|gecirdim|gecirmis[a-z]*)|nasildi|nasil bir|ozet[a-z]*|dokum[a-z]*|ne yaptim|iyi miyim|ne durumdayim|rakamlara bak)( |$)/;
const BASKA_KONU = /(sinav|toplanti|(^| )mac|tatil|mulakat|dugun|(^| )is |okul|ders|randevu|bulusma|gorusme|(^| )sen |senin|sene)/;
const INCELDI = /(toplam|kac|ne kadar|olcu)[a-z ]*(incel|kucul)|(^| )(kac|toplam) (cm|santim)[a-z]* (verdim|gitti|kaybettim|eksildi|inceldim)$|incelme[a-z]* (ne|kac|toplam)/;

// ---------- Dönem ----------
const SAYI = { bir: 1, bi: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, onbes: 15, yirmi: 20, otuz: 30 };
const SAY = `(\\d+|${Object.keys(SAYI).join('|')})`; const BIRIM = { gun: 1, haf: 7, hf: 7, ay: 30 };
const haftaBasi = (t) => { const d = new Date(`${t}T12:00:00`).getDay(); return gunEkle(t, -((d + 6) % 7)); };
function donem(n, bugun) {
  const ay = bugun.slice(0, 7); const oa = (() => { const son = gunEkle(`${ay}-01`, -1); return { bas: `${son.slice(0, 7)}-01`, son, ad: 'geçen ay' }; })(); const oh = { bas: gunEkle(haftaBasi(bugun), -7), son: gunEkle(haftaBasi(bugun), -1), ad: 'geçen hafta' };
  const bh = { bas: haftaBasi(bugun), son: bugun, ad: 'bu hafta' }; const ba = { bas: `${ay}-01`, son: bugun, ad: 'bu ay' };
  const m = n.match(new RegExp(`(?:^| )(?:son )?${SAY} ?(gun|haf|hf|ay)[a-z]*( |$)`)); const kac = m && (+m[1] || SAYI[m[1]]);
  if (m && kac > 0 && kac < 400 && (/(^| )son( |$)/.test(n) || /(dir|dur|dan beri|den beri|dir|icinde)( |$)/.test(n)) && !/ once/.test(n)) return { bas: gunEkle(bugun, 1 - kac * BIRIM[m[2]]), son: bugun, ad: `son ${kac} ${{ gun: 'gün', haf: 'hafta', hf: 'hafta', ay: 'ay' }[m[2]]}` };
  const gh = /gecen haf|gecen hf/.test(n); const ga = /gecen ay/.test(n); const h = /(^| )(bu haf|bu hf|haftalik|haftam|hafta)/.test(n.replace(/gecen ha?ft?[a-z]*/g, ' ')); const a = /(^| )(bu ay|aylik|ayim)/.test(n);
  const gore = /(gore|beri|bu yana|bakinca|kiyas|karsilas|kadar)( |$)|(kiyas|karsilas)[a-z]*/.test(n);
  if (gh && (gore || h)) return { ...bh, kiyas: oh }; if (ga && (gore || a)) return { ...ba, kiyas: oa };
  if (gh) return oh; if (ga) return oa; if (h) return bh; if (a) return ba;
  if (/(^| )(bastan beri|basindan beri|en bastan|simdiye kadar toplam|baslangic[a-z]*|toplamda|ilk gunden|basladigimdan)( |$)/.test(n)) return { bas: '0000-00-00', son: bugun, ad: 'başından beri', tum: true };
  if (/(^| )(bu aralar|son zamanlar[a-z]*|son gunler[a-z]*|bu siralar|su siralar)( |$)/.test(n)) return { bas: gunEkle(bugun, -13), son: bugun, ad: 'son 14 gün' };
  return null;
}
const gunBulTum = (n, bugun) => { const d = gunBul(n.replace(/evvelsi gn/, 'evvelsi gun').replace(/pazrtesi/, 'pazartesi'), bugun); if (d) return d; if (/(^| )(dun)[a-z]*( |$)/.test(n)) return gunEkle(bugun, -1); const m = n.match(new RegExp(`(?:^| )${SAY} gun once`)); return m ? gunEkle(bugun, -(+m[1] || SAYI[m[1]])) : null; };
const gunler = (d, ilk) => { const l = []; for (let t = d.bas < ilk ? ilk : d.bas; t <= d.son; t = gunEkle(t, 1)) l.push(t); return l; };

// ---------- Ne soruluyor ----------
function tur(n) {
  if (/(ne zaman|hangi (gun|tarih)[a-z]* (tartil|olc|spor|yaz)|son (sporum|egzersizim|antrenmanim|tartim))/.test(n) && !/en (cok|az|fazla|iyi)/.test(n)) return 'sonne';
  if (/(^| )en (cok|fazla|yuksek|uzun|iyi)( |$)|rekor|zirve/.test(n)) return 'max'; if (/(^| )en (az|dusuk|kisa|kotu)( |$)|unutmus/.test(n)) return 'min';
  if (/kac (gun|gece|kere|kez|defa)( |$)/.test(n) && !/once/.test(n)) return 'gunsay';
  if (/(hedef|sinir|limit|hakk)[a-z]* .*(kaldi|kalan|var|lazim|ne|tut|gec|as|ulas|vardi)|(kaldi|kalan|kalmis|lazim|eksi[gk][a-z]*|hakkim|yerim)[a-z]*( mi| var| kac| ne)?( |$)|daha (lazim|gerek|yesem|icsem|yurusem)/.test(n) && !/kacta kaldi/.test(n)) return 'kalan';
  if (/(asti|asmis|abart|kacirdi|fazla (mi|kac)|tuttu|tutuyo|tuttur|yeter|ihmal|dogru duzgun|az mi|cok mu|ulas(ti|mis)|gectim mi hedef)/.test(n)) return 'asim';
  if (/(art(mis|ti|iyo)|azal|dus(mus|tu|uyo)|in(mis|di|iyo)|gitti|verdim|verdik|vermis|degis|kactan kaca|oynu|sabit|gore|beri|bu yana|kiyasla|karsilastir|bakinca|yukseldi|eksil|gectim mi|daha (cok|az|iyi)|(kilo|kg) (aldim|almisim)|fark)/.test(n)) return 'degisim';
  if (/(^| )(toplam[a-z]*|toplasana|toplasam|toplayinca)( |$)/.test(n)) return 'toplam';
  return 'deger';
}

export const ekranSorusu = (n) => EKRAN.test(n) || GENEL.test(n);
/** Kendi kaydını soran cümle: { tur, … } ya da null. n: sadeleşmiş metin */
export function kendiSorusu(n0) {
  const n = n0.replace(/ölcü|olcus/g, 'olcu'); const kel = n.split(' ').length; if (kel > 13 || EKRAN.test(n) || GENEL.test(n) || ISTEK.test(n)) return null;
  if (INCELDI.test(n) && !/(kilo|kg|belim|karn|kalca|gogs|boyn|gobe)/.test(n)) return { tur: 'inceldi' };
  const soru = SORU.test(n) || EKSIZ.test(n); const kisi = KISI.test(n); const zaman = /(^| )(bugun|dun[a-z]*|bu (gece|hafta|ay|sabah|aksam|aralar)|gecen[a-z]*|son|evvelsi|simdi|su an|su ana kadar|haftalik|aylik|toplam[a-z]*|simdiye|haf[a-z]*)( |$)/.test(n);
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
  if (!kisi && !zaman && !['kalan'].includes(t)) return null; if (/(^| )(var|bulunur|olur)( |$)/.test(n) && !zaman && !kisi) return null;
  if (/(^| )[a-z]+(da|de|ta|te) (ne kadar|kac) (kalori|protein|yag|lif|tuz|seker|karbonhidrat)/.test(n) && !zaman) return null; // "yumurtada kaç protein"
  if (/(yemek|menu|tarif|ogun|kahvalti|ogle|aksam yeme)[a-z]*( |$)/.test(n) && ['k', 'c', 'p', 'f', 'l', 's'].includes(id)) return null; // öğün ve yemek soruları kendi katmanında
  if (/\d/.test(n.replace(/vo2|spo2|(son )?\d+ ?(gun|haf|hf|ay)[a-z]*/g, ''))) return null;
  return { tur: 'olcum', id, ne: t };
}

// ---------- Ölçüler: günlük seri, yazılış, cümle ----------
const gunSeri = (s, al) => Object.keys(s.gunler || {}).sort().map((t) => ({ t, v: al(t, s.gunler[t]) })).filter((x) => x.v > 0);
const besin = (k) => (s) => gunSeri(s, (t) => { const x = gunToplam(t); return x.kayit ? x[k] : 0; }); const hc = (l) => (l || []).map((x) => ({ t: x.t, v: x.deger })).filter((x) => x.v > 0).sort((a, b) => a.t.localeCompare(b.t));
const saatlik = (dk) => saatYaz(dk / 60);
// ad: "dinlenme nabzı", senin: "dinlenme nabzın", y: değer yazılışı, gun: günün cümlesi, topla: dönemde toplanabilir mi
const O = {
  k: { ad: 'kalori', senin: 'yazdığın kalori', al: besin('k'), y: (v) => `${sayi(Math.round(v))} kcal`, fiil: 'yazdın', topla: true, hedef: (s, pl) => pl.kcal ?? pl.hedef, ust: true },
  p: { ad: 'protein', senin: 'yazdığın protein', al: besin('p'), y: (v) => `${sayi(Math.round(v))} g protein`, fiil: 'yazdın', topla: true, hedef: (s, pl) => pl.protein },
  c: { ad: 'karbonhidrat', senin: 'yazdığın karbonhidrat', al: besin('c'), y: (v) => `${sayi(Math.round(v))} g karbonhidrat`, fiil: 'yazdın', topla: true, hedef: (s, pl) => pl.karb, ust: true },
  f: { ad: 'yağ', senin: 'yazdığın yağ', al: besin('f'), y: (v) => `${sayi(Math.round(v))} g yağ`, fiil: 'yazdın', topla: true, hedef: (s, pl) => pl.yag, ust: true },
  l: { ad: 'lif', senin: 'yazdığın lif', al: besin('l'), y: (v) => `${sayi(Math.round(v))} g lif`, fiil: 'yazdın', topla: true, hedef: (s) => lifHedefi(s.profil) },
  s: { ad: 'tuz', senin: 'yazdığın tuz', al: (s) => besin('s')(s).map((x) => ({ t: x.t, v: x.v * 2.5 / 1000 })), y: (v) => `${ondalik(yuv(v))} g tuz`, fiil: 'yazdın', topla: true, hedef: (s) => gunlukSodyumSiniri(s.profil) * 2.5 / 1000, ust: true, sinir: true },
  su: { ad: 'su', senin: 'içtiğin su', al: (s) => gunSeri(s, (t, g) => g.su || 0), y: (v) => `${ondalik(yuv(v / 1000))} litre su`, fiil: 'yazdın', topla: true, hedef: (s, pl, t) => suHedefi(s.profil, s.gunler?.[t]) },
  adim: { ad: 'adım', senin: 'adım sayın', al: (s) => gunSeri(s, (t, g) => g.adim || 0), y: (v) => `${sayi(Math.round(v))} adım`, fiil: 'attın', topla: true, hedef: (s, pl, t) => adimHedefi(t, s).hedef },
  egzersiz: { ad: 'egzersiz', senin: 'egzersiz süren', al: (s) => gunSeri(s, (t, g) => top((g.hareket || []).map((h) => h.dk || 0))), y: (v) => `${sayi(Math.round(v))} dakika egzersiz`, fiil: 'yazdın', topla: true },
  mesafe: { ad: 'mesafe', senin: 'aldığın yol', al: (s) => (s.hcGunluk?.mesafe || []).map((x) => ({ t: x.t, v: x.deger / 1000 })).filter((x) => x.v > 0), y: (v) => `${ondalik(yuv(v))} km yol`, fiil: 'aldın', topla: true },
  kat: { ad: 'kat', senin: 'çıktığın kat', al: (s) => hc(s.hcGunluk?.kat), y: (v) => `${sayi(Math.round(v))} kat`, fiil: 'çıktın', topla: true },
  kilo: { ad: 'tartı', senin: 'tartın', al: (s) => (s.tarti || []).map((x) => ({ t: x.t, v: x.kg })), y: (v) => `${ondalikSabit(v)} kg`, fark: (v) => `${ondalikSabit(v)} kg` },
  bki: { ad: 'vücut kitle indeksi', senin: 'vücut kitle indeksin', al: (s) => (s.tarti || []).map((x) => ({ t: x.t, v: bki(x.kg, s.profil.boy) })), y: (v) => ondalik(yuv(v)), puan: true },
  yagOran: { ad: 'vücut yağı', senin: 'vücut yağı tahminin', al: (s) => { const y = s.saglikVeri?.yagTarti; if (y?.length) return y.map((x) => ({ t: x.t, v: x.yuzde })); return (s.olcum || []).map((o) => { try { return { t: o.t, v: vucutYagi(s.profil, o) }; } catch { return { t: o.t, v: 0 }; } }).filter((x) => x.v > 0); }, y: (v) => `%${ondalik(yuv(v))}`, puan: true, not: 'Bu bir tahmindir, birkaç puan oynayabilir.' },
  belKalca: { ad: 'bel/kalça oranı', senin: 'bel/kalça oranın', al: (s) => (s.olcum || []).filter((o) => o.bel > 0 && o.kalca > 0).map((o) => ({ t: o.t, v: o.bel / o.kalca })), y: (v) => ondalik(yuv(v, 100)), fark: (v) => ondalik(yuv(v, 100)) },
  uyku: { ad: 'uyku', senin: 'uykun', al: (s) => (s.saglikVeri?.uyku || []).filter((x) => x.saat > 0).map((x) => ({ t: x.t, v: x.saat })), y: (v) => saatYaz(v), fiil: 'uyumuşsun', gece: true, topla: true },
  nabiz: { ad: 'dinlenme nabzı', senin: 'dinlenme nabzın', al: (s) => hc(s.saglikVeri?.nabiz), y: (v) => `${ondalik(yuv(v))} atım` },
  spo2: { ad: 'kandaki oksijen', senin: 'kandaki oksijen değerin', al: (s) => hc(s.hcGosterge?.spo2), y: (v) => `%${ondalik(yuv(v))}`, puan: true },
  hrv: { ad: 'kalp hızı değişkenliği', senin: 'kalp hızı değişkenliğin', al: (s) => hc(s.hcGosterge?.hrv), y: (v) => `${ondalik(yuv(v))} ms` },
  solunum: { ad: 'solunum', senin: 'solunum sayın', al: (s) => hc(s.hcGunluk?.solunum), y: (v) => `dakikada ${ondalik(yuv(v))} nefes`, fark: (v) => `${ondalik(yuv(v))} nefes` },
  vo2: { ad: 'kondisyon', senin: 'kondisyon değerin', al: (s) => hc(s.hcGunluk?.vo2), y: (v) => `VO₂ max ${ondalik(yuv(v))}`, puan: true },
};
const NEREDEN = {
  nabiz: 'Saatini bağlarsan kendiliğinden gelir; istersen Sağlık ekranındaki “Dinlenme nabzı” kutusundan elle yazabilirsin.', uyku: '“Gece 12’de yattım 7’de kalktım” diye bana yazabilir ya da Uyku ekranından girebilirsin.', tansiyon: '“Tansiyonum 12’ye 8” diye bana yazarsan kaydederim.',
  yagOran: 'Akıllı tartıdan gelir; mezurayla boyun, bel ve kalçanı girersen ben de hesaplarım.', belKalca: 'Bel ve kalça ölçünü girersen hesaplarım.', kilo: 'Bana “bugün 84,2 kiloyum” yazman yeter.', bki: 'Tartını yazınca hesaplarım.', su: '“2 bardak su içtim” yazarsan eklerim.', adim: 'Adımını telefonun ya da saatin sayabilir, istersen “6.000 adım attım” diye yaz.', egzersiz: '“40 dakika yürüdüm” yazarsan eklerim.', kat: 'Bu değer yalnız saatinden gelir. Saatin sayıyorsa Sağlık ekranından bağla.',
};
const YEMEK = new Set(['k', 'p', 'c', 'f', 'l', 's']);
const SAATTEN = 'Bu değer yalnız saatinden gelir. Saatin ölçüyorsa Sağlık ekranından bağladığında burada görürüm.';
const nereden = (id) => NEREDEN[id] || (YEMEK.has(id) ? 'Yediklerini yazdıkça toplarım.' : SAATTEN);
const eylem = (id, ekran) => (id === 'yagOran' || id === 'belKalca' ? [{ tip: 'olcu', ad: 'Ölçü gir' }] : ekran(id));
const CIP = { k: ['Kaç kalorim kaldı?', 'Bu hafta ortalama kaç kalori aldım?'], p: ['Bu hafta ortalama proteinim kaç?', 'Proteinimi nasıl artırırım?'], c: ['Bu hafta ortalama karbonhidratım kaç?', 'Kaç kalorim kaldı?'], f: ['Bu hafta ortalama yağım kaç?', 'Kaç kalorim kaldı?'], l: ['Bu hafta ortalama lifim kaç?', 'Lifi nasıl artırırım?'], s: ['Bu hafta ortalama tuzum kaç?', 'Tuzu nasıl azaltırım?'], su: ['Bu hafta ne kadar su içtim?', 'Suyum ne durumda?'], adim: ['Bu hafta ortalama adımım kaç?', 'Adımımı nasıl artırırım?'], uyku: ['Daha iyi uyumak için ne yapayım?', 'Bu hafta uyku ortalamam kaç?'], kilo: ['Kilom nasıl gidiyor?', 'Toplam kaç cm inceldim?'], tansiyon: ['Tansiyonu doğru nasıl ölçerim?'], yagOran: ['Nasıl ölçerim?'] };

export function kendiCevabi(n, s, { bugun, ekran = () => [] }) {
  const q = kendiSorusu(n); if (!q) return null; const kayit = kayitModu(s.profil); const d = donem(n, bugun); const gun = !d ? gunBulTum(n, bugun) || (/(^| )(bugun|bu (gece|sabah|aksam)|su ana kadar|simdiye kadar|gunluk)( |$)/.test(n) ? bugun : null) : d.kiyas ? null : gunBulTum(n, bugun); const gAd = (t) => buyuk(gunAdi(t, bugun));
  if (q.tur === 'ozet') return ozet(n, s, bugun, d, gun, kayit);
  if (q.tur === 'inceldi') return inceldi(s, bugun, kayit);
  const ob = q.tur === 'bolge' ? { ad: `${q.ad} ölçüsü`, senin: `${q.ad} ölçün`, al: (z) => (z.olcum || []).filter((x) => x[q.id] > 0).map((x) => ({ t: x.t, v: +x[q.id] })), y: (v) => `${ondalik(yuv(v))} cm` } : O[q.id];
  const id = q.tur === 'bolge' ? 'bolge' : q.id;
  if (id === 'tansiyon') return tansiyon(n, s, bugun, d, gun, gAd, ekran);
  if (id === 'evre' || id === 'uyanma') return evre(id, n, s, bugun, d, gun, gAd, ekran);
  if (id === 'nabizIc') return nabizIc(n, s, bugun, d, gun, gAd, ekran);
  const L = ob.al(s); const ek = { ciplar: CIP[id] || (id === 'bolge' ? ['Toplam kaç cm inceldim?', 'Nasıl ölçerim?'] : []) }; const ey = () => ({ eylemler: id === 'bolge' ? [{ tip: 'olcu', ad: 'Ölçü gir' }] : eylem(id, ekran) });
  if (!L.length) return id === 'mesafe' ? C(`Mesafe kaydın yok; bu değer yalnız saatinden gelir.${yurume(s, bugun, d, gun)}`, ey()) : C(id === 'bolge' ? `${buyuk(q.ad)} ölçün kayıtlı değil. Mezurayla ölçüp Ölçüler ekranından girersen buradan izlerim.` : `${YEMEK.has(id) ? 'Henüz yemek kaydın yok.' : id === 'su' ? 'Henüz su kaydın yok.' : `${buyuk(ob.ad)} kaydın yok.`} ${nereden(id)}`, ey());
  const son = L.at(-1); const Y = ob.y; const farkY = ob.fark || (ob.puan ? (v) => `${ondalik(yuv(v))} puan` : Y); const icinde = (z) => L.filter((x) => x.t >= z.bas && x.t <= z.son);
  const cumle = (v) => (ob.fiil ? `${Y(v)} ${ob.fiil}` : Y(v)); const hedefAl = (t) => { if (kayit || !ob.hedef) return null; try { const h = ob.hedef(s, plan(s.profil), t); return h > 0 ? h : null; } catch { return null; } };
  const kayitYok = (ad) => C(`${buyuk(ad)}${ob.gece && gun ? ' sabahına bağlanan gece' : ''} için ${YEMEK.has(id) ? 'yemek' : id === 'kilo' || id === 'bki' ? 'tartı' : ob.ad} kaydın yok. Son kaydın ${gunAdi(son.t, bugun)}: ${Y(son.v)}.`, ek);
  let ne = q.ne; if (ne === 'toplam' && !ob.topla) ne = 'deger';
  if (ne === 'sonne') return C(id === 'egzersiz' ? sonEgzersiz(s, bugun) : `Son ${ob.ad} kaydın ${gunAdi(son.t, bugun)}: ${Y(son.v)}.`, ek);
  if (ne === 'max' || ne === 'min') {
    const l = d ? icinde(d) : L.filter((x) => x.t > gunEkle(bugun, -30)); const l1 = YEMEK.has(id) || id === 'su' || id === 'adim' ? l.filter((x) => x.t !== bugun) : l; if (!l1.length) return kayitYok(d?.ad || 'son 30 gün'); const z = l1.reduce((a, x) => ((ne === 'max' ? x.v > a.v : x.v < a.v) ? x : a));
    return C(`${buyuk(d?.ad || 'son 30 gün')} en ${ne === 'max' ? (ob.gece ? 'uzun' : 'yüksek') : ob.gece ? 'kısa' : 'düşük'} ${ob.gece ? 'uykun' : ob.senin} ${gunAdi(z.t, bugun)}${ob.gece ? ' sabahına bağlanan gece' : ''}: ${Y(z.v)}.${l1.length < 3 ? ` Bu dönemde ${l1.length} kaydın var.` : ''}`, ek);
  }
  if (ne === 'degisim' && /(bugun|dun)/.test(n) && !d?.kiyas && ob.topla) { const g2 = /gore|gec(tim|mis)|kiyas/.test(n) || /dun.*bugun|bugun.*dun/.test(n); if (g2) { const a = L.find((x) => x.t === bugun)?.v, b = L.find((x) => x.t === gunEkle(bugun, -1))?.v; if (a && b) return C(`Bugün ${cumle(a)}, dün ${Y(b)}. ${Math.abs(a - b) < b * 0.02 ? 'Neredeyse aynı.' : `Bugün ${farkY(Math.abs(a - b))} daha ${a > b ? 'çok' : 'az'}.`}${ob.gece ? '' : ' Bugün henüz bitmedi.'}`, ek); } }
  if (ne === 'degisim') {
    if (d?.kiyas) { const a = icinde(d), b = icinde(d.kiyas); if (!a.length || !b.length) return C(`${buyuk(a.length ? d.kiyas.ad : d.ad)} için ${ob.ad} kaydın yok, bu yüzden karşılaştıramıyorum.${a.length ? ` ${buyuk(d.ad)} ortalaman ${Y(ort(a.map((x) => x.v)))}.` : ` Son kaydın ${gunAdi(son.t, bugun)}: ${Y(son.v)}.`}`, ek); const x = ort(a.map((z) => z.v)), y = ort(b.map((z) => z.v)), f = x - y; const ay = Y(x) === Y(y); return C(`${buyuk(d.ad)} ${ob.ad} ortalaman ${Y(x)}, ${d.kiyas.ad} ${Y(y)}. ${ay ? 'İkisi aynı düzeyde.' : `${buyuk(farkY(Math.abs(f)))} ${f > 0 ? 'yükselmiş' : 'düşmüş'}.`}`, ek); }
    const l = d && !d.tum ? icinde(d) : gun ? L.filter((x) => x.t >= gun) : L; const once = d && !d.tum ? L.filter((x) => x.t < d.bas).at(-1) : null; const sira = once && !ob.topla ? [once, ...l] : l;
    if (sira.length < 2) return C(`${d ? buyuk(d.ad) : 'Bu dönemde'} karşılaştıracak iki ${ob.ad} kaydın yok. Son kaydın ${gunAdi(son.t, bugun)}: ${Y(son.v)}.`, ek);
    if (ob.topla) { const h = Math.floor(sira.length / 2); const x = ort(sira.slice(-Math.min(7, h)).map((z) => z.v)), y = ort(sira.slice(0, Math.min(7, h)).map((z) => z.v)); return C(`Son ${Math.min(7, h)} kaydının ortalaması ${Y(x)}, dönemin başında ${Y(y)}. ${Y(x) === Y(y) ? 'Aynı düzeyde.' : `${buyuk(farkY(Math.abs(x - y)))} ${x > y ? 'yükselmiş' : 'düşmüş'}.`}`, ek); }
    const a = sira[0], b = sira.at(-1), f = yuv(b.v - a.v, 100); if (kayit && (id === 'kilo' || id === 'bki' || id === 'bolge')) return C(`${gAd(a.t)} ${Y(a.v)}, ${gunAdi(b.t, bugun)} ${Y(b.v)}. Bu dönemde değişimi yorumlamıyorum, sorun olursa doktorunla konuş.`, { tepki: 'yumusak' });
    return C(`${buyuk(ob.senin)} ${gunAdi(a.t, bugun)} ${Y(a.v)}, ${gunAdi(b.t, bugun)} ${Y(b.v)}. ${Y(a.v) === Y(b.v) ? 'Değişmemiş.' : `${buyuk(farkY(Math.abs(f)))} ${f > 0 ? 'artmış' : 'azalmış'}.`}${ob.not ? ` ${ob.not}` : ''}`, ek);
  }
  if ((ne === 'gunsay' || (ne === 'asim' && d)) && (id !== 'egzersiz' || ne === 'gunsay')) {
    const z = d || { bas: gunEkle(bugun, -6), son: bugun, ad: 'son 7 gün' }; const l = icinde(z); const asti = /(asti|asmis|abart|kacirdi|gecti|fazla)/.test(n);
    if (id === 'egzersiz' || !(asti || /(tut|hedef|ulas|yeter|az|ihmal)/.test(n)) || !hedefAl(bugun)) return C(id === 'egzersiz' ? (l.length ? `${buyuk(z.ad)} ${l.length} gün egzersiz yazdın, toplam ${sayi(top(l.map((x) => x.v)))} dakika.` : `${buyuk(z.ad)} egzersiz kaydın yok. ${NEREDEN.egzersiz}`) : `${buyuk(z.ad)} ${l.length} ${ob.gece ? 'gecenin' : 'günün'} kaydı var${l.length ? `; ortalama ${Y(ort(l.map((x) => x.v)))}` : ''}.`, ek);
    const say = l.filter((x) => { const h = hedefAl(x.t); return ob.ust ? x.v > h * 1.03 : x.v >= h * 0.97; }).length; const o1 = ort(l.map((x) => x.v)); if (!l.length) return kayitYok(z.ad);
    return C(`${buyuk(z.ad)} ${l.length} günlük kaydın var; ${ob.ust ? (say ? `${say} gün ${ob.sinir ? 'üst sınırın' : 'günlük payının'} üstüne çıkmışsın` : `hiçbirinde ${ob.sinir ? 'üst sınırı' : 'günlük payını'} geçmemişsin`) : say ? `${say} gün hedefini tutturmuşsun` : 'hedefe ulaştığın gün yok'}. Ortalaman ${Y(o1)}, ${ob.sinir ? 'sınırın' : ob.ust ? 'payın' : 'hedefin'} ${Y(hedefAl(bugun))}.`, ek);
  }
  if (id === 'kilo' && ne === 'kalan') { const h = s.profil.hedefKilo; if (kayit || !(h > 0)) return C(`Son tartın ${Y(son.v)} (${gunAdi(son.t, bugun)}).${kayit ? '' : ' Hedef kilon yazılı değil.'}`, ek); const f = son.v - h; return C(f > 0 ? `Hedef kilon ${Y(h)}, son tartın ${Y(son.v)}. Geriye ${Y(f)} kaldı.` : `Hedef kilon ${Y(h)}, son tartın ${Y(son.v)}. Hedefindesin.`, ek); }
  // Dönem: ortalama ya da toplam
  if (d) { const l = icinde(d); if (!l.length) return id === 'mesafe' ? C(`${buyuk(d.ad)} mesafe kaydın yok.${yurume(s, bugun, d, gun)}`, ey()) : id === 'egzersiz' ? C(`${buyuk(d.ad)} egzersiz kaydın yok. ${NEREDEN.egzersiz}`, ek) : kayitYok(d.ad); const o1 = ort(l.map((x) => x.v)); const h = hedefAl(bugun);
    if (id === 'egzersiz') return C(`${buyuk(d.ad)} ${l.length} gün egzersiz yazdın, toplam ${sayi(top(l.map((x) => x.v)))} dakika.`, ek);
    if (ob.gece) return C(`${buyuk(d.ad)} ${l.length} gecenin kaydı var; ${ne === 'toplam' ? `toplam ${Y(top(l.map((x) => x.v)))}, ` : ''}ortalama ${Y(o1)} uyumuşsun.`, ek);
    if (ob.topla) return C(`${buyuk(d.ad)} ${ne === 'toplam' || ['mesafe', 'kat'].includes(id) ? `toplam ${cumle(top(l.map((x) => x.v)))}; günde ortalama ${Y(o1)}` : `günde ortalama ${cumle(o1)}`} (${l.length} günün kaydı).${h ? ` Günlük ${ob.sinir ? 'üst sınırın' : ob.ust ? 'payın' : 'hedefin'} ${Y(h)}.` : ''}`, ek);
    return C(`${buyuk(d.ad)} ${ob.ad} ortalaman ${Y(o1)} (${l.length} kayıt). Son değer ${Y(l.at(-1).v)}, ${gunAdi(l.at(-1).t, bugun)}.`, ek); }
  // Tek gün ya da şu an
  const t = gun || (ob.topla && !ob.gece ? bugun : null); const x = t ? L.find((z) => z.t === t) : son;
  if (id === 'egzersiz' && !x) return C(`${gAd(t)} egzersiz kaydın yok. ${sonEgzersiz(s, bugun)}`, ek);
  if (!x) { if (id === 'mesafe') return C(`${gAd(t)} mesafe kaydın yok.${yurume(s, bugun, null, t)}`, ey()); if (t === bugun && !ob.topla) return C(`Bugün ${ob.ad} kaydın yok. Son ${ob.senin} ${Y(son.v)} (${gunAdi(son.t, bugun)}).`, ek); const h = t === bugun ? hedefAl(t) : null; return C(`${gAd(t)} ${YEMEK.has(id) ? 'yemek' : ob.ad} kaydın yok${YEMEK.has(id) ? `, ${ob.ad} toplamını bu yüzden söyleyemiyorum` : ''}. ${h ? `Günlük ${ob.sinir ? 'üst sınırın' : ob.ust ? 'payın' : 'hedefin'} ${Y(h)}. ${nereden(id)}` : `Son kaydın ${gunAdi(son.t, bugun)}: ${Y(son.v)}.`}`, ek); }
  if (ob.topla && !ob.gece) { const h = hedefAl(x.t); const kal = h ? h - x.v : 0; const hs = ob.sinir ? 'üst sınırın' : ob.ust ? 'payın' : 'hedefin'; const az = Y(Math.abs(kal)); const bg = x.t === bugun; const ekle = !h ? '' : bg ? (kal > h * 0.01 ? ` Günlük ${hs} ${Y(h)}; ${ob.ust ? `${ob.sinir ? 'sınıra' : ''} ${az} yerin var`.trim() : `geriye ${az} kaldı`}.` : ob.ust ? ` Günlük ${hs} ${Y(h)}${kal < -h * 0.03 ? `; ${az} üstündesin, tek gün bir şeyi bozmaz` : ''}.` : ` Günlük hedefin ${Y(h)}, onu tutturdun.`) : ` Günlük ${hs} ${Y(h)}${ob.ust ? (x.v > h * 1.03 ? '; o gün üstüne çıkmışsın, tek gün bir şeyi bozmaz' : '; o gün altında kalmışsın') : x.v >= h * 0.97 ? '; o gün tutturmuşsun' : ''}.`;
    return C(`${gAd(x.t)}${bg ? ' şu ana kadar' : ''} ${cumle(x.v)}.${ekle}`, ek); }
  const h30 = L.filter((z) => z.t > gunEkle(bugun, -30)); const o30 = ['nabiz', 'spo2', 'hrv', 'solunum'].includes(id) && h30.length > 3 ? ` Son 30 gündeki ortalaman ${Y(ort(h30.map((z) => z.v)))}.` : '';
  if (ob.gece) return C(`${x.t === bugun ? 'Bu gece' : x.t === gunEkle(bugun, -1) && gun ? 'Dün sabaha bağlanan gece' : `${gAd(x.t)} sabahına bağlanan gece`} ${Y(x.v)} uyumuşsun.${h30.length > 3 ? ` Son 7 gecenin ortalaması ${Y(ort(L.slice(-7).map((z) => z.v)))}.` : ''}`, ek);
  const ilk = L[0]; const degisim = (id === 'bolge' || id === 'kilo') && !kayit && !gun && ilk.t !== x.t && Y(ilk.v) !== Y(x.v) ? ` İlk ${id === 'kilo' ? 'tartına' : 'ölçüne'} göre ${farkY(Math.abs(x.v - ilk.v))} ${x.v < ilk.v ? 'azaldı' : 'arttı'}.` : '';
  return C(`${gun ? gAd(x.t) : 'Son'} ${ob.senin} ${Y(x.v)}${gun ? '' : ` (${gunAdi(x.t, bugun)})`}.${o30}${degisim}${ob.not ? ` ${ob.not}` : ''}`, ['nabiz', 'spo2', 'hrv', 'solunum', 'vo2'].includes(id) ? { ...ek, ...ey() } : ek);
}

// ---------- Özel ölçüler ----------
function hareketler(s, bugun, d, gun) { const z = d || { bas: gun || bugun, son: gun || bugun }; return Object.keys(s.gunler || {}).filter((t) => t >= z.bas && t <= z.son).sort().flatMap((t) => (s.gunler[t].hareket || []).map((h) => ({ ...h, t }))); }
function yurume(s, bugun, d, gun) { const l = hareketler(s, bugun, d, gun).filter((h) => /yuru|yürü|koş/i.test(`${h.ad}`)); const a = Object.keys(s.gunler || {}).filter((t) => (d ? t >= d.bas && t <= d.son : t === (gun || bugun))).map((t) => s.gunler[t].adim || 0); const ad = top(a); return `${ad ? ` ${d ? buyuk(d.ad) : buyuk(gunAdi(gun || bugun, bugun))} ${sayi(ad)} adım atmışsın.` : ''}${l.length ? ` Yazdığın yürüyüş ${sayi(top(l.map((h) => h.dk || 0)))} dakika.` : ''}`; }
function sonEgzersiz(s, bugun) { const t = Object.keys(s.gunler || {}).filter((x) => x <= bugun && s.gunler[x].hareket?.length).sort().at(-1); return t ? `Son egzersizin ${gunAdi(t, bugun)}: ${s.gunler[t].hareket.map((h) => `${String(h.ad).toLocaleLowerCase('tr')} ${h.dk} dakika`).join(', ')}.` : `Henüz egzersiz kaydın yok. ${NEREDEN.egzersiz}`; }
function tansiyon(n, s, bugun, d, gun, gAd, ekran) {
  const l0 = s.saglikVeri?.tansiyon || []; const cip = { ciplar: CIP.tansiyon }; if (!l0.length) return C(`Tansiyon kaydın yok. ${NEREDEN.tansiyon}`, { eylemler: ekran('tansiyon') }); const e = l0.at(-1); const z = (x) => `${x.buyuk}/${x.kucuk}`; const l = d ? l0.filter((x) => x.t >= d.bas && x.t <= d.son) : gun ? l0.filter((x) => x.t === gun) : [e]; const NOT = ' Değerleri yorumlamam, hekimine gösterebilirsin.';
  if (!l.length) return C(`${d ? buyuk(d.ad) : gAd(gun)} tansiyon kaydın yok. Son kaydın ${gunAdi(e.t, bugun)}: ${z(e)}.`, cip); const o1 = (a) => `${Math.round(ort(a.map((x) => x.buyuk)))}/${Math.round(ort(a.map((x) => x.kucuk)))}`;
  if (d?.kiyas) { const b = l0.filter((x) => x.t >= d.kiyas.bas && x.t <= d.kiyas.son); if (b.length) return C(`${buyuk(d.ad)} tansiyon ortalaman ${o1(l)}, ${d.kiyas.ad} ${o1(b)}.${NOT}`, cip); }
  return C(d ? `${buyuk(d.ad)} ${l.length} tansiyon kaydın var; ortalama ${o1(l)}, sonuncusu ${gunAdi(l.at(-1).t, bugun)} ${z(l.at(-1))}.${NOT}` : `${gun ? `${gAd(gun)} tansiyonun` : 'Son tansiyon kaydın'} ${z(l.at(-1))}${gun ? '' : ` (${gunAdi(e.t, bugun)})`}.${NOT}`, cip);
}
function evre(id, n, s, bugun, d, gun, gAd, ekran) {
  const l0 = (s.saglikVeri?.uyku || []).filter((x) => x.saat > 0); if (!l0.length) return C(`Uyku kaydın yok. ${NEREDEN.uyku}`, { eylemler: ekran('uyku') });
  const l = d ? l0.filter((x) => x.t >= d.bas && x.t <= d.son) : gun ? l0.filter((x) => x.t === gun || (x.t === bugun && gun === gunEkle(bugun, -1) && /gece/.test(n))).slice(-1) : l0.slice(-1); const cip = { ciplar: ['Uyku evreleri ne demek?', 'Daha iyi uyumak için ne yapayım?'] };
  if (id === 'uyanma') { const u = l.filter((x) => x.evre?.u > 0); return C(u.length ? `${d ? `${buyuk(d.ad)} gecede ortalama` : 'O gece'} ${Math.round(ort(u.map((x) => x.evre.u)))} dakika uyanık kalmışsın. Kaç kez uyandığını sayı olarak tutmuyorum.` : 'Kaç kez uyandığın kayıtlarda yok; saatin evreleri gönderirse Uyku ekranında uyanık geçen süreyi görürsün.', { ...cip, eylemler: ekran('uyku') }); }
  const k = /rem/.test(n) ? 'r' : /hafif/.test(n) ? 'h' : 'd'; const AD = { r: 'REM', h: 'hafif uyku', d: 'derin uyku' }[k]; const dk = (x) => { if (x.evre) return x.evre[k] || 0; if (!x.derin) return 0; const t = x.saat * 60; return k === 'd' ? t * x.derin / 100 : k === 'r' ? t * (x.rem || 0) / 100 : t * (100 - x.derin - (x.rem || 0)) / 100; }; const v = l.map(dk).filter((x) => x > 0);
  if (!v.length) return C(`${d ? buyuk(d.ad) : gun ? gAd(gun) : 'Son gecen'} için ${AD} kaydı yok. Evreler yalnız saatinden gelir.`, { ...cip, eylemler: ekran('uyku') }); return C(d ? `${buyuk(d.ad)} gecede ortalama ${saatlik(ort(v))} ${AD} görünüyor (${v.length} gece).` : `${l[0].t === bugun ? 'Bu gece' : `${gAd(l[0].t)} sabahına bağlanan gece`} ${saatlik(v[0])} ${AD} görünüyor.`, cip);
}
function nabizIc(n, s, bugun, d, gun, gAd, ekran) {
  const min = /(en az|en dusuk|inmis|indi)/.test(n); const l0 = (s.hcGunluk?.kalp || []).filter((x) => x.max > 0); const l = d ? l0.filter((x) => x.t >= d.bas && x.t <= d.son) : l0.filter((x) => x.t === (gun || bugun));
  if (l.length) { const v = min ? Math.min(...l.map((x) => x.min)) : Math.max(...l.map((x) => x.max)); return C(`${d ? buyuk(d.ad) : gAd(l[0].t)} en ${min ? 'düşük' : 'yüksek'} nabzın ${sayi(v)} atım.${min ? '' : ' Saatine göre günün çizgisi Nabız kutusunda.'}`, { eylemler: ekran('nabiz') }); }
  const e = (s.saglikVeri?.nabiz || []).at(-1); return C(`Gün içindeki en ${min ? 'düşük' : 'yüksek'} nabzın kayıtlarımda yok; bunu yalnız saatin gönderir.${e ? ` Dinlenme nabzın ${gunAdi(e.t, bugun)} ${e.deger} atım.` : ''}`, { eylemler: ekran('nabiz') });
}
function inceldi(s, bugun, kayit) {
  if (kayit) return C('Bu dönemde ölçü değişimini izlemiyorum; bedenin şu an başka bir iş yapıyor. Sorun olursa doktorunla konuş.', { tepki: 'yumusak' });
  const { ilk, son, tarih } = sonOlcumler(); const l = BOLGE.map(([id, , ad]) => ({ ad, f: son[id] != null && ilk[id] != null ? yuv(ilk[id] - son[id]) : 0 })).filter((x) => x.f > 0); const say = (s.olcum || []).length; const e = { eylemler: [{ tip: 'olcu', ad: 'Ölçü gir' }] };
  if (say < 2) return C(say ? 'Tek ölçü kaydın var, karşılaştıracak ikinci bir ölçü gerekiyor. İki hafta arayla ölçersen farkı söylerim.' : 'Henüz ölçü kaydın yok. Mezurayla boynunu, belini, karnını ve kalçanı girersen farkı buradan izlerim.', e);
  if (!l.length) return C('İlk ölçünle son ölçün arasında incelen bir bölge görünmüyor. Ölçüler su ve saatle oynar, iki hafta sonra bir daha bakalım.', e);
  return C(`İlk ölçünden bu yana toplam ${ondalik(yuv(top(l.map((x) => x.f))))} cm inceldin: ${l.sort((a, b) => b.f - a.f).map((x) => `${x.ad} ${ondalik(x.f)} cm`).join(', ')}. Son ölçün ${gunAdi(Object.values(tarih).sort().at(-1), bugun)}.`, { ciplar: ['Kilom nasıl gidiyor?', 'Nasıl ölçerim?'] });
}
function ozet(n, s, bugun, d, gun, kayit) {
  if (!d) { const t = gun || bugun; if (t === bugun) return null; const x = gunToplam(t); const g = s.gunler?.[t]; if (!x.kayit && !g?.adim && !g?.su) return C(`${buyuk(gunAdi(t, bugun))} için kaydın yok.`, { ciplar: ['Bu hafta nasıl geçti?'] }); const l = [x.kayit ? `${sayi(Math.round(x.k))} kcal ve ${sayi(Math.round(x.p))} g protein` : '', g?.su ? `${ondalik(Math.round(g.su / 100) / 10)} litre su` : '', g?.adim ? `${sayi(g.adim)} adım` : ''].filter(Boolean); return C(`${buyuk(gunAdi(t, bugun))} yazdıkların: ${l.join(', ')}.${g?.hareket?.length ? ` Hareket: ${g.hareket.map((h) => `${h.ad.toLocaleLowerCase('tr')} ${h.dk} dk`).join(', ')}.` : ''}`, { ciplar: ['Dün ne yedim?', 'Bu hafta nasıl geçti?'] }); }
  const tum = gunler(d, Object.keys(s.gunler || {}).sort()[0] || d.son); const y = tum.map((t) => ({ t, x: gunToplam(t), g: s.gunler?.[t] })).filter((z) => z.x.kayit); const ad = tum.map((t) => s.gunler?.[t]?.adim || 0).filter(Boolean); const tr = (s.tarti || []).filter((x) => x.t <= d.son); const ilk = tr.filter((x) => x.t < d.bas).at(-1) || tr.find((x) => x.t >= d.bas); const son = tr.filter((x) => x.t >= d.bas).at(-1); const hr = tum.flatMap((t) => s.gunler?.[t]?.hareket || []); const uy = (s.saglikVeri?.uyku || []).filter((x) => x.t >= d.bas && x.t <= d.son && x.saat > 0);
  if (!y.length && !ad.length && !son && !uy.length) return C(`${buyuk(d.ad)} için kaydın yok, bu yüzden nasıl geçtiğini söyleyemiyorum. Bugün bir öğün yazarsan yeni sayfa açılır.`, { ciplar: ['Yemek ekleyeceğim'] });
  const l = [];
  if (y.length) l.push(`${y.length} gün öğün yazdın, günde ortalama ${sayi(Math.round(ort(y.map((z) => z.x.k))))} kcal ve ${sayi(Math.round(ort(y.map((z) => z.x.p))))} g protein`);
  if (!kayit && son && ilk && ilk.t !== son.t) { const f = Math.round((son.kg - ilk.kg) * 10) / 10; l.push(f < 0 ? `tartı ${ondalikSabit(-f)} kg azaldı` : f > 0 ? `tartı ${ondalikSabit(f)} kg arttı` : 'tartı aynı kaldı'); }
  if (ad.length) l.push(`adım ortalaman ${sayi(Math.round(ort(ad)))}`); if (hr.length) l.push(`${hr.length} hareket kaydın toplam ${sayi(hr.reduce((a, h) => a + (h.dk || 0), 0))} dakika`); if (uy.length) l.push(`uykun ortalama ${saatYaz(ort(uy.map((x) => x.saat)))}`);
  return C(`${buyuk(d.ad)}: ${l.join('; ')}.${d.son === bugun && tum.length < 4 ? ' Daha başındayız, devamı gelir.' : ''}`, { ciplar: ['Nerede zayıfım?', 'Kilom nasıl gidiyor?', 'Bu hafta ortalama proteinim kaç?'] });
}
