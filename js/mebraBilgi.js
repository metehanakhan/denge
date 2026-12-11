// Mebran bilgi bankası (1.18, dal 118/bilgi; docs/tasarim/MEBRA.md §5 madde 17): internetsiz, kural tabanlı genel bilgi.
// Hedef kullanıcı hiç diyet yapmamış yeni başlayan: koç gibi sade, yargısız; her konu 2–4 cümle, kaynaklı.
// Kurallar:
//  - Sayı uydurulmaz. Besin sayıları foods.js'ten HESAPLANIR (h.b); kılavuz sayıları KILAVUZ'dan (her biri kaynaklı);
//    kişisel sayılar calc.js'ten (plan, bmr…). Düz metin cevaplarda rakam yoktur (tests/mebra-bilgi.test.mjs denetler).
//  - Güvenlik sınırları gevşetilmez (taban E 1500 / K 1200, açık ≤ 1000 kcal ve ≤ TDEE %30); çok düşük kalori, oruç,
//    detoks önerilmez. Tıbbi konularda (tibbi: true) teşhis ve tedavi yok; nazikçe doktora yönlendirilir.
//  - Kayıt modunda (hamilelik / emzirme) kilo verme dili yok: konunun ky metni (0: genel nötr cümle) kullanılır.
//  - Mevcut kavram niyetlerinin (kalori, açık, TDEE, BMR, taban, makro, sodyum, su tutma, durgunluk) önüne geçilmez;
//    bağlantı js/mebra.js'teki "118/bilgi" kancalarında (bilgiKarari).
// Konu: { id, alan, k: [kalıp | [kalıp, puan]], c: metin | [metin…] | (h) => metin | [metin…], ky?, cip: [soru…],
//         e?: eylem anahtarı (mebra.js E), kaynak, tibbi?, satir?: (h) => [[ad, değer]…] }
// Kalıp: sadeleştirilmiş (küçük harf, aksansız) kelimeler; hepsi soruda (sıra serbest, ek payıyla) geçerse eşleşir.
import { FOODS } from './foods.js';
import { sadelestir, kokEslesir } from './bedenSohbet.js';
import { plan, bmr, bki, bkiSinif, bkiKilo, belBoy, belKalca, vucutYagi, yagDurumu, referansKilo, suHedefi, kayitModu, AKTIVITE, SU_AYAR, KCAL_KG,
  bmrHarrisBenedict, bmrKatchMcArdle, bmrCunningham, trend, sonOlcumler } from './calc.js';
import { sayi, ondalik } from './ui.js';

// ---------- 1. Kılavuz sayıları (her biri kaynaklı; metinlerde yalnız buradan) ----------
export const KILAVUZ = {
  serbestSeker: { deger: 10, ideal: 5, birim: '% enerji', kaynak: 'DSÖ (WHO) 2015, Guideline: Sugars intake for adults and children' },
  tuz: { deger: 5, birim: 'g/gün', kaynak: 'DSÖ (WHO) 2012, Guideline: Sodium intake for adults and children; Türkiye Beslenme Rehberi (TÜBER) 2022' },
  lif: { deger: 25, birim: 'g/gün', kaynak: 'EFSA 2010, Scientific Opinion on Dietary Reference Values for carbohydrates and dietary fibre' },
  suKadin: { deger: 2, birim: 'L/gün', kaynak: 'EFSA 2010, Scientific Opinion on Dietary Reference Values for water (yiyeceklerden gelen su dahil)' },
  suErkek: { deger: 2.5, birim: 'L/gün', kaynak: 'EFSA 2010, Scientific Opinion on Dietary Reference Values for water (yiyeceklerden gelen su dahil)' },
  hareketAlt: { deger: 150, birim: 'dk/hafta', kaynak: 'DSÖ (WHO) 2020, Guidelines on physical activity and sedentary behaviour' },
  hareketUst: { deger: 300, birim: 'dk/hafta', kaynak: 'DSÖ (WHO) 2020, Guidelines on physical activity and sedentary behaviour' },
  kuvvetGun: { deger: 2, birim: 'gün/hafta', kaynak: 'DSÖ (WHO) 2020, Guidelines on physical activity and sedentary behaviour; ACSM' },
  kafein: { deger: 400, birim: 'mg/gün', kaynak: 'EFSA 2015, Scientific Opinion on the safety of caffeine' },
  kafeinTek: { deger: 200, birim: 'mg', kaynak: 'EFSA 2015, Scientific Opinion on the safety of caffeine' },
  kafeinGebe: { deger: 200, birim: 'mg/gün', kaynak: 'EFSA 2015, Scientific Opinion on the safety of caffeine' },
  sebzeMeyve: { deger: 400, birim: 'g/gün', kaynak: 'DSÖ (WHO), Healthy diet fact sheet (2020)' },
  doymusYag: { deger: 10, birim: '% enerji', kaynak: 'DSÖ (WHO) 2023, Saturated fatty acid and trans-fatty acid intake guideline' },
  transYag: { deger: 1, birim: '% enerji', kaynak: 'DSÖ (WHO) 2023, Saturated fatty acid and trans-fatty acid intake guideline' },
  uyku: { deger: 7, birim: 'saat', kaynak: 'AASM ve SRS 2015, Watson NF ve ark., Sleep 2015;38:843 (yetişkinler)' },
  proteinRda: { deger: 0.83, birim: 'g/kg', kaynak: 'EFSA 2012, Scientific Opinion on Dietary Reference Values for protein' },
  enerjiProtein: { deger: 4, birim: 'kcal/g', kaynak: 'FAO 2003, Food energy: methods of analysis and conversion factors' },
  enerjiKarb: { deger: 4, birim: 'kcal/g', kaynak: 'FAO 2003, Food energy: methods of analysis and conversion factors' },
  enerjiYag: { deger: 9, birim: 'kcal/g', kaynak: 'FAO 2003, Food energy: methods of analysis and conversion factors' },
  enerjiAlkol: { deger: 7, birim: 'kcal/g', kaynak: 'FAO 2003, Food energy: methods of analysis and conversion factors' },
  kayipYuzde: { deger: 5, ust: 10, birim: '% kilo', kaynak: 'NIH NHLBI 1998, Clinical Guidelines on the Identification, Evaluation, and Treatment of Overweight and Obesity in Adults' },
  kayipHafta: { deger: 0.5, ust: 1, birim: 'kg/hafta', kaynak: 'NIH NHLBI 1998, Clinical Guidelines …; CDC, Losing Weight' },
  balik: { deger: 2, birim: 'kez/hafta', kaynak: 'AHA (American Heart Association), Fish and Omega-3 Fatty Acids' },
  kirmiziEt: { deger: 350, ust: 500, birim: 'g/hafta (pişmiş)', kaynak: 'WCRF/AICR 2018, Diet, Nutrition, Physical Activity and Cancer: a Global Perspective' },
  adimDuzlesme: { deger: 8000, ust: 10000, ileri: 6000, ileriUst: 8000, birim: 'adım/gün', kaynak: 'Paluch AE ve ark., Lancet Public Health 2022;7:e219' },
  oturma: { deger: 30, birim: 'dk', kaynak: 'DSÖ (WHO) 2020 (oturma süresini azaltmak); Mayo Clinic, Sitting risks' },
  tokluk: { deger: 20, birim: 'dk', kaynak: 'Harvard Health Publishing, Why eating slowly may help you feel full faster' },
  tuzCarpan: { deger: 2.5, birim: 'tuz = sodyum × 2,5', kaynak: 'AB 1169/2011 Gıda bilgilendirme tüzüğü; Türk Gıda Kodeksi Gıda Etiketleme ve Tüketicileri Bilgilendirme Yönetmeliği (2017)' },
};
// Kaynak adlarında beklenen kurumlar (test: her konunun kaynağında en az biri)
export const KURUMLAR = ['DSÖ', 'WHO', 'EFSA', 'TÜBER', 'Türkiye Beslenme Rehberi', 'NIH', 'ODS', 'Harvard', 'Mayo Clinic', 'ACSM', 'CDC', 'NHS', 'ADA', 'AHA', 'KDIGO', 'IARC',
  'WCRF', 'FAO', 'USDA', 'TürKomp', 'ACOG', 'AASM', 'ISSN', 'Sağlık Bakanlığı', 'NIDDK', 'NHLBI', 'ESC', 'ESH', 'NASEM', 'IOM', 'Lancet', 'NEJM', 'Kiloa', 'Cochrane', 'BDA', 'FDA',
  'Am J Clin Nutr', 'JAMA', 'BMJ', 'Sleep', 'Obes', 'Int J', 'Mifflin', 'Hodgdon', 'Ashwell', 'Hall', 'Forbes', 'Roza', 'Cunningham', 'Woolcott', 'Deurenberg', 'Morton', 'Paluch', 'UNICEF', 'NCCIH', 'ATA', 'TEMD', 'KDOQI', 'NKF', 'Diyanet', 'Nutr Rev', 'Türk Gıda Kodeksi', 'Circulation', 'MyPlate', 'Appetite', 'Diabetes Care', 'Sports Med', 'J Int Soc Sports Nutr', 'Med Sci Sports Exerc'];

// ---------- 2. Yardımcılar (cevap işlevleri h ile çağrılır) ----------
const FOOD = new Map(FOODS.map((f) => [f.id, f]));
const bir = (x) => ondalik(Math.round(x * 10) / 10);
const buyuk = (x) => String(x).replace(/^./, (c) => c.toLocaleUpperCase('tr'));
const iki = (x) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: 2 });
// Besin, porsiyonuyla: por sayı (sıra) ya da RegExp (porsiyon adı); g verilirse o gram
export function besinPorsiyon(id, por = 0, g = null) {
  const f = FOOD.get(id);
  if (!f) throw new Error(`foods.js'te yok: ${id}`);
  const pr = g != null ? [`${g} g`, g] : (por instanceof RegExp ? f.por.find(([a]) => por.test(a)) : f.por?.[por]) || ['100 g', 100];
  const gr = pr[1];
  const o = gr / 100;
  return { id, ad: f.ad, kisa: f.ad.replace(/\s*\(.*?\)\s*/g, ' ').trim(), kat: f.kat, por: pr[0], g: gr, k: Math.round(f.k * o), p: f.p * o, c: f.c * o, f: f.f * o, l: (f.l || 0) * o, s: Math.round((f.s || 0) * o), sivi: siviMi(f) };
}
export const kcalYaz = (x) => `${sayi(x)} kcal`;
const KAYIT_GENEL = 'Hamilelikte ve emzirirken kilo vermeye çalışılmaz; bu dönemde beslenmeni doktorunla birlikte planlamak en doğrusu. Kiloa şimdilik yalnız kayıt tutar.';

function yardimci(s) {
  const p = s?.profil || {};
  const kayit = kayitModu(p);
  let pl = null;
  return {
    p, kayit, kadin: p.cinsiyet === 'k', KL: KILAVUZ, sayi, bir, iki, kcal: kcalYaz,
    get pl() { return pl || (pl = plan(p)); },
    b: besinPorsiyon,
    // Bir besinin porsiyon kalorisi: "1 bardak ayran yaklaşık 90 kcal"
    pk: (id, por = 0) => { const x = besinPorsiyon(id, por); return `${x.por.toLocaleLowerCase('tr')} ${x.kisa.toLocaleLowerCase('tr')} yaklaşık ${kcalYaz(x.k)}`; },
    k100: (id) => kcalYaz(FOOD.get(id).k),
  };
}

// ---------- 3. Eşleme ----------
// Dolgu kelimeleri (soru ekleri, bağlaçlar): kalıpta geçebilir ama az puan verir
const DOLGU = new Set(['ne', 'mi', 'mu', 'neden', 'niye', 'nasil', 'kac', 'var', 'bir', 'daha', 'cok', 'icin', 'ile', 've', 'ya', 'yoksa', 'olur', 'ise', 'gerek', 'gerekir', 'gerekli',
  'lazim', 'nedir', 'demek', 'midir', 'mudur', 'kadar', 'hangi', 'hangisi', 'en', 'az', 'iyi', 'kotu', 'bu', 'su', 'o', 'de', 'da', 'ki', 'gibi', 'olarak', 'zararli', 'faydali', 'yararli',
  'saglikli', 'dogru', 'yanlis', 'onemli', 'oluyor', 'eder', 'yapar', 'olmali', 'miyim', 'muyum', 'misin', 'mudur', 'zarari', 'faydasi', 'yarari']);
const kelimeEs = (x, w) => (w.length <= 2 ? x === w : w.length === 3 ? x === w || (x.startsWith(w) && x.length - w.length <= 4) : kokEslesir(x, w));
// Kalıp derlemesi: [{ w: [kelime…], puan, icerik }]
function derle(k) {
  const [ifade, puan] = Array.isArray(k) ? k : [k, null];
  const w = sadelestir(ifade).split(' ').filter(Boolean);
  const icerik = w.filter((x) => !DOLGU.has(x)).length;
  // Tek içerik kelimeli kalıp: uzun ve ayırt edici kelime (≥ 7 harf: "aspartam", "probiyotik") 7 puan, kısa kelime 4
  const tek = icerik === 1 && w.filter((x) => !DOLGU.has(x))[0].length >= 7 ? 7 : 4;
  return { ifade, w, icerik, puan: puan ?? (icerik === 1 ? tek : icerik * 4) + (w.length - icerik) };
}
// Soru tokenlarında kalıbın her kelimesi ayrı bir tokenla eşleşir mi (sıra serbest)
function kalipVar(t, kp) {
  const kul = new Set();
  for (const w of kp.w) {
    const i = t.findIndex((x, j) => !kul.has(j) && kelimeEs(x, w));
    if (i < 0) return null;
    kul.add(i);
  }
  return kul;
}

let KONULAR = [];
let DIZIN = [];
export function konulariKur(l) {
  KONULAR = l;
  DIZIN = l.map((x) => ({ x, kl: x.k.map(derle) }));
}
export const konular = () => KONULAR;
export const konu = (id) => KONULAR.find((x) => x.id === id) || null;

// En iyi konu: { konu, puan, guclu, kapsam } ya da null. n: sadeleştirilmiş soru
export function bilgiBul(n) {
  const t = String(n || '').split(' ').filter(Boolean);
  if (!t.length) return null;
  const icerikTok = t.filter((x) => !DOLGU.has(x)).length || 1;
  let en = null;
  for (const { x, kl } of DIZIN) {
    let iyi = null, adet = 0;
    for (const kp of kl) {
      const kul = kalipVar(t, kp);
      if (!kul) continue;
      adet++;
      const kapsam = [...kul].filter((j) => !DOLGU.has(t[j])).length / icerikTok;
      if (!iyi || kp.puan > iyi.puan || (kp.puan === iyi.puan && kapsam > iyi.kapsam)) iyi = { puan: kp.puan, kapsam, kp };
    }
    if (!iyi) continue;
    const puan = iyi.puan + (adet >= 2 ? 1 : 0) + iyi.kapsam;
    if (!en || puan > en.puan) en = { konu: x, puan, guclu: iyi.kp.icerik >= 2 || iyi.kp.puan >= 7, kapsam: iyi.kapsam };
  }
  return en;
}

// Bağlam: sadeleştirilmiş soruya karar. p: Mebran'ın niyet puanları; korunan: önüne geçilmeyen niyetler.
// Döner { id, puan } ya da null. erken: güçlü eşleşme (mevcut niyetlerden önce); gec: başka niyet yokken yedek.
export const KORUNAN = new Set(['kavramKalori', 'kaloriAcigi', 'tdee', 'bmr', 'taban', 'makro', 'ogrenmeHaftasi', 'sodyum', 'suTutma', 'durgunluk', 'kriz', 'yemeSinyali']);
export const KORUMA_FARKI = 4;
const HESAP_SORU = /(formul|hesapl|denklem|yontem|katsayi|carpan|nasil bulun|nasil belirlen)/;
export function bilgiKarari(n, p = {}, { gec = false, esik = 3 } = {}) {
  const b = bilgiBul(n);
  if (!b) return null;
  const korunan = Math.max(0, ...Object.entries(p).filter(([k]) => KORUNAN.has(k)).map(([, v]) => v));
  const diger = Math.max(0, ...Object.entries(p).filter(([k]) => !KORUNAN.has(k)).map(([, v]) => v));
  if (p.kriz >= esik || p.yemeSinyali >= esik) return null;
  if (gec) return b.puan >= 4 && korunan < esik && diger < esik ? { id: b.konu.id, puan: b.puan } : null;
  if (!b.guclu) return null;
  // Formül sorusu ("BMR nasıl hesaplanıyor", "formülü göster"): kavramın kendi cevabı formülü anlatmaz; formül konusu öne geçer
  if (b.konu.alan === 'formul' && HESAP_SORU.test(n)) return { id: b.konu.id, puan: b.puan };
  if (korunan >= esik && b.puan < korunan + KORUMA_FARKI) return null;
  if (b.puan < diger) return null;
  return { id: b.konu.id, puan: b.puan };
}

// ---------- 4. Cevap ----------
const secim = (l, i) => (Array.isArray(l) ? l[Math.abs(i) % l.length] : l);
// Konunun metni (kayıt modu ve kalıp sırası dahil). i: kalıp seçimi (X.sec yerine sayaç). Döner { metin, kaynak, … }
export function bilgiCevabi(id, s, { i = 0, sec = null } = {}) {
  const x = konu(id);
  if (!x) return null;
  const h = yardimci(s);
  let m;
  if (h.kayit && x.ky !== undefined) m = x.ky === 0 ? KAYIT_GENEL : typeof x.ky === 'function' ? x.ky(h) : x.ky;
  else m = typeof x.c === 'function' ? x.c(h) : x.c;
  const metin = Array.isArray(m) && sec ? sec(m) : secim(m, i);
  const satirlar = typeof x.satir === 'function' && !(h.kayit && x.ky !== undefined) ? x.satir(h) : null;
  return { id: x.id, alan: x.alan, alanAd: ALANLAR[x.alan] || 'Bilgi', metin, kaynak: x.kaynak, cip: x.cip || [], e: x.e || null, tibbi: !!x.tibbi, satirlar, kalipSayisi: Array.isArray(m) ? m.length : 1 };
}
export const ALANLAR = {
  beslenme: 'Beslenme temelleri', mutfak: 'Türk mutfağı', mit: 'Mit mi, gerçek mi?', icecek: 'İçecekler', uyku: 'Uyku ve stres', su: 'Su', hareket: 'Hareket ve adım',
  kuvvet: 'Kuvvet antrenmanı', olcu: 'Ölçü ve tartı', etiket: 'Etiket okuma', alisveris: 'Alışveriş', disarida: 'Dışarıda yemek', motivasyon: 'Motivasyon',
  plato: 'Plato', kas: 'Kas koruma', yas: 'Yaş ve cinsiyet', ozel: 'Özel durumlar', formul: 'Hesaplar ve formüller',
};
// Aynı alandan sıradaki konu ("başka", "bir tane daha"): listede bir sonraki, sonda başa döner
export function sonrakiKonu(id) {
  const x = konu(id);
  if (!x) return null;
  const l = KONULAR.filter((y) => y.alan === x.alan);
  return l.length > 1 ? l[(l.indexOf(x) + 1) % l.length] : null;
}

