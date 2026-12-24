// Türkiye turunun gezgini: haritada yolu yürüyen kişi (kadın ya da erkek). Kareler önceden çizilmiş tek bir resimdedir (img/gezgin/*.webp),
// küçük bir tuvale basılır; haritanın kendisi yeniden çizilmez. Yürüyüşün kuralı: adımın evresi yalnız gidilen yola bağlıdır, bu yüzden
// yavaşlarken de hızlanırken de yere basan ayak kaymaz.
const EN = 124, BOY = 216, KARE = 20, DUR = 16, SELAM = 24, CAK = 32;  // resimdeki kare (2 kat yoğunlukta)
const YON = [-90, -62, -34, 12, 40, 65, 90];                // satırlar: gövdenin yönü (−90 sırtı dönük, 0 sağa, 90 yüzü bize)
const BIRIM = 178, ADIM = 70, YER = 11, BAKIS = 0.5;        // modelin ölçüleri: kare boyu, iki adımın boyu, tabanın alttan yeri, yere bakış eğikliği
const TEMPO = 1000, KALKIS = 520, DURUS = 640, GECIS = 140; // ms: iki adım, hızlanma, yavaşlama, duruşlar arası geçiş
export const GEZGIN_BOY = 98, GEZGIN_EN = (98 * EN) / BOY;

const resimler = new Map();
const resimAl = (ad) => { if (!resimler.has(ad)) resimler.set(ad, (async () => { const im = new Image(); im.src = `img/gezgin/${ad}.webp`; await im.decode(); return im; })().catch((e) => { resimler.delete(ad); throw e; })); return resimler.get(ad); };
export const gezginHazirla = (cins) => Promise.all([resimAl(`${cins}-dur`), resimAl(`${cins}-yuru`)]);

/** Ekrandaki yön (sağ 0, aşağı 90 derece) → gövdenin yönü; harita eğik durduğu için dikey yollar gövdede daha dik görünür */
const govde = (dx, dy) => (Math.atan2(dy / BAKIS, dx) * 180) / Math.PI;
/** Bu yönde iki adımda ekranda kaç px gidilir */
export const adimPx = (dx, dy, boy = GEZGIN_BOY) => { const m = Math.hypot(dx, dy) || 1; return ((ADIM * boy) / BIRIM) / Math.hypot(dx / m, dy / m / BAKIS); };
const satirSec = (a, onceki) => { // yön → satır ve ayna; sınırda gidip gelmesin diye eldeki satır biraz kayırılır
  const ayna = onceki && Math.abs(Math.abs(a) - 90) < 8 ? onceki.ayna : Math.abs(a) > 90, b = ayna ? Math.sign(a || 1) * 180 - a : a; let s = 0, m = 1e9;
  YON.forEach((y, i) => { const u = Math.abs(y - b) - (onceki && onceki.s === i ? 5 : 0); if (u < m) { m = u; s = i; } }); return { s, ayna };
};

/**
 * Yürüyüşün planı: noktalar ekran pikselidir. Dönen an(t): { x, y, faz, yon, bitti }.
 * Uzun yolda gezgin yolun son parçasını yürür (bas: yürüyüşün başladığı yer, 0..1).
 */
