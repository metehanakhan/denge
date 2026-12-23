// Bahçenin çiçekleri (kendi çizimimiz, SVG): her biri tek büyüme değeriyle (0–8) tohumdan çiçeğe çizilir.
// Ortak yardımcılar js/bahceBitki.js'te. Taç yapraklar üç boyutlu bir halkadan izdüşürülür: kapalı tomurcuk açılırken yapraklar gerçekten döner.
import { y1, kis, ara, kar, rast, karis, D, K, yuv, bez, omurga, duz, serit, yan, RAD, yaprakD, nk, toprak } from './bahceBitki.js';

const YES = { orta: ['#93D07A', '#5DB163', '#37894F', '#246548'], gri: ['#B9D3B4', '#8DB596', '#648F79', '#47705F'], koyu: ['#7CC47A', '#459B5C', '#2C7550', '#1D5642'] };
const kay = (x, y, ic, a = 0, s = 1) => `<g transform="translate(${y1(x)} ${y1(y)})${a ? ` rotate(${y1(a)})` : ''}${s !== 1 ? ` scale(${Math.round(s * 100) / 100})` : ''}">${ic}</g>`;
const op = (v) => `opacity="${Math.round(kis(v) * 100) / 100}"`;

/* Damarlı yaprak: orta damarın ışık alan yanı açık, öbür yanı koyu. pr: en eğrisi, dis: kenar dişi */
const OVAL = (t) => Math.sin(Math.PI * t ** 0.8) ** 0.9, KALP = (t) => (t < 0.12 ? 0.72 + t * 2.2 : 1) * Math.cos((t - 0.14) * 1.8) ** 1.1;
function yaprak(B, x, y, boy, a, { en = 0.3, bk = 0.15, pr = OVAL, dis = 0, n = 6, ton = YES.orta, damar = 4, kat = 0 } = {}) {
  if (boy < 1.2) return '';
  const c = Math.cos(a), s = Math.sin(a), yon = c >= 0 ? 1 : -1, P = (u, v) => [x + c * u * boy - s * v * boy * yon, y + s * u * boy + c * v * boy * yon];
  const o = omurga([P(0, 0), P(0.33, -bk * 0.8), P(0.7, -bk), P(1, bk * 0.7)], dis ? n * 2 : n), W = boy * en;
  const w = (t, i) => W * Math.max(0, pr(t)) * (dis && i % 2 ? 1 - dis : 1) * (t > 0.995 ? 0 : 1);
  const kenar = (sg) => o.map((q, i) => [q.x + q.nx * w(q.t, i) * sg, q.y + q.ny * w(q.t, i) * sg]), orta = o.map((q) => [q.x, q.y]);
  const m = o[Math.floor(o.length / 2)], ust = m.nx * 0.55 - m.ny * 0.8 > 0 ? 1 : -1; // ışığa bakan yan
  const yol = (sg) => `${duz(orta)}${duz(kenar(sg).reverse(), 'L')}Z`, [t0, t1, t2, t3] = ton.map((q) => (kat ? karis(q, '#1C5A46', kat) : q));
  let dm = duz(orta); for (let i = 1; i <= damar; i++) { const q = o[Math.round((i / (damar + 1)) * (o.length - 1))], e = o[Math.min(o.length - 1, Math.round((i / (damar + 1) + 0.16) * (o.length - 1)))]; for (const sg of [1, -1]) dm += `M${y1(q.x)} ${y1(q.y)}L${y1(e.x + e.nx * w(e.t, 0) * 0.72 * sg)} ${y1(e.y + e.ny * w(e.t, 0) * 0.72 * sg)}`; }
  return D(yol(ust), B.g([t0, t1], 1, 0, 0, 1)) + D(yol(-ust), B.g([t2, t3], 1, 0, 0, 1)) + K(dm, B.r(karis(t0, '#FFFFFF', 0.45)), kis(boy * 0.022, 0.35, 0.8), 'opacity=".55"');
}
/* Sap: dört noktalı eğri, sola koyu sağa açık */
function sap(B, p, w0, w1, r = ['#3F8F55', '#86C772']) { const o = omurga(p, 7), w = (t) => kar(w0, w1, t); return D(serit(o, (t) => -w(t), w), B.r(r[0])) + K(yan(o, (t) => w(t) * 0.35), B.r(r[1]), Math.max(0.5, (w0 + w1) * 0.42)); }
const egri = (x, y, k = 0.35) => [[0, 0], [x * 0.1, y * 0.35], [x * (0.45 - k * 0.4), y * 0.72], [x, y]];

/* Üç boyutlu taç halkası. fi: 0 dik (kapalı), 90 yatay (açık), eksi içe katlanmış; e: ne kadar karşıdan bakıldığı */
function halka({ n, r0 = 0, R, w, fi, bukum = 0, e, don = 0, pr = OVAL, kiv = 0, adim = 5, tohum = 1, yay = 0 }) {
  const q = rast(tohum), c = Math.sqrt(1 - e * e), l = [];
  for (let i = 0; i < n; i++) {
    const th = (don + (360 / n) * i + (q() - 0.5) * kiv * 14) * RAD, ct = Math.cos(th), st = Math.sin(th), Ri = R * (1 - q() * kiv * 0.16); let ro = r0, h = 0; const om = [];
    for (let j = 0; j <= adim; j++) { const t = j / adim, f = (fi + bukum * t) * RAD; if (j) { ro += (Ri / adim) * Math.sin(f); h += (Ri / adim) * Math.cos(f); } om.push([ct * ro, st * ro * e - h * c, t]); }
    const yn = (sg) => om.map(([x, y, t], j) => { const v = w * pr(t) * sg * (kiv && j > adim - 2 ? 1 + (q() - 0.5) * kiv * 0.5 : 1); return [x - st * v, y + ct * v * e]; });
    const a = yn(-1), b = yn(1), S = om[adim], O = om[adim - 1], L = Math.hypot(S[0] - O[0], S[1] - O[1]) || 1, by = yay * w * Math.max(0.25, Math.hypot(ct * Math.sin((fi + bukum) * RAD), st * Math.sin((fi + bukum) * RAD) * e - Math.cos((fi + bukum) * RAD) * c));
    const kap = yay ? [0.14, 0.32, 0.5, 0.68, 0.86].map((u) => { const m = by * Math.sin(Math.PI * u) ** 0.6 * (1 + (q() - 0.5) * kiv * 0.9); return [kar(a[adim][0], b[adim][0], u) + ((S[0] - O[0]) / L) * m, kar(a[adim][1], b[adim][1], u) + ((S[1] - O[1]) / L) * m]; }) : [], sag = [...b].reverse();
    l.push({ d: `${duz([...a, ...kap, ...(yay ? sag : [])])}${yay ? '' : duz(sag, 'L')}Z`, v: duz(om.slice(0, adim).map((p) => [p[0], p[1]])), uc: duz([a[adim], ...kap, b[adim]]), z: st, x: ct, om, a, b });
  }
  return l.sort((p, k) => p.z - k.z);
}
const UZUN = (t) => (t < 0.6 ? 0.42 + t : 1.02) * (t > 0.86 ? 1 - ((t - 0.86) / 0.14) ** 2 * 0.62 : 1), GENIS = (t) => 0.22 + Math.sin(Math.min(1, t * 0.86) * Math.PI * 0.62) * 0.9, SIVRI = (t) => Math.sin(Math.PI * (t * 0.86 + 0.14) ** 0.85) ** 0.8;
const top = (l, k = 'd') => l.map((p) => p[k]).join('');

