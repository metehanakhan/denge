// Alerjen ve beslenme biçimi: tariflerin ve hazır menülerin içeriği malzemelerinden türetilir, elle etiket yazılmaz.
// Alerjen grupları: Türk Gıda Kodeksi Gıda Etiketleme ve Tüketicileri Bilgilendirme Yönetmeliği Ek-1 (AB 1169/2011 Ek II ile aynı 14 grup).
// Yulaf gluten içeren tahıllar arasındadır (bu listede sayılır). Kural: her malzeme ya bir gruba ya da TEMIZ listesine yazılır; ikisinde de
// olmayan malzeme "bilinmiyor" sayılır ve hiçbir süzgece uygun çıkmaz (tests/alerjen.test.mjs bütün tarif ve menüleri denetler).
// Paketli malzemede içerik markaya göre değişir: ekranda "etiketini de oku" notu bu yüzden hep durur.
import { store } from './store.js';

export const ALERJEN = [
  { id: 'gluten', ad: 'Gluten' }, { id: 'sut', ad: 'Süt' }, { id: 'yumurta', ad: 'Yumurta' }, { id: 'kuruyemis', ad: 'Kuruyemiş' },
  { id: 'yerfistigi', ad: 'Yer fıstığı' }, { id: 'susam', ad: 'Susam' }, { id: 'balik', ad: 'Balık' }, { id: 'kabuklu', ad: 'Kabuklu deniz ürünü' },
  { id: 'yumusakca', ad: 'Yumuşakça' }, { id: 'soya', ad: 'Soya' }, { id: 'kereviz', ad: 'Kereviz' }, { id: 'hardal', ad: 'Hardal' },
  { id: 'sulfit', ad: 'Sülfit' }, { id: 'acibakla', ad: 'Acı bakla' },
];
const AD = new Map(ALERJEN.map((a) => [a.id, a.ad]));
export const alerjenAdi = (id) => AD.get(id) || id;

// Grup → malzeme kimlikleri. "et" ve "bal" alerjen değil, beslenme biçimi için (vejetaryen, vegan).
const GRUP = {
  gluten: `beyaz-ekmek tam-bugday-ekmek cavdar-ekmek kepekli-ekmek yulaf-ekmek pide-ekmegi lavas simit yufka galeta bugday-unu tam-bugday-unu tel-kadayif
    bulgur-cig kuskus makarna-cig makarna-tam-bugday-cig yulaf-ezmesi biskuvi soya-sosu protein-bar misir-gevregi`,
  sut: `beyaz-peynir lor-peyniri kaymak beyaz-peynir-light kasar-peyniri kasar-light mozzarella labne lor-yagsiz cokelek krema tereyagi sut-tam-yagli sut-yarim-yagli yogurt-tam-yagli
    yogurt-light suzme-yogurt suzme-yogurt-yagsiz ayran kefir biskuvi cikolata-sutlu cikolata-bitter findik-kremasi protein-bar`,
  yumurta: 'haslanmis-yumurta yumurta-beyazi mayonez',
  kuruyemis: 'ceviz findik badem antep-fistigi findik-kremasi protein-bar',
  yerfistigi: 'fistik-ezmesi yer-fistigi',
  susam: 'tahin humus simit susam',
  balik: 'hamsi-cig hamsi-izgara mezgit-cig somon-cig somon-izgara levrek-izgara uskumru-izgara ton-baligi-suda',
  kabuklu: 'karides-cig',
  soya: 'soya-sosu biskuvi cikolata-sutlu cikolata-bitter findik-kremasi protein-bar',
  hardal: 'hardal mayonez',
  sulfit: 'kuru-kayisi',
  et: `dana-kiyma-cig dana-kusbasi-cig tavuk-gogsu-cig tavuk-but-cig tavuk-gogsu-izgara tavuk-gogsu-haslama tavuk-gogsu-firin tavuk-but-izgara hindi-gogsu-cig doner-et doner-tavuk
    sucuk sosis`,
  bal: 'bal',
};
// Listedeki 14 alerjenden hiçbirini taşımayan, bitkisel malzemeler
const TEMIZ = `armut asma-yapragi-salamura avokado ayicek-yagi balkabagi-cig bamya-cig barbunya-cig bezelye biber-salcasi brokoli cay-sekersiz chia-tohumu cilek
  dereotu domates domates-salcasi elma enginar-cig havuc hurma ispanak-cig kabak karnabahar karpuz ketcap kinoa kiraz kirmizi-biber kirmizi-mercimek-cig
  kuru-fasulye-cig kuru-fasulye-haslanmis kuru-incir patlican-kozlenmis pancar visne kuru-uzum lahana-cig leblebi limon-suyu mandalina mantar marul maydanoz mercimek-haslanmis
  mevsim-salata-sossuz misir-haslanmis misir-nisastasi muz nar nar-eksisi nohut-cig nohut-haslanmis nohut-unu patates-cig patates-haslanmis patlican-cig pekmez
  pirasa-cig pirinc-cig pirinc-haslanmis portakal roka salatalik sarimsak seker semizotu siyah-zeytin sogan taze-fasulye-cig tursu tuz yesil-biber
  yesil-mercimek-cig yesil-zeytin zeytinyagi`;
