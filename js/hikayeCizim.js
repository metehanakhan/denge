// Hikâye kartlarının çizimleri (Prompt A): tek tutarlı stil — düz renk, yuvarlak köşe, tema renkleri (sınıflarla;
// SVG'nin fill="var(--x)" özniteliği değişken çözmez). Hareket ölçülü: halka dolar (hk-dol), öğeler sırayla belirir
// (hk-belir, --g gecikme), hafif süzülme (hk-yuz). Animasyonları azalt açıkken hepsi son hâlinde durur (css/app.css).
// Emoji yok. Her işlev bir SVG (ya da resim) dizesi döndürür.
import { sayi } from './ui.js';

const S = (ic, { vb = '0 0 300 240', alt = '' } = {}) =>
  `<svg class="hk-svg" viewBox="${vb}" aria-hidden="true">${ic}${alt ? `<text class="hk-alt" x="${vb.split(' ')[2] / 2}" y="${+vb.split(' ')[3] - 8}" text-anchor="middle">${alt}</text>` : ''}</svg>`;
const B = (g = 0, sinif = '') => `class="hk-belir${sinif ? ' ' + sinif : ''}" style="--g:${g}s"`;
const yazi = (x, y, t, { sinif = 'hk-yazi', boy = 16, agirlik = 800, hiza = 'middle' } = {}) =>
  `<text class="${sinif}" x="${x}" y="${y}" text-anchor="${hiza}" font-size="${boy}" font-weight="${agirlik}">${t}</text>`;
// Büyük sayı + birim aynı satırda (birim kuralı): "1.950 kcal" → 1.950 büyük, kcal küçük ve soluk
const SAYI_BIRIM = /^([~≈+−-]?[\d.,]+)\s+(\S.*)$/;
const sayiYazi = (x, y, t, { sinif = 'hk-yazi', boy = 34 } = {}) => {
  const m = SAYI_BIRIM.exec(t);
  if (!m) return yazi(x, y, t, { sinif, boy });
  return `<text class="${sinif}" x="${x}" y="${y}" text-anchor="middle" font-size="${boy}" font-weight="800">${m[1]}<tspan class="hk-birim" font-size="${Math.round(boy * 0.45)}" font-weight="650" dx="4">${m[2]}</tspan></text>`;
};
const RENK = { v: 'hk-v', v2: 'hk-v2', i: 'hk-i', k: 'hk-k', y: 'hk-y', s: 'hk-s', p: 'hk-p', z: 'hk-z', u: 'hk-u' };

// Halka: oran dolar, ortada büyük sayı ve alt yazı
export function halka(oran, renk = 'v', buyuk = '', kucuk = '') {
  const c = 2 * Math.PI * 70;
  const o = Math.max(0, Math.min(1, oran || 0));
  return S(`<circle class="hk-iz" cx="150" cy="112" r="70" fill="none" stroke-width="18"/>
    <circle class="hk-dol hk-c${renk}" style="--uz:${c.toFixed(1)};--son:${(c * (1 - o)).toFixed(1)}" cx="150" cy="112" r="70" fill="none" stroke-width="18" stroke-linecap="round" transform="rotate(-90 150 112)"/>
    ${sayiYazi(150, 116, buyuk, { boy: buyuk.replace(SAYI_BIRIM, '$1').length > 6 ? 28 : 34 })}${kucuk ? yazi(150, 142, kucuk, { sinif: 'hk-soluk', boy: 14, agirlik: 600 }) : ''}`);
}

// Yakıt deposu: vücudun enerji deposu
export function yakit(oran = 0.6, alt = 'vücudunun yakıt deposu') {
  const h = 116 * oran;
  return S(`<g class="hk-yuz"><rect class="hk-p" x="95" y="34" width="110" height="168" rx="18"/><rect class="hk-z" x="108" y="52" width="84" height="122" rx="10"/>
    <rect class="hk-v hk-belir" style="--g:.2s" x="114" y="${168 - h}" width="72" height="${h}" rx="6"/><rect class="hk-u" x="130" y="22" width="40" height="18" rx="6"/></g>`, { alt });
}

