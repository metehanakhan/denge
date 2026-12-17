// Mebra sözlüğü (118/anlama; docs/tasarim/MEBRA.md §11): kısaltma, emoji, ağız ve tekrar harf düzeltmesi, ayrık/bitişik
// soru eki, ifadelerde yazım hatası payı, ek anahtar kelimeler ve "Bunu mu demek istedin?" için yakın niyet araması.
// Saf ve internetsiz; anla() puanlamadan önce metni burada sadeleştirir. Kriz anahtarlarına dokunulmaz (mebra.js).
import * as B from './bedenSohbet.js';

// ---------- 1. Emoji → kelime (sadeleştirme emojileri siler; anlamı kaybolmasın) ----------
const EMOJI = [
  [/[😂🤣😆😹]/gu, ' hahaha '], [/[😄😁😃😀]/gu, ' hahaha '], [/[🙏]/gu, ' tesekkurler '], [/[👋]/gu, ' selam '],
  [/[😢😭😞😔☹🙁😟]/gu, ' uzgunum '], [/[👍👌]/gu, ' tamam '], [/[😴🥱]/gu, ' uykum var '], [/[❤💖💕😍🥰😘]/gu, ' kalbim '],
];
export function emojiCevir(ham) {
  let x = String(ham ?? '');
  for (const [re, k] of EMOJI) x = x.replace(re, k);
  return x;
}

// ---------- 2. Kelime düzeyinde kısaltma ve ağız (sadeleştirilmiş harflerle) ----------
export const KISALTMA = {
  slm: 'selam', slmlar: 'selamlar', mrb: 'merhaba', mrhb: 'merhaba', mrba: 'merhaba', meraba: 'merhaba', merhba: 'merhaba', mrbler: 'merhabalar',
  gnydn: 'gunaydin', gunaydinn: 'gunaydin', nbr: 'naber', nabr: 'naber', napim: 'ne yapayim', napiyim: 'ne yapayim', naapim: 'ne yapayim', napcam: 'ne yapayim',
  tsk: 'tesekkurler', tskler: 'tesekkurler', tsklr: 'tesekkurler', tskr: 'tesekkurler', tesekkr: 'tesekkurler', saol: 'sagol', saolun: 'sagolun', sagolun: 'sagol', eyw: 'eyvallah', eyv: 'eyvallah',
  kc: 'kac', nasi: 'nasil', nasl: 'nasil', naslsn: 'nasilsin', nslsn: 'nasilsin', nasilsn: 'nasilsin',
  bi: 'bir', bisi: 'bir sey', bise: 'bir sey', bisey: 'bir sey', birsey: 'bir sey', biseyler: 'bir seyler', birseyler: 'bir seyler', bisiler: 'bir seyler',
  yaa: 'ya', tmm: 'tamam', tmam: 'tamam', tamm: 'tamam', ok: 'tamam', oki: 'tamam', okey: 'tamam', okay: 'tamam',
  yiyim: 'yiyeyim', yiyem: 'yiyeyim', yicem: 'yiyecegim', yiycem: 'yiyecegim', ycem: 'yiyecegim', icem: 'icecegim', yapcam: 'yapacagim', yapim: 'yapayim',
  pisiriyim: 'pisireyim', pisirim: 'pisireyim', napiyosun: 'ne yapiyorsun', napiyosn: 'ne yapiyorsun', napiyon: 'ne yapiyorsun', napion: 'ne yapiyorsun', nabiyon: 'ne yapiyorsun', napyon: 'ne yapiyorsun',
  nolur: 'ne olur', noldu: 'ne oldu', nerde: 'nerede', burda: 'burada', orda: 'orada', sole: 'soyle', sle: 'soyle', soylesene: 'soyle',
  cokk: 'cok', bugn: 'bugun', aksm: 'aksam', aksamm: 'aksam', kahvalt: 'kahvalti', kahvlti: 'kahvalti', klr: 'kalori',
  slmun: 'selamun', aleykm: 'aleykum', hyrli: 'hayirli', iyiki: 'iyi ki', herseyi: 'her seyi', hersey: 'her sey', hicbirsey: 'hicbir sey',
  kdr: 'kadar', zmn: 'zaman', dha: 'daha', nedr: 'nedir', // 120/mebran
};
// Tek başına yazılınca anlamı olan kısa mesajlar (cümlenin içinde dönüştürülmez: "as" bir kelime de olabilir)
const TEK = { as: 'selam', sa: 'selam', bb: 'bay bay', bye: 'bay bay', by: 'bay bay', lol: 'hahaha', xd: 'hahaha', sjsj: 'hahaha', ty: 'tesekkurler', thx: 'tesekkurler', eyw: 'eyvallah' };
// Bitişik soru eki: "yapabilirmisin" → "yapabilir misin", "varmi" → "var mi" (kısa "mi/mu" yalnız bilinen köklerde)
const UZUN_EK = /^(.{2,}?)(misiniz|musunuz|misin|musun|miyim|muyum|miyiz|muyuz|midir|mudur|mudur)$/;
const KISA_EK_KOK = new Set(['var', 'yok', 'olur', 'iyi', 'dogru', 'guzel', 'saglikli', 'kalorili', 'zararli', 'gerek', 'lazim', 'tamam', 'mumkun', 'normal', 'uygun', 'faydali', 'yararli', 'kaldi', 'yetti', 'yeter', 'oldu', 'verdim', 'aldim', 'ictim', 'yedim', 'yazdim', 'zayifladim', 'dustu', 'artti', 'gercek', 'canli', 'robot', 'bot', 'sen', 'ben', 'bu', 'o', 'hamile', 'acik', 'kapali']);
// Laf arası dolgu ("ya", "abi", "kanka", "hocam", "acaba", "lutfen"): puanı bozmasın diye anahtar aramasında atlanır
export const DOLGU = new Set(['abi', 'abla', 'kanka', 'hocam', 'acaba', 'lutfen', 'yahu', 'ki', 'ee', 'hmm', 'hmmm', 'sey', 'valla', 'vallahi', 'yav', 'kardesim', 'dostum', 'canim benim']);

