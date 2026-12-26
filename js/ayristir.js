// Tek satırla kayıt: "2 yumurta 1 simit 2 çay 1 şekerli" gibi Türkçe ifadeleri besin + porsiyon + adet listesine çevirir.
// "2 çay 1 şekerli" = 2 çay + 2 şeker: "şekerli" önceki içeceği niteler, "1'er/birer" her biri için demektir.
// Tamamen yerel; ağ gerekmez. Sonuç kullanıcıya onay listesi olarak gösterilir, her satır düzeltilebilir.
import { FOODS, paketliDinle } from './foods.js';
import { eskiAd } from './yemekAd.js';
import { sade } from './ui.js';

const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export function norm(s) {
  return String(s || '')
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (c) => HARF[c])
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/[^a-z0-9. ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// "bi", "yirmi", "otuz" gibi konuşma dilindeki sayılar da (Y5c halk ağzı)
const KONUSMA_SAYI = { bi: 1, yirmi: 20, otuz: 30 };
const SAYI = { bir: 1, tek: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yarim: 0.5, ceyrek: 0.25, ...KONUSMA_SAYI };
// Üleştirme sayıları ("birer", "ikişer", "1'er"): her biri için → önceki içeceğin adediyle çarpılır.
const ULESTIRME = { birer: 1, ikiser: 2, ucer: 3, dorder: 4, beser: 5, altisar: 6, yarimsar: 0.5 };
const ULESTIRME_EK = new Set(['er', 'ar', 'ser', 'sar']); // "1'er", "2'şer", "6'şar" → norm sonrası "1 er", "2 ser"
// "Şekerli" bir içeceği niteler; adedi içecek sayısıyla çoğalır ("2 çay 1 şekerli" = 2 çay + 2 şeker).
const SEKER_ICECEK = new Set(['cay-sekersiz', 'cay-sekerli', 'turk-kahvesi-sade', 'filtre-kahve', 'latte', 'latte-yagsiz', 'sut-yarim-yagli', 'sut-tam-yagli', 'sut-yagsiz']);
const AYIRAC = new Set(['ve', 'ile', 'bir de', 'artı', 'arti', 'yaninda', 'sonra']);
const GECERSIZ = new Set(['sekersiz', 'tane', 'yedim', 'ictim', 'icdim', 'kadar', 'biraz', 'da', 'de', 'ile']);

// Y5c halk ağzı ölçüleri: "bir kaşık", "bir tas", "bir tutam", "ince belli", "kibrit kutusu kadar"…
// [anahtar (norm), birim, varsayılan gram]. Besinin kendi porsiyon etiketi varsa o kullanılır (ör. "1 top" dondurma).
export const HALK_BIRIM = [
  ['kasik', 'yemek kasigi', 15], ['tas', 'kase', 250], ['tutam', 'tutam', 2], ['ince belli', 'cay bardagi', 100],
  ['kibrit kutusu', 'kibrit', 25], ['parca', 'adet', null], ['kare', 'kare', 6], ['top', 'top', 50], ['sis', 'sis', 90],
  ['kadeh', 'kadeh', 150], ['duble', 'duble', 70], ['olcek', 'olcek', 30], ['salkim', 'salkim', 150], ['demet', 'demet', 50],
  ['kocan', 'kocan', 100], ['dis', 'dis', 5], ['yaprak', 'yaprak', 15], ['kulah', 'kulah', 120], ['lokma', 'lokma', 10],
  ['avuc dolusu', 'avuc', 30], ['tabak dolusu', 'porsiyon', null], ['catal', 'catal', 10],
  ['sikma', 'adet', null], ['sikim', 'adet', null],
];

// [anahtar (norm), birim, varsayılan gram (por etiketinde bulunamazsa)]
const BIRIMLER = [
  ['su bardagi', 'su bardagi', 200], ['cay bardagi', 'cay bardagi', 100], ['yemek kasigi', 'yemek kasigi', 15],
  ['tatli kasigi', 'tatli kasigi', 5], ['cay kasigi', 'cay kasigi', 3], ['avuc ici', 'avucici', null], ['avuc', 'avuc', 30],
  ['yumruk', 'yumruk', null], ['basparmak', 'basparmak', null], ['kepce', 'kepce', 200], ['kase', 'kase', 250],
  ['tabak', 'porsiyon', null], ['porsiyon', 'porsiyon', null], ['dilim', 'dilim', 30], ['adet', 'adet', null],
  ['fincan', 'fincan', 70], ['kupa', 'kupa', 250], ['kutu', 'kutu', 330], ['sise', 'sise', 500], ['bardak', 'su bardagi', 200],
  ['paket', 'paket', null], ['gram', 'g', 1], ['gr', 'g', 1], ['g', 'g', 1], ['ml', 'g', 1], ['kilo', 'g', 1000], ['kg', 'g', 1000],
  ...HALK_BIRIM,
].sort((a, b) => b[0].length - a[0].length);
const EL_BIRIM = new Set(['avucici', 'yumruk', 'basparmak']);

// Gündelik dilde söylenen kısa adlar → varsayılan besin.
const ESANLAM = {
  yumurta: 'haslanmis-yumurta', 'haslanmis yumurta': 'haslanmis-yumurta', 'rafadan yumurta': 'yumurta-rafadan',
  cay: 'cay-sekersiz', 'sade cay': 'cay-sekersiz', 'sekerli cay': 'cay-sekerli', 'sekersiz cay': 'cay-sekersiz',
  kahve: 'turk-kahvesi-sade', 'turk kahvesi': 'turk-kahvesi-sade', 'sade kahve': 'turk-kahvesi-sade', 'sade turk kahvesi': 'turk-kahvesi-sade',
  'sekerli kahve': 'turk-kahvesi-sekerli', 'sekerli turk kahvesi': 'turk-kahvesi-sekerli', 'orta sekerli kahve': 'turk-kahvesi-sekerli',
  'filtre kahve': 'filtre-kahve', nescafe: 'filtre-kahve',
  pilav: 'pirinc-pilavi', 'pirinc pilavi': 'pirinc-pilavi', bulgur: 'bulgur-pilavi', 'bulgur pilavi': 'bulgur-pilavi', makarna: 'makarna-sade',
  ekmek: 'beyaz-ekmek', 'beyaz ekmek': 'beyaz-ekmek', 'kepekli ekmek': 'kepekli-ekmek', 'cavdar ekmegi': 'cavdar-ekmek',
  peynir: 'beyaz-peynir', 'beyaz peynir': 'beyaz-peynir', kasar: 'kasar-peyniri', lor: 'lor-peyniri', zeytin: 'siyah-zeytin',
  yogurt: 'yogurt-tam-yagli', 'suzme yogurt': 'suzme-yogurt', sut: 'sut-yarim-yagli', corba: 'mercimek-corbasi', mercimek: 'mercimek-corbasi',
  tavuk: 'tavuk-gogsu-izgara', 'tavuk gogsu': 'tavuk-gogsu-izgara', kofte: 'izgara-kofte', 'izgara kofte': 'izgara-kofte',
  fasulye: 'kuru-fasulye', 'kuru fasulye': 'kuru-fasulye', nohut: 'nohut-yemegi', patates: 'patates-haslanmis', salata: 'coban-salata',
  doner: 'doner-et', 'tavuk doner': 'doner-tavuk', 'et doner': 'doner-et', kola: 'kola', 'kola zero': 'kola-zero', 'zero kola': 'kola-zero',
  'light kola': 'kola-zero', seker: 'seker', sekerli: 'seker', 'kup seker': 'seker', recel: 'recel', tost: 'tost-kasarli', pogaca: 'pogaca-peynirli',
  borek: 'su-boregi', baklava: 'baklava', elma: 'elma', muz: 'muz', portakal: 'portakal', mandalina: 'mandalina', domates: 'domates',
  salatalik: 'salatalik', su: '__su',
};

// Y5c halk ağzı sözlüğü (PLAN_Z §Y5c, GEMINI_DEGERLENDIRME Y5): sokakta, evde ve yörede söylenen adlar → listedeki besin.
// Yalnız listede karşılığı olanlar; belirsiz tek kelimeler ("kuru", "pide", "sigara") bilerek yok.
export const HALK_AGZI = {
  // Yumurta ve kahvaltılık
  'kati yumurta': 'haslanmis-yumurta', 'haslama yumurta': 'haslanmis-yumurta', rafadan: 'yumurta-rafadan', 'kayisi yumurta': 'yumurta-kayisi', 'cirpilmis yumurta': 'yumurta-cirpma', 'scrambled egg': 'yumurta-cirpma',
  sahanda: 'sahanda-yumurta', 'yagda yumurta': 'sahanda-yumurta', 'tavada yumurta': 'sahanda-yumurta',
  susi: 'sushi-maki', cigborek: 'kiymali-borek-tava', kurufasulye: 'kuru-fasulye', hunkarbegendi: 'hunkar-begendi', taskebabi: 'tas-kebabi', imambayildi: 'imam-bayildi', 'kuru kofte': 'izgara-kofte', hellim: 'hellim-izgara', 'hellim peyniri': 'hellim-izgara', noodle: 'tavuklu-noodle', 'hazir noodle': 'tavuklu-noodle', 'kozlenmis biber': 'kozlenmis-biber-salatasi', biber: 'yesil-biber',
  kuymak: 'mihlama', muhlama: 'mihlama', sucuklu: 'sucuklu-yumurta', 'ezine peyniri': 'ezine-peyniri', ezine: 'ezine-peyniri',
  'tam yagli peynir': 'beyaz-peynir', 'light peynir': 'beyaz-peynir-light', 'az yagli peynir': 'beyaz-peynir-light',
  tulum: 'tulum-peyniri', cecil: 'cecil-peyniri', 'cecil peyniri': 'cecil-peyniri', 'kurt boregi': 'kut-boregi', 'kurt borek': 'kut-boregi', 'kut borek': 'kut-boregi', 'sade borek': 'kut-boregi', 'tel peynir': 'dil-peyniri', 'eski kasar': 'kasar-eski',
  'cikolata kremasi': 'findik-kremasi', 'kakaolu krema': 'findik-kremasi', 'peynirli pogaca': 'pogaca-peynirli',
  'zeytinli pogaca': 'pogaca-zeytinli', 'kasarli pogaca': 'pogaca-kasarli', 'sade pogaca': 'pogaca-sade', gevrek: 'simit', 'susamli simit': 'simit',
  'peynirli gozleme': 'gozleme-peynirli', 'patatesli gozleme': 'gozleme-patatesli', 'ispanakli gozleme': 'gozleme-ispanakli',
  // Çay ve kahve
  'demli cay': 'cay-sekersiz', 'acik cay': 'cay-sekersiz', 'koyu cay': 'cay-sekersiz', 'tavsan kani': 'cay-sekersiz',
  'kacak cay': 'cay-sekersiz', 'bitki cayi': 'cay-sekersiz', ihlamur: 'ihlamur', adacayi: 'adacayi', 'yesil cay': 'yesil-cay',
  americano: 'americano', neskafe: 'filtre-kahve', 'sutlu kahve': 'latte', 'orta kahve': 'turk-kahvesi-sekerli',
  'orta sekerli': 'turk-kahvesi-sekerli',
  // Ekmek, hamur işi
  somun: 'beyaz-ekmek', francala: 'beyaz-ekmek', 'koy ekmegi': 'beyaz-ekmek', 'tam bugday': 'tam-bugday-ekmek',
  kepekli: 'kepekli-ekmek', cavdar: 'cavdar-ekmek', yufka: 'yufka',
  // Sokak ve dışarıda
  'yarim ekmek arasi doner': 'yarim-ekmek-doner', 'ekmek arasi doner': 'yarim-ekmek-doner', 'yarim doner': 'yarim-ekmek-doner',
  'doner ekmek': 'yarim-ekmek-doner', 'kir pidesi': 'kir-pidesi-kiymali', 'kir pide': 'kir-pidesi-kiymali', 'kurt boregi': 'kut-boregi', 'kurt borek': 'kut-boregi', 'kut borek': 'kut-boregi', 'sade borek': 'kut-boregi', 'dereotlu pogaca': 'pogaca-dereotlu', 'pudra sekerli borek': 'kut-boregi', durum: 'durum-doner-et', 'et durum': 'durum-doner-et', 'doner durum': 'durum-doner-et',
  'tavuk durum': 'durum-doner-tavuk', 'sokak pilavi': 'nohutlu-tavuklu-pilav', 'nohutlu pilav': 'nohutlu-pilav',
  'seyyar pilav': 'nohutlu-tavuklu-pilav', burger: 'hamburger', 'islak burger': 'islak-hamburger',
  margarita: 'pizza-margarita', 'ayvalik tostu': 'ayvalik-tostu', 'sucuklu tost': 'tost-karisik',
  'kizartma patates': 'patates-kizartmasi', 'citir patates': 'patates-kizartmasi',
  nugget: 'tavuk-nugget', sosisli: 'sosisli-sandvic', midye: 'midye-dolma', cigkofte: 'cig-kofte',
  'kiymali pide': 'pide-kiymali', 'kasarli pide': 'pide-kasarli', 'kusbasili pide': 'pide-kusbasili',
  // Ev yemekleri
  kurufasulye: 'kuru-fasulye', 'etli kuru': 'kuru-fasulye-etli', 'mercimek yemegi': 'yesil-mercimek-yemegi',
  sarma: 'zeytinyagli-sarma', dolma: 'biber-dolma',
  'lahana dolmasi': 'lahana-sarmasi', bamya: 'bamya-etli', enginar: 'zeytinyagli-enginar',
  'bezelye yemegi': 'kiymali-bezelye', 'izmir kofte': 'izmir-kofte', 'tavuk haslama': 'tavuk-haslama', haslama: 'haslama-et',
  tandir: 'kuzu-tandir', kebap: 'adana-kebap', kebab: 'adana-kebap', adana: 'adana-kebap', urfa: 'urfa-kebap',
  'tavuk kebap': 'tavuk-sis', 'tavuk kebabi': 'tavuk-sis', 'haslama patates': 'patates-haslanmis', 'kahvalti gevregi': 'misir-gevregi',
  'urfa kebap': 'urfa-kebap', beyti: 'beyti-sarma', 'ali nazik': 'ali-nazik', 'sis durum': 'kuzu-sis-durum', 'sis kebap': 'kuzu-sis', pirzola: 'kuzu-pirzola', 'arnavut cigeri': 'kuzu-ciger',
  biftek: 'dana-biftek', bonfile: 'dana-biftek', kiyma: 'dana-kiyma', kusbasi: 'et-sote', kanat: 'tavuk-kanat',
  'ton baligi': 'ton-baligi-zeytinyagli', spagetti: 'makarna-sade', 'salcali makarna': 'makarna-salcali',
  'sade makarna': 'makarna-sade',
  // Çorba ve salata
  yayla: 'yayla-corbasi', iskembe: 'iskembe-corbasi', paca: 'kelle-paca', 'tavuk suyu': 'tavuk-suyu-corba',
  'sehriyeli corba': 'tavuk-suyu-corba', 'sehriye corbasi': 'sehriye-corbasi', coban: 'coban-salata', 'yesil salata': 'mevsim-salata',
  gavurdagi: 'gavurdagi-salatasi', ezme: 'acili-ezme',
  // Süt ve içecek
  'acik ayran': 'ayran', 'yayik ayran': 'ayran', 'yarim yagli sut': 'sut-yarim-yagli', 'yagsiz sut': 'sut-yagsiz', 'light sut': 'sut-yagsiz',
  'tam yagli sut': 'sut-tam-yagli', 'maden suyu': 'soda', madensuyu: 'soda', 'ice tea': 'buzlu-cay',
  'kirmizi sarap': 'sarap-kirmizi', 'beyaz sarap': 'sarap-beyaz',
  // Tatlı, meyve, kuruyemiş
  // "Helva" kahvaltıda çoğunlukla tahin helvasıdır (1 dilim 40 g, TürKomp tahin helvası); irmik helvası adıyla söylenir
  'firin sutlac': 'firin-sutlac', helva: 'tahin-helvasi', bitter: 'cikolata-bitter',
  'bitter cikolata': 'cikolata-bitter', mandalin: 'mandalina', cekirdek: 'ay-cekirdegi', fistik: 'yer-fistigi',
  kuruyemis: 'karisik-kuruyemis', cerez: 'karisik-kuruyemis',
  // Yöresel köfte, pide ve ev adları
  'tavuk pilav': 'tavuklu-pilav-ev', 'kasarli simit': 'simit-tost', 'kofteli ekmek': 'kofte-ekmek',
  'kirmizi mercimek corbasi': 'mercimek-corbasi', 'misket kofte': 'izgara-kofte', 'inegol kofte': 'izgara-kofte',
  'tekirdag kofte': 'izgara-kofte', 'akcaabat kofte': 'izgara-kofte', 'kuru kofte': 'izgara-kofte', 'cop sis': 'cop-sis',
  'karisik pizza': 'pizza-karisik', 'sutlu tatli': 'muhallebi', 'kazan dibi': 'kazandibi', suzme: 'suzme-yogurt',
  'ev yogurdu': 'yogurt-tam-yagli', 'sade yogurt': 'yogurt-tam-yagli', 'light yogurt': 'yogurt-light',
  'ramazan pidesi': 'pide-ekmegi', 'tirnakli pide': 'pide-ekmegi', 'dolma biber': 'biber-dolma',
  'zeytinyagli fasulye': 'zeytinyagli-taze-fasulye', 'haslanmis patates': 'patates-haslanmis', 'tavuk gogus': 'tavuk-gogsu-izgara',
  'kola light': 'kola-zero', 'kizarmis ekmek': 'beyaz-ekmek',
};

// Birden çok kalemlik halk ağzı söyleyişler: her kalem aynı miktarda eklenir ("bir tabak pilav üstü kuru" = 1 porsiyon + 1 porsiyon)
export const BILESIK = {
  'pilav ustu kuru': ['kuru-fasulye', 'pirinc-pilavi'], 'pilav ustu kuru fasulye': ['kuru-fasulye', 'pirinc-pilavi'],
  'kuru pilav': ['kuru-fasulye', 'pirinc-pilavi'], 'fasulye pilav': ['kuru-fasulye', 'pirinc-pilavi'],
  'pilav ustu nohut': ['nohut-yemegi', 'pirinc-pilavi'], 'nohut pilav': ['nohut-yemegi', 'pirinc-pilavi'],
  'bal kaymak': ['kaymak', 'bal'], 'kaymak bal': ['kaymak', 'bal'], 'simit cay': ['simit', 'cay-sekersiz'],
  'cay simit': ['cay-sekersiz', 'simit'], 'kofte piyaz': ['izgara-kofte', 'piyaz'], 'doner ayran': ['yarim-ekmek-doner', 'ayran'],
};

// Yöresel ve gündelik öğün adları → uygulamanın öğünü ("kuşlukta bir simit" ara öğüne yazılır)
export const OGUN_ADI = {
  kahvalti: 'kahvalti', kahvaltida: 'kahvalti', sabah: 'kahvalti', sabahleyin: 'kahvalti', sahur: 'kahvalti', sahurda: 'kahvalti',
  ogle: 'ogle', oglen: 'ogle', oglende: 'ogle', ogleyin: 'ogle', 'ogle yemegi': 'ogle', 'ogle yemeginde': 'ogle', oglelik: 'ogle',
  aksam: 'aksam', aksamleyin: 'aksam', 'aksam yemegi': 'aksam', 'aksam yemeginde': 'aksam', iftar: 'aksam', iftarda: 'aksam', aksamlik: 'aksam',
  kusluk: 'ara', kuslukta: 'ara', 'kusluk yemegi': 'ara', ikindi: 'ara', ikindide: 'ara', ikindilik: 'ara', 'ikindi kahvaltisi': 'ara',
  'ara ogun': 'ara', 'ara ogunde': 'ara', gece: 'ara', 'gece atistirmasi': 'ara', yatsilik: 'ara',
};
const BILESIK_AYRAC = '+';

const KOK_EK = /(lari|leri|lar|ler|nin|nun|nın|in|un|si|su|yi|yu|i|u)$/;
function kok(w) {
  if (w.length <= 3) return w;
  let k = w.replace(KOK_EK, '');
  if (k.length < 3) k = w;
  return k.replace(/g$/, 'k').replace(/b$/, 'p');
}
const kokIfade = (s) => s.split(' ').map(kok).join(' ');

// Dizinler: tam ifade → besin, kök ifadesi → besin
export const besinler = new Map(FOODS.map((f) => [f.id, f]));
const tamDizin = new Map();
const kokDizin = new Map();
// Koşullu eşleşmeler (çapraz inceleme engel 1): halk ağzının tek sözcüklük adları ("sucuklu", "kebap", "dolma") sıfat ya da
// ön ad gibi de durur. Yalnız kalemde tek başına geçince eşlenir; yanında başka ad varsa yanlış kalem yerine "anlaşılamadı".
const kosulluTam = new Set();
const kosulluKok = new Set();
function dizinle(anahtar, id, kosullu = false) {
  if (!anahtar) return;
  if (!tamDizin.has(anahtar)) { tamDizin.set(anahtar, id); if (kosullu) kosulluTam.add(anahtar); }
  const k = kokIfade(anahtar);
  if (!kokDizin.has(k)) { kokDizin.set(k, id); if (kosullu) kosulluKok.add(k); }
}
for (const [a, id] of Object.entries(ESANLAM)) dizinle(a, id);
for (const f of FOODS) {
  dizinle(norm(eskiAd(f).replace(/\(.*?\)/g, '')), f.id);
  dizinle(norm(eskiAd(f)), f.id);
  dizinle(f.id.replace(/-/g, ' '), f.id);
}
for (const f of FOODS) dizinle(norm(f.ad), f.id); // 1206: kısalan yeni ad; eski ad önce dizinlendiği için var olan eşleşmeler değişmez
// Soslu ve sossuz porsiyon ayrı kayıt (17 Aralık ikinci dalga): "sossuz sezar salata", "çoban salata sossuz", "tavuksuz sezar"
for (const f of FOODS) {
  const ic = norm((eskiAd(f).match(/\((.*?)\)/) || [])[1] || ''), ad = norm(eskiAd(f).replace(/\(.*?\)/g, ''));
  for (const w of ['sossuz', 'tavuksuz']) if (ic.split(/[\s,]+/).includes(w)) { dizinle(`${w} ${ad}`, f.id); dizinle(`${ad} ${w}`, f.id); }
}
// Halk ağzı en sonda: listedeki besin adlarıyla çakışırsa besin adı kazanır (var olan eşleşmeler değişmez)
for (const [a, id] of Object.entries(HALK_AGZI)) dizinle(a, id, !a.includes(' '));
for (const [a, l] of Object.entries(BILESIK)) dizinle(a, l.join(BILESIK_AYRAC));
// Markalı ürünler (js/paketli.js, 17 Aralık katalog) tembel gelir: gelince adı, kimliği ve markasız ayırt edici adı
// ("çokonat yedim") dizine girer. Genel adlar ve halk ağzı önce dizinlendiği için çakışmada onlar kazanır; sözlerinin hepsi
// genel besin adlarında geçen ya da süs sözü olan markasız adlar ("klasik", "fırından") eklenmez.
paketliDinle((P) => {
  const genel = new Set(FOODS.filter((f) => !f.marka).flatMap((f) => norm(`${f.ad} ${f.arama || ''}`).split(' ')));
  const SUS = new Set(['klasik', 'firindan', 'sade', 'original', 'orijinal', 'mini', 'extra', 'ekstra', 'light', 'classic', 'gold', 'premium', 'yeni', 'parti', 'boy', 'mega']);
  for (const f of P) {
    besinler.set(f.id, f);
    dizinle(norm(f.ad.replace(/\(.*?\)/g, '')), f.id);
    dizinle(norm(f.ad), f.id);
    dizinle(f.id.replace(/-/g, ' '), f.id);
  }
  for (const f of P) {
    const ad = norm(f.ad.replace(/\(.*?\)/g, '')), m = norm(f.marka);
    if (!ad.startsWith(m + ' ')) continue;
    const kalan = ad.slice(m.length + 1);
    const sozler = kalan.split(' ');
    if (kalan.length >= 5 && !sozler.some((w) => SUS.has(w)) && !sozler.every((w) => genel.has(w))) dizinle(kalan, f.id);
  }
});

// Sözlüğün büyüklüğü (test ve rapor için): halk ağzı adları, bileşik söyleyişler, öğün adları, ölçüler, konuşma sayıları
export const HALK_SAYI = Object.keys(HALK_AGZI).length + Object.keys(BILESIK).length + Object.keys(OGUN_ADI).length
  + HALK_BIRIM.length + Object.keys(KONUSMA_SAYI).length;

// Kebap ve şişte varsayılan restoran porsiyonu (kebapta 1 porsiyon 180 g, ciğer şişte 200 g; foods.js); tek şiş "1 şiş" denince
const VARSAYILAN_PORSIYON = new Set(['adana-kebap', 'urfa-kebap', 'kuzu-sis', 'tavuk-sis', 'ciger-sis']);
// Yalnız "N adet" etiketi adede bölünür ("10 adet" badem: 20 badem = 2 × 10 adet). "2 yumurtalı", "250 g paket" bölünmez.
const adetEtiketi = (etiket) => { const m = /^(\d+)\s+adet\b/.exec(norm(etiket)); return m ? +m[1] : 1; };

function ogunAdiBul(kelimeler, i) {
  for (let n = Math.min(3, kelimeler.length - i); n >= 1; n--) {
    const id = OGUN_ADI[kelimeler.slice(i, i + n).join(' ')];
    if (id) return { id, n };
  }
  return null;
}

export function ifadeBul(kelimeler, i) {
  for (let n = Math.min(5, kelimeler.length - i); n >= 1; n--) {
    const ifade = kelimeler.slice(i, i + n).join(' ');
    const tam = tamDizin.get(ifade);
    if (tam) return { id: tam, n, kosullu: kosulluTam.has(ifade) };
    const k = kokIfade(ifade);
    const id = kokDizin.get(k);
    if (id) return { id, n, kosullu: kosulluKok.has(k) };
  }
  return null;
}

export function sayiOku(kelimeler, i) {
  const k = kelimeler[i];
  let deger = null;
  let ulestir = false;
  if (/^\d+(\.\d+)?$/.test(k)) deger = parseFloat(k);
  else if (k in SAYI) deger = SAYI[k];
  else if (k in ULESTIRME) { deger = ULESTIRME[k]; ulestir = true; }
  if (deger == null) return null;
  let n = 1;
  if (kelimeler[i + 1] === 'bucuk') { deger += 0.5; n = 2; }
  if (ULESTIRME_EK.has(kelimeler[i + n])) { ulestir = true; n++; }
  return { deger, n, ulestir, metin: kelimeler.slice(i, i + n).join(' ') };
}

// "bardakta", "kasede", "tabakta": ölçü sözcüğünün bulunma eki atılır
const bulunmaAt = (w) => (w.length > 4 ? w.replace(/(da|de|ta|te)$/, '') : w);
export function birimOku(kelimeler, i) {
  for (const [a, birim, gram] of BIRIMLER) {
    const p = a.split(' ');
    if (p.every((w, j) => {
      const x = kelimeler[i + j] || '';
      return x === w || kok(x) === kok(w) || (j === p.length - 1 && bulunmaAt(x) !== x && (bulunmaAt(x) === w || kok(bulunmaAt(x)) === kok(w)));
    })) return { birim, gram, n: p.length, anahtar: a };
  }
  return null;
}

const etiketSayisi = (etiket) => { const m = /^(\d+)\s/.exec(etiket); return m ? +m[1] : 1; };

// Besin + miktar + birim → porsiyon
export function porsiyonBul(b, adet, birim, sayiMetni) {
  if (birim?.birim === 'g') { const g = adet * birim.gram; return { por: { ad: 'gram', g: 1 }, mik: g, gram: g }; }
  if (birim && (EL_BIRIM.has(birim.birim) || birim.birim === 'avuc')) {
    const kendi = birim.birim === 'avuc' && b.por.find(([ad]) => norm(ad).includes('avuc') && !norm(ad).includes('avuc ici'));
    if (kendi) { const n = etiketSayisi(kendi[0]); return { por: { ad: kendi[0], g: kendi[1] }, mik: adet / n, gram: (kendi[1] * adet) / n }; }
    const el = elOlculeri(b).find((x) => x.tur === (birim.birim === 'avuc' ? 'avuc' : birim.birim));
    if (el) return { por: { ad: el.etiket, g: el.g }, mik: adet, gram: el.g * adet };
  }
  if (birim && !['porsiyon', 'adet'].includes(birim.birim)) {
    // "bardak" yalın söylenince besinin kendi bardağı (çayda çay bardağı, ayranda su bardağı)
    const kendiBardak = birim.anahtar === 'bardak' && b.por.find(([ad]) => norm(ad).includes('bardag'));
    // Önce tam "1 dilim" etiketi ("1 ince dilim" değil), sonra birimin kendi adı ("kaşık" → yemek kaşığı), sonra söylenen anahtar
    const e = kendiBardak || b.por.find(([ad]) => norm(ad) === '1 ' + birim.birim)
      || b.por.find(([ad]) => norm(ad).includes(birim.birim)) || b.por.find(([ad]) => norm(ad).includes(birim.anahtar));
    if (e) { const n = etiketSayisi(e[0]); return { por: { ad: e[0], g: e[1] }, mik: adet / n, gram: (e[1] * adet) / n }; }
    // "Bir kadeh rakı": kadeh etiketi olmayan içkide kendi ilk ölçüsü (rakıda 1 tek, 40 ml ≈ 100 kcal; foods.js TürKomp/USDA)
    if (birim.anahtar === 'kadeh' && b.por[0]) return { por: { ad: b.por[0][0], g: b.por[0][1] }, mik: adet, gram: b.por[0][1] * adet };
    if (birim.gram) { const g = adet * birim.gram; return { por: { ad: 'gram', g: 1 }, mik: g, gram: g }; }
  }
  if (birim?.birim === 'porsiyon' || birim?.birim === 'adet') {
    const e = b.por.find(([ad]) => norm(ad).includes(birim.birim)) || b.por[0];
    const n = etiketSayisi(e[0]);
    return { por: { ad: e[0], g: e[1] }, mik: adet / n, gram: (e[1] * adet) / n };
  }
  // "yarım simit", "çeyrek ekmek" gibi hazır etiketler
  if (sayiMetni && !VARSAYILAN_PORSIYON.has(b.id)) {
    const e = b.por.find(([ad]) => norm(ad).startsWith(sayiMetni + ' '));
    if (e) return { por: { ad: e[0], g: e[1] }, mik: 1, gram: e[1] };
  }
  // Ölçü söylenmedi: kebapta porsiyon, öbürlerinde ilk etiket; "10 adet" gibi etiket adede bölünür ("yirmi badem" = 24 g)
  const e = (VARSAYILAN_PORSIYON.has(b.id) && b.por.find(([ad]) => norm(ad).includes('porsiyon'))) || b.por[0] || ['100 g', 100];
  const n = adetEtiketi(e[0]);
  return { por: { ad: e[0], g: e[1] }, mik: adet / n, gram: (e[1] * adet) / n };
}

// Ana işlev: [{ metin, besin, por, mik, gram } | { metin, su } | { metin, bilinmeyen: true }]
export function ayristir(metin) {
  // Ondalık virgülü ("1,5") ayırıcı virgülden önce koru.
  // "ekler misin" istek fiilidir, "Ekler" tatlısı değil (katalog 17 Aralık): soru ekiyle gelen "ekler" atlanır
  const parcalar = norm(String(metin).replace(/(\d),(\d)/g, '$1.$2').replace(/[,;+\n]/g, ' ve ')).replace(/(^| )ekler (mi|misin|misiniz|mi acaba)(?= |$)/g, '$1ekle').split(' ').filter(Boolean);
  const sonuc = [];
  let i = 0;
  let bekleyen = null; // { adet, birim, sayiMetni, ulestir }
  let sonIcecek = null; // şekerle çoğaltılacak son içecek { adet }
  const ekle = (id, metinParca, nitelik = false) => {
    // Bileşik söyleyiş: her kalem kendi porsiyonuyla; sayı adet olarak taşınır. Kase, bardak, kaşık, gram gibi ölçüler
    // kalemlere taşınmaz ("bir kase bal kaymak" 250 g bal değil): yalnız porsiyon/adet ("bir tabak") geçer.
    if (id.includes(BILESIK_AYRAC)) {
      const b0 = bekleyen;
      const porsiyon = { birim: 'porsiyon', anahtar: 'porsiyon' };
      const tasinir = b0?.birim && ['porsiyon', 'adet'].includes(b0.birim.birim) ? b0.birim : porsiyon;
      for (const p of id.split(BILESIK_AYRAC)) {
        bekleyen = { adet: b0?.adet ?? 1, birim: tasinir, sayiMetni: null };
        ekle(p, metinParca);
      }
      return;
    }
    let adet = bekleyen?.adet ?? 1;
    // "2 şekerli çay" → 2 çay + 2 şeker (şeker ayrı görünür, çay/şeker sayacıyla tutarlı)
    if (id === 'cay-sekerli' && !bekleyen?.birim) {
      bekleyen = { ...bekleyen, adet };
      ekle('cay-sekersiz', metinParca);
      bekleyen = { adet };
      ekle('seker', 'şeker');
      return;
    }
    // "2 çay 1 şekerli", "2 çay 1'er şeker", "2 çay şekerli": her içecek için → içecek adediyle çarp
    let carpildi = false;
    if (id === 'seker' && sonIcecek && (nitelik || bekleyen?.ulestir) && !bekleyen?.birim) { adet *= sonIcecek.adet; carpildi = true; }
    if (id === '__su') {
      const ml = bekleyen?.birim?.birim === 'g' ? adet * bekleyen.birim.gram : adet * (bekleyen?.birim?.gram || 200);
      sonuc.push({ metin: metinParca, su: Math.round(ml) });
    } else {
      const b = besinler.get(id);
      // Çarpılan adette "1 küp" gibi hazır etiket eşleşmesi kullanılmaz (adet artık söylenen sayı değil).
      const p = porsiyonBul(b, adet, bekleyen?.birim, bekleyen?.birim || carpildi ? null : bekleyen?.sayiMetni);
      sonuc.push({ metin: metinParca, besin: b, ...p });
      sonIcecek = SEKER_ICECEK.has(id) ? { adet: p.mik } : id === 'seker' ? sonIcecek : null;
    }
    bekleyen = null;
  };
  const ogunler = new Set();
  // Sınır: cümle başı/sonu, ayıraç, dolgu sözcüğü, sayı, ölçü ya da öğün adı. Koşullu tek sözcük iki yanı sınırsa eşlenir.
  let oncekiSinir = true;
  const sinirMi = (j) => j >= parcalar.length || AYIRAC.has(parcalar[j]) || GECERSIZ.has(parcalar[j])
    || !!sayiOku(parcalar, j) || !!birimOku(parcalar, j) || !!ogunAdiBul(parcalar, j);
  const bekleyenBilinmeyen = () => { if (bekleyen && !bekleyen.kullanildi) sonuc.push({ metin: parcalar.slice(bekleyen.bas, bekleyen.son).join(' '), bilinmeyen: true }); };
  while (i < parcalar.length) {
    const k = parcalar[i];
    if (AYIRAC.has(k)) { i++; oncekiSinir = true; continue; }
    let ad = ifadeBul(parcalar, i);
    if (ad?.kosullu && !(oncekiSinir && sinirMi(i + ad.n))) ad = null;
    // Öğün adı ("kuşlukta", "akşam yemeğinde"): kalem değil, hangi öğüne yazılacağı. Daha uzun besin adı önce
    // ("kahvaltı gevreği" mısır gevreğidir).
    const og = !bekleyen && ogunAdiBul(parcalar, i);
    if (og && !(ad && ad.n > og.n)) { ogunler.add(og.id); i += og.n; oncekiSinir = true; continue; }
    // Önce besin adının kendisi sayıyla başlıyor mu ("yarım ekmek döner")?
    const sayi = sayiOku(parcalar, i);
    if (ad && sayi && ad.n > sayi.n && !bekleyen) { ekle(ad.id, parcalar.slice(i, i + ad.n).join(' ')); i += ad.n; oncekiSinir = false; continue; }
    if (sayi) {
      bekleyenBilinmeyen();
      bekleyen = { adet: sayi.deger, sayiMetni: sayi.metin, birim: null, bas: i, ulestir: sayi.ulestir };
      i += sayi.n;
      const br = birimOku(parcalar, i);
      // "1 tas kebabı", "2 yaprak sarma": ölçü sözcüğüyle başlayan daha uzun besin adı ölçüye yenilmez
      const sonraki = br && ifadeBul(parcalar, i);
      if (br && !(sonraki && sonraki.n > br.n)) { bekleyen.birim = br; i += br.n; }
      bekleyen.son = i;
      oncekiSinir = true;
      continue;
    }
    const br = birimOku(parcalar, i);
    if (br && (!ad || br.n > ad.n)) {
      bekleyen = { adet: bekleyen?.adet ?? 1, sayiMetni: bekleyen?.sayiMetni, birim: br, bas: bekleyen?.bas ?? i, son: i + br.n };
      i += br.n; oncekiSinir = true; continue;
    }
    if (ad) {
      const bas = bekleyen?.bas ?? i;
      ekle(ad.id, parcalar.slice(bas, i + ad.n).join(' '), ad.n === 1 && parcalar[i] === 'sekerli');
      i += ad.n;
      oncekiSinir = false;
      continue;
    }
    if (GECERSIZ.has(k)) oncekiSinir = true;
    else { sonuc.push({ metin: k, bilinmeyen: true }); oncekiSinir = false; }
    i++;
  }
  // Besine bağlanmamış sayı ya da ölçü ("top", "ince belli") boş liste değil "anlaşılamadı"
  bekleyenBilinmeyen();
  // Tek öğün adı söylendiyse öğün ona geçer; birden çok öğün adı varsa seçili öğün değişmez
  if (ogunler.size === 1) sonuc.ogun = [...ogunler][0];
  else if (ogunler.size > 1) sonuc.ogunler = [...ogunler];
  return sonuc;
}

// ---------- El ölçüsü (eski js/elolcu.js; ilk yükleme 30 modülde kalsın diye buraya taşındı) ----------
// El ölçüsü: tartısız porsiyon. Gram karşılıkları besin türüne göre değişir.
// Kaynak yaklaşımı: Precision Nutrition "hand portion" yöntemi, TÜBER 2022 porsiyon ölçüleri.
export const EL = {
  avucici: { ad: 'Avuç içi', ne: 'Et, tavuk, balık, köfte', tarif: 'Parmaklar hariç avucunun büyüklüğü ve kalınlığı.', ornek: '≈ 100–120 g' },
  yumruk: { ad: 'Yumruk', ne: 'Pilav, makarna, sebze ve baklagil yemeği, yoğurt', tarif: 'Sıkılı yumruğun kadar; yaklaşık bir su bardağı.', ornek: '≈ 1 su bardağı' },
  avuc: { ad: 'Avuç', ne: 'Kuruyemiş, leblebi, kuru meyve, küçük meyveler', tarif: 'Avucunu çukur yaptığında içine sığan miktar.', ornek: '≈ 30 g kuruyemiş' },
  basparmak: { ad: 'Başparmak', ne: 'Yağ, tereyağı, fıstık ezmesi, bal, peynir', tarif: 'Başparmağının tamamı kadar; yaklaşık bir yemek kaşığı.', ornek: '≈ 1 yemek kaşığı' },
};

const has = (ad, re) => re.test(sade(ad));

// Besine uygun el ölçüleri: [{ tur, etiket, g }]
export function elOlculeri(b) {
  if (!b || !b.kat) return [];
  if (/-cig$/.test(b.id)) return []; // çiğ/kuru tarif malzemeleri tartıyla ölçülür
  if (b.marka) return []; // markalı paketli ürün kendi porsiyonuyla (paket, adet) ölçülür
  const ad = b.ad;
  const k = b.kat;
  const o = [];
  const ekle = (tur, g) => o.push({ tur, etiket: '1 ' + EL[tur].ad.toLocaleLowerCase('tr'), g });

  if (k === 'Et, Tavuk & Balık') {
    if (has(ad, /sucuk|pastirma|salam|sosis|fume|kavurma|ton baligi/)) return [];
    ekle('avucici', has(ad, /levrek|cipura|alabalik|somon|palamut|uskumru|hamsi|sardalya|karides|kalamar/) ? 120 : 110);
  } else if (k === 'Ev Yemekleri') {
    if (has(ad, /kofte|sarma|dolma|mucver|enginar/)) return [];
    ekle('yumruk', 180);
  } else if (k === 'Baklagil') {
    if (has(ad, /humus|fava/)) ekle('basparmak', 20);
    else if (has(ad, /haslanmis/)) ekle('yumruk', 160);
    else ekle('yumruk', 180);
  } else if (k === 'Ekmek & Tahıl') {
    if (has(ad, /pilav|bulgur|makarna|eriste|manti|kuskus|kinoa|haslanmis|lapasi/)) ekle('yumruk', has(ad, /manti/) ? 170 : has(ad, /lapasi/) ? 200 : 150);
    else if (has(ad, /yulaf ezmesi|gevregi|granola/)) ekle('avuc', 30);
  } else if (k === 'Sebze') {
    if (has(ad, /roka|marul|ispanak \(cig\)|ispanak cig/)) ekle('avuc', 25);
    else if (has(ad, /salata(?!lik)/)) ekle('yumruk', 120);
    else if (has(ad, /patates|brokoli|karnabahar|fasulye|bezelye|misir|izgara sebze|mantar|kabak|pancar/)) ekle('yumruk', has(ad, /patates/) ? 150 : 100);
  } else if (k === 'Meyve') {
    if (has(ad, /^kuru|hurma/)) ekle('avuc', 35);
    else if (has(ad, /cilek|uzum|kiraz|visne|erik|nar/)) ekle('avuc', 80);
    else if (has(ad, /karpuz|kavun/)) ekle('yumruk', 160);
  } else if (k === 'Süt Ürünleri') {
    if (has(ad, /yogurt|cacik|kefir/)) ekle('yumruk', 200);
    else if (has(ad, /krem peynir|haydari|krema/)) ekle('basparmak', 20);
    else if (has(ad, /mozzarella/)) ekle('avuc', 30);
  } else if (k === 'Kahvaltılık') {
    if (has(ad, /omlet|pogaca|borek|gozleme|yumurta|menemen|mihlama/)) return [];
    if (has(ad, /^bal$|recel|pekmez|kremasi|kaymak|labne|tahin/)) ekle('basparmak', 15);
    else if (has(ad, /peynir|kasar|lor/)) ekle('basparmak', 20);
    else if (has(ad, /kase/)) ekle('yumruk', 250);
  } else if (k === 'Kuruyemiş & Atıştırmalık') {
    if (has(ad, /cips|kraker|patlamis/)) ekle('avuc', 20);
    else if (!has(ad, /bar|gofret|biskuvi|whey|pirinc patlagi/)) ekle('avuc', 30);
  } else if (k === 'Yağ, Sos & Ek') {
    if (has(ad, /zeytinyagi|aycicek|tereyag|margarin|mayonez/)) ekle('basparmak', 13);
    else if (has(ad, /tahin|fistik ezmesi/)) ekle('basparmak', 16);
  }
  return o;
}
