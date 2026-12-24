// Türkiye turunun haritası (SVG): 81 il parselli kabartma, dağlar, ormanlar, göller, yol ve durak resimleri. Renkler css/turkiye.css'te
// (iki tema), bu yüzden tema değişince yeniden çizilmez. Birim: js/turkiyeIller.js HARITA (3576 × 1510).
import { IL, HARITA, nokta } from './turkiyeIller.js';
import { durak, durakAdi } from './turkiyeRota.js';
import { sahneKesit, rastgele, balon } from './turkiyeCizim.js';
import { esc } from './ui.js';
import { golKiyisi, GOLLER, golSvg, gorunenGoller, goleDeger } from './turkiyeGol.js';
import { DAGLAR, gorunenDaglar, dagaDeger, dagSvg, yanlisYan } from './turkiyeDag.js';

const n0 = Math.round;
export const yer = (k) => { const i = IL[k]; if (i) return [i.x, i.y]; const d = durak(k); return nokta(d.boylam, d.enlem); };
export const U_RESIM = 3.6; // bundan yakında (harita birimi / px) yolun dışındaki illerin resimleri de görünür
// Resmin ilin içinde kayabileceği yerler (ilin genişliğine oran), ortaya yakın olan önce
const KAYMA = []; for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) if (Math.hypot(x, y) <= 4.2) KAYMA.push([x * 0.085, y * 0.075]); KAYMA.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
// Nokta ilin sınırları içinde mi
const SINIR = {}, ildeMi = (il, X, Y) => {
  const L = (SINIR[il.plaka] ||= il.d.split('M').slice(1).map((parca) => { const l = [], n = parca.match(/-?\d+/g).map(Number); let x = 0, y = 0; for (let i = 0; i < n.length; i += 2) l.push([(x += n[i]), (y += n[i + 1])]); return l; }));
  let ic = false; for (const q of L) for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > Y !== q[j][1] > Y && X < ((q[j][0] - q[i][0]) * (Y - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) ic = !ic;
  return ic;
};
const KAYMA_ACIK = []; for (let x = -11; x <= 11; x++) for (let y = -11; y <= 11; y++) if (Math.hypot(x, y) <= 11) KAYMA_ACIK.push([x * 0.0425, y * 0.0425]); KAYMA_ACIK.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
// Göllü ve dağlı ilin resmi nereye kayabilir: kendi ilinin içinde ve sıradağın doğru yanında kalan yerler (ağır hesap, bir kez yapılır); genis: komşusuna taşabilen seyrek liste
const ACIK_YER = new Map(), acikYer = (i, en, genis) => {
  const ad = `${i.plaka} ${Math.round(en)} ${genis}`; if (ACIK_YER.has(ad)) return ACIK_YER.get(ad);
  const hat = Object.values(DAGLAR).filter((d) => d.hat), l = (genis ? KAYMA : KAYMA_ACIK).map(([dx, dy]) => [i.ax + dx * en, i.ay + dy * en]).filter(([x, y]) => (en === i.en || Math.abs(y - i.ay) <= i.en * 0.3) && (genis || ildeMi(i, x, y)) && !hat.some((d) => yanlisYan(d, i.plaka, x, y)));
  ACIK_YER.set(ad, l); return l;
};
const KISA = { 3: 'Afyon', 46: 'K. Maraş', 63: 'Ş. Urfa', 24: 'Erzincan' };

// Yolun eğrisi: duraklardan geçen yumuşak çizgi; her noktada yolun başından km
const egriOnbellek = new Map();
function egri(yol) {
  if (egriOnbellek.has(yol.id)) return egriOnbellek.get(yol.id);
  const p = yol.duraklar.map((d) => [...yer(d.k), d.km]), o = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], e = p[Math.min(i + 2, p.length - 1)];
    // Sapma: iki durağın arası dümdüz olmasın (gerçek bir yol gibi hafifçe kıvrılsın)
    const dx = c[0] - b[0], dy = c[1] - b[1], s = (i % 2 ? 1 : -1) * 0.05;
    for (let j = 0; j < 18; j++) {
      const t = j / 18, k = s * Math.sin(t * Math.PI * 2), f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t ** 3);
      o.push([f(0) - dy * k, f(1) + dx * k, b[2] + (c[2] - b[2]) * t]);
    }
  }
  o.push(p.at(-1));
  egriOnbellek.set(yol.id, o);
  return o;
}
export function kmYeri(yol, km) {
  const e = egri(yol); let i = e.findIndex((q) => q[2] >= km);
  if (i <= 0) return i ? e.at(-1) : e[0];
  const a = e[i - 1], b = e[i], t = (km - a[2]) / Math.max(1e-6, b[2] - a[2]);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, km];
}
const cizgi = (l) => (l.length > 1 ? 'M' + l.map((q) => `${n0(q[0])} ${n0(q[1])}`).join('L') : '');

