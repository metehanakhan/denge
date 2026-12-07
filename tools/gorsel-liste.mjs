// G1: docs/gorsel/LISTE.md üretir (KOC_PAKETI §5.5). foods.js'teki her kayıt "tarifli" ya da "fotoğraflı" olarak sınıflanır;
// hafif tarif bağı ve fotoğraf durumu yazılır. Kullanım: node tools/gorsel-liste.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const { FOODS, KATEGORILER } = await import('../js/foods.js');
const { tarifler } = await import('../js/tarifler.js');
const { YEMEK_TARIFLERI } = await import('../js/yemekTarifleri.js');
const { YEMEK_GORSELLERI } = await import('../js/yemekGorsel.js');
const TARIF = tarifler();

// Hep tarifli kategoriler (§5.5: Ev Yemekleri, Çorbalar)
const HEP_TARIFLI = new Set(['Ev Yemekleri', 'Çorbalar']);
// Diğer kategorilerde evde pişirilen / hazırlanan yemekler (tarifli). Gerisi tek malzeme ya da hazır ürün: yalnız fotoğraf.
const TARIFLI = new Set([
  // Kahvaltılık: pişirilenler
  'sahanda-yumurta', 'omlet-sade', 'omlet-peynirli', 'menemen', 'sucuklu-yumurta', 'mihlama', 'pogaca-peynirli', 'pogaca-sade', 'acma',
  'su-boregi', 'ispanakli-borek', 'kiymali-borek', 'patatesli-borek', 'sigara-boregi', 'gozleme-peynirli', 'gozleme-patatesli',
  'gozleme-ispanakli', 'krep', 'pisi', 'yulafli-kahvalti-kasesi',
  // Ekmek & Tahıl: pilav, makarna, mantı, lapa
  'pirinc-pilavi', 'bulgur-pilavi', 'makarna-salcali', 'eriste', 'manti', 'yulaf-lapasi',
  // Et, Tavuk & Balık: ev yemeği olanlar
  'izgara-kofte', 'tavuk-kofte', 'tavuk-sis', 'haslama-et', 'kavurma', 'hamsi-tava',
  // Baklagil: yemekleri ve mezeleri
  'kuru-fasulye', 'kuru-fasulye-etli', 'nohut-yemegi', 'yesil-mercimek-yemegi', 'barbunya', 'humus', 'fava', 'piyaz', 'borulce-salatasi',
  // Sebze: salatalar ve pişmiş tabaklar
  'coban-salata', 'mevsim-salata', 'gavurdagi-salatasi', 'patlican-salatasi', 'firin-patates', 'izgara-sebze',
  // Süt Ürünleri: mezeler
  'cacik', 'haydari',
  // Yağ, Sos & Ek
  'acili-ezme',
  // Tatlılar: evde yapılabilenler (paketliler hariç: çikolata, lokum, dondurma, ambalajlı puding, tahin helvası)
  'baklava', 'kunefe', 'kadayif', 'sekerpare', 'tulumba', 'revani', 'sutlac', 'kazandibi', 'muhallebi', 'puding', 'guellac', 'asure',
  'irmik-helvasi', 'kek', 'kurabiye', 'profiterol', 'trilece', 'cheesecake', 'waffle',
  // Fast Food & Dışarıda: ev usulü karşılığı olanlar
  'lahmacun', 'pide-kiymali', 'pide-kasarli', 'pide-kusbasili', 'durum-doner-tavuk', 'nohutlu-tavuklu-pilav', 'hamburger', 'cheeseburger',
  'tavuk-burger', 'islak-hamburger', 'pizza-karisik', 'pizza-margarita', 'tost-kasarli', 'tost-karisik', 'kumpir', 'patates-kizartmasi',
  'tavuk-nugget', 'sosisli-sandvic', 'cig-kofte', 'cig-kofte-durum', 'balik-ekmek', 'tantuni', 'kofte-ekmek', 'simit-tost', 'durum-tavuk-sis',
]);
// Tarifsiz kalan Fast Food kayıtlarının nedeni (evde aynısı yapılamaz ya da sokak ürünü)
const NEDEN = {
  'durum-doner-et': 'döner şişi evde yapılmaz', 'yarim-ekmek-doner': 'döner şişi evde yapılmaz', 'pilav-ustu-doner': 'döner şişi evde yapılmaz',
  'kokorec': 'sokak ürünü', 'midye-dolma': 'sokak ürünü',
};

