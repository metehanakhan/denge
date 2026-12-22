// Katalog genişletmesi (17 Aralık): kahve, bitki çayı, ev yemeği, tatlı, kek ve atıştırmalık ekleri (js/foods.js EK) ve
// markalı paketli ürünler (js/paketli.js, Open Food Facts; tembel yüklenir). Veri tutarlılığı, Türkçe karakterli ve marka adlı
// arama, görsellerin varlığı, boyutu, lisans kaydı ve ürün görselleri manifestinin tamamının katalogda olması.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync, readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {} }) };

const { FOODS, KATEGORILER } = await import('../js/foods.js');
const { EK, EK2, PAKETLI, paketliYukle } = await import('../js/foods.js');
const { ara } = await import('../js/yemekSec.js');
const { manifestKaydi } = await import('../tools/paketli-uret.mjs');
const { sadeAs } = await import('../tools/paketli-ortak.mjs');
const { yogunluk } = await import('../js/calc.js');
const kok = new URL('../', import.meta.url);
const ilkFoods = FOODS.length; // markalı ürünler gelmeden önce
await paketliYukle();

test('markalı ürünler tembel: ilk yüklemede değil (modulepreload ve statik içe aktarma yok), paketliYukle ile gelir; SW önbelleğinde', () => {
  assert.equal(ilkFoods, FOODS.length - PAKETLI.length, 'önce yalnız genel kayıtlar');
  const html = readFileSync(new URL('index.html', kok), 'utf8');
  assert.ok(!/paketli\.js/.test(html), 'index.html paketli.js önyüklemez');
  for (const f of ['js/foods.js', 'js/yemekSec.js', 'js/ayristir.js', 'js/app.js']) {
    assert.ok(!/^import [^\n]*paketli\.js/m.test(readFileSync(new URL(f, kok), 'utf8')), `${f} statik içe aktarmaz`);
  }
  assert.match(readFileSync(new URL('sw.js', kok), 'utf8'), /'\.\/js\/paketli\.js'/, 'çevrimdışı için SW listesinde');
});

test('katalog belirgin büyüdü: ekler ve markalı ürünlerle en az 1.000 kayıt; kimlikler tekil, kategoriler tanımlı', () => {
  assert.ok(EK.length >= 250, `ek kayıt ${EK.length}`);
  assert.ok(PAKETLI.length >= 300, `markalı ürün ${PAKETLI.length}`);
  assert.ok(FOODS.length >= 1000, `toplam ${FOODS.length}`);
  assert.equal(new Set(FOODS.map((f) => f.id)).size, FOODS.length, 'kimlikler tekil');
  for (const f of FOODS) assert.ok(KATEGORILER.includes(f.kat), `${f.id}: ${f.kat}`);
  for (const k of ['Kahve & Çay', 'Kek & Kurabiye', 'Paketli Atıştırmalık']) assert.ok(FOODS.filter((f) => f.kat === k).length >= 30, k);
});

test('ek ve markalı kayıtlar: alanlar tam, değerler gerçekçi, 4p + 4c + 9f enerjiyle ±%20 tutarlı', () => {
  for (const f of [...EK, ...PAKETLI]) {
    for (const a of ['k', 'p', 'c', 'f', 'l', 's']) assert.ok(typeof f[a] === 'number' && f[a] >= 0, `${f.id}.${a}`);
    assert.ok(f.k <= 900 && f.p <= 100 && f.c <= 100 && f.f <= 100, f.id);
    if (f.sk != null) assert.ok(f.sk >= 0 && f.sk <= f.c + 0.5, `${f.id} şeker ≤ karbonhidrat`);
    assert.ok(Array.isArray(f.por) && f.por.length && f.por.every(([ad, g]) => typeof ad === 'string' && g > 0), `${f.id} porsiyon`);
    const h = 4 * f.p + 4 * f.c + 9 * f.f;
    // Etiket (AB ve Türk Gıda Kodeksi): karbonhidrat lifi içermez, lif 2 kcal/g sayılır; markalı üründe lif de hesaba girer
    const hl = f.barkod !== undefined ? h + 2 * f.l : h;
    if (f.k > 40) assert.ok(Math.abs(h - f.k) / f.k <= 0.2 || Math.abs(hl - f.k) / f.k <= 0.2, `${f.id}: ${f.k} kcal, makrodan ${Math.round(h)}`);
  }
});

