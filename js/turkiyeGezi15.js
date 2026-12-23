// Burdur gezi yerleri (Salda Gölü, Kibyra). Kendi çizimimiz, SVG.
export const yerler = ({ lg, n1, R, C, P, rastgele, sirt, cizgi, E, golge, kisi, marti }) => {
  const no = (x, y) => `M${n1(x)} ${n1(y)}h.1`;
  return {
    // Salda Gölü: bembeyaz magnezit kıyı dilleri, kıyıda süt beyazından açıkta laciverte dönen su, beyaz adacıklar, karaçamlar
    'saldagolu': { ust: 330, yakin: 760, uzaksiz: 1, ortasiz: 1, ciz: (T, D, gx) => {
      const r = rastgele(63); let o = '';
      // karşı kıyının dağları, çıplak yamaç ve çam kuşağı
      o += P('M-10 404V356Q20 338 52 348Q84 318 128 330Q160 312 196 326Q236 300 280 318Q318 306 346 326Q370 324 390 338V404Z', '#A9CBD2') + P('M52 348Q84 318 128 330Q112 344 120 364Q88 356 66 378Q64 358 52 348ZM196 326Q236 300 280 318Q258 330 264 354Q232 342 210 368Q212 340 196 326Z', '#86B3C2', 'opacity=".55"');
      o += P('M-10 404V376Q40 356 88 366Q132 350 176 368Q230 356 276 370Q330 352 390 368V404Z', '#A8B48C') + P('M88 366Q132 350 176 368Q150 374 152 392H104Q100 376 88 366ZM276 370Q330 352 390 368V380Q340 372 320 394H286Q288 378 276 370Z', '#7F9A78', 'opacity=".7"');
      let k1 = '', k2 = ''; for (let i = 0; i < 74; i++) { const x = i * 5.300 - 6 + r() * 3, h = 7 + r() * 8 + Math.sin(i / 7) * 3, y = 401; k1 += `M${n1(x - 3.500)} ${y}L${n1(x)} ${n1(y - h)}L${n1(x + 3.500)} ${y}Z`; if (i % 2) k2 += `M${n1(x)} ${y}V${n1(y - h)}L${n1(x + 3.500)} ${y}Z`; }
      o += P(k1, '#3E8A66') + P(k2, '#22604E', 'opacity=".7"') + R(-10, 399.500, 400, 3.200, '#F4F8EC');
      // su: açıkta lacivert, kıyıda süt beyazı
      o += P('M-10 402H390V620H-10Z', lg(D, [[0, '#12589E'], [0.07, '#1A78BC'], [0.15, '#1FA6CC'], [0.25, '#45CFD2'], [0.36, '#A2EEDF'], [0.46, '#DDF9EE'], [1, '#EFFBF4']]));
      o += P('M-10 414Q70 408 150 413T300 412T390 415V421Q300 417 210 421T-10 421Z', '#0E4A8E', 'opacity=".28"') + P('M-10 436Q60 428 130 434Q210 442 270 434T390 436V446Q320 442 262 448Q180 456 118 446Q50 440 -10 448Z', '#1FB4CC', 'opacity=".4"');
      let d1 = '', d2 = '', d3 = ''; for (let i = 0; i < 46; i++) { const k = r(), y = 405 + k * 62, w = 6 + k * 24; d1 += `M${n1(r() * 380)} ${n1(y)}h${n1(w)}`; if (i % 2) d2 += `M${n1(gx + (r() - 0.5) * (40 + k * 110))} ${n1(y)}h${n1(w * 0.8)}`; } for (let i = 0; i < 16; i++) d3 += `M${n1(r() * 360)} ${n1(462 + r() * 26)}q8 -3 16 0t16 0`; o += cizgi(d1, '#fff', 1.100, 0.34) + cizgi(d2, '#FFFBE0', 1.700, 0.7) + cizgi(d3, '#fff', 1.300, 0.75);
      // adacıklar: yumrulu, kar beyazı
      const ada = (x, y, w, h, t) => { const q = rastgele(t), l = []; for (let i = 0; i <= 9; i++) { const k = i / 9; l.push([x - w / 2 + w * k, y - h * Math.sin(Math.PI * k) ** 0.6 * (0.75 + q() * 0.45)]); } let d = `M${n1(x - w / 2)} ${y}`; for (let i = 1; i <= 9; i++) d += `Q${n1((l[i - 1][0] + l[i][0]) / 2)} ${n1(Math.min(l[i - 1][1], l[i][1]) - h * 0.26)} ${n1(l[i][0])} ${n1(i === 9 ? y : l[i][1])}`; let c = ''; for (let i = 0; i < w / 4; i++) c += `M${n1(x + (q() - 0.4) * w * 0.8)} ${n1(y - q() * h * 0.6)}q2 -1.600 4 0`; return E(x, y + h * 0.3, w * 0.66, h * 0.5, '#E4FBF2', 'opacity=".75"') + P(d + 'Z', lg(D, [[0, '#FFFFFF'], [0.6, '#F1F6F2'], [1, '#BFD3D6']], [0, 0, 1, 0.5])) + cizgi(c, '#9DBCC4', 1, 0.7) + cizgi(`M${n1(x - w * 0.42)} ${n1(y + h * 0.5)}h${n1(w * 0.7)}M${n1(x - w * 0.2)} ${n1(y + h * 0.9)}h${n1(w * 0.5)}`, '#fff', 1.300, 0.7); };
      o += ada(132, 424, 30, 5, 3) + ada(168, 429, 44, 8, 5) + ada(214, 425, 22, 4, 7) + ada(110, 437, 40, 8, 9) + ada(196, 442, 34, 7, 12) + ada(66, 428, 24, 4, 14) + ada(262, 429, 26, 5, 21);
      // sağdan uzanan beyaz burun
      const by = lg(D, [[0, '#FFFFFF'], [0.5, '#F6F6EE'], [1, '#D8DDD4']]);
      o += cizgi('M392 440Q340 436 300 446Q270 452 246 462Q300 464 344 474Q372 482 392 486', '#C9F6EA', 13, 0.85) + cizgi('M392 440Q340 436 300 446Q270 452 246 462Q300 464 344 474Q372 482 392 486', '#FFFFFF', 4, 0.9) + P('M392 438Q340 434 300 444Q268 450 246 461Q300 463 346 473Q374 480 392 484Z', by) + cizgi('M286 452Q320 446 356 448M300 458Q340 456 376 462M330 467Q356 468 384 474', '#BCC9C4', 1.200, 0.8);
      // öndeki koy: dalga izli beyaz kıyı
      const ky = 'M-10 470Q24 462 60 474Q104 490 156 490Q214 488 262 494Q312 502 390 498'; o += cizgi(ky, '#B4F2E4', 22, 0.6) + cizgi(ky, '#E9FCF4', 11, 0.95) + cizgi(ky.replace('470Q24 462', '466Q24 458'), '#fff', 2, 0.9) + P(ky + 'V850H-10Z', lg(D, [[0, '#FFFFFF'], [0.14, '#F6F5EC'], [0.22, '#DDE3DE'], [0.34, '#6E93A0'], [0.6, '#0A1E2C']]));
      let i1 = '', i2 = ''; for (let i = 0; i < 9; i++) { const y = 502 + i * 7.500; i1 += `M${n1(-6 + r() * 20)} ${n1(y - 16 + i)}Q60 ${n1(y - 8)} ${n1(120 + r() * 20)} ${n1(y)}T250 ${n1(y + 3)}T${n1(340 + r() * 40)} ${n1(y + 4)}`; } for (let i = 0; i < 60; i++) { const x = r() * 380, y = 500 + r() * 60; i2 += no(x, y); } o += cizgi(i1, '#A9BCBE', 1.300, 0.42) + cizgi(i2, '#fff', 3, 0.75) + cizgi(i2.replace(/M([\d.]+) ([\d.]+)/g, (m, a, b) => `M${a} ${n1(+b + 1.600)}`), '#8FA8AE', 1.600, 0.5);
      // ayak izleri
      let ay = ''; for (let i = 0; i < 13; i++) ay += `M${n1(152 - i * 4 + (i % 2) * 4)} ${n1(510 + i * 4.200)}l1.500 2.400`; o += cizgi(ay, '#8FA8AE', 2, 0.65);
      // karaçam: pul pul kabuk, kat kat yassı tepeler
      const cam = (x, y, h, e, t) => { const q = rastgele(t), w = h * 0.045; let g = golge(x + h * 0.08, y + 1, h * 0.2, h * 0.022, 0.25) + P(`M${n1(x - w)} ${y}Q${n1(x - w * 0.5 + e * h * 0.02)} ${n1(y - h * 0.5)} ${n1(x + e * h * 0.05)} ${n1(y - h * 0.9)}L${n1(x + e * h * 0.05 + w * 0.5)} ${n1(y - h * 0.9)}Q${n1(x + w * 0.9 + e * h * 0.02)} ${n1(y - h * 0.5)} ${n1(x + w * 1.1)} ${y}Z`, '#8E5E48') + P(`M${n1(x + w * 0.2)} ${y}Q${n1(x + w * 0.4)} ${n1(y - h * 0.5)} ${n1(x + e * h * 0.05 + w * 0.3)} ${n1(y - h * 0.9)}Q${n1(x + w)} ${n1(y - h * 0.5)} ${n1(x + w * 1.1)} ${y}Z`, '#4E3238', 'opacity=".6"'); const kat = [[0.4, -0.2, 0.17], [0.46, 0.2, 0.16], [0.56, -0.15, 0.2], [0.6, 0.17, 0.19], [0.7, -0.1, 0.2], [0.75, 0.12, 0.17], [0.85, -0.03, 0.17], [0.94, 0.03, 0.11]]; let da = '', a = '', b = '', c = ''; for (const [m, k, s] of kat) { const X = x + k * h + e * h * 0.05 * m, Y = y - m * h, S = s * h; da += `M${n1(x + e * h * 0.05 * m)} ${n1(Y + S * 0.5)}L${n1(X)} ${n1(Y + S * 0.1)}`; for (const [p, v] of [[-0.62, 0.06], [-0.2, -0.12], [0.24, -0.1], [0.64, 0.08]]) { a += no(X + p * S, Y + v * S + S * 0.1); b += no(X + p * S * 0.95 - S * 0.05, Y + v * S - S * 0.08); } for (let i = 0; i < 9; i++) { const u = (q() - 0.5) * 1.7; c += `M${n1(X + u * S)} ${n1(Y - S * 0.12 + q() * S * 0.2)}l${n1(-S * 0.07)} ${n1(-S * 0.14)}m${n1(S * 0.07)} ${n1(S * 0.14)}l${n1(S * 0.08)} ${n1(-S * 0.12)}`; } } return g + cizgi(da, '#6B4238', w * 0.8) + cizgi(a, '#1D5A48', h * 0.088) + cizgi(b, '#358464', h * 0.066) + cizgi(c, '#8CC98A', Math.max(0.7, h * 0.008), 0.85); };
      o += cam(352, 452, 76, 1, 5) + cam(376, 456, 92, -1, 6) + cam(322, 450, 54, -1, 8);
      o += cam(32, 494, 218, 1, 11) + cam(-6, 500, 176, 1, 12);
      // çam dibinde kuru ot ve kozalak
      let ot = ''; for (let i = 0; i < 34; i++) { const x = -6 + r() * 66, y = 492 + r() * 12; ot += `M${n1(x)} ${n1(y)}l${n1((r() - 0.5) * 6)} ${n1(-4 - r() * 5)}`; } o += cizgi(ot, '#8FA85E', 1.200, 0.9) + E(54, 503, 3.600, 2.500, '#7A4A34') + E(64, 507, 3, 2.200, '#7A4A34');
      // gezenler, kıyıda sehpalı fotoğrafçı, kürekli küçük tekne
      o += kisi(158, 508, 27, '#FFFFFF', '#3E6A9E') + kisi(171, 509, 28, '#E8604A', '#2B3A6A') + kisi(108, 521, 20, '#F2B83E', '#3FA39A') + cizgi('M238 508L243 493L248 508M243 493V507', '#2B2A4A', 1.300) + R(239, 488.500, 8, 5.500, '#2B2A4A', 1) + kisi(254, 509, 27, '#3FA39A', '#5A4A7E') + kisi(300, 455, 11, '#E8604A') + kisi(307, 455.500, 11, '#2F6FB0') + kisi(340, 470, 14, '#F2B83E');
      o += P('M250 420H274L270 424.500H254Z', '#E8604A') + P('M250 420H274L273 421.500H251Z', '#fff') + kisi(262, 421, 10, '#2F6FB0') + cizgi('M256 415L246 424M268 415L279 423', '#8E5A3C', 1) + cizgi('M242 427h38', '#fff', 1.200, 0.6);
      return o + marti(236, 372, 6) + marti(250, 364, 5) + marti(222, 362, 4);
    } },
    // Kibyra: odeonun üst sıralarından orkestraya bakış; renkli mermer levhadan Medusa döşemesi, yarım daire basamaklar
    'kibyra': { ust: 330, yakin: 760, uzaksiz: 1, ortasiz: 1, ciz: (T, D) => {
      const r = rastgele(71), X = 190, Y = 432, K = 0.9; let o = '';
      // Gölhisar ovası ve dağlar
      o += P('M-10 330V262L34 240L70 256L112 226L150 246L196 220L236 244L280 226L322 250L356 236L390 252V330Z', '#B86A84') + P('M112 226L150 246L140 262L122 250L104 270L92 246ZM196 220L236 244L222 256L204 244L184 262L172 238ZM280 226L322 250L306 262L288 246L268 256Z', '#8E4C74', 'opacity=".6"') + P(sirt(272, 6, 8, 46, 360), '#9A5474');
      // nokta: açı (derece; 0 sağ, 90 yukarı) ve yarıçap
      const n = (a, q) => [X + Math.cos((a * Math.PI) / 180) * q, Y - Math.sin((a * Math.PI) / 180) * q * K], s = (a, q) => n(a, q).map(n1).join(' '), yay = (q, a0 = 196, a1 = -16) => `M${s(a0, q)}A${n1(q)} ${n1(q * K)} 0 1 1 ${s(a1, q)}`;
      o += P('M-10 306Q90 296 190 300T390 304V520H-10Z', lg(D, [[0, '#9A5474'], [0.5, '#B46A7A'], [0.85, '#D99684'], [1, '#C27A7C']])); let tz = ''; for (let i = 0; i < 40; i++) tz += `M${n1(r() < 0.5 ? r() * 90 - 6 : 290 + r() * 90)} ${n1(462 + r() * 46)}h${n1(5 + r() * 14)}`; o += cizgi(tz, '#8E4A66', 1.300, 0.5);
      // dış duvar ve sırtın arkasındaki ağaçlar
      let ag = ''; for (const x of [18, 38, 330, 352, 372]) ag += no(x, 292 + (x % 5)); o += cizgi(ag, '#5B2A54', 30) + cizgi(ag.replace(/M([\d.]+) ([\d.]+)/g, (m, a, b) => `M${n1(+a - 3)} ${n1(+b - 4)}`), '#7E3E64', 20);
      o += `<path d="${yay(196)}L${s(-16, 90)}L${s(196, 90)}Z" fill="${lg(D, [[0, '#F9CDA4'], [0.45, '#D99684'], [1, '#8E5070']], [0, 0, 1, 0.25])}"/>`;
      // üst duvar, yer yer yıkık
      let bl = '', bl2 = ''; for (let a = 194; a > -14; a -= 5.400) { const h = [13, 13, 9, 15, 6, 13, 3, 14][Math.floor(r() * 8)], q = `M${s(a, 194)}L${s(a, 196 + h)}L${s(a - 4.900, 196 + h)}L${s(a - 4.900, 194)}Z`; a > 96 ? (bl += q) : (bl2 += q); } o += P(bl, '#F6C6A0') + P(bl2, '#A8607A') + cizgi(yay(195), '#6A3258', 1.600, 0.6);
      // oturma sıraları: ışık alan üst, gölgeli alın
      let g1 = '', g2 = '', g3 = ''; for (let q = 100; q < 192; q += 7.200) { if (q > 144 && q < 150) continue; g1 += yay(q); g2 += yay(q + 2.800); g3 += yay(q + 4.700); } o += cizgi(g2, '#7A3C60', 1.900, 0.62) + cizgi(g1, '#FFE6C2', 2, 0.85) + cizgi(g3, '#C27A7C', 1, 0.5) + cizgi(yay(147), '#B4707A', 8.500) + cizgi(yay(143), '#FFE6C2', 1.700) + cizgi(yay(151.500), '#6A3258', 1.600, 0.8);
      // ışınsal merdivenler
      let m1 = '', m2 = ''; for (const a of [172, 145, 117, 90, 63, 35, 8]) { for (let q = 98; q < 191; q += 3.600) { const w = 5.200 / q * 57; if (q > 142 && q < 152) continue; m1 += `M${s(a + w / 2, q)}L${s(a - w / 2, q)}`; } m2 += `M${s(a, 97)}L${s(a, 142)}M${s(a, 152)}L${s(a, 192)}`; } o += cizgi(m2, '#8E4A66', 8) + cizgi(m1, '#FFDDB4', 1.900);
      // kopuk bloklar ve taş derzi
      let dz = ''; for (let q = 103; q < 190; q += 7.200) for (let a = 186; a > -6; a -= 9 + r() * 8) dz += `M${s(a, q)}L${s(a, q + 4)}`; o += cizgi(dz, '#6A3258', 1, 0.5);
      let ks = ''; for (let i = 0; i < 9; i++) { const a = r() * 180, q = 156 + Math.floor(r() * 4) * 7.200; ks += `M${s(a, q)}L${s(a - 5, q)}L${s(a - 4, q + 6)}L${s(a + 1, q + 7)}Z`; } o += P(ks, '#6A3258', 'opacity=".6"');
      // orkestra: beyaz mermer zemin
      const el = (q, f, e = '') => E(X, Y, q, q * K, f, e); o += el(97, '#6A3258') + el(94, '#EBC4AC') + el(91, '#FFF0DC') + el(87, '#8E3A3E') + el(84.500, '#FFF0DC');
      // pul pul ışınlar: kırmızı, yeşil, gri, damarlı beyaz levhalar
      const renk = ['#A8403C', '#F6E4D4', '#5E8A72', '#8C8496'], yol = ['', '', '', '']; for (let k = 0; k < 6; k++) { const q0 = 47 + k * 6.100, q1 = q0 + 7.400, N = 30, w = 360 / N; for (let i = 0; i < N; i++) { const a = i * w + (k % 2) * w / 2; yol[(i + Math.floor(k / 2) + (k % 2 ? 2 : 0)) % 4] += `M${s(a - w / 2, q0)}Q${s(a - w / 2, q1 - 1.500)} ${s(a, q1)}Q${s(a + w / 2, q1 - 1.500)} ${s(a + w / 2, q0)}Z`; } } o += el(84, '#D9B8A8') + yol.map((d, i) => P(d, renk[i], 'stroke="#FFF0DC" stroke-width=".7"')).join('');
      o += el(50, '#FFF0DC') + el(47.500, '#5E8A72') + el(45, '#FFF0DC') + el(43.500, '#C9B4B8');
      // Medusa: dalgalı saç ve yılanlar, şakaklarda kanat, iri gözler
      const z = (d, f, e = '') => P(d, f, `transform="translate(${X} ${Y})" ${e}`), zc = (d, c, w, op = 1) => cizgi(d, c, w, op, `transform="translate(${X} ${Y})"`), cift = (d) => d + ' ' + d.replace(/([A-Z])([^A-Z]*)/g, (m, h, t) => { const v = t.trim().split(/[\s,]+/).filter(Boolean).map(Number); return h + v.map((q, i) => (i % 2 ? q : -q)).join(' '); });
      const sac = 'M -9 -25 Q -20 -36 -30 -26 Q -38 -17 -29 -12 M -14 -20 Q -30 -20 -35 -7 Q -37 4 -28 3 M -18 -10 Q -31 -2 -33 10 Q -32 20 -24 15 M -18 2 Q -27 12 -23 24 Q -18 31 -13 23 M -14 14 Q -17 28 -7 33 Q 0 35 -1 28 M -4 -27 Q -9 -39 -17 -36';
      o += zc(cift(sac), '#5A2A3E', 7.600) + zc(cift(sac), '#A8403C', 5.200) + zc(cift(sac), '#E88A6A', 1.400, 0.9);
      const yb = 'M -29 -12 L -23 -11 L -26 -7 Z M -28 3 L -22 3 L -26 7 Z M -24 15 L -18 14 L -21 19 Z M -13 23 L -8 21 L -9 27 Z M -17 -36 L -23 -39 L -21 -33 Z'; o += z(cift(yb), '#5E8A72');
      o += z(cift('M -8 -24 Q -16 -40 -33 -37 Q -27 -33 -27 -30 Q -22 -30 -22 -26 Q -16 -26 -15 -21 Q -11 -19 -9 -20 Z'), '#FFF6E8', 'stroke="#7A6A80" stroke-width=".9"') + zc(cift('M -11 -24 L -28 -35 M -11 -22 L -22 -29'), '#8C8496', 1);
      o += z('M0 -28C13 -28 18 -18 17.500 -5C17 10 9 25 0 26C-9 25 -17 10 -17.500 -5C-18 -18 -13 -28 0 -28Z', yan2(D)) + z('M3 -28C15 -26 18 -17 17.500 -5C17 10 9 25 1 26C9 14 12 0 10 -10C9 -18 7 -24 3 -28Z', '#B4848C', 'opacity=".55"') + z('M-17 -8Q-18 -27 0 -29Q18 -27 17 -8Q12 -20 5 -21L0 -18L-5 -21Q-12 -20 -17 -8Z', '#A8403C') + zc(cift('M -3 -23 Q -10 -23 -14 -15'), '#E88A6A', 1.200);
      o += zc(cift('M -13 -8 Q -8 -13 -2.500 -9'), '#5A2A3E', 2) + z(cift('M -13 -3 Q -8 -9 -3 -3 Q -8 0.500 -13 -3 Z'), '#FFFFFF', 'stroke="#5A2A3E" stroke-width="1"') + C(X - 7.700, Y - 3.500, 2.100, '#3E6A56') + C(X + 7.700, Y - 3.500, 2.100, '#3E6A56') + zc('M-1.500 -8Q-2 2 -3.500 6Q0 9 3.500 6', '#8E5A64', 1.300) + z('M-6.500 14Q-3 11.500 0 13Q3 11.500 6.500 14Q0 19.500 -6.500 14Z', '#A8403C') + zc('M-6.500 14Q0 15.500 6.500 14', '#5A2A3E', 0.9) + zc('M-3 21Q0 22.500 3 21', '#B4848C', 1);
      // sahne binasının alt duvarı ve kapıları
      o += P(`M-10 512L40 508L44 516H336L340 508L390 512V850H-10Z`, lg(D, [[0, '#E8A98C'], [0.1, '#A8607A'], [0.3, '#4E2656'], [1, '#170F2E']])) + R(-10, 510, 400, 4, '#FFDDB4') + P([[-6, 14], [24, 22], [60, 10], [92, 18], [290, 14], [322, 24], [360, 16]].map(([x, h], i) => `M${x} 512V${512 - h}h${i % 2 ? 12 : 9}l3 ${n1(h * 0.4)}h9V512Z`).join(''), '#D99684') + P([[-6, 14], [24, 22], [60, 10], [92, 18], [290, 14], [322, 24], [360, 16]].map(([x, h], i) => `M${x + 6} 512V${512 - h}h${i % 2 ? 6 : 3}l3 ${n1(h * 0.4)}h9V512Z`).join(''), '#7A3C60', 'opacity=".55"');
      o += [50, 120, 190, 260, 330].map((x, i) => { const w = i === 2 ? 34 : 24, h = i === 2 ? 58 : 46; return R(x - w / 2 - 5, 578 - h - 6, w + 10, h + 6, '#D99684') + R(x - w / 2 - 5, 578 - h - 6, w + 10, 4, '#FFDDB4') + R(x - w / 2, 578 - h, w, h, '#2A1640'); }).join('') + cizgi('M-10 528H28M78 528H98M142 528H164M216 528H238M282 528H308M356 528H390M-10 544H28M78 544H98M142 544H164M216 544H238M282 544H308M352 544H390', '#6A3258', 1.200, 0.6);
      // ziyaretçiler
      const kn = (a, q, h, c, k) => { const [x, y] = n(a, q); return kisi(x, y, h, c, k); };
      return o + kn(128, 147, 17, '#FFF1D8') + kn(122, 147, 17, '#2F6FB0') + kn(74, 147, 17, '#E8B04A') + kn(48, 147, 17, '#3FA39A') + kn(153, 118, 18, '#C8402B') + kn(20, 125, 18, '#FFF1D8', '#5A3A6E') + kn(100, 184, 14, '#E8604A') + kisi(120, 512, 24, '#3FA39A') + kisi(132, 512, 23, '#FFF1D8', '#7A3A5A') + kisi(262, 512, 24, '#E8B04A') + marti(84, 214, 6) + marti(98, 206, 5);
    } },
  };
  function yan2(D) { return lg(D, [[0, '#FFF9EE'], [0.55, '#FBE6D6'], [1, '#D9B0AC']], [0, 0, 1, 0.2]); }
};