// Hafif tarif bağı: foods id → tarif id (mevcut tarifler.js) ya da KOÇ PAKETİ 1 tarifi (A'nın Sıra 5 dalında)
const HAFIF = {
  menemen: 'menemen', 'omlet-sade': 'sebzeli-omlet', 'omlet-peynirli': 'sebzeli-omlet', 'yulaf-lapasi': 'yulaf-lapasi',
  'yulafli-kahvalti-kasesi': 'yulaf-lapasi', mucver: 'firin-mucver', 'mercimek-corbasi': 'mercimek-corbasi', karniyarik: 'firin-karniyarik',
  'zeytinyagli-taze-fasulye': 'taze-fasulye', 'etli-taze-fasulye': 'taze-fasulye', 'tavuk-sote': 'tavuk-sote', 'mercimek-koftesi': 'mercimek-koftesi',
  'izgara-kofte': 'firin-kofte', 'firin-tavuk-sebzeli': 'firin-tavuk', 'firin-tavuk-patates': 'firin-tavuk', 'nohut-yemegi': 'nohut-yemegi',
  'kuru-fasulye': 'kuru-fasulye', 'yesil-mercimek-yemegi': 'yesil-mercimek', 'ispanak-kiymali': 'kiymali-ispanak',
  'zeytinyagli-pirasa': 'zeytinyagli-pirasa', 'tavuk-sis': 'tavuk-sis', turlu: 'etli-turlu', 'yayla-corbasi': 'yayla-corbasi',
  barbunya: 'barbunya-pilaki', 'bulgur-pilavi': 'bulgur-pilavi', 'coban-salata': 'coban-salata', kisir: 'kisir', cacik: 'cacik',
  'tost-kasarli': 'peynirli-tost', 'sebze-corbasi': 'tavuklu-sebze-corbasi', 'tavuklu-pilav-ev': 'tavuklu-bulgur',
  // KOÇ PAKETİ 1 (19 yeni tarif)
  'ispanakli-borek': 'firin-borek-ispanak', 'gozleme-ispanakli': 'lavas-gozleme', 'gozleme-peynirli': 'lavas-gozleme', lahmacun: 'lavas-lahmacun',
  manti: 'ev-mantisi-hafif', 'zeytinyagli-sarma': 'zeytinyagli-sarma-hafif', 'biber-dolma': 'biber-dolma-etli', 'lahana-sarmasi': 'lahana-sarma-etli',
  'imam-bayildi': 'imam-bayildi-firin', ezogelin: 'ezogelin-hafif', 'durum-doner-tavuk': 'ev-tavuk-durum', 'durum-tavuk-sis': 'ev-tavuk-durum',
  'hunkar-begendi': 'hunkar-hafif', 'tas-kebabi': 'tas-kebabi-hafif', musakka: 'musakka-firin', 'cig-kofte': 'cig-kofte-ev',
  'cig-kofte-durum': 'cig-kofte-ev', sutlac: 'firin-sutlac-az-sekerli',
};
const YENI19 = [
  ['firin-borek-ispanak', 'Fırında ıspanaklı lorlu börek'], ['lavas-gozleme', 'Tavada lavaş gözleme'], ['cilbir-hafif', 'Çılbır (hafif)'],
  ['lavas-lahmacun', 'Lavaş lahmacun (ev usulü)'], ['ev-mantisi-hafif', 'Ev mantısı (tam buğday, hafif sos)'],
  ['zeytinyagli-sarma-hafif', 'Zeytinyağlı yaprak sarma (2 yk yağ)'], ['biber-dolma-etli', 'Etli biber dolması (az pirinçli)'],
  ['lahana-sarma-etli', 'Etli lahana sarması'], ['imam-bayildi-firin', 'Fırında imam bayıldı (kızartmasız)'], ['ezogelin-hafif', 'Ezogelin çorbası'],
  ['ev-tavuk-durum', 'Ev usulü tavuk dürüm'], ['hunkar-hafif', 'Hünkâr beğendi (hafif beğendi)'], ['izmir-kofte-firin', 'Fırında İzmir köfte'],
  ['tas-kebabi-hafif', 'Tas kebabı (patatesli)'], ['musakka-firin', 'Fırında musakka (kızartmasız)'], ['cig-kofte-ev', 'Ev yapımı etsiz çiğ köfte'],
  ['firin-sutlac-az-sekerli', 'Fırın sütlaç (az şekerli)'], ['kabak-tatlisi-az-sekerli', 'Kabak tatlısı (az şekerli, cevizli)'], ['firin-elma', 'Fırında tarçınlı elma'],
];
const YENI_ID = new Set(YENI19.map(([id]) => id));
const TARIF_ID = new Set(TARIF.map((t) => t.id));

