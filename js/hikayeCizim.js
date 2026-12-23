// Bilgi kartlarının tabloları (23 Aralık 2026 yenilemesi). Her kart bir "tablo": üç boyutlu çekilmiş bir sahne
// (img/kart/*.webp; kaynağı tools/kart, Blender) ve onun üstünde uygulamanın çizdiği canlı bilgi katmanı.
// Kurallar:
//  - Sahne kartın fikrini gösterir (yağ şişesi ve kaşık, kapıdan çıkmadan önceki tabak…); resmin içinde yazı yoktur.
//  - Sayılar ve etiketler bu dosyada, vektör olarak çizilir. Kişisel sayılar çağırandan (hikayeler.js → calc.js, foods.js,
//    kayıtlar) gelir, burada sayı uydurulmaz; veri yoksa çizim "örnek" der ve nötr renkte kalır.
//  - Her yazı koyu bir plakanın (hk-p) ya da renkli bir şeklin üstünde durur; bu yüzden iki temada da aynı okunur.
//  - Hareket ölçülü: öğe belirir (hk-belir, --g gecikme), çizgi ve halka dolar (hk-dol). "Animasyonları azalt" açıkken
//    hepsi son hâlinde durur (css/app.css). Emoji yok. Denetim: tools/hikaye-tasma.mjs.
// Tablo ölçüsü 352 × 320; üstteki 72 birim başlığa (konu adı, ilerleme, kapat) ayrılmıştır.
import { sayi } from './ui.js';
import { dengeOlcegi } from './charts.js';
import { store } from './store.js';
import { NOKTA, ZEMIN, KISILI } from './kartSahne.js';

