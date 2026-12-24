// 81 il bitince bir kez açılan kutlama; sonra pasaporttan yeniden izlenir. Bütün yazılar SOZ'dadır (finaldeki duyuru da).
// Sahne zamandan çizilir: ciz(sn). Dokununca sıradaki bölüme geçer. Harita ve gök DOM'da (yalnız transform/opacity), gerisi tek tuvalde.
import { store } from './store.js';
import { sayi, azHareket, esc, tarihYaz, ikon } from './ui.js';
import { kat, stilEkle } from './katman.js';
import { IL } from './turkiyeIller.js';
import { haritaSvg, butunTurkiye } from './turkiyeHarita.js';
import { rastgele } from './turkiyeCizim.js';
import { tur, bitisOzeti, bitisSayisi, bitisYolu } from './turkiyeTur.js';
import { gezginCinsi } from './turkiyeGezgin.js';

export const SOZ = {
  acilis: ["Türkiye'yi baştan sona yürüdün", ''],
  madalya: ['81 ilin hepsi senin', 'Bu madalya artık hep seninle.'],
  final: ["Çok yakında Dünya'ya açılıyoruz.", 'Yeni güncellemeler yolda.'],
  paylas: 'Paylaş', bitir: 'Kapat', gec: 'Dokun, ilerle',
  poster: ['Türkiye’yi', 'adım adım yürüdüm.'], instagram: "Instagram'da paylaş", izle: 'Kutlamayı izle', cevir: 'Madalyanın arkasını çevir',
};
const stilYukle = () => Promise.all([stilEkle('turkiye'), stilEkle('turkiyeGezinti')]);
const BOLUM = [3.2, 6.2, 11.9, 16.4, 19], SON = 21.6;
const sk = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); }, yay = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x === 0 ? 0 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; }, ara = (a, b, k) => a + (b - a) * k;
const RENK = [['#FFE7A8', '#FFC247'], ['#FFF6E0', '#FFD98A'], ['#FFC9A8', '#FF8A5B'], ['#FFE0E6', '#F2849E'], ['#E6FFE9', '#7FD8A0']];
const resim = (y) => new Promise((ok) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i)); i.onerror = () => ok(null); i.src = y; });

