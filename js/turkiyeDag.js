// Türkiye turunun haritasındaki dağlar: her biri kendi yerinde (boylam, enlem) ve kendi biçiminde. Resimleri kendi üretimimiz: tools/daglar/ciz.py
// n: 1 uzaktan da görünür, 2 yaklaşınca; il: üstünde durduğu iller (resimleri dağın yanına kayar); k: boy katsayısı; o: resmin eni, boyu, dibin yeri (px); dogu: resmin aşamayacağı sınır (harita birimi); kuz: şehri dağın kuzeyinde kalan il; ust: sıra dağın kuzeybatısında kalan iller
import { nokta } from './turkiyeIller.js';
export const DAGLAR = {
  agri: { b: 44.3, e: 39.68, n: 1, il: [76, 4], k: 0.95, o: [80.3, 49.7, 42.2, 34.1], dogu: 3512 },
  erciyes: { b: 35.45, e: 38.53, n: 1, il: [38], k: 1, o: [77.0, 46.7, 38.8, 30.8] },
  suphan: { b: 42.83, e: 38.985, n: 1, il: [13, 49, 65, 4], k: 0.86, o: [66.0, 38.7, 32.9, 23.8] },
  kackar: { b: 41.18, e: 40.8, n: 1, il: [53, 8, 25], k: 0.84, o: [93.0, 28.3, 45.7, 19.1] },
  uludag: { b: 29.27, e: 39.89, n: 1, il: [16, 11], kuz: 16, k: 0.95, o: [74.0, 29.0, 37.8, 17.3], oz: [[0.1, 0.3, 0.22, 0.5], [0.32, 0.05, 0.38, 0.77], [0.7, 0.25, 0.2, 0.55]] },
  toros: { b: 34.13, e: 37.3, n: 1, il: [33, 70, 51, 1, 42], ust: [70, 51, 42], k: 1, o: [171.3, 131.0, 85.1, 72.7], us: 0.86, oz: [[0, 0.79, 0.1, 0.17], [0.1, 0.68, 0.1, 0.27], [0.2, 0.61, 0.1, 0.28], [0.3, 0.54, 0.1, 0.31], [0.4, 0.43, 0.1, 0.34], [0.5, 0.38, 0.1, 0.31], [0.6, 0.25, 0.1, 0.38], [0.7, 0.17, 0.1, 0.39], [0.8, 0.03, 0.1, 0.4], [0.9, 0.04, 0.1, 0.26]] },
  cilo: { b: 43.98, e: 37.52, n: 1, il: [30, 73], k: 0.9, o: [67.7, 29.7, 33.3, 20.8] },
  hasan: { b: 34.17, e: 38.14, n: 1, il: [68, 51], k: 0.95, o: [58.7, 30.7, 29.9, 19.2] },
  beydag: { b: 30.12, e: 36.7, n: 2, il: [7], k: 1, o: [60.0, 23.3, 29.2, 14.2] },
  geyik: { b: 32.05, e: 36.93, n: 2, il: [7, 42], k: 0.75, o: [90.3, 25.7, 44.7, 16.0], r: 'toros1' },
  munzur: { b: 39.25, e: 39.42, n: 2, il: [62, 24], k: 0.95, o: [66.0, 22.0, 33.3, 14.4] },
  ilgaz: { b: 33.72, e: 41.06, n: 2, il: [37, 18], k: 0.95, o: [56.7, 19.0, 28.3, 10.4] },
  palandoken: { b: 41.27, e: 39.8, n: 2, il: [25], k: 0.95, o: [58.7, 20.0, 29.6, 11.0] },
};
const boyu = (u, us = 0.72) => Math.min(us > 0.8 ? 1.5 : 1.25, (2.7 / u) ** us); // uzaklaşınca küçülür, haritayla aynı hızda değil: silueti seçilsin
/** Bu yakınlıkta görünen dağlar, kuzeyden güneye: [{ ad, x, y, w, h, X, Y, oz }] (harita birimi; X, Y: resmin sol üstü; oz: kapatılmaması gereken gövdesi, bir ya da birkaç kutu) */
export const gorunenDaglar = (u) => Object.entries(DAGLAR).filter(([, d]) => d.n === 1 || u < 4.6).map(([ad, d]) => {
  const [x, y] = nokta(d.b, d.e), s = boyu(u, d.us) * d.k * u, [w, h, ox, oy] = d.o.map((q) => q * s), X = Math.min(x - ox, d.dogu ? d.dogu - w : 1e9), Y = y - oy;
  return { ad, il: d.il, n: d.n, kuz: d.kuz, ust: d.ust, x, y, w, h, X, Y, oz: (d.oz || [[0.15, 0.02, 0.7, 0.78]]).map(([a, c, g, i]) => [X + w * a, Y + h * c, w * g, h * i]) };
}).sort((a, b) => a.y - b.y);
export const dagResmi = (ad) => `img/dag/${DAGLAR[ad].r || ad}.webp`;
export const dagaDeger = (daglar, [x, y, w, h]) => daglar.some(({ oz }) => oz.some((q) => x < q[0] + q[2] && x + w > q[0] && y < q[1] + q[3] && y + h > q[1]));
export const dagSvg = (d, dy = 0) => `<image class="tt-dag" href="${dagResmi(d.ad)}" x="${d.X.toFixed(1)}" y="${(d.Y + dy).toFixed(1)}" width="${d.w.toFixed(1)}" height="${d.h.toFixed(1)}" preserveAspectRatio="none" decoding="sync"/>`;
/** Resimler önceden iner: harita ilk çizildiğinde dağlar yerinde olur */
let isindi = false; export function dagIsit() { if (isindi) return; isindi = true; for (const ad of Object.keys(DAGLAR)) { const i = new Image(); i.src = dagResmi(ad); } }
