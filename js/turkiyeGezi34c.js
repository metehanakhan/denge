// İstanbul'un gezi yerleri 3: Boğaz ve Adalar (Kız Kulesi, Dolmabahçe, Ortaköy, Rumeli Hisarı, Büyükada). Kendi çizimimiz, SVG.
export const yerler = ({ lg, n1, R, C, P, rastgele, sirt, cam, orman, cizgi, E, kem, sivri, golge, isilti, yan, alem, kub, min, penc, ara, dis, derz, agac, servi, kisi, marti, deniz, vapur, bulut, lamba, yelken, kopru }) => {
  return {
    // Kız Kulesi: denizin ortasında küçük adacık; kare gövde, balkon, camlı köşk ve kurşun külah
    'kizkulesi': { ust: 262, yakin: 760, uzaksiz: 1, ortasiz: 1, simge: 'M-0.8-44H0.8V-38Q7-33 8-28H-8Q-7-33-0.8-38ZM-7-26H7V-18H-7ZM-11-16H11V-13H-11ZM-8-11H8V-2H26V2H-26V-2H-8ZM-38 5Q-30 1-22 5T-6 5T10 5T26 5T38 5V8Q30 4 22 8T6 8T-10 8T-26 8T-38 8Z', ciz: (T, D, gx) => {
      const S = yan(D, ['#FFF1D8', '#F2CFAE', '#B87A7C']), K = lg(D, [[0, '#A493BC'], [0.5, '#77689C'], [1, '#43396C']], [0, 0, 1, 0]), uz = '#A55A78';
      // karşı kıyı: tarihî yarımadanın silueti
      const u = 430, kc = (x, r) => P(`M${x - r} ${u - 12}Q${x - r} ${u - 12 - r} ${x} ${u - 13 - r}Q${x + r} ${u - 12 - r} ${x + r} ${u - 12}V${u}H${x - r}Z`, uz) + [-1, 1].map((e) => P(`M${x + e * r * 1.35 - 1} ${u}V${u - 28 - r * 0.5}L${x + e * r * 1.35} ${u - 36 - r * 0.5}L${x + e * r * 1.35 + 1} ${u - 28 - r * 0.5}V${u}Z`, uz) + P(`M${x + e * r * 1.8 - 0.8} ${u}V${u - 24 - r * 0.4}L${x + e * r * 1.8} ${u - 31 - r * 0.4}L${x + e * r * 1.8 + 0.8} ${u - 24 - r * 0.4}V${u}Z`, uz)).join('');
      let o = P(`M-10 ${u}V414Q30 408 60 412T130 410Q170 408 210 416T300 420Q350 420 390 426V${u}Z`, uz, 'opacity=".9"') + `<g opacity=".95">${kc(48, 13)}${kc(100, 11)}${P(`M136 ${u}V396L139 384L142 396V${u}Z`, uz)}</g>` + P(`M-10 ${u}Q90 422 200 425T390 428V${u}Z`, '#8E4870');
      o += deniz(D, u, ['#F0996F', '#4B2660'], gx, '#FFE9B0', { t: 4, n: 44, alt: 850 });
      o += vapur(66, 458, 0.5, 1) + yelken(330, 446, 20);
      // adacık: kayalar, rıhtım
      o += E(190, 512, 128, 13, '#2A1546', 'opacity=".45"') + P('M78 510Q84 496 104 494L276 494Q298 495 304 510Q296 520 190 521Q86 520 78 510Z', '#6A4560');
      const r = rastgele(8); for (const [n, yy, s] of [[17, 505, 11], [19, 513, 12]]) for (let i = 0; i < n; i++) { const x = 88 + ((204 + (n - 17) * 6) * (i + r() * 0.5)) / n, b = s * (0.7 + r() * 0.5), y2 = yy + r() * 3, c = [['#B98A86', '#6E4A66'], ['#A3747C', '#5E3E5E'], ['#8E6474', '#523555']][Math.floor(r() * 3)]; o += P(`M${n1(x - b * 0.8)} ${n1(y2 + b * 0.4)}Q${n1(x - b * 0.9)} ${n1(y2 - b * 0.3)} ${n1(x - b * 0.25)} ${n1(y2 - b * 0.62)}Q${n1(x + b * 0.5)} ${n1(y2 - b * 0.7)} ${n1(x + b * 0.85)} ${n1(y2)}Q${n1(x + b * 0.95)} ${n1(y2 + b * 0.4)} ${n1(x + b * 0.5)} ${n1(y2 + b * 0.5)}Z`, c[0]) + P(`M${n1(x + b * 0.2)} ${n1(y2 - b * 0.64)}Q${n1(x + b * 0.6)} ${n1(y2 - b * 0.6)} ${n1(x + b * 0.85)} ${n1(y2)}Q${n1(x + b * 0.95)} ${n1(y2 + b * 0.4)} ${n1(x + b * 0.5)} ${n1(y2 + b * 0.5)}L${n1(x - b * 0.1)} ${n1(y2 + b * 0.45)}Q${n1(x + b * 0.4)} ${n1(y2)} ${n1(x + b * 0.2)} ${n1(y2 - b * 0.64)}Z`, c[1], 'opacity=".7"'); } o += cizgi('M72 521Q130 527 190 524T310 520M84 527Q150 531 230 528', '#FFE3C0', 1.6, 0.55);
      o += R(94, 490, 194, 9, '#F2CFAE', 1) + R(94, 495, 194, 5, '#9A6472', 1);
      // alçak yapı: beyaz sıva, kiremit saçak, kemerli pencereler
      o += R(110, 454, 170, 37, S) + R(236, 454, 44, 37, '#7A3F5E', 0, 'opacity=".3"') + P('M104 455L114 443H276L286 455Z', '#C4614E') + P('M230 443H276L286 455H234Z', '#6E2C48', 'opacity=".4"') + cizgi(ara(118, 274, 14).map((x) => `M${n1(x)} 444L${n1(x - (190 - x) * 0.05)} 454`).join(''), '#8E3C46', 0.9, 0.6) + penc([122, 137, 236, 251, 267], 484, 8, 18, { cam: '#5A3358', cer: '#FFF6E6', isik: 0.9 });
      // kule gövdesi
      const x = 184; o += R(x - 27, 366, 54, 125, S) + R(x + 5, 366, 22, 125, '#8A4A66', 0, 'opacity=".34"') + derz(x - 27, 372, 54, 116, 8, '#B87A7C', 0.35) + R(x - 30, 446, 60, 4, '#FFF1D8') + penc([x - 12, x + 11], 436, 8, 17, { cam: '#5A3358', cer: '#FFF6E6', isik: 0.9 }) + penc([x - 12, x + 11], 402, 8, 17, { cam: '#5A3358', cer: '#FFF6E6', isik: 0.9 }) + P(kem(x, 491, 18, 30), '#FFF6E6') + P(kem(x, 491, 13, 26), '#5A3358');
      // balkon, camlı köşk, külah, gönder
      o += P(`M${x - 38} 364L${x - 27} 374H${x + 27}L${x + 38} 364Z`, '#C98F80') + R(x - 39, 359, 78, 6, '#FFF1D8', 1) + cizgi(ara(x - 37, x + 37, 15).map((q) => `M${n1(q)} 359V347`).join('') + `M${x - 38} 347H${x + 38}M${x - 38} 353H${x + 38}`, '#4A2A52', 1.2, 0.9);
      o += R(x - 22, 322, 44, 38, S) + R(x + 5, 322, 17, 38, '#8A4A66', 0, 'opacity=".35"') + penc([x - 14, x - 1, x + 12], 357, 9, 28, { cam: '#5A3358', cer: '#FFF6E6', isik: 0.95 }) + R(x - 27, 317, 54, 6, '#FFF1D8', 1);
      o += P(`M${x - 27} 318Q${x - 25} 300 ${x - 12} 293Q${x - 5} 289 ${x - 4} 280H${x + 4}Q${x + 5} 289 ${x + 12} 293Q${x + 25} 300 ${x + 27} 318Z`, K) + P(`M${x + 2} 318V280H${x + 4}Q${x + 5} 289 ${x + 12} 293Q${x + 25} 300 ${x + 27} 318Z`, '#2B1F55', 'opacity=".35"') + cizgi(`M${x - 14} 318Q${x - 13} 302 ${x - 2} 288M${x + 14} 318Q${x + 13} 302 ${x + 2} 288`, '#2B1F55', 0.9, 0.4) + R(x - 5, 272, 10, 9, '#FFF1D8') + P(`M${x - 7} 273L${x} 258L${x + 7} 273Z`, '#5D4A80') + R(x - 0.9, 232, 1.8, 28, '#FFF1D8');
      o += P(`M${x + 1} 233Q${x + 11} 229 ${x + 19} 234T${x + 35} 233V252Q${x + 27} 256 ${x + 19} 252T${x + 1} 252Z`, '#D9303A') + C(x + 13, 242.500, 5, '#fff') + C(x + 14.500, 242.500, 4, '#D9303A') + P(`M${x + 19.500} 242.500l2.400 -.8l0 -2.500l1.500 2l2.400 -.8l-1.500 2.100l1.500 2l-2.400 -.8l-1.500 2l0 -2.400Z`, '#fff');
      o += [102, 280].map((q) => lamba(q, 491, 24)).join('') + kisi(210, 491, 15, '#2F6FB0') + kisi(219, 491, 14, '#E8B04A');
      o += P('M164 526Q176 560 162 600H208Q196 560 204 526Z', lg(D, [[0, '#FFD9A0', 0.26], [1, '#FFD9A0', 0]])) + P('M36 520Q52 526 74 520Q70 529 54 529Q41 529 36 520Z', '#3A2140') + kisi(52, 524, 13, '#C8402B');
      return o + marti(120, 330, 9) + marti(140, 316, 6) + marti(276, 354, 8) + marti(296, 344, 6) + marti(92, 356, 5);
    } },
    // Dolmabahçe Sarayı: denize bakan beyaz mermer cephe; ortada yüksek tören salonu, rıhtımda deniz kapısı
    'dolmabahce': { ust: 292, yakin: 760, uzaksiz: 1, ortasiz: 1, simge: 'M-16-36H16V-32H14V-6H-14V-32H-16ZM-38-22H-16V-6H-38ZM16-22H38V-6H16ZM-42-4H42V-1H-42ZM-38 3Q-30-1-22 3T-6 3T10 3T26 3T38 3V6Q30 2 22 6T6 6T-10 6T-26 6T-38 6Z', ciz: (T, D, gx) => {
      const S = yan(D, ['#FFFDF6', '#F6ECDC', '#CDBFC0']), gl = '#B9A9B4', Q = { cam: '#5F86A8', cer: '#FFFFFF' }, y = 470;
      let o = P(sirt(392, 12, 71, 40), '#8CC4A6') + orman(404, 22, 40, ['#4E9A72', '#377A5C'], 7) + orman(420, 18, 46, ['#3F8A64', '#2A6A50'], 11);
      const kor = (x, yy, w, n) => R(x, yy, w, 1.8, '#fff') + R(x, yy + 5.500, w, 1.600, '#fff') + cizgi(ara(x + 1.500, x + w - 1.500, n).map((q) => `M${n1(q)} ${yy + 1}V${yy + 6}`).join(''), '#F1E6D6', 1.5);
      const sut = (x, yy, h, w = 3.4) => R(x - w / 2, yy - h, w, h, '#fff') + R(x + w * 0.1, yy - h, w * 0.4, h, gl, 0, 'opacity=".5"') + R(x - w * 0.8, yy - h - 1.500, w * 1.6, 2.4, '#fff') + R(x - w * 0.8, yy - 1.600, w * 1.6, 1.8, '#fff');
      // yan kanatlar: iki katlı, çift sütunlu
      for (const e of [-1, 1]) {
        const X = (a, w) => (e < 0 ? 190 - a - w : 190 + a);
        o += R(X(52, 150), 408, 150, 62, e < 0 ? '#FBF3E6' : '#EADFD6') + R(X(52, 150), 404, 150, 5, '#fff') + R(X(52, 150), 409, 150, 1.6, gl, 0, 'opacity=".6"') + kor(X(52, 150), 396, 150, 40) + R(X(52, 150), 438, 150, 3.4, '#fff') + R(X(52, 150), 441, 150, 1.4, gl, 0, 'opacity=".5"');
        const xs = ara(66, 192, 9).map((a) => 190 + e * a); o += penc(xs, 435, 7, 19, Q) + penc(xs, 467, 7, 20, Q) + ara(58, 200, 10).map((a) => sut(190 + e * a, 438, 27) + sut(190 + e * a, 470, 27)).join('');
        // kanat ortasındaki öne çıkan bölüm
        const m = 190 + e * 118; o += R(m - 21, 398, 42, 72, S) + R(m - 24, 394, 48, 5, '#fff') + P(`M${m - 22} 394Q${m} 374 ${m + 22} 394Z`, '#FFFDF6') + P(`M${m} 384Q${m + 14} 384 ${m + 22} 394H${m}Z`, gl, 'opacity=".4"') + cizgi(`M${m - 14} 391Q${m} 378 ${m + 14} 391M${m - 5} 390q5 -7 10 0`, '#D9B66A', 1.3) + penc([m - 11, m, m + 11], 434, 7, 22, Q) + penc([m - 11, m + 11], 467, 7, 20, Q) + P(kem(m, 470, 9, 25), '#7A5A4A') + [-17, -5.500, 5.500, 17].map((a) => sut(m + a, 438, 32) + sut(m + a, 470, 28)).join('') + R(m - 21, 438, 42, 3.4, '#fff');
      }
      // Muayede Salonu: iki kat boyu sütunlar, büyük pencereler, süslü taç
      o += R(136, 352, 108, 118, S) + R(212, 352, 32, 118, gl, 0, 'opacity=".28"') + R(130, 345, 120, 8, '#fff') + R(130, 353, 120, 2, gl, 0, 'opacity=".7"') + kor(134, 337, 112, 30) + P('M156 337Q160 318 176 318Q182 306 190 306Q198 306 204 318Q220 318 224 337Z', '#FFFDF6') + P('M190 306Q198 306 204 318Q220 318 224 337H190Z', gl, 'opacity=".32"') + cizgi('M164 334Q168 323 178 323Q184 312 190 312Q196 312 202 323Q212 323 216 334', '#D9B66A', 1.6) + C(190, 325, 6, '#D9B66A') + C(190, 325, 4, '#FFF6DE');
      o += [140, 240].map((x) => R(x - 4, 328, 8, 10, '#fff') + E(x, 326, 4.500, 5, '#F6ECDC')).join('') + penc([158, 179, 201, 222], 396, 12, 33, Q) + R(136, 402, 108, 4, '#fff') + R(136, 406, 108, 1.6, gl, 0, 'opacity=".55"') + penc([158, 222], 456, 12, 38, Q) + cizgi([158, 179, 201, 222].map((x) => `M${x - 6} 380H${x + 6}M${x} 364V396`).join('') + [158, 222].map((x) => `M${x - 6} 438H${x + 6}M${x} 420V456`).join(''), '#fff', 1, 0.8);
      o += P(kem(190, 470, 28, 56), '#fff') + P(kem(190, 470, 22, 51), '#5F86A8') + cizgi('M190 420V470M179 444H201M182 432H198', '#fff', 1.4, 0.85) + [141, 148, 168.500, 211.500, 232, 239].map((x) => sut(x, 402, 46, 4.4) + sut(x, 468, 60, 4.4)).join('') + cizgi('M150 360q8 5 16 0M171 360q8 5 16 0M193 360q8 5 16 0M214 360q8 5 16 0', '#D9B66A', 1.2, 0.9);
      // rıhtım, bahçe, deniz kapısı
      o += [30, 54, 118, 262, 326, 350].map((x, i) => servi(x, 484, 34 + (i % 2) * 7, ['#3F8A64', '#2A6A50'])).join('') + ara(4, 376, 20).filter((x) => Math.abs(x - 190) > 30).map((x) => C(x, 482, 5.500, '#5BA872') + C(x - 1.500, 480, 3.4, '#86C88A')).join('');
      o += R(-10, 484, 400, 13, '#F7EEDF') + R(-10, 490, 400, 7, '#C9B8B0', 0, 'opacity=".6"') + kor(-10, 477, 400, 70) + ara(16, 364, 13).filter((x) => Math.abs(x - 190) > 32).map((x) => R(x - 3, 473, 6, 13, '#fff') + E(x, 472, 3, 3.4, '#F1E6D6')).join('');
      o += R(160, 440, 12, 47, S) + R(208, 440, 12, 47, S) + R(157, 436, 18, 5, '#fff') + R(205, 436, 18, 5, '#fff') + P('M170 440Q172 420 190 418Q208 420 210 440H205Q203 428 190 426Q177 428 175 440Z', '#FFFDF6') + cizgi('M173 438Q176 424 190 422Q204 424 207 438', '#D9B66A', 1.5) + P('M184 419Q186 408 190 406Q194 408 196 419Z', '#FFFDF6') + C(190, 413, 2.2, '#D9B66A') + [166, 214].map((x) => E(x, 433, 4, 5, '#fff') + P(`M${x - 5} 429h10l-2 -4h-6Z`, '#F6ECDC')).join('');
      o += cizgi('M173 486V446M178 486V440M183 486V437M197 486V437M202 486V440M207 486V446M172 462H186M194 462H208', '#8A6A3E', 1.5) + cizgi('M175 452q4 -5 7 0t-7 0M198 452q4 -5 7 0t-7 0', '#D9B66A', 1.3) + P('M170 497H210L218 506H162Z', '#fff') + R(162, 505, 56, 3, '#C9B8B0');
      // Boğaz ve cephenin suya vuran ışığı
      o += deniz(D, 497, ['#4CC4D2', '#0F6B95'], gx, '#FFFBE0', { t: 12, n: 26, alt: 850 }) + R(-10, 499, 400, 30, lg(D, [[0, '#fff', 0.34], [1, '#fff', 0]])) + cizgi([503, 509, 516, 524, 533, 543].map((q, i) => `M${n1(146 + (i % 2) * 8)} ${q}h${84 - i * 9}M${n1(222 - i * 5)} ${q + 3}h${n1(22 + (i % 3) * 5)}`).join(''), '#fff', 2.2, 0.36);
      o += P('M46 524Q74 534 116 522Q108 537 78 537Q56 536 46 524Z', '#8A3A34') + cizgi('M50 526Q78 534 112 524', '#F2C14E', 1.6) + kisi(70, 530, 15, '#FFF1D8') + kisi(90, 530, 15, '#2F6FB0') + cizgi('M74 520L52 538M94 520L118 537', '#F6D3A0', 1.3) + yelken(322, 526, 34);
      return o + marti(76, 322, 9) + marti(98, 308, 6) + marti(282, 330, 8) + marti(266, 540, 7);
    } },
    // Ortaköy: su kıyısında ince uzun pencereli, tek kubbeli Büyük Mecidiye Camii; arkada ışıklı Boğaz köprüsü
    'ortakoy': { ust: 262, yakin: 760, uzaksiz: 1, ortasiz: 1, simge: 'M-13-34L-11.500-42L-10-34V-10H-13ZM17-34L18.500-42L20-34V-10H17ZM3.500-30Q13-28 13.500-20H-6.500Q-6-28 3.500-30ZM-8-18H15V6H-8ZM-42-12Q-26-14-22-32Q-18-14-14-14V-11H-42ZM-24-30H-20V6H-24ZM20-14Q30-16 42-24V-21Q34-14 20-11ZM-36 3H-28V6H-36Z', ciz: (T, D) => {
      const S = yan(D, ['#FFF3DE', '#F2D2B4', '#A87A92']), K = lg(D, [[0, '#B4B7DC'], [0.45, '#8285B8'], [1, '#474A84']], [0, 0, 1, 0]), gl = '#9A6E8E', Q = { cam: '#FFC765', cer: '#FFF9EC' };
      let o = '';
      // karşı yaka
      o += P('M-10 436V412Q40 396 96 404T210 400T320 392Q360 390 390 398V436Z', '#3A3F7C') + P('M-10 436V424Q60 412 130 418T280 412T390 416V436Z', '#2B3069'); const r = rastgele(21); for (let i = 0; i < 70; i++) o += C(r() * 380, 412 + r() * 20, 0.6 + r() * 0.8, ['#FFD98A', '#FFF3D0', '#FFB36B'][i % 3], `opacity="${n1(0.5 + r() * 0.5)}"`);
      o += kopru(62, 372, 386, 286, '#8C93D0', { isik: '#FF9FD0', k: 1.15 }) + ara(-6, 386, 40).map((x) => C(x, 385, 0.9, '#FFE9A8')).join('');
      o += deniz(D, 434, ['#5A5FA8', '#161C4A'], 300, '#FFF3D0', { t: 6, n: 34, alt: 850 }) + cizgi(ara(4, 376, 26).map((x) => `M${n1(x)} 437V${n1(442 + r() * 10)}`).join(''), '#FFD98A', 1.3, 0.4) + vapur(58, 462, 0.55, 1);
      // rıhtım
      o += P('M108 507L126 494H390V507Z', '#8A6A8C') + P('M108 506H390V512H108Z', '#E3BFB0') + P('M108 512H390V528H108Z', '#6A4E72') + derz(108, 512, 282, 16, 8, '#2E2148', 0.5, 0.8, 2.6) + cizgi('M100 530Q170 533 250 531T390 531', '#FFE3B0', 1.5, 0.5);
      // minareler (gövdenin iki yanında, ince)
      const ma = { tas: '#FFF3DE', golge: gl, kulah: '#D9C3C4', kkoyu: '#8E6E92', isik: '#FFD98A' }; o += min(170, 474, 218, 8.500, { ...ma, serefe: [0.32] }) + min(318, 474, 218, 8.500, { ...ma, serefe: [0.32] });
      // ana gövde: her yüzde üç kat boyu pencere, köşelerde yuvarlatılmış ayaklar
      o += kub(244, 356, 50, 46, K, { dilim: 11, ucu: 1.8 }) + R(196, 354, 96, 9, S) + penc(ara(204, 284, 11), 362, 4.6, 6.500, { cam: '#FFC765' });
      o += P('M184 372Q188 360 200 360H288Q300 360 304 372Z', S) + R(180, 371, 128, 6, '#FFF9EC') + R(184, 377, 120, 118, S) + R(262, 377, 42, 118, gl, 0, 'opacity=".34"');
      o += P(kem(244, 482, 98, 108), '#FFF9EC') + P(kem(244, 482, 88, 101), '#E9BFA0') + R(200, 476, 88, 19, S);
      o += penc([216, 244, 272], 474, 19, 50, Q) + penc([216, 244, 272], 414, 13, 22, Q) + cizgi([216, 244, 272].map((x) => `M${x} 424V474M${x - 9} 440H${x + 9}M${x - 9} 456H${x + 9}M${x} 392V414`).join(''), '#8E4A5A', 1.2, 0.75) + cizgi('M200 420H288', '#FFF9EC', 2.4);
      o += [188, 300].map((x) => R(x - 6, 366, 12, 129, S) + R(x + 1, 366, 5, 129, gl, 0, 'opacity=".45"') + R(x - 8, 362, 16, 5, '#FFF9EC') + kub(x, 362, 7.500, 10, K, { dilim: 4, ucu: 0.8 }) + cizgi(`M${x - 3} 376V486`, '#fff', 1, 0.6)).join('') + [206, 230, 258, 282].map((x) => P(`M${x - 4} 384q4 -7 8 0q-4 4 -8 0Z`, '#D9A25A')).join('');
      // hünkâr kasrı: iki katlı kanat, önde merdiven
      o += R(300, 428, 62, 67, '#F2D2B4') + R(336, 428, 26, 67, gl, 0, 'opacity=".38"') + R(296, 422, 70, 7, '#FFF9EC') + R(300, 458, 62, 3, '#FFF9EC') + penc([311, 327, 343, 355], 454, 7.500, 19, Q) + penc([311, 343, 355], 490, 7.500, 21, Q) + P(kem(327, 495, 11, 28), '#5A3358') + P('M296 495H362L370 506H288Z', '#E9C7B4');
      o += R(128, 442, 46, 53, S) + R(156, 442, 18, 53, gl, 0, 'opacity=".32"') + R(124, 437, 54, 6, '#FFF9EC') + penc([138, 152, 166], 484, 8, 28, Q);
      // suya vuran ışıklar
      o += cizgi([140, 156, 216, 244, 272, 312, 344].map((x, i) => `M${x} ${535 + (i % 2) * 4}V${572 + (i % 3) * 8}`).join(''), '#FFC765', 5, 0.3) + isilti(D, 244, 452, 100, '#FFC765', 0.25);
      o += [118, 178, 292, 372].map((x) => lamba(x, 507, 28)).join('') + kisi(150, 507, 16, '#C8402B') + kisi(160, 507, 15, '#3FA39A') + kisi(206, 508, 17, '#E8B04A') + kisi(268, 508, 16, '#7A9FE0') + E(132, 509, 2.6, 1.6, '#D8D3E8') + E(139, 511, 2.6, 1.6, '#B9B4D6') + E(186, 511, 2.6, 1.6, '#D8D3E8') + E(224, 510, 2.6, 1.6, '#D8D3E8');
      o += P('M20 520Q44 530 78 519Q70 534 46 534Q28 533 20 520Z', '#171B44') + cizgi('M24 522Q48 530 74 521', '#FFC765', 1.6) + kisi(48, 526, 15, '#C8402B');
      return o + marti(120, 346, 9) + marti(138, 334, 6) + marti(338, 326, 7);
    } },
    // Rumeli Hisarı: Boğaz'ın dar yerinde yamaçtan inen surlar, üç dev yuvarlak kule, baharda erguvanlar
    'rumelihisari': { ust: 290, yakin: 760, uzaksiz: 1, ortasiz: 1, simge: 'M-32-38H-29V-35H-26V-38H-22V-35H-19V-38H-16V6H-32ZM14-42H17V-39H20V-42H24V-39H27V-42H30V6H14ZM-14-14L-2-20V-24H1V-21H4V-24H7V-20L12-22V6H-14ZM-8-4A3 3 0 0 1-2-4V6H-8Z', ciz: (T, D, gx) => {
      const S = yan(D, ['#FFEBCD', '#DDB896', '#8E6E78']), S2 = yan(D, ['#F2D4B2', '#C9A088', '#7C6070']), der = '#7A5A66', y = 494, erg = [['#E86FB4', '#B23E8C', '#F7A6D2'], ['#D95AA6', '#A03482', '#F28CC6']], yes = ['#7DB77E', '#3E7F66', '#A8D49A'], r = rastgele(52);
      let o = P('M-10 440V412Q50 398 110 408T250 414T390 402V440Z', '#8FA3C4') + kopru(286, 470, 398, 300, '#7C8DB6', { k: 0.9 });
      o += deniz(D, 432, ['#F0B9B4', '#3F62A0'], gx, '#FFF6DA', { t: 13, n: 30, alt: 850 });
      // yamaç
      o += P('M-10 330Q40 312 92 322Q150 296 206 326Q262 350 300 392Q332 432 352 494V520H-10Z', lg(D, [[0, '#8CC088'], [1, '#4A8A70']])) + P('M206 326Q262 350 300 392Q332 432 352 494H262Q252 400 206 326Z', '#23485A', 'opacity=".24"');
      for (let i = 0; i < 34; i++) { const x = -4 + r() * 300, u = 340 + Math.max(0, (x - 180) * 0.62) + r() * 60, s = 20 + r() * 16; if (u < 470) o += agac(x, u + s * 0.4, s, r() < 0.42 ? erg[i % 2] : yes, i + 2); }
      const kule = (x, yy, w, h, f, d2 = 9) => { const u = yy - h; let k = golge(x, yy, w * 0.6, 4, 0.3) + P(`M${x - w / 2 - 2} ${yy}L${x - w / 2} ${u}H${x + w / 2}L${x + w / 2 + 2} ${yy}Z`, f) + derz(x - w / 2, u + 4, w, h - 6, 7, der, 0.28) + E(x, u, w / 2 + 2.500, 4, '#FFEBCD') + dis(x - w / 2 - 3, u, w + 6, d2, '#FFEBCD', 7) + R(x - w / 2 - 3, u, w + 6, 3, '#B08E84'); k += [0.3, 0.58].map((q, i) => penc([x - w * 0.18 + i * w * 0.3], yy - h * q, 4.500, 12, { cam: '#4A3350' })).join(''); return k + kub(x, u - 5, w * 0.27, w * 0.2, '#7C88B0', { dilim: 5, ucu: 0 }) + R(x - w * 0.27, u - 6, w * 0.54, 4, '#D9BBA0'); };
      // surlar: basamak basamak
      const sur = (p, h, f = S2) => p.slice(1).map((b, i) => { const a = p[i], n = 5, w = (b[0] - a[0]) / n; let s = ''; for (let k = 0; k < n; k++) { const yy = a[1] + ((b[1] - a[1]) * (k + 0.5)) / n; s += R(a[0] + k * w, yy - h, w + 0.4, h + 14, f) + dis(a[0] + k * w, yy - h, w - 1.500, 2, '#F6DCBC', 4.500) + derz(a[0] + k * w, yy - h, w, h, 6, der, 0.24); } return s; }).join('');
      o += sur([[104, 352], [150, 344], [212, 352]], 26) + kule(84, 384, 54, 116, S) + kule(226, 398, 48, 104, S, 8);
      o += sur([[30, 420], [66, 392]], 24) + sur([[246, 402], [288, 446], [306, 482]], 24);
      for (const [x, u, s, e] of [[126, 398, 34, 0], [160, 392, 38, 1], [190, 410, 34, 0], [142, 430, 40, 1], [208, 440, 38, 1], [262, 462, 34, 0], [40, 456, 42, 1], [72, 440, 34, 0]]) o += agac(x, u, s, e ? erg[(x >> 2) % 2] : yes, x);
      // kıyı suru, küçük kuleler, kapı
      o += R(-10, 452, 316, 46, S) + derz(-10, 452, 316, 44, 7, der, 0.28) + dis(-10, 452, 316, 28, '#FFEBCD', 7) + R(-10, 455, 316, 2, '#B08E84') + kule(34, y + 3, 26, 62, S, 5) + kule(286, y + 3, 28, 64, S, 5) + P(kem(216, y + 4, 18, 30), '#FFEBCD') + P(kem(216, y + 4, 13, 26), '#4A3350');
      o += kule(138, y + 5, 60, 136, S, 10) + penc([128, 148], 440, 5, 13, { cam: '#4A3350' });
      // sahil yolu ve öndeki erguvanlar
      o += P('M-10 497H330Q352 498 356 508H-10Z', '#E9D3BC') + P('M-10 507H356L350 517H-10Z', '#9C7C82') + agac(8, 502, 58, erg[0], 3) + agac(256, 502, 46, erg[1], 9) + agac(96, 500, 34, erg[0], 5) + agac(186, 502, 36, yes, 7);
      o += E(338, 536, 30, 3, '#fff', 'opacity=".3"') + yelken(338, 528, 40) + vapur(346, 462, 0.44, -1);
      return o + kisi(214, 507, 14, '#2F6FB0') + kisi(222, 507, 13, '#C8402B') + kisi(304, 507, 14, '#E8B04A') + marti(300, 338, 9) + marti(318, 326, 6) + marti(158, 284, 7) + marti(278, 536, 6);
    } },
    // Büyükada: çam kaplı tepeler, beyaz ahşap köşkler, kubbeli tarihî iskele ve yanaşan vapur
    'buyukada': { ust: 304, yakin: 760, uzaksiz: 1, ortasiz: 1, simge: 'M0-34V-31Q9-29 10-23H-10Q-9-29 0-31ZM-14-21H14V-8H-14ZM-32-16H-16V-8H-32ZM16-16H32V-8H16ZM-40-6H40V-3H-40ZM-30-20L-24-34L-18-20ZM18-20L24-34L30-20ZM-38 3Q-30-1-22 3T-6 3T10 3T26 3T38 3V6Q30 2 22 6T6 6T-10 6T-26 6T-38 6Z', ciz: (T, D, gx) => {
      const S = yan(D, ['#FFFDF4', '#F2E6D2', '#C4B4B4']), K = lg(D, [[0, '#A9C3D6'], [0.5, '#7899B4'], [1, '#48688A']], [0, 0, 1, 0]), cy = ['#3E9468', '#226A50'], r = rastgele(77);
      let o = P('M-10 438V424Q30 414 70 420T130 430V438Z', '#7FB6C6') + P('M300 438Q340 418 390 414V438Z', '#7FB6C6');
      o += P('M-10 470Q10 392 78 368Q132 330 190 352Q238 372 262 366Q330 362 390 424V500H-10Z', lg(D, [[0, '#6FB57C'], [1, '#2F7A5B']]));
      // çam örtüsü: yuvarlak tepeli fıstık çamları
      const fc = (x, y, s) => R(x - s * 0.03, y - s * 0.6, s * 0.06, s * 0.6, '#7A5040') + E(x, y - s * 0.68, s * 0.4, s * 0.2, cy[1]) + E(x - s * 0.05, y - s * 0.73, s * 0.34, s * 0.16, cy[0]) + E(x - s * 0.1, y - s * 0.78, s * 0.18, s * 0.08, '#6DB884');
      const l = []; for (let i = 0; i < 74; i++) { const x = r() * 384 - 2, ust = x < 78 ? 470 - (x + 10) * 1.12 : x < 190 ? 366 - Math.sin(((x - 78) / 112) * Math.PI) * 18 : x < 262 ? 362 : 368 + (x - 262) * 0.42; const y = ust + 6 + r() * (462 - ust); if (y < 462) l.push([x, y, 20 + r() * 13]); } o += l.sort((a, b) => a[1] - b[1]).map((q) => fc(...q)).join('');
      // tepedeki manastır
      o += R(120, 330, 26, 16, '#FFFDF4') + P('M116 331L133 320L150 331Z', '#C4563F') + R(150, 322, 9, 24, '#F2E6D2') + P('M148 323L154.500 312L161 323Z', '#C4563F') + penc([127, 139], 345, 4, 8, { cam: '#5B7FA6' });
      // ahşap köşkler: cumba, balkon, dantel saçak, kule
      const kosk = (x, y, w, h, c, ct, kl = 0) => { const k2 = '#B9A8A8'; let q = golge(x, y, w * 0.6, 3, 0.25) + (kl ? R(x + w * 0.24, y - h * 1.36, w * 0.3, h * 1.36, c) + P(`M${n1(x + w * 0.18)} ${n1(y - h * 1.35)}L${n1(x + w * 0.39)} ${n1(y - h * 1.78)}L${n1(x + w * 0.6)} ${n1(y - h * 1.35)}Z`, ct) + penc([x + w * 0.39], y - h * 1.08, w * 0.1, h * 0.2, { cam: '#5B7FA6', cer: '#fff' }) : ''); q += R(x - w / 2, y - h, w, h, c) + R(x + w * 0.16, y - h, w * 0.34, h, k2, 0, 'opacity=".32"') + P(`M${n1(x - w * 0.58)} ${n1(y - h + 1)}L${n1(x - w * 0.36)} ${n1(y - h * 1.27)}H${n1(x + w * 0.36)}L${n1(x + w * 0.58)} ${n1(y - h + 1)}Z`, ct) + cizgi(ara(x - w * 0.54, x + w * 0.54, 13).map((a) => `M${n1(a)} ${n1(y - h + 1)}v2.4`).join(''), '#fff', 1.8); q += penc(ara(x - w * 0.36, x + w * 0.36, 4), y - h * 0.58, w * 0.12, h * 0.27, { cam: '#5B7FA6', cer: '#fff' }) + penc([x - w * 0.36, x + w * 0.36], y - h * 0.1, w * 0.12, h * 0.27, { cam: '#5B7FA6', cer: '#fff' }) + R(x - w * 0.24, y - h * 0.52, w * 0.48, 2.2, '#fff') + cizgi(ara(x - w * 0.23, x + w * 0.23, 9).map((a) => `M${n1(a)} ${n1(y - h * 0.5)}v-${n1(h * 0.1)}`).join('') + `M${n1(x - w * 0.24)} ${n1(y - h * 0.6)}h${n1(w * 0.48)}`, '#fff', 1.1) + [-0.22, 0.22].map((a) => R(x + a * w - 1, y - h * 0.5, 2, h * 0.5, '#fff')).join('') + P(kem(x, y, w * 0.14, h * 0.38), '#7A5040'); return q; };
      o += kosk(56, 424, 44, 34, '#FFFDF4', '#C4563F', 1) + kosk(322, 424, 46, 34, '#FBE3C4', '#A9483C', 1) + kosk(244, 408, 40, 30, '#E9F0F4', '#5B7A94') + kosk(118, 446, 46, 34, '#F9D6C4', '#C4563F') + kosk(284, 450, 48, 36, '#FFFDF4', '#C4563F', 1) + kosk(20, 456, 46, 34, '#F4E3B4', '#A9483C') + kosk(362, 458, 46, 34, '#F2E6F0', '#8A4A5A');
      for (const [x, y, s] of [[84, 452, 40], [150, 458, 38], [238, 458, 40], [318, 464, 42], [48, 466, 36], [340, 462, 34]]) o += fc(x, y, s);
      const beg = (x, y, s) => C(x, y, s, '#C94C96') + C(x + s, y + 2, s * 0.8, '#A93A82') + C(x - s * 0.4, y - s * 0.4, s * 0.55, '#EE86BE'); o += beg(98, 452, 6) + beg(262, 456, 6) + beg(42, 440, 5);
      // iskele meydanı ve iskele binası: ortada sekizgen kubbeli salon, sivri kemerler, çini kuşak
      o += R(-10, 466, 400, 26, '#F0DFC8') + R(-10, 486, 400, 8, '#B79C94');
      o += R(108, 438, 164, 50, S) + R(224, 438, 48, 50, '#A794A0', 0, 'opacity=".28"') + R(102, 432, 176, 7, '#fff') + P('M104 433L112 425H268L276 433Z', '#C4563F') + R(108, 440, 164, 4.500, '#2FA0A8') + cizgi(ara(112, 268, 27).map((x) => `M${n1(x)} 440.500v3.500`).join(''), '#F4F0DC', 1.4) + ara(118, 262, 9).filter((x) => Math.abs(x - 190) > 32).map((x) => P(sivri(x, 488, 13, 37), '#fff') + P(sivri(x, 488, 9.500, 33), '#4F6E94')).join('');
      o += R(158, 412, 64, 76, S) + P('M208 412H222V488H208Z', '#A794A0', 'opacity=".4"') + R(153, 406, 74, 7, '#fff') + R(158, 415, 64, 5.500, '#2FA0A8') + cizgi(ara(162, 218, 12).map((x) => `M${n1(x)} 415.500v4.500`).join(''), '#F4F0DC', 1.500) + [170, 190, 210].map((x) => P(sivri(x, 488, 16, 52), '#fff') + P(sivri(x, 488, 12, 47), '#4F6E94') + cizgi(`M${x} 444V488M${x - 6} 462H${x + 6}`, '#fff', 1, 0.8)).join('');
      o += R(166, 392, 48, 15, S) + penc(ara(172, 208, 5), 405, 5, 10, { cam: '#4F6E94', cer: '#fff' }) + R(163, 389, 54, 4, '#fff') + kub(190, 390, 25, 26, K, { dilim: 9, ucu: 1.3 });
      // deniz, iskele ayakları, vapur
      o += deniz(D, 493, ['#4CC8D0', '#0E6E98'], gx, '#FFFBE0', { t: 15, n: 26, alt: 850 }) + R(96, 491, 188, 5, '#8A5A44') + ara(102, 278, 12).map((x) => R(x - 1.500, 495, 3, 9, '#6B4334')).join('') + cizgi('M112 500V524M150 500V520M190 500V526M230 500V520', '#fff', 3, 0.16);
      o += vapur(296, 548, 1.12, -1) + yelken(56, 530, 38) + yelken(20, 510, 20);
      o += [150, 230].map((x) => lamba(x, 490, 22)).join('') + kisi(118, 491, 14, '#C8402B') + kisi(128, 491, 13, '#2F6FB0') + kisi(256, 491, 14, '#E8B04A') + kisi(178, 491, 13, '#7A4DB0');
      // bisiklet
      o += C(64, 487, 4.500, 'none', 'stroke="#2B2A4A" stroke-width="1.2"') + C(77, 487, 4.500, 'none', 'stroke="#2B2A4A" stroke-width="1.2"') + cizgi('M64 487L68 480H75L77 487M68 480L71 487H64M75 480L74 477H77M67 478H70', '#C8402B', 1.4);
      return o + marti(196, 530, 9) + marti(176, 520, 6) + marti(84, 330, 8) + marti(232, 318, 7);
    } },
  };
};
