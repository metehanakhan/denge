// Mebra mini dersler (1.17, docs/tasarim/MEBRA.md §5): js/dersler.js'teki 15 mutfak ve beslenme dersi sohbetten açılır.
// "Bana bir şey öğret", "bugünün dersi", "mini ders", "sıradaki ders", "tuz dersi"; kısa özet (ilk cümle) ve kartta "Devamı".
// Metinler dersler.js'ten olduğu gibi gelir (sayıları foods.js'ten hesaplı); burada yeni cümle ya da sayı yazılmaz.
// Kayıt modunda (hamilelik / emzirme) dersler.js'in nötr metinleri kullanılır: dersler({ kayit: true }).
// Görülen dersler s.mebra.ders listesinde (ders numaraları, en son görülen sonda); sıradaki ders GUN_SIRASI'nda görülmemiş ilk ders.
import { dersler, ders, gununDersi, GUN_SIRASI, DERS_SAYISI } from './dersler.js';
import { gunFarki } from './store.js';

export { DERS_SAYISI };

// Sadeleştirilmiş metin (küçük harf, aksansız) üzerinde çalışır.
const DERS_KELIME = /(^| )(ders|dersi|dersin|dersini|dersler|dersleri|derslerin)( |$)/;
const OGRET = /(^| )(ogret|ogretir misin|ogretsene|ogretebilir misin|ogretin|ogret bana)( |$)/;
const GENEL = /(^| )(mini ders|minik ders|kisa ders|kucuk ders|bir ders|ders ver|ders anlat|ders acar misin|bir sey ogren(mek istiyorum|eyim|elim)?|bisey ogren(mek istiyorum|eyim|elim)?)( |$)/;
const BUGUN = /(^| )(bugunun|bugunku|gunun)( |$)/;
const SIRA = /(^| )(siradaki|sonraki|baska|yeni|diger|bir sonraki)( |$)|bir ders daha|baska bir ders/;
// Konu → ders numarası (dersler.js TANIM); ilk eşleşen kazanır
export const DERS_KONU = [
  [/(^| )(yag|yagi|yaglar|yag kasigi|zeytinyagi?|yagin)( |$)/, 1],
  [/(^| )(kizartma|kizartmasi|kizartmalar|firin|firinda)( |$)/, 2],
  [/(^| )(seker|sekeri|cay|cayi|caydaki seker)( |$)/, 3],
  [/(^| )(protein|proteini|protein tabagi)( |$)/, 4],
  [/(^| )(ekmek|ekmegi|pilav|pilavi|karbonhidrat|bulgur)( |$)/, 5],
  [/(^| )(tuz|tuzu|sodyum)( |$)/, 6],
  [/(^| )(icecek|icecekler|kola|ayran|gazli icecek|meyve suyu)( |$)/, 7],
  [/(^| )(disarida|disarida yemek|disari|doner|restoran|kebap|disarda)( |$)/, 8],
  [/(^| )(lahmacun|lahmacunu)( |$)/, 9],
  [/(^| )(tatli|tatlisi|tatli krizi|sutlac)( |$)/, 10],
  [/(^| )(lif|lifi|tokluk)( |$)/, 11],
  [/(^| )(porsiyon|porsiyonu|tabak|tabagi)( |$)/, 12],
  [/(^| )(uyku|uykusu|istah|uyku ve istah)( |$)/, 13],
  [/(^| )(tarti|tartisi|tarti inisli)( |$)/, 14],
  [/(^| )(kas|kasi|kaslar|kuvvet|kuvvet antrenmani)( |$)/, 15],
];
// Ders olmayan kavramlar: kavram cevabına bağlanır ("kalori açığı dersi")
export const DERS_KAVRAM = [
  [/kalori acig|(^| )acik( |$)/, 'kaloriAcigi'], [/(^| )tdee( |$)/, 'tdee'], [/(^| )bmr( |$)/, 'bmr'], [/(^| )makro/, 'makro'],
  [/ogrenme haftasi/, 'ogrenmeHaftasi'], [/(^| )taban/, 'taban'], [/(^| )kalori/, 'kavramKalori'],
];

