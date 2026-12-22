// 1.20.2: Hatırlatmalar ekranı (Y-15) ve saatleri kayıtlardan öğrenme (ANA_PLAN §5 madde 2). Yapay veri, sabit tarih.
import './saat-sabit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, documentElement: {}, body: {} };
const B = await import('../js/bildirim.js');
const oku = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('Y-15: açıklama tek satır, en çok 40 karakter; satır başına saat ve anahtar; APK notu tek satır ve yalnız tarayıcıda', () => {
  for (const h of B.HATIRLATMALAR) {
    assert.ok(h.acik.length <= 40, `${h.id}: ${h.acik.length} karakter`);
    assert.ok(!/[\n–—]/.test(h.acik), h.id);
    assert.ok(h.ad.length <= 16, `${h.id} adı 360 px'te tek satıra sığar`);
  }
  const d = oku('js/views/daha.js');
  assert.match(d, /type="checkbox" role="switch" data-h="\$\{h\.id\}"/);
  const not = d.match(/\$\{!destek \? '<p class="[^"]+">([^<]+)<\/p>' : ''\}/);
  assert.ok(not && not[1].length <= 45, 'APK notu tek satır');
  assert.ok(!d.includes('Bildirimler APK sürümünde</b>'), 'uyarı kutusu kalktı');
});
