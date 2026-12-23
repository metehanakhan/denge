// İstanbul'un gezi yerleri 1: Tarihî Yarımada (Ayasofya, Sultanahmet, Topkapı, Yerebatan). Kendi çizimimiz, SVG.
// Alanlar js/turkiyeDurak.js'teki duraklarla aynıdır: ust, yakin, uzaksiz, ortasiz, renk, simge, ciz(T, D, gx).
export function istanbul1({ lg, n1, R, C, P, rastgele, sirt, orman, cizgi, E, kem, sivri, golge, isilti, yan, alem, kub, min, penc, ara, dis, derz, agac, servi, kisi, marti, lamba }) {
  const lale = (x, y, s, c) => cizgi(`M${n1(x)} ${n1(y)}V${n1(y - s)}`, '#2F7E55', s * 0.12) + P(`M${n1(x - s * 0.24)} ${n1(y - s * 1.45)}Q${n1(x - s * 0.32)} ${n1(y - s * 0.92)} ${n1(x)} ${n1(y - s * 0.9)}Q${n1(x + s * 0.32)} ${n1(y - s * 0.92)} ${n1(x + s * 0.24)} ${n1(y - s * 1.45)}L${n1(x + s * 0.1)} ${n1(y - s * 1.22)}L${n1(x)} ${n1(y - s * 1.52)}L${n1(x - s * 0.1)} ${n1(y - s * 1.22)}Z`, c);
  return {
    // Ayasofya: gül rengi sıvalı ağır gövde, iri payandalar, büyük kemer ve basık kurşun kubbe; biri tuğla dört minare
    'ayasofya': { ust: 250, yakin: 516, uzaksiz: 1, renk: { on: ['#4E7F6E', '#2B4F5C', '#141A38'], alt: '#141A38' }, simge: 'M0-41V-38Q17-36 20-25H-20Q-17-36 0-38ZM-24-23H24V-12H32V6H6V-1A6 6 0 0 0-6-1V6H-32V-12H-24ZM-40-26L-38-34L-36-26V6H-40ZM36-26L38-34L40-26V6H36Z', ciz: (T, D) => {
      const G = yan(D, ['#F6C0A2', '#E39A80', '#B56A66']), G2 = yan(D, ['#EFAF92', '#D98C76', '#A55E60']), K = lg(D, [[0, '#A9B4CC'], [0.5, '#8290B0'], [1, '#5A6489']], [0, 0, 1, 0]), tas = '#F3E6D2', y = 490;
      let o = P(sirt(430, 7, 34, 50), T.uzak[1], 'opacity=".8"') + orman(440, 16, 34, T.agac, 12);
      // arka minareler: solda iki kalın taş, sağda ince taş ve kırmızı tuğla
      o += min(72, 470, 214, 11, { tas, serefe: [0.34] }) + min(296, 470, 206, 10, { tas, serefe: [0.33] });
      // yan yarım kubbeler ve gövde katları
      o += kub(116, 392, 44, 36, K, { ucu: 0, dilim: 6 }) + kub(264, 392, 44, 36, K, { ucu: 0, dilim: 6 }) + R(70, 391, 240, 5, '#6E7898') + R(74, 395, 232, 50, G2) + penc([88, 102, 278, 292], 426, 7, 16, { cam: '#5B3A52' });
      o += R(58, 436, 264, 5, '#6E7898') + R(62, 440, 256, 52, G) + penc(ara(76, 304, 13), 468, 7, 15, { cam: '#5B3A52' });
      // kasnak, büyük kubbe
      o += R(124, 336, 132, 60, G2) + P('M118 337L128 326H252L262 337Z', '#7C88A8') + R(134, 315, 112, 13, '#E8B69C') + penc(ara(140, 240, 14), 327, 4.6, 9.500, { cam: '#5B3A52' }) + ara(136, 244, 15).map((x) => R(x - 1, 316, 2, 11, '#C98670')).join('') + kub(190, 316, 58, 45, K, { dilim: 13, ucu: 1.5 });
      // güney kemeri ve pencereli ayna duvarı
      o += P(kem(190, 440, 88, 106), '#A85F5C') + P(kem(190, 440, 76, 98), G) + penc(ara(166, 214, 5), 380, 6.500, 15, { cam: '#5B3A52', cer: '#F7D0B4' }) + penc(ara(160, 220, 7), 406, 6, 15, { cam: '#5B3A52', cer: '#F7D0B4' }) + R(154, 414, 72, 2.4, '#B56A66');
      // iki çift dev payanda, kademeli kurşun örtülü
      for (const [x, e] of [[136, 1], [244, -1]]) o += R(x - 14, 356, 28, 134, e > 0 ? '#EDA98D' : '#C87C70') + R(x + 2, 356, 12, 134, '#9A565A', 0, 'opacity=".45"') + P(`M${x - 17} 357L${x - 10} 346H${x + 10}L${x + 17} 357Z`, '#8D99B8') + R(x - 17, 396, 34, 4, '#C27C6C') + penc([x - 5], 384, 5, 13, { cam: '#5B3A52' }) + penc([x - 5], 432, 5, 14, { cam: '#5B3A52' });
      // önde alçak yapılar ve türbe kubbeleri
      o += R(48, 458, 60, 34, '#F2D3B6') + R(84, 458, 24, 34, '#B98A7C', 0, 'opacity=".5"') + kub(78, 458, 23, 21, K, { dilim: 6, ucu: 0.8 }) + penc([60, 74, 90], 482, 7, 14, { cam: '#5B3A52' });
      o += R(262, 462, 66, 30, '#F2D3B6') + R(300, 462, 28, 30, '#B98A7C', 0, 'opacity=".5"') + kub(282, 462, 17, 16, K, { dilim: 5, ucu: 0.7 }) + kub(312, 462, 14, 13, K, { dilim: 5, ucu: 0.7 }) + penc([272, 288, 304, 318], 484, 6, 12, { cam: '#5B3A52' });
      o += P(kem(190, 492, 20, 34), '#F7D0B4') + P(kem(190, 492, 14, 29), '#4A2A44');
      // ön minareler: solda taş, sağda tuğla
      o += min(40, y, 258, 13, { tas, serefe: [0.33] }) + min(340, y, 246, 13, { tas: '#D9775C', golge: '#8E3F44', serefe: [0.34] });
      // meydan, havuz ve fıskiye
      o += P('M-10 490H390V530H-10Z', '#D9C3AE') + E(190, 503, 62, 8, '#F4E6D2') + E(190, 502, 56, 6.500, '#5FB9CF') + E(176, 500, 26, 2.4, '#C9F0F5', 'opacity=".7"') + cizgi('M190 501V480M190 482Q180 480 176 500M190 482Q200 480 204 500M190 486Q184 485 183 501M190 486Q196 485 197 501', '#fff', 1.6, 0.85);
      o += agac(14, 496, 66, ['#6FAE78', '#33735A', '#9CCB8E'], 3) + agac(368, 498, 72, ['#6FAE78', '#33735A', '#9CCB8E'], 5) + servi(100, 496, 44, ['#3F7F62', '#285A4B']) + servi(284, 496, 40, ['#3F7F62', '#285A4B']);
      return o + kisi(122, 506, 16, '#2F6FB0') + kisi(131, 507, 15, '#E8B04A') + kisi(256, 508, 16, '#C8402B') + kisi(318, 505, 14, '#3FA39A') + marti(116, 262, 9) + marti(138, 246, 6) + marti(262, 236, 7);
    } },
    // Sultanahmet Camii: basamak basamak inen mavi gri kubbeler ve altı minare; önde lale bahçesi
    'sultanahmet': { ust: 238, yakin: 512, uzaksiz: 1, simge: 'M0-40V-37Q11-34 12-27H-12Q-11-34 0-37ZM-18-25H18Q22-21 22-15H-22Q-22-21-18-25ZM-26-13H26V6H5V0A5 5 0 0 0-5 0V6H-26ZM-31-34L-29.500-40L-28-34V6H-31ZM28-34L29.500-40L31-34V6H28ZM-39-22L-37.500-28L-36-22V6H-39ZM36-22L37.500-28L39-22V6H36ZM-23.500-30L-22-36L-20.500-30V-18H-23.500ZM20.500-30L22-36L23.500-30V-18H20.500Z', ciz: (T, D) => {
      const S = yan(D, ['#FBF4E8', '#E2DCDD', '#A9A6BC']), K = lg(D, [[0, '#B7C8E2'], [0.45, '#8CA2C8'], [1, '#566A98']], [0, 0, 1, 0]), Q = { cam: '#4A5B86', cer: '#F7F2EA' }, mo = { tas: '#F8F1E6', golge: '#9C99B4', kulah: '#6C7FA9', kkoyu: '#435080' };
      let o = orman(446, 18, 32, T.agac, 12) + min(128, 440, 214, 9, { ...mo, serefe: [0.3, 0.42, 0.54] }) + min(252, 440, 214, 9, { ...mo, serefe: [0.3, 0.42, 0.54] });
      // büyük kubbe, kasnak, dört yandaki yarım kubbeler
      o += kub(190, 330, 47, 46, K, { dilim: 11, ucu: 1.7 }) + R(144, 328, 92, 12, S) + penc(ara(150, 230, 12), 338.500, 4.4, 8.500, Q);
      o += [[142, 346], [238, 346]].map(([x, u]) => R(x - 7, u - 14, 14, 26, S) + kub(x, u - 14, 8, 10, K, { dilim: 4, ucu: 0.8 })).join('');
      o += kub(116, 384, 40, 38, K, { dilim: 7, ucu: 0.9 }) + kub(264, 384, 40, 38, K, { dilim: 7, ucu: 0.9 }) + R(150, 340, 80, 30, S) + kub(190, 384, 46, 40, K, { dilim: 9, ucu: 0 }) + R(76, 383, 228, 11, S) + penc(ara(84, 296, 23), 392.500, 4.4, 8, Q);
      // ikinci sıra küçük kubbeler ve köşe kuleleri
      o += [92, 124, 156, 190, 224, 256, 288].map((x, i) => kub(x, 412, i === 3 ? 21 : 15, i === 3 ? 19 : 14, K, { dilim: 5, ucu: 0.6 })).join('') + R(72, 411, 236, 7, S) + R(72, 416, 236, 2, '#8E8CA8', 0, 'opacity=".6"');
      // gövde
      o += R(72, 418, 236, 54, S) + penc(ara(86, 294, 14), 436, 7, 13, Q) + penc(ara(86, 294, 14), 460, 8, 17, Q);
      o += min(104, 474, 262, 11, { ...mo, serefe: [0.29, 0.41, 0.53] }) + min(276, 474, 262, 11, { ...mo, serefe: [0.29, 0.41, 0.53] });
      // avlu revakı: küçük kubbeler, sivri kemerler, taç kapı
      o += ara(48, 332, 15).filter((x) => Math.abs(x - 190) > 16).map((x) => kub(x, 466, 9.500, 9, K, { dilim: 3, ucu: 0.45 })).join('') + R(36, 465, 308, 5, '#F8F1E6') + R(36, 469, 308, 25, S) + ara(48, 332, 15).filter((x) => Math.abs(x - 190) > 16).map((x) => P(kem(x, 494, 12, 19), '#6D7299') + P(kem(x, 494, 8, 15), '#454C78')).join('');
      o += R(172, 448, 36, 46, '#FBF4E8') + R(194, 448, 14, 46, '#A9A6BC', 0, 'opacity=".5"') + kub(190, 448, 13, 13, K, { dilim: 5, ucu: 0.8 }) + P(sivri(190, 494, 22, 36), '#C9C3CC') + P(sivri(190, 494, 13, 27), '#454C78') + R(180, 454, 20, 3, '#C9A44E');
      o += min(30, 494, 206, 11, { ...mo, serefe: [0.32, 0.46] }) + min(350, 494, 206, 11, { ...mo, serefe: [0.32, 0.46] });
      // park: yol, çim, laleler
      o += P('M-10 493H390V540H-10Z', '#7DBE6B') + P('M176 493H204L236 540H144Z', '#EAD9C2') + servi(62, 498, 46, ['#3F8A5C', '#276349']) + servi(318, 498, 46, ['#3F8A5C', '#276349']) + agac(6, 502, 60, ['#79BB62', '#357D4B', '#A6D584'], 4) + agac(376, 502, 58, ['#79BB62', '#357D4B', '#A6D584'], 8);
      const c = ['#E2443E', '#FFC83D', '#F4F0FF', '#E85C9A'];
      for (let s = 0; s < 3; s++) for (let i = 0; i < 13; i++) for (const e of [0, 1]) { const x = e ? 232 + s * 9 + i * 12.6 : 148 - s * 9 - i * 12.6; o += lale(x, 506 + s * 7, 7 + s * 1.6, c[(s + (i >> 2)) % 4]); }
      return o + kisi(184, 505, 15, '#2F6FB0') + kisi(195, 508, 16, '#E8704A') + marti(74, 286, 8) + marti(306, 262, 7) + marti(92, 270, 5);
    } },
    // Topkapı Sarayı: Bâbüsselâm, iki sivri külahlı kule arasındaki mazgallı kapı; arkada Adalet Kulesi
    'topkapi': { ust: 268, yakin: 518, uzaksiz: 1, simge: 'M-22-40L-13-24H-31ZM22-40L31-24H13ZM-30-22H-14V6H-30ZM14-22H30V6H14ZM-12-18H-9V-15H-6V-18H-2V-15H2V-18H6V-15H9V-18H12V6H6V-1A6 6 0 0 0-6-1V6H-12ZM-42-10H-32V6H-42ZM32-10H42V6H32Z', ciz: (T, D) => {
      const S = yan(D, ['#FFF0D4', '#EBD0AC', '#B98F7E']), K = lg(D, [[0, '#A7B3CE'], [0.5, '#7D8BB0'], [1, '#4C577F']], [0, 0, 1, 0]), der = '#A87F66', yes = ['#5FA377', '#2F6B57', '#8FC48D'];
      let o = P(sirt(436, 6, 3, 44), T.uzak[1], 'opacity=".7"');
      // Adalet Kulesi: taş gövde, sütunlu köşk, uzun külah
      o += R(76, 334, 32, 120, S) + derz(76, 334, 32, 120, 7, der) + R(72, 330, 40, 6, '#FFF0D4') + R(76, 298, 32, 33, '#EBD0AC') + penc([83, 92, 101], 328, 6.500, 24, { cam: '#3B4468', cer: '#FFF6E4' }) + R(72, 293, 40, 6, '#FFF0D4') + P('M70 294Q88 276 92 216Q96 276 114 294Z', K) + P('M92 216Q96 276 114 294H94Z', '#2B2F55', 'opacity=".28"') + alem(92, 218, 1.4);
      // mutfak bacaları, sağda
      o += R(286, 420, 110, 40, S) + [298, 322, 346, 370].map((x) => P(`M${x - 11} 421L${x - 5} 392H${x + 5}L${x + 11} 421Z`, '#E2C3A2') + P(`M${x + 1} 421V392H${x + 5}L${x + 11} 421Z`, '#94695F', 'opacity=".5"') + kub(x, 392, 6.500, 6, K, { dilim: 3, ucu: 0.5 })).join('');
      o += agac(140, 452, 96, yes, 3) + agac(250, 452, 104, yes, 6) + servi(34, 460, 116, ['#3F7F62', '#285A4B']) + servi(56, 460, 88, ['#478A69', '#2C6150']) + servi(352, 462, 104, ['#3F7F62', '#285A4B']);
      // surlar
      o += R(-10, 440, 400, 60, S) + derz(-10, 440, 400, 56, 8, der, 0.26) + dis(-10, 440, 400, 32, '#F5DFBE', 9, 1) + R(-10, 444, 400, 2, '#C9A486');
      // kapı duvarı
      o += R(136, 410, 108, 90, S) + derz(136, 410, 108, 84, 7, der, 0.28) + dis(136, 410, 108, 9, '#FFF0D4', 10, 1) + R(136, 413, 108, 2.6, '#C9A486');
      o += P(sivri(190, 500, 58, 78), '#C79A7E') + P(sivri(190, 500, 50, 70), '#FFF0D4') + P(sivri(190, 500, 42, 62), '#7A4A50') + P(sivri(190, 500, 30, 50), '#4A2A44') + P(sivri(190, 500, 20, 40), '#FBE3B2') + P('M181 478Q190 470 199 478V500H181Z', '#8FC48D', 'opacity=".8"');
      o += R(168, 419, 44, 11, '#1F5D50', 2) + R(168, 419, 44, 11, 'none', 2, 'stroke="#E8BE5A" stroke-width="1.4"') + cizgi('M173 426q3 -5 5 0q3 3 5 -1q2 -4 5 0t5 0q3 -4 5 -1t5 1q2 -3 4 -1', '#F2CF77', 1.4);
      // iki sekizgen kule
      for (const x of [118, 262]) { o += golge(x, 501, 30, 4) + P(`M${x - 25} 501V378H${x - 13}V501Z`, '#F7DFBD') + R(x - 13, 378, 26, 123, '#EBCDA8') + P(`M${x + 13} 501V378H${x + 25}V501Z`, '#B78B7B') + derz(x - 25, 384, 50, 114, 7, der, 0.3) + dis(x - 28, 379, 56, 7, '#FFF0D4', 9, 1) + R(x - 28, 378, 56, 6, '#FFF0D4') + R(x - 28, 383, 56, 2, '#B98F7E') + penc([x], 420, 8, 20, { cam: '#4A2A44', cer: '#FFF6E4' }) + penc([x], 462, 7, 16, { cam: '#4A2A44', cer: '#FFF6E4' }) + P(`M${x - 23} 372L${x} 296L${x + 23} 372Z`, K) + P(`M${x} 296L${x + 23} 372H${x + 5}Z`, '#2B2F55', 'opacity=".32"') + cizgi(`M${x} 297L${x - 9} 371M${x} 297L${x + 6} 371`, '#2B2F55', 0.9, 0.35) + R(x - 25, 370, 50, 4, '#5D688F') + alem(x, 298, 1.5); }
      // avlu
      o += P('M-10 499H390V540H-10Z', '#9CC48A') + P('M166 499H214L262 540H118Z', '#EED7B8') + cizgi('M158 506H222M148 514H232M138 523H242', '#B98F7E', 1, 0.5);
      return o + agac(20, 506, 62, yes, 9) + agac(362, 506, 66, yes, 11) + kisi(178, 506, 16, '#C8402B') + kisi(188, 505, 15, '#2F6FB0') + kisi(212, 512, 18, '#E8B04A') + marti(196, 276, 8) + marti(214, 264, 5) + marti(312, 306, 7);
    } },
    // Yerebatan Sarnıcı: suyun içinde sıra sıra sütun, tuğla tonozlar, ters duran Medusa başı
    'yerebatan': { ust: 300, yakin: 760, uzaksiz: 1, ortasiz: 1, renk: { alt: '#0E0A20', on: ['#0E0A20', '#0E0A20', '#0E0A20'], yildiz: 0 }, simge: 'M-36-36H36V-32H30Q26-22 20-20V0H12V-20Q6-22 4-32H-4Q-6-22-12-20V0H-20V-20Q-26-22-30-32H-36ZM-38 3Q-30-1-22 3T-6 3T10 3T26 3T38 3V6Q30 2 22 6T6 6T-10 6T-26 6T-38 6Z', ciz: (T, D) => {
      const uf = 402, yer = 86, tavan = 170, ses = 64, isi = lg(D, [[0, '#FFE2A0'], [0.35, '#F0A552'], [1, '#7A3B3A']], [0, 1, 0, 0]);
      let o = R(-10, -10, 400, 850, lg(D, [[0, '#1B0F26'], [0.25, '#3A1C2E'], [0.46, '#A3542F'], [0.5, '#D98A3E'], [0.56, '#6B3A3A'], [0.75, '#14102A'], [1, '#0E0A20']])) + isilti(D, 190, uf, 150, '#FFC467', 0.9);
      const kat = [7, 5.4, 4.2, 3.3, 2.6, 2.05, 1.6];
      kat.forEach((z, i) => {
        const k = 1 / z, y0 = uf + yer * k * 2, h = (yer * 2 + tavan * 1.9) * k, a = ses * 2 * k * 1.24, w = 21 * k * 1.5, u = y0 - h, p = i / (kat.length - 1), kr = [`rgb(${Math.round(250 - p * 128)},${Math.round(190 - p * 126)},${Math.round(104 - p * 44)})`, `rgb(${Math.round(196 - p * 130)},${Math.round(118 - p * 84)},${Math.round(70 - p * 26)})`];
        const xs = []; for (let n = -10; n <= 10; n++) { const x = 190 + (n + 0.5) * a; if (x > -60 && x < 440) xs.push(x); }
        // tuğla tonoz: kemer aralarını dolduran örgü
        let d = `M-60 -10H440V${n1(u)}`; for (const x of [...xs].reverse()) d += `L${n1(x + w * 0.62)} ${n1(u)}H${n1(x - w * 0.62)}A${n1((a - w * 1.24) / 2)} ${n1((a - w * 1.24) / 2)} 0 0 0 ${n1(x - a + w * 0.62)} ${n1(u)}`; o += P(`${d}H-60Z`, kr[1]);
        o += cizgi(xs.map((x) => `M${n1(x - w * 0.62)} ${n1(u)}A${n1((a - w * 1.24) / 2)} ${n1((a - w * 1.24) / 2)} 0 0 0 ${n1(x - a + w * 0.62)} ${n1(u)}`).join(''), kr[0], Math.max(1, 5 * k * 1.5), 0.85, `stroke-dasharray="${n1(4 * k + 0.6)} ${n1(1.4 * k + 0.4)}" style="stroke-linecap:butt"`);
        for (const x of xs) {
          o += P(`M${n1(x - w / 2)} ${n1(y0)}L${n1(x - w * 0.42)} ${n1(u + w * 0.9)}H${n1(x + w * 0.42)}L${n1(x + w / 2)} ${n1(y0)}Z`, p > 0.95 ? isi : kr[0]) + P(`M${n1(x + w * 0.08)} ${n1(y0)}V${n1(u + w * 0.9)}H${n1(x + w * 0.42)}L${n1(x + w / 2)} ${n1(y0)}Z`, '#2A1226', 'opacity=".42"');
          o += P(`M${n1(x - w * 0.86)} ${n1(u)}H${n1(x + w * 0.86)}L${n1(x + w * 0.5)} ${n1(u + w * 0.95)}H${n1(x - w * 0.5)}Z`, kr[0]) + P(`M${n1(x + w * 0.1)} ${n1(u)}H${n1(x + w * 0.86)}L${n1(x + w * 0.5)} ${n1(u + w * 0.95)}H${n1(x + w * 0.1)}Z`, '#2A1226', 'opacity=".4"') + R(x - w * 0.9, u - w * 0.16, w * 1.8, w * 0.24, kr[0]) + (i > 2 ? cizgi([-0.5, -0.16, 0.18, 0.5].map((q) => `M${n1(x + q * w)} ${n1(u + w * 0.8)}Q${n1(x + q * w * 1.1)} ${n1(u + w * 0.4)} ${n1(x + q * w * 1.5)} ${n1(u + w * 0.2)}`).join(''), '#3A1C2E', w * 0.07, 0.6) : '');
          o += R(x - w * 0.66, y0 - w * 0.3, w * 1.32, w * 0.3, kr[0]) + P(`M${n1(x - w * 0.5)} ${n1(y0)}H${n1(x + w * 0.5)}L${n1(x + w * 0.42)} ${n1(y0 + h * 0.6)}H${n1(x - w * 0.42)}Z`, kr[0], `opacity="${n1(0.42 - p * 0.14)}"`);
        }
      });
      o += R(-10, -10, 400, 250, lg(D, [[0, '#14091E'], [0.55, '#1F0E24', 0.85], [1, '#1F0E24', 0]]));
      // su yüzeyi: parıltı ve halkalar
      const r = rastgele(7); let s1 = '', s2 = ''; for (let i = 0; i < 40; i++) { const q = (i + r()) / 40, yy = uf + 28 + q * q * 130, w = 8 + q * 40; s1 += `M${n1(190 + (r() - 0.5) * (90 + q * 250) - w / 2)} ${n1(yy)}h${n1(w)}`; s2 += `M${n1(r() * 390 - 10)} ${n1(yy + 1.500)}h${n1(w * 0.8)}`; }
      o += cizgi(s1, '#FFD27A', 1.5, 0.6) + cizgi(s2, '#1A0E2A', 2.2, 0.4);
      // Medusa başı: ters duran mermer kaide, sağ önde
      const y = 512; o += E(300, y + 2, 58, 7, '#0E0A20', 'opacity=".5"') + cizgi(`M236 ${y + 3}Q300 ${y + 14} 364 ${y + 3}M250 ${y + 9}Q300 ${y + 18} 350 ${y + 9}`, '#FFD27A', 1.2, 0.5);
      const M = yan(D, ['#FFE9C4', '#DDB58E', '#8A5A5A']);
      o += `<g transform="translate(300 ${y})">` + P('M-38 0V-50Q-38 -62 -24 -64H24Q38 -62 38 -50V0Z', '#9A6A60') + P('M-32 -4Q-46 -14 -36 -26Q-48 -36 -34 -46Q-36 -58 -20 -58Q-8 -68 0 -60Q10 -68 20 -58Q36 -58 34 -46Q48 -36 36 -26Q46 -14 32 -4Q20 4 0 2Q-20 4 -32 -4Z', '#C7977A') + cizgi('M-30 -10Q-40 -16 -30 -24Q-40 -34 -28 -40M30 -10Q40 -16 30 -24Q40 -34 28 -40M-22 -4Q-26 2 -14 0M22 -4Q26 2 14 0M-22 -52Q-14 -60 -6 -54M22 -52Q14 -60 6 -54', '#6E4048', 2.6, 0.8) + P('M-22 -12Q-24 -40 -12 -50Q0 -58 12 -50Q24 -40 22 -12Q12 -4 0 -5Q-12 -4 -22 -12Z', M)
        // yüz baş aşağı: ağız yukarıda, gözler aşağıda
        + cizgi('M-16 -16Q-11 -12 -5 -16M16 -16Q11 -12 5 -16', '#6E4048', 1.8) + E(-10, -21, 4.6, 3, '#FFF3DC') + E(10, -21, 4.6, 3, '#FFF3DC') + C(-10, -21, 1.8, '#6E4048') + C(10, -21, 1.8, '#6E4048') + cizgi('M-15 -23.500Q-10 -26 -5 -23.500M15 -23.500Q10 -26 5 -23.500', '#6E4048', 1.2) + P('M-2.6 -16L-4.6 -35Q0 -39 4.6 -35L2.6 -16Z', '#C99A7C') + P('M-8 -43Q0 -39 8 -43Q0 -48 -8 -43Z', '#A05A54') + cizgi('M-8 -43Q0 -42 8 -43', '#6E4048', 1.1) + '</g>';
      // öndeki sütun Medusa'nın üstünde yükselir
      o += R(284, 300, 32, 150, isi) + R(303, 300, 13, 150, '#2A1226', 0, 'opacity=".45"') + R(278, 440, 44, 9, '#E9BE8E', 1) + R(306, 440, 16, 9, '#2A1226', 1, 'opacity=".35"') + P('M268 262H332L318 304H282Z', '#D89A5E') + P('M306 262H332L318 304H306Z', '#2A1226', 'opacity=".4"') + cizgi('M278 268Q284 284 286 300M292 266Q294 284 295 300M308 266Q306 284 305 300M322 268Q316 284 314 300', '#5E2E34', 2, 0.7) + R(264, 254, 72, 10, '#EDB878', 1);
      // yürüme yolu ve gezenler
      o += P('M-10 512L150 440H164L84 548H-10Z', lg(D, [[0, '#8A5648'], [1, '#2A1830']])) + cizgi('M-6 520L104 471M8 540L96 484', '#2A1830', 1, 0.5) + cizgi('M-10 486L150 424M-10 499L150 432M16 502V476M54 484V461M88 469V448M118 455V437M144 443V427', '#F0B56C', 1.5, 0.85);
      return o + kisi(50, 514, 34, '#C8402B') + kisi(70, 508, 33, '#3FA39A') + kisi(116, 474, 21, '#E8B04A') + kisi(139, 458, 15, '#2F6FB0');
    } },
  };
}