// Giren ve harcanan: iki daire (harcanan büyük → kilo verirsin)
export function girenHarcanan(giren = 'GİREN', harcanan = 'HARCANAN', girenBuyuk = false) {
  const [rg, rh] = girenBuyuk ? [54, 40] : [40, 54];
  return S(`<circle class="hk-p2" cx="150" cy="116" r="96"/>
    <g ${B(0)}><circle class="hk-v" cx="${girenBuyuk ? 124 : 110}" cy="90" r="${rg}"/>${yazi(girenBuyuk ? 124 : 110, 95, giren, { sinif: 'hk-koyu', boy: 14 })}</g>
    <g ${B(0.4)}><circle class="hk-i" cx="${girenBuyuk ? 196 : 184}" cy="142" r="${rh}"/>${yazi(girenBuyuk ? 196 : 184, 147, harcanan, { sinif: 'hk-koyu', boy: 14 })}</g>`);
}

// Tabak: dilimler [{ oran, renk, ad }]
export function tabak(dilimler = [{ oran: 0.5, renk: 'i', ad: 'sebze' }, { oran: 0.25, renk: 'v', ad: 'protein' }, { oran: 0.25, renk: 'k', ad: 'tahıl' }]) {
  let a0 = -Math.PI / 2, ic = '';
  dilimler.forEach((d, n) => {
    const a1 = a0 + d.oran * 2 * Math.PI;
    const p = (a, r) => `${(150 + Math.cos(a) * r).toFixed(1)} ${(118 + Math.sin(a) * r).toFixed(1)}`;
    const orta = (a0 + a1) / 2;
    ic += `<g ${B(n * 0.3)}><path class="${RENK[d.renk]}" d="M150 118 L${p(a0, 78)} A78 78 0 ${d.oran > 0.5 ? 1 : 0} 1 ${p(a1, 78)} Z"/>
      ${yazi(+(150 + Math.cos(orta) * 46).toFixed(1), +(122 + Math.sin(orta) * 46).toFixed(1), d.ad, { sinif: 'hk-koyu', boy: 14 })}</g>`;
    a0 = a1;
  });
  return S(`<circle class="hk-p" cx="150" cy="118" r="98"/><circle class="hk-z" cx="150" cy="118" r="84"/>${ic}`);
}

// El ölçüsü
export function el(tip = 'avuc-ici') {
  const sekil = {
    'avuc-ici': '<g class="hk-p"><rect x="104" y="104" width="94" height="96" rx="30"/><rect x="106" y="44" width="19" height="76" rx="9.5"/><rect x="128" y="34" width="19" height="84" rx="9.5"/><rect x="150" y="38" width="19" height="80" rx="9.5"/><rect x="172" y="52" width="18" height="68" rx="9"/><rect x="66" y="118" width="58" height="22" rx="11" transform="rotate(-38 95 129)"/></g><rect class="hk-v hk-belir" style="--g:.3s" x="116" y="120" width="70" height="62" rx="20"/>',
    yumruk: '<rect class="hk-p" x="100" y="78" width="100" height="92" rx="34"/><g class="hk-u"><rect x="108" y="74" width="22" height="34" rx="11"/><rect x="132" y="70" width="22" height="34" rx="11"/><rect x="156" y="72" width="22" height="34" rx="11"/></g><circle class="hk-k hk-belir" style="--g:.3s" cx="150" cy="128" r="26"/>',
    avuc: '<path class="hk-p" d="M86 110 Q150 200 214 110 L200 104 Q150 168 100 104Z"/><g class="hk-belir" style="--g:.3s"><circle class="hk-y" cx="130" cy="114" r="9"/><circle class="hk-y" cx="150" cy="120" r="9"/><circle class="hk-y" cx="170" cy="114" r="9"/><circle class="hk-y" cx="140" cy="104" r="8"/><circle class="hk-y" cx="160" cy="104" r="8"/></g>',
    basparmak: '<g class="hk-p"><rect x="104" y="112" width="96" height="84" rx="30"/><rect x="118" y="40" width="34" height="96" rx="17"/></g><g class="hk-u"><rect x="160" y="118" width="40" height="16" rx="8"/><rect x="160" y="140" width="40" height="16" rx="8"/><rect x="160" y="162" width="40" height="16" rx="8"/></g><rect class="hk-y hk-belir" style="--g:.3s" x="123" y="46" width="24" height="34" rx="12"/>',
  }[tip];
  const alt = { 'avuc-ici': 'avuç içi ≈ 100–120 g et, tavuk, balık', yumruk: 'yumruk ≈ 1 su bardağı pilav, makarna', avuc: 'bir avuç ≈ 30 g kuruyemiş', basparmak: 'başparmak ≈ 1 yemek kaşığı yağ' }[tip];
  return S(`<g class="hk-yuz">${sekil}</g>`, { alt });
}

