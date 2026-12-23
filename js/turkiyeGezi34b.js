// İstanbul'un gezi yerleri 2: çarşı ve Haliç (Süleymaniye, Kapalıçarşı, İstiklal Caddesi). Kendi çizimimiz, SVG.
export const yerler = ({ lg, n1, R, C, P, rastgele, cizgi, E, kem, sivri, golge, isilti, yan, alem, kub, min, penc, ara, dis, derz, agac, servi, kisi, marti, deniz, vapur, lamba }) => {
  return {
    // Süleymaniye Camii: tepenin üstünde dört minareli siluet, altında kat kat evler, önde Haliç ve vapur
    'suleymaniye': { ust: 236, yakin: 760, uzaksiz: 1, ortasiz: 1, simge: 'M0-34V-31Q14-29 16-20H-16Q-14-29 0-31ZM-22-18H22V-9H-22ZM-28-30L-26.500-40L-25-30V-9H-28ZM25-30L26.500-40L28-30V-9H25ZM-38-22L-36.500-30L-35-22V-9H-38ZM35-22L36.500-30L38-22V-9H35ZM-42-6Q0-10 42-6V-2H-42ZM-38 3Q-30-1-22 3T-6 3T10 3T26 3T38 3V6Q30 2 22 6T6 6T-10 6T-26 6T-38 6Z', ciz: (T, D, gx) => {
      const S = yan(D, ['#FFE0BC', '#E3A98F', '#93506B']), K = lg(D, [[0, '#B99AB4'], [0.45, '#80699A'], [1, '#473A6B']], [0, 0, 1, 0]), Q = { cam: '#5A2C52', isik: 0.85 }, mo = { tas: '#FFDDBB', golge: '#A25A74', kulah: '#5D4A80', kkoyu: '#33285A', isik: '#FFD98A' };
      let o = P('M-10 420Q60 396 120 394H262Q330 396 390 424V500H-10Z', '#7E3F62');
      o += min(82, 400, 142, 7.500, { ...mo, serefe: [0.36, 0.52] }) + min(298, 400, 142, 7.500, { ...mo, serefe: [0.36, 0.52] });
      // külliye kubbeleri
      o += [24, 40, 56].map((x) => kub(x, 408, 8, 8, K, { dilim: 3, ucu: 0.4 })).join('') + R(14, 407, 52, 14, S) + [324, 340, 356].map((x) => kub(x, 408, 8, 8, K, { dilim: 3, ucu: 0.4 })).join('') + R(314, 407, 52, 14, '#B0657A') + penc([22, 32, 42, 52, 326, 338, 350], 419, 4, 7, Q);
      // büyük kubbe ve omuzları
      o += kub(190, 322, 49, 45, K, { dilim: 13, ucu: 1.7 }) + R(141, 320, 98, 10, S) + penc(ara(148, 232, 13), 329, 4, 7.500, Q) + P('M136 330H244L254 352H126Z', S);
      o += [[134, 338], [246, 338]].map(([x, u]) => R(x - 7, u - 12, 14, 26, S) + kub(x, u - 12, 8, 9, K, { dilim: 4, ucu: 0.6 })).join('');
      o += kub(112, 368, 36, 32, K, { dilim: 6, ucu: 0.8 }) + kub(268, 368, 36, 32, K, { dilim: 6, ucu: 0.8 }) + R(76, 367, 228, 10, S) + penc([88, 100, 112, 124, 256, 268, 280, 292], 376, 4, 7, Q);
      // Kıble yönündeki büyük kemer
      o += P(kem(190, 382, 86, 58), '#8E4A68') + P(kem(190, 382, 76, 52), S) + penc(ara(168, 212, 4), 352, 6, 11, Q) + penc(ara(162, 218, 6), 372, 6, 13, Q);
      o += [88, 108, 128, 252, 272, 292].map((x) => kub(x, 387, 9, 8, K, { dilim: 3, ucu: 0.4 })).join('') + R(72, 386, 236, 26, S) + R(72, 386, 236, 3, '#FFE9CC') + penc(ara(82, 298, 15), 408, 6.500, 14, Q);
      o += min(112, 412, 196, 9, { ...mo, serefe: [0.3, 0.42, 0.54] }) + min(268, 412, 196, 9, { ...mo, serefe: [0.3, 0.42, 0.54] });
      o += [[10, 40], [70, 34], [312, 34], [372, 42]].map(([x, h]) => servi(x, 424, h, ['#5B3A5E', '#3E2648'])).join('');
      // yamaçtaki evler: üç sıra, ışıkları yanan pencereler
      const r = rastgele(34), dv = ['#E8A987', '#F2C39A', '#D98C82', '#C77A80', '#EDB38E'], ct = ['#9C3F4E', '#7E3350', '#B04C4C'];
      for (let s = 0; s < 3; s++) { let x = -14 + s * 5; while (x < 388) { const w = 15 + r() * 13, h = 19 + r() * 13 + s * 3, y = 432 + s * 15 + r() * 3 - 9 * Math.exp(-(((x - 180) / 120) ** 2)) * (2 - s) * 0.6, c = dv[Math.floor(r() * 5)]; o += R(x, y - h, w, h + 14, c) + R(x + w * 0.62, y - h, w * 0.38, h + 14, '#5B2A54', 0, 'opacity=".38"') + (r() < 0.8 ? P(`M${n1(x - 1.500)} ${n1(y - h + 0.5)}L${n1(x + w * 0.24)} ${n1(y - h - 6)}H${n1(x + w * 0.76)}L${n1(x + w + 1.500)} ${n1(y - h + 0.5)}Z`, ct[Math.floor(r() * 3)]) : R(x - 1, y - h - 1.500, w + 2, 2.500, '#FFE0BC')); let a = '', b = ''; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const q = `M${n1(x + w * (0.18 + i * 0.4))} ${n1(y - h + 5 + j * 9)}h${n1(w * 0.2)}v5h${n1(-w * 0.2)}Z`; if (r() < 0.55) a += q; else b += q; } o += (a ? P(a, '#FFD98A') : '') + (b ? P(b, '#6A3458') : ''); x += w + (r() < 0.16 ? 8 : 1); } }
      o += R(-10, 470, 400, 9, '#6E3658') + R(-10, 470, 400, 1.6, '#FFD0A0', 0, 'opacity=".7"') + ara(10, 370, 13).map((x) => C(x, 468, 1.5, '#FFE9B0') + C(x, 468, 5, '#FFE0A0', 'opacity=".25"')).join('');
      // Haliç: ışık yolları, vapur, kayıklar
      o += deniz(D, 478, ['#E88A6E', '#472456'], 190, '#FFE0A0', { t: 9, n: 34, alt: 700 }) + ara(10, 370, 13).map((x) => cizgi(`M${n1(x)} 482V${n1(494 + r() * 12)}`, '#FFD98A', 1.6, 0.4)).join('');
      o += vapur(252, 522, 0.92, -1) + cizgi('M308 526Q340 524 366 530M300 531Q340 533 372 538', '#fff', 1.4, 0.4);
      o += P('M62 512Q86 520 112 511Q106 523 88 523Q70 523 62 512Z', '#3A2140') + cizgi('M66 512Q88 518 108 511', '#FFC27A', 1.4) + kisi(84, 516, 15, '#E8B04A') + cizgi('M88 506L104 524', '#F6D3A0', 1.3);
      return o + marti(196, 496, 8) + marti(178, 488, 6) + marti(330, 286, 7) + marti(44, 300, 8);
    } },
    // Kapalıçarşı: boyalı tonozların altında uzayan sokak; halılar, cam fenerler, bakırlar
    'kapalicarsi': { ust: 262, yakin: 760, uzaksiz: 1, ortasiz: 1, renk: { alt: '#1C0F22', on: ['#1C0F22', '#1C0F22', '#1C0F22'], yildiz: 0 }, simge: 'M-36 6V-12A36 30 0 0 1 36-12V6H28V-11A28 23 0 0 0-28-11V6ZM-22 6V-9A22 18 0 0 1 22-9V6H15V-8A15 12 0 0 0-15-8V6ZM-1-24H1V-17Q6-15 5-9Q3-4 0-3Q-3-4-5-9Q-6-15-1-17Z', ciz: (T, D) => {
      const vx = 190, vy = 420, r = rastgele(61); // kaçış noktası
      const px = (x, k) => vx + (x - vx) * k, py = (y, k) => vy + (y - vy) * k;
      let o = R(-10, -10, 400, 850, '#3A1D2C') + P(`M${vx - 177} 540V420H${vx + 177}V540L400 850H-20Z`, lg(D, [[0, '#F0C48A'], [0.16, '#C98F62'], [0.4, '#7A4A48'], [1, '#1C0F22']])) ;
      // sokağın sonu: ışık
      const K = [1.5, 1.16, 0.9, 0.7, 0.545, 0.425, 0.33, 0.257, 0.2];
      const kemerYol = (k, ek = 0) => { const a = (118 + ek) * k, u = vy - 128 * k; return `M${n1(vx - a)} ${n1(vy + 92 * k)}V${n1(u)}A${n1(a)} ${n1(a * 1.02)} 0 0 1 ${n1(vx + a)} ${n1(u)}V${n1(vy + 92 * k)}`; };
      o += P(`${kemerYol(0.2)}Z`, '#FFF1CC') + isilti(D, vx, vy - 20, 60, '#FFE6A8', 0.9);
      for (let i = K.length - 1; i > 0; i--) {
        const k = K[i], q = K[i - 1], p = i / (K.length - 1), renk = [`rgb(${Math.round(236 + 16 * p)},${Math.round(182 + 40 * p)},${Math.round(104 + 60 * p)})`, `rgb(${Math.round(214 + 24 * p)},${Math.round(150 + 50 * p)},${Math.round(80 + 60 * p)})`][i % 2];
        // tonoz dilimi (iki kemer arası) ve duvarlar
        o += `<path d="${kemerYol(q)}L${n1(vx + 118 * k)} ${n1(vy + 92 * k)}V${n1(vy - 128 * k)}A${n1(118 * k)} ${n1(120.4 * k)} 0 0 0 ${n1(vx - 118 * k)} ${n1(vy - 128 * k)}V${n1(vy + 92 * k)}Z" fill="${renk}"/>`;
        // tavandaki bezeme: kırmızı mavi madalyonlar
        const m = (k + q) / 2, a = 118 * m, u = vy - 128 * m;
        for (const [g, c] of [[-0.62, '#B8433A'], [-0.31, '#2E6C8E'], [0, '#B8433A'], [0.31, '#2E6C8E'], [0.62, '#B8433A']]) { const x = vx + Math.sin(g * 1.5) * a * 0.995, y = u - Math.cos(g * 1.5) * a, s = 9.500 * m; o += `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(g * 86)}) scale(${n1(s * 10) / 100} ${n1(s * (0.42 + Math.abs(g) * 0.6) * 10) / 100})">` + P('M0-10Q3-4 10 0Q3 4 0 10Q-3 4-10 0Q-3-4 0-10Z', c) + C(0, 0, 3, '#FFE9B8') + '</g>'; }
        // duvardaki dükkânlar
        for (const e of [-1, 1]) {
          const X = (t) => n1(vx + e * 118 * t), y = (v, t) => n1(vy + v * t), dort = (v1, v2, f, a1 = q, a2 = k, ek = '') => P(`M${X(a1)} ${y(v1, a1)}L${X(a2)} ${y(v1, a2)}V${y(v2, a2)}L${X(a1)} ${y(v2, a1)}Z`, f, ek);
          const q1 = q * 0.965, k1 = k * 1.03;
          o += dort(-92, 92, e < 0 ? '#8A4638' : '#6E3438') + dort(-84, 40, '#FFD58A', q1, k1) + dort(-84, 40, e < 0 ? '#A85A3A' : '#8E4836', q1, k1, 'opacity=".45"');
          if ((i + (e > 0)) % 2) { // halıcı: duvara asılı kilimler
            const h = [['#B5322E', '#F2C14E', '#22496E'], ['#22496E', '#F4E3C0', '#B5322E'], ['#7A2A3A', '#E9A23B', '#2F7F78']], n = 3;
            for (let j = 0; j < n; j++) { const b1 = q1 + ((k1 - q1) * (j + 0.06)) / n, b2 = q1 + ((k1 - q1) * (j + 0.92)) / n, [c1, c2, c3] = h[(i + j) % 3]; o += dort(-76, 34, c1, b1, b2) + dort(-68, 26, c2, b1 + (b2 - b1) * 0.16, b1 + (b2 - b1) * 0.84) + dort(-62, 20, c3, b1 + (b2 - b1) * 0.28, b1 + (b2 - b1) * 0.72); const o1 = b1 + (b2 - b1) * 0.5; for (const v of [-46, -21, 4]) o += P(`M${X(o1)} ${y(v - 12, o1)}L${X(b1 + (b2 - b1) * 0.72)} ${y(v, o1)}L${X(o1)} ${y(v + 12, o1)}L${X(b1 + (b2 - b1) * 0.28)} ${y(v, o1)}Z`, c2); }
          } else { // bakır, çini ve tabak rafları
            for (const [v, cs] of [[-58, ['#E8743B', '#F4C06A', '#C9562E']], [-28, ['#2F8FA8', '#F4EBD8', '#2E5C9A']], [2, ['#E9B23A', '#C8642F', '#F4C06A']]]) { o += dort(v + 13, v + 16, '#4A2530', q1, k1); for (let j = 0; j < 4; j++) { const t = q1 + ((k1 - q1) * (j + 0.5)) / 4; o += E(X(t), y(v, t), 8.500 * t * 0.62, 10.500 * t, cs[j % 3]) + E(X(t), y(v, t), 4.600 * t * 0.62, 6 * t, cs[(j + 1) % 3]); } }
          }
          // tezgâh ve saçak
          const cc = ['#B5322E', '#2F7F78', '#D9902F', '#34568F'][(i + (e > 0 ? 1 : 0)) % 4]; o += dort(42, 92, cc) + dort(42, 48, '#FFE3A6') + dort(-92, -80, '#4A2530') + dort(-90, -83, '#FFD58A', q1, k1, 'opacity=".55"');
        }
        // kemer kuşağı
        const ky = i === 1 ? kemerYol(q).replace(/V[^V]*$/, 'V700').replace(/^(M\S+) \S+?V/, '$1 700V') : kemerYol(q); o += cizgi(ky, '#7E2F33', 8.500 * q, 1, 'style="stroke-linecap:butt"') + cizgi(ky, '#FFE9B8', 5.500 * q, 1, `stroke-dasharray="${n1(7 * q)} ${n1(6 * q)}" style="stroke-linecap:butt"`);
      }
      // zemin taşları
      let z = ''; for (const k of [0.24, 0.3, 0.38, 0.48, 0.62, 0.8, 1.05, 1.36, 1.8]) z += `M${n1(vx - 118 * k)} ${n1(vy + 92 * k)}H${n1(vx + 118 * k)}`; for (const g of [-80, -48, -16, 16, 48, 80]) z += `M${n1(px(vx + g, 0.2))} ${n1(vy + 18.4)}L${n1(vx + g * 2)} ${n1(vy + 184)}`; o += cizgi(z, '#5E3440', 1, 0.35);
      // cam mozaik fenerler
      const cm = ['#E2443E', '#2FA7B8', '#F2B43A', '#7A4DB0', '#3FA36B'];
      [[96, 226, 1.15, 0], [284, 226, 1.15, 1], [138, 262, 0.95, 2], [242, 262, 0.95, 3], [64, 282, 1.05, 4], [316, 282, 1.05, 2], [164, 306, 0.66, 1], [216, 306, 0.66, 0], [190, 254, 1.2, 4]].forEach(([x, y, s, c]) => { const w = 13 * s; o += cizgi(`M${x} ${n1(y - 60 * s)}V${n1(y - 15 * s)}`, '#4A2530', 1.2) + isilti(D, x, y, 34 * s, cm[c], 0.6) + P(`M${n1(x - 5 * s)} ${n1(y - 14 * s)}H${n1(x + 5 * s)}L${n1(x + 3 * s)} ${n1(y - 19 * s)}H${n1(x - 3 * s)}Z`, '#C9973F') + E(x, y, w, w * 1.08, cm[c]) + E(x, y, w * 0.6, w * 1.08, '#fff', 'opacity=".22"') + cizgi(`M${n1(x - w * 0.96)} ${n1(y - w * 0.3)}H${n1(x + w * 0.96)}M${n1(x - w * 0.96)} ${n1(y + w * 0.34)}H${n1(x + w * 0.96)}M${x} ${n1(y - w)}V${n1(y + w)}`, '#FFE9B8', 0.9 * s, 0.75) + [[-0.5, -0.62], [0.5, -0.62], [-0.5, 0.02], [0.5, 0.02], [-0.45, 0.66], [0.45, 0.66]].map(([a, b], j) => C(x + a * w, y + b * w, w * 0.15, cm[(c + j + 1) % 5])).join('') + C(x - w * 0.34, y - w * 0.42, w * 0.18, '#fff', 'opacity=".7"') + P(`M${n1(x - 3 * s)} ${n1(y + w)}H${n1(x + 3 * s)}L${x} ${n1(y + w + 6 * s)}Z`, '#C9973F'); });
      // çarşı kalabalığı
      o += [[186, 446, 11, '#C8402B'], [196, 447, 10, '#2F6FB0'], [176, 456, 16, '#3FA39A'], [207, 460, 18, '#E8704A'], [164, 478, 26, '#7A4DB0'], [224, 486, 30, '#2F6FB0'], [148, 500, 38, '#E8B04A'], [198, 512, 40, '#C8402B']].map(([x, y, s, c]) => kisi(x, y, s, c)).join('');
      return o;
    } },
    // İstiklal Caddesi: 19. yüzyıl cepheleri arasında gelen kırmızı nostaljik tramvay
    'istiklal': { ust: 300, yakin: 760, uzaksiz: 1, ortasiz: 1, renk: { alt: '#120D2A', on: ['#120D2A', '#120D2A', '#120D2A'] }, simge: 'M-1-42H1V-36H10V-34H-10V-36H-1ZM-18-32H18Q22-32 22-27V0H-22V-27Q-22-32-18-32ZM-17-26V-13H-6V-26ZM-4-26V-13H4V-26ZM6-26V-13H17V-26ZM-3-9A3 3 0 1 0 3-9A3 3 0 1 0-3-9ZM-18 2H18L22 6H-22Z', ciz: (T, D) => {
      const vx = 190, vy = 430, r = rastgele(16);
      let o = P('M-10 430H390V850H-10Z', lg(D, [[0, '#C9788A'], [0.1, '#7E4A74'], [0.3, '#3A2850'], [0.6, '#120D2A']]));
      o += isilti(D, vx, vy - 20, 120, '#FFD08A', 0.8);
      // cepheler: iki yanda kaçış noktasına uzayan altı bina
      const dv = [['#F3D3B4', '#B47C82'], ['#E8A58C', '#9A5468'], ['#F6E6CC', '#BC8E92'], ['#D9B4B0', '#8E5C7C'], ['#F0C48A', '#A9685F'], ['#E7D8D0', '#A07F96']];
      const kes = [1.95, 1.42, 1.06, 0.8, 0.6, 0.45, 0.33, 0.24], yuk = [206, 232, 212, 244, 218, 236, 214];
      for (const e of [-1, 1]) for (let i = kes.length - 2; i >= 0; i--) {
        const a1 = kes[i], a2 = kes[i + 1], X = (t) => n1(vx + e * 104 * t), Y = (v, t) => n1(vy + v * t), H = -yuk[(i + (e > 0 ? 3 : 0)) % 7], [ac, ko] = dv[(i * 2 + (e > 0 ? 1 : 0)) % 6];
        const T4 = (v1, v2, f, s1 = 0, s2 = 1, ek = '') => { const t1 = a1 + (a2 - a1) * s1, t2 = a1 + (a2 - a1) * s2; return P(`M${X(t1)} ${Y(v1, t1)}L${X(t2)} ${Y(v1, t2)}V${Y(v2, t2)}L${X(t1)} ${Y(v2, t1)}Z`, f, ek); };
        o += T4(H, 46, e < 0 ? ac : ko) + (e > 0 ? T4(H, 46, ac, 0, 1, 'opacity=".45"') : '');
        o += T4(H - 7, H + 5, '#FFF0D8') + T4(H + 5, H + 8, '#5A3358', 0, 1, 'opacity=".5"') + [0, 1, 2, 3].map((j) => { const v = H + 24 + j * ((-H - 38) / 4), kat = (-H - 38) / 4; return T4(v + kat * 0.76, v + kat * 0.82, '#FFF0D8', 0, 1, 'opacity=".8"') + [0.1, 0.4, 0.7].map((s) => { const y = r() < 0.62; return T4(v - 1.500, v + kat * 0.62, '#FFF3E0', s - 0.015, s + 0.215) + T4(v + 2, v + kat * 0.6, y ? '#FFCF7A' : '#4A3A6A', s + 0.02, s + 0.18) + T4(v + 2, v + kat * 0.6, '#5A3358', s + 0.094, s + 0.106) + (j === 1 || j === 2 ? T4(v + kat * 0.42, v + kat * 0.68, '#3A2546', s - 0.03, s + 0.23, 'opacity=".55"') : ''); }).join(''); }).join('');
        // zemin kat vitrin ve tente
        o += T4(-6, 46, '#3A2546') + T4(4, 42, '#FFDC94', 0.07, 0.46) + T4(4, 42, '#FFDC94', 0.54, 0.93) + T4(-10, 3, ['#C8402B', '#2F7F78', '#E9A23B', '#34568F'][(i + (e > 0 ? 2 : 0)) % 4], 0.03, 0.97) + T4(-10, -7, '#FFF0D8', 0.03, 0.97, 'opacity=".7"');
      }
      // caddede raylar, taş çizgileri
      o += P('M184 437L74 700H306L196 437Z', '#4A3358', 'opacity=".6"') + cizgi('M186.500 437L138 640M193.500 437L242 640', '#F3C9A0', 2, 0.85) + cizgi([446, 454, 465, 480, 500, 526].map((y) => `M${n1(vx - (y - vy) * 2.2)} ${y}H${n1(vx + (y - vy) * 2.2)}`).join(''), '#F3C9A0', 1, 0.2);
      // havai hat ve sokak süsleri
      o += cizgi('M190 418L190 60', '#2A1B3E', 1.2, 0.8);
      [[190, 0.5], [236, 0.42], [284, 0.32]].forEach(([y, k], s) => { const u = 236 - s * 58, a = 210 - s * 48; let d = `M${190 - a} ${u}Q190 ${u + 46 - s * 8} ${190 + a} ${u}`; o += cizgi(d, '#2A1B3E', 1.2, 0.7); for (let i = 1; i < 14; i++) { const t = i / 14, x = 190 - a + 2 * a * t, yy = u + 2 * t * (1 - t) * (46 - s * 8); o += C(x, yy + 3, 2.6 - s * 0.4, ['#FFE08A', '#FFF3D0'][i % 2]) + C(x, yy + 3, 7 - s, '#FFD98A', 'opacity=".22"'); } });
      // kalabalık (arkada)
      o += [[150, 456, 17, '#3FA39A'], [160, 452, 14, '#E8B04A'], [228, 455, 16, '#2F6FB0'], [240, 460, 19, '#E8704A'], [138, 464, 21, '#7A4DB0']].map(([x, y, s, c]) => kisi(x, y, s, c)).join('');
      // tramvay: kırmızı gövde, krem kuşak, üç ön cam, tek far
      const kr = yan(D, ['#E8483E', '#C92F30', '#8E1F2E']), y = 512; o += golge(190, y + 2, 62, 7, 0.5) + isilti(D, 190, y - 26, 62, '#FFE9A8', 0.45);
      o += R(148, y - 14, 84, 11, '#2A1B32', 2) + R(140, y - 58, 100, 48, kr, 6) + R(140, y - 60, 100, 7, '#F7E9CC') + R(143, y - 112, 94, 54, kr) + P(`M136 ${y - 112}Q140 ${y - 128} 190 ${y - 130}Q240 ${y - 128} 244 ${y - 112}Z`, '#F7E9CC') + P(`M190 ${y - 130}Q240 ${y - 128} 244 ${y - 112}H200Z`, '#C9A79A', 'opacity=".6"') + R(136, y - 113, 108, 4, '#8E1F2E');
      o += R(160, y - 126, 60, 11, '#2A1B32', 2) + `<text x="190" y="${y - 118}" text-anchor="middle" font-family="Onest,sans-serif" font-size="6.600" font-weight="700" fill="#FFE08A" letter-spacing=".3">TÜNEL TAKSİM</text>`;
      for (const [x, w] of [[149, 24], [176, 28], [207, 24]]) o += R(x, y - 106, w, 42, '#F7E9CC', 3) + R(x + 2, y - 104, w - 4, 38, '#4A3A6A', 2) + P(`M${x + 2} ${y - 66}V${y - 88}L${x + w - 2} ${y - 104}V${y - 84}Z`, '#FFD98A', 'opacity=".55"');
      o += C(190, y - 88, 5, '#F2C7A2') + P(`M181 ${y - 66}Q181 ${y - 82} 190 ${y - 82}Q199 ${y - 82} 199 ${y - 66}Z`, '#26304F') + P(`M184.500 ${y - 90}Q190 ${y - 97} 195.500 ${y - 90}Z`, '#26304F');
      o += C(190, y - 38, 9, '#F7E9CC') + C(190, y - 38, 6.500, '#FFF6D0') + cizgi(`M150 ${y - 50}H178M202 ${y - 50}H230M150 ${y - 20}H230`, '#F2C14E', 1.4, 0.9) + [156, 224].map((x) => C(x, y - 34, 3.600, '#FFE08A')).join('') + R(132, y - 20, 10, 6, '#2A1B32', 2) + R(238, y - 20, 10, 6, '#2A1B32', 2) + R(150, y - 10, 80, 5, '#5A3A4A', 1);
      o += cizgi(`M190 ${y - 130}V${y - 142}M176 ${y - 142}H204M182 ${y - 130}L176 ${y - 142}M198 ${y - 130}L204 ${y - 142}`, '#2A1B32', 1.8);
      return o + kisi(92, 520, 42, '#2F6FB0') + kisi(112, 516, 39, '#E8B04A') + kisi(290, 522, 42, '#C8402B') + kisi(314, 512, 30, '#3FA39A') + marti(150, 176, 8, '#FFE9D0') + marti(232, 158, 6, '#FFE9D0');
    } },
  };
};
