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
};
// Kaynak adlarında beklenen kurumlar (test: her konunun kaynağında en az biri)
export const KURUMLAR = ['DSÖ', 'WHO', 'EFSA', 'TÜBER', 'Türkiye Beslenme Rehberi', 'NIH', 'ODS', 'Harvard', 'Mayo Clinic', 'ACSM', 'CDC', 'NHS', 'ADA', 'AHA', 'KDIGO', 'IARC',
  'WCRF', 'FAO', 'USDA', 'TürKomp', 'ACOG', 'AASM', 'ISSN', 'Sağlık Bakanlığı', 'NIDDK', 'NHLBI', 'ESC', 'ESH', 'NASEM', 'IOM', 'Lancet', 'NEJM', 'Kiloa', 'Cochrane', 'BDA', 'FDA',
  'Am J Clin Nutr', 'JAMA', 'BMJ', 'Sleep', 'Obes', 'Int J', 'Mifflin', 'Hodgdon', 'Ashwell', 'Hall', 'Forbes', 'Roza', 'Cunningham', 'Woolcott', 'Deurenberg', 'Morton', 'Paluch', 'UNICEF', 'NCCIH', 'ATA', 'TEMD', 'KDOQI', 'NKF', 'ACOG', 'Diyanet'];

// ---------- 2. Yardımcılar (cevap işlevleri h ile çağrılır) ----------
const FOOD = new Map(FOODS.map((f) => [f.id, f]));
const bir = (x) => ondalik(Math.round(x * 10) / 10);
const iki = (x) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: 2 });
// Besin, porsiyonuyla: por sayı (sıra) ya da RegExp (porsiyon adı); g verilirse o gram
export function besinPorsiyon(id, por = 0, g = null) {
  const f = FOOD.get(id);
  if (!f) throw new Error(`foods.js'te yok: ${id}`);
  const pr = g != null ? [`${g} g`, g] : (por instanceof RegExp ? f.por.find(([a]) => por.test(a)) : f.por?.[por]) || ['100 g', 100];
  const gr = pr[1];
  const o = gr / 100;
  return { id, ad: f.ad, kisa: f.ad.replace(/\s*\(.*?\)\s*/g, ' ').trim(), kat: f.kat, por: pr[0], g: gr, k: Math.round(f.k * o), p: f.p * o, c: f.c * o, f: f.f * o, l: (f.l || 0) * o, s: Math.round((f.s || 0) * o), sivi: f.kat === 'İçecekler' };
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
  return { ifade, w, icerik, puan: puan ?? icerik * 4 + (w.length - icerik) };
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
    if (!en || puan > en.puan) en = { konu: x, puan, guclu: iyi.kp.icerik >= 2 || iyi.kp.puan >= 8, kapsam: iyi.kapsam };
  }
  return en;
}

