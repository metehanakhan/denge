// Markalı paketli ürünler (17 Aralık): Open Food Facts (ODbL) → js/paketli.js ve fotoğraf listesi.
// Kullanım (depo kökünden):
//   node tools/paketli-hazirla.mjs cek gorsel-kaynak/off-ham   → OFF arama API'si, Türkiye, kategori başına 2×100 ürün (yavaş: 13 sn/istek, OFF kotası)
//   node tools/paketli-hazirla.mjs isle gorsel-kaynak/off-ham  → js/paketli.js + gorsel-kaynak/urun/gorsel.json
//   node tools/paketli-hazirla.mjs foto-no                     → her ürünün ön yüz fotoğraf numarası (ürün API'si, ~90/dk);
//                                                                gorsel.json'a OFF'un açık AWS deposundaki (openfoodfacts-images) adres yazılır
//   python tools/urun-foto-hazirla.py gorsel-kaynak/urun/gorsel.json → img/urun/<barkod>.webp
// Not: images.openfoodfacts.org bazı ağlarda engelli; aynı dosyalar OFF'un AWS Open Data deposunda da yayımlanır.
// Yalnız kamuya açık katalog sorgusu gider (kategori, ülke); kullanıcı verisi gönderilmez. Lisans: docs/gorsel/KAYNAKLAR.md.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { writeFile as wf } from 'node:fs/promises';
import { MARKA_DUZ, sadeAs, yuvarla, miktar, markaVeAd, paketliYaz, porSirala } from './paketli-ortak.mjs';
const [, , MOD, HAM = 'gorsel-kaynak/off-ham'] = process.argv;
if (MOD === 'cek') await cek();
else if (MOD === 'foto-no') await fotoNo(process.argv[3] || 'gorsel-kaynak/urun/gorsel.json');
else if (MOD === 'isle') isle(HAM, 'js/paketli.js', 'gorsel-kaynak/urun/gorsel.json');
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
  const ma = markaVeAd(marka0, ad0);
  if (!ma) { reddet('Türkiye dışı'); continue; }
  const { marka } = ma; let { ad } = ma;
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
  const kayit = { id, ad, marka, kat, k: Math.round(k), p: yuvarla(pr), c: yuvarla(c), f: yuvarla(ya), l: yuvarla(n.fiber_100g || 0), ...(typeof n.fiber_100g === 'number' ? {} : { lt: 1 }), s: Math.round(sodyum * 1000) };
  if (typeof n.sugars_100g === 'number' && n.sugars_100g <= c + 0.5) kayit.sk = yuvarla(n.sugars_100g); // şeker > karbonhidrat: etiket hatası, yazılmaz
  kayit.por = porSirala(por, sivi);
  kayit.barkod = p.code;
  // foto: img/urun/<barkod>.webp depoda varsa (görsel üretimi ayrı adım); indirilecekler listesi gorsel.json
  if (p.image_front_url) gorsel.push({ id, kod: p.code, url: p.image_front_url });
  if (existsSync(`img/urun/${p.code}.webp`)) kayit.foto = 1;
  sonuc.push(kayit);
}
// Etikette lif yoksa aynı kategorideki etiketli ürünlerin ortancası, "yaklaşık" bayrağıyla (lt)
const ortanca = (l) => { const x = [...l].sort((a, b) => a - b); return x.length ? x[Math.floor(x.length / 2)] : 0; };
const lifOrt = new Map([...new Set(sonuc.map((x) => x.kat))].map((k) => [k, ortanca(sonuc.filter((x) => x.kat === k && !x.lt).map((x) => x.l))]));
for (const x of sonuc) if (x.lt) x.l = yuvarla(lifOrt.get(x.kat) || 0);
paketliYaz(CIKTI, sonuc);
mkdirSync(GORSEL.replace(/[\/][^\/]*$/, ""), { recursive: true });
// Önceki koşunun foto-no sonuçları (s3 adresi) korunur
const eski = existsSync(GORSEL) ? new Map(JSON.parse(readFileSync(GORSEL, 'utf8')).map((x) => [x.kod, x])) : new Map();
for (const x of gorsel) { const e = eski.get(x.kod); if (e?.s3) x.s3 = e.s3; else if (e?.yok) x.yok = 1; }
writeFileSync(GORSEL, JSON.stringify(gorsel));
const say = {}; for (const x of sonuc) say[x.kat] = (say[x.kat] || 0) + 1;
console.log('ham', urunler.size, 'kabul', sonuc.length, 'fotolu', gorsel.length, say, ret);
}
