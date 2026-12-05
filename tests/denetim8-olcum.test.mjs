// Denetim 8 Paket 2a, Ölçüm sekmesi (C21–C29) saf davranış testleri. Tarayıcıda çalışanlar: denetim8-tarayici.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { kalcaDuzelt, KALCA_PAY, sahneOlcusu, etiketYerlesimi, etiketCizgisi, elipsYolu, elipsKaris, sutunlar, arkaMi, ETIKET_SUTUN } from '../js/manken.js';

const veri = JSON.parse(fs.readFileSync(new URL('../img/manken/manken.json', import.meta.url), 'utf8'));

// ---------- C21: kalça halkası kalçanın en geniş yerinde, etiket çizgileri kesişmez ----------
test('C21: kalça halkası her varyantta karın halkasının en az KALCA_PAY cm altında (göbek hizasına çıkmaz)', () => {
  for (const cins of ['e', 'k']) {
    const ham = veri.varyantlar[cins], liste = kalcaDuzelt(ham);
    assert.equal(liste.length, ham.length);
    liste.forEach((v, i) => {
      assert.ok(v.elips.kalca[1] <= v.elips.karin[1] - KALCA_PAY, `${v.id}: kalça ${v.elips.kalca[1]} / karın ${v.elips.karin[1]}`);
      // Çevre verisi (seviye bulma) değişmez
      assert.deepEqual(v.cevre, ham[i].cevre);
    });
    // Kalça halkası kiloyla büyür (ölçeklenen eksenler sıçramaz)
    const gen = liste.map((v) => Math.hypot(...v.elips.kalca.slice(3, 6)));
    for (let i = 1; i < gen.length; i++) assert.ok(gen[i] >= gen[i - 1] - 0.3, `${cins}${i}: ${gen[i - 1]} → ${gen[i]}`);
  }
  // Veri hatası gerçekten vardı: e08 ve sonrası düzeltildi, düzgün varyantlar aynen kaldı
  assert.ok(veri.varyantlar.e[8].elips.kalca[1] > veri.varyantlar.e[8].elips.karin[1] - KALCA_PAY);
  assert.equal(kalcaDuzelt(veri.varyantlar.e)[3], veri.varyantlar.e[3]);
});

// İki doğru parçası kesişiyor mu (uç noktada değme sayılmaz)
function kesisir([a, b], [c, d]) {
  const yon = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const d1 = yon(c, d, a), d2 = yon(c, d, b), d3 = yon(a, b, c), d4 = yon(a, b, d);
  return ((d1 > 1e-6 && d2 < -1e-6) || (d1 < -1e-6 && d2 > 1e-6)) && ((d3 > 1e-6 && d4 < -1e-6) || (d3 < -1e-6 && d4 > 1e-6));
}
const parcalar = (yol) => {
  const n = [...yol.matchAll(/[ML]([\d.-]+),([\d.-]+)/g)].map((m) => ({ x: +m[1], y: +m[2] }));
  return n.slice(1).map((p, i) => [n[i], p]);
};
// Kart içi genişlikler: 360, 390 ve 412 px telefonda manken sahnesi
const GENISLIK = [296, 326, 348];
function etiketYollari(cins, p, kare, tum, W) {
  const kam = veri.kamera[cins], liste = kalcaDuzelt(veri.varyantlar[cins]);
  const { imgW, imgH, ox, oy, H } = sahneOlcusu(kam, W);
  const sut = sutunlar(tum, arkaMi(kam, kare));
  const yollar = [];
  for (const sol of [true, false]) {
    const l = (sol ? sut.sol : sut.sag).map((b) => { const y = elipsYolu(kam, elipsKaris(liste, p, b), kare, imgW, imgH, ox, oy); return { b, ankor: sol ? y.sol : y.sag }; });
    for (const [e, sira, uc] of etiketYerlesimi(l, H, { kenar: sol ? ETIKET_SUTUN : W - ETIKET_SUTUN, sol })) yollar.push({ b: e.b, yol: etiketCizgisi(e.ankor, e.y, sol ? ETIKET_SUTUN : W - ETIKET_SUTUN, sol, sira, uc), ankor: e.ankor, y: e.y });
  }
  return yollar;
}

test('C21: Temel 4 görünümünde etiket çizgileri hiçbir varyant, açı ve genişlikte kesişmez; Bel ile Kalça ayrı hizada', () => {
  for (const cins of ['e', 'k']) for (const W of GENISLIK) for (let p = 0; p <= 15; p += 0.5) for (let kare = 0; kare < 12; kare++) {
    const y = etiketYollari(cins, p, kare, false, W);
    for (let i = 0; i < y.length; i++) for (let j = i + 1; j < y.length; j++) {
      for (const a of parcalar(y[i].yol)) for (const b of parcalar(y[j].yol)) assert.ok(!kesisir(a, b), `${cins} p=${p} kare=${kare} W=${W}: ${y[i].b} × ${y[j].b}`);
    }
    if (kare === 0) {
      const bel = y.find((x) => x.b === 'bel'), kalca = y.find((x) => x.b === 'kalca');
      // Kalça çizgisi bel hizasında değil, kalçanın en geniş yerinde başlar (bel halkasından belirgin aşağıda)
      assert.ok(kalca.ankor.y - bel.ankor.y >= 0.04 * sahneOlcusu(veri.kamera[cins], W).H, `${cins} p=${p} W=${W}: bel ${bel.ankor.y.toFixed(1)}, kalça ${kalca.ankor.y.toFixed(1)}`);
    }
  }
});

test('C21: Tümü görünümünde de etiket çizgileri kesişmez (ön, yan ve arka görünüm)', () => {
  for (const cins of ['e', 'k']) for (const W of GENISLIK) for (let p = 0; p <= 15; p += 1) for (let kare = 0; kare < 12; kare++) {
    const y = etiketYollari(cins, p, kare, true, W);
    for (let i = 0; i < y.length; i++) for (let j = i + 1; j < y.length; j++) {
      for (const a of parcalar(y[i].yol)) for (const b of parcalar(y[j].yol)) assert.ok(!kesisir(a, b), `${cins} p=${p} kare=${kare} W=${W}: ${y[i].b} × ${y[j].b}`);
    }
  }
});