/* Küçük yaprak, birleştirilmiş yollar için: bütünü, ışık alan yarısı, orta damarı */
function ikiYuz(x, y, r, a, en = 0.42) {
  const c = Math.cos(a) * r, s = Math.sin(a) * r, k = s * 0.55 + c * 0.8 > 0 ? 1 : -1, nx = s * en * k, ny = -c * en * k, u = `${y1(x + c)} ${y1(y + s)}`;
  return [yaprakD(x, y, r, a, en), `M${y1(x)} ${y1(y)}Q${y1(x + c * 0.45 + nx)} ${y1(y + s * 0.45 + ny)} ${u}Z`, `M${y1(x)} ${y1(y)}L${y1(x + c * 0.85)} ${y1(y + s * 0.85)}`];
}
/* Çatlayan toprak ve küçük filiz (iki çenek) */
const yatak = (B, b) => toprak(B, b, ara(b, 0.2, 0.7) * (1 - ara(b, 1.4, 2.4)));
function filiz(B, b, { boy = 11, en = 0.5, r = 7.5, ton = YES.orta, sapR = '#A8C97A', bit = [2.4, 3.6] } = {}) {
  const g = ara(b, 0.15, 1.3), k = 1 - ara(b, ...bit); if (g <= 0 || k <= 0) return '';
  const h = boy * g, a = kar(-1.4, -0.4, ara(b, 0.4, 1.4)), R = r * kar(0.3, 1, ara(b, 0.3, 1.3)) * k;
  return K(`M0 0Q1.500 ${y1(-h * 0.5)} 0 ${y1(-h)}`, B.r(sapR), 1.7, op(k)) + yaprak(B, 0.2, -h, R, a, { en, bk: 0.1, ton, damar: 0, n: 5 }) + yaprak(B, -0.2, -h, R, Math.PI - a, { en, bk: 0.1, ton, damar: 0, n: 5 });
}
/* Toprağa serpilmiş küçük tohumlar: ilk bakımla gömülür */
const tohumlar = (B, b, renk, r = 1.5, uz = 1.5) => { const k = 1 - ara(b, 0.1, 0.8); return k <= 0 ? '' : D([[-8, -4, 20], [-3, -6.4, -30], [2.4, -4.2, 60], [7, -5.8, 10], [-1.4, -2.4, 80], [5, -2.4, -20]].map(([x, y, a]) => yaprakD(x, y + (1 - k) * 2, r * uz * 2, a * RAD, 0.62)).join(''), B.g([karis(renk, '#FFFFFF', 0.35), renk]), op(k)) + K('M-7 -4.600l1.600 0.500M3 -4.600l0.800 1.200M7.600 -6l1.600 0.300', '#fff', 0.5, op(k * 0.6)); };
/* Toprağa dikilen dal: ucu eğik kesik, gözleri var */
const dikilen = (B, b, r, boy = 26) => { const o = omurga([[0, 1], [0.6, -boy * 0.3], [-0.6, -boy * 0.7], [0.4, -boy]], 5); return D(serit(o, () => -2.1, () => 2.1), B.g(r, 0, 0, 1, 0)) + D(`M-2.100 ${-boy + 0.6}L2.700 ${-boy - 1.8}L2.500 ${-boy + 0.8}Q0.400 ${-boy + 2} -2.100 ${-boy + 0.6}Z`, B.r('#E9DDB0')) + D(yuv(-2.3, -boy * 0.62, 1.2, 1.7) + yuv(2.4, -boy * 0.36, 1.2, 1.7) + yuv(2.2, -boy * 0.84, 1.2, 1.6), B.r(r[1])); };

/* ---------- Papatya ---------- */
const PAP_YAPRAK = (t) => 0.16 + 0.95 * ara(t, 0.35, 0.72) * (1 - ara(t, 0.86, 1.02) * 0.75);
function papatyaCicek(B, x, y, R, o, bas, aci, e1, th) { // bas: tomurcuğun boyu, o: açılma
  const e = kar(0.16, e1, ara(o, 0.15, 1)), rd = R * 0.33 * kar(0.8, 1, o), fi = kar(6, 96, o), L = R * kar(0.36, 0.72, ara(o, 0, 0.8)), ac = o > 0.02 ? halka({ n: 19, r0: rd * 0.82, R: L, w: R * 0.115, fi, bukum: kar(-10, 12, o), e, pr: UZUN, kiv: 0.5, adim: 3, tohum: th }) : [], c = Math.sqrt(1 - e * e);
  const arka = ac.filter((p) => p.z < 0), on = ac.filter((p) => p.z >= 0), kapali = fi < 62, beyaz = (l) => D(top(l.filter((_, i) => i % 2)), B.g(['#E9ECF8', '#CBD2EA'], 1, 0, 0, 1)) + D(top(l.filter((_, i) => i % 2 === 0)), B.g(['#FFFFFF', '#F3F4FB', '#D9DEF0'], 1, 0, 0, 1)) + K(top(l, 'v'), B.r('#B9C1DE'), 0.35, 'opacity=".7"');
  const canak = D(`M${y1(-rd * 1.05)} ${y1(-rd * 0.1)}C${y1(-rd * 1.1)} ${y1(rd * 1.15)} ${y1(rd * 1.1)} ${y1(rd * 1.15)} ${y1(rd * 1.05)} ${y1(-rd * 0.1)}Z`, B.g(['#8CC97A', '#3F8F55'], 1, 0, 0, 1));
  const gobek = o > 0.12 ? D(yuv(0, -c * rd * 0.3, rd, rd * Math.max(0.45, e)), B.g(['#FFD84D', '#F6AE22', '#D98412'], 0.8, 0, 0.2, 1)) + K(Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, u = Math.sqrt((i + 0.5) / 16) * rd * 0.82; return nk(Math.cos(a) * u, -c * rd * 0.3 + Math.sin(a) * u * Math.max(0.45, e)); }).join(''), B.r('#FFF0A0'), rd * 0.17) : '';
  // Kapalı tomurcuk: yeşil çanağın ağzından beyaz uçlar görünür
  const tom = o <= 0.12 ? D(yuv(0, -rd * 0.25, rd * 1.05, rd), B.g(['#A4D888', '#5DAE62', '#37854C'], 0.8, 0, 0.2, 1)) + K([-0.6, -0.2, 0.2, 0.6].map((k) => `M${y1(rd * k * 0.6)} ${y1(rd * 0.7)}Q${y1(rd * k * 1.5)} ${y1(-rd * 0.2)} ${y1(rd * k)} ${y1(-rd * 0.85)}`).join(''), B.r('#D5F0B4'), 0.45, 'opacity=".7"') : '';
  return kay(x, y, kapali ? beyaz(arka) + gobek + canak + tom + beyaz(on) + (o > 0.12 ? '' : '') : canak + beyaz(ac) + gobek, aci, bas);
}
export function papatya(B, b) {
  const t = yatak(B, b), Y = [[-1.02, 23, 2.2], [-2.12, 23, 2.4], [-0.52, 26, 0.9], [-2.66, 27, 0.8], [-0.12, 26, 1.7], [-3.04, 26, 1.5], [0.12, 17, 2.7], [-3.28, 17, 2.9]];
  const S = [[-9, -84, 13.5, 0.7, 4, -6, 0.55], [3, -70, 17.5, 0, 9, 4, 0.72], [-24, -58, 14.5, 0.35, 3, -14, 0.66], [25, -55, 14.5, 0.5, 5, 14, 0.62], [-37, -33, 11.5, 1, 2, -20, 0.6], [38, -31, 11, 1.2, 8, 20, 0.58]];
  let sp = '', cc = '';
  for (const [x, y, R, gec, th, aci, e] of S) { const g = ara(b, 3 + gec * 0.6, 6.9), var0 = ara(b, 3 + gec * 0.5, 3.8 + gec * 0.5); if (var0 < 0.03) continue; const h = kar(0.3, 1, g) * var0, p = egri(x * kar(0.55, 1, g), y * h); sp += sap(B, p, 1.15, 0.85); cc += papatyaCicek(B, p[3][0], p[3][1], R, ara(b, 5.5 + gec * 0.3, 7.75 + gec * 0.18), kar(0.5, 1, ara(b, 3.6, 6.4)), aci * g, e, th); }
  const yp = (l) => l.map(([a, r, d]) => yaprak(B, 0, -0.5, r * kar(0.3, 1, ara(b, d, d + 2.4)) * ara(b, d, d + 0.8), kar(-1.571, a, kar(0.35, 1, ara(b, d, d + 2.2))), { en: 0.19, bk: 0.24, pr: PAP_YAPRAK, dis: 0.4, n: 5, damar: 0 })).join('');
  const kucuk = S.slice(1, 4).map(([x, y], i) => { const g = ara(b, 4.4, 6.6), p = egri(x, y * kar(0.3, 1, ara(b, 3, 6.9))), [px, py] = bez(p, 0.42 + i * 0.08); return yaprak(B, px, py, 9 * g, i === 1 ? -2.6 : -0.6, { en: 0.17, damar: 0, n: 4 }); }).join('');
  return t.arka + tohumlar(B, b, '#B79A6B', 1.3) + yp(Y.slice(0, 2)) + sp + kucuk + yp(Y.slice(2)) + filiz(B, b, { boy: 8, r: 6 }) + cc + t.on;
}

