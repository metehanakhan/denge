// Bahçenin ağaçları (kendi çizimimiz, SVG). Ortak yardımcılar js/bahceBitki.js'te; evre adları ve seçim js/bahceTur.js'te.
import { y1, kis, ara, kar, rast, karis, D, K, yuv, bez, omurga, duz, serit, yan, RAD, yaprakD, nk, lob, kume, toprak } from './bahceBitki.js';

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
// Beş taç yapraklı kiraz çiçeği: yuvarlak uçlu beş nokta (çok kısa yol, telefonda hafif); bakış açısıyla yassılır
const cicekD = (x, y, r, a, yas) => [0, 1, 2, 3, 4].map((i) => nk(x + Math.cos(a + i * 1.2566) * r * 0.55, y + Math.sin(a + i * 1.2566) * r * 0.55 * yas)).join('');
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
function fide(B, b, C) { // iki çenek yaprak ve ilk gerçek yapraklar
  const g = ara(b, 0.2, 1.8), sol = 1 - ara(b, 3, 4), h = kar(3, 19, g); if (g <= 0 || sol <= 0) return '';
  const c = kar(3, 11, ara(b, 0.3, 1.5)), ac = kar(-1.35, -0.32, ara(b, 0.4, 1.5)), yp = kar(0, 15, ara(b, 1.1, 2.2)) * sol;
  const iki = (r, a, y, en) => [yaprakD(0.3, y, r, a, en), yaprakD(-0.3, y, r, -Math.PI - a, en)];
  const [c1, c2] = iki(c * sol, ac, -h * 0.72, 0.62), [l1, l2] = iki(yp, -0.85, -h, 0.5);
  return K(`M0 0Q1.400 ${y1(-h * 0.5)} 0 ${y1(-h)}`, B.r(karis('#C46A62', '#7FB765', ara(b, 0.8, 2))), 1.9, `opacity="${y1(sol)}"`) + D(c1, B.g(['#B9E08A', '#79BF63'])) + D(c2, B.g(['#8CCB6E', '#4E9F58'])) + D(l1, B.g((C.fide || C.yes).slice(0, 2))) + D(l2, B.g((C.fide || C.yes).slice(1, 3))) + (yp > 3 ? K(`M0.300 ${y1(-h)}l${y1(Math.cos(-0.85) * yp * 0.85)} ${y1(Math.sin(-0.85) * yp * 0.85)}M-0.300 ${y1(-h)}l${y1(-Math.cos(-0.85) * yp * 0.85)} ${y1(Math.sin(-0.85) * yp * 0.85)}`, B.r('#D8F2B4'), 0.5, 'opacity=".8"') : '');
}
// Meyveler birbirine değmesin: yakına düşen elenir
const seyrelt = (l, en) => (en ? [...l].sort((a, c) => c[2] - a[2]).reduce((s, m) => (s.some((n) => Math.hypot(n[0] - m[0], n[1] - m[1]) < en) ? s : [...s, m]), []) : l);
// C: ağacın türü (iskelet, yaprak, gövde, çiçek, meyve). Kirazda çiçek yaprağın yerini alır (dolu); meyvelilerde çiçek seyrek açar, yerini meyveye bırakır.
function agac(B, b, C) {
  const t = toprak(B, b, ara(b, 0.2, 0.7) * (1 - ara(b, 1.4, 2.4))), boyO = kar(0.1, 1, kis((b - 0.9) / 7.1) ** 0.66);
  const cek = ara(b, 0, 1), cekirdek = cek < 1 ? `<g transform="translate(0 ${y1(kar(-4.6, 3, cek))}) scale(${y1(kar(1, 0.5, cek) * 10) / 10}) rotate(-18)">${C.cekirdek(B)}</g>` : '';
  if (b < 1.05) return t.arka + cekirdek + fide(B, b, C) + t.on;
  const L = dallar(C.isk, b, boyO), govde = L[0], yap = ara(b, 1.4, 3.4), cicek = C.dolu ? ara(b, 6.1, 8) : 0, tom = ara(b, C.dolu ? 5.2 : 4.7, C.dolu ? 6.4 : 5.7) * (C.dolu ? 1 : 1 - ara(b, 6.2, 6.8)), seyrek = C.dolu ? 0 : ara(b, 5.2, 6) * (1 - ara(b, 6.5, 7.2));
  // Yaprak ve çiçek öbekleri dalların ucunda ve ortasında
  const obek = [], genisle = kar(0.5, 1, ara(b, 2.2, 6.2));
  for (const { d, p, g } of L) {
    if (!d.der) continue;
    for (const { k, ox, oy, z, z2 } of d.yer || []) { const [x, y] = bez(p, k), m = g * genisle; if (g > 0.1) obek.push([x + ox * m, y + oy * m, (C.obek || 10.6) * kar(0.35, 1, g) * genisle * ara(g, 0.1, 0.3), z, z2]); }
  }
  const olgun = ara(b, 2.8, 5), genc = 1 - ara(b, 2.4, 6), cx = 2, cy = -90 * boyO, top = 46 * boyO + 4;
  // Işık: sağ üst aydınlık, sol alt gölge
  const ton = (x, y, z) => { const v = ((x - cx) * 0.62 - (y - cy) * 0.78) / top + (z - 0.5) * 0.62 + genc * 0.22; return v > 0.42 ? 0 : v > 0.02 ? 1 : v > -0.42 ? 2 : 3; };
  const bos = () => ['', '', '', ''], yD = bos(), yA = bos(), cD = bos(), cA = bos(), yK = bos(), pK = bos(), yKA = bos(), pKA = [], tomD = bos(); let goz = '', polen = '', genc0 = ''; const meyve = [];
  if (b < 5) { const kk = 1 - ara(b, 4.1, 5), n = 6, boy = kar(7, 13, ara(b, 1.4, 3.4)) * kk; // genç gövdede karşılıklı düzgün yapraklar
    for (let i = 0; i < n; i++) { const kt = kar(0.36, 0.99, i / (n - 1)), [x, y] = bez(govde.p, kt), sg = i % 2 ? 1 : -1, bb = boy * kar(1.06, 0.72, Math.abs(kt - 0.62) * 2) * ara(b, 1.2 + i * 0.12, 2.2 + i * 0.16); if (bb < 1) continue; const e = 0.12 + ((i * 37) % 10) * 0.055, yo = sg > 0 ? -e : Math.PI + e; yD[sg > 0 ? (i % 4 === 1 ? 0 : 1) : 2] += yaprakD(x, y, bb, yo, C.en * 1.217); genc0 += `M${y1(x)} ${y1(y)}l${y1(Math.cos(yo) * bb * 0.8)} ${y1(Math.sin(yo) * bb * 0.8)}`; } }
  if (b < 5) { const u = L.filter((x) => x.d.der === 1).sort((m, n) => m.p[3][1] - n.p[3][1])[0], bb = 11 * ara(b, 1.9, 3) * (1 - ara(b, 4, 5)); if (u && bb > 1) for (const [a, n] of [[-1.5, 0], [-0.7, 1], [-2.45, 2], [-0.1, 1], [-3.05, 2]]) yD[n] += yaprakD(u.p[3][0], u.p[3][1] + (n ? 1.5 : 0), bb * (n ? 0.9 : 0.8), a, C.en * 1.087); }
  for (const [x, y, r, z, z2] of obek) {
    if (r < 0.8) continue; const q = rast(1 + z * 1e6), arka = z < 0.36, acti = ara(cicek, z2 * 0.55, z2 * 0.55 + 0.45), t0 = ton(x, y, z2);
    if (olgun > 0.05) { if (arka) yKA[t0] += lob(x, y, r * kar(0.4, 0.96, olgun) * (1 - acti * 0.3), x); else yK[t0] += lob(x, y, r * kar(0.4, 0.92, olgun) * (1 - acti * 0.45), z * 9); }
    if (acti > 0.06) { if (arka) pKA.push([x, y, r * 0.86 * acti]); else pK[t0] += lob(x, y, r * 0.9 * acti, z * 9); }
    const nY = kar(4, 13, olgun) - acti * 9;
    for (let i = 0; i < 13; i++) { const a = i * 2.4 + z * 6, u = Math.sqrt((i + 0.4 + q() * 0.4) / 13) * r * 1.12, zz = q(), yon = a + (q() - 0.5) * 1.5; if (i >= nY) continue;
      const px = x + Math.cos(a) * u, py = y + Math.sin(a) * u, sz = kar(4.4, 6.2, yap) * kar(0.82, 1.14, zz) * kar(0.3, 1, kis(nY - i)); (arka ? yA : yD)[ton(px, py, zz)] += yaprakD(px, py, sz * C.boy, yon, C.en); }
    if (C.meyve && !arka && z2 > C.meyve.az) meyve.push([x + (z - 0.6) * r * 0.9, y + r * (0.15 + z2 * 0.5), z2, ton(x, y, 0.5)]);
    for (let i = 0; i < 8; i++) { const a = i * 0.8976 + z * 6 + (q() - 0.5) * 0.6, u = (i < 7 ? (i % 2 ? 0.88 : 0.5) + q() * 0.26 : 0.1) * r, zz = q(), don = q() * 6.283, yas = kar(0.74, 1, q()), px = x + Math.cos(a) * u, py = y + Math.sin(a) * u, n = ton(px, py, zz), ac = C.dolu ? kis(acti * 1.6 - zz * 0.6) : zz < C.cicek.sik ? kis(seyrek * 1.5 - zz * 0.5 / C.cicek.sik) : 0;
      if (tom > zz * 0.7 && ac < 0.4 && (C.dolu ? i % 2 : zz < C.cicek.sik)) for (const [ex, ey] of i % 4 === 1 ? [[0, 0], [2.3, 1]] : [[0, 0]]) tomD[n] += `M${y1(px + ex)} ${y1(py + ey)}v${y1(0.9 * tom)}`;
      if (ac >= 0.4) { const R = C.cicek.r * ac * kar(0.9, 1.06, zz); (arka ? cA : cD)[n] += cicekD(px, py, R, don, yas); if (!arka) { goz += nk(px, py); polen += [0.4, 2.5, 4.6].map((k) => nk(px + Math.cos(k + i) * 1.15, py + Math.sin(k + i) * 1.15)).join(''); } } }
  }
  const DY = (d, c, w) => K(d, B.r(c), w), koyu = (c, k = 0.2) => karis(c, C.cicek.golge, k), CC = C.cicek;
  const kat4 = (l, renk) => [3, 2, 1, 0].map((n) => D(l[n], B.r(renk[n]))).join('');
  const agacD = (f) => L.filter(f).map(({ p, w, d }) => { const o = omurga(p, d.der === 0 ? 7 : 4), dip = d.der ? 0 : 0.85; return { o, w: (t) => w * (d.der === 0 ? kar(1, 0.66, t) + dip * Math.max(0, 1 - t * 5) ** 2 * ara(b, 3, 7) : kar(1, 0.42, t)) * 0.5 }; });
  const kalin = agacD((x) => x.d.der < 2 || x.w > 1.2), ince = L.filter((x) => !(x.d.der < 2 || x.w > 1.2)), odun = 1 - ara(b, 2.4, 4.6), kb = (c) => karis(c, '#7E9E57', odun * 0.6), [g0, g1, g2, g3, gi] = C.govde;
  const dalCiz = K(ince.map((x) => { const p = x.p; return `M${y1(p[0][0])} ${y1(p[0][1])}C${p.slice(1).map((a) => `${y1(a[0])} ${y1(a[1])}`).join(' ')}`; }).join(''), B.r(kb(gi)), 1)
    + [...kalin].reverse().map(({ o, w }) => D(serit(o, (t) => -w(t), w), B.g([kb(g0), kb(g1), kb(g2)], 0, 0, 1, 0)) + (w(0.5) > 0.9 ? K(yan(o, (t) => w(t) * 0.72), B.r(kb(g3)), Math.min(1.1, w(0.5) * 0.3), 'opacity=".7"') : '')).join('');
  const G = omurga(govde.p, 12), gw = kalin[0].w, kabuk = b > 3.6 ? C.kabuk(B, G, gw, `opacity="${y1(ara(b, 3.6, 5) * 0.65)}"`) : '';
  const dokulen = B.yatak && C.dolu && b > 7.2 ? D([[-22, 3, 20], [-13, 7, -30], [17, 6, 50], [25, 1, 10], [6, 8, -10], [-30, 6, 80]].map(([x, y, a]) => yaprakD(x, y, 3.2, a * RAD, 0.6)).join(''), B.r(PEMBE[1]), `opacity="${y1(ara(b, 7.2, 8))}"`) : '';
  return t.arka + cekirdek + [3, 2, 1, 0].map((n) => D(yKA[n], B.r(C.dolu ? C.arkaK : karis(C.kume[n], C.arkaK, 0.55)))).join('') + kat4(yA, C.arka) + D(kume(pKA), B.r('#DE80A7')) + [3, 2, 1, 0].map((n) => DY(cA[n], CC.arka[n], CC.w)).join('')
    + fide(B, b, C) + dalCiz + kabuk + kat4(yK, C.kume) + kat4(yD, C.yes) + (genc0 ? K(genc0, B.r('#DDF3BC'), 0.5, `opacity="${y1((1 - ara(b, 4.2, 5.2)) * 0.8)}"`) : '')
    + kat4(pK, ['#FFCFE0', '#FBBDD3', '#F3A7C5', '#E791B4']) + [3, 2, 1, 0].map((n) => DY(tomD[n], CC.tom[n], CC.w * 0.98 * kar(0.6, 1, tom))).join('')
    + [3, 2, 1, 0].map((n) => (cD[n] ? `<defs><path id="${B.k}c${n}" d="${cD[n]}" fill="none" stroke-linecap="round" stroke-width="${CC.w}"/></defs><use href="#${B.k}c${n}" x="-0.5" y="0.8" stroke="${B.r(koyu(CC.renk[n], 0.3))}"/><use href="#${B.k}c${n}" stroke="${B.r(CC.renk[n])}"/>` : '')).join('') + DY(goz, CC.goz, CC.w * 0.49) + (CC.w > 2 ? DY(polen, '#F9D061', 0.55) : '') + (C.meyve ? C.meyve.ciz(B, b, seyrelt(meyve, (C.meyve.ara || 0) * boyO)) : '') + t.on + dokulen;
}
const KIRAZ_T = {
  isk: KIRAZ, dolu: 1, yes: YESIL, kume: ['#57AE5E', '#46A05A', '#378C54', '#2B774C'], arka: ['#3F9656', '#358A52', '#2B774C', '#22624A'], arkaK: '#22624A', en: 0.46, boy: 1, govde: ['#5B332D', '#8A5446', '#B47A62', '#D9A283', '#6A3F35'],
  cicek: { r: 4.5, sik: 1, renk: PEMBE, golge: '#B24A78', tom: ['#FFB3CB', '#F991B3', '#EC759E', '#D55F8B'], goz: '#EC6F9A', w: 2.55, arka: ['#FFC6DA', '#FBB2CD', '#F3A0C0', '#EC92B5'] },
  cekirdek: (B) => D(yuv(0, 0, 7.6, 6), B.g(['#F0D2A4', '#CFA06B', '#95693F'], 0.8, 0, 0.2, 1)) + K('M-7 1.200Q0 -3.600 7.200 -0.600M-6.300 2.500Q0 -1.600 6.600 1.200', B.r('#8B5E37'), 0.6, 'opacity=".7"') + K('M1 -4.400Q4 -4 5.600 -2.200', B.r('#FFF0D2'), 1.2, 'opacity=".85"'),
  // Kiraz kabuğunun yatay çizgileri
  kabuk: (B, G, gw, op) => K(G.slice(1, 12).map((o, i) => { const w = gw(o.t), a = i % 3 === 0 ? -0.75 : i % 3 === 1 ? -0.1 : -0.5, e = a + (i % 2 ? 0.75 : 0.55); return `M${y1(o.x + o.nx * w * a)} ${y1(o.y + o.ny * w * a)}Q${y1(o.x + o.nx * w * (a + e) * 0.5)} ${y1(o.y + 0.7)} ${y1(o.x + o.nx * w * e)} ${y1(o.y + o.ny * w * e)}`; }).join(''), B.r('#47251F'), 0.75, op),
};
export const kiraz = (B, b) => agac(B, b, KIRAZ_T);