// Hazır menülerde geçen pişmiş yemekler: [gruplar]. Yemeğin kendi tarifi (yemekTarifleri.js) varsa test bu satırı tarifle karşılaştırır.
const YEMEK = {
  menemen: 'yumurta', 'omlet-sade': 'yumurta sut', 'omlet-peynirli': 'yumurta sut', 'sahanda-yumurta': 'yumurta sut', 'yulaf-lapasi': 'gluten sut',
  'mercimek-corbasi': 'gluten sut', ezogelin: 'gluten sut', 'sebze-corbasi': 'gluten', 'yayla-corbasi': 'sut yumurta gluten', 'tavuk-suyu-corba': 'et gluten yumurta sut',
  'dugun-corbasi': 'et gluten sut yumurta', 'tavuk-sote': 'et', 'firin-tavuk-sebzeli': 'et', 'firin-tavuk-patates': 'et', 'tavuk-sis': 'et sut', 'haslama-et': 'et sut',
  'izgara-kofte': 'et gluten yumurta', 'etli-nohut': 'et sut', 'etli-sarma': 'et sut', 'etli-taze-fasulye': 'et', 'ispanak-kiymali': 'et sut', 'durum-tavuk-sis': 'et gluten sut',
  lahmacun: 'et gluten', 'nohutlu-tavuklu-pilav': 'et sut', 'bulgur-pilavi': 'gluten sut', 'pirinc-pilavi': 'sut', 'sehriyeli-pilav': 'gluten sut', cacik: 'sut', 'kuru-fasulye': 'sut',
  'yesil-mercimek-yemegi': 'gluten', barbunya: '', 'zeytinyagli-taze-fasulye': '', 'zeytinyagli-pirasa': '', 'ispanak-zeytinyagli': '', kisir: 'gluten',
  'coban-salata': '', 'mevsim-salata': '', 'firin-sebze': '', 'izgara-sebze': '', 'tost-kasarli': 'gluten sut', 'gozleme-ispanakli': 'gluten sut',
  'ispanak-pose-yumurta': 'yumurta sut', 'kuskonmazli-levrek': 'balik', 'portakalli-kinoa': '', 'begendili-incik': 'et gluten sut', 'mor-lahana-salatasi': '',
  'guc-kasesi': 'et susam soya kuruyemis', 'dana-biftek': 'et', 'kuzu-pirzola': 'et', edamame: 'soya', 'cipura-izgara': 'balik', 'zeytinyagli-enginar': 'gluten', 'roka-salatasi': 'sut', 'yulafli-kahvalti-kasesi': 'gluten sut kuruyemis bal',
  baklava: 'gluten sut kuruyemis', sutlac: 'sut', 'firin-sutlac': 'sut', 'coban-salata-sossuz': '', 'tavuk-pirzola': 'et', 'waldorf-salata': 'kereviz kuruyemis yumurta hardal', 'zeytinyagli-kereviz': 'kereviz',
  // 1206 kahvaltılıklar (şarküteri ve peynir: ürünün kendisi; etiketi yine okunur)
  'salam-fistikli': 'et kuruyemis', 'salam-tavuk': 'et', 'salam-macar': 'et', 'sosis-kokteyl': 'et', 'jambon-dana': 'et', 'dana-fume': 'et', 'kasar-eski': 'sut', 'cecil-peyniri': 'sut', 'otlu-peynir': 'sut', 'cerkez-peyniri': 'sut', 'recel-cilek': '', 'recel-visne': '', 'recel-kayisi': '', 'recel-incir': '', 'recel-gul': '', 'recel-portakal': '', 'recel-bogurtlen': '', 'recel-ayva': '', 'zeytin-ezmesi': '', 'bal-petek': 'bal', 'misir-gevregi-sutlu': 'gluten sut', 'zeytin-salatasi': 'kuruyemis', 'pogaca-patatesli': 'gluten sut yumurta', 'misir-ekmegi': 'gluten sut yumurta',
  'acma-zeytinli': 'gluten sut yumurta', 'acma-kasarli': 'gluten sut yumurta', 'acma-peynirli': 'gluten sut yumurta', 'pogaca-dereotlu': 'gluten sut yumurta', 'gul-boregi': 'gluten sut yumurta', 'kir-pidesi-peynirli': 'gluten sut yumurta', 'acma-cikolatali': 'gluten sut yumurta soya', 'bosnak-boregi': 'gluten sut', 'kir-pidesi-kiymali': 'et gluten sut', 'kir-pidesi-patatesli': 'gluten sut', 'kut-boregi': 'gluten sut',
  'kuzu-tandir': 'et', 'palamut-izgara': 'balik', limon: '', 'begendili-tavuk-sote': 'et gluten sut', 'begendili-kofte': 'et gluten sut', 'begendili-tavuk-sis': 'et gluten sut', 'begendili-kuzu-tandir': 'et gluten sut', 'palamut-tava': 'balik gluten',
  // 1206 güveç, kase, dürüm, pizza ve malzemeleri
  cheddar: 'sut', granola: 'gluten kuruyemis bal', falafel: 'gluten', 'hindistan-cevizi-rende': 'kuruyemis', 'kuzu-incik': 'et', 'kuzu-ciger': 'et', 'kuzu-sis': 'et', 'tavuk-but-derili': 'et', 'hindi-fume': 'et', 'yaban-mersini': '', ahududu: '', bogurtlen: '', kivi: '', mango: '', 'patates-kizartmasi': '',
  'tavuk-guvec': 'et', 'tavuklu-kinoa-bowl': 'et', 'burrito-bowl': 'et', 'ciger-sis': 'et', 'fajita-tavuk': 'et', 'kanat-porsiyon': 'et', 'testi-kebabi': 'et sut', 'kuzu-kapama': 'et sut', 'sac-kavurma': 'et sut', 'halep-isi-kebap': 'et sut', 'tavuk-tikka-masala': 'et sut', 'kuzu-sis-durum': 'et gluten', 'ciger-durum': 'et gluten', 'kofte-durum': 'et gluten', 'durum-doner-et': 'et gluten', 'comlek-kebabi': 'et gluten sut', 'etli-ekmek': 'et gluten sut', 'burrito-tavuklu': 'et gluten sut', 'pizza-pepperoni': 'et gluten sut', 'pizza-karisik': 'et gluten sut', 'club-sandvic': 'et gluten yumurta hardal', 'tavuk-wrap': 'et gluten yumurta hardal', 'durum-doner-tavuk': 'et gluten yumurta hardal sut', kumpir: 'et sut yumurta hardal', 'kung-pao-tavuk': 'et gluten yerfistigi soya', 'domatesli-bulgur': 'gluten', 'mac-and-cheese': 'gluten sut', 'pizza-sebzeli': 'gluten sut', 'overnight-oats': 'gluten sut bal', 'chia-puding': 'sut bal', 'granola-yogurt': 'gluten sut kuruyemis bal', 'acai-bowl': 'gluten sut kuruyemis bal', 'smoothie-bowl': 'sut kuruyemis', 'karides-guvec': 'sut kabuklu', 'somonlu-poke-bowl': 'gluten susam balik soya', 'ton-balikli-poke-bowl': 'gluten susam balik soya', 'falafel-bowl': 'gluten susam', 'falafel-durum': 'gluten sut susam', 'vegan-bowl': 'susam', 'sebzeli-guvec': '',
};
// Tarifte başka malzemenin değeriyle hesaplanan kalemler (yemekTarifleri.js "ad" alanı): içerik gerçek malzemeye göre
const AD_ILE = {
  'Dana antrikot': 'et', 'Mısır unu': '', 'Kuru erişte': 'gluten yumurta', 'Güllaç yaprağı': 'gluten', 'Kuyruk yağı ya da tereyağı': 'et sut',
};

