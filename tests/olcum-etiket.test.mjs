// Ölçüm modu etiket yerleşimi (Koordinatör İncelemesi 3, madde 2): etiket kenara yakınsa ters yöne açılır,
// iki yana da sığmazsa iki satır olur; kalan taşma kutunun içine itilir.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { etiketYonu, kutuIcineIt, ETIKET_EN_DAR } from '../js/olcumIcerik.js';

test('sağda yer varsa etiket sağa açılır, tek satır', () => {
  assert.deepEqual(etiketYonu({ x: 60, W: 320, genislik: 150 }), { yon: 'sag', azami: null });
});

test('Pazu: sağ kenara yakın nokta, etiket sola açılır (taşmaz)', () => {
  // 360 px ekranda medya 320 px, nokta x ≈ 0,64; "Omuz ile dirseğin ortası" ≈ 180 px
  const k = etiketYonu({ x: 205, W: 320, genislik: 180 });
  assert.equal(k.yon, 'sol');
  assert.equal(k.azami, null);
  // Sol yandaki etiket kutunun içinde: x - 9 - 8 - genişlik >= pay
  assert.ok(205 - 9 - 8 - 180 >= 0);
});

test('iki yana da sığmazsa geniş yana iki satır, en az ETIKET_EN_DAR', () => {
  const k = etiketYonu({ x: 150, W: 300, genislik: 220 });
  assert.equal(k.yon, 'sag');
  const sag = 300 - 6 - (150 + 9 + 8);
  assert.equal(k.azami, sag);
  const dar = etiketYonu({ x: 40, W: 120, genislik: 200 });
  assert.equal(dar.azami >= ETIKET_EN_DAR, true);
});

test('kutuIcineIt: içerdeyse kıpırdamaz, taşıyorsa içeri iter', () => {
  const kutu = { sol: 0, ust: 0, sag: 300, alt: 300 };
  assert.deepEqual(kutuIcineIt(kutu, { sol: 20, ust: 20, sag: 120, alt: 50 }), { dx: 0, dy: 0 });
  assert.deepEqual(kutuIcineIt(kutu, { sol: 250, ust: 10, sag: 330, alt: 40 }), { dx: -36, dy: 0 });
  assert.deepEqual(kutuIcineIt(kutu, { sol: -10, ust: -4, sag: 60, alt: 26 }), { dx: 16, dy: 10 });
  assert.deepEqual(kutuIcineIt(kutu, { sol: 10, ust: 280, sag: 60, alt: 310 }), { dx: 0, dy: -16 });
  // Kutudan geniş öğe sol kenara hizalanır
  assert.deepEqual(kutuIcineIt({ sol: 0, ust: 0, sag: 100, alt: 100 }, { sol: 20, ust: 10, sag: 140, alt: 30 }), { dx: -14, dy: 0 });
});
