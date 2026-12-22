// Mebran'ın karta geliş ve köşeye dönüş biçimleri (docs/tasarim/MEBRAN_ANLAT.md §Geliş biçimleri). DOM'suz saf işlevler:
// her biçim başlangıç, hedef ve kartın yerinden örneklenmiş bir plan kurar; yer elverişsizse null döner ve o biçim elenir.
// Çizim js/mebraTop.js gel()'de (yalnız transform ve opacity). Üç katman birlikte oynar: topun ekrandaki yolu (yol),
// gövdenin yolun üstünde yükselip esnemesi ve yüzün dönmesi (govde), renk deseninin dönmesi (desen). Işık ve gölge dönmez.
//
// ortam: { a, b: { x, y, s } (56 px'lik kutunun sol üstü ve ölçeği), W, H (ekran), kart, sayi?: { l, t, r, b }, yon: 'alt' | 'ust' }
// plan:  { ad, ms, balon?, yol: [{ x, y, s, o, op? }], govde?: [{ y, sx, sy, r, … }], desen?: derece }
//        ya da { ad, ms, perde: [{ ms, kenar, yon, yol, govde }] } (kartın arkasından)

export const GELIS_AD = { yay: 'Geniş yay', zipla: 'Zıplayarak', yuvarlan: 'Yuvarlanarak', sekiz: 'Sekiz çizerek', kenar: 'Kartın arkasından', suzul: 'Süzülerek', belir: 'Belirerek' };
export const GELIS_ENCOK = 950, DONUS_ENCOK = 590; // ms
export const BALON_AN = 0.8; // balon gelişin son beşte birinde açılmaya başlar (plan.balon: yolu geç biten biçimde biraz sonra)
export const EZILME = 0.046; // basınca boydan giden pay; en da biraz açılır, en ile boyun farkı %8'i geçmez
const YARI = 28, ISIMA = 41.5; // topun yarıçapı ve ışımayla birlikte yarıçapı (px, ölçek 1)

