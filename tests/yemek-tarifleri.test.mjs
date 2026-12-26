// G penceresi: yemek kayıtlarının tarifleri ve fotoğrafları (KOC_PAKETI §5.2, §5.3, §5.5).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const { FOODS, TEKRAR } = await import('../js/foods.js');
const { YEMEK_TARIFLERI, YEMEK_GORSELLERI, yemekTarifHesabi, yemekGorseli } = await import('../js/yemekTarifleri.js');
const besin = new Map([...FOODS, ...TEKRAR].map((f) => [f.id, f]));
const KAYNAKLAR = readFileSync(join(KOK, 'docs', 'gorsel', 'KAYNAKLAR.md'), 'utf8');

test('kapsam: LISTE.md içindeki her tarifli kaydın tarifi var (G2 pilotu + G4)', () => {
  const liste = readFileSync(join(KOK, 'docs', 'gorsel', 'LISTE.md'), 'utf8');
  const tarifli = [...liste.matchAll(/^\| `([a-z0-9-]+)` \| [^|]+ \| tarifli/gm)].map((m) => m[1]);
  assert.ok(tarifli.length >= 140, 'tarifli kayıt: ' + tarifli.length);
  assert.deepEqual(tarifli.filter((id) => !YEMEK_TARIFLERI[id]), []);
});

test('ikame malzeme: gösterilen ad var, hesap gerçek bir kayıtla', () => {
  for (const [id, t] of Object.entries(YEMEK_TARIFLERI)) for (const x of t.malzemeler) if (x.ad) {
    assert.ok(besin.has(x.fid) && x.ad.length > 2, `${id}: ${x.fid}`);
    assert.notEqual(x.ad, besin.get(x.fid).ad, `${id}: ikame adı kaydın adıyla aynı`);
  }
});

test('hassasiyet: tarifin 100 g değeri kaydın 100 g kcal değerinin ±%10 içinde', () => {
  for (const id of Object.keys(YEMEK_TARIFLERI)) {
    const kayit = besin.get(id);
    assert.ok(kayit, id + ' foods.js\'te yok');
    const h = yemekTarifHesabi(id);
    const fark = h.yuzGram.k / kayit.k - 1;
    assert.ok(Math.abs(fark) <= 0.10, `${id}: tarif ${h.yuzGram.k} kcal/100 g, kayıt ${kayit.k} (fark %${(fark * 100).toFixed(1)})`);
    assert.equal(h.yaklasik, false, id + ': pişmiş ağırlık yazılmalı');
  }
});

test('tarif sayısal kararları (7 Aralık): kadayıf kendi kaydıyla, kazandibi tepsi şekeri hesapta, düdüklüde litrelerce buharlaşma yok', () => {
  for (const id of ['kunefe', 'kadayif']) {
    const fidler = YEMEK_TARIFLERI[id].malzemeler.map((x) => x.fid);
    assert.ok(fidler.includes('tel-kadayif') && !fidler.includes('bugday-unu'), id + ': tel kadayıf undan hesaplanmamalı');
  }
  const kd = YEMEK_TARIFLERI.kazandibi;
  assert.ok(kd.adimlar.some((a) => /şeker/.test(a.m) && /tepsi/.test(a.m) && a.mal?.includes('seker')), 'kazandibi: tepsi şekeri adımda malzeme olarak');
  // Düdüklüde haşlanan çorbalar: pişmiş ağırlık, malzeme + adımdaki su − en çok %25 (kapalı kapta buharlaşma az)
  for (const id of ['iskembe-corbasi', 'kelle-paca']) {
    const t = YEMEK_TARIFLERI[id];
    const litre = Number(/([\d,]+) litre/.exec(t.adimlar[0].m)[1].replace(',', '.'));
    const ham = t.malzemeler.reduce((a, x) => a + x.g, 0) + litre * 1000;
    assert.ok(t.pismisG >= ham * 0.75, `${id}: ${t.pismisG} g < ${ham} g'ın %75'i`);
  }
});

test('malzemeler foods.js\'te var, gram ve ev ölçüsü dolu; pişmiş ağırlığın gerekçesi yazılı', () => {
  for (const [id, t] of Object.entries(YEMEK_TARIFLERI)) {
    assert.ok(t.gerekce?.length > 10, id + ': pismisG gerekçesi');
    assert.ok(t.porsiyon >= 1 && t.sure > 0, id + ': porsiyon ve süre');
    for (const x of t.malzemeler) {
      assert.ok(besin.has(x.fid), `${id}: malzeme yok ${x.fid}`);
      assert.ok(x.g > 0 && x.o.length > 0, `${id}: ${x.fid} gram ya da ev ölçüsü eksik`);
    }
  }
});

