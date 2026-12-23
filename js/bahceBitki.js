// Bahçenin bitkileri, yakın işçilik (kendi çizimimiz, SVG): her bitki tek bir büyüme değeriyle (0–8 bakım, ara değerler de olur) çizilir.
// Böylece her kayıt bitkiyi gözle görülür biçimde ilerletir ve büyüme kesintisiz canlandırılabilir. Işık hep sağ üstten gelir.
// Taban (0,0), yukarı eksi; bir bitki yaklaşık 110, bir ağaç yaklaşık 140 birimdir. Çizimler rastgele değildir: aynı değer aynı resmi verir.
export const y1 = (x) => Math.round(x * 10) / 10 || 0;
const kis = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** a ile b arasında yumuşak 0→1 */
const ara = (x, a, b) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const kar = (a, b, t) => a + (b - a) * t;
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
const bez = (p, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]]; };
const omurga = (p, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, [x, y] = bez(p, t), [ax, ay] = bez(p, Math.max(0, t - 0.02)), [bx, by] = bez(p, Math.min(1, t + 0.02)), l = Math.hypot(bx - ax, by - ay) || 1; return { t, x, y, nx: -(by - ay) / l, ny: (bx - ax) / l }; });
// Noktalardan yumuşak çizgi (Catmull–Rom)
function duz(n, bas = 'M') {
  let d = `${bas}${y1(n[0][0])} ${y1(n[0][1])}`;
  for (let i = 0; i < n.length - 1; i++) { const a = n[i - 1] || n[i], b = n[i], c = n[i + 1], e = n[i + 2] || c; d += `C${y1(b[0] + (c[0] - a[0]) / 6)} ${y1(b[1] + (c[1] - a[1]) / 6)} ${y1(c[0] - (e[0] - b[0]) / 6)} ${y1(c[1] - (e[1] - b[1]) / 6)} ${y1(c[0])} ${y1(c[1])}`; }
  return d;
}
const serit = (o, sol, sag) => `${duz(o.map((q) => [q.x + q.nx * sol(q.t), q.y + q.ny * sol(q.t)]))}${duz(o.map((q) => [q.x + q.nx * sag(q.t), q.y + q.ny * sag(q.t)]).reverse(), 'L')}Z`;
const yan = (o, w) => duz(o.map((q) => [q.x + q.nx * w(q.t), q.y + q.ny * w(q.t)]));