const EN = 352, BOY = 320, SOL = 12, IC = EN - 2 * SOL, ALT = BOY - 12;
const f1 = (n) => Math.round(n * 10) / 10;
const kistir = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Sahne
const sahneAdi = (ad) => (KISILI.includes(ad) ? `${ad}-${store.get()?.profil?.cinsiyet === 'k' ? 'k' : 'e'}` : ad);
/** Sahnedeki işaretli nokta (tools/kart isaret()), tablo biriminde: [x, y] */
const nokta = (sahne, ad, yedek = [EN / 2, 180]) => { const n = NOKTA[sahneAdi(sahne)]?.[ad]; return n ? [f1(n[0] * EN), f1(n[1] * BOY)] : yedek; };
export const sahneYolu = (ad) => `img/kart/${sahneAdi(ad)}.webp`;
const T = (sahne, ic = '') => {
  const ad = sahneAdi(sahne);
  return `<div class="hk-tablo" data-sahne="${ad}" style="--hk-sahne:${ZEMIN[ad] || '#24304f'}"><div class="hk-tablo-ic"><img class="hk-foto" src="img/kart/${ad}.webp" alt="" width="800" height="728" decoding="async">`
    + `<svg class="hk-svg" viewBox="0 0 ${EN} ${BOY}" aria-hidden="true">${ic}</svg></div></div>`;
};
/** Hazır bir tablonun sahnesini değiştirir (aynı bilgi katmanı, başka konu) */
export const sahnede = (ad, html) => { const s = sahneAdi(ad); return html.replace(/data-sahne="[^"]*" style="[^"]*"/, `data-sahne="${s}" style="--hk-sahne:${ZEMIN[s] || '#24304f'}"`).replace(/img\/kart\/[^"]+\.webp/, `img/kart/${s}.webp`); };
/** Yalnız sahne: resmin kendisi anlatıyor */
export const sahne = (ad) => T(ad);

// ---------- Yazı ve şekil
const B = (g = 0, sinif = '') => `class="hk-belir${sinif ? ' ' + sinif : ''}" style="--g:${f1(g)}s"`;
const yazi = (x, y, t, { sinif = 'hk-yazi', boy = 15, agirlik = 750, hiza = 'middle' } = {}) =>
  `<text class="${sinif}" x="${f1(x)}" y="${f1(y)}" text-anchor="${hiza}" font-size="${boy}" font-weight="${agirlik}">${t}</text>`;
const soluk = (x, y, t, o = {}) => yazi(x, y, t, { sinif: 'hk-soluk', boy: 13, agirlik: 600, ...o });
// Büyük sayı + birim aynı satırda (birim kuralı): "1.950 kcal" → 1.950 büyük, kcal küçük ve soluk
const SAYI_BIRIM = /^([~≈+−-]?[\d.,—]+)\s+(\S.*)$/;
const birimBoy = (boy) => Math.max(13, Math.round(boy * 0.5));
const sayiYazi = (x, y, t, { sinif = 'hk-yazi', boy = 30, hiza = 'middle' } = {}) => {
  const m = SAYI_BIRIM.exec(t);
  if (!m) return yazi(x, y, t, { sinif, boy, hiza, agirlik: 800 });
  return `<text class="${sinif}" x="${f1(x)}" y="${f1(y)}" text-anchor="${hiza}" font-size="${boy}" font-weight="800">${m[1]}<tspan class="hk-birim" font-size="${birimBoy(boy)}" font-weight="650" dx="4">${m[2]}</tspan></text>`;
};
// Yazı genişliği tahmini (Onest; harf ve rakam ortalaması), sığdırma için yeterli; denetim araçta
const gen = (t, boy) => String(t).length * boy * 0.57;
const sayiGen = (t, boy) => { const m = SAYI_BIRIM.exec(t); return m ? gen(m[1], boy) + 4 + gen(m[2], birimBoy(boy)) : gen(t, boy); };
const sigdir = (t, boy, en, enAz = 12.5) => kistir(Math.floor((en / (String(t).length * 0.57)) * 2) / 2, enAz, boy);
const sayiSigdir = (t, boy, en) => { let b = boy; while (b > 14 && sayiGen(t, b) > en) b -= 1; return b; };
const ikiSatir = (t, boy, en) => {
  if (gen(t, boy) <= en || !t.includes(' ')) return [t];
  const b = [...t.matchAll(/ /g)].map((m) => m.index).sort((a, c) => Math.abs(a - t.length / 2) - Math.abs(c - t.length / 2))[0];
  return [t.slice(0, b), t.slice(b + 1)];
};
const ondalikYaz = (v) => (Math.round(v * 10) / 10).toLocaleString('tr-TR');
const saat2 = (h) => String(h).padStart(2, '0');
const GUN_AD = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'], HAFTA = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const gunAd = (a) => GUN_AD[new Date(`${a}T12:00:00`).getDay()];
// Konu renkleri: v kalori sarısı, i yeşil (iyi, hareket), m mercan (dikkat), s su mavisi, pr protein moru, y yağ, k karbonhidrat,
// u nötr, gece uyku; yy / ys / yt kalori yoğunluğu noktaları. Koyu plakada okunan parlak tonlar (css .hk-tablo).
const RENK = { v: 'hk-v', i: 'hk-i', m: 'hk-m', s: 'hk-s', sd: 'hk-s', pr: 'hk-pr', y: 'hk-y', k: 'hk-k', u: 'hk-u', gece: 'hk-gece', v2: 'hk-v', p: 'hk-u', yy: 'hk-yog-yesil', ys: 'hk-yog-sari', yt: 'hk-yog-turuncu' };
const tRenk = (r) => ({ v: 'hk-t-v', v2: 'hk-t-v', i: 'hk-t-i', m: 'hk-t-m', s: 'hk-t-s', sd: 'hk-t-s', pr: 'hk-t-pr', gece: 'hk-t-pr' }[r] || 'hk-yazi');

const kutu = (x, y, w, h, rx, sinif, ek = '') => `<rect class="${sinif}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}"${ek}/>`;
const plaka = (x, y, w, h, rx = 16) => kutu(x, y, w, h, rx, 'hk-p');
const oval = (cx, cy, r, sinif, ek = '') => `<circle class="${sinif}" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}"${ek}/>`;
const cizgi = (d, renk, { uz = 420, en = 4.5, ek = '' } = {}) => `<path class="hk-dol hk-c${renk}" style="--uz:${uz};--son:0" d="${d}" fill="none" stroke-width="${en}" stroke-linecap="round" stroke-linejoin="round"${ek}/>`;
const kesik = (x1, y1, x2, y2, renk = 's', en = 2.5) => `<line class="hk-c${renk}" x1="${f1(x1)}" x2="${f1(x2)}" y1="${f1(y1)}" y2="${f1(y2)}" stroke-width="${en}" stroke-dasharray="6 5"/>`;
const ok = (x1, y1, x2, y2, sinif = 'hk-cn', g = 0, en = 3) => {
  const a = Math.atan2(y2 - y1, x2 - x1), u = 7, p = (d) => `${f1(x2 - Math.cos(a + d) * u)} ${f1(y2 - Math.sin(a + d) * u)}`;
  return `<path ${B(g, sinif)} d="M${f1(x1)} ${f1(y1)} L${f1(x2)} ${f1(y2)} M${p(0.55)} L${f1(x2)} ${f1(y2)} L${p(-0.55)}" fill="none" stroke-width="${en}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
const isaretTik = (x, y, r = 11, renk = 'i') => `${oval(x, y, r, RENK[renk])}<polyline class="hk-cz" fill="none" stroke-width="${f1(r * 0.28)}" stroke-linecap="round" stroke-linejoin="round" points="${f1(x - r * 0.45)},${f1(y)} ${f1(x - r * 0.1)},${f1(y + r * 0.38)} ${f1(x + r * 0.48)},${f1(y - r * 0.36)}"/>`;
const isaretCarpi = (x, y, r = 11) => `${oval(x, y, r, 'hk-m')}<path class="hk-cz" d="M${f1(x - r * 0.38)} ${f1(y - r * 0.38)} L${f1(x + r * 0.38)} ${f1(y + r * 0.38)} M${f1(x + r * 0.38)} ${f1(y - r * 0.38)} L${f1(x - r * 0.38)} ${f1(y + r * 0.38)}" fill="none" stroke-width="${f1(r * 0.26)}" stroke-linecap="round"/>`;

// ---------- Kalıplar
/** Alt panel: tablonun altına oturan geniş plaka; ic(y0) içeriği çizer */
const altPanel = (h, ic, { g = 0, x = SOL, w = IC } = {}) => { const y = ALT - h; return `<g ${B(g)}>${plaka(x, y, w, h, 18)}</g>${ic(y, x, w)}`; };
/** Duvar paneli: duvarı boş sahnelerde (grafik-*) grafik yukarıda asılı durur */
const duvar = (ic, { h = 132, y = 76 } = {}) => `<g ${B(0)}>${plaka(SOL, y, IC, h, 18)}</g>${ic(y, h)}`;
/** Küçük etiket: tek ya da iki satır; ust büyük, alt soluk. cx: orta nokta, y: üst kenar */
function cip(cx, y, ust, alt = '', { renk = null, g = 0.2, boy = 17, en = 0, enCok = 330, isaret = '' } = {}) {
  const b = sayiSigdir(ust, boy, enCok - 24), ek = isaret ? 26 : 0;
  const w = kistir(Math.max(en, sayiGen(ust, b) + 24 + ek, alt ? gen(alt, 13) + 22 + ek : 0), 44, enCok), h = alt ? 46 : 32, x = kistir(cx - w / 2, 8, EN - 8 - w), m = x + w / 2 + ek / 2;
  return `<g ${B(g)}>${plaka(x, y, w, h, 14)}${isaret === 'tik' ? isaretTik(x + 20, y + h / 2, 10) : isaret === 'carpi' ? isaretCarpi(x + 20, y + h / 2, 10) : ''}${sayiYazi(m, y + (alt ? 21 : 16 + b * 0.35), ust, { sinif: tRenk(renk), boy: b })}${alt ? soluk(m, y + 38, alt, { boy: sigdir(alt, 13, w - 16 - ek) }) : ''}</g>`;
}
/** Sahnedeki bir noktayı gösteren etiket: nokta, ince çizgi, etiket */
function cagri([ax, ay], cx, y, ust, alt = '', o = {}) {
  const h = alt ? 46 : 32, alttan = y > ay, yb = alttan ? y : y + h, bx = kistir(ax, cx - 20, cx + 20);
  return `<g ${B(o.g ?? 0.2)}><path class="hk-cn" d="M${f1(ax)} ${f1(ay)} L${f1(bx)} ${f1(yb)}" fill="none" stroke-width="2"/>${oval(ax, ay, 5, 'hk-n')}${oval(ax, ay, 9, 'hk-cn', ' fill="none" stroke-width="1.5" opacity=".7"')}</g>${cip(cx, y, ust, alt, o)}`;
}
/** Nesnelerin altına dizilen etiketler: [{ x, ust, alt, renk, isaret }] eşit genişlikte */
function siraEtiket(l, { y = null, boy = 18, bar = false } = {}) {
  const n = l.length, xs = l.map((p) => p.x).filter((x) => x != null), ara = Math.min(...xs.slice(1).map((x, i) => x - xs[i]), 999), W = Math.min(150, (IC - (n - 1) * 8) / n, ara - 6), h = bar ? 62 : 50, y0 = y ?? ALT - h, mx = Math.max(...l.map((p) => p.oran || 0), 1e-9), uz = l.some((p) => ikiSatir(p.alt || '', 12.5, W - 10).length > 1) ? 14 : 0;
  return l.map((p, i) => {
    const x = kistir((p.x ?? SOL + W / 2 + i * (W + 8)) - W / 2, 8, EN - 8 - W), cx = x + W / 2, b = sayiSigdir(p.ust, boy, W - 14), alt = ikiSatir(p.alt || '', 12.5, W - 10);
    const kay = uz && alt.length < 2 ? 7 : 0; // eşit yükseklik: tek satırlı etiket ortalanır
    return `<g ${B(0.15 + i * 0.15)}>${plaka(x, y0 - uz, W, h + uz, 14)}${bar ? kutu(x + 10, y0 + h - 14, W - 20, 6, 3, 'hk-z') + kutu(x + 10, y0 + h - 14, Math.max(6, (W - 20) * ((p.oran || 0) / mx)), 6, 3, RENK[p.renk] || 'hk-v') : ''}
      ${sayiYazi(cx, y0 - uz + 23 + (alt[0] ? kay : 13 + uz / 2), p.ust, { sinif: tRenk(p.renk), boy: b })}${alt.map((t, j) => soluk(cx, y0 - uz + 40 + kay + j * 14, t, { boy: sigdir(t, 13, W - 8), agirlik: 650 })).join('')}${p.isaret === 'tik' ? isaretTik(x + W - 6, y0 - uz + 2, 11) : p.isaret === 'carpi' ? isaretCarpi(x + W - 6, y0 - uz + 2, 11) : ''}</g>`;
  }).join('');
}
/** Büyük sayı plakası (sol altta ya da istenen köşede) */
function buyukSayi(ust, alt = '', { renk = 'v', x = null, y = null, boy = 34, sag = false, g = 0.2, orta = false } = {}) {
  const b = sayiSigdir(ust, boy, IC - 30), w = kistir(Math.max(sayiGen(ust, b) + 34, alt ? gen(alt, 13.5) + 32 : 0), 90, IC), h = alt ? 70 : 54;
  const X = x ?? (orta ? (EN - w) / 2 : sag ? EN - SOL - w : SOL), Y = y ?? ALT - h;
  return `<g ${B(g)}>${plaka(X, Y, w, h, 18)}${sayiYazi(X + w / 2, Y + 14 + b * 0.72, ust, { sinif: tRenk(renk), boy: b })}${alt ? soluk(X + w / 2, Y + h - 13, alt, { boy: sigdir(alt, 13.5, w - 18) }) : ''}</g>`;
}
/** Uygulama ekranından bir parça: sahnenin üstünde duran kart. satirlar: [[ad, değer, renk?, tik?]] */
function arayuz(baslik, satirlar, { dugme = '', y = null, x = 34, w = 284, ust = '', arama = false, ek = null, ekran = false } = {}) {
  const sh = 36, h = (baslik ? 40 : 12) + satirlar.length * (sh + 6) + (dugme ? 48 : 6), y0 = y ?? ALT - h;
  const s0 = y0 + (baslik ? 40 : 12);
  const sol = arama ? `<circle class="hk-cn" cx="${x + 23}" cy="${y0 + 20}" r="6" fill="none" stroke-width="2.6"/><path class="hk-cn" d="M${x + 27.5} ${y0 + 24.5} l5 5" stroke-width="2.6" stroke-linecap="round"/>` : '';
  return `<g ${B(0.05)}>${ekran ? '' : plaka(x, y0, w, h, 20)}${baslik ? `${sol}${yazi(x + (sol ? 42 : 18), y0 + 27, baslik, { boy: 16, agirlik: 800, hiza: 'start' })}${ust ? soluk(x + w - 18, y0 + 27, ust, { hiza: 'end', boy: 13.5, agirlik: 700 }) : ''}` : ''}</g>
    ${satirlar.map(([a, d, r, t], i) => { const yy = s0 + i * (sh + 6), da = d ? sayiGen(d, 14.5) + 12 : 0, on = r === 'sec';
      return `<g ${B(0.15 + i * 0.12)}>${kutu(x + 10, yy, w - 20, sh, 12, on ? 'hk-v' : 'hk-z')}${t === true ? isaretTik(x + 30, yy + sh / 2, 9) : t === false ? `${oval(x + 30, yy + sh / 2, 8.5, 'hk-cs', ' fill="none" stroke-width="2" stroke-dasharray="3.5 3"')}` : ''}${yazi(x + (t != null ? 48 : 24), yy + 23, a, { sinif: on ? 'hk-on' : 'hk-yazi', boy: sigdir(a, 14.5, w - 48 - (t != null ? 24 : 0) - da), agirlik: 700, hiza: 'start' })}${d ? yazi(x + w - 24, yy + 23, d, { sinif: on ? 'hk-on' : r ? tRenk(r) : 'hk-soluk', boy: sigdir(d, 14.5, 120), agirlik: 700, hiza: 'end' }) : ''}</g>`; }).join('')}
    ${ek ? ek(s0, x, w) : ''}${dugme ? `<g ${B(0.55)}>${kutu(x + 10, y0 + h - 46, w - 20, 36, 18, 'hk-v')}${yazi(x + w / 2, y0 + h - 23, dugme, { sinif: 'hk-on', boy: sigdir(dugme, 15, w - 50), agirlik: 800 })}</g>` : ''}`;
}
/** Büyük telefonun ekranı: çerçeve sahnede, içindeki arayüz burada. İçerik kısaysa (y0: üst kenarı) üstü soluk satırlarla dolar. */
const TELEFON = ['telefon', 'telefon-mutfak', 'telefon-saglik'];
const ekranYeri = (sahne) => { const a = nokta(sahne, 'a'), b = nokta(sahne, 'b'); return { x: a[0], y: a[1], w: b[0] - a[0] }; };
function ekranZemin(sahne, y0) {
  const { x, y, w } = ekranYeri(sahne), bos = []; for (let k = y0 - 38; k > y + 24; k -= 38) bos.push(k);
  return `<path class="hk-ekran" d="M${x} ${BOY + 40} V${y + 28} a28 28 0 0 1 28 -28 H${x + w - 28} a28 28 0 0 1 28 28 V${BOY + 40} Z"/>${kutu(EN / 2 - 22, y + 9, 44, 7, 3.5, 'hk-z')}${bos.map((k, i) => kutu(x + 10, k, i % 2 ? (w - 20) * 0.62 : w - 20, 30, 12, 'hk-z', ` opacity="${f1(0.5 - i * 0.12)}"`)).join('')}`;
}
function telefonda(sahne, baslik, satirlar, o = {}, ek = '') {
  const { x, w } = ekranYeri(sahne), h = (baslik ? 40 : 12) + satirlar.length * 42 + (o.dugme ? 48 : 6);
  return T(sahne, `${ekranZemin(sahne, ALT - h)}${arayuz(baslik, satirlar, { ...o, x, w, ekran: true })}${ek}`);
}
const dokunus = (x, y, g = 0.8) => `<g ${B(g)}>${oval(x, y, 17, 'hk-cn', ' fill="none" stroke-width="2.5" opacity=".85"')}${oval(x, y, 10, 'hk-n', ' opacity=".45"')}</g>`;
/** Yatay çubuk satırları: [{ ad, deger, oran, renk, golge }] */
const cubukSatir = (l, y, { x = SOL + 16, w = IC - 32, ara = 38, kalin = 12 } = {}) => {
  const mx = Math.max(...l.map((s) => Math.max(s.oran, s.golge || 0)), 1e-9);
  return l.map((s, i) => { const yy = y + i * ara; return `<g ${B(0.15 + i * 0.15)}>${yazi(x, yy, s.ad, { boy: sigdir(s.ad, 14, w * 0.62), agirlik: 700, hiza: 'start' })}${s.deger ? sayiYazi(x + w, yy, s.deger, { sinif: tRenk(s.renk), boy: 16, hiza: 'end' }) : ''}
    ${kutu(x, yy + 7, w, kalin, kalin / 2, 'hk-z')}${s.golge ? kutu(x, yy + 7, w * (s.golge / mx), kalin, kalin / 2, 'hk-u', ' opacity=".55"') : ''}${kutu(x, yy + 7, Math.max(8, w * (s.oran / mx)), kalin, kalin / 2, RENK[s.renk] || 'hk-v')}</g>`; }).join('');
};
/** Çizgi grafiği yardımcıları: değerleri kutuya yerleştirir */
const olcek = (l, { x, y, w, h, lo = Math.min(...l), hi = Math.max(...l) }) => { const X = (i) => x + (i / Math.max(1, l.length - 1)) * w, Y = (v) => y + ((hi - v) / Math.max(1e-9, hi - lo)) * h; return { X, Y, d: l.map((v, i) => `${i ? 'L' : 'M'}${f1(X(i))} ${f1(Y(v))}`).join(' ') }; };
// Yumuşak eğri (Catmull-Rom → kübik)
const egri = (p) => p.map(([x, y], i) => { if (!i) return `M${f1(x)} ${f1(y)}`; const a = p[Math.max(0, i - 2)], b = p[i - 1], c = p[i], d = p[Math.min(p.length - 1, i + 1)];
  return `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (d[0] - b[0]) / 6)} ${f1(c[1] - (d[1] - b[1]) / 6)} ${f1(x)} ${f1(y)}`; }).join(' ');
const golge = (d, x0, x1, taban, renk) => `<path class="${RENK[renk]}" d="${d} L${f1(x1)} ${taban} L${f1(x0)} ${taban} Z" opacity=".16"/>`;

// ================================ Besin ve öğün
/** Sahnedeki nesnelerin altına etiket: liste sırası sahnedeki a, b, c… noktalarıyla aynı */
const uclu = (sahne, noktalar, l, o = {}) => T(sahne, siraEtiket(l.map((p, i) => ({ x: nokta(sahne, noktalar[i])[0], ...p })), o));

/** Alışkın olunan porsiyonlar: [{ ad, deger, oran? }] (2–4); değer foods.js'ten */
export function porsiyonlar(liste, { renk = 'v', sahne = 'kcal-uclu', noktalar = ['a', 'b', 'c', 'd'] } = {}) {
  return uclu(sahne, noktalar, liste.slice(0, 4).map((p) => ({ ust: p.deger, alt: p.ad, renk, oran: p.oran })), { bar: liste.some((p) => p.oran != null) });
}
/** Sahnenin işaretli yerlerini gösteren etiketler: [[nokta adı ya da [x, y], cx, y, üst, alt, renk]] */
export const gosterge = (sahne, l) => T(sahne, l.map(([n, cx, y, ust, alt = '', renk = null], i) => cagri(Array.isArray(n) ? n : nokta(sahne, n), cx, y, ust, alt, { renk, g: 0.15 + i * 0.2 })).join(''));

// Paketin arkasındaki besin değerleri tablosu, ekmeğin yanında; "Enerji" satırı vurgulu
export function etiket(satirlar, { vurgu = 0, ust0 = 'Besin değerleri', alt0 = '100 g için' } = {}) {
  const x = 178, y = 84, w = 162, sh = 30;
  return T('etiket-ekmek', `<g ${B(0.1)}>${kutu(x, y, w, 62 + satirlar.length * sh, 12, 'hk-kagit')}${yazi(x + 14, y + 25, ust0, { sinif: 'hk-on-kagit', boy: 15, agirlik: 800, hiza: 'start' })}${yazi(x + 14, y + 42, alt0, { sinif: 'hk-kagit-soluk', boy: 12.5, agirlik: 600, hiza: 'start' })}${kutu(x + 12, y + 49, w - 24, 3.5, 1, 'hk-on-kagit')}</g>
    ${satirlar.slice(0, 4).map(([ad, d], i) => { const yy = y + 56 + i * sh, v = i === vurgu; return `<g ${B(0.25 + i * 0.12)}>${v ? kutu(x + 7, yy, w - 14, 27, 8, 'hk-v') : kutu(x + 12, yy + 28, w - 24, 1, 0, 'hk-kagit-cizgi')}${yazi(x + 14, yy + 18.5, ad, { sinif: v ? 'hk-on' : 'hk-on-kagit', boy: 13, agirlik: v ? 800 : 600, hiza: 'start' })}${yazi(x + w - 14, yy + 18.5, d, { sinif: v ? 'hk-on' : 'hk-on-kagit', boy: 13, agirlik: 800, hiza: 'end' })}</g>`; }).join('')}`);
}
// Halka tabağın kendisi: oran dolar; ortada büyük sayı, birimi altında
export function halka(oran, renk = 'v', buyuk = '', kucuk = '', { sahne = 'butce-tabak' } = {}) {
  const [cx, cy] = nokta(sahne, 'm'), y = cy + 8, o = kistir(oran || 0, 0, 1), m = SAYI_BIRIM.exec(buyuk), ana = m ? m[1] : buyuk, boy = sigdir(ana, 34, 96, 16);
  return T(sahne, `<g ${B(0)}><ellipse class="hk-p" cx="${cx}" cy="${y}" rx="78" ry="73"/></g><ellipse class="hk-iz" cx="${cx}" cy="${y}" rx="91" ry="86" fill="none" stroke-width="14"/>
    <ellipse class="hk-dol hk-c${renk}" pathLength="100" style="--uz:100;--son:${f1(100 * (1 - o))}" cx="${cx}" cy="${y}" rx="91" ry="86" fill="none" stroke-width="14" stroke-linecap="${o > 0 ? 'round' : 'butt'}" transform="rotate(-90 ${cx} ${y})"${o ? '' : ' opacity="0"'}/>
    <g ${B(0.2)}><text class="hk-yazi" x="${cx}" y="${f1(y + 2)}" text-anchor="middle" font-size="${boy}" font-weight="800">${ana}${m ? `<tspan class="hk-birim" x="${cx}" dy="20" font-size="14.5" font-weight="650">${m[2]}</tspan>` : ''}</text>${kucuk ? soluk(cx, y + 42, kucuk, { boy: sigdir(kucuk, 13.5, 104, 11.5), agirlik: 700 }) : ''}</g>`);
}
// Tabak: dilimler gerçek tabakta; [{ oran, renk, ad }] payıyla birlikte
export function tabak(dilimler = null) {
  if (!dilimler) return gosterge('tabak-kurali', [['sebze', 74, 232, '½ sebze', '', 'i'], ['protein', 282, 80, '¼ protein', '', 'pr'], ['tahil', 270, 244, '¼ tahıl', '', 'v']]);
  const yer = [['salata', 78, 226], ['et', 262, 82], ['tadim', 262, 244]];
  return gosterge('once-salata', dilimler.map((d, i) => [...yer[i], d.ad, '', d.renk]));
}
export const tabakSimge = () => T('protein-ogun', cip(EN / 2, 262, 'Tartı yok, sayı yok', 'göz kararı yeter', { boy: 17 }));
// İki tabak: tam tahıl ve sebze, beyaz un ve şeker; altında tokluk süresi
export function ikiTabak() {
  return uclu('iki-tabak', ['a', 'b'], [{ ust: 'uzun tok tutar', alt: 'tam tahıl, sebze', renk: 'i', oran: 0.9 }, { ust: 'çabuk acıktırır', alt: 'beyaz un, şeker', renk: 'm', oran: 0.35 }], { bar: true, boy: 16 });
}
// El ölçüsü: gerçek el, elin gösterdiği miktar
export function el(tip = 'avuc-ici') {
  const [s, ust, alt] = { 'avuc-ici': ['el-avuc', '100–120 g', 'et, tavuk, balık'], yumruk: ['el-yumruk', '1 bardak', 'pilav, makarna'], avuc: ['el-dolu', '30 g', 'kuruyemiş'], basparmak: ['el-basparmak', '1 kaşık', 'yağ, fıstık ezmesi'] }[tip];
  return T(s, buyukSayi(`≈ ${ust}`, alt, { boy: 26 }));
}
/** Küçük el resmi (porsiyon seçici ve "El ölçüsü" sayfası) */
export const elResmi = (tip) => sahneYolu({ 'avuc-ici': 'el-avuc', yumruk: 'el-yumruk', avuc: 'el-dolu', basparmak: 'el-basparmak' }[tip] || 'el-avuc');
export const kasik = (metin = '') => T('yag-kasik', buyukSayi(metin, '1 yemek kaşığı', { boy: 32 }));
export function tencere() { const n = nokta('yag-tencere', 'tencere'); return T('yag-tencere', cagri([n[0] - 62, n[1] - 84], 84, 258, 'Kaç kaşık?', 'göz kararı', { renk: 'v' })); }
export const yagOlcu = () => uclu('yag-olcu', ['sise', 'kasik'], [{ ust: 'şişeden', alt: 'ne kadar, belli değil', renk: 'm', isaret: 'carpi' }, { ust: 'kaşıkla', alt: '1 kaşık, 1 satır', renk: 'i', isaret: 'tik' }], { boy: 17 });
export function ekmek(adet = 1, metin = '') { return T(adet > 1 ? 'ekmek-tabak' : 'ekmek-dilim', metin ? buyukSayi(metin, adet > 1 ? '' : '1 dilim', { boy: 30 }) : ''); }
export function ekmekSepeti(adet, kcal) { return T('ekmek-sepeti', buyukSayi(`≈ ${sayi(kcal)} kcal`, `${adet} dilim, daha yemek gelmeden`, { boy: 30 })); }
export function cay(seker = 2, ust = '', alt = '') { const s = seker > 1 ? 'cay-iki' : 'cay-bir', n = nokta(s, 'seker'); return T(s, cagri(n, 268, 252, ust || `${seker} küp`, alt, { renk: 'm' })); }
export const ikiPorsiyon = (oran = 1.5) => uclu('porsiyon-iki', ['ev', 'restoran'], [{ ust: '× 1', alt: 'evdeki tabak' }, { ust: `× ${String(oran).replace('.', ',')}`, alt: 'restoran tabağı', renk: 'm' }], { boy: 22 });
export const kapidanOnce = () => gosterge('kapi-atistir', [[[106, 214], 66, 270, 'yoğurt', '', 'pr'], [[262, 214], 250, 270, '2 yumurta', '', 'pr']]);
export function menuKarti(iyi, kotu) {
  const sut = (x, l, r, isr, g) => l.map((a, i) => `<g ${B(g + i * 0.12)}>${plaka(x, 196 + i * 37, 160, 32, 12)}${isr(x + 18, 212 + i * 37, 9)}${yazi(x + 36, 217 + i * 37, a, { boy: sigdir(a, 14.5, 116), agirlik: 700, hiza: 'start' })}</g>`).join('');
  return T('izgara', sut(SOL, iyi, 'i', isaretTik, 0.1) + sut(EN - SOL - 160, kotu, 'm', isaretCarpi, 0.4));
}
export const ogunProtein = (liste) => uclu('protein-ogun', ['kahvalti', 'ogle', 'aksam'], liste.map(([o, d]) => ({ ust: d, alt: o, renk: 'pr' })));
/** Protein şeridi (Bugün'deki gibi): bugün / hedef, isteğe bağlı %80 işareti */
export function proteinMezura(bugun, hedef, { yuzde80 = false, etiket = 'bugün', sahne = 'protein-uclu' } = {}) {
  const o = kistir(hedef ? bugun / hedef : 0, 0, 1), W = IC - 32, x = SOL + 16;
  return T(sahne, altPanel(yuzde80 ? 122 : 104, (y) => `${sayiYazi(x, y + 34, `${sayi(bugun)} g`, { sinif: 'hk-t-pr', boy: 28, hiza: 'start' })}${soluk(x + W, y + 22, etiket, { hiza: 'end' })}${yazi(x + W, y + 40, `hedef ${sayi(hedef)} g`, { boy: 14, hiza: 'end' })}
    ${kutu(x, y + 54, W, 24, 12, 'hk-z')}<rect ${B(0.3, 'hk-pr')} x="${x}" y="${f1(y + 54)}" width="${f1(Math.max(14, W * o))}" height="24" rx="12"/>${yuzde80 ? `${kesik(x + W * 0.8, y + 50, x + W * 0.8, y + 84, 'n')}${yazi(x + W * 0.8, y + 102, `%80 = ${sayi(Math.round(hedef * 0.8))} g`, { boy: 14, agirlik: 800 })}` : ''}`));
}
// Ne kadar protein: üç besin, çubuklarıyla
export const proteinUclu = (l) => uclu('protein-uclu', ['tavuk', 'yumurta', 'yogurt'], l.map(([ad, g]) => ({ ust: `~${g} g`, alt: ad, renk: 'pr', oran: g })), { bar: true });
// İçecekler: [{ ad, k }] kcal; çubukla
export const icecekler = (liste) => uclu('icecek-sekerli', ['a', 'b', 'c', 'd'], liste.map((x) => ({ ust: sayi(x.k), alt: x.ad, renk: x.k > 5 ? 'v' : 'i', oran: x.k })), { bar: true, boy: 20 });
export function icecekSec(liste, { cizik = false, sahne = cizik ? 'icecek-yok' : 'icecek-sade' } = {}) {
  return uclu(sahne, ['a', 'b', 'c', 'd'], liste.map(([a, e]) => ({ ust: e || a, alt: e ? a : '', renk: cizik ? 'm' : 'i', isaret: cizik ? 'carpi' : e ? '' : 'tik' })), { boy: 15 });
}
export const makro = (l) => uclu('makro-uclu', ['a', 'b', 'c'], l.map(([ad, k, renk]) => ({ ust: `${k} kcal`, alt: ad, renk, oran: k })), { bar: true });
// Kalori yoğunluğu: üç besin (nokta rengiyle)
export const yogunlukUclu = (l) => uclu('yogunluk-uclu', ['a', 'b', 'c'], l.map(([ad, d, renk]) => ({ ust: d, alt: ad, renk, oran: 1 })), { bar: true });
export function lifTabagi(l) { return uclu('lif-dortlu', ['a', 'b', 'c', 'd'], l.map((a) => ({ ust: a, renk: 'i' })), { boy: 15 }); }
export function lifToplam(parcalar, hedef) {
  const top = parcalar.reduce((t, p) => t + p[1], 0), mx = Math.max(hedef, top) * 1.04, W = IC - 32, x0 = SOL + 16;
  return T('once-salata', altPanel(118, (y) => { let x = x0; const p = parcalar.map(([ad, g], i) => { const w = (g / mx) * W, s = `<g ${B(0.2 + i * 0.15)}>${kutu(x + 1, y + 50, w - 2, 28, 7, 'hk-i', ` opacity="${1 - i * 0.14}"`)}${yazi(x + w / 2, y + 69, g, { sinif: 'hk-on', boy: 14, agirlik: 800 })}${soluk(x + w / 2, y + 96, ad, { boy: sigdir(ad, 12.5, w + 10, 11.5) })}</g>`; x += w; return s; }).join(''), xh = x0 + (hedef / mx) * W;
    return `${sayiYazi(x0, y + 34, `${top} g`, { sinif: 'hk-t-i', boy: 26, hiza: 'start' })}${yazi(x0 + W, y + 31, `hedefin ${hedef} g`, { boy: 14, hiza: 'end' })}${p}${kesik(xh, y + 42, xh, y + 84, 'n')}`; }));
}
export const tuzKasigi = (sodyum, gram = 5) => T('tuz-kasik', buyukSayi(`${String(gram).replace('.', ',')} g tuz`, `≈ ${sayi(sodyum)} mg sodyum`, { boy: 32 }));
export const suTutma = () => uclu('su-tutma', ['tuz', 'su'], [{ ust: 'tuz, hamur', alt: 'dün akşam' }, { ust: '+1–2 kg', alt: 'su, yağ değil', renk: 's' }], { boy: 18 });
export function butceCubugu(parca, adet, hedef) {
  const W = IC - 32, x0 = SOL + 16, w = (parca / hedef) * W, yuzde = Math.round((parca * adet * 100) / hedef);
  return T('yag-olcu', altPanel(112, (y) => `${sayiYazi(x0, y + 34, `${sayi(parca * adet)} kcal`, { sinif: 'hk-t-v', boy: 26, hiza: 'start' })}${yazi(x0 + W, y + 31, `bütçenin %${yuzde}`, { boy: 15, agirlik: 800, hiza: 'end' })}${kutu(x0, y + 50, W, 26, 9, 'hk-z')}
    ${Array.from({ length: adet }, (_, i) => `<rect ${B(0.25 + i * 0.2, 'hk-v')} x="${f1(x0 + i * w)}" y="${f1(y + 50)}" width="${f1(Math.max(5, w - 2))}" height="26" rx="7"/>`).join('')}${soluk(x0, y + 98, `${adet} yemek kaşığı yağ`, { hiza: 'start' })}${soluk(x0 + W, y + 98, `bütçen ${sayi(hedef)} kcal`, { hiza: 'end' })}`));
}
export const kayitListesi = (baslik, satirlar) => telefonda('telefon-mutfak', baslik, satirlar.map(([a, k]) => [a, `${sayi(k)} kcal`]), { ust: `${sayi(satirlar.reduce((t, [, k]) => t + k, 0))} kcal`, dugme: '+ yemek ekle' });
export const mutfakTartisi = (gram) => T('mutfak-tartisi', cagri(nokta('mutfak-tartisi', 'ekran'), EN / 2, 258, `${gram} g`, 'göz değil, tartı', { renk: 'i', boy: 22 }));
export const kavanozlar = () => uclu('kavanozlar', ['a', 'b', 'c'], [{ ust: 'nohut' }, { ust: 'fasulye' }, { ust: 'mercimek' }], { boy: 15 });
export const hazirlikKaplari = () => uclu('hazirlik-kap', ['a', 'b', 'c'], [{ ust: 'tavuk', alt: 'marine' }, { ust: 'yumurta', alt: '6–8 tane' }, { ust: 'sebze', alt: 'doğranmış' }], { boy: 16 });
// İki tabak karşılaştırması: [ad, kcal, renk] × 2 (dışarıda yemek)
export const ikiSecenek = (sahne, [n1, n2], l, birim = ' kcal') => uclu(sahne, [n1, n2], l.map(([ad, d, renk]) => ({ ust: `${String(d).includes('.') ? String(d).replace('.', ',') : sayi(d)}${birim}`, alt: ad, renk, oran: d })), { bar: true, boy: 20 });

// ================================ Enerji ve denge
export const terazi = (ust = ['giren', 'yediklerin'], alt = ['harcanan', 'günün hareketi']) => uclu('terazi', ['giren', 'harcanan'], [{ ust: ust[0], alt: ust[1], renk: 'v' }, { ust: alt[0], alt: alt[1], renk: 'i' }], { boy: 17 });
export function dengeSutun(alinan = null, harcanan = null) {
  if (alinan == null || harcanan == null) return terazi(['alınan', 'yediklerin'], ['harcanan', 'fark: açık']);
  const fark = Math.round(alinan - harcanan);
  return T('terazi', `${siraEtiket([{ x: nokta('terazi', 'giren')[0], ust: sayi(alinan), alt: 'Alınan', renk: 'v' }, { x: nokta('terazi', 'harcanan')[0], ust: sayi(harcanan), alt: 'Harcanan', renk: 'i' }], { y: 206 })}${cip(EN / 2, 272, `${fark > 0 ? '+' : fark < 0 ? '−' : ''}${sayi(Math.abs(fark))} kcal`, '', { boy: 20, g: 0.6 })}`);
}
// Dünkü enerji dengesi şeridi (İlerleme'dekiyle aynı ölçek ve renkler): ▼ plan, ● dün
export function dengeSeridi(fark = null, plan = null) {
  const { alt: enAz, ust: enCok } = dengeOlcegi(fark ?? 0), x0 = 34, x1 = 318, x = (v) => x0 + ((kistir(v, enAz, enCok) - enAz) / (enCok - enAz)) * (x1 - x0);
  return T('denge-tas', altPanel(122, (y) => `<defs><linearGradient id="hk-dg" x1="0" x2="1"><stop offset="0" class="hk-dg-sol"/><stop offset="${((0 - enAz) / (enCok - enAz)).toFixed(3)}" class="hk-dg-orta"/><stop offset="1" class="hk-dg-sag"/></linearGradient></defs>
    <rect x="${x0}" y="${y + 52}" width="${x1 - x0}" height="16" rx="8" fill="url(#hk-dg)"/><line class="hk-cn" x1="${f1(x(0))}" x2="${f1(x(0))}" y1="${y + 46}" y2="${y + 74}" stroke-width="2"/>
    ${plan != null ? `<g ${B(0.3)}><path class="g-denge-plan hk-n" d="M${f1(x(plan) - 8)} ${y + 34}h16l-8 12z"/>${yazi(kistir(x(plan), 48, 304), y + 26, 'plan', { boy: 14 })}</g>` : ''}${fark != null ? `<g ${B(0.6)}>${oval(x(fark), y + 60, 11, 'hk-n')}${yazi(kistir(x(fark), 48, 304), y + 92, 'dün', { boy: 14 })}</g>` : ''}
    ${soluk(x0, y + 110, '‹ açık', { hiza: 'start' })}${soluk(x1, y + 110, 'fazla ›', { hiza: 'end' })}`));
}
// Günlük harcamanın üç parçası: dinlenme (BMR), hareket, sindirim (besinlerin termik etkisi ≈ harcamanın %10'u)
export function enerjiYigini(bmr, tdee, { vurgu = null, sahne = 'insan-enerji' } = {}) {
  const sindirim = Math.round(tdee * 0.1), hareket = Math.max(0, Math.round(tdee - bmr - sindirim));
  const p = [['sindirim', sindirim, 'v'], ['hareket', hareket, 'i'], ['dinlenme', bmr, 's']], x = 176, y = 78, w = 164, H = 170;
  let yy = y + 46;
  return T(sahne, `<g ${B(0)}>${plaka(x, y, w, 230, 18)}${sayiYazi(x + 14, y + 30, `${sayi(vurgu ? bmr : tdee)} kcal`, { boy: 21, hiza: 'start', sinif: vurgu ? 'hk-t-s' : 'hk-yazi' })}</g>${p.map(([ad, d, r], i) => { const h = (d / Math.max(1, tdee)) * H, soluk1 = vurgu && vurgu !== ad, o = yy + h / 2; yy += h;
    const et = i === 0 ? Math.max(y + 62, o) : i === 1 ? Math.max(y + 98, o) : o; // küçük parçaların adı üst üste binmesin
    return `<g ${B(0.2 + (2 - i) * 0.2)}>${kutu(x + 14, yy - h, 34, h - 2, 7, soluk1 ? 'hk-u' : RENK[r], soluk1 ? ' opacity=".5"' : '')}${yazi(x + 58, et - 1, ad, { sinif: soluk1 ? 'hk-soluk' : 'hk-yazi', boy: 14.5, hiza: 'start' })}${soluk(x + 58, et + 14, `${sayi(d)} kcal`, { hiza: 'start' })}</g>`; }).join('')}`);
}
export function haftaAcik(acik, fazla = 500) {
  const top = acik * 7, W = IC - 32, x0 = SOL + 16, w = (W - 12) / 7, parca = kistir((fazla / top) * W, 14, W);
  return T('hafta-sonu', altPanel(128, (y) => `${yazi(x0, y + 24, `7 gün × ${sayi(acik)} kcal açık`, { boy: 14, hiza: 'start' })}${Array.from({ length: 7 }, (_, i) => `<rect ${B(0.1 + i * 0.05, 'hk-i')} x="${f1(x0 + i * (w + 2))}" y="${y + 34}" width="${f1(w)}" height="22" rx="6"/>`).join('')}
    <g ${B(0.6)}>${kutu(x0, y + 66, W - parca - 2, 22, 6, 'hk-i')}${kutu(x0 + W - parca, y + 66, parca, 22, 6, 'hk-m')}${yazi(x0, y + 110, `kalan ≈ ${sayi(top - fazla)} kcal`, { sinif: 'hk-t-i', boy: 14.5, hiza: 'start' })}${yazi(x0 + W, y + 110, `+${sayi(fazla)} o gün`, { sinif: 'hk-t-m', boy: 14.5, hiza: 'end' })}</g>`));
}
export const ertesiGun = () => T('sabah-kahvaltisi', cip(EN / 2, 262, 'Normal kahvaltı', 'telafi yok', { isaret: 'tik', boy: 18 }));
// Hafta çubukları ve plan çizgisi; toplam: haftanın ortalaması; alan: hafta içi kazanılan pay
export function haftaCubuk(degerler, { vurgu = [], toplam = false, sahne = 'takvim' } = {}) {
  const gn = toplam ? 212 : IC - 32, w = (gn - 6 * 7) / 7, x0 = SOL + 16, plan = 0.72, ort = degerler.reduce((a, b) => a + b, 0) / 7;
  return T(sahne, altPanel(150, (y) => { const taban = y + 122, Y = (v) => taban - v * 84, yp = Y(plan);
    return `${degerler.map((v, i) => { const x = x0 + i * (w + 7); return `<g ${B(i * 0.06)}>${kutu(x, Y(v), w, taban - Y(v), 6, vurgu.includes(i) ? 'hk-m' : 'hk-i')}${soluk(x + w / 2, y + 140, HAFTA[i], { boy: 12.5 })}</g>`; }).join('')}
      ${toplam ? `<g ${B(0.6)}>${kutu(270, Y(ort), 48, taban - Y(ort), 9, 'hk-v')}${yazi(294, y + 140, 'hafta', { boy: 13, agirlik: 800 })}</g>` : ''}${kesik(x0 - 4, yp, SOL + IC - 12, yp, 'n', 2)}${yazi(x0, y + 24, 'kesikli çizgi: planın', { sinif: 'hk-soluk', boy: 13, agirlik: 600, hiza: 'start' })}`; }));
}
export function kalanCubuk(yenen, hedef) {
  const W = IC - 32, x0 = SOL + 16, wy = Math.min(W, (yenen / Math.max(1, hedef)) * W), kalan = Math.max(0, hedef - yenen);
  return T('gece-mutfak', altPanel(112, (y) => `${sayiYazi(x0, y + 34, `${sayi(kalan)} kcal`, { sinif: 'hk-t-v', boy: 28, hiza: 'start' })}${soluk(x0 + W, y + 31, 'akşam yemeğine', { hiza: 'end' })}${kutu(x0, y + 50, W, 26, 12, 'hk-z')}${wy > 8 ? `<rect ${B(0.2, 'hk-u')} x="${x0}" y="${y + 50}" width="${f1(wy)}" height="26" rx="12"/>` : ''}${kalan > 0 ? `<rect ${B(0.4, 'hk-v')} x="${f1(x0 + wy + 2)}" y="${y + 50}" width="${f1(Math.max(8, W - wy - 2))}" height="26" rx="12"/>` : ''}
    ${soluk(x0, y + 98, `yediğin ${sayi(yenen)} kcal`, { hiza: 'start' })}`));
}
/** Denklem: [değer, etiket] × 2 ve sonuç */
export function denklem(a, islem, b, sonuc, { renk = 'v', sahne = 'laptop' } = {}) {
  const k = (x, w, [d, e], y, g) => `<g ${B(g)}>${kutu(x, y, w, 52, 13, 'hk-z')}${yazi(x + w / 2, y + 23, d, { boy: sigdir(d, 17, w - 12), agirlik: 800 })}${soluk(x + w / 2, y + 41, e, { boy: sigdir(e, 12.5, w - 8, 11.5) })}</g>`;
  return T(sahne, altPanel(146, (y) => `${k(SOL + 12, 134, a, y + 12, 0.1)}${yazi(EN / 2, y + 45, islem, { boy: 22, agirlik: 800 })}${k(SOL + IC - 146, 134, b, y + 12, 0.25)}
    <g ${B(0.5)}>${kutu(SOL + 12, y + 74, IC - 24, 60, 15, RENK[renk])}${sayiYazi(EN / 2, y + 103, sonuc[0], { sinif: 'hk-on', boy: sayiSigdir(sonuc[0], 28, 280) })}${yazi(EN / 2, y + 124, sonuc[1], { sinif: 'hk-on', boy: 13.5, agirlik: 650 })}</g>`));
}
export function esitlik([a1, d1], [a2, d2], { sahne = 'sabah-kahvaltisi' } = {}) {
  return T(sahne, `${siraEtiket([{ x: 88, ust: d1, alt: a1, renk: 'v' }, { x: 264, ust: d2, alt: a2, renk: 'v' }], { boy: 19 })}<g ${B(0.5)}>${oval(EN / 2, ALT - 25, 14, 'hk-v')}${yazi(EN / 2, ALT - 18, '=', { sinif: 'hk-on', boy: 21, agirlik: 800 })}</g>`);
}
// Aynı toplam: iki gün düzeni (öğün saatleri), ikisi de aynı kalori
export function ayniToplam(hedef) {
  const x = (h) => 106 + ((h - 6) / 18) * 210;
  return T('protein-ogun', altPanel(142, (y) => `${yazi(EN / 2, y + 26, `ikisi de ≈ ${sayi(hedef)} kcal`, { sinif: 'hk-t-v', boy: 17, agirlik: 800 })}${[['3 öğün', [8, 13, 19]], ['oruçlu', [12, 16, 19.5]]].map(([ad, s], i) => `<g ${B(0.2 + i * 0.25)}>${yazi(SOL + 16, y + 57 + i * 34, ad, { boy: 14, hiza: 'start' })}${kutu(106, y + 50 + i * 34, 210, 4, 2, 'hk-z')}${s.map((h) => oval(x(h), y + 52 + i * 34, 9, 'hk-v')).join('')}</g>`).join('')}${[6, 12, 18, 24].map((h) => soluk(x(h), y + 126, saat2(h), { boy: 12.5 })).join('')}`));
}
export function kiloHarcama([kg0, k0, ad0], [kg1, k1, ad1]) {
  const n0 = nokta('yol-plato', 'y25'), n1 = nokta('yol-plato', 'y75');
  return T('yol-plato', `${cagri([n0[0] + 14, n0[1] - 6], 92, 244, `${sayi(k0)} kcal`, `${ad0}, ${ondalikYaz(kg0)} kg`, { renk: 'v', boy: 20, en: 140 })}${cagri(n1, 260, 244, `${sayi(k1)} kcal`, `${ad1}, ${ondalikYaz(kg1)} kg`, { renk: 'i', boy: 20, g: 0.5, en: 140 })}`);
}
export function birikim(satirlar) {
  const top = satirlar.reduce((t, s) => t + s[1], 0);
  return T('denge-tas', altPanel(152, (y) => `${sayiYazi(SOL + 16, y + 36, `≈${ondalikYaz(top)} kg`, { sinif: 'hk-t-i', boy: 30, hiza: 'start' })}${soluk(SOL + IC - 16, y + 32, 'bir yılda, yağ olarak', { hiza: 'end' })}${cubukSatir(satirlar.map(([ad, k, r]) => ({ ad, deger: `≈ ${ondalikYaz(k)} kg`, oran: k, renk: r })), y + 66, { ara: 44 })}`));
}
export const sayiKart = (buyuk, kucuk = '', { renk = 'v', sahne = 'sabah-kahvaltisi' } = {}) => T(sahne, buyukSayi(buyuk, kucuk, { renk, boy: 38, orta: true }));

// ================================ Tartı, eğilim, yol
const KG = [78, 77.4, 78.3, 77.6, 77.9, 77, 77.5, 76.6, 76.9, 76.1, 76.4, 75.8], KGT = [78, 77.8, 77.8, 77.7, 77.6, 77.4, 77.2, 77, 76.8, 76.6, 76.4, 76.2];
function egilim(kg, tr, { ustYazi = '', bas = '', son = '', sahne = 'grafik-filiz' } = {}) {
  return T(sahne, duvar((y, h) => { const lo = Math.min(...kg, ...tr) - 0.2, hi = Math.max(...kg, ...tr) + 0.2, k = { x: SOL + 22, y: y + 36, w: IC - 44, h: h - 58, lo, hi }, a = olcek(kg, k), b = olcek(tr, k), p = tr.map((v, i) => [b.X(i), b.Y(v)]);
    return `${soluk(SOL + 18, y + 22, ustYazi, { hiza: 'start' })}${golge(egri(p), p[0][0], p.at(-1)[0], y + h - 12, 'v')}${kg.map((v, i) => oval(a.X(i), a.Y(v), 4, `hk-n hk-belir`, ` style="--g:${f1(i * 0.05)}s"`)).join('')}${cizgi(egri(p), 'v')}
      ${bas ? `<g ${B(0.4)}>${yazi(SOL + 18, y + h - 10, bas, { sinif: 'hk-soluk', boy: 13, hiza: 'start' })}</g>` : ''}${son ? `<g ${B(1)}>${kutu(SOL + IC - 88, y + 8, 80, 26, 13, 'hk-v')}${yazi(SOL + IC - 48, y + 26, son, { sinif: 'hk-on', boy: sigdir(son, 14, 70), agirlik: 800 })}</g>` : ''}`; }));
}
export const trend = ({ sahne = 'grafik-filiz' } = {}) => egilim(KG, KGT, { ustYazi: 'örnek: nokta tartı, çizgi yön', sahne });

/** Kişinin son tartıları (nokta) ve trend çizgisi; veri: [{ kg, trend }] */
export function tartiMini(veri, { alt = 'son tartıların', sahne = 'grafik-filiz' } = {}) {
  if (!veri || veri.length < 3) return trend({ sahne });
  const l = veri.slice(-14);
  return egilim(l.map((p) => p.kg), l.map((p) => p.trend), { ustYazi: alt, bas: `${ondalikYaz(l[0].trend)} kg`, son: `${ondalikYaz(l.at(-1).trend)} kg`, sahne });
}
export function zigzag(etiketler = [], { sahne = 'grafik-defter' } = {}) {
  const p = [[34, 60], [66, 34], [98, 74], [132, 54], [168, 30], [204, 78], [238, 50], [276, 34], [304, 66], [320, 58]], tepe = [1, 4, 7];
  return T(sahne, duvar((y) => `${cizgi(p.map(([a, b], i) => `${i ? 'L' : 'M'}${a} ${y + 34 + b * 0.8}`).join(' '), 's', { uz: 460 })}${etiketler.slice(0, 3).map((t, i) => { const [a, b] = p[tepe[i]], w = gen(t, 14) + 22, cx = kistir(a, SOL + 10 + w / 2, SOL + IC - 10 - w / 2); return `<g ${B(0.7 + i * 0.2)}>${kutu(cx - w / 2, y + 10, w, 27, 13, 'hk-m')}${yazi(cx, y + 28.5, t, { sinif: 'hk-on', boy: 14, agirlik: 800 })}${oval(a, y + 34 + b * 0.8, 5, 'hk-n')}</g>`; }).join('')}`, { h: 138 }));
}
// Yolun kendisi grafik: düşüş (yol-dag), plato (yol-plato); sicrama: tek günlük su artışı
export function grafik(tip = 'dusus') {
  if (tip === 'plato') { const n = nokta('yol-plato', 'y50'); return T('yol-plato', cagri(n, 176, 240, '2–3 hafta düz', 'sonra yeniden iner', { boy: 18 })); }
  if (tip === 'dusus') return yolBasSon('başlangıç', 'hedef');
  const p = [[34, 54], [70, 60], [108, 66], [142, 70], [168, 24], [200, 74], [240, 82], [280, 90], [318, 96]];
  return T('grafik-defter', duvar((y) => `${cizgi(p.map(([a, b], i) => `${i ? 'L' : 'M'}${a} ${y + 26 + b * 0.86}`).join(' '), 'v')}<g ${B(0.8)}>${oval(168, y + 26 + 24 * 0.86, 7, 'hk-s')}${kutu(184, y + 14, 126, 30, 15, 'hk-s')}${yazi(247, y + 34, 'su ve tuz', { sinif: 'hk-on', boy: 15, agirlik: 800 })}</g>`));
}
const yolBasSon = (bas, son, ek = '') => { const a = nokta('yol-dag', 'y50'), b = nokta('yol-dag', 'y100'); return T('yol-dag', `${ek}${cagri(a, 74, a[1] + (ek ? -78 : 34), bas, ek ? '' : 'buradasın', { boy: 16 })}${cagri(b, 280, 104, son, '', { renk: 'i', boy: 16, g: 0.6 })}`); };
/** Kişisel yol (Hall modelinin haftalık noktaları): dağ yolu ve altında gerçek eğri */
export function projeksiyon(yol, hedefKg, alt = '') {
  if (!yol?.length) return grafik('dusus');
  const kg = yol.map((n) => n.kg), lo = Math.min(hedefKg, kg.at(-1)) - 0.5, hi = kg[0], gMax = Math.max(7, yol.at(-1).g), X = (g) => 28 + (g / gMax) * 296;
  const y0 = ALT - 92, Y = (k) => y0 + 34 + ((hi - k) / Math.max(1, hi - lo)) * 42, d = yol.map((n, i) => `${i ? 'L' : 'M'}${f1(X(n.g))} ${f1(Y(n.kg))}`).join(' ');
  return yolBasSon(`${ondalikYaz(kg[0])} kg`, `${ondalikYaz(hedefKg)} kg`, `<g ${B(0)}>${plaka(SOL, y0, IC, 92, 18)}</g>${cizgi(d, 'v')}${kesik(28, Y(hedefKg), 324, Y(hedefKg), 'i', 2)}${soluk(28, y0 + 22, alt, { hiza: 'start' })}${yazi(324, y0 + 22, `hedef ${ondalikYaz(hedefKg)} kg`, { sinif: 'hk-t-i', boy: 13.5, hiza: 'end' })}`);
}
export function yuzdeCetvel(kilo, yuzdeler = [5, 10]) {
  const n = ['y50', 'y75', 'y100'].map((a) => nokta('yol-dag', a)), kg = (y) => `${ondalikYaz(Math.round(kilo * (1 - y / 100) * 10) / 10)} kg`;
  return T('yol-dag', `${cagri(n[0], 78, 254, `${ondalikYaz(kilo)} kg`, 'başlangıç', { boy: 18 })}${cagri(n[1], 270, 200, `%${yuzdeler[0]}`, kg(yuzdeler[0]), { renk: 'i', boy: 20, g: 0.4 })}${cagri(n[2], 92, 92, `%${yuzdeler[1]}`, kg(yuzdeler[1]), { renk: 'i', boy: 20, g: 0.7 })}`);
}
export const tarihSeridi = (liste) => T('takvim', altPanel(96, (y) => `${kutu(52, y + 44, 248, 4, 2, 'hk-u')}${liste.map(([a, t, r], i) => { const x = 66 + i * 110; return `<g ${B(0.15 + i * 0.2)}>${yazi(x, y + 26, a, { boy: 15, agirlik: 800, sinif: tRenk(r) })}${oval(x, y + 46, 9, RENK[r])}${soluk(x, y + 78, t, { boy: sigdir(t, 13.5, 104), agirlik: 700 })}</g>`; }).join('')}`));
export function ilkHaftalar() {
  const p = [[34, 40], [58, 76], [90, 98], [150, 112], [220, 126], [318, 146]];
  return T('grafik-mezura', duvar((y) => `${kutu(SOL + 8, y + 8, 78, 116, 12, 'hk-s', ' opacity=".24"')}${cizgi(egri(p.map(([a, b]) => [a, y - 14 + b * 0.82])), 'v')}${yazi(SOL + 47, y + 114, 'su', { sinif: 'hk-t-s', boy: 16, agirlik: 800 })}${yazi(222, y + 52, 'yağ: yavaş ve kalıcı', { sinif: 'hk-t-v', boy: 15, agirlik: 800 })}`));
}
export function beklenenGercek() {
  return T('grafik-filiz', duvar((y) => `<path class="hk-cs" d="M34 ${y + 26} C110 ${y + 50} 180 ${y + 84} 236 ${y + 112}" fill="none" stroke-width="3.5" stroke-dasharray="7 6" stroke-linecap="round"/>${cizgi(`M34 ${y + 26} C110 ${y + 36} 180 ${y + 50} 236 ${y + 58}`, 'v', { uz: 260 })}${yazi(244, y + 63, 'gerçek', { sinif: 'hk-t-v', boy: 15, agirlik: 800, hiza: 'start' })}${soluk(244, y + 117, 'beklenen', { boy: 14.5, hiza: 'start' })}${soluk(34, y + 116, 'ilk 4 hafta', { hiza: 'start' })}`));
}
export function ikiCizgi() {
  return T('grafik-mezura', duvar((y) => `${cizgi(`M34 ${y + 30} C90 ${y + 42} 130 ${y + 48} 170 ${y + 50} L262 ${y + 51}`, 'v', { uz: 260 })}${cizgi(`M34 ${y + 66} C100 ${y + 76} 180 ${y + 92} 262 ${y + 112}`, 'm', { uz: 260 })}${yazi(270, y + 56, 'kilo', { sinif: 'hk-t-v', boy: 15, agirlik: 800, hiza: 'start' })}${yazi(270, y + 117, 'bel', { sinif: 'hk-t-m', boy: 15, agirlik: 800, hiza: 'start' })}${soluk(216, y + 32, 'tartı durdu')}`));
}
/** Değer çizgisi: kişinin kayıtları; yoksa örnek ve nötr */
function kayitCizgisi(degerler, birim, ornekDeger, { alt = '', ornekAlt = '', renk = 'v', sahne = 'grafik-ayak' } = {}) {
  const ornek = !degerler || degerler.length < 2, l = ornek ? ornekDeger : degerler.slice(-10), r = ornek ? 's' : renk;
  return T(sahne, duvar((y, h) => { const p = olcek(l, { x: SOL + 26, y: y + 48, w: IC - 52, h: h - 82, lo: Math.min(...l) - 0.5, hi: Math.max(...l) + 0.5 }), n = l.map((v, i) => [p.X(i), p.Y(v)]);
    return `${soluk(SOL + 18, y + 22, ornek ? ornekAlt : alt, { hiza: 'start' })}${cizgi(n.map(([a, b], i) => `${i ? 'L' : 'M'}${f1(a)} ${f1(b)}`).join(' '), r)}${n.map(([a, b]) => oval(a, b, 4.5, ornek ? 'hk-u' : RENK[renk])).join('')}
      ${ornek ? '' : `${yazi(SOL + 18, y + h - 10, `${ondalikYaz(l[0])} ${birim}`, { sinif: 'hk-soluk', boy: 13.5, hiza: 'start' })}${yazi(SOL + IC - 18, y + 24, `${ondalikYaz(l.at(-1))} ${birim}`, { sinif: tRenk(renk), boy: 17, agirlik: 800, hiza: 'end' })}`}`; }));
}
export const degerCizgisi = (d, { birim = '', alt = '' } = {}) => kayitCizgisi(d?.length >= 3 ? d : null, birim, [78, 77, 75, 74, 72, 71, 70], { alt, ornekAlt: 'örnek: zamanla düşer', renk: 'm' });
export const olcuDegisim = (d, { duz = false } = {}) => kayitCizgisi(d, 'cm', duz ? [17, 17, 17, 17, 17] : [42, 41.6, 41.2, 40.9, 40.4], { alt: 'senin ölçülerin', ornekAlt: duz ? 'örnek: genelde değişmez' : 'örnek: zamanla incelir', sahne: 'grafik-mezura' });
export const tarti = (metin = '') => T('tarti', cagri(nokta('tarti', 'ekran'), 176, 252, metin, 'her sabah aynı', { boy: 18 }));
export const tartiGiris = (kg = null, fark = null) => T('tarti', buyukSayi(kg != null ? `${ondalikYaz(kg)} kg` : '—,— kg', fark != null ? `düne göre ${fark > 0 ? '+' : fark < 0 ? '−' : ''}${ondalikYaz(Math.abs(fark))} kg` : kg != null ? 'son tartın' : 'bugünkü tartın', { boy: 38, orta: true }));
export const tartiMezura = () => T('tarti-mezura', siraEtiket([{ x: 106, ust: 'haftada 3+', alt: 'tartı', renk: 'v' }, { x: 262, ust: '2 haftada 1', alt: 'mezura', renk: 'm' }], { boy: 17 }));
export function sabahSirasi(vurgu = 1) {
  const ad = ['uyan', 'tuvalet', 'tartı', 'kahvaltı'];
  return T('sabah-yatak', altPanel(74, (y) => ad.map((a, i) => { const x = 52 + i * 83, v = i <= vurgu; return `<g ${B(i * 0.2)}>${oval(x, y + 28, 14, i === vurgu ? 'hk-v' : 'hk-z')}${yazi(x, y + 33, i + 1, { sinif: `${i === vurgu ? 'hk-on' : 'hk-yazi'} hk-no`, boy: 15, agirlik: 800 })}${yazi(x, y + 60, a, { sinif: v ? 'hk-yazi' : 'hk-soluk', boy: 13.5 })}${i < 3 ? ok(x + 22, y + 28, x + 60, y + 28, 'hk-cs', i * 0.2 + 0.1, 2.5) : ''}</g>`; }).join('')));
}
export const kiyafetAc = () => T('kiyafet', cip(EN / 2, 262, 'Hep aynı kıyafet', 'kahvaltıdan önce', { boy: 18 }));
export const zeminKarsilastir = () => uclu('tarti-zemin', ['sert', 'hali'], [{ ust: 'sert zemin', renk: 'i', isaret: 'tik' }, { ust: 'halı', renk: 'm', isaret: 'carpi' }], { boy: 17 });

// ================================ Alışkanlık, gün ve hafta
const SIMGE = {
  dambil: '<path d="M-9 0 H9 M-9 -6 V6 M9 -6 V6 M-13 -3.5 V3.5 M13 -3.5 V3.5"/>', kalemIc: '<path d="M-8 8 L-7 3 L5 -9 L9 -5 L-3 7 Z M2 -6 L6 -2"/>',
  izIc: '<path d="M-6 9 V3 M-6 -1 C-9 -1 -10 -9 -6 -9 C-2 -9 -3 -1 -6 -1 M6 5 V0 M6 -4 C3 -4 2 -11 6 -11 C10 -11 9 -4 6 -4"/>', tikIc: '<path d="M-7 0 L-2 5 L8 -6"/>',
};
/** Hafta şeridi: dolu günlerde simge; durum 'i' tamam, 'v' bugün, '' boş */
export function haftaSimge(durum, simge = 'tikIc', ust0 = '', { sahne = 'takvim' } = {}) {
  return T(sahne, altPanel(ust0 ? 108 : 84, (y) => `${ust0 ? yazi(EN / 2, y + 26, ust0, { boy: 17, agirlik: 800 }) : ''}${HAFTA.map((g, i) => { const x = SOL + 32 + i * 44, yy = y + (ust0 ? 60 : 32), d = durum[i];
    return `<g ${B(0.1 + i * 0.07)}>${oval(x, yy, 17, d ? RENK[d] : 'hk-z')}${d ? `<g class="hk-cz" transform="translate(${x} ${yy})" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${SIMGE[simge] || SIMGE.tikIc}</g>` : ''}${soluk(x, yy + 35, g)}</g>`; }).join('')}`));
}
export const hafta = (durum, ust0 = '', o = {}) => haftaSimge(durum, 'tikIc', ust0, o);
/** Son 28 gün (eski → yeni), tamamlanan gün dolu */
export function gunNoktalari(gunler, { sahne = 'takvim' } = {}) {
  const l = gunler.slice(-28), dolu = l.filter(Boolean).length;
  return T(sahne, altPanel(112, (y) => `${sayiYazi(SOL + 16, y + 34, `${dolu} gün`, { boy: 26, hiza: 'start' })}${soluk(SOL + IC - 16, y + 30, 'son 28 gün, tamamlanan günler', { hiza: 'end' })}${l.map((v, i) => `<rect ${B(0.1 + (i % 14) * 0.03, v ? 'hk-i' : 'hk-z')} x="${f1(SOL + 16 + (i % 14) * 21.3)}" y="${y + 48 + Math.floor(i / 14) * 25}" width="18" height="20" rx="5"/>`).join('')}`));
}
// Son 7 günün eklenen şekeri ve günlük sınır; veri yoksa "örnek hafta": nötr renk, sınırı aşan renk yok
export function sekerHafta(veri = null, sinir = 25) {
  const ornek = !veri, l = ornek ? [18, 30, 12, 22, 36, 15, 20].map((g, i) => ({ g, ad: HAFTA[i] })) : veri.map((x) => ({ g: x.g, ad: gunAd(x.a) })), mx = Math.max(40, ...l.map((x) => x.g * 1.08));
  return T('grafik-defter', duvar((y, h) => { const taban = y + h - 26, Y = (v) => taban - (v / mx) * (h - 60), ys = Y(sinir);
    return `${soluk(SOL + 16, y + 22, ornek ? 'örnek hafta' : 'son 7 gün, eklenen şeker', { hiza: 'start' })}${l.map((x, i) => `<g ${B(i * 0.07)}>${kutu(SOL + 18 + i * 36, Math.min(taban - 4, Y(x.g)), 26, Math.max(4, taban - Y(x.g)), 6, ornek ? 'hk-u' : x.g > sinir ? 'hk-m' : 'hk-i')}${soluk(SOL + 31 + i * 36, y + h - 9, x.ad)}</g>`).join('')}${kesik(SOL + 12, ys, SOL + 268, ys, 'n')}${yazi(SOL + 274, ys + 5, `${sinir} g`, { boy: 15, agirlik: 800, hiza: 'start' })}`; }, { h: 142 }));
}
// Adım hedefi: son 7 günün adımı, ortalaması ve hedefi. veri: { gunler: [{ adim }], ortalama, hedef }; yoksa "örnek hafta"
export function adimHedef(veri = null, artis = 500) {
  const ornek = !veri, dg = ornek ? [0.52, 0.66, 0.44, 0.6, 0.7, 0.48, 0.58] : veri.gunler.map((x) => x.adim), ort = ornek ? 0.57 : veri.ortalama, hed = ornek ? 0.76 : veri.hedef, mx = (ornek ? 1 : Math.max(...dg, hed, 1)) * 1.06;
  const esit = !ornek && Math.abs(hed - ort) < 200;
  return T('grafik-ayak', duvar((y, h) => { const taban = y + h - 12, H = h - 52, Y = (v) => taban - (Math.max(0, v) / mx) * H, yo = Y(ort), yh = Y(hed), lo = Math.max(yo + 5, yh + 23), lh = Math.min(yh + 5, lo - 18);
    return `${soluk(SOL + 18, y + 24, ornek ? 'örnek hafta' : 'son 7 gün', { hiza: 'start' })}${esit ? yazi(SOL + IC - 18, y + 25, 'hedefin ≈ ortalaman', { sinif: 'hk-t-i', boy: 16, agirlik: 800, hiza: 'end' }) : sayiYazi(SOL + IC - 18, y + 27, `+${sayi(ornek ? artis : Math.max(100, Math.round((hed - ort) / 100) * 100))} adım`, { sinif: 'hk-t-v', boy: 21, hiza: 'end' })}
      ${dg.map((v, i) => `<rect ${B(i * 0.07, ornek ? 'hk-u' : 'hk-i')} x="${SOL + 18 + i * 29}" y="${f1(Math.min(taban - 4, Y(v)))}" width="21" height="${f1(Math.max(4, taban - Y(v)))}" rx="5"/>`).join('')}
      <line class="hk-cv" x1="${SOL + 12}" x2="${SOL + 226}" y1="${f1(yh)}" y2="${f1(yh)}" stroke-width="3" stroke-dasharray="7 5"/>${esit ? '' : `<line class="hk-cs" x1="${SOL + 12}" x2="${SOL + 226}" y1="${f1(yo)}" y2="${f1(yo)}" stroke-width="2.5" stroke-dasharray="4 5"/>${soluk(SOL + 236, lo, 'ortalama', { hiza: 'start' })}`}${yazi(SOL + 236, esit ? yh + 5 : lh, 'hedef', { sinif: 'hk-t-v', boy: 14.5, agirlik: 800, hiza: 'start' })}`; }, { h: 138 }));
}
export function adimArtisi(ort = null) {
  const ornek = ort == null, o = ornek ? 4000 : ort, l = [o, o + 2000, o + 2500, o + 3000], mx = l[3];
  return T('grafik-ayak', duvar((y, h) => l.map((v, i) => { const taban = y + h - 30, H = (v / mx) * (h - 66), x = SOL + 20 + i * 74; return `<g ${B(i * 0.2)}>${kutu(x, taban - H, 60, H, 9, ornek ? 'hk-u' : i ? 'hk-i' : 'hk-z')}${soluk(x + 30, y + h - 12, ['şimdi', '1. hafta', '2. hafta', '3. hafta'][i])}${ornek ? (i ? '' : yazi(x + 30, taban - H - 9, 'örnek', { boy: 13, sinif: 'hk-soluk' })) : yazi(x + 30, taban - H - 9, sayi(Math.round(v / 100) * 100), { boy: 14 })}</g>`; }).join(''), { h: 138 }));
}
export const adim = () => T('yuruyus');
export const yuruyusKcal = (dk, kcal) => T('ayakkabi', buyukSayi(`~${sayi(kcal)} kcal`, `${dk} dakika tempolu yürüyüş`, { boy: 34 }));
export function kronometre(dk, alt = '') {
  const [cx, cy] = nokta('kronometre', 'm'), r = 58;
  return T('kronometre', `<g ${B(0)}>${oval(cx, cy, r - 9, 'hk-p')}</g><circle class="hk-dol hk-cv" pathLength="100" style="--uz:100;--son:${f1(100 - (Math.min(60, dk) / 60) * 100)}" cx="${cx}" cy="${cy}" r="${r + 2}" fill="none" stroke-width="11" stroke-linecap="round" transform="rotate(-90 ${cx} ${cy})"/>${sayiYazi(cx, cy + 9, `${dk} dk`, { boy: 26 })}${alt ? cip(cx, 268, alt, '', { boy: 16, g: 0.5 }) : ''}`);
}
export function parcaliSure(n = 3, dk = 10) {
  const w = 74, ara = 22, x0 = (EN - n * w - (n - 1) * ara) / 2;
  return T('bank', altPanel(104, (y) => `${Array.from({ length: n }, (_, i) => `<g ${B(0.1 + i * 0.25)}>${kutu(x0 + i * (w + ara), y + 12, w, 38, 12, 'hk-i')}${yazi(x0 + i * (w + ara) + w / 2, y + 37, `${dk} dk`, { sinif: 'hk-on', boy: 17, agirlik: 800 })}</g>${i < n - 1 ? yazi(x0 + (i + 1) * (w + ara) - ara / 2, y + 38, '+', { boy: 20, agirlik: 800 }) : ''}`).join('')}<g ${B(0.9)}>${sayiYazi(EN / 2, y + 86, `${n * dk} dk`, { sinif: 'hk-t-i', boy: 28 })}</g>`));
}
/** Konuşma balonu: metin satırları '|' ile */
export function konusma(metin, { sahne = 'doydum', agiz = null } = {}) {
  const l = metin.split('|'), [ax, ay] = agiz || nokta(sahne, 'agiz', [178, 96]), boy = 17, w = Math.max(...l.map((s) => gen(s, boy))) + 30, h = 22 + l.length * 22, x = EN - 10 - w, y = Math.max(78, ay - 40);
  return T(sahne, `<g ${B(0.2)}><path class="hk-n" d="M${f1(x + 6)} ${f1(y + h * 0.42)} L${f1(Math.min(x - 8, ax + 26))} ${f1(ay + 2)} L${f1(x + 6)} ${f1(y + h * 0.78)}Z"/>${kutu(x, y, w, h, 18, 'hk-n')}${l.map((s, i) => yazi(x + w / 2, y + 28 + i * 22, s, { sinif: 'hk-koyu', boy, agirlik: 750 })).join('')}</g>`);
}
export const aliskanliklar = (l) => uclu('protein-uclu', ['tavuk', 'yumurta', 'yogurt'], l.map((a) => ({ ust: a, isaret: 'tik' })), { boy: 17 });
export function hedefTahta() { return T('hedef', cip(EN / 2, 262, 'Bir hafta, bir odak', '', { boy: 18 })); }
/** Yapışkan notlar: [metin] ('|' satır sonu); yazı kâğıdın kendisinde */
export const notlar = (l) => T('notlar', l.slice(0, 3).map((m, i) => { const [x, y] = nokta('notlar', 'abc'[i]), s = m.split('|'); return `<g ${B(i * 0.25)}>${kutu(x - 40, y - 8, 80, 12 + s.length * 18, 8, 'hk-kagit2')}${s.map((t, j) => yazi(x, y + 9 + j * 18, t, { sinif: 'hk-on-kagit', boy: sigdir(t, 14, 74, 11.5), agirlik: 750 })).join('')}</g>`; }).join(''));
export const surdurme = () => uclu('filizler', ['a', 'b', 'c', 'd'], [{ ust: '1. hafta' }, { ust: '2. hafta' }, { ust: '4. hafta' }, { ust: '8. hafta', renk: 'i' }], { boy: 15 });
export const guvenOlcegi = (guven = null, { sahne = 'filizler' } = {}) => { const ad = [['dusuk', 'düşük', 'u'], ['orta', 'orta', 'v'], ['yuksek', 'yüksek', 'i']], i = ad.findIndex(([k]) => k === guven);
  return T(sahne, altPanel(96, (y) => `${yazi(SOL + 16, y + 25, 'harcama ölçümünün güveni', { sinif: 'hk-soluk', boy: 13, agirlik: 600, hiza: 'start' })}${i < 0 ? yazi(SOL + IC - 16, y + 25, 'henüz ölçülmedi', { boy: 13.5, hiza: 'end' }) : ''}${ad.map(([, a, r], n) => { const x = SOL + 16 + n * 100; return `<g ${B(0.15 + n * 0.15)}>${kutu(x, y + 42, 94, 16, 8, n <= i ? RENK[r] : 'hk-z')}${yazi(x + 47, y + 80, a, { sinif: n === i ? 'hk-yazi' : 'hk-soluk', boy: 14, agirlik: n === i ? 800 : 600 })}</g>`; }).join('')}`)); };
export const kontrolListesi = (satirlar) => { const [x0, y0] = nokta('pano', 'a'), [x1] = nokta('pano', 'b'), w = x1 - x0;
  return T('pano', satirlar.slice(0, 3).map((s, i) => { const y = Math.max(80, y0 + 30) + i * 56, l = ikiSatir(s, 14, w - 48); return `<g ${B(0.15 + i * 0.2)}>${kutu(x0 + 8, y - 6, w - 16, 48, 10, 'hk-kagit2')}<rect class="hk-kagit-kutu" x="${x0 + 14}" y="${y + 7}" width="21" height="21" rx="5"/>${l.map((t, j) => yazi(x0 + 43, y + (l.length > 1 ? 14 : 23) + j * 17, t, { sinif: 'hk-on-kagit', boy: sigdir(t, 14, w - 56, 12), agirlik: 700, hiza: 'start' })).join('')}</g>`; }).join('')); };
export const donemSeridi = (parcalar) => { const top = parcalar.reduce((t, p) => t + p[1], 0), W = IC - 32;
  return T('bank', altPanel(112, (y) => { let x = SOL + 16, yk = y + 24, d = `M${x} ${yk}`; const ic = parcalar.map(([ad, h, r], i) => { const w = (h / top) * W, s = `<g ${B(0.1 + i * 0.2)}>${kutu(x + 1, y + 66, w - 2, 32, 10, RENK[r])}${yazi(x + w / 2, y + 87, ad, { sinif: 'hk-on', boy: 15, agirlik: 800 })}</g>`; yk += i === 1 ? 0 : 14; x += w; d += ` L${f1(x)} ${yk}`; return s; }).join('');
    return `${cizgi(d, 'n', { uz: 330 })}${soluk(SOL + IC - 16, y + 24, 'kilon', { hiza: 'end' })}${ic}`; })); };
export const anahtarDugme = (ad, acik = false, alt = '', { sahne = 'bank' } = {}) => T(sahne, (TELEFON.includes(sahne) ? ekranZemin(sahne, ALT - 86) : '') + altPanel(80, (y) => `${yazi(SOL + 20, y + 35, ad, { boy: 19, agirlik: 800, hiza: 'start' })}${soluk(SOL + 20, y + 57, alt, { hiza: 'start', boy: 13.5 })}<g ${B(0.3)}>${kutu(SOL + IC - 82, y + 22, 64, 36, 18, acik ? 'hk-i' : 'hk-u')}${oval(SOL + IC - (acik ? 36 : 64), y + 40, 14, 'hk-n')}</g>`));
export function hedefDegisim(eski, yeni) {
  return T('hedef', `${siraEtiket([{ x: 88, ust: `${sayi(eski ?? yeni)} kcal`, alt: 'bu hafta' }, { x: 264, ust: `${sayi(yeni)} kcal`, alt: 'gelecek hafta', renk: 'v' }], { boy: 19 })}<g ${B(0.5)}>${oval(EN / 2, ALT - 25, 14, 'hk-v')}<path class="hk-cz" d="M${EN / 2 - 6} ${ALT - 25} h12 m-5 -5 l5 5 l-5 5" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`);
}
export const gunKarti = (gun, kcal, protein) => T('sabah-kahvaltisi', arayuz(gun, [['Kalori', `${sayi(kcal)} kcal`, 'v'], ['Protein', `${sayi(protein)} g`, 'pr']], { ust: 'en iyi günün' }));
export const rakamlar = (l) => uclu('rakam-uclu', ['a', 'b', 'c'], l.map(([a, d, r]) => ({ ust: d, alt: a, renk: r })), { boy: 19 });
export function ikiAsama([a1, d1], [a2, d2], { sahne = 'filizler' } = {}) {
  return T(sahne, `${siraEtiket([{ x: 88, ust: d1, alt: `bugün, ${a1}` }, { x: 264, ust: d2 === '?' ? 'senin sayın' : d2, alt: `sonra, ${a2}`, renk: 'i' }], { boy: 19 })}<g ${B(0.5)}>${oval(EN / 2, ALT - 25, 14, 'hk-i')}<path class="hk-cz" d="M${EN / 2 - 6} ${ALT - 25} h12 m-5 -5 l5 5 l-5 5" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`);
}
export const okKaro = ([d1, a1, r1], [d2, a2, r2]) => T('calar-saat', `${siraEtiket([{ x: 88, ust: d1, alt: a1, renk: r1 }, { x: 264, ust: d2, alt: a2, renk: r2 }], { boy: 22 })}<g ${B(0.5)}>${oval(EN / 2, ALT - 25, 14, 'hk-n')}<path class="hk-cz" d="M${EN / 2 - 6} ${ALT - 25} h12 m-5 -5 l5 5 l-5 5" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`);
export const planZaman = () => T('gece-mutfak', altPanel(92, (y) => [['12:00', 'karar ver', 'i'], ['19:00', 'hazır yemeği ye', 'v']].map(([s, a, r], i) => `<g ${B(0.2 + i * 0.4)}>${oval(SOL + 28, y + 28 + i * 36, 8, RENK[r])}${yazi(SOL + 46, y + 33 + i * 36, s, { sinif: tRenk(r), boy: 17, agirlik: 800, hiza: 'start' })}${yazi(SOL + 104, y + 33 + i * 36, a, { boy: 15.5, hiza: 'start' })}</g>`).join('') + `<path class="hk-cs" d="M${SOL + 28} ${y + 38} V${y + 54}" stroke-width="2.5" stroke-linecap="round"/>`));
export const egerO = (eger = 'Acıkırsam', o = 'önce su içerim') => T('su-bardak', altPanel(104, (y) => [['Eğer', eger, 'v'], ['O zaman', o, 'i']].map(([e, d, r], i) => `<g ${B(0.15 + i * 0.4)}>${kutu(SOL + 14, y + 13 + i * 42, 84, 34, 17, RENK[r])}${yazi(SOL + 56, y + 35 + i * 42, e, { sinif: 'hk-on', boy: 14.5, agirlik: 800 })}${yazi(SOL + 112, y + 36 + i * 42, d, { boy: sigdir(d, 16.5, 200), hiza: 'start' })}</g>`).join('')));
/** Açlık ölçeği 1–10 (Öğünler'deki kaydırıcıyla aynı adlar): 8 ve üstü "çok aç" */
export const aclikOlcegi = (esik = 8) => T('gece-mutfak', altPanel(110, (y) => `${yazi(SOL + 16, y + 26, 'tok', { sinif: 'hk-t-i', boy: 15, agirlik: 800, hiza: 'start' })}${yazi(SOL + IC - 16, y + 26, 'çok aç', { sinif: 'hk-t-m', boy: 15, agirlik: 800, hiza: 'end' })}${Array.from({ length: 10 }, (_, i) => { const n = i + 1, h = n >= esik ? 40 : 28, x = SOL + 16 + i * 29.8; return `<g ${B(i * 0.04)}>${kutu(x, y + 76 - h, 25, h, 7, n >= esik ? 'hk-m' : n >= 5 ? 'hk-v' : 'hk-i')}${yazi(x + 12.5, y + 96, n, { sinif: n >= esik ? 'hk-yazi' : 'hk-soluk', boy: 13.5, agirlik: n >= esik ? 800 : 600 })}</g>`; }).join('')}`));
export function aclikEgrisi() {
  const X = (h) => 30 + ((h - 7) / 17) * 292;
  return T('gece-mutfak', altPanel(136, (y) => `${cizgi(`M${X(7)} ${y + 98} C${f1(X(11))} ${y + 94} ${f1(X(15))} ${y + 86} ${f1(X(18))} ${y + 66} S ${f1(X(21))} ${y + 36} ${f1(X(21.5))} ${y + 32}`, 'm', { uz: 340 })}<g ${B(0.6)}>${kutu(X(21.5) - 74, y + 12, 64, 27, 13, 'hk-m')}${yazi(X(21.5) - 42, y + 31, '21:30', { sinif: 'hk-on', boy: 15, agirlik: 800 })}${oval(X(21.5), y + 32, 6, 'hk-n')}</g>${yazi(SOL + 18, y + 28, 'açlık, gün boyu', { sinif: 'hk-soluk', boy: 13.5, agirlik: 600, hiza: 'start' })}${[7, 12, 18, 24].map((h) => soluk(Math.min(316, X(h) + 4), y + 124, saat2(h))).join('')}`));
}
export const saat = (alt = '21:00 sonrası yok') => T('saat-21', cip(nokta('saat-21', 'm')[0], 200, alt, '', { renk: 'm', boy: 18 }));

// ================================ Su
export const suBekle = (dk = 10) => T('su-bekle', cagri(nokta('su-bekle', 'sure'), 250, 262, `${dk} dk`, '', { renk: 'v', boy: 22 }));
export const bardakTabak = () => T('su-tabak', cip(nokta('su-tabak', 'su')[0] + 24, 258, '2 bardak su', 'sonra öğün', { renk: 's', boy: 18 }));
export function bardak(icilen, hedef) {
  const o = kistir(hedef ? icilen / hedef : 0, 0, 1), x = 176, y = 92, w = 164;
  return T('su-bardak', `<g ${B(0)}>${plaka(x, y, w, 116, 18)}</g>${soluk(x + 16, y + 26, 'bugün içtiğin', { hiza: 'start' })}${sayiYazi(x + 16, y + 60, `${ondalikYaz(icilen / 1000)} L`, { sinif: 'hk-t-s', boy: 32, hiza: 'start' })}${kutu(x + 16, y + 74, w - 32, 10, 5, 'hk-z')}${o ? `<rect ${B(0.3, 'hk-s')} x="${x + 16}" y="${y + 74}" width="${f1(Math.max(10, (w - 32) * o))}" height="10" rx="5"/>` : ''}${yazi(x + 16, y + 104, `hedefin ${ondalikYaz(hedef / 1000)} L`, { boy: 14, hiza: 'start' })}`);
}
export function suGunu(hedef) {
  const n = 8, ml = Math.round(hedef / n / 10) * 10;
  return T('su-gunu', altPanel(96, (y) => `${yazi(SOL + 16, y + 27, `${n} × ${sayi(ml)} ml`, { sinif: 'hk-t-s', boy: 19, agirlik: 800, hiza: 'start' })}${soluk(SOL + IC - 16, y + 26, `toplam ≈ ${ondalikYaz(hedef / 1000)} L`, { hiza: 'end' })}${kutu(SOL + 26, y + 51, 276, 3, 1.5, 'hk-u')}${Array.from({ length: n }, (_, i) => { const x = SOL + 28 + i * 38.8; return `<g ${B(0.1 + i * 0.09)}>${oval(x, y + 52, 9, 'hk-s')}${soluk(x, y + 82, saat2(8 + i * 2))}</g>`; }).join('')}`));
}
export const sise = () => T('sise', cagri([nokta('sise', 's')[0] + 14, 150], 268, 100, 'göz önünde', 'unutulmaz', { renk: 's', boy: 18 }));
export const ikiBardak = ([a1, ml1], [a2, ml2]) => uclu('su-iki', ['a', 'b'], [{ ust: `${ondalikYaz(ml1 / 1000)} L`, alt: a1, renk: 's', oran: ml1 }, { ust: `${ondalikYaz(ml2 / 1000)} L`, alt: `${a2}, +${sayi(ml2 - ml1)} ml`, renk: 's', oran: ml2 }], { bar: true, boy: 22 });

// ================================ Uyku ve oruç
/** Yatıştan kalkışa gece: [yatış] çubuk [kalkış], ortada süre */
export function geceYayi(yatis = '23:30', kalkis = '07:00', { ornek = false, alt = 'son gecen', sahne = 'uyku' } = {}) {
  const dk = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; }, sure = ((dk(kalkis) - dk(yatis) + 1440) % 1440) / 60;
  return T(sahne, altPanel(98, (y) => `${soluk(EN / 2, y + 22, ornek ? 'örnek gece' : alt)}${yazi(SOL + 18, y + 54, yatis, { boy: 20, agirlik: 800, hiza: 'start' })}${yazi(SOL + IC - 18, y + 54, kalkis, { boy: 20, agirlik: 800, hiza: 'end' })}${sayiYazi(EN / 2, y + 56, `${ondalikYaz(sure >= 10 ? Math.round(sure) : sure)} sa`, { sinif: ornek ? 'hk-soluk' : 'hk-t-pr', boy: 28 })}
    <path class="hk-dol ${ornek ? 'hk-cs' : 'hk-cgece'}" style="--uz:300;--son:0" d="M${SOL + 24} ${y + 78} H${SOL + IC - 24}" fill="none" stroke-width="10" stroke-linecap="round"/><path class="hk-n" d="M${SOL + 28} ${y + 73} a5.5 5.5 0 1 0 5 8.2 a5 5 0 0 1 -5 -8.2Z"/>${oval(SOL + IC - 24, y + 78, 5, 'hk-n')}`));
}
export const hormonlar = () => T('gece-mutfak', siraEtiket([{ x: 88, ust: 'açlık ↑', alt: 'açlık hormonu artar', renk: 'm' }, { x: 264, ust: 'tokluk ↓', alt: 'tokluk hormonu azalır', renk: 's' }], { boy: 20 }));
/** Uyku geceleri: [{ saat }]; esik: kesikli çizgi; bant: [alt, üst] yeterli aralık */
export function uykuCubuklari(veri, { esik = null, bant = null } = {}) {
  const ornek = !veri?.length, l = ornek ? [7.2, 6.1, 5.8, 7.6, 6.4, 8.1, 7.0].map((saat) => ({ saat })) : veri.slice(-14), n = l.length, W = 244, w = Math.min(26, (W - (n - 1) * 6) / n), x = (i) => SOL + 18 + i * (w + 6), sag = SOL + 268;
  return T('sabah-yatak', altPanel(136, (y) => { const taban = y + 122, Y = (s) => taban - (Math.min(10, s) / 10) * 88;
    return `${soluk(SOL + 18, y + 22, ornek ? 'örnek hafta' : `son ${n} gece`, { hiza: 'start' })}${l.map((g, i) => `<rect ${B(i * 0.05, ornek ? 'hk-u' : esik != null && g.saat < esik ? 'hk-m' : 'hk-gece')} x="${f1(x(i))}" y="${f1(Y(g.saat))}" width="${f1(w)}" height="${f1(taban - Y(g.saat))}" rx="5"/>`).join('')}${esik != null ? kesik(SOL + 12, Y(esik), sag, Y(esik), 'n') + yazi(sag + 6, Y(esik) + 5, `${ondalikYaz(esik)} sa`, { boy: 15, agirlik: 800, hiza: 'start' }) : ''}${bant ? bant.map((v) => kesik(SOL + 12, Y(v), sag, Y(v), 'i')).join('') + yazi(sag + 6, (Y(bant[0]) + Y(bant[1])) / 2 + 5, `${bant[0]}–${bant[1]} sa`, { sinif: 'hk-t-i', boy: 14.5, agirlik: 800, hiza: 'start' }) : ''}`; }));
}
export const yatakUyanis = () => T('sabah-yatak', cip(EN / 2, 262, 'Gözünü aç, ölç, sonra kalk', '', { boy: 17 }));
/** Oruç penceresi: 24 saatlik tabak kadranında yemek ve oruç dilimi */
export function orucPenceresi(plan = 16, bitis = 20) {
  const [cx, cy0] = nokta('oruc-tabak', 'm'), cy = cy0 + 8, bas = bitis - (24 - plan), a = (h) => (h / 24) * 2 * Math.PI, p = (h, r) => `${f1(cx + Math.sin(a(h)) * r * 1.04)} ${f1(cy - Math.cos(a(h)) * r * 0.98)}`;
  const yay = (h0, h1, renk, g) => `<path ${B(g, `hk-c${renk}`)} d="M${p(h0 + 0.35, 86)} A89 84 0 ${h1 - h0 > 12 ? 1 : 0} 1 ${p(h1 - 0.35, 86)}" fill="none" stroke-width="17" stroke-linecap="butt"/>`;
  return T('oruc-tabak', `<g ${B(0)}><ellipse class="hk-p" cx="${cx}" cy="${cy}" rx="74" ry="70"/></g>${yay(bitis, bas + 24, 'gece', 0.1)}${yay(bas, bitis, 'i', 0.3)}<g ${B(0.4)}>${yazi(cx, cy - 8, `${plan} sa oruç`, { sinif: 'hk-t-pr', boy: 18, agirlik: 800 })}${yazi(cx, cy + 17, `${24 - plan} sa yemek`, { sinif: 'hk-t-i', boy: 18, agirlik: 800 })}${soluk(cx, cy + 39, `${plan}:${24 - plan} düzeni`)}</g>`);
}

// ================================ Beden
export function bkiSkala(deger) {
  const a = 14, b = 40, x0 = SOL + 16, x1 = SOL + IC - 16, x = (v) => x0 + ((kistir(v, a, b) - a) / (b - a)) * (x1 - x0), d = [[a, 18.5, 's', 'zayıf'], [18.5, 25, 'i', 'normal'], [25, 30, 'v', 'fazla'], [30, b, 'm', 'obezite']];
  return T('insan-boy', altPanel(122, (y) => `<defs><clipPath id="hk-bki"><rect x="${x0}" y="${y + 50}" width="${x1 - x0}" height="18" rx="9"/></clipPath></defs><g clip-path="url(#hk-bki)">${d.map(([p, q, r]) => `<rect class="${RENK[r]}" x="${f1(x(p))}" y="${y + 50}" width="${f1(x(q) - x(p))}" height="18"/>`).join('')}</g>${[18.5, 25, 30].map((v) => yazi(x(v), y + 86, String(v).replace('.', ','), { boy: 13.5 })).join('')}${d.map(([p, q, , ad]) => soluk((x(p) + x(q)) / 2, y + 108, ad, { boy: sigdir(ad, 13, x(q) - x(p) - 2) })).join('')}
    ${deger != null ? `<g ${B(0.4)}><path class="hk-n" d="M${f1(x(deger) - 8)} ${y + 34} h16 l-8 12z"/>${yazi(kistir(x(deger), 62, 290), y + 26, `sen ${(Math.round(deger * 10) / 10).toFixed(1).replace('.', ',')}`, { boy: 18, agirlik: 800 })}</g>` : ''}`));
}
export const fotoPozlar = () => T('foto-poz', [['on', 'ön'], ['yan', 'yan'], ['arka', 'arka']].map(([n, a], i) => cip(nokta('foto-poz', n)[0], 266, a, '', { boy: 16, en: 62, g: 0.1 + i * 0.2 })).join(''));
export function fotoHizala() { const x0 = 92, x1 = 260, y0 = 78, y1 = 306, k = 26;
  return T('foto-hizala', `<path ${B(0.2, 'hk-cn')} d="M${x0} ${y0 + k} V${y0} H${x0 + k} M${x1 - k} ${y0} H${x1} V${y0 + k} M${x1} ${y1 - k} V${y1} H${x1 - k} M${x0 + k} ${y1} H${x0} V${y1 - k}" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${kesik(EN / 2, y0 + 8, EN / 2, y1 - 8, 'v', 2)}${cip(302, 200, 'aynı yer', 'aynı ışık', { boy: 15, g: 0.6 })}`); }
export function kas() { const [x, y] = nokta('kas', 'kol'); return T('kas', `<g ${B(0.2)}>${oval(x, y, 20, 'hk-cpr', ' fill="none" stroke-width="3"')}${oval(x, y, 30, 'hk-cpr', ' fill="none" stroke-width="2" opacity=".5"')}</g>${cagri([x, y], 268, 250, 'kas', 'yakıtı protein', { renk: 'pr', boy: 19, g: 0.3 })}`); }
/** Kilo kaybının bileşimi: [[ad, yağ payı 0–1]]; kalan pay kas */
export const kayipBilesimi = (satirlar, { sahne = 'kas' } = {}) => T(sahne, altPanel(128, (y) => satirlar.map(([ad, yag], i) => { const W = IC - 32, x = SOL + 16, yy = y + 24 + i * 44, w = W * yag; return `<g ${B(0.1 + i * 0.3)}>${yazi(x, yy, ad, { boy: 14.5, hiza: 'start' })}${kutu(x, yy + 7, w - 2, 16, 6, 'hk-v')}${kutu(x + w, yy + 7, W - w, 16, 6, 'hk-pr')}</g>`; }).join('') + `${oval(SOL + 22, y + 112, 6, 'hk-v')}${soluk(SOL + 34, y + 116.5, 'giden yağ', { hiza: 'start' })}${oval(SOL + 122, y + 112, 6, 'hk-pr')}${soluk(SOL + 134, y + 116.5, 'giden kas', { hiza: 'start' })}`));
/** Sütun yerine satır çubukları: [{ ad, h, h0, renk, ust }] */
export const sutunlar = (l, { sahne = 'denge-tas' } = {}) => T(sahne, altPanel(28 + l.length * 42, (y) => cubukSatir(l.map((s) => ({ ad: s.ad, deger: s.ust, oran: s.h, golge: s.h0, renk: s.renk })), y + 27, { ara: 42 })));
export const cubuklar = (l, birim = '', { sahne = 'laptop' } = {}) => T(sahne, altPanel(28 + l.length * 40, (y) => cubukSatir(l.slice(0, 4).map(([ad, d, renk]) => ({ ad, deger: `${String(d).includes('.') ? String(d).replace('.', ',') : sayi(d)}${birim}`, oran: d, renk })), y + 27, { ara: 40 })));
/** Ölçü yerleri: gerçek bedende mezura halkaları; [nokta, ad] */
export const olcuYerleri = (l, vurgu = null) => T('insan-olcu', l.map(([n, ad], i) => { const p = nokta('insan-olcu', n), sag = i % 2 === 0; return cagri([p[0] + (sag ? 22 : -22), p[1]], sag ? 292 : 62, kistir(p[1] - 16, 80, 280), ad, '', { boy: 16, g: 0.15 + i * 0.2, renk: vurgu === ad ? 'v' : null }); }).join(''));
export function belBoyOlcu() { const b = nokta('insan-boy', 'bel'), t = nokta('insan-boy', 'tepe'), a = nokta('insan-boy', 'taban'); return T('insan-boy', `<g ${B(0.2)}><path class="hk-cv" d="M${f1(b[0] - 24)} ${f1(b[1] + 4)} Q${b[0]} ${f1(b[1] + 14)} ${f1(b[0] + 24)} ${f1(b[1] + 4)}" fill="none" stroke-width="5" stroke-linecap="round"/></g>${cagri([b[0] + 24, b[1] + 4], 296, 112, 'bel', '', { renk: 'v', boy: 17 })}${cagri([t[0] - 8, (t[1] + a[1]) / 2 + 20], 54, 180, 'boy', '', { boy: 17, g: 0.4 })}${cip(EN / 2, 264, 'bel ÷ boy < 0,5', '', { boy: 20, renk: 'i', g: 0.7 })}`); }
/** Bel ÷ boy göstergesi: yeşil < 0,5, sarı < 0,6, mercan; kişinin değeri ▼ */
export function oranGosterge(deger = null, { min = 0.35, max = 0.75, esikler = [0.5, 0.6], sahne = 'insan-olcu' } = {}) {
  const x0 = SOL + 16, x1 = SOL + IC - 16, x = (v) => x0 + ((kistir(v, min, max) - min) / (max - min)) * (x1 - x0), d = [[min, esikler[0], 'i'], [esikler[0], esikler[1], 'v'], [esikler[1], max, 'm']];
  return T(sahne, altPanel(100, (y) => `${d.map(([p, q, r], i) => kutu(x(p) + (i ? 1 : 0), y + 52, x(q) - x(p) - 2, 16, 8, RENK[r])).join('')}${esikler.map((e) => yazi(x(e), y + 87, ondalikYaz(e), { boy: 14 })).join('')}${deger != null ? `<g ${B(0.4)}><path class="hk-n" d="M${f1(x(deger) - 8)} ${y + 37} h16 l-8 12z"/>${yazi(kistir(x(deger), 74, 278), y + 28, `senin oranın ${String(Math.round(deger * 100) / 100).replace('.', ',')}`, { boy: 16, agirlik: 800 })}</g>` : yazi(EN / 2, y + 32, 'belini ölçünce oranın burada', { sinif: 'hk-soluk', boy: 14.5 })}`));
}
/** Formülün parçaları: ölçüler çip olarak (bu bölge vurgulu), altta sonuç */
export function formulParca(parcalar, vurgu, { sonuc = 'vücut yağı %', ust0 = '' } = {}) {
  const w0 = parcalar.map((p) => gen(p, 15) + 22), ara = 18, s = Math.min(1, (IC - 28 - ara * (parcalar.length - 1)) / w0.reduce((a, b) => a + b, 0));
  return T('insan-olcu', altPanel(128, (y) => { let x = (EN - w0.reduce((a, b) => a + b * s, 0) - ara * (parcalar.length - 1)) / 2;
    const c = parcalar.map((p, i) => { const w = w0[i] * s, v = p === vurgu, g = `<g ${B(0.1 + i * 0.12)}>${kutu(x, y + 34, w, 34, 17, v ? 'hk-v' : 'hk-z')}${yazi(x + w / 2, y + 56, p, { sinif: v ? 'hk-on' : 'hk-yazi', boy: sigdir(p, 15, w - 10), agirlik: v ? 800 : 700 })}</g>${i < parcalar.length - 1 ? yazi(x + w + ara / 2, y + 57, '+', { sinif: 'hk-soluk', boy: 16, agirlik: 800 }) : ''}`; x += w + ara; return g; }).join('');
    return `${soluk(EN / 2, y + 23, ust0)}${c}<g ${B(0.6)}>${kutu(EN / 2 - 82, y + 80, 164, 36, 13, 'hk-i')}${yazi(EN / 2, y + 103, sonuc, { sinif: 'hk-on', boy: 15.5, agirlik: 800 })}</g>`; }));
}
export const mezura = (metin = '') => T('mezura', cip(EN / 2, 262, metin, '', { boy: 17 }));
export function mezuraHata() {
  const X = (cm) => 34 + (cm - 96) * 71;
  return T('mezura', altPanel(118, (y) => `<g ${B(0.1)}>${kutu(SOL + 8, y + 50, IC - 16, 40, 6, 'hk-v')}${Array.from({ length: 41 }, (_, i) => `<rect class="hk-on" x="${f1(X(96 + i / 10) - 0.8)}" y="${y + 50}" width="1.6" height="${i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 7}"/>`).join('')}${[96, 97, 98, 99, 100].map((c) => yazi(X(c), y + 83, c, { sinif: 'hk-on', boy: 13.5, agirlik: 750 })).join('')}</g>
    <g ${B(0.3)}><path class="hk-m" d="M${f1(X(97) - 7)} ${y + 35} h14 l-7 11z"/>${yazi(X(97) - 2, y + 26, 'bugün', { sinif: 'hk-t-m', boy: 14.5 })}</g><g ${B(0.5)}><path class="hk-i" d="M${f1(X(98) - 7)} ${y + 35} h14 l-7 11z"/>${yazi(X(98) + 22, y + 26, 'geçen sefer', { sinif: 'hk-t-i', boy: 14.5 })}</g>${soluk(EN / 2, y + 109, '1 cm: mezura gevşek ya da yamuksa')}`));
}
export function kemer() { const k = nokta('kot-kemer', 'kemer'), t = nokta('kot-kemer', 'kot'); return T('kot-kemer', `${cagri([k[0], k[1] - 40], 268, 90, 'kaçıncı delik?', 'içe doğru = inceldin', { renk: 'v', boy: 16 })}${cagri([t[0], t[1] + 26], 106, 262, 'pantolon bedenin', '', { boy: 16, g: 0.5 })}`); }
// Beden asistanı giysi ölçüleri: gerçek bedende ve gömlekte mezura yolu
const mezuraYolu = (p, g = 0.3) => `<path ${B(g, 'hk-cv')} d="${p.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${[p[0], p.at(-1)].map(([x, y]) => oval(x, y, 6, 'hk-n')).join('')}`;
export function giysiCizim(id, n = 0) {
  const o = (a) => nokta('foto-hizala', a), gm = (a) => nokta('gomlek-olcu', a);
  if (id === 'omuzGenisligi' && n) { const a = gm('omuzS'), b = gm('omuzD'); return T('gomlek-olcu', `${mezuraYolu([[a[0] + 6, a[1] + 14], [b[0] - 6, b[1] + 14]])}${cip(EN / 2, 262, 'dikişten dikişe', '', { boy: 17, g: 0.5 })}`); }
  if (id === 'omuzGenisligi') { const a = nokta('foto-poz', 'arka'); return T('foto-poz', `${mezuraYolu(giysiYol('arkaOmuz', a))}${cip(EN / 2, 262, 'sırttan, omuz ucundan omuz ucuna', '', { boy: 15.5, g: 0.5 })}`); }
  if (id === 'kolBoyu') return T('foto-hizala', `${mezuraYolu(giysiYol('kol', o('tepe')))}${cip(n ? 92 : 292, n ? 214 : 160, n ? 'dirsek hafif bükük' : 'omuz, dirsek, bilek', '', { boy: 14.5, g: 0.5, enCok: 168, isaret: n ? 'tik' : '' })}`);
  if (n) { const k = giysiYol('kemer', o('tepe')), d = giysiYol('dogalBel', o('tepe')); return T('foto-hizala', `<g ${B(0.2)}><path class="hk-cs" d="M${d[0].join(' ')} L${d[1].join(' ')}" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/></g>${mezuraYolu(k, 0.4)}${cip(290, d[0][1] - 40, 'doğal bel', '', { boy: 14.5, isaret: 'carpi', g: 0.3 })}${cip(290, k[0][1] + 12, 'kemer hizası', '', { boy: 14.5, isaret: 'tik', g: 0.6 })}`); }
  return T('foto-poz', `${mezuraYolu(giysiYol('disBacak', nokta('foto-poz', 'yan')))}${cip(EN / 2, 78, 'kemer hizasından yere', '', { boy: 16, g: 0.5 })}`);
}
// Ölçü çizgilerinin sahnedeki yeri (kadın / erkek çekiminde ayrı); sayılar tablo biriminde
const GIYSI_YOL = {
  e: { arkaOmuz: [[248, 104], [288, 104]], kol: [[204, 104], [215, 146], [219, 184]], kemer: [[160, 166], [194, 166]], dogalBel: [[158, 146], [196, 146]], disBacak: [[182, 164], [182, 296]] },
  k: { arkaOmuz: [[250, 110], [287, 110]], kol: [[198, 112], [207, 150], [211, 186]], kemer: [[158, 170], [192, 170]], dogalBel: [[161, 148], [190, 148]], disBacak: [[180, 168], [180, 296]] },
};
const giysiYol = (ad) => GIYSI_YOL[store.get()?.profil?.cinsiyet === 'k' ? 'k' : 'e'][ad];
export function icBacakCizim(n = 0) {
  const a = nokta('ic-bacak', 'ust'), b = nokta('ic-bacak', 'taban');
  if (n === 0) return T('ic-bacak', `${mezuraYolu([[a[0], a[1] + 6], [b[0], b[1]]])}${cagri([a[0] + 4, a[1] + 8], 284, 92, 'kitabın üstü', '', { boy: 15.5, g: 0.5 })}${cagri([b[0] + 4, b[1] - 6], 284, 262, 'yer, dik', '', { boy: 15.5, g: 0.7 })}`);
  if (n === 1) return T('foto-hizala', `${cip(290, 250, 'çıplak ayak', '', { boy: 15.5, isaret: 'tik' })}${cip(64, 128, 'sırt duvarda', '', { boy: 15, g: 0.5 })}`);
  if (n === 2) return T('ayakkabi', cip(EN / 2, 258, 'ayakkabıyla ölçme', '', { boy: 17, isaret: 'carpi' }));
  return T('kot-kemer', cagri([nokta('kot-kemer', 'kot')[0], nokta('kot-kemer', 'kot')[1] - 30], 106, 84, 'boy L', 'bu ölçüden', { renk: 'v', boy: 19 }));
}

// ================================ Sağlık
export function kolBandi(buyuk = null, kucuk = null) {
  const ornek = buyuk == null, m = nokta('tansiyon', 'mans'), x = 12, y = 78;
  return T('tansiyon', `<g ${B(0.1)}>${plaka(x, y, 118, 100, 18)}${soluk(x + 59, y + 22, ornek ? 'örnek değer' : 'son ölçümün')}${yazi(x + 34, y + 58, ornek ? '120' : buyuk, { sinif: ornek ? 'hk-soluk' : 'hk-yazi', boy: 25, agirlik: 800 })}${yazi(x + 61, y + 56, '/', { sinif: 'hk-soluk', boy: 20 })}${yazi(x + 86, y + 58, ornek ? '80' : kucuk, { sinif: ornek ? 'hk-soluk' : 'hk-yazi', boy: 25, agirlik: 800 })}${soluk(x + 59, y + 84, 'mmHg')}</g>${cagri([m[0] + 8, m[1]], 286, 96, 'kalp hizası', '', { renk: 'v', boy: 16, g: 0.5 })}`);
}
export function bilekNabiz() { const [x, y] = nokta('nabiz', 'bilek'); return T('nabiz', `<g ${B(0.2)}>${oval(x, y, 13, 'hk-cm', ' fill="none" stroke-width="3"')}${oval(x, y, 22, 'hk-cm', ' fill="none" stroke-width="2" opacity=".55"')}</g>${cagri([x, y], 278, 256, '30 sn × 2', 'atışları say', { renk: 'm', boy: 20 })}${cip(72, 262, 'iki parmak', '', { boy: 16, g: 0.6 })}`); }
/** Kan tahlili: [[ad, değer|null]] */
export const tahlilKagidi = (l) => T('tahlil', altPanel(86, (y) => l.slice(0, 4).map(([ad, d], i) => { const x = SOL + 12 + (i % 2) * 155, yy = y + 12 + Math.floor(i / 2) * 34; return `<g ${B(0.15 + i * 0.12)}>${kutu(x, yy, 149, 28, 9, 'hk-z')}${yazi(x + 11, yy + 19, ad, { boy: sigdir(ad, 13.5, d != null ? 88 : 104), agirlik: 700, hiza: 'start' })}${d != null ? yazi(x + 139, yy + 19.5, d, { sinif: 'hk-yazi', boy: 14.5, agirlik: 800, hiza: 'end' }) : oval(x + 134, yy + 14, 6.5, 'hk-cs', ' fill="none" stroke-width="2" stroke-dasharray="3 3"')}</g>`; }).join('')));
/** Tahlil ayları: 12 ay, işaretli aylar dolu; [[ay, ad]] */
export function aylarSeridi(l, { sahne = 'doktor' } = {}) {
  const X = (a) => SOL + 22 + a * 25.8, son = Math.max(...l.map(([a]) => a)), ad = l.map(([a, t]) => [Math.min(11, son > 11 ? (a / son) * 11 : a), t]);
  return T(sahne, altPanel(92, (y) => `${Array.from({ length: 12 }, (_, a) => { const v = ad.some(([k]) => Math.round(k) === a); return `<g ${B(v ? 0.4 : a * 0.03)}>${oval(X(a), y + 32, v ? 11 : 7, v ? 'hk-m' : 'hk-z')}</g>`; }).join('')}${ad.map(([a, t]) => { const w = gen(t, 14.5); return `<g ${B(0.5)}>${yazi(kistir(X(Math.round(a)), SOL + 14 + w / 2, SOL + IC - 14 - w / 2), y + 68, t, { sinif: 'hk-t-m', boy: 14.5, agirlik: 800 })}</g>`; }).join('')}`));
}
export const oturDinlen = (dk = 5) => T('dinlen', cip(268, 262, `${dk} dk`, 'sırt dayalı, sessiz', { renk: 'i', boy: 22 }));
export const ikiOlcum = () => T('grafik-ayak', duvar((y) => `${[['1. ölçüm', '128/84', 24], ['2. ölçüm', '124/82', 126]].map(([a, d, x], i) => `<g ${B(0.1 + i * 0.25)}>${kutu(x, y + 34, 90, 62, 13, 'hk-z')}${yazi(x + 45, y + 62, d, { boy: 18, agirlik: 800 })}${soluk(x + 45, y + 83, a)}</g>`).join('')}${yazi(120, y + 71, '+', { sinif: 'hk-soluk', boy: 17, agirlik: 800 })}<g ${B(0.6)}>${kutu(238, y + 28, 90, 74, 14, 'hk-i')}${yazi(283, y + 60, '126/83', { sinif: 'hk-on', boy: 19, agirlik: 800 })}${yazi(283, y + 83, 'ortalama', { sinif: 'hk-on', boy: 13, agirlik: 650 })}</g>${ok(220, y + 66, 233, y + 66, 'hk-cn', 0.5, 2.5)}${soluk(28, y + 22, 'örnek değerler', { hiza: 'start' })}${soluk(28, y + 118, 'arada 1 dakika dinlen', { hiza: 'start' })}`));
export const degerlerIyilesir = () => T('tahlil', altPanel(76, (y) => ['şeker', 'tansiyon', 'kolesterol'].map((a, i) => { const x = SOL + 12 + i * 103; return `<g ${B(0.1 + i * 0.2)}>${kutu(x, y + 11, 98, 54, 13, 'hk-z')}${yazi(x + 49, y + 32, a, { boy: sigdir(a, 14.5, 90) })}<path class="hk-dol hk-ci" style="--uz:80;--son:0" d="M${x + 20} ${y + 42} L${x + 44} ${y + 46} L${x + 78} ${y + 55}" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`; }).join('')));
/** Koruma ve doktor sahneleri: simge 'arti' doktor, 'kilit' gizlilik, 'tik' hedef */
export const kalkan = (simge = 'tik', alt = '') => T({ arti: 'doktor', kilit: 'kilit', tik: 'hedef' }[simge], alt ? cip(EN / 2, 262, alt, '', { isaret: 'tik', boy: 16 }) : '');
export const doktor = () => T('doktor');

// ================================ Hareket (medya/hareket çekimleri)
/** Bir ya da birkaç hareket fotoğrafı: [[yol, ad]] */
export function hareketFotolari(l) {
  const n = l.length, sut = n > 2 ? 3 : n, sat = Math.ceil(n / sut), ust = n > 2 ? 70 : 0, W = EN / sut, H = (BOY - ust) / sat;
  return `<div class="hk-tablo" data-sahne="hareket" style="--hk-sahne:#1b2338"><div class="hk-tablo-ic"><svg class="hk-svg" viewBox="0 0 ${EN} ${BOY}" aria-hidden="true">${l.map(([yol, ad], i) => { const x = (i % sut) * W, y = ust + Math.floor(i / sut) * H, w = ad ? gen(ad, 14) + 22 : 0;
    return `<g ${B(i * 0.08)}><svg x="${f1(x + 1)}" y="${f1(y + 1)}" width="${f1(W - 2)}" height="${f1(H - 2)}" viewBox="0 0 ${f1(W)} ${f1(H)}" preserveAspectRatio="xMidYMid slice"><image href="${yol}" width="${f1(W)}" height="${f1(H)}" preserveAspectRatio="xMidYMid slice"/></svg>${ad ? kutu(x + W / 2 - w / 2, BOY - 46, w, 32, 14, 'hk-p') + yazi(x + W / 2, BOY - 25, ad, { boy: 14 }) : ''}</g>`; }).join('')}</svg></div></div>`;
}
export const ekipman = () => T('ekipman', `${cip(188, 196, 'sandalye', '', { boy: 15 })}${cip(286, 270, 'su şişesi', '', { boy: 15, g: 0.4 })}${cip(80, 278, 'varsa ağırlık', '', { boy: 14.5, g: 0.6 })}`);

// ================================ Uygulama ve telefon
/** Telefon ayar ekranından bir parça: satirlar açılacak anahtarlar; secim: seçenek listesi (ilk satır seçili) */
export function ayarlar(satirlar = ['Bildirimler'], { secim = false, sahne = 'telefon' } = {}) {
  const l = secim || satirlar.length >= 3 ? satirlar.map((a, i) => [a, !secim || i === 0]) : [['Depolama', null], ...satirlar.map((a) => [a, true]), ['Mobil veri', null]];
  const tel = TELEFON.includes(sahne), { x, w } = tel ? ekranYeri(sahne) : { x: 44, w: 264 }, sh = 38, h = 44 + l.length * (sh + 6) + 8, y0 = ALT - h, hed = l.findIndex(([, v]) => v), yy = (i) => y0 + 42 + i * (sh + 6);
  return T(sahne, `${tel ? ekranZemin(sahne, y0) : ''}<g ${B(0.05)}>${tel ? '' : plaka(x, y0, w, h, 20)}${yazi(x + 18, y0 + 28, 'Ayarlar › Kiloa', { boy: 15.5, agirlik: 800, hiza: 'start' })}</g>${l.map(([a, v], i) => `<g ${B(0.15 + i * 0.12)}${v == null ? ' opacity=".55"' : ''}>${kutu(x + 10, yy(i), w - 20, sh, 12, 'hk-z')}${secim ? `${oval(x + 30, yy(i) + 19, 8, v ? 'hk-ci' : 'hk-cs', ' fill="none" stroke-width="2.5"')}${v ? oval(x + 30, yy(i) + 19, 4, 'hk-i') : ''}` : ''}${yazi(x + (secim ? 48 : 24), yy(i) + 24, a, { sinif: v ? 'hk-yazi' : 'hk-soluk', boy: 15, agirlik: v ? 750 : 600, hiza: 'start' })}${secim ? '' : v ? `${kutu(x + w - 62, yy(i) + 9, 36, 20, 10, 'hk-i')}${oval(x + w - 36, yy(i) + 19, 7.5, 'hk-n')}` : `<path class="hk-cs" d="M${x + w - 32} ${yy(i) + 13} l6 6 l-6 6" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`}</g>`).join('')}${secim ? '' : dokunus(x + w - 40, yy(hed) + 22)}`);
}
/** Saat → köprü → Health Connect → Kiloa; ok sayısı = adım sayısı, numara yok */
export function zincir(adlar = ['Huawei Health', 'Health Sync', 'Health Connect', 'Kiloa']) {
  const X = (i) => SOL + 43 + i * 81, r = ['m', 'v', 's', 'i'];
  return T('saat-telefon', altPanel(92, (y) => `${adlar.map((ad, i) => `<g ${B(0.1 + i * 0.25)}>${oval(X(i), y + 30, 14, RENK[r[i]])}<path class="hk-cz" d="M${X(i) - 5} ${y + 30} l4 4 l7 -8" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>${ad.split(' ').map((s, j) => yazi(X(i), y + 62 + j * 16, s, { boy: 13.5, agirlik: 700 })).join('')}</g>`).join('')}${adlar.slice(1).map((_, i) => `<path class="hk-dol hk-cs" style="--uz:60;--son:0" d="M${X(i) + 22} ${y + 30} h34 M${X(i) + 50} ${y + 24} l6 6 l-6 6" fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}`));
}
export const saatTelefon = (adimS) => { const s = nokta('saat-telefon', 'saat'), t = nokta('saat-telefon', 'telefon'); return T('saat-telefon', `<path class="hk-dol hk-cv" style="--uz:240;--son:0" d="M${s[0] + 44} ${s[1] - 14} C${s[0] + 90} ${s[1] - 78} ${t[0] - 96} ${t[1] - 22} ${t[0] - 54} ${t[1] + 4}" fill="none" stroke-width="4" stroke-linecap="round"/>${cip(s[0] + 20, 262, 'saatin', '', { boy: 16 })}${cip(t[0], t[1] - 16, adimS, 'adım', { renk: 'i', boy: 20, g: 0.6 })}${cip(t[0] - 6, 262, 'kendiliğinden', '', { boy: 15.5, g: 0.8 })}`); };
export function akilliSaat(buyuk, kucuk) { const [x0, y0] = nokta('akilli-saat', 'a'), [x1, y1] = nokta('akilli-saat', 'b'), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + 8;
  return T('akilli-saat', `<g ${B(0.2)}>${kutu(x0 + 14, cy - 58, x1 - x0 - 28, 116, 26, 'hk-saat')}<path class="hk-gece" d="M${cx - 4} ${cy - 46} a13 13 0 1 0 12 19 a12 12 0 0 1 -12 -19Z"/>${sayiYazi(cx, cy + 16, buyuk, { sinif: 'hk-t-pr', boy: 34 })}${soluk(cx, cy + 40, kucuk, { boy: 14.5 })}</g>`); }
const EKRAN = {
  liste: (o) => telefonda('telefon-mutfak', 'Kahvaltı', o.satirlar.map(([a, d]) => [a, `${d} kcal`]), { dugme: '+ ekle' }),
  ogunler: () => telefonda('telefon', 'Öğünler', [['Kahvaltı', 'yazıldı', null, true], ['Öğle', 'yazıldı', null, true], ['Akşam', 'yazıldı', null, true]], { dugme: 'Günü tamamla' }),
  adim: (o) => telefonda('telefon-saglik', 'Sağlık uygulaman', [['Bugünkü adım', o.sayi1 || '—', 'i']], { dugme: 'Kiloa’ya yaz' }),
  oneri: (o) => telefonda('telefon-mutfak', 'Akşam için', o.satirlar.map(([a, d]) => [a, `${d} kcal`]), { ust: 'bütçene göre' }),
  hafta: () => ['hafta-sonu', arayuz('Hafta sonu', [['Cumartesi', 'menemen, lahmacun', null, true], ['Pazar', 'mangal', null, true]])],
  form: () => ['tahlil', arayuz('Kan tahlili', [['Açlık şekeri', 'yaz'], ['HbA1c', 'yaz'], ['LDL', 'yaz']])],
  bildirim: () => telefonda('telefon', '', [['Tartı zamanı', '08:00', 'v'], ['Öğünü yaz', '13:00', 'v'], ['Su zamanı', '16:00', 'v']]),
  gecikme: () => telefonda('telefon-mutfak', '', [['Tartı zamanı', '08:00'], ['40 dakika sonra geldi', '08:40', 'm']]),
  barkod: () => { const [x, y] = nokta('barkod', 'k'); return ['barkod', `<path ${B(0.1, 'hk-cv')} d="M${x - 40} ${y - 18} v-12 h12 M${x + 28} ${y - 30} h12 v12 M${x + 40} ${y + 26} v12 h-12 M${x - 28} ${y + 38} h-12 v-12" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path ${B(0.4, 'hk-cm')} d="M${x - 36} ${y + 4} h72" stroke-width="3" stroke-linecap="round"/>${cip(nokta('barkod', 't')[0], 266, 'kalorisi geldi', '', { boy: 16, isaret: 'tik', g: 0.7 })}`]; },
  magaza: () => ['saat-telefon', arayuz('Health Sync', [['Saatinin köprüsü', 'deneme süresi']], { dugme: 'Aç' })],
};
export function telefonEkran(tur, o = {}) { const r = EKRAN[tur]({ satirlar: [], ...o }); return Array.isArray(r) ? T(...r) : r; }
export const dugmeMock = (ad) => telefonda('telefon', 'Bugün', [['Üç öğün', 'yazıldı', null, true]], { dugme: ad }, dokunus(EN / 2 + 72, ALT - 28));
export const gorevSatiri = (ad, { sahne = 'hosgeldin' } = {}) => T(sahne, arayuz('Bugünün görevi', [[ad, 'tamam', 'i', true]]));
export const aramaKutusu = (sorgu, sonuclar, sec = 0) => telefonda('telefon-mutfak', sorgu, sonuclar.slice(0, 3).map((s, i) => [s, i === sec ? 'en yakın' : '', i === sec ? 'sec' : null]), { arama: true });
export const ogunListesi = (dolu = [], { vurgu = null } = {}) => telefonda('telefon-mutfak', 'Bugünkü kaydın', [['kahvalti', 'Kahvaltı'], ['ogle', 'Öğle'], ['aksam', 'Akşam']].map(([id, a]) => { const d = dolu.includes(id); return [a, d ? 'yazıldı' : 'yaz', vurgu === id ? 'sec' : null, d]; }));
export const tabakTelefon = () => T('tabak-telefon', cip(EN / 2, 262, 'Çatalı bırak, telefonu al', '', { boy: 17 }));
export const hareketEkle = (dk, kcal) => telefonda('telefon-saglik', 'Hareket ekle', [[`Yürüyüş, ${dk} dk`, `≈ ${sayi(kcal)} kcal`, 'i']], { dugme: 'Kaydet' });
export const sesListe = (satirlar) => { const x = 128, w = 212; return T('mikrofon', `<g ${B(0.1)}><path class="hk-cv" d="M104 96 a34 34 0 0 1 0 50 M116 84 a52 52 0 0 1 0 74" fill="none" stroke-width="4" stroke-linecap="round"/></g>${arayuz('Duyduğum', satirlar, { x, w, y: 118 })}`); };
export const kocGorev = (gorev) => T('hosgeldin', arayuz('Bugünün görevi', [[gorev, '', null, false]]));
export function tamamlandi() { return telefonda('telefon', 'Bugün', [['Günü tamamla', 'tamam', 'i', true]]); }
/** Bekçi bandı: formülün 0,6–1,5 katı; hesaplanan bandın dışında */
export function bantDisi(oran = null) {
  const ornek = oran == null, o = ornek ? 0.45 : oran, x0 = SOL + 16, W = IC - 32, x = (v) => x0 + ((kistir(v, 0.2, 2) - 0.2) / 1.8) * W;
  return T('laptop', altPanel(118, (y) => `${kutu(x0, y + 48, W, 18, 9, 'hk-z')}<rect ${B(0.2, 'hk-i')} x="${f1(x(0.6))}" y="${y + 48}" width="${f1(x(1.5) - x(0.6))}" height="18" rx="6"/>${yazi(x(1), y + 62, 'formül', { sinif: 'hk-on', boy: 13, agirlik: 800 })}${soluk(x(0.6), y + 84, '× 0,6')}${soluk(x(1.5), y + 84, '× 1,5')}<g ${B(0.5)}><path class="${ornek ? 'hk-u' : 'hk-m'}" d="M${f1(x(o) - 8)} ${y + 32} h16 l-8 12z"/>${yazi(kistir(x(o), 70, 282), y + 25, ornek ? 'örnek' : 'hesaplanan', { sinif: ornek ? 'hk-soluk' : 'hk-t-m', boy: 15, agirlik: 800 })}</g>${soluk(EN / 2, y + 107, 'yeşil bant: olası harcama')}`));
}
export function ozetIkili() {
  const g = [0.62, 0.7, 0.55, 0.74, 0.6, 0.82, 0.66], n = [[196, 30], [214, 24], [232, 42], [250, 38], [268, 54], [286, 52], [306, 66]], w = 160;
  return T('laptop', `<g ${B(0.1)}>${plaka(SOL, 192, w, 116, 16)}${g.map((v, i) => kutu(SOL + 16 + i * 19, 278 - v * 66, 13, v * 66, 4, 'hk-v')).join('')}${kesik(SOL + 10, 278 - 0.67 * 66, SOL + w - 10, 278 - 0.67 * 66, 'n', 2)}${yazi(SOL + w / 2, 298, 'ortalama', { boy: 14 })}</g><g ${B(0.4)}>${plaka(EN - SOL - w, 192, w, 116, 16)}${n.map(([x, y]) => oval(x, 192 + y, 4, 'hk-n')).join('')}<path class="hk-cv" d="M194 216 C230 224 264 236 310 260" fill="none" stroke-width="4" stroke-linecap="round"/>${yazi(EN - SOL - w / 2, 298, 'yön', { boy: 14 })}</g>`);
}

// ================================ Beden asistanı ve listeler
/** Liste satırları: [[ad, değer, renk noktası?]] */
export function liste(satirlar, { sahne = 'laptop' } = {}) {
  const l = satirlar.slice(0, 3), nokta1 = l.some((s) => s[2]), W = IC, x0 = SOL + (nokta1 ? 42 : 18), x1 = SOL + W - 18, tek = l.every(([a, d]) => gen(a, 15.5) + gen(d, 15.5) + 16 <= x1 - x0), h = tek ? 42 : 56, y0 = ALT - l.length * (h + 8) + 8;
  return T(sahne, l.map(([ad, d, renk], i) => { const y = y0 + i * (h + 8), sinif = renk ? 'hk-yazi' : 'hk-v-t'; return `<g ${B(0.1 + i * 0.2)}>${plaka(SOL, y, W, h, 14)}${renk ? oval(SOL + 24, y + h / 2, 8, RENK[renk] || 'hk-v') : ''}${tek ? yazi(x0, y + 26, ad, { boy: 15.5, agirlik: 700, hiza: 'start' }) + yazi(x1, y + 26, d, { sinif, boy: 15.5, agirlik: 800, hiza: 'end' }) : yazi(x0, y + 24, ad, { boy: 15, agirlik: 700, hiza: 'start' }) + yazi(x0, y + 44, d, { sinif, boy: sigdir(d, 14.5, x1 - x0), agirlik: 750, hiza: 'start' })}</g>`; }).join(''));
}
/** Beden önerisinin güveni: [[ad, değer, iyi mi]] */
export const guvenUclu = (l) => T('kiyafet', l.slice(0, 3).map(([a, d, iyi], i) => { const y = ALT - 142 + i * 50; return `<g ${B(0.1 + i * 0.2)}>${plaka(SOL, y, IC, 42, 14)}${iyi ? isaretTik(SOL + 26, y + 21, 11) : `${oval(SOL + 26, y + 21, 11, 'hk-v')}<path class="hk-cz" d="M${SOL + 26} ${y + 15} v7 M${SOL + 26} ${y + 27} v.1" stroke-width="3" stroke-linecap="round"/>`}${yazi(SOL + 48, y + 26.5, a, { boy: 15.5, agirlik: 700, hiza: 'start' })}${yazi(SOL + IC - 18, y + 26.5, d, { sinif: iyi ? 'hk-t-i' : 'hk-t-v', boy: sigdir(d, 15.5, 150), agirlik: 800, hiza: 'end' })}</g>`; }).join(''));
/** Tablonun kaynağı: dizüstünün ekranında site ve beden tablosu */
export function kaynakKarti(site, tarih) {
  const [x0, y0] = nokta('laptop', 'a'), [x1, y1] = nokta('laptop', 'b'), w = x1 - x0;
  return T('laptop', `<g ${B(0.1)}>${kutu(x0, y0, w, y1 - y0, 4, 'hk-n')}${kutu(x0, y0, w, 26, 4, 'hk-saat')}${kutu(x0 + 10, y0 + 5, w - 20, 16, 8, 'hk-n')}${yazi(x0 + 18, y0 + 17.5, site, { sinif: 'hk-koyu', boy: sigdir(site, 12.5, w - 34, 11.5), agirlik: 700, hiza: 'start' })}${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => kutu(x0 + 14 + c * ((w - 28) / 3), y0 + 36 + r * 21, (w - 40) / 3, 15, 3, r ? 'hk-hucre' : 'hk-s')).join('')).join('')}</g>${cip(EN / 2, 262, tarih, '', { boy: 17, renk: 'v', g: 0.5 })}`);
}
export function tabloKarsilastir() {
  const t = (x, ad, fark, g) => `<g ${B(g)}>${plaka(x, 176, 156, 132, 16)}${yazi(x + 78, 199, ad, { boy: 14.5 })}${[0, 1, 2].map((r) => [0, 1].map((c) => kutu(x + 14 + c * 66, 210 + r * 30, 62, 24, 6, fark && r === 1 && c === 1 ? 'hk-m' : r ? 'hk-z' : 'hk-u')).join('')).join('')}</g>`;
  return T('laptop', `${t(SOL, 'ürün sayfası', false, 0.1)}${t(EN - SOL - 156, 'Kiloa', true, 0.4)}<g ${B(0.8)}>${yazi(EN - SOL - 156 + 111, 257, 'düzelt', { sinif: 'hk-on', boy: 13.5, agirlik: 800 })}</g>`);
}

// 3B manken yakın çekimi (Ölçüm anlatımı); kırmızı işaretler çekimin içinde
export const resim = (src, alt = '') => `<img class="hk-resim" src="${src}" alt="${alt}" decoding="async">`;
