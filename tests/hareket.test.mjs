// Hareket çizimleri (js/hareketCizim.js): iki pozlu siluet çerçeveye sığar, geçiş yolları aynı yapıda (morf bozulmaz),
// eller hedefe (duvar / tezgâh) oturur, animasyonları azalt açıkken iki durağan kare verir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HAREKET_POZ, eklemler, hareketSvg, hareketPozSvg } from '../js/hareketCizim.js';

// antrenman.js store'u içe aktarır: tarayıcı ortamını taklit et
const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
const { HAREKETLER_K } = await import('../js/antrenman.js');

const yollar = (svg) => [...svg.matchAll(/<path class="([^"]*)" d="([^"]*)">(?:<animate[^>]*values="([^"]*)")?/g)];
const yapi = (d) => d.replace(/-?\d+(\.\d+)?/g, '#');

test('her hareketin iki pozlu çizimi var; siluet 120×80 çerçevenin içinde', () => {
  assert.deepEqual(Object.keys(HAREKET_POZ).sort(), Object.keys(HAREKETLER_K).sort());
  for (const [id, h] of Object.entries(HAREKET_POZ)) {
    assert.ok(h.kas.length, `${id}: çalışan kas bölgesi`);
    for (const poz of ['a', 'b']) {
      const J = eklemler({ olcek: h.olcek, ...h[poz] });
      for (const [ad, p] of Object.entries(J)) {
        if (!Array.isArray(p) || ad === 'dg') continue;
        const pay = ad === 'bas' ? 6.5 * J.o : 2;
        assert.ok(p[0] - pay >= 0 && p[0] + pay <= 120 && p[1] - pay >= 0 && p[1] + pay <= 80.5, `${id}/${poz}: ${ad} çerçeve dışında (${p.map((x) => x.toFixed(1))})`);
      }
    }
  }
});

test('geçiş: her yolun bütün kareleri aynı komut yapısında; eller hedefte kalır', () => {
  for (const id of Object.keys(HAREKET_POZ)) {
    const l = yollar(hareketSvg(id));
    assert.ok(l.length >= 20, id);
    for (const [, sinif, d, degerler] of l) {
      const kareler = degerler.split(';');
      assert.equal(kareler.length, 19, `${id} ${sinif}`);
      for (const k of kareler) assert.equal(yapi(k), yapi(d), `${id} ${sinif}: yol yapısı değişiyor`);
    }
    const h = HAREKET_POZ[id];
    for (const poz of ['a', 'b']) {
      const J = eklemler({ olcek: h.olcek, ...h[poz] });
      for (const s of ['', '2']) {
        const T = h[poz]['el' + s];
        if (T) assert.ok(Math.hypot(J['el' + s][0] - T[0], J['el' + s][1] - T[1]) < 1.5, `${id}/${poz}: el${s} hedefe ulaşmalı`);
      }
    }
  }
});

test('animasyonları azalt: iki durağan kare yan yana, animasyon yok', () => {
  const eski = globalThis.matchMedia;
  globalThis.matchMedia = () => ({ matches: true });
  try {
    const svg = hareketSvg('otur-kalk', 'buyuk-cizim');
    assert.match(svg, /^<span class="hc-cift buyuk-cizim">/);
    assert.equal((svg.match(/<svg/g) || []).length, 2);
    assert.ok(!svg.includes('<animate'));
  } finally { globalThis.matchMedia = eski; }
  assert.ok(!hareketPozSvg('otur-kalk', 'b').includes('<animate'));
});