// Bir kelimeyi düzelt: tekrar harf, ağız ("-yom", "-yo"), kısaltma, bitişik soru eki
export function kelimeDuzelt(w) {
  if (!w || /\d/.test(w)) return w;
  let x = w.replace(/([a-z])\1{2,}/g, '$1'); // "selaaam", "cooook"
  if (x.length >= 5 && /([a-z])\1$/.test(x) && !/(ss|ll|tt)$/.test(x)) x = x.slice(0, -1); // "merhabaa", "selamm", "tamamm"
  if (KISALTMA[x]) return KISALTMA[x];
  if (x.length >= 6 && /[iu]yom$/.test(x)) x = `${x.slice(0, -3)}yorum`; // "vermiyom", "yapiyom"
  else if (x.length >= 6 && /[iu]yon$/.test(x) && !/(siyon|sampiyon)$/.test(x)) x = `${x.slice(0, -3)}yorsun`; // "biliyon"
  else if (x.length >= 5 && /[iu]yo$/.test(x)) x = `${x.slice(0, -2)}yor`; // "gidiyo", "olmuyo"
  if (KISALTMA[x]) return KISALTMA[x];
  const u = x.match(UZUN_EK);
  if (u && u[1].length >= 2) return `${KISALTMA[u[1]] || u[1]} ${u[2]}`;
  const k = x.match(/^(.+?)(mi|mu)$/);
  if (k && KISA_EK_KOK.has(k[1])) return `${k[1]} ${k[2]}`;
  return x;
}
// Gülme: "hahaha", "jsjsjs", "hshshs", "ahahah", "kshdkshd" (anlamsız klavye dizisi değil, ritmik)
export const GULME = /^(?:(?:ha|he|ah|hah|hha){2,}h?|(?:js|sj|hs|sh|jd){2,}[a-z]?|(?:hi){3,}|kahkaha|hahah?)$/;

