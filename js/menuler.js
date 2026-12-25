// Hazır günlük menüler: Türk mutfağından örnek günler. Her öğün kendi bütçesine ölçeklenir.
// Kalem: [besinId, porsiyonSırası, adet, sabit?]  sabit = ölçeklenmez (yumurta, çay, salata gibi).
// disari: dışarıda yenen öğünler (lokanta, davet); bunlarda "az tuzlu pişir" önerisi yapılamaz.
import { FOODS } from './foods.js';
import { besinDeger, ogunButceleri, gunlukSodyumSiniri, referansKilo, proteinKademesi } from './calc.js';
import { RAMAZAN_DAGILIM } from './mod.js';
import { ramazanMi, store, gun, uid } from './store.js';
import { tarifBul, TARIF_TUZ, azTuzluAd } from './tarifler.js';
import { besinIcerik, icerikBul, icerikBirlestir, butceDostu, tercihUyar, tercihOku } from './alerjen.js';
import { EK_MENULER, EK_MENU_TURLERI } from './menulerEk.js';

export const MENU_TURLERI = [
  { id: 'sef', ad: 'Şefin menüleri' },
  { id: 'ev', ad: 'Evde' },
  { id: 'is', ad: 'İş yeri' },
  { id: 'disarida', ad: 'Dışarıda' },
  { id: 'misafir', ad: 'Misafirlik' },
  { id: 'hafta-sonu', ad: 'Hafta sonu' },
  ...EK_MENU_TURLERI,
];

