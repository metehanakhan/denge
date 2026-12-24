// Kiloa — "Bölge" grafik dili (docs/tasarim/onay/grafik/GRAFIK.md, koordinatör onaylı; ölçüler grafik-bolge.html).
// Her grafiğin "olması gereken" aralığı arkada bant olarak durur; veri bandın içindeyse yeşil, üstündeyse turuncu,
// altındaysa mor. Bileşenler saf fonksiyon: SVG/HTML metni döndürür, genişlik alır, renkleri CSS değişkenlerinden
// okur (--g-*). Etkileşim (dokun/kaydır, klavye, "Değerler" tablosu, açılış canlandırması) grafikBagla() ile.
import { ondalik, sayi, tarihYaz, gunKisa, sayfaAc, esc, ondalikSabit, isaretli } from './ui.js';

// ---------- Renkler (CSS değişkenleri; rapor kendi :root'unda Gün değerlerini verir) ----------
export const RENK = {
  aralik: 'var(--g-aralik)', ust: 'var(--g-ust)', alt: 'var(--g-alt)', bant: 'var(--g-bant)',
  izgara: 'var(--g-izgara)', etiket: 'var(--g-etiket)', zemin: 'var(--g-zemin)', balon: 'var(--g-balon)', balonYazi: 'var(--g-balon-yazi)',
  saglik: 'var(--g-saglik)',
  // Durum yazıları: turuncu yazı Gün'de koyulaşır (#9A5B00, koordinatör 18:40 kararı a); dolgu ve nokta `ust` kalır.
  // metin: nötr durum yazısı (İnceleme 1, madde 8). Rapor kendi :root'unda --g-ust-yazi vermezse --g-ust'a düşer.
  ustYazi: 'var(--g-ust-yazi, var(--g-ust))', metin: 'var(--metin)',
  // K3 (1.15.0): mercan yazı Gün'de koyulaşır (--g-saglik-yazi #B54A1F, AA). Yeşil yazı yalnız sağlık alt sayfalarında
  // koyulaşır (--g-aralik-yazi orada tanımlı); başka ekranlarda --g-aralik'a düşer.
  saglikYazi: 'var(--g-saglik-yazi, var(--g-saglik))', aralikYazi: 'var(--g-aralik-yazi, var(--g-aralik))',
};
// Durum yazısının rengi: turuncu ve mercan bölge yazıda koyu yazı tonunu kullanır
export const durumYaziRengi = (b) => (b === 'ust' ? RENK.ustYazi : b === 'saglik' ? RENK.saglikYazi : b === 'aralik' ? RENK.aralikYazi : RENK[b] || b);
export const DURUM_AD = { aralik: 'Aralıkta', ust: 'Üstünde', alt: 'Altında' };
const ESC = (s) => esc(String(s));

// ---------- Sayı ve tarih ----------
// Türkçe biçim, eksi işareti U+2212
export const sayiYaz = (n, basamak = 0) => {
  if (n == null || !Number.isFinite(n)) return '—';
  const s = basamak ? ondalikN(Math.abs(n), basamak) : sayi(Math.abs(Math.round(n)));
  return (n < 0 && Math.abs(n) >= 0.5 / 10 ** basamak ? '−' : '') + s;
};
const ondalikN = (n, b) => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: b, maximumFractionDigits: b }).format(n);
const kisaTarih = (t) => tarihYaz(t, true); // "20 Eki"
export const gunEtiketi = (t) => `${tarihYaz(t, true)} ${gunKisa(t)}`; // "29 Kas Cmt"
// Gün numarası etiketleri (İnceleme 1, madde 6): ilk etiket ve ay değişen ilk etiket ay adını alır, gerisi yalnız gün
// ("9 Eki", "16", "23", "30", "6 Kas", "13")
export function ayGecisliEtiketler(tarihler) {
  let onceAy = null;
  return tarihler.map((t) => { const ay = t.slice(0, 7), e = ay !== onceAy ? kisaTarih(t) : String(+t.slice(8, 10)); onceAy = ay; return e; });
}
const gunSayisi = (a, b) => Math.round((Date.UTC(...b.split('-').map((x, i) => (i === 1 ? x - 1 : +x))) - Date.UTC(...a.split('-').map((x, i) => (i === 1 ? x - 1 : +x)))) / 864e5);
// Metin genişliği tahmini (Onest, tabular rakam): etiket çakışma ve balon ölçüsü için
export const yaziGenisligi = (s, boy = 11, agirlik = 400) => [...String(s)].reduce((t, c) => t + (/[0-9]/.test(c) ? 0.6 : /[ .,:]/.test(c) ? 0.3 : /[A-ZÇĞİÖŞÜ]/.test(c) ? 0.68 : 0.56), 0) * boy * (agirlik >= 600 ? 1.05 : 1);

let no = 0;
const id = (on) => `${on}${++no}`;
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);

// Güzel ızgara aralığı: en çok `adet` çizgi
export function guzelAralik(min, max, adet = 4) {
  const aralik = max - min || Math.abs(max) || 1;
  const kaba = aralik / adet;
  const us = 10 ** Math.floor(Math.log10(kaba));
  const adim = [1, 2, 5, 10].map((k) => k * us).find((k) => k >= kaba) || us * 10;
  const bas = Math.floor(min / adim) * adim;
  const son = Math.ceil(max / adim) * adim;
  const cizgiler = [];
  for (let v = bas; v <= son + adim / 2; v += adim) cizgiler.push(+v.toFixed(6));
  return { bas, son, adim, cizgiler };
}

// Eksen etiketleri (İnceleme 1, madde 3, genel kural): yuvarlanınca bir öncekiyle aynı yazıya düşen etiket atlanır
// ("2, 1, 1" olmaz); çizgi kalır, yalnız yazı yok. Atlananın yerine null döner.
export function tekilEtiketler(degerler, yaz) {
  let once = null;
  return degerler.map((v) => { const t = yaz(v); if (t === once) return null; once = t; return t; });
}

// Monoton kübik eğri (Fritsch–Carlson): aşma yapmaz
export function monotonYol(p) {
  const n = p.length;
  if (!n) return '';
  if (n === 1) return `M${f1(p[0][0])} ${f1(p[0][1])}`;
  if (n === 2) return `M${f1(p[0][0])} ${f1(p[0][1])}L${f1(p[1][0])} ${f1(p[1][1])}`;
  const dx = [], m = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = p[i + 1][0] - p[i][0] || 1e-6; m[i] = (p[i + 1][1] - p[i][1]) / dx[i]; }
  const t = [m[0]];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  t[n - 1] = m[n - 2];
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += `C${f1(p[i][0] + h)} ${f1(p[i][1] + t[i] * h)} ${f1(p[i + 1][0] - h)} ${f1(p[i + 1][1] - t[i + 1] * h)} ${f1(p[i + 1][0])} ${f1(p[i + 1][1])}`;
  }
  return d;
}

// Bölge sınıfı
export function bolge(y, alt, ust) {
  if (alt != null && y < alt) return 'alt';
  if (ust != null && y > ust) return 'ust';
  return 'aralik';
}

// Balon (son ya da seçili değer): 22 px, rx 11, 12 px 600; noktaya 1 px kılavuz
// Denetim 8 / C35: engel ([{ x, y }], ör. tartı noktaları ve trend) verilirse balon onları örtmeyen ilk yere konur:
// üstte, altta, daha yukarıda, daha aşağıda; hiçbiri boş değilse eski yer (üst, sığmazsa alt).
export function balonYeri(x, y, w, { sol = 0, sag = 1e9, ust = 0, alt = 1e9, engel = null } = {}) {
  const bx = Math.max(sol, Math.min(sag - w, x - w / 2));
  const varsayilan = y - 46 >= ust ? y - 46 : y + 14;
  if (!engel?.length) return { bx, by: varsayilan };
  const bos = (by) => by >= ust && by + 22 <= alt && !engel.some((p) => p.x >= bx - 5 && p.x <= bx + w + 5 && p.y >= by - 5 && p.y <= by + 27);
  const by = [y - 46, y + 14, y - 70, y + 38, y - 94].find(bos);
  return { bx, by: by ?? varsayilan };
}
function balon(x, y, yazi, { sol = 0, sag = 1e9, ust = 0, alt = 1e9, engel = null } = {}) {
  const w = Math.round(yaziGenisligi(yazi, 12, 600) + 22);
  const { bx, by } = balonYeri(x, y, w, { sol, sag, ust, alt, engel });
  const yukarida = by < y;
  const kil = yukarida ? `<line class="g-kilavuz" x1="${f1(x)}" x2="${f1(x)}" y1="${f1(by + 24)}" y2="${f1(y - 7)}"/>` : `<line class="g-kilavuz" x1="${f1(x)}" x2="${f1(x)}" y1="${f1(y + 7)}" y2="${f1(by - 2)}"/>`;
  return `${kil}<g class="g-balon" transform="translate(${f1(bx)} ${f1(by)})"><rect width="${w}" height="22" rx="11"/><text x="${w / 2}" y="15" text-anchor="middle">${ESC(yazi)}</text></g>`;
}

// Üç x etiketi: ilk (sola yaslı), orta, son (sağa yaslı); çakışan orta düşer, hiçbir etiket kesilmez
function xEtiketleri(etiketler, x0, x1, y) {
  const [a, b, c] = etiketler;
  const wa = yaziGenisligi(a), wc = yaziGenisligi(c), wb = b ? yaziGenisligi(b) : 0;
  const orta = (x0 + x1) / 2;
  const ortaVar = b && orta - wb / 2 > x0 + wa + 8 && orta + wb / 2 < x1 - wc - 8;
  return `<text class="g-ek" x="${f1(x0)}" y="${y}" text-anchor="start">${ESC(a)}</text>${ortaVar ? `<text class="g-ek" x="${f1(orta)}" y="${y}" text-anchor="middle">${ESC(b)}</text>` : ''}${c && x1 - wc > x0 + wa + 8 ? `<text class="g-ek" x="${f1(x1)}" y="${y}" text-anchor="end">${ESC(c)}</text>` : ''}`;
}

// Az veri: soluk bant + kısa metin
export function azVeri(metin, { yukseklik = 120 } = {}) {
  return `<div class="g-az" style="min-height:${yukseklik}px"><span class="g-az-bant" aria-hidden="true"></span><p>${ESC(metin)}</p></div>`;
}