test('hazırlanış: en çok 6 adım, emir kipinde kısa; adımdaki malzeme tarifte var; zamanlayıcı dakikası makul', () => {
  for (const [id, t] of Object.entries(YEMEK_TARIFLERI)) {
    assert.ok(t.adimlar.length >= 3 && t.adimlar.length <= 6, `${id}: ${t.adimlar.length} adım`);
    const mal = new Set(t.malzemeler.map((x) => x.fid));
    for (const a of t.adimlar) {
      assert.ok(a.m.length <= 160, `${id}: adım çok uzun: ${a.m}`);
      for (const f of a.mal || []) assert.ok(mal.has(f), `${id}: adımda tarifte olmayan malzeme ${f}`);
      if (a.dk != null) assert.ok(a.dk >= 1 && a.dk <= 60, `${id}: zamanlayıcı ${a.dk} dk`);
    }
    // Her malzeme en az bir adımda geçsin (adım adım modunda fotoğrafı gösterilir)
    const gecen = new Set(t.adimlar.flatMap((a) => a.mal || []));
    for (const f of mal) assert.ok(gecen.has(f), `${id}: ${f} hiçbir adımda yok`);
  }
});

test('fotoğraf: her tarifli pilot yemeğin kapağı ve küçüğü var, boyut sınırları (§5.3), Türkçe alt metni', () => {
  for (const id of Object.keys(YEMEK_TARIFLERI)) {
    const g = yemekGorseli(id);
    assert.ok(g, id + ': görsel kaydı yok');
    assert.ok(g.alt.length > 10, id + ': alt metni');
    if (g.eksik) { assert.match(readFileSync(join(KOK, 'docs', 'gorsel', 'EKSIK.md'), 'utf8'), new RegExp('`' + id + '`'), id + ': EKSIK.md'); continue; }
    const kapak = join(KOK, g.kapak), kucuk = join(KOK, g.kucuk);
    assert.ok(existsSync(kapak) && existsSync(kucuk), id + ': dosya yok');
    assert.ok(statSync(kapak).size <= 120 * 1024, `${id}: kapak ${statSync(kapak).size} B > 120 KB`);
    assert.ok(statSync(kucuk).size <= 25 * 1024, `${id}: küçük ${statSync(kucuk).size} B > 25 KB`);
  }
});

