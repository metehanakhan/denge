// Denge — bağımlılıksız SVG grafikler.
import { tarihten } from './store.js';
import { ondalik, sayi, tarihYaz, bosDurum } from './ui.js';

function guzelAralik(min, max, adet = 4) {
  const aralik = max - min || 1;
  const kaba = aralik / adet;
  const us = 10 ** Math.floor(Math.log10(kaba));
  const adim = [1, 2, 2.5, 5, 10].map((k) => k * us).find((k) => k >= kaba) || us * 10;
  const bas = Math.floor(min / adim) * adim;
  const son = Math.ceil(max / adim) * adim;
  const cizgiler = [];
  for (let v = bas; v <= son + adim / 2; v += adim) cizgiler.push(+v.toFixed(6));
  return { bas, son, cizgiler };
}

// noktalar: [{t:'YYYY-MM-DD', y, trend?}]  hedef: sayı
// bitis: eksenin sağ ucu (bugün; gelecek gün çizilmez). tekNot: tek nokta varken altta gösterilen cümle.
export function cizgiGrafik({ noktalar, hedef = null, birim = 'kg', yukseklik = 220, trendVar = true, bos = 'Henüz veri yok', genislik = 640, ikinci = null, sinirlar = [], bitis = null, tekNot = '' }) {
  if (!noktalar.length) return `<div class="grafik-bos">${bosDurum({ cizim: birim === 'kg' ? 'terazi' : 'mezura', metin: bos })}</div>`;
  const W = Math.max(280, genislik), H = yukseklik, sol = 44, sag = 14, ust = 14, alt = 28;
  if (noktalar.length === 1 && !ikinci?.length) return tekNokta({ n: noktalar[0], hedef, birim, W, H, sol, sag, ust, alt, tekNot });
  const GUN = 86400000;
  const t1 = Math.max(tarihten(noktalar[noktalar.length - 1].t).getTime(), bitis ? tarihten(bitis).getTime() : 0);
  // Eksen en az bir hafta; kısa veride geriye (geçmişe) uzar, geleceğe değil
  const t0 = Math.min(tarihten(noktalar[0].t).getTime(), t1 - GUN * 6);
  const degerler = noktalar.flatMap((n) => [n.y, n.trend].filter((v) => v != null));
  // Hedef verinin çok uzağındaysa ekseni ezmesin: çizgi yerine altta "Hedef … ↓" etiketi
  const vMin = Math.min(...degerler), vMax = Math.max(...degerler);
  const hedefYakin = hedef != null && hedef >= vMin - Math.max(3, (vMax - vMin) * 0.6) && hedef <= vMax + Math.max(3, (vMax - vMin) * 0.6);
  if (hedefYakin) degerler.push(hedef);
  if (ikinci) degerler.push(...ikinci.map((n) => n.y));
  for (const v of sinirlar) degerler.push(v.y);
  let min = Math.min(...degerler), max = Math.max(...degerler);
  const pay = Math.max(0.5, (max - min) * 0.08);
  const ol = guzelAralik(min - pay, max + pay);
  const x = (t) => sol + ((tarihten(t).getTime() - t0) / (t1 - t0)) * (W - sol - sag);
  const y = (v) => ust + (1 - (v - ol.bas) / (ol.son - ol.bas)) * (H - ust - alt);

  const izgara = ol.cizgiler.map((v) => `<line x1="${sol}" x2="${W - sag}" y1="${y(v)}" y2="${y(v)}" class="g-izgara"/>
    <text x="${sol - 8}" y="${y(v) + 4}" class="g-etiket" text-anchor="end">${ondalik(v)}</text>`).join('');

  // x ekseni: 3-5 tarih etiketi
  const gunSay = (t1 - t0) / 86400000;
  const etiketSay = Math.min(W < 420 ? 3 : 5, Math.max(2, Math.round(gunSay / 7)));
  let xEt = '';
  for (let i = 0; i < etiketSay; i++) {
    const tt = new Date(t0 + ((t1 - t0) * i) / (etiketSay - 1));
    const a = `${tt.getFullYear()}-${String(tt.getMonth() + 1).padStart(2, '0')}-${String(tt.getDate()).padStart(2, '0')}`;
    xEt += `<text x="${x(a)}" y="${H - 8}" class="g-etiket" text-anchor="${i === 0 ? 'start' : i === etiketSay - 1 ? 'end' : 'middle'}">${tarihYaz(a, true)}</text>`;
  }

  const hedefCizgi = hedef != null && !hedefYakin ? `<text x="${W - sag - 4}" y="${H - alt - 6}" class="g-etiket g-hedef-yazi" text-anchor="end">Hedef ${ondalik(hedef)} ${birim} ${hedef < vMin ? '↓' : '↑'}</text>`
    : hedef != null ? `<line x1="${sol}" x2="${W - sag}" y1="${y(hedef)}" y2="${y(hedef)}" class="g-hedef"/>
    <text x="${W - sag - 4}" y="${y(hedef) - 6}" class="g-etiket g-hedef-yazi" text-anchor="end">Hedef ${ondalik(hedef)} ${birim}</text>` : '';

  const trendYol = trendVar && noktalar.some((n) => n.trend != null)
    ? `<path class="g-trend" d="${noktalar.filter((n) => n.trend != null).map((n, i) => `${i ? 'L' : 'M'}${x(n.t).toFixed(1)},${y(n.trend).toFixed(1)}`).join('')}"/>`
    : '';
  const hamYol = !trendVar && noktalar.length > 1
    ? `<path class="g-trend" d="${noktalar.map((n, i) => `${i ? 'L' : 'M'}${x(n.t).toFixed(1)},${y(n.y).toFixed(1)}`).join('')}"/>`
    : '';
  const alan = trendVar && noktalar.length > 1
    ? `<path class="g-alan" d="M${x(noktalar[0].t)},${H - alt} ${noktalar.map((n) => `L${x(n.t).toFixed(1)},${y(n.trend ?? n.y).toFixed(1)}`).join(' ')} L${x(noktalar[noktalar.length - 1].t)},${H - alt}Z"/>`
    : '';
  const yogun = noktalar.length > 60;
  // İkinci seri (ör. tansiyonun küçük değeri) ve yatay referans çizgileri (ör. 140, 90).
  const sinirCizgi = sinirlar.map((v) => `<line x1="${sol}" x2="${W - sag}" y1="${y(v.y)}" y2="${y(v.y)}" class="g-sinir"/><text x="${W - sag - 4}" y="${y(v.y) - 5}" class="g-etiket g-sinir-yazi" text-anchor="end">${v.ad}</text>`).join('');
  const ikinciYol = ikinci && ikinci.length ? `<path class="g-trend g-ikinci" d="${ikinci.map((n, i) => `${i ? 'L' : 'M'}${x(n.t).toFixed(1)},${y(n.y).toFixed(1)}`).join('')}"/>${ikinci.map((n) => `<circle cx="${x(n.t).toFixed(1)}" cy="${y(n.y).toFixed(1)}" r="3" class="g-nokta g-ikinci-nokta"/>`).join('')}` : '';
  const nokta = noktalar.map((n) => `<circle cx="${x(n.t).toFixed(1)}" cy="${y(n.y).toFixed(1)}" r="${yogun ? 2 : 3.5}" class="g-nokta"><title>${tarihYaz(n.t)}: ${ondalik(n.y)} ${birim}</title></circle>`).join('');

  return `<svg class="grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik">
    ${izgara}${sinirCizgi}${hedefCizgi}${alan}${hamYol}${trendYol}${nokta}${ikinciYol}${xEt}</svg>`;
}