/* ---------- Lavanta: gümüşi ince yapraklar, dik saplarda halka halka başaklar ---------- */
export function lavanta(B, b) {
  const t = yatak(B, b), q = rast(31), yA = ['', '', ''], n = 40, sp = ['', ''], M = ['', '', '', ''], ac = ['', ''], ye = ['', ''];
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, z = q(), dog = 0.7 + ((i * 17) % n) / n * 2.6, g = ara(b, dog, dog + 1.6), a = -1.571 + u * 1.15 + (q() - 0.5) * 0.25, boy = kar(20, 32, z) * g * kar(0.62, 1, ara(b, 2, 5.4)); if (g < 0.03) continue; yA[z < 0.36 ? 2 : u + z > 0.75 ? 0 : 1] += yaprakD(u * 7, -0.5 - (1 - Math.abs(u)) * 1.5, boy, a, 0.085); }
  const mor = ara(b, 5.1, 6.4), S = Array.from({ length: 13 }, (_, i) => { const u = (((i * 4) % 13) + 0.5) / 13 * 2 - 1; return { u, h: kar(80, 58, Math.abs(u)) + (q() - 0.5) * 16, g: q() * 0.7 }; }).sort((x, y) => y.h - x.h);
  for (const { u, h, g } of S) {
    const v = ara(b, 3.7 + g * 0.6, 7), v0 = ara(b, 4 + g * 0.5, 4.9 + g * 0.4); if (v0 < 0.04) continue;
    const H = h * kar(0.35, 1, v) * kar(0.45, 1, v0), x = u * 39 * kar(0.4, 1, v), p = [[u * 5, -1], [u * 9, -H * 0.4], [x * 0.75, -H * 0.76], [x, -H]], on = g < 0.4 ? 1 : 0, bu = 24 * kar(0.45, 1, ara(b, 4.6, 7.4)) * v0, yn = Math.atan2(p[3][1] - p[2][1], p[3][0] - p[2][0]), c = Math.cos(yn), s = Math.sin(yn);
    sp[on] += `M${y1(p[0][0])} ${y1(p[0][1])}C${p.slice(1).map((w) => `${y1(w[0])} ${y1(w[1])}`).join(' ')}`;
    for (let j = 0; j < 7; j++) { const r = j / 6, e = kar(3.9, 1.9, r) * kar(0.6, 1, ara(b, 4.8, 7)), m = j === 0 ? -5 : 0, X = x + c * (bu * r + m), Y = -H + s * (bu * r + m), yol = [-0.95, 0, 0.95].map((k) => { const a = yn + k * 1.05; return yaprakD(X - s * k * 0.8, Y + c * k * 0.8, e * 1.75, a, 0.5); });
      const isik = (u * 0.5 + r * 0.4 + (on ? 0.25 : -0.1)); yol.forEach((d, k) => { M[kis(Math.round(1.6 - isik * 1.2 - (k - 1) * 0.8), 0, 3)] += d; });
      const o = ara(b, 6.3 + r * 0.7, 7.3 + r * 0.7); if (o > 0.1) for (const k of [-0.7, 0.6]) { const a = yn + k * 1.35, d = e * 1.55; ac[k > 0 ? 0 : 1] += [0, 1, 2].map((w) => nk(X + Math.cos(a) * d + Math.cos(w * 2.1 + j) * 0.75 * o, Y + Math.sin(a) * d + Math.sin(w * 2.1 + j) * 0.75 * o)).join(''); } }
  }
  const mr = ['#B79CF2', '#9373E0', '#7552C6', '#573A9E'], ys = ['#B5CFA6', '#93B78F', '#739C7D', '#567F69'];
  return t.arka + tohumlar(B, b, '#5B4636', 1.1, 1.3) + D(yA[2], B.g(['#7FA28C', '#4F7766'])) + K(sp[0], B.r('#6E9B80'), 1.15) + D(yA[1], B.g(['#A9C7AC', '#6F987F'])) + K(sp[1], B.r('#8FB88F'), 1.25) + D(yA[0], B.g(['#D3E5CB', '#94B99A'])) + filiz(B, b, { boy: 8, r: 5, ton: YES.gri })
    + [3, 2, 1, 0].map((i) => D(M[i], B.r(karis(ys[i], mr[i], mor)))).join('') + K(ac[1], B.r('#A98BF0'), 1.5) + K(ac[0], B.r('#D3C0FF'), 1.5) + t.on;
}

/* ---------- Ayçiçeği: kalın tüylü gövde, kalp yapraklar, içe katlı yeşil tomurcuk güneş gibi açılır ---------- */
export function aycicegi(B, b) {
  const t = yatak(B, b), u = ara(b, 1.2, 7), h = kar(9, 96, u) * ara(b, 0.3, 1.4), g = ara(b, 1, 7), p = [[0, 0], [2.4 * g, -h * 0.34], [-3.4 * g, -h * 0.7], [1.5 * g, -h]], w = kar(0.9, 3, g), o = omurga(p, 8);
  const govde = b < 0.3 ? '' : D(serit(o, (k) => -w * kar(1.15, 0.8, k), (k) => w * kar(1.15, 0.8, k)), B.g(['#4C9A56', '#6CB765', '#A3D67C'], 0, 0, 1, 0)) + (b > 3.5 ? K(o.slice(1, 8).map((q, i) => [-1, 1].map((s) => `M${y1(q.x + q.nx * w * s)} ${y1(q.y)}l${s * 1.6} ${i % 2 ? -1.1 : -0.6}`).join('')).join(''), B.r('#CDE9B0'), 0.45, op(ara(b, 3.5, 5) * 0.8)) : '');
  const Y = [[0.24, 1, 31, 1, 0.05], [0.34, -1, 33, 1.2, 0.1], [0.47, 1, 32, 2, -0.05], [0.57, -1, 31, 2.3, 0], [0.68, 1, 27, 3, -0.2], [0.77, -1, 25, 3.3, -0.15], [0.9, 1, 17, 3.8, -0.4], [0.93, -1, 15, 4, -0.45]];
  const yp = Y.map(([k, s, r, d, e]) => { const v = ara(b, d, d + 2.6); if (v < 0.02) return ''; const [x, y] = bez(p, k), a = kar(-1.1, e, ara(b, d + 0.4, d + 3)), bo = r * v, sp = 5 * v, X = x + s * Math.cos(a) * sp, Y0 = y + Math.sin(a) * sp; return K(`M${y1(x)} ${y1(y)}L${y1(X)} ${y1(Y0)}`, B.r('#6CB765'), 1.3) + yaprak(B, X, Y0, bo, s > 0 ? a : Math.PI - a, { en: 0.38, bk: 0.2, pr: KALP, dis: 0.09, n: 5, damar: 3 }); });
  // Baş: tomurcukta çanak yaprakları göbeğin üstüne katlıdır; açıldıkça dışa döner
  const bas = ara(b, 4.1, 7.2), cek = 1 - ara(b, 0.1, 0.9); let cic = '';
  if (bas > 0.02) {
    const ac = ara(b, 5.55, 7.85), sari = ara(b, 5.3, 5.95), rd = kar(5, 14.5, bas), e = 0.93, T = [[0, 28.5, 5.2, 3], [10, 25.5, 5, 8]].map(([d, R, wd, th]) => halka({ n: 18, r0: rd * kar(1, 0.84, ac), R: kar(rd * 0.9, R, ac), w: wd * kar(0.42, 1, ac), fi: kar(-84, 93, ac), bukum: kar(-20, 10, ac), e, don: d, pr: SIVRI, kiv: 0.7, tohum: th }));
    const can = halka({ n: 13, r0: rd * 0.96, R: rd * kar(0.98, 0.95, ac), w: rd * 0.24, fi: kar(-84, 96, ara(b, 5, 6.9)), e, pr: SIVRI, kiv: 0.5, tohum: 5 });
    const gob = D(yuv(0, 0, rd, rd * e), B.g(['#8A5426', '#5B3018', '#3A1C10'], 0.7, 0, 0.3, 1)) + (sari > 0.02 ? [['#F0B83A', 0.8, 1, 1.5], ['#B5702B', 0.5, 0.8, 1.35], ['#7FA04A', 0, 0.42, 1.2]].map(([c, a, z, k]) => K(Array.from({ length: 110 }, (_, i) => [i, Math.sqrt((i + 0.5) / 110)]).filter(([, v]) => v >= a && v < z).map(([i, v]) => nk(Math.cos(i * 2.39996) * v * rd * 0.94, Math.sin(i * 2.39996) * v * rd * 0.94 * e)).join(''), B.r(c), k * (rd / 14.5), op(sari))).join('') : '');
    const tac = (l, r) => D(top(l), B.g(r, 1, 0, 0, 1)) + K(top(l, 'v'), B.r('#E08A12'), 0.45, 'opacity=".55"'), canak = (l) => D(top(l), B.g(['#A5DB7E', '#5DAE5E', '#2F7F4C'], 1, 0, 0, 1)) + K(top(l, 'v'), B.r('#DDF3BC'), 0.5, 'opacity=".6"');
    const acik = ac > 0.5, yap = sari > 0.02 ? tac(T[0], ['#FFC02E', '#F39A16', '#D87908']) + tac(T[1], ['#FFE56B', '#FFC52E', '#F2A01C']) : '';
    cic = kay(p[3][0], p[3][1] - rd * 0.25, acik ? canak(can) + yap + gob : (ara(b, 5, 6.9) > 0.5 ? canak(can) + gob + yap : gob + yap + canak(can)), 7 * g);
  }
  const cekir = `<g transform="translate(0 ${y1(kar(-5.500, 2, 1 - cek))}) rotate(-24)">${D('M-8.500 0C-7 -4.600 1 -5.600 8.500 0C1 5.600 -7 4.600 -8.500 0Z', B.g(['#4A4350', '#262029']))}${K('M-7 -0.600Q0 -3 7.400 -0.200M-7 0.800Q0 3 7.400 0.300M-6 0H7', B.r('#EFE6D8'), 0.8)}${K('M-3 -3.400Q1 -4.200 4 -2.700', '#fff', 0.8, 'opacity=".5"')}</g>`;
  const ucY = ara(b, 1.4, 2.4) * (1 - ara(b, 4.4, 5.2)), uc = ucY > 0.05 ? [-2.2, -0.95, -1.57].map((a, i) => yaprak(B, p[3][0], p[3][1] + 1, (i === 2 ? 11 : 14) * ucY * kar(0.7, 1, g), a, { en: 0.3, damar: 0, n: 5 })).join('') : '';
  const cen = 1 - ara(b, 2.4, 3.6), cy = -h * 0.55 - 3 * ara(b, 0.3, 1), ca = kar(-1.3, -0.25, ara(b, 0.6, 1.6)), cr = 10.5 * ara(b, 0.3, 1.2) * cen;
  return t.arka + (cek > 0.02 ? `<g ${op(cek * 2)}>${cekir}</g>` : '') + yp.filter((_, i) => i % 2).join('') + govde + yaprak(B, 0.2, cy, cr, ca, { en: 0.34, damar: 0 }) + yaprak(B, -0.2, cy, cr, Math.PI - ca, { en: 0.34, damar: 0 }) + yp.filter((_, i) => i % 2 === 0).join('') + uc + cic + t.on;
}

