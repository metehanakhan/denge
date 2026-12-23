// Bahçe çizimlerinin ortak yardımcıları ve lale (kendi çizimimiz, SVG): her bitki tek bir büyüme değeriyle (0–8 bakım, ara değerler de olur) çizilir.
// Böylece her kayıt bitkiyi gözle görülür biçimde ilerletir ve büyüme kesintisiz canlandırılabilir. Işık hep sağ üstten gelir.
// Taban (0,0), yukarı eksi; bir bitki yaklaşık 110, bir ağaç yaklaşık 140 birimdir. Çizimler rastgele değildir: aynı değer aynı resmi verir.
export const y1 = (x) => Math.round(x * 10) / 10 || 0;
export const kis = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** a ile b arasında yumuşak 0→1 */
export const ara = (x, a, b) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const kar = (a, b, t) => a + (b - a) * t;
export const rast = (k) => () => { k |= 0; k = (k + 0x6d2b79f5) | 0; let t = Math.imul(k ^ (k >>> 15), 1 | k); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const say = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const karis = (a, b, t) => { const A = say(a), B = say(b); return `#${A.map((x, i) => Math.round(kar(x, B[i], t)).toString(16).padStart(2, '0')).join('')}`; };
// Günün ışığı bitkinin rengine de vurur: gece mavi ve koyu, akşam mor, sabah sıcak
const ISIK_RENK = { gunduz: (c) => c, sabah: (c) => karis(c, '#FFDDB8', 0.1), aksam: (c) => karis(c, '#5A2C6E', 0.26), gece: (c) => { const [r, g, b] = say(c), l = (r * 0.3 + g * 0.59 + b * 0.11) / 255; return karis(c, '#131D54', 0.52 - l * 0.32); } };
let no = 0;
/** Bir bitkinin boyaları: ışığa göre renk, tekrar etmeyen geçişler */
export function boya(isik) {
  const f = ISIK_RENK[isik] || ISIK_RENK.gunduz, k = `bb${++no}_`, var0 = new Map(); let tanim = '';
  const r = (c) => f(c);
  const g = (renkler, x1 = 0, yy1 = 0, x2 = 0, yy2 = 1, r = f) => {
    const a = renkler.join() + [x1, yy1, x2, yy2, r === f].join();
    if (!var0.has(a)) { const id = `${k}${var0.size}`; var0.set(a, id); tanim += `<linearGradient id="${id}" x1="${x1}" y1="${yy1}" x2="${x2}" y2="${yy2}">${renkler.map((c, i) => { const [q, o] = Array.isArray(c) ? c : [c, i / (renkler.length - 1)]; return `<stop offset="${y1(o * 100)}%" stop-color="${r(q)}"/>`; }).join('')}</linearGradient>`; }
    return `url(#${var0.get(a)})`;
  };
  return { r, g, k, ham: (l) => g(l, 0, 0, 0, 1, (c) => c), gece: isik === 'gece', aksam: isik === 'aksam', sar: (ic) => `${tanim ? `<defs>${tanim}</defs>` : ''}${ic}` };
}
export const D = (d, f, e = '') => (d ? `<path d="${d}" fill="${f}"${e ? ` ${e}` : ''}/>` : '');
export const K = (d, c, w, e = '') => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${y1(w * 10) / 10}" stroke-linecap="round"${e ? ` ${e}` : ''}/>` : '');
export const yuv = (x, y, rx, ry = rx) => `M${y1(x - rx)} ${y1(y)}a${y1(rx)} ${y1(ry)} 0 1 0 ${y1(rx * 2)} 0a${y1(rx)} ${y1(ry)} 0 1 0 ${y1(-rx * 2)} 0Z`;
// Eğri: dört noktalı bez; örnekler yön ve dikme ile
export const bez = (p, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]]; };
export const omurga = (p, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, [x, y] = bez(p, t), [ax, ay] = bez(p, Math.max(0, t - 0.02)), [bx, by] = bez(p, Math.min(1, t + 0.02)), l = Math.hypot(bx - ax, by - ay) || 1; return { t, x, y, nx: -(by - ay) / l, ny: (bx - ax) / l }; });
// Noktalardan yumuşak çizgi (Catmull–Rom)
export function duz(n, bas = 'M') {
  let d = `${bas}${y1(n[0][0])} ${y1(n[0][1])}`;
  for (let i = 0; i < n.length - 1; i++) { const a = n[i - 1] || n[i], b = n[i], c = n[i + 1], e = n[i + 2] || c; d += `C${y1(b[0] + (c[0] - a[0]) / 6)} ${y1(b[1] + (c[1] - a[1]) / 6)} ${y1(c[0] - (e[0] - b[0]) / 6)} ${y1(c[1] - (e[1] - b[1]) / 6)} ${y1(c[0])} ${y1(c[1])}`; }
  return d;
}
export const serit = (o, sol, sag) => `${duz(o.map((q) => [q.x + q.nx * sol(q.t), q.y + q.ny * sol(q.t)]))}${duz(o.map((q) => [q.x + q.nx * sag(q.t), q.y + q.ny * sag(q.t)]).reverse(), 'L')}Z`;
export const yan = (o, w) => duz(o.map((q) => [q.x + q.nx * w(q.t), q.y + q.ny * w(q.t)]));