// Sadeleştirilmiş metni Mebra için düzelt. Döner { n, t } (değişmediyse aynısı)
export function normalle(v) {
  const n0 = B.sadelestir(emojiCevir(v.ham));
  let t = n0 ? n0.split(' ') : [];
  if (t.length === 1 && TEK[t[0]]) return { n: TEK[t[0]], t: TEK[t[0]].split(' ') };
  t = t.flatMap((w) => kelimeDuzelt(w).split(' '));
  if (t.length && t.every((w) => GULME.test(w) || ['cok', 'iyi', 'komik', 'ya'].includes(w)) && t.some((w) => GULME.test(w))) t = t.map((w) => (GULME.test(w) ? 'hahaha' : w));
  const n = t.join(' ');
  return { n, t: n ? n.split(' ') : [] };
}

// ---------- 3. Anahtar arama: önce kesin (beden motorunun kuralı), sonra ifadede yazım hatası payı ----------
// Boşluklu ifadede her kelime sırayla: ≤ 3 harf tam; son kelimeye ek payı; 5+ harfte bir harf hata (sözlükte olmayan
// kelimede, ilk harf tutarsa). Yalnız hata payıyla tutan ifade bir puan eksik sayılır (aşırı eşleşmeye karşı).
const kelimeTutar = (tok, w, son) => {
  if (tok === w) return true;
  if (son && w.length >= 2 && tok.startsWith(w) && tok.length - w.length <= 6) return true;
  if (w.length < 5) return false;
  // Ara kelimede ek payı yok ("kilomu nasıl" "kilom nasıl" sayılmaz); yalnız bir harflik yazım hatası
  if (!son) return !tok.startsWith(w) && Math.abs(tok.length - w.length) <= 1 && B.kokEslesir(tok, w);
  return B.kokEslesir(tok, w);
};
export const YARIN_MENU = /(^| )(yarinin menusu[a-z]*|yarin icin menu[a-z]*|yarina menu[a-z]*|menuyu hazirla[a-z]*|menumu hazirla[a-z]*|menu hazirlar misin|yarin icin ne yesem|yarin ne yiyecegim|yarin ne yiyelim)( |$)/;
export function ifadeYakin(t, ifade) {
  const k = ifade.split(' ');
  const tt = t.filter((w) => !DOLGU.has(w));
  for (let i = 0; i + k.length <= tt.length; i++) {
    if (k.every((w, j) => kelimeTutar(tt[i + j], w, j === k.length - 1))) return true;
  }
  return false;
}
// Döner: anahtarın puan çarpanı (1 kesin, 0 yok) ya da hata payıyla tutunca puandan düşülecek 1
export function anahtarPuani(v, k, w) {
  if (B.anahtarVar(v, k)) return w;
  if (typeof k === 'string' && k.includes(' ') && k.replace(/ /g, '').length >= 6 && ifadeYakin(v.t, k)) return w - 1;
  return 0;
}

// ---------- 4. Sözlükteki sık kelimeler: yazım hatası payı bunlara uygulanmaz ("yemek" "yedek" sayılmaz) ----------
export const SIK_KELIME = ['yemek', 'yemeg', 'yemeyi', 'fikir', 'fikri', 'yemeli', 'beden', 'neden', 'nedir', 'bugun', 'aksam', 'sabah', 'ogle', 'kahvalti', 'kalori', 'tarif', 'tatli', 'tatlis',
  'seviyor', 'sevdig', 'severs', 'bilir', 'biliyor', 'bilmiyor', 'istiyor', 'istemiyor', 'yapiyor', 'yapma', 'yapay', 'yaptin', 'yapti', 'yazdi', 'yazdim', 'yazma', 'yazar',
  'gidiyor', 'geliyor', 'oluyor', 'kaldi', 'kalsin', 'kadar', 'gibi', 'sonra', 'once', 'simdi', 'hemen', 'artik', 'sadece', 'biraz', 'bazen', 'hafta', 'gunler', 'uyku', 'uyumak',
  'uykum', 'uykus', 'yasin', 'yasinda', 'dogdun', 'fikra', 'bilmece', 'pardon', 'ozur', 'kusura', 'detay', 'kisa', 'uzun', 'anlat', 'ogret', 'daraldi', 'sikkin', 'kacti',
  'tutmuyor', 'gelmiyor', 'hangi', 'hangisi', 'sende', 'senin', 'benim', 'bizim', 'onun', 'bunun', 'bunlar', 'sunlar', 'oneri', 'onerir', 'hafif', 'hafifi', 'daha', 'baska',
  'menuyu', 'menusu', 'yarin', 'yarinin', 'liste', 'market', 'alisveris', 'kebap', 'doner', 'corba', 'salata', 'tavuk', 'pilav', 'makarna', 'ekmek', 'peynir', 'yumurta'];