const S = true;
export const MENULER = [
  {
    id: 'klasik-ev', tur: 'ev', ad: 'Klasik ev günü', aciklama: 'Kuru fasulye, şehriyeli pilav, çoban salata ve ayran. Kahvaltı yumurtalı, öğlen tavuk sote.',
    ogunler: {
      kahvalti: [['haslanmis-yumurta', 0, 2, S], ['beyaz-peynir-light', 0, 2], ['domates', 0, 1, S], ['salatalik', 0, 1, S], ['siyah-zeytin', 0, 1, S], ['tam-bugday-ekmek', 0, 2], ['cay-sekersiz', 0, 2, S]],
      ogle: [['mercimek-corbasi', 0, 1], ['tavuk-sote', 0, 1], ['bulgur-pilavi', 0, 1], ['cacik', 1, 1, S]],
      aksam: [['kuru-fasulye', 0, 1], ['sehriyeli-pilav', 0, 0.75], ['coban-salata', 0, 1, S], ['ayran', 0, 1, S]],
      ara: [['elma', 0, 1, S], ['badem', 1, 1]],
    },
  },
  {
    id: 'menemen-zeytinyagli', tur: 'ev', ad: 'Menemen ve zeytinyağlı', aciklama: 'Menemen, beyaz peynir, zeytin, ekmek ve çay. Öğlen taze fasulye ve köfte, akşam fırın tavuk.',
    ogunler: {
      kahvalti: [['menemen', 0, 1], ['beyaz-peynir', 1, 1, S], ['siyah-zeytin', 0, 0.5, S], ['tam-bugday-ekmek', 0, 2], ['cay-sekersiz', 0, 1, S]],
      ogle: [['zeytinyagli-taze-fasulye', 0, 1], ['izgara-kofte', 1, 0.75], ['yogurt-light', 0, 1, S], ['kepekli-ekmek', 0, 1]],
      aksam: [['firin-tavuk-sebzeli', 0, 1], ['bulgur-pilavi', 0, 1], ['mevsim-salata', 0, 1, S]],
      ara: [['suzme-yogurt-yagsiz', 0, 1], ['cilek', 0, 1, S], ['badem', 1, 0.5]],
    },
  },
  {
    id: 'etli-nohut', tur: 'ev', ad: 'Etli nohut günü', aciklama: 'Etli nohut, şehriyeli pilav ve cacık. Kahvaltıda peynirli omlet, akşam ızgara levrek.',
    ogunler: {
      kahvalti: [['omlet-peynirli', 0, 1], ['domates', 0, 1, S], ['salatalik', 0, 1, S], ['cavdar-ekmek', 0, 2]],
      ogle: [['etli-nohut', 0, 1], ['sehriyeli-pilav', 0, 0.75], ['cacik', 1, 1, S]],
      aksam: [['ezogelin', 0, 1, S], ['levrek-izgara', 0, 1], ['roka', 1, 1, S], ['patates-haslanmis', 0, 1]],
      ara: [['kefir', 0, 1], ['ceviz', 1, 0.5]],
    },
  },
  {
    id: 'bakliyat', tur: 'ev', ad: 'Bütçe dostu bakliyat günü', butce: true, aciklama: 'Yeşil mercimek, bulgur pilavı ve yoğurt. Akşam kıymalı ıspanak ve barbunya.',
    ogunler: {
      kahvalti: [['haslanmis-yumurta', 0, 2, S], ['yulaf-ekmek', 0, 2], ['domates', 0, 1, S], ['salatalik', 0, 1, S], ['cay-sekersiz', 0, 2, S]],
      ogle: [['yesil-mercimek-yemegi', 0, 1], ['bulgur-pilavi', 0, 0.75], ['yogurt-light', 0, 1, S]],
      aksam: [['ispanak-kiymali', 0, 1], ['barbunya', 0, 1], ['tam-bugday-ekmek', 0, 1], ['yogurt-light', 0, 1, S]],
      ara: [['muz', 0, 1, S], ['kefir', 0, 1]],
    },
  },
  {
    id: 'firin-tavuk', tur: 'ev', ad: 'Fırın tavuk ve sebze', aciklama: 'Tepside tavuk ve patates, mevsim salatası ve ayran. Öğlen çorba ve zeytinyağlı pırasa.',
    ogunler: {
      kahvalti: [['omlet-sade', 0, 1], ['lor-yagsiz', 1, 0.5], ['domates', 0, 1, S], ['kepekli-ekmek', 0, 2]],
      ogle: [['tavuk-suyu-corba', 0, 1, S], ['zeytinyagli-pirasa', 0, 1], ['suzme-yogurt-yagsiz', 0, 1], ['tam-bugday-ekmek', 0, 1]],
      aksam: [['firin-tavuk-patates', 0, 1], ['mevsim-salata', 0, 1, S], ['ayran', 0, 1, S]],
      ara: [['armut', 0, 1, S], ['ceviz', 1, 0.5]],
    },
  },
  {
    id: 'yanina-gotur', tur: 'is', ad: 'İşe yanında götür', aciklama: 'Izgara tavuk göğsü, kısır, çoban salata ve ayran. Akşam ızgara köfte ve fırın sebze.',
    ogunler: {
      kahvalti: [['yulaf-lapasi', 0, 1], ['muz', 0, 1, S], ['ceviz', 1, 0.5]],
      ogle: [['tavuk-gogsu-izgara', 0, 1], ['kisir', 0, 1], ['coban-salata-sossuz', 1, 1, S], ['ayran', 0, 1, S]],
      aksam: [['izgara-kofte', 1, 1], ['firin-sebze', 0, 1], ['yogurt-light', 0, 1, S], ['tam-bugday-ekmek', 0, 1]],
      ara: [['suzme-yogurt-yagsiz', 0, 1], ['elma', 0, 1, S]],
    },
  },
  {
    id: 'esnaf-lokantasi', tur: 'is', disari: ['ogle'], ad: 'Esnaf lokantası', aciklama: 'Etli taze fasulye, bulgur pilavı, mercimek çorbası ve ayran. Akşam ızgara tavuk but.',
    ogunler: {
      kahvalti: [['haslanmis-yumurta', 0, 2, S], ['lor-yagsiz', 1, 0.5], ['domates', 0, 1, S], ['tam-bugday-ekmek', 0, 2], ['cay-sekersiz', 0, 2, S]],
      ogle: [['mercimek-corbasi', 0, 1], ['etli-taze-fasulye', 0, 1], ['bulgur-pilavi', 0, 1], ['ayran', 0, 1, S]],
      aksam: [['tavuk-but-izgara', 1, 1], ['ispanak-zeytinyagli', 0, 1], ['yogurt-tam-yagli', 0, 1, S]],
      ara: [['portakal', 0, 1, S], ['findik', 1, 1]],
    },
  },
  {
    id: 'ofis-hafif-aksam', tur: 'is', disari: ['ogle'], ad: 'Ofis günü, hafif akşam', aciklama: 'Izgara somon, bulgur pilavı, sebze çorbası ve salata. Öğlen tavuk şiş dürüm.',
    ogunler: {
      kahvalti: [['simit', 1, 1], ['beyaz-peynir-light', 0, 2], ['domates', 0, 1, S], ['salatalik', 0, 1, S], ['cay-sekersiz', 0, 2, S]],
      ogle: [['durum-tavuk-sis', 0, 1], ['ayran', 0, 1, S]],
      aksam: [['sebze-corbasi', 0, 1, S], ['somon-izgara', 0, 1], ['mevsim-salata', 0, 1, S], ['bulgur-pilavi', 0, 0.5]],
      ara: [['kefir', 0, 1], ['muz', 0, 1, S]],
    },
  },
  {
    id: 'yogun-gun', tur: 'is', disari: ['kahvalti', 'ogle'], ad: 'Yoğun gün / vardiya', aciklama: 'Nohutlu tavuklu pilav ve ayran. Kahvaltıda kaşarlı tost, akşam ızgara hamsi.',
    ogunler: {
      kahvalti: [['tost-kasarli', 0, 1], ['ayran', 0, 1, S]],
      ogle: [['nohutlu-tavuklu-pilav', 0, 1], ['ayran', 0, 1, S]],
      aksam: [['mercimek-corbasi', 0, 1], ['hamsi-izgara', 0, 1], ['mevsim-salata', 0, 1, S], ['tam-bugday-ekmek', 0, 1]],
      ara: [['protein-bar', 0, 1], ['elma', 0, 1, S]],
    },
  },
  {
    id: 'kebapci', tur: 'disarida', disari: ['aksam'], ad: 'Kebapçıda akıllı seçim', aciklama: 'Lavaş üstünde tavuk şiş, çoban salata ve ayran. Öğlen kuru fasulye ve pilav.',
    ogunler: {
      kahvalti: [['omlet-sade', 0, 1], ['beyaz-peynir', 1, 1, S], ['domates', 0, 1, S], ['kepekli-ekmek', 0, 2]],
      ogle: [['kuru-fasulye', 0, 1], ['pirinc-pilavi', 0, 0.5], ['tursu', 0, 1, S]],
      aksam: [['tavuk-sis', 1, 1], ['coban-salata', 0, 1, S], ['ayran', 0, 1, S], ['lavas', 0, 1]],
      ara: [['elma', 0, 1, S], ['yer-fistigi', 0, 0.5]],
    },
  },
  {
    id: 'balikci', tur: 'disarida', disari: ['aksam'], ad: 'Balıkçıda akşam', aciklama: 'Izgara levrek, roka ve haşlanmış patates. Kahvaltıda menemen, öğlen ızgara tavuk.',
    ogunler: {
      kahvalti: [['menemen', 0, 1], ['tam-bugday-ekmek', 0, 2], ['cay-sekersiz', 0, 2, S]],
      ogle: [['tavuk-gogsu-izgara', 0, 1], ['bulgur-pilavi', 0, 1], ['cacik', 1, 1, S]],
      aksam: [['levrek-izgara', 0, 1], ['roka', 1, 2, S], ['patates-haslanmis', 0, 1]],
      ara: [['suzme-yogurt-yagsiz', 0, 1], ['kiraz', 0, 1]],
    },
  },
  {
    id: 'pideci', tur: 'disarida', disari: ['ogle', 'aksam'], ad: 'Pideci ve dönerci', aciklama: 'Lahmacun, mevsim salatası ve yoğurt. Akşam tavuk döner ve bulgur pilavı.',
    ogunler: {
      kahvalti: [['haslanmis-yumurta', 0, 2, S], ['beyaz-peynir-light', 0, 1], ['cavdar-ekmek', 0, 2], ['salatalik', 0, 1, S]],
      ogle: [['lahmacun', 0, 1], ['mevsim-salata-sossuz', 0, 1, S], ['yogurt-light', 0, 1, S]],
      aksam: [['doner-tavuk', 0, 1], ['bulgur-pilavi', 0, 1], ['coban-salata', 0, 1, S]],
      ara: [['kefir', 0, 1], ['mandalina', 0, 2, S]],
    },
  },
  {
    id: 'misafirlik', tur: 'misafir', disari: ['aksam'], ad: 'Akşam misafirliği', aciklama: 'Etli yaprak sarma, kısır, çoban salata, baklava ve çay. Öğlen çorba ve ızgara tavuk.',
    ogunler: {
      kahvalti: [['yulaf-lapasi', 0, 1], ['muz', 0, 1, S], ['badem', 1, 0.5]],
      ogle: [['mercimek-corbasi', 0, 1], ['tavuk-gogsu-izgara', 0, 1], ['mevsim-salata', 0, 1, S]],
      aksam: [['etli-sarma', 1, 1], ['coban-salata', 0, 1, S], ['kisir', 0, 0.5], ['baklava', 0, 1, S], ['cay-sekersiz', 0, 1, S]],
      ara: [['elma', 0, 1, S], ['suzme-yogurt-yagsiz', 0, 1]],
    },
  },
  {
    id: 'dugun', tur: 'misafir', disari: ['aksam'], ad: 'Davet / düğün günü', aciklama: 'Et haşlama, düğün çorbası, cacık ve fırın sütlaç. Gündüz hafif: yumurta ve haşlanmış tavuk.',
    ogunler: {
      kahvalti: [['haslanmis-yumurta', 0, 2, S], ['lor-yagsiz', 1, 0.5], ['domates', 0, 1, S], ['tam-bugday-ekmek', 0, 2]],
      ogle: [['tavuk-gogsu-haslama', 0, 1], ['bulgur-pilavi', 0, 0.75], ['mevsim-salata-sossuz', 0, 1, S], ['yogurt-light', 0, 1, S]],
      aksam: [['dugun-corbasi', 0, 0.5], ['haslama-et', 0, 1], ['cacik', 1, 1, S], ['firin-sutlac', 0, 0.5, S]],
      ara: [['kefir', 0, 1], ['portakal', 0, 1, S]],
    },
  },
  {
    id: 'serpme', tur: 'hafta-sonu', ad: 'Hafta sonu serpme kahvaltı', aciklama: 'Sahanda yumurta, peynir çeşitleri, zeytin, bal, ekmek ve çay. Akşam köfte ve fırın sebze.',
    ogunler: {
      kahvalti: [['sahanda-yumurta', 0, 3], ['beyaz-peynir', 0, 1], ['kasar-light', 0, 1], ['yesil-zeytin', 0, 1, S], ['domates', 0, 1, S], ['salatalik', 0, 1, S], ['bal', 0, 1, S], ['tam-bugday-ekmek', 0, 2], ['cay-sekersiz', 0, 1, S]],
      ogle: [['mercimek-corbasi', 0, 1], ['gozleme-ispanakli', 1, 1], ['ayran', 0, 1, S]],
      aksam: [['izgara-kofte', 1, 1], ['firin-sebze', 0, 1], ['yogurt-light', 0, 1, S]],
      ara: [['karpuz', 0, 1, S], ['leblebi', 0, 1]],
    },
  },
  {
    id: 'pazar-mangal', tur: 'hafta-sonu', ad: 'Pazar kahvaltısı ve mangal', aciklama: 'Izgara tavuk pirzola, közlenmiş sebze, çoban salata ve lavaş. Kahvaltıda menemen.',
    ogunler: {
      kahvalti: [['menemen', 0, 1], ['beyaz-peynir-light', 0, 1], ['yesil-zeytin', 0, 1, S], ['domates', 0, 1, S], ['cavdar-ekmek', 0, 2], ['cay-sekersiz', 0, 2, S]],
      ogle: [['yayla-corbasi', 0, 1], ['kisir', 0, 1], ['ayran', 0, 1, S]],
      aksam: [['tavuk-pirzola', 0, 0.75], ['izgara-sebze', 0, 1], ['coban-salata', 0, 1, S], ['lavas', 0, 1]],
      ara: [['suzme-yogurt-yagsiz', 0, 1], ['cilek', 0, 1, S], ['findik', 1, 0.5]],
    },
  },
  // 1206: Şefin menüleri; afişteki öğün (js/menuAfis.js) kendi yemek kayıtlarıyla, günün ötekileri uygulamadaki yemeklerle
  {
    id: 'ege-sabahi', tur: 'sef', ad: 'Ege sabahı', aciklama: 'Otlu çılbır, domates, zeytin, ceviz, avokado ve ekmek. Akşam ızgara çipura.',
    ogunler: {
      kahvalti: [['ispanak-pose-yumurta', 0, 1], ['domates', 0, 1, S], ['ceviz', 0, 1], ['siyah-zeytin', 0, 0.5, S], ['avokado', 0, 0.5], ['tam-bugday-ekmek', 0, 2]],
      ogle: [['tavuk-gogsu-izgara', 0, 0.75], ['zeytinyagli-enginar', 0, 1], ['bulgur-pilavi', 0, 1], ['cacik', 1, 1, S]],
      aksam: [['cipura-izgara', 0, 1], ['patates-haslanmis', 0, 1], ['roka-salatasi', 0, 1, S]],
      ara: [['kefir', 0, 1], ['portakal', 0, 1, S], ['badem', 0, 1]],
    },
  },
  {
    id: 'deniz-esintisi', tur: 'sef', ad: 'Deniz esintisi', aciklama: 'Kaparili çıtır levrek ve narenciyeli kinoa salatası. Öğlen etli nohut.',
    ogunler: {
      kahvalti: [['haslanmis-yumurta', 0, 2, S], ['beyaz-peynir-light', 0, 1], ['salatalik', 0, 1, S], ['tam-bugday-ekmek', 0, 2], ['cay-sekersiz', 0, 2, S]],
      ogle: [['etli-nohut', 0, 1], ['pirinc-pilavi', 0, 0.75], ['yogurt-light', 0, 1, S]],
      aksam: [['kuskonmazli-levrek', 0, 1], ['portakalli-kinoa', 0, 1]],
      ara: [['suzme-yogurt-yagsiz', 0, 1], ['cilek', 0, 1, S], ['ceviz', 0, 2]],
    },
  },
  {
    id: 'ocak-basi', tur: 'sef', ad: 'Ocak başı', aciklama: 'Beğendili dana incik, nohutlu firik, mor lahana salatası ve yoğurt. Öğlen tavuk şiş.',
    ogunler: {
      kahvalti: [['omlet-peynirli', 0, 1], ['domates', 0, 1, S], ['tam-bugday-ekmek', 0, 2], ['cay-sekersiz', 0, 2, S]],
      ogle: [['mercimek-corbasi', 0, 1], ['tavuk-sis', 1, 1], ['bulgur-pilavi', 0, 0.75], ['mevsim-salata', 0, 1, S]],
      aksam: [['begendili-incik', 0, 1], ['mor-lahana-salatasi', 0, 1], ['yogurt-tam-yagli', 0, 0.5]],
      ara: [['suzme-yogurt-yagsiz', 0, 1], ['mandalina', 0, 2, S], ['badem', 0, 1]],
    },
  },
  {
    id: 'guc-kasesi-gunu', tur: 'sef', ad: 'Antrikot kasesi günü', aciklama: 'Tahin soslu antrikot, siyah pirinç, avokado, brokoli ve nohut. Akşam ızgara somon.',
    ogunler: {
      kahvalti: [['yulafli-kahvalti-kasesi', 0, 1], ['haslanmis-yumurta', 0, 1, S], ['badem', 0, 1]],
      ogle: [['guc-kasesi', 0, 1], ['avokado', 0, 0.5]],
      aksam: [['somon-izgara', 0, 1], ['firin-sebze', 0, 1], ['patates-haslanmis', 0, 1]],
      ara: [['kefir', 0, 1], ['muz', 0, 1], ['ceviz', 0, 2]],
    },
  },
  ...EK_MENULER,
];

