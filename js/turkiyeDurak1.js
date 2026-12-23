// Türkiye turunun durakları 1, Kapadokya yolu: Kocaeli, Sakarya, Bolu, Tuz Gölü, Aksaray (alanların anlamı js/turkiyeDurak.js başında)
export function duraklar1({ lg, rg, n1, R, C, P, rastgele, sirt, cam, orman, kemer, karZirve, cizgi, derz, golge, agac, cali, kisi, lamba }) {
  // Suyun yüzünde ışık çizgileri
  const parilti = (l, renk, op = 0.55, h = 1.8) => l.map(([x, y, w]) => R(x, y, w, h, renk, 1, `opacity="${op}"`)).join('');
  const kavak = (x, y, s, [a, b]) => R(x - s * 0.02, y - s * 0.16, s * 0.045, s * 0.17, '#5A3B35') + P(`M${n1(x)} ${n1(y - s)}Q${n1(x + s * 0.17)} ${n1(y - s * 0.52)} ${n1(x + s * 0.1)} ${n1(y - s * 0.12)}Q${n1(x)} ${n1(y - s * 0.05)} ${n1(x - s * 0.1)} ${n1(y - s * 0.12)}Q${n1(x - s * 0.17)} ${n1(y - s * 0.52)} ${n1(x)} ${n1(y - s)}Z`, b) + P(`M${n1(x)} ${n1(y - s)}Q${n1(x + s * 0.03)} ${n1(y - s * 0.5)} ${n1(x)} ${n1(y - s * 0.08)}Q${n1(x - s * 0.06)} ${n1(y - s * 0.07)} ${n1(x - s * 0.1)} ${n1(y - s * 0.12)}Q${n1(x - s * 0.17)} ${n1(y - s * 0.52)} ${n1(x)} ${n1(y - s)}Z`, a);
  const saz = (x, y, h, n, renk, t = 1) => { const r = rastgele(t * 11 + 3); let o = ''; for (let i = 0; i < n; i++) { const q = x + i * 4 + r() * 3, k = h * (0.6 + r() * 0.5), e = (r() - 0.5) * 9; o += cizgi(`M${n1(q)} ${y}Q${n1(q)} ${n1(y - k * 0.6)} ${n1(q + e)} ${n1(y - k)}`, renk, 1.6) + (i % 3 === 1 ? cizgi(`M${n1(q + e * 0.9)} ${n1(y - k * 0.98)}l${n1(e * 0.12)} -8`, '#7A4A32', 3) : ''); } return o; };
  const marti = (x, y, s, renk = '#fff') => cizgi(`M${n1(x - s)} ${n1(y - s * 0.35)}Q${n1(x - s * 0.4)} ${n1(y - s * 0.6)} ${x} ${y}Q${n1(x + s * 0.4)} ${n1(y - s * 0.6)} ${n1(x + s)} ${n1(y - s * 0.35)}`, renk, 1.8);
  // Flamingo: ince uzun bacak, S boyun, ucu siyah gaga; e = -1 sola bakar
  const flamingo = (x, y, s, e = 1, egik = false) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(s * e * 100) / 100} ${n1(s * 100) / 100})">` + cizgi('M-2 -34L-3 -17L-1 0M4 -34L6 -18L4 0', '#E2557A', 1.9) + cizgi('M-1 0h4M4 0h4', '#E2557A', 1.6)
    + (egik ? cizgi('M10 -44Q24 -52 25 -36Q26 -20 20 -8', '#F58AA6', 4.4) + P('M22 -11Q17 -12 15.500 -7Q15 -3 17 -1Q19 -4 23 -5Z', '#F9A6BA') + P('M15.500 -5Q15 -1 17.500 0Q18.500 -2 18.500 -3Z', '#2B1B2E') : cizgi('M10 -44Q25 -50 18 -62Q9 -74 18 -81', '#F58AA6', 4.4) + P('M14 -84Q18 -88 23 -84Q28 -80 28 -75Q25 -78 20 -78Q14 -79 14 -84Z', '#F9A6BA') + P('M24 -80Q28.500 -78 28 -73Q25.500 -74 24.500 -77Z', '#2B1B2E') + C(19.5, -83, 1, '#2B1B2E'))
    + P('M14 -46Q10 -55 -4 -52Q-18 -49 -25 -36Q-12 -31 2 -33Q14 -36 14 -46Z', '#F9A6BA') + P('M6 -47Q-6 -50 -14 -43Q-20 -38 -25 -36Q-10 -32 -1 -36Q6 -40 6 -47Z', '#F0708F') + P('M-15 -39Q-20 -37 -25 -36Q-14 -32 -7 -34Z', '#4A2238') + '</g>';

  return {
    // İzmit Saat Kulesi: dört katlı, altı çeşmeli taş kule; arkada Hünkâr Köşkü, körfez ve karşı kıyıda dağlar
    41: { ust: 186, ortasiz: 1, ciz: (T, D, g) => {
      const x = 172, y = 484, a = '#FFF3E0', b = '#B88C94', c = '#E9CDB9';
      let o = karZirve(310, 432, 260, 74, T, 0) + karZirve(120, 432, 240, 48, T, 0);
      o += P('M-10 428H390V500H-10Z', lg(D, [[0, T.su[0]], [1, T.su[1]]])) + R(-10, 428, 400, 1.4, '#fff', 0, 'opacity=".5"') + parilti([[g - 34, 434, 68], [g - 24, 441, 48], [g - 30, 449, 60], [20, 438, 50], [30, 452, 70]], T.gun);
      // vapur ve martılar
      o += `<g transform="translate(108 437) scale(.8)">${P('M-26 -5H28L22 4H-20Z', '#2E3B63')}${R(-17, -12, 36, 7, '#FFF8EC', 1)}${R(-10, -17, 20, 5, '#FFF1DA', 1)}${R(-1, -25, 5, 9, '#D2603F')}${R(-14, -10, 30, 2, '#6C86B4')}</g>` + marti(100, 396, 7) + marti(120, 384, 5) + marti(76, 376, 4.5);
      o += P('M-10 480Q60 456 150 460T390 452V510H-10Z', lg(D, [[0, '#8FB7A2'], [1, '#4F7F86']]));
      // Hünkâr Köşkü (Kasr-ı Hümayun)
      o += golge(292, 482, 72, 5, 0.25) + R(232, 424, 120, 58, '#FFF6E8') + R(306, 424, 46, 58, b, 0, 'opacity=".32"') + R(228, 448, 128, 3.4, '#E4C7B4') + R(226, 419, 132, 6, '#FFFFFF', 1) + R(230, 412, 124, 7, '#E9CDB9') + P('M264 412Q292 392 320 412Z', '#FFF6E8') + P('M292 402Q310 402 320 412H292Z', b, 'opacity=".35"') + C(292, 407, 3.2, '#D9A23C');
      for (const q of [243, 260, 324, 341]) o += P(kemer(q, 444, 9, 15), '#6B5270') + P(kemer(q, 476, 9, 19), '#6B5270') + cizgi(kemer(q, 444, 9, 15), '#fff', 1.3) + cizgi(kemer(q, 476, 9, 19), '#fff', 1.3);
      o += P(kemer(292, 444, 13, 17), '#6B5270') + P(kemer(292, 482, 15, 26), '#5A3A50') + [274, 310].map((q) => R(q - 2, 425, 4, 57, '#fff')).join('') + P('M274 482H310L318 490H266Z', '#E9D5C6');
      // yol ve kule
      o += P('M-10 492Q180 470 390 488V520H-10Z', lg(D, [[0, '#EBD6C8'], [1, '#A98C9A']])) + cizgi('M60 508L140 480M282 508L206 480M172 510V486', '#7D6377', 1, 0.35) + golge(x + 14, y + 2, 48, 6, 0.32);
      const kat = (yy, w, h) => R(x - w / 2, yy - h, w, h, a) + R(x + w * 0.14, yy - h, w * 0.36, h, b, 0, 'opacity=".5"') + derz(x - w / 2, yy - h, w, h, 6, b, 0.35, 0.7), silme = (yy, w) => P(`M${x - w / 2 + 3} ${yy}L${x - w / 2} ${yy - 5}H${x + w / 2}L${x + w / 2 - 3} ${yy}Z`, '#fff') + P(`M${x + w * 0.14} ${yy}V${yy - 5}H${x + w / 2}L${x + w / 2 - 3} ${yy}Z`, b, 'opacity=".45"');
      o += R(x - 38, y - 6, 76, 8, c, 1) + R(x - 33, y - 11, 66, 6, '#fff', 1) + kat(y - 11, 56, 46);
      // çeşme nişi, yalak, akan su
      o += P(kemer(x, y - 17, 30, 34), c) + P(kemer(x, y - 17, 24, 29), '#8E6A7C') + C(x, y - 33, 3, '#E8B04A') + cizgi(`M${x} ${y - 31}V${y - 18}`, '#CDEBF2', 2.2) + R(x - 14, y - 19, 28, 7, '#FFF8EC', 2) + R(x - 11, y - 18, 22, 2, '#7FC4D8', 1) + [-23, 23].map((q) => R(x + q - 2.5, y - 54, 5, 43, '#fff')).join('');
      o += silme(y - 57, 66) + kat(y - 62, 46, 44) + silme(y - 106, 54) + kat(y - 111, 40, 40) + silme(y - 151, 50);
      const madalya = (yy, r) => C(x, yy, r, '#D9A23C') + C(x, yy, r - 1.6, '#7E3A56') + cizgi(`M${x - 5} ${yy + 3}Q${x} ${yy + 6} ${x + 5} ${yy + 2}M${x - 3} ${yy + 2}V${yy - 5}M${x} ${yy + 2}V${yy - 6}M${x + 3} ${yy + 1}V${yy - 5}`, '#FFE3A6', 1.2);
      o += madalya(y - 90, 9.5) + madalya(y - 135, 8.5) + [[-14, 62, 15], [14, 62, 15], [-12, 111, 14], [12, 111, 14]].map(([q, k, h]) => P(kemer(x + q, y - k - 3, 6, h), '#6B4A66', 'opacity=".85"')).join('');
      o += kat(y - 156, 36, 34) + C(x, y - 173, 12.6, '#D9A23C') + C(x, y - 173, 11, '#FFFDF6') + Array.from({ length: 12 }, (_, i) => { const u = (i * Math.PI) / 6; return cizgi(`M${n1(x + Math.cos(u) * 8.2)} ${n1(y - 173 + Math.sin(u) * 8.2)}L${n1(x + Math.cos(u) * 9.8)} ${n1(y - 173 + Math.sin(u) * 9.8)}`, '#3A2140', 1); }).join('') + cizgi(`M${x} ${y - 180}V${y - 173}L${x + 5.4} ${y - 176}`, '#3A2140', 1.6);
      o += P(`M${x - 27} ${y - 187}H${x + 27}L${x + 20} ${y - 193}H${x - 20}Z`, '#7F8BB0') + P(`M${x - 20} ${y - 192}Q${x - 5} ${y - 204} ${x} ${y - 236}Q${x + 5} ${y - 204} ${x + 20} ${y - 192}Z`, '#8E9AC0') + P(`M${x + 2} ${y - 192}Q${x + 4} ${y - 212} ${x} ${y - 236}Q${x + 5} ${y - 204} ${x + 20} ${y - 192}Z`, '#4B4F7E', 'opacity=".6"') + R(x - 0.8, y - 248, 1.6, 13, '#FFE3A6') + C(x, y - 241, 2, '#FFE3A6');
      return o + agac(26, 494, 104, ['#6FA98F', '#3C6F72'], '', 3) + agac(364, 494, 76, ['#6FA98F', '#3C6F72'], '', 8) + lamba(110, 494, 36, T) + lamba(236, 494, 36, T) + cali(74, 500, 26, ['#7FB59A', '#417A78'], '#FFD0DC', 5) + kisi(206, 496, 19, '#C8402B') + kisi(214, 497, 16, '#E8B04A') + kisi(132, 498, 18, '#4F62B0');
    } },
    // Justinianus Köprüsü: 429 m uzunluğunda alçak ve geniş kemerli Bizans köprüsü, uçta apsis kalıntısı, altında küçük Çark Deresi
    54: { ust: 300, yakin: 506, ortasiz: 1, ciz: (T, D) => {
      const r = rastgele(54), a = '#EBD3A8', b = '#9C7656', k = '#7D5C46';
      let o = P(sirt(414, 9, 31, 54), T.uzak[1], 'opacity=".9"') + orman(434, 24, 24, ['#5FA584', '#3F8468'], 14) + P('M-10 432Q190 424 390 430V520H-10Z', lg(D, [[0, '#A9CC7C'], [0.4, '#7DB765'], [1, '#3F8553']])) + cizgi('M-10 440Q120 434 220 437M240 444Q320 440 390 443', '#D8E29A', 2.4, 0.6);
      o += [[286, 74], [300, 88], [316, 70], [372, 80]].map(([x, s]) => kavak(x, 440, s, ['#86BE6C', '#42875A'])).join('') + agac(18, 436, 44, ['#79B760', '#3C8553'], '', 3);
      // dere yatağı
      o += P('M-10 512V480Q80 470 150 470Q236 468 300 456Q340 450 390 450V456Q340 458 306 466Q250 480 214 490Q190 498 200 520H-10Z', lg(D, [[0, '#7FD0D2'], [1, '#2B7F96']])) + parilti([[10, 490, 70], [96, 482, 60], [170, 478, 46], [40, 502, 60], [236, 470, 34]], '#fff', 0.6);
      // kemerler: yakından uzağa küçülür; [orta x, genişlik, taban y, yükseklik]
      const ac = [[46, 92, 488, 60], [146, 72, 478, 47], [224, 56, 469, 37], [285, 43, 462, 28], [332, 33, 457, 21.500]];
      const ustY = (x) => 402 + (x + 10) * 0.0815, tabY = (x) => 492 - (x + 10) * 0.098;
      const acik = ([x, w, y, h]) => { const r1 = w / 2; return `M${n1(x - r1)} ${n1(tabY(x - r1) + 3)}V${n1(y - h + r1 * 0.86)}C${n1(x - r1)} ${n1(y - h + r1 * 0.3)} ${n1(x - r1 * 0.56)} ${n1(y - h)} ${n1(x)} ${n1(y - h)}C${n1(x + r1 * 0.56)} ${n1(y - h)} ${n1(x + r1)} ${n1(y - h + r1 * 0.3)} ${n1(x + r1)} ${n1(y - h + r1 * 0.86)}V${n1(tabY(x + r1) + 3)}Z`; };
      // kemer içi (kalınlık): sol iç yüz aydınlık, tavan gölgeli
      o += ac.map((q) => { const [x, w, y, h] = q, r1 = w / 2, e = w * 0.17; return P(`M${n1(x - r1)} ${n1(tabY(x - r1) + 4)}V${n1(y - h + r1 * 0.86)}C${n1(x - r1)} ${n1(y - h + r1 * 0.3)} ${n1(x - r1 * 0.56)} ${n1(y - h)} ${n1(x)} ${n1(y - h)}C${n1(x + r1 * 0.56)} ${n1(y - h)} ${n1(x + r1)} ${n1(y - h + r1 * 0.3)} ${n1(x + r1)} ${n1(y - h + r1 * 0.86)}V${n1(y - h + r1 * 1.1)}C${n1(x + r1 * 0.9)} ${n1(y - h + r1 * 0.5)} ${n1(x + r1 * 0.5)} ${n1(y - h + e * 0.9)} ${n1(x + e * 0.6)} ${n1(y - h + e * 0.9)}C${n1(x - r1 * 0.3)} ${n1(y - h + e * 0.9)} ${n1(x - r1 + e)} ${n1(y - h + r1 * 0.5)} ${n1(x - r1 + e)} ${n1(y - h + r1)}V${n1(tabY(x - r1) + 1)}Z`, lg(D, [[0, '#6E4F44'], [0.5, '#A07A5C'], [1, '#C9A47A']])); }).join('');
      // gövde
      o += `<path d="M-10 ${ustY(-10)}L352 ${n1(ustY(352))}V${n1(tabY(352) + 2)}L-10 ${n1(tabY(-10) + 4)}Z${ac.map(acik).join('')}" fill="${lg(D, [[0, '#F7E3BB'], [0.55, a], [1, '#C9A47C']])}" fill-rule="evenodd"/>`;
      // taş sıraları: her sıra uzağa doğru daralır; aralara ton farkı olan bloklar
      let dz = '', bl = ['', '']; const ic = (x, y) => ac.some(([q, w, yy, h]) => ((x - q) / (w / 2 + 3)) ** 2 + ((y - (yy - h + w * 0.43)) / (w * 0.43 + 3)) ** 2 < 1 || (Math.abs(x - q) < w / 2 + 1 && y > yy - h + w * 0.4));
      for (let s = 1; s < 10; s++) for (let x = -10; x < 350;) { const m = 1 - (x + 10) / 620, w = (13 + r() * 9) * m, y = ustY(x) + ((tabY(x) - ustY(x)) * s) / 10, y1 = ustY(x + w) + ((tabY(x + w) - ustY(x + w)) * s) / 10, h = (tabY(x) - ustY(x)) / 10; if (!ic(x + w / 2, y - h / 2)) { if (r() < 0.22) bl[r() < 0.5 ? 0 : 1] += `M${n1(x)} ${n1(y)}L${n1(x + w)} ${n1(y1)}V${n1(y1 - h)}L${n1(x)} ${n1(y - h)}Z`; dz += `M${n1(x)} ${n1(y)}L${n1(x + w)} ${n1(y1)}V${n1(y1 - h)}`; } x += w; }
      o += P(bl[0], '#FFF6DE', 'opacity=".5"') + P(bl[1], '#A97F5C', 'opacity=".4"') + `<path d="${dz}" fill="none" stroke="${k}" stroke-width=".7" opacity=".38"/>`;
      // kemer taşları
      for (const [x, w, y, h] of ac) { const r1 = w / 2, ry = r1 * 0.86, cy = y - h + ry, q = w * 0.12; let d = ''; for (let i = 0; i <= 16; i++) { const u = Math.PI + (i * Math.PI) / 16; d += `M${n1(x + Math.cos(u) * r1)} ${n1(cy + Math.sin(u) * ry)}L${n1(x + Math.cos(u) * (r1 + q))} ${n1(cy + Math.sin(u) * (ry + q))}`; } const yay = (e) => `M${n1(x - r1 - e)} ${n1(cy)}A${n1(r1 + e)} ${n1(ry + e)} 0 0 1 ${n1(x + r1 + e)} ${n1(cy)}`; o += cizgi(yay(q / 2), '#FBEBC8', n1(q), 0.75) + `<path d="${d}" stroke="${k}" stroke-width=".9" opacity=".6"/>` + cizgi(yay(q), k, 0.9, 0.5) + cizgi(yay(0), k, 0.9, 0.55); }
      // korniş ve üst döşeme, otlar
      o += P(`M-10 ${ustY(-10) - 6}L352 ${n1(ustY(352) - 3)}V${n1(ustY(352) + 1)}L-10 ${ustY(-10) + 2}Z`, '#FFF3D6') + cizgi(`M-10 ${ustY(-10) + 3}L352 ${n1(ustY(352) + 1.4)}`, k, 1.4, 0.55) + [8, 63, 120, 188, 250, 306].map((x, i) => cizgi(`M${x} ${n1(ustY(x) - 5)}q-2 -5 -5 -7M${x} ${n1(ustY(x) - 5)}q1 -6 2 -9M${x} ${n1(ustY(x) - 5)}q3 -4 6 -5`, i % 2 ? '#5E9F50' : '#8FB65C', 1.4)).join('');
      // ayaklar: sivri mahmuzlar
      ac.forEach(([x, w], i) => { const p = x + w / 2 + [4, 3, 2.600, 1.800, 0][i], e = [10, 8, 6, 4.600, 0][i]; if (!e) return; const y = tabY(p) + 5, h = [44, 35, 28, 21][i]; o += P(`M${n1(p - e)} ${n1(y)}V${n1(y - h)}L${n1(p + e * 0.2)} ${n1(y - h - e)}V${n1(y + e * 0.4)}Z`, '#FFF0CC') + P(`M${n1(p + e * 0.2)} ${n1(y + e * 0.4)}V${n1(y - h - e)}L${n1(p + e * 1.1)} ${n1(y - h)}V${n1(y - 1)}Z`, b) + [0.22, 0.44, 0.66, 0.88].map((m) => cizgi(`M${n1(p - e)} ${n1(y - h * m)}L${n1(p + e * 0.2)} ${n1(y - h * m + e * 0.3)}L${n1(p + e * 1.1)} ${n1(y - h * m)}`, k, 0.8, 0.5)).join('') + `<ellipse cx="${n1(p + 2)}" cy="${n1(y + e * 0.3)}" rx="${n1(e * 1.7)}" ry="${n1(e * 0.24)}" fill="#fff" opacity=".5"/>`; });
      // uçtaki apsis: yarım kubbeli niş, yıpranmış üst
      o += golge(362, 459, 18, 3, 0.3) + P('M348 458V414L351 405Q361 395 372 404L377 412L375 432L379 459Z', a) + P('M366 400L372 404L377 412L375 432L379 459H368Z', b, 'opacity=".6"') + P(kemer(360, 458, 16, 42), '#6E4F44') + P('M352 424A8 8 0 0 1 368 424Q360 429 352 424Z', '#D9B88C') + cizgi(kemer(360, 458, 16, 42), '#FFF0CC', 1.4) + derz(348, 410, 29, 48, 5, k, 0.3, 0.7);
      // yakın plan: çayır, saz, leylek
      const leylek = `<g transform="translate(252 498) scale(1.05)">${golge(0, 0, 10, 2, 0.25)}${cizgi('M-2 -14L-2.500 0M3 -14L2.500 -7L4 0', '#E2553F', 1.6)}${P('M-15 -17Q-6 -27 7 -24Q11 -18 4 -14Q-6 -12 -15 -17Z', '#fff')}${P('M-19 -15Q-10 -22 -1 -18Q-7 -13 -19 -15Z', '#2B2440')}${cizgi('M6 -21Q12 -27 10 -35', '#fff', 3.4)}${C(10.5, -36, 2.8, '#fff')}${P('M12.500 -37.400L24 -34L12.500 -34.600Z', '#E2553F')}${C(11.5, -36.6, 0.7, '#2B2440')}</g>`;
      return o + leylek + saz(-4, 508, 46, 9, '#4D8F4A', 4) + saz(92, 510, 26, 6, '#6BA957', 6) + saz(346, 510, 40, 9, '#4D8F4A', 9) + cali(300, 508, 30, ['#79B760', '#3C8553'], '#FFE066', 3) + cali(166, 512, 26, ['#79B760', '#3C8553'], '#fff', 7) + kisi(202, n1(ustY(202) - 4), 13, '#2F6FB0') + kisi(209, n1(ustY(209) - 4), 12.500, '#E2553F');
    } },
    // Abant Gölü: çam ormanının suya vurduğu göl, nilüferler, iskele ve kıyıda fayton
    14: { ust: 292, yakin: 512, ortasiz: 1, ciz: (T, D, g) => {
      const r = rastgele(14);
      let o = P(sirt(372, 20, 41, 70), '#7DBBB4') + orman(386, 26, 20, ['#5FA693', '#4A9382'], 4) + P(sirt(396, 14, 17, 60), '#4E9A84') + orman(410, 26, 34, ['#3F8F6E', '#2C755B'], 21) + orman(430, 22, 52, T.agac, 5) + orman(438, 9, 66, ['#1F6B4C', '#145039'], 11, [-14, 120]) + orman(438, 9, 70, ['#1F6B4C', '#145039'], 15, [268, 396]);
      const su = lg(D, [[0, '#8FD9DC'], [0.35, '#4DB6C4'], [1, '#17708F']]);
      o += P('M-10 436Q190 428 390 436V530H-10Z', su);
      // yansımalar
      for (let i = 0; i < 30; i++) { const x = -6 + i * 13.2 + r() * 8, h = 22 + r() * 34 + (Math.abs(i - 15) > 7 ? 16 : 0), w = 6 + r() * 6; o += P(`M${n1(x - w)} 437L${n1(x)} ${n1(437 + h)}L${n1(x + w)} 437Z`, '#165B53', 'opacity=".3"'); }
      o += parilti([[g - 40, 442, 80], [g - 26, 450, 52], [g - 34, 459, 68], [g - 16, 468, 34], [40, 456, 60], [150, 474, 90], [30, 486, 70], [300, 480, 60]], '#fff', 0.5) + `<ellipse cx="150" cy="432" rx="150" ry="6" fill="#fff" opacity=".45"/><ellipse cx="300" cy="426" rx="110" ry="5" fill="#fff" opacity=".35"/>`;
      // kıyıda fayton
      o += P('M-10 446Q50 438 118 444Q132 448 118 452Q60 460 -10 462Z', '#6FB565') + P('M-10 452Q50 446 112 449Q60 456 -10 458Z', '#D9C08C') + `<g transform="translate(66 450) scale(1.05)">${cizgi('M-24 -4L18 -6', '#6B4330', 1.6)}${P('M-34 -10H-8Q-7 -4 -13 -3H-30Q-35 -5 -34 -10Z', '#A8322E')}${P('M-36 -11Q-37 -25 -24 -26Q-15 -25 -14 -20L-26 -11Z', '#2B2440')}${[-30, -13].map((q) => C(q, 0, 5.4, 'none', 'stroke="#3A2A32" stroke-width="1.6"') + cizgi(`M${q - 5} 0h10M${q} -5v10`, '#3A2A32', 0.8)).join('')}${C(-13, -18, 2.6, '#F2C7A2')}${P('M-17 -9Q-17 -16 -13 -16Q-9 -16 -9 -9Z', '#2F6FB0')}${P('M4 -14Q14 -18 24 -14L30 -22L33 -21L34 -16L38 -13L36 -11L30 -12Q29 -6 25 -5V5H22.500V-4H11V5H8.500V-5Q3 -8 4 -14Z', '#7A4A36')}${P('M30 -22Q24 -20 23 -14L26 -14Z', '#3A2230')}${cizgi('M4 -13Q0 -8 1 -2', '#3A2230', 2)}</g>`;
      // iskele, kayık
      o += P('M214 474L262 474L330 508H236Z', '#9A6844') + P('M214 474L262 474L330 508H236Z', '#5B3A34', 'opacity=".12"') + [478, 483, 489, 496, 503].map((q, i) => cizgi(`M${215 + i * 5} ${q}L${270 + i * 13} ${q}`, '#5B3A34', 1.2, 0.6)).join('') + [[216, 474, 12], [262, 474, 12], [226, 490, 16], [296, 490, 16]].map(([x, y, h]) => R(x - 2, y - 6, 4, h, '#6B4330', 1)).join('') + kisi(240, 478, 22, '#E2553F') + kisi(250, 479, 19, '#F3C13A');
      o += `<g transform="translate(170 462)">${P('M-20 -4Q0 2 22 -5Q18 5 8 6H-10Q-18 4 -20 -4Z', '#C8553D')}${P('M-20 -4Q0 2 22 -5Q0 -1 -20 -4Z', '#FFF1DA')}${cizgi('M2 -3L18 7M-4 -3L-18 6', '#8A5A3B', 1.4)}</g>`;
      // nilüferler
      for (const [x, y, s, c] of [[34, 490, 13, 1], [62, 500, 16, 0], [100, 488, 11, 0], [96, 506, 17, 1], [142, 498, 13, 1], [176, 508, 16, 0], [354, 492, 13, 0], [342, 506, 15, 1], [18, 508, 14, 0]]) o += `<ellipse cx="${x}" cy="${y}" rx="${s}" ry="${n1(s * 0.34)}" fill="#2F9A62"/><ellipse cx="${x - 1}" cy="${y - 1}" rx="${n1(s * 0.84)}" ry="${n1(s * 0.25)}" fill="#6CC47B"/>` + P(`M${x} ${y}l${n1(s * 0.9)} ${n1(-s * 0.2)}v${n1(s * 0.3)}Z`, '#2793A6') + (c ? [-5, -2.500, 0, 2.500, 5].map((q) => P(`M${x - 2} ${y - 2}q${n1(q - 2)} -5 ${n1(q)} -9q${n1(2)} 5 ${n1(2 - q * 0.4)} 9Z`, q % 5 ? '#FFD9E6' : '#fff')).join('') + C(x - 1, y - 4, 1.6, '#FFC93C') : '');
      return o + saz(-4, 512, 34, 7, '#3E8E4E', 5) + saz(362, 514, 36, 7, '#3E8E4E', 7);
    } },
    // Tuz Gölü: pembe su, tuz kabuğu, ufukta Hasan Dağı ve kıyıda flamingolar
    tuz: { ust: 300, simge: 'M-26-8Q-12-22 4-18Q14-14 12-8Q8-2-6-3Q-16-4-26-8ZM5-17Q17-18 12-27Q6-37 15-41Q24-43 27-33L23-31Q21-37 16-36Q11-33 16-26Q22-13 8-8ZM-5-4H-2.5V6H-5ZM3-4H5.5V6H3ZM-12 6H12V8H-12Z', yakin: 520, uzaksiz: 1, ortasiz: 1, ciz: (T, D, g) => {
      const r = rastgele(33);
      let o = P(sirt(424, 4, 7, 60), '#C9A6CC', 'opacity=".8"') + P('M20 430Q80 420 108 392Q120 376 132 382Q142 372 152 384Q170 410 236 430Z', '#9C89BC') + P('M108 392Q120 376 132 382Q142 372 152 384L160 396L150 392L143 402L134 392L124 403L117 393Z', '#fff', 'opacity=".95"') + P('M142 376Q150 380 156 391Q176 416 236 430H160Z', '#4A4582', 'opacity=".22"');
      o += P('M-10 429H390V600H-10Z', lg(D, [[0, '#FFE0CF'], [0.14, '#FBB9BE'], [0.42, '#EF8FAE'], [0.62, '#F7C9D3'], [1, '#FFF3F0']], [0, 0, 0, 0.8])) + R(-10, 428.6, 400, 1.8, '#fff', 0, 'opacity=".85"');
      // dağın ve güneşin yansıması
      o += P('M40 431Q90 438 112 458Q122 468 132 463Q142 470 152 460Q172 440 222 431Z', '#9C6FA6', 'opacity=".28"') + [[434, 66], [440, 52], [447, 60], [455, 42], [464, 50], [474, 30]].map(([y, w]) => R(g - w / 2, y, w, 2.6, '#FFF6DE', 1.3, 'opacity=".85"')).join('') + parilti([[250, 440, 60], [20, 446, 50], [330, 452, 44], [180, 462, 50], [60, 470, 70], [250, 476, 60]], '#fff', 0.5);
      // uzakta sürü
      for (let i = 0; i < 13; i++) { const x = 176 + i * 15 + r() * 8, y = 438 + r() * 6; o += cizgi(`M${n1(x)} ${n1(y)}v-6M${n1(x + 1)} ${n1(y - 8)}q4 -1 3 -5`, '#E2557A', 1.2) + `<ellipse cx="${n1(x - 1)}" cy="${n1(y - 7)}" rx="3.4" ry="2" fill="#F58AA6"/>`; }
      // tuz kabuğu: ışıklı altıgenler
      o += P('M-10 496Q50 478 120 486T250 484T390 478V600H-10Z', '#FFF9F6') + P('M-10 496Q50 478 120 486T250 484T390 478V484Q300 492 220 490T80 494T-10 502Z', '#F0AFC2', 'opacity=".55"');
      for (let j = 0; j < 4; j++) for (let i = 0; i < 9 - j; i++) { const s = 24 + j * 5, x = -20 + i * s * 2 + (j % 2 ? s : 0), y = 500 + j * 11; o += cizgi(`M${n1(x - s)} ${y}L${n1(x - s * 0.45)} ${y - 6}H${n1(x + s * 0.45)}L${n1(x + s)} ${y}L${n1(x + s * 0.45)} ${y + 6}H${n1(x - s * 0.45)}Z`, '#E3A3B9', 1.6, 0.7) + cizgi(`M${n1(x - s * 0.9)} ${y - 1.6}L${n1(x - s * 0.42)} ${y - 7.4}H${n1(x + s * 0.42)}`, '#fff', 1.4, 0.95); }
      const y = [[96, 490, 1.02, 1], [42, 494, 0.86, -1], [302, 488, 1.08, -1], [340, 494, 0.84, 1]];
      o += y.map(([x, q, s, e]) => `<g opacity=".3"><ellipse cx="${x}" cy="${q + 3}" rx="${n1(20 * s)}" ry="2.6" fill="#D8648A"/></g>` + flamingo(x, q, s, e)).join('') + flamingo(142, 496, 0.8, 1, true) + flamingo(256, 498, 0.74, -1, true);
      return o + kisi(200, 474, 16, '#fff') + kisi(208, 474, 14, '#4F62B0');
    } },
    // Ihlara Vadisi: dik tüf duvarlar, kayaya oyulu kilise cepheleri, Melendiz Çayı ve kavaklar; arada Hasan Dağı
    68: { ust: 240, yakin: 508, ortasiz: 1, ciz: (T, D) => {
      const sol = lg(D, [[0, '#FFD3A2'], [0.55, '#D98A72'], [1, '#8C4564']], [0, 0, 0.5, 1]), sag = lg(D, [[0, '#C4697A'], [1, '#5D2A56']], [0, 0, 0.3, 1]), k = '#7A3654';
      let o = karZirve(196, 430, 230, 104, T, 0) + P('M-10 510V282L46 276L70 292L92 290L112 322L108 352L132 372L128 404L150 424L146 446L170 474V510Z', '#B9657A', 'opacity=".55"') + P('M390 510V270L332 268L312 288L288 292L272 326L278 350L254 376L258 404L236 424L240 448L214 474V510Z', '#8A426A', 'opacity=".55"');
      o += P('M-10 520V262L34 256L58 270L74 268L88 300L84 330L104 352L100 392L122 418L118 448L140 484V520Z', sol) + P('M390 520V252L352 248L330 262L312 260L300 296L306 324L284 350L290 390L266 416L270 446L246 484V520Z', sag);
      // düşey çatlaklar ve tabakalar
      for (const [x, y0, y1] of [[14, 268, 340], [30, 262, 316], [48, 272, 350], [66, 276, 330], [22, 356, 430], [78, 344, 400]]) o += cizgi(`M${x} ${y0}Q${x - 4} ${(y0 + y1) / 2} ${x + 2} ${y1}`, k, 1.8, 0.35) + cizgi(`M${x + 3} ${y0}Q${x} ${(y0 + y1) / 2} ${x + 5} ${y1}`, '#FFE9C4', 1.2, 0.5);
      for (const [x, y0, y1] of [[326, 270, 340], [344, 262, 330], [362, 258, 350], [378, 262, 330], [312, 350, 420], [360, 372, 440]]) o += cizgi(`M${x} ${y0}Q${x + 4} ${(y0 + y1) / 2} ${x - 2} ${y1}`, '#3A1D44', 1.8, 0.4);
      o += cizgi('M-10 336L86 328M-10 346L88 340M390 330L302 322M390 340L298 334', k, 2.2, 0.4);
      // oyma kilise: sağır kemerli cephe
      o += P('M6 470V384Q46 374 92 384V470Z', '#F6BE8E') + P('M6 384Q46 374 92 384V391Q46 381 6 391Z', '#FFE3B8') + [16, 33, 50, 67, 84].map((x) => P(kemer(x, 420, 12, 24), '#C67E6C') + cizgi(kemer(x, 420, 12, 24), '#FFE3B8', 1.6)).join('') + R(6, 424, 86, 3, '#FFE3B8') + [[20, 20, 36], [49, 24, 40], [78, 20, 36]].map(([x, w, h]) => P(kemer(x, 470, w, h), '#B0655F') + P(kemer(x, 470, w - 9, h - 8), '#40183C') + cizgi(kemer(x, 470, w, h), '#FFE3B8', 1.8)).join('') + [34, 63.500].map((x) => R(x - 2, 430, 4, 40, '#FFD3A2')).join('') + C(49, 446, 9, rg(D, [[0, '#FFCF7A', 0.8], [1, '#FFCF7A', 0]]));
      o += [[300, 410], [322, 384], [348, 412], [336, 446], [364, 440], [366, 392]].map(([x, y]) => P(kemer(x, y, 11, 17), '#2E1238') + cizgi(kemer(x, y, 11, 17), '#E0908A', 1.2, 0.8)).join('');
      // merdiven
      o += cizgi('M390 356L352 366L372 398L330 418L346 452L292 478', '#F2B8A0', 3.2, 0.9, 'stroke-dasharray=".1 4"') + cizgi('M390 350L352 360L372 392L330 412L346 446L292 472', '#4A2050', 1, 0.7);
      // dere, köprü, kavaklar
      o += P('M118 512Q160 486 186 470Q196 460 190 446Q200 452 206 466Q214 486 262 512Z', lg(D, [[0, '#FFD9A6'], [0.4, '#E88A7A'], [1, '#6B4C93']])) + parilti([[184, 470, 16], [176, 480, 26], [170, 490, 34], [186, 498, 40]], '#FFF3D0', 0.8);
      o += P('M96 512Q140 478 184 458Q160 486 124 512ZM390 512V486Q290 482 212 462Q224 488 262 512Z', '#7A7A4E', 'opacity=".95"');
      o += [[112, 494, 92], [128, 484, 80], [144, 474, 64], [158, 466, 48], [172, 458, 36]].map(([x, y, s]) => kavak(x, y, s, ['#E9B54E', '#9A6A3E'])).join('') + [[278, 494, 98], [260, 484, 82], [244, 474, 64], [230, 466, 48], [218, 458, 36]].map(([x, y, s]) => kavak(x, y, s, ['#C98A4A', '#6E4450'])).join('');
      o += P('M150 492Q192 476 236 492V497Q192 482 150 497Z', '#8A5238') + cizgi('M150 484Q192 468 236 484M156 484V493M170 479V488M192 476V485M214 479V488M230 483V493', '#5B2F3A', 1.5) + kisi(188, 484, 16, '#2F6FB0') + kisi(197, 484, 15, '#F3C13A');
      return o + agac(350, 508, 58, ['#D8A050', '#8A5A48'], '', 4) + cali(80, 510, 32, ['#B08A4E', '#6E4A4C'], '#FFD98A', 6) + cali(308, 512, 30, ['#B08A4E', '#6E4A4C'], '#FF9D7A', 8);
    } },
  };
}
