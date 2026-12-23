// Bahçenin sahnesi (kendi çizimimiz, SVG): günün ışığına göre gök, tepeler, ev, çit, yol; bitkiler js/bahceTur.js'ten gelir.
// Ekranda sahne katman katman kurulur (js/bahceKatman.js); buradaki bahceSvg tek parça resimdir.
import { boya, D } from './bahceBitki.js';
import { bitkiCiz, yatakCiz } from './bahceTur.js';
import { bulut, arkaCam, ev, cit, cimen, yol, tepeler, HAYVAN, CIT_UST } from './bahceSahne.js';
const n1 = (x) => Math.round(x * 10) / 10;
const P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const C = (x, y, r, f, e = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}" ${e}/>`;
// Hikâye çizimindeki açmış çiçekler
export const bitki = (tur, evre = 4) => (evre > 0 ? bitkiCiz(tur, [0, 1, 3, 5, 8][evre], 'gunduz', false) : '');
// Günün ışığı (saat): sabah, gündüz, akşam, gece
const ISIK = {
  sabah: { gok: ['#7FA8E8', '#F6C3C0', '#FFE6C9'], tepe: ['#A9CBB5', '#7DB58C'], cim: ['#8ACB7C', '#4FA05F'], gunes: '#FFF3D0', yer: '#7A5138' },
  gunduz: { gok: ['#49AEE6', '#A6DDF2', '#EAF7E8'], tepe: ['#8CCFA0', '#5DB477'], cim: ['#7DCB68', '#3F9A55'], gunes: '#FFF6C4', yer: '#7A5138' },
  aksam: { gok: ['#4B3A8C', '#E8788A', '#FFC98F'], tepe: ['#8E6A9E', '#5F5C93'], cim: ['#5E9A72', '#2F6A5B'], gunes: '#FFE9B8', yer: '#5E3C36' },
  gece: { gok: ['#0E1540', '#273675', '#5B5FA0'], tepe: ['#35477F', '#26376A'], cim: ['#2F6B66', '#1B4650'], gunes: '#FFF3D0', yer: '#3C2C3C', gece: 1 },
};
export const isikSaati = (h) => (h < 5 || h >= 21 ? 'gece' : h < 9 ? 'sabah' : h < 17 ? 'gunduz' : 'aksam');
// 12 yer: 0–3 ön, 4–7 orta, 8–11 arka. Ortadaki yol boş kalır; bir sıranın boyu arkasındaki yatağa ulaşmaz
export const YERLER = [[48, 514, 0.93], [131, 524, 0.95], [264, 518, 0.94], [337, 528, 0.92], [45, 404, 0.8], [124, 412, 0.82], [270, 406, 0.81], [338, 414, 0.8], [46, 314, 0.68], [130, 308, 0.67], [262, 312, 0.68], [340, 307, 0.67]];
export const KONUK_YERI = { kelebek: [170, 366, 0.92], ari: [84, 348, 0.9], kus: [169, CIT_UST - 7.6, 0.68], kirpi: [202, 566, 0.95], kedi: [300, 574, 0.9] };
export const BULUTLAR = [[86, 96, 1.05], [204, 56, 0.62], [340, 150, 0.6]];
export const ATESLER = [[88, 372], [180, 346], [306, 440], [88, 470], [214, 470], [306, 352], [170, 560], [236, 330], [20, 440]];
// Gece arı ve kelebek uyur; bahçede ateş böcekleri dolaşır
export const isiktakiler = (konuklar, isik) => konuklar.filter((q) => isik !== 'gece' || (q !== 'ari' && q !== 'kelebek'));
let no = 0;
/** Gök, tepeler, ev, çit, yol, çim; yatak: toprak yataklar da çizilsin */
export function zemin(isik, { bulutlu = true, yatak = false } = {}) {
  const Q = ISIK[isik] || ISIK.gunduz, k = `bh${++no}`, B = boya(isik), g = (id, st) => `<linearGradient id="${k}${id}" x1="0" y1="0" x2="0" y2="1">${st.map((c, i) => `<stop offset="${i / (st.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  let o = `<defs>${g('g', Q.gok)}${g('c', Q.cim)}<radialGradient id="${k}s"><stop offset="0" stop-color="${Q.gunes}" stop-opacity=".9"/><stop offset="1" stop-color="${Q.gunes}" stop-opacity="0"/></radialGradient></defs><rect x="-10" y="-10" width="400" height="330" fill="url(#${k}g)"/>`;
  if (Q.gece) for (let i = 0; i < 38; i++) o += C((i * 83) % 380, (i * 47) % 190, 0.6 + (i % 3) * 0.4, '#fff', `opacity="${0.3 + (i % 5) * 0.13}"`);
  o += C(288, 116, 96, `url(#${k}s)`) + (Q.gece ? P('M294 92a25 25 0 1 0 17 39a20 20 0 1 1 -17 -39Z', Q.gunes) : C(288, 116, 25, Q.gunes));
  let s0 = bulutlu ? BULUTLAR.map((c) => bulut(B, ...c)).join('') : '';
  s0 += tepeler(B, [Q.tepe[0], Q.tepe[0], Q.tepe[1]]);
  s0 += [[372, 262, 0.62], [14, 262, 0.6], [350, 263, 0.5], [40, 263, 0.46], [328, 263, 0.4]].map((c) => arkaCam(B, ...c)).join('') + ev(B, 205, 266, 0.94);
  s0 += P('M-10 266Q180 252 390 266V620H-10Z', `url(#${k}c)`) + D('M-10 300C80 288 150 296 180 312C120 322 40 330 -10 322ZM390 350C320 338 250 348 226 366C280 384 350 384 390 372ZM-10 450C50 438 130 444 164 462C120 480 40 486 -10 474ZM390 560C330 546 270 552 250 568C290 586 350 590 390 584Z', '#fff', `opacity="${Q.gece ? 0.03 : 0.08}"`);
  s0 += yol(B) + cit(B);
  s0 += [[8, 290, 0.5], [88, 288, 0.5, '#FFFFFF'], [174, 292, 0.5], [230, 290, 0.5, '#FFD3E4'], [302, 288, 0.55], [372, 292, 0.5], [172, 350, 0.62, '#FFFFFF'], [306, 366, 0.62], [84, 370, 0.66], [160, 444, 0.8], [238, 452, 0.8, '#FFD3E4'], [308, 462, 0.8], [90, 458, 0.78, '#FFFFFF'], [18, 566, 1, '#FFD3E4'], [104, 574, 1.05], [366, 578, 1.05, '#FFFFFF'], [262, 582, 0.95]].map((c) => cimen(B, ...c)).join('');
  o += B.sar(s0);
  if (yatak) { const id = `${k}y`; o += `<defs><g id="${id}">${yatakCiz(isik)}</g></defs>${YERLER.map(([x, y, s]) => `<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}`; }
  return o;
}
/** Tek parça bahçe resmi. @param {{ bitkiler: {tur:string,i:number,bakim?:number,evre?:number}[], konuklar?: string[], isik?: string }} o */
export function bahceSvg({ bitkiler, konuklar = [], isik = 'gunduz', kesit = '0 0 380 600' }) {
  let o = zemin(isik);
  for (const b of [...bitkiler].sort((x, y) => YERLER[x.i][1] - YERLER[y.i][1])) { const [x, y, s] = YERLER[b.i]; o += `<g transform="translate(${x} ${y}) scale(${s})">${bitkiCiz(b.tur, b.bakim ?? 8, isik)}</g>`; }
  const B = boya(isik); o += B.sar(isiktakiler(konuklar, isik).map((q) => { const [x, y, s] = KONUK_YERI[q]; return `<g transform="translate(${x} ${y}) scale(${s})">${HAYVAN[q](B)}</g>`; }).join(''));
  if (isik === 'gece') o += ATESLER.map(([x, y]) => C(x, y, 7, '#FFF2A0', 'opacity=".16"') + C(x, y, 1.7, '#FFF9CF')).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" class="bh-sahne" viewBox="${kesit}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${o}</svg>`;
}
export const KONUK_KESIT = { kelebek: [-17, -14, 34, 26], ari: [-15, -17, 31, 26], kus: [-27, -20, 50, 36], kirpi: [-32, -36, 64, 42], kedi: [-30, -60, 64, 66] };
export const konukSvg = (id, isik = 'gunduz') => { const B = boya(isik); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${KONUK_KESIT[id].join(' ')}" aria-hidden="true">${B.sar(HAYVAN[id](B))}</svg>`; };
export const bulutSvg = (isik) => { const B = boya(isik); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-38 -36 78 44" aria-hidden="true">${B.sar(bulut(B, 0, 0, 1))}</svg>`; };
export const gokRengi = (isik) => (ISIK[isik] || ISIK.gunduz).gok[0];