// Pilot (G2): yemek kaydına tarif ve fotoğraf eklenenler
const PILOT = new Set(['kisir', 'mucver', 'zeytinyagli-sarma', 'zeytinyagli-taze-fasulye', 'tavuk-sote', 'mercimek-corbasi', 'domates-corbasi', 'sutlac', 'baklava', 'lahmacun']);
const foto = (id) => existsSync(join(KOK, 'img', 'yemek', (YEMEK_GORSELLERI[id]?.dosya || id) + '.webp'));

const durum = (f) => [YEMEK_TARIFLERI[f.id] ? 'tarif ✓' : (tur(f) === 'tarifli' ? 'tarif —' : ''), YEMEK_GORSELLERI[f.id] && !YEMEK_GORSELLERI[f.id].eksik && foto(f.id) ? 'foto ✓' : 'foto bekliyor'].filter(Boolean).join(', ');
const tur = (f) => (HEP_TARIFLI.has(f.kat) || TARIFLI.has(f.id) || YEMEK_TARIFLERI[f.id] ? 'tarifli' : 'fotoğraflı');
for (const id of [...TARIFLI, ...Object.keys(HAFIF)]) if (!FOODS.some((f) => f.id === id)) throw new Error('foods.js\'te yok: ' + id);
for (const [fid, tid] of Object.entries(HAFIF)) if (!TARIF_ID.has(tid) && !YENI_ID.has(tid)) throw new Error('tarif yok: ' + fid + ' → ' + tid);