const besinBy = new Map(FOODS.map((f) => [f.id, f]));
// "t:<tarif>" kalemi: tarifin 100 g değeri ve bir porsiyonu besin satırı biçiminde. tarif alanı ekranın tarifi açması, kaydın
// tarif kaydı sayılması ve alışveriş listesi için. tuzPay: sodyumun tencereye atılan tuzdan gelen payı ("az tuzlu" yalnız onu yarıya indirir).
const TUZ_NA = (besinBy.get('tuz')?.s || 38758) / 100; // mg / g
const tarifSatiri = (id) => {
  const t = tarifBul(id);
  if (!t) return null;
  const o = 100 / t.porsiyonG, d = t.deger;
  return { id: 't:' + id, tarif: id, ad: t.ad, kat: 'Ev Yemekleri', k: d.k * o, p: d.p * o, c: d.c * o, f: d.f * o, l: d.l * o, s: d.s * o,
    por: [[t.porAd || '1 porsiyon', t.porsiyonG]], tuzPay: d.s > 0 ? Math.min(1, ((TARIF_TUZ[id] || 0) * TUZ_NA) / t.porsiyon / d.s) : 0 };
};
const besin = (id) => {
  if (!besinBy.has(id) && id.startsWith('t:')) { const b = tarifSatiri(id.slice(2)); if (b) besinBy.set(id, b); }
  return besinBy.get(id);
};

