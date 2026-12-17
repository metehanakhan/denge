// Markalı paketli ürünler (17 Aralık): Open Food Facts (ODbL) → js/foods.js PAKETLI bölümü ve fotoğraf listesi.
// Kullanım (depo kökünden):
//   node tools/paketli-hazirla.mjs cek gorsel-kaynak/off-ham   → OFF arama API'si, Türkiye, kategori başına 2×100 ürün (yavaş: 13 sn/istek, OFF kotası)
//   node tools/paketli-hazirla.mjs isle gorsel-kaynak/off-ham  → js/foods.js (PAKETLI bölümü) + gorsel-kaynak/urun/gorsel.json
//   node tools/paketli-hazirla.mjs foto-no                     → her ürünün ön yüz fotoğraf numarası (ürün API'si, ~90/dk);
//                                                                gorsel.json'a OFF'un açık AWS deposundaki (openfoodfacts-images) adres yazılır
//   python tools/urun-foto-hazirla.py gorsel-kaynak/urun/gorsel.json → img/urun/<barkod>.webp
// Not: images.openfoodfacts.org bazı ağlarda engelli; aynı dosyalar OFF'un AWS Open Data deposunda da yayımlanır.
// Yalnız kamuya açık katalog sorgusu gider (kategori, ülke); kullanıcı verisi gönderilmez. Lisans: docs/gorsel/KAYNAKLAR.md.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { writeFile as wf } from 'node:fs/promises';
const [, , MOD, HAM = 'gorsel-kaynak/off-ham'] = process.argv;
if (MOD === 'cek') await cek();
else if (MOD === 'foto-no') await fotoNo('gorsel-kaynak/urun/gorsel.json');
else if (MOD === 'isle') isle(HAM, 'js/foods.js', 'gorsel-kaynak/urun/gorsel.json');
else { console.error('kullanım: node tools/paketli-hazirla.mjs cek|isle <ham klasör>'); process.exit(2); }

async function fotoNo(dosya) {
  const l = JSON.parse(readFileSync(dosya, 'utf8'));
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
  let n = 0;
  for (const x of l) {
    if (x.s3 || x.yok) continue;
    try {
      const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${x.kod}.json?fields=images`, { headers: { 'User-Agent': 'KiloaKatalog/1.0' } });
      if (r.status === 429 || r.status >= 500) { await bekle(30000); continue; }
      const im = (await r.json()).product?.images || {};
      const on = im.front_tr || im.front_en || Object.entries(im).find(([k]) => k.startsWith('front_'))?.[1];
      const klasor = /\/images\/products\/(.+)\/[^/]+$/.exec(x.url)?.[1];
      if (on?.imgid && klasor) x.s3 = `https://openfoodfacts-images.s3.eu-west-3.amazonaws.com/data/${klasor}/${on.imgid}.400.jpg`;
      else x.yok = 1;
    } catch (e) { console.log(x.kod, e.message); }
    if (++n % 50 === 0) { writeFileSync(dosya, JSON.stringify(l)); console.log(n, '/', l.length); }
    await bekle(650);
  }
  writeFileSync(dosya, JSON.stringify(l));
  console.log('adresli', l.filter((x) => x.s3).length, '/', l.length);
}