B.sozlugeEkle(SIK_KELIME);

// ---------- 5. Ek anahtar kelimeler (eş anlamlılar, kısaltma sonrası biçimler, soru kalıpları) ----------
// Mevcut niyetlere eklenir (mebra.js KELIMELER); kriz niyetine bilerek eklenmez.
export const EK_KELIMELER = {
  selam: [['hayirli sabahlar', 4], ['hayirli aksamlar', 4], ['hayirli gunler', 4], ['sabah serifleriniz', 4], ['sabahlar hayrolsun', 4], ['aleykum selam', 4], ['selamun aleykum', 4], ['merhabalar efendim', 4], ['iyi sabahlar', 4], ['selamlar olsun', 4]],
  nasilsin: [['ya sen', 4], ['sen nasilsin', 9], ['nasilsin bakalim', 9], ['ne alemdesin', 8], ['iyi misin', 7], ['hayat nasil', 8], ['nasilsin ya', 9]],
  neYapiyorsun: [['ne yapiyorsun', 9], ['ne yapiyorsunuz', 9], ['neler yapiyorsun', 9]],
  tesekkur: [['sagol', 5], ['tesekkurler', 5], ['cok sagol', 6], ['eyvallah', 5], ['tesekkur ederim', 6], ['eline saglik', 5], ['cok tesekkurler', 6], ['sagolasin', 5], ['minnettarim', 5]],
  veda: [['bay bay', 5], ['yatiyorum', 5], ['tatli ruyalar', 5], ['iyi uykular', 5], ['hadi bay', 5], ['kaciyorum', 5], ['gidiyorum ben', 5], ['sonra gorusuruz', 5]],
  iltifat: [['helal olsun', 6], ['cok iyisin', 7], ['seni sevdim', 5], ['harika bir asistan', 8], ['tatlisin', 8]],
  saka: [['komik bir sey soyle', 9], ['beni guldur', 9]],
  kimYapti: [['yaraticin kim', 9], ['seni kim', 7], ['kim yapti', 9], ['seni yapan', 9], ['kim uretti', 9], ['seni kimler', 8]],
  bugunNe: [['ne yapayim', 6], ['ne yapmam lazim', 6], ['yol goster', 6], ['bugun ne yapiyoruz', 8], ['bugun icin bir yol', 7], ['ne yapmaliyim', 6], ['bugun ne yapsam', 7], ['koc', 2]],
  kalanKalori: [['ne kadar daha yiyebilirim', 9], ['daha ne kadar yiyebilirim', 9], ['kalorim bitti mi', 8], ['kalorim yetiyor mu', 8], ['kac kalorim var', 8], ['bugun ne kadar yedim', 7], ['kalori hakkim', 7], ['kalori kaldi mi', 8]],
  su: [['su icmem lazim', 7], ['bugun kac bardak', 7], ['su ictim mi', 7], ['su durumum', 7], ['suyum yetti', 8]],
  ogunDurum: [['kahvalti yazdim mi', 8], ['ogle yazdim mi', 8], ['aksam yazdim mi', 8], ['hangi ogunleri', 6]],
  tarifOner: [['ne pisireyim', 8], ['ne pisirsem', 8], ['ne yiyelim', 7], ['ne yesem', 6], ['ne yesek', 6], ['yemek oner', 8], ['yemek fikri', 8], ['pratik bir yemek', 8], ['aksam yemegi onerisi', 8], ['yemek onerisi', 8],
    ['bir sey yemek istiyor', 7], ['ne yemek yapsam', 8], ['yemek yapsam', 6], ['ne yapsam yesem', 7], ['ogle yemegine ne', 8], ['ogleye ne', 7], ['hafif bir sey', 6], ['yemek yapmaya', 5], ['yemegi ne yapsam', 8], ['yemek ne yapsam', 8]],
  kacKalori: [['kac kcal', 7], ['kalorisi ne kadar', 7], ['kac kalori eder', 7]],
  protein: [['protein yetiyor', 7], ['proteinim ne durumda', 8], ['proteinim yetti', 8]],
  ogunFikri: [['kahvaltida ne yesem', 9], ['kahvaltida ne yiyebilirim', 9], ['kahvaltiya ne', 8], ['ne atistirayim', 8], ['ne atistirsam', 8], ['ara ogun', 7], ['kahvalti fikri', 9], ['kahvalti onerisi', 9]],
  kiloTrend: [['kilom ne durumda', 8], ['kilom ne alemde', 8], ['verdim mi kilo', 8], ['kilom nasil gidiyor', 8]],
  haftalikOrt: [['bu hafta kac kilo', 9], ['bu hafta ne kadar verdim', 9], ['gecen haftaya gore', 8], ['haftada ne kadar', 7]],
  durgunluk: [['neden vermiyorum', 9], ['ayni kilodayim', 9], ['ayni kiloda', 8], ['hala ayni', 7], ['degismiyor', 5]],
  suTutma: [['siskinlik', 7], ['siskinim', 7], ['siskin hissediyorum', 7], ['tarti neden yukseldi', 9], ['tarti yukseldi', 8], ['tarti artti', 8]],
  hedefTarih: [['hedefe ne kadar kaldi', 10], ['hedefime ne kadar', 9], ['hedefe kac kilo', 9]],
  taban: [['1000 kalori yesem', 9], ['kalori yesem', 5], ['neden daha az yemiyorum', 14], ['daha az yemiyorum', 10], ['neden daha az', 10]],
  seri: [['kac gundur kayit', 10], ['kac gundur', 7], ['seri kac', 7]],
  rehberTarti: [['ne zaman tartilmaliyim', 10], ['ne zaman tartilayim', 10], ['tartilmaliyim', 7]],
  rehberOgun: [['yemek nasil eklerim', 10], ['yemek nasil eklenir', 10], ['yemek nasil girerim', 10], ['ogun nasil eklerim', 10]],
  rehberHareket: [['hareket nasil eklenir', 10], ['hareket nasil eklerim', 10], ['hareket ekle', 8], ['spor nasil eklenir', 10]],
  rehberAyar: [['hedefimi nasil degistir', 10], ['hedef nasil degistir', 10], ['hedefimi degistir', 9], ['ayarlar nerede', 8]],
};