// ---------- Menünün özellikleri (süzgeçler): kalemlerden türetilir, menüye yazılmaz ----------
const kalemIcerik = (f) => (f.startsWith('t:') ? tarifBul(f.slice(2))?.icerik : icerikBul([{ fid: f }])) || { alerjen: [], bilinmeyen: [f] };
const ozellik = new Map();
export const MENU_SUZGEC = [
  { id: 'pratik', ad: '20 dakikada', kural: 'Tarifi olan her yemek en çok 20 dakikada hazır.' },
  { id: 'butce', ad: 'Bütçe dostu', kural: 'Kırmızı et az; balık olarak yalnız hamsi; kinoa, avokado, karides gibi pahalı malzeme yok.' },
  { id: 'protein', ad: 'Yüksek protein', kural: 'Kalorinin en az dörtte biri proteinden.' },
  { id: 'vejetaryen', ad: 'Vejetaryen', kural: 'Et, tavuk ve balık yok.' },
  { id: 'vegan', ad: 'Vegan', kural: 'Et, balık, süt, yumurta ve bal yok.' },
  { id: 'glutensiz', ad: 'Glutensiz malzeme', kural: 'Tariflerde buğday, arpa, çavdar ve yulaf yok. Çölyakta paketli malzemenin “glutensiz” yazısına da bak.' },
  { id: 'sutsuz', ad: 'Sütsüz', kural: 'Süt, yoğurt, peynir ve tereyağı yok.' },
];
// { icerik, tarifler: [id], suzgec: Set, sure: en uzun tarif dakikası }
export function menuOzellikleri(menu) {
  if (ozellik.has(menu.id)) return ozellik.get(menu.id);
  const kalemler = Object.values(menu.ogunler).flat();
  const fid = [...new Set(kalemler.map(([f]) => f))];
  const icerik = icerikBirlestir(fid.map(kalemIcerik));
  const tarifler = fid.filter((f) => f.startsWith('t:')).map((f) => tarifBul(f.slice(2)));
  const hepsiTarif = tarifler.length === fid.length;
  let k = 0, p = 0;
  for (const [f, pi, m] of kalemler) { const b = besin(f), g = (b.por[pi] || b.por[0])[1] * m; k += (b.k * g) / 100; p += (b.p * g) / 100; }
  const suzgec = new Set();
  const bilinen = !icerik.bilinmeyen.length;
  if (hepsiTarif && tarifler.every((t) => t.sure <= 20)) suzgec.add('pratik');
  if (menu.butce || (hepsiTarif && tarifler.every(butceDostu))) suzgec.add('butce'); // butce: true → tarifsiz yemekli eski menüde elle
  if ((p * 4) / k >= 0.25) suzgec.add('protein');
  if (icerik.vejetaryen) suzgec.add('vejetaryen');
  if (icerik.vegan) suzgec.add('vegan');
  if (bilinen && !icerik.alerjen.includes('gluten')) suzgec.add('glutensiz');
  if (bilinen && !icerik.alerjen.includes('sut')) suzgec.add('sutsuz');
  const o = { icerik, tarifler: tarifler.map((t) => t.id), hepsiTarif, suzgec, sure: Math.max(0, ...tarifler.map((t) => t.sure)) };
  ozellik.set(menu.id, o);
  return o;
}
// Listelenecek menüler: Ramazan menüleri yalnız Ramazan modunda (ve önce); kişinin tercihine (js/alerjen.js) uymayan gizlenir
export function menuListesi({ tarih, tur = 'hepsi', suzgec = [], tercih = tercihOku() } = {}) {
  const r = ramazanMi(tarih);
  const l = MENULER.filter((m) => (m.tur === 'ramazan' ? r : true) && (tur === 'hepsi' || m.tur === tur))
    .filter((m) => { const o = menuOzellikleri(m); return suzgec.every((x) => o.suzgec.has(x)) && tercihUyar(o.icerik, tercih); });
  return r ? [...l.filter((m) => m.tur === 'ramazan'), ...l.filter((m) => m.tur !== 'ramazan')] : l;
}
const kalemKcal = (k) => { const b = besin(k.f); return (b.k * k.g * k.m) / 100; };
const kalemNa = (k) => { const b = besin(k.f); return ((b.s || 0) * k.g * k.m * (k.azTuz ? azTuzCarpani(b) : 1)) / 100; };
const ADIM = 0.25;

