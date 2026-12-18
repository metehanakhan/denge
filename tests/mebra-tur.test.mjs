// 120/hareket: Mebran rehberli turunun adım verisi ve ortak hareket yardımcıları
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADIMLAR, ROTA, EN_COK_KELIME } from '../js/mebraTurAdim.js';
import { kapansinMi, lastik, egri, KAPA_ESIK } from '../js/hareket.js';

test('tur: dört ekran, her birinde 3-6 adım, { secici, metin } biçimi, metin en çok 15 kelime', () => {
  assert.deepEqual(Object.keys(ADIMLAR).sort(), ['bugun', 'ilerleme', 'ogunler', 'olcum']);
  for (const [ekran, l] of Object.entries(ADIMLAR)) {
    assert.ok(ROTA[ekran], `${ekran} için rota`);
    assert.ok(l.length >= 3 && l.length <= 6, `${ekran}: ${l.length} adım`);
    for (const a of l) {
      assert.equal(typeof a.secici, 'string'); assert.ok(a.secici.trim());
      const n = a.metin.trim().split(/\s+/).length;
      assert.ok(n <= EN_COK_KELIME, `"${a.metin}" ${n} kelime`);
      assert.match(a.metin, /[.!?]$/, 'cümle noktayla biter');
    }
  }
});

test('tur: istenen konular kapsanır (kalori yayı, görev, makrolar, tabak, kilo trendi, beklenen yol, ölçüm)', () => {
  const tum = Object.values(ADIMLAR).flat().map((a) => a.secici).join(' ');
  for (const s of ['.kalori-gosterge', '.gorev-kart', '.protein-kart', 'tabak', '.ilerleme-kilo', '.ilg-alan', '.manken-kart', '[data-olculer]']) assert.ok(tum.includes(s), s);
});

test('tur: tetik olayı mebraTop.js\'te, modüller tembel ve önbellek listesinde', () => {
  const top = readFileSync(new URL('../js/mebraTop.js', import.meta.url), 'utf8');
  assert.match(top, /addEventListener\?\.\('kiloa:mebranTur'/);
  assert.match(top, /import\('\.\/mebraTur\.js'\)/);
  assert.doesNotMatch(top, /^import .*mebraTur/m, 'tur statik yüklenmez');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const m of ['mebraTur.js', 'mebraTurAdim.js', 'hareket.js']) assert.ok(sw.includes(`'./js/${m}'`), m);
  const ui = readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8');
  assert.doesNotMatch(ui, /^import .*hareket\.js/m, 'hareket.js ilk yüklemede değil');
});

test('alt sayfa sürükleme: eşik ve fırlatma ile kapanır, yukarı çekiş lastikli', () => {
  assert.equal(kapansinMi(KAPA_ESIK + 1, 0), true);
  assert.equal(kapansinMi(40, 0.2), false);
  assert.equal(kapansinMi(40, 0.9), true, 'kısa ama hızlı fırlatma');
  assert.equal(kapansinMi(10, 2), false, 'dokunuş titremesi kapatmaz');
  assert.equal(lastik(30), 30);
  assert.ok(lastik(-500) > -40 && lastik(-500) < -35);
  assert.ok(lastik(-10) < 0 && lastik(-10) > -10);
});

test('egri: cubic-bezier uçları ve tekdüzeliği; aşan yay eğrisi 1\'i geçer', () => {
  const e = egri('cubic-bezier(.7,0,.2,1)');
  assert.equal(e(0), 0); assert.equal(e(1), 1);
  let once = 0;
  for (let x = 0.05; x < 1; x += 0.05) { const y = e(x); assert.ok(y >= once - 1e-9); once = y; }
  const yay = egri('cubic-bezier(.3,1.6,.5,1)');
  assert.ok([0.4, 0.5, 0.6, 0.7].some((x) => yay(x) > 1), 'yay eğrisi hedefi aşar');
});
