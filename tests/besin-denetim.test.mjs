// Besin değeri denetimi (22 Aralık; kullanıcı: "hatalı bilgi, bilgi vermemekten kötü"). Yeni ya da değişen kayıt bu sınırlardan
// geçmeden kataloğa giremez. Yöntem ve kaynaklar: docs/besin/BESIN_DENETIMI.md. Bir ürün gerçekten sınır dışındaysa
// etiketi kontrol edilip aşağıdaki istisna listesine nedeniyle yazılır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const KOK = new URL('../', import.meta.url);
const oku = (y) => readFileSync(new URL(y, KOK), 'utf8');
const MANIFEST = JSON.parse(oku('tools/veri/urun-manifest.json')).urunler;
const DENETIM = JSON.parse(oku('tools/veri/besin-denetim.json')).urunler;
const TEMEL = JSON.parse(oku('tools/veri/temel-denetim.json')).besinler;
const { FOODS, PAKETLI, paketliYukle } = await import('../js/foods.js');
const GENEL = [...FOODS];
await paketliYukle();
const { DETAY } = await import('../js/urunDetay.js');
const IC = await import('../js/urunIcerik.js');
const { YEMEK_TARIFLERI, yemekTarifHesabi } = await import('../js/yemekTarifleri.js');
const anahtar = (u) => u.barkod || u.marketKodu;
const ad = (u) => `${anahtar(u)} ${u.marka} ${u.ad}`;
const isaretli = (u) => u.dogrulama === 'tahmini' || u.dogrulama === 'supheli';
const GORUNEN = MANIFEST.filter((u) => !u.gizle);

test('denetim: her ürünün doğrulama sınıfı var ve manifest denetim dosyasıyla aynı (besin-duzelt.py yeniden koşulmuş)', () => {
  const kotu = [];
  for (const u of MANIFEST) {
    const e = DENETIM[anahtar(u)];
    if (!e) { kotu.push(`${ad(u)}: denetlenmemiş`); continue; }
    if (u.dogrulama !== e.dogrulama) kotu.push(`${ad(u)}: sınıf ${u.dogrulama} ≠ ${e.dogrulama}`);
    if (!['iki-kaynak', 'etiket', 'gonullu', 'tahmini', 'supheli'].includes(u.dogrulama)) kotu.push(`${ad(u)}: bilinmeyen sınıf`);
    for (const [a, v] of Object.entries(e.alan || {})) if (u[a] !== v) kotu.push(`${ad(u)}: ${a} ${u[a]} ≠ ${v}`);
    for (const [a, v] of Object.entries(e.beyan || {})) if (u[a] !== v) kotu.push(`${ad(u)}: beyan ${a}`);
    for (const a of e.alerjenEkle || []) if (!(u.alerjenler || []).includes(a)) kotu.push(`${ad(u)}: alerjen ${a} eksik`);
    if (isaretli(u) && !u.dogrulamaNeden) kotu.push(`${ad(u)}: nedeni yok`);
  }
  assert.deepEqual(kotu, [], 'python3 tools/besin-duzelt.py && node tools/paketli-uret.mjs');
});

// Etiketi iki kaynakta da böyle: karbonhidrata lif de yazılmış, toplam 100 g'ı biraz aşıyor
const LIFLI_TOPLAM = new Set(['Adalılar Tanem Badem İçi', 'Reyondan Siyah Ayçekirdeği Kavrulmuş Tuzlu', 'Avşarlar Kelebek Ceviz İçi', 'Fropie Yer Fıstığı Ezmesi',
  'Migros Ekstra Makademya Fındığı', 'City Farm Nohut']);