// ---------- 5. Karşılaştırma ("muz mu elma mı", "bulgur mu pirinç mi daha sağlıklı", "ayran mı kola mı") ----------
// İki besin foods.js'ten; 100 g (içecekte 100 ml) ve ilk porsiyon başına kcal, protein, lif, sodyum yan yana.
// Genel adlar pişmiş / hazır hâline gider (çiğ pirinç ile pişmiş bulgur karşılaştırılmaz).
const TAKMA = {
  pirinc: 'pirinc-pilavi', pilav: 'pirinc-pilavi', 'pirinc pilavi': 'pirinc-pilavi', bulgur: 'bulgur-pilavi', 'bulgur pilavi': 'bulgur-pilavi', makarna: 'makarna-sade',
  ekmek: 'beyaz-ekmek', 'beyaz ekmek': 'beyaz-ekmek', 'tam bugday': 'tam-bugday-ekmek', 'tam bugday ekmegi': 'tam-bugday-ekmek', 'kepekli ekmek': 'kepekli-ekmek', 'cavdar ekmegi': 'cavdar-ekmek',
  yumurta: 'haslanmis-yumurta', peynir: 'beyaz-peynir', 'beyaz peynir': 'beyaz-peynir', kasar: 'kasar-peyniri', yogurt: 'yogurt-tam-yagli', sut: 'sut-yarim-yagli', tavuk: 'tavuk-gogsu-izgara',
  kofte: 'izgara-kofte', cay: 'cay-sekersiz', kahve: 'turk-kahvesi-sade', 'turk kahvesi': 'turk-kahvesi-sade', patates: 'patates-haslanmis', kizartma: 'patates-kizartmasi',
  mercimek: 'mercimek-corbasi', nohut: 'nohut-haslanmis', fasulye: 'kuru-fasulye', balik: 'levrek-izgara', somon: 'somon-izgara', ton: 'ton-baligi-suda', 'ton baligi': 'ton-baligi-suda',
  bal: 'bal', recel: 'recel', pekmez: 'pekmez', seker: 'seker', meyve: 'elma', tereyagi: 'tereyagi', zeytinyagi: 'zeytinyagi', cips: 'cips', kraker: 'kraker', biskuvi: 'biskuvi',
  cikolata: 'cikolata-sutlu', 'bitter cikolata': 'cikolata-bitter', dondurma: 'dondurma', simit: 'simit', pogaca: 'pogaca-peynirli', borek: 'su-boregi', lahmacun: 'lahmacun', pide: 'pide-kiymali',
  doner: 'durum-doner-tavuk', hamburger: 'hamburger', pizza: 'pizza-karisik', kola: 'kola', 'kola zero': 'kola-zero', 'light kola': 'kola-zero', 'diyet kola': 'kola-zero', ayran: 'ayran', soda: 'soda',
  'meyve suyu': 'meyve-suyu', 'portakal suyu': 'portakal-suyu', limonata: 'limonata', bira: 'bira', sarap: 'sarap-kirmizi', raki: 'raki', kinoa: 'kinoa', kuskus: 'kuskus', yulaf: 'yulaf-lapasi',
  'misir gevregi': 'misir-gevregi', granola: 'granola', ceviz: 'ceviz', badem: 'badem', findik: 'findik', leblebi: 'leblebi', kuruyemis: 'karisik-kuruyemis', hurma: 'hurma', kefir: 'kefir',
  labne: 'labne', lor: 'lor-peyniri', 'suzme yogurt': 'suzme-yogurt', avokado: 'avokado', humus: 'humus', 'tavuk gogsu': 'tavuk-gogsu-izgara', 'kirmizi et': 'dana-biftek', et: 'dana-biftek',
};
const BAG = /^(.+?) (mi|mu|mı|mü)( yoksa)? (.+?)( (mi|mu))?( (daha|hangisi|hangisini|ne|en|saglikli|iyi|az|cok|fazla|kalorili|tok|tutar|onerirsin|yesem|yemeliyim|icsem|icmeliyim|secsem|secmeliyim|olur|fark|farki)( .*)?)?$/;
const BAG2 = /^(.+?) (ile|ve|veya|ya da|yoksa|vs|versus) (.+?)( (arasinda|arasindaki|karsilastir|karsilastirir|kiyasla|hangisi|fark|farki|mi|mu|daha|hangisini)( .*)?)$/;
const BAG3 = /^(.+?) yerine (.+?) (yesem|yersem|icsem|icersem|koysam|kullansam|alsam|olur mu|daha)( .*)?$/;
const BAG4 = /^(karsilastir|kiyasla|karsilastirir misin) (.+?) (ile|ve|veya) (.+)$/;
const ON_DOLGU = /^(peki|sence|acaba|sana gore|hangisi|hangisini|ben|bugun|aksam|kahvaltida|kahvaltiya|ogle|ara ogunde|ara ogune)( |$)/;
const SON_DOLGU = /( (yesem|yemek|yemeli|icsem|icmek|daha|mi|mu|en|bir|tane|dilim|bardak|kase|porsiyon|adet))+$/;
function temizle(x) {
  let y = x.trim();
  for (let i = 0; i < 3; i++) y = y.replace(ON_DOLGU, '').replace(SON_DOLGU, '').trim();
  return y.replace(/^(bir|1) /, '').trim();
}
// Bir parça → besin: önce takma ad (tam ya da son kelimeleri), sonra foods.js adlarında en iyi eşleşme (çiğ olanlar sona)
function parcaBesin(x, besinBul) {
  const y = temizle(x);
  if (!y) return null;
  const tk = y.split(' ');
  for (let i = 0; i < tk.length; i++) {
    const a = tk.slice(i).join(' ');
    const ek = a.replace(/(si|su|i|u|yi|yu|ni|nu|li|lu)$/, '');
    for (const z of [a, ek]) if (TAKMA[z] && FOOD.get(TAKMA[z])) return FOOD.get(TAKMA[z]);
  }
  const tam = FOODS.find((z) => sadelestir(z.ad.replace(/\(.*?\)/g, ' ')) === y || sadelestir(z.ad.replace(/\(.*?\)/g, ' ')) === y.replace(/(si|su|i|u|yi|yu)$/, ''));
  if (tam) return tam;
  const f = besinBul?.(y);
  if (f && FOOD.get(f.id)) {
    if (/-cig$/.test(f.id) && !/cig/.test(y)) { const alt = FOODS.find((z) => z.id !== f.id && sadelestir(z.ad).startsWith(sadelestir(f.ad).split(' ')[0]) && !/-cig$/.test(z.id)); return alt || f; }
    return f;
  }
  return null;
}
export function karsilastirmaBul(n, besinBul) {
  const m = String(n || '');
  if (!/( mi | mu | mi$| mu$|yoksa| ile | veya | ya da | vs |yerine|karsilastir|kiyasla|arasinda)/.test(` ${m} `)) return null;
  let a = null, b = null;
  let r;
  if ((r = m.match(BAG4))) [a, b] = [r[2], r[4]];
  else if ((r = m.match(BAG3))) [a, b] = [r[1], r[2]];
  else if ((r = m.match(BAG2))) [a, b] = [r[1], r[3]];
  else if ((r = m.match(BAG))) [a, b] = [r[1], r[4]];
  if (!a || !b) return null;
  const x = parcaBesin(a, besinBul), y = parcaBesin(b, besinBul);
  if (!x || !y || x.id === y.id) return null;
  return [x.id, y.id];
}
// Kart verisi ve sade yorum (yargısız: "sağlıksız" yok). kayit: hamilelikte kilo dili yok
const siviMi = (f) => f.kat === 'İçecekler' || /^(ayran|kefir|sut-|kakaolu-sut|proteinli-sut)/.test(f.id);
export function karsilastirma(idA, idB, { kayit = false } = {}) {
  const satir = (id) => {
    const f = FOOD.get(id);
    const por = besinPorsiyon(id, 0);
    return { id, ad: f.ad.replace(/\s*\(.*?\)\s*/g, ' ').trim(), tamAd: f.ad, birim: siviMi(f) ? '100 ml' : '100 g',
      yuz: { k: Math.round(f.k), p: bir(f.p), l: bir(f.l || 0), s: Math.round(f.s || 0) }, por: { ad: por.por, k: por.k, p: bir(por.p), l: bir(por.l), s: por.s },
      _: { k: f.k, p: f.p, l: f.l || 0, s: f.s || 0, pk: f.k ? (f.p / f.k) * 100 : 0, lk: f.k ? ((f.l || 0) / f.k) * 100 : 0 } };
  };
  const A = satir(idA), B = satir(idB);
  const l = [];
  const birim = A.birim === B.birim ? A.birim : '100 g / 100 ml';
  const [hafif, agir] = A._.k <= B._.k ? [A, B] : [B, A];
  const kk = (z) => z.ad.toLocaleLowerCase('tr');
  if (Math.abs(A._.k - B._.k) < 8) l.push(`${birim} başına kalorileri birbirine çok yakın (${kcalYaz(A._.k)} ve ${kcalYaz(B._.k)}).`);
  else l.push(`${birim} başına ${kk(hafif)} ${kcalYaz(hafif._.k)}, ${kk(agir)} ${kcalYaz(agir._.k)}.`);
  const tok = (z) => z._.pk + z._.lk;
  const [t1, t2] = tok(A) >= tok(B) ? [A, B] : [B, A];
  if (tok(t1) - tok(t2) >= 0.8) l.push(`Tok tutması için protein ve lif önemli: kalorisine göre ${kk(t1)} ${t1._.pk >= t1._.lk ? 'proteinde' : 'lifte'} daha zengin.`);
  else l.push('Tok tutma açısından ikisi birbirine yakın; protein ya da sebzeyle birlikte yemek tokluğu artırır.');
  if (Math.max(A._.s, B._.s) >= 400 && Math.abs(A._.s - B._.s) >= 200) { const t = A._.s > B._.s ? A : B; l.push(`${buyuk(t.ad)} daha tuzlu; günün geri kalanında tuzu hafif tut.`); }
  l.push(kayit ? 'İkisi de dengeli bir tabakta yer alabilir; ne kadar yediğin seçimin kendisinden daha belirleyici.' : 'İkisi de dengeli bir tabakta yer alabilir; asıl farkı porsiyon yaratır.');
  return { A, B, yorum: l.slice(0, 3).join(' '), kaynak: 'Besin değerleri: Kiloa besin listesi (TürKomp ve USDA FoodData Central)' };
}