// Bağlam: sadeleştirilmiş soruya karar. p: Mebran'ın niyet puanları; korunan: önüne geçilmeyen niyetler.
// Döner { id, puan } ya da null. erken: güçlü eşleşme (mevcut niyetlerden önce); gec: başka niyet yokken yedek.
export const KORUNAN = new Set(['kavramKalori', 'kaloriAcigi', 'tdee', 'bmr', 'taban', 'makro', 'ogrenmeHaftasi', 'sodyum', 'suTutma', 'durgunluk', 'kriz', 'yemeSinyali']);
export const KORUMA_FARKI = 4;
export function bilgiKarari(n, p = {}, { gec = false, esik = 3 } = {}) {
  const b = bilgiBul(n);
  if (!b) return null;
  const korunan = Math.max(0, ...Object.entries(p).filter(([k]) => KORUNAN.has(k)).map(([, v]) => v));
  const diger = Math.max(0, ...Object.entries(p).filter(([k]) => !KORUNAN.has(k)).map(([, v]) => v));
  if (p.kriz >= esik || p.yemeSinyali >= esik) return null;
  if (gec) return b.puan >= 4 && korunan < esik && diger < esik ? { id: b.konu.id, puan: b.puan } : null;
  if (!b.guclu) return null;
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
export function karsilastirma(idA, idB, { kayit = false } = {}) {
  const satir = (id) => {
    const f = FOOD.get(id);
    const por = besinPorsiyon(id, 0);
    return { id, ad: f.ad.replace(/\s*\(.*?\)\s*/g, ' ').trim(), tamAd: f.ad, birim: f.kat === 'İçecekler' ? '100 ml' : '100 g',
      yuz: { k: Math.round(f.k), p: bir(f.p), l: bir(f.l || 0), s: Math.round(f.s || 0) }, por: { ad: por.por, k: por.k, p: bir(por.p), l: bir(por.l), s: por.s },
      _: { k: f.k, p: f.p, l: f.l || 0, s: f.s || 0, pk: f.k ? (f.p / f.k) * 100 : 0, lk: f.k ? ((f.l || 0) / f.k) * 100 : 0 } };
  };
  const A = satir(idA), B = satir(idB);
  const l = [];
  const birim = A.birim === B.birim ? A.birim : '100 g / 100 ml';
  const [hafif, agir] = A._.k <= B._.k ? [A, B] : [B, A];
  if (Math.abs(A._.k - B._.k) < 8) l.push(`${birim} başına kalorileri birbirine çok yakın (${kcalYaz(A._.k)} ve ${kcalYaz(B._.k)}).`);
  else l.push(`${birim} başına ${hafif.ad} ${kcalYaz(hafif._.k)}, ${agir.ad} ${kcalYaz(agir._.k)}.`);
  const tok = (z) => z._.pk + z._.lk;
  const [t1, t2] = tok(A) >= tok(B) ? [A, B] : [B, A];
  if (tok(t1) - tok(t2) >= 0.8) l.push(`Tok tutması için protein ve lif önemli: kalorisine göre ${t1.ad} ${t1._.pk >= t1._.lk ? 'proteinde' : 'lifte'} daha zengin.`);
  else l.push('Tok tutma açısından ikisi birbirine yakın; protein ya da sebzeyle birlikte yemek tokluğu artırır.');
  if (Math.max(A._.s, B._.s) >= 400 && Math.abs(A._.s - B._.s) >= 200) { const t = A._.s > B._.s ? A : B; l.push(`${t.ad} daha tuzlu; günün geri kalanında tuzu hafif tut.`); }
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
  { id: 'formul-bmr', alan: 'formul', k: [['bmr nasil hesaplan', 14], ['bmr formul', 14], ['bazal formul', 14], ['bmr hesab', 13], ['mifflin', 12], ['bmr hangi formul', 14], ['bmr nereden', 12], ['dinlenme metabolizmasi nasil hesaplan', 14]],
    c: (h) => { const p = h.p, f = formulBmr(h); return `Uygulama bunu şöyle hesaplıyor: Mifflin‑St Jeor denklemi, BMR = 10 × kilo + 6,25 × boy − 5 × yaş ${h.kadin ? '− 161' : '+ 5'}. Senin için 10 × ${bir(p.kilo)} + 6,25 × ${sayi(p.boy)} − 5 × ${sayi(yas(p))} ${h.kadin ? '− 161' : '+ 5'} ≈ ${kcalYaz(f.m)}. Başka yöntemler: Harris‑Benedict (1984 düzeltmesi) ${kcalYaz(f.hb)}, yağsız kütleyle Katch‑McArdle ${kcalYaz(f.km)}, Cunningham ${kcalYaz(f.cu)} verir. Fark, formüllerin farklı gruplardan çıkarılmasından ve yağsız kütleyi hesaba katıp katmamasından gelir; Mifflin kilolu yetişkinlerde en isabetlilerden biri bulunduğu için seçildi.`; },
    satir: (h) => { const f = formulBmr(h); return [['Mifflin‑St Jeor (uygulama)', kcalYaz(f.m)], ['Harris‑Benedict', kcalYaz(f.hb)], ['Katch‑McArdle', kcalYaz(f.km)], ['Cunningham', kcalYaz(f.cu)]]; },
    cip: ['Başka hesap yöntemi var mı?', 'TDEE nasıl hesaplanıyor?'], kaynak: 'Mifflin MD ve ark., Am J Clin Nutr 1990;51:241; Roza ve Shizgal, Am J Clin Nutr 1984;40:168; Cunningham, Am J Clin Nutr 1980;33:2372' },
  { id: 'formul-alternatif', alan: 'formul', k: [['baska hesap yontemi', 14], ['baska formul', 14], ['baska yontem', 12], ['harris benedict', 14], ['katch mcardle', 14], ['katch', 10], ['cunningham', 12], ['formuller farkli', 13], ['hangi formul dogru', 14], ['alternatif formul', 14], ['formul karsilastir', 14], ['diger formuller', 14]],
    c: (h) => { const f = formulBmr(h); return `Uygulama dinlenme harcamanı Mifflin‑St Jeor ile hesaplıyor: senin için ${kcalYaz(f.m)}. Başka yöntemler: Harris‑Benedict (kilo, boy, yaş; 1984 düzeltmesi) ${kcalYaz(f.hb)}; Katch‑McArdle (370 + 21,6 × yağsız kütle) ${kcalYaz(f.km)}; Cunningham (500 + 22 × yağsız kütle) ${kcalYaz(f.cu)}. Son ikisi yağsız kütleni ister; bunu ${YONTEM_AD[f.ys.yontem] || 'ölçülerinden'} tahminiyle ${bir(f.ys.kg)} kg aldım, tahmin olduğu için onlar da yaklaşık. Hiçbiri kesin değil; uygulama zamanla tartı ve kayıtlarından gerçek harcamanı öğrenir.`; },
    ky: (h) => { const f = formulBmr(h); return `Uygulama dinlenme harcamanı Mifflin‑St Jeor ile hesaplıyor: senin için ${kcalYaz(f.m)}. Başka yöntemler: Harris‑Benedict ${kcalYaz(f.hb)} verir; yağsız kütle isteyen Katch‑McArdle ve Cunningham bu dönemde kullanılmaz, çünkü ölçüye dayalı tahminler hamilelikte geçerli değil. Bu dönemde ihtiyacını doktorun belirler.`; },
    satir: (h) => { const f = formulBmr(h); return h.kayit ? [['Mifflin‑St Jeor (uygulama)', kcalYaz(f.m)], ['Harris‑Benedict', kcalYaz(f.hb)]] : [['Mifflin‑St Jeor (uygulama)', kcalYaz(f.m)], ['Harris‑Benedict', kcalYaz(f.hb)], ['Katch‑McArdle', kcalYaz(f.km)], ['Cunningham', kcalYaz(f.cu)]]; },
    cip: ['BMR nasıl hesaplanıyor?', 'Yağ oranım nasıl hesaplanıyor?'], kaynak: 'Roza ve Shizgal, Am J Clin Nutr 1984;40:168; Cunningham, Am J Clin Nutr 1980;33:2372; Mifflin ve ark., Am J Clin Nutr 1990;51:241' },
  { id: 'formul-tdee', alan: 'formul', k: [['tdee nasil hesaplan', 14], ['tdee formul', 14], ['aktivite katsayi', 14], ['hareket katsayi', 14], ['aktivite carpani', 14], ['harcama nasil hesaplan', 14], ['gunluk harcama formul', 14], ['tdee hesab', 13], ['aktivite duzeyi', 10]],
    c: (h) => { const p = h.p, pl = h.pl; const akt = AKTIVITE.find((x) => x.v === p.aktivite); const kaynak = pl.tdeeKaynak === 'veri' ? ' Artık senin sayın tartı ve yemek kayıtlarından ölçülüyor; formül yalnız başlangıç.' : pl.tdeeKaynak === 'karma' ? ' Şu an formül ile kayıtlarından ölçülen değerin ortalaması kullanılıyor.' : '';
      return `Uygulama bunu şöyle hesaplıyor: günlük harcama (TDEE) = BMR × aktivite katsayısı. Senin için ${kcalYaz(Math.round(bmr(p)))} × ${String(p.aktivite).replace('.', ',')} (${akt ? akt.ad.toLocaleLowerCase('tr') : 'seçtiğin düzey'}) ≈ ${kcalYaz(Math.round(bmr(p) * p.aktivite))}.${kaynak} Başka yöntemler: katsayılar ${AKTIVITE.map((x) => String(x.v).replace('.', ',')).join(', ')} basamaklarıdır; bir üst basamak senin için ${kcalYaz(Math.round(bmr(p) * (AKTIVITE[AKTIVITE.findIndex((x) => x.v === p.aktivite) + 1]?.v || p.aktivite)))} ederdi. Adım sayarlar ve saatler de tahmin yapar ama çoğu zaman fazla gösterir; en iyisi kayıtlardan öğrenmek.`; },
    satir: (h) => AKTIVITE.map((x) => [`${x.ad} (× ${String(x.v).replace('.', ',')})${x.v === h.p.aktivite ? ' · sen' : ''}`, kcalYaz(Math.round(bmr(h.p) * x.v))]),
    cip: ['Aktivite düzeyimi nasıl değiştiririm?', 'Kalori açığı nasıl hesaplanıyor?'], e: 'daha', kaynak: 'Mifflin ve ark., Am J Clin Nutr 1990; fiziksel aktivite düzeyi (PAL) kavramı FAO/WHO/UNU 2004, Human energy requirements (uygulamadaki 1,2–1,725 basamakları yaygın kullanılan ölçek); Kiloa uyarlanabilir harcama (calc.js)' },
  { id: 'formul-bki', alan: 'formul', k: [['bki nasil hesaplan', 14], ['bki formul', 14], ['vucut kitle indeksi', 13], ['beden kitle indeksi', 13], ['bki nedir', 12], ['bmi', 10], ['bki', 9], ['bki sinir', 13], ['kitle indeksi', 12]],
    c: (h) => { const p = h.p; const v = bki(p.kilo, p.boy); return `Uygulama bunu şöyle hesaplıyor: BKİ = kilo ÷ (boy metre cinsinden)². Senin için ${bir(p.kilo)} ÷ (${iki(p.boy / 100)})² ≈ ${ondalik(Math.round(v * 10) / 10)}; DSÖ sınıfında "${bkiSinif(v).ad}". Sınırlar: 18,5 altı zayıf, 18,5–24,9 normal, 25–29,9 fazla kilolu, 30 ve üstü obezite. Başka yöntemler: BKİ kası ve yağı ayırmaz; bu yüzden uygulama bel ölçüsüne ve bel/boy oranına da bakar.`; },
    ky: 'Hamilelikte BKİ yorumlanmaz; bebeğin ve vücudunun değişimi bu ölçüyü anlamsız kılar. Gebelik öncesi BKİ\'ye göre beklenen değişimi doktorun izler.',
    cip: ['Bel/boy oranı nasıl hesaplanıyor?', 'Yağ oranım nasıl hesaplanıyor?'], kaynak: 'DSÖ (WHO), Body mass index classification (Obesity: preventing and managing the global epidemic, 2000)' },
  { id: 'formul-belboy', alan: 'formul', k: [['bel boy orani', 14], ['bel boy', 12], ['bel kalca orani', 14], ['bel kalca', 12], ['bel orani nasil', 13], ['bel cevresi risk', 13]],
    c: (h) => { const p = h.p; const o = (() => { try { return sonOlcumler().son || {}; } catch { return {}; } })(); const bel = o.bel ?? o.karin; const bb = bel ? belBoy(bel, p.boy) : null; const bk = bel && o.kalca ? belKalca(p, bel, o.kalca) : null;
      return `Uygulama bunu şöyle hesaplıyor: bel/boy = bel çevresi ÷ boy; 0,5'in altı sağlıklı, 0,5–0,6 artmış risk, 0,6 ve üstü yüksek risk sayılır.${bb ? ` Senin için ${sayi(bel)} ÷ ${sayi(p.boy)} ≈ ${iki(Math.round(bb.v * 100) / 100)} (${bb.ad.toLocaleLowerCase('tr')}).` : ' Bel ölçün olmadığı için senin değerini hesaplayamadım.'} Başka yöntemler: bel/kalça oranı (DSÖ sınırı ${h.kadin ? '0,85' : '0,90'})${bk ? `; seninki ≈ ${iki(Math.round(bk.v * 100) / 100)}` : ''}. İkisi de karın çevresindeki yağı BKİ'den daha iyi yansıtır.`; },
    ky: 'Hamilelikte bel ve bel/kalça ölçütleri geçerli değil; karın büyümesi bebekten. Bu dönemde ölçülerini yalnız kayıt için yazabilirsin.',
    cip: ['Belimi nasıl ölçerim?', 'BKİ nasıl hesaplanıyor?'], e: 'olcum', kaynak: 'Ashwell M ve ark., Obes Rev 2012;13:275 (bel/boy 0,5); DSÖ (WHO) 2008, Waist circumference and waist–hip ratio' },
  { id: 'formul-yag', alan: 'formul', k: [['yag orani nasil hesaplan', 14], ['yag oranim nasil', 14], ['vucut yagi nasil hesaplan', 14], ['navy formul', 14], ['navy', 10], ['yag orani formul', 14], ['vucut yag orani', 12], ['rfm', 10], ['yag yuzdesi', 12]],
    c: (h) => { const p = h.p; const y = yagDurumu(p); const o = (() => { try { return sonOlcumler().son || {}; } catch { return {}; } })(); const n = vucutYagi(p, o);
      return `Uygulama bunu şöyle hesaplıyor: ölçün varsa ABD Donanması (Navy, boyun ve bel${h.kadin ? ' ve kalça' : ''}) ile RFM (boy ÷ bel) yöntemlerinin ortalaması; ikisi 6 puandan çok ayrışırsa RFM; ölçü yoksa boy, kilo ve yaştan Deurenberg. Senin tahminin şu an ≈ %${ondalik(Math.round(y.oran * 10) / 10)} (${YONTEM_AD[y.yontem] || y.yontem})${n != null ? `; Navy tek başına ≈ %${ondalik(Math.round(n * 10) / 10)}` : ''}. Başka yöntemler: DEXA ve biyoelektrik tartılar ölçer ama onlar da ±birkaç puan şaşar; burada sayıdan çok aylık değişime bak.`; },
    ky: 'Hamilelikte yağ oranı tahminleri geçerli değil; vücuttaki su ve doku değişir. Bu dönemde Kiloa yağ oranı hesaplamaz.',
    cip: ['Başka hesap yöntemi var mı?', 'Bel/boy oranı nasıl hesaplanıyor?'], kaynak: 'Hodgdon ve Beckett, Naval Health Research Center 1984; Woolcott ve Bergman, Sci Rep 2018;8:10980 (RFM); Deurenberg ve ark., Br J Nutr 1991;65:105' },
  { id: 'formul-su', alan: 'formul', k: [['su hedefi nasil hesaplan', 14], ['su ihtiyaci nasil hesaplan', 14], ['su formul', 14], ['su hesab', 12], ['kilo basina su', 13], ['su ihtiyaci', 11]],
    c: (h) => { const p = h.p; const rk = referansKilo(p); const ml = suHedefi(p); return `Uygulama bunu şöyle hesaplıyor: kilogram başına ${SU_AYAR.mlKg} ml, en az ${ondalik(SU_AYAR.alt / 1000)} L, en çok ${ondalik(SU_AYAR.ust / 1000)} L; fazla yağ dokusu su istemediği için referans kilo kullanılır.${p.suHedef ? ' Sen hedefini elle yazmışsın; o geçerli.' : ` Senin için ${bir(rk)} kg × ${SU_AYAR.mlKg} ml ≈ ${ondalik(Math.round(ml / 100) / 10)} L; hareket ettiğin günlerde her yarım saate bir bardak eklenir.`} Başka yöntemler: EFSA yiyeceklerle gelen su dahil kadınlara günde ${ondalik(KILAVUZ.suKadin.deger)} L, erkeklere ${ondalik(KILAVUZ.suErkek.deger)} L önerir. İdrarın açık sarıysa genelde yeterli içiyorsun.`; },
    cip: ['Su nasıl eklenir?', 'Çay sudan sayılır mı?'], e: 'suEkle', kaynak: 'EFSA 2010, Dietary Reference Values for water; Kiloa su hedefi (calc.js SU_AYAR)' },
  { id: 'formul-protein', alan: 'formul', k: [['protein hedefi nasil hesaplan', 14], ['protein nasil hesaplan', 14], ['protein formul', 14], ['kilo basina protein', 13], ['gram protein kilo', 12], ['protein ihtiyaci nasil', 13], ['protein ihtiyacim', 11]],
    c: (h) => { const p = h.p, pl = h.pl; const rk = referansKilo(p); if (p.saglik?.bobrek) return `Uygulama böbrek bilgin olduğu için proteini doktorunun önerisine ya da kilogram başına daha düşük bir değere göre tutuyor: hedefin ${sayi(pl.protein)} g. Bu sayıyı doktorunla konuşmanı öneririm.`;
      return `Uygulama bunu şöyle hesaplıyor: referans kilo × kilogram başına gram. Referans kilo, şu anki kilon ile BKİ 27'deki kilo arasında hedefine en yakın olanı; seninki ${bir(rk)} kg. Bugünkü katsayın ${ondalik(pl.proteinGKg ?? 1.6)} g/kg, hedefin ${sayi(pl.protein)} g. Başka yöntemler: EFSA genel nüfus için ${iki(KILAVUZ.proteinRda.deger)} g/kg önerir (yalnız eksikliği önleyen alt sınır); kilo verirken kası korumak için araştırmalar 1,2–1,6 g/kg aralığını destekler. Fazla yağ dokusu protein istemediği için güncel kilonla çarpılmaz.`; },
    cip: ['Protein nereden alırım?', 'Kas kaybını nasıl önlerim?'], kaynak: 'Morton RW ve ark., Br J Sports Med 2018 (1,6 g/kg); Leidy HJ ve ark., Am J Clin Nutr 2015;101:1320S; EFSA 2012 protein DRV' },
  { id: 'formul-acik', alan: 'formul', k: [['kalori acigi nasil hesaplan', 14], ['acik nasil hesaplan', 14], ['7700', 12], ['bir kilo kac kalori', 14], ['1 kilo yag kac kalori', 14], ['kilo yag kac kalori', 14], ['haftalik kayip nasil hesaplan', 14], ['hedef kalori nasil hesaplan', 14], ['hedefim nasil hesaplan', 13], ['kac kalori eksik bir kilo', 14]],
    c: (h) => { const p = h.p, pl = h.pl; return `Uygulama bunu şöyle hesaplıyor: haftalık kayıp = kilonun seçtiğin yüzdesi; günlük açık = haftalık kayıp × 1 kg'ın enerjisi ÷ 7, sonra en çok 1.000 kcal ve harcamanın %30'u ile sınırlanır, hedef de ${h.kadin ? '1.200' : '1.500'} kcal tabanının altına inmez. Senin için açık ≈ ${kcalYaz(pl.acik)}, hedef ${kcalYaz(pl.hedef)}, 1 kg ≈ ${kcalYaz(pl.kgEnerji)}. Başka yöntemler: yaygın kural 1 kg yağ ≈ ${sayi(KCAL_KG)} kcal'dir; ama kaybın bir kısmı yağsız doku olduğu için gerçek değer vücut yağına göre değişir, uygulama bunu Forbes ve Hall modeliyle senin yağ tahmininden hesaplar. Zamanla vücut uyum sağladığı için kayıp düz bir çizgi gibi sürmez.`; },
    ky: 0, cip: ['Neden daha az yemiyorum?', 'Kilo verme neden yavaşlar?'], kaynak: 'Hall KD, Int J Obes 2008 (7700 kcal/kg yaklaşımı ve sınırları); Forbes GB, Ann N Y Acad Sci 2000; Kiloa güvenlik sınırları (calc.js plan)' },
  { id: 'formul-trend', alan: 'formul', k: [['trend nasil hesaplan', 14], ['trend cizgisi nasil', 14], ['haftalik ortalama nasil hesaplan', 14], ['trend formul', 14], ['ortalama nasil hesaplan', 13], ['tarti ortalamasi nasil', 13], ['hareketli ortalama', 13], ['trend ne demek', 12]],
    c: (h) => { const t = (() => { try { return trend(); } catch { return []; } })(); const son = t[t.length - 1];
      return `Uygulama bunu şöyle hesaplıyor: her gün trend, dünkü trendin üstüne bugünkü tartı ile farkın onda biri eklenerek güncellenir (üstel düzeltilmiş ortalama); tartılmadığın günler iki tartı arasında doğrusal doldurulur.${son && !h.kayit ? ` Son tartın ${bir(son.kg)} kg, trendin ${bir(son.trend)} kg.` : ''} Başka yöntemler: haftalık ortalama son yedi günün tartılarının basit ortalamasıdır; ikisi de su ve tuz oynamalarını süzer, tek tek sabah sayılarından daha güvenilir yönü gösterir.`; },
    cip: ['Tartı neden oynuyor?', 'Haftalık ortalamam ne?'], kaynak: 'Kiloa trend hesabı (calc.js trend, üstel düzeltme 0,1); Hall KD, Int J Obes 2008' },
  { id: 'formul-makro', alan: 'formul', k: [['makrolar nasil hesaplan', 14], ['makro formul', 14], ['karbonhidrat hedefi nasil', 14], ['yag hedefi nasil', 14], ['lif hedefi nasil', 14], ['makro dagilimi', 13], ['makro hesab', 13]],
    c: (h) => { const pl = h.pl; return `Uygulama bunu şöyle hesaplıyor: önce protein (referans kilo × g/kg) ${sayi(pl.protein)} g; yağ günlük kalorinin %28'i, gramı ${KILAVUZ.enerjiYag.deger} kcal'den ${sayi(pl.yag)} g; kalan kalori karbonhidrata, gramı ${KILAVUZ.enerjiKarb.deger} kcal'den ${sayi(pl.karb)} g; lif her 1.000 kcal için 14 g, seninki ${sayi(pl.lif)} g. Başka yöntemler: kimi planlar düşük karbonhidrat ya da yüksek yağ önerir; kalori ve protein aynıysa kilo kaybı benzer çıkar, bu yüzden sürdürebildiğin dağılım en iyisidir.`; },
    cip: ['Makro nedir?', 'Protein hedefi nasıl hesaplanıyor?'], kaynak: 'FAO 2003 enerji katsayıları; IOM 2005 Dietary Reference Intakes (lif 14 g/1000 kcal); Gardner CD ve ark., JAMA 2018;319:667 (DIETFITS)' },
  { id: 'formul-referans-kilo', alan: 'formul', k: [['referans kilo', 14], ['bki 27', 13], ['neden hedef kiloma gore', 13], ['hedef kilo nasil hesaplan', 14], ['ideal kilo nasil hesaplan', 14], ['ideal kilom', 12], ['ideal kilo', 11]],
    c: (h) => { const p = h.p; const alt = bkiKilo(18.5, p.boy), ust = bkiKilo(24.9, p.boy), r27 = bkiKilo(27, p.boy);
      return `Uygulama bunu şöyle hesaplıyor: boyuna göre BKİ'si 18,5–24,9 olan kilo aralığı "normal" sayılır; senin boyunda ${bir(alt)}–${bir(ust)} kg. Protein ve su hesabında ise referans kilo kullanılır: BKİ 27'deki kilo (${bir(r27)} kg) ile şimdiki kilon arasında, hedefine en yakın değer. Başka yöntemler: Devine ya da Robinson gibi eski "ideal kilo" formülleri yalnız boydan hesaplar ve vücut yapısını hiç hesaba katmaz. Tek bir ideal sayı yoktur; kilonun %${KILAVUZ.kayipYuzde.deger}–${KILAVUZ.kayipYuzde.ust}'unu vermek bile sağlığa belirgin iyi gelir.`; },
    ky: 'Hamilelikte hedef ya da ideal kilo hesabı yapılmaz; gebelikte beklenen değişimi doktorun izler.',
    cip: ['BKİ nasıl hesaplanıyor?', 'Hedefimi nasıl değiştiririm?'], e: 'daha', kaynak: 'DSÖ (WHO) BKİ sınıfları; NIH NHLBI 1998 (%5–10 kayıp); Kiloa referans kilo (calc.js referansKilo)' },
  { id: 'formul-goster', alan: 'formul', k: [['formulu goster', 14], ['formulleri goster', 14], ['formuller', 12], ['nasil hesapliyorsun', 13], ['hesaplari goster', 13], ['hangi formulleri kullaniyorsun', 14], ['formul', 9], ['hesaplama yontemi', 12]],
    c: (h) => { const pl = h.pl; return `Uygulama bunu şöyle hesaplıyor: dinlenme harcaması Mifflin‑St Jeor (senin için ${kcalYaz(pl.bmr)}), günlük harcama BMR × aktivite (${kcalYaz(pl.tdeeFormul)}), sonra kayıtlarından öğrenilen harcama; ${h.kayit ? 'bu dönemde hedef harcamaya eşittir' : `açık güvenlik sınırlarıyla kesilir ve hedef ${kcalYaz(pl.hedef)} olur`}. Başka yöntemler: Harris‑Benedict, Katch‑McArdle ve Cunningham da kullanılır; ayrıntı için birini sor. Her hesabın kaynağı uygulamanın içinde yazılı.`; },
    cip: ['BMR nasıl hesaplanıyor?', 'Başka hesap yöntemi var mı?', 'Kalori açığı nasıl hesaplanıyor?'], kaynak: 'Mifflin ve ark., Am J Clin Nutr 1990; Hall KD, Int J Obes 2008; Kiloa calc.js kaynak listesi' },
];
konulariKur([...FORMUL_KONULARI]);
