// 119/ilerleme: İlerleme'nin kilo grafiği ve küçük haftalık çizimleri. Ortak "Bölge" bileşenlerine (js/charts.js)
// dokunmaz; yalnız onların etkileşimini (grafikBagla: dokununca değer, klavye, "Değerler" tablosu) kullanır.
// Grafik dili (telefonda okunurluk önce):
// - Trend kalın, kilo renginde (--mezura) ve altında solan dolgu; günlük tartılar noktalarıyla ince bir çizgi (durum rengi yok).
//   Kartın büyük sayısı son tartı olduğundan halkalı nokta ve eksendeki hap da son tartıdadır (22 Aralık: ikisi trenddeydi,
//   başlıkta 106,5 yazarken grafikte 107,9 vurgulanıyordu).
// - Modelin beklediği yol yalnız soluk bir bant; kenar çizgisi yok.
// - Y ekseni sağda, en çok 4 yuvarlak işaret (0,5 / 1 / 2 / 5 / 10 kg adımı); son tartı eksende koyu hap;
//   hapla çakışan işaret yazısı düşer.
// - Hedef kilo görünen aralığa yakınsa (bir adım içinde) kesikli hedef çizgisi ve "Hedef" yazısı; uzaksa eksen bozulmaz.
// - Giriş: trend çizgisi soldan sağa çizilir, dolgu ve noktalar belirir (grafikBagla .g-acilis ekler; hareket azaltmada yok).
import { sayiYaz, monotonYol, yaziGenisligi, gunEtiketi } from './charts.js';
import { tarihYaz, esc } from './ui.js';

const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
const gunNo = (t) => Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)) / 864e5;
let no = 0;