const bol = (s) => s.split(/\s+/).filter(Boolean);
const harita = new Map();
for (const f of bol(TEMIZ)) harita.set(f, new Set());
for (const [g, l] of Object.entries(GRUP)) for (const f of bol(l)) (harita.get(f) || harita.set(f, new Set()).get(f)).add(g);
for (const [f, l] of Object.entries(YEMEK)) harita.set(f, new Set(bol(l)));

// Bir malzemenin ya da yemeğin grupları; bilinmiyorsa null
export function besinIcerik(fid, ad = null) {
  if (ad && ad in AD_ILE) return new Set(bol(AD_ILE[ad]));
  return harita.get(fid) || null;
}

// Malzeme listesinin içeriği: { alerjen: [id], et, balik, vejetaryen, vegan, bilinmeyen: [fid] }
export function icerikBul(malzemeler) {
  const g = new Set();
  const bilinmeyen = [];
  for (const x of malzemeler) {
    const i = besinIcerik(x.fid, x.ad);
    if (i) for (const a of i) g.add(a); else bilinmeyen.push(x.fid);
  }
  const balik = g.has('balik') || g.has('kabuklu') || g.has('yumusakca');
  const vejetaryen = !bilinmeyen.length && !g.has('et') && !balik;
  return { alerjen: ALERJEN.map((a) => a.id).filter((a) => g.has(a)), et: g.has('et'), balik, vejetaryen, vegan: vejetaryen && !g.has('sut') && !g.has('yumurta') && !g.has('bal'), bilinmeyen };
}
// Birden çok tarif ya da yemeğin birleşik içeriği (menü, gün)
export function icerikBirlestir(l) {
  const a = new Set(l.flatMap((x) => x.alerjen));
  return { alerjen: ALERJEN.map((x) => x.id).filter((x) => a.has(x)), et: l.some((x) => x.et), balik: l.some((x) => x.balik), vejetaryen: l.every((x) => x.vejetaryen), vegan: l.every((x) => x.vegan), bilinmeyen: l.flatMap((x) => x.bilinmeyen) };
}
// "gluten, süt" (cümle içi yazım)
export const alerjenYazi = (ids) => ids.map((x) => alerjenAdi(x).toLocaleLowerCase('tr')).join(', ');