// ---------- Yardımcılar ----------
const kis = (x, a, b) => Math.min(b, Math.max(a, x));
const kar = (a, b, t) => a + (b - a) * t;
const yumusak = (t) => { const u = kis(t, 0, 1); return u * u * (3 - 2 * u); };
const uzaklik = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const ak = (u) => yumusak(1 - (1 - kis(u, 0, 1)) ** 1.45); // yumuşak kalkış, daha uzun yavaşlama
const tepe = (t, m, g) => { const u = Math.abs(t - m) / g; return u >= 1 ? 0 : (1 - u * u) ** 2; }; // m'de 1, ±g'de 0
const kubik = (p0, p1, p2, p3, n = 40) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, v = 1 - t, q = (k) => v ** 3 * p0[k] + 3 * v * v * t * p1[k] + 3 * v * t * t * p2[k] + t ** 3 * p3[k];
  return { x: q('x'), y: q('y') };
});
// Çizgiyi eşit uzunlukla gezer: hız yolun biçimine değil yalnız zaman eğrisine bağlı olur
export function cizgi(noktalar) {
  const l = [0];
  for (let i = 1; i < noktalar.length; i++) l.push(l[i - 1] + uzaklik(noktalar[i - 1], noktalar[i]));
  const uzun = l.at(-1);
  let i = 1;
  return { uzun, at: (p) => {
    const h = kis(p, 0, 1) * uzun;
    if (h < l[i - 1]) i = 1;
    while (i < l.length - 1 && l[i] < h) i++;
    const u = (h - l[i - 1]) / (l[i] - l[i - 1] || 1), a = noktalar[i - 1], b = noktalar[i];
    return { x: kar(a.x, b.x, u), y: kar(a.y, b.y, u) };
  } };
}
// Tekdüze (geri gitmeyen) yumuşak zaman eğrisi: verilen duraklardan geçer, başta ve sonda hız sıfır
export function zamanEgrisi(t, v) {
  const n = t.length, d = [], m = [0];
  for (let i = 0; i < n - 1; i++) d.push((v[i + 1] - v[i]) / (t[i + 1] - t[i]));
  for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  m.push(0);
  return (x) => {
    let i = 0;
    while (i < n - 2 && x > t[i + 1]) i++;
    const h = t[i + 1] - t[i], u = kis((x - t[i]) / h, 0, 1), w = 1 - u;
    return v[i] * (1 + 2 * u) * w * w + m[i] * h * u * w * w + v[i + 1] * u * u * (3 - 2 * u) - m[i + 1] * h * u * u * w;
  };
}
const adim = (ms) => Math.round(ms / 16);
// f(t) → { x, y, s, op? } ve g(t) → gövde. Son kare tam hedeftir.
function ornekle(ms, b, f, g) {
  const n = adim(ms);
  const yol = Array.from({ length: n }, (_, i) => (i === n - 1 ? { ...f(1), x: b.x, y: b.y, s: b.s, o: 1 } : { ...f((i + 1) / n), o: (i + 1) / n }));
  return { ms, yol, ...(g ? { govde: Array.from({ length: n + 1 }, (_, i) => (i === 0 || i === n ? { r: g(i / n).r || 0 } : g(i / n))) } : {}) };
}
// Işıması dahil hiçbir karede ekrandan taşmıyor mu (başlangıç ve hedef zaten daha dıştaysa sınır onlardır)
export function ekranda(o, plan) {
  const u = [o.a, o.b].map((k) => ({ x: k.x + YARI, y: k.y + YARI }));
  const n = plan.yol.length;
  return plan.yol.every((k, i) => {
    const g = plan.govde?.[Math.round(((i + 1) / n) * (plan.govde.length - 1))], r = ISIMA * k.s;
    const cx = k.x + YARI + (g?.x || 0) * k.s, cy = k.y + YARI + (g?.y || 0) * k.s;
    return cx >= Math.min(r, u[0].x, u[1].x) - 0.5 && cx <= Math.max(o.W - r, u[0].x, u[1].x) + 0.5
      && cy >= Math.min(r, u[0].y, u[1].y) - 0.5 && cy <= Math.max(u[0].y, u[1].y) + 12;
  });
}
// Yolun ne kadarı kartın üstünden geçiyor (0–1): seçenekler arasında kartı en az örten seçilir
export function ortme(o, noktalar) {
  if (!o.kart) return 0;
  const k = o.kart, r = YARI * o.b.s;
  return noktalar.filter((p) => { const x = p.x + YARI, y = p.y + YARI; return x + r > k.l && x - r < k.r && y + r > k.t && y - r < k.b; }).length / noktalar.length;
}
// Topun kartın sayısını örttüğü süre (ms); SAYI_ORT'ten uzunsa o geliş elenir
export const SAYI_ORT = 130;
export function sayiOrt(o, plan) {
  if (!o.sayi || !plan.yol) return 0;
  const k = o.sayi, n = plan.yol.length;
  return plan.yol.filter((p, i) => {
    const g = plan.govde?.[i + 1], r = YARI * p.s, x = p.x + YARI + (g?.x || 0) * p.s, y = p.y + YARI + (g?.y || 0) * p.s;
    return p.op !== 0 && Math.hypot(x - kis(x, k.l, k.r), y - kis(y, k.t, k.b)) < r - 3;
  }).length * (plan.ms / n);
}

