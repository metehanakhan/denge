// Enerji motoru 2.0 (js/enerji.js): koordinatörün Python referansıyla (docs/bilim/referans.py) birebir aynı sonuçlar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { navy, rfm, deurenberg, kgEnerji, Hall, kalman, KALMAN, yagOrani, guvenDuzeyi } from '../js/enerji.js';

const V = JSON.parse(readFileSync(new URL('../docs/bilim/enerji-vektor.json', import.meta.url)));
const yakin = (a, b, tol, ad) => assert.ok(Math.abs(a - b) <= tol, `${ad}: ${a} ≠ ${b} (±${tol})`);

test('beden: Navy, RFM, Deurenberg, enerji yoğunluğu referansla aynı', () => {
  yakin(navy(true, 181, 118.5, 43), V.beden.navy, 0.01, 'navy');
  yakin(rfm(true, 181, 118.5), V.beden.rfm, 0.01, 'rfm');
  yakin(deurenberg(114 / 1.81 ** 2, 35, true), V.beden.deurenberg, 0.01, 'deurenberg');
  yakin(kgEnerji(38.9), V.beden.kg_enerji_38_9, 0.01, 'kgEnerji(38,9)');
  yakin(kgEnerji(20), V.beden.kg_enerji_20, 0.01, 'kgEnerji(20)');
});