// ---------- 6. Yakın niyetler ("Bunu mu demek istedin?"): eşik altındaki cümlede kelime benzerliğiyle en yakın 2–3 niyet ----------
// Her niyetin anahtar kelimelerindeki 4+ harfli kelimeler; cümlenin 4+ harfli kelimeleri bunlara bir-iki harf yakınsa puan.
export function yakinNiyetler(v, KELIMELER, { izinli = () => true, adet = 3, esik = 3 } = {}) {
  const t = v.t.filter((w) => w.length >= 4 && !DOLGU.has(w));
  if (!t.length) return [];
  const p = {};
  for (const [niyet, l] of Object.entries(KELIMELER)) {
    if (!izinli(niyet)) continue;
    const kel = new Set(l.flatMap(([k]) => (typeof k === 'string' ? k.split(' ') : [])).filter((w) => w.length >= 4));
    let x = 0;
    for (const w of t) {
      let en = 0;
      for (const k of kel) {
        if (w === k || (w.startsWith(k) && w.length - k.length <= 5)) { en = Math.max(en, 3); continue; }
        const L = Math.min(w.length, k.length + 2);
        const u = B.uzaklik(w.slice(0, L), k);
        if (u === 1 && k.length >= 4) en = Math.max(en, 2);
        else if (u === 2 && k.length >= 6) en = Math.max(en, 1);
      }
      x += en;
    }
    if (x >= esik) p[niyet] = x;
  }
  return Object.entries(p).sort((a, b) => b[1] - a[1]).slice(0, adet);
}

