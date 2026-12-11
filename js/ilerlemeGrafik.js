// 119/ilerleme: İlerleme'nin kilo grafiği ve küçük haftalık çizimleri. Ortak "Bölge" bileşenlerine (js/charts.js)
// dokunmaz; yalnız onların etkileşimini (grafikBagla: dokununca değer, klavye, "Değerler" tablosu) kullanır.
// Grafik dili (telefonda okunurluk önce):
// - Trend kalın, kilo renginde (--mezura) ve altında solan dolgu; günlük tartılar küçük, soluk noktalar (durum rengi yok).
// - Modelin beklediği yol yalnız soluk bir bant; kenar çizgisi yok.
// - Y ekseni sağda, en çok 4 yuvarlak işaret (0,5 / 1 / 2 / 5 / 10 kg adımı); son trend değeri eksende kilo renginde hap;
//   hapla çakışan işaret yazısı düşer.
// - Hedef kilo görünen aralığa yakınsa (bir adım içinde) kesikli hedef çizgisi ve "Hedef" yazısı; uzaksa eksen bozulmaz.
// - Giriş: trend çizgisi soldan sağa çizilir, dolgu ve noktalar belirir (grafikBagla .g-acilis ekler; hareket azaltmada yok).
import { sayiYaz, monotonYol, yaziGenisligi, gunEtiketi } from './charts.js';
import { tarihYaz, esc } from './ui.js';

const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
const gunNo = (t) => Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)) / 864e5;
let no = 0;

// Yuvarlak eksen: [mn, mx] aralığını kapsayan, en çok `enCok` aralıklı (enCok + 1 işaret) güzel adım
export function yuvarlakEksen(mn, mx, enCok = 3) {
  const ADIM = [0.5, 1, 2, 5, 10, 20, 50];
  for (const adim of ADIM) {
    const alt = Math.floor(mn / adim + 1e-9) * adim, ust = Math.ceil(mx / adim - 1e-9) * adim;
    const n = Math.round((ust - alt) / adim);
    if (n <= enCok) {
      // Tek aralık kalırsa (çok düz veri) iki aralığa aç: işaret sayısı en az 3
      const [a, u] = n < 2 ? [alt - adim * (n < 1 ? 1 : 0), ust + adim] : [alt, ust];
      const isaretler = [];
      for (let v = a; v <= u + adim / 2; v += adim) isaretler.push(+v.toFixed(2));
      return { alt: a, ust: u, adim, isaretler };
    }
  }
  return { alt: mn, ust: mx, adim: mx - mn || 1, isaretler: [mn, mx] };
}

// Üç x etiketi (ilk sola, orta, son sağa yaslı); orta sığmazsa düşer
function xEtiketleri([a, b, c], x0, x1, y) {
  const wa = yaziGenisligi(a), wb = yaziGenisligi(b), wc = yaziGenisligi(c), orta = (x0 + x1) / 2;
  const ortaVar = b && orta - wb / 2 > x0 + wa + 10 && orta + wb / 2 < x1 - wc - 10;
  return `<text class="ilg-x" x="${f1(x0)}" y="${y}" text-anchor="start">${esc(a)}</text>${ortaVar ? `<text class="ilg-x" x="${f1(orta)}" y="${y}" text-anchor="middle">${esc(b)}</text>` : ''}<text class="ilg-x" x="${f1(x1)}" y="${y}" text-anchor="end">${esc(c)}</text>`;
}

/**
 * Kilo trend grafiği (İlerleme > Kilo).
 * tartilar: [{ t, y }]  trend: [{ t, y }]  koridor: [{ t, alt, ust }] | null  yAralik: [alt, üst] (calc.js kiloOzeti)
 * hedef: hedef kilo (yakınsa çizilir)  baslangic / bitis: x ekseninin uçları  sonEtiket: son x etiketi ("Bugün")
 */