async function cek() {
  mkdirSync(HAM, { recursive: true });
  const DIR = HAM;
const ALAN = 'code,product_name,product_name_tr,brands,nutriments,serving_quantity,serving_size,image_front_url,image_front_small_url,categories_tags,quantity,unique_scans_n,nutrition_data_per';
const KAT = ['en:sponge-cakes','en:madeleines','en:croissants','en:pastries','en:muffins','en:cookies','en:chocolate-biscuits','en:filled-biscuits','en:potato-crisps','en:chewing-gum','en:candies','en:gummies','en:turkish-delight','en:halva','en:colas','en:sodas','en:iced-coffees','en:milk-chocolates','en:dark-chocolates','en:hazelnut-spreads','en:chocolate-spreads','en:cocoa-and-chocolate-powders','en:teas','en:sweet-snacks','en:cake-bars','en:rolls','en:ayran','en:salty-snacks','en:chocolates','en:biscuits','en:wafers','en:crackers','en:cakes','en:ice-creams','en:carbonated-drinks','en:iced-teas','en:energy-drinks','en:fruit-juices','en:nectars','en:breakfast-cereals','en:cereal-bars','en:confectioneries','en:nuts','en:dried-fruits','en:yogurts','en:fermented-milk-drinks','en:milk-drinks','en:coffee-drinks','en:candy-bars','en:chips-and-fries','en:popcorn','en:puddings','en:protein-bars','en:herbal-teas','en:instant-coffees','en:flavoured-milks','en:kefir'];
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
for (const k of KAT) {
  for (const sayfa of [1, 2]) {
    const dosya = `${DIR}/${k.replace(':', '_')}-${sayfa}.json`;
    if (existsSync(dosya)) continue;
    const url = `https://world.openfoodfacts.org/api/v2/search?countries_tags_en=turkey&categories_tags=${encodeURIComponent(k)}&fields=${ALAN}&page_size=100&page=${sayfa}&sort_by=unique_scans_n`;
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'KiloaKatalog/1.0' } });
      const t = await r.text();
      if (r.ok) await wf(dosya, t); // 503 (OFF yoğun) kaydedilmez, sonraki koşuda yeniden denenir
      let n = '?'; try { const j = JSON.parse(t); n = `${j.products?.length}/${j.count}`; } catch {}
      console.log(k, sayfa, r.status, n);
      if (sayfa === 1) { try { if (JSON.parse(t).count <= 100) { await bekle(6500); break; } } catch {} }
    } catch (e) { console.log(k, sayfa, 'HATA', e.message); }
    await bekle(13000);
  }
}
}