// Tartı: günlük noktalar ve trend çizgisi
export function trend() {
  const n = [[20, 70], [50, 55], [80, 95], [110, 70], [140, 100], [170, 80], [200, 120], [230, 105], [260, 140], [290, 130]];
  return S(`<g class="hk-soluk-d">${n.map(([x, y], i) => `<circle ${B(i * 0.06)} cx="${x}" cy="${y}" r="5"/>`).join('')}</g>
    <path class="hk-dol hk-cv" style="--uz:340;--son:0" d="M20 66 C80 76 140 92 200 108 S 270 128 290 134" fill="none" stroke-width="5" stroke-linecap="round"/>`, { alt: 'noktalar tartıların, çizgi gerçek yön' });
}
export function zigzag() {
  return S(`<polyline class="hk-dol hk-cs" style="--uz:420;--son:0" fill="none" stroke-width="3.5" stroke-linejoin="round" points="20,120 50,90 80,140 110,100 140,130 170,85 200,125 230,95 260,120 290,100"/>`, { alt: 'günlük tartı: inişli çıkışlı' });
}
// Grafik: düşüş, plato ya da tek günlük sıçrama
export function grafik(tip = 'dusus') {
  const yol = { dusus: 'M20 50 C90 70 150 110 290 160', plato: 'M20 50 C80 80 120 110 160 118 L230 120 C260 124 280 140 290 150', sicrama: 'M20 80 L110 100 L140 60 L170 108 L290 130' }[tip];
  const not = { dusus: 'trend aşağı', plato: 'plato: kısa duraklama', sicrama: 'tek günlük sıçrama = su ve tuz' }[tip];
  return S(`<line class="hk-iz-c" x1="20" y1="190" x2="290" y2="190" stroke-width="2"/><path class="hk-dol hk-cv" style="--uz:380;--son:0" d="${yol}" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${tip === 'sicrama' ? `<circle class="hk-s hk-belir" style="--g:1s" cx="140" cy="60" r="10"/>` : ''}${tip === 'plato' ? '<rect class="hk-y hk-belir" style="--g:1s" x="160" y="104" width="70" height="30" rx="10" opacity=".35"/>' : ''}`, { alt: not });
}

// Kişisel projeksiyon (Prompt D): Hall modelinin haftalık yolu, hedef kilo kesikli çizgi
export function projeksiyon(yol, hedefKg, alt = '') {
  if (!yol?.length) return grafik('dusus');
  const ust = yol[0].kg, alti = Math.min(hedefKg, yol.at(-1).kg) - 1;
  const gMax = Math.max(7, yol.at(-1).g);
  const x = (g) => (24 + (g / gMax) * 262).toFixed(1);
  const y = (k) => (36 + ((ust - k) / Math.max(1, ust - alti)) * 150).toFixed(1);
  const d = yol.map((n, i) => `${i ? 'L' : 'M'}${x(n.g)} ${y(n.kg)}`).join(' ');
  const hy = y(hedefKg);
  return S(`<line class="hk-iz-c" x1="24" y1="${hy}" x2="286" y2="${hy}" stroke-width="2" stroke-dasharray="6 6"/>
    ${yazi(286, +hy - 8, `hedef ${ondalikYaz(hedefKg)} kg`, { sinif: 'hk-soluk', boy: 13, agirlik: 650, hiza: 'end' })}
    ${yazi(24, 26, `${ondalikYaz(ust)} kg`, { sinif: 'hk-soluk', boy: 13, agirlik: 650, hiza: 'start' })}
    <path class="hk-dol hk-cv" style="--uz:420;--son:0" d="${d}" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`, { alt });
}
const ondalikYaz = (v) => (Math.round(v * 10) / 10).toLocaleString('tr-TR');

