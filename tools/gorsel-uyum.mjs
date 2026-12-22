#!/usr/bin/env node
// 1.20.1 ad ve görsel uyumu denetimi: görsel gösteren her kayıt (yemek kataloğu, Mebran tarif listesi) için
// ad, bağlı dosya ve dosyanın alt metni. Adda geçen belirleyici malzeme dosyanın alt metninde yoksa ya da alt metinde
// adla çelişen bir meyve/malzeme varsa "aday" yazar; adaylar sonra gözle (pafta) denetlenir.
//   node tools/gorsel-uyum.mjs [--json yol] [--hepsi]
import { writeFileSync } from 'node:fs';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const { FOODS } = await import('../js/foods.js');
const { YEMEK_GORSELLERI, yemekGorseli } = await import('../js/yemekGorsel.js');
const { tarifListesi, tarifGorsel } = await import('../js/mebraTarif.js');

const kucuk = (s) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
// Belirleyici malzemeler: ad kökü → alt metinde aranacak kökler
export const MALZEME = {
  muz: ['muz'], ceviz: ['ceviz'], findik: ['findik'], fistik: ['fistik'], badem: ['badem'], ispanak: ['ispanak'], kiyma: ['kiyma', 'kiymali', 'etli'],
  peynir: ['peynir', 'kasar', 'lor', 'hellim'], kasar: ['kasar', 'peynir'], cikolata: ['cikolata', 'kakao'], kakao: ['kakao', 'cikolata'],
  cilek: ['cilek'], elma: ['elma'], visne: ['visne'], kiraz: ['kiraz'], portakal: ['portakal'], mandalina: ['mandalina'], limon: ['limon'],
  muzlu: ['muz'], yaban: ['yaban'], ahududu: ['ahududu'], bogurtlen: ['bogurtlen'], mango: ['mango'], ananas: ['ananas'], seftali: ['seftali'],
  kayisi: ['kayisi'], incir: ['incir'], hurma: ['hurma'], nar: ['nar'], uzum: ['uzum'], armut: ['armut'], karpuz: ['karpuz'], kavun: ['kavun'],
  mantar: ['mantar'], patates: ['patates'], patlican: ['patlican'], kabak: ['kabak'], havuc: ['havuc'], brokoli: ['brokoli'], karnabahar: ['karnabahar'],
  sucuk: ['sucuk'], pastirma: ['pastirma'], sosis: ['sosis'], tavuk: ['tavuk'], somon: ['somon'], ton: ['ton'], hamsi: ['hamsi'], karides: ['karides'],
  nohut: ['nohut'], mercimek: ['mercimek'], fasulye: ['fasulye'], bezelye: ['bezelye'], misir: ['misir'], domates: ['domates', 'salca', 'soslu'],
  yumurta: ['yumurta', 'omlet', 'menemen'], bal: ['bal'], tahin: ['tahin'], pekmez: ['pekmez'], hindistan: ['hindistan'], susam: ['susam'],
  yulaf: ['yulaf'], pirinc: ['pirinc', 'pilav'], bulgur: ['bulgur'], makarna: ['makarna', 'penne', 'spagetti'], erik: ['erik'], dut: ['dut'],
  kizilcik: ['kizilcik'], avokado: ['avokado'], salatalik: ['salatalik'], biber: ['biber'], sogan: ['sogan'], zeytin: ['zeytin'], kefir: ['kefir'], yogurt: ['yogurt'],
};
// Alt metinde görünürse ad bunu içermiyorsa çelişki sayılan, gözle kolay seçilen malzemeler
const CELISKI = ['cilek', 'muz', 'visne', 'kiraz', 'cikolata', 'yaban', 'ahududu', 'mango', 'ananas', 'portakal', 'nar', 'ispanak', 'kiyma', 'somon', 'karides', 'sucuk'];
const ekler = /(li|lı|lu|lü|siz|sız|suz|süz|i|ı|u|ü|si|sı|su|sü)$/;
function kokler(ad) {
  const s = kucuk(ad).replace(/\(.*?\)/g, ' ').split(/[^a-z]+/).filter(Boolean);
  const r = new Set();
  for (const w of s) for (const k of Object.keys(MALZEME)) if (w === k || (w.startsWith(k) && ekler.test(w.slice(k.length)) && w.length - k.length <= 3) || w.startsWith(k + 'l')) r.add(k);
  return r;
}
function denetle(ad, dosya, alt, kendi) {
  const a = kucuk(alt || ''), sebep = [];
  const kokA = kokler(ad);
  for (const k of kokA) if (!MALZEME[k].some((m) => a.includes(m))) sebep.push(`adda ${k}, görselde yok`);
  const adK = kucuk(ad);
  for (const c of CELISKI) if (a.includes(c) && !adK.includes(c) && !(c === 'muz' && adK.includes('banana'))) sebep.push(`görselde ${c}, adda yok`);
  return sebep;
}
// Gözle denetim sonucu (18 Aralık, paftalar): her paylaşılan görselde adın UYDUĞU durum. Adla uyan kayıt, görselde
// görünen malzemeyle çelişmeyen ya da malzemesi zaten görünmeyen (hamur içi dolgu: peynir, kaşar, zeytin, patates,
// kıyma) kayıttır. Uymayanlar uyumsuzdur; "yerine" varsa katalogdaki uyan görsele bağlanır, yoksa görseli kaldırılır.
const yok = (r) => new RegExp(`^(?!.*(${r}))`);
export const KURAL = {
  acma: yok('cikolata'), baklava: yok('cikolata|ceviz'), 'balkabagi-cig': yok('tatli'), 'beyaz-peynir': yok('domates|ekmek'),
  brownie: yok('beyaz|visne|ceviz|blondie'), 'bugday-unu': /./, 'bulgur-pilavi': yok('tavuk'), cacik: yok('semizotu'),
  cheesecake: yok('limon|frambuaz|lotus|cikolata|yaban|san sebastian|cilek|karamel|fistik|oreo|mango|bogurtlen|kabak|kadayif|brownie|ahududu|rocher|key lime|vanilya|kup|cup'),
  cookie: yok('fistik|lotus|yulaf|uzum|karamel|kuru meyve|sade|kakao'), cupcake: yok('cikolata'), 'dana-kiyma-cig': yok('kusbas'),
  dondurma: yok('sundae|cikolata|griye|fistik|karamel|findik|limon|affogato|kulah'), ekler: yok('(?<!beyaz )cikolata'),
  'fistik-ezmesi': /./, guellac: /./, hamburger: /./, 'haslanmis-yumurta': yok('salatalik'), humus: yok('havuc'),
  'ispanak-kiymali': /./, 'ispanakli-borek': /./, karnabahar: yok('firin|nohut'), kazandibi: yok('fistik'), kefir: yok('badem|cilek|smoothie'),
  kek: yok('havuc|muz|banana|hashas|findik|elma|tarcin|ceviz'), 'kruvasan-cikolatali': yok('badem|cilek|krema|cruffin'), kunefe: yok('cikolata'),
  kurabiye: yok('tavuk|puf'), 'kuru-ananas': /ananas/, 'kuru-erik': /erik/, 'kuru-incir': /incir/, 'kuru-kayisi': /kayisi/, 'kuru-visne': /visne/,
  lavas: yok('yumurta|durum'), leblebi: yok('mandalina'), 'meyve-suyu': yok('portakal'), 'meyveli-soda': yok('portakal|gazoz'),
  'elmali-tarcinli-kek': /./, 'meyveli-tart': /cilek|meyveli/, 'mevsim-salata': yok('roka|marul|semizotu'), mozzarella: /./, 'muffin-cikolatali': /cikolata/, 'muffin-yabanmersini': /yaban/, musakka: yok('kabak'),
  'nohutlu-tavuklu-pilav': /./, 'omlet-peynirli': /./, 'omlet-sade': yok('ispanak|mantar'), 'panna-cotta': yok('fistik'), 'patlican-salatasi': /./,
  pekmez: yok('tahin'), 'pilav-ustu-doner': /./, 'pide-kiymali': yok('kasar'), 'pogaca-sade': yok('uzum|scone'), profiterol: /./, 'protein-bar': yok('cikolata|karamel'),
  puding: /./, roka: yok('semizotu'), 'sahanda-yumurta': yok('ispanak'), 'san-sebastian': yok('cikolata'), 'sebze-corbasi': /./,
  simit: yok('tost|kurabiye|kek|domates|bagel|kasar'), 'somon-izgara': yok('brokoli'), 'tavuk-kofte': /./, 'tavuk-sis': /./, 'tavuk-sote': yok('mantar'),
  'ton-balikli-salata': /./, trilece: /./, waffle: /meyveli|mado/, 'yesil-mercimek-cig': /./, 'yesil-mercimek-yemegi': /./,
  'yogurt-tam-yagli': yok('elma|tarcin|bal|ceviz'), 'yulaf-lapasi': yok('muz|ceviz'), 'yulaf-muzlu-cevizli': /muz/, 'yulafli-kahvalti-kasesi': yok('cilek'), 'zeytinyagli-pirasa': yok('kabak'),
};
// 1.20.2 gözle denetim (19 Aralık, paftalar): yeni temsilî görseller adla uyuyor; metin aday diyor çünkü alt metinde dondurma, şanti, sos gibi süs geçiyor.
for (const d of ['mocha-kremali', 'dondurma-kulah-top', 'dondurmali-brownie', 'dondurmali-sufle', 'banana-split', 'uc-sutlu-pasta', 'cheesecake-cilekli', 'cheesecake-frambuazli', 'arabica-visneli-brownie']) KURAL[d] = /./;
export const YERINE = { cheesecake: [[/san sebastian/, 'san-sebastian']], 'yulaf-lapasi': [[/muz/, 'yulaf-muzlu-cevizli']] };
export function karar(s) {
  if (!s.sebep.length) return { durum: 'uyumlu' };
  const r = KURAL[s.dosya];
  if (!r) return { durum: 'kuralsiz' };
  const ad = kucuk(s.ad);
  if (r.test(ad)) return { durum: 'uyumlu', not: 'gözle uyar' };
  const y = (YERINE[s.dosya] || []).find(([re]) => re.test(ad));
  return { durum: 'uyumsuz', yerine: y ? y[1] : null };
}

