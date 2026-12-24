// 3B manken (js/manken.js): varyant seçimi, karışım, izdüşüm (Blender'la aynı mı), zaman çizelgesi ve paket bütçesi.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { seviyeBki, seviyeOlcu, seviyeBolge, karisim, elipsKaris, izdus, elipsYolu, durum, seviye, hedefSeviye, zamanCizelgesi, konturlar, KARE_SAYI, sutunlar, etiketCizgisi } from '../js/manken.js';
import { demoVeri } from '../js/demo.js';

const JSON_YOL = new URL('../img/manken/manken.json', import.meta.url);
const veri = JSON.parse(fs.readFileSync(JSON_YOL, 'utf8'));
const BUGUN = new Date(2026, 10, 30);

test('manken.json: 2 × 16 varyant, BKİ sıralı, 11 bölge, çevreler kiloyla artar', () => {
  for (const c of ['e', 'k']) {
    const l = veri.varyantlar[c];
    assert.equal(l.length, 16);
    assert.deepEqual(l.map((v) => v.bki), [...l.map((v) => v.bki)].sort((a, b) => a - b));
    assert.equal(l[0].bki, 20); assert.equal(l[15].bki, 42);
    for (const v of l) assert.equal(Object.keys(v.elips).length, 11);
    for (const b of ['bel', 'kalca', 'gogus', 'boyun', 'kol', 'uyluk']) {
      for (let i = 1; i < l.length; i++) assert.ok(l[i].cevre[b] > l[i - 1].cevre[b], `${c} ${b} ${i}`);
    }
    assert.equal(veri.kamera[c].acilar.length, KARE_SAYI);
  }
});

test('halka ara kiloda büzülmez: elipslerin yönü varyantlar arasında aynı', () => {
  const boy = (v) => Math.hypot(...v);
  for (const c of ['e', 'k']) for (const b of Object.keys(veri.varyantlar[c][0].elips)) for (let p = 0; p < 15; p += 0.25) {
    const x = elipsKaris(veri.varyantlar[c], p, b), a = veri.varyantlar[c][Math.floor(p)].elips[b], z = veri.varyantlar[c][Math.min(15, Math.floor(p) + 1)].elips[b];
    for (const i of [3, 6]) assert.ok(boy(x.slice(i, i + 3)) > 0.9 * Math.min(boy(a.slice(i, i + 3)), boy(z.slice(i, i + 3))), `${c} ${b} ${p}`);
  }
});

test('varyant seçimi: BKİ ve ölçüden kesirli seviye, uçlarda sınırlı', () => {
  const l = veri.varyantlar.e;
  assert.equal(seviyeBki(l, 18), 0);
  assert.equal(seviyeBki(l, 50), 15);
  assert.ok(Math.abs(seviyeBki(l, 31) - (31 - 20) / (22 / 15)) < 1e-9);
  // Bir varyantın kendi çevreleri o varyantın seviyesini verir
  const v = l[9];
  assert.ok(Math.abs(seviyeOlcu(l, v.cevre) - 9) < 0.05);
  assert.ok(Math.abs(seviyeBolge(l, 'bel', v.cevre.bel) - 9) < 1e-9);
  assert.equal(seviyeOlcu(l, { bilek: 18 }), null, 'yalnız güvenilmeyen bölge → ölçüye dayanma');
  const k = karisim(l, 4.25);
  assert.deepEqual([k.i0, k.i1], [4, 5]); assert.ok(Math.abs(k.t - 0.25) < 1e-9);
  assert.deepEqual(karisim(l, 99), { i0: 15, i1: 15, t: 0, p: 15 });
  const e = elipsKaris(l, 4.5, 'bel');
  assert.ok(Math.abs(e[3] - (l[4].elips.bel[3] + l[5].elips.bel[3]) / 2) < 1e-9);
});