// Banyo tartısı
export function tarti(metin = '') {
  return S(`<g class="hk-yuz"><rect class="hk-p" x="70" y="56" width="160" height="140" rx="30"/><rect class="hk-z" x="104" y="74" width="92" height="40" rx="10"/>
    ${yazi(150, 101, metin, { sinif: 'hk-v-t', boy: 20 })}<rect class="hk-u" x="96" y="150" width="34" height="30" rx="10"/><rect class="hk-u" x="170" y="150" width="34" height="30" rx="10"/></g>`);
}

// Bardaklar: dolu / toplam
export function bardaklar(dolu = 5, toplam = 8) {
  const g = Array.from({ length: toplam }, (_, i) => {
    const x = 28 + (i % 4) * 64, y = i < 4 ? 40 : 128;
    return `<g ${B(i * 0.1)}><path class="hk-p" d="M${x} ${y} h44 l-6 72 h-32 z"/>${i < dolu ? `<path class="hk-s" d="M${x + 5} ${y + 22} h34 l-4 46 h-26 z"/>` : ''}</g>`;
  }).join('');
  return S(g);
}
export const damla = () => S(`<path class="hk-s hk-yuz" d="M150 40 C190 100 210 130 210 160 A60 60 0 0 1 90 160 C90 130 110 100 150 40Z"/><path class="hk-z" d="M128 150 a24 24 0 0 0 24 26" fill="none" stroke-width="6" opacity=".25"/>`);

// Uyku: ay ve yıldızlar
export const uyku = () => S(`<g class="hk-yuz"><circle class="hk-y" cx="150" cy="110" r="62"/><circle class="hk-z" cx="180" cy="92" r="58"/></g>
  <g class="hk-soluk-d"><circle ${B(0.3)} cx="66" cy="60" r="4"/><circle ${B(0.5)} cx="236" cy="170" r="5"/><circle ${B(0.7)} cx="238" cy="54" r="3"/><circle ${B(0.9)} cx="80" cy="176" r="3"/></g>`, { alt: '7–8 saat' });

// Ayakkabı ve ayak izleri
export function adim(metin = '') {
  const iz = [[60, 190], [100, 160], [140, 182], [180, 150], [220, 172]].map(([x, y], i) => `<ellipse ${B(i * 0.15, 'hk-u')} cx="${x}" cy="${y}" rx="11" ry="17"/>`).join('');
  return S(`${iz}<g class="hk-yuz"><path class="hk-v" d="M90 70 h56 l14 28 h46 a16 16 0 0 1 16 16 v10 H90 Z"/><rect class="hk-p" x="90" y="124" width="132" height="10" rx="5"/></g>${metin ? yazi(150, 40, metin, { boy: 24 }) : ''}`);
}

// Mezura (şerit)
export function mezura(metin = '') {
  const cizgi = Array.from({ length: 16 }, (_, i) => `<rect class="hk-koyu-d" x="${46 + i * 13}" y="112" width="2" height="${i % 5 === 0 ? 18 : 10}"/>`).join('');
  return S(`<g class="hk-yuz"><circle class="hk-v" cx="60" cy="124" r="40"/><circle class="hk-z" cx="60" cy="124" r="14"/>
    <rect class="hk-v2 hk-belir" style="--g:.2s" x="60" y="108" width="210" height="32" rx="4"/><g class="hk-belir" style="--g:.4s">${cizgi}</g></g>${metin ? yazi(150, 196, metin, { boy: 22 }) : ''}`);
}

// Liste satırları: [[ad, değer]] (+ eklemek için daire)
export function liste(satirlar, arti = false) {
  const g = satirlar.slice(0, 3).map(([ad, deger], i) => `<g ${B(i * 0.3)}><rect class="hk-p" x="36" y="${40 + i * 62}" width="228" height="52" rx="16"/>
    ${yazi(58, 72 + i * 62, ad, { boy: 16, agirlik: 700, hiza: 'start' })}${yazi(242, 72 + i * 62, deger, { sinif: 'hk-v-t', boy: 16, hiza: 'end' })}</g>`).join('');
  return S(`${g}${arti ? `<g ${B(0.9)}><circle class="hk-v" cx="246" cy="${44 + Math.min(3, satirlar.length) * 62}" r="20"/>${yazi(246, 52 + Math.min(3, satirlar.length) * 62, '+', { sinif: 'hk-koyu', boy: 26 })}</g>` : ''}`);
}