const rakamlar = (o) => [[o[0], 'adım'], [o[1], 'km'], [o[2], 'gün'], [o[3], 'yer']];
/** Kutlamayı açar; tur hiç bitmediyse açmaz ve null döner */
export async function kutlamaAc({ bitince = () => {}, ozet = bitisOzeti(store.get()) } = {}) {
  if (!ozet) return null; await stilYukle();
  const s = store.get(), c = gezginCinsi(s), sakin = azHareket();
  const [{ KARA }, ...r] = await Promise.all([import('./dunyaKara.js'), ...[`${c}-sevinc`, `${c}-canta`, `${c}-biner`, 'madalya-don', 'madalya', 'ucak-yer', 'ucak-hava'].map((x) => resim(`img/kutlama/${x}.webp`)), resim('img/gezgin/tabela0.webp')]);
  const [sevinc, canta, biner, donus, madalya, ucakYer, ucakHava, tabela] = r;
  if (!sevinc || !madalya) throw new Error('kutlama resmi yok');
  const RAKAM = rakamlar(ozet), KIYI = KARA.filter((h) => h.length > 14).map((h) => { const p = []; let x0 = 1e9, y0 = 1e9; for (let i = 0; i < h.length; i += 2) if (Math.abs(h[i] - x0) + Math.abs(h[i + 1] - y0) > 16 || i === h.length - 2) { x0 = h[i]; y0 = h[i + 1]; const f = (y0 * Math.PI) / 1800; p.push([(x0 * Math.PI) / 1800, Math.sin(f), Math.cos(f)]); } return { p, buz: h[1] < -600 || (h[1] > 700 && h[0] < -200 && h[0] > -700) }; });
  const k = kat({ ad: 'Tur bitti', baslik: '', sinif: 'kt', onKapat: () => { bitti = true; bitince(); }, ic: `<div class="kt-gok"></div><div class="kt-harita">${haritaSvg({ pencere: butunTurkiye, en: 412, gecilen: new Set(Object.keys(IL).map(Number)), adlar: '', sus: false, kal: 6 })}</div><canvas class="kt-tuval"></canvas>
    <div class="kt-yazi" aria-live="polite"><h1 class="karsilama"></h1><p></p></div><div class="kt-rakam">${RAKAM.map(([, a]) => `<span><b></b><small>${a}</small></span>`).join('')}</div>
    <div class="kt-son"><button type="button" class="tt-dugme" data-bitir>${SOZ.bitir}</button><button type="button" class="kt-paylas" data-paylas>${SOZ.paylas}</button></div><p class="kt-gec" aria-hidden="true">${SOZ.gec}</p>` });
  const $ = (x) => k.el.querySelector(x), tuval = $('canvas'), har = $('.kt-harita'), gok = $('.kt-gok'), yazi = $('.kt-yazi'), rak = $('.kt-rakam'), son = $('.kt-son'); let g = tuval.getContext('2d');
  const W = k.el.clientWidth || innerWidth, H = k.el.clientHeight || innerHeight, EK = Math.min(2, devicePixelRatio || 1); let O = 0; const boyutla = (o) => { O = o; tuval.width = Math.round(W * o); tuval.height = Math.round(H * o); }; boyutla(EK);
  const mh = (W / 412) * 412 * (butunTurkiye[3] / butunTurkiye[2]), hy = H * 0.36, hs = W / butunTurkiye[2], yerde = Math.min(H * 0.8, H - 196), boy = Math.min(330, yerde - H * 0.36);
  har.style.height = `${mh}px`; har.style.top = `${hy - mh / 2}px`;
  const rs = rastgele(81), iller = Object.values(IL).map((i) => ({ x: (i.x - butunTurkiye[0]) * hs, y: hy - mh / 2 + (i.y - butunTurkiye[1]) * hs, t: 0.9 + (i.x / 3576) * 2.1 + rs() * 0.25 }));
  const yildiz = Array.from({ length: 90 }, () => [rs() * W, rs() * H * 0.75, 0.4 + rs() * 1.1, rs() * 6]);
  const fisek = Array.from({ length: 17 }, (_, i) => { const n = i < 13 ? 3.1 + i * 0.62 + rs() * 0.2 : 9.4 + (i - 13) * 0.55; return { t: n, x: W * (0.14 + 0.72 * ((i * 0.382 + 0.2) % 1)), y: H * (0.1 + rs() * 0.17), r: RENK[i % RENK.length], o: 0.85 + rs() * 0.2, v: 92 + rs() * 44, p: Array.from({ length: 84 }, (_, j) => { const a = (j / 84) * 6.283 * 3 + rs() * 0.12, m = [1, 0.7, 0.4][j % 3] * (0.93 + rs() * 0.1); return [Math.cos(a) * m, Math.sin(a) * m]; }) }; });
  const bulut = Array.from({ length: 16 }, (_, i) => [rs() * W, i / 16, 90 + rs() * 130, 0.7 + rs() * 0.5]);
  const isiklar = new Map(), isik = (renk) => { let y = isiklar.get(renk); if (!y) { y = document.createElement('canvas'); y.width = y.height = 128; const q = y.getContext('2d'), z = q.createRadialGradient(64, 64, 0, 64, 64, 64); z.addColorStop(0, renk); z.addColorStop(1, 'rgba(255,190,80,0)'); q.fillStyle = z; q.fillRect(0, 0, 128, 128); isiklar.set(renk, y); } return y; };
  let bulutR = null; const bulutResmi = () => { if (!bulutR) { bulutR = document.createElement('canvas'); bulutR.width = bulutR.height = 192; const q = bulutR.getContext('2d'), z = q.createRadialGradient(96, 96, 0, 96, 96, 96); z.addColorStop(0, 'rgba(236,244,255,.95)'); z.addColorStop(0.5, 'rgba(214,228,250,.6)'); z.addColorStop(1, 'rgba(200,218,250,0)'); q.fillStyle = z; q.fillRect(0, 0, 192, 192); } return bulutR; };
  const parla = (x, y, q, renk, a) => { g.globalAlpha = Math.max(0, Math.min(1, a)); g.drawImage(isik(renk), x - q, y - q, q * 2, q * 2); };
  const kisi = (n, x, y, h, a = 1, im = sevinc, ayna = false, ilk = 0, say = 24) => { if (!im) return; const f = Math.floor(n), m = n - f, w = h * (200 / 418), bas = (q, al) => { g.globalAlpha = a * al; g.save(); g.translate(x, 0); if (ayna) g.scale(-1, 1); g.drawImage(im, (q % 6) * 200, Math.floor(q / 6) * 418, 200, 418, -w / 2, y - h * (1 - 11 / 214), w, h); g.restore(); }; bas(ilk + (f % say), 1); if (m > 0.02) bas(ilk + (im === sevinc ? Math.min(23, f + 1) : (f + 1) % say), m); };
  let kr = null; // deniz ve gölge katmanları bir kez çizilir
  const kureKur = (R) => { const tuv = (f) => { const c = document.createElement('canvas'), n = R * 2.8; c.width = c.height = Math.ceil(n * EK); const q = c.getContext('2d'); q.scale(EK, EK); q.translate(n / 2, n / 2); f(q); return c; }, dol = (q, r, d) => { const z = q.createRadialGradient(...r); d.forEach(([o, k]) => z.addColorStop(o, k)); q.fillStyle = z; };
    kr = { R, deniz: tuv((q) => { dol(q, [0, 0, R * 0.9, 0, 0, R * 1.32], [[0, 'rgba(120,200,255,.55)'], [1, 'rgba(120,200,255,0)']]); q.fillRect(-R * 1.4, -R * 1.4, R * 2.8, R * 2.8); dol(q, [-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.05], [[0, '#5CC3F0'], [0.6, '#2585CF'], [1, '#124C94']]); q.beginPath(); q.arc(0, 0, R, 0, 6.3); q.fill(); }),
      golge: tuv((q) => { dol(q, [-R * 0.45, -R * 0.5, R * 0.5, -R * 0.1, -R * 0.1, R * 1.25], [[0, 'rgba(4,8,34,0)'], [0.62, 'rgba(4,8,34,.18)'], [1, 'rgba(4,8,34,.82)']]); q.beginPath(); q.arc(0, 0, R + 0.5, 0, 6.3); q.fill(); }) }; };
  function kure(t, x, y, R, a) {
    const S = Math.min(W * 0.36, H * 0.2); if (!kr) kureKur(S); const n = R * 2.8, b0 = ((96 - (t - 18) * 15) * Math.PI) / 180, e0 = (24 * Math.PI) / 180, cb = Math.cos(e0), sb = Math.sin(e0); g.globalAlpha = a; g.drawImage(kr.deniz, x - n / 2, y - n / 2, n, n); g.save(); g.beginPath(); g.arc(x, y, R, 0, 6.3); g.clip();
    const nokta = (bo, en) => { const l = (bo * Math.PI) / 1800 - b0, f = (en * Math.PI) / 1800, cf = Math.cos(f), sf = Math.sin(f), cl = Math.cos(l); return [cf * Math.sin(l), cb * sf - sb * cf * cl, sb * sf + cb * cf * cl]; };
    const kara = new Path2D(), buz = new Path2D(); for (const h of KIYI) { const l = h.p, m = l.length; let gorunur = false; for (let i = 0; i < m; i++) { const [bo, sf, cf] = l[i], cl = Math.cos(bo - b0); if (sb * sf + cb * cf * cl > 0) { gorunur = true; break; } } if (!gorunur) continue; const yol = h.buz ? buz : kara;
      for (let i = 0; i < m; i++) { const [bo, sf, cf] = l[i], cl = Math.cos(bo - b0); let vx = cf * Math.sin(bo - b0), vy = cb * sf - sb * cf * cl; if (sb * sf + cb * cf * cl <= 0) { const q = Math.hypot(vx, vy) || 1; vx /= q; vy /= q; } yol[i ? 'lineTo' : 'moveTo'](x + vx * R, y - vy * R); } yol.closePath(); }
    g.save(); g.translate(1.3, 2.2); g.fillStyle = 'rgba(6,30,70,.35)'; g.fill(kara); g.restore(); g.fillStyle = '#7CCB74'; g.fill(kara); g.fillStyle = '#F3F8FC'; g.fill(buz);
    for (let i = 0; i < 26; i++) { const v = nokta(((i * 1370 + t * 34) % 3600) - 1800, ((i * 377) % 1100) - 520); if (v[2] < 0.12) continue; g.globalAlpha = a * 0.5 * Math.min(1, v[2] * 2); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + v[0] * R, y - v[1] * R, (12 + (i % 5) * 6) * (R / 150) * (0.4 + 0.6 * v[2]), (3.5 + (i % 3) * 1.4) * (R / 150), v[0] * 0.5, 0, 6.3); g.fill(); }
    g.restore(); g.globalAlpha = a; g.drawImage(kr.golge, x - n / 2, y - n / 2, n, n);
    const tr = nokta(352, 390); if (tr[2] > 0.05) { const px = x + tr[0] * R, py = y - tr[1] * R; parla(px, py, 26, 'rgba(255,214,120,.95)', a * tr[2]); g.globalAlpha = a; g.fillStyle = '#E30A17'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(px, py - 9, 5.5, 0, 6.3); g.fill(); g.stroke(); g.beginPath(); g.moveTo(px, py - 3); g.lineTo(px, py); g.stroke(); }
  }
  const ucak = (im, x, y, w, aci, a = 1) => { if (!im) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(aci); g.drawImage(im, -w / 2, -w * 0.29, w, w * (440 / 760)); g.restore(); };
  let yazili = -1, yerlesti = null;
  const isaretler = (t, a) => { for (const i of iller) { const p = t - i.t; if (p < 0) continue; const o = Math.min(1, p / 0.35); g.globalCompositeOperation = 'lighter'; parla(i.x, i.y - 4, 13 + 13 * Math.exp(-p * 2.4), 'rgba(255,205,105,.9)', a * (0.4 + 0.6 * Math.exp(-p * 1.8))); g.globalCompositeOperation = 'source-over'; if (tabela) { g.globalAlpha = a * o; const q = 0.36 * (1 + 0.5 * Math.sin(Math.min(1, p / 0.4) * Math.PI)); g.drawImage(tabela, i.x - 11.3 * q, i.y - 44 * q, 26.7 * q, 46.7 * q); } } };
  function ciz(t) {
    const gece = sk(0, 2.4, t), kalkis = sk(16.2, 18.4, t), uzay = sk(17.6, 19, t); gok.style.opacity = gece; k.el.style.setProperty('--uzay', uzay);
    const ho = 1 + 0.05 * sk(0, 4, t), hk = ho * (1 - 0.72 * kalkis); har.style.transform = `translate3d(0,${(kalkis * H * 0.3).toFixed(1)}px,0) scale(${hk.toFixed(4)})`; const los = sk(6.6, 7.8, t) * (1 - sk(11.4, 12.2, t)); har.style.opacity = (1 - sk(17.2, 18.3, t)) * (1 - 0.62 * los) * (1 - 0.38 * gece * (1 - sk(1, 3.4, t) * 0.55));
    g.setTransform(O, 0, 0, O, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    g.fillStyle = '#fff'; for (let h = 0; h < 3; h++) { g.globalAlpha = gece * (0.6 + 0.35 * Math.sin(t * 1.6 + h * 2.1)); g.beginPath(); for (let i = h; i < yildiz.length; i += 3) { const [x, y, q] = yildiz[i]; g.moveTo(x + q, y); g.arc(x, y, q, 0, 6.3); } g.fill(); }
    // 81 tabela, sırayla parlar
    if (t < 18.3) { const cy = hy; const a = (1 - sk(17.2, 18.1, t)) * (1 - 0.6 * los); g.save(); g.translate(W / 2, cy + kalkis * H * 0.3); g.scale(hk, hk); g.translate(-W / 2, -cy);
      if (t > 5.6) { g.globalAlpha = a; if (!yerlesti) { yerlesti = document.createElement('canvas'); yerlesti.width = W * EK; yerlesti.height = (mh + 80) * EK; const g0 = g; g = yerlesti.getContext('2d'); g.scale(EK, EK); g.translate(0, mh / 2 + 40 - hy); isaretler(t, 1); g = g0; g.globalAlpha = a; } g.drawImage(yerlesti, 0, hy - mh / 2 - 40, W, mh + 80); } else isaretler(t, a); g.restore(); }
    // Havai fişek
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const f of fisek) { const p = t - f.t; if (p < -0.75 || p > 2.1 || t > 16.8) continue;
      if (p < 0) { const q = 1 + p / 0.75, y = ara(H * 0.62, f.y, 1 - (1 - q) ** 2); g.globalAlpha = 0.8 * q; g.strokeStyle = f.r[0]; g.lineWidth = 2; g.beginPath(); g.moveTo(f.x, y + 20); g.lineTo(f.x, y); g.stroke(); continue; }
      if (p < 0.4) parla(f.x, f.y, 150, 'rgba(255,236,190,.9)', (1 - p / 0.4) * 0.7); else if (p < 1.5) parla(f.x, f.y, f.v * 1.25, f.r[1], 0.16 * (1 - p / 1.5));
      const om = 2 * f.o, u = 1 - Math.exp(-2.6 * p), pv = Math.max(0, p - 0.1 - 0.22 * p), v = 1 - Math.exp(-2.6 * pv), dus = 26 * p * p, dus2 = 26 * pv * pv, d = Math.max(1, 3.6 - p); if (p > om) continue;
      for (let h = 0; h < 2; h++) { g.globalAlpha = (1 - p / om) ** 0.9 * (p > 0.9 ? 0.55 + 0.45 * Math.sin(p * 34 + h * 3) : 1); g.strokeStyle = f.r[1]; g.lineWidth = 2.4 - p * 0.7; g.beginPath(); const uc = new Path2D(); for (let i = h; i < f.p.length; i += 2) { const q = f.p[i], x = f.x + q[0] * f.v * u, y = f.y + q[1] * f.v * u + dus; g.moveTo(f.x + q[0] * f.v * v, f.y + q[1] * f.v * v + dus2); g.lineTo(x, y); uc.rect(x - d / 2, y - d / 2, d, d); } g.stroke(); g.fillStyle = f.r[0]; g.fill(uc); } }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    // Uçak: iner, gezgini alır, havalanır
    if (t > 12 && t < 18.4) { const w = Math.min(W * 1.02, 460), iy = yerde - w * 0.2 - boy * 0.1, x1 = W * 0.55;
      if (t < 14) { const q = 1 - (1 - (t - 12) / 2) ** 2.4; ucak(q > 0.45 ? ucakYer : ucakHava, ara(-w * 0.8, x1, q), ara(H * 0.16, iy, sk(0, 0.72, q)), w, 0.16 * (1 - sk(0.5, 0.8, q))); }
      else if (t < 16) ucak(ucakYer, x1, iy + Math.sin(t * 30) * 0.4 * sk(15.7, 16, t), w, 0);
      else { const q = (t - 16) / 2.4, e = q ** 1.9; ucak(q < 0.3 ? ucakYer : ucakHava, x1 + e * W * 0.95, iy - (Math.max(0, q - 0.16) ** 1.7) * H * 0.95, w * (1 - 0.35 * q), -0.42 * sk(0.12, 0.45, q)); } }
    // Gezgin ve çanta
    const gel = yay(3.2, 3.9, t), sola = sk(11.8, 12.9, t), saga = sk(14.3, 15.9, t), uw = Math.min(W * 1.02, 460), px = ara(ara(W * 0.5, W * 0.24, sola), W * 0.55 + uw * 0.18, saga), py = yerde - saga * boy * 0.13, pb = boy * (1 - 0.5 * saga);
    if (t > 3.1 && t < 15.95) {
      const n = t < 4.3 ? 0 : t < 5.15 ? ((t - 4.3) / 0.85) * 8.1 : 8.1 + (((t - 5.15) / 1.5) % 1) * 15.9, y = py + (1 - gel) * (boy + 60);
      const z = g.createRadialGradient(px, y, 4, px, y, 90); z.addColorStop(0, `rgba(3,6,24,${0.55 * (1 - saga)})`); z.addColorStop(1, 'rgba(3,6,24,0)'); g.save(); g.translate(0, y * 0.78); g.scale(1, 0.22); g.fillStyle = z; g.fillRect(px - 90, y - 90, 180, 180); g.restore();
      if (t < 11.8) kisi(Math.min(23, n), px, y, boy);
      else if (t < 12.9) kisi(sola * 15 + 3, px, y, boy, 1, biner, true, 0, 12);
      else if (t < 14.3) kisi(((t - 12.9) / 1.4) * 11.9, px, y, boy, 1, biner, false, 12, 12);
      else kisi(saga * 28 + 3, px, y, pb, 1 - sk(15.65, 15.9, t), biner, false, 0, 12);
      const p = t - 4.98; if (p > 0 && p < 2.6 && canta) { const cy = y - boy * 0.72 - 520 * p + 330 * p * p, cx = px + 34 * p; if (cy < H + 80) { g.save(); g.translate(cx, cy); g.rotate(p * 4.4); g.globalAlpha = 1; const q = boy * 0.27; g.drawImage(canta, -q * 0.36, -q / 2, q * 0.714, q); g.restore(); } }
    }
    // Madalya: döne döne iner, ön yüzünde durur
    const ma = (1 - sk(11.5, 12.1, t)); if (t > 6 && ma > 0) {
      const in_ = sk(6, 8, t), mb = Math.min(W * 0.62, H * 0.3), my = ara(-mb, H * 0.235, 1 - (1 - in_) ** 1.6), sal = Math.sin((t - 8) * 1.7) * 0.03 * sk(8, 8.6, t); g.globalCompositeOperation = 'lighter'; parla(W / 2, my, mb * 1.05, 'rgba(255,214,130,.6)', ma * in_ * 0.8); g.globalCompositeOperation = 'source-over';
      const oturdu = sk(7.7, 8.05, t); if (donus && oturdu < 1) { const f = (1 - (1 - in_) ** 2) * 54, kk = Math.round(f) % 18; g.globalAlpha = ma * (1 - oturdu); g.drawImage(donus, (kk % 6) * 260, Math.floor(kk / 6) * 286, 260, 286, W / 2 - mb * 0.455, my - mb * 0.5, mb * 0.91, mb); }
      if (madalya && oturdu > 0) { const h = mb * (176 / 112), w = h * (560 / 840); g.save(); g.translate(W / 2, my + mb * 0.5 - h); g.rotate(sal); g.globalAlpha = ma * oturdu; g.drawImage(madalya, -w / 2, 0, w, h); g.restore(); const pr = ((t - 8.2) % 2.4) / 0.7; if (pr > 0 && pr < 1) { g.globalCompositeOperation = 'lighter'; parla(W / 2 + mb * (0.25 - 0.1 * pr), my - mb * 0.2, 26, 'rgba(255,255,255,1)', Math.sin(pr * Math.PI) * ma); g.globalCompositeOperation = 'source-over'; } }
    }
    // Bulutların arasından uzaya
    const bg = sk(16.7, 17.6, t) * (1 - sk(18.4, 19.3, t)); if (bg > 0) for (const [x, f, q, v] of bulut) { const y = ((f + (t - 16.7) * 0.62 * v) % 1.25) * H * 1.2 - H * 0.15; g.globalAlpha = bg; g.drawImage(bulutResmi(), x - q, y - q * 0.55, q * 2, q * 1.1); }
    if (t > 18) { const a = sk(18, 19, t), R = Math.min(W * 0.36, H * 0.2) * (0.86 + 0.14 * yay(18, 19.8, t)), x = W / 2, y = H * 0.36 + (1 - a) * 60; kure(t, x, y, R, a);
      const ya = -0.75 + (t - 18.4) * 0.62, yk = [R * 1.24, R * 0.5], nok = (q) => { const X = Math.cos(q) * yk[0], Y = Math.sin(q) * yk[1]; return [x + X * 0.94 - Y * 0.34, y + X * -0.34 + Y * 0.94]; }; // eğik yörünge; uçak öndeyken çizilir
      g.strokeStyle = '#fff'; g.lineWidth = 2; g.setLineDash([1, 9]); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const q0 = ya - i * 0.07, q1 = q0 - 0.07; if (Math.sin(q0) < -0.12) continue; const [ax, ay] = nok(q0), [bx, by] = nok(q1); g.globalAlpha = a * (1 - i / 26) * 0.8; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); } g.setLineDash([]);
      const [ux, uy] = nok(ya), on = Math.sin(ya); if (on > -0.12) { const [vx, vy] = nok(ya + 0.05); g.save(); g.translate(ux, uy); g.rotate(Math.atan2(vy - uy, vx - ux) * 0.9 + (vx < ux ? Math.PI : 0)); g.scale(vx < ux ? -1 : 1, 1); g.globalAlpha = a * sk(-0.12, 0.1, on); if (ucakHava) g.drawImage(ucakHava, -44, -25.5, 88, 51); g.restore(); } }
    // Yazılar
    const hangi = t < 5.9 ? 0 : t < 15.5 ? 1 : 2, a = hangi === 0 ? sk(0.5, 1.2, t) * (1 - sk(3.1, 3.7, t)) : hangi === 1 ? sk(7.9, 8.5, t) * (1 - sk(11.4, 11.9, t)) : sk(19, 19.8, t); if (yazili !== hangi) { yazili = hangi; const y = [SOZ.acilis, SOZ.madalya, SOZ.final][hangi]; yazi.firstChild.textContent = y[0]; yazi.lastChild.textContent = y[1]; yazi.dataset.n = hangi; }
    yazi.style.opacity = a; yazi.style.transform = `translate3d(0,${((1 - a) * 16).toFixed(1)}px,0)`;
    const ra = sk(8.7, 9.3, t) * (1 - sk(11.4, 11.9, t)); rak.style.opacity = ra; if (ra > 0) [...rak.children].forEach((x, i) => { const q = sk(8.7 + i * 0.16, 10.3 + i * 0.16, t), n = sayi(Math.round(RAKAM[i][0] * (1 - (1 - q) ** 3))); if (x.firstChild.textContent !== n) x.firstChild.textContent = n; });
    const sa = sk(20.6, 21.2, t); son.style.opacity = sa; son.style.visibility = sa > 0.02 ? 'visible' : 'hidden'; $('.kt-gec').style.opacity = 0.75 * sk(1.2, 1.8, t) * (1 - sk(18.6, 19.2, t));
  }
  let bitti = false, bas = performance.now(), kay = 0;
  if (sakin) { let n = 0; const dur = [10.9, 23]; ciz(dur[0]); k.el.addEventListener('click', (e) => { if (!e.target.closest('button') && !n) { n = 1; ciz(dur[1]); } }); }
  // Yavaş telefonda tuvalin inceliği düşer, akıcılık kalır
  else { let once = 0, agir = 0; const kare = (z) => { if (bitti || !k.el.isConnected) return; if (once && z - once < 400) { agir = agir * 0.9 + (z - once) * 0.1; if (agir > 27 && O > 0.75) { boyutla(Math.max(0.75, O * 0.7)); agir = 12; } } once = z; ciz((z - bas) / 1000 + kay); requestAnimationFrame(kare); }; requestAnimationFrame((z) => { bas = z; kare(z); }); k.el.addEventListener('click', (e) => { if (e.target.closest('button')) return; const t = (performance.now() - bas) / 1000 + kay, h = BOLUM.find((x) => x > t + 0.05) ?? (t < SON ? SON : 0); if (h) kay += h - t; }); }
  $('[data-bitir]').addEventListener('click', () => k.kapat()); $('[data-paylas]').addEventListener('click', () => kartPaylas(ozet));
  return Object.assign(k, { ciz });
}