// Etkileşim için isabet sütunları: [{ x, etiket, deger, durum }] → şeffaf dikdörtgenler (slot × yükseklik)
function isabetler(liste, ust, alt, solSinir, sagSinir) {
  return liste.map((p, i) => {
    const sol = i ? (liste[i - 1].x + p.x) / 2 : solSinir;
    const sag = i < liste.length - 1 ? (p.x + liste[i + 1].x) / 2 : sagSinir;
    return `<rect class="g-isabet" data-i="${i}" data-x="${f1(p.x)}" data-y="${f1(p.y ?? ust)}" data-etiket="${ESC(p.etiket)}" data-deger="${ESC(p.deger)}" data-durum="${ESC(p.durumAd || '')}" x="${f1(sol)}" y="${ust}" width="${f1(Math.max(1, sag - sol))}" height="${alt - ust}"/>`;
  }).join('');
}

const svgAc = (W, H, etiket, sinif = '') => `<svg class="g-svg ${sinif}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ESC(etiket)}" tabindex="0" data-g-etkilesim>`;

/**
 * Adım yolu (24 Aralık 2026): ince bir çizgi soldan başlar, inip çıkarak hedefe gider; atılan adım kadarı dolar. Çizginin boyu
 * oranla doğru orantılıdır. Hedef halkası geçilince tik olur, çizgi halkadan sonra da sürer (hedefin 1,6 katında kartın kenarına varır).
 * Adım ekranı (genişlik ölçülür) ve Bugün kutusu (kucuk: viewBox'la ölçeklenir) aynı çizimi kullanır.
 */