// Besin kabarcıkları: [[ad, renk]]
export function kabarcik(liste) {
  const yer = [[82, 108, 46], [168, 76, 40], [226, 148, 42], [130, 176, 34]];
  return S(liste.slice(0, 4).map(([ad, renk], i) => { const [x, y, r] = yer[i]; return `<g ${B(i * 0.3)}><circle class="${RENK[renk] || 'hk-v'}" cx="${x}" cy="${y}" r="${r}"/>${yazi(x, y + 5, ad, { sinif: 'hk-koyu', boy: ad.length > 7 ? 11 : 13 })}</g>`; }).join(''));
}

// Karşılaştırma çubukları: [[ad, değer, renk]]
export function cubuklar(liste, birim = '') {
  const max = Math.max(...liste.map((x) => x[1]), 1);
  return S(liste.slice(0, 4).map(([ad, d, renk], i) => {
    const y = 34 + i * 48, w = Math.max(6, (d / max) * 124);
    return `<g ${B(i * 0.25)}>${yazi(16, y + 22, ad, { boy: 15, agirlik: 700, hiza: 'start' })}<rect class="hk-p" x="112" y="${y + 6}" width="124" height="24" rx="12"/>
      <rect class="${RENK[renk] || 'hk-v'}" x="112" y="${y + 6}" width="${w.toFixed(0)}" height="24" rx="12"/>${yazi(294, y + 24, `${sayi(d)}${birim}`, { sinif: 'hk-soluk', boy: 13, agirlik: 700, hiza: 'end' })}</g>`;
  }).join(''));
}

// Kaşık yağ
export function kasik(adet = 1, metin = '') {
  // Konum için dış grup (transform özniteliği), animasyon iç grupta (CSS transform özniteliği ezer)
  const k = Array.from({ length: adet }, (_, i) => `<g transform="translate(${(i - (adet - 1) / 2) * 70} 0)"><g ${B(i * 0.25)}><ellipse class="hk-p" cx="150" cy="110" rx="34" ry="24"/><ellipse class="hk-y" cx="150" cy="110" rx="26" ry="16"/><rect class="hk-p" x="146" y="132" width="8" height="70" rx="4"/></g></g>`).join('');
  return S(`${k}${metin ? yazi(150, 50, metin, { boy: 24 }) : ''}`);
}

// Ekmek dilimleri
export function ekmek(adet = 3, metin = '') {
  const d = Array.from({ length: adet }, (_, i) => `<g transform="translate(${(i - (adet - 1) / 2) * 64} 0)"><g ${B(i * 0.2)}><path class="hk-y" d="M122 170 V112 a28 26 0 1 1 56 0 V170 Z"/><path class="hk-z" d="M132 162 V116 a18 16 0 1 1 36 0 V162 Z" opacity=".25"/></g></g>`).join('');
  return S(`${d}${metin ? yazi(150, 46, metin, { boy: 24 }) : ''}`);
}

// Çay bardağı ve şeker küpleri
export function cay(seker = 2) {
  const s = Array.from({ length: seker }, (_, i) => `<rect ${B(0.3 + i * 0.2, 'hk-u')} x="${196 + (i % 2) * 26}" y="${150 - Math.floor(i / 2) * 26}" width="22" height="22" rx="4"/>`).join('');
  return S(`<g class="hk-yuz"><path class="hk-p" d="M102 60 h64 q-10 40 0 70 q10 30 -4 60 h-56 q-14 -30 -4 -60 q10 -30 0 -70z"/><path class="hk-v" d="M108 96 h52 q-6 22 2 36 q8 26 -4 50 h-48 q-12 -24 -4 -50 q8 -14 2 -36z" opacity=".85"/></g>${s}`);
}

export const kalp = (alt = '') => S(`<path class="hk-v hk-yuz" d="M150 196 C60 140 70 66 120 66 C138 66 150 80 150 92 C150 80 162 66 180 66 C230 66 240 140 150 196Z"/><polyline class="hk-dol hk-cz" style="--uz:220;--son:0" fill="none" stroke-width="6" stroke-linejoin="round" points="96,124 128,124 140,100 156,148 168,124 204,124"/>`, { alt });
export const tuzluk = () => S(`<g class="hk-yuz"><rect class="hk-p" x="112" y="78" width="76" height="116" rx="22"/><path class="hk-u" d="M118 82 q32 -50 64 0z"/><g class="hk-z"><circle cx="138" cy="56" r="4"/><circle cx="150" cy="50" r="4"/><circle cx="162" cy="56" r="4"/></g></g>
  <g class="hk-soluk-d">${[[96, 28], [120, 20], [150, 14], [180, 22], [204, 30]].map(([x, y], i) => `<rect ${B(i * 0.12)} x="${x}" y="${y}" width="6" height="6" rx="1"/>`).join('')}</g>`, { alt: 'günde en fazla 1 çay kaşığı' });