// ---------- Tuz ----------
// Sodyum sınırı aşılırsa önce bu takaslar denenir (sırayla): light peynir, daha az zeytin, turşu yerine salata, ayran yerine yoğurt + su.
export const TUZ_TAKAS = [
  { kaynak: 'tursu', yerine: 'mevsim-salata-sossuz', not: 'Turşu yerine sossuz salata' },
  { kaynak: 'ayran', yerine: 'yogurt-light', not: 'Ayran yerine yoğurt + su (tuzsuz)' },
  { kaynak: 'beyaz-peynir', yerine: 'beyaz-peynir-light', not: 'Tam yağlı yerine light beyaz peynir' },
  { kaynak: 'kasar-peyniri', yerine: 'kasar-light', not: 'Kaşar yerine light kaşar' },
  { kaynak: 'siyah-zeytin', yarim: true, not: 'Zeytin yarıya indi' },
  { kaynak: 'yesil-zeytin', yarim: true, not: 'Zeytin yarıya indi' },
  { kaynak: 'beyaz-peynir-light', yerine: 'lor-yagsiz', not: 'Beyaz peynir yerine yağsız lor (daha az tuzlu)' },
];
// Evde pişen yemeklerde tuz yarıya indirilebilir ("az tuzlu pişir"). Veritabanındaki ev yemekleri ~%1 tuzla
// pişmiş değerlerdir (bir kase mercimek çorbası ~800 mg sodyum); tuzu yarıya indirmek tadı az değiştirir, sodyumu belirgin düşürür.
export const AZ_TUZ_ORANI = 0.5;
// Tarif kaleminde yalnız eklenen tuz yarılanır (peynirin, ekmeğin kendi tuzu kalır); hazır yemek kaydında ayrım bilinmez, tamamı
function azTuzCarpani(b) { return b.tuzPay == null ? AZ_TUZ_ORANI : 1 - b.tuzPay * (1 - AZ_TUZ_ORANI); }
// "Pirinç pilavı (tereyağlı)" → "Pirinç pilavı (tereyağlı, az tuzlu)"
export { azTuzluAd };
const PISEN_KAT = new Set(['Ev Yemekleri', 'Çorbalar', 'Baklagil']);
const PISEN_ID = new Set(['menemen', 'omlet-sade', 'omlet-peynirli', 'sahanda-yumurta', 'cacik', 'coban-salata', 'mevsim-salata', 'kisir',
  'pirinc-pilavi', 'bulgur-pilavi', 'makarna-sade', 'makarna-salcali', 'makarna-tam-bugday', 'izgara-kofte', 'tavuk-kofte', 'tavuk-sis',
  'tavuk-gogsu-izgara', 'tavuk-gogsu-haslama', 'tavuk-but-izgara', 'haslama-et', 'izgara-sebze', 'firin-patates', 'levrek-izgara', 'hamsi-izgara']);
export const evdePisebilir = (fid) => (fid.startsWith('t:') ? besin(fid)?.tuzPay > 0.2 : PISEN_ID.has(fid) || PISEN_KAT.has(besinBy.get(fid)?.kat));
// Tuzlu kalem küçülünce kalori bu az tuzlu kalemlerle tamamlanır (öğüne göre).
const DENGE = { kahvalti: [['muz', 0], ['ceviz', 0], ['sut-yarim-yagli', 0]], ogle: [['pirinc-haslanmis', 0], ['patates-haslanmis', 0], ['muz', 0]], aksam: [['pirinc-haslanmis', 0], ['patates-haslanmis', 0], ['elma', 0]], ara: [['muz', 0], ['ceviz', 0], ['kuru-kayisi', 1]] };

// ---------- Protein (Diyetisyen denetimi P1-2, 17 Aralık) ----------
// Ölçeklenen menüler planın protein hedefinin ancak %55–75'ini veriyordu (1.230 kcal'lik kadın: 64–80 g / 111 g): ekmek,
// pilav, patates ve meyve büyüyor, protein kaynağı büyümüyordu. Tuz adımlarından sonra, her öğünün kalorisi korunarak
// düşük proteinli dolgu (protein enerjisi < %17) çeyrek porsiyon küçülür, yerine öğünün protein kaynağı büyür (en çok
// iki katı) ya da öğüne az tuzlu bir protein eklenir. Dolgu en az yarısına iner (tabakta tahıl ve sebze kalır).
// Hedef: planın proteininin %90'ı, ama enerjinin %35'inden çok değil (düşük kalorili günde aşırı protein yok).
// Böbrek hastalığında protein sınırı kişiye özel (calc.js): bu adım hiç çalışmaz.
export const PROTEIN_DENGE = { hedefPay: 0.9, enerjiUst: 0.35, dolguOran: 0.17, kaynakOran: 0.3, kaynakKat: 2, dolguAlt: 0.5 };
const PROTEIN_EK = { kahvalti: [['lor-yagsiz', 1], ['suzme-yogurt-yagsiz', 0]], ogle: [['suzme-yogurt-yagsiz', 0]], aksam: [['suzme-yogurt-yagsiz', 0]], ara: [['suzme-yogurt-yagsiz', 0], ['kefir', 0]] };
// Bitkisel günde süt ürünü eklenemez: haşlanmış mercimek ve leblebi
const PROTEIN_EK_VEGAN = { kahvalti: [['leblebi', 0]], ogle: [['mercimek-haslanmis', 1]], aksam: [['mercimek-haslanmis', 1]], ara: [['leblebi', 0]] };
const kalemP = (k) => (besin(k.f).p * k.g * k.m) / 100;
const pOran = (f) => { const b = besin(f); return b.k > 0 ? (b.p * 4) / b.k : 0; };