// ---------- Biçimler ----------
// Geniş yay: köşeyi dolanan tek büyük kavis. Alttan ya da üstten: kavisi belirgin, kartı az örten yandan geçer
function yay(o, { enCok = 900 } = {}) {
  const { a, b, W } = o, uz = uzaklik(a, b), tabanX = ISIMA - YARI, ustY = Math.max(tabanX, Math.min(a.y, b.y) - kis(uz * 0.3, 30, 110));
  const q = [{ x: b.x, y: Math.max(a.y, b.y) }, { x: a.x, y: ustY }];
  if (Math.abs(b.x - a.x) < 110) q.push({ x: kis(a.x + (a.x > W / 2 ? -1 : 1) * Math.min(170, uz * 0.6), tabanX, W - YARI - ISIMA), y: (a.y + b.y) / 2 });
  const l = q.map((k) => { const d = { x: kar(a.x, k.x, 0.82), y: kar(a.y, k.y, 0.82) }, e = { x: kar(b.x, k.x, 0.82), y: kar(b.y, k.y, 0.82) }, p = kubik(a, d, e, b); return { p, puan: ortme(o, p) * 0.5 - Math.min(1, Math.max(...p.map((k) => Math.abs((k.x - a.x) * (b.y - a.y) - (k.y - a.y) * (b.x - a.x)) / (uz || 1))) / 130) }; });
  const c = cizgi(l.reduce((x, y) => (y.puan < x.puan ? y : x)).p);
  return ornekle(Math.round(kis(520 + c.uzun * 0.65, 560, enCok)), b, (t) => ({ ...c.at(ak(t)), s: kar(a.s, b.s, ak(t)) }), (t) => ({ r: Math.sign(b.x - a.x) * 9 * Math.sin(Math.PI * ak(t)) }));
}
// Zıplayarak: yerdeki çizgi boyunca iki ya da üç sekme, her biri daha alçak; basınca hafif ezilir, gölge yerde kalır
function zipla(o, { sekme = 0, ms = 920, boy = 84 } = {}) {
  const { a, b } = o, uz = uzaklik(a, b);
  if (uz < 110) return null;
  const n = sekme || (uz > 260 ? 3 : 2), bos = Math.min(a.y, b.y) + YARI - ISIMA - 4;
  const h0 = Math.min(boy, 26 + uz * 0.16, bos);
  if (h0 < 34) return null; // yukarıda sıçrayacak yer yok
  const h = Array.from({ length: n }, (_, i) => h0 * 0.52 ** i), kok = h.map(Math.sqrt), top = kok.reduce((x, y) => x + y, 0);
  const T0 = 0.09, T1 = 0.96, an = [T0]; // önce hafif çömelir; sekmenin süresi yüksekliğinin kökü kadar
  kok.forEach((k) => an.push(an.at(-1) + (k / top) * (T1 - T0)));
  const yer = (t) => ak(kis((t - T0 * 0.7) / (1 - T0 * 0.7), 0, 1));
  const g = (t) => {
    let y = 0;
    for (let i = 0; i < n; i++) if (t > an[i] && t < an[i + 1]) { const u = (t - an[i]) / (an[i + 1] - an[i]); y = -h[i] * 4 * u * (1 - u); }
    const bas = Math.max(tepe(t, T0 * 0.75, T0 * 0.75) * 0.9, ...an.slice(1).map((m, i) => tepe(t, m, 0.055) * (1 - i * 0.28))), uc = kis(-y / h0, 0, 1);
    return { y, sx: 1 + EZILME * 0.6 * bas - 0.015 * uc, sy: 1 - EZILME * bas + 0.02 * uc, r: Math.sign(b.x - a.x) * 7 * uc };
  };
  return ornekle(ms, b, (t) => ({ x: kar(a.x, b.x, yer(t)), y: kar(a.y, b.y, yer(t)), s: kar(a.s, b.s, yer(t)) }), g);
}
// Yuvarlanarak: kavisle kartın kenar çizgisine iner, oradan tam bir tur yuvarlanıp durur (yol = çevresi)
function yuvarlan(o) {
  const { a, b } = o, yon = Math.sign(b.x - a.x), tur = 2 * Math.PI * YARI * b.s, kon = { x: b.x - yon * (tur + 26), y: b.y };
  if ((kon.x - a.x) * yon < 40) return null; // yuvarlanacak yer yok
  const ust = cizgi(kubik(a, { x: a.x, y: kar(a.y, kon.y, 0.7) }, { x: kon.x - yon * Math.min(110, Math.abs(kon.x - a.x) * 0.8), y: kon.y }, kon));
  const duz = Math.abs(b.x - kon.x), hepsi = ust.uzun + duz, p1 = ust.uzun / hepsi, z = zamanEgrisi([0, 0.4, 1], [0, p1, 1]);
  const f = (t) => { const p = z(t); return { ...(p < p1 ? ust.at(p / p1) : { x: kar(kon.x, b.x, (p - p1) / (1 - p1)), y: b.y }), s: kar(a.s, b.s, yumusak(t / 0.45)) }; };
  // Dönüş yere değmeden az önce yumuşakça başlar, topla birlikte yavaşlar
  const don = (t) => { const x = kis((z(t) * hepsi - ust.uzun + 40) / (duz + 40), 0, 1); return yon * 360 * (x < 0.3 ? (x * x) / 0.51 : (x - 0.15) / 0.85); };
  const plan = ornekle(930, b, f, (t) => { const e = tepe(t, 0.42, 0.09) * 0.5; return { r: don(t), sx: 1 + EZILME * 0.6 * e, sy: 1 - EZILME * e }; });
  plan.desen = plan.govde.map((k) => k.r);
  return plan;
}
// Sekiz çizerek: yolun ortasında küçük bir sekiz atar. Sekizin ortasındaki yön gidiş yönüdür; giriş ve çıkış kırılmaz
function sekiz(o) {
  const { a, b } = o, uz = uzaklik(a, b);
  if (uz < 190) return null;
  const A = 46, B = 52, yon = Math.atan2(b.y - a.y, b.x - a.x), don = yon - Math.atan2(B, A);
  let iyi = null;
  for (const ayna of [1, -1]) for (const p of [0.6, 0.54, 0.66, 0.46, 0.72, 0.38]) {
    const aci = ayna > 0 ? don : yon + Math.atan2(B, A), c = Math.cos(aci), s = Math.sin(aci), m = { x: kar(a.x, b.x, p), y: kar(a.y, b.y, p) };
    const tur = Array.from({ length: 61 }, (_, i) => { const q = (i / 60) * Math.PI * 2, x = A * Math.sin(q), y = ayna * B * Math.sin(q) * Math.cos(q); return { x: m.x + x * c - y * s, y: m.y + x * s + y * c }; });
    const yol = [a, ...tur, b], l1 = uz * p, l2 = cizgi(tur).uzun, L = cizgi(yol), sk = 0.9 * Math.min(a.s, b.s) + 0.1;
    const z = zamanEgrisi([0, 0.08 + 0.33 * p, 0.7, 1], [0, l1 / L.uzun, (l1 + l2) / L.uzun, 1]);
    const plan = ornekle(GELIS_ENCOK, b, (t) => ({ ...L.at(z(t)), s: t < 0.5 ? kar(a.s, sk, yumusak(t * 2)) : kar(sk, b.s, yumusak(t * 2 - 1)) }), null);
    if (!ekranda(o, plan)) continue;
    const puan = ortme(o, plan.yol) + Math.abs(p - 0.6) * 0.6;
    if (!iyi || puan < iyi.puan) iyi = { puan, plan };
  }
  if (!iyi) return null;
  // Yüz dönemece doğru hafifçe yatar
  const y = [a, ...iyi.plan.yol], n = y.length - 1;
  iyi.plan.govde = y.map((_, i) => { const p = y[Math.max(0, i - 2)], q = y[Math.min(n, i + 2)]; return { r: kis((q.x - p.x) * 0.22, -11, 11) * Math.min(1, i / 8, (n - i) / 8) }; });
  iyi.plan.balon = 0.88;
  return iyi.plan;
}
// Kartın arkasından: kartın alt kenarından arkasına girer, balonun geleceği kenardan başını uzatıp bakar, sonra çıkar.
// Kesim çizgisi (perde) kartın kenarıdır ve durağandır; ışıma da orada, kartın arkasında kalır.
const GIZLI = 43; // ışıma ve gölgesiyle birlikte yarıçap
function kenar(o) {
  const { a, b, kart: k, yon } = o;
  if (!k || k.r - k.l < 150 || k.b - k.t < 64) return null;
  const alt = yon === 'alt', E = alt ? k.b : k.t, i = alt ? 1 : -1, by = b.y + YARI;
  if (Math.abs((by - E) * i - 35) > 9) return null; // balon kartın kenarında değil (uzun kart, sıkışık ekran)
  if (a.y + YARI < k.b + GIZLI * a.s) return null; // kartın altından girecek yer yok
  if (!alt && k.t < 2 * GIZLI) return null;
  const cx = kis(b.x + 14, k.l + 10, k.r - 66), gx = kis(a.x - 34, cx + 20, k.r - 74);
  if (Math.abs(cx - b.x) > 46 || gx > k.r - 74) return null;
  const s = b.s, gy = k.b - GIZLI * s - YARI, giz = E - i * GIZLI * s - YARI, bakY = E + i * 5 - YARI;
  const gir = cizgi(kubik(a, { x: a.x, y: kar(a.y, gy, 0.35) }, { x: gx, y: kar(gy, a.y, 0.5) }, { x: gx, y: gy }));
  const A1 = 330, A2 = 600, B1 = 0.3, B2 = 0.55; // çıkar (0–B1), bakar (B1–B2), yerine geçer
  const p1 = ornekle(A1, { x: gx, y: gy, s }, (t) => ({ ...gir.at(kar(t * t * (3 - 2 * t), Math.sin((t * Math.PI) / 2), 0.35)), s: kar(a.s, s, yumusak(t)) }), null);
  const cik = cizgi(kubik({ x: cx, y: bakY }, { x: cx, y: kar(bakY, b.y, 0.7) }, { x: kar(cx, b.x, 0.5), y: b.y + i * 3 }, b));
  const f = (t) => (t < B1 ? { x: cx, y: kar(giz, bakY, 1 - (1 - t / B1) ** 3), s } : t < B2 ? { x: cx, y: bakY + i * 1.5 * yumusak((t - B1) / (B2 - B1)), s } : { ...cik.at(ak((t - B2) / (1 - B2))), s });
  const p2 = ornekle(A2, b, f, (t) => { const e = yumusak(t / B1) * (1 - yumusak((t - B2) / 0.3)); return { r: 11 * e, fy: i * 7 * e }; });
  return { ms: A1 + A2, perde: [{ ...p1, kenar: k.b, yon: 'alt' }, { ...p2, kenar: E, yon }] };
}
// Süzülerek: yükselir, hedefin üstünden yaprak gibi bir kez salınarak iner. Doğrudan inişi kartın sayısını örtüyorsa
// yandan başlayıp çapraz süzülür. K: yükselişin payı
function suzul(o, { ms = GELIS_ENCOK, boy = 150, K = 0.46, hiz = 0.86 } = {}) {
  const { a, b, W } = o, D = Math.min(boy, b.y + YARI - ISIMA - 4), yan = b.x + YARI < W / 2 ? 1 : -1, A = Math.min(46, boy * 0.36);
  if (D < boy * 0.6) return null; // yukarıda boşluk yok
  const Y = b.y - D, K3 = K + 0.16, zx = zamanEgrisi([0, K, K3], [0, 0.86, 1]);
  let iyi = null;
  for (const acik of [0, 110, 170, 215]) {
    if (uzaklik(a, { x: b.x + yan * acik, y: Y }) > ms * hiz) continue; // tepe çok uzak: yetişmek için fırlaması gerekirdi
    // Tepede dik hız sıfırdır; inişte yana açılıp geri gelir, sonda yavaşlar
    const f = (t) => {
      const q = kis((t - K) / (1 - K), 0, 1), sal = A * Math.sin(Math.PI * yumusak(q)) ** 1.5 * (1 - 0.25 * q) * (acik ? 0.5 : 1);
      return { x: kar(a.x, b.x + yan * acik, zx(Math.min(t, K3))) + yan * (sal - acik * yumusak((q - 0.12) / 0.8)), y: t < K ? kar(a.y, Y, yumusak(t / K)) : kar(Y, b.y, 1 - (1 - yumusak(q)) ** 1.15), s: kar(a.s, b.s, yumusak(t / K)) };
    };
    const plan = ornekle(ms, b, f, (t) => { const q = kis((t - K * 0.8) / (1 - K * 0.8), 0, 1); return { r: yan * 13 * Math.sin(q * Math.PI * 2) * (1 - q) ** 0.5 * Math.min(1, q * 5) }; });
    if (!ekranda(o, plan)) continue;
    const puan = sayiOrt(o, plan);
    if (!iyi || puan < iyi.puan - 30) iyi = { puan, plan };
    if (puan < 60) break;
  }
  if (!iyi) return null;
  iyi.plan.balon = 0.86;
  return iyi.plan;
}
// Belirerek: yerinde küçülüp kaybolur, kartın yanında yumuşak bir büyümeyle belirir
function belir(o) {
  const { a, b } = o, K1 = 0.36, K2 = 0.44, AZ = 0.02;
  const op = (u) => yumusak((u - 0.08) / 0.3); // yalnız iyice küçükken solar
  const f = (t) => {
    if (t < K1) { const u = t / K1, k = 1 + 0.05 * tepe(u, 0.2, 0.2) - (1 - AZ) * yumusak((u - 0.2) / 0.8); return { x: a.x, y: a.y, s: a.s * k, op: op(k) }; }
    if (t < K2) return { x: t < (K1 + K2) / 2 ? a.x : b.x, y: t < (K1 + K2) / 2 ? a.y : b.y, s: AZ * b.s, op: 0 };
    const u = (t - K2) / (1 - K2), k = kar(AZ, 1, 1 - (1 - u) ** 3) + 0.045 * tepe(u, 0.62, 0.38);
    return { x: b.x, y: b.y, s: b.s * k, op: t >= 1 ? 1 : op(k) };
  };
  return ornekle(760, b, f, (t) => ({ r: t > K2 ? -14 * (1 - yumusak((t - K2) / (1 - K2))) : 14 * yumusak(t / K1) }));
}