export function yuruyus(noktalar, { boy = GEZGIN_BOY, enCok = 7000 } = {}) {
  let l = [noktalar[0]]; for (const q of noktalar) if (Math.hypot(q[0] - l.at(-1)[0], q[1] - l.at(-1)[1]) > 0.5) l.push(q);
  // Eşit aralıklı, yumuşatılmış iz
  const uz = [0]; for (let i = 1; i < l.length; i++) uz.push(uz[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
  const S = uz.at(-1), n = Math.max(2, Math.ceil(S / 2)); let j = 1;
  let iz = Array.from({ length: n + 1 }, (_, i) => { const s = (S * i) / n; while (j < l.length - 1 && uz[j] < s) j++; const a = l[j - 1] || l[0], b = l[j] || l[0], t = (s - uz[j - 1]) / Math.max(1e-6, uz[j] - uz[j - 1]) || 0; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t }; });
  iz.forEach((q, i) => { const a = iz[Math.max(0, i - 7)], b = iz[Math.min(n, i + 7)]; q.dx = b.x - a.x || 1e-3; q.dy = b.y - a.y; });
  iz.forEach((q, i) => { q.f = i ? iz[i - 1].f + Math.hypot(q.x - iz[i - 1].x, q.y - iz[i - 1].y) / adimPx(q.dx, q.dy, boy) : 0; });
  const cokFaz = (enCok - (KALKIS + DURUS) / 2) / TEMPO; let kes = 0;
  if (iz[n].f > cokFaz) { while (iz[n].f - iz[kes].f > cokFaz) kes++; const f0 = iz[kes].f; iz = iz.slice(kes).map((q) => ({ ...q, f: q.f - f0 })); }
  // Yürüyüş iki ayağın yan yana geçtiği anda başlar ve biter: adım boyu buna göre çok az uzar ya da kısalır
  const son = iz.length - 1, F = Math.max(0.5, Math.round(iz[son].f * 2) / 2), k = F / (iz[son].f || 1), sure = F * TEMPO + (KALKIS + DURUS) / 2;
  const faz = (t) => { // yumuşak kalkış ve duruş: hız üç parçalıdır, evre onun toplamıdır
    const A = Math.min(KALKIS, sure * 0.42), B = Math.min(DURUS, sure * 0.5), v = F / (sure - A / 2 - B / 2), T = sure, y = (x) => x * x * x - (x ** 4) / 2; // y: yumuşak basamağın toplamı
    if (t <= 0) return 0; if (t >= T) return F; if (t < A) return v * A * y(t / A); if (t <= T - B) return v * (t - A / 2); return F - v * B * y((T - t) / B);
  };
  let i = 0, el = null;
  return { sure, bas: S ? kes / n : 0, basi: [iz[0].x, iz[0].y], an(t) {
    const f = faz(t); if (iz[i].f * k > f) i = 0; while (i < son - 1 && iz[i + 1].f * k < f) i++;
    const a = iz[i], b = iz[Math.min(son, i + 1)], m = Math.min(1, Math.max(0, (f - a.f * k) / Math.max(1e-6, (b.f - a.f) * k)));
    el = satirSec(govde(a.dx, a.dy), el); return { x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m, faz: 0.3 + f, yon: el, oran: (kes + i + m) / n, bitti: t >= sure };
  } };
}

/** Kullanıcının gezgini: kadına kadın, ötekilere erkek (uygulamanın beden ekranlarındaki varsayılanla aynı) */
export const gezginCinsi = (s) => (s.profil?.cinsiyet === 'k' ? 'k' : 'e');
/** Gezginin kendisi: ayağının bastığı yer (0, 0) olan bir öğe. dur(): sakin bekleme, selam(): el sallama, yuru(an): o anki adım */
export function gezginKur(cins, { boy = GEZGIN_BOY, sakin = false } = {}) {
  const el = document.createElement('i'), en = (boy * EN) / BOY; el.className = 'tt-gezgin';
  el.innerHTML = `<i class="yer"></i><i class="golge"></i><canvas width="${EN}" height="${BOY}" style="width:${en}px;height:${boy}px;left:${-en / 2}px;top:${-boy * (1 - YER / BIRIM)}px"></canvas>`;
  const t2 = el.lastChild.getContext('2d'); let dur = null, yuru = null, sag = true, hal = null, eski = null, gecis = 0, son = '';
  const bas = (h, w) => { // bir hâli w ağırlığıyla basar; ara kareler iki komşu karenin karışımıdır
    if (w <= 0.004) return; const im = h.yuru ? yuru : dur; if (!im) return; const N = h.yuru ? KARE : h.selam ? SELAM : h.cak ? CAK : DUR, q = h.yuru ? (((h.faz % 1) + 1) % 1) * N : h.k, a = Math.floor(q) % N, m = q - Math.floor(q);
    t2.setTransform(h.ayna ? -1 : 1, 0, 0, 1, h.ayna ? EN : 0, 0);
    for (const [k, g] of [[a, 1 - m], [h.sabit ? a : (a + 1) % N, m]]) { if (g <= 0.004) continue; t2.globalAlpha = Math.min(1, w * g); if (h.yuru) t2.drawImage(im, k * EN, h.s * BOY, EN, BOY, 0, 0, EN, BOY); else t2.drawImage(im, (k % 8) * EN, ((k >> 3) + (h.selam ? 2 : h.cak ? 5 : 0)) * BOY, EN, BOY, 0, 0, EN, BOY); }
  };
  const ayni = (a, b) => a && b && a.yuru === b.yuru && !a.cak === !b.cak && !a.selam === !b.selam && a.s === b.s && a.ayna === b.ayna;
  function ciz(h, t) {
    if (hal && !ayni(hal, h)) { eski = hal; gecis = t; }
    hal = h; const m = eski ? Math.min(1, (t - gecis) / GECIS) : 1; if (m >= 1) eski = null; else if (eski.yuru && h.yuru) eski.faz = h.faz; // dönerken adım sürer
    const iz = `${h.yuru}${h.s}${h.ayna}${h.selam}${h.cak}${((h.yuru ? h.faz : h.k) * 64).toFixed(0)}${m.toFixed(2)}`; if (iz === son) return; son = iz;
    t2.setTransform(1, 0, 0, 1, 0, 0); t2.globalCompositeOperation = 'source-over'; t2.globalAlpha = 1; t2.clearRect(0, 0, EN, BOY); t2.globalCompositeOperation = 'lighter';
    if (eski) bas(eski, 1 - m); bas(h, m);
  }
  const hazir = resimAl(`${cins}-dur`).then((im) => { dur = im; if (!hal) ciz({ yuru: false, k: 0, ayna: false }, 0); });
  return { el, hazir, async yurumeyeHazir() { await hazir; yuru ||= await resimAl(`${cins}-yuru`); },
    yurut(a, t) { sag = !a.yon.ayna; ciz({ yuru: true, faz: a.faz, s: a.yon.s, ayna: a.yon.ayna }, t); },
    bekle(t, t0 = 0) { ciz({ yuru: false, k: sakin ? 0 : (((t - t0) / 3600) % 1) * DUR, ayna: !sag, sabit: sakin }, t); },
    selamla(t, t0) { const k = Math.min(0.999, (t - t0) / 1900) * SELAM; ciz({ yuru: false, k, ayna: !sag, selam: true, sabit: k > SELAM - 1 }, t); return k < SELAM - 1.01; },
    /** Tabela dikme; döner: 0..1 (1: bitti). Tabela sağ önünde durur, gezgin ona döner */
    cak(t, t0) { sag = true; const o = Math.min(1, (t - t0) / 2300), k = Math.min(0.999, o) * CAK; ciz({ yuru: false, k, ayna: false, cak: true, sabit: k > CAK - 1 }, t); return o; },
    bak(x) { sag = x; ciz({ yuru: false, k: 0, ayna: !sag }, performance.now() + 1e4); } };
}
