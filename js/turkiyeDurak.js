// Türkiye turu: yerine göre tek tek çizilmiş duraklar (kendi çizimimiz, SVG). Ortak yapı çizimleri js/turkiyeCizim.js içinde;
// burada plakası olan durak o ilin gerçek yerini gösterir. Alanlar: ust = yatay kartın kesit başlangıcı, yakin = ön zeminin yüksekliği,
// uzaksiz / ortasiz = arkadaki sırtları ya da orta zemini çizme, simge = pasaport damgasının şekli, renk = ışığın bu yere özel renkleri (mağara gibi), ciz(T, D, g, kart) = manzara (g: güneşin yeri; kart: yatay kart kesiti).
import { fircalar } from './turkiyeFirca.js';
import { duraklar1 } from './turkiyeDurak1.js';
import { duraklar2 } from './turkiyeDurak2.js';
import { duraklar3 } from './turkiyeDurak3.js';
import { duraklar4 } from './turkiyeDurak4.js';
import { duraklar5 } from './turkiyeDurak5.js';
import { duraklar6 } from './turkiyeDurak6.js';
import { duraklar7 } from './turkiyeDurak7.js';
import { duraklar8 } from './turkiyeDurak8.js';
import { duraklar9 } from './turkiyeDurak9.js';
// Haritadaki küçük yuvarlağın karesi [x, y, en]: yapının tanınan yeri kadraja girsin (yazılmayan durak ortak kareyi kullanır)
const DAIRE = { 1: [140, 290, 235], 2: [104, 338, 186], 27: [114, 336, 152], 17: [116, 262, 240], 30: [90, 236, 276], 38: [66, 268, 262], 64: [18, 326, 190], 75: [96, 318, 236], 76: [16, 268, 256], 5: [80, 262, 230], 11: [130, 330, 180], 21: [170, 300, 205], 23: [150, 262, 226], 24: [0, 262, 230], 25: [80, 275, 225], 28: [100, 345, 170], 29: [84, 318, 196], 34: [60, 250, 260], 36: [110, 320, 200], 37: [82, 262, 230], 39: [85, 300, 220],
  41: [70, 262, 240], 42: [85, 262, 235], 48: [140, 295, 220], 52: [95, 330, 185], 53: [85, 205, 220], 56: [82, 250, 250], 57: [40, 305, 200], 60: [40, 210, 300], 62: [85, 285, 215], 65: [82, 270, 230], 66: [70, 262, 240], 50: [0, 322, 196], 61: [64, 262, 268], 67: [112, 298, 226], 71: [80, 350, 170], 72: [20, 285, 225], 77: [60, 330, 185], 79: [82, 270, 225] };