/* ---------- Toprak: kabarık yatak, iri taneler; çekirdek önündeki dudağın arkasında kalır ---------- */
function toprak(B, b, catlak = 0) {
  if (!B.yatak) return { arka: '', on: '' };
  const q = rast(7), tane = (n, r0, r1, ust) => Array.from({ length: n }, () => { const a = q() * Math.PI * 2, u = Math.sqrt(q()), r = kar(r0, r1, q()); return yuv(Math.cos(a) * u * 27, (ust ? -2.6 : 0) + Math.sin(a) * u * 6.4, r, r * 0.72); }).join('');
  const arka = D(yuv(2, 2.6, 35, 9.6), '#0E1D14', 'opacity=".2"') + D(yuv(0, 0, 31, 8.8), B.g(['#8F6243', '#6A4430', '#4A2E22']))
    + D('M-27 -1.5C-20 -8.500 -8 -10.500 1 -10.200C12 -9.800 22 -7.500 27 -1.500C18 2.500 -18 2.500 -27 -1.500Z', B.g(['#A0714E', '#7A5139'])) + D(tane(15, 0.7, 1.7, 1), B.r('#5A3826'), 'opacity=".75"') + D(tane(12, 0.5, 1.2, 1), B.r('#C39A72'), 'opacity=".8"');
  const on = D('M-13 -3.500C-8 -1.200 8 -1.200 13 -3.500C15 1.500 9 4.600 0 4.600C-9 4.600 -15 1.500 -13 -3.500Z', B.g(['#8A5D41', '#5E3C2B'])) + D([[-9, -1, 1.7], [-4, 1, 1.3], [3, -0.4, 1.8], [9, -1.4, 1.4], [6, 2, 1.1], [-7, 2.2, 1]].map(([x, y, r]) => yuv(x, y, r, r * 0.75)).join(''), B.r('#A97E5A')) + D([[-11, -2, 1.2], [0, 1.8, 1.4], [6.4, -1.6, 1.1], [11, 0, 1]].map(([x, y, r]) => yuv(x, y, r, r * 0.75)).join(''), B.r('#4B2E22'));
  const yarik = catlak > 0.05 ? D(yuv(0, -3.4, 7.5 * catlak, 2.2 * catlak), B.r('#3A2219')) + K('M-6 -3.400L-10 -5.200L-14 -4.600M6 -3.600L10 -5.800L15 -5.200M-3 -5L-5 -7.600', B.r('#3A2219'), 0.9 * catlak) : '';
  return { arka: arka + yarik, on };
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
const sogan = (B, b) => { const q = ara(b, 0, 1.1), y = kar(-1, 5, q); return q >= 0.95 ? '' : `<g opacity="${y1(1 - ara(q, 0.55, 0.9))}" transform="translate(0 ${y1(y)}) scale(${y1(kar(1, 0.4, q) * 10) / 10})">${D('M-9.500 -5C-10 1 -4 4 0 4C4 4 10 1 9.500 -5C9 -10.500 2.600 -13 0.600 -19C-1.600 -13 -9 -10.500 -9.500 -5Z', B.g(['#E2B07A', '#B9763F', '#7E4726'], 0.8, 0, 0.2, 1))}${K('M0.300 -17C-3 -10 -6.500 -6 -5.500 1M0.500 -17C0 -10 -0.500 -5 0 3M0.700 -17C3.500 -10 6.500 -6 5.500 1', B.r('#6A3A1F'), 0.6, 'opacity=".55"')}${K('M4.500 -9.500C7.500 -7 8.200 -4.500 7.400 -2', B.r('#FBE0B4'), 1.1, 'opacity=".8"')}${D('M-1.500 -16C-1 -18.500 0 -20.500 0.800 -21.500C2 -19.500 2.400 -17.500 2 -15.500Z', B.r('#A9C878'))}</g>`; };
function lale(B, b) {
  const t = toprak(B, b, ara(b, 0.2, 0.8) * (1 - ara(b, 1.6, 2.6)));
  const kardes = (g) => ara(b, g, 8);
  return t.arka + sogan(B, b) + (b > 1.7 ? `<g transform="translate(-12 -3)">${laleTek(B, kar(b - 1.6, 7.7, kardes(4)), { boy: 64, eg: 7, yap: 2, s: 0.74, ters: -1 })}</g>` : '') + (b > 2.4 ? `<g transform="translate(14 -2.500)">${laleTek(B, kar(b - 2.3, 6.9, kardes(4)), { boy: 62, eg: 11, yap: 2, s: 0.64 })}</g>` : '')
    + (b > 0.1 ? laleTek(B, b, { yap: 4 }) : '') + t.on;
}

/* ---------- Kiraz ağacı: çekirdekten fideye, tek gövdeden dallara, tomurcuktan çiçeğe ---------- */
// İskelet bir kez kurulur (hep aynı ağaç); her dalın doğduğu an ve boyu vardır, büyüme değeriyle uzar ve kalınlaşır
function iskelet(tohum, o) {
  const q = rast(tohum), dal = (a, l, w, d, der, ek = {}) => ({ a, l, w, d, bk: (q() - 0.5) * 0.5, der, cocuk: [], ...ek });
  const kok = dal(-90, o.govde, o.kalin, 0, 0, { bk: 0.14 });
  for (const [k, a, l, d] of o.ana) {
    const A = dal(a, l, o.kalin * 0.56, d, 1, { k }); kok.cocuk.push(A);
    for (const [k2, s2] of [[0.42, -1], [0.62, 1], [0.99, 0]]) {
      const Bd = dal(a + s2 * kar(26, 40, q()) + (q() - 0.5) * 14, l * kar(0.52, 0.66, q()), o.kalin * 0.28, d + 0.35 + k2 * 0.6, 2, { k: k2 }); A.cocuk.push(Bd);
      for (const [k3, s3] of [[0.5, q() < 0.5 ? -1 : 1], [0.96, q() < 0.5 ? -0.5 : 0.5]]) Bd.cocuk.push(dal(Bd.a + s3 * kar(24, 44, q()), l * kar(0.24, 0.36, q()), o.kalin * 0.13, d + 0.9 + k3 * 0.6, 3, { k: k3 }));
    }
  }
  return kok;
}
const RAD = Math.PI / 180;
// Dalların o andaki yeri: omurga noktaları + uçlar
function dallar(kok, b, boyOran) {
  const l = [], ek = (d, x, y, a0) => {
    const g = d.der ? ara(b, d.d, d.d + 3.2) : 1; if (g < 0.02) return;
    const L = d.l * g * (d.der ? kar(0.5, 1, boyOran) : boyOran), a = (d.a + a0) * RAD, bk = d.bk * L, x3 = x + Math.cos(a) * L, y3 = y + Math.sin(a) * L, nx = -Math.sin(a), ny = Math.cos(a);
    const kalk = d.der ? -0.1 * L : 0, p = [[x, y], [x + Math.cos(a) * L * 0.33 + nx * bk * 0.5, y + Math.sin(a) * L * 0.33 + ny * bk * 0.5], [x + Math.cos(a) * L * 0.7 + nx * bk * 0.5, y + Math.sin(a) * L * 0.7 + ny * bk * 0.5], [x3, y3 + kalk]];
    const w = d.w * kar(0.2, 1, ara(b, d.d + 0.2, 8.2)) * (d.der ? kar(0.6, 1, g) : 1);
    l.push({ d, p, w, g });
    for (const c of d.cocuk) { const [cx, cy] = bez(p, Math.min(1, c.k)); ek(c, cx, cy, (1 - g) * 0); }
  };
  ek(kok, 0, 0, 0); return l;
}
export const yaprakD = (x, y, r, a, en = 0.42) => { const c = Math.cos(a) * r, s = Math.sin(a) * r, nx = -s * en, ny = c * en; return `M${y1(x)} ${y1(y)}Q${y1(x + c * 0.45 + nx)} ${y1(y + s * 0.45 + ny)} ${y1(x + c)} ${y1(y + s)}Q${y1(x + c * 0.45 - nx)} ${y1(y + s * 0.45 - ny)} ${y1(x)} ${y1(y)}Z`; };
// Beş taç yapraklı kiraz çiçeği: yuvarlak uçlu beş nokta (çok kısa yol, telefonda hafif); bakış açısıyla yassılır
const nk = (x, y) => `M${y1(x)} ${y1(y)}h0`;
const cicekD = (x, y, r, a, yas) => [0, 1, 2, 3, 4].map((i) => nk(x + Math.cos(a + i * 1.2566) * r * 0.55, y + Math.sin(a + i * 1.2566) * r * 0.55 * yas)).join('');
// Öbeğin gövdesi: düz daire değil, yedi boğumlu
export const lob = (x, y, r, a) => { let d = ''; for (let i = 0; i <= 7; i++) { const t = a + i * 0.8976, R = r * (i % 2 ? 0.94 : 0.82), X = y1(x + Math.cos(t) * R), Y = y1(y + Math.sin(t) * R * 0.94); d += i ? `A${y1(r * 0.42)} ${y1(r * 0.42)} 0 0 1 ${X} ${Y}` : `M${X} ${Y}`; } return `${d}Z`; };
const kume = (l) => l.map(([x, y, r]) => lob(x, y, r, x)).join('');
const YESIL = ['#A5DB7E', '#68BA62', '#3F9656', '#28704A'], PEMBE = ['#FFF6F9', '#FFDFEA', '#FFC3D8', '#F4A3C2'];
const KIRAZ = iskelet(23, { govde: 46, kalin: 7.4, ana: [[0.88, -156, 33, 3], [0.92, -26, 33, 3.3], [0.99, -93, 33, 1.5], [0.95, -50, 37, 3.1], [0.97, -133, 37, 2.8]] });
// Öbek yerleri tam büyümüş ağaçta bir kez seçilir: taç eşit aralıkla dolar, her öbek en yakın dala bağlanır ve onunla birlikte büyür
function tacKur(kok, cx, cy, rx, ry, n, tohum) {
  const q = rast(tohum), uc = dallar(kok, 8, 1).flatMap(({ d, p }) => (d.der ? [0.35, 0.6, 0.8, 1].map((k) => ({ d, k, xy: bez(p, k) })) : []));
  for (let i = 0; i < n; i++) { // ayçiçeği sarmalı: boşluksuz, ama düzenli görünmesin diye hafif kaydırılır
    const a = i * 2.39996 + 0.7, u = Math.sqrt((i + 0.5) / n), al = Math.sin(a) > 0 ? 0.78 : 1, x = cx + Math.cos(a) * u * rx * (0.9 + q() * 0.2) + (q() - 0.5) * 3, y = cy + Math.sin(a) * u * ry * al * (0.88 + q() * 0.24) + (q() - 0.5) * 3;
    let en = null, ue = 99; for (const e of uc) { const l = Math.hypot(e.xy[0] - x, e.xy[1] - y) + (e.d.der === 1 ? 3 : 0); if (l < ue) { ue = l; en = e; } }
    (en.d.yer ??= []).push({ k: en.k, ox: x - en.xy[0], oy: y - en.xy[1], z: q(), z2: q() });
  }
}
tacKur(KIRAZ, 1, -85, 50, 42, 40, 5);
function kirazFide(B, b) { // iki çenek yaprak ve ilk gerçek yapraklar
  const g = ara(b, 0.2, 1.8), sol = 1 - ara(b, 3, 4), h = kar(3, 19, g); if (g <= 0 || sol <= 0) return '';
  const c = kar(3, 11, ara(b, 0.3, 1.5)), ac = kar(-1.35, -0.32, ara(b, 0.4, 1.5)), yp = kar(0, 15, ara(b, 1.1, 2.2)) * sol;
  const iki = (r, a, y, en) => [yaprakD(0.3, y, r, a, en), yaprakD(-0.3, y, r, -Math.PI - a, en)];
  const [c1, c2] = iki(c * sol, ac, -h * 0.72, 0.62), [l1, l2] = iki(yp, -0.85, -h, 0.5);
  return K(`M0 0Q1.400 ${y1(-h * 0.5)} 0 ${y1(-h)}`, B.r(karis('#C46A62', '#7FB765', ara(b, 0.8, 2))), 1.9, `opacity="${y1(sol)}"`) + D(c1, B.g(['#B9E08A', '#79BF63'])) + D(c2, B.g(['#8CCB6E', '#4E9F58'])) + D(l1, B.g(YESIL.slice(0, 2))) + D(l2, B.g(YESIL.slice(1, 3))) + (yp > 3 ? K(`M0.300 ${y1(-h)}l${y1(Math.cos(-0.85) * yp * 0.85)} ${y1(Math.sin(-0.85) * yp * 0.85)}M-0.300 ${y1(-h)}l${y1(-Math.cos(-0.85) * yp * 0.85)} ${y1(Math.sin(-0.85) * yp * 0.85)}`, B.r('#D8F2B4'), 0.5, 'opacity=".8"') : '');
}
function kiraz(B, b) {
  const t = toprak(B, b, ara(b, 0.2, 0.7) * (1 - ara(b, 1.4, 2.4))), boyO = kar(0.1, 1, kis((b - 0.9) / 7.1) ** 0.66);
  const cek = ara(b, 0, 1), cekirdek = cek < 1 ? `<g transform="translate(0 ${y1(kar(-4.6, 3, cek))}) scale(${y1(kar(1, 0.5, cek) * 10) / 10}) rotate(-18)">${D(yuv(0, 0, 7.6, 6), B.g(['#F0D2A4', '#CFA06B', '#95693F'], 0.8, 0, 0.2, 1))}${K('M-7 1.200Q0 -3.600 7.200 -0.600M-6.300 2.500Q0 -1.600 6.600 1.200', B.r('#8B5E37'), 0.6, 'opacity=".7"')}${K('M1 -4.400Q4 -4 5.600 -2.200', B.r('#FFF0D2'), 1.2, 'opacity=".85"')}</g>` : '';
  if (b < 1.05) return t.arka + cekirdek + kirazFide(B, b) + t.on;
  const L = dallar(KIRAZ, b, boyO), govde = L[0], yap = ara(b, 1.4, 3.4), cicek = ara(b, 6.1, 8), tom = ara(b, 5.2, 6.4);
  // Yaprak ve çiçek öbekleri dalların ucunda ve ortasında
  const obek = [], genisle = kar(0.5, 1, ara(b, 2.2, 6.2));
  for (const { d, p, g } of L) {
    if (!d.der) continue;
    for (const { k, ox, oy, z, z2 } of d.yer || []) { const [x, y] = bez(p, k), m = g * genisle; if (g > 0.1) obek.push([x + ox * m, y + oy * m, 10.6 * kar(0.35, 1, g) * genisle * ara(g, 0.1, 0.3), z, z2]); }
  }
  const olgun = ara(b, 2.8, 5), genc = 1 - ara(b, 2.4, 6), cx = 2, cy = -90 * boyO, top = 46 * boyO + 4;
  // Işık: sağ üst aydınlık, sol alt gölge
  const ton = (x, y, z) => { const v = ((x - cx) * 0.62 - (y - cy) * 0.78) / top + (z - 0.5) * 0.62 + genc * 0.22; return v > 0.42 ? 0 : v > 0.02 ? 1 : v > -0.42 ? 2 : 3; };
  const bos = () => ['', '', '', ''], yD = bos(), yA = bos(), cD = bos(), cA = bos(), yK = bos(), pK = bos(), yKA = [], pKA = [], tomD = bos(); let goz = '', polen = '', genc0 = '';
  
  if (b < 5) { const kk = 1 - ara(b, 4.1, 5), n = 6, boy = kar(7, 13, ara(b, 1.4, 3.4)) * kk; // genç gövdede karşılıklı düzgün yapraklar
    for (let i = 0; i < n; i++) { const kt = kar(0.36, 0.99, i / (n - 1)), [x, y] = bez(govde.p, kt), sg = i % 2 ? 1 : -1, bb = boy * kar(1.06, 0.72, Math.abs(kt - 0.62) * 2) * ara(b, 1.2 + i * 0.12, 2.2 + i * 0.16); if (bb < 1) continue; const e = 0.12 + ((i * 37) % 10) * 0.055, yo = sg > 0 ? -e : Math.PI + e; yD[sg > 0 ? (i % 4 === 1 ? 0 : 1) : 2] += yaprakD(x, y, bb, yo, 0.56); genc0 += `M${y1(x)} ${y1(y)}l${y1(Math.cos(yo) * bb * 0.8)} ${y1(Math.sin(yo) * bb * 0.8)}`; } }
  if (b < 5) { const u = L.filter((x) => x.d.der === 1).sort((m, n) => m.p[3][1] - n.p[3][1])[0], bb = 11 * ara(b, 1.9, 3) * (1 - ara(b, 4, 5)); if (u && bb > 1) for (const [a, n] of [[-1.5, 0], [-0.7, 1], [-2.45, 2], [-0.1, 1], [-3.05, 2]]) yD[n] += yaprakD(u.p[3][0], u.p[3][1] + (n ? 1.5 : 0), bb * (n ? 0.9 : 0.8), a, 0.5); }
  for (const [x, y, r, z, z2] of obek) {
    if (r < 0.8) continue; const q = rast(1 + z * 1e6), arka = z < 0.36, acti = ara(cicek, z2 * 0.55, z2 * 0.55 + 0.45), t0 = ton(x, y, z2);
    if (olgun > 0.05) { if (arka) yKA.push([x, y, r * kar(0.4, 0.96, olgun) * (1 - acti * 0.3)]); else yK[t0] += lob(x, y, r * kar(0.4, 0.92, olgun) * (1 - acti * 0.45), z * 9); }
    if (acti > 0.06) { if (arka) pKA.push([x, y, r * 0.86 * acti]); else pK[t0] += lob(x, y, r * 0.9 * acti, z * 9); }
    const nY = kar(4, 13, olgun) - acti * 9;
    for (let i = 0; i < 13; i++) { const a = i * 2.4 + z * 6, u = Math.sqrt((i + 0.4 + q() * 0.4) / 13) * r * 1.12, zz = q(), yon = a + (q() - 0.5) * 1.5; if (i >= nY) continue;
      const px = x + Math.cos(a) * u, py = y + Math.sin(a) * u, sz = kar(4.4, 6.2, yap) * kar(0.82, 1.14, zz) * kar(0.3, 1, kis(nY - i)); (arka ? yA : yD)[ton(px, py, zz)] += yaprakD(px, py, sz, yon, 0.46); }
    for (let i = 0; i < 8; i++) { const a = i * 0.8976 + z * 6 + (q() - 0.5) * 0.6, u = (i < 7 ? (i % 2 ? 0.88 : 0.5) + q() * 0.26 : 0.1) * r, zz = q(), don = q() * 6.283, yas = kar(0.74, 1, q()), px = x + Math.cos(a) * u, py = y + Math.sin(a) * u, n = ton(px, py, zz), ac = kis(acti * 1.6 - zz * 0.6);
      if (tom > zz * 0.7 && ac < 0.4 && i % 2) for (const [ex, ey] of i % 4 === 1 ? [[0, 0], [2.3, 1]] : [[0, 0]]) tomD[n] += `M${y1(px + ex)} ${y1(py + ey)}v${y1(0.9 * tom)}`;
      if (ac >= 0.4) { const R = 4.5 * ac * kar(0.9, 1.06, zz); (arka ? cA : cD)[n] += cicekD(px, py, R, don, yas); if (!arka) { goz += nk(px, py); polen += [0.4, 2.5, 4.6].map((k) => nk(px + Math.cos(k + i) * 1.15, py + Math.sin(k + i) * 1.15)).join(''); } } }
  }
  const DY = (d, c, w) => K(d, B.r(c), w), koyu = (c, k = 0.2) => karis(c, '#B24A78', k);
  const kat4 = (l, renk) => [3, 2, 1, 0].map((n) => D(l[n], B.r(renk[n]))).join('');
  const agacD = (f) => L.filter(f).map(({ p, w, d }) => { const o = omurga(p, d.der === 0 ? 7 : 4), dip = d.der ? 0 : 0.85; return { o, w: (t) => w * (d.der === 0 ? kar(1, 0.66, t) + dip * Math.max(0, 1 - t * 5) ** 2 * ara(b, 3, 7) : kar(1, 0.42, t)) * 0.5 }; });
  const kalin = agacD((x) => x.d.der < 2 || x.w > 1.2), ince = L.filter((x) => !(x.d.der < 2 || x.w > 1.2)), odun = 1 - ara(b, 2.4, 4.6), kb = (c) => karis(c, '#7E9E57', odun * 0.6);
  const dalCiz = K(ince.map((x) => { const p = x.p; return `M${y1(p[0][0])} ${y1(p[0][1])}C${p.slice(1).map((a) => `${y1(a[0])} ${y1(a[1])}`).join(' ')}`; }).join(''), B.r(kb('#6A3F35')), 1)
    + [...kalin].reverse().map(({ o, w }) => D(serit(o, (t) => -w(t), w), B.g([kb('#5B332D'), kb('#8A5446'), kb('#B47A62')], 0, 0, 1, 0)) + (w(0.5) > 0.9 ? K(yan(o, (t) => w(t) * 0.72), B.r(kb('#D9A283')), Math.min(1.1, w(0.5) * 0.3), 'opacity=".7"') : '')).join('');
  // Kiraz kabuğunun yatay çizgileri
  const G = omurga(govde.p, 12), gw = kalin[0].w, kabuk = b > 3.6 ? K(G.slice(1, 12).map((o, i) => { const w = gw(o.t), a = i % 3 === 0 ? -0.75 : i % 3 === 1 ? -0.1 : -0.5, e = a + (i % 2 ? 0.75 : 0.55); return `M${y1(o.x + o.nx * w * a)} ${y1(o.y + o.ny * w * a)}Q${y1(o.x + o.nx * w * (a + e) * 0.5)} ${y1(o.y + 0.7)} ${y1(o.x + o.nx * w * e)} ${y1(o.y + o.ny * w * e)}`; }).join(''), B.r('#47251F'), 0.75, `opacity="${y1(ara(b, 3.6, 5) * 0.65)}"`) : '';
  const dokulen = B.yatak && b > 7.2 ? D([[-22, 3, 20], [-13, 7, -30], [17, 6, 50], [25, 1, 10], [6, 8, -10], [-30, 6, 80]].map(([x, y, a]) => yaprakD(x, y, 3.2, a * RAD, 0.6)).join(''), B.r(PEMBE[1]), `opacity="${y1(ara(b, 7.2, 8))}"`) : '';
  return t.arka + cekirdek + D(kume(yKA), B.r('#22624A')) + kat4(yA, ['#3F9656', '#358A52', '#2B774C', '#22624A']) + D(kume(pKA), B.r('#DE80A7')) + [3, 2, 1, 0].map((n) => DY(cA[n], ['#FFC6DA', '#FBB2CD', '#F3A0C0', '#EC92B5'][n], 2.5)).join('')
    + kirazFide(B, b) + dalCiz + kabuk + kat4(yK, ['#57AE5E', '#46A05A', '#378C54', '#2B774C']) + kat4(yD, YESIL) + (genc0 ? K(genc0, B.r('#DDF3BC'), 0.5, `opacity="${y1((1 - ara(b, 4.2, 5.2)) * 0.8)}"`) : '')
    + kat4(pK, ['#FFCFE0', '#FBBDD3', '#F3A7C5', '#E791B4']) + [3, 2, 1, 0].map((n) => DY(tomD[n], ['#FFB3CB', '#F991B3', '#EC759E', '#D55F8B'][n], 2.5 * kar(0.6, 1, tom))).join('')
    + [3, 2, 1, 0].map((n) => (cD[n] ? `<defs><path id="${B.k}c${n}" d="${cD[n]}" fill="none" stroke-linecap="round" stroke-width="2.55"/></defs><use href="#${B.k}c${n}" x="-0.5" y="0.8" stroke="${B.r(koyu(PEMBE[n], 0.3))}"/><use href="#${B.k}c${n}" stroke="${B.r(PEMBE[n])}"/>` : '')).join('') + DY(goz, '#EC6F9A', 1.25) + DY(polen, '#F9D061', 0.55) + t.on + dokulen;
}

// Evre adı resimde görüneni söyler (kullanıcı kuralı, 23 Aralık); ağaçların son evresi "Erişkin ağaç"
export const EVRE_ADI = {
  lale: ['Soğan', 'Toprağı yardı', 'İlk yaprak', 'Yapraklandı', 'Küçük tomurcuk', 'Sapı uzadı', 'Tomurcuk kızardı', 'Açılıyor', 'Çiçek açtı'],
  kiraz: ['Çekirdek', 'Çimlendi', 'Fide', 'Küçük fidan', 'Fidan', 'Genç ağaç', 'Tomurcuklandı', 'Çiçekleniyor', 'Erişkin ağaç'],
};
const CIZ = { lale, kiraz };
/** @param {string} tur @param {number} b bakım, 0–8 (ara değer olur) */
export function bitkiCiz(tur, b, isik = 'gunduz', yatak = true) { const B = boya(isik); B.yatak = yatak; return B.sar(CIZ[tur](B, kis(b, 0, 8))); }
export const cizilen = (tur) => tur in CIZ;