// ---------- 6. Hesap ve formül konuları (kişinin kendi değerleriyle; sayılar calc.js'ten) ----------
// Sıra: "Uygulama bunu şöyle hesaplıyor" → "Başka yöntemler" → kaynak (kartta). Kayıt modunda açık, hedef ve kayıp anlatılmaz.
const yas = (p) => p.yas || 35;
function yagsiz(p) { const y = yagDurumu(p); return { kg: p.kilo - y.F, oran: y.oran, yontem: y.yontem }; }
const YONTEM_AD = { ortalama: 'Navy ile RFM ortalaması', rfm: 'RFM', deurenberg: 'Deurenberg (boy-kilo-yaş)' };
const formulBmr = (h) => {
  const p = h.p;
  const m = Math.round(bmr(p));
  const hb = Math.round(bmrHarrisBenedict(p));
  const ys = yagsiz(p);
  const km = Math.round(bmrKatchMcArdle(ys.kg)), cu = Math.round(bmrCunningham(ys.kg));
  return { m, hb, km, cu, ys };
};
export const FORMUL_KONULARI = [
  { id: 'formul-bmr', alan: 'formul', k: [['bmr nasil hesapl', 14], ['bmr formul', 14], ['bazal formul', 14], ['bmr hesab', 13], ['mifflin', 12], ['bmr hangi formul', 14], ['bmr nereden', 12], ['dinlenme metabolizmasi nasil hesapl', 14]],
    c: (h) => { const p = h.p, f = formulBmr(h); return `Uygulama bunu şöyle hesaplıyor: Mifflin‑St Jeor denklemi, BMR = 10 × kilo + 6,25 × boy − 5 × yaş ${h.kadin ? '− 161' : '+ 5'}. Senin için 10 × ${bir(p.kilo)} + 6,25 × ${sayi(p.boy)} − 5 × ${sayi(yas(p))} ${h.kadin ? '− 161' : '+ 5'} ≈ ${kcalYaz(f.m)}. Başka yöntemler: Harris‑Benedict (1984 düzeltmesi) ${kcalYaz(f.hb)}, yağsız kütleyle Katch‑McArdle ${kcalYaz(f.km)}, Cunningham ${kcalYaz(f.cu)} verir. Fark, formüllerin farklı gruplardan çıkarılmasından ve yağsız kütleyi hesaba katıp katmamasından gelir; Mifflin kilolu yetişkinlerde en isabetlilerden biri bulunduğu için seçildi.`; },
    satir: (h) => { const f = formulBmr(h); return [['Mifflin‑St Jeor (uygulama)', kcalYaz(f.m)], ['Harris‑Benedict', kcalYaz(f.hb)], ['Katch‑McArdle', kcalYaz(f.km)], ['Cunningham', kcalYaz(f.cu)]]; },
    cip: ['Başka hesap yöntemi var mı?', 'TDEE nasıl hesaplanıyor?'], kaynak: 'Mifflin MD ve ark., Am J Clin Nutr 1990;51:241; Roza ve Shizgal, Am J Clin Nutr 1984;40:168; Cunningham, Am J Clin Nutr 1980;33:2372' },
  { id: 'formul-alternatif', alan: 'formul', k: [['baska hesap yontemi', 14], ['baska formul', 14], ['baska yontem', 12], ['harris benedict', 14], ['katch mcardle', 14], ['katch', 10], ['cunningham', 12], ['formuller farkli', 13], ['hangi formul dogru', 14], ['alternatif formul', 14], ['formul karsilastir', 14], ['diger formuller', 14]],
    c: (h) => { const f = formulBmr(h); return `Uygulama dinlenme harcamanı Mifflin‑St Jeor ile hesaplıyor: senin için ${kcalYaz(f.m)}. Başka yöntemler: Harris‑Benedict (kilo, boy, yaş; 1984 düzeltmesi) ${kcalYaz(f.hb)}; Katch‑McArdle (370 + 21,6 × yağsız kütle) ${kcalYaz(f.km)}; Cunningham (500 + 22 × yağsız kütle) ${kcalYaz(f.cu)}. Son ikisi yağsız kütleni ister; bunu ${YONTEM_AD[f.ys.yontem] || 'ölçülerinden'} tahminiyle ${bir(f.ys.kg)} kg aldım, tahmin olduğu için onlar da yaklaşık. Hiçbiri kesin değil; uygulama zamanla tartı ve kayıtlarından gerçek harcamanı öğrenir.`; },
    ky: (h) => { const f = formulBmr(h); return `Uygulama dinlenme harcamanı Mifflin‑St Jeor ile hesaplıyor: senin için ${kcalYaz(f.m)}. Başka yöntemler: Harris‑Benedict ${kcalYaz(f.hb)} verir; yağsız kütle isteyen Katch‑McArdle ve Cunningham bu dönemde kullanılmaz, çünkü ölçüye dayalı tahminler hamilelikte geçerli değil. Bu dönemde ihtiyacını doktorun belirler.`; },
    satir: (h) => { const f = formulBmr(h); return h.kayit ? [['Mifflin‑St Jeor (uygulama)', kcalYaz(f.m)], ['Harris‑Benedict', kcalYaz(f.hb)]] : [['Mifflin‑St Jeor (uygulama)', kcalYaz(f.m)], ['Harris‑Benedict', kcalYaz(f.hb)], ['Katch‑McArdle', kcalYaz(f.km)], ['Cunningham', kcalYaz(f.cu)]]; },
    cip: ['BMR nasıl hesaplanıyor?', 'Yağ oranım nasıl hesaplanıyor?'], kaynak: 'Roza ve Shizgal, Am J Clin Nutr 1984;40:168; Cunningham, Am J Clin Nutr 1980;33:2372; Mifflin ve ark., Am J Clin Nutr 1990;51:241' },
  { id: 'formul-tdee', alan: 'formul', k: [['tdee nasil hesapl', 14], ['tdee formul', 14], ['aktivite katsayi', 14], ['hareket katsayi', 14], ['aktivite carpani', 14], ['harcama nasil hesapl', 14], ['gunluk harcama formul', 14], ['tdee hesab', 13], ['aktivite duzeyi', 10]],
    c: (h) => { const p = h.p, pl = h.pl; const akt = AKTIVITE.find((x) => x.v === p.aktivite); const kaynak = pl.tdeeKaynak === 'veri' ? ' Artık senin sayın tartı ve yemek kayıtlarından ölçülüyor; formül yalnız başlangıç.' : pl.tdeeKaynak === 'karma' ? ' Şu an formül ile kayıtlarından ölçülen değerin ortalaması kullanılıyor.' : '';
      return `Uygulama bunu şöyle hesaplıyor: günlük harcama (TDEE) = BMR × aktivite katsayısı. Senin için ${kcalYaz(Math.round(bmr(p)))} × ${String(p.aktivite).replace('.', ',')} (${akt ? akt.ad.toLocaleLowerCase('tr') : 'seçtiğin düzey'}) ≈ ${kcalYaz(Math.round(bmr(p) * p.aktivite))}.${kaynak} Başka yöntemler: katsayılar ${AKTIVITE.map((x) => String(x.v).replace('.', ',')).join(', ')} basamaklarıdır; bir üst basamak senin için ${kcalYaz(Math.round(bmr(p) * (AKTIVITE[AKTIVITE.findIndex((x) => x.v === p.aktivite) + 1]?.v || p.aktivite)))} ederdi. Adım sayarlar ve saatler de tahmin yapar ama çoğu zaman fazla gösterir; en iyisi kayıtlardan öğrenmek.`; },
    satir: (h) => AKTIVITE.map((x) => [`${x.ad} (× ${String(x.v).replace('.', ',')})${x.v === h.p.aktivite ? ' · sen' : ''}`, kcalYaz(Math.round(bmr(h.p) * x.v))]),
    cip: ['Aktivite düzeyimi nasıl değiştiririm?', 'Kalori açığı nasıl hesaplanıyor?'], e: 'daha', kaynak: 'Mifflin ve ark., Am J Clin Nutr 1990; fiziksel aktivite düzeyi (PAL) kavramı FAO/WHO/UNU 2004, Human energy requirements (uygulamadaki 1,2–1,725 basamakları yaygın kullanılan ölçek); Kiloa uyarlanabilir harcama (calc.js)' },
  { id: 'formul-bki', alan: 'formul', k: [['bki nasil hesapl', 14], ['bki formul', 14], ['vucut kitle indeksi', 13], ['beden kitle indeksi', 13], ['bki nedir', 12], ['bmi', 10], ['bki', 9], ['bki sinir', 13], ['kitle indeksi', 12]],
    c: (h) => { const p = h.p; const v = bki(p.kilo, p.boy); return `Uygulama bunu şöyle hesaplıyor: BKİ = kilo ÷ (boy metre cinsinden)². Senin için ${bir(p.kilo)} ÷ (${iki(p.boy / 100)})² ≈ ${ondalik(Math.round(v * 10) / 10)}; DSÖ sınıfında "${bkiSinif(v).ad}". Sınırlar: 18,5 altı zayıf, 18,5–24,9 normal, 25–29,9 fazla kilolu, 30 ve üstü obezite. Başka yöntemler: BKİ kası ve yağı ayırmaz; bu yüzden uygulama bel ölçüsüne ve bel/boy oranına da bakar.`; },
    ky: 'Hamilelikte BKİ yorumlanmaz; bebeğin ve vücudunun değişimi bu ölçüyü anlamsız kılar. Gebelik öncesi BKİ\'ye göre beklenen değişimi doktorun izler.',
    cip: ['Bel/boy oranı nasıl hesaplanıyor?', 'Yağ oranım nasıl hesaplanıyor?'], kaynak: 'DSÖ (WHO), Body mass index classification (Obesity: preventing and managing the global epidemic, 2000)' },
  { id: 'formul-belboy', alan: 'formul', k: [['bel boy orani', 14], ['bel boy', 12], ['bel kalca orani', 14], ['bel kalca', 12], ['bel orani nasil', 13], ['bel cevresi risk', 13]],
    c: (h) => { const p = h.p; const o = (() => { try { return sonOlcumler().son || {}; } catch { return {}; } })(); const bel = o.bel ?? o.karin; const bb = bel ? belBoy(bel, p.boy) : null; const bk = bel && o.kalca ? belKalca(p, bel, o.kalca) : null;
      return `Uygulama bunu şöyle hesaplıyor: bel/boy = bel çevresi ÷ boy; 0,5'in altı sağlıklı, 0,5–0,6 artmış risk, 0,6 ve üstü yüksek risk sayılır.${bb ? ` Senin için ${sayi(bel)} ÷ ${sayi(p.boy)} ≈ ${iki(Math.round(bb.v * 100) / 100)} (${bb.ad.toLocaleLowerCase('tr')}).` : ' Bel ölçün olmadığı için senin değerini hesaplayamadım.'} Başka yöntemler: bel/kalça oranı (DSÖ sınırı ${h.kadin ? '0,85' : '0,90'})${bk ? `; seninki ≈ ${iki(Math.round(bk.v * 100) / 100)}` : ''}. İkisi de karın çevresindeki yağı BKİ'den daha iyi yansıtır.`; },
    ky: 'Hamilelikte bel ve bel/kalça ölçütleri geçerli değil; karın büyümesi bebekten. Bu dönemde ölçülerini yalnız kayıt için yazabilirsin.',
    cip: ['Belimi nasıl ölçerim?', 'BKİ nasıl hesaplanıyor?'], e: 'olcum', kaynak: 'Ashwell M ve ark., Obes Rev 2012;13:275 (bel/boy 0,5); DSÖ (WHO) 2008, Waist circumference and waist–hip ratio' },
  { id: 'formul-yag', alan: 'formul', k: [['yag orani nasil hesapl', 14], ['yag oranim nasil', 14], ['vucut yagi nasil hesapl', 14], ['navy formul', 14], ['navy', 10], ['yag orani formul', 14], ['vucut yag orani', 12], ['rfm', 10], ['yag yuzdesi', 12]],
    c: (h) => { const p = h.p; const y = yagDurumu(p); const o = (() => { try { return sonOlcumler().son || {}; } catch { return {}; } })(); const n = vucutYagi(p, o);
      return `Uygulama bunu şöyle hesaplıyor: ölçün varsa ABD Donanması (Navy, boyun ve bel${h.kadin ? ' ve kalça' : ''}) ile RFM (boy ÷ bel) yöntemlerinin ortalaması; ikisi 6 puandan çok ayrışırsa RFM; ölçü yoksa boy, kilo ve yaştan Deurenberg. Senin tahminin şu an ≈ %${ondalik(Math.round(y.oran * 10) / 10)} (${YONTEM_AD[y.yontem] || y.yontem})${n != null ? `; Navy tek başına ≈ %${ondalik(Math.round(n * 10) / 10)}` : ''}. Başka yöntemler: DEXA ve biyoelektrik tartılar ölçer ama onlar da ±birkaç puan şaşar; burada sayıdan çok aylık değişime bak.`; },
    ky: 'Hamilelikte yağ oranı tahminleri geçerli değil; vücuttaki su ve doku değişir. Bu dönemde Kiloa yağ oranı hesaplamaz.',
    cip: ['Başka hesap yöntemi var mı?', 'Bel/boy oranı nasıl hesaplanıyor?'], kaynak: 'Hodgdon ve Beckett, Naval Health Research Center 1984; Woolcott ve Bergman, Sci Rep 2018;8:10980 (RFM); Deurenberg ve ark., Br J Nutr 1991;65:105' },
  { id: 'formul-su', alan: 'formul', k: [['su hedefi nasil hesapl', 14], ['su ihtiyaci nasil hesapl', 14], ['su formul', 14], ['su hesab', 12], ['kilo basina su', 13], ['su ihtiyaci', 11]],
    c: (h) => { const p = h.p; const rk = referansKilo(p); const ml = suHedefi(p); return `Uygulama bunu şöyle hesaplıyor: kilogram başına ${SU_AYAR.mlKg} ml, en az ${ondalik(SU_AYAR.alt / 1000)} L, en çok ${ondalik(SU_AYAR.ust / 1000)} L; fazla yağ dokusu su istemediği için referans kilo kullanılır.${p.suHedef ? ' Sen hedefini elle yazmışsın; o geçerli.' : ` Senin için ${bir(rk)} kg × ${SU_AYAR.mlKg} ml ≈ ${ondalik(Math.round(ml / 100) / 10)} L; hareket ettiğin günlerde her yarım saate bir bardak eklenir.`} Başka yöntemler: EFSA yiyeceklerle gelen su dahil kadınlara günde ${ondalik(KILAVUZ.suKadin.deger)} L, erkeklere ${ondalik(KILAVUZ.suErkek.deger)} L önerir. İdrarın soluk sarı renkteyse genelde yeterli içiyorsun.`; },
    cip: ['Su nasıl eklenir?', 'Çay sudan sayılır mı?'], e: 'suEkle', kaynak: 'EFSA 2010, Dietary Reference Values for water; Kiloa su hedefi (calc.js SU_AYAR)' },
  { id: 'formul-protein', alan: 'formul', k: [['protein hedefi nasil hesapl', 14], ['protein nasil hesapl', 14], ['protein formul', 14], ['kilo basina protein', 13], ['gram protein kilo', 12], ['protein ihtiyaci nasil', 13], ['protein ihtiyacim', 11]],
    c: (h) => { const p = h.p, pl = h.pl; const rk = referansKilo(p); if (p.saglik?.bobrek) return `Uygulama böbrek bilgin olduğu için proteini doktorunun önerisine ya da kilogram başına daha düşük bir değere göre tutuyor: hedefin ${sayi(pl.protein)} g. Bu sayıyı doktorunla konuşmanı öneririm.`;
      return `Uygulama bunu şöyle hesaplıyor: referans kilo × kilogram başına gram. Referans kilo, şu anki kilon ile BKİ 27'deki kilo arasında hedefine en yakın olanı; seninki ${bir(rk)} kg. Bugünkü katsayın ${ondalik(pl.proteinGKg ?? 1.6)} g/kg, hedefin ${sayi(pl.protein)} g. Başka yöntemler: EFSA genel nüfus için ${iki(KILAVUZ.proteinRda.deger)} g/kg önerir (yalnız eksikliği önleyen alt sınır); kilo verirken kası korumak için araştırmalar 1,2–1,6 g/kg aralığını destekler. Fazla yağ dokusu protein istemediği için güncel kilonla çarpılmaz.`; },
    ky: (h) => `Uygulama bunu şöyle hesaplıyor: referans kilo × kilogram başına gram; bu dönemde hedefin ${sayi(h.pl.protein)} g. Başka yöntemler: EFSA genel nüfus için ${iki(KILAVUZ.proteinRda.deger)} g/kg önerir; hamilelik ve emzirmede ihtiyaç artar ve doktorun ya da diyetisyenin belirler.`,
    cip: ['Protein nereden alırım?', 'Kas kaybını nasıl önlerim?'], kaynak: 'Morton RW ve ark., Br J Sports Med 2018 (1,6 g/kg); Leidy HJ ve ark., Am J Clin Nutr 2015;101:1320S; EFSA 2012 protein DRV' },
  { id: 'formul-acik', alan: 'formul', k: [['kalori acigi nasil hesapl', 14], ['acik nasil hesapl', 14], ['7700', 12], ['bir kilo kac kalori', 14], ['1 kilo yag kac kalori', 14], ['kilo yag kac kalori', 14], ['haftalik kayip nasil hesapl', 14], ['hedef kalori nasil hesapl', 14], ['hedefim nasil hesapl', 13], ['kac kalori eksik bir kilo', 14]],
    c: (h) => { const p = h.p, pl = h.pl; return `Uygulama bunu şöyle hesaplıyor: haftalık kayıp = kilonun seçtiğin yüzdesi; günlük açık = haftalık kayıp × 1 kg'ın enerjisi ÷ 7, sonra en çok 1.000 kcal ve harcamanın %30'u ile sınırlanır, hedef de ${h.kadin ? '1.200' : '1.500'} kcal tabanının altına inmez. Senin için açık ≈ ${kcalYaz(pl.acik)}, hedef ${kcalYaz(pl.hedef)}, 1 kg ≈ ${kcalYaz(pl.kgEnerji)}. Başka yöntemler: yaygın kural 1 kg yağ ≈ ${sayi(KCAL_KG)} kcal'dir; ama kaybın bir kısmı yağsız doku olduğu için gerçek değer vücut yağına göre değişir, uygulama bunu Forbes ve Hall modeliyle senin yağ tahmininden hesaplar. Zamanla vücut uyum sağladığı için kayıp düz bir çizgi gibi sürmez.`; },
    ky: 0, cip: ['Neden daha az yemiyorum?', 'Kilo verme neden yavaşlar?'], kaynak: 'Hall KD, Int J Obes 2008 (7700 kcal/kg yaklaşımı ve sınırları); Forbes GB, Ann N Y Acad Sci 2000; Kiloa güvenlik sınırları (calc.js plan)' },
  { id: 'formul-trend', alan: 'formul', k: [['trend nasil hesapl', 14], ['trend cizgisi nasil', 14], ['haftalik ortalama nasil hesapl', 14], ['trend formul', 14], ['ortalama nasil hesapl', 13], ['tarti ortalamasi nasil', 13], ['hareketli ortalama', 13], ['trend ne demek', 12]],
    c: (h) => { const t = (() => { try { return trend(); } catch { return []; } })(); const son = t[t.length - 1];
      return `Uygulama bunu şöyle hesaplıyor: her gün trend, dünkü trendin üstüne bugünkü tartı ile farkın onda biri eklenerek güncellenir (üstel düzeltilmiş ortalama); tartılmadığın günler iki tartı arasında doğrusal doldurulur.${son && !h.kayit ? ` Son tartın ${bir(son.kg)} kg, trendin ${bir(son.trend)} kg.` : ''} Başka yöntemler: haftalık ortalama son yedi günün tartılarının basit ortalamasıdır; ikisi de su ve tuz oynamalarını süzer, tek tek sabah sayılarından daha güvenilir yönü gösterir.`; },
    cip: ['Tartı neden oynuyor?', 'Haftalık ortalamam ne?'], kaynak: 'Kiloa trend hesabı (calc.js trend, üstel düzeltme 0,1); Hall KD, Int J Obes 2008' },
  { id: 'formul-makro', alan: 'formul', k: [['makrolar nasil hesapl', 14], ['makro formul', 14], ['karbonhidrat hedefi nasil', 14], ['yag hedefi nasil', 14], ['lif hedefi nasil', 14], ['makro dagilimi', 13], ['makro hesab', 13]],
    c: (h) => { const pl = h.pl; return `Uygulama bunu şöyle hesaplıyor: önce protein (referans kilo × g/kg) ${sayi(pl.protein)} g; yağ günlük kalorinin %28'i, gramı ${KILAVUZ.enerjiYag.deger} kcal'den ${sayi(pl.yag)} g; geri kalan enerji karbonhidrata, gramı ${KILAVUZ.enerjiKarb.deger} kcal'den ${sayi(pl.karb)} g; lif her 1.000 kcal için 14 g, seninki ${sayi(pl.lif)} g. Başka yöntemler: kimi planlar düşük karbonhidrat ya da yüksek yağ önerir; kalori ve protein aynıysa kilo kaybı benzer çıkar, bu yüzden sürdürebildiğin dağılım en iyisidir.`; },
    cip: ['Makro nedir?', 'Protein hedefi nasıl hesaplanıyor?'], kaynak: 'FAO 2003 enerji katsayıları; IOM 2005 Dietary Reference Intakes (lif 14 g/1000 kcal); Gardner CD ve ark., JAMA 2018;319:667 (DIETFITS)' },
  { id: 'formul-referans-kilo', alan: 'formul', k: [['referans kilo', 14], ['bki 27', 13], ['neden hedef kiloma gore', 13], ['hedef kilo nasil hesapl', 14], ['ideal kilo nasil hesapl', 14], ['ideal kilom', 12], ['ideal kilo', 11]],
    c: (h) => { const p = h.p; const alt = bkiKilo(18.5, p.boy), ust = bkiKilo(24.9, p.boy), r27 = bkiKilo(27, p.boy);
      return `Uygulama bunu şöyle hesaplıyor: boyuna göre BKİ'si 18,5–24,9 olan kilo aralığı "normal" sayılır; senin boyunda ${bir(alt)}–${bir(ust)} kg. Protein ve su hesabında ise referans kilo kullanılır: BKİ 27'deki kilo (${bir(r27)} kg) ile şimdiki kilon arasında, hedefine en yakın değer. Başka yöntemler: Devine ya da Robinson gibi eski "ideal kilo" formülleri yalnız boydan hesaplar ve vücut yapısını hiç hesaba katmaz. Tek bir ideal sayı yoktur; kilonun %${KILAVUZ.kayipYuzde.deger}–${KILAVUZ.kayipYuzde.ust}'unu vermek bile sağlığa belirgin iyi gelir.`; },
    ky: 'Hamilelikte hedef ya da ideal kilo hesabı yapılmaz; gebelikte beklenen değişimi doktorun izler.',
    cip: ['BKİ nasıl hesaplanıyor?', 'Hedefimi nasıl değiştiririm?'], e: 'daha', kaynak: 'DSÖ (WHO) BKİ sınıfları; NIH NHLBI 1998 (%5–10 kayıp); Kiloa referans kilo (calc.js referansKilo)' },
  { id: 'formul-goster', alan: 'formul', k: [['formulu goster', 14], ['formulleri goster', 14], ['formuller', 12], ['nasil hesapliyorsun', 13], ['hesaplari goster', 13], ['hangi formulleri kullaniyorsun', 14], ['formul', 9], ['hesaplama yontemi', 12]],
    c: (h) => { const pl = h.pl; return `Uygulama bunu şöyle hesaplıyor: dinlenme harcaması Mifflin‑St Jeor (senin için ${kcalYaz(pl.bmr)}), günlük harcama BMR × aktivite (${kcalYaz(pl.tdeeFormul)}), sonra kayıtlarından öğrenilen harcama; ${h.kayit ? 'bu dönemde hedef harcamaya eşittir' : `açık güvenlik sınırlarıyla kesilir ve hedef ${kcalYaz(pl.hedef)} olur`}. Başka yöntemler: Harris‑Benedict, Katch‑McArdle ve Cunningham da kullanılır; ayrıntı için birini sor. Her hesabın kaynağı uygulamanın içinde yazılı.`; },
    cip: ['BMR nasıl hesaplanıyor?', 'Başka hesap yöntemi var mı?', 'Kalori açığı nasıl hesaplanıyor?'], kaynak: 'Mifflin ve ark., Am J Clin Nutr 1990; Hall KD, Int J Obes 2008; Kiloa calc.js kaynak listesi' },
];
// ---------- 7. Konular: beslenme temelleri, etiket okuma, alışveriş ----------
const K_BESLENME = [
  { id: 'protein-bitkisel', alan: 'beslenme', k: ['bitkisel protein', 'etsiz protein', 'vegan protein', 'vejetaryen protein', 'et yemeden protein', 'baklagil protein'],
    c: 'Et yemeden de yeterli protein alınır: mercimek, nohut, kuru fasulye, yoğurt, peynir, yumurta ve leblebi iyi kaynaklardır. Baklagili bulgur ya da ekmek gibi bir tahılla aynı gün yemek amino asitleri tamamlar. Tamamen bitkisel besleniyorsan B12 vitamini için doktoruna danış.',
    cip: ['B12 vitamini nedir?', 'Baklagiller neden önemli?'], kaynak: 'Harvard T.H. Chan School of Public Health, The Nutrition Source: Protein; NIH ODS, Vitamin B12 Fact Sheet' },
  { id: 'protein-tozu', alan: 'beslenme', k: ['protein tozu', 'whey', 'protein shake', 'protein icecegi', 'protein takviyesi', 'protein bar'],
    c: 'Protein tozu bir besin takviyesidir; ihtiyacını yemekle karşılayabiliyorsan şart değil. Yoğurt, yumurta, tavuk, balık ve baklagille hedefe ulaşmak çoğu kişi için mümkün. Kullanmak istersen içeriği sade olanı seç, şeker eklenmiş olanların kalorisi yüksektir; böbrek rahatsızlığın varsa önce doktoruna sor.',
    cip: ['Protein nereden alırım?', 'Fazla protein zararlı mı?'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Protein; Jäger R ve ark., J Int Soc Sports Nutr 2017;14:20 (ISSN)' },
  { id: 'protein-fazla', alan: 'beslenme', k: ['fazla protein', 'cok protein zarar', 'protein zarar', 'protein bobrek', 'protein bobrege', 'yuksek protein zarar'],
    c: 'Böbrekleri sağlıklı biri için önerilen aralıktaki protein zararlı bulunmamıştır. Böbrek hastalığı varsa durum farklıdır; protein miktarını doktor belirler. Çok fazlası da fayda sağlamaz, fazlası enerji olarak kullanılır.',
    cip: ['Protein hedefi nasıl hesaplanıyor?', 'Böbrek hastalığında beslenme'], tibbi: true, kaynak: 'NIH NIDDK, Eating Right for Chronic Kidney Disease; Harvard T.H. Chan, The Nutrition Source: Protein' },
  { id: 'protein-dagilim', alan: 'beslenme', k: ['proteini ogunlere', 'her ogunde protein', 'protein ogunlere dagit', 'protein ne zaman', 'protein tek seferde', 'aksam protein'],
    c: 'Proteini güne yaymak, hepsini akşama bırakmaktan daha iyidir: her öğüne bir avuç içi kadar protein koy. Kahvaltıda yumurta ya da peynir, öğlede baklagil ya da tavuk, akşam balık ya da yoğurt gibi. Böylece gün boyu daha tok kalırsın.',
    cip: ['Protein nereden alırım?', 'Tok tutan kahvaltı?'], kaynak: 'Jäger R ve ark., ISSN Position Stand: protein and exercise, J Int Soc Sports Nutr 2017;14:20; Leidy HJ ve ark., Am J Clin Nutr 2015;101:1320S' },
  { id: 'yumurta-kolesterol', alan: 'beslenme', k: ['yumurta kolesterol', 'gunde kac yumurta', 'yumurta sari', 'yumurta her gun', 'yumurta zararli', 'yumurta kalbe'],
    c: (h) => `Sağlıklı biri için günde bir yumurta kalp riskini artırmıyor; yiyeceklerdeki kolesterol kandaki kolesterolü çoğu kişide az etkiler. ${h.pk('haslanmis-yumurta')}, iyi bir protein kaynağıdır. Kolesterolün yüksekse ya da diyabetin varsa sayıyı doktorunla konuş.`,
    cip: ['Kolesterol için beslenme', 'Tok tutan kahvaltı?'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Eggs; AHA Science Advisory, Carson JAS ve ark., Circulation 2020;141:e39' },
  { id: 'lif-nedir', alan: 'beslenme', k: [['lif ne ise yarar', 12], ['lif neden onemli', 12], ['lifli yiyecek', 10], ['lif nereden', 10], ['lif hangi yiyecek', 12], ['posa', 6], ['lifli besin', 10]],
    c: (h) => `Lif, sindirilmeyen bitki kısmıdır: midede yer kaplar, kan şekerini yavaş yükseltir ve bağırsakları düzenler, bu yüzden tok tutar. Yetişkinler için önerilen günde yaklaşık ${h.KL.lif.deger} g. En kolay kaynaklar sebze, meyve, baklagil, bulgur, yulaf ve tam buğday ekmeği.`,
    cip: ['Lifi nasıl artırırım?', 'Tam tahıl nedir?'], kaynak: KILAVUZ.lif.kaynak + '; Harvard T.H. Chan, The Nutrition Source: Fiber' },
  { id: 'lif-artir', alan: 'beslenme', k: [['lifi nasil artir', 12], ['daha cok lif', 12], ['lif az', 9], ['lif yetersiz', 10], ['lif eksik', 10], ['kabizlik', 8], ['kabiz', 7]],
    c: 'Lifi artırmanın en kolay yolu tabağın yarısını sebzeyle doldurmak ve beyaz ekmek yerine tam buğday seçmek. Ara öğünde meyveyi kabuğuyla ye, haftada birkaç kez baklagil pişir. Lifi birden değil yavaş artır ve yanında bol su iç; kabızlık uzun sürerse doktoruna danış.',
    cip: ['Lif gaz yapar mı?', 'Tabak modeli nedir?'], kaynak: 'Mayo Clinic, Dietary fiber: Essential for a healthy diet; EFSA 2010 lif DRV' },
  { id: 'lif-gaz', alan: 'beslenme', k: [['lif gaz', 12], ['lif siskinlik', 12], ['baklagil gaz', 12], ['kuru fasulye gaz', 12], ['gaz yapiyor', 8], ['siskinlik yapiyor', 9]],
    c: 'Lif ve baklagil ilk günlerde biraz gaz yapabilir; bağırsaklar alıştıkça azalır. Miktarı yavaş artır, bol su iç, baklagili gece ıslatıp suyunu dökerek pişir. Şişkinlik ağrılı ya da sürekliyse doktora görün.',
    cip: ['Lifi nasıl artırırım?', 'Baklagiller neden önemli?'], kaynak: 'Mayo Clinic, Dietary fiber: Essential for a healthy diet' },
  { id: 'seker-siniri', alan: 'beslenme', k: [['gunde ne kadar seker', 13], ['serbest seker', 12], ['seker siniri', 12], ['eklenmis seker', 12], ['seker tuketimi', 10], ['kac gram seker', 12], ['sekeri azalt', 10], ['sekeri birak', 10]],
    c: (h) => `DSÖ, eklenmiş şeker ile bal, pekmez ve meyve suyundaki şekerin günlük enerjinin %${h.KL.serbestSeker.deger}'undan azını, mümkünse %${h.KL.serbestSeker.ideal}'ini önerir. Meyvenin kendisindeki şeker bu sınıra girmez. En kolay adım şekerli içecekleri ve çaydaki şekeri azaltmak.`,
    cip: ['Gizli şeker nerede olur?', 'Meyve şekeri zararlı mı?'], kaynak: KILAVUZ.serbestSeker.kaynak },
  { id: 'seker-adlari', alan: 'etiket', k: [['seker adlari', 12], ['gizli seker', 12], ['glukoz surubu', 12], ['fruktoz surubu', 12], ['misir surubu', 12], ['etikette seker', 12], ['sekerin baska adlari', 13], ['dekstroz', 9], ['maltodekstrin', 9]],
    c: 'Etikette şeker başka adlarla da yazılır: glukoz şurubu, fruktoz şurubu, mısır şurubu, dekstroz, maltoz, invert şeker, bal ve meyve suyu konsantresi. İçindekiler listesinde bunlardan biri ilk sıralardaysa ürün şekerlidir. Gizli şeker en çok hazır soslar, meyveli yoğurt, granola ve paketli içeceklerde olur.',
    cip: ['Etiket nasıl okunur?', 'Günde ne kadar şeker?'], kaynak: 'FDA, Added Sugars on the Nutrition Facts Label; Harvard T.H. Chan, The Nutrition Source: Added Sugar' },
  { id: 'bal-pekmez', alan: 'beslenme', k: [['bal sekerden', 12], ['bal saglikli', 10], ['pekmez saglikli', 10], ['pekmez seker', 10], ['bal seker yerine', 12], ['esmer seker', 10], ['hindistan cevizi sekeri', 12]],
    c: (h) => `Bal, pekmez ve esmer şeker de vücut için şeker sayılır; DSÖ bunları serbest şeker sınırına katar. ${h.pk('bal')}; ${h.pk('seker', 1)}. Tadını seviyorsan az kullan, ama "sağlıklı şeker" diye bol koymaya gerek yok.`,
    cip: ['Günde ne kadar şeker?', 'Tatlandırıcı kullanmalı mıyım?'], kaynak: KILAVUZ.serbestSeker.kaynak + '; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'tatlandirici', alan: 'beslenme', k: ['tatlandirici', 'aspartam', 'stevia', 'sukraloz', 'yapay tatlandirici', 'sekersiz tatlandirici', 'diyet tatlandirici'],
    c: 'Tatlandırıcılar kalorisizdir ama DSÖ kilo kontrolü için uzun vadede kullanılmalarını önermiyor; uzun dönemde kilo vermeye yardım ettikleri gösterilmedi. Şekerden tatlandırıcıya geçmek bir ara adım olabilir, asıl hedef tatlı alışkanlığını yavaş yavaş azaltmak. Diyabetin varsa kullanımı doktorunla konuş.',
    ky: 'Tatlandırıcılar kalorisizdir; DSÖ onları uzun vadede tatlı ihtiyacını çözen bir yol olarak görmüyor. Hamilelikte ve emzirirken hangi tatlandırıcının ne kadar kullanılabileceğini doktoruna sor.',
    cip: ['Light kola içebilir miyim?', 'Günde ne kadar şeker?'], kaynak: 'DSÖ (WHO) 2023, Use of non-sugar sweeteners: WHO guideline' },
  { id: 'tuz-gizli', alan: 'beslenme', k: [['gizli tuz', 12], ['tuz nerede', 10], ['en tuzlu yiyecek', 12], ['tuzlu yiyecekler', 11], ['ekmekte tuz', 12], ['hazir yiyecek tuz', 12]],
    c: 'Tuzun çoğu tuzluktan değil, hazır yiyeceklerden gelir: ekmek, peynir, zeytin, turşu, salça, sucuk, salam, hazır çorba ve cips. Ekmek az tuzlu görünse de çok yendiği için toplamda büyük pay alır. Bu yüzden etiket okumak ve ev yemeği tuzu azaltmanın en etkili yolu.',
    cip: ['Tuzu nasıl azaltırım?', 'Etikette sodyumu nasıl okurum?'], kaynak: 'DSÖ (WHO), Sodium reduction fact sheet (2023); TÜBER 2022' },
  { id: 'tuz-azalt', alan: 'beslenme', k: [['tuzu nasil azalt', 13], ['tuz yerine', 12], ['tuzsuz yemek', 11], ['az tuzlu', 9], ['tuzu azaltmak', 12], ['baharatla tuz', 12]],
    c: (h) => `DSÖ yetişkinlere günde ${h.KL.tuz.deger} g'dan az tuz önerir; bu yaklaşık bir silme tatlı kaşığıdır. Yemeğe pişirirken az koy, sofrada tuzluğu kaldır; yerine limon, sumak, karabiber, nane ve kekik kullan. Damak tadı birkaç haftada az tuza alışır.`,
    cip: ['Gizli tuz nerede?', 'Himalaya tuzu daha sağlıklı mı?'], kaynak: KILAVUZ.tuz.kaynak },
  { id: 'tuz-cesit', alan: 'beslenme', k: [['himalaya tuzu', 12], ['kaya tuzu', 12], ['deniz tuzu', 12], ['pembe tuz', 12], ['iyotlu tuz', 12], ['tuz cesit', 12], ['sofra tuzu', 11]],
    c: 'Himalaya, kaya ve deniz tuzunda da sodyum sofra tuzuyla neredeyse aynıdır; içindeki mineraller çok az olduğu için sağlık farkı yaratmaz. Hangisi olursa olsun miktar önemli. İyotlu tuz ise iyot eksikliğini önlemek için önerilir.',
    cip: ['Tuzu nasıl azaltırım?', 'Günde ne kadar tuz?'], kaynak: 'AHA (American Heart Association), Sea Salt vs Table Salt; DSÖ (WHO) tuz iyotlama önerisi' },
  { id: 'tuz-siniri', alan: 'beslenme', k: [['gunde kac gram tuz', 14], ['gunde ne kadar tuz', 14], ['tuz siniri', 12], ['tuz ne kadar olmali', 14]],
    c: (h) => `DSÖ ve Türkiye Beslenme Rehberi yetişkinler için günde en çok ${h.KL.tuz.deger} g tuz önerir; tansiyonu yüksek olanlara daha azını. Uygulama bunu sodyum olarak sayar; tuz miktarı sodyumun yaklaşık ${h.iki(h.KL.tuzCarpan.deger)} katıdır. Günlük sodyumunu "Sodyum ne kadar?" diye sorarak görebilirsin.`,
    cip: ['Sodyum ne kadar?', 'Gizli tuz nerede?'], kaynak: KILAVUZ.tuz.kaynak },
  { id: 'yag-doymus', alan: 'beslenme', k: ['doymus yag', 'tereyagi zararli', 'hayvansal yag', 'kuyruk yagi', 'doymamis yag'],
    c: (h) => `Doymuş yağ tereyağı, kuyruk yağı, yağlı et, krema ve hindistan cevizi yağında çoktur; DSÖ günlük enerjinin %${h.KL.doymusYag.deger}'undan azını önerir. Tamamen yasak değil; yemekte çoğunlukla zeytinyağı ya da bitkisel sıvı yağ kullanmak yeterli bir adım. Ölçüsü önemli: bir yemek kaşığı bile hatırı sayılır kalori taşır.`,
    cip: ['Trans yağ nedir?', 'Zeytinyağı sağlıklı mı?'], kaynak: KILAVUZ.doymusYag.kaynak },
  { id: 'yag-trans', alan: 'beslenme', k: ['trans yag', 'hidrojenize', 'margarin zararli', 'kismen hidrojene'],
    c: (h) => `Trans yağ, sıvı yağın sertleştirilmesiyle oluşur ve kalp için en zararlı yağdır; DSÖ enerjinin %${h.KL.transYag.deger}'inden azını, mümkünse hiç olmamasını önerir. Etikette "kısmen hidrojenize yağ" yazan ürünlerden uzak dur. Paketli kek, bisküvi ve bazı kızartmalarda bulunabilir.`,
    cip: ['Etiket nasıl okunur?', 'Doymuş yağ nedir?'], kaynak: KILAVUZ.transYag.kaynak },
  { id: 'zeytinyagi', alan: 'beslenme', k: [['zeytinyagi saglikli', 12], ['zeytinyagi kilo', 17], ['zeytinyagi kizartma', 12], ['zeytinyagi faydasi', 12], ['zeytinyagi ne kadar', 12], ['zeytinyagi icmek', 12]],
    c: (h) => `Zeytinyağı kalp dostu bir yağdır ama kalorisi diğer yağlarla aynı: ${h.pk('zeytinyagi', 1)}. Sağlıklı olması "bol dökülebilir" demek değil; salataya ve yemeğe kaşıkla ölçerek koy. Aç karnına zeytinyağı içmenin zayıflattığına dair kanıt yok.`,
    ky: (h) => `Zeytinyağı kalp dostu bir yağdır; kalorisi diğer yağlarla aynıdır: ${h.pk('zeytinyagi', 1)}. Yemeğe ve salataya kaşıkla ölçerek koymak dengeyi korur.`,
    cip: ['Doymuş yağ nedir?', 'Yağ kaşığı dersi'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Types of Fat; Estruch R ve ark., NEJM 2018;378:e34 (PREDIMED)' },
  { id: 'omega3', alan: 'beslenme', k: ['omega 3', 'omega3', 'balik yagi', 'balik yagi hapi', 'omega 3 kaynaklari'],
    c: (h) => `Omega-3 yağları en çok yağlı balıkta (somon, uskumru, sardalya, hamsi) ve az miktarda ceviz ile keten tohumunda bulunur. Haftada ${h.KL.balik.deger} kez balık yemek çoğu kişi için yeterli kabul edilir. Balık yağı hapı kullanmadan önce, özellikle kan sulandırıcı ilaç alıyorsan doktoruna danış.`,
    cip: ['Haftada kaç kez balık?', 'Vitamin hapı almalı mıyım?'], tibbi: true, kaynak: 'NIH ODS, Omega-3 Fatty Acids Fact Sheet; ' + KILAVUZ.balik.kaynak },
  { id: 'yag-korkusu', alan: 'mit', k: [['yag yemek kilo', 12], ['yag sismanlatir', 12], ['yagsiz beslen', 12], ['hic yag yememek', 13], ['yagi tamamen kes', 13], ['yag yersem', 9]],
    c: 'Yağ yemek tek başına kilo aldırmaz; kilo, toplam kalori fazlasından gelir. Yağın gramı daha çok kalori taşıdığı için ölçmek önemli, ama tamamen kesmek de doğru değil: bazı vitaminler ancak yağla emilir. Günde birkaç kaşık zeytinyağı, bir avuç kuruyemiş ya da balık dengeli bir paydır.',
    ky: 'Yağ vücut için gereklidir; bazı vitaminler ancak yağla emilir. Zeytinyağı, kuruyemiş ve balık gibi kaynaklar dengeli bir paydır; miktarı kaşıkla ölçmek dengeyi korur.',
    cip: ['Zeytinyağı sağlıklı mı?', 'Kuruyemiş kilo aldırır mı?'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Fats and Cholesterol; FAO 2003 enerji katsayıları' },
  { id: 'kizartma-firin', alan: 'beslenme', k: [['kizartma yerine', 12], ['kizartma mi firin', 12], ['hava fritoz', 12], ['airfryer', 10], ['air fryer', 12], ['kizartmayi azalt', 12], ['yagda kizartma', 10]],
    c: (h) => { const a = h.b('patates-kizartmasi'), b = h.b('firin-patates'); return `Kızartmada yiyecek yağı emer: ${a.por.toLocaleLowerCase('tr')} patates kızartması yaklaşık ${h.kcal(a.k)}, ${b.por.toLocaleLowerCase('tr')} az yağlı fırın patates ${h.kcal(b.k)}. Fırın, ızgara, haşlama ve hava fritözü aynı tadı çok daha az yağla verir. Kızartmayı tamamen yasaklamak yerine ara sıra ve küçük porsiyon yemek yeter.`; },
    cip: ['Kızartma dersi', 'Zeytinyağı sağlıklı mı?'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Types of Fat; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'karb-kilo', alan: 'mit', k: [['karbonhidrat kilo aldir', 17], ['karbonhidrat sismanlatir', 17], ['karbonhidrat zararli', 16], ['karbonhidrat dusman', 16], ['karbonhidrat kilo', 16]],
    c: 'Karbonhidrat tek başına kilo aldırmaz; fazla kalori aldırır. Bulgur, yulaf, tam buğday, baklagil, sebze ve meyve gibi lifli karbonhidratlar tok tutar ve enerjinin ana kaynağıdır. Dikkat edilecek olan şekerli içecekler, beyaz un ve büyük porsiyonlar.',
    ky: 'Karbonhidrat vücudun ana enerji kaynağıdır. Bulgur, yulaf, tam buğday, baklagil, sebze ve meyve gibi lifli olanlar tok tutar; şekerli içecekleri ve beyaz unu az tutmak dengeyi korur.',
    cip: ['Karbonhidratı kesmeli miyim?', 'Glisemik indeks nedir?'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Carbohydrates; Gardner CD ve ark., JAMA 2018;319:667 (DIETFITS)' },
  { id: 'karb-kes', alan: 'mit', k: [['karbonhidrati kes', 17], ['karbonhidratsiz', 17], ['ketojenik', 12], ['keto diyet', 12], ['keto', 8], ['dusuk karbonhidrat', 17], ['karbonhidrat yemesem', 17], ['karbonhidrat birak', 17]],
    c: 'Karbonhidratı kesen diyetler ilk haftalarda tartıda hızlı düşüş gösterir, ama bunun bir kısmı sudur. Kalori ve protein aynı tutulduğunda düşük karbonhidrat ile düşük yağ arasında bir yılda kilo kaybı benzer çıkmıştır. Sürdürebileceğin düzen en iyisidir; Kiloa karbonhidratı yasaklamaz.',
    ky: 'Hamilelikte ve emzirirken karbonhidratı kesen diyetler önerilmez; bu dönemde beslenmeni doktorunla planlamak en doğrusu.',
    cip: ['Karbonhidrat kilo aldırır mı?', 'Neden ilk hafta hızlı veriyorum?'], kaynak: 'Gardner CD ve ark., JAMA 2018;319:667 (DIETFITS); Harvard T.H. Chan, The Nutrition Source: Carbohydrates' },
  { id: 'karb-basit', alan: 'beslenme', k: [['basit karbonhidrat', 24], ['kompleks karbonhidrat', 24], ['rafine karbonhidrat', 24], ['beyaz un', 10], ['rafine un', 10], ['iyi karbonhidrat', 18], ['kotu karbonhidrat', 18]],
    c: 'Basit ya da rafine karbonhidrat (şeker, beyaz un, beyaz ekmek, şekerli içecek) çabuk sindirilir, kan şekerini hızla yükseltir ve çabuk acıktırır. Kompleks ve lifli olanlar (bulgur, yulaf, baklagil, tam buğday) yavaş sindirilir, daha uzun tok tutar. Ekmek ve pilavda tam tahıllı seçmek kolay bir değişiklik.',
    cip: ['Glisemik indeks nedir?', 'Tam tahıl nedir?'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Carbohydrates and Blood Sugar' },
  { id: 'glisemik', alan: 'beslenme', k: ['glisemik indeks', 'glisemik', 'glisemik yuk', 'kan sekerini yukselten', 'kan sekeri yukselt', 'insulin direnci beslenme'],
    c: 'Glisemik indeks, bir yiyeceğin kan şekerini ne kadar çabuk yükselttiğini gösterir; glisemik yük ise porsiyonu da hesaba katar. Lifli, proteinli ve yağlı yiyecekler birlikte yenince kan şekeri daha yavaş yükselir. Diyabetin ya da insülin direncin varsa beslenmeni doktorun ve diyetisyeninle planla.',
    cip: ['Diyabette nasıl beslenmeli?', 'Basit karbonhidrat nedir?'], tibbi: true, kaynak: 'Harvard Health Publishing, Glycemic index and glycemic load; The University of Sydney, Glycemic Index Database' },
  { id: 'tam-tahil', alan: 'beslenme', k: ['tam tahil', 'tam bugday nedir', 'tam bugday ekmegi', 'kepekli ekmek', 'cavdar ekmegi', 'esmer ekmek', 'tam tahilli'],
    c: (h) => { const b = h.b('beyaz-ekmek'), t = h.b('tam-bugday-ekmek'); return `Tam tahıl, kepeği ve özüyle öğütülmüş tahıldır; lifi, vitamini ve minerali daha fazladır. Kiloa'daki değerlere göre 100 g beyaz ekmekte ${h.bir(b.l / b.g * 100)} g, tam buğday ekmeğinde ${h.bir(t.l / t.g * 100)} g lif var. Etikette ilk malzemenin "tam buğday unu" olmasına bak; rengi koyu diye her ekmek tam tahıllı değildir.`; },
    cip: ['Ekmek kilo aldırır mı?', 'Lif ne işe yarar?'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Whole Grains; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'el-olcusu', alan: 'beslenme', k: [['el olcusu', 12], ['avuc ici', 10], ['porsiyonu gozle', 12], ['tartisiz porsiyon', 12], ['porsiyon nasil anlarim', 13], ['porsiyon ne kadar', 11], ['bir porsiyon ne kadar', 13]],
    c: 'Mutfak tartısı olmadan elinle ölçebilirsin: et, tavuk ya da balık için avuç içi kadar; pilav, makarna ya da sebze için yumruk kadar; kuruyemiş ve meyve için bir avuç; yağ ve fıstık ezmesi için başparmak kadar. Elin vücuduna göre olduğu için porsiyon da sana göre ölçeklenir. Öğün eklerken ev ölçülerini de seçebilirsin.',
    cip: ['Tabak modeli nedir?', 'Öğün nasıl eklenir?'], e: 'ogunEkle', kaynak: 'Harvard T.H. Chan, Healthy Eating Plate; TÜBER 2022 porsiyon ölçüleri; Kiloa el ölçüsü rehberi' },
  { id: 'tabak-modeli', alan: 'beslenme', k: [['tabak modeli', 13], ['saglikli tabak', 13], ['tabagimi nasil', 12], ['tabak nasil olmali', 13], ['yarim tabak sebze', 13], ['dengeli tabak', 12], ['dengeli ogun', 10]],
    c: 'Dengeli tabak için tabağın yarısını sebze ya da salatayla, çeyreğini protein (et, tavuk, balık, yumurta, baklagil), çeyreğini tahılla (bulgur, tam buğday, pilav) doldur. Yanına bir kase yoğurt ya da ayran ve su ekle. Bu düzen hesap yapmadan hem doyurur hem de kaloriyi dengede tutar.',
    cip: ['El ölçüsü nedir?', 'Ne pişireyim?'], kaynak: 'TÜBER 2022, Türkiye Beslenme Rehberi (Sağlıklı Tabak); Harvard T.H. Chan, Healthy Eating Plate' },
  { id: 'kucuk-tabak', alan: 'beslenme', k: [['kucuk tabak', 12], ['tabak boyu', 12], ['buyuk tabak', 11], ['tabakta birak', 17], ['tabagi bitir', 17]],
    c: 'Daha küçük tabak ve kase kullanmak porsiyonu fark ettirmeden küçültür. "Tabağı bitirmek zorundayım" düşüncesi yerine önce az koy, istersen sonra ekle. Yemekten önce bir bardak su ve bir kase salata da doygunluğu artırır.',
    cip: ['El ölçüsü nedir?', 'Yavaş yemek işe yarar mı?'], kaynak: 'Harvard Health Publishing, Portion control; NIH NHLBI, Portion Distortion' },
  { id: 'yavas-yeme', alan: 'beslenme', k: [['yavas yemek', 12], ['hizli yemek yiyorum', 13], ['hizli yiyorum', 12], ['cabuk yiyorum', 12], ['doydugumu anlamiyorum', 13], ['tokluk hissi', 11], ['cignemek', 8]],
    c: (h) => `Tokluk sinyalinin beyne ulaşması yaklaşık ${h.KL.tokluk.deger} dakika sürer; hızlı yiyince doyduğunu anlamadan fazlasını yersin. Lokmalar arasında çatalı bırak, iyi çiğne, telefonu ve televizyonu kapat. Tabağının yarısına gelince kısa bir mola verip ne kadar aç olduğunu sor.`,
    cip: ['Küçük tabak işe yarar mı?', 'Sürekli acıkıyorum'], kaynak: KILAVUZ.tokluk.kaynak },
  { id: 'ogun-sayisi', alan: 'mit', k: [['gunde kac ogun', 13], ['ogun sayisi', 12], ['az az sik sik', 13], ['sik sik yemek', 12], ['iki ogun', 10], ['uc ogun', 10], ['alti ogun', 10]],
    c: 'Öğün sayısının kilo kaybına doğrudan etkisi yoktur; önemli olan günün toplamı. "Az az sık sık" kimine iyi gelir, kimi üç öğünde daha rahat eder. Seni gün içinde en az zorlayan ve açlık krizine sokmayan düzeni seç.',
    ky: 'Öğün sayısı kişiye göre değişir; hamilelikte ve emzirirken öğün atlamamak ve acıkınca beklememek önerilir. Kendine uyan düzeni doktorunla konuşabilirsin.',
    cip: ['Kahvaltı yapmazsam olur mu?', 'Ara öğün fikri'], kaynak: 'Schoenfeld BJ ve ark., Nutr Rev 2015;73:69 (öğün sıklığı meta-analizi); Harvard T.H. Chan, The Nutrition Source' },
  { id: 'kahvalti-atla', alan: 'mit', k: [['kahvalti atla', 17], ['kahvalti kilo', 17], ['kahvalti yapmazsam', 13], ['kahvalti yapmamak', 13], ['kahvalti sart', 12], ['kahvalti onemli', 12], ['kahvaltisiz', 10], ['kahvalti etmiyorum', 12]],
    c: 'Kahvaltı yapmak kendi başına kilo verdirmez, atlamak da kilo aldırmaz; araştırmalarda belirgin fark bulunmadı. Önemli olan, kahvaltıyı atladığında öğlen ya da akşam fazla yememek. Sabah aç değilsen zorlama; acıkıyorsan yumurta, peynir ya da yoğurtlu proteinli bir kahvaltı seni öğlene kadar tutar.',
    ky: 'Hamilelikte ve emzirirken öğün atlamak önerilmez; sabah iştahın azsa küçük ama besleyici bir kahvaltı (yoğurt, yumurta, peynir, meyve) iyi gelir. Doktorun bu konuda sana özel öneri verebilir.',
    cip: ['Tok tutan kahvaltı?', 'Günde kaç öğün?'], kaynak: 'Sievert K ve ark., BMJ 2019;364:l42 (kahvaltı ve kilo meta-analizi)' },
  { id: 'sebze-meyve', alan: 'beslenme', k: [['gunde kac porsiyon meyve', 14], ['gunde ne kadar sebze', 14], ['sebze meyve ne kadar', 13], ['bes porsiyon', 12], ['gunde kac meyve', 13], ['ne kadar meyve', 11]],
    c: (h) => `DSÖ günde en az ${h.KL.sebzeMeyve.deger} g sebze ve meyve önerir; bu kabaca beş avuç demektir. Sebzeyi meyveden fazla tutmak kaloriyi düşük, lifi yüksek tutar. Patates ve tatlı patates bu sayıya girmez.`,
    cip: ['Meyve şekeri zararlı mı?', 'Tabak modeli nedir?'], kaynak: KILAVUZ.sebzeMeyve.kaynak },
  { id: 'd-vitamini', alan: 'beslenme', k: ['d vitamini', 'd vitamin', 'gunes vitamini', 'd3'],
    c: 'D vitamini kemik ve kas sağlığı için gereklidir; en çok güneş ışığıyla deride yapılır, besinlerde az bulunur (yağlı balık, yumurta sarısı). Türkiye\'de özellikle kışın ve kapalı giyinenlerde eksiklik yaygındır. Takviye almadan önce kan düzeyine baktır; dozu doktorun belirler.',
    cip: ['Vitamin hapı almalı mıyım?', 'Kalsiyum nereden alınır?'], tibbi: true, kaynak: 'NIH ODS, Vitamin D Fact Sheet for Health Professionals' },
  { id: 'b12', alan: 'beslenme', k: [['b12', 9], ['b 12', 9], ['kobalamin', 9]],
    c: 'B12 vitamini sinir sistemi ve kan yapımı için gereklidir; yalnızca hayvansal yiyeceklerde (et, balık, yumurta, süt ürünleri) bulunur. Tamamen bitkisel beslenenler, yaşlılar ve bazı mide ilaçlarını kullananlar risk altındadır. Halsizlik ya da uyuşma varsa kan değerini doktoruna ölçtür.',
    cip: ['Bitkisel protein kaynakları', 'Demir eksikliği'], tibbi: true, kaynak: 'NIH ODS, Vitamin B12 Fact Sheet' },
  { id: 'demir', alan: 'beslenme', k: ['demir eksik', 'demir eksikligi', 'demir emilim', 'demir nereden', 'kansizlik beslenme', 'demirli yiyecek'],
    c: 'Demir kırmızı et, ciğer, baklagil, ıspanak ve kuru meyvede bulunur; bitkisel demir C vitaminiyle (limon, biber, portakal) birlikte daha iyi emilir. Yemekle birlikte içilen çay ve kahve emilimi azaltır, bu yüzden onları öğünden bir süre sonra iç. Kansızlık şüphen varsa kendi başına ilaç alma, doktoruna kan tahlili yaptır.',
    cip: ['B12 vitamini nedir?', 'Çay demir emilimini azaltır mı?'], tibbi: true, kaynak: 'NIH ODS, Iron Fact Sheet for Consumers' },
  { id: 'kalsiyum', alan: 'beslenme', k: ['kalsiyum', 'kalsiyum nereden', 'kemik sagligi beslenme', 'kemik erimesi beslenme', 'sut icmiyorum'],
    c: 'Kalsiyumun en kolay kaynakları süt, yoğurt, ayran, peynir ve kefirdir; susam, badem, kuru incir ve yeşil yapraklı sebzelerde de bulunur. Kemik için D vitamini ve hareket de en az kalsiyum kadar önemlidir. Takviyeyi doktorun önermeden alma.',
    cip: ['D vitamini neden önemli?', 'Süt ürünleri neden önemli?'], tibbi: true, kaynak: 'NIH ODS, Calcium Fact Sheet for Consumers' },
  { id: 'multivitamin', alan: 'beslenme', k: [['vitamin hapi', 13], ['multivitamin', 13], ['vitamin takviyesi', 13], ['vitamin almali', 13], ['takviye almali', 13], ['diyet yaparken vitamin', 13]],
    c: 'Çeşitli beslenen sağlıklı biri için multivitamin genellikle gerekmez; sebze, meyve, tahıl, süt ürünü ve protein çeşitliliği ihtiyacı karşılar. Bazı durumlarda (hamilelik, ileri yaş, tamamen bitkisel beslenme, belirli eksiklikler) takviye gerekebilir. Hangisinin, ne kadar alınacağına kan değerlerine bakarak doktorun karar vermeli.',
    cip: ['D vitamini neden önemli?', 'Demir eksikliği'], tibbi: true, kaynak: 'NIH ODS, Multivitamin/mineral Supplements Fact Sheet' },
  { id: 'kirmizi-et', alan: 'beslenme', k: [['kirmizi et', 11], ['kirmizi et zararli', 13], ['haftada kac kez et', 13], ['et ne kadar', 10], ['dana eti', 8], ['kuzu eti', 8]],
    c: (h) => `Kırmızı et iyi bir protein, demir ve B12 kaynağıdır; ama çok yemek bağırsak kanseri riskiyle ilişkilidir. Dünya Kanser Araştırma Fonu haftada en çok ${h.KL.kirmiziEt.deger}–${h.KL.kirmiziEt.ust} g pişmiş kırmızı et önerir. Haftanın diğer günlerinde tavuk, balık, yumurta ve baklagille çeşitlendir.`,
    cip: ['İşlenmiş et zararlı mı?', 'Haftada kaç kez balık?'], kaynak: KILAVUZ.kirmiziEt.kaynak },
  { id: 'islenmis-et', alan: 'beslenme', k: ['islenmis et', 'sucuk zararli', 'salam sosis', 'sarkuteri', 'pastirma zararli', 'sucuk salam'],
    c: 'Sucuk, salam, sosis ve pastırma gibi işlenmiş etler Dünya Sağlık Örgütü\'nün kanser araştırma ajansınca kanser riskini artıranlar arasında sayılır; ayrıca çok tuzlu ve yağlıdır. Yasak değil ama günlük değil, ara sıra ve az yemek doğru. Kahvaltıda yerine yumurta, peynir ya da hindi göğsü düşünebilirsin.',
    cip: ['Kırmızı et zararlı mı?', 'Gizli tuz nerede?'], kaynak: 'IARC Monographs Vol. 114 (2015), Red meat and processed meat; WCRF/AICR 2018' },
  { id: 'balik', alan: 'beslenme', k: [['haftada kac kez balik', 14], ['balik ne siklikla', 13], ['balik yemeli', 12], ['balik faydasi', 12], ['balik cıva', 12], ['balik civa', 12], ['balik yemiyorum', 12]],
    c: (h) => `Balık hem protein hem kalp dostu omega-3 kaynağıdır; haftada ${h.KL.balik.deger} kez, tercihen hamsi, sardalya, uskumru, somon gibi yağlı balık önerilir. Izgara, buğulama ya da fırın, kızartmadan çok daha az yağlıdır. Balık sevmiyorsan ceviz ve baklagil iyi destek olur.`,
    cip: ['Omega 3 nedir?', 'Kırmızı et zararlı mı?'], kaynak: KILAVUZ.balik.kaynak + '; TÜBER 2022' },
  { id: 'sut-urunleri', alan: 'beslenme', k: [['sut urunleri', 12], ['yogurt faydasi', 12], ['yogurt saglikli', 12], ['sut icmeli', 11], ['sut ne kadar', 10], ['yogurt ne kadar', 11], ['yogurt yemeli', 11]],
    c: 'Süt, yoğurt, ayran, kefir ve peynir kalsiyum ve proteinin kolay kaynaklarıdır; Türkiye Beslenme Rehberi her gün süt grubundan yemeyi önerir. Kilo verirken yarım yağlı süt ve yoğurt kaloriyi düşürür, proteini korur. Peynirde tuz ve yağ yüksek olabilir; bir iki dilim yeterli.',
    ky: 'Süt, yoğurt, ayran, kefir ve peynir kalsiyum ve proteinin kolay kaynaklarıdır; Türkiye Beslenme Rehberi her gün süt grubundan yemeyi önerir. Peynirde tuz yüksek olabilir; bir iki dilim yeterli.',
    cip: ['Kalsiyum nereden alınır?', 'Probiyotik nedir?'], kaynak: 'TÜBER 2022, Türkiye Beslenme Rehberi; Harvard T.H. Chan, The Nutrition Source: Calcium' },
  { id: 'probiyotik', alan: 'beslenme', k: ['probiyotik', 'kefir faydasi', 'bagirsak florasi', 'bagirsak sagligi', 'prebiyotik', 'bagirsak bakterileri'],
    c: 'Probiyotikler yoğurt, kefir ve turşu gibi fermente yiyeceklerde bulunan yararlı mikroorganizmalardır; prebiyotik ise onları besleyen liftir (sebze, baklagil, yulaf). Fermente yiyecekleri ve lifi beslenmene katmak bağırsak dostudur. Probiyotik hapların mucizevi bir etkisine dair güçlü kanıt yoktur; takviye için doktoruna danış.',
    cip: ['Lif ne işe yarar?', 'Süt ürünleri neden önemli?'], kaynak: 'NIH NCCIH, Probiotics: What You Need To Know' },
  { id: 'baklagil', alan: 'beslenme', k: [['baklagil', 10], ['baklagiller', 10], ['kuru baklagil', 12], ['nohut mercimek faydasi', 13], ['baklagil kilo', 12], ['fasulye faydasi', 12]],
    c: 'Mercimek, nohut, kuru fasulye ve barbunya hem protein hem lif içerir; bu ikili onları en tok tutan yiyeceklerden biri yapar. Ucuzdur, uzun saklanır ve et yerine kullanılabilir. Haftada birkaç kez baklagil yemeği tabağı hem doyurur hem bütçeyi korur.',
    cip: ['Bitkisel protein kaynakları', 'Lif gaz yapar mı?'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Legumes and Pulses; TÜBER 2022' },
  { id: 'kuruyemis', alan: 'beslenme', k: [['kuruyemis kilo', 13], ['kuruyemis saglikli', 12], ['ceviz badem faydasi', 13], ['kuruyemis ne kadar', 13], ['gunde kac ceviz', 13], ['cekirdek kilo', 12], ['kuruyemis yemeli', 12]],
    c: (h) => `Kuruyemiş kalp dostu yağ, protein ve lif içerir ama kalorisi yoğundur: ${h.pk('karisik-kuruyemis')}. Bir avuç (çiğ, tuzsuz) iyi bir ara öğündür; paketi elinde yemek yerine kaseye koy. Tuzlu ve kavrulmuş olanlarda tuz yüksektir.`,
    cip: ['Ara öğün fikri', 'Zeytinyağı sağlıklı mı?'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Nuts; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  // Etiket okuma
  { id: 'etiket-oku', alan: 'etiket', k: [['etiket nasil okunur', 14], ['besin etiketi', 12], ['etiket okuma', 12], ['etikete nasil bak', 13], ['paketin arkasi', 12], ['besin degeri tablosu', 13], ['etikette neye bak', 13]],
    c: 'Etikette önce 100 g (içecekte 100 ml) sütununa bak; ürünleri karşılaştırmanın en adil yolu budur. Sonra kalori, şeker, doymuş yağ ve tuz satırlarını oku, en son içindekiler listesine göz at. Paketin ön yüzündeki "doğal", "fit" gibi sözler değil, arkadaki tablo belirleyicidir.',
    cip: ['Etiketteki porsiyon ne demek?', 'Şekerin başka adları'], kaynak: 'Türk Gıda Kodeksi Gıda Etiketleme ve Tüketicileri Bilgilendirme Yönetmeliği (2017); FDA, How to Understand and Use the Nutrition Facts Label' },
  { id: 'etiket-porsiyon', alan: 'etiket', k: [['etiketteki porsiyon', 13], ['paket kac porsiyon', 13], ['porsiyon basina', 11], ['bir paket kac kalori', 13], ['paketin tamami', 12], ['100 gramda', 11]],
    c: 'Etiketteki "porsiyon başına" değer, üreticinin seçtiği bir miktardır; paketin tamamı çoğu zaman birkaç porsiyon eder. Toplamı bulmak için 100 g değerini paketin gramıyla oranla ya da porsiyon sayısıyla çarp. Barkodu okutarak eklersen Kiloa gramı senin yerine hesaplar.',
    cip: ['Etiket nasıl okunur?', 'Öğün nasıl eklenir?'], e: 'ogunEkle', kaynak: 'Türk Gıda Kodeksi Gıda Etiketleme ve Tüketicileri Bilgilendirme Yönetmeliği (2017); FDA, Nutrition Facts Label' },
  { id: 'etiket-light', alan: 'etiket', k: [['light urun', 12], ['diyet urun', 12], ['light mi', 9], ['yagi azaltilmis', 12], ['sekersiz yazan', 12], ['fit urun', 10], ['glutensiz urun', 10]],
    c: '"Light" ya da "azaltılmış" yazan ürün, aynı ürünün normal hâline göre belirli oranda az yağ, şeker ya da kalori içermelidir; ama yine de kalorisiz değildir. Yağı azaltılmış bazı ürünlere tat için şeker eklenebilir. Etiketteki 100 g değerini normaliyle karşılaştırmadan karar verme.',
    cip: ['Etiket nasıl okunur?', 'Glutensiz zayıflatır mı?'], kaynak: 'Türk Gıda Kodeksi Beslenme ve Sağlık Beyanları Yönetmeliği; AB 1924/2006 beslenme beyanları tüzüğü' },
  { id: 'etiket-icindekiler', alan: 'etiket', k: [['icindekiler listesi', 13], ['icindekiler sirasi', 13], ['katki madde', 12], ['e kodlari', 12], ['koruyucu madde', 12], ['icindekiler', 9]],
    c: 'İçindekiler listesi miktara göre çoktan aza sıralanır; ilk üç malzeme ürünün çoğunu oluşturur. İlk sıralarda şeker, şurup ya da yağ varsa ürün o yönden yoğundur. Kısa ve tanıdık malzemeli liste genelde daha az işlenmiş bir ürünü gösterir; izinli katkı maddeleri ise güvenlik değerlendirmesinden geçmiştir.',
    cip: ['Şekerin başka adları', 'Etiket nasıl okunur?'], kaynak: 'Türk Gıda Kodeksi Gıda Etiketleme ve Tüketicileri Bilgilendirme Yönetmeliği (2017); EFSA, Food additives' },
  { id: 'etiket-sodyum', alan: 'etiket', k: [['etikette sodyum', 13], ['etikette tuz', 13], ['sodyumu tuza cevir', 14], ['sodyum tuz farki', 13], ['sodyum ile tuz', 12]],
    c: (h) => `Etikette bazen tuz, bazen sodyum yazar: tuz miktarı sodyumun yaklaşık ${h.iki(h.KL.tuzCarpan.deger)} katıdır. Günlük en çok ${h.KL.tuz.deger} g tuz önerildiği için, tek üründe bunun büyük kısmı varsa o gün diğer tuzlu yiyecekleri azalt. 100 g'da tuzu yüksek ürünler genelde peynir, zeytin, salamura, cips ve hazır çorbadır.`,
    cip: ['Gizli tuz nerede?', 'Sodyum ne kadar?'], kaynak: KILAVUZ.tuzCarpan.kaynak + '; ' + KILAVUZ.tuz.kaynak },
  // Alışveriş
  { id: 'alisveris-ipucu', alan: 'alisveris', k: [['markette nelere dikkat', 14], ['market alisverisi ipucu', 14], ['saglikli alisveris', 13], ['alisveriste nelere dikkat', 14], ['markette ne alayim saglikli', 14], ['alisveris yaparken', 12]],
    c: 'Markete listeyle git ve listeye sadık kal; reyonlarda dolaştıkça plansız ürün sepete girer. Sepetin çoğunu sebze, meyve, süt ürünleri, yumurta, baklagil ve tam tahıl oluştursun. Paketli ürünlerde etiketteki 100 g değerlerini karşılaştır.',
    cip: ['Alışveriş listesi', 'Etiket nasıl okunur?'], kaynak: 'USDA MyPlate, Healthy Eating on a Budget; NHS Better Health, Healthier food swaps' },
  { id: 'alisveris-ac', alan: 'alisveris', k: [['ac karnina alisveris', 14], ['ac markete', 13], ['ac alisverise', 13], ['acken market', 13]],
    c: 'Aç karnına markete gitmek plansız ve atıştırmalık ürün almayı kolaylaştırır. Alışverişten önce küçük bir ara öğün yap ya da tok olduğun bir saati seç. Listeyle gitmek bu etkiyi büyük ölçüde azaltır.',
    cip: ['Alışveriş listesi', 'Markette nelere dikkat etmeliyim?'], kaynak: 'NHS Better Health, Healthier food swaps; USDA MyPlate, Shop Simple' },
  { id: 'mevsim', alan: 'alisveris', k: [['mevsiminde', 10], ['mevsim sebze', 12], ['mevsim meyve', 12], ['kisin hangi sebze', 13], ['yazin hangi meyve', 13], ['turfanda', 10]],
    c: 'Mevsiminde alınan sebze ve meyve hem daha lezzetli hem daha ucuzdur. Kışın lahana, pırasa, ıspanak, karnabahar, havuç, portakal ve mandalina; yazın domates, biber, kabak, fasulye, karpuz ve şeftali bol bulunur. Mevsim dışı ürün yerine dondurulmuş sebze de iyi bir seçenektir.',
    cip: ['Dondurulmuş sebze sağlıklı mı?', 'Ucuz ve sağlıklı beslenme'], kaynak: 'TÜBER 2022, Türkiye Beslenme Rehberi; FAO, Fruit and vegetables for health' },
  { id: 'dondurulmus', alan: 'alisveris', k: [['dondurulmus sebze', 13], ['donuk sebze', 12], ['konserve sebze', 12], ['konserve saglikli', 12], ['dondurulmus meyve', 13]],
    c: 'Dondurulmuş sebze ve meyve, toplandıktan kısa süre sonra dondurulduğu için besin değerini büyük ölçüde korur ve pratiktir. Konservelerde tuz ve şeker eklenmiş olabilir; etikete bak, gerekirse süzüp yıka. Sos ya da kızartma hazırlığı eklenmiş donuk ürünler ayrı bir kategoridir.',
    cip: ['Mevsim sebzeleri', 'Etiket nasıl okunur?'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Vegetables and Fruits; USDA MyPlate' },
  { id: 'ucuz-saglikli', alan: 'alisveris', k: [['ucuz saglikli', 13], ['butce dostu', 12], ['saglikli beslenmek pahali', 14], ['ekonomik beslenme', 13], ['az parayla saglikli', 14], ['pahali saglikli', 12]],
    c: 'Sağlıklı beslenmek pahalı olmak zorunda değil: mercimek, nohut, bulgur, yulaf, yumurta, yoğurt, mevsim sebzesi ve dondurulmuş sebze hem ucuz hem besleyicidir. Haftalık menü yapıp listeyle alışveriş etmek israfı azaltır. Toplu pişirip dolapta saklamak da hem para hem zaman kazandırır.',
    cip: ['Yarının menüsü', 'Baklagiller neden önemli?'], kaynak: 'USDA MyPlate, Healthy Eating on a Budget; TÜBER 2022' },
  { id: 'evde-bulundur', alan: 'alisveris', k: [['evde ne bulundur', 13], ['mutfakta ne olsun', 13], ['dolapta ne bulunsun', 13], ['saglikli atistirmalik bulundur', 14], ['evde hazir olsun', 12]],
    c: 'Evde hep hazır tutabileceğin kolay şeyler: yumurta, yoğurt, peynir, ton balığı, baklagil, bulgur, yulaf, dondurulmuş sebze, mevsim meyvesi ve bir kavanoz çiğ kuruyemiş. Göz önünde meyve, dolapta doğranmış sebze olsun; atıştırmalıkları görünmeyen bir rafa kaldır. Elinin altında sağlıklı seçenek olunca karar vermek kolaylaşır.',
    cip: ['Ara öğün fikri', 'Ucuz ve sağlıklı beslenme'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Healthy Eating Plate; USDA MyPlate' },
];
// ---------- 8. Konular: Türk mutfağı, içecekler, su, dışarıda yemek ----------
const HSGM_RAMAZAN = 'T.C. Sağlık Bakanlığı Halk Sağlığı Genel Müdürlüğü, Ramazan ayında beslenme önerileri; TÜBER 2022';
const K_MUTFAK = [
  { id: 'ekmek-kilo', alan: 'mutfak', k: [['ekmek kilo aldir', 15], ['ekmek sismanlatir', 15], ['ekmek yemeli miyim', 14], ['ekmek yemek kilo', 14], ['ekmek zararli', 14], ['ekmeksiz', 10], ['ekmegi birak', 14]],
    c: (h) => `Ekmek tek başına kilo aldırmaz; önemli olan kaç dilim yendiği. ${buyuk(h.pk('beyaz-ekmek'))}; sofrada farkında olmadan dört beş dilim yenince toplam çabuk büyür. Ekmeği bırakmak yerine dilimi sayılı tut, mümkünse tam buğday ya da çavdar seç.`,
    cip: ['Tam tahıl nedir?', 'Ekmeği nasıl azaltırım?'], kaynak: 'TÜBER 2022, Türkiye Beslenme Rehberi; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'ekmek-azalt', alan: 'mutfak', k: [['ekmegi nasil azalt', 15], ['ekmeksiz yapamiyorum', 15], ['ekmeksiz doymuyorum', 15], ['ekmek yemeden doy', 15], ['cok ekmek yiyorum', 15], ['ekmek bagimli', 14]],
    c: 'Ekmeği azaltmanın kolay yolu, dilimi baştan tabağına koymak ve sepeti sofradan kaldırmak. Önce çorba ya da salatayla başla; yemeğin yanına bulgur ya da pilav varsa ekmeği o öğün atla. Tok tutması için ekmeği yumurta, peynir ya da baklagille birlikte ye.',
    cip: ['Ekmek kilo aldırır mı?', 'Çorba tok tutar mı?'], kaynak: 'TÜBER 2022, Türkiye Beslenme Rehberi; NIH NHLBI, Portion Distortion' },
  { id: 'cay-seker', alan: 'mutfak', k: [['caya seker', 15], ['cayi sekerli', 15], ['caydaki seker', 15], ['sekerli cay', 14], ['cayi sekersiz', 15], ['cay sekeri', 14], ['kac kup seker', 14]],
    c: (h) => { const s = h.b('seker'); return `Bir küp şeker yaklaşık ${h.kcal(s.k)}; günde altı bardak çaya ikişer küp koyunca bu bir öğün ara atıştırması kadar eder. Şekeri bir anda kesmek zor gelirse her hafta yarım küp azalt; damak tadı birkaç haftada alışır. Tatlıyı çayın yanına değil, ayrı ve planlı bir zamana koymak da işe yarar.`; },
    cip: ['Günde ne kadar şeker?', 'Günde kaç bardak çay?'], kaynak: KILAVUZ.serbestSeker.kaynak + '; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'pilav', alan: 'mutfak', k: [['pilav kilo aldir', 15], ['pilav yiyebilir miyim', 15], ['pilav yemeli miyim', 15], ['pilav sismanlatir', 15], ['pilavi birak', 14], ['pilav ne kadar', 13]],
    c: (h) => `Pilav yasak değil; porsiyonu yumruk kadar tutmak yeterli. ${buyuk(h.pk('pirinc-pilavi'))}, ${h.pk('bulgur-pilavi')}; bulgurun lifi daha fazla olduğu için daha uzun tok tutar. Pilavı kuru baklagil ya da sebze yemeğiyle tabağın çeyreğine koy.`,
    cip: ['Bulgur mu pirinç mi?', 'Tabak modeli nedir?'], kaynak: 'TÜBER 2022, Türkiye Beslenme Rehberi; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'borek', alan: 'mutfak', k: [['borek yiyebilir', 15], ['borek kilo', 14], ['borek yemeli', 14], ['hamur isi', 12], ['pogaca acma', 13], ['hamur isleri', 12], ['borek sever', 13]],
    c: (h) => `Börek ve hamur işleri yağ ile hamurun birleşimi olduğu için küçük dilimde bile kalorisi yüksek: ${h.pk('ispanakli-borek')}. Yasak değil; küçük bir dilimi yanına salata ve ayranla, haftada birkaç kez yemek dengeyi bozmaz. Evde yaparken yufkaya yağ yerine yoğurtlu sos sürmek kaloriyi azaltır.`,
    cip: ['Simit sağlıklı mı?', 'Tok tutan kahvaltı?'], kaynak: 'TÜBER 2022, Türkiye Beslenme Rehberi; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'simit', alan: 'mutfak', k: [['simit saglikli', 15], ['simit kilo', 14], ['simit yiyebilir', 15], ['simit yemeli', 14], ['simit kahvalti', 13]],
    c: (h) => `${buyuk(h.pk('simit'))}; yani tek başına küçük bir öğün kadar. Simidi yarım yiyip yanına peynir, yumurta ve domates eklersen daha uzun tok tutarsın. Şekerli çay yerine sade çay ya da ayran seçmek de farkı büyütür.`,
    cip: ['Tok tutan kahvaltı?', 'Simit mi poğaça mı?'], kaynak: 'Besin değerleri Kiloa besin listesi (TürKomp, USDA); TÜBER 2022' },
  { id: 'kahvalti-turk', alan: 'mutfak', k: [['serpme kahvalti', 15], ['turk kahvaltisi', 15], ['pazar kahvaltisi', 15], ['kahvaltiyi hafiflet', 15], ['brunch', 12], ['kahvalti sofrasi', 14]],
    c: 'Türk kahvaltısı protein ve sebze bakımından zengindir; kaloriyi büyüten ekmek, kızartma, reçel, bal ve tereyağıdır. Tabağına önce yumurta, peynir, domates, salatalık ve yeşillik koy; ekmeği sayılı dilimle, tatlıları bir tatlı kaşığıyla sınırla. Hafta sonu uzun kahvaltı yaptıysan öğle yemeğini hafif tut.',
    cip: ['Tok tutan kahvaltı?', 'Simit sağlıklı mı?'], kaynak: 'TÜBER 2022, Türkiye Beslenme Rehberi (kahvaltı önerileri)' },
  { id: 'zeytinyaglilar', alan: 'mutfak', k: [['zeytinyagli yemek', 15], ['zeytinyaglilar', 14], ['sebze yemegi kilo', 15], ['zeytinyagli diyete', 15], ['taze fasulye kilo', 14]],
    c: (h) => `Zeytinyağlı sebze yemekleri lifli ve besleyicidir; kalorisini belirleyen tencereye giren yağ. ${buyuk(h.pk('zeytinyagli-taze-fasulye'))}. Evde pişirirken yağı kaşıkla ölç, yanına yoğurt ve bir dilim ekmek ekleyince tam bir öğün olur.`,
    cip: ['Zeytinyağı sağlıklı mı?', 'Tabak modeli nedir?'], kaynak: 'TÜBER 2022, Türkiye Beslenme Rehberi; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'yemek-yag-azalt', alan: 'mutfak', k: [['yemege az yag', 15], ['daha az yagla', 18], ['yemekte yagi azalt', 15], ['tencereye ne kadar yag', 15], ['yagi olcerek', 14], ['yemeklerin yagi', 13]],
    c: (h) => `Yemeğin kalorisinin büyük kısmı tencereye dökülen yağdan gelir: ${h.pk('zeytinyagi', 1)}. Yağı şişeden dökmek yerine kaşıkla ölç; sebzeyi önce kendi suyunda ya da az suyla pişirip yağı sonra ekle. Teflon tava, fırın kâğıdı ve buğulama da aynı lezzeti daha az yağla verir.`,
    cip: ['Kızartma yerine ne yapabilirim?', 'Zeytinyağı sağlıklı mı?'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Types of Fat; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'corba', alan: 'mutfak', k: [['corba tok tutar', 15], ['corba icmek', 13], ['corba kilo', 14], ['corbayla basla', 15], ['corba diyete', 14], ['corba ic', 11]],
    c: (h) => `Yemeğe çorbayla başlamak midede yer kapladığı için öğünün geri kalanında daha az yemeye yardım eder. ${buyuk(h.pk('mercimek-corbasi'))}; mercimek ve sebze çorbaları hem doyurur hem hafiftir. Kremalı ve unlu çorbalarda kalori daha yüksektir.`,
    ky: (h) => `Yemeğe sıcak bir çorbayla başlamak doyurucu ve besleyicidir. ${buyuk(h.pk('mercimek-corbasi'))}; mercimek ve sebze çorbaları hem protein hem lif sağlar.`,
    cip: ['Tabak modeli nedir?', 'Baklagiller neden önemli?'], kaynak: 'Flood JE, Rolls BJ, Appetite 2007;49:626 (öğün öncesi çorba); besin değerleri Kiloa besin listesi' },
  { id: 'ramazan-iftar', alan: 'mutfak', k: [['iftarda', 13], ['iftarda ne', 15], ['iftar sofrasi', 15], ['iftarda nasil', 15], ['iftar yemegi', 14], ['iftarda cok yiyorum', 16], ['iftar', 9]],
    c: 'İftara su, hurma ya da zeytin ve bir kase çorbayla başla; sonra kısa bir ara verip ana yemeğe geç. Ana yemekte ızgara ya da sulu yemek, salata ve yoğurt tercih et; pide ve şerbetli tatlıyı küçük tut. İftar ile sahur arasında su içmeyi unutma.',
    ky: 'Hamilelik ve emzirme döneminde oruç, anne ve bebek için risk taşıyabileceğinden çoğu durumda önerilmez; kararı doktorunla birlikte ver. Sofrada çorba, sebze, yoğurt ve protein dengeli bir tabak oluşturur; su içmeyi unutma.',
    cip: ['Sahurda ne yemeli?', 'Ramazan tatlısı'], kaynak: HSGM_RAMAZAN },
  { id: 'ramazan-sahur', alan: 'mutfak', k: [['sahurda', 13], ['sahurda ne', 15], ['sahura kalk', 15], ['sahur yemegi', 14], ['sahurda tok', 16], ['sahur', 9]],
    c: 'Sahuru atlamamak gün boyu açlığı ve baş ağrısını azaltır. Yumurta, peynir, yoğurt, tam buğday ekmeği, sebze ve biraz kuruyemiş gibi protein ve lifli yiyecekler uzun tok tutar. Çok tuzlu yiyecekler (sucuk, salamura zeytin, turşu) gün içinde susatır.',
    ky: 'Hamilelik ve emzirme döneminde oruç, anne ve bebek için risk taşıyabileceğinden çoğu durumda önerilmez; kararı doktorunla birlikte ver. Sofrada çorba, sebze, yoğurt ve protein dengeli bir tabak oluşturur; su içmeyi unutma.',
    cip: ['İftarda nasıl beslenmeli?', 'Gizli tuz nerede?'], kaynak: HSGM_RAMAZAN },
  { id: 'ramazan-tatli', alan: 'mutfak', k: [['gullac', 12], ['ramazan tatlisi', 15], ['ramazan pidesi', 15], ['iftarda tatli', 16], ['pide kac dilim', 14]],
    c: (h) => `${buyuk(h.pk('pide-ekmegi', 1))}; sıcak pidenin yanında fark etmeden çok yenir. Tatlı istersen güllaç ya da sütlaç gibi sütlü tatlılar şerbetliye göre daha hafiftir; iftardan bir süre sonra küçük bir kase ye.`,
    ky: 'Hamilelik ve emzirme döneminde oruç, anne ve bebek için risk taşıyabileceğinden çoğu durumda önerilmez; kararı doktorunla birlikte ver. Sofrada çorba, sebze, yoğurt ve protein dengeli bir tabak oluşturur; su içmeyi unutma.',
    cip: ['İftarda nasıl beslenmeli?', 'Şerbetli mi sütlü tatlı mı?'], kaynak: HSGM_RAMAZAN + '; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'bayram', alan: 'mutfak', k: [['bayramda', 13], ['bayram tatli', 15], ['bayram ziyaret', 15], ['bayram sofrasi', 15], ['kurban bayrami', 13], ['seker bayrami', 13], ['bayramda kilo', 16]],
    c: 'Bayramda her evde ikram olur; her yerde bir tatlıyı küçük yemek ya da birini seçip ötekine teşekkür etmek yeter. Kurban etini kızartma yerine haşlama, fırın ya da ızgarayla pişir, yanına bol salata koy. Bir iki gün tartı yükselirse bu çoğunlukla tuz ve sudandır; normal düzenine dönmen yeterli.',
    cip: ['Misafirlikte ikramı nasıl geri çeviririm?', 'Tartı neden arttı?'], kaynak: 'TÜBER 2022, Türkiye Beslenme Rehberi; ' + KILAVUZ.tuz.kaynak },
  { id: 'serbetli-tatli', alan: 'mutfak', k: [['serbetli tatli', 15], ['sutlu tatli', 14], ['hangi tatli daha hafif', 16], ['en hafif tatli', 15], ['tatli yemek istiyorum hangi', 14]],
    c: (h) => `Şerbetli tatlılar hem şeker hem yağ bakımından yoğundur: ${h.pk('baklava')}. Sütlü tatlılar genelde daha hafiftir: ${h.pk('sutlac')}. Canın tatlı çektiyse küçük porsiyon seç, yavaş ve keyifle ye.`,
    cip: ['Canım tatlı çekti', 'Günde ne kadar şeker?'], kaynak: 'Besin değerleri Kiloa besin listesi (TürKomp, USDA); ' + KILAVUZ.serbestSeker.kaynak },
  { id: 'tursu-salamura', alan: 'mutfak', k: [['tursu', 9], ['tursu tuz', 15], ['salamura', 12], ['zeytin tuzu', 14], ['tursu suyu', 14], ['zeytin kilo', 14]],
    c: (h) => { const t = h.b('tursu'); return `Turşu ve salamura zeytin kalorisi düşük ama tuzu yüksek yiyeceklerdir; ${t.por.toLocaleLowerCase('tr')} turşuda yaklaşık ${h.sayi(t.s)} mg sodyum var. Tansiyonun yüksekse ya da tartıda su tutma fark ediyorsan miktarı azalt. Zeytini suda bekletmek tuzunu bir miktar düşürür.`; },
    cip: ['Gizli tuz nerede?', 'Tartı neden arttı?'], kaynak: KILAVUZ.tuz.kaynak + '; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'kuru-meyve', alan: 'mutfak', k: [['kuru meyve', 13], ['kuru uzum', 11], ['kuru kayisi', 12], ['kuru incir', 12], ['hurma kilo', 14], ['kuru meyve kilo', 16]],
    c: (h) => `Kuru meyve suyu alınmış meyvedir: lif ve mineral bakımından iyidir ama şekeri ve kalorisi küçük hacimde toplanır. ${buyuk(h.pk('kuru-uzum', 1))}, ${h.pk('hurma')}. Bir avuçtan azını yoğurda ya da yulafa katmak tatlı ihtiyacını hafif karşılar.`,
    cip: ['Meyve şekeri zararlı mı?', 'Ara öğün fikri'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Vegetables and Fruits; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'misafir-ikram', alan: 'disarida', k: [['ikrami geri', 16], ['ikram reddet', 16], ['misafirlikte', 13], ['misafirlige gidiyorum', 15], ['ikram ediyorlar', 15], ['hayir diyemiyorum', 14], ['ayip olur', 12]],
    c: 'Misafirlikte "çok teşekkür ederim, çok güzel görünüyor ama şu an tokum" demek kibar ve yeterlidir. Tatlı ikramında küçük bir parça alıp tadına bakmak, ev sahibini kırmadan dengeyi korur. Gitmeden önce hafif bir şey yersen ikramlara aç saldırmazsın.',
    cip: ['Düğünde nasıl yemeli?', 'Bayramda nasıl beslenmeli?'], kaynak: 'NHS, Eat well: healthier eating tips; CDC, Healthy Eating for a Healthy Weight' },
  { id: 'dugun-davet', alan: 'disarida', k: [['dugunde', 13], ['dugun yemegi', 15], ['davete gidiyorum', 15], ['davette', 13], ['nisanda', 12], ['kina gecesi', 12], ['dogum gunu partisi', 14]],
    c: 'Davete çok aç gitme; evden çıkmadan yoğurt ya da meyve gibi küçük bir şey ye. Sofrada önce salata ve protein, sonra küçük bir porsiyon pilav ya da tatlı al; ikinci tabak yerine sohbete odaklan. Bir akşam dengeyi bozmaz, ertesi gün normal düzenine dön.',
    cip: ['Misafirlikte ikramı nasıl geri çeviririm?', 'Bugün çok yedim'], kaynak: 'NHS, Eat well: healthier eating tips; CDC, Healthy Eating for a Healthy Weight' },
  { id: 'acik-bufe', alan: 'disarida', k: [['acik bufe', 15], ['bufe kahvalti', 15], ['otelde', 12], ['her sey dahil', 15], ['tatilde nasil', 14], ['tatilde kilo', 15]],
    c: 'Açık büfede önce bütün masayı gez, sonra seçerek tek tabak doldur. Tabağın yarısı sebze ve salata, çeyreği protein olsun; tatlıyı küçük bir kasede al. Tatil günlerinde de su içmeyi ve yürümeyi sürdürmek dengeyi kolay korur.',
    ky: 'Büfede önce bütün masayı gez, sonra seçerek tek tabak doldur. Tabağın yarısı sebze ve salata, çeyreği protein olsun; tatlıyı küçük bir kasede al. Tatilde su içmeyi ve hafif yürüyüşleri sürdürmek iyi gelir.',
    cip: ['Tabak modeli nedir?', 'Tatilde hareket'], kaynak: 'NHS, Eat well: healthier eating tips; Harvard T.H. Chan, Healthy Eating Plate' },
  { id: 'paket-servis', alan: 'disarida', k: [['paket servis', 15], ['siparis verirken', 15], ['eve siparis', 15], ['yemek siparisi', 15], ['siparis veriyorum', 14], ['online siparis', 14]],
    c: 'Sipariş verirken ızgara, şiş, sulu yemek ya da salatalı menüleri seç; kızartma ve "duble" seçeneklerini atla. Sosu ayrı iste, ekmek ya da pilavın yarısını ertesi güne ayır. Gelir gelmez porsiyonu tabağa koyup paketi kaldırmak da işe yarar.',
    cip: ['Dışarıda ne yesem?', 'El ölçüsü nedir?'], kaynak: 'NHS, Eat well: healthier takeaways; CDC, Healthy Eating for a Healthy Weight' },
  { id: 'is-yemegi', alan: 'disarida', k: [['yemekhane', 13], ['is yerinde yemek', 15], ['ofiste yemek', 15], ['is yemegi', 14], ['ise yemek goturmek', 15], ['sefer tasi', 14], ['ofiste atistirma', 15]],
    c: 'Yemekhanede tabak modelini kullan: yarı sebze ya da salata, çeyrek protein, çeyrek pilav ya da ekmek. Evden yemek götürmek hem kontrolü hem tasarrufu artırır; akşamdan fazladan bir porsiyon pişirmek yeterli. Ofiste atıştırmalık masasından uzak oturmak ve çekmecede meyve ya da kuruyemiş bulundurmak da yardımcı olur.',
    cip: ['Tabak modeli nedir?', 'Ara öğün fikri'], kaynak: 'Harvard T.H. Chan, Healthy Eating Plate; CDC, Healthy Eating for a Healthy Weight' },
  { id: 'yolculuk', alan: 'disarida', k: [['yolculukta', 13], ['seyahatte', 13], ['otobuste', 12], ['ucakta', 12], ['yolda ne yesem', 15], ['uzun yol', 13], ['mola yerinde', 15]],
    c: 'Yola çıkarken su, meyve, bir avuç kuruyemiş, peynirli tam buğday sandviç ya da yoğurt gibi kolay şeyler al. Mola yerlerinde çorba, ızgara ya da tost gibi sade seçenekler hamur işi ve kızartmadan hafiftir. Uzun oturmalarda fırsat buldukça kalkıp birkaç dakika yürü.',
    cip: ['Ara öğün fikri', 'Uzun oturmak zararlı mı?'], kaynak: 'CDC, Healthy Eating for a Healthy Weight; DSÖ (WHO) 2020, Guidelines on physical activity and sedentary behaviour' },
  { id: 'sokak-yemegi', alan: 'disarida', k: [['sokak yemegi', 15], ['sokak yemek', 15], ['sokakta ne yenir', 15], ['ayakustu', 13], ['kokorec', 12], ['midye dolma', 12], ['cig kofte kilo', 14]],
    c: (h) => `Sokak yemekleri pratik ama çoğu yağlı, tuzlu ve büyük porsiyondur. Çiğ köfte dürümü, mısır, közde kestane, ayran ve simit daha hafif seçeneklerdir: ${h.pk('cig-kofte', 1)}. Kokoreç ve midye dolma gibi yağlı olanları ara sıra ve yarım porsiyon yemek dengeyi korur.`,
    cip: ['Dışarıda ne yesem?', 'Simit sağlıklı mı?'], kaynak: 'NHS, Eat well: healthier takeaways; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'menu-kelime', alan: 'disarida', k: [['menude neye dikkat', 16], ['menude hangi kelime', 16], ['menuyu nasil oku', 16], ['menude hafif', 15], ['menu secimi', 13], ['yemek secerken', 13]],
    c: 'Menüde "ızgara, buğulama, fırında, haşlama, sote" hafif pişirmeyi; "kızarmış, çıtır, pane, kremalı, tereyağlı, peynir soslu" ise daha yağlı tabağı gösterir. Garnitürde patates kızartması yerine salata ya da sebze iste. Sosları ve soslu salataları ayrı getirmelerini rica etmek normaldir.',
    cip: ['Dışarıda ne yesem?', 'Kızartma yerine ne yapabilirim?'], kaynak: 'NHS, Eat well: healthier eating tips; FDA, Calories on the Menu (menü kalori etiketi)' },
];
const K_ICECEK = [
  { id: 'cay-kac', alan: 'icecek', k: [['gunde kac bardak cay', 17], ['cok cay iciyorum', 16], ['cay zararli', 15], ['cay ne kadar', 14], ['fazla cay', 15], ['cay icmek', 12]],
    c: (h) => `Şekersiz çayın kalorisi neredeyse yok, ama kafein içerir; EFSA yetişkinler için günde ${h.sayi(h.KL.kafein.deger)} mg'a kadar kafeini güvenli kabul eder. Çayı yemekle birlikte içmek demir emilimini azaltabilir; yemekten bir süre sonra içmek daha iyi. Akşam saatlerinde açık demlemek uykunu korur.`,
    ky: (h) => `Şekersiz çayın kalorisi neredeyse yok, ama kafein içerir; hamilelikte EFSA günde ${h.sayi(h.KL.kafeinGebe.deger)} mg'a kadar kafeini güvenli kabul eder. Çayı yemekle birlikte içmek demir emilimini azaltabilir; yemekten bir süre sonra içmek daha iyi. Miktarı doktorunla da konuşabilirsin.`,
    cip: ['Çay sudan sayılır mı?', 'Demir eksikliği'], kaynak: KILAVUZ.kafein.kaynak + '; NIH ODS, Iron Fact Sheet' },
  { id: 'kafein', alan: 'icecek', k: [['gunde kac kahve', 17], ['kafein ne kadar', 16], ['kafein siniri', 16], ['kafein zararli', 15], ['cok kahve iciyorum', 16], ['kafein', 10], ['kahve zararli', 15]],
    c: (h) => `EFSA sağlıklı yetişkinler için günde ${h.sayi(h.KL.kafein.deger)} mg'a, tek seferde ${h.sayi(h.KL.kafeinTek.deger)} mg'a kadar kafeini güvenli kabul eder; bu kabaca üç dört fincan filtre kahve demektir. Hamilelikte sınır ${h.sayi(h.KL.kafeinGebe.deger)} mg'dır. Çarpıntı, uykusuzluk ya da mide yanması yapıyorsa azalt; kalp ritmi sorunu varsa doktoruna danış.`,
    cip: ['Kahve zayıflatır mı?', 'Uykusuzluk kilo aldırır mı?'], kaynak: KILAVUZ.kafein.kaynak },
  { id: 'kahve-kilo', alan: 'icecek', k: [['kahve zayiflatir', 17], ['kahve kilo', 16], ['kahve metabolizma', 16], ['kahve yag yakar', 17], ['sade kahve kilo', 17], ['kahve diyete', 15]],
    c: (h) => `Sade kahvenin kalorisi neredeyse yok: ${h.pk('filtre-kahve')}. Kafein metabolizmayı kısa süre biraz artırır ama bu tek başına kilo verdirecek kadar değildir. Asıl fark kahveye eklenen süt, şeker, krema ve şuruptan gelir.`,
    ky: (h) => `Sade kahvenin kalorisi neredeyse yok: ${h.pk('filtre-kahve')}. Hamilelikte ve emzirirken kafeini sınırlı tutmak önerilir; günlük miktarı doktorunla konuşabilirsin.`,
    cip: ['Kahvemi nasıl hafifletirim?', 'Günde kaç kahve içebilirim?'], kaynak: 'Harvard T.H. Chan, The Nutrition Source: Coffee; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'kahve-hafif', alan: 'icecek', k: [['kahvemi hafiflet', 17], ['latte kilo', 16], ['sutlu kahve', 14], ['sutlu kahve kilo', 18], ['kahveye sut', 15], ['kahveye seker', 15], ['surup', 10], ['kahve dukkani', 13]],
    c: (h) => `${buyuk(h.pk('latte'))}, ${h.pk('filtre-kahve')}. Sütlü kahve seviyorsan yağsız ya da yarım yağlı süt iste, küçük boy seç ve şurubu atla. Şekeri yavaş yavaş azaltırsan kahvenin kendi tadını sevmeye başlarsın.`,
    cip: ['Kahve zayıflatır mı?', 'Günde kaç kahve içebilirim?'], kaynak: 'Besin değerleri Kiloa besin listesi (TürKomp, USDA); NHS Better Health, Healthier food swaps' },
  { id: 'ayran', alan: 'icecek', k: [['ayran saglikli', 16], ['ayran kilo', 15], ['ayran icmeli', 15], ['ayran faydasi', 16], ['ayran tuzu', 15]],
    c: (h) => `Ayran protein ve kalsiyum veren, hafif bir içecektir: ${h.pk('ayran')}. Hazır ayranda tuz olabilir; evde yaparken tuzu azaltabilirsin. Yemeğin yanında gazlı içecek yerine ayran iyi bir değişimdir.`,
    cip: ['Ayran mı kola mı?', 'Süt ürünleri neden önemli?'], kaynak: 'TÜBER 2022, Türkiye Beslenme Rehberi; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'meyve-suyu', alan: 'icecek', k: [['meyve suyu', 12], ['meyve suyu saglikli', 17], ['taze sikilmis', 15], ['portakal suyu', 13], ['meyve suyu meyve yerine', 18], ['hazir meyve suyu', 16]],
    c: (h) => `Meyve suyu, meyvenin lifini bırakıp şekerini alır; DSÖ taze sıkılmış olsa bile onu serbest şeker sayar. ${buyuk(h.pk('portakal-suyu'))}, ${h.pk('portakal')} ve daha tok tutar. Meyveyi içmek yerine yemek her zaman daha iyi seçimdir.`,
    cip: ['Meyve şekeri zararlı mı?', 'Günde ne kadar şeker?'], kaynak: KILAVUZ.serbestSeker.kaynak + '; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'sekerli-icecek', alan: 'icecek', k: [['kola icmek', 15], ['gazli icecek', 14], ['sekerli icecek', 15], ['kola birak', 16], ['asitli icecek', 14], ['gazoz', 10], ['kola zararli', 15]],
    c: (h) => `Şekerli içecekler doyurmadan kalori verir: ${h.pk('kola')}. Sıvı kalori tokluk hissini az tetiklediği için yemeğin üstüne eklenir ve fark edilmez. Önce porsiyonu küçült, sonra yerine soda, ayran ya da limonlu su koy.`,
    cip: ['Light kola içebilir miyim?', 'Ayran mı kola mı?'], kaynak: 'DSÖ (WHO), Taxes on sugary drinks; Harvard T.H. Chan, The Nutrition Source: Sugary Drinks' },
  { id: 'light-kola', alan: 'icecek', k: [['light kola', 16], ['zero kola', 16], ['diyet kola', 16], ['sekersiz kola', 16], ['kola zero', 16], ['light icecek', 15]],
    c: (h) => { const z = h.b('kola-zero'); return `Light ve zero içeceklerin kalorisi yok denecek kadar azdır (${h.kcal(z.k)}). Şekerli içecekten geçiş için işe yarar ama DSÖ tatlandırıcıları uzun vadede kilo kontrolü için önermiyor. En iyisi zamanla suya, sodaya ya da ayrana alışmak.`; },
    ky: (h) => { const z = h.b('kola-zero'); return `Light ve zero içeceklerin kalorisi yok denecek kadar azdır (${h.kcal(z.k)}). Hamilelikte ve emzirirken tatlandırıcılı içeceklerin miktarını doktoruna sormak en doğrusu; su, soda ve ayran güvenli seçeneklerdir.`; },
    cip: ['Tatlandırıcı kullanmalı mıyım?', 'Şekerli içecekler neden zararlı?'], kaynak: 'DSÖ (WHO) 2023, Use of non-sugar sweeteners: WHO guideline; besin değerleri Kiloa besin listesi' },
  { id: 'alkol-kalori', alan: 'icecek', k: [['alkol kilo', 16], ['alkol kalori', 16], ['bira kilo', 16], ['raki kilo', 16], ['sarap kilo', 16], ['alkol diyet', 15], ['icki kilo', 16]],
    c: (h) => `Alkolün her gramı ${h.KL.enerjiAlkol.deger} kcal verir; üstelik iştahı açar ve meze ile birlikte toplam çabuk büyür. ${buyuk(h.pk('bira'))}, ${h.pk('raki', 1)}, ${h.pk('sarap-kirmizi')}. İçeceksen miktarı önceden belirle, aralara su koy ve mezede salata, yoğurt ve ızgarayı seç.`,
    ky: 'Hamilelikte ve emzirirken alkolün güvenli bir miktarı bilinmiyor; bu dönemde hiç içmemek önerilir. Merak ettiğin bir durum varsa doktorunla konuş.',
    cip: ['Ne kadar alkol güvenli?', 'Dışarıda ne yesem?'], kaynak: KILAVUZ.enerjiAlkol.kaynak + '; besin değerleri Kiloa besin listesi (TürKomp, USDA)' },
  { id: 'alkol-sinir', alan: 'icecek', k: [['ne kadar alkol', 16], ['alkol guvenli', 16], ['alkol zararli', 16], ['her gun sarap', 16], ['bir kadeh sarap kalbe', 17], ['alkol saglik', 15]],
    c: 'DSÖ, sağlık açısından alkolün güvenli bir alt sınırı olmadığını açıklıyor; az miktar bile bazı kanser risklerini artırır. "Bir kadeh şarap kalbe iyi gelir" görüşü yeni araştırmalarla desteklenmiyor. İçiyorsan azaltmak her zaman fayda sağlar; ilaç kullanıyorsan ya da karaciğer sorunun varsa doktorunla konuş.',
    ky: 'Hamilelikte ve emzirirken alkolün güvenli bir miktarı bilinmiyor; bu dönemde hiç içmemek önerilir. DSÖ, genel olarak da alkolün güvenli bir alt sınırı olmadığını açıklıyor; sorun varsa doktorunla konuş.',
    cip: ['Alkol kilo aldırır mı?', 'Uyku ve kilo'], tibbi: true, kaynak: 'DSÖ (WHO) Avrupa Bölge Ofisi 2023, No level of alcohol consumption is safe for our health (Lancet Public Health 2023;8:e6)' },
  { id: 'enerji-icecegi', alan: 'icecek', k: [['enerji icecegi', 15], ['red bull', 14], ['monster', 10], ['enerji icecekleri', 15]],
    c: (h) => `Enerji içecekleri hem şeker hem kafein içerir: ${h.pk('enerji-icecegi')}. Birkaç kutu art arda içmek ya da alkolle karıştırmak çarpıntı ve uykusuzluk yapabilir. Yorgunluğun asıl çaresi uyku, su ve düzenli öğün; kalp ya da tansiyon sorunun varsa hiç içmeden önce doktoruna danış.`,
    cip: ['Günde kaç kahve içebilirim?', 'Uykusuzluk kilo aldırır mı?'], tibbi: true, kaynak: 'EFSA 2015, Scientific Opinion on the safety of caffeine (enerji içeceği bileşenleri ve alkolle birlikte kullanım dahil)' },
  { id: 'yesil-cay', alan: 'icecek', k: [['yesil cay', 14], ['bitki cayi', 14], ['zayiflatan cay', 17], ['zayiflama cayi', 17], ['kilo verdiren cay', 17], ['ihlamur', 10], ['adacayi', 10]],
    c: 'Yeşil çay ve bitki çayları kalorisiz, güzel bir sıcak içecektir; ama kilo verdirdiklerine dair anlamlı kanıt yok. "Zayıflama çayı" diye satılan bazı karışımlar idrar söktürücü ya da müshil etkili olabilir ve sadece su kaybettirir. İlaç kullanıyorsan bitki çaylarını düzenli içmeden önce doktoruna sor.',
    ky: 'Yeşil çay ve bitki çayları kalorisiz, güzel bir sıcak içecektir. Hamilelikte ve emzirirken bazı bitki çayları önerilmez; hangisini ne kadar içebileceğini doktoruna sor.',
    cip: ['Detoks işe yarar mı?', 'Çay sudan sayılır mı?'], tibbi: true, kaynak: 'Jurgens TM ve ark., Cochrane Database Syst Rev 2012;12:CD008650 (yeşil çay ve kilo); NIH NCCIH, Green Tea' },
  { id: 'kis-icecek', alan: 'icecek', k: [['salep', 11], ['boza', 11], ['sicak cikolata', 14], ['kis icecegi', 15], ['salep kilo', 16], ['boza kilo', 16]],
    c: (h) => `Kış içecekleri lezzetli ama küçük bir öğün kadar kalori taşır: ${h.pk('salep')}, ${h.pk('boza')}. Arada bir içmek dengeyi bozmaz; şekerini azaltmak ya da küçük bardak seçmek yeter. Gün içinde ısınmak için şekersiz bitki çayı ya da ıhlamur kalorisizdir.`,
    cip: ['Yeşil çay zayıflatır mı?', 'Günde ne kadar şeker?'], kaynak: 'Besin değerleri Kiloa besin listesi (TürKomp, USDA); ' + KILAVUZ.serbestSeker.kaynak },
  { id: 'soda', alan: 'icecek', k: [['maden suyu', 13], ['soda icmek', 15], ['maden suyu zayiflatir', 17], ['soda faydali', 15], ['soda zararli', 15]],
    c: (h) => { const s = h.b('soda'); return `Sade soda ve maden suyunun kalorisi yoktur; gazlı içecek isteğini karşılamak için iyi bir seçenektir. Bazılarında sodyum yüksek olabilir: Kiloa'daki değere göre ${s.por.toLocaleLowerCase('tr')} sodada yaklaşık ${h.sayi(s.s)} mg sodyum var. Zayıflattığına dair kanıt yok; tansiyonun yüksekse etiketteki sodyuma bak.`; },
    cip: ['Etikette sodyumu nasıl okurum?', 'Şekerli içecekler neden zararlı?'], kaynak: 'Besin değerleri Kiloa besin listesi (TürKomp, USDA); ' + KILAVUZ.tuz.kaynak },
];
const K_SU = [
  { id: 'su-neden', alan: 'su', k: [['su neden onemli', 17], ['neden su icmeli', 17], ['su icmenin faydasi', 17], ['su ne ise yarar', 17], ['susuz kalmak', 15], ['susuzluk belirti', 17]],
    c: 'Su vücut ısısını düzenler, besinleri taşır, sindirime ve böbreklere yardım eder. Az içtiğinde baş ağrısı, yorgunluk, kabızlık ve koyu renkli idrar görülebilir. Susamayı beklemeden gün içine yaymak en kolay yoldur.',
    cip: ['Su hedefi nasıl hesaplanıyor?', 'Su içmeyi unutuyorum'], e: 'suEkle', kaynak: KILAVUZ.suKadin.kaynak + '; Mayo Clinic, Water: How much should you drink every day?' },
  { id: 'su-kilo', alan: 'su', k: [['su icmek zayiflatir', 18], ['su kilo verdirir', 18], ['su icmek kilo', 17], ['su zayiflatir mi', 18], ['su icince kilo', 17], ['su kilo aldirir', 18]],
    c: 'Su kalorisizdir ve tek başına kilo verdirmez, ama şekerli içeceklerin yerine geçtiğinde toplam kaloriyi düşürür. Yemekten önce bir bardak su içmek bazı kişilerde daha az yemeye yardım eder. Su içmek kilo da aldırmaz; tartıdaki küçük oynamalar günlük su ve tuz dengesindendir.',
    ky: 'Su kalorisizdir ve vücudun her işine yardım eder; hamilelikte ve emzirirken ihtiyaç biraz artar. Şekerli içeceklerin yerine su seçmek iyi bir alışkanlıktır.',
    cip: ['Su neden önemli?', 'Tartı neden arttı?'], e: 'suEkle', kaynak: 'Dennis EA ve ark., Obesity 2010;18:300 (öğün öncesi su); Harvard T.H. Chan, The Nutrition Source: Water' },
  { id: 'su-fazla', alan: 'su', k: [['fazla su zararli', 18], ['cok su icmek zarar', 18], ['fazla su icmek', 17], ['su zehirlenmesi', 17], ['cok su iciyorum', 16]],
    c: 'Sağlıklı böbrekler fazla suyu kolayca atar; zarar ancak kısa sürede aşırı miktarda içildiğinde görülür. Susadığında iç, gün içine yay; birkaç litreyi bir saatte bitirmeye çalışma. Kalp ya da böbrek yetmezliğin varsa sıvı miktarını doktorun belirler.',
    cip: ['Su hedefi nasıl hesaplanıyor?', 'Böbrek hastalığında beslenme'], tibbi: true, kaynak: 'Mayo Clinic, Hyponatremia; ' + KILAVUZ.suKadin.kaynak },
  { id: 'su-yemekte', alan: 'su', k: [['yemekte su', 16], ['yemekle su', 16], ['yemek arasinda su', 17], ['yemekten sonra su', 17], ['yemekte su icilir', 18]],
    c: 'Yemekle birlikte su içmenin sindirimi bozduğuna dair kanıt yok; tersine lokmaları yumuşatır. Yemekten önce bir bardak su içmek doygunluğa yardım eder. Rahat ettiğin düzeni seç.',
    cip: ['Su içmek zayıflatır mı?', 'Yavaş yemek işe yarar mı?'], kaynak: 'Mayo Clinic, Water with meals: Does it disrupt digestion?' },
  { id: 'su-unutma', alan: 'su', k: [['su icmeyi unutuyorum', 18], ['su icemiyorum', 17], ['su icmeyi sevmiyorum', 18], ['suyu nasil artir', 17], ['daha cok su icmek', 17], ['su sevmiyorum', 17]],
    c: 'Su içmeyi alışkanlığa bağla: her öğünde, her çaydan önce ve uyanınca birer bardak. Masanda dolu bir şişe bulundur, sade suyu sevmiyorsan limon, nane ya da salatalık dilimi ekle. Kiloa\'da su hatırlatmasını açarsan gün içinde seni dürterim.',
    cip: ['Hatırlatmaları nasıl açarım?', 'Çay sudan sayılır mı?'], e: 'suEkle', kaynak: 'CDC, Get the Facts: Drinking Water and Intake; Harvard T.H. Chan, The Nutrition Source: Water' },
  { id: 'su-sayilir', alan: 'su', k: [['cay sudan sayilir', 18], ['kahve sudan sayilir', 18], ['hangi icecekler sudan', 18], ['suya sayilir', 16], ['cay su yerine', 17], ['ayran sudan sayilir', 18]],
    c: 'Çay, kahve, ayran, süt ve maden suyu da vücuda sıvı sağlar; kafeinin idrar söktürücü etkisi alışkın içenlerde küçüktür. Yine de günlük sıvının çoğunun sade sudan gelmesi en iyisidir; şekerli içecekler sıvı sayılsa da kalori getirir. Kiloa\'nın su hedefi sade su içindir, diğer içecekleri öğün olarak yazabilirsin.',
    cip: ['Su neden önemli?', 'Günde kaç bardak çay?'], e: 'suEkle', kaynak: 'EFSA 2010 su DRV; Maughan RJ ve ark., Am J Clin Nutr 2016;103:717 (içecek hidrasyon indeksi)' },
  { id: 'su-sicak-spor', alan: 'su', k: [['sicakta su', 16], ['sicakta ne kadar su', 22], ['sicak havada su', 18], ['sporda su', 16], ['yazin ne kadar su', 17], ['terleyince su', 17], ['egzersizde su', 17], ['antrenmanda su', 17]],
    c: 'Sıcak havada ve terlediğin günlerde su ihtiyacın artar; susamayı beklemeden ara ara iç. Hareketten önce, sırasında ve sonrasında birkaç yudum su genellikle yeterlidir; çok uzun ve yoğun antrenmanlar dışında sporcu içeceği gerekmez. İdrarın koyulaştıysa daha fazla iç.',
    cip: ['Terlemek yağ yakar mı?', 'Su içmeyi unutuyorum'], e: 'suEkle', kaynak: 'ACSM 2007, Exercise and Fluid Replacement position stand (Med Sci Sports Exerc 2007;39:377); CDC' },
  { id: 'su-aclik', alan: 'su', k: [['susuzluk aclik', 17], ['susuzlugu aclikla', 18], ['acikinca su', 16], ['su icince aclik', 17], ['aclik mi susuzluk mu', 18]],
    c: 'Hafif susuzluk bazen açlık gibi hissedilebilir. Öğün saati dışında acıktığını düşündüğünde önce bir bardak su iç ve birkaç dakika bekle. Hâlâ açsan bu gerçek açlıktır; proteinli bir ara öğünle karşıla.',
    cip: ['Ara öğün fikri', 'Sürekli acıkıyorum'], e: 'suEkle', kaynak: 'Mayo Clinic, Water: How much should you drink every day?; Harvard T.H. Chan, The Nutrition Source: Water' },
];
konulariKur([...FORMUL_KONULARI, ...K_BESLENME, ...K_MUTFAK, ...K_ICECEK, ...K_SU]);
