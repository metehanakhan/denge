// Türkiye turunun haritasındaki göller. Kıyılar bu proje için elle girildi (boylam, enlem; bilinen koy, burun ve kasabaların yerinden), ölçü verisi değildir.
// Göl, ilin kabartmasında açılmış bir oyuktur: içinden denizin rengi görünür, kuzey kıyısının altında toprağın kesiti durur (js/turkiyeHarita.js zeminIc ile aynı bakış).
import { nokta } from './turkiyeIller.js';
import { rastgele } from './turkiyeCizim.js';

// ad: { b: bölge (kesitin rengi), n: sınıf (1 büyük, 2 orta, 3 küçük), il: üstündeki iller, k: kıyı }
export const GOLLER = {
  van: { b: 'dog', n: 1, il: [65, 13], k: [42.28, 38.5, 42.33, 38.58, 42.4, 38.66, 42.47, 38.74, 42.58, 38.755, 42.67, 38.785, 42.76, 38.79, 42.86, 38.835, 42.97, 38.85, 43.04, 38.9, 43.12, 38.955, 43.24, 38.985, 43.33, 39.0, 43.42, 38.985, 43.52, 38.995, 43.6, 38.97, 43.645, 38.92, 43.6, 38.875, 43.5, 38.865, 43.43, 38.825, 43.37, 38.785, 43.4, 38.73, 43.36, 38.685, 43.29, 38.655, 43.27, 38.6, 43.31, 38.545, 43.295, 38.48, 43.24, 38.43, 43.18, 38.37, 43.1, 38.315, 43.0, 38.32, 42.93, 38.355, 42.9, 38.42, 42.84, 38.43, 42.78, 38.375, 42.68, 38.37, 42.6, 38.41, 42.52, 38.43, 42.44, 38.415, 42.37, 38.45] },
  tuz: { b: 'ic', n: 1, tuz: 1, il: [6, 42, 68], k: [33.33, 39.07, 33.4, 39.05, 33.44, 38.99, 33.51, 38.95, 33.5, 38.88, 33.47, 38.82, 33.53, 38.77, 33.6, 38.71, 33.63, 38.62, 33.59, 38.53, 33.5, 38.47, 33.4, 38.46, 33.32, 38.5, 33.25, 38.56, 33.15, 38.575, 33.1, 38.65, 33.13, 38.73, 33.2, 38.78, 33.17, 38.86, 33.22, 38.94, 33.26, 39.02] },
  beysehir: { b: 'akd', n: 1, il: [42, 32], k: [31.35, 37.965, 31.43, 37.965, 31.49, 37.92, 31.51, 37.86, 31.57, 37.81, 31.65, 37.765, 31.72, 37.7, 31.7, 37.64, 31.62, 37.6, 31.54, 37.585, 31.47, 37.62, 31.43, 37.675, 31.42, 37.735, 31.37, 37.79, 31.32, 37.85, 31.3, 37.92] },
  egirdir: { b: 'akd', n: 1, il: [32], k: [30.74, 38.24, 30.8, 38.28, 30.9, 38.275, 30.965, 38.225, 30.95, 38.165, 30.905, 38.125, 30.9, 38.085, 30.93, 38.04, 30.95, 37.98, 30.93, 37.915, 30.87, 37.87, 30.825, 37.885, 30.795, 37.94, 30.78, 38.0, 30.8, 38.055, 30.815, 38.095, 30.81, 38.14, 30.765, 38.18] },
  burdur: { b: 'akd', n: 2, il: [15, 32], k: [30.31, 37.835, 30.335, 37.79, 30.28, 37.74, 30.22, 37.69, 30.15, 37.645, 30.08, 37.62, 30.045, 37.65, 30.09, 37.705, 30.15, 37.76, 30.21, 37.805, 30.26, 37.84] },
  iznik: { b: 'mar', n: 2, il: [16], k: [29.38, 40.435, 29.44, 40.47, 29.53, 40.48, 29.63, 40.475, 29.71, 40.44, 29.68, 40.4, 29.59, 40.385, 29.5, 40.39, 29.42, 40.4] },
  hirfanli: { b: 'ic', n: 2, il: [40, 6, 68], k: [33.5, 39.27, 33.56, 39.29, 33.61, 39.23, 33.67, 39.18, 33.75, 39.13, 33.84, 39.07, 33.93, 39.02, 33.96, 38.97, 33.88, 38.965, 33.79, 39.01, 33.71, 39.05, 33.64, 39.07, 33.59, 39.13, 33.54, 39.19] },
  keban: { b: 'dog', n: 2, il: [23, 62], k: [38.73, 38.82, 38.8, 38.85, 38.87, 38.93, 38.92, 38.98, 38.95, 38.93, 38.93, 38.86, 39.02, 38.82, 39.12, 38.8, 39.22, 38.83, 39.34, 38.8, 39.46, 38.77, 39.6, 38.745, 39.73, 38.735, 39.72, 38.7, 39.58, 38.7, 39.44, 38.715, 39.33, 38.71, 39.22, 38.73, 39.12, 38.71, 39.0, 38.73, 38.9, 38.77, 38.81, 38.785] },
  ataturk: { b: 'gun', n: 2, il: [63, 2], k: [38.3, 37.48, 38.31, 37.54, 38.38, 37.59, 38.36, 37.65, 38.44, 37.68, 38.52, 37.64, 38.6, 37.67, 38.68, 37.73, 38.78, 37.75, 38.87, 37.8, 38.98, 37.82, 38.97, 37.77, 38.87, 37.73, 38.8, 37.67, 38.7, 37.65, 38.67, 37.57, 38.6, 37.52, 38.52, 37.55, 38.46, 37.52, 38.38, 37.48] },
  ulubat: { b: 'mar', n: 3, il: [16], k: [28.46, 40.17, 28.51, 40.21, 28.59, 40.215, 28.68, 40.2, 28.72, 40.165, 28.66, 40.13, 28.57, 40.12, 28.5, 40.135] },
  kus: { b: 'mar', n: 3, il: [10], k: [27.88, 40.19, 27.92, 40.23, 27.99, 40.245, 28.06, 40.21, 28.05, 40.16, 27.98, 40.14, 27.91, 40.15] },
  sapanca: { b: 'mar', n: 3, il: [54, 41], k: [30.17, 40.715, 30.22, 40.735, 30.29, 40.735, 30.35, 40.72, 30.32, 40.695, 30.25, 40.69, 30.19, 40.695] },
  cildir: { b: 'dog', n: 3, il: [75, 36], k: [43.13, 41.07, 43.18, 41.11, 43.25, 41.09, 43.31, 41.05, 43.33, 40.99, 43.28, 40.97, 43.22, 41.0, 43.19, 41.04] },
  hazar: { b: 'dog', n: 3, il: [23], k: [39.27, 38.47, 39.33, 38.5, 39.42, 38.525, 39.52, 38.53, 39.5, 38.495, 39.42, 38.47, 39.33, 38.45] },
};

