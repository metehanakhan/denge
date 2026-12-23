// Adım ekranının sade çizimleri (24 Aralık 2026): hedefe dolan yol ve adım çubukları (js/charts.js), yürüyüş süresi tahmini
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
globalThis.window = globalThis; globalThis.addEventListener ??= () => {}; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.document ??= { addEventListener() {}, documentElement: { style: {}, dataset: {} }, querySelector: () => null, querySelectorAll: () => [] };
const { adimYolu, adimCubuklari } = await import('../js/charts.js');
const { yuruyusSuresi } = await import('../js/adimEkran.js');
const noktalar = (d) => d.slice(1).replace(/L[^L]+L0 \d+Z$/, '').split('L').map((x) => x.split(' ').map(Number));
const boy = (d) => noktalar(d).reduce((t, p, i, l) => (i ? t + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0);
const dolu = (o) => { const m = /class="ay-dolu"[^>]*? d="([^"]+)"/.exec(adimYolu({ oran: o })); return m ? boy(m[1]) : 0; };

test('yol: dolan çizginin boyu adım oranıyla artar, hedefte tik olur', () => {
  assert.ok(Math.abs(dolu(0.5) / dolu(1) - 0.5) < 0.01);
  assert.ok(Math.abs(dolu(0.25) / dolu(1) - 0.25) < 0.01);
  assert.ok(dolu(1.3) > dolu(1) && dolu(9) >= dolu(1.6) && dolu(9) - dolu(1.6) < 0.5);
  assert.ok(!/ay-tamam/.test(adimYolu({ oran: 0.999 })) && /ay-tamam/.test(adimYolu({ oran: 1 })));
});
test('yol: adım yokken dolgu ve nokta yok; bozuk sayı çizimi bozmaz', () => {
  for (const o of [0, NaN, -1, undefined]) { const s = adimYolu({ oran: o }); assert.ok(!/ay-dolu|ay-simdi|NaN/.test(s)); }
  for (const o of [1e-6, 0.01, 1, 1.02, 14.5]) for (const genislik of [280, 360, 640]) assert.ok(!/NaN|Infinity/.test(adimYolu({ oran: o, genislik, hedefYazi: 'hedef 8.500' })));
});
test('çubuklar: gerçek değer, boş saat ve gelecek saat ayrı; öne çıkan tek', () => {
  const d = Array.from({ length: 24 }, (_, i) => (i > 18 ? NaN : i < 7 ? 0 : i * 10));
  const s = adimCubuklari({ degerler: d, one: 18, etiketler: [[0, '00'], [23, '23']], noktaEtiket: (i) => `${i}. saat` });
  assert.equal((s.match(/class="ac-cubuk/g) || []).length, 12);
  assert.equal((s.match(/class="ac-bos"/g) || []).length, 7);
  assert.equal((s.match(/ac-cubuk one/g) || []).length, 1);
  assert.match(s, /data-etiket="18\. saat" data-deger="180 adım"/); assert.match(s, /data-etiket="23\. saat" data-deger="veri yok"/);
  const y = [...s.matchAll(/class="ac-cubuk[^>]* height="([\d.]+)"/g)].map((m) => +m[1]);
  assert.ok(Math.abs(y[0] / y.at(-1) - 70 / 180) < 0.02, 'çubuk boyu değerle orantılı');
});
test('yürüyüş süresi tahmini: dakikada 100 adım, 5 dakikaya yuvarlı', () => {
  assert.deepEqual([0, 120, 5900, 6000, 12345].map(yuruyusSuresi), ['0 dk', '~5 dk', '~1 sa', '~1 sa', '~2 sa 5 dk']);
});
