// Bahçenin çizimleri (kendi çizimimiz, SVG): 14 bitkinin dört evresi, konuklar ve günün ışığına göre sahne.
import { bitkiCiz, cizilen } from './bahceBitki.js';
const n1 = (x) => Math.round(x * 10) / 10;
const P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const C = (x, y, r, f, e = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}" ${e}/>`;
const E = (x, y, rx, ry, f, a = 0, e = '') => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${f}"${a ? ` transform="rotate(${a} ${n1(x)} ${n1(y)})"` : ''} ${e}/>`;
const sap = (d, w = 3, c = '#3E9A5B') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const Y1 = '#4FB86C', Y2 = '#2F8A50';
const yaprak = (x, y, b, a, c = Y1, c2 = Y2) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${a})">${P(`M0 0C${n1(b * 0.25)} ${n1(-b * 0.36)} ${n1(b * 0.75)} ${n1(-b * 0.32)} ${n1(b)} 0C${n1(b * 0.75)} ${n1(b * 0.2)} ${n1(b * 0.25)} ${n1(b * 0.22)} 0 0Z`, c)}${P(`M0 0C${n1(b * 0.3)} ${n1(b * 0.03)} ${n1(b * 0.7)} ${n1(b * 0.03)} ${n1(b)} 0C${n1(b * 0.75)} ${n1(b * 0.2)} ${n1(b * 0.25)} ${n1(b * 0.22)} 0 0Z`, c2)}</g>`;
const tac = (x, y, r, n, w, c, c2, ic, icR, aci = 0) => Array.from({ length: n }, (_, i) => { const a = aci + (360 / n) * i; return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(a)})">${E(0, -r * 0.6, w, r * 0.46, i % 2 ? c2 : c)}</g>`; }).join('') + C(x, y, icR, ic) + C(x - icR * 0.25, y - icR * 0.3, icR * 0.45, '#fff', 'opacity=".35"');
// Taban (0,0); yaklaşık 100 birim yüksek
const filiz = () => sap('M0 0Q1 -9 0 -17', 3.2) + yaprak(0, -16, 15, -36) + `<g transform="scale(-1 1)">${yaprak(0, -14, 13, -30)}</g>`;
const cicekFidan = () => sap('M0 0Q2 -20 0 -36', 3.4) + yaprak(0, -10, 24, -34) + `<g transform="scale(-1 1)">${yaprak(0, -16, 22, -38)}${yaprak(0, -30, 14, -50)}</g>` + yaprak(0, -32, 14, -58);
const agacGovde = (h, w) => P(`M${-w} 0Q${-w * 0.5} ${-h * 0.5} ${-w * 0.55} ${-h}H${w * 0.55}Q${w * 0.5} ${-h * 0.5} ${w} 0Z`, '#8A5A3E') + P(`M${w * 0.1} 0Q${w * 0.2} ${-h * 0.5} ${w * 0.1} ${-h}H${w * 0.55}Q${w * 0.5} ${-h * 0.5} ${w} 0Z`, '#643D2C', 'opacity=".5"');
const agacFidan = (c = Y1, c2 = Y2) => sap('M0 0V-34', 4.5, '#8A5A3E') + C(0, -46, 15, c) + C(-9, -38, 9, c) + C(9, -38, 9, c2);
const agacGenc = (c, c2) => agacGovde(46, 5) + C(0, -72, 25, c) + C(-18, -58, 17, c) + C(18, -58, 17, c2) + C(-6, -80, 9, '#fff', 'opacity=".14"');
const agacTam = (c, c2, meyve) => agacGovde(54, 7) + C(0, -94, 30, c) + C(-27, -72, 24, c) + C(27, -72, 24, c2) + C(8, -68, 24, c2) + C(-8, -72, 22, c) + C(-12, -104, 12, '#fff', 'opacity=".14"') + meyve;
const nokta = (l, f) => l.map(([x, y, a = 1]) => f(x, y, a)).join('');
const MEYVE = [[-32, -70], [-15, -92], [6, -110], [22, -92], [36, -70], [-20, -58], [4, -76], [20, -58], [-4, -98]];
const cicekli = (x, y) => tac(x, y, 7, 5, 2.8, '#FFD3E4', '#FFB4D1', '#F2B632', 1.6);
const T = {
  lale: { t: () => cicekFidan() + sap('M0 -36V-54', 3.4) + P('M-7 -54Q-9 -68 0 -74Q9 -68 7 -54Q0 -49 -7 -54Z', '#63B56E'), a: () => sap('M0 0Q2 -34 0 -62', 4) + yaprak(0, -4, 46, -62) + `<g transform="scale(-1 1)">${yaprak(0, -4, 42, -56)}</g>` + P('M-16 -84Q-18 -62 0 -58Q18 -62 16 -84L8 -74L0 -90L-8 -74Z', '#E8364F') + P('M0 -90L8 -74L16 -84Q18 -62 0 -58Z', '#B81F3E', 'opacity=".55"') + P('M-8 -74Q-8 -64 0 -60Q8 -64 8 -74L0 -90Z', '#FF6B7A') },
  papatya: { t: () => cicekFidan() + sap('M0 -36V-52', 3) + C(0, -56, 7, '#7CC480') + C(0, -59, 4, '#FFF8E8'), a: () => sap('M0 0Q-3 -30 0 -62') + sap('M0 -22Q12 -30 20 -44', 2.6) + sap('M0 -16Q-14 -24 -21 -34', 2.6) + yaprak(0, -8, 24, -20) + `<g transform="scale(-1 1)">${yaprak(0, -10, 20, -10)}</g>` + tac(0, -66, 20, 12, 4, '#FFFFFF', '#F0EDF8', '#F9B42B', 6.6) + tac(21, -47, 13, 10, 3, '#FFFFFF', '#F0EDF8', '#F9B42B', 4.4) + tac(-22, -37, 11, 10, 2.6, '#FFFFFF', '#F0EDF8', '#F9B42B', 3.8) },
  lavanta: { t: () => [-14, -5, 5, 14].map((x) => sap(`M0 0Q${x * 0.4} -20 ${x} -44`, 2.4, '#6FA57C') + E(x, -48, 2.6, 6, '#8FA9A0')).join(''), a: () => [-26, -15, -5, 6, 17, 28].map((x, i) => { const h = 58 + (i % 3) * 9; return sap(`M0 0Q${x * 0.35} ${-h * 0.5} ${x} ${-h}`, 2.4, '#6FA57C') + Array.from({ length: 6 }, (_, j) => E(x + (j % 2 ? 2.6 : -2.6), -h - j * 5, 3.8, 4, j % 2 ? '#9A7BE8' : '#7C5BD6')).join('') + E(x, -h - 31, 2.8, 4.4, '#B9A1F5'); }).join('') },
  aycicegi: { t: () => sap('M0 0V-58', 4.6) + yaprak(0, -18, 30, -26) + `<g transform="scale(-1 1)">${yaprak(0, -30, 28, -26)}</g>` + C(0, -64, 11, '#5FB068') + C(0, -66, 6, '#E9C64A'), a: () => sap('M0 0Q3 -44 0 -88', 5.4) + yaprak(0, -20, 36, -22) + `<g transform="scale(-1 1)">${yaprak(0, -36, 34, -22)}</g>` + yaprak(1, -56, 22, -32) + tac(0, -98, 31, 16, 5.4, '#FFC62E', '#F59E1B', '#7A4326', 13.5) + C(0, -98, 9, '#5A2E1C') + nokta([[-4, -102], [3, -101], [-1, -96], [5, -95], [-5, -95]], (x, y) => C(x, y, 1.2, '#C98A4A')) },
  gelincik: { t: () => cicekFidan() + sap('M0 -36Q4 -48 8 -52', 2.6) + E(9, -48, 4.4, 7, '#6DB071', 12), a: () => sap('M0 0Q-4 -30 0 -60', 2.8) + sap('M0 -12Q14 -24 20 -46', 2.4) + yaprak(0, -6, 26, -14) + `<g transform="scale(-1 1)">${yaprak(0, -8, 24, -18)}</g>` + [[0, -68, 1], [21, -52, 0.68]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${E(-10, 0, 13, 12, '#E2362F', -14) + E(10, 0, 13, 12, '#C92127', 14) + E(0, -8, 13, 11, '#F2524A') + E(0, 8, 12, 9, '#E2362F') + C(0, 0, 5.5, '#2A1A2C') + nokta([[-5, -5], [5, -5], [0, 7], [-7, 2], [7, 2]], (a, b) => C(a, b, 1.1, '#2A1A2C'))}</g>`).join('') },
  gul: { t: () => cicekFidan() + sap('M0 -36V-52', 3) + P('M-6 -50Q-7 -62 0 -68Q7 -62 6 -50Z', '#E56A8C') + P('M-7 -48Q0 -58 7 -48L0 -44Z', '#4FA765'), a: () => sap('M0 0Q2 -28 0 -56', 3.6) + sap('M0 -20Q-14 -30 -20 -44', 2.8) + yaprak(0, -14, 24, -24) + yaprak(0, -34, 18, -34) + `<g transform="scale(-1 1)">${yaprak(0, -10, 20, -10)}</g>` + [[0, -68, 1], [-21, -51, 0.64]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${C(0, 0, 18, '#D93B6A') + E(-9, 5, 12, 11, '#EC5E86') + E(9, 5, 12, 11, '#C22A5B') + E(0, -6, 14, 10, '#F27A9B') + E(0, 0, 9, 8, '#D93B6A') + '<path d="M-6 0a6 6 0 0 1 11 -3a4 4 0 0 1 -6 6" fill="none" stroke="#8E1C45" stroke-width="2" stroke-linecap="round"/>'}</g>`).join('') },
  nergis: { t: () => [-7, 0, 7].map((x) => yaprak(x * 0.4, 0, 44, -90 + x * 2)).join('') + E(0, -52, 4, 8, '#D9D67A'), a: () => [-10, 10].map((x) => yaprak(x * 0.3, 0, 52, -90 + x * 1.8)).join('') + sap('M0 0V-62', 3.4) + sap('M2 -8Q16 -30 21 -46', 2.6) + tac(0, -68, 21, 6, 6.6, '#FFF0A8', '#FFE27A', '#F59E1B', 7.6) + C(0, -68, 4.4, '#D97A12') + tac(22, -51, 13, 6, 4.2, '#FFF0A8', '#FFE27A', '#F59E1B', 4.8) },
  sumbul: { t: () => [-10, 0, 10].map((x) => yaprak(x * 0.3, 0, 36, -90 + x * 2.4)).join('') + E(0, -36, 6, 13, '#7FA7C9'), a: () => [-14, -7, 7, 14].map((x) => yaprak(x * 0.3, 0, 40, -90 + x * 2.2)).join('') + sap('M0 0V-40', 5, '#5DAA6B') + Array.from({ length: 8 }, (_, j) => [-1, 0, 1].map((k) => tac(k * (11 - j * 0.9), -30 - j * 6.4 - (k ? 0 : 3), 6.6, 5, 2.4, j % 2 ? '#5F8DF2' : '#7BA5FF', '#4B76E0', '#E9F0FF', 1.5, j * 14)).join('')).join('') },
  ortanca: { t: () => cicekFidan() + C(0, -46, 9, '#8CC98F'), a: () => sap('M0 0V-40', 4) + sap('M0 -10Q18 -20 24 -36', 3) + sap('M0 -8Q-16 -18 -24 -32', 3) + [[0, -58, 21, 0], [27, -44, 15, 1], [-27, -42, 15, 2]].map(([x, y, r, q]) => C(x, y, r, ['#B77BE0', '#7C9BF0', '#E588C4'][q]) + Array.from({ length: r > 18 ? 11 : 7 }, (_, i) => { const a = i * 2.4, d = r * 0.86 * Math.sqrt((i + 0.4) / (r > 18 ? 11 : 7)); return tac(x + Math.cos(a) * d, y + Math.sin(a) * d, 6.4, 4, 2.9, ['#D7A8F5', '#A9C0FF', '#FFB4DE'][q], ['#C48DEA', '#8DA9F7', '#F59ACF'][q], '#FFF6D8', 1.3, i * 30); }).join('')).join('') + yaprak(0, -16, 26, -8) + `<g transform="scale(-1 1)">${yaprak(0, -14, 26, -6)}</g>` },
  kiraz: { f: () => agacFidan('#F7B6CF', '#EB93B6'), t: () => agacGenc('#F9C3D8', '#EFA0C0'), a: () => agacTam('#FBC7DB', '#F1A3C3', nokta(MEYVE, cicekli)) },
  limon: { f: () => agacFidan(), t: () => agacGenc('#5CBF74', '#38955A'), a: () => agacTam('#57BB70', '#338F55', nokta(MEYVE, (x, y) => E(x, y, 5, 6.4, '#FFD737', 18) + E(x - 1.6, y - 2, 1.5, 2.2, '#FFF3B0', 18))) },
  zeytin: { f: () => agacFidan('#9DBE9A', '#76997A'), t: () => agacGenc('#A6C5A2', '#7BA081'), a: () => agacTam('#A3C2A0', '#789D7E', nokta(MEYVE, (x, y) => yaprak(x - 5, y, 11, -24, '#C5DBBE', '#93B392') + E(x + 3, y + 3, 3, 4.2, '#4A3A5E'))) },
  nar: { f: () => agacFidan(), t: () => agacGenc('#63B868', '#3F8E52'), a: () => agacTam('#5FB566', '#3B894E', nokta(MEYVE, (x, y) => C(x, y, 5.8, '#D93A3F') + C(x - 1.8, y - 1.8, 1.7, '#FF9A8F') + P(`M${x - 2.4} ${y - 5}l1 -3.600l1.400 2l1.400 -2l1 3.600Z`, '#A3222E'))) },
  cam: { f: () => sap('M0 0V-12', 4, '#8A5A3E') + P('M-14 -8L0 -40L14 -8Z', '#3E9A6A') + P('M0 -40L14 -8H0Z', '#2A7550'), t: () => sap('M0 0V-14', 6, '#8A5A3E') + P('M-22 -12L0 -52L22 -12ZM-16 -36L0 -76L16 -36Z', '#3E9A6A') + P('M0 -52L22 -12H0ZM0 -76L16 -36H0Z', '#2A7550'), a: () => sap('M0 0V-16', 8, '#8A5A3E') + [[-14, 32, 44], [-42, 26, 40], [-70, 19, 40]].map(([y, w, h]) => P(`M${-w} ${y}Q0 ${y + 7} ${w} ${y}L0 ${y - h}Z`, '#3E9A6A') + P(`M0 ${y + 3.4}Q${w * 0.5} ${y + 3.4} ${w} ${y}L0 ${y - h}Z`, '#2A7550')).join('') + nokta([[-16, -20], [12, -26], [-8, -48], [10, -54], [-2, -76]], (x, y) => E(x, y, 3, 4.6, '#A5673C')) },
};
export const AGACLAR = new Set(['kiraz', 'limon', 'zeytin', 'nar', 'cam']);
const EVRE_BAKIM = [0, 1, 3, 5, 8];
export function bitki(tur, evre) {
  if (cizilen(tur)) return evre > 0 ? bitkiCiz(tur, EVRE_BAKIM[evre], 'gunduz', false) : '';
  const b = T[tur];
  if (!b || evre <= 0) return '';
  if (evre === 1) return filiz();
  if (evre === 2) return b.f ? b.f() : cicekFidan();
  return evre === 3 ? b.t() : b.a();
}
const KONUKLAR = {
  kelebek: `<g class="bh-kelebek"><g class="kanat">${E(-6, -3, 7, 5.4, '#FF9A3D', 28) + E(-5, 4, 4.8, 4, '#FFC24A', -20)}</g><g class="kanat sag">${E(6, -3, 7, 5.4, '#FF9A3D', -28) + E(5, 4, 4.8, 4, '#FFC24A', 20)}</g>${E(0, 0, 1.5, 6, '#4A2A2C')}</g>`,
  ari: `<g class="bh-ari">${E(-2, -6, 4, 6, '#E8F4FF', -24, 'opacity=".9"') + E(4, -6, 4, 6, '#E8F4FF', 24, 'opacity=".9"') + E(0, 0, 8, 5.4, '#FFC62E') + '<path d="M-2.500 -5V5M2 -5.200V5.200" stroke="#3A2430" stroke-width="2.200"/>' + C(6.500, -1, 1.1, '#3A2430')}</g>`,
  kus: `<g class="bh-kus">${E(0, 0, 12, 9, '#B97A4E') + E(2, 3, 9, 6, '#F3E2CC') + C(9, -7, 6.4, '#9A5F3A') + P('M14 -8l6 2l-6 2Z', '#F2A33A') + C(11, -8.500, 1.2, '#2A1A1C') + P('M-10 -2l-11 -5l2 8Z', '#7A4A30') + E(-2, -1, 7, 4.6, '#7A4A30', 14) + '<path d="M-1 8v6M4 8v6" stroke="#7A4A30" stroke-width="1.600"/>'}</g>`,
  kirpi: `<g>${P('M-24 0Q-26 -22 -2 -24Q18 -23 19 -6L24 -3Q24 1 18 0Z', '#7A5644')}${Array.from({ length: 9 }, (_, i) => { const a = -170 + i * 17, x = -4 + Math.cos((a * Math.PI) / 180) * 21, y = -2 + Math.sin((a * Math.PI) / 180) * 22; return P(`M${n1(x - 3)} ${n1(y + 3)}L${n1(x * 1.22)} ${n1(y * 1.24)}L${n1(x + 4)} ${n1(y + 3)}Z`, '#5A3C30'); }).join('')}${P('M8 0Q6 -13 17 -11L25 -3Q24 1 18 0Z', '#E9C6A2')}${C(17, -6, 1.5, '#2A1A1C') + C(25, -3, 1.9, '#2A1A1C') + E(-10, 1, 4, 2, '#5A3C30') + E(9, 1, 4, 2, '#5A3C30')}</g>`,
  kedi: `<g>${P('M-16 0Q-20 -26 0 -28Q18 -26 16 0Z', '#F2A65A') + C(0, -36, 14, '#F2A65A') + P('M-13 -42L-11 -56L-3 -48ZM13 -42L11 -56L3 -48Z', '#F2A65A') + P('M-10 -44L-9.500 -51L-5 -47ZM10 -44L9.500 -51L5 -47Z', '#FFD3B8') + E(0, -31, 7, 5, '#FFF1E0') + '<path d="M-8 -37q2.500 2.600 5 0M3 -37q2.500 2.600 5 0M0 -33v2q-2 2 -4 .500M0 -31q2 2 4 .500" stroke="#4A2A2C" stroke-width="1.700" fill="none" stroke-linecap="round"/>' + P('M-1.800 -34.500h3.600L0 -32.600Z', '#E26A6A') + '<path d="M15 -4q14 -2 12 -16" stroke="#E08F42" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-9 -24h5M-10 -18h6M10 -21h-5" stroke="#D98236" stroke-width="2.400" stroke-linecap="round"/>' + E(-6, 0, 5, 3, '#FFF1E0') + E(6, 0, 5, 3, '#FFF1E0')}</g>`,
};
// Günün ışığı (saat): sabah, gündüz, akşam, gece
const ISIK = {
  sabah: { gok: ['#7FA8E8', '#F6C3C0', '#FFE6C9'], tepe: ['#A9CBB5', '#7DB58C'], cim: ['#8ACB7C', '#4FA05F'], gunes: '#FFF3D0', yer: '#7A5138' },
  gunduz: { gok: ['#49AEE6', '#A6DDF2', '#EAF7E8'], tepe: ['#8CCFA0', '#5DB477'], cim: ['#7DCB68', '#3F9A55'], gunes: '#FFF6C4', yer: '#7A5138' },
  aksam: { gok: ['#4B3A8C', '#E8788A', '#FFC98F'], tepe: ['#8E6A9E', '#5F5C93'], cim: ['#5E9A72', '#2F6A5B'], gunes: '#FFE9B8', yer: '#5E3C36' },
  gece: { gok: ['#0E1540', '#273675', '#5B5FA0'], tepe: ['#35477F', '#26376A'], cim: ['#2F6B66', '#1B4650'], gunes: '#FFF3D0', yer: '#3C2C3C', gece: 1 },
};
export const isikSaati = (h) => (h < 5 || h >= 21 ? 'gece' : h < 9 ? 'sabah' : h < 17 ? 'gunduz' : 'aksam');
// 12 yer: 0–3 ön, 4–7 orta, 8–11 arka
export const YERLER = [[62, 486, 1.02], [150, 498, 1.06], [236, 490, 1.03], [322, 500, 1.05], [44, 400, 0.84], [138, 406, 0.86], [236, 402, 0.85], [334, 408, 0.86], [62, 318, 0.74], [152, 312, 0.72], [240, 318, 0.74], [328, 312, 0.73]];
const KONUK_YERI = { kelebek: [206, 366, 1.1], ari: [104, 344, 1], kus: [292, 262, 0.95], kirpi: [196, 540, 1.05], kedi: [338, 556, 0.98] };
let no = 0;
/** @param {{ bitkiler: {tur:string,evre:number,i:number}[], konuklar?: string[], isik?: string, buyuyen?: number }} o */
export function bahceSvg({ bitkiler, konuklar = [], isik = 'gunduz', buyuyen = -1, sinif = '', kesit = '0 0 380 600', oran = 'slice', buyuyenler = new Set() }) {
  const Q = ISIK[isik] || ISIK.gunduz, k = `bh${++no}`, g = (id, st) => `<linearGradient id="${k}${id}" x1="0" y1="0" x2="0" y2="1">${st.map((c, i) => `<stop offset="${i / (st.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  let o = `<defs>${g('g', Q.gok)}${g('c', Q.cim)}${g('t', Q.tepe)}<radialGradient id="${k}s"><stop offset="0" stop-color="${Q.gunes}" stop-opacity=".9"/><stop offset="1" stop-color="${Q.gunes}" stop-opacity="0"/></radialGradient></defs><rect x="-10" y="-10" width="400" height="330" fill="url(#${k}g)"/>`;
  if (Q.gece) for (let i = 0; i < 38; i++) o += C((i * 83) % 380, (i * 47) % 190, 0.6 + (i % 3) * 0.4, '#fff', `opacity="${0.3 + (i % 5) * 0.13}"`);
  o += C(288, 116, 96, `url(#${k}s)`) + (Q.gece ? P('M294 92a25 25 0 1 0 17 39a20 20 0 1 1 -17 -39Z', Q.gunes) : C(288, 116, 25, Q.gunes));
  const bulut = (x, y, s) => `<g fill="#fff" opacity="${Q.gece ? 0.16 : 0.82}" class="bh-bulut">${E(x, y, 36 * s, 9 * s, '#fff') + E(x - 13 * s, y - 8 * s, 16 * s, 12 * s, '#fff') + E(x + 9 * s, y - 10 * s, 20 * s, 15 * s, '#fff')}</g>`;
  o += bulut(86, 96, 1) + bulut(196, 58, 0.62) + bulut(338, 188, 0.6);
  o += P('M-10 236Q40 186 104 214T214 196T306 210T390 190V330H-10Z', `url(#${k}t)`, 'opacity=".72"') + P('M-10 262Q70 226 150 246T300 236T390 250V340H-10Z', `url(#${k}t)`);
  // Ev, çit ve arka ağaçlar
  o += [[20, 254, 0.42], [44, 258, 0.36], [352, 250, 0.46], [372, 256, 0.4], [330, 256, 0.32]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" opacity=".9">${T.cam.a()}</g>`).join('');
  o += `<g transform="translate(108 252)">${P('M-26 0V-24H26V0Z', '#FFF3DE') + P('M4 0V-24H26V0Z', '#D9B79C', 'opacity=".45"') + P('M-32 -22L0 -46L32 -22Z', '#D9603F') + P('M0 -46L32 -22H4Z', '#A84432', 'opacity=".6"') + P('M-6 0V-14A6 6 0 0 1 6 -14V0Z', '#7A4A3A')}<rect x="-20" y="-18" width="9" height="9" rx="1.500" fill="${Q.gece || isik === 'aksam' ? '#FFD977' : '#8CC6E8'}"/><rect x="12" y="-18" width="9" height="9" rx="1.500" fill="${Q.gece || isik === 'aksam' ? '#FFD977' : '#8CC6E8'}"/><rect x="12" y="-46" width="7" height="14" fill="#C98A6E"/></g>`;
  o += P('M-10 262Q180 244 390 262V620H-10Z', `url(#${k}c)`);
  o += `<g fill="#FFF8EC" opacity="${Q.gece ? 0.5 : 0.95}">${Array.from({ length: 20 }, (_, i) => `<path d="M${-6 + i * 20.500} 278v-17l3.500 -4l3.500 4v17Z"/>`).join('')}<path d="M-10 264h400v3h-400ZM-10 272h400v3h-400Z"/></g>`;
  o += P('M168 620Q176 520 188 430T196 262H206Q206 350 214 430T246 620Z', '#EBCB9C', `opacity="${Q.gece ? 0.3 : 0.62}"`);
  for (const [x, y, w] of [[30, 350, 18], [300, 356, 16], [96, 446, 20], [280, 448, 22], [24, 548, 24], [118, 560, 22], [300, 566, 26]]) o += `<path d="M${x} ${y}q2 -9 -2 -13M${x + 5} ${y}q0 -10 3 -15M${x + 10} ${y}q-1 -8 5 -11" stroke="${Q.cim[1]}" stroke-width="2.200" fill="none" stroke-linecap="round" opacity=".7"/>`;
  const sirali = [...bitkiler].sort((a, b) => YERLER[a.i][1] - YERLER[b.i][1]);
  for (const b of sirali) {
    const [x, y, s] = YERLER[b.i], ag = AGACLAR.has(b.tur);
    if (cizilen(b.tur)) { o += `<g data-bitki="${b.i}" class="bh-yer"><g transform="translate(${x} ${y}) scale(${s})"><g class="bh-bitki${b.i === buyuyen || buyuyenler.has(b.i) ? ' buyudu' : ''}" style="--g:${(b.i % 5) * -0.9}s;--b:${b.i * 0.09}s">${bitkiCiz(b.tur, b.bakim ?? EVRE_BAKIM[b.evre], isik)}</g></g></g>`; continue; }
    o += `<g data-bitki="${b.i}" class="bh-yer"><g transform="translate(${x} ${y}) scale(${s})">${E(0, 1, 34, 10, '#1C2A20', 0, 'opacity=".16"') + E(0, 0, 30, 8.6, Q.yer) + E(-4, -2, 22, 4.6, '#fff', 0, 'opacity=".12"')}${b.evre ? `<g class="bh-bitki${b.i === buyuyen || buyuyenler.has(b.i) ? ' buyudu' : ''}" style="--g:${(b.i % 5) * -0.9}s;--b:${b.i * 0.09}s"><g transform="translate(0 -2) scale(${ag ? 0.94 : 1})">${bitki(b.tur, b.evre)}</g></g>` : C(-6, -3, 2, '#E9D3B0', 'opacity=".8"') + C(5, -2, 2, '#E9D3B0', 'opacity=".8"')}</g></g>`;
  }
  o += konuklar.map((q) => { const [x, y, s] = KONUK_YERI[q]; return `<g transform="translate(${x} ${y}) scale(${s})">${KONUKLAR[q]}</g>`; }).join('');
  if (Q.gece) o += [[70, 380], [180, 350], [300, 430], [120, 520], [260, 540], [344, 340]].map(([x, y], i) => `<circle class="bh-ates" cx="${x}" cy="${y}" r="2.400" fill="#FFF2A0" style="--g:${-i * 0.7}s"/>`).join('');
  return `<svg class="bh-sahne ${sinif}" viewBox="${kesit}" preserveAspectRatio="xMidYMax ${oran}" aria-hidden="true" focusable="false">${o}</svg>`;
}
const KONUK_KESIT = { kelebek: '-17 -13 34 24', ari: '-15 -15 30 24', kus: '-26 -20 52 34', kirpi: '-32 -34 64 40', kedi: '-30 -60 60 64' };
export const konukSvg = (id) => `<svg viewBox="${KONUK_KESIT[id]}" aria-hidden="true">${KONUKLAR[id]}</svg>`;
export const bitkiSvg = (tur, evre = 4) => `<svg viewBox="-52 -136 104 142" aria-hidden="true">${bitki(tur, evre)}</svg>`;
export const gokRengi = (isik) => (ISIK[isik] || ISIK.gunduz).gok[0];
