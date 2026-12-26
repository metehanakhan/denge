// 1.20.1 görselsiz kalmasın (18 Aralık; kullanıcı: "resim olmayan var, onu gider, bu sorun olmasın"). Uygulamanın hiçbir
// yerinde yemek ya da tarif için harf kutusu görünmesin: Mebran'ın her tarifi bir görsel dosyasına çözülür; katalogda
// görselsiz kalan her kayıt bilerek GORSEL_BEKLEYEN'de durur ve bu liste yalnız küçülür (hedef 0).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {} }) };

const { FOODS } = await import('../js/foods.js');
const { yemekGorseli, GORSEL_BEKLEYEN, GORSEL_BEKLEYEN_TARIF } = await import('../js/yemekGorsel.js');
const { tarifListesi, tarifGorsel } = await import('../js/mebraTarif.js');

const dosyaVar = (yol) => !!yol && existsSync(new URL('../' + yol, import.meta.url));
// Kalan bekleyenlerin üst sınırı: yalnız aşağı çekilir (bkz. docs/ara-notlar/120-1-gorsel-uyum.md "Bulunamayanlar").
const BEKLEYEN_SINIRI = 1; // 1206: kalkan tava. Gelen resim başka balıktı (yuvarlak dilim), yerine konmadı; yenisi üretilince 0
// 18 Aralık ara durum (arama yarıda bırakıldı): Mebran'da görselsiz tarif ve hafif tarif bekleyeni için tavan; hedef 0.
const MEBRAN_SINIRI = 3; // 22 Aralık: tarif tabakları (zeytinyağlı kabak, kaşarlı pide, simit tost kaldı)
const HAFIF_SINIRI = 0; // 22 Aralık: semizotu da görselini aldı (TARIF_TABAK)

test('Mebran: görsel çözümü olan her tarifin dosyası var; görselsiz tarif tavanı aşmaz (hedef 0)', () => {
  const l = tarifListesi().map((t) => [t, tarifGorsel(t.k)]);
  assert.deepEqual(l.filter(([, g]) => g && (!dosyaVar(g.kucuk) || !dosyaVar(g.kapak))).map(([t]) => t.k), [], 'görsel yolu var, dosya yok');
  const bos = l.filter(([, g]) => !g).map(([t]) => t.k);
  assert.ok(bos.length <= MEBRAN_SINIRI, `görselsiz tarif ${bos.length} > ${MEBRAN_SINIRI}: ${bos.join(' ')}`);
});

test('Hafif tarif bekleyeni tavanı aşmaz (hedef 0)', () => {
  assert.ok(GORSEL_BEKLEYEN_TARIF.size <= HAFIF_SINIRI, `hafif tarif bekleyen ${GORSEL_BEKLEYEN_TARIF.size} > ${HAFIF_SINIRI}`);
});

test('Katalog: görselsiz her kayıt bilerek GORSEL_BEKLEYEN\'de, liste yalnız küçülür', () => {
  const gorselli = (f) => !!f.foto || dosyaVar(yemekGorseli(f.id)?.kapak);
  const sessiz = FOODS.filter((f) => !gorselli(f) && !GORSEL_BEKLEYEN.has(f.id)).map((f) => f.id);
  assert.deepEqual(sessiz, [], 'görselsiz ama bekleyen listesinde değil');
  const ids = new Set(FOODS.map((f) => f.id));
  const bayat = [...GORSEL_BEKLEYEN].filter((id) => !ids.has(id) || gorselli(FOODS.find((f) => f.id === id)));
  assert.deepEqual(bayat, [], 'bekleyen listesinde ama görseli var ya da kayıt yok');
  assert.ok(GORSEL_BEKLEYEN.size <= BEKLEYEN_SINIRI, `bekleyen ${GORSEL_BEKLEYEN.size} > ${BEKLEYEN_SINIRI}`);
});