test('paketli: 100 g içinde olanaksız toplam yok; şeker karbonhidratı, doymuş yağ yağı aşmaz; enerji makrolarla tutar', () => {
  const kotu = [];
  for (const u of GORUNEN) {
    if (isaretli(u)) continue; // ekranda "tahmini" yazar
    const { kcal: k, protein: p, karbonhidrat: c, yag: f, lif: l } = u;
    if (![k, p, c, f].every((x) => Number.isFinite(x) && x >= 0)) { kotu.push(`${ad(u)}: eksik ya da eksi değer`); continue; }
    if (p + c + f > 102) kotu.push(`${ad(u)}: makro toplamı ${p + c + f}`);
    if (p + c + f + (l || 0) > 104 && !LIFLI_TOPLAM.has(`${u.marka} ${u.ad}`)) kotu.push(`${ad(u)}: lifle toplam ${p + c + f + l}`);
    if (u.seker != null && u.seker > c + 0.6) kotu.push(`${ad(u)}: şeker ${u.seker} > karbonhidrat ${c}`);
    if (u.doymusYag != null && u.doymusYag > f + 0.6) kotu.push(`${ad(u)}: doymuş ${u.doymusYag} > yağ ${f}`);
    const e = 4 * p + 4 * c + 9 * f; // tatlandırıcı ve lif enerjiyi düşürür, artırmaz
    if (k > 905 || k > (e + 2 * (l || 0)) * 1.25 + 15) kotu.push(`${ad(u)}: ${k} kcal, makrolardan ${Math.round(e)} (kJ yazılmış olabilir)`);
    if (e - k > Math.max(15, e * 0.25) && !(u.tatlandirici || /şekersiz|şeker ilavesiz|light|protein|keto|fit|sakız/i.test(`${u.ad} ${u.marka}`))) kotu.push(`${ad(u)}: ${k} kcal, makrolardan ${Math.round(e)} (porsiyon değeri olabilir)`);
  }
  assert.deepEqual(kotu, []);
});

// Kuru üründe besin öğelerinin toplamı düşükse değer porsiyon ya da suyla hazırlanmış hâl içindir (en sık hata buydu)
const KURU = { cips: 76, kraker: 76, biskuvi: 76, gofret: 76, cikolata: 74, kuruyemis: 64, tahil: 76, sekerleme: 70, bar: 60 };
const SULU_AMA_BU_RAFTA = [/kido süt|triple zero|salsa dip|acılı mayonez/i]; // rafı yanlış, değeri doğru
test('paketli: kuru üründe porsiyon ya da hazırlanmış değer 100 g diye girilmez', () => {
  const kotu = [];
  for (const u of GORUNEN) {
    const alt = KURU[u.kategori];
    if (!alt || isaretli(u) || SULU_AMA_BU_RAFTA.some((r) => r.test(`${u.marka} ${u.ad}`))) continue;
    const t = u.protein + u.karbonhidrat + u.yag + (u.lif || 0);
    if (t < alt) kotu.push(`${ad(u)} [${u.kategori}]: toplam ${Math.round(t)} g < ${alt}, ${u.kcal} kcal`);
  }
  assert.deepEqual(kotu, []);
});

// Etiketinde tuz gerçekten 0 yazan sade ürünler (tahıl patlakları)
const TUZSUZ = /patlağı/i;
test('paketli: tuzlu gıdada tuz 0 görünmez; sodyum tuzun 400 katı; tuz bilinmiyorsa tahmin ve "yaklaşık" bayrağı', () => {
  const kotu = [];
  const uyg = new Map(PAKETLI.filter((x) => x.barkod).map((x) => [x.barkod, x]));
  for (const u of GORUNEN) {
    if (u.tuz != null && Math.abs((u.sodyumMg ?? 0) - u.tuz * 400) > Math.max(6, u.tuz * 20)) kotu.push(`${ad(u)}: sodyum ${u.sodyumMg}, tuz ${u.tuz}`);
    if (['sarkuteri', 'peynir', 'cips', 'kraker', 'konserve'].includes(u.kategori) && !isaretli(u) && u.kcal > 0 && !TUZSUZ.test(u.ad) && !(u.tuz > 0) && u.tuzTahmin == null) kotu.push(`${ad(u)}: tuz yok, tahmin de yok`);
    if (u.tuz > 12 && !['temel-gida', 'cips'].includes(u.kategori) && !isaretli(u)) kotu.push(`${ad(u)}: 100 g'da ${u.tuz} g tuz`);
    const b = uyg.get(u.barkod);
    if (b && u.tuz == null && u.tuzTahmin != null && !b.st) kotu.push(`${ad(u)}: "yaklaşık" bayrağı yok`);
  }
  assert.deepEqual(kotu, []);
});