// Fotoğraflar ayrı işte üretilir (ürün görselleri, img/urun/<barkod>.webp); birleşimde tools/paketli-uret.mjs foto bayrağını
// dosyaya göre koyar. Bayrak ile dosya uyuşmalı: bayrak var dosya yok → kırık görsel; dosya var bayrak yok → boşa duran görsel.
test('markalı ürünler: marka ve barkod; foto bayrağı ile img/urun dosyası uyuşur (≤ 40 KB)', () => {
  for (const f of PAKETLI) {
    assert.ok(f.marka, `${f.id} marka`);
    assert.ok(f.barkod === null || /^\d{6,14}$/.test(f.barkod), `${f.id} barkod (market etiketinde null)`);
    assert.ok(f.ad.toLocaleLowerCase('tr').includes(f.marka.toLocaleLowerCase('tr').split(' ')[0]), `${f.id}: ad markayı taşır`);
    // Görsel yolu manifestin gorsel alanından: foto 1 kendi barkodu, metin başka dosya (off-benzer, barkodsuz kayıt)
    if (typeof f.foto === 'string') { assert.ok(existsSync(new URL(f.foto.includes('/') ? f.foto : `img/urun/${f.foto}.webp`, kok)), `${f.id}: ${f.foto} yok`); continue; }
    if (!f.barkod) { assert.ok(!f.foto, `${f.id}: barkodsuz kayıtta foto 1 olamaz`); continue; }
    const yol = new URL(`img/urun/${f.barkod}.webp`, kok);
    if (f.foto) assert.ok(existsSync(yol), `${f.id}: foto bayrağı var, dosya yok (node tools/paketli-uret.mjs)`);
    if (f.foto) assert.ok(statSync(yol).size <= 40 * 1024, `${f.id} fotoğrafı büyük (320 px zeminsiz, kalite öncelikli: ≤ 40 KB)`);
  }
});

test('lisans kaydı: Open Food Facts (ODbL, CC BY-SA) kaynak listesinde ve uygulamanın kaynaklar sayfasında', () => {
  const k = readFileSync(new URL('docs/gorsel/KAYNAKLAR.md', kok), 'utf8');
  assert.match(k, /Open Food Facts/);
  assert.match(k, /ODbL/);
  assert.match(k, /CC BY-SA 3\.0/);
  assert.match(readFileSync(new URL('js/paketli.js', kok), 'utf8'), /Open Database License/);
  assert.match(readFileSync(new URL('js/yemekGorsel.js', kok), 'utf8'), /Open Food Facts katkıcılarından/);
});

test('kahve ve çay kapsamı: espresso tabanlılar, süt seçenekleri, zincir boyları, bitki çayları', () => {
  const by = new Map(FOODS.map((f) => [f.id, f]));
  for (const id of ['espresso', 'americano', 'cappuccino', 'flat-white', 'cortado', 'mocha', 'karamel-macchiato', 'chai-latte', 'matcha-latte', 'frappe-karamel', 'cold-brew',
    'latte', 'latte-yarim-yagli', 'latte-yagsiz', 'latte-yulaf', 'latte-badem', 'latte-soya', 'latte-laktozsuz', 'turk-kahvesi-sade', 'turk-kahvesi-sutlu', 'menengic-kahvesi', 'hazir-kahve-3u1',
    'ihlamur', 'adacayi', 'papatya-cayi', 'nane-limon', 'kusburnu-cayi', 'rezene-cayi', 'yesil-cay', 'hibiskus-cayi', 'zencefil-cayi', 'melisa-cayi', 'rooibos']) {
    assert.equal(by.get(id)?.kat, 'Kahve & Çay', id);
  }
  assert.ok(by.get('latte-yulaf').por.some(([ad]) => /Grande/.test(ad)), 'zincir boyu');
  assert.equal(yogunluk(by.get('latte-yulaf')), 'sari', 'içecek eşiği (≤ 60 kcal sarı) Kahve & Çay için de geçerli');
});