function kalemYap([f, pi, m, sabit]) {
  const b = besin(f);
  if (!b) throw new Error('Menüde bilinmeyen besin: ' + f);
  const [porAd, g] = b.por[pi] || b.por[0];
  return { f, pi, porAd, g, m, sabit: !!sabit, m0: m, mOrj: m };
}

// Bir öğünü bütçesine ölçekle: esnek kalemleri birlikte büyüt/küçült, çeyrek porsiyona yuvarla, sonra ince ayar.
// kilitli: tuz için küçültülen kalemler (yeniden büyütülmez).
function olcekle(k, butce) {
  const sabitK = k.filter((x) => x.sabit || x.kilit).reduce((a, x) => a + kalemKcal(x), 0);
  const esnek = k.filter((x) => !x.sabit && !x.kilit);
  const esnekK = esnek.reduce((a, x) => a + kalemKcal({ ...x, m: x.m0 }), 0);
  if (!esnek.length || esnekK <= 0) return;
  const f = Math.min(2.5, Math.max(0.4, (butce - sabitK) / esnekK));
  for (const x of esnek) x.m = Math.max(ADIM, Math.round((x.m0 * f) / ADIM) * ADIM);
  const toplam = () => k.reduce((a, x) => a + kalemKcal(x), 0);
  for (let tur = 0; tur < 12; tur++) {
    const hata = toplam() - butce;
    let enIyi = null;
    for (const x of esnek) {
      for (const d of [ADIM, -ADIM]) {
        if (x.m + d < ADIM || x.m + d > Math.max(x.m0 * 3, 2)) continue;
        const yeni = Math.abs(hata + (d * besin(x.f).k * x.g) / 100);
        if (yeni < Math.abs(hata) - 1 && (!enIyi || yeni < enIyi.yeni)) enIyi = { x, d, yeni };
      }
    }
    if (!enIyi) break;
    enIyi.x.m += enIyi.d;
  }
}
const cikti = (k) => k.filter((x) => x.m > 0).map((x) => {
  const b = besin(x.f);
  const gram = x.g * x.m;
  const d = besinDeger(b, gram);
  if (x.azTuz) d.s = Math.round(d.s * azTuzCarpani(b));
  return { besin: b, ...(b.tarif ? { tarif: b.tarif } : {}), ad: x.azTuz ? azTuzluAd(b.ad) : b.ad, azTuz: !!x.azTuz, porAd: x.porAd, porG: x.g, mik: x.m, gram, ...d };
});