test('lisans kaydı %100: her fotoğraf KAYNAKLAR.md\'de kaynak sayfa, fotoğrafçı ve lisansla', () => {
  for (const id of Object.keys(YEMEK_GORSELLERI).filter((i) => !YEMEK_GORSELLERI[i].yapay && !YEMEK_GORSELLERI[i].eksik && !YEMEK_GORSELLERI[i].dosya && !YEMEK_GORSELLERI[i].tarif)) {
    const satir = KAYNAKLAR.split('\n').find((s) => s.includes(`img/yemek/${id}.webp`));
    assert.ok(satir, id + ': KAYNAKLAR.md satırı yok');
    assert.match(satir, /https:\/\/www\.pexels\.com\/photo\/[a-z0-9-]+-\d+\/|https:\/\/unsplash\.com\/photos\/|https:\/\/commons\.wikimedia\.org\//, id + ': izinli kaynak sayfa');
    assert.match(satir, /Pexels License|Unsplash License|CC0|Kamu malı|CC BY(-SA)? [1-4]\.[05]/, id + ': lisans adı');
    // Commons fotoğrafı (kullanıcı kararı 6 Aralık): uygulamadaki lisans adı KAYNAKLAR satırıyla aynı, atıf kapakta görünür
    if (satir.includes('commons.wikimedia.org')) {
      assert.ok(YEMEK_GORSELLERI[id].lisans && satir.includes(`| ${YEMEK_GORSELLERI[id].lisans} |`), id + ': Commons lisansı görsel kaydında');
      assert.ok(YEMEK_GORSELLERI[id].foto && satir.includes(`| ${YEMEK_GORSELLERI[id].foto} |`), id + ': Commons fotoğrafçısı görsel kaydında');
    }
  }
  assert.match(KAYNAKLAR, /indirme tarihi 6 Aralık 2026/);
});

test('paylaşım: dosya alanı resimli bir kayda bağlanır; fotoğrafsa temsilî yazar, sahibinin ürettiği resimse yazı yok', () => {
  for (const [id, g] of Object.entries(YEMEK_GORSELLERI).filter(([i, x]) => x.dosya && !yemekGorseli(i).render)) { // bardak içecekler kendi görselimizde (tests/lisans.test.mjs)
    const h = YEMEK_GORSELLERI[g.dosya];
    assert.ok(h && !h.eksik && !h.dosya, id + ': paylaşılan dosya fotoğraflı ve kendisi paylaşım değil');
    const y = yemekGorseli(id);
    assert.ok(!!y.temsili === !h.yapay && y.kapak === `img/yemek/${g.dosya}.webp` && y.foto === h.foto, id + ': temsilî ve aynı künye');
  }
});

test('ayar dosyası ile görsel kaydı aynı yemekleri kapsar', () => {
  const ayar = JSON.parse(readFileSync(join(KOK, 'tools', 'gorsel-ayar.json'), 'utf8'));
  const urun = JSON.parse(readFileSync(join(KOK, 'tools', 'urun-ayar.json'), 'utf8')).urunler.map((u) => u.id);
  assert.deepEqual([...ayar.yemekler.map((y) => y.id), ...urun].sort(), Object.keys(YEMEK_GORSELLERI).filter((i) => !YEMEK_GORSELLERI[i].yapay && !YEMEK_GORSELLERI[i].eksik && !YEMEK_GORSELLERI[i].dosya && !YEMEK_GORSELLERI[i].tarif && !YEMEK_GORSELLERI[i].kume).sort());
  for (const id of urun) assert.ok(YEMEK_GORSELLERI[id].urun, id + ': ürün seti kaydı urun: true');
  for (const y of ayar.yemekler) assert.match(y.url, /^https:\/\/images\.pexels\.com\/photos\/\d+\/|^https:\/\/images\.unsplash\.com\/photo-[0-9a-f-]+$|^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
});

test('her tarifli kaydın görsel kaydı var (ayrıntı sayfası AYRINTILI kümesinden açılır)', async () => {
  const { AYRINTILI } = await import('../js/yemekGorsel.js');
  for (const id of Object.keys(YEMEK_TARIFLERI)) assert.ok(AYRINTILI.has(id), id);
  for (const id of AYRINTILI) assert.ok(besin.has(id), id + ' foods.js\'te yok');
});

test('ölçü metni porsiyonla ölçeklenir (G2b-c: bardak ¼ altı → yemek kaşığı, yemek kaşığı ½ altı → tatlı/çay kaşığı, ½ adım)', async () => {
  const { olcuOlcekle } = await import('../js/besinAyrinti.js');
  assert.equal(olcuOlcekle('3 orta kabak', 1), '3 orta kabak', 'tarifin kendi ölçüsü aynen');
  assert.equal(olcuOlcekle('1 su bardağı + 4 yemek kaşığı ince bulgur', 1 / 6), '3,5 yemek kaşığı ince bulgur', 'kısır, 1 porsiyon: 33 g');
  assert.equal(olcuOlcekle('1 su bardağı + 4 yemek kaşığı', 1 / 8), '2,5 yemek kaşığı', 'mercimek, 1 porsiyon: 31 g');
  assert.equal(olcuOlcekle('5 yemek kaşığı', 1 / 6), '1,5 tatlı kaşığı');
  assert.equal(olcuOlcekle('1 yemek kaşığı', 1 / 8), '½ çay kaşığı');
  assert.equal(olcuOlcekle('1 yemek kaşığı', 1 / 50), '', 'ölçülemeyecek kadar az: yalnız gram');
  assert.equal(olcuOlcekle('2 yemek kaşığı', 1 / 6), '1¼ çay kaşığı', 'çay kaşığı kesirle (1,25 değil)');
  assert.equal(olcuOlcekle('3 orta kabak', 0.5), '1½ orta kabak');
  assert.equal(olcuOlcekle('2 litre', 1 / 8), '250 ml');
  assert.equal(olcuOlcekle('1 limonun suyu', 1 / 8), '', '±%15 tutmayan adet ölçüsü yazılmaz, gram görünür');
  // Denetim (6 Aralık gece): kesir, çay bardağı, sayılı açıklama ve sondaki ölçü
  assert.equal(olcuOlcekle('3/4 su bardağı', 1 / 6), '2 yemek kaşığı', '"3/4" okunur, "3/" artığı kalmaz');
  assert.equal(olcuOlcekle('1 çay bardağı + 3 yemek kaşığı', 1 / 6), '2 yemek kaşığı', 'çay bardağı = 8 yemek kaşığı');
  assert.equal(olcuOlcekle('kızartma yağından çekilen, ~3,5 yemek kaşığı', 1 / 4), '1 yemek kaşığı, kızartma yağından çekilen', '"~" ve virgül artığı yok');
  assert.equal(olcuOlcekle('~600 g (1 kuzu kellesi ve 4 paça)', 1 / 5), '~120 g', 'sayılı açıklama ölçekte düşer');
  assert.equal(olcuOlcekle('1,5 su bardağı (1 su bardağı + 2 yemek kaşığı hamur, kalanı krema)', 1 / 12), '2 yemek kaşığı', 'açıklamadaki ölçü toplama girmez');
  assert.equal(olcuOlcekle('3/4 su bardağı (kek) + 7 yemek kaşığı (karamel)', 1 / 8), '2,5 yemek kaşığı', 'parça etiketleri toplamda düşer');
  assert.equal(olcuOlcekle('120 g pudra şekeri (hamur) + 2 su bardağı (şerbet)', 1 / 8), '', 'gram ve kaşık karışık: yalnız gram');
  assert.equal(olcuOlcekle('2 yemek kaşığı (eritilmiş)', 1 / 2), '1 yemek kaşığı (eritilmiş)', 'sayısız açıklama kalır');
});

test('G2b-c: ölçeklenen ev ölçüsü gram karşılığına ±%15 (1, 2 ve tam tarif porsiyonu, bütün tarifler)', async () => {
  const { olcuOlcekleAyrinti } = await import('../js/besinAyrinti.js');
  const kotu = [];
  for (const [id, t] of Object.entries(YEMEK_TARIFLERI)) for (const n of [1, 2, t.porsiyon]) for (const x of t.malzemeler) {
    const { metin, sapma } = olcuOlcekleAyrinti(x.o, n / t.porsiyon);
    if (Math.abs(sapma) > 0.15) kotu.push(`${id} ${n} porsiyon ${x.fid}: "${metin}" %${(sapma * 100).toFixed(0)}`);
  }
  assert.deepEqual(kotu, []);
});

test('hafif tarif kapakları: anahtar gerçek bir tarif, fotoğraf dosyası var', async () => {
  const { tarifler } = await import('../js/tarifler.js');
  const { TARIF_GORSELLERI, TARIF_VITRIN, TARIF_TABAK, tarifGorseli, GORSEL_BEKLEYEN_TARIF } = await import('../js/yemekGorsel.js');
  const ids = new Set(tarifler().map((t) => t.id));
  for (const id of [...Object.keys(TARIF_GORSELLERI), ...Object.keys(TARIF_VITRIN), ...Object.keys(TARIF_TABAK)]) {
    assert.ok(ids.has(id), 'tarif yok: ' + id);
    const g = tarifGorseli(id);
    assert.ok(g && existsSync(join(KOK, g.kapak)) && existsSync(join(KOK, g.kucuk)), 'kapak yok: ' + id);
  }
  // Her hafif tarifin kapağı olmalı: eşlemesi unutulan tarif listede boş tabak çizimiyle çıkıyordu (7 Aralık, 51 tarif)
  // 1.20.1: adla uyan görseli olmayan tarif bilerek görselsiz (uyumsuz görsel yerine tabak çizimi)
  const bos = [...ids].filter((id) => !TARIF_GORSELLERI[id] && !TARIF_VITRIN[id] && !TARIF_TABAK[id] && !GORSEL_BEKLEYEN_TARIF.has(id));
  assert.deepEqual(bos, [], 'fotoğrafı eşlenmemiş tarif: ' + bos.join(', '));
});

test('malzeme seti (G5): dosya var, ≤ 8 KB, KAYNAKLAR.md satırı', async () => {
  const { MALZEME_FOTOLARI } = await import('../js/yemekGorsel.js');
  assert.ok(MALZEME_FOTOLARI.size >= 10);
  for (const id of MALZEME_FOTOLARI) {
    assert.ok(besin.has(id), 'foods.js: ' + id);
    const yol = join(KOK, 'img', 'malzeme', id + '.webp');
    assert.ok(existsSync(yol) && statSync(yol).size <= 8 * 1024, id);
    assert.ok(KAYNAKLAR.includes(`img/malzeme/${id}.webp`), 'KAYNAKLAR: ' + id);
  }
});