// Boyuna çatlaklı kabuk: k tane dalgalı çizgi, burk kadar burulur
const cizgiKabuk = (renk, k, burk, kal = 0.8) => (B, G, gw, op) => K(k.map((u, j) => duz(G.slice(0, 11).map((o, i) => { const w = gw(o.t), a = u + Math.sin(i * 0.9 + j * 2) * 0.12 + (o.t - 0.5) * burk; return [o.x + o.nx * w * kis(a, -0.86, 0.86), o.y + o.ny * w * a]; }))).join(''), B.r(renk), kal, op);
const kullan = (B, ad, ic, l) => `<defs><g id="${B.k}${ad}">${ic}</g></defs>${l.map(([x, y, a, s]) => `<use href="#${B.k}${ad}" transform="translate(${y1(x)} ${y1(y)}) rotate(${Math.round(a)}) scale(${Math.round(s * 100) / 100})"/>`).join('')}`;

/* ---------- Limon: parlak koyu yaprak, beyaz çiçek, yeşilden sarıya dönen limonlar ---------- */
const LIMON = iskelet(41, { govde: 44, kalin: 7, ana: [[0.86, -150, 28, 3], [0.9, -32, 28, 3.2], [0.99, -92, 34, 1.5], [0.95, -56, 33, 2.9], [0.97, -126, 33, 2.7]] });
tacKur(LIMON, 1, -86, 43, 42, 36, 9);
const LIMON_T = {
  isk: LIMON, yes: ['#AEE070', '#66BC54', '#3A9A4C', '#2B8047'], kume: ['#4BA54C', '#369246', '#277D42', '#1D693D'], arka: ['#3F9E4E', '#338C47', '#297A42', '#226E3E'], arkaK: '#1B5F39', en: 0.4, boy: 1.12, govde: ['#5A4A38', '#8A7355', '#B79E78', '#D9C49C', '#6B5840'],
  cicek: { r: 4.4, sik: 0.3, renk: ['#FFFFFF', '#FBF8FF', '#ECE8F6', '#D6D2E6'], golge: '#6E7FA0', tom: ['#FFFFFF', '#F4EAF2', '#E2CFE0', '#C9B4CC'], goz: '#F6C445', w: 2.6, arka: ['#EDEBF6', '#DEDCEC', '#CBCADF', '#B7B8D0'] },
  cekirdek: (B) => D('M-8 1C-6 -5 2 -6.500 8.500 -1.500C5 5 -4 6 -8 1Z', B.g(['#FFF9E2', '#EBDDB2', '#C4AF7C'], 0.8, 0, 0.2, 1)) + K('M-6.500 0.600Q0 -2.400 7 -1.400M-5 2.600Q1 1.400 6 0.400', B.r('#B39B66'), 0.5, 'opacity=".7"'),
  kabuk: cizgiKabuk('#4A3B2B', [-0.6, -0.2, 0.15, 0.5], 0.2, 0.55),
  meyve: { az: 0.15, ara: 14, ciz: (B, b, l) => { const g = ara(b, 5.9, 7.7), c = ara(b, 7, 7.9); if (g < 0.05) return ''; const k = (a, z) => karis(a, z, c);
    return kullan(B, 'm', K('M-6.500 0L-8.500 -0.300', B.r('#4E8A3E'), 1.1) + D('M-6.500 0C-5.800 -5.400 2.500 -6.200 5.800 -2C7 -1.600 8.400 -1 8.400 0C8.400 1 7 1.600 5.800 2C2.500 6.200 -5.800 5.400 -6.500 0Z', B.g([k('#86BE4C', '#E8A81C'), k('#B4DC62', '#FFD028'), k('#E2F59A', '#FFEE7A')], 0, 0, 0.1, 1)) + K('M-3.500 2.800Q0 4.400 3.500 2.600', B.r('#FFFDE0'), 1.2, 'opacity=".75"') + K(['M-2 -1.500h0M1 -2.600h0M3 0.400h0M-0.600 1h0M-3.600 0.600h0'].join(''), B.r(k('#5C9A3E', '#D99A14')), 0.6, 'opacity=".6"'), l.map(([x, y, z]) => [x, y, 62 + z * 50, g * kar(0.78, 0.98, z)])); } },
};
export const limon = (B, b) => agac(B, b, LIMON_T);