/* ---------- Gelincik: başı eğik tüylü tomurcuk doğrulur, çatlar, ipek gibi dört yaprak açılır ---------- */
function gelincikCicek(B, x, y, R, o, aci, e1, th) {
  const e = kar(0.2, e1, o), fi = kar(8, 84, o), l = halka({ n: 4, r0: 1, R: R * kar(0.5, 0.8, o), w: R * kar(0.34, 0.68, o), fi, bukum: kar(-26, 6, o), e, don: 45 + th * 7, pr: GENIS, kiv: 0.42, adim: 6, tohum: th, yay: 0.5 }), c = Math.sqrt(1 - e * e);
  const ciz = (p, i) => { const ic = p.om.slice(0, 4), d = duz(ic.map(([X, Y], j) => [X + (p.a[j][0] - X) * 0.62, Y + (p.a[j][1] - Y) * 0.62])) + duz(ic.map(([X, Y], j) => [X + (p.b[j][0] - X) * 0.62, Y + (p.b[j][1] - Y) * 0.62]).reverse(), 'L') + 'Z';
    return D(p.d, B.g(p.z > 0 ? ['#FF7355', '#EF3B2C', '#C81E20'] : ['#E8352B', '#C41E22', '#9C1320'], 0.9, 0, 0.1, 1)) + K([-0.7, -0.35, 0, 0.35, 0.7].map((k) => duz(p.om.slice(1).map(([X, Y], j) => { const yn = k < 0 ? p.a[j + 1] : p.b[j + 1]; return [X + (yn[0] - X) * Math.abs(k), Y + (yn[1] - Y) * Math.abs(k)]; }))).join(''), B.r(p.z > 0 ? '#FFB09A' : '#7E0F1C'), 0.4, 'opacity=".45"') + (o > 0.4 ? D(d, B.r('#2B1220'), op((o - 0.4) * 1.4)) : '') + K(p.uc, B.r('#FFC2AE'), 0.7, 'opacity=".7"'); };
  const goz = o > 0.45 ? (() => { const r = R * 0.17, cy = -c * R * 0.12, n = 22; return K(Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283, u = r * (1.7 + (i % 3) * 0.28); return `M${y1(Math.cos(a) * r * 0.8)} ${y1(cy + Math.sin(a) * r * 0.8 * e)}L${y1(Math.cos(a) * u)} ${y1(cy + Math.sin(a) * u * e - 1)}`; }).join(''), B.r('#3A2130'), 0.45) + K(Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283, u = r * (1.7 + (i % 3) * 0.28); return nk(Math.cos(a) * u, cy + Math.sin(a) * u * e - 1); }).join(''), B.r('#1E121C'), 1.5) + D(yuv(0, cy - 1, r, r * 0.86), B.g(['#C9DF94', '#6E9A55'], 0.8, 0, 0.2, 1)) + K([0, 1, 2, 3, 4, 5].map((i) => `M0 ${y1(cy - 1.6)}L${y1(Math.cos(i * 1.047) * r * 0.8)} ${y1(cy - 1.4 + Math.sin(i * 1.047) * r * 0.6)}`).join(''), B.r('#3F5E3A'), 0.5); })() : '';
  const ar = l.filter((p) => p.z < 0), on = l.filter((p) => p.z >= 0);
  return kay(x, y, ar.map(ciz).join('') + (o > 0.72 ? on.map(ciz).join('') + goz : goz + on.map(ciz).join('')), aci);
}
function gelincikTomurcuk(B, x, y, s, aci, catlak) { // tüylü iki çanak yaprağı; çatlayınca aradan kırmızı görünür
  return kay(x, y, (catlak > 0 ? D('M-3.800 -1C-5 -9 -3 -15.500 0 -17C3.500 -15.500 5 -9 3.800 -1Z', B.g(['#FF6A4C', '#D3242A']), op(catlak * 3)) + K('M-1.500 -3Q-2 -10 -0.500 -15M1.600 -3Q2 -9 1 -14', B.r('#8E1420'), 0.5, op(catlak)) : '')
    + [-1, 1].map((k) => `<g transform="rotate(${y1(k * catlak * 24)})">${D(k < 0 ? 'M0.600 0C-7.500 -1 -7 -12 0.400 -15.500C1 -10 1 -5 0.600 0Z' : 'M-0.600 0C7.500 -1 7 -12 0.200 -15.500C-0.600 -10 -0.800 -5 -0.600 0Z', B.g(k < 0 ? ['#7DBB6C', '#3C8250'] : ['#B5DD8E', '#62AD62']))}${K(Array.from({ length: 6 }, (_, i) => `M${y1(k * (3.6 + Math.sin(i * 0.6) * 1.8))} ${-2 - i * 2}l${y1(k * 1.7)} -0.800`).join(''), B.r('#DFF1CC'), 0.4)}</g>`).join(''), aci, s);
}
export function gelincik(B, b) {
  const t = yatak(B, b), Y = [[-1.15, 29, 2.1], [-2, 27, 2.3], [-0.6, 31, 0.9], [-2.6, 31, 0.8], [-0.15, 27, 1.6], [-3, 27, 1.7], [-1.6, 20, 1.2]], PIN = (t0) => (0.2 + 0.85 * Math.sin(Math.PI * t0 ** 0.7)) * (1 - t0 ** 6);
  const S = [[4, -79, 21, 0, 3, 5, 0.7], [-25, -57, 18, 0.45, 5, -13, 0.66], [28, -51, 16, 0.9, 8, 15, 0.62]], son = [-9, -91, 0, 1.5, 0, 0]; let sp = '', cc = '';
  for (const [x, y, R, gec, th, aci, e] of [son, ...S]) {
    const v0 = ara(b, 3 + gec * 0.5, 3.9 + gec * 0.5), g = ara(b, 3.4 + gec * 0.4, 6.6 + gec * 0.2); if (v0 < 0.03) continue;
    const H = y * kar(0.34, 1, g) * v0, X = x * kar(0.5, 1, g), dik = R ? ara(b, 5.2 + gec * 0.25, 6 + gec * 0.3) : ara(b, 6.6, 9.4), yn = X >= 0 ? 1 : -1, eg = (1 - dik) * v0, p = [[0, 0], [X * 0.1, H * 0.4], [X * 0.55 - yn * eg * 3, H * kar(0.74, 1.13, eg)], [X + yn * eg * 7, H * kar(1, 0.88, eg)]];
    sp += sap(B, p, 1.05, 0.8, ['#5A9E5C', '#A0CC82']) + K(omurga(p, 9).slice(1, 9).map((q, i) => `M${y1(q.x)} ${y1(q.y)}l${i % 2 ? 2 : -2} -0.500`).join(''), B.r('#BFDDA4'), 0.35, 'opacity=".8"');
    const o = R ? ara(b, 6 + gec * 0.35, 7.8 + gec * 0.15) : 0, ct = ara(b, 5.4 + gec * 0.3, 6.1 + gec * 0.3) * (R ? 1 : 0);
    if (o < 0.12) cc += gelincikTomurcuk(B, p[3][0], p[3][1], kar(0.5, 1, ara(b, 3.4, 5.6)) * v0, kar(yn * 168, aci, dik), ct); else cc += gelincikCicek(B, p[3][0], p[3][1], R, kis((o - 0.12) / 0.88), aci, e, th);
  }
  const yp = (l) => l.map(([a, r, d]) => yaprak(B, 0, -0.5, r * kar(0.3, 1, ara(b, d, d + 2.4)) * ara(b, d, d + 0.8), kar(-1.571, a, kar(0.35, 1, ara(b, d, d + 2.2))), { en: 0.3, bk: 0.22, pr: PIN, dis: 0.62, n: 6, damar: 5, ton: ['#A3D193', '#6BB077', '#418A5F', '#2B664D'] })).join('');
  return t.arka + tohumlar(B, b, '#4B3B4A', 0.8, 1.1) + yp(Y.slice(0, 2)) + sp + yp(Y.slice(2)) + filiz(B, b, { boy: 7, r: 5.5, en: 0.3 }) + cc + t.on;
}