test('Hall projeksiyonu: Deniz (Sıra 20 yapay örnek), günde 2.020 kcal', () => {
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

// Y3: boş gün aynı türden (hafta içi / hafta sonu) son 4 kaydın ortalamasıyla (referans.py `hs`, GEMINI_DEGERLENDIRME)
test('Kalman hafta sonu: 120 günlük vektörde referansla aynı (±1 kcal), eski vektör değişmedi', () => {
  const k = V.kalman_hafta_sonu;
  assert.ok(k.gunler.some((g) => g.hs) && k.gunler.some((g) => g.yazilan == null && g.hs), 'vektörde boş hafta sonu günleri var');
  const out = kalman(k.gunler, k.formul, k.yag0);
  for (const [i, b] of Object.entries(k.beklenen)) {
    yakin(out[i].T, b.T, 1, `gün ${i} T`); yakin(out[i].T_sd, b.T_sd, 1, `gün ${i} T_sd`); yakin(out[i].W, b.W, 0.005, `gün ${i} W`);
  }
  // Gün türü verilmeyince eski doldurma (son 7 kayıt): sonuç farklı olmalı
  const eski = kalman(k.gunler.map(({ hs, ...g }) => g), k.formul, k.yag0);
  assert.ok(Math.abs(eski.at(-1).T - out.at(-1).T) > 5, 'gün türü sonucu etkilemiyor');
});

test('Kalman: tartı yoksa formül döner; 4σ dışı tartı filtreye girmez', () => {
  const bos = kalman(Array.from({ length: 30 }, () => ({ yazilan: 2000, tarti: null })), 3000, 39);
  assert.equal(bos.at(-1).T, 3000);
  const gunler = Array.from({ length: 40 }, (_, i) => ({ yazilan: 2500, tarti: 114 - i * 0.05 }));
  const temiz = kalman(gunler, 3000, 39);
  const bozuk = kalman(gunler.map((g, i) => (i === 30 ? { ...g, tarti: 125 } : g)), 3000, 39);
  assert.ok(Math.abs(bozuk[30].yenilik) > 4);
  yakin(bozuk[30].T, temiz[29].T, 40, 'olağandışı tartı T\'yi sıçratmaz');
});

test('Kalman: sürekli %25 eksik yazan kullanıcıda bile harcama yazılan kaloriye göre doğru öğrenilir', () => {
  // Gerçek alım 2.600, yazılan 1.950; Hall modeli gerçeği üretir. Beklenen T ≈ gerçek harcama − 650.
  const h = new Hall({ kilo: 114, boy: 181, yas: 35, erkek: true, pal: 1.375, yagYuzde: 33.6 });
  const gunler = [], gercekT = [];
  for (let d = 0; d < 120; d++) {
    const once = h.kilo; h.gun(2600, 1100); gercekT.push(2600 - (h.kilo - once) * kgEnerji(h.F));
    gunler.push({ yazilan: 1950, tarti: h.kilo + 0.4 * Math.sin(d * 1.7) });
  }
  const out = kalman(gunler, 2889, 38.3);
  const beklenen = gercekT.slice(-28).reduce((a, b) => a + b, 0) / 28 - 650;
  yakin(out.at(-1).T, beklenen, 120, 'eksik yazmaya rağmen T');
  assert.equal(guvenDuzeyi(out.at(-1).T_sd), 'yuksek');
});

// Y3 sentetik test (GEMINI_DEGERLENDIRME, koordinatörün simülasyonu): 20 kullanıcı × 200 gün, gerçek Hall modeli;
// hafta sonu %25 fazla yenir, kayıtlar %15 eksik yazılır; boş gün hafta içi %10, hafta sonu %40.
// Ölçülen: 6. haftadan sonra Kalman T'nin "yazılan kaloriye denk gerçek harcama"dan ortalama sapması.
function hafta_sonu_simulasyonu(hsVer) {
  let tohum = 20261203;
  const rnd = () => { tohum = (tohum * 1664525 + 1013904223) % 4294967296; return tohum / 4294967296; };
  const normal = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const sapmalar = [], hatalar = [];
  for (let u = 0; u < 20; u++) {
    const kilo = 95 + u * 2, yag = 30 + (u % 5);
    const h = new Hall({ kilo, boy: 170 + (u % 4) * 5, yas: 30 + u, erkek: u % 2 === 0, pal: 1.375, yagYuzde: yag });
    const hafta_ici = h.bakim() * 0.78;
    const gunler = [], gercekT = [];
    for (let d = 0; d < 200; d++) {
      const hs = d % 7 === 5 || d % 7 === 6; // gün 0 = Pazartesi
      const ei = hs ? hafta_ici * 1.25 : hafta_ici;
      const once = h.kilo; h.gun(ei, 0.45 * ei);
      gercekT.push(0.85 * ei - (h.kilo - once) * kgEnerji(h.F)); // yazılan kaloriye denk gerçek harcama
      const bos = rnd() < (hs ? 0.4 : 0.1);
      gunler.push({ yazilan: bos ? null : Math.round(0.85 * ei), tarti: rnd() < 0.85 ? h.kilo + 0.45 * normal() : null, ...(hsVer ? { hs } : {}) });
    }
    if (gunler[0].tarti == null) gunler[0].tarti = kilo;
    const out = kalman(gunler, h.ei0, (kilo * yag) / 100);
    for (let d = 42; d < 200; d++) {
      const pencere = gercekT.slice(d - 27, d + 1), gercek = pencere.reduce((a, b) => a + b, 0) / pencere.length;
      sapmalar.push(out[d].T - gercek); hatalar.push(Math.abs(out[d].T - gercek));
    }
  }
  const ort = (l) => l.reduce((a, b) => a + b, 0) / l.length;
  return { sapma: ort(sapmalar), hata: ort(hatalar) };
}
test('Kalman hafta sonu (Y3): hafta içi %10, hafta sonu %40 boş günde sapma |35| kcal altında, eski doldurmadan iyi', () => {
  const yeni = hafta_sonu_simulasyonu(true), eski = hafta_sonu_simulasyonu(false);
  assert.ok(Math.abs(yeni.sapma) < 35, `yeni sapma ${yeni.sapma.toFixed(1)} kcal`);
  assert.ok(Math.abs(eski.sapma) > Math.abs(yeni.sapma) + 15, `eski sapma ${eski.sapma.toFixed(1)} yeni ${yeni.sapma.toFixed(1)}`);
  assert.ok(yeni.hata < eski.hata, `ortalama hata: yeni ${yeni.hata.toFixed(1)}, eski ${eski.hata.toFixed(1)}`);
});

test('yağ oranı seçimi: ortalama, ayrışmada RFM, ölçü yoksa Deurenberg', () => {
  const o = yagOrani({ erkek: true, boy: 181, kilo: 114, yas: 35, bel: 118.5, boyun: 43 });
  assert.equal(o.yontem, 'ortalama'); yakin(o.oran, (V.beden.navy + V.beden.rfm) / 2, 0.01, 'ortalama');
  assert.equal(yagOrani({ erkek: true, boy: 181, kilo: 114, yas: 35, bel: 118.5, boyun: 60 }).yontem, 'rfm');
  assert.equal(yagOrani({ erkek: true, boy: 181, kilo: 114, yas: 35 }).yontem, 'deurenberg');
});