/* ---------- Zeytin: kalın burgulu gövde, gümüşi ince yaprak, yeşilden mora dönen zeytinler ---------- */
const ZEYTIN = iskelet(57, { govde: 36, kalin: 11.5, ana: [[0.8, -158, 34, 2.8], [0.86, -24, 34, 3], [0.97, -104, 34, 1.5], [0.94, -54, 36, 2.6], [0.95, -134, 36, 2.4]] });
tacKur(ZEYTIN, 0, -77, 53, 37, 40, 12);
const ZEYTIN_T = {
  isk: ZEYTIN, fide: ['#C6DFA6', '#8DB781', '#639A6C'], yes: ['#DDE8C8', '#B2CBA8', '#8CB093', '#6C9680'], kume: ['#86A88B', '#6E947D', '#587F6E', '#476C5E'], arka: ['#7FA48A', '#6C937D', '#5B8470', '#4F7766'], arkaK: '#3F6254', en: 0.2, boy: 1.3, govde: ['#4E463E', '#7C7060', '#A89A84', '#CFC2A8', '#655A4C'],
  cicek: { r: 2.3, sik: 0.6, w: 1.5, arka: ['#EFE6C4', '#E2D8AE', '#D0C695', '#BDB37F'], renk: ['#FFFDF0', '#FBF3D6', '#EFE3B8', '#DCCD9C'], golge: '#7D8A5C', tom: ['#F2F0C8', '#E2E0AC', '#CBCB92', '#B0B27C'], goz: '#F0C24A' },
  cekirdek: (B) => D('M-9 0C-6.500 -4.600 6 -4.800 9.200 0C6 4.800 -6.500 4.600 -9 0Z', B.g(['#F0D3A2', '#C99A62', '#8E6238'], 0.8, 0, 0.2, 1)) + K('M-7 -0.600Q0 -3.200 7.400 -0.800M-7 0.800Q0 0.400 7.600 0.600M-5 2.400Q0 3.200 5.600 2.200', B.r('#5E3C22'), 0.6, 'opacity=".7"') + K('M0 -3Q4 -3 6 -1.500', B.r('#FCE4BE'), 0.9, 'opacity=".7"'),
  kabuk: cizgiKabuk('#3A332C', [-0.75, -0.4, -0.05, 0.3, 0.65], 0.9, 1),
  meyve: { az: 0, ciz: (B, b, l) => { const g = ara(b, 5.9, 7.4), c = ara(b, 7.05, 8); if (g < 0.05) return ''; let a = '', d = '', i = '', p = ''; l.forEach(([x, y, z], j) => { for (const [ex, ey, k] of [[0, 0, 1], [-6.5, -4.5, 0.9], [5.5, -6, 0.92]].slice(0, j % 3 ? 3 : 2)) { const X = x + ex, Y = y + ey, r = 2.5 * g * k, yol = yuv(X, Y, r, r * 1.32); if ((j + ex) % 5 === 0) a += yol; else d += yol; i += `M${y1(X + r * 0.3)} ${y1(Y - r * 0.6)}l${y1(r * 0.2)} ${y1(r * 0.45)}`; p += `M${y1(X)} ${y1(Y - r * 1.2)}l0.600 -2.200`; } });
    return K(p, B.r('#6E8F62'), 0.6) + D(d, B.r(karis('#B5D455', '#3E2C4E', c))) + D(a, B.r(karis('#9DC04A', '#7E4A72', c))) + K(i, B.r(karis('#E3F0AE', '#C3B0D8', c)), 0.9 * g, 'opacity=".85"'); } },
};
export const zeytin = (B, b) => agac(B, b, ZEYTIN_T);

