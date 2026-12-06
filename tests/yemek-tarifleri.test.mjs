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
const { FOODS } = await import('../js/foods.js');
const { YEMEK_TARIFLERI, YEMEK_GORSELLERI, yemekTarifHesabi, yemekGorseli } = await import('../js/yemekTarifleri.js');
const besin = new Map(FOODS.map((f) => [f.id, f]));
const KAYNAKLAR = readFileSync(join(KOK, 'docs', 'gorsel', 'KAYNAKLAR.md'), 'utf8');

test('pilot: 10 yemek, kategori dağılımı §5.5 (Ev 5, Çorba 2, Tatlı 2, Fast Food 1)', () => {
  const say = {};
  for (const id of Object.keys(YEMEK_TARIFLERI)) say[besin.get(id).kat] = (say[besin.get(id).kat] || 0) + 1;
  assert.deepEqual(say, { 'Ev Yemekleri': 5, 'Çorbalar': 2, 'Tatlılar': 2, 'Fast Food & Dışarıda': 1 });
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
    const kapak = join(KOK, g.kapak), kucuk = join(KOK, g.kucuk);
    assert.ok(existsSync(kapak) && existsSync(kucuk), id + ': dosya yok');
    assert.ok(statSync(kapak).size <= 120 * 1024, `${id}: kapak ${statSync(kapak).size} B > 120 KB`);
    assert.ok(statSync(kucuk).size <= 25 * 1024, `${id}: küçük ${statSync(kucuk).size} B > 25 KB`);
  }
});

test('lisans kaydı %100: her fotoğraf KAYNAKLAR.md\'de kaynak sayfa, fotoğrafçı ve lisansla', () => {
  for (const id of Object.keys(YEMEK_GORSELLERI)) {
    const satir = KAYNAKLAR.split('\n').find((s) => s.includes(`img/yemek/${id}.webp`));
    assert.ok(satir, id + ': KAYNAKLAR.md satırı yok');
    assert.match(satir, /https:\/\/www\.pexels\.com\/photo\/[a-z0-9-]+-\d+\/|https:\/\/unsplash\.com\/photos\/|https:\/\/commons\.wikimedia\.org\//, id + ': izinli kaynak sayfa');
    assert.match(satir, /Pexels License|Unsplash License|CC0|Kamu malı/, id + ': lisans adı');
  }
  assert.match(KAYNAKLAR, /indirme tarihi 6 Aralık 2026/);
});

test('ayar dosyası ile görsel kaydı aynı yemekleri kapsar', () => {
  const ayar = JSON.parse(readFileSync(join(KOK, 'tools', 'gorsel-ayar.json'), 'utf8'));
  assert.deepEqual(ayar.yemekler.map((y) => y.id).sort(), Object.keys(YEMEK_GORSELLERI).sort());
  for (const y of ayar.yemekler) assert.match(y.url, /^https:\/\/images\.pexels\.com\/photos\/\d+\//);
});

test('her tarifli kaydın görsel kaydı var (ayrıntı sayfası AYRINTILI kümesinden açılır)', async () => {
  const { AYRINTILI } = await import('../js/yemekGorsel.js');
  for (const id of Object.keys(YEMEK_TARIFLERI)) assert.ok(AYRINTILI.has(id), id);
  for (const id of AYRINTILI) assert.ok(besin.has(id), id + ' foods.js\'te yok');
});

test('ölçü metni porsiyonla ölçeklenir (sayılar, "yarım", kesirler)', async () => {
  const { olcuOlcekle } = await import('../js/besinAyrinti.js');
  assert.equal(olcuOlcekle('3 orta kabak', 1), '3 orta kabak');
  assert.equal(olcuOlcekle('3 orta kabak', 0.5), '1½ orta kabak');
  assert.equal(olcuOlcekle('yarım demet', 0.5), '¼ demet');
  assert.equal(olcuOlcekle('1 su bardağı + 4 yemek kaşığı', 2), '2 su bardağı + 8 yemek kaşığı');
  assert.equal(olcuOlcekle('2 litre', 1 / 8), '¼ litre');
});