// Yuvarlak eksen: [mn, mx] aralığını kapsayan, en çok `enCok` aralıklı (enCok + 1 işaret) güzel adım
export function yuvarlakEksen(mn, mx, enCok = 3, ADIM = [0.5, 1, 2, 5, 10, 20, 50]) {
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
  const sonT = N.at(-1), sonY = y(sonT.y);
  const hapUst = Math.max(ust, Math.min(alt - 20, sonY - 10)), hapY = hapUst + 10;
  for (const v of e.isaretler) {
    const yy = y(v);
    s += `<line class="ilg-izgara" x1="0" x2="${f1(x1 + 6)}" y1="${f1(yy)}" y2="${f1(yy)}"/>`;
    if (Math.abs(yy - hapY) > 16) s += `<text class="ilg-y" x="${W - 2}" y="${f1(yy + 4)}" text-anchor="end">${esc(sayiYaz(v, e.adim < 1 ? 1 : 0))}</text>`;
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
  if (N.length >= 2) s += `<path class="ilg-tarti-cizgi" d="M${N.map((p) => `${f1(x(p.t))} ${f1(y(p.y))}`).join('L')}"/>`;
  const r = N.length > 60 ? 1.6 : N.length > 30 ? 2 : 2.6;
  N.forEach((p, i) => { s += `<circle class="ilg-tarti" data-i="${i}" cx="${f1(x(p.t))}" cy="${f1(y(p.y))}" r="${r}" style="--i:${Math.min(i, 40)}"/>`; });
  if (TP.length >= 2) s += `<path class="ilg-trend" pathLength="1" d="${monotonYol(TP)}"/>`;
  s += '</g>';
  if (hedefVar) {
    const hy = y(hedef), yukari = hy - 6 > ust + 8;
    s += `<text class="ilg-hedef-yazi" x="6" y="${f1(yukari ? hy - 6 : hy + 14)}">Hedef ${esc(sayiYaz(hedef, 1))} kg</text>`;
  }
  // Son tartı: halkalı nokta ve eksende hap (kartın büyük sayısıyla aynı değer)
  const sx = x(sonT.t);
  s += `<g class="ilg-son"><circle class="ilg-son-hale" cx="${f1(sx)}" cy="${f1(sonY)}" r="9"/><circle class="ilg-son-nokta" cx="${f1(sx)}" cy="${f1(sonY)}" r="4.5"/></g>`;
  const yazi = sayiYaz(sonT.y, 1), w = Math.ceil(yaziGenisligi(yazi, 12, 700)) + 14;
  s += `<g class="ilg-hap" transform="translate(${f1(W - w)} ${f1(hapUst)})"><rect width="${w}" height="20" rx="10"/><text x="${f1(w / 2)}" y="14" text-anchor="middle">${esc(yazi)}</text></g>`;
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

/**
 * Günlük kalori çubukları (İlerleme > Beslenme): pencere boyunca her gün bir yuva; kayıtlı gün yuvarlak uçlu çubuk, kayıtsız
 * gün tabanda kısa çizgi. Arkada hedef aralığı bandı, kenarları sağda yazılı. Çubuk rengi bölgeden (altında mor, hedefte
 * yeşil, üstünde turuncu; kırmızı yok); tekRenk verilirse (öğrenme haftası, kayıt modu) tek renk ve bant soluk.
 * gunler: [{ t, y }]  bas / bit: pencerenin ilk ve son günü  bant: { alt, ust } | null
 */
export function kaloriCubuklari({ gunler = [], bas, bit, bant = null, tekRenk = null, soluBant = false, durumAdlari = { alt: 'Hedefin altında', aralik: 'Hedefte', ust: 'Hedefin üstünde' },
  sonEtiket = 'Dün', genislik = 328, yukseklik = 190, etiket = 'Kalori', bos = 'İki günlük kayıttan sonra çubuklar burada belirir.' } = {}) {
  const N = gunler.filter((p) => Number.isFinite(p.y));
  if (N.length < 2) return `<div class="g-az ilg-bos" style="min-height:120px"><span class="g-az-bant" aria-hidden="true"></span><p>${esc(bos)}</p></div>`;
  const W = Math.max(220, Math.round(genislik)), H = yukseklik;
  const SAG = 42, x0 = 0, x1 = W - SAG, ust = 14, alt = H - 24;
  const g0 = gunNo(bas), n = Math.max(1, gunNo(bit) - g0 + 1);
  const yuva = (x1 - x0) / n, cw = Math.max(4, Math.min(10, yuva * 0.42));
  const xm = (t) => x0 + (gunNo(t) - g0 + 0.5) * yuva;
  const tavan = Math.max(...N.map((p) => p.y), bant?.ust || 0) * 1.08 || 1;
  const y = (v) => alt - (Math.max(0, v) / tavan) * (alt - ust);
  const bolgeOf = (v) => (!bant || tekRenk ? 'tek' : v < bant.alt ? 'alt' : v > bant.ust ? 'ust' : 'aralik');
  let s = `<svg class="g-svg ilg ilg-kalori" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(etiket)}" tabindex="0" data-g-etkilesim>`;
  s += `<line class="ilg-izgara" x1="0" x2="${f1(x1)}" y1="${alt}" y2="${alt}"/>`;
  if (bant) {
    s += `<rect class="ilg-bant${soluBant ? ' soluk' : ''}" x="0" y="${f1(y(bant.ust))}" width="${f1(x1)}" height="${f1(Math.max(2, y(bant.alt) - y(bant.ust)))}" rx="6"/>`;
    const ya = y(bant.alt), yu = y(bant.ust), ayri = ya - yu >= 14;
    s += `<text class="ilg-y" x="${W - 2}" y="${f1(ayri ? yu + 4 : yu - 2)}" text-anchor="end">${esc(sayiYaz(bant.ust))}</text>`;
    s += `<text class="ilg-y" x="${W - 2}" y="${f1(ayri ? ya + 4 : ya + 12)}" text-anchor="end">${esc(sayiYaz(bant.alt))}</text>`;
  }
  const varMi = new Map(N.map((p) => [p.t, p]));
  let i = 0;
  for (let k = 0; k < n; k++) {
    const t = new Date((g0 + k) * 864e5).toISOString().slice(0, 10), cx = x0 + (k + 0.5) * yuva;
    const v = varMi.get(t)?.y;
    if (v == null) { s += `<line class="ilg-kc-bos" x1="${f1(cx - cw / 2)}" x2="${f1(cx + cw / 2)}" y1="${alt}" y2="${alt}"/>`; continue; }
    const yy = y(v), b = bolgeOf(v - (varMi.get(t).fark || 0)); // fark: günün hedefi bandınkinden ne kadar ayrı (Y8b)
    s += `<rect class="ilg-kc ilg-kc-${b}" x="${f1(cx - cw / 2)}" y="${f1(Math.min(yy, alt - cw))}" width="${f1(cw)}" height="${f1(Math.max(cw, alt - yy))}" rx="${f1(cw / 2)}" style="${tekRenk ? `fill:${tekRenk};` : ''}--i:${i++}"/>`;
  }
  const orta = new Date((g0 + Math.floor(n / 2)) * 864e5).toISOString().slice(0, 10);
  s += xEtiketleri([tarihYaz(bas, true), tarihYaz(orta, true), sonEtiket || tarihYaz(bit, true)], x0, x1, H - 6);
  s += N.map((p, j) => {
    const cx = xm(p.t), sol = j ? (xm(N[j - 1].t) + cx) / 2 : 0, sag = j < N.length - 1 ? (cx + xm(N[j + 1].t)) / 2 : x1;
    const b = bolgeOf(p.y - (p.fark || 0));
    return `<rect class="g-isabet" data-i="${j}" data-x="${f1(cx)}" data-y="${f1(y(p.y))}" data-etiket="${esc(gunEtiketi(p.t))}" data-deger="${esc(`${sayiYaz(p.y)} kcal`)}" data-durum="${b === 'tek' ? '' : esc(durumAdlari[b])}" x="${f1(sol)}" y="${ust - 10}" width="${f1(Math.max(1, sag - sol))}" height="${alt - ust + 10}"/>`;
  }).join('');
  return s + '</svg>';
}

/**
 * Haftalık harcama çizgisi (Y-04, İlerleme > Kilo > "Gerçek harcaman"): hafta başına bir nokta, doğrusal parçalar.
 * noktalar: [{ t, y, sd }] (calc.js harcamaHaftalari). Eksen en az 200 kcal genişliğinde: küçük oynamalar büyük görünmez.
 * Son değer kartın başında yazılı; dokununca haftanın değeri ve payı balonda (grafikBagla).
 */
export function harcamaCizgisi({ noktalar = [], genislik = 328, yukseklik = 128 } = {}) {
  const N = noktalar.filter((p) => Number.isFinite(p.y));
  if (N.length < 2) return '';
  const W = Math.max(220, Math.round(genislik)), H = yukseklik, SAG = 44, x0 = 6, x1 = W - SAG - 8, ust = 12, alt = H - 26;
  const mn = Math.min(...N.map((p) => p.y)), mx = Math.max(...N.map((p) => p.y)), pay = Math.max(0, 200 - (mx - mn)) / 2;
  const e = yuvarlakEksen(mn - pay, mx + pay, 2, [100, 250, 500, 1000]);
  const x = (i) => x0 + (i / (N.length - 1)) * (x1 - x0), y = (v) => alt - ((v - e.alt) / (e.ust - e.alt || 1)) * (alt - ust);
  const P = N.map((p, i) => [x(i), y(p.y)]);
  const kcal = (v) => `${sayiYaz(v)} kcal`;
  let s = `<svg class="g-svg ilg hrc" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`Haftalık harcama, son ${N.length} hafta: ilk ${kcal(N[0].y)}, şimdi ${kcal(N.at(-1).y)}`)}" tabindex="0" data-g-etkilesim>`;
  for (const v of e.isaretler) s += `<line class="ilg-izgara" x1="0" x2="${f1(x1 + 6)}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text class="ilg-y" x="${W - 2}" y="${f1(y(v) + 4)}" text-anchor="end">${esc(sayiYaz(v))}</text>`;
  s += `<path class="hrc-cizgi" d="M${P.map((p) => p.map(f1).join(' ')).join('L')}"/>`;
  P.forEach(([px, py], i) => { s += `<circle class="hrc-nokta${i === P.length - 1 ? ' son' : ''}" cx="${f1(px)}" cy="${f1(py)}" r="${i === P.length - 1 ? 5 : 3.2}"/>`; });
  s += xEtiketleri([tarihYaz(N[0].t, true), '', 'Bugün'], 0, x1 + 6, H - 6);
  s += N.map((p, i) => {
    const sol = i ? (P[i - 1][0] + P[i][0]) / 2 : 0, sag = i < N.length - 1 ? (P[i][0] + P[i + 1][0]) / 2 : x1 + 6;
    return `<rect class="g-isabet" data-i="${i}" data-x="${f1(P[i][0])}" data-y="${f1(P[i][1])}" data-etiket="${esc(gunEtiketi(p.t))}" data-deger="${esc(kcal(p.y))}" data-durum="${p.sd ? `± ${sayiYaz(p.sd)} kcal` : ''}" x="${f1(sol)}" y="2" width="${f1(Math.max(1, sag - sol))}" height="${alt}"/>`;
  }).join('');
  return s + '</svg>';
}

/**
 * İniş çizgisi (İlerleme sahnesi): son 30 günün kilo trendi sahnenin ufku olur. Çizginin altı sayfanın zemin rengidir,
 * böylece sahne eğrinin biçiminde biter. Günlük tartılar soluk nokta, son tartı halkalı. genislik: kenardan kenara.
 */
export function inisCizgisi({ noktalar = [], yAralik = null, genislik = 412, yukseklik = 128, etiket = '' } = {}) {
  const N = noktalar.filter((p) => Number.isFinite(p.trend));
  if (N.length < 2) return '';
  const W = Math.round(genislik), H = yukseklik, sag = 34, ust = 14, alt = H - 22;
  const v = N.flatMap((p) => [p.trend, p.kg]), [mn, mx] = yAralik || [Math.min(...v), Math.max(...v)];
  const g0 = gunNo(N[0].t), top = Math.max(1, gunNo(N.at(-1).t) - g0);
  const x = (t) => ((gunNo(t) - g0) / top) * (W - sag), y = (d) => alt - ((Math.max(mn, Math.min(mx, d)) - mn) / (mx - mn || 1)) * (alt - ust);
  const P = N.map((p) => [x(p.t), y(p.trend)]), son = P.at(-1), yol = `${monotonYol(P)}L${W} ${f1(son[1])}`;
  return `<svg class="inis" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(etiket)}"><path class="inis-zemin" d="${yol}V${H + 2}H0Z"/>${N.map((p) => (Number.isFinite(p.kg) ? `<circle class="inis-tarti" cx="${f1(x(p.t))}" cy="${f1(y(p.kg))}" r="2"/>` : '')).join('')}<path class="inis-cizgi" pathLength="1" d="${yol}"/><circle class="inis-son" cx="${f1(son[0])}" cy="${f1(son[1])}" r="8"/></svg>`;
}

