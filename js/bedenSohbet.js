// Beden asistanı sohbeti — saf motor (docs/tasarim/BEDEN_SOHBET.md). Kural tabanlı: dil modeli, ağ çağrısı yok.
// Akış: metin → sadeleştir → varlıklar (marka, tür, beden, cm, kg, his, kalıp, kumaş) → niyet puanı → cevap nesnesi
// { niyet, metin, kartlar, ciplar, eylemler, kayit?, baglam }. Sayılar yalnız mevcut motordan gelir (bedenEkran.oner,
// olcuFarki, standartOner, takvimBloklari; beden.js tabloları; bedenTahmin.vucutTahmin); burada hesap uydurulmaz.
// Yazma işi (geri bildirim, tercih, favori) `kayit` olarak döner; arayüz uygular (kayitUygula). Testler Node'da koşar.
import { anahtar } from './store.js';
import { kayitModu } from './calc.js';
import { TUM_BOLGELER, OLCUM_GENEL } from './content.js';
import {
  TURLER, OLCU_AD, OLCU_IYELIK, KALIPLAR, KUMASLAR, NOT, GERI_BILDIRIM_CM, bulunmaEki, yonelmeEki, ayrilmaEki,
  araliklar, tabloSutunu, birincilOlculer, turBirincil, alternatifler, bedenOner, sapmaHesapla, olcuYasi, TAZE_GUN,
} from './beden.js';
import { vucutTahmin } from './bedenTahmin.js';
import {
  oner, standartOner, olcuFarki, farkMetni, tumTablolar, markalar, favoriler, cins, olculer, olculerTahminli, bedenAyari,
  bulGirisiGerekli, takvimBloklari, bedenNsv, KUTLAMA_METNI,
} from './bedenEkran.js';
import { kisaAd, kopruMetni, tarihYazisi, sinirdaMetni, GIZLI, tavsiyeSeviyesi, TAKVIM_TURLERI } from './bedenTakvimEkran.js';
import { ondalik, ondalikSabit, tarihYaz } from './ui.js';

// Asistanın adı tek yerde: js/asistanAd.js (ASISTAN_ADI). Burada yeniden dışa açılır; ekler ünlü uyumuyla adEki'yle
// üretilir ("Mebra'ya"), ad değişince hiçbir metin bozulmaz (tests/beden-sohbet.test.mjs başka adlarla dener).
import { ASISTAN_ADI } from './asistanAd.js';
export { ASISTAN_ADI };
// tur: 'yonelme' (Kiloa Asistan'a), 'bulunma' (Kiloa Asistan'da), 'ayrilma' (Kiloa Asistan'dan); boş: yalın ad
export const adEki = (tur = '', ad = ASISTAN_ADI) => ({ yonelme: yonelmeEki, bulunma: bulunmaEki, ayrilma: ayrilmaEki }[tur]?.(ad) ?? ad);
export const SOHBET_SINIR = 40; // saklanan en çok mesaj
export const ESIK = 3; // bu puan ve üstü: niyet kesin
export const HAMILE_METIN = 'Hamilelikte vücut ölçüleri hızla değişir; tahmin yapmıyorum. Mezurayla ölçmek en doğrusu.';
const TUR_DIL = { ust: 'üst', gomlek: 'gömlek', dis: 'dış giyim', pantolon: 'pantolon', jean: 'jean', takim: 'takım elbise' };
const TUR_DE = { ust: 'üstte', gomlek: 'gömlekte', dis: 'dış giyimde', pantolon: 'pantolonda', jean: 'jeande', takim: 'takım elbisede' };
const TUR_CIP = { ust: 'Üst', gomlek: 'Gömlek', dis: 'Dış giyim', pantolon: 'Pantolon', jean: 'Jean', takim: 'Takım' };
const buyukBas = (x) => String(x).replace(/^./, (c) => c.toLocaleUpperCase('tr'));
const cm = (x) => `${ondalik(x)} cm`;
const aralikYaz = ([lo, hi]) => (lo === hi ? cm(lo) : `${ondalik(lo)}–${ondalik(hi)} cm`);