/* ---------- Gül: dikilen dal sürgün verir, bileşik yapraklar, dikenler; katmer katmer açılır ---------- */
const GUL = ['#FFB3C6', '#F4668C', '#D7315F', '#A3174A'];
function gulCicek(B, x, y, R, o, aci, th) {
  const e = kar(0.24, 0.6, o), ka = [[5, 1, 0.6, kar(10, 86, o), kar(-24, 26, o), 0], [5, 0.86, 0.55, kar(8, 62, o), kar(-22, 14, o), 36], [5, 0.7, 0.48, kar(5, 40, o), kar(-20, 2, o), 12], [4, 0.54, 0.38, kar(3, 20, o), -14, 50]].map(([n, r, w, fi, bukum, don], i) => halka({ n, r0: 0.8, R: R * r * kar(0.66, 0.84, o), w: R * w * kar(0.62, 1, o), fi, bukum, e, don: don + th * 13, pr: GENIS, kiv: 0.12, adim: 4, tohum: th + i, yay: 0.42 }));
  const ciz = (p, i, on) => { const k = kis(0.18 * i + (on ? 0.02 : 0.24) - p.x * 0.12), c = (q) => { const v = kis(q + k) * 3, n = Math.min(2, Math.floor(v)); return karis(GUL[n], GUL[n + 1], v - n); }; const q5 = (v) => Math.round(v * 8) / 8; return D(p.d, B.g([c(q5(0)), c(q5(0.32)), c(q5(0.66))], 0.8, 0, 0.3, 1)) + K(p.uc, B.r('#FFD6E0'), 0.6, 'opacity=".55"'); };
  let s = ''; ka.forEach((l, i) => { s += l.filter((p) => p.z < 0).map((p) => ciz(p, i, 0)).join(''); });
  const c = Math.sqrt(1 - e * e), cy = -R * 0.42 * c; s += D(yuv(0, cy, R * 0.2, R * 0.24), B.r(GUL[3])) + K(`M${y1(-R * 0.1)} ${y1(cy)}a${y1(R * 0.1)} ${y1(R * 0.08)} 0 1 1 ${y1(R * 0.17)} ${y1(R * 0.05)}`, B.r(GUL[1]), 1);
  [...ka].reverse().forEach((l, i) => { s += l.filter((p) => p.z >= 0).map((p) => ciz(p, 3 - i, 1)).join(''); });
  const can = D([-1, -0.45, 0.45, 1].map((k) => yaprakD(k * 1.4, 1.4, R * kar(0.74, 0.46, o), (90 + k * -kar(112, 74, o)) * RAD, 0.3)).join('') + yuv(0, 1.6, 2.7, 2.4), B.g(['#8CCB74', '#3C8A52']));
  return kay(x, y, o < 0.5 ? s + can : can + s, aci);
}
function gulTomurcuk(B, x, y, s, aci, c) { return kay(x, y, (c > 0 ? D('M-3.600 -3C-4.600 -9 -2.400 -14.500 0.400 -16.500C3 -14 4.800 -9 3.600 -3Z', B.g(['#FFA3BA', '#E0446E', '#B32350'], 0.8, 0, 0.2, 1)) + K('M0.400 -16Q-2 -11 1.600 -5M0.400 -16Q3 -12 2.600 -7', B.r('#FFD0DC'), 0.6, 'opacity=".7"') : '') + D(yuv(0, 0, 3, 2.8), B.r('#4C9A56')) + D(`M-3.400 0C-5.400 -5 -3 ${y1(-kar(13, 9, c))} -0.400 ${y1(-kar(15.5, 12, c))}C0 -8 0.200 -4 0 0Z`, B.g(['#79BC68', '#3C8450'])) + D(`M3.400 0C5.400 -5 3 ${y1(-kar(13, 9, c))} 0.600 ${y1(-kar(15.5, 12, c))}C0.200 -8 -0.200 -4 0 0Z`, B.g(['#B2DE8C', '#5BA95F'])) + (c > 0.3 ? D('M-1.200 0.400Q-2.200 -6 0.200 -10.500Q2.400 -6 1.200 0.400Z', B.g(['#A3D583', '#549F5B'])) : ''), aci, s); }
export function gul(B, b) {
  const t = yatak(B, b), dal = [[-3, -76, 0, 0.4, 0], [-28, -50, 0.5, 2.4, 1], [28, -47, 0.8, 2.8, 1], [15, -72, 1.6, 3.8, 2]], kirmizi = (g) => karis('#C25A55', '#5DAE63', g);
  const Y = [[['', '', '', ''], ['', '', '', '']], [['', '', '', ''], ['', '', '', '']]], yz = (h) => Y[h].map((T, k) => K(T[3], B.r(k ? '#3F8A50' : '#A8564A'), 1.1) + D(T[0], B.g(k ? (h ? ['#3F9558', '#25694A'] : ['#2F7D52', '#1D5642']) : ['#A06A50', '#7E4A42'])) + D(T[1], B.g(k ? (h ? ['#8AD07F', '#4FA763'] : ['#58A868', '#3A8456']) : ['#D2906C', '#A8684E'])) + K(T[2], B.r(k ? '#BFE6A8' : '#E9B08C'), 0.45, 'opacity=".75"')).join('');
  let sp = '', cc = '';
  dal.forEach(([x, y, gec, d, tip], n) => {
    const g = ara(b, d, d + 4), v0 = ara(b, d, d + 0.8); if (v0 < 0.03) return;
    const p0 = tip === 0 ? [0.6, -15] : tip === 1 ? [n === 1 ? -1 : 1, -11] : [1.6, -33], X = p0[0] + (x - p0[0]) * kar(tip === 1 ? 0.1 : 0.4, 1, g), Yy = p0[1] + (y - p0[1]) * kar(0.16, 1, g) * v0, p = [p0, [p0[0] + (X - p0[0]) * 0.2, p0[1] + (Yy - p0[1]) * 0.36], [p0[0] + (X - p0[0]) * 0.85, p0[1] + (Yy - p0[1]) * 0.66], [X, Yy]], gr = ara(b, d + 0.8, d + 2.4);
    if (tip === 2 && b < 3.8) return;
    sp += sap(B, p, kar(1, 1.7, g), kar(0.7, 1, g), [karis('#8E3F3E', '#3B804C', gr), karis('#D98273', '#86C46F', gr)]);
    if (g > 0.3) sp += D(omurga(p, 6).slice(1, 6).map((q, i) => { const s = i % 2 ? 1 : -1; return `M${y1(q.x + s * 1)} ${y1(q.y - 1.2)}l${y1(s * 2.6)} -0.500l${y1(-s * 2.6)} 2.600Z`; }).join(''), B.r('#A8584C'), op(ara(g, 0.3, 0.6)));
    // Bileşik yaprak: bir sapta beş yaprakçık
    const say = tip === 0 ? [[0.16, -1], [0.36, 1], [0.56, -1], [0.74, 1], [0.9, -1]] : tip === 1 ? [[0.3, n === 1 ? -1 : 1], [0.55, n === 1 ? 1 : -1], [0.8, n === 1 ? -1 : 1]] : [[0.4, 1], [0.68, -1]];
    say.forEach(([k, s], i) => { const v = ara(b, d + 0.3 + k * 1.5, d + 2.6 + k * 1.6); if (v < 0.03) return; const [X0, Y0] = bez(p, k), a = kar(-1.3, -0.28 + (i % 2) * 0.16, v), L = kar(5, 21, v) * (tip === 0 ? 1 : 0.88), cx = Math.cos(a) * s, sy = Math.sin(a), h = i % 2 || tip === 2 ? 0 : 1, k0 = ara(b, d + 1.2 + k, d + 3.2 + k) > 0.5 ? 1 : 0, T = Y[h][k0];
      T[3] += `M${y1(X0)} ${y1(Y0)}L${y1(X0 + cx * L)} ${y1(Y0 + sy * L)}`; for (const [u, da, r] of [[0.42, -0.95, 0.44], [0.42, 0.95, 0.44], [0.74, -0.8, 0.52], [0.74, 0.8, 0.52], [1, 0, 0.62]]) { const [tam, yari, orta] = ikiYuz(X0 + cx * L * u, Y0 + sy * L * u, L * r, (s > 0 ? a : Math.PI - a) + da * s, 0.42); T[0] += tam; T[1] += yari; T[2] += orta; } });
    const tv = ara(b, 4.2 + gec * 0.3, 5.2 + gec * 0.3), c = ara(b, 5.1 + gec * 0.2, 6 + gec * 0.25), o = ara(b, 6 + gec * 0.3, 8 + gec * 0.25), R = [20.5, 15.5, 14.5, 12.5][n], ac = [3, -16, 17, 10][n];
    const uy = ara(b, d + 0.6, d + 1.4) * (1 - ara(tv, 0.05, 0.5)); if (uy > 0.05) cc += [-2.3, -0.85, -1.57].map((a) => { const [tm, yr, or] = ikiYuz(X, Yy + 0.8, 7.5 * uy, a); return D(tm, B.g(['#C9785A', '#9A5548'])) + D(yr, B.r('#E09A74')) + K(or, B.r('#F2C49C'), 0.4); }).join('');
    if (tv > 0.05) cc += o > 0.08 ? gulCicek(B, X, Yy, R * kar(0.62, 1, ara(o, 0, 0.6)), kis((o - 0.08) / 0.92), ac * g, n + 2) : gulTomurcuk(B, X, Yy, kar(0.35, 1.05, tv) * (n ? 0.86 : 1), ac * g, c);
  });
  return t.arka + yz(0) + dikilen(B, b, ['#4B7F4A', '#8DBB6A', '#5E9355'], 25) + sp + yz(1) + cc + t.on;
}

