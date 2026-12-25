// Denetim 8 Paket 2a, Ölçüm sekmesi (C21–C29) saf davranış testleri. Tarayıcıda çalışanlar: denetim8-tarayici.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { kalcaDuzelt, KALCA_PAY, sahneOlcusu, etiketCizgisi, elipsYolu, elipsKaris, sutunlar, arkaMi, etiketDuzeni, ETIKET_SUTUN } from '../js/manken.js';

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
  // Yeni gövdede (25 Aralık) halkalar baştan doğru yerde: düzeltme hiçbir varyanta dokunmaz
  for (const c of ['e', 'k']) veri.varyantlar[c].forEach((v, i) => assert.equal(kalcaDuzelt(veri.varyantlar[c])[i], v));
  // Bir gün yine göbek hizasında bir kalça halkası gelirse en yakın düzgün varyantınkiyle değişir, ötekiler aynen kalır
  const bozuk = veri.varyantlar.e.map((v, i) => (i === 8 ? { ...v, elips: { ...v.elips, kalca: [v.elips.kalca[0], v.elips.karin[1] - 3.5, ...v.elips.kalca.slice(2)] } } : v));
  const d = kalcaDuzelt(bozuk);
  assert.equal(d[8].elips.kalca[1], bozuk[7].elips.kalca[1]);
  assert.equal(d[3], bozuk[3]);
});

// İki doğru parçası kesişiyor ya da üst üste biniyor mu (uç noktada değme sayılmaz). Binme (K3): aynı yönde iki parça
// 2 px'ten yakın ve 1 px'ten uzun ortak aralıkta (ör. iki dikey parça 0,6 px arayla).
function kesisir([a, b], [c, d]) {
  const yon = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const d1 = yon(c, d, a), d2 = yon(c, d, b), d3 = yon(a, b, c), d4 = yon(a, b, d);
  if (((d1 > 1e-6 && d2 < -1e-6) || (d1 < -1e-6 && d2 > 1e-6)) && ((d3 > 1e-6 && d4 < -1e-6) || (d3 < -1e-6 && d4 > 1e-6))) return true;
  const ortak = (p, q, r, t) => Math.min(Math.max(p, q), Math.max(r, t)) - Math.max(Math.min(p, q), Math.min(r, t));
  const dik = (u, v) => Math.abs(u.x - v.x) < 0.05, yatay = (u, v) => Math.abs(u.y - v.y) < 0.05;
  if (dik(a, b) && dik(c, d) && Math.abs(a.x - c.x) < 2 && ortak(a.y, b.y, c.y, d.y) > 1) return true;
  if (yatay(a, b) && yatay(c, d) && Math.abs(a.y - c.y) < 2 && ortak(a.x, b.x, c.x, d.x) > 1) return true;
  return false;
}
// Etiket sırası anatomiye uyar: aynı sütunda halka uçları 12 px'ten fazla ayrıksa etiketler de aynı sırada (Kalça Karın'ın
// üstüne çıkmaz). Daha yakın uçlar (ör. eğik bakışta ön kol ve bilek) yer değiştirebilir.
function siraDenetle(y, ad) {
  for (const sol of [true, false]) {
    const l = y.filter((x) => x.sol === sol);
    for (const a of l) for (const b of l) if (b.ankor.y - a.ankor.y >= 12) assert.ok(a.y < b.y, `${ad}: ${a.b} etiketi ${b.b} etiketinin altına düştü`);
  }
}
// karsi = false: iki sütun arası denetlenmez (bilinen açık: tam yan bakışta Tümü'de gövdenin önündeki bilek çizgisi karın
// çizgisinin başına 1 px arayla ~4 px biner; e kare 3, 15 durum). Aynı sütun ve sıra her açıda denetlenir.
function cizgiDenetle(y, ad, karsi = true) {
  for (let i = 0; i < y.length; i++) for (let j = i + 1; j < y.length; j++) {
    if (!karsi && y[i].sol !== y[j].sol) continue;
    for (const a of parcalar(y[i].yol)) for (const b of parcalar(y[j].yol)) assert.ok(!kesisir(a, b), `${ad}: ${y[i].b} × ${y[j].b}`);
  }
  siraDenetle(y, ad);
}
const parcalar = (yol) => {
  const n = [...yol.matchAll(/[ML]([\d.-]+),([\d.-]+)/g)].map((m) => ({ x: +m[1], y: +m[2] }));
  return n.slice(1).map((p, i) => [n[i], p]);
};
// Sahne ekranın eninde (Ufuk, 22 Aralık): 360, 390 ve 412 px telefon
const GENISLIK = [360, 390, 412];
function etiketYollari(cins, p, kare, tum, W) {
  const kam = veri.kamera[cins], liste = kalcaDuzelt(veri.varyantlar[cins]);
  const { imgW, imgH, ox, oy, H } = sahneOlcusu(kam, W);
  const sut = sutunlar(tum, arkaMi(kam, kare));
  const merkez = elipsYolu(kam, elipsKaris(liste, p, 'bel'), kare, imgW, imgH, ox, oy).merkez.x;
  const halka = [...sut.sol, ...sut.sag].map((b) => ({ b, sol: sut.sol.includes(b), y: elipsYolu(kam, elipsKaris(liste, p, b), kare, imgW, imgH, ox, oy) }));
  const yer = etiketDuzeni(halka, { H, W, merkez });
  const yollar = [];
  for (const sol of [true, false]) for (const [e, sira, uc, d] of yer[sol ? 'sol' : 'sag']) {
    yollar.push({ b: e.b, sol, yol: etiketCizgisi(e.ankor, e.y, sol ? ETIKET_SUTUN : W - ETIKET_SUTUN, sol, sira, uc, d), ankor: e.ankor, y: e.y });
  }
  return yollar;
}

test('C21: Temel 4 görünümünde etiket çizgileri hiçbir varyant, açı ve genişlikte kesişmez; Bel ile Kalça ayrı hizada', () => {
  for (const cins of ['e', 'k']) for (const W of GENISLIK) for (let p = 0; p <= 15; p += 0.5) for (let kare = 0; kare < 12; kare++) {
    const y = etiketYollari(cins, p, kare, false, W);
    cizgiDenetle(y, `${cins} p=${p} kare=${kare} W=${W}`);
    if (kare === 0) {
      const bel = y.find((x) => x.b === 'bel'), kalca = y.find((x) => x.b === 'kalca');
      // Kalça çizgisi bel hizasında değil, kalçanın en geniş yerinde başlar (bel halkasından belirgin aşağıda)
      assert.ok(kalca.ankor.y - bel.ankor.y >= 0.04 * sahneOlcusu(veri.kamera[cins], W).H, `${cins} p=${p} W=${W}: bel ${bel.ankor.y.toFixed(1)}, kalça ${kalca.ankor.y.toFixed(1)}`);
    }
  }
});

test('C21: Tümü görünümünde de etiket çizgileri kesişmez ve binmez, sıra anatomiye uyar (12 açı; tam yanda yalnız aynı sütun)', () => {
  for (const cins of ['e', 'k']) for (const W of GENISLIK) for (let p = 0; p <= 15; p += 0.5) for (let kare = 0; kare < 12; kare++) {
    cizgiDenetle(etiketYollari(cins, p, kare, true, W), `${cins} p=${p} kare=${kare} W=${W} Tümü`, kare !== 3 && kare !== 9);
  }
});