// ---------- Madalya: ön yüzü harita, arkası bitiş günü. Rozetlerden ve pasaporttan açılır
export async function madalyaAc() {
  const s = store.get(), o = bitisOzeti(s), rz = s.rozetler?.['tur-81']; if (!o && !rz) return null; await stilYukle(); const n = Math.max(1, bitisSayisi(tur(s))), gun = o?.[4] || rz; // tur kaydı kaybolsa da madalya kalır
  const k = kat({ ad: '81 il madalyası', baslik: '', sinif: 'kt mdl', ic: `<div class="kt-gok" style="opacity:1"></div><div class="tt-kaydir"><button type="button" class="mdl-cevir" aria-label="${SOZ.cevir}" aria-pressed="false"><span class="mdl-ic"><img class="on" src="img/kutlama/madalya.webp" alt="" width="560" height="840"><span class="arka"><img src="img/kutlama/madalya-arka.webp" alt="" width="420" height="460"><b>${esc(tarihYaz(gun)).replace(/ (\d{4})$/, '<br>$1')}</b></span></span></button>
    <div class="mdl-yazi"><h1 class="karsilama">${SOZ.madalya[0]}</h1><p>${esc(n > 1 ? `Türkiye'yi ${n} kez baştan sona yürüdün` : `${tarihYaz(gun)} günü bitirdin`)}</p></div>
    ${o ? `<div class="kt-rakam">${rakamlar(o).map(([x, a]) => `<span><b>${sayi(x)}</b><small>${a}</small></span>`).join('')}</div><div class="kt-son"><button type="button" class="tt-dugme" data-izle>${SOZ.izle}</button><button type="button" class="kt-paylas" data-paylas>${SOZ.paylas}</button></div>` : ''}</div>` });
  k.el.addEventListener('click', (e) => {
    const c = e.target.closest('.mdl-cevir'); if (c) c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true'));
    else if (e.target.closest('[data-izle]')) kutlamaAc({ ozet: o }).catch(() => {});
    else if (e.target.closest('[data-paylas]')) kartPaylas(o);
  });
  return k;
}

// ---------- Posterler. altin: dolu afiş, altın Türkiye'de her ilin içinde kendi yerleri, çevresinde öteki yerler taş kabartma. tas: sade koyu kabartma.
// Zeminler hazır resimdir (tools/poster), yol ve yazılar cihazda çizilir. Hikâyede üst ve alt 250 pikseli Instagram kapatır, orada yazı yok
// BOYLAR: [ad, en, boy, çizim katı]. y: zeminin üstten kesilen payı ve yazı satırları, 1080 enine göre. koyu: yazı arkasında zemini karartan [baş, son] şeritler
export const BOYLAR = { hikaye: ['Hikâye', 1080, 1920, 1], gonderi: ['Gönderi', 1080, 1350, 1], duvar: ['50 × 70', 2160, 3024, 2] };
export const POSTERLER = {
  altin: { ad: 'Dolu afiş', zemin: 'img/kutlama/poster-altin.webp', x: 22, y: 686.33, k: 1036 / 3576, kal: [500, 700, 600, 600], yol: ['#FFFDF4', '#FFF6DE', '#FBEBC6'], isik: 'rgba(60,24,0,.7)', sayi: '#ECC074', soluk: '#C4BCB2',
    yer: { hikaye: [0, [392, 482, 80, 1390, 1444, 1540, 1577, 1614]], gonderi: [330, [128, 212, 72, 958, 1008, 1098, 1134, 1206]], duvar: [240, [190, 280, 80, 1076, 1130, 1230, 1267, 1356]] } },
  tas: { ad: 'Sade', zemin: 'img/kutlama/poster.webp', x: 40, y: 588.87, k: 1000 / 3576, kal: [300, 600, 400, 500], yol: ['#FFE9B0', '#F6C766', '#DDA243'], isik: 'rgba(255,178,64,.55)', sayi: '#DEB26A', soluk: '#A29C95',
    yer: { hikaye: [0, [372, 456, 74, 1268, 1322, 1442, 1480, 1580]], gonderi: [300, [136, 214, 68, 900, 950, 1058, 1095, 1192]], duvar: [190, [180, 264, 74, 1066, 1120, 1240, 1278, 1362]] } },
};
const uzanti = (bicim, boy) => (bicim === 'altin' || boy === 'duvar' ? 'jpg' : 'png');
// Yol köşesiz: il merkezlerinden geçen yumuşak eğri
const egri = (n) => { const p = new Path2D(), a = [n[0], ...n, n.at(-1)], u = 0.1; p.moveTo(...n[0]); for (let i = 1; i < a.length - 2; i++) p.bezierCurveTo(a[i][0] + (a[i + 1][0] - a[i - 1][0]) * u, a[i][1] + (a[i + 1][1] - a[i - 1][1]) * u, a[i + 1][0] - (a[i + 2][0] - a[i][0]) * u, a[i + 1][1] - (a[i + 2][1] - a[i][1]) * u, ...a[i + 1]); return p; };
export async function kartGorseli(o, boy = 'gonderi', iz = bitisYolu(store.get()), bicim = 'altin') {
  const B = POSTERLER[bicim], [ust, [b1, b2, bp, ay, aa, ry, ra, iy]] = B.yer[boy];
  await Promise.all([...new Set([...B.kal, 600])].map((q) => document.fonts?.load(`${q} 80px Onest`, 'aığşİĞŞ81'))).catch(() => {});
  const [zemin, simge] = await Promise.all([resim(B.zemin), resim('icons/icon-512.png')]); if (!zemin) return null;
  const [, W, H, K] = BOYLAR[boy], t = document.createElement('canvas'); t.width = W; t.height = H; const g = t.getContext('2d'); if (!g) return null; g.scale(K, K);
  const z = zemin.width / 1080, h = H / K; g.imageSmoothingQuality = 'high'; g.drawImage(zemin, 0, ust * z, 1080 * z, h * z, 0, 0, 1080, h);
  if (bicim === 'altin') for (const [a, b, e] of [[b1 - 92, b2 - 12, 110], [ay - 150, iy + 46, Math.max(40, Math.min(120, ay - 1270 + ust))]]) { const q = g.createLinearGradient(0, a - e, 0, b + e), n = b - a + 2 * e; for (let i = 0; i <= 8; i++) { const u = i / 8, v = u * u * (3 - 2 * u) * 0.7; q.addColorStop((u * e) / n, `rgba(8,9,13,${v})`); q.addColorStop(1 - (u * e) / n, `rgba(8,9,13,${v})`); } g.fillStyle = q; g.fillRect(0, a - e, 1080, n); }
  // Yol: altında gölgesi, çevresinde sıcak ışığı
  const yollar = iz.map((l) => l.map((p) => [B.x + IL[p].x * B.k, B.y - ust + IL[p].y * B.k])), al = g.createLinearGradient(40, 0, 1040, 0); B.yol.forEach((r, i) => al.addColorStop(i / 2, r)); g.lineJoin = g.lineCap = 'round';
  for (const n of yollar) {
    if (n.length < 2) { g.fillStyle = al; g.beginPath(); g.arc(...n[0], 3.4, 0, 6.3); g.fill(); continue; }
    const p = egri(n), ciz = (renk, kal, sy, bul, dx = 0) => { g.save(); g.shadowColor = renk; g.shadowBlur = bul * K; g.shadowOffsetX = dx * K; g.shadowOffsetY = sy * K; g.strokeStyle = al; g.lineWidth = kal; g.stroke(p); g.restore(); };
    ciz('rgba(0,0,0,.8)', 2.4, 2.4, 3, 2); ciz(B.isik, 2.4, 0, bicim === 'altin' ? 5 : 12); g.strokeStyle = al; g.lineWidth = 2.6; g.stroke(p);
  }
  // Kumlu doku: koyu geçişlerde basamak görünmesin
  const d = document.createElement('canvas'); d.width = d.height = 256; const q = d.getContext('2d'), v = q.createImageData(256, 256), rs = rastgele(5); for (let i = 0; i < v.data.length; i += 4) { v.data[i] = v.data[i + 1] = v.data[i + 2] = rs() < 0.5 ? 0 : 255; v.data[i + 3] = rs() * 9; } q.putImageData(v, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(d, 'repeat'); g.fillRect(0, 0, W, H); g.restore();
  // Yazılar: uzun sayı kutusuna sığana kadar küçülür; ar: harf arası
  const yaz = (s, x, y, px, kalin, renk, ar = 0, en = 960) => { g.fillStyle = renk; g.textAlign = 'left'; const hr = [...s]; let b = px, w; do { g.font = `${kalin} ${b}px Onest, sans-serif`; w = ar ? hr.reduce((t, c) => t + g.measureText(c).width + (ar * b) / px, 0) - (ar * b) / px : g.measureText(s).width; b -= 1; } while (w > en && b > 16); b += 1; let k = x - w / 2; if (!ar) g.fillText(s, k, y); else for (const c of hr) { g.fillText(c, k, y); k += g.measureText(c).width + (ar * b) / px; } return w; };
  const AK = '#F3ECE0', SOLUK = B.soluk; SOZ.poster.forEach((s, i) => yaz(s, 540, [b1, b2][i], bp, B.kal[0], AK));
  yaz(sayi(o[0]), 540, ay, 158, B.kal[1], B.sayi, -5, 920); yaz('ADIM', 540, aa, 26, B.kal[3], SOLUK, 12);
  [[210, sayi(o[1]), 'KİLOMETRE'], [540, sayi(o[2]), 'GÜN'], [870, tarihYaz(o[4]), 'VARIŞ']].forEach(([x, a, b]) => { yaz(a, x, ry, 42, B.kal[2], AK, 0, 300); yaz(b, x, ra, 19, B.kal[3], SOLUK, 5); }); g.fillStyle = '#4A443E'; for (const x of [375, 705]) g.fillRect(x, ry - 38, 1, 78);
  g.font = '600 48px Onest, sans-serif'; const e = 62, w = g.measureText('Kiloa').width, x0 = 540 - (e * 1.28 + w) / 2; if (simge) g.drawImage(simge, x0, iy, e, e); g.fillStyle = AK; g.fillText('Kiloa', x0 + e * 1.28, iy + e * 0.775);
  return new Promise((ok) => { t.toBlob(ok, uzanti(bicim, boy) === 'jpg' ? 'image/jpeg' : 'image/png', 0.95); });
}
/** Paylaşmadan önceki bakış: boy seçilir, sonra Instagram (kurulu değilse telefonun paylaşma penceresi) ya da kaydetme. Hiçbir şey kendiliğinden gitmez */
export async function kartPaylas(o) {
  const hazir = {}; let boy = 'hikaye', bicim = 'altin', kapandi = false; const dugmeler = (ad, veri, l, sec) => `<div class="pst-boy" role="group" aria-label="${ad}">${l.map(([a, y]) => `<button type="button" data-${veri}="${a}" aria-pressed="${a === sec}">${y}</button>`).join('')}</div>`;
  const k = kat({ ad: 'Poster', baslik: '', sinif: 'kt pst', onKapat: () => { kapandi = true; for (const h of Object.values(hazir)) h.then((x) => x && URL.revokeObjectURL(x.u)).catch(() => {}); }, ic: `<div class="kt-gok" style="opacity:1"></div><div class="pst-on"><img alt="81 il posteri" hidden></div>
    <div class="pst-sec">${dugmeler('Posterin görünümü', 'bicim', Object.entries(POSTERLER).map(([a, x]) => [a, x.ad]), bicim)}${dugmeler('Posterin boyu', 'boy', Object.entries(BOYLAR).map(([a, x]) => [a, x[0]]), boy)}</div>
    <div class="pst-alt"><button type="button" class="tt-dugme" data-gonder>${ikon('paylas')}<span>${SOZ.instagram}</span></button><button type="button" class="kt-paylas" data-kaydet>Kaydet</button></div>` });
  const al = () => { const c = `${bicim}-${boy}`; return hazir[c] ??= kartGorseli(o, boy, undefined, bicim).then((x) => { if (!x) delete hazir[c]; return x ? { c, b: x, u: URL.createObjectURL(x) } : null; }); }, im = k.el.querySelector('.pst-on img');
  const goster = async () => { const b = boy, x = await al().catch(() => null); if (kapandi || !x || x.c !== `${bicim}-${boy}`) return; im.src = x.u; im.hidden = false; im.style.aspectRatio = `${BOYLAR[b][1]} / ${BOYLAR[b][2]}`; };
  let mesgul = false;
  k.el.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-boy], [data-bicim]'); if (b) { boy = b.dataset.boy || boy; bicim = b.dataset.bicim || bicim; for (const x of b.parentNode.children) x.setAttribute('aria-pressed', String(x === b)); goster(); return; }
    const gonder = !!e.target.closest('[data-gonder]'); if ((!gonder && !e.target.closest('[data-kaydet]')) || mesgul) return; mesgul = true;
    try { const [m, x] = await Promise.all([import('./paylas.js'), al().catch(() => null)]), ad = `kiloa-81-il-${boy}.${uzanti(bicim, boy)}`; await (gonder ? m.gorselPaylas(x?.b, ad, '81 il', 'instagram') : m.gorselKaydet(x?.b, ad)); } finally { mesgul = false; }
  });
  goster(); return k;
}