// Kıyı: noktaların arasından geçen kapalı eğri; aralara küçük girinti çıkıntı girer. Yakınlığa bağlı değildir, yakınlaşınca kıyı oynamaz
const onbellek = new Map();
export function golKiyisi(ad) {
  if (onbellek.has(ad)) return onbellek.get(ad);
  const { k } = GOLLER[ad], p = [], r = rastgele(ad.length * 97 + ad.charCodeAt(1)), q = [];
  for (let i = 0; i < k.length; i += 2) p.push(nokta(k[i], k[i + 1]));
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy), n = Math.max(1, Math.round(m / 9)); q.push(a); for (let j = 1; j < n; j++) { const e = (r() - 0.5) * Math.min(3.4, m * 0.2); q.push([a[0] + (dx * j) / n - (dy / m) * e, a[1] + (dy * j) / n + (dx / m) * e]); } });
  const N = q.length, c = (i) => q[(i + N) % N], f = (v) => v.toFixed(1); let d = `M${f(q[0][0])} ${f(q[0][1])}`;
  for (let i = 0; i < N; i++) { const [a, b, e, g] = [c(i - 1), c(i), c(i + 1), c(i + 2)]; d += `C${f(b[0] + (e[0] - a[0]) / 6)} ${f(b[1] + (e[1] - a[1]) / 6)} ${f(e[0] - (g[0] - b[0]) / 6)} ${f(e[1] - (g[1] - b[1]) / 6)} ${f(e[0])} ${f(e[1])}`; }
  const xs = q.map((a) => a[0]), ys = q.map((a) => a[1]), x = Math.min(...xs), y = Math.min(...ys), o = { d: d + 'Z', p, kutu: [x, y, Math.max(...xs) - x, Math.max(...ys) - y] };
  let alan = 0; q.forEach((a, i) => { const b = c(i + 1); alan += a[0] * b[1] - b[0] * a[1]; }); o.kal = Math.sqrt(Math.abs(alan) / 2) / Math.max(1, Math.max(o.kutu[2], o.kutu[3]) / Math.sqrt(Math.abs(alan) / 2)); // ortalama kalınlık
  onbellek.set(ad, o); return o;
}
export const golIcinde = (o, x, y) => { let ic = false; const q = o.p; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > y !== q[j][1] > y && x < ((q[j][0] - q[i][0]) * (y - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) ic = !ic; return ic; };

// Suyun üstünde seyrek dalga çizgileri; yalnız yakından, büyük göllerde
function dalgalar(o, u) {
  const ara = 30 * u, [x0, y0, w, h] = o.kutu, b = 4.4 * u, f = (v) => v.toFixed(1), l = [];
  for (let y = Math.floor(y0 / (ara / 2)); y * (ara / 2) < y0 + h; y++) for (let x = Math.floor(x0 / ara) + (y % 2 ? 0.5 : 0); x * ara < x0 + w; x++) {
    const a = x * ara, c = (y * ara) / 2; if ([[-1, -5], [3, -5], [-1, 4], [3, 4], [1, -9]].every(([m, n]) => golIcinde(o, a + b * m, c + n * u))) l.push(`M${f(a)} ${f(c)}q${f(b / 2)} ${f(-b * 0.62)} ${f(b)} 0t${f(b)} 0`);
  }
  return l.join('');
}
/** Bu yakınlıkta görünen göller: küçükler ancak yaklaşınca çıkar, uzaktan nokta gibi durmasın */
export const gorunenGoller = (u) => Object.keys(GOLLER).filter((ad) => u < [99, 6, 3.4][GOLLER[ad].n - 1]);
// Doğru parçası dikdörtgeni kesiyor mu
const keser = ([ax, ay], [bx, by], [x, y, w, h]) => { let a = 0, b = 1; for (const [p, q] of [[ax - bx, ax - x], [bx - ax, x + w - ax], [ay - by, ay - y], [by - ay, y + h - ay]]) { if (!p) { if (q < 0) return false; } else if (p < 0) a = Math.max(a, q / p); else b = Math.min(b, q / p); } return a <= b; };
/** Kutu (x, y, en, boy; 0 × 0: nokta) bu göllerden birine değiyor mu: il adı suya yazılmaz, resim gölü kapatmaz, göle dokunmak ili açmaz */
export const goleDeger = (adlar, k) => adlar.some((ad) => { const o = golKiyisi(ad), [a, b, c, d] = o.kutu; return k[0] <= a + c && k[0] + k[2] >= a && k[1] <= b + d && k[1] + k[3] >= b && (golIcinde(o, k[0], k[1]) || (k[2] > 0 && o.p.some((q, i) => keser(q, o.p[(i + 1) % o.p.length], k)))); });
/** u: bir ekran pikseli kaç harita birimi; kal: ilin kabartma kalınlığı (px); gecilen: yukarı kalkmış iller; goller: gorunenGoller(u); dolu: üstü örtülü yerler */
export function golSvg({ u, kal = 5, gecilen = new Set(), iller = null, goller, icinde = () => true, dolu = [], D }) {
  let o = '';
  for (const ad of goller) {
    const g = GOLLER[ad]; if (iller && !g.il.every((p) => iller.includes(p))) continue; // bölge haritasında kıyısı bölgeden taşan göl çizilmez
    const k = golKiyisi(ad), [x, y, w, h] = k.kutu, px = k.kal / u; if (!icinde([x + w / 2, y + h / 2], Math.max(w, h))) continue;
    const ort = dolu.reduce((m, q) => m + Math.max(0, Math.min(x + w, q[0] + q[2]) - Math.max(x, q[0])) * Math.max(0, Math.min(y + h, q[1] + q[3]) - Math.max(y, q[1])), 0) / (w * h); if (g.n > 1 && ort > 0.3) continue; // yarısı yazının ya da resmin altında kalan küçük göl lekeye döner
    const yuk = g.il.filter((p) => gecilen.has(p)).length * 2 >= g.il.length ? -3.4 * u : 0, der = Math.min(kal * 0.8, px * 0.34) * u * (g.tuz ? 0.45 : 1), id = `gl-${ad}-${Math.round(u * 1000)}-${iller ? 'b' : 't'}`, n = (v) => v.toFixed(1), kiyi = [8, 4.4, 1.8].map((e) => Math.min(e, px * [0.52, 0.3, 0.14][[8, 4.4, 1.8].indexOf(e)]) * 2 * u);
    D.push(`<clipPath id="${id}"><path d="${k.d}"/></clipPath>`);
    const su = `<g transform="translate(0 ${n(der)})"><path class="su" d="${k.d}"/>${kiyi.map((e, i) => `<path class="sig s${i}" d="${k.d}" stroke-width="${n(e)}"/>`).join('')}</g>`;
    o += `<g class="tt-gol${g.tuz ? ' tuz' : ''} b-${g.b}"${yuk ? ` transform="translate(0 ${n(yuk)})"` : ''}><g clip-path="url(#${id})"><path class="kesit" d="${k.d}"/>${su}${u < 4.6 && g.n < 3 && !g.tuz ? `<path class="dalga" d="${dalgalar(k, u)}" stroke-width="${n(1.3 * u)}"/>` : ''}</g><path class="kiyi" d="${k.d}" stroke-width="${n((u > 6 ? 0.7 : 1) * u)}"/></g>`;
  }
  return o;
}