// Tek ölçüm: nokta ortada, dar eksen (±2), altında ne zaman trend oluşacağı.
function tekNokta({ n, hedef, birim, W, H, sol, sag, ust, alt, tekNot }) {
  const ol = guzelAralik(n.y - 2, n.y + 2, 4);
  const y = (v) => ust + (1 - (v - ol.bas) / (ol.son - ol.bas)) * (H - ust - alt);
  const cx = sol + (W - sol - sag) / 2;
  const izgara = ol.cizgiler.map((v) => `<line x1="${sol}" x2="${W - sag}" y1="${y(v)}" y2="${y(v)}" class="g-izgara"/>
    <text x="${sol - 8}" y="${y(v) + 4}" class="g-etiket" text-anchor="end">${ondalik(v)}</text>`).join('');
  const hedefYazi = hedef != null ? `<text x="${W - sag - 4}" y="${H - alt - 6}" class="g-etiket g-hedef-yazi" text-anchor="end">Hedef ${ondalik(hedef)} ${birim} ${hedef < n.y ? '↓' : '↑'}</text>` : '';
  return `<svg class="grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tek ölçüm: ${ondalik(n.y)} ${birim}">
    ${izgara}${hedefYazi}
    <circle cx="${cx}" cy="${y(n.y)}" r="14" class="g-hale"/>
    <circle cx="${cx}" cy="${y(n.y)}" r="5" class="g-nokta g-nokta-tek"/>
    <text x="${cx}" y="${y(n.y) - 20}" class="g-etiket g-tek-deger" text-anchor="middle">${ondalik(n.y)} ${birim}</text>
    <text x="${cx}" y="${H - 8}" class="g-etiket" text-anchor="middle">${tarihYaz(n.t, true)}</text></svg>
    ${tekNot ? `<p class="grafik-not">${tekNot}</p>` : ''}`;
}

