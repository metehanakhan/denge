// Kiloa — "Bölge" grafik dili (docs/tasarim/onay/grafik/GRAFIK.md, koordinatör onaylı; ölçüler grafik-bolge.html).
// Her grafiğin "olması gereken" aralığı arkada bant olarak durur; veri bandın içindeyse yeşil, üstündeyse turuncu,
// altındaysa mor. Bileşenler saf fonksiyon: SVG/HTML metni döndürür, genişlik alır, renkleri CSS değişkenlerinden
// okur (--g-*). Etkileşim (dokun/kaydır, klavye, "Değerler" tablosu, açılış canlandırması) grafikBagla() ile.
import { ondalik, sayi, tarihYaz, gunKisa, sayfaAc, esc } from './ui.js';

// ---------- Renkler (CSS değişkenleri; rapor kendi :root'unda Gün değerlerini verir) ----------
export const RENK = {
  aralik: 'var(--g-aralik)', ust: 'var(--g-ust)', alt: 'var(--g-alt)', bant: 'var(--g-bant)',
  izgara: 'var(--g-izgara)', etiket: 'var(--g-etiket)', zemin: 'var(--g-zemin)', balon: 'var(--g-balon)', balonYazi: 'var(--g-balon-yazi)',
  saglik: 'var(--g-saglik)',
  // Durum yazıları: turuncu yazı Gün'de koyulaşır (#9A5B00, koordinatör 18:40 kararı a); dolgu ve nokta `ust` kalır.
  // metin: nötr durum yazısı (İnceleme 1, madde 8). Rapor kendi :root'unda --g-ust-yazi vermezse --g-ust'a düşer.
  ustYazi: 'var(--g-ust-yazi, var(--g-ust))', metin: 'var(--metin)',
};
// Durum yazısının rengi: turuncu bölge yazıda ustYazi'yi kullanır
export const durumYaziRengi = (b) => (b === 'ust' ? RENK.ustYazi : RENK[b] || b);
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
function balon(x, y, yazi, { sol = 0, sag = 1e9, ust = 0 } = {}) {
  const w = Math.round(yaziGenisligi(yazi, 12, 600) + 22);
  const bx = Math.max(sol, Math.min(sag - w, x - w / 2));
  const yukarida = y - 46 >= ust;
  const by = yukarida ? y - 46 : y + 14;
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
 * Noktalı çizgi (kilo, kalori, ölçü, nabız, SpO2).
 * noktalar: [{ t: 'YYYY-AA-GG', y }]  bant: { alt, ust } (sabit hedef aralığı)  koridor: [{ t, alt, ust }] (kilo beklenen yolu)
 * tur: 'dogrusal' (her parça bitiş noktasının bölge renginde) | 'egri' (monoton, nokta arası renk geçişi)
 * renk: verilirse tek renk, bölge yok (ölçü, kimlik renkleri). r: nokta yarıçapı. bitis: x ekseninin sağ ucu.
 * sonEtiket: son x etiketi ("Bugün" / "Dün"). deger(y): biçim ("113,8 kg"). etiket: aria-label.
 */
export function bolgeCizgi({ noktalar = [], bant = null, koridor = null, tur = 'dogrusal', renk = null, r = 2.6, sonBalon = true, birim = '', basamak = 1,
  genislik = 328, yukseklik = 200, baslangic = null, bitis = null, sonEtiket = null, etiket = 'Grafik', bos = 'Henüz veri yok.', yEtiket = null, yCizgiler = null, durumAdlari = DURUM_AD, statik = false, deger: degerFn = null, yEnCok = birim === '%' ? 100 : null } = {}) {
  const N = noktalar.filter((p) => Number.isFinite(p.y));
  if (N.length < 2) return azVeri(bos, { yukseklik: Math.min(yukseklik, 140) });
  const W = Math.max(200, Math.round(genislik)), H = yukseklik;
  const etiketAlani = 34, ust = 14, alt = H - 24;
  const gx0 = 0, gx1 = W - etiketAlani, x0 = 6, x1 = gx1 - 10;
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
  const ys = N.map((p) => p.y).concat(bant && !renk ? [bant.alt, bant.ust] : [], kor ? kor.flatMap((k) => [k.alt, k.ust]) : []);
  let mn = Math.min(...ys), mx = Math.max(...ys);
  const pay = (mx - mn) * 0.12 || Math.abs(mx) * 0.05 || 1;
  // Yüzde ekseni en çok %100 (İnceleme 1, madde 4: SpO2 ekseni %102 gösteriyordu); yEnCok ile başka tavan da verilir
  const g = guzelAralik(mn - pay, yEnCok != null ? Math.min(mx + pay, yEnCok) : mx + pay, 4);
  if (yEnCok != null && g.son > yEnCok) { g.son = yEnCok; g.cizgiler = g.cizgiler.filter((v) => v <= yEnCok); }
  const ymn = g.bas, ymx = g.son;
  const y = (v) => alt - ((v - ymn) / (ymx - ymn || 1)) * (alt - ust);
  const yaz = yEtiket || ((v) => sayiYaz(v, g.adim < 1 ? 1 : 0));
  const dfn = degerFn || ((v) => `${sayiYaz(v, basamak)}${birim ? ' ' + birim : ''}`);
  const P = N.map((p) => { const s = sinir(p); const b = s ? bolge(p.y, s.alt, s.ust) : 'tek'; return { ...p, x: x(p.t), yy: y(p.y), b }; });
  const rk = (b) => (b === 'tek' ? renk : RENK[b]);
  let svg = statik ? `<svg class="g-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ESC(etiket)}">` : svgAc(W, H, etiket);
  // Izgara (en çok 5), etiketler sağda
  // yCizgiler verilirse yalnız o değerlerde etiket (kalori: bant kenarları), ızgara yok
  if (yCizgiler) for (const v of yCizgiler) svg += `<text class="g-ek" x="${gx1 + 2}" y="${f1(y(v) + 4)}">${ESC(sayiYaz(v))}</text>`;
  else { const cz = g.cizgiler.slice(0, 5), et = tekilEtiketler(cz, yaz); cz.forEach((v, i) => { svg += `<line class="g-izgara" x1="${gx0}" x2="${gx1}" y1="${f1(y(v))}" y2="${f1(y(v))}"/>${et[i] == null ? '' : `<text class="g-ek" x="${gx1 + 8}" y="${f1(y(v) + 4)}">${ESC(et[i])}</text>`}`; }); }
  // Bant ya da koridor
  if (bant && !renk && !kor?.length) {
    svg += `<rect class="g-hedef-bant" x="${gx0}" y="${f1(y(bant.ust))}" width="${gx1 - gx0 - 6}" height="${f1(Math.max(2, y(bant.alt) - y(bant.ust)))}" rx="6"/>`;
  }
  if (kor?.length >= 2) {
    const ustY = kor.map((k) => `${f1(x(k.t))} ${f1(y(k.ust))}`), altY = kor.map((k) => `${f1(x(k.t))} ${f1(y(k.alt))}`);
    svg += `<path class="g-koridor" d="M${ustY.join('L')}L${altY.reverse().join('L')}Z"/><path class="g-koridor-kenar" d="M${ustY.join('L')}"/><path class="g-koridor-kenar" d="M${kor.map((k) => `${f1(x(k.t))} ${f1(y(k.alt))}`).join('L')}"/>`;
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
  } else {
    for (let i = 1; i < P.length; i++) veri += `<line class="g-cizgi" x1="${f1(P[i - 1].x)}" y1="${f1(P[i - 1].yy)}" x2="${f1(P[i].x)}" y2="${f1(P[i].yy)}" style="stroke:${rk(P[i].b)}"/>`;
  }
  // Noktalar: sıkışıksa (aralık < 4 px) yalnız son nokta
  const sik = (x1 - x0) / Math.max(1, P.length - 1) < 4;
  P.forEach((p, i) => {
    if (i === P.length - 1) return;
    if (!sik) veri += `<circle class="g-nokta" data-i="${i}" cx="${f1(p.x)}" cy="${f1(p.yy)}" r="${r}" style="stroke:${rk(p.b)}"/>`;
  });
  const son = P.at(-1);
  veri += `<circle class="g-son" cx="${f1(son.x)}" cy="${f1(son.yy)}" r="5" style="fill:${rk(son.b)}"/>`;
  svg += `<g class="g-veri">${veri}</g>`;
  if (sonBalon) svg += `<g class="g-son-balon">${balon(son.x, son.yy, dfn(son.y), { sol: 0, sag: gx1 + 6, ust: 0 })}</g>`;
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
    <div class="g-dag-baslik">${baslik || `${top} günün dağılımı`}</div>
    <div class="g-dag-serit" role="img" aria-label="${n.alt} gün altında, ${n.aralik} gün hedefte, ${n.ust} gün üstünde">${['alt', 'aralik', 'ust'].filter((b) => n[b]).map((b) => `<span style="flex:${n[b]};background:${RENK[b]}"></span>`).join('')}</div>
    ${satir('alt', `${sayiYaz(alt)} altı ${birim}`)}${satir('aralik', `${sayiYaz(alt)} – ${sayiYaz(ust)} ${birim}`)}${satir('ust', `${sayiYaz(ust)} üstü ${birim}`)}
  </div>`;
}

/** Dünkü enerji dengesi: −1.000…+500 ıraksak şerit, 0'da ayraç, plan üçgeni, değer düğmesi */
export function dengeSeridi({ alinan, harcanan, plan = null, genislik = 328, enAz = -1000, enCok = 500 }) {
  const W = Math.max(240, Math.round(genislik)), H = 68, x0 = 8, x1 = W - 8;
  const x = (v) => x0 + ((Math.max(enAz, Math.min(enCok, v)) - enAz) / (enCok - enAz)) * (x1 - x0);
  const fark = alinan - harcanan;
  const gi = id('dg');
  const sifir = x(0);
  let s = `<svg class="g-svg g-denge" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dünkü enerji dengesi ${sayiYaz(fark)} kcal${plan != null ? `, plandaki ${sayiYaz(plan)} kcal` : ''}">`;
  s += `<defs><linearGradient id="${gi}" x1="0" x2="1"><stop offset="0" class="g-denge-sol"/><stop offset="${f1((0 - enAz) / (enCok - enAz) * 1000) / 1000}" class="g-denge-orta"/><stop offset="1" class="g-denge-sag"/></linearGradient></defs>`;
  s += `<rect x="${x0}" y="30" width="${x1 - x0}" height="10" rx="5" fill="url(#${gi})"/><line class="g-denge-sifir" x1="${f1(sifir)}" x2="${f1(sifir)}" y1="26" y2="44"/>`;
  if (plan != null) s += `<path class="g-denge-plan" d="M${f1(x(plan) - 5)} 18h10l-5 7z"/><text class="g-ek" x="${f1(x(plan))}" y="13" text-anchor="middle">plan</text>`;
  s += `<circle class="g-denge-dugme" cx="${f1(x(fark))}" cy="35" r="9"/>`;
  const olcek = [[enAz, 'start', x0], [enAz / 2, 'middle', x(enAz / 2)], [0, 'middle', sifir], [enCok, 'end', x1]];
  s += olcek.map(([v, a, xx]) => `<text class="g-ek" x="${f1(xx)}" y="62" text-anchor="${a}">${v > 0 ? '+' : ''}${sayiYaz(v)}</text>`).join('');
  return s + '</svg>';
}

/**
 * Hedef kutuları (adım 7 gün, uyku): kutu boyu = hedef (ya da `kutu`), içinde dolum; hedefi geçen gün parlak + ✓;
 * bugün balonlu. degerler: [n]; etiketler: ['Cum', …, 'Bugün']; cizgi: kutu içinde hedef çizgisi (uyku 7 sa / 9 sa kutu).
 */
export function hedefKutulari({ degerler, hedef, kutu = null, bant = null, etiketler, bugun = null, birim = 'adım', basamak = 0, genislik = 328, yukseklik = 170, etiket = 'Grafik', tarihler = null, deger: degerFn = null }) {
  const W = Math.max(220, Math.round(genislik)), H = yukseklik;
  const n = degerler.length, slot = W / n, kw = Math.min(26, slot - 6), dw = kw - 6;
  const kutuDeger = kutu ?? hedef;
  const kTop = 48, kBot = H - 24, kH = kBot - kTop;
  const yd = (v) => kBot - 3 - Math.min(1.12, Math.max(0, v) / kutuDeger) * (kH - 3);
  const dfn = degerFn || ((v) => `${sayiYaz(v, basamak)} ${birim}`);
  const gi = id('hk');
  let s = svgAc(W, H, etiket, 'g-kutular') + `<defs><linearGradient id="${gi}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="g-kutu-ust"/><stop offset="1" class="g-kutu-alt"/></linearGradient></defs><g class="g-veri">`;
  const liste = [], yazilar = [];
  degerler.forEach((v, i) => {
    const cx = slot * i + slot / 2, kx = cx - kw / 2;
    const b = bant && Number.isFinite(v) ? bolge(v, bant.alt, bant.ust) : null;
    const tam = Number.isFinite(v) && (bant ? b === 'aralik' : v >= hedef);
    s += `<rect class="g-kutu" x="${f1(kx)}" y="${kTop}" width="${f1(kw)}" height="${kH}" rx="8"/>`;
    if (kutu != null && kutu !== hedef) { const hy = yd(hedef); s += `<line class="g-hedef-cizgi" x1="${f1(kx + 2)}" x2="${f1(kx + kw - 2)}" y1="${f1(hy)}" y2="${f1(hy)}"/>`; }
    if (Number.isFinite(v) && v > 0) {
      const yt = yd(v);
      s += `<rect class="g-dolum${tam ? ' tam' : ''}" style="--i:${i}${b && b !== 'aralik' ? `;fill:${RENK[b]};fill-opacity:.8` : ''}" x="${f1(cx - dw / 2)}" y="${f1(yt)}" width="${f1(dw)}" height="${f1(kBot - 3 - yt)}" rx="5"${tam ? ` fill="url(#${gi})"` : ''}/>`;
      if (tam && i !== bugun) s += `<path class="g-tik" d="M${f1(cx - 4)} ${f1(yt - 11)}l3 3 5-6"/>`;
    }
    const ew = yaziGenisligi(etiketler[i], 11, i === bugun ? 600 : 400) / 2;
    const [ex, ea] = cx + ew > W ? [W, 'end'] : cx - ew < 0 ? [0, 'start'] : [cx, 'middle'];
    yazilar.push({ i, ex, ea, bas: ea === 'end' ? W - 2 * ew : ea === 'start' ? 0 : cx - ew, son: ea === 'end' ? W : ea === 'start' ? 2 * ew : cx + ew });
    liste.push({ x: cx, y: Number.isFinite(v) ? yd(v) : kBot, etiket: tarihler ? gunEtiketi(tarihler[i]) : etiketler[i], deger: Number.isFinite(v) ? dfn(v) : 'kayıt yok', durumAd: Number.isFinite(v) ? (b ? { aralik: 'Hedefte', alt: 'Hedefin altında', ust: 'Hedefin üstünde' }[b] : tam ? 'Hedefte' : 'Hedefin altında') : '' });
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
    const cx = slot * bugun + slot / 2, yazi = dfn(degerler[bugun]);
    const w = Math.round(yaziGenisligi(yazi, 12, 600) + 22), bx = Math.max(0, Math.min(W - w, cx - w / 2));
    s += `<g class="g-balon g-son-balon" transform="translate(${f1(bx)} ${f1(Math.min(kTop - 30, yd(degerler[bugun]) - 34))})"><rect width="${w}" height="22" rx="11"/><text x="${w / 2}" y="15" text-anchor="middle">${ESC(yazi)}</text></g>`;
  }
  s += isabetler(liste, 0, H - 18, 0, W);
  return s + '</svg>';
}

/**
 * İnce çubuklar (adım 30 gün ya da 24 saat): hedef kesikli; saatlikte "şimdi" çizgisi ve gelecek saatler soluk zemin;
 * ortalama7: 7 günlük kayan ortalama çizgisi (beyaz 2 px). etiketler: üç etiket [ilk, orta, son].
 * Çubuk en çok 10 px (az günde geniş blok olmaz). ustSinir: üst sınır (ör. DSÖ 25 g şeker) kesikli çizgi + "25 g" yazısı;
 * sınırı aşan çubuk üst bölge renginde. tamSayi: ızgara adımı en az 1 (dilim, bardak gibi sayılan birimler).
 */
export function inceCubuklar({ degerler, hedef = null, ustSinir = null, tamSayi = false, etiketler = ['', '', ''], simdi = null, ortalama7 = false, birim = 'adım', renk = null, genislik = 328, yukseklik = 150, etiket = 'Grafik', bos = 'Bu dönemde veri yok.', noktaEtiket = (i) => String(i), deger: degerFn = null }) {
  const W = Math.max(220, Math.round(genislik)), H = yukseklik, etiketAlani = 34;
  if (!degerler.some((v) => Number.isFinite(v) && v > 0)) return azVeri(bos, { yukseklik: Math.min(yukseklik, 110) });
  const n = degerler.length, x0 = 0, x1 = W - etiketAlani, slot = (x1 - x0) / n, bw = Math.max(1.5, Math.min(10, slot - 2));
  const ust = 12, alt = H - 22;
  const mx = Math.max(hedef || 0, ustSinir || 0, ...degerler.map((v) => (Number.isFinite(v) ? v : 0)), 1);
  let g = guzelAralik(0, mx * 1.08, 3);
  if (tamSayi && g.adim < 1) { const son = Math.ceil(mx * 1.08); g = { bas: 0, son, adim: 1, cizgiler: Array.from({ length: son + 1 }, (_, i) => i) }; }
  if (g.cizgiler.length > 6) { const k = Math.ceil((g.cizgiler.length - 1) / 4); g = { ...g, adim: g.adim * k, cizgiler: g.cizgiler.filter((_, i) => i % k === 0) }; g.son = Math.max(g.son, g.cizgiler.at(-1)); }
  const y = (v) => alt - (Math.max(0, v) / (g.son || 1)) * (alt - ust);
  const dfn = degerFn || ((v) => `${sayiYaz(v)} ${birim}`);
  let s = svgAc(W, H, etiket, 'g-ince');
  const izgara = g.cizgiler.slice(0, 5).filter((v) => v > 0);
  const izEt = tekilEtiketler(izgara, (v) => (v >= 10000 ? `${sayiYaz(v / 1000, v % 1000 ? 1 : 0)} bin` : sayiYaz(v, !tamSayi && g.adim < 1 ? 1 : 0)));
  izgara.forEach((v, i) => {
    // Üst sınır yazısıyla çakışan ızgara yazısı atlanır
    const yaziVar = izEt[i] != null && !(ustSinir != null && Math.abs(y(v) - y(ustSinir)) < 12);
    s += `<line class="g-izgara" x1="${x0}" x2="${x1}" y1="${f1(y(v))}" y2="${f1(y(v))}"/>${yaziVar ? `<text class="g-ek" x="${x1 + 6}" y="${f1(y(v) + 4)}">${izEt[i]}</text>` : ''}`;
  });
  if (simdi != null && simdi < n - 1) s += `<rect class="g-gelecek" x="${f1(x0 + slot * (simdi + 1))}" y="${ust}" width="${f1(slot * (n - simdi - 1))}" height="${alt - ust}" rx="6"/>`;
  s += '<g class="g-veri">';
  const r = Math.min(4, bw / 2);
  degerler.forEach((v, i) => {
    if (!Number.isFinite(v) || v <= 0) return;
    const bx = x0 + slot * i + (slot - bw) / 2, yt = y(v), h = alt - yt;
    const rr = Math.min(r, h);
    const asti = ustSinir != null && v > ustSinir;
    s += `<path class="g-cubuk${hedef == null || v >= hedef ? ' tam' : ''}" style="--i:${i}${asti ? `;fill:${RENK.ust}` : renk ? `;fill:${renk}` : ''}" d="M${f1(bx)} ${f1(alt)}V${f1(yt + rr)}Q${f1(bx)} ${f1(yt)} ${f1(bx + rr)} ${f1(yt)}H${f1(bx + bw - rr)}Q${f1(bx + bw)} ${f1(yt)} ${f1(bx + bw)} ${f1(yt + rr)}V${f1(alt)}Z"/>`;
  });
  if (ortalama7) {
    const ort = degerler.map((_, i) => { const l = degerler.slice(Math.max(0, i - 6), i + 1).filter(Number.isFinite); return i >= 6 && l.length ? l.reduce((a, b) => a + b, 0) / l.length : null; });
    const pts = ort.map((v, i) => (v == null ? null : [x0 + slot * i + slot / 2, y(v)])).filter(Boolean);
    if (pts.length >= 2) s += `<path class="g-ortalama" d="${monotonYol(pts)}"/>`;
  }
  s += '</g>';
  if (hedef != null) s += `<line class="g-hedef-cizgi" x1="${x0}" x2="${x1}" y1="${f1(y(hedef))}" y2="${f1(y(hedef))}"/>`;
  if (ustSinir != null) s += `<line class="g-hedef-cizgi" x1="${x0}" x2="${x1}" y1="${f1(y(ustSinir))}" y2="${f1(y(ustSinir))}"/><text class="g-ekb" x="${x1 + 6}" y="${f1(y(ustSinir) + 4)}">${ESC(`${sayiYaz(ustSinir)} ${birim}`)}</text>`;
  if (simdi != null) { const sx = x0 + slot * (simdi + 1); s += `<line class="g-simdi" x1="${f1(sx)}" x2="${f1(sx)}" y1="${ust - 4}" y2="${alt}"/>`; }
  s += xEtiketleri(etiketler, x0, x1, H - 6);
  s += isabetler(degerler.map((v, i) => ({ x: x0 + slot * i + slot / 2, y: Number.isFinite(v) ? y(v) : alt, etiket: noktaEtiket(i), deger: Number.isFinite(v) ? dfn(v) : 'veri yok', durumAd: ustSinir != null && Number.isFinite(v) ? (v > ustSinir ? 'Sınırın üstünde' : 'Sınırın altında') : hedef != null && Number.isFinite(v) ? (v >= hedef ? 'Hedefte' : 'Hedefin altında') : '' })), ust, alt, x0, x1);
  return s + '</svg>';
}

/**
 * Tansiyon aralık kapsülleri: günlük en düşük–en yüksek; büyük ve küçük aynı sütunda.
 * gunler: [{ t, buyuk: [min, max], kucuk: [min, max] }]; sinir: [130, 85] aralık; [140, 90] üstü sağlık rengi.
 */
export function aralikKapsul({ gunler, sinir = [130, 85], ust2 = [140, 90], genislik = 328, yukseklik = 190, etiket = 'Tansiyon', bitis = null, sonEtiket = null }) {
  if (!gunler.length) return azVeri('İlk ölçümünü gir; günlük aralıklar burada belirecek.');
  const W = Math.max(220, Math.round(genislik)), H = yukseklik, etiketAlani = 34, ust = 10, alt = H - 24;
  const gx1 = W - etiketAlani, x0 = 10, x1 = gx1 - 10;
  const bas = gunler[0].t, bit = bitis || gunler.at(-1).t, top = Math.max(1, gunSayisi(bas, bit));
  const x = (t) => (top <= 1 && gunler.length === 1 ? (x0 + x1) / 2 : x0 + (gunSayisi(bas, t) / top) * (x1 - x0));
  const tum = gunler.flatMap((g) => [...g.buyuk, ...g.kucuk]).concat(sinir);
  const g = guzelAralik(Math.min(...tum) - 6, Math.max(...tum) + 6, 4);
  const y = (v) => alt - ((v - g.bas) / (g.son - g.bas || 1)) * (alt - ust);
  const sinif = (v, s1, s2) => (v >= s2 ? 'saglik' : v >= s1 ? 'ust' : 'aralik');
  let s = svgAc(W, H, etiket, 'g-kapsul');
  for (const v of g.cizgiler.slice(0, 5)) s += `<line class="g-izgara" x1="0" x2="${gx1}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text class="g-ek" x="${gx1 + 8}" y="${f1(y(v) + 4)}">${v}</text>`;
  for (const v of sinir) s += `<line class="g-sinir" x1="0" x2="${gx1}" y1="${f1(y(v))}" y2="${f1(y(v))}"/>`;
  const kw = Math.max(4, Math.min(10, ((x1 - x0) / Math.max(1, top)) * 0.6));
  s += '<g class="g-veri">';
  const liste = [];
  for (const d of gunler) {
    const cx = x(d.t);
    for (const [ad, [a, b], s1, s2] of [['buyuk', d.buyuk, sinir[0], ust2[0]], ['kucuk', d.kucuk, sinir[1], ust2[1]]]) {
      const ya = y(Math.max(a, b)), yb = y(Math.min(a, b)), h = Math.max(kw, yb - ya);
      s += `<rect class="g-kapsul-${ad}" x="${f1(cx - kw / 2)}" y="${f1((ya + yb) / 2 - h / 2)}" width="${f1(kw)}" height="${f1(h)}" rx="${f1(kw / 2)}" style="fill:${RENK[sinif(Math.max(a, b), s1, s2)]}"/>`;
    }
    const bb = Math.max(...d.buyuk), kk = Math.max(...d.kucuk);
    const durum = bb >= ust2[0] || kk >= ust2[1] ? 'Yüksek' : bb >= sinir[0] || kk >= sinir[1] ? 'Sınırda' : 'Aralıkta';
    liste.push({ x: cx, y: y(bb), etiket: gunEtiketi(d.t), deger: d.buyuk[0] === d.buyuk[1] ? `${d.buyuk[0]}/${d.kucuk[0]} mmHg` : `${Math.min(...d.buyuk)}–${bb} / ${Math.min(...d.kucuk)}–${kk} mmHg`, durumAd: durum });
  }
  s += '</g>' + xEtiketleri([kisaTarih(bas), kisaTarih(gunler[Math.floor(gunler.length / 2)].t), sonEtiket || kisaTarih(bit)], 0, gx1, H - 6);
  s += isabetler(liste, ust, alt, 0, gx1);
  return s + '</svg>';
}

/** Mini çizgi + bant + son nokta (küçük durum kartları, Bugün kilo, satır içi) */
export function miniBolge(degerler, { bant = null, koridor = null, renk = 'var(--g-aralik)', bantRenk = null, genislik = 128, yukseklik = 40, etiket = '' } = {}) {
  const v = degerler.filter(Number.isFinite);
  const W = genislik, H = yukseklik;
  if (v.length < 2) return `<svg class="g-mini" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"></svg>`;
  const kor = koridor && koridor.length === v.length && koridor.every(Boolean) ? koridor : null;
  const tum = v.concat(bant ? [bant[0], bant[1]] : [], kor ? kor.flat() : []);
  let mn = Math.min(...tum), mx = Math.max(...tum);
  const pay = (mx - mn) * 0.15 || 1; mn -= pay; mx += pay;
  const p = 3, x = (i) => p + (i / (v.length - 1)) * (W - 2 * p - 3), y = (d) => H - 4 - ((d - mn) / (mx - mn)) * (H - 8);
  let s = `<svg class="g-mini" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${etiket ? `role="img" aria-label="${ESC(etiket)}"` : 'aria-hidden="true"'}>`;
  if (bant) s += `<rect class="g-mini-bant" x="0" y="${f1(y(bant[1]))}" width="${W}" height="${f1(Math.max(2, y(bant[0]) - y(bant[1])))}" rx="4" style="fill:${bantRenk || renk}"/>`;
  if (kor) s += `<path class="g-mini-bant" d="M${kor.map((k, i) => `${f1(x(i))} ${f1(y(k[1]))}`).join('L')}L${kor.map((k, i) => `${f1(x(i))} ${f1(y(k[0]))}`).reverse().join('L')}Z" style="fill:${bantRenk || renk}"/>`;
  const son = [x(v.length - 1), y(v.at(-1))];
  s += `<path class="g-mini-cizgi" d="${monotonYol(v.map((d, i) => [x(i), y(d)]))}" style="stroke:${renk}"/><circle class="g-mini-son" cx="${f1(son[0])}" cy="${f1(son[1])}" r="3.5" style="fill:${renk}"/>`;
  return s + '</svg>';
}

/** Kart başı: ad + dönem; ana değer bloğu (seçimde değişir) + sağda durum bloğu */
export function grafikBasi({ baslik, donem = '', deger = '', birim = '', aciklama = '', durum = null, durumRenk = 'aralik', aralik = '', sag = '' }) {
  return `<div class="g-bas"><h2 class="g-ad">${baslik}</h2>${donem ? `<span class="g-donem">${donem}</span>` : ''}</div>
    <div class="g-ana">
      <div class="g-ana-sol"><div class="g-deger" data-g-deger>${deger}${birim ? `<small>${birim}</small>` : ''}</div>${aciklama ? `<div class="g-aciklama" data-g-alt>${aciklama}</div>` : ''}</div>
      ${durum || aralik || sag ? `<div class="g-ana-sag">${durum ? `<div class="g-durum" style="color:${durumYaziRengi(durumRenk)}">${durum}</div>` : ''}${aralik ? `<div class="g-aralik-yazi">${aralik}</div>` : ''}${sag}</div>` : ''}
    </div>`;
}

/** Lejant: [{ tur: 'bant'|'nokta'|'kutu'|'cizgi', renk, ad }] */
export const lejant = (l) => `<div class="g-lejant">${l.map((x) => `<span><i class="g-lj-${x.tur || 'nokta'}" style="${x.tur === 'kutu' ? '' : `background:${x.renk}`}"></i>${x.ad}</span>`).join('')}</div>`;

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
 * Seçilende: dikey kılavuz + balon, diğer noktalar %40, kartın ana değer bloğu o günü gösterir; parmak kalkınca 1,5 sn sonra döner.
 */
export function grafikBagla(kok, { canlandir = true } = {}) {
  if (!kok) return;
  for (const svg of kok.querySelectorAll('svg[data-g-etkilesim]:not([data-g-bagli])')) {
    svg.dataset.gBagli = '1';
    if (canlandir && !azHareket()) svg.classList.add('g-acilis');
    const isabet = [...svg.querySelectorAll('.g-isabet')];
    if (!isabet.length) continue;
    const kart = svg.closest('.kart, .g-kart, .sayfa-ic, section') || svg.parentElement;
    const degerEl = kart?.querySelector('[data-g-deger]'), altEl = kart?.querySelector('[data-g-alt]');
    const ilk = { deger: degerEl?.innerHTML, alt: altEl?.innerHTML };
    let secili = -1, zaman = null, ciz = null;
    const katman = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    katman.setAttribute('class', 'g-secim');
    svg.append(katman);
    const sec = (i) => {
      clearTimeout(zaman);
      if (i === secili) return;
      secili = i;
      if (i < 0) {
        svg.classList.remove('g-secili'); katman.innerHTML = '';
        if (degerEl && ilk.deger != null) degerEl.innerHTML = ilk.deger;
        if (altEl && ilk.alt != null) altEl.innerHTML = ilk.alt;
        return;
      }
      const r = isabet[i], x = +r.dataset.x, y = +r.dataset.y, W = +svg.getAttribute('width');
      svg.classList.add('g-secili');
      svg.querySelectorAll('.g-nokta.on').forEach((n) => n.classList.remove('on'));
      svg.querySelector(`.g-nokta[data-i="${i}"]`)?.classList.add('on');
      const yt = +r.getAttribute('y'), yb = yt + +r.getAttribute('height');
      katman.innerHTML = `<line class="g-secim-cizgi" x1="${x}" x2="${x}" y1="${yt}" y2="${yb}"/><circle class="g-secim-nokta" cx="${x}" cy="${y}" r="4.5"/>${balon(x, y, r.dataset.deger, { sol: 0, sag: W, ust: 0 })}`;
      if (degerEl) {
        const m = r.dataset.deger.match(/^([^\s]+(?:\s*\/\s*[^\s]+)?)\s*(.*)$/);
        degerEl.innerHTML = m ? `${esc(m[1])}${m[2] ? `<small>${esc(m[2])}</small>` : ''}` : esc(r.dataset.deger);
      }
      if (altEl) altEl.textContent = r.dataset.etiket + (r.dataset.durum ? `, ${r.dataset.durum.toLocaleLowerCase('tr')}` : '');
    };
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
    const birak = () => { clearTimeout(zaman); zaman = setTimeout(() => sec(-1), 1500); };
    svg.addEventListener('pointerup', birak);
    svg.addEventListener('pointercancel', birak);
    svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') birak(); });
    svg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); sec(Math.max(0, Math.min(isabet.length - 1, (secili < 0 ? isabet.length : secili) + (e.key === 'ArrowRight' ? 1 : -1)))); }
      else if (e.key === 'Escape') sec(-1);
    });
    svg.addEventListener('blur', () => sec(-1));
  }
  for (const b of kok.querySelectorAll('[data-g-tablo]:not([data-g-bagli])')) {
    b.dataset.gBagli = '1';
    b.addEventListener('click', () => {
      const kart = b.closest('.g-kart, .kart, section, .sayfa');
      const svg = kart?.querySelector('svg[data-g-etkilesim]');
      if (!svg) return;
      const satirlar = [...svg.querySelectorAll('.g-isabet')].reverse();
      const durumVar = satirlar.some((r) => r.dataset.durum);
      sayfaAc({
        baslik: kart.querySelector('.g-ad, h2')?.textContent?.trim() || 'Değerler',
        icerik: `<table class="g-tablo"><thead><tr><th>Tarih</th><th>Değer</th>${durumVar ? '<th>Durum</th>' : ''}</tr></thead><tbody>${satirlar.map((r) => `<tr><td>${esc(r.dataset.etiket)}</td><td>${esc(r.dataset.deger)}</td>${durumVar ? `<td>${esc(r.dataset.durum)}</td>` : ''}</tr>`).join('')}</tbody></table>`,
      });
    });
  }
}

// Grafiği kapsayıcısının gerçek genişliğinde çizer; genişlik değişince yeniden çizer (ResizeObserver), etkileşimi bağlar.
export function grafikYerlestir(el, ciz) {
  if (!el) return;
  const yap = (ilk) => {
    const w = Math.round(el.clientWidth || 328);
    if (!ilk && w === +el.dataset.gGenislik) return;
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
