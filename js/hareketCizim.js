// Ev antrenmanı hareket çizimleri (Tur 2): mankenle aynı dilde dolgulu yan siluet, iki poz (başlangıç / bitiş),
// aralarında 1,2 sn'lik yumuşak geçiş. Çalışan kas bölgesi mercan; sandalye, duvar, basamak tek renk ince çizgi.
// Siluet eklem açılarından ileri kinematikle kurulur: uzuvlar sivrilen kapsüller, gövde karın ve kalça dolgunluğu olan
// yumuşak bir profil. Her şekil her karede aynı komut yapısında bir yol (path): geçiş açılarla ara karelere bölünür
// (uzuv boyu kısalmaz) ve SVG SMIL ile oynar. JavaScript döngüsü yok; ekran yeniden çizilse de çalışır.
// Animasyonları azalt açıkken başlangıç ve bitiş yan yana durur.

const BOY = { govde: 25, boyun: 8.5, kol: 14, onkol: 13, uyluk: 19, baldir: 18, ayak: 7 };
// Uzuv genişliği: [başta, sonda] (tam genişlik)
const EN = { kol: [7.6, 6], onkol: [6, 4.4], uyluk: [13, 8.4], baldir: [8.4, 5.2], ayak: [4.8, 3.2], boyun: [6, 5.4] };
const BAS_R = 6.4;
const EL_R = 2.7;
// Gövde profili (kalça 0 → omuz 1): önde ve arkada eksenden uzaklık. Kilolu, yeni başlayan bir yetişkin.
const PROFIL_T = [-0.1, 0.08, 0.28, 0.45, 0.62, 0.8, 0.95, 1.06];
const ON = [5.2, 7.4, 9.6, 10, 9, 8.4, 6.6, 3.6];
const ARKA = [6.8, 8.4, 7.2, 6.3, 6.2, 6.8, 6.4, 3.6];
const SURE = 3.2; // sn: 0,4 bekle, 1,2 geçiş, 0,4 bekle, 1,2 dönüş
const ARA = 8; // geçiş başına ara kare

const yon = (a) => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
const topla = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l];
const f = (n) => String(Math.round(n * 10) / 10);
const nk = (p) => `${f(p[0])} ${f(p[1])}`;

