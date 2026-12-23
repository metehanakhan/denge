// Hikâyenin çizimleri: on iki ayın manzarası (mevsim + ayın ışığı), sayfa resimleri. Yalnız kod; dış kaynak yok.
import { bitki, konukSvg } from './bahceCizim.js';
import { rastgele } from './turkiyeCizim.js';

const n1 = (x) => Math.round(x * 10) / 10;
const C = (x, y, r, f, ek = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}" ${ek}/>`;
const E = (x, y, a, b, f, ek = '') => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${f}" ${ek}/>`;
const P = (d, f, ek = '') => `<path d="${d}" fill="${f}" ${ek}/>`;
const G = (x, y, s, ic, ek = '') => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})" ${ek}>${ic}</g>`;
let no = 0;
const gr = (id, l) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${l.map((c, i) => `<stop offset="${n1((i / (l.length - 1)) * 100)}%" stop-color="${c}"/>`).join('')}</linearGradient>`;

// ay: [gök üst, orta, ufuk, güneş, uzak tepe, orta tepe, ön üst, ön alt, ağaç]
const AY = [
  ['#17235A', '#4A5CA8', '#C3B4E0', '#FFF6DC', '#8E9BD0', '#C4D0EE', '#F7FAFF', '#B9C8E8', '#3E6E78'],
  ['#2B3D86', '#8A7FCB', '#FFC4C0', '#FFF1D0', '#A79CD2', '#D6D2F0', '#FBFAFF', '#C2C6E6', '#457C78'],
  ['#3A78C8', '#8FC4EA', '#FBE3CF', '#FFF6CF', '#A9C9B4', '#8CC48A', '#7CC46E', '#3F8F56', '#F3A9C6'],
  ['#2F86D8', '#93D3F2', '#FFE9DD', '#FFF6CF', '#A6CDB0', '#86CB86', '#78CB69', '#358C50', '#F7B4CF'],
  ['#1E8CD8', '#7FD2EC', '#EFF9DC', '#FFF3B8', '#93CBA2', '#6DC079', '#69C65E', '#2B8649', '#5CB865'],
  ['#0E83D6', '#5CC6EE', '#FFF0C9', '#FFF0A8', '#7FBFC9', '#F2D9A2', '#F9E3B0', '#E2B878', '#3F9E62'],
  ['#0A74CC', '#46BEEA', '#FFE7B0', '#FFE98C', '#74B5C6', '#F2D398', '#FBDFA4', '#E0AE68', '#3B9A5C'],
  ['#5B3C9C', '#F0708A', '#FFC57F', '#FFEDB0', '#8D6BB0', '#EDBE8E', '#F7CF98', '#C98A5C', '#3A7F62'],
  ['#3E6FB6', '#E9B48E', '#FFE0A8', '#FFF0C0', '#B48F86', '#D9A25A', '#D98E3C', '#8E4F2C', '#E07B2E'],
  ['#4A4A9A', '#E98A6E', '#FFCF8C', '#FFEFC0', '#A4746E', '#CF8440', '#C8702E', '#7A3B26', '#D9552A'],
  ['#2C3566', '#8E6E98', '#F0B79A', '#FFE9C4', '#7C6484', '#A8653E', '#96532F', '#54291F', '#B8452A'],
  ['#0F1B4C', '#3D4FA0', '#9FB0E4', '#FFF6DC', '#7E8ECB', '#BFCDEE', '#F7FAFF', '#AFC0E6', '#2F6A64'],
];
const cam = (kar, c) => P('M-4 0V-16H4V0Z', '#6A4636') + [[-30, -12, -46], [-24, -34, -64], [-17, -54, -82]].map(([w, a, t]) => P(`M${w} ${a}L0 ${t}L${-w} ${a}Z`, c) + P(`M0 ${t}L${-w} ${a}H${-w * 0.2}Z`, '#0B2A30', 'opacity=".28"') + (kar ? P(`M${w * 0.62} ${a - 13}L0 ${t}L${-w * 0.62} ${a - 13}Q${-w * 0.3} ${a - 19} 0 ${a - 13}Q${w * 0.3} ${a - 19} ${w * 0.62} ${a - 13}Z`, '#fff') : '')).join('');
const yuvarlakAgac = (c, k) => P('M-5 0Q-3 -30 -4 -52H4Q3 -30 5 0Z', '#6E4634') + C(0, -76, 26, c) + C(-21, -58, 19, c) + C(21, -58, 19, c) + C(12, -62, 19, '#5A1E10', `opacity="${k}"`) + C(-9, -84, 11, '#fff', 'opacity=".2"');
const ev = (kar, isik) => P('M-34 0V-34H34V0Z', '#F3DEC4') + P('M8 0V-34H34V0Z', '#C79A7C', 'opacity=".55"') + P('M-42 -30L0 -64L42 -30Z', '#B8492F') + (kar ? P('M-42 -30L0 -64L42 -30Q30 -34 22 -29Q12 -36 0 -30Q-12 -36 -22 -29Q-32 -34 -42 -30Z', '#fff') : P('M0 -64L42 -30H4Z', '#7E2C20', 'opacity=".5"')) + P('M-7 0V-20A7 7 0 0 1 7 -20V0Z', '#6B3D30') + `<rect x="-27" y="-25" width="13" height="13" rx="2" fill="${isik}"/><rect x="14" y="-25" width="13" height="13" rx="2" fill="${isik}"/><path d="M-20.500 -25v13M-27 -18.500h13M20.500 -25v13M14 -18.500h13" stroke="#6B3D30" stroke-width="1.600"/>`;
const yelken = () => P('M-34 0H34Q26 16 14 16H-16Q-28 14 -34 0Z', '#C8462F') + P('M-34 0H34L32 5H-32Z', '#fff') + P('M-1 -4V-78Q34 -40 30 -4Z', '#fff') + P('M-5 -8V-66Q-28 -34 -28 -8Z', '#FFD9A0');
const semsiye = () => P('M-2 0L6 -70L9 -69L2 1Z', '#fff') + P('M-34 -56Q0 -100 48 -44Q28 -54 8 -51Q-14 -60 -34 -56Z', '#F0523E') + P('M-10 -57Q4 -84 8 -83Q20 -74 20 -52Q14 -53 8 -51Q0 -56 -10 -57Z', '#fff');
/** 380 × 824 birim manzara. ay: 0–11, null: yıl (dört mevsim bir arada) */
export function aySahnesi(ay, { kesit = '0 0 380 824', sinif = '', ic = false } = {}) {
  const yil = ay == null, a = AY[yil ? 4 : ay], m = yil ? 'yil' : ay === 11 || ay < 2 ? 'kis' : ay < 5 ? 'bahar' : ay < 8 ? 'yaz' : 'guz', k = `hy${++no}`, r = rastgele((ay ?? 20) + 5), gece = ay === 11 || ay === 0;
  let o = `<defs>${gr(`${k}g`, [a[0], a[1], a[2]])}${gr(`${k}o`, [a[6], a[7]])}${gr(`${k}d`, ['#3FB6DC', '#1577B8'])}${gr(`${k}b`, [a[5], a[7]])}<radialGradient id="${k}s"><stop offset="0" stop-color="${a[3]}" stop-opacity=".95"/><stop offset="1" stop-color="${a[3]}" stop-opacity="0"/></radialGradient></defs><rect x="-20" y="-60" width="420" height="640" fill="url(#${k}g)"/>`;
  if (gece || ay === 1) for (let i = 0; i < 44; i++) o += C(r() * 380, r() * 330, 0.6 + r() * 1.1, '#fff', `opacity="${n1(0.3 + r() * 0.7)}"`);
  const sx = ay != null && ay % 2 ? 272 : 104, sy = m === 'yaz' ? (ay === 7 ? 404 : 236) : 300;
  o += C(sx, sy, 150, `url(#${k}s)`) + (gece ? P(`M${sx + 10} ${sy - 32}a32 32 0 1 0 22 50a26 26 0 1 1 -22 -50Z`, a[3]) : C(sx, sy, 34, a[3]));
  const bulut = (x, y, s, op) => `<g class="hy-bulut" fill="#fff" opacity="${op}"><ellipse cx="${x}" cy="${y}" rx="${46 * s}" ry="${11 * s}"/><ellipse cx="${x - 15 * s}" cy="${y - 9 * s}" rx="${19 * s}" ry="${14 * s}"/><ellipse cx="${x + 12 * s}" cy="${y - 13 * s}" rx="${25 * s}" ry="${19 * s}"/></g>`;
  const bo = gece ? 0.14 : 0.8; o += bulut(300 - sx * 0.6, 196, 1.1, bo) + bulut(sx < 190 ? 306 : 70, 330, 0.74, bo) + bulut(200, 118, 0.6, bo * 0.8);
  o += P('M-20 470L40 398L78 436L132 352L196 440L246 384L300 446L346 408L400 462V600H-20Z', a[4]) + (m === 'kis' || m === 'bahar' ? P('M132 352L112 383L126 378L136 388L150 376Z', '#fff', 'opacity=".9"') + P('M246 384L231 401L244 398L262 402Z', '#fff', 'opacity=".9"') : '');
  if (m === 'yaz') {
    o += `<rect x="-20" y="446" width="420" height="160" fill="url(#${k}d)"/>` + [[sx - 40, 456, 80], [sx - 26, 468, 52], [60, 488, 60], [250, 500, 74], [140, 520, 64]].map(([x, y, w]) => `<rect class="hy-pul" x="${x}" y="${y}" width="${w}" height="3" rx="1.500" fill="${a[3]}" opacity=".6"/>`).join('') + G(sx < 190 ? 268 : 108, 486, 1.05, yelken(), 'class="hy-yelken"') + G(sx < 190 ? 70 : 320, 466, 0.42, yelken());
    o += P('M-20 556Q60 520 170 544T400 530V880H-20Z', '#fff', 'opacity=".75"') + P('M-20 564Q60 530 170 554T400 540V880H-20Z', `url(#${k}o)`) + G(290, 640, 1.25, semsiye()) + E(296, 642, 34, 6, '#8A5A30', 'opacity=".25"') + P('M238 640l38 -6l24 10l-38 7Z', '#2F9BD0') + G(70, 628, 0.9, C(0, 0, 17, '#fff') + P('M0 -17A17 17 0 0 1 15 8Q6 2 0 0Z', '#F0523E') + P('M-15 8A17 17 0 0 1 0 -17V0Q-8 2 -15 8Z', '#FFD14D'));
  } else {
    o += P('M-20 500Q70 432 170 476T400 452V640H-20Z', `url(#${k}b)`);
    const uzak = m === 'kis' ? () => cam(1, a[8]) : m === 'bahar' && ay === 4 ? () => cam(0, '#3C8F5C') : () => yuvarlakAgac(a[8], m === 'guz' ? 0.2 : 0.1);
    for (const [x, y, s] of [[36, 480, 0.5], [66, 474, 0.6], [330, 470, 0.62], [362, 476, 0.52], [298, 476, 0.46]]) o += G(x, y, s, uzak());
    o += P('M-20 566Q90 508 210 548T400 526V880H-20Z', `url(#${k}o)`) + P('M196 536Q188 566 214 596T190 690T230 824H132Q120 740 156 690T180 596T186 540Z', m === 'kis' ? '#fff' : '#F6DDB4', `opacity="${m === 'kis' ? 0.75 : 0.6}"`) + G(228, 546, 1.02, ev(m === 'kis', gece || ay === 10 ? '#FFD977' : '#9FD4EC'));
    if (m === 'kis') o += G(76, 610, 1.35, cam(1, a[8])) + G(330, 626, 1.5, cam(1, a[8])) + G(26, 640, 1.1, cam(1, a[8])) + G(276, 656, 0.95, E(0, 0, 25, 6, '#7F92C4', 'opacity=".35"') + C(0, -16, 19, '#fff') + C(0, -42, 13, '#fff') + P('M-13 -34Q0 -26 13 -34L14 -28Q0 -20 -14 -28Z', '#E8503C') + P('M8 -30l7 16l-8 2Z', '#E8503C') + P('M0 -42l14 3l-14 2Z', '#F58B2E') + C(-4, -46, 1.8, '#26304E') + C(5, -46, 1.8, '#26304E') + P('M-12 -52H12V-55H8V-69H-8V-55H-12Z', '#26304E')); // kardan adam
    if (m === 'bahar' || yil) for (const [t, x, y, s] of [['lale', 40, 640, 0.9], ['papatya', 92, 664, 0.95], ['gelincik', 296, 640, 0.92], ['lale', 342, 668, 1], ['nergis', 244, 676, 0.86], ['papatya', 20, 704, 1], ['lavanta', 370, 612, 0.8]]) o += G(x, y, s, bitki(t, 4));
    if (m === 'bahar') o += G(78, 590, 1.25, ay === 4 ? yuvarlakAgac('#59B760', 0.12) : yuvarlakAgac(a[8], 0.08)) + G(336, 584, 1.05, yuvarlakAgac(a[8], 0.08));
    if (m === 'guz') { o += G(74, 606, 1.55, yuvarlakAgac(a[8], 0.2)) + G(334, 604, 1.4, yuvarlakAgac(ay === 8 ? '#F0A93A' : '#E8892E', 0.2)); for (let i = 0; i < 26; i++) o += E(r() * 380, 610 + r() * 130, 5, 2.6, ['#F2B13C', '#DE5A2A', '#B8392A'][i % 3], `transform="rotate(${n1(r() * 60)} ${n1(190)} 660)" opacity=".85"`); o += G(270, 668, 0.95, [[-24, 0, 20], [16, 2, 24]].map(([x, y, q]) => E(x, y - q * 0.7, q, q * 0.78, '#F08A24') + E(x, y - q * 0.7, q * 0.42, q * 0.78, '#FFB04D') + P(`M${x - 3} ${y - q * 1.4}q1 -8 6 -9l2 3q-4 2 -3 7Z`, '#5F7A3C')).join('')); }
    if (yil) o += G(70, 596, 1.3, yuvarlakAgac('#F7B4CF', 0.08)) + G(334, 592, 1.3, yuvarlakAgac('#E8892E', 0.18)) + G(24, 560, 0.8, cam(0, '#2F7F60'));
  }
  const dusen = m === 'kis' ? (x, y, i) => C(x, y, 1.6 + (i % 3) * 0.8, '#fff') : m === 'guz' ? (x, y, i) => E(x, y, 6, 3.2, ['#F2B13C', '#DE5A2A', '#B8392A'][i % 3], `transform="rotate(${(i * 47) % 180} ${n1(x)} ${n1(y)})"`) : m === 'bahar' ? (x, y, i) => E(x, y, 4.4, 2.8, '#FFD3E4', `transform="rotate(${(i * 53) % 180} ${n1(x)} ${n1(y)})"`) : null;
  if (dusen) o += Array.from({ length: m === 'kis' ? 44 : 16 }, (_, i) => `<g class="hy-dus" style="--s:${n1(7 + r() * 7)}s;--g:${n1(-r() * 14)}s;--x:${n1(r() * 60 - 30)}px">${dusen(r() * 380, r() * 560 - 40, i)}</g>`).join('');
  return ic ? o : `<svg class="hy-sahne ${sinif}" viewBox="${kesit}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${o}</svg>`;
}
// Uyku: yıldızlı gök, ay ve damda uyuyan kedi
export function uykuSahnesi(gece = 20) {
  const r = rastgele(41), k = `hu${++no}`;
  let o = `<defs>${gr(`${k}g`, ['#0B1038', '#2A2A78', '#6C55B4'])}<radialGradient id="${k}s"><stop offset="0" stop-color="#FFF2C8" stop-opacity=".7"/><stop offset="1" stop-color="#FFF2C8" stop-opacity="0"/></radialGradient></defs><rect x="-20" y="-60" width="420" height="940" fill="url(#${k}g)"/>`;
  for (let i = 0; i < 70; i++) o += C(r() * 380, r() * 560, 0.6 + r(), '#fff', `opacity="${n1(0.25 + r() * 0.5)}"`);
  for (let i = 0; i < Math.min(31, gece); i++) { const x = 20 + r() * 340, y = 60 + r() * 440, s = 0.7 + r() * 0.8; if (Math.hypot(x - 290, y - 372) < 84 || (y < 210 && x < 250)) continue; o += `<path class="hy-yildiz" style="--g:${n1(-r() * 5)}s" transform="translate(${n1(x)} ${n1(y)}) scale(${n1(s)})" d="M0 -9Q1 -1 9 0Q1 1 0 9Q-1 1 -9 0Q-1 -1 0 -9Z" fill="#FFE9A8"/>`; }
  o += C(290, 372, 140, `url(#${k}s)`) + C(290, 372, 52, '#FFF2C8') + C(308, 360, 8, '#EBD8A0') + C(277, 394, 11, '#EBD8A0') + C(272, 352, 5, '#EBD8A0');
  o += P('M-20 640L120 540L260 640V880H-20Z', '#3A2A5E') + P('M-20 652L120 552L260 652V640L120 540L-20 640Z', '#5A4488') + P('M236 700H400V880H236Z', '#2C1F4C') + P('M220 704L320 632L420 704V692L320 620L220 692Z', '#4B3876') + P('M170 520h26v66l-26 -19Z', '#4B3876') + `<rect x="96" y="620" width="44" height="50" rx="6" fill="#FFD977"/><path d="M118 620v50M96 645h44" stroke="#3A2A5E" stroke-width="4"/>`;
  o += `<g class="hy-kedi" transform="translate(76 569) rotate(-35)">${E(0, -14, 33, 17, '#F2A65A') + C(27, -19, 13, '#F2A65A') + P('M18 -28L19 -41L27 -32ZM30 -32L37 -40L38 -27Z', '#F2A65A') + '<path d="M-31 -10q-15 6 -5 12q10 4 24 -2" stroke="#D98338" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M24 -20q3 3 6 0M33 -20q2 3 5 0M-12 -29q4 8 0 14M-2 -31q4 8 0 14M8 -29q4 8 0 12" stroke="#7A4A2A" stroke-width="2" fill="none" stroke-linecap="round"/>'}</g>`;
  return `<svg class="hy-sahne" viewBox="0 0 380 824" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${o}</svg>`;
}
export { konukSvg };