const satirlar = [];
for (const f of FOODS) {
  const g = yemekGorseli(f.id); if (!g?.kapak) continue;
  const dosya = g.kapak.split('/').pop().replace('.webp', '');
  satirlar.push({ kaynak: 'yemek', id: f.id, ad: f.ad, dosya, alt: g.alt, temsili: !!g.temsili, sebep: denetle(f.ad, dosya, g.alt) });
}
for (const t of tarifListesi()) {
  const g = tarifGorsel(t.k); if (!g?.kapak) continue;
  const dosya = g.kapak.split('/').pop().replace('.webp', '');
  const alt = YEMEK_GORSELLERI[dosya]?.alt;
  satirlar.push({ kaynak: 'tarif', id: t.k, ad: t.ad, dosya, alt, temsili: g.temsili, sebep: denetle(t.ad, dosya, alt) });
}
const arg = process.argv.slice(2), ji = arg.indexOf('--json');
const aday = satirlar.filter((s) => s.sebep.length);
for (const x of satirlar) x.karar = karar(x);
const uyumsuz = satirlar.filter((x) => x.karar.durum === 'uyumsuz'), kuralsiz = satirlar.filter((x) => x.karar.durum === 'kuralsiz');
if (ji >= 0) writeFileSync(arg[ji + 1], JSON.stringify(satirlar, null, 1));
for (const s of (arg.includes('--hepsi') ? satirlar : [...uyumsuz, ...kuralsiz])) console.log(`${s.karar.durum}\t${s.kaynak}\t${s.id}\t${s.ad}\t${s.dosya}${s.karar.yerine ? ' -> ' + s.karar.yerine : ''}`);
console.log(`Görselli kayıt ${satirlar.length} (yemek ${satirlar.filter((s) => s.kaynak === 'yemek').length}, tarif ${satirlar.filter((s) => s.kaynak === 'tarif').length}); aday ${aday.length}; uyumsuz ${uyumsuz.length}; kuralsız ${kuralsiz.length}`);