// Pozlar: mutlak açılar (derece; 0 sağ, 90 aşağı, SVG ekseni). 2 ile biten uzak taraftır (yoksa yakınla aynı).
// sabit: [eklem, x, y] — bu eklem o noktaya oturtulur (ör. ayak yerde). kas: mercan bölgeler.
// el / el2: [x, y] — el bu noktada kalır (duvar, tezgâh): kol ve ön kol iki eklemli IK ile çözülür, bukum ±1 dirsek yönü.
// olcek: ayakta duran hareketlerde siluet 80 birimlik çerçeveye sığsın diye küçültme (sabit eklem çevresinde).
export const HAREKET_POZ = {
  'duvar-sinav': {
    nesne: '<path d="M104 6v68"/>', kas: ['gogus', 'kol', 'onkol', 'kol2', 'onkol2'],
    a: { govde: -60, bas: -64, uyluk: 117, baldir: 117, ayak: 0, sabit: ['ayak', 46, 72], el: [100.5, 26], el2: [100.5, 29], bukum: 1 },
    b: { govde: -45, bas: -48, uyluk: 133, baldir: 133, ayak: -8, sabit: ['ayak', 46, 72], el: [100.5, 26], el2: [100.5, 29], bukum: 1 },
  },
  'tezgah-sinav': {
    nesne: '<path d="M82 44h34M86 44v30M112 44v30"/>', kas: ['gogus', 'kol', 'onkol', 'kol2', 'onkol2'],
    a: { govde: -30, bas: -32, uyluk: 150, baldir: 150, ayak: -18, sabit: ['ayak', 22, 72], el: [92, 41.2], el2: [94, 41.2], bukum: 1 },
    b: { govde: -16, bas: -18, uyluk: 164, baldir: 164, ayak: -30, sabit: ['ayak', 22, 72], el: [92, 41.2], el2: [94, 41.2], bukum: 1 },
  },
  'otur-kalk': {
    nesne: '<path d="M22 50h26M24 50v24M46 50v24M22 50V24"/>', kas: ['uyluk', 'uyluk2', 'kalca'], olcek: 0.86,
    a: { govde: -70, bas: -78, kol: 10, onkol: -4, uyluk: 4, baldir: 92, ayak: 0, sabit: ['ayak', 62, 72] },
    b: { govde: -88, bas: -90, kol: 4, onkol: -6, uyluk: 92, baldir: 90, ayak: 0, sabit: ['ayak', 62, 72] },
  },
  'kalca-kopru': {
    nesne: '<path d="M6 75h108"/>', kas: ['kalca', 'uyluk', 'uyluk2'],
    a: { govde: 182, bas: 180, kol: 12, onkol: 0, kol2: 14, onkol2: 2, uyluk: -48, baldir: 62, ayak: 0, sabit: ['ayak', 86, 72] },
    b: { govde: 158, bas: 168, kol: 34, onkol: 2, kol2: 36, onkol2: 4, uyluk: -12, baldir: 78, ayak: 0, sabit: ['ayak', 86, 72] },
  },
  'tek-kol-cekis': {
    nesne: '<path d="M78 48h26M80 48v26M102 48v26"/>', kas: ['sirt', 'kol', 'onkol'], canta: true,
    a: { govde: -12, bas: -16, kol: 92, onkol: 90, uyluk: 98, baldir: 84, ayak: 0, uyluk2: 82, baldir2: 100, ayak2: 0, sabit: ['ayak', 40, 72], el2: [84, 46.6], bukum: -1 },
    b: { govde: -12, bas: -16, kol: 196, onkol: 98, uyluk: 98, baldir: 84, ayak: 0, uyluk2: 82, baldir2: 100, ayak2: 0, sabit: ['ayak', 40, 72], el2: [84, 46.6], bukum: -1 },
  },
  'duvar-plank': {
    nesne: '<path d="M104 6v68"/>', kas: ['karin', 'gogus'], olcek: 0.92,
    a: { govde: -74, bas: -76, uyluk: 104, baldir: 100, ayak: 0, sabit: ['ayak', 66, 72], el: [100.5, 22], el2: [100.5, 25], bukum: 1 },
    b: { govde: -43, bas: -46, uyluk: 137, baldir: 137, ayak: -14, sabit: ['ayak', 40, 72], el: [100.5, 26], el2: [100.5, 29], bukum: 1 },
  },
  'basamak': {
    nesne: '<path d="M56 64h40v10M56 64v10"/>', kas: ['uyluk', 'baldir', 'kalca'], olcek: 0.8,
    a: { govde: -82, bas: -86, kol: 100, onkol: 96, kol2: 80, onkol2: 84, uyluk: 8, baldir: 104, ayak: 0, uyluk2: 100, baldir2: 96, ayak2: 0, sabit: ['ayak', 66, 63] },
    b: { govde: -90, bas: -90, kol: 82, onkol: 86, kol2: 98, onkol2: 94, uyluk: 92, baldir: 90, ayak: 0, uyluk2: 120, baldir2: 70, ayak2: 10, sabit: ['ayak', 66, 63] },
  },
  'superman': {
    nesne: '<path d="M6 75h108"/>', kas: ['sirt', 'kalca'],
    a: { govde: 0, bas: 0, kol: 2, onkol: 0, kol2: 2, onkol2: 0, uyluk: 180, baldir: 180, ayak: 92, uyluk2: 180, baldir2: 180, ayak2: 92, sabit: ['kalca', 50, 66] },
    b: { govde: -5, bas: -16, kol: -24, onkol: -20, kol2: 2, onkol2: 0, uyluk: 180, baldir: 180, ayak: 92, uyluk2: 193, baldir2: 196, ayak2: 102, sabit: ['kalca', 50, 66] },
  },
};