/* ---------- Nar: alttan çatallı, bakır uçlu genç yaprak, ateş kırmızısı çiçek, taçlı narlar ---------- */
const NAR = iskelet(71, { govde: 30, kalin: 8.4, ana: [[0.5, -138, 37, 2.6], [0.66, -44, 37, 2.8], [0.99, -98, 44, 1.5], [0.92, -62, 38, 2.6], [0.95, -122, 38, 2.5]] });
tacKur(NAR, 0, -76, 46, 43, 40, 15);
const NAR_T = {
  isk: NAR, yes: ['#C6DC68', '#86C35A', '#4E9F52', '#38864C'], kume: ['#62A64E', '#4B944C', '#378048', '#286A42'], arka: ['#4C9A50', '#3F8A4A', '#327846', '#2A6E43'], arkaK: '#215C3B', en: 0.3, boy: 1.05, govde: ['#594339', '#87685A', '#B08F7B', '#D3B59F', '#6B5046'],
  cicek: { r: 4.7, sik: 0.24, w: 2.7, arka: ['#E8562F', '#D9452B', '#BF3326', '#A32822'], renk: ['#FF8A4C', '#FB5F33', '#E23C28', '#B9271F'], golge: '#7E1518', tom: ['#FF7A45', '#EE5330', '#D23A28', '#A82A22'], goz: '#FFD24A' },
  cekirdek: (B) => [[-5, 0, -20], [4.500, 1, 30], [0, -4.500, 5]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${D('M-3.800 1C-3.800 -2.500 -1 -4.600 1 -4.800C3.600 -3 4.400 0 3.200 2.600C1 4.600 -3 4 -3.800 1Z', B.g(['#FF8B86', '#DE2F45', '#9A1230'], 0.8, 0, 0.2, 1))}${K('M1.200 -3Q2.600 -1.800 2.500 0', '#fff', 0.9, 'opacity=".8"')}</g>`).join(''),
  kabuk: cizgiKabuk('#3F2D27', [-0.6, -0.1, 0.4], 0.5, 0.8),
  meyve: { az: 0, ara: 22, ciz: (B, b, l) => { const g = ara(b, 5.9, 7.8), c = ara(b, 6.9, 7.9); if (g < 0.05) return ''; const k = (a, z) => karis(a, z, c), yer = l.map(([x, y, z], i) => [x, y, -14 + z * 30, g * kar(0.82, 1.08, z), i]), aci = yer.reduce((m, q) => (!m || q[1] > m[1] ? q : m), null), tac = D('M-2.600 5.600L-3.800 9.800L-1.500 8.400L0 10.600L1.500 8.400L3.800 9.800L2.600 5.600Z', B.g([k('#C98A4A', '#D8453E'), k('#A86A3A', '#8E1B2C')]));
    const kure = D('M0 -7C5 -7 7.600 -3.600 7.500 0.200C7.300 4.500 4 6.800 0 6.800C-4 6.800 -7.300 4.500 -7.500 0.200C-7.600 -3.600 -5 -7 0 -7Z', B.g([k('#F0C27A', '#FF8468'), k('#DB9650', '#DD3440'), k('#A9683C', '#9A1732')], 1, 0, 0.1, 1)) + K('M0 -7V-9.500', B.r('#6E8F4E'), 1.2) + K('M3 -4.600Q5.300 -3.200 5.400 -0.600', '#fff', 1.3, 'opacity=".6"');
    return kullan(B, 'm', tac + kure, yer) + (aci && c > 0.6 ? `<g transform="translate(${y1(aci[0])} ${y1(aci[1])}) rotate(${Math.round(aci[2])}) scale(${y1(aci[3] * 10) / 10})" opacity="${y1((c - 0.6) * 2.5)}">${D('M-4 -3.500C-1 -5 3 -2.500 3.600 0.500C3.800 3 1 4.600 -1.600 3.600C-4.600 2.400 -6 -1.600 -4 -3.500Z', B.r('#FFE9C9'))}${K('M-3 -2h0M-0.800 -2.500h0M1.300 -1.200h0M-3.200 0.200h0M-1 -0.200h0M1.200 0.900h0M-1.800 2h0M0.400 2.700h0', B.r('#C4153A'), 2.1)}${K('M-2.700 -2.400h0M-0.500 -2.900h0M1.600 -1.600h0M-0.700 -0.600h0M1.500 0.500h0', '#FFB3BE', 0.6)}</g>` : ''); } },
};
export const nar = (B, b) => agac(B, b, NAR_T);

/* ---------- Çam: kozalaktan iğne yapraklı fideye; her yıl tepeden bir kat daha çıkar ---------- */
const kozalak = (B, c) => { let p = '', i = ''; for (let s = 0; s < 6; s++) { const y = -7.5 + s * 2.7, w = [2.4, 4, 5, 5.2, 4.4, 2.8][s], n = s % 2 ? 3 : 2; for (let k = 0; k < n; k++) { const x = n === 1 ? 0 : -w + (2 * w * k) / (n - 1), X = x * 0.72; p += `M${y1(X - 2.2)} ${y1(y - 1)}Q${y1(X)} ${y1(y - 2.6)} ${y1(X + 2.2)} ${y1(y - 1)}Q${y1(X + 1.8)} ${y1(y + 2.2)} ${y1(X)} ${y1(y + 2.6)}Q${y1(X - 1.8)} ${y1(y + 2.2)} ${y1(X - 2.2)} ${y1(y - 1)}Z`; i += `M${y1(X - 1.2)} ${y1(y + 1.6)}Q${y1(X)} ${y1(y + 2.5)} ${y1(X + 1.3)} ${y1(y + 1.5)}`; } } return D('M0 -10.500C6 -9.500 6.500 0 0 9C-6.500 0 -6 -9.500 0 -10.500Z', B.r(c[2])) + D(p, B.g([c[0], c[1]], 1, 0, 0, 1)) + K(i, B.r(c[3]), 0.6, 'opacity=".8"'); };
export function cam(B, b) {
  const t = toprak(B, b, ara(b, 0.2, 0.7) * (1 - ara(b, 1.4, 2.4))), T = kis((b - 0.3) / 7.7) ** 1.12 * 124 + 9 * ara(b, 0.2, 1), q = rast(17), kat = [], cek = 1 - ara(b, 0.15, 1);
  const w0 = kar(0.8, 4.6, ara(b, 1, 8)), ag = b > 0.25 ? D(`M${y1(-w0 * 1.25)} 0Q${y1(-w0 * 0.6)} ${y1(-T * 0.2)} -0.500 ${y1(-T * 0.96)}H0.500Q${y1(w0 * 0.6)} ${y1(-T * 0.2)} ${y1(w0 * 1.25)} 0Z`, B.g([karis('#7E9E57', '#5B3A2A', ara(b, 1.5, 4)), karis('#9CC06A', '#8A5C41', ara(b, 1.5, 4)), karis('#BBDA85', '#B98662', ara(b, 1.5, 4))], 0, 0, 1, 0)) + (b > 4 ? K('M-3.400 -3l2.600 -0.800M0.400 -5.500l2.600 0.600M-2.600 -8.500l2.400 -0.500M0.600 -11.500l2 0.500', B.r('#4A2C20'), 0.7, 'opacity=".7"') : '') : '';
  // Katlar gövdede yerinde durur; gövde uzadıkça hem genişler hem üstüne yenisi gelir
  for (let j = 0; j < 11; j++) {
    const y = 19 + j * 10.2, ust = T - y; if (ust < 1.5) { for (let i = 0; i < 40; i++) q(); continue; }
    const W = Math.min(ust * 0.46, (136 - y) * 0.335) + 1.5, n = 7, ig = ['', '', ''], sar = []; let don = '';
    for (let i = 0; i < n; i++) { const u = -1 + (2 * i) / (n - 1) + (q() - 0.5) * 0.1, z = q(), sark = W * kar(0.16, 0.42, 1 - Math.abs(u) * 0.55) + (q() - 0.5) * 2, x1 = u * W, p = [[0, -y - W * 0.16], [x1 * 0.4, -y - W * 0.12], [x1 * 0.75, -y + sark * 0.55], [x1, -y + sark * 0.86 - Math.abs(u) * W * 0.14]], o = omurga(p, 6), L = kar(3, 6.2, kis(W / 34));
      sar.push(p[3]); don += `M0 ${y1(p[0][1])}C${p.slice(1).map((a) => `${y1(a[0])} ${y1(a[1])}`).join(' ')}`;
      const yn = Math.atan2(p[3][1] - p[1][1], p[3][0] - p[1][0]);
      for (let k = 1; k <= 6; k++) for (const s of [-1, 1, 0]) { const g = o[k], a = yn + s * 0.85 + (z - 0.5) * 0.2, l = L * (k === 6 ? 1.05 : 0.9), tn = k > 3 ? (u * 0.7 + s * (u >= 0 ? -0.35 : 0.35) + z * 0.5 > 0.25 ? 0 : 1) : (u + z > 0.7 ? 1 : 2); ig[tn] += `M${y1(g.x)} ${y1(g.y)}l${y1(Math.cos(a) * l)} ${y1(Math.sin(a) * l)}`; } }
    const s = [...sar].sort((a, c) => a[0] - c[0]), kal = kar(0.7, 1.25, kis(W / 30));
    kat.push(D(`M0 ${y1(-y - W * 0.42)}${s.map(([x, Y]) => `L${y1(x * 0.94)} ${y1(Y)}`).join('')}Z`, B.g(['#2E7D58', '#1C5B45']), W < 6 ? 'opacity=".5"' : '') + K(don, B.r('#6B4632'), kal * 0.7, 'opacity=".6"') + K(ig[2], B.r('#24694E'), kal) + K(ig[1], B.r('#3F9468'), kal) + K(ig[0], B.r('#86CB8C'), kal * 0.92));
  }
  // Tepe sürgünü ve fidenin ilk iğneleri
  const tl = kar(5, 8, ara(b, 1, 5)) * ara(b, 0.3, 1.2), tepe = b > 0.3 ? K([-1.25, -0.8, -0.4, 0, 0.4, 0.8, 1.25].map((a) => `M0 ${y1(-T * 0.95)}l${y1(Math.sin(a) * tl)} ${y1(-Math.cos(a) * tl)}`).join(''), B.r('#5DB47A'), kar(1.1, 1.3, ara(b, 1, 5))) + K([-0.6, 0.2, 0.62].map((a) => `M0 ${y1(-T * 0.95)}l${y1(Math.sin(a) * tl * 0.9)} ${y1(-Math.cos(a) * tl * 0.9)}`).join(''), B.r('#B5E3A0'), 0.8) : '';
  const kg = ara(b, 6.2, 7.3), kc = ara(b, 7, 7.9), KZ = [[-24, -26, 0.62], [15, -24, 0.7], [28, -38, 0.55], [-13, -48, 0.6], [17, -61, 0.56], [-20, -66, 0.5], [3, -84, 0.52], [-3, -34, 0.66]];
  const koz = kg > 0.05 ? kullan(B, 'k', kozalak(B, [karis('#A9CE72', '#D29A62', kc), karis('#6E9E4E', '#935A34', kc), karis('#4B7A42', '#5B3420', kc), karis('#DDF0A8', '#F2CDA0', kc)]), KZ.map(([x, y, s], i) => [x, y, (i % 3 - 1) * 12, s * kg])) : '';
  const ilk = cek > 0.02 ? `<g transform="translate(0 ${y1(kar(-7, 2, 1 - cek))}) rotate(-68) scale(1.2)" opacity="${y1(cek)}">${kozalak(B, ['#D29A62', '#935A34', '#5B3420', '#F2CDA0'])}</g>` : '';
  return t.arka + ilk + ag + kat.join('') + tepe + koz + t.on;
}