export const RAD = Math.PI / 180;
export const yaprakD = (x, y, r, a, en = 0.42) => { const c = Math.cos(a) * r, s = Math.sin(a) * r, nx = -s * en, ny = c * en; return `M${y1(x)} ${y1(y)}Q${y1(x + c * 0.45 + nx)} ${y1(y + s * 0.45 + ny)} ${y1(x + c)} ${y1(y + s)}Q${y1(x + c * 0.45 - nx)} ${y1(y + s * 0.45 - ny)} ${y1(x)} ${y1(y)}Z`; };
export const nk = (x, y) => `M${y1(x)} ${y1(y)}h0`;
// Öbeğin gövdesi: düz daire değil, yedi boğumlu
export const lob = (x, y, r, a) => { let d = ''; for (let i = 0; i <= 7; i++) { const t = a + i * 0.8976, R = r * (i % 2 ? 0.94 : 0.82), X = y1(x + Math.cos(t) * R), Y = y1(y + Math.sin(t) * R * 0.94); d += i ? `A${y1(r * 0.42)} ${y1(r * 0.42)} 0 0 1 ${X} ${Y}` : `M${X} ${Y}`; } return `${d}Z`; };
export const kume = (l) => l.map(([x, y, r]) => lob(x, y, r, x)).join('');

/* ---------- Toprak: kabarık yatak, iri taneler; çekirdek önündeki dudağın arkasında kalır ---------- */
export function toprak(B, b, catlak = 0) {
  if (!B.yatak) return { arka: '', on: '' };
  const q = rast(7), tane = (n, r0, r1, ust) => Array.from({ length: n }, () => { const a = q() * Math.PI * 2, u = Math.sqrt(q()), r = kar(r0, r1, q()); return yuv(Math.cos(a) * u * 27, (ust ? -2.6 : 0) + Math.sin(a) * u * 6.4, r, r * 0.72); }).join('');
  const arka = D(yuv(2, 2.6, 35, 9.6), '#0E1D14', 'opacity=".2"') + D(yuv(0, 0, 31, 8.8), B.g(['#8F6243', '#6A4430', '#4A2E22']))
    + D('M-27 -1.5C-20 -8.500 -8 -10.500 1 -10.200C12 -9.800 22 -7.500 27 -1.500C18 2.500 -18 2.500 -27 -1.500Z', B.g(['#A0714E', '#7A5139'])) + D(tane(15, 0.7, 1.7, 1), B.r('#5A3826'), 'opacity=".75"') + D(tane(12, 0.5, 1.2, 1), B.r('#C39A72'), 'opacity=".8"');
  const on = D('M-13 -3.500C-8 -1.200 8 -1.200 13 -3.500C15 1.500 9 4.600 0 4.600C-9 4.600 -15 1.500 -13 -3.500Z', B.g(['#8A5D41', '#5E3C2B'])) + D([[-9, -1, 1.7], [-4, 1, 1.3], [3, -0.4, 1.8], [9, -1.4, 1.4], [6, 2, 1.1], [-7, 2.2, 1]].map(([x, y, r]) => yuv(x, y, r, r * 0.75)).join(''), B.r('#A97E5A')) + D([[-11, -2, 1.2], [0, 1.8, 1.4], [6.4, -1.6, 1.1], [11, 0, 1]].map(([x, y, r]) => yuv(x, y, r, r * 0.75)).join(''), B.r('#4B2E22'));
  const yarik = catlak > 0.05 ? D(yuv(0, -3.4, 7.5 * catlak, 2.2 * catlak), B.r('#3A2219')) + K('M-6 -3.400L-10 -5.200L-14 -4.600M6 -3.600L10 -5.800L15 -5.200M-3 -5L-5 -7.600', B.r('#3A2219'), 0.9 * catlak) : '';
  // 'on': yatak zeminde ayrı çizilir, burada yalnız çatlak ve dip toprağı (js/bahceKatman.js)
  return B.yatak === 'on' ? { arka: yarik, on } : { arka: arka + yarik, on };
}