// İleri kinematik: açılar → eklem noktaları (sabit eklem yerine oturtulur)
export function eklemler(p) {
  const J = { kalca: [0, 0] };
  const dg = yon(p.govde);
  J.omuz = topla(J.kalca, dg, BOY.govde);
  J.bas = topla(J.omuz, yon(p.bas ?? p.govde), BOY.boyun);
  for (const s of ['', '2']) {
    J['dirsek' + s] = topla(J.omuz, yon(p['kol' + s] ?? p.kol), BOY.kol);
    J['el' + s] = topla(J['dirsek' + s], yon(p['onkol' + s] ?? p.onkol), BOY.onkol);
    J['diz' + s] = topla(J.kalca, yon(p['uyluk' + s] ?? p.uyluk), BOY.uyluk);
    J['ayak' + s] = topla(J['diz' + s], yon(p['baldir' + s] ?? p.baldir), BOY.baldir);
    J['uc' + s] = topla(J['ayak' + s], yon(p['ayak' + s] ?? p.ayak), BOY.ayak);
  }
  const [ad, x, y] = p.sabit;
  const o = p.olcek || 1;
  const dx = x - J[ad][0] * o, dy = y - J[ad][1] * o;
  for (const k of Object.keys(J)) J[k] = [J[k][0] * o + dx, J[k][1] * o + dy];
  // El hedefi: omuzdan iki eklemli IK (dirsek bukum yönünde)
  for (const s of ['', '2']) {
    const T = p['el' + s];
    if (!T) continue;
    const a = BOY.kol * o, b = BOY.onkol * o, S = J.omuz;
    const d = Math.min(a + b - 0.01, Math.max(Math.abs(a - b) + 0.01, Math.hypot(T[0] - S[0], T[1] - S[1])));
    const th = Math.atan2(T[1] - S[1], T[0] - S[0]);
    const al = Math.acos((a * a + d * d - b * b) / (2 * a * d)) * (p.bukum || 1);
    J['dirsek' + s] = [S[0] + Math.cos(th + al) * a, S[1] + Math.sin(th + al) * a];
    J['el' + s] = [S[0] + Math.cos(th) * d, S[1] + Math.sin(th) * d];
  }
  J.dg = dg;
  J.o = o;
  return J;
}

// Açıları kısa yoldan ara değerle
function araPoz(a, b, t) {
  const p = { sabit: [a.sabit[0], a.sabit[1] + (b.sabit[1] - a.sabit[1]) * t, a.sabit[2] + (b.sabit[2] - a.sabit[2]) * t], olcek: a.olcek, bukum: a.bukum };
  for (const k of ['el', 'el2']) if (a[k] && b[k]) p[k] = [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t];
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (['sabit', 'olcek', 'bukum', 'el', 'el2'].includes(k)) continue;
    const va = a[k] ?? a[k.replace('2', '')], vb = b[k] ?? b[k.replace('2', '')];
    const d = ((vb - va + 540) % 360) - 180;
    p[k] = va + d * t;
  }
  return p;
}

// ---------- şekiller (her biri sabit yapıda bir yol)
// Sivrilen kapsül: p'de r0, q'da r1 yarıçap; iki ucu yarım daire
function kapsul(p, q, r0, r1) {
  let u = [q[0] - p[0], q[1] - p[1]];
  const L = Math.hypot(u[0], u[1]) || 1e-6;
  u = [u[0] / L, u[1] / L];
  const v = [-u[1], u[0]];
  const a = topla(p, v, r0), b = topla(q, v, r1), c = topla(q, v, -r1), d = topla(p, v, -r0);
  return `M${nk(a)}L${nk(b)}A${f(r1)} ${f(r1)} 0 0 0 ${nk(c)}L${nk(d)}A${f(r0)} ${f(r0)} 0 0 0 ${nk(a)}Z`;
}
const daire = (c, r) => `M${f(c[0] - r)} ${f(c[1])}A${f(r)} ${f(r)} 0 1 0 ${f(c[0] + r)} ${f(c[1])}A${f(r)} ${f(r)} 0 1 0 ${f(c[0] - r)} ${f(c[1])}Z`;