const YOL_ROTA = [[0, 0.08], [0.22, 0.34], [0.46, 0.25], [0.7, 0.68], [0.84, 0.82], [1, 0.9]];
const YOL_HEDEF = 0.8;
export function adimYolu({ oran = 0, genislik = 360, yukseklik = 170, hedefYazi = '', kucuk = false } = {}) {
  const W = Math.max(120, Math.round(genislik)), H = yukseklik, ust = hedefYazi ? 34 : 10, alt = H - (kucuk ? 8 : 26);
  const k = YOL_ROTA.map(([x, y]) => [x * W, alt - y * (alt - ust)]), q = [k[0], ...k, k.at(-1)], p = [];
  for (let i = 1; i < q.length - 2; i++) for (let j = 0; j < 12; j++) {
    const t = j / 12, [a, b, c, d] = [q[i - 1], q[i], q[i + 1], q[i + 2]];
    p.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3)));
  }
  p.push(k.at(-1));
  const boy = [0];
  for (let i = 1; i < p.length; i++) boy.push(boy[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const tum = boy.at(-1), hb = tum * YOL_HEDEF, o = Math.max(0, +oran || 0), tam = o >= 1;
  const kes = (u) => { const i = Math.max(1, boy.findIndex((x) => x >= u)), r = (u - boy[i - 1]) / (boy[i] - boy[i - 1] || 1); return [...p.slice(0, i), [0, 1].map((e) => p[i - 1][e] + (p[i][e] - p[i - 1][e]) * r)]; };
  const ciz = (l) => 'M' + l.map((a) => `${f1(a[0])} ${f1(a[1])}`).join('L');
  // Nokta kartın kenarında kesilmesin (ilk adımlarda da); hedef yeni geçildiyse halkanın üstüne binmesin
  const r1 = kucuk ? 5 : 7.5, son = tum - r1 * 1.6, u = tam ? Math.min(son, hb + (son - hb) * Math.min(1, (o - 1) / 0.6)) : Math.max(o * hb, kucuk ? 12 : 26), dolu = kes(Math.max(u, 0.01)), [x, y] = dolu.at(-1), [hx, hy] = kes(hb).at(-1), g = id('ay'), rt = kucuk ? 7.5 : 11;
  const nokta = o > 0 && (!tam || u - hb > rt + r1 + 2);
  return `<svg class="ay${kucuk ? ' ay-kucuk' : ''}${tam ? ' ay-tamam' : ''}" ${kucuk ? '' : `width="${W}" height="${H}" `}viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="${g}c" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${f1(Math.max(40, x))}" y2="0"><stop offset="0" class="ay-r0"/><stop offset=".35" class="ay-r1"/><stop offset="1" class="ay-r2"/></linearGradient><linearGradient id="${g}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ay-a1"/><stop offset="1" class="ay-a2"/></linearGradient><linearGradient id="${g}s" gradientUnits="userSpaceOnUse" x1="${f1(Math.max(0, x - (kucuk ? 22 : 54)))}" y1="0" x2="${f1(x + 0.1)}" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${g}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#${g}s)"/></mask></defs>`
    + (o > 0 ? `<g mask="url(#${g}m)"><path class="ay-alan" d="${ciz(dolu)}L${f1(x)} ${H}L0 ${H}Z" fill="url(#${g}a)"/></g>` : '')
    + `<path class="ay-iz" d="${ciz(p)}"/>${o > 0 ? `<path class="ay-dolu" pathLength="1" d="${ciz(dolu)}" stroke="url(#${g}c)"/>` : ''}`
    + `<g class="ay-hedef"><circle cx="${f1(hx)}" cy="${f1(hy)}" r="${tam ? rt : r1 - 0.5}"/>${tam ? `<path d="M${f1(hx - rt * 0.41)} ${f1(hy + rt * 0.05)}l${f1(rt * 0.28)} ${f1(rt * 0.28)} ${f1(rt * 0.54)}-${f1(rt * 0.59)}"/>` : ''}${hedefYazi ? `<text x="${f1(hx)}" y="${f1(hy - 22)}" text-anchor="middle">${ESC(hedefYazi)}</text>` : ''}</g>`
    + (nokta ? `<g class="ay-simdi"><circle class="ay-hale" cx="${f1(Math.max(x, r1))}" cy="${f1(y)}" r="${r1 * 2.1}"/><circle class="ay-nokta" cx="${f1(Math.max(x, r1))}" cy="${f1(y)}" r="${r1}"/></g>` : '') + '</svg>';
}

/**
 * Adım çubukları (24 Aralık 2026): günün saatleri ve son günler aynı sade dilde. Bir çubuk öne çıkar (en hareketli saat ya da bugün),
 * ötekiler soluk; hedef varsa kesikli çizgi. Değeri olmayan yer boş, 0 olan yerde yalnız taban noktası; gelecekteki saat NaN gelir.
 */
export function adimCubuklari({ degerler, etiketler, one = -1, hedef = null, kalin = 7, genislik = 312, yukseklik = 150, etiket = 'Grafik', noktaEtiket }) {
  const W = Math.max(200, Math.round(genislik)), H = yukseklik, n = degerler.length, ust = 18, alt = H - 26, slot = W / n, bw = Math.max(2, Math.min(kalin, slot - 3));
  const enCok = Math.max(...degerler.map((v) => (Number.isFinite(v) ? v : 0)), hedef || 0, 100); // ölçek 100 adımın altına inmez: gece yarısı çizgiler '1' ve '1' yazıyordu
  const son = enCok * 1.04, y = (v) => alt - (Math.max(0, v) / son) * (alt - ust);
  // Ölçek çizgileri yuvarlak sayılarda; yazısı çizginin üstünde, sağda
  const izgara = hedef != null ? [] : guzelAralik(0, enCok, 3).cizgiler.filter((v) => v > 0 && v <= son);
  let s = svgAc(W, H, etiket, `ac${one >= 0 ? ' ac-one' : ''}`);
  izgara.forEach((v) => { s += `<line class="ac-izgara" x1="0" x2="${W}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text class="g-ek" x="${W}" y="${f1(y(v) - 5)}" text-anchor="end">${sayiYaz(v)}</text>`; });
  s += '<g class="g-veri">';
  degerler.forEach((v, i) => {
    const cx = slot * (i + 0.5);
    if (!Number.isFinite(v)) return;
    if (v <= 0) { s += `<circle class="ac-bos" cx="${f1(cx)}" cy="${f1(alt - 1.5)}" r="1.5"/>`; return; }
    const h = Math.max(bw, alt - y(v));
    s += `<rect class="ac-cubuk${i === one ? ' one' : ''}${hedef != null && v >= hedef ? ' tam' : ''}" data-i="${i}" style="--i:${i}" x="${f1(cx - bw / 2)}" y="${f1(alt - h)}" width="${f1(bw)}" height="${f1(h)}" rx="${f1(bw / 2)}"/>`;
  });
  s += '</g>';
  if (hedef != null) s += `<line class="ac-hedef" x1="0" x2="${W}" y1="${f1(y(hedef))}" y2="${f1(y(hedef))}"/>`;
  for (const [i, yazi, guclu] of etiketler) {
    const cx = slot * (i + 0.5), ew = yaziGenisligi(yazi, 11, guclu ? 600 : 400) / 2, [ex, ea] = cx + ew > W ? [W, 'end'] : cx - ew < 0 ? [0, 'start'] : [cx, 'middle'];
    s += `<text class="${guclu ? 'g-ekb' : 'g-ek'}" x="${f1(ex)}" y="${H - 6}" text-anchor="${ea}">${ESC(yazi)}</text>`;
  }
  return s + isabetler(degerler.map((v, i) => ({ x: slot * (i + 0.5), y: Number.isFinite(v) ? y(v) : alt, etiket: noktaEtiket(i), deger: Number.isFinite(v) ? `${sayiYaz(v)} adım` : 'veri yok', durumAd: hedef != null && Number.isFinite(v) ? (v >= hedef ? 'Hedefte' : 'Hedefin altında') : '' })), ust, alt, 0, W) + '</svg>';
}

/**
 * Noktalı çizgi (kilo, kalori, ölçü, nabız, SpO2).
 * noktalar: [{ t: 'YYYY-AA-GG', y }]  bant: { alt, ust } (sabit hedef aralığı)  koridor: [{ t, alt, ust }] (kilo beklenen yolu)
 * tur: 'dogrusal' (her parça bitiş noktasının bölge renginde) | 'egri' (monoton, nokta arası renk geçişi)
 * renk: verilirse tek renk, bölge yok (ölçü, kimlik renkleri). r: nokta yarıçapı. bitis: x ekseninin sağ ucu.
 * sonEtiket: son x etiketi ("Bugün" / "Dün"). deger(y): biçim ("113,8 kg"). etiket: aria-label.
 */
export function bolgeCizgi({ noktalar = [], bant = null, koridor = null, tur = 'dogrusal', renk = null, r = 2.6, sonBalon = true, birim = '', basamak = 1,
  genislik = 328, yukseklik = 200, baslangic = null, bitis = null, sonEtiket = null, etiket = 'Grafik', bos = 'Henüz veri yok.', yEtiket = null, yCizgiler = null, durumAdlari = DURUM_AD, statik = false, deger: degerFn = null, yEnCok = birim === '%' ? 100 : null,
  trend = null, yAralik = null, soluBant = false } = {}) {
  const N = noktalar.filter((p) => Number.isFinite(p.y));
  if (N.length < 2) return azVeri(bos, { yukseklik: Math.min(yukseklik, 140) });
  const W = Math.max(200, Math.round(genislik)), H = yukseklik;
  const ust = 14, alt = H - 24, gx0 = 0, x0 = 6;
  let gx1 = W - 34, x1 = gx1 - 10; // y yazıları genişse ("100,0") eksen kurulunca daralır
  const bas = baslangic || N[0].t, bit = bitis || N.at(-1).t;
  const gunTop = Math.max(1, gunSayisi(bas, bit));
  const x = (t) => x0 + (gunSayisi(bas, t) / gunTop) * (x1 - x0);
  const kor = koridor?.filter((k) => k.t >= bas && k.t <= bit) || null;
  const korAt = (t) => {
    if (!kor?.length) return null;
    let a = kor[0];
    for (const k of kor) { if (k.t <= t) a = k; else return a.t === t ? a : { alt: (a.alt + k.alt) / 2, ust: (a.ust + k.ust) / 2 }; }
    return a;
  };
  const sinir = (p) => (renk ? null : kor?.length ? korAt(p.t) : bant);
  // trend: [{ t, y }] verilirse noktalar soluk, trend çizgisi üstte (İnceleme 3, madde 3). yAralik: [alt, üst] verilirse
  // y ekseni yalnız bundan (veriden) kurulur; bant ve koridor ekseni genişletemez, çizim alanına kırpılır.
  const TR = trend?.filter((p) => Number.isFinite(p.y) && p.t >= bas && p.t <= bit) || null;
  const ys = yAralik ? [...yAralik] : N.map((p) => p.y).concat(bant && (!renk || soluBant) ? [bant.alt, bant.ust] : [], kor ? kor.flatMap((k) => [k.alt, k.ust]) : [], TR ? TR.map((p) => p.y) : []);
  let mn = Math.min(...ys), mx = Math.max(...ys);
  const pay = yAralik ? 0 : (mx - mn) * 0.12 || Math.abs(mx) * 0.05 || 1;
  // Yüzde ekseni en çok %100 (İnceleme 1, madde 4: SpO2 ekseni %102 gösteriyordu); yEnCok ile başka tavan da verilir
  let g = guzelAralik(mn - pay, yEnCok != null ? Math.min(mx + pay, yEnCok) : mx + pay, 4);
  if (yEnCok != null && g.son > yEnCok) { g.son = yEnCok; g.cizgiler = g.cizgiler.filter((v) => v <= yEnCok); }
  // En çok beş çizgi: altıncısı kesilince en üstteki değer yazısız kalıyordu; adım büyür
  if (!yAralik && g.cizgiler.length > 5) { const a = guzelAralik(g.cizgiler[0], g.cizgiler.at(-1), 3); g = yEnCok != null && a.son > yEnCok ? { ...a, son: yEnCok, cizgiler: a.cizgiler.filter((v) => v <= yEnCok) } : a; }
  // yAralik: eksen tam bu aralık (yuvarlama genişletmez); ızgara aralığın içindeki güzel değerlerde, en az 3 çizgi
  if (yAralik) {
    for (let adet = 4; adet <= 8; adet++) {
      const a = guzelAralik(mn, mx, adet), ic = a.cizgiler.filter((v) => v >= mn && v <= mx);
      g = { ...a, bas: mn, son: mx, cizgiler: ic };
      if (ic.length >= 3) break;
    }
  }
  const ymn = g.bas, ymx = g.son;
  const y = (v) => alt - ((v - ymn) / (ymx - ymn || 1)) * (alt - ust);
  const yaz = yEtiket || ((v) => sayiYaz(v, g.adim < 1 ? 1 : 0));
  const dfn = degerFn || ((v) => `${sayiYaz(v, basamak)}${birim ? ' ' + birim : ''}`);
  gx1 = W - Math.max(34, Math.ceil(Math.max(...(yCizgiler ? yCizgiler.map((v) => yaziGenisligi(sayiYaz(v)) - 6) : g.cizgiler.map((v) => yaziGenisligi(yaz(v)))))) + 10);
  x1 = gx1 - 10;
  const P = N.map((p) => { const s = sinir(p); const b = s ? bolge(p.y, s.alt, s.ust) : 'tek'; return { ...p, x: x(p.t), yy: y(p.y), b }; });
  const rk = (b) => (b === 'tek' ? renk : RENK[b]);
  let svg = statik ? `<svg class="g-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ESC(etiket)}">` : svgAc(W, H, etiket);
  // Izgara (en çok 5), etiketler sağda
  // yCizgiler verilirse yalnız o değerlerde etiket (kalori: bant kenarları), ızgara yok
  if (yCizgiler) for (const v of yCizgiler) svg += `<text class="g-ek" x="${gx1 + 2}" y="${f1(y(v) + 4)}">${ESC(sayiYaz(v))}</text>`;
  else { const cz = g.cizgiler.slice(0, 5), et = tekilEtiketler(cz, yaz); cz.forEach((v, i) => { svg += `<line class="g-izgara" x1="${gx0}" x2="${gx1}" y1="${f1(y(v))}" y2="${f1(y(v))}"/>${et[i] == null ? '' : `<text class="g-ek" x="${gx1 + 8}" y="${f1(y(v) + 4)}">${ESC(et[i])}</text>`}`; }); }
  // Bant ya da koridor
  // Sıra 10: soluBant, tek renkli (renk) çizgide bandı soluk çizer (İlerleme kalori kartı, 1. hafta: noktalar bölge rengi almaz)
  if (bant && (!renk || soluBant) && !kor?.length) {
    // Denetim 8 / C34: bant çizim alanının tamamı (son noktanın ötesine, y etiketlerine kadar); son noktadan önce bitmez
    svg += `<rect class="g-hedef-bant${soluBant ? ' g-soluk-bant' : ''}" x="${gx0}" y="${f1(y(bant.ust))}" width="${gx1 - gx0}" height="${f1(Math.max(2, y(bant.alt) - y(bant.ust)))}" rx="6"/>`;
  }
  if (kor?.length >= 2) {
    const ustY = kor.map((k) => `${f1(x(k.t))} ${f1(y(k.ust))}`), altY = kor.map((k) => `${f1(x(k.t))} ${f1(y(k.alt))}`);
    const kes = yAralik ? id('gk') : null;
    svg += `${kes ? `<clipPath id="${kes}"><rect x="${gx0}" y="${f1(y(ymx))}" width="${gx1 - gx0}" height="${f1(y(ymn) - y(ymx))}"/></clipPath><g clip-path="url(#${kes})">` : ''}<path class="g-koridor" d="M${ustY.join('L')}L${altY.reverse().join('L')}Z"/><path class="g-koridor-kenar" d="M${ustY.join('L')}"/><path class="g-koridor-kenar" d="M${kor.map((k) => `${f1(x(k.t))} ${f1(y(k.alt))}`).join('L')}"/>${kes ? '</g>' : ''}`;
  }
  // Veri katmanı
  let veri = '';
  if (renk) {
    const d = tur === 'egri' ? monotonYol(P.map((p) => [p.x, p.yy])) : 'M' + P.map((p) => `${f1(p.x)} ${f1(p.yy)}`).join('L');
    veri += `<path class="g-cizgi" d="${d}" style="stroke:${renk}"/>`;
  } else if (tur === 'egri') {
    const d = monotonYol(P.map((p) => [p.x, p.yy]));
    let defs = '';
    for (let i = 0; i < P.length - 1; i++) {
      const gi = id('gg'), ci = id('gc');
      defs += `<linearGradient id="${gi}" gradientUnits="userSpaceOnUse" x1="${f1(P[i].x)}" y1="0" x2="${f1(P[i + 1].x)}" y2="0"><stop offset="0" style="stop-color:${rk(P[i].b)}"/><stop offset="1" style="stop-color:${rk(P[i + 1].b)}"/></linearGradient><clipPath id="${ci}"><rect x="${f1(P[i].x)}" y="0" width="${f1(P[i + 1].x - P[i].x + 0.6)}" height="${H}"/></clipPath>`;
      veri += `<path class="g-cizgi" d="${d}" stroke="url(#${gi})" clip-path="url(#${ci})"/>`;
    }
    veri = `<defs>${defs}</defs>${veri}`;
  } else if (!TR) {
    for (let i = 1; i < P.length; i++) veri += `<line class="g-cizgi" x1="${f1(P[i - 1].x)}" y1="${f1(P[i - 1].yy)}" x2="${f1(P[i].x)}" y2="${f1(P[i].yy)}" style="stroke:${rk(P[i].b)}"/>`;
  }
  // Noktalar: sıkışıksa (aralık < 4 px) yalnız son nokta; trend varsa tartı noktaları soluk, trend çizgisi üstte
  const sik = (x1 - x0) / Math.max(1, P.length - 1) < 4;
  P.forEach((p, i) => {
    if (i === P.length - 1) return;
    if (!sik) veri += `<circle class="g-nokta${TR ? ' g-soluk' : ''}" data-i="${i}" cx="${f1(p.x)}" cy="${f1(p.yy)}" r="${r}" style="stroke:${rk(p.b)};--x:${((p.x - x0) / Math.max(1, x1 - x0)).toFixed(2)}"/>`;
  });
  if (TR?.length >= 2) veri += `<path class="g-ortalama g-trend" d="M${TR.map((p) => `${f1(x(p.t))} ${f1(y(p.y))}`).join('L')}"/>`;
  const son = P.at(-1);
  veri += `<circle class="g-son" cx="${f1(son.x)}" cy="${f1(son.yy)}" r="5" style="fill:${rk(son.b)}"/>`;
  svg += `<g class="g-veri">${veri}</g>`;
  if (sonBalon) svg += `<g class="g-son-balon">${balon(son.x, son.yy, dfn(son.y), { sol: 0, sag: gx1 + 6, ust: 0, alt: H - 18, engel: [...P.slice(0, -1).map((p) => ({ x: p.x, y: p.yy })), ...(TR || []).map((p) => ({ x: x(p.t), y: y(p.y) }))] })}</g>`;
  // X etiketleri
  const sonE = sonEtiket || kisaTarih(bit);
  const ortaT = (() => { const n = Math.round(gunTop / 2); const d = new Date(Date.UTC(...bas.split('-').map((v, i) => (i === 1 ? v - 1 : +v)))); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); })();
  svg += xEtiketleri([kisaTarih(bas), kisaTarih(ortaT), sonE], gx0, gx1, H - 6);
  if (!statik) svg += isabetler(P.map((p) => ({ x: p.x, y: p.yy, etiket: gunEtiketi(p.t), deger: dfn(p.y), durumAd: p.b === 'tek' ? '' : durumAdlari[p.b] })), ust - 10, alt, gx0, gx1);
  return svg + '</svg>';
}