// Ağaçlar: [boylam, enlem]; gerçek yerlerine yakın süs, ölçü değil. Dağlar js/turkiyeDag.js, göller js/turkiyeGol.js
const AGAC = [[31.9, 40.95], [31.3, 40.65], [31.75, 40.55], [30.6, 40.55], [32.35, 41.2], [33.1, 41.65], [34.4, 41.6], [35.4, 41.45], [36.9, 40.8], [38.0, 40.75], [39.0, 40.75], [40.2, 40.85], [41.6, 41.15], [27.6, 41.75], [27.3, 41.55], [28.2, 41.4], [28.6, 39.75], [28.1, 39.4], [28.6, 37.3], [29.3, 37.15], [30.9, 37.35], [32.9, 36.6], [36.4, 37.35], [35.9, 41.0], [29.9, 39.9]];
const agac = (x, y, s) => `<g transform="translate(${n0(x)} ${n0(y)}) scale(${s.toFixed(2)})" class="tt-agac"><path class="a" d="M-3.600 0L0-6.500L3.600 0ZM-2.700-4L0-11L2.700-4Z"/><path class="b" d="M0 0V-11L2.700-4H1.500L3.600 0Z"/></g>`;

// Bulunulan yerin işareti (çapı 48 birim)
export const SEN = `<circle class="hale" r="24"/><circle class="hale" r="16"/><circle r="11.500" fill="#fff"/><circle r="8.800" fill="#1FA866"/><g fill="#fff"><ellipse cx="-2.100" cy="-1.400" rx="1.600" ry="2.600" transform="rotate(-8)"/><circle cx="-2.400" cy="2.800" r="1.200"/><ellipse cx="2.100" cy=".4" rx="1.600" ry="2.600" transform="rotate(8)"/><circle cx="2.100" cy="4.400" r="1.200"/></g>`;
// Yön tabelası: ile varınca gezgin diker, o ilin kalıcı işaretidir; üstünde ilin kendi adı yazar. Direğin dibi (0, 0), boyu 44 birim.
// Dört boy tahta: [en, direğin x'i, yazının ortası x, y, yazıya kalan en]; resimler 3 kat (tools dışı üretim: aynı ışıkta 3B)
export const TABELA_YERI = [13, 7];
const TAHTA = [[26.67, 11.33, 13.93, 11.54, 41], [37.33, 15, 19.17, 11.41, 63], [48.67, 19, 24.89, 11.25, 87], [60, 23, 30.61, 11.1, 111]], DIP = 43.93, PUNTO = 14.4;
const harfEni = (ad) => [...ad].reduce((t, h) => t + (/[mMwW]/.test(h) ? 0.88 : /[ıiİIlj.]/.test(h) ? 0.29 : /[frt]/.test(h) ? 0.4 : /[A-ZÇĞÖŞÜ]/.test(h) ? 0.7 : 0.58), 0) * PUNTO;
const tahta = (p) => { const w = harfEni(IL[p].ad); return TAHTA.findIndex((t, i) => i === 3 || w <= t[4]); };
/** Tabelanın kapladığı yer (px): x, y, en, boy; dibine göre */
export const tabelaKutusu = (p) => { const t = TAHTA[tahta(p)]; return [-t[1], -DIP, t[0], DIP + 3]; };
export function tabelaIc(p) {
  const i = tahta(p), [en, x, a, b, sig] = TAHTA[i], ad = IL[p].ad, w = harfEni(ad);
  return `<ellipse cx="2" cy=".6" rx="8" ry="2.300" fill="#0B1020" fill-opacity=".3"/><image href="img/gezgin/tabela${i}.webp" x="${-x}" y="${-DIP}" width="${en}" height="46.670" decoding="sync"/><text transform="matrix(.4764 -.0763 .0333 .489 ${(a - x).toFixed(2)} ${(b - DIP).toFixed(2)})" x="-3.500" y="5" font-size="${PUNTO}"${w > sig ? ` textLength="${sig}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(ad)}</text>`;
}
const tabelaSvg = (p, x, y, s) => `<g class="tt-tabela" transform="translate(${n0(x)} ${n0(y)}) scale(${s.toFixed(2)})">${tabelaIc(p)}</g>`;
// Tabelanın dibi için denenecek kaymalar (px): önce olağan yeri, sonra gitgide uzağı
const TABELA_KAYMA = [[0, 0], ...[12, 22, 34, 46, 60].flatMap((r) => [0, 1, 7, 2, 6, 3, 5, 4].map((a) => [Math.round(r * Math.cos((a * Math.PI) / 4)), Math.round(r * Math.sin((a * Math.PI) / 4) * 0.9)]))];
/** Tabelaların dibi (harita birimi): adlar gezginin, halkasının ve komşu tabelaların altında kalmaz; yer açmak için ilin içinde biraz kayar */
export function tabelaYerleri(iller, u, dolu = []) {
  const t = tabelaBoyu(u) * u, kes = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
  const diz = (sira) => { const kon = [], yerler = new Map(); let kapali = 0; for (const p of sira) {
    const [x, y] = yer(p), [a, b, w, h] = tabelaKutusu(p); let en = null;
    for (const [dx, dy] of TABELA_KAYMA) {
      if (Math.hypot(dx, dy) * t > Math.max(24 * t, IL[p].en * 0.5)) continue;
      const X = x + (TABELA_YERI[0] + dx) * t, Y = y + (TABELA_YERI[1] + dy) * t, tam = [X + a * t, Y + b * t, w * t, h * t], ad = [tam[0], tam[1], tam[2], h * 0.42 * t];
      const kotu = [...dolu.map((q) => kes(ad, q)), ...kon.map((q) => kes(ad, q.tam) + kes(tam, q.ad))].reduce((m, q) => m + q, 0) / (ad[2] * ad[3]);
      if (!en || kotu < en.kotu - 0.02) en = { X, Y, tam, ad, kotu }; if (kotu < 0.02) break;
    }
    kon.push(en); kapali += en.kotu; yerler.set(p, [en.X, en.Y, en.tam, en.kotu]);
  } return { yerler, kapali }; };
  // Dar iller önce yer seçer; adı kapanan olursa öne alınıp yeniden denenir
  let sira = [...iller].sort((a, b) => IL[a].en - IL[b].en), iyi = null;
  for (let i = 0; i < 4; i++) { const r = diz(sira); if (!iyi || r.kapali < iyi.kapali) iyi = r; const kotu = sira.filter((p) => r.yerler.get(p)[3] > 0.05); if (!kotu.length || u > 6) break; sira = [...kotu, ...sira.filter((p) => !kotu.includes(p))]; }
  return iyi.yerler;
}
export const tabelaBoyu = (u) => (u <= 2.3 ? 1 : Math.max(0.4, 2.3 / u)); // uzaktan bakınca küçülür ki iller ve adlar açık kalsın
/* Zemin: kıyı parıltısı, gölge, illerin yanı ve yüzü; geçilen iller biraz yukarıda durur. Kalınlıklar yakınlığa (u) bağlıdır: gezilen
   haritada zemin bir kez kurulur, zeminAyarla yalnız kalınlıkları ve kaymaları değiştirir (yollar yeniden okunmaz). */