// Kapalı Catmull-Rom → kübik Bézier (nokta sayısı sabit olduğu sürece yol yapısı sabit)
function yumusakKapali(P) {
  const n = P.length;
  let d = `M${nk(P[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${nk(c1)} ${nk(c2)} ${nk(p2)}`;
  }
  return d + 'Z';
}

function govdeSekil(J) {
  const n = [-J.dg[1], J.dg[0]]; // gövdenin önü (yüzün baktığı yan)
  const ek = (t) => [J.kalca[0] + (J.omuz[0] - J.kalca[0]) * t, J.kalca[1] + (J.omuz[1] - J.kalca[1]) * t];
  const nokta = (t, o) => topla(ek(t), n, o * J.o); // profil genişlikleri de ölçeklenir
  const ara = (dizi, t) => { // profilde t'ye karşılık genişlik
    for (let i = 1; i < PROFIL_T.length; i++) if (t <= PROFIL_T[i]) { const k = (t - PROFIL_T[i - 1]) / (PROFIL_T[i] - PROFIL_T[i - 1]); return dizi[i - 1] + (dizi[i] - dizi[i - 1]) * k; }
    return dizi.at(-1);
  };
  const dis = [...PROFIL_T.map((t, i) => nokta(t, ON[i])), ...PROFIL_T.map((t, i) => nokta(t, -ARKA[i])).reverse()];
  // Kas bölgesi: profilin t0–t1 arasında, önde (+1) ya da arkada (−1), kenardan içe
  const bolge = (t0, t1, yan) => {
    const ts = [0, 0.25, 0.5, 0.75, 1].map((k) => t0 + (t1 - t0) * k);
    const kenar = ts.map((t) => nokta(t, yan * ((yan > 0 ? ara(ON, t) : ara(ARKA, t)) - 1.3)));
    const ic = [...ts].reverse().map((t) => nokta(t, yan * 1.2));
    return yumusakKapali([...kenar, ...ic]);
  };
  return {
    govde: yumusakKapali(dis),
    gogus: bolge(0.6, 0.94, 1), karin: bolge(0.16, 0.56, 1), kalca: bolge(-0.06, 0.32, -1), sirt: bolge(0.42, 0.98, -1),
    boyunKok: ek(0.98),
  };
}

// Bir karedeki öğeler: [sınıf, yol]. Sıra = çizim sırası (uzak taraf önce).
function ogeler(J, kas) {
  const g = govdeSekil(J);
  const o = J.o;
  const uzuv = (ad, a, b, s = '') => {
    const [w0, w1] = EN[ad].map((w) => w * o);
    const sinif = s ? 'hc-ten uzak' : 'hc-ten';
    const sk = s ? 'hc-kas uzak' : 'hc-kas';
    // Çalışan kas: uzvun içinde biraz daha dar ikinci kapsül (kenarı ten rengi kalır)
    return [[sinif, kapsul(J[a], J[b], w0 / 2, w1 / 2)], [`${sk}${kas.includes(ad + s) ? '' : ' gizli'}`, kapsul(J[a], J[b], w0 * 0.36, w1 * 0.3)]];
  };
  const bolgeKas = (ad) => [`hc-kas${kas.includes(ad) ? '' : ' gizli'}`, g[ad]];
  return [
    ...uzuv('uyluk', 'kalca', 'diz2', '2'), ...uzuv('baldir', 'diz2', 'ayak2', '2'), ...uzuv('ayak', 'ayak2', 'uc2', '2'),
    ...uzuv('kol', 'omuz', 'dirsek2', '2'), ...uzuv('onkol', 'dirsek2', 'el2', '2'), ['hc-ten uzak', daire(J.el2, EL_R * o)],
    ['hc-ten', g.govde], bolgeKas('kalca'), bolgeKas('karin'), bolgeKas('gogus'), bolgeKas('sirt'),
    ['hc-ten', kapsul(g.boyunKok, J.bas, (EN.boyun[0] / 2) * o, (EN.boyun[1] / 2) * o)], ['hc-ten', daire(J.bas, BAS_R * o)],
    ...uzuv('uyluk', 'kalca', 'diz'), ...uzuv('baldir', 'diz', 'ayak'), ...uzuv('ayak', 'ayak', 'uc'),
    ...uzuv('kol', 'omuz', 'dirsek'), ...uzuv('onkol', 'dirsek', 'el'), ['hc-ten', daire(J.el, EL_R * o)],
  ];
}

