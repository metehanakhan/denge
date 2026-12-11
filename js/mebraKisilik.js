// Mebra kişiliği (118/anlama; docs/tasarim/MEBRA.md §11): yeni gündelik niyetler, anlaşılmayanlar listesi ("Mebra'ya
// öğret") ve cevap uzunluğu tercihi. Saf: s okunur, yazma yalnız kayıt nesnesiyle (mebra.kayitUygula). Kriz önce gelir
// (mebra.anla); buradaki hiçbir niyet krizin önüne geçmez. Ton: diyetisyenle konuşuyormuş gibi; dinler, yansıtır,
// yargılamaz, öneriyi gerekçesiyle verir ve uygun yerde tek bir soruyla biter.
import { ASISTAN_ADI } from './asistanAd.js';
import * as B from './bedenSohbet.js';

const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], adimlar: [], tepki: null, ...ek });
export const ANLASILMAYAN_SINIR = 30;

// ---------- Anahtar kelimeler (mebra.js KELIMELER'e eklenir) ----------
export const KELIMELER = {
  ogret: [['anlamadigin cumleler', 11], ['anlamadiklarin', 10], ['anlamadiklarini', 10], ['neleri anlamadin', 11], ['sana ogreteyim', 11], ['sana ogretmek istiyorum', 11], ['anlamadigin seyler', 11], ['anlamadigin sorular', 11], ['anlamadigin mesajlar', 11]],
  ogretSil: [['anlamadiklarini sil', 25], ['anlamadiklarini temizle', 25], ['anlamadigin listeyi sil', 25], ['anlamadiklarini unut', 25], ['ogretme listesini sil', 25]],
};
export const ALAN = { ogret: 'sohbet', ogretSil: 'sohbet' };
export const ORNEK = { ogret: `${B.adEki('yonelme')} öğret`, ogretSil: 'Anlamadıklarını sil' };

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
export const CEVAP = {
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
