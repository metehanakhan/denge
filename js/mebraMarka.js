// Mebran'ın giyim markası bilgisi (24 Aralık). Marka listesi koddaki beden tablolarından okunur (js/bedenHesap.js markaKapsami);
// yeni marka eklenince burada bir şey yazmak gerekmez. Tablosu olmayan markada beden uydurulmaz: açıkça söylenir, markaların
// ortak sonucuna yönlendirilir.
import { markaKapsami } from './bedenHesap.js';
import { TAKMA_AD, sadelestir, uzaklik } from './bedenSohbet.js';

// Halkın yazdığı ve söylediği biçimler (TAKMA_AD'e ek; sadeleştirilmiş)
const SOYLEYIS = {
  Zara: ['zaara'], 'LC Waikiki': ['elci', 'el si', 'el ci', 'elsi waikiki', 'vaikiki', 'lcv'], 'H&M': ['heyndem', 'eyc end em', 'h and em'], DeFacto: ['de facto', 'defakto', 'de fakto'], Koton: ['kotton'],
  'Trendyol Collection': ['trendyol', 'trendyolmilla', 'trendiyol'], 'U.S. Polo Assn.': ['us polo', 'uspolo', 'yu es polo', 'polo assn', 'u s polo'], 'Jack & Jones': ['jack jones', 'jack and jones', 'cek cons', 'jak cons', 'jack ve jones'],
  Puma: ['puma'], Decathlon: ['dekatlon', 'decatlon', 'dekathlon'], Uniqlo: ['unıqlo', 'uniklo', 'yuniklo'], "Levi's": ['levis', 'levays', 'livays', 'livis', 'levi'], Bershka: ['berska', 'bereska', 'berşka'],
  'Massimo Dutti': ['massimo', 'masimo dutti', 'massimo duti', 'masimo duti'], 'Pull&Bear': ['pull bear', 'pull and bear', 'pul ber', 'pull ve bear', 'pulenber', 'pullbear'], Mango: ['mango'], ASOS: ['asos', 'eysos'],
  'Tommy Hilfiger': ['tommy', 'tomi hilfiger', 'tommy hilfigir', 'tomy hilfiger'], Hummel: ['humel', 'hamel'], GAP: ['gap', 'gep'], Guess: ['guess', 'ges'], Lacoste: ['lakos'], 'Under Armour': ['under armor', 'andir armir', 'ua'],
  Wrangler: ['vrangler', 'wrengler'], 'New Balance': ['nb', 'new balans', 'niu balans'], 'The North Face': ['north feys', 'nort face', 'tnf'], 'Marks & Spencer': ['marks', 'marks spenser', 'marks end spencer', 'm s'], Cacharel: ['kaşarel', 'casharel', 'cacarel'],
  'Calvin Klein': ['ck', 'kalvin klayn', 'kelvin klein', 'calvin klayn'], 'Pierre Cardin': ['pier kardin', 'pierre kardin', 'pyer kardin'], Mavi: [], Nike: ['nayki'], Adidas: ['adidaz', 'aditas'],
};
// Türkiye'de sık sorulan ama beden tablosu bizde olmayan markalar (yalnız "tablosu bende yok" demek için; bedeni uydurulmaz)
const TABLOSUZ = ["Colin's|colins|kolins", 'Kiğılı|kigili', 'Stradivarius|stradivarius|stradivaryus|stradi', 'Network|network', 'Beymen|beymen', 'Damat|damat tween', 'Sarar|sarar', 'Vakko|vakko', 'Penti|penti', 'LTB|ltb', 'Oxxo|oxxo', 'Yargıcı|yargici', 'Twist|twist', 'Machka|machka|macka', 'Avva|avva', 'Altınyıldız|altinyildiz', 'Hatemoğlu|hatemoglu',
  'Kip|kip giyim', 'Tudors|tudors', 'Lufian|lufian', 'Ramsey|ramsey', 'Shein|shein|sheyn|siyin', 'Reebok|reebok|ribok', 'Fila|fila', 'Champion|champion', 'Superdry|superdry', 'Columbia|columbia', 'Skechers|skechers|skecers', 'Converse|converse|konvers', 'Vans|vans', 'Ralph Lauren|ralph lauren|ralf loren', 'Diesel|diesel', 'Hugo Boss|hugo boss|boss', 'Gucci|gucci', 'Loft|loft', 'Oysho|oysho', 'Dockers|dockers', 'Boyner|boyner', 'Benetton|benetton', 'Zalando|zalando', 'Sefamerve|sefamerve', 'Modanisa|modanisa', 'Flo|flo', 'Kinetix|kinetix', 'Bilcee|bilcee', 'Lufyan|lufyan'].map((x) => { const [ad, ...l] = x.split('|'); return [ad, l.length ? l : [sadelestir(ad)]]; });