test('arama: Türkçe karakterli ve karaktersiz yazım aynı sonucu verir', () => {
  for (const [a, b, id] of [['ıhlamur', 'ihlamur', 'ihlamur'], ['adaçayı', 'adacayi', 'adacayi'], ['menengiç', 'menengic', 'menengic-kahvesi'], ['şöbiyet', 'sobiyet', 'sobiyet'],
    ['Kuşburnu', 'KUSBURNU', 'kusburnu-cayi'], ['İzmir köfte', 'izmir kofte', 'izmir-kofte'], ['çılbır', 'cilbir', 'cilbir'], ['mermer kek', 'MERMER KEK', 'mermer-kek']]) {
    assert.equal(ara(a)[0]?.id, id, a);
    assert.equal(ara(b)[0]?.id, id, b);
  }
  assert.equal(ara('latte yulaf')[0].id, 'latte-yulaf');
  assert.equal(ara('yulaflı latte')[0].id, 'latte-yulaf');
});

test('arama: genel sorguda genel kayıt önde, marka adıyla markalı ürün önde', () => {
  assert.equal(ara('kola')[0].id, 'kola');
  assert.equal(ara('çay', 2).map((b) => b.id).join(), 'cay-sekersiz,cay-sekerli');
  for (const [sorgu, marka] of [['ülker', 'Ülker'], ['ulker', 'Ülker'], ['eti', 'Eti'], ['algida', 'Algida']]) {
    const l = ara(sorgu, 5);
    assert.ok(l.length === 5 && l.every((b) => b.marka === marka), `${sorgu}: ${l.map((b) => b.ad).join(' | ')}`);
  }
  const g = ara('eti gofret', 3);
  assert.ok(g.length && g.every((b) => b.marka === 'Eti' && /gofret/i.test(b.ad)), g.map((b) => b.ad).join(' | '));
});

// Kullanıcı kuralı (17 Aralık): indirilen her ürün uygulamadan erişilebilir olmalı, kalorisi ve lifiyle. Ürün görselleri işinin
// manifesti (tools/veri/urun-manifest.json) bu dalda yoksa (birleşimde gelir) test atlanır; varsa her barkod katalogda,
// adıyla ve markasıyla aranınca bulunur, kalori ve lif alanı doludur; lifi tahmin olan ürün "yaklaşık" bayrağı taşır.
// URUN_MANIFEST ortam değişkeni başka yerdeki manifesti gösterebilir (görsel işinin çalışma kopyası)
const MANIFEST = process.env.URUN_MANIFEST || new URL('tools/veri/urun-manifest.json', kok);
test('ürün manifesti: her barkod katalogda, adıyla ve markasıyla bulunur; kcal ve lif dolu', { skip: !existsSync(MANIFEST) && 'manifest bu dalda yok (birleşimde gelir)' }, () => {
  const m = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  const barkodla = new Map(PAKETLI.filter((f) => f.barkod).map((f) => [f.barkod, f]));
  const markalar = new Set([...PAKETLI.map((x) => sadeAs(x.marka || '')), ...m.urunler.map((u) => sadeAs(String(u.marka || '')))].filter((x) => x.length >= 3));
  const hata = [];
  for (const u of m.urunler) {
    if (u.gizle) continue; // değeri güvenilmez, bilerek katalog dışı (tests/besin-denetim.test.mjs listeyi denetler)
    // Barkodsuz market kaydı: bağlayıcının verdiği adla (aynı adlı başka market kaydında boy eki) ya da aynı adlı barkodlu ürün
    const ad = !u.barkod && manifestKaydi(u, { gorselVar: () => false, markalar }).kayit?.ad;
    const f = u.barkod ? barkodla.get(u.barkod) : PAKETLI.find((x) => x.ad === ad) || PAKETLI.find((x) => x.ad.startsWith(`${ad} `)) || PAKETLI.find((x) => sadeAs(x.ad) === sadeAs(ad))
      || PAKETLI.find((x) => { const t = new Set(sadeAs(x.ad).split('-')); return sadeAs(u.ad).split('-').filter((w) => w.length > 2).every((w) => t.has(w) || [...t].some((y) => y.length > 4 && (y.startsWith(w) || w.startsWith(y)))); })
      || PAKETLI.find((x) => sadeAs(x.ad).replace(/-/g, '').includes(sadeAs(u.ad).replace(/-/g, '')));
    if (!f) { hata.push(`${u.barkod || u.ad}: katalogda yok`); continue; }
    if (!Number.isFinite(f.k) || !Number.isFinite(f.l)) hata.push(`${f.id}: kcal ya da lif boş`);
    if (u.barkod && (u.lifKaynak === 'tahmin' || u.lif == null) && !f.lt) hata.push(`${f.id}: lif tahmini ama "yaklaşık" bayrağı yok`);
    if (!ara(f.ad, 200).includes(f)) hata.push(`${f.id}: adıyla aranınca yok`);
    const kisa = `${f.marka} ${f.ad.slice(f.marka.length).trim().split(' ')[0] || ''}`.trim();
    if (!ara(kisa, 400).includes(f)) hata.push(`${f.id}: "${kisa}" aranınca yok`);
  }
  assert.deepEqual(hata, []);
});