const KIYI = [20, 12, 6], kenar = (l) => Object.entries(Object.groupBy ? Object.groupBy(l, (i) => i.b) : l.reduce((m, i) => { (m[i.b] ??= []).push(i); return m; }, {})).map(([b, q]) => `<path class="yan b-${b}" d="${q.map((i) => i.d).join('')}"/>`).join('');
const kayma = (u, kal) => { const h = kal * u, k = 3.4 * u; return { golge: h * 2.1, kapali: [3, 2, 1].map((j) => (h * j) / 3), acik: [3, 2, 1].map((j) => -k + ((h + k) * j) / 3), yuz: -k }; };
export function zeminIc(kapali, acik, u, kal) {
  const q = kayma(u, kal), t = (y) => `transform="translate(0 ${n0(y)})"`, butun = [...kapali, ...acik].map((i) => i.d).join(''), yuz = (l, s) => l.map((i) => `<path class="yuz${s} b-${i.b}" data-il="${i.plaka}" d="${i.d}"/>`).join('');
  const kat = (l, w, ys, y, s) => (l.length ? `<g data-z="${s ? 'acik' : 'kapali'}" stroke-width="${n0(w * u)}">${ys.map((x) => `<g ${t(x)}>${kenar(l)}</g>`).join('')}<g${y ? ` ${t(y)}` : ''}>${yuz(l, s)}</g></g>` : '');
  return `<g data-z="kiyi">${KIYI.map((w, i) => `<path class="tt-kiyi k${i}" d="${butun}" stroke-width="${n0(w * 2 * u)}"/>`).join('')}<path class="tt-golge" d="${butun}" ${t(q.golge)}/></g>` + kat(kapali, 0.9, q.kapali, 0, '') + kat(acik, 1.2, q.acik, q.yuz, ' gecti');
}
export function zeminAyarla(el, u, kal = 5) { // çizgi kalınlıkları css'te ekran pikselidir (vector-effect), yalnız kaymalar değişir
  const q = kayma(u, kal), t = (e, y) => e.setAttribute('transform', `translate(0 ${y.toFixed(1)})`);
  for (const g of el.children) {
    if (g.dataset.z === 'kiyi') t(g.children[3], q.golge); else { q[g.dataset.z].forEach((y, i) => t(g.children[i], y)); if (g.dataset.z === 'acik') t(g.children[3], q.yuz); }
  }
}