test('alerjen ve beyan: vegan ürün süt, yumurta, balık içermez; glutensiz ürün gluten ya da buğday içermez', () => {
  const kotu = [];
  for (const u of MANIFEST) {
    const al = (u.alerjenler || []).join(' ').toLocaleLowerCase('tr'), ic = (u.icindekiler || '').toLocaleLowerCase('tr');
    if (u.vegan === true && /süt|yumurta|balık|kabuklu deniz|yumuşakça/.test(al)) kotu.push(`${ad(u)}: vegan ama ${al}`);
    if (u.vejetaryen === true && /balık|kabuklu deniz|yumuşakça/.test(al)) kotu.push(`${ad(u)}: vejetaryen ama ${al}`);
    if (u.glutensiz === true && (/gluten|buğday/.test(al) || /(?<!glutensiz )(buğday unu|irmik|arpa malt)/.test(ic))) kotu.push(`${ad(u)}: glutensiz ama ${al}`);
  }
  assert.deepEqual(kotu, []);
});

test('gizlenen ürünler: yalnız değeri güvenilmez olanlar ve yiyecek olmayan 4 kayıt, katalogda yok', () => {
  const g = MANIFEST.filter((u) => u.gizle);
  assert.deepEqual(g.map(anahtar).sort(), ['18921102', '3276550589938', 'migros:07031518', 'migros:07110694', 'migros:07110695', 'migros:07110706', 'migros:08080111', 'migros:08080138', 'migros:08080147', 'migros:08080158', 'migros:08080163', 'migros:08080229', 'migros:08080284', 'migros:08080285']);
  const barkod = new Set(PAKETLI.map((x) => x.barkod).filter(Boolean));
  for (const u of g) if (u.barkod) assert.ok(!barkod.has(u.barkod), ad(u));
});

test('tahmini ve şüpheli değer ekranda söylenir; kesin değer gibi görünmez', () => {
  const uyg = new Map(PAKETLI.filter((x) => x.barkod).map((x) => [x.barkod, x]));
  let n = 0;
  for (const u of GORUNEN) {
    const b = u.barkod && uyg.get(u.barkod);
    if (!b) continue;
    assert.equal(!!b.th, isaretli(u), ad(u));
    const d = DETAY[b.id];
    if (!isaretli(u)) { assert.ok(!IC.tahminiMi(d), ad(u)); continue; }
    n++;
    assert.ok(IC.tahminiMi(d) && d.dn, `${ad(u)}: içerik verisinde neden yok`);
  }
  assert.ok(n > 40, `işaretli ürün ${n}`);
  const [id, d] = Object.entries(DETAY).find(([i, x]) => x.dg === 's' && PAKETLI.some((p) => p.id === i));
  const h = IC.icerikHtml(PAKETLI.find((x) => x.id === id), d);
  assert.match(h, /Bu değerler tahmini:/);
  assert.doesNotMatch(h, /Değerleri dengeli/);
  assert.match(IC.icerikHtml(PAKETLI[0], { dg: 'g' }), /etiketle karşılaştırılmadı/);
});

