// Bahçenin ağaçları (kendi çizimimiz, SVG). Ortak yardımcılar js/bahceBitki.js'te; evre adları ve seçim js/bahceTur.js'te.
import { y1, kis, ara, kar, rast, karis, D, K, yuv, bez, omurga, serit, yan, RAD, yaprakD, nk, lob, kume, toprak } from './bahceBitki.js';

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
function kirazFide(B, b) { // iki çenek yaprak ve ilk gerçek yapraklar
  const g = ara(b, 0.2, 1.8), sol = 1 - ara(b, 3, 4), h = kar(3, 19, g); if (g <= 0 || sol <= 0) return '';
  const c = kar(3, 11, ara(b, 0.3, 1.5)), ac = kar(-1.35, -0.32, ara(b, 0.4, 1.5)), yp = kar(0, 15, ara(b, 1.1, 2.2)) * sol;
  const iki = (r, a, y, en) => [yaprakD(0.3, y, r, a, en), yaprakD(-0.3, y, r, -Math.PI - a, en)];
  const [c1, c2] = iki(c * sol, ac, -h * 0.72, 0.62), [l1, l2] = iki(yp, -0.85, -h, 0.5);
  return K(`M0 0Q1.400 ${y1(-h * 0.5)} 0 ${y1(-h)}`, B.r(karis('#C46A62', '#7FB765', ara(b, 0.8, 2))), 1.9, `opacity="${y1(sol)}"`) + D(c1, B.g(['#B9E08A', '#79BF63'])) + D(c2, B.g(['#8CCB6E', '#4E9F58'])) + D(l1, B.g(YESIL.slice(0, 2))) + D(l2, B.g(YESIL.slice(1, 3))) + (yp > 3 ? K(`M0.300 ${y1(-h)}l${y1(Math.cos(-0.85) * yp * 0.85)} ${y1(Math.sin(-0.85) * yp * 0.85)}M-0.300 ${y1(-h)}l${y1(-Math.cos(-0.85) * yp * 0.85)} ${y1(Math.sin(-0.85) * yp * 0.85)}`, B.r('#D8F2B4'), 0.5, 'opacity=".8"') : '');
}
export function kiraz(B, b) {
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