export function kiloTrendGrafigi({ tartilar = [], trend = [], koridor = null, yAralik = null, hedef = null, baslangic = null, bitis = null, sonEtiket = null,
  genislik = 328, yukseklik = 216, etiket = 'Kilo grafiği', bos = 'İki tartıdan sonra çizgi burada belirir.' } = {}) {
  const N = tartilar.filter((p) => Number.isFinite(p.y));
  if (N.length < 2) return `<div class="g-az ilg-bos" style="min-height:120px"><span class="g-az-bant" aria-hidden="true"></span><p>${esc(bos)}</p></div>`;
  const W = Math.max(220, Math.round(genislik)), H = yukseklik;
  const SAG = 46, x0 = 4, x1 = W - SAG - 10, ust = 12, alt = H - 26;
  const bas = baslangic || N[0].t, bit = bitis || N.at(-1).t;
  const g0 = gunNo(bas), gTop = Math.max(1, gunNo(bit) - g0);
  const x = (t) => x0 + ((gunNo(t) - g0) / gTop) * (x1 - x0);
  const TR = trend.filter((p) => Number.isFinite(p.y) && p.t >= bas && p.t <= bit);
  // Y: veri aralığı (tartı + trend); hedef bir adım içindeyse aralığa katılır
  let [mn, mx] = yAralik || [Math.min(...N.map((p) => p.y), ...TR.map((p) => p.y)), Math.max(...N.map((p) => p.y), ...TR.map((p) => p.y))];
  let e = yuvarlakEksen(mn, mx);
  const hedefVar = Number.isFinite(hedef) && hedef >= e.alt - e.adim && hedef <= e.ust + e.adim;
  if (hedefVar) { mn = Math.min(mn, hedef); mx = Math.max(mx, hedef); e = yuvarlakEksen(mn, mx); }
  const y = (v) => alt - ((v - e.alt) / (e.ust - e.alt || 1)) * (alt - ust);
  const kes = `ilgk${++no}`, dol = `ilgd${no}`;
  let s = `<svg class="g-svg ilg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(etiket)}" tabindex="0" data-g-etkilesim>`;
  s += `<defs><clipPath id="${kes}"><rect x="0" y="${ust - 2}" width="${x1 + 6}" height="${alt - ust + 4}"/></clipPath>`
    + `<linearGradient id="${dol}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ilg-dolgu-ust"/><stop offset="1" class="ilg-dolgu-alt"/></linearGradient></defs>`;
  // Izgara: yatay ince çizgiler, yazılar sağda
  const sonTrend = TR.at(-1);
  const hapY = sonTrend ? y(sonTrend.y) : null;
  for (const v of e.isaretler) {
    const yy = y(v);
    s += `<line class="ilg-izgara" x1="0" x2="${f1(x1 + 6)}" y1="${f1(yy)}" y2="${f1(yy)}"/>`;
    if (hapY == null || Math.abs(yy - hapY) > 13) s += `<text class="ilg-y" x="${W - 2}" y="${f1(yy + 4)}" text-anchor="end">${esc(sayiYaz(v, e.adim < 1 ? 1 : 0))}</text>`;
  }
  s += `<g clip-path="url(#${kes})">`;
  // Beklenen yol: soluk bant
  const kor = koridor?.filter((k) => k.t >= bas && k.t <= bit) || [];
  if (kor.length >= 2) s += `<path class="ilg-koridor" d="M${kor.map((k) => `${f1(x(k.t))} ${f1(y(k.ust))}`).join('L')}L${kor.map((k) => `${f1(x(k.t))} ${f1(y(k.alt))}`).reverse().join('L')}Z"/>`;
  // Hedef çizgisi
  if (hedefVar) s += `<line class="ilg-hedef" x1="0" x2="${f1(x1 + 6)}" y1="${f1(y(hedef))}" y2="${f1(y(hedef))}"/>`;
  // Trend dolgusu ve çizgisi
  const TP = TR.map((p) => [x(p.t), y(p.y)]);
  if (TP.length >= 2) {
    const yol = monotonYol(TP);
    s += `<path class="ilg-alan" d="${yol}L${f1(TP.at(-1)[0])} ${alt}L${f1(TP[0][0])} ${alt}Z" fill="url(#${dol})"/>`;
  }
  // Günlük tartılar: küçük, soluk; çoksa daha küçük
  const r = N.length > 60 ? 1.6 : N.length > 30 ? 2 : 2.6;
  N.forEach((p, i) => { s += `<circle class="ilg-tarti" data-i="${i}" cx="${f1(x(p.t))}" cy="${f1(y(p.y))}" r="${r}" style="--i:${Math.min(i, 40)}"/>`; });
  if (TP.length >= 2) s += `<path class="ilg-trend" pathLength="1" d="${monotonYol(TP)}"/>`;
  s += '</g>';
  if (hedefVar) {
    const hy = y(hedef), yukari = hy - 6 > ust + 8;
    s += `<text class="ilg-hedef-yazi" x="6" y="${f1(yukari ? hy - 6 : hy + 14)}">Hedef ${esc(sayiYaz(hedef, 1))} kg</text>`;
  }
  // Son trend: halkalı nokta ve eksende hap
  if (sonTrend) {
    const sx = x(sonTrend.t), sy = hapY;
    s += `<g class="ilg-son"><circle class="ilg-son-hale" cx="${f1(sx)}" cy="${f1(sy)}" r="9"/><circle class="ilg-son-nokta" cx="${f1(sx)}" cy="${f1(sy)}" r="4.5"/></g>`;
    const yazi = sayiYaz(sonTrend.y, 1), w = Math.ceil(yaziGenisligi(yazi, 12, 700)) + 14;
    const hy = Math.max(ust, Math.min(alt - 20, sy - 10));
    s += `<g class="ilg-hap" transform="translate(${f1(W - w)} ${f1(hy)})"><rect width="${w}" height="20" rx="10"/><text x="${f1(w / 2)}" y="14" text-anchor="middle">${esc(yazi)}</text></g>`;
  }
  // X etiketleri
  const orta = (() => { const d = new Date((g0 + Math.round(gTop / 2)) * 864e5); return d.toISOString().slice(0, 10); })();
  s += xEtiketleri([tarihYaz(bas, true), tarihYaz(orta, true), sonEtiket || tarihYaz(bit, true)], x0, x1 + 6, H - 6);
  // Dokunma: her tartı bir sütun (grafikBagla seçimde değeri kartın başına yazar, "trend …" alt satıra)
  const trAt = new Map(TR.map((p) => [p.t, p.y]));
  s += N.map((p, i) => {
    const sol = i ? (x(N[i - 1].t) + x(p.t)) / 2 : 0, sag = i < N.length - 1 ? (x(p.t) + x(N[i + 1].t)) / 2 : x1 + 6;
    const tr = trAt.get(p.t);
    return `<rect class="g-isabet" data-i="${i}" data-x="${f1(x(p.t))}" data-y="${f1(y(p.y))}" data-etiket="${esc(gunEtiketi(p.t))}" data-deger="${esc(`${sayiYaz(p.y, 1)} kg`)}" data-durum="${tr != null ? esc(`trend ${sayiYaz(tr, 1)} kg`) : ''}" x="${f1(sol)}" y="${ust - 10}" width="${f1(Math.max(1, sag - sol))}" height="${alt - ust + 10}"/>`;
  }).join('');
  return s + '</svg>';
}

// Yedi günlük küçük çubuklar ("Bu hafta" kutuları): değer yoksa ince taban, bugün son; aria-hidden (sayı kutuda yazılı)
export function haftaCubuklari(degerler, { genislik = 84, yukseklik = 22 } = {}) {
  const v = degerler.map((d) => (Number.isFinite(d) && d > 0 ? d : 0));
  const mx = Math.max(...v, 1), n = v.length, ara = 3, w = (genislik - ara * (n - 1)) / n;
  return `<svg class="ilg-hafta" width="${genislik}" height="${yukseklik}" viewBox="0 0 ${genislik} ${yukseklik}" preserveAspectRatio="none" aria-hidden="true">${v.map((d, i) => {
    const h = d ? Math.max(3, (d / mx) * yukseklik) : 2;
    return `<rect class="${d ? 'ilg-hc' : 'ilg-hc bos'}" x="${f1(i * (w + ara))}" y="${f1(yukseklik - h)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(Math.min(2, w / 2))}" style="--i:${i}"/>`;
  }).join('')}</svg>`;
}