// Menüyü hedef kaloriye göre öğün öğün ölçekler; gün sodyumu naSinir'i (hedefin %125'i) aşmayacak şekilde düzeltir.
// Payı sıfır olan öğün (Ramazan'da öğle) atlanır; Ramazan menüsü her zaman Ramazan dağılımıyla ölçeklenir.
export function menuOlcekle(menu, hedef, p, naSinir = gunlukSodyumSiniri(p)) {
  const butceler = menu.tur === 'ramazan' ? Object.fromEntries(Object.entries(RAMAZAN_DAGILIM).map(([o, y]) => [o, Math.round((hedef * y) / 100)])) : ogunButceleri(hedef, p);
  const og = Object.fromEntries(Object.entries(menu.ogunler).filter(([o]) => butceler[o] > 0).map(([o, l]) => [o, l.map(kalemYap)]));
  // Kendiliğinden eklenen kalem (denge, protein) menüde olmayan bir alerjeni ya da hayvansal ürünü getiremez: vegan gün vegan kalır
  const ic = menuOzellikleri(menu).icerik;
  const ekUygun = (f) => { const g = besinIcerik(f); return !!g && ![...g].some((x) => (x === 'et' ? !ic.et : x === 'bal' ? ic.vegan : !ic.alerjen.includes(x))); };
  for (const [o, k] of Object.entries(og)) olcekle(k, butceler[o]);
  const gunNa = () => Object.values(og).flat().reduce((a, x) => a + kalemNa(x), 0);
  const icSinir = naSinir - 15; // kalem başına yuvarlama payı
  const notlar = [];
  const kucuk = new Set(), eklenen = new Set(); // özet notlar için
  const kisaAd = (f) => besin(f).ad.replace(/ \(.*\)$/, '').toLocaleLowerCase('tr');
  // Öğünün kalorisini yalnızca az tuzlu denge kalemiyle bütçeye getir (diğer kalemler büyümez, tuz geri gelmez).
  const ogunK = (k) => k.reduce((a, x) => a + kalemKcal(x), 0);
  const dengele = (o) => {
    const k = og[o];
    const butce = butceler[o];
    let d = k.find((x) => x.denge);
    if (ogunK(k) < butce * 0.97 && !d) {
      const aday = (DENGE[o] || DENGE.ara).filter(([f]) => ekUygun(f));
      const [f, pi] = aday.find(([f]) => !k.some((x) => x.f === f)) || aday[0] || ['muz', 0];
      d = k.find((x) => x.f === f);
      if (!d) { d = { ...kalemYap([f, pi, 0]), m0: 0 }; k.push(d); }
      d.denge = true;
      eklenen.add(kisaAd(d.f));
    }
    // Takasla gelen kalem daha kalorili olabilir (ayran yerine yoğurt): öğün bütçeyi aşarsa kilitsiz kalemler çeyrek porsiyon küçülür
    while (ogunK(k) > butce * 1.03) {
      const fazla = ogunK(k) - butce;
      let en = null;
      for (const x of k) {
        if (x.sabit || x.kilit || x.denge || x.m - ADIM < Math.min(x.mOrj ?? x.m0, 0.5) - 1e-9) continue;
        const kalan = Math.abs(fazla - kalemKcal({ ...x, m: ADIM }));
        if (kalan < fazla && (!en || kalan < en.kalan)) en = { x, kalan };
      }
      if (!en) break;
      en.x.m -= ADIM;
    }
    if (!d) return;
    while (ogunK(k) < butce * 0.97 && d.m < 6) d.m += ADIM;
    while (ogunK(k) - kalemKcal({ ...d, m: ADIM }) > butce * 1.03 && d.m > ADIM) d.m -= ADIM;
  };
  // 0) Evde pişen yemeklerde tuzu yarıya indir (en tuzlu yemekten başlayarak)
  const disari = new Set(menu.disari || []);
  const azTuzlu = [];
  while (gunNa() > icSinir) {
    let en = null;
    for (const [o, k] of Object.entries(og)) {
      if (disari.has(o)) continue;
      for (const x of k) if (!x.azTuz && x.m > 0 && evdePisebilir(x.f) && (!en || kalemNa(x) > kalemNa(en))) en = x;
    }
    if (!en || kalemNa(en) < 40) break;
    en.azTuz = true;
    azTuzlu.push(besin(en.f).ad.replace(/ \(.*\)$/, '').toLocaleLowerCase('tr'));
  }
  if (azTuzlu.length) notlar.push(`Evde pişirirken tuzu yarıya indir: ${azTuzlu.join(', ')}`);
  // 1) Düşük tuzlu takaslar (gram korunur)
  const takaslar = new Set();
  for (const t of TUZ_TAKAS) {
    if (gunNa() <= icSinir) break;
    for (const [o, k] of Object.entries(og)) for (const x of k) {
      if (x.f !== t.kaynak || x.m <= 0) continue;
      if (t.yarim) x.m = Math.max(ADIM, Math.round((x.m / 2) / ADIM) * ADIM);
      else {
        const b = besin(t.yerine);
        const pi = Math.min(x.pi, b.por.length - 1);
        const g = b.por[pi][1];
        x.m = Math.max(ADIM, Math.round(((x.g * x.m) / g) / ADIM) * ADIM); x.f = t.yerine; x.pi = pi; x.porAd = b.por[pi][0]; x.g = g;
      }
      x.kilit = true;
      takaslar.add(t.not);
      dengele(o);
    }
  }
  // 2) Hâlâ fazlaysa: kalori başına en tuzlu kalemi çeyrek porsiyon küçült (ana yemek en az yarım porsiyon kalır),
  //    eksilen kaloriyi aynı öğünde az tuzlu kalemle (pirinç, patates, meyve, ceviz) tamamla.
  for (let i = 0; i < 120 && gunNa() > icSinir; i++) {
    let en = null;
    for (const [o, k] of Object.entries(og)) for (const x of k) {
      if (x.denge) continue;
      const taban = Math.min(x.mOrj ?? x.m0, 0.5);
      if (x.m - ADIM < taban - 1e-9) continue;
      const b = besin(x.f);
      const yog = (b.s || 0) / Math.max(20, b.k);
      if (yog > 0.8 && (!en || yog > en.yog)) en = { o, x, yog };
    }
    if (!en) break;
    en.x.m -= ADIM;
    kucuk.add(kisaAd(en.x.f));
    dengele(en.o);
  }
  // 3) Protein dengesi (yukarıda PROTEIN_DENGE)
  const proteinNot = { ek: new Set(), az: new Set() };
  if (p && !p.saglik?.bobrek && p.boy && p.kilo) {
    const PD = PROTEIN_DENGE;
    const hedefP = Math.min(referansKilo(p) * proteinKademesi(p).gKg * PD.hedefPay, (hedef * PD.enerjiUst) / 4);
    const gunP = () => Object.values(og).flat().reduce((a, x) => a + kalemP(x), 0);
    const tukenen = new Set();
    for (let i = 0; i < 80 && gunP() < hedefP; i++) {
      // Küçülecek dolgu: protein enerjisi en düşük, kalorisi en büyük adım
      let az = null;
      for (const [o, k] of Object.entries(og)) for (const x of k) {
        if (x.sabit || tukenen.has(x) || pOran(x.f) >= PD.dolguOran) continue;
        const alt = Math.max(ADIM, (x.mOrj ?? x.m0) * PD.dolguAlt);
        if (x.m - ADIM < alt - 1e-9) continue;
        const puan = pOran(x.f) - kalemKcal({ ...x, m: ADIM }) / 1000;
        if (!az || puan < az.puan) az = { o, x, puan };
      }
      if (!az) break;
      const k = og[az.o];
      // Büyüyecek protein kaynağı: önce öğündeki kaynaklar (proteince en zengini önce), tuz ya da bütçe tutmazsa
      // PROTEIN_EK'ten az tuzlu bir kalem (süzme yoğurt, lor, kefir). Hiçbiri tutmazsa bu dolgu bir daha denenmez.
      const ust = (x) => Math.max(x.pEk ? 2 : 1, (x.mOrj ?? x.m0) * PD.kaynakKat) + 1e-9;
      const adaylar = k.filter((x) => !x.sabit && pOran(x.f) >= PD.kaynakOran && x.m + ADIM <= ust(x)).sort((x, y) => pOran(y.f) - pOran(x.f));
      for (const [f, pi] of (ic.vegan ? PROTEIN_EK_VEGAN : PROTEIN_EK)[az.o] || PROTEIN_EK.ara) {
        if (!besin(f) || !ekUygun(f) || adaylar.some((x) => x.f === f)) continue;
        if (k.some((x) => x.f === f)) continue; // öğünde var ama sınırında
        adaylar.push({ ...kalemYap([f, pi, 0]), m0: 0, mOrj: 0, pEk: true });
      }
      const onceK = ogunK(k), onceNa = gunNa();
      let kaynak = null;
      for (const aday of adaylar) {
        const yeni = aday.pEk && !k.includes(aday);
        if (yeni) k.push(aday);
        const m0 = aday.m;
        az.x.m -= ADIM;
        let n = 0;
        while (ogunK(k) < onceK - 10 && n++ < 8 && aday.m + ADIM <= ust(aday)) aday.m += ADIM;
        // Öğün bütçeden önceki hâlinden fazla ve %3'ten fazla sapmaz (adımlar birikip kayma yapmasın); tuz sınırı aşılmaz
        const b = butceler[az.o], sapma = Math.abs(ogunK(k) - b);
        const tutar = aday.m > m0 && sapma <= Math.max(Math.abs(onceK - b), b * 0.03) && !(gunNa() > icSinir && gunNa() > onceNa);
        if (tutar) { kaynak = aday; break; }
        az.x.m += ADIM; aday.m = m0;
        if (yeni) k.splice(k.indexOf(aday), 1);
      }
      if (!kaynak) { tukenen.add(az.x); continue; }
      if (kaynak.pEk) proteinNot.ek.add(kisaAd(kaynak.f));
      proteinNot.az.add(kisaAd(az.x.f));
    }
    for (const k of Object.values(og)) for (let j = k.length - 1; j >= 0; j--) if (k[j].pEk && !(k[j].m > 0)) k.splice(j, 1);
  }
  // 4) Güvenli alt sınır: hedef tabanın kendisiyse (E 1500 / K 1200) porsiyon yuvarlaması günü tabanın altına düşürmesin
  const taban = Math.min(hedef, p?.cinsiyet === 'k' ? 1200 : 1500);
  const gunK = () => Object.values(og).reduce((a, k) => a + cikti(k).reduce((b, x) => b + x.k, 0), 0);
  for (let i = 0; i < 12 && gunK() < taban; i++) {
    const eksik = taban - gunK(), na0 = gunNa();
    let en = null;
    for (const [o, k] of Object.entries(og)) for (const x of k) {
      if (!(x.m > 0) || (x.sabit && besin(x.f).k > 120)) continue;
      const ek = kalemKcal({ ...x, m: ADIM });
      if (ek < 5 || na0 + kalemNa({ ...x, m: ADIM }) > icSinir) continue;
      const puan = (ek >= eksik ? ek - eksik : 200 + eksik - ek) + Math.max(0, ogunK(k) + ek - butceler[o] * 1.05) * 10 + (ogunK(k) + ek > butceler[o] * 1.115 ? 5000 : 0); // öğün payı ancak başka yol yoksa aşılır
      if (!en || puan < en.puan) en = { x, puan };
    }
    if (!en) break;
    en.x.m += ADIM;
  }
  const sonuc = {};
  let toplam = 0, na = 0;
  for (const [o, k] of Object.entries(og)) {
    const liste = cikti(k);
    const kk = liste.reduce((a, x) => a + x.k, 0);
    sonuc[o] = { liste, k: kk, butce: butceler[o] };
    toplam += kk;
    na += liste.reduce((a, x) => a + x.s, 0);
  }
  if (takaslar.size) notlar.push(`Takas: ${[...takaslar].map((x, i) => (i ? x.charAt(0).toLocaleLowerCase('tr') + x.slice(1) : x)).join('; ')}`);
  if (kucuk.size) notlar.push(`Daha küçük porsiyon: ${[...kucuk].join(', ')}`);
  if (eklenen.size) notlar.push(`Kalori açığı için eklendi: ${[...eklenen].join(', ')}`);
  if (proteinNot.az.size && notlar.length < 4) notlar.push(`Protein için${proteinNot.ek.size ? ` eklendi: ${[...proteinNot.ek].join(', ')};` : ''} azaltıldı: ${[...proteinNot.az].join(', ')}`);
  return { ogunler: sonuc, toplam, sodyum: na, naSinir, tuzNotlari: notlar };
}