/** Kalori dağılımı: üç renkli şerit + üç satır (ad, aralık, "n gün") */
export function gunDagilimi({ degerler, alt, ust, birim = 'kcal', baslik = null, adlar = { alt: 'Altında', aralik: 'Hedefte', ust: 'Üstünde' } }) {
  const n = { alt: 0, aralik: 0, ust: 0 };
  for (const v of degerler) if (Number.isFinite(v)) n[bolge(v, alt, ust)]++;
  const top = n.alt + n.aralik + n.ust;
  if (!top) return '';
  const satir = (b, aralik) => `<div class="g-dag-satir"><i style="background:${RENK[b]}"></i><span class="g-dag-ad">${adlar[b]}</span><span class="g-dag-aralik">${aralik}</span><b>${n[b]} gün</b></div>`;
  return `<div class="g-dagilim">
    ${baslik === '' ? '' : `<div class="g-dag-baslik">${baslik || `${top} günün dağılımı`}</div>`}
    <div class="g-dag-serit" role="img" aria-label="${n.alt} gün altında, ${n.aralik} gün hedefte, ${n.ust} gün üstünde">${['alt', 'aralik', 'ust'].filter((b) => n[b]).map((b) => `<span style="flex:${n[b]};background:${RENK[b]}"></span>`).join('')}</div>
    ${satir('alt', '')}${satir('aralik', `${sayiYaz(alt)} – ${sayiYaz(ust)} ${birim}`)}${satir('ust', '')}
  </div>`;
}

/**
 * Dünkü enerji dengesi: ıraksak şerit, 0'da ayraç, plan üçgeni, değer düğmesi.
 * Denetim 8 / A6: ölçek dinamik. Alt uç min(−1.500, değer − 250), üst uç max(+500, değer + 250); ikisi de 500'ün katına
 * yuvarlanır (etiketler düz kalsın). Düğme şeridin içinde kalır (kenar payı yarıçap + halka). "plan" etiketi düğmeyle
 * yatayda çakışırsa düğmenin üstüne alınır; üçgen ile düğme arasında dikeyde her zaman boşluk vardır.
 * dengeOlcegi(fark): ölçeğin uçları { alt, ust }; enerji dengesinin her kopyası (ör. hikâye kartı) bunu kullanır.
 */
export function dengeOlcegi(fark) {
  const f = Number.isFinite(fark) ? fark : 0;
  return { alt: Math.floor(Math.min(-1500, f - 250) / 500) * 500, ust: Math.ceil(Math.max(500, f + 250) / 500) * 500 };
}
export function dengeSeridi({ alinan, harcanan, plan = null, genislik = 328, enAz = null, enCok = null }) {
  const ham = alinan - harcanan;
  const fark = Number.isFinite(ham) ? ham : 0; // eksik veride NaN düğme/ölçek çizilmez (K3)
  if (!Number.isFinite(plan)) plan = null;
  const oc = dengeOlcegi(fark);
  const ucAlt = enAz ?? oc.alt;
  const ucUst = enCok ?? oc.ust;
  const R = 9, HALKA = 3, PAY = R + HALKA / 2 + 1; // düğme kenara kırpılmasın
  const W = Math.max(240, Math.round(genislik)), x0 = PAY, x1 = W - PAY;
  const x = (v) => x0 + ((Math.max(ucAlt, Math.min(ucUst, v)) - ucAlt) / (ucUst - ucAlt)) * (x1 - x0);
  const gi = id('dg');
  const sifir = x(0);
  const xd = x(fark), xp = plan != null ? x(plan) : null;
  // Çakışma: "plan" yazısı (≈26 px) ile düğme (çap 21 px) yatayda örtüşüyorsa plan işareti bir kat yukarı çıkar
  const cakisma = xp != null && Math.abs(xp - xd) < 13 + PAY;
  const ust = cakisma ? 10 : 0; // ek üst boşluk
  const yS = 32 + ust; // şeridin üst kenarı
  const H = 72 + ust;
  let s = `<svg class="g-svg g-denge" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dünkü enerji dengesi ${sayiYaz(fark)} kcal${plan != null ? `, plandaki ${sayiYaz(plan)} kcal` : ''}">`;
  s += `<defs><linearGradient id="${gi}" x1="0" x2="1"><stop offset="0" class="g-denge-sol"/><stop offset="${f1((0 - ucAlt) / (ucUst - ucAlt) * 1000) / 1000}" class="g-denge-orta"/><stop offset="1" class="g-denge-sag"/></linearGradient></defs>`;
  s += `<rect x="${f1(x0)}" y="${yS}" width="${f1(x1 - x0)}" height="10" rx="5" fill="url(#${gi})"/><line class="g-denge-sifir" x1="${f1(sifir)}" x2="${f1(sifir)}" y1="${yS - 4}" y2="${yS + 14}"/>`;
  const dugme = `<circle class="g-denge-dugme" cx="${f1(xd)}" cy="${yS + 5}" r="${R}"/>`;
  // Üçgenin ucu düğmenin halkasından en az 3 px yukarıda: düğme üstü = yS + 5 − R − HALKA/2
  const ucY = yS + 5 - R - HALKA / 2 - 3 - (cakisma ? 4 : 0);
  const planIsaret = xp != null ? `<path class="g-denge-plan" d="M${f1(xp - 5)} ${f1(ucY - 7)}h10l-5 7z"/><text class="g-ek" x="${f1(Math.min(W - 14, Math.max(14, xp)))}" y="${f1(ucY - 12)}" text-anchor="middle">plan</text>` : '';
  s += dugme + planIsaret; // plan işareti düğmeden sonra: çakışırsa üstte kalır
  const olcek = [[ucAlt, 'start', x0 - PAY + 2], [ucAlt / 2, 'middle', x(ucAlt / 2)], [0, 'middle', sifir], [ucUst, 'end', x1 + PAY - 2]];
  // Dar şeritte ortadaki yazı uçtakine binerse düşer
  if (x(ucAlt / 2) - yaziGenisligi(sayiYaz(ucAlt / 2)) / 2 < 4 + yaziGenisligi(sayiYaz(ucAlt)) + 6 || x(ucAlt / 2) + yaziGenisligi(sayiYaz(ucAlt / 2)) / 2 > sifir - 8) olcek.splice(1, 1);
  s += olcek.map(([v, a, xx]) => `<text class="g-ek" x="${f1(xx)}" y="${H - 6}" text-anchor="${a}">${v > 0 ? '+' : ''}${sayiYaz(v)}</text>`).join('');
  return s + '</svg>';
}

/**
 * Hedef kutuları (adım 7 gün, uyku): kutu boyu = hedef (ya da `kutu`), içinde dolum; hedefi geçen gün parlak + ✓;
 * bugün balonlu. degerler: [n]; etiketler: ['Cum', …, 'Bugün']; cizgi: kutu içinde hedef çizgisi (uyku 7 sa / 9 sa kutu).
 */