// ---------- Tercih: beslenme biçimi ve kaçınılan alerjenler. Tarifler, hazır menüler ve haftalık menü aynı tercihi kullanır ----------
export const DIYET = [{ id: 'vejetaryen', ad: 'Vejetaryen' }, { id: 'vegan', ad: 'Vegan' }];
export const KACINILAN = ['gluten', 'sut', 'yumurta', 'kuruyemis', 'yerfistigi', 'susam', 'balik', 'kabuklu', 'soya', 'kereviz', 'hardal'];
export const tercihTemizle = (t) => ({
  diyet: DIYET.some((d) => d.id === t?.diyet) ? t.diyet : null,
  kacin: Array.isArray(t?.kacin) ? KACINILAN.filter((x) => t.kacin.includes(x)) : [],
});
export const tercihOku = (s = store.get()) => tercihTemizle(s.yemekTercih);
export const tercihBos = (t) => !t.diyet && !t.kacin.length;
export const tercihYaz = (t) => store.guncelle((s) => { s.yemekTercih = tercihTemizle(t); });
export function tercihOzeti(t = tercihOku()) {
  const p = [];
  if (t.diyet) p.push(DIYET.find((d) => d.id === t.diyet).ad);
  if (t.kacin.length) p.push(`${t.kacin.map(alerjenAdi).map((x, i) => (i || t.diyet ? x.toLocaleLowerCase('tr') : x)).join(', ')} yok`);
  return p.join(', ');
}
// Bilinmeyen malzeme varsa ve tercih boş değilse uygun sayılmaz
export function tercihUyar(icerik, t = tercihOku()) {
  if (tercihBos(t)) return true;
  if (icerik.bilinmeyen.length) return false;
  if (t.diyet && !icerik[t.diyet]) return false;
  return !t.kacin.some((a) => icerik.alerjen.includes(a));
}

// ---------- Bütçe dostu: fiyat yazılmaz (bayatlar), malzeme kuralıyla türetilir ----------
export const BUTCE_KURALI = 'Porsiyonda en çok 50 g kırmızı et ve 10 g kuruyemiş; hamsi dışında balık, karides, kinoa, avokado, chia ve enginar yok.';
const PAHALI = new Set(['somon-cig', 'somon-izgara', 'levrek-izgara', 'mezgit-cig', 'ton-baligi-suda', 'karides-cig', 'kinoa', 'avokado', 'chia-tohumu', 'enginar-cig', 'protein-bar', 'antep-fistigi']);
const KIRMIZI = new Set(['dana-kiyma-cig', 'dana-kusbasi-cig']);
export function butceDostu({ malzemeler, porsiyon = 1 }) {
  let et = 0, yemis = 0;
  for (const x of malzemeler) {
    if (PAHALI.has(x.fid)) return false;
    if (KIRMIZI.has(x.fid)) et += x.g / porsiyon;
    if (harita.get(x.fid)?.has('kuruyemis')) yemis += x.g / porsiyon;
  }
  return et <= 50 && yemis <= 10;
}