export function saat(s = 8, dk = 0, alt = '') {
  const a = ((s % 12) + dk / 60) * 30, b = dk * 6;
  const k = (ac, r) => `${(150 + Math.sin((ac * Math.PI) / 180) * r).toFixed(1)} ${(114 - Math.cos((ac * Math.PI) / 180) * r).toFixed(1)}`;
  return S(`<circle class="hk-p" cx="150" cy="114" r="82"/><circle class="hk-z" cx="150" cy="114" r="68"/><path class="hk-cv" d="M150 114 L${k(a, 40)}" stroke-width="8" stroke-linecap="round"/><path class="hk-cs" d="M150 114 L${k(b, 56)}" stroke-width="5" stroke-linecap="round"/><circle class="hk-v" cx="150" cy="114" r="7"/>`, { alt });
}

// Hafta: 7 gün, durumlar 'i' (tamam), 'v' (bugün), '' (boş)
export function hafta(durum = ['i', 'i', 'i', 'v', '', '', ''], ust = '') {
  const ad = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  return S(`${ust ? yazi(150, 54, ust, { boy: 22 }) : ''}${ad.map((g, i) => `<g ${B(i * 0.1)}><rect class="${durum[i] ? RENK[durum[i]] : 'hk-p'}" x="${18 + i * 39}" y="92" width="33" height="52" rx="10"/>${yazi(34.5 + i * 39, 168, g, { sinif: 'hk-soluk', boy: 12, agirlik: 700 })}</g>`).join('')}`);
}

// Numaralı adım (nasıl yapılır kartları)
export function numara(n, toplam, alt = '') {
  const noktalar = Array.from({ length: toplam }, (_, i) => `<circle class="${i < n ? 'hk-v' : 'hk-p'}" cx="${150 + (i - (toplam - 1) / 2) * 22}" cy="196" r="6"/>`).join('');
  return S(`<g class="hk-yuz"><circle class="hk-p" cx="150" cy="104" r="70"/><circle class="hk-v hk-belir" style="--g:.15s" cx="150" cy="104" r="54"/>${yazi(150, 122, n, { sinif: 'hk-koyu hk-sira', boy: 50 })}</g>${noktalar}${alt ? yazi(150, 228, alt, { sinif: 'hk-soluk', boy: 13, agirlik: 600 }) : ''}`, { vb: '0 0 300 240' });
}

// Kas (protein kasını korur)
export const kas = () => S(`<g class="hk-yuz"><path class="hk-p" d="M150 40 C190 40 214 70 214 110 C214 160 180 200 150 200 C120 200 86 160 86 110 C86 70 110 40 150 40Z"/><path class="hk-dol hk-cv" style="--uz:140;--son:0" d="M110 120 Q150 70 190 120" fill="none" stroke-width="10" stroke-linecap="round"/></g>`);
// Telefon ve "+" (yaz, Denge hesaplar)
export const telefon = (metin = '') => S(`<g class="hk-yuz"><rect class="hk-p" x="104" y="28" width="92" height="180" rx="18"/><rect class="hk-z" x="114" y="44" width="72" height="140" rx="8"/>
  <rect ${B(0.2, 'hk-u')} x="122" y="60" width="56" height="12" rx="6"/><rect ${B(0.35, 'hk-u')} x="122" y="82" width="44" height="12" rx="6"/><rect ${B(0.5, 'hk-u')} x="122" y="104" width="50" height="12" rx="6"/>
  <circle ${B(0.7, 'hk-v')} cx="166" cy="160" r="16"/>${yazi(166, 168, '+', { sinif: 'hk-koyu', boy: 22 })}</g>${metin ? yazi(150, 232, metin, { sinif: 'hk-soluk', boy: 13, agirlik: 600 }) : ''}`);