export function hedefKutulari({ degerler, hedef, kutu = null, bant = null, durumsuz = false, devam = null, etiketler, bugun = null, birim = 'adım', basamak = 0, genislik = 328, yukseklik = 170, etiket = 'Grafik', tarihler = null, deger: degerFn = null }) {
  const W = Math.max(220, Math.round(genislik)), H = yukseklik;
  const n = degerler.length, slot = W / n, kw = Math.min(26, slot - 6), dw = kw - 6;
  const kutuDeger = kutu ?? hedef;
  const kTop = 52, kBot = H - 24, kH = kBot - kTop;
  const yd = (v) => kBot - 3 - Math.min(1.12, Math.max(0, v) / kutuDeger) * (kH - 3);
  const dfn = degerFn || ((v) => `${sayiYaz(v, basamak)} ${birim}`);
  const gi = id('hk');
  const ti = id('ht');
  let s = svgAc(W, H, etiket, 'g-kutular') + `<defs><linearGradient id="${gi}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="g-kutu-ust"/><stop offset="1" class="g-kutu-alt"/></linearGradient><pattern id="${ti}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="g-tarama-zemin"/><line x1="0" y1="0" x2="0" y2="6" class="g-tarama"/></pattern></defs><g class="g-veri">`;
  const liste = [], yazilar = [];
  degerler.forEach((v, i) => {
    const cx = slot * i + slot / 2, kx = cx - kw / 2;
    const suruyor = Array.isArray(devam) ? devam.includes(i) : i === devam; // bitmemiş gün bölge rengi almaz, sayıma girmez (Sıra 9: dizi de olur)
    const bt = Array.isArray(bant) ? bant[i] : bant; // Y8b: gün başına bant olabilir
    const b = bt && Number.isFinite(v) && !suruyor ? bolge(v, bt.alt, bt.ust) : null;
    // durumsuz (Sıra 0, kayıt modu): kutu boyu yalnız ölçek; tik, "Hedefte" ve hedef çizgisi yok
    const tam = !durumsuz && Number.isFinite(v) && !suruyor && (bant ? b === 'aralik' : v >= hedef);
    s += `<rect class="g-kutu" x="${f1(kx)}" y="${kTop}" width="${f1(kw)}" height="${kH}" rx="8"/>`;
    if (kutu != null && kutu !== hedef && !durumsuz) { const hy = yd(hedef); s += `<line class="g-hedef-cizgi" x1="${f1(kx + 2)}" x2="${f1(kx + kw - 2)}" y1="${f1(hy)}" y2="${f1(hy)}"/>`; }
    if (Number.isFinite(v) && v > 0) {
      const yt = yd(v);
      s += suruyor ? `<rect class="g-dolum g-suruyor" style="--i:${i};fill:url(#${ti});fill-opacity:1" x="${f1(cx - dw / 2)}" y="${f1(yt)}" width="${f1(dw)}" height="${f1(kBot - 3 - yt)}" rx="5"/>`
        : `<rect class="g-dolum${tam ? ' tam' : ''}" style="--i:${i}${b && b !== 'aralik' ? `;fill:${RENK[b]};fill-opacity:.8` : ''}${tam ? `;fill:url(#${gi})` : ''}" x="${f1(cx - dw / 2)}" y="${f1(yt)}" width="${f1(dw)}" height="${f1(kBot - 3 - yt)}" rx="5"/>`;
      if (tam && i !== bugun) s += `<path class="g-tik" d="M${f1(cx - 4)} ${f1(yt - 11)}l3 3 5-6"/>`;
    }
    const ew = yaziGenisligi(etiketler[i], 11, i === bugun ? 600 : 400) / 2;
    const [ex, ea] = cx + ew > W ? [W, 'end'] : cx - ew < 0 ? [0, 'start'] : [cx, 'middle'];
    yazilar.push({ i, ex, ea, bas: ea === 'end' ? W - 2 * ew : ea === 'start' ? 0 : cx - ew, son: ea === 'end' ? W : ea === 'start' ? 2 * ew : cx + ew });
    liste.push({ x: cx, y: Number.isFinite(v) ? yd(v) : kBot, etiket: tarihler ? gunEtiketi(tarihler[i]) : etiketler[i], deger: Number.isFinite(v) ? dfn(v) : 'kayıt yok', durumAd: Number.isFinite(v) ? (suruyor ? 'Devam ediyor' : durumsuz ? '' : b ? { aralik: 'Hedefte', alt: 'Hedefin altında', ust: 'Hedefin üstünde' }[b] : tam ? 'Hedefte' : 'Hedefin altında') : '' });
  });
  s += '</g>';
  // X etiketleri: sondan başa; sonraki (sağdaki) çizilen etiketle 3 px'ten yakın olan atlanır (dar ekranda "20" ile "Bu hafta")
  let sagSinir = Infinity;
  for (const e of yazilar.reverse()) {
    if (e.son + 3 > sagSinir) continue;
    s += `<text class="${e.i === bugun ? 'g-ekb' : 'g-ek'}" x="${f1(e.ex)}" y="${H - 6}" text-anchor="${e.ea}">${ESC(etiketler[e.i])}</text>`;
    sagSinir = e.bas;
  }
  if (bugun != null && Number.isFinite(degerler[bugun])) {
    const cx = slot * bugun + slot / 2, yazi = bugun === devam ? 'bugün, devam ediyor' : dfn(degerler[bugun]);
    const w = Math.round(yaziGenisligi(yazi, 12, 600) + 22), bx = Math.max(0, Math.min(W - w, cx - w / 2));
    s += `<g class="g-balon g-son-balon" transform="translate(${f1(bx)} 3)"><rect width="${w}" height="22" rx="11"/><text x="${w / 2}" y="15" text-anchor="middle">${ESC(yazi)}</text></g>`;
  }
  s += isabetler(liste, 0, H - 18, 0, W);
  return s + '</svg>';
}

/**
 * İnce çubuklar (adım 30 gün ya da 24 saat): hedef kesikli; saatlikte "şimdi" çizgisi ve gelecek saatler soluk zemin;
 * ortalama7: 7 günlük kayan ortalama çizgisi (beyaz 2 px). etiketler: üç etiket [ilk, orta, son].
 * Çubuk en çok 10 px (az günde geniş blok olmaz). ustSinir: üst sınır (ör. DSÖ 25 g şeker) kesikli çizgi + "25 g" yazısı;
 * sınırı aşan çubuk üst bölge renginde. tamSayi: ızgara adımı en az 1 (dilim, bardak gibi sayılan birimler).
 * hedefYazi: hedef çizgisinin sağdaki yazısı ("7 saat"); verilirse ızgara yazıları çizilmez, tek ölçü odur.
 * renkler: (değer, sıra) => renk ya da null; çubuğa tek tek renk (uyku: kısa gece).
 * enGenis: çubuğun en çok genişliği (C30: İlerleme'nin ilk haftasındaki 7 günlük adım çubukları 16 px).
 */
export function inceCubuklar({ degerler, hedef = null, ustSinir = null, tamSayi = false, etiketler = ['', '', ''], simdi = null, ortalama7 = false, birim = 'adım', renk = null, genislik = 328, yukseklik = 150, etiket = 'Grafik', bos = 'Bu dönemde veri yok.', noktaEtiket = (i) => String(i), deger: degerFn = null, enGenis = 10, renkler = null, hedefYazi = '' }) {
  const W = Math.max(220, Math.round(genislik)), H = yukseklik;
  if (!degerler.some((v) => Number.isFinite(v) && v > 0)) return azVeri(bos, { yukseklik: Math.min(yukseklik, 110) });
  const n = degerler.length, ust = 12, alt = H - 22;
  const mx = Math.max(hedef || 0, ustSinir || 0, ...degerler.map((v) => (Number.isFinite(v) ? v : 0)), 1);
  let g = guzelAralik(0, mx * 1.08, 3);
  if (tamSayi && g.adim < 1) { const son = Math.ceil(mx * 1.08); g = { bas: 0, son, adim: 1, cizgiler: Array.from({ length: son + 1 }, (_, i) => i) }; }
  if (g.cizgiler.length > 6) { const k = Math.ceil((g.cizgiler.length - 1) / 4); g = { ...g, adim: g.adim * k, cizgiler: g.cizgiler.filter((_, i) => i % k === 0) }; g.son = Math.max(g.son, g.cizgiler.at(-1)); }
  const y = (v) => alt - (Math.max(0, v) / (g.son || 1)) * (alt - ust);
  const dfn = degerFn || ((v) => `${sayiYaz(v)} ${birim}`);
  const izgara = g.cizgiler.slice(0, 5).filter((v) => v > 0);
  const izEt = tekilEtiketler(izgara, (v) => (v >= 10000 ? `${sayiYaz(v / 1000, v % 1000 ? 1 : 0)} bin` : sayiYaz(v, !tamSayi && g.adim < 1 ? 1 : 0)));
  // Yazı alanı en geniş yazıya göre ("20 bin", "2.000" sağ kenardan taşıyordu)
  const etiketAlani = Math.max(34, Math.ceil(Math.max(0, ...izEt.filter(Boolean).map((e) => yaziGenisligi(e)), ustSinir != null ? yaziGenisligi(`${sayiYaz(ustSinir)} ${birim}`, 11, 600) : 0, yaziGenisligi(hedefYazi, 11, 600))) + 8);
  const x0 = 0, x1 = W - etiketAlani, slot = (x1 - x0) / n, bw = Math.max(1.5, Math.min(enGenis, slot - 2));
  let s = svgAc(W, H, etiket, 'g-ince');
  izgara.forEach((v, i) => {
    // Üst sınır yazısıyla çakışan ızgara yazısı atlanır
    const yaziVar = !hedefYazi && izEt[i] != null && !(ustSinir != null && Math.abs(y(v) - y(ustSinir)) < 12);
    s += `<line class="g-izgara" x1="${x0}" x2="${x1}" y1="${f1(y(v))}" y2="${f1(y(v))}"/>${yaziVar ? `<text class="g-ek" x="${x1 + 6}" y="${f1(y(v) + 4)}">${izEt[i]}</text>` : ''}`;
  });
  if (simdi != null && simdi < n - 1) s += `<rect class="g-gelecek" x="${f1(x0 + slot * (simdi + 1))}" y="${ust}" width="${f1(slot * (n - simdi - 1))}" height="${alt - ust}" rx="6"/>`;
  s += '<g class="g-veri">';
  degerler.forEach((v, i) => {
    if (!Number.isFinite(v) || v <= 0) return;
    const bx = x0 + slot * i + (slot - bw) / 2, yt = y(v), h = alt - yt;
    const asti = ustSinir != null && v > ustSinir;
    s += `<rect class="g-cubuk${hedef == null || v >= hedef ? ' tam' : ''}" style="--i:${i}${asti ? `;fill:${RENK.ust}` : renkler?.(v, i) ? `;fill:${renkler(v, i)};fill-opacity:1` : renk ? `;fill:${renk}` : ''}" x="${f1(bx)}" y="${f1(alt - Math.max(h, Math.min(bw, alt - ust)))}" width="${f1(bw)}" height="${f1(Math.max(h, bw))}" rx="${f1(bw / 2)}"/>`;
  });
  if (ortalama7) {
    const ort = degerler.map((_, i) => { const l = degerler.slice(Math.max(0, i - 6), i + 1).filter(Number.isFinite); return i >= 6 && l.length ? l.reduce((a, b) => a + b, 0) / l.length : null; });
    const pts = ort.map((v, i) => (v == null ? null : [x0 + slot * i + slot / 2, y(v)])).filter(Boolean);
    if (pts.length >= 2) s += `<path class="g-ortalama" d="${monotonYol(pts)}"/>`;
  }
  s += '</g>';
  if (hedef != null) s += `<line class="g-hedef-cizgi" x1="${x0}" x2="${x1}" y1="${f1(y(hedef))}" y2="${f1(y(hedef))}"/>`;
  if (hedef != null && hedefYazi) s += `<text class="g-ekb" x="${x1 + 6}" y="${f1(y(hedef) + 4)}">${ESC(hedefYazi)}</text>`;
  if (ustSinir != null) s += `<line class="g-hedef-cizgi" x1="${x0}" x2="${x1}" y1="${f1(y(ustSinir))}" y2="${f1(y(ustSinir))}"/><text class="g-ekb" x="${x1 + 6}" y="${f1(y(ustSinir) + 4)}">${ESC(`${sayiYaz(ustSinir)} ${birim}`)}</text>`;
  if (simdi != null) { const sx = x0 + slot * (simdi + 1); s += `<line class="g-simdi" x1="${f1(sx)}" x2="${f1(sx)}" y1="${ust - 4}" y2="${alt}"/>`; }
  s += xEtiketleri(etiketler, x0, x1, H - 6);
  s += isabetler(degerler.map((v, i) => ({ x: x0 + slot * i + slot / 2, y: Number.isFinite(v) ? y(v) : alt, etiket: noktaEtiket(i), deger: Number.isFinite(v) ? dfn(v) : 'veri yok', durumAd: ustSinir != null && Number.isFinite(v) ? (v > ustSinir ? 'Sınırın üstünde' : 'Sınırın altında') : hedef != null && Number.isFinite(v) ? (v >= hedef ? 'Hedefte' : 'Hedefin altında') : '' })), ust, alt, x0, x1);
  return s + '</svg>';
}

/**
 * Tansiyon grafiği, Apple Sağlık "Blood Pressure" düzeninde (support.apple.com/122995): her ölçüm iki ayrı işaret,
 * büyük (sistolik) daire, küçük (diastolik) elmas; aynı günün ölçümleri aynı gün sütununda; bağ çizgisi ve bant yok.
 * Sağda 20 mmHg'lık eksen, gün sütunları. Renk ölçümün sınıfı (Omron'daki gibi hedefe göre; Bölge renkleri):
 * büyük < 130 ve küçük < 85 aralık, 130–139 / 85–89 üst, ≥ 140 / 90 sağlık. 130/85 sınırı kesikli (GRAFIK.md §7).
 * olcumler: [{ t, zaman?, buyuk, kucuk }]; bas, bit: dönem (YYYY-AA-GG).
 */
export const tansiyonSinifi = (b, k, sinir = [130, 85], ust2 = [140, 90]) => (b >= ust2[0] || k >= ust2[1] ? 'saglik' : b >= sinir[0] || k >= sinir[1] ? 'ust' : 'aralik');
const tekSinif = (v, s1, s2) => (v >= s2 ? 'saglik' : v >= s1 ? 'ust' : 'aralik');
export function tansiyonGrafigi({ olcumler, bas, bit, sinir = [130, 85], ust2 = [140, 90], genislik = 328, yukseklik = 220, etiket = 'Tansiyon', sonEtiket = null }) {
  const l = olcumler.filter((x) => x.t >= bas && x.t <= bit);
  if (!l.length) return azVeri('Bu dönemde ölçüm yok. Sabah, kahvaltıdan önce ölç; noktalar burada belirecek.');
  const W = Math.max(220, Math.round(genislik)), H = yukseklik, etiketAlani = 34, ust = 10, alt = H - 24;
  const gx1 = W - etiketAlani;
  const n = gunSayisi(bas, bit) + 1, slot = gx1 / n;
  const gunX = (t) => slot * gunSayisi(bas, t) + slot / 2;
  const deg = l.flatMap((x) => [x.buyuk, x.kucuk]).concat(sinir);
  const ymn = Math.floor((Math.min(...deg) - 8) / 20) * 20, ymx = Math.ceil((Math.max(...deg) + 8) / 20) * 20;
  const y = (v) => alt - ((v - ymn) / (ymx - ymn || 1)) * (alt - ust);
  let s = svgAc(W, H, etiket, 'g-tansiyon');
  // Izgara: yatay 20 mmHg, dikey gün sütunları (7 günde her gün, uzun dönemde haftalık)
  for (let v = ymn; v <= ymx; v += 20) s += `<line class="g-izgara" x1="0" x2="${gx1}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text class="g-ek" x="${gx1 + 8}" y="${f1(y(v) + 4)}">${v}</text>`;
  const dikeyAdim = n <= 10 ? 1 : 7;
  for (let i = 0; i <= n; i += dikeyAdim) s += `<line class="g-izgara" x1="${f1(slot * i)}" x2="${f1(slot * i)}" y1="${ust}" y2="${alt}"/>`;
  for (const v of sinir) s += `<line class="g-sinir" x1="0" x2="${gx1}" y1="${f1(y(v))}" y2="${f1(y(v))}"/>`;
  const r = n <= 10 ? 4.2 : n <= 35 ? 3.4 : 2.6;
  s += '<g class="g-veri">';
  for (const x of l) {
    const cx = gunX(x.t);
    const kb = tekSinif(x.buyuk, sinir[0], ust2[0]), kk = tekSinif(x.kucuk, sinir[1], ust2[1]);
    s += `<path class="g-tn-bag" d="M${f1(cx)} ${f1(y(x.buyuk))}V${f1(y(x.kucuk))}" stroke-width="${f1(r * 1.5)}"/>`; // iki değer tek ölçümün iki ucudur
    s += `<circle class="g-tn-buyuk" cx="${f1(cx)}" cy="${f1(y(x.buyuk))}" r="${r}" style="fill:${RENK[kb]}"/>`;
    const d = r * 1.2, yk = y(x.kucuk);
    s += `<path class="g-tn-kucuk" d="M${f1(cx)} ${f1(yk - d)}L${f1(cx + d)} ${f1(yk)}L${f1(cx)} ${f1(yk + d)}L${f1(cx - d)} ${f1(yk)}Z" style="fill:${RENK[kk]}"/>`;
  }
  s += '</g>';
  // X etiketleri: 7 günde gün kısaltmaları, uzun dönemde üç tarih
  if (n <= 10) {
    for (let i = 0; i < n; i++) {
      const t = gunEkle_(bas, i), son = i === n - 1;
      s += `<text class="${son && sonEtiket ? 'g-ekb' : 'g-ek'}" x="${f1(slot * i + slot / 2)}" y="${H - 6}" text-anchor="middle">${ESC(son && sonEtiket ? sonEtiket : gunKisa(t))}</text>`;
    }
  } else s += xEtiketleri([kisaTarih(bas), kisaTarih(gunEkle_(bas, Math.floor(n / 2))), sonEtiket || kisaTarih(bit)], 0, gx1, H - 6);
  // İsabet: gün sütunu; değer o günün bütün ölçümleri
  const gunler = [...new Set(l.map((x) => x.t))].sort();
  s += isabetler(gunler.map((t) => {
    const o = l.filter((x) => x.t === t), mx = o.reduce((a, b) => (b.buyuk > a.buyuk ? b : a));
    return { x: gunX(t), y: y(mx.buyuk), etiket: gunEtiketi(t), deger: `${o.map((x) => `${x.buyuk}/${x.kucuk}`).join(', ')} mmHg`, durumAd: { aralik: 'Normal', ust: 'Yüksek normal', saglik: 'Yüksek' }[o.map((x) => tansiyonSinifi(x.buyuk, x.kucuk, sinir, ust2)).sort((a, b) => ['aralik', 'ust', 'saglik'].indexOf(b) - ['aralik', 'ust', 'saglik'].indexOf(a))[0]] };
  }), ust, alt, 0, gx1);
  return s + '</svg>';
}
const gunEkle_ = (a, n) => { const d = new Date(a + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** Mini çizgi + bant + son nokta (küçük durum kartları, Bugün kilo, satır içi) */
// soluk: degerler ile hizalı tartı değerleri (soluk noktalar, çizginin altında; son nokta son tartıda). yAralik: [alt, üst]
// tarihler: değerlerle hizalı günler; verilirse nokta aralığı gerçek gün farkıdır (seyrek tartıda eğim yanıltmaz).
// Tartılar ince bir çizgiyle bağlanır; son nokta son tartıda durur ve çizgiden kopuk görünmez.
// verilirse eksen yalnız bundan; bant ve koridor bu aralığa kırpılır, grafiği düzleştiremez (İnceleme 3, madde 3).
export function miniBolge(degerler, { bant = null, koridor = null, renk = 'var(--g-aralik)', bantRenk = null, genislik = 128, yukseklik = 40, etiket = '', soluk = null, yAralik = null, tarihler = null } = {}) {
  const v = degerler.filter(Number.isFinite);
  const W = genislik, H = yukseklik;
  if (v.length < 2) return `<svg class="g-mini" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"></svg>`;
  const kor = koridor && koridor.length === v.length && koridor.every(Boolean) ? koridor : null;
  const sl = soluk && soluk.length === v.length ? soluk : null;
  const tum = yAralik ? [...yAralik] : v.concat(bant ? [bant[0], bant[1]] : [], kor ? kor.flat() : [], sl ? sl.filter(Number.isFinite) : []);
  let mn = Math.min(...tum), mx = Math.max(...tum);
  if (!yAralik) { const pay = (mx - mn) * 0.15 || 1; mn -= pay; mx += pay; }
  const kirp = (d) => Math.max(mn, Math.min(mx, d));
  const gn = tarihler && tarihler.length === v.length ? tarihler.map((t) => gunSayisi(tarihler[0], t)) : null;
  const p = 3, x = (i) => p + (gn?.at(-1) > 0 ? gn[i] / gn.at(-1) : i / (v.length - 1)) * (W - 2 * p - 3), y = (d) => H - 4 - ((kirp(d) - mn) / (mx - mn || 1)) * (H - 8);
  let s = `<svg class="g-mini" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${etiket ? `role="img" aria-label="${ESC(etiket)}"` : 'aria-hidden="true"'}>`;
  if (bant) s += `<rect class="g-mini-bant" x="0" y="${f1(y(bant[1]))}" width="${W}" height="${f1(Math.max(2, y(bant[0]) - y(bant[1])))}" rx="4" style="fill:${bantRenk || renk}"/>`;
  if (kor) s += `<path class="g-mini-bant" d="M${kor.map((k, i) => `${f1(x(i))} ${f1(y(k[1]))}`).join('L')}L${kor.map((k, i) => `${f1(x(i))} ${f1(y(k[0]))}`).reverse().join('L')}Z" style="fill:${bantRenk || renk}"/>`;
  const tn = sl ? sl.map((d, i) => (Number.isFinite(d) ? `${f1(x(i))} ${f1(y(d))}` : null)).filter(Boolean) : [];
  if (tn.length >= 2) s += `<path class="g-mini-tarti" d="M${tn.join('L')}" style="stroke:${renk}"/>`;
  if (sl) sl.forEach((d, i) => { if (Number.isFinite(d) && i < v.length - 1) s += `<circle class="g-mini-nokta" cx="${f1(x(i))}" cy="${f1(y(d))}" r="1.8" style="fill:${renk}"/>`; });
  const son = [x(v.length - 1), y(sl && Number.isFinite(sl.at(-1)) ? sl.at(-1) : v.at(-1))];
  s += `<path class="g-mini-cizgi" d="${monotonYol(v.map((d, i) => [x(i), y(d)]))}" style="stroke:${renk}"/><circle class="g-mini-son" cx="${f1(son[0])}" cy="${f1(son[1])}" r="3.5" style="fill:${renk}"/>`;
  return s + '</svg>';
}

/**
 * Zaman şeridi (Z6-F5 beden takvimi): yatay gün ekseni, solda bugün noktası, beden geçiş noktaları ve her geçişin
 * belirsizlik aralığı soluk bant (beklenen yol bandının rengi, `g-koridor`). Etiketler: noktanın üstünde beden, altında
 * tarih ("Bugün", "14 Şub"); çakışan etiket düşer, hiçbiri kesilmez. Etkileşim yok (bilgi şeridi).
 * simdiki: bugünkü beden adı; gecisler: [{ beden, gun, erken, gec, tarih }] (gün: bugünden sonraki gün; gec null → bant
 * eksenin sonuna uzar); ufuk: eksenin son günü (şeritler arası ortak ölçek için dışarıdan verilir).
 */
export function zamanSeridi({ simdiki = '', gecisler = [], ufuk = null, genislik = 328, etiket = 'Zaman şeridi' }) {
  const W = Math.max(200, Math.round(genislik)), H = 62, x0 = 8, x1 = W - 8, yS = 30;
  const son = Math.max(1, ...gecisler.map((g) => g.gec ?? g.gun));
  const D = ufuk || son;
  const x = (g) => x0 + (Math.max(0, Math.min(D, g)) / D) * (x1 - x0);
  let s = `<svg class="g-svg g-zaman" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ESC(etiket)}">`;
  s += `<line class="g-zaman-yol" x1="${x0}" x2="${x1}" y1="${yS}" y2="${yS}"/>`;
  for (const g of gecisler) {
    const a = x(g.erken ?? g.gun), b = g.gec != null ? x(g.gec) : x1 + 4;
    const sol = Math.min(a, x(g.gun) - 5), sag = Math.max(b, x(g.gun) + 5);
    s += `<rect class="g-koridor" x="${f1(sol)}" y="${yS - 9}" width="${f1(sag - sol)}" height="18" rx="9"/>`;
  }
  // Noktalar: bugün metin renginde, geçişler beklenen yol renginde; ikisi de "son nokta" halkasıyla
  s += `<circle class="g-son" cx="${f1(x(0))}" cy="${yS}" r="5" style="fill:var(--metin)"/>`;
  for (const g of gecisler) s += `<circle class="g-son" cx="${f1(x(g.gun))}" cy="${yS}" r="5" style="fill:var(--g-bant)"/>`;
  // Etiketler öncelik sırasıyla yerleşir: ilk geçiş, bugün, sonraki geçişler. Kenarda sola/sağa yaslanır; yerleşmiş
  // bir etikete binen düşer (yakın ilk geçiş bugünün etiketini düşürür; bugün noktası lejantta da var)
  const sira = (liste, y, sinif) => {
    const yer = [];
    for (const [xx, yazi] of liste) {
      if (!yazi) continue;
      const w = yaziGenisligi(yazi, 11, sinif === 'g-ekb' ? 600 : 400);
      let sol = xx - w / 2, cap = 'middle', tx = xx;
      if (sol < 0) { sol = 0; cap = 'start'; tx = 0; } else if (xx + w / 2 > W) { sol = W - w; cap = 'end'; tx = W; }
      if (yer.some((e) => sol < e.sag + 6 && sol + w > e.sol - 6)) continue;
      yer.push({ sol, sag: sol + w, html: `<text class="${sinif}" x="${f1(tx)}" y="${y}" text-anchor="${cap}">${ESC(yazi)}</text>` });
    }
    return yer.sort((a, b) => a.sol - b.sol).map((e) => e.html).join('');
  };
  const oncelik = (bugun, f) => { const l = gecisler.map((g) => [x(g.gun), f(g)]); return [...l.slice(0, 1), [x(0), bugun], ...l.slice(1)]; };
  s += sira(oncelik(simdiki, (g) => g.beden), 14, 'g-ekb');
  // g.tarihYazi verilmişse o yazılır (beden takvimi: uzak tarihte yıl, geçmiş tarih boş)
  s += sira(oncelik('Bugün', (g) => g.tarihYazi ?? (g.tarih ? kisaTarih(g.tarih) : '')), 56, 'g-ek');
  return s + '</svg>';
}

/**
 * İlk hafta (İnceleme 3, madde 3; Denetim 8 / C8): tartı noktaları tarih sırasıyla, eşit aralıkla; noktaları ince bir çizgi
 * bağlar, ilk tartının hizasında hedef yönüne (sağa) uzanan kesikli taban çizgisi durur: noktalar onun altına inerse
 * kilo hedef yönünde gidiyordur. Etiket noktaların üstünde değil; yalnız son değer, son noktanın sağında.
 * Yükseklik değere göre (yAralik, en az 1,5 kg; calc.js kiloOzeti). Son nokta dolu. Bant yok.
 */
export function tartiNoktalari(noktalar, { yAralik = null, renk = 'var(--g-bant)', genislik = 300, yukseklik = 44, etiket = '', basamak = 1, birim = 'kg' } = {}) {
  const N = (noktalar || []).filter((p) => Number.isFinite(p.kg));
  const W = Math.max(80, Math.round(genislik)), H = yukseklik;
  if (!N.length) return '';
  const yaz = (v) => `${sayiYaz(v, basamak)}${birim ? ' ' + birim : ''}`;
  const sonYazi = yaz(N.at(-1).kg);
  const sag = W - Math.ceil(yaziGenisligi(sonYazi, 11, 600)) - 12; // son noktanın sağında etiket payı
  const sol = 6;
  const xs = N.length === 1 ? [sol] : N.map((_, i) => sol + (i / (N.length - 1)) * (sag - sol));
  const [mn, mx] = yAralik || [Math.min(...N.map((p) => p.kg)) - 0.75, Math.max(...N.map((p) => p.kg)) + 0.75];
  const ust = 7, alt = H - 7;
  const y = (v) => alt - ((Math.max(mn, Math.min(mx, v)) - mn) / (mx - mn || 1)) * (alt - ust);
  const y0 = y(N[0].kg);
  let s = `<svg class="g-svg g-tartilar" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ESC(etiket)}">`;
  // Tek tartıda taban çizgisi değerin yazısından sonra başlar (üstünden geçiyordu)
  s += `<line class="g-taban" x1="${f1(N.length > 1 ? sol : Math.min(sag, sol + 9 + yaziGenisligi(sonYazi, 11, 600) + 8))}" y1="${f1(y0)}" x2="${f1(sag)}" y2="${f1(y0)}"/>`;
  if (N.length > 1) s += `<polyline class="g-tarti-cizgi" points="${N.map((p, i) => `${f1(xs[i])},${f1(y(p.kg))}`).join(' ')}" style="stroke:${renk}"/>`;
  N.forEach((p, i) => {
    const cx = xs[i], cy = y(p.kg);
    s += i === N.length - 1 ? `<circle class="g-son" cx="${f1(cx)}" cy="${f1(cy)}" r="4.5" style="fill:${renk}"/>` : `<circle class="g-nokta" cx="${f1(cx)}" cy="${f1(cy)}" r="3" style="stroke:${renk}"/>`;
  });
  const sx = xs.at(-1) + 9, sy = Math.max(11, Math.min(H - 3, y(N.at(-1).kg) + 4));
  return s + `<text class="g-ekb" x="${f1(sx)}" y="${f1(sy)}" text-anchor="start">${ESC(sonYazi)}</text></svg>`;
}

/**
 * Kilo kartlarının ortak metinleri (Bugün, İlerleme, haftalık özet; calc.js kiloOzeti'nden). Her sayıda birim, virgüllü ondalık.
 * deger: son tartı. alt: ilk haftada "ilk tartıdan −0,9 kg" (tek tartıda "ilk tartın"), sonra "trend 113,8 kg".
 * not: ilk haftanın tek satırı. cip: haftalık değişim ("−0,6 kg bu hafta"); cipSinif 'iyi' yalnız azalışta (artış ve
 * değişmeme nötr, asla kırmızı). etiket: tartı noktalarının ekran okuyucu özeti.
 */
// Koordinatör denetimi 5: not eksik olan koşulu ilerlemesiyle söyler (önce tartı sayısı, sonra gün)
export const KILO_ILK_HAFTA_NOT = 'Trend 7 tartıdan sonra belirginleşir';
export const kiloIlkHaftaNotu = (ko) => (ko.adet < 7 ? `${KILO_ILK_HAFTA_NOT} (${ko.adet}/7)` : `Trend 10. günden sonra belirginleşir (${Math.min(ko.gun ?? 1, 10)}/10)`);
export function kiloMetinleri(ko) {
  if (!ko) return null;
  const yuv = (n) => Math.round(n * 10) / 10 || 0;
  const kg = (n) => `${ondalikSabit(n)} kg`;
  return {
    deger: ondalikSabit(ko.son.kg),
    alt: ko.ilkHafta ? (ko.adet > 1 ? `ilk tartıdan ${isaretli(yuv(ko.ilkFark), ondalikSabit)} kg` : 'ilk tartın') : `trend ${kg(ko.noktalar.at(-1)?.trend ?? ko.trend)}`,
    not: ko.ilkHafta ? kiloIlkHaftaNotu(ko) : null,
    cip: ko.haftalik != null ? `${isaretli(yuv(ko.haftalik), ondalikSabit)} kg bu hafta` : null,
    cipSinif: ko.yon === 'azalis' ? 'iyi' : '',
    etiket: ko.ilkHafta ? `Tartıların: ${ko.noktalar.map((x) => kg(x.kg)).join(', ')}` : `Tartılar ve trend; trend ${kg(ko.noktalar[0]?.trend ?? ko.trend)}'dan ${kg(ko.noktalar.at(-1)?.trend ?? ko.trend)}'a`,
  };
}
// Haftalık değişim çipi (kilo kartlarının sağ üstü)
export const kiloCipi = (m) => (m?.cip ? `<span class="rozet kilo-hafta ${m.cipSinif}">${m.cip}</span>` : '');

/** Kart başı: ad + dönem; ana değer bloğu (seçimde değişir) + sağda durum bloğu */
export function grafikBasi({ baslik, donem = '', deger = '', birim = '', aciklama = '', durum = null, durumRenk = 'aralik', aralik = '', sag = '' }) {
  return `<div class="g-bas"><h2 class="g-ad">${baslik}</h2>${donem ? `<span class="g-donem">${donem}</span>` : ''}</div>
    <div class="g-ana">
      <div class="g-ana-sol"><div class="g-deger" data-g-deger>${deger}${birim ? `<small>${birim}</small>` : ''}</div>${aciklama ? `<div class="g-aciklama" data-g-alt>${aciklama}</div>` : ''}</div>
      ${durum || aralik || sag ? `<div class="g-ana-sag">${durum ? `<div class="g-durum" style="color:${durumYaziRengi(durumRenk)}">${durum}</div>` : ''}${aralik ? `<div class="g-aralik-yazi">${aralik}</div>` : ''}${sag}</div>` : ''}
    </div>`;
}

/** Lejant: [{ tur: 'bant'|'nokta'|'kutu'|'cizgi', renk, ad }] */
// izgara: öğeler iki sütunlu ızgarada (Denetim 8 / C35: 4 öğeli kilo lejantı iki satıra kırılınca "Altında" tek kalıyordu)
export const lejant = (l, { izgara = false } = {}) => `<div class="g-lejant${izgara ? ' g-lejant-izgara' : ''}">${l.map((x) => `<span><i class="g-lj-${x.tur || 'nokta'}" style="${x.tur === 'kutu' || !x.renk ? '' : `background:${x.renk}`}"></i>${x.ad}</span>`).join('')}</div>`;

/** Dönem seçici: ‹ 1A 3A 6A 1Y › */
export function donemSecici(secili, { oncekiVar = true, sonrakiVar = false } = {}) {
  const ok = (yon, var_) => `<button type="button" class="g-ok" data-g-kaydir="${yon}" aria-label="${yon < 0 ? 'Önceki dönem' : 'Sonraki dönem'}" ${var_ ? '' : 'disabled'}><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="${yon < 0 ? 'M16 9l-5 5 5 5' : 'M12 9l5 5-5 5'}"/></svg></button>`;
  return `<div class="g-donem-secici">${ok(-1, oncekiVar)}<div class="g-haplar" role="group" aria-label="Dönem">${['1A', '3A', '6A', '1Y'].map((d) => `<button type="button" class="g-hap" data-g-donem="${d}" aria-pressed="${d === secili}">${d}</button>`).join('')}</div>${ok(1, sonrakiVar)}</div>`;
}
export const DONEM_GUN = { '1A': 30, '3A': 90, '6A': 182, '1Y': 365 };

/** "Değerler" bağlantısı (tablo görünümü) */
export const degerlerBag = () => '<button type="button" class="g-degerler" data-g-tablo>Değerler</button>';

// ---------- Etkileşim ----------
const azHareket = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * kok içindeki grafiklere dokunma/kaydırma, klavye, tablo ve açılış canlandırmasını bağlar. Tek seferlik: bağlananlar işaretlenir.
 * Seçilende: dikey kılavuz + balon, diğer noktalar %40, kartın ana değer bloğu o günü gösterir. Parmak kalkınca seçim okunacak
 * kadar kalır (SECIM_SURE), başka grafiğe dokununca ya da sayfa kaydırılınca hemen kalkar.
 */
export const SECIM_SURE = 4000;
let acikSecim = null; // aynı anda tek grafikte seçim
// Seçilen değerin büyük yazılışı: sayı büyük, birim küçük ("7 sa 48" + "dk", "129/82" + "mmHg"); sayı yoksa sönük yazı
export function degerHtml(d) {
  const m = String(d).match(/^(.*\d)\s*(\D*)$/);
  return m ? `${ESC(m[1])}${m[2] ? `<small>${ESC(m[2])}</small>` : ''}` : `<span class="g-yok">${ESC(String(d).replace(/^./, (c) => c.toLocaleUpperCase('tr')))}</span>`;
}
export function grafikBagla(kok, { canlandir = true } = {}) {
  if (!kok) return;
  for (const svg of kok.querySelectorAll('svg[data-g-etkilesim]:not([data-g-bagli])')) {
    svg.dataset.gBagli = '1';
    if (canlandir && !azHareket()) svg.classList.add('g-acilis');
    const isabet = [...svg.querySelectorAll('.g-isabet')];
    if (!isabet.length) continue;
    // Alt sayfada (uyku, nabız) büyük değer grafiğin kabında değil, sayfanın başındadır
    const kart = svg.closest('.kart, .g-kart, section') || (svg.closest('.grafik-kutu') && svg.closest('.sayfa')?.querySelector('.g-sayfa-bas')) || svg.parentElement;
    const degerEl = kart?.querySelector('[data-g-deger]'), altEl = kart?.querySelector('[data-g-alt]');
    const ilk = { deger: degerEl?.innerHTML, alt: altEl?.innerHTML };
    let secili = -1, zaman = null, ciz = null;
    const katman = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    katman.setAttribute('class', 'g-secim');
    svg.append(katman);
    // Açılış canlandırması bitince (ya da dokununca) sınıfı kalkar: canlandırmanın son karesi opaklığı kilitliyor, seçince
    // sönmesi gereken son değer balonu ve hap ekranda kalıyordu
    const acilisBitti = () => svg.classList.remove('g-acilis');
    setTimeout(acilisBitti, 2600);
    const sec = (i) => {
      clearTimeout(zaman);
      if (i === secili) return;
      acilisBitti();
      secili = i;
      if (i < 0) {
        if (acikSecim === birakHemen) acikSecim = null;
        svg.classList.remove('g-secili'); katman.innerHTML = '';
        if (degerEl && ilk.deger != null) degerEl.innerHTML = ilk.deger;
        if (altEl && ilk.alt != null) altEl.innerHTML = ilk.alt;
        if (degerEl) degerEl.style.minHeight = '';
        return;
      }
      if (acikSecim !== birakHemen) { acikSecim?.(); acikSecim = birakHemen; }
      if (degerEl && !degerEl.style.minHeight) degerEl.style.minHeight = `${degerEl.offsetHeight}px`; // kart zıplamasın
      const r = isabet[i], x = +r.dataset.x, y = +r.dataset.y, W = +svg.getAttribute('width');
      svg.classList.add('g-secili');
      svg.querySelectorAll('.g-nokta.on').forEach((n) => n.classList.remove('on'));
      svg.querySelector(`.g-nokta[data-i="${i}"]`)?.classList.add('on');
      svg.querySelectorAll('.ac-cubuk').forEach((n) => n.classList.toggle('sec', +n.dataset.i === i)); // adim çubukları: seçilen koyulaşır
      const yt = +r.getAttribute('y'), yb = yt + +r.getAttribute('height');
      katman.innerHTML = `<line class="g-secim-cizgi" x1="${x}" x2="${x}" y1="${yt}" y2="${yb}"/><circle class="g-secim-nokta" cx="${x}" cy="${y}" r="4.5"/>${balon(x, y, r.dataset.deger, { sol: 0, sag: W, ust: 0 })}`;
      if (degerEl) degerEl.innerHTML = degerEl.classList.contains('g-tn-bas') ? `<div class="g-tn-tek${r.dataset.deger.includes(',') ? ' cok' : ''}">${degerHtml(r.dataset.deger)}</div>` : degerHtml(r.dataset.deger);
      if (altEl) altEl.textContent = r.dataset.etiket + (r.dataset.durum ? `, ${r.dataset.durum.toLocaleLowerCase('tr')}` : '');
    };
    const birakHemen = () => sec(-1);
    svg._gBirak = birakHemen;
    const enYakin = (cx) => {
      const b = svg.getBoundingClientRect(), olcek = (+svg.getAttribute('width') || b.width) / b.width, xx = (cx - b.left) * olcek;
      let en = 0, d = Infinity;
      isabet.forEach((r, i) => { const dd = Math.abs(+r.dataset.x - xx); if (dd < d) { d = dd; en = i; } });
      return en;
    };
    svg.addEventListener('pointerdown', (e) => { sec(enYakin(e.clientX)); });
    svg.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' && !e.buttons && secili < 0) return;
      if (ciz) return;
      const cx = e.clientX;
      ciz = requestAnimationFrame(() => { ciz = null; if (secili >= 0 || e.pointerType === 'mouse') sec(enYakin(cx)); });
    }, { passive: true });
    const birak = () => { clearTimeout(zaman); zaman = setTimeout(birakHemen, SECIM_SURE); };
    svg.addEventListener('pointerup', birak);
    svg.addEventListener('pointercancel', birakHemen); // sayfa kaydırıldı: seçim değildi
    svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') birak(); });
    svg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); sec(Math.max(0, Math.min(isabet.length - 1, (secili < 0 ? isabet.length : secili) + (e.key === 'ArrowRight' ? 1 : -1)))); }
      else if (e.key === 'Escape') sec(-1);
    });
    svg.addEventListener('blur', birakHemen);
  }
  for (const b of kok.querySelectorAll('[data-g-tablo]:not([data-g-bagli])')) {
    b.dataset.gBagli = '1';
    b.addEventListener('click', () => {
      const kart = b.closest('.g-kart, .kart, section, .sayfa');
      const svg = kart?.querySelector('svg[data-g-etkilesim]');
      if (!svg) return;
      const satirlar = [...svg.querySelectorAll('.g-isabet')].reverse();
      const durumVar = satirlar.some((r) => r.dataset.durum);
      // Satırın zemini değerin kendisi (en büyüğe göre); sayı yazıdan okunur, okunamazsa zemin boş kalır
      const sayisi = (r) => { const m = /\d[\d.]*(,\d+)?/.exec(r.dataset.deger || ''); return m ? +m[0].replace(/\.(?=\d{3})/g, '').replace(',', '.') || 0 : 0; };
      const enCok = Math.max(...satirlar.map(sayisi), 0);
      // Alttaki ince çizginin rengi satırın kendi durumu: aralıkta yeşil, üstünde ve altında grafikteki renk; durum yoksa konunun rengi
      const renk = (r) => { const d = (r.dataset.durum || '').toLocaleLowerCase('tr'); return /üstünde|^yüksek/.test(d) ? 'd-ust' : /altında|kısa|düşük/.test(d) ? 'd-alt' : /hedefte|aralıkta|yeterli|^normal/.test(d) ? 'd-iyi' : ''; };
      const oran = (r) => (enCok ? Math.round(sayisi(r) / enCok * 100) : 0);
      sayfaAc({
        baslik: kart.querySelector('.g-ad, h2')?.textContent?.trim() || 'Değerler', sinif: `as ${/\bas-[a-z]+/.exec(b.closest('.sayfa')?.className || '')?.[0] || 'as-ozet'} deger-sayfa`,
        icerik: `<table class="g-tablo"><thead><tr><th>Tarih</th><th>Değer</th>${durumVar ? '<th>Durum</th>' : ''}</tr></thead><tbody>${satirlar.map((r) => `<tr class="${renk(r)}" style="--o:${oran(r)}%"><td>${esc(r.dataset.etiket)}</td><td>${esc(r.dataset.deger)}</td>${durumVar ? `<td>${esc(r.dataset.durum)}</td>` : ''}</tr>`).join('')}</tbody></table>`,
      });
    });
  }
}

// Grafiği kapsayıcısının gerçek genişliğinde çizer; genişlik değişince yeniden çizer (ResizeObserver), etkileşimi bağlar.
export function grafikYerlestir(el, ciz) {
  if (!el) return;
  const yap = (ilk) => {
    if (!ilk && !el.clientWidth) return; // gizli (kapalı ayrıntı, başka sekme): görünür olunca çizilir
    const w = Math.round(el.clientWidth || 328);
    if (!ilk && w === +el.dataset.gGenislik) return;
    el.querySelector('svg[data-g-bagli]')?._gBirak?.(); // seçiliyken ölçü değişirse büyük değer eski hâline dönsün
    el.dataset.gGenislik = w;
    el.innerHTML = ciz(w);
    grafikBagla(el.closest('.kart, section') || el, { canlandir: ilk });
  };
  yap(true);
  if (typeof ResizeObserver === 'function' && !el._gGozcu) {
    let bekle = null;
    el._gGozcu = new ResizeObserver(() => { clearTimeout(bekle); bekle = setTimeout(() => yap(false), 120); });
    el._gGozcu.observe(el);
  }
}