// Cümle ders isteği mi? Döner: { tur: 'konu'|'kavram'|'bugun'|'sira', no?, kavram? } ya da null.
// "matematik dersi", "dersim var", "ders çalışmam lazım" ders isteği değildir (konu ve istek kalıbı yok).
export function dersIstegi(n) {
  const ders_ = DERS_KELIME.test(n), ogret = OGRET.test(n), genel = GENEL.test(n);
  if (!ders_ && !ogret && !genel) return null;
  const konu = DERS_KONU.find(([re]) => re.test(n));
  if (konu && (ders_ || ogret)) return { tur: 'konu', no: konu[1] };
  const kavram = DERS_KAVRAM.find(([re]) => re.test(n));
  if (kavram && (ders_ || ogret)) return { tur: 'kavram', kavram: kavram[1] };
  if (ders_ && BUGUN.test(n)) return { tur: 'bugun' };
  if (ders_ && SIRA.test(n)) return { tur: 'sira' };
  if (genel || (ogret && /(^| )(bir sey|bisey|birsey|yeni bir sey|yeni seyler|bir seyler)( |$)/.test(n))) return { tur: 'sira' };
  if (/^(bana )?(ogret|ogretir misin|ogretsene)( bana)?$/.test(n)) return { tur: 'sira' };
  if (ders_ && /^(ders|dersler|mini dersler|derslerim)$/.test(n)) return { tur: 'sira' };
  return null;
}
// "Devamı", "devam et", "daha fazla anlat": son dersin kalanı
export const DERS_DEVAM = /^(devami|devam|devam et|devamini anlat|devamini oku|devamini goster|daha fazla|daha fazla anlat|anlatmaya devam|devamini soyle|ee sonra)$/;

// Görülen derslerden sıradaki: GUN_SIRASI'nda görülmemiş ilk ders; hepsi görüldüyse en eski görülen
export function siradakiDers(gorulen = []) {
  const g = new Set(gorulen);
  const no = GUN_SIRASI.find((x) => !g.has(x));
  return no != null ? { no, hepsi: false } : { no: gorulen[0] ?? GUN_SIRASI[0], hepsi: true };
}
// Planım'daki günün dersiyle aynı: program günü (program.js programGunu) → dersler.gununDersi
export function bugununDersNo(s, bugun) {
  const b = s.program?.baslangic;
  if (!b) return null;
  const g = gunFarki(b, bugun) + 1;
  return g >= 1 ? gununDersi(g, { kayit: false })?.no ?? null : null;
}
// Sayı ile birimi arasında bölünmez boşluk (dersler.js dersKutusu ile aynı kural): dar ekranda "622 / mg" diye kırılmasın
const bolunmez = (s) => s.replace(/(\d) (kcal|mg|g|kg|saat|dk|hafta|gün|lahmacun|bardak|dilim|yeşil|küp|katı)(?=[\s.,;:]|$)/g, '$1 $2');
// Ders metni cümlelere: ilk cümle özet, kalanı "Devamı"
export function dersParcalari(no, { kayit = false } = {}) {
  const d = ders(no, { kayit });
  if (!d) return null;
  // Cümle sonu: nokta / ünlem / soru ve ardından boşluk ("1.938 mg", "0,1 kg" bölünmez)
  const cumle = d.metin.replace(/([.!?])\s+/g, '$1\u0000').split('\u0000').map((x) => bolunmez(x.trim())).filter(Boolean);
  return { no: d.no, id: d.id, baslik: d.baslik, ozet: cumle[0], devam: cumle.slice(1).join(' '), dene: bolunmez(d.dene), metin: d.metin };
}
export const tumDersler = (kayit = false) => dersler({ kayit });
// Görülen ders listesine ekler (tekrar görülen sona taşınır); küçük kalır (en çok 15 numara)
export const gorulenEkle = (l = [], no) => [...(l || []).filter((x) => x !== no), no].slice(-DERS_SAYISI);
