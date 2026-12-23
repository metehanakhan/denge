// Barkod okuyucu (js/barkodOku.js): bilinen numaralar çizilip bulanıklık, gürültü, gölge, eğim ve mürekkep yayılmasıyla okunur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { eanGecerli, goruntuCoz } from '../js/barkodOku.js';

const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const R = L.map((x) => [...x].map((c) => (c === '1' ? '0' : '1')).join('')), G = R.map((x) => [...x].reverse().join(''));
const ILK = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
function moduller(kod) {
  if (kod.length === 8) return '101' + [...kod.slice(0, 4)].map((d) => L[d]).join('') + '01010' + [...kod.slice(4)].map((d) => R[d]).join('') + '101';
  const s = ILK[kod[0]];
  return '101' + [...kod.slice(1, 7)].map((d, i) => (s[i] === 'L' ? L : G)[d]).join('') + '01010' + [...kod.slice(7)].map((d) => R[d]).join('') + '101';
}
let tohum = 7;
const rast = () => { tohum = (tohum * 1103515245 + 12345) % 2147483648; return tohum / 2147483648; };
// modul: çubuk eni (px); bulanik: yarıçap; aci: derece; yayilma: çubuğun kalınlaşması (modül); golge: soldan sağa kararma
function ciz(kod, { W = 640, H = 240, modul = 3, bulanik = 0, gurultu = 0, aci = 0, yayilma = 0, golge = 0, ters = false, dik = false } = {}) {
  const m = moduller(kod), en = m.length * modul, r = (aci * Math.PI) / 180, ic = 6;
  const px = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let t = 0;
    for (let i = 0; i < ic; i++) {
      const dx = x + (i + 0.5) / ic - W / 2, dy = y - H / 2;
      let u = (dx * Math.cos(r) + dy * Math.sin(r) + en / 2) / modul; const v = -dx * Math.sin(r) + dy * Math.cos(r);
      if (ters) u = m.length - u;
      const koyu = Math.abs(v) < H * 0.4 && u >= -yayilma && u < m.length + yayilma && [u, u - yayilma, u + yayilma].some((q) => m[Math.floor(q)] === '1');
      t += koyu ? 35 : 225;
    }
    px[y * W + x] = t / ic * (1 - golge * (x / W));
  }
  const q = new Float32Array(px);
  if (bulanik) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let t = 0, n = 0; for (let d = -bulanik; d <= bulanik; d++) { const a = bulanik + 1 - Math.abs(d); if (x + d >= 0 && x + d < W) { t += a * px[y * W + x + d]; n += a; } } q[y * W + x] = t / n; }
  const w = dik ? H : W, h = dik ? W : H, data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = q[y * W + x] + (rast() - 0.5) * 2 * gurultu, p = 4 * (dik ? x * w + y : y * w + x); data[p] = data[p + 1] = data[p + 2] = v; data[p + 3] = 255; }
  return { data, width: w, height: h };
}
const denetim = (g) => { const d = [...g].map(Number).reverse(); return g + ((10 - (d.reduce((a, x, i) => a + x * (i % 2 ? 1 : 3), 0) % 10)) % 10); };
const KODLAR = ['869050400000', '869052600123', '400638133393', '004210000526', '978014300723', '590123412345', '123456789012', '777777777777', '300000000000', '5449000', '9638507', '8690504'].map(denetim);

test('denetim basamağı', () => {
  assert.ok(eanGecerli('4006381333931') && eanGecerli('96385074') && !eanGecerli('4006381333932') && !eanGecerli('123'));
});
const HAL = {
  'düz': {}, 'ince çubuk': { modul: 1.7 }, 'bulanık': { bulanik: 2 }, 'büyük ve çok bulanık': { modul: 4, bulanik: 3 }, 'ince ve bulanık': { modul: 2.2, bulanik: 1 }, 'gürültülü': { gurultu: 28 }, 'eğik 8°': { aci: 8 }, 'eğik -14°': { aci: -14 },
  'mürekkep yayılmış': { yayilma: 0.18 }, 'gölgeli': { golge: 0.6 }, 'baş aşağı': { ters: true }, 'dikey': { dik: true }, 'büyük ve hepsi bir arada': { modul: 5, aci: 5, bulanik: 4, gurultu: 14, golge: 0.35, yayilma: 0.1 },
};
for (const [ad, o] of Object.entries(HAL)) test(`okunur: ${ad}`, () => {
  for (const kod of KODLAR) assert.equal(goruntuCoz(ciz(kod, o)), kod, `${ad}: ${kod}`);
});
test('barkod olmayan görüntüde numara uydurmaz', () => {
  let yanlis = 0;
  for (let i = 0; i < 60; i++) {
    const W = 640, H = 200, data = new Uint8ClampedArray(W * H * 4).fill(255), sutun = [];
    for (let x = 0, v = 0; x < W; ) { const n = 1 + Math.floor(rast() * 9); for (let j = 0; j < n && x < W; j++) sutun[x++] = v; v = v ? 0 : 230; } // yazıya, çizgili kumaşa benzer rastgele çubuk
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = 4 * (y * W + x); data[p] = data[p + 1] = data[p + 2] = sutun[x] + (rast() - 0.5) * 20; }
    if (goruntuCoz({ data, width: W, height: H })) yanlis++;
  }
  assert.equal(yanlis, 0);
});