/* ---------- Nergis: şerit yapraklar, zarından çıkan tomurcuk, altı sarı yaprak ve turuncu boru ---------- */
function seritYaprak(B, x, x1, y, w, b, d, ton) { const v = ara(b, d, d + 3.4), v0 = ara(b, d, d + 0.7); if (v0 < 0.02) return ''; const h = y * kar(0.2, 1, v) * v0, X = x + (x1 - x) * kar(0.3, 1, v), o = omurga([[x, 0.5], [x + (X - x) * 0.1, h * 0.4], [x + (X - x) * 0.45, h * 0.85], [X, h]], 7), W = w * kar(0.5, 1, v), pr = (t) => W * (1 - t ** 5) * kar(0.85, 1, Math.sin(t * 3)), sg = x1 > x; return D(serit(o, (t) => -pr(t), () => 0), B.g(sg ? [ton[2], ton[3]] : [ton[0], ton[1]])) + D(serit(o, () => -0.1, pr), B.g(sg ? [ton[0], ton[1]] : [ton[2], ton[3]])) + K(yan(o, () => 0), B.r('#DDF1CF'), 0.5, 'opacity=".5"'); }
const NER = { ton: ['#A9D6A0', '#6DB382', '#4A9470', '#2C6B55'] };
function nergisCicek(B, x, y, R, o, aci, th) {
  const e = kar(0.18, 0.93, ara(o, 0.1, 0.9)), l = halka({ n: 6, r0: 1.2, R: R * kar(0.72, 1, o), w: R * kar(0.24, 0.4, o), fi: kar(4, 92, o), bukum: kar(-8, 10, o), e, don: 90 + th * 5, pr: SIVRI, kiv: 0.16, tohum: th });
  const ciz = (p, i) => D(p.d, B.g(i % 2 ? ['#FFF6B8', '#FBE06B', '#E7BC3C'] : ['#FFE988', '#F5CD4B', '#D9A52C'], 1, 0, 0, 1)) + K(p.v, B.r('#D9A22B'), 0.5, 'opacity=".6"');
  const s = [...l].sort((p, q) => (Math.round((Math.atan2(p.z, p.x) / RAD + 360) / 60) % 2) - (Math.round((Math.atan2(q.z, q.x) / RAD + 360) / 60) % 2)).map((p, i) => ciz(p, i < 3 ? 0 : 1)).join('');
  const k = ara(o, 0.35, 0.95), r = R * 0.43 * k, dx = R * 0.07, dy = R * 0.1, fr = (m, a = 0) => { const n = 13, q = []; for (let i = 0; i <= n * 2; i++) { const t = (i / (n * 2)) * 6.283 + a, u = r * m * (i % 2 ? 1.08 : 0.94); q.push([dx + Math.cos(t) * u, dy + Math.sin(t) * u * 0.95]); } return `${duz(q)}Z`; };
  const boru = k > 0.05 ? D(yuv(dx * 0.3, dy * 0.3, r * 0.86, r * 0.84), B.r('#C9790F')) + D(fr(1), B.g(['#FFC247', '#F59318', '#DD6E0C'], 0.9, 0, 0.1, 1)) + D(yuv(dx, dy, r * 0.74, r * 0.7), B.g(['#C9560B', '#EE8418'], 0.9, 0, 0.1, 1)) + D(yuv(dx, dy + r * 0.06, r * 0.42, r * 0.38), B.r('#9A3F0A'), 'opacity=".7"') + K([0, 1, 2, 3, 4].map((i) => nk(dx + Math.cos(i * 1.257) * r * 0.24, dy + Math.sin(i * 1.257) * r * 0.22)).join('') + nk(dx, dy), B.r('#FFE27A'), r * 0.2) + K(Array.from({ length: 13 }, (_, i) => { const t = i * 0.4833 + 0.2; return `M${y1(dx + Math.cos(t) * r * 0.76)} ${y1(dy + Math.sin(t) * r * 0.72)}L${y1(dx + Math.cos(t) * r * 0.93)} ${y1(dy + Math.sin(t) * r * 0.88)}`; }).join(''), B.r('#FFE08A'), 0.45, 'opacity=".7"') : '';
  return kay(x, y, s + boru, aci);
}
export function nergis(B, b) {
  const t = yatak(B, b), q = ara(b, 0, 1.1), sg = q >= 0.95 ? '' : `<g ${op(1 - ara(q, 0.55, 0.9))} transform="translate(0 ${y1(kar(-1, 5, q))}) scale(${y1(kar(1, 0.4, q))})">${D('M-9 -4C-9.500 2 -4 4 0 4C4 4 9.500 2 9 -4C8.500 -9.500 3.400 -10.500 2.400 -19L-1.800 -19.500C-3 -10.500 -8.500 -9.500 -9 -4Z', B.g(['#E9CDA0', '#C49A67', '#8E6238'], 0.8, 0, 0.2, 1))}${K('M-0.800 -18C-2 -10 -6 -7 -5.500 1M0.400 -18C0 -10 -0.400 -5 0 3M1.400 -18C2.500 -10 6.500 -7 5.500 1', B.r('#7A512E'), 0.55, 'opacity=".6"')}${K('M4.600 -8C7 -6 7.600 -4 7 -1.500', B.r('#FFF0D0'), 1.1, 'opacity=".8"')}${D('M-1.600 -18.500L-1.200 -24L0.200 -20.500L1.600 -24.500L2.200 -18.500Z', B.r('#A9C878'))}</g>`;
  const Y = [[-3, -15, -62, 3.1, 1.1], [3, 17, -58, 3, 1.4], [0, 4, -66, 3.2, 1.9], [-4, -31, -49, 3, 0.4], [4, 33, -46, 3, 0.7], [-1, -23, -36, 2.7, 2.3], [2, 24, -31, 2.6, 2.7]], yp = Y.map((l) => seritYaprak(B, l[0], l[1], l[2], l[3], b, l[4], NER.ton));
  let sp = '', cc = '';
  for (const [x, y, R, gec, aci, th] of [[5, -80, 21, 0, -4, 1], [-22, -64, 18, 0.5, -10, 2], [27, -58, 16.5, 0.9, 12, 3]]) {
    const v0 = ara(b, 3 + gec * 0.5, 3.9 + gec * 0.5), g = ara(b, 3.3 + gec * 0.4, 6.8); if (v0 < 0.03) continue;
    const H = y * kar(0.42, 1, g) * v0, X = x * kar(0.35, 1, g), eg = ara(b, 5.2 + gec * 0.2, 6.6 + gec * 0.2), yn = x >= 0 ? 1 : -1, o = ara(b, 6 + gec * 0.3, 7.9 + gec * 0.12), sar = ara(b, 5.2 + gec * 0.2, 6.1 + gec * 0.2), p = egri(X, H, 0.2), boy = R * 0.86 * kar(0.55, 1, ara(b, 3.4, 6)), ba = kar(0, yn * 34, eg);
    sp += sap(B, p, 1.5, 1.2, ['#4A9470', '#9BD092']);
    const uX = X + yn * eg * 2, uY = H - 1; // zar ve boyun
    cc += D(`M${y1(X - 1.5)} ${y1(H + 1)}Q${y1(X - yn * 3.5)} ${y1(H - 7)} ${y1(X - yn * 5 * kar(0.2, 1, eg))} ${y1(H - 12)}Q${y1(X + yn * 1.5)} ${y1(H - 7)} ${y1(X + 1.5)} ${y1(H + 1)}Z`, B.g(['#D9C39A', '#A98B5E']), 'opacity=".9"');
    if (o < 0.1) cc += kay(uX, uY, D(`M-2 0C${y1(-boy * 0.3)} ${y1(-boy * 0.4)} -1.600 ${y1(-boy * 0.92)} 0 ${y1(-boy)}C2 ${y1(-boy * 0.9)} ${y1(boy * 0.3)} ${y1(-boy * 0.4)} 2 0Z`, B.g([karis('#A9D58A', '#FFE978', sar), karis('#6DB36C', '#F2C73F', sar), '#5BA465'], 0.8, 0, 0.2, 1)) + K(`M0 ${y1(-boy * 0.96)}Q-2.400 ${y1(-boy * 0.5)} -0.800 -1M0 ${y1(-boy * 0.96)}Q2.600 ${y1(-boy * 0.5)} 1 -1`, B.r(karis('#DDF1B8', '#FFF6C4', sar)), 0.55, 'opacity=".7"'), ba);
    else { const m = kis((o - 0.1) / 0.9); cc += nergisCicek(B, uX + yn * 1.5 * m, uY - R * 0.16 * m, R, m, kar(ba, aci, ara(m, 0, 0.6)), th); }
  }
  return t.arka + sg + yp.slice(0, 3).join('') + sp + yp.slice(3).join('') + cc + t.on;
}