// Etil alkol 7 kcal/g; makrolardan görünmez
const ALKOLLU = new Set(['bira', 'raki', 'sarap-kirmizi', 'sarap-beyaz']);
test('temel besinler: toplam 100 g\'ı aşmaz, lif ve şeker karbonhidratın içinde, enerji makrolarla tutar', () => {
  const kotu = [];
  for (const b of GENEL) {
    if (b.p + b.c + b.f > 100.6) kotu.push(`${b.id}: toplam ${b.p + b.c + b.f}`);
    if (b.l > b.c + 0.05) kotu.push(`${b.id}: lif ${b.l} > karbonhidrat ${b.c}`);
    if ((b.sk ?? 0) > b.c + 0.05) kotu.push(`${b.id}: şeker ${b.sk} > karbonhidrat ${b.c}`);
    if (ALKOLLU.has(b.id)) continue;
    const ust = 4 * b.p + 4 * b.c + 9 * b.f, alt = 4 * b.p + 4 * Math.max(0, b.c - b.l) + 9 * b.f + 2 * b.l;
    if (b.k > ust * 1.08 + 8 || b.k < alt * 0.88 - 8) kotu.push(`${b.id}: ${b.k} kcal, makrolardan ${Math.round(alt)}–${Math.round(ust)}`);
  }
  assert.deepEqual(kotu, []);
});

test('temel besinler: denetlenen değer foods.js ile aynı; kaynak satırı üretilmiş dosyadan', async () => {
  const by = new Map(GENEL.map((b) => [b.id, b]));
  const { kaynakMetni, hesaplananlar } = await import('../tools/besin-kaynak-uret.mjs');
  const hesapli = new Set(await hesaplananlar());
  for (const [id, x] of Object.entries(TEMEL)) {
    assert.ok(by.has(id), `${id} foods.js içinde yok`);
    assert.ok(['te', 'tk', 'yb'].includes(x.sinif) && x.kaynak, id);
    if (!hesapli.has(id)) for (const [a, v] of Object.entries(x.alan || {})) assert.equal(by.get(id)[a], v, `${id}.${a}`);
  }
  assert.equal(oku('js/besinKaynak.js'), kaynakMetni([...hesapli]), 'node tools/besin-kaynak-uret.mjs');
  const { kaynakNotu, kaynakSinifi } = await import('../js/besinKaynak.js');
  assert.match(kaynakNotu('kasar-peyniri'), /Türkiye'de satılan 37 ürünün etiketinden/);
  assert.match(kaynakNotu('brokoli'), /^Yabancı kaynak, tahmini/);
  assert.match(kaynakNotu('karniyarik'), /malzemelerinden hesaplandı, tahmini/);
  assert.match(kaynakNotu('asure-olmayan-kayit'), /^Tahmini değer/);
  assert.equal(kaynakSinifi('beyaz-ekmek'), 'tk');
});

test('yemekler malzemeden: kayıt, uygulamadaki tarifin değerinden sapmaz (kcal %8, makro ve lif %20 ya da 1 g)', () => {
  const by = new Map(GENEL.map((b) => [b.id, b])), kotu = [];
  for (const id of Object.keys(YEMEK_TARIFLERI)) {
    const b = by.get(id), y = yemekTarifHesabi(id).yuzGram;
    if (Math.abs(b.k - y.k) > Math.max(5, y.k * 0.08)) kotu.push(`${id}: ${b.k} kcal, tarif ${y.k}`);
    for (const a of ['p', 'c', 'f', 'l']) if (Math.abs(b[a] - y[a]) > Math.max(1, y[a] * 0.2)) kotu.push(`${id}.${a}: ${b[a]}, tarif ${y[a]}`);
  }
  // "adana-kebap 180 + lavas 60 + … g (toplam 410 g)" notuyla yazılan bileşik yemekler
  for (const [, mal, top, id] of oku('js/foods.js').matchAll(/\/\/ (.+) g \(toplam (\d+) g\)\n\s*\{ id: ['"]([^'"]+)/g)) {
    const t = mal.split(' + ').map((x) => /^(\S+) ([\d.]+)$/.exec(x)).reduce((a, [, f, g]) => { for (const k of 'kpcfl') a[k] += (by.get(f)[k] * g) / top; return a; }, { k: 0, p: 0, c: 0, f: 0, l: 0 });
    for (const a of 'kpcfl') if (Math.abs(by.get(id)[a] - t[a]) > (a === 'k' ? 3 : 0.3)) kotu.push(`${id}.${a}: ${by.get(id)[a]}, bileşenlerden ${t[a].toFixed(1)}`);
  }
  assert.deepEqual(kotu, []);
});
