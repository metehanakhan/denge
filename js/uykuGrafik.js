// Hipnogram: gecenin evreleri uyku ölçümündeki kuralla çizilir. Yukarıdan aşağıya Uyanık, REM, Hafif, Derin; her evre gerçek
// süresi kadar yer tutar, evreler kesintisizdir, her geçiş dikey bir bağlantıdır, altta gerçek saatler durur. Evresi ölçülmeyen
// gecede evre çizilmez: yalnız yatış ve kalkış. Kullanan: js/uykuEkran.js (ayrıntı, parmakla gezilir), js/saglikPano.js (kutu).
import { esc } from './ui.js';

export const EVRE = { u: 'Uyanık', r: 'REM', h: 'Hafif', d: 'Derin', x: 'Ölçülmedi' };
const KAT = { u: 0, r: 1, h: 2, d: 3 };
const dk = (s) => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
export const saatOku = (d) => { const x = ((Math.round(d) % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}.${String(x % 60).padStart(2, '0')}`; };
/** Saf: 'h40 d55 …' → [{ k, bas, dk }] (bas: yatıştan dakika) */
export function evreParcalari(c) { let b = 0; return String(c || '').split(' ').filter(Boolean).map((x) => { const p = { k: x[0], bas: b, dk: +x.slice(1) }; b += p.dk; return p; }); }
const geceSuresi = (u) => ((dk(u.kalkis) - dk(u.yatis) + 1440) % 1440) || 1440;

/** Saf: parçaların çizimdeki yeri [{ …, x0, x1 }]. Çok kısa uyanma da görünsün diye en az genişlik var; pay uzunlardan alınır */
export function yerlestir(l, G, enAz) {
  const top = l.reduce((a, p) => a + p.dk, 0) || 1, g = l.map((p) => (p.dk / top) * G), kisa = g.map((x) => x < enAz);
  const fazla = g.reduce((a, x) => a + Math.max(0, enAz - x), 0), uzun = g.reduce((a, x, i) => a + (kisa[i] ? 0 : x - enAz), 0) || 1;
  let x = 0; return l.map((p, i) => { const w = kisa[i] ? enAz : g[i] - ((g[i] - enAz) / uzun) * fazla, o = { ...p, x0: x, x1: x + w }; x += w; return o; });
}
const n1 = (x) => +x.toFixed(2);
// Köşeleri yuvarlatılmış kapalı çizgi. nok: [x, y, yarıçap]
function yuvarla(nok) {
  let d = ''; const L = nok.length, uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (let i = 0; i < L; i++) {
    const a = nok[(i + L - 1) % L], p = nok[i], b = nok[(i + 1) % L], r = Math.min(p[2], uz(a, p) / 2, uz(p, b) / 2), t = (q) => { const u = uz(p, q) || 1; return [p[0] + ((q[0] - p[0]) / u) * r, p[1] + ((q[1] - p[1]) / u) * r]; };
    const [ax, ay] = t(a), [bx, by] = t(b); d += `${i ? 'L' : 'M'}${n1(ax)} ${n1(ay)}Q${n1(p[0])} ${n1(p[1])} ${n1(bx)} ${n1(by)}`;
  }
  return `${d}Z`;
}
/** Saf: evrelerin tek parça dış çizgisi. kat: kat yüksekliği, en: şeridin kalınlığı, bag: bağlantının eni */
export function hipnoYol(l, { kat, en, bag, r }) {
  const c = bag / 2, ust = [], alt = [], Y = (p) => KAT[p.k] * kat + (kat - en) / 2;
  l.forEach((p, i) => {
    const s = l[i + 1], y0 = Y(p), y1 = y0 + en;
    if (!i) { ust.push([p.x0, y0, r]); alt.push([p.x0, y1, r]); }
    if (!s) { ust.push([p.x1, y0, r]); alt.push([p.x1, y1, r]); return; }
    const T = p.x1, z0 = Y(s), z1 = z0 + en, in_ = z0 > y0, k = Math.min(r, 4);
    ust.push([T + (in_ ? c : -c), y0, in_ ? r : k], [T + (in_ ? c : -c), z0, in_ ? k : r]);
    alt.push([T + (in_ ? -c : c), y1, in_ ? k : r], [T + (in_ ? -c : c), z1, in_ ? r : k]);
  });
  return yuvarla([...ust, ...alt.reverse()]);
}
let sira = 0;
const OLCU = { buyuk: { G: 252, kat: 44, en: 28, bag: 1.5, r: 5, enAz: 2.6 }, kucuk: { G: 236, kat: 26, en: 17, bag: 1.2, r: 3.5, enAz: 2.4 } };
/** Gecenin çizimi. kucuk: Sağlık'taki kutu. gez: parmakla gezilir (hipnoGez) */
export function geceCizimi(u, { kucuk = false, gez = false } = {}) {
  if (!u?.yatis || !u?.kalkis) return '';
  const bas = dk(u.yatis), sure = geceSuresi(u), ham = evreParcalari(u.evre?.c), o = kucuk ? OLCU.kucuk : OLCU.buyuk, { G, kat } = o, B = kat * 4, no = ++sira;
  const saatler = [], adim = 120;
  for (let d = Math.ceil((bas + 1) / 60) * 60; d < bas + sure; d += 60) saatler.push([((d - bas) / sure) * 100, d]);
  const yaz = saatler.filter(([p, d]) => d % adim === 0 && p > 21 && p < 79);
  const eksen = `<div class="hg-saat"><b>${saatOku(bas)}</b>${yaz.map(([p, d]) => `<span${p < 32 || p > 60 ? ' class="yan"' : ''} style="left:${p.toFixed(1)}%">${saatOku(d)}</span>`).join('')}<b>${saatOku(bas + sure)}</b></div>`;
  const ad = `${saatOku(bas)} ile ${saatOku(bas + sure)} arası uyku${ham.length ? `; ${evreSureleri(u).map((x) => `${x.ad} ${Math.round(x.dk)} dakika`).join(', ')}` : ''}`;
  if (!ham.length) return `<div class="hip tek${kucuk ? ' kucuk' : ''}" role="img" aria-label="${esc(ad)}"><div class="hg-tek"></div>${eksen}</div>`;
  const l = yerlestir(ham, G, o.enAz), bolum = []; // ölçülmeyen aralık çizimi böler
  for (const p of l) { if (p.k === 'x' || !(p.k in KAT)) bolum.push([]); else (bolum.at(-1) || (bolum.push([]), bolum.at(-1))).push(p); }
  const d = bolum.filter((b) => b.length).map((b) => hipnoYol(b, o)).join('');
  return `<div class="hip${kucuk ? ' kucuk' : ''}" role="img" aria-label="${esc(ad)}"><div class="hg-ad" aria-hidden="true">${['u', 'r', 'h', 'd'].map((k) => `<span>${EVRE[k]}</span>`).join('')}</div>
    <div class="hg-cizim"${gez ? ' data-hg-gez' : ''}><svg viewBox="0 0 ${G} ${B}" aria-hidden="true"><defs><linearGradient id="hg${no}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${B}">${['u', 'r', 'h', 'd'].map((k, i) => `<stop offset="${(i * 25 + 6)}%" class="hs-${k}"/><stop offset="${(i * 25 + 19)}%" class="hs-${k} alt"/>`).join('')}</linearGradient></defs>
      ${[0, 1, 2, 3].map((i) => `<path class="hg-kat" d="M0 ${n1((i + .5) * kat)}H${G}"/>`).join('')}${kucuk ? '' : saatler.map(([p]) => `<path class="hg-saatc" d="M${n1((p / 100) * G)} 0V${B}"/>`).join('')}
      <g class="hg-govde"><path class="hg-hale" d="${d}" stroke="url(#hg${no})" fill="url(#hg${no})"/><path d="${d}" fill="url(#hg${no})"/></g>${gez ? `<path class="hg-im" d="M0 -6V${B + 4}"/>` : ''}</svg>${gez ? '<span class="hg-tut" aria-hidden="true"></span>' : ''}</div>${eksen}</div>`;
}
/** Parmakla gezme: çizgi parmağın altındaki ana gelir, oku({ saat, ad, dk } | null) yazar. gece(): çizilen kayıt */
export function hipnoGez(kok, gece, oku) {
  let bitis;
  const yer = (e) => {
    const c = e.target.closest?.('[data-hg-gez]') || kok.querySelector('[data-hg-gez].gez'), u = gece(); if (!c || !u?.evre?.c) return;
    const q = c.getBoundingClientRect(), G = OLCU.buyuk.G, x = Math.min(G - .5, Math.max(.5, ((e.clientX - q.left) / q.width) * G)), p = yerlestir(evreParcalari(u.evre.c), G, OLCU.buyuk.enAz).find((a) => x <= a.x1);
    if (!p) return;
    clearTimeout(bitis); c.classList.add('gez'); c.querySelector('.hg-im').style.transform = `translateX(${x.toFixed(1)}px)`; c.querySelector('.hg-tut').style.left = `${((x / G) * 100).toFixed(2)}%`;
    const oran = evreParcalari(u.evre.c).reduce((a, y) => a + y.dk, 0) / geceSuresi(u) || 1;
    oku({ saat: saatOku(dk(u.yatis) + (p.bas + ((x - p.x0) / (p.x1 - p.x0)) * p.dk) / oran), ad: EVRE[p.k], dk: p.dk });
  };
  const birak = () => { clearTimeout(bitis); bitis = setTimeout(() => { kok.querySelector('[data-hg-gez]')?.classList.remove('gez'); oku(null); }, 1400); };
  kok.addEventListener('pointerdown', (e) => { if (e.target.closest?.('[data-hg-gez]')) yer(e); });
  kok.addEventListener('pointermove', (e) => { if (e.target.closest?.('[data-hg-gez]') && (e.pointerType === 'mouse' || e.buttons)) yer(e); });
  for (const t of ['pointerup', 'pointercancel', 'pointerout']) kok.addEventListener(t, (e) => { if (e.target.closest?.('[data-hg-gez]')) birak(); });
}
/** Saf: toplamı tam 100 olan yüzdeler (kalan en büyük kesirliye eklenir) */
export function yuzde(l) { const t = l.reduce((a, x) => a + x, 0) || 1, h = l.map((x) => (x / t) * 100), o = h.map(Math.floor); let k = 100 - o.reduce((a, x) => a + x, 0); for (const i of h.map((x, i) => [x - o[i], i]).sort((a, b) => b[0] - a[0]).map((x) => x[1])) if (k-- > 0) o[i]++; return o; }
/** Saf: evre satırları; grafikteki sırayla ad, süre, pay ve ince çubuk (uyanma sayısı Uyanık satırında) */
export function evreSatirlari(u, sureYaz) {
  const l = evreSureleri(u), top = l.reduce((a, x) => a + x.dk, 0) || 1, uyanma = evreParcalari(u.evre?.c).filter((p) => p.k === 'u').length;
  const s = ['u', 'r', 'h', 'd', 'x'].map((k) => l.find((x) => x.k === k)).filter(Boolean), pay = yuzde(s.map((x) => x.dk));
  return l.length ? `<dl class="uy-evreler">${s.map((x, i) => `<div class="uy-${x.k}"><dt>${x.ad}${x.k === 'u' && uyanma ? `<small>${uyanma} kez</small>` : ''}</dt><dd><b>${sureYaz(x.dk)}</b><em>%${pay[i]}</em></dd><i aria-hidden="true"><u style="width:${((x.dk / top) * 100).toFixed(1)}%"></u></i></div>`).join('')}</dl>` : '';
}
/** Evre süreleri: [{ k, ad, dk, oran }] (oran: uyku içindeki pay; uyanık ayrı) */
export function evreSureleri(u) {
  const e = u?.evre;
  if (e) { const top = e.d + e.r + e.h + (e.x || 0); return [['d', e.d], ['r', e.r], ['h', e.h], ['u', e.u], ['x', e.x || 0]].filter(([k, v]) => v > 0 || !'ux'.includes(k)).map(([k, v]) => ({ k, ad: EVRE[k], dk: v, oran: k === 'u' || !top ? null : Math.round((v / top) * 100) })); }
  // Eski kayıtta yalnız yüzde var: süre toplamdan
  if (u?.derin == null || !(u.saat > 0) || (!u.derin && !u.rem)) return [];
  const t = u.saat * 60, d = (t * u.derin) / 100, r = (t * u.rem) / 100;
  return [['d', d, u.derin], ['r', r, u.rem], ['h', t - d - r, 100 - u.derin - u.rem]].map(([k, v, o]) => ({ k, ad: EVRE[k], dk: Math.round(v), oran: o }));
}