/* ---------- Sümbül: mor soğan, oluklu geniş yapraklar, alttan üste açılan sık başak ---------- */
const SUM = [['#C9DBFF', '#8FB0FA', '#5E84EA', '#3E5FC4'], ['#E9DCFF', '#C3A6F5', '#9B78E0', '#7453BE']];
function sumbulBasak(B, x, y, s, n, b, d, aci, R, bi) { // n çiçekçik; d: gecikme
  const H = 46, bu = ara(b, 3.2 + d, 6.8 + d * 0.5), c = ara(b, 5 + d * 0.6, 6.3 + d * 0.5), ys = ['#CBE6A6', '#9CCB86', '#6DA86B', '#4B8557'], q = rast(n), T = ['', '', '', ''], ar = ['', '', '', ''], tm = ['', '', '', ''], g = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, a = i * 2.39996, on = Math.cos(a), X0 = Math.sin(a), gn = kar(12, 5, t ** 1.5) * kar(0.5, 1, bu), X = X0 * gn, Y = -t * H * kar(0.42, 1, bu) - 2 + (q() - 0.5), o = ara(b, 5.9 + t * 1.1 + d * 0.5, 7 + t * 0.95 + d * 0.4), v = X0 * 0.5 + t * 0.35 + (q() - 0.5) * 0.5, k = v > 0.45 ? 0 : v > 0.02 ? 1 : v > -0.35 ? 2 : 3;
    if (on < -0.45) continue;
    if (o < 0.15) { const r = kar(1.9, 3.1, bu) * kar(1.1, 0.75, t); tm[k] += yaprakD(X * 0.7, Y + 1, r * 2.1, Math.atan2(-0.55, X0 * 1.3), 0.62); }
    else { const r = kar(3, 6.1, o) * kar(1.06, 0.84, t), sx = kar(0.62, 1, Math.max(0, on)), don = q() * 1.05; for (let j = 0; j < 6; j++) { const e = don + j * 1.0472, dx = Math.cos(e) * r * sx, dy = Math.sin(e) * r * 0.94, yol = yaprakD(X, Y, Math.hypot(dx, dy), Math.atan2(dy, dx), 0.34); if (on < 0.25) ar[Math.min(3, k + 1)] += yol; else T[dy < -r * 0.2 && dx > -r * 0.3 ? Math.max(0, k - 1) : k] += yol; } if (on > 0.25 && o > 0.5) g.push([X, Y]); }
  }
  const kol = D(`M${y1(-10.500 * kar(0.35, 1, bu))} 0C${y1(-12 * kar(0.4, 1, bu))} ${y1(-H * 0.5 * bu)} -5 ${y1(-H * kar(0.42, 0.98, bu))} 0 ${y1(-H * kar(0.42, 1, bu))}C5 ${y1(-H * kar(0.42, 0.98, bu))} ${y1(12 * kar(0.4, 1, bu))} ${y1(-H * 0.5 * bu)} ${y1(10.500 * kar(0.35, 1, bu))} 0Q0 4 ${y1(-10.500 * kar(0.35, 1, bu))} 0Z`, B.r(karis('#5C9A62', bi[3], ara(c, 0.2, 0.7))), op(0.75 * ara(bu, 0, 0.2)));
  const r4 = (l, w) => [3, 2, 1, 0].map((i) => D(l[i], B.r(gecis(ys[i], bi[i], w, bi[0])))).join('');
  return kay(x, y, kol + r4(ar, 1) + r4(tm, c) + r4(T, 1) + K(g.map(([X, Y]) => nk(X, Y)).join(''), B.r('#FFF7D6'), 1.5) + K(g.map(([X, Y]) => nk(X + 0.2, Y + 0.2)).join(''), B.r(bi[3]), 0.6), aci, s);
}
// Yeşilden asıl renge açık bir krem üzerinden geçilir; doğrudan karışım griye düşer
const gecis = (a, z, c, or = '#F6F2E2') => (c < 0.5 ? karis(a, karis(or, z, 0.25), c * 2) : karis(karis(or, z, 0.25), z, c * 2 - 1));
export function sumbul(B, b) {
  const t = yatak(B, b), q = ara(b, 0, 1.1), ton = ['#9BD48E', '#5BAE6C', '#3B8D5E', '#22664A'], sg = q >= 0.95 ? '' : `<g ${op(1 - ara(q, 0.55, 0.9))} transform="translate(0 ${y1(kar(-1, 5, q))}) scale(${y1(kar(1, 0.4, q))})">${D('M-10 -4.500C-10.500 2 -4 4.500 0 4.500C4 4.500 10.500 2 10 -4.500C9.500 -11 3.500 -12.500 0.800 -17.500C-2.500 -12.500 -9.500 -11 -10 -4.500Z', B.g(['#C99BC8', '#8F5E98', '#5B3766'], 0.8, 0, 0.2, 1))}${K('M0.300 -16C-4 -10 -7 -6 -5.500 2M0.700 -16C0 -10 -0.500 -5 0 4M1 -16C4.500 -10 7 -6 5.500 2', B.r('#4A2A55'), 0.6, 'opacity=".5"')}${K('M5 -9C7.800 -7 8.400 -4.500 7.800 -1.500', B.r('#F3D8EF'), 1.1, 'opacity=".8"')}${D('M-1.600 -15.500C-1.400 -19 0 -21 0.900 -22C2.200 -20 2.600 -17.500 2.200 -15Z', B.r('#A9D07C'))}</g>`;
  const Y = [[-2, -12, -48, 5.2, 1.3], [2, 14, -46, 5, 1.6], [-4, -29, -41, 5.4, 0.4], [4, 31, -38, 5.2, 0.7], [-2, -25, -25, 4.6, 2.2], [2, 25, -21, 4.4, 2.6]], yp = Y.map((l) => seritYaprak(B, l[0], l[1], l[2], l[3], b, l[4], ton));
  const bas = (x, h, s, n, d, aci, bi, w) => { const v0 = ara(b, 2.7 + d, 3.6 + d); if (v0 < 0.03) return ''; const H = kar(10, h, ara(b, 3.2 + d, 6.8)) * v0, X = x * kar(0.5, 1, ara(b, 3, 6.5)); return sap(B, egri(X, -H, 0.1), w, w * 0.9, ['#4F9A5C', '#A9D98A']) + sumbulBasak(B, X, -H, s * kar(0.5, 1, v0), n, b, d, aci, 0, bi); };
  return t.arka + sg + yp.slice(0, 2).join('') + bas(-21, 27, 0.8, 34, 1.1, -14, SUM[1], 1.9) + bas(22, 23, 0.74, 32, 1.4, 15, SUM[1], 1.8) + bas(0, 40, 1.08, 50, 0, 0, SUM[0], 2.7) + yp.slice(2).join('') + t.on;
}