// Günlük kalori çubukları ve hedef çizgisi.
export function cubukGrafik({ gunler, hedef, yukseklik = 180, genislik = 640 }) {
  const W = Math.max(280, genislik), H = yukseklik, sol = 44, sag = 10, ust = 12, alt = 26;
  const max = Math.max(hedef * 1.25, ...gunler.map((g) => g.k));
  const ol = guzelAralik(0, max, 4);
  const y = (v) => ust + (1 - v / ol.son) * (H - ust - alt);
  const kolon = (W - sol - sag) / gunler.length;
  const izgara = ol.cizgiler.map((v) => `<line x1="${sol}" x2="${W - sag}" y1="${y(v)}" y2="${y(v)}" class="g-izgara"/><text x="${sol - 8}" y="${y(v) + 4}" class="g-etiket" text-anchor="end">${sayi(v)}</text>`).join('');
  const cubuklar = gunler.map((g, i) => {
    const h = Math.max(0, y(0) - y(g.k));
    const sinif = g.k === 0 ? 'bos' : g.tahmini ? 'tahmini' : g.k > hedef * 1.05 ? 'asim' : 'normal';
    const cx = sol + i * kolon;
    const etiket = gunler.length <= (W < 420 ? 7 : 14) || i % Math.ceil(gunler.length / (W < 420 ? 6 : 10)) === 0
      ? `<text x="${cx + kolon / 2}" y="${H - 8}" class="g-etiket" text-anchor="middle">${g.etiket}</text>` : '';
    return `<rect x="${(cx + kolon * 0.18).toFixed(1)}" y="${y(g.k).toFixed(1)}" width="${(kolon * 0.64).toFixed(1)}" height="${h.toFixed(1)}" rx="4" class="g-cubuk ${sinif}"><title>${g.baslik}: ${sayi(g.k)} kcal</title></rect>${etiket}`;
  }).join('');
  return `<svg class="grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="Günlük kalori">
    ${izgara}${cubuklar}<line x1="${sol}" x2="${W - sag}" y1="${y(hedef)}" y2="${y(hedef)}" class="g-hedef"/></svg>`;
}

// Kart içi küçük eğri.
export function kucukEgri(degerler, { genislik = 120, yukseklik = 36 } = {}) {
  if (degerler.length < 2) return '';
  const min = Math.min(...degerler), max = Math.max(...degerler);
  const r = max - min || 1;
  const d = degerler.map((v, i) => `${i ? 'L' : 'M'}${((i / (degerler.length - 1)) * (genislik - 4) + 2).toFixed(1)},${(2 + (1 - (v - min) / r) * (yukseklik - 4)).toFixed(1)}`).join('');
  return `<svg class="kucuk-egri" viewBox="0 0 ${genislik} ${yukseklik}" width="${genislik}" height="${yukseklik}" aria-hidden="true"><path d="${d}"/></svg>`;
}