export function durakKur(F) {
  const { kimlik, lg, rg, n1, R, C, P, rastgele, sirt, cam, orman, kemer, mazgal, pencere, kubbe, minare, ev, sutun } = F;
  const cizgi = (d, renk, w = 1.5, op = 1, e = '') => `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${w}" opacity="${op}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
  // Taş ya da kerpiç dizisi: tek yolda sıra ve derz çizgileri
  const derz = (x, y, w, h, a, renk, op = 0.35, k = 0.8, oran = 2) => { let d = ''; const n = Math.round(h / a), b = a * oran; for (let i = 0; i <= n; i++) { const yy = y + (h * i) / n; if (i) d += `M${n1(x)} ${n1(yy)}h${n1(w)}`; if (i < n) for (let xx = x + (i % 2 ? b / 2 : b); xx < x + w - 1; xx += b) d += `M${n1(xx)} ${n1(yy)}v${n1(h / n)}`; } return `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${k}" opacity="${op}"/>`; };
  const golge = (x, y, rx, ry = 6, op = 0.3) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${ry}" fill="#1B1233" opacity="${op}"/>`;
  // Yapraklı ağaç: çatallı gövde, küme küme taç (gölge, orta ton, ışık), kenarda yaprak dokusu; meyve ya da çiçek isteğe bağlı
  const agac = (x, y, s, [a, b], meyve = '', t = 1) => {
    const r = rastgele(t * 13 + 5), kume = [[0, 0.58, 0.27], [-0.25, 0.5, 0.18], [0.25, 0.51, 0.18], [-0.2, 0.68, 0.19], [0.2, 0.69, 0.18], [-0.06, 0.82, 0.18], [0.1, 0.84, 0.15], [-0.34, 0.6, 0.12], [0.35, 0.61, 0.12]].map(([k, m, q]) => [x + (k + (r() - 0.5) * 0.05) * s, y - (m + (r() - 0.5) * 0.04) * s, q * s * (0.94 + r() * 0.14)]);
    const g = `M${n1(x - s * 0.055)} ${n1(y)}Q${n1(x - s * 0.03)} ${n1(y - s * 0.12)} ${n1(x - s * 0.03)} ${n1(y - s * 0.24)}L${n1(x - s * 0.17)} ${n1(y - s * 0.44)}L${n1(x - s * 0.13)} ${n1(y - s * 0.45)}L${n1(x)} ${n1(y - s * 0.3)}L${n1(x + s * 0.13)} ${n1(y - s * 0.47)}L${n1(x + s * 0.17)} ${n1(y - s * 0.46)}L${n1(x + s * 0.035)} ${n1(y - s * 0.24)}Q${n1(x + s * 0.03)} ${n1(y - s * 0.12)} ${n1(x + s * 0.065)} ${n1(y)}Z`;
    // yaprak dokusu: kümelerin kenarında ve yüzünde küçük oval benekler, üç tonda birer yol
    const benek = ['', '', '']; for (const [cx, cy, q] of kume) for (let i = 0; i < 15; i++) { const u = r() * 6.283, v = i < 8 ? 0.94 + r() * 0.12 : Math.sqrt(r()) * 0.85, px = cx + Math.cos(u) * v * q, py = cy + Math.sin(u) * v * q, e = s * (0.016 + r() * 0.014), k = i < 8 ? (py > cy ? 0 : 1) : r() < 0.55 ? 2 : 0; benek[k] += `M${n1(px - e)} ${n1(py)}q${n1(e)} ${n1(-e * 1.5)} ${n1(e * 2)} 0q${n1(-e)} ${n1(e * 1.5)} ${n1(-e * 2)} 0Z`; }
    let o = golge(x + s * 0.05, y + 1, s * 0.4, 3, 0.24) + P(g, '#6B4639') + P(`M${n1(x + s * 0.008)} ${n1(y)}Q${n1(x + s * 0.02)} ${n1(y - s * 0.14)} ${n1(x + s * 0.004)} ${n1(y - s * 0.27)}L${n1(x + s * 0.13)} ${n1(y - s * 0.47)}L${n1(x + s * 0.17)} ${n1(y - s * 0.46)}L${n1(x + s * 0.035)} ${n1(y - s * 0.24)}Q${n1(x + s * 0.03)} ${n1(y - s * 0.12)} ${n1(x + s * 0.065)} ${n1(y)}Z`, '#33203A', 'opacity=".4"');
    o += kume.map(([p, q, k]) => C(p + s * 0.015, q + s * 0.02, k, b)).join('') + P(benek[0], b) + kume.map(([p, q, k]) => C(p - k * 0.14, q - k * 0.16, k * 0.8, a)).join('') + P(benek[1], a) + P(benek[2], '#fff', 'opacity=".2"') + kume.slice(3, 7).map(([p, q, k]) => C(p - k * 0.3, q - k * 0.34, k * 0.42, '#fff', 'opacity=".13"')).join('');
    if (meyve) for (let i = 0; i < 15; i++) { const u = r() * 6.28, v = Math.sqrt(r()) * 0.36; o += C(x + Math.cos(u) * v * s, y - s * 0.64 + Math.sin(u) * v * 0.76 * s, s * 0.024 + 0.7, meyve); }
    return o;
  };
  const cali = (x, y, s, [a, b], cicek = '', t = 1) => { const r = rastgele(t * 7 + 1); let o = [[-0.34, 0.2, 0.26], [0.32, 0.2, 0.26], [0, 0.3, 0.34]].map(([k, m, q]) => C(x + k * s, y - m * s, q * s, b)).join('') + [[-0.32, 0.26, 0.18], [0.24, 0.28, 0.18], [-0.04, 0.4, 0.22]].map(([k, m, q]) => C(x + k * s, y - m * s, q * s, a)).join(''); if (cicek) for (let i = 0; i < 9; i++) o += C(x + (r() - 0.5) * s, y - s * (0.12 + r() * 0.42), s * 0.045 + 0.6, cicek); return o; };
  const kisi = (x, y, s, renk = '#C8402B') => golge(x, y, s * 0.24, 1.6, 0.35) + P(`M${n1(x - s * 0.13)} ${n1(y)}L${n1(x - s * 0.1)} ${n1(y - s * 0.44)}H${n1(x + s * 0.1)}L${n1(x + s * 0.15)} ${n1(y)}H${n1(x + s * 0.05)}L${n1(x)} ${n1(y - s * 0.3)}L${n1(x - s * 0.04)} ${n1(y)}Z`, '#2B2A4A') + P(`M${n1(x - s * 0.15)} ${n1(y - s * 0.4)}Q${n1(x - s * 0.17)} ${n1(y - s * 0.76)} ${n1(x)} ${n1(y - s * 0.78)}Q${n1(x + s * 0.17)} ${n1(y - s * 0.76)} ${n1(x + s * 0.15)} ${n1(y - s * 0.4)}Z`, renk) + C(x, y - s * 0.89, s * 0.11, '#F2C7A2');
  const lamba = (x, y, h, T) => R(x - 0.9, y - h, 1.8, h, '#2F2B45') + R(x - 3, y - 2, 6, 2.4, '#2F2B45', 1) + C(x, y - h - 3, 8, T.isik, 'opacity=".28"') + C(x, y - h - 3, 3.2, T.isik) + R(x - 3.4, y - h - 7.4, 6.8, 1.8, '#2F2B45', 1);
  // Açık (sol) ve gölgeli (sağ) yüzü olan taş gövde, sıra derzleriyle
  const govde = (x, y, w, h, T, a = 5) => R(x - w / 2, y - h, w, h, T.tas[0]) + R(x + w * 0.12, y - h, w * 0.38, h, T.tas[1], 0, 'opacity=".5"') + derz(x - w / 2, y - h, w, h, a, T.tas[1], 0.45, 0.7);

  const f = { ...F, cizgi, derz, golge, agac, cali, kisi, lamba, govde };
  Object.assign(f, fircalar(f));
  const D = {
    ...duraklar1(f),
    ...duraklar2(f),
    ...duraklar3(f),
    ...duraklar4(f),
    ...duraklar5(f),
    ...duraklar6(f),
    ...duraklar7(f),
    ...duraklar8(f),
    ...duraklar9(f),
    // Yozgat Saat Kulesi: kesme taş, kare, kat kat silmeli kule; üstte dolanan balkon ve çan biçimli ahşap külah
    66: { ust: 184, ciz: (T, D) => {
      const x = 190, y = 486, K = 25, tas = { tas: ['#F6DDA6', '#B98B5A'] };
      let o = P(sirt(424, 9, 71, 60), T.uzak[1]) + orman(438, 20, 34, T.agac, 12) + orman(446, 9, 42, T.agac, 5, [230, 392]);
      // uzakta Çapanoğlu Camii
      o += `<g opacity=".92">${minare(96, 456, 86, { ...T, tas: ['#F3E4C6', '#B9977A'] }, '#5D6B86')}${R(38, 428, 48, 28, '#EFDDBB')}${R(66, 428, 20, 28, '#A98566', 0, 'opacity=".45"')}${kubbe(62, 428, 20, '#7D8AA6', '#262343')}${[46, 58, 70].map((a) => pencere(a, 450, 5, 11)).join('')}</g>`;
      o += [[20, 480, 52, 50, '#C2553F'], [342, 482, 60, 60, T.cati], [294, 476, 46, 46, '#B9674B'], [82, 484, 46, 44, T.cati]].map(([a, b, w, h, c], i) => ev(a, b, w, h, T, c, ['#FBE8CF', '#FFF4E2', '#F6D9BC', '#FFF0DC'][i])).join('');
      o += P('M-10 482Q190 468 390 482V520H-10Z', lg(D, [[0, '#EBD9BC'], [1, '#B99C82']])) + cizgi('M40 500L150 477M120 500L172 476M260 500L208 476M340 500L230 477M-10 489Q190 477 390 489', '#8E745F', 1.1, 0.4);
      o += golge(x + 16, y + 1, 50, 6, 0.32) + R(x - 32, y - 6, 64, 8, '#D9BC8A', 1) + R(x - 28, y - 12, 56, 7, '#F3DBA8', 1);
      o += govde(x, y - 11, 44, K * 6 + 4, tas, 5);
      for (let i = 0; i < 6; i++) { const b = y - 11 - i * K; o += (i ? R(x - 24, b - 2.4, 48, 3.6, '#FFEBC0') + R(x - 24, b + 1.2, 48, 1.2, '#8A6242', 0, 'opacity=".55"') : '') + (i === 0 ? P(kemer(x, b, 15, 21), '#5A3A2E') + cizgi(kemer(x, b, 15, 21), '#FFEBC0', 1.6) : P(kemer(x, b - 6, 7, 14), '#4A3140') + cizgi(kemer(x, b - 6, 7, 14), '#FFEBC0', 1.1, 0.9)); }
      const b = y - 11 - K * 6 - 4;
      o += P(`M${x - 23} ${b}L${x - 31} ${b - 7}H${x + 31}L${x + 23} ${b}Z`, '#E2C48E') + R(x - 33, b - 10, 66, 4, '#FFEBC0', 1) + Array.from({ length: 13 }, (_, i) => R(x - 31 + i * 5, b - 20, 1.6, 10, '#5B4A5C')).join('') + R(x - 32, b - 21.6, 64, 2.2, '#5B4A5C', 1);
      o += R(x - 17, b - 46, 34, 37, tas.tas[0]) + R(x + 5, b - 46, 12, 37, tas.tas[1], 0, 'opacity=".5"') + R(x - 19, b - 49, 38, 4, '#FFEBC0', 1);
      o += C(x - 1, b - 32, 11, '#5A3A2E') + C(x - 1, b - 32, 9.4, '#FFFDF4') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => { const u = (i * Math.PI) / 6; return cizgi(`M${n1(x - 1 + Math.cos(u) * 6.8)} ${n1(b - 32 + Math.sin(u) * 6.8)}L${n1(x - 1 + Math.cos(u) * 8.4)} ${n1(b - 32 + Math.sin(u) * 8.4)}`, '#3A2140', 1); }).join('') + cizgi(`M${x - 1} ${b - 38}V${b - 32}L${x + 3.6} ${b - 29.6}`, '#3A2140', 1.5);
      o += P(`M${x - 21} ${b - 48}Q${x - 14} ${b - 53} ${x - 12} ${b - 62}Q${x - 9} ${b - 72} ${x} ${b - 78}Q${x + 9} ${b - 72} ${x + 12} ${b - 62}Q${x + 14} ${b - 53} ${x + 21} ${b - 48}Z`, '#8E4B3A') + P(`M${x + 3} ${b - 48}Q${x + 6} ${b - 66} ${x} ${b - 78}Q${x + 9} ${b - 72} ${x + 12} ${b - 62}Q${x + 14} ${b - 53} ${x + 21} ${b - 48}Z`, '#4A2238', 'opacity=".4"') + R(x - 0.8, b - 90, 1.6, 13, '#FFE3A6') + C(x, b - 84, 2, '#FFE3A6');
      return o + lamba(118, 490, 34, T) + lamba(262, 490, 34, T) + cali(142, 492, 17, T.agac, '#FF8F7A', 2) + cali(238, 492, 17, T.agac, '#FFD166', 3) + kisi(92, 495, 18, '#C8402B') + kisi(100, 496, 16, '#2F6FB0') + kisi(288, 496, 18, '#E0A030');
    } },
    // Titus Tüneli: dağın içine oyulmuş dar kanal ve yüksek tünel ağzı; girişte kayaya kazınmış yazıt
    31: { ust: 194, uzaksiz: 1, ortasiz: 1, simge: 'M-34 6V-18L-24-32L-6-38L14-36L28-24L34-8V6H14V-8Q14-24 0-26Q-14-24-14-8V6ZM-8 6V-7Q-8-17 0-19Q8-17 8-7V6Z', ciz: (T, D) => {
      const r = rastgele(41), a = lg(D, [[0, '#F7E4C2'], [0.5, '#DDBE96'], [1, '#A98066']]), b = lg(D, [[0, '#C9A27F'], [1, '#6E4C4E']]), ic = lg(D, [[0, '#B98C70'], [0.6, '#6B4650'], [1, '#33213A']]);
      let o = P(sirt(330, 16, 9, 60), T.uzak[1], 'opacity=".9"') + orman(338, 16, 36, T.agac, 4);
      o += P('M-10 510V318L26 292L58 287L92 274L126 282L150 268L190 276L236 264L270 284L306 274L338 286L390 292V510Z', a);
      o += P('M236 264L270 284L306 276L338 302L390 296V510H250L262 400Z', b, 'opacity=".55"');
      // kayanın katmanları ve yontma izleri
      for (let i = 0; i < 9; i++) o += cizgi(`M-10 ${n1(336 + i * 19)}Q${n1(50 + r() * 30)} ${n1(328 + i * 19 + r() * 9)} ${n1(128 - i * 1.5)} ${n1(334 + i * 19)}M${n1(256 + i * 1.5)} ${n1(332 + i * 19)}Q${n1(310 + r() * 30)} ${n1(326 + i * 19 + r() * 10)} 390 ${n1(336 + i * 19)}`, '#7E5A4E', 1.4, 0.32);
      // kanal: iki yanda içeri giden kaya duvarı
      o += P('M118 510L134 300L152 292L160 480V510Z', '#F3DAB2') + P('M118 510L134 300L142 296L146 510Z', '#FFF0D2', 'opacity=".7"') + P('M262 510L246 296L228 288L220 480V510Z', '#8F6656') + P('M152 292L228 288L220 500H160Z', ic);
      for (let i = 0; i < 11; i++) { const y = 312 + i * 17; o += cizgi(`M${n1(133 - i * 1.3)} ${y + 6}L${n1(153 + i * 0.6)} ${y}M${n1(247 + i * 1.3)} ${y + 4}L${n1(227 - i * 0.5)} ${y - 2}`, '#5E3F44', 1, 0.42); }
      // tünel ağzı: yüksek kemer, içeride kademe kademe karanlık, en dipte gün ışığı
      o += P('M156 486V372Q158 334 190 328Q222 334 224 372V486Z', '#C79A78') + P('M161 486V374Q163 340 190 335Q217 340 219 374V486Z', '#4A2C3C') + P('M168 484V382Q170 352 190 348Q210 352 212 382V484Z', '#2C1A30') + P('M175 480V392Q177 368 190 365Q203 368 205 392V480Z', '#1A0F22') + C(190, 436, 34, rg(D, [[0, '#FFE9B8', 0.75], [0.35, '#FFD48A', 0.35], [1, '#FFD48A', 0]])) + P('M185 460V436Q186 427 190 426Q194 427 195 436V460Z', '#FFF6DA');
      for (const q of [168, 211]) o += cizgi(`M${q} 480V384`, '#8D6256', 1, 0.5);
      // yazıt
      o += `<g transform="rotate(-3 92 392)">${R(66, 370, 48, 38, '#E9CDA2', 2)}${R(66, 370, 48, 38, 'none', 2, 'stroke="#8D6550" stroke-width="1.6"')}${[378, 385, 392, 399].map((q, i) => cizgi(`M71 ${q}h${[38, 32, 37, 22][i]}`, '#7A5344', 2, 0.75, 'stroke-dasharray="3 2.4 1.4 2.4 4 2"')).join('')}</g>`;
      // taban: suyun yontmuş yolu
      o += P('M120 512L164 478H216L262 512Z', lg(D, [[0, '#E7C99C'], [1, '#B58E6E']])) + P('M172 512L184 480H196L206 512Z', '#8FD0D6', 'opacity=".75"') + cizgi('M178 500h18M186 488h8', '#fff', 1.2, 0.7);
      // sarmaşık, zakkum, defne
      for (const [x, y, n] of [[52, 298, 5], [98, 276, 4], [262, 278, 5], [310, 276, 5]]) for (let i = 0; i < n; i++) { const l = 16 + r() * 34, q = x + i * 6.5, e = r() * 5 - 2.5; o += cizgi(`M${n1(q)} ${y}q${n1(e)} ${n1(l * 0.5)} 0 ${n1(l)}`, '#1B5E44', 1.2) + Array.from({ length: Math.floor(l / 5) }, (_, j) => C(q + (j % 2 ? 1.7 : -1.7) + e * 0.4, y + 3 + j * 5, 2.3 - j * 0.12, j % 3 ? '#2A7F58' : '#4FA567')).join(''); }
      o += orman(282, 5, 40, T.agac, 3, [62, 126]) + orman(284, 5, 44, T.agac, 8, [262, 336]) + [[28, 306, 40], [356, 304, 44], [6, 318, 34]].map(([x, y, s], i) => agac(x, y, s, ['#6DB56A', '#2E7D54'], '', i + 2)).join('');
      return o + cali(44, 496, 40, ['#4FA567', '#226B4B'], '#FF7FA3', 4) + cali(88, 502, 32, ['#5DB06C', '#2A7A54'], '#FF9DB8', 6) + cali(312, 500, 42, ['#4FA567', '#226B4B'], '#FF7FA3', 8) + cali(358, 494, 34, ['#5DB06C', '#2A7A54'], '#FFD0DC', 9) + kisi(222, 494, 21, '#2F6FB0') + kisi(234, 497, 19, '#E2553F');
    } },
    // Zeugma: Fırat kıyısında Roma evinin taban mozaiği; Çingene Kızı diye bilinen kırık parça, iri gözlü genç yüz (kendi yorumumuz)
    27: { ust: 284, simge: 'M-30-38H-22V-30H-30ZM-18-38H-10V-30H-18ZM-6-38H2V-30H-6ZM6-38H14V-30H6ZM18-38H26V-30H18ZM-30-2H-22V6H-30ZM-18-2H-10V6H-18ZM-6-2H2V6H-6ZM6-2H14V6H6ZM18-2H26V6H18ZM-30-26H-22V-18H-30ZM18-26H26V-18H18ZM-30-14H-22V-6H-30ZM18-14H26V-6H18ZM-18-16Q-2-30 14-16Q-2-4-18-16ZM-2-22A6 6 0 0 0-2-10A6 6 0 0 0-2-22Z', ciz: (T, D) => {
      const r = rastgele(27), x = 190, y = 410, S = 63;
      let o = P('M-10 424Q120 416 200 422T390 418V476H-10Z', lg(D, [[0, T.su[0]], [1, T.su[1]]])) + [[30, 430, 70], [300, 428, 60], [250, 436, 44], [90, 438, 50]].map(([a, b, w]) => R(a, b, w, 1.8, T.gun, 1, 'opacity=".55"')).join('') + P(sirt(452, 5, 14, 60), lg(D, [[0, T.orta[0]], [0.2, T.orta[1]]]));
      // villanın duvarı ve sütunları
      o += P('M46 482V372L64 360L82 368L96 390L112 396V482ZM268 482V398L286 384L300 356L320 364L334 360V482Z', '#C47A7E') + P('M88 482V378L96 390L112 396V482ZM318 482V363L320 364L334 360V482Z', '#6E3152', 'opacity=".45"') + derz(47, 398, 64, 84, 10.5, '#7A3F58', 0.55, 1) + derz(269, 398, 64, 84, 10.5, '#7A3F58', 0.55, 1);
      o += sutun(70, 484, 17, 120, T) + sutun(310, 484, 17, 120, T) + sutun(28, 486, 15, 66, T, false) + sutun(352, 486, 15, 48, T, false);
      // pano: açık renk harç üstünde kırık bir parça; yüz burnun altında biter, saçlar başörtüsünden taşar, iri gözler yana bakar
      const kl = kimlik('m'), hr = '#EADCC4', E = (a, b, c, d, q, e = '') => `<ellipse cx="${a}" cy="${b}" rx="${c}" ry="${d}" fill="${q}" ${e}/>`;
      o += golge(x, y + S + 9, 78, 6, 0.4) + R(x - S - 9, y - S - 7, 2 * S + 18, 2 * S + 14, '#5B3146', 3) + R(x - S - 6, y - S - 4, 2 * S + 12, 2 * S + 8, lg(D, [[0, '#F6ECDA'], [1, '#D9C4AC']]), 2);
      const s = 62, kirik = 'M-58 -40L-50 -52L-34 -58L-18 -55L-2 -60L16 -57L30 -59L46 -52L57 -42L60 -26L56 -12L59 4L54 18L57 32L48 38L44 48L36 44L31 33L22 36L14 31L6 35L-3 30L-12 34L-20 30L-25 39L-31 52L-40 47L-46 54L-54 44L-52 30L-59 18L-55 2L-60 -14L-56 -28Z';
      D.push(`<clipPath id="${kl}"><path d="${kirik}"/></clipPath>`);
      o += `<g transform="translate(${x} ${y})">${P(kirik, '#A88C78', 'opacity=".55" transform="translate(1.500 2.500)"')}<g clip-path="url(#${kl})">${R(-s, -s, 2 * s, 2 * s, hr)}<g transform="rotate(-5)">`
        // saç kütlesi ve yüz
        + P('M-52 60Q-62 20 -52 -14Q-46 -46 -8 -50Q34 -52 50 -24Q62 6 54 60Z', '#4A3A3C')
        + P('M-33 40Q-38 6 -30 -14Q-20 -34 6 -35Q32 -34 38 -12Q43 12 36 40Z', lg(D, [[0, '#F9DDB8'], [0.6, '#EFC397'], [1, '#D99A78']], [0, 0, 1, 0.3])) + P('M20 -34Q34 -28 38 -12Q43 12 36 40H22Q34 10 20 -34Z', '#C07A62', 'opacity=".5"') + P('M-33 40Q-38 6 -30 -14Q-27 -22 -21 -27Q-28 0 -22 40Z', '#D9927A', 'opacity=".55"')
        // saç tutamları: kestane, koyu mavi ve hardal taşlar
        + [['M-24 -40Q-44 -20 -44 6T-54 52', '#7A4E3A', 6], ['M-20 -38Q-38 -18 -37 8T-42 50', '#5D6A7C', 4.500], ['M-28 -40Q-52 -22 -52 2T-60 40', '#8A6244', 5], ['M-16 -37Q-33 -20 -32 6T-34 44', '#6B3F34', 4.600], ['M-30 -42Q-56 -30 -58 -6', '#5D6A7C', 4], ['M-14 -35Q-30 -20 -30 -4', '#B07E48', 2.600], ['M30 -34Q46 -18 45 6T54 44', '#7A4E3A', 6], ['M26 -34Q41 -16 40 8T46 46', '#6B3F34', 4.600], ['M36 -34Q56 -14 53 10T62 34', '#5D6A7C', 4.500], ['M22 -34Q36 -20 38 0', '#B07E48', 2.600], ['M2 -38Q-10 -34 -17 -24', '#5B3B36', 5], ['M4 -38Q18 -35 27 -25', '#5B3B36', 5], ['M3 -38Q-2 -32 -9 -29', '#8A6244', 3], ['M5 -38Q10 -33 17 -31', '#8A6244', 3]].map(([d, c, w]) => cizgi(d, c, w)).join('')
        // başörtüsü
        + P('M-52 -26Q-44 -56 -4 -60Q38 -62 52 -30Q30 -46 2 -41Q-28 -44 -52 -26Z', '#D98C78') + cizgi('M-47 -30Q-30 -50 0 -49Q30 -51 48 -33', '#F3CDB0', 3) + cizgi('M-42 -38Q-26 -54 0 -54Q28 -55 42 -40', '#A8544E', 2.200) + P('M34 -50Q54 -50 64 -34Q54 -34 48 -32Q44 -42 34 -50Z', '#C0705E')
        // kaşlar ve gözler: sola yakın yüz yarısı ışıkta, bakış sağa
        + cizgi('M-24 -14Q-15 -23 -2 -17', '#4A2F30', 4) + cizgi('M12 -18Q24 -24 34 -14', '#4A2F30', 4) + P('M-26 -8Q-14 -20 -1 -7Q-12 1 -26 -8ZM11 -8Q23 -20 35 -7Q23 1 11 -8Z', '#B9685C', 'opacity=".5"')
        + P('M-24 -5Q-13 -17 0 -4Q-11 5 -24 -5ZM12 -5Q23 -17 34 -4Q24 5 12 -5Z', '#FFF9EC') + C(-8.500, -5.500, 6, '#5A3826') + C(26, -5.500, 5.800, '#5A3826') + C(-8, -5.500, 3, '#1E1220') + C(26.500, -5.500, 3, '#1E1220') + C(-10.500, -7.800, 1.500, '#fff') + C(24, -7.800, 1.500, '#fff')
        + cizgi('M-25 -5Q-13 -18 1 -4', '#33201F', 3) + cizgi('M11 -5Q23 -18 35 -4', '#33201F', 3) + cizgi('M-23 -3Q-12 6 0 -3M13 -3Q24 6 33 -3', '#A8584E', 1.700) + cizgi('M-20 3Q-11 9 -2 3M15 3Q24 8 31 3', '#D08A72', 1.500, 0.8)
        // burun: kırık çizginin hemen üstünde
        + cizgi('M3 -12Q1 6 -2 17Q-3 23 3 24', '#C98066', 2.200) + P('M6 -14Q8 4 13 18Q12 26 4 24Q9 12 6 -14Z', '#C98066', 'opacity=".7"') + cizgi('M-2.500 22.500Q0 25 3 24M8 24Q11 24.500 12.500 21', '#8E4A42', 1.700) + P('M3 -12Q5 4 4 18L8 18Q7 4 6 -13Z', '#FFF0D6', 'opacity=".8"') + E(-20, 12, 8, 6, '#E79C84', 'opacity=".45"') + '</g>';
      // taş taneleri: hafif eğri diziler, tek tek ton farkı
      let ag = ''; for (let q = -s; q <= s; q += 3.600) { const e = r() * 1.600 - 0.800; ag += `M${-s} ${n1(q)}Q0 ${n1(q - 5 + e)} ${s} ${n1(q + e)}M${n1(q)} ${-s}Q${n1(q + 3 + e)} 0 ${n1(q)} ${s}`; }
      const ton = ['', '', '']; for (let i = 0; i < 520; i++) { const a = -s + Math.floor(r() * 34) * 3.600, c = -s + Math.floor(r() * 34) * 3.600 - 2.500; ton[i % 3] += `M${n1(a)} ${n1(c)}h3.600v3.600h-3.600Z`; }
      o += P(ton[0], '#fff', 'opacity=".2"') + P(ton[1], '#3A1D3E', 'opacity=".15"') + P(ton[2], '#C98A5E', 'opacity=".16"') + `<path d="${ag}" stroke="#6E4A40" stroke-width=".5" opacity=".5" fill="none"/></g></g>`;
      o += P(`M${x - S - 7} ${y + S + 7}v-20l9 8l7 12Z`, T.tas[1]);
      o += R(20, 482, 340, 10, T.tas[0], 1) + R(20, 487, 340, 5, T.tas[1], 0, 'opacity=".5"');
      return o + agac(18, 492, 60, ['#8E8A5E', '#4F4A4C'], '#C9D87A', 5) + agac(366, 494, 64, ['#8E8A5E', '#4F4A4C'], '#C9D87A', 8) + R(108, 488, 26, 12, T.tas[0], 3, 'transform="rotate(-9 120 494)"') + R(254, 490, 20, 10, T.tas[1], 3, 'transform="rotate(12 264 494)"');
    } },
    // Arslantepe: höyüğün kesiti, kerpiç saray duvarları; girişte iki aslan ve kral heykeli
    44: { ust: 306, simge: 'M-38 6L-26-14Q0-24 26-14L38 6H22V-4H8V6H-8V-4H-22V6ZM-16-20V-34H-12V-38H-4V-30H4V-38H12V-34H16V-20Q0-25-16-20Z', ciz: (T, D) => {
      const top = lg(D, [[0, '#EBCB94'], [0.35, '#D3A46C'], [1, '#8E5F45']]);
      let o = orman(436, 8, 30, T.agac, 4, [-10, 90]) + orman(438, 8, 32, T.agac, 9, [290, 392]);
      o += P('M-10 470Q30 452 56 420Q76 384 112 376Q190 362 262 374Q306 382 324 418Q348 452 390 468V500H-10Z', top) + P('M262 374Q306 382 324 418Q348 452 390 468V500H280Q290 430 240 372Z', '#6B3F3A', 'opacity=".28"') + P('M104 379Q190 362 268 376Q250 382 190 380Q136 380 104 379Z', '#8FB65C') + P('M58 418Q66 400 78 392Q72 414 62 428ZM322 416Q312 398 300 389Q306 410 316 426Z', '#7FA653', 'opacity=".9"');
      // kazı açması: kat kat toprak
      o += P('M92 494L100 396Q190 386 280 396L290 494Z', '#A56B47') + ['#C98F5C', '#8E5A3E', '#B87C50', '#7A4A38'].map((c, i) => P(`M${n1(99.500 - i * 1.6)} ${402 + i * 13}Q190 ${392 + i * 13} ${n1(280.500 + i * 1.7)} ${402 + i * 13}v8Q190 ${400 + i * 13} ${n1(99 - i * 1.6)} ${410 + i * 13}Z`, c, 'opacity=".8"')).join('');
      // kerpiç duvarlar: arka dizi, kapılar ve boyalı niş
      const duvar = (x, y, w, h, a = '#EBC08A') => R(x, y - h, w, h, a) + derz(x, y - h, w, h, 5, '#8E5A3E', 0.55, 0.7, 2.4) + P(`M${x} ${y - h}l5 -5h${w}l-5 5Z`, '#FFE2B4') + P(`M${x + w} ${y - h}l5 -5V${y - 5}l-5 5Z`, '#8A553F');
      o += duvar(112, 462, 156, 44, '#DDAE78') + [140, 230].map((a) => P(kemer(a, 462, 15, 29), '#4A2A34') + cizgi(kemer(a, 462, 15, 29), '#FFE2B4', 1.4, 0.8)).join('');
      o += R(170, 424, 30, 30, '#FBE9CC', 1) + R(170, 424, 30, 30, 'none', 1, 'stroke="#A83E2E" stroke-width="2"') + cizgi('M178 450V436M192 450V436M174 436H196M176 430Q185 424 194 430M181 443H189', '#A83E2E', 2) + C(181, 432, 1.6, '#2B1B2A') + C(189, 432, 1.6, '#2B1B2A');
      o += duvar(100, 484, 58, 24) + duvar(222, 484, 58, 24) + duvar(100, 484, 14, 34, '#E3B57F') + duvar(266, 484, 14, 34, '#E3B57F');
      o += P('M158 486H222L240 512H140Z', '#E8C796') + cizgi('M152 494H228M146 502H234', '#A87A55', 1, 0.5);
      // aslan heykeli (bazalt grisi), yandan
      const aslan = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e} 1)">${R(-28, -7, 58, 9, '#CDB79A', 1)}${R(-28, -2, 58, 4, '#7C6458', 0, 'opacity=".5"')}` + P('M-22 -7V-30Q-22 -40 -8 -40H4V-7H-4V-22H-12V-7Z', '#9A948F') + P('M-22 -30Q-30 -28 -27 -12', 'none', 'stroke="#9A948F" stroke-width="3.4" stroke-linecap="round"') + P('M2 -7V-44Q0 -58 14 -60Q28 -60 29 -46L31 -38Q30 -33 22 -34L19 -26V-7H11V-22H9V-7Z', '#B4ADA6') + P('M2 -44Q-2 -62 14 -62Q20 -62 23 -58Q13 -56 13 -44Q13 -32 19 -26L10 -22Q3 -30 2 -44Z', '#7E7874') + cizgi('M4 -50q4 3 8 1M3 -42q5 3 9 1M5 -34q5 2 9 0M24 -38h6', '#565058', 1.4) + C(22.5, -49, 1.9, '#2B2433') + C(11, -59, 2.6, '#8E8883') + '</g>';
      const kral = (x, y) => R(x - 13, y - 6, 26, 8, '#CDB79A', 1) + P(`M${x - 11} ${y - 6}L${x - 9} ${y - 38}Q${x - 14} ${y - 52} ${x - 6} ${y - 54}H${x + 6}Q${x + 14} ${y - 52} ${x + 9} ${y - 38}L${x + 11} ${y - 6}Z`, '#B4ADA6') + P(`M${x + 3} ${y - 6}V${y - 54}H${x + 6}Q${x + 14} ${y - 52} ${x + 9} ${y - 38}L${x + 11} ${y - 6}Z`, '#6D6669', 'opacity=".5"') + P(`M${x - 7.4} ${y - 64}Q${x} ${y - 74} ${x + 7.4} ${y - 64}L${x + 8} ${y - 56}H${x - 8}Z`, '#7E7874') + P(`M${x - 5.4} ${y - 65}H${x + 5.4}V${y - 57}Q${x} ${y - 52} ${x - 5.4} ${y - 57}Z`, '#CFC8C0') + P(`M${x - 5.6} ${y - 59.5}H${x - 2}Q${x} ${y - 58} ${x + 2} ${y - 59.5}H${x + 5.6}L${x + 4} ${y - 47}Q${x} ${y - 44} ${x - 4} ${y - 47}Z`, '#6D6669') + cizgi(`M${x - 7.6} ${y - 65}H${x + 7.6}`, '#565058', 1.6) + C(x - 2.4, y - 62, 0.9, '#2B2433') + C(x + 2.4, y - 62, 0.9, '#2B2433') + cizgi(`M${x - 9} ${y - 40}Q${x - 2} ${y - 34} ${x + 3} ${y - 38}M${x + 9} ${y - 38}Q${x + 5} ${y - 31} ${x - 2} ${y - 33}`, '#5E575E', 2, 0.85) + cizgi(`M${x - 10} ${y - 24}H${x + 10}M${x - 10.5} ${y - 13}H${x + 10.5}M${x - 4} ${y - 24}V${y - 7}M${x + 4} ${y - 24}V${y - 7}`, '#5E575E', 1, 0.6);
      o += golge(118, 500, 32, 5) + golge(262, 500, 32, 5) + aslan(118, 500, 1) + aslan(262, 500, -1) + golge(318, 500, 16, 4) + kral(318, 500);
      return o + agac(38, 494, 92, ['#79BB62', '#357D4B'], '#FFA53A', 3) + agac(362, 492, 84, ['#79BB62', '#357D4B'], '#FFA53A', 6) + agac(78, 482, 48, ['#86C46A', '#3F8A52'], '#FFB04A', 9) + kisi(176, 500, 17, '#2F6FB0') + kisi(200, 498, 16, '#E2553F');
    } },
  };
  for (const [k, q] of Object.entries(DAIRE)) if (D[k]) D[k].daire = q;
  return D;
}