// ---------- 1. Sadeleştirme ----------
// Türkçe küçük harf; ı/i, ö/o, ü/u, ş/s, ç/c, ğ/g gevşek (düz harfe); kesme silinir ("zara'da" → "zarada");
// "h&m" → "hm"; noktalama boşluk; ondalık virgül nokta ("92,5" → "92.5").
export function sadelestir(metin) {
  return String(metin ?? '').toLocaleLowerCase('tr')
    .replace(/h\s*&\s*m/g, 'hm').replace(/&/g, ' ve ').replace(/%\s*100/g, ' yuzde yuz ')
    .replace(/[ıi̇]/g, 'i').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g')
    .replace(/[âàáä]/g, 'a').replace(/[îíï]/g, 'i').replace(/[ûúù]/g, 'u').replace(/[éèê]/g, 'e').replace(/ô/g, 'o')
    .replace(/̇/g, '')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/['’`´]/g, '')
    .replace(/[^a-z0-9.\s]/g, ' ')
    .replace(/\./g, (m, i, s) => (/\d/.test(s[i - 1] || '') && /\d/.test(s[i + 1] || '') ? m : ' ')) // iki rakam arasındaki nokta kalır (lookbehind'sız, iOS 15)
    .replace(/\s+/g, ' ').trim();
}
// Damerau (OSA) uzaklığı: ekleme, silme, değiştirme, yan yana yer değiştirme
export function uzaklik(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    const m = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + m);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// Kök eşleşmesi: ≤ 3 harf tam kelime; 4 harf önek (ek toleransı); 5+ harf önek ya da bir harf hata (ekli de)
// Hata payı yalnız sözlükte olmayan kelimeye ve ilk harf tutunca uygulanır ("beden" "neden" sayılmaz, "zarada" "arada" değil)
let SOZLUK = [];
const bilinen = (k) => SOZLUK.some((x) => k === x || (x.length >= 4 && k.startsWith(x)));
export function kokEslesir(kelime, kok) {
  if (kok.length <= 3) return kelime === kok;
  if (kelime.startsWith(kok)) return true;
  if (kok.length < 5 || kelime[0] !== kok[0] || bilinen(kelime)) return false;
  if (uzaklik(kelime, kok) <= 1) return true;
  for (const L of [kok.length - 1, kok.length, kok.length + 1]) {
    if (L < kelime.length && kelime.length - L <= 6 && uzaklik(kelime.slice(0, L), kok) <= 1) return true;
  }
  return false;
}
const desen = (kalip) => new RegExp(`(?:^| )${kalip.replace(/ /g, ' ')}[a-z]{0,6}(?= |$)`);
const ifadeVar = (n, ifade) => desen(ifade).test(n);
// Bir anahtar: boşluklu ise ifade (son kelimeye ek payı), değilse kelime kökü
export function anahtarVar(v, k) {
  if (k instanceof RegExp) return k.test(v.n);
  if (k.includes(' ')) return ifadeVar(v.n, k);
  return v.t.some((x) => kokEslesir(x, k));
}

// ---------- 2. Varlıklar ----------
// Takma adlar (sadeleştirilmiş). Tablodaki her markanın kendi adı da kendiliğinden eklenir.
export const TAKMA_AD = {
  'LC Waikiki': ['lcw', 'lc waikiki', 'lcwaikiki', 'lc vaikiki', 'waikiki', 'lc w', 'elsi'],
  'H&M': ['hm', 'h m', 'hnm', 'h ve m', 'handm', 'h and m'],
  Nike: ['nike', 'nayk', 'naik'],
  Adidas: ['adidas', 'addidas', 'adidass', 'adiddas'],
  Mavi: ['mavi', 'mavi jeans'],
  İpekyol: ['ipekyol', 'ipek yol'], Lacoste: ['lacoste', 'lakost', 'lakoste'], 'Calvin Klein': ['calvin klein', 'calvin', 'kelvin klayn', 'kalvin klein'],
  'Pierre Cardin': ['pierre cardin', 'piyer kardin', 'cardin', 'pier cardin'], Cacharel: ['cacharel', 'kasarel'], 'Under Armour': ['under armour', 'under armor', 'andir armor'],
  'New Balance': ['new balance', 'nev balans', 'niu balans'], 'The North Face': ['north face', 'nort feys', 'northface'], 'Marks & Spencer': ['marks spencer', 'marks and spencer', 'marks ve spencer'],
  Wrangler: ['wrangler', 'rangler'], Lee: ['lee', 'lee jeans'], GAP: ['gap'], Guess: ['guess'],
  'Türkiye genel': ['turkiye genel', 'turk standardi', 'turkiye standardi', 'genel tablo', 'turk tablosu'],
  'EN 13402 (Avrupa standardı)': ['en 13402', 'en13402', 'avrupa standardi', 'avrupa standart'],
};
const KISA_EK = new Set(['da', 'de', 'ta', 'te', 'dan', 'den', 'tan', 'ten', 'a', 'e', 'ya', 'ye', 'in', 'nin', 'un', 'nun', 'i', 'yi', 'u', 'yu', 'la', 'le', 'yla', 'yle', 'ci', 'cu',
  'dayim', 'deyim', 'tayim', 'teyim']); // 1.17 mağaza modu: "LCW'deyim", "H&M'deyim"
const MARKA_DISI = new Set(['kotun', 'kotum', 'kotu', 'mavisi']);
function markaBul(v, tumMarkalar) {
  const bulunan = [];
  for (const m of tumMarkalar) {
    const adlar = new Set([sadelestir(m), sadelestir(m).replace(/ /g, ''), ...(TAKMA_AD[m] || [])]);
    let yer = -1;
    for (const a of adlar) {
      if (!a) continue;
      if (a.includes(' ')) { const x = desen(a).exec(v.n); if (x) { yer = x.index; break; } continue; }
      const i = v.t.findIndex((tk) => {
        if (MARKA_DISI.has(tk)) return false;
        if (tk === a) return true;
        if (tk.startsWith(a)) { const ek = tk.slice(a.length); return a.length >= 4 ? ek.length <= 5 : KISA_EK.has(ek); }
        if (a.length >= 5 && !/\d/.test(a)) return uzaklik(tk, a) <= 1 || (tk.length > a.length && tk.length - a.length <= 5 && uzaklik(tk.slice(0, a.length), a) <= 1);
        return false;
      });
      if (i >= 0) { yer = v.n.split(' ').slice(0, i).join(' ').length; break; }
    }
    if (yer >= 0) bulunan.push({ m, yer });
  }
  // "Türkiye genel" ile "genel" gibi iç içe eşleşmelerde uzun ad kalır
  return bulunan.sort((a, b) => a.yer - b.yer).map((x) => x.m);
}
const TUR_DESEN = {
  takim: ['takim elbise', 'takim', 'smokin', 'damatlik'],
  gomlek: ['gomlek', 'gomleg', 'gomlk'],
  dis: ['mont', 'ceket', 'kaban', 'dis giyim', 'yelek', 'parka', 'pardesu', 'trenckot', 'yagmurluk', 'kase', 'puf mont'],
  jean: ['jean', 'kot pantolon', 'denim', 'cin pantolon', /(?:^| )(kot|kotum|kotumu|kotlar|kotlari|kotta|kota|kotlarda)(?= |$)/],
  pantolon: ['pantolon', 'pantalon', 'pantolun', 'esofman alti', 'esofman', 'alt giyim', 'chino', 'tayt', 'sort', 'kumas pantolon'],
  ust: ['tisort', 'tisirt', 't shirt', 'tshirt', 'sweat', 'svet', 'kazak', 'ust giyim', 'polo', 'hirka', 'bluz', 'hoodie', 'kapusonlu', 'esofman ustu', 'atlet', 'body',
    /(?:^| )(ust|uste|ustte|ustum|ustler|ustlerde|usttekiler)(?= |$)/],
};
function turBulMetin(n) {
  // "bir üst beden", "bir altı" tür değil (komşu beden)
  const m = n.replace(/bir (ust|alt|buyu|kucu)[a-z]*( beden[a-z]*)?/g, ' ');
  let en = null;
  for (const [tur, l] of Object.entries(TUR_DESEN)) {
    for (const k of l) {
      const re = k instanceof RegExp ? k : desen(k);
      const x = re.exec(m);
      if (!x) continue;
      const uzun = x[0].trim().length;
      if (!en || x.index < en.yer || (x.index === en.yer && uzun > en.uzun)) en = { tur, yer: x.index, uzun };
    }
  }
  // "kot pantolon", "kumaş pantolon": aynı yerde uzun olan kazanır; "esofman ustu" ust
  return en?.tur ?? null;
}
const HARF_ESDEGER = { XXL: '2XL', XXXL: '3XL' };
export const harfSade = (h) => { const x = String(h).toUpperCase().replace(/\s*\(.*\)$/, ''); return HARF_ESDEGER[x] || x; };
function bedenlerBul(ham, t) {
  const l = [];
  const ekle = (x) => { const h = harfSade(x); if (!l.includes(h)) l.push(h); };
  // Büyük harfle yazılmış beden: "M", "XL'e", "2XL"
  for (const x of String(ham).matchAll(/(^|[^\p{L}\d])([2-5]XL|X{0,3}[SL]|M)(?=['’]|[^\p{L}\d]|$)/gu)) ekle(x[2]);
  for (const tk of t) {
    let x = tk.match(/^(xxs|xs|xl|xxl|xxxl|[2-5]xl)([a-z]{0,4})$/);
    if (x) { ekle(x[1]); continue; }
    x = tk.match(/^([sml])(yi|ye|den|dir|ydi|lik)?$/);
    if (x && (x[2] || /^[sml]$/.test(tk)) && !(tk === 'l' || tk === 's')) ekle(x[1]);
  }
  return l;
}
const BOLGE_DESEN = [
  ['pantolonBel', /(?:^| )pantolon ?bel[a-z]*(?= |$)/],
  ['icBacak', /(?:^| )(ic bacak[a-z]*|bacak ic[a-z]*|bacak boy[a-z]*|ic boy[a-z]*|paca boy[a-z]*)(?= |$)/],
  ['gogus', /(?:^| )(gogus|gogs|gogu)[a-z]*(?= |$)/],
  ['kalca', /(?:^| )kalca[a-z]*(?= |$)/],
  ['boyun', /(?:^| )(boyn[a-z]*|boyun ol[a-z]*|yaka[a-z]*)(?= |$)/],
  ['karin', /(?:^| )(karn[a-z]*|karin|gobe[a-z]*)(?= |$)/],
  ['bel', /(?:^| )(bel|beli|belim|belimi|belin|belde|belden|bele|belimin|belimde)(?= |$)/],
];
function bolgeBul(n) { for (const [m, re] of BOLGE_DESEN) if (re.test(n)) return m; return null; }
function hisBul(n) {
  const fiil = /(geldi|oldu|olmus|sikti|sikiyor|sikisti|oturdu|oturmadi|kesti|daraldi|sarkti|sarkiyor|aldim|duruyor|durdu|patladi|gelmis|gelmedi)/.test(n);
  if (!fiil && !/(sikti|sikiyor|sikisti|daraldi|sarkti|sarkiyor)/.test(n)) return null;
  if (/(^| )(dar|kucuk|sik|daraldi|sikti|sikiyor|sikisti|patladi|kisa)/.test(n)) return 'dar';
  if (/(^| )(bol|buyuk|genis|sark|uzun)/.test(n)) return 'bol';
  if (/(^| )(tam|iyi oturdu|guzel oturdu|cok iyi|harika oldu|oturdu)/.test(n)) return 'tam';
  return null;
}
function kalipBul(n) {
  if (/(^| )(dar|slim|skinny|fit|vucuda oturan|vucudu saran)/.test(n)) return 'dar';
  if (/(^| )(rahat|bol|oversize|oversized|relaxed|genis|loose)/.test(n)) return 'rahat';
  if (/(^| )(normal|regular|klasik|standart kalip)/.test(n)) return 'normal';
  return null;
}
function kumasBul(n) {
  if (/esnek degil|esnemez|esnemiyor|esnemeyen|keten|yuzde yuz pamuk|sert kumas/.test(n)) return 'esnekDegil';
  if (/(^| )(esnek|likra|elastan|strec|esner|esneyen|lycra)/.test(n)) return 'esnek';
  if (/kumasi? bilmiyorum|bilmiyorum kumas/.test(n)) return 'bilmiyorum';
  return null;
}

// Metinden bütün varlıklar (saf). tumMarkalar: tablolardaki bütün marka adları.
export function varliklar(metin, tumMarkalar = []) {
  const n = sadelestir(metin);
  const t = n ? n.split(' ') : [];
  const v = { ham: String(metin ?? ''), n, t };
  v.markalar = markaBul(v, tumMarkalar);
  v.tur = turBulMetin(n);
  v.bedenler = bedenlerBul(v.ham, t);
  const w = n.match(/(?:^| )w ?(\d{2})(?= |$|l)/); v.w = w ? +w[1] : null;
  const l = n.match(/(?:^| |\d)l ?(\d{2})(?= |$)/); v.l = l ? +l[1] : null;
  v.bolge = bolgeBul(n);
  const kg = n.match(/(\d{2,3}(?:\.\d+)?) ?(kg|kilo[a-z]*)(?= |$)/); v.kg = kg ? +kg[1] : null;
  let c = n.match(/(\d{2,3}(?:\.\d+)?) ?(cm|santim[a-z]*|santimetre[a-z]*|cmlik)(?= |$)/);
  if (!c && v.bolge && !v.kg) c = n.match(/(?:^| )(\d{2,3}(?:\.\d+)?)(?= |$)/);
  v.cm = c && +c[1] >= 25 && +c[1] <= 200 ? +c[1] : null;
  const sayi = n.match(/(?:^| )(?:eu ?|no ?)?(\d{2})(?= |$|[a-z])/);
  v.numara = !v.cm && !v.kg && sayi && +sayi[1] >= 28 && +sayi[1] <= 66 ? +sayi[1] : null;
  v.his = hisBul(n);
  v.kalip = kalipBul(n);
  v.kumas = kumasBul(n);
  v.takip = /^(peki|ya|bir de|o zaman|ayni|bu|ve|ama)( |$)/.test(n) || t.length <= 3;
  v.cikar = /(cikar|sil|kaldir|istemiyorum)/.test(n);
  return v;
}

// ---------- 3. Niyetler ve puan ----------
// [anahtar, puan]: boşluklu anahtar ifade; değilse kelime kökü (kokEslesir); RegExp sade metinde aranır
export const KELIMELER = {
  selam: [['merhaba', 3], ['merhabalar', 3], ['selam', 3], ['slm', 3], ['mrb', 3], ['mrh', 3], ['gunaydin', 3], ['iyi aksamlar', 3], ['iyi gunler', 3], ['hey', 3], ['naber', 3], ['nasilsin', 3], ['sa', 3], ['selamun aleykum', 3], ['hello', 3], ['hi', 3]],
  tesekkur: [['tesekkur', 4], ['tesekkurler', 4], ['sagol', 4], ['sag ol', 4], ['sagolasin', 4], ['eyvallah', 4], ['tsk', 4], ['tskler', 4], ['mersi', 4], ['eline saglik', 4], ['harikasin', 4], ['supersin', 4], ['cok yardimci', 3], ['super', 2], ['harika', 2], ['tamamdir', 2], ['anladim', 2], ['oldu bu', 2]],
  veda: [['gorusuruz', 4], ['gorusmek uzere', 4], ['hosca kal', 4], ['hoscakal', 4], ['bay bay', 4], ['bye', 4], ['iyi geceler', 4], ['kendine iyi bak', 4], ['sonra konusuruz', 4], ['simdilik bu kadar', 4]],
  kimsin: [['kimsin', 4], ['sen kim', 4], ['adin ne', 4], ['ismin ne', 4], ['nesin', 3], ['kim bu', 3], ['kimle konusuyorum', 4], ['tanit kendini', 4], ['kendini tanit', 4]],
  yardim: [['ne yapabilirsin', 4], ['neler yapabilirsin', 4], ['neler sorabilirim', 4], ['ne sorabilirim', 4], ['ne ise yarar', 3], ['ne ise yariyorsun', 4], ['nasil kullan', 3], ['yardim', 3], ['yardimci ol', 3], ['ozellik', 2], ['neler biliyorsun', 4], ['ne biliyorsun', 2], ['help', 3]],
  yapayZeka: [['yapay zeka', 5], ['yapay', 3], ['zeka', 2], ['robot', 4], ['chatgpt', 5], ['chat gpt', 5], ['gpt', 4], ['bot', 3], ['botmusun', 4], ['gercek insan', 4], ['insan misin', 4], ['insanmisin', 4], ['makine', 3], ['claude', 4], ['gemini', 4], ['ai', 3], ['yz', 3], ['ogreniyor musun', 3], ['dusunebiliyor', 3], ['siri', 3]],
  gizlilik: [['verilerim', 4], ['verilerimi', 4], ['veri', 2], ['gizlilik', 4], ['gizli mi', 4], ['guvende', 3], ['nereye gidiyor', 4], ['gonderiyor', 3], ['kaydediyor musun', 3], ['paylasiyor', 3], ['internete', 2], ['sunucu', 3], ['kim goruyor', 4], ['kim gorebilir', 4], ['olculerimi kim', 4]],
  alakasiz: [['hava', 3], ['fikra', 4], ['saka', 4], ['futbol', 4], ['mac', 2], ['tarif', 2], ['kac yasindasin', 4], ['evlen', 3], ['sarki', 4], ['siir', 4], ['dolar', 4], ['borsa', 4], ['film', 3], ['dizi', 3], ['sikildim', 3], ['oyun', 2], ['seni seviyorum', 4], ['askim', 3], ['galatasaray', 4], ['fenerbahce', 4], ['besiktas', 4], ['politika', 4], ['secim', 3], ['matematik', 4], ['ders', 2], ['kedi', 3], ['kopek', 3], ['araba', 3], ['tatil', 3], ['saat kac', 4]],
  karsilama: [['bastan', 3], ['yeniden basla', 4], ['en basa', 4], ['profilim', 3], ['profilimde', 4], ['hakkimda', 4], ['benim hakkimda', 4], ['bildiklerin', 4], ['benim bilgilerim', 4], ['ne biliyorsun benim', 4]],
  genelBeden: [['bedenim', 2], ['beden', 2], ['bedenim ne', 3], ['bedenim kac', 3], ['kac beden', 3], ['hangi beden', 3], ['ne giyerim', 3], ['ne giymeliyim', 3], ['ne giymem', 3], ['ne alayim', 2], ['ne almaliyim', 3], ['ne almam', 2], ['numaram', 2], ['olur bana', 1], ['bana uyar', 2], ['giyerim', 2], ['giymeli', 2], ['size', 2], ['beden ne', 2], ['bedenimi soyle', 3], ['ne beden', 3]],
  markalar: [['hangi marka', 5], ['hangi markalar', 5], ['markalar', 3], ['marka', 1], ['tum markalar', 5], ['butun markalar', 5], ['nerede bulurum', 3], ['nereden alayim', 3], ['nereden alabilirim', 3], ['hangi magaza', 4], ['hangi magazalar', 4], ['bedenim olan', 3], ['kac markada', 4], ['markalarda', 4], ['markada var', 3]],
  markadaYok: [['bedenim yok', 5], ['beden yok', 4], ['bulamiyorum', 4], ['bulamadim', 4], ['bulamiyom', 4], ['yok', 2], ['sigmiyor', 3], ['sigmiyorum', 4], ['cikmiyor', 3], ['olmuyor', 2], ['uymuyor', 2], ['buyuk beden yok', 5], ['kalmamis', 2], ['niye yok', 3], ['neden yok', 3]],
  arada: [['arasinda', 4], ['arasindayim', 5], ['arada', 4], ['iki beden', 4], ['arada kaldim', 5], ['kaldim', 2], ['karar veremedim', 4], ['karar veremiyorum', 4], ['hangisini alayim', 3], ['hangisini almaliyim', 3], ['hangisi', 2], ['ikisi arasinda', 5], ['hangisi rahat', 4], ['hangisi oturur', 4], ['sinirdayim', 4]],
  komsu: [['bir buyugu', 5], ['bir kucugu', 5], ['bir ust beden', 5], ['bir buyuk', 5], ['bir kucuk', 5], ['buyugunu', 4], ['kucugunu', 4], ['bir buyugunu', 5], ['bir kucugunu', 5], ['bir ustu', 5], ['bir ust', 4], ['bir alti', 4]],
  markaCevir: [['karsiligi', 4], ['karsilik', 4], ['denk gelir', 4], ['esdeger', 4], ['cevir', 4], ['giyiyorsam', 3], ['giyiyorum', 2], ['ise', 1], ['oluyorsam', 3], ['aliyorsam', 3], ['ne olur', 1]],
  neden: [['neden', 3], ['niye', 3], ['nasil hesapladin', 5], ['nasil buldun', 5], ['nereden cikardin', 5], ['emin misin', 4], ['eminmisin', 4], ['guven', 3], ['dogru mu', 3], ['nereden biliyorsun', 4], ['hangi tablo', 4], ['kaynak', 4], ['nasil karar', 4], ['mantigi', 3], ['neye gore', 4], ['gercekten mi', 2]],
  standartFark: [['standart', 4], ['boy kiloma', 4], ['boyuma gore', 4], ['kiloma gore', 4], ['standarttan', 5], ['boy ve kilo', 4], ['boy kilo', 4], ['boyuma kiloma', 4], ['farkli', 3], ['farkli cikti', 4], ['normalde', 3], ['hep giyiyorum', 3], ['genelde', 2], ['her zaman', 2], ['tahminden', 3], ['olcuyle', 2], ['olcumle', 2], ['olculerimle', 2], ['neden kucuk', 2]],
  geriBildirim: [['geldi', 3], ['sikti', 4], ['sikiyor', 4], ['sikisti', 4], ['oturmadi', 4], ['oturdu', 3], ['tam oldu', 4], ['tam geldi', 4], ['dar geldi', 5], ['bol geldi', 5], ['kucuk geldi', 5], ['buyuk geldi', 5], ['aldim', 2], ['daraldi', 3], ['sarkti', 4], ['sarkiyor', 4], ['iade', 2], ['patladi', 3], ['denedim', 2]],
  tercih: [['severim', 4], ['seviyorum', 4], ['sevmem', 4], ['sevmiyorum', 4], ['tercih', 4], ['tercihim', 4], ['olsun', 2], ['istiyorum', 2], ['kalip', 2], ['kalibi', 2], ['kalibim', 3], ['ayarla', 3], ['degistir', 3], ['giymeyi', 3], ['hosuma gider', 3], ['kumas esnek', 3], ['kumasi esnek', 3], ['kaydet', 1]],
  magaza: [['magazadayim', 6], ['magazada', 4], ['magaza', 2], ['deneme kabini', 5], ['kabindeyim', 5], ['kabin', 3], ['reyon', 3], ['avmdeyim', 5], ['avm', 3], ['cartsidayim', 5], ['alisveristeyim', 5],
    // 1.17 mağaza modu: "Zara'da hangi bedeni alayım", "mağaza modunu aç"
    ['magaza modu', 6], ['magaza modunu', 6], ['hangi bedeni alayim', 5], ['hangi beden alayim', 5], ['hangi bedeni alsam', 5], ['hangi bedeni almaliyim', 5], ['kac beden alayim', 5], ['alisverise ciktim', 5], ['alisverisdeyim', 5]],
  olcme: [['nasil olcerim', 5], ['nasil olculur', 5], ['nasil olcmeliyim', 5], ['nasil olcecegim', 5], ['nasil olcuyorum', 5], ['nereden olc', 5], ['nerden olc', 5], ['nereden olculur', 5], ['nereden olcmeli', 5], ['olcu al', 4], ['olcu alma', 4], ['olcuyu nasil', 5], ['olcmek', 2], ['olcerim', 2], ['olculur', 3], ['olcme', 2], ['olcmeyi', 3], ['mezurayi', 2], ['neresi', 3], ['nerede', 2], ['nerden', 2], ['nereden', 2], ['olcmeyi ogret', 5], ['mezura nasil', 4], ['nasil alinir', 4], ['olcusu nasil', 4], ['olcusu nereden', 4]],
  tekBasina: [['tek basima', 7], ['tek basina', 7], ['kendi kendime', 7], ['yalniz basima', 7], ['yalnizim', 3], ['yardimsiz', 4], ['kimse yok', 6], ['kimse olmadan', 6], ['birisi olmadan', 4], ['yardim edecek', 3]],
  mezuraYok: [['mezuram yok', 6], ['mezura yok', 6], ['metre yok', 5], ['metrem yok', 5], ['mezurasiz', 5], ['mezura olmadan', 5], ['olcemiyorum', 4], ['olcmeden', 4], ['olcmek istemiyorum', 5], ['bedenimi bul', 5], ['olcum yok', 3], ['olcum yapmadim', 4], ['olcu almadim', 4], ['olcmedim', 3]],
  olculerDegisti: [['degisti', 4], ['degismis', 4], ['degisim', 3], ['ne kadar inceldim', 5], ['inceldim', 4], ['son olcu', 4], ['son olcum', 4], ['ne zaman olctum', 5], ['olculerim ne', 3], ['olculerim', 2], ['kac cm verdim', 5], ['cm verdim', 4], ['eski mi', 3], ['guncel mi', 3], ['olculerimi goster', 4], ['olculerim kac', 4]],
  takvim: [['ne zaman', 3], ['kuculurum', 5], ['kuculecegim', 5], ['kucul', 3], ['kuculur', 4], ['inerim', 4], ['inecegim', 4], ['alt beden', 4], ['alt bedene', 4], ['bir alt', 3], ['kac cm kaldi', 5], ['kaldi', 2], ['takvim', 5], ['ne kadar kaldi', 4], ['ne kadar sure', 4], ['kac hafta', 3], ['kac ay', 3]],
  simdiMiAlayim: [['simdi mi', 5], ['simdi alsam', 4], ['simdi almali', 5], ['beklesem', 4], ['bekleyeyim', 4], ['beklemeli', 4], ['beklemek', 3], ['sonra mi', 4], ['ay sonra', 3], ['alayim mi', 3], ['almali miyim', 3], ['alisveris', 3], ['kilo verirken', 4], ['zayiflarken', 4], ['para', 2], ['pahali', 3], ['yeni kiyafet', 3], ['dolap', 3]],
  kiloIleBeden: [[/(^| )\d{2,3}(\.\d)? ?(kilo|kg)(da|ya|ta|ya inince)?( |$)/, 1], ['kiloda', 3], ['kiloya', 3], ['kiloyu', 2], ['kilo olursam', 5], ['kiloya inince', 5], ['kiloya dusunce', 5], ['verirsem', 3], ['olursam', 2], ['inersem', 3]],
  kuculdumMu: [['kuculdum', 5], ['kuculmus', 4], ['beden kuculdum', 6], ['kucuk mu oldum', 4], ['beden dustu', 5], ['bedenim dustu', 5], ['ilerleme', 3], ['basardim', 3], ['gecis', 3], ['beden indim', 5], ['indim mi', 4], ['zafer', 3], ['incelmis miyim', 4]],
  kalipBilgi: [['slim', 3], ['regular', 3], ['oversize', 3], ['oversized', 3], ['relaxed', 3], ['skinny', 3], ['straight', 3], ['tapered', 3], ['fit', 2], ['ne demek', 1], ['nedir', 1], ['farki', 1], ['fark ne', 1], ['kalip', 2], ['kalibi', 2], ['kesim', 2], ['loose', 3]],
  kumasBilgi: [['likra', 4], ['likrali', 4], ['elastan', 4], ['strec', 4], ['keten', 4], ['yun', 4], ['yunlu', 4], ['pamuk', 4], ['pamuklu', 4], ['polyester', 4], ['kumas', 2], ['kumasi', 2], ['viskon', 4], ['esner', 3], ['esnek mi', 3], ['triko', 4], ['orme', 3]],
  cekme: [['cekme', 5], ['ceker', 5], ['cekti', 5], ['cekermi', 5], ['ceker mi', 5], ['yikama', 4], ['yikayinca', 5], ['yikadim', 4], ['yikaninca', 5], ['kurutma', 4], ['cekme payi', 5], ['kuculdu', 3], ['makinede', 3]],
  numara: [['numara', 4], ['numarasi', 3], ['numaraya', 3], ['kac numara', 5], ['eu', 3], ['avrupa', 2], ['avrupa bedeni', 4], ['harf beden', 4], ['harfle', 3], ['rakamla', 3], ['karsilik', 2]],
  wl: [['inc', 4], ['inch', 4], ['w ve l', 5], ['w l', 4], ['ne demek', 1]],
  usUk: [['us', 4], ['uk', 4], ['amerikan', 4], ['amerika', 4], ['ingiliz', 4], ['ingiltere', 4], ['abd', 4], ['usa', 4]],
  urun: [['internetten', 5], ['internet', 2], ['online', 5], ['siparis', 5], ['urune bak', 6], ['bu urune', 5], ['urun', 3], ['urunun', 3], ['link', 4], ['trendyol', 5], ['hepsiburada', 5], ['amazon', 5], ['sepet', 3], ['kargo', 3], ['siteden', 4], ['sitede', 3], ['site', 2], ['urun tablosu', 5], ['beden tablosu', 3], ['uygulamadan', 3]],
  hediye: [['hediye', 6], ['esime', 4], ['esim icin', 5], ['babama', 5], ['annem', 3], ['anneme', 5], ['kardesime', 5], ['abime', 5], ['arkadasima', 5], ['sevgilime', 5], ['baskasi icin', 6], ['onun icin', 3], ['dogum gunu', 4], ['kocama', 5], ['karima', 5], ['erkek arkadasima', 5], ['hediyelik', 5]],
  cocuk: [['cocuk', 6], ['cocugum', 6], ['cocuguma', 6], ['oglum', 5], ['ogluma', 5], ['kizim', 5], ['kizima', 5], ['bebek', 5], ['bebegim', 5], ['yasinda', 3], ['okul formasi', 5]],
  takim: [['dugun', 5], ['dugunum', 5], ['damatlik', 6], ['takim elbise', 5], ['smokin', 6], ['nisan', 4], ['kostum', 4], ['abiye', 4], ['resmi', 3], ['is gorusmesi', 4], ['mezuniyet', 4], ['davet', 3]],
  spor: [['spor', 4], ['spor giyim', 5], ['kosu', 4], ['salon', 3], ['fitness', 5], ['antrenman', 4], ['gym', 5], ['forma', 3], ['spor salonu', 5], ['yoga', 4], ['sporda', 4]],
  mayo: [['mayo', 6], ['bikini', 6], ['deniz sortu', 6], ['sort mayo', 6], ['havuz', 4], ['denize', 3], ['plaj', 4]],
  icCamasir: [['sutyen', 6], ['ic camasir', 6], ['icamasir', 5], ['kulot', 6], ['boxer', 6], ['korse', 5], ['slip', 5], ['corap', 5], ['atlet', 2], ['jartiyer', 5], ['bustiyer', 5], ['sutyenim', 6]],
  ayakkabi: [['ayakkabi', 6], ['ayak numarasi', 6], ['ayak', 3], ['sneaker', 5], ['terlik', 5], ['cizme', 5], ['bot numarasi', 6], ['spor ayakkabi', 6], ['topuklu', 5]],
  hamile: [['hamile', 6], ['hamileyim', 6], ['gebe', 6], ['gebelik', 6], ['emzir', 6], ['emziriyorum', 6], ['bebek bekliyorum', 6], ['lohusa', 6], ['dogum sonrasi', 5]],
  tabloEkle: [['tablo ekle', 6], ['tablomu ekle', 6], ['kendi tablom', 6], ['tablo eklemek', 6], ['tablo gir', 5], ['tabloyu gir', 5], ['tablosu yok', 4], ['yeni marka', 4], ['marka ekle', 5], ['tabloyu duzelt', 6], ['tablo duzelt', 6], ['tablo yanlis', 5], ['tablo', 2]],
  favori: [['favori', 5], ['favorilere', 5], ['favorime', 5], ['favorilerim', 5], ['favorilerimden', 5], ['yildizla', 4], ['sik kullandigim', 4], ['en sevdigim marka', 4]],
  tahminKaldir: [['tahmini istemiyorum', 7], ['tahmin', 1], ['tahmini kaldir', 7], ['tahmini sil', 7], ['tahmini kapat', 7], ['tahmin kullanma', 7], ['tahmini iptal', 7], ['tahminden vazgec', 7], ['tahmin istemiyorum', 7], ['tahmini', 1]],
  temizle: [['sohbeti temizle', 7], ['sohbeti sil', 7], ['gecmisi sil', 7], ['gecmisi temizle', 7], ['konusmayi sil', 7], ['konusmayi temizle', 7], ['mesajlari sil', 7], ['temizle', 4], ['hepsini sil', 4]],
};

// Sözlük: bütün tek kelimelik kökler, tür sözcükleri ve marka adları (hata payı bunlara uygulanmaz)
SOZLUK = [...new Set([
  ...Object.values(KELIMELER).flatMap((l) => l.map(([k]) => k).filter((k) => typeof k === 'string' && !k.includes(' '))),
  ...Object.values(TUR_DESEN).flatMap((l) => l.filter((k) => typeof k === 'string' && !k.includes(' '))),
  ...Object.values(TAKMA_AD).flat().filter((k) => !k.includes(' ')), 'zara', 'mango', 'koton', 'asos', 'kilo', 'kiloma', 'boyum', 'boyuma',
])];
// Mebra (js/mebra.js) kendi anahtar köklerini de sözlüğe ekler: bilinen kelimeye hata payı uygulanmaz
export function sozlugeEkle(l) { SOZLUK = [...new Set([...SOZLUK, ...l.filter((k) => typeof k === 'string' && !k.includes(' '))])]; }
// Varlıkların niyet puanına katkısı (saf)
const GELECEK = /(olursam|olunca|inince|dusunce|dusersem|verirsem|indigimde|olsam|olsaydim|kiloda|kiloya|inersem|olacagim zaman)/;
export function puanla(v) {
  const p = {};
  for (const [niyet, l] of Object.entries(KELIMELER)) {
    let x = 0;
    for (const [k, w] of l) if (anahtarVar(v, k)) x += w;
    if (x) p[niyet] = x;
  }
  const ekle = (niyet, w) => { p[niyet] = (p[niyet] || 0) + w; };
  if (v.markalar.length) ekle('markaBeden', 2);
  if (v.markalar.length >= 2 && v.bedenler.length) ekle('markaCevir', 6);
  if (v.cm != null && !p.olcme) ekle('anlikOlcu', 6);
  if (v.kg != null && GELECEK.test(v.n)) ekle('kiloIleBeden', 6);
  if (v.w != null || v.l != null) ekle('wl', 3);
  if (v.numara != null && !v.markalar.length) ekle('numara', 3);
  if (v.bedenler.length >= 2 && / mi( |$)| mu( |$)|veya|yoksa/.test(v.n)) ekle('arada', 5);
  if (v.bedenler.length === 1 && /(olsa|alsam|alirsam|denesem|giysem|alayim mi)/.test(v.n)) ekle('komsu', 4);
  if (v.his) ekle('geriBildirim', 3);
  if ((v.kalip || v.kumas) && /(severim|seviyorum|tercih|olsun|istiyorum|ayarla|kaydet|degistir|giyerim|giymeyi)/.test(v.n)) ekle('tercih', 3);
  if (v.kalip || v.kumas) { if (/(ne demek|nedir|farki|fark ne|anlami|ne oluyor)/.test(v.n)) { ekle(v.kumas && !v.kalip ? 'kumasBilgi' : 'kalipBilgi', 3); } }
  if (v.bolge && p.olcme) ekle('olcme', 1);
  if (v.tur && !v.markalar.length) ekle('genelBeden', 1);
  // 1.17 mağaza modu: "şu an LCW'deyim", "Zara'dayım" (marka + bulunma eki + -yım)
  if (v.markalar.length && /[a-z](dayim|deyim|tayim|teyim)( |$)/.test(v.n)) ekle('magaza', 5);
  // Aynı kökü paylaşan çiftler: geçmiş zaman "küçüldüm" takvim değil; "takım" tür sözcüğü tek başına düğün niyeti değil
  if (p.kuculdumMu && p.takvim && /kuculdum|kuculmus|indim|dustu/.test(v.n)) p.takvim = Math.max(0, p.takvim - 4);
  if (p.takim && !/(dugun|damatlik|smokin|nisan|kostum|abiye|resmi|is gorusmesi|mezuniyet|davet)/.test(v.n)) p.takim -= 3;
  if (p.wl && v.w == null && v.l == null && !/(inc|inch|w ve l|w l)/.test(v.n)) delete p.wl;
  if (p.cekme && /kuculdu/.test(v.n) && !/(yika|cekt|cekme|makine|kurut)/.test(v.n)) p.cekme -= 3;
  if (p.kumasBilgi && p.tercih && /(severim|seviyorum|tercih|olsun|ayarla)/.test(v.n)) p.kumasBilgi -= 2;
  if (p.kalipBilgi && p.tercih && !/(ne demek|nedir|farki|fark ne|anlami)/.test(v.n)) p.kalipBilgi -= 2;
  if (p.markadaYok && /(mezura|metre|olcum|olcu almadim)/.test(v.n)) p.markadaYok -= 2;
  if (p.urun && p.gizlilik && /(veri|gizli|gonder|kim gor)/.test(v.n)) p.urun -= 2;
  if (p.hediye && v.cm != null) p.anlikOlcu = Math.max(p.anlikOlcu || 0, p.hediye + 1);
  if (p.geriBildirim && /(nasil olc|nereden olc|nerden olc)/.test(v.n)) p.geriBildirim -= 3;
  if (p.tekBasina >= 5 && p.olcme) p.tekBasina += 3;
  for (const k of ['mayo', 'icCamasir', 'ayakkabi', 'cocuk', 'hamile', 'hediye', 'takim', 'spor']) if (p[k] >= 4 && p.genelBeden) p[k] += 1;
  // "Bedenim ne" genel niyettir: daha özel bir niyet (sütyen, mağaza, yok…) ≥ 3 puan aldıysa o kazanır
  const ozel = Math.max(0, ...Object.entries(p).filter(([k]) => k !== 'genelBeden' && k !== 'markaBeden').map(([, x]) => x));
  if (p.genelBeden && ozel >= ESIK && p.genelBeden >= ozel) p.genelBeden = ozel - 1;
  for (const k of Object.keys(p)) if (p[k] <= 0) delete p[k];
  return p;
}
// Takip sorusunda önceki niyetin yeniden kullanıldığı niyetler (marka, tür ya da beden değişir)
const TAKIPLI = new Set(['magaza', 'markaBeden', 'arada', 'neden', 'standartFark', 'takvim', 'simdiMiAlayim', 'markadaYok', 'markalar', 'kiloIleBeden', 'genelBeden', 'spor', 'olcme']);
// Netleştirme ve "Bunu mu demek istedin?" çiplerindeki örnek sorular
export const ORNEK = {
  genelBeden: 'Bedenim ne?', markaBeden: 'Zara’da bedenim ne?', markalar: 'Hangi markalarda bedenim var?', markadaYok: 'Bu markada bedenim yok',
  arada: 'İki beden arasında kaldım', komsu: 'Bir büyüğü nasıl olur?', markaCevir: 'Zara M ise LCW’de ne?', neden: 'Bu bedeni neden önerdin?',
  standartFark: 'Neden standart bedenden farklı?', geriBildirim: 'Aldığım dar geldi', tercih: 'Rahat kalıp severim', magaza: 'Mağazadayım',
  olcme: 'Nasıl ölçerim?', tekBasina: 'Tek başıma nasıl ölçerim?', mezuraYok: 'Mezuram yok, bedenimi bul', olculerDegisti: 'Ölçülerim değişti mi?',
  takvim: 'Ne zaman bir beden küçülürüm?', simdiMiAlayim: 'Şimdi mi alayım, sonra mı?', kiloIleBeden: '100 kiloda bedenim ne olur?', kuculdumMu: 'Bir beden küçüldüm mü?',
  kalipBilgi: 'Slim ne demek?', kumasBilgi: 'Likralı kumaş ne demek?', cekme: 'Yıkayınca çeker mi?', numara: 'EU 50 kaç beden?', wl: 'W32 L32 ne demek?', usUk: 'US beden kaç?',
  urun: 'İnternetten alacağım', hediye: 'Hediye alacağım', cocuk: 'Çocuğuma beden', takim: 'Düğün için takım elbise', spor: 'Spor giyimde bedenim',
  mayo: 'Mayo bedenim', icCamasir: 'Sütyen bedenim', ayakkabi: 'Ayakkabı numaram', hamile: 'Hamileyim', tabloEkle: 'Kendi tablomu ekle', favori: 'Favori markalarım',
  tahminKaldir: 'Tahmini kaldır', temizle: 'Sohbeti temizle', yapayZeka: 'Yapay zekâ mısın?', gizlilik: 'Verilerim nerede?', kimsin: 'Sen kimsin?', yardim: 'Neler yapabilirsin?',
  selam: 'Merhaba', tesekkur: 'Teşekkürler', veda: 'Görüşürüz', alakasiz: 'Hava nasıl?', karsilama: 'Profilimde ne var?', anlikOlcu: 'Göğsüm 100 cm, Zara’da ne giyerim?',
};

// Niyet kararı (saf). baglam: önceki konuşma. Döner: { niyet, puan, adaylar, v, takip }
export function anla(metin, baglam = {}, tumMarkalar = []) {
  // Asistana adıyla seslenmek ("Kiloa Asistan, Zara'da bedenim ne?", "merhaba Kiloa Asistan") anlamı değiştirmez: yalın ad atılır
  const adsiz = ` ${String(metin ?? '')} `.replace(new RegExp(`([\\s,.!?])${ASISTAN_ADI}(?=[\\s,.!?])`, 'giu'), '$1 ').trim();
  const v = varliklar(adsiz, tumMarkalar);
  if (!adsiz.replace(/[\s,.!?]/g, '') && String(metin ?? '').trim()) return { niyet: 'selam', puan: ESIK, adaylar: [], v, takip: false }; // yalnız adı yazdıysa
  const p = puanla(v);
  const sirali = Object.entries(p).sort((a, b) => b[1] - a[1]);
  let [niyet, puan] = sirali[0] || [null, 0];
  if (niyet === 'urun' && v.markalar.length && /(^| )(bedenim|beden giyerim|kac beden)( |$)/.test(v.n) && !/(internet|online|siparis|link|site|sepet|kargo|urun)/.test(v.n)) niyet = 'markaBeden'; // "Trendyol tişört bedenim ne": alışveriş sitesi değil marka
  const varlik = v.markalar.length || v.tur || v.bedenler.length || v.cm != null;
  // Netleştirme bekleniyordu: cevap bir varlıksa bekleyen niyet sürer
  if (baglam.bekleyen && puan < ESIK + 1 && (varlik || v.his || v.kalip || v.kumas)) return { niyet: baglam.bekleyen.niyet, puan, adaylar: sirali, v, takip: true };
  if (puan >= ESIK) {
    if (niyet === 'genelBeden' && v.markalar.length) niyet = 'markaBeden';
    return { niyet, puan, adaylar: sirali, v, takip: false };
  }
  if (varlik) {
    const once = baglam.niyet;
    let n = TAKIPLI.has(once) && v.takip ? once : v.markalar.length || (baglam.marka && v.takip && !v.tur) ? 'markaBeden' : v.tur ? (baglam.marka && v.takip ? (TAKIPLI.has(once) ? once : 'markaBeden') : 'genelBeden') : 'markaBeden';
    if (n === 'genelBeden' && v.markalar.length) n = 'markaBeden';
    if (n === 'olcme' && !v.bolge) n = 'markaBeden';
    return { niyet: n, puan, adaylar: sirali, v, takip: true };
  }
  if (puan >= 2) return { niyet: 'belirsiz', puan, adaylar: sirali, v, takip: false };
  return { niyet: 'anlasilmadi', puan, adaylar: sirali, v, takip: false };
}

// ---------- 4. Yardımcılar (veri yalnız motordan) ----------
const tablolarim = (s) => tumTablolar(s).filter((t) => t.cins === cins(s));
const tabloBul = (s, marka, tur) => tablolarim(s).find((t) => t.marka === marka && t.tur === tur);
const markaTurleri = (s, marka) => TURLER.map((x) => x.id).filter((tur) => tabloBul(s, marka, tur));
const bedenYaz = (r) => (r.durum === 'yok' ? 'Yok' : r.durum === 'olcuYok' ? '—' : r.beden);
function kisaNeden(r) {
  if (r.durum === 'yok') return r.yon === 'buyuk' ? 'En büyük bedenden de büyük' : 'En küçük bedenden de küçük';
  if (r.durum === 'olcuYok') return `${buyukBas(OLCU_AD[r.eksik?.[0]] || 'ölçü')} gerekli`;
  if (r.arada && !r.arada.yok) return `${kisaAd(r.arada.kucuk)} ile ${kisaAd(r.arada.buyuk)} arası`;
  if (r.gobek && r.olcu === 'gogus') return 'Karnına göre seçildi';
  return `${OLCU_IYELIK[r.olcu]} ${r.tahminiOlcu ? '≈' : ''}${cm(r.deger)}${r.tahmini ? ', tahmin' : ''}`;
}
export function kartYap(t, r) {
  return { marka: t.marka, tur: t.tur, tablo: t.id, beden: bedenYaz(r), neden: kisaNeden(r), durum: r.durum, tahmini: !!r.tahmini };
}
// Bir türde sıralı tablolar: favoriler, sonra markalar (ada göre), en son genel tablolar
function siraliTablolar(s, tur) {
  const favs = favoriler(s);
  const sira = (t) => (favs.includes(t.marka) ? favs.indexOf(t.marka) : t.standart ? 1e4 : 1e3);
  return tablolarim(s).filter((t) => t.tur === tur).sort((a, b) => sira(a) - sira(b) || a.marka.localeCompare(b.marka, 'tr'));
}
function bedenIndeksi(t, harf) {
  const h = harfSade(harf);
  return t.bedenler.findIndex((b) => harfSade(b.ad) === h || String(b.no) === h || (b.ad.match(/\((.*)\)/)?.[1] || '').toUpperCase() === h);
}
const anaOlcu = (t) => birincilOlculer(t).find((m) => araliklar(t, tabloSutunu(t, m) || m));
const hamileMi = (s) => kayitModu(s.profil);
const olcusuVar = (s) => Object.keys(olculer(s).olcu).some((k) => k !== 'boy');

// Bağlamdan marka ve tür (metindeki önce): markanın o türü yoksa markanın ilk türü
function hedefSec(s, v, b) {
  const marka = v.markalar.find((m) => markalar(s).includes(m)) || (v.markalar.length ? null : b.marka) || null;
  let tur = v.tur || b.tur || null;
  if (marka && !v.tur) {
    const l = markaTurleri(s, marka);
    if (!tur || !l.includes(tur)) tur = l.includes('ust') ? 'ust' : l[0] || tur;
  }
  return { marka, tur, yabanci: v.markalar.find((m) => !markalar(s).includes(m)) || null };
}

// ---------- 5. Cevap kalıpları (varyantlar) ----------
// sec: aynı niyette art arda aynı kalıp gelmez; seçim konuşma sırasına ve saate göre
function secici(b, saat) {
  const son = { ...(b.son || {}) };
  const sira = b.sayac || 0;
  return {
    son,
    sec(niyet, l) {
      const n = l.length;
      let i = (sira + saat) % n;
      if (n > 1 && i === son[niyet]) i = (i + 1) % n;
      son[niyet] = i;
      return l[i];
    },
  };
}
const saatSelami = (saat) => (saat < 5 ? 'İyi geceler' : saat < 11 ? 'Günaydın' : saat < 18 ? 'Merhaba' : 'İyi akşamlar');

// Kişisel öneri çipleri (veriden)
export function kisiselCipler(s, b = {}) {
  const l = [];
  const hamile = hamileMi(s);
  const favs = favoriler(s);
  const { olcu } = olculerTahminli(s);
  if (!hamile && bulGirisiGerekli(s, 'ust')) l.push('Mezuram yok, bedenimi bul');
  if (olcu.gogus == null && !hamile) l.push('Göğsümü nasıl ölçerim?');
  const m = b.marka || favs[0];
  if (m && olcu.gogus != null) {
    const t = tabloBul(s, m, b.tur || 'ust') || tabloBul(s, m, 'ust');
    const r = t && oner(t, s);
    if (r?.arada && !r.arada.yok) l.push('Hangisi rahat?');
    if (t && r && olcuFarki(t, s, r)) l.push('Neden standart büyük?');
  }
  if (favs[0]) l.push(`${bulunmaEki(favs[0])} bedenim ne?`);
  if (!hamile && olcu.gogus != null) l.push('Ne zaman küçülürüm?');
  l.push('İnternetten alacağım', 'Hangi markalarda bedenim var?', 'Yapay zekâ mısın?');
  return [...new Set(l)].slice(0, 5);
}

// ---------- 6. Cevaplar ----------
const C = (metin, ek = {}) => ({ metin, kartlar: [], ciplar: [], eylemler: [], ...ek });
const OLC = (m) => ({ tip: 'olcuAl', ad: `${buyukBas(OLCU_AD[m])} ölç`, bolge: m });
const BUL = { tip: 'bedenimiBul', ad: 'Bedenimi bul' };
const turCipleri = (s, marka) => (marka ? markaTurleri(s, marka) : ['ust', 'pantolon', 'jean', 'gomlek']).slice(0, 4).map((x) => TUR_CIP[x]);

function hamileCevap() {
  return C(HAMILE_METIN, { eylemler: [OLC('gogus')], ciplar: ['Nasıl ölçerim?', 'Zara’da bedenim ne?', 'Hangi markalarda bedenim var?'] });
}

// Tek marka + tür için beden cevabı (markaBeden, takip, spor ve takım bunu kullanır)
function bedenCevabi(s, t, X, { on = '' } = {}) {
  const r = oner(t, s);
  const yer = bulunmaEki(t.marka === 'Türkiye genel' ? 'Türkiye genel tablo' : t.marka);
  const tl = TUR_DIL[t.tur];
  const baglam = { marka: t.marka, tur: t.tur, beden: r.beden || null };
  if (r.durum === 'olcuYok') {
    const m = r.eksik[0];
    const eylemler = [OLC(m)];
    if (bulGirisiGerekli(s, t.tur)) eylemler.push(BUL);
    return C(`${on}${X.sec('olcuYok', [
      `${yer} ${tl} bedeni için önce ${OLCU_AD[m]} ölçün lazım.`,
      `${yer} ${tl} için ${OLCU_AD[m]} ölçün yok; onsuz tahmin etmem.`,
      `Bunu söylemem için ${OLCU_AD[m]} ölçüsüne ihtiyacım var.`,
    ])}${bulGirisiGerekli(s, t.tur) ? ' Mezuran yoksa boy ve kilondan da bulabilirim.' : ''}`, { eylemler, baglam, ciplar: ['Nasıl ölçerim?', 'Mezuram yok, bedenimi bul'] });
  }
  if (r.durum === 'yok') {
    const alt = alternatifler(tumTablolar(s), t.tur, olculerTahminli(s).olcu, cins(s), t.marka).slice(0, 3);
    return C(`${on}${yer} ${tl} için bedenin yok: ${aciklamaSade(r, t)}.${alt.length ? ' Şu markalarda var:' : ''}`, {
      kartlar: alt.map((a) => kartYap(a.t, oner(a.t, s))), baglam, ciplar: ['Hangi markalarda bedenim var?', 'Kendi tablomu ekle'],
    });
  }
  const arada = r.arada && !r.arada.yok;
  const ana = arada
    ? X.sec('arada', [
      `${yer} ${kisaAd(r.arada.kucuk)} ile ${kisaAd(r.arada.buyuk)} arasındasın; önerim ${r.beden}.`,
      `${yer} iki beden arasındasın: ${kisaAd(r.arada.kucuk)} ya da ${kisaAd(r.arada.buyuk)}. Ben ${r.beden} derim.`,
      `${yer} sınırdasın; ${r.beden} daha güvenli.`,
    ])
    : X.sec('beden', [
      `${yer} ${tl} bedenin ${r.beden}.`,
      `${yer} ${tl} için ${r.beden} al.`,
      `${buyukBas(tl)} için ${yer} ${r.beden} uygun.`,
      `${yer} sana ${r.beden} olur.`,
    ]);
  const ek = r.tahmini ? ' Boy ve kilondan tahmin; mezurayla kesinleşir.' : arada ? '' : ` ${r.aciklama}${r.uzunluk ? `, boy ${r.uzunluk}` : ''}.`;
  const fark = olcuFarki(t, s, r);
  const ciplar = [arada ? 'Hangisi rahat?' : 'Bir büyüğü nasıl olur?', 'Neden bu beden?', ...(fark ? ['Neden standart büyük?'] : []),
    ...markaTurleri(s, t.marka).filter((x) => x !== t.tur).slice(0, 1).map((x) => `${TUR_CIP[x]} bedenim?`), 'Aldığım dar geldi'];
  return C(`${on}${ana}${ek}`, { kartlar: [kartYap(t, r)], ciplar: ciplar.slice(0, 4), baglam });
}

const CEVAP = {
  karsilama(s, a, X) {
    const p = s.profil || {};
    const hamile = hamileMi(s);
    const { olcu } = olculer(s);
    const kayitli = ['gogus', 'pantolonBel', 'kalca', 'bel'].filter((m) => olcu[m] != null).map((m) => OLCU_AD[m]);
    const bas = X.sec('karsilama', [`${saatSelami(X.saat)}, ben beden asistanın.`, 'Merhaba, bedenin için buradayım.', `${saatSelami(X.saat)}; bedenini birlikte bulalım.`]);
    const profil = p.boy ? (hamile ? `Boy ${p.boy} cm.` : `Boy ${p.boy} cm, kilo ${ondalikSabit(p.kilo)} kg.`) : 'Profilinde boy yok.';
    let olcuMetni;
    if (olcu.gogus != null || olcu.pantolonBel != null) olcuMetni = `${buyukBas(kayitli.slice(0, 3).join(', '))} ölçün kayıtlı; markalarda bedenini söyleyebilirim.`;
    else if (kayitli.length && hamile) olcuMetni = `${buyukBas(kayitli.join(', '))} ölçün kayıtlı; üst beden için göğüs ölçün de lazım.`;
    else if (kayitli.length) olcuMetni = `${buyukBas(kayitli.join(', '))} ölçün kayıtlı ama göğüs ölçün yok; üst bedenini boy ve kilondan tahmin ediyorum.`;
    else if (hamile) olcuMetni = 'Mezurayla ölçü girersen bedenini söylerim.';
    else if (bedenAyari(s).bul) olcuMetni = 'Mezura ölçün yok; şimdilik boy ve kilondan tahmin ediyorum.';
    else olcuMetni = 'Mezura ölçün yok; şimdilik boy ve kilondan tahmin ediyorum. Giydiğin bir bedeni söylersen daha kesin olur.';
    const eylemler = !hamile && bulGirisiGerekli(s, 'ust') ? [BUL] : [];
    return C(`${bas} ${profil} ${olcuMetni}`, { eylemler, ciplar: kisiselCipler(s, a.baglam) });
  },
  selam(s, a, X) {
    return C(X.sec('selam', [`${saatSelami(X.saat)}. Bugün hangi kıyafete bakıyoruz?`, 'Merhaba. Bir marka ya da giysi yaz, bedenine bakayım.', `${saatSelami(X.saat)}; ne almayı düşünüyorsun?`, 'Merhaba. Bedenle ilgili ne sorarsan buradayım.']), { ciplar: kisiselCipler(s, a.baglam) });
  },
  tesekkur(s, a, X) {
    return C(X.sec('tesekkur', ['Rica ederim. Başka bir markaya bakalım mı?', 'Rica ederim. Alışverişte takılırsan yazabilirsin.', 'Rica ederim; aldığın nasıl oturdu, sonra yazarsan önerimi ona göre düzeltirim.', 'Rica ederim. Başka bir giysiye bakmamı ister misin?']), { ciplar: kisiselCipler(s, a.baglam).slice(0, 3) });
  },
  veda(s, a, X) {
    return C(X.sec('veda', ['Görüşürüz. Alışverişte takıldığında buradayım.', 'Hoşça kal; ölçülerin değişince yine bakarız.', 'Görüşmek üzere.']));
  },
  kimsin(s, a, X) {
    return C(X.sec('kimsin', [`Ben ${ASISTAN_ADI}. Ölçülerine ve markaların beden tablolarına bakarak bedenini bulurum; hesap bu telefonda yapılır.`, `Adım ${ASISTAN_ADI}. Markadan markaya bedenini bulur, ölçü almayı anlatırım.`, `Ben ${ASISTAN_ADI}; görevim ölçülerinle doğru bedeni bulmak.`]), { ciplar: ['Neler yapabilirsin?', 'Yapay zekâ mısın?', ...kisiselCipler(s, a.baglam).slice(0, 2)] });
  },
  yardim(s, a, X) {
    return C(X.sec('yardim', ['Markalarda bedenini söylerim, iki beden arasında kaldıysan seçerim, ölçmeyi anlatırım ve ne zaman bir beden küçüleceğini tahmin ederim.', 'Şunları sorabilirsin: bir markada bedenin, iki beden arası, nasıl ölçülür, internetten alırken beden.', 'Beden, ölçü, kalıp ve kumaş: bunlarda yardımcı olurum.']), { ciplar: kisiselCipler(s, a.baglam) });
  },
  yapayZeka(s, a, X) {
    return C(X.sec('yapayZeka', [
      `Büyük bir yapay zekâ değilim. Ben ${ASISTAN_ADI}: telefonunda çalışan, hazır bilgilerle ve senin ölçülerinle cevap veren bir beden asistanıyım; internete hiçbir şey göndermem.`,
      'Hayır; internete bağlanmıyorum. Kiloa’nın içine yazılmış hazır bilgiler ve beden tablolarıyla cevap veriyorum, hepsi bu telefonda.',
      'Gerçek bir yapay zekâ değilim; önceden hazırlanmış cevaplarla, senin ölçülerine bakarak konuşuyorum. Söylediklerin internete gitmez, telefonundan çıkmaz.',
    ]), { ciplar: ['Verilerim nerede?', 'Neler yapabilirsin?', ...kisiselCipler(s, a.baglam).slice(0, 2)] });
  },
  gizlilik(s, a, X) {
    return C(X.sec('gizlilik', ['Ölçülerin ve bu sohbet yalnız bu telefonda durur; hiçbir yere gönderilmez.', 'Hiçbir şey internete gitmez: ölçülerin de sohbetin de bu cihazda.', 'Verilerin sende kalır; hesap ya da sunucu yok. İstersen sohbeti silebilirsin.']), { eylemler: [{ tip: 'temizle', ad: 'Sohbeti temizle' }] });
  },
  alakasiz(s, a, X) {
    const saka = /(saka|fikra)/.test(a.v.n);
    return C(saka ? X.sec('saka', ['Bu konuda yardımcı olamam; beden, ölçü ve kıyafet sorularını yanıtlıyorum.', 'Ben yalnız beden ve ölçü konularında bilgi veriyorum.', 'Bunu yanıtlayamam. Bir marka ya da giysi yazarsan bedenine bakarım.'])
      : X.sec('alakasiz', ['Bu konuda bilgim yok; ben yalnız beden ve ölçüden anlarım.', 'Onu bilemem. Bedenle ilgili bir şey sorarsan yardımcı olurum.', 'Konum dar: kıyafet, beden, ölçü. Onlardan sor.']), { ciplar: kisiselCipler(s, a.baglam).slice(0, 4) });
  },
  genelBeden(s, a, X) {
    const tur = a.v.tur || a.baglam.tur;
    if (!tur) return C(X.sec('netlestir', ['Hangi giysi için bakayım? Üst mü pantolon mu?', 'Tişört mü, pantolon mu? Söyle, bakayım.', 'Hangi giysi? Üst, pantolon, jean ya da gömlek.']), { ciplar: ['Üst', 'Pantolon', 'Jean', 'Gömlek'], bekleyen: { niyet: 'genelBeden' } });
    const l = siraliTablolar(s, tur).filter((t) => !t.standart).slice(0, 3);
    const sonuc = l.map((t) => [t, oner(t, s)]);
    if (!l.length) return C(`${buyukBas(TUR_DIL[tur])} için hazır tablom yok. Kendi tablonu ekleyebilirsin.`, { eylemler: [{ tip: 'tabloEkle', ad: 'Kendi tablonu ekle', tur }], baglam: { tur } });
    if (sonuc.every(([, r]) => r.durum === 'olcuYok')) return bedenCevabi(s, l[0], X);
    const gecerli = sonuc.filter(([, r]) => r.durum !== 'olcuYok');
    const bedenler = [...new Set(gecerli.filter(([, r]) => r.beden).map(([, r]) => kisaAd(r.beden)))];
    const metin = bedenler.length === 1
      ? X.sec('genel1', [`${buyukBas(TUR_DIL[tur])} bedenin çoğu markada ${bedenler[0]}.`, `${buyukBas(TUR_DIL[tur])} için ${bedenler[0]} giyiyorsun.`, `Markalarına bakınca ${TUR_DIL[tur]} bedenin ${bedenler[0]}.`])
      : `${buyukBas(TUR_DIL[tur])} bedenin markaya göre değişiyor: ${bedenler.join(', ')}. Kalıplar farklı.`;
    return C(metin, { kartlar: gecerli.map(([t, r]) => kartYap(t, r)), baglam: { tur, marka: gecerli[0][0].marka, beden: gecerli[0][1].beden || null }, ciplar: ['Hangi markalarda bedenim var?', 'Neden markaya göre değişiyor?', ...turCipleri(s).filter((x) => x !== TUR_CIP[tur]).slice(0, 2).map((x) => `${x} bedenim?`)] });
  },
  markaBeden(s, a, X) {
    const { marka, tur, yabanci } = hedefSec(s, a.v, a.baglam);
    if (!marka && yabanci) return C(`${bulunmaEki(yabanci)} ${cins(s) === 'k' ? 'kadın' : 'erkek'} tablosu bende yok. Ürünün tablosu varsa “Bu ürüne bak”la bakarım.`, { eylemler: [{ tip: 'urunBak', ad: 'Bu ürüne bak', tur: tur || 'ust' }, { tip: 'tabloEkle', ad: 'Kendi tablonu ekle', tur: tur || 'ust', marka: yabanci }] });
    if (!marka) return CEVAP.genelBeden(s, a, X);
    const t = tabloBul(s, marka, tur);
    if (!t) {
      const l = siraliTablolar(s, tur).filter((x) => !x.standart);
      const yok = `${bulunmaEki(marka)} ${TUR_DIL[tur]} tablom yok. `;
      // Ölçü eksikse boş kart ("—") göstermek yerine eksik ölçüyü iste (ilk uygun markada)
      const gecerli = l.map((x) => [x, oner(x, s)]).filter(([, r]) => r.beden).slice(0, 3);
      if (!gecerli.length && l.length) return bedenCevabi(s, l[0], X, { on: yok });
      return C(`${yok}${gecerli.length ? `${buyukBas(TUR_DIL[tur])} için şunlara bakabilirsin:` : ''}`.trim(), {
        kartlar: gecerli.map(([x, r]) => kartYap(x, r)), baglam: { marka, tur }, ciplar: [...turCipleri(s, marka).map((x) => `${bulunmaEki(marka)} ${x.toLocaleLowerCase('tr')}`)].slice(0, 3),
      });
    }
    return bedenCevabi(s, t, X);
  },
  anlikOlcu(s, a, X) {
    const m0 = a.v.bolge || 'gogus';
    const m = m0 === 'bel' && /pantolon|jean|kot/.test(a.v.n) ? 'pantolonBel' : m0;
    const tur = a.v.tur || (['pantolonBel', 'kalca'].includes(m) ? 'pantolon' : m === 'boyun' ? 'gomlek' : 'ust');
    const marka = a.v.markalar.find((x) => markalar(s).includes(x)) || a.baglam.marka || favoriler(s)[0];
    const t = tabloBul(s, marka, tur) || siraliTablolar(s, tur)[0];
    if (!t) return C(`${buyukBas(TUR_DIL[tur])} için tablom yok.`);
    const ay = bedenAyari(s);
    const baskasi = /(onun|esim|babam|annem|kardes|arkadas|sevgili|hediye|kocam|karim|abim)/.test(a.v.n);
    const { olcu } = olculer(s);
    const ornek = baskasi ? { [m]: a.v.cm } : { ...olcu, [m]: a.v.cm };
    if (ALT(tur) && m !== 'pantolonBel' && ornek.pantolonBel == null && m !== 'kalca') ornek.pantolonBel = a.v.cm;
    const r = bedenOner(t, ornek, { kalip: ay.kalipTur[t.tur] || ay.kalip, kumas: ay.kumasTur[t.tur] || 'bilmiyorum' });
    const yer = bulunmaEki(t.marka);
    const metin = r.durum === 'yok' ? `${OLCU_IYELIK[m] && !baskasi ? OLCU_IYELIK[m] : buyukBas(OLCU_AD[m])} ${cm(a.v.cm)} ise ${yer} ${TUR_DIL[t.tur]} bedeni yok: ${r.aciklama}.`
      : r.durum === 'olcuYok' ? `${buyukBas(TUR_DIL[t.tur])} için ${OLCU_AD[r.eksik[0]]} ölçüsü de gerekli.`
        : X.sec('anlik', [
          `${buyukBas(OLCU_AD[m])} ${cm(a.v.cm)} ise ${yer} ${r.beden}${r.arada && !r.arada.yok ? ` (${kisaAd(r.arada.kucuk)} ile ${kisaAd(r.arada.buyuk)} arası)` : ''}.`,
          `${cm(a.v.cm)} ${OLCU_AD[m]} ${yer} ${r.beden} demek.`,
          `${yer} ${r.beden}: ${r.aciklama.replace(/^\S+ /, `${buyukBas(OLCU_AD[m])} `)}.`,
        ]);
    const kaydet = !baskasi && ['gogus', 'bel', 'pantolonBel', 'kalca', 'boyun', 'icBacak', 'karin'].includes(m);
    const gobek = r.gobek && m === 'gogus' ? ' Karnını da hesaba kattım.' : '';
    return C(`${metin}${gobek}${baskasi ? ' Bu ölçü senin ölçülerine kaydedilmedi.' : ' Ölçülerine kaydetmedim.'}`, {
      kartlar: r.durum === 'olcuYok' ? [] : [{ ...kartYap(t, r), neden: `${buyukBas(OLCU_AD[m])} ${cm(a.v.cm)} ile` }],
      eylemler: kaydet ? [{ tip: 'olcuKaydet', ad: 'Ölçülerime kaydet', olcu: { [m === 'pantolonBel' ? 'pantolonBel' : m]: a.v.cm } }] : [],
      baglam: { marka: t.marka, tur: t.tur }, ciplar: ['Nasıl ölçerim?', 'Hangi markalarda bedenim var?'],
    });
  },
  markalar(s, a, X) {
    const tur = a.v.tur || a.baglam.tur || 'ust';
    const l = siraliTablolar(s, tur);
    if (!tablolarim(s).length) return C(`${cins(s) === 'k' ? 'Kadın' : 'Erkek'} beden tabloları henüz bende yok. Kendi tablonu ekleyebilirsin.`, { eylemler: [{ tip: 'tabloEkle', ad: 'Kendi tablonu ekle', tur }] });
    if (!l.length) return C(`${buyukBas(TUR_DIL[tur])} için tablom yok.`, { ciplar: turCipleri(s) });
    const sonuc = l.map((t) => [t, oner(t, s)]);
    if (sonuc.every(([, r]) => r.durum === 'olcuYok')) {
      const r = sonuc[0][1];
      return C(`${l.length} markada ${TUR_DIL[tur]} tablom hazır. Bedenini söylemem için ${OLCU_AD[r.eksik[0]]} ölçün lazım.`, { eylemler: [OLC(r.eksik[0]), ...(bulGirisiGerekli(s, tur) ? [BUL] : [])], baglam: { tur } });
    }
    const markaSon = sonuc.filter(([t]) => !t.standart);
    const var_ = markaSon.filter(([, r]) => r.durum === 'tamam' || r.durum === 'arada');
    const yok = markaSon.filter(([, r]) => r.durum === 'yok').map(([t]) => t.marka);
    const metin = X.sec('markalar', [
      `${buyukBas(TUR_DIL[tur])}: ${markaSon.length} markanın ${var_.length} tanesinde bedenin var${yok.length ? `; ${yok.slice(0, 3).join(', ')} markasında yok` : ''}.`,
      `${markaSon.length} markadan ${var_.length} tanesi sana ${TUR_DIL[tur]} bedeni sunuyor${yok.length ? `; yok olanlar: ${yok.slice(0, 3).join(', ')}` : ''}.`,
      `${buyukBas(TUR_DIL[tur])} için ${var_.length} markada bedenin var${yok.length ? `, ${yok.length} markada yok` : ''}.`,
    ]);
    return C(metin, { kartlar: var_.slice(0, 4).map(([t, r]) => kartYap(t, r)), baglam: { tur }, ciplar: turCipleri(s).filter((x) => x !== TUR_CIP[tur]).slice(0, 3).map((x) => `${x} için?`) });
  },
  markadaYok(s, a, X) {
    const { marka, tur } = hedefSec(s, a.v, a.baglam);
    if (!marka) return CEVAP.markalar(s, a, X);
    const t = tabloBul(s, marka, tur);
    if (!t) return CEVAP.markaBeden(s, a, X);
    const r = oner(t, s);
    if (r.durum !== 'yok') return bedenCevabi(s, t, X, { on: r.durum === 'olcuYok' ? '' : 'Aslında var. ' });
    const alt = alternatifler(tumTablolar(s), t.tur, olculerTahminli(s).olcu, cins(s), t.marka).slice(0, 3);
    return C(`${X.sec('yok', ['Evet,', 'Doğru;', 'Haklısın;'])} ${bulunmaEki(marka)} ${TUR_DIL[t.tur]} için bedenin yok: ${aciklamaSade(r, t)}. ${alt.length ? 'Bunlarda var:' : 'Kendi tablonu ekleyebilirsin.'}`, {
      kartlar: alt.map((x) => kartYap(x.t, oner(x.t, s))), baglam: { marka, tur: t.tur }, eylemler: alt.length ? [] : [{ tip: 'tabloEkle', ad: 'Kendi tablonu ekle', tur: t.tur }],
    });
  },
  arada(s, a, X) {
    const { marka, tur } = hedefSec(s, a.v, a.baglam);
    const ay = bedenAyari(s);
    const kumas = ay.kumasTur[tur] || 'bilmiyorum';
    const t = marka && tabloBul(s, marka, tur);
    // "M mi L mi?" (markasız): iki bedeni kumaş kuralıyla karşılaştır
    const r0 = t && oner(t, s);
    const ikiHarf = a.v.bedenler.length >= 2 && (!t || !['tamam', 'arada'].includes(r0.durum) || a.v.bedenler.some((h) => bedenIndeksi(t, h) < 0));
    if (!t || ikiHarf) {
      const [k, b] = a.v.bedenler;
      if (k && b) return C(`${kisaAd(k)} oturan, ${kisaAd(b)} rahat durur. ${kumas === 'esnek' ? `Kumaş esnekse ${k} al.` : kumas === 'esnekDegil' ? `Kumaş esnemiyorsa ${b} al.` : `Kumaş esnekse ${k}, esnemiyorsa ${b}.`}`, { ciplar: ['Kumaş esnek', 'Kumaş esnemiyor', 'Zara’da bedenim ne?'], baglam: { tur } });
      return C('Hangi markada arada kaldın?', { ciplar: favoriler(s).slice(0, 3).map((m) => `${bulunmaEki(m)} arada kaldım`), bekleyen: { niyet: 'arada' } });
    }
    const r = oner(t, s);
    if (!(r.arada && !r.arada.yok)) {
      if (r.durum === 'tamam') return C(`${bulunmaEki(marka)} arada değilsin; tam ${r.beden} aralığındasın. ${r.aciklama}.`, { kartlar: [kartYap(t, r)], baglam: { marka, tur, beden: r.beden }, ciplar: ['Bir büyüğü nasıl olur?', 'Neden bu beden?'] });
      return bedenCevabi(s, t, X);
    }
    const kk = kisaAd(r.arada.kucuk), bb = kisaAd(r.arada.buyuk);
    const secim = kumas === 'esnek' ? `Kumaş esnek dediğin için ${kk} seçtim.` : kumas === 'esnekDegil' ? `Kumaş esnemediği için ${bb} seçtim.` : `Kumaşı bilmediğim için ${r.beden} seçtim; elastanlıysa ${kk} de olur.`;
    return C(`${X.sec('arada2', [`${bulunmaEki(marka)} ${kk} oturan, ${bb} rahat durur.`, `${kk} vücuda yakın, ${bb} daha bol.`, `İkisi de olur: ${kk} oturan, ${bb} rahat.`])} ${secim}`, {
      kartlar: [kartYap(t, r)], baglam: { marka, tur, beden: r.beden }, ciplar: ['Kumaş esnek', 'Kumaş esnemiyor', 'Rahat kalıp severim'],
    });
  },
  komsu(s, a, X) {
    const { marka, tur } = hedefSec(s, a.v, a.baglam);
    const t = marka && tabloBul(s, marka, tur);
    if (!t) return C('Hangi markada bakayım?', { ciplar: favoriler(s).slice(0, 3).map((m) => `${bulunmaEki(m)} bedenim ne?`), bekleyen: { niyet: 'markaBeden' } });
    const r = oner(t, s);
    if (r.durum === 'olcuYok') return bedenCevabi(s, t, X);
    const yon = /(kucu|alt)/.test(a.v.n) ? -1 : 1;
    let i = a.v.bedenler.length ? bedenIndeksi(t, a.v.bedenler[0]) : (r.i ?? (r.yon === 'buyuk' ? t.bedenler.length - 1 : 0)) + (a.v.bedenler.length ? 0 : yon);
    if (a.v.bedenler.length && i < 0) return C(`${bulunmaEki(marka)} ${a.v.bedenler[0]} bedeni yok.`, { baglam: { marka, tur } });
    if (i < 0 || i >= t.bedenler.length) return C(`${bulunmaEki(marka)} ${yon > 0 ? 'daha büyük' : 'daha küçük'} beden yok; tablo ${t.bedenler[yon > 0 ? t.bedenler.length - 1 : 0].ad} ile bitiyor.`, { baglam: { marka, tur } });
    const m = r.olcu || anaOlcu(t);
    const sut = tabloSutunu(t, m) || m;
    const ar = araliklar(t, sut)?.[i];
    const ad = t.bedenler[i].ad;
    if (!ar || r.deger == null) return C(`${bulunmaEki(marka)} ${ad} var ama ölçü aralığını bilmiyorum.`);
    const d = r.deger;
    const his = d > ar[1] ? 'dar gelir' : d < ar[0] ? (ar[0] - d > 4 ? 'bol gelir' : 'biraz bol gelir') : 'oturur';
    return C(`${bulunmaEki(marka)} ${ad}, ${OLCU_AD[m]} ${aralikYaz(ar)} demek. ${OLCU_IYELIK[m]} ${r.tahminiOlcu ? '≈' : ''}${cm(d)}; ${ad} sana ${his}.`, {
      baglam: { marka, tur, beden: ad }, ciplar: [yon > 0 ? 'Bir küçüğü?' : 'Bir büyüğü?', 'Neden bu beden?'],
    });
  },
  markaCevir(s, a, X) {
    const [A, B] = a.v.markalar;
    const tur = a.v.tur || a.baglam.tur || 'ust';
    const harf = a.v.bedenler[0];
    const ta = tabloBul(s, A, tur) || tabloBul(s, A, markaTurleri(s, A)[0]);
    const tb = ta && (tabloBul(s, B, ta.tur));
    if (!ta || !tb) return C(`${!ta ? A : B} için ${TUR_DIL[ta?.tur || tur]} tablom yok; çeviremem.`, { baglam: { tur } });
    const i = bedenIndeksi(ta, harf);
    if (i < 0) return C(`${bulunmaEki(A)} ${harf} bedeni yok.`, { baglam: { marka: A, tur: ta.tur } });
    const m = anaOlcu(ta);
    const ar = araliklar(ta, tabloSutunu(ta, m) || m)[i];
    const orta = (ar[0] + ar[1]) / 2;
    const r = bedenOner(tb, { [m]: orta });
    const karsi = r.durum === 'yok' ? `${bulunmaEki(B)} karşılığı yok` : r.arada && !r.arada.yok ? `${bulunmaEki(B)} ${kisaAd(r.arada.kucuk)} ile ${kisaAd(r.arada.buyuk)} arasına denk` : `${bulunmaEki(B)} ${r.beden} bedenine denk`;
    const kendi = oner(tb, s);
    const ek = ['tamam', 'arada'].includes(kendi.durum) && !kendi.tahmini ? ` Kendi ölçünle ${bulunmaEki(B)} ${kendi.beden}.` : '';
    return C(`${A} ${ta.bedenler[i].ad}, ${OLCU_AD[m]} ${aralikYaz(ar)} demek; bu ${karsi}.${ek}`, {
      kartlar: ['tamam', 'arada'].includes(kendi.durum) ? [kartYap(tb, kendi)] : [], baglam: { marka: B, tur: tb.tur, beden: kendi.beden || null }, ciplar: ['Neden bu beden?', 'Hangi markalarda bedenim var?'],
    });
  },
  neden(s, a, X) {
    const { marka, tur } = hedefSec(s, a.v, a.baglam);
    const t = marka && tabloBul(s, marka, tur);
    if (!t) return C('Önerilerim üç şeye bakar: ölçün, markanın tablosu ve kalıp tercihin. Hangi markayı soruyorsun?', { ciplar: favoriler(s).slice(0, 3).map((m) => `${bulunmaEki(m)} bedenim ne?`), bekleyen: { niyet: 'neden' } });
    const r = oner(t, s);
    if (!['tamam', 'arada'].includes(r.durum)) return bedenCevabi(s, t, X);
    const yas = olcuYasi(olculer(s).tarih, t.tur, anahtar(), cins(s));
    const taze = r.tahmini ? 'boy ve kilondan tahmin' : yas == null || yas <= TAZE_GUN ? 'taze' : `${yas} günlük`;
    const guven = { yuksek: 'yüksek', orta: 'orta', dusuk: 'düşük' }[r.guven];
    return C(`${r.aciklama}. Güven ${guven}: tablo ${t.dogrulandi ? 'resmî' : 'yaklaşık'}, ölçün ${taze}${r.arada ? ', iki beden arasındasın' : ''}.${r.notlar[0] ? ` ${r.notlar[0]}` : ''}`, {
      kartlar: [kartYap(t, r)], baglam: { marka, tur: t.tur, beden: r.beden }, ciplar: ['Bir büyüğü nasıl olur?', 'Neden standart bedenden farklı?', 'Ölçülerim değişti mi?'],
    });
  },
  standartFark(s, a, X) {
    if (hamileMi(s)) return C('Hamilelikte boy ve kilodan tahmin yapmıyorum; yalnız mezurayla girdiğin ölçüye bakarım.', { eylemler: [OLC('gogus')] });
    const { marka, tur } = hedefSec(s, a.v, a.baglam);
    const acik = !!a.v.markalar.length; // marka bu mesajda yazıldıysa o markada kalınır
    const t0 = marka && tabloBul(s, marka, tur);
    // Marka bağlamdan geldiyse ve orada beden yoksa: farkın görüldüğü ilk markaya geçilir (yoksa bedeni olan ilk markaya)
    const adaylar = [...(t0 ? [t0] : []), ...(acik && t0 ? [] : siraliTablolar(s, tur || 'ust').filter((x) => !x.standart && x !== t0))];
    const bedenli = adaylar.filter((x) => oner(x, s).beden);
    const t = (acik && t0) || bedenli.find((x) => olcuFarki(x, s)) || bedenli[0] || adaylar[0];
    if (!t) return C('Hangi markada karşılaştırayım?', { ciplar: favoriler(s).slice(0, 3), bekleyen: { niyet: 'standartFark' } });
    const r = oner(t, s);
    if (!r.beden && r.durum !== 'olcuYok' && !r.tahmini) return C(`${bulunmaEki(t.marka)} ölçünle sana uyan beden çıkmıyor; karşılaştıramıyorum. Başka bir markada sor.`, { baglam: { marka: t.marka, tur: t.tur }, ciplar: ['Hangi markalarda bedenim var?'] });
    if (r.tahmini) return C('Mezurayla ölçün olmadığı için şu an standart tahmini kullanıyorum; ikisi aynı. Ölçünce farkı söylerim.', { eylemler: [OLC(r.eksik?.[0] || birincilOlculer(t)[0])], baglam: { marka: t.marka, tur: t.tur } });
    if (r.durum === 'olcuYok') return C(`Karşılaştırmak için mezurayla ${OLCU_AD[r.eksik[0]]} ölçün lazım. Ölçünce standartla farkını söylerim.`, { eylemler: [OLC(r.eksik[0])], baglam: { marka: t.marka, tur: t.tur } });
    const f = olcuFarki(t, s, r);
    if (f) {
      return C(`${farkMetni(f)} (${t.marka}). ${X.sec('fark', ['Standart, boy ve kilosu seninle aynı ortalama bir vücudu varsayar; mezura senin vücudunu ölçer. Ölçünle olanı al.', 'Boy-kilo tahmini ortalamadır; senin göğsün ya da belin daha dar. Ölçüne güven.', 'Kilonun bir kısmı başka yerde taşınıyor olabilir; mezura bunu görür. Ölçünle olan bedeni al.'])}`, {
        kartlar: [kartYap(t, r)], baglam: { marka: t.marka, tur: t.tur, beden: r.beden },
      });
    }
    return C(`${bulunmaEki(t.marka)} ölçünle bulduğum beden ${r.beden}; boy ve kilo tahmini bundan küçük çıkmıyor. Ölçünle olanı al.`, { kartlar: [kartYap(t, r)], baglam: { marka: t.marka, tur: t.tur, beden: r.beden } });
  },
  geriBildirim(s, a, X) {
    const { marka, tur } = hedefSec(s, a.v, a.baglam);
    const his = a.v.his || a.baglam.bekleyen?.his || null;
    if (!his) return C('Nasıl oldu: dar mı geldi, bol mu, tam mı?', { ciplar: ['Dar geldi', 'Bol geldi', 'Tam oldu'], bekleyen: { niyet: 'geriBildirim' } });
    if (!marka) return C('Hangi markadan aldın?', { ciplar: favoriler(s).slice(0, 3).map((m) => `${bulunmaEki(m)} ${{ dar: 'dar geldi', bol: 'bol geldi', tam: 'tam oldu' }[his]}`), bekleyen: { niyet: 'geriBildirim', his } });
    const t = tabloBul(s, marka, tur);
    if (!t) return C(`${bulunmaEki(marka)} ${TUR_DIL[tur]} tablom yok; not edemem.`);
    const r = oner(t, s);
    const beden = a.v.bedenler[0] ? (t.bedenler[bedenIndeksi(t, a.v.bedenler[0])]?.ad || a.v.bedenler[0]) : r.beden;
    if (!beden) return bedenCevabi(s, t, X);
    const kayit = { tip: 'geribildirim', kayit: { marka, tur: t.tur, beden, his, t: anahtar() } };
    if (his === 'tam') return C(X.sec('tam', [`Not ettim: ${bulunmaEki(marka)} ${beden} tam oturuyor. Önerimi değiştirmiyorum.`, `Kaydettim: ${bulunmaEki(marka)} ${beden} sana uyuyor.`, `${beden} tam olmuş; ${marka} için önerim aynı kalıyor.`]), { kayit, baglam: { marka, tur: t.tur, beden } });
    const ay = bedenAyari(s);
    const once = sapmaHesapla(ay.geribildirim, marka, t.tur);
    const s2 = { ...s, beden: { ...ay, geribildirim: [...ay.geribildirim, kayit.kayit] } };
    const sonra = sapmaHesapla(s2.beden.geribildirim, marka, t.tur);
    const r2 = oner(t, s2);
    const yon = his === 'dar' ? 'büyük' : 'küçük';
    let metin;
    if (sonra === once) metin = `Not ettim. ${bulunmaEki(marka)} kaydırma sınırına geldin; ölçünü yeniden alman daha doğru olur.`;
    else if (r2.beden && r2.beden !== r.beden) metin = `Not ettim. ${bulunmaEki(marka)} sonraki önerim bir tık ${yon}: artık ${r2.beden}.`;
    else metin = `Not ettim; ${bulunmaEki(marka)} ölçünü ${GERI_BILDIRIM_CM} cm ${his === 'dar' ? 'büyük' : 'küçük'} sayıyorum.${r2.beden || r.beden ? ` Önerim şimdilik ${r2.beden || r.beden}.` : r2.durum === 'yok' ? ` ${bulunmaEki(marka)} yine de sana uyan beden çıkmıyor.` : ''}`;
    return C(metin, { kayit, kartlar: r2.beden ? [kartYap(t, r2)] : [], baglam: { marka, tur: t.tur, beden: r2.beden || beden } });
  },
  tercih(s, a, X) {
    const tur = a.v.tur || a.baglam.tur || 'ust';
    const ay = bedenAyari(s);
    const kalip = a.v.kalip, kumas = a.v.kumas;
    if (!kalip && !kumas) {
      const k = KALIPLAR.find((x) => x.id === (ay.kalipTur[tur] || ay.kalip))?.ad || 'Normal';
      const m = KUMASLAR.find((x) => x.id === (ay.kumasTur[tur] || 'bilmiyorum'))?.ad || 'Bilmiyorum';
      return C(`${buyukBas(TUR_DIL[tur])} için kalıp ${k.toLocaleLowerCase('tr')}, kumaş ${m.toLocaleLowerCase('tr')}. Nasıl seversin?`, { ciplar: ['Dar kalıp severim', 'Normal kalıp', 'Rahat kalıp severim', 'Kumaş esnek'], baglam: { tur } });
    }
    const s2 = { ...s, beden: { ...ay, kalipTur: kalip ? { ...ay.kalipTur, [tur]: kalip } : ay.kalipTur, kumasTur: kumas ? { ...ay.kumasTur, [tur]: kumas } : ay.kumasTur } };
    const marka = a.v.markalar[0] || a.baglam.marka || favoriler(s)[0];
    const t = marka && tabloBul(s, marka, tur);
    const r = t && oner(t, s2);
    const ne = kalip ? `kalıbı ${KALIPLAR.find((x) => x.id === kalip).ad.toLocaleLowerCase('tr')}` : `kumaşı ${KUMASLAR.find((x) => x.id === kumas).ad.toLocaleLowerCase('tr')}`;
    const yeni = r && ['tamam', 'arada'].includes(r.durum) ? ` ${bulunmaEki(marka)} önerim artık ${r.beden}.` : '';
    return C(`${X.sec('tercih', ['Tamam,', 'Kaydettim:', 'Oldu;'])} ${TUR_DIL[tur]} için ${ne}.${yeni}`, {
      kayit: { tip: kalip ? 'kalip' : 'kumas', tur, deger: kalip || kumas }, kartlar: yeni ? [kartYap(t, r)] : [], baglam: { tur, marka: t ? marka : a.baglam.marka },
    });
  },
  // 1.17 mağaza modu: marka ve türü anlar; o markadaki bedeni motordan (oner, olcuFarki) mini kartla verir. Marka yoksa
  // favori markalar. Ölçü yoksa önce hangi ölçüyü alacağını söyler. "Mağaza modunu aç" mevcut Mağazadayım ekranıdır.
  magaza(s, a, X) {
    const MAGAZA = { tip: 'magaza', ad: 'Mağaza modunu aç' };
    const { marka, tur: tur0, yabanci } = hedefSec(s, a.v, a.baglam);
    const tur = tur0 || 'ust';
    const ekle = (c) => ({ ...c, eylemler: [...(c.eylemler || []).slice(0, 1), MAGAZA], ciplar: c.ciplar?.length ? c.ciplar : ['İki beden arasında kaldım', 'Aldığım dar geldi'] });
    if (!marka && yabanci) return ekle(C(`${bulunmaEki(yabanci)} ${cins(s) === 'k' ? 'kadın' : 'erkek'} tablosu bende yok. Mağaza modunda favori markalarındaki bedenlerin hazır.`, { baglam: { tur } }));
    const t = marka && (tabloBul(s, marka, tur) || markaTurleri(s, marka).map((x) => tabloBul(s, marka, x))[0]);
    if (t) {
      const c = bedenCevabi(s, t, X, { on: X.sec('magazaOn', ['Mağazadasın, hemen bakalım. ', 'Kabin için kısa cevap: ', 'Tamam, mağaza modundayız. ']) });
      const r = oner(t, s);
      const f = ['tamam', 'arada'].includes(r.durum) ? olcuFarki(t, s, r) : null;
      return ekle({ ...c, metin: f ? `${c.metin} ${farkMetni(f)}.` : c.metin });
    }
    // Marka yok: favori markalarda bu tür; ölçü eksikse ilk tabloda hangi ölçünün alınacağı
    const l = (marka ? [] : favoriler(s)).map((m) => tabloBul(s, m, tur)).filter(Boolean);
    const sonuc = l.map((x) => [x, oner(x, s)]);
    const gecerli = sonuc.filter(([, r]) => r.beden).slice(0, 3);
    if (!gecerli.length && sonuc.length) return ekle(bedenCevabi(s, sonuc[0][0], X, { on: 'Mağazaya hazırlanalım. ' }));
    if (!gecerli.length) return C(X.sec('magaza', ['Mağazadayım ekranında favori markalarındaki bedenlerin tek sayfada.', 'Hemen açıyorum: favori markalarında üst, gömlek ve pantolon bedenin.', 'Kabinde bakman için bedenlerin tek sayfada hazır.']), { eylemler: [MAGAZA], ciplar: ['İki beden arasında kaldım', 'Aldığım dar geldi'] });
    return C(`${X.sec('magazaFav', ['Mağaza modu hazır.', 'Kabinde bakman için hazır.', 'Hemen bakalım.'])} Favori markalarında ${TUR_DIL[tur]} bedenin aşağıda; hangi mağazadaysan adını yaz, o markaya bakayım.`, {
      kartlar: gecerli.map(([x, r]) => kartYap(x, r)), eylemler: [MAGAZA], baglam: { tur },
      ciplar: [...gecerli.slice(0, 2).map(([x]) => `${bulunmaEki(x.marka)} pantolon?`), 'İki beden arasında kaldım'],
    });
  },
  olcme(s, a, X) {
    const m = a.v.bolge || null;
    if (m) {
      const id = m === 'karin' ? 'karin' : m;
      const r = TUM_BOLGELER.find((x) => x.id === id);
      return C(`${r.ad}: ${r.adimlar.slice(0, 2).join(' ')}`, { eylemler: [OLC(m)], baglam: { bolge: m }, ciplar: ['Tek başıma nasıl ölçerim?', ...['gogus', 'pantolonBel', 'icBacak', 'kalca'].filter((x) => x !== m).slice(0, 2).map((x) => `${buyukBas(OLCU_AD[x])} nasıl ölçülür?`)] });
    }
    const { olcu } = olculer(s);
    const eksik = ['gogus', 'pantolonBel', 'kalca'].find((x) => olcu[x] == null);
    return C(X.sec('olcme', [`${OLCUM_GENEL[1]} ${OLCUM_GENEL[2]} ${OLCUM_GENEL[3]}`, `${OLCUM_GENEL[2]} ${OLCUM_GENEL[3]} Hangi bölgeyi soruyorsun?`, `${OLCUM_GENEL[1]} ${OLCUM_GENEL[4]}`]), {
      eylemler: eksik ? [OLC(eksik)] : [], ciplar: ['Göğüs nasıl ölçülür?', 'Pantolon beli nerede?', 'İç bacak nasıl ölçülür?', 'Tek başıma nasıl ölçerim?'],
    });
  },
  tekBasina(s, a, X) {
    return C(X.sec('tek', [`Ayna karşısında ölç; ${OLCUM_GENEL[3].replace(/^Mezurayı/, 'mezurayı')} Mezurayı önce sırtına dola, sonra önde birleştir.`, 'Tek başına da olur: ayna karşısında dur, mezurayı sırttan dolayıp önde oku. İç bacak için bacak arasına bir kitap dayayıp yere kadar ölç.', `Kendi başına ölçerken aynadan mezuranın arkada kaymadığına bak. ${OLCUM_GENEL[2]}`]), { ciplar: ['Göğüs nasıl ölçülür?', 'İç bacak nasıl ölçülür?', 'Mezuram yok, bedenimi bul'] });
  },
  mezuraYok(s, a, X) {
    if (hamileMi(s)) return hamileCevap();
    if (bedenAyari(s).bul) return C('Zaten boy ve kilondan tahmin ediyorum; şekil seçimlerini değiştirmek istersen akışı yeniden açabilirim.', { eylemler: [{ ...BUL, ad: 'Seçimleri değiştir' }], ciplar: ['Zara’da bedenim ne?', 'Tahmini kaldır'] });
    return C(X.sec('mezura', ['Mezuran yoksa sorun değil: boyun, kilon ve iki kısa soruyla bedenini tahmin ederim.', 'Mezurasız da olur. Boy ve kilondan, iki soruyla bedenini bulalım.', 'Boy ve kilon bende; iki soru daha sorup bedenini tahmin edeyim.']), { eylemler: [BUL], ciplar: ['Tek başıma nasıl ölçerim?'] });
  },
  olculerDegisti(s, a, X) {
    const l = (s.olcum || []).filter((o) => o.t <= anahtar());
    const BOL = ['gogus', 'bel', 'pantolonBel', 'kalca', 'karin'];
    const son = [...l].reverse().find((o) => BOL.some((m) => o[m] != null));
    if (!son) return C('Henüz mezurayla ölçü kaydın yok. İlk ölçünü alınca değişimi buradan takip ederim.', { eylemler: [OLC('gogus')], ciplar: ['Nasıl ölçerim?', 'Mezuram yok, bedenimi bul'] });
    const farklar = BOL.map((m) => {
      if (son[m] == null) return null;
      const once = [...l].reverse().find((o) => o.t < son.t && o[m] != null);
      return once ? `${OLCU_AD[m]} ${son[m] - once[m] > 0 ? '+' : son[m] - once[m] < 0 ? '−' : '±'}${ondalik(Math.abs(son[m] - once[m]))} cm` : null;
    }).filter(Boolean);
    const yas = Math.round((new Date(anahtar()) - new Date(son.t)) / 864e5);
    const tarih = tarihYaz(son.t, true);
    const metin = farklar.length ? `Son ölçün ${tarih}. Bir önceki ölçüne göre: ${farklar.slice(0, 3).join(', ')}.` : `Son ölçün ${tarih}; karşılaştıracak önceki ölçü yok. İkinci ölçüde farkı gösteririm.`;
    return C(`${metin}${yas > TAZE_GUN ? ` Ölçülerin ${yas} günlük; yenilemek önerimi doğrular.` : ''}`, { eylemler: yas > TAZE_GUN ? [OLC('gogus')] : [], ciplar: ['Bir beden küçüldüm mü?', 'Zara’da bedenim ne?'] });
  },
  takvim(s, a, X) {
    if (hamileMi(s)) return hamileCevap();
    const { marka, tur: t0 } = hedefSec(s, a.v, a.baglam);
    const tur = TAKVIM_TURLERI.includes(t0) ? t0 : 'ust';
    const blok = takvimBloklari(s, { tur, marka }).find((x) => x.tur === tur);
    const tk = blok?.tk;
    if (!tk) {
      const t1 = (marka && tabloBul(s, marka, tur)) || siraliTablolar(s, tur)[0];
      const r1 = t1 && oner(t1, s);
      if (!olcusuVar(s) || r1?.durum === 'olcuYok') { const m = r1?.eksik?.[0] || turBirincil(tur, cins(s))[0]; return C(`Bunu hesaplamak için mezurayla ${OLCU_AD[m]} ölçün lazım; ölçtükçe takvim belirir.`, { eylemler: [OLC(m)], baglam: { tur } }); }
      if (r1?.tahmini) return C('Şu an bedenin boy ve kilodan tahmin; takvim mezura ölçüleriyle çıkar.', { eylemler: [OLC(turBirincil(tur, cins(s))[0])], baglam: { tur } });
      return C(`${buyukBas(TUR_DIL[tur])} için bir alt beden hesaplayamadım; ya en küçük bedendesin ya da ölçü eksik.`, { baglam: { tur } });
    }
    const baglam = { marka: blok.marka, tur, beden: tk.simdiki };
    if (tk.durum === 'sinirda') return C(`${sinirdaMetni(tk)}. ${X.sec('sinir', ['Bir dene, oturabilir.', 'Mağazada ikisini de dene.'])}`, { baglam });
    const kopru = `${kopruMetni(tk)} (${blok.marka})`;
    if (tk.durum === 'tamam') {
      const { orta, aralik } = tarihYazisi(tk.gecisler[0]);
      return C(`${kopru}. ${X.sec('takvim', [`Bu gidişle ${orta} civarı ${kisaAd(tk.gecisler[0].beden)} olursun.`, `Tahminim ${orta}${aralik ? ` (${aralik})` : ''}.`, `Böyle devam edersen ${orta} gibi.`])}`, { eylemler: [{ tip: 'takvim', ad: 'Beden takvimi', tur, marka: blok.marka }], baglam, ciplar: ['Şimdi mi alayım, sonra mı?', 'Bir beden küçüldüm mü?'] });
    }
    const neden = GIZLI[tk.neden] ? tk.neden : 'veri';
    return C(`${kopru}. ${GIZLI[neden][0] ? `${GIZLI[neden][0]}.` : ''}`.trim(), { baglam, ciplar: ['Ölçülerim değişti mi?'] });
  },
  simdiMiAlayim(s, a, X) {
    if (hamileMi(s)) return C('Hamilelikte bedenin değişir; şimdi rahat ettiğin bedeni al, esnek kumaş seç.', { ciplar: ['Kumaş esnek', 'Zara’da bedenim ne?'] });
    const { marka, tur: t0 } = hedefSec(s, a.v, a.baglam);
    const tur = TAKVIM_TURLERI.includes(t0) ? t0 : 'ust';
    const blok = takvimBloklari(s, { tur, marka }).find((x) => x.tur === tur);
    const tk = blok?.tk;
    if (tk?.durum === 'tamam') {
      const g = tk.gecisler[0];
      const sev = tavsiyeSeviyesi(g.gun);
      const hafta = Math.max(1, Math.round(g.gun / 7));
      const sonraki = kisaAd(g.beden);
      const metin = sev === 'bekle' ? `Pahalı bir şey alacaksan biraz bekle: tahmine göre ~${hafta} hafta sonra ${sonraki} olursun. Şimdi lazımsa esnek kumaş seç.`
        : sev === 'esnek' ? `Alabilirsin ama esnek kumaş ya da kolay iade seç; ~${hafta} hafta sonra ${sonraki} olabilirsin.`
          : `Gönül rahatlığıyla al; ${sonraki} bedene geçiş ${tarihYazisi(g).orta} civarı, daha var.`;
      return C(metin, { eylemler: [{ tip: 'takvim', ad: 'Beden takvimi', tur, marka: blok.marka }], baglam: { marka: blok.marka, tur } });
    }
    return C(X.sec('simdi', ['Takvim şimdilik belirsiz. Şimdiki bedenini al; kolay iade edilen ve esnek kumaşları seç.', 'Ne zaman küçüleceğini henüz bilemiyorum; temel parçaları şimdiki bedeninle al, pahalıları biraz ertele.']), { ciplar: ['Ne zaman küçülürüm?'] });
  },
  kiloIleBeden(s, a, X) {
    if (hamileMi(s)) return hamileCevap();
    const kg = a.v.kg ?? a.baglam.kg;
    if (kg == null) return C('Kaç kiloyu düşünüyorsun? “100 kiloda bedenim ne olur?” gibi yaz.', { ciplar: ['100 kiloda bedenim ne olur?', '90 kiloda bedenim ne olur?'] });
    const p = s.profil || {};
    const tah = vucutTahmin({ cinsiyet: cins(s), boy: p.boy, kilo: kg, yas: p.yas }, bedenAyari(s).bul || {});
    if (tah.durum !== 'tamam') return C('Bunun için profilinde boy ve yaş gerekli.');
    const { marka, tur: t0 } = hedefSec(s, a.v, a.baglam);
    const tur = t0 || 'ust';
    const t = (marka && tabloBul(s, marka, tur)) || siraliTablolar(s, tur).find((x) => !x.standart);
    if (!t) return C(`${buyukBas(TUR_DIL[tur])} için tablom yok.`);
    const ay = bedenAyari(s);
    const r = bedenOner(t, { ...tah.olcu, boy: p.boy }, { kalip: ay.kalipTur[t.tur] || ay.kalip, kumas: ay.kumasTur[t.tur] || 'bilmiyorum' });
    const sonuc = r.durum === 'yok' ? 'tablodaki bedenlerin dışında kalır' : `${r.beden} civarı olur`;
    return C(`Boy ve kilo tahminine göre ${ondalik(kg)} kg’da ${bulunmaEki(t.marka)} ${TUR_DIL[t.tur]} bedenin ${sonuc}. ${tah.aralikDisi ? 'Bu kilo verinin dışında; tahmin zayıf.' : 'Vücut şekline göre bir beden oynayabilir.'}`, {
      baglam: { marka: t.marka, tur: t.tur, kg }, ciplar: ['Ne zaman küçülürüm?', `${ondalik(kg - 5)} kiloda?`],
    });
  },
  kuculdumMu(s, a, X) {
    if (hamileMi(s)) return C('Hamilelikte bedenin değişmesi doğal; şimdilik küçülme takibi yapmıyorum.', { ciplar: ['Zara’da bedenim ne?'] });
    const nsv = bedenNsv(s);
    if (nsv) return C(`${X.sec('kucul', ['Evet:', 'Küçüldün:', 'Evet, kayıtlarda var:'])} ${nsv.ad.replace(/ üst beden$/, '')} üstte ${ayrilmaEki(kisaAd(nsv.ilk))} ${yonelmeEki(kisaAd(nsv.son))} indin. ${KUTLAMA_METNI}`, { ciplar: ['Ne zaman bir beden daha küçülürüm?'] });
    const blok = takvimBloklari(s, { tur: 'ust', marka: a.baglam.marka }).find((x) => x.tur === 'ust');
    const kopru = blok?.tk && blok.tk.hedef?.kalan > 0 ? ` ${kopruMetni(blok.tk)} (${blok.marka}).` : '';
    return C(`${X.sec('kucul0', ['Henüz değil.', 'Daha değil; ama yoldasın.', 'Şimdilik aynı bedendesin.'])}${kopru} Ölçtükçe değişimi görürüz.`, { eylemler: kopru ? [] : [OLC('gogus')], ciplar: ['Ne zaman küçülürüm?', 'Ölçülerim değişti mi?'] });
  },
  kalipBilgi(s, a, X) {
    const k = a.v.kalip || (/(straight|duz kesim)/.test(a.v.n) ? 'normal' : /(tapered)/.test(a.v.n) ? 'tapered' : null);
    const metin = k === 'dar' ? 'Slim (dar kalıp) vücuda yakın keser; göğüs ve belde pay azdır. Göbek varsa normal kalıp daha rahat eder.'
      : k === 'rahat' ? 'Oversize ve relaxed bilerek bol dikilir. Kendi bedenini al; bir büyüğünü alırsan çok bol olur.'
        : k === 'normal' ? 'Regular (normal) kalıp standart paydır; ne yapışır ne sarkar. Tablolar çoğunlukla bu kalıba göredir.'
          : k === 'tapered' ? 'Tapered: uylukta rahat, paçaya doğru daralan kesim. Uyluğu kalın olana slim’den iyi gelir.'
            : 'Dar (slim) vücuda yakın, normal (regular) standart, rahat (oversize) bol keser. Tercihini söylersen önerimi ona göre kaydırırım.';
    return C(metin, { ciplar: ['Dar kalıp severim', 'Rahat kalıp severim', 'Normal kalıp'] });
  },
  kumasBilgi(s, a, X) {
    const n = a.v.n;
    const metin = /(likra|elastan|strec|lycra|esnek)/.test(n) ? `Elastanlı (likralı) kumaş esner; vücuda oturur. ${NOT.elastan}`
      : /keten/.test(n) ? 'Keten esnemez ve nefes alır; ilk yıkamada biraz çekebilir. Arada kaldıysan büyüğü al.'
        : /(yun|triko|orme)/.test(n) ? 'Örgü yün kazak biraz esner; sıcak yıkanırsa çeker. Yünlü kumaş pantolon esnemez.'
          : /pamuk/.test(n) ? 'Yüzde yüz pamuk esnemez ve ilk yıkamada biraz çekebilir. Arada kaldıysan büyüğü seç.'
            : /polyester/.test(n) ? 'Polyester çekmez ve az esner; bedenin ne ise onu al.'
              : 'Esneyen kumaşta (elastan, likra) küçük beden de olur; esnemeyende (keten, pamuk) büyüğü daha güvenli.';
    return C(metin, { ciplar: ['Kumaş esnek', 'Kumaş esnemiyor', 'Yıkayınca çeker mi?'] });
  },
  cekme(s, a, X) {
    return C(X.sec('cekme', ['Pamuklu ve keten giysiler ilk yıkamada biraz çekebilir. Etiketteki sıcaklığa uy, kurutma makinesine atma.', 'Çekme çoğunlukla ilk yıkamada olur; pamuk ve yünde daha belirgin. Arada kaldıysan büyüğü al.', 'Soğuk yıka, asarak kurut; böylece çekme en aza iner. Elastanlı ve polyester kumaşlar pek çekmez.']), { ciplar: ['Likralı kumaş ne demek?', 'İki beden arasında kaldım'] });
  },
  numara(s, a, X) {
    const no = a.v.numara;
    const harf = a.v.bedenler[0];
    const std = tablolarim(s).filter((t) => t.standart && !t.id.startsWith('en13402'));
    if (harf && !no) {
      const t = std.find((x) => x.tur === 'ust');
      const b = t && t.bedenler[bedenIndeksi(t, harf)];
      if (!b) return C(`${harf} için numara karşılığı bende yok.`);
      const nn = b.ad.match(/\((\d+)\)/)?.[1];
      return C(`Türkiye genel tabloda ${harf}${nn ? `, ${nn} numaraya denk` : ''}; göğüs ${aralikYaz(b.gogus)}. Markalar bir numara oynatabilir.`, { ciplar: ['EU 50 kaç beden?', 'Zara’da bedenim ne?'] });
    }
    if (no == null) return C('Hangi numarayı soruyorsun? “EU 50 kaç beden?” gibi yaz.', { ciplar: ['EU 50 kaç beden?', 'M kaç numara?', 'W32 L32 ne demek?'] });
    const sonuc = [];
    for (const t of std) {
      const b = t.bedenler.find((x) => x.ad === String(no) || x.ad.startsWith(`${no} `) || x.ad.endsWith(`(${no})`));
      if (!b) continue;
      const m = anaOlcu(t);
      const sut = tabloSutunu(t, m) || m;
      const ad = b.ad.includes('(') ? (b.ad.startsWith(String(no)) ? b.ad.match(/\((.*)\)/)[1] : kisaAd(b.ad)) : null;
      sonuc.push(`${TUR_DE[t.tur]} ${no}${ad ? ` = ${ad}` : ''} (${OLCU_AD[m]} ${aralikYaz(b[sut])})`);
    }
    if (!sonuc.length) return C(`${no} numarayı tablolarımda bulamadım. Ürünün tablosu varsa “Bu ürüne bak”la bakarım.`, { eylemler: [{ tip: 'urunBak', ad: 'Bu ürüne bak', tur: a.baglam.tur || 'ust' }] });
    return C(`Türkiye genel tabloda ${sonuc.slice(0, 2).join('; ')}.`, { ciplar: ['M kaç numara?', 'W32 L32 ne demek?'] });
  },
  wl(s, a, X) {
    const t = tablolarim(s).find((x) => x.standart && x.tur === 'jean');
    const parca = ['W bel genişliği, L paça (iç bacak) boyu; ikisi de inç.'];
    if (a.v.w != null && t) {
      const b = t.bedenler.find((x) => x.ad === `W${a.v.w}`);
      if (b) parca.push(`W${a.v.w}, pantolon beli ${aralikYaz(b.bel)} demek.`);
    }
    if (a.v.l != null) {
      const b = tablolarim(s).flatMap((x) => x.boylar || []).find((x) => x.ad === `L${a.v.l}`);
      if (b) parca.push(`L${a.v.l}, iç bacak ${aralikYaz(b.icBacak.map((x) => Math.round(x)))} demek.`);
    }
    return C(parca.join(' '), { ciplar: ['Jean bedenim ne?', 'İç bacak nasıl ölçülür?'], baglam: { tur: 'jean' } });
  },
  usUk(s, a, X) {
    return C('US ve UK beden tabloları bende yok. Harf bedenle (S, M, L) ya da EU numarasıyla sorarsan söylerim; ürünün tablosu varsa “Bu ürüne bak”la bakarım.', { eylemler: [{ tip: 'urunBak', ad: 'Bu ürüne bak', tur: a.baglam.tur || 'ust' }] });
  },
  urun(s, a, X) {
    const tur = a.v.tur || a.baglam.tur || 'ust';
    return C(X.sec('urun', ['Ürünün beden tablosundan iki ölçüyü yaz, hangi bedenin olduğunu söyleyeyim.', 'İnternetten alırken ürünün kendi tablosuna bakalım; iki sayı yeter.', 'Sitedeki ölçü tablosunu bana ver, senin ölçünle karşılaştırayım.']), { eylemler: [{ tip: 'urunBak', ad: 'Bu ürüne bak', tur }], ciplar: ['Şimdi mi alayım, sonra mı?', 'Hangi markalarda bedenim var?'] });
  },
  hediye(s, a, X) {
    return C(X.sec('hediye', ['Başkası için alıyorsan benim ölçülerim işe yaramaz. Onun ölçüsünü biliyorsan yaz: “göğsü 100 cm, Zara’da ne?”', 'Hediye için onun ölçüsü lazım. Bilmiyorsan iyi oturan bir kıyafetinin etiketine bak, hediye fişi iste.', 'Onun göğüs ya da bel ölçüsünü yazarsan bakarım; bilmiyorsan bir büyüğünü al, değişim fişi iste.']), { ciplar: ['Göğsü 100 cm, Zara’da ne?', 'Beli 90 cm, pantolon kaç?'] });
  },
  cocuk(s, a, X) {
    return C('Çocuk beden tabloları bende yok. Çocuklarda beden yaşa ve boya göre seçilir; markanın kendi tablosuna bak.', { eylemler: [{ tip: 'urunBak', ad: 'Bu ürüne bak', tur: 'ust' }] });
  },
  takim(s, a, X) {
    const t = siraliTablolar(s, 'takim')[0];
    const ipucu = 'Ceketi göğsünden, pantolonu belinden seç; kol ve paçayı terzi ayarlar.';
    if (!t) return C(`Takım tablom yok. ${ipucu}`);
    const c = bedenCevabi(s, t, X);
    return { ...c, metin: `${c.metin} ${ipucu}`, ciplar: ['Gömlek bedenim?', 'Kumaş pantolon bedenim?'] };
  },
  spor(s, a, X) {
    const tur = a.v.tur === 'pantolon' ? 'pantolon' : 'ust';
    const l = ['Nike', 'Adidas'].map((m) => tabloBul(s, m, tur)).filter(Boolean);
    if (!l.length) return C('Spor markası tablom yok.');
    const sonuc = l.map((t) => [t, oner(t, s)]);
    if (sonuc.every(([, r]) => r.durum === 'olcuYok')) return bedenCevabi(s, l[0], X);
    return C(`${X.sec('spor', ['Sporda biraz rahat kalıp iyi olur; esnek kumaşta kendi bedenini al.', 'Spor giyimde Nike ve Adidas tablolarım var:', 'Hareket rahat olsun; esnek kumaşta kendi bedenin yeter.'])}`, {
      kartlar: sonuc.filter(([, r]) => r.durum !== 'olcuYok').map(([t, r]) => kartYap(t, r)), baglam: { marka: l[0].marka, tur }, ciplar: [tur === 'ust' ? 'Peki eşofman altı?' : 'Peki üstte?', 'Kumaş esnek'],
    });
  },
  mayo(s, a, X) {
    return C('Mayo tablosu bende yok. Şort mayoda pantolon belin, bikini ve mayoda göğüs ile kalça ölçün işe yarar; markanın kendi tablosuna bu ölçülerle bak.', { eylemler: [{ tip: 'urunBak', ad: 'Bu ürüne bak', tur: 'pantolon' }] });
  },
  icCamasir(s, a, X) {
    return C(/(sutyen|bustiyer|korse)/.test(a.v.n) ? 'Sütyen tablosu bende yok. Sütyen için göğüs altı ve göğüs ölçüsü gerekir; mağazada ölçtürmek en doğrusu.' : 'İç çamaşırı tablosu bende yok. Çoğu markada pantolon bedenine yakın gelir ama markanın kendi tablosuna bak.', { ciplar: ['Pantolon bedenim?'] });
  },
  ayakkabi(s, a, X) {
    return C('Ayakkabı numarası bende yok. Ayağını topuktan en uzun parmağa cm olarak ölç ve markanın tablosuna bak; akşamüstü ölç, ayak gün içinde biraz şişer.');
  },
  hamile(s, a, X) {
    return hamileCevap();
  },
  tabloEkle(s, a, X) {
    const tur = a.v.tur || a.baglam.tur || 'ust';
    const marka = a.v.markalar[0] || '';
    return C('Markanın beden rehberindeki vücut ölçülerini kendi tablon olarak ekleyebilirsin; önerilerim ona göre olur.', { eylemler: [{ tip: 'tabloEkle', ad: 'Kendi tablonu ekle', tur, marka }] });
  },
  favori(s, a, X) {
    const m = a.v.markalar.find((x) => markalar(s).includes(x));
    if (!m) return C(`Favori markaların: ${favoriler(s).join(', ') || 'yok'}. Eklemek için “Mango’yu favorilere ekle” yaz.`, { ciplar: markalar(s).filter((x) => !favoriler(s).includes(x)).slice(0, 3).map((x) => `${x} favorilere ekle`) });
    const var_ = favoriler(s).includes(m);
    if (a.v.cikar) return var_ ? C(`${m} favorilerden çıktı.`, { kayit: { tip: 'favori', marka: m, ekle: false } }) : C(`${m} zaten favorilerinde değil.`);
    return var_ ? C(`${m} zaten favorilerinde.`) : C(`${m} favorilere eklendi; Bedenim kartında ve önerilerde öne çıkar.`, { kayit: { tip: 'favori', marka: m, ekle: true }, baglam: { marka: m } });
  },
  tahminKaldir(s, a, X) {
    if (!bedenAyari(s).bul) return C('Bedenimi bul cevabın zaten yok. Ölçmediğin yerleri boy ve kilondan tahmin ediyorum; mezurayla ölçünce ölçün geçer.');
    return C('Bedenimi bul cevaplarını (giydiğin beden ve vücut şeklin) silerim; ölçmediğin yerleri yine boy ve kilondan tahmin ederim.', { eylemler: [{ tip: 'tahminKaldir', ad: 'Tahmini kaldır' }] });
  },
  temizle(s, a, X) {
    return C('Sohbeti silersem bu konuşma ve hatırladıklarım gider; ölçülerin kalır.', { eylemler: [{ tip: 'temizle', ad: 'Sohbeti temizle' }] });
  },
  belirsiz(s, a, X) {
    const ad = a.adaylar.filter(([n]) => ORNEK[n]).slice(0, 2).map(([n]) => ORNEK[n]);
    return C(X.sec('belirsiz', ['Bunu mu demek istedin?', 'Tam emin olamadım; şunu mu soruyorsun?', 'Şunlardan biri mi?']), { ciplar: [...ad, ...kisiselCipler(s, a.baglam)].filter((x, i, l) => l.indexOf(x) === i).slice(0, 4) });
  },
  anlasilmadi(s, a, X) {
    return C(X.sec('anlasilmadi', ['Bunu tam anlayamadım. Şunlardan birini sorabilirsin:', 'Kusura bakma, anlayamadım. Mesela şunları sorabilirsin:', 'Bunu bilmiyorum; ama şunlarda yardımcı olurum:']), { ciplar: kisiselCipler(s, a.baglam).slice(0, 4) });
  },
};
// Açıklama markayla başlıyorsa ("Zara'da karnına uyan beden yok") cümlede marka iki kez geçmesin
function aciklamaSade(r, t) {
  for (const on of [`${bulunmaEki(t.marka)} `, 'Bu tabloda ']) if (r.aciklama.startsWith(on)) return r.aciklama.slice(on.length);
  return r.aciklama;
}
const ALT = (tur) => ['pantolon', 'jean'].includes(tur);
export const NIYETLER = Object.keys(CEVAP);
// Hamilelikte tahmin ve kilo dili olan niyetler tek cevaba döner (bedenBulEkran ile aynı kural)
const HAMILE_YONLU = new Set(['takvim', 'kiloIleBeden', 'mezuraYok', 'hamile']);

// ---------- 7. Dış arayüz ----------
// Açılış (karşılama) cevabı
// ---------- Karşılama (boş durum; BEDEN_SOHBET.md §1a) ----------
// Saatine göre selam (ilk açılışta "Hoş geldin"), tek alt satır ve kişinin verisine göre 4 öneri kartı (2×2).
// Kart sorusu dokunulunca aynen sorulur; cevabı motor verir.
export function selamMetni(simdi = new Date(), ilk = false) {
  if (ilk) return 'Hoş geldin';
  const h = simdi.getHours();
  return h >= 5 && h < 11 ? 'Günaydın' : h >= 11 && h < 17 ? 'İyi günler' : h >= 17 && h < 22 ? 'İyi akşamlar' : 'İyi geceler';
}
export const dusunuyorMetni = (ad = ASISTAN_ADI) => `${ad} düşünüyor…`;
export function karsilamaVerisi(s, { simdi = new Date(), ilk = false, ad = ASISTAN_ADI } = {}) {
  const hamile = hamileMi(s);
  const { olcu } = olculerTahminli(s);
  const l = [];
  if (!hamile && bulGirisiGerekli(s, 'ust')) l.push({ baslik: 'Bedenimi bul', alt: 'Mezura yoksa boy ve kilodan', soru: 'Mezuram yok, bedenimi bul' });
  if (olcu.gogus != null) {
    const favs = favoriler(s);
    const sonuc = favs.map((m) => tabloBul(s, m, 'ust')).filter(Boolean).map((t) => [t, oner(t, s)]);
    const [t] = sonuc.find(([, r]) => r.beden) || sonuc[0] || [];
    if (t) l.push({ baslik: `${bulunmaEki(t.marka)} bedenim`, alt: 'Üst giyimde hangi beden?', soru: `${bulunmaEki(t.marka)} bedenim ne?` });
    if (sonuc.some(([, r]) => r.arada && !r.arada.yok)) l.push({ baslik: 'Hangisi rahat?', alt: 'İki beden arasındasın', soru: 'Hangisi rahat?' });
    if (!hamile && sonuc.some(([x, r]) => r.beden && olcuFarki(x, s, r))) l.push({ baslik: 'Neden standart büyük?', alt: 'Boy-kilo tahmini ile ölçün farklı', soru: 'Neden standart büyük?' });
  }
  const yedek = [
    olcu.gogus == null ? { baslik: 'Nasıl ölçerim?', alt: 'Mezurayla doğru ölçü', soru: 'Göğsümü nasıl ölçerim?' } : null,
    !hamile && olcu.gogus != null ? { baslik: 'Ne zaman küçülürüm?', alt: 'Bir beden küçülme tahmini', soru: 'Ne zaman küçülürüm?' } : null,
    { baslik: 'İnternetten alacağım', alt: 'Doğru bedeni seçmek için', soru: 'İnternetten alacağım' },
    { baslik: 'Hangi markalar?', alt: 'Bedenimin olduğu markalar', soru: 'Hangi markalarda bedenim var?' },
    { baslik: 'Yapay zekâ mısın?', alt: 'Verilerin nerede kalıyor', soru: 'Yapay zekâ mısın?' },
  ].filter(Boolean);
  for (const y of yedek) if (l.length < 4 && !l.some((x) => x.soru === y.soru)) l.push(y);
  return { selam: selamMetni(simdi, ilk), alt: `Ben ${ad}. Bedenini ölçülerinden ve profilinden buluyorum; hiçbir bilgi telefonundan çıkmaz.`, oneriler: l.slice(0, 4) };
}

export function acilis(s, baglam = {}, { simdi = new Date() } = {}) {
  return cevapUret(s, { niyet: 'karsilama', v: varliklar('', []), adaylar: [] }, baglam, simdi);
}
// Bir kullanıcı mesajına cevap (saf: s ve baglam değişmez). simdi: saat (kalıp seçimi)
export function cevapla(metin, s, baglam = {}, { simdi = new Date() } = {}) {
  const tum = [...new Set(tumTablolar(s).map((t) => t.marka))];
  const a = anla(metin, baglam, tum);
  if (a.niyet === 'hamile' || (hamileMi(s) && HAMILE_YONLU.has(a.niyet))) a.niyet = HAMILE_YONLU.has(a.niyet) ? a.niyet : 'hamile';
  return cevapUret(s, a, baglam, simdi);
}
// Sayı ile birim ve aralık satır sonunda bölünmesin (koordinatör, 360 px): "128,3 cm" bölünmez boşlukla (U+00A0),
// "119,4–128,3" tire çevresinde kelime birleştiriciyle (U+2060) yazılır. Bütün cevap metni ve kart nedeni buradan geçer.
export const birimBag = (m) => String(m ?? '').replace(/(\d) (cm|kg)(?![\p{L}])/gu, '$1 $2').replace(/(\d)–(\d)/g, '$1⁠–⁠$2');
function cevapUret(s, a, baglam, simdi) {
  const saat = simdi.getHours();
  const X = { ...secici(baglam, saat), saat };
  const sonuc = (CEVAP[a.niyet] || CEVAP.anlasilmadi)(s, { ...a, baglam }, X);
  const yeni = {
    marka: baglam.marka ?? null, tur: baglam.tur ?? null, beden: baglam.beden ?? null, kg: baglam.kg ?? null,
    ...(sonuc.baglam || {}),
    niyet: ['belirsiz', 'anlasilmadi', 'selam', 'tesekkur'].includes(a.niyet) ? baglam.niyet ?? null : a.niyet,
    bekleyen: sonuc.bekleyen || null, son: X.son, sayac: (baglam.sayac || 0) + 1,
  };
  const ciplar = (sonuc.ciplar?.length ? sonuc.ciplar : kisiselCipler(s, yeni)).slice(0, 5);
  return { niyet: a.niyet, puan: a.puan, metin: birimBag(sonuc.metin), kartlar: (sonuc.kartlar || []).map((k) => ({ ...k, neden: birimBag(k.neden) })), ciplar, eylemler: (sonuc.eylemler || []).slice(0, 2), kayit: sonuc.kayit || null, baglam: yeni };
}

// Kayıt (arayüz store.guncelle içinde çağırır): s.beden'e geri bildirim, kalıp/kumaş ya da favori yazar
export function kayitUygula(s, kayit) {
  if (!kayit) return;
  const a = { favoriler: [], kalip: 'normal', kalipTur: {}, kumasTur: {}, geribildirim: [], ...(s.beden || {}) };
  if (kayit.tip === 'geribildirim') a.geribildirim = [...a.geribildirim, kayit.kayit].slice(-60);
  if (kayit.tip === 'kalip') a.kalipTur = { ...a.kalipTur, [kayit.tur]: kayit.deger };
  if (kayit.tip === 'kumas') a.kumasTur = { ...a.kumasTur, [kayit.tur]: kayit.deger };
  if (kayit.tip === 'favori') {
    const l = a.favoriler.length ? a.favoriler : favoriler(s);
    a.favoriler = kayit.ekle ? [...new Set([...l, kayit.marka])] : l.filter((x) => x !== kayit.marka);
  }
  s.beden = a;
}

// ---------- 8. Geçmiş (s.beden.sohbet; en çok SOHBET_SINIR mesaj) ----------
export const sohbetGetir = (s) => ({ mesajlar: [], baglam: {}, ...(s.beden?.sohbet || {}) });
export function mesajEkle(sohbet, mesaj) {
  return { ...sohbet, mesajlar: [...(sohbet.mesajlar || []), mesaj].slice(-SOHBET_SINIR) };
}
// Saklanacak asistan mesajı (küçük JSON: yalnız gösterim için gerekenler)
export const asistanMesaji = (c) => ({ k: 'a', m: c.metin, ...(c.kartlar.length ? { kartlar: c.kartlar } : {}), ...(c.eylemler.length ? { eylemler: c.eylemler } : {}), niyet: c.niyet });
export const kullaniciMesaji = (metin) => ({ k: 's', m: String(metin).slice(0, 400) });
