// Cetvel sayı seçici (Prompt R2): değer ↔ kaydırma dönüşümü, sınırlar, 0,1 adım, HTML.
import test from 'node:test';
import assert from 'node:assert/strict';
const { kayma, degerden, cetvel, ARALIK } = await import('../js/cetvel.js');

test('cetvel: kilo 0,1 adım; kaydırma ↔ değer gidiş dönüş aynı, sınırda kalır', () => {
  const k = { min: 35, max: 250, adim: 0.1 };
  const px = ARALIK.yatay;
  for (const v of [35, 72.4, 120, 120.1, 249.9, 250]) assert.equal(degerden(k, kayma(k, v, px), px), v, String(v));
  assert.equal(degerden(k, -500, px), 35);
  assert.equal(degerden(k, 10 ** 7, px), 250);
  // Yarım adım kaydırma en yakın adıma oturur
  assert.equal(degerden(k, kayma(k, 120, px) + px * 0.4, px), 120);
  // R5 gram cetveli: 5 g adımda NaN olmamalı
  const g5 = { min: 0, max: 1000, adim: 5 };
  for (const v of [0, 5, 250, 1000]) assert.equal(degerden(g5, kayma(g5, v, px), px), v, 'gram ' + v);
  assert.equal(degerden(k, kayma(k, 120, px) + px * 0.6, px), 120.1);
});

test('cetvel: boy 1 cm dikey, yaş çarkı; HTML gizli girdi ve "Elle yaz" içerir', () => {
  const b = { min: 120, max: 230, adim: 1 };
  assert.equal(degerden(b, kayma(b, 181, ARALIK.dikey), ARALIK.dikey), 181);
  const h = cetvel({ id: 'k-kilo', birim: 'kg', min: 35, max: 250, adim: 0.1, deger: 114, yon: 'yatay', etiket: 'Kilo' });
  assert.match(h, /data-ct-deger>114,0</);
  assert.match(h, /<input id="k-kilo"[^>]*aria-label="Kilo"/);
  assert.match(h, /data-ct-elle>Elle yaz</);
  assert.match(h, /class="ct-imlec"/);
  const c = cetvel({ id: 'k-yas', birim: 'yaş', min: 15, max: 100, adim: 1, deger: 35, yon: 'cark' });
  assert.equal((c.match(/class="ct-satir"/g) || []).length, 86);
});

test('yatay cetvelde komşu rakamların arası en az 60 px (üç haneli rakamlar üst üste binmez)', async () => {
  const { cetvel: ciz } = await import('../js/cetvel.js');
  for (const a of [{ min: 10, max: 200, adim: 0.5 }, { min: 60.6, max: 160, adim: 0.1 }, { min: 0, max: 400, adim: 5 }, { min: 0, max: 100, adim: 1 }]) {
    const x = [...ciz({ id: 'x', birim: 'cm', deger: a.min, ...a }).matchAll(/class="ct-rakam" style="left:(\d+)px"/g)].map((m) => +m[1]);
    assert.ok(x.length > 2, `adım ${a.adim}: rakam var`);
    assert.ok(x.every((v, i) => !i || v - x[i - 1] >= 60), `adım ${a.adim}: en dar ara ${Math.min(...x.slice(1).map((v, i) => v - x[i]))} px`);
  }
});