/* ---------- Lale: soğandan çıkar, geniş yaprakları sarar, sapı uzar, yeşil tomurcuk al al olur, açar ---------- */
const LALE = { y1: ['#8FCB8E', '#5FAE73', '#3C8A5A'], y2: ['#5FA672', '#37805A', '#235E45'], damar: '#CDE9C4', koyu: '#1F5A40' };
function laleYaprak(B, p, w, b, dogus, arka = 0) {
  const g = ara(b, dogus, dogus + 3.6), h = ara(b, dogus, dogus + 1.8);
  if (g <= 0.01) return '';
  // Genç yaprak dik ve sarılı; büyüdükçe yana açılıp ucundan döner
  const boy = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]) * kar(0.26, 1, g) * kar(0.55, 1, h), dik = [[0, 0], [0, -boy * 0.35], [p[3][0] * 0.03, -boy * 0.7], [p[3][0] * 0.06, -boy]], ac = ara(b, dogus + 0.5, dogus + 3.4);
  const q = p.map(([x, y], i) => [p[0][0] + kar(dik[i][0], (x - p[0][0]) * kar(0.6, 1, g), ac), p[0][1] + kar(dik[i][1], (y - p[0][1]) * kar(0.6, 1, g), ac)]);
  const o = omurga(q, 7), W = w * kar(0.34, 1, ara(b, dogus + 0.2, dogus + 3)), pr = (t) => W * (0.42 * (1 - t) ** 1.4 + 0.95 * Math.sin(Math.PI * Math.min(1, t * 0.97 + 0.03) ** 0.82) ** 0.85) * (1 - t ** 9) * (1 + 0.05 * Math.sin(t * 11 + w));
  const sag = p[3][0] > p[0][0], isikli = LALE.y1, golge = LALE.y2, a = arka ? 0.35 : 0, tn = (l) => l.map((c) => karis(c, '#1E5B4A', a));
  const sol = (t) => -pr(t) * kar(0.35, 1, ac), sg = (t) => pr(t) * kar(0.9, 0.86, t);
  return D(serit(o, sol, () => 0), B.g(tn(sag ? golge : isikli), sag ? 1 : 1, 0, 0, 1)) + D(serit(o, () => 0.2, sg), B.g(tn(sag ? isikli : golge), 1, 0, 0, 1))
    + K([-0.68, -0.36, 0.34, 0.66].map((k) => yan(o.slice(1, -1), (t) => pr(t) * k * (k < 0 ? kar(0.35, 1, ac) : 0.9))).join(''), B.r(LALE.damar), 0.42, 'opacity=".42"') + K(yan(o, () => 0), B.r(LALE.koyu), 0.7, 'opacity=".45"')
    + K(yan(o.slice(1), sag ? sg : sol), B.r('#D9F2C9'), 0.7, 'opacity=".7"');
}
// Taç yaprak: tabandan dolgun çıkıp sivri uçta biter
const tacD = (x0, x1, tx, ty, sol, sag, H) => `M${y1(x0)} 0C${y1(x0 + sol * 1.15)} ${y1(-H * 0.1)} ${y1(sol)} ${y1(-H * 0.68)} ${y1(tx - 1.1)} ${y1(ty + 1.6)}Q${y1(tx)} ${y1(ty - 0.6)} ${y1(tx + 1.1)} ${y1(ty + 1.6)}C${y1(sag)} ${y1(-H * 0.68)} ${y1(x1 + sag * 1.15)} ${y1(-H * 0.1)} ${y1(x1)} 0Z`;
const tacCizgi = (tx, ty, sol, sag, H) => [-0.66, -0.36, -0.1, 0.16, 0.42, 0.7].map((k) => { const e = k < 0 ? -k * sol : k * sag; return `M${y1(e * 0.25)} ${y1(-H * 0.08)}C${y1(e * 0.95)} ${y1(-H * 0.3)} ${y1(kar(e, tx, 0.18))} ${y1(-H * 0.62)} ${y1(kar(e, tx, 0.62))} ${y1(kar(-H * 0.7, ty, 0.72 - Math.abs(k) * 0.3))}`; }).join('');
export const LALE_RENK = { al: ['#FF8A7A', '#F0414F', '#C2203F', '#8E1236', '#FFD0B8'] };
function laleCicek(B, x, y, aci, s, c, o, R = LALE_RENK.al) {
  const H = kar(27, 35, c), en = kar(0.62, 0.94, c) + o * 0.24, ye = ['#A9D28A', '#74B36B', '#4B9459', '#2F7049', '#E3F3BF'];
  const m = (i, k = 0) => karis(ye[i], R[i], kis(c * 1.5 - k)); // renk kenardan ve uçtan iner
  const on = B.g([m(0), m(1), [m(2, 0.12), 0.72], [karis(ye[1], '#F3C46A', c * 0.55), 1]], 0.7, 0, 0.35, 1), yanS = B.g([m(1), m(2, 0.06), m(3, 0.2)], 0.9, 0, 0.1, 1), yanG = B.g([m(0), m(1), m(2, 0.15)], 1, 0, 0.2, 1), arka = B.g([m(2), m(3)], 0, 0, 0, 1);
  let i = '';
  // Arka üç yaprak: açıldıkça aralarından içi görünür
  i += D(tacD(-3, 3, -7 * en - o * 3, -H * kar(0.93, 1, o), -10 * en, 2, H), arka) + D(tacD(-3, 3, 7 * en + o * 3.4, -H * kar(0.95, 1.01, o), -2, 10 * en, H), arka) + D(tacD(-3, 3, o * 0.6, -H * kar(0.98, 1.05, o), -6.5 * en, 6.500 * en, H), B.g([m(1), m(3)], 0, 0, 0, 1));
  if (o > 0.12) i += D(yuv(0.4, -H * 0.8, 8.4 * en * o, 4.2 * o), B.r('#5E0B2A'), `opacity="${y1(o * 0.62)}"`) + D([[-3.6, -0.86], [0.2, -0.93], [3.8, -0.87]].map(([a, k]) => yuv(a * o, H * k, 0.95, 2)).join(''), B.r('#F6C445'), `opacity="${y1(ara(o, 0.45, 0.9))}"`);
  // İki yan yaprak karnı dolgun, uçları dışa döner
  const yT = -H * kar(0.97, 0.9, o), sx = 8.2 * en + o * 7;
  i += D(tacD(-4, 1.5, -sx, yT, -14.6 * en, -1.5, H), yanS) + K(tacCizgi(-sx, yT, 13 * en, -1, H), B.r(m(0)), 0.4, 'opacity=".4"') + D(tacD(-1.5, 4, sx, yT, 1.5, 14.6 * en, H), yanG) + K(tacCizgi(sx, yT, -1, 13 * en, H), B.r(m(4)), 0.4, 'opacity=".34"');
  i += K(`M${y1(13.2 * en)} ${y1(-H * 0.42)}Q${y1(13.1 * en)} ${y1(-H * 0.68)} ${y1(sx + 1.4)} ${y1(yT + 3)}`, B.r(m(4)), 0.9, 'opacity=".75"');
  // Ön yaprak
  const fy = -H * kar(0.96, 0.78, o), w = 9.6 * en;
  i += D(tacD(-3.6, 3.6, 1.6, fy + 1.8, -w - 1.2, w + 0.2, H * 0.96), B.r(m(3)), 'opacity=".28"') + D(tacD(-3.4, 3.4, 0.6, fy, -w, w, H * 0.95), on) + K(tacCizgi(0.6, fy, w * 0.9, w * 0.9, H * 0.93), B.r(m(4)), 0.45, 'opacity=".5"');
  i += D(`M${y1(w * 0.18)} ${y1(-H * 0.24)}C${y1(w * 0.72)} ${y1(-H * 0.4)} ${y1(w * 0.62)} ${y1(-H * 0.62)} ${y1(w * 0.26)} ${y1(fy + 5)}C${y1(w * 0.36)} ${y1(-H * 0.56)} ${y1(w * 0.34)} ${y1(-H * 0.4)} ${y1(w * 0.18)} ${y1(-H * 0.24)}Z`, B.r(m(4)), 'opacity=".3"');
  return `<g transform="translate(${y1(x)} ${y1(y)}) rotate(${y1(aci)}) scale(${y1(s * 100) / 100})">${i}</g>`;
}
function laleTek(B, b, { boy = 74, eg = 4, yap = 3, s = 1, ters = 1 }) {
  const u = ara(b, 3.4, 7), h = kar(24, boy, u) * ara(b, 2.4, 4), acik = ara(b, 5.9, 8), sapP = [[0, 0], [eg * 0.9, -h * 0.34], [-eg * 0.5, -h * 0.7], [eg * 0.55 * u, -h]], so = omurga(sapP, 8), w = kar(1.4, 2.3, ara(b, 3, 7));
  const L = [[[[1, 0], [5, -20], [9, -40], [21, -55]], 5.6, 2.1, 1], [[[1, 0], [8, -17], [18, -34], [33, -40]], 7.6, 1.2, 0], [[[-1, 0], [-8, -21], [-15, -44], [-31, -54]], 8.4, 0.5, 0], [[[0, 1], [-3, -12], [-10, -24], [-23, -24]], 6, 2.5, 0]].slice(yap > 3 ? 0 : 1, yap > 3 ? 4 : 3);
  const cic = b > 3.2 ? laleCicek(B, sapP[3][0], sapP[3][1] + 1, eg * 0.9 * u, kar(0.5, 1, ara(b, 3.6, 7.2)) * ara(b, 2.9, 3.9), ara(b, 5.1, 6.9), acik) : '';
  const sap = b > 3.2 ? D(serit(so, () => -w, () => w * 0.15), B.r('#4B9A5C')) + D(serit(so, () => 0, () => w), B.r('#86C77E')) + K(yan(so, () => w * 0.55), B.r('#C6E8A8'), 0.6, 'opacity=".6"') : '';
  const y = L.map(([p, w, d, a]) => laleYaprak(B, p, w, b, d, a));
  const burun = ara(b, 0.15, 1.2) * (1 - ara(b, 1.5, 2.3)), bh = kar(5, 17, ara(b, 0.15, 1.6));
  const filiz = burun > 0.02 ? D(`M-3.600 1C-4.400 ${y1(-bh * 0.5)} -1.600 ${y1(-bh * 0.86)} 0.200 ${y1(-bh)}C2.200 ${y1(-bh * 0.8)} 4.400 ${y1(-bh * 0.45)} 3.600 1Z`, B.g([['#B4485E', 0], ['#A9B870', 0.36], ['#5FAE73', 1]]), `opacity="${y1(kis(burun * 3))}"`) + K(`M-0.600 0C-1.800 ${y1(-bh * 0.5)} -0.200 ${y1(-bh * 0.8)} 0.200 ${y1(-bh * 0.95)}`, B.r('#E8F2B8'), 0.6, `opacity="${y1(kis(burun * 2) * 0.6)}"`) : '';
  return `<g transform="scale(${s * ters} ${s})">${yap > 3 ? y[0] + sap + cic + y[1] + y[2] + y[3] : y[0] + sap + cic + y[1]}${filiz}</g>`;
}
export const sogan = (B, b) => { const q = ara(b, 0, 1.1), y = kar(-1, 5, q); return q >= 0.95 ? '' : `<g opacity="${y1(1 - ara(q, 0.55, 0.9))}" transform="translate(0 ${y1(y)}) scale(${y1(kar(1, 0.4, q) * 10) / 10})">${D('M-9.500 -5C-10 1 -4 4 0 4C4 4 10 1 9.500 -5C9 -10.500 2.600 -13 0.600 -19C-1.600 -13 -9 -10.500 -9.500 -5Z', B.g(['#E2B07A', '#B9763F', '#7E4726'], 0.8, 0, 0.2, 1))}${K('M0.300 -17C-3 -10 -6.500 -6 -5.500 1M0.500 -17C0 -10 -0.500 -5 0 3M0.700 -17C3.500 -10 6.500 -6 5.500 1', B.r('#6A3A1F'), 0.6, 'opacity=".55"')}${K('M4.500 -9.500C7.500 -7 8.200 -4.500 7.400 -2', B.r('#FBE0B4'), 1.1, 'opacity=".8"')}${D('M-1.500 -16C-1 -18.500 0 -20.500 0.800 -21.500C2 -19.500 2.400 -17.500 2 -15.500Z', B.r('#A9C878'))}</g>`; };
export function lale(B, b) {
  const t = toprak(B, b, ara(b, 0.2, 0.8) * (1 - ara(b, 1.6, 2.6)));
  const kardes = (g) => ara(b, g, 8);
  return t.arka + sogan(B, b) + (b > 1.7 ? `<g transform="translate(-12 -3)">${laleTek(B, kar(b - 1.6, 7.7, kardes(4)), { boy: 64, eg: 7, yap: 2, s: 0.74, ters: -1 })}</g>` : '') + (b > 2.4 ? `<g transform="translate(14 -2.500)">${laleTek(B, kar(b - 2.3, 6.9, kardes(4)), { boy: 62, eg: 11, yap: 2, s: 0.64 })}</g>` : '')
    + (b > 0.1 ? laleTek(B, b, { yap: 4 }) : '') + t.on;
}