/**
 * @param {{ pencere: number[], en: number (ekrandaki genişlik, px), gecilen: Set<number>, yol?: object, km?: number, iller?: number[],
 *   adlar?: 'hepsi'|'sigan'|'', sus?: boolean, kal?: number, etiket: string }} o
 * gorunen: gezilen haritada (js/turkiyeGezinti.js) ekranda görünen pencere; çizim ondan geniştir, resimler önce buraya sığdırılır.
 * bolum: { ust, adlar } döner; zemin (iller) olmadan yol ile süs ve ayrıca il adları (gezilen haritada zemin durur, yalnız bunlar yenilenir).
 * yazi: kullanıcının yazı boyu (1 = olağan); adlar buna göre büyür ve yer tutar.
 * sen: bulunulan yerdeki işaretin kutusu (px; gezgin uzundur), resimler ve adlar onun altına girmez.
 * yerlesim: verilirse durak resimleri çizilmez, yerleri bu listeye yazılır (gezilen haritada resimler düğmedir). engel: ekranda dolu kutular.
 */
export function haritaSvg({ pencere: [px, py, pw, ph], en = 380, gecilen = new Set(), yol = null, km = 0, iller = null, adlar = 'sigan', sus = true, kal = 5, etiket = '', sinif = '', sonraki = null, tabela = null, tabelaDis = 0, kalanBas = 0, gorunen = null, yerlesim = null, engel = [], sen = [-16, -16, 32, 32], bolum = false, yazi = 1 }) {
  const u = pw / en; // bir ekran pikseli kaç harita birimi
  const goller = sus ? gorunenGoller(u) : [], buyukGol = goller.filter((ad) => GOLLER[ad].n === 1), daglar = sus ? gorunenDaglar(u) : [], buyukDag = daglar.filter((q) => q.n === 1), dolar = (q) => goleDeger(goller, q) || dagaDeger(daglar, q); // dolar: üstüne ad yazılmaz, resim konmaz
  const hepsi = Object.values(IL).filter((i) => (!iller || iller.includes(i.plaka)) && i.x > px - 420 && i.x < px + pw + 420 && i.y > py - 320 && i.y < py + ph + 320);
  const acik = hepsi.filter((i) => gecilen.has(i.plaka)), kapali = hepsi.filter((i) => !gecilen.has(i.plaka)), k = 3.4 * u, D = [];
  let o = bolum ? '' : zeminIc(kapali, acik, u, kal);
  const icinde = ([x, y], p = 0) => x > px - p && x < px + pw + p && y > py - p && y < py + ph + p;
  const yolNokta = yol ? egri(yol) : [], uzak = (x, y, m) => yolNokta.every((q) => (q[0] - x) ** 2 + (q[1] - y) ** 2 > m * m);
  const yukari = (x, y) => { const i = acik.find((a) => Math.hypot(a.x - x, a.y - y) < 130); return i ? -k : 0; };

  // Durak resimleri: önce sıradaki, sonra son, başlangıç, ötekiler; çakışmayan yer yoksa yalnız nokta kalır
  const kutular = [], resim = [];
  let dikiliYer = new Map(); const dikili = tabela ? [...tabela].filter((p) => p !== tabelaDis && hepsi.includes(IL[p])).sort((a, b) => yer(a)[1] - yer(b)[1]) : [];
  if (yol) {
    const simdi = kmYeri(yol, km), r = 19 * u;
    kutular.push([simdi[0] + sen[0] * u, simdi[1] + sen[1] * u, sen[2] * u, sen[3] * u], ...engel);
    const t = tabelaBoyu(u) * u; if (tabelaDis) { const [x, y] = yer(tabelaDis), [a, b, w, h] = tabelaKutusu(tabelaDis); kutular.push([x + (TABELA_YERI[0] + a) * t, y + (TABELA_YERI[1] + b) * t, w * t, h * t]); }
    dikiliYer = tabelaYerleri(dikili, u, [[simdi[0] - 19 * u, simdi[1] - 88 * u, 38 * u, 88 * u], [simdi[0] - 27 * u, simdi[1] - 12 * u, 54 * u, 24 * u], ...(tabelaDis ? [kutular.at(-1)] : [])]);
    kutular.push(...[...dikiliYer.values()].map((q) => q[2]));
    const sirali = [sonraki, yol.duraklar.at(-1).k, yol.duraklar[0].k, ...yol.duraklar.map((d) => d.k)].filter((x, i, l) => x != null && l.indexOf(x) === i);
    for (const kk of sirali) {
      const [x, y] = yer(kk), ad = durakAdi(kk, yol); let rr = kk === yol.duraklar.at(-1).k ? r * 1.2 : r; const yaz = (h) => Math.max(rr * 2, ad.length * h * u * yazi);
      let yeri = null, yedek = null, yedek2 = null;
      const G = gorunen && x > gorunen[0] && x < gorunen[0] + gorunen[2] && y > gorunen[1] && y < gorunen[1] + gorunen[3] ? gorunen : [px, py, pw, ph];
      for (const [m, yw, dar] of [...(gorunen ? [8.2, 7] : [7]).flatMap((h) => [1, 1.35, 1.75].map((m) => [m, yaz(h)])), ...(gorunen ? [1, 1.4, 1.9].map((m) => [m, yaz(6.6), 1]) : [])]) { if (dar) rr = r * 0.78; for (const [ax, ay] of [[0, -1], [0, 1], [1, -0.35], [-1, -0.35], [0.8, 0.8], [-0.8, 0.8], [0.8, -0.9], [-0.8, -0.9]]) {
        const cx = x + ax * (rr + 21 * u) * m, cy = y + ay * (rr + 21 * u) * m, ustte = ay <= 0;
        const b = [cx - yw / 2, cy - rr - (ustte ? 17 * u : 3 * u), yw, rr * 2 + 20 * u];
        if (b[0] < G[0] + 4 * u || b[0] + b[2] > G[0] + G[2] - 4 * u || b[1] < G[1] + 4 * u || b[1] + b[3] > G[1] + G[3] * 0.94) continue;
        if (kutular.some((q) => q[0] < b[0] + b[2] && q[0] + q[2] > b[0] && q[1] < b[1] + b[3] && q[1] + q[3] > b[1])) continue;
        if (yolNokta.some((q) => q[0] > cx - rr * 1.08 && q[0] < cx + rr * 1.08 && q[1] > cy - rr * 1.08 && q[1] < cy + rr * 1.08)) continue;
        if (yol.duraklar.some((d) => { const [dx, dy] = yer(d.k); return d.k !== kk && dx > b[0] - 5 * u && dx < b[0] + b[2] + 5 * u && dy > b[1] - 5 * u && dy < b[1] + b[3] + 5 * u; })) continue;
        const q = { k: kk, x, y, cx, cy, r: rr, ustte, ad, b }; if (sus && (goleDeger(buyukGol, [cx - rr, cy - rr, rr * 2, rr * 2]) || dagaDeger(buyukDag, [cx - rr, cy - rr, rr * 2, rr * 2]))) { yedek ||= q; continue; } if (sus && dagaDeger(buyukDag, b)) { yedek2 ||= q; continue; } // büyük gölü ve dağı kapatmayan yer varsa oraya
        yeri = q; break;
      } if (yeri) break; }
      yeri ||= yedek2 || yedek; if (yeri) { kutular.push(yeri.b); resim.push(yeri); }
    }
    if (yerlesim) {
      yerlesim.push(...resim.map((q) => ({ k: q.k, x: q.x, y: q.y, dx: (q.cx - q.x) / u, dy: (q.cy - q.y) / u, r: q.r / u, ustte: q.ustte, ad: q.ad, gecti: yol.duraklar.find((d) => d.k === q.k).km <= km + 1e-6 })));
      // Yolun dışındaki iller: belli bir yakınlıkta hepsinin resmi açılır (kimi yalnız adla kalmasın). Geniş ilde büyük, dar ilde küçük;
      // sığmazsa ilin içinde biraz kayar. Ekrandaki yere bakılmaz: harita kayınca aynı ilin resmi değişmez.
      const yolda = new Set(yol.duraklar.map((d) => d.k)), boylar = u < 1.95 ? [24, 17, 12] : u < 2.5 ? [17, 12] : [14, 11], araBoylar = u < 1.95 ? [24, 20, 17, 14, 12] : u < 2.5 ? [17, 15, 13.5, 12] : [14, 13, 12, 11];
      const yerBul = (i, dolu) => {
        // Uzanabileceği alanın dışındaki göl, dağ ve resimlere hiç bakılmaz: yerleşim aynı, hesap kısa
        const uz = Math.max(i.en, 110 * u) * 0.52 + 70 * u * Math.max(1, yazi), yakin = (q) => q[0] < i.ax + uz && q[0] + q[2] > i.ax - uz && q[1] < i.ay + uz && q[1] + q[3] > i.ay - uz;
        const yakinDag = daglar.filter((q) => yakin([q.X, q.Y, q.w, q.h])), govde = [{ oz: yakinDag.flatMap((q) => q.oz.filter(yakin)) }], yakinGol = goller.filter((ad) => yakin(golKiyisi(ad).kutu)), cevre = dolu.filter(yakin);
        for (const acikta of yakinGol.some((ad) => GOLLER[ad].il.includes(i.plaka)) || yakinDag.some((q) => q.il.includes(i.plaka)) ? [3, 2, 1, 0] : [0]) for (const px0 of acikta > 1 ? araBoylar : boylar) { // göllü ve dağlı ilde resim önce onları kapatmayan bir yere sığdırılır (3: adı da örtmez, 2: yalnız dairesi örtmez, ikisinde de kendi ilinde kalır; 1: komşusuna taşabilir)
          const kucuk = px0 < 17, ad = kucuk || i.ad.length > 11 ? KISA[i.plaka] || i.ad : i.ad, rr = px0 * u, w = Math.max(rr * 2 + 6 * u, ad.length * (kucuk ? 5.7 : 6.4) * u * yazi), boy = (kucuk ? 13 : 15) * u * yazi + 4 * u;
          if (px0 === 24 && i.en / u < 120) continue;
          const en = Math.max(i.en, 110 * u);
          for (const [x, y] of acikta ? acikYer(i, en, acikta === 1) : (px0 === boylar.at(-1) ? KAYMA : KAYMA.slice(0, 15)).map(([dx, dy]) => [i.ax + dx * i.en, i.ay + dy * i.en])) {
            const k = [x - w / 2, y - rr - 2 * u, w, rr * 2 + 2 * u + boy];
            if (acikta && (yakinDag.some((q) => (q.sol === i.plaka && x > q.X) || (q.kuz === i.plaka && (y > q.Y || y < i.ay - i.en * 0.2))) || dagaDeger(govde, [x - rr, y - rr, rr * 2, rr * 2 + (acikta !== 2 ? boy : 0)]))) continue;
            if (cevre.some((q) => q[0] < k[0] + k[2] && q[0] + q[2] > k[0] && q[1] < k[1] + k[3] && q[1] + q[3] > k[1]) || !uzak(x, y, rr * 1.15) || (acikta && goleDeger(yakinGol, [x - rr, y - rr, rr * 2, rr * 2 + (acikta !== 2 ? boy : 0)]))) continue;
            dolu.push(k); return { k: i.plaka, x, y, dx: 0, dy: 0, r: px0, ad, gecti: gecilen.has(i.plaka), diger: true, kucuk };
          }
        }
        return null;
      };
      if (u <= U_RESIM) {
        // Dar iller önce; yer bulamayan olursa sırası öne alınıp bir kez daha denenir. Bütün iller hesaba girer ki harita kayınca yerler oynamasın
        let sira = Object.values(IL).filter((i) => !yolda.has(i.plaka)).sort((a, b) => a.en - b.en), en = null;
        for (let j = 0; j < 3; j++) {
          const dolu = [...kutular], l = sira.map((i) => yerBul(i, dolu)), kalan = sira.filter((_, n) => !l[n]);
          if (!en || kalan.length < en.kalan) en = { l: l.filter(Boolean), dolu, kalan: kalan.length };
          if (!kalan.length) break;
          sira = [...kalan, ...sira.filter((i) => !kalan.includes(i))];
        }
        kutular.push(...en.dolu.slice(kutular.length)); yerlesim.push(...en.l.filter((q) => hepsi.includes(IL[q.k])));
      }
    }
  }
  let adYazi = '';
  const adKutu = [], bizde = (x, y) => { if (!iller) return true; let en = null, m = 1e9; for (const i of Object.values(IL)) { const q = Math.hypot(i.ax - x, i.ay - y) / Math.max(60, i.en); if (q < m) { m = q; en = i; } } return iller.includes(en.plaka); };
  if (adlar) {
    const f = (adlar === 'hepsi' ? 9.6 : gorunen ? 9.6 * yazi : 8.6) * u, resimli = new Set([...resim, ...(yerlesim || [])].map((q) => q.k));
    for (const i of hepsi) {
      if (resimli.has(i.plaka)) continue;
      let ad = i.ad, w = ad.length * f * 0.56, y = i.ay + yukari(i.ax, i.ay);
      if (w > i.en * 1.12 && KISA[i.plaka]) { ad = KISA[i.plaka]; w = ad.length * f * 0.56; }
      const sig = w <= i.en * (adlar === 'hepsi' ? 1.5 : 1.12);
      if (!sig && adlar !== 'hepsi') continue;
      const cak = (yy, X = i.ax) => dolar([X - w / 2 - 2 * u, yy - f * 0.8, w + 4 * u, f * 1.1]) || [...kutular, ...adKutu].some((q) => q[0] < X + w / 2 && q[0] + q[2] > X - w / 2 && q[1] < yy + f * 0.4 && q[1] + q[3] > yy - f * 0.8) || yolNokta.some((q) => Math.abs(q[0] - X) < w / 2 + 3 * u && Math.abs(q[1] - yy + f * 0.3) < f * 0.62);
      const uygun = (q, X) => !cak(q, X) && Math.abs(q - y) < i.en * 0.42 + f, dik = [0, 1.3, -1.3, 2.3, -2.3].map((q) => y + q * f + f * 0.32);
      let X = i.ax, yy = dik.find((q) => uygun(q, X));
      if (dolar([X - w / 2, dik[0] - f * 0.8, w, f * 1.1])) { let m = 1e9; for (const a of [0, 0.18, -0.18, 0.3, -0.3]) for (const q of [0, 0.7, -0.7, 1.3, -1.3, 2, -2, 2.8, -2.8, 3.6]) { const x = i.ax + a * i.en, z = y + q * f + f * 0.32, t = Math.hypot(a * i.en, q * f); if (t < m && uygun(z, x)) { m = t; X = x; yy = z; } } } // ad gölün ya da dağın üstüne düşüyorsa en yakın kara parçasına kayar
      if (yy == null || X - w / 2 < px || X + w / 2 > px + pw) continue;
      adKutu.push([X - w / 2, yy - f * 0.8, w, f * 1.1]);
      adYazi += `<text class="tt-il-ad${gecilen.has(i.plaka) ? ' gecti' : ''}" x="${n0(X)}" y="${n0(yy)}" font-size="${(sig ? f : Math.max(f * 0.72, (f * i.en * 1.5) / w)).toFixed(1)}">${esc(ad)}</text>`;
    }
  }
  if (sus) {
    const bos = (x, y, m) => ![...kutular, ...adKutu].some((q) => x > q[0] - m && x < q[0] + q[2] + m && y > q[1] - m && y < q[1] + q[3] + m);
    o += golSvg({ u, kal, gecilen, iller, goller, icinde, dolu: [...kutular, ...adKutu], D });
    const r = rastgele(11), sekil = [], uzakta = u > 6.5, kk = uzakta ? 0.62 : 1;
    for (const q of daglar) { // dağ, resimlerin ve adların altında kalıyorsa çizilmez; kısmen görünen dağ lekeye döner
      if (!icinde([q.x, q.y], q.w) || !bizde(q.x, q.y)) continue; const alan = (l) => l.reduce((m, k2) => m + k2[2] * k2[3], 0), ort = alan(q.oz.flatMap(([a, b, w, h]) => [...kutular, ...adKutu].map((k2) => [0, 0, Math.max(0, Math.min(a + w, k2[0] + k2[2]) - Math.max(a, k2[0])), Math.max(0, Math.min(b + h, k2[1] + k2[3]) - Math.max(b, k2[1]))]))) / alan(q.oz);
      if (ort < (q.n === 1 ? 0.6 : 0.2)) sekil.push([q.y, q.y, () => dagSvg(q, yukari(q.x, q.y))]);
    }
    for (const [a, b] of AGAC) for (let j = 0; j < (uzakta ? 1 : 3); j++) { const [x, y] = nokta(a + (r() - 0.5) * 0.34, b + (r() - 0.5) * 0.16); if (icinde([x, y]) && uzak(x, y, 11 * u) && bos(x, y, 5 * u) && !dagaDeger(daglar, [x - 5 * u, y - 10 * u, 10 * u, 10 * u]) && bizde(x, y)) sekil.push([x, y, () => agac(x, y + yukari(x, y), u * kk * (0.8 + r() * 0.35))]); }
    o += sekil.sort((a, b) => a[1] - b[1]).map((q) => q[2]()).join('');
    const bl = nokta(34.95, 39.0); if (!iller && icinde(bl) && bos(bl[0], bl[1], 10 * u) && u < 7) o += `<g transform="translate(${n0(bl[0])} ${n0(bl[1])}) scale(${u.toFixed(2)})">${balon(D, 0, 0, 12, ['#FFF3DC', '#FF6B4A', '#FFC145'])}</g>`;
  }
  if (!bolum) o += adYazi;
  if (yol) {
    // Geçilen yol çizilmez: gidilen illeri tabelalar gösterir, önde noktalı yol kalır
    const sim = kmYeri(yol, km), e = egri(yol), b2 = Math.max(km, kalanBas), kal2 = [kmYeri(yol, b2), ...e.filter((q) => q[2] > b2)];
    o += `<path class="tt-yol-kalan" d="${cizgi(kal2)}" stroke-width="${(3 * u).toFixed(1)}" stroke-dasharray="${(0.1 * u).toFixed(1)} ${(8 * u).toFixed(1)}"/>`;
    if (!yerlesim) o += resim.map((q) => `<path class="tt-bag" d="M${n0(q.x)} ${n0(q.y)}L${n0(q.cx)} ${n0(q.cy)}" stroke-width="${(1.4 * u).toFixed(1)}"/>`).join('');
    o += yol.duraklar.map((d) => { const [x, y] = yer(d.k); if (tabela?.has(d.k)) return ''; const g = d.km <= km + 1e-6; return `<circle class="tt-nokta-dis" cx="${n0(x)}" cy="${n0(y)}" r="${(5.5 * u).toFixed(1)}"/><circle class="tt-nokta${g ? ' gecti' : ''}" cx="${n0(x)}" cy="${n0(y)}" r="${(3.1 * u).toFixed(1)}"/>`; }).join('');
    { const t = tabelaBoyu(u) * u; o += [...dikiliYer].sort((a, b) => a[1][1] - b[1][1]).map(([p, [x, y]]) => tabelaSvg(p, x, y, t)).join(''); }
    if (!yerlesim) for (const q of resim) {
      const g = yol.duraklar.find((d) => d.k === q.k).km <= km + 1e-6, id = `ttk${q.k}-${yol.id}`;
      D.push(`<clipPath id="${id}"><circle cx="${n0(q.cx)}" cy="${n0(q.cy)}" r="${n0(q.r)}"/></clipPath>`);
      o += `<g class="tt-resim${g ? ' gecti' : ''}"><circle class="cerceve" cx="${n0(q.cx)}" cy="${n0(q.cy)}" r="${n0(q.r + 2.4 * u)}"/><g clip-path="url(#${id})">${sahneKesit(durak(q.k), q.cx - q.r, q.cy - q.r, q.r * 2, q.r * 2)}</g>${g ? `<g transform="translate(${n0(q.cx + q.r * 0.74)} ${n0(q.cy + q.r * 0.74)}) scale(${u.toFixed(2)})"><circle r="7" fill="#fff"/><circle r="5.6" fill="#22A565"/><path d="M-2.400 0l1.800 1.900l3.200-3.600" stroke="#fff" stroke-width="1.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` : `<circle class="perde" cx="${n0(q.cx)}" cy="${n0(q.cy)}" r="${n0(q.r)}"/>`}<text class="tt-durak-ad" x="${n0(q.cx)}" y="${n0(q.ustte ? q.cy - q.r - 7 * u : q.cy + q.r + 15 * u)}" font-size="${(12 * u).toFixed(1)}" stroke-width="${(3.4 * u).toFixed(1)}">${esc(q.ad)}</text></g>`;
    }
    if (!bolum) o += `<g class="tt-sen" transform="translate(${n0(sim[0])} ${n0(sim[1])}) scale(${u.toFixed(2)})">${SEN}</g>`;
  }
  if (bolum) return { ust: `<defs>${D.join('')}</defs>${o}`, adlar: adYazi };
  return `<svg class="tt-h ${sinif}" viewBox="${n0(px)} ${n0(py)} ${n0(pw)} ${n0(ph)}" preserveAspectRatio="xMidYMid meet" ${etiket ? `role="img" aria-label="${esc(etiket)}"` : 'aria-hidden="true"'}><defs>${D.join('')}</defs>${o}</svg>`;
}
// Yolu sığdıran pencere: ekran oranında (en × boy px)
export function yolPenceresi(yol, en, boy) {
  const p = (yol.odak || yol.d).map(yer), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  let w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const u = Math.max((w * 1.02) / (en - 96), h / (boy - 150), 2.5);
  w = en * u; h = boy * u;
  const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
  return [mx - w / 2, my - h / 2 + 34 * u, w, h];
}
export function bolgePenceresi(iller, pay = 40) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of iller) { let x = 0, y = 0; for (const [, c, l] of IL[p].d.matchAll(/([Mlz])([^Mlz]*)/g)) { const n = l.match(/-?\d+/g)?.map(Number) || []; for (let i = 0; i < n.length; i += 2) { if (c === 'M') { x = n[i]; y = n[i + 1]; } else { x += n[i]; y += n[i + 1]; } x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } }
  return [x0 - pay, y0 - pay, x1 - x0 + 2 * pay, y1 - y0 + 2 * pay];
}
export const butunTurkiye = [-40, -50, HARITA.w + 80, HARITA.h + 130];
