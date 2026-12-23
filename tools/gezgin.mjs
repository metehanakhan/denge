// Haritada yürüyen gezgin (özgün karakter): kadın ve erkek. Bir yürüyüş döngüsü KARE karedir; her karede bacaklar yere basan ayağa göre
// iki eklemle hesaplanır (diz öne kırılır), gövde iner kalkar, kollar karşı bacakla sallanır. Kutu 0 0 100 120, ayak yeri y = 111.
export const KARE = 20, EN = 100, BOY = 120, YER = 111;
const TAU = Math.PI * 2, f = (x) => Math.round(x * 10) / 10;
const TIP = {
  k: { ten: '#F2BE98', tenK: '#DE9F78', sac: '#4A2A24', sacA: '#6B3F33', mont: '#FF6B4C', montK: '#DC4B33', montA: '#FF8A6C', pan: '#2F3A66', panK: '#222B50', ayak: '#35BFA5', ayakK: '#239A83', taban: '#17695A', canta: '#FFC145', cantaK: '#E39A1E', atki: '#7FE0C8' },
  e: { ten: '#E9B189', tenK: '#CF9068', sac: '#2C211F', sacA: '#46342E', mont: '#2E9BD6', montK: '#1F78AE', montA: '#5BB8E8', pan: '#5A4636', panK: '#443427', ayak: '#FF8A3D', ayakK: '#D96A22', taban: '#8C3F12', canta: '#FF8A3D', cantaK: '#DB6620', atki: '#FFD166' },
};
// Bir ayağın yeri: döngünün 0–0,58'i yerde (öne basar, geriye gider), kalanı havada öne gelir
function ayak(p) {
  p = ((p % 1) + 1) % 1; const A = 13.4, S = 0.58;
  if (p < S) { const q = p / S; return { x: A - 2 * A * q, y: 0, a: q < 0.16 ? -20 * (1 - q / 0.16) : q > 0.66 ? 34 * ((q - 0.66) / 0.34) ** 1.4 : 0 }; }
  const q = (p - S) / (1 - S), e = q * q * (3 - 2 * q);
  return { x: -A + 2 * A * e, y: -8.5 * Math.sin(Math.PI * Math.min(1, q * 1.02)) ** 1.1, a: 34 * (1 - q) ** 1.6 - 20 * q ** 2 };
}
const don = (x, y, a, cx = 0, cy = 0) => { const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [cx + x * c - y * s, cy + x * s + y * c]; };
export function gezginParca(cins, t) {
  const R = TIP[cins] || TIP.e, k = cins === 'k', P = [], ek = (d, o) => P.push({ d, ...o });
  const kalk = 1.5 * Math.cos(TAU * 2 * (t - 0.04)), hx = 49, hy = 74.6 + kalk; // kalça
  const U = 16.6, D = 16.2;
  const bacak = (faz, uzak) => {
    const a = ayak(t + faz), ax = hx + a.x + 1, ay = YER - 6.2 + a.y;
    // Ayak topukla ya da burunla kalkınca bilek de kalkar
    const [bx, by] = don(-2.5, 0, a.a, ax, ay - Math.max(0, a.a) * 0.13), dx = bx - hx, dy = by - hy, m = Math.min(U + D - 0.05, Math.hypot(dx, dy)), al = Math.atan2(dy, dx), g = Math.acos(Math.max(-1, Math.min(1, (U * U + m * m - D * D) / (2 * U * m))));
    const kx = hx + U * Math.cos(al - g), ky = hy + U * Math.sin(al - g), c = uzak ? R.panK : R.pan;
    ek(`M${f(hx)} ${f(hy)}L${f(kx)} ${f(ky)}L${f(bx)} ${f(by - 1)}`, { s: c, w: 8.6 }); ek(`M${f(hx)} ${f(hy)}L${f(kx)} ${f(ky)}`, { s: c, w: 10 });
    const q = (l) => l.map(([x, y]) => don(x, y, a.a, bx, by).map(f).join(' ')), [p0, p1, p2, p3, p4, p5, p6] = q([[-5, -3.4], [4.2, -3.6], [6, -0.6], [11.4, 1.4], [11.8, 5.4], [-5.4, 5.4], [-6, 0]]);
    ek(`M${p0}L${p1}Q${p2} ${p3}Q${q([[13.4, 3.4]])[0]} ${p4}L${p5}Q${p6} ${p0}Z`, { f: uzak ? R.ayakK : R.ayak });
    ek(`M${q([[-5, 5]])[0]}L${q([[11.4, 5]])[0]}`, { s: R.taban, w: 2.2 });
  };
  const eg = 3.5, G = (x, y) => don(x, y, eg, hx, hy); // gövde hafif öne eğik
  const omuz = G(0.5, -24.5), sal = -Math.cos(TAU * (t - 0.03));
  const kol = (yon, uzak) => {
    const a1 = 90 - yon * 30 * sal, a2 = a1 - (30 + 14 * Math.max(0, yon * sal)), L1 = 12.4, L2 = 11.2, r = Math.PI / 180, ox = omuz[0] + (uzak ? 2.4 : -1.2), oy = omuz[1] + 1;
    const ex = ox + L1 * Math.cos(a1 * r), ey = oy + L1 * Math.sin(a1 * r), wx = ex + L2 * Math.cos(a2 * r), wy = ey + L2 * Math.sin(a2 * r);
    const hxx = wx + 2.2 * Math.cos(a2 * r), hyy = wy + 2.2 * Math.sin(a2 * r);
    ek(`M${f(hxx - 0.1)} ${f(hyy)}L${f(hxx)} ${f(hyy)}`, { s: uzak ? R.tenK : R.ten, w: 6.4 });
    ek(`M${f(ox)} ${f(oy)}L${f(ex)} ${f(ey)}L${f(wx)} ${f(wy)}`, { s: uzak ? R.montK : R.montA, w: 7.6 });
  };
  const nk = (l) => l.map(([x, y]) => G(x, y).map(f).join(' '));
  kol(-1, true); bacak(0.5, true);
  // Sırt çantası, gövdeden biraz geç oynar
  const cy = 0.9 * Math.cos(TAU * 2 * (t - 0.12)); const c = nk([[-6, -27 + cy], [-19, -27 + cy], [-20.5, -5 + cy], [-6, -4 + cy], [-20.8, -21 + cy], [-19, -4 + cy]]);
  ek(`M${c[0]}Q${c[1]} ${c[4]}L${c[2]}Q${c[5]} ${c[3]}Z`, { f: R.canta }); const c2 = nk([[-20.4, -13 + cy], [-10, -13 + cy], [-10, -4.4 + cy], [-19, -4.6 + cy]]); ek(`M${c2.join('L')}Z`, { f: R.cantaK });
  const mt = nk([[-17.5, -29.5 + cy], [-8, -29.5 + cy]]); ek(`M${mt[0]}L${mt[1]}`, { s: R.montA, w: 6 });
  bacak(0, false);
  // Gövde (mont)
  const b = nk([[-7.5, -27], [6.5, -27.5], [9.6, -14], [k ? 9.6 : 8.6, 1.5], [k ? -10.4 : -9, 1.5], [-10, -15]]);
  ek(`M${b[0]}Q${nk([[0, -30]])[0]} ${b[1]}Q${nk([[10.4, -22]])[0]} ${b[2]}L${b[3]}Q${nk([[0, 4]])[0]} ${b[4]}L${b[5]}Q${nk([[-10.6, -23]])[0]} ${b[0]}Z`, { f: R.mont });
  const et = nk([[-9.6, -1.6], [9, -1.6]]); ek(`M${et[0]}Q${nk([[0, 1]])[0]} ${et[1]}`, { s: R.montK, w: 2.6, uc: 'butt' });
  const kay = nk([[-3.4, -27], [-5, -9]]); ek(`M${kay[0]}Q${nk([[0.6, -17]])[0]} ${kay[1]}`, { s: R.cantaK, w: 3 });
  // Baş
  const bas = G(3.2, -39.5), bx = bas[0], by = bas[1] + 0.35 * Math.cos(TAU * 2 * (t - 0.1)), H = (x, y) => `${f(bx + x)} ${f(by + y)}`;
  const boy = nk([[1.6, -28], [2.4, -33]]); ek(`M${boy[0]}L${boy[1]}`, { s: R.tenK, w: 7 });
  const sac = Math.sin(TAU * 2 * (t - 0.2));
  if (k) { const s1 = 2.4 * sac; ek(`M${H(-9, -5)}C${H(-19, -8 + s1 * 0.3)} ${H(-25, 1 + s1)} ${H(-21.5, 14 + s1)}C${H(-19, 12 + s1 * 0.7)} ${H(-14, 8)} ${H(-9.5, 5)}Z`, { f: R.sac }); }
  ek(`M${H(-12.6, 0)}A12.6 12.8 0 1 1 ${H(12.6, 0)}A12.6 12.8 0 1 1 ${H(-12.6, 0)}Z`, { f: R.ten });
  ek(`M${H(11.6, 1)}Q${H(16, 2.6)} ${H(12, 5)}Z`, { f: R.ten });
  if (k) {
    ek(`M${H(-13.4, 5.5)}C${H(-16, -9)} ${H(-8, -16.5)} ${H(2.5, -15.5)}C${H(10, -15)} ${H(13.6, -9.5)} ${H(12.9, -3.6)}C${H(8, -4.6)} ${H(3.4, -7.4)} ${H(1.2, -9.8)}C${H(-0.4, -4.6)} ${H(-3.6, -1.4)} ${H(-6.4, 0)}C${H(-6.6, 4.6)} ${H(-9, 7.4)} ${H(-13.4, 5.5)}Z`, { f: R.sac });
    ek(`M${H(-11.4, -4.4)}L${H(-10.4, 0.6)}`, { s: R.atki, w: 3.2 });
  } else {
    ek(`M${H(-13, 4.5)}C${H(-15.4, -10)} ${H(-8, -17)} ${H(2, -16.4)}C${H(9.5, -18)} ${H(14.6, -12.6)} ${H(13, -5.4)}C${H(8.6, -8)} ${H(3, -8)} ${H(-3.4, -8.2)}C${H(-4, -4)} ${H(-5.4, -2)} ${H(-7.2, -1)}C${H(-7, 3)} ${H(-9.4, 6)} ${H(-13, 4.5)}Z`, { f: R.sac });
    ek(`M${H(-8.8, 3.6)}C${H(-7, 14.6)} ${H(3, 15.4)} ${H(8.6, 11.4)}C${H(11, 9.6)} ${H(11.6, 7.8)} ${H(11.6, 6.4)}C${H(8, 7.4)} ${H(6.4, 5.4)} ${H(3.4, 5.6)}C${H(-1, 6.4)} ${H(-4, 4.6)} ${H(-5.8, 0.4)}Z`, { f: R.sac });
  }
  ek(`M${H(-6.9, 1.6)}L${H(-6.8, 1.6)}`, { s: R.tenK, w: 4.6 }); // kulak
  ek(`M${H(6.4, -0.6)}L${H(6.4, 1.2)}`, { s: '#2A1B1E', w: 2.9 }); ek(`M${H(4.2, -5)}Q${H(6.4, -6.4)} ${H(8.8, -5.2)}`, { s: R.sac, w: 1.5 });
  ek(`M${H(5, k ? 6.2 : 8)}Q${H(7.6, k ? 8.8 : 10.4)} ${H(10, k ? 6.2 : 8)}`, { s: k ? '#B4423A' : '#F7E3D2', w: 1.7 });
  if (k) ek(`M${H(2.4, 4.6)}L${H(2.5, 4.6)}`, { s: '#F59A86', w: 4.6, o: 0.75 });
  // Atkı ve ucu
  const at = nk([[-5.6, -26.6], [7, -27.6]]), u1 = 2.6 * Math.sin(TAU * 2 * (t - 0.28)); ek(`M${nk([[-7, -26]])[0]}Q${nk([[-14, -27 + u1]])[0]} ${nk([[-21, -31 - u1]])[0]}`, { s: R.atki, w: 4 });
  ek(`M${at[0]}Q${nk([[1, -23.6]])[0]} ${at[1]}`, { s: R.atki, w: 6 });
  kol(1, false);
  return P;
}
const yaz = (p, kenar) => { const c = kenar ? '#FFFFFF' : null, w = (p.w || 0) + (kenar || 0); return `<path d="${p.d}" fill="${p.f ? c || p.f : 'none'}"${p.s || kenar ? ` stroke="${c || p.s}" stroke-width="${f(w)}" stroke-linecap="${!kenar && p.uc || 'round'}" stroke-linejoin="round"` : ''}${p.o && !kenar ? ` opacity="${p.o}"` : ''}/>`; };
/** Bir kare: önce beyaz kenarı (her il renginde okunsun), sonra kendisi */
export const gezginKare = (cins, t, kenar = 5) => { const P = gezginParca(cins, t); return (kenar ? P.map((p) => yaz(p, kenar)).join('') : '') + P.map((p) => yaz(p)).join(''); };
/** Bütün döngü yan yana tek resim: ekranda yalnız kaydırılır, her karede yeniden çizilmez */
export const gezginSerit = (cins) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${EN * KARE} ${BOY}" width="${EN * KARE}" height="${BOY}">${Array.from({ length: KARE }, (_, i) => `<svg x="${i * EN}" width="${EN}" height="${BOY}" viewBox="0 0 ${EN} ${BOY}">${gezginKare(cins, i / KARE)}</svg>`).join('')}</svg>`;