export const GELISLER = { yay, zipla, yuvarlan, sekiz, kenar, suzul, belir };
// Dönüş: kısa ve sakin. Yay js/mebraAnlat.js yayKareleri ile kurulur
export const DONUSLER = {
  yay: (o, kareler) => (kareler ? { ms: Math.round(kis(400 + uzaklik(o.a, o.b) * 0.35, 420, 560)), yol: kareler } : null),
  zipla: (o) => zipla(o, { sekme: 2, ms: 580, boy: 52 }),
  suzul: (o) => suzul(o, { ms: 580, boy: 72, K: 0.6, hiz: 1.25 }),
};

// ---------- Seçim ----------
export const TEKRAR = 3; // son üç geliş yeniden gelmez
/**
 * Saf seçici: uygun adlardan rastgele biri. sonlar: en yenisi başta. Son üçü listeden çıkar; geriye kimse kalmazsa
 * en eskisinden başlayarak geri alınır, böylece başka seçenek varken aynısı art arda gelmez.
 */
export function gelisSec(uygun, sonlar = [], rnd = Math.random, uzak = TEKRAR) {
  for (let n = Math.min(uzak, sonlar.length); n >= 0; n--) {
    const l = uygun.filter((ad) => !sonlar.slice(0, n).includes(ad));
    if (l.length) return l[Math.min(l.length - 1, Math.floor(rnd() * l.length))];
  }
  return null;
}
// Bu yerde yapılabilecek bütün gelişler (elverişsizler, ekrandan taşanlar, kartın sayısını uzun örtenler elenir)
export function planlar(o, liste = GELISLER, ek) {
  const s = {};
  for (const [ad, f] of Object.entries(liste)) { const p = f(o, ek); if (p && (p.perde || (ekranda(o, p) && sayiOrt(o, p) <= SAYI_ORT))) s[ad] = { ad, ...p }; }
  return s;
}
const hafiza = { gelis: [], donus: [] };
function kur(tur, liste, o, uzak, rnd, ek) {
  const p = planlar(o, liste, ek), ad = gelisSec(Object.keys(p), hafiza[tur], rnd, uzak);
  if (!ad) return null;
  hafiza[tur] = [ad, ...hafiza[tur]].slice(0, uzak);
  return p[ad];
}
export const gelisKur = (o, rnd) => kur('gelis', GELISLER, o, TEKRAR, rnd);
export const donusKur = (o, kareler, rnd) => kur('donus', DONUSLER, o, 1, rnd, kareler);