/* ---------- Ortanca: dikilen dal, dişli iri yapraklar, yeşilden pembeye ve maviye dönen toplar ---------- */
const ORT = [['#F2DCFF', '#D3A8F5', '#B07FE2', '#8458C0'], ['#FFE3F1', '#FFB3D9', '#F285BC', '#CE5C98'], ['#DCEBFF', '#A9C8FF', '#7AA2F2', '#4F78CF']];
function ortancaTop(B, x, y, R, b, d, bi, n, id) { // yarım küre üstünde dört yapraklı çiçekçikler
  const g = ara(b, 4.1 + d, 7.6), c = ara(b, 4.9 + d * 0.5, 6.3 + d * 0.5), o = ara(b, 5.6 + d * 0.5, 8.1), ys = ['#E3F2B4', '#BADB8E', '#8FBE72', '#669A5C'], r = R * kar(0.3, 1, g), q = rast(n), T = ['', '', '', ''], gz = [''], w = kar(1.5, 3.5, o) * (R / 19); if (g < 0.02) return '';
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + d, u = Math.sqrt((i + 0.5) / n), X = Math.cos(a) * u * r, Y = Math.sin(a) * u * r * 0.86, v = (X * 0.6 - Y * 0.8) / r + (q() - 0.5) * 0.95, k = v > 0.42 ? 0 : v > -0.05 ? 1 : v > -0.5 ? 2 : 3, e = kar(0.7, 2.5, o) * (R / 19) * kar(1.04, 0.86, u), dn = q() * 1.571; T[k] += [0, 1, 2, 3].map((j) => nk(X + Math.cos(dn + j * 1.571) * e, Y + Math.sin(dn + j * 1.571) * e * 0.92)).join(''); gz[0] += nk(X, Y); }
  const rk = (i) => gecis(ys[i], bi[i], c, bi[0]), al = D(yuv(0, 0, r * 0.99, r * 0.87), B.g([rk(1), rk(2), rk(3)], 0.8, 0, 0.2, 1));
  return kay(x, y, al + [3, 2, 1, 0].map((i) => (T[i] ? `<defs><path id="${B.k}${id}${i}" d="${T[i]}" fill="none" stroke-linecap="round" stroke-width="${y1(w * 10) / 10}"/></defs><use href="#${B.k}${id}${i}" x="-0.4" y="0.9" stroke="${B.r(karis(rk(Math.min(3, i + 1)), '#3A2A66', 0.16))}"/><use href="#${B.k}${id}${i}" stroke="${B.r(rk(i))}"/>` : '')).join('') + (o > 0.3 ? K(gz[0], B.r(karis(bi[3], '#FFFFFF', 0.2)), 1.5 * o) + K(gz[0], B.r('#FFF6D0'), 0.8 * o) : ''));
}
export function ortanca(B, b) {
  const t = yatak(B, b), dal = [[0, -66, 0, 0.2], [-29, -46, 0.4, 1.9], [30, -43, 0.7, 2.3]], ton = ['#9FD67F', '#5CAF5C', '#38884F', '#236347']; let sp = '', yA = '', yO = '', cc = '';
  dal.forEach(([x, y, gec, d], n) => {
    const g = ara(b, d, d + 4.6), v0 = ara(b, d, d + 0.9); if (v0 < 0.03) return;
    const p0 = n ? [n === 1 ? -0.8 : 0.8, -9] : [0.4, -14], X = p0[0] + (x - p0[0]) * kar(n ? 0.1 : 0.35, 1, g), Yy = p0[1] + (y - p0[1]) * kar(0.16, 1, g) * v0, p = [p0, [p0[0] + (X - p0[0]) * 0.25, p0[1] + (Yy - p0[1]) * 0.35], [p0[0] + (X - p0[0]) * 0.85, p0[1] + (Yy - p0[1]) * 0.66], [X, Yy]];
    sp += sap(B, p, kar(0.9, 1.9, g), kar(0.7, 1.3, g), ['#4B8F52', '#9CD07E']);
    // Karşılıklı yaprak çiftleri; en üstteki çift topun altına yayılır
    (n ? [[0.45, 19], [0.86, 24]] : [[0.12, 21], [0.46, 26], [0.86, 27]]).forEach(([k, r], j) => { const v = ara(b, d + 0.2 + k * 2, d + 2.6 + k * 2); if (v < 0.03) return; const [X0, Y0] = bez(p, k), sark = kar(-1.25, [0.1, -0.12, 0.18][j] + (n ? 0.12 : 0), v); for (const s of [-1, 1]) { const ic = n && (n === 1 ? s > 0 : s < 0), yy = yaprak(B, X0, Y0, r * v * (ic ? 0.74 : 1), s > 0 ? sark : Math.PI - sark, { en: 0.33, bk: 0.2, dis: 0.09, n: 5, damar: 3, ton, kat: ic ? 0.25 : 0 }); if (j === 0 || ic) yA += yy; else yO += yy; } });
    const uv = ara(b, d + 0.3, d + 1.2) * (1 - ara(b, 4.2 + gec, 5.2 + gec)); if (uv > 0.05) yO += [-2.1, -1.05, -1.57].map((a) => yaprak(B, X, Yy + 1, 10 * uv, a, { en: 0.32, damar: 0, n: 4, ton })).join('');
    cc += ortancaTop(B, X, Yy - [15, 11, 10.500][n] * ara(b, 4.1 + gec, 7), [20.500, 16.500, 15.500][n], b, gec * 0.8, ORT[n], [58, 40, 38][n], 'o' + n);
  });
  return t.arka + yA + dikilen(B, b, ['#6E5A3E', '#A98E62', '#87704C'], 24) + sp + yO + cc + t.on;
}