const EKLER = '(da|de|ta|te|dan|den|tan|ten|a|e|ya|ye|in|nin|un|nun|i|yi|u|yu|taki|teki|daki|deki|dayim|deyim|tayim|teyim|yla|yle|la|le|li|lu)?';
const re = (a) => new RegExp(`(^| )${a.replace(/[.*+?^$()[\]{}|\\]/g, '\\$&')}${EKLER}(?= |$)`);
const GUNLUK = new Set(['gap', 'ges', 'gep', 'nb', 'ck', 'ua', 'm s', 'levi', 'marks', 'elci', 'el ci', 'el si', 'tommy', 'massimo', 'network', 'loft', 'boss', 'flo', 'twist', 'columbia', 'vans', 'diesel', 'mavi', 'lee']); // başka anlamı da olan sözler: yalnız beden cümlesinde
let dizin = null;
const kur = () => (dizin ||= markaKapsami().flatMap(({ marka }) => [...new Set([sadelestir(marka), sadelestir(marka).replace(/ /g, ''), ...(TAKMA_AD[marka] || []), ...(SOYLEYIS[marka] || []).map(sadelestir)])].filter(Boolean).map((a) => [a, re(a), marka])).sort((x, y) => y[0].length - x[0].length));
/** Metindeki marka: { marka } (tablosu var), { tablosuz: ad } ya da null. n: sadeleştirilmiş metin; beden: cümle beden soruyor mu */
export function markaTani(n, beden = true) {
  const b = ` ${n} `.replace(/\s+/g, ' ').trim();
  for (const [a, r, marka] of kur()) if ((beden || !GUNLUK.has(a)) && r.test(b)) return { marka, soz: b.match(r)[0].trim() };
  for (const [ad, l] of TABLOSUZ) if (l.some((a) => (beden || !GUNLUK.has(a)) && re(a).test(b))) return { tablosuz: ad };
  if (beden) for (const t of b.split(' ')) if (t.length >= 6) for (const [a, , marka] of kur()) if (a.length >= 6 && !a.includes(' ') && a[0] === t[0] && (uzaklik(t, a) <= 1 || (t.length > a.length && uzaklik(t.slice(0, a.length), a) <= 1))) return { marka, soz: t };
  return null;
}
const TUR_AD = { ust: 'üst', gomlek: 'gömlek', dis: 'dış giyim', pantolon: 'pantolon', jean: 'jean', takim: 'takım', elbise: 'elbise' };
const C = (metin, ek = {}) => ({ metin, niyet: 'markalar', kartlar: [], ciplar: [], eylemler: [], adimlar: ['Beden tablolarına baktım'], tepki: 'mutlu', ...ek });
const dizi = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} ve ${l.at(-1)}` : l[0]);
const LISTE = /(^| )(hangi|ne|kac|neler|tum|butun) (giyim |kiyafet |giysi )?marka[a-z]*( |$)|marka[a-z]* (listesi|neler|hangileri|var)|(^| )marka listesi/;
const BEDEN_SOZ = /(beden|numara|giy(er|iyo|mel|sem)|olur( |$)|uyar( |$)|kac al|tablo)/;
/** "hangi markalar var", "Colin's'te bedenim ne", "Lacoste'u biliyor musun"; ilgisizse null */
export function markaCevabi(n, s) {
  const cins = s.profil?.cinsiyet === 'k' ? 'k' : 'e';
  if (LISTE.test(n) && !/(saat|yogurt|sut|ekmek|urun|protein|market|cikolata|peynir|bedenim var|bedenim yok|uyuyor|uyar)/.test(n)) {
    const l = markaKapsami(cins).map((x) => x.marka), hep = markaKapsami().length;
    return C(`Senin için ${l.length} markanın beden tablosunu biliyorum: ${dizi(l)}.${hep > l.length ? ` Kadın ve erkek birlikte ${hep} marka.` : ''} Birini söyle, bedenini bulayım.`, { ciplar: [`${l[0]} bedenim ne?`, 'Hangi markalarda bedenim var?', 'Mağazadayım'] });
  }
  if (!/(beden|numara|tablo|marka)/.test(n) && !(BEDEN_SOZ.test(n) && /(kac|ne) /.test(n))) return null;
  const m = markaTani(n); if (!m) return null;
  if (m.tablosuz) return C(`${m.tablosuz} için resmî beden tablosu bende yok, uydurmak istemem. Markaların çoğuna göre bedenini söyleyebilirim; ${m.tablosuz} tablosunu bulursan “Kendi tablomu ekle” ile kaydet, oradan da bakarım.`, { niyet: 'markaBilinmiyor', ciplar: ['Üst bedenim ne?', 'Pantolon bedenim ne?', 'Kendi tablomu ekle', 'Hangi markalar var?'] });
  if (/(tablosu|markasini|markasi) (var|biliyo|sende)|biliyo[a-z]* musun|(^| )var mi( |$)/.test(n)) { const t = markaKapsami().find((x) => x.marka === m.marka)?.turler?.[cins]; return C(t?.length ? `Evet, ${m.marka} tablosu bende var: ${dizi(t.map((x) => TUR_AD[x] || x))}.` : `${m.marka} tablosu yalnız ${cins === 'k' ? 'erkek' : 'kadın'} giyimi için var.`, { ciplar: t?.length ? [`${m.marka} bedenim ne?`] : ['Hangi markalar var?'] }); }
  return /(bedenim|bedeni[mn]|beden giy|numara)/.test(n) && !/(tablo|ekle|nasil (bul|olc)|nerede|ekran)/.test(n) ? 'beden' : null; // kendi bedeni: beden sohbeti cevaplar
}
/** Beden sorusundaki yanlış yazılmış marka adını tablodaki adına çevirir ("de factoda bedenim ne" → "DeFacto bedenim ne"); başka cümleye dokunmaz */
export function markaDuzelt(metin) {
  const n = sadelestir(metin); if (!BEDEN_SOZ.test(n)) return metin;
  const m = markaTani(n); if (!m?.marka || !m.soz || new RegExp(`(^| )${sadelestir(m.marka).replace(/[.*+?^$()[\]{}|\\]/g, '\\$&')}`).test(n)) return metin;
  return n.replace(m.soz, m.marka);
}