// ---------- Menüyü öğünlere ve haftalık menüye bağlama ----------
// Ekranda gösterim: çeyrek adımlar kesirle ("1¼ porsiyon"), adında birimi yazan yan ürün birimiyle ("Tam buğday ekmeği", "1½ dilim")
const KESIR = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
export const kesirYaz = (n) => { const tam = Math.floor(n + 1e-9), k = KESIR[Math.round((n - tam) * 100) / 100]; return k ? `${tam || ''}${k}` : String(Math.round(n * 100) / 100).replace('.', ','); };
export function satirGosterim({ ad, mik, porAd }) {
  const y = /^(.*) \(1 ([^()]+)\)$/.exec(ad);
  if (y && /^1 porsiyon$/.test(porAd)) return { ad: y[1], miktar: `${kesirYaz(mik)} ${y[2]}` };
  const p = /^1\s+(.+)$/.exec(porAd || '');
  return { ad, miktar: p ? `${kesirYaz(mik)} ${p[1]}` : mik === 1 ? porAd : `${kesirYaz(mik)} × ${porAd}` };
}
// Menü satırı → öğün kaydı. Tarif satırında fid yok, tarifK var (tarif sayfası ve fotoğrafı onunla bulunur).
export const satirKaydi = (x) => ({ ...(x.tarif ? { fid: null, tarifK: x.tarif } : { fid: x.besin.id }), ad: x.ad, g: Math.round(x.gram), por: x.porAd, mik: x.mik, k: x.k, p: x.p, c: x.c, f: x.f, l: x.l, s: x.s });
export function menuyuEkle(menu, tarih, hedef, profil) {
  const o = menuOlcekle(menu, hedef, profil);
  store.guncelle(() => {
    const g = gun(tarih);
    for (const [ogun, v] of Object.entries(o.ogunler)) for (const x of v.liste) g.ogun[ogun].push({ id: uid(), ...satirKaydi(x) });
  });
  return o;
}
// Ölçeklenmiş menü → haftalık menünün gün kaydı ({ ogun: [{ t, m, az? }] }): tarif kendi kimliğiyle, diğerleri sanal tarif olarak
export function menuSlotlari(o) {
  const g = {};
  for (const [ogun, v] of Object.entries(o.ogunler)) {
    g[ogun] = v.liste.map((x) => ({ t: x.tarif || `b:${x.besin.id}:${x.porG}`, m: x.mik, ...(x.azTuz ? { az: Math.round(azTuzCarpani(x.besin) * 100) / 100 } : {}) }));
  }
  return g;
}