export const tik = (renk = 'i') => S(`<circle class="${RENK[renk]} hk-yuz" cx="150" cy="114" r="76"/><polyline class="hk-dol hk-cz" style="--uz:150;--son:0" fill="none" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" points="112,116 140,144 192,90"/>`);
// Kalkan: koruma (güvenlik sınırları)
export const kalkan = (metin = '') => S(`<path class="hk-i hk-yuz" d="M150 30 L214 56 V112 C214 160 184 192 150 206 C116 192 86 160 86 112 V56Z"/>${metin ? yazi(150, 128, metin, { sinif: 'hk-koyu', boy: 22 }) : ''}`);
// Büyük sayı rozeti
export const sayiKart = (buyuk, kucuk = '', renk = 'v') => S(`<g class="hk-yuz"><rect class="hk-p" x="40" y="54" width="220" height="128" rx="28"/>${sayiYazi(150, 128, buyuk, { sinif: renk === 'i' ? 'hk-i-t' : 'hk-v-t', boy: buyuk.replace(SAYI_BIRIM, '$1').length > 6 ? 32 : 42 })}${kucuk ? yazi(150, 160, kucuk, { sinif: 'hk-soluk', boy: 14, agirlik: 600 }) : ''}</g>`);
// Merdiven (küçük adımlar birikir)
export const merdiven = () => S(Array.from({ length: 5 }, (_, i) => `<rect ${B(i * 0.18, i === 4 ? 'hk-v' : 'hk-p')} x="${40 + i * 46}" y="${180 - (i + 1) * 30}" width="42" height="${(i + 1) * 30}" rx="8"/>`).join(''), { alt: 'her gün biraz' });
// Kapı / ev (dışarıda, misafirlikte)
export const ev = () => S(`<g class="hk-yuz"><path class="hk-p" d="M70 112 L150 50 L230 112 V196 H70Z"/><rect class="hk-z" x="128" y="138" width="44" height="58" rx="6"/><rect class="hk-y hk-belir" style="--g:.3s" x="92" y="126" width="26" height="26" rx="4"/><rect class="hk-y hk-belir" style="--g:.45s" x="182" y="126" width="26" height="26" rx="4"/></g>`);

// 3D manken yakın çekimi (Vücut anlatımı); kırmızı işaretler render'ın içinde
export const resim = (src, alt = '') => `<img class="hk-resim" src="${src}" alt="${alt}" decoding="async">`;

// Rehber çizimleri (A2): uygulama zinciri ve telefon ayar ekranı
export function zincir(adlar = ['Huawei', 'Health Sync', 'Health C.', 'Denge'], renkler = ['v', 's', 'i', 'k']) {
  const x = (n) => 14 + n * 72;
  const kutu = adlar.map((ad, n) => `<g ${B(n * 0.25)}><rect class="${RENK[renkler[n]] || 'hk-p'}" x="${x(n)}" y="80" width="58" height="58" rx="16"/>${yazi(x(n) + 29, 113, ad, { sinif: 'hk-koyu', boy: ad.length > 7 ? 9 : 11 })}</g>`).join('');
  const ok = adlar.slice(1).map((_, n) => `<path class="hk-dol hk-cs" style="--uz:20;--son:0" d="M${x(n) + 60} 109 h10" fill="none" stroke-width="3" stroke-linecap="round"/>`).join('');
  return S(kutu + ok, { alt: 'saat, köprü uygulaması, Health Connect ve Denge' });
}
export function ayarlar(satirlar = ['Adım', 'Uyku', 'Nabız', 'Kilo']) {
  const s = satirlar.slice(0, 4).map((ad, n) => `<g ${B(n * 0.2)}><rect class="hk-p" x="110" y="${44 + n * 38}" width="80" height="28" rx="8"/>${yazi(118, 62 + n * 38, ad, { sinif: 'hk-yazi', boy: 11, agirlik: 600, hiza: 'start' })}
    <rect class="hk-i" x="166" y="${52 + n * 38}" width="18" height="12" rx="6"/></g>`).join('');
  return S(`<rect class="hk-p" x="95" y="10" width="110" height="210" rx="20"/><rect class="hk-z" x="103" y="26" width="94" height="178" rx="10"/>${s}`);
}