function isle(HAM, CIKTI, GORSEL) {
const KAT_ESLE = [
  [/^en:(hazelnut-spreads|chocolate-spreads|sweet-spreads|spreads|cocoa-and-hazelnuts-spreads)$/, 'Kahvaltılık'],
  [/^en:(iced-coffees|coffee-drinks|instant-coffees|coffees)$/, 'Kahve & Çay'],
  [/^en:(herbal-teas|teas|iced-teas-and-herbal)$/, 'Kahve & Çay'],
  [/^en:(ice-creams|frozen-desserts)$/, 'Tatlılar'],
  [/^en:(puddings|dairy-desserts|halva|turkish-delight|lokum)$/, 'Tatlılar'],
  [/^en:(carbonated-drinks|sodas|colas|iced-teas|energy-drinks|fruit-juices|nectars|juices-and-nectars|plant-based-beverages|sweetened-beverages|soft-drinks)$/, 'İçecekler'],
  [/^en:(ayran|kefir|fermented-milk-drinks|yogurts|flavoured-milks|milk-drinks|milks)$/, 'Süt Ürünleri'],
  [/^en:(cakes|sponge-cakes|madeleines|croissants|pastries|muffins|cake-bars|rolls|cookies|brownies|viennoiseries)$/, 'Kek & Kurabiye'],
  [/^en:(breakfast-cereals|cereals)$/, 'Ekmek & Tahıl'],
  [/^en:(protein-bars|cereal-bars|nuts|dried-fruits|seeds)$/, 'Kuruyemiş & Atıştırmalık'],
  [/^en:(salty-snacks|crisps|potato-crisps|chips-and-fries|popcorn|crackers|biscuits|wafers|chocolates|candies|gummies|chewing-gum|confectioneries|candy-bars|sweet-snacks|snacks)$/, 'Paketli Atıştırmalık'],
];
const MARKA_DUZ = { 'ulker': 'Ülker', 'eti': 'Eti', 'solen': 'Şölen', 'torku': 'Torku', 'tadim': 'Tadım', 'nestle': 'Nestlé', 'algida': 'Algida', 'golf': 'Golf', 'uludag': 'Uludağ', 'coca-cola': 'Coca-Cola', 'pepsi': 'Pepsi', 'lay-s': "Lay's", 'lays': "Lay's", 'doritos': 'Doritos', 'ruffles': 'Ruffles', 'cheetos': 'Cheetos', 'pinar': 'Pınar', 'sutas': 'Sütaş', 'icim': 'İçim', 'danone': 'Danone', 'milka': 'Milka', 'kinder': 'Kinder', 'ferrero': 'Ferrero', 'nutella': 'Nutella', 'pringles': 'Pringles', 'kent': 'Kent', 'tamek': 'Tamek', 'dimes': 'Dimes', 'cappy': 'Cappy', 'lipton': 'Lipton', 'fuse-tea': 'Fuse Tea', 'red-bull': 'Red Bull', 'monster': 'Monster', 'sprite': 'Sprite', 'fanta': 'Fanta', 'nescafe': 'Nescafé', 'tchibo': 'Tchibo', 'jacobs': 'Jacobs', 'kahve-dunyasi': 'Kahve Dünyası', 'kocaeli': 'Kocaeli', 'koska': 'Koska', 'kervan': 'Kervan', 'haribo': 'Haribo', 'tatlises': 'Tatlıses', 'bifa': 'Bifa', 'ozmo': 'Ozmo', 'cokokrem': 'Çokokrem', 'sarelle': 'Sarelle', 'mondelez': 'Mondelez', 'oreo': 'Oreo', 'tutku': 'Tutku', 'kekstra': 'Kekstra', 'saklikoy': 'Saklıköy', 'popkek': 'Popkek', 'karam': 'Karam', 'albeni': 'Albeni', 'hosbes': 'Hoşbeş', 'biskrem': 'Biskrem', 'dankek': 'Dankek', 'cizi': 'Çizi', 'kremali': 'Kremalı', 'banvit': 'Banvit', 'yayla': 'Yayla', 'tarim-kredi': 'Tarım Kredi', 'didi': 'Didi', 'beypazari': 'Beypazarı', 'kizilay': 'Kızılay', 'erikli': 'Erikli', 'sirma': 'Sırma', 'pepsico': 'PepsiCo', 'mars': 'Mars', 'snickers': 'Snickers', 'twix': 'Twix', 'bounty': 'Bounty', 'm-m-s': "M&M's", 'lindt': 'Lindt', 'ritter-sport': 'Ritter Sport', 'magnum': 'Magnum', 'carte-d-or': "Carte d'Or", 'mado': 'Mado', 'panda': 'Panda', 'dondurmaci-ali-usta': 'Ali Usta', 'proteinocean': 'ProteinOcean', 'fellas': 'Fellas', 'hardline': 'Hardline', 'kellogg-s': "Kellogg's", 'nesquik': 'Nesquik', 'lion': 'Lion', 'fitbar': 'Fitbar', 'patiswiss': 'Patiswiss', 'pastavilla': 'Pastavilla', 'sek': 'SEK', 'aytac': 'Aytaç', 'pinar-sut': 'Pınar', 'mcvities': "McVitie's", 'mcvitie-s': "McVitie's", 'caykur': 'Çaykur', 'perfect-delights': 'Perfect Delights' };
// Türkiye'de satılmayan zincir markaları (OFF'ta Türkiye etiketi yanlışlıkla konmuş)
const DIS_MARKA = new Set(['aldi', 'lidl', 'tesco', 'carrefour-classic', 'auchan']);
const sadeAs = (s) => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const harfAs = (x) => sadeAs(x).replace(/[^a-z0-9]/g, '');
const yuvarla = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n;
// Ad: büyük harfli adları cümle düzenine indir (Türkçe), gereksiz boşlukları at
function adDuzelt(ad) {
  let a = ad.normalize('NFC').replace(/\u0307/g, '').replace(/\s+/g, ' ').replace(/[®™]/g, '').trim();
  // Sondaki paket boyu ("60 ml", "120 G", "1 L", "6'lı") porsiyonda yazılı; adda gürültü
  a = a.replace(/\s*[-,]?\s*\d+(?:[.,]\d+)?\s*(g|gr|gram|ml|cl|l|lt|kg)\b\.?/gi, ' ').replace(/\s+\d+\s*'?\s*l[ıiuü]\b/gi, ' ').replace(/\s+/g, ' ').replace(/\s*\d+\s*x\s*\d+.*$/i, '').replace(/\s+\d+\s*x\s*$/i, '').trim();
  const harf = a.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, '');
  if (harf.length > 3 && harf === harf.toLocaleUpperCase('tr')) a = a.toLocaleLowerCase('tr').replace(/(^|\s)(\S)/g, (m, b, c) => b + c.toLocaleUpperCase('tr'));
  return a.charAt(0).toLocaleUpperCase('tr') + a.slice(1);
}
function miktar(q) {
  const m = /(\d+(?:[.,]\d+)?)\s*(g|gr|ml|cl|l|lt|kg)\b/i.exec(q || '');
  if (!m) return null;
  let v = parseFloat(m[1].replace(',', '.'));
  const b = m[2].toLowerCase();
  if (b === 'kg' || b === 'l' || b === 'lt') v *= 1000;
  if (b === 'cl') v *= 10;
  return { v: Math.round(v), sivi: /ml|cl|^l|lt/.test(b) };
}

const urunler = new Map();
for (const f of readdirSync(HAM)) {
  let j; try { j = JSON.parse(readFileSync(`${HAM}/${f}`, 'utf8')); } catch { continue; }
  for (const p of j.products || []) if (p.code && !urunler.has(p.code)) urunler.set(p.code, p);
}
const sonuc = [], ids = new Set(), anahtar = new Set(), gorsel = [], ret = {};
const reddet = (n) => { ret[n] = (ret[n] || 0) + 1; };
const sirali = [...urunler.values()].sort((a, b) => (b.unique_scans_n || 0) - (a.unique_scans_n || 0));
for (const p of sirali) {
  const n = p.nutriments || {};
  const ad0 = (p.product_name_tr || p.product_name || '').trim();
  // Birden çok marka yazılıysa bilinen marka ("8 Kek, Ülker" → Ülker); yoksa ilki
  const markalar = (p.brands || '').split(',').map((x) => x.trim()).filter(Boolean);
  const latin = (x) => /^[\p{Script=Latin}\d\s\p{P}\p{S}]+$/u.test(x);
  const marka0 = markalar.find((x) => MARKA_DUZ[sadeAs(x)]) || markalar.find((x) => !/^\d/.test(x) && latin(x)) || '';
  if (!/^[\p{Script=Latin}\d\s\p{P}\p{S}]+$/u.test(ad0) || /\b(aux|avec|mit|und|riches|chocolat|chocolate|with|and|flavour|flavor|the|of|bags|biscuit|cocoa)\b/i.test(ad0)) { reddet('Türkçe değil'); continue; }
  if (!ad0 || ad0.length < 3 || !marka0 || /loading|test|unknown|^\d+$/i.test(ad0)) { reddet('ad/marka yok'); continue; }
  if (p.nutrition_data_per && p.nutrition_data_per !== '100g') { reddet('100g değil'); continue; }
  let k = n['energy-kcal_100g'];
  if (k == null && n.energy_100g != null) k = n.energy_100g / 4.184;
  const pr = n.proteins_100g, c = n.carbohydrates_100g, ya = n.fat_100g;
  if ([k, pr, c, ya].some((x) => typeof x !== 'number' || Number.isNaN(x))) { reddet('besin eksik'); continue; }
  if (k < 0 || k > 900 || pr > 100 || c > 100 || ya > 100 || pr + c + ya > 105) { reddet('olanaksız'); continue; }
  const h = 4 * pr + 4 * c + 9 * ya;
  if (k > 40 && Math.abs(h - k) / k > 0.2) { reddet('makro tutarsız'); continue; }
  if (k <= 40 && Math.abs(h - k) > 12) { reddet('makro tutarsız'); continue; }
  const tags = p.categories_tags || [];
  let kat = null;
  for (const [re, kk] of KAT_ESLE) if (tags.some((t) => re.test(t))) { kat = kk; break; }
  if (!kat) { reddet('kategori yok'); continue; }
  if (/alcohol|beers|wines/.test(tags.join(' '))) { reddet('alkol'); continue; }
  const mk = sadeAs(marka0);
  if (DIS_MARKA.has(mk)) { reddet('Türkiye dışı'); continue; }
  let marka = MARKA_DUZ[mk] || adDuzelt(marka0);
  let ad = adDuzelt(ad0);
  // Ad başındaki marka sözleri tek yazıma: "Coca Cola" → "Coca-Cola", "Lays" → "Lay's", "Nescafe" → "Nescafé".
  // Marka sözlükte yoksa adın yazımı esas ("Zuber" → "Züber", "Kıddy" → "Kiddy"); tümü büyük harf değilse.
  const sz = ad.split(' ');
  for (let n = 1; n <= Math.min(3, sz.length); n++) {
    const bas = sz.slice(0, n).join(' ');
    if (harfAs(bas) !== harfAs(marka)) continue;
    if (!MARKA_DUZ[mk] && bas !== bas.toLocaleUpperCase('tr')) marka = bas;
    ad = [marka, ...sz.slice(n)].join(' ');
    break;
  }
  // Ad markayla başlamıyorsa marka önde ("Ülker Çokonat"): listede ayrım kolay olsun
  const kucuk = (x) => x.toLocaleLowerCase('tr');
  if (!sadeAs(ad).includes(sadeAs(marka)) || !kucuk(ad).includes(kucuk(marka))) ad = `${marka} ${ad}`;
  else if (!sadeAs(ad).startsWith(sadeAs(marka))) ad = `${marka} ${ad.replace(new RegExp(marka.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '').replace(/\s+/g, ' ').trim()}`;
  if (ad.length > 60) { reddet('ad uzun'); continue; }
  const key = sadeAs(ad);
  if (anahtar.has(key)) { reddet('tekrar'); continue; }
  anahtar.add(key);
  let id = key.slice(0, 48).replace(/-$/, '');
  while (ids.has(id)) id += '-2';
  ids.add(id);
  const sodyum = n.sodium_100g != null ? n.sodium_100g : n.salt_100g != null ? n.salt_100g / 2.5 : 0;
  const sivi = ['İçecekler', 'Kahve & Çay'].includes(kat) || /ml|lt|cl|\bl\b/i.test(p.quantity || '');
  const por = [];
  const sq = parseFloat(p.serving_quantity);
  const pk = miktar(p.quantity);
  const birim = sivi ? 'ml' : 'g';
  if (sq >= 3 && sq <= 700 && (!pk || Math.abs(sq - pk.v) > 1)) por.push([`1 porsiyon (${Math.round(sq)} ${birim})`, Math.round(sq)]);
  if (pk && pk.v >= 3 && pk.v <= 1500) por.unshift([`1 ${['İçecekler', 'Kahve & Çay', 'Süt Ürünleri'].includes(kat) ? (pk.v <= 500 ? 'kutu/şişe' : 'şişe') : kat === 'Tatlılar' && pk.sivi ? 'adet' : 'paket'} (${pk.v} ${pk.sivi ? 'ml' : 'g'})`, pk.v]);
  const kayit = { id, ad, marka, kat, k: Math.round(k), p: yuvarla(pr), c: yuvarla(c), f: yuvarla(ya), l: yuvarla(n.fiber_100g || 0), s: Math.round(sodyum * 1000) };
  if (typeof n.sugars_100g === 'number' && n.sugars_100g <= c + 0.5) kayit.sk = yuvarla(n.sugars_100g); // şeker > karbonhidrat: etiket hatası, yazılmaz
  kayit.por = por;
  kayit.barkod = p.code;
  // foto: img/urun/<barkod>.webp depoda varsa (görsel üretimi ayrı adım); indirilecekler listesi gorsel.json
  if (p.image_front_url) gorsel.push({ id, kod: p.code, url: p.image_front_url });
  if (existsSync(`img/urun/${p.code}.webp`)) kayit.foto = 1;
  sonuc.push(kayit);
}
// Aynı markanın farklı yazımları ("Zuber" / "Züber") en sık görülene birleşir; ad başı da güncellenir
const yazim = new Map();
for (const x of sonuc) { const k = harfAs(x.marka); const m = yazim.get(k) || new Map(); m.set(x.marka, (m.get(x.marka) || 0) + 1); yazim.set(k, m); }
for (const x of sonuc) {
  const enCok = [...yazim.get(harfAs(x.marka)).entries()].sort((a, b) => b[1] - a[1] || (MARKA_DUZ[sadeAs(b[0])] ? 1 : 0) - (MARKA_DUZ[sadeAs(a[0])] ? 1 : 0))[0][0];
  if (enCok !== x.marka) { if (x.ad.startsWith(x.marka)) x.ad = enCok + x.ad.slice(x.marka.length); x.marka = enCok; }
}
const sira = ['İçecekler', 'Kahve & Çay', 'Süt Ürünleri', 'Kahvaltılık', 'Ekmek & Tahıl', 'Tatlılar', 'Kek & Kurabiye', 'Kuruyemiş & Atıştırmalık', 'Paketli Atıştırmalık'];
sonuc.sort((a, b) => sira.indexOf(a.kat) - sira.indexOf(b.kat) || a.ad.localeCompare(b.ad, 'tr'));
// Sıkışık satır: [id, ad, marka, kategori sırası, k, p, c, f, l, s, sk|null, por, barkod, foto]; yüklenirken nesneye açılır
const satir = (x) => '  ' + JSON.stringify([x.id, x.ad, x.marka, sira.indexOf(x.kat), x.k, x.p, x.c, x.f, x.l, x.s, x.sk ?? null, x.por, x.barkod, x.foto ? 1 : 0]);
const bas = `// Markalı paketli ürünler (17 Aralık): Open Food Facts (https://world.openfoodfacts.org), Türkiye'de satılan ürünler.
// Veri lisansı: Open Database License (ODbL 1.0); ürün fotoğrafları Creative Commons Attribution-ShareAlike (CC BY-SA 3.0).
// Kayıt ve atıf: docs/gorsel/KAYNAKLAR.md "Paketli ürünler". Değerler ürünün etiketinden, 100 g (içecekte 100 ml) için;
// alanlar foods.js ile aynı, ek olarak marka, sk (şeker g), barkod ve foto (img/urun/<barkod>.webp var). Üretici: tools/paketli-hazirla.mjs.
// Boyut için kayıtlar sıkışık satır (dizi) olarak yazılır, dosya sonunda foods.js biçimindeki nesnelere açılır.
// Seçim: OFF'ta Türkiye etiketli, adı, markası ve 100 g besin değerleri tam olan; 4p+4c+9f ile enerji ±%20 tutarlı ürünler.
// Etiket değerleri zamanla değişebilir; indirme tarihi 17 Aralık 2026.
const PKAT = ${JSON.stringify(sira)};
const PSATIR = [
`;
const son = `];
export const PAKETLI = PSATIR.map(([id, ad, marka, kat, k, p, c, f, l, s, sk, por, barkod, foto]) => ({
  id, ad, marka, kat: PKAT[kat], k, p, c, f, l, s, ...(sk == null ? {} : { sk }),
  por: por.length ? por : [[PKAT[kat] === 'İçecekler' || PKAT[kat] === 'Kahve & Çay' ? '100 ml' : '100 g', 100]], barkod, ...(foto ? { foto: 1 } : {}),
}));
`;
// js/foods.js içinde iki işaret arası değişir (ilk yükleme modül sayısı artmasın diye ayrı dosya yok)
const BAS_IS = '// <<PAKETLI başı: tools/paketli-hazirla.mjs isle yazar, elle düzenleme>>\n', SON_IS = '// <<PAKETLI sonu>>\n';
const mevcut = readFileSync(CIKTI, 'utf8');
const i = mevcut.indexOf(BAS_IS), j = mevcut.indexOf(SON_IS);
if (i < 0 || j < i) throw new Error(`${CIKTI}: PAKETLI işaretleri yok`);
writeFileSync(CIKTI, mevcut.slice(0, i + BAS_IS.length) + bas + sonuc.map(satir).join(',\n') + '\n' + son + mevcut.slice(j));
mkdirSync(GORSEL.replace(/[\/][^\/]*$/, ""), { recursive: true });
// Önceki koşunun foto-no sonuçları (s3 adresi) korunur
const eski = existsSync(GORSEL) ? new Map(JSON.parse(readFileSync(GORSEL, 'utf8')).map((x) => [x.kod, x])) : new Map();
for (const x of gorsel) { const e = eski.get(x.kod); if (e?.s3) x.s3 = e.s3; else if (e?.yok) x.yok = 1; }
writeFileSync(GORSEL, JSON.stringify(gorsel));
const say = {}; for (const x of sonuc) say[x.kat] = (say[x.kat] || 0) + 1;
console.log('ham', urunler.size, 'kabul', sonuc.length, 'fotolu', gorsel.length, say, ret);
}