const sat = [];
sat.push('# Görsel tarif listesi (G1)', '');
sat.push('`tools/gorsel-liste.mjs` üretir; elle düzenleme. Kural: `docs/besin/KOC_PAKETI.md` §5.5. Fotoğraf kaynakları: `KAYNAKLAR.md`; bulunamayanlar: `EKSIK.md`.', '');
sat.push('- **tarifli:** fotoğraf + malzemeler + hazırlanış + ±%10 hassasiyet testi (tarifin 100 g değeri kaydın 100 g değerine).');
sat.push('- **fotoğraflı:** tek malzeme ya da hazır ürün; yalnız fotoğraf (malzeme seti, G5). Tarif yok.');
sat.push('- **hafif tarif:** kaydın hafif hâli; ayrıntı sayfasında "Hafif hâli: −N kcal" kutusu bu tarife bağlanır. `*` KOÇ PAKETİ 1 tarifi (A\'nın Sıra 5 dalı; G3 o dal birleşince bağlanır).');
sat.push('- **durum:** tarif ✓ (uygulamada, ±%10 testli), foto ✓ (lisanslı, tek tip set) ya da foto bekliyor (tabak çizimi; `EKSIK.md`).', '');
const say = { tarifli: 0, 'fotoğraflı': 0 };
for (const f of FOODS) say[tur(f)]++;
sat.push(`Toplam ${FOODS.length} kayıt: ${say.tarifli} tarifli (${FOODS.filter((f) => YEMEK_TARIFLERI[f.id]).length} tarifi yazılı), ${say['fotoğraflı']} fotoğraflı. Hafif tarif: ${TARIF.length} (${YENI19.filter(([id]) => TARIF_ID.has(id)).length}'u KOÇ PAKETİ 1).`, '');
sat.push('## Pilot (G2)', '');
sat.push('Ev Yemekleri 5, Çorba 2, Tatlı 2, Fast Food 1 (§5.5).', '');
sat.push('| id | Ad | Kategori | Hafif tarif |', '|---|---|---|---|');
for (const f of FOODS.filter((x) => PILOT.has(x.id))) sat.push(`| \`${f.id}\` | ${f.ad} | ${f.kat} | ${HAFIF[f.id] ? '`' + HAFIF[f.id] + '`' + (YENI_ID.has(HAFIF[f.id]) ? '*' : '') : '—'} |`);
sat.push('');
for (const k of KATEGORILER) {
  const fs = FOODS.filter((f) => f.kat === k);
  const t = fs.filter((f) => tur(f) === 'tarifli').length;
  sat.push(`## ${k} (${fs.length}: ${t} tarifli, ${fs.length - t} fotoğraflı)`, '');
  sat.push('| id | Ad | Tür | Hafif tarif | Durum |', '|---|---|---|---|---|');
  for (const f of fs) {
    const h = HAFIF[f.id];
    const not = NEDEN[f.id] ? ` (${NEDEN[f.id]})` : '';
    sat.push(`| \`${f.id}\` | ${f.ad} | ${tur(f)}${not} | ${h ? '`' + h + '`' + (YENI_ID.has(h) ? '*' : '') : '—'} | ${durum(f)} |`);
  }
  sat.push('');
}
sat.push('## Hafif tarifler (kapak fotoğrafı, G3/G4)', '');
sat.push('Tarif kendisi zaten tarifli; yalnız kapak fotoğrafı gerekir. Aynı yemeğin kaydıyla aynı fotoğraf kullanılabilir (ör. `kisir` tarifi ve `kisir` kaydı).', '');
sat.push('| Tarif id | Ad | Tür | Kayıt bağı | Durum |', '|---|---|---|---|---|');
const bag = (tid) => Object.entries(HAFIF).filter(([, t]) => t === tid).map(([f]) => '`' + f + '`').join(', ') || '—';
const { tarifGorseli } = await import('../js/yemekGorsel.js');
for (const t of TARIF) sat.push(`| \`${t.id}\`${YENI_ID.has(t.id) ? '*' : ''} | ${t.ad} | ${t.tur} | ${bag(t.id)} | ${tarifGorseli(t.id) ? 'foto ✓' : 'foto bekliyor'} |`);
for (const [id, ad] of YENI19.filter(([id]) => !TARIF_ID.has(id))) sat.push(`| \`${id}\`* | ${ad} | yeni (bu dalda yok) | ${bag(id)} | — |`);
sat.push('');
writeFileSync(join(KOK, 'docs', 'gorsel', 'LISTE.md'), sat.join('\n'));

// EKSIK.md'nin otomatik bölümü: tarifli olup fotoğrafı bekleyen kayıtlar
const eksik = FOODS.filter((f) => YEMEK_GORSELLERI[f.id]?.eksik);
const ep = join(KOK, 'docs', 'gorsel', 'EKSIK.md');
const BAS = '<!-- otomatik:baslangic (tools/gorsel-liste.mjs) -->', SON = '<!-- otomatik:son -->';
let e = readFileSync(ep, 'utf8');
const blok = `${BAS}\n## Fotoğraf bekleyen tarifli kayıtlar (${eksik.length})\n\nAyrıntı sayfası tabak çizimiyle açılır; tarif, malzeme ve hazırlanış hazır.\n\n${eksik.map((f) => `- \`${f.id}\`: ${f.ad}`).join('\n')}\n${SON}`;
e = e.includes(BAS) ? e.slice(0, e.indexOf(BAS)) + blok + e.slice(e.indexOf(SON) + SON.length) : e.trimEnd() + '\n\n' + blok + '\n';
writeFileSync(ep, e);
console.log(`LISTE.md: ${FOODS.length} kayıt, ${say.tarifli} tarifli, ${say['fotoğraflı']} fotoğraflı; ${TARIF.length} hafif tarif; fotoğraf bekleyen tarifli ${eksik.length}`);
