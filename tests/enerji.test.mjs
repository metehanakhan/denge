// Enerji motoru 2.0 (js/enerji.js): koordinatörün Python referansıyla (docs/bilim/referans.py) birebir aynı sonuçlar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { navy, rfm, deurenberg, kgEnerji, Hall, kalman, KALMAN, yagOrani, guvenDuzeyi } from '../js/enerji.js';

const V = JSON.parse(readFileSync(new URL('../docs/bilim/enerji-vektor.json', import.meta.url)));
const yakin = (a, b, tol, ad) => assert.ok(Math.abs(a - b) <= tol, `${ad}: ${a} ≠ ${b} (±${tol})`);

test('beden: Navy, RFM, Deurenberg, enerji yoğunluğu referansla aynı', () => {
  yakin(navy(true, 188, 118.5, 43), V.beden.navy, 0.01, 'navy');
  yakin(rfm(true, 188, 118.5), V.beden.rfm, 0.01, 'rfm');
  yakin(deurenberg(120 / 1.88 ** 2, 35, true), V.beden.deurenberg, 0.01, 'deurenberg');
  yakin(kgEnerji(38.9), V.beden.kg_enerji_38_9, 0.01, 'kgEnerji(38,9)');
  yakin(kgEnerji(20), V.beden.kg_enerji_20, 0.01, 'kgEnerji(20)');
});

test('Hall projeksiyonu: Deniz, günde 2.120 kcal', () => {
  const g = V.hall.girdi;
  const h = new Hall({ kilo: g.kg, boy: g.boy, yas: g.yas, erkek: g.erkek, pal: g.pal, yagYuzde: g.yag_yuzde });
  const hedef = new Map(V.hall.cikti.map((c) => [c.gun, c]));
  for (let d = 1; d <= 365; d++) {
    h.gun(g.ei, g.ci);
    const c = hedef.get(d);
    if (c) { yakin(h.kilo, c.kg, 0.01, `gün ${d} kilo`); yakin(h.F, c.yag, 0.01, `gün ${d} yağ`); }
  }
});

test('Kalman: 120 günlük sentetik kullanıcıda referansla aynı', () => {
  const k = V.kalman;
  assert.deepEqual({ ...KALMAN }, k.ayar);
  const out = kalman(k.gunler, k.formul, k.yag0);
  for (const [i, b] of Object.entries(k.beklenen)) {
    yakin(out[i].T, b.T, 1, `gün ${i} T`); yakin(out[i].T_sd, b.T_sd, 1, `gün ${i} T_sd`); yakin(out[i].W, b.W, 0.005, `gün ${i} W`);
  }
});

test('Kalman: tartı yoksa formül döner; 4σ dışı tartı filtreye girmez', () => {
  const bos = kalman(Array.from({ length: 30 }, () => ({ yazilan: 2000, tarti: null })), 3000, 39);
  assert.equal(bos.at(-1).T, 3000);
  const gunler = Array.from({ length: 40 }, (_, i) => ({ yazilan: 2500, tarti: 120 - i * 0.05 }));
  const temiz = kalman(gunler, 3000, 39);
  const bozuk = kalman(gunler.map((g, i) => (i === 30 ? { ...g, tarti: 131 } : g)), 3000, 39);
  assert.ok(Math.abs(bozuk[30].yenilik) > 4);
  yakin(bozuk[30].T, temiz[29].T, 40, 'olağandışı tartı T\'yi sıçratmaz');
});

test('Kalman: sürekli %25 eksik yazan kullanıcıda bile harcama yazılan kaloriye göre doğru öğrenilir', () => {
  // Gerçek alım 2.600, yazılan 1.950; Hall modeli gerçeği üretir. Beklenen T ≈ gerçek harcama − 650.
  const h = new Hall({ kilo: 120, boy: 188, yas: 35, erkek: true, pal: 1.375, yagYuzde: 32.4 });
  const gunler = [], gercekT = [];
  for (let d = 0; d < 120; d++) {
    const once = h.kilo; h.gun(2600, 1100); gercekT.push(2600 - (h.kilo - once) * kgEnerji(h.F));
    gunler.push({ yazilan: 1950, tarti: h.kilo + 0.4 * Math.sin(d * 1.7) });
  }
  const out = kalman(gunler, 3032, 38.9);
  const beklenen = gercekT.slice(-28).reduce((a, b) => a + b, 0) / 28 - 650;
  yakin(out.at(-1).T, beklenen, 120, 'eksik yazmaya rağmen T');
  assert.equal(guvenDuzeyi(out.at(-1).T_sd), 'yuksek');
});

test('yağ oranı seçimi: ortalama, ayrışmada RFM, ölçü yoksa Deurenberg', () => {
  const o = yagOrani({ erkek: true, boy: 188, kilo: 120, yas: 35, bel: 118.5, boyun: 43 });
  assert.equal(o.yontem, 'ortalama'); yakin(o.oran, (V.beden.navy + V.beden.rfm) / 2, 0.01, 'ortalama');
  assert.equal(yagOrani({ erkek: true, boy: 188, kilo: 120, yas: 35, bel: 118.5, boyun: 60 }).yontem, 'rfm');
  assert.equal(yagOrani({ erkek: true, boy: 188, kilo: 120, yas: 35 }).yontem, 'deurenberg');
});
