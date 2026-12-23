// İstanbul'un gezi yerleri 4: çarşı, Haliç ve surlar (Mısır Çarşısı, Galata Köprüsü, Pierre Loti, Balat, Kariye, İstanbul Surları). Kendi çizimimiz, SVG.
export const yerler = ({ lg, n1, R, C, P, rastgele, sirt, cizgi, E, kem, sivri, golge, isilti, yan, alem, kub, min, penc, ara, dis, derz, agac, servi, kisi, marti, deniz, vapur, lamba, kusak }) => {
  const guvercin = (x, y, e = 1) => `<g transform="translate(${x} ${y}) scale(${e} 1)">` + P('M-4 -2Q-2 -5 2 -4L4 -6.500L5.500 -5.500L7 -5L5 -4Q4 0 0 0Q-3 0 -7 -1Z', '#7D86A6') + cizgi('M0 0v1.6M1.6 0v1.6', '#D96A5A', 0.7) + '</g>';
  return {
    // Mısır Çarşısı: önde renk renk baharat tepeleri, arkada taş ve tuğla kapı, küçük kubbeler ve Yeni Cami
    'misircarsisi': { ust: 262, yakin: 760, uzaksiz: 1, ortasiz: 1, renk: { alt: '#2A1424' }, ciz: (T, D) => {
      const S = yan(D, ['#FBF0DC', '#DDD0CC', '#A395AC']), K = lg(D, [[0, '#B3C0DA'], [0.5, '#8796B8'], [1, '#56618C']], [0, 0, 1, 0]), Q = { cam: '#4E4A74', cer: '#FFF8EA' }, mo = { tas: '#F6EBDA', golge: '#9A8CA6', kulah: '#6A7A9E', kkoyu: '#434E78' };
      // Yeni Cami
      let o = min(108, 420, 200, 9, { ...mo, serefe: [0.3, 0.42, 0.54] }) + min(262, 420, 200, 9, { ...mo, serefe: [0.3, 0.42, 0.54] }) + kub(185, 330, 42, 42, K, { dilim: 11, ucu: 1.6 }) + R(143, 328, 84, 10, S) + penc(ara(150, 220, 11), 337, 4, 7.500, Q) + kub(150, 366, 33, 30, K, { dilim: 6, ucu: 0.8 }) + kub(220, 366, 33, 30, K, { dilim: 6, ucu: 0.8 }) + kub(185, 372, 38, 32, K, { dilim: 8, ucu: 0 }) + [126, 244].map((x) => R(x - 5, 352, 10, 20, S) + kub(x, 352, 6.500, 8, K, { dilim: 3, ucu: 0.6 })).join('') + R(116, 370, 138, 60, S) + penc(ara(126, 244, 10), 390, 6, 12, Q) + penc(ara(126, 244, 10), 412, 7, 15, Q);
      // çarşı: iki yanda uzun kanat, ortada yüksek kapı
      o += [14, 42, 70, 300, 328, 356].map((x) => kub(x, 420, 13, 11, K, { dilim: 4, ucu: 0.5 })).join('');
      for (const x of [-10, 254]) o += kusak(x, 420, 136, 74, '#E9CDA8', '#C2674E') + R(x, 416, 136, 5, '#8796B8');
      o += ara(8, 104, 4).concat(ara(276, 372, 4)).map((x) => P(kem(x, 456, 12, 18), '#FFF1D6') + P(kem(x, 456, 8, 15), '#4A3350')).join('') + ara(8, 104, 4).concat(ara(276, 372, 4)).map((x, i) => P(`M${n1(x - 14)} 474L${n1(x - 11)} 462H${n1(x + 11)}L${n1(x + 14)} 474Z`, ['#C8402B', '#2F7F78', '#E0A03A', '#34568F'][i % 4]) + R(x - 11, 474, 22, 20, '#FFD98A') + R(x - 11, 474, 22, 20, '#8E4A38', 0, 'opacity=".4"')).join('');
      o += kusak(124, 384, 132, 110, '#F1D8B4', '#C2674E') + R(212, 384, 44, 110, '#7A4458', 0, 'opacity=".28"') + R(119, 378, 142, 7, '#8796B8') + kub(190, 379, 34, 24, K, { dilim: 8, ucu: 1.1 }) + kub(140, 379, 12, 11, K, { dilim: 4, ucu: 0.5 }) + kub(240, 379, 12, 11, K, { dilim: 4, ucu: 0.5 });
      o += penc([146, 168, 190, 212, 234], 412, 9, 17, { cam: '#4A3350', cer: '#FFF1D6' }) + P(sivri(190, 494, 62, 74), '#FFF1D6') + P(sivri(190, 494, 52, 67), '#A8584A') + P(sivri(190, 494, 44, 60), '#4A2A3E') + isilti(D, 190, 470, 34, '#FFD98A', 0.85) + [176, 190, 204].map((x, i) => cizgi(`M${x} 440V${450 + (i % 2) * 4}`, '#F2C14E', 1) + C(x, 453 + (i % 2) * 4, 3.4, '#FFE7A8')).join('') + cizgi('M172 418H208', '#C9973F', 3, 0.9);
      // meydan ve güvercinler
      o += P('M-10 493H390V850H-10Z', lg(D, [[0, '#E3CBB2'], [1, '#8E6A6E']])) + cizgi('M-10 500H390M-10 509H390', '#A88474', 1, 0.4) + [[70, 500, 1], [82, 503, -1], [58, 505, 1], [292, 501, -1], [306, 505, 1], [320, 500, -1]].map((a) => guvercin(...a)).join('') + kisi(150, 502, 20, '#C8402B') + kisi(162, 503, 19, '#3FA39A') + kisi(226, 502, 20, '#2F6FB0') + kisi(204, 497, 15, '#E8B04A') + kisi(116, 500, 17, '#7A4DB0');
      // baharat tezgâhı: çuvallar içinde tepeler
      o += R(-10, 548, 400, 300, '#6B3A34') + R(-10, 545, 400, 5, '#A8664A');
      const r = rastgele(41), B = [['#E8A21C', '#B9720E', '#FFD056'], ['#B3261E', '#7E1418', '#E25A44'], ['#7D8E2C', '#525F1C', '#AEC04E'], ['#D9601F', '#9C3A12', '#F6914A'], ['#6E3A22', '#472012', '#9C6240'], ['#8A2C5E', '#5C1A40', '#C05A92'], ['#F0C96A', '#C79A3A', '#FFE9AE']];
      B.forEach(([a, b, c], i) => { const x = 4 + i * 62, y = 546, h = 38 + (i % 2) * 7; o += P(`M${x - 34} ${y - 4}Q${x - 14} ${y - h * 0.7} ${x} ${y - h}Q${x + 14} ${y - h * 0.7} ${x + 34} ${y - 4}Z`, a) + P(`M${x} ${y - h}Q${x + 14} ${y - h * 0.7} ${x + 34} ${y - 4}H${x + 6}Q${x + 8} ${y - h * 0.6} ${x} ${y - h}Z`, b, 'opacity=".75"') + P(`M${x} ${y - h}Q${x - 12} ${y - h * 0.68} ${x - 28} ${y - 6}Q${x - 10} ${y - h * 0.5} ${x} ${y - h}Z`, c, 'opacity=".7"'); for (let j = 0; j < 9; j++) o += C(x + (r() - 0.5) * 40, y - 5 - r() * h * 0.42, 0.9, j % 2 ? c : b); o += P(`M${x - 35} ${y - 6}Q${x} ${y + 4} ${x + 35} ${y - 6}L${x + 31} ${y + 26}H${x - 31}Z`, '#D9BC92') + P(`M${x - 35} ${y - 6}Q${x} ${y + 4} ${x + 35} ${y - 6}L${x + 34} ${y}Q${x} ${y + 9} ${x - 34} ${y}Z`, '#F0DBB6') + P(`M${x + 8} ${y + 2}Q${x + 24} ${y} ${x + 34} ${y}L${x + 31} ${y + 26}H${x + 8}Z`, '#8E6A56', 'opacity=".35"') + R(x - 10, y - h - 8, 20, 11, '#FFF8EA', 1.500) + cizgi(`M${x} ${y - h + 3}V${y - h + 9}M${x - 6} ${y - h - 4}H${x + 6}M${x - 6} ${y - h - 0.5}H${x + 3}`, '#8E5A4A', 1.1); });
      return o + marti(70, 326, 8) + marti(314, 312, 9) + marti(296, 300, 6);
    } },
    // Galata Köprüsü: korkuluk boyunca oltacılar, altta lokantalar; arkada Karaköy ve Galata Kulesi
    'galatakoprusu': { ust: 276, yakin: 760, uzaksiz: 1, ortasiz: 1, ciz: (T, D, gx) => {
      const S = yan(D, ['#FFF0DA', '#E9CDB8', '#A9849A']), r = rastgele(29), dv = ['#F6DCC4', '#F0C4AC', '#E9D8CC', '#F7E6C8', '#E6B4A4', '#D8C4CE'], ct = ['#B9604E', '#A24E50', '#8E5A6A'];
      // Karaköy sırtı: kat kat evler
      let o = P('M-10 452V398Q60 372 130 352T250 330Q320 338 390 372V452Z', '#C99AA6');
      for (let s = 0; s < 5; s++) { let x = -14 + s * 7; while (x < 388) { const w = 15 + r() * 15, u = 352 + s * 19 + Math.abs(x - 225) * (0.16 - s * 0.026) + r() * 5, h = 24 + r() * 14, c = dv[Math.floor(r() * 6)]; o += R(x, u, w, h + 34, c) + R(x + w * 0.64, u, w * 0.36, h + 34, '#7A5478', 0, 'opacity=".26"') + (r() < 0.7 ? P(`M${n1(x - 1.500)} ${n1(u + 0.5)}L${n1(x + w * 0.2)} ${n1(u - 5.500)}H${n1(x + w * 0.8)}L${n1(x + w + 1.500)} ${n1(u + 0.5)}Z`, ct[Math.floor(r() * 3)]) : R(x - 1, u - 1.500, w + 2, 2.4, '#FFF0DA')); let p = ''; for (let i = 0; i < Math.floor(w / 6); i++) for (let j = 0; j < 3; j++) p += `M${n1(x + 3 + i * 6)} ${n1(u + 5 + j * 9)}h2.800v4.600h-2.800Z`; o += P(p, '#6A5480', 'opacity=".75"'); x += w + (r() < 0.12 ? 6 : 0.8); } }
      // Galata Kulesi, uzakta
      o += R(212, 296, 27, 74, S) + derz(212, 300, 27, 66, 6, '#8E6A7A', 0.3) + R(209, 290, 33, 5, '#FFF0DA') + R(211, 276, 29, 15, S) + penc([216, 222.500, 229, 235.500], 290, 3.800, 9, { cam: '#5A4470' }) + R(209, 272, 33, 4.500, '#FFF0DA') + P('M210 273L225.500 236L241 273Z', '#6E7FAE') + P('M225.500 236L241 273H229Z', '#465488', 'opacity=".7"') + alem(225.500, 238, 0.9) + penc([220, 231], 326, 4, 9, { cam: '#5A4470' }) + penc([225.500], 350, 4, 9, { cam: '#5A4470' });
      // Haliç
      o += deniz(D, 446, ['#F0B9B0', '#46649C'], gx, '#FFF6DA', { t: 18, n: 36, alt: 850 }) + vapur(64, 466, 0.62, 1);
      // köprü: üst tabliye, tramvay, orta açılır bölümün kuleleri, alt kat lokantaları
      const y = 498; o += R(-10, y + 14, 400, 36, '#5E6A8C') + R(-10, y + 14, 400, 5, '#2E3658', 0, 'opacity=".5"');
      for (let i = 0; i < 9; i++) { const x = -14 + i * 48; o += R(x + 4, y + 20, 40, 26, '#FFD48A') + R(x + 4, y + 20, 40, 8, ['#C8402B', '#2F7F78', '#E9A23B', '#34568F'][i % 4]) + cizgi(`M${x + 14} ${y + 28}V${y + 46}M${x + 24} ${y + 28}V${y + 46}M${x + 34} ${y + 28}V${y + 46}`, '#8E5A4A', 1.1, 0.6) + [9, 19, 29, 39].map((q) => C(x + q, y + 40, 2, ['#C8402B', '#2F6FB0', '#FFF1D8'][(i + q) % 3]) + R(x + q - 2.600, y + 42, 5.200, 4, '#4A3350')).join(''); }
      o += R(-10, y + 46, 400, 7, '#8C98B8') + R(-10, y + 51, 400, 4, '#3A4468') + ara(6, 374, 9).map((x) => R(x - 5, y + 54, 10, 26, '#4A5478') + R(x + 1, y + 54, 4, 26, '#2B3358')).join('');
      o += golge(130, y, 54, 3, 0.2) + R(84, y - 30, 92, 28, '#2E8C8A', 6) + R(84, y - 30, 92, 9, '#F4F0E6', 5) + R(88, y - 23, 84, 12, '#33406A', 2) + cizgi('M110 475V499M134 475V499M156 475V499', '#2E8C8A', 2) + cizgi('M120 468L130 458L140 468M20 458H252', '#3A4468', 1.1, 0.7);
      o += R(-10, y - 3, 400, 18, '#A9B4CC') + R(-10, y - 3, 400, 3, '#EEF2FA') + R(-10, y + 9, 400, 6, '#6E7A9E') + [262, 340].map((x) => R(x - 9, y - 46, 18, 46, '#8C98B8') + R(x + 1, y - 46, 8, 46, '#5E6A8C') + R(x - 12, y - 58, 24, 13, '#5E86AC') + R(x - 14, y - 62, 28, 5, '#E3E9F4') + cizgi(`M${x - 4} ${y - 58}v13M${x + 4} ${y - 58}v13`, '#E3E9F4', 1)).join('');
      o += cizgi(ara(-6, 386, 50).map((x) => `M${n1(x)} ${y - 3}v-13`).join(''), '#4A5680', 1.1) + R(-10, y - 18, 400, 2.6, '#4A5680') + R(-10, y - 10, 400, 1.2, '#4A5680');
      // oltacılar
      [[14, '#C8402B', -1], [40, '#2F6FB0', -1], [62, '#E8B04A', 1], [196, '#3FA39A', -1], [218, '#7A4DB0', 1], [240, '#C8402B', 1], [290, '#2F6FB0', -1], [312, '#E8704A', 1], [366, '#3FA39A', -1]].forEach(([x, c, e], i) => { const b = 30 + (i % 3) * 3; o += kisi(x, y - 3, b, c) + cizgi(`M${x + e * 4} ${y - 3 - b * 0.56}Q${x + e * 20} ${y - 58 - (i % 3) * 6} ${x + e * 34} ${y - 52 - (i % 3) * 7}`, '#4A2F3A', 1.5) + cizgi(`M${x + e * 34} ${y - 52 - (i % 3) * 7}Q${x + e * 37} ${y} ${x + e * 36} ${y + 74}`, '#FFF6E4', 0.7, 0.8); });
      o += [26, 230, 326].map((x) => P(`M${x - 5} ${y - 13}h10l-1.4 10h-7.200Z`, '#E2503E') + cizgi(`M${x - 5} ${y - 13}q5 -7 10 0`, '#4A3350', 0.9)).join('');
      return o + marti(96, 412, 9) + marti(118, 400, 6) + marti(296, 392, 9) + marti(276, 404, 6) + marti(170, 446, 8) + marti(330, 560, 8);
    } },
    // Pierre Loti: tepedeki çay bahçesinden kıvrılan Haliç; teleferik kabinleri, serviler
    'pierreloti': { ust: 292, yakin: 760, uzaksiz: 1, ortasiz: 1, ciz: (T, D, gx) => {
      const r = rastgele(88), su = lg(D, [[0, '#FFD9A0'], [0.35, '#F29B74'], [1, '#6E3A78']]);
      // kentin iki yakası, Haliç kıvrılarak geliyor
      let o = P('M-10 402Q60 386 130 392T270 388T390 394V560H-10Z', '#9C4E72') + P('M-10 412Q90 402 190 406T390 404V560H-10Z', '#7E3C66');
      const sil = (x, y, s) => P(`M${x - s} ${y}V${y - s * 0.5}Q${x - s} ${n1(y - s * 1.3)} ${x} ${n1(y - s * 1.36)}Q${x + s} ${n1(y - s * 1.3)} ${x + s} ${y - s * 0.5}V${y}Z`, '#7E3C66') + [-1.500, 1.500].map((e) => P(`M${n1(x + e * s - 1)} ${y}V${n1(y - s * 2)}L${n1(x + e * s)} ${n1(y - s * 2.6)}L${n1(x + e * s + 1)} ${n1(y - s * 2)}V${y}Z`, '#7E3C66')).join(''); o += sil(290, 404, 9) + sil(332, 403, 7) + sil(246, 403, 6) + P('M108 402V382L112 372L116 382V402Z', '#7E3C66');
      const ev2 = (n, y0, y1, x0, x1) => { let a = '', b = '', c = ''; for (let i = 0; i < n; i++) { const t = r(), y = y0 + (y1 - y0) * t, s = 3 + t * 7, x = x0 + r() * (x1 - x0); a += `M${n1(x)} ${n1(y)}h${n1(s * 1.3)}v${n1(-s)}h${n1(-s * 1.3)}Z`; b += `M${n1(x - 0.8)} ${n1(y - s)}l${n1(s * 0.4)} ${n1(-s * 0.4)}h${n1(s * 0.7)}l${n1(s * 0.4)} ${n1(s * 0.4)}Z`; if (r() < 0.5) c += `M${n1(x + s * 0.3)} ${n1(y - s * 0.3)}h${n1(s * 0.3)}v${n1(-s * 0.35)}h${n1(-s * 0.3)}Z`; } return P(a, '#E9A48C') + P(b, '#A8465A') + P(c, '#FFE3A0'); };
      o += ev2(90, 414, 470, -6, 380) + ev2(60, 440, 500, 210, 384);
      o += P('M232 407Q300 412 262 424Q196 438 236 452Q316 470 266 500Q224 524 150 560H390V640H-10V560Q60 520 104 492Q150 462 128 446Q104 428 176 417Q216 411 206 407Z', su) + cizgi('M206 407Q216 411 176 417Q104 428 128 446Q150 462 104 492Q60 520 -10 560M232 407Q300 412 262 424Q196 438 236 452Q316 470 266 500', '#FFE9C0', 1.2, 0.6);
      o += cizgi('M118 437H246', '#5A2C58', 3.4) + cizgi(ara(128, 238, 8).map((x) => `M${n1(x)} 437v5`).join(''), '#5A2C58', 2) + cizgi('M130 451L252 465', '#5A2C58', 4) + cizgi(ara(0, 1, 7).map((t) => `M${n1(136 + 108 * t)} ${n1(452 + 12.500 * t)}v7`).join(''), '#5A2C58', 2.6);
      o += cizgi([[196, 412, 20], [180, 421, 34], [166, 430, 40], [176, 444, 44], [190, 458, 50], [176, 474, 66], [164, 490, 70], [130, 510, 90], [100, 530, 110]].map(([x, y, w]) => `M${x} ${y}h${w}`).join(''), '#FFF0C8', 1.4, 0.5) + vapur(196, 492, 0.34, 1) + P('M150 506q10 4 20 0q-3 5 -10 5t-10 -5Z', '#4A2450');
      // yamaç ve serviler
      o += P('M-10 470Q40 470 84 498Q130 530 210 560T390 590V700H-10Z', lg(D, [[0, '#6B4A6A'], [1, '#2A1840']])) + P('M390 470Q340 484 312 520Q290 550 300 700H390Z', '#4A2C58');
      o += [[330, 548, 88], [352, 556, 116], [374, 552, 96], [310, 562, 60]].map(([x, y, h]) => servi(x, y, h, ['#4E3A62', '#33234C'])).join('') + [[20, 494, 56], [40, 500, 74], [4, 498, 82]].map(([x, y, h]) => servi(x, y, h, ['#5A4468', '#3A2850'])).join('');
      // teleferik
      o += cizgi('M-10 318L390 470M-10 326L390 478', '#3A2246', 1.2, 0.85);
      const kabin = (x, s, c) => { const y = 318 + (x + 10) * 0.38; return cizgi(`M${x} ${n1(y)}v${n1(9 * s)}M${n1(x - 5 * s)} ${n1(y + 9 * s)}h${n1(10 * s)}`, '#3A2246', 1.6 * s) + R(x - 13 * s, y + 10 * s, 26 * s, 21 * s, c, 5 * s) + R(x - 10.500 * s, y + 13 * s, 21 * s, 9 * s, '#FFE7B0', 2) + cizgi(`M${n1(x)} ${n1(y + 13 * s)}v${n1(9 * s)}`, c, 1.4) + P(`M${n1(x - 8 * s)} ${n1(y + 22 * s)}q${n1(2.500 * s)} ${n1(-7 * s)} ${n1(5 * s)} 0Z`, '#5A2C58') + R(x - 13 * s, y + 25 * s, 26 * s, 2 * s, '#fff', 0, 'opacity=".6"'); }; o += kabin(96, 1.25, '#D9403A') + kabin(262, 0.95, '#E8A33A');
      // çay bahçesi: taraça, kareli örtülü masalar, ince belli çaylar
      o += P('M-10 560H390V700H-10Z', '#3E2650') + R(-10, 556, 400, 6, '#C98F7A') + cizgi(ara(0, 380, 20).map((x) => `M${n1(x)} 556v-20`).join('') + 'M-10 536H390M-10 546H390', '#E9B890', 1.8, 0.85);
      const masa = (x, y) => R(x - 1.500, y - 16, 3, 16, '#2A1838') + E(x, y - 17, 25, 6, '#C8402B') + E(x, y - 18, 25, 6, '#F6E3CC') + cizgi(`M${x - 20} ${y - 20}L${x + 14} ${y - 14}M${x - 8} ${y - 23}L${x + 22} ${y - 17}M${x + 20} ${y - 21}L${x - 14} ${y - 14}M${x + 8} ${y - 23}L${x - 22} ${y - 17}`, '#C8402B', 1.2, 0.7) + [-9, 9].map((e) => E(x + e, y - 18, 5, 1.8, '#fff') + P(`M${x + e - 2.600} ${y - 27}Q${x + e - 1} ${y - 23} ${x + e - 2.400} ${y - 18.500}H${x + e + 2.400}Q${x + e + 1} ${y - 23} ${x + e + 2.600} ${y - 27}Z`, '#C24A1E')).join(''); o += masa(96, 566) + masa(196, 570) + masa(290, 566) + kisi(60, 566, 34, '#2F6FB0') + kisi(132, 566, 33, '#E8B04A') + kisi(326, 568, 34, '#3FA39A');
      return o + marti(180, 366, 8) + marti(202, 356, 6) + marti(300, 350, 7);
    } },
    // Balat: yokuş boyunca yan yana cumbalı renkli evler, taş basamaklar, asılı çamaşırlar; tepede kırmızı okul
    'balat': { ust: 276, yakin: 760, uzaksiz: 1, ortasiz: 1, ciz: (T, D) => {
      const yer = (x) => 548 - (x + 10) * 0.17, gl = '#4A3A6A';
      // tepede kırmızı tuğla okul: kule, kubbe
      let o = P('M-10 470V420Q120 396 240 372T390 356V500Z', '#8FBF8A') + R(196, 320, 170, 90, '#B5443C') + R(300, 320, 66, 90, '#6E2434', 0, 'opacity=".35"') + R(192, 315, 178, 6, '#E8A58C') + derz(196, 322, 170, 84, 6, '#7A2A30', 0.3, 0.6) + penc(ara(208, 354, 9), 346, 7, 16, { cam: '#4A3350', cer: '#F2C4A8' }) + penc(ara(208, 354, 9), 376, 7, 17, { cam: '#4A3350', cer: '#F2C4A8' }) + R(258, 268, 44, 60, '#C2504A') + R(284, 268, 18, 60, '#6E2434', 0, 'opacity=".35"') + R(254, 262, 52, 7, '#F2C4A8') + dis(254, 262, 52, 6, '#F2C4A8', 6) + penc([270, 290], 300, 8, 20, { cam: '#4A3350', cer: '#F2C4A8' }) + kub(280, 257, 20, 21, lg(D, [[0, '#E8837A'], [1, '#8E3038']], [0, 0, 1, 0]), { dilim: 7, ucu: 1.2 });
      // yol: arnavut kaldırımı
      o += P(`M-10 ${yer(-10)}L390 ${yer(390)}V850H-10Z`, lg(D, [[0, '#CDB9AE'], [0.4, '#8E7A88'], [1, '#0A1E2C']]));
      // evler
      const ev3 = (x, w, h, c, ck, pr, i) => {
        const y = yer(x + w / 2) + 3, u = y - h, kt = h / 3, cx = x + w * 0.16, cw = w * 0.68; let q = R(x, u, w, h + 8, c) + R(x + w - 5, u, 5, h + 8, gl, 0, 'opacity=".28"') + R(x, u, 2, h, '#fff', 0, 'opacity=".45"');
        q += R(x - 2, u - 5, w + 4, 6, '#FFF6E6') + (i % 2 ? P(`M${n1(x - 3)} ${n1(u - 4)}L${n1(x + w * 0.2)} ${n1(u - 17)}H${n1(x + w * 0.8)}L${n1(x + w + 3)} ${n1(u - 4)}Z`, '#C4563F') + cizgi(ara(x + 3, x + w - 3, 7).map((a) => `M${n1(a)} ${n1(u - 5)}L${n1(x + w / 2 + (a - x - w / 2) * 0.62)} ${n1(u - 16)}`).join(''), '#8E3530', 0.9, 0.5) : P(`M${n1(x)} ${n1(u - 4)}V${n1(u - 12)}H${n1(x + w * 0.3)}L${n1(x + w * 0.5)} ${n1(u - 22)}L${n1(x + w * 0.7)} ${n1(u - 12)}H${n1(x + w)}V${n1(u - 4)}Z`, ck) + C(x + w / 2, u - 13, 2.4, '#FFF6E6'));
        // cumba: iki kat, altında destekler
        q += P(`M${n1(cx - 1)} ${n1(u + kt * 2)}L${n1(cx + 5)} ${n1(u + kt * 2 + 9)}H${n1(cx + cw - 5)}L${n1(cx + cw + 1)} ${n1(u + kt * 2)}Z`, gl, 'opacity=".5"') + R(cx, u + kt * 0.3, cw, kt * 1.72, ck) + R(cx + cw - 4, u + kt * 0.3, 4, kt * 1.72, gl, 0, 'opacity=".35"') + R(cx - 2, u + kt * 0.3 - 3, cw + 4, 4, '#FFF6E6') + R(cx - 2, u + kt * 2 - 1, cw + 4, 4, '#FFF6E6') + R(cx, u + kt * 1.12, cw, 2.4, '#FFF6E6');
        for (const s of [0, 1]) for (const a of [0.18, 0.5, 0.82]) { const wx = cx + cw * a, wy = u + kt * (1 + s * 0.88), pw = cw * 0.2; q += R(wx - pw / 2 - 1.2, wy - kt * 0.5, pw + 2.4, kt * 0.52, '#FFF6E6') + R(wx - pw / 2, wy - kt * 0.47, pw, kt * 0.46, '#5B7FA6') + cizgi(`M${n1(wx)} ${n1(wy - kt * 0.47)}v${n1(kt * 0.46)}M${n1(wx - pw / 2)} ${n1(wy - kt * 0.3)}h${n1(pw)}`, '#FFF6E6', 0.9); }
        // zemin kat: kapı, pencere, basamak
        const kx = x + w * (i % 2 ? 0.3 : 0.7); q += P(kem(kx, y + 2, w * 0.26, kt * 0.76), '#FFF6E6') + P(kem(kx, y + 2, w * 0.2, kt * 0.7), pr) + cizgi(`M${n1(kx)} ${n1(y - kt * 0.44)}V${n1(y + 1)}`, '#2B1B33', 0.8, 0.5) + C(kx + w * 0.05, y - kt * 0.24, 1.1, '#F2C14E') + R(kx - w * 0.16, y + 1, w * 0.32, 4, '#E9DCD0') + R(x + w * (i % 2 ? 0.58 : 0.14), y - kt * 0.6, w * 0.24, kt * 0.36, '#FFF6E6') + R(x + w * (i % 2 ? 0.6 : 0.16), y - kt * 0.57, w * 0.2, kt * 0.3, '#5B7FA6');
        return q + [0, 1, 2, 3].map((k) => C(x + w * (i % 2 ? 0.61 : 0.17) + k * w * 0.055, y - kt * 0.23, 2.4, ['#E2443E', '#F28CC6', '#5BA872', '#FFC83D'][(k + i) % 4])).join('');
      };
      const H = [[-12, 64, 146, '#F2B632', '#D98E1E', '#2F6FB0'], [53, 58, 162, '#E2574C', '#B93A3C', '#2F7F78'], [112, 60, 150, '#3FA9B5', '#23808E', '#C8402B'], [173, 56, 164, '#F08FB0', '#CF6490', '#5A3A7A'], [230, 58, 148, '#8CC26A', '#5F9A48', '#C8402B'], [289, 56, 160, '#8E78C8', '#6A54A6', '#E8A23A'], [346, 60, 150, '#F4A05A', '#D4783A', '#2F6FB0']];
      o += H.map((h, i) => ev3(...h, i)).join('');
      // kaldırım taşları, basamaklar, kedi
      const r = rastgele(5); let t = ''; for (let i = 0; i < 120; i++) { const k = i / 120, x = r() * 400 - 10, y = yer(x) + 12 + k * k * 84, w = 7 + k * 12; t += `M${n1(x)} ${n1(y)}q${n1(w / 2)} ${n1(-3 - k * 2)} ${n1(w)} 0`; } o += cizgi(t, '#5E4A62', 1.1, 0.4) + P(`M-10 ${yer(-10) + 6}L390 ${yer(390) + 6}V${yer(390) + 11}L-10 ${yer(-10) + 11}Z`, '#F4E6D8');
      // çamaşır ipleri
      const ip = (x1, y1, x2, y2, l) => { let q = cizgi(`M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 14} ${x2} ${y2}`, '#4A3A5A', 1); l.forEach(([c, tip], i) => { const a = (i + 1) / (l.length + 1), x = x1 + (x2 - x1) * a, y = y1 + (y2 - y1) * a + 28 * a * (1 - a); q += tip ? P(`M${n1(x - 7)} ${n1(y)}l3.500 -1h7l3.500 1l4 5l-4 3l-1.500 -2v13h-11v-13l-1.500 2l-4 -3Z`, c) : P(`M${n1(x - 7)} ${n1(y)}h14v17q-7 2.500 -14 0Z`, c); }); return q; };
      o += ip(20, 372, 200, 354, [['#fff', 0], ['#E2443E', 1], ['#FFC83D', 0], ['#5B9BD6', 1], ['#fff', 1]]) + ip(196, 400, 372, 372, [['#7ED0B4', 1], ['#fff', 0], ['#F08FB0', 1], ['#fff', 0]]);
      o += P('M300 520q-3 -12 5 -14q2 -7 1 -11l3.500 3h3.500l3.500 -3q1 7 -2 10q5 4 4 15q6 -1 6 -8q4 8 -4 11h-20Z', '#4A3A44') + C(308, 500.500, 0.9, '#F2C14E') + C(312, 500.500, 0.9, '#F2C14E');
      return o + kisi(92, 556, 34, '#2F6FB0') + kisi(108, 555, 33, '#FFF1D8') + kisi(228, 530, 30, '#C8402B') + marti(96, 300, 8) + marti(120, 288, 6);
    } },
    // Kariye: tuğla ve taş kuşaklı Bizans yapısı, yüksek kasnaklı kubbeler, kemerli cephe ve tek minare
    'kariye': { ust: 262, yakin: 512, uzaksiz: 1, renk: { on: ['#4E7F6E', '#2B4F5C', '#141A38'], alt: '#141A38' }, ciz: (T, D) => {
      const ts = '#F6DDBC', tg = '#C8674E', K = lg(D, [[0, '#E08A6A'], [0.5, '#C4634C'], [1, '#8A3A40']], [0, 0, 1, 0]), kr = '#7A3A44', yes = ['#7FB87C', '#3E7F62', '#A9D498'];
      let o = P(sirt(440, 7, 3, 50), T.uzak[1], 'opacity=".7"') + agac(44, 470, 116, yes, 3) + agac(342, 470, 124, yes, 6) + servi(76, 470, 118, ['#3F7F62', '#285A4B']);
      o += min(300, 480, 200, 13, { tas: '#FBEBD4', golge: '#B08A84', kulah: '#6C7FA9', kkoyu: '#435080', serefe: [0.34] });
      // kubbeler: yüksek kasnak, dalgalı saçak
      const kb = (x, y, r2, h) => { const n = Math.round(r2 / 3.4); let q = kusak(x - r2, y - h, r2 * 2, h, ts, tg, 13) + R(x + r2 * 0.36, y - h, r2 * 0.64, h, kr, 0, 'opacity=".28"') + ara(x - r2 * 0.76, x + r2 * 0.76, n > 7 ? 5 : 3).map((a) => P(kem(a, y - 4, r2 * 0.34, h * 0.76), tg) + P(kem(a, y - 4, r2 * 0.22, h * 0.64), '#4A3350')).join(''); let d = `M${n1(x - r2 - 2)} ${n1(y - h + 3)}`; const m = n > 7 ? 5 : 3, w = (r2 * 2 + 4) / m; for (let i = 0; i < m; i++) d += `q${n1(w / 2)} ${n1(-w * 0.5)} ${n1(w)} 0`; return q + kub(x, y - h - 2, r2, r2 * 0.78, K, { dilim: 9, ucu: r2 / 24, koyu: '#6E2A34' }) + P(`${d}Z`, '#FFF1D8') + P(`${d}Z`, tg, 'opacity=".25"'); };
      o += kb(192, 398, 38, 46) + kb(122, 418, 22, 32) + kb(258, 418, 22, 32);
      // gövde: iki sıra kör kemer
      o += kusak(84, 414, 212, 82, ts, tg, 15) + R(238, 414, 58, 82, kr, 0, 'opacity=".22"') + R(80, 409, 220, 6, '#C4634C') + cizgi(`M80 409${'q3.660 -4 7.330 0'.repeat(30)}`, '#8A3A40', 1.4, 0.7);
      o += [106, 148, 190, 232, 274].map((x, i) => P(kem(x, 496, 34, 66), '#C8674E') + P(kem(x, 496, 29, 62), '#FBEBD4') + kusak(x - 12, 458, 24, 38, '#F0D2AE', '#B9584A', 12) + P(kem(x, 496, 22, 52), '#A24A48') + P(kem(x, 496, 18, 48), i === 2 ? '#4A2A3A' : '#5B4A78') + (i === 2 ? isilti(D, x, 474, 22, '#FFD16A', 0.95) + P(kem(x, 464, 13, 13), '#F2BE4A') + C(x, 458, 2.400, '#8A3A40') : cizgi(`M${x} 450V496M${x - 9} 466H${x + 9}M${x - 9} 481H${x + 9}`, '#FBEBD4', 1.6))).join('') + [85, 127, 169, 211, 253, 295].map((x) => R(x - 2.500, 434, 5, 62, '#FFF1D8') + R(x + 0.6, 434, 1.8, 62, '#B08A84')).join('');
      // yan şapel duvarı
      o += kusak(56, 442, 32, 54, ts, tg, 15) + kub(72, 443, 17, 13, K, { dilim: 5, ucu: 0, koyu: '#6E2A34' }) + penc([72], 480, 8, 20, { cam: '#5B4A78', cer: '#FFF1D8' });
      // meydan: masalar, erguvan, kedi
      o += P('M-10 495H390V540H-10Z', '#E3CBB4') + cizgi('M-10 503H390M-10 511H390', '#B9988A', 1, 0.45) + agac(30, 506, 62, ['#E57FBC', '#B04A92', '#F8B4DA'], 8) + agac(362, 506, 54, ['#E57FBC', '#B04A92', '#F8B4DA'], 11);
      o += [[330, 505]].map(([x, y]) => P(`M${x - 24} ${y - 34}L${x} ${y - 46}L${x + 24} ${y - 34}Z`, '#E9604A') + P(`M${x - 8} ${y - 34}L${x} ${y - 46}L${x + 8} ${y - 34}Z`, '#FFF1D8') + R(x - 0.8, y - 36, 1.6, 36, '#5A3B35') + E(x, y - 12, 11, 2.6, '#FFF1D8')).join('') + kisi(316, 506, 17, '#2F6FB0') + kisi(345, 506, 17, '#E8B04A') + kisi(178, 504, 17, '#C8402B') + kisi(204, 505, 16, '#3FA39A');
      return o + marti(110, 330, 8) + marti(130, 318, 6);
    } },
    // İstanbul Surları: kat kat inen Bizans surları, taş ve tuğla kuşaklı kuleler; önünde bostanlar ve gelincikler
    'surlar': { ust: 268, yakin: 760, uzaksiz: 1, ortasiz: 1, ciz: (T, D) => {
      const ts = '#F2D8B4', tg = '#C26A50', gl = '#5A3350', yes = ['#7FB87C', '#3E7F62', '#A9D498'];
      let o = P('M-10 440V408Q80 392 170 402T390 396V460H-10Z', '#A9B8CC') + P('M-10 446Q120 420 390 434V480H-10Z', '#8FB99A');
      const kule = (x, y, w, h, s) => { const yk = 15 * s, u = y - h; let q = golge(x + w * 0.1, y, w * 0.7, 5 * s, 0.25) + kusak(x - w / 2, u, w, h, ts, tg, yk) + R(x + w * 0.14, u, w * 0.36, h, gl, 0, 'opacity=".34"') + dis(x - w / 2 - 2 * s, u, w + 4 * s, 4, '#F8E4C4', 9 * s) + P(kem(x - w * 0.12, u + h * 0.44, w * 0.2, h * 0.2), tg) + P(kem(x - w * 0.12, u + h * 0.44, w * 0.14, h * 0.17), '#4A3350'); return q; };
      const duvar = (x1, x2, y1, y2, h1, h2, s) => { const n = 7, dx = (x2 - x1) / n; let q = ''; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = y1 + (y2 - y1) * t, h = h1 + (h2 - h1) * t; q += kusak(x1 + dx * i, y - h, dx + 0.5, h + 6, '#EACCA6', '#B9604C', 15 * (h / h1) * s) + dis(x1 + dx * i, y - h, dx - 1, 2, '#F8E4C4', 7 * (h / h1) * s); } return q; };
      // arka sıra (iç sur): uzağa doğru küçülür
      o += duvar(-10, 390, 442, 424, 62, 26, 1) + kule(24, 446, 62, 136, 1) + kule(150, 438, 46, 98, 0.76) + kule(246, 432, 33, 70, 0.55) + kule(318, 428, 24, 50, 0.42) + kule(372, 425, 18, 37, 0.32);
      // sarmaşık
      o += cizgi('M46 340q-8 20 -2 40t-6 40M40 350q8 10 4 26', '#4E8F62', 4, 0.9) + [[46, 344], [42, 360], [46, 376], [40, 394], [43, 410]].map(([x, y]) => C(x, y, 4.500, '#6BB07A')).join('');
      // ön sıra (dış sur) ve hendek duvarı
      o += duvar(-10, 390, 484, 452, 34, 14, 0.9) + kule(92, 488, 48, 74, 0.8) + kule(212, 474, 34, 50, 0.58) + kule(300, 464, 24, 34, 0.42);
      o += P('M-10 484Q200 474 390 452V850H-10Z', lg(D, [[0, '#8FC274'], [0.4, '#4E8F5E'], [1, '#0A1E2C']]));
      // bostan sıraları kaçış noktasına uzanır
      for (let i = 0; i < 11; i++) { const a = -120 + i * 58, b = 300 + i * 9; o += P(`M${a} 600L${b} 466L${b + 3} 466L${a + 24} 600Z`, i % 2 ? '#A97C56' : '#8A5F48', 'opacity=".75"') + cizgi(`M${a + 34} 600L${b + 4.500} 466`, ['#7CC46A', '#B9D86A', '#5FAE6A'][i % 3], 9, 0.9, 'stroke-dasharray="1 9"'); }
      const r = rastgele(12); for (let i = 0; i < 46; i++) { const x = r() * 380, k = r(), y = 494 + k * 60, s = 1.500 + k * 2.4; o += cizgi(`M${n1(x)} ${n1(y)}v${n1(s * 3)}`, '#3E7F4E', 0.9) + C(x, y, s, '#E2382E') + C(x, y, s * 0.35, '#3A1424'); }
      o += agac(352, 470, 48, yes, 4) + agac(170, 486, 40, yes, 8) + kisi(236, 512, 24, '#2F6FB0') + kisi(120, 530, 32, '#E8B04A') + cizgi('M134 530L128 506', '#6B4334', 2) + P('M103 534q8 -8 17 0l-3 7h-11Z', '#D9A45A') + C(108, 532, 2.6, '#6BB05A') + C(114, 531, 2.6, '#E2503E');
      return o + marti(120, 306, 7) + marti(198, 334, 6) + marti(286, 330, 8);
    } },
  };
};