// İkinci dalga (17 Aralık): salatalar, yemekler, tatlılar, dilim pastalar, kafe zincirleri. Her kayıt adıyla, arama
// sözcüğüyle (Türkçe karaktersiz, İngilizce ad) ve zincirde marka adıyla bulunur; kcal, lif ve şeker dolu.
test('ikinci dalga: her yeni kayıt aramada çıkar; kcal, lif ve şeker dolu; zincir ürünü yaklaşık', () => {
  assert.ok(EK2.length >= 250, `yeni kayıt ${EK2.length}`);
  const hata = [];
  for (const f of EK2) {
    if (!(f.k > 0)) hata.push(`${f.id}: kcal yok`);
    if (typeof f.l !== 'number') hata.push(`${f.id}: lif yok`);
    if (typeof f.sk !== 'number') hata.push(`${f.id}: şeker yok`);
    if (!ara(f.ad, 200).includes(f)) hata.push(`${f.id}: adıyla aranınca yok`);
    if (!f.arama) hata.push(`${f.id}: arama sözü yok`);
    else if (!ara(f.arama.split(' ').slice(0, 2).join(' '), 400).includes(f)) hata.push(`${f.id}: "${f.arama}" aranınca yok`);
    if (f.marka) {
      if (!f.yk) hata.push(`${f.id}: zincir ürünü yaklaşık işaretli değil`);
      if (!ara(`${f.marka} ${f.ad.slice(f.marka.length).trim().split(' ')[0]}`, 400).includes(f)) hata.push(`${f.id}: marka ile aranınca yok`);
    }
  }
  assert.deepEqual(hata, []);
  // Türkçe karakter, yazım çeşidi ve İngilizce ad
  for (const [sorgu, id] of [['çizkek lotus', 'cheesecake-lotus'], ['cheesecake limonlu', 'cheesecake-limonlu'], ['red velvet', 'red-velvet'],
    ['sezar salata sossuz', 'sezar-salata-sossuz'], ['caesar tavuksuz', 'sezar-salata-tavuksuz'], ['poke bowl somon', 'somonlu-poke-bowl'],
    ['rus salatasi', 'rus-salatasi'], ['starbucks cheesecake', 'starbucks-cheesecake'], ['kahve dunyasi san sebastian', 'kahve-dunyasi-san-sebastian'],
    ['fıstıklı baklava', 'fistikli-baklava'], ['hellim salata', 'hellimli-salata'], ['frambuazlı pasta', 'frambuazli-pasta']]) {
    assert.ok(ara(sorgu, 5).some((b) => b.id === id), `${sorgu} → ${id}: ${ara(sorgu, 5).map((b) => b.id)}`);
  }
});