// ---------- 7. Bağlam: zamir ve eksiltili sorular ("peki ya akşam?", "onun tarifi?", "kaç kalori o?") ----------
export const OGUN_KELIME = /(^| )(kahvalti|kahvaltiya|kahvaltida|ogle|ogleye|oglen|ogle yemegi|aksam|aksama|aksamki|aksam yemegi|ara ogun|ara ogune|gece)( |$)/;
export const TAKIP_BAS = /^(peki|ya|peki ya|ee|e|o zaman|bir de|ayrica|ama|yani|ya da)( |$)/;
export const ZAMIR = /(^| )(o|onu|onun|ona|bu|bunu|bunun|buna|sunu|sunun|bunlari|onlari|bunlarin|onlarin|ondan|bundan|oncekini|ilkini|ilki|birincisi|ikincisi)( |$)/;
export const ZAMIR_TARIF = /^((peki|ya|peki ya|e) )?((o|onu|onun|bu|bunun|bunu|sunun|ilkinin|ilkini|ilki) )?(tarifi|tarifini|tarifini ver|tarifi ne|tarifi var mi|nasil yapilir|nasil yapiliyor|yapilisi|tarifini goster|tarifini soyle|tarifini atar misin)$/;
export const ZAMIR_EKLE = /^((peki|tamam|o zaman|tamam o zaman) )?((o|onu|bu|bunu|sunu|ilkini|ilki) )((ekle|ekler misin|yaz|kaydet|ogune ekle|aksama ekle|ogleye ekle|kahvaltiya ekle|yazar misin|ekleyelim|yazalim|yiyecegim|yiyelim|yapayim|yapacagim|pisirecegim|pisireyim)( lutfen)?)$/;
export const ZAMIR_KALORI = /^((peki|ya|peki ya|e) )?(((o|bu|onun|bunun|sunun) )?(kac kalori|kalorisi|kalorisi ne|kalorisi kac|kac kcal|kalorisi ne kadar)( (o|bu|peki|ki|var|eder))?|(o|bu) kac kalori( mi)?)$/;
export const DAHA_HAFIF = /(^| )(daha hafif|daha hafifi|hafifi|daha az kalorili|daha dusuk kalorili|daha az kalori|kalorisi daha dusuk|daha light|daha diyet)( |$)/;
export const EVET_KISA = /^(evet|evt|olur|tamam|isterim|olsun|hadi|tabii|tabi|ok|peki|evet isterim|evet lutfen|hadi bakalim|neden olmasin|olur tabi|olur tabii|isterim tabi|goster|aynen|olabilir|denerim|deneyelim|yapalim|tamam yapalim|evet olur|olur olur|hadi yapalim|tamamdir)$/;
export const HAYIR_KISA = /^(hayir|yok|istemem|istemiyorum|gerek yok|yok sagol|yok tesekkurler|hayir tesekkurler|simdi degil|sonra|belki sonra|kalsin|yok kalsin|olmaz|pek degil|yok ya|hayir sagol|istemez)$/;

// ==== 119/bilgi: genişletilmiş bilgi bankası için yazım hataları ve kısaltmalar (egzersiz, mutfak, içecek) ====
Object.assign(KISALTMA, {
  egzersis: 'egzersiz', egzersz: 'egzersiz', ekzersiz: 'egzersiz', egzirsiz: 'egzersiz', egz: 'egzersiz', spr: 'spor', antreman: 'antrenman', antranman: 'antrenman',
  smuti: 'smoothie', smuuti: 'smoothie', smoothi: 'smoothie', smothie: 'smoothie', mayonaz: 'mayonez', mayanez: 'mayonez', ketchup: 'ketcap', ketcup: 'ketcap',
  dyt: 'diyet', dytte: 'diyette', dytde: 'diyette', diyetde: 'diyette', mindfull: 'mindful', ramzan: 'ramazan', ramzanda: 'ramazanda',
});