test('izdüşüm: uygulamanın formülü Blender kamerasıyla aynı (kontrol değerleri render.py çıktısından)', () => {
  const l = veri.varyantlar.e;
  const kam = veri.kamera.e;
  let sayac = 0;
  for (const [kare, bolgeler] of Object.entries(veri.kontrol)) {
    for (const [b, [cx, cy, ax, ay, bx, by]] of Object.entries(bolgeler)) {
      const el = l[0].elips[b];
      const c = izdus(kam, el.slice(0, 3), +kare);
      const a = izdus(kam, [0, 1, 2].map((i) => el[i] + el[3 + i]), +kare);
      const bb = izdus(kam, [0, 1, 2].map((i) => el[i] + el[6 + i]), +kare);
      assert.ok(Math.abs(c.x - cx) < 2e-3 && Math.abs(c.y - cy) < 2e-3, `${kare}/${b} merkez`);
      // Eksenin yönü serbest (tools/giyim/doner.py hizala); uçlar aynı doğruların ucunda
      const uclar = [a, bb].flatMap((q) => [1, -1].map((i) => [i * (q.x - c.x), i * (q.y - c.y)]));
      for (const [ad, x, y] of [['e1', ax, ay], ['e2', bx, by]]) assert.ok(uclar.some(([p, q]) => Math.abs(p - x) < 2e-3 && Math.abs(q - y) < 2e-3), `${kare}/${b} ${ad}`);
      sayac++;
    }
  }
  assert.ok(sayac >= 6);
  const y = elipsYolu(kam, l[5].elips.bel, 0, 300, 480);
  assert.ok(y.on.startsWith('M') && y.arka.startsWith('M') && y.sol.x < y.sag.x);
});

test('zaman: demo veride 45 günde manken incelir; hedefteki sen daha ince', () => {
  const s = demoVeri({ bugun: BUGUN });
  const l = veri.varyantlar.e;
  const gunler = zamanCizelgesi(s, '2026-11-30');
  assert.equal(gunler.at(-1), '2026-11-30');
  assert.equal(gunler[0], Object.keys(s.gunler).sort()[0]);
  const ilk = seviye(l, s, gunler[0]);
  const son = seviye(l, s, gunler.at(-1));
  assert.ok(son < ilk - 0.6, `seviye ${ilk.toFixed(2)} → ${son.toFixed(2)}`);
  const h = hedefSeviye(l, s, '2026-11-30');
  assert.ok(h < son - 2, `hedef ${h}`);
  // Ölçü yokken BKİ'den
  const yalin = { ...s, olcum: [] };
  assert.ok(Math.abs(seviye(l, yalin, '2026-11-30') - seviyeBki(l, durum(s, '2026-11-30').bki)) < 1e-9);
  // Tartıdan önceki bir tarihte ilk tartı kullanılır
  assert.equal(durum(s, '2000-01-01').kg, 114);
});

test('kontur: yürüyen kareler bir diskin sınırını tek kapalı çizgi olarak verir', () => {
  const w = 40, h = 40, v = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) v[j * w + i] = Math.hypot(i - 20, j - 20) < 10 ? 1 : 0;
  const k = konturlar(v, w, h, 0.5);
  assert.equal(k.length, 1);
  const r = k[0].map(([x, y]) => Math.hypot(x - 20, y - 20));
  assert.ok(Math.min(...r) > 8.5 && Math.max(...r) < 10.5);
});

test('paket: bütün şeritler var; ilk yük (2 şerit + JSON) ≤ 800 KB', () => {
  const kb = (p) => fs.statSync(new URL('../img/manken/' + p, import.meta.url)).size / 1024;
  const seritler = ['e', 'k'].flatMap((c) => veri.varyantlar[c].map((v) => kb(v.id + '.webp')));
  assert.equal(seritler.length, 32);
  seritler.sort((a, b) => b - a);
  const ilk = seritler[0] + seritler[1] + kb('manken.json');
  assert.ok(ilk <= 800, `ilk yük ${ilk.toFixed(0)} KB`);
});

test('V2 halka kalabalığı: varsayılan 4 temel bölge, "Tüm ölçüler" 11 bölge; etiket çizgisi çapraz gitmez', () => {
  const t = sutunlar(false), h = sutunlar(true);
  assert.deepEqual([...t.sag, ...t.sol].sort(), ['bel', 'boyun', 'kalca', 'karin']);
  assert.equal(new Set([...h.sag, ...h.sol]).size, 11);
  // Dikeyde yakın bel ve karın ayrı yanlarda
  assert.notEqual(t.sag.includes('bel'), t.sag.includes('karin'));
  for (const [ankor, y, kenar, sol] of [[{ x: 120, y: 200 }, 236, 64, true], [{ x: 220, y: 150 }, 150, 296, false], [{ x: 250, y: 300 }, 260, 296, false]]) {
    const n = etiketCizgisi(ankor, y, kenar, sol).match(/-?[\d.]+/g).map(Number);
    for (let i = 2; i < n.length; i += 2) assert.ok(n[i] === n[i - 2] || n[i + 1] === n[i - 1], 'her parça yatay ya da dikey');
    assert.equal(n[1], ankor.y, 'ilk parça halkanın hizasında başlar');
    assert.deepEqual(n.slice(-2), [kenar, y]);
  }
});