const canta = (el) => { const x = el[0] - 5, y = el[1] + 1.4; return `M${f(x)} ${f(y)}h10v9h-10Z`; };

function kareler(h) {
  const t = [], zaman = [];
  const ekle = (p, z) => { t.push(eklemler({ olcek: h.olcek, ...p })); zaman.push(z); };
  const yumusak = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
  const bek = 0.4 / SURE, gec = 1.2 / SURE;
  ekle(h.a, 0);
  ekle(h.a, bek);
  const A = { olcek: h.olcek, ...h.a }, B = { olcek: h.olcek, ...h.b };
  for (let i = 1; i <= ARA; i++) ekle(araPoz(A, B, yumusak(i / ARA)), bek + (gec * i) / ARA);
  ekle(h.b, 2 * bek + gec);
  for (let i = 1; i <= ARA; i++) ekle(araPoz(B, A, yumusak(i / ARA)), 2 * bek + gec + (gec * i) / ARA);
  return { t, zaman: zaman.map((z, i, l) => (i === l.length - 1 ? '1' : String(Math.round(Math.min(1, z) * 1000) / 1000))).join(';') };
}

const yol = (sinif, d, degerler, kz) => `<path class="${sinif}" d="${d}">${degerler ? `<animate attributeName="d" dur="${SURE}s" repeatCount="indefinite" keyTimes="${kz}" values="${degerler}"/>` : ''}</path>`;
const svgKur = (id, cls, ic) => `<svg class="hareket-cizim hc ${cls}" viewBox="0 0 120 80" aria-hidden="true" data-hareket="${id}"><g class="hc-nesne">${HAREKET_POZ[id].nesne}</g>${ic}</svg>`;

// Tek poz (durağan) çizim
export function hareketPozSvg(id, poz = 'a', cls = '') {
  const h = HAREKET_POZ[id];
  if (!h) return '';
  const J = eklemler({ olcek: h.olcek, ...h[poz] });
  return svgKur(id, cls, ogeler(J, h.kas).map(([s, d]) => yol(s, d)).join('') + (h.canta ? yol('hc-canta', canta(J.el)) : ''));
}

const azHareket = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Canlı çizim: iki poz arasında gidip gelen siluet. Animasyonları azalt açıksa başlangıç ve bitiş yan yana.
export function hareketSvg(id, cls = '') {
  const h = HAREKET_POZ[id];
  if (!h) return '';
  if (azHareket()) return `<span class="hc-cift ${cls}">${hareketPozSvg(id, 'a')}${hareketPozSvg(id, 'b')}</span>`;
  const { t, zaman } = kareler(h);
  const listeler = t.map((J) => ogeler(J, h.kas));
  const ic = listeler[0].map(([s, d], i) => yol(s, d, listeler.map((l) => l[i][1]).join(';'), zaman)).join('');
  const ct = h.canta ? yol('hc-canta', canta(t[0].el), t.map((J) => canta(J.el)).join(';'), zaman) : '';
  return svgKur(id, cls, ic + ct);
}
